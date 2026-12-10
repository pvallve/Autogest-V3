// ============================================================
// AUTOGEST V2 — FASE 2: MODELOS FISCALES COMPLEMENTARIOS AEAT
// M131 (IRPF Módulos), M347 (Terceros >3.005,06€ + Metálico >6.000€),
// M369 (IVA OSS Ventanilla Única UE), M184 (Entidades en Atribución CB/SC)
// ============================================================

(function (globalScope) {
  'use strict';

  const M347_GENERAL_THRESHOLD = 3005.06;
  const M347_CASH_THRESHOLD = 6000;
  const OSS_EU_THRESHOLD = 10000;

  const MODULOS_ACTIVITY_PRESETS = {
    hosteleria_cafe: { label: 'Café y Bar (IAE 673.2)', defaultBaseYield: 18500, defaultAsalariados: 0, isAgricola: false, hint: 'Módulos habituales: personal asalariado/no asalariado, potencia kW, mesas y barras.' },
    hosteleria_rest: { label: 'Restaurante (IAE 671)', defaultBaseYield: 26000, defaultAsalariados: 1, isAgricola: false, hint: 'Estimación Objetiva por capacidad de mesas, personal y potencia contratada.' },
    comercio_textil: { label: 'Comercio Minorista Textil/Calzado (IAE 651)', defaultBaseYield: 14200, defaultAsalariados: 0, isAgricola: false, hint: 'Compatibilidad habitual con Recargo de Equivalencia (Art. 148 LIVA).' },
    comercio_alim: { label: 'Comercio Alimentación / Quiosco (IAE 647/659)', defaultBaseYield: 15800, defaultAsalariados: 0, isAgricola: false, hint: 'Control de unidades de superficie del local y personal empleado.' },
    transporte_merc: { label: 'Transporte de Mercancías (IAE 722)', defaultBaseYield: 19400, defaultAsalariados: 0, isAgricola: false, hint: 'Módulo por carga útil de vehículos (toneladas) y personal.' },
    autotaxi: { label: 'Auto-Taxi (IAE 721.2)', defaultBaseYield: 16200, defaultAsalariados: 0, isAgricola: false, hint: 'Módulo por distancia recorrida anual, personal y vehículo.' },
    peluqueria: { label: 'Peluquería y Estética (IAE 972.1)', defaultBaseYield: 13600, defaultAsalariados: 0, isAgricola: false, hint: 'Módulos por superficie de local, potencia contratada y personal.' },
    agricola_pesca: { label: 'Agrícola, Ganadera, Forestal o Pesca (2% s/ Ingresos)', defaultBaseYield: 0, defaultAsalariados: 0, isAgricola: true, hint: 'Régimen especial primario: pago fraccionado del 2% sobre el volumen de ingresos del trimestre.' },
    custom: { label: 'Otra Actividad en Módulos (Personalizado)', defaultBaseYield: 15000, defaultAsalariados: 0, isAgricola: false, hint: 'Introduce el rendimiento neto previo anual determinado según la Orden de Módulos.' }
  };

  const EU_OSS_COUNTRIES = [
    { code: 'DE', name: 'Alemania', vat: 19, reduced: 7 },
    { code: 'AT', name: 'Austria', vat: 20, reduced: 10 },
    { code: 'BE', name: 'Bélgica', vat: 21, reduced: 6 },
    { code: 'BG', name: 'Bulgaria', vat: 20, reduced: 9 },
    { code: 'CY', name: 'Chipre', vat: 19, reduced: 9 },
    { code: 'HR', name: 'Croacia', vat: 25, reduced: 13 },
    { code: 'DK', name: 'Dinamarca', vat: 25, reduced: 25 },
    { code: 'SK', name: 'Eslovaquia', vat: 23, reduced: 19 },
    { code: 'SI', name: 'Eslovenia', vat: 22, reduced: 9.5 },
    { code: 'EE', name: 'Estonia', vat: 24, reduced: 9 },
    { code: 'FI', name: 'Finlandia', vat: 25.5, reduced: 14 },
    { code: 'FR', name: 'Francia', vat: 20, reduced: 10 },
    { code: 'EL', name: 'Grecia', vat: 24, reduced: 13 },
    { code: 'HU', name: 'Hungría', vat: 27, reduced: 18 },
    { code: 'IE', name: 'Irlanda', vat: 23, reduced: 13.5 },
    { code: 'IT', name: 'Italia', vat: 22, reduced: 10 },
    { code: 'LV', name: 'Letonia', vat: 21, reduced: 12 },
    { code: 'LT', name: 'Lituania', vat: 21, reduced: 9 },
    { code: 'LU', name: 'Luxemburgo', vat: 17, reduced: 8 },
    { code: 'MT', name: 'Malta', vat: 18, reduced: 7 },
    { code: 'NL', name: 'Países Bajos', vat: 21, reduced: 9 },
    { code: 'PL', name: 'Polonia', vat: 23, reduced: 8 },
    { code: 'PT', name: 'Portugal', vat: 23, reduced: 13 },
    { code: 'CZ', name: 'República Checa', vat: 21, reduced: 12 },
    { code: 'RO', name: 'Rumanía', vat: 21, reduced: 9 },
    { code: 'SE', name: 'Suecia', vat: 25, reduced: 12 }
  ];

  const EU_COUNTRY_MAP = new Map(EU_OSS_COUNTRIES.map(c => [c.code, c]));

  function round2(n) {
    const val = Number(n);
    if (!Number.isFinite(val)) return 0;
    return Math.round((val + Number.EPSILON) * 100) / 100;
  }

  function safeEur(val) {
    if (typeof globalScope.eur === 'function') return globalScope.eur(val);
    return round2(val).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function safeEsc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveProfileSafe() {
    try {
      if (typeof globalScope.getProfile === 'function') return globalScope.getProfile() || {};
      if (typeof globalScope.getActiveProfile === 'function') return globalScope.getActiveProfile() || {};
    } catch (_) { /* noop */ }
    return {};
  }

  function getActiveProfileIdSafe() {
    try {
      if (typeof globalScope.getActiveProfileId === 'function') {
        const pid = globalScope.getActiveProfileId();
        if (pid) return pid;
      }
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('autogest_active_profile_id');
        if (stored && stored !== 'null') return stored;
      }
      const p = getActiveProfileSafe();
      if (p && p.id) return p.id;
    } catch (_) { /* noop */ }
    return 'legacy';
  }

  function getInvoicesArray() {
    if (Array.isArray(globalScope._cachedFiscalDocs)) return globalScope._cachedFiscalDocs;
    if (Array.isArray(globalScope.currentInvoices)) return globalScope.currentInvoices;
    if (typeof currentInvoices !== 'undefined' && Array.isArray(currentInvoices)) return currentInvoices;
    return [];
  }

  function getGastosArray() {
    if (Array.isArray(globalScope._cachedFiscalGastos)) return globalScope._cachedFiscalGastos;
    if (Array.isArray(globalScope.currentGastos)) return globalScope.currentGastos;
    if (typeof currentGastos !== 'undefined' && Array.isArray(currentGastos)) return currentGastos;
    return [];
  }

  function getSelectedYearQuarter(selYear, selQuarter) {
    const yEl = typeof document !== 'undefined' ? document.getElementById('tax-year') : null;
    const qEl = typeof document !== 'undefined' ? document.getElementById('tax-quarter') : null;
    const y = selYear !== undefined && selYear !== null ? parseInt(selYear, 10) : (yEl ? parseInt(yEl.value, 10) : new Date().getFullYear());
    const q = selQuarter !== undefined && selQuarter !== null ? parseInt(selQuarter, 10) : (qEl ? parseInt(qEl.value, 10) : (Math.floor(new Date().getMonth() / 3) + 1));
    return { year: y || new Date().getFullYear(), quarter: q || 1 };
  }

  function parseDocParts(rawDate, isGasto) {
    if (!rawDate) return null;
    if (isGasto && typeof globalScope.parseGastoDate === 'function') {
      const p = globalScope.parseGastoDate(rawDate);
      if (Array.isArray(p) && p.length === 3 && p[0]) {
        return { year: Number(p[0]), month: Number(p[1]), day: Number(p[2]) };
      }
    }
    if (!isGasto && typeof globalScope.parseInvoiceDate === 'function') {
      const p = globalScope.parseInvoiceDate(rawDate);
      if (Array.isArray(p) && p.length === 3 && p[2]) {
        return { day: Number(p[0]), month: Number(p[1]), year: Number(p[2]) };
      }
    }
    const s = String(rawDate).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      const [y, m, d] = s.slice(0, 10).split('-').map(Number);
      return { year: y, month: m, day: d };
    }
    const slashParts = s.replace(/\s*\/\s*/g, '/').split('/');
    if (slashParts.length === 3) {
      const d = Number(slashParts[0]);
      const m = Number(slashParts[1]);
      const y = Number(slashParts[2]);
      if (y > 1900 && m >= 1 && m <= 12) return { year: y, month: m, day: d };
    }
    return null;
  }

  function getQuarterFromMonth(month1to12) {
    return Math.floor((Number(month1to12) - 1) / 3) + 1;
  }

  function formatCasillaRows(list) {
    return list.map(item => {
      const hasText = item.textValue !== undefined && item.textValue !== null;
      const numVal = Number(item.value || 0);
      let formattedStr;
      let rawCopyVal;
      if (hasText) {
        formattedStr = String(item.textValue);
        rawCopyVal = String(item.rawCopy !== undefined ? item.rawCopy : item.textValue);
      } else if (item.isCount) {
        formattedStr = String(Math.round(numVal));
        rawCopyVal = formattedStr;
      } else if (item.isPercent) {
        const pctClean = round2(numVal);
        formattedStr = `${pctClean.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}%`;
        rawCopyVal = String(pctClean);
      } else {
        formattedStr = `${safeEur(numVal)} €`;
        rawCopyVal = round2(numVal).toFixed(2).replace('.', ',');
      }
      return {
        box: item.box,
        aeatPage: item.aeatPage,
        officialLabel: item.officialLabel,
        humanLabel: item.humanLabel,
        rawVal: hasText ? item.textValue : numVal,
        rawCopy: item.rawCopy !== undefined ? String(item.rawCopy) : rawCopyVal,
        formatted: formattedStr,
        formattedVal: formattedStr,
        copyable: item.copyable !== undefined ? item.copyable : !item.isPercent
      };
    });
  }

  function computeInvoiceBase(inv) {
    let baseSum = 0;
    const addItemBase = (item) => {
      const b = typeof getLineNetSubtotal === 'function'
        ? getLineNetSubtotal(item)
        : (() => {
            const price = parseFloat(item.precio) || 0;
            const hasQty = item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant));
            return hasQty ? (parseFloat(item.cant) * price) : price;
          })();
      baseSum += round2(b);
    };
    if (Array.isArray(inv.partidas) && inv.partidas.length > 0) {
      inv.partidas.forEach(p => {
        if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
          p.subpartidas.forEach(addItemBase);
        } else {
          addItemBase(p);
        }
      });
    } else {
      baseSum = parseFloat(inv.bruto !== undefined ? inv.bruto : inv.base) || 0;
    }
    return round2(baseSum);
  }

  function computeInvoiceTotals(inv) {
    const base = computeInvoiceBase(inv);
    let iva = 0;
    const addItemVat = (item) => {
      const b = round2(typeof getLineNetSubtotal === 'function'
        ? getLineNetSubtotal(item)
        : (() => {
            const price = parseFloat(item.precio) || 0;
            const hasQty = item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant));
            return hasQty ? (parseFloat(item.cant) * price) : price;
          })());
      const rate = item.iva !== undefined ? parseFloat(item.iva) : (inv.ivaRate !== undefined ? parseFloat(inv.ivaRate) : 21);
      iva += round2(b * ((isNaN(rate) ? 21 : rate) / 100));
    };
    if (Array.isArray(inv.partidas) && inv.partidas.length > 0) {
      inv.partidas.forEach(p => {
        if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
          p.subpartidas.forEach(addItemVat);
        } else {
          addItemVat(p);
        }
      });
    } else {
      iva = parseFloat(inv.ivaAmt) || 0;
    }
    const irpfAmt = parseFloat(inv.irpfAmt) || 0;
    const total = inv.total !== undefined ? parseFloat(inv.total) : round2(base + iva - irpfAmt);
    return { base: round2(base), iva: round2(iva), irpfAmt: round2(irpfAmt), total: round2(total) };
  }

  function sanitizeCsvCell(val) {
    const raw = String(val == null ? '' : val);
    const trimmed = (/^[\t\r]/.test(raw) || /^[\x00-\x20]*[=+\-@]/.test(raw)) ? `'${raw}` : raw;
    return `"${trimmed.replace(/"/g, '""')}"`;
  }

  function downloadCsvFile(filename, headers, rows, draftNotice = null) {
    const noticeLine = draftNotice || 'BORRADOR INFORMATIVO DE TRABAJO — Verificar importes en Sede Electrónica AEAT antes de presentar';
    const lines = [
      sanitizeCsvCell(noticeLine),
      headers.map(sanitizeCsvCell).join(';'),
      ...rows.map(r => r.map(sanitizeCsvCell).join(';'))
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  // ============================================================
  // 1. MODELO 131 — ESTIMACIÓN OBJETIVA (MÓDULOS IRPF)
  // ============================================================

  function getModulosRateByEmployees(asalariados) {
    const emp = parseFloat(asalariados) || 0;
    if (emp >= 2) return 4;
    if (emp >= 1) return 3;
    return 2;
  }

  function calculateModelo131QuarterData(allDocs, prof, selYear, selQuarter, overrides = null) {
    const p = prof || getActiveProfileSafe();
    const { year, quarter } = getSelectedYearQuarter(selYear, selQuarter);
    const actKey = (overrides && overrides.activityKey) || p.modulosActivityKey || 'hosteleria_cafe';
    const preset = MODULOS_ACTIVITY_PRESETS[actKey] || MODULOS_ACTIVITY_PRESETS.hosteleria_cafe;
    const isAgricola = overrides && overrides.isAgricola !== undefined
      ? Boolean(overrides.isAgricola)
      : (p.modulosAgricola !== undefined ? Boolean(p.modulosAgricola) : Boolean(preset.isAgricola));

    let qIngresos = 0;
    let qRetenciones = 0;
    (allDocs || []).forEach(doc => {
      if (doc.type !== 'factura' || doc.isOmitted || doc.anulada) return;
      const parts = parseDocParts(doc.fecha, false);
      if (!parts || parts.year !== year || getQuarterFromMonth(parts.month) !== quarter) return;
      const totals = computeInvoiceTotals(doc);
      const reagpComp = isAgricola ? (parseFloat(doc.reagpCompensacionAmt) || 0) : 0;
      qIngresos = round2(qIngresos + totals.base + reagpComp);
      qRetenciones = round2(qRetenciones + totals.irpfAmt);
    });
    qIngresos = round2(qIngresos);
    qRetenciones = round2(qRetenciones);

    const asalariados = overrides && overrides.asalariados !== undefined
      ? Math.max(0, parseInt(overrides.asalariados, 10) || 0)
      : Math.max(0, parseInt(p.modulosAsalariados, 10) || 0);

    const rawRendAnual = overrides && overrides.rendimientoAnual !== undefined
      ? parseFloat(overrides.rendimientoAnual)
      : parseFloat(p.modulosRendimientoAnual);
    const rendimientoAnual = Number.isFinite(rawRendAnual) && rawRendAnual >= 0
      ? round2(rawRendAnual)
      : round2(preset.defaultBaseYield || 0);

    const pctAplicable = isAgricola
      ? 2
      : (overrides && overrides.pctOverride ? parseFloat(overrides.pctOverride) : getModulosRateByEmployees(asalariados));

    const c01 = isAgricola ? qIngresos : rendimientoAnual;
    const cuotaPrevia = round2(c01 * (pctAplicable / 100));

    const retenciones = overrides && overrides.retenciones !== undefined
      ? round2(parseFloat(overrides.retenciones) || 0)
      : qRetenciones;

    const minArt110 = typeof globalScope.getMinoracionArt110 === 'function'
      ? globalScope.getMinoracionArt110(p.rendimientoNetoAnioAnterior)
      : 0;
    const minoracion = overrides && overrides.minoracion !== undefined
      ? round2(parseFloat(overrides.minoracion) || 0)
      : round2(minArt110);

    const prevNeg = overrides && overrides.prevNegativos !== undefined
      ? round2(parseFloat(overrides.prevNegativos) || 0)
      : 0;

    const resultado = Math.max(0, round2(cuotaPrevia - retenciones - minoracion - prevNeg));

    return {
      year,
      quarter,
      activityKey: actKey,
      activityLabel: preset.label,
      isAgricola,
      asalariados,
      rendimientoAnual,
      qIngresos,
      c01Base: c01,
      pctAplicable,
      cuotaPrevia,
      retenciones,
      minoracion,
      prevNeg,
      resultado
    };
  }

  function updateModelo131(selYear, selQuarter) {
    const prof = getActiveProfileSafe();
    const { year, quarter } = getSelectedYearQuarter(selYear, selQuarter);
    const data = calculateModelo131QuarterData(getInvoicesArray(), prof, year, quarter);

    if (typeof document !== 'undefined') {
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      const actEl = document.getElementById('m131-activity-select');
      if (actEl) actEl.value = data.activityKey;
      const baseEl = document.getElementById('m131-c01-base');
      if (baseEl) {
        baseEl.value = data.c01Base;
        baseEl.dataset.isAgricola = data.isAgricola ? '1' : '0';
      }
      setVal('m131-asalariados', data.asalariados);
      setVal('m131-pct', data.pctAplicable);
      setVal('m131-retenciones', data.retenciones);
      setVal('m131-minoracion', data.minoracion);
      setVal('m131-prev-neg', data.prevNeg);

      const modeEl = document.getElementById('m131-mode-badge');
      if (modeEl) {
        modeEl.textContent = data.isAgricola ? 'Agrícola/Pesca (2% Ingresos Trim.)' : `Módulos (${data.asalariados} asal. → ${data.pctAplicable}%)`;
      }
      const c01Label = document.getElementById('m131-c01-label');
      if (c01Label) {
        c01Label.textContent = data.isAgricola
          ? 'Volumen ingresos trimestre (Casilla [05] Agrícola/Pesca + REAGP):'
          : 'Casilla [01] Rendimiento Neto Anual de Módulos:';
      }
      recalcModelo131();
    }
    return data;
  }

  function recalcModelo131() {
    if (typeof document === 'undefined') return null;
    const actEl = document.getElementById('m131-activity-select');
    const actKey = actEl ? actEl.value : 'hosteleria_cafe';
    const preset = MODULOS_ACTIVITY_PRESETS[actKey] || MODULOS_ACTIVITY_PRESETS.hosteleria_cafe;
    const base = parseFloat(document.getElementById('m131-c01-base')?.value) || 0;
    const asalEl = document.getElementById('m131-asalariados');
    const pctEl = document.getElementById('m131-pct');

    let pct = parseFloat(pctEl?.value) || 0;
    if (preset.isAgricola) {
      pct = 2;
      if (pctEl) pctEl.value = '2';
    } else if (!pct || ![2, 3, 4].includes(pct)) {
      pct = getModulosRateByEmployees(asalEl ? asalEl.value : 0);
      if (pctEl) pctEl.value = String(pct);
    }

    const cuota = round2(base * (pct / 100));
    const ret = round2(parseFloat(document.getElementById('m131-retenciones')?.value) || 0);
    const min = round2(parseFloat(document.getElementById('m131-minoracion')?.value) || 0);
    const prev = round2(parseFloat(document.getElementById('m131-prev-neg')?.value) || 0);
    const res = Math.max(0, round2(cuota - ret - min - prev));

    const c03El = document.getElementById('m131-cuota-previa');
    if (c03El) c03El.textContent = `${safeEur(cuota)} €`;
    const resEl = document.getElementById('m131-resultado');
    if (resEl) {
      resEl.textContent = `${safeEur(res)} €`;
      resEl.style.color = res > 0 ? 'var(--danger)' : 'var(--success)';
    }

    if (typeof globalScope.refreshAeatGuideIfOpen === 'function') {
      globalScope.refreshAeatGuideIfOpen('m131');
    } else {
      const gPane = document.getElementById('tax-pane-guide-m131');
      if (gPane && gPane.style.display !== 'none' && typeof globalScope.renderAeatGuidePane === 'function') {
        globalScope.renderAeatGuidePane('m131');
      }
    }
    return { base, pct, cuota, ret, min, prev, res, isAgricola: Boolean(preset.isAgricola) };
  }

  function onM131ActivityOrEmployeesChange() {
    if (typeof document === 'undefined') return;
    const actEl = document.getElementById('m131-activity-select');
    const asalEl = document.getElementById('m131-asalariados');
    const pctEl = document.getElementById('m131-pct');
    const modeEl = document.getElementById('m131-mode-badge');
    const c01Label = document.getElementById('m131-c01-label');
    const baseEl = document.getElementById('m131-c01-base');
    const actKey = actEl ? actEl.value : 'hosteleria_cafe';
    const preset = MODULOS_ACTIVITY_PRESETS[actKey] || MODULOS_ACTIVITY_PRESETS.hosteleria_cafe;

    if (preset.isAgricola) {
      if (pctEl) pctEl.value = '2';
      const { year, quarter } = getSelectedYearQuarter();
      const data = calculateModelo131QuarterData(getInvoicesArray(), getActiveProfileSafe(), year, quarter, {
        activityKey: actKey,
        isAgricola: true
      });
      if (baseEl) {
        baseEl.value = data.c01Base;
        baseEl.dataset.isAgricola = '1';
        baseEl.dataset.autoFromPreset = '1';
      }
      if (modeEl) modeEl.textContent = 'Agrícola/Pesca (2% Ingresos Trim.)';
      if (c01Label) c01Label.textContent = 'Volumen ingresos trimestre (Casilla [05] Agrícola/Pesca + REAGP):';
    } else {
      const asalVal = Math.max(0, parseInt(asalEl ? asalEl.value : 0, 10) || 0);
      const rate = getModulosRateByEmployees(asalVal);
      if (pctEl) pctEl.value = String(rate);
      if (baseEl && (!parseFloat(baseEl.value) || baseEl.dataset.autoFromPreset === '1' || baseEl.dataset.isAgricola === '1')) {
        baseEl.value = preset.defaultBaseYield;
        baseEl.dataset.autoFromPreset = '1';
        baseEl.dataset.isAgricola = '0';
      }
      if (modeEl) modeEl.textContent = `Módulos (${asalVal} asal. → ${rate}%)`;
      if (c01Label) c01Label.textContent = 'Casilla [01] Rendimiento Neto Anual de Módulos:';
    }
    recalcModelo131();
  }

  function saveModelo131ToProfile() {
    const prof = getActiveProfileSafe();
    if (!prof || typeof globalScope.saveProfile !== 'function') return;
    const actKey = document.getElementById('m131-activity-select')?.value || prof.modulosActivityKey || 'hosteleria_cafe';
    const preset = MODULOS_ACTIVITY_PRESETS[actKey] || MODULOS_ACTIVITY_PRESETS.hosteleria_cafe;
    const asal = Math.max(0, parseInt(document.getElementById('m131-asalariados')?.value, 10) || 0);
    const base = parseFloat(document.getElementById('m131-c01-base')?.value) || 0;

    const updated = Object.assign({}, prof, {
      irpfRegime: 'modulos',
      modulosActivityKey: actKey,
      modulosAgricola: Boolean(preset.isAgricola),
      modulosAsalariados: asal,
      modulosRendimientoAnual: preset.isAgricola ? (prof.modulosRendimientoAnual || 0) : base
    });
    globalScope.saveProfile(updated);
    if (typeof globalScope.showToast === 'function') {
      globalScope.showToast('Parámetros de Módulos (Modelo 131) guardados en tu perfil.');
    }
    updateModelo131();
  }

  function getM131Casillas(mockData = null) {
    const calc = mockData || recalcModelo131() || {};
    const isAgri = Boolean(calc.isAgricola);
    const c01 = round2(calc.c01Base !== undefined ? calc.c01Base : (calc.base || 0));
    const c02 = round2(calc.pctAplicable !== undefined ? calc.pctAplicable : (calc.pct || 2));
    const c03 = round2(calc.cuotaPrevia !== undefined ? calc.cuotaPrevia : (calc.cuota || 0));
    const c08 = round2(calc.retenciones !== undefined ? calc.retenciones : (calc.ret || 0));
    const c09 = round2(calc.minoracion !== undefined ? calc.minoracion : (calc.min || 0));
    const c11 = round2(calc.prevNeg !== undefined ? calc.prevNeg : (calc.prev || 0));
    const res = round2(calc.resultado !== undefined ? calc.resultado : (calc.res || 0));
    const p1 = 'Liquidación Trimestral Estimación Objetiva (Módulos)';
    const rows = isAgri
      ? [
          { box: '05', aeatPage: p1, officialLabel: 'Volumen de ingresos del trimestre (agrícolas, ganaderas, forestales y pesca)', humanLabel: 'Base facturada trimestral + compensaciones REAGP percibidas', value: c01 },
          { box: '05·%', aeatPage: p1, officialLabel: 'Porcentaje legal pago fraccionado agrario (%)', humanLabel: 'Tipo fijo 2% sobre el volumen de ingresos del trimestre', value: c02, isPercent: true, copyable: false },
          { box: '06', aeatPage: p1, officialLabel: 'Pago fraccionado previo (Apdo. III Agrícolas/Pesca)', humanLabel: '2% sobre la Casilla [05] (traslada a [07] suma pagos previos)', value: c03 }
        ]
      : [
          { box: '01', aeatPage: p1, officialLabel: 'Rendimiento neto anual de actividades en Estimación Objetiva', humanLabel: 'Base anual según signos, índices o módulos IAE', value: c01 },
          { box: '02', aeatPage: p1, officialLabel: 'Porcentaje de pago fraccionado aplicable (%)', humanLabel: '2% (0 asal.), 3% (1 asal.) o 4% (≥2 asalariados)', value: c02, isPercent: true, copyable: false },
          { box: '03', aeatPage: p1, officialLabel: 'Importe previo del pago fraccionado (Apdo. I)', humanLabel: 'Cuota bruta resultante antes de deducciones', value: c03 }
        ];
    rows.push(
      { box: '08', aeatPage: p1, officialLabel: 'Retenciones e ingresos a cuenta soportados', humanLabel: 'Retenciones practicadas en tus facturas emitidas del trimestre', value: c08 },
      { box: '09', aeatPage: p1, officialLabel: 'Minoración Art. 110.3.c RIRPF', humanLabel: 'Deducción fija por rendimientos netos bajos ejercicio anterior', value: c09 },
      { box: '11', aeatPage: p1, officialLabel: 'Resultados negativos de trimestres anteriores del ejercicio', humanLabel: 'Saldos negativos previos no deducidos (si es complementaria, consigna autoliquidación previa en [14])', value: c11 },
      { box: '15', aeatPage: p1, officialLabel: 'Resultado de la autoliquidación a ingresar', humanLabel: 'Importe líquido final Modelo 131', value: res }
    );
    return formatCasillaRows(rows);
  }

  // ============================================================
  // 2. MODELO 347 — OPERACIONES CON TERCEROS (>3.005,06€ + METÁLICO >6.000€)
  // ============================================================

  function isExcludedFromM347Invoice(inv) {
    if (!inv || inv.type !== 'factura' || inv.isOmitted || inv.anulada) return true;
    const totals = computeInvoiceTotals(inv);
    if (totals.irpfAmt > 0 || (parseFloat(inv.irpfRate) || 0) > 0) return true;
    const ex = String(inv.exencionIvaKey || '');
    if (ex === 'art25_intracomunitario' || ex === 'art21_exportacion') return true;
    if (inv.isOssSale && inv.ossCountry && String(inv.ossCountry).toUpperCase() !== 'ES') return true;
    return false;
  }

  function isExcludedFromM347Gasto(g) {
    if (!g || g.anulado) return true;
    if (g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal' || g.categoria === 'tributos' || g.isVirtualParent) return true;
    if ((parseFloat(g.irpfAmt) || 0) > 0 || (parseFloat(g.irpfRate) || 0) > 0) return true;
    const op = typeof globalScope.getGastoOperacionTipo === 'function' ? globalScope.getGastoOperacionTipo(g) : (g.operacionTipo || 'interior');
    if (op === 'intracomunitaria') return true;
    return false;
  }

  function normalizeThirdPartyKey(nif, name) {
    const cleanNif = String(nif || '').trim().toUpperCase().replace(/[\s\-.]/g, '');
    if (cleanNif) return 'NIF:' + cleanNif;
    return 'NOM:' + String(name || '').trim().toLowerCase();
  }

  function calculateModelo347AnnualData(allDocs, allGastos, allClientes, allProveedores, selYear, includeExcluded = false) {
    const year = parseInt(selYear, 10) || new Date().getFullYear();
    const clientNifByName = new Map();
    const provNifByName = new Map();

    (allClientes || []).forEach(c => {
      if (c && c.nombre && (c.nif || c.cif)) {
        clientNifByName.set(c.nombre.trim().toLowerCase(), String(c.nif || c.cif).trim().toUpperCase());
      }
    });
    (allProveedores || []).forEach(p => {
      if (p && p.nombre && (p.nif || p.cif)) {
        provNifByName.set(p.nombre.trim().toLowerCase(), String(p.nif || p.cif).trim().toUpperCase());
      }
    });

    const entriesMap = new Map();
    let excludedCount = 0;
    let excludedTotal = 0;
    const ley11CashOps = [];

    function addThirdPartyAmount(clave, name, rawNif, month1to12, amount, isCash) {
      const q = getQuarterFromMonth(month1to12);
      const mapKey = `${clave}|${normalizeThirdPartyKey(rawNif, name)}`;
      if (!entriesMap.has(mapKey)) {
        entriesMap.set(mapKey, {
          clave,
          claveLabel: clave === 'B' ? 'Ventas (Cliente)' : 'Compras (Proveedor)',
          name: name || 'Sin Nombre',
          nif: rawNif || '',
          q1: 0, q2: 0, q3: 0, q4: 0,
          total: 0,
          efectivoTotal: 0,
          hasLey11Op: false,
          txCount: 0
        });
      }
      const entry = entriesMap.get(mapKey);
      if (!entry.nif && rawNif) entry.nif = rawNif;
      entry.total = round2(entry.total + amount);
      entry[`q${q}`] = round2(entry[`q${q}`] + amount);
      if (isCash) {
        entry.efectivoTotal = round2(entry.efectivoTotal + amount);
        if (amount >= 1000) entry.hasLey11Op = true;
      }
      entry.txCount += 1;
    }

    (allDocs || []).forEach(doc => {
      if (doc.type !== 'factura' || doc.isOmitted || doc.anulada) return;
      const parts = parseDocParts(doc.fecha, false);
      if (!parts || parts.year !== year) return;
      const totals = computeInvoiceTotals(doc);
      const isCash = String(doc.metodoPago || '').toLowerCase() === 'efectivo';
      if (isCash && totals.total >= 1000) {
        ley11CashOps.push({ tipo: 'cobro', ref: doc.num || 'Factura', tercero: doc.cliente || '', importe: totals.total, fecha: doc.fecha });
      }
      if (isExcludedFromM347Invoice(doc)) {
        excludedCount++;
        excludedTotal = round2(excludedTotal + totals.total);
        if (!includeExcluded) return;
      }
      const name = String(doc.cliente || '').trim();
      if (!name) return;
      const nif = String(doc.dni || clientNifByName.get(name.toLowerCase()) || '').trim().toUpperCase();
      addThirdPartyAmount('B', name, nif, parts.month, totals.total, isCash);
    });

    (allGastos || []).forEach(g => {
      if (g.anulado || g.isVirtualParent || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
      const parts = parseDocParts(g.fecha, true);
      if (!parts || parts.year !== year) return;
      const amt = round2(parseFloat(g.total) || ((parseFloat(g.base) || 0) + (parseFloat(g.ivaAmt) || 0)));
      const isCash = String(g.metodoPago || '').toLowerCase() === 'efectivo';
      if (isCash && amt >= 1000 && g.categoria !== 'tributos') {
        ley11CashOps.push({ tipo: 'pago', ref: g.concepto || 'Gasto', tercero: g.proveedor || '', importe: amt, fecha: g.fecha });
      }
      if (isExcludedFromM347Gasto(g)) {
        excludedCount++;
        excludedTotal = round2(excludedTotal + amt);
        if (!includeExcluded) return;
      }
      const name = String(g.proveedor || '').trim();
      if (!name || name === 'Gasto General') return;
      const nif = String(g.nif || g.cif || provNifByName.get(name.toLowerCase()) || '').trim().toUpperCase();
      addThirdPartyAmount('A', name, nif, parts.month, amt, isCash);
    });

    const declarables = Array.from(entriesMap.values())
      .filter(e => e.total > M347_GENERAL_THRESHOLD || e.efectivoTotal > M347_CASH_THRESHOLD)
      .map(e => Object.assign({}, e, {
        hasCashAlert: e.efectivoTotal > M347_CASH_THRESHOLD,
        missingNif: !e.nif
      }))
      .sort((a, b) => b.total - a.total);

    const totalVentasB = round2(declarables.filter(d => d.clave === 'B').reduce((s, d) => s + d.total, 0));
    const totalComprasA = round2(declarables.filter(d => d.clave === 'A').reduce((s, d) => s + d.total, 0));
    const metalicoCount = declarables.filter(d => d.hasCashAlert).length;
    const missingNifCount = declarables.filter(d => d.missingNif).length;

    return {
      year,
      threshold: M347_GENERAL_THRESHOLD,
      cashThreshold: M347_CASH_THRESHOLD,
      declarables,
      excludedCount,
      excludedTotal,
      missingNifCount,
      totalVentasB,
      totalComprasA,
      metalicoCount,
      ley11CashCount: ley11CashOps.length,
      ley11CashOps
    };
  }

  function updateModelo347(selYear) {
    const { year } = getSelectedYearQuarter(selYear, 4);
    const includeExcluded = typeof document !== 'undefined' && Boolean(document.getElementById('m347-include-excluded')?.checked);
    const clientes = Array.isArray(globalScope._cachedCrmClientes) ? globalScope._cachedCrmClientes : (typeof currentClientes !== 'undefined' ? currentClientes : []);
    const proveedores = Array.isArray(globalScope._cachedCrmProveedores) ? globalScope._cachedCrmProveedores : (typeof currentProveedores !== 'undefined' ? currentProveedores : []);

    const data = calculateModelo347AnnualData(getInvoicesArray(), getGastosArray(), clientes, proveedores, year, includeExcluded);

    if (typeof document !== 'undefined') {
      const yrLbl = document.getElementById('m347-year-label');
      if (yrLbl) yrLbl.textContent = String(year);
      const countEl = document.getElementById('m347-total-declarables');
      if (countEl) countEl.textContent = String(data.declarables.length);
      const ventasEl = document.getElementById('m347-total-ventas');
      if (ventasEl) ventasEl.textContent = `${safeEur(data.totalVentasB)} €`;
      const comprasEl = document.getElementById('m347-total-compras');
      if (comprasEl) comprasEl.textContent = `${safeEur(data.totalComprasA)} €`;
      const cashEl = document.getElementById('m347-total-metalico');
      if (cashEl) {
        cashEl.textContent = data.metalicoCount > 0 ? `${data.metalicoCount} (>6.000€)` : (data.ley11CashCount > 0 ? `⚠️ ${data.ley11CashCount} ≥1k€` : '0');
        cashEl.style.color = (data.metalicoCount > 0 || data.ley11CashCount > 0) ? 'var(--danger)' : 'var(--success)';
      }

      const nifWarn = document.getElementById('m347-nif-warning');
      if (nifWarn) {
        const warnings = [];
        if (data.missingNifCount > 0) {
          warnings.push(`⚠️ <strong>Falta NIF/CIF en ${data.missingNifCount} tercero(s) declarable(s).</strong> La AEAT rechaza el Modelo 347 sin identificación fiscal válida.`);
        }
        if (data.ley11CashCount > 0) {
          warnings.push(`⚖️ <strong>Alerta Antifraude (Ley 11/2021): ${data.ley11CashCount} operación(es) en efectivo ≥ 1.000,00 €.</strong> Los pagos/cobros en metálico iguales o superiores a 1.000 € entre empresarios o profesionales están prohibidos (sanción del 25%).`);
        }
        if (warnings.length > 0) {
          nifWarn.style.display = 'block';
          nifWarn.innerHTML = warnings.join('<br style="margin-bottom:4px;">');
        } else {
          nifWarn.style.display = 'none';
        }
      }

      const exclInfo = document.getElementById('m347-excluded-summary');
      if (exclInfo) {
        exclInfo.textContent = `Excluidas automáticamente ${data.excludedCount} operación(es) (${safeEur(data.excludedTotal)} €) ya declaradas en M190/M180/M349/OSS según Art. 33 RGAT.`;
      }

      const tbody = document.getElementById('m347-records-body');
      if (tbody) {
        if (data.declarables.length === 0) {
          tbody.innerHTML = `<tr><td colspan="8" style="padding:14px; text-align:center; color:var(--text-dim);">No hay clientes ni proveedores que superen los 3.005,06 € (o 6.000 € en metálico) en ${year}.</td></tr>`;
        } else {
          tbody.innerHTML = data.declarables.map(it => `
            <tr style="border-bottom:1px solid var(--border-color);">
              <td style="padding:7px 6px;"><strong>${safeEsc(it.name)}</strong><div style="font-size:10.5px; color:${it.missingNif ? '#ef4444' : 'var(--text-dim)'};">${safeEsc(it.nif || 'FALTA NIF')}</div></td>
              <td style="padding:7px 6px;"><span style="padding:2px 6px; border-radius:4px; font-size:10.5px; font-weight:700; background:${it.clave === 'B' ? 'rgba(54,122,161,0.15)' : 'rgba(179,136,255,0.15)'}; color:${it.clave === 'B' ? 'var(--primary)' : '#9333ea'};">Clave ${it.clave}</span></td>
              <td style="padding:7px 6px; text-align:right; font-family:monospace;">${safeEur(it.q1)}</td>
              <td style="padding:7px 6px; text-align:right; font-family:monospace;">${safeEur(it.q2)}</td>
              <td style="padding:7px 6px; text-align:right; font-family:monospace;">${safeEur(it.q3)}</td>
              <td style="padding:7px 6px; text-align:right; font-family:monospace;">${safeEur(it.q4)}</td>
              <td style="padding:7px 6px; text-align:right; font-weight:800; color:#d97706;">${safeEur(it.total)} €</td>
              <td style="padding:7px 6px; text-align:right; font-weight:${(it.hasCashAlert || it.hasLey11Op) ? '800' : '400'}; color:${(it.hasCashAlert || it.hasLey11Op) ? 'var(--danger)' : 'var(--text-dim)'};">${it.efectivoTotal > 0 ? safeEur(it.efectivoTotal) + ' €' + (it.hasCashAlert || it.hasLey11Op ? ' ⚠️' : '') : '—'}</td>
            </tr>
          `).join('');
        }
      }
      if (typeof globalScope.refreshAeatGuideIfOpen === 'function') {
        globalScope.refreshAeatGuideIfOpen('m347');
      } else {
        const gPane = document.getElementById('tax-pane-guide-m347');
        if (gPane && gPane.style.display !== 'none' && typeof globalScope.renderAeatGuidePane === 'function') {
          globalScope.renderAeatGuidePane('m347');
        }
      }
    }
    return data;
  }

  function exportModelo347CSV() {
    const data = updateModelo347();
    const headers = ['Ejercicio', 'NIF Tercero', 'Nombre / Razón Social', 'Clave AEAT', '1T (€)', '2T (€)', '3T (€)', '4T (€)', 'Total Anual (€)', 'Importe Metálico >6.000€'];
    const rows = data.declarables.map(it => [
      data.year,
      it.nif || '',
      it.name,
      `${it.clave} (${it.claveLabel})`,
      round2(it.q1),
      round2(it.q2),
      round2(it.q3),
      round2(it.q4),
      round2(it.total),
      it.hasCashAlert ? round2(it.efectivoTotal) : 0
    ]);
    downloadCsvFile(`Modelo_347_${data.year}_AEAT.csv`, headers, rows, 'BORRADOR ORIENTATIVO M347 — No apto para importación telemática BOE. Verificar terceros en Sede Electrónica AEAT.');
  }

  function getM347Casillas(mockData = null) {
    const d = mockData || updateModelo347();
    const p1 = 'Resumen Declaración Anual de Operaciones con Terceras Personas';
    const totalAll = round2((d.totalVentasB || 0) + (d.totalComprasA || 0));
    return formatCasillaRows([
      { box: '01', aeatPage: p1, officialLabel: 'Número total de personas y entidades declarables', humanLabel: 'Clientes y proveedores que superan 3.005,06 € anuales (o 6.000 € metálico)', value: (d.declarables || []).length, isCount: true },
      { box: '02', aeatPage: p1, officialLabel: 'Importe total anual operaciones declaradas', humanLabel: 'Suma total de entregas (Clave B) y adquisiciones (Clave A) con IVA incluido', value: totalAll },
      { box: 'B', aeatPage: p1, officialLabel: 'Total Clave B · Ventas / Entregas de bienes y servicios', humanLabel: 'Suma acumulada declarable de clientes', value: d.totalVentasB || 0 },
      { box: 'A', aeatPage: p1, officialLabel: 'Total Clave A · Compras / Adquisiciones de bienes y servicios', humanLabel: 'Suma acumulada declarable de proveedores', value: d.totalComprasA || 0 },
      { box: 'MET', aeatPage: p1, officialLabel: 'Terceros con cobros/pagos en metálico > 6.000 €', humanLabel: 'Casilla obligatoria de importes en efectivo superiores a 6.000 € anuales', value: d.metalicoCount || 0, isCount: true }
    ]);
  }

  // ============================================================
  // 3. MODELO 369 — VENTANILLA ÚNICA OSS (E-COMMERCE B2C UE)
  // ============================================================

  function getM369StorageKey(year, quarter) {
    return `autogest_m369_manual_${getActiveProfileIdSafe()}_${year}_${quarter}`;
  }

  function getM369ManualEntries(year, quarter) {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(getM369StorageKey(year, quarter));
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) { return []; }
  }

  function saveM369ManualEntries(year, quarter, list) {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(getM369StorageKey(year, quarter), JSON.stringify(list || []));
  }

  function getM369CountryRate(code) {
    const entry = EU_COUNTRY_MAP.get(String(code || '').toUpperCase());
    return entry ? entry.vat : 21;
  }

  function calculateModelo369QuarterData(allDocs, prof, selYear, selQuarter, manualQuarterEntries = null) {
    const p = prof || getActiveProfileSafe();
    const { year, quarter } = getSelectedYearQuarter(selYear, selQuarter);
    const ossEnabled = Boolean(p && p.ossEnabled);

    // Calcular volumen anual B2C intracomunitario en año en curso y año anterior (umbral único 10.000 € UE)
    let annualUeB2CVolume = 0;
    let prevYearUeB2CVolume = 0;
    const quarterItems = [];

    (allDocs || []).forEach(doc => {
      if (doc.type !== 'factura' || doc.isOmitted || doc.anulada) return;
      const parts = parseDocParts(doc.fecha, false);
      if (!parts || (parts.year !== year && parts.year !== (year - 1))) return;
      const country = String(doc.ossCountry || '').trim().toUpperCase();
      const isEuDest = EU_COUNTRY_MAP.has(country);
      const isOssDoc = Boolean(doc.isOssSale && country && country !== 'ES');
      const isB2CEuByCountry = Boolean(isEuDest && doc.exencionIvaKey !== 'art25_intracomunitario' && doc.exencionIvaKey !== 'art21_exportacion');
      const totals = computeInvoiceTotals(doc);

      if (isOssDoc || isB2CEuByCountry) {
        if (parts.year === year) annualUeB2CVolume = round2(annualUeB2CVolume + totals.base);
        else prevYearUeB2CVolume = round2(prevYearUeB2CVolume + totals.base);
      }
      if (parts.year === year && isOssDoc && getQuarterFromMonth(parts.month) === quarter) {
        const rate = (Array.isArray(doc.partidas) && doc.partidas[0] && doc.partidas[0].iva !== undefined)
          ? (parseFloat(doc.partidas[0].iva) || 0)
          : (parseFloat(doc.ivaRate) || getM369CountryRate(country));
        quarterItems.push({
          source: 'invoice',
          id: doc.id,
          fecha: doc.fecha,
          ref: doc.num || 'Factura',
          cliente: doc.cliente || 'Consumidor Final UE',
          country,
          countryName: (EU_COUNTRY_MAP.get(country) || {}).name || country,
          vatRate: rate,
          base: totals.base,
          iva: totals.iva
        });
      }
    });

    // Sumar registros manuales de todos los trimestres del año actual y del anterior para el umbral 10.000€
    for (let qIdx = 1; qIdx <= 4; qIdx++) {
      const qEntries = (qIdx === quarter && Array.isArray(manualQuarterEntries))
        ? manualQuarterEntries
        : getM369ManualEntries(year, qIdx);
      qEntries.forEach(ent => {
        const c = String(ent.country || '').toUpperCase();
        const b = round2(ent.base || 0);
        const r = round2(ent.vatRate || getM369CountryRate(c));
        const iv = ent.iva !== undefined ? round2(ent.iva) : round2(b * (r / 100));
        annualUeB2CVolume = round2(annualUeB2CVolume + b);
        if (qIdx === quarter) {
          quarterItems.push({
            source: 'manual',
            id: ent.id,
            fecha: `${year}-T${quarter}`,
            ref: ent.concepto || 'Resumen E-commerce',
            cliente: 'Ventas B2C Marketplace / Web',
            country: c,
            countryName: (EU_COUNTRY_MAP.get(c) || {}).name || c,
            vatRate: r,
            base: b,
            iva: iv
          });
        }
      });

      const prevQEntries = getM369ManualEntries(year - 1, qIdx);
      prevQEntries.forEach(ent => {
        prevYearUeB2CVolume = round2(prevYearUeB2CVolume + round2(ent.base || 0));
      });
    }

    const byCountryMap = new Map();
    quarterItems.forEach(it => {
      const key = `${it.country}|${it.vatRate}`;
      if (!byCountryMap.has(key)) {
        byCountryMap.set(key, {
          country: it.country,
          countryName: it.countryName,
          vatRate: it.vatRate,
          base: 0,
          iva: 0,
          opsCount: 0
        });
      }
      const g = byCountryMap.get(key);
      g.base = round2(g.base + it.base);
      g.iva = round2(g.iva + it.iva);
      g.opsCount += 1;
    });

    const byCountry = Array.from(byCountryMap.values()).sort((a, b) => b.iva - a.iva);
    const totalBase = round2(byCountry.reduce((s, r) => s + r.base, 0));
    const totalIva = round2(byCountry.reduce((s, r) => s + r.iva, 0));
    const thresholdExceeded = annualUeB2CVolume > OSS_EU_THRESHOLD || prevYearUeB2CVolume > OSS_EU_THRESHOLD;
    const appliesToUser = ossEnabled || thresholdExceeded || quarterItems.length > 0 || annualUeB2CVolume > 0;

    return {
      year,
      quarter,
      ossEnabled,
      threshold: OSS_EU_THRESHOLD,
      annualUeB2CVolume,
      prevYearUeB2CVolume,
      thresholdExceeded,
      appliesToUser,
      items: quarterItems,
      byCountry,
      totalBase,
      totalIva
    };
  }

  function onM369ManualCountryChange() {
    if (typeof document === 'undefined') return;
    const cEl = document.getElementById('m369-man-country');
    const rEl = document.getElementById('m369-man-rate');
    if (cEl && rEl) {
      rEl.value = String(getM369CountryRate(cEl.value));
    }
  }

  function addM369ManualEntryFromUI() {
    if (typeof document === 'undefined') return;
    const { year, quarter } = getSelectedYearQuarter();
    const country = String(document.getElementById('m369-man-country')?.value || 'FR').toUpperCase();
    const vatRate = parseFloat(document.getElementById('m369-man-rate')?.value) || getM369CountryRate(country);
    const base = round2(parseFloat(document.getElementById('m369-man-base')?.value) || 0);
    const concepto = String(document.getElementById('m369-man-concepto')?.value || 'Resumen OSS B2C').trim();
    if (base <= 0) {
      if (typeof globalScope.showToast === 'function') globalScope.showToast('Introduce una base imponible mayor que 0 €.');
      return;
    }
    const list = getM369ManualEntries(year, quarter);
    list.push({
      id: Date.now(),
      country,
      vatRate,
      base,
      iva: round2(base * (vatRate / 100)),
      concepto
    });
    saveM369ManualEntries(year, quarter, list);
    if (document.getElementById('m369-man-base')) document.getElementById('m369-man-base').value = '';
    if (document.getElementById('m369-man-concepto')) document.getElementById('m369-man-concepto').value = '';
    updateModelo369();
    if (typeof globalScope.renderFiscalDetails === 'function') globalScope.renderFiscalDetails();
  }

  function deleteM369ManualEntry(id) {
    const { year, quarter } = getSelectedYearQuarter();
    const list = getM369ManualEntries(year, quarter).filter(x => String(x.id) !== String(id));
    saveM369ManualEntries(year, quarter, list);
    updateModelo369();
    if (typeof globalScope.renderFiscalDetails === 'function') globalScope.renderFiscalDetails();
  }

  function updateModelo369(selYear, selQuarter) {
    const prof = getActiveProfileSafe();
    const { year, quarter } = getSelectedYearQuarter(selYear, selQuarter);
    const data = calculateModelo369QuarterData(getInvoicesArray(), prof, year, quarter);

    if (typeof document !== 'undefined') {
      const banner = document.getElementById('m369-threshold-banner');
      if (banner) {
        const pct = Math.min(100, Math.round((data.annualUeB2CVolume / OSS_EU_THRESHOLD) * 100));
        const prevNote = data.prevYearUeB2CVolume > OSS_EU_THRESHOLD
          ? ` (superado en ${year - 1}: ${safeEur(data.prevYearUeB2CVolume)} €)`
          : '';
        if (data.thresholdExceeded || data.ossEnabled) {
          banner.style.background = 'rgba(37, 99, 235, 0.08)';
          banner.style.borderLeftColor = 'var(--primary)';
          banner.innerHTML = `<strong>🇪🇺 Régimen Ventanilla Única OSS Activo${prevNote}:</strong> Ventas B2C UE en ${year}: <strong>${safeEur(data.annualUeB2CVolume)} €</strong> / 10.000,00 € (${pct}%). Las facturas marcadas OSS se liquidan aquí por país de consumo y pasan solo como informativas a la Casilla [123] del Modelo 303.`;
        } else {
          banner.style.background = 'rgba(16, 185, 129, 0.08)';
          banner.style.borderLeftColor = 'var(--success)';
          banner.innerHTML = `<strong>🇪🇺 Monitor Umbral Único UE (10.000 € entre ${year - 1} y ${year}):</strong> Llevas <strong>${safeEur(data.annualUeB2CVolume)} €</strong> en ${year} (${pct}% del límite comunitario; ${year - 1}: ${safeEur(data.prevYearUeB2CVolume)} €). Mientras no lo superes ni optes por OSS, puedes seguir facturando con IVA español en tu Modelo 303.`;
        }
      }

      const baseEl = document.getElementById('m369-total-base');
      if (baseEl) baseEl.textContent = `${safeEur(data.totalBase)} €`;
      const resEl = document.getElementById('m369-resultado');
      if (resEl) {
        resEl.textContent = `${safeEur(data.totalIva)} €`;
        resEl.style.color = data.totalIva > 0 ? 'var(--danger)' : 'var(--text-main)';
      }

      const byCountryBody = document.getElementById('m369-country-body');
      if (byCountryBody) {
        if (data.byCountry.length === 0) {
          byCountryBody.innerHTML = `<tr><td colspan="5" style="padding:12px; text-align:center; color:var(--text-dim);">Sin entregas B2C OSS en el trimestre ${year}-${quarter}T.</td></tr>`;
        } else {
          byCountryBody.innerHTML = data.byCountry.map(c => `
            <tr style="border-bottom:1px solid var(--border-color);">
              <td style="padding:7px 6px;"><strong>${safeEsc(c.country)}</strong> · ${safeEsc(c.countryName)}</td>
              <td style="padding:7px 6px; text-align:center;">${c.opsCount}</td>
              <td style="padding:7px 6px; text-align:right;">${c.vatRate}%</td>
              <td style="padding:7px 6px; text-align:right;">${safeEur(c.base)} €</td>
              <td style="padding:7px 6px; text-align:right; font-weight:700;">${safeEur(c.iva)} €</td>
            </tr>
          `).join('');
        }
      }

      const manBody = document.getElementById('m369-manual-body');
      if (manBody) {
        const manItems = data.items.filter(x => x.source === 'manual');
        if (manItems.length === 0) {
          manBody.innerHTML = `<tr><td colspan="5" style="padding:10px; text-align:center; color:var(--text-dim);">Sin lotes manuales añadidos en este trimestre.</td></tr>`;
        } else {
          manBody.innerHTML = manItems.map(m => `
            <tr style="border-bottom:1px solid var(--border-color);">
              <td style="padding:6px;">${safeEsc(m.country)} · ${safeEsc(m.ref)}</td>
              <td style="padding:6px; text-align:right;">${m.vatRate}%</td>
              <td style="padding:6px; text-align:right;">${safeEur(m.base)} €</td>
              <td style="padding:6px; text-align:right; font-weight:700;">${safeEur(m.iva)} €</td>
              <td style="padding:6px; text-align:center;"><button type="button" data-id="${safeEsc(m.id)}" onclick="deleteM369ManualEntry(this.dataset.id)" style="background:none; border:none; color:#ef4444; cursor:pointer; font-weight:700;">✕</button></td>
            </tr>
          `).join('');
        }
      }

      if (typeof globalScope.refreshAeatGuideIfOpen === 'function') {
        globalScope.refreshAeatGuideIfOpen('m369');
      } else {
        const gPane = document.getElementById('tax-pane-guide-m369');
        if (gPane && gPane.style.display !== 'none' && typeof globalScope.renderAeatGuidePane === 'function') {
          globalScope.renderAeatGuidePane('m369');
        }
      }
    }
    return data;
  }

  function exportModelo369CSV() {
    const data = updateModelo369();
    const headers = ['Periodo', 'Código País UE', 'Estado Miembro Consumo', 'Tipo IVA (%)', 'Base Imponible (€)', 'Cuota IVA (€)', 'Operaciones'];
    const rows = data.byCountry.map(c => [
      `${data.year}-T${data.quarter}`,
      c.country,
      c.countryName,
      c.vatRate,
      round2(c.base),
      round2(c.iva),
      c.opsCount
    ]);
    downloadCsvFile(`Modelo_369_OSS_${data.year}_T${data.quarter}.csv`, headers, rows, 'BORRADOR ORIENTATIVO M369 OSS — Revisar tipos de IVA por país de destino antes de presentar en Sede AEAT.');
  }

  function getM369Casillas(mockData = null) {
    const d = mockData || updateModelo369();
    const p1 = 'Ventanilla Única Régimen de la Unión (OSS)';
    const rows = [
      { box: 'EST', aeatPage: p1, officialLabel: 'Estados miembros de consumo declarados', humanLabel: 'Número de países UE con IVA de destino en el trimestre', value: (d.byCountry || []).length, isCount: true },
      { box: 'BASE', aeatPage: p1, officialLabel: 'Total Base Imponible operaciones OSS', humanLabel: 'Suma de ventas B2C intracomunitarias del trimestre', value: d.totalBase || 0 },
      { box: 'TOTAL', aeatPage: p1, officialLabel: 'Importe total de IVA a ingresar (Modelo 369)', humanLabel: 'Total cuotas de IVA recaudadas por cuenta de los Estados UE', value: d.totalIva || 0 }
    ];
    (d.byCountry || []).forEach(c => {
      rows.push({
        box: `${c.country}-${c.vatRate}%`,
        aeatPage: `Desglose País: ${c.countryName}`,
        officialLabel: `Tipo aplicable ${c.vatRate}% · Base ${safeEur(c.base)} €`,
        humanLabel: `Cuota IVA destino a declarar para ${c.countryName}`,
        value: c.iva
      });
    });
    return formatCasillaRows(rows);
  }

  // ============================================================
  // 4. MODELO 184 — ENTIDADES EN ATRIBUCIÓN DE RENTAS (CB / SC)
  // ============================================================

  function getCbComuneros(prof) {
    const p = prof || getActiveProfileSafe();
    return Array.isArray(p.cbComuneros) ? p.cbComuneros.map(c => Object.assign({}, c)) : [];
  }

  function saveCbComuneros(list) {
    const prof = getActiveProfileSafe();
    const cleaned = (list || []).map(c => ({
      id: c.id || Date.now() + Math.floor(Math.random() * 1000),
      nombre: String(c.nombre || '').trim(),
      nif: String(c.nif || '').trim().toUpperCase(),
      porcentaje: round2(parseFloat(c.porcentaje) || 0),
      clave: c.clave || 'D' // Clave D: Actividades Económicas
    }));
    if (typeof globalScope.saveProfile === 'function') {
      const updated = Object.assign({}, prof, { cbComuneros: cleaned });
      globalScope.saveProfile(updated);
    }
    return cleaned;
  }

  function computeAnnualCapExAmort(g, prof, targetYear) {
    const amortPct = parseFloat(g.amortPct) || 0;
    if (amortPct <= 0) return 0;
    const parts = parseDocParts(g.fecha, true);
    if (!parts || parts.year > targetYear) return 0;
    const rawCost = typeof globalScope.getGastoRawCostForIrpf === 'function'
      ? globalScope.getGastoRawCostForIrpf(g, prof)
      : (parseFloat(g.bruto !== undefined ? g.bruto : g.base) || 0);
    const multIrpf = typeof globalScope.getGastoTaxMultipliers === 'function'
      ? (globalScope.getGastoTaxMultipliers(g).multiplierIRPF || 1)
      : 1;
    const effectiveCost = round2(rawCost * multIrpf);
    if (effectiveCost <= 0) return 0;

    const isLeap = (y) => (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0));
    const dayMs = 86400000;
    const purchaseDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
    const annualFull = effectiveCost * (amortPct / 100);
    if (annualFull <= 0) return 0;

    let cumulativePrior = 0;
    for (let y = parts.year; y < targetYear; y++) {
      const yStart = new Date(Date.UTC(y, 0, 1));
      const yEnd = new Date(Date.UTC(y, 11, 31));
      const activeStart = purchaseDate > yStart ? purchaseDate : yStart;
      if (activeStart <= yEnd) {
        const activeDays = Math.floor((yEnd - activeStart) / dayMs) + 1;
        cumulativePrior += annualFull * (activeDays / (isLeap(y) ? 366 : 365));
      }
    }
    const remaining = Math.max(0, round2(effectiveCost - cumulativePrior));
    if (remaining <= 0) return 0;

    const tStart = new Date(Date.UTC(targetYear, 0, 1));
    const tEnd = new Date(Date.UTC(targetYear, 11, 31));
    const activeStartT = purchaseDate > tStart ? purchaseDate : tStart;
    if (activeStartT > tEnd) return 0;
    const activeDaysT = Math.floor((tEnd - activeStartT) / dayMs) + 1;
    return Math.min(remaining, round2(annualFull * (activeDaysT / (isLeap(targetYear) ? 366 : 365))));
  }

  function calculateModelo184AnnualData(allDocs, allGastos, prof, selYear) {
    const p = prof || getActiveProfileSafe();
    const year = parseInt(selYear, 10) || new Date().getFullYear();

    let ingresosTotales = 0;
    let retencionesSoportadas = 0;
    (allDocs || []).forEach(doc => {
      if (doc.type !== 'factura' || doc.isOmitted || doc.anulada) return;
      const parts = parseDocParts(doc.fecha, false);
      if (!parts || parts.year !== year) return;
      const totals = computeInvoiceTotals(doc);
      ingresosTotales = round2(ingresosTotales + totals.base);
      retencionesSoportadas = round2(retencionesSoportadas + totals.irpfAmt);
    });

    let gastosDeducibles = 0;
    (allGastos || []).forEach(g => {
      if (g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal' || g.categoria === 'tributos') return;
      const multIrpf = typeof globalScope.getGastoTaxMultipliers === 'function'
        ? (globalScope.getGastoTaxMultipliers(g).multiplierIRPF || 1)
        : 1;
      const isInv = g.tipo === 'inversion' || g.plazoTipo === 'leasing';

      if (g.isVirtualParent && g.plazoNum > 0) {
        if (g.plazoTipo === 'prestamo' || g.plazoTipo === 'leasing') {
          if (isInv && g.plazoTipo !== 'renting' && g.amortPct > 0) {
            gastosDeducibles = round2(gastosDeducibles + computeAnnualCapExAmort(g, p, year));
          }
          const interestPerInst = (parseFloat(g.plazoInteresTotal) || 0) / g.plazoNum;
          if (interestPerInst > 0) {
            for (let i = 0; i < g.plazoNum; i++) {
              const instDateStr = typeof globalScope.calculateInstallmentDate === 'function'
                ? globalScope.calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo)
                : g.fecha;
              const iParts = parseDocParts(instDateStr, true);
              if (iParts && iParts.year === year) {
                gastosDeducibles = round2(gastosDeducibles + round2(interestPerInst * multIrpf));
              }
            }
          }
        } else {
          const rawTotal = typeof globalScope.getGastoRawCostForIrpf === 'function'
            ? globalScope.getGastoRawCostForIrpf(g, p)
            : (parseFloat(g.bruto !== undefined ? g.bruto : g.base) || 0);
          const perInst = rawTotal / g.plazoNum;
          for (let i = 0; i < g.plazoNum; i++) {
            const instDateStr = typeof globalScope.calculateInstallmentDate === 'function'
              ? globalScope.calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo)
              : g.fecha;
            const iParts = parseDocParts(instDateStr, true);
            if (iParts && iParts.year === year) {
              gastosDeducibles = round2(gastosDeducibles + round2(perInst * multIrpf));
            }
          }
        }
        return;
      }

      if (g.tipo === 'inversion' && g.amortPct > 0) {
        gastosDeducibles = round2(gastosDeducibles + computeAnnualCapExAmort(g, p, year));
      } else {
        const parts = parseDocParts(g.fecha, true);
        if (!parts || parts.year !== year) return;
        const rawCost = typeof globalScope.getGastoRawCostForIrpf === 'function'
          ? globalScope.getGastoRawCostForIrpf(g, p)
          : (parseFloat(g.bruto !== undefined ? g.bruto : g.base) || 0);
        gastosDeducibles = round2(gastosDeducibles + round2(rawCost * multIrpf));
      }
    });

    const rendimientoNeto = round2(ingresosTotales - gastosDeducibles);
    const comuneros = getCbComuneros(p);
    const totalPct = round2(comuneros.reduce((s, c) => s + (parseFloat(c.porcentaje) || 0), 0));
    const pctValid = comuneros.length > 0 && Math.abs(totalPct - 100) < 0.05;
    const missingNifCount = comuneros.filter(c => !c.nif).length;

    const atribuciones = comuneros.map(c => {
      const pct = round2(parseFloat(c.porcentaje) || 0);
      const factor = pct / 100;
      return {
        id: c.id,
        nombre: c.nombre || 'Comunero',
        nif: c.nif || '',
        porcentaje: pct,
        clave: c.clave || 'D',
        ingresosAtribuidos: round2(ingresosTotales * factor),
        gastosAtribuidos: round2(gastosDeducibles * factor),
        rendimientoAtribuido: round2(rendimientoNeto * factor),
        retencionAtribuida: round2(retencionesSoportadas * factor)
      };
    });

    return {
      year,
      ingresosTotales,
      gastosDeducibles,
      rendimientoNeto,
      retencionesSoportadas,
      comuneros: atribuciones,
      totalPct,
      pctValid,
      missingNifCount
    };
  }

  function addCbComuneroFromUI() {
    if (typeof document === 'undefined') return;
    const nombre = String(document.getElementById('m184-com-nombre')?.value || '').trim();
    const nif = String(document.getElementById('m184-com-nif')?.value || '').trim().toUpperCase();
    const porcentaje = parseFloat(document.getElementById('m184-com-pct')?.value) || 0;

    if (!nombre || porcentaje <= 0 || porcentaje > 100) {
      if (typeof globalScope.showToast === 'function') globalScope.showToast('Indica el nombre del comunero y un % válido (1-100).');
      return;
    }

    const list = getCbComuneros();
    list.push({ id: Date.now(), nombre, nif, porcentaje, clave: 'D' });
    saveCbComuneros(list);

    if (document.getElementById('m184-com-nombre')) document.getElementById('m184-com-nombre').value = '';
    if (document.getElementById('m184-com-nif')) document.getElementById('m184-com-nif').value = '';
    if (document.getElementById('m184-com-pct')) document.getElementById('m184-com-pct').value = '';
    updateModelo184();
    if (typeof globalScope.renderFiscalDetails === 'function') globalScope.renderFiscalDetails();
  }

  function deleteCbComunero(id) {
    const list = getCbComuneros().filter(c => String(c.id) !== String(id));
    saveCbComuneros(list);
    updateModelo184();
    if (typeof globalScope.renderFiscalDetails === 'function') globalScope.renderFiscalDetails();
  }

  function updateModelo184(selYear) {
    const prof = getActiveProfileSafe();
    const { year } = getSelectedYearQuarter(selYear, 4);
    const data = calculateModelo184AnnualData(getInvoicesArray(), getGastosArray(), prof, year);

    if (typeof document !== 'undefined') {
      const yEl = document.getElementById('m184-year-label');
      if (yEl) yEl.textContent = String(year);
      const ingEl = document.getElementById('m184-ingresos');
      if (ingEl) ingEl.textContent = `${safeEur(data.ingresosTotales)} €`;
      const gasEl = document.getElementById('m184-gastos');
      if (gasEl) gasEl.textContent = `${safeEur(data.gastosDeducibles)} €`;
      const rnEl = document.getElementById('m184-rendimiento-neto');
      if (rnEl) {
        rnEl.textContent = `${safeEur(data.rendimientoNeto)} €`;
        rnEl.style.color = data.rendimientoNeto >= 0 ? 'var(--primary)' : 'var(--danger)';
      }
      const retEl = document.getElementById('m184-retenciones');
      if (retEl) retEl.textContent = `${safeEur(data.retencionesSoportadas)} €`;

      const warnEl = document.getElementById('m184-validation-banner');
      if (warnEl) {
        if (data.comuneros.length === 0) {
          warnEl.style.display = 'block';
          warnEl.innerHTML = '⚠️ <strong>Sin comuneros/socios registrados.</strong> Añade al menos 2 partícipes cuya participación sume exactamente el 100% para atribuir el rendimiento en el Modelo 184.';
        } else if (!data.pctValid || data.missingNifCount > 0) {
          warnEl.style.display = 'block';
          const partsMsg = [];
          if (!data.pctValid) partsMsg.push(`la suma actual de participaciones es <strong>${data.totalPct}%</strong> (debe ser <strong>100%</strong>)`);
          if (data.missingNifCount > 0) partsMsg.push(`falta el NIF en <strong>${data.missingNifCount} comunero(s)</strong>`);
          warnEl.innerHTML = `⚠️ <strong>Atribución incompleta:</strong> ${partsMsg.join(' y ')}.`;
        } else {
          warnEl.style.display = 'none';
        }
      }

      const tbody = document.getElementById('m184-comuneros-body');
      if (tbody) {
        if (data.comuneros.length === 0) {
          tbody.innerHTML = `<tr><td colspan="6" style="padding:12px; text-align:center; color:var(--text-dim);">Sin partícipes configurados. Usa el formulario superior para añadir los comuneros.</td></tr>`;
        } else {
          tbody.innerHTML = data.comuneros.map(c => `
            <tr style="border-bottom:1px solid var(--border-color);">
              <td style="padding:7px 6px;"><strong>${safeEsc(c.nombre)}</strong><div style="font-size:10.5px; color:${c.nif ? 'var(--text-dim)' : '#ef4444'};">${safeEsc(c.nif || 'Falta NIF')}</div></td>
              <td style="padding:7px 6px; text-align:center; font-weight:700;">${c.porcentaje}%</td>
              <td style="padding:7px 6px; text-align:right;">${safeEur(c.ingresosAtribuidos)} €</td>
              <td style="padding:7px 6px; text-align:right; font-weight:800; color:var(--primary);">${safeEur(c.rendimientoAtribuido)} €</td>
              <td style="padding:7px 6px; text-align:right;">${safeEur(c.retencionAtribuida)} €</td>
              <td style="padding:7px 6px; text-align:center;"><button type="button" data-id="${safeEsc(c.id)}" onclick="deleteCbComunero(this.dataset.id)" style="background:none; border:none; color:#ef4444; cursor:pointer; font-weight:700;">✕</button></td>
            </tr>
          `).join('');
        }
      }

      if (typeof globalScope.refreshAeatGuideIfOpen === 'function') {
        globalScope.refreshAeatGuideIfOpen('m184');
      } else {
        const gPane = document.getElementById('tax-pane-guide-m184');
        if (gPane && gPane.style.display !== 'none' && typeof globalScope.renderAeatGuidePane === 'function') {
          globalScope.renderAeatGuidePane('m184');
        }
      }
    }
    return data;
  }

  function exportModelo184CSV() {
    const data = updateModelo184();
    const headers = ['Ejercicio', 'NIF Comunero', 'Nombre Partícipe', '% Participación', 'Clave Renta', 'Ingresos Atribuidos (€)', 'Gastos Atribuidos (€)', 'Rendimiento Neto Atribuido (€)', 'Retenciones Atribuidas (€)'];
    const rows = data.comuneros.map(c => [
      data.year,
      c.nif || '',
      c.nombre,
      c.porcentaje,
      'D (Actividades Económicas)',
      c.ingresosAtribuidos,
      c.gastosAtribuidos,
      c.rendimientoAtribuido,
      c.retencionAtribuida
    ]);
    downloadCsvFile(`Modelo_184_${data.year}_Atribucion_Rentas.csv`, headers, rows, 'BORRADOR INFORMATIVO M184 — Plazo de presentación 1 al 31 de enero (Año+1). Comprobar porcentajes antes de remitir a AEAT.');
  }

  function getM184Casillas(mockData = null) {
    const d = mockData || updateModelo184();
    const p1 = 'Modelo 184 · Resumen Rentas Entidad en Atribución (Sección E)';
    const rows = [
      { box: 'ING', aeatPage: p1, officialLabel: 'Ingresos íntegros computables de la entidad', humanLabel: 'Total facturación neta de la CB / Sociedad Civil', value: d.ingresosTotales || 0 },
      { box: 'GAS', aeatPage: p1, officialLabel: 'Gastos fiscalmente deducibles de la entidad', humanLabel: 'Gastos operativos y amortizaciones del ejercicio', value: d.gastosDeducibles || 0 },
      { box: 'RN', aeatPage: p1, officialLabel: 'Rendimiento Neto Atribuible (Clave D)', humanLabel: 'Beneficio neto total a repartir entre comuneros', value: d.rendimientoNeto || 0 },
      { box: 'RET', aeatPage: p1, officialLabel: 'Retenciones e ingresos a cuenta soportados', humanLabel: 'IRPF retenido por clientes a distribuir según porcentaje', value: d.retencionesSoportadas || 0 }
    ];
    (d.comuneros || []).forEach((c, idx) => {
      rows.push({
        box: `SOC-${idx + 1}`,
        aeatPage: `Atribución Comunero: ${c.nombre} (${c.porcentaje}%)`,
        officialLabel: `Clave D · NIF ${c.nif || 'Pendiente'}`,
        humanLabel: `Rendimiento neto atribuido (Retención atribuida: ${safeEur(c.retencionAtribuida)} €)`,
        value: c.rendimientoAtribuido
      });
    });
    return formatCasillaRows(rows);
  }

  // ============================================================
  // 5. REGISTRO EN GUÍAS AEAT & UPDATERS EXTENSIBLES
  // ============================================================

  function registerFase2ModelsAndGuides() {
    const guideObj = typeof AEAT_MODELS_GUIDE !== 'undefined'
      ? AEAT_MODELS_GUIDE
      : globalScope.AEAT_MODELS_GUIDE;
    if (guideObj && typeof guideObj === 'object') {
      guideObj.m131 = {
        title: 'Modelo 131 · Pago Fraccionado IRPF en Estimación Objetiva (Módulos)',
        urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G602.shtml',
        preguntasPrevias: [
          {
            pregunta: '¿Tienes trabajadores asalariados en nómina?',
            badge: '2% (0 emp.) · 3% (1) · 4% (≥2)',
            explicacion: 'El porcentaje de la Casilla [02] depende del personal asalariado al inicio del ejercicio según el Art. 110.1 RIRPF. En agrarias/REAGP se aplica el 2% en Casillas [05]/[06] incluyendo compensaciones percibidas.'
          },
          {
            pregunta: '¿Superaste los límites de exclusión el año anterior?',
            badge: '250.000€ / 125.000€ a empresas',
            explicacion: 'Si facturaste más de 125.000 € a empresas/autónomos o más de 250.000 € totales en el ejercicio anterior, pasas obligatoriamente a Estimación Directa (Modelo 130). Las pérdidas de trimestres anteriores del año se compensan en [11].'
          }
        ],
        getCasillas: (mockData) => getM131Casillas(mockData),
        alertasClave: [
          { tipo: 'info', titulo: 'Recargo de Equivalencia compatible', texto: 'Si eres comerciante minorista en Módulos + Recargo de Equivalencia, no presentas Modelo 303 y solo liquidas este Modelo 131 trimestralmente.' },
          { tipo: 'info', titulo: 'Agrícolas y REAGP en Casillas [05]-[06]', texto: 'Las actividades agrarias/pesca aplican el 2% sobre ingresos trimestrales (Casilla [05]), sumando compensaciones REAGP percibidas.' }
        ]
      };

      guideObj.m347 = {
        title: 'Modelo 347 · Declaración Anual de Operaciones con Terceras Personas',
        urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GI27.shtml',
        preguntasPrevias: [
          {
            pregunta: '¿Qué plazo tiene el Modelo 347?',
            badge: '1 al 28 de Febrero (Año+1)',
            explicacion: 'Es una declaración informativa anual sin ingreso. Se presenta durante todo el mes de febrero respecto a las operaciones del año natural anterior.'
          },
          {
            pregunta: '¿Qué importes obligan a declarar?',
            badge: '> 3.005,06 € (IVA incl.) · > 6.000 € Metálico',
            explicacion: 'Declara cada tercero (Clave B clientes / Clave A proveedores) con total anual > 3.005,06 € desglosado por trimestres, más cualquier cobro en metálico > 6.000 €.'
          }
        ],
        getCasillas: (mockData) => getM347Casillas(mockData),
        alertasClave: [
          { tipo: 'warning', titulo: 'Exclusiones ya filtradas por Autogest', texto: 'No debes incluir facturas con retención IRPF (ya van en Modelo 190/M180) ni operaciones UE/Exportaciones (Modelo 349 / 369).' },
          { tipo: 'danger', titulo: 'Límite legal pagos en efectivo ≥ 1.000 € (Ley 11/2021)', texto: 'Aunque el Modelo 347 solo exige declarar la casilla de metálico a partir de 6.000 €, la Ley 11/2021 prohíbe pagar o cobrar en efectivo ≥ 1.000 € cuando intervenga un empresario o profesional (sanción del 25%).' }
        ]
      };

      guideObj.m369 = {
        title: 'Modelo 369 · Ventanilla Única IVA (OSS - Régimen de la Unión)',
        urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G414.shtml',
        preguntasPrevias: [
          {
            pregunta: '¿Cuándo es obligatorio el Modelo 369 OSS?',
            badge: 'Umbral > 10.000 € (Año actual o anterior)',
            explicacion: 'Cuando tus ventas online o servicios digitales a particulares (B2C) de otros países de la UE superaron 10.000 € en el año anterior o en el año en curso, debes repercutir el IVA del país del comprador e ingresarlo aquí.'
          },
          {
            pregunta: '¿Plazo de presentación especial OSS?',
            badge: 'Último día del mes siguiente',
            explicacion: 'A diferencia del M303 (día 20), el Modelo 369 vence el último día natural del mes siguiente al trimestre (30 abr, 31 jul, 31 oct, 31 ene).'
          }
        ],
        getCasillas: (mockData) => getM369Casillas(mockData),
        alertasClave: [
          { tipo: 'info', titulo: 'Sin doble imposición con el Modelo 303', texto: 'Las facturas marcadas como Ventanilla Única OSS se excluyen automáticamente del IVA devengado nacional de tu Modelo 303 y pasan únicamente como informativas a la Casilla [123].' }
        ]
      };

      guideObj.m184 = {
        title: 'Modelo 184 · Entidades en Atribución de Rentas (CB / Sociedades Civiles)',
        urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GI31.shtml',
        preguntasPrevias: [
          {
            pregunta: '¿Quién y cuándo presenta el Modelo 184?',
            badge: '1 al 31 de Enero (Año+1)',
            explicacion: 'Todas las Comunidades de Bienes (CB) y Sociedades Civiles sin objeto mercantil que ejerzan actividad económica (plazo legal del 1 al 31 de enero desde la Orden HFP/1106/2017). Es informativa y atribuye el resultado a cada comunero.'
          },
          {
            pregunta: '¿Pagan IRPF las Comunidades de Bienes directamente?',
            badge: 'No · Tributan los Comuneros',
            explicacion: 'La entidad atribuye el beneficio y las retenciones según el porcentaje de participación en escritura, y cada socio declara su parte en su propio Modelo 130 y Renta (M100).'
          }
        ],
        getCasillas: (mockData) => getM184Casillas(mockData),
        alertasClave: [
          { tipo: 'warning', titulo: 'Cuadre estricto al 100%', texto: 'La suma de los porcentajes de todos los comuneros o herederos debe igualar exactamente el 100,00% antes de exportar o presentar en Sede.' },
          { tipo: 'danger', titulo: 'Sociedades Civiles con objeto mercantil (Art. 7.1.a LIS)', texto: 'Si tu Sociedad Civil realiza actividad mercantil (comercio, hostelería, servicios empresariales) y no es profesional/agraria pura, tributa por Impuesto sobre Sociedades (Modelos 200/202), NO por Modelo 184.' }
        ]
      };
    }

    globalScope._EXTRA_TAX_MODEL_UPDATERS = Object.assign({}, globalScope._EXTRA_TAX_MODEL_UPDATERS || {}, {
      m131: () => updateModelo131(),
      m347: () => updateModelo347(),
      m369: () => updateModelo369(),
      m184: () => updateModelo184()
    });
  }

  registerFase2ModelsAndGuides();

  // Exportación global
  globalScope.MODULOS_ACTIVITY_PRESETS = MODULOS_ACTIVITY_PRESETS;
  globalScope.EU_OSS_COUNTRIES = EU_OSS_COUNTRIES;
  globalScope.getM369CountryRate = getM369CountryRate;

  globalScope.getModulosRateByEmployees = getModulosRateByEmployees;
  globalScope.calculateModelo131QuarterData = calculateModelo131QuarterData;
  globalScope.updateModelo131 = updateModelo131;
  globalScope.recalcModelo131 = recalcModelo131;
  globalScope.onM131ActivityOrEmployeesChange = onM131ActivityOrEmployeesChange;
  globalScope.saveModelo131ToProfile = saveModelo131ToProfile;
  globalScope.getM131Casillas = getM131Casillas;

  globalScope.calculateModelo347AnnualData = calculateModelo347AnnualData;
  globalScope.updateModelo347 = updateModelo347;
  globalScope.exportModelo347CSV = exportModelo347CSV;
  globalScope.getM347Casillas = getM347Casillas;

  globalScope.getM369ManualEntries = getM369ManualEntries;
  globalScope.saveM369ManualEntries = saveM369ManualEntries;
  globalScope.calculateModelo369QuarterData = calculateModelo369QuarterData;
  globalScope.onM369ManualCountryChange = onM369ManualCountryChange;
  globalScope.addM369ManualEntryFromUI = addM369ManualEntryFromUI;
  globalScope.deleteM369ManualEntry = deleteM369ManualEntry;
  globalScope.updateModelo369 = updateModelo369;
  globalScope.exportModelo369CSV = exportModelo369CSV;
  globalScope.getM369Casillas = getM369Casillas;

  globalScope.getCbComuneros = getCbComuneros;
  globalScope.saveCbComuneros = saveCbComuneros;
  globalScope.calculateModelo184AnnualData = calculateModelo184AnnualData;
  globalScope.addCbComuneroFromUI = addCbComuneroFromUI;
  globalScope.deleteCbComunero = deleteCbComunero;
  globalScope.updateModelo184 = updateModelo184;
  globalScope.exportModelo184CSV = exportModelo184CSV;
  globalScope.getM184Casillas = getM184Casillas;
})(typeof window !== 'undefined' ? window : globalThis);
