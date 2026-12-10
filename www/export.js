// --- Excel & Backups ---
function _escExportHtml(str) {
  if (typeof escHtmlStrict === 'function') return escHtmlStrict(str);
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;');
}

function _safeXlsxCell(val) {
  if (typeof sanitizeXlsxCellValue === 'function') return sanitizeXlsxCellValue(val);
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (val === null || val === undefined) return '';
  const s = String(val).replace(/\u0000/g, '');
  if (!s) return '';
  if (!/^\s*-\d+(?:[.,]\d+)?\s*$/.test(s) && /^[=+\-@\t\r]/.test(s)) return "'" + s;
  return s;
}

function fitToColumn(ws) {
  if (!ws || !ws['!ref']) return;
  const range = XLSX.utils.decode_range(ws['!ref']);
  const cols = [];
  for (let C = range.s.c; C <= range.e.c; ++C) {
    let maxLen = 10; // Ancho mínimo por defecto
    for (let R = range.s.r; R <= range.e.r; ++R) {
      const cell_address = { c: C, r: R };
      const cell_ref = XLSX.utils.encode_cell(cell_address);
      const cell = ws[cell_ref];
      if (cell && cell.v !== undefined && cell.v !== null) {
        const valStr = String(cell.v);
        if (valStr.length > maxLen) {
          maxLen = valStr.length;
        }
      }
    }
    // Limitar columnas exageradamente largas (como huellas SIF)
    if (maxLen > 40) maxLen = 40;
    cols.push({ wch: maxLen + 3 }); // Margen extra de 3 caracteres
  }
  ws['!cols'] = cols;
}

// --- PREVIEW EXPORT MODAL LOGIC ---
function showPreviewExportModal(htmlContent, confirmCallback) {
  const modal = document.getElementById('modal-preview-export');
  const container = document.getElementById('preview-export-content');
  const confirmBtn = document.getElementById('btn-confirm-export');
  if (!modal || !container || !confirmBtn) return;
  
  container.innerHTML = htmlContent;
  
  const newBtn = confirmBtn.cloneNode(true);
  confirmBtn.parentNode.replaceChild(newBtn, confirmBtn);
  newBtn.onclick = () => {
    if (confirmCallback) confirmCallback();
    closePreviewExportModal();
  };
  
  modal.style.display = 'flex';
  setTimeout(() => modal.classList.add('active'), 10);
}

function closePreviewExportModal() {
  const modal = document.getElementById('modal-preview-export');
  if (modal) {
    modal.classList.remove('active');
    setTimeout(() => {
      modal.style.display = 'none';
      const container = document.getElementById('preview-export-content');
      if (container) container.innerHTML = '';
    }, 300);
  }
}
window.showPreviewExportModal = showPreviewExportModal;
window.closePreviewExportModal = closePreviewExportModal;

function previewExcel(wb, confirmCallback) {
  let html = '<div style="padding-bottom:10px; font-family:sans-serif;">';
  wb.SheetNames.forEach(sheetName => {
    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, {header: 1, defval: ""});
    html += `<h4 style="color:var(--primary); margin: 15px 10px 5px 10px; font-size:14px; font-weight:bold;">Hoja: ${_escExportHtml(sheetName)}</h4>`;
    html += `<div style="overflow-x:auto; padding: 0 10px;"><table style="width:max-content; border-collapse:collapse; background:#fff; color:#000; font-size:12px; border: 1px solid #ccc;">`;
    rows.forEach((row, rowIndex) => {
      html += '<tr>';
      row.forEach(cell => {
        const isHeader = rowIndex === 0 || (rows[0] && rows[0][0] === "" && rowIndex === 1); // Simplistic header logic
        const tag = isHeader ? 'th' : 'td';
        html += `<${tag} style="border:1px solid #ccc; padding:4px 8px; white-space:nowrap; ${isHeader?'background:#f4f4f4;':''}">${_escExportHtml(cell)}</${tag}>`;
      });
      html += '</tr>';
    });
    html += '</table></div>';
  });
  html += '</div>';
  
  showPreviewExportModal(html, confirmCallback);
}


async function exportExcel() {
  const docs = (await getAllFromDB()) || [];
  const allGastos = ((await getAllGastosFromDB()) || []).filter(g => !g.anulado);
  
  if (docs.length === 0 && allGastos.length === 0) {
    return alert('No hay facturas, presupuestos ni gastos registrados para exportar.');
  }
  
  const wb = XLSX.utils.book_new();
  
  // 1. Sheet 1: Facturas Emitidas (Invoices)
  const invoices = docs.filter(d => d.type === 'factura' && !d.anulada);
  if (invoices.length > 0) {
    const invoicesByYear = {};
    invoices.forEach(inv => {
      const dObj = parseDateToObj(inv.fecha);
      const year = dObj ? dObj.getFullYear() : new Date().getFullYear();
      if (!invoicesByYear[year]) invoicesByYear[year] = [];
      invoicesByYear[year].push(inv);
    });
    
    const rows = [
      ["FACTURAS EMITIDAS - RESUMEN CONSOLIDADO", "", "", "", "", "", "", ""],
      ["", "", "", "", "", "", "", ""],
      ["Nº Factura", "Cliente / Receptor", "Fecha Emisión", "Importe Total", "Falta Cobrar", "Cobrado", "Estado / Fecha Cobro", "Huella Digital SIF (Art. 29.2.j LGT)"]
    ];
    
    const sortedYears = Object.keys(invoicesByYear).map(Number).sort((a, b) => b - a);
    
    let globalTotal = 0;
    let globalPending = 0;
    let globalPaid = 0;
    
    invoices.forEach(inv => {
      const val = typeof inv.total === 'number' ? inv.total : 0;
      globalTotal += val;
      if (inv.status === 'pendiente') {
        globalPending += val;
      } else if (inv.status === 'cobrada') {
        globalPaid += val;
      }
    });
    
    rows[1] = [
      "TOTAL CONSOLIDADO", 
      "", 
      "", 
      { v: globalTotal, t: 'n', z: '#,##0.00" €"' }, 
      { v: globalPending, t: 'n', z: '#,##0.00" €"' }, 
      { v: globalPaid, t: 'n', z: '#,##0.00" €"' }, 
      "", 
      ""
    ];
    
    sortedYears.forEach(year => {
      rows.push(["", "", "", "", "", "", "", ""]);
      
      const yearInvoices = invoicesByYear[year];
      yearInvoices.sort((a, b) => {
        const da = parseDateToObj(a.fecha) || new Date(0);
        const db = parseDateToObj(b.fecha) || new Date(0);
        return db - da;
      });
      
      let yearTotal = 0;
      let yearPending = 0;
      let yearPaid = 0;
      yearInvoices.forEach(inv => {
        const val = typeof inv.total === 'number' ? inv.total : 0;
        yearTotal += val;
        if (inv.status === 'pendiente') {
          yearPending += val;
        } else if (inv.status === 'cobrada') {
          yearPaid += val;
        }
      });
      
      rows.push([
        `EJERCICIO ${year}`, 
        `Resumen del año ${year}`, 
        "", 
        { v: yearTotal, t: 'n', z: '#,##0.00" €"' }, 
        { v: yearPending, t: 'n', z: '#,##0.00" €"' }, 
        { v: yearPaid, t: 'n', z: '#,##0.00" €"' }, 
        "", 
        ""
      ]);
      
      yearInvoices.forEach(inv => {
        const totalVal = typeof inv.total === 'number' ? inv.total : 0;
        const pendingVal = inv.status === 'pendiente' ? totalVal : 0;
        const paidVal = inv.status === 'cobrada' ? totalVal : 0;
        const statusText = inv.status === 'cobrada' ? (inv.fechaCobro || 'Cobrada') : 'Pendiente';
        
        rows.push([
          _safeXlsxCell(inv.num || ''),
          _safeXlsxCell(inv.cliente || ''),
          _safeXlsxCell(inv.fecha || ''),
          { v: totalVal, t: 'n', z: '#,##0.00" €"' },
          { v: pendingVal, t: 'n', z: '#,##0.00" €"' },
          { v: paidVal, t: 'n', z: '#,##0.00" €"' },
          _safeXlsxCell(statusText),
          _safeXlsxCell(inv.hash || '—')
        ]);
      });
    });
    
    const wsInvoices = XLSX.utils.aoa_to_sheet(rows);
    fitToColumn(wsInvoices);
    XLSX.utils.book_append_sheet(wb, wsInvoices, "Facturas Emitidas");
  }
  
  // 2. Sheet 2: Gastos Recibidos (Expenses)
  if (allGastos.length > 0) {
    const gastosByYear = {};
    allGastos.forEach(g => {
      const dObj = parseDateToObj(g.fecha);
      const year = dObj ? dObj.getFullYear() : new Date().getFullYear();
      if (!gastosByYear[year]) gastosByYear[year] = [];
      gastosByYear[year].push(g);
    });
    
    const rows = [
      ["GASTOS RECIBIDOS Y COMPRAS - RESUMEN CONSOLIDADO", "", "", "", "", "", "", ""],
      ["", "", "", "", "", "", "", ""],
      ["Fecha Gasto", "Proveedor", "Concepto", "Categoría / Tipo", "Base Imponible", "Cuota IVA", "Total Gasto", "Bolsillo / Amortización"]
    ];
    
    const sortedYears = Object.keys(gastosByYear).map(Number).sort((a, b) => b - a);
    
    let globalBase = 0;
    let globalIva = 0;
    let globalTotal = 0;
    
    allGastos.forEach(g => {
      globalBase += typeof g.base === 'number' ? g.base : 0;
      globalIva += typeof g.ivaAmt === 'number' ? g.ivaAmt : 0;
      globalTotal += typeof g.total === 'number' ? g.total : 0;
    });
    
    rows[1] = [
      "TOTAL CONSOLIDADO",
      "",
      "",
      "",
      { v: globalBase, t: 'n', z: '#,##0.00" €"' },
      { v: globalIva, t: 'n', z: '#,##0.00" €"' },
      { v: globalTotal, t: 'n', z: '#,##0.00" €"' },
      ""
    ];
    
    sortedYears.forEach(year => {
      rows.push(["", "", "", "", "", "", "", ""]);
      
      const yearGastos = gastosByYear[year];
      yearGastos.sort((a, b) => {
        const da = parseDateToObj(a.fecha) || new Date(0);
        const db = parseDateToObj(b.fecha) || new Date(0);
        return db - da;
      });
      
      let yearBase = 0;
      let yearIva = 0;
      let yearTotal = 0;
      
      yearGastos.forEach(g => {
        yearBase += typeof g.base === 'number' ? g.base : 0;
        yearIva += typeof g.ivaAmt === 'number' ? g.ivaAmt : 0;
        yearTotal += typeof g.total === 'number' ? g.total : 0;
      });
      
      rows.push([
        `EJERCICIO ${year}`,
        `Resumen de compras ${year}`,
        "",
        "",
        { v: yearBase, t: 'n', z: '#,##0.00" €"' },
        { v: yearIva, t: 'n', z: '#,##0.00" €"' },
        { v: yearTotal, t: 'n', z: '#,##0.00" €"' },
        ""
      ]);
      
      yearGastos.forEach(g => {
        let categoriaDesc = g.categoria || 'corriente';
        if (typeof CATEGORY_LABELS !== 'undefined' && CATEGORY_LABELS[categoriaDesc]) {
          categoriaDesc = CATEGORY_LABELS[categoriaDesc];
        }
        if (g.categoriaOtro) {
          categoriaDesc += ` (${g.categoriaOtro})`;
        }
        
        const typeLabel = g.tipo === 'inversion' ? 'Inversión' : 'Corriente';
        const bolsilloLabel = g.bolsillo === 'personal' ? 'Caja Personal' : 'Empresa';
        const amortLabel = g.tipo === 'inversion' ? `Amort. ${g.amortPct || 0}%` : '';
        const descLabel = `${categoriaDesc} (${typeLabel})`;
        const extraLabel = `${bolsilloLabel} ${amortLabel ? '/ ' + amortLabel : ''}`;
        
        rows.push([
          _safeXlsxCell(g.fecha || ''),
          _safeXlsxCell(g.proveedor || ''),
          _safeXlsxCell(g.concepto || ''),
          _safeXlsxCell(descLabel),
          { v: typeof g.base === 'number' ? g.base : 0, t: 'n', z: '#,##0.00" €"' },
          { v: typeof g.ivaAmt === 'number' ? g.ivaAmt : 0, t: 'n', z: '#,##0.00" €"' },
          { v: typeof g.total === 'number' ? g.total : 0, t: 'n', z: '#,##0.00" €"' },
          _safeXlsxCell(extraLabel)
        ]);
      });
    });
    
    const wsGastos = XLSX.utils.aoa_to_sheet(rows);
    fitToColumn(wsGastos);
    XLSX.utils.book_append_sheet(wb, wsGastos, "Gastos Recibidos");
  }
  
  // 3. Sheet 3: Presupuestos (Budgets)
  const budgets = docs.filter(d => d.type === 'presupuesto' && !d.anulada);
  if (budgets.length > 0) {
    const budgetsByYear = {};
    budgets.forEach(b => {
      const dObj = parseDateToObj(b.fecha);
      const year = dObj ? dObj.getFullYear() : new Date().getFullYear();
      if (!budgetsByYear[year]) budgetsByYear[year] = [];
      budgetsByYear[year].push(b);
    });
    
    const rows = [
      ["PRESUPUESTOS EMITIDOS - RESUMEN CONSOLIDADO", "", "", "", "", "", ""],
      ["", "", "", "", "", "", ""],
      ["Nº Presupuesto", "Cliente / Receptor", "Fecha Emisión", "Concepto", "Base Imponible", "Importe Total", "Estado"]
    ];
    
    const sortedYears = Object.keys(budgetsByYear).map(Number).sort((a, b) => b - a);
    
    let globalBase = 0;
    let globalTotal = 0;
    budgets.forEach(b => {
      globalBase += typeof b.bruto === 'number' ? b.bruto : 0;
      globalTotal += typeof b.total === 'number' ? b.total : 0;
    });
    
    rows[1] = [
      "TOTAL CONSOLIDADO",
      "",
      "",
      "",
      { v: globalBase, t: 'n', z: '#,##0.00" €"' },
      { v: globalTotal, t: 'n', z: '#,##0.00" €"' },
      ""
    ];
    
    sortedYears.forEach(year => {
      rows.push(["", "", "", "", "", "", ""]);
      let yearBase = 0;
      let yearTotal = 0;
      yearBudgets.forEach(b => {
        yearBase += typeof b.bruto === 'number' ? b.bruto : 0;
        yearTotal += typeof b.total === 'number' ? b.total : 0;
      });
      
      rows.push([
        `EJERCICIO ${year}`,
        `Resumen de propuestas ${year}`,
        "",
        "",
        { v: yearBase, t: 'n', z: '#,##0.00" €"' },
        { v: yearTotal, t: 'n', z: '#,##0.00" €"' },
        ""
      ]);
      
      yearBudgets.forEach(b => {
        rows.push([
          _safeXlsxCell(b.num || ''),
          _safeXlsxCell(b.cliente || ''),
          _safeXlsxCell(b.fecha || ''),
          _safeXlsxCell(b.concepto || ''),
          { v: typeof b.bruto === 'number' ? b.bruto : 0, t: 'n', z: '#,##0.00" €"' },
          { v: typeof b.total === 'number' ? b.total : 0, t: 'n', z: '#,##0.00" €"' },
          _safeXlsxCell((b.status || '').toUpperCase())
        ]);
      });
    });
    
    const wsBudgets = XLSX.utils.aoa_to_sheet(rows);
    fitToColumn(wsBudgets);
    XLSX.utils.book_append_sheet(wb, wsBudgets, "Presupuestos");
  }
  
  // 4. Generate & Download
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  let companyName = 'Empresa';
  try {
    const profStr = localStorage.getItem('autogest_profile_' + activeId);
    if (profStr) {
      const prof = JSON.parse(profStr);
      if (prof.emisorName) companyName = prof.emisorName;
    }
  } catch(e){}
  
  const cleanCompanyName = companyName.replace(/[^a-z0-9]+/gi, '-').toUpperCase().replace(/^-|-$/g, '');
  const date = new Date();
  const dateStr = String(date.getDate()).padStart(2, '0') + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + date.getFullYear();
  const filename = `AUTOGEST-${cleanCompanyName}-${dateStr}-EXCEL.xlsx`;
  
  previewExcel(wb, async () => {
    const wbout = XLSX.write(wb, {bookType: 'xlsx', type: 'array'});
    const blob = new Blob([wbout], {type: "application/octet-stream"});
    const file = new File([blob], filename, {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    
    let shared = false;
    try {
      if (navigator.share && navigator.canShare) {
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: `Reporte ${companyName}`, text: `Libro contable exportado desde AUTOGEST` });
          shared = true;
        }
      }
    } catch (e) {}
    
    if (!shared) {
      downloadBlob(blob, filename);
    }
  });
}

// ==========================================================================
// EXPORTACIÓN A EXCEL FORMATO OFICIAL AEAT (LIBROS REGISTRO - ORDEN HAC/773/2019)
// ==========================================================================

function buildLibroOficialAEATWorkbook(invoices = [], allGastos = [], allActivos = [], prof = null, selYear = null, selQuarter = null) {
  if (allActivos && !Array.isArray(allActivos) && typeof allActivos === 'object') {
    selQuarter = selYear;
    selYear = prof;
    prof = allActivos;
    allActivos = [];
  }
  allActivos = Array.isArray(allActivos) ? allActivos : [];
  const wb = XLSX.utils.book_new();

  if (!prof) {
    const activeId = (typeof localStorage !== 'undefined' && localStorage.getItem('autogest_active_profile_id')) || 'legacy';
    try {
      const profStr = typeof localStorage !== 'undefined' ? localStorage.getItem('autogest_profile_' + activeId) : null;
      if (profStr) prof = JSON.parse(profStr);
    } catch (e) {}
  }
  prof = prof || {};

  const companyName = prof.emisorName || 'Autónomo';
  const companyNif = prof.emisorNif || '';

  // Helpers de formateo
  const formatDateES = (fechaStr) => {
    if (!fechaStr) return '';
    const d = typeof parseDateToObj === 'function' ? parseDateToObj(fechaStr) : new Date(fechaStr);
    if (!d || isNaN(d.getTime())) return fechaStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getPeriodo = (fechaStr) => {
    if (!fechaStr) return '1T';
    const d = typeof parseDateToObj === 'function' ? parseDateToObj(fechaStr) : new Date(fechaStr);
    if (!d || isNaN(d.getTime())) return '1T';
    const month = d.getMonth();
    const q = Math.floor(month / 3) + 1;
    return `${q}T`;
  };

  const getEjercicio = (fechaStr) => {
    if (!fechaStr) return new Date().getFullYear();
    const d = typeof parseDateToObj === 'function' ? parseDateToObj(fechaStr) : new Date(fechaStr);
    if (!d || isNaN(d.getTime())) return new Date().getFullYear();
    return d.getFullYear();
  };

  const getTipoNifAEAT = (nif) => {
    if (!nif) return '02';
    const clean = nif.trim().toUpperCase();
    if (/^[A-Z0-9]{8,10}$/.test(clean) && !/^[A-Z]{2}[0-9A-Z]+$/.test(clean)) return '02';
    if (/^[A-Z]{2}[0-9A-Z]+$/.test(clean) && !clean.startsWith('ES')) return '04';
    return '02';
  };

  const getTipoFactura = (doc) => {
    if (doc.rectificativa || (doc.num && doc.num.toUpperCase().startsWith('R'))) return 'R1';
    if (doc.simplificada || (!doc.dni && (!doc.cliente || doc.cliente.toLowerCase().includes('contado')))) return 'F2';
    return 'F1';
  };

  const matchesFilter = (fechaStr) => {
    if (!selYear || !selQuarter) return true;
    const d = typeof parseDateToObj === 'function' ? parseDateToObj(fechaStr) : new Date(fechaStr);
    if (!d || isNaN(d.getTime())) return false;
    const y = d.getFullYear();
    const q = Math.floor(d.getMonth() / 3) + 1;
    return y === selYear && q === selQuarter;
  };

  // ----------------------------------------------------
  // HOJA 1: FACTURAS EXPEDIDAS (Libro Oficial AEAT)
  // ----------------------------------------------------
  const headersExpedidas = [
    "Ejercicio",
    "Periodo",
    "Fecha Expedición",
    "Fecha Operación",
    "Tipo Factura",
    "Serie / Número Factura",
    "Número Final Asiento",
    "Tipo NIF Destinatario",
    "NIF / CIF Destinatario",
    "Nombre / Razón Social Destinatario",
    "Código País Destinatario",
    "Clave Operación",
    "Descripción de la Operación",
    "Base Imponible",
    "Tipo IVA (%)",
    "Cuota IVA Repercutido",
    "Tipo Recargo Eq (%)",
    "Cuota Recargo Eq",
    "Tipo Retención IRPF (%)",
    "Importe Retención IRPF",
    "Total Factura",
    "Ingreso Computable IRPF",
    "Cobrada (S/N)",
    "Fecha Cobro",
    "Huella Digital SIF (Art. 29.2.j LGT)"
  ];

  const subHeader = (selYear && selQuarter)
    ? `Titular: ${companyName} | NIF: ${companyNif || 'No especificado'} | Ejercicio ${selYear} - T${selQuarter} | Generado por AUTOGEST`
    : `Titular: ${companyName} | NIF: ${companyNif || 'No especificado'} | Generado por AUTOGEST`;

  const rowsExpedidas = [
    [`LIBRO REGISTRO DE FACTURAS EXPEDIDAS (FORMATO NORMALIZADO AEAT - ORDEN HAC/773/2019)`],
    [subHeader],
    [],
    headersExpedidas
  ];

  const filteredInvoices = (invoices || []).filter(inv => (!inv.type || inv.type === 'factura') && !inv.anulada && matchesFilter(inv.fecha) && !inv.isOmitted);
  const sortedInvoices = [...filteredInvoices].sort((a, b) => {
    const da = typeof parseDateToObj === 'function' ? parseDateToObj(a.fecha) : new Date(a.fecha);
    const db = typeof parseDateToObj === 'function' ? parseDateToObj(b.fecha) : new Date(b.fecha);
    return (da || 0) - (db || 0);
  });

  sortedInvoices.forEach(inv => {
    const baseVal = typeof inv.bruto === 'number' ? inv.bruto : (typeof inv.total === 'number' ? inv.total : 0);
    const ivaRateVal = typeof inv.ivaRate === 'number' ? inv.ivaRate : 21;
    const ivaAmtVal = typeof inv.ivaAmt === 'number' ? inv.ivaAmt : (baseVal * (ivaRateVal / 100));
    const recargoRateVal = typeof inv.recargoRate === 'number' ? inv.recargoRate : 0;
    const recargoAmtVal = typeof inv.recargoAmt === 'number' ? inv.recargoAmt : (baseVal * (recargoRateVal / 100));
    const irpfRateVal = typeof inv.irpfRate === 'number' ? inv.irpfRate : 0;
    const irpfAmtVal = typeof inv.irpfAmt === 'number' ? inv.irpfAmt : (baseVal * (irpfRateVal / 100));
    const reagpAmtVal = typeof inv.reagpCompensacionAmt === 'number' ? inv.reagpCompensacionAmt : 0;
    const totalVal = typeof inv.total === 'number' ? inv.total : (baseVal + ivaAmtVal + recargoAmtVal + reagpAmtVal - irpfAmtVal);
    const isCobrada = inv.status === 'cobrada' ? 'S' : 'N';
    const fechaCobroStr = inv.status === 'cobrada' && inv.fechaCobro ? formatDateES(inv.fechaCobro) : (inv.status === 'cobrada' ? formatDateES(inv.fecha) : '');

    rowsExpedidas.push([
      getEjercicio(inv.fecha),
      getPeriodo(inv.fecha),
      formatDateES(inv.fecha),
      formatDateES(inv.fechaOperacion || inv.fecha),
      getTipoFactura(inv),
      _safeXlsxCell(inv.num || ''),
      '',
      getTipoNifAEAT(inv.dni),
      _safeXlsxCell(inv.dni || ''),
      _safeXlsxCell(inv.cliente || 'CLIENTE FINAL'),
      'ES',
      _safeXlsxCell(inv.claveOperacion || '01'),
      _safeXlsxCell(inv.concepto || (inv.partidas && inv.partidas.length ? inv.partidas.map(p => p.desc).join(', ') : 'Servicios profesionales')),
      { v: baseVal, t: 'n', z: '#,##0.00 "€"' },
      { v: ivaRateVal / 100, t: 'n', z: '0.00%' },
      { v: ivaAmtVal, t: 'n', z: '#,##0.00 "€"' },
      { v: recargoRateVal / 100, t: 'n', z: '0.00%' },
      { v: recargoAmtVal, t: 'n', z: '#,##0.00 "€"' },
      { v: irpfRateVal / 100, t: 'n', z: '0.00%' },
      { v: irpfAmtVal, t: 'n', z: '#,##0.00 "€"' },
      { v: totalVal, t: 'n', z: '#,##0.00 "€"' },
      { v: baseVal, t: 'n', z: '#,##0.00 "€"' },
      isCobrada,
      fechaCobroStr,
      _safeXlsxCell(inv.hash || '—')
    ]);
  });

  const wsExpedidas = XLSX.utils.aoa_to_sheet(rowsExpedidas);
  fitToColumn(wsExpedidas);
  XLSX.utils.book_append_sheet(wb, wsExpedidas, "Facturas Expedidas");

  // ----------------------------------------------------
  // HOJA 2: FACTURAS RECIBIDAS Y GASTOS (Libro Oficial AEAT)
  // ----------------------------------------------------
  const headersRecibidas = [
    "Ejercicio",
    "Periodo",
    "Fecha Factura / Expedición",
    "Fecha Registro / Contable",
    "Nº Factura del Proveedor",
    "Nº Asiento / Registro Interno",
    "Tipo Factura",
    "Tipo NIF Emisor",
    "NIF / CIF Proveedor",
    "Nombre / Razón Social Proveedor",
    "Código País Emisor",
    "Clave Operación",
    "Concepto / Descripción del Gasto",
    "Categoría Gasto IRPF",
    "Base Imponible",
    "Tipo IVA (%)",
    "Cuota IVA Soportado",
    "% IVA Deducible",
    "Cuota IVA Deducible",
    "Tipo Retención IRPF (%)",
    "Importe Retención IRPF",
    "Total Factura / Gasto",
    "Gasto Deducible IRPF",
    "Pagado (S/N)",
    "Medio de Pago / Bolsillo"
  ];

  const rowsRecibidas = [
    [`LIBRO REGISTRO DE FACTURAS RECIBIDAS Y GASTOS (FORMATO NORMALIZADO AEAT - ORDEN HAC/773/2019)`],
    [subHeader],
    [],
    headersRecibidas
  ];

  const filteredGastos = allGastos.filter(g => !g.anulado && matchesFilter(g.fecha) && g.tipo !== 'traspaso' && g.categoria !== 'traspaso' && g.bolsillo !== 'personal');
  const sortedGastos = [...filteredGastos].sort((a, b) => {
    const da = typeof parseDateToObj === 'function' ? parseDateToObj(a.fecha) : new Date(a.fecha);
    const db = typeof parseDateToObj === 'function' ? parseDateToObj(b.fecha) : new Date(b.fecha);
    return (da || 0) - (db || 0);
  });

  sortedGastos.forEach((g, idx) => {
    const baseVal = typeof g.base === 'number' ? g.base : 0;
    const ivaRateVal = typeof g.ivaRate === 'number' ? g.ivaRate : (baseVal > 0 && typeof g.ivaAmt === 'number' ? Math.round((g.ivaAmt / baseVal) * 100) : 21);
    const ivaAmtVal = typeof g.ivaAmt === 'number' ? g.ivaAmt : 0;

    let multiplierIVA = 1;
    let multiplierIRPF = 1;
    if (typeof getGastoTaxMultipliers === 'function') {
      const mult = getGastoTaxMultipliers(g);
      multiplierIVA = mult.multiplierIVA;
      multiplierIRPF = mult.multiplierIRPF;
    } else {
      const pctDeducible = typeof g.ivaDeduciblePct === 'number' ? g.ivaDeduciblePct : (g.categoria === 'vehiculo' ? 50 : 100);
      multiplierIVA = pctDeducible / 100;
      multiplierIRPF = (g.categoria === 'vehiculo' && pctDeducible < 100) ? 0 : (pctDeducible / 100);
    }

    const ivaDeducibleAmt = ivaAmtVal * multiplierIVA;
    const irpfRateVal = typeof g.irpfRate === 'number' ? g.irpfRate : 0;
    const irpfAmtVal = typeof g.irpfAmt === 'number' ? g.irpfAmt : (baseVal * (irpfRateVal / 100));
    const totalVal = typeof g.total === 'number' ? g.total : (baseVal + ivaAmtVal - irpfAmtVal);
    const gastoDeducibleIrpf = baseVal * multiplierIRPF;

    let categoriaDesc = g.categoria || 'corriente';
    if (typeof CATEGORY_LABELS !== 'undefined' && CATEGORY_LABELS[categoriaDesc]) {
      categoriaDesc = CATEGORY_LABELS[categoriaDesc];
    }
    if (g.categoriaOtro) {
      categoriaDesc += ` (${g.categoriaOtro})`;
    }

    const tipoDoc = (g.nif && g.nif.length > 5) ? 'F1' : 'F2';
    const medioPago = g.bolsillo === 'personal' ? 'Caja Personal (Autónomo)' : 'Cuenta Bancaria / Empresa';

    rowsRecibidas.push([
      getEjercicio(g.fecha),
      getPeriodo(g.fecha),
      formatDateES(g.fecha),
      formatDateES(g.timestamp ? new Date(g.timestamp).toISOString() : g.fecha),
      _safeXlsxCell(g.numFactura || g.num || `AUTOGEST-G${g.id || (idx + 1)}`),
      idx + 1,
      tipoDoc,
      getTipoNifAEAT(g.nif || g.cif || g.dni),
      _safeXlsxCell(g.nif || g.cif || g.dni || ''),
      _safeXlsxCell(g.proveedor || 'PROVEEDOR GENERAL'),
      'ES',
      '01',
      _safeXlsxCell(g.concepto || 'Gastos de actividad económica'),
      _safeXlsxCell(categoriaDesc),
      { v: baseVal, t: 'n', z: '#,##0.00 "€"' },
      { v: ivaRateVal / 100, t: 'n', z: '0.00%' },
      { v: ivaAmtVal, t: 'n', z: '#,##0.00 "€"' },
      { v: multiplierIVA, t: 'n', z: '0.00%' },
      { v: ivaDeducibleAmt, t: 'n', z: '#,##0.00 "€"' },
      { v: irpfRateVal / 100, t: 'n', z: '0.00%' },
      { v: irpfAmtVal, t: 'n', z: '#,##0.00 "€"' },
      { v: totalVal, t: 'n', z: '#,##0.00 "€"' },
      { v: gastoDeducibleIrpf, t: 'n', z: '#,##0.00 "€"' },
      'S',
      _safeXlsxCell(medioPago)
    ]);
  });

  const wsRecibidas = XLSX.utils.aoa_to_sheet(rowsRecibidas);
  fitToColumn(wsRecibidas);
  XLSX.utils.book_append_sheet(wb, wsRecibidas, "Facturas Recibidas y Gastos");

  // ----------------------------------------------------
  // HOJA 3: BIENES DE INVERSIÓN (Libro Oficial AEAT)
  // ----------------------------------------------------
  const headersInversion = [
    "Nº Registro Elemento",
    "Descripción del Bien de Inversión",
    "Categoría Activo",
    "Fecha de Adquisición",
    "Fecha Puesta en Funcionamiento",
    "NIF Proveedor",
    "Nombre Proveedor",
    "Valor de Adquisición / Base",
    "Coeficiente Amortización Anual (%)",
    "Método de Amortización",
    "Amortización Ejercicio Actual",
    "Amortización Acumulada",
    "Valor Neto Contable (Pendiente)",
    "Fecha de Baja / Enajenación"
  ];

  const rowsInversion = [
    [`LIBRO REGISTRO DE BIENES DE INVERSIÓN (FORMATO NORMALIZADO AEAT - ORDEN HAC/773/2019)`],
    [subHeader],
    [],
    headersInversion
  ];

  const activosList = [...allActivos];
  allGastos.filter(g => !g.anulado && g.tipo === 'inversion').forEach((g, gIdx) => {
    if (!activosList.some(a => a.nombre === g.concepto || a.gastoId === g.id)) {
      activosList.push({
        id: `G-${g.id || gIdx}`,
        nombre: g.concepto,
        categoria: g.categoria || 'materiales',
        valor: g.base || g.total || 0,
        fecha_compra: g.fecha,
        amort_anual: g.amortPct || 26,
        proveedor: g.proveedor,
        nif: g.nif
      });
    }
  });

  const filteredActivos = activosList.filter(act => {
    if (!selYear) return true;
    if (!act.fecha_compra) return true;
    const d = typeof parseDateToObj === 'function' ? parseDateToObj(act.fecha_compra) : new Date(act.fecha_compra);
    if (!d || isNaN(d.getTime())) return true;
    return d.getFullYear() <= selYear;
  });

  filteredActivos.forEach((act, aIdx) => {
    const valorAdq = typeof act.valor === 'number' ? act.valor : (parseFloat(act.valor) || 0);
    const defaultCoef = act.categoria === 'inmueble' ? 3 : 26;
    const coefAmort = typeof act.amort_anual === 'number' ? act.amort_anual : (parseFloat(act.amort_anual) || defaultCoef);
    const cuotaAnual = valorAdq * (coefAmort / 100);

    let amortAcumulada = cuotaAnual;
    if (act.fecha_compra) {
      const dCompra = typeof parseDateToObj === 'function' ? parseDateToObj(act.fecha_compra) : new Date(act.fecha_compra);
      if (dCompra && !isNaN(dCompra.getTime())) {
        const targetCalcYear = selYear || new Date().getFullYear();
        const yearsDiff = Math.max(1, (targetCalcYear - dCompra.getFullYear()) + 1);
        amortAcumulada = Math.min(valorAdq, cuotaAnual * yearsDiff);
      }
    }
    const valorNeto = Math.max(0, valorAdq - amortAcumulada);

    rowsInversion.push([
      `ACT-${String(act.id || (aIdx + 1)).padStart(3, '0')}`,
      _safeXlsxCell(act.nombre || 'Elemento de Inversión'),
      _safeXlsxCell(act.categoria || 'Equipo / Maquinaria'),
      formatDateES(act.fecha_compra),
      formatDateES(act.fecha_compra),
      _safeXlsxCell(act.nif || ''),
      _safeXlsxCell(act.proveedor || ''),
      { v: valorAdq, t: 'n', z: '#,##0.00 "€"' },
      { v: coefAmort / 100, t: 'n', z: '0.00%' },
      'Lineal (Tablas Oficiales AEAT)',
      { v: cuotaAnual, t: 'n', z: '#,##0.00 "€"' },
      { v: amortAcumulada, t: 'n', z: '#,##0.00 "€"' },
      { v: valorNeto, t: 'n', z: '#,##0.00 "€"' },
      act.fecha_baja ? formatDateES(act.fecha_baja) : '—'
    ]);
  });

  const wsInversion = XLSX.utils.aoa_to_sheet(rowsInversion);
  fitToColumn(wsInversion);
  XLSX.utils.book_append_sheet(wb, wsInversion, "Bienes de Inversión");

  return wb;
}
window.buildLibroOficialAEATWorkbook = buildLibroOficialAEATWorkbook;

async function exportExcelAEAT() {
  const docs = (await getAllFromDB()) || [];
  const allGastos = ((await getAllGastosFromDB()) || []).filter(g => !g.anulado);
  let allActivos = [];
  try {
    if (typeof getAllActivosFromDB === 'function') {
      allActivos = (await getAllActivosFromDB()) || [];
    }
  } catch (e) {
    console.warn('No se pudieron obtener los activos:', e);
  }

  const invoices = docs.filter(d => d.type === 'factura' && !d.anulada);
  if (invoices.length === 0 && allGastos.length === 0 && allActivos.length === 0) {
    return alert('No hay registros de facturas ni gastos para generar el Libro Registro Oficial.');
  }

  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const wb = buildLibroOficialAEATWorkbook(invoices, allGastos, allActivos, prof);

  const currentYear = new Date().getFullYear();
  const cleanNif = (prof.emisorNif || 'NIF').replace(/[^a-z0-9]+/gi, '').toUpperCase();
  const cleanName = (prof.emisorName || 'AUTONOMO').replace(/[^a-z0-9]+/gi, '_').toUpperCase();
  const filename = `LibroRegistro_AEAT_${currentYear}_${cleanNif}_${cleanName}.xlsx`;

  previewExcel(wb, async () => {
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    const file = new File([blob], filename, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

    let shared = false;
    try {
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Libro Registro Oficial AEAT - ${prof.emisorName || 'Autónomo'}`,
          text: `Libros Registro Oficiales (Orden HAC/773/2019) exportados desde AUTOGEST`
        });
        shared = true;
      }
    } catch (e) {}

    if (!shared) {
      downloadBlob(blob, filename);
    }
  });
}
window.exportExcelAEAT = exportExcelAEAT;
window.exportLibroRegistroOficialAEAT = exportExcelAEAT;

// ==========================================================================
// PAQUETE INTEGRAL TRIMESTRAL COMPRIMIDO (.ZIP) PARA ASESORÍA / GESTORÍA
// ==========================================================================

function showGestoriaProgress(current, total, message) {
  let modal = document.getElementById('modal-gestoria-progress');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-gestoria-progress';
    modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.75); z-index:99999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(5px); font-family:sans-serif;';
    modal.innerHTML = `
      <div style="background:var(--bg-card, #1e2430); color:var(--text-main, #fff); padding:26px 30px; border-radius:16px; width:90%; max-width:440px; box-shadow:0 16px 40px rgba(0,0,0,0.6); border:1px solid var(--border-color, #374151); text-align:center;">
        <div style="display:flex; justify-content:center; margin-bottom:12px;"><svg class="ag-icon ag-icon-xl" style="color:var(--primary, #3b82f6);"><use href="#ag-icon-package"/></svg></div>
        <h3 style="margin:0 0 6px 0; font-size:17px; font-weight:800; color:var(--primary, #3b82f6);">Preparando Paquete para Gestoría</h3>
        <p id="gestoria-progress-step" style="margin:0 0 16px 0; font-size:13px; color:var(--text-dim, #9ca3af); min-height:36px; display:flex; align-items:center; justify-content:center;">Iniciando recopilación...</p>
        <div style="width:100%; height:9px; background:rgba(255,255,255,0.08); border-radius:6px; overflow:hidden; margin-bottom:8px; border:1px solid rgba(255,255,255,0.05);">
          <div id="gestoria-progress-bar" style="width:0%; height:100%; background:linear-gradient(90deg, #3b82f6, #10b981); transition:width 0.25s ease;"></div>
        </div>
        <span id="gestoria-progress-pct" style="font-size:11.5px; font-weight:700; color:var(--text-dim, #9ca3af);">0%</span>
      </div>
    `;
    document.body.appendChild(modal);
  }
  modal.style.display = 'flex';
  const stepEl = document.getElementById('gestoria-progress-step');
  const barEl = document.getElementById('gestoria-progress-bar');
  const pctEl = document.getElementById('gestoria-progress-pct');
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
  if (stepEl) stepEl.textContent = message;
  if (barEl) barEl.style.width = `${pct}%`;
  if (pctEl) pctEl.textContent = `${pct}% (${current}/${total})`;
}

function hideGestoriaProgress() {
  const modal = document.getElementById('modal-gestoria-progress');
  if (modal) modal.style.display = 'none';
}

function generateQuarterlyFiscalSummaryText(quarterInvoices, quarterGastos, allDocs, allGastos, prof, selYear, selQuarter) {
  const formatDateNow = () => {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };

  const padEur = (val) => {
    const num = typeof val === 'number' ? val : (parseFloat(val) || 0);
    return (Math.round((num + Number.EPSILON) * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  };

  const compName = prof.emisorName || 'Autónomo';
  const compNif = prof.emisorNif || 'No especificado';
  const compDir = prof.emisorDir || 'No especificada';
  const compIban = prof.iban || 'No especificado';
  const compIae = prof.epigrafeIAE ? `${prof.epigrafeIAE} - ${prof.actividadIAE || ''}` : 'No especificado';

  // --- 1. MODELO 303 (IVA) ---
  let m303 = null;
  if (typeof calculateModelo303QuarterData === 'function') {
    m303 = calculateModelo303QuarterData(allDocs, allGastos, prof, selYear, selQuarter);
  }

  if (!m303) {
    let devBase21 = 0, devIva21 = 0, devBase10 = 0, devIva10 = 0, devBase4 = 0, devIva4 = 0;
    quarterInvoices.forEach(inv => {
      const addExpItem = (item) => {
        const base = typeof getLineNetSubtotal === 'function'
          ? getLineNetSubtotal(item)
          : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
            ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
            : (parseFloat(item.precio) || 0));
        const rate = item.iva !== undefined ? item.iva : (inv.ivaRate !== undefined ? inv.ivaRate : 21);
        const roundedBase = Math.round((base + Number.EPSILON) * 100) / 100;
        let cuota = Math.round((roundedBase * rate / 100 + Number.EPSILON) * 100) / 100;
        if (rate === 21 || rate > 15) { devBase21 += roundedBase; devIva21 += cuota; }
        else if (rate === 10 || rate > 4) { devBase10 += roundedBase; devIva10 += cuota; }
        else if (rate === 4 || rate > 0) { devBase4 += roundedBase; devIva4 += cuota; }
      };
      (inv.partidas || []).forEach(p => {
        if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
          p.subpartidas.forEach(addExpItem);
        } else {
          addExpItem(p);
        }
      });
    });

    let dedCorrienteBase = 0, dedCorrienteIva = 0, dedInversionBase = 0, dedInversionIva = 0;
    quarterGastos.forEach(g => {
      if (g.categoria === 'tributos') return;
      const mult = (typeof getGastoTaxMultipliers === 'function') ? getGastoTaxMultipliers(g).multiplierIVA : 1;
      const base = (g.base || 0) * mult;
      const iva = (g.ivaAmt || 0) * mult;
      if (g.tipo === 'inversion') {
        dedInversionBase += base;
        dedInversionIva += iva;
      } else {
        dedCorrienteBase += base;
        dedCorrienteIva += iva;
      }
    });

    const totalDevengado = devIva21 + devIva10 + devIva4;
    const totalDeducible = dedCorrienteIva + dedInversionIva;
    const netoTrimestre = totalDevengado - totalDeducible;

    m303 = {
      devBase21, devIva21, devBase10, devIva10, devBase4, devIva4,
      totalDevBase: devBase21 + devBase10 + devBase4,
      totalDevIva: totalDevengado,
      dedCorrienteBase, dedCorrienteIva, dedInversionBase, dedInversionIva,
      totalDedBase: dedCorrienteBase + dedInversionBase,
      totalDedIva: totalDeducible,
      netoTrimestre,
      c67: 0,
      c71: netoTrimestre,
      remanente: netoTrimestre < 0 ? Math.abs(netoTrimestre) : 0
    };
  }

  // --- 2. MODELO 130 (IRPF) ---
  let m130 = null;
  if (typeof calculateModelo130QuarterData === 'function') {
    m130 = calculateModelo130QuarterData(allDocs, allGastos, prof, selYear, selQuarter);
  }
  if (!m130) {
    let ing = 0, retSop = 0;
    quarterInvoices.forEach(inv => {
      ing += (inv.bruto || inv.total || 0);
      retSop += (inv.irpfAmt || 0);
    });
    let gst = 0;
    quarterGastos.forEach(g => {
      if (g.categoria !== 'tributos') gst += (g.base || g.total || 0);
    });
    const rend = Math.max(0, ing - gst);
    const pFracc = rend * 0.20;
    const c07 = Math.max(0, pFracc - retSop);
    m130 = { c01: ing, c02: gst, c03: rend, c04: pFracc, c05: retSop, c06: 0, c07 };
  }

  // --- 3. MODELO 111 (Retenciones IRPF Profesionales y Nóminas) ---
  let m111BaseTrabajo = 0, m111RetTrabajo = 0;
  let m111BaseProf = 0, m111RetProf = 0;
  const setTrabajadores = new Set();
  const setProfesionales = new Set();

  quarterGastos.forEach(g => {
    if (g.irpfAmt && g.irpfAmt > 0) {
      if (g.categoria === 'alquiler') {
        // Modelo 115
      } else if (g.categoria === 'sueldos_salarios') {
        m111BaseTrabajo += (g.base || 0);
        m111RetTrabajo += (g.irpfAmt || 0);
        setTrabajadores.add(g.proveedor || g.nif || 'Empleado');
      } else {
        m111BaseProf += (g.base || 0);
        m111RetProf += (g.irpfAmt || 0);
        setProfesionales.add(g.proveedor || g.nif || 'Profesional');
      }
    }
  });
  const m111TotalRet = Math.round((m111RetTrabajo + m111RetProf + Number.EPSILON) * 100) / 100;

  // --- 4. MODELO 115 (Retenciones Alquiler Inmuebles) ---
  let m115 = null;
  if (typeof calculateModelo115QuarterData === 'function') {
    m115 = calculateModelo115QuarterData(allGastos, selYear, selQuarter);
  }
  if (!m115) {
    let base115 = 0, ret115 = 0;
    const perc115 = new Set();
    quarterGastos.filter(g => g.categoria === 'alquiler').forEach(g => {
      base115 += (g.base || 0);
      ret115 += (g.irpfAmt || (g.base || 0) * 0.19);
      perc115.add(g.proveedor || g.nif || 'Arrendador');
    });
    m115 = { c01: perc115.size, c02: base115, c03: ret115, c04: 0, c05: ret115 };
  }

  // Componer Texto
  let txt = `================================================================================
AUTOGEST · RESUMEN DE LIQUIDACIÓN FISCAL Y MODELOS TRIMESTRALES
================================================================================
Titular / Empresa:  ${compName}
NIF / CIF:          ${compNif}
Dirección Fiscal:   ${compDir}
Epígrafe IAE:       ${compIae}
IBAN Domiciliación: ${compIban}

Ejercicio:          ${selYear}
Periodo:            ${selQuarter}º Trimestre (T${selQuarter})
Fecha de Emisión:   ${formatDateNow()}
Generado por:       AUTOGEST (Software de Facturación y Contabilidad para Autónomos)
================================================================================

--------------------------------------------------------------------------------
1. MODELO 303 - IMPUESTO SOBRE EL VALOR AÑADIDO (IVA)
--------------------------------------------------------------------------------
A) IVA DEVENGADO (Facturas Emitidas en T${selQuarter}):
   - Base Imponible 21%:           ${padEur(m303.devBase21)}  -->  Cuota IVA 21%: ${padEur(m303.devIva21)}
   - Base Imponible 10%:           ${padEur(m303.devBase10)}  -->  Cuota IVA 10%: ${padEur(m303.devIva10)}
   - Base Imponible 4%:            ${padEur(m303.devBase4)}   -->  Cuota IVA 4%:  ${padEur(m303.devIva4)}
   -----------------------------------------------------------------------------
   - Total Base Devengada:         ${padEur((m303.devBase21 || 0) + (m303.devBase10 || 0) + (m303.devBase4 || 0))}
   - [Casilla 27] TOTAL IVA DEVENGADO:             ${padEur(m303.totalDevIva || ((m303.devIva21 || 0) + (m303.devIva10 || 0) + (m303.devIva4 || 0)))}

B) IVA DEDUCIBLE (Facturas Recibidas y Compras en T${selQuarter}):
   - Operaciones Corrientes:       ${padEur(m303.dedCorrienteBase)}  -->  Cuota Deducible: ${padEur(m303.dedCorrienteIva)}
   - Bienes de Inversión:          ${padEur(m303.dedInversionBase)}  -->  Cuota Deducible: ${padEur(m303.dedInversionIva)}
   -----------------------------------------------------------------------------
   - Total Base Deducible:         ${padEur((m303.dedCorrienteBase || 0) + (m303.dedInversionBase || 0))}
   - [Casilla 45] TOTAL IVA DEDUCIBLE:             ${padEur(m303.totalDedIva || ((m303.dedCorrienteIva || 0) + (m303.dedInversionIva || 0)))}

C) LIQUIDACIÓN TRIMESTRAL MODELO 303:
   - [Casilla 46] Resultado del Periodo (Devengado - Deducible): ${padEur(m303.netoTrimestre)}
   - [Casilla 67] Cuotas a compensar de trimestres anteriores:   ${padEur(m303.c67 || 0)}
   -----------------------------------------------------------------------------
   >>> [Casilla 71] RESULTADO FINAL AUTOLIQUIDACIÓN:             ${padEur(m303.c71)}
       Estado: ${m303.c71 > 0 ? 'A INGRESAR EN BANCO' : (m303.c71 < 0 ? 'A COMPENSAR EN FUTUROS PERIODOS' : 'RESULTADO CERO / COMPENSADO')}
   ${(m303.remanente > 0) ? `   * Saldo a favor remanente acumulado para el próximo trimestre: ${padEur(m303.remanente)}` : ''}

--------------------------------------------------------------------------------
2. MODELO 130 - IRPF PAGO FRACCIONADO (ESTIMACIÓN DIRECTA SIMPLIFICADA)
--------------------------------------------------------------------------------
DATOS ACUMULADOS DESDE EL 1 DE ENERO HASTA EL FINAL DE T${selQuarter}:
   - [Casilla 01] Ingresos computables acumulados:               ${padEur(m130.c01)}
   - [Casilla 02] Gastos fiscalmente deducibles acumulados:      ${padEur(m130.c02)}
   -----------------------------------------------------------------------------
   - [Casilla 03] Rendimiento neto acumulado (01 - 02):          ${padEur(m130.c03)}
   - [Casilla 04] Pago fraccionado (20% sobre rendimiento neto): ${padEur(m130.c04)}
   - [Casilla 05] Retenciones e ingresos a cuenta soportados:    ${padEur(m130.c05)}
   - [Casilla 06] Pagos fraccionados ingresados en T1..T${Math.max(1, selQuarter-1)}:         ${padEur(m130.c06)}
   -----------------------------------------------------------------------------
   >>> [Casilla 07] RESULTADO FINAL A INGRESAR MODELO 130:       ${padEur(m130.c07)}

--------------------------------------------------------------------------------
3. MODELO 111 - RETENCIONES TRABAJADORES Y ACTIVIDADES ECONÓMICAS
--------------------------------------------------------------------------------
A) Rendimientos del Trabajo (Nóminas y Empleados):
   - Nº Perceptores:               ${setTrabajadores.size}
   - Base Sujeta a Retención:      ${padEur(m111BaseTrabajo)}
   - Retenciones Practicadas:      ${padEur(m111RetTrabajo)}

B) Rendimientos de Actividades Económicas (Facturas Profesionales Recibidas con IRPF):
   - Nº Perceptores:               ${setProfesionales.size}
   - Base Sujeta a Retención:      ${padEur(m111BaseProf)}
   - Retenciones Practicadas:      ${padEur(m111RetProf)}
--------------------------------------------------------------------------------
>>> [Casilla 30] TOTAL RETENCIONES A INGRESAR MODELO 111:        ${padEur(m111TotalRet)}

--------------------------------------------------------------------------------
4. MODELO 115 - RETENCIONES SOBRE ARRENDAMIENTOS DE INMUEBLES URBANOS (ALQUILER)
--------------------------------------------------------------------------------
   - [Casilla 01] Número de perceptores / arrendadores:          ${m115.c01}
   - [Casilla 02] Base de las retenciones (Total alquileres):    ${padEur(m115.c02)}
   - [Casilla 03] Retenciones practicadas (19% s/ alquiler):     ${padEur(m115.c03)}
   -----------------------------------------------------------------------------
   >>> [Casilla 05] RESULTADO FINAL A INGRESAR MODELO 115:       ${padEur(m115.c05)}

================================================================================
CONTENIDO Y DOCUMENTACIÓN AUDITADA INCLUIDA EN ESTE PAQUETE ZIP:
================================================================================
[DIR] /Libro_Oficial_AEAT_${selYear}_T${selQuarter}.xlsx
   Libro de Registro Oficial normalizado (Facturas Expedidas, Facturas Recibidas y Bienes de Inversión - Orden HAC/773/2019).

[DIR] /Facturas_e_Ingresos_PDF/
   (${quarterInvoices.length} archivo${quarterInvoices.length === 1 ? '' : 's'} PDF): Facturas emitidas e ingresos documentados numerados y firmados durante el periodo.

[DIR] /Gastos_y_Recibos/
   (${quarterGastos.length} gasto${quarterGastos.length === 1 ? '' : 's'} / tickets): Comprobantes adjuntos, facturas de compras, IBI, comunidad, seguros y fichas de deducción fiscal.

[DOC] /Resumen_Liquidacion_T${selQuarter}.txt
   Este informe resumen con los cálculos exactos de liquidación para el asesor / gestoría.
================================================================================
`;
  return txt;
}

function extractGastoAttachment(g, idx) {
  const rawAtt = g.adjunto || g.comprobante || g.foto || g.archivo || g.file || g.ticketData || g.image || g.imagen;
  if (!rawAtt) return null;

  const cleanProv = (g.proveedor || 'Proveedor').replace(/[^a-z0-9]+/gi, '_').substring(0, 20);
  const cleanFecha = (g.fecha || '').replace(/[^0-9\-]/g, '');
  const baseName = `Ticket_${String(idx + 1).padStart(3, '0')}_${cleanProv}_${cleanFecha}`;

  if (typeof rawAtt === 'string') {
    if (rawAtt.startsWith('data:')) {
      const parts = rawAtt.split(',');
      if (parts.length >= 2) {
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
        let ext = 'jpg';
        if (mime.includes('pdf')) ext = 'pdf';
        else if (mime.includes('png')) ext = 'png';
        else if (mime.includes('webp')) ext = 'webp';
        else if (mime.includes('gif')) ext = 'gif';

        try {
          const byteString = atob(parts[1]);
          const ab = new ArrayBuffer(byteString.length);
          const ia = new Uint8Array(ab);
          for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
          }
          return { filename: `${baseName}.${ext}`, data: ia };
        } catch (e) {
          console.warn('Error decodificando adjunto base64 de gasto:', e);
        }
      }
    }
  } else if (rawAtt instanceof Blob || rawAtt instanceof File) {
    const ext = rawAtt.type && rawAtt.type.includes('pdf') ? 'pdf' : (rawAtt.name ? rawAtt.name.split('.').pop() : 'jpg');
    return { filename: `${baseName}.${ext}`, data: rawAtt };
  }
  return null;
}

async function downloadOrShareGestoriaZip(zipBlob, filename, companyName, selYear, selQuarter) {
  // 1. App móvil nativa con Capacitor
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem && window.Capacitor.Plugins.Share) {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(zipBlob);
      reader.onloadend = async function() {
        try {
          const base64data = reader.result.split(',')[1];
          const Filesystem = window.Capacitor.Plugins.Filesystem;
          const Share = window.Capacitor.Plugins.Share;
          
          const savedFile = await Filesystem.writeFile({
            path: filename,
            data: base64data,
            directory: 'CACHE'
          });
          
          await Share.share({
            title: filename,
            text: `Paquete Trimestral Gestoría ${companyName} (${selYear} T${selQuarter})`,
            url: savedFile.uri,
            dialogTitle: 'Guardar o Enviar Paquete Gestoría (.ZIP)'
          });
        } catch (e) {
          console.error("Error al compartir en nativo:", e);
          if (typeof downloadBlob === 'function') downloadBlob(zipBlob, filename);
        }
      };
      return;
    } catch (err) {
      console.error("Error inicializando descarga nativa:", err);
    }
  }

  // 2. Web Share API si es compatible con archivos .zip
  let shared = false;
  try {
    if (navigator.share && navigator.canShare) {
      const file = new File([zipBlob], filename, { type: 'application/zip' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Paquete Gestoría ${selYear} T${selQuarter} - ${companyName}`,
          text: `Documentación y libros contables del ${selQuarter}º Trimestre de ${selYear}`
        });
        shared = true;
      }
    }
  } catch (e) {
    console.error("Error en Web Share API:", e);
  }

  // 3. Descarga directa en navegador
  if (!shared) {
    if (typeof downloadBlob === 'function') {
      downloadBlob(zipBlob, filename);
    } else {
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1000);
    }
  }
}

async function exportQuarterlyGestoriaPack(selYear, selQuarter) {
  // Resolver año y periodo (trimestre o anual)
  if (!selYear) {
    const yEl = document.getElementById('tax-year');
    selYear = yEl ? parseInt(yEl.value) : new Date().getFullYear();
  }
  if (selQuarter === undefined || selQuarter === null) {
    const qEl = document.getElementById('tax-quarter');
    selQuarter = qEl ? (qEl.value === 'anual' || qEl.value === 'all' || qEl.value === '0' ? 'anual' : parseInt(qEl.value)) : (Math.floor(new Date().getMonth() / 3) + 1);
  }

  const isAnnual = (selQuarter === 'anual' || selQuarter === 'all' || selQuarter === 0 || selQuarter === 'año');
  const periodLabel = isAnnual ? 'ANUAL' : `T${selQuarter}`;
  const periodDesc = isAnnual ? `Año Completo ${selYear}` : `${selQuarter}º Trimestre de ${selYear}`;

  let MyJSZip = window.JSZip;
  if (!MyJSZip && typeof JSZip !== 'undefined') MyJSZip = JSZip;
  if (!MyJSZip) {
    return alert('Error: La librería JSZip no está disponible. Asegúrate de tener conexión a Internet.');
  }

  const docs = (await getAllFromDB()) || [];
  const allGastos = ((await getAllGastosFromDB()) || []).filter(g => !g.anulado);
  let allActivos = [];
  try {
    if (typeof getAllActivosFromDB === 'function') {
      allActivos = (await getAllActivosFromDB()) || [];
    }
  } catch (e) {
    console.warn('No se pudieron obtener los activos:', e);
  }

  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const companyName = prof.emisorName || 'Autónomo';
  const companyNif = prof.emisorNif || '';

  const isDocInPeriod = (fechaStr) => {
    if (!fechaStr) return false;
    const d = typeof parseDateToObj === 'function' ? parseDateToObj(fechaStr) : new Date(fechaStr);
    if (!d || isNaN(d.getTime())) return false;
    const y = d.getFullYear();
    const q = Math.floor(d.getMonth() / 3) + 1;
    return isAnnual ? (y === selYear) : (y === selYear && q === selQuarter);
  };

  const quarterInvoices = docs.filter(d => d.type === 'factura' && !d.anulada && isDocInPeriod(d.fecha));
  const quarterGastos = allGastos.filter(g => !g.anulado && isDocInPeriod(g.fecha));

  if (quarterInvoices.length === 0 && quarterGastos.length === 0) {
    return alert(`No se han encontrado facturas emitidas ni gastos registrados en ${periodDesc}.`);
  }

  const zip = new MyJSZip();

  const totalTasks = quarterInvoices.length + quarterGastos.length + 3;
  let currentTask = 0;

  try {
    // 1. Generar y Añadir en la Raíz: Libro_Oficial_AEAT_[Year]_[Periodo].xlsx
    currentTask++;
    showGestoriaProgress(currentTask, totalTasks, `Generando Libro Oficial AEAT ${selYear} ${periodLabel}...`);
    const wbAEAT = buildLibroOficialAEATWorkbook(docs.filter(d => d.type === 'factura' && !d.anulada), allGastos, allActivos, prof, selYear, isAnnual ? null : selQuarter);
    const wbAEATArrayBuffer = XLSX.write(wbAEAT, { bookType: 'xlsx', type: 'array' });
    zip.file(`Libro_Oficial_AEAT_${selYear}_${periodLabel}.xlsx`, wbAEATArrayBuffer);

    // 2. Crear carpeta /Facturas_e_Ingresos_PDF/ y generar PDFs
    const folderEmitidas = zip.folder("Facturas_e_Ingresos_PDF");
    for (let i = 0; i < quarterInvoices.length; i++) {
      const inv = quarterInvoices[i];
      currentTask++;
      showGestoriaProgress(currentTask, totalTasks, `Generando PDF Factura ${inv.num || (i + 1)} (${i + 1}/${quarterInvoices.length})...`);
      
      try {
        if (typeof renderAndGetPDFBlob === 'function') {
          const pdfBlob = await renderAndGetPDFBlob(inv);
          const pdfFilename = typeof getPDFFilename === 'function' ? getPDFFilename(inv) : `Factura_${inv.num || (i + 1)}.pdf`;
          folderEmitidas.file(pdfFilename, pdfBlob);
        }
      } catch (pdfErr) {
        console.error(`Error generando PDF para factura ${inv.num}:`, pdfErr);
      }
      // Pequeña pausa para permitir que el DOM y el motor gráfico respiren
      await new Promise(r => setTimeout(r, 60));
    }

    // 3. Crear carpeta /Gastos_y_Recibos/ y adjuntar comprobantes / fichas
    const folderGastos = zip.folder("Gastos_y_Recibos");
    for (let idx = 0; idx < quarterGastos.length; idx++) {
      const g = quarterGastos[idx];
      currentTask++;
      showGestoriaProgress(currentTask, totalTasks, `Procesando comprobante gasto ${idx + 1}/${quarterGastos.length}...`);

      const cleanProv = (g.proveedor || 'Proveedor').replace(/[^a-z0-9]+/gi, '_').substring(0, 20);
      const cleanFecha = (g.fecha || '').replace(/[^0-9\-]/g, '');

      // A) Adjunto si existe
      const att = extractGastoAttachment(g, idx);
      if (att) {
        folderGastos.file(att.filename, att.data);
      }

      // B) Ficha descriptiva de auditoría de cada gasto
      let multIva = 1;
      if (typeof getGastoTaxMultipliers === 'function') {
        multIva = getGastoTaxMultipliers(g).multiplierIVA;
      } else {
        const pct = typeof g.ivaDeduciblePct === 'number' ? g.ivaDeduciblePct : (g.categoria === 'vehiculo' ? 50 : 100);
        multIva = pct / 100;
      }

      let catLabel = g.categoria || 'Gasto General';
      if (typeof CATEGORY_LABELS !== 'undefined' && CATEGORY_LABELS[catLabel]) catLabel = CATEGORY_LABELS[catLabel];
      if (g.categoriaOtro) catLabel += ` (${g.categoriaOtro})`;

      const ticketSlip = `==================================================
FICHA DE REGISTRO DE GASTO - AUTOGEST
==================================================
ID Registro Interno: AUTOGEST-G${g.id || (idx + 1)}
Nº Factura / Ticket: ${g.numFactura || g.num || 'S/N'}
Fecha del Gasto:     ${g.fecha || ''}
Proveedor / Emisor:  ${g.proveedor || 'Sin Proveedor'}
NIF / CIF Proveedor: ${g.nif || g.cif || g.dni || 'No especificado'}
Concepto / Detalle:  ${g.concepto || 'Gastos de la actividad'}
Categoría Contable:  ${catLabel}
Tipo de Gasto:       ${g.tipo === 'inversion' ? 'Bien de Inversión / Amortizable' : 'Gasto Corriente Deducible'}
Medio de Pago:       ${g.bolsillo === 'personal' ? 'Caja Personal (Autónomo)' : 'Cuenta Bancaria de Empresa'}

DATOS ECONÓMICOS Y FISCALES:
--------------------------------------------------
Base Imponible:      ${(typeof g.base === 'number' ? g.base : 0).toFixed(2)} €
Tipo de IVA:         ${g.ivaRate || 21}%
Cuota IVA Soportado: ${(typeof g.ivaAmt === 'number' ? g.ivaAmt : 0).toFixed(2)} €
% IVA Deducible:     ${Math.round(multIva * 100)}%
Cuota IVA Deducible: ${((typeof g.ivaAmt === 'number' ? g.ivaAmt : 0) * multIva).toFixed(2)} €
Retención IRPF:      ${g.irpfRate || 0}% (${(typeof g.irpfAmt === 'number' ? g.irpfAmt : 0).toFixed(2)} €)
IMPORTE TOTAL GASTO: ${(typeof g.total === 'number' ? g.total : 0).toFixed(2)} €
==================================================
`;
      folderGastos.file(`Ficha_Gasto_${String(idx + 1).padStart(3, '0')}_${cleanProv}_${cleanFecha}.txt`, ticketSlip);
    }

    // 4. Añadir Resumen_Liquidacion_[Periodo].txt
    currentTask++;
    showGestoriaProgress(currentTask, totalTasks, `Generando Resumen de Liquidación Fiscal...`);
    const resumenTxt = generateQuarterlyFiscalSummaryText(quarterInvoices, quarterGastos, docs, allGastos, prof, selYear, isAnnual ? 4 : selQuarter);
    zip.file(`Resumen_Liquidacion_${periodLabel}.txt`, resumenTxt);

    // 5. Comprimir y Descargar ZIP
    currentTask++;
    showGestoriaProgress(currentTask, totalTasks, `Empaquetando y comprimiendo archivo .ZIP...`);
    const zipBlob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 }
    });

    hideGestoriaProgress();

    const cleanNif = (companyNif || 'NIF').replace(/[^a-z0-9]+/gi, '').toUpperCase();
    const cleanName = companyName.replace(/[^a-z0-9]+/gi, '_').toUpperCase();
    const zipFilename = `PAQUETE_GESTORIA_${selYear}_${periodLabel}_${cleanNif}_${cleanName}.zip`;

    await downloadOrShareGestoriaZip(zipBlob, zipFilename, companyName, selYear, isAnnual ? 4 : selQuarter);

    if (typeof showToast === 'function') {
      showToast(`Paquete Gestoría ${selYear} ${periodLabel} generado con éxito`);
    }
  } catch (err) {
    hideGestoriaProgress();
    console.error('Error generando paquete de gestoría:', err);
    alert('Error al generar el paquete comprimido: ' + (err.message || err.toString()));
  }
}
window.exportQuarterlyGestoriaPack = exportQuarterlyGestoriaPack;

/**
 * Exporta el Balance de Situación oficial normalizado según el Plan General de Contabilidad de PYMES
 * con sus masas patrimoniales, desglose analítico y ratios financieros.
 */
async function exportBalanceOficialExcel() {
  if (typeof XLSX === 'undefined') {
    alert('La librería XLSX no está disponible para exportar.');
    return;
  }

  const bal = typeof calculateBalanceDeSituacion === 'function' ? await calculateBalanceDeSituacion() : null;
  if (!bal) {
    alert('No se pudo calcular el Balance de Situación.');
    return;
  }

  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const cleanName = (prof.emisorName || 'Autonomo').replace(/[^a-zA-Z0-9_-]/g, '_');
  const dateStr = bal.fechaCorte;

  const rows = [
    ["AUTOGEST - BALANCE DE SITUACIÓN OFICIAL (PLAN GENERAL CONTABLE PYMES)"],
    [_safeXlsxCell(`Empresa / Titular: ${prof.emisorName || '-'} | NIF/CIF: ${prof.emisorNif || '-'}`)],
    [`Fecha de Corte: ${dateStr}`],
    [],
    ["MASA PATRIMONIAL", "CONCEPTO / CUENTA", "IMPORTE (€)"],
    [],
    // ACTIVO NO CORRIENTE
    ["A) ACTIVO NO CORRIENTE", "INMOVILIZADO MATERIAL E INTANGIBLE", bal.activo.noCorriente.total],
    ["  A.I. Inmovilizado Material", "Valor de Adquisición / Coste Histórico", bal.activo.noCorriente.inmovilizadoCoste],
    ["  A.II. Amortización Acumulada", "Depreciación Acumulada del Inmovilizado", -bal.activo.noCorriente.amortizacionAcumulada],
    ["  TOTAL ACTIVO NO CORRIENTE", "", bal.activo.noCorriente.total],
    [],
    // ACTIVO CORRIENTE
    ["B) ACTIVO CORRIENTE", "ACTIVO CIRCULANTE", bal.activo.corriente.total],
    ["  B.I. Deudores Comerciales", "Clientes y Facturas Pendientes de Cobro", bal.activo.corriente.deudoresClientes],
    ["  B.II. Existencias", "Inventario y Mercaderías en Stock", bal.activo.corriente.existenciasStock],
    ["  B.III. Efectivo y Otros Activos Líquidos", "Tesorería, Cuentas Bancarias y Caja", bal.activo.corriente.tesoreria],
    ["  TOTAL ACTIVO CORRIENTE", "", bal.activo.corriente.total],
    [],
    ["TOTAL ACTIVO (A + B)", "ESTRUCTURA ECONÓMICA TOTAL", bal.activo.total],
    [],
    ["----------------------------------------------------", "----------------------------------------------------", "-----------------"],
    [],
    // PATRIMONIO NETO
    ["A) PATRIMONIO NETO", "FONDOS PROPIOS Y CAPITAL", bal.patrimonioNeto.total],
    ["  A.I. Fondos Propios", "Capital, Reservas y Beneficio Acumulado", bal.patrimonioNeto.fondosPropios],
    ["  TOTAL PATRIMONIO NETO", "", bal.patrimonioNeto.total],
    [],
    // PASIVO NO CORRIENTE
    ["B) PASIVO NO CORRIENTE", "EXIGIBLE A LARGO PLAZO (> 1 AÑO)", bal.pasivo.noCorriente.total],
    ["  B.I. Deudas a Largo Plazo", "Préstamos, Leasing y Obligaciones Plurianuales", bal.pasivo.noCorriente.deudasLargoPlazo],
    ["  TOTAL PASIVO NO CORRIENTE", "", bal.pasivo.noCorriente.total],
    [],
    // PASIVO CORRIENTE
    ["C) PASIVO CORRIENTE", "EXIGIBLE A CORTO PLAZO (≤ 1 AÑO)", bal.pasivo.corriente.total],
    ["  C.I. Acreedores Comerciales", "Proveedores y Cuentas por Pagar", bal.pasivo.corriente.proveedoresCuentasPagar],
    ["  C.II. Deudas a Corto Plazo", "Entidades de Crédito / Plazos del Ejercicio", bal.pasivo.corriente.deudasCortoPlazo],
    ["  C.III. Administraciones Públicas", "Hacienda Pública Acreedora (IVA/IRPF Devengado)", bal.pasivo.corriente.impuestosPendientes],
    ["  TOTAL PASIVO CORRIENTE", "", bal.pasivo.corriente.total],
    [],
    ["TOTAL PATRIMONIO NETO Y PASIVO (A + B + C)", "ESTRUCTURA FINANCIERA TOTAL", bal.totalPasivoYPatrimonioNeto],
    [],
    ["----------------------------------------------------", "----------------------------------------------------", "-----------------"],
    ["DIAGNÓSTICO FINANCIERO Y RATIOS DE SOLVENCIA", "", ""],
    ["Ratio de Liquidez Inmediata (AC / PC)", `${bal.ratios.ratioLiquidez} (Diagnóstico: ${bal.ratios.solvenciaLabel})`, ""],
    ["Fondo de Maniobra (AC - PC)", `${bal.ratios.fondoManiobra} €`, ""],
    ["Ratio de Endeudamiento (Pasivo / Activo)", `${bal.ratios.ratioEndeudamiento}%`, ""],
    ["Valor Neto del Negocio (Net Worth)", `${bal.ratios.valorNetoNegocio} €`, ""]
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 45 },
    { wch: 50 },
    { wch: 22 }
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Balance PGC PYMES");

  const filename = `Balance_Situacion_PGC_${dateStr}_${cleanName}.xlsx`;
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], { type: 'application/octet-stream' });

  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(a.href);

  if (typeof showToast === 'function') {
    showToast(`Balance de Situación PGC exportado a Excel (${filename})`);
  }
}
window.exportBalanceOficialExcel = exportBalanceOficialExcel;

