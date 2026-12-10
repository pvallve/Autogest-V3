// --- Safe Contact Helper (Security Audited: E.164, anti-DTMF, anti-CRLF, wa.me without '+') ---
const SafeContact = {
  // Limpia y valida el teléfono según estándar E.164
  cleanPhone(phone) {
    if (!phone) return null;
    let raw = String(phone).trim();
    const hasPlus = raw.startsWith('+');
    const digits = raw.replace(/\D/g, '');
    
    // Validación de longitud E.164 (entre 9 y 15 dígitos)
    if (digits.length < 9 || digits.length > 15) return null;
    
    return {
      forTel: hasPlus ? `+${digits}` : digits,
      forWhatsApp: digits // WhatsApp exige dígitos puros sin '+'
    };
  },

  getWhatsAppUrl(phone, defaultText = '') {
    const p = this.cleanPhone(phone);
    if (!p) return null;
    const base = `https://wa.me/${p.forWhatsApp}`;
    return defaultText ? `${base}?text=${encodeURIComponent(defaultText)}` : base;
  },

  getTelUrl(phone) {
    const p = this.cleanPhone(phone);
    return p ? `tel:${p.forTel}` : null;
  },

  getMailtoUrl(email, subject = '', body = '') {
    if (!email) return null;
    const cleanEmail = String(email).trim();
    // Validación estricta anti-inyección de cabeceras (sin saltos de línea ni caracteres de control)
    if (/[\r\n\s<>]/.test(cleanEmail) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return null;
    }
    const params = [];
    if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
    if (body) params.push(`body=${encodeURIComponent(body)}`);
    
    return `mailto:${cleanEmail}${params.length ? '?' + params.join('&') : ''}`;
  }
};
window.SafeContact = SafeContact;

// --- Client Autocomplete ---
let clientTimeout = null;
async function showClientAutocomplete(query) {
  clearTimeout(clientTimeout);
  const container = document.getElementById('autocomplete-container');
  if (!query || query.length < 2) { container.style.display = 'none'; return; }
  
  clientTimeout = setTimeout(async () => {
    const clients = (await getAllClientesFromDB()) || [];
    const q = query.toLowerCase();
    const matches = clients.filter(c => (c.nombre || '').toLowerCase().includes(q) || (c.nif || '').toLowerCase().includes(q));
    
    if (matches.length === 0) { container.style.display = 'none'; return; }
    
    container.innerHTML = '';
    matches.forEach(c => {
      const div = document.createElement('div');
      div.className = 'autocomplete-item';
      div.innerHTML = `<strong>${esc(c.nombre)}</strong> <span style="font-size:10px;color:#aaa">${esc(c.nif || '')}</span>`;
      div.onclick = () => {
        document.getElementById('f-cliente').value = c.nombre || '';
        document.getElementById('f-dni').value = c.nif || '';
        document.getElementById('f-direccion').value = c.direccion || '';
        document.getElementById('f-contacto').value = c.contacto || '';
        container.style.display = 'none';
        queueDraftSave();
      };
      container.appendChild(div);
    });
    container.style.display = 'block';
  }, 300);
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#autocomplete-container') && e.target.id !== 'f-cliente') {
    const c = document.getElementById('autocomplete-container');
    if (c) c.style.display = 'none';
  }
  if (!e.target.closest('#gasto-provider-autocomplete') && e.target.id !== 'g-prov') {
    const gc = document.getElementById('gasto-provider-autocomplete');
    if (gc) gc.style.display = 'none';
  }
  if (!e.target.closest('#recurrente-provider-autocomplete') && e.target.id !== 'gr-prov') {
    const grc = document.getElementById('recurrente-provider-autocomplete');
    if (grc) grc.style.display = 'none';
  }
});

// --- Gastos Provider Autocomplete ---
async function getUniqueProviders() {
  const allProveedores = (await getAllProveedoresFromDB()) || [];
  const allGastos = (await getAllGastosFromDB()) || [];
  const allRecurrentes = (await getAllRecurrentesFromDB()) || [];
  
  const map = new Map();
  
  // 1. Process from CRM (highest priority for details)
  allProveedores.forEach(p => {
    if (p.nombre) {
      const name = p.nombre.trim();
      map.set(name, { proveedor: name, nif: p.nif || '', plazoPago: p.plazoPago || 0, timestamp: Date.now() });
    }
  });

  // 2. Process from legacy history
  const processEntry = (doc) => {
    if (doc.proveedor) {
      const name = doc.proveedor.trim();
      if (!map.has(name)) {
        map.set(name, { proveedor: name, nif: '', timestamp: doc.timestamp || Date.now() });
      } else {
        const existing = map.get(name);
        if (doc.timestamp > existing.timestamp) existing.timestamp = doc.timestamp;
      }
    }
  };
  
  allGastos.forEach(processEntry);
  allRecurrentes.forEach(processEntry);
  
  return Array.from(map.values()).sort((a,b) => b.timestamp - a.timestamp);
}

let providerTimeout = null;
async function showProviderAutocomplete(query, inputId, containerId) {
  clearTimeout(providerTimeout);
  const container = document.getElementById(containerId);
  if (!query || query.length < 2) { container.style.display = 'none'; return; }
  
  providerTimeout = setTimeout(async () => {
    const providers = await getUniqueProviders();
    const q = query.toLowerCase();
    const matches = providers.filter(p => p.proveedor.toLowerCase().includes(q) || (p.nif || '').toLowerCase().includes(q));
    
    if (matches.length === 0) { container.style.display = 'none'; return; }
    
    container.innerHTML = '';
    matches.forEach(p => {
      const div = document.createElement('div');
      div.className = 'autocomplete-item';
      div.innerHTML = `<strong>${esc(p.proveedor)}</strong> <span style="font-size:10px;color:#aaa">${esc(p.nif || '')}</span>`;
      div.onclick = () => {
        document.getElementById(inputId).value = p.proveedor;
        
        // Auto-fill NIF if it's the main gasto form
        if (inputId === 'g-prov' && document.getElementById('g-nif')) {
          if (p.nif) document.getElementById('g-nif').value = p.nif;
        }
        
        // Auto-fill payment status and due date if plazoPago is configured
        if (inputId === 'g-prov' && p.plazoPago > 0) {
          const rPendiente = document.querySelector('input[name="gasto_status"][value="pendiente"]');
          if (rPendiente) {
            rPendiente.checked = true;
            const wrap = document.getElementById('g-due-date-wrap');
            if (wrap) wrap.style.display = 'block';
            const dueDate = new Date();
            const invoiceDateStr = document.getElementById('g-fecha')?.value;
            if (invoiceDateStr) {
              dueDate.setTime(new Date(invoiceDateStr).getTime());
            }
            dueDate.setDate(dueDate.getDate() + p.plazoPago);
            const dueInput = document.getElementById('g-due-date');
            if (dueInput) dueInput.value = dueDate.toISOString().split('T')[0];
          }
        }
        
        container.style.display = 'none';
      };
      container.appendChild(div);
    });
    container.style.display = 'block';
  }, 300);
}

// --- CRM Logic (Directorio de Clientes & Proveedores) ---
let currentCrmTab = 'clientes';
let currentCrmViewMode = localStorage.getItem('autogest_crm_view_mode') || 'medium';
let crmChartPeriod = 'anio'; // 'mes', 'trimestre', 'anio', 'total'
let crmAnaliticaTarget = 'clientes'; // 'clientes' | 'proveedores'
let crmHemicicloSlices = [];
let crmHemicicloHoveredIdx = -1;

// Profile Modal State
let isCrmProfileFullscreen = false;
let currentProfileContact = null;
let currentProfileContactId = null;
let currentProfileContactType = 'cliente'; // 'cliente' | 'proveedor'
let currentProfileContactName = '';
let currentProfileDocs = [];
let currentProfilePresupuestos = [];
let currentCrmProfileTab = 'overview';
let crmProfDocsStatusFilter = 'all';
let crmProfileChartGranularity = 'mes'; // 'mes', 'trimestre', 'anio'
let crmBarChartData = [];
let crmBarHoveredIdx = -1;

function switchCrmAnaliticaTarget(target) {
  crmAnaliticaTarget = target;
  document.querySelectorAll('#crm-analitica-tab-clientes, #crm-analitica-tab-proveedores').forEach(btn => btn.classList.remove('active'));
  const btn = document.getElementById(`crm-analitica-tab-${target}`);
  if (btn) btn.classList.add('active');
  renderCrmHemiciclo();
}

function switchCrmChartPeriod(period) {
  crmChartPeriod = period;
  document.querySelectorAll('.fiscal-tab[id^="crm-chart-tab-"]').forEach(b => {
    b.classList.remove('active');
  });
  const activeBtn = document.getElementById(`crm-chart-tab-${period}`);
  if (activeBtn) activeBtn.classList.add('active');
  renderCrmHemiciclo();
}

function setCrmViewMode(mode) {
  currentCrmViewMode = mode;
  localStorage.setItem('autogest_crm_view_mode', mode);
  
  document.querySelectorAll('#crm-view-toggles .view-btn, #crm-view-toggles-prov .view-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById(`btn-crm-view-${mode}`);
  if (activeBtn) activeBtn.classList.add('active');
  const activeBtnProv = document.getElementById(`btn-crm-prov-view-${mode}`);
  if (activeBtnProv) activeBtnProv.classList.add('active');
  
  ['crm-list', 'crm-list-proveedores'].forEach(id => {
    const container = document.getElementById(id);
    if (container) {
      container.classList.remove('view-large', 'view-medium', 'view-small');
      container.classList.add(`view-${mode}`);
    }
  });
}

async function initCrmYearFilter() {
  const filterYearEl = document.getElementById('filter-crm-year');
  if (!filterYearEl) return;
  if (filterYearEl.options.length === 0) {
    const currentYear = new Date().getFullYear();
    const yearsSet = new Set([currentYear, currentYear - 1, currentYear - 2]);
    try {
      const allDocs = (await getAllFromDB()) || [];
      allDocs.forEach(doc => {
        const d = typeof parseDateToObj === 'function' ? parseDateToObj(doc.fecha) : new Date(doc.fecha);
        if (d && !isNaN(d.getTime())) yearsSet.add(d.getFullYear());
      });
      const allGastos = (await getAllGastosFromDB()) || [];
      allGastos.forEach(g => {
        const d = typeof parseDateToObj === 'function' ? parseDateToObj(g.fecha) : new Date(g.fecha);
        if (d && !isNaN(d.getTime())) yearsSet.add(d.getFullYear());
      });
    } catch (e) {
      console.warn('Error reading years for CRM filter:', e);
    }
    const sortedYears = Array.from(yearsSet).sort((a, b) => b - a);

    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = typeof t === 'function' ? t('all_years') : 'Todos los años';
    allOpt.setAttribute('data-i18n', 'all_years');
    filterYearEl.appendChild(allOpt);

    sortedYears.forEach(y => {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      filterYearEl.appendChild(opt);
    });

    filterYearEl.value = currentYear;
  }
}

function toggleCrmChartCollapse() {
  const content = document.getElementById('crm-breakdown-content') || document.getElementById('crm-analytics-content');
  const btn = document.getElementById('crm-chart-toggle-btn');
  if (!content) return;
  const isHidden = content.style.display === 'none';
  content.style.display = isHidden ? 'block' : 'none';
  if (btn) btn.textContent = isHidden ? 'Ocultar ▲' : 'Ver gráfico ▾';
  localStorage.setItem('autogest_crm_chart_collapsed', isHidden ? '0' : '1');
}
window.toggleCrmChartCollapse = toggleCrmChartCollapse;

function renderCrmLegend(slices) {
  const legendEl = document.getElementById('crm-breakdown-legend');
  if (!legendEl) return;
  if (!slices || slices.length === 0) {
    legendEl.innerHTML = `<span style="color:var(--text-dim); font-size:11px;">Sin movimientos registrados en este período</span>`;
    return;
  }

  let html = '';
  slices.forEach((slice, idx) => {
    const isOther = slice.name === 'Otros';
    const cursorStyle = isOther ? 'cursor:default;' : 'cursor:pointer;';
    const clickAttr = isOther ? '' : `onclick="handleCrmLegendClick(${idx})"`;
    const titleAttr = isOther ? '' : `title="Clic para ver ficha de ${esc(slice.name)}"`;

    html += `
      <div ${clickAttr} ${titleAttr} style="${cursorStyle} display:inline-flex; align-items:center; gap:6px; padding:4px 9px; border-radius:6px; background:var(--bg-input); border:1px solid var(--border-color); transition:all 0.15s; font-size:11px;" onmouseenter="highlightCrmSlice(${idx})" onmouseleave="unhighlightCrmSlice()">
        <span style="width:8px; height:8px; border-radius:50%; background:${slice.color}; display:inline-block; flex-shrink:0;"></span>
        <span style="font-weight:600; color:var(--text-main); max-width:140px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(slice.name)}:</span>
        <span style="color:var(--primary); font-weight:700;">${eur(slice.value)} €</span>
        <span style="color:var(--text-dim); font-size:10px; font-weight:600;">(${slice.pct.toFixed(1)}%)</span>
      </div>
    `;
  });
  legendEl.innerHTML = html;
}

function highlightCrmSlice(idx) {
  const canvas = document.getElementById('crm-hemiciclo-canvas');
  if (canvas && crmHemicicloSlices && crmHemicicloSlices[idx]) {
    drawCrmHemiciclo(canvas, crmHemicicloSlices, crmHemicicloSlices.reduce((a, b) => a + b.value, 0), idx);
  }
}

function unhighlightCrmSlice() {
  const canvas = document.getElementById('crm-hemiciclo-canvas');
  if (canvas && crmHemicicloSlices) {
    drawCrmHemiciclo(canvas, crmHemicicloSlices, crmHemicicloSlices.reduce((a, b) => a + b.value, 0), -1);
  }
}

function handleCrmLegendClick(idx) {
  if (!crmHemicicloSlices || !crmHemicicloSlices[idx]) return;
  const slice = crmHemicicloSlices[idx];
  if (slice.name && slice.name !== 'Otros') {
    openCrmProfileByName(slice.name, currentCrmTab === 'clientes' ? 'cliente' : 'proveedor', slice.id);
  }
}

// --- HEMICICLO (SEMICIRCULAR DONUT CHART) LOGIC ---
async function renderCrmHemiciclo() {
  const canvas = document.getElementById('crm-hemiciclo-canvas');
  if (!canvas) return;
  
  await initCrmYearFilter();

  const isClientes = (crmAnaliticaTarget || currentCrmTab) === 'clientes';
  const titleTextEl = document.getElementById('crm-summary-title-text');
  if (titleTextEl) {
    titleTextEl.textContent = isClientes ? 'Concentración de Facturación' : 'Concentración de Compras y Gastos';
  }
  const titleEl = document.getElementById('crm-analytics-title') || document.getElementById('crm-summary-title');
  if (titleEl && !titleTextEl) {
    titleEl.innerHTML = `<svg class="ag-icon ag-icon-sm ag-icon-primary"><use href="#ag-icon-trending-up"/></svg> <span>${isClientes ? 'Concentración de Facturación' : 'Concentración de Compras y Gastos'}</span>`;
  }
  const subtitleEl = document.getElementById('crm-analytics-subtitle');
  if (subtitleEl) {
    subtitleEl.innerHTML = isClientes ? 'Distribución por clientes en el período seleccionado' : 'Distribución por proveedores en el período seleccionado';
  }
  const labelEl = document.getElementById('crm-hemiciclo-label');
  if (labelEl) labelEl.textContent = isClientes ? 'Total Facturado' : 'Total Comprado';
  const totalEl = document.getElementById('crm-hemiciclo-total');

  // Apply collapse state on first render (V3: collapsed by default)
  const savedCrmColl = localStorage.getItem('autogest_crm_chart_collapsed');
  const isCollapsed = savedCrmColl === null ? true : (savedCrmColl === '1' || savedCrmColl === 'true');
  const contentEl = document.getElementById('crm-breakdown-content') || document.getElementById('crm-analytics-content');
  const toggleBtn = document.getElementById('crm-chart-toggle-btn');
  if (contentEl && !contentEl.dataset.initialized) {
    contentEl.style.display = isCollapsed ? 'none' : 'block';
    if (toggleBtn) toggleBtn.textContent = isCollapsed ? 'Ver gráfico ▾' : 'Ocultar ▲';
    contentEl.dataset.initialized = 'true';
  }

  const filterYearEl = document.getElementById('filter-crm-year');
  const selYear = filterYearEl ? filterYearEl.value : 'all';
  const filterQuarterEl = document.getElementById('filter-crm-quarter');
  const selQuarter = filterQuarterEl ? filterQuarterEl.value : 'all';

  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth();
  const curQ = Math.floor(curM / 3) + 1;

  // Filter helper matching Year, Quarter and quick period
  const matchesPeriod = (fechaStr) => {
    if (!fechaStr) return false;
    const d = typeof parseDateToObj === 'function' ? parseDateToObj(fechaStr) : new Date(fechaStr);
    if (!d || isNaN(d.getTime())) return false;
    if (crmChartPeriod === 'mes') {
      if (d.getFullYear() !== curY || d.getMonth() !== curM) return false;
    } else if (crmChartPeriod === 'trimestre') {
      const q = Math.floor(d.getMonth() / 3) + 1;
      if (d.getFullYear() !== curY || q !== curQ) return false;
    } else if (crmChartPeriod === 'anio') {
      if (d.getFullYear() !== curY) return false;
    } // 'total' includes all
    if (selYear !== 'all') {
      if (d.getFullYear() !== parseInt(selYear, 10)) return false;
    }
    if (selQuarter !== 'all') {
      const q = Math.floor(d.getMonth() / 3) + 1;
      if (q !== parseInt(selQuarter, 10)) return false;
    }
    return true;
  };

  const totalsMap = new Map();
  let grandTotal = 0;

  if (isClientes) {
    const clients = (await getAllClientesFromDB()) || [];
    const allDocs = (await getAllFromDB()) || [];
    const invoices = allDocs.filter(d => d.type === 'factura' && !d.isOmitted && matchesPeriod(d.fecha));
    
    // Seed all known clients
    clients.forEach(c => {
      if (c && c.nombre) {
        totalsMap.set(c.nombre.trim().toLowerCase(), { id: c.id, name: c.nombre.trim(), total: 0, nif: c.nif || '' });
      }
    });
    
    invoices.forEach(inv => {
      const name = (inv.cliente || 'Sin Nombre').trim();
      const key = name.toLowerCase();
      if (!totalsMap.has(key)) {
        totalsMap.set(key, { id: null, name: name, total: 0, nif: inv.dni || '' });
      }
      const entry = totalsMap.get(key);
      const val = parseFloat(inv.total) || 0;
      entry.total += val;
      grandTotal += val;
    });
  } else {
    const providers = (await getAllProveedoresFromDB()) || [];
    const allGastos = (await getAllGastosFromDB()) || [];
    const gastosInPeriod = allGastos.filter(g => matchesPeriod(g.fecha));
    
    providers.forEach(p => {
      if (p && p.nombre) {
        totalsMap.set(p.nombre.trim().toLowerCase(), { id: p.id, name: p.nombre.trim(), total: 0, nif: p.nif || '' });
      }
    });
    
    gastosInPeriod.forEach(g => {
      const name = (g.proveedor || 'Sin Proveedor').trim();
      const key = name.toLowerCase();
      if (!totalsMap.has(key)) {
        totalsMap.set(key, { id: null, name: name, total: 0, nif: '' });
      }
      const entry = totalsMap.get(key);
      const val = parseFloat(g.total) || 0;
      entry.total += val;
      grandTotal += val;
    });
  }

  if (totalEl) totalEl.textContent = eur(grandTotal) + ' €';

  // Filter items with total > 0 and sort desc
  const sortedItems = Array.from(totalsMap.values()).filter(x => x.total > 0).sort((a, b) => b.total - a.total);

  // Palettes
  const clientPalette = ['#367aa1', '#4caf50', '#f59e0b', '#00bcd4', '#e91e63', '#9c27b0', '#ff9800', '#607d8b'];
  const providerPalette = ['#b388ff', '#7c4dff', '#e040fb', '#00e676', '#ff9100', '#ff5252', '#00b0ff', '#78909c'];
  const palette = isClientes ? clientPalette : providerPalette;

  const topLimit = 6;
  const slices = [];
  let otherSum = 0;

  sortedItems.forEach((item, idx) => {
    if (idx < topLimit) {
      slices.push({
        id: item.id,
        name: item.name,
        value: item.total,
        pct: grandTotal > 0 ? (item.total / grandTotal) * 100 : 0,
        color: palette[idx % palette.length]
      });
    } else {
      otherSum += item.total;
    }
  });

  if (otherSum > 0) {
    slices.push({
      id: null,
      name: 'Otros',
      value: otherSum,
      pct: grandTotal > 0 ? (otherSum / grandTotal) * 100 : 0,
      color: '#78909c'
    });
  }

  crmHemicicloSlices = slices;
  drawCrmHemiciclo(canvas, slices, grandTotal, -1);
  initCrmHemicicloEvents();
  renderCrmLegend(slices);

  // V3 Pulse Bar
  const pulseTotalEl = document.getElementById('v3-crm-pulse-total');
  const pulseTrackEl = document.getElementById('v3-crm-pulse-track');
  const pulseMetaEl = document.getElementById('v3-crm-pulse-meta');
  if (pulseTotalEl) pulseTotalEl.textContent = eur(grandTotal) + ' €';
  if (pulseMetaEl) {
    pulseMetaEl.textContent = slices.length > 0
      ? `Top: ${slices[0].name} (${slices[0].pct.toFixed(0)}%)`
      : 'Sin movimientos en este período';
  }
  if (pulseTrackEl) {
    if (grandTotal > 0 && slices.length > 0) {
      pulseTrackEl.innerHTML = slices.map(s => `<span class="v3-pulse-seg" style="width:${s.pct.toFixed(1)}%; background:${s.color};"></span>`).join('');
    } else {
      pulseTrackEl.innerHTML = '';
    }
  }
}

function drawCrmHemiciclo(canvas, slices, grandTotal, hoveredIdx = -1) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = 360;
  const h = 165;
  
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  
  const cx = w / 2;
  const cy = h - 14;
  const baseR = 120;
  const innerR = 72;
  
  if (!slices || slices.length === 0 || grandTotal <= 0) {
    // Draw empty placeholder arch
    ctx.beginPath();
    ctx.arc(cx, cy, baseR, Math.PI, 2 * Math.PI, false);
    ctx.arc(cx, cy, innerR, 2 * Math.PI, Math.PI, true);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.restore();
    return;
  }
  
  let currentAngle = Math.PI; // 180 deg (left)
  const totalAngle = Math.PI; // 180 deg span (semicircle)
  const gap = slices.length > 1 ? 0.025 : 0;
  
  slices.forEach((slice, idx) => {
    const isHovered = (idx === hoveredIdx);
    const sliceAngle = (slice.value / grandTotal) * totalAngle;
    const startA = currentAngle + (gap / 2);
    const endA = currentAngle + sliceAngle - (gap / 2);
    const outerR = isHovered ? baseR + 6 : baseR;
    const inR = isHovered ? innerR - 2 : innerR;
    
    // Store slice geometric angles for hit detection
    slice.startAngle = startA;
    slice.endAngle = endA;
    slice.cx = cx;
    slice.cy = cy;
    slice.outerR = outerR;
    slice.innerR = inR;
    
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, startA, endA, false);
    ctx.arc(cx, cy, inR, endA, startA, true);
    ctx.closePath();
    
    ctx.fillStyle = slice.color;
    if (isHovered) {
      ctx.shadowColor = slice.color;
      ctx.shadowBlur = 14;
    } else {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }
    ctx.fill();
    
    currentAngle += sliceAngle;
  });
  
  ctx.restore();
}

function initCrmHemicicloEvents() {
  const canvas = document.getElementById('crm-hemiciclo-canvas');
  const tooltip = document.getElementById('crm-hemiciclo-tooltip');
  if (!canvas || canvas.dataset.hasEvents) return;
  canvas.dataset.hasEvents = 'true';
  
  canvas.addEventListener('mousemove', (e) => {
    if (!crmHemicicloSlices || crmHemicicloSlices.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const cx = 180;
    const cy = 151; // h - 14
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    let foundIdx = -1;
    if (dy <= 0 && dist >= 62 && dist <= 135) {
      let angle = Math.atan2(dy, dx);
      if (angle < 0) angle += 2 * Math.PI;
      
      foundIdx = crmHemicicloSlices.findIndex(s => angle >= s.startAngle && angle <= s.endAngle);
    }
    
    if (foundIdx !== crmHemicicloHoveredIdx) {
      crmHemicicloHoveredIdx = foundIdx;
      drawCrmHemiciclo(canvas, crmHemicicloSlices, crmHemicicloSlices.reduce((a,b)=>a+b.value, 0), crmHemicicloHoveredIdx);
    }
    
    if (foundIdx !== -1 && tooltip) {
      const slice = crmHemicicloSlices[foundIdx];
      document.getElementById('crm-tooltip-title').textContent = slice.name;
      document.getElementById('crm-tooltip-value').textContent = eur(slice.value) + ' €';
      document.getElementById('crm-tooltip-pct').textContent = `${slice.pct.toFixed(1)}% del total • Clic para ver ficha`;
      
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
      tooltip.style.display = 'block';
      canvas.style.cursor = 'pointer';
    } else if (tooltip) {
      tooltip.style.display = 'none';
      canvas.style.cursor = 'default';
    }
  });
  
  canvas.addEventListener('mouseleave', () => {
    crmHemicicloHoveredIdx = -1;
    if (tooltip) tooltip.style.display = 'none';
    const canvas = document.getElementById('crm-hemiciclo-canvas');
    if (canvas) drawCrmHemiciclo(canvas, crmHemicicloSlices, crmHemicicloSlices.reduce((a,b)=>a+b.value, 0), -1);
  });
  
  canvas.addEventListener('click', () => {
    if (crmHemicicloHoveredIdx !== -1) {
      const slice = crmHemicicloSlices[crmHemicicloHoveredIdx];
      if (slice && slice.name && slice.name !== 'Otros') {
        openCrmProfileByName(slice.name, currentCrmTab === 'clientes' ? 'cliente' : 'proveedor', slice.id);
      }
    }
  });
}

window.handleCrmLegendClick = handleCrmLegendClick;

// --- RETROSPECTIVE CRM AUTO-SCAN & SYNC ---
async function autoScanCrmEntriesFromDB() {
  try {
    const clients = (await getAllClientesFromDB()) || [];
    const providers = (await getAllProveedoresFromDB()) || [];
    const docs = (await getAllFromDB()) || [];
    const gastos = (await getAllGastosFromDB()) || [];
    
    const clientMap = new Map();
    clients.forEach(c => {
      if (c && c.nombre) clientMap.set(c.nombre.trim().toLowerCase(), c);
    });

    const providerMap = new Map();
    providers.forEach(p => {
      if (p && p.nombre) providerMap.set(p.nombre.trim().toLowerCase(), p);
    });
    
    let addedCount = 0;
    
    // Auto-create / enrich missing clients from invoices & budgets
    for (const doc of docs) {
      if (doc && doc.cliente && doc.cliente.trim()) {
        const cName = doc.cliente.trim();
        const key = cName.toLowerCase();
        if (!clientMap.has(key)) {
          const newClient = {
            nombre: cName,
            nif: doc.dni || '',
            direccion: doc.direccion || '',
            contacto: doc.contacto || '',
            telefono: '',
            email: '',
            notas: 'Importado automáticamente desde facturación'
          };
          const savedId = await saveClienteToDB(newClient);
          newClient.id = savedId;
          clientMap.set(key, newClient);
          addedCount++;
        }
      }
    }
    
    // Auto-create / enrich missing providers from expenses
    for (const g of gastos) {
      if (g && g.proveedor && g.proveedor.trim()) {
        const pName = g.proveedor.trim();
        const key = pName.toLowerCase();
        if (!providerMap.has(key) && !key.startsWith('inversión:')) {
          const newProv = {
            nombre: pName,
            nif: '',
            direccion: '',
            contacto: '',
            telefono: '',
            email: '',
            plazoPago: 0,
            notas: 'Importado automáticamente desde gastos'
          };
          const savedId = await saveProveedorToDB(newProv);
          newProv.id = savedId;
          providerMap.set(key, newProv);
          addedCount++;
        }
      }
    }
    
    if (addedCount > 0) {
      console.log(`CRM Auto-scan: synchronized ${addedCount} contacts from documents.`);
    }
  } catch (e) {
    console.warn('Auto-scan CRM error:', e);
  }
}

// --- QUICK ACTIONS FROM CRM CARDS ---
async function goToFacturaDirectWithClient(clientData) {
  if (typeof closeCrmProfileModal === 'function') closeCrmProfileModal();
  let clientObj = clientData;
  if (typeof clientData === 'number' || typeof clientData === 'string') {
    clientObj = await getClienteByIdFromDB(clientData);
    if (!clientObj && clientData) {
      const all = (await getAllClientesFromDB()) || [];
      clientObj = all.find(c => c.id === clientData || String(c.id) === String(clientData) || (c.nombre || '').trim().toLowerCase() === String(clientData).trim().toLowerCase());
    }
    if (!clientObj && typeof clientData === 'string' && clientData.trim()) {
      clientObj = { nombre: clientData.trim() };
    }
  }
  if (!clientObj) return;
  if (typeof goToEditor === 'function') await goToEditor('factura');
  setTimeout(() => {
    const fCli = document.getElementById('f-cliente');
    const fDni = document.getElementById('f-dni');
    const fDir = document.getElementById('f-direccion');
    const fCon = document.getElementById('f-contacto');
    if (fCli) fCli.value = clientObj.nombre || '';
    if (fDni) fDni.value = clientObj.nif || '';
    if (fDir) fDir.value = clientObj.direccion || '';
    if (fCon) fCon.value = clientObj.contacto || '';
    if (typeof queueDraftSave === 'function') queueDraftSave();
  }, 150);
}

async function goToPresupuestoDirectWithClient(clientData) {
  if (typeof closeCrmProfileModal === 'function') closeCrmProfileModal();
  let clientObj = clientData;
  if (typeof clientData === 'number' || typeof clientData === 'string') {
    clientObj = await getClienteByIdFromDB(clientData);
    if (!clientObj && clientData) {
      const all = (await getAllClientesFromDB()) || [];
      clientObj = all.find(c => c.id === clientData || String(c.id) === String(clientData) || (c.nombre || '').trim().toLowerCase() === String(clientData).trim().toLowerCase());
    }
    if (!clientObj && typeof clientData === 'string' && clientData.trim()) {
      clientObj = { nombre: clientData.trim() };
    }
  }
  if (!clientObj) return;
  if (typeof goToEditor === 'function') await goToEditor('presupuesto');
  setTimeout(() => {
    const fCli = document.getElementById('f-cliente');
    const fDni = document.getElementById('f-dni');
    const fDir = document.getElementById('f-direccion');
    const fCon = document.getElementById('f-contacto');
    if (fCli) fCli.value = clientObj.nombre || '';
    if (fDni) fDni.value = clientObj.nif || '';
    if (fDir) fDir.value = clientObj.direccion || '';
    if (fCon) fCon.value = clientObj.contacto || '';
    if (typeof queueDraftSave === 'function') queueDraftSave();
  }, 150);
}

async function goToGastoDirectWithProvider(providerData) {
  if (typeof closeCrmProfileModal === 'function') closeCrmProfileModal();
  let providerObj = providerData;
  if (typeof providerData === 'number' || typeof providerData === 'string') {
    providerObj = await getProveedorByIdFromDB(providerData);
    if (!providerObj && providerData) {
      const all = (await getAllProveedoresFromDB()) || [];
      providerObj = all.find(p => p.id === providerData || String(p.id) === String(providerData) || (p.nombre || '').trim().toLowerCase() === String(providerData).trim().toLowerCase());
    }
    if (!providerObj && typeof providerData === 'string' && providerData.trim()) {
      providerObj = { nombre: providerData.trim() };
    }
  }
  if (!providerObj) return;
  if (typeof goToGastos === 'function') await goToGastos();
  setTimeout(() => {
    const gProv = document.getElementById('g-prov');
    const gNif = document.getElementById('g-nif') || document.getElementById('g-cif');
    if (gProv) gProv.value = providerObj.nombre || '';
    if (gNif) gNif.value = providerObj.nif || '';
  }, 150);
}

async function crearDocDesdeCliente(mode, clientId) {
  if (mode === 'factura') return goToFacturaDirectWithClient(clientId);
  return goToPresupuestoDirectWithClient(clientId);
}

async function crearGastoDesdeProveedor(proveedorId) {
  return goToGastoDirectWithProvider(proveedorId);
}

// --- RENDER CLIENTS LIST ---
async function renderCrmClientsList(container, query = '') {
  if (!container) return;
  container.classList.remove('view-large', 'view-medium', 'view-small');
  container.classList.add(`view-${currentCrmViewMode}`);
  
  const clients = (await getAllClientesFromDB()) || [];
  const uniqueClientsMap = new Map();
  clients.forEach(c => {
    if (c && c.nombre) {
      const key = c.nombre.trim().toLowerCase();
      if (!uniqueClientsMap.has(key)) {
        uniqueClientsMap.set(key, Object.assign({}, c));
      } else {
        const existing = uniqueClientsMap.get(key);
        if (!existing.nif && c.nif) existing.nif = c.nif;
        if (!existing.direccion && c.direccion) existing.direccion = c.direccion;
        if (!existing.telefono && c.telefono) existing.telefono = c.telefono;
        if (!existing.email && c.email) existing.email = c.email;
        if (!existing.contacto && c.contacto) existing.contacto = c.contacto;
        if (!existing.notas && c.notas) existing.notas = c.notas;
      }
    }
  });

  const uniqueClients = Array.from(uniqueClientsMap.values());
  const matches = uniqueClients.filter(c => {
    const searchStr = `${c.nombre || ''} ${c.nif || ''} ${c.direccion || ''} ${c.contacto || ''}`.toLowerCase();
    return !query || searchStr.includes(query);
  });

  if (matches.length === 0) {
    container.innerHTML = '<div style="color:var(--text-dim); text-align:center; padding: 40px 20px;">No se encontraron clientes en el CRM. Usa el botón "Nuevo Cliente" para crear uno.</div>';
    return;
  }

  const allDocs = (await getAllFromDB()) || [];
  container.innerHTML = '';
  const currentYear = new Date().getFullYear();

  matches.forEach((c) => {
    let totalFacturado = 0;
    let totalFacturadoYear = 0;
    let deuda = 0;
    const docList = allDocs.filter(d => (d.cliente || '').trim().toLowerCase() === (c.nombre || '').trim().toLowerCase() && d.type === 'factura' && !d.isOmitted);
    
    docList.forEach(d => {
      const amt = (parseFloat(d.total) || 0);
      totalFacturado += amt;
      if (d.status !== 'cobrado' && d.status !== 'cobrada') {
        deuda += amt;
      }
      const dObj = typeof parseDateToObj === 'function' ? parseDateToObj(d.fecha) : new Date(d.fecha);
      if (dObj && !isNaN(dObj.getTime()) && dObj.getFullYear() === currentYear) {
        totalFacturadoYear += amt;
      }
    });

    const supera347 = totalFacturadoYear > 3005.06;
    
    const card = document.createElement('div');
    card.className = 'h-card crm-clickable-card';
    
    card.onclick = (e) => {
      // Ignorar si el clic proviene de botones, enlaces o inputs
      if (e.target.closest('button') || e.target.closest('a') || e.target.closest('input')) return;
      openCrmProfile(c, 'cliente');
    };
    const infoId = `crm-info-c-${c.id}`;
    const safeName = esc(c.nombre || '').replace(/'/g, "\\'");
    const safeId = (c.id !== undefined && c.id !== null) ? (typeof c.id === 'number' ? c.id : `'${c.id}'`) : 'null';
    
    const telUrl = SafeContact.getTelUrl(c.telefono);
    const waUrl = SafeContact.getWhatsAppUrl(c.telefono);
    const mailUrl = SafeContact.getMailtoUrl(c.email, `Consulta desde AUTOGEST - ${c.nombre || ''}`);

    const contactActionsHtml = (telUrl || waUrl || mailUrl) ? `
      <div class="crm-quick-contact-bar" style="display:flex; gap:6px; margin: 6px 0 8px 0; flex-wrap:wrap;" onclick="event.stopPropagation();">
        ${telUrl ? `<a href="${telUrl}" class="crm-contact-pill" title="Llamar al ${esc(c.telefono)}"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-phone"/></svg> Llamar</a>` : ''}
        ${waUrl ? `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="crm-contact-pill wa" title="Enviar WhatsApp al ${esc(c.telefono)}"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-message-circle"/></svg> WhatsApp</a>` : ''}
        ${mailUrl ? `<a href="${mailUrl}" class="crm-contact-pill" title="Enviar correo a ${esc(c.email)}"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-mail"/></svg> Email</a>` : ''}
      </div>
    ` : '';

    card.innerHTML = `
      <div class="h-header" style="margin-bottom:6px; display:flex; align-items:center; justify-content:space-between;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-family:monospace; font-weight:700; font-size:11.5px; color:var(--text-main);">${esc(c.nif || 'Sin NIF')}</span>
          <span class="badge" style="background:rgba(54,122,161,0.1); color:var(--primary); font-size:10px; font-weight:700;">${docList.length} Facturas</span>
          ${supera347 ? `<span class="badge" style="background:rgba(255,152,0,0.12); color:#ff9800; border:1px solid rgba(255,152,0,0.3); font-size:9.5px; font-weight:800;" title="Supera 3.005,06 € en el año"><svg class="ag-icon ag-icon-xs ag-icon-warning"><use href="#ag-icon-scale"/></svg> Mod. 347</span>` : ''}
        </div>
        <button class="h-options-btn toggle-actions" onclick="event.stopPropagation(); const cardEl = this.closest('.h-card'); const exp = cardEl.classList.toggle('card-expanded'); cardEl.classList.toggle('show-actions', exp); const ip = cardEl.querySelector('.info-panel'); if (ip) ip.style.display = exp ? 'block' : 'none';" title="Opciones">⋮</button>
      </div>
      <div class="h-title" style="display:flex; align-items:center; gap:6px;"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-building"/></svg> ${esc(c.nombre)}</div>
      ${contactActionsHtml}
      <div class="h-tot">
        <div style="font-size:10px; color:var(--text-dim);">Facturado:</div>
        <div style="color:var(--text-main); font-weight:bold;">${eur(totalFacturado)} €</div>
        ${deuda > 0 ? `<div style="font-size:10px; color:#ff5252; font-weight:700;">Deuda: ${eur(deuda)} €</div>` : ''}
        ${supera347 ? `<div class="badge badge-m347" style="margin-top:4px; font-size:10px; font-weight:800; color:#ff9800; background:rgba(255,152,0,0.12); border:1px solid rgba(255,152,0,0.35); padding:2px 6px; border-radius:6px; display:inline-flex; align-items:center; gap:4px;" title="Supera los 3.005,06 € en ${currentYear} (${eur(totalFacturadoYear)} €)"><svg class="ag-icon ag-icon-xs ag-icon-warning"><use href="#ag-icon-alert"/></svg> Sujeto a Modelo 347 (>3.005,06 €)</div>` : ''}
      </div>
      
      <div id="${infoId}" class="info-panel" style="display:none; margin-top:8px; padding:12px; background:var(--bg-input); border-radius:8px; font-size:0.9em; color:var(--text-secondary);">
        ${c.direccion ? `<div style="margin-bottom:4px;"><strong>Dirección:</strong> ${esc(c.direccion)}</div>` : ''}
        ${c.email ? `<div style="margin-bottom:4px;"><strong>Email:</strong> ${esc(c.email)}</div>` : ''}
        ${c.telefono ? `<div style="margin-bottom:4px;"><strong>Teléfono:</strong> ${esc(c.telefono)}</div>` : ''}
        ${c.contacto ? `<div style="margin-bottom:4px;"><strong>Contacto:</strong> ${esc(c.contacto)}</div>` : ''}
        ${c.notas ? `<div style="margin-top:8px; font-style:italic;">${esc(c.notas)}</div>` : ''}
      </div>
      
      <div class="h-actions">
        <button class="h-btn crm-btn-profile" onclick="event.stopPropagation(); openCrmProfileByName('${safeName}', 'cliente', ${safeId})" style="display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-search"/></svg> Ver Ficha Completa</button>
        <button class="h-btn" onclick="event.stopPropagation(); openCrmCuadre347('${safeName}', 'cliente', ${safeId})" title="Desglose trimestral Modelo 347" style="${supera347 ? 'border-color:rgba(255,152,0,0.5); color:#ff9800;' : ''} display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-scale"/></svg> Cuadre 347</button>
        <button class="h-btn" onclick="event.stopPropagation(); editCliente(${safeId !== 'null' ? safeId : `'${safeName}'`})" style="display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg> Editar</button>
        <button class="h-btn" onclick="event.stopPropagation(); goToFacturaDirectWithClient(${safeId !== 'null' ? safeId : `'${safeName}'`})" style="flex:1; display:inline-flex; align-items:center; justify-content:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-receipt"/></svg> 🧾 Factura</button>
        <button class="h-btn primary" onclick="event.stopPropagation(); goToPresupuestoDirectWithClient(${safeId !== 'null' ? safeId : `'${safeName}'`})" style="flex:1; display:inline-flex; align-items:center; justify-content:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-plus"/></svg> 📄 Presupuesto</button>
      </div>
    `;
    container.appendChild(card);
  });
}

// --- RENDER PROVIDERS LIST ---
async function renderCrmProvidersList(container, query = '') {
  if (!container) return;
  container.classList.remove('view-large', 'view-medium', 'view-small');
  container.classList.add(`view-${currentCrmViewMode}`);

  const providers = (await getAllProveedoresFromDB()) || [];
  const uniqueProvidersMap = new Map();
  providers.forEach(p => {
    if (p && p.nombre) {
      const key = p.nombre.trim().toLowerCase();
      if (!uniqueProvidersMap.has(key)) {
        uniqueProvidersMap.set(key, Object.assign({}, p));
      } else {
        const existing = uniqueProvidersMap.get(key);
        if (!existing.nif && p.nif) existing.nif = p.nif;
        if (!existing.direccion && p.direccion) existing.direccion = p.direccion;
        if (!existing.telefono && p.telefono) existing.telefono = p.telefono;
        if (!existing.email && p.email) existing.email = p.email;
        if (!existing.contacto && p.contacto) existing.contacto = p.contacto;
        if (!existing.plazoPago && p.plazoPago) existing.plazoPago = p.plazoPago;
        if (!existing.notas && p.notas) existing.notas = p.notas;
      }
    }
  });
  
  const uniqueProviders = Array.from(uniqueProvidersMap.values());
  const matches = uniqueProviders.filter(p => {
    const searchStr = `${p.nombre || ''} ${p.nif || ''} ${p.direccion || ''} ${p.contacto || ''}`.toLowerCase();
    return !query || searchStr.includes(query);
  });
  
  if (matches.length === 0) {
    container.innerHTML = '<div style="color:var(--text-dim); text-align:center; padding: 40px 20px;">No se encontraron proveedores en el CRM. Usa el botón "Nuevo Proveedor" para crear uno.</div>';
    return;
  }
  
  const allGastos = (await getAllGastosFromDB()) || [];
  container.innerHTML = '';
  const currentYear = new Date().getFullYear();
  
  matches.forEach((p) => {
    let totalGastado = 0;
    let totalGastadoYear = 0;
    let deuda = 0;
    const gastosList = allGastos.filter(g => (g.proveedor || '').trim().toLowerCase() === (p.nombre || '').trim().toLowerCase());
    
    gastosList.forEach(g => {
      const amt = (parseFloat(g.total) || 0);
      totalGastado += amt;
      if (g.status === 'pendiente') {
        deuda += amt;
      }
      const dObj = typeof parseDateToObj === 'function' ? parseDateToObj(g.fecha) : new Date(g.fecha);
      if (dObj && !isNaN(dObj.getTime()) && dObj.getFullYear() === currentYear) {
        totalGastadoYear += amt;
      }
    });

    const supera347 = totalGastadoYear > 3005.06;
    
    const card = document.createElement('div');
    card.className = 'h-card crm-clickable-card';
    
    card.onclick = (e) => {
      // Ignorar si el clic proviene de botones, enlaces o inputs
      if (e.target.closest('button') || e.target.closest('a') || e.target.closest('input')) return;
      openCrmProfile(p, 'proveedor');
    };
    
    const infoId = `crm-info-p-${p.id}`;
    const safeName = esc(p.nombre || '').replace(/'/g, "\\'");
    const safeId = (p.id !== undefined && p.id !== null) ? (typeof p.id === 'number' ? p.id : `'${p.id}'`) : 'null';
    
    const telUrl = SafeContact.getTelUrl(p.telefono);
    const waUrl = SafeContact.getWhatsAppUrl(p.telefono);
    const mailUrl = SafeContact.getMailtoUrl(p.email, `Consulta desde AUTOGEST - ${p.nombre || ''}`);

    const contactActionsHtml = (telUrl || waUrl || mailUrl) ? `
      <div class="crm-quick-contact-bar" style="display:flex; gap:6px; margin: 6px 0 8px 0; flex-wrap:wrap;" onclick="event.stopPropagation();">
        ${telUrl ? `<a href="${telUrl}" class="crm-contact-pill" title="Llamar al ${esc(p.telefono)}"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-phone"/></svg> Llamar</a>` : ''}
        ${waUrl ? `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="crm-contact-pill wa" title="Enviar WhatsApp al ${esc(p.telefono)}"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-message-circle"/></svg> WhatsApp</a>` : ''}
        ${mailUrl ? `<a href="${mailUrl}" class="crm-contact-pill" title="Enviar correo a ${esc(p.email)}"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-mail"/></svg> Email</a>` : ''}
      </div>
    ` : '';

    card.innerHTML = `
      <div class="h-header" style="margin-bottom:6px; display:flex; align-items:center; justify-content:space-between;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-family:monospace; font-weight:700; font-size:11.5px; color:var(--text-main);">${esc(p.nif || 'Sin NIF')}</span>
          <span class="badge" style="background:rgba(179,136,255,0.1); color:#b388ff; font-size:10px; font-weight:700;">${gastosList.length} Gastos</span>
          ${supera347 ? `<span class="badge" style="background:rgba(255,152,0,0.12); color:#ff9800; border:1px solid rgba(255,152,0,0.3); font-size:9.5px; font-weight:800;" title="Supera 3.005,06 € en el año"><svg class="ag-icon ag-icon-xs ag-icon-warning"><use href="#ag-icon-scale"/></svg> Mod. 347</span>` : ''}
        </div>
        <button class="h-options-btn toggle-actions" onclick="event.stopPropagation(); const cardEl = this.closest('.h-card'); const exp = cardEl.classList.toggle('card-expanded'); cardEl.classList.toggle('show-actions', exp); const ip = cardEl.querySelector('.info-panel'); if (ip) ip.style.display = exp ? 'block' : 'none';" title="Opciones">⋮</button>
      </div>
      <div class="h-title" style="display:flex; align-items:center; gap:6px;"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-truck"/></svg> ${esc(p.nombre)}</div>
      ${contactActionsHtml}
      <div class="h-tot">
        <div style="font-size:10px; color:var(--text-dim);">Comprado:</div>
        <div style="color:var(--text-main); font-weight:bold;">${eur(totalGastado)} €</div>
        ${deuda > 0 ? `<div style="font-size:10px; color:#ff9800; font-weight:700;">Pte Pago: ${eur(deuda)} €</div>` : ''}
        ${supera347 ? `<div class="badge badge-m347" style="margin-top:4px; font-size:10px; font-weight:800; color:#ff9800; background:rgba(255,152,0,0.12); border:1px solid rgba(255,152,0,0.35); padding:2px 6px; border-radius:6px; display:inline-flex; align-items:center; gap:4px;" title="Supera los 3.005,06 € en ${currentYear} (${eur(totalGastadoYear)} €)"><svg class="ag-icon ag-icon-xs ag-icon-warning"><use href="#ag-icon-alert"/></svg> Sujeto a Modelo 347 (>3.005,06 €)</div>` : ''}
      </div>
      
      <div id="${infoId}" class="info-panel" style="display:none; margin-top:8px; padding:12px; background:var(--bg-input); border-radius:8px; font-size:0.9em; color:var(--text-secondary);">
        ${p.direccion ? `<div style="margin-bottom:4px;"><strong>Dirección:</strong> ${esc(p.direccion)}</div>` : ''}
        ${p.email ? `<div style="margin-bottom:4px;"><strong>Email:</strong> ${esc(p.email)}</div>` : ''}
        ${p.telefono ? `<div style="margin-bottom:4px;"><strong>Teléfono:</strong> ${esc(p.telefono)}</div>` : ''}
        ${p.contacto ? `<div style="margin-bottom:4px;"><strong>Contacto:</strong> ${esc(p.contacto)}</div>` : ''}
        ${p.plazoPago ? `<div style="margin-bottom:4px;"><strong>Plazo de Pago:</strong> ${esc(p.plazoPago)} días</div>` : ''}
        ${p.notas ? `<div style="margin-top:8px; font-style:italic;">${esc(p.notas)}</div>` : ''}
      </div>
      
      <div class="h-actions">
        <button class="h-btn crm-btn-profile" onclick="event.stopPropagation(); openCrmProfileByName('${safeName}', 'proveedor', ${safeId})" style="display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-search"/></svg> Ver Ficha Completa</button>
        <button class="h-btn" onclick="event.stopPropagation(); openCrmCuadre347('${safeName}', 'proveedor', ${safeId})" title="Desglose trimestral Modelo 347" style="${supera347 ? 'border-color:rgba(255,152,0,0.5); color:#ff9800;' : ''} display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-scale"/></svg> Cuadre 347</button>
        <button class="h-btn" onclick="event.stopPropagation(); editProveedor(${safeId !== 'null' ? safeId : `'${safeName}'`})" style="display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg> Editar</button>
        <button class="h-btn primary" onclick="event.stopPropagation(); goToGastoDirectWithProvider(${safeId !== 'null' ? safeId : `'${safeName}'`})" style="flex:1; display:inline-flex; align-items:center; justify-content:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-arrow-down-right"/></svg> 💸 Gasto</button>
      </div>
    `;
    container.appendChild(card);
  });
}

// --- MAIN CRM LIST RENDER ---
async function renderCrm() {
  try {
    // Auto-scan any missing clients/providers from historical invoices & expenses
    await autoScanCrmEntriesFromDB();
  } catch (errScan) {
    console.warn('CRM autoScan error:', errScan);
  }
  
  try {
    // Update Hemiciclo
    await renderCrmHemiciclo();
  } catch (errHemiciclo) {
    console.error('CRM Hemiciclo render error:', errHemiciclo);
  }

  const containerClientes = document.getElementById('crm-list');
  const containerProveedores = document.getElementById('crm-list-proveedores');

  if (containerProveedores) {
    const qCli = (document.getElementById('search-crm')?.value || '').toLowerCase();
    const qProv = (document.getElementById('search-crm-proveedores')?.value || '').toLowerCase();
    await renderCrmClientsList(containerClientes, qCli);
    await renderCrmProvidersList(containerProveedores, qProv);
  } else if (containerClientes) {
    const query = (document.getElementById('search-crm')?.value || '').toLowerCase();
    if (currentCrmTab === 'clientes') {
      await renderCrmClientsList(containerClientes, query);
    } else {
      await renderCrmProvidersList(containerClientes, query);
    }
  }

  // Also render 347 control table if present in DOM
  if (document.getElementById('crm-347-control-table-container')) {
    await renderCrm347ControlTable();
  }
}

// --- CRM CLIENTE FORM LOGIC ---
function openClienteForm() {
  document.getElementById('cliente-form-container').style.display = 'block';
  document.getElementById('cliente-form-container').innerHTML = `
    <h3 style="font-size:14px; font-weight:700; margin-bottom:12px; color:var(--primary);">Ficha de Cliente</h3>
    <input type="hidden" id="crm-cliente-id" />
    <div class="row2">
      <div class="field" style="margin-bottom:8px;"><label>Nombre / Empresa *</label><input type="text" id="crm-cliente-nombre" placeholder="Nombre completo" /></div>
      <div class="field" style="margin-bottom:8px;"><label style="display:flex; align-items:center; gap:6px;"><span>NIF / CIF</span> <a class="help-trigger" onclick="showHelp('crm-nif-vies'); event.stopPropagation();" style="font-size:11px; padding:1px 5px;" title="Ver validación censal VIES">?</a></label><input type="text" id="crm-cliente-nif" placeholder="12345678A" /></div>
    </div>
    <div class="field" style="margin-bottom:8px;"><label>Dirección Fiscal</label><input type="text" id="crm-cliente-direccion" placeholder="Calle Ejemplo 1, 28001 Madrid" /></div>
    <div class="row2">
      <div class="field" style="margin-bottom:8px;"><label>Persona de Contacto</label><input type="text" id="crm-cliente-contacto" placeholder="Nombre del contacto" /></div>
      <div class="field" style="margin-bottom:8px;"><label>Teléfono</label><input type="text" id="crm-cliente-telefono" placeholder="+34 600 000 000" /></div>
    </div>
    <div class="field" style="margin-bottom:8px;"><label>Email</label><input type="email" id="crm-cliente-email" placeholder="email@ejemplo.com" /></div>
    <div class="field" style="margin-bottom:12px;"><label>Notas Internas (Opcional)</label><textarea id="crm-cliente-notas" placeholder="Ej: Llamar solo de mañanas" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-input); color:var(--text-main); font-family:inherit; outline:none; resize:vertical; min-height:60px;"></textarea></div>
    <div style="display:flex; justify-content:space-between;">
      <button onclick="deleteCliente()" id="btn-delete-crm-cliente" class="btn-fact" style="width:auto; padding:8px 16px; background:#ff5252; color:#fff; border:none; border-radius:8px; display:none;">Eliminar Cliente</button>
      <div style="display:flex; gap:8px; margin-left:auto;">
        <button onclick="closeClienteForm()" class="btn-fact" style="width:auto; padding:8px 16px; background:#555; color:#fff; border:none; border-radius:8px;">Cancelar</button>
        <button onclick="saveCliente()" class="btn-pres" style="width:auto; padding:8px 16px; border-radius:8px;">Guardar Ficha</button>
      </div>
    </div>
  `;
}

function closeClienteForm() {
  document.getElementById('cliente-form-container').style.display = 'none';
  document.getElementById('cliente-form-container').innerHTML = '';
}

async function saveCliente() {
  const idVal = document.getElementById('crm-cliente-id').value;
  const nombre = document.getElementById('crm-cliente-nombre').value.trim();
  if (!nombre) { alert("El nombre del cliente es obligatorio"); return; }
  
  const cliente = {
    nombre: nombre,
    nif: document.getElementById('crm-cliente-nif').value,
    direccion: document.getElementById('crm-cliente-direccion').value,
    contacto: document.getElementById('crm-cliente-contacto').value,
    telefono: document.getElementById('crm-cliente-telefono').value,
    email: document.getElementById('crm-cliente-email').value,
    notas: document.getElementById('crm-cliente-notas').value,
  };
  
  if (idVal) cliente.id = Number(idVal);
  
  await saveClienteToDB(cliente);
  closeClienteForm();
  renderCrm();
}

async function editCliente(id) {
  let cliente = null;
  const numId = Number(id);
  if (!isNaN(numId) && numId > 0) {
    cliente = await getClienteByIdFromDB(numId);
  }
  if (!cliente && id) {
    const all = (await getAllClientesFromDB()) || [];
    cliente = all.find(c => c.id === id || String(c.id) === String(id) || (c.nombre || '').trim().toLowerCase() === String(id).trim().toLowerCase());
  }
  if (!cliente) return;
  openClienteForm();
  document.getElementById('crm-cliente-id').value = cliente.id || '';
  document.getElementById('crm-cliente-nombre').value = cliente.nombre || '';
  document.getElementById('crm-cliente-nif').value = cliente.nif || '';
  document.getElementById('crm-cliente-direccion').value = cliente.direccion || '';
  document.getElementById('crm-cliente-contacto').value = cliente.contacto || '';
  document.getElementById('crm-cliente-telefono').value = cliente.telefono || '';
  document.getElementById('crm-cliente-email').value = cliente.email || '';
  document.getElementById('crm-cliente-notas').value = cliente.notas || '';
  document.getElementById('btn-delete-crm-cliente').style.display = 'block';
}

async function deleteCliente() {
  const idVal = document.getElementById('crm-cliente-id').value;
  if (!idVal) return;
  if (confirm("¿Estás seguro de que quieres eliminar este cliente de la base de datos? (Las facturas pasadas no se borrarán)")) {
    await deleteClienteFromDB(Number(idVal));
    closeClienteForm();
    renderCrm();
  }
}

// --- CRM PROVEEDOR FORM LOGIC ---
function openProveedorForm() {
  document.getElementById('proveedor-form-container').style.display = 'block';
  document.getElementById('proveedor-form-container').innerHTML = `
    <h3 style="font-size:14px; font-weight:700; margin-bottom:12px; color:#B388FF;">Ficha de Proveedor</h3>
    <input type="hidden" id="crm-proveedor-id" />
    <div class="row2">
      <div class="field" style="margin-bottom:8px;"><label>Nombre / Empresa *</label><input type="text" id="crm-proveedor-nombre" placeholder="Nombre completo" /></div>
      <div class="field" style="margin-bottom:8px;"><label style="display:flex; align-items:center; gap:6px;"><span>NIF / CIF</span> <a class="help-trigger" onclick="showHelp('crm-nif-vies'); event.stopPropagation();" style="font-size:11px; padding:1px 5px;" title="Ver validación censal VIES">?</a></label><input type="text" id="crm-proveedor-nif" placeholder="12345678A" /></div>
    </div>
    <div class="field" style="margin-bottom:8px;"><label>Dirección Fiscal</label><input type="text" id="crm-proveedor-direccion" placeholder="Calle Ejemplo 1, 28001 Madrid" /></div>
    <div class="row2">
      <div class="field" style="margin-bottom:8px;"><label>Persona de Contacto</label><input type="text" id="crm-proveedor-contacto" placeholder="Nombre del contacto" /></div>
      <div class="field" style="margin-bottom:8px;"><label>Teléfono</label><input type="text" id="crm-proveedor-telefono" placeholder="+34 600 000 000" /></div>
    </div>
    <div class="row2">
      <div class="field" style="margin-bottom:8px;"><label>Email</label><input type="email" id="crm-proveedor-email" placeholder="email@ejemplo.com" /></div>
      <div class="field" style="margin-bottom:8px;"><label>Plazo Pago (Días)</label><input type="number" id="crm-proveedor-plazo" placeholder="Ej: 30" min="0" /></div>
    </div>
    <div class="field" style="margin-bottom:12px;"><label>Notas Internas (Opcional)</label><textarea id="crm-proveedor-notas" placeholder="Ej: No acepta cheques" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-input); color:var(--text-main); font-family:inherit; outline:none; resize:vertical; min-height:60px;"></textarea></div>
    <div style="display:flex; justify-content:space-between;">
      <button onclick="deleteProveedor()" id="btn-delete-crm-proveedor" class="btn-fact" style="width:auto; padding:8px 16px; background:#ff5252; color:#fff; border:none; border-radius:8px; display:none;">Eliminar Proveedor</button>
      <div style="display:flex; gap:8px; margin-left:auto;">
        <button onclick="closeProveedorForm()" class="btn-fact" style="width:auto; padding:8px 16px; background:#555; color:#fff; border:none; border-radius:8px;">Cancelar</button>
        <button onclick="saveProveedor()" class="btn-pres" style="width:auto; padding:8px 16px; border-radius:8px;">Guardar Ficha</button>
      </div>
    </div>
  `;
}

function closeProveedorForm() {
  document.getElementById('proveedor-form-container').style.display = 'none';
  document.getElementById('proveedor-form-container').innerHTML = '';
}

async function saveProveedor() {
  const idVal = document.getElementById('crm-proveedor-id').value;
  const nombre = document.getElementById('crm-proveedor-nombre').value.trim();
  if (!nombre) { alert("El nombre del proveedor es obligatorio"); return; }
  
  const proveedor = {
    nombre: nombre,
    nif: document.getElementById('crm-proveedor-nif').value,
    direccion: document.getElementById('crm-proveedor-direccion').value,
    contacto: document.getElementById('crm-proveedor-contacto').value,
    telefono: document.getElementById('crm-proveedor-telefono').value,
    email: document.getElementById('crm-proveedor-email').value,
    plazoPago: parseInt(document.getElementById('crm-proveedor-plazo').value) || 0,
    notas: document.getElementById('crm-proveedor-notas').value,
  };
  
  if (idVal) proveedor.id = Number(idVal);
  
  await saveProveedorToDB(proveedor);
  closeProveedorForm();
  renderCrm();
}

async function editProveedor(id) {
  let proveedor = null;
  const numId = Number(id);
  if (!isNaN(numId) && numId > 0) {
    proveedor = await getProveedorByIdFromDB(numId);
  }
  if (!proveedor && id) {
    const all = (await getAllProveedoresFromDB()) || [];
    proveedor = all.find(p => p.id === id || String(p.id) === String(id) || (p.nombre || '').trim().toLowerCase() === String(id).trim().toLowerCase());
  }
  if (!proveedor) return;
  openProveedorForm();
  document.getElementById('crm-proveedor-id').value = proveedor.id || '';
  document.getElementById('crm-proveedor-nombre').value = proveedor.nombre || '';
  document.getElementById('crm-proveedor-nif').value = proveedor.nif || '';
  document.getElementById('crm-proveedor-direccion').value = proveedor.direccion || '';
  document.getElementById('crm-proveedor-contacto').value = proveedor.contacto || '';
  document.getElementById('crm-proveedor-telefono').value = proveedor.telefono || '';
  document.getElementById('crm-proveedor-email').value = proveedor.email || '';
  document.getElementById('crm-proveedor-plazo').value = proveedor.plazoPago || '';
  document.getElementById('crm-proveedor-notas').value = proveedor.notas || '';
  document.getElementById('btn-delete-crm-proveedor').style.display = 'block';
}

async function deleteProveedor() {
  const idVal = document.getElementById('crm-proveedor-id').value;
  if (!idVal) return;
  if (confirm("¿Estás seguro de que quieres eliminar este proveedor de la base de datos? (Los gastos pasados no se borrarán)")) {
    await deleteProveedorFromDB(Number(idVal));
    closeProveedorForm();
    renderCrm();
  }
}

async function duplicarDocumento(id) {
  const doc = await getFromDB(id);
  if (!doc) return;
  
  const type = doc.type;
  const newDoc = JSON.parse(JSON.stringify(doc));
  delete newDoc.id;
  newDoc.isRecurrent = false;
  newDoc.status = 'pendiente';
  newDoc.timestamp = Date.now();
  newDoc.fecha = getTodayDateStr();
  
  const docs = await getAllFromDB();
  const sameTypeDocs = docs.filter(d => d.type === type).sort((a,b) => b.timestamp - a.timestamp);
  
  if (type === 'factura') {
    newDoc.num = sameTypeDocs.length > 0 ? incrementStringNumber(sameTypeDocs[0].num) : `F-${getMonthYearStr()}`;
    newDoc.conds = DEF_COND_FACT;
  } else {
    newDoc.num = sameTypeDocs.length > 0 ? incrementStringNumber(sameTypeDocs[0].num) : getMonthYearStr();
    const prof = getProfile();
    newDoc.conds = getGeneratedCondPres(newDoc.anticipoRate !== undefined ? newDoc.anticipoRate : prof.anticipoRate);
  }

  const newId = await saveToDB(newDoc);
  goToEditor(type, newId);
  setTimeout(() => switchTab('tab-resumen', document.querySelectorAll('.bottom-nav .nav-item')[3]), 100);
}

// --- EXTENDED CRM PROFILE MODAL (FICHA DETALLADA) ---
async function openCrmProfile(idOrContact, type = 'cliente', startFullscreen = false) {
  currentProfileContactType = type;
  crmProfileChartGranularity = 'mes';
  
  const modal = document.getElementById('modal-crm-profile');
  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add('active');
    const modalContent = modal.querySelector('.disclaimer-modal-content');
    const btnFull = document.getElementById('btn-crm-profile-fullscreen');
    const lbl = document.getElementById('lbl-crm-fullscreen');
    if (startFullscreen) {
      isCrmProfileFullscreen = true;
      modal.classList.add('is-fullscreen');
      if (modalContent) modalContent.classList.add('is-fullscreen');
      if (lbl) lbl.textContent = '⤡';
      if (btnFull) btnFull.title = 'Restaurar Tamaño';
    } else {
      isCrmProfileFullscreen = false;
      modal.classList.remove('is-fullscreen');
      if (modalContent) modalContent.classList.remove('is-fullscreen');
      if (lbl) lbl.textContent = '⤢';
      if (btnFull) btnFull.title = 'Maximizar Pantalla Completa';
    }
  }
  
  let contact = null;
  let id = null;
  
  try {
    if (typeof idOrContact === 'object' && idOrContact !== null) {
      contact = idOrContact;
      id = contact.id || null;
    } else if (idOrContact !== null && idOrContact !== undefined) {
      id = idOrContact;
      if (type === 'cliente') {
        const numId = Number(id);
        if (!isNaN(numId) && numId > 0) {
          contact = await getClienteByIdFromDB(numId);
        }
        if (!contact) {
          const allClients = (await getAllClientesFromDB()) || [];
          contact = allClients.find(c => c.id === id || c.id === numId || String(c.id) === String(id) || (c.nombre || '').trim().toLowerCase() === String(id).trim().toLowerCase());
        }
      } else {
        const numId = Number(id);
        if (!isNaN(numId) && numId > 0) {
          contact = await getProveedorByIdFromDB(numId);
        }
        if (!contact) {
          const allProviders = (await getAllProveedoresFromDB()) || [];
          contact = allProviders.find(p => p.id === id || p.id === numId || String(p.id) === String(id) || (p.nombre || '').trim().toLowerCase() === String(id).trim().toLowerCase());
        }
      }
    }
    
    // Fallback if not found in database: create virtual profile
    if (!contact) {
      const fallbackName = (typeof idOrContact === 'string' && idOrContact) ? idOrContact : 'Contacto CRM';
      contact = { id: null, nombre: fallbackName, nif: '', direccion: '', telefono: '', email: '', contacto: '', notas: '' };
    }
    
    currentProfileContactId = contact.id || null;
    await renderCrmProfileData(contact, type);
  } catch (err) {
    console.error('Error in openCrmProfile:', err);
    if (!contact) {
      contact = { id: null, nombre: 'Contacto CRM', nif: '', direccion: '', telefono: '', email: '', contacto: '', notas: '' };
    }
    await renderCrmProfileData(contact, type);
  }
}

async function openCrmProfileById(id, type = 'cliente') {
  if (id === null || id === undefined || id === '' || Number.isNaN(id)) return;
  return openCrmProfile(id, type);
}

async function openCrmCuadre347ById(id, type = 'cliente', targetYear = null) {
  if (id === null || id === undefined || id === '' || Number.isNaN(id)) return;
  let contact = null;
  const numId = Number(id);
  if (!isNaN(numId) && numId > 0) {
    if (type === 'cliente') {
      contact = await getClienteByIdFromDB(numId);
    } else {
      contact = await getProveedorByIdFromDB(numId);
    }
  }
  if (!contact && typeof id === 'string') {
    if (type === 'cliente') {
      const allC = (await getAllClientesFromDB()) || [];
      contact = allC.find(c => (c.nombre || '').trim().toLowerCase() === id.trim().toLowerCase() || String(c.id) === id);
    } else {
      const allP = (await getAllProveedoresFromDB()) || [];
      contact = allP.find(p => (p.nombre || '').trim().toLowerCase() === id.trim().toLowerCase() || String(p.id) === id);
    }
  }
  return openCrmCuadre347(contact || id, type, id, targetYear);
}

async function openCrmProfileByName(name, type = 'cliente', fallbackId = null) {
  const modal = document.getElementById('modal-crm-profile');
  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add('active');
  }
  if (fallbackId && fallbackId !== 'null' && fallbackId !== 'undefined' && fallbackId !== 0 && !Number.isNaN(fallbackId)) {
    return openCrmProfile(fallbackId, type);
  }
  return openCrmProfile(name, type);
}

async function renderCrmProfileData(contact, type) {
  const modal = document.getElementById('modal-crm-profile');
  if (!modal) {
    console.error('#modal-crm-profile element not found in DOM');
    return;
  }
  
  const isCliente = (type === 'cliente');
  const name = contact ? (contact.nombre || 'Sin Nombre') : 'Sin Nombre';
  currentProfileContactName = name;
  
  // Set Type Badge
  const badgeEl = document.getElementById('crm-profile-type-badge');
  if (badgeEl) {
    badgeEl.textContent = isCliente ? 'CLIENTE' : 'PROVEEDOR';
    badgeEl.style.background = isCliente ? 'var(--primary)' : '#B388FF';
    badgeEl.style.color = '#000';
  }
  
  // Set Name
  const nameEl = document.getElementById('crm-profile-name');
  if (nameEl) nameEl.textContent = name;
  
  // Fetch associated documents & linked expenses
  let docs = [];
  let clientGastos = [];
  try {
    if (isCliente) {
      const allDocs = (await getAllFromDB()) || [];
      docs = allDocs.filter(d => (d.cliente || '').trim().toLowerCase() === name.trim().toLowerCase() && d.type === 'factura');
      const allGastos = (await getAllGastosFromDB()) || [];
      clientGastos = allGastos.filter(g => {
        if (contact.id && g.clienteId && String(g.clienteId) === String(contact.id)) return true;
        if (g.clienteNombre && g.clienteNombre.trim().toLowerCase() === name.trim().toLowerCase()) return true;
        return false;
      });
    } else {
      const allGastos = (await getAllGastosFromDB()) || [];
      docs = allGastos.filter(g => (g.proveedor || '').trim().toLowerCase() === name.trim().toLowerCase());
    }
  } catch (e) {
    console.warn('Error fetching documents for profile:', e);
  }
  
  currentProfileDocs = docs;
  currentProfileContact = contact;
  switchCrmProfileTab('overview');

  const headerActionsEl = document.getElementById('crm-profile-header-actions');
  const safeContactName = esc(contact.nombre || name).replace(/'/g, "\\'");
  const contactTarget = (contact.id !== undefined && contact.id !== null) ? (typeof contact.id === 'number' ? contact.id : `'${contact.id}'`) : `'${safeContactName}'`;

  if (isCliente) {
    const allDocs = (await getAllFromDB()) || [];
    currentProfilePresupuestos = allDocs.filter(d => (d.cliente || '').trim().toLowerCase() === name.trim().toLowerCase() && d.type === 'presupuesto');
    if (headerActionsEl) {
      headerActionsEl.innerHTML = `
        <button type="button" class="h-btn primary" onclick="goToFacturaDirectWithClient(${contactTarget})" style="padding:4px 9px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px; flex:none;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-receipt"/></svg> + Factura</button>
        <button type="button" class="h-btn" onclick="goToPresupuestoDirectWithClient(${contactTarget})" style="padding:4px 9px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px; flex:none;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-plus"/></svg> + Presupuesto</button>
        <button type="button" class="h-btn" onclick="exportCrmStatementPDF()" style="padding:4px 9px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px; flex:none;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-text"/></svg> Extracto PDF</button>
      `;
    }
    const presTabBtn = document.getElementById('tab-btn-crm-prof-pres');
    const presCountEl = document.getElementById('crm-prof-pres-count');
    if (presTabBtn) presTabBtn.style.display = 'inline-flex';
    if (presCountEl) presCountEl.textContent = currentProfilePresupuestos.length;
    const tabLblDocs = document.getElementById('tab-lbl-crm-prof-docs');
    if (tabLblDocs) tabLblDocs.textContent = `Facturas (${docs.length})`;
  } else {
    currentProfilePresupuestos = [];
    if (headerActionsEl) {
      headerActionsEl.innerHTML = `
        <button type="button" class="h-btn primary" onclick="goToGastoDirectWithProvider(${contactTarget})" style="padding:4px 9px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px; flex:none;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-arrow-down-right"/></svg> + Gasto</button>
        <button type="button" class="h-btn" onclick="exportCrmStatementPDF()" style="padding:4px 9px; font-size:11px; font-weight:700; display:inline-flex; align-items:center; gap:4px; flex:none;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-text"/></svg> Extracto PDF</button>
      `;
    }
    const presTabBtn = document.getElementById('tab-btn-crm-prof-pres');
    if (presTabBtn) presTabBtn.style.display = 'none';
    const tabLblDocs = document.getElementById('tab-lbl-crm-prof-docs');
    if (tabLblDocs) tabLblDocs.textContent = `Gastos (${docs.length})`;
  }
  populateCrmProfileDocsYearFilter(docs);
  
  // 1. Calculate KPIs
  let totalSum = 0;
  let deudaSum = 0;
  let pendingCount = 0;
  let latestDate = null;
  
  docs.forEach(d => {
    const amount = parseFloat(d.total) || 0;
    totalSum += amount;
    
    if (isCliente) {
      if (d.status !== 'cobrado' && d.status !== 'cobrada') {
        deudaSum += amount;
        pendingCount++;
      }
    } else {
      if (d.status === 'pendiente') {
        deudaSum += amount;
        pendingCount++;
      }
    }
    
    if (d.fecha) {
      const dObj = typeof parseDateToObj === 'function' ? parseDateToObj(d.fecha) : new Date(d.fecha);
      if (dObj && !isNaN(dObj.getTime())) {
        if (!latestDate || dObj.getTime() > latestDate.getTime()) {
          latestDate = dObj;
        }
      }
    }
  });
  
  const docCount = docs.length;
  const ticketMedio = docCount > 0 ? (totalSum / docCount) : 0;
  
  const totalGastosSum = clientGastos.reduce((sum, g) => sum + (parseFloat(g.total) || 0), 0);
  const rentabilidadNeta = totalSum - totalGastosSum;
  const margenPct = totalSum > 0 ? ((rentabilidadNeta / totalSum) * 100).toFixed(1) : (totalGastosSum > 0 ? -100 : 100);

  // Update Rentabilidad KPI Card
  const kpiRentCard = document.getElementById('kpi-rentabilidad-card');
  const kpiRent = document.getElementById('crm-kpi-rentabilidad');
  const kpiRentMargen = document.getElementById('crm-kpi-rentabilidad-margen');
  if (kpiRentCard) {
    if (isCliente) {
      kpiRentCard.style.display = 'block';
      if (kpiRent) {
        kpiRent.textContent = eur(rentabilidadNeta) + ' €';
        kpiRent.style.color = rentabilidadNeta >= 0 ? '#4caf50' : 'var(--danger)';
      }
      if (kpiRentMargen) {
        kpiRentMargen.textContent = `${margenPct}% margen (${eur(totalGastosSum)} € gastos)`;
      }
    } else {
      kpiRentCard.style.display = 'none';
    }
  }
  
  // Update KPI Elements
  const kpiTotLbl = document.getElementById('kpi-total-label');
  if (kpiTotLbl) kpiTotLbl.textContent = isCliente ? 'Total Facturado' : 'Total Comprado';
  const kpiTot = document.getElementById('crm-kpi-total');
  if (kpiTot) kpiTot.textContent = eur(totalSum) + ' €';
  const kpiCnt = document.getElementById('crm-kpi-count');
  if (kpiCnt) kpiCnt.textContent = `${docCount} ${isCliente ? 'facturas' : 'gastos'}`;
  
  const kpiDeudaLbl = document.getElementById('kpi-deuda-label');
  if (kpiDeudaLbl) kpiDeudaLbl.textContent = isCliente ? 'Deuda Pendiente' : 'Pagos Pendientes';
  const kpiDeuda = document.getElementById('crm-kpi-deuda');
  if (kpiDeuda) {
    kpiDeuda.textContent = eur(deudaSum) + ' €';
    kpiDeuda.style.color = deudaSum > 0 ? 'var(--danger)' : 'var(--text-main)';
  }
  const kpiDeudaStatus = document.getElementById('crm-kpi-deuda-status');
  if (kpiDeudaStatus) kpiDeudaStatus.textContent = `${pendingCount} ${isCliente ? 'facturas por cobrar' : 'pagos pendientes'}`;
  
  const kpiTicket = document.getElementById('crm-kpi-ticket');
  if (kpiTicket) kpiTicket.textContent = eur(ticketMedio) + ' €';
  
  const lastDateEl = document.getElementById('crm-kpi-last-date');
  const lastRelEl = document.getElementById('crm-kpi-last-relative');
  if (lastDateEl && lastRelEl) {
    if (latestDate) {
      const dateStr = String(latestDate.getDate()).padStart(2,'0') + '/' + String(latestDate.getMonth()+1).padStart(2,'0') + '/' + latestDate.getFullYear();
      lastDateEl.textContent = dateStr;
      
      const diffDays = Math.round((Date.now() - latestDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 0) lastRelEl.textContent = 'Hoy';
      else if (diffDays === 1) lastRelEl.textContent = 'Ayer';
      else if (diffDays < 30) lastRelEl.textContent = `hace ${diffDays} días`;
      else lastRelEl.textContent = `hace ${Math.round(diffDays/30)} meses`;
    } else {
      lastDateEl.textContent = 'Sin actividad';
      lastRelEl.textContent = '-';
    }
  }
  
  // VIP & Modelo 347 Badges
  const currentYear = new Date().getFullYear();
  let totalCurrentYear = 0;
  docs.forEach(d => {
    const dObj = typeof parseDateToObj === 'function' ? parseDateToObj(d.fecha) : new Date(d.fecha);
    if (dObj && !isNaN(dObj.getTime()) && dObj.getFullYear() === currentYear) {
      totalCurrentYear += (parseFloat(d.total) || 0);
    }
  });

  const vipBadge = document.getElementById('crm-profile-vip-badge');
  if (vipBadge) {
    vipBadge.style.display = (totalSum > 3000 || docCount >= 5) ? 'inline-block' : 'none';
  }

  const m347Badge = document.getElementById('crm-profile-m347-badge');
  if (m347Badge) {
    if (totalCurrentYear > 3005.06) {
      m347Badge.style.display = 'inline-flex';
      m347Badge.innerHTML = ` Sujeto a Modelo 347 (>3.005,06 €)`;
      m347Badge.title = `Supera los 3.005,06 € en ${currentYear} (${eur(totalCurrentYear)} €). Clic para ver desglose trimestral.`;
      m347Badge.onclick = () => openCrmCuadre347(name, type, contact.id, currentYear);
    } else {
      m347Badge.style.display = 'none';
    }
  }

  // Render Cuadre 347 Section inside Profile
  renderCrmProfile347Section(docs, currentYear);
  
  // 2. Contact Details Info
  const nifVal = document.getElementById('crm-prof-nif-val');
  if (nifVal) nifVal.textContent = contact.nif || 'No especificado';
  const dirVal = document.getElementById('crm-prof-dir-val');
  if (dirVal) dirVal.textContent = contact.direccion || 'No especificada';
  const contactVal = document.getElementById('crm-prof-contact-val');
  if (contactVal) contactVal.textContent = contact.contacto || 'No especificado';
  
  const telLink = document.getElementById('crm-prof-tel-link');
  if (telLink) {
    if (contact.telefono) {
      telLink.textContent = contact.telefono;
      telLink.href = `tel:${contact.telefono}`;
      telLink.style.display = 'inline';
    } else {
      telLink.textContent = 'No especificado';
      telLink.removeAttribute('href');
    }
  }
  
  const emailLink = document.getElementById('crm-prof-email-link');
  if (emailLink) {
    if (contact.email) {
      emailLink.textContent = contact.email;
      emailLink.href = `mailto:${contact.email}`;
      emailLink.style.display = 'inline';
    } else {
      emailLink.textContent = 'No especificado';
      emailLink.removeAttribute('href');
    }
  }
  
  const plazoDiv = document.getElementById('crm-prof-plazo');
  if (plazoDiv) {
    if (!isCliente && contact.plazoPago) {
      plazoDiv.style.display = 'block';
      const plazoVal = document.getElementById('crm-prof-plazo-val');
      if (plazoVal) plazoVal.textContent = contact.plazoPago;
    } else {
      plazoDiv.style.display = 'none';
    }
  }
  
  const notesVal = document.getElementById('crm-prof-notes-val');
  if (notesVal) {
    notesVal.textContent = contact.notas || 'Sin notas internas registradas.';
    let auditBox = document.getElementById('crm-prof-audit-box');
    if (!auditBox && notesVal.parentElement) {
      auditBox = document.createElement('div');
      auditBox.id = 'crm-prof-audit-box';
      auditBox.style.marginTop = '6px';
      notesVal.parentElement.appendChild(auditBox);
    }
    if (auditBox) {
      auditBox.innerHTML = (typeof renderEntityAuditBadgeHTML === 'function' && contact.id)
        ? renderEntityAuditBadgeHTML(contact, isCliente ? 'clientes' : 'proveedores', contact.id)
        : '';
    }
  }
  
  // 3. Top Conceptos / Partidas Habituales
  const conceptsMap = new Map();
  docs.forEach(d => {
    if (isCliente) {
      if (Array.isArray(d.partidas)) {
        const collectConcept = (item) => {
          const name = (item.desc || item.concepto || 'Servicio General').trim();
          const totalPartida = typeof getLineNetSubtotal === 'function'
            ? getLineNetSubtotal(item)
            : ((parseFloat(item.cant) || 1) * (parseFloat(item.precio) || 0));
          conceptsMap.set(name, (conceptsMap.get(name) || 0) + totalPartida);
        };
        d.partidas.forEach(p => {
          if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
            p.subpartidas.forEach(collectConcept);
          } else {
            collectConcept(p);
          }
        });
      } else if (d.concepto) {
        conceptsMap.set(d.concepto.trim(), (conceptsMap.get(d.concepto.trim()) || 0) + (parseFloat(d.total) || 0));
      }
    } else {
      const name = (d.concepto || d.categoria || 'Gasto General').trim();
      conceptsMap.set(name, (conceptsMap.get(name) || 0) + (parseFloat(d.total) || 0));
    }
  });
  
  const sortedConcepts = Array.from(conceptsMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const conceptsContainer = document.getElementById('crm-prof-top-concepts');
  if (conceptsContainer) {
    if (sortedConcepts.length === 0) {
      conceptsContainer.innerHTML = '<div style="color:var(--text-dim); font-style:italic;">No hay partidas o conceptos registrados.</div>';
    } else {
      const maxConceptVal = sortedConcepts[0][1] || 1;
      const barColor = isCliente ? 'var(--primary)' : '#B388FF';
      conceptsContainer.innerHTML = sortedConcepts.map(([cName, cTotal]) => {
        const pct = Math.min(100, Math.round((cTotal / maxConceptVal) * 100));
        return `
          <div class="crm-concept-row">
            <div class="crm-concept-header">
              <span style="font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:68%;">${esc(cName)}</span>
              <span style="font-weight:700;">${eur(cTotal)} €</span>
            </div>
            <div class="crm-concept-bar-bg">
              <div class="crm-concept-bar-fill" style="width:${pct}%; background:${barColor};"></div>
            </div>
          </div>
        `;
      }).join('');
    }
  }
  
  // 4. Recent Documents List
  const docsListContainer = document.getElementById('crm-prof-docs-list');
  const docsCountEl = document.getElementById('crm-prof-docs-count');
  if (docsCountEl) docsCountEl.textContent = `${docCount} registros`;
  
  if (docsListContainer) {
    if (docs.length === 0) {
      docsListContainer.innerHTML = '<div style="color:var(--text-dim); font-style:italic; padding:6px 0;">No hay documentos registrados todavía.</div>';
    } else {
      const sortedDocs = [...docs].sort((a, b) => {
        const tA = (typeof parseDateToObj === 'function' ? parseDateToObj(a.fecha) : new Date(a.fecha))?.getTime() || 0;
        const tB = (typeof parseDateToObj === 'function' ? parseDateToObj(b.fecha) : new Date(b.fecha))?.getTime() || 0;
        return tB - tA;
      }).slice(0, 8);
      
      docsListContainer.innerHTML = sortedDocs.map(d => {
        let statusBadge = '';
        if (isCliente) {
          const isCobrada = (d.status === 'cobrado' || d.status === 'cobrada');
          statusBadge = isCobrada
            ? '<span class="badge b-cobrada" style="font-size:9px; padding:2px 6px;">Cobrada</span>'
            : '<span class="badge b-pend" style="font-size:9px; padding:2px 6px; color:#ff5252; background:rgba(255,82,82,0.12);">Pendiente</span>';
        } else {
          const isPagado = (d.status === 'pagado');
          statusBadge = isPagado
            ? '<span class="badge b-cobrada" style="font-size:9px; padding:2px 6px;">Pagado</span>'
            : '<span class="badge b-pend" style="font-size:9px; padding:2px 6px; color:#ff9800; background:rgba(255,152,0,0.12);">Pendiente</span>';
        }
        
        const docTitle = isCliente ? `Factura ${d.num || ''}` : (d.concepto || 'Gasto');
        return `
          <div class="crm-doc-row">
            <div style="display:flex; align-items:center; gap:8px; min-width:0; overflow:hidden;">
              <span style="font-weight:700; color:var(--text-main); white-space:nowrap;">${esc(docTitle)}</span>
              <span style="color:var(--text-dim); font-size:10px;">${esc(d.fecha || '')}</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              ${statusBadge}
              <span style="font-weight:800; color:var(--text-main);">${eur(d.total)} €</span>
            </div>
          </div>
        `;
      }).join('');
    }
  }
  
  // 4b. Gastos Imputados a este Cliente (Solo Clientes)
  const gastosCard = document.getElementById('crm-prof-gastos-card');
  const gastosList = document.getElementById('crm-prof-gastos-list');
  const gastosSummary = document.getElementById('crm-prof-gastos-summary');

  if (gastosCard) {
    if (isCliente) {
      gastosCard.style.display = 'block';
      if (gastosSummary) {
        gastosSummary.textContent = `${eur(totalGastosSum)} € (${clientGastos.length} gastos)`;
      }
      if (gastosList) {
        if (clientGastos.length === 0) {
          gastosList.innerHTML = '<div style="color:var(--text-dim); font-style:italic; padding:6px 0;">No hay gastos vinculados a este cliente todavía. Puedes asociar dietas, viajes o compras desde el formulario de Gastos.</div>';
        } else {
          const sortedGastos = [...clientGastos].sort((a, b) => {
            const tA = (typeof parseDateToObj === 'function' ? parseDateToObj(a.fecha) : new Date(a.fecha))?.getTime() || 0;
            const tB = (typeof parseDateToObj === 'function' ? parseDateToObj(b.fecha) : new Date(b.fecha))?.getTime() || 0;
            return tB - tA;
          });
          gastosList.innerHTML = sortedGastos.map(g => {
            const catLabel = (typeof CATEGORY_LABELS !== 'undefined' && CATEGORY_LABELS[g.categoria]) || g.categoria || 'Gasto';
            return `
              <div class="crm-doc-row" style="padding:6px 8px; border-radius:6px; background:var(--bg-card); display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <div style="display:flex; flex-direction:column; min-width:0; overflow:hidden;">
                  <div style="display:flex; align-items:center; gap:6px;">
                    <span style="font-weight:700; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(g.concepto || 'Gasto')}</span>
                    <span style="font-size:9px; background:rgba(0, 188, 212, 0.12); color:#00838f; padding:1px 5px; border-radius:4px;">${esc(catLabel)}</span>
                  </div>
                  <span style="color:var(--text-dim); font-size:10px;">${esc(g.proveedor || 'Proveedor')} • ${esc(g.fecha || '')}</span>
                </div>
                <div style="font-weight:800; color:var(--text-main); font-size:13px; margin-left:8px; white-space:nowrap;">
                  ${eur(g.total)} €
                </div>
              </div>
            `;
          }).join('');
        }
      }
    } else {
      gastosCard.style.display = 'none';
    }
  }
  
  // 5. Actions Footer Setup
  const btnDelete = document.getElementById('crm-prof-btn-delete');
  const btnEdit = document.getElementById('crm-prof-btn-edit');
  const btnAct1 = document.getElementById('crm-prof-btn-action1');
  const btnAct2 = document.getElementById('crm-prof-btn-action2');
  
  if (contact.id) {
    if (btnDelete) {
      btnDelete.style.display = 'block';
      btnDelete.onclick = () => {
        closeCrmProfileModal();
        if (isCliente) {
          document.getElementById('crm-cliente-id').value = contact.id;
          deleteCliente();
        } else {
          document.getElementById('crm-proveedor-id').value = contact.id;
          deleteProveedor();
        }
      };
    }
    
    if (btnEdit) {
      btnEdit.style.display = 'block';
      btnEdit.onclick = () => {
        closeCrmProfileModal();
        if (isCliente) editCliente(contact.id);
        else editProveedor(contact.id);
      };
    }
  } else {
    if (btnDelete) btnDelete.style.display = 'none';
    if (btnEdit) btnEdit.style.display = 'none';
  }
  const btnContrato = document.getElementById('crm-prof-btn-contrato');
  if (btnContrato) {
    btnContrato.style.display = 'inline-block';
    btnContrato.onclick = () => {
      closeCrmProfileModal();
      if (typeof openContractWizard === 'function') {
        openContractWizard(contact.id);
      } else {
        goToContratos();
      }
    };
  }

  if (isCliente) {
    if (btnAct1) {
      btnAct1.innerHTML = '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-plus"/></svg> Nuevo Presupuesto';
      btnAct1.onclick = () => {
        closeCrmProfileModal();
        if (contact.id) crearDocDesdeCliente('presupuesto', contact.id);
        else {
          goToEditor('presupuesto');
          setTimeout(() => { document.getElementById('f-cliente').value = contact.nombre; }, 150);
        }
      };
    }
    
    if (btnAct2) {
      btnAct2.style.display = 'inline-block';
      btnAct2.innerHTML = '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-receipt"/></svg> Nueva Factura';
      btnAct2.onclick = () => {
        closeCrmProfileModal();
        if (contact.id) crearDocDesdeCliente('factura', contact.id);
        else {
          goToEditor('factura');
          setTimeout(() => { document.getElementById('f-cliente').value = contact.nombre; }, 150);
        }
      };
    }
  } else {
    if (btnAct1) {
      btnAct1.innerHTML = '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-arrow-down-right"/></svg> Registrar Nuevo Gasto';
      btnAct1.onclick = () => {
        closeCrmProfileModal();
        if (contact.id) crearGastoDesdeProveedor(contact.id);
        else {
          goToGastos();
          setTimeout(() => { document.getElementById('g-prov').value = contact.nombre; }, 150);
        }
      };
    }
    if (btnAct2) btnAct2.style.display = 'none';
  }
  
  // 6. Open Modal & Render Chronological Bar Chart
  modal.style.display = 'flex';
  modal.classList.add('active');
  requestAnimationFrame(() => {
    renderCrmProfileChart(crmProfileChartGranularity);
  });
}

function toggleCrmProfileFullscreen() {
  const modal = document.getElementById('modal-crm-profile');
  const modalContent = document.querySelector('#modal-crm-profile .disclaimer-modal-content');
  const lbl = document.getElementById('lbl-crm-fullscreen');
  const btnFull = document.getElementById('btn-crm-profile-fullscreen');
  if (!modalContent) return;
  
  isCrmProfileFullscreen = !isCrmProfileFullscreen;
  modalContent.classList.toggle('is-fullscreen', isCrmProfileFullscreen);
  if (modal) modal.classList.toggle('is-fullscreen', isCrmProfileFullscreen);
  if (lbl) lbl.textContent = isCrmProfileFullscreen ? '⤡' : '⤢';
  if (btnFull) btnFull.title = isCrmProfileFullscreen ? 'Restaurar Tamaño' : 'Maximizar Pantalla Completa';
}

function switchCrmProfileTab(tab) {
  currentCrmProfileTab = tab;
  ['overview', 'docs', 'pres'].forEach(t => {
    const btn = document.getElementById(`tab-btn-crm-prof-${t}`);
    const pane = document.getElementById(`crm-prof-pane-${t}`);
    if (btn) {
      const active = (t === tab);
      btn.classList.toggle('active', active);
      btn.style.color = active ? 'var(--primary)' : 'var(--text-dim)';
      btn.style.borderBottom = active ? '2px solid var(--primary)' : 'none';
    }
    if (pane) pane.style.display = (t === tab) ? 'flex' : 'none';
  });
  if (tab === 'docs') renderCrmProfileDocsTab();
  if (tab === 'pres') renderCrmProfilePresTab();
}

function setCrmProfDocsStatusFilter(status) {
  crmProfDocsStatusFilter = status;
  ['all', 'paid', 'pending'].forEach(s => {
    const btn = document.getElementById(`crm-filter-${s}`);
    if (btn) {
      const active = (s === status);
      btn.classList.toggle('active', active);
      btn.style.background = active ? 'var(--primary)' : 'transparent';
      btn.style.color = active ? '#000' : 'var(--text-dim)';
    }
  });
  renderCrmProfileDocsTab();
}

function closeCrmProfileModal() {
  const modal = document.getElementById('modal-crm-profile');
  const modalContent = modal?.querySelector('.disclaimer-modal-content');
  if (modalContent) modalContent.classList.remove('is-fullscreen');
  if (modal) modal.classList.remove('is-fullscreen');
  isCrmProfileFullscreen = false;
  const lbl = document.getElementById('lbl-crm-fullscreen');
  if (lbl) lbl.textContent = '⤢';
  const btnFull = document.getElementById('btn-crm-profile-fullscreen');
  if (btnFull) btnFull.title = 'Maximizar Pantalla Completa';
  
  // Reseteo de pestaña activa a overview
  switchCrmProfileTab('overview');
  crmProfDocsStatusFilter = 'all';
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => { modal.style.display = 'none'; }, 250);
  }
}

function populateCrmProfileDocsYearFilter(docs) {
  const select = document.getElementById('crm-prof-docs-year-filter');
  if (!select) return;
  const years = new Set();
  (docs || []).forEach(d => {
    if (d.fecha) {
      const parts = d.fecha.split('-');
      if (parts[0] && parts[0].length === 4) years.add(parts[0]);
    }
  });
  const sortedYears = Array.from(years).sort((a, b) => b - a);
  select.innerHTML = '<option value="all">Todos los Años</option>' + 
    sortedYears.map(y => `<option value="${y}">${y}</option>`).join('');
}

function renderCrmProfileDocsTab() {
  const listEl = document.getElementById('crm-prof-full-docs-list');
  const summaryEl = document.getElementById('crm-prof-docs-summary-bar');
  if (!listEl || !currentProfileDocs) return;
  const isCliente = (currentProfileContactType === 'cliente');
  const searchVal = (document.getElementById('crm-prof-docs-search')?.value || '').toLowerCase().trim();
  const yearVal = document.getElementById('crm-prof-docs-year-filter')?.value || 'all';
  let filtered = currentProfileDocs.filter(d => {
    // Filtro por año
    if (yearVal !== 'all' && d.fecha && !d.fecha.startsWith(yearVal)) return false;
    // Filtro por texto
    if (searchVal) {
      const matchNum = (d.num || '').toLowerCase().includes(searchVal);
      const matchConc = (d.concepto || '').toLowerCase().includes(searchVal);
      if (!matchNum && !matchConc) return false;
    }
    // Filtro por estado
    if (crmProfDocsStatusFilter === 'paid') {
      const isPaid = isCliente ? (d.status === 'cobrado' || d.status === 'cobrada') : (d.status === 'pagado');
      if (!isPaid) return false;
    } else if (crmProfDocsStatusFilter === 'pending') {
      const isPaid = isCliente ? (d.status === 'cobrado' || d.status === 'cobrada') : (d.status === 'pagado');
      if (isPaid) return false;
    }
    return true;
  });
  // Ordenar por fecha descendente
  filtered.sort((a, b) => {
    const tA = (typeof parseDateToObj === 'function' ? parseDateToObj(a.fecha) : new Date(a.fecha))?.getTime() || 0;
    const tB = (typeof parseDateToObj === 'function' ? parseDateToObj(b.fecha) : new Date(b.fecha))?.getTime() || 0;
    return tB - tA;
  });
  // Totales
  let sumBase = 0, sumIva = 0, sumTotal = 0, sumPending = 0;
  filtered.forEach(d => {
    const t = parseFloat(d.total) || 0;
    const b = typeof d.bruto === 'number' ? d.bruto : (parseFloat(d.subtotal) || (t - (parseFloat(d.ivaAmt) || 0)));
    const i = typeof d.ivaAmt === 'number' ? d.ivaAmt : (t - b);
    sumBase += b;
    sumIva += i;
    sumTotal += t;
    const isPaid = isCliente ? (d.status === 'cobrado' || d.status === 'cobrada') : (d.status === 'pagado');
    if (!isPaid) sumPending += t;
  });
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div style="display:flex; gap:12px; flex-wrap:wrap;">
        <span>Registros: <strong style="color:var(--text-main);">${filtered.length}</strong></span>
        <span>Base: <strong style="color:var(--text-main);">${eur(sumBase)} €</strong></span>
        <span>IVA: <strong style="color:var(--text-main);">${eur(sumIva)} €</strong></span>
        <span>Total: <strong style="color:var(--primary);">${eur(sumTotal)} €</strong></span>
      </div>
      <div>
        <span style="color: ${sumPending > 0 ? '#ff5252' : 'var(--text-dim)'};">Pendiente: <strong>${eur(sumPending)} €</strong></span>
      </div>
    `;
  }
  if (filtered.length === 0) {
    listEl.innerHTML = '<div style="color:var(--text-dim); text-align:center; padding:24px; font-style:italic;">No se encontraron documentos con los filtros seleccionados.</div>';
    return;
  }
  listEl.innerHTML = filtered.map(d => {
    const isPaid = isCliente ? (d.status === 'cobrado' || d.status === 'cobrada') : (d.status === 'pagado');
    const badgeHtml = isPaid 
      ? '<span class="badge b-cobrada" style="font-size:9.5px; padding:2px 6px;">Cobrado</span>'
      : '<span class="badge b-pend" style="font-size:9.5px; padding:2px 6px; color:#ff5252; background:rgba(255,82,82,0.12);">Pendiente</span>';
    const actionButtons = isCliente ? `
      <button type="button" class="h-btn" onclick="previewPDFDirectly(${d.id})" style="padding:3px 7px; font-size:11px;" title="Ver PDF"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-eye"/></svg></button>
      <button type="button" class="h-btn" onclick="exportPDFDirectly(${d.id})" style="padding:3px 7px; font-size:11px; color:var(--primary);" title="Descargar PDF"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-spreadsheet"/></svg></button>
    ` : `
      <button type="button" class="h-btn" onclick="openCrmEditGastoModal(${typeof d.id === 'string' ? `'${d.id}'` : d.id});" style="padding:3px 7px; font-size:11px;" title="Editar Gasto"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg></button>
    `;
    return `
      <div class="h-card" style="padding:8px 12px; margin:0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; align-items:center; gap:8px; min-width:0; flex:1;">
          <strong style="font-size:12px; color:var(--text-main); font-family:monospace;">${esc(d.num || (isCliente ? 'Factura' : 'Gasto'))}</strong>
          <span style="font-size:11px; color:var(--text-dim);">${esc(d.fecha || '')}</span>
          <span style="font-size:12px; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:200px;">${esc(d.concepto || 'Sin concepto')}</span>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
          ${badgeHtml}
          <strong style="font-size:13px; color:var(--text-main);">${eur(d.total)} €</strong>
          ${actionButtons}
        </div>
      </div>
    `;
  }).join('');
}

function renderCrmProfilePresTab() {
  const container = document.getElementById('crm-prof-full-pres-list');
  if (!container) return;
  if (!currentProfilePresupuestos || currentProfilePresupuestos.length === 0) {
    container.innerHTML = '<div style="color:var(--text-dim); text-align:center; padding:24px; font-style:italic;">No hay presupuestos registrados para este cliente.</div>';
    return;
  }
  container.innerHTML = currentProfilePresupuestos.map(p => `
    <div class="h-card" style="padding:8px 12px; margin:0; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div style="display:flex; align-items:center; gap:8px;">
        <span style="font-family:monospace; font-weight:800; font-size:12px; color:var(--primary);">${esc(p.num || 'Presupuesto')}</span>
        <span style="font-size:11px; color:var(--text-dim);">${esc(p.fecha || '')}</span>
        <span style="font-size:12px; font-weight:600; color:var(--text-main);">${esc(p.concepto || 'Sin concepto')}</span>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="badge ${p.status === 'aceptado' ? 'b-cobrada' : 'b-pend'}" style="font-size:10px;">${p.status ? p.status.toUpperCase() : 'PENDIENTE'}</span>
        <strong style="font-size:13px; color:var(--text-main);">${eur(p.total)} €</strong>
        <button class="h-btn" onclick="exportPDFDirectly(${p.id})" style="padding:4px 8px; font-size:11px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-spreadsheet"/></svg> PDF</button>
      </div>
    </div>
  `).join('');
}

async function exportCrmStatementPDF() {
  let MyjsPDF = window.jsPDF;
  if (!MyjsPDF && window.jspdf) MyjsPDF = window.jspdf.jsPDF;
  if (!MyjsPDF) {
    alert("Error: Librería jsPDF no disponible en la aplicación.");
    return;
  }
  const isCliente = (currentProfileContactType === 'cliente');
  const contactName = currentProfileContactName || 'Contacto';
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const companyName = prof.emisorName || prof.titularName || 'AUTOGEST';
  const companyNif = prof.emisorNif || prof.titularDni || '';
  const contactNif = currentProfileContact?.nif || 'No especificado';
  const doc = new MyjsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pw = doc.internal.pageSize.getWidth();
  let y = 16;
  // Encabezado
  doc.setFillColor(33, 33, 33);
  doc.rect(14, y, pw - 28, 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text(`EXTRACTO DE CUENTA / HISTORIAL COMERCIAL`, 18, y + 8);
  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 18, y + 14);
  y += 24;
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(10);
  doc.setFont(undefined, 'bold');
  doc.text(`EMPRESA EMISORA:`, 14, y);
  doc.setFont(undefined, 'normal');
  doc.text(`${companyName} (NIF: ${companyNif})`, 54, y);
  
  y += 6;
  doc.setFont(undefined, 'bold');
  doc.text(`${isCliente ? 'CLIENTE' : 'PROVEEDOR'}:`, 14, y);
  doc.setFont(undefined, 'normal');
  doc.text(`${contactName} (NIF: ${contactNif})`, 54, y);
  y += 10;
  // Tabla Cabecera
  doc.setFillColor(240, 240, 240);
  doc.rect(14, y, pw - 28, 7, 'F');
  doc.setFontSize(8.5);
  doc.setFont(undefined, 'bold');
  doc.text('FECHA', 16, y + 5);
  doc.text('Nº / DOCUMENTO', 38, y + 5);
  doc.text('CONCEPTO', 75, y + 5);
  doc.text('ESTADO', 135, y + 5);
  doc.text('TOTAL', pw - 18, y + 5, { align: 'right' });
  y += 7;
  let totalFacturado = 0;
  let totalPendiente = 0;
  const docs = currentProfileDocs || [];
  doc.setFont(undefined, 'normal');
  doc.setFontSize(8);
  docs.forEach(d => {
    if (y > 270) {
      doc.addPage();
      y = 16;
    }
    const t = parseFloat(d.total) || 0;
    const isPaid = isCliente ? (d.status === 'cobrado' || d.status === 'cobrada') : (d.status === 'pagado');
    totalFacturado += t;
    if (!isPaid) totalPendiente += t;
    doc.text(d.fecha || '-', 16, y + 5);
    doc.text(String(d.num || (isCliente ? 'Factura' : 'Gasto')).substring(0, 18), 38, y + 5);
    doc.text(String(d.concepto || 'Sin concepto').substring(0, 32), 75, y + 5);
    doc.text(isPaid ? (isCliente ? 'COBRADO' : 'PAGADO') : 'PENDIENTE', 135, y + 5);
    doc.text(`${eur(t)} €`, pw - 18, y + 5, { align: 'right' });
    doc.setDrawColor(230, 230, 230);
    doc.line(14, y + 7, pw - 14, y + 7);
    y += 7;
  });
  // Resumen final
  y += 6;
  if (y > 260) { doc.addPage(); y = 16; }
  doc.setFillColor(245, 245, 245);
  doc.rect(pw - 90, y, 76, 20, 'F');
  doc.setFontSize(9);
  doc.setFont(undefined, 'bold');
  doc.text(isCliente ? `TOTAL FACTURADO:` : `TOTAL COMPRADO:`, pw - 86, y + 7);
  doc.text(`${eur(totalFacturado)} €`, pw - 18, y + 7, { align: 'right' });
  doc.setTextColor(totalPendiente > 0 ? 211 : 0, 47, 47);
  doc.text(`SALDO VIVO PENDIENTE:`, pw - 86, y + 14);
  doc.text(`${eur(totalPendiente)} €`, pw - 18, y + 14, { align: 'right' });
  doc.save(`Extracto_${contactName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
}

async function exportCrmProfileDocsExcel() {
  if (typeof XLSX === 'undefined') {
    alert('La librería de exportación a Excel aún no está cargada. Inténtalo de nuevo.');
    return;
  }
  if (!currentProfileDocs || currentProfileDocs.length === 0) {
    alert('No hay documentos para exportar.');
    return;
  }
  const isCliente = (currentProfileContactType === 'cliente');
  const searchVal = (document.getElementById('crm-prof-docs-search')?.value || '').toLowerCase().trim();
  const yearVal = document.getElementById('crm-prof-docs-year-filter')?.value || 'all';
  
  let filtered = currentProfileDocs.filter(d => {
    if (yearVal !== 'all' && d.fecha && !d.fecha.startsWith(yearVal)) return false;
    if (searchVal) {
      const matchNum = (d.num || '').toLowerCase().includes(searchVal);
      const matchConc = (d.concepto || '').toLowerCase().includes(searchVal);
      if (!matchNum && !matchConc) return false;
    }
    if (crmProfDocsStatusFilter === 'paid') {
      const isPaid = isCliente ? (d.status === 'cobrado' || d.status === 'cobrada') : (d.status === 'pagado');
      if (!isPaid) return false;
    } else if (crmProfDocsStatusFilter === 'pending') {
      const isPaid = isCliente ? (d.status === 'cobrado' || d.status === 'cobrada') : (d.status === 'pagado');
      if (isPaid) return false;
    }
    return true;
  });

  const rows = [
    ["Fecha", "Nº / Documento", "Concepto", "Base Imponible (€)", "IVA (€)", "Total (€)", "Estado"]
  ];

  filtered.forEach(d => {
    const t = parseFloat(d.total) || 0;
    const b = typeof d.bruto === 'number' ? d.bruto : (parseFloat(d.subtotal) || (t - (parseFloat(d.ivaAmt) || 0)));
    const i = typeof d.ivaAmt === 'number' ? d.ivaAmt : (t - b);
    const isPaid = isCliente ? (d.status === 'cobrado' || d.status === 'cobrada') : (d.status === 'pagado');
    const estadoStr = isPaid ? (isCliente ? 'Cobrado' : 'Pagado') : 'Pendiente';
    rows.push([
      d.fecha || '',
      d.num || (isCliente ? 'Factura' : 'Gasto'),
      d.concepto || '',
      b,
      i,
      t,
      estadoStr
    ]);
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  if (typeof fitToColumn === 'function') fitToColumn(ws);
  XLSX.utils.book_append_sheet(wb, ws, isCliente ? "Facturas" : "Gastos");
  const fileName = `Historial_${(currentProfileContactName || 'Contacto').replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

function switchCrmProfileChartPeriod(granularity) {
  crmProfileChartGranularity = granularity;
  document.querySelectorAll('#modal-crm-profile .fiscal-period-selector .fiscal-tab').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(`crm-prof-tab-${granularity}`);
  if (btn) btn.classList.add('active');
  
  const titleEl = document.getElementById('crm-chart-granularity-title');
  if (titleEl) {
    if (granularity === 'mes') titleEl.textContent = '(Últimos 12 meses)';
    else if (granularity === 'trimestre') titleEl.textContent = '(Histórico por Trimestres)';
    else titleEl.textContent = '(Histórico Anual)';
  }
  
  renderCrmProfileChart(granularity);
}

// --- CHRONOLOGICAL BAR CHART DRAWING ---
function renderCrmProfileChart(granularity) {
  const canvas = document.getElementById('crm-profile-bar-chart');
  if (!canvas) return;
  
  const docs = currentProfileDocs || [];
  const isCliente = (currentProfileContactType === 'cliente');
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
  const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const fullMonthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  
  const chartData = [];
  
  if (granularity === 'mes') {
    // Generate 12 months from 11 months ago to current
    for (let i = 11; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth();
      const shortLabel = `${monthNames[m]} ${String(y).slice(2)}`;
      const fullLabel = `${fullMonthNames[m]} ${y}`;
      
      let sum = 0;
      let count = 0;
      
      docs.forEach(doc => {
        if (doc.fecha) {
          const docDate = typeof parseDateToObj === 'function' ? parseDateToObj(doc.fecha) : new Date(doc.fecha);
          if (docDate && !isNaN(docDate.getTime())) {
            if (docDate.getFullYear() === y && docDate.getMonth() === m) {
              sum += (parseFloat(doc.total) || 0);
              count++;
            }
          }
        }
      });
      
      chartData.push({ label: shortLabel, fullLabel: fullLabel, value: sum, count: count });
    }
  } else if (granularity === 'trimestre') {
    // Generate last 8 quarters
    for (let i = 7; i >= 0; i--) {
      const qOffset = i;
      const totalMonths = (currentYear * 12 + currentMonth) - (qOffset * 3);
      const y = Math.floor(totalMonths / 12);
      const m = totalMonths % 12;
      const q = Math.floor(m / 3) + 1;
      const shortLabel = `T${q} ${String(y).slice(2)}`;
      const fullLabel = `Trimestre ${q} de ${y}`;
      
      let sum = 0;
      let count = 0;
      
      docs.forEach(doc => {
        if (doc.fecha) {
          const docDate = typeof parseDateToObj === 'function' ? parseDateToObj(doc.fecha) : new Date(doc.fecha);
          if (docDate && !isNaN(docDate.getTime())) {
            const docY = docDate.getFullYear();
            const docQ = Math.floor(docDate.getMonth() / 3) + 1;
            if (docY === y && docQ === q) {
              sum += (parseFloat(doc.total) || 0);
              count++;
            }
          }
        }
      });
      
      chartData.push({ label: shortLabel, fullLabel: fullLabel, value: sum, count: count });
    }
  } else {
    // Granularity: Años (Available years)
    const yearsSet = new Set();
    yearsSet.add(currentYear);
    yearsSet.add(currentYear - 1);
    
    docs.forEach(doc => {
      if (doc.fecha) {
        const docDate = typeof parseDateToObj === 'function' ? parseDateToObj(doc.fecha) : new Date(doc.fecha);
        if (docDate && !isNaN(docDate.getTime())) yearsSet.add(docDate.getFullYear());
      }
    });
    
    const sortedYears = Array.from(yearsSet).sort((a, b) => a - b);
    sortedYears.forEach(y => {
      let sum = 0;
      let count = 0;
      docs.forEach(doc => {
        if (doc.fecha) {
          const docDate = typeof parseDateToObj === 'function' ? parseDateToObj(doc.fecha) : new Date(doc.fecha);
          if (docDate && !isNaN(docDate.getTime()) && docDate.getFullYear() === y) {
            sum += (parseFloat(doc.total) || 0);
            count++;
          }
        }
      });
      chartData.push({ label: String(y), fullLabel: `Año ${y}`, value: sum, count: count });
    });
  }
  
  crmBarChartData = chartData;
  const primaryColor = isCliente ? '#367aa1' : '#b388ff';
  drawCrmBarChart(canvas, chartData, primaryColor, -1);
  initCrmBarChartEvents();
}

function drawCrmBarChart(canvas, data, primaryColor, hoveredIdx = -1) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  
  const rect = canvas.getBoundingClientRect();
  const w = rect.width > 0 ? rect.width : 600;
  const h = 160;
  
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  
  const padLeft = 46;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 26;
  
  const chartW = w - padLeft - padRight;
  const chartH = h - padTop - padBottom;
  
  // Find Max Value
  let maxVal = Math.max(...data.map(d => d.value), 0);
  if (maxVal <= 0) maxVal = 1000;
  else {
    const factor = Math.pow(10, Math.floor(Math.log10(maxVal)));
    maxVal = Math.ceil(maxVal / factor) * factor;
  }
  
  const isLight = typeof document !== 'undefined' && document.body && !document.body.classList.contains('dark-mode');

  // 1. Draw Grid Lines & Y Axis Labels
  ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.55)' : 'rgba(255, 255, 255, 0.4)';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  
  const gridSteps = 3;
  for (let i = 0; i <= gridSteps; i++) {
    const ratio = i / gridSteps;
    const yVal = maxVal * (1 - ratio);
    const yPos = padTop + ratio * chartH;
    
    ctx.beginPath();
    ctx.moveTo(padLeft, yPos);
    ctx.lineTo(w - padRight, yPos);
    ctx.stroke();
    
    const labelText = yVal >= 1000 ? `${(yVal / 1000).toFixed(1)}k€` : `${Math.round(yVal)}€`;
    ctx.fillText(labelText, padLeft - 6, yPos);
  }
  
  // 2. Draw Bars & X Labels
  const barCount = data.length;
  if (barCount === 0) {
    ctx.restore();
    return;
  }
  
  const slotW = chartW / barCount;
  const barW = Math.max(8, Math.min(32, slotW * 0.65));
  
  data.forEach((item, idx) => {
    const isHovered = (idx === hoveredIdx);
    const xCenter = padLeft + idx * slotW + slotW / 2;
    const barHeight = (item.value / maxVal) * chartH;
    const yTop = padTop + chartH - barHeight;
    const xLeft = xCenter - barW / 2;
    
    item.rect = { x: xLeft, y: yTop, w: barW, h: barHeight, xCenter: xCenter, yTop: yTop };
    
    // Draw Bar
    if (barHeight > 0) {
      const grad = ctx.createLinearGradient(0, yTop, 0, padTop + chartH);
      if (isHovered) {
        grad.addColorStop(0, isLight ? '#1e629b' : '#ffffff');
        grad.addColorStop(1, primaryColor);
      } else {
        grad.addColorStop(0, primaryColor);
        grad.addColorStop(1, 'rgba(54, 122, 161, 0.35)');
      }
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      const r = Math.min(4, barW / 2);
      ctx.moveTo(xLeft, padTop + chartH);
      ctx.lineTo(xLeft, yTop + r);
      ctx.quadraticCurveTo(xLeft, yTop, xLeft + r, yTop);
      ctx.lineTo(xLeft + barW - r, yTop);
      ctx.quadraticCurveTo(xLeft + barW, yTop, xLeft + barW, yTop + r);
      ctx.lineTo(xLeft + barW, padTop + chartH);
      ctx.closePath();
      
      if (isHovered) {
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = 10;
      } else {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
      }
      ctx.fill();
    } else {
      // Empty dot on baseline
      ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.2)' : 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.arc(xCenter, padTop + chartH - 2, 2, 0, 2 * Math.PI);
      ctx.fill();
    }
    
    // Draw X-axis label
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.fillStyle = isHovered ? (isLight ? '#0f172a' : '#ffffff') : (isLight ? 'rgba(15, 23, 42, 0.65)' : 'rgba(255, 255, 255, 0.55)');
    ctx.font = isHovered ? 'bold 10px sans-serif' : '9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(item.label, xCenter, padTop + chartH + 7);
  });
  
  ctx.restore();
}

function initCrmBarChartEvents() {
  const canvas = document.getElementById('crm-profile-bar-chart');
  const tooltip = document.getElementById('crm-bar-tooltip');
  if (!canvas || canvas.dataset.hasEvents) return;
  canvas.dataset.hasEvents = 'true';
  
  canvas.addEventListener('mousemove', (e) => {
    if (!crmBarChartData || crmBarChartData.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    let foundIdx = -1;
    crmBarChartData.forEach((item, idx) => {
      if (item.rect) {
        const margin = 10;
        if (x >= item.rect.x - margin && x <= item.rect.x + item.rect.w + margin) {
          foundIdx = idx;
        }
      }
    });
    
    if (foundIdx !== crmBarHoveredIdx) {
      crmBarHoveredIdx = foundIdx;
      const isCliente = (currentProfileContactType === 'cliente');
      const primaryColor = isCliente ? '#367aa1' : '#b388ff';
      drawCrmBarChart(canvas, crmBarChartData, primaryColor, crmBarHoveredIdx);
    }
    
    if (foundIdx !== -1 && tooltip) {
      const item = crmBarChartData[foundIdx];
      const isCliente = (currentProfileContactType === 'cliente');
      const opText = isCliente ? (item.count === 1 ? '1 factura' : `${item.count} facturas`) : (item.count === 1 ? '1 gasto' : `${item.count} gastos`);
      
      tooltip.innerHTML = `
        <div style="font-weight:700; color:var(--text-main);">${esc(item.fullLabel || item.label)}</div>
        <div style="font-size:12px; font-weight:800; color:var(--primary); margin:1px 0;">${eur(item.value)} €</div>
        <div style="font-size:10px; color:var(--text-dim);">${opText}</div>
      `;
      
      const barCenterX = item.rect ? item.rect.xCenter : x;
      const barTopY = item.rect ? item.rect.yTop : y;
      tooltip.style.left = `${barCenterX}px`;
      tooltip.style.top = `${Math.max(20, barTopY)}px`;
      tooltip.style.display = 'block';
    } else if (tooltip) {
      tooltip.style.display = 'none';
    }
  });
  
  canvas.addEventListener('mouseleave', () => {
    crmBarHoveredIdx = -1;
    if (tooltip) tooltip.style.display = 'none';
    const isCliente = (currentProfileContactType === 'cliente');
    const primaryColor = isCliente ? '#367aa1' : '#b388ff';
    drawCrmBarChart(canvas, crmBarChartData, primaryColor, -1);
  });
}

// --- EXPORT CRM TO EXCEL ---
async function exportCrmExcel() {
  if (typeof XLSX === 'undefined') {
    alert('La librería de exportación a Excel aún no está cargada. Inténtalo de nuevo.');
    return;
  }
  
  const clients = (await getAllClientesFromDB()) || [];
  const providers = (await getAllProveedoresFromDB()) || [];
  const allDocs = (await getAllFromDB()) || [];
  const allGastos = (await getAllGastosFromDB()) || [];
  
  if (clients.length === 0 && providers.length === 0) {
    alert('No hay clientes ni proveedores registrados en el CRM para exportar.');
    return;
  }
  
  const wb = XLSX.utils.book_new();
  
  // 1. Sheet 1: Clientes
  const clientRows = [
    ["Nombre / Empresa", "NIF / CIF", "Teléfono", "Email", "Persona Contacto", "Dirección Fiscal", "Total Facturado (€)", "Deuda Pendiente (€)", "Nº Facturas", "Última Operación", "Notas Internas"]
  ];
  
  let totalFacturadoGlobal = 0;
  let totalDeudaGlobal = 0;
  
  clients.forEach(c => {
    let tot = 0;
    let deuda = 0;
    let count = 0;
    let lastDate = '';
    
    const clientDocs = allDocs.filter(d => (d.cliente || '').trim().toLowerCase() === (c.nombre || '').trim().toLowerCase() && d.type === 'factura' && !d.isOmitted);
    clientDocs.forEach(d => {
      const val = parseFloat(d.total) || 0;
      tot += val;
      if (d.status !== 'cobrado' && d.status !== 'cobrada') deuda += val;
      count++;
      if (d.fecha && (!lastDate || d.fecha > lastDate)) lastDate = d.fecha;
    });
    
    totalFacturadoGlobal += tot;
    totalDeudaGlobal += deuda;
    
    clientRows.push([
      c.nombre || '',
      c.nif || '',
      c.telefono || '',
      c.email || '',
      c.contacto || '',
      c.direccion || '',
      tot,
      deuda,
      count,
      lastDate,
      c.notas || ''
    ]);
  });
  
  const wsClientes = XLSX.utils.aoa_to_sheet(clientRows);
  if (typeof fitToColumn === 'function') fitToColumn(wsClientes);
  XLSX.utils.book_append_sheet(wb, wsClientes, "Clientes");
  
  // 2. Sheet 2: Proveedores
  const providerRows = [
    ["Nombre / Empresa", "NIF / CIF", "Teléfono", "Email", "Persona Contacto", "Dirección Fiscal", "Plazo Pago (Días)", "Total Comprado (€)", "Pagos Pendientes (€)", "Nº Gastos", "Última Operación", "Notas Internas"]
  ];
  
  let totalGastadoGlobal = 0;
  let totalPtePagoGlobal = 0;
  
  providers.forEach(p => {
    let tot = 0;
    let pte = 0;
    let count = 0;
    let lastDate = '';
    
    const provGastos = allGastos.filter(g => (g.proveedor || '').trim().toLowerCase() === (p.nombre || '').trim().toLowerCase());
    provGastos.forEach(g => {
      const val = parseFloat(g.total) || 0;
      tot += val;
      if (g.status === 'pendiente') pte += val;
      count++;
      if (g.fecha && (!lastDate || g.fecha > lastDate)) lastDate = g.fecha;
    });
    
    totalGastadoGlobal += tot;
    totalPtePagoGlobal += pte;
    
    providerRows.push([
      p.nombre || '',
      p.nif || '',
      p.telefono || '',
      p.email || '',
      p.contacto || '',
      p.direccion || '',
      p.plazoPago || 0,
      tot,
      pte,
      count,
      lastDate,
      p.notas || ''
    ]);
  });
  
  const wsProveedores = XLSX.utils.aoa_to_sheet(providerRows);
  if (typeof fitToColumn === 'function') fitToColumn(wsProveedores);
  XLSX.utils.book_append_sheet(wb, wsProveedores, "Proveedores");
  
  // 3. Sheet 3: Resumen Ejecutivo
  const resumenRows = [
    ["MÉTRICA CRM", "VALOR"],
    ["Total Clientes Registrados", clients.length],
    ["Total Proveedores Registrados", providers.length],
    ["Facturación Total Clientes (€)", totalFacturadoGlobal],
    ["Deuda Total Clientes Pendiente (€)", totalDeudaGlobal],
    ["Gasto Total Proveedores (€)", totalGastadoGlobal],
    ["Pagos a Proveedores Pendientes (€)", totalPtePagoGlobal],
    ["Fecha de Generación", new Date().toLocaleString()]
  ];
  const wsResumen = XLSX.utils.aoa_to_sheet(resumenRows);
  if (typeof fitToColumn === 'function') fitToColumn(wsResumen);
  XLSX.utils.book_append_sheet(wb, wsResumen, "Resumen Global");
  
  // 4. Download / Preview
  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `AUTOGEST-CRM-DIRECTORIO-${dateStr}.xlsx`;
  
  if (typeof previewExcel === 'function') {
    previewExcel(wb, () => {
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: "application/octet-stream" });
      if (typeof downloadBlob === 'function') {
        downloadBlob(blob, filename);
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      }
    });
  } else {
    XLSX.writeFile(wb, filename);
  }
}

// =========================================================================
// MODELO 347: UTILIDADES DE CUADRE TRIMESTRAL & EXPORTACIÓN
// =========================================================================
let currentProfile347SelectedYear = new Date().getFullYear();
let directCuadre347CurrentContact = null;
let directCuadre347CurrentDocs = [];
let directCuadre347SelectedYear = new Date().getFullYear();

// Toast helper fallback
if (typeof window.showToast !== 'function') {
  window.showToast = function(msg, duration = 3000) {
    let container = document.getElementById('autogest-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'autogest-toast-container';
      container.style.cssText = 'position:fixed; bottom:24px; left:50%; transform:translateX(-50%); z-index:9999999; display:flex; flex-direction:column; gap:8px; pointer-events:none;';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.style.cssText = 'background:rgba(20,20,20,0.95); color:#fff; padding:10px 18px; border-radius:10px; font-size:12.5px; font-weight:600; border:1px solid var(--primary, #d4af37); box-shadow:0 8px 24px rgba(0,0,0,0.5); backdrop-filter:blur(8px); animation:fadeIn 0.2s ease; pointer-events:auto; text-align:center; max-width:90vw;';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  };
}

function calculateM347Breakdown(docs, year) {
  const targetYear = parseInt(year) || new Date().getFullYear();
  let q1 = 0, q2 = 0, q3 = 0, q4 = 0;
  let count1 = 0, count2 = 0, count3 = 0, count4 = 0;
  
  (docs || []).forEach(d => {
    const dObj = typeof parseDateToObj === 'function' ? parseDateToObj(d.fecha) : new Date(d.fecha);
    if (!dObj || isNaN(dObj.getTime())) return;
    if (dObj.getFullYear() !== targetYear) return;
    
    const m = dObj.getMonth(); // 0 to 11
    const amt = parseFloat(d.total) || 0;
    
    if (m >= 0 && m <= 2) {
      q1 += amt;
      count1++;
    } else if (m >= 3 && m <= 5) {
      q2 += amt;
      count2++;
    } else if (m >= 6 && m <= 8) {
      q3 += amt;
      count3++;
    } else if (m >= 9 && m <= 11) {
      q4 += amt;
      count4++;
    }
  });
  
  const total = q1 + q2 + q3 + q4;
  const count = count1 + count2 + count3 + count4;
  const supera = total > 3005.06;
  
  return {
    year: targetYear,
    q1, q2, q3, q4,
    count1, count2, count3, count4,
    total,
    count,
    supera
  };
}

function getM347FormattedText(contactName, breakdown, contactType) {
  const isCliente = (contactType === 'cliente');
  const typeText = isCliente ? 'facturación' : 'compras/gastos';
  return `Hola, para el Modelo 347 nuestro desglose de ${typeText} del año ${breakdown.year} es:\n• 1T: ${eur(breakdown.q1)} €\n• 2T: ${eur(breakdown.q2)} €\n• 3T: ${eur(breakdown.q3)} €\n• 4T: ${eur(breakdown.q4)} €\nTotal: ${eur(breakdown.total)} €\n\nPor favor confirma si os coincide.`;
}

function renderCrmProfile347Section(docs, selectedYear) {
  const card = document.getElementById('crm-profile-347-card');
  if (!card) return;
  
  const currentYear = new Date().getFullYear();
  const yearSelect = document.getElementById('crm-prof-347-year-select');
  
  // Extract all distinct years from docs
  const yearsSet = new Set();
  yearsSet.add(currentYear);
  (docs || []).forEach(d => {
    const dObj = typeof parseDateToObj === 'function' ? parseDateToObj(d.fecha) : new Date(d.fecha);
    if (dObj && !isNaN(dObj.getTime())) {
      yearsSet.add(dObj.getFullYear());
    }
  });
  const yearsList = Array.from(yearsSet).sort((a, b) => b - a);
  
  const targetYear = selectedYear ? parseInt(selectedYear) : (yearsList.includes(currentProfile347SelectedYear) ? currentProfile347SelectedYear : currentYear);
  currentProfile347SelectedYear = targetYear;
  
  if (yearSelect) {
    yearSelect.innerHTML = yearsList.map(y => `<option value="${y}" ${y === targetYear ? 'selected' : ''}>${y}</option>`).join('');
  }
  
  const breakdown = calculateM347Breakdown(docs, targetYear);
  
  // Status Pill in header
  const statusPill = document.getElementById('crm-prof-347-status-pill');
  if (statusPill) {
    statusPill.style.display = 'inline-block';
    if (breakdown.supera) {
      statusPill.style.background = 'rgba(255,152,0,0.18)';
      statusPill.style.color = '#ff9800';
      statusPill.style.border = '1px solid rgba(255,152,0,0.4)';
      statusPill.textContent = 'OBLIGATORIO (>3.005,06 €)';
    } else {
      statusPill.style.background = 'rgba(255,255,255,0.06)';
      statusPill.style.color = 'var(--text-dim)';
      statusPill.style.border = '1px solid var(--border-color)';
      statusPill.textContent = '<3.005,06 €';
    }
  }
  
  // Alert message
  const alertMsg = document.getElementById('crm-prof-347-alert-msg');
  if (alertMsg) {
    if (breakdown.supera) {
      alertMsg.style.background = 'rgba(255,152,0,0.12)';
      alertMsg.style.border = '1px solid rgba(255,152,0,0.35)';
      alertMsg.style.color = 'var(--text-main)';
      alertMsg.innerHTML = `<div><strong>Sujeto a declaración en Modelo 347 (${breakdown.year}):</strong> El volumen acumulado anual es de <strong>${eur(breakdown.total)} €</strong> (supera los 3.005,06 €). Debes cuadrar con este tercero las cifras por trimestres para la declaración de febrero.</div>`;
    } else {
      alertMsg.style.background = 'rgba(255,255,255,0.04)';
      alertMsg.style.border = '1px solid var(--border-color)';
      alertMsg.style.color = 'var(--text-dim)';
      alertMsg.innerHTML = `<div><strong>No alcanza el umbral en ${breakdown.year}:</strong> Acumulado de <strong>${eur(breakdown.total)} €</strong> sobre el límite de 3.005,06 €. Si no se supera a 31 de diciembre, no es obligatorio incluirlo en el Modelo 347.</div>`;
    }
  }
  
  // 4 Quarters
  const val1 = document.getElementById('crm-prof-347-1t');
  const cnt1 = document.getElementById('crm-prof-347-1t-count');
  if (val1) val1.textContent = eur(breakdown.q1) + ' €';
  if (cnt1) cnt1.textContent = `${breakdown.count1} reg.`;
  
  const val2 = document.getElementById('crm-prof-347-2t');
  const cnt2 = document.getElementById('crm-prof-347-2t-count');
  if (val2) val2.textContent = eur(breakdown.q2) + ' €';
  if (cnt2) cnt2.textContent = `${breakdown.count2} reg.`;
  
  const val3 = document.getElementById('crm-prof-347-3t');
  const cnt3 = document.getElementById('crm-prof-347-3t-count');
  if (val3) val3.textContent = eur(breakdown.q3) + ' €';
  if (cnt3) cnt3.textContent = `${breakdown.count3} reg.`;
  
  const val4 = document.getElementById('crm-prof-347-4t');
  const cnt4 = document.getElementById('crm-prof-347-4t-count');
  if (val4) val4.textContent = eur(breakdown.q4) + ' €';
  if (cnt4) cnt4.textContent = `${breakdown.count4} reg.`;
  
  const valTot = document.getElementById('crm-prof-347-total');
  if (valTot) valTot.textContent = eur(breakdown.total) + ' €';
}

function onCrmProfile347YearChange(year) {
  renderCrmProfile347Section(currentProfileDocs, parseInt(year));
}

async function copyCurrentProfile347Summary() {
  const breakdown = calculateM347Breakdown(currentProfileDocs, currentProfile347SelectedYear);
  await copyM347Summary(currentProfileContactName, breakdown, currentProfileContactType);
}

function shareCurrentProfile347WhatsApp() {
  const breakdown = calculateM347Breakdown(currentProfileDocs, currentProfile347SelectedYear);
  const telLink = document.getElementById('crm-prof-tel-link');
  const phone = (telLink && telLink.getAttribute('href')) ? telLink.textContent : '';
  shareM347WhatsApp(currentProfileContactName, phone, breakdown, currentProfileContactType);
}

function scrollToCrmCuadre347() {
  const card = document.getElementById('crm-profile-347-card');
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    card.style.transition = 'box-shadow 0.3s ease, border-color 0.3s ease';
    card.style.boxShadow = '0 0 0 2px var(--primary, #ff9800)';
    card.style.borderColor = 'var(--primary, #ff9800)';
    setTimeout(() => {
      card.style.boxShadow = 'none';
      card.style.borderColor = 'var(--border-color)';
    }, 1500);
  }
}

// --- DIRECT STANDALONE CUADRE 347 MODAL ---
async function openCrmCuadre347(nameOrId, type = 'cliente', fallbackId = null, targetYear = null) {
  let contact = null;
  let name = '';
  let nif = '';
  let phone = '';
  
  if (typeof nameOrId === 'object' && nameOrId !== null) {
    contact = nameOrId;
    name = contact.nombre || '';
    nif = contact.nif || '';
    phone = contact.telefono || '';
  } else if (typeof nameOrId === 'string' && nameOrId) {
    name = nameOrId;
    if (type === 'cliente') {
      const allC = (await getAllClientesFromDB()) || [];
      contact = allC.find(c => (c.nombre || '').trim().toLowerCase() === name.trim().toLowerCase() || (fallbackId && c.id === Number(fallbackId)));
    } else {
      const allP = (await getAllProveedoresFromDB()) || [];
      contact = allP.find(p => (p.nombre || '').trim().toLowerCase() === name.trim().toLowerCase() || (fallbackId && p.id === Number(fallbackId)));
    }
    if (contact) {
      nif = contact.nif || '';
      phone = contact.telefono || '';
    }
  } else if (fallbackId) {
    if (type === 'cliente') {
      contact = await getClienteByIdFromDB(Number(fallbackId));
    } else {
      contact = await getProveedorByIdFromDB(Number(fallbackId));
    }
    if (contact) {
      name = contact.nombre || '';
      nif = contact.nif || '';
      phone = contact.telefono || '';
    }
  }
  
  if (!name) name = 'Contacto';
  
  const isCliente = (type === 'cliente');
  let docs = [];
  try {
    if (isCliente) {
      const allDocs = (await getAllFromDB()) || [];
      docs = allDocs.filter(d => (d.cliente || '').trim().toLowerCase() === name.trim().toLowerCase() && d.type === 'factura');
    } else {
      const allGastos = (await getAllGastosFromDB()) || [];
      docs = allGastos.filter(g => (g.proveedor || '').trim().toLowerCase() === name.trim().toLowerCase());
    }
  } catch (e) {
    console.warn('Error fetching docs for direct 347 cuadre:', e);
  }
  
  directCuadre347CurrentContact = { name, nif, phone, type, id: contact ? contact.id : fallbackId };
  directCuadre347CurrentDocs = docs;
  
  const modal = document.getElementById('modal-crm-cuadre347');
  if (!modal) return;
  
  // Set headers
  const badgeEl = document.getElementById('crm-cuadre347-modal-badge');
  if (badgeEl) {
    badgeEl.textContent = isCliente ? 'CLIENTE' : 'PROVEEDOR';
    badgeEl.style.background = isCliente ? 'var(--primary)' : '#B388FF';
    badgeEl.style.color = '#000';
  }
  
  const nameEl = document.getElementById('crm-cuadre347-contact-name');
  if (nameEl) nameEl.textContent = name;
  
  const nifEl = document.getElementById('crm-cuadre347-contact-nif');
  if (nifEl) nifEl.textContent = nif ? `NIF: ${nif}` : 'NIF no registrado';
  
  // Years
  const currentYear = new Date().getFullYear();
  const yearsSet = new Set();
  yearsSet.add(currentYear);
  docs.forEach(d => {
    const dObj = typeof parseDateToObj === 'function' ? parseDateToObj(d.fecha) : new Date(d.fecha);
    if (dObj && !isNaN(dObj.getTime())) yearsSet.add(dObj.getFullYear());
  });
  const yearsList = Array.from(yearsSet).sort((a, b) => b - a);
  
  directCuadre347SelectedYear = targetYear ? parseInt(targetYear) : (yearsList.includes(currentYear) ? currentYear : yearsList[0]);
  
  const yearSelect = document.getElementById('crm-cuadre347-year-select');
  if (yearSelect) {
    yearSelect.innerHTML = yearsList.map(y => `<option value="${y}" ${y === directCuadre347SelectedYear ? 'selected' : ''}>${y}</option>`).join('');
  }
  
  renderDirectCuadre347View();
  
  modal.style.display = 'flex';
  modal.classList.add('active');
}

function renderDirectCuadre347View() {
  if (!directCuadre347CurrentContact) return;
  const breakdown = calculateM347Breakdown(directCuadre347CurrentDocs, directCuadre347SelectedYear);
  const isCliente = (directCuadre347CurrentContact.type === 'cliente');
  
  // Status Box
  const box = document.getElementById('crm-cuadre347-status-box');
  if (box) {
    if (breakdown.supera) {
      box.style.background = 'rgba(255,152,0,0.15)';
      box.style.border = '1px solid rgba(255,152,0,0.4)';
      box.style.color = 'var(--text-main)';
      box.innerHTML = `<strong>Sujeto a Modelo 347 (>3.005,06 €):</strong> El volumen total en el ejercicio <strong>${breakdown.year}</strong> asciende a <strong>${eur(breakdown.total)} €</strong> (${breakdown.count} ${isCliente ? 'facturas' : 'gastos'}). Debes declarar este desglose trimestral en febrero.`;
    } else {
      box.style.background = 'rgba(255,255,255,0.05)';
      box.style.border = '1px solid var(--border-color)';
      box.style.color = 'var(--text-dim)';
      box.innerHTML = `<strong>No alcanza el umbral en ${breakdown.year}:</strong> Acumulado de <strong>${eur(breakdown.total)} €</strong> (${breakdown.count} registros). El umbral de declaración obligatoria es de 3.005,06 €.`;
    }
  }
  
  // Quarters
  const v1 = document.getElementById('crm-cuadre347-val-1t');
  const c1 = document.getElementById('crm-cuadre347-cnt-1t');
  if (v1) v1.textContent = eur(breakdown.q1) + ' €';
  if (c1) c1.textContent = `${breakdown.count1} ${isCliente ? 'fact.' : 'gastos'}`;
  
  const v2 = document.getElementById('crm-cuadre347-val-2t');
  const c2 = document.getElementById('crm-cuadre347-cnt-2t');
  if (v2) v2.textContent = eur(breakdown.q2) + ' €';
  if (c2) c2.textContent = `${breakdown.count2} ${isCliente ? 'fact.' : 'gastos'}`;
  
  const v3 = document.getElementById('crm-cuadre347-val-3t');
  const c3 = document.getElementById('crm-cuadre347-cnt-3t');
  if (v3) v3.textContent = eur(breakdown.q3) + ' €';
  if (c3) c3.textContent = `${breakdown.count3} ${isCliente ? 'fact.' : 'gastos'}`;
  
  const v4 = document.getElementById('crm-cuadre347-val-4t');
  const c4 = document.getElementById('crm-cuadre347-cnt-4t');
  if (v4) v4.textContent = eur(breakdown.q4) + ' €';
  if (c4) c4.textContent = `${breakdown.count4} ${isCliente ? 'fact.' : 'gastos'}`;
  
  const vTot = document.getElementById('crm-cuadre347-val-total');
  if (vTot) vTot.textContent = eur(breakdown.total) + ' €';
  
  // Preview text
  const preview = document.getElementById('crm-cuadre347-preview-text');
  if (preview) {
    preview.textContent = getM347FormattedText(directCuadre347CurrentContact.name, breakdown, directCuadre347CurrentContact.type);
  }
}

function onCrmCuadre347ModalYearChange(year) {
  directCuadre347SelectedYear = parseInt(year);
  renderDirectCuadre347View();
}

function closeCrmCuadre347Modal() {
  const modal = document.getElementById('modal-crm-cuadre347');
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => { modal.style.display = 'none'; }, 200);
  }
}

async function copyDirectCuadre347Summary() {
  if (!directCuadre347CurrentContact) return;
  const breakdown = calculateM347Breakdown(directCuadre347CurrentDocs, directCuadre347SelectedYear);
  await copyM347Summary(directCuadre347CurrentContact.name, breakdown, directCuadre347CurrentContact.type);
}

function shareDirectCuadre347WhatsApp() {
  if (!directCuadre347CurrentContact) return;
  const breakdown = calculateM347Breakdown(directCuadre347CurrentDocs, directCuadre347SelectedYear);
  shareM347WhatsApp(directCuadre347CurrentContact.name, directCuadre347CurrentContact.phone, breakdown, directCuadre347CurrentContact.type);
}

async function copyM347Summary(contactName, breakdown, contactType) {
  const text = getM347FormattedText(contactName, breakdown, contactType);
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    
    if (typeof showToast === 'function') {
      showToast('Desglose Modelo 347 copiado al portapapeles');
    } else {
      alert('Desglose Modelo 347 copiado al portapapeles:\n\n' + text);
    }
  } catch (err) {
    console.error('Error copying M347 to clipboard:', err);
    alert('Desglose Modelo 347:\n\n' + text);
  }
}

function shareM347WhatsApp(contactName, phone, breakdown, contactType) {
  const text = getM347FormattedText(contactName, breakdown, contactType);
  let cleanPhone = (phone || '').replace(/[^0-9+]/g, '');
  if (cleanPhone.startsWith('+')) {
    cleanPhone = cleanPhone.substring(1);
  } else if (cleanPhone.length === 9 && (cleanPhone.startsWith('6') || cleanPhone.startsWith('7') || cleanPhone.startsWith('9') || cleanPhone.startsWith('8'))) {
    cleanPhone = '34' + cleanPhone;
  }
  
  const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

window.openCrmCuadre347 = openCrmCuadre347;
window.closeCrmCuadre347Modal = closeCrmCuadre347Modal;
window.onCrmCuadre347ModalYearChange = onCrmCuadre347ModalYearChange;
window.copyDirectCuadre347Summary = copyDirectCuadre347Summary;
window.shareDirectCuadre347WhatsApp = shareDirectCuadre347WhatsApp;
window.onCrmProfile347YearChange = onCrmProfile347YearChange;
window.copyCurrentProfile347Summary = copyCurrentProfile347Summary;
window.shareCurrentProfile347WhatsApp = shareCurrentProfile347WhatsApp;
window.scrollToCrmCuadre347 = scrollToCrmCuadre347;
window.initCrmYearFilter = initCrmYearFilter;
window.toggleCrmChartCollapse = toggleCrmChartCollapse;
window.renderCrmLegend = renderCrmLegend;
window.handleCrmLegendClick = handleCrmLegendClick;
window.handleLegendClick = handleCrmLegendClick;
window.highlightCrmSlice = highlightCrmSlice;
window.unhighlightCrmSlice = unhighlightCrmSlice;
window.renderCrmHemiciclo = renderCrmHemiciclo;

// --- CRM MODELO 347 CONTROL TABLE ---
async function renderCrm347ControlTable() {
  const container = document.getElementById('crm-347-control-table-container');
  if (!container) return;

  const yearSelect = document.getElementById('crm-347-year-select');
  const currentYear = new Date().getFullYear();
  
  if (yearSelect && yearSelect.options.length === 0) {
    const years = [currentYear, currentYear - 1, currentYear - 2];
    years.forEach(y => {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = `Ejercicio ${y}`;
      yearSelect.appendChild(opt);
    });
    yearSelect.value = currentYear;
  }
  
  const selectedYear = yearSelect ? parseInt(yearSelect.value, 10) : currentYear;

  const allDocs = (await getAllFromDB()) || [];
  const allGastos = (await getAllGastosFromDB()) || [];
  const allClientes = (await getAllClientesFromDB()) || [];
  const allProveedores = (await getAllProveedoresFromDB()) || [];

  // 1. Clientes exceeding 3.005,06 €
  const clientTotals = new Map();
  allDocs.filter(d => d.type === 'factura' && !d.isOmitted).forEach(d => {
    const dObj = typeof parseDateToObj === 'function' ? parseDateToObj(d.fecha) : new Date(d.fecha);
    if (dObj && !isNaN(dObj.getTime()) && dObj.getFullYear() === selectedYear) {
      const name = (d.cliente || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (!clientTotals.has(key)) {
        clientTotals.set(key, { name, type: 'cliente', nif: d.dni || '', q1: 0, q2: 0, q3: 0, q4: 0, total: 0 });
      }
      const entry = clientTotals.get(key);
      const amt = parseFloat(d.total) || 0;
      entry.total += amt;
      const q = Math.floor(dObj.getMonth() / 3) + 1;
      if (q === 1) entry.q1 += amt;
      else if (q === 2) entry.q2 += amt;
      else if (q === 3) entry.q3 += amt;
      else if (q === 4) entry.q4 += amt;
    }
  });

  allClientes.forEach(c => {
    if (c && c.nombre) {
      const entry = clientTotals.get(c.nombre.trim().toLowerCase());
      if (entry) {
        if (!entry.nif && c.nif) entry.nif = c.nif;
        entry.id = c.id;
      }
    }
  });

  // 2. Proveedores exceeding 3.005,06 €
  const providerTotals = new Map();
  allGastos.forEach(g => {
    const dObj = typeof parseDateToObj === 'function' ? parseDateToObj(g.fecha) : new Date(g.fecha);
    if (dObj && !isNaN(dObj.getTime()) && dObj.getFullYear() === selectedYear) {
      const name = (g.proveedor || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (!providerTotals.has(key)) {
        providerTotals.set(key, { name, type: 'proveedor', nif: g.nif || g.cif || '', q1: 0, q2: 0, q3: 0, q4: 0, total: 0 });
      }
      const entry = providerTotals.get(key);
      const amt = parseFloat(g.total) || 0;
      entry.total += amt;
      const q = Math.floor(dObj.getMonth() / 3) + 1;
      if (q === 1) entry.q1 += amt;
      else if (q === 2) entry.q2 += amt;
      else if (q === 3) entry.q3 += amt;
      else if (q === 4) entry.q4 += amt;
    }
  });

  allProveedores.forEach(p => {
    if (p && p.nombre) {
      const entry = providerTotals.get(p.nombre.trim().toLowerCase());
      if (entry) {
        if (!entry.nif && p.nif) entry.nif = p.nif;
        entry.id = p.id;
      }
    }
  });

  const list347 = [
    ...Array.from(clientTotals.values()).filter(e => e.total > 3005.06),
    ...Array.from(providerTotals.values()).filter(e => e.total > 3005.06)
  ].sort((a, b) => b.total - a.total);

  if (list347.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:24px 16px; color:var(--text-dim);">
        <div style="margin-bottom:8px;"><svg class="ag-icon ag-icon-xl ag-icon-success"><use href="#ag-icon-check"/></svg></div>
        <strong style="color:var(--text-main);">Sin operaciones superiores a 3.005,06 € en ${selectedYear}</strong>
        <p style="font-size:12px; margin-top:4px;">No hay ningún cliente ni proveedor que supere el umbral del Modelo 347 en el ejercicio seleccionado.</p>
      </div>
    `;
    return;
  }

  let html = `
    <table class="data-table" style="width:100%; font-size:12px; border-collapse:collapse; min-width:650px;">
      <thead>
        <tr style="border-bottom:1px solid var(--border-color); text-align:left; color:var(--text-dim);">
          <th style="padding:8px 6px;">Tercero / NIF</th>
          <th style="padding:8px 6px;">Tipo</th>
          <th style="padding:8px 6px; text-align:right;">1T</th>
          <th style="padding:8px 6px; text-align:right;">2T</th>
          <th style="padding:8px 6px; text-align:right;">3T</th>
          <th style="padding:8px 6px; text-align:right;">4T</th>
          <th style="padding:8px 6px; text-align:right; font-weight:800;">Total ${selectedYear}</th>
          <th style="padding:8px 6px; text-align:center;">Acciones</th>
        </tr>
      </thead>
      <tbody>
  `;

  list347.forEach(item => {
    const isCli = item.type === 'cliente';
    const safeName = esc(item.name).replace(/'/g, "\\'");
    const safeId = item.id || 'null';
    html += `
      <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
        <td style="padding:10px 6px;">
          <strong style="color:var(--text-main); font-size:13px;">${esc(item.name)}</strong>
          <div style="font-size:11px; color:var(--text-dim);">${esc(item.nif || 'Sin NIF')}</div>
        </td>
        <td style="padding:10px 6px;">
          <span class="badge" style="background:${isCli ? 'rgba(54,122,161,0.15)' : 'rgba(179,136,255,0.15)'}; color:${isCli ? 'var(--primary)' : '#B388FF'}; font-weight:700; font-size:10px;">
            ${isCli ? 'CLIENTE' : 'PROVEEDOR'}
          </span>
        </td>
        <td style="padding:10px 6px; text-align:right; font-family:monospace;">${eur(item.q1)} €</td>
        <td style="padding:10px 6px; text-align:right; font-family:monospace;">${eur(item.q2)} €</td>
        <td style="padding:10px 6px; text-align:right; font-family:monospace;">${eur(item.q3)} €</td>
        <td style="padding:10px 6px; text-align:right; font-family:monospace;">${eur(item.q4)} €</td>
        <td style="padding:10px 6px; text-align:right; font-weight:800; color:#ff9800; font-family:monospace; font-size:13px;">${eur(item.total)} €</td>
        <td style="padding:10px 6px; text-align:center;">
          <div style="display:inline-flex; gap:6px;">
            <button class="h-btn" onclick="openCrmCuadre347('${safeName}', '${item.type}', ${safeId}, ${selectedYear})" title="Abrir modal de cuadre Modelo 347" style="padding:4px 8px; font-size:11px; display:inline-flex; align-items:center; gap:4px;">
              <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-scale"/></svg> Cuadre
            </button>
            <button class="h-btn" onclick="copyDirectCuadre347Summary('${safeName}', '${item.type}', ${selectedYear})" title="Copiar resumen para WhatsApp o Email" style="padding:4px 8px; font-size:11px; display:inline-flex; align-items:center; gap:4px;">
              <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-clipboard"/></svg> Copiar
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  container.innerHTML = html;
}

async function renderCrmAnaliticaTab() {
  await renderCrmHemiciclo();
  await renderCrm347ControlTable();
}

window.openCrmProfile = openCrmProfile;
window.openCrmProfileById = openCrmProfileById;
window.openCrmProfileByName = openCrmProfileByName;
window.openCrmCuadre347ById = openCrmCuadre347ById;
window.editCliente = editCliente;
window.editProveedor = editProveedor;
window.saveCliente = saveCliente;
window.saveProveedor = saveProveedor;
window.deleteCliente = deleteCliente;
window.deleteProveedor = deleteProveedor;
window.openClienteForm = openClienteForm;
window.openProveedorForm = openProveedorForm;
window.closeClienteForm = closeClienteForm;
window.closeProveedorForm = closeProveedorForm;
window.setCrmViewMode = setCrmViewMode;
window.renderCrm = renderCrm;
window.renderCrm347ControlTable = renderCrm347ControlTable;
window.openM347FromCrm = function () {
  const openFn = () => {
    setTimeout(() => {
      if (typeof openTaxModelPane === 'function') openTaxModelPane('m347', 'calc');
    }, 90);
  };
  if (typeof switchV2Hub === 'function' && document.getElementById('hub-fiscal')) {
    Promise.resolve(switchV2Hub('hub-fiscal', 'fiscal-modelos')).then(openFn);
  } else if (typeof goToContabilidad === 'function') {
    Promise.resolve(goToContabilidad()).then(openFn);
  } else {
    openFn();
  }
};
window.renderCrmAnaliticaTab = renderCrmAnaliticaTab;
window.switchCrmAnaliticaTarget = switchCrmAnaliticaTarget;
window.goToFacturaDirectWithClient = goToFacturaDirectWithClient;
window.goToPresupuestoDirectWithClient = goToPresupuestoDirectWithClient;
window.goToGastoDirectWithProvider = goToGastoDirectWithProvider;
window.crearDocDesdeCliente = crearDocDesdeCliente;
window.crearGastoDesdeProveedor = crearGastoDesdeProveedor;
window.toggleCrmProfileFullscreen = toggleCrmProfileFullscreen;
window.switchCrmProfileTab = switchCrmProfileTab;
window.setCrmProfDocsStatusFilter = setCrmProfDocsStatusFilter;
window.renderCrmProfileDocsTab = renderCrmProfileDocsTab;
window.renderCrmProfilePresTab = renderCrmProfilePresTab;
window.exportCrmStatementPDF = exportCrmStatementPDF;
window.exportCrmProfileDocsExcel = exportCrmProfileDocsExcel;
window.closeCrmProfileModal = closeCrmProfileModal;

// --- MODAL EMERGENTE DE EDICIÓN RÁPIDA DE GASTOS IN SITU ---
async function openCrmEditGastoModal(gastoId) {
  const modal = document.getElementById('modal-crm-edit-gasto');
  if (!modal) return;
  const allGastos = (await getAllGastosFromDB()) || [];
  const g = allGastos.find(item => item.id === gastoId || String(item.id) === String(gastoId) || item.id === Number(gastoId));
  if (!g) {
    alert('No se encontró el gasto especificado.');
    return;
  }
  
  const idInput = document.getElementById('crm-edit-gasto-id');
  if (idInput) idInput.value = g.id;

  const concInput = document.getElementById('crm-edit-gasto-concepto');
  if (concInput) concInput.value = g.concepto || '';

  const fechaInput = document.getElementById('crm-edit-gasto-fecha');
  if (fechaInput) fechaInput.value = g.fecha || '';

  const catInput = document.getElementById('crm-edit-gasto-categoria');
  if (catInput) {
    catInput.value = g.categoria || 'compras';
    if (g.categoria && catInput.value !== g.categoria) {
      const opt = document.createElement('option');
      opt.value = g.categoria;
      opt.textContent = g.categoria;
      catInput.appendChild(opt);
      catInput.value = g.categoria;
    }
  }

  const baseInput = document.getElementById('crm-edit-gasto-base');
  if (baseInput) {
    const baseVal = typeof g.base === 'number' ? g.base : (typeof g.bruto === 'number' ? g.bruto : (g.subtotal !== undefined ? g.subtotal : (parseFloat(g.total) || 0) - (parseFloat(g.ivaAmt) || 0)));
    baseInput.value = Number(baseVal).toFixed(2);
  }

  const ivaInput = document.getElementById('crm-edit-gasto-iva');
  if (ivaInput) {
    const rate = g.ivaRate !== undefined ? g.ivaRate : (g.iva !== undefined ? g.iva : 21);
    ivaInput.value = String(rate);
  }

  const irpfInput = document.getElementById('crm-edit-gasto-irpf');
  if (irpfInput) {
    const irpf = g.irpfRate !== undefined ? g.irpfRate : (g.irpf !== undefined ? g.irpf : 0);
    irpfInput.value = String(irpf);
  }

  const statusInput = document.getElementById('crm-edit-gasto-status');
  if (statusInput) {
    statusInput.value = g.status || 'pagado';
  }

  modal.style.display = 'flex';
  modal.classList.add('active');
}

function closeCrmEditGastoModal() {
  const modal = document.getElementById('modal-crm-edit-gasto');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

async function saveCrmEditGasto() {
  const idInput = document.getElementById('crm-edit-gasto-id');
  if (!idInput || !idInput.value) return;
  const gastoId = isNaN(idInput.value) ? idInput.value : Number(idInput.value);

  const allGastos = (await getAllGastosFromDB()) || [];
  const g = allGastos.find(item => item.id === gastoId || String(item.id) === String(gastoId) || item.id === Number(gastoId));
  if (!g) {
    alert('No se pudo encontrar el gasto para actualizar.');
    return;
  }

  const concepto = (document.getElementById('crm-edit-gasto-concepto')?.value || '').trim();
  const fecha = document.getElementById('crm-edit-gasto-fecha')?.value || '';
  const categoria = document.getElementById('crm-edit-gasto-categoria')?.value || 'compras';
  const baseVal = Math.round((parseFloat(document.getElementById('crm-edit-gasto-base')?.value || 0) + Number.EPSILON) * 100) / 100;
  const ivaRate = parseFloat(document.getElementById('crm-edit-gasto-iva')?.value || 0);
  const irpfRate = parseFloat(document.getElementById('crm-edit-gasto-irpf')?.value || 0);
  const status = document.getElementById('crm-edit-gasto-status')?.value || 'pagado';

  if (!concepto || !fecha || isNaN(baseVal) || baseVal < 0) {
    alert('Por favor, completa los campos requeridos correctamente.');
    return;
  }

  const ivaAmt = Math.round((baseVal * (ivaRate / 100) + Number.EPSILON) * 100) / 100;
  const irpfAmt = Math.round((baseVal * (irpfRate / 100) + Number.EPSILON) * 100) / 100;
  const totalVal = Math.round((baseVal + ivaAmt - irpfAmt + Number.EPSILON) * 100) / 100;

  g.concepto = concepto;
  g.fecha = fecha;
  g.categoria = categoria;
  g.base = baseVal;
  g.ivaRate = ivaRate;
  g.ivaAmt = ivaAmt;
  g.irpfRate = irpfRate;
  g.irpfAmt = irpfAmt;
  g.total = totalVal;
  g.status = status;
  if (!g.timestamp) {
    g.timestamp = new Date(fecha).getTime() || Date.now();
  }

  await saveGastoToDB(g);
  closeCrmEditGastoModal();

  if (typeof showToast === 'function') {
    showToast('Gasto actualizado correctamente');
  }

  if (currentProfileContact) {
    const savedTab = currentCrmProfileTab;
    await renderCrmProfileData(currentProfileContact, currentProfileContactType);
    if (savedTab) {
      switchCrmProfileTab(savedTab);
    }
  }

  if (typeof updateDashboard === 'function') {
    updateDashboard();
  }
  const viewGastos = document.getElementById('view-gastos');
  if (typeof renderGastosList === 'function' && viewGastos && viewGastos.classList.contains('active')) {
    await renderGastosList();
  }
}

window.openCrmEditGastoModal = openCrmEditGastoModal;
window.closeCrmEditGastoModal = closeCrmEditGastoModal;
window.saveCrmEditGasto = saveCrmEditGasto;

