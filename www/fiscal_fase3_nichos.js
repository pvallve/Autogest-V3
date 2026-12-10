/**
 * AUTOGEST V2 — Motor Fiscal Fase 3: Colectivos Especiales y Nichos
 * =================================================================
 * Cubre:
 *  1. REAGP (Agricultura, Ganadería y Pesca — Arts. 124–134 LIVA)
 *  2. Artistas, Actores, Músicos y Técnicos Escénicos (RD-ley 1/2023 & Art. 101/109 LIRPF)
 *  3. Pescadores, Marinos Mercantes (ISM / RETM) & Minería (Coeficientes Reductores)
 *  4. Traders, Criptomonedas (FIFO + Escala Ahorro), Póker (Base General) & Modelos 721/720
 */

(function (global) {
  'use strict';

  const REAGP_RATE_AGRICOLA = 12;
  const REAGP_RATE_GANADERO_PESCA = 10.5;

  const SAVINGS_TAX_BRACKETS_AEAT = [
    { min: 0, max: 6000, rate: 0.19, label: 'Hasta 6.000 € (19%)' },
    { min: 6000, max: 50000, rate: 0.21, label: '6.000 € – 50.000 € (21%)' },
    { min: 50000, max: 200000, rate: 0.23, label: '50.000 € – 200.000 € (23%)' },
    { min: 200000, max: 300000, rate: 0.27, label: '200.000 € – 300.000 € (27%)' },
    { min: 300000, max: Infinity, rate: 0.30, label: 'Más de 300.000 € (30%)' }
  ];

  const ISM_MARINO_GROUPS = {
    '1': {
      id: '1',
      label: 'Grupo 1 — Capitanes, Oficiales y Grandes Buques (>150 TRB)',
      coefReductor: 0,
      baseMinimaEst: 1381.20,
      cuotaMensualAprox: 433.70,
      desc: 'Cotización por bases completas del Régimen Especial del Mar (ISM), sin coeficiente reductor.'
    },
    '2a': {
      id: '2a',
      label: 'Grupo 2ºA — Pesca / Cabotaje (50–150 TRB) · Reducción 1/3',
      coefReductor: 1 / 3,
      baseMinimaEst: 920.80,
      cuotaMensualAprox: 289.13,
      desc: 'Reducción legal de 1/3 (33,33%) en la base/cuota ISM para buques de 50 a 150 TRB.'
    },
    '2b': {
      id: '2b',
      label: 'Grupo 2ºB — Buques 10–50 TRB · Reducción 50%',
      coefReductor: 0.50,
      baseMinimaEst: 690.60,
      cuotaMensualAprox: 216.85,
      desc: 'Reducción legal del 50% en la cotización ISM para embarcaciones de 10 a 50 TRB.'
    },
    '3': {
      id: '3',
      label: 'Grupo 3º — Artes Menores (<10 TRB) y Mariscadores · Reducción 2/3',
      coefReductor: 2 / 3,
      baseMinimaEst: 460.40,
      cuotaMensualAprox: 144.57,
      desc: 'Mayor bonificación del ISM (reducción 2/3 = 66,67%) para mariscadores a pie y flota artesanal.'
    }
  };

  const MINERIA_COEFICIENTES = [
    { key: 'picador_interior', label: 'Picador / Barrenista / Posteador en Interior (0,50)', coef: 0.50 },
    { key: 'ayudante_interior', label: 'Ayudante o Técnico en Labores de Interior (0,40)', coef: 0.40 },
    { key: 'exterior_polvo', label: 'Canteras / Exterior con Exposición a Sílice (0,20)', coef: 0.20 },
    { key: 'resto_exterior', label: 'Resto de Personal Minero en Exterior (0,15)', coef: 0.15 }
  ];

  // =========================================================================
  // HELPERS INTERNOS Y STORAGE POR PERFIL
  // =========================================================================

  function safeNum(v) {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
  }

  function round2(v) {
    return Math.round((Number(v || 0) + Number.EPSILON) * 100) / 100;
  }

  function getProfSafe() {
    if (typeof global.getProfile === 'function') return global.getProfile() || {};
    if (typeof global.getCachedProfile === 'function') return global.getCachedProfile() || {};
    return global._testProfile || {};
  }

  function getProfileKeySuffix() {
    if (typeof global.getActiveProfileId === 'function') {
      const pid = global.getActiveProfileId();
      if (pid) return pid;
    }
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('autogest_active_profile_id');
        if (stored && stored !== 'null') return stored;
      }
    } catch (_) {}
    return 'legacy';
  }

  function fmtE(v) {
    if (typeof global.fmtMoney === 'function') return global.fmtMoney(v);
    return round2(v).toFixed(2).replace('.', ',') + ' €';
  }

  function esc(s) {
    if (typeof global.escHtmlStrict === 'function') return global.escHtmlStrict(s);
    if (typeof global.escapeHtml === 'function') return global.escapeHtml(s);
    return String(s ?? '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function getSelectedYearQuarter() {
    const yEl = typeof document !== 'undefined' ? document.getElementById('tax-year') : null;
    const qEl = typeof document !== 'undefined' ? document.getElementById('tax-quarter') : null;
    const year = parseInt(yEl ? yEl.value : new Date().getFullYear(), 10) || new Date().getFullYear();
    const quarter = parseInt(qEl ? qEl.value : Math.ceil((new Date().getMonth() + 1) / 3), 10) || 1;
    return { year, quarter };
  }

  function matchYearQuarter(dateStr, year, quarter) {
    if (!dateStr) return false;
    const s = String(dateStr).trim();
    // Formato DD/MM/YYYY o DD-MM-YYYY (estándar facturas AUTOGEST)
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
      const m = parseInt(dmy[2], 10);
      const y = parseInt(dmy[3], 10);
      const q = Math.ceil(m / 3);
      return y === year && (quarter ? q === quarter : true);
    }
    // Formato ISO YYYY-MM-DD (estándar gastos/tests)
    const ymd = s.match(/^(\d{4})[\/\-](\d{1,2})(?:[\/\-](\d{1,2}))?/);
    if (ymd) {
      const y = parseInt(ymd[1], 10);
      const q = Math.ceil(parseInt(ymd[2], 10) / 3);
      return y === year && (quarter ? q === quarter : true);
    }
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) return false;
    const q = Math.ceil((d.getMonth() + 1) / 3);
    return d.getFullYear() === year && (quarter ? q === quarter : true);
  }

  function isValidFiscalInvoice(doc) {
    if (!doc) return false;
    const t = doc.type || doc.tipo;
    if (t === 'presupuesto' || t === 'albaran') return false;
    if (doc.isOmitted || doc.anulada || doc.estado === 'anulada' || doc.esBorrador) return false;
    return true;
  }

  function isValidFiscalGasto(g) {
    if (!g || g.anulado) return false;
    if (g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal' || g.categoria === 'tributos') return false;
    return true;
  }

  function extractDocBase(doc) {
    if (doc.bruto !== undefined && doc.bruto !== null) return round2(safeNum(doc.bruto));
    if (doc.subtotal !== undefined && doc.subtotal !== null) return round2(safeNum(doc.subtotal));
    if (doc.base !== undefined && doc.base !== null) return round2(safeNum(doc.base));
    if (Array.isArray(doc.partidas) && doc.partidas.length > 0) {
      let sum = 0;
      doc.partidas.forEach(p => {
        const price = safeNum(p.precio);
        const qty = (p.cant !== undefined && p.cant !== null && String(p.cant).trim() !== '' && !Number.isNaN(parseFloat(p.cant)))
          ? safeNum(p.cant)
          : 1;
        sum += qty * price;
      });
      return round2(sum);
    }
    const total = safeNum(doc.total);
    const iva = safeNum(doc.ivaAmt);
    const irpf = safeNum(doc.irpfAmt);
    const reagp = safeNum(doc.reagpCompensacionAmt);
    return round2(total - iva - reagp + irpf);
  }

  function readStorageJson(key, fallback, legacyFallbackKey = null) {
    try {
      let raw = localStorage.getItem(key);
      if (!raw && legacyFallbackKey) {
        raw = localStorage.getItem(legacyFallbackKey);
      }
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeStorageJson(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (_) {}
  }

  function sanitizeCsvCell3(c) {
    const s = String(c ?? '');
    const safe = (/^[\t\r]/.test(s) || /^[\x00-\x20]*[=+\-@]/.test(s)) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function downloadCsvBlob(filename, rows, draftNotice = null) {
    const noticeRow = [draftNotice || 'BORRADOR INFORMATIVO DE TRABAJO — Verificar importes en Sede Electrónica antes de presentar'];
    const allRows = [noticeRow, ...rows];
    const csv = '\uFEFF' + allRows.map(r => r.map(sanitizeCsvCell3).join(';')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 150);
  }

  function activateSpecialCollectiveFromPane(collectiveKey) {
    const prof = getProfSafe();
    if (!prof || typeof global.saveProfile !== 'function') return;
    const updated = Object.assign({}, prof, { specialCollective: collectiveKey || 'ninguno' });
    global.saveProfile(updated);
    if (collectiveKey === 'reagp' && typeof updateReagpPane === 'function') updateReagpPane();
    if (collectiveKey === 'artistas' && typeof updateArtistasPane === 'function') updateArtistasPane();
    if (typeof global.renderFiscalDetails === 'function') global.renderFiscalDetails();
    toast(`Colectivo "${collectiveKey}" activado en tu perfil fiscal.`, 'success');
  }

  function openProfileSpecialCollectiveSettings() {
    if (typeof global.closeTaxModelPane === 'function') global.closeTaxModelPane();
    if (typeof global.openHubTab === 'function') {
      global.openHubTab('config');
    } else if (typeof global.switchTab === 'function') {
      global.switchTab('config');
    }
    setTimeout(() => {
      const el = document.getElementById('cfg-special-collective');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    }, 150);
  }

  function toast(msg, type = 'info') {
    if (typeof global.showToast === 'function') global.showToast(msg, type);
  }

  // =========================================================================
  // 1. REAGP (RÉGIMEN ESPECIAL AGRICULTURA, GANADERÍA Y PESCA)
  // =========================================================================

  function calculateReagpQuarterData(docs = [], gastos = [], year, quarter, prof = null) {
    const y = parseInt(year, 10) || new Date().getFullYear();
    const q = parseInt(quarter, 10) || 1;
    const p = prof || getProfSafe();
    const isReagpProfile = Boolean(p && p.specialCollective === 'reagp');
    const defaultRate = p && p.reagpTipo === 'ganadero_pesca_10_5' ? REAGP_RATE_GANADERO_PESCA : REAGP_RATE_AGRICOLA;

    let baseAgricola12 = 0;
    let compAgricola12 = 0;
    let baseGanadero105 = 0;
    let compGanadero105 = 0;
    let baseOtrasVentas = 0;
    let irpfRetenidoQuarter = 0;
    let annualBaseVentas = 0;
    let annualCompensaciones = 0;
    let annualIrpfRetenido = 0;
    const detailRows = [];

    (docs || []).forEach(doc => {
      if (!isValidFiscalInvoice(doc)) return;
      if (!matchYearQuarter(doc.fecha, y, 0)) return;

      const base = extractDocBase(doc);
      const rateRaw = safeNum(doc.reagpCompensacionRate);
      const rate = rateRaw > 0 ? rateRaw : (isReagpProfile && safeNum(doc.ivaAmt) === 0 ? defaultRate : 0);
      const comp = safeNum(doc.reagpCompensacionAmt) > 0
        ? round2(safeNum(doc.reagpCompensacionAmt))
        : (rate > 0 ? round2(base * rate / 100) : 0);
      const irpfAmt = safeNum(doc.irpfAmt) || round2(base * safeNum(doc.irpfRate ?? doc.irpf) / 100);

      if (rate > 0 || comp > 0) {
        annualBaseVentas += base;
        annualCompensaciones += comp;
        annualIrpfRetenido += irpfAmt;
      }

      if (!matchYearQuarter(doc.fecha, y, q)) return;

      if (rate === REAGP_RATE_AGRICOLA) {
        baseAgricola12 += base;
        compAgricola12 += comp;
      } else if (rate === REAGP_RATE_GANADERO_PESCA) {
        baseGanadero105 += base;
        compGanadero105 += comp;
      } else if (comp > 0) {
        baseAgricola12 += base;
        compAgricola12 += comp;
      } else {
        baseOtrasVentas += base;
      }
      if (rate > 0 || comp > 0) {
        irpfRetenidoQuarter += irpfAmt;
        detailRows.push({
          numero: doc.numero || doc.num || 'S/N',
          fecha: doc.fecha || '',
          cliente: (typeof doc.cliente === 'object' ? doc.cliente?.nombre : doc.cliente) || doc.clienteNombre || 'Comprador Agrario/Lonja',
          base,
          rate,
          comp,
          irpfAmt
        });
      }
    });

    let gastosTotalQuarter = 0;
    let gastosIvaNoDeducibleQuarter = 0;
    (gastos || []).forEach(g => {
      if (!isValidFiscalGasto(g)) return;
      if (!matchYearQuarter(g.fecha, y, q)) return;
      const multIrpf = typeof global.getGastoTaxMultipliers === 'function'
        ? (global.getGastoTaxMultipliers(g).multiplierIRPF || 1)
        : 1;
      const gTotal = round2((safeNum(g.total) || round2(safeNum(g.bruto ?? g.base) + safeNum(g.ivaAmt || g.cuotaIva))) * multIrpf);
      const gIva = round2(safeNum(g.ivaAmt || g.cuotaIva) * multIrpf);
      gastosTotalQuarter += gTotal;
      gastosIvaNoDeducibleQuarter += gIva;
    });

    const totalBaseReagp = round2(baseAgricola12 + baseGanadero105);
    const totalCompensaciones = round2(compAgricola12 + compGanadero105);
    const totalIngresoComputableIRPF = round2(totalBaseReagp + totalCompensaciones);

    return {
      year: y,
      quarter: q,
      isReagpProfile,
      defaultRate,
      exoneraM303: isReagpProfile,
      baseAgricola12: round2(baseAgricola12),
      compAgricola12: round2(compAgricola12),
      baseGanadero105: round2(baseGanadero105),
      compGanadero105: round2(compGanadero105),
      baseOtrasVentas: round2(baseOtrasVentas),
      totalBaseReagp,
      totalCompensaciones,
      totalIngresoComputableIRPF,
      irpfRetenidoQuarter: round2(irpfRetenidoQuarter),
      gastosTotalQuarter: round2(gastosTotalQuarter),
      gastosIvaNoDeducibleQuarter: round2(gastosIvaNoDeducibleQuarter),
      annualBaseVentas: round2(annualBaseVentas),
      annualCompensaciones: round2(annualCompensaciones),
      annualIngresoComputableIRPF: round2(annualBaseVentas + annualCompensaciones),
      annualIrpfRetenido: round2(annualIrpfRetenido),
      detailRows
    };
  }

  async function updateReagpPane() {
    const root = document.getElementById('reagp-calc-container');
    if (!root) return;
    const { year, quarter } = getSelectedYearQuarter();
    const docs = typeof global.getAllDocsFromDB === 'function' ? await global.getAllDocsFromDB() : [];
    const gastos = typeof global.getAllGastosFromDB === 'function' ? await global.getAllGastosFromDB() : [];
    const res = calculateReagpQuarterData(docs, gastos, year, quarter, getProfSafe());
    global._lastReagpResult = res;

    const statusBadge = res.isReagpProfile
      ? `<div style="background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.4);color:#10b981;padding:12px 14px;border-radius:10px;font-size:13px;margin-bottom:14px;">
          <strong>✅ Colectivo REAGP Activo (${res.defaultRate}% por defecto) — EXONERADO DEL MODELO 303</strong><br>
          <span style="color:var(--text-dim, var(--text-secondary));">Arts. 124–134 LIVA: no presentas IVA trimestral. La compensación cobrada (+${res.defaultRate}%) suma como mayor ingreso en IRPF y el IVA soportado en compras es mayor gasto deducible.</span>
        </div>`
      : `<div style="background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);color:#d97706;padding:12px 14px;border-radius:10px;font-size:13px;margin-bottom:14px;">
          <strong>ℹ️ Modo Simulador REAGP</strong> — Tu perfil fiscal actual no tiene seleccionado el Colectivo REAGP.<br>
          <span style="color:var(--text-dim, var(--text-secondary));">Actívalo para exonerar el Modelo 303 automáticamente y computar tus compensaciones (+12% / +10,5%).</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" class="btn btn-primary" style="font-size:12px;padding:6px 12px;" onclick="activateSpecialCollectiveFromPane('reagp')">🌾 Activar Colectivo REAGP</button>
            <button type="button" class="btn btn-secondary" style="font-size:12px;padding:6px 12px;" onclick="openProfileSpecialCollectiveSettings()">⚙️ Ir a Ajustes → Colectivo</button>
          </div>
        </div>`;

    const rowsHtml = res.detailRows.length
      ? res.detailRows.map(r => `
          <tr>
            <td>${esc(r.fecha)}</td>
            <td><strong>${esc(r.numero)}</strong></td>
            <td>${esc(r.cliente)}</td>
            <td style="text-align:right;">${fmtE(r.base)}</td>
            <td style="text-align:center;"><span class="tax-badge tax-badge--info">${r.rate}%</span></td>
            <td style="text-align:right;color:#10b981;font-weight:700;">+${fmtE(r.comp)}</td>
            <td style="text-align:right;color:#ef4444;">-${fmtE(r.irpfAmt)}</td>
          </tr>`).join('')
      : `<tr><td colspan="7" style="text-align:center;color:var(--text-dim, var(--text-secondary));padding:18px;">Sin recibos o facturas con compensación REAGP en ${quarter}T ${year}. Al crear una factura selecciona el tipo de compensación +12% o +10,5%.</td></tr>`;

    root.innerHTML = `
      ${statusBadge}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:14px;">
        <div class="stat-card" style="padding:12px;">
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Base Ventas REAGP (${quarter}T)</div>
          <div style="font-size:18px;font-weight:800;margin-top:4px;">${fmtE(res.totalBaseReagp)}</div>
        </div>
        <div class="stat-card" style="padding:12px;">
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Compensación Cobrada (${quarter}T)</div>
          <div style="font-size:18px;font-weight:800;color:#10b981;margin-top:4px;">+${fmtE(res.totalCompensaciones)}</div>
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">12%: ${fmtE(res.compAgricola12)} · 10,5%: ${fmtE(res.compGanadero105)}</div>
        </div>
        <div class="stat-card" style="padding:12px;">
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Ingreso Computable IRPF (${quarter}T)</div>
          <div style="font-size:18px;font-weight:800;color:var(--primary, var(--accent));margin-top:4px;">${fmtE(res.totalIngresoComputableIRPF)}</div>
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Base + Compensación (Art. 28 LIRPF)</div>
        </div>
        <div class="stat-card" style="padding:12px;">
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Gasto Deducible Total c/ IVA (${quarter}T)</div>
          <div style="font-size:18px;font-weight:800;margin-top:4px;">${fmtE(res.gastosTotalQuarter)}</div>
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Incluye ${fmtE(res.gastosIvaNoDeducibleQuarter)} de IVA soportado</div>
        </div>
      </div>
      <div style="background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.25);padding:11px 14px;border-radius:8px;font-size:12px;margin-bottom:14px;">
        <strong>Acumulado Anual ${year}:</strong> Ventas ${fmtE(res.annualBaseVentas)} + Compensaciones <strong>${fmtE(res.annualCompensaciones)}</strong> = <strong>${fmtE(res.annualIngresoComputableIRPF)}</strong> (Retenciones IRPF soportadas: ${fmtE(res.annualIrpfRetenido)}). Recuerda: en Módulos Agrarios (Modelo 131) aplica el 2% sobre ingresos totales; en Estimación Directa el IVA de compras es mayor gasto.
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <strong style="font-size:13px;">Libro de Recibos Agrarios / Compensaciones REAGP (${quarter}T ${year})</strong>
        <button type="button" class="btn btn-secondary" onclick="exportReagpCSV()" style="font-size:12px;padding:6px 12px;">📥 Exportar CSV REAGP</button>
      </div>
      <div class="ag-table-scroll" style="overflow-x:auto;">
        <table class="data-table" style="min-width:560px;width:100%;font-size:12px;">
          <thead>
            <tr>
              <th>Fecha</th><th>Nº Recibo</th><th>Comprador / Lonja</th>
              <th style="text-align:right;">Base Venta</th><th style="text-align:center;">% Comp.</th>
              <th style="text-align:right;">Compensación</th><th style="text-align:right;">Ret. IRPF</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
    if (typeof global.refreshAeatGuideIfOpen === 'function') global.refreshAeatGuideIfOpen('reagp');
  }

  function exportReagpCSV() {
    const r = global._lastReagpResult;
    if (!r) return toast('Abre primero el panel REAGP para calcular.', 'warning');
    const rows = [
      ['Fecha', 'Recibo', 'Cliente/Comprador', 'Base (€)', 'Tipo REAGP (%)', 'Compensacion REAGP (€)', 'Retencion IRPF (€)']
    ];
    (r.detailRows || []).forEach(d => {
      rows.push([d.fecha, d.numero, d.cliente, round2(d.base), d.rate, round2(d.comp), round2(d.irpfAmt)]);
    });
    rows.push(['TOTAL TRIMESTRE', `${r.quarter}T ${r.year}`, '', r.totalBaseReagp, '', r.totalCompensaciones, r.irpfRetenidoQuarter]);
    downloadCsvBlob(`REAGP_${r.year}_T${r.quarter}.csv`, rows, 'BORRADOR REAGP — Recibos agrarios y compensaciones para traslado a IRPF / M131.');
    toast('CSV de compensaciones REAGP exportado.', 'success');
  }

  // =========================================================================
  // 2. ARTISTAS, ACTORES, MÚSICOS Y TÉCNICOS ESCÉNICOS (RD-LEY 1/2023)
  // =========================================================================

  function calculateArtistasStatus(docs = [], gastos = [], prof = null, year, options = {}) {
    const y = parseInt(year, 10) || new Date().getFullYear();
    let ingresosTotales = 0;
    let ingresosConRetencion = 0;
    let retencionesTotales = 0;
    let ingresosCon2Pct = 0;
    let prevYearIngresosFromDocs = 0;
    let prevYearConRetencionFromDocs = 0;

    (docs || []).forEach(doc => {
      if (!isValidFiscalInvoice(doc)) return;
      const base = extractDocBase(doc);
      const rate = safeNum(doc.irpfRate ?? doc.irpf);
      const irpfAmt = safeNum(doc.irpfAmt) || round2(base * rate / 100);
      if (matchYearQuarter(doc.fecha, y - 1, 0)) {
        prevYearIngresosFromDocs += base;
        if (rate > 0 || irpfAmt > 0) prevYearConRetencionFromDocs += base;
      }
      if (!matchYearQuarter(doc.fecha, y, 0)) return;
      ingresosTotales += base;
      if (rate > 0 || irpfAmt > 0) {
        ingresosConRetencion += base;
        retencionesTotales += irpfAmt;
      }
      if (rate === 2) {
        ingresosCon2Pct += base;
      }
    });

    let gastosDeducibles = 0;
    (gastos || []).forEach(g => {
      if (!isValidFiscalGasto(g)) return;
      if (!matchYearQuarter(g.fecha, y, 0)) return;
      const rawCost = typeof global.getGastoRawCostForIrpf === 'function'
        ? global.getGastoRawCostForIrpf(g, prof || {})
        : safeNum(g.bruto ?? g.base ?? g.total);
      const multIrpf = typeof global.getGastoTaxMultipliers === 'function'
        ? (global.getGastoTaxMultipliers(g).multiplierIRPF || 1)
        : 1;
      gastosDeducibles += round2(rawCost * multIrpf);
    });

    const pctRetenido = ingresosTotales > 0 ? round2((ingresosConRetencion / ingresosTotales) * 100) : 0;
    const hasPrevYearDocs = prevYearIngresosFromDocs > 0;
    const prevYearPctRetenido = hasPrevYearDocs
      ? round2((prevYearConRetencionFromDocs / prevYearIngresosFromDocs) * 100)
      : null;

    // Art. 109.2 RIRPF: se evalúa ≥70% en año anterior (o en año actual si es primer año sin facturación en y-1)
    const refPctM130 = options.prevYearRetainedPct !== undefined && options.prevYearRetainedPct !== null
      ? safeNum(options.prevYearRetainedPct)
      : (hasPrevYearDocs ? prevYearPctRetenido : pctRetenido);
    const exoneraM130 = (hasPrevYearDocs || ingresosTotales > 0) && refPctM130 >= 70;

    const prevYearInput = options.prevYearIncome !== undefined && options.prevYearIncome !== null
      ? safeNum(options.prevYearIncome)
      : (hasPrevYearDocs ? round2(prevYearIngresosFromDocs) : round2(ingresosTotales));

    const prevYearArtisticSharePct = options.prevYearArtisticSharePct !== undefined && options.prevYearArtisticSharePct !== '' && options.prevYearArtisticSharePct !== null
      ? Math.max(0, Math.min(100, safeNum(options.prevYearArtisticSharePct)))
      : 100;

    // RD-ley 1/2023 Art. 101.5.a LIRPF: tipo reducido 7% exige <15.000 € Y que representen >75% del total de rentas
    const eligible7Pct = prevYearInput < 15000 && prevYearArtisticSharePct > 75;
    const recommendedProfessionalRate = eligible7Pct ? 7 : 15;

    // Ley 7/2024 (DA 57ª LIRPF): rendimientos netos artísticos que excedan del 130% de la media de los 3 ejercicios anteriores → 30% reducción (tope base 150.000 €)
    const hasAvg3 = options.avgPrior3Years !== undefined && options.avgPrior3Years !== '' && options.avgPrior3Years !== null && safeNum(options.avgPrior3Years) > 0;
    const avgPrior3Years = hasAvg3 ? round2(Math.max(0, safeNum(options.avgPrior3Years))) : 0;
    const currentNetArtistic = round2(Math.max(0, round2(ingresosTotales - gastosDeducibles)));
    const ley7TargetNet = options.currentArtisticNet !== undefined && options.currentArtisticNet !== '' && options.currentArtisticNet !== null
      ? round2(Math.max(0, safeNum(options.currentArtisticNet)))
      : currentNetArtistic;
    const ley7Threshold130 = hasAvg3 ? round2(avgPrior3Years * 1.30) : 0;
    const ley7ExcessRaw = hasAvg3 ? Math.max(0, round2(ley7TargetNet - ley7Threshold130)) : 0;
    const ley7CapBase = Math.min(ley7ExcessRaw, 150000);
    const ley7Reduction30 = round2(ley7CapBase * 0.30);

    // Art. 32.1 LIRPF clásico (>2 años / notoriamente irregular, tope 300.000 €) o Ley 7/2024 (150.000 € sobre exceso 130%)
    const explicitIrr = Math.max(0, safeNum(options.irregularAmount));
    const irregularRaw = explicitIrr > 0 ? explicitIrr : ley7ExcessRaw;
    const maxCapArt32 = explicitIrr > 0 ? 300000 : 150000;
    const irregularCapBase = Math.min(irregularRaw, maxCapArt32);
    const irregularReduction30 = round2(irregularCapBase * 0.30);
    const irregularTaxableNet = round2(irregularRaw - irregularReduction30);
    const totalReduction30 = explicitIrr > 0 ? round2(irregularReduction30 + ley7Reduction30) : irregularReduction30;

    // Estimación ahorro en cuota Renta
    let ahorroFiscalIrregularEst = round2(totalReduction30 * 0.30);
    if (totalReduction30 > 0 && typeof global.calcularCuotaTarifaIRPF === 'function') {
      const baseOrd = Math.max(0, round2(ingresosTotales - gastosDeducibles));
      const cBefore = global.calcularCuotaTarifaIRPF(baseOrd);
      const cAfter = global.calcularCuotaTarifaIRPF(Math.max(0, round2(baseOrd - totalReduction30)));
      const beforeTot = safeNum(cBefore?.total ?? cBefore);
      const afterTot = safeNum(cAfter?.total ?? cAfter);
      if (beforeTot > afterTot) ahorroFiscalIrregularEst = round2(beforeTot - afterTot);
    }

    return {
      year: y,
      ingresosTotales: round2(ingresosTotales),
      ingresosConRetencion: round2(ingresosConRetencion),
      ingresosCon2Pct: round2(ingresosCon2Pct),
      retencionesTotales: round2(retencionesTotales),
      gastosDeducibles: round2(gastosDeducibles),
      pctRetenido,
      prevYearPctRetenido,
      exoneraM130ByPrevYear: hasPrevYearDocs,
      exoneraM130,
      prevYearReferenceIncome: round2(prevYearInput),
      prevYearArtisticSharePct,
      eligible7Pct,
      recommendedProfessionalRate,
      avgPrior3Years,
      ley7Threshold130,
      ley7ExcessBase: ley7ExcessRaw,
      ley7CapBase,
      ley7Reduction30,
      irregularRaw: round2(irregularRaw),
      irregularCapBase: round2(irregularCapBase),
      irregularReduction30,
      irregularTaxableNet,
      totalReduction30,
      ahorroFiscalIrregularEst
    };
  }

  function buildArtistasDynamicHtml(res) {
    const refPctStr = res.exoneraM130ByPrevYear
      ? `${res.prevYearPctRetenido}% en ${res.year - 1} (≥ 70% Art. 109.2 RIRPF)`
      : `${res.pctRetenido}% en ${res.year} (1er año / sin histórico ${res.year - 1})`;
    const m130Banner = res.exoneraM130
      ? `<div style="background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.4);color:#10b981;padding:12px 14px;border-radius:10px;font-size:13px;margin-bottom:14px;">
          <strong>✅ EXONERADO DEL MODELO 130 (${refPctStr})</strong><br>
          <span style="color:var(--text-dim, var(--text-secondary));">Según el Art. 109.2 RIRPF, al tener al menos el 70% de tus ingresos profesionales sujetos a retención en el ejercicio anterior (${res.year - 1}) o año de inicio, no presentas Modelo 130 trimestral.</span>
        </div>`
      : `<div style="background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);color:#d97706;padding:12px 14px;border-radius:10px;font-size:13px;margin-bottom:14px;">
          <strong>⚠️ OBLIGADO AL MODELO 130 (${refPctStr})</strong><br>
          <span style="color:var(--text-dim, var(--text-secondary));">El porcentaje con retención en ${res.exoneraM130ByPrevYear ? res.year - 1 : res.year} está por debajo del umbral del 70%. Debes liquidar el 20% trimestral en el Modelo 130.</span>
        </div>`;

    const rateBadgeColor = res.eligible7Pct ? '#10b981' : '#6366f1';
    const rateLabel = res.eligible7Pct
      ? `7% Reducido RD-ley 1/2023 (${fmtE(res.prevYearReferenceIncome)} &lt; 15k € y ${res.prevYearArtisticSharePct}% &gt; 75%)`
      : `15% General (${res.prevYearReferenceIncome >= 15000 ? '≥ 15.000 €' : `peso artístico ${res.prevYearArtisticSharePct}% ≤ 75%`})`;

    return {
      m130Banner,
      kpisHtml: `
        <div class="stat-card" style="padding:12px;">
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">% Facturación Retenida (${res.exoneraM130ByPrevYear ? `${res.year - 1} / ${res.year}` : res.year})</div>
          <div style="font-size:20px;font-weight:800;color:${res.exoneraM130 ? '#10b981' : '#d97706'};margin-top:4px;">${res.exoneraM130ByPrevYear ? `${res.prevYearPctRetenido}%` : `${res.pctRetenido}%`}</div>
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">${res.year}: ${fmtE(res.ingresosConRetencion)} de ${fmtE(res.ingresosTotales)} (${res.pctRetenido}%)</div>
        </div>
        <div class="stat-card" style="padding:12px;">
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Retención Artística Aplicable</div>
          <div style="font-size:18px;font-weight:800;color:${rateBadgeColor};margin-top:4px;">${res.recommendedProfessionalRate}% <span style="font-size:12px;font-weight:500;">(ó 2% contrato &lt;1a)</span></div>
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">${rateLabel}</div>
        </div>
        <div class="stat-card" style="padding:12px;">
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">IRPF Retenido Acumulado (${res.year})</div>
          <div style="font-size:18px;font-weight:800;margin-top:4px;">${fmtE(res.retencionesTotales)}</div>
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">En contratos 2%: ${fmtE(res.ingresosCon2Pct)} base</div>
        </div>
        <div class="stat-card" style="padding:12px;">
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Reducción 30% Art. 32.1 / Ley 7/2024</div>
          <div style="font-size:18px;font-weight:800;color:#10b981;margin-top:4px;">-${fmtE(res.totalReduction30)}</div>
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Ahorro estimado Renta: ${fmtE(res.ahorroFiscalIrregularEst)}</div>
        </div>
      `,
      summaryHtml: `
        <div>Base irregular &gt;2 años (Art. 32.1, máx 300k €): <strong>${fmtE(res.irregularRaw)}</strong> → Reducción 30%: <strong style="color:#10b981;">-${fmtE(res.irregularReduction30)}</strong>.</div>
        ${res.avgPrior3Years > 0 ? `<div style="margin-top:4px;"><strong>Ley 7/2024 (DA 57ª):</strong> Umbral 130% s/ media 3 años (${fmtE(res.avgPrior3Years)}): <strong>${fmtE(res.ley7Threshold130)}</strong> · Exceso computable (tope 150.000 €): ${fmtE(res.ley7CapBase)} → Reducción extra 30%: <strong style="color:#10b981;">-${fmtE(res.ley7Reduction30)}</strong>.</div>` : ''}
      `
    };
  }

  async function updateArtistasPane() {
    const root = document.getElementById('artistas-calc-container');
    if (!root) return;
    const { year } = getSelectedYearQuarter();
    const docs = typeof global.getAllDocsFromDB === 'function' ? await global.getAllDocsFromDB() : [];
    const gastos = typeof global.getAllGastosFromDB === 'function' ? await global.getAllGastosFromDB() : [];
    global._artistasDocsCache = docs;
    global._artistasGastosCache = gastos;

    const suf = getProfileKeySuffix();
    const prevSaved = readStorageJson(`autogest_artistas_sim_${suf}`, { prevYearIncome: '', prevYearShare: 100, avg3Years: '', irregularAmount: 0 }, suf === 'legacy' ? 'autogest_artistas_sim_default' : null);
    const opts = {
      prevYearIncome: prevSaved.prevYearIncome !== '' && prevSaved.prevYearIncome !== undefined ? safeNum(prevSaved.prevYearIncome) : undefined,
      prevYearArtisticSharePct: prevSaved.prevYearShare !== undefined && prevSaved.prevYearShare !== '' ? safeNum(prevSaved.prevYearShare) : 100,
      avgPrior3Years: prevSaved.avg3Years !== '' && prevSaved.avg3Years !== undefined ? safeNum(prevSaved.avg3Years) : 0,
      irregularAmount: safeNum(prevSaved.irregularAmount)
    };
    const res = calculateArtistasStatus(docs, gastos, getProfSafe(), year, opts);
    global._lastArtistasResult = res;
    renderArtistasResult(root, res, prevSaved);
    if (typeof global.refreshAeatGuideIfOpen === 'function') global.refreshAeatGuideIfOpen('artistas');
  }

  function renderArtistasResult(root, res, simState) {
    const parts = buildArtistasDynamicHtml(res);

    root.innerHTML = `
      <div id="artistas-m130-banner">${parts.m130Banner}</div>
      <div id="artistas-kpis-box" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:14px;">${parts.kpisHtml}</div>

      <div style="background:var(--bg-input, var(--bg-secondary));border:1px solid var(--border-color, var(--border));border-radius:10px;padding:14px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:10px;">🎬 Simulador Fiscal Artistas (RD-ley 1/2023 + Ley 7/2024 Reducción 30% hasta 150k/300k €)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;">
          <div>
            <label for="artistas-prev-year-income" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Ingresos artísticos año anterior (€)</label>
            <input type="number" id="artistas-prev-year-income" class="form-input" placeholder="Auto si vacío" value="${simState.prevYearIncome ?? ''}" oninput="recalcArtistasIrregular()">
          </div>
          <div>
            <label for="artistas-prev-year-share" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Peso artístico s/ rentas totales (%)</label>
            <input type="number" id="artistas-prev-year-share" class="form-input" min="0" max="100" placeholder=">75% para el 7%" value="${simState.prevYearShare ?? 100}" oninput="recalcArtistasIrregular()">
          </div>
          <div>
            <label for="artistas-avg3-income" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Media neta 3 años ant. (€ · Ley 7/2024)</label>
            <input type="number" id="artistas-avg3-income" class="form-input" placeholder="Exceso >130% (máx 150k)" value="${simState.avg3Years ?? ''}" oninput="recalcArtistasIrregular()">
          </div>
          <div>
            <label for="artistas-irregular-amount" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Rentas irregulares &gt;2a (€, máx. 300k)</label>
            <input type="number" id="artistas-irregular-amount" class="form-input" placeholder="Ej: 20000" value="${safeNum(simState.irregularAmount) || ''}" oninput="recalcArtistasIrregular()">
          </div>
        </div>
        <div id="artistas-irregular-summary" style="margin-top:10px;font-size:12px;color:var(--text-dim, var(--text-secondary));">${parts.summaryHtml}</div>
      </div>
    `;
  }

  function recalcArtistasIrregular() {
    const root = document.getElementById('artistas-calc-container');
    if (!root) return;
    const prevEl = document.getElementById('artistas-prev-year-income');
    const shareEl = document.getElementById('artistas-prev-year-share');
    const avg3El = document.getElementById('artistas-avg3-income');
    const irrEl = document.getElementById('artistas-irregular-amount');
    const prevVal = prevEl ? prevEl.value.trim() : '';
    const shareVal = shareEl && shareEl.value !== '' ? safeNum(shareEl.value) : 100;
    const avg3Val = avg3El ? avg3El.value.trim() : '';
    const irrVal = irrEl ? safeNum(irrEl.value) : 0;

    writeStorageJson(`autogest_artistas_sim_${getProfileKeySuffix()}`, {
      prevYearIncome: prevVal,
      prevYearShare: shareVal,
      avg3Years: avg3Val,
      irregularAmount: irrVal
    });

    const { year } = getSelectedYearQuarter();
    const res = calculateArtistasStatus(
      global._artistasDocsCache || [],
      global._artistasGastosCache || [],
      getProfSafe(),
      year,
      {
        prevYearIncome: prevVal !== '' ? safeNum(prevVal) : undefined,
        prevYearArtisticSharePct: shareVal,
        avgPrior3Years: avg3Val !== '' ? safeNum(avg3Val) : 0,
        irregularAmount: irrVal
      }
    );
    global._lastArtistasResult = res;

    const bannerBox = document.getElementById('artistas-m130-banner');
    const kpisBox = document.getElementById('artistas-kpis-box');
    const summaryEl = document.getElementById('artistas-irregular-summary');
    if (bannerBox && kpisBox && summaryEl) {
      const parts = buildArtistasDynamicHtml(res);
      bannerBox.innerHTML = parts.m130Banner;
      kpisBox.innerHTML = parts.kpisHtml;
      summaryEl.innerHTML = parts.summaryHtml;
    } else {
      renderArtistasResult(root, res, { prevYearIncome: prevVal, prevYearShare: shareVal, avg3Years: avg3Val, irregularAmount: irrVal });
    }
    if (typeof global.refreshAeatGuideIfOpen === 'function') global.refreshAeatGuideIfOpen('artistas');
  }

  // =========================================================================
  // 3. PESCADORES, MARINOS MERCANTES (ISM / RETM) & MINERÍA
  // =========================================================================

  function calculateMarinosMineriaStatus(options = {}) {
    const modo = options.modo === 'mineria' ? 'mineria' : 'marino';
    const targetYear = parseInt(options.year, 10) || getSelectedYearQuarter().year;
    const grupoKey = ISM_MARINO_GROUPS[options.grupoIsm] ? options.grupoIsm : '2a';
    const grp = ISM_MARINO_GROUPS[grupoKey];
    const ingresos = Math.max(0, safeNum(options.ingresosAnuales));
    const gastos = Math.max(0, safeNum(options.gastosAnuales));
    const baseElegida = Math.max(0, safeNum(options.baseElegida));

    // Cotización ISM 2026 (31,5%: contingencias comunes + profesionales + cese + MEI 0,90%) con reducción RETM
    const factorPago = 1 - grp.coefReductor;
    const cuotaMensual = baseElegida > 0
      ? round2(baseElegida * 0.315 * factorPago)
      : round2(grp.cuotaMensualAprox);
    const cuotaSinBonificacionMensual = baseElegida > 0
      ? round2(baseElegida * 0.315)
      : round2(grp.cuotaMensualAprox / (factorPago || 1));
    const ahorroIsmMensual = round2(Math.max(0, cuotaSinBonificacionMensual - cuotaMensual));
    const cuotaAnual = round2(cuotaMensual * 12);

    // Minería: coeficientes reductores jubilación
    const minItem = MINERIA_COEFICIENTES.find(m => m.key === options.coefMineriaKey) || MINERIA_COEFICIENTES[0];
    const anosTrabajados = Math.max(0, Math.min(45, safeNum(options.anosTrabajados)));
    const anosBonificacionJubilacion = round2(anosTrabajados * minItem.coef);
    const edadJubilacionEstimada = round2(Math.max(52, 65 - anosBonificacionJubilacion));

    // Comparativa fiscal estimada (Directa vs REAGP 10,5% Pesca vs Módulos 2%)
    const baseDirecta = Math.max(0, round2(ingresos - gastos - cuotaAnual));
    let cuotaIrpfDirecta = round2(baseDirecta * 0.22);
    if (typeof global.calcularCuotaTarifaIRPF === 'function' && baseDirecta > 0) {
      const c = global.calcularCuotaTarifaIRPF(baseDirecta);
      cuotaIrpfDirecta = round2(safeNum(c?.total ?? c));
    }
    const ingresoReagpConComp = round2(ingresos * 1.105);
    const compensacionPesca105 = round2(ingresos * 0.105);
    const pagoFraccionadoM131_2Pct = round2(ingresoReagpConComp * 0.02);

    return {
      year: targetYear,
      modo,
      grupo: grp,
      cuotaMensual,
      cuotaAnual,
      ahorroIsmMensual,
      ahorroIsmAnual: round2(ahorroIsmMensual * 12),
      ingresos,
      gastos,
      baseDirecta,
      cuotaIrpfDirecta,
      compensacionPesca105,
      pagoFraccionadoM131_2Pct,
      mineria: {
        categoria: minItem,
        anosTrabajados,
        anosBonificacionJubilacion,
        edadJubilacionEstimada
      }
    };
  }

  function updateMarinosPane() {
    const root = document.getElementById('marinos-calc-container');
    if (!root) return;
    const p = getProfSafe();
    const { year } = getSelectedYearQuarter();
    const suf = getProfileKeySuffix();
    const saved = readStorageJson(`autogest_marinos_sim_${suf}`, null, suf === 'legacy' ? 'autogest_marinos_sim_default' : null);
    const defaults = Object.assign({
      modo: p.specialCollective === 'mineria' ? 'mineria' : 'marino',
      grupoIsm: p.marinoGrupo && ISM_MARINO_GROUPS[p.marinoGrupo] ? p.marinoGrupo : '2a',
      baseElegida: 0,
      ingresosAnuales: 32000,
      gastosAnuales: 6500,
      coefMineriaKey: 'picador_interior',
      anosTrabajados: 15,
      year
    }, saved || {}, { year });
    const res = calculateMarinosMineriaStatus(defaults);
    global._lastMarinosResult = res;
    renderMarinosPane(root, res, defaults);
    if (typeof global.refreshAeatGuideIfOpen === 'function') global.refreshAeatGuideIfOpen('marinos');
  }

  function renderMarinosPane(root, res, st) {
    const grpOpts = Object.values(ISM_MARINO_GROUPS).map(g =>
      `<option value="${g.id}" ${st.grupoIsm === g.id ? 'selected' : ''}>${esc(g.label)}</option>`
    ).join('');
    const minOpts = MINERIA_COEFICIENTES.map(m =>
      `<option value="${m.key}" ${st.coefMineriaKey === m.key ? 'selected' : ''}>${esc(m.label)}</option>`
    ).join('');

    root.innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <button type="button" class="btn ${st.modo === 'marino' ? 'btn-primary' : 'btn-secondary'}" onclick="recalcMarinosMineria('marino')" style="font-size:12px;">⚓ Pesca / Marinos Mercantes (ISM)</button>
        <button type="button" class="btn ${st.modo === 'mineria' ? 'btn-primary' : 'btn-secondary'}" onclick="recalcMarinosMineria('mineria')" style="font-size:12px;">⛏️ Minería (Coeficientes Reductores)</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:14px;">
        ${st.modo === 'marino' ? `
          <div>
            <label for="marino-grupo-select" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Grupo de Cotización ISM (RETM)</label>
            <select id="marino-grupo-select" class="form-input" onchange="recalcMarinosMineria()">${grpOpts}</select>
          </div>
          <div>
            <label for="marino-base-input" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Base Mensual Elegida (€) <small>(0 = mínima)</small></label>
            <input type="number" id="marino-base-input" class="form-input" value="${safeNum(st.baseElegida)}" onchange="recalcMarinosMineria()">
          </div>
        ` : `
          <div>
            <label for="mineria-coef-select" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Puesto / Coeficiente Reductor (RD 2366/1984)</label>
            <select id="mineria-coef-select" class="form-input" onchange="recalcMarinosMineria()">${minOpts}</select>
          </div>
          <div>
            <label for="mineria-anos-input" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Años cotizados en Minería</label>
            <input type="number" id="mineria-anos-input" class="form-input" min="0" max="45" value="${safeNum(st.anosTrabajados)}" onchange="recalcMarinosMineria()">
          </div>
        `}
        <div>
          <label for="marino-ingresos-input" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Ingresos Anuales Estimados (€)</label>
          <input type="number" id="marino-ingresos-input" class="form-input" value="${safeNum(st.ingresosAnuales)}" onchange="recalcMarinosMineria()">
        </div>
        <div>
          <label for="marino-gastos-input" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Gastos Deducibles Anuales (€)</label>
          <input type="number" id="marino-gastos-input" class="form-input" value="${safeNum(st.gastosAnuales)}" onchange="recalcMarinosMineria()">
        </div>
      </div>

      ${st.modo === 'marino' ? `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:14px;">
          <div class="stat-card" style="padding:12px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Cuota ISM Estimada / Mes (31,5%)</div>
            <div style="font-size:18px;font-weight:800;color:var(--primary, var(--accent));margin-top:4px;">${fmtE(res.cuotaMensual)}</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Anual deducible: ${fmtE(res.cuotaAnual)}</div>
          </div>
          <div class="stat-card" style="padding:12px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Ahorro por Reducción RETM</div>
            <div style="font-size:18px;font-weight:800;color:#10b981;margin-top:4px;">${fmtE(res.ahorroIsmMensual)}/mes</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Reducción ${Math.round(res.grupo.coefReductor * 100)}% (${fmtE(res.ahorroIsmAnual)}/año)</div>
          </div>
          <div class="stat-card" style="padding:12px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Opción REAGP Pesca (+10,5%)</div>
            <div style="font-size:18px;font-weight:800;color:#10b981;margin-top:4px;">+${fmtE(res.compensacionPesca105)}</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Pago fraccionado M131 (2%): ${fmtE(res.pagoFraccionadoM131_2Pct)}/año</div>
          </div>
          <div class="stat-card" style="padding:12px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">IRPF Est. Directa (${res.year})</div>
            <div style="font-size:18px;font-weight:800;margin-top:4px;">${fmtE(res.cuotaIrpfDirecta)}</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Sobre rendimiento neto ${fmtE(res.baseDirecta)}</div>
          </div>
        </div>
        <div style="background:rgba(14,165,233,0.10);border:1px solid rgba(14,165,233,0.3);padding:11px 14px;border-radius:8px;font-size:12px;">
          <strong>${esc(res.grupo.label)}:</strong> ${esc(res.grupo.desc)}
        </div>
      ` : `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:14px;">
          <div class="stat-card" style="padding:12px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Coeficiente Reductor</div>
            <div style="font-size:20px;font-weight:800;color:var(--primary, var(--accent));margin-top:4px;">${res.mineria.categoria.coef.toFixed(2)}</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">${esc(res.mineria.categoria.label)}</div>
          </div>
          <div class="stat-card" style="padding:12px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Años de Adelanto Ganados</div>
            <div style="font-size:20px;font-weight:800;color:#10b981;margin-top:4px;">${res.mineria.anosBonificacionJubilacion} años</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Sobre ${res.mineria.anosTrabajados} años trabajados</div>
          </div>
          <div class="stat-card" style="padding:12px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Edad Estimada Jubilación</div>
            <div style="font-size:20px;font-weight:800;margin-top:4px;">${res.mineria.edadJubilacionEstimada} años</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Límite mínimo legal general: 52 años</div>
          </div>
          <div class="stat-card" style="padding:12px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">IRPF Est. Actividad (${res.year})</div>
            <div style="font-size:18px;font-weight:800;margin-top:4px;">${fmtE(res.cuotaIrpfDirecta)}</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Base neta: ${fmtE(res.baseDirecta)}</div>
          </div>
        </div>
        <div style="background:rgba(245,158,11,0.10);border:1px solid rgba(245,158,11,0.3);padding:11px 14px;border-radius:8px;font-size:12px;">
          <strong>Nota de Régimen Especial Minería:</strong> Los coeficientes reductores de la edad de jubilación (RD 2366/1984 y Estatuto del Minero) reducen la edad ordinaria de jubilación proporcionalmente a los años efectivamente trabajados en cada categoría profesional, sin recorte en el porcentaje de pensión.
        </div>
      `}
    `;
  }

  function recalcMarinosMineria(forceModo) {
    const root = document.getElementById('marinos-calc-container');
    if (!root) return;
    const { year } = getSelectedYearQuarter();
    const suf = getProfileKeySuffix();
    const prev = readStorageJson(`autogest_marinos_sim_${suf}`, { modo: 'marino' }, suf === 'legacy' ? 'autogest_marinos_sim_default' : null);
    const modo = forceModo || prev.modo || 'marino';
    const grupoEl = document.getElementById('marino-grupo-select');
    const baseEl = document.getElementById('marino-base-input');
    const coefEl = document.getElementById('mineria-coef-select');
    const anosEl = document.getElementById('mineria-anos-input');
    const ingEl = document.getElementById('marino-ingresos-input');
    const gasEl = document.getElementById('marino-gastos-input');

    const st = {
      year,
      modo,
      grupoIsm: grupoEl ? grupoEl.value : (prev.grupoIsm || '2a'),
      baseElegida: baseEl ? safeNum(baseEl.value) : (prev.baseElegida || 0),
      coefMineriaKey: coefEl ? coefEl.value : (prev.coefMineriaKey || 'picador_interior'),
      anosTrabajados: anosEl ? safeNum(anosEl.value) : (prev.anosTrabajados || 15),
      ingresosAnuales: ingEl ? safeNum(ingEl.value) : (prev.ingresosAnuales || 32000),
      gastosAnuales: gasEl ? safeNum(gasEl.value) : (prev.gastosAnuales || 6500)
    };
    writeStorageJson(`autogest_marinos_sim_${suf}`, st);
    const res = calculateMarinosMineriaStatus(st);
    global._lastMarinosResult = res;
    renderMarinosPane(root, res, st);
    if (typeof global.refreshAeatGuideIfOpen === 'function') global.refreshAeatGuideIfOpen('marinos');
  }

  // =========================================================================
  // 4. TRADERS, CRIPTOMONEDAS (FIFO), PÓKER & MODELOS 721 / 720
  // =========================================================================

  function calculateSavingsTaxScale(netGain) {
    const baseLiquid = Math.max(0, round2(safeNum(netGain)));
    if (baseLiquid <= 0) {
      return { baseLiquid: 0, cuotaIntegra: 0, tipoEfectivo: 0, marginalRate: 0.19, desglose: [] };
    }
    let cuota = 0;
    let marginalRate = 0.19;
    const desglose = [];
    for (const tr of SAVINGS_TAX_BRACKETS_AEAT) {
      if (baseLiquid <= tr.min) break;
      const slice = Math.min(baseLiquid, tr.max) - tr.min;
      const taxSlice = round2(slice * tr.rate);
      cuota += taxSlice;
      marginalRate = tr.rate;
      desglose.push({
        label: tr.label,
        baseTramo: round2(slice),
        ratePct: Math.round(tr.rate * 100),
        cuotaTramo: taxSlice
      });
    }
    cuota = round2(cuota);
    return {
      baseLiquid,
      cuotaIntegra: cuota,
      tipoEfectivo: round2((cuota / baseLiquid) * 100),
      marginalRate,
      desglose
    };
  }

  function extractOpYear(dateStr) {
    if (!dateStr) return null;
    const s = String(dateStr).trim();
    const ymd = s.match(/^(\d{4})[\/\-]/);
    if (ymd) return parseInt(ymd[1], 10);
    const dmy = s.match(/^\d{1,2}[\/\-]\d{1,2}[\/\-](\d{4})$/);
    if (dmy) return parseInt(dmy[1], 10);
    return null;
  }

  function calculateCryptoTradingFIFO(operations = [], targetYear = null) {
    const filterYear = targetYear ? parseInt(targetYear, 10) : null;
    const sorted = operations.map((op, idx) => ({ ...op, _idx: idx })).sort((a, b) => {
      const da = a.date ? String(a.date) : '';
      const db = b.date ? String(b.date) : '';
      if (da !== db) return da.localeCompare(db);
      return a._idx - b._idx;
    });

    const inventory = {};
    let totalProceeds = 0;
    let totalCostBasis = 0;
    let totalGains = 0;
    let totalLosses = 0;
    let stakingYieldEur = 0;
    let airdropYieldEur = 0;
    let uncoveredSalesCount = 0;
    const events = [];

    for (const op of sorted) {
      const opYear = extractOpYear(op.date);
      if (filterYear && opYear && opYear > filterYear) continue;
      const inTargetPeriod = !filterYear || opYear === filterYear;

      const asset = String(op.asset || 'BTC').trim().toUpperCase() || 'BTC';
      const type = String(op.type || 'buy').toLowerCase();
      const qty = Math.max(0, safeNum(op.qty));
      const unitPrice = Math.max(0, safeNum(op.unitPriceEur));
      const fee = Math.max(0, safeNum(op.feeEur));
      if (!inventory[asset]) inventory[asset] = [];

      if (type === 'buy' || type === 'staking' || type === 'airdrop') {
        if (qty <= 0) continue;
        const unitCost = (qty * unitPrice + fee) / qty;
        inventory[asset].push({ qty, unitCost });
        if (inTargetPeriod) {
          if (type === 'staking') {
            stakingYieldEur += qty * unitPrice;
          } else if (type === 'airdrop') {
            airdropYieldEur += qty * unitPrice;
          }
        }
      } else if (type === 'sell' || type === 'swap') {
        let remaining = qty;
        let matchedQty = 0;
        let costBasis = 0;
        const lots = inventory[asset];
        while (remaining > 1e-12 && lots.length > 0) {
          const head = lots[0];
          const take = Math.min(remaining, head.qty);
          costBasis += take * head.unitCost;
          head.qty -= take;
          remaining -= take;
          matchedQty += take;
          if (head.qty <= 1e-12) lots.shift();
        }
        const isUncovered = remaining > 1e-9;
        // Si la venta excede lotes registrados, se computa coste 0 sobre la fracción sin historial (criterio conservador AEAT)
        const grossValue = qty * unitPrice;
        const proceeds = grossValue - fee;
        const gain = round2(proceeds - costBasis);

        // Permuta cripto-cripto (swap): da alta el lote FIFO del activo recibido a valor de mercado
        if (type === 'swap') {
          const toAsset = String(op.targetAsset || op.toAsset || '').trim().toUpperCase();
          const toQty = Math.max(0, safeNum(op.targetQty || op.toQty));
          if (toAsset && toQty > 0) {
            if (!inventory[toAsset]) inventory[toAsset] = [];
            inventory[toAsset].push({ qty: toQty, unitCost: Math.max(0, proceeds) / toQty });
          }
        }

        if (inTargetPeriod) {
          if (isUncovered) uncoveredSalesCount += 1;
          totalProceeds += proceeds;
          totalCostBasis += costBasis;
          if (gain >= 0) totalGains += gain;
          else totalLosses += Math.abs(gain);
          events.push({
            asset,
            targetAsset: op.targetAsset || op.toAsset || '',
            type,
            date: op.date || '',
            qty: round2(qty),
            matchedQty: round2(matchedQty),
            proceeds: round2(proceeds),
            costBasis: round2(costBasis),
            gain
          });
        }
      }
    }

    const netCapitalGain = round2(totalProceeds - totalCostBasis);
    // Art. 49.1.b LIRPF: pérdidas netas de transmisión solo compensan hasta el 25% de rendimientos capital mobiliario (staking)
    let lossOffsetApplied = 0;
    let lossCarryForward = 0;
    let totalAhorroBase = 0;
    if (netCapitalGain >= 0) {
      totalAhorroBase = round2(netCapitalGain + stakingYieldEur);
    } else {
      const absLoss = Math.abs(netCapitalGain);
      const maxOffset25 = round2(stakingYieldEur * 0.25);
      lossOffsetApplied = Math.min(absLoss, maxOffset25);
      lossCarryForward = round2(Math.max(0, absLoss - lossOffsetApplied));
      totalAhorroBase = round2(Math.max(0, stakingYieldEur - lossOffsetApplied));
    }

    const taxResult = calculateSavingsTaxScale(totalAhorroBase);
    const remainingLots = Object.entries(inventory).map(([asset, lots]) => ({
      asset,
      qty: round2(lots.reduce((s, l) => s + l.qty, 0)),
      costBasis: round2(lots.reduce((s, l) => s + l.qty * l.unitCost, 0))
    })).filter(x => x.qty > 0.00001);

    return {
      targetYear: filterYear,
      totalProceeds: round2(totalProceeds),
      totalCostBasis: round2(totalCostBasis),
      totalGains: round2(totalGains),
      totalLosses: round2(totalLosses),
      netCapitalGain,
      stakingYieldEur: round2(stakingYieldEur),
      airdropYieldEur: round2(airdropYieldEur),
      lossOffsetApplied: round2(lossOffsetApplied),
      lossCarryForward: round2(lossCarryForward),
      baseAhorroTotal: totalAhorroBase,
      baseGeneralAirdrops: round2(airdropYieldEur),
      cuotaAhorro: taxResult.cuotaIntegra,
      tipoEfectivoAhorro: taxResult.tipoEfectivo,
      desgloseAhorro: taxResult.desglose,
      uncoveredSalesCount,
      remainingLots,
      events
    };
  }

  function calculatePokerNetResult(input) {
    let premios = 0;
    let jugado = 0;
    if (Array.isArray(input)) {
      input.forEach(s => {
        premios += Math.max(0, safeNum(s.premios ?? s.premio));
        jugado += Math.max(0, safeNum(s.jugado ?? s.buyIn));
      });
    } else if (input && typeof input === 'object') {
      premios = Math.max(0, safeNum(input.premios));
      jugado = Math.max(0, safeNum(input.jugado));
    }
    const netYield = round2(premios - jugado);
    const baseImponibleGeneral = netYield > 0 ? netYield : 0;
    const isLossYear = netYield < 0;
    let cuotaMarginalEstimada = 0;
    if (baseImponibleGeneral > 0) {
      if (typeof global.calcularCuotaTarifaIRPF === 'function') {
        const c = global.calcularCuotaTarifaIRPF(baseImponibleGeneral);
        cuotaMarginalEstimada = round2(safeNum(c?.total ?? c));
      } else {
        cuotaMarginalEstimada = round2(baseImponibleGeneral * 0.24);
      }
    }
    return {
      premios: round2(premios),
      jugado: round2(jugado),
      netYield,
      baseImponibleGeneral,
      isLossYear,
      cuotaMarginalEstimada,
      reglaLegal: 'Art. 33.5.d LIRPF: Tributa en la Base Imponible General únicamente la ganancia neta anual positiva (Premios - Jugado). Las pérdidas netas anuales (0 € computables) no compensan otros ingresos.'
    };
  }

  function calculateModelo721And720Status(foreignAssets = [], year) {
    const y = parseInt(year, 10) || new Date().getFullYear();
    const THRESHOLD = 50000;
    const totals = { cripto: 0, cuentas: 0, valores: 0, inmuebles: 0 };

    (foreignAssets || []).forEach(a => {
      const blk = String(a.block || (a.model === '721' ? 'cripto' : 'cuentas')).toLowerCase();
      // El saldo medio 4T solo computa en cuentas bancarias (M720 Bloque 1); M721, Valores e Inmuebles usan saldo/valor a 31/12
      const val = blk === 'cuentas'
        ? Math.max(safeNum(a.balance31Dec), safeNum(a.avgQ4Balance))
        : safeNum(a.balance31Dec);
      if (totals[blk] !== undefined) totals[blk] += val;
    });

    const obligado721 = totals.cripto > THRESHOLD;
    const obligado720Cuentas = totals.cuentas > THRESHOLD;
    const obligado720Valores = totals.valores > THRESHOLD;
    const obligado720Inmuebles = totals.inmuebles > THRESHOLD;

    return {
      year: y,
      nextFilingYear: y + 1,
      deadlineText: `1 de enero – 31 de marzo de ${y + 1}`,
      threshold: THRESHOLD,
      subsequentIncrementRuleEur: 20000,
      sanctionRegime: 'Arts. 198–199 LGT (Ley 5/2022)',
      totals: {
        cripto: round2(totals.cripto),
        cuentas: round2(totals.cuentas),
        valores: round2(totals.valores),
        inmuebles: round2(totals.inmuebles)
      },
      obligado721,
      obligado720Cuentas,
      obligado720Valores,
      obligado720Inmuebles,
      obligadoAlguno720: obligado720Cuentas || obligado720Valores || obligado720Inmuebles,
      assets: foreignAssets || []
    };
  }

  function getM721StorageKey() { return `autogest_m721_assets_${getProfileKeySuffix()}`; }
  function getCryptoStorageKey() { return `autogest_crypto_trades_${getProfileKeySuffix()}`; }
  function getPokerStorageKey(year) {
    const y = parseInt(year, 10) || getSelectedYearQuarter().year;
    return `autogest_poker_sim_${getProfileKeySuffix()}_${y}`;
  }

  async function updateModelo721Pane() {
    const root = document.getElementById('m721-calc-container');
    if (!root) return;
    const { year } = getSelectedYearQuarter();
    const suf = getProfileKeySuffix();

    const assets = readStorageJson(getM721StorageKey(), [], suf === 'legacy' ? 'autogest_m721_assets_default' : null);
    let patrimonioCripto = [];
    if (typeof global.getAllActivosFromDB === 'function') {
      try {
        const dbAct = await global.getAllActivosFromDB();
        patrimonioCripto = (dbAct || []).filter(a => String(a.tipo || '').toLowerCase() === 'cripto');
      } catch (_) {}
    }

    const trades = readStorageJson(getCryptoStorageKey(), [], suf === 'legacy' ? 'autogest_crypto_trades_default' : null);
    const poker = readStorageJson(getPokerStorageKey(year), null, `autogest_poker_sim_${suf}`) || { premios: 0, jugado: 0 };
    const status721 = calculateModelo721And720Status(assets, year);
    const fifoRes = calculateCryptoTradingFIFO(trades, year);
    const pokerRes = calculatePokerNetResult(poker);
    global._lastM721Result = { status721, fifoRes, pokerRes };

    const win721 = typeof global.getTaxModelWindowStatus === 'function'
      ? global.getTaxModelWindowStatus('m721', year, 4)
      : { badgeText: '1 ene – 31 mar', badgeClass: 'tax-badge--info' };

    const patrimonioNote = patrimonioCripto.length > 0 && assets.filter(a => a.block === 'cripto').length === 0
      ? `<div style="background:rgba(99,102,241,0.09);border:1px solid rgba(99,102,241,0.3);padding:10px 12px;border-radius:8px;font-size:12px;margin-bottom:12px;">
          💡 Detectados <strong>${patrimonioCripto.length}</strong> activo(s) de tipo <strong>Cripto</strong> en tu módulo de Patrimonio. Si están custodiados en un exchange extranjero (no autocustodia / cold wallet), regístralos abajo para vigilar el límite de 50.000 € del Modelo 721.
        </div>`
      : '';

    const uncoveredWarn = fifoRes.uncoveredSalesCount > 0
      ? `<div style="background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.4);color:#ef4444;padding:10px 12px;border-radius:8px;font-size:12px;margin-top:10px;">
          ⚠️ <strong>${fifoRes.uncoveredSalesCount} venta(s)/permuta(s) en ${year} sin lotes de compra suficientes:</strong> La AEAT computa coste de adquisición 0 € sobre la parte no justificada, disparando la ganancia tributable. Registra las compras históricas de ejercicios previos.
        </div>`
      : '';

    const carryForwardNote = fifoRes.lossCarryForward > 0
      ? `<div style="font-size:11px;color:var(--text-dim, var(--text-secondary));margin-top:4px;">Art. 49.1 LIRPF: Compensado máx. 25% s/ staking (${fmtE(fifoRes.lossOffsetApplied)}); saldo negativo compensable 4 años: <strong>${fmtE(fifoRes.lossCarryForward)}</strong>.</div>`
      : '';

    const blockCards = [
      { id: 'cripto', title: 'Modelo 721 · Cripto en Extranjero', total: status721.totals.cripto, ob: status721.obligado721 },
      { id: 'cuentas', title: 'M720 · Cuentas / Brókers Extr.', total: status721.totals.cuentas, ob: status721.obligado720Cuentas },
      { id: 'valores', title: 'M720 · Acciones / Valores Extr.', total: status721.totals.valores, ob: status721.obligado720Valores },
      { id: 'inmuebles', title: 'M720 · Inmuebles Extranjero', total: status721.totals.inmuebles, ob: status721.obligado720Inmuebles }
    ].map(b => {
      const pct = Math.min(100, Math.round((b.total / 50000) * 100));
      return `
        <div class="stat-card" style="padding:12px;border-color:${b.ob ? '#ef4444' : 'var(--border-color, var(--border))'};">
          <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">${b.title}</div>
          <div style="font-size:17px;font-weight:800;margin-top:4px;color:${b.ob ? '#ef4444' : 'var(--text-main, var(--text-primary))'};">${fmtE(b.total)}</div>
          <div style="height:5px;background:var(--bg-body, var(--bg-primary));border-radius:3px;margin:6px 0;overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:${b.ob ? '#ef4444' : '#10b981'};"></div>
          </div>
          <div style="font-size:11px;font-weight:700;color:${b.ob ? '#ef4444' : '#10b981'};">
            ${b.ob ? '⚠️ SUPERA 50.000 € — OBLIGADO' : `✓ Bajo límite (${pct}% de 50.000 €)`}
          </div>
        </div>
      `;
    }).join('');

    const assetsRows = assets.length
      ? assets.map(a => `
          <tr>
            <td><strong>${esc(a.block.toUpperCase())}</strong> (${a.block === 'cripto' ? 'M721' : 'M720'})</td>
            <td>${esc(a.name)}</td>
            <td>${esc(a.country || '—')}</td>
            <td>${esc(a.entityOrExchange || '—')}</td>
            <td style="text-align:right;font-weight:700;">${fmtE(a.balance31Dec)}</td>
            <td style="text-align:right;">${a.block === 'cuentas' ? fmtE(a.avgQ4Balance || 0) : '<span style="color:var(--text-dim);">N/A</span>'}</td>
            <td style="text-align:center;"><button type="button" class="btn btn-secondary" style="padding:3px 8px;font-size:11px;" data-id="${esc(a.id)}" onclick="deleteM721Asset(this.dataset.id)">🗑️</button></td>
          </tr>`).join('')
      : `<tr><td colspan="7" style="text-align:center;color:var(--text-dim, var(--text-secondary));padding:14px;">Sin activos o cuentas extranjeras añadidas. Registra saldos en Binance/Kraken/Interactive Brokers/DeGiro para controlar el umbral de 50.000 €.</td></tr>`;

    const tradesRows = trades.length
      ? trades.map(t => `
          <tr>
            <td>${esc(t.date || '—')}</td>
            <td><span class="tax-badge">${esc(String(t.type).toUpperCase())}</span></td>
            <td><strong>${esc(t.asset)}${t.targetAsset ? ` → ${esc(t.targetAsset)}` : ''}</strong></td>
            <td style="text-align:right;">${safeNum(t.qty)}${t.targetQty ? ` → ${safeNum(t.targetQty)}` : ''}</td>
            <td style="text-align:right;">${fmtE(t.unitPriceEur)}</td>
            <td style="text-align:right;">${fmtE(t.feeEur || 0)}</td>
            <td style="text-align:center;"><button type="button" class="btn btn-secondary" style="padding:3px 8px;font-size:11px;" data-id="${esc(t.id)}" onclick="deleteCryptoTrade(this.dataset.id)">🗑️</button></td>
          </tr>`).join('')
      : `<tr><td colspan="7" style="text-align:center;color:var(--text-dim, var(--text-secondary));padding:14px;">Sin operaciones cripto/trading. Añade compras, ventas o permutas para calcular tu ganancia FIFO y cuota del Ahorro.</td></tr>`;

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <div>
          <span class="tax-badge ${win721.badgeClass || 'tax-badge--info'}">${esc(win721.badgeText || 'Plazo 1 ene – 31 mar')}</span>
          <span style="font-size:12px;color:var(--text-dim, var(--text-secondary));margin-left:6px;">Presentación ejercicio ${year}: <strong>${esc(status721.deadlineText)}</strong></span>
        </div>
        <button type="button" class="btn btn-secondary" onclick="exportModelo721CSV()" style="font-size:12px;padding:6px 12px;">📥 Exportar CSV 721 / 720</button>
      </div>
      ${patrimonioNote}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:14px;">${blockCards}</div>
      <div style="background:rgba(14,165,233,0.08);border:1px solid rgba(14,165,233,0.28);padding:10px 12px;border-radius:8px;font-size:11.5px;margin-bottom:14px;color:var(--text-main, inherit);">
        <strong>⚖️ Regla de re-presentación (+20.000 €) y Régimen Sancionador (Ley 5/2022):</strong> Si ya presentaste M721/M720 anteriormente, solo re-presentas un bloque cuando el saldo aumente en más de <strong>+20.000 €</strong> respecto a la última declaración (o si cancelas/cierras una cuenta/activo). El régimen vigente sanciona conforme a <strong>Arts. 198–199 LGT</strong> (sin multas confiscatorias del 150%).
      </div>

      <div style="background:var(--bg-input, var(--bg-secondary));border:1px solid var(--border-color, var(--border));border-radius:10px;padding:14px;margin-bottom:14px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:10px;">🌍 Añadir Custodio / Cuenta / Inmueble en el Extranjero (Modelos 721 y 720)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:10px;">
          <select id="m721-new-block" class="form-input">
            <option value="cripto">M721 — Cripto Extranjero</option>
            <option value="cuentas">M720 — Cuentas / Bróker</option>
            <option value="valores">M720 — Acciones / ETFs</option>
            <option value="inmuebles">M720 — Inmuebles</option>
          </select>
          <input type="text" id="m721-new-name" class="form-input" placeholder="Descripción (ej. Cuenta BTC Binance)">
          <input type="text" id="m721-new-country" class="form-input" placeholder="País (ej. Irlanda / Malta)">
          <input type="text" id="m721-new-entity" class="form-input" placeholder="Custodio / Banco">
          <input type="number" id="m721-new-balance" class="form-input" placeholder="Saldo 31/12 (€)" step="0.01">
          <input type="number" id="m721-new-avgq4" class="form-input" placeholder="Media 4T (solo Cuentas)" step="0.01">
        </div>
        <button type="button" class="btn btn-primary" onclick="addM721AssetFromUI()" style="font-size:12px;padding:7px 14px;">+ Registrar Posición en Extranjero</button>
        <div class="ag-table-scroll" style="overflow-x:auto;margin-top:12px;">
          <table class="data-table" style="min-width:600px;width:100%;font-size:12px;">
            <thead>
              <tr><th>Bloque</th><th>Descripción</th><th>País</th><th>Entidad</th><th style="text-align:right;">Saldo 31/12</th><th style="text-align:right;">Media 4T</th><th style="text-align:center;">Acción</th></tr>
            </thead>
            <tbody>${assetsRows}</tbody>
          </table>
        </div>
      </div>

      <div style="background:var(--bg-input, var(--bg-secondary));border:1px solid var(--border-color, var(--border));border-radius:10px;padding:14px;margin-bottom:14px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:8px;">📈 Calculadora FIFO Criptomonedas / Trading · Año ${year} (Base del Ahorro 19%–30%)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:10px;">
          <input type="date" id="crypto-op-date" class="form-input" value="${year}-06-15">
          <select id="crypto-op-type" class="form-input" onchange="toggleCryptoSwapFields()">
            <option value="buy">Compra (Buy)</option>
            <option value="sell">Venta (Sell)</option>
            <option value="swap">Permuta (Swap)</option>
            <option value="staking">Staking (Base Ahorro)</option>
            <option value="airdrop">Airdrop / Bonus (Base General)</option>
          </select>
          <input type="text" id="crypto-op-asset" class="form-input" placeholder="Activo (ej. BTC)">
          <input type="number" id="crypto-op-qty" class="form-input" placeholder="Cantidad" step="any">
          <input type="number" id="crypto-op-price" class="form-input" placeholder="Precio unit. (€)" step="any">
          <input type="number" id="crypto-op-fee" class="form-input" placeholder="Comisión (€)" step="0.01" value="0">
          <input type="text" id="crypto-op-to-asset" class="form-input" placeholder="Activo recibido (ej. ETH)" style="display:none;">
          <input type="number" id="crypto-op-to-qty" class="form-input" placeholder="Cantidad recibida" step="any" style="display:none;">
        </div>
        <button type="button" class="btn btn-primary" onclick="addCryptoTradeFromUI()" style="font-size:12px;padding:7px 14px;">+ Añadir Operación FIFO</button>
        ${uncoveredWarn}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0;">
          <div class="stat-card" style="padding:10px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Ganancia/Pérdida FIFO (${year})</div>
            <div style="font-size:16px;font-weight:800;color:${fifoRes.netCapitalGain >= 0 ? '#10b981' : '#ef4444'};">${fmtE(fifoRes.netCapitalGain)}</div>
            ${carryForwardNote}
          </div>
          <div class="stat-card" style="padding:10px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Staking (Ahorro) / Airdrop (Gral)</div>
            <div style="font-size:16px;font-weight:800;">${fmtE(fifoRes.stakingYieldEur)}</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Airdrops Base General: ${fmtE(fifoRes.airdropYieldEur)}</div>
          </div>
          <div class="stat-card" style="padding:10px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Cuota Base Ahorro (19%–30%)</div>
            <div style="font-size:16px;font-weight:800;color:var(--primary, var(--accent));">${fmtE(fifoRes.cuotaAhorro)}</div>
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Tipo efectivo: ${fifoRes.tipoEfectivoAhorro}%</div>
          </div>
        </div>
        <div class="ag-table-scroll" style="overflow-x:auto;">
          <table class="data-table" style="min-width:560px;width:100%;font-size:12px;">
            <thead>
              <tr><th>Fecha</th><th>Tipo</th><th>Activo</th><th style="text-align:right;">Cantidad</th><th style="text-align:right;">Precio (€)</th><th style="text-align:right;">Comisión</th><th style="text-align:center;">Acción</th></tr>
            </thead>
            <tbody>${tradesRows}</tbody>
          </table>
        </div>
      </div>

      <div style="background:var(--bg-input, var(--bg-secondary));border:1px solid var(--border-color, var(--border));border-radius:10px;padding:14px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:8px;">🃏 Póker / Apuestas Online · ${year} (Base Imponible General — Art. 33.5.d LIRPF)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-bottom:10px;">
          <div>
            <label for="poker-premios-input" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Premios / Retiros Totales Año (€)</label>
            <input type="number" id="poker-premios-input" class="form-input" value="${safeNum(poker.premios)}" onchange="recalcPokerFromUI()">
          </div>
          <div>
            <label for="poker-jugado-input" style="font-size:12px;color:var(--text-dim, var(--text-secondary));display:block;margin-bottom:4px;">Cantidades Jugadas / Buy-ins (€)</label>
            <input type="number" id="poker-jugado-input" class="form-input" value="${safeNum(poker.jugado)}" onchange="recalcPokerFromUI()">
          </div>
          <div class="stat-card" style="padding:10px;">
            <div style="font-size:11px;color:var(--text-dim, var(--text-secondary));">Ganancia Neta Imputable (${year})</div>
            <div id="poker-net-output" style="font-size:17px;font-weight:800;color:${pokerRes.baseImponibleGeneral > 0 ? '#10b981' : 'var(--text-main, var(--text-primary))'};">${fmtE(pokerRes.baseImponibleGeneral)}</div>
            <div id="poker-note-output" style="font-size:11px;color:var(--text-dim, var(--text-secondary));">${pokerRes.isLossYear ? 'Año en pérdidas netas: 0 € computables (no compensan salario/negocio)' : 'Cuota IRPF est. aislada: ' + fmtE(pokerRes.cuotaMarginalEstimada)}</div>
          </div>
        </div>
      </div>
    `;
    if (typeof global.refreshAeatGuideIfOpen === 'function') global.refreshAeatGuideIfOpen('m721');
  }

  function toggleCryptoSwapFields() {
    const t = document.getElementById('crypto-op-type')?.value;
    const toA = document.getElementById('crypto-op-to-asset');
    const toQ = document.getElementById('crypto-op-to-qty');
    const show = t === 'swap';
    if (toA) toA.style.display = show ? 'block' : 'none';
    if (toQ) toQ.style.display = show ? 'block' : 'none';
  }

  function addM721AssetFromUI() {
    const block = document.getElementById('m721-new-block')?.value || 'cripto';
    const name = (document.getElementById('m721-new-name')?.value || '').trim();
    const country = (document.getElementById('m721-new-country')?.value || '').trim();
    const entityOrExchange = (document.getElementById('m721-new-entity')?.value || '').trim();
    const balance31Dec = safeNum(document.getElementById('m721-new-balance')?.value);
    const avgQ4Balance = block === 'cuentas' ? safeNum(document.getElementById('m721-new-avgq4')?.value) : 0;
    if (!name || balance31Dec <= 0) return toast('Indica descripción y saldo positivo a 31/12.', 'warning');
    const list = readStorageJson(getM721StorageKey(), []);
    list.push({ id: 'm721_' + Date.now(), model: block === 'cripto' ? '721' : '720', block, name, country, entityOrExchange, balance31Dec, avgQ4Balance });
    writeStorageJson(getM721StorageKey(), list);
    toast('Posición extranjera registrada.', 'success');
    updateModelo721Pane();
  }

  function deleteM721Asset(id) {
    const list = readStorageJson(getM721StorageKey(), []).filter(x => x.id !== id);
    writeStorageJson(getM721StorageKey(), list);
    updateModelo721Pane();
  }

  function addCryptoTradeFromUI() {
    const date = document.getElementById('crypto-op-date')?.value || new Date().toISOString().slice(0, 10);
    const type = document.getElementById('crypto-op-type')?.value || 'buy';
    const asset = (document.getElementById('crypto-op-asset')?.value || 'BTC').trim().toUpperCase();
    const qty = safeNum(document.getElementById('crypto-op-qty')?.value);
    const unitPriceEur = safeNum(document.getElementById('crypto-op-price')?.value);
    const feeEur = safeNum(document.getElementById('crypto-op-fee')?.value);
    const targetAsset = type === 'swap' ? (document.getElementById('crypto-op-to-asset')?.value || '').trim().toUpperCase() : '';
    const targetQty = type === 'swap' ? safeNum(document.getElementById('crypto-op-to-qty')?.value) : 0;
    if (!asset || qty <= 0) return toast('Indica activo y cantidad positiva.', 'warning');
    if (type === 'swap' && (!targetAsset || targetQty <= 0)) {
      return toast('En una permuta (swap), indica también el activo recibido y su cantidad.', 'warning');
    }
    const list = readStorageJson(getCryptoStorageKey(), []);
    list.push({ id: 'tr_' + Date.now(), date, type, asset, qty, unitPriceEur, feeEur, targetAsset, targetQty });
    writeStorageJson(getCryptoStorageKey(), list);
    toast('Operación añadida al motor FIFO.', 'success');
    updateModelo721Pane();
  }

  function deleteCryptoTrade(id) {
    const list = readStorageJson(getCryptoStorageKey(), []).filter(x => x.id !== id);
    writeStorageJson(getCryptoStorageKey(), list);
    updateModelo721Pane();
  }

  function recalcPokerFromUI() {
    const { year } = getSelectedYearQuarter();
    const premios = safeNum(document.getElementById('poker-premios-input')?.value);
    const jugado = safeNum(document.getElementById('poker-jugado-input')?.value);
    writeStorageJson(getPokerStorageKey(year), { premios, jugado });
    const res = calculatePokerNetResult({ premios, jugado });
    if (global._lastM721Result) global._lastM721Result.pokerRes = res;
    const netEl = document.getElementById('poker-net-output');
    const noteEl = document.getElementById('poker-note-output');
    if (netEl) netEl.textContent = fmtE(res.baseImponibleGeneral);
    if (noteEl) {
      noteEl.textContent = res.isLossYear
        ? 'Año en pérdidas netas: 0 € computables (no compensan salario/negocio)'
        : 'Cuota IRPF est. aislada: ' + fmtE(res.cuotaMarginalEstimada);
    }
    if (typeof global.refreshAeatGuideIfOpen === 'function') global.refreshAeatGuideIfOpen('m721');
  }

  function exportModelo721CSV() {
    const data = global._lastM721Result?.status721;
    if (!data) return toast('Abre primero el panel Modelo 721/720.', 'warning');
    const rows = [
      ['Modelo', 'Bloque', 'Descripcion', 'Pais', 'Entidad/Exchange', 'Saldo 31-Dic (€)', 'Saldo Medio 4T (€)']
    ];
    (data.assets || []).forEach(a => {
      rows.push([a.block === 'cripto' ? '721' : '720', a.block, a.name, a.country, a.entityOrExchange, round2(a.balance31Dec), a.block === 'cuentas' ? round2(a.avgQ4Balance || 0) : 'N/A']);
    });
    rows.push(['RESUMEN OBLIGACION', 'M721 Cripto >50k', data.obligado721 ? 'OBLIGADO' : 'NO OBLIGADO', '', '', data.totals.cripto, '']);
    rows.push(['RESUMEN OBLIGACION', 'M720 Cuentas >50k', data.obligado720Cuentas ? 'OBLIGADO' : 'NO OBLIGADO', '', '', data.totals.cuentas, '']);
    rows.push(['RESUMEN OBLIGACION', 'M720 Valores >50k', data.obligado720Valores ? 'OBLIGADO' : 'NO OBLIGADO', '', '', data.totals.valores, '']);
    rows.push(['RESUMEN OBLIGACION', 'M720 Inmuebles >50k', data.obligado720Inmuebles ? 'OBLIGADO' : 'NO OBLIGADO', '', '', data.totals.inmuebles, '']);
    downloadCsvBlob(`Informativa_721_720_${data.year}.csv`, rows, 'BORRADOR INFORMATIVO M721/M720 — Presentación 1 ene–31 mar (Año+1). Comprueba variaciones >+20.000 €.');
    toast('CSV informativo Modelos 721/720 exportado.', 'success');
  }

  // =========================================================================
  // 5. REGISTRO DE HOOKS EN EL MOTOR FISCAL PRINCIPAL
  // =========================================================================

  global._EXTRA_ANNUAL_MODELS = Object.assign(global._EXTRA_ANNUAL_MODELS || {}, {
    m720: true,
    m721: true
  });

  global._EXTRA_MODEL_DEADLINE = Object.assign(global._EXTRA_MODEL_DEADLINE || {}, {
    m721: function (y) {
      const nxt = y + 1;
      const isLeap = (nxt % 4 === 0 && nxt % 100 !== 0) || (nxt % 400 === 0);
      const wEnd = new Date(nxt, 2, 31, 23, 59, 59, 999);
      return {
        quarterStart: new Date(y, 0, 1, 0, 0, 0, 0),
        quarterEnd: new Date(y, 11, 31, 23, 59, 59, 999),
        windowStart: new Date(nxt, 0, 1, 0, 0, 0, 0),
        windowEnd: wEnd,
        domiciliacionEnd: wEnd,
        windowDuration: isLeap ? 91 : 90
      };
    },
    m720: function (y) {
      const nxt = y + 1;
      const isLeap = (nxt % 4 === 0 && nxt % 100 !== 0) || (nxt % 400 === 0);
      const wEnd = new Date(nxt, 2, 31, 23, 59, 59, 999);
      return {
        quarterStart: new Date(y, 0, 1, 0, 0, 0, 0),
        quarterEnd: new Date(y, 11, 31, 23, 59, 59, 999),
        windowStart: new Date(nxt, 0, 1, 0, 0, 0, 0),
        windowEnd: wEnd,
        domiciliacionEnd: wEnd,
        windowDuration: isLeap ? 91 : 90
      };
    }
  });

  global._EXTRA_TAX_MODEL_UPDATERS = Object.assign(global._EXTRA_TAX_MODEL_UPDATERS || {}, {
    reagp: updateReagpPane,
    artistas: updateArtistasPane,
    marinos: updateMarinosPane,
    m721: updateModelo721Pane
  });

  function formatGuideRow(box, aeatPage, officialLabel, humanLabel, valOrText, opts = {}) {
    const copyable = opts.copyable !== undefined ? opts.copyable : false;
    const formatted = opts.formatted !== undefined ? String(opts.formatted) : (typeof valOrText === 'number' ? fmtE(valOrText) : String(valOrText ?? '—'));
    return {
      box: String(box || '—'),
      aeatPage: String(aeatPage || ''),
      officialLabel: String(officialLabel || ''),
      humanLabel: String(humanLabel || ''),
      rawVal: valOrText,
      rawCopy: opts.rawCopy !== undefined ? String(opts.rawCopy) : (typeof valOrText === 'number' ? round2(valOrText).toFixed(2).replace('.', ',') : formatted),
      formatted,
      formattedVal: formatted,
      copyable
    };
  }

  function registerFase3Guides() {
    const guideObj = typeof AEAT_MODELS_GUIDE !== 'undefined' ? AEAT_MODELS_GUIDE : global.AEAT_MODELS_GUIDE;
    if (!guideObj || typeof guideObj !== 'object') return;

    guideObj.reagp = {
      title: 'REAGP · Régimen Especial de Agricultura, Ganadería y Pesca (Arts. 124–134 LIVA)',
      portalName: 'Sede Electrónica AEAT',
      urlSede: 'https://sede.agenciatributaria.gob.es',
      preguntasPrevias: [
        {
          pregunta: '¿Tengo que presentar Modelo 303 en REAGP?',
          badge: 'Exonerado M303',
          explicacion: 'No. No repercutirás ni liquidarás IVA trimestral. Cobras una compensación a tanto alzado (+12% agrícola/forestal o +10,5% ganadero/pesquero) sobre el recibo del comprador.'
        },
        {
          pregunta: '¿Cómo tributa la compensación REAGP en Renta?',
          badge: 'Mayor ingreso IRPF',
          explicacion: 'Base + compensación suman como ingreso íntegro en Estimación Directa o Módulos Agrarios (M131 2%), y el IVA de tus compras es mayor gasto.'
        }
      ],
      getCasillas: () => {
        const d = global._lastReagpResult || calculateReagpQuarterData([], [], getSelectedYearQuarter().year, getSelectedYearQuarter().quarter, getProfSafe());
        return [
          formatGuideRow('AGR-12%', 'REAGP · LIVA Arts. 124–134', 'Compensación Agrícola y Forestal (12%)', 'Base + compensación a trasladar a IRPF / M131 Casilla [05]', d.compAgricola12 || 0, { copyable: true }),
          formatGuideRow('GAN-10,5%', 'REAGP · LIVA Arts. 124–134', 'Compensación Ganadera y Pesquera (10,5%)', 'Aplicable en explotaciones ganaderas y pesca marítima', d.compGanadero105 || 0, { copyable: true }),
          formatGuideRow('IRPF-TOT', 'IRPF · Art. 28 LIRPF', 'Ingreso computable del trimestre (Base + Comp.)', 'Suma de ventas agrarias más compensaciones cobradas', d.totalIngresoComputableIRPF || 0, { copyable: true }),
          formatGuideRow('M303', 'Obligaciones IVA', 'Exoneración de autoliquidación trimestral IVA', 'Salvo renuncia expresa o exclusión del régimen especial', 'Exonerado', { copyable: false })
        ];
      },
      alertasClave: [
        { tipo: 'info', titulo: 'Recibo Agrario Oficial', texto: 'Quien emite el documento fiscal suele ser el adquirente (cooperativa/lonja) con tu conformidad; Autogest lo contabiliza para tu IRPF y Renta.' }
      ]
    };

    guideObj.artistas = {
      title: 'Artistas, Actores, Músicos y Técnicos Escénicos (RD-ley 1/2023 & Ley 7/2024)',
      portalName: 'Sede Electrónica AEAT',
      urlSede: 'https://sede.agenciatributaria.gob.es',
      preguntasPrevias: [
        {
          pregunta: '¿Cuándo estoy exonerado del Modelo 130 trimestral?',
          badge: '≥ 70% retenidos (Año ant.)',
          explicacion: 'Si al menos el 70% de tus ingresos profesionales del año natural anterior (o del propio trimestre en el primer año de alta) llevaron retención IRPF, no presentas Modelo 130.'
        },
        {
          pregunta: '¿Cuándo aplico el 7%, 15% o 2% y la reducción Ley 7/2024?',
          badge: '7% (<15k y >75%) · 130% Ley 7/2024',
          explicacion: 'Retención 7% requiere <15.000 € de ingresos el año previo Y que representen >75% del total de rentas. La Ley 7/2024 reduce un 30% el exceso neto sobre el 130% de la media de 3 años previos (tope base 150.000 €).'
        }
      ],
      getCasillas: () => {
        const d = global._lastArtistasResult || calculateArtistasStatus([], [], getProfSafe(), getSelectedYearQuarter().year);
        return [
          formatGuideRow('RET-%', 'IRPF · Art. 109.2 RIRPF', 'Porcentaje de ingresos retenidos (Referencia M130)', d.exoneraM130 ? 'Exonerado de presentar Modelo 130' : 'Obligado a presentar Modelo 130 (20%)', `${d.exoneraM130ByPrevYear ? d.prevYearPctRetenido : d.pctRetenido}%`, { copyable: false }),
          formatGuideRow('TIPO', 'IRPF · Art. 101.5.a LIRPF (RD-ley 1/2023)', 'Tipo retención profesional aplicable en factura', '7% si <15.000 € y >75% rentas; 15% general; 2% contrato <1 año', `${d.recommendedProfessionalRate}%`, { copyable: false }),
          formatGuideRow('LEY7/24', 'IRPF · DA 57ª (Ley 7/2024)', 'Reducción 30% s/ exceso 130% media 3 años (máx 150k)', 'Base de exceso aplicable cuando los ingresos puntuales disparan la tarifa', d.ley7Reduction30 || 0, { copyable: true }),
          formatGuideRow('ART.32', 'IRPF · Art. 32.1 LIRPF', 'Reducción 30% rentas irregulares >2 años (máx 300k)', 'Total reducción aplicable estimada en Renta', d.totalReduction30 || 0, { copyable: true })
        ];
      },
      alertasClave: [
        { tipo: 'info', titulo: 'Doble requisito para el 7% artístico', texto: 'Además de haber ingresado menos de 15.000 € el año anterior, dichos rendimientos deben superar el 75% de tu suma de trabajo + actividades.' }
      ]
    };

    guideObj.marinos = {
      title: 'Trabajadores del Mar (ISM / RETM) y Minería (Coeficientes Reductores)',
      portalName: 'Sede Electrónica Seguridad Social (ISM)',
      urlSede: 'https://www.seg-social.es',
      preguntasPrevias: [
        {
          pregunta: '¿Qué grupo ISM / RETM corresponde según tu barco?',
          badge: '1º · 2ºA (1/3) · 2ºB (50%) · 3º (2/3)',
          explicacion: 'El Instituto Social de la Marina aplica reducciones legales a la cotización según el Tonelaje de Registro Bruto (TRB) y el arte de pesca o marisqueo.'
        },
        {
          pregunta: '¿Cómo funcionan los coeficientes de Minería?',
          badge: '0,15 a 0,50 (RD 2366/1984)',
          explicacion: 'Adelantan la edad ordinaria de jubilación multiplicando los años cotizados en cada puesto minero por su coeficiente oficial, hasta el mínimo de 52 años.'
        }
      ],
      getCasillas: () => {
        const d = global._lastMarinosResult || calculateMarinosMineriaStatus({ year: getSelectedYearQuarter().year });
        return [
          formatGuideRow('ISM-MES', 'RETM · Instituto Social de la Marina', `Cuota mensual estimada (${d.grupo?.id || '2a'}) · Tipo 31,5%`, 'Cuota RETM bonificada según Tonelaje Registro Bruto', d.cuotaMensual || 0, { copyable: true }),
          formatGuideRow('ISM-ANU', 'IRPF · Gasto Deducible SS', 'Cotización anual ISM deducible en Estimación Directa', '12 mensualidades estimadas con reducción RETM', d.cuotaAnual || 0, { copyable: true }),
          formatGuideRow('MIN-EDAD', 'Minería · RD 2366/1984', 'Edad estimada acceso jubilación con coeficiente', `Adelanto acumulado: ${d.mineria?.anosBonificacionJubilacion || 0} años (mín. 52)`, `${d.mineria?.edadJubilacionEstimada || 65} años`, { copyable: false })
        ];
      },
      alertasClave: [
        { tipo: 'info', titulo: 'Cotización RETM vs Obligaciones AEAT', texto: 'Las altas, bases y grupos 1º/2ºA/2ºB/3º se gestionan en el Portal ISM de la Seguridad Social; las cuotas anuales pagadas son deducibles en tu IRPF AEAT.' }
      ]
    };

    guideObj.m721 = {
      title: 'Modelos 721 y 720 · Criptomonedas, Traders y Póker (1 ene – 31 mar)',
      portalName: 'Sede Electrónica AEAT',
      urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GI55.shtml',
      preguntasPrevias: [
        {
          pregunta: '¿Cuándo es obligatorio el Modelo 721 o 720?',
          badge: 'Saldo > 50.000 € por bloque',
          explicacion: 'El Modelo 721 declara monedas virtuales custodiadas en exchanges extranjeros (>50.000 € a 31/12). Las cold wallets en autocustodia no van en M721. En años siguientes solo re-declaras si el saldo crece >20.000 €.'
        },
        {
          pregunta: '¿Dónde tributan Crypto/Bolsa vs Airdrops vs Póker?',
          badge: 'Ahorro (19–30%) · Límite 25% · General',
          explicacion: 'Ventas/permutas FIFO y Staking van en Base del Ahorro (19%–30%; las pérdidas solo compensan hasta el 25% de staking/intereses). Airdrops y Póker van en Base General.'
        }
      ],
      getCasillas: () => {
        const last = global._lastM721Result || {};
        const s = last.status721 || calculateModelo721And720Status([], getSelectedYearQuarter().year);
        const f = last.fifoRes || { netCapitalGain: 0, stakingYieldEur: 0, airdropYieldEur: 0, cuotaAhorro: 0 };
        const p = last.pokerRes || { baseImponibleGeneral: 0 };
        return [
          formatGuideRow('M721', 'Informativa · 1 ene–31 mar (Año+1)', 'Saldo 31/12 Cripto en custodios extranjeros', s.obligado721 ? 'SUPERA 50.000 € — Obligado' : 'Bajo umbral 50.000 €', s.totals?.cripto || 0, { copyable: true }),
          formatGuideRow('M720-CTA', 'Informativa · 1 ene–31 mar (Año+1)', 'Cuentas bancarias/bróker extranjero (máx 31/12 o media 4T)', s.obligado720Cuentas ? 'SUPERA 50.000 € — Obligado' : 'Bajo umbral 50.000 €', s.totals?.cuentas || 0, { copyable: true }),
          formatGuideRow('FIFO-NET', 'Renta M100 · Base del Ahorro', 'Ganancia/Pérdida neta transmisiones cripto FIFO', 'Compensación máx. 25% con rendimientos de staking', f.netCapitalGain || 0, { copyable: true }),
          formatGuideRow('AHORRO', 'Renta M100 · Escala 19%–30%', 'Cuota estimada Base del Ahorro (FIFO + Staking)', 'Tipo aplicado sobre ganancias y staking tras compensación Art. 49.1', f.cuotaAhorro || 0, { copyable: true }),
          formatGuideRow('GENERAL', 'Renta M100 · Base Imponible General', 'Airdrops + Ganancias netas de Póker/Juego (≥ 0 €)', 'No compensable con pérdidas netas de juego (Art. 33.5.d LIRPF)', round2((f.airdropYieldEur || 0) + (p.baseImponibleGeneral || 0)), { copyable: true })
        ];
      },
      alertasClave: [
        { tipo: 'warning', titulo: 'Plazo improrrogable: 1 de enero al 31 de marzo (+20.000 € posteriores)', texto: 'Presentación anual del 1 de enero al 31 de marzo. Re-presentación posterior solo con incrementos >20.000 € por bloque o cierre de posiciones. Régimen sancionador vigente Arts. 198–199 LGT.' }
      ]
    };
  }
  registerFase3Guides();

  // =========================================================================
  // EXPORTS EN GLOBAL / WINDOW
  // =========================================================================

  global.REAGP_RATE_AGRICOLA = REAGP_RATE_AGRICOLA;
  global.REAGP_RATE_GANADERO_PESCA = REAGP_RATE_GANADERO_PESCA;
  global.SAVINGS_TAX_BRACKETS_AEAT = SAVINGS_TAX_BRACKETS_AEAT;
  global.ISM_MARINO_GROUPS = ISM_MARINO_GROUPS;
  global.MINERIA_COEFICIENTES = MINERIA_COEFICIENTES;

  global.activateSpecialCollectiveFromPane = activateSpecialCollectiveFromPane;
  global.openProfileSpecialCollectiveSettings = openProfileSpecialCollectiveSettings;
  global.toggleCryptoSwapFields = toggleCryptoSwapFields;

  global.calculateReagpQuarterData = calculateReagpQuarterData;
  global.updateReagpPane = updateReagpPane;
  global.exportReagpCSV = exportReagpCSV;

  global.calculateArtistasStatus = calculateArtistasStatus;
  global.updateArtistasPane = updateArtistasPane;
  global.recalcArtistasIrregular = recalcArtistasIrregular;

  global.calculateMarinosMineriaStatus = calculateMarinosMineriaStatus;
  global.updateMarinosPane = updateMarinosPane;
  global.recalcMarinosMineria = recalcMarinosMineria;

  global.calculateSavingsTaxScale = calculateSavingsTaxScale;
  global.calculateCryptoTradingFIFO = calculateCryptoTradingFIFO;
  global.calculatePokerNetResult = calculatePokerNetResult;
  global.calculateModelo721And720Status = calculateModelo721And720Status;
  global.updateModelo721Pane = updateModelo721Pane;
  global.addM721AssetFromUI = addM721AssetFromUI;
  global.deleteM721Asset = deleteM721Asset;
  global.addCryptoTradeFromUI = addCryptoTradeFromUI;
  global.deleteCryptoTrade = deleteCryptoTrade;
  global.recalcPokerFromUI = recalcPokerFromUI;
  global.exportModelo721CSV = exportModelo721CSV;
})(typeof window !== 'undefined' ? window : globalThis);
