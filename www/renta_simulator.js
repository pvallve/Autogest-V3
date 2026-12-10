/**
 * AUTOGEST V2 - Personal Tax & Renta Simulator Engine (Modelo 100)
 * Simulador de IRPF, cálculo de escalas, mínimos familiares, deducciones y comparador Individual vs Conjunta (LIRPF).
 */

// =========================================================================
// SIMULADOR DECLARACIÓN DE LA RENTA (IRPF · MODELO 100) Y BENEFICIOS FISCALES
// =========================================================================

// Escala de IRPF combinada (estatal + autonómica media)
function calcularCuotaTarifaIRPF(base) {
  if (!base || base <= 0) return 0;
  const tramos = [
    { tope: 12450, tipo: 0.19 },
    { tope: 20200, tipo: 0.24 },
    { tope: 35200, tipo: 0.30 },
    { tope: 60000, tipo: 0.37 },
    { tope: 300000, tipo: 0.45 },
    { tope: Infinity, tipo: 0.47 }
  ];
  let cuota = 0;
  let baseRestante = base;
  let anterior = 0;
  for (let t of tramos) {
    if (baseRestante <= 0) break;
    const tramoBase = Math.min(baseRestante, t.tope - anterior);
    cuota += tramoBase * t.tipo;
    baseRestante -= tramoBase;
    anterior = t.tope;
  }
  return cuota;
}

// Reducción por rendimientos del trabajo (Art. 20 LIRPF)
function calcularReduccionRendimientoTrabajo(rendimientoNeto) {
  let reduccion = 0;
  if (rendimientoNeto <= 14047.5) {
    reduccion = Math.min(rendimientoNeto, 7302);
  } else if (rendimientoNeto < 19747.5) {
    reduccion = Math.max(0, 7302 - 0.275 * (rendimientoNeto - 14047.5));
  }
  return Math.round(reduccion * 100) / 100;
}

function calculateRentaSimulation() {
  const ingresos = parseFloat(document.getElementById('sim-renta-ingresos')?.value) || 0;
  const gastosDeducibles = parseFloat(document.getElementById('sim-renta-gastos-deducibles')?.value) || 0;
  const retenciones = parseFloat(document.getElementById('sim-renta-retenciones')?.value) || 0;
  const donaciones = parseFloat(document.getElementById('sim-renta-donaciones')?.value) || 0;
  const planPensionesInput = Math.max(0, parseFloat(document.getElementById('sim-renta-plan-pensiones')?.value) || 0);
  const edadSelect = document.getElementById('sim-renta-edad')?.value || '65';

  const prof = (typeof getProfile === 'function') ? getProfile() : {};
  const fam = prof.familia || {};
  const currentYear = new Date().getFullYear();

  // 1. Rendimiento y Base Liquidable Titular
  const entityType = prof.entityType || 'autonomo';
  const isTrabajoProfile = (entityType === 'personal' || entityType === 'jubilado');
  const rendimientoNeto = Math.max(0, ingresos - gastosDeducibles);
  // Art. 20 LIRPF solo aplica a rendimientos del trabajo/pensiones, nunca a actividades económicas
  const reduccionTrabajo = isTrabajoProfile ? calcularReduccionRendimientoTrabajo(rendimientoNeto) : 0;
  // Art. 52 LIRPF: Plan de Pensiones Individual (1.500 €) + Plan de Empleo Simplificado Autónomos PPES (+4.250 € = 5.750 €), máx. 30% rend. netos
  const maxPensionAbs = isTrabajoProfile ? 1500 : 5750;
  const maxPension30 = Math.round((rendimientoNeto * 0.30 + Number.EPSILON) * 100) / 100;
  const maxPensionEfectivo = Math.min(maxPensionAbs, maxPension30);
  const reduccionPensiones = Math.round((Math.min(planPensionesInput, maxPensionEfectivo) + Number.EPSILON) * 100) / 100;
  const baseLiquidable = Math.max(0, Math.round((rendimientoNeto - reduccionTrabajo - reduccionPensiones + Number.EPSILON) * 100) / 100);

  // 2. Mínimo del Titular (Art. 57 LIRPF)
  const titularAge = fam.anyoNacimientoTitular ? (currentYear - parseInt(fam.anyoNacimientoTitular, 10)) : (prof.entityType === 'jubilado' ? 66 : 0);
  let minimoTitular = 5550;
  if (titularAge >= 75 || edadSelect === '75') {
    minimoTitular = 8100;
  } else if (titularAge >= 65 || edadSelect === '65') {
    minimoTitular = 6700;
  }
  const discTitular = (fam.discapacidadContribuyente !== undefined && fam.discapacidadContribuyente !== null)
    ? parseInt(fam.discapacidadContribuyente, 10)
    : (prof.discapacidad ? 33 : 0);
  if (discTitular >= 65) {
    minimoTitular += 9000;
  } else if (discTitular >= 33) {
    minimoTitular += 3000;
  }

  // 3. Mínimo por Ascendientes (Art. 59 LIRPF)
  const numAsc65 = parseInt(fam.numAscendientes65, 10) || 0;
  const numAsc75 = parseInt(fam.numAscendientes75, 10) || 0;
  const minimoAscendientes = (numAsc65 * 1150) + (Math.min(numAsc65, numAsc75) * 1400);

  // 4. Mínimo por Descendientes (Art. 58 LIRPF)
  const estadoCivil = fam.estadoCivil || 'soltero';
  const hijos = Array.isArray(fam.hijos) ? [...fam.hijos] : [];
  hijos.sort((a, b) => (parseInt(a.anyoNacimiento, 10) || 0) - (parseInt(b.anyoNacimiento, 10) || 0));

  let minDescendientesTitular = 0;
  let minDescendientesConyuge = 0;
  let minDescendientesConjunta = 0;
  let eligibleIdx = 0;
  let hasMinorChildForConjunta = false;

  hijos.forEach((h) => {
    const anyoNac = parseInt(h.anyoNacimiento, 10);
    const childAge = !isNaN(anyoNac) ? (currentYear - anyoNac) : 0;
    const hasDisc = (h.discapacidad === true || Number(h.discapacidad) >= 33);

    // Art. 82.1.2ª LIRPF: Unidad familiar monoparental requiere hijos menores de 18 años (o patria potestad prorrogada)
    if (childAge < 18 || Boolean(h.patriaPotestadProrrogada)) {
      hasMinorChildForConjunta = true;
    }

    // Art. 58.1 LIRPF: Mínimo por descendientes aplica a menores de 25 años (o cualquier edad si discapacidad >= 33%)
    if (childAge >= 25 && !hasDisc) {
      return;
    }

    let baseHijo = 0;
    if (eligibleIdx === 0) baseHijo = 2400;
    else if (eligibleIdx === 1) baseHijo = 2700;
    else if (eligibleIdx === 2) baseHijo = 4000;
    else baseHijo = 4500;
    eligibleIdx++;

    if (childAge < 3) {
      baseHijo += 2800;
    }

    if (Number(h.discapacidad) >= 65) {
      baseHijo += 9000;
    } else if (hasDisc) {
      baseHijo += 3000;
    }

    const isShared = h.tipoCustodia === 'compartida';
    const coefTitular = isShared ? 0.5 : (estadoCivil === 'casado' ? 0.5 : 1.0);
    const coefConyuge = (estadoCivil === 'casado') ? 0.5 : 0;
    // Conjunta matrimonial: 100%; conjunta monoparental con custodia compartida: 50% (Art. 58.5 LIRPF)
    const coefConjunta = (estadoCivil === 'casado') ? 1.0 : (isShared ? 0.5 : 1.0);

    minDescendientesTitular += baseHijo * coefTitular;
    minDescendientesConyuge += baseHijo * coefConyuge;
    minDescendientesConjunta += baseHijo * coefConjunta;
  });

  const minimoPersonalYFamiliarTitular = minimoTitular + minDescendientesTitular + minimoAscendientes;

  // 5. Deducción por Maternidad y Guardería (Art. 81 LIRPF, STS 8/1/2024)
  const genero = prof.genero || 'no_especificado';
  const isMujer = (genero === 'mujer');
  const isPadreViudo = (genero === 'hombre' && estadoCivil === 'viudo');
  const isCustodiaExclusiva = (genero === 'hombre' && hijos.some(h => (currentYear - (parseInt(h.anyoNacimiento, 10) || currentYear) < 3) && h.tipoCustodia === 'total' && estadoCivil !== 'casado'));

  let sumaMaternidad = 0;
  let sumaGuarderia = 0;
  if (isMujer || isPadreViudo || isCustodiaExclusiva) {
    hijos.forEach(h => {
      const childAge = currentYear - (parseInt(h.anyoNacimiento, 10) || currentYear);
      if (childAge < 3) {
        sumaMaternidad += 1200;
        const gGastos = parseFloat(h.guarderiaGastos) || 0;
        sumaGuarderia += Math.min(1000, gGastos);
      }
    });
  }
  const retaCuota = parseFloat(prof.retaCuota) > 0 ? parseFloat(prof.retaCuota) : 298.61;
  const maxRetaCotizAnual = Math.round(retaCuota * 12 * 100) / 100;
  const dedMaternidadSinLimite = sumaMaternidad + sumaGuarderia;
  const dedMaternidadTotal = Math.min(maxRetaCotizAnual, dedMaternidadSinLimite);

  const liveCtx = (typeof window !== 'undefined' && window._rentaLiveContext) ? window._rentaLiveContext : null;
  const cuotaAhorroExtra = (liveCtx && typeof liveCtx.cryptoCuotaAhorro === 'number') ? liveCtx.cryptoCuotaAhorro : 0;

  // 6. Cuota Íntegra y Líquida Titular (incluyendo Base del Ahorro Cripto/Trading si está activa)
  const cuotaBaseTitular = calcularCuotaTarifaIRPF(baseLiquidable);
  const cuotaMinimoTitular = calcularCuotaTarifaIRPF(minimoPersonalYFamiliarTitular);
  const cuotaIntegraTitular = Math.max(0, Math.round((cuotaBaseTitular - cuotaMinimoTitular + cuotaAhorroExtra) * 100) / 100);

  // Deducción por donaciones (Ley 49/2002)
  let dedDonaciones = 0;
  if (donaciones > 0) {
    const parte1 = Math.min(donaciones, 250);
    const parte2 = Math.max(0, donaciones - 250);
    dedDonaciones = Math.round((parte1 * 0.80 + parte2 * 0.40) * 100) / 100;
  }

  // Cuota Líquida (>= 0) y Deducción Reembolsable por Maternidad/Guardería en Cuota Diferencial (Art. 81 LIRPF)
  const cuotaLiquidaTitular = Math.max(0, Math.round((cuotaIntegraTitular - dedDonaciones) * 100) / 100);
  const cuotaNetaTitular = Math.round((cuotaLiquidaTitular - dedMaternidadTotal) * 100) / 100;
  const resultado = Math.round((retenciones - cuotaNetaTitular) * 100) / 100;

  // 7. Opción Individual (Titular + Cónyuge)
  let cuotaLiquidaConyuge = 0;
  let costeTotalIndividual = cuotaNetaTitular;
  const conyugeIngresos = parseFloat(fam.conyugeIngresos) || 0;

  if (estadoCivil === 'casado') {
    const reduccionConyuge = calcularReduccionRendimientoTrabajo(conyugeIngresos);
    const baseLiqConyuge = Math.max(0, conyugeIngresos - reduccionConyuge);
    const minimoConyuge = 5550 + minDescendientesConyuge;
    const cBaseConyuge = calcularCuotaTarifaIRPF(baseLiqConyuge);
    const cMinConyuge = calcularCuotaTarifaIRPF(minimoConyuge);
    cuotaLiquidaConyuge = Math.max(0, Math.round((cBaseConyuge - cMinConyuge) * 100) / 100);
    costeTotalIndividual = Math.round((cuotaNetaTitular + cuotaLiquidaConyuge) * 100) / 100;
  }

  // 8. Opción Conjunta (Arts. 82 y 84 LIRPF)
  let tieneOpcionConjunta = false;
  let reduccionConjunta = 0;
  let baseLiqConjunta = 0;
  let costeTotalConjunta = costeTotalIndividual;

  const computeConjuntaNetCost = (baseLiq) => {
    const minimoConjunta = minimoTitular + minDescendientesConjunta + minimoAscendientes;
    const cBaseConj = calcularCuotaTarifaIRPF(baseLiq);
    const cMinConj = calcularCuotaTarifaIRPF(minimoConjunta);
    const cIntegraConj = Math.max(0, Math.round((cBaseConj - cMinConj + cuotaAhorroExtra) * 100) / 100);
    const cLiquidaConj = Math.max(0, Math.round((cIntegraConj - dedDonaciones) * 100) / 100);
    return Math.round((cLiquidaConj - dedMaternidadTotal) * 100) / 100;
  };

  if (estadoCivil === 'casado') {
    tieneOpcionConjunta = true;
    reduccionConjunta = 3400; // Art. 84.2.1º LIRPF
    const reduccionConyuge = calcularReduccionRendimientoTrabajo(conyugeIngresos);
    const baseLiqConyuge = Math.max(0, conyugeIngresos - reduccionConyuge);
    baseLiqConjunta = Math.max(0, (baseLiquidable + baseLiqConyuge) - reduccionConjunta);
    // En tributación conjunta matrimonial no se duplica el mínimo del contribuyente (Art. 84.2.4º)
    costeTotalConjunta = computeConjuntaNetCost(baseLiqConjunta);
  } else if (hasMinorChildForConjunta) {
    // Familia monoparental con hijos menores de 18 años (Arts. 82.1.2ª y 84.2.2º LIRPF)
    tieneOpcionConjunta = true;
    reduccionConjunta = 2150;
    baseLiqConjunta = Math.max(0, baseLiquidable - reduccionConjunta);
    costeTotalConjunta = computeConjuntaNetCost(baseLiqConjunta);
  }

  // 9. Comparación y Recomendación
  let mejorModalidad = 'INDIVIDUAL';
  let ahorro = 0;
  if (tieneOpcionConjunta) {
    if (costeTotalConjunta < costeTotalIndividual) {
      mejorModalidad = 'CONJUNTA';
      ahorro = Math.round((costeTotalIndividual - costeTotalConjunta) * 100) / 100;
    } else {
      mejorModalidad = 'INDIVIDUAL';
      ahorro = Math.round((costeTotalConjunta - costeTotalIndividual) * 100) / 100;
    }
  }

  // 10. Actualización del DOM
  const setEl = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };
  setEl('sim-renta-rneto', eur(rendimientoNeto) + ' €');
  setEl('sim-renta-reduccion', (reduccionTrabajo > 0 ? '-' : '') + eur(reduccionTrabajo) + ' €');
  setEl('sim-renta-red-pensiones', (reduccionPensiones > 0 ? '-' : '') + eur(reduccionPensiones) + ' €');
  const rowPensiones = document.getElementById('sim-renta-row-pensiones');
  if (rowPensiones) {
    rowPensiones.style.display = reduccionPensiones > 0 ? 'flex' : 'none';
  }
  const hintPensionEl = document.getElementById('sim-renta-pension-hint');
  if (hintPensionEl) {
    const capTxt = isTrabajoProfile
      ? `Tope legal Art. 52 LIRPF: 1.500 € (máx. 30% rend. netos → ${eur(maxPensionEfectivo)} €)`
      : `Tope autónomo (1.500 € indiv. + 4.250 € PPES = 5.750 € · máx. 30% rend. netos → ${eur(maxPensionEfectivo)} €)`;
    hintPensionEl.textContent = planPensionesInput > maxPensionEfectivo
      ? `${capTxt}. Aportación topada a ${eur(reduccionPensiones)} €.`
      : capTxt;
  }
  setEl('sim-renta-base-liq', eur(baseLiquidable) + ' €');
  setEl('sim-renta-minimo', eur(minimoPersonalYFamiliarTitular) + ' €');
  setEl('sim-renta-cuota-integra', eur(cuotaIntegraTitular) + ' €');
  setEl('sim-renta-ded-donaciones', (dedDonaciones > 0 ? '-' : '') + eur(dedDonaciones) + ' €');
  setEl('sim-renta-ded-maternidad', (dedMaternidadTotal > 0 ? '-' : '') + eur(dedMaternidadTotal) + ' €');
  setEl('sim-renta-cuota-liquida', eur(cuotaLiquidaTitular) + ' €');
  setEl('sim-renta-retenciones-val', eur(retenciones) + ' €');

  const rowMaternidad = document.getElementById('sim-renta-row-maternidad');
  if (rowMaternidad) {
    rowMaternidad.style.display = dedMaternidadTotal > 0 ? 'flex' : 'none';
  }

  // Badge de Resultado Titular
  const badgeBox = document.getElementById('sim-renta-result-badge');
  const typeEl = document.getElementById('sim-renta-result-type');
  const valEl = document.getElementById('sim-renta-result-val');
  const descEl = document.getElementById('sim-renta-result-desc');

  if (resultado >= 0) {
    if (badgeBox) {
      badgeBox.style.background = 'rgba(16,185,129,0.12)';
      badgeBox.style.borderColor = 'rgba(16,185,129,0.3)';
    }
    if (typeEl) {
      typeEl.textContent = 'A DEVOLVER POR HACIENDA';
      typeEl.style.color = 'var(--success)';
    }
    if (valEl) {
      valEl.textContent = '+' + eur(resultado) + ' €';
      valEl.style.color = 'var(--success)';
    }
    if (descEl) {
      descEl.textContent = 'Tus retenciones superan la cuota calculada. Hacienda te devolverá la diferencia.';
    }
  } else {
    const pagar = Math.abs(resultado);
    if (badgeBox) {
      badgeBox.style.background = 'rgba(239,68,68,0.12)';
      badgeBox.style.borderColor = 'rgba(239,68,68,0.3)';
    }
    if (typeEl) {
      typeEl.textContent = 'A INGRESAR (A PAGAR)';
      typeEl.style.color = 'var(--danger)';
    }
    if (valEl) {
      valEl.textContent = '-' + eur(pagar) + ' €';
      valEl.style.color = 'var(--danger)';
    }
    if (descEl) {
      descEl.textContent = `Cuota diferencial a ingresar en la declaración. Te recomendamos reservar ${eur(pagar)} € en tu hucha.`;
    }
  }

  // Tarjeta Comparador
  const modEl = document.getElementById('sim-renta-rec-modalidad');
  if (modEl) {
    modEl.textContent = mejorModalidad;
    modEl.style.color = (mejorModalidad === 'CONJUNTA') ? 'var(--primary)' : 'var(--success)';
  }
  setEl('sim-renta-ahorro-val', eur(ahorro) + ' €');
  setEl('sim-renta-indiv-titular', eur(cuotaNetaTitular) + ' €');
  setEl('sim-renta-indiv-conyuge', estadoCivil === 'casado' ? eur(cuotaLiquidaConyuge) + ' €' : '0,00 € (Sin cónyuge)');
  setEl('sim-renta-indiv-total', eur(costeTotalIndividual) + ' €');
  setEl('sim-renta-conj-reduccion', tieneOpcionConjunta ? '-' + eur(reduccionConjunta) + ' €' : '0,00 €');
  setEl('sim-renta-conj-total', tieneOpcionConjunta ? eur(costeTotalConjunta) + ' €' : 'No aplicable');

  const indivBadge = document.getElementById('sim-renta-indiv-badge');
  const conjBadge = document.getElementById('sim-renta-conj-badge');
  if (indivBadge) {
    indivBadge.textContent = (mejorModalidad === 'INDIVIDUAL') ? 'Óptima' : 'Alternativa';
    indivBadge.style.background = (mejorModalidad === 'INDIVIDUAL') ? 'rgba(16,185,129,0.15)' : 'rgba(100,116,139,0.15)';
    indivBadge.style.color = (mejorModalidad === 'INDIVIDUAL') ? 'var(--success)' : 'var(--text-dim)';
  }
  if (conjBadge) {
    if (!tieneOpcionConjunta) {
      conjBadge.textContent = 'No aplicable';
      conjBadge.style.background = 'rgba(100,116,139,0.1)';
      conjBadge.style.color = 'var(--text-dim)';
    } else {
      conjBadge.textContent = (mejorModalidad === 'CONJUNTA') ? 'Óptima' : 'Alternativa';
      conjBadge.style.background = (mejorModalidad === 'CONJUNTA') ? 'rgba(16,185,129,0.15)' : 'rgba(100,116,139,0.15)';
      conjBadge.style.color = (mejorModalidad === 'CONJUNTA') ? 'var(--success)' : 'var(--text-dim)';
    }
  }

  return {
    rendimientoNeto,
    reduccionTrabajo,
    baseLiquidable,
    minimoPersonalYFamiliar: minimoPersonalYFamiliarTitular,
    minimoTitular,
    minDescendientesTitular,
    minimoAscendientes,
    dedMaternidadTotal,
    cuotaIntegra: cuotaIntegraTitular,
    cuotaLiquida: cuotaLiquidaTitular,
    cuotaNeta: cuotaNetaTitular,
    minDescendientesConjunta,
    resultado,
    individual: {
      cuotaTitular: cuotaLiquidaTitular,
      cuotaConyuge: cuotaLiquidaConyuge,
      costeTotal: costeTotalIndividual
    },
    conjunta: {
      aplica: tieneOpcionConjunta,
      reduccion: reduccionConjunta,
      baseLiquidable: baseLiqConjunta,
      costeTotal: costeTotalConjunta
    },
    comparativa: {
      mejorModalidad,
      ahorro
    }
  };
}

async function loadLiveFinancialDataToRenta() {
  const rawDocs = (typeof getAllFromDB === 'function') ? await getAllFromDB() : [];
  const rawGastos = (typeof getAllGastosFromDB === 'function') ? await getAllGastosFromDB() : [];
  const docs = (rawDocs || []).filter(d => !d.anulada && !d.isOmitted);
  const allGastos = (rawGastos || []).filter(g => !g.anulado);
  const curYear = new Date().getFullYear();
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const entityType = prof.entityType || 'autonomo';
  const scType = prof.specialCollective || 'ninguno';
  const iaeRaw = String(prof.iaeCode || '');

  const getRecordYear = (fechaStr) => {
    if (!fechaStr) return null;
    if (typeof parseDateToObj === 'function') {
      const d = parseDateToObj(fechaStr);
      if (d && !isNaN(d.getTime())) return d.getFullYear();
    }
    if (typeof parseInvoiceDate === 'function') {
      const p = parseInvoiceDate(fechaStr);
      if (p.length === 3) return parseInt(p[2], 10);
    }
    const iso = /^(\d{4})[-/]/.exec(String(fechaStr).trim());
    return iso ? parseInt(iso[1], 10) : null;
  };

  let totalIngresos = 0;
  let totalGastosDeducibles = 0;
  let totalRetenciones = 0;
  let pagosFraccionados = 0;
  let totalDonaciones = 0;

  allGastos.forEach(g => {
    if (getRecordYear(g.fecha) === curYear) {
      if (g.categoria === 'ocio_donaciones' || (g.concepto && g.concepto.toLowerCase().includes('donaci'))) {
        totalDonaciones += (parseFloat(g.total) || 0);
      }
    }
  });

  // Base del Ahorro (Cripto FIFO) y Base General (Airdrops + Póker)
  let cryptoGain = 0;
  let cryptoCuotaAhorro = 0;
  let airdropYield = 0;
  let pokerGain = 0;
  try {
    const suf = (typeof getActiveProfileId === 'function' ? getActiveProfileId() : null) || 'legacy';
    const readScoped = (base) => {
      if (typeof readScopedFiscalValue === 'function') {
        const v = readScopedFiscalValue(base);
        if (v !== null && v !== undefined) return v;
      }
      return localStorage.getItem(`${base}_${suf}`) || (suf === 'legacy' ? localStorage.getItem(`${base}_default`) : null);
    };
    const tradesRaw = readScoped('autogest_crypto_trades');
    const trades = tradesRaw ? JSON.parse(tradesRaw) : [];
    if (Array.isArray(trades) && trades.length > 0 && typeof calculateCryptoFifoTax === 'function') {
      const fifoRes = calculateCryptoFifoTax(trades, curYear);
      cryptoGain = fifoRes.netCapitalGain || 0;
      cryptoCuotaAhorro = fifoRes.cuotaAhorro || 0;
      airdropYield = fifoRes.airdropYieldEur || 0;
    }
    const pokerRaw = readScoped(`autogest_poker_sim_${curYear}`) || readScoped('autogest_poker_sim');
    const pokerObj = pokerRaw ? JSON.parse(pokerRaw) : null;
    if (pokerObj && (pokerObj.premios > 0 || pokerObj.jugado > 0) && typeof calculatePokerTax === 'function') {
      const pokerRes = calculatePokerTax(pokerObj);
      pokerGain = pokerRes.baseImponibleGeneral || 0;
    }
  } catch (_) {}

  const extrasBaseGeneral = Math.round(((airdropYield + pokerGain) + Number.EPSILON) * 100) / 100;

  const isStatusPresentado = (modelId, q) => {
    if (typeof readTaxStatusStorageItem === 'function') {
      return readTaxStatusStorageItem(curYear, q, modelId) === 'presentado';
    }
    try {
      return localStorage.getItem(`autogest_tax_status_${curYear}_${q}_${modelId}`) === 'presentado';
    } catch (_) {
      return false;
    }
  };

  if (entityType === 'sociedad') {
    // En SL la facturación pertenece al Impuesto sobre Sociedades (M200); Renta solo recoge retribución/cripto/póker personales
    totalIngresos = extrasBaseGeneral;
    totalGastosDeducibles = 0;
    totalRetenciones = 0;
  } else if (entityType === 'comunidad_bienes') {
    const m184 = (typeof calculateModelo184Data === 'function')
      ? calculateModelo184Data(curYear, { profile: prof, invoices: docs, gastos: allGastos })
      : null;
    if (m184) {
      let pct = parseFloat(prof.cbSharePct) || 100;
      if (Array.isArray(m184.comuneros) && m184.comuneros.length > 0) {
        const myNif = String(prof.emisorNif || '').trim().toUpperCase();
        const match = myNif ? m184.comuneros.find(c => String(c.nif || '').trim().toUpperCase() === myNif) : null;
        pct = parseFloat((match || m184.comuneros[0]).pct) || pct;
      }
      const share = Math.max(0, Math.min(100, pct)) / 100;
      totalIngresos = (m184.ingresosComputables || 0) * share + extrasBaseGeneral;
      totalGastosDeducibles = (m184.gastosDeduciblesTotal || 0) * share;
      totalRetenciones = (m184.retencionesSoportadas || 0) * share;
    }
    if (typeof calculateModelo130QuarterData === 'function') {
      for (let q = 1; q <= 4; q++) {
        if (isStatusPresentado('m130', q)) {
          const d130q = calculateModelo130QuarterData(docs, allGastos, prof, curYear, q);
          if (d130q && d130q.c07 > 0) pagosFraccionados += d130q.c07;
        }
      }
    }
  } else if (entityType !== 'personal' && entityType !== 'jubilado' && (prof.irpfRegime === 'modulos' || prof.irpfRegime === 'objetiva')) {
    // Estimación Objetiva (M131): rendimiento neto por módulos o agrario
    const isAgricola = scType === 'reagp' || /^(0|061|091)/.test(iaeRaw) || prof.modulosTipo === 'agricola';
    if (isAgricola) {
      docs.forEach(doc => {
        if (doc.type === 'factura' && !doc.anulada && getRecordYear(doc.fecha) === curYear) {
          const base = typeof doc.bruto === 'number' ? doc.bruto : ((doc.total || 0) - (doc.ivaAmt || 0));
          totalIngresos += base + (parseFloat(doc.reagpCompensacionAmt) || 0);
          totalRetenciones += (parseFloat(doc.irpfAmt) || 0);
        }
      });
      const ratioAgr = parseFloat(prof.modulosIndiceAgrario) || 0.26;
      totalGastosDeducibles = Math.max(0, Math.round((totalIngresos * (1 - ratioAgr) + Number.EPSILON) * 100) / 100);
    } else {
      const rendModulos = parseFloat(prof.modulosRendimientoAnual) || 0;
      totalIngresos = rendModulos;
      totalGastosDeducibles = 0;
      docs.forEach(doc => {
        if (doc.type === 'factura' && !doc.anulada && getRecordYear(doc.fecha) === curYear) {
          totalRetenciones += (parseFloat(doc.irpfAmt) || 0);
        }
      });
    }
    totalIngresos += extrasBaseGeneral;
    if (typeof calculateModelo131QuarterData === 'function') {
      for (let q = 1; q <= 4; q++) {
        if (isStatusPresentado('m131', q)) {
          const d131q = calculateModelo131QuarterData(docs, prof, curYear, q);
          if (d131q && d131q.resultado > 0) pagosFraccionados += d131q.resultado;
        }
      }
    }
  } else if (entityType === 'personal' || entityType === 'jubilado') {
    docs.forEach(doc => {
      if (doc.type === 'factura' && !doc.anulada && getRecordYear(doc.fecha) === curYear) {
        const baseImponible = typeof doc.bruto === 'number' ? doc.bruto : ((doc.total || 0) - (doc.ivaAmt || 0));
        totalIngresos += baseImponible;
        totalRetenciones += (parseFloat(doc.irpfAmt) || 0);
      }
    });
    totalIngresos += extrasBaseGeneral;
  } else {
    // Estimación Directa (Simplificada/Normal, REAGP, RE, Artistas Ley 7/2024)
    if (typeof calculateModelo130QuarterData === 'function') {
      const ytd = calculateModelo130QuarterData(docs, allGastos, prof, curYear, 4);
      totalIngresos = (ytd && ytd.c01) || 0;
      totalGastosDeducibles = (ytd && ytd.c02) || 0;
      totalRetenciones = (ytd && ytd.c05) || 0;
      for (let q = 1; q <= 4; q++) {
        if (isStatusPresentado('m130', q)) {
          const d130q = calculateModelo130QuarterData(docs, allGastos, prof, curYear, q);
          if (d130q && d130q.c07 > 0) pagosFraccionados += d130q.c07;
        }
      }
    } else {
      docs.forEach(doc => {
        if (doc.type === 'factura' && getRecordYear(doc.fecha) === curYear) {
          const baseImponible = typeof doc.bruto === 'number' ? doc.bruto : ((doc.total || 0) - (doc.ivaAmt || 0));
          totalIngresos += baseImponible + (parseFloat(doc.reagpCompensacionAmt) || 0);
          totalRetenciones += (parseFloat(doc.irpfAmt) || 0);
        }
      });
    }

    if ((scType === 'artistas' || /^(01[1-9]|02[1-9]|03[1-9]|861)/.test(iaeRaw)) && typeof calculateArtistasStatus === 'function') {
      let artSim = {};
      try {
        const suf = (typeof getActiveProfileId === 'function' ? getActiveProfileId() : null) || 'legacy';
        const rawArt = (typeof readScopedFiscalValue === 'function' ? readScopedFiscalValue('autogest_artistas_sim') : null)
          || localStorage.getItem(`autogest_artistas_sim_${suf}`)
          || (suf === 'legacy' ? localStorage.getItem('autogest_artistas_sim_default') : null);
        if (rawArt) artSim = JSON.parse(rawArt) || {};
      } catch (_) {}
      const art = calculateArtistasStatus(docs, allGastos, prof, curYear, artSim);
      const artRed = art ? (art.totalReduction30 || art.ley7Reduction30 || 0) : 0;
      if (artRed > 0) {
        totalIngresos = Math.max(0, totalIngresos - artRed);
      }
    }

    totalIngresos += extrasBaseGeneral;
  }

  const totalPagosYRetenciones = Math.round(((totalRetenciones + pagosFraccionados) + Number.EPSILON) * 100) / 100;
  const isDomestic = entityType === 'personal' || entityType === 'jubilado';

  const ingEl = document.getElementById('sim-renta-ingresos');
  const gasEl = document.getElementById('sim-renta-gastos-deducibles');
  const retEl = document.getElementById('sim-renta-retenciones');
  const donEl = document.getElementById('sim-renta-donaciones');

  if (ingEl && (!isDomestic || totalIngresos > 0)) {
    ingEl.value = Math.round(totalIngresos);
  }
  if (gasEl && (!isDomestic || totalGastosDeducibles > 0)) {
    gasEl.value = Math.round(totalGastosDeducibles);
  }
  if (retEl && (!isDomestic || totalPagosYRetenciones > 0)) {
    retEl.value = Math.round(totalPagosYRetenciones);
  }
  if (donEl && (totalDonaciones > 0 || entityType === 'sociedad')) {
    donEl.value = Math.round(totalDonaciones);
  }

  if (typeof window !== 'undefined') {
    window._rentaLiveContext = {
      year: curYear,
      entityType,
      cryptoGain,
      cryptoCuotaAhorro,
      airdropYield,
      pokerGain,
      pagosFraccionados
    };
  }

  const edadSel = document.getElementById('sim-renta-edad');
  if (edadSel) {
    edadSel.value = (prof.entityType === 'jubilado') ? '65' : 'menor65';
  }

  calculateRentaSimulation();
}

async function exportRentaSimulacionPDF() {
  let MyjsPDF = window.jsPDF;
  if (!MyjsPDF && window.jspdf) MyjsPDF = window.jspdf.jsPDF;
  if (!MyjsPDF) {
    alert("Error: Librería jsPDF no disponible en el sistema.");
    return;
  }

  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const currentYear = new Date().getFullYear();
  const nombre = prof.emisorName || prof.titularName || 'Contribuyente';
  const nif = prof.emisorNif || prof.titularDni || 'No especificado';
  const cleanNif = nif.replace(/[^a-z0-9]+/gi, '').toUpperCase();

  const ingresos = document.getElementById('sim-renta-ingresos')?.value || '24000';
  const gastosDed = document.getElementById('sim-renta-gastos-deducibles')?.value || '2000';
  const retencionesInput = document.getElementById('sim-renta-retenciones')?.value || '2800';
  const edad = document.getElementById('sim-renta-edad')?.value || '65';

  const rNeto = document.getElementById('sim-renta-rneto')?.textContent || '0,00 €';
  const reduccion = document.getElementById('sim-renta-reduccion')?.textContent || '0,00 €';
  const redPensiones = document.getElementById('sim-renta-red-pensiones')?.textContent || '-0,00 €';
  const rowPensionesVisible = document.getElementById('sim-renta-row-pensiones')?.style.display !== 'none';
  const baseLiq = document.getElementById('sim-renta-base-liq')?.textContent || '0,00 €';
  const minimo = document.getElementById('sim-renta-minimo')?.textContent || '0,00 €';
  const cIntegra = document.getElementById('sim-renta-cuota-integra')?.textContent || '0,00 €';
  const dedDonaciones = document.getElementById('sim-renta-ded-donaciones')?.textContent || '0,00 €';
  const dedMaternidad = document.getElementById('sim-renta-ded-maternidad')?.textContent || '-0,00 €';
  const rowMaternidadVisible = document.getElementById('sim-renta-row-maternidad')?.style.display !== 'none';
  const cLiquida = document.getElementById('sim-renta-cuota-liquida')?.textContent || '0,00 €';
  const retencionesVal = document.getElementById('sim-renta-retenciones-val')?.textContent || '0,00 €';
  const resultado = document.getElementById('sim-renta-result-val')?.textContent || '0,00 €';
  const tipo = document.getElementById('sim-renta-result-type')?.textContent || 'RESULTADO ESTIMADO';

  const doc = new MyjsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pw = doc.internal.pageSize.getWidth();
  let y = 18;

  // Encabezado corporativo AUTOGEST (Borrador Auxiliar - Sin vinculación oficial AEAT)
  doc.setFillColor(54, 122, 161); // Azul corporativo AUTOGEST #367aa1
  doc.rect(14, y, pw - 28, 22, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('AUTOGEST · HOJA AUXILIAR DE RENTA (MODELO 100)', 18, y + 9);
  doc.setFontSize(8.5);
  doc.setFont(undefined, 'normal');
  doc.text(`Simulación y Guía de Traslado a Renta Web · Ejercicio Fiscal ${currentYear}`, 18, y + 16);

  y += 28;

  // Recuadro de Contribuyente
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, pw - 28, 22, 2, 2, 'FD');

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(8.5);
  doc.setFont(undefined, 'bold');
  doc.text('DATOS FISCALES DEL CONTRIBUYENTE:', 18, y + 6);
  doc.setFont(undefined, 'normal');
  doc.text(`Nombre / Titular: ${nombre}`, 18, y + 12);
  doc.text(`NIF / NIE: ${nif}`, 18, y + 17);
  doc.text(`Ejercicio Fiscal: ${currentYear}`, pw / 2 + 10, y + 12);
  doc.text(`Situación: ${edad === '65' ? 'Mayor de 65 años (Jubilado)' : (edad === '75' ? 'Mayor de 75 años' : 'Régimen General')}`, pw / 2 + 10, y + 17);

  y += 28;

  // Tabla de Casillas Oficiales
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pw - 28, 8, 'F');
  doc.setFont(undefined, 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('CASILLA / CONCEPTO FISCAL LIRPF', 18, y + 5.5);
  doc.text('IMPORTE CALCULADO', pw - 48, y + 5.5);

  y += 10;

  const filas = [
    { c: '[0003] Rendimientos Íntegros del Trabajo y Pensiones (Art. 17 LIRPF)', val: `${eur(parseFloat(ingresos) || 0)} €`, bold: false },
    { c: '[0019] Gastos Fiscalmente Deducibles (Seguridad Social, colegios obligatorios)', val: `-${eur(parseFloat(gastosDed) || 0)} €`, bold: false },
    { c: '[0022] Rendimiento Neto Previo del Trabajo', val: rNeto, bold: true },
    { c: '[0024] Reducción por Obtención de Rendimientos del Trabajo (Art. 20 LIRPF)', val: reduccion, bold: false },
    ...(rowPensionesVisible ? [{ c: '[0465] Reducción Plan de Pensiones / PPES Autónomos (Art. 52 LIRPF)', val: redPensiones, bold: false }] : []),
    { c: '[0435] Base Liquidable General Sometida a Gravamen', val: baseLiq, bold: true },
    { c: '[0511] Mínimo Personal y Familiar Exento de Gravamen', val: minimo, bold: false },
    { c: '[0545] Cuota Íntegra Estatal y Autonómica (Escala Progresiva)', val: cIntegra, bold: false },
    { c: '[0553] Deducción por Donaciones a Entidades sin Ánimo de Lucro (Ley 49/2002)', val: dedDonaciones, bold: false },
    { c: '[0570] Cuota Líquida Total de la Autoliquidación', val: cLiquida, bold: true },
    ...(rowMaternidadVisible ? [{ c: '[0611] Deducción Maternidad y Guardería (Art. 81 LIRPF · Reembolsable)', val: dedMaternidad, bold: false }] : []),
    { c: '[0595] Retenciones Soportadas y Pagos a Cuenta en el Ejercicio', val: retencionesVal, bold: false }
  ];

  filas.forEach((f, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y - 4, pw - 28, 7.5, 'F');
    }
    doc.setTextColor(f.bold ? 15 : 71, f.bold ? 23 : 85, f.bold ? 42 : 105);
    if (f.bold) doc.setFont(undefined, 'bold');
    else doc.setFont(undefined, 'normal');
    doc.text(f.c, 18, y + 1);
    doc.text(f.val, pw - 48, y + 1);
    y += 7.5;
  });

  y += 5;

  // Cuadro de Resultado
  const isDevolucion = tipo.toLowerCase().includes('devolver');
  doc.setFillColor(isDevolucion ? 236 : 254, isDevolucion ? 253 : 242, isDevolucion ? 245 : 242);
  doc.setDrawColor(isDevolucion ? 16 : 239, isDevolucion ? 185 : 68, isDevolucion ? 129 : 68);
  doc.roundedRect(14, y, pw - 28, 22, 2, 2, 'FD');

  doc.setTextColor(isDevolucion ? 5 : 185, isDevolucion ? 150 : 28, isDevolucion ? 105 : 28);
  doc.setFont(undefined, 'bold');
  doc.setFontSize(9.5);
  doc.text(`[0610] RESULTADO FINAL DE LA AUTOLIQUIDACIÓN: ${tipo}`, 18, y + 7.5);
  doc.setFontSize(15);
  doc.text(resultado, 18, y + 16.5);

  y += 28;

  // Nota de rigor legal
  doc.setFont(undefined, 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  const legalText = 'Nota Informativa: Este borrador ha sido generado por AUTOGEST conforme a la Ley del IRPF (LIRPF). ' +
    'Los conceptos y números de casillas están diseñados para facilitar la verificación y traslado directo al portal Renta Web de la Agencia Estatal de Administración Tributaria (AEAT). ' +
    'No constituye un justificante de presentación telemática oficial hasta su validación en la sede electrónica de la AEAT.';
  const splitLegal = doc.splitTextToSize(legalText, pw - 28);
  doc.text(splitLegal, 14, y);

  const filename = `Borrador_Renta_Web_M100_${currentYear}_${cleanNif || 'CONTRIBUYENTE'}.pdf`;
  const pdfBlob = doc.output('blob');
  const file = new File([pdfBlob], filename, { type: "application/pdf" });

  let shared = false;
  try {
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: `Borrador Auxiliar Renta M-100 ${currentYear}`,
        text: `Borrador auxiliar de traslado a Renta Web generado por AUTOGEST`
      });
      shared = true;
    }
  } catch (e) {}

  if (!shared) {
    if (typeof downloadBlob === 'function') {
      downloadBlob(pdfBlob, filename);
    } else {
      doc.save(filename);
    }
  }

  if (typeof showToast === 'function') {
    showToast(`Borrador PDF generado con éxito: ${filename}`);
  }
}

function updateDomesticBeneficiosPanel(entityType, isDomestic, isJubilado) {
  const panel = document.getElementById('domestic-beneficios-panel');
  if (!panel) return;

  if (!isDomestic) {
    panel.style.display = 'none';
    panel.innerHTML = '';
    return;
  }

  panel.style.display = 'block';

  if (isJubilado) {
    panel.innerHTML = `
      <div class="card ag-card ag-card--accent-success" style="margin-bottom:14px;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:12px;">
          <svg class="ag-icon ag-icon-lg" style="color:#10b981;"><use href="#ag-icon-sparkles"/></svg>
          <div>
            <h3 style="margin:0; font-size:14px; font-weight:800; color:var(--text-main); display:flex; align-items:center; gap:6px;">
              <span>Panel de Beneficios Fiscales (Mayores de 65 Años y Jubilados)</span>
              <a class="help-trigger" onclick="showHelp('beneficios-fiscales-mayores-65'); event.stopPropagation();" title="Ver guía de beneficios para jubilados">?</a>
            </h3>
            <span style="font-size:11px; color:var(--text-dim);">Ventajas tributarias vigentes en la Ley del IRPF (LIRPF) y normativa de la AEAT.</span>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:10px;">
          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:#10b981; font-size:12px;">🌟 Mínimo Incrementado</span>
              <a class="help-trigger" onclick="showHelp('sim-renta-edad'); event.stopPropagation();" title="Ver mínimo personal por edad">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              Para mayores de 65 años asciende a <strong>6.700 €</strong> (frente a 5.550 € general). A partir de 75 años se eleva a <strong>8.100 €</strong> libres de tributación.
            </p>
          </div>

          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:#10b981; font-size:12px;">🏠 Exención Vivienda Habitual</span>
              <a class="help-trigger" onclick="showHelp('exencion-vivienda-65'); event.stopPropagation();" title="Ver exención vivienda mayores 65 (Art. 38.3 LIRPF)">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              <strong>Art. 38.3 LIRPF:</strong> Los mayores de 65 años están 100% exentos de tributar por la plusvalía de su vivienda habitual, <strong>sin obligación de reinversión</strong>.
            </p>
          </div>

          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:#10b981; font-size:12px;">🏢 Capital Inmobiliario (Alquileres)</span>
              <a class="help-trigger" onclick="showHelp('capital-inmobiliario'); event.stopPropagation();" title="Ver deducciones en alquileres e inmuebles">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              Deduce IBI, comunidad, seguros de hogar/impago, reparaciones y <strong>amortización del 3%</strong> del valor de construcción del inmueble arrendado.
            </p>
          </div>

          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:#10b981; font-size:12px;">💼 Renta Vitalicia Asegurada</span>
              <a class="help-trigger" onclick="showHelp('beneficio-renta-vitalicia'); event.stopPropagation();" title="Ver exención por renta vitalicia">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              La venta de segundas residencias, acciones o fondos queda exenta hasta <strong>240.000 €</strong> si se constituye en renta vitalicia en menos de 6 meses.
            </p>
          </div>

          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:#10b981; font-size:12px;">🎁 Donaciones y Mecenazgo</span>
              <a class="help-trigger" onclick="showHelp('donaciones-deducciones'); event.stopPropagation();" title="Ver deducción por donaciones (Ley 49/2002)">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              Deducción directa en cuota del <strong>80% sobre los primeros 250 €</strong> donados a entidades benéficas (Ley 49/2002), y 40%-45% para el resto.
            </p>
          </div>
        </div>
      </div>
    `;
  } else {
    panel.innerHTML = `
      <div class="card ag-card ag-card--accent" style="margin-bottom:14px;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:12px;">
          <svg class="ag-icon ag-icon-lg ag-icon-primary"><use href="#ag-icon-sparkles"/></svg>
          <div>
            <h3 style="margin:0; font-size:14px; font-weight:800; color:var(--text-main); display:flex; align-items:center; gap:6px;">
              <span>Panel de Beneficios Fiscales del Hogar y Familia</span>
              <a class="help-trigger" onclick="showHelp('perfil-personal-info'); event.stopPropagation();" title="Ver guía de finanzas del hogar">?</a>
            </h3>
            <span style="font-size:11px; color:var(--text-dim);">Deducciones y desgravaciones para optimizar el ahorro en tu declaración anual.</span>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:10px;">
          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:var(--primary); font-size:12px;">🏠 Vivienda y Alquiler</span>
              <a class="help-trigger" onclick="showHelp('beneficio-vivienda-alquiler'); event.stopPropagation();" title="Ver deducción vivienda y alquiler">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              Deducción por adquisición de vivienda habitual (hipotecas pre-2013) y deducciones autonómicas vigentes por alquiler de vivienda.
            </p>
          </div>

          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:var(--primary); font-size:12px;">🏢 Capital Inmobiliario (Alquileres)</span>
              <a class="help-trigger" onclick="showHelp('capital-inmobiliario'); event.stopPropagation();" title="Ver deducciones en alquileres e inmuebles">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              Deduce IBI, comunidad, seguros de hogar/impago, reparaciones y <strong>amortización del 3%</strong> del valor de construcción del inmueble arrendado.
            </p>
          </div>

          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:var(--primary); font-size:12px;">🎁 Donaciones y Mecenazgo</span>
              <a class="help-trigger" onclick="showHelp('donaciones-deducciones'); event.stopPropagation();" title="Ver deducción donaciones hogar (Ley 49/2002)">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              Desgravación del <strong>80% para los primeros 250 €</strong> aportados a entidades acogidas a la Ley 49/2002.
            </p>
          </div>

          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:var(--primary); font-size:12px;">👶 Mínimo Descendientes</span>
              <a class="help-trigger" onclick="showHelp('beneficio-descendientes-hogar'); event.stopPropagation();" title="Ver mínimo por hijos">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              Mínimos exentos por hijos: 2.400 € (1º), 2.700 € (2º), 4.000 € (3º) y 4.500 € (siguientes), más 2.800 € adicionales para menores de 3 años.
            </p>
          </div>

          <div class="ag-card ag-card--compact ag-card--flat">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-weight:700; color:var(--primary); font-size:12px;">⚡ Eficiencia Energética</span>
              <a class="help-trigger" onclick="showHelp('beneficio-eficiencia-vivienda'); event.stopPropagation();" title="Ver deducción eficiencia energética">?</a>
            </div>
            <p style="font-size:11.5px; color:var(--text-dim); margin:0; line-height:1.35;">
              Deducciones estatales del 20%, 40% y 60% por obras que reduzcan la demanda de calefacción/refrigeración o mejoren el consumo de energía no renovable.
            </p>
          </div>
        </div>
      </div>
    `;
  }
}

// Global window bindings
if (typeof window !== 'undefined') {
  window.calcularCuotaTarifaIRPF = calcularCuotaTarifaIRPF;
  window.calcularReduccionRendimientoTrabajo = calcularReduccionRendimientoTrabajo;
  window.calculateRentaSimulation = calculateRentaSimulation;
  window.loadLiveFinancialDataToRenta = loadLiveFinancialDataToRenta;
  window.exportRentaSimulacionPDF = exportRentaSimulacionPDF;
  window.updateDomesticBeneficiosPanel = updateDomesticBeneficiosPanel;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calcularCuotaTarifaIRPF,
    calcularReduccionRendimientoTrabajo,
    calculateRentaSimulation,
    loadLiveFinancialDataToRenta,
    exportRentaSimulacionPDF,
    updateDomesticBeneficiosPanel
  };
}
