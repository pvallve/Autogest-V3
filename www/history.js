function getDaysSinceInvoice(dateStr) {
  if (!dateStr) return 0;
  let d = null;
  if (typeof parseDateToObj === 'function') {
    d = parseDateToObj(dateStr);
  }
  if (!d) {
    const cleanStr = String(dateStr).trim();
    if (cleanStr.includes('-')) {
      const parts = cleanStr.split('-').map(p => p.trim());
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        } else {
          d = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
        }
      }
    } else if (cleanStr.includes('/')) {
      const parts = cleanStr.split('/').map(p => p.trim());
      if (parts.length === 3) {
        if (parts[2].length === 4) {
          d = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
        } else if (parts[0].length === 4) {
          d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        }
      }
    }
  }
  if (!d || isNaN(d.getTime())) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  const diffMs = today.getTime() - d.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

function isInvoiceOverdue(doc) {
  if (!doc || doc.type !== 'factura' || doc.status !== 'pendiente') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (doc.vencimiento) {
    const vDate = (typeof parseDateToObj === 'function' ? parseDateToObj(doc.vencimiento) : null) 
      || new Date(doc.vencimiento + (String(doc.vencimiento).includes('T') ? '' : 'T00:00:00'));
    if (vDate && !isNaN(vDate.getTime())) {
      vDate.setHours(0, 0, 0, 0);
      return vDate.getTime() < today.getTime();
    }
  }
  const days = typeof getDaysSinceInvoice === 'function' ? getDaysSinceInvoice(doc.fecha) : 0;
  return days > 30;
}

function getDocDateObj(doc) {
  if (!doc) return null;
  if (doc.fecha) {
    if (typeof parseDateToObj === 'function') {
      const d = parseDateToObj(doc.fecha);
      if (d && !isNaN(d.getTime())) return d;
    }
    const cleanStr = String(doc.fecha).trim();
    if (cleanStr.includes('-')) {
      const parts = cleanStr.split('-').map(p => p.trim());
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
          if (!isNaN(d.getTime())) return d;
        } else {
          const d = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
          if (!isNaN(d.getTime())) return d;
        }
      }
    } else if (cleanStr.includes('/')) {
      const parts = cleanStr.split('/').map(p => p.trim());
      if (parts.length === 3) {
        if (parts[2].length === 4) {
          const d = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
          if (!isNaN(d.getTime())) return d;
        } else if (parts[0].length === 4) {
          const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
          if (!isNaN(d.getTime())) return d;
        }
      }
    }
  }
  if (doc.timestamp) {
    const d = new Date(doc.timestamp);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
}

function initVentasYearFilter(docs) {
  const filterYearEl = document.getElementById('filter-history-year');
  if (!filterYearEl) return;
  if (!filterYearEl.options || filterYearEl.options.length === 0) {
    const currentYear = new Date().getFullYear();
    const yearsSet = new Set([currentYear, currentYear - 1, currentYear - 2]);
    (docs || []).forEach(doc => {
      const d = getDocDateObj(doc);
      if (d) yearsSet.add(d.getFullYear());
    });
    const sortedYears = Array.from(yearsSet).sort((a, b) => b - a);

    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = 'Todos los años';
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

// --- History Logic ---
let currentHistoryView = localStorage.getItem('autogest_history_view_mode') || 'medium';

function setHistoryView(mode) {
  currentHistoryView = mode;
  localStorage.setItem('autogest_history_view_mode', mode);
  
  document.querySelectorAll('.view-toggles .view-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.getElementById(`btn-view-${mode}`);
  if (activeBtn) activeBtn.classList.add('active');
  
  const container = document.getElementById('historial-list');
  if (container) {
    container.classList.remove('view-large', 'view-medium', 'view-small');
    container.classList.add(`view-${mode}`);
  }
}
async function renderHistorial() {
  const searchInput = document.getElementById('search-history');
  const q = searchInput ? searchInput.value.toLowerCase() : '';
  const filterSelect = document.getElementById('filter-history');
  const f = filterSelect ? filterSelect.value : 'all';
  let docs = await getAllFromDB();
  docs.forEach(d => {
    if (!d.type && d.tipo) d.type = d.tipo;
    if (!d.type) d.type = 'factura';
    if (!d.num && d.numero) d.num = d.numero;
    if (!d.status && d.estado) d.status = d.estado === 'emitida' ? 'pendiente' : d.estado;
    if (!d.concepto && Array.isArray(d.lineas) && d.lineas[0] && d.lineas[0].descripcion) d.concepto = d.lineas[0].descripcion;
    if (!d.timestamp) d.timestamp = d.fecha ? (new Date(d.fecha).getTime() || 0) : 0;
  });
  docs.sort((a,b) => b.timestamp - a.timestamp);

  // Initialize year filter if not populated
  initVentasYearFilter(docs);

  const filterYearEl = document.getElementById('filter-history-year');
  const selYear = filterYearEl ? filterYearEl.value : 'all';
  const filterQuarterEl = document.getElementById('filter-history-quarter');
  const selQuarter = filterQuarterEl ? filterQuarterEl.value : 'all';

  if (typeof updateToolbarFilterBadges === 'function') {
    updateToolbarFilterBadges('history');
  }

  // Period filtering (Year and Quarter)
  let periodFilteredDocs = docs.filter(doc => {
    const d = getDocDateObj(doc);
    if (!d) return true;

    if (selYear !== 'all') {
      if (d.getFullYear() !== parseInt(selYear, 10)) return false;
    }

    if (selQuarter !== 'all') {
      const qNum = Math.floor(d.getMonth() / 3) + 1;
      if (qNum !== parseInt(selQuarter, 10)) return false;
    }

    return true;
  });

  // Update graphic summary on top of the section with period-filtered docs
  if (typeof updateVentasSummary === 'function') {
    updateVentasSummary(periodFilteredDocs);
  }

  const container = document.getElementById('historial-list');
  if (!container) return;
  container.innerHTML = '';

  // Reset thread nesting flags on periodFilteredDocs
  periodFilteredDocs.forEach(d => {
    delete d.isNestedRectificativa;
    delete d.rectificativas;
    delete d.saldoNeto;
    delete d.isAnulada;
  });

  // Identify rectificativas and associate them to their parent invoice
  const allRectificativas = periodFilteredDocs.filter(d => {
    if (d.type !== 'factura') return false;
    const num = (d.num || '').trim().toUpperCase();
    return d.isRectificativa || num.startsWith('R-') || num.startsWith('RECT-') || num.startsWith('FR-') || num.startsWith('R_') || (d.rectifiedInvoice && d.rectifiedInvoice.trim() !== '') || (parseFloat(d.total) < 0);
  });

  allRectificativas.forEach(r => {
    const targetNum = (r.rectifiedInvoice || '').trim().toLowerCase();
    const parent = periodFilteredDocs.find(p => {
      if (p.type !== 'factura' || p.id === r.id) return false;
      const pNum = (p.num || '').trim().toLowerCase();
      if (targetNum && pNum === targetNum) return true;
      if (p.rectificativaNum && p.rectificativaNum.trim().toLowerCase() === (r.num || '').trim().toLowerCase()) return true;
      if (r.concepto && pNum && r.concepto.toLowerCase().includes(pNum)) return true;
      return false;
    });

    if (parent) {
      parent.rectificativas = parent.rectificativas || [];
      if (!parent.rectificativas.some(item => item.id === r.id)) {
        parent.rectificativas.push(r);
      }
      r.isNestedRectificativa = true;
    }
  });

  // Compute saldoNeto and isAnulada for parent invoices
  periodFilteredDocs.forEach(p => {
    if (p.rectificativas && p.rectificativas.length > 0) {
      const rectTotal = p.rectificativas.reduce((sum, r) => sum + (parseFloat(r.total) || 0), 0);
      const saldoNeto = Math.round(((parseFloat(p.total) || 0) + rectTotal + Number.EPSILON) * 100) / 100;
      p.saldoNeto = saldoNeto;
      if (Math.abs(saldoNeto) < 0.01) {
        p.isAnulada = true;
      }
    }
  });

  let filteredDocs = periodFilteredDocs.filter(doc => {
    if (doc.isNestedRectificativa) return false;
    if (f !== 'archivados' && doc.status === 'archivado') return false;
    if (f === 'archivados' && doc.status !== 'archivado') return false;
    if (f === 'omitidas') return doc.type === 'factura' && doc.isOmitted;
    if (f !== 'all' && f !== 'omitidas' && doc.isOmitted) return false;
    if (f === 'presupuestos' && doc.type !== 'presupuesto') return false;
    if (f === 'albaranes' && doc.type !== 'albaran') return false;
    if (f === 'facturas' && doc.type !== 'factura') return false;
    if (f === 'pendientes' && doc.status !== 'pendiente') return false;
    if (f === 'cobradas' && (doc.type !== 'factura' || doc.status !== 'cobrada')) return false;
    if (f === 'vencidas' && !isInvoiceOverdue(doc)) return false;
    const searchStr = `${doc.cliente} ${doc.num} ${doc.concepto}`.toLowerCase();
    const rectMatch = (doc.rectificativas || []).some(r => `${r.num} ${r.concepto}`.toLowerCase().includes(q));
    if (q && !searchStr.includes(q) && !rectMatch) return false;
    return true;
  });

  let groups = {};
  filteredDocs.forEach(doc => {
    const key = `${(doc.cliente||'').trim()}_${(doc.concepto||'').trim()}`.toLowerCase();
    if (!groups[key]) groups[key] = [];
    groups[key].push(doc);
  });

  let finalGroups = [];
  for (let key in groups) {
    let groupDocs = groups[key];
    groupDocs.sort((a, b) => b.timestamp - a.timestamp);
    
    let facturas = groupDocs.filter(d => d.type === 'factura');
    let presupuestos = groupDocs.filter(d => d.type === 'presupuesto');
    
    facturas.forEach(fac => {
      if (fac.isAnticipo) return;
      let matchingPres = presupuestos.find(p => !p.isNested && (
        (fac.sourcePresupuestoId && p.id === fac.sourcePresupuestoId) ||
        (!fac.sourcePresupuestoId && !(p.anticipos && p.anticipos.length > 0) && p.total === fac.total)
      ));
      if (matchingPres) {
        fac.nestedPresupuesto = matchingPres;
        matchingPres.isNested = true;
      }
    });
    
    groupDocs = groupDocs.filter(d => !d.isNested);
    if (groupDocs.length > 0) finalGroups.push(groupDocs);
  }

  const sortOpt = document.getElementById('sort-history') ? document.getElementById('sort-history').value : 'date-desc';
  finalGroups.sort((a, b) => {
    let docA = a[0];
    let docB = b[0];
    if (sortOpt === 'date-desc') return docB.timestamp - docA.timestamp;
    if (sortOpt === 'date-asc') return docA.timestamp - docB.timestamp;
    if (sortOpt === 'amount-desc') return docB.total - docA.total;
    if (sortOpt === 'amount-asc') return docA.total - docB.total;
    if (sortOpt === 'expiry-asc') {
      let getExp = (d) => {
        if (d.type === 'factura' && d.status === 'pendiente' && d.vencimiento) {
          const vDate = (typeof parseDateToObj === 'function' ? parseDateToObj(d.vencimiento) : null) || new Date(d.vencimiento + (String(d.vencimiento).includes('T') ? '' : 'T00:00:00'));
          return vDate && !isNaN(vDate.getTime()) ? vDate.getTime() : Infinity;
        }
        return Infinity;
      };
      return getExp(docA) - getExp(docB);
    }
    return docB.timestamp - docA.timestamp;
  });
  
  let renderDocs = [];
  finalGroups.forEach(g => renderDocs.push(...g));

  if (!window.selectedAlbaranIds) window.selectedAlbaranIds = new Set();

  if (renderDocs.some(d => d.type === 'albaran' && d.status !== 'facturado')) {
    const tipText = (typeof t === 'function' && t('albaran_batch_tip') !== 'albaran_batch_tip')
      ? t('albaran_batch_tip')
      : '💡 Consejo: Marca la casilla de varios albaranes del mismo cliente para agruparlos en una única factura mensual.';
    const tipBanner = document.createElement('div');
    tipBanner.className = 'albaran-batch-tip-banner';
    tipBanner.style.cssText = 'display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; margin-bottom:10px; border-radius:10px; background:rgba(13, 148, 136, 0.1); border:1px solid rgba(13, 148, 136, 0.3); font-size:12px; color:var(--text-main); line-height:1.4;';
    tipBanner.innerHTML = `<span>${esc(tipText)}</span><a class="help-trigger" onclick="showHelp('guia-albaranes-firma-agrupacion'); event.stopPropagation();" style="flex-shrink:0;" title="Ver tutorial paso a paso">?</a>`;
    container.appendChild(tipBanner);
  }

  renderDocs.forEach(doc => {
    let badge = '';
    const daysElapsed = getDaysSinceInvoice(doc.fecha);
    const isEligibleArt80 = !doc.isOmitted && doc.type === 'factura' && doc.status === 'pendiente' && !doc.isRectificativa && !(doc.num || '').startsWith('R-') && (doc.ivaAmt > 0) && daysElapsed >= 180 && !doc.rectificadaPorMorosidad;

    if (doc.type === 'albaran') {
      if (doc.status === 'facturado') {
        badge = `<span class="badge" style="background:rgba(16, 185, 129, 0.18); color:#059669; border:1px solid rgba(5, 150, 105, 0.35); font-weight:700;">🧾 Facturado${doc.invoicedInNum ? ` (${esc(doc.invoicedInNum)})` : ''}</span>`;
      } else {
        badge = `<span class="badge" style="background:rgba(13, 148, 136, 0.16); color:#0d9488; border:1px solid rgba(13, 148, 136, 0.35); font-weight:700;">📋 Pte. Facturar</span>`;
      }
      if (doc.signatureData) {
        badge += `<span class="badge" style="background:rgba(59, 130, 246, 0.14); color:#2563eb; border:1px solid rgba(59, 130, 246, 0.3); font-weight:700; margin-left:6px;">✍️ Firmado</span>`;
      }
    }
    else if (doc.isSifDraft) {
      badge = `<span class="badge" style="background:rgba(245, 158, 11, 0.18); color:#d97706; border:1px solid rgba(245, 158, 11, 0.4); font-weight:800;">⚠️ Borrador Conflicto SIF</span>`;
    }
    else if (doc.isOmitted) {
      badge = `<span class="badge" style="background:rgba(107, 114, 128, 0.2); color:#9ca3af; border:1px solid rgba(156, 163, 175, 0.4); font-weight:700; display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-eye-off"/></svg> Omitida (Sin efecto contable)</span>`;
    }
    else if (doc.isAnulada) {
      badge = `<span class="badge badge-anulada"><svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-x"/></svg> ANULADA</span>`;
    }
    else if (doc.rectificativas && doc.rectificativas.length > 0) {
      badge = `<span class="badge badge-rectificada"><svg class="ag-icon ag-icon-xs ag-icon-warning"><use href="#ag-icon-alert"/></svg> RECTIFICADA</span>`;
    }
    else if (doc.status === 'pendiente') {
      let warningTag = '';
      if (doc.type === 'factura') {
        if (doc.rectificadaPorMorosidad) {
          warningTag = `<span class="badge" style="background:rgba(16, 185, 129, 0.15); color:#059669; border:1px solid rgba(5, 150, 105, 0.3); font-weight:700; margin-left:8px; display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-check"/></svg> IVA Recuperado (${esc(doc.rectificativaNum || 'Art. 80')})</span>`;
        } else if (isEligibleArt80) {
          warningTag = `<span class="badge" style="background:rgba(239, 68, 68, 0.15); color:#dc2626; border:1px solid rgba(220, 38, 38, 0.3); font-weight:700; margin-left:8px; display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-alert"/></svg> Impago +6 meses (${daysElapsed} d.)</span>`;
        } else if (doc.vencimiento) {
          const today = new Date();
          today.setHours(0,0,0,0);
          const vDate = (typeof parseDateToObj === 'function' ? parseDateToObj(doc.vencimiento) : null) || new Date(doc.vencimiento + (String(doc.vencimiento).includes('T') ? '' : 'T00:00:00'));
          if (vDate && !isNaN(vDate.getTime())) {
            vDate.setHours(0,0,0,0);
            const diffDays = Math.ceil((vDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            if (diffDays < 0) {
              warningTag = `<span style="color:var(--danger); font-size:12px; font-weight:bold; margin-left:8px; display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-alert"/></svg> Expirada hace ${Math.abs(diffDays)} días</span>`;
            } else if (diffDays === 0) {
              warningTag = `<span style="color:var(--danger); font-size:12px; font-weight:bold; margin-left:8px; display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-alert"/></svg> ¡Vence hoy!</span>`;
            } else if (diffDays <= 5) {
              warningTag = `<span style="color:#d97706; font-size:12px; font-weight:bold; margin-left:8px; display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs ag-icon-warning"><use href="#ag-icon-alert"/></svg> Vence en ${diffDays} días</span>`;
            }
          }
        }
      }
      badge = `<span class="badge b-pend">Pendiente</span>${warningTag}`;
    }
    else if (doc.status === 'aceptado') badge = '<span class="badge b-acep">Aceptado</span>';
    else if (doc.status === 'facturado') badge = `<span class="badge b-cobrada">🧾 Facturado${doc.invoicedInNum ? ` (${esc(doc.invoicedInNum)})` : ''}</span>`;
    else if (doc.status === 'rechazado') badge = '<span class="badge b-rech">Rechazado</span>';
    else if (doc.status === 'cobrada') badge = '<span class="badge b-cobrada">Cobrada</span>';
    else if (doc.status === 'archivado') badge = '<span class="badge" style="background:#e0e0e0; color:#555;">Archivado</span>';

    if (doc.type === 'factura' && doc.isAnticipo && !doc.isAnulada && !doc.isOmitted) {
      const refNum = doc.sourcePresupuestoNum ? ` (${esc(doc.sourcePresupuestoNum)})` : '';
      badge += `<span class="badge" style="background:rgba(16, 185, 129, 0.14); color:#047857; border:1px solid rgba(5, 150, 105, 0.35); font-weight:800; margin-left:6px;">💰 Anticipo${refNum}</span>`;
    }

    const typeClass = doc.type === 'presupuesto' ? 'h-type-pres' : (doc.type === 'albaran' ? 'h-type-pres' : 'h-type-fact');
    const typeStyle = doc.type === 'albaran' ? 'background:rgba(13,148,136,0.16); color:#0d9488; border:1px solid rgba(13,148,136,0.35);' : '';

    let actionsHTML = '';
    if (doc.type === 'presupuesto' || doc.type === 'albaran') {
      actionsHTML += `<button class="h-btn" onclick="goToEditor('${doc.type}', ${doc.id})" style="display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg> Editar</button>`;
    }
    actionsHTML += `<button class="h-btn btn-pdf-direct-${doc.id}" onclick="exportPDFDirectly(${doc.id})" style="background:rgba(245, 194, 0, 0.15); color:var(--primary); font-weight:700; display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-spreadsheet"/></svg> PDF</button>`;
    actionsHTML += `<button class="h-btn btn-preview-direct-${doc.id}" onclick="previewPDFDirectly(${doc.id})" style="display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-eye"/></svg> Ver</button>`;
    if (doc.type === 'presupuesto' || doc.type === 'albaran') {
      actionsHTML += `<button class="h-btn danger" onclick="deleteRecord(${doc.id})" style="display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-trash"/></svg> Borrar</button>`;
    }
    actionsHTML += `<button class="h-btn" onclick="const e = document.getElementById('info-${doc.id}'); e.style.display = e.style.display === 'none' ? 'block' : 'none'" style="display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-search"/></svg> Info</button>`;

    // Selector Desplegable de Estados con Confirmación Previa
    if (typeof renderStatusSelectorHTML === 'function') {
      const statusSelector = renderStatusSelectorHTML(doc);
      if (statusSelector) actionsHTML += statusSelector;
    }

    let presAntSummary = null;
    if (doc.type === 'presupuesto') {
      presAntSummary = typeof getPresupuestoAnticiposSummary === 'function' ? getPresupuestoAnticiposSummary(doc, docs) : null;
      if (doc.status === 'aceptado') {
        if (!presAntSummary || presAntSummary.pendienteLiquidar > 0.01) {
          actionsHTML += `<button class="h-btn" onclick="openRegistrarAnticipoModal(${doc.id})" style="width:100%;margin-top:8px; background:rgba(16, 185, 129, 0.14); color:#047857; border:1px solid rgba(5, 150, 105, 0.35); font-weight:700; display:inline-flex; align-items:center; justify-content:center; gap:6px;">💰 Registrar Adelanto / Anticipo</button>`;
        }
        actionsHTML += `<button class="h-btn primary" onclick="convertirAFactura(${doc.id})" style="width:100%;margin-top:8px; display:inline-flex; align-items:center; justify-content:center; gap:6px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-receipt"/></svg> Convertir a Factura</button>`;
      }
    } else if (doc.type === 'albaran') {
      if (doc.status !== 'facturado') {
        actionsHTML += `<button class="h-btn primary" onclick="facturarAlbaranesSeleccionados([${doc.id}])" style="width:100%; margin-top:8px; background:#0d9488; color:#fff; display:inline-flex; align-items:center; justify-content:center; gap:6px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-receipt"/></svg> Facturar Albarán</button>`;
      }
    } else if (doc.isSifDraft) {
      actionsHTML += `<button class="h-btn primary" onclick="if(typeof openSifSplitDiffModal==='function') openSifSplitDiffModal();" style="width:100%; margin-top:8px; background:#d97706; color:#fff; font-weight:800; display:inline-flex; align-items:center; justify-content:center; gap:6px;">🔗 Consolidar en Cadena Veri*Factu</button>`;
      actionsHTML += `<button class="h-btn danger" onclick="if(typeof discardSifDraftInvoice==='function') discardSifDraftInvoice(${doc.id});" style="width:100%; margin-top:6px; display:inline-flex; align-items:center; justify-content:center; gap:6px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-trash"/></svg> Descartar Borrador</button>`;
    } else {
      if (!doc.isOmitted) {
        // Rectificar button (Art. 15 RD 1619/2012) - Only if not already totally annulled
        if (!doc.isAnulada) {
          const rectBtnLabel = (typeof t === 'function' && t('btn_rectify_invoice_short') !== 'btn_rectify_invoice_short')
            ? t('btn_rectify_invoice_short')
            : 'Anular / Corregir (R)';
          actionsHTML += `<button class="h-btn danger" onclick="rectifyInvoice(${doc.id})" style="margin-left:4px; display:inline-flex; align-items:center; gap:4px;" title="Emitir factura rectificativa (Art. 15 RD 1619/2012)"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-scale"/></svg> ${esc(rectBtnLabel)}</button>`;
        }
      } else {
        // Botón Restaurar / Incluir en Contabilidad (solo para facturas omitidas en versiones anteriores)
        actionsHTML += `<button class="h-btn" onclick="toggleOmitInvoice(${doc.id})" style="margin-left:4px; display:inline-flex; align-items:center; gap:4px; background:rgba(16,185,129,0.15); color:#10b981; font-weight:700; border:1px solid rgba(16,185,129,0.3);" title="Restaurar e incluir nuevamente en la contabilidad y modelos fiscales"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-eye"/></svg> Incluir</button>`;
      }
    }

    if (isEligibleArt80 && !doc.isAnulada) {
      actionsHTML += `<button class="h-btn" onclick="openArt80RecoveryAssistant(${doc.id})" style="width:100%; margin-top:8px; background:linear-gradient(135deg, #10b981, #059669); color:#fff; font-weight:800; border:none; box-shadow:0 2px 6px rgba(16,185,129,0.3); display:flex; align-items:center; justify-content:center; gap:6px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-arrow-down-right"/></svg> Recuperar IVA (Art. 80 LIVA)</button>`;
    }
    
    const recurrentBtn = `<button class="h-btn" onclick="duplicarDocumento(${doc.id})" style="width:100%;margin-top:8px; background:rgba(245, 194, 0, 0.15); color:var(--primary); display:inline-flex; align-items:center; justify-content:center; gap:6px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-plus"/></svg> Duplicar a Nueva</button>`;
    actionsHTML += recurrentBtn;

    const infoHtml = `
      <div id="info-${doc.id}" class="info-panel" style="display:none; margin-top:12px; margin-bottom:8px; padding:12px; background:var(--bg-input); border-radius:8px; font-size:0.9em; color:var(--text-secondary); line-height:1.4;">
        <div style="margin-bottom:4px;"><strong>NIF/CIF:</strong> ${esc(doc.dni || '-')}</div>
        <div style="margin-bottom:4px;"><strong>Base Imponible:</strong> ${eur(doc.bruto)} €</div>
        <div style="margin-bottom:4px;"><strong>IVA:</strong> ${eur(doc.ivaAmt)} €</div>
        ${doc.irpfAmt ? `<div style="margin-bottom:4px;"><strong>IRPF:</strong> ${eur(doc.irpfAmt)} €</div>` : ''}
        ${doc.signerName ? `<div style="margin-bottom:4px;"><strong>Firmado por:</strong> ${esc(doc.signerName)} (${esc(doc.signerNif || 'Sin NIF')})</div>` : ''}
        ${doc.isOmitted ? `<div style="margin-top:6px; color:#ef4444; font-size:11px; font-weight:700;">⚠ Factura excluida de la contabilidad y modelos fiscales (${esc(doc.omittedReason || 'Anulación técnica')})</div>` : ''}
      </div>
    `;

    let cardClass = 'h-card';
    if (doc.isOmitted) cardClass += ' is-omitted-doc';
    else if (doc.isAnulada) cardClass += ' is-anulada-doc';
    else if (doc.type === 'factura' && doc.status === 'cobrada') cardClass += ' status-factura-cobrada';
    else if (doc.type === 'presupuesto' && doc.status === 'aceptado') cardClass += ' status-presupuesto-aceptado';
    
    let nestedHtml = '';
    if (doc.nestedPresupuesto) {
       const np = doc.nestedPresupuesto;
       nestedHtml = `
       <button class="h-btn primary btn-nested-pres" onclick="const e = document.getElementById('nested-${np.id}'); e.style.display = e.style.display === 'none' ? 'block' : 'none'" style="margin-top:12px; width:100%; border:1px dashed var(--border-color); background:transparent; display:inline-flex; align-items:center; justify-content:center; gap:6px;">
          <span class="txt-large"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-contract"/></svg> Ver presupuesto de origen (${np.num})</span>
          <span class="txt-small" style="display:none;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-contract"/></svg> Ver presu. (${np.num})</span>
       </button>
       <div id="nested-${np.id}" style="display:none; margin-top:8px; padding:12px; border-top:1px dashed var(--border-color); background: var(--bg-main); border-radius: 8px;">
          <div class="h-header" style="margin-bottom:4px; padding-right:0;">
            <span class="h-type-pres">PRESUPUESTO ${np.num}</span><span class="h-date" style="margin-left:8px;">${np.fecha}</span>
          </div>
          <div class="h-title" style="font-size:13px; margin-bottom:4px;">${esc(np.concepto || 'Sin título')}</div>
          <div class="h-tot" style="font-size:14px;">${eur(np.total)} €</div>
          <button class="h-btn" onclick="exportPDFDirectly(${np.id})" style="margin-top:8px; padding:6px; font-size:11px; width: 100%; display:inline-flex; align-items:center; justify-content:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-spreadsheet"/></svg> PDF del Presupuesto</button>
       </div>`;
    }

    let nestedRectHtml = '';
    if (doc.rectificativas && doc.rectificativas.length > 0) {
      const count = doc.rectificativas.length;
      const totalAbono = doc.rectificativas.reduce((sum, r) => sum + (parseFloat(r.total) || 0), 0);
      const isAutoExpanded = q && (doc.rectificativas || []).some(r => `${r.num} ${r.concepto}`.toLowerCase().includes(q));
      
      nestedRectHtml = `
        <button type="button" class="h-btn btn-nested-rect" onclick="const e = document.getElementById('rect-drawer-${doc.id}'); e.style.display = e.style.display === 'none' ? 'block' : 'none'; this.classList.toggle('expanded');" style="margin-top:10px; width:100%; border:1px dashed var(--border-color); background:rgba(239, 68, 68, 0.03); color:var(--text-main); font-size:11.5px; font-weight:700; padding:7px 10px; border-radius:8px; display:flex; align-items:center; justify-content:space-between; gap:6px; cursor:pointer;">
          <span style="display:inline-flex; align-items:center; gap:6px;">
            <svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-scale"/></svg>
            <span>${count === 1 ? `Factura Rectificativa (${esc(doc.rectificativas[0].num)})` : `${count} Facturas Rectificativas`}</span>
          </span>
          <span style="display:inline-flex; align-items:center; gap:6px;">
            <span style="color:#dc2626; font-weight:800;">${eur(totalAbono)} €</span>
            <span class="chevron" style="font-size:10px; transition:transform 0.2s;">▼</span>
          </span>
        </button>
        <div id="rect-drawer-${doc.id}" class="rect-drawer" style="display:${isAutoExpanded ? 'block' : 'none'}; margin-top:8px; padding:10px 12px; background:var(--bg-main); border:1px solid var(--border-color); border-radius:8px;">
          ${doc.rectificativas.map(r => `
            <div class="rect-item" style="padding-bottom:8px; margin-bottom:8px; border-bottom:1px dashed var(--border-color);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:3px;">
                <span style="font-weight:800; font-size:11.5px; color:#dc2626;">[${esc(r.num)}] RECTIFICATIVA</span>
                <span style="font-size:11px; color:var(--text-dim);">${esc(r.fecha)}</span>
              </div>
              <div style="font-size:12px; color:var(--text-main); margin-bottom:4px;">${esc(r.concepto || 'Abono / Rectificación')}</div>
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:var(--text-dim); margin-bottom:6px;">
                <span>Base: ${eur(r.bruto)} € · IVA: ${eur(r.ivaAmt)} €</span>
                <span style="font-weight:800; color:#dc2626; font-size:12px;">${eur(r.total)} €</span>
              </div>
              ${r.rectMotivo ? `<div style="font-size:10.5px; color:var(--text-dim); font-style:italic; margin-bottom:6px;">Motivo: ${esc(r.rectMotivo)}</div>` : ''}
              <div style="display:flex; gap:6px; justify-content:flex-end;">
                <button type="button" class="h-btn btn-pdf-direct-${r.id}" onclick="exportPDFDirectly(${r.id})" style="padding:3px 8px; font-size:10.5px; background:rgba(245, 194, 0, 0.15); color:var(--primary); font-weight:700; display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-spreadsheet"/></svg> PDF</button>
                <button type="button" class="h-btn btn-preview-direct-${r.id}" onclick="previewPDFDirectly(${r.id})" style="padding:3px 8px; font-size:10.5px; background:var(--bg-card); border:1px solid var(--border-color); color:var(--text-main); font-weight:700; display:inline-flex; align-items:center; gap:4px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-eye"/></svg> Ver</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    let nestedAnticiposHtml = '';
    if (doc.type === 'presupuesto' && presAntSummary && (presAntSummary.cobradoTotal > 0 || (doc.status === 'aceptado' && ((parseFloat(doc.anticipoRate) || 0) > 0 || presAntSummary.anticipos.length > 0)))) {
      const antRowsHtml = presAntSummary.anticipos.map(ant => {
        const modLabel = ant.modalidad === 'factura'
          ? `Factura ${esc(ant.invoiceNum || 'S/N')}`
          : 'Tesorería (sin factura)';
        const pdfMiniBtns = (ant.modalidad === 'factura' && ant.invoiceId)
          ? `<span style="display:inline-flex; gap:4px;"><button type="button" class="h-btn" onclick="exportPDFDirectly(${ant.invoiceId})" style="padding:2px 6px; font-size:10px; background:rgba(245,194,0,0.15); color:var(--primary); font-weight:700;">PDF</button><button type="button" class="h-btn" onclick="previewPDFDirectly(${ant.invoiceId})" style="padding:2px 6px; font-size:10px;">Ver</button></span>`
          : '';
        return `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding-top:5px; margin-top:5px; border-top:1px dashed var(--border-color); font-size:11px; flex-wrap:wrap;">
            <span style="color:var(--text-secondary);">• ${esc(ant.fecha)} · <strong>${modLabel}</strong> (${eur(ant.total)} €)</span>
            ${pdfMiniBtns}
          </div>
        `;
      }).join('');
      nestedAnticiposHtml = `
        <div class="pres-anticipo-tracker" style="margin-top:8px; padding:8px 10px; border-radius:8px; background:rgba(16, 185, 129, 0.08); border:1px solid rgba(16, 185, 129, 0.25); font-size:11.5px; line-height:1.4;">
          <div style="font-weight:700; color:var(--text-main);">
            💰 Adelanto cobrado: <strong style="color:#059669;">${eur(presAntSummary.cobradoTotal)} €</strong> | Pendiente de liquidar: <strong style="color:var(--primary);">${eur(presAntSummary.pendienteLiquidar)} €</strong>
          </div>
          ${antRowsHtml}
        </div>
      `;
    }

    let totalDisplayHtml = '';
    if (doc.isAnulada) {
      totalDisplayHtml = `<div class="h-tot"><span style="text-decoration:line-through; font-size:0.85em; opacity:0.65;">${eur(doc.total)} €</span> <span style="color:#dc2626; font-size:0.9em; margin-left:6px; font-weight:800;">Saldo Neto: 0,00 €</span></div>`;
    } else if (doc.rectificativas && doc.rectificativas.length > 0) {
      totalDisplayHtml = `<div class="h-tot"><span style="text-decoration:line-through; font-size:0.85em; opacity:0.75;">${eur(doc.total)} €</span> <span style="color:#d97706; font-size:0.95em; margin-left:6px; font-weight:800;">Neto: ${eur(doc.saldoNeto)} €</span></div>`;
    } else if (doc.type === 'factura' && (parseFloat(doc.pagadoACuenta || doc.paidAmount) || 0) > 0) {
      const paidVal = parseFloat(doc.pagadoACuenta || doc.paidAmount) || 0;
      const pendVal = Math.max(0, Math.round(((parseFloat(doc.total) || 0) - paidVal + Number.EPSILON) * 100) / 100);
      totalDisplayHtml = `<div class="h-tot">${eur(doc.total)} € <span style="display:block; font-size:0.72em; color:#059669; font-weight:700;">A cuenta: -${eur(paidVal)} € · Pendiente: ${eur(pendVal)} €</span></div>`;
    } else {
      totalDisplayHtml = `<div class="h-tot">${eur(doc.total)} €</div>`;
    }

    const card = document.createElement('div');
    card.className = cardClass;
    card.onclick = function(e) {
      if (e.target.closest('button') || e.target.closest('input')) return;
      document.querySelectorAll('.h-card').forEach(c => c.classList.remove('highlighted'));
      card.classList.add('highlighted');
    };

    const albaranCheckboxHtml = (doc.type === 'albaran' && doc.status !== 'facturado')
      ? `<input type="checkbox" class="albaran-batch-chk" data-id="${doc.id}" ${window.selectedAlbaranIds.has(doc.id) ? 'checked' : ''} onchange="toggleAlbaranSelection(${doc.id}, this.checked); event.stopPropagation();" title="Seleccionar albarán para facturación agrupada" style="width:17px; height:17px; cursor:pointer; accent-color:#0d9488;" />`
      : '';
    const docAuditBadgeHtml = (typeof renderEntityAuditBadgeHTML === 'function')
      ? renderEntityAuditBadgeHTML(doc, 'documentos', doc.id)
      : '';
    
    card.innerHTML = `
      <div class="h-header">
        <div style="display:flex; align-items:center; gap:8px;">
          ${albaranCheckboxHtml}
          <span class="${typeClass}" style="${typeStyle}">${doc.type === 'albaran' ? 'ALBARÁN' : String(doc.type || 'FACTURA').toUpperCase()} ${doc.num || ''}</span>
          <span class="h-date">${doc.fecha}</span>
        </div>
        <button class="h-options-btn toggle-actions" onclick="this.parentElement.parentElement.classList.toggle('show-actions')" title="Opciones">⋮</button>
      </div>
      <div class="h-title">${esc(doc.concepto || 'Sin título')} ${badge}</div>
      <div class="h-client" style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;"><svg class="ag-icon ag-icon-xs ag-icon-dim"><use href="#ag-icon-building"/></svg> <span>${esc(doc.cliente || 'Sin cliente')}</span> ${docAuditBadgeHtml}</div>
      ${totalDisplayHtml}
      ${nestedAnticiposHtml}
      ${infoHtml}
      ${nestedHtml}
      ${nestedRectHtml}
      <div class="h-actions">${actionsHTML}</div>
    `;
    container.appendChild(card);
  });
  updateBatchAlbaranesBar();
  setHistoryView(currentHistoryView);
}

function toggleAlbaranSelection(id, isChecked) {
  if (!window.selectedAlbaranIds) window.selectedAlbaranIds = new Set();
  const numId = Number(id) || id;
  if (isChecked) {
    window.selectedAlbaranIds.add(numId);
  } else {
    window.selectedAlbaranIds.delete(numId);
  }
  updateBatchAlbaranesBar();
}

function clearAlbaranSelection() {
  if (window.selectedAlbaranIds) window.selectedAlbaranIds.clear();
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.albaran-batch-chk').forEach(chk => { chk.checked = false; });
  }
  updateBatchAlbaranesBar();
}

function updateBatchAlbaranesBar() {
  if (typeof document === 'undefined') return;
  const bar = document.getElementById('batch-albaranes-bar');
  if (!bar) return;
  const count = window.selectedAlbaranIds ? window.selectedAlbaranIds.size : 0;
  if (count > 0) {
    bar.style.display = 'flex';
    const countEl = document.getElementById('batch-albaranes-count');
    if (countEl) countEl.textContent = `${count} ${count === 1 ? 'albarán seleccionado' : 'albaranes seleccionados'}`;
  } else {
    bar.style.display = 'none';
  }
}

async function facturarAlbaranesSeleccionados(customIds = null) {
  const ids = Array.isArray(customIds) && customIds.length > 0
    ? customIds
    : (window.selectedAlbaranIds ? Array.from(window.selectedAlbaranIds) : []);
  if (!ids || ids.length === 0) {
    alert('Selecciona al menos un albarán pendiente para facturar.');
    return null;
  }

  const albaranes = [];
  for (const rawId of ids) {
    const d = await getFromDB(Number(rawId) || rawId);
    if (d && d.type === 'albaran') {
      albaranes.push(d);
    }
  }
  if (albaranes.length === 0) return null;

  // Validar que todos pertenezcan al mismo cliente
  const firstClient = (albaranes[0].cliente || '').trim().toLowerCase();
  const firstDni = (albaranes[0].dni || '').trim().toUpperCase();
  const sameClient = albaranes.every(a => {
    const c = (a.cliente || '').trim().toLowerCase();
    const n = (a.dni || '').trim().toUpperCase();
    return (firstDni && n && firstDni === n) || (c === firstClient);
  });

  if (!sameClient) {
    alert('Para facturar varios albaranes agrupados en una única factura, todos deben pertenecer al mismo cliente.');
    return null;
  }

  const baseDoc = JSON.parse(JSON.stringify(albaranes[0]));
  delete baseDoc.id;
  delete baseDoc.hash;
  delete baseDoc.prevHash;
  delete baseDoc.signatureData;

  const mergedPartidas = [];
  let bruto = 0;
  let ivaAmt = 0;

  albaranes.forEach(alb => {
    const albItems = Array.isArray(alb.partidas) ? JSON.parse(JSON.stringify(alb.partidas)) : [];
    albItems.forEach((p, idx) => {
      const prefix = albaranes.length > 1 && idx === 0 ? `[Albarán ${alb.num || ''} · ${alb.fecha || ''}] ` : (albaranes.length > 1 ? `[${alb.num || ''}] ` : '');
      p.desc = `${prefix}${p.desc || alb.concepto || 'Entrega'}`.trim();
      mergedPartidas.push(p);

      const addAlbItem = (item) => {
        const base = typeof getLineNetSubtotal === 'function'
          ? getLineNetSubtotal(item)
          : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
            ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
            : (parseFloat(item.precio) || 0));
        const rate = item.iva !== undefined ? item.iva : (alb.ivaRate !== undefined ? alb.ivaRate : 21);
        const rBase = Math.round((base + Number.EPSILON) * 100) / 100;
        bruto += rBase;
        ivaAmt += Math.round((rBase * rate / 100 + Number.EPSILON) * 100) / 100;
      };
      if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
        p.subpartidas.forEach(addAlbItem);
      } else {
        addAlbItem(p);
      }
    });
  });

  bruto = Math.round((bruto + Number.EPSILON) * 100) / 100;
  ivaAmt = Math.round((ivaAmt + Number.EPSILON) * 100) / 100;
  const irpfR = baseDoc.irpfRate || 0;
  const irpfAmt = Math.round((bruto * irpfR / 100 + Number.EPSILON) * 100) / 100;
  const total = Math.round((bruto + ivaAmt - irpfAmt + Number.EPSILON) * 100) / 100;

  const suggestedFactNum = typeof getSuggestedOrdinaryInvoiceNumber === 'function'
    ? await getSuggestedOrdinaryInvoiceNumber()
    : `F-${typeof getMonthYearStr === 'function' ? getMonthYearStr() : '2026-001'}`;

  const albNumsStr = albaranes.map(a => a.num).filter(Boolean).join(', ');
  const albRefsDetail = albaranes.map(a => `${a.num} (${a.fecha || ''})`).join(', ');

  baseDoc.type = 'factura';
  baseDoc.status = 'pendiente';
  baseDoc.num = suggestedFactNum;
  baseDoc.fecha = typeof getTodayDateStr === 'function' ? getTodayDateStr() : new Date().toISOString().split('T')[0];
  baseDoc.partidas = mergedPartidas;
  baseDoc.bruto = bruto;
  baseDoc.ivaAmt = ivaAmt;
  baseDoc.irpfAmt = irpfAmt;
  baseDoc.total = total;
  baseDoc.concepto = albaranes.length === 1
    ? (albaranes[0].concepto || `Facturación Albarán ${albNumsStr}`)
    : `Facturación agrupada de Albaranes: ${albNumsStr}`;
  baseDoc.conds = `${typeof DEF_COND_FACT !== 'undefined' ? DEF_COND_FACT : ''}\n\nFactura comprensiva de las entregas realizadas según Albarán(es) Nº: ${albRefsDetail}.`.trim();
  baseDoc.sourceAlbaranes = albaranes.map(a => a.id);

  window.pendingAlbaranIdsToInvoice = albaranes.map(a => a.id);
  clearAlbaranSelection();

  if (typeof pushViewToHistory === 'function') pushViewToHistory('editor');
  if (typeof hideAllViews === 'function') hideAllViews();
  const viewEditor = document.getElementById('view-editor');
  if (viewEditor) {
    viewEditor.classList.add('v2-open');
    viewEditor.classList.add('active');
    viewEditor.style.display = 'flex';
  }
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';

  if (typeof setDocMode === 'function') {
    await setDocMode('factura');
  } else {
    currentDocMode = 'factura';
  }
  currentDocId = null;
  currentStatus = 'pendiente';

  if (typeof populateForm === 'function') {
    populateForm(baseDoc);
  }
  if (typeof showToast === 'function') {
    showToast(`🧾 Borrador de Factura creado agrupando ${albaranes.length} ${albaranes.length === 1 ? 'albarán' : 'albaranes'}`);
  }
  return baseDoc;
}

window.toggleAlbaranSelection = toggleAlbaranSelection;
window.clearAlbaranSelection = clearAlbaranSelection;
window.updateBatchAlbaranesBar = updateBatchAlbaranesBar;
window.facturarAlbaranesSeleccionados = facturarAlbaranesSeleccionados;

async function getNextRectificativaNumber() {
  const currentYear = new Date().getFullYear();
  const docs = await getAllFromDB();
  
  const rectDocs = docs.filter(d => {
    if (d.type !== 'factura') return false;
    const num = (d.num || '').trim().toUpperCase();
    const isRect = d.isRectificativa || num.startsWith('R-') || num.startsWith('RECT-') || num.startsWith('FR-');
    if (!isRect) return false;
    return num.includes(String(currentYear)) || (d.fecha && d.fecha.startsWith(String(currentYear)));
  });

  let maxSeq = 0;
  rectDocs.forEach(d => {
    const num = (d.num || '').trim();
    const match = num.match(/(?:R|RECT|FR)[-_]?(?:\d{4})?[-_]?(\d+)/i);
    if (match && match[1]) {
      const seq = parseInt(match[1], 10);
      if (!isNaN(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
  });

  const nextSeq = maxSeq + 1;
  const seqStr = String(nextSeq).padStart(3, '0');
  return `R-${currentYear}-${seqStr}`;
}

async function openRectifyAssistant(id) {
  const doc = await getFromDB(id);
  if (!doc) return;

  const modal = document.getElementById('modal-rectify-assistant');
  if (!modal) {
    return openRectifyInEditor(id);
  }

  const targetIdInput = document.getElementById('rectify-target-id');
  const origNumEl = document.getElementById('rectify-orig-num');
  const origTotalEl = document.getElementById('rectify-orig-total');
  const motivoSelect = document.getElementById('rectify-motivo-select');

  if (targetIdInput) targetIdInput.value = id;
  if (origNumEl) origNumEl.textContent = doc.num || 'S/N';
  if (origTotalEl) origTotalEl.textContent = `${eur(doc.total)} €`;
  if (motivoSelect) motivoSelect.value = '01 - Error en factura';

  modal.classList.add('active');
}

function closeRectifyAssistantModal() {
  const modal = document.getElementById('modal-rectify-assistant');
  if (modal) modal.classList.remove('active');
}

async function confirmOneClickRectification() {
  const targetIdInput = document.getElementById('rectify-target-id');
  const motivoSelect = document.getElementById('rectify-motivo-select');
  if (!targetIdInput || !targetIdInput.value) return;

  const id = parseInt(targetIdInput.value, 10);
  const motivo = motivoSelect ? motivoSelect.value : '01 - Error en factura';
  await executeOneClickCancellation(id, motivo);
}

async function executeOneClickCancellation(id, motivo = '01 - Error en factura') {
  const doc = await getFromDB(id);
  if (!doc) return;

  const rect = JSON.parse(JSON.stringify(doc));
  delete rect.id;
  delete rect.hash;
  delete rect.prevHash;

  rect.type = 'factura';
  rect.isRectificativa = true;
  rect.rectifiedInvoice = doc.num;
  rect.rectifiedDate = doc.fecha;
  rect.rectMotivo = motivo;
  rect.status = (doc.status === 'cobrada') ? 'cobrada' : 'pendiente';
  rect.isRecurrent = false;
  rect.fecha = typeof getTodayDateStr === 'function' ? getTodayDateStr() : new Date().toISOString().split('T')[0];
  rect.timestamp = Date.now();

  // Invert sign of line prices to negative
  if (Array.isArray(rect.partidas)) {
    rect.partidas.forEach(p => {
      const precio = parseFloat(p.precio) || 0;
      p.precio = -Math.abs(precio);
      if (Array.isArray(p.subpartidas)) {
        p.subpartidas.forEach(sub => {
          const subPrice = parseFloat(sub.precio) || 0;
          sub.precio = -Math.abs(subPrice);
        });
      }
    });
  }

  // Next independent correlative series number R-YYYY-XXX (Art. 15 RD 1619/2012)
  rect.num = await getNextRectificativaNumber();
  rect.concepto = `Abono / Anulación de Factura ${doc.num}`;
  rect.conds = `Factura rectificativa correspondiente a la Factura Nº ${doc.num} expedida con fecha ${doc.fecha}. Motivo: ${rect.rectMotivo}.`;

  // Recalculate totals
  let bruto = 0;
  let ivaAmt = 0;
  const accumulateRectItem = (item) => {
    const base = typeof getLineNetSubtotal === 'function'
      ? getLineNetSubtotal(item)
      : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
        ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
        : (parseFloat(item.precio) || 0));
    const rate = item.iva !== undefined ? item.iva : (rect.ivaRate !== undefined ? rect.ivaRate : 21);

    const roundedBase = Math.round((base + Number.EPSILON) * 100) / 100;
    bruto += roundedBase;
    let groupIvaAmt = roundedBase * rate / 100;
    groupIvaAmt = Math.round((groupIvaAmt + Number.EPSILON) * 100) / 100;
    ivaAmt += groupIvaAmt;
  };
  (rect.partidas || []).forEach(p => {
    if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
      p.subpartidas.forEach(accumulateRectItem);
    } else {
      accumulateRectItem(p);
    }
  });

  bruto = Math.round((bruto + Number.EPSILON) * 100) / 100;
  ivaAmt = Math.round((ivaAmt + Number.EPSILON) * 100) / 100;
  const irpfRate = rect.irpfRate !== undefined ? rect.irpfRate : 0;
  let irpfAmt = bruto * irpfRate / 100;
  irpfAmt = Math.round((irpfAmt + Number.EPSILON) * 100) / 100;

  rect.bruto = bruto;
  rect.ivaAmt = ivaAmt;
  rect.irpfAmt = irpfAmt;
  rect.total = Math.round((bruto + ivaAmt - irpfAmt + Number.EPSILON) * 100) / 100;

  await saveToDB(rect);

  closeRectifyAssistantModal();
  await renderHistorial();

  if (typeof showToast === 'function') {
    showToast(`Factura Rectificativa ${rect.num} generada (Anulación total de ${doc.num})`);
  }
  return rect;
}

async function openRectifyInEditor(id) {
  const doc = await getFromDB(id);
  if (!doc) return;

  closeRectifyAssistantModal();

  const rect = JSON.parse(JSON.stringify(doc));
  delete rect.id;
  delete rect.hash;
  delete rect.prevHash;

  rect.type = 'factura';
  rect.isRectificativa = true;
  rect.rectifiedInvoice = doc.num;
  rect.rectifiedDate = doc.fecha;
  rect.status = 'pendiente';
  rect.isRecurrent = false;
  rect.fecha = typeof getTodayDateStr === 'function' ? getTodayDateStr() : new Date().toISOString().split('T')[0];
  rect.timestamp = Date.now();

  if (Array.isArray(rect.partidas)) {
    rect.partidas.forEach(p => {
      const precio = parseFloat(p.precio) || 0;
      p.precio = -Math.abs(precio);
      if (Array.isArray(p.subpartidas)) {
        p.subpartidas.forEach(sub => {
          const subPrice = parseFloat(sub.precio) || 0;
          sub.precio = -Math.abs(subPrice);
        });
      }
    });
  }

  // Independent correlative series (Art. 15 RD 1619/2012)
  rect.num = await getNextRectificativaNumber();
  rect.concepto = `Abono / Rectificación de Factura ${doc.num}`;
  rect.conds = `Factura rectificativa correspondiente a la Factura Nº ${doc.num} expedida con fecha ${doc.fecha}.`;

  let bruto = 0;
  let ivaAmt = 0;
  const accumulateRectEditItem = (item) => {
    const base = typeof getLineNetSubtotal === 'function'
      ? getLineNetSubtotal(item)
      : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
        ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
        : (parseFloat(item.precio) || 0));
    const rate = item.iva !== undefined ? item.iva : (rect.ivaRate !== undefined ? rect.ivaRate : 21);

    const roundedBase = Math.round((base + Number.EPSILON) * 100) / 100;
    bruto += roundedBase;
    let groupIvaAmt = roundedBase * rate / 100;
    groupIvaAmt = Math.round((groupIvaAmt + Number.EPSILON) * 100) / 100;
    ivaAmt += groupIvaAmt;
  };
  (rect.partidas || []).forEach(p => {
    if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
      p.subpartidas.forEach(accumulateRectEditItem);
    } else {
      accumulateRectEditItem(p);
    }
  });

  bruto = Math.round((bruto + Number.EPSILON) * 100) / 100;
  ivaAmt = Math.round((ivaAmt + Number.EPSILON) * 100) / 100;
  const irpfRate = rect.irpfRate !== undefined ? rect.irpfRate : 0;
  let irpfAmt = bruto * irpfRate / 100;
  irpfAmt = Math.round((irpfAmt + Number.EPSILON) * 100) / 100;

  rect.bruto = bruto;
  rect.ivaAmt = ivaAmt;
  rect.irpfAmt = irpfAmt;
  rect.total = Math.round((bruto + ivaAmt - irpfAmt + Number.EPSILON) * 100) / 100;

  if (typeof pushViewToHistory === 'function') pushViewToHistory('editor');
  if (typeof hideAllViews === 'function') hideAllViews();
  const viewEditor = document.getElementById('view-editor');
  if (viewEditor) {
    viewEditor.classList.add('v2-open');
    viewEditor.classList.add('active');
    viewEditor.style.display = 'flex';
  }
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  if (typeof setHeaderSubtitle === 'function') {
    setHeaderSubtitle('header_editing_invoice', `Factura Rectificativa (${rect.num})`);
  }

  currentDocMode = 'factura';
  const btnPres = document.getElementById('btn-pres');
  const btnFact = document.getElementById('btn-fact');
  if (btnPres) btnPres.style.display = 'none';
  if (btnFact) btnFact.style.display = 'flex';

  currentDocId = null;
  currentStatus = 'pendiente';

  // Banner superior en editor
  const banner = document.getElementById('banner-rectificativa-editing');
  const bannerText = document.getElementById('banner-rectificativa-text');
  if (banner) banner.style.display = 'flex';
  if (bannerText) bannerText.textContent = `Editando Rectificación de la Factura ${doc.num}`;

  if (typeof populateForm === 'function') {
    populateForm(rect);
  }
  if (typeof setInvoiceType === 'function') {
    await setInvoiceType('rectificativa', false);
  }
  const rectInput = document.getElementById('f-rectified-num');
  if (rectInput) rectInput.value = doc.num;
}

async function openRectifyInEditorFromModal() {
  const targetIdInput = document.getElementById('rectify-target-id');
  if (!targetIdInput || !targetIdInput.value) return;
  const id = parseInt(targetIdInput.value, 10);
  await openRectifyInEditor(id);
}

async function rectifyInvoice(id) {
  await openRectifyAssistant(id);
}

async function deleteRecord(id) {
  const doc = await getFromDB(id);
  if (doc && doc.type === 'factura' && !doc.isSifDraft) {
    alert('Las facturas emitidas son inalterables y no pueden ser eliminadas (Art. 29.2.j LGT y RD 1619/2012). Si existe un error o anulación, debes emitir una factura rectificativa.');
    return;
  }
  if(confirm('¿Seguro que quieres borrar este documento?')) {
    await deleteFromDB(id);
    renderHistorial();
  }
}

function getStatusOptionsForDoc(doc) {
  if (!doc) return [];
  const currentStatus = doc.status || 'pendiente';
  if (doc.type === 'presupuesto') {
    return [
      { value: 'pendiente', label: '🟡 Pendiente de respuesta' },
      { value: 'aceptado', label: '🟢 Aceptado' },
      { value: 'rechazado', label: '🔴 Rechazado' },
      { value: 'archivado', label: '⚪ Archivado' }
    ];
  } else if (doc.type === 'albaran') {
    return [
      { value: 'pendiente', label: '🟡 Pendiente de facturar' },
      { value: 'facturado', label: '🔵 Facturado', disabled: currentStatus !== 'facturado' },
      { value: 'archivado', label: '⚪ Archivado' }
    ];
  } else {
    // Facturas
    return [
      { value: 'pendiente', label: '🟡 Pendiente de cobro' },
      { value: 'cobrada', label: '🟢 Cobrada' }
    ];
  }
}

function renderStatusSelectorHTML(doc) {
  if (!doc) return '';

  if (doc.type === 'factura') {
    if (doc.isOmitted) return '';
    if (doc.isAnulada) {
      return `<select class="h-status-select h-status-anulada" disabled title="Factura anulada (Art. 15 RD 1619/2012)" aria-label="Estado de factura anulada"><option selected>❌ Factura Anulada</option></select>`;
    }
  }

  const currentStatus = doc.status || 'pendiente';
  const options = getStatusOptionsForDoc(doc);
  const isAlbaranFacturado = doc.type === 'albaran' && currentStatus === 'facturado';

  const optionsHtml = options.map(opt => {
    const isSelected = opt.value === currentStatus ? 'selected' : '';
    const isDisabled = opt.disabled ? 'disabled' : '';
    return `<option value="${opt.value}" ${isSelected} ${isDisabled}>${opt.label}</option>`;
  }).join('');

  const disabledAttr = isAlbaranFacturado ? 'disabled title="Albarán facturado (solo lectura)"' : '';
  const typeLabel = doc.type === 'presupuesto' ? 'presupuesto' : (doc.type === 'albaran' ? 'albarán' : 'factura');

  return `
    <select class="h-status-select h-status-${currentStatus}"
            data-doc-id="${doc.id}"
            data-current-status="${currentStatus}"
            onchange="changeDocumentStatus(${doc.id}, this.value, this)"
            ${disabledAttr}
            aria-label="Estado del ${typeLabel} ${esc(doc.num || '')}">
      ${optionsHtml}
    </select>
  `;
}

async function changeDocumentStatus(id, newStatus, selectElement = null, skipConfirm = false) {
  const doc = await getFromDB(Number(id) || id);
  if (!doc) return false;

  const currentStatus = doc.status || 'pendiente';
  if (currentStatus === newStatus) return true;

  // Validación de seguridad para Albaranes
  if (doc.type === 'albaran' && currentStatus === 'facturado') {
    alert('Los albaranes ya facturados están vinculados a una factura oficial y no pueden cambiar de estado.');
    if (selectElement) selectElement.value = currentStatus;
    return false;
  }
  if (doc.type === 'albaran' && newStatus === 'facturado') {
    alert('Un albarán solo pasa a estado Facturado al emitir su factura oficial mediante "Facturar Albarán".');
    if (selectElement) selectElement.value = currentStatus;
    return false;
  }

  // Obtener nombres legibles para el diálogo de confirmación
  const typeLabel = doc.type === 'presupuesto' ? 'Presupuesto' : (doc.type === 'albaran' ? 'Albarán' : 'Factura');
  const numLabel = doc.num ? ` ${doc.num}` : '';
  const statusLabels = {
    presupuesto: {
      pendiente: 'Pendiente de respuesta',
      aceptado: 'Aceptado',
      rechazado: 'Rechazado',
      archivado: 'Archivado'
    },
    factura: {
      pendiente: 'Pendiente de cobro',
      cobrada: 'Cobrada'
    },
    albaran: {
      pendiente: 'Pendiente de facturar',
      facturado: 'Facturado',
      archivado: 'Archivado'
    }
  };

  const statusMap = statusLabels[doc.type] || {};
  const newStatusLabel = statusMap[newStatus] || newStatus;

  if (!skipConfirm) {
    const confirmMsg = `¿Deseas cambiar el estado de ${typeLabel}${numLabel} a '${newStatusLabel}'?`;
    if (!confirm(confirmMsg)) {
      if (selectElement) {
        selectElement.value = currentStatus;
      }
      return false;
    }
  }

  // Actualizar estado del documento
  doc.status = newStatus;

  // Lógica de fechas fiscales y cobros
  if (doc.type === 'factura') {
    if (newStatus === 'cobrada') {
      const todayStr = typeof getTodayDateStr === 'function' ? getTodayDateStr() : (() => {
        const d = new Date();
        const p = n => String(n).padStart(2,'0');
        return `${p(d.getDate())} / ${p(d.getMonth()+1)} / ${d.getFullYear()}`;
      })();
      doc.fechaCobro = doc.fechaCobro || todayStr;
    } else if (newStatus === 'pendiente') {
      delete doc.fechaCobro;
    }
  }

  await saveToDB(doc);

  if (typeof updateDashboard === 'function') {
    try { updateDashboard(); } catch (e) { console.warn('Error updating dashboard:', e); }
  }

  if (typeof renderHistorial === 'function') {
    await renderHistorial();
  }

  return true;
}

async function toggleStatus(id, newStatus) {
  return changeDocumentStatus(id, newStatus);
}

async function toggleOmitInvoice(id) {
  const doc = await getFromDB(id);
  if (!doc) return;

  if (!doc.isOmitted) {
    const num = doc.num || 'esta factura';
    if (confirm(`Conforme al Art. 29.2.j LGT (Ley Antifraude) y al Art. 15 del RD 1619/2012, una factura emitida no puede ocultarse ni omitirse discrecionalmente de la contabilidad.\n\nPara anular o corregir la Factura ${num}, debes emitir una Factura Rectificativa con serie correlativa independiente.\n\n¿Deseas abrir ahora el borrador de Factura Rectificativa para ${num}?`)) {
      await rectifyInvoice(id);
    }
    return;
  } else {
    const num = doc.num || 'esta factura';
    const msg = `¿Deseas restaurar la Factura ${num} e incluirla nuevamente en la contabilidad y los modelos fiscales?`;
    if (!confirm(msg)) return;

    doc.isOmitted = false;
    delete doc.omittedAt;
    delete doc.omittedReason;
  }

  await saveToDB(doc);
  if (typeof updateDashboard === 'function') updateDashboard();
  await renderHistorial();
}

function roundAnticipo2(val) {
  return Math.round(((parseFloat(val) || 0) + Number.EPSILON) * 100) / 100;
}

function formatDateToESWithSpaces(dateInput) {
  if (!dateInput) {
    return typeof getTodayDateStr === 'function'
      ? getTodayDateStr()
      : (() => {
          const n = new Date();
          const p = v => String(v).padStart(2, '0');
          return `${p(n.getDate())} / ${p(n.getMonth() + 1)} / ${n.getFullYear()}`;
        })();
  }
  const d = typeof parseDateToObj === 'function' ? parseDateToObj(dateInput) : new Date(dateInput);
  if (d && !isNaN(d.getTime())) {
    const p = v => String(v).padStart(2, '0');
    return `${p(d.getDate())} / ${p(d.getMonth() + 1)} / ${d.getFullYear()}`;
  }
  return String(dateInput).trim();
}

function formatDateToISOInput(dateInput) {
  const d = dateInput
    ? (typeof parseDateToObj === 'function' ? parseDateToObj(dateInput) : new Date(dateInput))
    : new Date();
  if (d && !isNaN(d.getTime())) {
    const p = v => String(v).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  const n = new Date();
  const p = v => String(v).padStart(2, '0');
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}

function getMainIvaRateFromPartidas(partidas, fallbackRate = 21) {
  const fallback = (fallbackRate !== undefined && fallbackRate !== null && !isNaN(parseFloat(fallbackRate)))
    ? parseFloat(fallbackRate) : 21;
  if (!Array.isArray(partidas) || partidas.length === 0) return fallback;

  const baseByRate = {};
  const collectItem = (item) => {
    const base = typeof getLineNetSubtotal === 'function'
      ? getLineNetSubtotal(item)
      : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
        ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
        : (parseFloat(item.precio) || 0));
    if (base <= 0) return;
    const rate = item.iva !== undefined && item.iva !== null && !isNaN(parseFloat(item.iva))
      ? parseFloat(item.iva) : fallback;
    baseByRate[rate] = (baseByRate[rate] || 0) + base;
  };

  partidas.forEach(p => {
    if (!p) return;
    if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
      p.subpartidas.forEach(collectItem);
    } else {
      collectItem(p);
    }
  });

  let bestRate = fallback;
  let bestBase = -1;
  Object.entries(baseByRate).forEach(([rStr, sumB]) => {
    if (sumB > bestBase) {
      bestBase = sumB;
      bestRate = parseFloat(rStr);
    }
  });
  return isNaN(bestRate) ? fallback : bestRate;
}

function getVatBucketsFromDoc(doc) {
  const fallbackRate = (doc && doc.ivaRate !== undefined && !isNaN(parseFloat(doc.ivaRate))) ? parseFloat(doc.ivaRate) : 21;
  const buckets = {};
  const addLine = (item) => {
    const base = typeof getLineNetSubtotal === 'function'
      ? getLineNetSubtotal(item)
      : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
        ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
        : (parseFloat(item.precio) || 0));
    const rate = item.iva !== undefined && item.iva !== null && !isNaN(parseFloat(item.iva))
      ? parseFloat(item.iva) : fallbackRate;
    buckets[rate] = (buckets[rate] || 0) + base;
  };

  if (doc && Array.isArray(doc.partidas) && doc.partidas.length > 0) {
    doc.partidas.forEach(p => {
      if (!p) return;
      if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
        p.subpartidas.forEach(addLine);
      } else {
        addLine(p);
      }
    });
  } else if (doc) {
    const rawBase = parseFloat(doc.bruto !== undefined ? doc.bruto : (doc.base !== undefined ? doc.base : doc.total)) || 0;
    buckets[fallbackRate] = rawBase;
  }
  return buckets;
}

function calculateAnticipoTaxBreakdown(presDoc, targetTotalAmount) {
  const totalReq = Math.max(0, roundAnticipo2(targetTotalAmount));
  if (!presDoc || totalReq <= 0) {
    const defRate = presDoc && presDoc.ivaRate !== undefined ? Number(presDoc.ivaRate) : 21;
    return {
      total: 0,
      base: 0,
      ivaAmt: 0,
      irpfAmt: 0,
      irpfRate: presDoc ? (parseFloat(presDoc.irpfRate) || 0) : 0,
      reagpAmt: 0,
      reagpRate: presDoc ? (parseFloat(presDoc.reagpCompensacionRate) || 0) : 0,
      mainIvaRate: defRate,
      buckets: []
    };
  }

  const bucketsMap = getVatBucketsFromDoc(presDoc);
  const irpfRate = parseFloat(presDoc.irpfRate) || 0;
  const reagpRate = parseFloat(presDoc.reagpCompensacionRate) || 0;
  const rateKeys = Object.keys(bucketsMap).filter(k => Math.abs(bucketsMap[k]) > 0.001);
  const mainIvaRate = getMainIvaRateFromPartidas(presDoc.partidas, presDoc.ivaRate !== undefined ? presDoc.ivaRate : 21);

  if (rateKeys.length <= 1) {
    const rate = rateKeys.length === 1 ? parseFloat(rateKeys[0]) : mainIvaRate;
    const denom = 1 + (rate / 100) + (reagpRate / 100) - (irpfRate / 100);
    const base = denom > 0 ? roundAnticipo2(totalReq / denom) : totalReq;
    const ivaAmt = roundAnticipo2(base * (rate / 100));
    const irpfAmt = irpfRate > 0 ? roundAnticipo2(base * (irpfRate / 100)) : 0;
    const reagpAmt = reagpRate > 0 ? roundAnticipo2(base * (reagpRate / 100)) : 0;
    const computedTotal = roundAnticipo2(base + ivaAmt + reagpAmt - irpfAmt);
    return {
      total: computedTotal,
      base,
      ivaAmt,
      irpfAmt,
      irpfRate,
      reagpAmt,
      reagpRate,
      mainIvaRate: rate,
      buckets: [{ rate, base, ivaAmt }]
    };
  }

  let presBase = 0;
  let presIva = 0;
  rateKeys.forEach(rk => {
    const r = parseFloat(rk);
    const b = roundAnticipo2(bucketsMap[rk]);
    presBase += b;
    presIva += roundAnticipo2(b * (r / 100));
  });
  presBase = roundAnticipo2(presBase);
  presIva = roundAnticipo2(presIva);
  const presIrpf = irpfRate > 0 ? roundAnticipo2(presBase * (irpfRate / 100)) : 0;
  const presReagp = reagpRate > 0 ? roundAnticipo2(presBase * (reagpRate / 100)) : 0;
  const presTotal = roundAnticipo2(presBase + presIva + presReagp - presIrpf) || roundAnticipo2(presDoc.total) || totalReq;
  const ratio = presTotal > 0 ? (totalReq / presTotal) : 0;

  let baseSum = 0;
  let ivaSum = 0;
  const outBuckets = rateKeys
    .sort((a, b) => parseFloat(b) - parseFloat(a))
    .map(rk => {
      const rate = parseFloat(rk);
      const bBase = roundAnticipo2(bucketsMap[rk] * ratio);
      const bIva = roundAnticipo2(bBase * (rate / 100));
      baseSum += bBase;
      ivaSum += bIva;
      return { rate, base: bBase, ivaAmt: bIva };
    });

  baseSum = roundAnticipo2(baseSum);
  ivaSum = roundAnticipo2(ivaSum);
  const irpfAmt = irpfRate > 0 ? roundAnticipo2(baseSum * (irpfRate / 100)) : 0;
  const reagpAmt = reagpRate > 0 ? roundAnticipo2(baseSum * (reagpRate / 100)) : 0;
  const computedTotal = roundAnticipo2(baseSum + ivaSum + reagpAmt - irpfAmt);

  return {
    total: computedTotal,
    base: baseSum,
    ivaAmt: ivaSum,
    irpfAmt,
    irpfRate,
    reagpAmt,
    reagpRate,
    mainIvaRate,
    buckets: outBuckets
  };
}

function getPresupuestoAnticiposSummary(presDoc, allDocs = null) {
  const totalPres = roundAnticipo2(presDoc ? (parseFloat(presDoc.total) || 0) : 0);
  const rawList = (presDoc && Array.isArray(presDoc.anticipos)) ? presDoc.anticipos : [];

  const invById = new Map();
  const rectTotalByTargetNum = new Map();
  if (Array.isArray(allDocs)) {
    allDocs.forEach(d => {
      if (!d || d.type !== 'factura') return;
      invById.set(d.id, d);
      const numU = (d.num || '').trim().toUpperCase();
      const isRect = d.isRectificativa || numU.startsWith('R-') || numU.startsWith('RECT-') || numU.startsWith('FR-') || (parseFloat(d.total) < 0);
      if (isRect && d.rectifiedInvoice) {
        const tKey = d.rectifiedInvoice.trim().toLowerCase();
        rectTotalByTargetNum.set(tKey, (rectTotalByTargetNum.get(tKey) || 0) + (parseFloat(d.total) || 0));
      }
    });
  }

  const validAnticipos = [];
  const seenInvoiceIds = new Set();

  rawList.forEach(ant => {
    if (!ant) return;
    if (ant.modalidad === 'factura' && Array.isArray(allDocs) && allDocs.length > 0) {
      const inv = ant.invoiceId ? invById.get(ant.invoiceId) : null;
      const invNumKey = (ant.invoiceNum || (inv ? inv.num : '') || '').trim().toLowerCase();
      if (inv && (inv.isOmitted || inv.anulada)) return;
      if (inv && invNumKey) {
        const rectSum = rectTotalByTargetNum.get(invNumKey) || 0;
        if (Math.abs((parseFloat(inv.total) || 0) + rectSum) < 0.01) return;
      }
    }
    if (ant.invoiceId) seenInvoiceIds.add(ant.invoiceId);
    validAnticipos.push(ant);
  });

  if (Array.isArray(allDocs) && presDoc && presDoc.id !== undefined && presDoc.id !== null) {
    allDocs.forEach(d => {
      if (!d || d.type !== 'factura' || !d.isAnticipo || d.isOmitted || d.anulada) return;
      if (d.sourcePresupuestoId !== presDoc.id || seenInvoiceIds.has(d.id)) return;
      const numKey = (d.num || '').trim().toLowerCase();
      const rectSum = numKey ? (rectTotalByTargetNum.get(numKey) || 0) : 0;
      if (Math.abs((parseFloat(d.total) || 0) + rectSum) < 0.01) return;
      seenInvoiceIds.add(d.id);
      validAnticipos.push({
        id: d.id,
        fecha: d.fechaCobro || d.fecha || '',
        pct: d.anticipoPct || 0,
        total: roundAnticipo2(d.total),
        base: roundAnticipo2(d.bruto),
        ivaAmt: roundAnticipo2(d.ivaAmt),
        irpfAmt: roundAnticipo2(d.irpfAmt),
        ivaRate: d.ivaRate !== undefined ? Number(d.ivaRate) : 21,
        metodoPago: d.metodoPago || 'transferencia',
        modalidad: 'factura',
        invoiceId: d.id,
        invoiceNum: d.num || ''
      });
    });
  }

  let cobradoTotal = 0;
  let cobradoBase = 0;
  let cobradoIva = 0;
  let cobradoIrpf = 0;
  let cobradoFacturaTotal = 0;
  let cobradoTesoreriaTotal = 0;

  validAnticipos.forEach(ant => {
    const t = roundAnticipo2(ant.total);
    cobradoTotal += t;
    cobradoBase += roundAnticipo2(ant.base);
    cobradoIva += roundAnticipo2(ant.ivaAmt);
    cobradoIrpf += roundAnticipo2(ant.irpfAmt);
    if (ant.modalidad === 'factura') cobradoFacturaTotal += t;
    else cobradoTesoreriaTotal += t;
  });

  cobradoTotal = roundAnticipo2(cobradoTotal);
  const pendienteLiquidar = Math.max(0, roundAnticipo2(totalPres - cobradoTotal));
  const pctCobrado = totalPres > 0 ? Math.min(100, roundAnticipo2((cobradoTotal / totalPres) * 100)) : 0;

  return {
    totalPresupuesto: totalPres,
    anticipos: validAnticipos,
    cobradoTotal,
    cobradoBase: roundAnticipo2(cobradoBase),
    cobradoIva: roundAnticipo2(cobradoIva),
    cobradoIrpf: roundAnticipo2(cobradoIrpf),
    cobradoFacturaTotal: roundAnticipo2(cobradoFacturaTotal),
    cobradoTesoreriaTotal: roundAnticipo2(cobradoTesoreriaTotal),
    pendienteLiquidar,
    pctCobrado
  };
}

let _activeAnticipoPresupuestoDoc = null;
let _activeAnticipoSummary = null;

async function openRegistrarAnticipoModal(id) {
  const pres = await getFromDB(id);
  if (!pres || pres.type !== 'presupuesto') return;
  if (pres.status !== 'aceptado') {
    if (typeof showToast === 'function') showToast('El presupuesto debe estar en estado Aceptado para registrar un anticipo.', 'warning');
    return;
  }

  const allDocs = await getAllFromDB();
  const summary = getPresupuestoAnticiposSummary(pres, allDocs);
  if (summary.pendienteLiquidar <= 0.01) {
    if (typeof showToast === 'function') {
      showToast('Este presupuesto ya está cubierto al 100% por anticipos. Pulsa "Convertir a Factura" para liquidar.', 'info');
    } else {
      alert('Este presupuesto ya tiene el 100% cobrado mediante anticipos.');
    }
    return;
  }

  const modal = document.getElementById('modal-registrar-anticipo');
  if (!modal) return;

  _activeAnticipoPresupuestoDoc = pres;
  _activeAnticipoSummary = summary;

  const setTxt = (elId, txt) => {
    const el = document.getElementById(elId);
    if (el) el.textContent = txt;
  };
  const setVal = (elId, val) => {
    const el = document.getElementById(elId);
    if (el) el.value = val;
  };

  setVal('anticipo-target-id', pres.id);
  setTxt('anticipo-pres-num', pres.num || 'S/N');
  setTxt('anticipo-pres-cliente', pres.cliente || 'Sin cliente');
  setTxt('anticipo-pres-total', `${eur(summary.totalPresupuesto)} €`);
  setTxt('anticipo-pres-cobrado', `${eur(summary.cobradoTotal)} €`);
  setTxt('anticipo-pres-pendiente', `${eur(summary.pendienteLiquidar)} €`);

  const prof = typeof getProfile === 'function' ? getProfile() : {};
  let defaultPct = 0;
  if (pres.anticipoRate !== undefined && pres.anticipoRate !== null && parseFloat(pres.anticipoRate) > 0) {
    defaultPct = parseFloat(pres.anticipoRate);
  } else if (prof && parseFloat(prof.anticipoRate) > 0) {
    defaultPct = parseFloat(prof.anticipoRate);
  }

  const maxPct = summary.totalPresupuesto > 0 ? roundAnticipo2((summary.pendienteLiquidar / summary.totalPresupuesto) * 100) : 100;
  const suggestedPct = defaultPct > 0 ? Math.min(defaultPct, maxPct) : 0;

  setVal('anticipo-pct-input', suggestedPct > 0 ? suggestedPct : '');
  setVal('anticipo-fecha-input', formatDateToISOInput(new Date()));
  setVal('anticipo-metodo-select', pres.metodoPago || 'transferencia');

  const radFac = document.getElementById('anticipo-modalidad-factura');
  const radTes = document.getElementById('anticipo-modalidad-tesoreria');
  if (radFac) radFac.checked = true;
  if (radTes) radTes.checked = false;

  onAnticipoModalidadChange();
  syncAnticipoModalInputs('pct');

  modal.classList.add('active');
}

function closeRegistrarAnticipoModal() {
  const modal = document.getElementById('modal-registrar-anticipo');
  if (modal) {
    modal.classList.remove('active');
  }
  _activeAnticipoPresupuestoDoc = null;
  _activeAnticipoSummary = null;
}

function setAnticipoModalPct(pctVal) {
  const pctInput = document.getElementById('anticipo-pct-input');
  if (!pctInput) return;
  pctInput.value = pctVal;
  syncAnticipoModalInputs('pct');
}

function setAnticipoModalRemaining() {
  const amtInput = document.getElementById('anticipo-amount-input');
  if (!amtInput || !_activeAnticipoSummary) return;
  amtInput.value = _activeAnticipoSummary.pendienteLiquidar.toFixed(2);
  syncAnticipoModalInputs('amount');
}

function onAnticipoModalidadChange() {
  const radFac = document.getElementById('anticipo-modalidad-factura');
  const cardFac = document.getElementById('anticipo-opt-factura-card');
  const cardTes = document.getElementById('anticipo-opt-tesoreria-card');
  const isFac = radFac ? radFac.checked : true;

  if (cardFac) {
    cardFac.style.border = isFac ? '1.5px solid var(--primary)' : '1px solid var(--border-color)';
    cardFac.style.background = isFac ? 'rgba(54, 122, 161, 0.06)' : 'var(--bg-input)';
  }
  if (cardTes) {
    cardTes.style.border = !isFac ? '1.5px solid var(--primary)' : '1px solid var(--border-color)';
    cardTes.style.background = !isFac ? 'rgba(54, 122, 161, 0.06)' : 'var(--bg-input)';
  }
}

function syncAnticipoModalInputs(changedField) {
  if (!_activeAnticipoPresupuestoDoc || !_activeAnticipoSummary) return;
  const pctInput = document.getElementById('anticipo-pct-input');
  const amtInput = document.getElementById('anticipo-amount-input');
  const metodoEl = document.getElementById('anticipo-metodo-select');
  const totalPres = _activeAnticipoSummary.totalPresupuesto;
  let totalAmt = 0;

  if (changedField === 'pct') {
    const pct = parseFloat(pctInput ? pctInput.value : 0) || 0;
    totalAmt = totalPres > 0 ? roundAnticipo2(totalPres * (pct / 100)) : 0;
    if (amtInput) amtInput.value = totalAmt > 0 ? totalAmt.toFixed(2) : '';
  } else if (changedField === 'amount') {
    totalAmt = parseFloat(amtInput ? amtInput.value : 0) || 0;
    const pct = totalPres > 0 ? roundAnticipo2((totalAmt / totalPres) * 100) : 0;
    if (pctInput) pctInput.value = pct > 0 ? pct : '';
  } else {
    totalAmt = parseFloat(amtInput ? amtInput.value : 0) || 0;
  }

  const breakdown = calculateAnticipoTaxBreakdown(_activeAnticipoPresupuestoDoc, totalAmt);
  const prevBase = document.getElementById('anticipo-prev-base');
  const prevIva = document.getElementById('anticipo-prev-iva');
  const prevIrpfWrap = document.getElementById('anticipo-prev-irpf-wrap');
  const prevIrpf = document.getElementById('anticipo-prev-irpf');

  if (prevBase) prevBase.textContent = `${eur(breakdown.base)} €`;
  if (prevIva) prevIva.textContent = `${eur(breakdown.ivaAmt)} €`;
  if (prevIrpfWrap && prevIrpf) {
    if (breakdown.irpfAmt > 0) {
      prevIrpfWrap.style.display = 'inline';
      prevIrpf.textContent = `-${eur(breakdown.irpfAmt)} €`;
    } else {
      prevIrpfWrap.style.display = 'none';
    }
  }

  if (typeof updateCashLimitInlineBanner === 'function') {
    updateCashLimitInlineBanner('anticipo-cash-limit-warning', totalAmt, metodoEl ? metodoEl.value : 'transferencia');
  }
}

async function registrarAnticipoPresupuesto(presId, opts = {}) {
  const pres = await getFromDB(presId);
  if (!pres || pres.type !== 'presupuesto') {
    throw new Error('Presupuesto no encontrado.');
  }
  if (pres.status !== 'aceptado') {
    throw new Error('Solo se pueden registrar anticipos sobre presupuestos en estado "aceptado".');
  }

  const allExistingDocs = await getAllFromDB();
  const summary = getPresupuestoAnticiposSummary(pres, allExistingDocs);

  let targetAmt = opts.amount !== undefined && opts.amount !== null && !isNaN(parseFloat(opts.amount))
    ? roundAnticipo2(parseFloat(opts.amount))
    : 0;
  let targetPct = opts.pct !== undefined && opts.pct !== null && !isNaN(parseFloat(opts.pct))
    ? roundAnticipo2(parseFloat(opts.pct))
    : 0;

  if (targetAmt <= 0 && targetPct > 0 && summary.totalPresupuesto > 0) {
    targetAmt = roundAnticipo2(summary.totalPresupuesto * (targetPct / 100));
  } else if (targetPct <= 0 && targetAmt > 0 && summary.totalPresupuesto > 0) {
    targetPct = roundAnticipo2((targetAmt / summary.totalPresupuesto) * 100);
  }

  if (targetAmt <= 0) {
    throw new Error('El importe del anticipo debe ser mayor que 0 €.');
  }
  if (targetAmt > summary.pendienteLiquidar + 0.02) {
    throw new Error(`El importe (${eur(targetAmt)} €) supera el saldo pendiente de liquidar (${eur(summary.pendienteLiquidar)} €).`);
  }
  if (targetAmt > summary.pendienteLiquidar) {
    targetAmt = summary.pendienteLiquidar;
  }

  const modalidad = opts.modalidad === 'tesoreria' ? 'tesoreria' : 'factura';
  const rawMetodo = String(opts.metodoPago || 'transferencia').toLowerCase().trim();
  const metodoPago = rawMetodo === 'metalico' ? 'efectivo' : rawMetodo;
  const fechaFormatted = formatDateToESWithSpaces(opts.fecha || new Date());
  const fechaIso = formatDateToISOInput(opts.fecha || new Date());

  const breakdown = calculateAnticipoTaxBreakdown(pres, targetAmt);
  const prof = typeof getProfile === 'function' ? getProfile() : {};

  let facturaAnticipo = null;
  let newInvoiceId = null;

  if (modalidad === 'factura') {
    const suggestedNum = typeof getSuggestedOrdinaryInvoiceNumber === 'function'
      ? await getSuggestedOrdinaryInvoiceNumber()
      : `F-${typeof getMonthYearStr === 'function' ? getMonthYearStr() : '2026'}-001`;

    // Preservar orden cronológico estricto SIF si ya hay facturas selladas con fecha posterior
    const signedDocs = allExistingDocs.filter(d => d && d.type === 'factura' && d.hash);
    let maxSignedMs = 0;
    signedDocs.forEach(sd => {
      const sdObj = typeof parseDateToObj === 'function' ? parseDateToObj(sd.fecha) : null;
      const ms = sdObj ? sdObj.getTime() : 0;
      if (ms > maxSignedMs) maxSignedMs = ms;
    });
    const cobroObj = typeof parseDateToObj === 'function' ? parseDateToObj(fechaFormatted) : null;
    const cobroMs = cobroObj ? cobroObj.getTime() : 0;
    const issueFecha = (maxSignedMs > 0 && cobroMs > 0 && cobroMs < maxSignedMs)
      ? (typeof getTodayDateStr === 'function' ? getTodayDateStr() : fechaFormatted)
      : fechaFormatted;

    const metodoLabels = {
      transferencia: 'Transferencia bancaria',
      tarjeta: 'Tarjeta / TPV',
      bizum: 'Bizum',
      efectivo: 'Efectivo / Metálico'
    };
    const metodoLabel = metodoLabels[metodoPago] || metodoPago;
    const pctLabel = targetPct > 0 ? `${targetPct}%` : 'a cuenta';

    const antPartidas = breakdown.buckets.length > 1
      ? breakdown.buckets.map(b => ({
          desc: `Anticipo a cuenta (${pctLabel}) s/ Presupuesto Nº ${pres.num || 'S/N'}${pres.concepto ? ' - ' + pres.concepto : ''} [Base al ${b.rate}%]`,
          cant: 1,
          unidad: 'uds',
          precio: b.base,
          iva: Number(b.rate)
        }))
      : [{
          desc: `Anticipo a cuenta (${pctLabel}) s/ Presupuesto Nº ${pres.num || 'S/N'}${pres.concepto ? ' - ' + pres.concepto : ''}`,
          cant: 1,
          unidad: 'uds',
          precio: breakdown.base,
          iva: Number(breakdown.mainIvaRate)
        }];

    const nextTs = typeof getNextMonotonicSifTimestamp === 'function'
      ? await getNextMonotonicSifTimestamp(allExistingDocs)
      : Date.now();

    facturaAnticipo = {
      type: 'factura',
      isRectificativa: false,
      isAnticipo: true,
      anticipoPct: targetPct,
      sourcePresupuestoId: pres.id,
      sourcePresupuestoNum: pres.num || '',
      num: suggestedNum,
      fecha: issueFecha,
      fechaCobro: fechaFormatted,
      fechaOperacion: fechaFormatted,
      cliente: pres.cliente || '',
      dni: pres.dni || '',
      direccion: pres.direccion || '',
      contacto: pres.contacto || '',
      concepto: `Anticipo (${pctLabel}) - Presupuesto ${pres.num || ''}${pres.concepto ? ': ' + pres.concepto : ''}`.trim(),
      vencimiento: fechaIso,
      partidas: antPartidas,
      ivaRate: Number(breakdown.mainIvaRate),
      irpfRate: Number(breakdown.irpfRate),
      irpfAmt: breakdown.irpfAmt,
      reagpCompensacionRate: Number(breakdown.reagpRate),
      reagpCompensacionAmt: breakdown.reagpAmt,
      anticipoRate: 0,
      isRecurrent: false,
      conds: `Factura de anticipo a cuenta (Art. 75.Dos Ley 37/1992 IVA) correspondiente al Presupuesto Nº ${pres.num || 'S/N'} (${pres.fecha || ''}). Cobrado mediante ${metodoLabel} el ${fechaFormatted}.`,
      banco: pres.banco || prof.banco || '',
      titular: pres.titular || prof.titular || '',
      iban: pres.iban || prof.iban || '',
      swift: pres.swift || prof.swift || '',
      bizumPhone: pres.bizumPhone || prof.bizumPhone || '',
      bizumEnabled: Boolean(pres.bizumEnabled || prof.bizumEnabled),
      exencionIvaKey: pres.exencionIvaKey || '',
      exencionIvaCustomText: pres.exencionIvaCustomText || '',
      exencionIvaMotivo: pres.exencionIvaMotivo || '',
      ossCountry: pres.ossCountry || '',
      isOssSale: Boolean(pres.isOssSale),
      metodoPago,
      bruto: breakdown.base,
      ivaAmt: breakdown.ivaAmt,
      total: breakdown.total,
      status: 'cobrada',
      timestamp: nextTs
    };

    newInvoiceId = await saveToDB(facturaAnticipo);
    if (!facturaAnticipo.id && newInvoiceId) facturaAnticipo.id = newInvoiceId;
  }

  const anticipoEntry = {
    id: Date.now(),
    fecha: fechaFormatted,
    fechaIso,
    pct: targetPct,
    total: breakdown.total,
    base: breakdown.base,
    ivaAmt: breakdown.ivaAmt,
    irpfAmt: breakdown.irpfAmt,
    ivaRate: Number(breakdown.mainIvaRate),
    ivaBreakdown: breakdown.buckets,
    metodoPago,
    modalidad,
    invoiceId: newInvoiceId || null,
    invoiceNum: facturaAnticipo ? facturaAnticipo.num : ''
  };

  pres.anticipos = Array.isArray(pres.anticipos) ? [...pres.anticipos, anticipoEntry] : [anticipoEntry];
  await saveToDB(pres);

  if (typeof updateDashboard === 'function') await updateDashboard();
  if (typeof renderHistorial === 'function') await renderHistorial();

  return { presupuesto: pres, anticipoEntry, facturaAnticipo };
}

async function confirmRegistrarAnticipo() {
  const idEl = document.getElementById('anticipo-target-id');
  const pctEl = document.getElementById('anticipo-pct-input');
  const amtEl = document.getElementById('anticipo-amount-input');
  const fechaEl = document.getElementById('anticipo-fecha-input');
  const metodoEl = document.getElementById('anticipo-metodo-select');
  const radTes = document.getElementById('anticipo-modalidad-tesoreria');

  if (!idEl || !idEl.value) return;
  const presId = Number(idEl.value) || idEl.value;
  const pct = parseFloat(pctEl ? pctEl.value : 0) || 0;
  const amount = parseFloat(amtEl ? amtEl.value : 0) || 0;
  const fecha = fechaEl ? fechaEl.value : '';
  const metodoPago = metodoEl ? metodoEl.value : 'transferencia';
  const modalidad = (radTes && radTes.checked) ? 'tesoreria' : 'factura';

  if (amount <= 0) {
    alert('Introduce un porcentaje o importe de anticipo mayor que 0 €.');
    if (pctEl) pctEl.focus();
    return;
  }

  try {
    const res = await registrarAnticipoPresupuesto(presId, {
      pct,
      amount,
      fecha,
      metodoPago,
      modalidad
    });
    closeRegistrarAnticipoModal();
    if (typeof showToast === 'function') {
      if (res.facturaAnticipo) {
        showToast(`💰 Factura de Anticipo ${res.facturaAnticipo.num} emitida (${eur(res.anticipoEntry.total)} €)`);
      } else {
        showToast(`💰 Adelanto en tesorería (${eur(res.anticipoEntry.total)} €) registrado en Presupuesto ${res.presupuesto.num}`);
      }
    }
  } catch (err) {
    alert(err && err.message ? err.message : 'No se pudo registrar el anticipo.');
  }
}

async function buildFacturaFinalFromPresupuesto(id) {
  const pres = await getFromDB(id);
  if (!pres) return null;
  const docs = await getAllFromDB();
  const antSummary = getPresupuestoAnticiposSummary(pres, docs);

  const doc = JSON.parse(JSON.stringify(pres));
  delete doc.id;
  delete doc.hash;
  delete doc.prevHash;
  delete doc.anticipos;

  doc.type = 'factura';
  doc.status = 'pendiente';
  doc.isRecurrent = false;
  doc.isAnticipo = false;
  doc.sourcePresupuestoId = pres.id;
  doc.sourcePresupuestoNum = pres.num || '';

  doc.num = typeof getSuggestedOrdinaryInvoiceNumber === 'function'
    ? await getSuggestedOrdinaryInvoiceNumber()
    : `F-${typeof getMonthYearStr === 'function' ? getMonthYearStr() : '2026'}-001`;
  doc.fecha = typeof getTodayDateStr === 'function' ? getTodayDateStr() : formatDateToESWithSpaces(new Date());
  doc.conds = typeof DEF_COND_FACT !== 'undefined' ? DEF_COND_FACT : '';

  if (!Array.isArray(doc.partidas)) doc.partidas = [];
  const mainIvaRate = getMainIvaRateFromPartidas(doc.partidas, doc.ivaRate !== undefined ? doc.ivaRate : 21);

  const tesoreriaNotes = [];
  let totalTesoreriaPaid = 0;

  antSummary.anticipos.forEach(ant => {
    if (!ant || (parseFloat(ant.total) || 0) <= 0) return;
    if (ant.modalidad === 'factura') {
      const refFactura = ant.invoiceNum ? `Factura ${ant.invoiceNum}` : 'Factura de Anticipo';
      if (Array.isArray(ant.ivaBreakdown) && ant.ivaBreakdown.length > 1) {
        ant.ivaBreakdown.forEach(b => {
          const bBase = roundAnticipo2(b.base);
          if (bBase > 0) {
            doc.partidas.push({
              desc: `(-) Deducción por anticipo cobrado (${refFactura} / Fecha ${ant.fecha}) [IVA ${b.rate}%]`,
              cant: 1,
              unidad: 'uds',
              precio: -bBase,
              iva: Number(b.rate),
              isAnticipoDeduction: true,
              anticipoInvoiceNum: ant.invoiceNum || '',
              anticipoInvoiceId: ant.invoiceId || null
            });
          }
        });
      } else {
        const antBase = roundAnticipo2(ant.base);
        const antRate = ant.ivaRate !== undefined ? Number(ant.ivaRate) : mainIvaRate;
        if (antBase > 0) {
          doc.partidas.push({
            desc: `(-) Deducción por anticipo cobrado (${refFactura} / Fecha ${ant.fecha})`,
            cant: 1,
            unidad: 'uds',
            precio: -antBase,
            iva: antRate,
            isAnticipoDeduction: true,
            anticipoInvoiceNum: ant.invoiceNum || '',
            anticipoInvoiceId: ant.invoiceId || null
          });
        }
      }
    } else {
      const tAmt = roundAnticipo2(ant.total);
      if (tAmt > 0) {
        totalTesoreriaPaid = roundAnticipo2(totalTesoreriaPaid + tAmt);
        const fmtAmt = typeof eur === 'function' ? eur(tAmt) : tAmt.toFixed(2);
        tesoreriaNotes.push(`Tesorería ${ant.fecha}: -${fmtAmt} €`);
      }
    }
  });

  // Recalcular totales netos combinando partidas originales y deducciones de anticipo
  const ivaGroups = {};
  const accumulateNetLine = (item) => {
    const base = typeof getLineNetSubtotal === 'function'
      ? getLineNetSubtotal(item)
      : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
        ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
        : (parseFloat(item.precio) || 0));
    const rate = item.iva !== undefined && item.iva !== null && !isNaN(parseFloat(item.iva)) ? Number(item.iva) : mainIvaRate;
    ivaGroups[rate] = (ivaGroups[rate] || 0) + base;
  };
  doc.partidas.forEach(p => {
    if (!p) return;
    if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
      p.subpartidas.forEach(accumulateNetLine);
    } else {
      accumulateNetLine(p);
    }
  });

  let bruto = 0;
  let ivaAmt = 0;
  Object.entries(ivaGroups).forEach(([rateStr, rawBase]) => {
    const roundedBase = roundAnticipo2(rawBase);
    bruto += roundedBase;
    ivaAmt += roundAnticipo2(roundedBase * parseFloat(rateStr) / 100);
  });
  bruto = roundAnticipo2(bruto);
  ivaAmt = roundAnticipo2(ivaAmt);
  const irpfR = parseFloat(doc.irpfRate) || 0;
  const irpfAmt = roundAnticipo2(bruto * irpfR / 100);
  const reagpR = parseFloat(doc.reagpCompensacionRate) || 0;
  const reagpAmt = reagpR > 0 ? roundAnticipo2(bruto * reagpR / 100) : 0;
  const total = roundAnticipo2(bruto + ivaAmt + reagpAmt - irpfAmt);

  doc.bruto = bruto;
  doc.ivaAmt = ivaAmt;
  doc.irpfAmt = irpfAmt;
  doc.reagpCompensacionAmt = reagpAmt;
  doc.total = total;

  if (totalTesoreriaPaid > 0) {
    doc.pagadoACuenta = totalTesoreriaPaid;
    doc.paidAmount = totalTesoreriaPaid;
    doc.pendientePago = Math.max(0, roundAnticipo2(total - totalTesoreriaPaid));
    doc.anticiposTesoreria = antSummary.anticipos.filter(a => a.modalidad !== 'factura');
    const fmtEur = (v) => typeof eur === 'function' ? eur(v) : Number(v).toFixed(2);
    doc.conds = `${doc.conds ? doc.conds + '\n\n' : ''}Entregas a cuenta en tesorería ya cobradas: ${fmtEur(totalTesoreriaPaid)} € (${tesoreriaNotes.join('; ')}). Importe neto pendiente de liquidar: ${fmtEur(doc.pendientePago)} €.`.trim();
  } else {
    delete doc.pagadoACuenta;
    delete doc.paidAmount;
    delete doc.pendientePago;
    delete doc.anticiposTesoreria;
  }

  const efectivoPendiente = doc.pendientePago !== undefined ? doc.pendientePago : doc.total;
  if (efectivoPendiente <= 0.005) {
    doc.status = 'cobrada';
  }

  return doc;
}

async function convertirAFactura(id) {
  const doc = await buildFacturaFinalFromPresupuesto(id);
  if (!doc) return;

  window.pendingPresupuestoIdToInvoice = doc.sourcePresupuestoId;
  window.pendingPresupuestoNumToInvoice = doc.sourcePresupuestoNum || '';
  window.pendingPresupuestoPagadoACuenta = parseFloat(doc.pagadoACuenta || doc.paidAmount) || 0;
  window.pendingPresupuestoAnticiposTesoreria = Array.isArray(doc.anticiposTesoreria) ? doc.anticiposTesoreria : null;

  pushViewToHistory('editor');
  hideAllViews();
  const viewEditor = document.getElementById('view-editor');
  if (viewEditor) {
    viewEditor.classList.add('v2-open');
    viewEditor.classList.add('active');
    viewEditor.style.display = 'flex';
  }
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  setHeaderSubtitle('header_editing_invoice', 'Nueva Factura (desde Presup.)');

  if (typeof setDocMode === 'function') {
    await setDocMode('factura');
  } else {
    currentDocMode = 'factura';
    const btnPres = document.getElementById('btn-pres');
    const btnFact = document.getElementById('btn-fact');
    if (btnPres) btnPres.style.display = 'none';
    if (btnFact) btnFact.style.display = 'flex';
  }

  currentDocId = null;
  currentStatus = doc.status || 'pendiente';

  populateForm(doc);
  if (typeof showToast === 'function' && (doc.partidas.some(p => p.isAnticipoDeduction) || (doc.pagadoACuenta || 0) > 0)) {
    showToast('💰 Anticipos previos deducidos automáticamente en la factura final');
  }
}

function closeArt80RecoveryModal() {
  const modal = document.getElementById('modal-art80-recovery');
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove('active');
  }
}

async function openArt80RecoveryAssistant(id) {
  const doc = await getFromDB(id);
  if (!doc) return;

  const modal = document.getElementById('modal-art80-recovery');
  const body = document.getElementById('art80-modal-body');
  if (!modal || !body) return;

  const daysElapsed = typeof getDaysSinceInvoice === 'function' ? getDaysSinceInvoice(doc.fecha) : 180;
  const nextNum = await getNextRectificativaNumber();

  body.innerHTML = `
    <!-- Resumen de Factura Impagada -->
    <div style="background:var(--bg-input); border:1px solid var(--border-color); border-radius:10px; padding:14px; margin-bottom:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <span style="font-weight:800; font-size:14px; color:var(--text-main);">Factura ${esc(doc.num)}</span>
        <span style="font-size:11px; padding:3px 8px; background:rgba(239, 68, 68, 0.15); color:#dc2626; border-radius:4px; font-weight:700;">
           Antigüedad: ${daysElapsed} días (≥ 180 días)
        </span>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:6px; font-size:12px; color:var(--text-dim);">
        <div><strong>Cliente:</strong> ${esc(doc.cliente || 'Sin cliente')}</div>
        <div><strong>NIF/CIF:</strong> ${esc(doc.dni || '—')}</div>
        <div><strong>Fecha Emisión:</strong> ${esc(doc.fecha)}</div>
        <div><strong>Base Imponible:</strong> ${eur(doc.bruto)} €</div>
      </div>
      <div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--border-color); display:flex; justify-content:space-between; align-items:center;">
        <span style="font-size:13px; font-weight:700; color:var(--text-main);">Cuota de IVA a recuperar:</span>
        <span style="font-size:16px; font-weight:900; color:var(--success);">+${eur(doc.ivaAmt)} €</span>
      </div>
    </div>

    <!-- Requisitos Legales Obligatorios (Art. 80.Cuatro LIVA) -->
    <div style="background:rgba(54, 122, 161, 0.08); border-left:4px solid var(--primary); border-radius:8px; padding:12px; margin-bottom:16px; font-size:12px; line-height:1.45; color:var(--text-main);">
      <strong style="color:var(--primary); display:flex; align-items:center; gap:6px; margin-bottom:6px; font-size:12.5px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-scale"/></svg> Requisitos del Art. 80.Cuatro de la Ley 37/1992 del IVA:</strong>
      <ul style="margin:0 0 0 16px; padding:0; display:flex; flex-direction:column; gap:4px;">
        <li>Han transcurrido <strong>más de 6 meses (180 días)</strong> desde el devengo sin haber cobrado la factura (Cumplido).</li>
        <li>El cobro ha sido instado mediante <strong>reclamación fehaciente</strong> (requerimiento notarial, demanda judicial o burofax certificado).</li>
        <li>Dispones del plazo de <strong>1 mes</strong> desde la emisión de esta factura rectificativa para presentar la comunicación preceptiva a la Agencia Tributaria.</li>
      </ul>
    </div>

    <!-- Checkbox de Verificación -->
    <label style="display:flex; align-items:flex-start; gap:10px; background:var(--bg-input); border:1px solid var(--border-color); border-radius:8px; padding:12px; margin-bottom:16px; cursor:pointer; font-size:12px; line-height:1.4; color:var(--text-main);">
      <input type="checkbox" id="art80-chk-req" style="margin-top:2px; transform:scale(1.2); accent-color:var(--primary);" onchange="document.getElementById('btn-confirm-art80').disabled = !this.checked;" />
      <span>Confirmo que la factura está impagada, cumple más de 6 meses de antigüedad y se ha procedido a la <strong>reclamación fehaciente/judicial</strong> de su cobro conforme al Art. 80.Cuatro de la Ley del IVA.</span>
    </label>

    <!-- Previsualización de Factura Rectificativa -->
    <div style="background:var(--bg-card); border:1px dashed var(--border-color); border-radius:8px; padding:12px; margin-bottom:18px; font-size:11.5px; line-height:1.4; color:var(--text-dim);">
      <div style="font-weight:700; color:var(--text-main); margin-bottom:4px; display:flex; align-items:center; gap:6px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-text"/></svg> <span>Datos de la Factura Rectificativa a emitir:</span></div>
      <div>• <strong>Serie y Número:</strong> <span style="color:var(--primary); font-weight:700;">${nextNum}</span> (Serie rectificativa independiente)</div>
      <div>• <strong>Base Rectificada:</strong> -${eur(doc.bruto)} € | <strong>IVA Rectificado:</strong> -${eur(doc.ivaAmt)} €</div>
      <div style="margin-top:4px;">• <strong>Cláusula Legal Preceptiva:</strong> <em>"Factura rectificativa emitida al amparo del Art. 80.Cuatro de la Ley 37/1992 del IVA para la modificación de la base imponible por crédito incobrable correspondiente a la Factura original Nº ${esc(doc.num)} de fecha ${esc(doc.fecha)}."</em></div>
    </div>

    <!-- Botones de Acción -->
    <button id="btn-confirm-art80" class="h-btn primary" disabled onclick="executeArt80Recovery(${doc.id})" style="width:100%; padding:12px; font-weight:800; font-size:14px; background:linear-gradient(135deg, #10b981, #059669); color:#fff; border:none; border-radius:8px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px;">
      <svg class="ag-icon ag-icon-sm" style="color:#fff;"><use href="#ag-icon-check"/></svg> Emitir Factura Rectificativa y Recuperar ${eur(doc.ivaAmt)} € de IVA
    </button>
    <button class="h-btn secondary" onclick="closeArt80RecoveryModal()" style="width:100%; margin-top:8px;">Cancelar</button>
  `;

  modal.style.display = 'flex';
  modal.classList.add('active');
}

async function executeArt80Recovery(id) {
  const doc = await getFromDB(id);
  if (!doc) return;

  const chk = document.getElementById('art80-chk-req');
  if (chk && !chk.checked) {
    alert('Por favor, confirma que se han cumplido los requisitos legales de reclamación fehaciente marcando la casilla.');
    return;
  }

  const rect = JSON.parse(JSON.stringify(doc));
  delete rect.id;
  delete rect.hash;
  delete rect.prevHash;

  rect.type = 'factura';
  rect.isRectificativa = true;
  rect.rectificativaMorosidad = true;
  rect.rectifiedInvoice = doc.num;
  rect.rectifiedDate = doc.fecha;
  rect.status = 'pendiente';
  rect.isRecurrent = false;
  rect.fecha = getTodayDateStr();
  rect.timestamp = Date.now();

  // Invert prices to negative
  if (Array.isArray(rect.partidas)) {
    rect.partidas.forEach(p => {
      const precio = parseFloat(p.precio) || 0;
      p.precio = -Math.abs(precio);
      if (Array.isArray(p.subpartidas)) {
        p.subpartidas.forEach(sub => {
          const subPrice = parseFloat(sub.precio) || 0;
          sub.precio = -Math.abs(subPrice);
        });
      }
    });
  }

  rect.num = await getNextRectificativaNumber();
  rect.concepto = `Factura Rectificativa por Morosidad (Art. 80.Cuatro LIVA) - Anulación de ${doc.num}`;
  
  const legalClauseArt80 = `Factura rectificativa emitida al amparo del Art. 80.Cuatro de la Ley 37/1992 del IVA para la modificación de la base imponible por crédito incobrable correspondiente a la Factura original Nº ${doc.num} de fecha ${doc.fecha}.`;
  rect.conds = legalClauseArt80;
  rect.legalClauseArt80 = legalClauseArt80;

  // Recalculate totals
  let bruto = 0;
  let ivaAmt = 0;
  const accumulateMorosidadItem = (item) => {
    const base = typeof getLineNetSubtotal === 'function'
      ? getLineNetSubtotal(item)
      : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
        ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
        : (parseFloat(item.precio) || 0));
    const rate = item.iva !== undefined ? item.iva : (rect.ivaRate !== undefined ? rect.ivaRate : 21);
    const roundedBase = Math.round((base + Number.EPSILON) * 100) / 100;
    bruto += roundedBase;
    let groupIvaAmt = roundedBase * rate / 100;
    groupIvaAmt = Math.round((groupIvaAmt + Number.EPSILON) * 100) / 100;
    ivaAmt += groupIvaAmt;
  };
  rect.partidas.forEach(p => {
    if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
      p.subpartidas.forEach(accumulateMorosidadItem);
    } else {
      accumulateMorosidadItem(p);
    }
  });

  bruto = Math.round((bruto + Number.EPSILON) * 100) / 100;
  ivaAmt = Math.round((ivaAmt + Number.EPSILON) * 100) / 100;
  const irpfRate = rect.irpfRate !== undefined ? rect.irpfRate : 0;
  let irpfAmt = bruto * irpfRate / 100;
  irpfAmt = Math.round((irpfAmt + Number.EPSILON) * 100) / 100;

  rect.bruto = bruto;
  rect.ivaAmt = ivaAmt;
  rect.irpfAmt = irpfAmt;
  rect.total = Math.round((bruto + ivaAmt - irpfAmt + Number.EPSILON) * 100) / 100;

  // Mark original invoice as rectificada por morosidad
  doc.rectificadaPorMorosidad = true;
  doc.rectificativaNum = rect.num;
  await saveToDB(doc);

  const newId = await saveToDB(rect);
  closeArt80RecoveryModal();
  await renderHistorial();

  alert(`Factura Rectificativa ${rect.num} generada correctamente.\n\nSe ha anulado la cuota de IVA de ${eur(Math.abs(ivaAmt))} € que se deducirá/compensará automáticamente en tu próximo Modelo 303.\n\nRecuerda remitir una copia de esta factura al cliente deudor y presentar la comunicación a la AEAT dentro del plazo de 1 mes.`);
}

// =========================================================================
// RESUMEN GRÁFICO DE VENTAS Y ESTADO DE COBROS (HEMICICLO INTERACTIVO)
// =========================================================================
let ventasHemicicloSlices = [];
let ventasHemicicloHoveredIdx = -1;

function updateVentasSummary(docs) {
  const container = document.getElementById('ventas-summary-card');
  if (!container) return;

  const hideCobradasEl = document.getElementById('ventas-hide-cobradas');
  const savedHide = localStorage.getItem('autogest_ventas_hide_cobradas');
  const hideCobradas = hideCobradasEl ? hideCobradasEl.checked : (savedHide === 'true');
  if (hideCobradasEl && hideCobradasEl.checked !== hideCobradas) {
    hideCobradasEl.checked = hideCobradas;
  }

  // Restore collapsed state if applicable (V3: collapsed by default)
  const savedVentasColl = localStorage.getItem('autogest_ventas_chart_collapsed');
  const isCollapsed = savedVentasColl === null ? true : savedVentasColl === 'true';
  const contentEl = document.getElementById('ventas-breakdown-content');
  const toggleBtn = document.getElementById('ventas-chart-toggle-btn');
  if (contentEl) contentEl.style.display = isCollapsed ? 'none' : 'block';
  if (toggleBtn) toggleBtn.textContent = isCollapsed ? 'Ver gráfico ▾' : 'Ocultar ▲';

  // Aggregate document totals
  let cobradasTotal = 0, cobradasCount = 0;
  let pendientesTotal = 0, pendientesCount = 0;
  let vencidasTotal = 0, vencidasCount = 0;
  let presupuestosTotal = 0, presupuestosCount = 0;

  let ordinariasTotal = 0, ordinariasBase = 0, ordinariasIva = 0, ordinariasCount = 0;
  let rectificacionesTotal = 0, rectificacionesBase = 0, rectificacionesIva = 0, rectificacionesCount = 0;

  (docs || []).forEach(doc => {
    if (doc.status === 'archivado' || doc.isOmitted) return;
    const total = parseFloat(doc.total) || 0;
    const base = parseFloat(doc.bruto) || 0;
    const iva = parseFloat(doc.ivaAmt) || 0;

    if (doc.type === 'factura') {
      const isRect = (typeof isDocRectificativa === 'function' ? isDocRectificativa(doc) : false) || (doc.num || '').startsWith('R-') || (total < 0);
      if (isRect) {
        rectificacionesTotal += total;
        rectificacionesBase += base;
        rectificacionesIva += iva;
        rectificacionesCount++;
      } else {
        ordinariasTotal += total;
        ordinariasBase += base;
        ordinariasIva += iva;
        ordinariasCount++;
      }

      if (doc.status === 'cobrada') {
        cobradasTotal += total;
        cobradasCount++;
      } else if (doc.status === 'pendiente') {
        const paidPart = Math.min(total, Math.max(0, parseFloat(doc.paidAmount || doc.pagadoACuenta) || 0));
        const pendingPart = Math.max(0, Math.round((total - paidPart + Number.EPSILON) * 100) / 100);
        if (paidPart > 0) {
          cobradasTotal += paidPart;
        }
        if (pendingPart > 0) {
          if (isInvoiceOverdue(doc)) {
            vencidasTotal += pendingPart;
            vencidasCount++;
          } else {
            pendientesTotal += pendingPart;
            pendientesCount++;
          }
        }
      }
    } else if (doc.type === 'presupuesto') {
      if (doc.status === 'pendiente' && !doc.isNested) {
        presupuestosTotal += total;
        presupuestosCount++;
      }
    }
  });

  const netoRealTotal = Math.round((ordinariasTotal + rectificacionesTotal + Number.EPSILON) * 100) / 100;
  const netoRealBase = Math.round((ordinariasBase + rectificacionesBase + Number.EPSILON) * 100) / 100;
  const netoRealIva = Math.round((ordinariasIva + rectificacionesIva + Number.EPSILON) * 100) / 100;

  const slices = [];
  
  if (!hideCobradas && cobradasTotal > 0) {
    slices.push({
      id: 'cobradas',
      name: 'Facturas Cobradas',
      value: cobradasTotal,
      count: cobradasCount,
      color: '#10b981', // Verde éxito
      filterVal: 'cobradas'
    });
  }

  if (pendientesTotal > 0) {
    slices.push({
      id: 'pendientes',
      name: 'En plazo (Pendientes)',
      value: pendientesTotal,
      count: pendientesCount,
      color: '#f59e0b', // Ámbar advertencia
      filterVal: 'pendientes'
    });
  }

  if (vencidasTotal > 0) {
    slices.push({
      id: 'vencidas',
      name: 'Facturas Vencidas',
      value: vencidasTotal,
      count: vencidasCount,
      color: '#ef4444', // Rojo peligro
      filterVal: 'vencidas'
    });
  }

  if (presupuestosTotal > 0) {
    slices.push({
      id: 'presupuestos',
      name: 'Presupuestos en curso',
      value: presupuestosTotal,
      count: presupuestosCount,
      color: '#8b5cf6', // Violeta oportunidades
      filterVal: 'presupuestos'
    });
  }

  const grandTotal = slices.reduce((acc, s) => acc + s.value, 0);
  slices.forEach(s => {
    s.pct = grandTotal > 0 ? (s.value / grandTotal) * 100 : 0;
  });

  ventasHemicicloSlices = slices;

  // Center display update
  const totalEl = document.getElementById('ventas-hemiciclo-total');
  const labelEl = document.getElementById('ventas-hemiciclo-label');
  const eurFormat = (val) => typeof eur === 'function' ? eur(val) : Number(val || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (totalEl) {
    if (hideCobradas) {
      const pendingSum = pendientesTotal + vencidasTotal;
      totalEl.textContent = eurFormat(pendingSum) + ' €';
    } else {
      const invoicedSum = cobradasTotal + pendientesTotal + vencidasTotal;
      totalEl.textContent = eurFormat(invoicedSum) + ' €';
    }
  }

  if (labelEl) {
    if (hideCobradas) {
      if ((pendientesTotal + vencidasTotal) === 0 && presupuestosTotal === 0) {
        labelEl.textContent = '¡Al día! Sin cobros pendientes';
      } else {
        labelEl.textContent = 'Pendiente de Cobro';
      }
    } else {
      labelEl.textContent = rectificacionesCount > 0 ? 'Total Neto Facturado' : 'Total Facturado';
    }
  }

  // Draw chart
  const canvas = document.getElementById('ventas-hemiciclo-canvas');
  if (canvas) {
    drawVentasHemiciclo(canvas, slices, grandTotal, -1);
    initVentasHemicicloEvents();
  }

  // Render interactive legend pills
  renderVentasLegend({
    cobradas: { total: cobradasTotal, count: cobradasCount, hidden: hideCobradas },
    pendientes: { total: pendientesTotal, count: pendientesCount },
    vencidas: { total: vencidasTotal, count: vencidasCount },
    presupuestos: { total: presupuestosTotal, count: presupuestosCount },
    rectificaciones: { total: rectificacionesTotal, count: rectificacionesCount }
  });

  // Render explicit net sales breakdown (Ordinarias vs Rectificaciones vs Neto Real)
  const netBreakdownEl = document.getElementById('ventas-net-breakdown');
  if (netBreakdownEl) {
    netBreakdownEl.innerHTML = `
      <div style="margin-top: 10px; padding: 10px 12px; background: var(--bg-input); border: 1px solid var(--border-color); border-radius: 8px; font-size: 11.5px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; font-weight: 700; color: var(--text-dim); text-transform: uppercase; font-size: 10px; letter-spacing: 0.5px;">
          <span>Desglose de Ventas del Período</span>
          <span style="color: var(--primary); font-weight: 800;">Balance Fiscal Real</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 8px;">
          <!-- Ordinarias -->
          <div style="background: var(--bg-card); padding: 8px 10px; border-radius: 6px; border-left: 3px solid #10b981;">
            <div style="color: var(--text-dim); font-size: 10px; font-weight:600;">Facturas Ordinarias (${ordinariasCount})</div>
            <div style="font-weight: 800; font-size: 13px; color: #10b981;">+${eurFormat(ordinariasTotal)} €</div>
            <div style="font-size: 9.5px; color: var(--text-secondary); margin-top:2px;">Base: ${eurFormat(ordinariasBase)} € · IVA: ${eurFormat(ordinariasIva)} €</div>
          </div>
          <!-- Rectificaciones / Abonos -->
          <div style="background: var(--bg-card); padding: 8px 10px; border-radius: 6px; border-left: 3px solid #ef4444;">
            <div style="color: var(--text-dim); font-size: 10px; font-weight:600;">Abonos / Rectificaciones (${rectificacionesCount})</div>
            <div style="font-weight: 800; font-size: 13px; color: #ef4444;">${eurFormat(rectificacionesTotal)} €</div>
            <div style="font-size: 9.5px; color: var(--text-secondary); margin-top:2px;">Base: ${eurFormat(rectificacionesBase)} € · IVA: ${eurFormat(rectificacionesIva)} €</div>
          </div>
          <!-- Total Neto Real -->
          <div style="background: var(--bg-card); padding: 8px 10px; border-radius: 6px; border-left: 3px solid var(--primary);">
            <div style="color: var(--text-dim); font-size: 10px; font-weight:700;">Total Neto Real</div>
            <div style="font-weight: 900; font-size: 13.5px; color: var(--text-main);">${eurFormat(netoRealTotal)} €</div>
            <div style="font-size: 9.5px; color: var(--text-secondary); margin-top:2px;">Base: ${eurFormat(netoRealBase)} € · IVA: ${eurFormat(netoRealIva)} €</div>
          </div>
        </div>
      </div>
    `;
  }

  // V3 Pulse Bar
  const pulseTotalEl = document.getElementById('v3-ventas-pulse-total');
  const pulseTrackEl = document.getElementById('v3-ventas-pulse-track');
  const pulseMetaEl = document.getElementById('v3-ventas-pulse-meta');
  const invoicedSum = cobradasTotal + pendientesTotal + vencidasTotal;
  const shownSum = hideCobradas ? (pendientesTotal + vencidasTotal) : invoicedSum;
  if (pulseTotalEl) pulseTotalEl.textContent = eurFormat(shownSum) + ' €';
  if (pulseMetaEl) pulseMetaEl.textContent = `Cobrado ${eurFormat(cobradasTotal)} € · Pendiente ${eurFormat(pendientesTotal + vencidasTotal)} €`;
  if (pulseTrackEl) {
    if (invoicedSum > 0) {
      const pPaid = (cobradasTotal / invoicedSum) * 100;
      const pPend = (pendientesTotal / invoicedSum) * 100;
      const pOver = (vencidasTotal / invoicedSum) * 100;
      pulseTrackEl.innerHTML = `<span class="v3-pulse-seg v3-pulse-seg--paid" style="width:${pPaid.toFixed(1)}%"></span><span class="v3-pulse-seg v3-pulse-seg--pending" style="width:${pPend.toFixed(1)}%"></span><span class="v3-pulse-seg v3-pulse-seg--overdue" style="width:${pOver.toFixed(1)}%"></span>`;
    } else {
      pulseTrackEl.innerHTML = '';
    }
  }
}

function drawVentasHemiciclo(canvas, slices, grandTotal, hoveredIdx = -1) {
  if (!canvas || typeof canvas.getContext !== 'function') return;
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
    ctx.beginPath();
    ctx.arc(cx, cy, baseR, Math.PI, 2 * Math.PI, false);
    ctx.arc(cx, cy, innerR, 2 * Math.PI, Math.PI, true);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.restore();
    return;
  }

  let currentAngle = Math.PI;
  const totalAngle = Math.PI;
  const gap = slices.length > 1 ? 0.025 : 0;

  slices.forEach((slice, idx) => {
    const isHovered = (idx === hoveredIdx);
    const sliceAngle = (slice.value / grandTotal) * totalAngle;
    const startA = currentAngle + (gap / 2);
    const endA = currentAngle + sliceAngle - (gap / 2);
    const outerR = isHovered ? baseR + 6 : baseR;
    const inR = isHovered ? innerR - 2 : innerR;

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

function initVentasHemicicloEvents() {
  const canvas = document.getElementById('ventas-hemiciclo-canvas');
  if (!canvas || !canvas.dataset || canvas.dataset.hasEvents) return;
  canvas.dataset.hasEvents = 'true';

  canvas.addEventListener('mousemove', (e) => {
    if (!ventasHemicicloSlices || ventasHemicicloSlices.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const cx = 180;
    const cy = 151;
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);

    let foundIdx = -1;
    if (dy <= 0 && dist >= 62 && dist <= 135) {
      let angle = Math.atan2(dy, dx);
      if (angle < 0) angle += 2 * Math.PI;
      foundIdx = ventasHemicicloSlices.findIndex(s => angle >= s.startAngle && angle <= s.endAngle);
    }

    if (foundIdx !== ventasHemicicloHoveredIdx) {
      ventasHemicicloHoveredIdx = foundIdx;
      drawVentasHemiciclo(canvas, ventasHemicicloSlices, ventasHemicicloSlices.reduce((a, b) => a + b.value, 0), ventasHemicicloHoveredIdx);
    }

    if (foundIdx !== -1 && tooltip) {
      const slice = ventasHemicicloSlices[foundIdx];
      const eurFormat = (val) => typeof eur === 'function' ? eur(val) : Number(val || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      
      const ttTitle = document.getElementById('ventas-hemiciclo-tt-title');
      const ttVal = document.getElementById('ventas-hemiciclo-tt-val');
      const ttPct = document.getElementById('ventas-hemiciclo-tt-pct');
      const ttCount = document.getElementById('ventas-hemiciclo-tt-count');

      if (ttTitle) ttTitle.textContent = slice.name;
      if (ttVal) {
        ttVal.textContent = eurFormat(slice.value) + ' €';
        ttVal.style.color = slice.color;
      }
      if (ttPct) ttPct.textContent = `${slice.pct.toFixed(1)}% del gráfico`;
      if (ttCount) ttCount.textContent = `${slice.count} ${slice.count === 1 ? 'documento' : 'documentos'}`;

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
    ventasHemicicloHoveredIdx = -1;
    if (tooltip) tooltip.style.display = 'none';
    if (canvas) {
      canvas.style.cursor = 'default';
      drawVentasHemiciclo(canvas, ventasHemicicloSlices, ventasHemicicloSlices.reduce((a, b) => a + b.value, 0), -1);
    }
  });

  canvas.addEventListener('click', () => {
    if (ventasHemicicloHoveredIdx !== -1 && ventasHemicicloSlices[ventasHemicicloHoveredIdx]) {
      const slice = ventasHemicicloSlices[ventasHemicicloHoveredIdx];
      if (slice.filterVal) {
        filterHistoryBySummary(slice.filterVal);
      }
    }
  });
}

function renderVentasLegend(stats) {
  const legendEl = document.getElementById('ventas-breakdown-legend');
  if (!legendEl) return;

  const eurFormat = (val) => typeof eur === 'function' ? eur(val) : Number(val || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  let html = '';

  // Cobradas badge
  html += `
    <div onclick="filterHistoryBySummary('cobradas')" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:5px 9px; border-radius:6px; background:var(--bg-input); border:1px solid ${stats.cobradas.hidden ? 'transparent' : 'rgba(16,185,129,0.3)'}; ${stats.cobradas.hidden ? 'opacity:0.55;' : ''} transition:all 0.15s;" title="Clic para filtrar facturas cobradas">
      <span style="width:8px; height:8px; border-radius:50%; background:#10b981; display:inline-block;"></span>
      <span style="font-weight:600; color:var(--text-main);">Cobradas:</span>
      <span style="color:#10b981; font-weight:700;">${eurFormat(stats.cobradas.total)} €</span>
      <span style="color:var(--text-dim); font-size:10px;">(${stats.cobradas.count})</span>
      ${stats.cobradas.hidden ? '<span style="font-size:9px; background:rgba(255,255,255,0.08); padding:1px 5px; border-radius:4px; color:var(--text-dim);">oculto</span>' : ''}
    </div>
  `;

  // Pendientes en plazo badge
  html += `
    <div onclick="filterHistoryBySummary('pendientes')" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:5px 9px; border-radius:6px; background:var(--bg-input); border:1px solid rgba(245,158,11,0.3); transition:all 0.15s;" title="Clic para filtrar facturas pendientes">
      <span style="width:8px; height:8px; border-radius:50%; background:#f59e0b; display:inline-block;"></span>
      <span style="font-weight:600; color:var(--text-main);">En plazo:</span>
      <span style="color:#f59e0b; font-weight:700;">${eurFormat(stats.pendientes.total)} €</span>
      <span style="color:var(--text-dim); font-size:10px;">(${stats.pendientes.count})</span>
    </div>
  `;

  // Vencidas badge
  const hasVencidas = stats.vencidas.count > 0;
  const vencidasBorder = hasVencidas ? '1px solid rgba(239,68,68,0.5)' : '1px solid rgba(239,68,68,0.2)';
  const vencidasBg = hasVencidas ? 'rgba(239,68,68,0.1)' : 'var(--bg-input)';
  html += `
    <div onclick="filterHistoryBySummary('vencidas')" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:5px 9px; border-radius:6px; background:${vencidasBg}; border:${vencidasBorder}; transition:all 0.15s;" title="Clic para filtrar facturas vencidas (mora)">
      <span style="width:8px; height:8px; border-radius:50%; background:#ef4444; display:inline-block;"></span>
      <span style="font-weight:600; color:${hasVencidas ? '#ef4444' : 'var(--text-main)'};">Vencidas:</span>
      <span style="color:#ef4444; font-weight:700;">${eurFormat(stats.vencidas.total)} €</span>
      <span style="color:${hasVencidas ? '#ef4444' : 'var(--text-dim)'}; font-size:10px; font-weight:700;">(${stats.vencidas.count})</span>
    </div>
  `;

  // Presupuestos badge
  html += `
    <div onclick="filterHistoryBySummary('presupuestos')" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:5px 9px; border-radius:6px; background:var(--bg-input); border:1px solid rgba(139,92,246,0.3); transition:all 0.15s;" title="Clic para filtrar presupuestos">
      <span style="width:8px; height:8px; border-radius:50%; background:#8b5cf6; display:inline-block;"></span>
      <span style="font-weight:600; color:var(--text-main);">Presupuestos:</span>
      <span style="color:#8b5cf6; font-weight:700;">${eurFormat(stats.presupuestos.total)} €</span>
      <span style="color:var(--text-dim); font-size:10px;">(${stats.presupuestos.count})</span>
    </div>
  `;

  legendEl.innerHTML = html;
}

function filterHistoryBySummary(filterType) {
  const filterSelect = document.getElementById('filter-history');
  if (!filterSelect) return;
  // If already active, clicking again clears back to 'all'
  if (filterSelect.value === filterType) {
    filterSelect.value = 'all';
  } else {
    filterSelect.value = filterType;
    if (filterType === 'vencidas') {
      const sortSelect = document.getElementById('sort-history');
      if (sortSelect) sortSelect.value = 'expiry-asc';
    }
  }
  renderHistorial();
}

function onVentasHideCobradasChange(checked) {
  localStorage.setItem('autogest_ventas_hide_cobradas', checked ? 'true' : 'false');
  renderHistorial();
}

function toggleVentasChartCollapse() {
  const contentEl = document.getElementById('ventas-breakdown-content');
  const toggleBtn = document.getElementById('ventas-chart-toggle-btn');
  if (!contentEl) return;
  const isCurrentlyCollapsed = contentEl.style.display === 'none';
  contentEl.style.display = isCurrentlyCollapsed ? 'block' : 'none';
  if (toggleBtn) toggleBtn.textContent = isCurrentlyCollapsed ? 'Ocultar ▲' : 'Ver gráfico ▾';
  localStorage.setItem('autogest_ventas_chart_collapsed', isCurrentlyCollapsed ? 'false' : 'true');
}

// Global exports
if (typeof window !== 'undefined') {
  window.openRectifyAssistant = openRectifyAssistant;
  window.closeRectifyAssistantModal = closeRectifyAssistantModal;
  window.confirmOneClickRectification = confirmOneClickRectification;
  window.executeOneClickCancellation = executeOneClickCancellation;
  window.openRectifyInEditor = openRectifyInEditor;
  window.openRectifyInEditorFromModal = openRectifyInEditorFromModal;
  window.rectifyInvoice = rectifyInvoice;
  window.getNextRectificativaNumber = getNextRectificativaNumber;
  window.openArt80RecoveryAssistant = openArt80RecoveryAssistant;
  window.closeArt80RecoveryModal = closeArt80RecoveryModal;
  window.executeArt80Recovery = executeArt80Recovery;
  window.getDaysSinceInvoice = getDaysSinceInvoice;
  window.isInvoiceOverdue = isInvoiceOverdue;
  window.updateVentasSummary = updateVentasSummary;
  window.drawVentasHemiciclo = drawVentasHemiciclo;
  window.initVentasHemicicloEvents = initVentasHemicicloEvents;
  window.renderVentasLegend = renderVentasLegend;
  window.filterHistoryBySummary = filterHistoryBySummary;
  window.onVentasHideCobradasChange = onVentasHideCobradasChange;
  window.toggleVentasChartCollapse = toggleVentasChartCollapse;
  window.toggleOmitInvoice = toggleOmitInvoice;
  window.detectInvoiceSequenceGaps = detectInvoiceSequenceGaps;
  window.getMainIvaRateFromPartidas = getMainIvaRateFromPartidas;
  window.calculateAnticipoTaxBreakdown = calculateAnticipoTaxBreakdown;
  window.getPresupuestoAnticiposSummary = getPresupuestoAnticiposSummary;
  window.openRegistrarAnticipoModal = openRegistrarAnticipoModal;
  window.closeRegistrarAnticipoModal = closeRegistrarAnticipoModal;
  window.setAnticipoModalPct = setAnticipoModalPct;
  window.setAnticipoModalRemaining = setAnticipoModalRemaining;
  window.onAnticipoModalidadChange = onAnticipoModalidadChange;
  window.syncAnticipoModalInputs = syncAnticipoModalInputs;
  window.registrarAnticipoPresupuesto = registrarAnticipoPresupuesto;
  window.confirmRegistrarAnticipo = confirmRegistrarAnticipo;
  window.buildFacturaFinalFromPresupuesto = buildFacturaFinalFromPresupuesto;
  window.convertirAFactura = convertirAFactura;
  window.previewPDFFromHistory = function(id) {
    if (typeof previewPDFDirectly === 'function') return previewPDFDirectly(id);
  };
}

// Auditoría de correlatividad y detección de huecos en series de facturación (Art. 6 RD 1619/2012)
function detectInvoiceSequenceGaps(invoices, seriesPrefix = '') {
  if (!Array.isArray(invoices) || invoices.length <= 1) {
    return { hasGaps: false, gaps: [], validCount: (invoices || []).length };
  }

  const matched = invoices
    .filter(d => d.type === 'factura' && !d.isOmitted)
    .map(d => {
      const numStr = (d.num || '').trim();
      const match = numStr.match(/^(.*?)(\d+)$/);
      if (!match) return null;
      return {
        id: d.id,
        num: numStr,
        prefix: match[1],
        seq: parseInt(match[2], 10),
        rawDigits: match[2].length,
        fecha: d.fecha
      };
    })
    .filter(Boolean);

  const byPrefix = {};
  matched.forEach(item => {
    if (seriesPrefix && item.prefix !== seriesPrefix) return;
    if (!byPrefix[item.prefix]) byPrefix[item.prefix] = [];
    byPrefix[item.prefix].push(item);
  });

  const allGaps = [];

  Object.keys(byPrefix).forEach(prefix => {
    const list = byPrefix[prefix].sort((a, b) => a.seq - b.seq);
    if (list.length <= 1) return;

    for (let i = 0; i < list.length - 1; i++) {
      const current = list[i].seq;
      const next = list[i + 1].seq;
      if (next > current + 1) {
        for (let missing = current + 1; missing < next; missing++) {
          const padded = String(missing).padStart(list[i].rawDigits, '0');
          allGaps.push({
            prefix,
            missingNumber: `${prefix}${padded}`,
            between: [list[i].num, list[i + 1].num]
          });
        }
      }
    }
  });

  return {
    hasGaps: allGaps.length > 0,
    gaps: allGaps,
    seriesChecked: Object.keys(byPrefix).length
  };
}

// --- [P-10] Cajón Plegable "Filtros ⚙️ (N)" en Barras de Herramientas (Mobile UX) ---
function countActiveToolbarFilters(scope) {
  const currentYear = String(new Date().getFullYear());
  let count = 0;

  if (scope === 'history') {
    const yearEl = document.getElementById('filter-history-year');
    const quarterEl = document.getElementById('filter-history-quarter');
    const filterEl = document.getElementById('filter-history');
    const sortEl = document.getElementById('sort-history');
    if (yearEl && yearEl.value && yearEl.value !== 'all' && yearEl.value !== currentYear) count++;
    if (quarterEl && quarterEl.value && quarterEl.value !== 'all') count++;
    if (filterEl && filterEl.value && filterEl.value !== 'all') count++;
    if (sortEl && sortEl.value && sortEl.value !== 'date-desc') count++;
  } else if (scope === 'gastos') {
    const yearEl = document.getElementById('filter-gasto-year');
    const quarterEl = document.getElementById('filter-gasto-quarter');
    const catEl = document.getElementById('filter-gasto-category');
    const statusVal = window.gastoStatusFilter || 'all';
    if (yearEl && yearEl.value && yearEl.value !== 'all' && yearEl.value !== currentYear) count++;
    if (quarterEl && quarterEl.value && quarterEl.value !== 'all') count++;
    if (catEl && catEl.value && catEl.value !== 'all') count++;
    if (statusVal !== 'all') count++;
  } else if (scope === 'contracts') {
    const catVal = typeof currentContractCategory !== 'undefined' ? currentContractCategory : 'all';
    const statusVal = typeof currentContractFilter !== 'undefined' ? currentContractFilter : 'all';
    if (catVal && catVal !== 'all') count++;
    if (statusVal && statusVal !== 'all') count++;
  }

  return count;
}

function updateToolbarFilterBadges(scope) {
  const scopes = scope ? [scope] : ['history', 'gastos', 'contracts'];
  scopes.forEach(s => {
    const count = countActiveToolbarFilters(s);
    const badgeEl = document.getElementById(`badge-filters-${s}`);
    const btnEl = document.getElementById(`btn-toggle-filters-${s}`);
    const resetRowEl = document.getElementById(`reset-row-filters-${s}`);

    if (badgeEl) {
      badgeEl.textContent = String(count);
      badgeEl.style.display = count > 0 ? 'inline-flex' : 'none';
    }
    if (btnEl) {
      if (count > 0) btnEl.classList.add('has-active-filters');
      else btnEl.classList.remove('has-active-filters');
    }
    if (resetRowEl) {
      resetRowEl.style.display = count > 0 ? 'flex' : 'none';
    }
  });
}

function toggleToolbarFilters(scope, forceState) {
  const panelEl = document.getElementById(`${scope}-filters-collapsible`);
  const btnEl = document.getElementById(`btn-toggle-filters-${scope}`);
  if (!panelEl) return false;

  const isOpen = typeof forceState === 'boolean'
    ? forceState
    : !panelEl.classList.contains('is-open');

  if (isOpen) {
    panelEl.classList.add('is-open');
    if (btnEl) {
      btnEl.classList.add('is-open');
      btnEl.setAttribute('aria-expanded', 'true');
    }
  } else {
    panelEl.classList.remove('is-open');
    if (btnEl) {
      btnEl.classList.remove('is-open');
      btnEl.setAttribute('aria-expanded', 'false');
    }
  }

  updateToolbarFilterBadges(scope);
  return isOpen;
}

function resetToolbarFilters(scope) {
  const currentYear = String(new Date().getFullYear());
  if (scope === 'history') {
    const yearEl = document.getElementById('filter-history-year');
    const quarterEl = document.getElementById('filter-history-quarter');
    const filterEl = document.getElementById('filter-history');
    const sortEl = document.getElementById('sort-history');
    if (yearEl) yearEl.value = Array.from(yearEl.options).some(o => o.value === currentYear) ? currentYear : 'all';
    if (quarterEl) quarterEl.value = 'all';
    if (filterEl) filterEl.value = 'all';
    if (sortEl) sortEl.value = 'date-desc';
    updateToolbarFilterBadges('history');
    if (typeof renderHistorial === 'function') renderHistorial();
  } else if (scope === 'gastos') {
    const yearEl = document.getElementById('filter-gasto-year');
    const quarterEl = document.getElementById('filter-gasto-quarter');
    const catEl = document.getElementById('filter-gasto-category');
    if (yearEl) yearEl.value = Array.from(yearEl.options).some(o => o.value === currentYear) ? currentYear : 'all';
    if (quarterEl) quarterEl.value = 'all';
    if (catEl) catEl.value = 'all';
    if (typeof setGastoStatusFilter === 'function') {
      setGastoStatusFilter('all');
    } else {
      window.gastoStatusFilter = 'all';
      if (typeof renderGastosList === 'function') renderGastosList();
    }
    updateToolbarFilterBadges('gastos');
  } else if (scope === 'contracts') {
    if (typeof setContractCategoryFilter === 'function') setContractCategoryFilter('all');
    if (typeof setContractStatusFilter === 'function') setContractStatusFilter('all');
    updateToolbarFilterBadges('contracts');
  }
}

window.countActiveToolbarFilters = countActiveToolbarFilters;
window.updateToolbarFilterBadges = updateToolbarFilterBadges;
window.toggleToolbarFilters = toggleToolbarFilters;
window.resetToolbarFilters = resetToolbarFilters;
window.getStatusOptionsForDoc = getStatusOptionsForDoc;
window.renderStatusSelectorHTML = renderStatusSelectorHTML;
window.changeDocumentStatus = changeDocumentStatus;
window.toggleStatus = toggleStatus;
