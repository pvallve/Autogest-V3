// ==========================================================================
// AUTOGEST - MÓDULO DE PRODUCTOS Y ETIQUETAS
// ==========================================================================

let activeProductViewMode = localStorage.getItem('autogest_prod_view_mode') || 'lista'; // 'lista' | 'grid' | 'agrupado'
let activeProductTagFilter = 'all'; // 'all' | 'sin_etiqueta' | tagId/tagName
let activeProductSearch = '';

// Colores por defecto para las etiquetas (paleta refinada y armónica)
const PRODUCT_TAG_COLORS = [
  '#2563eb', // Azul profesional
  '#16a34a', // Verde éxito
  '#d97706', // Ámbar / Naranja
  '#7c3aed', // Violeta / Púrpura
  '#db2777', // Magenta / Rosa
  '#0d9488', // Verde Azulado (Teal)
  '#e11d48', // Rojo carmesí
  '#475569', // Gris pizarra
  '#b45309', // Cobre / Bronce
  '#4f46e5'  // Índigo
];

// ==========================================================================
// UNIDADES DE MEDIDA Y TARIFICACIÓN (ESTÁNDAR & PERSONALIZADAS)
// ==========================================================================
const DEFAULT_PRODUCT_UNITS = [
  { id: 'uds', label: 'uds (Unidades / Piezas)' },
  { id: 'h', label: 'h (Horas de mano de obra)' },
  { id: 'días', label: 'días (Días de trabajo)' },
  { id: 'jornadas', label: 'jornadas (Jornadas completas)' },
  { id: 'mes', label: 'mes (Cuota mensual / Mantenimiento)' },
  { id: 'km', label: 'km (Desplazamiento / Kilometraje)' },
  { id: 'm²', label: 'm² (Metros cuadrados)' },
  { id: 'ml', label: 'ml (Metros lineales)' },
  { id: 'm³', label: 'm³ (Metros cúbicos)' },
  { id: 'kg', label: 'kg (Kilogramos / Peso)' },
  { id: 'l', label: 'l (Litros / Volumen)' },
  { id: 'partida', label: 'partida (Servicio / Partida alzada)' },
  { id: 'pack', label: 'pack (Pack / Lote de materiales)' }
];

function getAllProductUnits() {
  const prof = typeof getProfile === 'function' ? getProfile() : null;
  const custom = (prof && Array.isArray(prof.customUnits)) ? prof.customUnits : [];
  
  const map = new Map();
  DEFAULT_PRODUCT_UNITS.forEach(u => map.set(u.id.toLowerCase(), u));
  custom.forEach(u => {
    if (u && u.id) {
      map.set(u.id.toLowerCase(), {
        id: u.id,
        label: u.label || `${u.id} (Personalizada)`
      });
    }
  });
  return Array.from(map.values());
}

async function addCustomProductUnit(symbol, name) {
  if (!symbol) return null;
  const cleanSym = symbol.trim().toLowerCase();
  if (!cleanSym) return null;
  
  const cleanLabel = (name && name.trim()) ? `${cleanSym} (${name.trim()})` : `${cleanSym} (Personalizada)`;
  
  const prof = typeof getProfile === 'function' ? getProfile() : null;
  if (!prof) return cleanSym;
  if (!Array.isArray(prof.customUnits)) prof.customUnits = [];
  
  const existingIdx = prof.customUnits.findIndex(u => u.id.toLowerCase() === cleanSym);
  if (existingIdx >= 0) {
    prof.customUnits[existingIdx].label = cleanLabel;
  } else {
    prof.customUnits.push({ id: cleanSym, label: cleanLabel });
  }
  
  const activeId = localStorage.getItem('autogest_active_profile_id');
  if (activeId) {
    localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
    if (typeof triggerAutoCloudSync === 'function') triggerAutoCloudSync();
  }
  return cleanSym;
}

function renderUnitOptionsHtml(selectedUnit = 'uds', includeCreateNew = true) {
  const units = getAllProductUnits();
  const selectedNorm = (selectedUnit || 'uds').toLowerCase().trim();
  let found = false;
  
  let html = units.map(u => {
    const isSel = u.id.toLowerCase() === selectedNorm;
    if (isSel) found = true;
    return `<option value="${esc(u.id)}" ${isSel ? 'selected' : ''}>${esc(u.label)}</option>`;
  }).join('');

  if (!found && selectedNorm) {
    html = `<option value="${esc(selectedNorm)}" selected>${esc(selectedNorm)} (Personalizada)</option>` + html;
  }

  if (includeCreateNew) {
    html += `<option value="__custom_new__" style="font-weight:bold; color:var(--primary);">➕ Crear nueva unidad personalizada...</option>`;
  }
  return html;
}

async function promptCreateCustomUnit(onCreatedCallback, targetSelect = null) {
  const askUnit = typeof agPrompt === 'function'
    ? (m, def, opts) => agPrompt(m, def, opts)
    : (m, def) => Promise.resolve(prompt(m, def));
  const sym = await askUnit('Introduce la abreviatura o símbolo de la nueva unidad\n(Ejemplos: ton, palet, viaje, noche, sesión, kw/h, rollo, bidón):', '', { title: 'Nueva unidad personalizada', placeholder: 'Ej. palet, viaje...' });
  if (!sym || !sym.trim()) {
    if (targetSelect && targetSelect.dataset.prevVal) {
      targetSelect.value = targetSelect.dataset.prevVal;
    }
    return;
  }
  
  const desc = (await askUnit(`Introduce una breve descripción para "${sym.trim().toLowerCase()}" (Opcional):\n(Ej: Toneladas métricas, Palets de material, Viaje de transporte...)`, '', { title: 'Descripción de la unidad (Opcional)', placeholder: 'Opcional' })) || '';
  
  const cleanId = await addCustomProductUnit(sym.trim(), desc.trim());
  if (cleanId) {
    if (typeof showToast === 'function') {
      showToast(`✨ Nueva unidad "${cleanId}" guardada en tu perfil`);
    } else {
      alert(`✨ Unidad "${cleanId}" añadida con éxito.`);
    }

    if (targetSelect) {
      targetSelect.innerHTML = renderUnitOptionsHtml(cleanId, true);
      targetSelect.value = cleanId;
      targetSelect.dataset.prevVal = cleanId;
    }

    if (typeof onCreatedCallback === 'function') {
      onCreatedCallback(cleanId);
    }
  }
}

function handleUnitSelectChange(selectEl, onCreatedCallback) {
  if (!selectEl) return;
  if (selectEl.value === '__custom_new__') {
    promptCreateCustomUnit((newUnit) => {
      if (typeof onCreatedCallback === 'function') onCreatedCallback(newUnit);
    }, selectEl);
  } else {
    selectEl.dataset.prevVal = selectEl.value;
    if (typeof onCreatedCallback === 'function') onCreatedCallback(selectEl.value);
  }
}

window.getAllProductUnits = getAllProductUnits;
window.addCustomProductUnit = addCustomProductUnit;
window.renderUnitOptionsHtml = renderUnitOptionsHtml;
window.handleUnitSelectChange = handleUnitSelectChange;
window.promptCreateCustomUnit = promptCreateCustomUnit;

// Obtener etiquetas del perfil activo
function getProductTags() {
  const prof = getProfile();
  return (prof && Array.isArray(prof.productTags)) ? prof.productTags : [];
}

// Guardar etiquetas en el perfil activo
async function saveProductTags(tags) {
  const prof = getProfile();
  if (!prof) return;
  const activeId = localStorage.getItem('autogest_active_profile_id');
  if (!activeId) return;

  prof.productTags = tags;
  localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
  if (typeof triggerAutoCloudSync === 'function') triggerAutoCloudSync();
}

// Cambiar modo de visualización del catálogo
function setProductViewMode(mode) {
  activeProductViewMode = mode;
  localStorage.setItem('autogest_prod_view_mode', mode);
  renderProductos();
}

// Filtrar por etiqueta
function filterByProductTag(tagId) {
  activeProductTagFilter = tagId;
  renderProductos();
}

// Renderizado principal del módulo de productos
async function renderProductos() {
  const container = document.getElementById('productos-list');
  if (!container) return;

  const searchInput = document.getElementById('search-productos');
  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
  activeProductSearch = query;

  let allProductos = await getAllProductosFromDB();
  const allTags = getProductTags();
  const tagsMap = new Map();
  allTags.forEach(t => tagsMap.set(t.id, t));

  // Filtrado
  let filtered = allProductos.filter(p => {
    // Filtro por texto
    const matchText = !query || 
      (p.desc && p.desc.toLowerCase().includes(query)) || 
      (p.ref && p.ref.toLowerCase().includes(query)) ||
      (p.notas && p.notas.toLowerCase().includes(query));

    if (!matchText) return false;

    // Filtro por etiqueta
    if (activeProductTagFilter === 'all') return true;
    if (activeProductTagFilter === 'sin_etiqueta') {
      return !p.tags || p.tags.length === 0;
    }
    return p.tags && (p.tags.includes(activeProductTagFilter) || p.tags.some(tId => tId === activeProductTagFilter));
  });

  // Estructura de la cabecera / herramientas
  let html = `
    <div class="product-catalog-header" style="display:flex; flex-direction:column; gap:12px; margin-bottom:16px;">
      
      <!-- Fila 1: Título, Modos de vista y Botones de Acción -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div style="display:flex; align-items:center; gap:8px;">
          <h3 style="font-size:15px; font-weight:800; color:var(--primary); margin:0; display:flex; align-items:center; gap:6px;">
            <svg class="ag-icon ag-icon-sm ag-icon-primary"><use href="#ag-icon-package"/></svg> <span>Catálogo de Productos y Servicios</span>
            <span style="font-size:11px; background:rgba(255,255,255,0.08); padding:2px 8px; border-radius:12px; color:var(--text-dim); font-weight:600;">${filtered.length}</span>
          </h3>
        </div>

        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <!-- Selector de Vista -->
          <div class="view-mode-toggle" style="display:flex; background:var(--bg-input); padding:3px; border-radius:8px; border:1px solid var(--border-color);">
            <button onclick="setProductViewMode('lista')" class="view-btn ${activeProductViewMode === 'lista' ? 'active' : ''}" title="Vista Lista Compacta" style="border:none; background:${activeProductViewMode === 'lista' ? 'var(--primary)' : 'transparent'}; color:${activeProductViewMode === 'lista' ? '#fff' : 'var(--text-dim)'}; padding:5px 9px; border-radius:6px; font-size:12px; cursor:pointer; display:flex; align-items:center; gap:4px; font-weight:600;">
              Lista
            </button>
            <button onclick="setProductViewMode('grid')" class="view-btn ${activeProductViewMode === 'grid' ? 'active' : ''}" title="Vista Tarjetas (Grid)" style="border:none; background:${activeProductViewMode === 'grid' ? 'var(--primary)' : 'transparent'}; color:${activeProductViewMode === 'grid' ? '#fff' : 'var(--text-dim)'}; padding:5px 9px; border-radius:6px; font-size:12px; cursor:pointer; display:flex; align-items:center; gap:4px; font-weight:600;">
              Tarjetas
            </button>
            <button onclick="setProductViewMode('agrupado')" class="view-btn ${activeProductViewMode === 'agrupado' ? 'active' : ''}" title="Vista Agrupada por Etiqueta" style="border:none; background:${activeProductViewMode === 'agrupado' ? 'var(--primary)' : 'transparent'}; color:${activeProductViewMode === 'agrupado' ? '#fff' : 'var(--text-dim)'}; padding:5px 9px; border-radius:6px; font-size:12px; cursor:pointer; display:flex; align-items:center; gap:4px; font-weight:600;">
              Agrupado
            </button>
          </div>

          <!-- Botón Gestor de Etiquetas -->
          <button onclick="openProductTagsModal()" class="h-btn" style="padding:6px 12px; font-size:12px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border-color); color:var(--text-main); font-weight:600; cursor:pointer; display:flex; align-items:center; gap:6px;">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-spreadsheet"/></svg> <span style="display:inline;">Etiquetas</span>
          </button>

          <!-- Exportar / Importar Menú -->
          <button onclick="toggleProductCatalogMenu(event)" class="h-btn" style="padding:6px 10px; font-size:12px; border-radius:8px; background:var(--bg-card); border:1px solid var(--border-color); color:var(--text-main); cursor:pointer;" title="Más opciones">
            ⋮
          </button>

          <!-- Botón Añadir Producto -->
          <button onclick="openProductoForm()" class="btn-pres" style="margin:0; padding:6px 14px; font-size:12px; width:auto; border-radius:8px; font-weight:700; display:flex; align-items:center; gap:6px;">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-plus"/></svg> <span>Añadir Producto</span>
          </button>
        </div>
      </div>

      <!-- Menú contextual desplegable de importación/exportación -->
      <div id="product-extra-menu" style="display:none; position:absolute; right:20px; z-index:150; background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; box-shadow:0 8px 24px rgba(0,0,0,0.4); padding:6px; min-width:180px;">
        <button onclick="exportProductsCSV(); hideProductExtraMenu();" style="width:100%; text-align:left; background:transparent; border:none; padding:8px 12px; font-size:12px; color:var(--text-main); cursor:pointer; border-radius:4px; display:flex; align-items:center; gap:8px;">
          <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-spreadsheet"/></svg> Exportar a CSV
        </button>
        <button onclick="document.getElementById('import-products-file').click(); hideProductExtraMenu();" style="width:100%; text-align:left; background:transparent; border:none; padding:8px 12px; font-size:12px; color:var(--text-main); cursor:pointer; border-radius:4px; display:flex; align-items:center; gap:8px;">
          <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-arrow-down-right"/></svg> Importar desde CSV
        </button>
      </div>
      <input type="file" id="import-products-file" accept=".csv,text/csv" style="display:none;" onchange="importProductsCSV(this)" />

      <!-- Fila 2: Barra de Chips de Etiquetas (Filtro Rápido) -->
      <div class="product-tags-bar" style="display:flex; gap:6px; overflow-x:auto; padding-bottom:4px; align-items:center;">
        <button onclick="filterByProductTag('all')" class="tag-chip ${activeProductTagFilter === 'all' ? 'active' : ''}" style="white-space:nowrap; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; cursor:pointer; border:1px solid ${activeProductTagFilter === 'all' ? 'var(--primary)' : 'var(--border-color)'}; background:${activeProductTagFilter === 'all' ? 'rgba(212, 175, 55, 0.15)' : 'transparent'}; color:${activeProductTagFilter === 'all' ? 'var(--primary)' : 'var(--text-dim)'};">
          Todos (${allProductos.length})
        </button>
        ${allTags.map(t => {
          const isAct = activeProductTagFilter === t.id;
          const count = allProductos.filter(p => p.tags && p.tags.includes(t.id)).length;
          return `
            <button onclick="filterByProductTag('${t.id}')" class="tag-chip ${isAct ? 'active' : ''}" style="white-space:nowrap; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; cursor:pointer; border:1px solid ${isAct ? (t.color || 'var(--primary)') : 'var(--border-color)'}; background:${isAct ? (t.color ? t.color + '25' : 'rgba(212, 175, 55, 0.15)') : 'transparent'}; color:${isAct ? (t.color || 'var(--primary)') : 'var(--text-main)'}; display:flex; align-items:center; gap:5px;">
              <span style="display:inline-block; width:7px; height:7px; border-radius:50%; background:${t.color || '#888'};"></span>
              <span>${esc(t.nombre)}</span>
              <span style="font-size:10px; opacity:0.75;">(${count})</span>
            </button>
          `;
        }).join('')}
        <button onclick="filterByProductTag('sin_etiqueta')" class="tag-chip ${activeProductTagFilter === 'sin_etiqueta' ? 'active' : ''}" style="white-space:nowrap; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; cursor:pointer; border:1px solid ${activeProductTagFilter === 'sin_etiqueta' ? 'var(--primary)' : 'var(--border-color)'}; background:${activeProductTagFilter === 'sin_etiqueta' ? 'rgba(212, 175, 55, 0.15)' : 'transparent'}; color:${activeProductTagFilter === 'sin_etiqueta' ? 'var(--primary)' : 'var(--text-dim)'};">
          Sin Etiqueta (${allProductos.filter(p => !p.tags || p.tags.length === 0).length})
        </button>
      </div>

    </div>

    <!-- Formulario de Producto (Oculto por defecto) -->
    <div id="producto-form-container" style="display:none; background:var(--bg-card); padding:16px; border-radius:12px; margin-bottom:20px; border:1px solid var(--border-color); box-shadow:0 4px 20px rgba(0,0,0,0.25);">
      <!-- Renderizado por openProductoForm -->
    </div>

    <!-- Contenedor Principal de Vista de Productos -->
    <div id="productos-content-area"></div>
  `;

  container.innerHTML = html;

  // Renderizar la vista correspondiente
  const contentArea = document.getElementById('productos-content-area');
  if (filtered.length === 0) {
    contentArea.innerHTML = `
      <div style="color:var(--text-dim); text-align:center; padding:50px 20px; background:rgba(255,255,255,0.01); border:1px dashed var(--border-color); border-radius:12px;">
        <div style="font-size:32px; margin-bottom:8px;"></div>
        <div style="font-weight:700; font-size:14px; color:var(--text-main); margin-bottom:4px;">No se encontraron productos</div>
        <div style="font-size:12px;">${query || activeProductTagFilter !== 'all' ? 'Prueba a cambiar los filtros o el término de búsqueda.' : 'Crea tu primer producto o servicio con el botón superior.'}</div>
      </div>
    `;
    return;
  }

  if (activeProductViewMode === 'grid') {
    renderProductGridView(filtered, tagsMap, contentArea);
  } else if (activeProductViewMode === 'agrupado') {
    renderProductAgrupadoView(filtered, allTags, tagsMap, contentArea);
  } else {
    renderProductListView(filtered, tagsMap, contentArea);
  }
}

// 1. VISTA LISTA COMPACTA
function renderProductListView(productos, tagsMap, container) {
  let html = `
    <div style="overflow-x:auto; background:var(--bg-card); border-radius:12px; border:1px solid var(--border-color);">
      <table class="gastos-table" style="width:100%; border-collapse:collapse; font-size:12px; text-align:left;">
        <thead>
          <tr style="border-bottom:2px solid var(--border-color); color:var(--text-dim); background:rgba(255,255,255,0.02);">
            <th style="padding:10px 12px; width:70px;">Tipo</th>
            <th style="padding:10px 8px;">Ref</th>
            <th style="padding:10px 8px;">Descripción</th>
            <th style="padding:10px 8px;">Etiquetas</th>
            <th style="padding:10px 8px; text-align:right;">P. Tarifa / Venta</th>
            <th style="padding:10px 8px; text-align:right;">Coste / Margen</th>
            <th style="padding:10px 8px; text-align:center;">IVA</th>
            <th style="padding:10px 12px; text-align:center; width:120px;">Acciones</th>
          </tr>
        </thead>
        <tbody>
  `;

  productos.forEach(p => {
    const isServicio = p.tipo === 'servicio';
    const unidad = (p.unidad || (isServicio ? 'h' : 'uds')).trim();
    const precio = parseFloat(p.precio) || 0;
    const coste = parseFloat(p.coste) || 0;
    const margenEuro = precio - coste;
    const margenPct = precio > 0 ? ((margenEuro / precio) * 100) : 0;
    const hasCoste = p.coste !== undefined && p.coste !== null && p.coste !== '' && coste > 0;
    const isActivo = p.activo !== false;

    // Badges de etiquetas
    const tagsBadges = (p.tags || []).map(tagId => {
      const tagObj = tagsMap.get(tagId);
      const name = tagObj ? tagObj.nombre : tagId;
      const color = tagObj ? tagObj.color : '#888';
      return `<span style="display:inline-flex; align-items:center; gap:4px; font-size:10px; font-weight:600; padding:2px 6px; border-radius:4px; background:${color}20; color:${color}; border:1px solid ${color}40; margin-right:4px;">
        <span style="width:5px; height:5px; border-radius:50%; background:${color};"></span>${esc(name)}
      </span>`;
    }).join('');

    html += `
      <tr style="border-bottom:1px solid rgba(255,255,255,0.05); opacity:${isActivo ? '1' : '0.6'}; transition:background 0.15s;">
        <td style="padding:10px 12px;">
          <span style="font-size:10px; font-weight:700; text-transform:uppercase; padding:2px 6px; border-radius:4px; background:${isServicio ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)'}; color:${isServicio ? '#60a5fa' : '#34d399'};">
            ${isServicio ? '🛠️ Serv' : '📦 Prod'}
          </span>
        </td>
        <td style="padding:10px 8px; font-family:monospace; font-size:11px; color:var(--text-dim);">${esc(p.ref || '-')}</td>
        <td style="padding:10px 8px; font-weight:600; color:var(--text-main);">
          <div>${esc(p.desc)}</div>
          ${p.notas ? `<div style="font-size:10px; color:var(--text-dim); font-weight:400; margin-top:2px;">${esc(p.notas)}</div>` : ''}
        </td>
        <td style="padding:10px 8px;">${tagsBadges || '<span style="color:var(--text-dim); font-size:11px;">-</span>'}</td>
        <td style="padding:10px 8px; text-align:right; color:var(--primary); font-weight:800; font-size:13px; white-space:nowrap;">
          ${precio.toFixed(2)} € <span style="font-size:10.5px; font-weight:700; color:var(--text-dim);">/ ${esc(unidad)}</span>
        </td>
        <td style="padding:10px 8px; text-align:right; font-size:11px; white-space:nowrap;">
          ${hasCoste ? `
            <div style="color:var(--text-dim);">${coste.toFixed(2)} € / ${esc(unidad)}</div>
            <div style="font-weight:700; color:${margenPct >= 30 ? 'var(--success)' : (margenPct > 0 ? 'var(--primary)' : 'var(--danger)')};">
              +${margenPct.toFixed(0)}% (${margenEuro.toFixed(2)}€)
            </div>
          ` : '<span style="color:var(--text-dim);">-</span>'}
        </td>
        <td style="padding:10px 8px; text-align:center; color:var(--text-dim); font-weight:600;">${p.iva}%</td>
        <td style="padding:10px 12px; text-align:center;">
          <div style="display:flex; justify-content:center; gap:4px;">
            <button onclick='crearDocDirectoConProducto("presupuesto", ${p.id})' class="h-btn" style="background:transparent; border:none; padding:4px 6px; font-size:13px; cursor:pointer;" title="Crear Presupuesto con este producto"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-plus"/></svg></button>
            <button onclick='crearDocDirectoConProducto("factura", ${p.id})' class="h-btn" style="background:transparent; border:none; padding:4px 6px; font-size:13px; cursor:pointer;" title="Crear Factura con este producto"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-receipt"/></svg></button>
            <button onclick='duplicarProducto(${p.id})' class="h-btn" style="background:transparent; border:none; padding:4px 6px; font-size:13px; cursor:pointer;" title="Duplicar Producto"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-spreadsheet"/></svg></button>
            <button onclick='editProductoById(${p.id})' class="h-btn" style="background:transparent; border:none; padding:4px 6px; font-size:13px; cursor:pointer;" title="Editar"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg></button>
            <button onclick='deleteProducto(${p.id})' class="h-btn" style="background:transparent; border:none; padding:4px 6px; font-size:13px; cursor:pointer; color:#ef4444;" title="Eliminar"><svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-trash"/></svg></button>
          </div>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table></div>`;
  container.innerHTML = html;
}

// 2. VISTA CUADRÍCULA / TARJETAS (GRID)
function renderProductGridView(productos, tagsMap, container) {
  let html = `<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:14px;">`;

  productos.forEach(p => {
    const isServicio = p.tipo === 'servicio';
    const unidad = (p.unidad || (isServicio ? 'h' : 'uds')).trim();
    const precio = parseFloat(p.precio) || 0;
    const coste = parseFloat(p.coste) || 0;
    const margenEuro = precio - coste;
    const margenPct = precio > 0 ? ((margenEuro / precio) * 100) : 0;
    const hasCoste = p.coste !== undefined && p.coste !== null && p.coste !== '' && coste > 0;
    const isActivo = p.activo !== false;

    const tagsBadges = (p.tags || []).map(tagId => {
      const tagObj = tagsMap.get(tagId);
      const name = tagObj ? tagObj.nombre : tagId;
      const color = tagObj ? tagObj.color : '#888';
      return `<span style="font-size:10px; font-weight:600; padding:2px 6px; border-radius:4px; background:${color}20; color:${color}; border:1px solid ${color}40;">
        ${esc(name)}
      </span>`;
    }).join(' ');

    html += `
      <div class="card ag-card ag-card--compact product-card" style="margin:0; display:flex; flex-direction:column; justify-content:space-between; opacity:${isActivo ? '1' : '0.65'}; transition:transform 0.15s, box-shadow 0.15s;">
        
        <div>
          <!-- Cabecera de la Tarjeta -->
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span style="font-size:10px; font-weight:800; text-transform:uppercase; padding:2px 6px; border-radius:4px; background:${isServicio ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)'}; color:${isServicio ? '#60a5fa' : '#34d399'};">
                ${isServicio ? '🛠️ Servicio' : '📦 Producto'}
              </span>
              <span style="font-size:10px; font-weight:700; color:var(--text-dim); background:rgba(255,255,255,0.05); padding:2px 6px; border-radius:4px; border:1px solid var(--border-color);">
                / ${esc(unidad)}
              </span>
            </div>
            ${p.ref ? `<span style="font-family:monospace; font-size:11px; color:var(--text-dim); background:rgba(255,255,255,0.04); padding:2px 6px; border-radius:4px;">${esc(p.ref)}</span>` : ''}
          </div>

          <!-- Título y descripción -->
          <h4 style="font-size:14px; font-weight:700; color:var(--text-main); margin:0 0 6px 0; line-height:1.3;">
            ${esc(p.desc)}
          </h4>
          
          ${p.notas ? `<p style="font-size:11px; color:var(--text-dim); margin:0 0 10px 0; line-height:1.4;">${esc(p.notas)}</p>` : ''}

          <!-- Etiquetas -->
          <div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:12px;">
            ${tagsBadges || '<span style="font-size:10px; color:var(--text-dim);">Sin etiquetas</span>'}
          </div>
        </div>

        <div>
          <!-- Precio y Margen -->
          <div style="display:flex; justify-content:space-between; align-items:flex-end; padding-top:10px; border-top:1px solid rgba(255,255,255,0.06); margin-bottom:10px;">
            <div>
              <div style="font-size:10px; color:var(--text-dim);">Precio Tarifa (${p.iva}% IVA)</div>
              <div style="font-size:18px; font-weight:900; color:var(--primary);">${precio.toFixed(2)} € <span style="font-size:12px; font-weight:700; color:var(--text-dim);">/ ${esc(unidad)}</span></div>
            </div>
            ${hasCoste ? `
              <div style="text-align:right;">
                <div style="font-size:10px; color:var(--text-dim);">Margen / ${esc(unidad)}</div>
                <div style="font-size:12px; font-weight:700; color:${margenPct >= 30 ? 'var(--success)' : 'var(--primary)'};">
                  +${margenPct.toFixed(0)}% (${margenEuro.toFixed(2)}€)
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Botones de Acción -->
          <div style="display:flex; gap:6px; justify-content:space-between; align-items:center;">
            <div style="display:flex; gap:4px;">
              <button onclick='crearDocDirectoConProducto("presupuesto", ${p.id})' class="h-btn" style="padding:5px 8px; font-size:11px; border-radius:6px; background:rgba(212, 175, 55, 0.1); color:var(--primary); border:1px solid rgba(212, 175, 55, 0.2); cursor:pointer; display:inline-flex; align-items:center; gap:4px;" title="Presupuesto">
                <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-plus"/></svg> Presup.
              </button>
              <button onclick='crearDocDirectoConProducto("factura", ${p.id})' class="h-btn" style="padding:5px 8px; font-size:11px; border-radius:6px; background:rgba(59, 130, 246, 0.1); color:#60a5fa; border:1px solid rgba(59, 130, 246, 0.2); cursor:pointer; display:inline-flex; align-items:center; gap:4px;" title="Factura">
                <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-receipt"/></svg> Factura
              </button>
            </div>
            <div style="display:flex; gap:4px;">
              <button onclick='duplicarProducto(${p.id})' class="h-btn" style="padding:5px 8px; font-size:12px; border-radius:6px; background:var(--bg-input); border:1px solid var(--border-color); cursor:pointer; display:inline-flex; align-items:center;" title="Duplicar"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-spreadsheet"/></svg></button>
              <button onclick='editProductoById(${p.id})' class="h-btn" style="padding:5px 8px; font-size:12px; border-radius:6px; background:var(--bg-input); border:1px solid var(--border-color); cursor:pointer; display:inline-flex; align-items:center;" title="Editar"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg></button>
              <button onclick='deleteProducto(${p.id})' class="h-btn" style="padding:5px 8px; font-size:12px; border-radius:6px; background:var(--bg-input); border:1px solid var(--border-color); color:#ef4444; cursor:pointer; display:inline-flex; align-items:center;" title="Eliminar"><svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-trash"/></svg></button>
            </div>
          </div>
        </div>

      </div>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;
}

// 3. VISTA AGRUPADA POR ETIQUETAS
function renderProductAgrupadoView(productos, allTags, tagsMap, container) {
  let html = `<div style="display:flex; flex-direction:column; gap:16px;">`;

  // Agrupar productos
  const groups = [];

  allTags.forEach(t => {
    const prods = productos.filter(p => p.tags && p.tags.includes(t.id));
    if (prods.length > 0) {
      groups.push({ tag: t, prods: prods });
    }
  });

  const sinTagProds = productos.filter(p => !p.tags || p.tags.length === 0);
  if (sinTagProds.length > 0) {
    groups.push({ tag: { id: 'sin_tag', nombre: 'Sin Etiqueta', color: '#64748b', desc: 'Productos sin categoría asignada' }, prods: sinTagProds });
  }

  if (groups.length === 0) {
    container.innerHTML = `<div style="color:var(--text-dim); text-align:center; padding:30px;">No hay grupos de productos disponibles.</div>`;
    return;
  }

  groups.forEach((g, idx) => {
    const tag = g.tag;
    const prods = g.prods;
    const collapseId = `group-collapse-${idx}`;

    html += `
      <div class="card ag-card ag-card--flush" style="margin:0;">
        
        <!-- Encabezado del Grupo -->
        <div onclick="toggleGroupAccordion('${collapseId}')" style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; background:rgba(255,255,255,0.02); border-bottom:1px solid var(--border-color); cursor:pointer; user-select:none;">
          <div style="display:flex; align-items:center; gap:10px;">
            <span style="width:10px; height:10px; border-radius:50%; background:${tag.color || '#888'};"></span>
            <span style="font-weight:800; font-size:14px; color:var(--text-main);">${esc(tag.nombre)}</span>
            <span style="font-size:11px; background:rgba(255,255,255,0.08); padding:2px 8px; border-radius:10px; color:var(--text-dim);">${prods.length} ${prods.length === 1 ? 'producto' : 'productos'}</span>
          </div>
          <div id="icon-${collapseId}" style="font-size:12px; color:var(--text-dim); transition:transform 0.2s;">▼</div>
        </div>

        <!-- Contenido del Grupo -->
        <div id="${collapseId}" style="display:block; padding:12px;">
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:10px;">
            ${prods.map(p => {
              const unidad = (p.unidad || (p.tipo === 'servicio' ? 'h' : 'uds')).trim();
              return `
              <div style="background:var(--bg-input); padding:10px 12px; border-radius:8px; border:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <div style="font-weight:700; font-size:13px; color:var(--text-main);">${esc(p.desc)}</div>
                  <div style="font-size:11px; color:var(--text-dim); font-family:monospace;">${esc(p.ref || '-')} · ${p.tipo === 'servicio' ? '🛠️ Serv' : '📦 Prod'}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-weight:800; color:var(--primary); font-size:14px;">${parseFloat(p.precio).toFixed(2)} € <span style="font-size:10px; color:var(--text-dim);">/ ${esc(unidad)}</span></div>
                  <div style="display:flex; gap:4px; justify-content:flex-end; margin-top:4px;">
                    <button onclick='editProductoById(${p.id})' style="background:transparent; border:none; cursor:pointer; font-size:12px;" title="Editar">✏️</button>
                    <button onclick='crearDocDirectoConProducto("presupuesto", ${p.id})' style="background:transparent; border:none; cursor:pointer; font-size:12px;" title="Presupuestar">📄</button>
                  </div>
                </div>
              </div>
            `;}).join('')}
          </div>
        </div>

      </div>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;
}

function toggleGroupAccordion(id) {
  const el = document.getElementById(id);
  const icon = document.getElementById('icon-' + id);
  if (el) {
    if (el.style.display === 'none') {
      el.style.display = 'block';
      if (icon) icon.style.transform = 'rotate(0deg)';
    } else {
      el.style.display = 'none';
      if (icon) icon.style.transform = 'rotate(-90deg)';
    }
  }
}

// Menú extra de catálogo
function toggleProductCatalogMenu(e) {
  e.stopPropagation();
  const menu = document.getElementById('product-extra-menu');
  if (menu) {
    menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
  }
}
function hideProductExtraMenu() {
  const menu = document.getElementById('product-extra-menu');
  if (menu) menu.style.display = 'none';
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('#product-extra-menu')) hideProductExtraMenu();
});

// --- FORMULARIO DE PRODUCTO (NUEVO / EDICIÓN) ---
async function openProductoForm(prodData = null) {
  const container = document.getElementById('producto-form-container');
  if (!container) return;

  const allTags = getProductTags();
  const p = prodData || { id: '', ref: '', desc: '', tipo: 'servicio', precio: '', coste: '', iva: 21, tags: [], activo: true, notas: '' };

  const isServicio = p.tipo === 'servicio';
  const selectedTags = Array.isArray(p.tags) ? p.tags : [];

  let tagsCheckboxHtml = '';
  if (allTags.length === 0) {
    tagsCheckboxHtml = `<div style="font-size:11px; color:var(--text-dim);">No hay etiquetas creadas. Puedes crearlas desde el botón " Etiquetas".</div>`;
  } else {
    tagsCheckboxHtml = `
      <div style="display:flex; flex-wrap:wrap; gap:6px;">
        ${allTags.map(t => {
          const checked = selectedTags.includes(t.id) ? 'checked' : '';
          return `
            <label style="display:inline-flex; align-items:center; gap:6px; padding:4px 10px; border-radius:6px; background:var(--bg-input); border:1px solid var(--border-color); font-size:12px; cursor:pointer;">
              <input type="checkbox" name="prod-tag-item" value="${t.id}" ${checked} style="accent-color:${t.color || 'var(--primary)'}; cursor:pointer;" />
              <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${t.color || '#888'};"></span>
              <span style="font-weight:600; color:var(--text-main);">${esc(t.nombre)}</span>
            </label>
          `;
        }).join('')}
      </div>
    `;
  }

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid var(--border-color); padding-bottom:8px;">
      <h3 style="font-size:14px; font-weight:800; color:var(--primary); margin:0;">
        ${p.id ? ' Editar Producto / Servicio' : ' Nuevo Producto o Servicio'}
      </h3>
      <button onclick="closeProductoForm()" style="background:transparent; border:none; font-size:16px; color:var(--text-dim); cursor:pointer;"></button>
    </div>

    <input type="hidden" id="prod-id" value="${p.id || ''}" />

    <!-- Fila Tipo y Estado -->
    <div class="row2" style="margin-bottom:12px;">
      <div class="field">
        <label style="display:flex; align-items:center; gap:6px;">
          <span>Tipo de Concepto</span>
          <a class="help-trigger" onclick="showHelp('producto-tipo-bien-servicio'); event.stopPropagation();" style="font-size:11px; padding:1px 5px;" title="Ver diferencia entre bienes y servicios">?</a>
        </label>
        <div style="display:flex; gap:8px;">
          <button type="button" id="btn-tipo-servicio" onclick="selectProductTipo('servicio')" style="flex:1; padding:8px; border-radius:8px; border:1px solid ${isServicio ? 'var(--primary)' : 'var(--border-color)'}; background:${isServicio ? 'rgba(59, 130, 246, 0.15)' : 'var(--bg-input)'}; color:${isServicio ? '#60a5fa' : 'var(--text-dim)'}; font-weight:700; font-size:12px; cursor:pointer;">
             Servicio (Mano de obra / Consultoría)
          </button>
          <button type="button" id="btn-tipo-material" onclick="selectProductTipo('material')" style="flex:1; padding:8px; border-radius:8px; border:1px solid ${!isServicio ? 'var(--primary)' : 'var(--border-color)'}; background:${!isServicio ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-input)'}; color:${!isServicio ? '#34d399' : 'var(--text-dim)'}; font-weight:700; font-size:12px; cursor:pointer;">
             Producto Físico / Material
          </button>
        </div>
        <input type="hidden" id="prod-tipo" value="${p.tipo || 'servicio'}" />
      </div>
      <div class="field" style="display:flex; align-items:center; gap:8px; padding-top:20px;">
        <input type="checkbox" id="prod-activo" ${p.activo !== false ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--primary); cursor:pointer;" />
        <label for="prod-activo" style="font-size:13px; font-weight:600; cursor:pointer;">Producto Activo (Visible en facturación)</label>
      </div>
    </div>

    <!-- Fila Referencia y Descripción -->
    <div class="row2" style="margin-bottom:12px;">
      <div class="field" style="flex:1;">
        <label>Referencia / Código SKU</label>
        <input type="text" id="prod-ref" placeholder="Ej: SRV-CONS-01" value="${esc(p.ref || '')}" />
      </div>
      <div class="field" style="flex:2;">
        <label>Descripción / Título del Producto *</label>
        <input type="text" id="prod-desc" placeholder="Ej: Hora de consultoría técnica..." value="${esc(p.desc || '')}" required />
      </div>
    </div>

    <!-- Fila Precios, Unidad, Coste, Margen e IVA -->
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:12px; margin-bottom:14px; background:rgba(255,255,255,0.02); padding:12px; border-radius:8px; border:1px solid var(--border-color);">
      <div class="field">
        <label>Precio de Venta (€) *</label>
        <input type="number" step="0.01" id="prod-precio" placeholder="0.00" value="${p.precio !== undefined ? p.precio : ''}" oninput="calcFormProductMargin()" style="font-weight:700; color:var(--primary);" />
      </div>
      <div class="field">
        <label style="display:flex; justify-content:space-between; align-items:center;">
          <span>Unidad / Tarificación</span>
        </label>
        <select id="prod-unidad" data-prev-val="${esc(p.unidad || (isServicio ? 'h' : 'uds'))}" onchange="handleUnitSelectChange(this)" style="width:100%; padding:10px; border:1px solid var(--border-color); border-radius:8px; background:var(--bg-input); color:var(--text-main); font-size:13px; font-weight:600;">
          ${renderUnitOptionsHtml(p.unidad || (isServicio ? 'h' : 'uds'), true)}
        </select>
      </div>
      <div class="field">
        <label>Coste Adq. / Hora (€)</label>
        <input type="number" step="0.01" id="prod-coste" placeholder="0.00" value="${p.coste !== undefined && p.coste !== null ? p.coste : ''}" oninput="calcFormProductMargin()" />
      </div>
      <div class="field">
        <label>Margen Estimado</label>
        <div id="prod-form-margin-display" style="padding:10px 8px; font-size:13px; font-weight:800; color:var(--success); border-radius:8px; background:var(--bg-input); text-align:center;">
          --
        </div>
      </div>
      <div class="field">
        <label style="display:flex; align-items:center; gap:6px;">
          <span>Tipo de IVA (%)</span>
          <a class="help-trigger" onclick="showHelp('producto-precio-iva'); event.stopPropagation();" style="font-size:11px; padding:1px 5px;" title="Ver tipos de IVA">?</a>
        </label>
        <select id="prod-iva" style="width:100%; padding:10px; border:1px solid var(--border-color); border-radius:8px; background:var(--bg-input); color:var(--text-main); font-size:13px;">
          <option value="21" ${parseInt(p.iva) === 21 ? 'selected' : ''}>21% (General)</option>
          <option value="10" ${parseInt(p.iva) === 10 ? 'selected' : ''}>10% (Reducido)</option>
          <option value="4" ${parseInt(p.iva) === 4 ? 'selected' : ''}>4% (Superreducido)</option>
          <option value="0" ${parseInt(p.iva) === 0 ? 'selected' : ''}>0% (Exento)</option>
        </select>
      </div>
    </div>

    <!-- Selector de Etiquetas -->
    <div class="field" style="margin-bottom:12px;">
      <label style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <span>Etiquetas Asociadas</span>
        <a href="javascript:void(0)" onclick="openProductTagsModal()" style="font-size:11px; color:var(--primary); text-decoration:none;">+ Gestionar Etiquetas</a>
      </label>
      ${tagsCheckboxHtml}
    </div>

    <!-- Notas Internas -->
    <div class="field" style="margin-bottom:16px;">
      <label>Notas Internas (Opcional)</label>
      <textarea id="prod-notas" placeholder="Ej: Incluye desplazamiento hasta 20km..." style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-input); color:var(--text-main); font-family:inherit; font-size:12px; resize:vertical; min-height:50px;">${esc(p.notas || '')}</textarea>
    </div>

    <!-- Botones de Acción -->
    <div style="display:flex; gap:10px; justify-content:space-between; align-items:center;">
      <div>
        ${p.id ? `<button type="button" onclick="deleteProducto(${p.id})" class="h-btn" style="background:#ef444420; color:#ef4444; border:1px solid #ef444450; padding:8px 14px; border-radius:8px; font-weight:700; cursor:pointer;">🗑️ Eliminar</button>` : ''}
      </div>
      <div style="display:flex; gap:8px;">
        <button type="button" onclick="closeProductoForm()" class="btn-fact" style="margin:0; width:auto; padding:8px 16px; background:#555; color:#fff; border:none; border-radius:8px; cursor:pointer;">Cancelar</button>
        <button type="button" onclick="saveProducto()" class="btn-pres" style="margin:0; width:auto; padding:8px 20px; border-radius:8px; font-weight:800; cursor:pointer;">Guardar Producto</button>
      </div>
    </div>
  `;

  container.style.display = 'block';
  calcFormProductMargin();
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function selectProductTipo(tipo) {
  document.getElementById('prod-tipo').value = tipo;
  const isServ = tipo === 'servicio';
  
  const bServ = document.getElementById('btn-tipo-servicio');
  const bMat = document.getElementById('btn-tipo-material');
  const uSelect = document.getElementById('prod-unidad');
  
  if (bServ && bMat) {
    bServ.style.border = isServ ? '1px solid var(--primary)' : '1px solid var(--border-color)';
    bServ.style.background = isServ ? 'rgba(59, 130, 246, 0.15)' : 'var(--bg-input)';
    bServ.style.color = isServ ? '#60a5fa' : 'var(--text-dim)';

    bMat.style.border = !isServ ? '1px solid var(--primary)' : '1px solid var(--border-color)';
    bMat.style.background = !isServ ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-input)';
    bMat.style.color = !isServ ? '#34d399' : 'var(--text-dim)';
  }

  // Sugerencia inteligente de unidad
  if (uSelect) {
    if (isServ && uSelect.value === 'uds') {
      uSelect.value = 'h';
      uSelect.dataset.prevVal = 'h';
    } else if (!isServ && uSelect.value === 'h') {
      uSelect.value = 'uds';
      uSelect.dataset.prevVal = 'uds';
    }
  }
}

function calcFormProductMargin() {
  const pInput = document.getElementById('prod-precio');
  const cInput = document.getElementById('prod-coste');
  const display = document.getElementById('prod-form-margin-display');
  if (!pInput || !display) return;

  const precio = parseFloat(pInput.value) || 0;
  const coste = parseFloat(cInput ? cInput.value : 0) || 0;

  if (precio > 0 && coste > 0) {
    const euro = precio - coste;
    const pct = (euro / precio) * 100;
    display.textContent = `+${pct.toFixed(0)}% (${euro.toFixed(2)}€)`;
    display.style.color = pct >= 30 ? 'var(--success)' : (pct > 0 ? 'var(--primary)' : 'var(--danger)');
  } else if (precio > 0) {
    display.textContent = '100% (Sin coste)';
    display.style.color = 'var(--success)';
  } else {
    display.textContent = '--';
    display.style.color = 'var(--text-dim)';
  }
}

function closeProductoForm() {
  const container = document.getElementById('producto-form-container');
  if (container) container.style.display = 'none';
}

async function editProductoById(id) {
  const prod = await getProductoByIdFromDB(Number(id));
  if (prod) {
    openProductoForm(prod);
  }
}

async function saveProducto() {
  const id = document.getElementById('prod-id').value;
  const ref = document.getElementById('prod-ref').value.trim();
  const desc = document.getElementById('prod-desc').value.trim();
  const tipo = document.getElementById('prod-tipo').value || 'servicio';
  const unidadSelect = document.getElementById('prod-unidad');
  const unidad = (unidadSelect ? unidadSelect.value : (tipo === 'servicio' ? 'h' : 'uds')).trim();
  const precio = parseFloat(document.getElementById('prod-precio').value);
  const costeVal = document.getElementById('prod-coste').value;
  const coste = costeVal !== '' ? parseFloat(costeVal) : null;
  const iva = parseInt(document.getElementById('prod-iva').value);
  const activo = document.getElementById('prod-activo').checked;
  const notas = document.getElementById('prod-notas').value.trim();

  // Recoger etiquetas seleccionadas
  const tagCheckboxes = document.querySelectorAll('input[name="prod-tag-item"]:checked');
  const tags = Array.from(tagCheckboxes).map(cb => cb.value);

  if (!desc || isNaN(precio)) {
    return alert('La descripción y el precio son obligatorios.');
  }

  const prod = { ref, desc, tipo, unidad, precio, coste, iva, tags, activo, notas };
  if (id) prod.id = parseInt(id);

  await saveProductoToDB(prod);
  closeProductoForm();
  renderProductos();
}

async function deleteProducto(id) {
  if (confirm('¿Estás seguro de que quieres eliminar este producto del catálogo? (Las facturas y presupuestos pasados no se verán afectados)')) {
    await deleteProductoFromDB(Number(id));
    closeProductoForm();
    renderProductos();
  }
}

async function duplicarProducto(id) {
  const prod = await getProductoByIdFromDB(Number(id));
  if (!prod) return;

  const clone = JSON.parse(JSON.stringify(prod));
  delete clone.id;
  clone.desc = clone.desc + ' (Copia)';
  if (clone.ref) clone.ref = clone.ref + '-COP';

  await saveProductoToDB(clone);
  renderProductos();
}

// Acción directa: Crear documento con producto seleccionado
async function crearDocDirectoConProducto(type, prodId) {
  const prod = await getProductoByIdFromDB(Number(prodId));
  if (!prod) return;

  await goToEditor(type);
  setTimeout(() => {
    // Vaciar partidas iniciales y añadir este producto
    partidas = [{
      desc: prod.desc,
      cant: 1,
      unidad: prod.unidad || (prod.tipo === 'servicio' ? 'h' : 'uds'),
      precio: prod.precio,
      iva: prod.iva !== undefined ? prod.iva : ivaRate
    }];
    renderPartidas();
    updateTotals();
    queueDraftSave();
  }, 150);
}

// --- GESTOR Y EDITOR DE ETIQUETAS (MODAL) ---
function openProductTagsModal() {
  let modal = document.getElementById('modal-product-tags');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-product-tags';
    modal.className = 'modal-container';
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.background = 'rgba(0,0,0,0.7)';
    modal.style.backdropFilter = 'blur(4px)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '3000';
    document.body.appendChild(modal);
  }

  renderProductTagsModalContent();
  modal.style.display = 'flex';
}

function closeProductTagsModal() {
  const modal = document.getElementById('modal-product-tags');
  if (modal) modal.style.display = 'none';
  renderProductos(); // Refrescar filtros y catálogo
}

async function renderProductTagsModalContent() {
  const modal = document.getElementById('modal-product-tags');
  if (!modal) return;

  const allTags = getProductTags();
  const allProds = await getAllProductosFromDB();

  let tagsListHtml = '';
  if (allTags.length === 0) {
    tagsListHtml = `
      <div style="color:var(--text-dim); text-align:center; padding:24px; font-size:12px;">
        No has creado ninguna etiqueta todavía. Usa el formulario inferior para añadir la primera.
      </div>
    `;
  } else {
    tagsListHtml = `
      <div style="display:flex; flex-direction:column; gap:8px; max-height:240px; overflow-y:auto; padding-right:4px;">
        ${allTags.map(t => {
          const count = allProds.filter(p => p.tags && p.tags.includes(t.id)).length;
          return `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:var(--bg-input); border-radius:8px; border:1px solid var(--border-color);">
              <div style="display:flex; align-items:center; gap:10px;">
                <span style="width:14px; height:14px; border-radius:50%; background:${t.color || '#888'}; display:inline-block;"></span>
                <div>
                  <div style="font-weight:700; font-size:13px; color:var(--text-main);">${esc(t.nombre)}</div>
                  ${t.desc ? `<div style="font-size:10px; color:var(--text-dim);">${esc(t.desc)}</div>` : ''}
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-size:11px; background:rgba(255,255,255,0.06); padding:2px 8px; border-radius:10px; color:var(--text-dim);">${count} productos</span>
                <button onclick="editProductTagInModal('${t.id}')" style="background:transparent; border:none; font-size:13px; cursor:pointer;" title="Editar"></button>
                <button onclick="deleteProductTagInModal('${t.id}')" style="background:transparent; border:none; font-size:13px; cursor:pointer; color:#ef4444;" title="Eliminar"></button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  modal.innerHTML = `
    <div class="card disclaimer-modal-content ag-card" style="width:90%; max-width:520px; max-height:90vh; overflow-y:auto;">
      
      <!-- Cabecera -->
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
        <h3 style="font-size:16px; font-weight:800; color:var(--primary); margin:0; display:flex; align-items:center; gap:8px;">
          <span></span> <span>Configuración de Etiquetas</span>
        </h3>
        <button onclick="closeProductTagsModal()" style="background:transparent; border:none; font-size:18px; color:var(--text-dim); cursor:pointer;"></button>
      </div>

      <!-- Listado de Etiquetas Existentes -->
      <div style="margin-bottom:20px;">
        <h4 style="font-size:12px; font-weight:700; color:var(--text-dim); text-transform:uppercase; margin-bottom:8px;">Etiquetas Actuales</h4>
        ${tagsListHtml}
      </div>

      <!-- Formulario de Nueva / Edición de Etiqueta -->
      <div style="background:rgba(255,255,255,0.02); border:1px solid var(--border-color); border-radius:10px; padding:14px;">
        <h4 id="tag-form-title" style="font-size:13px; font-weight:800; color:var(--text-main); margin:0 0 10px 0;"> Añadir Nueva Etiqueta</h4>
        <input type="hidden" id="tag-edit-id" value="" />

        <div class="field" style="margin-bottom:10px;">
          <label style="font-size:11px;">Nombre de la Etiqueta *</label>
          <input type="text" id="tag-name-input" placeholder="Ej: Materiales, Mano de Obra, Urgencias..." style="font-size:12px;" />
        </div>

        <div class="field" style="margin-bottom:10px;">
          <label style="font-size:11px;">Descripción (Opcional)</label>
          <input type="text" id="tag-desc-input" placeholder="Breve descripción del grupo..." style="font-size:12px;" />
        </div>

        <div class="field" style="margin-bottom:14px;">
          <label style="font-size:11px; margin-bottom:6px; display:block;">Color de Identificación</label>
          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
            ${PRODUCT_TAG_COLORS.map((c, i) => `
              <div onclick="selectTagColor('${c}', this)" class="tag-color-swatch ${i === 0 ? 'selected' : ''}" style="width:24px; height:24px; border-radius:50%; background:${c}; cursor:pointer; border:2px solid ${i === 0 ? '#fff' : 'transparent'}; box-shadow:0 2px 4px rgba(0,0,0,0.2);"></div>
            `).join('')}
            <input type="color" id="tag-custom-color" value="#2563eb" onchange="selectTagColor(this.value, this)" title="Color personalizado" style="width:30px; height:30px; border:none; background:transparent; cursor:pointer; border-radius:50%;" />
          </div>
          <input type="hidden" id="tag-selected-color" value="#2563eb" />
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" id="btn-cancel-tag-edit" onclick="resetTagForm()" style="display:none; padding:6px 12px; background:#555; color:#fff; border:none; border-radius:6px; font-size:12px; cursor:pointer;">Cancelar</button>
          <button type="button" onclick="saveProductTagFromModal()" class="btn-pres" style="margin:0; padding:8px 16px; border-radius:8px; font-size:12px; font-weight:700; width:auto; cursor:pointer;">Guardar Etiqueta</button>
        </div>
      </div>

      <div style="margin-top:16px; text-align:right;">
        <button onclick="closeProductTagsModal()" class="h-btn" style="padding:8px 20px; background:var(--bg-input); border:1px solid var(--border-color); color:var(--text-main); border-radius:8px; cursor:pointer; font-weight:600;">Cerrar</button>
      </div>

    </div>
  `;
}

function selectTagColor(color, el) {
  document.getElementById('tag-selected-color').value = color;
  document.querySelectorAll('.tag-color-swatch').forEach(sw => sw.style.border = '2px solid transparent');
  if (el && el.classList && el.classList.contains('tag-color-swatch')) {
    el.style.border = '2px solid #fff';
  }
}

function resetTagForm() {
  document.getElementById('tag-edit-id').value = '';
  document.getElementById('tag-name-input').value = '';
  document.getElementById('tag-desc-input').value = '';
  document.getElementById('tag-selected-color').value = '#2563eb';
  document.getElementById('tag-form-title').textContent = ' Añadir Nueva Etiqueta';
  document.getElementById('btn-cancel-tag-edit').style.display = 'none';
  selectTagColor('#2563eb');
}

function editProductTagInModal(tagId) {
  const allTags = getProductTags();
  const tag = allTags.find(t => t.id === tagId);
  if (!tag) return;

  document.getElementById('tag-edit-id').value = tag.id;
  document.getElementById('tag-name-input').value = tag.nombre || '';
  document.getElementById('tag-desc-input').value = tag.desc || '';
  document.getElementById('tag-selected-color').value = tag.color || '#2563eb';
  document.getElementById('tag-form-title').textContent = ' Editar Etiqueta';
  document.getElementById('btn-cancel-tag-edit').style.display = 'inline-block';
  selectTagColor(tag.color || '#2563eb');
}

async function saveProductTagFromModal() {
  const name = document.getElementById('tag-name-input').value.trim();
  const desc = document.getElementById('tag-desc-input').value.trim();
  const color = document.getElementById('tag-selected-color').value;
  const editId = document.getElementById('tag-edit-id').value;

  if (!name) return alert('Por favor, indica un nombre para la etiqueta.');

  let allTags = getProductTags();

  if (editId) {
    // Editar
    const index = allTags.findIndex(t => t.id === editId);
    if (index !== -1) {
      allTags[index] = { ...allTags[index], nombre: name, desc: desc, color: color };
    }
  } else {
    // Crear nueva
    const newTag = {
      id: 'tag_' + Date.now() + Math.random().toString(36).substr(2, 4),
      nombre: name,
      desc: desc,
      color: color
    };
    allTags.push(newTag);
  }

  await saveProductTags(allTags);
  renderProductTagsModalContent();
}

async function deleteProductTagInModal(tagId) {
  if (confirm('¿Estás seguro de eliminar esta etiqueta? Los productos mantendrán su información, pero se les desvinculará esta etiqueta.')) {
    let allTags = getProductTags();
    allTags = allTags.filter(t => t.id !== tagId);
    await saveProductTags(allTags);

    // Limpiar etiqueta de los productos
    const allProds = await getAllProductosFromDB();
    for (const p of allProds) {
      if (p.tags && p.tags.includes(tagId)) {
        p.tags = p.tags.filter(t => t !== tagId);
        await saveProductoToDB(p);
      }
    }

    renderProductTagsModalContent();
  }
}

// --- CONEXIÓN: MODAL SELECTOR DE PRODUCTOS EN PARTIDAS / SUBPARTIDAS ---
let productPickerContext = null; // { mode: 'partida' | 'subpartida', parentIndex?: number }
let productPickerTagFilter = 'all';

function openProductPickerModal(mode = 'partida', parentIndex = null) {
  productPickerContext = { mode, parentIndex };
  productPickerTagFilter = 'all';

  let modal = document.getElementById('modal-product-picker');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-product-picker';
    modal.className = 'modal-container';
    modal.style.position = 'fixed';
    modal.style.inset = '0';
    modal.style.background = 'rgba(0,0,0,0.75)';
    modal.style.backdropFilter = 'blur(5px)';
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '3500';
    document.body.appendChild(modal);
  }

  renderProductPickerModalContent();
  modal.style.display = 'flex';
}

function closeProductPickerModal() {
  const modal = document.getElementById('modal-product-picker');
  if (modal) modal.style.display = 'none';
  productPickerContext = null;
}

async function renderProductPickerModalContent() {
  const modal = document.getElementById('modal-product-picker');
  if (!modal) return;

  const searchInput = document.getElementById('picker-search-input');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

  const allProds = (await getAllProductosFromDB()) || [];
  const activeProds = allProds.filter(p => p.activo !== false);
  const allTags = getProductTags();
  const tagsMap = new Map();
  allTags.forEach(t => tagsMap.set(t.id, t));

  // Filtrado
  const filtered = activeProds.filter(p => {
    const matchText = !query || 
      (p.desc && p.desc.toLowerCase().includes(query)) || 
      (p.ref && p.ref.toLowerCase().includes(query)) ||
      (p.notas && p.notas.toLowerCase().includes(query));

    if (!matchText) return false;

    if (productPickerTagFilter === 'all') return true;
    if (productPickerTagFilter === 'sin_etiqueta') {
      return !p.tags || p.tags.length === 0;
    }
    return p.tags && p.tags.includes(productPickerTagFilter);
  });

  const isSub = productPickerContext && productPickerContext.mode === 'subpartida';

  modal.innerHTML = `
    <div class="card disclaimer-modal-content ag-card" style="width:92%; max-width:680px; max-height:85vh; display:flex; flex-direction:column;">
      
      <!-- Cabecera -->
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h3 style="font-size:16px; font-weight:800; color:var(--primary); margin:0; display:flex; align-items:center; gap:8px;">
          <span></span> <span>${isSub ? 'Añadir Sub-partida desde Catálogo' : 'Añadir Partida desde Catálogo de Productos'}</span>
        </h3>
        <button onclick="closeProductPickerModal()" style="background:transparent; border:none; font-size:18px; color:var(--text-dim); cursor:pointer;"></button>
      </div>

      <!-- Buscador -->
      <div style="margin-bottom:10px;">
        <input type="text" id="picker-search-input" placeholder=" Buscar por nombre, referencia o código..." value="${esc(query)}" oninput="renderProductPickerModalContent()" style="width:100%; padding:10px 14px; border-radius:10px; border:1px solid var(--border-color); background:var(--bg-input); color:var(--text-main); font-size:13px; outline:none;" />
      </div>

      <!-- Chips de Etiquetas -->
      <div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:8px; margin-bottom:10px; align-items:center;">
        <button onclick="productPickerTagFilter='all'; renderProductPickerModalContent();" style="white-space:nowrap; padding:4px 10px; border-radius:16px; font-size:11px; font-weight:600; cursor:pointer; border:1px solid ${productPickerTagFilter === 'all' ? 'var(--primary)' : 'var(--border-color)'}; background:${productPickerTagFilter === 'all' ? 'rgba(212, 175, 55, 0.15)' : 'transparent'}; color:${productPickerTagFilter === 'all' ? 'var(--primary)' : 'var(--text-dim)'};">
          Todos (${activeProds.length})
        </button>
        ${allTags.map(t => {
          const isAct = productPickerTagFilter === t.id;
          const count = activeProds.filter(p => p.tags && p.tags.includes(t.id)).length;
          return `
            <button onclick="productPickerTagFilter='${t.id}'; renderProductPickerModalContent();" style="white-space:nowrap; padding:4px 10px; border-radius:16px; font-size:11px; font-weight:600; cursor:pointer; border:1px solid ${isAct ? (t.color || 'var(--primary)') : 'var(--border-color)'}; background:${isAct ? (t.color ? t.color + '25' : 'rgba(212, 175, 55, 0.15)') : 'transparent'}; color:${isAct ? (t.color || 'var(--primary)') : 'var(--text-main)'}; display:flex; align-items:center; gap:5px;">
              <span style="width:6px; height:6px; border-radius:50%; background:${t.color || '#888'};"></span>
              <span>${esc(t.nombre)}</span> (${count})
            </button>
          `;
        }).join('')}
      </div>

      <!-- Lista de Productos -->
      <div style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px; padding-right:4px; margin-bottom:12px;">
        ${filtered.length === 0 ? `
          <div style="text-align:center; padding:40px 20px; color:var(--text-dim); font-size:13px;">
            No se encontraron productos coincidentes.
          </div>
        ` : filtered.map(p => {
          const precio = parseFloat(p.precio) || 0;
          const isServ = p.tipo === 'servicio';
          const unidad = (p.unidad || (isServ ? 'h' : 'uds')).trim();

          const tagsHtml = (p.tags || []).map(tagId => {
            const t = tagsMap.get(tagId);
            const name = t ? t.nombre : tagId;
            const color = t ? t.color : '#888';
            return `<span style="font-size:9px; font-weight:600; padding:1px 5px; border-radius:3px; background:${color}20; color:${color}; border:1px solid ${color}40;">${esc(name)}</span>`;
          }).join(' ');

          return `
            <div onclick="selectProductForPicker(${p.id})" style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; background:var(--bg-input); border-radius:10px; border:1px solid var(--border-color); cursor:pointer; transition:border-color 0.15s, transform 0.1s;" onmouseenter="this.style.borderColor='var(--primary)'" onmouseleave="this.style.borderColor='var(--border-color)'">
              <div style="flex:1; padding-right:12px;">
                <div style="display:flex; align-items:center; gap:6px; margin-bottom:3px;">
                  <span style="font-size:9px; font-weight:800; text-transform:uppercase; padding:1px 5px; border-radius:3px; background:${isServ ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)'}; color:${isServ ? '#60a5fa' : '#34d399'};">
                    ${isServ ? '🛠️ Serv' : '📦 Prod'}
                  </span>
                  ${p.ref ? `<span style="font-family:monospace; font-size:11px; color:var(--text-dim);">${esc(p.ref)}</span>` : ''}
                  ${tagsHtml}
                </div>
                <div style="font-weight:700; font-size:13px; color:var(--text-main);">${esc(p.desc)}</div>
                ${p.notas ? `<div style="font-size:11px; color:var(--text-dim); margin-top:2px;">${esc(p.notas)}</div>` : ''}
              </div>
              <div style="text-align:right; min-width:110px;">
                <div style="font-size:14px; font-weight:900; color:var(--primary); white-space:nowrap;">${precio.toFixed(2)} € <span style="font-size:11px; font-weight:700; color:var(--text-dim);">/ ${esc(unidad)}</span></div>
                <div style="font-size:10px; color:var(--text-dim);">${p.iva}% IVA</div>
                <button class="btn-pres" style="margin:4px 0 0 0; padding:4px 10px; font-size:11px; width:auto; border-radius:6px;">+ Añadir</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Pie -->
      <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-color); padding-top:12px;">
        <span style="font-size:11px; color:var(--text-dim);">${filtered.length} productos disponibles</span>
        <button onclick="closeProductPickerModal()" class="h-btn" style="padding:8px 16px; background:#555; color:#fff; border:none; border-radius:8px; cursor:pointer;">Cancelar</button>
      </div>

    </div>
  `;

  // Mantener foco en el buscador
  setTimeout(() => {
    const input = document.getElementById('picker-search-input');
    if (input && document.activeElement !== input && query === '') {
      input.focus();
    }
  }, 50);
}

async function selectProductForPicker(prodId) {
  const prod = await getProductoByIdFromDB(Number(prodId));
  if (!prod) return;

  const prof = getProfile();
  const defaultIva = prod.iva !== undefined ? prod.iva : (prof.ivaRateA !== undefined ? prof.ivaRateA : 21);
  const unidad = prod.unidad || (prod.tipo === 'servicio' ? 'h' : 'uds');

  if (productPickerContext && productPickerContext.mode === 'subpartida') {
    const parentIdx = productPickerContext.parentIndex;
    if (parentIdx !== null && parentIdx !== undefined && partidas[parentIdx]) {
      if (!partidas[parentIdx].subpartidas) partidas[parentIdx].subpartidas = [];
      partidas[parentIdx].subpartidas.push({
        desc: prod.desc,
        cant: 1,
        unidad: unidad,
        precio: prod.precio,
        dto: '',
        dtoType: '%',
        iva: defaultIva
      });
    }
  } else {
    // Modo Partida Normal
    partidas.push({
      desc: prod.desc,
      cant: 1,
      unidad: unidad,
      precio: prod.precio,
      dto: '',
      dtoType: '%',
      iva: defaultIva
    });
  }

  closeProductPickerModal();
  renderPartidas();
  updateTotals();
  queueDraftSave();
}

// --- EXPORTACIÓN E IMPORTACIÓN CSV DE PRODUCTOS ---
async function exportProductsCSV() {
  const productos = await getAllProductosFromDB();
  if (!productos || productos.length === 0) {
    return alert('No hay productos en el catálogo para exportar.');
  }

  const allTags = getProductTags();
  const tagsMap = new Map();
  allTags.forEach(t => tagsMap.set(t.id, t.nombre));

  let csvContent = 'Referencia;Descripcion;Tipo;Unidad;Precio;Coste;IVA;Etiquetas;Activo;Notas\n';

  productos.forEach(p => {
    const tagsNames = (p.tags || []).map(tId => tagsMap.get(tId) || tId).join(',');
    const row = [
      `"${(p.ref || '').replace(/"/g, '""')}"`,
      `"${(p.desc || '').replace(/"/g, '""')}"`,
      `"${p.tipo || 'servicio'}"`,
      `"${p.unidad || (p.tipo === 'servicio' ? 'h' : 'uds')}"`,
      p.precio !== undefined ? p.precio : 0,
      p.coste !== undefined && p.coste !== null ? p.coste : '',
      p.iva !== undefined ? p.iva : 21,
      `"${tagsNames.replace(/"/g, '""')}"`,
      p.activo !== false ? 'SI' : 'NO',
      `"${(p.notas || '').replace(/"/g, '""')}"`
    ];
    csvContent += row.join(';') + '\n';
  });

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `AUTOGEST_Productos_${new Date().toISOString().substring(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function importProductsCSV(input) {
  const file = input.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const text = e.target.result;
      const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
      if (lines.length <= 1) return alert('El archivo CSV está vacío.');

      let importedCount = 0;
      let allTags = getProductTags();
      const tagNameMap = new Map();
      allTags.forEach(t => tagNameMap.set(t.nombre.toLowerCase(), t.id));

      for (let i = 1; i < lines.length; i++) {
        const row = lines[i];
        const cols = row.split(';').map(c => c.replace(/^"|"$/g, '').trim());
        if (cols.length >= 2 && cols[1]) {
          let ref = cols[0] || '';
          let desc = cols[1];
          let tipo = (cols[2] || 'servicio').toLowerCase();
          let unidad = tipo === 'servicio' ? 'h' : 'uds';
          let precio = 0;
          let coste = null;
          let iva = 21;
          let tagsRaw = [];
          let activo = true;
          let notas = '';

          // Compatibilidad: si tiene 10 columnas (con Unidad) o 9 (legacy sin unidad)
          if (cols.length >= 10) {
            unidad = cols[3] || unidad;
            precio = parseFloat(cols[4]) || 0;
            coste = cols[5] !== '' && !isNaN(parseFloat(cols[5])) ? parseFloat(cols[5]) : null;
            iva = parseInt(cols[6]) || 21;
            tagsRaw = cols[7] ? cols[7].split(',') : [];
            activo = cols[8] ? (cols[8].toUpperCase() !== 'NO') : true;
            notas = cols[9] || '';
          } else {
            precio = parseFloat(cols[3]) || 0;
            coste = cols[4] !== '' && !isNaN(parseFloat(cols[4])) ? parseFloat(cols[4]) : null;
            iva = parseInt(cols[5]) || 21;
            tagsRaw = cols[6] ? cols[6].split(',') : [];
            activo = cols[7] ? (cols[7].toUpperCase() !== 'NO') : true;
            notas = cols[8] || '';
          }

          // Resolver o crear tags
          const tags = [];
          for (const rawName of tagsRaw) {
            const cleanName = rawName.trim();
            if (!cleanName) continue;
            let tagId = tagNameMap.get(cleanName.toLowerCase());
            if (!tagId) {
              tagId = 'tag_' + Date.now() + Math.random().toString(36).substr(2, 4);
              const newTag = {
                id: tagId,
                nombre: cleanName,
                desc: '',
                color: PRODUCT_TAG_COLORS[allTags.length % PRODUCT_TAG_COLORS.length]
              };
              allTags.push(newTag);
              tagNameMap.set(cleanName.toLowerCase(), tagId);
            }
            tags.push(tagId);
          }

          const prod = { ref, desc, tipo, unidad, precio, coste, iva, tags, activo, notas };
          await saveProductoToDB(prod);
          importedCount++;
        }
      }

      await saveProductTags(allTags);
      alert(` Se han importado ${importedCount} productos con éxito.`);
      input.value = '';
      renderProductos();
    } catch (err) {
      console.error('Error importando productos CSV:', err);
      alert('Hubo un error al procesar el archivo CSV. Revisa el formato.');
    }
  };
  reader.readAsText(file);
}
