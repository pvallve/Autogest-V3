/**
 * AUTOGEST V2 - Cash Flow Forecast & Micro-Treasury Engine
 * Previsión de tesorería a 30 / 60 / 90 días, cálculo de reserva fiscal y proyección gráfica en Canvas.
 */

// ============================================================================
// MÓDULO 4: PREVISIÓN DE TESORERÍA A 30 / 60 / 90 DÍAS CON RESERVA FISCAL AEAT
// ============================================================================

window._currentCashFlowHorizon = 90;

function parseCashFlowDate(dateStr) {
  if (!dateStr) return null;
  if (dateStr instanceof Date) return isNaN(dateStr.getTime()) ? null : new Date(dateStr.getTime());
  if (typeof parseDateToObj === 'function') {
    const parsed = parseDateToObj(dateStr);
    if (parsed && !isNaN(parsed.getTime())) return new Date(parsed.getTime());
  }
  const str = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const [y, m, d] = str.substring(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(str)) {
    const [d, m, y] = str.substring(0, 10).split('/').map(Number);
    return new Date(y, m - 1, d);
  }
  const fallback = new Date(str);
  return isNaN(fallback.getTime()) ? null : fallback;
}

function formatCashFlowShortDate(dateObj) {
  if (!dateObj || isNaN(dateObj.getTime())) return '';
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

function formatCashFlowISODate(dateObj) {
  if (!dateObj || isNaN(dateObj.getTime())) return '';
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Calcula la previsión diaria de flujo de caja a 30, 60 o 90 días integrando:
 * (+) Cobros pendientes de facturas emitidas (según fecha de vencimiento)
 * (-) Gastos pendientes de pago
 * (-) Gastos recurrentes programados y cuota RETA mensual estimada
 * (-) Reserva Fiscal Trimestral AEAT (Modelo 303 + Modelo 130 + Retenciones) en fechas oficiales
 */
function calculateCashFlowForecast(daysAhead = 90, customDocs = null, customGastos = null, customProfile = null, customActivos = null) {
  const horizon = Math.max(7, Math.min(365, parseInt(daysAhead, 10) || 90));
  const docs = Array.isArray(customDocs) ? customDocs : (window._cachedCashFlowDocs || []);
  const allGastos = Array.isArray(customGastos) ? customGastos : (window._cachedCashFlowGastos || []);
  const activos = Array.isArray(customActivos) ? customActivos : (window._cachedCashFlowActivos || []);
  const prof = customProfile || (typeof getProfile === 'function' ? getProfile() : {});

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const msPerDay = 1000 * 60 * 60 * 24;

  // 1. Determinar liquidez inicial (Caja / Bancos actual)
  let initialBalance = 0;
  const manualInputEl = typeof document !== 'undefined' ? document.getElementById('cashflow-initial-balance-input') : null;
  const manualVal = manualInputEl && manualInputEl.value !== '' ? parseFloat(manualInputEl.value) : NaN;

  if (typeof prof.saldoInicialCaja === 'number' && !isNaN(prof.saldoInicialCaja)) {
    initialBalance = prof.saldoInicialCaja;
  } else if (typeof prof.saldoInicial === 'number' && !isNaN(prof.saldoInicial)) {
    initialBalance = prof.saldoInicial;
  } else if (typeof prof.saldo_inicial === 'number' && !isNaN(prof.saldo_inicial)) {
    initialBalance = prof.saldo_inicial;
  } else if (!isNaN(manualVal)) {
    initialBalance = manualVal;
  } else {
    const activosLiquidez = activos.filter(a => a && a.categoria === 'liquidez');
    if (activosLiquidez.length > 0) {
      activosLiquidez.forEach(a => {
        initialBalance += parseFloat(a.valor) || 0;
      });
    } else {
      let ingresosCobrados = 0;
      let gastosPagados = 0;
      docs.forEach(d => {
        if (!d || d.isOmitted || d.anulada) return;
        if (d.type === 'factura') {
          if (d.status === 'cobrada' || d.status === 'aceptado') {
            ingresosCobrados += parseFloat(d.total) || 0;
          } else if (d.status === 'pendiente' && parseFloat(d.paidAmount) > 0) {
            ingresosCobrados += Math.min(parseFloat(d.total) || 0, parseFloat(d.paidAmount) || 0);
          }
        } else if (d.type === 'presupuesto' && d.status !== 'facturado' && Array.isArray(d.anticipos)) {
          d.anticipos.forEach(ant => {
            if (ant && ant.modalidad === 'tesoreria') {
              ingresosCobrados += parseFloat(ant.total) || 0;
            }
          });
        }
      });
      allGastos.forEach(g => {
        if (!g) return;
        const st = typeof getGastoStatus === 'function' ? getGastoStatus(g) : (g.status || 'pagado');
        if (st === 'pagado') {
          gastosPagados += parseFloat(g.total) || 0;
        }
      });
      initialBalance = Math.max(0, ingresosCobrados - gastosPagados);
    }
  }
  initialBalance = Math.round((initialBalance + Number.EPSILON) * 100) / 100;

  // Inicializar cubos diarios (0 .. horizon)
  const dailyBuckets = [];
  for (let i = 0; i <= horizon; i++) {
    const d = new Date(today.getTime() + i * msPerDay);
    dailyBuckets.push({
      dayIndex: i,
      date: d,
      dateStr: formatCashFlowISODate(d),
      label: formatCashFlowShortDate(d),
      inflows: 0,
      outflows: 0,
      taxOutflow: 0,
      events: []
    });
  }

  let totalInflows = 0;
  let totalOutflows = 0;
  let totalTaxReserve = 0;
  const allEvents = [];

  // 2. (+) Cobros previstos de Facturas emitidas pendientes
  docs.forEach(doc => {
    if (!doc || doc.type !== 'factura' || doc.isOmitted) return;
    const st = (doc.status || doc.estado || 'pendiente').toLowerCase();
    if (st === 'cobrada' || st === 'pagada' || st === 'anulada' || st === 'cancelada') return;
    if (st !== 'pendiente' && st !== 'emitida') return;
    const pendingAmt = Math.max(0, (parseFloat(doc.total) || 0) - (parseFloat(doc.paidAmount) || 0));
    if (pendingAmt <= 0) return;

    let dueDate = parseCashFlowDate(doc.fechaVencimiento || doc.vencimiento);
    if (!dueDate) {
      const issueDate = parseCashFlowDate(doc.fecha) || new Date(today.getTime());
      dueDate = new Date(issueDate.getTime() + 30 * msPerDay);
    }
    dueDate.setHours(0, 0, 0, 0);

    let dayIdx = Math.round((dueDate.getTime() - today.getTime()) / msPerDay);
    if (dayIdx < 0) {
      // Factura vencida pendiente de cobro: proyectar cobro próximo en día +3
      dayIdx = Math.min(3, horizon);
    }
    if (dayIdx >= 0 && dayIdx <= horizon) {
      const amt = Math.round((pendingAmt + Number.EPSILON) * 100) / 100;
      dailyBuckets[dayIdx].inflows += amt;
      totalInflows += amt;
      const ev = {
        dayIndex: dayIdx,
        dateStr: dailyBuckets[dayIdx].dateStr,
        type: 'inflow',
        title: `Cobro Factura ${doc.num || ''}`.trim(),
        subtitle: doc.cliente || 'Cliente',
        amount: amt
      };
      dailyBuckets[dayIdx].events.push(ev);
      allEvents.push(ev);
    }
  });

  // 3. (-) Pagos comprometidos de Gastos pendientes
  allGastos.forEach(g => {
    if (!g) return;
    const st = typeof getGastoStatus === 'function' ? getGastoStatus(g) : (g.status || g.estadoPago || g.estado_pago || 'pagado');
    if (st !== 'pendiente') return;
    const amt = Math.round(((parseFloat(g.total) || 0) + Number.EPSILON) * 100) / 100;
    if (amt <= 0) return;

    let dueDate = parseCashFlowDate(g.fechaVencimiento || g.vencimiento || g.fecha);
    if (!dueDate) dueDate = new Date(today.getTime() + 7 * msPerDay);
    dueDate.setHours(0, 0, 0, 0);

    let dayIdx = Math.round((dueDate.getTime() - today.getTime()) / msPerDay);
    if (dayIdx < 0) dayIdx = Math.min(2, horizon);
    if (dayIdx >= 0 && dayIdx <= horizon) {
      dailyBuckets[dayIdx].outflows += amt;
      totalOutflows += amt;
      const ev = {
        dayIndex: dayIdx,
        dateStr: dailyBuckets[dayIdx].dateStr,
        type: 'outflow',
        title: `Pago Gasto: ${g.concepto || g.proveedor || 'Proveedor'}`,
        subtitle: g.proveedor || 'Gasto pendiente',
        amount: -amt
      };
      dailyBuckets[dayIdx].events.push(ev);
      allEvents.push(ev);
    }
  });

  // 4. (-) Salidas fijas mensuales (Cuota RETA fin de mes + Gastos fijos recurrentes)
  let monthlyReta = parseFloat(prof.cuotaRetaManual) || 0;
  if (monthlyReta <= 0 && typeof calculateEstimatedRetaProjection === 'function') {
    try {
      const curQ = Math.floor(today.getMonth() / 3) + 1;
      const retaProj = calculateEstimatedRetaProjection(docs, allGastos, prof, today.getFullYear(), curQ);
      if (retaProj && retaProj.minQuota > 0) {
        monthlyReta = retaProj.minQuota;
      }
    } catch (e) {}
  }
  if (monthlyReta <= 0) monthlyReta = 294; // Cuota media orientativa RETA

  // Detectar gastos recurrentes mensuales (alquiler, suministros, software...) de plantillas o últimos 60 días
  const recurringMonthlyItems = [];
  allGastos.forEach(g => {
    if (!g) return;
    if (g.recurrente === true || g.esRecurrente === true) {
      const amt = parseFloat(g.total) || 0;
      if (amt > 0) {
        const gDate = parseCashFlowDate(g.fecha);
        const dayOfMonth = gDate ? gDate.getDate() : 5;
        recurringMonthlyItems.push({
          concepto: g.concepto || g.proveedor || 'Gasto Recurrente',
          amount: Math.round((amt + Number.EPSILON) * 100) / 100,
          dayOfMonth: Math.min(28, Math.max(1, dayOfMonth))
        });
      }
    }
  });

  for (let i = 1; i <= horizon; i++) {
    const d = dailyBuckets[i].date;
    const nextD = new Date(d.getTime() + msPerDay);
    const isLastDayOfMonth = nextD.getDate() === 1;

    // Cuota de autónomos (RETA) el último día hábil/natural de cada mes
    if (isLastDayOfMonth && monthlyReta > 0) {
      const amt = Math.round((monthlyReta + Number.EPSILON) * 100) / 100;
      dailyBuckets[i].outflows += amt;
      totalOutflows += amt;
      const ev = {
        dayIndex: i,
        dateStr: dailyBuckets[i].dateStr,
        type: 'recurring',
        title: 'Cuota Autónomos (RETA TGSS)',
        subtitle: 'Cargo mensual Seguridad Social',
        amount: -amt
      };
      dailyBuckets[i].events.push(ev);
      allEvents.push(ev);
    }

    // Gastos recurrentes en su día del mes
    recurringMonthlyItems.forEach(rec => {
      if (d.getDate() === rec.dayOfMonth) {
        dailyBuckets[i].outflows += rec.amount;
        totalOutflows += rec.amount;
        const ev = {
          dayIndex: i,
          dateStr: dailyBuckets[i].dateStr,
          type: 'recurring',
          title: `Gasto Recurrente: ${rec.concepto}`,
          subtitle: 'Previsión mensual periódica',
          amount: -rec.amount
        };
        dailyBuckets[i].events.push(ev);
        allEvents.push(ev);
      }
    });
  }

  // 5. (-) Reserva Fiscal Trimestral (AEAT): 20 Abril (T1), 20 Julio (T2), 20 Octubre (T3), 30 Enero (T4 año ant.)
  const computeQuarterTaxLiability = (taxYear, taxQuarter) => {
    if (typeof window !== 'undefined' && typeof window.computeQuarterTaxLiability === 'function') {
      try {
        const res = window.computeQuarterTaxLiability(docs, allGastos, prof, taxYear, taxQuarter);
        if (res && res.breakdown) {
          const b = res.breakdown;
          const ivaToPay = Math.round(((b.indirectosReserva || 0) + Number.EPSILON) * 100) / 100;
          const retToPay = Math.round(((b.custodiaReserva || 0) + Number.EPSILON) * 100) / 100;
          const totalTax = Math.round(((res.total || 0) + Number.EPSILON) * 100) / 100;
          const directToPay = Math.max(0, Math.round(((totalTax - ivaToPay - retToPay) + Number.EPSILON) * 100) / 100);
          return { ivaToPay, irpfToPay: directToPay, retToPay, totalTax, breakdown: b };
        }
      } catch (e) {}
    }

    let ivaToPay = 0;
    let irpfToPay = 0;
    let retToPay = 0;
    try {
      const m303 = calculateModelo303QuarterData(docs, allGastos, prof, taxYear, taxQuarter);
      if (m303 && m303.c71 > 0) ivaToPay = m303.c71;
    } catch (e) {}
    try {
      const m130 = calculateModelo130QuarterData(docs, allGastos, prof, taxYear, taxQuarter);
      if (m130 && m130.c07 > 0) irpfToPay = m130.c07;
    } catch (e) {}
    try {
      const m115 = calculateModelo115QuarterData(allGastos, taxYear, taxQuarter);
      if (m115 && m115.c05 > 0) retToPay += m115.c05;
    } catch (e) {}
    const totalTax = Math.round(((ivaToPay + irpfToPay + retToPay) + Number.EPSILON) * 100) / 100;
    return { ivaToPay, irpfToPay, retToPay, totalTax, breakdown: null };
  };

  // Reserva devengada del trimestre en curso (para mostrar siempre en el KPI de Reserva Fiscal)
  const currentYear = today.getFullYear();
  const currentQuarter = Math.floor(today.getMonth() / 3) + 1;
  const currentQuarterLiability = computeQuarterTaxLiability(currentYear, currentQuarter);

  const buildTaxDeadlineTitle = (taxYear, taxQuarter, b) => {
    if (!b) return `Liquidación AEAT ${taxQuarter}T ${taxYear} (Mod. 303 + 130)`;
    const parts = [];
    if (b.ivaAppliesM303) {
      parts.push(prof && prof.taxRegime === 'igic' ? '420' : '303');
    } else if ((b.m309 || 0) > 0) {
      parts.push('309');
    }
    if ((b.m369 || 0) > 0) parts.push('369');
    if (b.isSociedad) {
      if (taxQuarter !== 2) parts.push('202');
    } else if (b.isModulos) {
      parts.push('131');
    } else if (!b.isExoneradoArtistas && (b.directosReserva || 0) > 0) {
      parts.push('130');
    }
    if ((b.m111 || 0) > 0) parts.push('111');
    if ((b.m115 || 0) > 0) parts.push('115');
    if ((b.m123 || 0) > 0) parts.push('123');
    const modTag = parts.length > 0 ? ` (Mod. ${parts.join(' + ')})` : '';
    return `Liquidación AEAT ${taxQuarter}T ${taxYear}${modTag}`;
  };

  for (let i = 1; i <= horizon; i++) {
    const d = dailyBuckets[i].date;
    const m = d.getMonth() + 1; // 1..12
    const day = d.getDate();
    const y = d.getFullYear();

    let targetTaxYear = null;
    let targetQuarter = null;

    if (m === 4 && day === 20) {
      targetTaxYear = y;
      targetQuarter = 1;
    } else if (m === 7 && day === 20) {
      targetTaxYear = y;
      targetQuarter = 2;
    } else if (m === 10 && day === 20) {
      targetTaxYear = y;
      targetQuarter = 3;
    } else if (m === 1 && day === 30) {
      targetTaxYear = y - 1;
      targetQuarter = 4;
    }

    if (targetTaxYear && targetQuarter) {
      const liab = computeQuarterTaxLiability(targetTaxYear, targetQuarter);
      if (liab.totalTax > 0) {
        dailyBuckets[i].taxOutflow += liab.totalTax;
        totalTaxReserve += liab.totalTax;
        const b = liab.breakdown;
        const directLbl = b && b.isSociedad ? 'IS M202' : 'IRPF';
        const indirectLbl = prof && prof.taxRegime === 'igic' ? 'IGIC' : 'IVA';
        const subParts = [
          `${indirectLbl}: ${liab.ivaToPay.toFixed(2)} €`,
          `${directLbl}: ${liab.irpfToPay.toFixed(2)} €`
        ];
        if (liab.retToPay > 0) subParts.push(`Ret.: ${liab.retToPay.toFixed(2)} €`);
        const ev = {
          dayIndex: i,
          dateStr: dailyBuckets[i].dateStr,
          type: 'tax',
          title: buildTaxDeadlineTitle(targetTaxYear, targetQuarter, b),
          subtitle: subParts.join(' · '),
          amount: -liab.totalTax
        };
        dailyBuckets[i].events.push(ev);
        allEvents.push(ev);
      }
    }
  }

  // 6. Construir curva acumulada y detectar Tensión de Liquidez (< 0,00 €)
  const timeline = [];
  let runningBalance = initialBalance;
  let runningBalanceNoTax = initialBalance;
  let minBalance = initialBalance;
  let minBalanceDate = dailyBuckets[0].dateStr;
  let minBalanceLabel = dailyBuckets[0].label;
  let hasTension = initialBalance < 0;
  let firstTensionDate = initialBalance < 0 ? dailyBuckets[0].dateStr : null;
  let firstTensionLabel = initialBalance < 0 ? dailyBuckets[0].label : null;
  let firstTensionAmount = initialBalance < 0 ? initialBalance : 0;

  for (let i = 0; i <= horizon; i++) {
    const b = dailyBuckets[i];
    if (i > 0) {
      runningBalance = Math.round(((runningBalance + b.inflows - b.outflows - b.taxOutflow) + Number.EPSILON) * 100) / 100;
      runningBalanceNoTax = Math.round(((runningBalanceNoTax + b.inflows - b.outflows) + Number.EPSILON) * 100) / 100;
    }

    if (runningBalance < minBalance) {
      minBalance = runningBalance;
      minBalanceDate = b.dateStr;
      minBalanceLabel = b.label;
    }

    if (runningBalance < 0 && !hasTension) {
      hasTension = true;
      firstTensionDate = b.dateStr;
      firstTensionLabel = b.label;
      firstTensionAmount = runningBalance;
    }

    timeline.push({
      dayIndex: i,
      dateStr: b.dateStr,
      label: b.label,
      balance: runningBalance,
      balanceSinImpuestos: runningBalanceNoTax,
      inflows: Math.round((b.inflows + Number.EPSILON) * 100) / 100,
      outflows: Math.round((b.outflows + Number.EPSILON) * 100) / 100,
      taxOutflow: Math.round((b.taxOutflow + Number.EPSILON) * 100) / 100,
      events: b.events
    });
  }

  const effectiveTaxReserve = Math.max(totalTaxReserve, currentQuarterLiability.totalTax);

  return {
    daysAhead: horizon,
    horizonDays: horizon,
    initialBalance,
    finalBalance: runningBalance,
    finalBalanceSinImpuestos: runningBalanceNoTax,
    totalInflows: Math.round((totalInflows + Number.EPSILON) * 100) / 100,
    totalOutflows: Math.round((totalOutflows + Number.EPSILON) * 100) / 100,
    totalTaxReserve: Math.round((effectiveTaxReserve + Number.EPSILON) * 100) / 100,
    scheduledTaxOutflow: Math.round((totalTaxReserve + Number.EPSILON) * 100) / 100,
    currentQuarterTaxReserve: currentQuarterLiability.totalTax,
    minBalance,
    minBalanceDate,
    minBalanceLabel,
    hasTension,
    tensionAlert: hasTension ? { minBalance, firstTensionDate, firstTensionAmount } : null,
    firstTensionDate,
    firstTensionLabel,
    firstTensionAmount,
    timeline,
    events: allEvents
  };
}

/**
 * Dibuja la curva evolutiva de tesorería sobre el canvas #cashflow-forecast-canvas
 */
function drawCashFlowForecastChart(forecast) {
  if (typeof document === 'undefined') return;
  const canvas = document.getElementById('cashflow-forecast-canvas');
  if (!canvas || !forecast || !Array.isArray(forecast.timeline) || forecast.timeline.length === 0) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const cssWidth = rect.width > 50 ? rect.width : (canvas.parentElement ? canvas.parentElement.clientWidth || 640 : 640);
  const cssHeight = 230;

  canvas.width = cssWidth * dpr;
  canvas.height = cssHeight * dpr;
  canvas.style.height = cssHeight + 'px';
  ctx.save();
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, cssWidth, cssHeight);

  const padLeft = 64;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 32;
  const plotW = Math.max(50, cssWidth - padLeft - padRight);
  const plotH = Math.max(40, cssHeight - padTop - padBottom);

  const pts = forecast.timeline;
  let maxVal = 0;
  let minVal = 0;
  pts.forEach(p => {
    if (p.balance > maxVal) maxVal = p.balance;
    if (p.balanceSinImpuestos > maxVal) maxVal = p.balanceSinImpuestos;
    if (p.balance < minVal) minVal = p.balance;
  });

  if (maxVal === minVal) {
    maxVal += 1000;
    minVal = Math.min(0, minVal - 200);
  } else {
    const span = maxVal - minVal;
    maxVal += span * 0.12;
    minVal = minVal < 0 ? minVal - span * 0.12 : 0;
  }

  const valSpan = Math.max(1, maxVal - minVal);
  const getX = (idx) => padLeft + (idx / Math.max(1, pts.length - 1)) * plotW;
  const getY = (val) => padTop + ((maxVal - val) / valSpan) * plotH;
  const zeroY = getY(0);

  // Líneas guía horizontales
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  ctx.font = '10px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'right';

  const steps = 4;
  for (let s = 0; s <= steps; s++) {
    const v = minVal + (valSpan * s) / steps;
    const y = getY(v);
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(padLeft + plotW, y);
    ctx.stroke();
    ctx.fillText(`${Math.round(v).toLocaleString('es-ES')} €`, padLeft - 8, y + 3);
  }

  // Línea de umbral 0,00 € (Tensión de liquidez)
  if (minVal < 0 && zeroY >= padTop && zeroY <= padTop + plotH) {
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, zeroY);
    ctx.lineTo(padLeft + plotW, zeroY);
    ctx.stroke();
    ctx.restore();
  }

  // Curva discontinua sin impuestos (referencia Reserva AEAT)
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  pts.forEach((p, idx) => {
    const x = getX(idx);
    const y = getY(p.balanceSinImpuestos);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();

  // Área rellena bajo la curva real de tesorería
  const grad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
  if (forecast.hasTension) {
    grad.addColorStop(0, 'rgba(59, 130, 246, 0.25)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0.28)');
  } else {
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0.02)');
  }

  ctx.beginPath();
  pts.forEach((p, idx) => {
    const x = getX(idx);
    const y = getY(p.balance);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(getX(pts.length - 1), Math.min(padTop + plotH, zeroY));
  ctx.lineTo(getX(0), Math.min(padTop + plotH, zeroY));
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Trazo principal de la curva real de tesorería
  ctx.beginPath();
  pts.forEach((p, idx) => {
    const x = getX(idx);
    const y = getY(p.balance);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = forecast.hasTension ? '#ef4444' : '#10b981';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Puntos clave (hitos de impuestos AEAT y mínimo)
  pts.forEach((p, idx) => {
    if (p.taxOutflow > 0) {
      const x = getX(idx);
      const y = getY(p.balance);
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  });

  // Etiquetas eje X
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'center';
  ctx.font = '10px Inter, system-ui, sans-serif';
  const labelIntervals = 5;
  for (let i = 0; i <= labelIntervals; i++) {
    const idx = Math.round((i / labelIntervals) * (pts.length - 1));
    const p = pts[idx];
    if (p) {
      ctx.fillText(idx === 0 ? 'Hoy' : p.label, getX(idx), cssHeight - 10);
    }
  }

  ctx.restore();
}

/**
 * Cambia el horizonte temporal (30 / 60 / 90 días) de la previsión de tesorería
 */
async function switchCashFlowHorizon(days) {
  window._currentCashFlowHorizon = parseInt(days, 10) || 90;
  [30, 60, 90].forEach(d => {
    const btn = document.getElementById(`btn-cf-horizon-${d}`);
    if (btn) {
      const isActive = d === window._currentCashFlowHorizon;
      btn.classList.toggle('active', isActive);
      btn.style.background = isActive ? 'var(--primary)' : 'transparent';
      btn.style.color = isActive ? '#ffffff' : 'var(--text-dim)';
    }
  });
  await renderCashFlowForecastWidget(window._currentCashFlowHorizon);
}

/**
 * Renderiza el widget de Previsión de Tesorería y Reserva Fiscal AEAT en #view-beneficios
 */
async function renderCashFlowForecastWidget(daysAhead) {
  if (typeof document === 'undefined') return null;
  const container = document.getElementById('cashflow-forecast-card');
  if (!container) return null;

  const horizon = daysAhead || window._currentCashFlowHorizon || 90;
  window._currentCashFlowHorizon = horizon;

  const docs = typeof getAllFromDB === 'function' ? (await getAllFromDB()) : [];
  const gastos = typeof getAllGastosFromDB === 'function' ? (await getAllGastosFromDB()) : [];
  const activos = typeof getAllActivosFromDB === 'function' ? (await getAllActivosFromDB()) : [];
  const prof = typeof getProfile === 'function' ? getProfile() : {};

  window._cachedCashFlowDocs = docs;
  window._cachedCashFlowGastos = gastos;
  window._cachedCashFlowActivos = activos;

  const forecast = calculateCashFlowForecast(horizon, docs, gastos, prof, activos);
  const fmtEur = (v) => (typeof eur === 'function' ? `${eur(v)} €` : `${Number(v || 0).toFixed(2)} €`);

  const elInitial = document.getElementById('cf-kpi-initial');
  const elInflows = document.getElementById('cf-kpi-inflows');
  const elOutflows = document.getElementById('cf-kpi-outflows');
  const elTaxReserve = document.getElementById('cf-kpi-tax-reserve');
  const elFinal = document.getElementById('cf-kpi-final');

  if (elInitial) elInitial.textContent = fmtEur(forecast.initialBalance);
  if (elInflows) elInflows.textContent = `+${fmtEur(forecast.totalInflows)}`;
  if (elOutflows) elOutflows.textContent = `-${fmtEur(forecast.totalOutflows)}`;
  if (elTaxReserve) elTaxReserve.textContent = `-${fmtEur(forecast.totalTaxReserve)}`;
  if (elFinal) {
    elFinal.textContent = fmtEur(forecast.finalBalance);
    elFinal.style.color = forecast.finalBalance < 0 ? '#ef4444' : '#10b981';
  }

  // Alerta de Tensión de Liquidez
  const alertEl = document.getElementById('cashflow-tension-alert');
  if (alertEl) {
    if (forecast.hasTension) {
      alertEl.style.display = 'flex';
      alertEl.innerHTML = `
        <div style="font-size:20px; line-height:1;">⚠️</div>
        <div style="flex:1;">
          <div style="font-weight:800; color:#ef4444; font-size:13px; margin-bottom:2px;">
            ALERTA DE TENSIÓN DE CAJA DETECTADA (${forecast.firstTensionLabel || forecast.firstTensionDate})
          </div>
          <div style="font-size:12px; color:var(--text-main); line-height:1.4;">
            Tu proyección de tesorería entra en descubierto el <strong>${forecast.firstTensionDate}</strong> (mínimo previsto: <strong>${fmtEur(forecast.minBalance)}</strong> el ${forecast.minBalanceDate}) tras descontar pagos fijos y la Reserva Fiscal AEAT. Recomendamos adelantar el cobro de facturas pendientes o solicitar aplazamiento preventivo en tus modelos trimestrales.
          </div>
        </div>
      `;
    } else {
      alertEl.style.display = 'none';
      alertEl.innerHTML = '';
    }
  }

  // Lista de próximos hitos de tesorería
  const eventsEl = document.getElementById('cashflow-upcoming-events');
  if (eventsEl) {
    if (forecast.events.length === 0) {
      eventsEl.innerHTML = `<div style="font-size:12px; color:var(--text-dim); padding:8px 0;">Sin cobros ni cargos extraordinarios pendientes en los próximos ${horizon} días.</div>`;
    } else {
      const topEvents = forecast.events.slice(0, 6);
      eventsEl.innerHTML = topEvents.map(ev => {
        const isPos = ev.amount > 0;
        const badgeColor = ev.type === 'tax' ? '#f59e0b' : (isPos ? '#10b981' : '#ef4444');
        const sign = isPos ? '+' : '';
        return `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 10px; border-radius:8px; background:var(--bg-input); border-left:3px solid ${badgeColor}; font-size:12px;">
            <div>
              <strong style="color:var(--text-main);">${ev.title}</strong>
              <span style="color:var(--text-dim); margin-left:6px; font-size:11px;">(${ev.dateStr} · ${ev.subtitle})</span>
            </div>
            <span style="font-weight:700; color:${badgeColor}; white-space:nowrap;">${sign}${fmtEur(ev.amount)}</span>
          </div>
        `;
      }).join('');
    }
  }

  window._lastCashFlowForecast = forecast;
  drawCashFlowForecastChart(forecast);
  return forecast;
}

if (typeof window !== 'undefined') {
  let _cfResizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(_cfResizeTimer);
    _cfResizeTimer = setTimeout(() => {
      const canvas = document.getElementById('cashflow-forecast-canvas');
      if (canvas && canvas.offsetParent !== null && window._lastCashFlowForecast) {
        drawCashFlowForecastChart(window._lastCashFlowForecast);
      }
    }, 150);
  });
}

// Global window bindings
if (typeof window !== 'undefined') {
  window.calculateCashFlowForecast = calculateCashFlowForecast;
  window.renderCashFlowForecastWidget = renderCashFlowForecastWidget;
  window.switchCashFlowHorizon = switchCashFlowHorizon;
  window.drawCashFlowForecastChart = drawCashFlowForecastChart;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateCashFlowForecast,
    renderCashFlowForecastWidget,
    switchCashFlowHorizon,
    drawCashFlowForecastChart,
    parseCashFlowDate,
    formatCashFlowShortDate,
    formatCashFlowISODate
  };
}
