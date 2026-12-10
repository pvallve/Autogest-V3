// ==========================================
// FISCAL LOGIC MODULE
// ==========================================

if (typeof window !== 'undefined' && typeof window.IRPF_FRACCION_RATE === 'undefined') {
  window.IRPF_FRACCION_RATE = 0.20;
}

/**
 * Multiplicadores fiscales oficiales para IVA e IRPF (Normativa Tributaria Española).
 * - Vehículos:
 *    * IVA (M303/M420/M390): Deducible según % de afectación (presunción general del 50%, o 100% si es exclusivo).
 *    * IRPF (M130): 0% si la afectación es < 100% (Art. 22 RIRPF / DGT). 100% solo si es de uso 100% exclusivo.
 * - Inmuebles / Oficina / Suministros (Luz, Agua, Gas, Internet):
 *    * Local comercial (100% afecto): 100% IVA y 100% IRPF.
 *    * Vivienda habitual (afectación parcial < 100%):
 * Reglas tributarias aplicadas por activo y afectación:
 * 1. Vehículos:
 *    - Vehículos comerciales, industriales, furgonetas de reparto, agentes comerciales o afectación 100% (Art. 95.Tres LIVA / Art. 22 RIRPF):
 *        - IVA: 100% deducible.
 *        - IRPF: 100% deducible.
 *    - Turismos generales con presunción de uso mixto (< 100%):
 *        - IVA: 50% deducible (afectación / 100).
 *        - IRPF: 0% deducible (la ley exige afectación exclusiva del 100% para deducir en IRPF).
 * 2. Inmuebles:
 *    - Local u oficina exclusiva / alquiler: 100% IVA y 100% IRPF.
 *    - Vivienda habitual afecta parcialmente:
 *        - IVA: 0% deducible (Art. 95 LIVA / DGT: sin contador exclusivo separado no cabe deducción de IVA).
 *        - IRPF: (afectación * 30%) / 100 (Regla del 30% sobre metros cuadrados, Art. 30.2.5ª.b LIRPF).
 * 3. Resto de categorías generales: 100% IVA y 100% IRPF.
 */
function getGastoTaxMultipliers(g) {
  let multiplierIVA = 1;
  let multiplierIRPF = 1;
  if (!g) return { multiplierIVA, multiplierIRPF };

  const cat = g.categoria || '';
  const isVehiculo = cat === 'vehiculo' || (g.assetId && g.assetId.startsWith('veh_')) || g.assetType === 'vehiculo' || g.assetType === 'comercial' || g.assetType === 'industrial' || g.assetType === 'agente_comercial';
  const isInmueble = cat === 'oficina' || cat === 'alquiler' || (g.assetId && g.assetId.startsWith('inm_')) || g.assetType === 'inmueble';

  if (isVehiculo) {
    let isCommercialOrExclusivo = g.usoExclusivo === true || 
      g.vehiculoTipo === 'comercial' || 
      g.vehiculoTipo === 'industrial' || 
      g.vehiculoTipo === 'agente_comercial' || 
      g.vehiculoTipo === 'furgoneta' || 
      g.tipoVehiculo === 'comercial' ||
      g.tipoVehiculo === 'industrial' ||
      g.tipoVehiculo === 'agente_comercial' ||
      g.tipoVehiculo === 'furgoneta' ||
      g.assetType === 'comercial' ||
      g.assetType === 'industrial' ||
      g.assetType === 'agente_comercial';

    let afect = null;
    if (g.afectacionInmueble !== undefined) {
      afect = parseFloat(g.afectacionInmueble);
    } else if (g.afectacion !== undefined) {
      afect = parseFloat(g.afectacion);
    } else if (g.pctAfectacion !== undefined) {
      afect = parseFloat(g.pctAfectacion);
    }

    // Si no está explícito en el gasto pero disponemos de assetId y perfil, verificar en la flota registrada
    if ((afect === null || !isCommercialOrExclusivo) && g.assetId && typeof getProfile === 'function') {
      try {
        const prof = getProfile();
        if (prof && prof.vehiculos) {
          const mat = g.assetId.startsWith('veh_') ? g.assetId.substring(4) : g.assetId;
          const foundVeh = prof.vehiculos.find(v => v.id === g.assetId || v.matricula === mat);
          if (foundVeh) {
            if (afect === null && foundVeh.afectacion !== undefined) {
              afect = parseFloat(foundVeh.afectacion);
            }
            if (foundVeh.tipo === 'comercial' || foundVeh.tipo === 'industrial' || foundVeh.tipo === 'agente_comercial' || foundVeh.usoExclusivo || foundVeh.afectacion === 100 || foundVeh.afectacion === '100') {
              isCommercialOrExclusivo = true;
            }
          }
        }
      } catch (e) {}
    }

    if (afect === null) afect = 50;

    if (isCommercialOrExclusivo || afect >= 100) {
      multiplierIVA = 1;
      multiplierIRPF = 1;
    } else {
      multiplierIVA = (afect > 0) ? (afect / 100) : 0.5;
      multiplierIRPF = 0; // Turismo general con uso mixto: 0% IRPF según presunción Art. 22 RIRPF
    }
  } else if (isInmueble) {
    const afect = (g.afectacionInmueble !== undefined) 
      ? parseFloat(g.afectacionInmueble) 
      : (g.pctAfectacion !== undefined ? parseFloat(g.pctAfectacion) : 100);
    if (afect >= 100 || g.inmuebleTipo === 'local' || cat === 'alquiler') {
      multiplierIVA = 1;
      multiplierIRPF = 1;
    } else {
      // Vivienda habitual afecta parcialmente
      multiplierIVA = 0; // 0% IVA en suministros de vivienda habitual (sin contador separado)
      multiplierIRPF = (afect * 0.30) / 100; // 30% sobre el porcentaje de m2 en IRPF
    }
  } else if (g.afectacionInmueble !== undefined && g.afectacionInmueble !== null && g.afectacionInmueble !== '') {
    const parsedAfect = parseFloat(g.afectacionInmueble);
    const afect = Number.isFinite(parsedAfect) ? parsedAfect : 100;
    if (afect < 100) {
      multiplierIVA = afect / 100;
      multiplierIRPF = (afect * 0.30) / 100;
    }
  }

  return { multiplierIVA, multiplierIRPF };
}

/**
 * Calcula los datos del Modelo 115 (Retenciones sobre alquileres de inmuebles urbanos)
 */
function calculateModelo115QuarterData(allGastos, selYear, selQuarter) {
  const qGastos = (allGastos || []).filter(g => {
    if (!g || g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return false;
    const isRental = g.categoria === 'alquiler' || g.categoria === 'arrendamientos' || (g.assetType === 'inmueble' && Number(g.irpfRate) === 19);
    if (!isRental) return false;
    const parts = parseGastoDate(g.fecha);
    if (parts.length !== 3) return false;
    const y = parseInt(parts[0]);
    const m = parseInt(parts[1]) - 1;
    const q = Math.floor(m / 3) + 1;
    return y === selYear && q === selQuarter;
  });

  let baseTotal = 0;
  let retTotal = 0;
  const perceptoresSet = new Set();

  const items = qGastos.map(g => {
    const base = parseFloat(g.base) || 0;
    const rate = (g.irpfRate !== undefined && g.irpfRate !== null && g.irpfRate !== '') ? parseFloat(g.irpfRate) : 19;
    const ret = (g.irpfAmt !== undefined && g.irpfAmt !== null && g.irpfAmt !== '')
      ? (parseFloat(g.irpfAmt) || 0)
      : Math.round((base * (rate / 100) + Number.EPSILON) * 100) / 100;
    baseTotal += base;
    retTotal += ret;
    const perceptorKey = (g.proveedor || g.nif || g.concepto || 'Arrendador').trim().toLowerCase();
    perceptoresSet.add(perceptorKey);

    return {
      id: g.id,
      fecha: g.fecha,
      concepto: g.concepto,
      proveedor: g.proveedor || 'Arrendador',
      nif: g.nif || '',
      base: base,
      ivaAmt: g.ivaAmt || 0,
      irpfRate: rate,
      irpfAmt: ret,
      total: g.total
    };
  });

  baseTotal = Math.round((baseTotal + Number.EPSILON) * 100) / 100;
  retTotal = Math.round((retTotal + Number.EPSILON) * 100) / 100;
  const numPerceptores = perceptoresSet.size;

  return {
    year: selYear,
    quarter: selQuarter,
    c01: numPerceptores,
    c02: baseTotal,
    c03: retTotal,
    c04: 0,
    c05: retTotal,
    items
  };
}

function parseSafeGastoDateParts(fecha) {
  if (typeof parseGastoDate === 'function') {
    const p = parseGastoDate(fecha);
    if (p && p.length === 3) return [parseInt(p[0], 10), parseInt(p[1], 10), parseInt(p[2], 10)];
  }
  const raw = String(fecha || '').split(/[-/]/).map(s => s.trim());
  if (raw.length === 3) {
    if (raw[0].length === 4) return [parseInt(raw[0], 10), parseInt(raw[1], 10), parseInt(raw[2], 10)];
    if (raw[2].length === 4) return [parseInt(raw[2], 10), parseInt(raw[1], 10), parseInt(raw[0], 10)];
  }
  return [];
}

function downloadCsvWithUtf8Bom(filename, headerLine, rowArrays) {
  let csvContent = headerLine + '\n';
  rowArrays.forEach(cols => {
    csvContent += cols.join(';') + '\n';
  });
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderAnnualModelCuadreStatus(container, opts) {
  if (!container) return;
  const {
    year, annualRet, quarterlyRetMap, quarterlyTotalRet,
    isCuadreExacto, cuadreDiff, quarterlyLabel, annualLabel, emptyText, eurFn
  } = opts;

  if (annualRet === 0 && quarterlyTotalRet === 0) {
    container.innerHTML = `
      <div style="display:inline-flex; align-items:center; gap:6px; padding:6px 12px; border-radius:20px; background:var(--bg-input); border:1px solid var(--border-color); color:var(--text-dim); font-size:11.5px;">
        <span>ℹ️ ${emptyText}</span>
      </div>
    `;
  } else if (isCuadreExacto) {
    container.innerHTML = `
      <div style="display:inline-flex; align-items:center; gap:6px; padding:6px 14px; border-radius:20px; background:rgba(34, 197, 94, 0.12); color:#16a34a; font-weight:600; font-size:12px; border:1px solid rgba(34, 197, 94, 0.3);">
        <span>✅ Cuadre Exacto con ${quarterlyLabel} (Suma 1T..4T: ${eurFn(quarterlyTotalRet)} € = ${annualLabel}: ${eurFn(annualRet)} €)</span>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div style="padding:10px 14px; border-radius:8px; background:#fff3e0; border:1px solid #ffb74d; color:#c2410c; font-size:12px; line-height:1.45;">
        <div style="font-weight:700; display:flex; align-items:center; gap:6px; margin-bottom:4px;">
          <span>⚠️ Descuadre detectado (Diferencia: ${eurFn(cuadreDiff)} €)</span>
        </div>
        <div>Suma autoliquidada ${quarterlyLabel} (1T..4T): <strong>${eurFn(quarterlyTotalRet)} €</strong> vs Suma de perceptores ${annualLabel}: <strong>${eurFn(annualRet)} €</strong>.</div>
        <div style="margin-top:4px; font-size:11px; color:#9a3412;">Desglose ${quarterlyLabel}: 1T: ${eurFn(quarterlyRetMap[1].ret)} € | 2T: ${eurFn(quarterlyRetMap[2].ret)} € | 3T: ${eurFn(quarterlyRetMap[3].ret)} € | 4T: ${eurFn(quarterlyRetMap[4].ret)} €</div>
      </div>
    `;
  }
}

function matchProveedorRecord(allProveedores, matchedProvId, rawNif, rawName) {
  if (!Array.isArray(allProveedores) || allProveedores.length === 0) return { rawNif, rawName, matchedProvId };
  const pMatch = allProveedores.find(p => {
    if (matchedProvId && (p.id === matchedProvId || String(p.id) === String(matchedProvId))) return true;
    if (rawNif && p.nif && p.nif.trim().toUpperCase() === rawNif.toUpperCase()) return true;
    if (rawName && p.nombre && p.nombre.trim().toLowerCase() === rawName.toLowerCase()) return true;
    return false;
  });
  if (pMatch) {
    if (!rawNif && pMatch.nif) rawNif = pMatch.nif.trim();
    if (!rawName && pMatch.nombre) rawName = pMatch.nombre.trim();
    if (!matchedProvId && pMatch.id) matchedProvId = pMatch.id;
  }
  return { rawNif, rawName, matchedProvId };
}

/**
 * Resumen Anual Modelo 180 (Declaración informativa anual de retenciones e ingresos a cuenta sobre alquileres)
 */
function calculateModelo180AnnualData(allGastos, selYear, allProveedores = []) {
  const targetYear = parseInt(selYear, 10);
  const quarterlyM115 = {
    1: { base: 0, ret: 0 },
    2: { base: 0, ret: 0 },
    3: { base: 0, ret: 0 },
    4: { base: 0, ret: 0 }
  };

  let totalBase = 0;
  let totalRet = 0;
  const perceptoresMap = {};

  (allGastos || []).forEach(g => {
    if (!g || g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
    const isRental = g.categoria === 'alquiler' || g.categoria === 'arrendamientos' || (g.assetType === 'inmueble' && Number(g.irpfRate) === 19);
    if (!isRental) return;

    const parts = parseSafeGastoDateParts(g.fecha);
    if (!parts || parts.length !== 3 || parts[0] !== targetYear) return;
    const m = parts[1] - 1;
    const q = Math.floor(m / 3) + 1;

    const base = Math.round(((parseFloat(g.base) || 0) + Number.EPSILON) * 100) / 100;
    let ret = parseFloat(g.irpfAmt);
    if (isNaN(ret) || ret === 0) {
      const rate = (g.irpfRate !== undefined && g.irpfRate !== null) ? parseFloat(g.irpfRate) : 19;
      ret = rate > 0 ? Math.round(((base * (rate / 100)) + Number.EPSILON) * 100) / 100 : 0;
    } else {
      ret = Math.round((ret + Number.EPSILON) * 100) / 100;
    }

    let rawName = (g.proveedor || g.concepto || '').trim();
    let rawNif = (g.nif || g.dni || g.cif || '').trim();
    let matchedProvId = g.providerId || null;
    ({ rawNif, rawName, matchedProvId } = matchProveedorRecord(allProveedores, matchedProvId, rawNif, rawName));

    if (!rawName) rawName = 'Arrendador';
    const cleanNif = rawNif.toUpperCase().replace(/\s+/g, '');
    const hasMissingNif = !cleanNif || cleanNif === '—' || cleanNif === '-' || cleanNif.length < 5;

    if (q >= 1 && q <= 4) {
      quarterlyM115[q].base = Math.round((quarterlyM115[q].base + base + Number.EPSILON) * 100) / 100;
      quarterlyM115[q].ret = Math.round((quarterlyM115[q].ret + ret + Number.EPSILON) * 100) / 100;
    }

    const groupKey = hasMissingNif
      ? `NAME_${rawName.toLowerCase()}`
      : `NIF_${cleanNif}`;

    if (!perceptoresMap[groupKey]) {
      perceptoresMap[groupKey] = {
        nombre: rawName,
        nif: hasMissingNif ? '—' : cleanNif,
        hasMissingNif,
        proveedorId: matchedProvId,
        baseAnual: 0,
        retAnual: 0,
        numFacturas: 0
      };
    }

    perceptoresMap[groupKey].baseAnual += base;
    perceptoresMap[groupKey].retAnual += ret;
    perceptoresMap[groupKey].numFacturas += 1;

    totalBase += base;
    totalRet += ret;
  });

  totalBase = Math.round((totalBase + Number.EPSILON) * 100) / 100;
  totalRet = Math.round((totalRet + Number.EPSILON) * 100) / 100;

  const perceptores = Object.values(perceptoresMap).map(p => {
    const baseAnual = Math.round((p.baseAnual + Number.EPSILON) * 100) / 100;
    const retAnual = Math.round((p.retAnual + Number.EPSILON) * 100) / 100;
    const tipoMedio = baseAnual > 0 ? (Math.round((retAnual / baseAnual * 100) * 10) / 10).toFixed(1) + '%' : '0.0%';
    return { ...p, baseAnual, retAnual, tipoMedio };
  });

  perceptores.sort((a, b) => {
    if (a.hasMissingNif && !b.hasMissingNif) return -1;
    if (!a.hasMissingNif && b.hasMissingNif) return 1;
    return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
  });

  const totalM115Ret = Math.round((quarterlyM115[1].ret + quarterlyM115[2].ret + quarterlyM115[3].ret + quarterlyM115[4].ret + Number.EPSILON) * 100) / 100;
  const cuadreDiff = Math.round(Math.abs(totalRet - totalM115Ret) * 100) / 100;
  const isCuadreExacto = cuadreDiff < 0.02;
  const numMissingNif = perceptores.filter(p => p.hasMissingNif).length;

  return {
    year: targetYear,
    c01: perceptores.length,
    c02: totalBase,
    c03: totalRet,
    totalBase,
    totalRet,
    totalM115Ret,
    cuadreDiff,
    isCuadreExacto,
    numMissingNif,
    quarterlyM115,
    perceptores
  };
}

/**
 * Renderiza el Borrador Anual del Modelo 180 dentro del panel #tax-pane-m115
 */
async function updateModelo180(allGastos, selYear) {
  let allProveedores = [];
  try {
    if (typeof getAllProveedoresFromDB === 'function') {
      allProveedores = (await getAllProveedoresFromDB()) || [];
    }
  } catch (e) {
    console.warn('Error al cargar proveedores para Modelo 180:', e);
  }

  const data = calculateModelo180AnnualData(allGastos, selYear, allProveedores);
  window.__lastM180Data = data;

  const eurFn = typeof eur === 'function' ? eur : (n => (typeof n === 'number' ? n.toFixed(2).replace('.', ',') : '0,00'));
  const escFn = typeof escHtmlStrict === 'function'
    ? escHtmlStrict
    : (s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'));

  const numPercEl = document.getElementById('m180-total-arrendadores');
  const baseEl = document.getElementById('m180-total-base');
  const retEl = document.getElementById('m180-total-retenciones');
  if (numPercEl) numPercEl.textContent = data.c01;
  if (baseEl) baseEl.textContent = eurFn(data.totalBase) + ' €';
  if (retEl) retEl.textContent = eurFn(data.totalRet) + ' €';

  renderAnnualModelCuadreStatus(document.getElementById('m180-cuadre-container'), {
    year: data.year,
    annualRet: data.totalRet,
    quarterlyRetMap: data.quarterlyM115,
    quarterlyTotalRet: data.totalM115Ret,
    isCuadreExacto: data.isCuadreExacto,
    cuadreDiff: data.cuadreDiff,
    quarterlyLabel: 'M115',
    annualLabel: 'M180',
    emptyText: `Sin retenciones por alquiler de locales registradas en el ejercicio ${data.year}`,
    eurFn
  });

  const nifAlertContainer = document.getElementById('m180-nif-alert-container');
  if (nifAlertContainer) {
    if (data.numMissingNif > 0) {
      nifAlertContainer.innerHTML = `
        <div style="background:#fee2e2; border-left:4px solid #dc2626; color:#991b1b; padding:8px 12px; border-radius:6px; font-size:11.5px; margin-bottom:12px; line-height:1.4;">
          <strong>⚠️ Atención para la AEAT:</strong> Hay <strong>${data.numMissingNif}</strong> arrendador${data.numMissingNif === 1 ? '' : 'es'} sin NIF/CIF válido. Para presentar el Modelo 180 necesitarás el NIF del propietario y la referencia catastral del local.
        </div>
      `;
    } else {
      nifAlertContainer.innerHTML = '';
    }
  }

  const tbody = document.getElementById('m180-perceptores-tbody');
  if (tbody) {
    tbody.innerHTML = '';
    if (data.perceptores.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="4" style="padding:16px; text-align:center; color:var(--text-dim); font-style:italic;">
            No se han registrado gastos de alquiler de local con retención en el ejercicio ${data.year}.
          </td>
        </tr>
      `;
      return;
    }

    data.perceptores.forEach(p => {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-color)';

      const nifBadge = p.hasMissingNif
        ? `<span style="display:inline-block; font-size:10px; padding:2px 6px; border-radius:4px; background:#fee2e2; color:#b91c1c; font-weight:600; margin-left:6px;">⚠️ Falta NIF</span>
           <button type="button" class="btn-sm" data-target="${escFn(p.proveedorId || p.nombre)}" onclick="editProveedorFromM190(this.dataset.target)" style="margin-left:6px; padding:2px 6px; font-size:10px; cursor:pointer; background:var(--primary); color:#fff; border:none; border-radius:4px;">✏️ Añadir NIF</button>`
        : `<span style="color:var(--text-dim); font-size:10.5px; margin-left:4px;">(${escFn(p.nif)})</span>`;

      tr.innerHTML = `
        <td style="padding:8px 10px;">
          <div style="font-weight:600; color:var(--text-main); display:flex; align-items:center; flex-wrap:wrap; gap:4px;">
            <span>${escFn(p.nombre)}</span>
            ${nifBadge}
          </div>
          <div style="font-size:10px; color:var(--text-dim); margin-top:2px;">${p.numFacturas} recibo${p.numFacturas === 1 ? '' : 's'}/factura${p.numFacturas === 1 ? '' : 's'} de alquiler</div>
        </td>
        <td style="padding:8px 10px; text-align:right; font-weight:600; color:var(--text-main);">
          ${eurFn(p.baseAnual)} €
        </td>
        <td style="padding:8px 10px; text-align:right; font-weight:bold; color:var(--danger);">
          ${eurFn(p.retAnual)} €
        </td>
        <td style="padding:8px 10px; text-align:right; color:var(--text-dim); font-weight:600;">
          ${p.tipoMedio}
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
}

function exportModelo180CSV() {
  const data = window.__lastM180Data;
  if (!data || !data.perceptores || data.perceptores.length === 0) {
    if (typeof showToast === 'function') {
      showToast('No hay arrendadores ni retenciones en el Modelo 180 para exportar.', 'warning');
    } else {
      alert('No hay arrendadores ni retenciones en el Modelo 180 para exportar.');
    }
    return;
  }

  const safeCell = typeof sanitizeSpreadsheetCsvField === 'function'
    ? sanitizeSpreadsheetCsvField
    : (v => `"${String(v ?? '').replace(/[\r\n]+/g, ' ').replace(/"/g, '""')}"`);

  const rows = [
    [safeCell('BORRADOR ORIENTATIVO — VERIFICAR ANTES DE PRESENTAR EN AEAT'), safeCell(`Ejercicio ${data.year || new Date().getFullYear()}`), '', '', '', ''],
    ...data.perceptores.map(p => [
      safeCell(p.hasMissingNif ? '' : (p.nif || '')),
      safeCell(p.nombre || ''),
      (typeof p.baseAnual === 'number' ? p.baseAnual : 0).toFixed(2),
      (typeof p.retAnual === 'number' ? p.retAnual : 0).toFixed(2),
      safeCell(p.tipoMedio || '19.0%'),
      String(p.numFacturas || 0)
    ])
  ];

  downloadCsvWithUtf8Bom(
    `Modelo_180_Arrendadores_${data.year || new Date().getFullYear()}.csv`,
    'NIF Arrendador;Nombre / Razon Social;Base Retenciones Anual;Retenciones Practicadas;Tipo Medio;Num Recibos',
    rows
  );
}

/**
 * Resumen Anual Modelo 190 (Declaración informativa anual de retenciones e ingresos a cuenta del IRPF - M111)
 * Agrupa por NIF y Clave AEAT (Clave A: Nóminas/Empleados, Clave G.01: Profesionales)
 * y realiza el cuadre riguroso frente a los 4 trimestres del Modelo 111.
 */
function calculateModelo190AnnualData(allGastos, selYear, allProveedores = [], allEmpleados = []) {
  const targetYear = parseInt(selYear, 10);
  const perceptoresMap = {};
  
  const quarterlyM111 = {
    1: { base: 0, ret: 0 },
    2: { base: 0, ret: 0 },
    3: { base: 0, ret: 0 },
    4: { base: 0, ret: 0 }
  };

  let totalBase = 0;
  let totalRet = 0;

  // Filtrar por año y trimestre válido (excluyendo alquileres M115/M180 y traspasos/personales)
  (allGastos || []).forEach(g => {
    if (!g || !g.fecha || g.anulado) return;
    if (g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
    const isRental = g.categoria === 'alquiler' || (g.assetType === 'inmueble' && g.irpfRate === 19) || g.esAlquiler === true;
    if (isRental) return;

    const parts = parseSafeGastoDateParts(g.fecha);
    if (!parts || parts.length !== 3) return;
    const y = parts[0];
    if (y !== targetYear) return;
    const m = parts[1] - 1; // 0..11
    const q = Math.floor(m / 3) + 1; // 1..4

    // Retención aplicable
    const base = Math.round(((parseFloat(g.base) || 0) + Number.EPSILON) * 100) / 100;
    let ret = parseFloat(g.irpfAmt);
    if (isNaN(ret) || ret === 0) {
      const rate = parseFloat(g.irpfRate) || 0;
      if (rate > 0) {
        ret = Math.round(((base * (rate / 100)) + Number.EPSILON) * 100) / 100;
      } else {
        ret = 0;
      }
    } else {
      ret = Math.round((ret + Number.EPSILON) * 100) / 100;
    }

    if (ret <= 0) return; // Solo gastos con retención efectiva de IRPF

    // Determinar Clave y Subclave de Percepción AEAT
    let clave = 'G';
    let subclave = '01';
    let claveDisplay = 'Clave G.01 (Profesionales)';

    if (g.categoria === 'sueldos_salarios' || g.isEmpleado || g.clave === 'A') {
      clave = 'A';
      subclave = '';
      claveDisplay = 'Clave A (Nóminas)';
    } else if (g.clave) {
      clave = g.clave;
      subclave = g.subclave || (clave === 'G' ? '01' : '');
      claveDisplay = clave === 'A' ? 'Clave A (Nóminas)' : `Clave ${clave}${subclave ? '.' + subclave : ''}`;
    }

    // Identificación del perceptor
    let rawName = (g.proveedor || g.concepto || '').trim();
    let rawNif = (g.nif || g.dni || g.cif || '').trim();
    let matchedProvId = g.providerId || null;

    // Cruzar con el maestro de proveedores si falta NIF o para obtener providerId
    ({ rawNif, rawName, matchedProvId } = matchProveedorRecord(allProveedores, matchedProvId, rawNif, rawName));

    // Cruzar con empleados si es Clave A
    if (clave === 'A' && Array.isArray(allEmpleados) && allEmpleados.length > 0) {
      const eMatch = allEmpleados.find(e => {
        if (rawNif && e.nif && e.nif.trim().toUpperCase() === rawNif.toUpperCase()) return true;
        if (rawName && e.nombre && e.nombre.trim().toLowerCase() === rawName.toLowerCase()) return true;
        return false;
      });
      if (eMatch) {
        if (!rawNif && eMatch.nif) rawNif = eMatch.nif.trim();
        if (!rawName && eMatch.nombre) rawName = eMatch.nombre.trim();
      }
    }

    if (!rawName) rawName = 'Perceptor Sin Nombre';
    const cleanNif = rawNif.toUpperCase().replace(/\s+/g, '');
    const hasMissingNif = !cleanNif || cleanNif === '—' || cleanNif === '-' || cleanNif.length < 5;

    // Acumulación trimestral de M111 para el cuadre
    if (q >= 1 && q <= 4) {
      quarterlyM111[q].base = Math.round((quarterlyM111[q].base + base + Number.EPSILON) * 100) / 100;
      quarterlyM111[q].ret = Math.round((quarterlyM111[q].ret + ret + Number.EPSILON) * 100) / 100;
    }

    // Clave de agrupación de perceptor:
    // Si tiene NIF válido, agrupamos por NIF + Clave + Subclave.
    // Si no tiene NIF, agrupamos por Nombre normalizado + Clave + Subclave.
    const groupKey = hasMissingNif
      ? `NAME_${rawName.toLowerCase()}_${clave}_${subclave}`
      : `NIF_${cleanNif}_${clave}_${subclave}`;

    if (!perceptoresMap[groupKey]) {
      perceptoresMap[groupKey] = {
        id: groupKey,
        nombre: rawName,
        nif: hasMissingNif ? '' : cleanNif,
        hasMissingNif,
        proveedorId: matchedProvId,
        clave,
        subclave,
        claveDisplay,
        base: 0,
        retencion: 0,
        numOperaciones: 0
      };
    }

    perceptoresMap[groupKey].base += base;
    perceptoresMap[groupKey].retencion += ret;
    perceptoresMap[groupKey].numOperaciones += 1;

    totalBase += base;
    totalRet += ret;
  });

  totalBase = Math.round((totalBase + Number.EPSILON) * 100) / 100;
  totalRet = Math.round((totalRet + Number.EPSILON) * 100) / 100;

  const perceptores = Object.values(perceptoresMap).map(p => {
    const pBase = Math.round((p.base + Number.EPSILON) * 100) / 100;
    const pRet = Math.round((p.retencion + Number.EPSILON) * 100) / 100;
    const tipoMedio = pBase > 0
      ? (Math.round((pRet / pBase * 100) * 10) / 10).toFixed(1) + '%'
      : '0.0%';
    return {
      ...p,
      base: pBase,
      retencion: pRet,
      tipoMedio
    };
  });

  // Ordenar perceptores: primero aquellos a los que les falta NIF, luego alfabéticamente
  perceptores.sort((a, b) => {
    if (a.hasMissingNif && !b.hasMissingNif) return -1;
    if (!a.hasMissingNif && b.hasMissingNif) return 1;
    return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' });
  });

  const totalM111Ret = Math.round((quarterlyM111[1].ret + quarterlyM111[2].ret + quarterlyM111[3].ret + quarterlyM111[4].ret + Number.EPSILON) * 100) / 100;
  const cuadreDiff = Math.round(Math.abs(totalRet - totalM111Ret) * 100) / 100;
  const isCuadreExacto = cuadreDiff < 0.02;
  const numMissingNif = perceptores.filter(p => p.hasMissingNif).length;

  return {
    year: targetYear,
    c01: perceptores.length, // Casilla 01: Número total de perceptores
    c02: totalBase,          // Casilla 02: Total percepciones íntegras
    c03: totalRet,           // Casilla 03: Total retenciones practicadas
    totalM111Ret,
    cuadreDiff,
    isCuadreExacto,
    numMissingNif,
    quarterlyM111,
    perceptores
  };
}

/**
 * Renderiza el Borrador Anual del Modelo 190 dentro del panel #tax-pane-m111
 */
async function updateModelo190(allGastos, selYear) {
  let allProveedores = [];
  try {
    if (typeof getAllProveedoresFromDB === 'function') {
      allProveedores = (await getAllProveedoresFromDB()) || [];
    }
  } catch (e) {
    console.warn('Error al cargar proveedores para Modelo 190:', e);
  }

  let allEmpleados = [];
  try {
    if (typeof getProfile === 'function') {
      const prof = getProfile();
      if (prof && Array.isArray(prof.empleados)) {
        allEmpleados = prof.empleados;
      }
    }
  } catch (e) {
    console.warn('Error al cargar empleados para Modelo 190:', e);
  }

  const data = calculateModelo190AnnualData(allGastos, selYear, allProveedores, allEmpleados);
  window.__lastM190Data = data;

  const eurFn = typeof eur === 'function' ? eur : (n => (typeof n === 'number' ? n.toFixed(2).replace('.', ',') : '0,00'));
  const escFn = typeof escHtmlStrict === 'function'
    ? escHtmlStrict
    : (s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'));

  // Actualizar KPIs de la cabecera
  const numPercEl = document.getElementById('m190-total-perceptores');
  const baseEl = document.getElementById('m190-total-percepciones');
  const retEl = document.getElementById('m190-total-retenciones');

  if (numPercEl) numPercEl.textContent = data.c01;
  if (baseEl) baseEl.textContent = eurFn(data.c02) + ' €';
  if (retEl) retEl.textContent = eurFn(data.c03) + ' €';

  // Contenedor de Cuadre frente a M111
  renderAnnualModelCuadreStatus(document.getElementById('m190-cuadre-container'), {
    year: data.year,
    annualRet: data.c03,
    quarterlyRetMap: data.quarterlyM111,
    quarterlyTotalRet: data.totalM111Ret,
    isCuadreExacto: data.isCuadreExacto,
    cuadreDiff: data.cuadreDiff,
    quarterlyLabel: 'M111',
    annualLabel: 'M190',
    emptyText: `Sin retenciones de IRPF registradas en el ejercicio ${data.year}`,
    eurFn
  });

  // Alerta si hay perceptores con NIF ausente
  const nifAlertContainer = document.getElementById('m190-nif-alert-container');
  if (nifAlertContainer) {
    if (data.numMissingNif > 0) {
      nifAlertContainer.innerHTML = `
        <div style="background:#fee2e2; border-left:4px solid #dc2626; color:#991b1b; padding:8px 12px; border-radius:6px; font-size:11.5px; margin-bottom:12px; line-height:1.4;">
          <strong>⚠️ Atención para la AEAT:</strong> Hay <strong>${data.numMissingNif}</strong> perceptor${data.numMissingNif === 1 ? '' : 'es'} sin NIF/CIF válido. La Agencia Tributaria rechazará el Modelo 190 si no se identifica cada perceptor. Pulsa en <em>"✏️ Añadir NIF"</em> para corregirlo en su ficha.
        </div>
      `;
    } else {
      nifAlertContainer.innerHTML = '';
    }
  }

  // Renderizar filas de la tabla
  const tbody = document.getElementById('m190-perceptores-tbody');
  if (tbody) {
    tbody.innerHTML = '';
    if (data.perceptores.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="padding:16px; text-align:center; color:var(--text-dim); font-style:italic;">
            No se han registrado facturas ni nóminas con retención de IRPF para el ejercicio ${data.year}.
          </td>
        </tr>
      `;
      return;
    }

    data.perceptores.forEach(p => {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-color)';

      const nifBadge = p.hasMissingNif
        ? `<span style="display:inline-block; font-size:10px; padding:2px 6px; border-radius:4px; background:#fee2e2; color:#b91c1c; font-weight:600; margin-left:6px;">⚠️ Falta NIF (Obligatorio en M190)</span>
           <button type="button" class="btn-sm" data-target="${escFn(p.proveedorId || p.nombre)}" onclick="editProveedorFromM190(this.dataset.target)" style="margin-left:6px; padding:2px 6px; font-size:10px; cursor:pointer; background:var(--primary); color:#fff; border:none; border-radius:4px;">✏️ Añadir NIF</button>`
        : `<span style="color:var(--text-dim); font-size:10.5px; margin-left:4px;">(${escFn(p.nif)})</span>`;

      const claveBadge = p.clave === 'A'
        ? `<span style="background:rgba(14, 165, 233, 0.15); color:#0284c7; padding:3px 7px; border-radius:4px; font-weight:600; font-size:10.5px;">Clave A (Nómina)</span>`
        : `<span style="background:rgba(139, 92, 246, 0.15); color:#7c3aed; padding:3px 7px; border-radius:4px; font-weight:600; font-size:10.5px;">Clave G.01 (Prof.)</span>`;

      tr.innerHTML = `
        <td style="padding:8px 10px;">
          <div style="font-weight:600; color:var(--text-main); display:flex; align-items:center; flex-wrap:wrap; gap:4px;">
            <span>${escFn(p.nombre)}</span>
            ${nifBadge}
          </div>
          <div style="font-size:10px; color:var(--text-dim); margin-top:2px;">${p.numOperaciones} factura${p.numOperaciones === 1 ? '' : 's'}/pago${p.numOperaciones === 1 ? '' : 's'}</div>
        </td>
        <td style="padding:8px 10px; text-align:center;">
          ${claveBadge}
        </td>
        <td style="padding:8px 10px; text-align:right; font-weight:600; color:var(--text-main);">
          ${eurFn(p.base)} €
        </td>
        <td style="padding:8px 10px; text-align:right; font-weight:bold; color:var(--danger);">
          ${eurFn(p.retencion)} €
        </td>
        <td style="padding:8px 10px; text-align:right; color:var(--text-dim); font-weight:600;">
          ${p.tipoMedio}
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
}

/**
 * Abre la edición o creación del proveedor desde el botón del Modelo 190
 */
async function editProveedorFromM190(target) {
  if (typeof editProveedor === 'function') {
    await editProveedor(target);
  } else if (typeof openProveedorForm === 'function') {
    openProveedorForm();
    const nombreInput = document.getElementById('crm-proveedor-nombre');
    if (nombreInput) nombreInput.value = target || '';
  }
}

/**
 * Exporta la relación de perceptores y retenciones del Modelo 190 a un archivo CSV estructurado
 */
function exportModelo190CSV() {
  const data = window.__lastM190Data;
  if (!data || !data.perceptores || data.perceptores.length === 0) {
    if (typeof showToast === 'function') {
      showToast('No hay perceptores ni retenciones en el Modelo 190 para exportar.', 'warning');
    } else {
      alert('No hay perceptores ni retenciones en el Modelo 190 para exportar.');
    }
    return;
  }

  const safeCell = typeof sanitizeSpreadsheetCsvField === 'function'
    ? sanitizeSpreadsheetCsvField
    : (v => `"${String(v ?? '').replace(/[\r\n]+/g, ' ').replace(/"/g, '""')}"`);

  const rows = [
    [safeCell('BORRADOR ORIENTATIVO — VERIFICAR ANTES DE PRESENTAR EN AEAT'), safeCell(`Ejercicio ${data.year || new Date().getFullYear()}`), '', '', '', '', ''],
    ...data.perceptores.map(p => [
      safeCell(p.nif || ''),
      safeCell(p.nombre || ''),
      safeCell(p.clave || 'G'),
      safeCell(p.subclave || ''),
      (typeof p.base === 'number' ? p.base : 0).toFixed(2),
      (typeof p.retencion === 'number' ? p.retencion : 0).toFixed(2),
      safeCell(p.tipoMedio || '0%')
    ])
  ];

  downloadCsvWithUtf8Bom(
    `Modelo_190_Relacion_Perceptores_${data.year || new Date().getFullYear()}.csv`,
    'NIF Perceptor;Nombre / Razon Social;Clave;Subclave;Percepciones Integras;Retenciones Practicadas;Tipo Medio Retencion',
    rows
  );
}

if (typeof window !== 'undefined') {
  window.getGastoTaxMultipliers = getGastoTaxMultipliers;
}

function calculateAndRenderModelo390(allDocs, allGastos, selYear) {
  const tbody = document.getElementById('m390-quarters-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  const currentProf = typeof getProfile === 'function' ? getProfile() : {};
  const isIvaExemptProfile = Boolean(currentProf && (currentProf.recargoEquivalencia || currentProf.specialCollective === 'reagp' || currentProf.ivaEnabled === false));
  const prorrataRaw = currentProf && currentProf.prorrataIva !== undefined ? parseFloat(currentProf.prorrataIva) : 100;
  const prorrataFactor = (!isNaN(prorrataRaw) && prorrataRaw >= 0 && prorrataRaw <= 100) ? (prorrataRaw / 100) : 1;

  let annualBase = 0;
  let annualDev = 0;
  let annualDed = 0;

  for (let q = 1; q <= 4; q++) {
    let qBase = 0;
    let qDev = 0;
    let qDed = 0;

    if (!isIvaExemptProfile) {
      // 1. Filtrar facturas nacionales/sujetas de este trimestre (excluyendo anuladas y ventas OSS)
      const qInvoices = (allDocs || []).filter(doc => {
        if (!doc || doc.type !== 'factura' || doc.isOmitted || doc.anulada) return false;
        if (doc.isOssSale && doc.ossCountry && String(doc.ossCountry).toUpperCase() !== 'ES') return false;
        const parts = parseInvoiceDate(doc.fecha);
        if (parts.length !== 3) return false;
        const docM = parseInt(parts[1], 10) - 1;
        const docY = parseInt(parts[2], 10);
        const docQ = Math.floor(docM / 3) + 1;
        return docY === selYear && docQ === q;
      });

      // Calcular IVA Devengado
      qInvoices.forEach(inv => {
        let invHasPartidas = Array.isArray(inv.partidas) && inv.partidas.length > 0;
        if (invHasPartidas) {
          const addProjItem = (item) => {
            const base = typeof getLineNetSubtotal === 'function'
              ? getLineNetSubtotal(item)
              : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
                ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
                : (parseFloat(item.precio) || 0));
            const rate = item.iva !== undefined ? item.iva : (inv.ivaRate !== undefined ? inv.ivaRate : 10);
            const roundedBase = Math.round((base + Number.EPSILON) * 100) / 100;
            const cuota = Math.round(((roundedBase * rate / 100) + Number.EPSILON) * 100) / 100;
            qBase += roundedBase;
            qDev += cuota;
          };
          inv.partidas.forEach(p => {
            if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
              p.subpartidas.forEach(addProjItem);
            } else {
              addProjItem(p);
            }
          });
        } else {
          const fallbackBase = Math.round(((parseFloat(inv.bruto || inv.base || 0)) + Number.EPSILON) * 100) / 100;
          const fallbackIva = Math.round(((parseFloat(inv.ivaAmt || 0)) + Number.EPSILON) * 100) / 100;
          qBase += fallbackBase;
          qDev += fallbackIva;
        }
      });

      // 2. Calcular IVA Deducible del trimestre (misma lógica de plazos virtuales que M303)
      (allGastos || []).forEach(g => {
        if (!g || g.anulado || g.categoria === 'tributos' || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
        const { multiplierIVA } = typeof getGastoTaxMultipliers === 'function' ? getGastoTaxMultipliers(g) : { multiplierIVA: 1 };
        const opTipo = typeof getGastoOperacionTipo === 'function' ? getGastoOperacionTipo(g) : (g.operacionTipo || 'interior');
        const autoRate = typeof getGastoAutoIvaRate === 'function' ? getGastoAutoIvaRate(g) : (parseFloat(g.autoIvaRate) || 21);

        const addGastoDed = (baseAmt, ivaRawAmt) => {
          if (opTipo === 'intracomunitaria' || opTipo === 'isp') {
            const quota = Math.round(((baseAmt * autoRate / 100) + Number.EPSILON) * 100) / 100;
            qDev += quota;
            qDed += quota * multiplierIVA;
          } else {
            qDed += ivaRawAmt * multiplierIVA;
          }
        };

        if (g.isVirtualParent && g.plazoNum > 0 && g.plazoTipo !== 'prestamo' && typeof calculateInstallmentDate === 'function') {
          const basePer = (parseFloat(g.base) || 0) / g.plazoNum;
          const ivaPer = (parseFloat(g.ivaAmt) || 0) / g.plazoNum;
          for (let i = 0; i < g.plazoNum; i++) {
            const instDate = calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo);
            const parts = parseGastoDate(instDate);
            if (parts.length === 3) {
              const docY = parseInt(parts[0], 10);
              const docQ = Math.floor((parseInt(parts[1], 10) - 1) / 3) + 1;
              if (docY === selYear && docQ === q) addGastoDed(basePer, ivaPer);
            }
          }
        } else {
          const parts = parseGastoDate(g.fecha);
          if (parts.length === 3) {
            const docY = parseInt(parts[0], 10);
            const docQ = Math.floor((parseInt(parts[1], 10) - 1) / 3) + 1;
            if (docY === selYear && docQ === q) addGastoDed(parseFloat(g.base) || 0, parseFloat(g.ivaAmt) || 0);
          }
        }
      });

      qBase = Math.round((qBase + Number.EPSILON) * 100) / 100;
      qDev = Math.round((qDev + Number.EPSILON) * 100) / 100;

      if (prorrataFactor >= 0 && prorrataFactor < 1) {
        qDed = Math.round((qDed * prorrataFactor + Number.EPSILON) * 100) / 100;
      } else {
        qDed = Math.round((qDed + Number.EPSILON) * 100) / 100;
      }
    }

    const qNet = Math.round((qDev - qDed + Number.EPSILON) * 100) / 100;
    
    annualBase += qBase;
    annualDev += qDev;
    annualDed += qDed;
    
    const tr = document.createElement('tr');
    tr.style.borderBottom = '1px solid var(--border-color)';
    tr.innerHTML = `
      <td style="padding:8px 4px; font-weight:600;">${q}º Trimestre</td>
      <td style="padding:8px 4px; text-align:right;">${eur(qBase)} €</td>
      <td style="padding:8px 4px; text-align:right;">${eur(qDev)} €</td>
      <td style="padding:8px 4px; text-align:right; color:var(--danger);">${eur(qDed)} €</td>
      <td style="padding:8px 4px; text-align:right; font-weight:bold; color:${qNet >= 0 ? 'var(--danger)' : 'var(--success)'};">${qNet >= 0 ? '+' : ''}${eur(qNet)} €</td>
    `;
    tbody.appendChild(tr);
  }
  
  annualBase = Math.round(annualBase * 100) / 100;
  annualDev = Math.round(annualDev * 100) / 100;
  annualDed = Math.round(annualDed * 100) / 100;
  const annualNet = Math.round((annualDev - annualDed) * 100) / 100;
  
  document.getElementById('m390-total-base').textContent = eur(annualBase) + ' €';
  document.getElementById('m390-total-dev').textContent = eur(annualDev) + ' €';
  document.getElementById('m390-total-ded').textContent = eur(annualDed) + ' €';
  
  const netEl = document.getElementById('m390-total-net');
  netEl.textContent = (annualNet >= 0 ? '+' : '') + eur(annualNet) + ' €';
  netEl.style.color = annualNet >= 0 ? 'var(--danger)' : 'var(--success)';
}

function renderModelo349Details(sales, purchases, operators) {
  const salesTotalEl = document.getElementById('m349-ventas-total');
  const purchasesTotalEl = document.getElementById('m349-compras-total');
  if (salesTotalEl) salesTotalEl.textContent = eur(sales) + ' €';
  if (purchasesTotalEl) purchasesTotalEl.textContent = eur(purchases) + ' €';
  
  const tbody = document.getElementById('m349-operators-tbody');
  if (tbody) {
    tbody.innerHTML = '';
    const keys = Object.keys(operators);
    if (keys.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="padding:12px; text-align:center; color:var(--text-dim);">No se detectaron transacciones con operadores de la UE.</td></tr>';
      return;
    }
    
    keys.forEach(k => {
      const op = operators[k];
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-color)';
      tr.innerHTML = `
        <td style="padding:8px 4px; font-weight:600;">${esc(k)}</td>
        <td style="padding:8px 4px;">${esc(op.name)}</td>
        <td style="padding:8px 4px; font-weight:bold;">${op.key === 'E' ? 'Ventas (E)' : 'Compras (A)'}</td>
        <td style="padding:8px 4px; text-align:right; font-weight:bold; color:${op.key === 'E' ? 'var(--success)' : 'var(--danger)'};">${eur(op.amount)} €</td>
      `;
      tbody.appendChild(tr);
    });
  }
}

function closeTaxModelPane() {
  document.querySelectorAll('#view-contabilidad .tax-pane-content').forEach(p => p.style.display = 'none');
  
  const subtabs = document.querySelector('.fiscal-models-subtabs-bar');
  if (subtabs) subtabs.style.display = 'flex';

  const isSpecialActive = document.getElementById('subtab-btn-tax-especiales')?.classList.contains('active');
  const periodicView = document.getElementById('tax-periodic-view');
  const specialView = document.getElementById('tax-special-procedures-view');

  if (isSpecialActive) {
    if (specialView) specialView.style.display = 'block';
    if (periodicView) periodicView.style.display = 'none';
  } else {
    if (periodicView) periodicView.style.display = 'block';
    if (specialView) specialView.style.display = 'none';
    const dashboard = document.getElementById('tax-dashboard-view');
    if (dashboard) dashboard.style.display = 'block';
    const toolbar = document.querySelector('#view-contabilidad .history-toolbar');
    if (toolbar) toolbar.style.display = 'flex';
  }
}

// ========================================================
// TRÁMITES ESPECIALES & GUÍAS DE EMERGENCIA AEAT
// ========================================================

function switchFiscalModelsSubTab(subTabId) {
  const btnPeriodicos = document.getElementById('subtab-btn-tax-periodicos');
  const btnEspeciales = document.getElementById('subtab-btn-tax-especiales');
  const viewPeriodicos = document.getElementById('tax-periodic-view');
  const viewEspeciales = document.getElementById('tax-special-procedures-view');

  if (subTabId === 'periodicos') {
    if (btnPeriodicos) {
      btnPeriodicos.classList.add('active');
      btnPeriodicos.classList.remove('secondary');
    }
    if (btnEspeciales) {
      btnEspeciales.classList.remove('active');
      btnEspeciales.classList.add('secondary');
    }
    if (viewPeriodicos) viewPeriodicos.style.display = 'block';
    if (viewEspeciales) viewEspeciales.style.display = 'none';
  } else if (subTabId === 'especiales') {
    if (btnPeriodicos) {
      btnPeriodicos.classList.remove('active');
      btnPeriodicos.classList.add('secondary');
    }
    if (btnEspeciales) {
      btnEspeciales.classList.add('active');
      btnEspeciales.classList.remove('secondary');
    }
    if (viewPeriodicos) viewPeriodicos.style.display = 'none';
    if (viewEspeciales) viewEspeciales.style.display = 'block';
    renderSpecialTaxProcedures();
  }
}

// ========================================================
// COPILOTO DE PRESENTACIÓN OFICIAL AEAT (GUÍA PASO A PASO)
// ========================================================

function cleanTaxValueForClipboard(rawVal) {
  if (rawVal === undefined || rawVal === null) return '0,00';
  let str = String(rawVal).replace(/€/g, '').trim();
  if (typeof rawVal === 'number' && Number.isInteger(rawVal)) {
    return String(rawVal);
  }
  if (str.includes('.') && str.includes(',')) {
    str = str.replace(/\./g, '').replace(',', '.');
  } else if (str.includes(',')) {
    str = str.replace(',', '.');
  }
  const num = parseFloat(str);
  if (!isNaN(num)) {
    if (Number.isInteger(num) && !String(rawVal).includes('.') && !String(rawVal).includes(',')) {
      return String(num);
    }
    return Math.abs(num).toFixed(2).replace('.', ',');
  }
  return str;
}

function fallbackCopyText(text, cb) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    if (cb) cb();
  } catch (err) {
    console.error('Clipboard copy fallback error:', err);
    if (cb) cb();
  }
}

const _activeGuideRenderSet = new Set();

function refreshAeatGuideIfOpen(modelId) {
  if (_activeGuideRenderSet.has(modelId)) return;
  if (typeof renderAeatGuidePane !== 'function') return;
  const gPane = document.getElementById(`tax-pane-guide-${modelId}`);
  if (gPane && gPane.style.display !== 'none') {
    renderAeatGuidePane(modelId);
  }
}

function copyTaxBoxValue(btn, textToCopy) {
  const rawVal = textToCopy !== undefined ? textToCopy : (btn && btn.dataset ? btn.dataset.copy : '');
  const cleanVal = cleanTaxValueForClipboard(rawVal);
  const doFeedback = () => {
    if (!btn) return;
    const origHtml = btn.innerHTML;
    btn.innerHTML = '<span>✅ ¡Copiado!</span>';
    btn.classList.add('copied');
    const tr = btn.closest('tr');
    if (tr) tr.classList.add('aeat-copied-row');
    setTimeout(() => {
      btn.innerHTML = origHtml;
      btn.classList.remove('copied');
    }, 2000);
  };

  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(cleanVal).then(doFeedback).catch(() => {
      fallbackCopyText(cleanVal, doFeedback);
    });
  } else {
    fallbackCopyText(cleanVal, doFeedback);
  }
}

function toggleAeatStepCollapse(elId) {
  const el = document.getElementById(elId);
  if (el) {
    el.style.display = (el.style.display === 'none') ? 'block' : 'none';
  }
}

function switchModelSubView(modelId, subView) {
  const calcContainer = document.getElementById(`tax-pane-calc-${modelId}`);
  const guideContainer = document.getElementById(`tax-pane-guide-${modelId}`);
  const tabBtnCalc = document.getElementById(`tab-btn-calc-${modelId}`);
  const tabBtnGuia = document.getElementById(`tab-btn-guia-${modelId}`);

  if (subView === 'guia') {
    if (calcContainer) calcContainer.style.display = 'none';
    if (guideContainer) {
      guideContainer.style.display = 'block';
      renderAeatGuidePane(modelId);
    }
    if (tabBtnCalc) tabBtnCalc.classList.remove('active');
    if (tabBtnGuia) tabBtnGuia.classList.add('active');
  } else {
    if (calcContainer) calcContainer.style.display = 'block';
    if (guideContainer) guideContainer.style.display = 'none';
    if (tabBtnCalc) tabBtnCalc.classList.add('active');
    if (tabBtnGuia) tabBtnGuia.classList.remove('active');
  }
}

function markModelPresentedFromGuide(modelId) {
  const yEl = document.getElementById('tax-year');
  const qEl = document.getElementById('tax-quarter');
  const selYear = yEl ? yEl.value : new Date().getFullYear();
  const selQuarter = qEl ? qEl.value : '1';
  const isAnnual = isAnnualTaxModel(modelId);

  if (typeof writeTaxStatusStorageItem === 'function') {
    writeTaxStatusStorageItem(selYear, isAnnual ? null : selQuarter, modelId, 'presentado');
  } else if (typeof localStorage !== 'undefined') {
    const key = isAnnual
      ? `autogest_tax_status_${selYear}_${modelId}`
      : `autogest_tax_status_${selYear}_${selQuarter}_${modelId}`;
    localStorage.setItem(key, 'presentado');
  }

  const modelUpper = String(modelId || '').toUpperCase();
  const periodLabel = isAnnual ? `el ejercicio ${selYear}` : `${selQuarter}T ${selYear}`;
  const msg = `✅ ${modelUpper} guardado como PRESENTADO para ${periodLabel}.`;
  
  if (typeof showToast === 'function') {
    showToast(msg);
  } else if (typeof showAlertModal === 'function') {
    showAlertModal(msg);
  } else {
    alert(msg);
  }

  const badge = document.querySelector(`.tax-model-card[data-model="${modelId}"] .model-status-pill`);
  if (badge) {
    badge.className = 'model-status-pill presentado';
    badge.textContent = '✅ PRESENTADO';
  }
  const subEl = document.querySelector(`.tax-model-card[data-model="${modelId}"] .model-window-subtext`);
  if (subEl) {
    subEl.textContent = 'Declaración presentada ante la AEAT';
  }
}

var AEAT_MODELS_GUIDE = (typeof window !== 'undefined' ? (window.AEAT_MODELS_GUIDE = window.AEAT_MODELS_GUIDE || {}) : {});

function renderAeatGuidePane(modelId) {
  const container = document.getElementById(`tax-pane-guide-${modelId}`);
  if (!container) return;
  const guide = AEAT_MODELS_GUIDE[modelId];
  if (!guide) return;

  const escSafe = typeof escHtmlStrict === 'function'
    ? escHtmlStrict
    : (s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'));

  const yEl = document.getElementById('tax-year');
  const selYear = escSafe(yEl ? yEl.value : new Date().getFullYear());
  const safeModelId = escSafe(String(modelId || '').replace(/[^a-zA-Z0-9_-]/g, ''));
  const portalLabel = escSafe(guide.portalName || 'Sede de la AEAT');
  const rawUrl = String(guide.urlSede || '');
  const safeUrl = /^https:\/\//i.test(rawUrl) ? escSafe(rawUrl) : 'https://sede.agenciatributaria.gob.es/';

  let casillas = [];
  if (guide.getCasillas) {
    if (_activeGuideRenderSet.has(modelId)) return;
    _activeGuideRenderSet.add(modelId);
    try {
      casillas = guide.getCasillas() || [];
    } finally {
      _activeGuideRenderSet.delete(modelId);
    }
  }

  const questionsHtml = (guide.preguntasPrevias || []).map(q => `
    <div class="aeat-question-item">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <span class="aeat-question-title">${escSafe(q.pregunta)}</span>
        <span class="aeat-ans-badge">${escSafe(q.badge || q.respuestaRecomendada || '')}</span>
      </div>
      <span class="aeat-question-desc">${escSafe(q.explicacion)}</span>
    </div>
  `).join('');

  let rowsHtml = '';
  let lastPage = null;

  casillas.forEach(c => {
    if (c.aeatPage && c.aeatPage !== lastPage) {
      lastPage = c.aeatPage;
      rowsHtml += `
        <tr class="aeat-page-header-row">
          <td colspan="4" style="background:rgba(37, 99, 235, 0.08); padding:8px 14px; font-weight:700; font-size:11.5px; color:var(--primary); text-transform:uppercase; letter-spacing:0.4px; border-top:1px solid var(--border-color); border-bottom:1px solid var(--border-color);">
            <div style="display:flex; align-items:center; gap:6px;">
              <svg class="ag-icon ag-icon-xs" style="color:var(--primary);"><use href="#ag-icon-file-text"/></svg>
              <span>${escSafe(c.aeatPage)}</span>
            </div>
          </td>
        </tr>
      `;
    }

    const warningCallout = c.warningText ? `
      <div style="margin-top:6px; padding:6px 10px; background:rgba(239, 68, 68, 0.1); border-left:3px solid #ef4444; border-radius:4px; font-size:11px; color:#ef4444; font-weight:600; line-height:1.35;">
        ${escSafe(c.warningText)}
      </div>
    ` : '';

    const dispFormatted = c.formatted !== undefined ? c.formatted : (c.formattedVal !== undefined ? c.formattedVal : '');
    const isCopyable = c.copyable !== false;
    const actionHtml = isCopyable
      ? `<button type="button" class="aeat-copy-btn" data-copy="${escSafe(c.rawCopy ?? '')}" onclick="copyTaxBoxValue(this)" title="Copiar casilla [${escSafe(c.box)}]">
           <svg class="ag-icon ag-icon-xs" style="margin-right:2px;"><use href="#ag-icon-copy"/></svg>
           <span>Copiar</span>
         </button>`
      : `<span style="font-size:11px; color:var(--text-dim);">Informativa</span>`;

    rowsHtml += `
      <tr>
        <td style="text-align:center;">
          <span class="aeat-badge-box">[${escSafe(c.box)}]</span>
        </td>
        <td>
          <div style="font-weight:700; color:var(--text-main); font-size:12.5px;">${escSafe(c.officialLabel)}</div>
          <div style="font-size:11.5px; color:var(--text-dim); margin-top:2px;">${escSafe(c.humanLabel)}</div>
          ${warningCallout}
        </td>
        <td style="text-align:right; font-weight:800; font-size:13px; color:var(--text-main);">
          ${escSafe(dispFormatted)}
        </td>
        <td style="text-align:center;">
          ${actionHtml}
        </td>
      </tr>
    `;
  });

  const alertsHtml = (guide.alertasClave || []).map(a => `
    <div class="aeat-alert-box ${escSafe(a.tipo || 'info')}">
      <strong>${escSafe(a.titulo)}</strong>
      <p>${escSafe(a.texto)}</p>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="aeat-guide-card">
      <div class="aeat-guide-header">
        <div style="display:flex; flex-direction:column; gap:4px;">
          <h3 style="font-size:16px; margin:0; display:flex; align-items:center; gap:8px;">
            <svg class="ag-icon ag-icon-sm ag-icon-primary"><use href="#ag-icon-compass"/></svg>
            <span>Copiloto de Presentación Oficial</span>
          </h3>
          <span style="font-size:12px; color:var(--text-dim);">${escSafe(guide.title)}</span>
        </div>
        <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="aeat-sede-btn">
          <span>🌐 Abrir Trámite Oficial en ${portalLabel} ↗</span>
        </a>
      </div>

      <div style="margin:10px 0 14px 0; padding:8px 12px; border-radius:8px; background:rgba(245, 158, 11, 0.12); border-left:4px solid var(--warning, #f59e0b); font-size:11.5px; color:var(--text-main); line-height:1.4;">
        <strong>ℹ️ Borrador orientativo — verificar en Sede Electrónica:</strong> AUTOGEST calcula estas cifras en tu dispositivo. Confirma siempre los importes, NIF y criterios aplicables en la sede oficial antes de presentar.
      </div>

      <!-- Paso 0: Acceso Exacto a la Sede Electrónica -->
      <div class="aeat-step-block">
        <div class="aeat-step-header">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="aeat-step-num">0</span>
            <strong>Paso 0: Acceso Exacto en ${portalLabel}</strong>
          </div>
          <span class="aeat-step-tag">Dónde hacer clic</span>
        </div>
        <div class="aeat-step-body" style="font-size:12.5px; line-height:1.5;">
          <p style="margin:0 0 8px 0; color:var(--text-main);">
            Haz clic en el botón superior <strong>"🌐 Abrir Trámite Oficial en ${portalLabel} ↗"</strong>. En la página oficial que se abrirá en tu navegador, accede al trámite:
          </p>
          <div style="background:rgba(37, 99, 235, 0.08); border-left:4px solid var(--primary); padding:10px 14px; border-radius:8px; font-weight:700; color:var(--primary); display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <span>👉 "Ejercicio ${selYear}. Presentación (con Certificado o Cl@ve)"</span>
            <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="aeat-sede-btn" style="padding:4px 10px; font-size:11px; text-decoration:none;">
              Abrir Sede ↗
            </a>
          </div>
          <div style="margin-top:8px; font-size:11.5px; color:var(--text-dim);">
            💡 Identifícate con tu <strong>Certificado Digital / DNI electrónico</strong> o mediante <strong>Cl@ve Móvil / Cl@ve PIN</strong> de la persona titular o representante legal.
          </div>
        </div>
      </div>

      <!-- Paso 1: Preguntas Previas (Filtro Anti-Susto) -->
      <div class="aeat-step-block">
        <div class="aeat-step-header" onclick="toggleAeatStepCollapse('aeat-step1-${safeModelId}')">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="aeat-step-num">1</span>
            <strong>Paso 1: Preguntas Previas (Filtro Anti-Susto)</strong>
          </div>
          <span class="aeat-step-tag">Chuleta para la pantalla inicial</span>
        </div>
        <div id="aeat-step1-${safeModelId}" class="aeat-step-body">
          <p style="font-size:12px; color:var(--text-dim); margin-bottom:12px; line-height:1.4;">
            Al iniciar el trámite en la Sede de Hacienda te aparecerán estas preguntas iniciales. Responde según esta chuleta:
          </p>
          <div class="aeat-questions-grid">
            ${questionsHtml}
          </div>
          <div style="margin-top:14px; background:rgba(16, 185, 129, 0.08); border:1px solid rgba(16, 185, 129, 0.25); border-left:4px solid var(--success, #10b981); padding:10px 14px; border-radius:6px; font-size:11.5px; color:var(--text-main); line-height:1.45;">
            <div style="display:flex; align-items:center; gap:6px; font-weight:700; color:var(--success, #10b981); margin-bottom:2px;">
              <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-check"/></svg>
              <span>Aviso tranquilizador al terminar las preguntas:</span>
            </div>
            Al terminar de responder las preguntas pulsa el botón <strong>"Enviar"</strong> o <strong>"&gt;"</strong> al pie de la página en la web de la AEAT. <strong>Tranquilo, no estás presentando nada todavía</strong>: esto solo guarda tus respuestas censales y abre el formulario oficial de casillas.
          </div>
        </div>
      </div>

      <!-- Paso 2: Hoja de Casillas a Rellenar -->
      <div class="aeat-step-block">
        <div class="aeat-step-header">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="aeat-step-num">2</span>
            <strong>Paso 2: Hoja de Casillas a Rellenar (con Paginación Oficial AEAT)</strong>
          </div>
          <span class="aeat-step-tag">Copia rápida con 1 clic</span>
        </div>
        <div class="aeat-step-body" style="padding:0;">
          <div style="padding:12px 16px; font-size:12px; color:var(--text-dim); border-bottom:1px solid var(--border-color); line-height:1.4;">
            Introduce estas casillas en el formulario de la AEAT según la pantalla o página oficial en la que te encuentres. Haz clic en <strong>Copiar</strong> para transferir cada importe sin errores tipográficos:
          </div>
          <div style="overflow-x:auto;">
            <table class="aeat-table">
              <thead>
                <tr>
                  <th style="width:75px; text-align:center;">Casilla</th>
                  <th>Concepto Oficial & Traducción Humana</th>
                  <th style="text-align:right; width:130px;">Importe</th>
                  <th style="text-align:center; width:110px;">Acción</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Paso 3: Validación, Forma de Pago y Firma Telemática -->
      <div class="aeat-step-block">
        <div class="aeat-step-header">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="aeat-step-num">3</span>
            <strong>Paso 3: Validación, Forma de Pago y Firma Telemática</strong>
          </div>
          <span class="aeat-step-tag">Sin errores y firma</span>
        </div>
        <div class="aeat-step-body" style="display:flex; flex-direction:column; gap:14px; font-size:12px; line-height:1.5;">
          
          <!-- 3.1. Validar Declaración -->
          <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:12px 14px;">
            <div style="font-weight:700; font-size:12.5px; color:var(--text-main); display:flex; align-items:center; gap:6px; margin-bottom:4px;">
              <span>🔍 3.1. Validar Declaración (Botón Embudo / Exclamación)</span>
            </div>
            <p style="margin:0; color:var(--text-dim);">
              En la barra de herramientas superior de la AEAT, pulsa el botón <strong>"Validar declaración"</strong> (icono de embudo o exclamación).
            </p>
            <div style="margin-top:6px; font-size:11.5px; color:var(--text-main);">
              • Si la ventana indica <em>"No existen errores"</em>: todo está correcto.<br>
              • 💡 <strong>Avisos en amarillo:</strong> Son solo advertencias informativas (ej. recordatorios de deducciones o prorrata) y <strong>NO impiden la presentación</strong>. Solo los errores en <strong>rojo</strong> bloquean el trámite.
            </div>
          </div>

          <!-- 3.2. Formalizar Ingreso / Devolución -->
          <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:12px 14px;">
            <div style="font-weight:700; font-size:12.5px; color:var(--text-main); display:flex; align-items:center; gap:6px; margin-bottom:4px;">
              <span>💳 3.2. Formalizar Ingreso / Devolución</span>
            </div>
            <p style="margin:0 0 6px 0; color:var(--text-dim);">
              Pulsa el botón <strong>"Formalizar Ingreso / Devolución"</strong> al pie del formulario oficial:
            </p>
            <div style="display:flex; flex-direction:column; gap:6px; font-size:11.5px;">
              <div style="background:rgba(37,99,235,0.06); padding:8px 10px; border-radius:6px; border-left:3px solid var(--primary);">
                <strong>Si te sale a pagar (resultado positivo):</strong>
                <ul style="margin:4px 0 0 16px; padding:0;">
                  <li><strong>Del 1 al 15 del mes (o 25 en 4T):</strong> Marca <em>"Domiciliación bancaria"</em> e introduce tu IBAN. Hacienda cargará el recibo en tu banco el último día oficial de la campaña.</li>
                  <li><strong>Del 16 al 20 del mes (o fuera de plazo):</strong> Domiciliación cerrada. Marca <em>"A ingresar"</em> y paga mediante <strong>NRC</strong> generado en tu banca online o directamente con <strong>tarjeta</strong> en la pasarela de la AEAT.</li>
                </ul>
              </div>
              <div style="background:rgba(16,185,129,0.06); padding:8px 10px; border-radius:6px; border-left:3px solid var(--success);">
                <strong>Si te sale negativo o cero:</strong> Marca <em>"A compensar"</em> (en M303 para descontarlo el trimestre siguiente) o <em>"Negativa"</em>.
              </div>
            </div>
          </div>

          <!-- 3.3. Casilla Conforme en la Firma -->
          <div style="background:rgba(239, 68, 68, 0.08); border:1px solid rgba(239, 68, 68, 0.25); border-left:4px solid #ef4444; border-radius:8px; padding:12px 14px;">
            <div style="font-weight:800; font-size:13px; color:#ef4444; display:flex; align-items:center; gap:6px; margin-bottom:4px;">
              <span>⚠️ 3.3. Casilla 'Conforme' (¡El Gran Punto Ciego en la Firma!)</span>
            </div>
            <p style="margin:0; font-size:12px; color:var(--text-main); line-height:1.45;">
              Al pulsar <strong>"Firmar y Enviar"</strong> se abrirá la ventana emergente oficial de firma electrónica.
              <strong style="display:block; margin-top:4px; color:#ef4444;">El botón final "Firmar y Enviar" estará deshabilitado o sombreado hasta que marques obligatoriamente la casilla:</strong>
            </p>
            <div style="margin-top:6px; background:#fff; color:#1e293b; display:inline-flex; align-items:center; gap:8px; padding:6px 12px; border-radius:6px; font-weight:800; font-size:12px; border:1px solid #cbd5e1;">
              <span>☑ Conforme</span>
            </div>
            <span style="display:block; font-size:11px; color:var(--text-dim); margin-top:6px;">
              Una vez marcada la casilla <strong>Conforme</strong>, el botón azul se iluminará y podrás completar la firma con tu certificado o Cl@ve.
            </span>
          </div>

          ${alertsHtml}

        </div>
      </div>

      <!-- Paso 4: Finalizar y Archivar con CSV -->
      <div class="aeat-step-block aeat-finish-block">
        <div class="aeat-step-header">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="aeat-step-num">4</span>
            <strong>Paso 4: Archivo del Justificante con CSV</strong>
          </div>
        </div>
        <div class="aeat-step-body" style="display:flex; flex-direction:column; gap:12px;">
          <p style="font-size:12px; margin:0; line-height:1.5; color:var(--text-dim);">
            Una vez firmada la autoliquidación con certificado digital o Cl@ve PIN, <strong style="color:var(--text-main);">descarga siempre el justificante oficial en PDF</strong>. Debe constar el <strong style="color:var(--text-main);">CSV (Código Seguro de Verificación)</strong> como prueba ante cualquier comprobación de la AEAT.
          </p>
          <div style="display:flex; justify-content:flex-end; gap:10px; align-items:center; margin-top:4px;">
            <button type="button" class="btn-model-action presented-btn" onclick="markModelPresentedFromGuide('${safeModelId}')">
              <svg class="ag-icon ag-icon-xs" style="margin-right:6px;"><use href="#ag-icon-check"/></svg>
              <span>✅ Marcar como Presentado en AUTOGEST</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function openTaxModelPane(modelId, initialSubView = 'calc') {
  const subtabs = document.querySelector('.fiscal-models-subtabs-bar');
  if (subtabs) subtabs.style.display = 'none';

  const periodicView = document.getElementById('tax-periodic-view');
  if (periodicView) periodicView.style.display = 'none';

  const specialView = document.getElementById('tax-special-procedures-view');
  if (specialView) specialView.style.display = 'none';

  const dashboard = document.getElementById('tax-dashboard-view');
  if (dashboard) dashboard.style.display = 'none';
  
  const toolbar = document.querySelector('#view-contabilidad .history-toolbar');
  if (toolbar) toolbar.style.display = 'none';
  
  if (modelId === 'm100') {
    if (typeof switchV2SubTab === 'function') {
      switchV2SubTab('hub-fiscal', 'fiscal-renta');
    }
    return;
  }

  document.querySelectorAll('#view-contabilidad .tax-pane-content').forEach(p => p.style.display = 'none');
  
  const pane = document.getElementById(`tax-pane-${modelId}`);
  if (pane) pane.style.display = 'block';
  
  // Recalcular el modelo si requiere (soportando updaters async de Fase 2/3)
  let pendingUpdate = null;
  if (modelId === 'm303') pendingUpdate = recalcModelo303();
  else if (modelId === 'm420') pendingUpdate = recalcModelo420();
  else if (modelId === 'm130') pendingUpdate = recalcModelo130();
  else if (modelId === 'm115') pendingUpdate = recalcModelo115();
  else if (modelId === 'm309' && typeof updateModelo309 === 'function') pendingUpdate = updateModelo309();
  else if (modelId === 'm202' && typeof updateModelo202 === 'function') pendingUpdate = updateModelo202();
  else if (modelId === 'm200' && typeof updateModelo200 === 'function') pendingUpdate = updateModelo200();
  else if (modelId === 'm123' && typeof updateModelo123 === 'function') pendingUpdate = updateModelo123();
  else if (window._EXTRA_TAX_MODEL_UPDATERS && typeof window._EXTRA_TAX_MODEL_UPDATERS[modelId] === 'function') {
    pendingUpdate = window._EXTRA_TAX_MODEL_UPDATERS[modelId]();
  }

  if (document.getElementById(`tax-pane-guide-${modelId}`)) {
    switchModelSubView(modelId, initialSubView);
    if (pendingUpdate && typeof pendingUpdate.then === 'function') {
      pendingUpdate.then(() => {
        if (initialSubView === 'guia') refreshAeatGuideIfOpen(modelId);
      }).catch(e => console.warn('[Fiscal] Async updater error:', e));
    }
  }
}

function recalcModelo115() {
  const c01 = parseInt(document.getElementById('m115-c01') ? document.getElementById('m115-c01').value : 0) || 0;
  const c02 = parseFloat(document.getElementById('m115-c02') ? document.getElementById('m115-c02').value : 0) || 0;
  const c03 = parseFloat(document.getElementById('m115-c03') ? document.getElementById('m115-c03').value : 0) || 0;
  const c04 = parseFloat(document.getElementById('m115-c04') ? document.getElementById('m115-c04').value : 0) || 0;

  const resultado = Math.round((c03 - c04 + Number.EPSILON) * 100) / 100;
  const elResult = document.getElementById('m115-c05');
  if (elResult) {
    elResult.textContent = eur(resultado) + ' €';
    elResult.style.color = resultado > 0 ? 'var(--danger)' : 'var(--text-main)';
  }

  const gPane = document.getElementById('tax-pane-guide-m115');
  if (gPane && gPane.style.display !== 'none') {
    renderAeatGuidePane('m115');
  }
}

const SPANISH_TAX_MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

function formatTaxDayMonth(date) {
  if (!date) return '';
  return `${date.getDate()} de ${SPANISH_TAX_MONTHS[date.getMonth()]}`;
}

function getCalendarDayDiff(d1, d2) {
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  const utc1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const utc2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
  return Math.round((utc2 - utc1) / (1000 * 60 * 60 * 24));
}

/**
 * Semáforo Fiscal Inteligente Dinámico para Modelos Tributarios
 * Calcula el estado de la ventana oficial de presentación según calendario de la AEAT
 */
function isAnnualTaxModel(id) {
  const m = String(id || '').toLowerCase();
  return ['m100','m390','m200','m190','m180','m193','m347','m184','m720','m721'].includes(m) ||
    Boolean(typeof window !== 'undefined' && window._EXTRA_ANNUAL_MODELS && window._EXTRA_ANNUAL_MODELS[m]);
}

function getTaxModelWindowStatus(modelId, year, quarter, currentDate = new Date()) {
  const y = parseInt(year, 10) || new Date().getFullYear();
  const q = parseInt(quarter, 10) || 1;
  const mId = (modelId || '').toLowerCase();
  const isAnnual = isAnnualTaxModel(mId);

  // 1. Comprobar si ya está marcado como presentado (aislado por perfil con compatibilidad legacy)
  let isPresentado = false;
  if (typeof readTaxStatusStorageItem === 'function') {
    const val = readTaxStatusStorageItem(y, isAnnual ? null : q, mId);
    if (val === 'presentado') isPresentado = true;
    if (!isPresentado && mId === 'm390') {
      if (readTaxStatusStorageItem(y, 4, 'm390') === 'presentado') isPresentado = true;
    }
  } else if (typeof localStorage !== 'undefined') {
    const key = isAnnual
      ? `autogest_tax_status_${y}_${mId}`
      : `autogest_tax_status_${y}_${q}_${mId}`;
    const val = localStorage.getItem(key);
    if (val === 'presentado') isPresentado = true;
    if (!isPresentado && mId === 'm390') {
      if (localStorage.getItem(`autogest_tax_status_${y}_4_m390`) === 'presentado') {
        isPresentado = true;
      }
    }
  }

  let quarterStart, quarterEnd, windowStart, windowEnd, domiciliacionEnd;
  let windowDuration = 20;
  let customNonTaxWindow = null;

  if (mId === 'm100') {
    // Declaración anual de IRPF (Campaña Renta del ejercicio y)
    // 3 de abril al 1 de julio del año y + 1 (domiciliación hasta el 26 de junio)
    quarterStart = new Date(y, 0, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 11, 31, 23, 59, 59, 999);
    windowStart = new Date(y + 1, 3, 3, 0, 0, 0, 0); // 3 Abr
    windowEnd = new Date(y + 1, 6, 1, 23, 59, 59, 999); // 1 Jul
    domiciliacionEnd = new Date(y + 1, 5, 26, 23, 59, 59, 999); // 26 Jun
    windowDuration = getCalendarDayDiff(windowStart, windowEnd) + 1;
  } else if (mId === 'm200') {
    // Impuesto sobre Sociedades (1 al 25 de julio del año y + 1; domiciliación 20 jul)
    quarterStart = new Date(y, 0, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 11, 31, 23, 59, 59, 999);
    windowStart = new Date(y + 1, 6, 1, 0, 0, 0, 0); // 1 Jul
    windowEnd = new Date(y + 1, 6, 25, 23, 59, 59, 999); // 25 Jul
    domiciliacionEnd = new Date(y + 1, 6, 20, 23, 59, 59, 999); // 20 Jul
    windowDuration = 25;
  } else if (mId === 'm202') {
    // Pagos Fraccionados IS: 1P (1-20 Abr), 2P (1-20 Oct), 3P (1-20 Dic) — Sin pago en 2T (Jul)
    if (q === 1) {
      quarterStart = new Date(y, 0, 1, 0, 0, 0, 0);
      quarterEnd = new Date(y, 2, 31, 23, 59, 59, 999);
      windowStart = new Date(y, 3, 1, 0, 0, 0, 0);
      windowEnd = new Date(y, 3, 20, 23, 59, 59, 999);
      domiciliacionEnd = new Date(y, 3, 15, 23, 59, 59, 999);
    } else if (q === 2) {
      quarterStart = new Date(y, 3, 1, 0, 0, 0, 0);
      quarterEnd = new Date(y, 5, 30, 23, 59, 59, 999);
      windowStart = new Date(y, 9, 1, 0, 0, 0, 0);
      windowEnd = new Date(y, 9, 20, 23, 59, 59, 999);
      domiciliacionEnd = new Date(y, 9, 15, 23, 59, 59, 999);
      customNonTaxWindow = {
        status: 'en_curso',
        badgeClass: 'en-curso',
        badgeText: 'ℹ️ SIN PAGO EN 2T',
        subText: 'Pagos IS M202: 1P (1-20 Abr), 2P (1-20 Oct) y 3P (1-20 Dic)'
      };
    } else if (q === 3) {
      quarterStart = new Date(y, 3, 1, 0, 0, 0, 0);
      quarterEnd = new Date(y, 8, 30, 23, 59, 59, 999);
      windowStart = new Date(y, 9, 1, 0, 0, 0, 0);
      windowEnd = new Date(y, 9, 20, 23, 59, 59, 999);
      domiciliacionEnd = new Date(y, 9, 15, 23, 59, 59, 999);
    } else {
      quarterStart = new Date(y, 9, 1, 0, 0, 0, 0);
      quarterEnd = new Date(y, 10, 30, 23, 59, 59, 999);
      windowStart = new Date(y, 11, 1, 0, 0, 0, 0);
      windowEnd = new Date(y, 11, 20, 23, 59, 59, 999);
      domiciliacionEnd = new Date(y, 11, 15, 23, 59, 59, 999);
    }
    windowDuration = 20;
  } else if (mId === 'm184') {
    // Atribución de Rentas CB/SC: 1 al 31 de enero del año y + 1 (OM HAC/1430/2025)
    quarterStart = new Date(y, 0, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 11, 31, 23, 59, 59, 999);
    windowStart = new Date(y + 1, 0, 1, 0, 0, 0, 0);
    windowEnd = new Date(y + 1, 0, 31, 23, 59, 59, 999);
    domiciliacionEnd = windowEnd;
    windowDuration = 31;
  } else if (mId === 'm347') {
    const nxt = y + 1;
    const febEnd = (nxt % 4 === 0 && nxt % 100 !== 0) || (nxt % 400 === 0) ? 29 : 28;
    quarterStart = new Date(y, 0, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 11, 31, 23, 59, 59, 999);
    windowStart = new Date(nxt, 1, 1, 0, 0, 0, 0);
    windowEnd = new Date(nxt, 1, febEnd, 23, 59, 59, 999);
    domiciliacionEnd = windowEnd;
    windowDuration = febEnd;
  } else if (mId === 'reagp' || mId === 'artistas' || mId === 'marinos') {
    quarterStart = new Date(y, 0, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 11, 31, 23, 59, 59, 999);
    windowStart = quarterStart;
    windowEnd = quarterEnd;
    domiciliacionEnd = quarterEnd;
    windowDuration = 365;
    customNonTaxWindow = {
      status: 'en_curso',
      badgeClass: 'en-curso',
      badgeText: 'ℹ️ RÉGIMEN ACTIVO',
      subText: 'Panel informativo y control de colectivo especial (sin modelo fijo)'
    };
  } else if (mId === 'm369') {
    if (q === 1) {
      quarterStart = new Date(y, 0, 1, 0, 0, 0, 0);
      quarterEnd = new Date(y, 2, 31, 23, 59, 59, 999);
      windowStart = new Date(y, 3, 1, 0, 0, 0, 0);
      windowEnd = new Date(y, 3, 30, 23, 59, 59, 999);
    } else if (q === 2) {
      quarterStart = new Date(y, 3, 1, 0, 0, 0, 0);
      quarterEnd = new Date(y, 5, 30, 23, 59, 59, 999);
      windowStart = new Date(y, 6, 1, 0, 0, 0, 0);
      windowEnd = new Date(y, 6, 31, 23, 59, 59, 999);
    } else if (q === 3) {
      quarterStart = new Date(y, 6, 1, 0, 0, 0, 0);
      quarterEnd = new Date(y, 8, 30, 23, 59, 59, 999);
      windowStart = new Date(y, 9, 1, 0, 0, 0, 0);
      windowEnd = new Date(y, 9, 31, 23, 59, 59, 999);
    } else {
      quarterStart = new Date(y, 9, 1, 0, 0, 0, 0);
      quarterEnd = new Date(y, 11, 31, 23, 59, 59, 999);
      windowStart = new Date(y + 1, 0, 1, 0, 0, 0, 0);
      windowEnd = new Date(y + 1, 0, 31, 23, 59, 59, 999);
    }
    domiciliacionEnd = windowEnd;
    windowDuration = getCalendarDayDiff(windowStart, windowEnd) + 1;
  } else if (mId === 'm190' || mId === 'm180' || mId === 'm193') {
    // Resúmenes anuales informativos de retenciones (1 al 31 de enero año + 1)
    quarterStart = new Date(y, 0, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 11, 31, 23, 59, 59, 999);
    windowStart = new Date(y + 1, 0, 1, 0, 0, 0, 0);
    windowEnd = new Date(y + 1, 0, 31, 23, 59, 59, 999);
    domiciliacionEnd = new Date(y + 1, 0, 31, 23, 59, 59, 999);
    windowDuration = 31;
  } else if (typeof window !== 'undefined' && window._EXTRA_MODEL_DEADLINE && typeof window._EXTRA_MODEL_DEADLINE[mId] === 'function') {
    const ext = window._EXTRA_MODEL_DEADLINE[mId](y, q);
    quarterStart = ext.quarterStart; quarterEnd = ext.quarterEnd;
    windowStart = ext.windowStart; windowEnd = ext.windowEnd;
    domiciliacionEnd = ext.domiciliacionEnd; windowDuration = ext.windowDuration;
  } else if (q === 4 && ['m111', 'm115', 'm123', 'm130', 'm131'].includes(mId)) {
    // 4T retenciones y pagos fraccionados IRPF: 1 al 20 de enero del año y + 1 (domiciliación hasta el 15)
    quarterStart = new Date(y, 9, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 11, 31, 23, 59, 59, 999);
    windowStart = new Date(y + 1, 0, 1, 0, 0, 0, 0);
    windowEnd = new Date(y + 1, 0, 20, 23, 59, 59, 999);
    domiciliacionEnd = new Date(y + 1, 0, 15, 23, 59, 59, 999);
    windowDuration = 20;
  } else if (mId === 'm390' || q === 4) {
    // 4T o Resumen Anual Modelo 390
    // 1 al 30 de enero del año y + 1 (domiciliación hasta el 25)
    quarterStart = new Date(y, 9, 1, 0, 0, 0, 0); // 1 Oct
    quarterEnd = new Date(y, 11, 31, 23, 59, 59, 999); // 31 Dic
    windowStart = new Date(y + 1, 0, 1, 0, 0, 0, 0); // 1 Ene
    windowEnd = new Date(y + 1, 0, 30, 23, 59, 59, 999); // 30 Ene
    domiciliacionEnd = new Date(y + 1, 0, 25, 23, 59, 59, 999); // 25 Ene
    windowDuration = 30;
  } else if (q === 1) {
    // 1T: 1 al 20 de Abril (domiciliación hasta el 15)
    quarterStart = new Date(y, 0, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 2, 31, 23, 59, 59, 999);
    windowStart = new Date(y, 3, 1, 0, 0, 0, 0);
    windowEnd = new Date(y, 3, 20, 23, 59, 59, 999);
    domiciliacionEnd = new Date(y, 3, 15, 23, 59, 59, 999);
    windowDuration = 20;
  } else if (q === 2) {
    // 2T: 1 al 20 de Julio (domiciliación hasta el 15)
    quarterStart = new Date(y, 3, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 5, 30, 23, 59, 59, 999);
    windowStart = new Date(y, 6, 1, 0, 0, 0, 0);
    windowEnd = new Date(y, 6, 20, 23, 59, 59, 999);
    domiciliacionEnd = new Date(y, 6, 15, 23, 59, 59, 999);
    windowDuration = 20;
  } else {
    // 3T: 1 al 20 de Octubre (domiciliación hasta el 15)
    quarterStart = new Date(y, 6, 1, 0, 0, 0, 0);
    quarterEnd = new Date(y, 8, 30, 23, 59, 59, 999);
    windowStart = new Date(y, 9, 1, 0, 0, 0, 0);
    windowEnd = new Date(y, 9, 20, 23, 59, 59, 999);
    domiciliacionEnd = new Date(y, 9, 15, 23, 59, 59, 999);
    windowDuration = 20;
  }

  const now = new Date(currentDate);
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const quarterEndMidnight = new Date(quarterEnd.getFullYear(), quarterEnd.getMonth(), quarterEnd.getDate(), 0, 0, 0, 0);
  const windowStartMidnight = new Date(windowStart.getFullYear(), windowStart.getMonth(), windowStart.getDate(), 0, 0, 0, 0);
  const windowEndMidnight = new Date(windowEnd.getFullYear(), windowEnd.getMonth(), windowEnd.getDate(), 0, 0, 0, 0);
  const domiciliacionEndMidnight = new Date(domiciliacionEnd.getFullYear(), domiciliacionEnd.getMonth(), domiciliacionEnd.getDate(), 0, 0, 0, 0);

  const daysUntilOpen = getCalendarDayDiff(now, windowStart);
  const daysRemaining = getCalendarDayDiff(now, windowEnd);

  if (isPresentado) {
    return {
      status: 'presentado',
      badgeClass: 'presentado',
      badgeText: '✅ PRESENTADO',
      subText: 'Declaración presentada ante la AEAT',
      daysRemaining: Math.max(0, daysRemaining),
      daysUntilOpen: Math.max(0, daysUntilOpen),
      quarterStart,
      quarterEnd,
      windowStart,
      windowEnd,
      domiciliacionEnd,
      windowDuration
    };
  }

  if (customNonTaxWindow) {
    return {
      ...customNonTaxWindow,
      daysRemaining,
      daysUntilOpen,
      quarterStart,
      quarterEnd,
      windowStart,
      windowEnd,
      domiciliacionEnd,
      windowDuration
    };
  }

  if (nowMidnight.getTime() < windowStartMidnight.getTime()) {
    if (nowMidnight.getTime() <= quarterEndMidnight.getTime()) {
      return {
        status: 'en_curso',
        badgeClass: 'en-curso',
        badgeText: `⏳ EN CURSO · Abre en ${daysUntilOpen} d`,
        subText: `Abre el ${formatTaxDayMonth(windowStart)} (Ventana de ${windowDuration} días)`,
        daysRemaining,
        daysUntilOpen,
        quarterStart,
        quarterEnd,
        windowStart,
        windowEnd,
        domiciliacionEnd,
        windowDuration
      };
    } else {
      return {
        status: 'proximo',
        badgeClass: 'proximo',
        badgeText: `🗓️ ABRE EN ${daysUntilOpen} DÍA${daysUntilOpen === 1 ? '' : 'S'}`,
        subText: `Abre el ${formatTaxDayMonth(windowStart)} (Ventana de ${windowDuration} días)`,
        daysRemaining,
        daysUntilOpen,
        quarterStart,
        quarterEnd,
        windowStart,
        windowEnd,
        domiciliacionEnd,
        windowDuration
      };
    }
  } else if (nowMidnight.getTime() <= windowEndMidnight.getTime()) {
    const isLastDays = daysRemaining <= 5;
    const badgeClass = isLastDays ? 'ultimos-dias' : 'en-plazo';
    let badgeText = '';
    if (isLastDays) {
      if (daysRemaining <= 0) {
        badgeText = '⚠️ HOY ÚLTIMO DÍA';
      } else if (daysRemaining === 1) {
        badgeText = '⚠️ ÚLTIMO DÍA';
      } else {
        badgeText = `⚠️ ÚLTIMOS ${daysRemaining} DÍAS`;
      }
    } else {
      badgeText = `🟢 EN PLAZO · ${daysRemaining} d rest.`;
    }

    let domText = '';
    if (nowMidnight.getTime() <= domiciliacionEndMidnight.getTime()) {
      domText = `(domiciliación hasta el ${domiciliacionEnd.getDate()})`;
    } else {
      domText = `(domiciliación cerrada · pago NRC/tarjeta)`;
    }

    return {
      status: 'en_plazo',
      badgeClass,
      badgeText,
      subText: `Hasta el ${formatTaxDayMonth(windowEnd)} ${domText}`,
      daysRemaining,
      daysUntilOpen: 0,
      quarterStart,
      quarterEnd,
      windowStart,
      windowEnd,
      domiciliacionEnd,
      windowDuration
    };
  } else {
    return {
      status: 'fuera_plazo',
      badgeClass: 'fuera-plazo',
      badgeText: '🔴 FUERA DE PLAZO',
      subText: `Venció el ${formatTaxDayMonth(windowEnd)}`,
      daysRemaining: 0,
      daysUntilOpen: 0,
      quarterStart,
      quarterEnd,
      windowStart,
      windowEnd,
      domiciliacionEnd,
      windowDuration
    };
  }
}

function toggleTaxStatus(modelId, event) {
  if (event) event.stopPropagation();
  const yEl = document.getElementById('tax-year');
  const qEl = document.getElementById('tax-quarter');
  const selYear = yEl ? yEl.value : new Date().getFullYear();
  const selQuarter = qEl ? qEl.value : '1';
  const isAnnual = isAnnualTaxModel(modelId);

  let current = 'pendiente';
  if (typeof readTaxStatusStorageItem === 'function') {
    current = readTaxStatusStorageItem(selYear, isAnnual ? null : selQuarter, modelId) || 'pendiente';
  } else {
    const key = isAnnual
      ? `autogest_tax_status_${selYear}_${modelId}`
      : `autogest_tax_status_${selYear}_${selQuarter}_${modelId}`;
    current = localStorage.getItem(key) || 'pendiente';
  }
  const next = current === 'presentado' ? 'pendiente' : 'presentado';
  if (typeof writeTaxStatusStorageItem === 'function') {
    writeTaxStatusStorageItem(selYear, isAnnual ? null : selQuarter, modelId, next);
  } else {
    const key = isAnnual
      ? `autogest_tax_status_${selYear}_${modelId}`
      : `autogest_tax_status_${selYear}_${selQuarter}_${modelId}`;
    localStorage.setItem(key, next);
  }
  
  const badge = event.currentTarget;
  const card = badge ? badge.closest('.tax-model-card') : null;
  const subEl = card ? card.querySelector('.model-window-subtext') : null;

  if (next === 'presentado') {
    if (badge) {
      badge.className = 'model-status-pill presentado';
      badge.textContent = '✅ PRESENTADO';
    }
    if (subEl) {
      subEl.textContent = 'Declaración presentada ante la AEAT';
    }
  } else {
    const winStatus = getTaxModelWindowStatus(modelId, selYear, selQuarter);
    if (badge) {
      badge.className = `model-status-pill ${winStatus.badgeClass}`;
      badge.textContent = winStatus.badgeText;
    }
    if (subEl) {
      subEl.textContent = winStatus.subText;
    }
  }
}

function createTaxModelCard(parent, data) {
  const card = document.createElement('div');
  card.className = 'tax-model-card';
  const mKey = String(data.id || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const annualIds = new Set(['m100', 'm200', 'm184', 'm347', 'm390', 'm721', 'm190', 'm180', 'm193']);
  const filterGroup = data.filterGroup || (annualIds.has(mKey) ? 'annual' : 'quarterly');
  card.setAttribute('data-model', mKey || data.id);
  card.setAttribute('data-filter-group', filterGroup);
  if (data.isSimulator) card.setAttribute('data-simulator', '1');
  if (data.exonerado) card.setAttribute('data-exonerado', '1');

  const yEl = document.getElementById('tax-year');
  const qEl = document.getElementById('tax-quarter');
  const selYear = data.year || (yEl ? yEl.value : new Date().getFullYear());
  const selQuarter = data.quarter || (qEl ? qEl.value : '1');

  // Calcular el semáforo inteligente
  const winStatus = getTaxModelWindowStatus(data.id, selYear, selQuarter, data.currentDate || new Date());

  // Si data.status venía explícitamente como presentado (o winStatus lo detectó en localStorage)
  const isPresentado = (data.status === 'presentado') || (winStatus.status === 'presentado');
  const badgeClass = isPresentado ? 'presentado' : winStatus.badgeClass;
  const badgeText = isPresentado ? '✅ PRESENTADO' : winStatus.badgeText;
  const subText = isPresentado ? 'Declaración presentada ante la AEAT' : winStatus.subText;

  const infoRecortesHtml = data.recorteText 
    ? `<div class="info-recortes text-dim">${data.recorteText}</div>`
    : `<div class="info-recortes text-dim" style="display:none;"></div>`;

  const hasGuide = Boolean(
    (typeof AEAT_MODELS_GUIDE !== 'undefined' && AEAT_MODELS_GUIDE[mKey]) &&
    document.getElementById('tax-pane-guide-' + mKey)
  );
  const escSafe = typeof escHtmlStrict === 'function'
    ? escHtmlStrict
    : (s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'));
  const procIdHint = winStatus.status === 'fuera_plazo' ? 'fuera_plazo' : (mKey === 'm036' ? 'censo_036_037' : '');

  card.innerHTML = `
    <div class="model-header" style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <span class="model-badge-id">${escSafe(String(data.id || '').toUpperCase())}</span>
        ${data.isSimulator ? '<span class="tax-badge tax-badge--sim">SIMULADOR</span>' : ''}
      </div>
      <div style="display:flex; flex-direction:column; align-items:flex-end; gap:3px; max-width:65%;">
        <span class="model-status-pill ${escSafe(badgeClass)}" onclick="toggleTaxStatus('${mKey}', event)" title="Clic para alternar estado">${escSafe(badgeText)}</span>
        <span class="model-window-subtext" style="font-size:10.5px; color:var(--text-dim); text-align:right; line-height:1.2;">${escSafe(subText)}</span>
      </div>
    </div>
    <div>
      <h4 class="model-title">${escSafe(data.title)}</h4>
      <p class="model-desc">${escSafe(data.desc)}</p>
      ${infoRecortesHtml}
    </div>
    <div>
      <div class="model-summary-box">
        <span>${escSafe(data.metricLabel)}</span>
        <strong>${escSafe(data.metricValue)}</strong>
      </div>
      <div style="display:flex; gap:8px; margin-top:8px;">
        <button class="btn-model-action" style="${hasGuide ? 'flex:1;' : 'width:100%;'}" onclick="openTaxModelPane('${mKey}', 'calc')">
          <svg class="ag-icon ag-icon-xs" style="margin-right:4px;"><use href="#ag-icon-pencil"/></svg> <span>Rellenar Borrador</span>
        </button>
        ${hasGuide ? `
        <button class="btn-model-action secondary" style="flex:1;" onclick="openTaxModelPane('${mKey}', 'guia')">
          <svg class="ag-icon ag-icon-xs" style="margin-right:4px;"><use href="#ag-icon-compass"/></svg> <span>Guía AEAT</span>
        </button>` : ''}
      </div>
      <div style="margin-top:8px; text-align:center;">
        <button type="button" class="btn-link-special-proc" onclick="openSpecialProcedureFromCard('${mKey}', '${procIdHint}')" style="background:none; border:none; color:var(--text-dim); font-size:11px; cursor:pointer; display:inline-flex; align-items:center; gap:4px; padding:3px 6px; text-decoration:none;">
          <svg class="ag-icon ag-icon-xs" style="color:#f59e0b;"><use href="#ag-icon-zap"/></svg> <span>¿Fuera de plazo o necesitas rectificar? Ver guía especial</span>
        </button>
      </div>
    </div>
  `;
  parent.appendChild(card);
}

function updateFiscalCardVisual(cardId, checkboxId) {
  const card = document.getElementById(cardId);
  const chk = document.getElementById(checkboxId);
  if (card && chk) {
    if (chk.checked) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  }
}

function toggleFiscalCard(cardId, checkboxId) {
  const card = document.getElementById(cardId);
  const chk = document.getElementById(checkboxId);
  if (!card || !chk) return;
  
  const nextVal = !chk.checked;
  chk.checked = nextVal;
  
  if (nextVal) {
    card.classList.add('active');
  } else {
    card.classList.remove('active');
  }
  
  if (typeof renderProfileRetaSuggestion === 'function') {
    renderProfileRetaSuggestion();
  }
}

window.toggleFiscalCard = toggleFiscalCard;
window.updateFiscalCardVisual = updateFiscalCardVisual;

function renderizarModelosIAE() {
  if (typeof window !== 'undefined' && window._activeTaxHubFilter === 'all') return;
  const prof = getProfile();
  const iaeInput = (prof.iaeCode || '').trim();
  if (!iaeInput) return; // Si no hay IAE, no hace nada adicional
  
  const iaeList = iaeInput.split(',').map(s => s.trim()).filter(Boolean);
  if (iaeList.length === 0) return;
  
  const cards = document.querySelectorAll('#tax-cards-grid .tax-model-card');
  
  // Si cualquiera de los epígrafes activos es empresarial (1-6)
  const esEmpresarial = iaeList.some(code => /^[1-6]/.test(code));
  // Si cualquiera es profesional (7-8)
  const esProfesional = iaeList.some(code => /^[78]/.test(code));
  
  // Buscar el primer epígrafe empresarial que causa la obligatoriedad
  const causeCode = iaeList.find(code => /^[1-6]/.test(code)) || iaeList[0];
  
  cards.forEach(card => {
    const badge = card.querySelector('.model-badge-id');
    if (!badge) return;
    const modelId = badge.textContent.trim().toUpperCase();
    
    if (modelId === 'M130') {
      if (card.getAttribute('data-exonerado') === '1' || card.getAttribute('data-simulator') === '1') {
        return;
      }
      if (prof && (prof.entityType === 'sociedad' || prof.irpfRegime === 'modulos')) {
        card.style.display = 'none';
      } else if (esEmpresarial) {
        // Obligatorio en actividades empresariales (Divisiones 1-6)
        card.style.display = 'flex';
        const desc = card.querySelector('.model-desc');
        if (desc) {
          desc.innerHTML = `<strong>Obligatorio</strong> por actividad empresarial (Epígrafe IAE <strong>${esc(causeCode)}</strong>).`;
        }
      } else if (esProfesional) {
        // En profesionales (Divisiones 7-8), se exonera si retienen > 70% en facturas.
        // Si no han marcado "Servicios Profesionales" en los checks, mantenemos limpio ocultando el 130
        if (!prof.actividad.categoriaServicios) {
          card.style.display = 'none';
        }
      }
    }
  });
}

/**
 * Escala de Minoración por Bajos Ingresos (Art. 110.3.c RIRPF) para el Modelo 130
 * Si el rendimiento neto del año anterior fue <= 12.000 €, corresponde deducción de hasta 100€/trimestre.
 */
function getMinoracionArt110(rendimientoAnterior) {
  if (rendimientoAnterior === null || rendimientoAnterior === undefined || String(rendimientoAnterior).trim() === '' || isNaN(parseFloat(rendimientoAnterior))) {
    return 0;
  }
  const r = parseFloat(rendimientoAnterior);
  if (r <= 9000) return 100;
  if (r <= 10000) return 75;
  if (r <= 11000) return 50;
  if (r <= 12000) return 25;
  return 0;
}

function recalcModelo130() {
  const elC01 = document.getElementById('m130-c01');
  const elC02 = document.getElementById('m130-c02');
  const elC05 = document.getElementById('m130-c05');
  const elC06 = document.getElementById('m130-c06');
  const elC13 = document.getElementById('m130-c13');

  const c01 = elC01 ? (parseFloat(elC01.value) || 0) : 0;
  const c02 = elC02 ? (parseFloat(elC02.value) || 0) : 0;

  const rendimiento = Math.round((c01 - c02 + Number.EPSILON) * 100) / 100;
  const elC03 = document.getElementById('m130-c03');
  if (elC03) elC03.textContent = eur(rendimiento) + ' €';

  const pagoFrac = rendimiento > 0 ? Math.round((rendimiento * IRPF_FRACCION_RATE + Number.EPSILON) * 100) / 100 : 0;
  const elC04 = document.getElementById('m130-c04');
  if (elC04) elC04.textContent = eur(pagoFrac) + ' €';

  const c05 = elC05 ? (parseFloat(elC05.value) || 0) : 0;
  const c06 = elC06 ? (parseFloat(elC06.value) || 0) : 0;
  const c13 = elC13 ? (parseFloat(elC13.value) || 0) : 0;

  const prevResultado = pagoFrac - c05 - c06;
  let resultado = 0;
  if (prevResultado > 0) {
    resultado = Math.max(0, Math.round((prevResultado - c13 + Number.EPSILON) * 100) / 100);
  } else {
    resultado = Math.round((prevResultado + Number.EPSILON) * 100) / 100;
  }

  const elResult = document.getElementById('m130-c07');
  if (elResult) {
    elResult.textContent = eur(resultado) + ' €';
    if (resultado > 0) {
      elResult.style.color = 'var(--danger)';
    } else {
      elResult.style.color = 'var(--success)';
    }
  }

  const gPane = document.getElementById('tax-pane-guide-m130');
  if (gPane && gPane.style.display !== 'none') {
    renderAeatGuidePane('m130');
  }
}

function renderM303RecargoBanner(isRecargo, isReagp, isIvaExempt) {
  const banner = document.getElementById('m303-recargo-equivalencia-banner');
  if (!banner) return;
  if (!isRecargo && !isReagp && !isIvaExempt) { banner.style.display = 'none'; return; }
  const icon = isReagp ? '🌾' : (isIvaExempt ? '🏥' : '⚠️');
  const title = isReagp
    ? '🌾 Régimen Especial REAGP (Exonerado M303)'
    : (isIvaExempt
      ? '🏥 Actividad Exenta de IVA (Art. 20 LIVA)'
      : '⚠️ Régimen Especial de Recargo de Equivalencia (R.E.)');
  const msg = isReagp
    ? 'Arts. 124-134 LIVA: Tu actividad agrícola/ganadera/pesquera no liquida IVA en el Modelo 303. Gestiona tus compensaciones (+12% / +10,5%) en el panel REAGP.'
    : (isIvaExempt
      ? 'Tu perfil tiene el IVA desactivado (actividad exenta sin derecho a deducción, Art. 20 LIVA). El Modelo 303 queda neutralizado a 0 € y el IVA soportado se computa como mayor gasto en IRPF.'
      : 'Según los Arts. 148 a 163 de la Ley del IVA, tu actividad comercial minorista no liquida cuotas de IVA deducible en el Modelo 303. El 100% del IVA soportado y del recargo pagado a tus proveedores se computa automáticamente como mayor gasto deducible en tu Modelo 130 de IRPF. <em>Excepción: si realizas adquisiciones intracomunitarias o inversión del sujeto pasivo, deberás liquidarlas con el <strong>Modelo 309</strong>.</em>');
  const actionBtn = isReagp
    ? `<div style="margin-top:8px;"><button type="button" class="btn-outline" style="min-height:32px;padding:4px 10px;font-size:11.5px;" onclick="openTaxModelPane('reagp','calc')">🌾 Abrir Panel REAGP (+12% / +10,5%) →</button></div>`
    : (isRecargo
      ? `<div style="margin-top:8px;"><button type="button" class="btn-outline" style="min-height:32px;padding:4px 10px;font-size:11.5px;" onclick="openTaxModelPane('m309','calc')">🧾 Revisar Modelo 309 (UE / ISP) →</button></div>`
      : '');
  banner.style.display = 'block';
  banner.innerHTML = `<div style="display:flex;align-items:flex-start;gap:10px;"><span style="font-size:20px;line-height:1;">${icon}</span><div style="flex:1;"><strong style="display:block;font-size:13px;color:var(--warning-text, #d97706);margin-bottom:4px;">${title}</strong><span>${msg}</span>${actionBtn}</div></div>`;
}

function recalcModelo303(optProf) {
  const prof = (optProf && typeof optProf === 'object') ? optProf : (typeof getProfile === 'function' ? getProfile() : {});
  const isRecargo = Boolean(prof && prof.recargoEquivalencia);
  const isReagp = Boolean(prof && prof.specialCollective === 'reagp');
  const isIvaExempt = Boolean(prof && prof.ivaEnabled === false);
  const isExento = isRecargo || isReagp || isIvaExempt;

  renderM303RecargoBanner(isRecargo, isReagp, isIvaExempt);

  const elC01 = document.getElementById('m303-c01');
  const elC03 = document.getElementById('m303-c03');
  const elC04 = document.getElementById('m303-c04');
  const elC06 = document.getElementById('m303-c06');
  const elC07 = document.getElementById('m303-c07');
  const elC09 = document.getElementById('m303-c09');
  const elC10 = document.getElementById('m303-c10');
  const elC11 = document.getElementById('m303-c11');
  const elC12 = document.getElementById('m303-c12');
  const elC13 = document.getElementById('m303-c13');

  const c01 = elC01 ? (parseFloat(elC01.value) || 0) : 0;
  const c03 = elC03 ? (parseFloat(elC03.value) || 0) : 0;
  const c04 = elC04 ? (parseFloat(elC04.value) || 0) : 0;
  const c06 = elC06 ? (parseFloat(elC06.value) || 0) : 0;
  const c07 = elC07 ? (parseFloat(elC07.value) || 0) : 0;
  const c09 = elC09 ? (parseFloat(elC09.value) || 0) : 0;
  const c11 = elC11 ? (parseFloat(elC11.value) || 0) : 0;
  const c13 = elC13 ? (parseFloat(elC13.value) || 0) : 0;

  const totalDevengado = Math.round((c03 + c06 + c09 + c11 + c13 + Number.EPSILON) * 100) / 100;
  const elC27 = document.getElementById('m303-c27');
  if (elC27) elC27.textContent = eur(totalDevengado) + ' €';

  const elC28 = document.getElementById('m303-c28');
  const elC29 = document.getElementById('m303-c29');
  const elC30 = document.getElementById('m303-c30');
  const elC31 = document.getElementById('m303-c31');
  const elC36 = document.getElementById('m303-c36');
  const elC37 = document.getElementById('m303-c37');
  const elC45 = document.getElementById('m303-c45');

  if (isExento) {
    if (elC10) elC10.value = 0;
    if (elC11) elC11.value = 0;
    if (elC12) elC12.value = 0;
    if (elC13) elC13.value = 0;
    if (elC28) elC28.value = 0;
    if (elC29) elC29.value = 0;
    if (elC30) elC30.value = 0;
    if (elC31) elC31.value = 0;
    if (elC36) elC36.value = 0;
    if (elC37) elC37.value = 0;
    if (elC45) elC45.textContent = '0,00 €';
  }

  const c28 = isExento ? 0 : (elC28 ? (parseFloat(elC28.value) || 0) : 0);
  const c29 = isExento ? 0 : (elC29 ? (parseFloat(elC29.value) || 0) : 0);
  const c30 = isExento ? 0 : (elC30 ? (parseFloat(elC30.value) || 0) : 0);
  const c31 = isExento ? 0 : (elC31 ? (parseFloat(elC31.value) || 0) : 0);
  const c37 = isExento ? 0 : (elC37 ? (parseFloat(elC37.value) || 0) : 0);

  const totalDeducible = isExento ? 0 : Math.round((c29 + c31 + c37 + Number.EPSILON) * 100) / 100;
  if (elC45 && !isExento) elC45.textContent = eur(totalDeducible) + ' €';

  // Casilla [46]: Resultado del Régimen General del trimestre
  const neto = isExento ? 0 : Math.round((totalDevengado - totalDeducible + Number.EPSILON) * 100) / 100;
  const elResult46 = document.getElementById('m303-c46');
  if (elResult46) {
    elResult46.textContent = eur(neto) + ' €';
    elResult46.style.color = neto > 0 ? 'var(--danger)' : (neto < 0 ? 'var(--success)' : 'var(--text-main)');
  }

  // Casilla [67]: Cuotas a compensar de periodos anteriores
  const elC67 = document.getElementById('m303-c67');
  if (isExento && elC67) elC67.value = 0;
  const c67 = isExento ? 0 : (elC67 ? (parseFloat(elC67.value) || 0) : 0);

  // Casilla [71]: Resultado de la Autoliquidación
  let c71 = 0;
  let appliedComp = 0;
  let remanenteComp = 0;

  if (isExento) {
    c71 = 0;
    appliedComp = 0;
    remanenteComp = 0;
  } else if (neto > 0) {
    appliedComp = Math.min(neto, c67);
    c71 = Math.round((neto - appliedComp + Number.EPSILON) * 100) / 100;
    remanenteComp = Math.round((c67 - appliedComp + Number.EPSILON) * 100) / 100;
  } else if (neto < 0) {
    c71 = neto; // A compensar
    remanenteComp = Math.round((c67 + Math.abs(neto) + Number.EPSILON) * 100) / 100;
  } else {
    c71 = 0;
    remanenteComp = c67;
  }

  const elResult71 = document.getElementById('m303-c71');
  if (elResult71) {
    elResult71.textContent = eur(c71) + ' €';
    if (c71 > 0) {
      elResult71.style.color = 'var(--danger)';
    } else if (c71 < 0) {
      elResult71.style.color = 'var(--success)';
    } else {
      elResult71.style.color = 'var(--primary)';
    }
  }

  const elRemanente = document.getElementById('m303-remanente-box');
  const explanation = document.getElementById('m303-explanation');
  
  if (explanation) {
    if (isReagp) {
      explanation.innerHTML = `<strong>🌾 Régimen Especial REAGP Activo</strong>.<br>Exonerado de liquidar IVA en el Modelo 303 (Arts. 124-134 LIVA). El IVA soportado en tus compras es mayor gasto en IRPF.`;
    } else if (isIvaExempt) {
      explanation.innerHTML = `<strong>🏥 Perfil Exento de IVA (Art. 20 LIVA)</strong>.<br>Sin autoliquidación trimestral de IVA en el Modelo 303. El IVA soportado se integra automáticamente como mayor gasto deducible en el Modelo 130.`;
    } else if (isRecargo) {
      explanation.innerHTML = `<strong>⚠️ Régimen Especial de Recargo de Equivalencia (R.E.)</strong>.<br>No procede compensación ni liquidación en Casilla [71] por tratarse de actividad comercial minorista en R.E. (Arts. 148-163 LIVA). El 100% del IVA soportado y del recargo pagado a proveedores se computa automáticamente como mayor gasto deducible en tu Modelo 130 de IRPF.`;
    } else if (neto > 0) {
      if (c67 > 0) {
        if (c71 === 0) {
          explanation.innerHTML = `<strong>Resultado: 0,00 € (Totalmente compensado)</strong>.<br>Has compensado <strong>${eur(appliedComp)} €</strong> con saldo a favor de periodos anteriores.<br>Te quedan <strong>${eur(remanenteComp)} €</strong> pendientes de compensar para siguientes trimestres.`;
        } else {
          explanation.innerHTML = `<strong>Resultado: A ingresar (${eur(c71)} €)</strong>.<br>Has aplicado <strong>${eur(appliedComp)} €</strong> de compensación anterior (saldo anterior agotado). Resto a pagar: <strong>${eur(c71)} €</strong>.`;
        }
      } else {
        explanation.innerHTML = `<strong>Resultado: A ingresar (${eur(c71)} €)</strong>.<br>Deberás realizar el pago de este importe a Hacienda para liquidar el IVA del trimestre.`;
      }
    } else if (neto < 0) {
      explanation.innerHTML = `<strong>Resultado: A compensar (${eur(Math.abs(c71))} €)</strong>.<br>Hacienda compensará este saldo en los próximos trimestres. Saldo acumulado a tu favor: <strong>${eur(remanenteComp)} €</strong>.`;
    } else {
      explanation.innerHTML = `<strong>Resultado: Sin actividad / Saldo cero (0,00 €)</strong>.` + (c67 > 0 ? `<br>Mantienes <strong>${eur(c67)} €</strong> a compensar en próximos trimestres.` : '');
    }
  }

  if (elRemanente) {
    if (!isExento && remanenteComp > 0) {
      elRemanente.style.display = 'block';
      const elRemVal = document.getElementById('m303-remanente-val');
      if (elRemVal) elRemVal.textContent = eur(remanenteComp) + ' €';
    } else {
      elRemanente.style.display = 'none';
    }
  }

  const gPane = document.getElementById('tax-pane-guide-m303');
  if (gPane && gPane.style.display !== 'none') {
    renderAeatGuidePane('m303');
  }

  // V3: Auto-open #m303-advanced-details if any advanced field is non-zero or UE/Extra/OSS active
  const advDetails = document.getElementById('m303-advanced-details');
  if (advDetails) {
    const numVal = (id) => {
      const el = document.getElementById(id);
      return el ? (parseFloat(el.value) || 0) : 0;
    };
    const hasAdvVal = ['m303-c10', 'm303-c11', 'm303-c12', 'm303-c13', 'm303-c36', 'm303-c37', 'm303-c59', 'm303-c60', 'm303-c61', 'm303-c123']
      .some(id => Math.abs(numVal(id)) > 0.001);
    const hasAdvProf = Boolean(prof && (prof.actIntra || prof.actExtra || prof.ossEnabled));
    if (hasAdvVal || hasAdvProf) {
      advDetails.open = true;
    }
  }
}

function updateModelo303(allDocs, allGastos, prof, selYear, selQuarter) {
  const profile = prof || (typeof getProfile === 'function' ? getProfile() : {});
  const isRecargo = Boolean(profile && profile.recargoEquivalencia);
  const isReagp = Boolean(profile && profile.specialCollective === 'reagp');
  const isIvaExempt = Boolean(profile && profile.ivaEnabled === false);
  const data = calculateModelo303QuarterData(allDocs, allGastos, profile, selYear, selQuarter);

  renderM303RecargoBanner(isRecargo, isReagp, isIvaExempt);

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val !== undefined ? val : 0;
  };

  setVal('m303-c01', data.devBase21);
  setVal('m303-c03', data.devIva21);
  setVal('m303-c04', data.devBase10);
  setVal('m303-c06', data.devIva10);
  setVal('m303-c07', data.devBase4);
  setVal('m303-c09', data.devIva4);
  setVal('m303-c10', data.adqIntraBaseC10 || 0);
  setVal('m303-c11', data.adqIntraCuotaC11 || 0);
  setVal('m303-c12', data.ispRecBaseC12 || 0);
  setVal('m303-c13', data.ispRecCuotaC13 || 0);

  setVal('m303-c28', data.dedCorrienteBase);
  setVal('m303-c29', data.dedCorrienteIva);
  setVal('m303-c30', data.dedInversionBase);
  setVal('m303-c31', data.dedInversionIva);
  setVal('m303-c36', data.dedIntraBaseC36 || 0);
  setVal('m303-c37', data.dedIntraCuotaC37 || 0);
  setVal('m303-c59', data.entregasIntraC59 || 0);
  setVal('m303-c60', data.exportacionesC60 || 0);
  setVal('m303-c61', data.noSujetasIspEmitC61 || 0);
  setVal('m303-c123', data.ossC123 || 0);
  setVal('m303-c67', data.c67);

  recalcModelo303(profile);
  return data;
}

/**
 * Calcula los datos completos del Modelo 303 (IVA) para un trimestre dado,
 * arrastrando correctamente las cuotas a compensar de periodos anteriores (Casilla 67).
 * En Régimen Especial de Recargo de Equivalencia (Arts. 148-163 LIVA), las cuotas deducibles se neutralizan a 0.
 */
function calculateModelo303QuarterData(allDocs, allGastos, prof, selYear, selQuarter) {
  const isRecargoEquivalencia = Boolean(prof && prof.recargoEquivalencia);
  const isReagp = Boolean(prof && prof.specialCollective === 'reagp');
  const isIvaExempt = Boolean(prof && prof.ivaEnabled === false);
  const isExentoM303 = isRecargoEquivalencia || isReagp || isIvaExempt;
  const prorrataFactor = (prof && prof.prorrataIva !== undefined ? parseFloat(prof.prorrataIva) : 100) / 100;
  const effectiveProrrata = (prorrataFactor >= 0 && prorrataFactor <= 1) ? prorrataFactor : 1;

  function computeSingleQuarterIVA(q) {
    const qInvoices = (allDocs || []).filter(doc => {
      if (!doc || doc.type !== 'factura' || doc.isOmitted || doc.anulada) return false;
      const fechaRef = (doc.isAnticipo && doc.fechaCobro) ? doc.fechaCobro : doc.fecha;
      const parts = parseInvoiceDate(fechaRef);
      if (parts.length !== 3) return false;
      const m = parseInt(parts[1]) - 1;
      const y = parseInt(parts[2]);
      const quarter = Math.floor(m / 3) + 1;
      return y === selYear && quarter === q;
    });

    let devBase21 = 0, devIva21 = 0;
    let devBase10 = 0, devIva10 = 0;
    let devBase4 = 0, devIva4 = 0;
    let adqIntraBaseC10 = 0, adqIntraCuotaC11 = 0;
    let ispRecBaseC12 = 0, ispRecCuotaC13 = 0;
    let entregasIntraC59 = 0, exportacionesC60 = 0, noSujetasIspEmitC61 = 0, ossC123 = 0;

    qInvoices.forEach(inv => {
      const isOssDoc = Boolean(inv.isOssSale && inv.ossCountry && String(inv.ossCountry).toUpperCase() !== 'ES');
      let invBase = 0;
      const accumulateVatItem = (item) => {
        const base = typeof getLineNetSubtotal === 'function'
          ? getLineNetSubtotal(item)
          : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
            ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
            : (parseFloat(item.precio) || 0));
        const rate = item.iva !== undefined ? item.iva : (inv.ivaRate !== undefined ? inv.ivaRate : 21);
        const roundedBase = Math.round((base + Number.EPSILON) * 100) / 100;
        let cuota = roundedBase * rate / 100;
        cuota = Math.round((cuota + Number.EPSILON) * 100) / 100;
        invBase += roundedBase;

        if (!isOssDoc && !isIvaExempt) {
          if (rate === 21 || rate > 15) {
            devBase21 += roundedBase;
            devIva21 += cuota;
          } else if (rate === 10 || rate > 4) {
            devBase10 += roundedBase;
            devIva10 += cuota;
          } else if (rate === 4 || rate > 0) {
            devBase4 += roundedBase;
            devIva4 += cuota;
          }
        }
      };
      (inv.partidas || []).forEach(p => {
        if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
          p.subpartidas.forEach(accumulateVatItem);
        } else {
          accumulateVatItem(p);
        }
      });

      if (invBase === 0 && (inv.base || inv.bruto)) invBase = parseFloat(inv.bruto || inv.base) || 0;
      if (isOssDoc) {
        ossC123 += Math.round((invBase + Number.EPSILON) * 100) / 100;
        return;
      }
      if (isIvaExempt) return;
      const exKey = inv.exencionIvaKey || '';
      if (exKey === 'art25_intracomunitario') {
        entregasIntraC59 += invBase;
      } else if (exKey === 'art21_exportacion') {
        exportacionesC60 += invBase;
      } else if (exKey === 'art84_isp' || exKey === 'art69_70_no_sujeto') {
        noSujetasIspEmitC61 += invBase;
      }
    });

    let dedCorrienteBase = 0, dedCorrienteIva = 0;
    let dedInversionBase = 0, dedInversionIva = 0;
    let dedIntraBaseC36 = 0, dedIntraCuotaC37 = 0;

    function accumulateGastoPortion(opTipo, isInv, baseRaw, ivaRaw, autoRate, multiplierIVA) {
      if (opTipo === 'intracomunitaria') {
        const quota = Math.round(((baseRaw * autoRate / 100) + Number.EPSILON) * 100) / 100;
        adqIntraBaseC10 += baseRaw;
        adqIntraCuotaC11 += quota;
        dedIntraBaseC36 += baseRaw * multiplierIVA;
        dedIntraCuotaC37 += quota * multiplierIVA;
      } else if (opTipo === 'isp') {
        const quota = Math.round(((baseRaw * autoRate / 100) + Number.EPSILON) * 100) / 100;
        ispRecBaseC12 += baseRaw;
        ispRecCuotaC13 += quota;
        if (isInv) {
          dedInversionBase += baseRaw * multiplierIVA;
          dedInversionIva += quota * multiplierIVA;
        } else {
          dedCorrienteBase += baseRaw * multiplierIVA;
          dedCorrienteIva += quota * multiplierIVA;
        }
      } else {
        const base = baseRaw * multiplierIVA;
        const iva = ivaRaw * multiplierIVA;
        if (isInv) {
          dedInversionBase += base;
          dedInversionIva += iva;
        } else {
          dedCorrienteBase += base;
          dedCorrienteIva += iva;
        }
      }
    }

    if (!isExentoM303) {
      (allGastos || []).forEach(g => {
        if (!g || g.anulado || g.categoria === 'tributos' || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
        const { multiplierIVA } = typeof getGastoTaxMultipliers === 'function' ? getGastoTaxMultipliers(g) : { multiplierIVA: 1 };
        const isInv = (g.tipo === 'inversion' || g.plazoTipo === 'leasing') && g.plazoTipo !== 'renting';
        const opTipo = typeof getGastoOperacionTipo === 'function' ? getGastoOperacionTipo(g) : (g.operacionTipo || 'interior');
        const autoRate = typeof getGastoAutoIvaRate === 'function' ? getGastoAutoIvaRate(g) : (parseFloat(g.autoIvaRate) || 21);

        if (g.isVirtualParent && g.plazoNum > 0 && g.plazoTipo !== 'prestamo') {
          const basePerInstallment = (g.base || 0) / g.plazoNum;
          const ivaPerInstallment = (g.ivaAmt || 0) / g.plazoNum;

          for (let i = 0; i < g.plazoNum; i++) {
            const instDate = calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo);
            const parts = parseGastoDate(instDate);
            if (parts.length === 3) {
              const y = parseInt(parts[0]);
              const m = parseInt(parts[1]) - 1;
              const quarter = Math.floor(m / 3) + 1;
              if (y === selYear && quarter === q) {
                accumulateGastoPortion(opTipo, isInv, basePerInstallment, ivaPerInstallment, autoRate, multiplierIVA);
              }
            }
          }
        } else {
          const parts = parseGastoDate(g.fecha);
          if (parts.length === 3) {
            const y = parseInt(parts[0]);
            const m = parseInt(parts[1]) - 1;
            const quarter = Math.floor(m / 3) + 1;
            if (y === selYear && quarter === q) {
              accumulateGastoPortion(opTipo, isInv, (g.base || 0), (g.ivaAmt || 0), autoRate, multiplierIVA);
            }
          }
        }
      });

      if (effectiveProrrata < 1) {
        dedCorrienteIva = dedCorrienteIva * effectiveProrrata;
        dedInversionIva = dedInversionIva * effectiveProrrata;
        dedIntraCuotaC37 = dedIntraCuotaC37 * effectiveProrrata;
      }

      const r2 = v => Math.round((v + Number.EPSILON) * 100) / 100;
      dedCorrienteBase = r2(dedCorrienteBase);
      dedCorrienteIva = r2(dedCorrienteIva);
      dedInversionBase = r2(dedInversionBase);
      dedInversionIva = r2(dedInversionIva);
      adqIntraBaseC10 = r2(adqIntraBaseC10);
      adqIntraCuotaC11 = r2(adqIntraCuotaC11);
      ispRecBaseC12 = r2(ispRecBaseC12);
      ispRecCuotaC13 = r2(ispRecCuotaC13);
      dedIntraBaseC36 = r2(dedIntraBaseC36);
      dedIntraCuotaC37 = r2(dedIntraCuotaC37);
    } else {
      // Régimen Especial de Recargo de Equivalencia (Arts. 148-163 LIVA):
      // No procede computar cuotas de IVA deducible en el Modelo 303.
      dedCorrienteBase = 0;
      dedCorrienteIva = 0;
      dedInversionBase = 0;
      dedInversionIva = 0;
    }

    devBase21 = Math.round((devBase21 + Number.EPSILON) * 100) / 100;
    devIva21 = Math.round((devIva21 + Number.EPSILON) * 100) / 100;
    devBase10 = Math.round((devBase10 + Number.EPSILON) * 100) / 100;
    devIva10 = Math.round((devIva10 + Number.EPSILON) * 100) / 100;
    devBase4 = Math.round((devBase4 + Number.EPSILON) * 100) / 100;
    devIva4 = Math.round((devIva4 + Number.EPSILON) * 100) / 100;
    entregasIntraC59 = Math.round((entregasIntraC59 + Number.EPSILON) * 100) / 100;
    exportacionesC60 = Math.round((exportacionesC60 + Number.EPSILON) * 100) / 100;
    noSujetasIspEmitC61 = Math.round((noSujetasIspEmitC61 + Number.EPSILON) * 100) / 100;
    ossC123 = Math.round((ossC123 + Number.EPSILON) * 100) / 100;

    const totalDevengado = isExentoM303 ? 0 : Math.round((devIva21 + devIva10 + devIva4 + adqIntraCuotaC11 + ispRecCuotaC13 + Number.EPSILON) * 100) / 100;
    const totalDeducible = isExentoM303 ? 0 : Math.round((dedCorrienteIva + dedInversionIva + dedIntraCuotaC37 + Number.EPSILON) * 100) / 100;
    const netoTrimestre = isExentoM303 ? 0 : Math.round((totalDevengado - totalDeducible + Number.EPSILON) * 100) / 100;

    return {
      q,
      devBase21, devIva21,
      devBase10, devIva10,
      devBase4, devIva4,
      adqIntraBaseC10, adqIntraCuotaC11,
      ispRecBaseC12, ispRecCuotaC13,
      totalDevengado,
      dedCorrienteBase, dedCorrienteIva,
      dedInversionBase, dedInversionIva,
      dedIntraBaseC36, dedIntraCuotaC37,
      entregasIntraC59, exportacionesC60, noSujetasIspEmitC61, ossC123,
      totalDeducible,
      netoTrimestre,
      isRecargoEquivalencia,
      isReagp,
      isIvaExempt
    };
  }

  let availableCompensation = 0;
  const rawInitialComp = typeof readScopedFiscalValue === 'function'
    ? readScopedFiscalValue('m303_initial_comp_' + selYear)
    : localStorage.getItem('autogest_m303_initial_comp_' + selYear);
  const initialComp = parseFloat(rawInitialComp) || 0;
  availableCompensation = isExentoM303 ? 0 : initialComp;

  let quarterResults = [];

  for (let q = 1; q <= selQuarter; q++) {
    const qData = computeSingleQuarterIVA(q);
    const savedC67 = typeof readScopedFiscalValue === 'function'
      ? readScopedFiscalValue('m303_c67_' + selYear + '_' + q)
      : localStorage.getItem('autogest_m303_c67_' + selYear + '_' + q);
    let c67 = (savedC67 !== null && !isNaN(parseFloat(savedC67))) 
      ? parseFloat(savedC67) 
      : availableCompensation;

    if (isExentoM303) {
      c67 = 0;
    } else {
      c67 = Math.round((c67 + Number.EPSILON) * 100) / 100;
    }

    let appliedComp = 0;
    let c71 = 0;
    let remanente = 0;

    if (isExentoM303) {
      c71 = 0;
      appliedComp = 0;
      remanente = 0;
      availableCompensation = 0;
    } else if (qData.netoTrimestre > 0) {
      appliedComp = Math.min(qData.netoTrimestre, c67);
      appliedComp = Math.round((appliedComp + Number.EPSILON) * 100) / 100;
      c71 = Math.round((qData.netoTrimestre - appliedComp + Number.EPSILON) * 100) / 100;
      remanente = Math.round((c67 - appliedComp + Number.EPSILON) * 100) / 100;
      availableCompensation = remanente;
    } else if (qData.netoTrimestre < 0) {
      c71 = qData.netoTrimestre;
      remanente = Math.round((c67 + Math.abs(qData.netoTrimestre) + Number.EPSILON) * 100) / 100;
      availableCompensation = remanente;
    } else {
      c71 = 0;
      remanente = c67;
      availableCompensation = remanente;
    }

    qData.c67 = c67;
    qData.appliedComp = appliedComp;
    qData.c71 = c71;
    qData.remanente = remanente;
    qData.isRecargoEquivalencia = isRecargoEquivalencia;
    quarterResults.push(qData);
  }

  const currentQData = quarterResults[quarterResults.length - 1];
  return {
    ...currentQData,
    isRecargoEquivalencia,
    history: quarterResults
  };
}

/**
 * Devuelve el porcentaje oficial de Recargo de Equivalencia según el tipo de IVA (Arts. 154-161 LIVA)
 * 21% -> 5.2% | 10% -> 1.4% | 4% -> 0.5% | 0% -> 0%
 */
function getEquivalentRecargoPct(ivaRate) {
  const rate = parseFloat(ivaRate);
  if (rate === 21) return 5.2;
  if (rate === 10) return 1.4;
  if (rate === 4) return 0.5;
  return 0;
}

/**
 * Calcula el coste bruto deducible en IRPF (Art. 30 LIRPF) para un gasto.
 * En Régimen de Recargo de Equivalencia (o si el gasto tiene recargo de equivalencia soportado),
 * tanto el IVA soportado como el recargo de equivalencia constituyen mayor coste deducible en el Modelo 130.
 */
function getGastoRawCostForIrpf(g, prof) {
  if (!g) return 0;
  const base = parseFloat(g.base) || 0;
  const hasRecargoOnExpense = (parseFloat(g.recargoPct) > 0) || (parseFloat(g.recargoCuota) > 0);
  const isProfileRecargo = Boolean(prof && prof.recargoEquivalencia);
  const isReagp = Boolean(prof && prof.specialCollective === 'reagp');
  const isIvaExempt = Boolean(prof && prof.ivaEnabled === false);
  const prorrataRaw = (prof && prof.prorrataIva !== undefined) ? parseFloat(prof.prorrataIva) : 100;
  const prorrataFactor = (!isNaN(prorrataRaw) && prorrataRaw >= 0 && prorrataRaw <= 100) ? (prorrataRaw / 100) : 1;

  const ivaRate = parseFloat(g.ivaRate) || 0;
  let ivaAmt = (g.ivaAmt !== undefined && g.ivaAmt !== null && !isNaN(parseFloat(g.ivaAmt)))
    ? parseFloat(g.ivaAmt)
    : Math.round((base * (ivaRate / 100) + Number.EPSILON) * 100) / 100;

  let recargoCuota = 0;
  if (g.recargoCuota !== undefined && g.recargoCuota !== null && !isNaN(parseFloat(g.recargoCuota))) {
    recargoCuota = parseFloat(g.recargoCuota);
  } else if (g.recargoPct !== undefined && g.recargoPct !== null && !isNaN(parseFloat(g.recargoPct))) {
    recargoCuota = Math.round((base * (parseFloat(g.recargoPct) / 100) + Number.EPSILON) * 100) / 100;
  }

  const opTipo = typeof getGastoOperacionTipo === 'function' ? getGastoOperacionTipo(g) : (g.operacionTipo || 'interior');
  if (isProfileRecargo || isReagp || isIvaExempt || hasRecargoOnExpense) {
    let extraM309Iva = 0;
    if ((isProfileRecargo || isReagp || isIvaExempt) && ivaAmt === 0 && (opTipo === 'intracomunitaria' || opTipo === 'isp')) {
      const autoRate = typeof getGastoAutoIvaRate === 'function' ? getGastoAutoIvaRate(g) : (parseFloat(g.autoIvaRate) || 21);
      extraM309Iva = Math.round((base * (autoRate / 100) + Number.EPSILON) * 100) / 100;
    }
    return Math.round((base + ivaAmt + recargoCuota + extraM309Iva + Number.EPSILON) * 100) / 100;
  }

  if (prorrataFactor < 1 && ivaAmt > 0 && g.categoria !== 'tributos') {
    const nonDeductibleIva = ivaAmt * (1 - prorrataFactor);
    return Math.round((base + nonDeductibleIva + Number.EPSILON) * 100) / 100;
  }

  return base;
}

/**
 * Calcula los datos acumulados oficiales del Modelo 130 (IRPF Autónomos)
 * aplicando rigurosamente los topes legales de dietas, gastos de vivienda (30%),
 * seguro médico (500€) y atenciones (1%), deduciendo con exactitud en Casilla [06]
 * los pagos fraccionados previos del mismo año.
 */
/**
 * Calcula el tope anual deducible del seguro de enfermedad (Art. 30.2.5ª.a LIRPF):
 * 500 € por persona (titular, cónyuge e hijos < 25 años convivientes) o 1.500 € por cada miembro con discapacidad >= 33%.
 */
function calculateHealthInsuranceCap(prof, selYear) {
  const p = prof || {};
  const fam = p.familia || {};
  const refYear = parseInt(selYear, 10) || new Date().getFullYear();

  const discTitular = (fam.discapacidadContribuyente !== undefined && fam.discapacidadContribuyente !== null)
    ? parseInt(fam.discapacidadContribuyente, 10)
    : (p.discapacidad ? 33 : 0);
  let topeSalud = (discTitular >= 33 || p.discapacidad) ? 1500 : 500;
  let beneficiariesCount = 1;

  if (fam.estadoCivil === 'casado') {
    const discConyuge = (fam.discapacidadConyuge !== undefined && fam.discapacidadConyuge !== null)
      ? parseInt(fam.discapacidadConyuge, 10)
      : (fam.conyugeDiscapacidad ? 33 : 0);
    topeSalud += (discConyuge >= 33) ? 1500 : 500;
    beneficiariesCount += 1;
  }

  if (Array.isArray(fam.hijos)) {
    fam.hijos.forEach(h => {
      if (!h) return;
      const anyoNac = parseInt(h.anyoNacimiento, 10);
      const childAge = !isNaN(anyoNac) ? (refYear - anyoNac) : 0;
      const hasDisc = (h.discapacidad === true || Number(h.discapacidad) >= 33);
      if (hasDisc || (childAge >= 0 && childAge < 25)) {
        topeSalud += hasDisc ? 1500 : 500;
        beneficiariesCount += 1;
      }
    });
  }

  return { topeSalud, beneficiariesCount };
}

function calculateModelo130QuarterData(allDocs, allGastos, prof, selYear, targetQuarter) {
  const DAYS_PER_YEAR = 365;
  const quarterEndDates = {
    1: new Date(`${selYear}-03-31T23:59:59`),
    2: new Date(`${selYear}-06-30T23:59:59`),
    3: new Date(`${selYear}-09-30T23:59:59`),
    4: new Date(`${selYear}-12-31T23:59:59`)
  };

  function computeCumulativeUpToQuarter(q) {
    const endDate = quarterEndDates[q];

    const accumulatedInvoices = (allDocs || []).filter(doc => {
      if (!doc || doc.type !== 'factura' || doc.isOmitted || doc.anulada) return false;
      const fechaRef = (doc.isAnticipo && doc.fechaCobro) ? doc.fechaCobro : doc.fecha;
      const parts = parseInvoiceDate(fechaRef);
      if (parts.length !== 3) return false;
      const m = parseInt(parts[1]) - 1;
      const y = parseInt(parts[2]);
      const quarter = Math.floor(m / 3) + 1;
      return y === selYear && quarter <= q;
    });

    let accRevenuesBase = 0;
    let accRetenciones = 0;
    accumulatedInvoices.forEach(inv => {
      accRetenciones += inv.irpfAmt || 0;
      let invBaseSum = 0;
      const sumBaseItem = (item) => {
        const base = typeof getLineNetSubtotal === 'function'
          ? getLineNetSubtotal(item)
          : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
            ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
            : (parseFloat(item.precio) || 0));
        invBaseSum += base;
      };
      (inv.partidas || []).forEach(p => {
        if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
          p.subpartidas.forEach(sumBaseItem);
        } else {
          sumBaseItem(p);
        }
      });
      if (invBaseSum === 0 && (!inv.partidas || inv.partidas.length === 0)) {
        invBaseSum = parseFloat(inv.bruto || inv.base || 0) || 0;
      }
      accRevenuesBase += invBaseSum + (parseFloat(inv.reagpCompensacionAmt) || 0);
    });

    let accExpensesBase = 0;
    let accSaludBase = 0;
    let accAtencionesBase = 0;

    (allGastos || []).forEach(g => {
      // Excluir anulados, traspasos entre bolsillos y gastos estrictamente personales
      if (!g || g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;

      // Phase 1: Apply Asset Afectacion rules (IRPF: 0% on partial vehicle, 30% on home office)
      const { multiplierIRPF } = getGastoTaxMultipliers(g);
      const rawCostForIrpf = getGastoRawCostForIrpf(g, prof);
      let effectiveBase = rawCostForIrpf * multiplierIRPF;

      // Phase 2: Dietas legal limits (Art. 30.2.5ª.b LIRPF: pago electrónico obligatorio)
      if (g.categoria === 'dietas') {
        const pago = String(g.metodoPago || '').toLowerCase();
        if (pago === 'efectivo' || pago === 'metalico' || pago === 'cash') {
          effectiveBase = 0;
        } else {
          const maxDomestic = g.dietaPernocta ? 53.34 : 26.67;
          const maxForeign = g.dietaPernocta ? 91.35 : 48.08;
          const limit = g.dietaExtranjero ? maxForeign : maxDomestic;
          if (effectiveBase > limit) {
            effectiveBase = limit;
          }
        }
      }

      const isInv = (g.tipo === 'inversion' || g.plazoTipo === 'leasing') && g.plazoTipo !== 'renting';
      let amortCalculated = 0;

      if (isInv) {
        const purchaseDate = new Date(g.fecha + 'T00:00:00');
        if (purchaseDate.getFullYear() <= selYear) {
          const parts = parseGastoDate(g.fecha);
          if (parts.length === 3) {
            const y = parseInt(parts[0]);
            const m = parseInt(parts[1]) - 1;
            const quarter = Math.floor(m / 3) + 1;
            if (y < selYear || (y === selYear && quarter <= q)) {
              const startAmortDate = purchaseDate.getFullYear() < selYear
                ? new Date(`${selYear}-01-01T00:00:00`)
                : purchaseDate;
              const msDiff = endDate.getTime() - startAmortDate.getTime();
              let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
              if (daysActive < 0) daysActive = 0;
              if (daysActive > DAYS_PER_YEAR) daysActive = DAYS_PER_YEAR;

              const pct = (g.amortPct || 10);
              if (pct >= 100) {
                amortCalculated = (y === selYear) ? effectiveBase : 0;
              } else {
                const annualAmort = effectiveBase * (pct / 100);
                const dailyAmort = annualAmort / DAYS_PER_YEAR;
                amortCalculated = dailyAmort * daysActive;
              }
            }
          }
        }
      }

      if (g.isVirtualParent && g.plazoNum > 0) {
        let accumulatedInterest = 0;
        let accumulatedCapital = 0;
        const capitalPerInstallment = effectiveBase / g.plazoNum;
        const interestPerInstallment = ((g.plazoInteresTotal || 0) * multiplierIRPF) / g.plazoNum;

        for (let i = 0; i < g.plazoNum; i++) {
          const instDate = calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo);
          const parts = parseGastoDate(instDate);
          if (parts.length === 3) {
            const y = parseInt(parts[0]);
            const m = parseInt(parts[1]) - 1;
            const quarter = Math.floor(m / 3) + 1;
            if (y === selYear && quarter <= q) {
              accumulatedInterest += interestPerInstallment;
              accumulatedCapital += capitalPerInstallment;
            }
          }
        }

        if (g.plazoTipo === 'prestamo' || g.plazoTipo === 'leasing') {
          accExpensesBase += amortCalculated;
          accExpensesBase += accumulatedInterest;
        } else {
          if (isInv) {
            accExpensesBase += amortCalculated;
          } else {
            if (g.categoria === 'salud') {
              accSaludBase += accumulatedCapital;
            } else {
              accExpensesBase += accumulatedCapital;
            }
          }
        }
      } else {
        const parts = parseGastoDate(g.fecha);
        if (parts.length === 3) {
          const y = parseInt(parts[0]);
          const m = parseInt(parts[1]) - 1;
          const quarter = Math.floor(m / 3) + 1;

          if (y === selYear && quarter <= q) {
            if (isInv) {
              accExpensesBase += amortCalculated;
            } else {
              if (g.categoria === 'salud') {
                accSaludBase += effectiveBase;
              } else if (g.categoria === 'atenciones') {
                accAtencionesBase += effectiveBase;
              } else {
                accExpensesBase += effectiveBase;
              }
            }
          } else if (isInv && y < selYear) {
            accExpensesBase += amortCalculated;
          }
        }
      }
    });

    // Tope seguro salud anual familiar (Art. 30.2.5ª.a LIRPF: 500 €/persona o 1.500 € con discapacidad)
    let healthCapApplied = false;
    let deductibleSalud = accSaludBase;
    const healthCapInfo = calculateHealthInsuranceCap(prof, selYear);
    const topeSalud = healthCapInfo.topeSalud;
    if (accSaludBase > topeSalud) {
      deductibleSalud = topeSalud;
      healthCapApplied = true;
    }
    accExpensesBase += deductibleSalud;

    // Tope 1% atenciones a clientes
    let atencionesCapApplied = false;
    let deductibleAtenciones = accAtencionesBase;
    const maxAtenciones = accRevenuesBase * 0.01;
    if (accAtencionesBase > maxAtenciones) {
      deductibleAtenciones = maxAtenciones;
      atencionesCapApplied = true;
    }
    accExpensesBase += deductibleAtenciones;

    accRevenuesBase = Math.round((accRevenuesBase + Number.EPSILON) * 100) / 100;
    accExpensesBase = Math.round((accExpensesBase + Number.EPSILON) * 100) / 100;
    accRetenciones = Math.round((accRetenciones + Number.EPSILON) * 100) / 100;

    const c01 = accRevenuesBase;
    const gastosDeduciblesSinEds = accExpensesBase;

    // Reducción del 5% por gastos de difícil justificación (Art. 30.2ª RIRPF - Estimación Directa Simplificada, máx 2.000 €/año = 500 €/trim.)
    // Conforme instrucciones AEAT Modelo 130, se integra directamente en Casilla [02] (excepto Directa Normal o facturación > 600.000 €).
    const rendimientoPrevio = Math.round((c01 - gastosDeduciblesSinEds + Number.EPSILON) * 100) / 100;
    const isDirectaNormal = Boolean(prof && (prof.irpfRegime === 'directa_normal' || prof.applyGastosDificil === false)) || c01 > 600000;
    let gastosDificilJustificacion = 0;
    if (!isDirectaNormal && rendimientoPrevio > 0) {
      const topeTrimestral = Math.min(2000, 500 * q);
      gastosDificilJustificacion = Math.min(topeTrimestral, Math.round((rendimientoPrevio * 0.05 + Number.EPSILON) * 100) / 100);
    }

    const c02 = Math.round((gastosDeduciblesSinEds + gastosDificilJustificacion + Number.EPSILON) * 100) / 100;
    const c03 = Math.max(0, Math.round((c01 - c02 + Number.EPSILON) * 100) / 100);
    const c04 = c03 > 0 ? Math.round((c03 * IRPF_FRACCION_RATE + Number.EPSILON) * 100) / 100 : 0;
    const c05 = accRetenciones;

    return {
      q,
      c01, c02, c03, c04, c05,
      gastosDeduciblesSinEds,
      gastosDificilJustificacion,
      healthCapApplied,
      healthCapLimit: topeSalud,
      healthBeneficiaries: healthCapInfo.beneficiariesCount,
      atencionesCapApplied
    };
  }

  const rendimientoAnterior = (prof && prof.rendimientoNetoAnioAnterior !== undefined && prof.rendimientoNetoAnioAnterior !== null && String(prof.rendimientoNetoAnioAnterior).trim() !== '')
    ? parseFloat(prof.rendimientoNetoAnioAnterior)
    : null;
  const maxMinoracionArt110 = getMinoracionArt110(rendimientoAnterior);

  let accPreviousPayments = 0;
  for (let prevQ = 1; prevQ < targetQuarter; prevQ++) {
    const savedC07 = typeof readScopedFiscalValue === 'function'
      ? readScopedFiscalValue('m130_c07_' + selYear + '_' + prevQ)
      : localStorage.getItem('autogest_m130_c07_' + selYear + '_' + prevQ);
    if (savedC07 !== null && !isNaN(parseFloat(savedC07))) {
      accPreviousPayments += Math.max(0, parseFloat(savedC07));
    } else {
      const prevData = computeCumulativeUpToQuarter(prevQ);
      const prevPagoFrac = prevData.c04;
      const prevRet = prevData.c05;
      const prevPrevPayments = accPreviousPayments;
      const prevIntermedio = Math.max(0, Math.round((prevPagoFrac - prevRet - prevPrevPayments + Number.EPSILON) * 100) / 100);
      const prevC13 = Math.min(maxMinoracionArt110, prevIntermedio);
      const prevOutcome = Math.max(0, Math.round((prevIntermedio - prevC13 + Number.EPSILON) * 100) / 100);
      accPreviousPayments += prevOutcome;
    }
  }

  accPreviousPayments = Math.round((accPreviousPayments + Number.EPSILON) * 100) / 100;

  const currentData = computeCumulativeUpToQuarter(targetQuarter);
  const c01 = currentData.c01;
  const c02 = currentData.c02;
  const c03 = currentData.c03;
  const c04 = currentData.c04;
  const c05 = currentData.c05;
  const c06 = accPreviousPayments;

  const resultadoIntermedio = Math.round((c04 - c05 - c06 + Number.EPSILON) * 100) / 100;
  let c13 = 0;
  if (resultadoIntermedio > 0 && maxMinoracionArt110 > 0) {
    c13 = Math.min(maxMinoracionArt110, resultadoIntermedio);
    c13 = Math.round((c13 + Number.EPSILON) * 100) / 100;
  }

  const c07 = resultadoIntermedio > 0
    ? Math.max(0, Math.round((resultadoIntermedio - c13 + Number.EPSILON) * 100) / 100)
    : resultadoIntermedio;

  const isSociedad = Boolean(prof && prof.entityType === 'sociedad');
  const isModulos = Boolean(prof && prof.irpfRegime === 'modulos');
  const appliesM130 = !isSociedad && !isModulos;

  return {
    year: selYear,
    quarter: targetQuarter,
    c01, c02, c03, c04, c05, c06, c13, c07,
    gastosDeduciblesSinEds: currentData.gastosDeduciblesSinEds,
    gastosDificilJustificacion: currentData.gastosDificilJustificacion,
    appliesM130,
    healthCapApplied: currentData.healthCapApplied,
    healthCapLimit: currentData.healthCapLimit,
    healthBeneficiaries: currentData.healthBeneficiaries,
    atencionesCapApplied: currentData.atencionesCapApplied,
    maxMinoracionArt110,
    rendimientoNetoAnioAnterior: rendimientoAnterior
  };
}

function recalcModelo420() {
  const base7 = parseFloat(document.getElementById('m420-base-7') ? document.getElementById('m420-base-7').value : 0) || 0;
  const cuota7 = parseFloat(document.getElementById('m420-cuota-7') ? document.getElementById('m420-cuota-7').value : 0) || 0;
  const base3 = parseFloat(document.getElementById('m420-base-3') ? document.getElementById('m420-base-3').value : 0) || 0;
  const cuota3 = parseFloat(document.getElementById('m420-cuota-3') ? document.getElementById('m420-cuota-3').value : 0) || 0;
  const base0 = parseFloat(document.getElementById('m420-base-0') ? document.getElementById('m420-base-0').value : 0) || 0;
  const baseInc = parseFloat(document.getElementById('m420-base-inc') ? document.getElementById('m420-base-inc').value : 0) || 0;
  const cuotaInc = parseFloat(document.getElementById('m420-cuota-inc') ? document.getElementById('m420-cuota-inc').value : 0) || 0;

  const totalDevengado = Math.round((cuota7 + cuota3 + cuotaInc + Number.EPSILON) * 100) / 100;
  const elDev = document.getElementById('m420-total-devengado');
  if (elDev) elDev.textContent = eur(totalDevengado) + ' €';

  const dedCorriente = parseFloat(document.getElementById('m420-ded-corriente') ? document.getElementById('m420-ded-corriente').value : 0) || 0;
  const dedInversion = parseFloat(document.getElementById('m420-ded-inversion') ? document.getElementById('m420-ded-inversion').value : 0) || 0;

  const totalDeducible = Math.round((dedCorriente + dedInversion + Number.EPSILON) * 100) / 100;
  const elDed = document.getElementById('m420-total-deducible');
  if (elDed) elDed.textContent = eur(totalDeducible) + ' €';

  const neto = Math.round((totalDevengado - totalDeducible + Number.EPSILON) * 100) / 100;
  const elResult = document.getElementById('m420-resultado-neto');
  if (elResult) elResult.textContent = eur(neto) + ' €';

  const explanation = document.getElementById('m420-explanation');
  if (explanation && elResult) {
    if (neto > 0) {
      elResult.style.color = 'var(--danger)';
      explanation.innerHTML = `<strong>Resultado: A ingresar (${eur(neto)} €)</strong>.<br>Deberás realizar el pago de este importe a la Agencia Tributaria Canaria (ATC) para liquidar el IGIC del trimestre.`;
    } else if (neto < 0) {
      elResult.style.color = 'var(--success)';
      explanation.innerHTML = `<strong>Resultado: A compensar / devolver (${eur(Math.abs(neto))} €)</strong>.<br>La ATC compensará este saldo en los próximos trimestres o podrás solicitar su devolución en el 4T.`;
    } else {
      elResult.style.color = 'var(--text-main)';
      explanation.innerHTML = `<strong>Resultado: Sin actividad / Saldo cero (0,00 €)</strong>.`;
    }
  }
}

async function exportExcelFiscal() {
  const docs = await getAllFromDB();
  const d = new Date();
  const currentMonth = d.getMonth();
  const currentYear = d.getFullYear();
  const currentQuarter = Math.floor(currentMonth / 3);

  const invoices = docs.filter(doc => {
    if (doc.type !== 'factura' || doc.isOmitted) return false;
    const parts = parseInvoiceDate(doc.fecha);
    if (parts.length !== 3) return false;
    
    const docMonth = parseInt(parts[1]) - 1;
    const docYear = parseInt(parts[2]);
    const docQuarter = Math.floor(docMonth / 3);

    if (docYear !== currentYear) return false;

    if (currentFiscalPeriod === 'mes') {
      return docMonth === currentMonth;
    } else if (currentFiscalPeriod === 'trimestre') {
      return docQuarter === currentQuarter;
    } else if (currentFiscalPeriod === 'anio') {
      return true;
    }
    return false;
  });

  if (invoices.length === 0) return alert('No hay facturas en este periodo para exportar.');

  const data = invoices.map(d => ({
    "Número Factura": d.num,
    "Fecha": d.fecha,
    "Cliente": d.cliente,
    "DNI/NIF": d.dni || '',
    "Dirección": d.direccion || '',
    "Concepto": d.concepto,
    "Base Imponible (€)": d.bruto,
    "% IVA": d.ivaRate,
    "IVA (€)": d.ivaAmt,
    "Total (€)": d.total,
    "Estado": d.status.toUpperCase()
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  
  let periodName = '';
  if (currentFiscalPeriod === 'mes') periodName = `Mes_${currentMonth + 1}`;
  else if (currentFiscalPeriod === 'trimestre') periodName = `Trimestre_${currentQuarter + 1}`;
  else periodName = `Año_${currentYear}`;

  XLSX.utils.book_append_sheet(wb, ws, "Resumen Fiscal");
  const filename = `Resumen_Fiscal_AUTOGEST_${periodName}_${currentYear}.xlsx`;
  
  // Asumiendo que previewExcel está definido globalmente en app.js
  if (typeof previewExcel === 'function') {
    previewExcel(wb, async () => {
      const wbout = XLSX.write(wb, {bookType: 'xlsx', type: 'array'});
      const blob = new Blob([wbout], {type: "application/octet-stream"});
      const file = new File([blob], filename, {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});

      let shared = false;
      try {
        if (navigator.share && navigator.canShare) {
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'Resumen Fiscal AUTOGEST', text: `Desglose fiscal del periodo ${periodName}` });
            shared = true;
          }
        }
      } catch (e) {

      }

      if (!shared) {
        downloadBlob(blob, filename);
      }
    });
  } else {
    // Fallback if previewExcel isn't available
    const wbout = XLSX.write(wb, {bookType: 'xlsx', type: 'array'});
    const blob = new Blob([wbout], {type: "application/octet-stream"});
    downloadBlob(blob, filename);
  }
}

async function renderFiscalDetails() {
  const docs = await getAllFromDB();
  const d = new Date();
  const currentMonth = d.getMonth();
  const currentYear = d.getFullYear();
  const currentQuarter = Math.floor(currentMonth / 3);

  let baseTotal = 0;
  let totalFacturado = 0;
  const ivaBuckets = {}; // { rate: { base: 0, iva: 0 } }

  const invoices = docs.filter(doc => {
    if (doc.type !== 'factura' || doc.isOmitted) return false;
    const parts = parseInvoiceDate(doc.fecha);
    if (parts.length !== 3) return false;
    
    const docMonth = parseInt(parts[1]) - 1;
    const docYear = parseInt(parts[2]);
    const docQuarter = Math.floor(docMonth / 3);

    if (docYear !== currentYear) return false;

    if (currentFiscalPeriod === 'mes') {
      return docMonth === currentMonth;
    } else if (currentFiscalPeriod === 'trimestre') {
      return docQuarter === currentQuarter;
    } else if (currentFiscalPeriod === 'anio') {
      return true;
    }
    return false;
  });

  invoices.sort((a, b) => b.timestamp - a.timestamp);

  invoices.forEach(inv => {
    const rate = inv.ivaRate || 0;
    const base = inv.bruto || 0;
    const ivaAmt = inv.ivaAmt || 0;
    const tot = inv.total || 0;

    baseTotal += base;
    totalFacturado += tot;

    if (!ivaBuckets[rate]) ivaBuckets[rate] = { base: 0, iva: 0 };
    ivaBuckets[rate].base += base;
    ivaBuckets[rate].iva += ivaAmt;
  });

  baseTotal = Math.round((baseTotal + Number.EPSILON) * 100) / 100;
  totalFacturado = Math.round((totalFacturado + Number.EPSILON) * 100) / 100;

  // Render summary — build rows dynamically per IVA rate
  document.getElementById('fiscal-base-total').textContent = eur(baseTotal) + ' €';
  document.getElementById('fiscal-total').textContent = eur(totalFacturado) + ' €';
  document.getElementById('fiscal-invoice-count').textContent = invoices.length;

  // Dynamic IVA breakdown rows
  const ivaBreakdownContainer = document.getElementById('fiscal-iva-breakdown');
  if (ivaBreakdownContainer) {
    ivaBreakdownContainer.innerHTML = '';
    const sortedRates = Object.keys(ivaBuckets).map(Number).sort((a, b) => a - b);
    sortedRates.forEach(rate => {
      const bucket = ivaBuckets[rate];
      const bRound = Math.round((bucket.base + Number.EPSILON) * 100) / 100;
      const iRound = Math.round((bucket.iva + Number.EPSILON) * 100) / 100;
      ivaBreakdownContainer.innerHTML += `
        <div class="fiscal-row secondary">
          <span>Base al ${rate}% IVA:</span>
          <span>${eur(bRound)} €</span>
        </div>
        <div class="fiscal-row secondary">
          <span>Cuota IVA ${rate}%:</span>
          <span>${eur(iRound)} €</span>
        </div>
      `;
    });
    if (sortedRates.length === 0) {
      ivaBreakdownContainer.innerHTML = '<div class="fiscal-row secondary" style="color:var(--text-dim);"><span>Sin facturas en este periodo</span><span>—</span></div>';
    }
  }

  // Chart Logic — dynamic bars per rate
  const chartContainer = document.getElementById('fiscal-chart');
  chartContainer.innerHTML = '';
  if (baseTotal > 0) {
    const allVals = [];
    Object.keys(ivaBuckets).forEach(rate => {
      allVals.push(ivaBuckets[rate].base, ivaBuckets[rate].iva);
    });
    const maxVal = Math.max(...allVals);
    const createBar = (label, val) => {
      const pct = maxVal > 0 ? (val / maxVal) * 100 : 0;
      return `<div class="chart-bar-wrap">
                <span class="chart-val">${val > 0 ? eur(val) : ''}</span>
                <div class="chart-bar" style="height: 0px;" data-h="${pct}%"></div>
                <span class="chart-label">${label}</span>
              </div>`;
    };
    const sortedRates = Object.keys(ivaBuckets).map(Number).sort((a, b) => a - b);
    let barsHtml = '';
    sortedRates.forEach(rate => {
      const bucket = ivaBuckets[rate];
      barsHtml += createBar(`Base ${rate}%`, Math.round((bucket.base + Number.EPSILON) * 100) / 100);
      barsHtml += createBar(`IVA ${rate}%`, Math.round((bucket.iva + Number.EPSILON) * 100) / 100);
    });
    chartContainer.innerHTML = barsHtml;
    setTimeout(() => {
      chartContainer.querySelectorAll('.chart-bar').forEach(b => {
        b.style.height = b.getAttribute('data-h');
      });
    }, 50);
  }

  const listContainer = document.getElementById('fiscal-invoices-list');
  listContainer.innerHTML = '';

  if (invoices.length === 0) {
    listContainer.innerHTML = '<div style="color:var(--text-dim); text-align:center; padding: 20px; font-size: 13px;">No hay facturas registradas en este periodo.</div>';
    return;
  }

  invoices.forEach(inv => {
    const row = document.createElement('div');
    row.className = 'fiscal-invoice-row';
    row.innerHTML = `
      <div class="f-inv-left">
        <span class="f-inv-num">${esc(inv.num)}</span>
        <span class="f-inv-date">${esc(inv.fecha)}</span>
        <div class="f-inv-client"> ${esc(inv.cliente)}</div>
      </div>
      <div class="f-inv-right">
        <span class="f-inv-base">Base: ${eur(inv.bruto)} €</span>
        <span class="f-inv-tax">IVA (${inv.ivaRate}%): ${eur(inv.ivaAmt)} €</span>
        <strong class="f-inv-total">${eur(inv.total)} €</strong>
      </div>
    `;
    listContainer.appendChild(row);
  });
}

function switchFiscalPeriod(period) {
  currentFiscalPeriod = period;
  if (document.getElementById('f-tab-mes')) {
    document.getElementById('f-tab-mes').classList.toggle('active', period === 'mes');
    document.getElementById('f-tab-trimestre').classList.toggle('active', period === 'trimestre');
    document.getElementById('f-tab-anio').classList.toggle('active', period === 'anio');
  }
  renderFiscalDetails();
}

const RETA_TRAMOS = [
  // Tabla Reducida
  { id: 'R1', minRend: 0, maxRend: 670, minBase: 653.59, maxBase: 718.94 },
  { id: 'R2', minRend: 670, maxRend: 900, minBase: 718.95, maxBase: 900.00 },
  { id: 'R3', minRend: 900, maxRend: 1166.70, minBase: 849.67, maxBase: 1166.70 },
  // Tabla General
  { id: 'G1', minRend: 1166.70, maxRend: 1300, minBase: 950.98, maxBase: 1300.00 },
  { id: 'G2', minRend: 1300, maxRend: 1500, minBase: 960.78, maxBase: 1500.00 },
  { id: 'G3', minRend: 1500, maxRend: 1700, minBase: 960.78, maxBase: 1700.00 },
  { id: 'G4', minRend: 1700, maxRend: 1850, minBase: 1143.79, maxBase: 1850.00 },
  { id: 'G5', minRend: 1850, maxRend: 2030, minBase: 1209.15, maxBase: 2030.00 },
  { id: 'G6', minRend: 2030, maxRend: 2330, minBase: 1274.51, maxBase: 2330.00 },
  { id: 'G7', minRend: 2330, maxRend: 2760, minBase: 1356.21, maxBase: 2760.00 },
  { id: 'G8', minRend: 2760, maxRend: 3190, minBase: 1437.91, maxBase: 3190.00 },
  { id: 'G9', minRend: 3190, maxRend: 3620, minBase: 1519.61, maxBase: 3620.00 },
  { id: 'G10', minRend: 3620, maxRend: 4050, minBase: 1601.31, maxBase: 4050.00 },
  { id: 'G11', minRend: 4050, maxRend: 6000, minBase: 1732.03, maxBase: 4909.50 },
  { id: 'G12', minRend: 6000, maxRend: Infinity, minBase: 1928.10, maxBase: 4909.50 }
];

function calcularTramoRETA(rendimientoMensual) {
  for (const tramo of RETA_TRAMOS) {
    if (rendimientoMensual >= tramo.minRend && rendimientoMensual < tramo.maxRend) {
      return tramo;
    }
  }
  return RETA_TRAMOS[RETA_TRAMOS.length - 1];
}

async function calculateEstimatedRetaProjection(customRetaTipo, targetYear, targetQuarter) {
  const RETA_RATE = 0.314;
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const retaTipo = customRetaTipo || prof.retaTipo || 'fisica';
  
  const selYear = targetYear || (document.getElementById('tax-year') ? parseInt(document.getElementById('tax-year').value) : new Date().getFullYear());
  const selQuarter = targetQuarter || (document.getElementById('tax-quarter') ? parseInt(document.getElementById('tax-quarter').value) : (Math.floor(new Date().getMonth() / 3) + 1));
  
  let allDocs = [];
  let allGastos = [];
  try {
    if (typeof getAllFromDB === 'function') allDocs = await getAllFromDB();
    if (typeof getAllGastosFromDB === 'function') allGastos = await getAllGastosFromDB();
  } catch (e) {
    console.warn('Could not fetch DB data for RETA calculation', e);
  }
  
  const currentQInvoices = allDocs.filter(doc => {
    if (doc.type !== 'factura' || doc.isOmitted) return false;
    const parts = typeof parseInvoiceDate === 'function' ? parseInvoiceDate(doc.fecha) : [];
    if (parts.length !== 3) return false;
    const m = parseInt(parts[1]) - 1;
    const y = parseInt(parts[2]);
    const q = Math.floor(m / 3) + 1;
    return y === selYear && q === selQuarter;
  });

  let qRevenuesBase = 0;
  currentQInvoices.forEach(inv => {
    const sumQItem = (item) => {
      const base = typeof getLineNetSubtotal === 'function'
        ? getLineNetSubtotal(item)
        : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
          ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
          : (parseFloat(item.precio) || 0));
      qRevenuesBase += base;
    };
    (inv.partidas || []).forEach(p => {
      if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
        p.subpartidas.forEach(sumQItem);
      } else {
        sumQItem(p);
      }
    });
  });

  const quarterStartDates = {
    1: new Date(`${selYear}-01-01T00:00:00`),
    2: new Date(`${selYear}-04-01T00:00:00`),
    3: new Date(`${selYear}-07-01T00:00:00`),
    4: new Date(`${selYear}-10-01T00:00:00`)
  };
  const quarterEndDates = {
    1: new Date(`${selYear}-03-31T23:59:59`),
    2: new Date(`${selYear}-06-30T23:59:59`),
    3: new Date(`${selYear}-09-30T23:59:59`),
    4: new Date(`${selYear}-12-31T23:59:59`)
  };
  const qStartDate = quarterStartDates[selQuarter] || new Date();
  const qEndDate = quarterEndDates[selQuarter] || new Date();

  let qExpensesBase = 0;
  let qSaludBase = 0;

  allGastos.forEach(g => {
    const parts = typeof parseGastoDate === 'function' ? parseGastoDate(g.fecha) : [];
    if (parts.length !== 3) return;
    const y = parseInt(parts[0]);
    const m = parseInt(parts[1]) - 1;
    const q = Math.floor(m / 3) + 1;

    const { multiplierIRPF } = getGastoTaxMultipliers(g);
    const rawCostForIrpf = getGastoRawCostForIrpf(g, prof);

    if (g.categoria === 'tributos') return;

    if (g.tipo === 'inversion') {
      const purchaseDate = new Date(g.fecha + 'T00:00:00');
      if (purchaseDate.getFullYear() <= selYear) {
        if (y < selYear || (y === selYear && q <= selQuarter)) {
          const pct = (g.amortPct || 10);
          let amortCalculated = 0;
          if (pct >= 100) {
            if (y === selYear && q === selQuarter) {
              amortCalculated = (rawCostForIrpf * multiplierIRPF);
            }
          } else {
            const startAmortDate = purchaseDate.getTime() < qStartDate.getTime() ? qStartDate : purchaseDate;
            const msDiff = qEndDate.getTime() - startAmortDate.getTime();
            let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
            if (daysActive < 0) daysActive = 0;
            if (daysActive > 92) daysActive = 92;
            
            const annualAmort = (rawCostForIrpf * multiplierIRPF) * (pct / 100);
            const dailyAmort = annualAmort / 365;
            amortCalculated = dailyAmort * daysActive;
          }
          qExpensesBase += amortCalculated;
        }
      }
    } else {
      if (y === selYear && q === selQuarter) {
        if (g.categoria === 'salud') {
          qSaludBase += (rawCostForIrpf * multiplierIRPF);
        } else {
          qExpensesBase += (rawCostForIrpf * multiplierIRPF);
        }
      }
    }
  });

  const maxSaludTrimestral = calculateHealthInsuranceCap(prof, targetYear).topeSalud / 4;
  let qDeductibleSalud = qSaludBase;
  if (qSaludBase > maxSaludTrimestral) {
    qDeductibleSalud = maxSaludTrimestral;
  }
  qExpensesBase += qDeductibleSalud;

  const qNetYield = qRevenuesBase - qExpensesBase;
  const redPct = (retaTipo === 'societario') ? 0.03 : 0.07;
  const qNetYieldFinal = qNetYield > 0 ? (qNetYield * (1 - redPct)) : 0;
  const monthlyAverageYield = qNetYieldFinal / 3;

  const tramo = calcularTramoRETA(monthlyAverageYield);
  const minQuota = Math.round((tramo.minBase * RETA_RATE + Number.EPSILON) * 100) / 100;
  const maxQuota = Math.round((tramo.maxBase * RETA_RATE + Number.EPSILON) * 100) / 100;

  return {
    year: selYear,
    quarter: selQuarter,
    revenues: qRevenuesBase,
    expenses: qExpensesBase,
    qNetYield,
    monthlyAverageYield,
    retaTipo,
    redPct: redPct * 100,
    tramo,
    minQuota,
    maxQuota,
    retaRate: RETA_RATE
  };
}

/**
 * Calcula el Balance de Situación en tiempo real (según Plan General Contable PYMES)
 * y evalúa los ratios de solvencia, liquidez y endeudamiento del negocio.
 * @param {Date|string} targetDate - Fecha de corte del balance (defecto: hoy)
 * @returns {Promise<Object>} Estructura contable normalizada con Activo, Pasivo, Patrimonio Neto y Ratios
 */
async function calculateBalanceDeSituacion(targetDate = new Date()) {
  const cutoffDate = (typeof targetDate === 'string') ? new Date(targetDate) : (targetDate || new Date());
  cutoffDate.setHours(23, 59, 59, 999);

  const docs = typeof getAllFromDB === 'function' ? (await getAllFromDB()) : [];
  const allGastos = typeof getAllGastosFromDB === 'function' ? (await getAllGastosFromDB()) : [];
  const activos = typeof getAllActivosFromDB === 'function' ? (await getAllActivosFromDB()) : [];
  const productos = typeof getAllProductosFromDB === 'function' ? (await getAllProductosFromDB()) : [];
  const prof = typeof getProfile === 'function' ? getProfile() : {};

  // =========================================================================
  // A. ACTIVO (ESTRUCTURA ECONÓMICA)
  // =========================================================================

  // 1. Inmovilizado Material e Intangible (Activo No Corriente)
  let inmovilizadoCoste = 0;
  let inmovilizadoAmortAcum = 0;
  const inmovilizadoDetalle = [];

  // 1.a. De la tabla de Activos Patrimoniales (inmuebles, vehículos, maquinaria, etc.)
  activos.forEach(a => {
    if (a.categoria === 'liquidez') return; // Liquidez va a Activo Corriente
    const origVal = parseFloat(a.valor) || 0;
    if (origVal <= 0) return;

    let amortAcum = 0;
    if (a.fecha) {
      const pDate = new Date(a.fecha);
      if (!isNaN(pDate.getTime()) && pDate.getTime() <= cutoffDate.getTime()) {
        const diffYears = Math.max(0, (cutoffDate.getTime() - pDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
        const rate = parseFloat(a.amort_anual || a.amortPct) || 0;
        amortAcum = Math.min(origVal, origVal * (rate / 100) * diffYears);
      }
    }
    amortAcum = Math.round((amortAcum + Number.EPSILON) * 100) / 100;
    const neto = Math.max(0, Math.round((origVal - amortAcum + Number.EPSILON) * 100) / 100);

    inmovilizadoCoste += origVal;
    inmovilizadoAmortAcum += amortAcum;
    inmovilizadoDetalle.push({
      nombre: a.nombre || 'Activo ' + (a.categoria || ''),
      categoria: a.categoria || 'material',
      coste: origVal,
      amortAcum,
      neto
    });
  });

  // 1.b. De los Gastos tipo Inversión (bienes amortizables registrados en gastos)
  allGastos.forEach(g => {
    if (!g || g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
    if (g.tipo !== 'inversion' && g.categoria !== 'inversion') return;
    const baseVal = parseFloat(g.base || g.total) || 0;
    if (baseVal <= 0) return;

    let gDate = new Date();
    if (g.fecha) {
      if (g.fecha.includes('-')) {
        const p = g.fecha.split('-');
        if (p.length === 3) gDate = new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2]));
      } else if (g.fecha.includes('/')) {
        const p = g.fecha.split('/');
        if (p.length === 3) gDate = new Date(parseInt(p[2]), parseInt(p[1]) - 1, parseInt(p[0]));
      }
    }
    if (gDate.getTime() > cutoffDate.getTime()) return;

    const diffYears = Math.max(0, (cutoffDate.getTime() - gDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
    const amortPct = parseFloat(g.amortPct) || 10;
    const amortAcum = Math.min(baseVal, Math.round((baseVal * (amortPct / 100) * diffYears + Number.EPSILON) * 100) / 100);
    const neto = Math.max(0, Math.round((baseVal - amortAcum + Number.EPSILON) * 100) / 100);

    inmovilizadoCoste += baseVal;
    inmovilizadoAmortAcum += amortAcum;
    inmovilizadoDetalle.push({
      nombre: g.concepto || 'Inversión en Inmovilizado',
      categoria: g.categoria || 'inversion',
      coste: baseVal,
      amortAcum,
      neto
    });
  });

  const activoNoCorriente = Math.max(0, Math.round((inmovilizadoCoste - inmovilizadoAmortAcum + Number.EPSILON) * 100) / 100);

  // 2. Activo Corriente (Circulante)
  // 2.a. Clientes / Deudores Comerciales (Facturas emitidas pendientes de cobro a la fecha)
  let deudoresClientes = 0;
  const facturasPendientes = [];
  docs.forEach(doc => {
    if (!doc || doc.type !== 'factura' || doc.isOmitted || doc.anulada) return;
    if (doc.status === 'pendiente') {
      const total = parseFloat(doc.total) || 0;
      const pending = Math.max(0, total - (parseFloat(doc.paidAmount) || 0));
      if (pending > 0) {
        deudoresClientes += pending;
        facturasPendientes.push(doc);
      }
    }
  });
  deudoresClientes = Math.round((deudoresClientes + Number.EPSILON) * 100) / 100;

  // 2.b. Existencias / Inventario (Stock valorado)
  let existenciasStock = 0;
  productos.forEach(p => {
    const stock = parseFloat(p.stock) || 0;
    const coste = parseFloat(p.precioCompra || p.coste || p.precio) || 0;
    if (stock > 0 && coste > 0) {
      existenciasStock += stock * coste;
    }
  });
  existenciasStock = Math.round((existenciasStock + Number.EPSILON) * 100) / 100;

  // 2.c. Tesorería y Liquidez (Bancos y Caja)
  let tesoreria = 0;
  const activosLiquidez = activos.filter(a => a.categoria === 'liquidez');
  if (activosLiquidez.length > 0) {
    activosLiquidez.forEach(a => {
      tesoreria += parseFloat(a.valor) || 0;
    });
  } else {
    // Cálculo por flujo de caja acumulado histórico (Ingresos cobrados - Gastos pagados)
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
      if (!g || g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
      const st = typeof getGastoStatus === 'function' ? getGastoStatus(g) : (g.status || 'pagado');
      if (st === 'pagado') {
        gastosPagados += parseFloat(g.total) || 0;
      }
    });
    tesoreria = Math.max(0, ingresosCobrados - gastosPagados);
  }
  tesoreria = Math.round((tesoreria + Number.EPSILON) * 100) / 100;

  const activoCorriente = Math.round((deudoresClientes + existenciasStock + tesoreria + Number.EPSILON) * 100) / 100;
  const totalActivo = Math.round((activoNoCorriente + activoCorriente + Number.EPSILON) * 100) / 100;

  // =========================================================================
  // B. PASIVO (DEUDAS Y OBLIGACIONES)
  // =========================================================================

  // 1. Pasivo No Corriente (Deudas a Largo Plazo > 1 año)
  let deudasLargoPlazo = 0;
  allGastos.forEach(g => {
    if (!g || g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
    const isFinan = g.plazoTipo === 'prestamo' || g.plazoTipo === 'leasing' || g.tipo === 'prestamo';
    const numCuotas = parseInt(g.plazosPendientes) || parseInt(g.plazoNum) || 0;
    if (g.plazoLargo || (isFinan && numCuotas > 12)) {
      const imp = parseFloat(g.capitalLargoPlazo || g.importePendiente || (g.isVirtualParent ? (g.total * (numCuotas - 12) / numCuotas) : 0) || 0);
      deudasLargoPlazo += imp;
    }
  });
  deudasLargoPlazo = Math.round((deudasLargoPlazo + Number.EPSILON) * 100) / 100;
  const pasivoNoCorriente = deudasLargoPlazo;

  // 2. Pasivo Corriente (Deudas a Corto Plazo ≤ 1 año)
  // 2.a. Proveedores / Acreedores Comerciales (Gastos pendientes de pago)
  let proveedoresCuentasPagar = 0;
  allGastos.forEach(g => {
    if (!g || g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
    const st = typeof getGastoStatus === 'function' ? getGastoStatus(g) : (g.status || 'pagado');
    if (st === 'pendiente') {
      proveedoresCuentasPagar += parseFloat(g.total) || 0;
    }
  });
  proveedoresCuentasPagar = Math.round((proveedoresCuentasPagar + Number.EPSILON) * 100) / 100;

  // 2.b. Deudas a Corto Plazo con Entidades de Crédito / Plazos ≤ 12 meses
  let deudasCortoPlazo = 0;
  allGastos.forEach(g => {
    if (!g || g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
    const isFinan = g.plazoTipo === 'prestamo' || g.plazoTipo === 'leasing' || g.tipo === 'prestamo';
    const numCuotas = parseInt(g.plazosPendientes) || parseInt(g.plazoNum) || 0;
    if (isFinan) {
      if (numCuotas <= 12) {
        deudasCortoPlazo += parseFloat(g.importePendiente || (g.isVirtualParent ? g.total : 0) || 0);
      } else {
        deudasCortoPlazo += parseFloat(g.isVirtualParent ? (g.total * 12 / numCuotas) : 0);
      }
    }
  });
  deudasCortoPlazo = Math.round((deudasCortoPlazo + Number.EPSILON) * 100) / 100;

  // 2.c. Administraciones Públicas Acreedoras (Impuestos devengados no liquidados del trimestre)
  let impuestosPendientes = 0;
  const currentYear = cutoffDate.getFullYear();
  const currentQuarter = Math.floor(cutoffDate.getMonth() / 3) + 1;
  try {
    if (typeof calculateTaxReserveSummary === 'function') {
      const reserve = calculateTaxReserveSummary(docs, allGastos, prof, currentYear, currentQuarter);
      if (reserve && reserve.totalExigible > 0) {
        impuestosPendientes = reserve.totalExigible;
      }
    } else {
      if (typeof calculateModelo303QuarterData === 'function') {
        const m303 = calculateModelo303QuarterData(docs, allGastos, prof, currentYear, currentQuarter);
        if (m303 && m303.c71 > 0) {
          impuestosPendientes += m303.c71;
        }
      }
      if (typeof calculateModelo130QuarterData === 'function') {
        const m130 = calculateModelo130QuarterData(docs, allGastos, prof, currentYear, currentQuarter);
        if (m130 && m130.c07 > 0) {
          impuestosPendientes += m130.c07;
        }
      }
    }
  } catch (e) {
    console.warn('Error computing tax liabilities for balance:', e);
  }
  impuestosPendientes = Math.round((impuestosPendientes + Number.EPSILON) * 100) / 100;

  const pasivoCorriente = Math.round((proveedoresCuentasPagar + deudasCortoPlazo + impuestosPendientes + Number.EPSILON) * 100) / 100;
  const totalPasivo = Math.round((pasivoNoCorriente + pasivoCorriente + Number.EPSILON) * 100) / 100;

  // =========================================================================
  // C. PATRIMONIO NETO (FONDOS PROPIOS Y VALOR DEL NEGOCIO)
  // =========================================================================
  const patrimonioNeto = Math.round((totalActivo - totalPasivo + Number.EPSILON) * 100) / 100;
  const totalPasivoYPatrimonioNeto = Math.round((totalPasivo + patrimonioNeto + Number.EPSILON) * 100) / 100;

  // =========================================================================
  // D. RATIOS FINANCIEROS Y DIAGNÓSTICO DE SALUD
  // =========================================================================

  // 1. Ratio de Solvencia / Liquidez Inmediata = Activo Corriente / Pasivo Corriente
  let ratioLiquidez = 0;
  let solvenciaStatus = 'optimo';
  let solvenciaLabel = 'Excelente (Capacidad holgada)';

  if (pasivoCorriente > 0) {
    ratioLiquidez = Number((activoCorriente / pasivoCorriente).toFixed(2));
    if (ratioLiquidez >= 1.5) {
      solvenciaStatus = 'optimo';
      solvenciaLabel = 'Excelente (Capacidad holgada de pago a corto plazo)';
    } else if (ratioLiquidez >= 1.0) {
      solvenciaStatus = 'equilibrado';
      solvenciaLabel = 'Equilibrado (Suficiente, vigilar cobros)';
    } else {
      solvenciaStatus = 'alerta';
      solvenciaLabel = 'Alerta de Liquidez (Posible tensión de caja)';
    }
  } else {
    ratioLiquidez = activoCorriente > 0 ? 99.9 : 1.0;
    solvenciaStatus = 'optimo';
    solvenciaLabel = 'Excelente (Sin deudas a corto plazo)';
  }

  // 2. Fondo de Maniobra (€) = Activo Corriente - Pasivo Corriente
  const fondoManiobra = Math.round((activoCorriente - pasivoCorriente + Number.EPSILON) * 100) / 100;

  // 3. Ratio de Endeudamiento (%) = (Total Pasivo / Total Activo) * 100
  const ratioEndeudamiento = totalActivo > 0 ? Number(((totalPasivo / totalActivo) * 100).toFixed(1)) : 0;

  return {
    fechaCorte: cutoffDate.toISOString().split('T')[0],
    activo: {
      noCorriente: {
        total: activoNoCorriente,
        inmovilizadoCoste,
        amortizacionAcumulada: inmovilizadoAmortAcum,
        detalle: inmovilizadoDetalle
      },
      corriente: {
        total: activoCorriente,
        deudoresClientes,
        existenciasStock,
        tesoreria
      },
      total: totalActivo
    },
    pasivo: {
      noCorriente: {
        total: pasivoNoCorriente,
        deudasLargoPlazo
      },
      corriente: {
        total: pasivoCorriente,
        proveedoresCuentasPagar,
        deudasCortoPlazo,
        impuestosPendientes
      },
      total: totalPasivo
    },
    patrimonioNeto: {
      total: patrimonioNeto,
      fondosPropios: patrimonioNeto
    },
    totalPasivoYPatrimonioNeto,
    isCuadrado: Math.abs(totalActivo - totalPasivoYPatrimonioNeto) < 0.01,
    ratios: {
      ratioLiquidez,
      solvenciaStatus,
      solvenciaLabel,
      fondoManiobra,
      ratioEndeudamiento,
      valorNetoNegocio: patrimonioNeto
    }
  };
}

// Expose globally
if (typeof window !== 'undefined') {
  window.renderFiscal = renderFiscalDetails;
  window.renderFiscalDetails = renderFiscalDetails;
  window.calcularTramoRETA = calcularTramoRETA;
  window.calculateEstimatedRetaProjection = calculateEstimatedRetaProjection;
  window.calculateModelo303QuarterData = calculateModelo303QuarterData;
  window.calculateHealthInsuranceCap = calculateHealthInsuranceCap;
  window.calculateModelo130QuarterData = calculateModelo130QuarterData;
  window.calculateModelo115QuarterData = calculateModelo115QuarterData;
  window.calculateModelo180AnnualData = calculateModelo180AnnualData;
  window.updateModelo180 = updateModelo180;
  window.exportModelo180CSV = exportModelo180CSV;
  window.recalcModelo115 = recalcModelo115;
  window.getMinoracionArt110 = getMinoracionArt110;
  window.calculateBalanceDeSituacion = calculateBalanceDeSituacion;
  window.RETA_TRAMOS = RETA_TRAMOS;
  window.AEAT_MODELS_GUIDE = AEAT_MODELS_GUIDE;
  window.cleanTaxValueForClipboard = cleanTaxValueForClipboard;
  window.copyTaxBoxValue = copyTaxBoxValue;
  window.toggleAeatStepCollapse = toggleAeatStepCollapse;
  window.switchModelSubView = switchModelSubView;
  window.markModelPresentedFromGuide = markModelPresentedFromGuide;
  window.renderAeatGuidePane = renderAeatGuidePane;
  window.refreshAeatGuideIfOpen = refreshAeatGuideIfOpen;
  // getM303..getM115Casillas, SPECIAL_TAX_PROCEDURES & renderSpecialTaxProcedures se exportan en fiscal_aeat_guides.js
  window.switchFiscalModelsSubTab = switchFiscalModelsSubTab;
  window.getTaxModelWindowStatus = getTaxModelWindowStatus;
  window.toggleTaxStatus = toggleTaxStatus;
  window.createTaxModelCard = createTaxModelCard;
  window.calculateModelo190AnnualData = calculateModelo190AnnualData;
  window.updateModelo190 = updateModelo190;
  window.updateModelo303 = updateModelo303;
  window.recalcModelo303 = recalcModelo303;
  window.editProveedorFromM190 = editProveedorFromM190;
  window.exportModelo190CSV = exportModelo190CSV;
  window.getEquivalentRecargoPct = getEquivalentRecargoPct;
  window.getGastoRawCostForIrpf = getGastoRawCostForIrpf;
}

