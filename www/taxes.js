// --- CONTABILIDAD E IMPUESTOS (MODELOS TRIMESTRALES Y GASTOS DETALLADOS) ---
let activeTaxTab = 'm303';

function switchTaxTab(tabId) {
  activeTaxTab = tabId;
  document.querySelectorAll('.tax-tabs .fiscal-tab').forEach(t => t.classList.remove('active'));
  const activeBtn = document.getElementById(`t-tab-${tabId}`);
  if (activeBtn) activeBtn.classList.add('active');

  document.querySelectorAll('#view-contabilidad .tax-pane-content').forEach(p => p.style.display = 'none');
  const pane = document.getElementById(`tax-pane-${tabId}`);
  if (pane) pane.style.display = 'block';
}

// --- GASTOS FIJOS Y RECURRENTES LOGIC ---
let activePendingTemplateEdit = null;

function toggleRecurrenteAvanzado(forceState) {
  const wrap = document.getElementById('recurrente-avanzado-wrap');
  const icon = document.getElementById('recurrente-avanzado-toggle-icon');
  if (!wrap) return;
  const isOpening = typeof forceState === 'boolean' ? forceState : wrap.style.display === 'none';
  wrap.style.display = isOpening ? 'block' : 'none';
  if (icon) icon.innerText = isOpening ? '▲' : '▼';
}
if (typeof window !== 'undefined') {
  window.toggleRecurrenteAvanzado = toggleRecurrenteAvanzado;
}

function updateGastoRecurrenteTotal() {
  const isIvaInc = document.getElementById('gr-iva-inc') ? document.getElementById('gr-iva-inc').checked : true;
  const inputVal = parseFloat(document.getElementById('gr-base') ? document.getElementById('gr-base').value : 0) || 0;
  const ivaPct = parseFloat(document.getElementById('gr-iva') ? document.getElementById('gr-iva').value : 0) || 0;
  const irpfRate = parseFloat(document.getElementById('gr-irpf-rate') ? document.getElementById('gr-irpf-rate').value : 0) || 0;
  
  let baseVal, total;
  if (isIvaInc) {
    baseVal = inputVal / (1 + ivaPct / 100);
    total = inputVal;
  } else {
    baseVal = inputVal;
    const ivaAmt = inputVal * ivaPct / 100;
    total = inputVal + ivaAmt;
  }
  if (irpfRate > 0) {
    const irpfAmt = baseVal * (irpfRate / 100);
    total = total - irpfAmt;
  }
  const label = document.getElementById('gr-total-label');
  if (label) label.textContent = eur(total) + ' €';
}

function cancelarEdicionRecurrente() {
  toggleRecurrenteAvanzado(false);
  const grIdEl = document.getElementById('gr-id');
  if (grIdEl) grIdEl.value = '';

  const titleEl = document.getElementById('gasto-recurrente-form-title');
  if (titleEl) titleEl.innerHTML = ' Añadir Gasto Fijo o Recurrente';

  const btnSave = document.getElementById('btn-save-recurrente');
  if (btnSave) btnSave.innerHTML = ' Guardar Plantilla';

  const btnCancel = document.getElementById('btn-cancel-edit-recurrente');
  if (btnCancel) btnCancel.style.display = 'none';

  document.getElementById('gr-prov').value = '';
  document.getElementById('gr-concept').value = '';
  document.getElementById('gr-base').value = '';
  document.getElementById('gr-iva').value = '21';
  const grIvaInc = document.getElementById('gr-iva-inc');
  if (grIvaInc) grIvaInc.checked = true;
  const grIrpf = document.getElementById('gr-irpf-rate');
  if (grIrpf) grIrpf.value = '0';
  const grAfec = document.getElementById('gr-afectacion');
  if (grAfec) grAfec.value = '100';
  document.getElementById('gr-cat').value = 'corriente';
  document.getElementById('gr-frecuencia').value = 'mensual';
  document.getElementById('gr-fecha-inicio').value = new Date().toISOString().substring(0, 10);
  document.getElementById('gr-fecha-fin').value = '';
  
  const grCatOtro = document.getElementById('gr-cat-otro');
  if (grCatOtro) grCatOtro.value = '';
  toggleCustomCategoryField('gr-cat', 'gr-cat-otro-wrap');

  updateGastoRecurrenteTotal();
}

async function addRecurrente() {
  const grIdEl = document.getElementById('gr-id');
  const prov = document.getElementById('gr-prov').value.trim();
  const concept = document.getElementById('gr-concept').value.trim();
  const inputVal = parseFloat(document.getElementById('gr-base').value);
  const ivaRateVal = parseInt(document.getElementById('gr-iva').value);
  const categoria = document.getElementById('gr-cat').value;
  const categoriaOtro = categoria === 'otros' ? document.getElementById('gr-cat-otro').value.trim() : '';
  const frecuencia = document.getElementById('gr-frecuencia').value;
  const fechaInicioEl = document.getElementById('gr-fecha-inicio');
  const fechaInicio = (fechaInicioEl && fechaInicioEl.value) ? fechaInicioEl.value : new Date().toISOString().substring(0, 10);
  if (fechaInicioEl && !fechaInicioEl.value) fechaInicioEl.value = fechaInicio;
  const fechaFin = document.getElementById('gr-fecha-fin').value;

  if (!prov || !concept || isNaN(inputVal) || inputVal <= 0 || !fechaInicio) {
    return alert('Por favor, completa todos los campos obligatorios correctamente.');
  }

  const isIvaInc = document.getElementById('gr-iva-inc') ? document.getElementById('gr-iva-inc').checked : true;
  let baseVal, ivaAmt, totalVal;
  if (isIvaInc) {
    totalVal = inputVal;
    baseVal = totalVal / (1 + ivaRateVal / 100);
    baseVal = Math.round((baseVal + Number.EPSILON) * 100) / 100;
    ivaAmt = Math.round((totalVal - baseVal + Number.EPSILON) * 100) / 100;
  } else {
    baseVal = inputVal;
    ivaAmt = baseVal * ivaRateVal / 100;
    ivaAmt = Math.round((ivaAmt + Number.EPSILON) * 100) / 100;
    totalVal = Math.round((baseVal + ivaAmt + Number.EPSILON) * 100) / 100;
  }

  const grIrpfEl = document.getElementById('gr-irpf-rate');
  const irpfRate = grIrpfEl && grIrpfEl.value ? (parseFloat(grIrpfEl.value) || 0) : 0;
  const irpfAmt = Math.round((baseVal * (irpfRate / 100) + Number.EPSILON) * 100) / 100;
  totalVal = Math.round((totalVal - irpfAmt + Number.EPSILON) * 100) / 100;

  const grAfecEl = document.getElementById('gr-afectacion');
  const afectacionInmueble = grAfecEl && grAfecEl.value ? Math.min(100, Math.max(1, parseFloat(grAfecEl.value) || 100)) : 100;

  const editingId = grIdEl ? grIdEl.value : '';
  
  const template = {
    proveedor: prov,
    concepto: concept,
    base: baseVal,
    ivaRate: ivaRateVal,
    ivaAmt: ivaAmt,
    irpfRate: irpfRate,
    irpfAmt: irpfAmt,
    afectacionInmueble: afectacionInmueble,
    total: totalVal,
    categoria,
    categoriaOtro,
    frecuencia,
    fechaInicio,
    fechaFin,
    tipo: 'corriente',
    timestamp: Date.now()
  };

  if (editingId) {
    const templateId = parseInt(editingId);
    template.id = templateId;
    
    // Fetch old template to check if amount or category or other details changed
    const allTemplates = await getAllRecurrentesFromDB();
    const oldT = allTemplates.find(t => t.id === templateId);
    
    if (oldT && (oldT.base !== baseVal || oldT.ivaRate !== ivaRateVal || (oldT.irpfRate || 0) !== irpfRate || (oldT.afectacionInmueble || 100) !== afectacionInmueble || oldT.categoria !== categoria || oldT.proveedor !== prov || oldT.concepto !== concept)) {
      // Show Retroactive confirmation modal
      activePendingTemplateEdit = template;
      const modal = document.getElementById('modal-recurrente-retro');
      if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
      }
      return; 
    }
  }

  await saveRecurrenteToDB(template);
  cancelarEdicionRecurrente();
  await syncRecurringExpenses();
  await renderRecurrentesList();
  await renderGastosList();
  updateDashboard();
}

async function setRetroactiveChoice(choice) {
  if (!activePendingTemplateEdit) return;
  const template = activePendingTemplateEdit;
  
  await saveRecurrenteToDB(template);
  
  if (choice === 'retro') {
    // Retroactive update: find all generated expenses in IndexedDB and update them
    const allGastos = await getAllGastosFromDB();
    const matchedGastos = allGastos.filter(g => g.recurrenteId === template.id);
    
    for (const g of matchedGastos) {
      g.proveedor = template.proveedor;
      g.concepto = template.concepto;
      g.base = template.base;
      g.ivaRate = template.ivaRate;
      g.ivaAmt = template.ivaAmt;
      g.irpfRate = template.irpfRate || 0;
      g.irpfAmt = template.irpfAmt || 0;
      g.afectacionInmueble = template.afectacionInmueble !== undefined ? template.afectacionInmueble : 100;
      g.total = template.total;
      g.categoria = template.categoria;
      g.categoriaOtro = template.categoriaOtro;
      await saveGastoToDB(g);
    }
    alert('Plantilla y todos los gastos históricos generados actualizados correctamente.');
  } else {
    alert('Plantilla actualizada. Los gastos históricos ya generados se mantuvieron sin cambios.');
  }

  closeRetroactiveModal();
  cancelarEdicionRecurrente();
  await syncRecurringExpenses();
  await renderRecurrentesList();
  await renderGastosList();
  updateDashboard();
}

function closeRetroactiveModal() {
  const modal = document.getElementById('modal-recurrente-retro');
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove('active');
  }
  activePendingTemplateEdit = null;
}

async function editRecurrente(id) {
  const allTemplates = await getAllRecurrentesFromDB();
  const t = allTemplates.find(item => item.id === id);
  if (!t) return;

  const formCard = document.getElementById('gasto-recurrente-form-card');
  if (formCard) formCard.scrollIntoView({ behavior: 'smooth' });

  const grIdEl = document.getElementById('gr-id');
  if (grIdEl) grIdEl.value = t.id;

  const titleEl = document.getElementById('gasto-recurrente-form-title');
  if (titleEl) titleEl.innerHTML = ' Editando Gasto Fijo o Recurrente';

  const btnSave = document.getElementById('btn-save-recurrente');
  if (btnSave) btnSave.innerHTML = ' Actualizar Plantilla';

  const btnCancel = document.getElementById('btn-cancel-edit-recurrente');
  if (btnCancel) btnCancel.style.display = 'block';

  document.getElementById('gr-prov').value = t.proveedor || '';
  document.getElementById('gr-concept').value = t.concepto || '';
  document.getElementById('gr-base').value = t.base || '';
  document.getElementById('gr-iva').value = t.ivaRate !== undefined ? String(t.ivaRate) : '21';
  const grIvaInc = document.getElementById('gr-iva-inc');
  if (grIvaInc) grIvaInc.checked = false;
  const grIrpf = document.getElementById('gr-irpf-rate');
  if (grIrpf) grIrpf.value = t.irpfRate || 0;
  const grAfec = document.getElementById('gr-afectacion');
  if (grAfec) grAfec.value = t.afectacionInmueble !== undefined ? t.afectacionInmueble : 100;
  document.getElementById('gr-cat').value = t.categoria || 'corriente';
  
  toggleCustomCategoryField('gr-cat', 'gr-cat-otro-wrap');
  const grCatOtro = document.getElementById('gr-cat-otro');
  if (grCatOtro) grCatOtro.value = t.categoria === 'otros' ? (t.categoriaOtro || '') : '';

  document.getElementById('gr-frecuencia').value = t.frecuencia || 'mensual';
  document.getElementById('gr-fecha-inicio').value = t.fechaInicio || '';
  document.getElementById('gr-fecha-fin').value = t.fechaFin || '';

  const hasAdvanced = (t.irpfRate && parseFloat(t.irpfRate) > 0) ||
                      (t.afectacionInmueble !== undefined && parseFloat(t.afectacionInmueble) < 100) ||
                      (t.fechaFin && t.fechaFin.trim() !== '') ||
                      (t.categoria === 'otros' && t.categoriaOtro);
  toggleRecurrenteAvanzado(!!hasAdvanced);

  updateGastoRecurrenteTotal();
}

async function deleteRecurrente(id) {
  if (confirm('¿Seguro que deseas eliminar esta plantilla de gasto recurrente?')) {
    const keepHistory = confirm('¿Deseas mantener en tu contabilidad todos los gastos pasados ya generados por esta plantilla?\n\nPulse ACEPTAR para conservarlos (desconectados) o CANCELAR para borrarlos por completo.');
    
    if (!keepHistory) {
      // Delete all generated expenses in IndexedDB
      const allGastos = await getAllGastosFromDB();
      const matchedGastos = allGastos.filter(g => g.recurrenteId === id);
      for (const g of matchedGastos) {
        await deleteGastoFromDB(g.id);
      }
    } else {
      // Keep expenses but detach them from the deleted template (set recurrenteId = null)
      const allGastos = await getAllGastosFromDB();
      const matchedGastos = allGastos.filter(g => g.recurrenteId === id);
      for (const g of matchedGastos) {
        g.recurrenteId = null;
        await saveGastoToDB(g);
      }
    }
    
    await deleteRecurrenteFromDB(id);
    
    const grIdEl = document.getElementById('gr-id');
    if (grIdEl && grIdEl.value === String(id)) {
      cancelarEdicionRecurrente();
    }
    
    await syncRecurringExpenses();
    await renderRecurrentesList();
    await renderGastosList();
    updateDashboard();
  }
}

function toggleRecurrentsSort(key) {
  if (recurrentsSortKey === key) {
    recurrentsSortDesc = !recurrentsSortDesc;
  } else {
    recurrentsSortKey = key;
    recurrentsSortDesc = true;
  }
  
  // Actualizar los iconos de ordenación en las cabeceras de suscripciones
  const keys = ['proveedor', 'concepto', 'frecuencia', 'inicio', 'importe'];
  keys.forEach(k => {
    const el = document.getElementById('sort-icon-rec-' + k);
    if (el) {
      if (k === key) {
        el.textContent = recurrentsSortDesc ? ' ▼' : ' ▲';
        el.style.color = 'var(--primary)';
      } else {
        el.textContent = '';
      }
    }
  });
  
  renderRecurrentesList();
}

async function renderRecurrentesList() {
  const allTemplates = await getAllRecurrentesFromDB();
  const tbody = document.getElementById('recurrentes-list-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const searchInput = document.getElementById('search-recurrente-list');
  const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';
  
  let filtered = allTemplates;
  if (searchVal) {
    filtered = allTemplates.filter(t => {
      const prov = (t.proveedor || '').toLowerCase();
      const concept = (t.concepto || '').toLowerCase();
      const catText = (CATEGORY_LABELS[t.categoria] || '').toLowerCase();
      const catOtro = (t.categoriaOtro || '').toLowerCase();
      const freq = (t.frecuencia || '').toLowerCase();
      return prov.includes(searchVal) || 
             concept.includes(searchVal) || 
             catText.includes(searchVal) || 
             catOtro.includes(searchVal) || 
             freq.includes(searchVal);
    });
  }
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:12px; color:var(--text-dim);">No hay gastos recurrentes que coincidan.</td></tr>`;
    return;
  }

  // Sort
  filtered.sort((a, b) => {
    let valA, valB;
    if (recurrentsSortKey === 'proveedor') {
      valA = (a.proveedor || '').toLowerCase();
      valB = (b.proveedor || '').toLowerCase();
      return recurrentsSortDesc ? valB.localeCompare(valA) : valA.localeCompare(valB);
    } else if (recurrentsSortKey === 'concepto') {
      valA = (a.concepto || '').toLowerCase();
      valB = (b.concepto || '').toLowerCase();
      return recurrentsSortDesc ? valB.localeCompare(valA) : valA.localeCompare(valB);
    } else if (recurrentsSortKey === 'frecuencia') {
      valA = (a.frecuencia || '').toLowerCase();
      valB = (b.frecuencia || '').toLowerCase();
      return recurrentsSortDesc ? valB.localeCompare(valA) : valA.localeCompare(valB);
    } else if (recurrentsSortKey === 'inicio') {
      valA = a.fechaInicio || '';
      valB = b.fechaInicio || '';
      return recurrentsSortDesc ? valB.localeCompare(valA) : valA.localeCompare(valB);
    } else if (recurrentsSortKey === 'importe') {
      valA = parseFloat(a.total) || 0;
      valB = parseFloat(b.total) || 0;
      return recurrentsSortDesc ? valB - valA : valA - valB;
    }
    return 0;
  });

  filtered.forEach(t => {
    let catText = CATEGORY_LABELS[t.categoria] || '';
    if (t.categoria === 'otros' && t.categoriaOtro) {
      catText = `${t.categoriaOtro}`;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="padding:8px 4px; font-weight:600;">${esc(t.proveedor)}</td>
      <td style="padding:8px 4px; line-height: 1.3;">
        <div style="font-size:10px; color:var(--text-dim); margin-bottom:2px; font-weight:600;">${esc(catText)}</div>
        <strong>${esc(t.concepto)}</strong>
      </td>
      <td style="padding:8px 4px;"><span class="freq-badge freq-${t.frecuencia}">${t.frecuencia}</span></td>
      <td style="padding:8px 4px;">${formatDate(t.fechaInicio)}</td>
      <td style="padding:8px 4px; font-weight:bold;">${eur(t.total)} €</td>
      <td style="padding:8px 4px; text-align:right;">
        <button onclick="editRecurrente(${t.id})" style="background:none; border:none; color:var(--primary); font-size:13px; cursor:pointer; padding:2px 4px; margin-right:4px;"></button>
        <button onclick="deleteRecurrente(${t.id})" style="background:none; border:none; color:var(--danger); font-size:13px; cursor:pointer; padding:2px 4px;"></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function syncRecurringExpenses() {
  const allTemplates = await getAllRecurrentesFromDB();
  const allGastos = await getAllGastosFromDB();
  const today = new Date();
  
  for (const t of allTemplates) {
    const fechaInicioStr = t.fechaInicio;
    if (!fechaInicioStr) continue;
    
    let currentDate = new Date(fechaInicioStr + 'T00:00:00');
    const endDate = t.fechaFin ? new Date(t.fechaFin + 'T00:00:00') : today;
    
    // We only generate up to today or the end date, whichever is earlier
    const targetEndDate = endDate < today ? endDate : today;
    
    let safetyCounter = 0;
    
    while (currentDate <= targetEndDate && safetyCounter < 500) {
      safetyCounter++;
      
      const dateStr = currentDate.toISOString().substring(0, 10);
      
      // Check if this occurrence was already generated
      let alreadyExists = false;
      
      if (t.frecuencia === 'diario' || t.frecuencia === 'semanal') {
        alreadyExists = allGastos.some(g => g.recurrenteId === t.id && g.fecha === dateStr);
      } else {
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth();
        alreadyExists = allGastos.some(g => {
          if (g.recurrenteId !== t.id) return false;
          const gDate = new Date(g.fecha + 'T00:00:00');
          return gDate.getFullYear() === currentYear && gDate.getMonth() === currentMonth;
        });
      }
      
      if (!alreadyExists) {
        const newGasto = {
          fecha: dateStr,
          proveedor: t.proveedor,
          concepto: t.concepto,
          base: t.base,
          ivaRate: t.ivaRate,
          ivaAmt: t.ivaAmt,
          irpfRate: t.irpfRate || 0,
          irpfAmt: t.irpfAmt || 0,
          afectacionInmueble: t.afectacionInmueble !== undefined ? t.afectacionInmueble : 100,
          total: t.total,
          categoria: t.categoria,
          categoriaOtro: t.categoriaOtro || '',
          tipo: t.tipo || 'corriente',
          amortPct: t.amortPct || 0,
          amortCat: t.amortCat || '',
          recurrenteId: t.id,
          status: 'pendiente',
          isGenerated: true,
          timestamp: currentDate.getTime()
        };
        await saveGastoToDB(newGasto);
        allGastos.push(newGasto);
      }
      
      // Increment date according to frequency — preserve original day of month
      if (t.frecuencia === 'diario') {
        currentDate.setDate(currentDate.getDate() + 1);
      } else if (t.frecuencia === 'semanal') {
        currentDate.setDate(currentDate.getDate() + 7);
      } else if (t.frecuencia === 'mensual' || t.frecuencia === 'bimensual' || t.frecuencia === 'trimestral' || t.frecuencia === 'semestral') {
        const originalDay = new Date(fechaInicioStr + 'T00:00:00').getDate();
        const monthsToAdd = t.frecuencia === 'mensual' ? 1 : t.frecuencia === 'bimensual' ? 2 : t.frecuencia === 'trimestral' ? 3 : 6;
        currentDate.setMonth(currentDate.getMonth() + monthsToAdd);
        // Clamp day to last day of the resulting month to prevent overflow (e.g., Jan 31 → Feb 28)
        const maxDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
        currentDate.setDate(Math.min(originalDay, maxDay));
      } else if (t.frecuencia === 'anual') {
        currentDate.setFullYear(currentDate.getFullYear() + 1);
      } else {
        break;
      }
    }
  }
}

function toggleCustomCategoryField(selectId, wrapId) {
  const select = document.getElementById(selectId);
  const wrap = document.getElementById(wrapId);
  if (select && wrap) {
    wrap.style.display = select.value === 'otros' ? 'block' : 'none';
  }
}

let amortWarningDismissed = false;

function toggleAmortCheck(checked) {
  const row = document.getElementById('g-amort-row');
  if (row) row.style.display = checked ? 'flex' : 'none';
  
  amortWarningDismissed = false;
  if (checked) {
    const catEl = document.getElementById('autogest-gasto-cat');
    const catVal = catEl ? catEl.value : '';
    syncAmortCategory(catVal);
  }
  checkGastoAmortizationAlert();
}

function onFinancingTypeChange(type) {
  const wrapper = document.getElementById('wrapper-interes-opcion');
  const boxInteres = document.getElementById('box-interes');
  const boxOpcionCompra = document.getElementById('box-opcion-compra');

  if (type === 'prestamo') {
    if (wrapper) wrapper.style.display = 'flex';
    if (boxInteres) boxInteres.style.display = 'block';
    if (boxOpcionCompra) boxOpcionCompra.style.display = 'none';
  } else if (type === 'leasing') {
    if (wrapper) wrapper.style.display = 'flex';
    if (boxInteres) boxInteres.style.display = 'block';
    if (boxOpcionCompra) boxOpcionCompra.style.display = 'block';

    // El leasing es contractualmente un bien de inversión: activar y sincronizar amortización si no está activa
    const amortCheck = document.getElementById('g-amort-check');
    if (amortCheck && !amortCheck.checked) {
      amortCheck.checked = true;
      if (typeof toggleAmortCheck === 'function') toggleAmortCheck(true);
      const catVal = document.getElementById('autogest-gasto-cat') ? document.getElementById('autogest-gasto-cat').value : '';
      if (typeof syncAmortCategory === 'function') syncAmortCategory(catVal);
    }
  } else {
    // 'simple' o 'renting'
    if (wrapper) wrapper.style.display = 'none';
    if (boxInteres) boxInteres.style.display = 'none';
    if (boxOpcionCompra) boxOpcionCompra.style.display = 'none';

    // Renting es arrendamiento operativo (gasto corriente), no bien de inversión
    if (type === 'renting') {
      const amortCheck = document.getElementById('g-amort-check');
      if (amortCheck && amortCheck.checked) {
        amortCheck.checked = false;
        if (typeof toggleAmortCheck === 'function') toggleAmortCheck(false);
      }
    }
  }
}

function togglePlazosCheck(checked) {
  const container = document.getElementById('g-plazos-container');
  if (container) {
    container.style.display = checked ? 'block' : 'none';
  }
  if (checked) {
    const selTipo = document.getElementById('g-plazos-tipo');
    const curTipo = selTipo ? selTipo.value : 'simple';
    onFinancingTypeChange(curTipo);
  }
}

/**
 * Adapt Gasto Category Select Options for Business vs. Domestic/Retired profiles
 * @param {boolean} isDomestic 
 */
function renderGastoCategoryOptions(isDomestic = false) {
  const selects = ['autogest-gasto-cat', 'gr-cat'];
  
  const domesticOpts = [
    { value: 'salud', label: (typeof t === 'function' && t('gasto_cat_salud')) ? t('gasto_cat_salud') : '💊 Farmacia y Salud' },
    { value: 'hogar_suministros', label: (typeof t === 'function' && t('gasto_cat_hogar_suministros')) ? t('gasto_cat_hogar_suministros') : '🏠 Hogar y Suministros (Luz, Agua, Gas, Internet)' },
    { value: 'alimentacion', label: (typeof t === 'function' && t('gasto_cat_alimentacion')) ? t('gasto_cat_alimentacion') : '🛒 Alimentación y Supermercado' },
    { value: 'vehiculo', label: (typeof t === 'function' && t('gasto_cat_vehiculo')) ? t('gasto_cat_vehiculo') : '🚗 Coche y Transporte' },
    { value: 'seguros', label: (typeof t === 'function' && t('gasto_cat_seguros')) ? t('gasto_cat_seguros') : '🛡️ Seguros (Hogar, Salud, Vida, Decesos)' },
    { value: 'tributos_municipales', label: (typeof t === 'function' && t('gasto_cat_tributos_municipales')) ? t('gasto_cat_tributos_municipales') : '🏛️ Impuestos Municipales (IBI, Basuras, Vado)' },
    { value: 'ocio_donaciones', label: (typeof t === 'function' && t('gasto_cat_ocio_donaciones')) ? t('gasto_cat_ocio_donaciones') : '🎁 Familia, Ocio y Donaciones' },
    { value: 'otros', label: (typeof t === 'function' && t('gasto_cat_otros')) ? t('gasto_cat_otros') : '📦 Otros Gastos' }
  ];

  const businessOpts = [
    { value: 'corriente', label: '💼 Gasto Corriente General' },
    { value: 'alquiler', label: '🏢 Alquiler Local / Inmueble (con retención 19%)' },
    { value: 'salud', label: '💊 Seguro Médico y Copagos' },
    { value: 'materiales', label: '🧱 Materiales y Suministros' },
    { value: 'maquinaria', label: '⚙️ Maquinaria y Herramientas' },
    { value: 'vehiculo', label: '🚗 Vehículo y Combustible' },
    { value: 'oficina', label: '💻 Oficina y Equipos' },
    { value: 'tributos', label: '🏛️ Tributos, Tasas y Autónomo' },
    { value: 'dietas', label: '🍽️ Dietas y Manutención' },
    { value: 'atenciones', label: '🤝 Atención a Clientes' },
    { value: 'otros', label: '📦 Otros Gastos' }
  ];

  const activeOpts = isDomestic ? domesticOpts : businessOpts;

  selects.forEach(selectId => {
    const el = document.getElementById(selectId);
    if (!el) return;

    const prevVal = el.value;
    el.innerHTML = activeOpts.map(o => `<option value="${o.value}">${o.label}</option>`).join('');

    // Restore previous if still valid, otherwise default to first
    const exists = activeOpts.some(o => o.value === prevVal);
    if (exists) {
      el.value = prevVal;
    } else {
      el.value = activeOpts[0].value;
    }
  });

  // Sincronizar el selector de filtro superior de la lista (#filter-gasto-category)
  const filterCatEl = document.getElementById('filter-gasto-category');
  if (filterCatEl) {
    const prevFilterVal = filterCatEl.value;
    const businessFilterOpts = [
      { value: 'corriente', label: '💼 Tipo: Gasto Corriente' },
      { value: 'inversion', label: '⚙️ Tipo: Bien de Inversión (Amortizable)' },
      { value: 'materiales', label: '🧱 Materiales y Suministros' },
      { value: 'maquinaria', label: '⚙️ Maquinaria y Herramientas' },
      { value: 'vehiculo', label: '🚗 Vehículo y Combustible' },
      { value: 'oficina', label: '💻 Oficina y Equipos' },
      { value: 'alquiler', label: '🏢 Alquiler Inmueble' },
      { value: 'tributos', label: '🏛️ Tributos y Tasas' },
      { value: 'dietas', label: '🍽️ Dietas y Manutención' },
      { value: 'atenciones', label: '🤝 Atención a Clientes' },
      { value: 'salud', label: '💊 Seguro Médico' },
      { value: 'otros', label: '📦 Otros Gastos' }
    ];

    const currentFilterOpts = isDomestic ? domesticOpts : businessFilterOpts;
    filterCatEl.innerHTML = `<option value="all">Todas las categorías</option>` +
      currentFilterOpts.map(o => `<option value="${o.value}">${o.label}</option>`).join('');

    const existsInFilter = currentFilterOpts.some(o => o.value === prevFilterVal);
    if (prevFilterVal !== 'all' && existsInFilter) {
      filterCatEl.value = prevFilterVal;
    } else {
      filterCatEl.value = 'all';
    }
  }

  // Hide or show commercial-only sections in expense modal
  const amortRow = document.getElementById('g-amort-row');
  const amortCheck = document.getElementById('g-amort-check');
  const amortCheckWrap = amortCheck ? (amortCheck.closest('.checkbox-label') || amortCheck.parentElement) : null;
  const dietasWrap = document.getElementById('g-dietas-wrap');

  if (isDomestic) {
    if (amortRow) amortRow.style.display = 'none';
    if (amortCheckWrap) amortCheckWrap.style.display = 'none';
    if (dietasWrap) dietasWrap.style.display = 'none';
  } else {
    if (amortCheckWrap) amortCheckWrap.style.display = '';
  }
}
window.renderGastoCategoryOptions = renderGastoCategoryOptions;

function handleGastoCategoryChange() {
  const cat = document.getElementById('autogest-gasto-cat').value;
  const ivaSelect = document.getElementById('g-iva');
  const irpfInput = document.getElementById('g-irpf-rate');

  if (cat === 'tributos' || cat === 'tributos_municipales' || cat === 'dietas' || cat === 'atenciones') {
    if (ivaSelect) {
      ivaSelect.value = '0';
      ivaSelect.disabled = true;
    }
  } else if (cat === 'salud' || cat === 'seguros') {
    if (ivaSelect && (ivaSelect.value === '21' || !ivaSelect.value)) {
      ivaSelect.value = '0';
    }
    if (ivaSelect) {
      ivaSelect.disabled = false;
    }
  } else if (cat === 'alquiler') {
    if (ivaSelect) {
      ivaSelect.disabled = false;
      if (ivaSelect.value === '0') ivaSelect.value = '21';
    }
    if (irpfInput && (!irpfInput.value || irpfInput.value === '0')) {
      irpfInput.value = '19'; // Retención legal 19% en arrendamientos urbanos
    }
  } else {
    if (ivaSelect) {
      ivaSelect.disabled = false;
    }
  }
  
  // Phase 1 & 2: Show Asset & Dietas Selectors based on category
  const wrapVeh = document.getElementById('g-asset-vehiculo-wrap');
  const wrapInm = document.getElementById('g-asset-inmueble-wrap');
  const wrapDietas = document.getElementById('g-dietas-wrap');
  if (wrapVeh) wrapVeh.style.display = (cat === 'vehiculo') ? 'block' : 'none';
  if (wrapInm) wrapInm.style.display = (cat === 'oficina' || cat === 'materiales' || cat === 'alquiler') ? 'block' : 'none';
  if (wrapDietas) wrapDietas.style.display = (cat === 'dietas') ? 'block' : 'none';
  
  checkGastoAmortizationAlert();
  toggleCustomCategoryField('autogest-gasto-cat', 'g-cat-otro-wrap');
  onGastoIvaChange();
  updateGastoTotal();
}

function handleRecurringCategoryChange() {
  const cat = document.getElementById('gr-cat').value;
  const ivaSelect = document.getElementById('gr-iva');
  const irpfInput = document.getElementById('gr-irpf-rate');
  if (cat === 'tributos') {
    if (ivaSelect) {
      ivaSelect.value = '0';
      ivaSelect.disabled = true;
    }
  } else if (cat === 'salud' || cat === 'seguros') {
    if (ivaSelect && (ivaSelect.value === '21' || !ivaSelect.value)) {
      ivaSelect.value = '0';
    }
    if (ivaSelect) ivaSelect.disabled = false;
  } else if (cat === 'alquiler') {
    if (ivaSelect) {
      ivaSelect.disabled = false;
      if (ivaSelect.value === '0') ivaSelect.value = '21';
    }
    if (irpfInput && (!irpfInput.value || irpfInput.value === '0')) {
      irpfInput.value = '19';
    }
  } else {
    if (ivaSelect) {
      ivaSelect.disabled = false;
    }
  }
  if (cat === 'otros') {
    toggleRecurrenteAvanzado(true);
  }
  toggleCustomCategoryField('gr-cat', 'gr-cat-otro-wrap');
  updateFormTotal('gr-');
}

async function populateGastoClienteSelector(selectedClienteId = '') {
  const sClient = document.getElementById('g-cliente-id');
  if (!sClient) return;
  try {
    const clients = (typeof getAllClientesFromDB === 'function') ? (await getAllClientesFromDB()) || [] : [];
    const defaultText = (typeof t === 'function' && t('unlinked_client_option')) || '-- Sin Cliente Vinculado --';
    sClient.innerHTML = `<option value="">${defaultText}</option>`;
    clients.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '')).forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.nombre}${c.nif ? ' (' + c.nif + ')' : ''}`;
      if (selectedClienteId !== '' && selectedClienteId !== null && selectedClienteId !== undefined && String(c.id) === String(selectedClienteId)) {
        opt.selected = true;
      }
      sClient.appendChild(opt);
    });
  } catch (e) {
    console.warn('Error populating cliente selector in gasto form:', e);
  }
}

function syncAmortCategory(catValue) {
  const check = document.getElementById('g-amort-check');
  if (!check || !check.checked) return;
  const amortSelect = document.getElementById('g-amort-cat');
  const pctInput = document.getElementById('g-amort-pct');
  if (!amortSelect || !pctInput) return;
  
  const base = parseFloat(document.getElementById('g-base').value) || 0;
  if (base > 0 && base <= 300) {
    amortSelect.value = '100'; //  Libertad de Amortización / Escaso Valor (100% inmediato)
  } else if (catValue === 'maquinaria') {
    amortSelect.value = '12'; //  Maquinaria de Taller (12% anual)
  } else if (catValue === 'vehiculo') {
    amortSelect.value = '16'; //  Furgonetas y Vehículos (16% anual)
  } else if (catValue === 'oficina') {
    amortSelect.value = '26'; //  Informática / Ordenadores (26% anual)
  } else if (catValue === 'otros') {
    amortSelect.value = '10'; //  Mobiliario y Oficina (10% anual)
  } else {
    amortSelect.value = '12'; // Default
  }
  pctInput.value = amortSelect.value;
}

function applyAutoAmortization() {
  const check = document.getElementById('g-amort-check');
  if (check) {
    check.checked = true;
    toggleAmortCheck(true);
  }
  const warning = document.getElementById('g-amort-warning');
  if (warning) warning.style.display = 'none';
}

function dismissAmortWarning() {
  amortWarningDismissed = true;
  const warning = document.getElementById('g-amort-warning');
  if (warning) warning.style.display = 'none';
}

function checkGastoAmortizationAlert() {
  const base = parseFloat(document.getElementById('g-base').value) || 0;
  const cat = document.getElementById('autogest-gasto-cat').value;
  const check = document.getElementById('g-amort-check');
  const warning = document.getElementById('g-amort-warning');
  if (!warning || !check) return;
  
  const eligibleCats = ['maquinaria', 'oficina', 'vehiculo', 'otros', 'materiales'];
  const escasoCats = ['oficina', 'maquinaria', 'otros', 'materiales'];
  
  const textEl = document.getElementById('g-amort-warning-text') || warning.querySelector('span[data-i18n]') || warning.children[1];
  const btnEl = document.getElementById('g-amort-warning-btn') || warning.querySelector('button');

  if (base > 300 && !check.checked && eligibleCats.includes(cat) && !amortWarningDismissed) {
    warning.style.display = 'flex';
    if (textEl) {
      textEl.innerHTML = (typeof t === 'function' && t('amort_warning_text')) || ' Este gasto supera los <strong>300€</strong> de valor unitario. Hacienda recomienda amortizar herramientas o equipos como Bien de Inversión.';
    }
    if (btnEl) btnEl.style.display = 'inline-block';
  } else if (base > 0 && base <= 300 && check.checked && escasoCats.includes(cat) && !amortWarningDismissed) {
    warning.style.display = 'flex';
    if (textEl) {
      textEl.innerHTML = (typeof t === 'function' && t('amort_escaso_valor_tip')) || ' <strong>Ventaja Fiscal:</strong> Por tener un valor unitario inferior o igual a 300 €, puedes deducirlo al 100% de inmediato como gasto del ejercicio (Art. 12.3 LIS), sin necesidad de diferir la deducción en varios años.';
    }
    if (btnEl) btnEl.style.display = 'none';
  } else {
    warning.style.display = 'none';
  }
}


function getRecargoPctForIva(ivaRate) {
  if (typeof getEquivalentRecargoPct === 'function') {
    return getEquivalentRecargoPct(ivaRate);
  }
  const r = parseFloat(ivaRate);
  if (r === 21) return 5.2;
  if (r === 10) return 1.4;
  if (r === 4) return 0.5;
  return 0;
}

function syncRecargoEquivalenciaUI(overrideActive) {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const isDomestic = (prof.entityType === 'jubilado' || prof.entityType === 'personal');
  const isActive = overrideActive !== undefined ? Boolean(overrideActive) : Boolean(prof.recargoEquivalencia);

  const m303Banner = document.getElementById('m303-recargo-equivalencia-banner');
  if (m303Banner) {
    m303Banner.style.display = isActive ? 'block' : 'none';
  }

  const wrap = document.getElementById('g-recargo-wrap');
  if (wrap) {
    wrap.style.display = isDomestic ? 'none' : 'block';
  }

  const gIdEl = document.getElementById('g-id');
  const isEditing = gIdEl && gIdEl.value;
  if (!isEditing) {
    const chk = document.getElementById('g-recargo-check');
    const chkHas = document.getElementById('g-has-recargo');
    const sel = document.getElementById('g-recargo-pct');
    const ivaVal = document.getElementById('g-iva') ? parseFloat(document.getElementById('g-iva').value) : 21;
    const shouldCheck = isActive && ivaVal > 0;
    if (chk) chk.checked = shouldCheck;
    if (chkHas) chkHas.checked = shouldCheck;
    if (sel) {
      sel.value = shouldCheck ? String(getRecargoPctForIva(ivaVal)) : '0';
    }
    updateGastoTotal();
  }
}

function onGastoOperacionTipoChange(preserveExistingIva = false) {
  const opEl = document.getElementById('g-operacion-tipo');
  const ivaEl = document.getElementById('g-iva');
  const autoWrap = document.getElementById('g-auto-iva-wrap');
  const autoRateEl = document.getElementById('g-auto-iva-rate');
  const hintEl = document.getElementById('g-operacion-hint');
  const op = opEl ? opEl.value : 'interior';
  const isReverse = (op === 'intracomunitaria' || op === 'isp');

  if (autoWrap) {
    autoWrap.style.display = isReverse ? 'block' : 'none';
  }
  if (ivaEl) {
    if (isReverse) {
      if (!ivaEl.dataset.prevIva && ivaEl.value !== '0') {
        ivaEl.dataset.prevIva = ivaEl.value;
      }
      ivaEl.value = '0';
      ivaEl.disabled = true;
      ivaEl.dataset.lockedByOp = '1';
    } else {
      ivaEl.disabled = false;
      if (ivaEl.dataset.lockedByOp === '1') {
        if (!preserveExistingIva) {
          ivaEl.value = ivaEl.dataset.prevIva || '21';
        }
        delete ivaEl.dataset.lockedByOp;
        delete ivaEl.dataset.prevIva;
      }
    }
  }
  if (hintEl) {
    if (op === 'intracomunitaria') {
      const rate = autoRateEl ? autoRateEl.value : '21';
      hintEl.textContent = `Factura UE al 0%. Autogest autorrepercutirá el ${rate}% en Casillas [10]/[11] y [36]/[37] del M303 (o Modelo 309 si estás exento/R.E.).`;
      hintEl.style.display = 'block';
    } else if (op === 'isp') {
      const rate = autoRateEl ? autoRateEl.value : '21';
      hintEl.textContent = `Operación con ISP al 0% (Art. 84 LIVA). Se declarará el ${rate}% en Casillas [12]/[13] y deducible del M303 (o Modelo 309 si estás exento/R.E.).`;
      hintEl.style.display = 'block';
    } else {
      hintEl.style.display = 'none';
    }
  }
  onGastoIvaChange();
}

function onGastoIvaChange() {
  const ivaEl = document.getElementById('g-iva');
  const chk = document.getElementById('g-recargo-check');
  const chkHas = document.getElementById('g-has-recargo');
  const sel = document.getElementById('g-recargo-pct');
  if (!ivaEl || !sel) return;

  const ivaRate = parseFloat(ivaEl.value) || 0;
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const isChecked = (chk && chk.checked) || (chkHas && chkHas.checked);
  const shouldSync = isChecked || Boolean(prof.recargoEquivalencia);

  if (ivaRate === 0) {
    sel.value = '0';
    if (chk) chk.checked = false;
    if (chkHas) chkHas.checked = false;
  } else if (shouldSync) {
    const eqPct = getRecargoPctForIva(ivaRate);
    sel.value = String(eqPct);
    const hasEq = eqPct > 0;
    if (chk) chk.checked = hasEq;
    if (chkHas) chkHas.checked = hasEq;
  }
}

function onGastoRecargoCheckChange(checked) {
  const isChecked = Boolean(checked);
  const chk = document.getElementById('g-recargo-check');
  const chkHas = document.getElementById('g-has-recargo');
  if (chk) chk.checked = isChecked;
  if (chkHas) chkHas.checked = isChecked;

  const sel = document.getElementById('g-recargo-pct');
  const ivaEl = document.getElementById('g-iva');
  if (sel) {
    if (isChecked) {
      const ivaRate = ivaEl ? (parseFloat(ivaEl.value) || 21) : 21;
      const eqPct = getRecargoPctForIva(ivaRate);
      sel.value = String(eqPct);
    } else {
      sel.value = '0';
    }
  }

  const infoEl = document.getElementById('g-recargo-info');
  if (infoEl && !isChecked) {
    infoEl.style.display = 'none';
    infoEl.innerHTML = '';
  }

  updateGastoTotal();
}

function onGastoRecargoPctChange(val) {
  const pct = parseFloat(val) || 0;
  const chk = document.getElementById('g-recargo-check');
  const chkHas = document.getElementById('g-has-recargo');
  if (chk) chk.checked = pct > 0;
  if (chkHas) chkHas.checked = pct > 0;
  updateGastoTotal();
}

function updateGastoTotal() {
  const isIvaInc = document.getElementById('g-iva-inc') ? document.getElementById('g-iva-inc').checked : true;
  const inputVal = parseFloat(document.getElementById('g-base') ? document.getElementById('g-base').value : 0) || 0;
  const ivaPct = parseFloat(document.getElementById('g-iva') ? document.getElementById('g-iva').value : 0) || 0;
  const chkRec = document.getElementById('g-recargo-check');
  const chkHas = document.getElementById('g-has-recargo');
  const isRecChecked = (chkRec && chkRec.checked) || (chkHas && chkHas.checked);
  const recargoPct = isRecChecked && document.getElementById('g-recargo-pct') ? (parseFloat(document.getElementById('g-recargo-pct').value) || 0) : 0;

  let baseVal = 0;
  let ivaAmt = 0;
  let recargoCuota = 0;
  let total = 0;

  if (isIvaInc) {
    total = inputVal;
    const combinedRate = (ivaPct + recargoPct) / 100;
    baseVal = Math.round(((total / (1 + combinedRate)) + Number.EPSILON) * 100) / 100;
    ivaAmt = Math.round(((baseVal * (ivaPct / 100)) + Number.EPSILON) * 100) / 100;
    recargoCuota = recargoPct > 0
      ? Math.round(((total - baseVal - ivaAmt) + Number.EPSILON) * 100) / 100
      : 0;
  } else {
    baseVal = inputVal;
    ivaAmt = Math.round(((baseVal * (ivaPct / 100)) + Number.EPSILON) * 100) / 100;
    recargoCuota = Math.round(((baseVal * (recargoPct / 100)) + Number.EPSILON) * 100) / 100;
    total = Math.round(((baseVal + ivaAmt + recargoCuota) + Number.EPSILON) * 100) / 100;
  }

  const label = document.getElementById('g-total-label');
  if (label) label.textContent = eur(total) + ' €';

  const infoEl = document.getElementById('g-recargo-info');
  if (infoEl) {
    if (recargoPct > 0) {
      const totalIrpfCost = Math.round(((baseVal + ivaAmt + recargoCuota) + Number.EPSILON) * 100) / 100;
      infoEl.style.display = 'block';
      infoEl.innerHTML = `<strong>Desglose R. Equivalencia:</strong> Base ${eur(baseVal)} € + IVA (${ivaPct}%): ${eur(ivaAmt)} € + Recargo (+${String(recargoPct).replace('.', ',')}%): <strong>${eur(recargoCuota)} €</strong> · <em>Deducible íntegro en M130 (IRPF): ${eur(totalIrpfCost)} €</em>`;
    } else {
      infoEl.style.display = 'none';
      infoEl.innerHTML = '';
    }
  }
  if (typeof updateCashLimitInlineBanner === 'function') {
    const gMetEl = document.getElementById('g-metodo-pago');
    const metVal = gMetEl ? gMetEl.value : 'transferencia';
    updateCashLimitInlineBanner('g-cash-limit-warning', total, metVal);
    const gCatEl = document.getElementById('autogest-gasto-cat');
    const bannerEl = document.getElementById('g-cash-limit-warning');
    const profCur = typeof getProfile === 'function' ? getProfile() : {};
    const isDomCur = profCur && (profCur.entityType === 'personal' || profCur.entityType === 'jubilado');
    if (!isDomCur && bannerEl && gCatEl && gCatEl.value === 'dietas' && String(metVal).toLowerCase() === 'efectivo') {
      const dietaMsg = '⚠️ Manutención en efectivo (Art. 30.2.5ª.b LIRPF): Hacienda exige pago electrónico (tarjeta, transferencia o Bizum) para deducir dietas en IRPF. En efectivo computará 0,00 €.';
      bannerEl.textContent = bannerEl.textContent ? `${bannerEl.textContent} · ${dietaMsg}` : dietaMsg;
      bannerEl.style.display = 'block';
    }
  }
}

function updateFormTotal(prefix) {
  if (prefix === 'g-') {
    updateGastoTotal();
  } else if (prefix === 'gr-') {
    updateGastoRecurrenteTotal();
  }
}

function getGastoCategoryGroup(g) {
  if (g.recurrenteId) {
    return 'Gastos Fijos y Recurrentes';
  }
  if (g.categoria) {
    const c = g.categoria;
    if (c === 'materiales') return 'Materiales y Suministros';
    if (c === 'maquinaria') return 'Maquinaria y Herramientas';
    if (c === 'vehiculo') return 'Vehículo y Combustible';
    if (c === 'oficina') return 'Oficina y Equipos';
    if (c === 'inversion') {
      const cat = (g.amortCat || '').toLowerCase();
      if (cat.includes('maquinaria') || cat.includes('taller') || cat.includes('herramienta')) return 'Maquinaria y Herramientas';
      if (cat.includes('furgoneta') || cat.includes('vehículo') || cat.includes('transporte')) return 'Vehículo y Combustible';
      if (cat.includes('informática') || cat.includes('ordenador') || cat.includes('mobiliario') || cat.includes('oficina')) return 'Oficina y Equipos';
      return 'Maquinaria y Herramientas'; // Default
    }
    if (c === 'corriente' || c === 'salud' || c === 'otros') return 'Otros Gastos';
    
    if (c === 'Materiales y Suministros' || c === 'Maquinaria y Herramientas' || c === 'Vehículo y Combustible' || c === 'Oficina y Equipos' || c === 'Gastos Fijos y Recurrentes' || c === 'Otros Gastos') {
      return c;
    }
  }
  
  const concept = (g.concepto || '').toLowerCase();
  const prov = (g.proveedor || '').toLowerCase();
  const cat = (g.amortCat || '').toLowerCase();
  
  if (g.tipo === 'inversion') {
    if (cat.includes('maquinaria') || cat.includes('taller') || cat.includes('cortacésped')) return 'Maquinaria y Herramientas';
    if (cat.includes('herramienta') || cat.includes('poda')) return 'Maquinaria y Herramientas';
    if (cat.includes('furgoneta') || cat.includes('vehículo') || cat.includes('transporte')) return 'Vehículo y Combustible';
    if (cat.includes('informática') || cat.includes('ordenador') || cat.includes('mobiliario') || cat.includes('oficina')) return 'Oficina y Equipos';
  }
  
  // Corrientes keyword logic
  if (concept.includes('gasolina') || concept.includes('gasoil') || concept.includes('combustible') || concept.includes('repsol') || concept.includes('cepsa') || concept.includes('peaje') || concept.includes('taller furgoneta')) {
    return 'Vehículo y Combustible';
  }
  if (concept.includes('madera') || concept.includes('herraje') || concept.includes('barniz') || concept.includes('cola') || concept.includes('tornillo') || concept.includes('tablas') || concept.includes('planta') || concept.includes('tierra') || concept.includes('abono') || concept.includes('semilla')) {
    return 'Materiales y Suministros';
  }
  if (concept.includes('alquiler') || concept.includes('oficina') || concept.includes('luz') || concept.includes('agua') || concept.includes('teléfono') || concept.includes('internet')) {
    return 'Oficina y Equipos';
  }
  
  return 'Otros Gastos';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return String(dateStr);
}

function toggleGastosSort(key) {
  if (gastosSortKey === key) {
    gastosSortDesc = !gastosSortDesc;
  } else {
    gastosSortKey = key;
    gastosSortDesc = true;
  }
  
  // Actualizar los iconos de ordenación en las cabeceras
  const keys = ['fecha', 'proveedor', 'concepto', 'base', 'iva', 'total'];
  keys.forEach(k => {
    const el = document.getElementById('sort-icon-' + k);
    if (el) {
      if (k === key) {
        el.textContent = gastosSortDesc ? ' ▼' : ' ▲';
        el.style.color = 'var(--primary)';
      } else {
        el.textContent = '';
      }
    }
  });
  
  renderGastosList();
}

window.gastoStatusFilter = 'all';
function setGastoStatusFilter(val) {
  window.gastoStatusFilter = val;
  const btnAll = document.getElementById('filter-gasto-status-all');
  const btnPend = document.getElementById('filter-gasto-status-pendiente');
  const btnPag = document.getElementById('filter-gasto-status-pagado');
  
  if (btnAll) btnAll.classList.remove('active');
  if (btnPend) btnPend.classList.remove('active');
  if (btnPag) btnPag.classList.remove('active');
  
  const target = document.getElementById('filter-gasto-status-' + val);
  if (target) target.classList.add('active');
  
  renderGastosList();
}

async function renderGastosList() {
  const allGastos = await getAllGastosFromDB();
  const searchInput = document.getElementById('search-gasto') || document.getElementById('search-gasto-registry');
  const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';
  
  const filterYearEl = document.getElementById('filter-gasto-year');
  if (filterYearEl && filterYearEl.options.length === 0) {
    const currentYear = new Date().getFullYear();
    const yearsSet = new Set([currentYear, currentYear - 1, currentYear - 2]);
    (allGastos || []).forEach(g => {
      const parts = parseGastoDate(g.fecha);
      if (parts && parts.length === 3) {
        const y = parseInt(parts[0], 10);
        if (!isNaN(y)) yearsSet.add(y);
      }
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
  const selYear = filterYearEl ? (filterYearEl.value === 'all' ? 'all' : (parseInt(filterYearEl.value) || new Date().getFullYear())) : new Date().getFullYear();
  const selQuarter = document.getElementById('filter-gasto-quarter') ? document.getElementById('filter-gasto-quarter').value : 'all';
  const selCat = document.getElementById('filter-gasto-category') ? document.getElementById('filter-gasto-category').value : 'all';
  const statusFilter = window.gastoStatusFilter || 'all';

  if (typeof updateToolbarFilterBadges === 'function') {
    updateToolbarFilterBadges('gastos');
  }

  // 1. Period match (Year and Quarter) for periodGastos and graphic summary
  const periodGastos = allGastos.filter(g => {
    if (selYear !== 'all') {
      const parts = parseGastoDate(g.fecha);
      if (parts.length !== 3) return false;
      const y = parseInt(parts[0], 10);
      if (y !== selYear) return false;
    }

    if (selQuarter !== 'all') {
      const parts = parseGastoDate(g.fecha);
      if (parts.length !== 3) return false;
      const m = parseInt(parts[1], 10) - 1;
      const q = Math.floor(m / 3) + 1;
      if (q !== parseInt(selQuarter, 10)) return false;
    }
    return true;
  });

  // Update graphic summary on top of the section with period-filtered gastos
  if (typeof updateGastosSummary === 'function') {
    updateGastosSummary(periodGastos);
  }

  // 2. Filter periodGastos by Category, Status, and Search
  const filtered = periodGastos.filter(g => {
    // 3. Category match
    if (selCat !== 'all') {
      if (selCat === 'corriente') {
        if (g.tipo !== 'corriente' && g.categoria !== 'corriente') return false;
      } else if (selCat === 'inversion') {
        if (g.tipo !== 'inversion' && g.categoria !== 'inversion') return false;
      } else if (g.categoria === selCat) {
        // Coincidencia directa de categoría (salud, hogar_suministros, alimentacion, vehiculo, seguros, tributos_municipales, ocio_donaciones, otros, tributos, dietas, alquiler, etc.)
      } else {
        const mappedGroup = getGastoCategoryGroup(g);
        if ((selCat === 'materiales' || selCat === 'cat-materiales') && (g.categoria === 'materiales' || mappedGroup === 'Materiales y Suministros')) {
          // match
        } else if ((selCat === 'maquinaria' || selCat === 'cat-maquinaria' || selCat === 'cat-herramientas') && (g.categoria === 'maquinaria' || mappedGroup === 'Maquinaria y Herramientas')) {
          // match
        } else if ((selCat === 'vehiculo' || selCat === 'cat-vehiculos') && (g.categoria === 'vehiculo' || mappedGroup === 'Vehículo y Combustible')) {
          // match
        } else if ((selCat === 'oficina' || selCat === 'cat-oficina' || selCat === 'cat-informatica' || selCat === 'cat-mobiliario') && (g.categoria === 'oficina' || mappedGroup === 'Oficina y Equipos')) {
          // match
        } else if ((selCat === 'otros' || selCat === 'cat-otros') && (g.categoria === 'otros' || mappedGroup === 'Otros Gastos')) {
          // match
        } else {
          return false;
        }
      }
    }

    // 4. Status match
    if (statusFilter === 'pendiente') {
      if (getGastoStatus(g) !== 'pendiente') return false;
    } else if (statusFilter === 'pagado') {
      if (getGastoStatus(g) === 'pendiente') return false;
    } else if (statusFilter === 'vencido') {
      if (!isGastoOverdue(g)) return false;
    } else if (statusFilter === 'recurrente') {
      if (!g.recurrenteId) return false;
    }

    // 5. Search match
    if (searchVal) {
      const prov = (g.proveedor || 'Gasto General').toLowerCase();
      const concept = (g.concepto || '').toLowerCase();
      const catText = (g.amortCat || '').toLowerCase();
      if (!prov.includes(searchVal) && !concept.includes(searchVal) && !catText.includes(searchVal)) {
        return false;
      }
    }

    return true;
  });

  // Sort
  filtered.sort((a, b) => {
    let valA, valB;
    if (gastosSortKey === 'fecha') {
      valA = a.fecha || '';
      valB = b.fecha || '';
      return gastosSortDesc ? valB.localeCompare(valA) : valA.localeCompare(valB);
    } else if (gastosSortKey === 'proveedor') {
      valA = (a.proveedor || '').toLowerCase();
      valB = (b.proveedor || '').toLowerCase();
      return gastosSortDesc ? valB.localeCompare(valA) : valA.localeCompare(valB);
    } else if (gastosSortKey === 'concepto') {
      valA = (a.concepto || '').toLowerCase();
      valB = (b.concepto || '').toLowerCase();
      return gastosSortDesc ? valB.localeCompare(valA) : valA.localeCompare(valB);
    } else if (gastosSortKey === 'base') {
      valA = parseFloat(a.base) || 0;
      valB = parseFloat(b.base) || 0;
      return gastosSortDesc ? valB - valA : valA - valB;
    } else if (gastosSortKey === 'iva') {
      valA = parseInt(a.ivaRate) || 0;
      valB = parseInt(b.ivaRate) || 0;
      return gastosSortDesc ? valB - valA : valA - valB;
    } else if (gastosSortKey === 'total') {
      valA = parseFloat(a.total) || 0;
      valB = parseFloat(b.total) || 0;
      return gastosSortDesc ? valB - valA : valA - valB;
    }
    return 0;
  });

  // Render Table
  const tbody = document.getElementById('gastos-list-tbody');
  if (tbody) {
    tbody.innerHTML = '';
    filtered.forEach(g => {
      const prov = g.proveedor || 'Gasto General';
      const isInv = g.tipo === 'inversion';
      const badgeHtml = isInv 
        ? `<br><span style="font-size:9px; background:rgba(54, 122, 161, 0.12); color:var(--primary); padding:2px 4px; border-radius:4px; font-weight:600; display:inline-flex; align-items:center; gap:3px;"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-package"/></svg> Inversión (Amort. ${g.amortPct}%)</span>` 
        : '';
      const recurBadge = g.recurrenteId 
        ? `<br><span class="badge-recurrent-item" style="display:inline-flex; align-items:center; gap:3px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-refresh"/></svg> Gasto Recurrente</span>`
        : '';
        
      const isPendiente = getGastoStatus(g) === 'pendiente';
      let statusBadge = '';
      if (isPendiente) {
        let isLate = false;
        if (g.dueDate) {
          const due = new Date(g.dueDate);
          const now = new Date();
          due.setHours(0,0,0,0);
          now.setHours(0,0,0,0);
          isLate = due < now;
        }
        const dueText = g.dueDate ? ` (Vence: ${formatDate(g.dueDate)})` : '';
        const badgeColor = isLate ? 'var(--danger)' : '#ff9800';
        const badgeBg = isLate ? 'rgba(255, 82, 82, 0.1)' : 'rgba(255, 152, 0, 0.1)';
        statusBadge = `<br><span style="font-size:9px; background:${badgeBg}; color:${badgeColor}; padding:2px 4px; border-radius:4px; font-weight:600; display:inline-flex; align-items:center; gap:3px; margin-top:4px;"><svg class="ag-icon ag-icon-xs ag-icon-warning"><use href="#ag-icon-alert"/></svg> PENDIENTE${dueText}</span>`;
      }

      let catText = CATEGORY_LABELS[g.categoria] || '';
      if (g.categoria === 'otros' && g.categoriaOtro) {
        catText = `${g.categoriaOtro}`;
      } else if (g.recurrenteId) {
        catText = `Fijo / Recurrente`;
      }
      const catBadge = catText 
        ? `<span class="badge-gasto-cat" style="font-size:10px; padding:2px 6px; border-radius:4px; background:var(--bg-input); border:1px solid var(--border-color); color:var(--text-dim);">${esc(catText)}</span>` 
        : '';
      
      let clientBadge = '';
      if (g.clienteNombre || g.clienteId) {
        const cName = g.clienteNombre || ('Cliente #' + g.clienteId);
        clientBadge = `<br><span style="font-size:9px; background:rgba(0, 188, 212, 0.12); color:#00838f; padding:2px 5px; border-radius:4px; font-weight:600; display:inline-flex; align-items:center; gap:3px; margin-top:2px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-building"/></svg> Cliente: ${esc(cName)}</span>`;
      }
      
      let afectBadge = '';
      if (typeof getGastoTaxMultipliers === 'function') {
        const { multiplierIVA, multiplierIRPF } = getGastoTaxMultipliers(g);
        if (multiplierIVA !== 1 || multiplierIRPF !== 1) {
          const ivaPct = (multiplierIVA * 100).toFixed(0);
          const irpfPct = (multiplierIRPF * 100).toFixed(multiplierIRPF < 0.1 && multiplierIRPF > 0 ? 1 : 0);
          afectBadge = `<br><span style="font-size:9px; background:rgba(255, 152, 0, 0.12); color:#e65100; padding:2px 5px; border-radius:4px; font-weight:600; display:inline-flex; align-items:center; gap:3px; margin-top:2px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-scale"/></svg> Deducción: IVA ${ivaPct}% | IRPF ${irpfPct}%</span>`;
        }
      }

      let finanBadge = '';
      if (g.isPlazo || g.isVirtualParent) {
        const tipoMap = {
          'prestamo': (typeof t === 'function' && t('gasto_finan_prestamo')) ? t('gasto_finan_prestamo') : 'Préstamo',
          'leasing': (typeof t === 'function' && t('gasto_finan_leasing')) ? t('gasto_finan_leasing') : 'Leasing',
          'renting': (typeof t === 'function' && t('gasto_finan_renting')) ? t('gasto_finan_renting') : 'Renting',
          'simple': (typeof t === 'function' && t('gasto_finan_fraccionado')) ? t('gasto_finan_fraccionado') : 'Fraccionado'
        };
        const tipoName = tipoMap[g.plazoTipo] || ((typeof t === 'function' && t('gasto_finan_a_plazos')) ? t('gasto_finan_a_plazos') : 'A plazos');
        const numCuotas = g.plazoNum || 3;
        const cuotasLabel = (typeof t === 'function' && t('gasto_finan_cuotas')) ? t('gasto_finan_cuotas') : 'cuotas';
        finanBadge = `<br><span style="font-size:9px; background:rgba(156, 39, 176, 0.12); color:#7b1fa2; padding:2px 5px; border-radius:4px; font-weight:600; display:inline-flex; align-items:center; gap:3px; margin-top:2px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-calendar"/></svg> ${esc(tipoName)} (${numCuotas} ${cuotasLabel})</span>`;
      }

      let recargoBadge = '';
      if (g.recargoPct && parseFloat(g.recargoPct) > 0) {
        const rPctLabel = String(g.recargoPct).replace('.', ',');
        const rCuotaLabel = eur(g.recargoCuota || 0);
        recargoBadge = `<br><span style="font-size:9px; background:rgba(245, 158, 11, 0.14); color:#d97706; padding:2px 5px; border-radius:4px; font-weight:700; display:inline-flex; align-items:center; gap:3px; margin-top:2px;">🏪 +${rPctLabel}% R.Eq. (${rCuotaLabel} €)</span>`;
      }

      const ivaColDisplay = (g.recargoPct && parseFloat(g.recargoPct) > 0)
        ? `${g.ivaRate}% <small style="color:#d97706; font-weight:700;">+${String(g.recargoPct).replace('.', ',')}%</small>`
        : `${g.ivaRate}%`;

      const auditBadge = (typeof renderEntityAuditBadgeHTML === 'function')
        ? renderEntityAuditBadgeHTML(g, 'gastos', g.id)
        : '';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="padding:8px 4px;">${formatDate(g.fecha)}</td>
        <td style="padding:8px 4px; font-weight:600;">${esc(prov)}</td>
        <td style="padding:8px 4px; line-height:1.4;">
          <div style="display:flex; align-items:center; flex-wrap:wrap; gap:4px;">
            ${catBadge} <span style="vertical-align:middle;">${esc(g.concepto)}</span>
          </div>
          ${badgeHtml}${recurBadge}${statusBadge}${recargoBadge}${afectBadge}${clientBadge}${finanBadge}${auditBadge ? '<br>' + auditBadge : ''}
        </td>
        <td style="padding:8px 4px;">${eur(g.base)} €</td>
        <td style="padding:8px 4px;">${ivaColDisplay}</td>
        <td style="padding:8px 4px; font-weight:bold;">${eur(g.total)} €</td>
        <td style="padding:8px 4px; text-align:right;">
          ${isPendiente ? `<button onclick="markGastoAsPagado(${g.id})" style="background:none; border:none; color:#4caf50; font-size:14px; cursor:pointer; padding:2px 6px; margin-right:4px;" title="Marcar como pagado"><svg class="ag-icon ag-icon-xs ag-icon-success"><use href="#ag-icon-arrow-down-right"/></svg></button>` : ''}
          <button onclick="editGasto(${g.id})" style="background:none; border:none; color:var(--primary); font-size:14px; cursor:pointer; padding:2px 6px; margin-right:4px;" title="Editar"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg></button>
          <button onclick="deleteGasto(${g.id})" style="background:none; border:none; color:var(--danger); font-size:14px; cursor:pointer; padding:2px 6px;" title="Eliminar"><svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-trash"/></svg></button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  // Update total
  const totalVal = filtered.reduce((sum, g) => sum + g.total, 0);
  const totalLabel = document.getElementById('gastos-list-total');
  if (totalLabel) totalLabel.textContent = eur(Math.round((totalVal + Number.EPSILON) * 100) / 100) + ' €';

  // Render Agenda slightly delayed to ensure DOM is painted
  setTimeout(async () => {
    await renderAgendaPagos();
  }, 50);
}

async function markGastoAsPagado(id) {
  const allGastos = await getAllGastosFromDB();
  const g = allGastos.find(item => item.id === id);
  if (!g) return;
  g.status = 'pagado';
  g.estado_pago = 'pagado';
  await saveGastoToDB(g);
  await renderGastosList();
  updateDashboard();
}

function toggleAgendaPagos() {
  const content = document.getElementById('agenda-pagos-content');
  const icon = document.getElementById('agenda-pagos-toggle-icon');
  if (content && icon) {
    const isHidden = content.style.display === 'none';
    content.style.display = isHidden ? 'block' : 'none';
    icon.textContent = isHidden ? '▲' : '▼';
    localStorage.setItem('autogest_agenda_collapsed', isHidden ? 'true' : 'false');
  }
}

function initAgendaPagosCollapse() {
  const content = document.getElementById('agenda-pagos-content');
  const icon = document.getElementById('agenda-pagos-toggle-icon');
  if (content && icon) {
    const collapsed = localStorage.getItem('autogest_agenda_collapsed') === 'true';
    content.style.display = collapsed ? 'none' : 'block';
    icon.textContent = collapsed ? '▼' : '▲';
  }
}

function getNextOccurrenceWithin30Days(template, today, thirtyDaysLater) {
  const fechaInicioStr = template.fechaInicio;
  if (!fechaInicioStr) return null;
  
  let currentDate = new Date(fechaInicioStr + 'T00:00:00');
  const endDate = template.fechaFin ? new Date(template.fechaFin + 'T00:00:00') : null;
  
  let safetyCounter = 0;
  while (safetyCounter < 500) {
    safetyCounter++;
    
    if (currentDate >= today && currentDate <= thirtyDaysLater) {
      if (endDate && currentDate > endDate) {
        return null;
      }
      return new Date(currentDate);
    }
    
    if (currentDate > thirtyDaysLater) {
      return null;
    }
    
    if (template.frecuencia === 'diario') {
      currentDate.setDate(currentDate.getDate() + 1);
    } else if (template.frecuencia === 'semanal') {
      currentDate.setDate(currentDate.getDate() + 7);
    } else if (template.frecuencia === 'mensual' || template.frecuencia === 'bimensual' || template.frecuencia === 'trimestral' || template.frecuencia === 'semestral') {
      const originalDay = new Date(fechaInicioStr + 'T00:00:00').getDate();
      const monthsToAdd = template.frecuencia === 'mensual' ? 1 : template.frecuencia === 'bimensual' ? 2 : template.frecuencia === 'trimestral' ? 3 : 6;
      currentDate.setMonth(currentDate.getMonth() + monthsToAdd);
      const maxDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
      currentDate.setDate(Math.min(originalDay, maxDay));
    } else if (template.frecuencia === 'anual') {
      currentDate.setFullYear(currentDate.getFullYear() + 1);
    } else {
      break;
    }
  }
  return null;
}

async function renderAgendaPagos() {
  const timeline = document.getElementById('agenda-pagos-timeline');
  if (!timeline) return;
  
  const allGastos = await getAllGastosFromDB();
  const allTemplates = await getAllRecurrentesFromDB();
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().substring(0, 10);
  
  const thirtyDaysLater = new Date(today);
  thirtyDaysLater.setDate(today.getDate() + 30);
  const thirtyDaysLaterStr = thirtyDaysLater.toISOString().substring(0, 10);
  
  const agendaItems = [];
  
  // 1. Gather future expenses (including installments)
  allGastos.forEach(g => {
    if (g.isVirtualParent && g.plazoNum > 0) {
      const parentTotal = g.total || 0;
      const plazoTipo = g.plazoTipo || 'simple';
      const interesTotal = g.plazoInteresTotal || 0;
      
      let amountPerInstallment = parentTotal / g.plazoNum;
      if (plazoTipo === 'prestamo' || plazoTipo === 'leasing') {
        amountPerInstallment = (parentTotal + interesTotal) / g.plazoNum;
      }
      
      for (let i = 0; i < g.plazoNum; i++) {
        const instDate = calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo);
        if (instDate >= todayStr && instDate <= thirtyDaysLaterStr) {
          agendaItems.push({
            type: 'gasto',
            date: instDate,
            concept: `${g.concepto} [${i+1}/${g.plazoNum}]`,
            proveedor: g.proveedor,
            total: Math.round((amountPerInstallment + Number.EPSILON) * 100) / 100,
            isPlazo: true,
            plazoNum: g.plazoNum,
            plazoIndex: i + 1,
            id: g.id
          });
        }
      }
    } else {
      let shouldInclude = false;
      let targetDate = g.dueDate || g.fecha || '';
      
      if (g.status === 'pendiente') {
        if (targetDate && targetDate <= thirtyDaysLaterStr) {
          shouldInclude = true;
        }
      } else {
        if (g.fecha && g.fecha >= todayStr && g.fecha <= thirtyDaysLaterStr && g.status !== 'pagado') {
          shouldInclude = true;
          targetDate = g.fecha;
        }
      }
      
      if (shouldInclude) {
        agendaItems.push({
          type: 'gasto',
          date: targetDate,
          concept: g.concepto,
          proveedor: g.proveedor,
          total: g.total,
          isPlazo: g.isPlazo || false,
          plazoNum: g.plazoNum || null,
          plazoIndex: g.plazoIndex || null,
          id: g.id,
          isPendienteReal: g.status === 'pendiente'
        });
      }
    }
  });
  
  // 2. Gather projected recurring expenses
  allTemplates.forEach(t => {
    const nextOcc = getNextOccurrenceWithin30Days(t, today, thirtyDaysLater);
    if (nextOcc) {
      const dateStr = nextOcc.toISOString().substring(0, 10);
      const alreadyGenerated = allGastos.some(g => g.recurrenteId === t.id && g.fecha === dateStr);
      if (!alreadyGenerated) {
        agendaItems.push({
          type: 'recurrente',
          date: dateStr,
          concept: t.concepto,
          proveedor: t.proveedor,
          total: t.total,
          isPlazo: false,
          id: t.id
        });
      }
    }
  });
  
  // 3. Sort chronologically
  agendaItems.sort((a, b) => {
    const da = a.date || '';
    const db = b.date || '';
    return da.localeCompare(db);
  });
  
  let cajaComprometida = 0;
  timeline.innerHTML = '';
  
  if (agendaItems.length === 0) {
    timeline.innerHTML = `<div style="padding:12px; text-align:center; color:var(--text-dim); font-size:12px;" data-i18n="agenda_no_payments">No hay compromisos de pago en los próximos 30 días. ¡Todo al día! </div>`;
    document.getElementById('agenda-caja-comprometida').textContent = '0,00 €';
    return;
  }
  
  agendaItems.forEach(item => {
    cajaComprometida += item.total;
    
    const itemDate = new Date(item.date + 'T00:00:00');
    const timeDiff = itemDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    let alertColor, alertBg;
    if (daysDiff < 0) {
      alertColor = 'var(--danger)';
      alertBg = 'rgba(239, 83, 80, 0.08)';
    } else if (daysDiff < 5) {
      alertColor = 'var(--danger)';
      alertBg = 'rgba(239, 83, 80, 0.08)';
    } else if (daysDiff <= 15) {
      alertColor = '#ff9800';
      alertBg = 'rgba(255, 152, 0, 0.08)';
    } else {
      alertColor = 'var(--success)';
      alertBg = 'rgba(76, 175, 80, 0.08)';
    }
    
    let daysLabel = '';
    if (daysDiff < 0) {
      daysLabel = `VENCIDO HACE ${Math.abs(daysDiff)}D`;
    } else if (daysDiff === 0) {
      daysLabel = 'Hoy';
    } else if (daysDiff === 1) {
      daysLabel = 'Mañana';
    } else {
      daysLabel = `En ${daysDiff} días`;
    }
    
    const details = item.isPlazo ? ` [${item.plazoIndex}/${item.plazoNum}]` : '';
    let categoryText = item.type === 'recurrente' ? 'Recurrente' : 'Gasto';
    if (item.isPendienteReal) {
      categoryText = 'Pendiente';
    }
    
    const div = document.createElement('div');
    div.style.display = 'flex';
    div.style.alignItems = 'center';
    div.style.justifyContent = 'space-between';
    div.style.padding = '8px 10px';
    div.style.borderLeft = `3px solid ${alertColor}`;
    div.style.background = 'var(--bg-card)';
    div.style.borderRadius = '6px';
    div.style.boxShadow = '0 1px 3px rgba(0,0,0,0.02)';
    div.style.fontSize = '12px';
    
    div.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:2px; flex:1;">
        <div style="font-weight:600; color:var(--text-main); display:flex; align-items:center; gap:6px;">
          <span>${esc(item.proveedor)}</span>
          <span style="font-size:9px; font-weight:bold; color:${alertColor}; background:${alertBg}; padding:1px 5px; border-radius:10px;">${daysLabel}</span>
        </div>
        <div style="font-size:10px; color:var(--text-dim); line-height:1.2;">
          ${esc(item.concept)}${details} <span style="font-size:9px; background:var(--bg-input); border:1px solid var(--border-color); border-radius:4px; padding:1px 4px; margin-left:4px;">${categoryText}</span>
        </div>
      </div>
      <div style="font-weight:700; color:var(--text-main); font-size:13px; margin-left:10px; text-align:right;">
        ${eur(item.total)} €
      </div>
    `;
    timeline.appendChild(div);
  });
  
  document.getElementById('agenda-caja-comprometida').textContent = eur(Math.round((cajaComprometida + Number.EPSILON) * 100) / 100) + ' €';
}

// =========================================================================
// RESUMEN GRÁFICO DE GASTOS Y ESTADO DE PAGOS (HEMICICLO INTERACTIVO)
// =========================================================================
let gastosHemicicloSlices = [];
let gastosHemicicloHoveredIdx = -1;

function isGastoOverdue(g) {
  if (!g) return false;
  if (getGastoStatus(g) !== 'pendiente') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueStr = g.dueDate || g.vencimiento;
  if (dueStr) {
    const d = new Date(dueStr + (String(dueStr).includes('T') ? '' : 'T00:00:00'));
    if (!isNaN(d.getTime())) {
      d.setHours(0, 0, 0, 0);
      return d.getTime() < today.getTime();
    }
  }
  if (g.fecha) {
    const f = new Date(g.fecha + (String(g.fecha).includes('T') ? '' : 'T00:00:00'));
    if (!isNaN(f.getTime())) {
      f.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today.getTime() - f.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays > 30;
    }
  }
  return false;
}

function updateGastosSummary(gastos) {
  const container = document.getElementById('gastos-summary-card') || document.getElementById('gastos-breakdown-container');
  if (!container) return;

  const hidePagadosEl = document.getElementById('gastos-hide-pagados');
  const savedHide = localStorage.getItem('autogest_gastos_hide_pagados');
  const hidePagados = hidePagadosEl ? hidePagadosEl.checked : (savedHide === 'true');
  if (hidePagadosEl && hidePagadosEl.checked !== hidePagados) {
    hidePagadosEl.checked = hidePagados;
  }

  // Restore collapsed state if applicable (V3: collapsed by default)
  const savedGastosColl = localStorage.getItem('autogest_gastos_chart_collapsed');
  const isCollapsed = savedGastosColl === null ? true : savedGastosColl === 'true';
  const contentEl = document.getElementById('gastos-breakdown-content');
  const toggleBtn = document.getElementById('gastos-chart-toggle-btn');
  if (contentEl) contentEl.style.display = isCollapsed ? 'none' : 'block';
  if (toggleBtn) toggleBtn.textContent = isCollapsed ? 'Ver gráfico ▾' : 'Ocultar ▲';

  // Aggregate totals
  let pagadosTotal = 0, pagadosCount = 0;
  let pendientesTotal = 0, pendientesCount = 0;
  let vencidosTotal = 0, vencidosCount = 0;
  let recurrentesTotal = 0, recurrentesCount = 0;

  (gastos || []).forEach(g => {
    const total = parseFloat(g.total) || 0;
    const isRec = !!g.recurrenteId;
    if (isRec) {
      recurrentesTotal += total;
      recurrentesCount++;
    }

    const st = getGastoStatus(g);
    if (st === 'pendiente') {
      if (isGastoOverdue(g)) {
        vencidosTotal += total;
        vencidosCount++;
      } else {
        pendientesTotal += total;
        pendientesCount++;
      }
    } else {
      pagadosTotal += total;
      pagadosCount++;
    }
  });

  const slices = [];

  if (!hidePagados && pagadosTotal > 0) {
    slices.push({
      id: 'pagado',
      name: 'Gastos Pagados',
      value: pagadosTotal,
      count: pagadosCount,
      color: '#10b981', // Verde éxito
      filterVal: 'pagado'
    });
  }

  if (pendientesTotal > 0) {
    slices.push({
      id: 'pendiente',
      name: 'En plazo (Pendientes)',
      value: pendientesTotal,
      count: pendientesCount,
      color: '#f59e0b', // Ámbar advertencia
      filterVal: 'pendiente'
    });
  }

  if (vencidosTotal > 0) {
    slices.push({
      id: 'vencido',
      name: 'Gastos Vencidos',
      value: vencidosTotal,
      count: vencidosCount,
      color: '#ef4444', // Rojo peligro
      filterVal: 'vencido'
    });
  }

  if (recurrentesTotal > 0) {
    slices.push({
      id: 'recurrente',
      name: 'Fijos / Suscripciones',
      value: recurrentesTotal,
      count: recurrentesCount,
      color: '#8b5cf6', // Violeta suscripciones
      filterVal: 'recurrente'
    });
  }

  const grandTotal = slices.reduce((acc, s) => acc + s.value, 0);
  slices.forEach(s => {
    s.pct = grandTotal > 0 ? (s.value / grandTotal) * 100 : 0;
  });

  gastosHemicicloSlices = slices;

  // Center display update
  const totalEl = document.getElementById('gastos-hemiciclo-total');
  const labelEl = document.getElementById('gastos-hemiciclo-label');
  const eurFormat = (val) => typeof eur === 'function' ? eur(val) : Number(val || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (totalEl) {
    if (hidePagados) {
      const pendingSum = pendientesTotal + vencidosTotal;
      totalEl.textContent = eurFormat(pendingSum) + ' €';
    } else {
      const spentSum = pagadosTotal + pendientesTotal + vencidosTotal;
      totalEl.textContent = eurFormat(spentSum) + ' €';
    }
  }

  if (labelEl) {
    if (hidePagados) {
      if ((pendientesTotal + vencidosTotal) === 0 && recurrentesTotal === 0) {
        labelEl.textContent = '¡Al día! Sin pagos pendientes';
      } else {
        labelEl.textContent = 'Pendiente de Pago';
      }
    } else {
      labelEl.textContent = 'Total Gastos';
    }
  }

  // Draw chart
  const canvas = document.getElementById('gastos-hemiciclo-canvas');
  if (canvas) {
    drawGastosHemiciclo(canvas, slices, grandTotal, -1);
    initGastosHemicicloEvents();
  }

  // Render interactive legend pills
  renderGastosLegend({
    pagados: { total: pagadosTotal, count: pagadosCount, hidden: hidePagados },
    pendientes: { total: pendientesTotal, count: pendientesCount },
    vencidos: { total: vencidosTotal, count: vencidosCount },
    recurrentes: { total: recurrentesTotal, count: recurrentesCount }
  });

  // V3 Pulse Bar
  const pulseTotalEl = document.getElementById('v3-gastos-pulse-total');
  const pulseTrackEl = document.getElementById('v3-gastos-pulse-track');
  const pulseMetaEl = document.getElementById('v3-gastos-pulse-meta');
  const spentSum = pagadosTotal + pendientesTotal + vencidosTotal;
  const shownSum = hidePagados ? (pendientesTotal + vencidosTotal) : spentSum;
  if (pulseTotalEl) pulseTotalEl.textContent = eurFormat(shownSum) + ' €';
  if (pulseMetaEl) pulseMetaEl.textContent = `Pagado ${eurFormat(pagadosTotal)} € · Pendiente ${eurFormat(pendientesTotal + vencidosTotal)} €`;
  if (pulseTrackEl) {
    if (spentSum > 0) {
      const pPaid = (pagadosTotal / spentSum) * 100;
      const pPend = (pendientesTotal / spentSum) * 100;
      const pOver = (vencidosTotal / spentSum) * 100;
      pulseTrackEl.innerHTML = `<span class="v3-pulse-seg v3-pulse-seg--paid" style="width:${pPaid.toFixed(1)}%"></span><span class="v3-pulse-seg v3-pulse-seg--pending" style="width:${pPend.toFixed(1)}%"></span><span class="v3-pulse-seg v3-pulse-seg--overdue" style="width:${pOver.toFixed(1)}%"></span>`;
    } else {
      pulseTrackEl.innerHTML = '';
    }
  }
}

function renderGastosVisualSummary(gastos) {
  updateGastosSummary(gastos);
}

function drawGastosHemiciclo(canvas, slices, grandTotal, hoveredIdx = -1) {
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

function initGastosHemicicloEvents() {
  const canvas = document.getElementById('gastos-hemiciclo-canvas');
  const tooltip = document.getElementById('gastos-hemiciclo-tooltip');
  if (!canvas || canvas.dataset.hasEvents) return;
  canvas.dataset.hasEvents = 'true';

  canvas.addEventListener('mousemove', (e) => {
    if (!gastosHemicicloSlices || gastosHemicicloSlices.length === 0) return;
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
      foundIdx = gastosHemicicloSlices.findIndex(s => angle >= s.startAngle && angle <= s.endAngle);
    }

    if (foundIdx !== gastosHemicicloHoveredIdx) {
      gastosHemicicloHoveredIdx = foundIdx;
      drawGastosHemiciclo(canvas, gastosHemicicloSlices, gastosHemicicloSlices.reduce((a, b) => a + b.value, 0), gastosHemicicloHoveredIdx);
    }

    if (foundIdx !== -1 && tooltip) {
      const slice = gastosHemicicloSlices[foundIdx];
      const eurFormat = (val) => typeof eur === 'function' ? eur(val) : Number(val || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      const ttTitle = document.getElementById('gastos-hemiciclo-tt-title');
      const ttVal = document.getElementById('gastos-hemiciclo-tt-val');
      const ttPct = document.getElementById('gastos-hemiciclo-tt-pct');
      const ttCount = document.getElementById('gastos-hemiciclo-tt-count');

      if (ttTitle) ttTitle.textContent = slice.name;
      if (ttVal) {
        ttVal.textContent = eurFormat(slice.value) + ' €';
        ttVal.style.color = slice.color;
      }
      if (ttPct) ttPct.textContent = `${slice.pct.toFixed(1)}% del gráfico`;
      if (ttCount) ttCount.textContent = `${slice.count} ${slice.count === 1 ? 'gasto' : 'gastos'}`;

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
    gastosHemicicloHoveredIdx = -1;
    if (tooltip) tooltip.style.display = 'none';
    if (canvas) {
      canvas.style.cursor = 'default';
      drawGastosHemiciclo(canvas, gastosHemicicloSlices, gastosHemicicloSlices.reduce((a, b) => a + b.value, 0), -1);
    }
  });

  canvas.addEventListener('click', () => {
    if (gastosHemicicloHoveredIdx !== -1 && gastosHemicicloSlices[gastosHemicicloHoveredIdx]) {
      const slice = gastosHemicicloSlices[gastosHemicicloHoveredIdx];
      if (slice.filterVal) {
        filterGastosBySummary(slice.filterVal);
      }
    }
  });
}

function renderGastosLegend(stats) {
  const legendEl = document.getElementById('gastos-breakdown-legend');
  if (!legendEl) return;

  const eurFormat = (val) => typeof eur === 'function' ? eur(val) : Number(val || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const curFilter = window.gastoStatusFilter || 'all';

  let html = '';

  // Pagados badge
  const isPagActive = curFilter === 'pagado';
  html += `
    <div onclick="filterGastosBySummary('pagado')" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:5px 9px; border-radius:6px; background:var(--bg-input); border:1px solid ${isPagActive ? '#10b981' : (stats.pagados.hidden ? 'transparent' : 'rgba(16,185,129,0.3)')}; ${stats.pagados.hidden ? 'opacity:0.55;' : ''} ${isPagActive ? 'box-shadow:0 0 6px rgba(16,185,129,0.25);' : ''} transition:all 0.15s;" title="Clic para filtrar gastos pagados">
      <span style="width:8px; height:8px; border-radius:50%; background:#10b981; display:inline-block;"></span>
      <span style="font-weight:600; color:var(--text-main);">Pagados:</span>
      <span style="color:#10b981; font-weight:700;">${eurFormat(stats.pagados.total)} €</span>
      <span style="color:var(--text-dim); font-size:10px;">(${stats.pagados.count})</span>
      ${stats.pagados.hidden ? '<span style="font-size:9px; background:rgba(255,255,255,0.08); padding:1px 5px; border-radius:4px; color:var(--text-dim);">oculto</span>' : ''}
    </div>
  `;

  // Pendientes en plazo badge
  const isPendActive = curFilter === 'pendiente';
  html += `
    <div onclick="filterGastosBySummary('pendiente')" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:5px 9px; border-radius:6px; background:var(--bg-input); border:1px solid ${isPendActive ? '#f59e0b' : 'rgba(245,158,11,0.3)'}; ${isPendActive ? 'box-shadow:0 0 6px rgba(245,158,11,0.25);' : ''} transition:all 0.15s;" title="Clic para filtrar gastos pendientes en plazo">
      <span style="width:8px; height:8px; border-radius:50%; background:#f59e0b; display:inline-block;"></span>
      <span style="font-weight:600; color:var(--text-main);">En plazo:</span>
      <span style="color:#f59e0b; font-weight:700;">${eurFormat(stats.pendientes.total)} €</span>
      <span style="color:var(--text-dim); font-size:10px;">(${stats.pendientes.count})</span>
    </div>
  `;

  // Vencidos badge
  const hasVencidos = stats.vencidos.count > 0;
  const isVencActive = curFilter === 'vencido';
  const vencidasBorder = isVencActive ? '1px solid #ef4444' : (hasVencidos ? '1px solid rgba(239,68,68,0.5)' : '1px solid rgba(239,68,68,0.2)');
  const vencidasBg = hasVencidos ? 'rgba(239,68,68,0.1)' : 'var(--bg-input)';
  html += `
    <div onclick="filterGastosBySummary('vencido')" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:5px 9px; border-radius:6px; background:${vencidasBg}; border:${vencidasBorder}; ${isVencActive ? 'box-shadow:0 0 6px rgba(239,68,68,0.3);' : ''} transition:all 0.15s;" title="Clic para filtrar gastos vencidos">
      <span style="width:8px; height:8px; border-radius:50%; background:#ef4444; display:inline-block;"></span>
      <span style="font-weight:600; color:${hasVencidos ? '#ef4444' : 'var(--text-main)'};">Vencidos:</span>
      <span style="color:#ef4444; font-weight:700;">${eurFormat(stats.vencidos.total)} €</span>
      <span style="color:${hasVencidos ? '#ef4444' : 'var(--text-dim)'}; font-size:10px; font-weight:700;">(${stats.vencidos.count})</span>
    </div>
  `;

  // Recurrentes / Fijos badge
  const isRecActive = curFilter === 'recurrente';
  html += `
    <div onclick="filterGastosBySummary('recurrente')" style="cursor:pointer; display:inline-flex; align-items:center; gap:6px; padding:5px 9px; border-radius:6px; background:var(--bg-input); border:1px solid ${isRecActive ? '#8b5cf6' : 'rgba(139,92,246,0.3)'}; ${isRecActive ? 'box-shadow:0 0 6px rgba(139,92,246,0.25);' : ''} transition:all 0.15s;" title="Clic para filtrar gastos fijos y suscripciones">
      <span style="width:8px; height:8px; border-radius:50%; background:#8b5cf6; display:inline-block;"></span>
      <span style="font-weight:600; color:var(--text-main);">Fijos / Suscrip.:</span>
      <span style="color:#8b5cf6; font-weight:700;">${eurFormat(stats.recurrentes.total)} €</span>
      <span style="color:var(--text-dim); font-size:10px;">(${stats.recurrentes.count})</span>
    </div>
  `;

  legendEl.innerHTML = html;
}

function filterGastosBySummary(filterType) {
  if (window.gastoStatusFilter === filterType) {
    setGastoStatusFilter('all');
  } else {
    setGastoStatusFilter(filterType);
  }
}

function onGastosHidePagadosChange(checked) {
  localStorage.setItem('autogest_gastos_hide_pagados', checked ? 'true' : 'false');
  renderGastosList();
}

function toggleGastosChartCollapse() {
  const contentEl = document.getElementById('gastos-breakdown-content');
  const toggleBtn = document.getElementById('gastos-chart-toggle-btn');
  if (!contentEl) return;
  const isCurrentlyCollapsed = contentEl.style.display === 'none';
  contentEl.style.display = isCurrentlyCollapsed ? 'block' : 'none';
  if (toggleBtn) toggleBtn.textContent = isCurrentlyCollapsed ? 'Ocultar ▲' : 'Ver gráfico ▾';
  localStorage.setItem('autogest_gastos_chart_collapsed', isCurrentlyCollapsed ? 'false' : 'true');
}

function scrollToGastoForm() {
  if (typeof openGastoModal === 'function') {
    openGastoModal();
    return;
  }
  const formCard = document.getElementById('gasto-form-card');
  if (formCard) {
    formCard.scrollIntoView({ behavior: 'smooth' });
    const provInput = document.getElementById('g-prov');
    if (provInput) provInput.focus();
  }
}


function calculateInstallmentDate(startDateStr, index, frequency, customDay) {
  const parts = startDateStr.split('-');
  let year = parseInt(parts[0]);
  let month = parseInt(parts[1]) - 1;
  let day = parseInt(parts[2]);

  if (index > 0) {
    const monthsToAdd = frequency === 'trimestral' ? index * 3 : index;
    month += monthsToAdd;
    if (customDay !== null && customDay >= 1 && customDay <= 31) {
      day = customDay;
    }
    
    let targetDate = new Date(year, month, 1);
    const maxDays = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0).getDate();
    const cappedDay = Math.min(day, maxDays);
    targetDate.setDate(cappedDay);
    
    const yStr = targetDate.getFullYear();
    const mStr = String(targetDate.getMonth() + 1).padStart(2, '0');
    const dStr = String(targetDate.getDate()).padStart(2, '0');
    return `${yStr}-${mStr}-${dStr}`;
  }
  
  return startDateStr;
}

async function addGasto() {
  const gIdEl = document.getElementById('g-id');
  const fecha = document.getElementById('g-fecha').value;
  const proveedor = document.getElementById('g-prov').value.trim();
  const concepto = document.getElementById('g-concept').value.trim();
  const inputVal = parseFloat(document.getElementById('g-base').value);
  
  if (!fecha || !proveedor || !concepto || isNaN(inputVal) || inputVal <= 0) {
    return alert('Por favor, completa todos los campos correctamente.');
  }

  const ivaRateVal = parseInt(document.getElementById('g-iva').value);
  const isIvaInc = document.getElementById('g-iva-inc') ? document.getElementById('g-iva-inc').checked : true;
  const chkRec = document.getElementById('g-recargo-check');
  const chkHas = document.getElementById('g-has-recargo');
  const isRecChecked = (chkRec && chkRec.checked) || (chkHas && chkHas.checked);
  const recargoPct = isRecChecked && document.getElementById('g-recargo-pct') ? (parseFloat(document.getElementById('g-recargo-pct').value) || 0) : 0;

  // Phase 3: Retención IRPF (leída antes para calcular base correcta si IVA/IRPF incluidos)
  const irpfInput = document.getElementById('g-irpf-rate');
  const irpfRate = irpfInput && irpfInput.value ? parseFloat(irpfInput.value) : 0;

  let baseVal, ivaAmt, recargoCuota = 0, irpfAmt = 0, totalVal;
  if (isIvaInc) {
    totalVal = inputVal;
    const combinedRate = (ivaRateVal + recargoPct) / 100;
    const netFactor = 1 + combinedRate - (irpfRate / 100);
    baseVal = netFactor > 0 ? (totalVal / netFactor) : totalVal;
    baseVal = Math.round((baseVal + Number.EPSILON) * 100) / 100;
    ivaAmt = Math.round(((baseVal * (ivaRateVal / 100)) + Number.EPSILON) * 100) / 100;
    irpfAmt = Math.round((baseVal * (irpfRate / 100) + Number.EPSILON) * 100) / 100;
    recargoCuota = recargoPct > 0
      ? Math.round(((totalVal - baseVal - ivaAmt + irpfAmt) + Number.EPSILON) * 100) / 100
      : 0;
  } else {
    baseVal = inputVal;
    ivaAmt = Math.round(((baseVal * ivaRateVal / 100) + Number.EPSILON) * 100) / 100;
    recargoCuota = Math.round(((baseVal * (recargoPct / 100)) + Number.EPSILON) * 100) / 100;
    irpfAmt = Math.round((baseVal * (irpfRate / 100) + Number.EPSILON) * 100) / 100;
    totalVal = Math.round((baseVal + ivaAmt + recargoCuota - irpfAmt + Number.EPSILON) * 100) / 100;
  }

  const categoria = document.getElementById('autogest-gasto-cat').value;
  const categoriaOtro = categoria === 'otros' ? document.getElementById('g-cat-otro').value.trim() : '';
  const isAmortCheck = document.getElementById('g-amort-check').checked;
  const tipo = isAmortCheck ? 'inversion' : 'corriente';
  const bolsilloChecked = document.querySelector('input[name="gasto_bolsillo"]:checked');
  const bolsillo = bolsilloChecked ? bolsilloChecked.value : 'empresa';
  let amortPct = 0;
  let amortCat = '';
  if (isAmortCheck) {
    amortPct = parseInt(document.getElementById('g-amort-pct').value) || 12;
    const catSelect = document.getElementById('g-amort-cat');
    amortCat = catSelect.options[catSelect.selectedIndex].text;
  }

  // Phase 1: Asset Selection
  let assetId = '';
  let afectacionInmueble = 100;
  let vehiculoTipo = 'turismo';
  let usoExclusivo = false;
  if (categoria === 'vehiculo') {
    const s = document.getElementById('g-asset-vehiculo');
    if (s && s.value) {
      const vData = JSON.parse(decodeURIComponent(s.value));
      assetId = 'veh_' + vData.matricula;
      const is100 = vData.afectacion === 100 || vData.afectacion === '100' || vData.tipo === 'comercial' || vData.tipo === 'industrial' || vData.tipo === 'agente_comercial' || vData.usoExclusivo;
      afectacionInmueble = is100 ? 100 : (parseInt(vData.afectacion) || 50);
      vehiculoTipo = vData.tipo || (is100 ? 'comercial' : 'turismo');
      usoExclusivo = is100;
    }
  } else if (categoria === 'oficina' || categoria === 'materiales' || categoria === 'alquiler') {
    const s = document.getElementById('g-asset-inmueble');
    if (s && s.value) {
      const iData = JSON.parse(decodeURIComponent(s.value));
      assetId = 'inm_' + iData.nombre;
      afectacionInmueble = (iData.tipo === 'local' || categoria === 'alquiler') ? 100 : (parseFloat(iData.pctAfectacion) || 100);
    }
  }
  
  // Phase 2: Dietas
  let dietaPernocta = false;
  let dietaExtranjero = false;
  if (categoria === 'dietas') {
    const pEl = document.getElementById('g-dieta-pernocta');
    const eEl = document.getElementById('g-dieta-extranjero');
    if (pEl) dietaPernocta = pEl.checked;
    if (eEl) dietaExtranjero = eEl.checked;
  }

  const statusEl = document.querySelector('input[name="gasto_status"]:checked');
  const status = statusEl ? statusEl.value : 'pagado';
  const dueDate = document.getElementById('g-due-date').value;

  const clientSelect = document.getElementById('g-cliente-id');
  let clienteId = null;
  let clienteNombre = '';
  if (clientSelect && clientSelect.value) {
    clienteId = isNaN(clientSelect.value) ? clientSelect.value : parseInt(clientSelect.value);
    const selectedOpt = clientSelect.options[clientSelect.selectedIndex];
    clienteNombre = selectedOpt ? selectedOpt.textContent.replace(/\s*\([^)]*\)\s*$/, '').trim() : '';
  }

  const gasto = {
    fecha,
    proveedor,
    concepto,
    base: baseVal,
    ivaRate: ivaRateVal,
    ivaAmt: ivaAmt,
    recargoPct: recargoPct,
    recargoCuota: recargoCuota,
    irpfRate,
    irpfAmt,
    total: totalVal,
    tipo,
    categoria,
    categoriaOtro,
    bolsillo,
    status,
    estado_pago: status,
    dueDate,
    amortPct,
    amortCat,
    assetId,
    afectacionInmueble,
    vehiculoTipo,
    usoExclusivo,
    dietaPernocta,
    dietaExtranjero,
    clienteId,
    clienteNombre,
    operacionTipo: (document.getElementById('g-operacion-tipo') ? document.getElementById('g-operacion-tipo').value : 'interior') || 'interior',
    autoIvaRate: (document.getElementById('g-auto-iva-rate') ? (parseFloat(document.getElementById('g-auto-iva-rate').value) || 21) : 21),
    metodoPago: (document.getElementById('g-metodo-pago') ? document.getElementById('g-metodo-pago').value : 'transferencia') || 'transferencia',
    timestamp: new Date(fecha).getTime() || Date.now()
  };

  const editingId = gIdEl ? gIdEl.value : '';
  if (editingId) {
    gasto.id = parseInt(editingId);
    const allGastos = await getAllGastosFromDB();
    const originalGasto = allGastos.find(item => item.id === gasto.id);
    if (originalGasto && originalGasto.isPlazo) {
      gasto.isPlazo = true;
      gasto.plazoNum = originalGasto.plazoNum;
      gasto.plazoIndex = originalGasto.plazoIndex;
      gasto.parentGastoId = originalGasto.parentGastoId;
      gasto.plazoFrecuencia = originalGasto.plazoFrecuencia;
      gasto.plazoDiaCargo = originalGasto.plazoDiaCargo;
    }
  }

  const isPlazo = document.getElementById('g-is-plazo') ? document.getElementById('g-is-plazo').checked : false;
  
  if (isPlazo) {
    gasto.isPlazo = true;
    gasto.plazoNum = parseInt(document.getElementById('g-plazos-num').value) || 3;
    gasto.plazoFrecuencia = document.getElementById('g-plazos-frecuencia').value || 'mensual';
    const cargoDayVal = document.getElementById('g-plazos-dia-cargo').value;
    gasto.plazoDiaCargo = cargoDayVal !== '' ? parseInt(cargoDayVal) : null;
    gasto.plazoTipo = document.getElementById('g-plazos-tipo').value || 'simple';
    
    gasto.plazoInteresTotal = (gasto.plazoTipo === 'prestamo' || gasto.plazoTipo === 'leasing')
      ? (parseFloat(document.getElementById('g-plazos-interes-total').value) || 0)
      : 0;
    gasto.plazoOpcionCompra = (gasto.plazoTipo === 'leasing')
      ? (parseFloat(document.getElementById('g-plazos-opcion-compra').value) || 0)
      : 0;
    
    // We no longer generate N physical items in DB.
    // We save one parent item. Existing physical installments have plazoIndex.
    // If editing an old physical installment, we preserve its index so it doesn't become a parent.
    if (editingId && originalGasto && originalGasto.plazoIndex !== undefined) {
      gasto.plazoIndex = originalGasto.plazoIndex;
    } else {
      gasto.isVirtualParent = true; // explicitly mark as a new parent that generates virtual installments
    }
  } else {
    gasto.isPlazo = false;
    gasto.isVirtualParent = false;
    gasto.plazoTipo = null;
    gasto.plazoNum = null;
    gasto.plazoFrecuencia = null;
    gasto.plazoDiaCargo = null;
    gasto.plazoInteresTotal = 0;
    gasto.plazoOpcionCompra = 0;
  }

  if (gasto.proveedor) {
    const provNameLower = gasto.proveedor.trim().toLowerCase();
    const allProv = await getAllProveedoresFromDB();
    const existingProv = allProv.find(p => (p.nombre || '').trim().toLowerCase() === provNameLower);
    
    if (!existingProv) {
      await saveProveedorToDB({
        nombre: gasto.proveedor.trim(),
        nif: document.getElementById('g-nif') ? document.getElementById('g-nif').value : '',
        direccion: '',
        contacto: '',
        telefono: '',
        email: '',
        notas: ''
      });
    }
  }

  await saveGastoToDB(gasto);

  if (typeof checkLey112021CashWarning === 'function') {
    const prof = typeof getProfile === 'function' ? getProfile() : {};
    const cashWarn = checkLey112021CashWarning(gasto.total, gasto.metodoPago, prof);
    if (cashWarn && typeof showToast === 'function') {
      showToast(cashWarn, 'warning');
    }
  }

  const usedOcrForCurrent = !!window._currentGastoUsedOCR;
  window._currentGastoUsedOCR = false;
  if (!editingId && !usedOcrForCurrent && typeof recordManualExpenseForPlgNudge === 'function') {
    await recordManualExpenseForPlgNudge();
  }

  cancelarEdicionGasto(true);
  await renderGastosList();
  updateDashboard();
}

function toggleGastoAvanzado(forceState) {
  const wrap = document.getElementById('gasto-avanzado-wrap');
  const icon = document.getElementById('gasto-avanzado-toggle-icon');
  if (!wrap) return;
  const isOpening = typeof forceState === 'boolean' ? forceState : wrap.style.display === 'none';
  wrap.style.display = isOpening ? 'block' : 'none';
  if (icon) icon.innerText = isOpening ? '▲' : '▼';
}

async function editGasto(id) {
  const allGastos = await getAllGastosFromDB();
  const g = allGastos.find(item => item.id === id);
  if (!g) return;

  if (typeof openGastoModal === 'function') {
    openGastoModal();
  } else {
    const formCard = document.getElementById('gasto-form-card');
    if (formCard) formCard.scrollIntoView({ behavior: 'smooth' });
  }

  const gIdEl = document.getElementById('g-id');
  if (gIdEl) gIdEl.value = g.id;

  const titleEl = document.getElementById('gasto-form-title-text');
  if (titleEl) titleEl.innerHTML = ' Editando Gasto';

  const btnSave = document.getElementById('btn-save-gasto');
  if (btnSave) btnSave.innerHTML = ' Actualizar Gasto';

  const btnCancel = document.getElementById('btn-cancel-edit-gasto');
  if (btnCancel) btnCancel.style.display = 'block';

  document.getElementById('g-fecha').value = g.fecha;
  document.getElementById('g-prov').value = g.proveedor || 'Gasto General';
  document.getElementById('g-concept').value = g.concepto;
  document.getElementById('g-base').value = g.base;
  document.getElementById('g-iva').value = g.ivaRate;
  const gOpEl = document.getElementById('g-operacion-tipo');
  const gAutoIvaEl = document.getElementById('g-auto-iva-rate');
  const opTipo = g.operacionTipo || (typeof getGastoOperacionTipo === 'function' ? getGastoOperacionTipo(g) : 'interior');
  if (gOpEl) gOpEl.value = opTipo;
  if (gAutoIvaEl) gAutoIvaEl.value = String(g.autoIvaRate || 21);
  if (typeof onGastoOperacionTipoChange === 'function') onGastoOperacionTipoChange(true);
  const gMetodoEl = document.getElementById('g-metodo-pago');
  if (gMetodoEl) gMetodoEl.value = g.metodoPago || 'transferencia';
  const gRecPct = document.getElementById('g-recargo-pct');
  const gRecChk = document.getElementById('g-recargo-check');
  const gRecHas = document.getElementById('g-has-recargo');
  const savedRecPct = parseFloat(g.recargoPct) || 0;
  if (gRecPct) gRecPct.value = String(savedRecPct);
  if (gRecChk) gRecChk.checked = savedRecPct > 0;
  if (gRecHas) gRecHas.checked = savedRecPct > 0;
  
  const status = g.status || 'pagado';
  const rPagado = document.querySelector('input[name="gasto_status"][value="pagado"]');
  const rPendiente = document.querySelector('input[name="gasto_status"][value="pendiente"]');
  if (status === 'pagado') {
    if(rPagado) rPagado.checked = true;
    document.getElementById('g-due-date-wrap').style.display = 'none';
  } else {
    if(rPendiente) rPendiente.checked = true;
    document.getElementById('g-due-date-wrap').style.display = 'block';
    document.getElementById('g-due-date').value = g.dueDate || '';
  }
  
  // Phase 3: Set IRPF
  const irpfInput = document.getElementById('g-irpf-rate');
  if (irpfInput) irpfInput.value = g.irpfRate || 0;
  
  const ivaSelect = document.getElementById('g-iva');
  let catVal = g.categoria || 'corriente';
  if (catVal === 'inversion') {
    const ac = (g.amortCat || '').toLowerCase();
    if (ac.includes('maquinaria') || ac.includes('taller') || ac.includes('herramienta')) catVal = 'maquinaria';
    else if (ac.includes('furgoneta') || ac.includes('vehículo') || ac.includes('transporte')) catVal = 'vehiculo';
    else if (ac.includes('informática') || ac.includes('ordenador') || ac.includes('mobiliario') || ac.includes('oficina')) catVal = 'oficina';
    else catVal = 'otros';
  }
  document.getElementById('autogest-gasto-cat').value = catVal;
  
  if (catVal === 'tributos') {
    if (ivaSelect) {
      ivaSelect.value = '0';
      ivaSelect.disabled = true;
    }
  } else {
    if (ivaSelect) {
      ivaSelect.disabled = false;
    }
  }

  const gIvaInc = document.getElementById('g-iva-inc');
  if (gIvaInc) gIvaInc.checked = false;
  
  toggleCustomCategoryField('autogest-gasto-cat', 'g-cat-otro-wrap');
  const gCatOtro = document.getElementById('g-cat-otro');
  if (gCatOtro) gCatOtro.value = catVal === 'otros' ? (g.categoriaOtro || '') : '';
  
  const isInv = g.tipo === 'inversion';
  document.getElementById('g-amort-check').checked = isInv;
  toggleAmortCheck(isInv);
  
  if (isInv) {
    document.getElementById('g-amort-pct').value = g.amortPct;
    const catSelect = document.getElementById('g-amort-cat');
    if (catSelect) {
      for (let i = 0; i < catSelect.options.length; i++) {
        if (catSelect.options[i].text === g.amortCat) {
          catSelect.selectedIndex = i;
          break;
        }
      }
    }
  }

  const isPlazo = g.isPlazo || false;
  const isPlazoCheckbox = document.getElementById('g-is-plazo');
  if (isPlazoCheckbox) {
    isPlazoCheckbox.checked = isPlazo;
    togglePlazosCheck(isPlazo);
    if (isPlazo) {
      document.getElementById('g-plazos-num').value = g.plazoNum || 3;
      document.getElementById('g-plazos-frecuencia').value = g.plazoFrecuencia || 'mensual';
      document.getElementById('g-plazos-dia-cargo').value = g.plazoDiaCargo !== null && g.plazoDiaCargo !== undefined ? g.plazoDiaCargo : '';
      document.getElementById('g-plazos-tipo').value = g.plazoTipo || 'simple';
      if (typeof window.onFinancingTypeChange === 'function') window.onFinancingTypeChange(g.plazoTipo || 'simple');
      document.getElementById('g-plazos-interes-total').value = g.plazoInteresTotal || 0;
      document.getElementById('g-plazos-opcion-compra').value = g.plazoOpcionCompra || 0;
    }
  }

  if (typeof populateGastoAssetSelectors === 'function') populateGastoAssetSelectors();
  handleGastoCategoryChange();
  
  // Phase 1: Set asset selections
  if (g.assetId) {
    if (g.assetId.startsWith('veh_')) {
      const sVeh = document.getElementById('g-asset-vehiculo');
      if (sVeh) {
        Array.from(sVeh.options).forEach(opt => {
          if (opt.value && JSON.parse(decodeURIComponent(opt.value)).matricula === g.assetId.substring(4)) {
            sVeh.value = opt.value;
          }
        });
      }
    } else if (g.assetId.startsWith('inm_')) {
      const sInm = document.getElementById('g-asset-inmueble');
      if (sInm) {
        Array.from(sInm.options).forEach(opt => {
          if (opt.value && JSON.parse(decodeURIComponent(opt.value)).nombre === g.assetId.substring(4)) {
            sInm.value = opt.value;
          }
        });
      }
    }
  }

  // Phase 2: Set dietas options
  const pDietEl = document.getElementById('g-dieta-pernocta');
  const eDietEl = document.getElementById('g-dieta-extranjero');
  if (pDietEl) pDietEl.checked = !!(catVal === 'dietas' && g.dietaPernocta);
  if (eDietEl) eDietEl.checked = !!(catVal === 'dietas' && g.dietaExtranjero);

  // Vincular Cliente CRM
  if (typeof populateGastoClienteSelector === 'function') {
    await populateGastoClienteSelector(g.clienteId || '');
  }

  const hasAdvanced = (g.irpfRate && parseFloat(g.irpfRate) > 0) ||
                      (g.status && g.status === 'pendiente') ||
                      g.isPlazo ||
                      g.tipo === 'inversion' ||
                      g.clienteId ||
                      g.assetVehiculoId ||
                      g.assetInmuebleId ||
                      (catVal === 'dietas' && (g.dietaPernocta || g.dietaExtranjero)) ||
                      (catVal === 'otros' && g.categoriaOtro);
  toggleGastoAvanzado(!!hasAdvanced);

  updateGastoTotal();
}

function cancelarEdicionGasto(shouldCloseModal = false) {
  toggleGastoAvanzado(false);
  const gIdEl = document.getElementById('g-id');
  if (gIdEl) gIdEl.value = '';

  const titleEl = document.getElementById('gasto-form-title-text');
  if (titleEl) titleEl.textContent = 'Añadir Gasto Deducible';

  const btnSave = document.getElementById('btn-save-gasto');
  if (btnSave) btnSave.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-check"/></svg> Guardar Gasto';

  const btnCancel = document.getElementById('btn-cancel-edit-gasto');
  if (btnCancel) btnCancel.style.display = 'none';

  if (shouldCloseModal === true && typeof closeGastoModal === 'function') {
    closeGastoModal();
  }

  document.getElementById('g-fecha').value = new Date().toISOString().substring(0, 10);
  document.getElementById('g-prov').value = '';
  document.getElementById('g-concept').value = '';
  document.getElementById('g-base').value = '';
  const gIvaResetEl = document.getElementById('g-iva');
  if (gIvaResetEl) {
    gIvaResetEl.disabled = false;
    delete gIvaResetEl.dataset.lockedByOp;
    delete gIvaResetEl.dataset.prevIva;
    gIvaResetEl.value = '21';
  }
  const gOpResetEl = document.getElementById('g-operacion-tipo');
  if (gOpResetEl) gOpResetEl.value = 'interior';
  const gAutoResetEl = document.getElementById('g-auto-iva-rate');
  if (gAutoResetEl) gAutoResetEl.value = '21';
  const gAutoWrapEl = document.getElementById('g-auto-iva-wrap');
  if (gAutoWrapEl) gAutoWrapEl.style.display = 'none';
  const gOpHintResetEl = document.getElementById('g-operacion-hint');
  if (gOpHintResetEl) gOpHintResetEl.style.display = 'none';
  const gMetodoResetEl = document.getElementById('g-metodo-pago');
  if (gMetodoResetEl) gMetodoResetEl.value = 'transferencia';
  if (typeof updateCashLimitInlineBanner === 'function') {
    updateCashLimitInlineBanner('g-cash-limit-warning', 0, 'transferencia');
  }
  
  // Phase 3: Clear IRPF
  const irpfInput = document.getElementById('g-irpf-rate');
  if (irpfInput) irpfInput.value = '0';
  
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const isDomestic = (prof.entityType === 'jubilado' || prof.entityType === 'personal');
  renderGastoCategoryOptions(isDomestic);
  const catEl = document.getElementById('autogest-gasto-cat');
  if (catEl) {
    catEl.value = isDomestic ? 'hogar_suministros' : 'corriente';
  }
  const gIvaInc = document.getElementById('g-iva-inc');
  if (gIvaInc) gIvaInc.checked = true;

  const gRecWrap = document.getElementById('g-recargo-wrap');
  if (gRecWrap) gRecWrap.style.display = isDomestic ? 'none' : 'block';
  const gRecChk = document.getElementById('g-recargo-check');
  const gRecHas = document.getElementById('g-has-recargo');
  const gRecPct = document.getElementById('g-recargo-pct');
  const defaultRecActive = !isDomestic && Boolean(prof.recargoEquivalencia);
  if (gRecChk) gRecChk.checked = defaultRecActive;
  if (gRecHas) gRecHas.checked = defaultRecActive;
  if (gRecPct) gRecPct.value = defaultRecActive ? String(getRecargoPctForIva(21)) : '0';
  
  const gCatOtro = document.getElementById('g-cat-otro');
  if (gCatOtro) gCatOtro.value = '';
  toggleCustomCategoryField('autogest-gasto-cat', 'g-cat-otro-wrap');

  const pDietElReset = document.getElementById('g-dieta-pernocta');
  if (pDietElReset) pDietElReset.checked = false;
  const eDietElReset = document.getElementById('g-dieta-extranjero');
  if (eDietElReset) eDietElReset.checked = false;

  if (typeof populateGastoAssetSelectors === 'function') populateGastoAssetSelectors();
  if (typeof populateGastoClienteSelector === 'function') populateGastoClienteSelector('');
  handleGastoCategoryChange();

  document.getElementById('g-amort-check').checked = false;
  toggleAmortCheck(false);
  
  const isPlazoCheckbox = document.getElementById('g-is-plazo');
  if (isPlazoCheckbox) {
    isPlazoCheckbox.checked = false;
    togglePlazosCheck(false);
    document.getElementById('g-plazos-num').value = '3';
    document.getElementById('g-plazos-frecuencia').value = 'mensual';
    document.getElementById('g-plazos-dia-cargo').value = '';
    document.getElementById('g-plazos-tipo').value = 'simple';
    if (typeof window.onFinancingTypeChange === 'function') window.onFinancingTypeChange('simple');
    document.getElementById('g-plazos-interes-total').value = '0';
    document.getElementById('g-plazos-opcion-compra').value = '0';
  }

  amortWarningDismissed = false;
  updateGastoTotal();
}

async function deleteGasto(id) {
  if (confirm('¿Seguro que quieres borrar este gasto?')) {
    await deleteGastoFromDB(id);
    const gIdEl = document.getElementById('g-id');
    if (gIdEl && gIdEl.value === String(id)) {
      cancelarEdicionGasto();
    }
    await renderGastosList();
    updateDashboard();
  }
}

async function initGastosView() {
  const filterYear = document.getElementById('filter-gasto-year');
  if (filterYear && filterYear.options.length === 0) {
    const currentYear = new Date().getFullYear();
    const allGastos = typeof getAllGastosFromDB === 'function' ? (await getAllGastosFromDB()) : [];
    const yearsSet = new Set([currentYear, currentYear - 1, currentYear - 2]);
    (allGastos || []).forEach(g => {
      const parts = parseGastoDate(g.fecha);
      if (parts && parts.length === 3) {
        const y = parseInt(parts[0], 10);
        if (!isNaN(y)) yearsSet.add(y);
      }
    });
    const sortedYears = Array.from(yearsSet).sort((a, b) => b - a);

    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = 'Todos los años';
    allOpt.setAttribute('data-i18n', 'all_years');
    filterYear.appendChild(allOpt);

    sortedYears.forEach(y => {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      filterYear.appendChild(opt);
    });
    filterYear.value = currentYear;
  }

  if (typeof populateGastoClienteSelector === 'function') {
    populateGastoClienteSelector();
  }
  if (typeof populateGastoAssetSelectors === 'function') {
    populateGastoAssetSelectors();
  }
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const isDomestic = (prof.entityType === 'jubilado' || prof.entityType === 'personal');
  renderGastoCategoryOptions(isDomestic);

  cancelarEdicionGasto();
  cancelarEdicionRecurrente();
  if (typeof syncRecurringExpenses === 'function') {
    await syncRecurringExpenses();
  }
  if (typeof renderRecurrentesList === 'function') {
    await renderRecurrentesList();
  }
  if (typeof renderGastosList === 'function') {
    await renderGastosList();
  }
}

async function goToGastos() {
  pushViewToHistory('gastos');
  hideAllViews();
  const vGastos = document.getElementById('view-gastos');
  if (vGastos) vGastos.classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_expense_management', 'Gestión de Gastos');

  await initGastosView();
}

async function goToCuentasPorPagar() {
  await goToGastos();
  setGastoStatusFilter('pendiente');
}

function _getTaxStatusSafe(y, q, id) {
  if (typeof readTaxStatusStorageItem === 'function') {
    return readTaxStatusStorageItem(y, q, id);
  }
  try {
    const k = (q !== null && q !== undefined && q !== '')
      ? `autogest_tax_status_${y}_${q}_${id}`
      : `autogest_tax_status_${y}_${id}`;
    return localStorage.getItem(k) || 'pendiente';
  } catch (_) {
    return 'pendiente';
  }
}

if (typeof window !== 'undefined' && !window._activeTaxHubFilter) {
  window._activeTaxHubFilter = 'active';
}

function getApplicableFiscalModels(prof, docs = [], gastos = [], opts = {}) {
  const p = prof || {};
  const entityType = p.entityType || 'autonomo';
  const isDomestic = entityType === 'jubilado' || entityType === 'personal';
  const isSociedad = entityType === 'sociedad';
  const isComunidadBienes = entityType === 'comunidad_bienes';
  const isModulos = Boolean(!isSociedad && !isComunidadBienes && !isDomestic && p.irpfRegime === 'modulos');
  const isIvaDisabled = Boolean(p.ivaEnabled === false);
  const act = p.actividad || { categoriaVentas: true, categoriaServicios: true, opeIntracomunitarias: false };
  const scType = p.specialCollective || 'ninguno';
  const iaeRaw = String(p.iaeCode || '').trim();
  const cnaeRaw = String(p.cnaeCode || '').trim();

  const jurInfo = typeof JurisdictionEngine !== 'undefined' ? JurisdictionEngine.resolveJurisdiction(p) : null;
  const isCanarias = Boolean(jurInfo && jurInfo.effective && (jurInfo.effective.key === 'CANARIAS_IGIC' || jurInfo.effective.id === 'canarias'));

  const isReagp = !isDomestic && (scType === 'reagp' || /^(061|091)/.test(iaeRaw) || /^(01|02|03)/.test(cnaeRaw));
  const isArtistas = !isDomestic && (scType === 'artistas' || /^(01[1-9]|02[1-9]|03[1-9]|861)/.test(iaeRaw) || /^(900[1-4]|591[1-6])/.test(cnaeRaw));
  const isMarinos = !isDomestic && (scType === 'marinos_pesca' || scType === 'mineria' || /^(091|351|211\.1|231\.1|311\.0)/.test(iaeRaw) || /^(031|501|502|503|504|05|06|07|08|09)/.test(cnaeRaw));
  const isCripto = Boolean(scType === 'traders_cripto' || p.criptoExtranjero || opts.hasCriptoActivity);

  const models = [];
  if (isDomestic) {
    models.push('m100');
  } else {
    if (!isIvaDisabled && !isReagp && !p.recargoEquivalencia) {
      models.push(isCanarias ? 'm420' : 'm303');
      models.push('m390');
    } else if (!isIvaDisabled && (p.recargoEquivalencia || isReagp)) {
      models.push(isCanarias ? 'm420' : 'm303');
    }
    if (isSociedad) {
      models.push('m202', 'm200', 'm123');
    } else if (isComunidadBienes) {
      models.push('m184');
    } else if (isModulos) {
      models.push('m131');
    } else if (act.categoriaServicios || act.categoriaVentas) {
      models.push('m130');
    }
    if (act.opeIntracomunitarias) models.push('m349');
    if (p.ossEnabled) models.push('m369');
    if (String(p.ssCcc || '').trim() || opts.hasM111Activity) models.push('m111');
    if (opts.hasM115Activity) models.push('m115');
    if (opts.hasM309Activity) models.push('m309');
    if (opts.hasM347Activity) models.push('m347');
    if (isReagp) models.push('reagp');
    if (isArtistas) models.push('artistas');
    if (isMarinos) models.push('marinos');
  }
  if (isCripto) models.push('m721');

  return {
    models,
    flags: { isDomestic, isSociedad, isComunidadBienes, isModulos, isReagp, isArtistas, isMarinos, isCripto, isCanarias, isIvaDisabled }
  };
}

function applyTaxHubFilter(filterKey) {
  const mode = filterKey || (typeof window !== 'undefined' ? window._activeTaxHubFilter : 'active') || 'active';
  const grid = document.getElementById('tax-cards-grid');
  if (!grid) return;
  const cards = grid.querySelectorAll('.tax-model-card');
  cards.forEach(card => {
    const fg = card.getAttribute('data-filter-group') || 'quarterly';
    const isSim = card.getAttribute('data-simulator') === '1';
    if (mode === 'all') {
      card.style.display = 'flex';
    } else if (mode === 'annual') {
      card.style.display = (fg === 'annual') ? 'flex' : 'none';
    } else {
      card.style.display = isSim ? 'none' : 'flex';
    }
  });
  const hintEl = document.getElementById('tax-hidden-models-hint');
  if (hintEl && mode !== 'all') {
    const visCount = Array.from(cards).filter(c => c.style.display !== 'none').length;
    const countEl = hintEl.querySelector('.tax-visible-count');
    if (countEl) countEl.textContent = String(visCount);
  }
}

function setTaxHubFilter(filterKey, btnEl) {
  const mode = filterKey || 'active';
  if (typeof window !== 'undefined') {
    window._activeTaxHubFilter = mode;
  }
  const bar = document.getElementById('tax-hub-filter-bar');
  if (bar) {
    bar.querySelectorAll('.tax-filter-chip').forEach(ch => {
      ch.classList.toggle('active', btnEl ? ch === btnEl : ch.getAttribute('data-filter') === mode);
    });
  }
  if (typeof renderContabilidad === 'function') {
    renderContabilidad();
  } else {
    applyTaxHubFilter(mode);
  }
}

if (typeof window !== 'undefined') {
  window.getApplicableFiscalModels = getApplicableFiscalModels;
  window.setTaxHubFilter = setTaxHubFilter;
  window.applyTaxHubFilter = applyTaxHubFilter;
}

function getSmartTaxQuarterAndYear(date = new Date()) {
  const currentYear = date.getFullYear();
  const month = date.getMonth(); // 0-indexed: 0 = Enero, 9 = Octubre

  let targetYear = currentYear;
  let targetQuarter = 1;

  if (month === 0) {
    // Enero: Plazo voluntario de liquidación oficial del 4T del ejercicio anterior (1 al 30 de enero)
    targetYear = currentYear - 1;
    targetQuarter = 4;
  } else if (month >= 1 && month <= 3) {
    // Febrero, Marzo, Abril (1 al 20 de Abril se presenta el 1T)
    targetYear = currentYear;
    targetQuarter = 1;
  } else if (month >= 4 && month <= 6) {
    // Mayo, Junio, Julio (1 al 20 de Julio se presenta el 2T)
    targetYear = currentYear;
    targetQuarter = 2;
  } else if (month >= 7 && month <= 9) {
    // Agosto, Septiembre, Octubre (1 al 20 de Octubre se presenta el 3T)
    targetYear = currentYear;
    targetQuarter = 3;
  } else {
    // Noviembre, Diciembre: Periodo en curso de devengo del 4T
    targetYear = currentYear;
    targetQuarter = 4;
  }

  // Comprobar si el trimestre fiscal activo ya está presentado por completo en AUTOGEST
  // Si ya se presentó (M303 y M130 en 'presentado'), sugerir el siguiente periodo pendiente
  try {
    const is303Done = _getTaxStatusSafe(targetYear, targetQuarter, 'm303') === 'presentado';
    const is130Done = _getTaxStatusSafe(targetYear, targetQuarter, 'm130') === 'presentado';
    if (is303Done && is130Done) {
      if (targetQuarter < 4) {
        targetQuarter += 1;
      } else {
        targetYear += 1;
        targetQuarter = 1;
      }
    }
  } catch (e) {
    // Ignorar en entornos sin localStorage
  }

  return { year: targetYear, quarter: targetQuarter };
}

function populateTaxYearOptions(selectYear, targetYear) {
  if (!selectYear) return;
  const currentYear = new Date().getFullYear();
  const yRef = targetYear || currentYear;
  const minYear = Math.min(currentYear - 3, yRef - 1);
  const maxYear = Math.max(currentYear + 1, yRef);

  if (selectYear.options.length === 0) {
    for (let y = maxYear; y >= minYear; y--) {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      selectYear.appendChild(opt);
    }
  }
  if (targetYear) {
    let exists = false;
    for (let i = 0; i < selectYear.options.length; i++) {
      if (parseInt(selectYear.options[i].value) === parseInt(targetYear)) {
        exists = true;
        break;
      }
    }
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = targetYear;
      opt.textContent = targetYear;
      selectYear.insertBefore(opt, selectYear.firstChild);
    }
    selectYear.value = targetYear;
  }
}

async function initContabilidadView(forceDefault = false) {
  const selectYear = document.getElementById('tax-year');
  const taxQuarter = document.getElementById('tax-quarter');

  // Determinar año y trimestre inteligente o recuperado de la sesión
  const smart = (typeof getSmartTaxQuarterAndYear === 'function')
    ? getSmartTaxQuarterAndYear()
    : { year: new Date().getFullYear(), quarter: Math.floor(new Date().getMonth() / 3) + 1 };

  let targetYear = smart.year;
  let targetQuarter = smart.quarter.toString();

  if (!forceDefault && typeof sessionStorage !== 'undefined') {
    const savedYear = sessionStorage.getItem('autogest_tax_year');
    const savedQuarter = sessionStorage.getItem('autogest_tax_quarter');
    if (savedYear) targetYear = parseInt(savedYear);
    if (savedQuarter) targetQuarter = savedQuarter;
  }

  if (selectYear) {
    populateTaxYearOptions(selectYear, targetYear);
    selectYear.value = targetYear;
    if (!selectYear.dataset.listenerAttached) {
      selectYear.addEventListener('change', () => {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('autogest_tax_year', selectYear.value);
        }
      });
      selectYear.dataset.listenerAttached = 'true';
    }
  }

  if (taxQuarter) {
    taxQuarter.value = targetQuarter;
    taxQuarter.dataset.initialized = 'true';
    if (!taxQuarter.dataset.listenerAttached) {
      taxQuarter.addEventListener('change', () => {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('autogest_tax_quarter', taxQuarter.value);
        }
      });
      taxQuarter.dataset.listenerAttached = 'true';
    }
  }

  closeTaxModelPane();

  if (typeof syncRecurringExpenses === 'function') {
    await syncRecurringExpenses();
  }
  await renderContabilidad();
}

async function goToContabilidad() {
  pushViewToHistory('contabilidad');
  hideAllViews();
  document.getElementById('view-contabilidad').classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_tax_models', 'Modelos de Impuestos');

  await initContabilidadView();
}

async function renderContabilidad() {
  const selectYear = document.getElementById('tax-year');
  const taxQuarter = document.getElementById('tax-quarter');

  if (selectYear && selectYear.options.length === 0) {
    const smart = (typeof getSmartTaxQuarterAndYear === 'function')
      ? getSmartTaxQuarterAndYear()
      : { year: new Date().getFullYear(), quarter: Math.floor(new Date().getMonth() / 3) + 1 };
    let y = smart.year;
    if (typeof sessionStorage !== 'undefined') {
      const sy = sessionStorage.getItem('autogest_tax_year');
      if (sy) y = parseInt(sy);
    }
    populateTaxYearOptions(selectYear, y);
  }

  if (taxQuarter && !taxQuarter.dataset.initialized) {
    const smart = (typeof getSmartTaxQuarterAndYear === 'function')
      ? getSmartTaxQuarterAndYear()
      : { year: new Date().getFullYear(), quarter: Math.floor(new Date().getMonth() / 3) + 1 };
    let q = smart.quarter.toString();
    if (typeof sessionStorage !== 'undefined') {
      const sq = sessionStorage.getItem('autogest_tax_quarter');
      if (sq) q = sq;
    }
    taxQuarter.value = q;
    taxQuarter.dataset.initialized = 'true';
  }

  const selYear = selectYear ? (parseInt(selectYear.value) || new Date().getFullYear()) : new Date().getFullYear();
  const selQuarter = taxQuarter ? (parseInt(taxQuarter.value) || (Math.floor(new Date().getMonth() / 3) + 1)) : 1;
  const prof = typeof getProfile === 'function' ? getProfile() : (typeof DEFAULT_PROFILE !== 'undefined' ? DEFAULT_PROFILE : {});

  // 1. Load documents & expenses
  const allDocs = await getAllFromDB();
  const allGastos = await getAllGastosFromDB();
  const allClientesCrm = (typeof getAllClientesFromDB === 'function') ? (await getAllClientesFromDB()) || [] : [];
  const allProveedoresCrm = (typeof getAllProveedoresFromDB === 'function') ? (await getAllProveedoresFromDB()) || [] : [];
  if (typeof window !== 'undefined') {
    window._cachedFiscalDocs = allDocs;
    window._cachedFiscalGastos = allGastos;
    window._cachedCrmClientes = allClientesCrm;
    window._cachedCrmProveedores = allProveedoresCrm;
  }

  // --- REVENUES (INGRESOS DE FACTURAS EMITIDAS) ---
  const currentQInvoices = allDocs.filter(doc => {
    if (!doc || doc.type !== 'factura' || doc.isOmitted || doc.anulada) return false;
    const fechaRef = (doc.isAnticipo && doc.fechaCobro) ? doc.fechaCobro : doc.fecha;
    const parts = parseInvoiceDate(fechaRef);
    if (parts.length !== 3) return false;
    const m = parseInt(parts[1]) - 1;
    const y = parseInt(parts[2]);
    const q = Math.floor(m / 3) + 1;
    return y === selYear && q === selQuarter;
  });

  // Calculate Aggregates for devengado IVA & IGIC (Q-specific)
  let devBase21 = 0, devIva21 = 0;
  let devBase10 = 0, devIva10 = 0;
  let devBase4 = 0, devIva4 = 0;
  let devBaseIgic7 = 0, devIgic7 = 0;
  let devBaseIgic3 = 0, devIgic3 = 0;
  let devBaseIgic0 = 0;
  let devBaseIgicInc = 0, devIgicInc = 0;
  let devRetenciones = 0;

  currentQInvoices.forEach(inv => {
    devRetenciones += inv.irpfAmt || 0;
    const accumulateTaxItem = (p) => {
      const base = typeof getLineNetSubtotal === 'function'
        ? getLineNetSubtotal(p)
        : ((p.cant !== undefined && p.cant !== null && String(p.cant).trim() !== '' && !isNaN(parseFloat(p.cant)))
          ? (parseFloat(p.cant) * (parseFloat(p.precio) || 0))
          : (parseFloat(p.precio) || 0));
      const rate = p.iva !== undefined ? p.iva : (inv.ivaRate !== undefined ? inv.ivaRate : 10);
      
      const roundedBase = Math.round((base + Number.EPSILON) * 100) / 100;
      let cuota = roundedBase * rate / 100;
      cuota = Math.round((cuota + Number.EPSILON) * 100) / 100;

      // IVA
      if (rate === 21) {
        devBase21 += roundedBase;
        devIva21 += cuota;
      } else if (rate === 10) {
        devBase10 += roundedBase;
        devIva10 += cuota;
      } else if (rate === 4) {
        devBase4 += roundedBase;
        devIva4 += cuota;
      } else if (rate > 15) {
        devBase21 += roundedBase;
        devIva21 += cuota;
      } else if (rate > 0) {
        devBase10 += roundedBase;
        devIva10 += cuota;
      }

      // IGIC
      if (rate === 7) {
        devBaseIgic7 += roundedBase;
        devIgic7 += cuota;
      } else if (rate === 3) {
        devBaseIgic3 += roundedBase;
        devIgic3 += cuota;
      } else if (rate === 0) {
        devBaseIgic0 += roundedBase;
      } else if (rate === 9.5 || rate === 15 || rate === 20) {
        devBaseIgicInc += roundedBase;
        devIgicInc += cuota;
      }
    };
    (inv.partidas || []).forEach(p => {
      if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
        p.subpartidas.forEach(accumulateTaxItem);
      } else {
        accumulateTaxItem(p);
      }
    });
  });

  devBase21 = Math.round((devBase21 + Number.EPSILON) * 100) / 100;
  devIva21 = Math.round((devIva21 + Number.EPSILON) * 100) / 100;
  devBase10 = Math.round((devBase10 + Number.EPSILON) * 100) / 100;
  devIva10 = Math.round((devIva10 + Number.EPSILON) * 100) / 100;
  devBase4 = Math.round((devBase4 + Number.EPSILON) * 100) / 100;
  devIva4 = Math.round((devIva4 + Number.EPSILON) * 100) / 100;
  devBaseIgic7 = Math.round((devBaseIgic7 + Number.EPSILON) * 100) / 100;
  devIgic7 = Math.round((devIgic7 + Number.EPSILON) * 100) / 100;
  devBaseIgic3 = Math.round((devBaseIgic3 + Number.EPSILON) * 100) / 100;
  devIgic3 = Math.round((devIgic3 + Number.EPSILON) * 100) / 100;
  devBaseIgic0 = Math.round((devBaseIgic0 + Number.EPSILON) * 100) / 100;
  devBaseIgicInc = Math.round((devBaseIgicInc + Number.EPSILON) * 100) / 100;
  devIgicInc = Math.round((devIgicInc + Number.EPSILON) * 100) / 100;
  devRetenciones = Math.round((devRetenciones + Number.EPSILON) * 100) / 100;

  // --- EXPENSES (GASTOS REGISTRADOS) ---
  let totalDeducibleBase = 0;
  let totalDeducibleIva = 0;
  let totalInversionBase = 0;
  let totalInversionIva = 0;
  
  let m111BaseEmpleados = 0;
  let m111RetEmpleados = 0;
  let m111BaseProfesionales = 0;
  let m111RetProfesionales = 0;

  allGastos.forEach(g => {
    // Excluir traspasos entre bolsillos y gastos de bolsillo estrictamente personal
    if (g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;

    // Phase 3: Modelo 111 accumulation
    if (g.irpfAmt && g.irpfAmt > 0) {
      const parts = parseGastoDate(g.fecha);
      if (parts.length === 3) {
        const y = parseInt(parts[0]);
        const m = parseInt(parts[1]) - 1;
        const q = Math.floor(m / 3) + 1;
        if (y === selYear && q === selQuarter) {
          if (g.categoria === 'alquiler' || g.categoria === 'arrendamientos' || (g.assetType === 'inmueble' && Number(g.irpfRate) === 19)) {
            // Modelo 115 (Retenciones sobre alquileres de inmuebles urbanos) - procesado en calculateModelo115QuarterData
          } else if (g.categoria === 'sueldos_salarios') {
            m111BaseEmpleados += g.base;
            m111RetEmpleados += g.irpfAmt;
          } else {
            m111BaseProfesionales += g.base;
            m111RetProfesionales += g.irpfAmt;
          }
        }
      }
    }

    if (g.categoria === 'tributos') return; // Exclude from Modelo 303 (IVA)
    const isInv = g.tipo === 'inversion';
    
    // Phase 1: Apply Asset Afectacion rules for Indirect Taxes (IVA/IGIC)
    const { multiplierIVA } = typeof getGastoTaxMultipliers === 'function' ? getGastoTaxMultipliers(g) : { multiplierIVA: 1 };

    if (g.isVirtualParent && g.plazoNum > 0 && g.plazoTipo !== 'prestamo') {
      const basePerInstallment = (g.base * multiplierIVA) / g.plazoNum;
      const ivaPerInstallment = (g.ivaAmt * multiplierIVA) / g.plazoNum;
      
      for (let i = 0; i < g.plazoNum; i++) {
        const instDate = calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo);
        const parts = parseGastoDate(instDate); 
        if (parts.length === 3) {
          const y = parseInt(parts[0]);
          const m = parseInt(parts[1]) - 1;
          const q = Math.floor(m / 3) + 1;
          if (y === selYear && q === selQuarter) {
            if (isInv) {
              totalInversionBase += basePerInstallment;
              totalInversionIva += ivaPerInstallment;
            } else {
              totalDeducibleBase += basePerInstallment;
              totalDeducibleIva += ivaPerInstallment;
            }
          }
        }
      }
    } else {
      // Regular expense or prestamo (100% deduction on day 1)
      const parts = parseGastoDate(g.fecha); 
      if (parts.length === 3) {
        const y = parseInt(parts[0]);
        const m = parseInt(parts[1]) - 1;
        const q = Math.floor(m / 3) + 1;
        if (y === selYear && q === selQuarter) {
          if (isInv) {
            totalInversionBase += (g.base * multiplierIVA);
            totalInversionIva += (g.ivaAmt * multiplierIVA);
          } else {
            totalDeducibleBase += (g.base * multiplierIVA);
            totalDeducibleIva += (g.ivaAmt * multiplierIVA);
          }
        }
      }
    }
  });

  totalDeducibleBase = Math.round((totalDeducibleBase + Number.EPSILON) * 100) / 100;
  totalDeducibleIva = Math.round((totalDeducibleIva + Number.EPSILON) * 100) / 100;
  totalInversionBase = Math.round((totalInversionBase + Number.EPSILON) * 100) / 100;
  totalInversionIva = Math.round((totalInversionIva + Number.EPSILON) * 100) / 100;

  // Aplicar factor de Prorrata de IVA / IGIC si está configurado
  const prorrataFactor = (prof.prorrataIva !== undefined ? parseFloat(prof.prorrataIva) : 100) / 100;
  if (prorrataFactor >= 0 && prorrataFactor < 1) {
    totalDeducibleIva = Math.round((totalDeducibleIva * prorrataFactor + Number.EPSILON) * 100) / 100;
    totalInversionIva = Math.round((totalInversionIva * prorrataFactor + Number.EPSILON) * 100) / 100;
  }

  // --- POPULATE MODELO 303 (Trimestral con Arrastre de Compensación) ---
  if (typeof updateModelo303 === 'function') {
    updateModelo303(allDocs, allGastos, prof, selYear, selQuarter);
  } else {
    const m303Banner = document.getElementById('m303-recargo-equivalencia-banner');
    if (m303Banner) {
      m303Banner.style.display = Boolean(prof && prof.recargoEquivalencia) ? 'block' : 'none';
    }
    const m303Data = calculateModelo303QuarterData(allDocs, allGastos, prof, selYear, selQuarter);
    document.getElementById('m303-c01').value = m303Data.devBase21;
    document.getElementById('m303-c03').value = m303Data.devIva21;
    document.getElementById('m303-c04').value = m303Data.devBase10;
    document.getElementById('m303-c06').value = m303Data.devIva10;
    document.getElementById('m303-c07').value = m303Data.devBase4;
    document.getElementById('m303-c09').value = m303Data.devIva4;

    document.getElementById('m303-c28').value = m303Data.dedCorrienteBase;
    document.getElementById('m303-c29').value = m303Data.dedCorrienteIva;
    document.getElementById('m303-c30').value = m303Data.dedInversionBase;
    document.getElementById('m303-c31').value = m303Data.dedInversionIva;
    if (document.getElementById('m303-c67')) {
      document.getElementById('m303-c67').value = m303Data.c67;
    }
    
    recalcModelo303();
  }

  // --- POPULATE MODELO 420 (IGIC Canarias) ---
  if (document.getElementById('m420-base-7')) {
    document.getElementById('m420-base-7').value = devBaseIgic7 || devBase21;
    document.getElementById('m420-cuota-7').value = devIgic7 || (Math.round(devBase21 * 0.07 * 100) / 100);
    document.getElementById('m420-base-3').value = devBaseIgic3 || devBase10;
    document.getElementById('m420-cuota-3').value = devIgic3 || (Math.round(devBase10 * 0.03 * 100) / 100);
    document.getElementById('m420-base-0').value = devBaseIgic0 || devBase4;
    document.getElementById('m420-base-inc').value = devBaseIgicInc;
    document.getElementById('m420-cuota-inc').value = devIgicInc;
    document.getElementById('m420-ded-corriente').value = totalDeducibleIva;
    document.getElementById('m420-ded-inversion').value = totalInversionIva;
    if (typeof recalcModelo420 === 'function') recalcModelo420();
  }

  // --- POPULATE MODELO 111 (Trimestral) ---
  document.getElementById('m111-c01').value = Math.round((m111BaseEmpleados + Number.EPSILON) * 100) / 100;
  document.getElementById('m111-c02').textContent = eur(Math.round((m111RetEmpleados + Number.EPSILON) * 100) / 100) + ' €';
  document.getElementById('m111-c07').value = Math.round((m111BaseProfesionales + Number.EPSILON) * 100) / 100;
  document.getElementById('m111-c09').textContent = eur(Math.round((m111RetProfesionales + Number.EPSILON) * 100) / 100) + ' €';
  const m111Total = m111RetEmpleados + m111RetProfesionales;
  document.getElementById('m111-c30').textContent = eur(Math.round((m111Total + Number.EPSILON) * 100) / 100) + ' €';

  // --- POPULATE MODELO 190 (Resumen Anual M111) ---
  if (typeof updateModelo190 === 'function') {
    updateModelo190(allGastos, selYear);
  }

  // --- POPULATE MODELO 180 (Resumen Anual M115 Alquileres) ---
  if (typeof updateModelo180 === 'function') {
    updateModelo180(allGastos, selYear);
  }

  // --- POPULATE MODELO 115 (Alquileres Inmuebles Urbanos) ---
  const m115Data = calculateModelo115QuarterData(allGastos, selYear, selQuarter);
  if (document.getElementById('m115-c01')) {
    document.getElementById('m115-c01').value = m115Data.c01;
    document.getElementById('m115-c02').value = m115Data.c02;
    document.getElementById('m115-c03').value = m115Data.c03;
    document.getElementById('m115-c04').value = m115Data.c04.toFixed(2);
    recalcModelo115();

    const itemsContainer = document.getElementById('m115-items-list');
    if (itemsContainer) {
      if (m115Data.items.length === 0) {
        itemsContainer.innerHTML = `<span style="font-style:italic;">No hay gastos categorizados como 'Alquiler Local' en este trimestre.</span>`;
      } else {
        itemsContainer.innerHTML = m115Data.items.map(item => `
          <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-input); padding:7px 10px; border-radius:6px; border:1px solid var(--border-color);">
            <div style="display:flex; flex-direction:column;">
              <span style="font-weight:bold; color:var(--text-main);">${esc(item.proveedor)} <small style="color:var(--text-dim); font-weight:normal;">(${esc(item.nif || 'Sin NIF')})</small></span>
              <span style="font-size:10.5px; color:var(--text-dim);">${item.fecha} · ${esc(item.concepto)}</span>
            </div>
            <div style="text-align:right;">
              <span style="font-weight:bold; color:var(--danger);">${eur(item.irpfAmt)} €</span>
              <span style="font-size:10px; color:var(--text-dim); display:block;">Base: ${eur(item.base)} € (-19%)</span>
            </div>
          </div>
        `).join('');
      }
    }
  };

  // --- POPULATE MODELO 130 (Acumulado Anual Oficial con 100% de Rigor) ---
  const m130Data = calculateModelo130QuarterData(allDocs, allGastos, prof, selYear, selQuarter);
  document.getElementById('m130-c01').value = m130Data.c01;
  document.getElementById('m130-c02').value = m130Data.c02;
  const c02EdsHelp = document.getElementById('m130-c02-eds-help');
  if (c02EdsHelp) {
    if (m130Data.gastosDificilJustificacion > 0) {
      c02EdsHelp.innerHTML = `✨ Incluye <strong>+${eur(m130Data.gastosDificilJustificacion)} €</strong> de Gastos de Difícil Justificación (5% EDS · Art. 30 RIRPF sobre gastos base ${eur(m130Data.gastosDeduciblesSinEds || 0)} €).`;
      c02EdsHelp.style.display = 'block';
    } else {
      c02EdsHelp.innerHTML = '';
      c02EdsHelp.style.display = 'none';
    }
  }
  document.getElementById('m130-c05').value = m130Data.c05;
  document.getElementById('m130-c06').value = m130Data.c06;
  if (document.getElementById('m130-c13')) {
    document.getElementById('m130-c13').value = m130Data.c13 || 0;
    const c13Help = document.getElementById('m130-c13-help');
    if (c13Help) {
      if (m130Data.c13 > 0) {
        c13Help.innerHTML = ` Minoración Art. 110.3.c RIRPF aplicada: <strong>-${eur(m130Data.c13)} €</strong> (Rendimiento año anterior: ${eur(m130Data.rendimientoNetoAnioAnterior || 0)} €).`;
        c13Help.style.color = 'var(--success)';
      } else if (m130Data.rendimientoNetoAnioAnterior !== undefined && m130Data.rendimientoNetoAnioAnterior !== null && m130Data.rendimientoNetoAnioAnterior > 12000) {
        c13Help.innerHTML = `Sin minoración (Rendimiento año anterior superior a 12.000 €: ${eur(m130Data.rendimientoNetoAnioAnterior)} €).`;
        c13Help.style.color = 'var(--text-dim)';
      } else {
        c13Help.innerHTML = `Deducción de hasta 100 €/trimestre si el rendimiento del año anterior ≤ 12.000 €.`;
        c13Help.style.color = 'var(--text-dim)';
      }
    }
  }

  recalcModelo130();

  // --- POPULATE MODELO 036 (Ficha Censal) ---
  document.getElementById('m036-name').textContent = prof.emisorName || '—';
  document.getElementById('m036-nif').textContent = prof.emisorNif || '—';
  document.getElementById('m036-dir').textContent = prof.emisorDir || '—';
  document.getElementById('m036-tel').textContent = prof.emisorTel || '—';
  document.getElementById('m036-email').textContent = prof.emisorEmail || '—';
  document.getElementById('m036-iban').textContent = prof.iban || '—';

  // --- SCAN FOR EU TRANSACTIONS (MODEL 349) ---
  let euSales = 0;
  let euPurchases = 0;
  let euOperators = {}; // Map of DNI -> { name, amount, key }

  currentQInvoices.forEach(inv => {
    const isEU = /^[A-Z]{2}[a-zA-Z0-9]+$/.test(inv.dni || '') && !(inv.dni || '').startsWith('ES');
    if (isEU) {
      const importBase = inv.bruto || 0;
      euSales += importBase;
      const dni = inv.dni;
      if (!euOperators[dni]) euOperators[dni] = { name: inv.cliente, amount: 0, key: 'E' };
      euOperators[dni].amount += importBase;
    }
  });

  const currentQGastos = allGastos.filter(g => {
    const parts = parseGastoDate(g.fecha);
    if (parts.length !== 3) return false;
    const y = parseInt(parts[0]);
    const m = parseInt(parts[1]) - 1;
    const q = Math.floor(m / 3) + 1;
    return y === selYear && q === selQuarter;
  });

  currentQGastos.forEach(g => {
    const concepto = (g.concepto || '').toLowerCase();
    const proveedor = g.proveedor || '';
    const isEU = (typeof getGastoOperacionTipo === 'function')
      ? (getGastoOperacionTipo(g) === 'intracomunitaria')
      : (concepto.includes('intracomunitaria') || (/^[A-Z]{2}[a-zA-Z0-9]{4,}$/.test(proveedor) && !proveedor.startsWith('ES')));
    if (isEU) {
      euPurchases += g.base;
      const provName = proveedor || 'Operador UE';
      const key = 'A';
      const idKey = proveedor || provName;
      if (!euOperators[idKey]) euOperators[idKey] = { name: provName, amount: 0, key: 'A' };
      euOperators[idKey].amount += g.base;
    }
  });

  euSales = Math.round(euSales * 100) / 100;
  euPurchases = Math.round(euPurchases * 100) / 100;

  // --- DYNAMIC TAX MODEL CARDS DASHBOARD RENDERING ---
  const grid = document.getElementById('tax-cards-grid');
  if (grid) {
    grid.innerHTML = '';
    const act = prof.actividad || DEFAULT_PROFILE.actividad;
    const isDomestic = prof.entityType === 'jubilado' || prof.entityType === 'personal';

    // 0. Modelo 100 (IRPF · Declaración de la Renta Anual) para perfiles domésticos y jubilados
    if (isDomestic) {
      const status100 = _getTaxStatusSafe(selYear, null, 'm100');
      const simBadgeVal = document.getElementById('sim-renta-result-val')?.textContent || 'Borrador disponible';
      createTaxModelCard(grid, {
        id: 'm100',
        title: 'Modelo 100 (IRPF · Renta Anual)',
        desc: 'Declaración anual de IRPF y borrador oficial de casillas Renta Web AEAT.',
        metricLabel: 'Resultado Estimado:',
        metricValue: simBadgeVal,
        status: status100,
        year: selYear,
        quarter: selQuarter,
        recorteText: 'Rendimientos de trabajo, pensiones, capital inmobiliario y deducciones'
      });
    }
    
    // 1. Detección de Modelo Indirecto según Jurisdicción (IVA M303 vs IGIC M420)
    const jurInfo = typeof JurisdictionEngine !== 'undefined' ? JurisdictionEngine.resolveJurisdiction(prof) : null;
    const isCanarias = jurInfo && jurInfo.effective && (jurInfo.effective.key === 'CANARIAS_IGIC' || jurInfo.effective.id === 'canarias');
    const isIvaDisabled = Boolean(prof && prof.ivaEnabled === false);

    const hasVatActivity = !isIvaDisabled && (!isDomestic || devBase21 > 0 || devBase10 > 0 || devBase4 > 0 || totalDeducibleIva > 0 || allDocs.some(d => d.type === 'factura' && !d.anulada && !d.isOmitted));

    if (isCanarias && hasVatActivity) {
      const devIgicTotal = (devIgic7 || (Math.round(devBase21 * 0.07 * 100) / 100)) + (devIgic3 || (Math.round(devBase10 * 0.03 * 100) / 100)) + devIgicInc;
      const dedIgicTotal = totalDeducibleIva + totalInversionIva;
      const neto420 = Math.round((devIgicTotal - dedIgicTotal + Number.EPSILON) * 100) / 100;
      const totalNeto420 = eur(neto420) + ' €';

      const status420 = _getTaxStatusSafe(selYear, selQuarter, 'm420');
      createTaxModelCard(grid, {
        id: 'm420',
        title: 'Modelo 420 (IGIC Canarias)',
        desc: 'Autoliquidación trimestral del IGIC (Agencia Tributaria Canaria).',
        metricLabel: 'Resultado:',
        metricValue: totalNeto420,
        status: status420,
        year: selYear,
        quarter: selQuarter
      });
    } else if (hasVatActivity) {
      const m303CardData = calculateModelo303QuarterData(allDocs, allGastos, prof, selYear, selQuarter);
      const neto303 = m303CardData.netoTrimestre;
      const c71_303 = m303CardData.c71;
      const c67_303 = m303CardData.c67;
      const appliedComp = m303CardData.appliedComp;
      const remanenteComp = m303CardData.remanente;
      
      let metricLabel = 'Resultado:';
      let metricValue = eur(c71_303) + ' €';
      let compensationInfo = '';

      if (neto303 > 0) {
        if (c67_303 > 0) {
          if (c71_303 === 0) {
            metricLabel = 'A ingresar:';
            metricValue = '0,00 €';
            compensationInfo = ` Compensados ${eur(appliedComp)} € (Restan ${eur(remanenteComp)} € a tu favor)`;
          } else {
            metricLabel = 'A ingresar:';
            metricValue = eur(c71_303) + ' €';
            compensationInfo = ` Compensados ${eur(appliedComp)} € de trimestres previos`;
          }
        } else {
          metricLabel = 'A ingresar:';
          metricValue = eur(c71_303) + ' €';
        }
      } else if (neto303 < 0) {
        metricLabel = 'A compensar:';
        metricValue = eur(Math.abs(c71_303)) + ' €';
        compensationInfo = `Saldo acumulado a tu favor: ${eur(remanenteComp)} €`;
      }

      if (prof && prof.recargoEquivalencia) {
        compensationInfo = '🏪 Exento de M303 normal en Recargo de Equivalencia (el IVA + recargo se deducen en M130; recuerda presentar Modelo 309 solo si hay compras intracomunitarias o ISP)';
      }
      if (prof && prof.specialCollective === 'reagp') {
        metricLabel = 'Exonerado:';
        metricValue = '0,00 €';
        compensationInfo = '🌾 Exento de liquidar M303 en REAGP (Arts. 124-134 LIVA); gestiona compensaciones en el panel REAGP →';
      }

      const status303 = _getTaxStatusSafe(selYear, selQuarter, 'm303');
      createTaxModelCard(grid, {
        id: 'm303',
        title: 'Modelo 303 (IVA)',
        desc: 'Autoliquidación trimestral de IVA con arrastre de saldos a compensar.',
        metricLabel: metricLabel,
        metricValue: metricValue,
        status: status303,
        year: selYear,
        quarter: selQuarter,
        recorteText: compensationInfo
      });
    }
    
    // 2. Modelo 111 (Retenciones Nóminas y Profesionales, o si tiene CCC de plantilla)
    if (m111Total > 0 || Boolean(prof && String(prof.seguridadSocialCcc || prof.ssCcc || '').trim())) {
      const status111 = _getTaxStatusSafe(selYear, selQuarter, 'm111');
      createTaxModelCard(grid, {
        id: 'm111',
        title: 'Modelo 111 (Retenciones)',
        desc: 'Declaración de retenciones de IRPF a trabajadores y profesionales.',
        metricLabel: 'A ingresar:',
        metricValue: eur(m111Total) + ' €',
        status: status111,
        year: selYear,
        quarter: selQuarter
      });
    }

    // 2b. Modelo 115 (Retenciones Alquileres de Inmuebles Urbanos)
    if (m115Data.c03 > 0 || m115Data.items.length > 0) {
      const status115 = _getTaxStatusSafe(selYear, selQuarter, 'm115');
      createTaxModelCard(grid, {
        id: 'm115',
        title: 'Modelo 115 (Alquileres)',
        desc: `Retenciones del 19% por alquiler de local comercial (${m115Data.c01} arrendador${m115Data.c01 === 1 ? '' : 'es'}).`,
        metricLabel: 'A ingresar:',
        metricValue: eur(m115Data.c05) + ' €',
        status: status115,
        year: selYear,
        quarter: selQuarter,
        recorteText: m115Data.c01 > 0 ? `Base sujeta a retención: ${eur(m115Data.c02)} €` : ''
      });
    }

    const addedCards = new Set();
    const hubMode = (typeof window !== 'undefined' && window._activeTaxHubFilter) || 'active';
    const isAnnualHub = hubMode === 'annual';
    const isAllHub = hubMode === 'all';
    const addHubCard = (cfg) => {
      if (cfg && cfg.id) addedCards.add(String(cfg.id).toLowerCase());
      createTaxModelCard(grid, cfg);
    };

    // 2. Modelo 309 (IVA no periódico para exentos / R.E. con compras UE o ISP)
    if (typeof updateModelo309 === 'function') {
      const m309Data = updateModelo309(selYear, selQuarter);
      if (m309Data && m309Data.appliesToUser) {
        const status309 = _getTaxStatusSafe(selYear, selQuarter, 'm309');
        addHubCard({
          id: 'm309',
          title: 'Modelo 309 (IVA No Periódico)',
          desc: 'Autoliquidación puntual de IVA por compras UE / ISP sin presentar M303.',
          metricLabel: 'A ingresar:',
          metricValue: eur(m309Data.resultadoIngresar) + ' €',
          status: status309,
          year: selYear,
          quarter: selQuarter
        });
      }
    }

    // 3. Imposición Directa: Sociedades (M202 + M200 + M123) vs CB/SC (M184) vs Módulos (M131) vs Estimación Directa (M130)
    const isSociedad = prof && prof.entityType === 'sociedad';
    const isComunidadBienes = prof && prof.entityType === 'comunidad_bienes';
    const isModulos = Boolean(prof && !isSociedad && !isComunidadBienes && !isDomestic && prof.irpfRegime === 'modulos');
    const scType = (prof && prof.specialCollective) || 'ninguno';
    const iaeRaw = String((prof && prof.iaeCode) || '');
    const cnaeRaw = String((prof && prof.cnaeCode) || '');
    const isArtistasProfile = !isDomestic && (scType === 'artistas' || /^(01[1-9]|02[1-9]|03[1-9]|861)/.test(iaeRaw) || /^(900[1-4]|591[1-6])/.test(cnaeRaw));
    const artDataPre = (isArtistasProfile && typeof calculateArtistasStatus === 'function')
      ? calculateArtistasStatus(allDocs, allGastos, prof, selYear, {})
      : null;

    if (isSociedad) {
      const m202Data = typeof updateModelo202 === 'function' ? updateModelo202(selYear, selQuarter) : null;
      const m200Data = typeof updateModelo200 === 'function' ? updateModelo200(selYear) : null;
      const m123Data = typeof updateModelo123 === 'function' ? updateModelo123(selYear, selQuarter) : null;

      if (m202Data) {
        const status202 = _getTaxStatusSafe(selYear, selQuarter, 'm202');
        addHubCard({
          id: 'm202',
          title: 'Modelo 202 (Pagos IS)',
          desc: `Pago fraccionado a cuenta del Impuesto sobre Sociedades (${m202Data.period}).`,
          metricLabel: 'A ingresar:',
          metricValue: eur(m202Data.resultadoIngresar) + ' €',
          status: status202,
          year: selYear,
          quarter: selQuarter
        });
      }

      if (m200Data) {
        const status200 = _getTaxStatusSafe(selYear, null, 'm200');
        addHubCard({
          id: 'm200',
          title: 'Modelo 200 (Sociedades)',
          desc: 'Pre-cierre anual del Impuesto sobre Sociedades (15% / 19%-21% micro / 24% ERD / 25%).',
          metricLabel: m200Data.cuotaDiferencial >= 0 ? 'Cuota Est.:' : 'A devolver:',
          metricValue: eur(Math.abs(m200Data.cuotaDiferencial)) + ' €',
          status: status200,
          year: selYear,
          quarter: selQuarter
        });
      }

      if (m123Data) {
        const status123 = _getTaxStatusSafe(selYear, selQuarter, 'm123');
        addHubCard({
          id: 'm123',
          title: 'Modelo 123 (Socios 19%)',
          desc: 'Retenciones por dividendos o intereses a socios (con resumen anual M193).',
          metricLabel: 'Retención:',
          metricValue: eur(m123Data.retencionesTotal) + ' €',
          status: status123,
          year: selYear,
          quarter: selQuarter
        });
      }
    } else if (isComunidadBienes) {
      const m184Data = typeof updateModelo184 === 'function' ? updateModelo184(selYear) : null;
      if (m184Data) {
        const status184 = _getTaxStatusSafe(selYear, null, 'm184');
        addHubCard({
          id: 'm184',
          title: 'Modelo 184 (Atribución CB/SC)',
          desc: 'Atribución anual de rendimientos y retenciones entre comuneros o socios civiles.',
          metricLabel: 'Rendimiento Neto:',
          metricValue: eur(m184Data.rendimientoNeto) + ' €',
          status: status184,
          year: selYear,
          quarter: selQuarter,
          recorteText: !m184Data.pctValid
            ? '⚠️ Configura participaciones hasta sumar 100%.'
            : `${m184Data.comuneros.length} partícipe(s) · Ret. ${eur(m184Data.retencionesSoportadas)} €`
        });
      }
    } else if (isModulos) {
      const m131Data = typeof updateModelo131 === 'function' ? updateModelo131(selYear, selQuarter) : null;
      if (m131Data) {
        const status131 = _getTaxStatusSafe(selYear, selQuarter, 'm131');
        addHubCard({
          id: 'm131',
          title: 'Modelo 131 (IRPF Módulos)',
          desc: 'Pago fraccionado trimestral de IRPF en Estimación Objetiva por Módulos o Agrícola.',
          metricLabel: m131Data.resultado > 0 ? 'A ingresar:' : 'Resultado:',
          metricValue: eur(m131Data.resultado) + ' €',
          status: status131,
          year: selYear,
          quarter: selQuarter,
          recorteText: m131Data.isAgricola
            ? 'Agrícola / Pesca (2% ingresos trimestre)'
            : `Pago fraccionado ${m131Data.pctAplicable}% (${m131Data.asalariados} asal.)`
        });
      }
    } else if (!isDomestic && (act.categoriaServicios || act.categoriaVentas) && !(artDataPre && artDataPre.exoneraM130)) {
      const m130CardData = calculateModelo130QuarterData(allDocs, allGastos, prof, selYear, selQuarter);
      const resultadoVal = m130CardData.c07;
      const totalNeto130 = eur(resultadoVal) + ' €';
      
      let m130Note = '';
      if (m130CardData.c13 > 0) {
        m130Note = ` Aplicada minoración Art. 110.3.c RIRPF: -${eur(m130CardData.c13)} €`;
      } else if (m130CardData.healthCapApplied) {
        const limSalud = m130CardData.healthCapLimit || (prof && prof.discapacidad ? 1500 : 500);
        const benefCount = m130CardData.healthBeneficiaries || 1;
        m130Note = benefCount > 1
          ? `Deducción de seguro médico familiar topada a ${eur(limSalud)} € anuales (${benefCount} miembros).`
          : `Deducción de seguro médico topada a ${eur(limSalud)} € anuales.`;
      } else if (m130CardData.atencionesCapApplied) {
        m130Note = 'Deducción de atenciones a clientes topada al 1% de ingresos.';
      }
      
      const status130 = _getTaxStatusSafe(selYear, selQuarter, 'm130');
      addHubCard({
        id: 'm130',
        title: 'Modelo 130 (IRPF)',
        desc: 'Pago fraccionado de IRPF. 20% del rendimiento neto acumulado.',
        metricLabel: resultadoVal > 0 ? 'A ingresar:' : 'Resultado:',
        metricValue: totalNeto130,
        status: status130,
        year: selYear,
        quarter: selQuarter,
        recorteText: m130Note
      });
    }
    
    // 3. Modelo 349 (Activo si operaciones intracomunitarias es TRUE)
    if (act.opeIntracomunitarias) {
      const status349 = _getTaxStatusSafe(selYear, selQuarter, 'm349');
      const totalOpUE = eur(euSales + euPurchases) + ' €';
      addHubCard({
        id: 'm349',
        title: 'Modelo 349 (Op. UE)',
        desc: 'Declaración informativa de operaciones intracomunitarias.',
        metricLabel: 'Volumen UE:',
        metricValue: totalOpUE,
        status: status349,
        year: selYear,
        quarter: selQuarter
      });
      
      renderModelo349Details(euSales, euPurchases, euOperators);
    }

    // 3b. Modelo 369 (IVA Ventanilla Única OSS UE para e-commerce B2C)
    if (!isDomestic && typeof updateModelo369 === 'function') {
      const m369Data = updateModelo369(selYear, selQuarter);
      if (m369Data && m369Data.appliesToUser) {
        const status369 = _getTaxStatusSafe(selYear, selQuarter, 'm369');
        addHubCard({
          id: 'm369',
          title: 'Modelo 369 (IVA OSS UE)',
          desc: 'Ventanilla Única europea (Régimen Unión) para ventas B2C a particulares UE.',
          metricLabel: 'IVA UE a ingresar:',
          metricValue: eur(m369Data.totalIva) + ' €',
          status: status369,
          year: selYear,
          quarter: selQuarter,
          recorteText: m369Data.thresholdExceeded
            ? `🚨 Umbral 10.000€ UE superado (${eur(m369Data.annualUeB2CVolume)} €)`
            : `Volumen anual B2C UE: ${eur(m369Data.annualUeB2CVolume)} € / 10.000 €`
        });
      }
    }

    // 3c. Modelo 347 (Declaración anual de operaciones con terceros > 3.005,06 € / efectivo > 6.000 €)
    if (!isDomestic && typeof updateModelo347 === 'function') {
      const m347Data = updateModelo347(selYear);
      if (m347Data && (m347Data.declarables.length > 0 || m347Data.metalicoCount > 0 || isAnnualHub || isAllHub)) {
        const status347 = _getTaxStatusSafe(selYear, null, 'm347');
        addHubCard({
          id: 'm347',
          title: 'Modelo 347 (Terceros)',
          desc: 'Declaración anual de operaciones con clientes y proveedores > 3.005,06 € (IVA incl.).',
          metricLabel: 'Terceros:',
          metricValue: `${m347Data.declarables.length} declarable(s)`,
          status: status347,
          year: selYear,
          quarter: selQuarter,
          recorteText: m347Data.metalicoCount > 0
            ? `⚠️ ${m347Data.metalicoCount} tercero(s) superan 6.000 € en efectivo`
            : (m347Data.missingNifCount > 0
              ? `⚠️ Falta NIF/CIF en ${m347Data.missingNifCount} tercero(s)`
              : `Ventas B: ${eur(m347Data.totalVentasB)} € · Compras A: ${eur(m347Data.totalComprasA)} €`)
        });
      }
    }
    
    // 4. Modelo 390 (Consolidación anual en Q4 o vista Anuales)
    if (!isDomestic && !isIvaDisabled && (selQuarter === 4 || isAnnualHub || isAllHub)) {
      const status390 = _getTaxStatusSafe(selYear, 4, 'm390');
      
      calculateAndRenderModelo390(allDocs, allGastos, selYear);
      
      const totalNetoAnual = document.getElementById('m390-total-net')?.textContent || '0,00 €';
      addHubCard({
        id: 'm390',
        title: 'Modelo 390 (Anual)',
        desc: 'Resumen anual consolidado del IVA del ejercicio.',
        metricLabel: 'Resultado Anual:',
        metricValue: totalNetoAnual,
        status: status390,
        year: selYear,
        quarter: 4
      });
    }

    // 5. COLECTIVOS ESPECIALES Y NICHOS (FASE 3: REAGP, ARTISTAS, MARINOS/MINERÍA, CRIPTO/PÓKER/M721)
    const suffix = typeof getActiveProfileId === 'function' ? getActiveProfileId() : 'default';

    if (!isDomestic && (scType === 'reagp' || /^(061|091)/.test(iaeRaw) || /^(01|02|03)/.test(cnaeRaw)) && typeof calculateReagpQuarterData === 'function') {
      const rgData = calculateReagpQuarterData(allDocs, allGastos, selYear, selQuarter, prof);
      const statusRg = _getTaxStatusSafe(selYear, selQuarter, 'reagp');
      addHubCard({
        id: 'reagp',
        title: 'REAGP (Agrario / Pesca)',
        desc: 'Compensaciones agrarias (+12%) y ganadero-pesqueras (+10,5%) sin Modelo 303.',
        metricLabel: 'Compensación ' + selQuarter + 'T:',
        metricValue: '+' + eur(rgData.totalCompensaciones) + ' €',
        status: statusRg,
        year: selYear,
        quarter: selQuarter,
        recorteText: rgData.exoneraM303
          ? (/^091/.test(iaeRaw) ? '🌾 Régimen IVA Pesca (+10,5%) · Exento M303' : '✅ Exento M303 · Computa en IRPF')
          : 'Simulador REAGP'
      });
    }

    if (isArtistasProfile && typeof calculateArtistasStatus === 'function') {
      const artData = artDataPre || calculateArtistasStatus(allDocs, allGastos, prof, selYear, {});
      const statusArt = _getTaxStatusSafe(selYear, selQuarter, 'artistas');
      addHubCard({
        id: 'artistas',
        title: 'Artistas y Escénicos',
        desc: 'Regla >70% retención (exonera M130), umbral 15k (7% vs 15%) y 2% contratos.',
        metricLabel: '% Facturación Retenida:',
        metricValue: artData.pctRetenido + '%',
        status: statusArt,
        year: selYear,
        quarter: selQuarter,
        recorteText: artData.exoneraM130 ? '✅ Exonerado M130 (≥70% retenido Art. 109.2)' : `Tipo rec. ${artData.recommendedProfessionalRate}% / 2%`
      });
    }

    if (!isDomestic && (scType === 'marinos_pesca' || scType === 'mineria' || /^(091|351|211\.1|231\.1|311\.0)/.test(iaeRaw) || /^(031|501|502|503|504|05|06|07|08|09)/.test(cnaeRaw)) && typeof calculateMarinosMineriaStatus === 'function') {
      const marData = calculateMarinosMineriaStatus({
        modo: scType === 'mineria' || /^(211\.1|231\.1|311\.0)/.test(iaeRaw) || /^(05|06|07|08|09)/.test(cnaeRaw) ? 'mineria' : 'marino',
        grupoIsm: (prof && prof.marinoGrupo) || '2a'
      });
      const statusMar = _getTaxStatusSafe(selYear, selQuarter, 'marinos');
      addHubCard({
        id: 'marinos',
        title: marData.modo === 'mineria' ? 'Minería (Coef. Reductores)' : 'Marinos / Pesca (ISM)',
        desc: marData.modo === 'mineria' ? 'Coeficientes reductores jubilación (0,15–0,50) e IRPF actividad.' : 'Régimen Especial del Mar (RETM 1/3, 50%, 2/3) y comparativa fiscal.',
        metricLabel: marData.modo === 'mineria' ? 'Adelanto Est.:' : 'Cuota ISM/Mes:',
        metricValue: marData.modo === 'mineria' ? (marData.mineria.anosBonificacionJubilacion + ' años') : (eur(marData.cuotaMensual) + ' €'),
        status: statusMar,
        year: selYear,
        quarter: selQuarter,
        recorteText: marData.modo === 'mineria'
          ? `⛏️ Coef. reductor ${marData.mineria.categoria.coef.toFixed(2)}`
          : `${/^091/.test(iaeRaw) ? '⚓ Cotización SS ISM (RETM · Pesca 091)' : '⚓ Cotización SS ISM (RETM)'} · ${marData.grupo.id.toUpperCase()} (-${Math.round(marData.grupo.coefReductor * 100)}%)`
      });
    }

    let hasPatrimonioCripto = false;
    if (typeof getAllActivosFromDB === 'function') {
      try {
        const dbAct = await getAllActivosFromDB();
        hasPatrimonioCripto = (dbAct || []).some(a => String(a.tipo || '').toLowerCase() === 'cripto');
      } catch (_) {}
    }
    const readScopedNichos = (keyBase, fallbackDef) => {
      try {
        if (typeof readScopedFiscalValue === 'function') {
          const v = readScopedFiscalValue(keyBase);
          if (v !== null && v !== undefined) return JSON.parse(v);
        }
        const raw = localStorage.getItem(`${keyBase}_${suffix}`)
          || (suffix === 'legacy' ? localStorage.getItem(`${keyBase}_default`) : null);
        return raw ? JSON.parse(raw) : fallbackDef;
      } catch (_) {
        return fallbackDef;
      }
    };
    const saved721 = readScopedNichos('autogest_m721_assets', []);
    const savedTrades = readScopedNichos('autogest_crypto_trades', []);
    const savedPoker = readScopedNichos(`autogest_poker_sim_${selYear}`, null) || readScopedNichos('autogest_poker_sim', null);

    if ((scType === 'traders_cripto' || Boolean(prof && prof.criptoExtranjero) || hasPatrimonioCripto || saved721.length > 0 || savedTrades.length > 0 || (savedPoker && (savedPoker.premios > 0 || savedPoker.jugado > 0))) && typeof calculateModelo721And720Status === 'function') {
      const m721Data = calculateModelo721And720Status(saved721, selYear);
      const status721 = _getTaxStatusSafe(selYear, null, 'm721');
      const maxPos = Math.max(m721Data.totals.cripto, m721Data.totals.cuentas, m721Data.totals.valores, m721Data.totals.inmuebles);
      addHubCard({
        id: 'm721',
        title: 'Traders / Cripto / Póker · 721',
        desc: 'FIFO Cripto (19%–30% Ahorro), Póker Base General y Modelos 721 / 720 (>50k €).',
        metricLabel: 'Mayor bloque extr.:',
        metricValue: eur(maxPos) + ' €',
        status: status721,
        year: selYear,
        quarter: selQuarter,
        recorteText: (m721Data.obligado721 || m721Data.obligadoAlguno720)
          ? '🚨 Supera 50.000 € · Presentar 1 ene – 31 mar'
          : `Plazo informativo: 1 ene – 31 mar ${selYear + 1}`
      });
    }

    // Modo Explorador / Todos & Simuladores (16): añadir modelos/nichos restantes como Simuladores
    if (isAllHub) {
      const allSimulatorSpecs = [
        { id: 'm303', title: 'Modelo 303 (IVA)', desc: 'Autoliquidación trimestral de IVA general.', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm420', title: 'Modelo 420 (IGIC Canarias)', desc: 'Autoliquidación trimestral de IGIC (ATC).', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm309', title: 'Modelo 309 (IVA No Periódico)', desc: 'Autoliquidación puntual UE / ISP (exentos y RE).', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm130', title: 'Modelo 130 (IRPF Directa)', desc: 'Pago fraccionado trimestral (20% neto).', metricLabel: 'Modo:', metricValue: artDataPre && artDataPre.exoneraM130 ? '0,00 € (Exento)' : 'Simulador', exonerado: Boolean(artDataPre && artDataPre.exoneraM130), recorteText: artDataPre && artDataPre.exoneraM130 ? '✅ Exonerado Art. 109.2 RIRPF (≥70% ret.)' : '' },
        { id: 'm131', title: 'Modelo 131 (IRPF Módulos)', desc: 'Estimación Objetiva por Módulos / Agrícola (2%).', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm202', title: 'Modelo 202 (Pagos IS)', desc: 'Pagos fraccionados de Sociedades (Abr/Oct/Dic).', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm200', title: 'Modelo 200 (Sociedades)', desc: 'Impuesto anual de Sociedades (Ley 7/2024).', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm123', title: 'Modelo 123 (Socios / M193)', desc: 'Retenciones dividendos e intereses (19%).', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm184', title: 'Modelo 184 (CB / SC)', desc: 'Atribución anual de rendimientos entre partícipes.', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm111', title: 'Modelo 111 (Retenciones)', desc: 'Retenciones profesionales y nóminas (M190 anual).', metricLabel: 'Modo:', metricValue: eur(m111Total) + ' €' },
        { id: 'm115', title: 'Modelo 115 (Alquileres)', desc: 'Retenciones del 19% en locales (M180 anual).', metricLabel: 'Modo:', metricValue: eur(m115Data.c05) + ' €' },
        { id: 'm349', title: 'Modelo 349 (Op. UE)', desc: 'Informativa de operaciones intracomunitarias.', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm369', title: 'Modelo 369 (IVA OSS UE)', desc: 'Ventanilla Única Europea ventas B2C.', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm347', title: 'Modelo 347 (Terceros)', desc: 'Operaciones con terceros > 3.005,06 € anuales.', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm390', title: 'Modelo 390 (Anual IVA)', desc: 'Resumen anual del IVA del ejercicio.', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'reagp', title: 'REAGP (Agrario / Pesca)', desc: 'Compensaciones +12% / +10,5% sin M303.', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'artistas', title: 'Artistas y Escénicos', desc: 'Regla >70%, 7% (<15k), 2% contrato y Ley 7/2024.', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'marinos', title: 'Marinos / Pesca / Minería', desc: 'RETM (ISM) y coeficientes reductores jubilación.', metricLabel: 'Modo:', metricValue: 'Simulador' },
        { id: 'm721', title: 'Traders / Cripto / Póker · 721', desc: 'FIFO Cripto (19%–30%), Póker y M721/M720.', metricLabel: 'Modo:', metricValue: 'Simulador' }
      ];
      allSimulatorSpecs.forEach(spec => {
        if (!addedCards.has(spec.id) && !isDomestic) {
          addHubCard({
            id: spec.id,
            title: spec.title,
            desc: spec.desc,
            metricLabel: spec.metricLabel,
            metricValue: spec.metricValue,
            status: _getTaxStatusSafe(selYear, ['m200', 'm184', 'm347', 'm721', 'm100'].includes(spec.id) ? null : (spec.id === 'm390' ? 4 : selQuarter), spec.id),
            year: selYear,
            quarter: spec.id === 'm390' ? 4 : selQuarter,
            isSimulator: true,
            exonerado: spec.exonerado || false,
            recorteText: spec.recorteText || 'Simulador interactivo (no obligatorio en tu perfil actual)'
          });
        }
      });
    }
    
    // Aviso discreto de modelos ocultos por perfil (Escape Hatch hacia Todos + Simuladores)
    let hintEl = document.getElementById('tax-hidden-models-hint');
    if (!isDomestic && hubMode !== 'all') {
      if (!hintEl && grid.parentNode) {
        hintEl = document.createElement('div');
        hintEl.id = 'tax-hidden-models-hint';
        hintEl.style.cssText = 'margin: 0 16px 14px 16px; padding: 10px 14px; border-radius: 10px; border: 1px dashed var(--border-color); background: rgba(255,255,255,0.02); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--text-dim);';
        grid.parentNode.insertBefore(hintEl, grid.nextSibling);
      }
      if (hintEl) {
        const visibleCount = grid.querySelectorAll('.tax-model-card').length;
        hintEl.style.display = 'flex';
        hintEl.innerHTML = `<span>🎯 Mostrando los <strong class="tax-visible-count">${visibleCount}</strong> modelos aplicables a tu perfil actual (IAE/CNAE y actividad).</span><button type="button" onclick="setTaxHubFilter('all')" style="background:none; border:1px solid var(--border-color); color:var(--text-main); border-radius:8px; padding:5px 10px; font-size:11.5px; font-weight:600; cursor:pointer;">🧭 Ver catálogo completo AEAT</button>`;
      }
    } else if (hintEl) {
      hintEl.style.display = 'none';
    }

    // ==========================================================================
    // RETA RECOMMENDER WIDGET CARD (Solo autónomos o perfiles con cotización activa)
    // ==========================================================================
    if (!isDomestic || prof.retaTipo) {
      const RETA_RATE = selYear >= 2026 ? 0.315 : 0.314;
      const qRevenuesBase = devBase21 + devBase10 + devBase4;
      let qExpensesBase = totalDeducibleBase;
      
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
      const qStartDate = quarterStartDates[selQuarter];
      const qEndDate = quarterEndDates[selQuarter];
      
      let qSaludBase = 0;
      currentQGastos.forEach(g => {
        if (g.categoria === 'tributos') return;
        if (g.tipo === 'inversion') {
          const purchaseDate = new Date(g.fecha + 'T00:00:00');
          if (purchaseDate.getFullYear() <= selYear) {
            const startAmortDate = purchaseDate.getTime() < qStartDate.getTime() ? qStartDate : purchaseDate;
            const msDiff = qEndDate.getTime() - startAmortDate.getTime();
            let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
            if (daysActive < 0) daysActive = 0;
            if (daysActive > 92) daysActive = 92;
            
            const annualAmort = g.base * (g.amortPct / 100);
            const dailyAmort = annualAmort / 365;
            const amortCalculated = dailyAmort * daysActive;
            qExpensesBase += amortCalculated;
          }
        } else if (g.categoria === 'salud') {
          qSaludBase += g.base;
        }
      });
      
      let qDeductibleSalud = qSaludBase;
      const topeSaludQ = typeof calculateHealthInsuranceCap === 'function'
        ? (calculateHealthInsuranceCap(prof, selYear).topeSalud / 4)
        : (prof.discapacidad ? 375 : 125);
      if (qSaludBase > topeSaludQ) {
        qDeductibleSalud = topeSaludQ;
      }
      qExpensesBase += qDeductibleSalud;
      
      const qNetYield = qRevenuesBase - qExpensesBase;
      const retaTipo = prof.retaTipo || 'fisica';
      const redPct = retaTipo === 'societario' ? 0.03 : 0.07;
      const qNetYieldFinal = qNetYield > 0 ? (qNetYield * (1 - redPct)) : 0;
      const monthlyAverageYield = qNetYieldFinal / 3;
      
      const tramo = calcularTramoRETA(monthlyAverageYield);
      const minQuota = Math.round((tramo.minBase * RETA_RATE + Number.EPSILON) * 100) / 100;
      const maxQuota = Math.round((tramo.maxBase * RETA_RATE + Number.EPSILON) * 100) / 100;
      
      const currentQuota = prof.retaCuota !== undefined ? parseFloat(prof.retaCuota) : 298.61;
      
      let quotaAlertHtml = '';
      let isWarning = false;
      
      const isTarifaPlana = Math.abs(currentQuota - 80) < 0.1;
      const tarifaPlanaMonths = prof.discapacidad ? 24 : 12;
      
      if (isTarifaPlana) {
        quotaAlertHtml = `<div class="reta-info" style="margin-top: 8px; color: var(--primary); font-size: 11px; line-height: 1.3;">
          Estás aplicando la Tarifa Plana de nuevo autónomo (${tarifaPlanaMonths} meses). No se exige regularizar cuota en este periodo.
        </div>`;
      } else if (currentQuota < minQuota - 0.05) {
        const diff = minQuota - currentQuota;
        const totalDiff = diff * 3;
        quotaAlertHtml = `<div class="reta-warning" style="margin-top: 8px; color: #ff3d00; font-size: 11px; line-height: 1.3;">
          Estás cotizando por debajo de tu tramo real de ingresos. La Seguridad Social te exigirá regularizar la diferencia (aprox. <strong>${eur(diff)} €/mes</strong>, o <strong>${eur(totalDiff)} €/trimestre</strong>).
        </div>`;
        isWarning = true;
      } else if (currentQuota > maxQuota + 0.05) {
        quotaAlertHtml = `<div class="reta-info" style="margin-top: 8px; color: var(--primary); font-size: 11px; line-height: 1.3;">
          Estás cotizando por encima de tu tramo real. Acumulas mayor protección, pero podrías solicitar la devolución del exceso o reducir tu base si lo prefieres.
        </div>`;
      } else {
        quotaAlertHtml = `<div class="reta-success" style="margin-top: 8px; color: #4caf50; font-size: 11px; line-height: 1.3;">
          Tu cuota está correctamente alineada con tu previsión de ingresos reales.
        </div>`;
      }
      
      const retaCard = document.createElement('div');
      retaCard.className = 'tax-model-card';
      retaCard.style.borderColor = isWarning ? 'rgba(255, 61, 0, 0.3)' : 'rgba(255, 193, 7, 0.3)';
      retaCard.style.display = 'flex';
      retaCard.style.flexDirection = 'column';
      retaCard.style.justifyContent = 'space-between';
      
      retaCard.innerHTML = `
        <div class="model-header">
          <span class="model-badge-id" style="background: rgba(255, 193, 7, 0.15); color: #ffb300; font-weight: 700; border-radius: 4px; padding: 2px 6px;">RETA</span>
          <span class="model-status-pill ${isWarning ? 'pendiente' : 'presentado'}" style="cursor: default;">
            ${isWarning ? 'Desviación' : 'Al día'}
          </span>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <h4 class="model-title">Recomendador RETA <a class="help-trigger" onclick="showHelp('config-reta')" style="margin-left: 4px;">?</a></h4>
            <p class="model-desc">Rendimiento neto mensual medio: <strong>${eur(monthlyAverageYield)} €</strong> (reducción de ${retaTipo === 'societario' ? '3%' : '7%'} aplicada).</p>
            <div style="margin-top: 6px; font-size: 11px; color: var(--text-dim); line-height: 1.4;">
              Tramo recomendado: <strong>${tramo.id}</strong> (Rendimientos de ${eur(tramo.minRend)} a ${eur(tramo.maxRend)} €/mes)<br/>
              Bases sugeridas: <strong>${eur(tramo.minBase)} - ${eur(tramo.maxBase)} €</strong><br/>
              Cuota recomendada: <strong>${eur(minQuota)} - ${eur(maxQuota)} €/mes</strong>
            </div>
            ${quotaAlertHtml}
          </div>
          <div>
            <div class="model-summary-box" style="margin-top: 12px; background: rgba(255,255,255,0.02); padding: 8px 12px; border-radius: 8px;">
              <span style="font-size: 11px; color: var(--text-dim);">Tu cuota actual configurada:</span>
              <strong style="font-size: 14px; color: var(--text-main); display: block; margin-top: 2px;">${eur(currentQuota)} €/mes</strong>
            </div>
            <button class="btn-model-action" onclick="goToConfig('reta')" style="margin-top: 8px; width: 100%; border: 1px solid rgba(255,193,7,0.4); background: rgba(255,193,7,0.05); color: #ffb300; display:inline-flex; align-items:center; justify-content:center; gap:6px;">
              <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-settings"/></svg> Ajustar en Mi Perfil
            </button>
          </div>
        </div>
      `;
      grid.appendChild(retaCard);
    }
    
    // Evaluar epígrafe IAE para filtrado condicional
    renderizarModelosIAE();
    applyTaxHubFilter(hubMode);
  }
}

// =========================================================================
// MÓDULO 2: ASISTENTE INTERACTIVO "TEST DE DEDUCIBILIDAD DEL GASTO AEAT"
// =========================================================================

function evaluateExpenseDeductibility(justificante = 'factura_completa', naturaleza = '100_exclusivo', medioPago = 'laborable_horario') {
  const just = String(justificante || 'factura_completa').toLowerCase();
  const nat = String(naturaleza || '100_exclusivo').toLowerCase();
  const circ = String(medioPago || 'laborable_horario').toLowerCase();

  // 1. Alto Riesgo / Ropa de calle / Multas / Gastos personales ajenos
  if (nat === 'ropa_tecnologia' || nat === 'multa_liberalidad') {
    return {
      status: 'rojo',
      color: 'red',
      riesgo: 'alto',
      badgeText: '🔴 ALTO RIESGO DE REQUERIMIENTO (0% Deducible)',
      ivaPct: 0,
      ivaDeduciblePct: 0,
      irpfPct: 0,
      irpfDeduciblePct: 0,
      recommendedCategory: 'otros',
      recommendedIvaZero: true,
      legalBasis: 'Art. 96 LIVA · Art. 30 LIRPF · Criterio reiterado TEAC',
      explanation: 'Hacienda presume uso privativo. Si lo deduces, guarda prueba fehaciente (emails, fotos del trabajo o presupuesto vinculado) para defenderte ante un requerimiento.'
    };
  }

  // 2. Gastos en fin de semana / festivo sin justificación acreditada
  if (circ === 'fin_de_semana' && nat !== 'comida_cliente' && nat !== 'restauracion') {
    return {
      status: 'rojo',
      color: 'red',
      riesgo: 'alto',
      badgeText: '🔴 ALTO RIESGO DE REQUERIMIENTO (Gasto en Fin de Semana)',
      ivaPct: 0,
      ivaDeduciblePct: 0,
      irpfPct: 0,
      irpfDeduciblePct: 0,
      recommendedCategory: 'corriente',
      recommendedIvaZero: true,
      legalBasis: 'Art. 95 LIVA y Art. 22 RIRPF',
      explanation: 'Las compras realizadas en fin de semana o festivo generan una presunción inmediata de gasto particular salvo que se acredite un servicio de guardia o desplazamiento justificado con cliente.'
    };
  }

  // 3. Dietas y Manutención / Invitaciones
  if (nat === 'comida_cliente' || nat === 'restauracion') {
    if (circ === 'efectivo') {
      return {
        status: 'rojo',
        color: 'red',
        riesgo: 'alto',
        badgeText: '🔴 NO DEDUCIBLE (Pago en Efectivo no admitido)',
        ivaPct: 0,
        ivaDeduciblePct: 0,
        irpfPct: 0,
        irpfDeduciblePct: 0,
        recommendedCategory: 'dietas',
        recommendedIvaZero: true,
        legalBasis: 'Art. 30.2.5ª.b LIRPF',
        explanation: 'La Ley del IRPF exige obligatoriamente que los gastos de manutención del autónomo se abonen mediante medio electrónico de pago (tarjeta o transferencia) para ser deducibles.'
      };
    }
    if (just !== 'factura_completa') {
      return {
        status: 'amarillo',
        color: 'amber',
        riesgo: 'medio',
        badgeText: '🟡 DEDUCIBLE PARCIAL (100% IRPF / 0% IVA por Ticket)',
        ivaPct: 0,
        ivaDeduciblePct: 0,
        irpfPct: 100,
        irpfDeduciblePct: 100,
        recommendedCategory: 'dietas',
        recommendedIvaZero: true,
        legalBasis: 'Art. 97 LIVA y Art. 30.2.5ª.b LIRPF',
        explanation: 'Al disponer solo de ticket/factura simplificada, puedes computar el gasto en IRPF si se pagó con tarjeta bancaria y se anota el nombre del cliente/motivo, pero el IVA no es deducible.'
      };
    }
    return {
      status: 'verde',
      color: 'green',
      riesgo: 'bajo',
      badgeText: '🟢 100% DEDUCIBLE (Con límites legales diarios)',
      ivaPct: 100,
      ivaDeduciblePct: 100,
      irpfPct: 100,
      irpfDeduciblePct: 100,
      recommendedCategory: 'dietas',
      recommendedIvaZero: false,
      legalBasis: 'Art. 30.2.5ª.b LIRPF y Art. 95 LIVA',
      explanation: 'Cumples los requisitos legales: factura completa nominativa, justificación profesional y pago electrónico (límite IRPF: 26,67 €/día en España o 48,08 € con pernocta).'
    };
  }

  // 4. Suministros vivienda habitual afecta parcialmente
  if (nat === 'vivienda' || nat === 'suministros') {
    return {
      status: 'amarillo',
      color: 'amber',
      riesgo: 'medio',
      badgeText: '🟡 DEDUCCIÓN PARCIAL (30% sobre % m² afectos / 0% IVA)',
      ivaPct: 0,
      ivaDeduciblePct: 0,
      irpfPct: 30,
      irpfDeduciblePct: 30,
      recommendedCategory: 'materiales',
      recommendedIvaZero: true,
      legalBasis: 'Art. 30.2.5ª.a LIRPF y Resoluciones TEAC',
      explanation: 'En vivienda habitual parcialmente afecta (despacho), el IRPF permite deducir el 30% sobre la proporción de m² declarados en el Modelo 036. El IVA de suministros domésticos no es deducible.'
    };
  }

  // 5. Vehículo turismo
  if (nat === 'vehiculo' || nat === 'vehiculo_turismo') {
    if (just !== 'factura_completa') {
      return {
        status: 'rojo',
        color: 'red',
        riesgo: 'alto',
        badgeText: '🔴 NO DEDUCIBLE (Vehículo Turismo sin Factura Completa)',
        ivaPct: 0,
        ivaDeduciblePct: 0,
        irpfPct: 0,
        irpfDeduciblePct: 0,
        recommendedCategory: 'vehiculo',
        recommendedIvaZero: true,
        legalBasis: 'Art. 97 LIVA y Art. 22 RIRPF',
        explanation: 'En turismo de uso mixto, para aplicar la presunción del 50% de IVA es obligatoria la factura completa con NIF y matrícula. En IRPF no es deducible.'
      };
    }
    return {
      status: 'amarillo',
      color: 'amber',
      riesgo: 'medio',
      badgeText: '🟡 DEDUCCIÓN PARCIAL (50% IVA / 0% IRPF)',
      ivaPct: 50,
      ivaDeduciblePct: 50,
      irpfPct: 0,
      irpfDeduciblePct: 0,
      recommendedCategory: 'vehiculo',
      recommendedIvaZero: false,
      legalBasis: 'Art. 95.Tres.2ª LIVA y Art. 22 RIRPF',
      explanation: 'Presunción legal del 50% de deducibilidad de la cuota de IVA para turismos mixtos. En el Modelo 130 (IRPF) no es deducible salvo afectación exclusiva demostrada (comercial/transporte).'
    };
  }

  // 6. Vehículo comercial / industrial (100% afecto)
  if (nat === 'vehiculo_comercial') {
    if (just !== 'factura_completa') {
      return {
        status: 'amarillo',
        color: 'amber',
        riesgo: 'medio',
        badgeText: '🟡 DEDUCIBLE PARCIAL (100% IRPF / 0% IVA por falta de factura)',
        ivaPct: 0,
        ivaDeduciblePct: 0,
        irpfPct: 100,
        irpfDeduciblePct: 100,
        recommendedCategory: 'vehiculo',
        recommendedIvaZero: true,
        legalBasis: 'Art. 97 LIVA y Art. 22.4 RIRPF',
        explanation: 'Vehículo comercial 100% afecto permite deducir el gasto en IRPF, pero requiere factura completa para deducir la cuota de IVA en el Modelo 303.'
      };
    }
    return {
      status: 'verde',
      color: 'green',
      riesgo: 'bajo',
      badgeText: '🟢 100% DEDUCIBLE (IVA e IRPF)',
      ivaPct: 100,
      ivaDeduciblePct: 100,
      irpfPct: 100,
      irpfDeduciblePct: 100,
      recommendedCategory: 'vehiculo',
      recommendedIvaZero: false,
      legalBasis: 'Art. 95.Tres.2ª LIVA y Art. 22.4 RIRPF',
      explanation: 'Furgonetas, vehículos mixtos adaptables o de agentes comerciales gozan de presunción legal de afectación del 100% en IVA e IRPF.'
    };
  }

  // 7. Justificante Recibo Bancario
  if (just === 'recibo') {
    return {
      status: 'amarillo',
      color: 'amber',
      riesgo: 'bajo',
      badgeText: '🟡 DEDUCIBLE EN IRPF (Sin IVA)',
      ivaPct: 0,
      ivaDeduciblePct: 0,
      irpfPct: 100,
      irpfDeduciblePct: 100,
      recommendedCategory: 'tributos',
      recommendedIvaZero: true,
      legalBasis: 'Art. 28 y 30 LIRPF / Art. 97 LIVA',
      explanation: 'Los recibos bancarios (cuota RETA de autónomos, seguros de actividad, tributos locales) desgravan el 100% en IRPF pero no contienen IVA deducible.'
    };
  }

  // 8. Justificante Ticket / Factura Simplificada sin NIF
  if (just === 'ticket') {
    return {
      status: 'amarillo',
      color: 'amber',
      riesgo: 'medio',
      badgeText: '🟡 DEDUCIBLE PARCIAL (100% IRPF / 0% IVA)',
      ivaPct: 0,
      ivaDeduciblePct: 0,
      irpfPct: 100,
      irpfDeduciblePct: 100,
      recommendedCategory: 'corriente',
      recommendedIvaZero: true,
      legalBasis: 'Art. 97.Uno LIVA y Art. 30 LIRPF',
      explanation: 'Un ticket o factura simplificada sin NIF impide deducir el IVA en el Modelo 303, pero computa como gasto deducible en IRPF acreditando pago bancario.'
    };
  }

  // 9. Factura Completa + Exclusivo del negocio
  return {
    status: 'verde',
    color: 'green',
    riesgo: 'bajo',
    badgeText: '🟢 GASTO DEDUCIBLE AL 100% (SEGURO)',
    ivaPct: 100,
    ivaDeduciblePct: 100,
    irpfPct: 100,
    irpfDeduciblePct: 100,
    recommendedCategory: 'corriente',
    recommendedIvaZero: false,
    legalBasis: 'Art. 95 LIVA y Art. 22 RIRPF',
    explanation: 'Cumple íntegramente los requisitos del Art. 95 LIVA y Art. 22 RIRPF: factura completa con tu NIF, afectación directa a la actividad y devengo en día laborable.'
  };
}

function openTestDeducibilidadGastoModal() {
  const modal = document.getElementById('modal-test-deducibilidad');
  if (!modal) return;
  modal.style.display = 'flex';
  modal.classList.add('active');
  updateTestDeducibilidadUI();
}

function closeTestDeducibilidadGastoModal() {
  const modal = document.getElementById('modal-test-deducibilidad');
  if (!modal) return;
  modal.classList.remove('active');
  modal.style.display = 'none';
}

function updateTestDeducibilidadUI() {
  const justEl = document.getElementById('test-deduc-justificante');
  const natEl = document.getElementById('test-deduc-afectacion') || document.getElementById('test-deduc-naturaleza');
  const pagoEl = document.getElementById('test-deduc-circunstancia') || document.getElementById('test-deduc-pago');
  if (!justEl || !natEl || !pagoEl) return;

  const res = evaluateExpenseDeductibility(justEl.value, natEl.value, pagoEl.value);

  const boxEl = document.getElementById('test-deduc-dictamen-box') || document.getElementById('test-deduc-result-box');
  const badgeEl = document.getElementById('test-deduc-semaforo-badge') || document.getElementById('test-deduc-badge');
  const textEl = document.getElementById('test-deduc-semaforo-text') || document.getElementById('test-deduc-explanation');
  const legalEl = document.getElementById('test-deduc-semaforo-legal') || document.getElementById('test-deduc-legal');
  const ivaEl = document.getElementById('test-deduc-iva-val');
  const irpfEl = document.getElementById('test-deduc-irpf-val');
  const btnApply = document.getElementById('btn-aplicar-deducibilidad') || document.getElementById('btn-apply-deduc-test');

  const isGreen = (res.status === 'verde' || res.color === 'green');
  const isAmber = (res.status === 'amarillo' || res.color === 'amber');

  if (boxEl) {
    if (isGreen) {
      boxEl.style.background = 'rgba(16, 185, 129, 0.08)';
      boxEl.style.borderColor = '#10b981';
    } else if (isAmber) {
      boxEl.style.background = 'rgba(245, 158, 11, 0.08)';
      boxEl.style.borderColor = '#f59e0b';
    } else {
      boxEl.style.background = 'rgba(239, 68, 68, 0.08)';
      boxEl.style.borderColor = '#ef4444';
    }
  }

  if (badgeEl) {
    badgeEl.textContent = res.badgeText;
    badgeEl.style.color = isGreen ? '#10b981' : (isAmber ? '#f59e0b' : '#ef4444');
  }
  if (textEl) {
    textEl.textContent = res.explanation;
  }
  if (legalEl) {
    legalEl.textContent = res.legalBasis;
  }
  if (ivaEl) {
    ivaEl.textContent = `${res.ivaPct}%`;
    ivaEl.style.color = res.ivaPct === 100 ? '#10b981' : (res.ivaPct > 0 ? '#f59e0b' : '#ef4444');
  }
  if (irpfEl) {
    irpfEl.textContent = `${res.irpfPct}%`;
    irpfEl.style.color = res.irpfPct === 100 ? '#10b981' : (res.irpfPct > 0 ? '#f59e0b' : '#ef4444');
  }
  if (btnApply) {
    btnApply.disabled = (res.status === 'rojo');
    btnApply.style.opacity = (res.status === 'rojo') ? '0.5' : '1';
  }
}

function applyDeductibilityToCurrentGasto() {
  const justEl = document.getElementById('test-deduc-justificante');
  const natEl = document.getElementById('test-deduc-afectacion') || document.getElementById('test-deduc-naturaleza');
  const pagoEl = document.getElementById('test-deduc-circunstancia') || document.getElementById('test-deduc-pago');
  if (!justEl || !natEl || !pagoEl) return;

  const res = evaluateExpenseDeductibility(justEl.value, natEl.value, pagoEl.value);
  if (res.status === 'rojo' || res.color === 'red') {
    alert('Este gasto no cumple los requisitos legales de deducibilidad de la AEAT y no debe imputarse como gasto fiscalmente deducible.');
    return;
  }

  const catEl = document.getElementById('autogest-gasto-cat');
  if (catEl && res.recommendedCategory) {
    catEl.value = res.recommendedCategory;
    if (typeof handleGastoCategoryChange === 'function') {
      handleGastoCategoryChange();
    }
  }

  const ivaEl = document.getElementById('g-iva');
  if (ivaEl) {
    if (res.recommendedIvaZero) {
      ivaEl.value = '0';
    } else if (ivaEl.value === '0' && res.recommendedCategory !== 'tributos') {
      ivaEl.value = '21';
    }
    if (typeof updateFormTotal === 'function') {
      updateFormTotal('g-');
    } else if (typeof updateGastoTotal === 'function') {
      updateGastoTotal();
    }
  }

  closeTestDeducibilidadGastoModal();
  if (typeof showToast === 'function') {
    showToast(`Deducción aplicada: ${res.badgeText}`);
  }
}

if (typeof window !== 'undefined') {
  window.getSmartTaxQuarterAndYear = getSmartTaxQuarterAndYear;
  window.populateTaxYearOptions = populateTaxYearOptions;
  window.initGastosView = initGastosView;
  window.renderGastos = initGastosView;
  window.renderGastosList = renderGastosList;
  window.initContabilidadView = initContabilidadView;
  window.renderContabilidad = renderContabilidad;
  window.onFinancingTypeChange = onFinancingTypeChange;
  window.calculateInstallmentDate = calculateInstallmentDate;
  window.updateGastosSummary = updateGastosSummary;
  window.renderGastosVisualSummary = updateGastosSummary;
  window.drawGastosHemiciclo = drawGastosHemiciclo;
  window.initGastosHemicicloEvents = initGastosHemicicloEvents;
  window.renderGastosLegend = renderGastosLegend;
  window.filterGastosBySummary = filterGastosBySummary;
  window.onGastosHidePagadosChange = onGastosHidePagadosChange;
  window.toggleGastosChartCollapse = toggleGastosChartCollapse;
  window.scrollToGastoForm = scrollToGastoForm;
  window.isGastoOverdue = isGastoOverdue;
  window.evaluateExpenseDeductibility = evaluateExpenseDeductibility;
  window.openTestDeducibilidadGastoModal = openTestDeducibilidadGastoModal;
  window.closeTestDeducibilidadGastoModal = closeTestDeducibilidadGastoModal;
  window.updateTestDeducibilidadUI = updateTestDeducibilidadUI;
  window.applyDeductibilityToCurrentGasto = applyDeductibilityToCurrentGasto;
  window.getRecargoPctForIva = getRecargoPctForIva;
  window.syncRecargoEquivalenciaUI = syncRecargoEquivalenciaUI;
  window.onGastoOperacionTipoChange = onGastoOperacionTipoChange;
  window.onGastoIvaChange = onGastoIvaChange;
  window.onGastoRecargoCheckChange = onGastoRecargoCheckChange;
  window.onGastoRecargoPctChange = onGastoRecargoPctChange;
}
