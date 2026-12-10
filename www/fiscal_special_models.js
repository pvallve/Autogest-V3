// ============================================================
// AUTOGEST V2 — MODELOS FISCALES ESPECIALES Y SOCIEDADES
// M309 (IVA no periódico), M202 (Pagos Frac. IS), M200 (IS Anual),
// M123 (Retenciones Capital Mobiliario 19%), M193 (Resumen Anual)
// + Helpers compartidos de tipo de operación en gastos (Interior/UE/ISP)
// ============================================================

(function (globalScope) {
  'use strict';

  const EU_VAT_PREFIXES = new Set([
    'AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'EL', 'FI',
    'FR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL',
    'PL', 'PT', 'RO', 'SE', 'SI', 'SK', 'XI'
  ]);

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
      if (typeof globalScope.getProfile === 'function') {
        return globalScope.getProfile() || {};
      }
      if (typeof globalScope.getActiveProfile === 'function') {
        return globalScope.getActiveProfile() || {};
      }
      if (globalScope.PROFILE_MANAGER && typeof globalScope.PROFILE_MANAGER.getActive === 'function') {
        return globalScope.PROFILE_MANAGER.getActive() || {};
      }
    } catch (_) { /* noop */ }
    return {};
  }

  function getActiveProfileIdSafe() {
    try {
      if (typeof localStorage !== 'undefined') {
        const storedId = localStorage.getItem('autogest_active_profile_id');
        if (storedId && storedId !== 'null') return storedId;
      }
      if (typeof globalScope.getActiveProfileId === 'function') return globalScope.getActiveProfileId() || 'legacy';
      const prof = getActiveProfileSafe();
      if (prof && prof.id) return prof.id;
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

  function parseDateParts(rawDate, isGasto) {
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
    if (/^\d{2}\/\d{2}\/\d{4}/.test(s)) {
      const [d, m, y] = s.slice(0, 10).split('/').map(Number);
      return { year: y, month: m, day: d };
    }
    return null;
  }

  function getMonthQuarter(month) {
    return Math.ceil(Number(month) / 3);
  }

  function getGastoMultipliersSafe(g) {
    if (typeof globalScope.getGastoTaxMultipliers === 'function') {
      return globalScope.getGastoTaxMultipliers(g);
    }
    const pct = g && g.deducibilidadPct != null ? Number(g.deducibilidadPct) : (g && g.deducible === false ? 0 : 100);
    const m = Math.max(0, Math.min(1, (Number.isFinite(pct) ? pct : 100) / 100));
    return { multiplierIVA: m, multiplierIRPF: m };
  }

  function getFiscalSelectionSafe() {
    const yEl = typeof document !== 'undefined'
      ? (document.getElementById('tax-year') || document.getElementById('fiscal-year-select'))
      : null;
    const qEl = typeof document !== 'undefined'
      ? (document.getElementById('tax-quarter') || document.getElementById('fiscal-quarter-select'))
      : null;
    const now = new Date();
    const year = yEl && yEl.value ? parseInt(yEl.value, 10) : now.getFullYear();
    const quarter = qEl && qEl.value ? parseInt(qEl.value, 10) : Math.ceil((now.getMonth() + 1) / 3);
    return {
      year: Number.isFinite(year) ? year : now.getFullYear(),
      quarter: Number.isFinite(quarter) && quarter >= 1 && quarter <= 4 ? quarter : 1
    };
  }

  // ============================================================
  // 1. HELPERS DE OPERACIÓN EN GASTOS (INTERIOR / UE / ISP)
  // ============================================================

  /**
   * Determina el tipo de operación fiscal de un gasto sin falsos positivos
   * por subcadenas (ej. "mueble" o "sueldo" ya no disparan lógica UE).
   * @param {Object} g
   * @returns {'interior'|'intracomunitaria'|'isp'}
   */
  function getGastoOperacionTipo(g) {
    if (!g || typeof g !== 'object') return 'interior';
    if (g.operacionTipo === 'intracomunitaria' || g.operacionTipo === 'isp' || g.operacionTipo === 'interior') {
      return g.operacionTipo;
    }
    if (g.isIntracomunitaria === true) return 'intracomunitaria';
    if (g.isIsp === true) return 'isp';

    const nif = String(g.nif || g.cif || '').trim().toUpperCase().replace(/[\s.-]/g, '');
    if (/^[A-Z]{2}[A-Z0-9]{4,}$/.test(nif)) {
      const prefix = nif.slice(0, 2);
      if (prefix !== 'ES' && EU_VAT_PREFIXES.has(prefix)) {
        return 'intracomunitaria';
      }
    }
    return 'interior';
  }

  /**
   * Devuelve el tipo de IVA teórico (auto-repercutido o soportado) aplicable al gasto.
   * Para operaciones UE/ISP devuelve g.autoIvaRate (por defecto 21%).
   * @param {Object} g
   * @returns {number}
   */
  function getGastoAutoIvaRate(g) {
    if (!g || typeof g !== 'object') return 21;
    const op = getGastoOperacionTipo(g);
    const explicitAuto = parseFloat(g.autoIvaRate);
    if (op !== 'interior') {
      return Number.isFinite(explicitAuto) && explicitAuto > 0 ? explicitAuto : 21;
    }
    if (Number.isFinite(explicitAuto) && explicitAuto >= 0) return explicitAuto;
    const rawIva = parseFloat(g.ivaRate);
    return Number.isFinite(rawIva) ? rawIva : 0;
  }

  // ============================================================
  // 2. MODELO 309 — AUTOLIQUIDACIÓN NO PERIÓDICA DE IVA
  // ============================================================

  function calculateModelo309QuarterData(year, quarter, options = {}) {
    const y = parseInt(year, 10) || new Date().getFullYear();
    const q = parseInt(quarter, 10) || 1;
    const prof = options.profile || getActiveProfileSafe();
    const gastos = Array.isArray(options.gastos) ? options.gastos : getGastosArray();

    const isRE = Boolean(prof && prof.recargoEquivalencia);
    const isIvaExemptProfile = Boolean(prof && prof.ivaEnabled === false);
    const isReagp = Boolean(prof && prof.specialCollective === 'reagp');
    const appliesByProfile = isRE || isIvaExemptProfile || isReagp;

    let baseIntra = 0;
    let cuotaIntra = 0;
    let baseIsp = 0;
    let cuotaIsp = 0;
    let recargoBase = 0;
    let recargoCuota = 0;
    const items = [];

    gastos.forEach((g) => {
      if (!g || g.anulado) return;
      const dp = parseDateParts(g.fecha, true);
      if (!dp || dp.year !== y || getMonthQuarter(dp.month) !== q) return;

      const op = getGastoOperacionTipo(g);
      if (op !== 'intracomunitaria' && op !== 'isp') return;

      const base = round2(parseFloat(g.base) || 0);
      if (base === 0) return;

      const autoRate = getGastoAutoIvaRate(g);
      const cuota = round2(base * (autoRate / 100));
      const mult = getGastoMultipliersSafe(g);

      // Si está en Recargo de Equivalencia y el gasto marca recargoPct o recargoCuota
      let reRate = parseFloat(g.recargoPct != null ? g.recargoPct : g.recargoRate);
      if (!Number.isFinite(reRate) || reRate < 0) reRate = 0;
      const reCuota = isRE
        ? (g.recargoCuota != null && Number.isFinite(parseFloat(g.recargoCuota))
          ? round2(parseFloat(g.recargoCuota))
          : (reRate > 0 ? round2(base * (reRate / 100)) : 0))
        : 0;

      if (op === 'intracomunitaria') {
        baseIntra = round2(baseIntra + base);
        cuotaIntra = round2(cuotaIntra + cuota);
      } else {
        baseIsp = round2(baseIsp + base);
        cuotaIsp = round2(cuotaIsp + cuota);
      }

      if (reCuota > 0) {
        recargoBase = round2(recargoBase + base);
        recargoCuota = round2(recargoCuota + reCuota);
      }

      items.push({
        id: g.id || '',
        fecha: g.fecha || '',
        proveedor: g.proveedor || g.concepto || 'Proveedor extranjero',
        nif: g.nif || g.cif || '',
        concepto: g.concepto || '',
        operacionTipo: op,
        base,
        autoIvaRate: autoRate,
        cuotaIva: cuota,
        recargoRate: reRate,
        cuotaRecargo: reCuota,
        totalIngreso: round2(cuota + reCuota),
        multiplierIVA: mult.multiplierIVA
      });
    });

    const totalBase = round2(baseIntra + baseIsp);
    const totalCuotaIva = round2(cuotaIntra + cuotaIsp);
    const resultadoIngresar = round2(totalCuotaIva + recargoCuota);

    return {
      year: y,
      quarter: q,
      appliesByProfile,
      isRecargoEquivalencia: isRE,
      isIvaExemptProfile,
      isReagp,
      hasOperations: items.length > 0,
      appliesToUser: appliesByProfile && items.length > 0,
      baseIntra,
      cuotaIntra,
      baseIsp,
      cuotaIsp,
      recargoBase,
      recargoCuota,
      totalBase,
      totalCuotaIva,
      resultadoIngresar,
      items
    };
  }

  function updateModelo309(year, quarter) {
    const sel = getFiscalSelectionSafe();
    const y = year || sel.year;
    const q = quarter || sel.quarter;
    const data = calculateModelo309QuarterData(y, q);

    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.value = round2(v).toFixed(2);
    };
    setVal('m309-base-intra', data.baseIntra);
    setVal('m309-cuota-intra', data.cuotaIntra);
    setVal('m309-base-isp', data.baseIsp);
    setVal('m309-cuota-isp', data.cuotaIsp);
    setVal('m309-recargo-base', data.recargoBase);
    setVal('m309-recargo-cuota', data.recargoCuota);

    const banner = document.getElementById('m309-profile-banner');
    if (banner) {
      if (data.appliesByProfile) {
        banner.style.display = 'block';
        banner.style.background = 'rgba(245, 158, 11, 0.1)';
        banner.style.borderColor = 'rgba(245, 158, 11, 0.45)';
        banner.style.color = '#fbbf24';
        banner.innerHTML = data.isRecargoEquivalencia
          ? '<strong>🏪 Comercio en Recargo de Equivalencia:</strong> No presentas M303. Cuando recibes servicios UE (Meta/Google Ads, SaaS) o compras intracomunitarias/ISP sin IVA, debes autoliquidar e ingresar el IVA (y el RE si son mercancías) mediante el <strong>Modelo 309</strong>.'
          : (data.isReagp
            ? '<strong>🌾 Régimen Especial REAGP:</strong> Al estar exento de M303 ordinario, las adquisiciones intracomunitarias o servicios recibidos con Inversión del Sujeto Pasivo se autoliquidan trimestralmente en el <strong>Modelo 309</strong>.'
            : '<strong>🩺 Actividad Exenta de IVA (Art. 20 LIVA):</strong> Al no presentar Modelo 303 ordinario, cualquier servicio recibido de proveedores UE o con Inversión del Sujeto Pasivo obliga a ingresar el 21% mediante el <strong>Modelo 309</strong> sin derecho a deducción.');
      } else {
        banner.style.display = 'block';
        banner.style.background = 'rgba(59, 130, 246, 0.08)';
        banner.style.borderColor = 'rgba(59, 130, 246, 0.35)';
        banner.style.color = 'var(--text-main)';
        banner.innerHTML = '<strong>ℹ️ Régimen General (Con M303 activo):</strong> En tu perfil actual estas compras intracomunitarias o ISP se declaran con efecto neutro dentro del <strong>Modelo 303</strong> (casillas [10]/[11] y [36]/[37], o [12]/[13] y [28]/[29]). El Modelo 309 solo aplica si estás en Recargo de Equivalencia o Exento sin M303.';
      }
    }

    const tbody = document.getElementById('m309-items-body');
    if (tbody) {
      if (data.items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="padding:12px; text-align:center; color:var(--text-dim); font-size:12px;">No hay gastos intracomunitarios ni de Inversión del Sujeto Pasivo en este trimestre.</td></tr>';
      } else {
        tbody.innerHTML = data.items.map((it) => `
          <tr style="border-bottom:1px solid var(--border-color);">
            <td style="padding:7px 6px;">${safeEsc(it.fecha)}</td>
            <td style="padding:7px 6px;"><strong>${safeEsc(it.proveedor)}</strong><br><span style="font-size:10px; color:var(--text-dim);">${safeEsc(it.nif || 'Sin NIF-IVA')}</span></td>
            <td style="padding:7px 6px;">${it.operacionTipo === 'intracomunitaria' ? '🇪🇺 UE (AIB/Serv.)' : '🔄 ISP Art. 84'}</td>
            <td style="padding:7px 6px; text-align:right;">${safeEur(it.base)} €</td>
            <td style="padding:7px 6px; text-align:right;">${it.autoIvaRate}%</td>
            <td style="padding:7px 6px; text-align:right; font-weight:700;">${safeEur(it.totalIngreso)} €</td>
          </tr>
        `).join('');
      }
    }

    recalcModelo309();
    return data;
  }

  function recalcModelo309() {
    const getNum = (id) => {
      const el = document.getElementById(id);
      return el ? (parseFloat(el.value) || 0) : 0;
    };
    const cuotaIntra = getNum('m309-cuota-intra');
    const cuotaIsp = getNum('m309-cuota-isp');
    const recargoCuota = getNum('m309-recargo-cuota');
    const totalIva = round2(cuotaIntra + cuotaIsp);
    const totalIngresar = round2(totalIva + recargoCuota);

    const resEl = document.getElementById('m309-resultado');
    if (resEl) {
      resEl.textContent = `${safeEur(totalIngresar)} €`;
      resEl.style.color = totalIngresar > 0 ? 'var(--warning, #f59e0b)' : 'var(--success, #10b981)';
    }
    const badgeEl = document.getElementById('m309-total-cuotas-badge');
    if (badgeEl) {
      badgeEl.textContent = `${safeEur(totalIva)} € + ${safeEur(recargoCuota)} € RE`;
    }
    if (typeof globalScope.refreshAeatGuideIfOpen === 'function') globalScope.refreshAeatGuideIfOpen('m309');
    return { totalIva, recargoCuota, totalIngresar };
  }

  function formatCasillaRows(rows) {
    return rows.map((r) => {
      const disp = r.isCount ? String(Math.round(r.value)) : `${safeEur(r.value)} €`;
      return {
        ...r,
        formatted: disp,
        formattedVal: disp,
        rawCopy: r.isCount ? String(Math.round(r.value)) : Math.abs(r.value).toFixed(2).replace('.', ',')
      };
    });
  }

  function getM309Casillas(mockData = null) {
    const getVal = (id) => round2(parseFloat((document.getElementById(id) || {}).value) || 0);
    const baseIntra = mockData ? round2(mockData.baseIntra) : getVal('m309-base-intra');
    const cuotaIntra = mockData ? round2(mockData.cuotaIntra) : getVal('m309-cuota-intra');
    const baseIsp = mockData ? round2(mockData.baseIsp) : getVal('m309-base-isp');
    const cuotaIsp = mockData ? round2(mockData.cuotaIsp) : getVal('m309-cuota-isp');
    const recBase = mockData ? round2(mockData.recargoBase) : getVal('m309-recargo-base');
    const recCuota = mockData ? round2(mockData.recargoCuota) : getVal('m309-recargo-cuota');
    const total = round2(cuotaIntra + cuotaIsp + recCuota);
    const p1 = 'Apartado 4: Liquidación IVA Devengado (Sin deducción)';
    return formatCasillaRows([
      { box: 'AIB', aeatPage: p1, officialLabel: 'Base Imponible Adquisiciones Intracomunitarias / Serv. UE', humanLabel: 'Facturas recibidas sin IVA de proveedores UE (Meta/Google Ads, mercancía UE)', value: baseIntra },
      { box: 'IVA-UE', aeatPage: p1, officialLabel: 'Cuota IVA Adquisiciones Intracomunitarias (21% / 10% / 4%)', humanLabel: 'IVA autoliquidado por operaciones intracomunitarias', value: cuotaIntra },
      { box: 'ISP', aeatPage: p1, officialLabel: 'Base Inversión del Sujeto Pasivo (Art. 84 LIVA)', humanLabel: 'Compras con ISP recibidas al 0% de IVA', value: baseIsp },
      { box: 'IVA-ISP', aeatPage: p1, officialLabel: 'Cuota IVA Inversión Sujeto Pasivo', humanLabel: 'IVA autoliquidado por operaciones con ISP', value: cuotaIsp },
      ...(recCuota > 0 ? [
        { box: 'RE-B', aeatPage: p1, officialLabel: 'Base Recargo de Equivalencia (bienes minorista UE)', humanLabel: 'Base sujeta a recargo (+5,2% / +1,4% / +0,5%)', value: recBase },
        { box: 'RE-C', aeatPage: p1, officialLabel: 'Cuota Recargo de Equivalencia', humanLabel: 'Recargo a ingresar por compra intracomunitaria en R.E.', value: recCuota }
      ] : []),
      { box: '24', aeatPage: p1, officialLabel: 'Resultado a ingresar del Modelo 309', humanLabel: 'Importe total a ingresar en Hacienda (mayor gasto deducible en M130)', value: total }
    ]);
  }

  // ============================================================
  // 3. SOCIEDADES (SL) — MODELO 202 (PAGOS FRACCIONADOS IS)
  // ============================================================

  function getM202StorageKey(year) {
    return `autogest_m202_${getActiveProfileIdSafe()}_${year}`;
  }

  function loadM202State(year) {
    try {
      const raw = localStorage.getItem(getM202StorageKey(year));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) { /* noop */ }
    return { payments: {} };
  }

  function saveM202State(year, state) {
    try {
      localStorage.setItem(getM202StorageKey(year), JSON.stringify(state || { payments: {} }));
    } catch (_) { /* noop */ }
  }

  function getM202PeriodForQuarter(quarter) {
    const q = parseInt(quarter, 10) || 1;
    if (q === 1 || q === 2) return '1P';
    if (q === 3) return '2P';
    return '3P';
  }

  function getSociedadTaxConfig(prof) {
    const p = prof || getActiveProfileSafe();
    const mode = p.sociedadTaxMode || 'micro_19_21';
    const m202Mode = p.sociedadM202Modalidad || 'art40_2';
    const synced200 = typeof globalScope.readScopedFiscalValue === 'function'
      ? parseFloat(globalScope.readScopedFiscalValue('last_cuota200_sync'))
      : NaN;
    const rawCuota200 = p.sociedadUltimaCuota200 != null
      ? parseFloat(p.sociedadUltimaCuota200)
      : (Number.isFinite(synced200) ? synced200 : 0);
    const cuota200Prev = Math.max(0, round2(rawCuota200 || 0));
    const binsPendientes = Math.max(0, round2(parseFloat(p.sociedadBinsPendientes) || 0));
    return { mode, m202Mode, cuota200Prev, binsPendientes };
  }

  function getM202CutoffMonth(period) {
    if (period === '1P') return 3;   // 1 ene - 31 mar
    if (period === '2P') return 9;   // 1 ene - 30 sep
    return 11;                        // 1 ene - 30 nov
  }

  function getM202Art403Rate(taxMode, year) {
    // 5/7 del tipo de gravamen redondeado por defecto (Art. 40.3 LIS + Ley 7/2024 DT 44ª)
    const y = parseInt(year, 10) || new Date().getFullYear();
    if (taxMode === 'nueva_15') return 10;      // floor(15 * 5 / 7) = 10%
    if (taxMode === 'micro_19_21') return 13;   // floor(19 * 5 / 7) = 13% (2026)
    if (taxMode === 'micro_17_20') return 12;   // floor(17 * 5 / 7) = 12% (2027+)
    if (taxMode === 'micro_21_22') return y >= 2027 ? 12 : 15; // 15% histórico 2025
    if (taxMode === 'erd_24') return 17;        // floor(24 * 5 / 7) = 17% (2025)
    if (taxMode === 'erd_23') return 16;        // floor(23 * 5 / 7) = 16% (2026)
    return 17;                                  // floor(25 * 5 / 7) = 17%
  }

  function computeSociedadYtdResult(year, maxMonth, options = {}) {
    const y = parseInt(year, 10) || new Date().getFullYear();
    const prof = options.profile || getActiveProfileSafe();
    const isIvaExempt = Boolean(prof && (prof.ivaEnabled === false || prof.recargoEquivalencia || prof.specialCollective === 'reagp'));
    const invoices = Array.isArray(options.invoices) ? options.invoices : getInvoicesArray();
    const gastos = Array.isArray(options.gastos) ? options.gastos : getGastosArray();

    let ingresos = 0;
    let retencionesFacturas = 0;
    invoices.forEach((inv) => {
      if (!inv || inv.anulada || inv.isOmitted) return;
      const docType = inv.type || inv.tipo;
      if (docType && docType !== 'factura' && docType !== 'rectificativa') return;
      const dp = parseDateParts(inv.fecha, false);
      if (!dp || dp.year !== y || dp.month > maxMonth) return;

      let base = 0;
      if (Array.isArray(inv.partidas) && inv.partidas.length > 0) {
        const addSpecBase = (item) => {
          const lineBase = typeof getLineNetSubtotal === 'function'
            ? getLineNetSubtotal(item)
            : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
              ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
              : (parseFloat(item.precio) || 0));
          base = round2(base + lineBase);
        };
        inv.partidas.forEach((p) => {
          if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
            p.subpartidas.forEach(addSpecBase);
          } else {
            addSpecBase(p);
          }
        });
      } else {
        const rawBase = inv.subtotal != null ? inv.subtotal : (inv.bruto != null ? inv.bruto : inv.base);
        base = parseFloat(rawBase) || 0;
      }

      const irpf = parseFloat(inv.irpfAmt) || 0;
      ingresos = round2(ingresos + base);
      retencionesFacturas = round2(retencionesFacturas + irpf);
    });

    const periodEnd = new Date(y, Math.min(12, Math.max(1, maxMonth)), 0);
    const yearStart = new Date(y, 0, 1);

    let gastosContables = 0;
    let gastosDeducibles = 0;
    gastos.forEach((g) => {
      if (!g || g.anulado || g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
      const dp = parseDateParts(g.fecha, true);
      if (!dp) return;
      const isInv = (g.tipo === 'inversion' || g.categoria === 'inversion' || g.plazoTipo === 'leasing') && g.plazoTipo !== 'renting';
      if (!isInv && (dp.year !== y || dp.month > maxMonth)) return;
      if (isInv && (dp.year > y || (dp.year === y && dp.month > maxMonth))) return;
      if (!isInv && g.categoria === 'tributos' && (g.subcategoria === 'impuesto_sociedades' || /impuesto\s*sobre\s*sociedades|modelo\s*(200|202)/i.test(String(g.concepto || '')))) {
        return;
      }

      const base = parseFloat(g.base) || 0;
      const iva = parseFloat(g.ivaAmt) || 0;
      const re = parseFloat(g.recargoCuota != null ? g.recargoCuota : g.recargoAmt) || 0;
      const fullCost = (isIvaExempt || re > 0 || (parseFloat(g.recargoPct) > 0)) ? round2(base + iva + re) : round2(base);

      let effectiveCost = fullCost;
      if (isInv) {
        const purchaseDate = new Date(dp.year, dp.month - 1, dp.day || 1);
        const startAmort = purchaseDate < yearStart ? yearStart : purchaseDate;
        const daysActive = Math.max(0, Math.min(365, Math.ceil((periodEnd.getTime() - startAmort.getTime()) / 86400000) + 1));
        const amortPct = parseFloat(g.amortPct) || 10;
        effectiveCost = amortPct >= 100
          ? (dp.year === y ? fullCost : 0)
          : round2((fullCost * (amortPct / 100) / 365) * daysActive);
      }

      gastosContables = round2(gastosContables + effectiveCost);
      if (!g.noDeducibleIS) {
        gastosDeducibles = round2(gastosDeducibles + effectiveCost);
      }
    });

    const resultadoContable = round2(ingresos - gastosContables);
    const ajusteNoDeducible = Math.max(0, round2(gastosContables - gastosDeducibles));
    return {
      ingresos,
      gastosContables,
      gastosDeducibles,
      ajusteNoDeducible,
      resultadoContable,
      retencionesFacturas
    };
  }

  function calculateModelo202Data(year, period, options = {}) {
    const y = parseInt(year, 10) || new Date().getFullYear();
    const p = (period === '1P' || period === '2P' || period === '3P') ? period : '1P';
    const prof = options.profile || getActiveProfileSafe();
    const cfg = getSociedadTaxConfig(prof);

    const modal = options.modalidad || cfg.m202Mode;
    const cuota200Prev = options.cuota200Prev != null ? Math.max(0, round2(options.cuota200Prev)) : cfg.cuota200Prev;
    const taxMode = options.taxMode || cfg.mode;
    const state = loadM202State(y);
    const savedPrior = state.payments || {};

    let prior202Paid = 0;
    if (p === '2P') prior202Paid = round2(parseFloat((savedPrior['1P'] || {}).amount) || 0);
    if (p === '3P') {
      prior202Paid = round2(
        (parseFloat((savedPrior['1P'] || {}).amount) || 0) +
        (parseFloat((savedPrior['2P'] || {}).amount) || 0)
      );
    }

    if (modal === 'art40_2') {
      const resultadoIngresar = Math.max(0, round2(cuota200Prev * 0.18));
      return {
        year: y,
        period: p,
        modalidad: 'art40_2',
        taxMode,
        casilla01_baseCuota200: cuota200Prev,
        porcentajeAplicado: 18,
        casilla02_resultadoPrevio: resultadoIngresar,
        prior202Paid: 0,
        retencionesAplicadas: 0,
        resultadoIngresar,
        ytdIngresos: 0,
        ytdGastos: 0,
        ytdResultadoContable: 0,
        baseCorrida: 0
      };
    }

    // Art. 40.3 Base Corrida
    const maxMonth = getM202CutoffMonth(p);
    const ytd = computeSociedadYtdResult(y, maxMonth, options);
    const ajustes = options.ajustes != null ? round2(options.ajustes) : ytd.ajusteNoDeducible;
    const biPrevia = round2(ytd.resultadoContable + ajustes);
    const bins = options.binsAplicadas != null
      ? Math.max(0, Math.min(Math.max(0, biPrevia), round2(options.binsAplicadas)))
      : Math.max(0, Math.min(Math.max(0, biPrevia), cfg.binsPendientes));
    const baseCorrida = Math.max(0, round2(biPrevia - bins));
    const pct = getM202Art403Rate(taxMode, y);
    const cuotaBruta = round2(baseCorrida * (pct / 100));
    const retenciones = options.retenciones != null ? Math.max(0, round2(options.retenciones)) : ytd.retencionesFacturas;
    const total202Overrides = options.prior202Paid != null ? Math.max(0, round2(options.prior202Paid)) : prior202Paid;
    const resultadoIngresar = Math.max(0, round2(cuotaBruta - retenciones - total202Overrides));

    return {
      year: y,
      period: p,
      modalidad: 'art40_3',
      taxMode,
      casilla01_baseCuota200: 0,
      porcentajeAplicado: pct,
      casilla02_resultadoPrevio: cuotaBruta,
      prior202Paid: total202Overrides,
      retencionesAplicadas: retenciones,
      resultadoIngresar,
      ytdIngresos: ytd.ingresos,
      ytdGastos: ytd.gastosContables,
      ytdResultadoContable: ytd.resultadoContable,
      ajustes,
      binsAplicadas: bins,
      baseCorrida
    };
  }

  function updateModelo202(year, quarter) {
    const sel = getFiscalSelectionSafe();
    const y = year || sel.year;
    const q = quarter || sel.quarter;
    const prof = getActiveProfileSafe();
    const cfg = getSociedadTaxConfig(prof);
    const periodEl = document.getElementById('m202-period-select');
    const modEl = document.getElementById('m202-modalidad-select');

    if (periodEl && !periodEl.dataset.userLocked) {
      periodEl.value = getM202PeriodForQuarter(q);
    }
    if (modEl && !modEl.dataset.userLocked) {
      modEl.value = cfg.m202Mode;
    }

    const activePeriod = periodEl ? periodEl.value : getM202PeriodForQuarter(q);
    const activeModal = modEl ? modEl.value : cfg.m202Mode;

    const data = calculateModelo202Data(y, activePeriod, {
      modalidad: activeModal,
      profile: prof
    });

    const c01 = document.getElementById('m202-c01');
    const baseCorridaEl = document.getElementById('m202-base-corrida');
    const prevPaidEl = document.getElementById('m202-prev-paid');
    const retEl = document.getElementById('m202-retenciones');
    if (c01) c01.value = round2(cfg.cuota200Prev).toFixed(2);
    if (baseCorridaEl) baseCorridaEl.value = round2(data.baseCorrida).toFixed(2);
    if (prevPaidEl) prevPaidEl.value = round2(data.prior202Paid).toFixed(2);
    if (retEl) retEl.value = round2(data.retencionesAplicadas).toFixed(2);

    recalcModelo202(y);
    return data;
  }

  function recalcModelo202(yearOverride) {
    const sel = getFiscalSelectionSafe();
    const y = yearOverride || sel.year;
    const prof = getActiveProfileSafe();
    const cfg = getSociedadTaxConfig(prof);

    const period = (document.getElementById('m202-period-select') || {}).value || getM202PeriodForQuarter(sel.quarter);
    const modalidad = (document.getElementById('m202-modalidad-select') || {}).value || cfg.m202Mode;

    const art402Box = document.getElementById('m202-art402-box');
    const art403Box = document.getElementById('m202-art403-box');
    if (art402Box) art402Box.style.display = modalidad === 'art40_2' ? 'flex' : 'none';
    if (art403Box) art403Box.style.display = modalidad === 'art40_3' ? 'flex' : 'none';

    const c01 = parseFloat((document.getElementById('m202-c01') || {}).value) || 0;
    const baseCorridaInput = parseFloat((document.getElementById('m202-base-corrida') || {}).value) || 0;
    const prevPaidInput = parseFloat((document.getElementById('m202-prev-paid') || {}).value) || 0;
    const retInput = parseFloat((document.getElementById('m202-retenciones') || {}).value) || 0;

    let resultado = 0;
    let pct = 18;
    if (modalidad === 'art40_2') {
      pct = 18;
      resultado = Math.max(0, round2(c01 * 0.18));
    } else {
      pct = getM202Art403Rate(cfg.mode, y);
      const bruta = round2(Math.max(0, baseCorridaInput) * (pct / 100));
      resultado = Math.max(0, round2(bruta - Math.max(0, retInput) - Math.max(0, prevPaidInput)));
    }

    const pctEl = document.getElementById('m202-pct-label');
    if (pctEl) pctEl.textContent = `${pct}%`;

    const resEl = document.getElementById('m202-resultado');
    if (resEl) {
      resEl.textContent = `${safeEur(resultado)} €`;
      resEl.style.color = resultado > 0 ? 'var(--primary)' : 'var(--success, #10b981)';
    }

    // Mostrar resumen acumulado de pagos guardados 1P/2P/3P
    const state = loadM202State(y);
    const ledgerEl = document.getElementById('m202-saved-ledger');
    if (ledgerEl) {
      const p1 = round2((state.payments['1P'] || {}).amount || 0);
      const p2 = round2((state.payments['2P'] || {}).amount || 0);
      const p3 = round2((state.payments['3P'] || {}).amount || 0);
      const totalYtd = round2(p1 + p2 + p3);
      ledgerEl.innerHTML = `Pagos registrados ${y}: <strong>1P (Abr):</strong> ${safeEur(p1)} € · <strong>2P (Oct):</strong> ${safeEur(p2)} € · <strong>3P (Dic):</strong> ${safeEur(p3)} € · <strong>Total deducible en M200:</strong> <span style="color:var(--primary);">${safeEur(totalYtd)} €</span>`;
    }

    if (typeof globalScope.refreshAeatGuideIfOpen === 'function') globalScope.refreshAeatGuideIfOpen('m202');
    return { year: y, period, modalidad, pct, resultado };
  }

  function saveCurrentM202Payment() {
    const calc = recalcModelo202();
    const state = loadM202State(calc.year);
    if (!state.payments) state.payments = {};
    state.payments[calc.period] = {
      modalidad: calc.modalidad,
      amount: round2(calc.resultado),
      savedAt: new Date().toISOString()
    };
    saveM202State(calc.year, state);
    recalcModelo202(calc.year);
    if (typeof updateModelo200 === 'function') updateModelo200(calc.year);
    if (typeof globalScope.showToast === 'function') {
      globalScope.showToast(`Modelo 202 (${calc.period} ${calc.year}) guardado (${safeEur(calc.resultado)} €) para deducirlo en tu Modelo 200.`, 'success');
    }
    if (typeof globalScope.renderFiscalDetails === 'function') {
      globalScope.renderFiscalDetails();
    }
  }

  function getM202Casillas(mockData = null) {
    const calc = mockData ? null : recalcModelo202();
    const modalidad = mockData ? mockData.modalidad : calc.modalidad;
    const base = mockData
      ? round2(modalidad === 'art40_2' ? mockData.casilla01_baseCuota200 : mockData.baseCorrida)
      : round2(modalidad === 'art40_2'
        ? (parseFloat((document.getElementById('m202-c01') || {}).value) || 0)
        : (parseFloat((document.getElementById('m202-base-corrida') || {}).value) || 0));
    const resultado = mockData ? round2(mockData.resultadoIngresar) : calc.resultado;
    const p1 = modalidad === 'art40_2'
      ? 'A) Modalidad General Art. 40.2 LIS (18% Cuota Íntegra M200 anterior)'
      : 'B) Modalidad Base Imponible Corrida Art. 40.3 LIS';
    const rows = modalidad === 'art40_2'
      ? [
          { box: '01', aeatPage: p1, officialLabel: 'Base del pago fraccionado (Casilla [599] último Modelo 200)', humanLabel: 'Cuota íntegra/líquida de tu último Impuesto sobre Sociedades presentado', value: base },
          { box: '03', aeatPage: p1, officialLabel: 'Resultado de aplicar el 18% a la casilla [01]', humanLabel: 'Pago fraccionado a ingresar (0 € si el último M200 fue negativo o cero)', value: resultado },
          { box: '34', aeatPage: p1, officialLabel: 'Líquido a ingresar', humanLabel: 'Total a ingresar o domiciliar (hasta el día 15)', value: resultado }
        ]
      : [
          { box: '13', aeatPage: p1, officialLabel: 'Base imponible del período acumulado (Art. 40.3)', humanLabel: 'Resultado acumulado del año hasta fin de marzo / septiembre / noviembre', value: base },
          { box: '34', aeatPage: p1, officialLabel: 'Líquido a ingresar tras restar retenciones y pagos 202 previos', humanLabel: 'Total a ingresar en este período', value: resultado }
        ];
    return formatCasillaRows(rows);
  }

  // ============================================================
  // 4. SOCIEDADES (SL) — MODELO 200 (IMPUESTO SOBRE SOCIEDADES)
  // ============================================================

  function calculateISQuota(baseImponible, taxMode, year) {
    const bi = Math.max(0, round2(baseImponible));
    if (bi <= 0) {
      return { cuotaIntegra: 0, tipoEfectivo: 0, breakdown: 'Base imponible nula o negativa (se acumula como BIN compensable).' };
    }
    const y = parseInt(year, 10) || new Date().getFullYear();
    const resolvedMode = taxMode || (y >= 2027 ? 'micro_17_20' : (y === 2026 ? 'micro_19_21' : 'micro_21_22'));

    if (resolvedMode === 'nueva_15') {
      const cuota = round2(bi * 0.15);
      return { cuotaIntegra: cuota, tipoEfectivo: 15, breakdown: `15% Nueva Creación (Art. 29.1 LIS) sobre ${safeEur(bi)} €` };
    }
    if (resolvedMode === 'erd_24') {
      const cuota = round2(bi * 0.24);
      return { cuotaIntegra: cuota, tipoEfectivo: 24, breakdown: `24% ERD / PYME (DT 44ª LIS 2025) sobre ${safeEur(bi)} €` };
    }
    if (resolvedMode === 'erd_23') {
      const cuota = round2(bi * 0.23);
      return { cuotaIntegra: cuota, tipoEfectivo: 23, breakdown: `23% PYME / Tipo reducido sobre ${safeEur(bi)} €` };
    }
    if (resolvedMode === 'general_25') {
      const cuota = round2(bi * 0.25);
      return { cuotaIntegra: cuota, tipoEfectivo: 25, breakdown: `25% Régimen General sobre ${safeEur(bi)} €` };
    }

    // Microempresa INCN < 1M € (Ley 7/2024 DT 44ª LIS):
    // 2025: 21% / 22% | 2026: 19% / 21% | 2027+: 17% / 20%
    let r1 = 0.19, r2 = 0.21, yrNote = '2026';
    if (resolvedMode === 'micro_21_22') {
      r1 = 0.21; r2 = 0.22; yrNote = '2025';
    } else if (resolvedMode === 'micro_17_20') {
      r1 = 0.17; r2 = 0.20; yrNote = '2027+';
    }
    const tramo1 = Math.min(bi, 50000);
    const tramo2 = Math.max(0, round2(bi - 50000));
    const cuota1 = round2(tramo1 * r1);
    const cuota2 = round2(tramo2 * r2);
    const cuota = round2(cuota1 + cuota2);
    const ef = bi > 0 ? round2((cuota / bi) * 100) : 0;
    const p1Pct = Math.round(r1 * 100);
    const p2Pct = Math.round(r2 * 100);
    const desc = tramo2 > 0
      ? `${p1Pct}% primeros 50.000 € (${safeEur(cuota1)} €) + ${p2Pct}% resto ${safeEur(tramo2)} € (${safeEur(cuota2)} €) [${yrNote}]`
      : `${p1Pct}% Microempresa (< 50.000 € BI) sobre ${safeEur(tramo1)} € [${yrNote}]`;
    return { cuotaIntegra: cuota, tipoEfectivo: ef, breakdown: desc };
  }

  function getM200OverridesKey(year) {
    return `autogest_m200_${getActiveProfileIdSafe()}_${year}`;
  }

  function loadM200Overrides(year) {
    try {
      const raw = localStorage.getItem(getM200OverridesKey(year));
      if (raw) return JSON.parse(raw) || {};
    } catch (_) { /* noop */ }
    return {};
  }

  function calculateModelo200AnnualData(year, overrides = {}) {
    const y = parseInt(year, 10) || new Date().getFullYear();
    const prof = overrides.profile || getActiveProfileSafe();
    const cfg = getSociedadTaxConfig(prof);
    const taxMode = overrides.taxMode || cfg.mode;

    const ytd = computeSociedadYtdResult(y, 12, { ...overrides, profile: prof });
    const m202State = loadM202State(y);
    const payments = m202State.payments || {};
    const autoPagos202 = round2(
      (parseFloat((payments['1P'] || {}).amount) || 0) +
      (parseFloat((payments['2P'] || {}).amount) || 0) +
      (parseFloat((payments['3P'] || {}).amount) || 0)
    );

    const savedOv = overrides.ignoreSaved ? {} : loadM200Overrides(y);
    const ajustesPos = overrides.ajustesPos != null
      ? Math.max(0, round2(overrides.ajustesPos))
      : (savedOv.ajustesPos != null ? Math.max(0, round2(savedOv.ajustesPos)) : ytd.ajusteNoDeducible);
    const ajustesNeg = overrides.ajustesNeg != null
      ? Math.max(0, round2(overrides.ajustesNeg))
      : Math.max(0, round2(savedOv.ajustesNeg || 0));

    const biPrevia = round2(ytd.resultadoContable + ajustesPos - ajustesNeg);
    const rawBins = overrides.binsAplicadas != null
      ? Math.max(0, round2(overrides.binsAplicadas))
      : (savedOv.binsAplicadas != null ? Math.max(0, round2(savedOv.binsAplicadas)) : cfg.binsPendientes);
    const binsAplicadas = biPrevia > 0 ? Math.min(biPrevia, rawBins) : 0;
    const baseImponible = round2(biPrevia - binsAplicadas);

    const isCalc = calculateISQuota(baseImponible, taxMode, y);
    const deducciones = overrides.deducciones != null
      ? Math.max(0, round2(overrides.deducciones))
      : Math.max(0, round2(savedOv.deducciones || 0));
    const cuotaLiquida = Math.max(0, round2(isCalc.cuotaIntegra - deducciones));

    const retenciones = overrides.retenciones != null
      ? Math.max(0, round2(overrides.retenciones))
      : (savedOv.retenciones != null ? Math.max(0, round2(savedOv.retenciones)) : ytd.retencionesFacturas);
    const pagos202 = overrides.pagos202 != null
      ? Math.max(0, round2(overrides.pagos202))
      : (savedOv.pagos202 != null ? Math.max(0, round2(savedOv.pagos202)) : autoPagos202);

    const cuotaDiferencial = round2(cuotaLiquida - retenciones - pagos202);

    return {
      year: y,
      taxMode,
      ingresos: ytd.ingresos,
      gastosContables: ytd.gastosContables,
      gastosDeducibles: ytd.gastosDeducibles,
      resultadoContable: ytd.resultadoContable,
      ajustesPos,
      ajustesNeg,
      biPrevia,
      binsAplicadas,
      baseImponible,
      cuotaIntegra: isCalc.cuotaIntegra,
      tipoEfectivo: isCalc.tipoEfectivo,
      tramoBreakdown: isCalc.breakdown,
      deducciones,
      cuotaLiquida,
      retenciones,
      pagos202,
      cuotaDiferencial
    };
  }

  function updateModelo200(year) {
    const sel = getFiscalSelectionSafe();
    const y = year || sel.year;
    const data = calculateModelo200AnnualData(y);

    const setText = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.value = round2(v).toFixed(2);
    };

    setText('m200-year-label', String(y));
    setText('m200-ingresos', `${safeEur(data.ingresos)} €`);
    setText('m200-gastos', `${safeEur(data.gastosContables)} €`);
    setText('m200-resultado-contable', `${safeEur(data.resultadoContable)} €`);
    setVal('m200-ajustes-pos', data.ajustesPos);
    setVal('m200-ajustes-neg', data.ajustesNeg);
    setVal('m200-bins', data.binsAplicadas);
    setVal('m200-deducciones', data.deducciones);
    setVal('m200-retenciones', data.retenciones);
    setVal('m200-pagos-202', data.pagos202);

    const modeSel = document.getElementById('m200-tax-mode-select');
    if (modeSel) modeSel.value = data.taxMode;

    recalcModelo200(y);
    return data;
  }

  function recalcModelo200(yearOverride) {
    const sel = getFiscalSelectionSafe();
    const y = yearOverride || sel.year;
    const getNum = (id) => round2(parseFloat((document.getElementById(id) || {}).value) || 0);
    const modeSel = document.getElementById('m200-tax-mode-select');
    const taxMode = modeSel ? modeSel.value : getSociedadTaxConfig().mode;

    const data = calculateModelo200AnnualData(y, {
      ignoreSaved: true,
      taxMode,
      ajustesPos: getNum('m200-ajustes-pos'),
      ajustesNeg: getNum('m200-ajustes-neg'),
      binsAplicadas: getNum('m200-bins'),
      deducciones: getNum('m200-deducciones'),
      retenciones: getNum('m200-retenciones'),
      pagos202: getNum('m200-pagos-202')
    });

    const setText = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    setText('m200-c552-bi', `${safeEur(data.baseImponible)} €`);
    setText('m200-c562-cuota', `${safeEur(data.cuotaIntegra)} €`);
    setText('m200-c595-liquida', `${safeEur(data.cuotaLiquida)} €`);
    setText('m200-tramo-info', `${data.tramoBreakdown} · Tipo efectivo: ${data.tipoEfectivo.toFixed(2)}%`);

    const difEl = document.getElementById('m200-c621-resultado');
    if (difEl) {
      difEl.textContent = data.cuotaDiferencial < 0
        ? `-${safeEur(Math.abs(data.cuotaDiferencial))} € (A Devolver)`
        : `${safeEur(data.cuotaDiferencial)} € (A Ingresar)`;
      difEl.style.color = data.cuotaDiferencial > 0 ? 'var(--primary)' : 'var(--success, #10b981)';
    }
    if (typeof globalScope.refreshAeatGuideIfOpen === 'function') globalScope.refreshAeatGuideIfOpen('m200');
    return data;
  }

  function saveModelo200Overrides() {
    const sel = getFiscalSelectionSafe();
    const y = sel.year;
    const getNum = (id) => round2(parseFloat((document.getElementById(id) || {}).value) || 0);
    const ov = {
      ajustesPos: getNum('m200-ajustes-pos'),
      ajustesNeg: getNum('m200-ajustes-neg'),
      binsAplicadas: getNum('m200-bins'),
      deducciones: getNum('m200-deducciones'),
      retenciones: getNum('m200-retenciones'),
      pagos202: getNum('m200-pagos-202')
    };
    try {
      localStorage.setItem(getM200OverridesKey(y), JSON.stringify(ov));
      if (typeof globalScope.showToast === 'function') {
        globalScope.showToast(`Pre-cierre Modelo 200 (${y}) guardado.`, 'success');
      }
      if (typeof globalScope.renderFiscalDetails === 'function') globalScope.renderFiscalDetails();
    } catch (_) { /* noop */ }
  }

  function syncM200ToM202Ref() {
    const data = recalcModelo200();
    const prof = getActiveProfileSafe();
    const casilla599 = Math.max(0, round2((data.cuotaLiquida || 0) - (data.retenciones || 0)));
    prof.sociedadUltimaCuota200 = casilla599;
    const cfgInput = document.getElementById('cfg-sociedad-cuota200-prev');
    if (cfgInput) cfgInput.value = casilla599.toFixed(2);
    try {
      if (typeof globalScope.saveProfile === 'function') {
        globalScope.saveProfile(prof);
      } else if (globalScope.PROFILE_MANAGER && typeof globalScope.PROFILE_MANAGER.updateActive === 'function') {
        globalScope.PROFILE_MANAGER.updateActive({ sociedadUltimaCuota200: prof.sociedadUltimaCuota200 });
      }
      if (typeof globalScope.writeScopedFiscalValue === 'function') {
        globalScope.writeScopedFiscalValue('last_cuota200_sync', String(casilla599));
      } else {
        localStorage.setItem('autogest_last_cuota200_sync', String(casilla599));
      }
    } catch (_) { /* noop */ }
    if (typeof updateModelo202 === 'function') updateModelo202();
    if (typeof globalScope.showToast === 'function') {
      globalScope.showToast(`Casilla [599] (${safeEur(casilla599)} €) sincronizada como base Art. 40.2 de tu Modelo 202.`, 'success');
    }
  }

  function getM200Casillas(mockData = null) {
    const data = mockData || recalcModelo200();
    const casilla599 = Math.max(0, round2((data.cuotaLiquida || 0) - (data.retenciones || 0)));
    const p1 = 'Página 12-13: Liquidación del Impuesto sobre Sociedades';
    const p2 = 'Página 14: Cuota Diferencial y Pagos a Cuenta';
    return formatCasillaRows([
      { box: '500', aeatPage: p1, officialLabel: 'Resultado de la cuenta de Pérdidas y Ganancias', humanLabel: 'Beneficio o pérdida contable del ejercicio antes de ajustes fiscales', value: data.resultadoContable },
      { box: '552', aeatPage: p1, officialLabel: 'Base imponible', humanLabel: 'Resultado contable + ajustes positivos - negativos - BINs compensadas', value: data.baseImponible },
      { box: '562', aeatPage: p1, officialLabel: 'Cuota íntegra', humanLabel: 'Impuesto bruto aplicando el tipo SL vigente (19%-21% 2026 / 21%-22% 2025 / 23% / 25% / 15%)', value: data.cuotaIntegra },
      { box: '595', aeatPage: p1, officialLabel: 'Cuota líquida positiva', humanLabel: 'Cuota tras aplicar deducciones y bonificaciones', value: data.cuotaLiquida },
      { box: '596', aeatPage: p2, officialLabel: 'Retenciones e ingresos a cuenta', humanLabel: 'Retenciones soportadas en intereses bancarios o facturas', value: data.retenciones },
      { box: '599', aeatPage: p2, officialLabel: 'Cuota del ejercicio a ingresar o a devolver (Base Art. 40.2 M202)', humanLabel: 'Resultado [595] - [596] que sirve de base para calcular el 18% del próximo Modelo 202', value: casilla599 },
      { box: '601', aeatPage: p2, officialLabel: 'Pagos fraccionados (Modelo 202: 1P + 2P + 3P)', humanLabel: 'Cantidades ya adelantadas durante el año en los Modelos 202', value: data.pagos202 },
      { box: '621', aeatPage: p2, officialLabel: 'Líquido a ingresar o a devolver', humanLabel: data.cuotaDiferencial >= 0 ? 'Importe final a ingresar en julio' : 'Importe final a devolver por Hacienda', value: data.cuotaDiferencial }
    ]);
  }

  // ============================================================
  // 5. MODELO 123 (CAPITAL MOBILIARIO 19%) & MODELO 193 (ANUAL)
  // ============================================================

  function getM123StorageKey() {
    return `autogest_m123_records_${getActiveProfileIdSafe()}`;
  }

  function getM123Records() {
    try {
      const raw = localStorage.getItem(getM123StorageKey());
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (_) { /* noop */ }
    return [];
  }

  function saveM123Records(records) {
    try {
      localStorage.setItem(getM123StorageKey(), JSON.stringify(Array.isArray(records) ? records : []));
    } catch (_) { /* noop */ }
  }

  function calculateModelo123QuarterData(year, quarter, recordsOverride) {
    const y = parseInt(year, 10) || new Date().getFullYear();
    const q = parseInt(quarter, 10) || 1;
    const records = Array.isArray(recordsOverride) ? recordsOverride : getM123Records();

    const items = [];
    const nifSet = new Set();
    let baseTotal = 0;
    let retencionesTotal = 0;

    records.forEach((rec) => {
      if (!rec) return;
      const dp = parseDateParts(rec.fecha, true);
      if (!dp || dp.year !== y || getMonthQuarter(dp.month) !== q) return;
      const base = round2(parseFloat(rec.baseIntegra) || 0);
      const pct = Number.isFinite(parseFloat(rec.pctRetencion)) ? parseFloat(rec.pctRetencion) : 19;
      const ret = round2(rec.retencionAmt != null ? parseFloat(rec.retencionAmt) : base * (pct / 100));
      baseTotal = round2(baseTotal + base);
      retencionesTotal = round2(retencionesTotal + ret);
      nifSet.add(String(rec.perceptorNif || rec.perceptorNombre || rec.id || '').trim().toUpperCase());
      items.push({ ...rec, baseIntegra: base, pctRetencion: pct, retencionAmt: ret });
    });

    return {
      year: y,
      quarter: q,
      items,
      perceptoresCount: nifSet.size,
      baseTotal,
      retencionesTotal
    };
  }

  function calculateModelo193AnnualData(year, recordsOverride) {
    const y = parseInt(year, 10) || new Date().getFullYear();
    const records = Array.isArray(recordsOverride) ? recordsOverride : getM123Records();
    const grouped = new Map();
    let totalBase = 0;
    let totalRetenciones = 0;
    let missingNifCount = 0;

    records.forEach((rec) => {
      if (!rec) return;
      const dp = parseDateParts(rec.fecha, true);
      if (!dp || dp.year !== y) return;
      const nif = String(rec.perceptorNif || '').trim().toUpperCase();
      const nombre = String(rec.perceptorNombre || 'Socio / Perceptor').trim();
      const clave = rec.conceptoTipo === 'intereses_socio' ? 'B' : 'A';
      const k = `${nif || nombre}__${clave}`;

      const base = round2(parseFloat(rec.baseIntegra) || 0);
      const pct = Number.isFinite(parseFloat(rec.pctRetencion)) ? parseFloat(rec.pctRetencion) : 19;
      const ret = round2(rec.retencionAmt != null ? parseFloat(rec.retencionAmt) : base * (pct / 100));

      totalBase = round2(totalBase + base);
      totalRetenciones = round2(totalRetenciones + ret);

      if (!grouped.has(k)) {
        if (!nif) missingNifCount += 1;
        grouped.set(k, {
          perceptorNif: nif,
          perceptorNombre: nombre,
          clave,
          claveLabel: clave === 'A' ? 'Clave A (Dividendos)' : 'Clave B (Intereses/Otros)',
          baseTotal: 0,
          retencionTotal: 0,
          operaciones: 0
        });
      }
      const entry = grouped.get(k);
      entry.baseTotal = round2(entry.baseTotal + base);
      entry.retencionTotal = round2(entry.retencionTotal + ret);
      entry.operaciones += 1;
    });

    return {
      year: y,
      rows: Array.from(grouped.values()),
      totalPerceptores: grouped.size,
      totalBase,
      totalRetenciones,
      missingNifCount
    };
  }

  function addM123RecordFromUI() {
    const fecha = (document.getElementById('m123-rec-fecha') || {}).value || new Date().toISOString().slice(0, 10);
    const nombre = String((document.getElementById('m123-rec-nombre') || {}).value || '').trim();
    const nif = String((document.getElementById('m123-rec-nif') || {}).value || '').trim().toUpperCase();
    const tipo = (document.getElementById('m123-rec-tipo') || {}).value || 'dividendos';
    const base = round2(parseFloat((document.getElementById('m123-rec-base') || {}).value) || 0);
    const pct = parseFloat((document.getElementById('m123-rec-pct') || {}).value);
    const pctSafe = Number.isFinite(pct) && pct >= 0 ? pct : 19;

    if (!nombre || base <= 0) {
      if (typeof globalScope.showToast === 'function') {
        globalScope.showToast('Indica el nombre del socio/perceptor y una base íntegra mayor de 0 €.', 'warning');
      }
      return null;
    }

    const rec = {
      id: `m123_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      fecha,
      perceptorNombre: nombre,
      perceptorNif: nif,
      conceptoTipo: tipo,
      baseIntegra: base,
      pctRetencion: pctSafe,
      retencionAmt: round2(base * (pctSafe / 100))
    };

    const records = getM123Records();
    records.push(rec);
    saveM123Records(records);

    ['m123-rec-nombre', 'm123-rec-nif', 'm123-rec-base'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });

    updateModelo123();
    if (typeof globalScope.renderFiscalDetails === 'function') globalScope.renderFiscalDetails();
    if (typeof globalScope.showToast === 'function') {
      globalScope.showToast(`Percepción registrada: retención 19% de ${safeEur(rec.retencionAmt)} € en Modelo 123.`, 'success');
    }
    return rec;
  }

  function deleteM123Record(id) {
    const records = getM123Records().filter((r) => r && r.id !== id);
    saveM123Records(records);
    updateModelo123();
    if (typeof globalScope.renderFiscalDetails === 'function') globalScope.renderFiscalDetails();
  }

  function updateModelo123(year, quarter) {
    const sel = getFiscalSelectionSafe();
    const y = year || sel.year;
    const q = quarter || sel.quarter;
    const data = calculateModelo123QuarterData(y, q);
    const m193 = calculateModelo193AnnualData(y);

    const c01 = document.getElementById('m123-c01');
    const c02 = document.getElementById('m123-c02');
    const c03 = document.getElementById('m123-c03');
    if (c01) c01.value = String(data.perceptoresCount);
    if (c02) c02.value = round2(data.baseTotal).toFixed(2);
    if (c03) c03.value = round2(data.retencionesTotal).toFixed(2);

    const fInput = document.getElementById('m123-rec-fecha');
    if (fInput && !fInput.value) {
      fInput.value = `${y}-${String(Math.min(12, q * 3)).padStart(2, '0')}-15`;
    }

    const tbody = document.getElementById('m123-records-body');
    if (tbody) {
      if (data.items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="padding:10px; text-align:center; color:var(--text-dim); font-size:12px;">Sin repartos de dividendos ni intereses a socios en este trimestre.</td></tr>';
      } else {
        tbody.innerHTML = data.items.map((it) => `
          <tr style="border-bottom:1px solid var(--border-color);">
            <td style="padding:6px;">${safeEsc(it.fecha)}</td>
            <td style="padding:6px;"><strong>${safeEsc(it.perceptorNombre)}</strong><br><span style="font-size:10px; color:var(--text-dim);">${safeEsc(it.perceptorNif || '⚠️ Sin NIF')}</span></td>
            <td style="padding:6px;">${it.conceptoTipo === 'intereses_socio' ? 'Intereses préstamo' : 'Dividendos'}</td>
            <td style="padding:6px; text-align:right;">${safeEur(it.baseIntegra)} €</td>
            <td style="padding:6px; text-align:right; font-weight:700; color:var(--primary);">${safeEur(it.retencionAmt)} €</td>
            <td style="padding:6px; text-align:center;"><button type="button" class="btn-outline" data-id="${safeEsc(it.id)}" onclick="deleteM123Record(this.dataset.id)" style="padding:2px 6px; font-size:11px;">🗑️</button></td>
          </tr>
        `).join('');
      }
    }

    updateModelo193(y, m193);
    recalcModelo123();
    return data;
  }

  function recalcModelo123() {
    const getNum = (id) => round2(parseFloat((document.getElementById(id) || {}).value) || 0);
    const c03 = getNum('m123-c03');
    const resEl = document.getElementById('m123-resultado');
    if (resEl) {
      resEl.textContent = `${safeEur(c03)} €`;
      resEl.style.color = c03 > 0 ? 'var(--primary)' : 'var(--success, #10b981)';
    }
    if (typeof globalScope.refreshAeatGuideIfOpen === 'function') globalScope.refreshAeatGuideIfOpen('m123');
    return { c03 };
  }

  function updateModelo193(year, precomputed) {
    const sel = getFiscalSelectionSafe();
    const y = year || sel.year;
    const m193 = precomputed || calculateModelo193AnnualData(y);

    const yEl = document.getElementById('m193-year-label');
    if (yEl) yEl.textContent = String(y);
    const totEl = document.getElementById('m193-totals-summary');
    if (totEl) {
      totEl.innerHTML = `<strong>${m193.totalPerceptores}</strong> preceptores · Base anual: <strong>${safeEur(m193.totalBase)} €</strong> · Retención anual (19%): <strong style="color:var(--primary);">${safeEur(m193.totalRetenciones)} €</strong>`;
    }
    const warnEl = document.getElementById('m193-nif-warning');
    if (warnEl) {
      warnEl.style.display = m193.missingNifCount > 0 ? 'block' : 'none';
      if (m193.missingNifCount > 0) {
        warnEl.textContent = `⚠️ Hay ${m193.missingNifCount} perceptor(es) sin NIF informado. Completa su NIF antes de presentar el Modelo 193 en enero.`;
      }
    }

    const tbody = document.getElementById('m193-summary-body');
    if (tbody) {
      if (m193.rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="padding:10px; text-align:center; color:var(--text-dim); font-size:12px;">Sin datos anuales para el Modelo 193 en este ejercicio.</td></tr>';
      } else {
        tbody.innerHTML = m193.rows.map((r) => `
          <tr style="border-bottom:1px solid var(--border-color);">
            <td style="padding:6px;">${safeEsc(r.perceptorNif || '⚠️ FALTA NIF')}</td>
            <td style="padding:6px;">${safeEsc(r.perceptorNombre)}</td>
            <td style="padding:6px;">${safeEsc(r.claveLabel)}</td>
            <td style="padding:6px; text-align:right;">${safeEur(r.baseTotal)} €</td>
            <td style="padding:6px; text-align:right; font-weight:700;">${safeEur(r.retencionTotal)} €</td>
          </tr>
        `).join('');
      }
    }
    return m193;
  }

  function exportModelo193CSV(yearOverride) {
    const sel = getFiscalSelectionSafe();
    const y = yearOverride || sel.year;
    const m193 = calculateModelo193AnnualData(y);
    if (m193.rows.length === 0) {
      if (typeof globalScope.showToast === 'function') {
        globalScope.showToast(`No hay registros de Modelo 123 en ${y} para generar el Modelo 193.`, 'info');
      }
      return '';
    }
    const safeCsv = typeof globalScope.sanitizeSpreadsheetCsvField === 'function'
      ? globalScope.sanitizeSpreadsheetCsvField
      : (v => {
          let s = String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim();
          if (/^[=+\-@]/.test(s)) s = "'" + s;
          return `"${s.replace(/"/g, '""')}"`;
        });
    const lines = [
      'Ejercicio;NIF_Perceptor;Nombre_Perceptor;Clave;Operaciones;Base_Integra;Retencion_Practicada',
      [safeCsv('BORRADOR ORIENTATIVO — VERIFICAR ANTES DE PRESENTAR EN AEAT'), safeCsv(`Ejercicio ${y}`), '', '', '', '', ''].join(';')
    ];
    m193.rows.forEach((r) => {
      lines.push([
        y,
        safeCsv(r.perceptorNif || 'SIN_NIF'),
        safeCsv(r.perceptorNombre),
        safeCsv(r.clave),
        r.operaciones,
        r.baseTotal.toFixed(2),
        r.retencionTotal.toFixed(2)
      ].join(';'));
    });
    const csv = lines.join('\n');
    try {
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Modelo_193_${y}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (_) { /* noop */ }
    return csv;
  }

  function getM123Casillas(mockData = null) {
    const c01 = mockData ? (mockData.perceptoresCount || 0) : (parseInt((document.getElementById('m123-c01') || {}).value, 10) || 0);
    const c02 = mockData ? round2(mockData.baseTotal) : round2(parseFloat((document.getElementById('m123-c02') || {}).value) || 0);
    const c03 = mockData ? round2(mockData.retencionesTotal) : round2(parseFloat((document.getElementById('m123-c03') || {}).value) || 0);
    const p1 = 'Liquidación Trimestral: Capital Mobiliario (Dividendos e Intereses)';
    return formatCasillaRows([
      { box: '01', aeatPage: p1, officialLabel: 'Número de perceptores', humanLabel: 'Socios o acreedores que cobraron dividendos o intereses en el trimestre', value: c01, isCount: true },
      { box: '02', aeatPage: p1, officialLabel: 'Base de las retenciones e ingresos a cuenta', humanLabel: 'Importe bruto del dividendo o interés pagado', value: c02 },
      { box: '03', aeatPage: p1, officialLabel: 'Retenciones e ingresos a cuenta (19%)', humanLabel: 'Cuota retenida a ingresar en Hacienda', value: c03 }
    ]);
  }

  // ============================================================
  // 6. REGISTRO EN GUÍA PASO A PASO AEAT (AEAT_MODELS_GUIDE)
  // ============================================================

  function registerSpecialModelGuides() {
    const guideObj = typeof AEAT_MODELS_GUIDE !== 'undefined'
      ? AEAT_MODELS_GUIDE
      : globalScope.AEAT_MODELS_GUIDE;
    if (!guideObj || typeof guideObj !== 'object') return;

    guideObj.m309 = {
      title: 'Modelo 309 · IVA No Periódico (Autoliquidación Especial)',
      urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G412.shtml',
      preguntasPrevias: [
        {
          pregunta: '¿Situación tributaria del declarante?',
          badge: 'Recargo Equiv. / Exento',
          explicacion: 'Selecciona "Sujeto pasivo acogido al Régimen Especial de Recargo de Equivalencia" o "Persona jurídica / Profesional exento Art. 20 sin derecho a deducción".'
        },
        {
          pregunta: '¿Hecho imponible?',
          badge: 'AIB o ISP',
          explicacion: 'Marca Adquisición Intracomunitaria de Bienes o Inversión del Sujeto Pasivo según corresponda a tu factura UE/extranjera.'
        }
      ],
      getCasillas: (mockData) => getM309Casillas(mockData),
      alertasClave: [
        { tipo: 'warning', titulo: 'Sin derecho a deducción', texto: 'En Recargo de Equivalencia o actividad exenta Art. 20 LIVA el IVA del Modelo 309 se ingresa sin restar nada; ese importe pasa a ser mayor gasto deducible en el Modelo 130.' },
        { tipo: 'info', titulo: 'Solo si tienes compras UE/ISP', texto: 'Si en un trimestre no recibes ninguna factura extranjera/ISP al 0%, NO presentas el Modelo 309 (no existe presentación sin actividad).' }
      ]
    };

    guideObj.m202 = {
      title: 'Modelo 202 · Pago Fraccionado Impuesto sobre Sociedades',
      urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GE02.shtml',
      preguntasPrevias: [
        {
          pregunta: '¿Qué período corresponde presentar?',
          badge: '1P Abr · 2P Oct · 3P Dic',
          explicacion: 'Solo existen 3 plazos: 1P (1-20 abril), 2P (1-20 octubre) y 3P (1-20 diciembre). Domiciliación disponible hasta el día 15.'
        },
        {
          pregunta: '¿Modalidad de cálculo?',
          badge: 'Art. 40.2 (General 18%)',
          explicacion: 'Salvo grandes empresas (>6M €) o renuncia expresa en febrero (Modelo 036), las SL usan Art. 40.2: el 18% de la Casilla [599] del último Modelo 200.'
        }
      ],
      getCasillas: (mockData) => getM202Casillas(mockData),
      alertasClave: [
        { tipo: 'info', titulo: 'Exención de presentación si último M200 ≤ 0 €', texto: 'Si tu sociedad tuvo pérdidas o cuota [599] a cero en el último Modelo 200 y tributas por Art. 40.2, no tienes obligación de presentar el Modelo 202 a cero.' }
      ]
    };

    guideObj.m200 = {
      title: 'Modelo 200 · Declaración Anual Impuesto sobre Sociedades',
      urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GE04.shtml',
      preguntasPrevias: [
        {
          pregunta: '¿Cuándo se presenta el Modelo 200?',
          badge: '1 al 25 de Julio (Año +1)',
          explicacion: 'Para ejercicios que coinciden con el año natural, del 1 al 25 de julio del año siguiente (domiciliación hasta el 20 de julio).'
        },
        {
          pregunta: '¿Qué tipo impositivo aplica a tu SL?',
          badge: 'Micro 19%-21% (2026) / 21%-22% / PYME 23% / Gen. 25%',
          explicacion: 'Verifica en Ajustes > Naturaleza Fiscal el tipo aplicable (Ley 7/2024: Micro < 1M INCN 19%/21% en 2026) y si aplican bases imponibles negativas (BIN).'
        }
      ],
      getCasillas: (mockData) => getM200Casillas(mockData),
      alertasClave: [
        { tipo: 'warning', titulo: 'Pre-cierre fiscal operativo (Borrador orientativo)', texto: 'Autogest calcula la estimación fiscal a partir de ingresos y gastos registrados. Recuerda incluir amortizaciones contables y dotaciones con tu asesor antes del depósito oficial en el Registro Mercantil.' }
      ]
    };

    guideObj.m123 = {
      title: 'Modelo 123 · Retenciones Capital Mobiliario (Dividendos e Intereses)',
      urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GH03.shtml',
      preguntasPrevias: [
        {
          pregunta: '¿Hay que presentarlo si no se han repartido dividendos?',
          badge: 'No (Sin presentación negativa)',
          explicacion: 'El Modelo 123 solo se presenta en los trimestres en los que la SL acuerde y pague dividendos o abone intereses de préstamos socio-sociedad.'
        },
        {
          pregunta: '¿Tipo de retención vigente?',
          badge: '19% General',
          explicacion: 'Los dividendos e intereses de capital mobiliario llevan retención del 19% que la sociedad ingresa mediante el Modelo 123 y resume en enero en el Modelo 193.'
        }
      ],
      getCasillas: (mockData) => getM123Casillas(mockData),
      alertasClave: [
        { tipo: 'info', titulo: 'Cruce obligatorio con Modelo 193 en enero', texto: 'Todas las retenciones ingresadas en los Modelos 123 del año deben cuadrar al céntimo con el Resumen Anual Modelo 193 (1 al 31 de enero).' }
      ]
    };

    guideObj.m193 = {
      title: 'Modelo 193 · Resumen Anual Retenciones Capital Mobiliario',
      urlSede: 'https://sede.agenciatributaria.gob.es/',
      portalName: 'Sede de la AEAT (Informativas)',
      preguntasPrevias: [
        {
          pregunta: '¿Cuándo se presenta el Modelo 193?',
          badge: '1 al 31 de Enero (Año +1)',
          explicacion: 'Resumen informativo anual obligatorio solo si se presentaron Modelos 123 durante el ejercicio por dividendos o intereses a socios/terceros.'
        },
        {
          pregunta: '¿Qué requisito bloquea el envío?',
          badge: 'NIF completo por perceptor',
          explicacion: 'Cada perceptor (Clave A dividendos, Clave B intereses) requiere NIF válido y cuadre exacto con la suma de los 4 trimestres del Modelo 123.'
        }
      ],
      getCasillas: () => {
        const sel = getFiscalSelectionSafe();
        const m193 = calculateModelo193AnnualData(sel.year);
        const p1 = 'Resumen Anual Modelo 193 (1 al 31 de enero)';
        return formatCasillaRows([
          { box: '01', aeatPage: p1, officialLabel: 'Número total de perceptores / registros', humanLabel: 'Socios o acreedores que cobraron dividendos o intereses en todo el ejercicio', value: m193.totalPerceptores, isCount: true },
          { box: '02', aeatPage: p1, officialLabel: 'Suma anual de percepciones íntegras', humanLabel: 'Base anual bruta repartida en dividendos e intereses', value: m193.totalBase },
          { box: '03', aeatPage: p1, officialLabel: 'Suma anual de retenciones e ingresos a cuenta (19%)', humanLabel: 'Total anual que debe cuadrar con la suma de los Modelos 123 (1T..4T)', value: m193.totalRetenciones }
        ]);
      },
      alertasClave: [
        { tipo: 'info', titulo: 'Borrador orientativo · Verificar cuadre con 1T..4T', texto: 'Exporta el CSV desde la pestaña de cálculo y contrasta cada NIF antes de validar en la Sede Electrónica.' }
      ]
    };
  }

  registerSpecialModelGuides();

  // Exportación global
  globalScope.getGastoOperacionTipo = getGastoOperacionTipo;
  globalScope.getGastoAutoIvaRate = getGastoAutoIvaRate;
  globalScope.calculateModelo309QuarterData = calculateModelo309QuarterData;
  globalScope.updateModelo309 = updateModelo309;
  globalScope.recalcModelo309 = recalcModelo309;
  globalScope.getM309Casillas = getM309Casillas;

  globalScope.getM202PeriodForQuarter = getM202PeriodForQuarter;
  globalScope.getSociedadTaxConfig = getSociedadTaxConfig;
  globalScope.computeSociedadYtdResult = computeSociedadYtdResult;
  globalScope.calculateModelo202Data = calculateModelo202Data;
  globalScope.updateModelo202 = updateModelo202;
  globalScope.recalcModelo202 = recalcModelo202;
  globalScope.saveCurrentM202Payment = saveCurrentM202Payment;
  globalScope.getM202Casillas = getM202Casillas;

  globalScope.calculateISQuota = calculateISQuota;
  globalScope.calculateModelo200AnnualData = calculateModelo200AnnualData;
  globalScope.updateModelo200 = updateModelo200;
  globalScope.recalcModelo200 = recalcModelo200;
  globalScope.saveModelo200Overrides = saveModelo200Overrides;
  globalScope.syncM200ToM202Ref = syncM200ToM202Ref;
  globalScope.getM200Casillas = getM200Casillas;

  globalScope.getM123Records = getM123Records;
  globalScope.saveM123Records = saveM123Records;
  globalScope.calculateModelo123QuarterData = calculateModelo123QuarterData;
  globalScope.calculateModelo193AnnualData = calculateModelo193AnnualData;
  globalScope.addM123RecordFromUI = addM123RecordFromUI;
  globalScope.deleteM123Record = deleteM123Record;
  globalScope.updateModelo123 = updateModelo123;
  globalScope.recalcModelo123 = recalcModelo123;
  globalScope.updateModelo193 = updateModelo193;
  globalScope.exportModelo193CSV = exportModelo193CSV;
  globalScope.getM123Casillas = getM123Casillas;
})(typeof window !== 'undefined' ? window : globalThis);
