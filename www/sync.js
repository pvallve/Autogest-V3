// --- CRYPTO UTILS FOR BACKUPS ---
async function bufferToBase64(buffer) {
  return new Promise((resolve) => {
    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result.split(',')[1]);
    };
    reader.readAsDataURL(blob);
  });
}

async function base64ToBuffer(b64) {
  const binaryString = atob(b64.trim().replace(/\s/g, ''));
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function generateKeyFromPin(pin, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw", enc.encode(pin), { name: "PBKDF2" }, false, ["deriveBits", "deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt, iterations: 600000, hash: "SHA-256" },
    keyMaterial, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
  );
}

async function encryptData(text, pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await generateKeyFromPin(pin, salt);
  const enc = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv }, key, enc.encode(text)
  );
  
  const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(encrypted), salt.length + iv.length);
  
  return await bufferToBase64(combined);
}

async function decryptData(b64, pin) {
  const combined = await base64ToBuffer(b64);
  
  const salt = combined.slice(0, 16);
  const iv = combined.slice(16, 28);
  const data = combined.slice(28);
  
  const key = await generateKeyFromPin(pin, salt);
  
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv }, key, data
  );
  const dec = new TextDecoder();
  return dec.decode(decrypted);
}

async function exportBackup() {
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const docs = await getAllFromDB();
  const gastos = await getAllGastosFromDB();
  const recurrentes = await getAllRecurrentesFromDB();
  let productos = [];
  try { productos = await getAllProductosFromDB(); } catch(e){}
  let activos = [];
  try { activos = await getAllActivosFromDB(); } catch(e){}
  let clientes = [];
  try { clientes = await getAllClientesFromDB(); } catch(e){}
  let proveedores = [];
  try { proveedores = await getAllProveedoresFromDB(); } catch(e){}
  let contratos = [];
  try { contratos = await getAllContratosFromDB(); } catch(e){}
  
  const fiscalState = typeof collectProfileFiscalStorage === 'function' ? collectProfileFiscalStorage(activeId) : null;
  const deletedTombstones = typeof getDeletedTombstones === 'function' ? getDeletedTombstones(activeId) : [];

  const backupData = {
    version: '2.0',
    profileId: activeId,
    timestamp: new Date().toISOString(),
    docs: docs,
    gastos: gastos,
    recurrentes: recurrentes,
    productos: productos,
    activos: activos,
    clientes: clientes,
    proveedores: proveedores,
    contratos: contratos,
    profile: prof,
    fiscalState: fiscalState,
    deletedTombstones: deletedTombstones
  };
  
  let json = JSON.stringify(backupData, null, 2);
  const pin = (typeof getAppActivePin === 'function') ? getAppActivePin() : (sessionStorage.getItem('autogest_session_pin') || localStorage.getItem('autogest_pin'));
  
  let zip;
  try {
    const MyJSZip = window.JSZip || (typeof JSZip !== 'undefined' ? JSZip : null);
    if (!MyJSZip) throw new Error("JSZip no disponible");
    zip = new MyJSZip();
  } catch(e) {
    console.error("JSZip no está definido", e);
    alert("Error: Librería JSZip no cargada.");
    return;
  }
  
  let encryptedText = null;
  if (pin) {
    try {
      encryptedText = await encryptData(json, pin);
      zip.file("datos_encriptados.txt", encryptedText);
    } catch(e) {
      console.error('Error encrypting manual backup:', e);
      alert('Error encriptando el backup');
      return;
    }
  } else {
    zip.file("datos.json", json);
  }
  
  const leeme = `=== COPIA DE SEGURIDAD AUTOGEST ===\n\nEste archivo .zip contiene una copia de seguridad completa de tus datos de facturación, contabilidad y configuración.\n\nESTRUCTURA DEL BACKUP:\n1. ${pin ? "datos_encriptados.txt" : "datos.json"}: Contiene la base de datos de tu perfil en formato JSON ${pin ? "cifrado con AES-GCM usando tu PIN" : "en texto plano"}.\n2. visor.html: Mini-aplicación autónoma completa para consultar offline Facturas, Gastos, Catálogo de Productos, Bienes de Inversión (Activos), Contratos y Agenda CRM.\n3. LEEME.txt: Este archivo de instrucciones.\n\n¿CÓMO VER MIS DATOS OFFLINE?\nPuedes extraer la carpeta y hacer doble clic en el archivo 'visor.html' para abrirlo en cualquier navegador web. Te permitirá visualizar, buscar y exportar todas tus colecciones (Facturas, Gastos, Productos, Activos, Contratos y Agenda CRM) sin necesidad de acceder a AUTOGEST ni disponer de conexión a internet.\n\n¿CÓMO RESTAURAR LA COPIA?\nVe a AUTOGEST > Hub Fiscal / Exportaciones e Informes > Importar Archivo, y selecciona este archivo .zip completo.`;

  zip.file("LEEME.txt", leeme);
  
  const escSafe = (v) => (typeof escHtmlStrict === 'function') ? escHtmlStrict(v) : String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const rawPayloadStr = pin ? encryptedText : json;
  const safePayloadScriptJson = JSON.stringify(rawPayloadStr || '').replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  try {
    if (typeof fetch === 'function') {
      const xlsxResp = await fetch('./xlsx.mini.min.js');
      if (xlsxResp && xlsxResp.ok) {
        const xlsxCode = await xlsxResp.text();
        if (xlsxCode && xlsxCode.length > 1000) zip.file('xlsx.mini.min.js', xlsxCode);
      }
    }
  } catch (e) {}

  const visorHtml = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Visor de Backup AUTOGEST</title>
  <script src="xlsx.mini.min.js"></script>
  <style>
    :root {
      --primary: #367aa1;
      --primary-hover: #2c6384;
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --border: #e2e8f0;
      --text: #1e293b;
      --text-dim: #64748b;
      --success: #16a34a;
      --success-bg: rgba(22, 163, 74, 0.1);
      --info: #0284c7;
      --info-bg: rgba(2, 132, 199, 0.1);
      --warning: #d97706;
      --warning-bg: rgba(217, 119, 6, 0.1);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 20px; max-width: 1100px; margin: auto; background: var(--bg); color: var(--text); line-height: 1.5; }
    .header-card { background: var(--card-bg); padding: 24px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); margin-bottom: 20px; border: 1px solid var(--border); }
    h1 { color: var(--primary); font-size: 24px; margin-bottom: 6px; display: flex; align-items: center; gap: 8px; }
    .meta-info { font-size: 13.5px; color: var(--text-dim); margin-top: 4px; }
    .badge-info { font-size: 13px; color: #1e40af; margin-top: 14px; background: #eff6ff; padding: 10px 14px; border-radius: 8px; border-left: 4px solid var(--primary); }
    
    /* Tabs Navigation */
    .tabs-nav { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; border-bottom: 2px solid var(--border); padding-bottom: 8px; }
    .tab-btn { background: transparent; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-size: 13.5px; font-weight: 700; color: var(--text-dim); transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 6px; }
    .tab-btn:hover { background: rgba(54, 122, 161, 0.08); color: var(--primary); }
    .tab-btn.active { background: var(--primary); color: #ffffff; box-shadow: 0 2px 6px rgba(54, 122, 161, 0.3); }
    .tab-count { font-size: 11.5px; padding: 2px 6px; border-radius: 10px; background: rgba(0,0,0,0.08); }
    .tab-btn.active .tab-count { background: rgba(255,255,255,0.25); color: #ffffff; }

    /* Search bar */
    .search-card { background: var(--card-bg); padding: 12px 16px; border-radius: 10px; border: 1px solid var(--border); margin-bottom: 16px; display: flex; align-items: center; gap: 10px; }
    .search-input { width: 100%; border: none; outline: none; font-size: 14px; background: transparent; color: var(--text); }
    
    /* Tables & Panes */
    .tab-pane { display: none; }
    .tab-pane.active { display: block; }
    .table-card { background: var(--card-bg); padding: 20px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); border: 1px solid var(--border); margin-bottom: 20px; }
    .table-card h2 { font-size: 17px; margin-bottom: 14px; color: var(--text); display: flex; align-items: center; justify-content: space-between; }
    .table-container { overflow-x: auto; width: 100%; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; text-align: left; }
    th { background: #f1f5f9; padding: 10px 12px; font-weight: 700; color: var(--text-dim); border-bottom: 2px solid var(--border); font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
    td { padding: 10px 12px; border-bottom: 1px solid var(--border); vertical-align: middle; }
    tr:hover td { background-color: #f8fafc; }
    .empty-row td { text-align: center; color: var(--text-dim); padding: 24px; font-style: italic; }
    
    /* Badges */
    .tag { display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .tag-sellada { background: var(--success-bg); color: var(--success); border: 1px solid rgba(22,163,74,0.3); }
    .tag-borrador { background: var(--warning-bg); color: var(--warning); border: 1px solid rgba(217,119,6,0.3); }
    .tag-cliente { background: var(--info-bg); color: var(--info); }
    .tag-proveedor { background: rgba(168, 85, 247, 0.1); color: #7e22ce; }
    
    /* Action Buttons */
    .actions-bar { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border); }
    .btn { background: var(--primary); color: white; border: none; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 13px; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
    .btn:hover { background: var(--primary-hover); }
    .btn-secondary { background: #e2e8f0; color: #334155; }
    .btn-secondary:hover { background: #cbd5e1; }
    
    /* Pin Section */
    #pin-section { text-align: center; margin-top: 60px; padding: 40px 20px; }
    #pin-input { font-size: 20px; padding: 10px 16px; width: 180px; text-align: center; border: 2px solid var(--border); border-radius: 8px; outline: none; margin: 12px 0; }
    #pin-input:focus { border-color: var(--primary); }
    #error-msg { color: #dc2626; font-size: 13px; font-weight: 600; margin-top: 8px; display: none; }
  </style>
</head>
<body>
  <div class="header-card">
    <h1>AUTOGEST · Visor Offline Completo</h1>
    <p class="meta-info">Empresa: <strong>${escSafe(prof.emisorName || 'Desconocida')}</strong> | NIF: <strong>${escSafe(prof.emisorNif || '—')}</strong> | Fecha de copia: <strong>${escSafe(new Date().toLocaleString())}</strong></p>
    <p class="badge-info">ℹ️ <strong>Copia de Seguridad Integral [W-13]:</strong> Consulta offline de Facturas y Documentos, Gastos, Catálogo de Productos, Bienes de Inversión (Activos), Contratos y Agenda CRM (Clientes/Proveedores).</p>
  </div>

  ${pin ? `
  <div class="header-card" id="pin-section">
    <h2>🔒 Backup Encriptado</h2>
    <p style="color:var(--text-dim); margin-top:6px;">Introduce tu PIN para descifrar y visualizar tus datos:</p>
    <div>
      <input type="password" id="pin-input" placeholder="****" maxlength="20" onkeyup="if(event.key==='Enter')descifrar()">
    </div>
    <button class="btn" onclick="descifrar()">Desbloquear Datos</button>
    <p id="error-msg">PIN incorrecto o error al descifrar el archivo.</p>
  </div>
  ` : ''}

  <div id="data-section" style="${pin ? 'display:none;' : ''}">
    <!-- Buscador Offline en Vivo -->
    <div class="search-card">
      <span style="font-size:16px;">🔍</span>
      <input type="text" id="visor-search" class="search-input" placeholder="Buscar por número, nombre, cliente, proveedor, concepto o NIF..." oninput="filterVisorTable()">
    </div>

    <!-- Pestañas de Navegación -->
    <div class="tabs-nav">
      <button class="tab-btn active" id="tab-btn-docs" onclick="switchVisorTab('docs')">📄 Facturas & Documentos <span class="tab-count" id="count-docs">0</span></button>
      <button class="tab-btn" id="tab-btn-gastos" onclick="switchVisorTab('gastos')">💸 Gastos <span class="tab-count" id="count-gastos">0</span></button>
      <button class="tab-btn" id="tab-btn-productos" onclick="switchVisorTab('productos')">📦 Productos <span class="tab-count" id="count-productos">0</span></button>
      <button class="tab-btn" id="tab-btn-activos" onclick="switchVisorTab('activos')">🏢 Bienes / Activos <span class="tab-count" id="count-activos">0</span></button>
      <button class="tab-btn" id="tab-btn-contratos" onclick="switchVisorTab('contratos')">📑 Contratos <span class="tab-count" id="count-contratos">0</span></button>
      <button class="tab-btn" id="tab-btn-crm" onclick="switchVisorTab('crm')">👥 Agenda CRM <span class="tab-count" id="count-crm">0</span></button>
      <button class="tab-btn" id="tab-btn-fiscal" onclick="switchVisorTab('fiscal')">🏛️ Fiscal & Patrimonio <span class="tab-count" id="count-fiscal">0</span></button>
    </div>

    <!-- PANE 1: FACTURAS & DOCUMENTOS -->
    <div class="tab-pane active" id="pane-docs">
      <div class="table-card">
        <h2><span>Facturas, Presupuestos y Albaranes</span> <span id="summary-docs-total" style="font-size:13px; font-weight:normal; color:var(--text-dim);"></span></h2>
        <div class="table-container">
          <table id="facturas-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Número</th>
                <th>Tipo</th>
                <th>Cliente</th>
                <th style="text-align:right;">Base Imponible</th>
                <th style="text-align:right;">Total</th>
                <th style="text-align:center;">Sello / Estado</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- PANE 2: GASTOS -->
    <div class="tab-pane" id="pane-gastos">
      <div class="table-card">
        <h2><span>Gastos y Facturas Recibidas</span> <span id="summary-gastos-total" style="font-size:13px; font-weight:normal; color:var(--text-dim);"></span></h2>
        <div class="table-container">
          <table id="gastos-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Proveedor / Acreedor</th>
                <th>Concepto</th>
                <th>Categoría</th>
                <th style="text-align:right;">Total</th>
                <th style="text-align:center;">Deducibilidad</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- PANE 3: PRODUCTOS -->
    <div class="tab-pane" id="pane-productos">
      <div class="table-card">
        <h2><span>Catálogo de Productos y Servicios</span></h2>
        <div class="table-container">
          <table id="productos-table">
            <thead>
              <tr>
                <th>Ref / Código</th>
                <th>Nombre / Descripción</th>
                <th>Tipo</th>
                <th style="text-align:right;">Precio</th>
                <th style="text-align:center;">IVA / IGIC</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- PANE 4: BIENES DE INVERSIÓN (ACTIVOS) -->
    <div class="tab-pane" id="pane-activos">
      <div class="table-card">
        <h2><span>Bienes de Inversión y Amortizaciones</span></h2>
        <div class="table-container">
          <table id="activos-table">
            <thead>
              <tr>
                <th>Descripción / Bien</th>
                <th>Categoría</th>
                <th>Fecha Adquisición</th>
                <th style="text-align:right;">Valor Compra</th>
                <th style="text-align:center;">Amortización Anual</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- PANE 5: CONTRATOS -->
    <div class="tab-pane" id="pane-contratos">
      <div class="table-card">
        <h2><span>Registro Oficial de Contratos</span></h2>
        <div class="table-container">
          <table id="contratos-table">
            <thead>
              <tr>
                <th>Título / Objeto</th>
                <th>Contraparte / Cliente</th>
                <th>Modalidad</th>
                <th>Fecha Inicio / Fin</th>
                <th style="text-align:center;">Estado</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- PANE 6: AGENDA CRM (CLIENTES Y PROVEEDORES) -->
    <div class="tab-pane" id="pane-crm">
      <div class="table-card">
        <h2><span>Agenda de Contactos (Clientes y Proveedores)</span></h2>
        <div class="table-container">
          <table id="crm-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Nombre / Razón Social</th>
                <th>NIF / CIF</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Población / Dirección</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- PANE 7: FISCAL & PATRIMONIO (SOLO LECTURA) -->
    <div class="tab-pane" id="pane-fiscal">
      <div class="table-card">
        <h2><span>Estado Fiscal, Patrimonio Exterior (M721/720), Cripto y Retenciones M123</span></h2>
        <div class="table-container">
          <table id="fiscal-table">
            <thead>
              <tr>
                <th>Bloque / Modelo</th>
                <th>Identificador / Detalle</th>
                <th>Estado / Fecha</th>
                <th style="text-align:right;">Valor / Importe</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- BOTONES DE EXPORTACIÓN DEL VISOR -->
    <div class="actions-bar">
      <button class="btn" onclick="exportPlainJson()">💾 Descargar JSON Completo</button>
      <button class="btn btn-secondary" onclick="exportCSV()">📊 Descargar CSV (6 Colecciones)</button>
      <button class="btn btn-secondary" onclick="exportXLSX()">📑 Descargar Excel (.xlsx Multi-hoja)</button>
    </div>
  </div>

  <script type="application/json" id="autogest-backup-payload">${safePayloadScriptJson}</script>
  <script>
    const isEncrypted = ${!!pin};
    const payload = JSON.parse(document.getElementById('autogest-backup-payload').textContent || '""');
    
    let dbData = null;
    let activeTabId = 'docs';

    function switchVisorTab(tabId) {
      activeTabId = tabId;
      document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      const activeBtn = document.getElementById('tab-btn-' + tabId);
      const activePane = document.getElementById('pane-' + tabId);
      if (activeBtn) activeBtn.classList.add('active');
      if (activePane) activePane.classList.add('active');
      filterVisorTable();
    }

    function filterVisorTable() {
      const query = (document.getElementById('visor-search').value || '').trim().toLowerCase();
      const currentPane = document.getElementById('pane-' + activeTabId);
      if (!currentPane) return;
      const rows = currentPane.querySelectorAll('tbody tr:not(.empty-row)');
      rows.forEach(r => {
        const text = r.textContent.toLowerCase();
        r.style.display = (!query || text.includes(query)) ? '' : 'none';
      });
    }

    function esc(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function safeCell(val) {
      if (val === null || val === undefined) return '';
      if (typeof val === 'number') return Number.isFinite(val) ? String(val) : '0';
      const s = String(val).replace(/\\u0000/g, '');
      if (!s) return '';
      const isPureNeg = /^\\s*-\\d+(?:[.,]\\d+)?\\s*$/.test(s);
      if (!isPureNeg && (/^[=+\\-@\\t\\r]/.test(s) || /^[\\s\\u0001-\\u001F]+[=+\\-@]/.test(s))) {
        return "'" + s;
      }
      return s;
    }
    function csvField(val) {
      return '"' + safeCell(val).replace(/"/g, '""') + '"';
    }
    function xlsxVal(val) {
      return (typeof val === 'number') ? (Number.isFinite(val) ? val : 0) : safeCell(val);
    }

    function fmtEur(val) {
      const num = Number(val) || 0;
      return num.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    }

    if (!isEncrypted) {
      try {
        dbData = JSON.parse(payload);
        renderData(dbData);
      } catch(e) {
        console.error("Error parsing JSON", e);
      }
    }

    async function base64ToBuffer(b64) {
      const binaryString = atob(b64.trim().replace(/\\s/g, ''));
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return bytes;
    }

    async function generateKeyFromPin(pin, salt) {
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey(
        "raw", enc.encode(pin), { name: "PBKDF2" }, false, ["deriveBits", "deriveKey"]
      );
      return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: salt, iterations: 600000, hash: "SHA-256" },
        keyMaterial, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
      );
    }

    async function decryptData(b64, pin) {
      const combined = await base64ToBuffer(b64);
      const salt = combined.slice(0, 16);
      const iv = combined.slice(16, 28);
      const data = combined.slice(28);
      const key = await generateKeyFromPin(pin, salt);
      const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: iv }, key, data
      );
      const dec = new TextDecoder();
      return dec.decode(decrypted);
    }

    async function descifrar() {
      const pinStr = document.getElementById('pin-input').value;
      if (!pinStr) return;
      try {
        const jsonStr = await decryptData(payload, pinStr);
        dbData = JSON.parse(jsonStr);
        document.getElementById('pin-section').style.display = 'none';
        document.getElementById('data-section').style.display = 'block';
        renderData(dbData);
      } catch(e) {
        document.getElementById('error-msg').style.display = 'block';
      }
    }

    function renderData(data) {
      if (!data) return;

      // 1. Facturas & Documentos
      const docs = data.docs || data.documentos || [];
      document.getElementById('count-docs').textContent = docs.length;
      const tbodyDocs = document.querySelector('#facturas-table tbody');
      let totalFacturado = 0;
      if (docs.length > 0) {
        let html = '';
        docs.forEach(d => {
          const tot = Number(d.total) || 0;
          if (d.type === 'factura' || d.tipo === 'factura' || !d.type) totalFacturado += tot;
          const isSellada = !!(d.sifHash || d.hash || d.qr);
          const selloBadge = isSellada 
            ? \`<span class="tag tag-sellada" title="\${esc(d.sifHash || d.hash || '')}">🛡️ Sellada</span>\`
            : \`<span class="tag tag-borrador">\${esc(d.type || 'Doc')}</span>\`;
          html += \`<tr>
            <td>\${esc(d.fecha || d.fechaEmision || '')}</td>
            <td><strong>\${esc(d.num || d.numero || 'S/N')}</strong></td>
            <td>\${esc(d.type || d.tipo || 'Factura')}</td>
            <td>\${esc(d.cliente || d.clienteName || '—')}</td>
            <td style="text-align:right;">\${fmtEur(d.bruto || d.base || (tot / 1.21))}</td>
            <td style="text-align:right; font-weight:700;">\${fmtEur(tot)}</td>
            <td style="text-align:center;">\${selloBadge}</td>
          </tr>\`;
        });
        tbodyDocs.innerHTML = html;
        document.getElementById('summary-docs-total').textContent = 'Facturación total: ' + fmtEur(totalFacturado);
      } else {
        tbodyDocs.innerHTML = '<tr class="empty-row"><td colspan="7">No hay facturas ni documentos registrados.</td></tr>';
      }

      // 2. Gastos
      const gastos = data.gastos || [];
      document.getElementById('count-gastos').textContent = gastos.length;
      const tbodyGastos = document.querySelector('#gastos-table tbody');
      let totalGastado = 0;
      if (gastos.length > 0) {
        let html = '';
        gastos.forEach(g => {
          const tot = Number(g.total) || 0;
          totalGastado += tot;
          const isDed = g.deducible !== false && g.deducible !== 0;
          html += \`<tr>
            <td>\${esc(g.fecha || '')}</td>
            <td><strong>\${esc(g.proveedor || '—')}</strong></td>
            <td>\${esc(g.concepto || g.descripcion || 'Gasto operativo')}</td>
            <td>\${esc(g.categoria || 'General')}</td>
            <td style="text-align:right; font-weight:700;">\${fmtEur(tot)}</td>
            <td style="text-align:center;">\${isDed ? '<span class="tag tag-sellada">100% Deducible</span>' : '<span class="tag tag-borrador">No deducible</span>'}</td>
          </tr>\`;
        });
        tbodyGastos.innerHTML = html;
        document.getElementById('summary-gastos-total').textContent = 'Gastos totales: ' + fmtEur(totalGastado);
      } else {
        tbodyGastos.innerHTML = '<tr class="empty-row"><td colspan="6">No hay gastos registrados.</td></tr>';
      }

      // 3. Productos
      const productos = data.productos || [];
      document.getElementById('count-productos').textContent = productos.length;
      const tbodyProd = document.querySelector('#productos-table tbody');
      if (productos.length > 0) {
        let html = '';
        productos.forEach(p => {
          html += \`<tr>
            <td><code>\${esc(p.ref || p.codigo || p.id || '—')}</code></td>
            <td><strong>\${esc(p.nombre || p.descripcion || '—')}</strong></td>
            <td>\${esc(p.tipo || (p.esServicio ? 'Servicio' : 'Bien'))}</td>
            <td style="text-align:right; font-weight:700;">\${fmtEur(p.precio || p.pvp || 0)}</td>
            <td style="text-align:center;">\${esc(p.iva !== undefined ? p.iva + '%' : '21%')}</td>
          </tr>\`;
        });
        tbodyProd.innerHTML = html;
      } else {
        tbodyProd.innerHTML = '<tr class="empty-row"><td colspan="5">No hay productos ni servicios en el catálogo.</td></tr>';
      }

      // 4. Activos / Inversiones
      const activos = data.activos || [];
      document.getElementById('count-activos').textContent = activos.length;
      const tbodyActivos = document.querySelector('#activos-table tbody');
      if (activos.length > 0) {
        let html = '';
        activos.forEach(a => {
          html += \`<tr>
            <td><strong>\${esc(a.descripcion || a.nombre || 'Activo')}</strong></td>
            <td>\${esc(a.categoria || 'Inmovilizado')}</td>
            <td>\${esc(a.fechaAdquisicion || a.fecha || '—')}</td>
            <td style="text-align:right; font-weight:700;">\${fmtEur(a.valorCompra || a.valor || a.precio || 0)}</td>
            <td style="text-align:center;">\${esc(a.amortizacionAnual || a.amort_anual || a.coeficiente || 'Lineal')}</td>
          </tr>\`;
        });
        tbodyActivos.innerHTML = html;
      } else {
        tbodyActivos.innerHTML = '<tr class="empty-row"><td colspan="5">No hay bienes de inversión registrados.</td></tr>';
      }

      // 5. Contratos
      const contratos = data.contratos || [];
      document.getElementById('count-contratos').textContent = contratos.length;
      const tbodyContratos = document.querySelector('#contratos-table tbody');
      if (contratos.length > 0) {
        let html = '';
        contratos.forEach(c => {
          html += \`<tr>
            <td><strong>\${esc(c.titulo || c.nombre || c.tipo || 'Contrato')}</strong></td>
            <td>\${esc(c.cliente || c.contraparte || c.empresa || '—')}</td>
            <td>\${esc(c.tipo || c.modalidad || 'Mercantil')}</td>
            <td>\${esc(c.fechaInicio || c.fecha || '—')} \${c.fechaFin ? 'al ' + esc(c.fechaFin) : ''}</td>
            <td style="text-align:center;"><span class="tag tag-sellada">\${esc(c.estado || 'Vigente')}</span></td>
          </tr>\`;
        });
        tbodyContratos.innerHTML = html;
      } else {
        tbodyContratos.innerHTML = '<tr class="empty-row"><td colspan="5">No hay contratos registrados.</td></tr>';
      }

      // 6. Agenda CRM (Clientes + Proveedores)
      const clientes = (data.clientes || []).map(c => ({ ...c, _crmTipo: 'Cliente' }));
      const proveedores = (data.proveedores || []).map(p => ({ ...p, _crmTipo: 'Proveedor' }));
      const crmTotal = [...clientes, ...proveedores];
      document.getElementById('count-crm').textContent = crmTotal.length;
      const tbodyCrm = document.querySelector('#crm-table tbody');
      if (crmTotal.length > 0) {
        let html = '';
        crmTotal.forEach(c => {
          const isCli = c._crmTipo === 'Cliente';
          html += \`<tr>
            <td><span class="tag \${isCli ? 'tag-cliente' : 'tag-proveedor'}">\${c._crmTipo}</span></td>
            <td><strong>\${esc(c.nombre || c.razonSocial || c.cliente || c.proveedor || '—')}</strong></td>
            <td><code>\${esc(c.nif || c.cif || c.dni || '—')}</code></td>
            <td>\${esc(c.email || '—')}</td>
            <td>\${esc(c.telefono || c.tel || '—')}</td>
            <td>\${esc(c.ciudad || c.poblacion || c.direccion || '—')}</td>
          </tr>\`;
        });
        tbodyCrm.innerHTML = html;
      } else {
        tbodyCrm.innerHTML = '<tr class="empty-row"><td colspan="6">No hay contactos en la agenda CRM.</td></tr>';
      }

      // 7. Fiscal & Patrimonio (solo lectura)
      const tbodyFiscal = document.querySelector('#fiscal-table tbody');
      const fiscalRowsHtml = [];
      let fiscalCount = 0;
      const fsObj = data.fiscalState && data.fiscalState.byKey ? data.fiscalState.byKey : {};
      for (const [k, rawVal] of Object.entries(fsObj)) {
        try {
          if (k.startsWith('autogest_tax_status_') && rawVal === 'presentado') {
            fiscalCount++;
            fiscalRowsHtml.push(\`<tr><td><strong>Estado Modelo AEAT</strong></td><td><code>\${esc(k.replace(/^autogest_tax_status_(p_[^_]+_)?/, ''))}</code></td><td>Presentado</td><td style="text-align:right;">—</td></tr>\`);
          } else if (k.startsWith('autogest_m721_assets_') || k.startsWith('autogest_crypto_trades_') || k.startsWith('autogest_m123_records_')) {
            const arr = JSON.parse(rawVal);
            if (Array.isArray(arr)) {
              arr.forEach(item => {
                fiscalCount++;
                const label = k.includes('m721') ? 'M721/720' : (k.includes('crypto') ? 'Cripto FIFO' : 'M123/193');
                const desc = item.name || item.asset || item.perceptorNombre || item.custodio || item.id || '—';
                const det = item.country || item.type || item.clave || item.fecha || 'Registrado';
                const amt = Number(item.balance31Dec ?? item.totalEur ?? item.base ?? item.valor ?? 0);
                fiscalRowsHtml.push(\`<tr><td><strong>\${esc(label)}</strong></td><td>\${esc(desc)}</td><td>\${esc(det)}</td><td style="text-align:right; font-weight:700;">\${fmtEur(amt)}</td></tr>\`);
              });
            }
          }
        } catch (e) {}
      }
      document.getElementById('count-fiscal').textContent = fiscalCount;
      tbodyFiscal.innerHTML = fiscalRowsHtml.length > 0
        ? fiscalRowsHtml.join('')
        : '<tr class="empty-row"><td colspan="4">Sin datos patrimoniales o modelos adicionales guardados en esta copia.</td></tr>';
    }

    function exportPlainJson() {
      if (!dbData) return;
      const blob = new Blob([JSON.stringify(dbData, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'datos_completos_autogest.json';
      a.click();
    }

    function exportCSV() {
      if (!dbData) return;
      let csv = "=== FACTURAS Y DOCUMENTOS ===\\nTipo,Fecha,Numero,Cliente,Base,Total,Sellada\\n";
      (dbData.docs || dbData.documentos || []).forEach(d => {
        csv += [csvField(d.type || 'Factura'), csvField(d.fecha || d.fechaEmision || ''), csvField(d.num || d.numero || ''), csvField(d.cliente || ''), safeCell(Number(d.bruto || d.base || 0)), safeCell(Number(d.total || 0)), csvField(d.sifHash ? 'SI' : 'NO')].join(',') + "\\n";
      });
      csv += "\\n=== GASTOS ===\\nFecha,Proveedor,Concepto,Categoria,Total,Deducible\\n";
      (dbData.gastos || []).forEach(g => {
        csv += [csvField(g.fecha || ''), csvField(g.proveedor || ''), csvField(g.concepto || ''), csvField(g.categoria || ''), safeCell(Number(g.total || 0)), csvField(g.deducible !== false ? 'SI' : 'NO')].join(',') + "\\n";
      });
      csv += "\\n=== PRODUCTOS ===\\nRef,Nombre,Precio,IVA,Tipo\\n";
      (dbData.productos || []).forEach(p => {
        csv += [csvField(p.ref || p.codigo || ''), csvField(p.nombre || ''), safeCell(Number(p.precio || 0)), safeCell(Number(p.iva !== undefined ? p.iva : 21)), csvField(p.tipo || 'Bien')].join(',') + "\\n";
      });
      csv += "\\n=== ACTIVOS / BIENES DE INVERSION ===\\nDescripcion,Categoria,FechaAdquisicion,ValorCompra,Amortizacion\\n";
      (dbData.activos || []).forEach(a => {
        csv += [csvField(a.descripcion || a.nombre || ''), csvField(a.categoria || ''), csvField(a.fechaAdquisicion || ''), safeCell(Number(a.valorCompra || 0)), csvField(a.amortizacionAnual || '')].join(',') + "\\n";
      });
      csv += "\\n=== CONTRATOS ===\\nTitulo,Contraparte,Tipo,FechaInicio,Estado\\n";
      (dbData.contratos || []).forEach(c => {
        csv += [csvField(c.titulo || ''), csvField(c.cliente || c.contraparte || ''), csvField(c.tipo || ''), csvField(c.fechaInicio || ''), csvField(c.estado || '')].join(',') + "\\n";
      });
      csv += "\\n=== AGENDA CRM ===\\nTipo,Nombre,NIF,Email,Telefono,Poblacion\\n";
      (dbData.clientes || []).forEach(c => {
        csv += [csvField("Cliente"), csvField(c.nombre || ''), csvField(c.nif || c.cif || ''), csvField(c.email || ''), csvField(c.telefono || ''), csvField(c.ciudad || '')].join(',') + "\\n";
      });
      (dbData.proveedores || []).forEach(p => {
        csv += [csvField("Proveedor"), csvField(p.nombre || ''), csvField(p.nif || p.cif || ''), csvField(p.email || ''), csvField(p.telefono || ''), csvField(p.ciudad || '')].join(',') + "\\n";
      });

      const blob = new Blob(["\\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'backup_completo_autogest.csv';
      a.click();
    }

    function exportXLSX() {
      if (!dbData) return;
      if (typeof XLSX === 'undefined') {
        alert('Extrae todos los archivos del ZIP (incluido xlsx.mini.min.js) para generar Excel offline, o utiliza "Descargar CSV (6 Colecciones)".');
        return;
      }
      const wb = XLSX.utils.book_new();

      const docsRows = [["Tipo", "Fecha", "Número", "Cliente", "Base Imponible", "Total", "Sellada SIF"]];
      (dbData.docs || dbData.documentos || []).forEach(d => {
        docsRows.push([xlsxVal(d.type || 'Factura'), xlsxVal(d.fecha || d.fechaEmision || ''), xlsxVal(d.num || d.numero || ''), xlsxVal(d.cliente || ''), xlsxVal(Number(d.bruto || d.base) || 0), xlsxVal(Number(d.total) || 0), d.sifHash ? 'SÍ' : 'NO']);
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(docsRows), "Facturas");

      const gastosRows = [["Fecha", "Proveedor", "Concepto", "Categoría", "Total", "Deducible"]];
      (dbData.gastos || []).forEach(g => {
        gastosRows.push([xlsxVal(g.fecha || ''), xlsxVal(g.proveedor || ''), xlsxVal(g.concepto || ''), xlsxVal(g.categoria || ''), xlsxVal(Number(g.total) || 0), g.deducible !== false ? 'SÍ' : 'NO']);
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(gastosRows), "Gastos");

      const prodRows = [["Referencia / Código", "Nombre / Descripción", "Precio (€)", "IVA (%)", "Tipo"]];
      (dbData.productos || []).forEach(p => {
        prodRows.push([xlsxVal(p.ref || p.codigo || ''), xlsxVal(p.nombre || ''), xlsxVal(Number(p.precio) || 0), xlsxVal(p.iva !== undefined ? p.iva : 21), xlsxVal(p.tipo || 'Bien')]);
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(prodRows), "Productos");

      const activosRows = [["Descripción / Bien", "Categoría", "Fecha Adquisición", "Valor Compra (€)", "Amortización Anual"]];
      (dbData.activos || []).forEach(a => {
        activosRows.push([xlsxVal(a.descripcion || a.nombre || ''), xlsxVal(a.categoria || ''), xlsxVal(a.fechaAdquisicion || ''), xlsxVal(Number(a.valorCompra) || 0), xlsxVal(a.amortizacionAnual || '')]);
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(activosRows), "Activos");

      const contratosRows = [["Título", "Contraparte", "Modalidad", "Fecha Inicio", "Fecha Fin", "Estado"]];
      (dbData.contratos || []).forEach(c => {
        contratosRows.push([xlsxVal(c.titulo || ''), xlsxVal(c.cliente || c.contraparte || ''), xlsxVal(c.tipo || ''), xlsxVal(c.fechaInicio || ''), xlsxVal(c.fechaFin || ''), xlsxVal(c.estado || '')]);
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(contratosRows), "Contratos");

      const crmRows = [["Tipo", "Nombre", "NIF/CIF", "Email", "Teléfono", "Ciudad"]];
      (dbData.clientes || []).forEach(c => {
        crmRows.push(["Cliente", xlsxVal(c.nombre || ''), xlsxVal(c.nif || c.cif || ''), xlsxVal(c.email || ''), xlsxVal(c.telefono || ''), xlsxVal(c.ciudad || '')]);
      });
      (dbData.proveedores || []).forEach(p => {
        crmRows.push(["Proveedor", xlsxVal(p.nombre || ''), xlsxVal(p.nif || p.cif || ''), xlsxVal(p.email || ''), xlsxVal(p.telefono || ''), xlsxVal(p.ciudad || '')]);
      });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(crmRows), "Agenda CRM");

      XLSX.writeFile(wb, "backup_completo_autogest.xlsx");
    }
  </script>
</body>
</html>`;

  zip.file("visor.html", visorHtml);
  
  const blob = await zip.generateAsync({type:"blob"});
  
  const companyName = (prof.emisorName || 'Empresa').replace(/[^a-z0-9]+/gi, '-').toUpperCase().replace(/^-|-$/g, '');
  const date = new Date();
  const dateStr = String(date.getDate()).padStart(2, '0') + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + date.getFullYear() + '-' + String(date.getHours()).padStart(2, '0') + String(date.getMinutes()).padStart(2, '0');
  const filename = `AUTOGEST-${companyName}-${dateStr}-BACKUP.zip`;
  
  downloadBlob(blob, filename);

  // [P-04] Marcar respaldo exitoso, limpiar dirty state y evaluar nudge post-backup manual
  try {
    const nowTs = Date.now();
    localStorage.setItem('autogest_last_backup_time', String(nowTs));
    window.isDatabaseDirty = false;
    localStorage.setItem('autogest_db_dirty', 'false');
    if (typeof updateBackupHealthSemaphore === 'function') {
      updateBackupHealthSemaphore();
    }
    if (typeof showPostManualBackupNudge === 'function') {
      showPostManualBackupNudge();
    }
  } catch (nudgeErr) {
    console.warn('[P-04] Post-backup hook warning:', nudgeErr);
  }
}

function triggerImportBackup(inputId) {
  const input = document.getElementById(inputId);
  if (!input) {
    console.error('triggerImportBackup: Input no encontrado:', inputId);
    return;
  }
  input.value = '';
  input.click();
}
window.triggerImportBackup = triggerImportBackup;

function importBackup(input) {
  const file = input && input.files ? input.files[0] : null;
  if (!file) return;

  const resetInput = () => {
    try { if (input) input.value = ''; } catch(e) {}
  };

  // Validación de seguridad: Limitar tamaño a 50MB para prevenir desbordamiento de memoria
  if (file.size > 50 * 1024 * 1024) {
    alert('❌ El archivo seleccionado excede el tamaño máximo permitido (50 MB).');
    resetInput();
    return;
  }

  const processContent = async (contentStr) => {
    let content = contentStr;
    // Check encryption
    if(!content.trim().startsWith('{')) {
      let activePin = (typeof getAppActivePin === 'function') ? getAppActivePin() : (sessionStorage.getItem('autogest_session_pin') || localStorage.getItem('autogest_pin'));
      let isDecrypted = false;
      
      // Intentar desencriptar silenciosamente con el PIN activo actual
      if (activePin) {
        try {
          content = await decryptData(content.trim(), activePin);
          isDecrypted = true;
        } catch(e) {
          // El PIN actual no sirve (quizás es un backup de otro perfil), pediremos por pantalla
        }
      }

      if (!isDecrypted) {
        const pin = typeof agPrompt === 'function'
          ? await agPrompt('El archivo de copia de seguridad está encriptado. Introduce el PIN del backup para desencriptarlo:', '', { title: 'PIN del backup', inputType: 'password' })
          : prompt('El archivo de copia de seguridad está encriptado. Introduce el PIN del backup para desencriptarlo:');
        if(!pin) {
          input.value = '';
          return;
        }
        try {
          content = await decryptData(content.trim(), pin);
        } catch(err) {
          alert('PIN incorrecto o archivo dañado.');
          input.value = '';
          return;
        }
      }
    }
    
    try {
      const data = JSON.parse(content);
      await importBackupData(data);
      alert('Backup importado correctamente en la empresa activa. La app se recargará para aplicar los cambios.');
      window.location.reload();
    } catch (err) { 
      console.error('Error al importar backup:', err);
      alert('Error al importar el Backup. Asegúrate de que es un archivo válido de AUTOGEST.'); 
    }
  };

  if (file.name.toLowerCase().endsWith('.zip')) {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const MyJSZip = window.JSZip || (typeof JSZip !== 'undefined' ? JSZip : null);
        if (!MyJSZip) {
          alert('Error: La librería JSZip no está disponible. Asegúrate de tener conexión a Internet.');
          if (typeof resetInput === 'function') resetInput();
          return;
        }
        const zip = await MyJSZip.loadAsync(e.target.result);
        let contentStr = null;
        if (zip.file("datos.json")) {
          contentStr = await zip.file("datos.json").async("text");
        } else if (zip.file("datos_encriptados.txt")) {
          contentStr = await zip.file("datos_encriptados.txt").async("text");
        } else {
          alert('El archivo ZIP no contiene datos de AUTOGEST (datos.json o datos_encriptados.txt).');
          input.value = '';
          return;
        }
        await processContent(contentStr);
      } catch (err) {
        console.error('Error leyendo el ZIP:', err);
        alert('Error al procesar el archivo ZIP.');
        input.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  } else {
    const reader = new FileReader();
    reader.onload = async (e) => {
      await processContent(e.target.result);
    };
    reader.readAsText(file);
  }
}

async function importBackupData(data) {
  if (data && data.bundleVersion === '3.0-migration' && Array.isArray(data.profilesData)) {
    await applyFullMigrationBundle(data);
    return true;
  }
  try {
    window.isImportingBackupData = true;
    await initDB();
    
    // Limpiar datos actuales antes de importar
    if (typeof clearAllStores === 'function') {
      await clearAllStores();
    }
    
    const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
    if (Array.isArray(data)) {
      for (const doc of data) { delete doc.id; await saveToDB(doc); }
    } else {
      const docsList = data.docs || data.documentos || [];
      if (Array.isArray(docsList)) {
        for (const doc of docsList) { delete doc.id; await saveToDB(doc); }
      }
      const gastosList = data.gastos || [];
      if (Array.isArray(gastosList)) {
        for (const g of gastosList) { delete g.id; await saveGastoToDB(g); }
      }
      const recurrentesList = data.recurrentes || [];
      if (Array.isArray(recurrentesList)) {
        for (const r of recurrentesList) { delete r.id; await saveRecurrenteToDB(r); }
      }
      const productosList = data.productos || [];
      if (Array.isArray(productosList)) {
        for (const p of productosList) { delete p.id; await saveProductoToDB(p); }
      }
      const clientesList = data.clientes || [];
      if (Array.isArray(clientesList)) {
        for (const c of clientesList) { delete c.id; await saveClienteToDB(c); }
      }
      const proveedoresList = data.proveedores || [];
      if (Array.isArray(proveedoresList)) {
        for (const p of proveedoresList) { delete p.id; await saveProveedorToDB(p); }
      }
      const activosList = data.activos || [];
      if (Array.isArray(activosList)) {
        for (const a of activosList) { delete a.id; await saveActivoToDB(a); }
      }
      const contratosList = data.contratos || [];
      if (Array.isArray(contratosList)) {
        for (const ct of contratosList) { delete ct.id; await saveContratoToDB(ct); }
      }
    }
    
    // Auto-scan missing CRM entities from imported documents
    if (typeof autoScanCrmEntriesFromDB === 'function') {
      await autoScanCrmEntriesFromDB();
    }
    
    if (typeof purgeProfileFiscalStorage === 'function') {
      if (data && data.fiscalState && typeof restoreProfileFiscalStorage === 'function') {
        restoreProfileFiscalStorage(data.fiscalState, activeId, data.profileId);
      } else {
        purgeProfileFiscalStorage(activeId);
      }
    }

    if (Array.isArray(data.deletedTombstones) && typeof saveDeletedTombstones === 'function') {
      saveDeletedTombstones(data.deletedTombstones, activeId);
    }

    if (data.profile) {
      if (typeof saveProfile === 'function') {
        saveProfile(data.profile, activeId);
      } else {
        localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(data.profile));
        if (activeId === 'legacy') {
          localStorage.setItem('autogest_profile', JSON.stringify(data.profile));
          localStorage.setItem('autogest_profile_legacy', JSON.stringify(data.profile));
        }
      }
    }
    
    if (data.autoBackupEnabled !== undefined) {
      localStorage.setItem('autogest_auto_backup_enabled', data.autoBackupEnabled ? 'true' : 'false');
    }
    
    const profiles = getProfilesList();
    let meta = profiles.find(p => p.id === activeId);
    if (!meta) {
      meta = { id: activeId, dbName: activeId === 'legacy' ? 'AutogestDB' : ('AutogestDB_' + activeId) };
      profiles.push(meta);
    }
    if (Array.isArray(data.deletedTombstones) && typeof saveDeletedTombstones === 'function') {
      saveDeletedTombstones(data.deletedTombstones, activeId);
    }

    if (data.profile) {
      meta.name = data.profile.emisorName || data.profile.emisorTitular || 'Empresa Importada';
      meta.nif = data.profile.emisorNif || '';
      meta.logo = data.profile.companyLogo || '';
      meta.themePreset = data.profile.themePreset || 'copper';
    }
    localStorage.setItem('autogest_profiles', JSON.stringify(profiles));
    return true;
  } catch (err) {
    console.error('Error in importBackupData:', err);
    throw err;
  } finally {
    window.isImportingBackupData = false;
  }
}

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  
  // Detectar iOS / Safari móvil
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  
  if (isIOS) {
    // En iOS, las descargas mediante a.click() sobre blobs son bloqueadas tras operaciones asíncronas.
    // Redirigir el viewport a la URL del blob fuerza la descarga nativa o apertura del archivo de forma segura.
    window.location.href = url;
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 4000);
  } else {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 1000);
  }
}

function incrementStringNumber(str) {
  const regex = /(\d+)(?!.*\d)/;
  const match = str.match(regex);
  if (match) {
    const numStr = match[1];
    const incremented = parseInt(numStr, 10) + 1;
    return str.replace(regex, String(incremented).padStart(numStr.length, '0'));
  }
  return str;
}

/* ======================================================================
   NUBE / SINCRONIZACION
   ====================================================================== */

function toggleSyncProviderUI() {
  const providerEl = document.getElementById('cfg-sync-provider');
  const provider = providerEl ? providerEl.value : 'none';
  const webdavEl = document.getElementById('webdav-settings');
  if (webdavEl) webdavEl.style.display = (provider === 'webdav') ? 'flex' : 'none';
  const gdriveEl = document.getElementById('gdrive-settings');
  if (gdriveEl) gdriveEl.style.display = (provider === 'gdrive') ? 'flex' : 'none';
  const commonEl = document.getElementById('sync-common-settings');
  if (commonEl) commonEl.style.display = (provider !== 'none') ? 'flex' : 'none';
  
  if (provider === 'gdrive' && !window.gdriveInitialized) {
    ensureGoogleIdentityLoaded().then((ok) => {
      if (ok && !window.gdriveInitialized) {
        initGoogleDrive();
      }
    }).catch(() => {});
  }
  updateGoogleDriveFolderUI();
}

// Carga bajo demanda de Google Identity Services (Zero-Egress en arranque)
const GDRIVE_GSI_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
let _gdriveGsiLoadPromise = null;

function ensureGoogleIdentityLoaded(timeoutMs = 8000) {
  const isReady = () => (typeof google !== 'undefined' && google.accounts && google.accounts.oauth2);
  if (isReady()) {
    return Promise.resolve(true);
  }
  if (_gdriveGsiLoadPromise) {
    return _gdriveGsiLoadPromise;
  }
  if (typeof document === 'undefined' || isCapacitorNativeRuntime()) {
    return Promise.resolve(false);
  }
  _gdriveGsiLoadPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timerId);
      if (!ok) _gdriveGsiLoadPromise = null;
      resolve(ok);
    };
    const timerId = setTimeout(() => finish(isReady()), timeoutMs);

    const existing = document.getElementById('autogest-gsi-script');
    if (existing) {
      if (isReady()) return finish(true);
      existing.addEventListener('load', () => finish(isReady()), { once: true });
      existing.addEventListener('error', () => finish(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = 'autogest-gsi-script';
    script.src = GDRIVE_GSI_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => finish(isReady());
    script.onerror = () => {
      try { script.remove(); } catch (e) {}
      finish(false);
    };
    document.head.appendChild(script);
  });
  return _gdriveGsiLoadPromise;
}

// Google Drive Logic (Always-Visible Folder Architecture)
let gdriveToken = null;
let gdriveClient = null;
const GDRIVE_OAUTH_SCOPE = 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.appdata';
const GDRIVE_README_FILENAME = 'LEEME_NO_BORRAR_AUTOGEST.txt';
const GDRIVE_CLIENT_ID = '851141708883-uilek49cbl9k7qnfcqoo74f29i6qavf1.apps.googleusercontent.com';
const GDRIVE_NATIVE_ANDROID_CLIENT_ID = ''; // Pegar aquí el ID de cliente Android de Google Cloud Console (com.autogest.app)
const GDRIVE_NATIVE_IOS_CLIENT_ID = ''; // Pegar aquí el ID de cliente iOS de Google Cloud Console (com.autogest.app)
const GDRIVE_NATIVE_OAUTH_REDIRECT_URI = 'com.autogest.app:/oauth2redirect';
const GDRIVE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const GDRIVE_PKCE_PENDING_KEY = 'autogest_gdrive_pkce_pending';
const GDRIVE_PKCE_TTL_MS = 10 * 60 * 1000;
const GDRIVE_TOKEN_SAFETY_MARGIN_MS = 120 * 1000;
const GDRIVE_SILENT_REFRESH_COOLDOWN_MS = 60 * 1000;
const GDRIVE_SILENT_REFRESH_TIMEOUT_MS = 6000;
const AUTO_PULL_COOLDOWN_MS = 60 * 1000;

let _gdriveRefreshPromise = null;
let _pendingGdriveRefreshResolver = null;
let _pendingGdriveInteractiveResolver = null;
let _pendingCapacitorOAuth = null;
let _capacitorOAuthListenersRegistered = false;
let _capacitorCancelCheckTimer = null;
let _lastGdriveSilentRefreshAt = 0;
let _lastGdriveAuthExpiredToastAt = 0;
let _lastAutoPullAt = 0;
let _lastAutoPullProfileId = null;

function createGoogleDriveHttpError(message, status) {
  const err = new Error(message || `Google Drive HTTP Error (${status})`);
  err.status = status;
  err.isGoogleDriveAuthError = (status === 401);
  return err;
}

function getStoredGoogleDriveToken() {
  if (typeof localStorage !== 'undefined') {
    const ls = localStorage.getItem('autogest_gdrive_token');
    if (ls && ls.trim() !== '') {
      return ls.trim();
    }
    return '';
  }
  return (typeof gdriveToken === 'string' && gdriveToken.trim()) ? gdriveToken.trim() : '';
}

function hasValidGoogleDriveToken(marginMs = GDRIVE_TOKEN_SAFETY_MARGIN_MS) {
  const token = getStoredGoogleDriveToken();
  if (!token) return false;
  if (typeof localStorage === 'undefined') return false;
  const rawExp = localStorage.getItem('autogest_gdrive_expires_at');
  const expiresAt = rawExp ? Number(rawExp) : 0;
  if (!Number.isFinite(expiresAt) || expiresAt <= 0) return false;
  return Date.now() < (expiresAt - Math.max(0, Number(marginMs) || 0));
}

function isGoogleDriveSessionExpired() {
  if (hasValidGoogleDriveToken()) return false;
  if (typeof localStorage === 'undefined') return false;
  if (localStorage.getItem('autogest_gdrive_session_expired') === 'true') return true;
  const tok = localStorage.getItem('autogest_gdrive_token');
  const exp = localStorage.getItem('autogest_gdrive_expires_at');
  return Boolean((tok && tok.trim() !== '') || (exp && exp.trim() !== ''));
}

function invalidateGoogleDriveToken(options = {}) {
  const markExpired = !(options && options.markExpired === false);
  gdriveToken = null;
  if (typeof window !== 'undefined') {
    window.gdriveToken = null;
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('autogest_gdrive_token');
    localStorage.removeItem('autogest_gdrive_expires_at');
    if (markExpired) {
      localStorage.setItem('autogest_gdrive_session_expired', 'true');
    } else {
      localStorage.removeItem('autogest_gdrive_session_expired');
    }
  }
  updateGoogleDriveFolderUI();
  if (typeof updateBackupHealthSemaphore === 'function') {
    updateBackupHealthSemaphore();
  }
}

function notifyGoogleDriveAuthExpiredUI(customCloudMsg = null) {
  updateGoogleDriveFolderUI();
  if (typeof document !== 'undefined') {
    const cloudStatusEl = document.getElementById('cloud-sync-status');
    if (cloudStatusEl) {
      cloudStatusEl.innerText = customCloudMsg || '⚠️ Sincronización pausada: sesión de Google expirada (pulsa para renovar)';
    }
  }
  if (typeof updateBackupHealthSemaphore === 'function') {
    updateBackupHealthSemaphore();
  }
  const now = Date.now();
  if (typeof showToast === 'function' && (now - _lastGdriveAuthExpiredToastAt > 120000)) {
    _lastGdriveAuthExpiredToastAt = now;
    showToast('⚠️ Sesión de Google Drive expirada. Pulsa en Conectar/Renovar para reanudar la sincronización.', 'warning');
  }
}

function getGoogleDriveActiveProfileId() {
  if (typeof getActiveProfileId === 'function') {
    const id = getActiveProfileId();
    if (id && id !== 'null') return id;
  }
  const lsId = localStorage.getItem('autogest_active_profile_id');
  return (lsId && lsId !== 'null') ? lsId : 'legacy';
}

function getGoogleDriveFolderName(customProf = null) {
  let prof = customProf;
  if (!prof && typeof getProfile === 'function') {
    try { prof = getProfile(); } catch (e) { prof = {}; }
  }
  prof = prof || {};
  const rawName = (prof.emisorName || prof.name || prof.emisorTitular || '').toString().trim();
  const safeName = rawName || 'Mi Perfil';
  return `AUTOGEST - ${safeName}`;
}

function getSavedGoogleDriveFolderId(customProf = null) {
  const activeId = getGoogleDriveActiveProfileId();
  let prof = customProf;
  if (!prof && typeof getProfile === 'function') {
    try { prof = getProfile(); } catch (e) { prof = {}; }
  }
  if (prof && prof.gdriveFolderId && String(prof.gdriveFolderId).trim() !== '') {
    return String(prof.gdriveFolderId).trim();
  }
  const perProfile = localStorage.getItem('autogest_gdrive_folder_id_' + activeId);
  if (perProfile && perProfile.trim() !== '') return perProfile.trim();
  return '';
}

function saveGoogleDriveFolderId(folderId) {
  const cleanId = (folderId || '').toString().trim();
  const activeId = getGoogleDriveActiveProfileId();
  if (cleanId) {
    localStorage.setItem('autogest_gdrive_folder_id_' + activeId, cleanId);
    localStorage.setItem('autogest_gdrive_folder_id', cleanId);
  } else {
    localStorage.removeItem('autogest_gdrive_folder_id_' + activeId);
    localStorage.removeItem('autogest_gdrive_folder_id');
  }
  try {
    const profKey = activeId === 'legacy' ? 'autogest_profile' : ('autogest_profile_' + activeId);
    const rawProf = localStorage.getItem(profKey) || (activeId === 'legacy' ? localStorage.getItem('autogest_profile_legacy') : null);
    let profObj = rawProf ? JSON.parse(rawProf) : (typeof getProfile === 'function' ? getProfile() : {});
    if (profObj && typeof profObj === 'object') {
      profObj.gdriveFolderId = cleanId;
      const serialized = JSON.stringify(profObj);
      localStorage.setItem(profKey, serialized);
      if (activeId === 'legacy') {
        localStorage.setItem('autogest_profile_legacy', serialized);
      }
    }
  } catch (e) {
    console.warn('Error persisting gdriveFolderId in profile:', e);
  }
  updateGoogleDriveFolderUI();
}

function getGoogleDriveFolderUrl(folderId = null) {
  const id = (folderId !== null && folderId !== undefined && String(folderId).trim() !== '')
    ? String(folderId).trim()
    : getSavedGoogleDriveFolderId();
  return id
    ? `https://drive.google.com/drive/folders/${encodeURIComponent(id)}`
    : 'https://drive.google.com/drive/my-drive';
}

function updateGoogleDriveFolderUI() {
  if (typeof document === 'undefined') return;
  const validToken = hasValidGoogleDriveToken() ? getStoredGoogleDriveToken() : '';
  const expired = !validToken && isGoogleDriveSessionExpired();
  if (validToken) {
    gdriveToken = validToken;
    if (typeof window !== 'undefined') window.gdriveToken = validToken;
  } else {
    gdriveToken = null;
    if (typeof window !== 'undefined') window.gdriveToken = null;
  }

  const folderId = getSavedGoogleDriveFolderId();
  const folderName = getGoogleDriveFolderName();
  const openBtn = document.getElementById('btn-gdrive-open-folder');
  if (openBtn) {
    openBtn.href = getGoogleDriveFolderUrl(folderId);
    openBtn.style.display = (validToken || folderId) ? 'flex' : 'none';
    openBtn.title = folderId
      ? `${folderName} (ID: ${folderId})`
      : folderName;
  }

  const statusEl = document.getElementById('gdrive-status');
  const btnLogin = document.getElementById('btn-gdrive-login');
  const btnLogout = document.getElementById('btn-gdrive-logout');

  if (validToken) {
    if (statusEl) {
      statusEl.innerText = `✅ Conectado a Google Drive (${folderName})`;
      statusEl.classList.remove('gdrive-status-expired');
      statusEl.style.cursor = 'default';
      statusEl.onclick = null;
    }
    if (btnLogin) btnLogin.style.display = 'none';
    if (btnLogout) btnLogout.style.display = 'block';
  } else if (expired) {
    if (statusEl) {
      statusEl.innerText = '⚠️ Sesión de Google expirada (pulsa para renovar)';
      statusEl.classList.add('gdrive-status-expired');
      statusEl.style.cursor = 'pointer';
      statusEl.onclick = () => loginGoogleDrive();
    }
    if (btnLogin) {
      btnLogin.style.display = 'flex';
      const svgEl = btnLogin.querySelector('svg');
      btnLogin.innerHTML = '';
      if (svgEl) btnLogin.appendChild(svgEl);
      btnLogin.appendChild(document.createTextNode(' Renovar sesión Google'));
    }
    if (btnLogout) btnLogout.style.display = 'none';
  } else {
    if (statusEl) {
      statusEl.innerText = 'No conectado';
      statusEl.classList.remove('gdrive-status-expired');
      statusEl.style.cursor = 'default';
      statusEl.onclick = null;
    }
    if (btnLogin) {
      btnLogin.style.display = 'flex';
      const svgEl = btnLogin.querySelector('svg');
      btnLogin.innerHTML = '';
      if (svgEl) btnLogin.appendChild(svgEl);
      btnLogin.appendChild(document.createTextNode(' Conectar Google'));
    }
    if (btnLogout) btnLogout.style.display = 'none';
  }
}

async function openGoogleDriveProfileFolder(event) {
  const existingId = getSavedGoogleDriveFolderId();
  if (existingId) {
    const url = getGoogleDriveFolderUrl(existingId);
    const openBtn = document.getElementById('btn-gdrive-open-folder');
    if (openBtn) openBtn.href = url;
    return true;
  }
  if (event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }
  const token = gdriveToken || localStorage.getItem('autogest_gdrive_token');
  if (!token) {
    loginGoogleDrive(async (newTok) => {
      try {
        const info = await ensureGoogleDriveProfileFolder(newTok);
        if (info && info.folderId && typeof window.open === 'function') {
          window.open(getGoogleDriveFolderUrl(info.folderId), '_blank', 'noopener');
        }
      } catch (e) {
        console.warn('No se pudo abrir la carpeta tras login:', e);
      }
    });
    return false;
  }
  try {
    const info = await ensureGoogleDriveProfileFolder(token);
    if (info && info.folderId && typeof window.open === 'function') {
      window.open(getGoogleDriveFolderUrl(info.folderId), '_blank', 'noopener');
    }
  } catch (e) {
    alert('Error al preparar la carpeta en Google Drive: ' + e.message);
  }
  return false;
}

function buildGoogleDriveReadmeContent(customFolderName = null) {
  const folderName = customFolderName || getGoogleDriveFolderName();
  return [
    '================================================================================',
    `  ${folderName} — CARPETA DE DATOS CIFRADOS DE AUTOGEST (NO BORRAR)`,
    '================================================================================',
    '',
    '[ES] ESPAÑOL — IMPORTANTE: NO BORRAR ESTA CARPETA NI SU CONTENIDO',
    '-----------------------------------------------------------------',
    `1. ¿Qué es esta carpeta ("${folderName}")?`,
    '   Contiene la copia de seguridad sincronizada y cifrada de tu perfil o empresa en AUTOGEST',
    '   (facturas, presupuestos, gastos, impuestos, activos, contratos y agenda CRM).',
    '2. ¿Por qué NO debes borrar el archivo "autogest_sync.bin"?',
    '   Es la base de datos cifrada de extremo a extremo (AES-256-GCM) con tu clave privada.',
    '   Si lo eliminas, perderás la copia en la nube de tu contabilidad.',
    '3. ¿Puedo mover o renombrar esta carpeta en mi Google Drive?',
    '   SÍ. AUTOGEST vincula esta carpeta mediante su identificador único (folderId), por lo que',
    '   puedes moverla a cualquier subcarpeta de tu unidad sin que la sincronización se rompa.',
    '4. ¿Cómo compartir el perfil con otros socios, empleados o tu contable/gestoría?',
    '   Haz clic derecho sobre esta carpeta en Google Drive > "Compartir" y añade el correo de Google',
    '   de tus socios o contable con permisos de Editor (o Lector). Así podrán sincronizar este mismo',
    '   perfil de empresa desde AUTOGEST sin que vuestros datos pasen por ningún servidor externo.',
    '',
    '[CA] CATALÀ — IMPORTANT: NO ESBORREU AQUESTA CARPETA NI EL SEU CONTINGUT',
    '------------------------------------------------------------------------',
    `1. Què és aquesta carpeta ("${folderName}")?`,
    '   Conté la còpia de seguretat sincronitzada i xifrada del teu perfil o empresa a AUTOGEST',
    '   (factures, pressupostos, despeses, impostos, actius, contractes i agenda CRM).',
    '2. Per què NO has d\'esborrar el fitxer "autogest_sync.bin"?',
    '   És la base de dades xifrada d\'extrem a extrem (AES-256-GCM). Si l\'esborres, perdràs la còpia al núvol.',
    '3. Puc moure o canviar el nom d\'aquesta carpeta a Google Drive?',
    '   SÍ. AUTOGEST identifica la carpeta pel seu ID únic (folderId), de manera que pots moure-la lliurement.',
    '4. Com compartir el perfil amb socis o amb la gestoria/comptable?',
    '   Fes clic dret sobre aquesta carpeta a Google Drive > "Comparteix" i afegeix els correus dels teus',
    '   socis o comptable. Podran treballar sobre aquest mateix perfil des d\'AUTOGEST de forma 100% privada.',
    '',
    '[GL] GALEGO — IMPORTANTE: NON BORRAR ESTE CARTAFOL NIN O SEU CONTIDO',
    '--------------------------------------------------------------------',
    `1. Que é este cartafol ("${folderName}")?`,
    '   Contén a copia de seguridade sincronizada e cifrada do teu perfil ou empresa en AUTOGEST.',
    '2. Por que NON debes borrar o ficheiro "autogest_sync.bin"?',
    '   É a base de datos cifrada (AES-256-GCM) cos teus datos fiscais e contables.',
    '3. Podo mover ou renomear este cartafol en Google Drive?',
    '   SI. AUTOGEST emprega o identificador inmutable (folderId), polo que a sincronización non se rompe.',
    '4. Como compartir con outros socios ou coa xestoría/contable?',
    '   Comparte este cartafol desde Google Drive cos correos dos teus colaboradores para traballar en equipo.',
    '',
    '[EU] EUSKARA — GARRANTZITSUA: EZ EZABATU KARPETA HAU EDO BERE EDUKIA',
    '--------------------------------------------------------------------',
    `1. Zer da karpeta hau ("${folderName}")?`,
    '   AUTOGEST-eko zure profil edo enpresaren segurtasun-kopia sinkronizatu eta zifratua dauka.',
    '2. Zergatik EZ duzu "autogest_sync.bin" fitxategia ezabatu behar?',
    '   AES-256-GCM bidez zifratutako datu-basea da. Ezabatzen baduzu, hodeiko kopia galduko duzu.',
    '3. Karpeta hau Google Drive barruan mugitu edo berrizendatu dezaket?',
    '   BAI. AUTOGEST-ek folderId identifikatzaile bakarra erabiltzen du sinkronizazioa mantentzeko.',
    '4. Nola partekatu bazkideekin edo aholkularitzarekin/kontulariarekin?',
    '   Partekatu karpeta hau Google Drive-tik zure bazkide edo kontulariaren helbide elektronikoekin.',
    '',
    '[EN] ENGLISH — IMPORTANT: DO NOT DELETE THIS FOLDER OR ITS CONTENTS',
    '-------------------------------------------------------------------',
    `1. What is this folder ("${folderName}")?`,
    '   It holds the encrypted, synchronized cloud backup for your AUTOGEST profile or company',
    '   (invoices, quotes, expenses, taxes, assets, contracts, and CRM contacts).',
    '2. Why must you NOT delete "autogest_sync.bin"?',
    '   It is your end-to-end encrypted database (AES-256-GCM). Deleting it removes your cloud backup.',
    '3. Can I move or rename this folder inside Google Drive?',
    '   YES. AUTOGEST tracks this folder by its immutable Google Drive folderId, so moving it will not break sync.',
    '4. How to share this company profile with partners or your accountant?',
    '   Right-click this folder in Google Drive > "Share" and invite your business partners or accountant.',
    '   They can connect AUTOGEST to this shared folder with zero third-party servers involved.',
    '',
    '[FR] FRANÇAIS — IMPORTANT : NE SUPPRIMEZ PAS CE DOSSIER NI SON CONTENU',
    '----------------------------------------------------------------------',
    `1. Qu'est-ce que ce dossier ("${folderName}") ?`,
    '   Il contient la sauvegarde chiffrée et synchronisée de votre profil ou entreprise AUTOGEST.',
    '2. Pourquoi ne faut-il PAS supprimer le fichier "autogest_sync.bin" ?',
    '   Il s\'agit de votre base de données chiffrée (AES-256-GCM). Le supprimer efface votre sauvegarde cloud.',
    '3. Puis-je déplacer ou renommer ce dossier dans Google Drive ?',
    '   OUI. AUTOGEST suit ce dossier via son identifiant unique (folderId).',
    '4. Comment partager avec vos associés ou votre expert-comptable ?',
    '   Partagez simplement ce dossier depuis Google Drive avec les adresses e-mail de vos collaborateurs.',
    '',
    '[DE] DEUTSCH — WICHTIG: DIESEN ORDNER ODER SEINEN INHALT NICHT LÖSCHEN',
    '----------------------------------------------------------------------',
    `1. Was ist dieser Ordner ("${folderName}")?`,
    '   Er enthält das verschlüsselte Cloud-Backup Ihres AUTOGEST-Profils bzw. Ihres Unternehmens.',
    '2. Warum darf die Datei "autogest_sync.bin" NICHT gelöscht werden?',
    '   Sie enthält Ihre Ende-zu-Ende-verschlüsselte Datenbank (AES-256-GCM).',
    '3. Kann ich diesen Ordner in Google Drive verschieben oder umbenennen?',
    '   JA. AUTOGEST referenziert den Ordner über seine unveränderliche folderId.',
    '4. Wie teile ich das Profil mit Geschäftspartnern oder dem Steuerberater?',
    '   Geben Sie diesen Ordner direkt in Google Drive für die E-Mail-Adressen Ihrer Partner frei.',
    ''
  ].join('\n');
}

async function ensureGoogleDriveFolderReadme(folderId, token, customFolderName = null) {
  if (!folderId || !token) return null;
  const escFolderId = String(folderId).replace(/'/g, "\\'");
  const q = `'${escFolderId}' in parents and name = '${GDRIVE_README_FILENAME}' and trashed = false`;
  try {
    const checkRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&q=${encodeURIComponent(q)}&fields=files(id,name)`,
      { headers: { 'Authorization': 'Bearer ' + token } }
    );
    if (checkRes && checkRes.status === 401) {
      throw createGoogleDriveHttpError('Google Drive API 401 Unauthorized', 401);
    }
    if (checkRes && checkRes.ok) {
      const checkData = await checkRes.json();
      if (checkData && Array.isArray(checkData.files) && checkData.files.length > 0) {
        return checkData.files[0].id;
      }
    }
    const readmeText = buildGoogleDriveReadmeContent(customFolderName);
    const metadata = {
      name: GDRIVE_README_FILENAME,
      mimeType: 'text/plain',
      parents: [folderId]
    };
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', new Blob([readmeText], { type: 'text/plain; charset=utf-8' }));
    const createRes = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true',
      {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token },
        body: form
      }
    );
    if (createRes && createRes.status === 401) {
      throw createGoogleDriveHttpError('Google Drive API 401 Unauthorized', 401);
    }
    if (createRes && createRes.ok) {
      const created = await createRes.json();
      return created && created.id ? created.id : null;
    }
  } catch (e) {
    if (e && (e.isGoogleDriveAuthError || e.status === 401)) throw e;
    console.warn('No se pudo verificar/crear LEEME_NO_BORRAR_AUTOGEST.txt:', e);
  }
  return null;
}

async function migrateAppDataToVisibleFolderIfNeeded(folderId, token) {
  if (!folderId || !token) return { migrated: false };
  const escFolderId = String(folderId).replace(/'/g, "\\'");
  const visibleQ = `'${escFolderId}' in parents and name = 'autogest_sync.bin' and trashed = false`;
  try {
    const visRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&q=${encodeURIComponent(visibleQ)}&fields=files(id,name,modifiedTime)`,
      { headers: { 'Authorization': 'Bearer ' + token } }
    );
    if (visRes && visRes.status === 401) {
      throw createGoogleDriveHttpError('Google Drive API 401 Unauthorized', 401);
    }
    if (visRes && visRes.ok) {
      const visData = await visRes.json();
      if (visData && Array.isArray(visData.files) && visData.files.length > 0) {
        return { migrated: false, reason: 'visible_already_exists', fileId: visData.files[0].id };
      }
    }

    // Buscar si existe copia previa en appDataFolder (usuarios antiguos)
    const appDataRes = await fetch(
      'https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name="autogest_sync.bin"&fields=files(id,name,modifiedTime)',
      { headers: { 'Authorization': 'Bearer ' + token } }
    );
    if (appDataRes && appDataRes.status === 401) {
      throw createGoogleDriveHttpError('Google Drive API 401 Unauthorized', 401);
    }
    if (!appDataRes || !appDataRes.ok) {
      return { migrated: false, reason: 'no_appdata_access_or_empty' };
    }
    const appDataJson = await appDataRes.json();
    const legacyFile = (appDataJson && Array.isArray(appDataJson.files) && appDataJson.files.length > 0)
      ? appDataJson.files[0]
      : null;
    if (!legacyFile || !legacyFile.id) {
      return { migrated: false, reason: 'no_legacy_file' };
    }

    const dlRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(legacyFile.id)}?alt=media`,
      { headers: { 'Authorization': 'Bearer ' + token } }
    );
    if (dlRes && dlRes.status === 401) {
      throw createGoogleDriveHttpError('Google Drive API 401 Unauthorized', 401);
    }
    if (!dlRes || !dlRes.ok) {
      return { migrated: false, reason: 'legacy_download_failed' };
    }
    const rawContent = await dlRes.text();
    if (!rawContent) {
      return { migrated: false, reason: 'legacy_empty' };
    }

    const activeId = getGoogleDriveActiveProfileId();
    const metadata = {
      name: 'autogest_sync.bin',
      parents: [folderId],
      appProperties: {
        autogestApp: 'AUTOGEST',
        autogestProfileId: activeId,
        migratedFromAppData: 'true'
      }
    };
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', new Blob([rawContent], { type: 'application/octet-stream' }));
    const upRes = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true',
      {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token },
        body: form
      }
    );
    if (upRes && upRes.status === 401) {
      throw createGoogleDriveHttpError('Google Drive API 401 Unauthorized', 401);
    }
    if (upRes && upRes.ok) {
      const upJson = await upRes.json();
      return { migrated: true, fileId: upJson && upJson.id ? upJson.id : null, sourceFileId: legacyFile.id };
    }
  } catch (e) {
    if (e && (e.isGoogleDriveAuthError || e.status === 401)) throw e;
    console.warn('Aviso en migración transparente desde appDataFolder:', e);
  }
  return { migrated: false };
}

async function ensureGoogleDriveProfileFolder(customToken = null, options = {}) {
  const token = customToken || gdriveToken || localStorage.getItem('autogest_gdrive_token');
  if (!token) throw new Error('No autenticado en Google Drive');

  const activeId = getGoogleDriveActiveProfileId();
  const folderName = getGoogleDriveFolderName();
  const skipReadme = options && options.skipReadme === true;
  const migrateLegacy = !(options && options.migrateLegacy === false);

  // 1. Verificar si ya existe un gdriveFolderId válido y no enviado a la papelera
  const savedFolderId = getSavedGoogleDriveFolderId();
  if (savedFolderId) {
    try {
      const checkRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(savedFolderId)}?supportsAllDrives=true&fields=id,name,trashed`,
        { headers: { 'Authorization': 'Bearer ' + token } }
      );
      if (checkRes && checkRes.status === 401) {
        throw createGoogleDriveHttpError('Google Drive API 401 Unauthorized', 401);
      }
      if (checkRes && checkRes.ok) {
        const meta = await checkRes.json();
        if (meta && meta.id && !meta.trashed) {
          saveGoogleDriveFolderId(meta.id);
          if (!skipReadme) {
            await ensureGoogleDriveFolderReadme(meta.id, token, meta.name || folderName);
          }
          if (migrateLegacy) {
            await migrateAppDataToVisibleFolderIfNeeded(meta.id, token);
          }
          return { folderId: meta.id, folderName: meta.name || folderName, created: false };
        }
      }
      // Si fue eliminada (404) o enviada a la papelera (trashed: true), limpiar ID obsoleto
      saveGoogleDriveFolderId('');
    } catch (e) {
      if (e && (e.isGoogleDriveAuthError || e.status === 401)) throw e;
      console.warn('Error comprobando gdriveFolderId existente:', e);
    }
  }

  // 2. Buscar carpeta existente en Google Drive por appProperties o nombre exacto
  const escId = activeId.replace(/'/g, "\\'");
  const escName = folderName.replace(/'/g, "\\'");
  const searchQuery = `mimeType = 'application/vnd.google-apps.folder' and trashed = false and (appProperties has { key='autogestProfileId' and value='${escId}' } or name = '${escName}')`;
  try {
    const searchRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&q=${encodeURIComponent(searchQuery)}&fields=files(id,name,modifiedTime,trashed)&orderBy=modifiedTime desc`,
      { headers: { 'Authorization': 'Bearer ' + token } }
    );
    if (searchRes && searchRes.status === 401) {
      throw createGoogleDriveHttpError('Google Drive API 401 Unauthorized', 401);
    }
    if (searchRes && searchRes.ok) {
      const searchData = await searchRes.json();
      const candidates = (searchData && Array.isArray(searchData.files))
        ? searchData.files.filter(f => f && f.id && !f.trashed)
        : [];
      if (candidates.length > 0) {
        const found = candidates[0];
        saveGoogleDriveFolderId(found.id);
        if (!skipReadme) {
          await ensureGoogleDriveFolderReadme(found.id, token, found.name || folderName);
        }
        if (migrateLegacy) {
          await migrateAppDataToVisibleFolderIfNeeded(found.id, token);
        }
        return { folderId: found.id, folderName: found.name || folderName, created: false };
      }
    }
  } catch (e) {
    if (e && (e.isGoogleDriveAuthError || e.status === 401)) throw e;
    console.warn('Error buscando carpeta visible existente en Drive:', e);
  }

  // 3. Crear carpeta visible "AUTOGEST - [Nombre del Perfil o Empresa]" en Mi unidad
  const createMeta = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
    appProperties: {
      autogestApp: 'AUTOGEST',
      autogestProfileId: activeId
    }
  };
  const createRes = await fetch(
    'https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&fields=id,name',
    {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(createMeta)
    }
  );
  if (createRes && createRes.status === 401) {
    throw createGoogleDriveHttpError('Google Drive API 401 Unauthorized', 401);
  }
  if (!createRes || !createRes.ok) {
    throw new Error('No se pudo crear la carpeta visible en Google Drive');
  }
  const createdFolder = await createRes.json();
  const newFolderId = createdFolder && createdFolder.id ? createdFolder.id : '';
  if (!newFolderId) {
    throw new Error('Google Drive no devolvió un folderId válido');
  }

  saveGoogleDriveFolderId(newFolderId);
  if (!skipReadme) {
    await ensureGoogleDriveFolderReadme(newFolderId, token, folderName);
  }
  if (migrateLegacy) {
    await migrateAppDataToVisibleFolderIfNeeded(newFolderId, token);
  }
  return { folderId: newFolderId, folderName: createdFolder.name || folderName, created: true };
}

function getCapacitorPlatformName(env) {
  const ctx = env || (typeof window !== 'undefined' ? window : {});
  const cap = ctx && ctx.Capacitor;
  if (!cap) return 'web';
  if (typeof cap.getPlatform === 'function') {
    try {
      const p = String(cap.getPlatform() || '').toLowerCase();
      if (p === 'android' || p === 'ios' || p === 'web') return p;
    } catch (e) {}
  }
  return 'web';
}

function isCapacitorNativeRuntime(env) {
  const ctx = env || (typeof window !== 'undefined' ? window : {});
  const cap = ctx && ctx.Capacitor;
  if (!cap) return false;
  if (typeof cap.isNativePlatform === 'function') {
    try { return !!cap.isNativePlatform(); } catch (e) { return false; }
  }
  const p = getCapacitorPlatformName(ctx);
  return p === 'android' || p === 'ios';
}

function getNativeGoogleDriveClientId(platform = null, env = null) {
  const ctx = env || (typeof window !== 'undefined' ? window : {});
  const plat = platform || getCapacitorPlatformName(ctx);
  const cfg = ctx && ctx.AUTOGEST_GDRIVE_NATIVE_CONFIG;
  if (cfg && typeof cfg === 'object') {
    if (plat === 'ios' && cfg.iosClientId && String(cfg.iosClientId).trim()) {
      return String(cfg.iosClientId).trim();
    }
    if (plat === 'android' && cfg.androidClientId && String(cfg.androidClientId).trim()) {
      return String(cfg.androidClientId).trim();
    }
  }
  if (typeof localStorage !== 'undefined') {
    const lsKey = plat === 'ios' ? 'autogest_gdrive_native_ios_client_id' : 'autogest_gdrive_native_android_client_id';
    const stored = localStorage.getItem(lsKey);
    if (stored && stored.trim()) return stored.trim();
  }
  return plat === 'ios' ? GDRIVE_NATIVE_IOS_CLIENT_ID : GDRIVE_NATIVE_ANDROID_CLIENT_ID;
}

function getNativeGoogleDriveRedirectUri(clientId = '', env = null) {
  const ctx = env || (typeof window !== 'undefined' ? window : {});
  const cfg = ctx && ctx.AUTOGEST_GDRIVE_NATIVE_CONFIG;
  if (cfg && cfg.redirectUri && String(cfg.redirectUri).trim()) {
    return String(cfg.redirectUri).trim();
  }
  if (typeof localStorage !== 'undefined') {
    const stored = localStorage.getItem('autogest_gdrive_native_redirect_uri');
    if (stored && stored.trim()) return stored.trim();
  }
  return GDRIVE_NATIVE_OAUTH_REDIRECT_URI;
}

function base64UrlEncodeBytes(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function generatePkceCodeVerifier() {
  const bytes = new Uint8Array(48);
  crypto.getRandomValues(bytes);
  return base64UrlEncodeBytes(bytes);
}

async function generatePkceCodeChallenge(verifier) {
  const data = new TextEncoder().encode(String(verifier || ''));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64UrlEncodeBytes(new Uint8Array(digest));
}

function generateOAuthStateToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return base64UrlEncodeBytes(bytes);
}

function parseOAuthCallbackParams(rawUrl) {
  const out = {};
  if (!rawUrl) return out;
  try {
    const u = new URL(String(rawUrl));
    u.searchParams.forEach((v, k) => { out[k] = v; });
    if (u.hash && u.hash.length > 1) {
      const hp = new URLSearchParams(u.hash.slice(1));
      hp.forEach((v, k) => { if (!(k in out)) out[k] = v; });
    }
    return out;
  } catch (e) {
    const str = String(rawUrl);
    const qIdx = str.indexOf('?');
    if (qIdx !== -1) {
      const qs = str.slice(qIdx + 1).split('#')[0];
      new URLSearchParams(qs).forEach((v, k) => { out[k] = v; });
    }
    return out;
  }
}

function getPendingCapacitorOAuthSession() {
  if (_pendingCapacitorOAuth) return _pendingCapacitorOAuth;
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(GDRIVE_PKCE_PENDING_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.createdAt && (Date.now() - Number(parsed.createdAt)) < GDRIVE_PKCE_TTL_MS) {
          _pendingCapacitorOAuth = parsed;
          return parsed;
        }
        localStorage.removeItem(GDRIVE_PKCE_PENDING_KEY);
      }
    } catch (e) {}
  }
  return null;
}

function clearPendingCapacitorOAuthSession() {
  if (_capacitorCancelCheckTimer) {
    clearTimeout(_capacitorCancelCheckTimer);
    _capacitorCancelCheckTimer = null;
  }
  _pendingCapacitorOAuth = null;
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(GDRIVE_PKCE_PENDING_KEY);
  }
}

function _resolvePendingInteractiveAuth(tokenOrNull) {
  if (typeof _pendingGdriveInteractiveResolver === 'function') {
    const res = _pendingGdriveInteractiveResolver;
    _pendingGdriveInteractiveResolver = null;
    res(tokenOrNull || null);
  }
}

function cancelCapacitorGoogleDriveAuth(reason = 'cancelled_by_user', options = {}) {
  clearPendingCapacitorOAuthSession();
  if (typeof hideGoogleDriveProgressModal === 'function') {
    hideGoogleDriveProgressModal();
  }
  if (typeof window !== 'undefined') {
    window.gdrivePendingAuthCallback = null;
  }
  _resolvePendingInteractiveAuth(null);
  updateGoogleDriveFolderUI();
  if (options && options.errorMessage) {
    console.warn('[Capacitor OAuth] Cancelado/Error:', reason, options.errorMessage);
    if (typeof showToast === 'function') {
      showToast(options.errorMessage, 'warning');
    }
  }
  return { ok: false, cancelled: true, reason };
}

function scheduleCapacitorAuthCancellationCheck(delayMs = 1200, reason = 'browser_closed') {
  const pending = getPendingCapacitorOAuthSession();
  if (!pending || pending.exchanging) return;
  if (_capacitorCancelCheckTimer) clearTimeout(_capacitorCancelCheckTimer);
  _capacitorCancelCheckTimer = setTimeout(() => {
    const current = getPendingCapacitorOAuthSession();
    if (current && !current.exchanging) {
      cancelCapacitorGoogleDriveAuth(reason);
    }
  }, delayMs);
}

async function exchangeCapacitorOAuthCode({ code, codeVerifier, clientId, redirectUri }) {
  const body = new URLSearchParams({
    code: String(code),
    client_id: String(clientId),
    redirect_uri: String(redirectUri),
    code_verifier: String(codeVerifier),
    grant_type: 'authorization_code'
  });

  const res = await fetch(GDRIVE_TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data || !data.access_token) {
    const errMsg = (data && (data.error_description || data.error)) || `HTTP ${res.status}`;
    throw new Error('Error intercambiando código OAuth PKCE: ' + errMsg);
  }
  return data;
}

async function handleCapacitorOAuthRedirectUrl(rawUrl) {
  if (!rawUrl) return { handled: false };
  const urlStr = String(rawUrl);
  const isOAuthCallback =
    urlStr.startsWith('com.autogest.app:') ||
    (urlStr.startsWith('com.googleusercontent.apps.') && (urlStr.includes('oauth') || urlStr.includes('code=') || urlStr.includes('error=')));

  if (!isOAuthCallback) {
    return { handled: false };
  }

  if (_capacitorCancelCheckTimer) {
    clearTimeout(_capacitorCancelCheckTimer);
    _capacitorCancelCheckTimer = null;
  }

  try {
    const browserPlugin = typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
    if (browserPlugin && typeof browserPlugin.close === 'function') {
      browserPlugin.close().catch(() => {});
    }
  } catch (e) {}

  const params = parseOAuthCallbackParams(urlStr);
  const pending = getPendingCapacitorOAuthSession();

  if (params.error) {
    const isUserCancel = params.error === 'access_denied';
    return cancelCapacitorGoogleDriveAuth(
      isUserCancel ? 'cancelled_by_user' : String(params.error),
      isUserCancel ? {} : { errorMessage: 'Error de Google OAuth: ' + (params.error_description || params.error) }
    );
  }

  if (!pending || !params.code || !params.state || params.state !== pending.state) {
    return cancelCapacitorGoogleDriveAuth('invalid_state_or_missing_code', {
      errorMessage: 'La respuesta de autenticación de Google no es válida o ha expirado.'
    });
  }

  pending.exchanging = true;
  if (typeof updateGoogleDriveProgress === 'function' && document.getElementById('modal-gdrive-restore-progress')?.style.display === 'flex') {
    updateGoogleDriveProgress(20, 'Validando autorización con Google...', 'Obteniendo sesión segura para Google Drive...');
  }

  try {
    const tokenPayload = await exchangeCapacitorOAuthCode({
      code: params.code,
      codeVerifier: pending.codeVerifier,
      clientId: pending.clientId,
      redirectUri: pending.redirectUri
    });

    clearPendingCapacitorOAuthSession();
    await completeGoogleDriveAuthSuccess(
      tokenPayload.access_token,
      tokenPayload.expires_in || 3600,
      {
        source: 'capacitor',
        refreshToken: tokenPayload.refresh_token || '',
        nativeClientId: pending.clientId,
        triggerInitialSync: true
      }
    );
    _resolvePendingInteractiveAuth(tokenPayload.access_token);
    return {
      handled: true,
      ok: true,
      accessToken: tokenPayload.access_token,
      hasRefreshToken: Boolean(tokenPayload.refresh_token)
    };
  } catch (err) {
    return cancelCapacitorGoogleDriveAuth('token_exchange_failed', {
      errorMessage: err && err.message ? err.message : 'Error completando inicio de sesión con Google.'
    });
  }
}

function registerCapacitorOAuthListeners() {
  if (_capacitorOAuthListenersRegistered) return true;
  if (typeof window === 'undefined' || !window.Capacitor || !window.Capacitor.Plugins) return false;

  const plugins = window.Capacitor.Plugins;
  let attached = false;

  if (plugins.App && typeof plugins.App.addListener === 'function') {
    try {
      plugins.App.addListener('appUrlOpen', (event) => {
        if (event && event.url) {
          handleCapacitorOAuthRedirectUrl(event.url);
        }
      });
      plugins.App.addListener('appStateChange', (state) => {
        if (state && state.isActive) {
          scheduleCapacitorAuthCancellationCheck(1800, 'app_resumed_without_callback');
        }
      });
      attached = true;
    } catch (e) {
      console.warn('[Capacitor OAuth] Error registrando App listeners:', e);
    }
  }

  if (plugins.Browser && typeof plugins.Browser.addListener === 'function') {
    try {
      plugins.Browser.addListener('browserFinished', () => {
        scheduleCapacitorAuthCancellationCheck(1200, 'browser_closed');
      });
      attached = true;
    } catch (e) {
      console.warn('[Capacitor OAuth] Error registrando Browser listener:', e);
    }
  }

  if (attached) _capacitorOAuthListenersRegistered = true;
  return attached;
}

async function refreshCapacitorGoogleDriveToken(options = {}) {
  if (typeof localStorage === 'undefined') return null;
  const refreshToken = localStorage.getItem('autogest_gdrive_refresh_token');
  const clientId = localStorage.getItem('autogest_gdrive_native_client_id') || getNativeGoogleDriveClientId();
  if (!refreshToken || !clientId) {
    return null;
  }

  const body = new URLSearchParams({
    client_id: clientId,
    refresh_token: refreshToken,
    grant_type: 'refresh_token'
  });

  try {
    const res = await fetch(GDRIVE_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });
    const data = await res.json().catch(() => ({}));

    if (res.ok && data && data.access_token) {
      await completeGoogleDriveAuthSuccess(
        data.access_token,
        data.expires_in || 3600,
        {
          source: 'capacitor_refresh',
          refreshToken: data.refresh_token || refreshToken,
          nativeClientId: clientId,
          triggerInitialSync: false
        }
      );
      return data.access_token;
    }

    if (res.status === 400 || res.status === 401) {
      const errCode = data && data.error ? String(data.error) : '';
      if (errCode === 'invalid_grant' || errCode === 'invalid_client' || errCode === 'unauthorized_client') {
        localStorage.removeItem('autogest_gdrive_refresh_token');
      }
    }
    invalidateGoogleDriveToken({ markExpired: true });
    return null;
  } catch (err) {
    console.warn('[Capacitor OAuth] Error renovando refresh_token offline:', err);
    return null;
  }
}

async function startCapacitorGoogleDriveLogin(callback) {
  if (callback) {
    window.gdrivePendingAuthCallback = callback;
  }
  registerCapacitorOAuthListeners();

  const platform = getCapacitorPlatformName();
  const clientId = getNativeGoogleDriveClientId(platform);
  if (!clientId) {
    cancelCapacitorGoogleDriveAuth('missing_native_client_id');
    const platLabel = platform === 'ios' ? 'iOS' : 'Android';
    if (typeof alert === 'function') {
      alert(
        `⚠️ Falta configurar el ID de cliente OAuth nativo de ${platLabel} para Google Drive.\n\n` +
        `Crea un ID de cliente de ${platLabel} en Google Cloud Console para el paquete "com.autogest.app" y añádelo en www/sync.js (GDRIVE_NATIVE_${platform === 'ios' ? 'IOS' : 'ANDROID'}_CLIENT_ID).`
      );
    }
    return { ok: false, reason: 'missing_native_client_id' };
  }

  const redirectUri = getNativeGoogleDriveRedirectUri(clientId);
  const codeVerifier = generatePkceCodeVerifier();
  const codeChallenge = await generatePkceCodeChallenge(codeVerifier);
  const state = generateOAuthStateToken();

  const pendingSession = {
    state,
    codeVerifier,
    clientId,
    redirectUri,
    platform,
    createdAt: Date.now(),
    exchanging: false
  };
  _pendingCapacitorOAuth = pendingSession;
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(GDRIVE_PKCE_PENDING_KEY, JSON.stringify(pendingSession));
  }

  const authParams = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: GDRIVE_OAUTH_SCOPE,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state: state,
    access_type: 'offline',
    prompt: 'consent select_account'
  });
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${authParams.toString()}`;

  try {
    const browserPlugin = typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
    if (browserPlugin && typeof browserPlugin.open === 'function') {
      await browserPlugin.open({ url: authUrl, presentationStyle: 'popover' });
      return { ok: true, launched: 'capacitor_browser' };
    }
    await openExternalInSystemBrowser(authUrl);
    return { ok: true, launched: 'external_browser_fallback' };
  } catch (err) {
    return cancelCapacitorGoogleDriveAuth('browser_open_failed', {
      errorMessage: 'No se pudo abrir el navegador seguro para iniciar sesión en Google.'
    });
  }
}

function detectGoogleDriveDesktopRuntime(env) {
  const ctx = env || (typeof window !== 'undefined' ? window : {});
  const loc = ctx.location || {};
  const port = loc.port ? String(loc.port) : '';
  const hasRpcToken = Boolean(ctx && typeof ctx.__AUTOGEST_RPC_TOKEN__ === 'string' && ctx.__AUTOGEST_RPC_TOKEN__.trim().length > 0);
  const isElectron = port === '43210' || hasRpcToken;
  const isTauri = Boolean(
    ctx && (
      (ctx.__TAURI__ && typeof ctx.__TAURI__ === 'object') ||
      (ctx.__TAURI_INTERNALS__ && typeof ctx.__TAURI_INTERNALS__.invoke === 'function')
    )
  );
  const isCapacitorNative = isCapacitorNativeRuntime(ctx);
  return { isElectron, isTauri, isCapacitorNative, port };
}

async function openExternalInSystemBrowser(url) {
  if (!url) return false;
  try {
    if (typeof window !== 'undefined' && window.__TAURI__) {
      if (window.__TAURI__.opener && typeof window.__TAURI__.opener.openUrl === 'function') {
        await window.__TAURI__.opener.openUrl(url);
        return true;
      }
      if (window.__TAURI__.shell && typeof window.__TAURI__.shell.open === 'function') {
        await window.__TAURI__.shell.open(url);
        return true;
      }
      const invokeFn = (window.__TAURI__.core && typeof window.__TAURI__.core.invoke === 'function')
        ? window.__TAURI__.core.invoke.bind(window.__TAURI__.core)
        : (typeof window.__TAURI__.invoke === 'function' ? window.__TAURI__.invoke.bind(window.__TAURI__) : null);
      if (invokeFn) {
        try {
          await invokeFn('plugin:opener|open_url', { url });
          return true;
        } catch (e1) {
          try {
            await invokeFn('plugin:shell|open', { path: url });
            return true;
          } catch (e2) {}
        }
      }
    }
  } catch (e) {
    console.warn('Aviso abriendo URL en navegador del sistema Tauri:', e);
  }
  if (typeof window !== 'undefined' && typeof window.open === 'function') {
    window.open(url, '_blank', 'noopener');
    return true;
  }
  return false;
}

function _resolvePendingGdriveRefresh(tokenOrNull) {
  if (typeof _pendingGdriveRefreshResolver === 'function') {
    const res = _pendingGdriveRefreshResolver;
    _pendingGdriveRefreshResolver = null;
    res(tokenOrNull || null);
  }
}

async function completeGoogleDriveAuthSuccess(token, expiresInSec = 3600, options = {}) {
  const cleanToken = (typeof token === 'string') ? token.trim() : '';
  if (!cleanToken) return null;

  gdriveToken = cleanToken;
  if (typeof window !== 'undefined') {
    window.gdriveToken = cleanToken;
  }
  const expiresSecNum = Number(expiresInSec);
  const expiresInMs = (Number.isFinite(expiresSecNum) && expiresSecNum > 0 ? expiresSecNum : 3600) * 1000;
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('autogest_gdrive_token', cleanToken);
    localStorage.setItem('autogest_gdrive_expires_at', String(Date.now() + expiresInMs));
    localStorage.removeItem('autogest_gdrive_session_expired');
    localStorage.setItem('autogest_sync_provider', 'gdrive');
    if (options && typeof options.refreshToken === 'string' && options.refreshToken.trim()) {
      localStorage.setItem('autogest_gdrive_refresh_token', options.refreshToken.trim());
    }
    if (options && typeof options.nativeClientId === 'string' && options.nativeClientId.trim()) {
      localStorage.setItem('autogest_gdrive_native_client_id', options.nativeClientId.trim());
    }
  }
  _lastGdriveSilentRefreshAt = 0;

  if (typeof document !== 'undefined') {
    const syncSelect = document.getElementById('cfg-sync-provider');
    if (syncSelect) {
      syncSelect.value = 'gdrive';
      if (typeof toggleSyncProviderUI === 'function') toggleSyncProviderUI();
    }
    const cloudStatusEl = document.getElementById('cloud-sync-status');
    if (cloudStatusEl && cloudStatusEl.innerText.includes('expirada')) {
      cloudStatusEl.innerText = '✅ Sesión de Google Drive renovada';
    }
  }

  let activeProf = {};
  try {
    if (typeof getProfile === 'function' && typeof saveProfile === 'function') {
      const curProf = getProfile();
      curProf.syncProvider = 'gdrive';
      saveProfile(curProf);
      activeProf = curProf;
    }
  } catch (e) {
    console.warn('Error saving gdrive provider to profile:', e);
  }

  updateGoogleDriveFolderUI();
  if (typeof updateBackupHealthSemaphore === 'function') {
    updateBackupHealthSemaphore();
  }

  _resolvePendingGdriveRefresh(cleanToken);

  const hadPendingCallback = typeof window !== 'undefined' && typeof window.gdrivePendingAuthCallback === 'function';
  if (hadPendingCallback) {
    const cb = window.gdrivePendingAuthCallback;
    window.gdrivePendingAuthCallback = null;
    try { cb(cleanToken); } catch (e) { console.error('Error en gdrivePendingAuthCallback:', e); }
  }
  if (options && typeof options.onSuccess === 'function') {
    try { options.onSuccess(cleanToken); } catch (e) { console.error('Error en onSuccess Google Drive:', e); }
  }

  try {
    await ensureGoogleDriveProfileFolder(cleanToken);
    const activePid = getGoogleDriveActiveProfileId();
    const isSandbox = activePid === 'demo_sandbox_profile' || (activeProf && activeProf.isDemoSandbox);
    const shouldInitialSync = Boolean(options && options.triggerInitialSync) && !hadPendingCallback && !isSandbox;
    if (shouldInitialSync && typeof executeCollaborativeCloudSync === 'function' && typeof db !== 'undefined' && db) {
      await executeCollaborativeCloudSync({ silent: true });
    }
  } catch (err) {
    console.warn('Aviso preparando carpeta visible o sincronización tras login:', err);
  }

  return cleanToken;
}

function initGoogleDrive(onSuccess) {
  try {
    // Evaluar primero el token guardado sin marcar falso conectado si está caducado
    if (hasValidGoogleDriveToken()) {
      gdriveToken = getStoredGoogleDriveToken();
      if (typeof window !== 'undefined') window.gdriveToken = gdriveToken;
    } else {
      gdriveToken = null;
      if (typeof window !== 'undefined') window.gdriveToken = null;
    }
    updateGoogleDriveFolderUI();
    if (typeof updateBackupHealthSemaphore === 'function') {
      updateBackupHealthSemaphore();
    }

    if (isCapacitorNativeRuntime()) {
      registerCapacitorOAuthListeners();
      window.gdriveInitialized = true;
      return;
    }

    if (typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) {
      return;
    }

    gdriveClient = google.accounts.oauth2.initTokenClient({
      client_id: GDRIVE_CLIENT_ID,
      scope: GDRIVE_OAUTH_SCOPE,
      callback: (tokenResponse) => {
        if (tokenResponse && tokenResponse.access_token) {
          completeGoogleDriveAuthSuccess(
            tokenResponse.access_token,
            tokenResponse.expires_in || 3600,
            { source: 'gis', onSuccess, triggerInitialSync: false }
          );
        } else {
          _resolvePendingGdriveRefresh(null);
        }
      },
      error_callback: (err) => {
        console.warn('Google Identity Services error_callback:', err);
        _resolvePendingGdriveRefresh(null);
        if (err && (err.type === 'popup_failed_to_open' || err.type === 'popup_closed')) {
          const rt = detectGoogleDriveDesktopRuntime();
          if (rt.isTauri && typeof window !== 'undefined' && window.gdrivePendingAuthCallback) {
            const fallbackUrl = buildGoogleDriveDesktopOAuthUrl(rt);
            if (fallbackUrl) openExternalInSystemBrowser(fallbackUrl);
          }
        }
      }
    });
    window.gdriveInitialized = true;
  } catch (e) {
    console.error('Google Drive init error', e);
  }
}

function buildGoogleDriveDesktopOAuthUrl(runtime = null) {
  const rt = runtime || detectGoogleDriveDesktopRuntime();
  if (rt.isElectron) {
    const redirectUri = 'http://localhost:43210/oauth2callback';
    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GDRIVE_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${encodeURIComponent(GDRIVE_OAUTH_SCOPE)}`;
  }
  if (rt.isTauri) {
    return 'https://autogest-v3.netlify.app/';
  }
  return '';
}

async function ensureValidGoogleDriveToken(options = {}) {
  const interactive = !!(options && options.interactive);
  const forceRefresh = !!(options && options.forceRefresh);

  if (hasValidGoogleDriveToken()) {
    const valid = getStoredGoogleDriveToken();
    gdriveToken = valid;
    if (typeof window !== 'undefined') window.gdriveToken = valid;
    return valid;
  }

  if (_gdriveRefreshPromise) {
    return await _gdriveRefreshPromise;
  }

  const runtime = detectGoogleDriveDesktopRuntime();

  if (!interactive) {
    const now = Date.now();
    const hasNativeRefresh = typeof localStorage !== 'undefined' && Boolean(localStorage.getItem('autogest_gdrive_refresh_token'));

    // En Capacitor nativo (o cuando existe refresh_token offline), renovar silenciosamente vía OAuth2 token endpoint sin WebView popup
    if (runtime.isCapacitorNative || hasNativeRefresh) {
      if (!hasNativeRefresh) {
        invalidateGoogleDriveToken({ markExpired: true });
        return null;
      }
      if (!forceRefresh && (now - _lastGdriveSilentRefreshAt) < GDRIVE_SILENT_REFRESH_COOLDOWN_MS) {
        return null;
      }
      _lastGdriveSilentRefreshAt = now;
      _gdriveRefreshPromise = refreshCapacitorGoogleDriveToken({ forceRefresh }).finally(() => {
        _gdriveRefreshPromise = null;
      });
      return await _gdriveRefreshPromise;
    }

    // En Electron (sin GIS popup en WebView) o sin cooldown disponible, no entrar en bucles
    if (!forceRefresh && (now - _lastGdriveSilentRefreshAt) < GDRIVE_SILENT_REFRESH_COOLDOWN_MS) {
      return null;
    }

    if (!runtime.isElectron && (!gdriveClient || typeof gdriveClient.requestAccessToken !== 'function')) {
      if (typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) {
        await ensureGoogleIdentityLoaded();
      }
      if (typeof google !== 'undefined' && google.accounts && google.accounts.oauth2) {
        initGoogleDrive();
      }
    }

    if (runtime.isElectron || !gdriveClient || typeof gdriveClient.requestAccessToken !== 'function') {
      invalidateGoogleDriveToken({ markExpired: true });
      return null;
    }

    _lastGdriveSilentRefreshAt = now;
    _gdriveRefreshPromise = new Promise((resolve) => {
      let settled = false;
      const finish = (tok) => {
        if (settled) return;
        settled = true;
        clearTimeout(timerId);
        _pendingGdriveRefreshResolver = null;
        _gdriveRefreshPromise = null;
        if (!tok) {
          invalidateGoogleDriveToken({ markExpired: true });
        }
        resolve(tok || null);
      };
      const timerId = setTimeout(() => finish(null), GDRIVE_SILENT_REFRESH_TIMEOUT_MS);
      _pendingGdriveRefreshResolver = finish;
      try {
        gdriveClient.requestAccessToken({ prompt: '' });
      } catch (e) {
        console.warn('Error lanzando refresh silencioso de Google Drive:', e);
        finish(null);
      }
    });

    return await _gdriveRefreshPromise;
  }

  // Modo interactivo
  return await new Promise((resolve) => {
    let settled = false;
    const timerId = setTimeout(() => {
      if (!settled) {
        settled = true;
        _pendingGdriveInteractiveResolver = null;
        resolve(null);
      }
    }, 120000);
    _pendingGdriveInteractiveResolver = (tok) => {
      if (!settled) {
        settled = true;
        clearTimeout(timerId);
        _pendingGdriveInteractiveResolver = null;
        resolve(tok || null);
      }
    };
    loginGoogleDrive((tok) => {
      if (!settled) {
        settled = true;
        clearTimeout(timerId);
        _pendingGdriveInteractiveResolver = null;
        resolve(tok || null);
      }
    });
  });
}

function loginGoogleDrive(callback) {
  if (callback) {
    window.gdrivePendingAuthCallback = callback;
  }

  if (isCapacitorNativeRuntime()) {
    startCapacitorGoogleDriveLogin(callback);
    return;
  }

  if (!window.gdriveInitialized || !gdriveClient) {
    initGoogleDrive(callback);
  }

  const runtime = detectGoogleDriveDesktopRuntime();

  if (runtime.isElectron) {
    const authUrl = buildGoogleDriveDesktopOAuthUrl(runtime);
    openExternalInSystemBrowser(authUrl);
    return;
  }

  if (gdriveClient && typeof gdriveClient.requestAccessToken === 'function') {
    gdriveClient.requestAccessToken();
    return;
  }

  ensureGoogleIdentityLoaded().then((loaded) => {
    if (loaded) {
      initGoogleDrive(callback);
    }
    if (gdriveClient && typeof gdriveClient.requestAccessToken === 'function') {
      gdriveClient.requestAccessToken();
    } else if (runtime.isTauri) {
      hideGoogleDriveProgressModal();
      const fallbackUrl = buildGoogleDriveDesktopOAuthUrl(runtime);
      openExternalInSystemBrowser(fallbackUrl);
      if (typeof showToast === 'function') {
        showToast('Abriendo navegador del sistema para autenticación con Google Drive.', 'info');
      }
    } else {
      hideGoogleDriveProgressModal();
      alert('No se ha podido inicializar la conexión con Google. Asegúrate de tener conexión a Internet.');
    }
  }).catch(() => {
    hideGoogleDriveProgressModal();
    alert('No se ha podido inicializar la conexión con Google. Asegúrate de tener conexión a Internet.');
  });
}

/**
 * [W-04] Derecho de Supresión RGPD (Art. 17):
 * Purga de forma irreversible las copias cifradas alojadas en Google Drive
 * (tanto carpeta visible del perfil como appDataFolder legacy) antes de revocar la sesión local.
 */
async function deleteRemoteGoogleDriveBackups(options = {}) {
  const interactive = options && options.interactive === true;
  const skipConfirm = options && options.skipConfirm === true;
  const revokeAfter = options && options.revokeAfter === true;

  const token = gdriveToken || localStorage.getItem('autogest_gdrive_token');
  if (!token) {
    if (interactive) {
      alert('No hay ninguna sesión activa de Google Drive para eliminar copias remotas.');
    }
    return { ok: false, deletedCount: 0, reason: 'no_token' };
  }

  if (interactive && !skipConfirm) {
    const confirmed = confirm(
      '🗑️ Derecho de Supresión RGPD (Art. 17):\n\n' +
      '¿Confirmas la eliminación definitiva de todas tus copias de seguridad cifradas alojadas en tu Google Drive?\n\n' +
      'Tus datos locales en este dispositivo NO se borrarán.'
    );
    if (!confirmed) {
      return { ok: false, deletedCount: 0, reason: 'cancelled' };
    }
  }

  let deletedCount = 0;
  try {
    // 1. Si hay carpeta visible vinculada al perfil activo, eliminarla
    const savedFolderId = getSavedGoogleDriveFolderId();
    if (savedFolderId) {
      const delFolderRes = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(savedFolderId)}?supportsAllDrives=true`, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (delFolderRes && (delFolderRes.ok || delFolderRes.status === 204 || delFolderRes.status === 404)) {
        deletedCount++;
      }
      saveGoogleDriveFolderId('');
    }

    // 2. Purgar también copias de appDataFolder (compatibilidad W-04 y usuarios legacy)
    const listUrl = 'https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,name)';
    const searchRes = await fetch(listUrl, {
      method: 'GET',
      headers: { 'Authorization': 'Bearer ' + token }
    });

    if (!searchRes.ok && deletedCount === 0) {
      throw new Error('Error consultando copias en Google Drive (' + searchRes.status + ')');
    }

    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const files = (searchData && Array.isArray(searchData.files)) ? searchData.files : [];

      for (const file of files) {
        if (!file || !file.id) continue;
        const delRes = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}`, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + token }
        });
        if (delRes.ok || delRes.status === 204 || delRes.status === 404) {
          deletedCount++;
        }
      }
    }

    localStorage.removeItem('autogest_last_sync');
    if (typeof updateBackupHealthSemaphore === 'function') {
      updateBackupHealthSemaphore();
    }

    if (revokeAfter) {
      await logoutGoogleDrive({ skipRemoteCheck: true });
    }

    if (interactive) {
      alert(
        deletedCount > 0
          ? `✅ Se han eliminado permanentemente ${deletedCount} elemento(s) de copia cifrada de tu Google Drive (RGPD Art. 17).`
          : '✅ No se encontraron copias almacenadas en Google Drive.'
      );
    }

    return { ok: true, deletedCount };
  } catch (err) {
    console.error('[W-04] Error eliminando copias remotas en Google Drive:', err);
    if (interactive) {
      alert('No se pudieron eliminar las copias remotas de Google Drive: ' + err.message);
    }
    return { ok: false, deletedCount, error: err.message };
  }
}

async function logoutGoogleDrive(options = {}) {
  const skipRemoteCheck = options && options.skipRemoteCheck === true;
  const forceDeleteRemote = options && options.deleteRemote === true;
  const chkDeleteRemote = document.getElementById('chk-gdrive-delete-remote');
  const shouldPurgeRemote = !skipRemoteCheck && (forceDeleteRemote || (chkDeleteRemote && chkDeleteRemote.checked));

  if (shouldPurgeRemote) {
    await deleteRemoteGoogleDriveBackups({
      interactive: false,
      skipConfirm: true,
      revokeAfter: false
    });
  }

  if (chkDeleteRemote) chkDeleteRemote.checked = false;
  _lastGdriveSilentRefreshAt = 0;
  clearPendingCapacitorOAuthSession();
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('autogest_gdrive_refresh_token');
    localStorage.removeItem('autogest_gdrive_native_client_id');
  }
  invalidateGoogleDriveToken({ markExpired: false });
}

// Common Cloud Sync Logic

function getCloudEncryptionKey(interactive = false) {
  let pin = (typeof getAppActivePin === 'function') ? getAppActivePin() : (sessionStorage.getItem('autogest_session_pin') || localStorage.getItem('autogest_pin'));
  if (pin && pin !== 'undefined' && pin !== 'null' && pin.trim() !== '') {
    return pin.trim();
  }
  if (interactive) {
    const userPin = prompt('🔒 Seguridad RGPD / Cifrado en la Nube:\n\nIntroduce un PIN o contraseña robusta para cifrar tus datos antes de sincronizarlos en la nube (necesitarás esta misma clave para restaurarlos en otro dispositivo):');
    if (userPin && userPin.trim() !== '') {
      sessionStorage.setItem('autogest_session_pin', userPin.trim());
      return userPin.trim();
    }
    throw new Error('Sincronización cancelada: configura un PIN o contraseña para cifrar los backups en la nube.');
  }
  console.warn('[AUTOGEST Security] Cifrado cloud omitido: no hay PIN activo para derivar una clave segura.');
  return null;
}

async function resolveInteractiveCloudEncryptionKey() {
  const existing = getCloudEncryptionKey(false);
  if (existing) return existing;
  const userPin = typeof agPrompt === 'function'
    ? await agPrompt('🔒 Seguridad RGPD / Cifrado en la Nube:\n\nIntroduce un PIN o contraseña robusta para cifrar tus datos antes de sincronizarlos en la nube (necesitarás esta misma clave para restaurarlos en otro dispositivo):', '', { title: 'Cifrado en la Nube', inputType: 'password' })
    : prompt('🔒 Seguridad RGPD / Cifrado en la Nube:\n\nIntroduce un PIN o contraseña robusta para cifrar tus datos antes de sincronizarlos en la nube (necesitarás esta misma clave para restaurarlos en otro dispositivo):');
  if (userPin && userPin.trim() !== '') {
    sessionStorage.setItem('autogest_session_pin', userPin.trim());
    return userPin.trim();
  }
  throw new Error('Sincronización cancelada: configura un PIN o contraseña para cifrar los backups en la nube.');
}

async function prepareBackupData() {
  if (typeof db === 'undefined' || !db) {
    await initDB();
  } else {
    try {
      db.transaction(['documentos'], 'readonly');
    } catch(e) {
      console.warn("DB connection lost, reconnecting...");
      await initDB();
    }
  }
  
  const activeId = (typeof getActiveProfileId === 'function') ? getActiveProfileId() : (localStorage.getItem('autogest_active_profile_id') || 'legacy');
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const docs = await getAllFromDB();
  const gastos = await getAllGastosFromDB();
  const recurrentes = await getAllRecurrentesFromDB();
  let productos = [];
  try { productos = await getAllProductosFromDB(); } catch(e){}
  let activos = [];
  try { activos = await getAllActivosFromDB(); } catch(e){}
  let clientes = [];
  try { clientes = await getAllClientesFromDB(); } catch(e){}
  let proveedores = [];
  try { proveedores = await getAllProveedoresFromDB(); } catch(e){}
  let contratos = [];
  try { contratos = await getAllContratosFromDB(); } catch(e){}
  const fiscalState = typeof collectProfileFiscalStorage === 'function' ? collectProfileFiscalStorage(activeId) : null;
  const deletedTombstones = typeof getDeletedTombstones === 'function' ? getDeletedTombstones(activeId) : [];
  
  return {
    version: '2.0',
    profileId: activeId,
    timestamp: Date.now(),
    docs: docs,
    gastos: gastos,
    recurrentes: recurrentes,
    productos: productos,
    activos: activos,
    clientes: clientes,
    proveedores: proveedores,
    contratos: contratos,
    profile: prof,
    fiscalState: fiscalState,
    deletedTombstones: deletedTombstones
  };
}

let autoSyncTimeout = null;
let isCollaborativeSyncInProgress = false;

/**
 * [Fase 2 Multiusuario] Ciclo atómico Pull -> Merge -> Push:
 * Antes de subir cambios a Google Drive o WebDAV, comprueba si otro socio o el contable
 * ha subido cambios recientes, los descarga, fusiona sin pérdidas (respetando Tombstones
 * e inmutabilidad Veri*Factu) y sube el snapshot consolidado.
 */
async function executeCollaborativeCloudSync(options = {}) {
  if (isCollaborativeSyncInProgress) return { status: 'busy' };
  isCollaborativeSyncInProgress = true;
  try {
    const localData = await prepareBackupData();
    let remoteFile = null;
    try {
      remoteFile = await downloadFromCloud();
    } catch (dlErr) {
      if (dlErr && (dlErr.isGoogleDriveAuthError || dlErr.status === 401)) {
        throw dlErr;
      }
      console.warn('[CollaborativeSync] No se pudo leer archivo remoto previo, procediendo a subida directa:', dlErr);
    }

    if (!remoteFile || !remoteFile.data) {
      await uploadToCloud(localData);
      localStorage.setItem('autogest_last_sync', String(Date.now()));
      return { status: 'uploaded_initial', merged: false, data: localData };
    }

    // Desencriptar o parsear el snapshot remoto
    let decryptedStr = null;
    const rawRemoteStr = String(remoteFile.data).trim();
    if (rawRemoteStr.startsWith('{')) {
      decryptedStr = rawRemoteStr;
    } else {
      const pin = getCloudEncryptionKey(false);
      const candidateKeys = [pin, 'undefined', 'autogest_local_default_key'];
      for (const k of candidateKeys) {
        if (!k) continue;
        try {
          const attempt = await decryptData(rawRemoteStr, k);
          if (attempt && attempt.trim().startsWith('{')) {
            decryptedStr = attempt;
            break;
          }
        } catch (err) {}
      }
    }

    if (!decryptedStr) {
      console.warn('[CollaborativeSync] No se pudo descifrar el snapshot remoto con las claves activas; se aborta sobrescritura para proteger datos del equipo.');
      return { status: 'skipped_undecryptable', merged: false };
    }

    const remoteData = JSON.parse(decryptedStr);
    const mergedData = mergeSnapshots(localData, remoteData);

    // Aplicar localmente el estado fusionado sin disparar bucle recursivo
    await importBackupData(mergedData);
    await uploadToCloud(mergedData);

    localStorage.setItem('autogest_last_sync', String(Date.now()));
    if (typeof updateDashboard === 'function') {
      try { await updateDashboard(); } catch (e) {}
    }
    if (typeof renderTeamMembersConfigUI === 'function') {
      try { renderTeamMembersConfigUI(); } catch (e) {}
    }
    if (typeof renderSifIntegrityPanel === 'function') {
      try { await renderSifIntegrityPanel(); } catch (e) {}
    }

    const hasSifDrafts = Array.isArray(mergedData.docs) && mergedData.docs.some(d => d && d.isSifDraft === true);
    if (hasSifDrafts && !(options && options.skipConflictModal) && typeof openSifSplitDiffModal === 'function') {
      try { await openSifSplitDiffModal(); } catch (e) {}
    }

    return { status: 'merged_and_synced', merged: true, data: mergedData, hasSifDrafts };
  } finally {
    isCollaborativeSyncInProgress = false;
  }
}

function isUserActivelyEditingInUI() {
  if (typeof document === 'undefined') return false;
  const checkVisibleOpen = (id) => {
    const el = document.getElementById(id);
    if (!el) return false;
    if (el.classList.contains('active') || el.classList.contains('v2-open') || el.classList.contains('open')) return true;
    const inlineDisp = el.style && el.style.display;
    if (inlineDisp && inlineDisp !== 'none') return true;
    return false;
  };
  const blockingIds = [
    'view-editor',
    'view-profile-wizard',
    'modal-crm-edit-gasto',
    'modal-contrato-editor',
    'modal-activo',
    'modal-master-vehiculo',
    'modal-master-inmueble',
    'modal-master-empleado',
    'modal-rectify-assistant',
    'modal-registrar-anticipo',
    'modal-sync-conflict',
    'modal-sif-split-diff',
    'modal-crm-profile'
  ];
  if (blockingIds.some(checkVisibleOpen)) {
    return true;
  }
  const activeEl = document.activeElement;
  if (activeEl && activeEl !== document.body && typeof activeEl.matches === 'function') {
    if (activeEl.matches('input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="search"]), textarea, select, [contenteditable="true"]')) {
      if (!activeEl.disabled && !activeEl.readOnly && !activeEl.classList.contains('search-input')) {
        return true;
      }
    }
  }
  return false;
}

async function maybeAutoPullFromCloud(options = {}) {
  if (typeof window !== 'undefined' && window.isImportingBackupData) {
    return { skipped: true, reason: 'importing' };
  }
  if (isCollaborativeSyncInProgress) {
    return { skipped: true, reason: 'busy' };
  }

  const activeProfileId = (typeof getActiveProfileId === 'function')
    ? getActiveProfileId()
    : (typeof localStorage !== 'undefined' ? (localStorage.getItem('autogest_active_profile_id') || 'legacy') : 'legacy');
  const prof = (typeof getProfile === 'function') ? getProfile() : {};
  if (activeProfileId === 'demo_sandbox_profile' || (prof && prof.isDemoSandbox)) {
    return { skipped: true, reason: 'demo_sandbox' };
  }

  const provider = prof.syncProvider || (typeof localStorage !== 'undefined' ? localStorage.getItem('autogest_sync_provider') : null) || 'none';
  const autoSyncEnabled = (prof.cloudAutoSync !== undefined && prof.cloudAutoSync !== null)
    ? !!prof.cloudAutoSync
    : (typeof localStorage !== 'undefined' && localStorage.getItem('autogest_cloud_auto_sync') === 'true');

  if (provider !== 'gdrive' || !autoSyncEnabled) {
    return { skipped: true, reason: 'auto_sync_disabled' };
  }

  if (isUserActivelyEditingInUI()) {
    return { skipped: true, reason: 'editing_open' };
  }

  if (!hasValidGoogleDriveToken()) {
    const hasNativeRefresh = typeof localStorage !== 'undefined' && Boolean(localStorage.getItem('autogest_gdrive_refresh_token'));
    if (isCapacitorNativeRuntime() || hasNativeRefresh) {
      const renewed = await ensureValidGoogleDriveToken({ interactive: false });
      if (!renewed) {
        if (isGoogleDriveSessionExpired()) {
          notifyGoogleDriveAuthExpiredUI();
        }
        return { skipped: true, reason: 'token_invalid_or_expired' };
      }
    } else {
      if (isGoogleDriveSessionExpired()) {
        notifyGoogleDriveAuthExpiredUI();
      }
      return { skipped: true, reason: 'token_invalid_or_expired' };
    }
  }

  const bypassCooldown = Boolean(options && options.bypassCooldown);
  const now = Date.now();
  if (!bypassCooldown && (now - _lastAutoPullAt) < AUTO_PULL_COOLDOWN_MS) {
    return { skipped: true, reason: 'cooldown' };
  }
  if (bypassCooldown && _lastAutoPullProfileId === activeProfileId && (now - _lastAutoPullAt) < 2000) {
    return { skipped: true, reason: 'dedup_boot' };
  }

  _lastAutoPullAt = now;
  _lastAutoPullProfileId = activeProfileId;

  try {
    const syncResult = await executeCollaborativeCloudSync({
      silent: true,
      skipConflictModal: Boolean(options && options.skipConflictModal)
    });
    const statusEl = typeof document !== 'undefined' ? document.getElementById('cloud-sync-status') : null;
    if (statusEl && syncResult && syncResult.status !== 'busy') {
      const modeLabel = syncResult.merged ? 'Pull+Merge' : 'Auto Pull';
      statusEl.innerText = `Última sincronización (${modeLabel}): ` + new Date().toLocaleString();
    }
    return { skipped: false, ok: true, result: syncResult };
  } catch (err) {
    if (err && (err.isGoogleDriveAuthError || err.status === 401)) {
      notifyGoogleDriveAuthExpiredUI();
    } else {
      console.warn('[AutoPull] Aviso sincronizando al recuperar foco o cargar perfil:', err);
    }
    return { skipped: false, ok: false, error: err && err.message ? err.message : String(err) };
  }
}

async function triggerAutoCloudSync() {
  if (typeof window !== 'undefined' && (window.isImportingBackupData || isCollaborativeSyncInProgress)) {
    return;
  }
  const activeProfileId = localStorage.getItem('autogest_active_profile_id');
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  if (activeProfileId === 'demo_sandbox_profile' || (prof && prof.isDemoSandbox)) {
    return;
  }
  if (typeof markDatabaseMutation === 'function') {
    markDatabaseMutation();
  }
  const autoSyncEnabled = (prof.cloudAutoSync !== undefined && prof.cloudAutoSync !== null)
    ? !!prof.cloudAutoSync
    : (localStorage.getItem('autogest_cloud_auto_sync') === 'true');
  const provider = prof.syncProvider || localStorage.getItem('autogest_sync_provider') || 'none';
  
  if (!autoSyncEnabled || provider === 'none') return;
  if (provider === 'gdrive') {
    const hasTok = Boolean(getStoredGoogleDriveToken());
    if (!hasTok && !isGoogleDriveSessionExpired()) return;
  }

  if (autoSyncTimeout) clearTimeout(autoSyncTimeout);
  
  autoSyncTimeout = setTimeout(async () => {
    try {
      console.log('🔄 Ejecutando sincronización colaborativa (Pull -> Merge -> Push) en segundo plano...');
      const syncResult = await executeCollaborativeCloudSync({ silent: true });
      
      const statusEl = document.getElementById('cloud-sync-status');
      if (statusEl) {
        const modeLabel = syncResult && syncResult.merged ? 'Auto Pull+Merge+Push' : 'Auto';
        statusEl.innerText = `Última sincronización (${modeLabel}): ` + new Date().toLocaleString();
      }
      localStorage.setItem('autogest_last_sync', Date.now());
      console.log('✅ Sincronización colaborativa automática completada.');
    } catch (e) {
      console.error('❌ Error en sincronización automática:', e);
      if (e && (e.isGoogleDriveAuthError || e.status === 401)) {
        notifyGoogleDriveAuthExpiredUI();
      } else {
        const statusEl = document.getElementById('cloud-sync-status');
        if (statusEl) {
          statusEl.innerText = '⚠️ Error en sincronización automática: ' + (e && e.message ? e.message : 'Error de red');
        }
        if (typeof updateBackupHealthSemaphore === 'function') {
          updateBackupHealthSemaphore();
        }
      }
    }
  }, 3000); // Wait 3 seconds to batch rapid saves
}

async function testCloudConnection() {
  const provider = document.getElementById('cfg-sync-provider').value;
  try {
    if (provider === 'webdav') {
      const url = document.getElementById('cfg-webdav-url').value;
      const user = document.getElementById('cfg-webdav-user').value;
      const pass = document.getElementById('cfg-webdav-pass').value;
      
      const response = await fetch(url, {
        method: 'PROPFIND',
        headers: {
          'Authorization': 'Basic ' + btoa(user + ':' + pass),
          'Depth': '0'
        }
      });
      if(response.ok || response.status === 207) {
        alert('✅ Conexión WebDAV exitosa.');
      } else {
        alert('❌ Error de conexión WebDAV: ' + response.status);
      }
    } else if (provider === 'gdrive') {
      const token = await ensureValidGoogleDriveToken({ interactive: false });
      if (!token) throw new Error('No estás conectado a Google Drive o tu sesión ha caducado');
      const folderInfo = await ensureGoogleDriveProfileFolder(token);
      if (folderInfo && folderInfo.folderId) {
        alert(`✅ Conexión a Google Drive exitosa.\n\n📂 Carpeta vinculada: ${folderInfo.folderName}`);
      } else {
        alert('❌ Error de conexión a Drive.');
      }
    }
  } catch(e) {
    alert('❌ Error de conexión: ' + e.message);
  }
}

async function manualCloudSync() {
  const btn = document.querySelector('#sync-common-settings .primary');
  if(!btn) return;
  const ogText = btn.innerText;
  btn.innerText = '⏳ Sincronizando...';
  
  try {
    const pin = await resolveInteractiveCloudEncryptionKey();
    const cloudFile = await downloadFromCloud();
    const localData = await prepareBackupData();
    const localLastModified = localData.timestamp || Date.now();
    
    if (!cloudFile) {
      await uploadToCloud(localData);
      alert('Sincronización inicial completada (Subida a la nube).');
    } else {
      let decryptedStr = null;
      const candidateKeys = [pin, 'undefined', 'autogest_local_default_key'];
      for (const k of candidateKeys) {
        if (!k) continue;
        try {
          const attempt = await decryptData(cloudFile.data, k);
          if (attempt && attempt.trim().startsWith('{')) {
            decryptedStr = attempt;
            break;
          }
        } catch(err) {}
      }
      if (!decryptedStr) {
        const manualPin = typeof agPrompt === 'function'
          ? await agPrompt('🔒 Introduce el PIN o contraseña con el que se cifró la copia en la nube:', '', { title: 'Descifrar copia en la nube', inputType: 'password' })
          : prompt('🔒 Introduce el PIN o contraseña con el que se cifró la copia en la nube:');
        if (!manualPin) throw new Error('Se requiere el PIN para descifrar la copia en la nube.');
        decryptedStr = await decryptData(cloudFile.data, manualPin.trim());
      }
      const cloudData = JSON.parse(decryptedStr);
      const cloudLastModified = cloudFile.timestamp || 0;
      
      if (Math.abs(cloudLastModified - localLastModified) < 5000) {
        alert('Todo está sincronizado.');
      } else {
        window.currentSyncConflict = { localData, cloudData, cloudLastModified, localLastModified };
        const modal = document.getElementById('modal-sync-conflict');
        modal.style.display = 'flex';
        modal.classList.add('active');
      }
    }
    
    document.getElementById('cloud-sync-status').innerText = 'Última sincronización: ' + new Date().toLocaleString();
    localStorage.setItem('autogest_last_sync', Date.now());
  } catch(e) {
    console.error('Sync Error', e);
    alert('Error en la sincronización: ' + e.message);
  } finally {
    btn.innerText = ogText;
  }
}

/**
 * Fusión determinista y segura de dos snapshots (local y remoto) sin pérdida de datos.
 * Aplica unión de conjuntos por id, preservación inmutable de facturas selladas con sifHash,
 * y resolución Last-Write-Wins (LWW) en el resto de entidades.
 * 
 * @param {Object} localData - Snapshot local de la base de datos
 * @param {Object} remoteData - Snapshot remoto/nube de la base de datos
 * @returns {Object} Snapshot consolidado fusionado
 */
function mergeSnapshots(localData, remoteData) {
  localData = (localData && typeof localData === 'object') ? localData : {};
  remoteData = (remoteData && typeof remoteData === 'object') ? remoteData : {};

  // Función auxiliar para extraer timestamp numérico fiable
  function getItemTimestamp(item) {
    if (!item || typeof item !== 'object') return 0;
    const candidates = [
      item.updatedAt,
      item.lastModified,
      item.timestamp,
      item.fechaModificacion,
      item.fechaActualizacion,
      item.createdAt,
      item.fechaCreacion,
      item.fecha,
      item.date
    ];
    for (const val of candidates) {
      if (val !== undefined && val !== null) {
        if (typeof val === 'number' && !isNaN(val) && val > 0) return val;
        const parsed = new Date(val).getTime();
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
    }
    return 0;
  }

  // Función auxiliar para detectar facturas selladas legalmente (inmutables)
  function isFacturaSellada(item) {
    if (!item || typeof item !== 'object') return false;
    if (item.isSifDraft === true) return false;
    const isDocFactura = (item.type === 'factura' || item.tipo === 'factura');
    return isDocFactura && !!(item.sifHash || item.hash || item.qr || item.selloVerifactu);
  }

  function convertSealedDocToSifDraft(doc, reason = 'divergent_chain_tip') {
    const draft = { ...doc };
    draft.isSifDraft = true;
    draft.sifConflictReason = reason;
    if (doc.num !== undefined && doc.num !== null) draft.conflictOriginalNum = doc.num;
    if (doc.hash || doc.sifHash) draft.conflictOriginalHash = doc.hash || doc.sifHash;
    if (doc.prevHash) draft.conflictOriginalPrevHash = doc.prevHash;
    delete draft.hash;
    delete draft.prevHash;
    delete draft.sifHash;
    delete draft.qr;
    delete draft.selloVerifactu;
    delete draft.id;
    return draft;
  }

  // Función auxiliar para extraer clave primaria de un registro
  function getItemKey(item, storeName) {
    if (!item || typeof item !== 'object') return null;
    if (item.id !== undefined && item.id !== null && String(item.id).trim() !== '') {
      return String(item.id);
    }
    if (storeName === 'docs') {
      const type = item.type || item.tipo || 'doc';
      const num = item.num || item.numero || '';
      const fecha = item.fecha || item.fechaEmision || '';
      if (num) return `${type}_${num}_${fecha}`;
    } else if (storeName === 'clientes' || storeName === 'proveedores') {
      const nif = (item.nif || item.cif || item.dni || '').trim().toUpperCase();
      if (nif) return `${storeName}_${nif}`;
      const email = (item.email || '').trim().toLowerCase();
      if (email) return `${storeName}_${email}`;
      const nombre = (item.nombre || item.name || '').trim().toLowerCase();
      if (nombre) return `${storeName}_${nombre}`;
    } else if (storeName === 'productos') {
      const ref = (item.ref || item.codigo || item.sku || '').trim().toUpperCase();
      if (ref) return `prod_${ref}`;
      const nombre = (item.nombre || item.name || '').trim().toLowerCase();
      if (nombre) return `prod_${nombre}`;
    } else if (storeName === 'activos') {
      const ref = (item.ref || item.codigo || item.nombre || '').trim().toUpperCase();
      if (ref) return `activo_${ref}`;
    } else if (storeName === 'contratos') {
      const num = (item.num || item.numero || item.codigo || '').trim();
      if (num) return `contrato_${num}`;
    }
    return item._uuid || item.uuid || JSON.stringify(item);
  }

  // Consolidar Tombstones (borrado lógico multiusuario) de local y remote
  const rawTombstonesL = Array.isArray(localData.deletedTombstones) ? localData.deletedTombstones : [];
  const rawTombstonesR = Array.isArray(remoteData.deletedTombstones) ? remoteData.deletedTombstones : [];
  const inlineTombstones = [];

  const collectInlineTombstones = (list, storeName) => {
    if (!Array.isArray(list)) return;
    for (const it of list) {
      if (it && typeof it === 'object' && it._deleted === true) {
        if (storeName === 'docs' && isFacturaSellada(it)) continue;
        inlineTombstones.push({
          store: storeName,
          id: (it.id !== undefined && it.id !== null) ? String(it.id) : '',
          semanticKey: getItemKey(it, storeName) || '',
          deletedAt: Number(it.deletedAt || it.updatedAt || it.timestamp || Date.now()),
          deletedBy: it.deletedBy || it.updatedBy || null,
          summary: it.deletedSummary || `Baja en ${storeName}`
        });
      }
    }
  };

  collectInlineTombstones(localData.docs || localData.documentos, 'docs');
  collectInlineTombstones(remoteData.docs || remoteData.documentos, 'docs');
  collectInlineTombstones(localData.gastos, 'gastos');
  collectInlineTombstones(remoteData.gastos, 'gastos');
  collectInlineTombstones(localData.recurrentes, 'recurrentes');
  collectInlineTombstones(remoteData.recurrentes, 'recurrentes');
  collectInlineTombstones(localData.productos, 'productos');
  collectInlineTombstones(remoteData.productos, 'productos');
  collectInlineTombstones(localData.activos, 'activos');
  collectInlineTombstones(remoteData.activos, 'activos');
  collectInlineTombstones(localData.clientes, 'clientes');
  collectInlineTombstones(remoteData.clientes, 'clientes');
  collectInlineTombstones(localData.proveedores, 'proveedores');
  collectInlineTombstones(remoteData.proveedores, 'proveedores');
  collectInlineTombstones(localData.contratos, 'contratos');
  collectInlineTombstones(remoteData.contratos, 'contratos');

  const mergedTombstones = (typeof mergeDeletedTombstonesLists === 'function')
    ? mergeDeletedTombstonesLists([...rawTombstonesL, ...inlineTombstones], rawTombstonesR)
    : [...rawTombstonesL, ...rawTombstonesR, ...inlineTombstones];

  function isSuppressedByTombstone(item, storeName) {
    if (!item || typeof item !== 'object') return false;
    // Invariante legal RD 1007/2023: las facturas emitidas selladas son inmutables y nunca pueden borrarse por tombstone
    if (storeName === 'docs' && isFacturaSellada(item)) return false;
    if (item._deleted === true) return true;
    if (mergedTombstones.length === 0) return false;

    const canonicalStore = (storeName === 'documentos' || storeName === 'docs') ? 'docs' : storeName;
    const idStr = (item.id !== undefined && item.id !== null) ? String(item.id) : '';
    const itemKey = getItemKey(item, storeName) || '';
    const semKey = (typeof computeTombstoneSemanticKey === 'function') ? computeTombstoneSemanticKey(item, canonicalStore) : '';
    const itemTs = getItemTimestamp(item) || 0;

    for (const t of mergedTombstones) {
      if (!t) continue;
      const tStore = (t.store === 'documentos' || t.store === 'docs') ? 'docs' : t.store;
      if (tStore !== canonicalStore) continue;
      const matchId = idStr && t.id && String(t.id) === idStr;
      const matchSem = (semKey && t.semanticKey && String(t.semanticKey) === semKey) ||
                       (itemKey && t.semanticKey && String(t.semanticKey) === itemKey);
      if (matchId || matchSem) {
        const delTs = Number(t.deletedAt) || 0;
        if (delTs >= itemTs) return true;
      }
    }
    return false;
  }

  // Fusión por colección
  function mergeStore(storeName, rawLocalList, rawRemoteList) {
    const localList = (Array.isArray(rawLocalList) ? rawLocalList : []).filter(it => !isSuppressedByTombstone(it, storeName));
    const remoteList = (Array.isArray(rawRemoteList) ? rawRemoteList : []).filter(it => !isSuppressedByTombstone(it, storeName));

    const map = new Map();
    const result = [];
    const collisionItems = [];

    // 1. Indexar local
    for (const item of localList) {
      if (!item || typeof item !== 'object') continue;
      const key = getItemKey(item, storeName);
      if (key) {
        map.set(key, { ...item });
      } else {
        result.push({ ...item });
      }
    }

    // 2. Fusión con remote
    for (const remoteItem of remoteList) {
      if (!remoteItem || typeof remoteItem !== 'object') continue;
      const key = getItemKey(remoteItem, storeName);
      if (!key || !map.has(key)) {
        // Registro único de remote: se conserva sin pérdida
        if (key) {
          map.set(key, { ...remoteItem });
        } else {
          result.push({ ...remoteItem });
        }
        continue;
      }

      // Existe en ambos: resolver conflicto
      const localItem = map.get(key);
      const mergeAuditInto = (mergedObj) => {
        if (!mergedObj || typeof mergedObj !== 'object') return mergedObj;
        const cL = localItem.createdBy;
        const cR = remoteItem.createdBy;
        if (cL && cR) {
          mergedObj.createdBy = ((Number(cL.at) || Infinity) <= (Number(cR.at) || Infinity)) ? cL : cR;
        } else {
          mergedObj.createdBy = cL || cR || mergedObj.createdBy;
        }
        if (typeof mergeAuditLogsChronologically === 'function') {
          const combined = mergeAuditLogsChronologically(localItem.auditLog, remoteItem.auditLog);
          if (combined.length > 0) mergedObj.auditLog = combined;
        }
        return mergedObj;
      };

      if (storeName === 'docs') {
        const localSellada = isFacturaSellada(localItem);
        const remoteSellada = isFacturaSellada(remoteItem);

        if (localSellada && !remoteSellada) {
          // Prevalece la factura sellada inmutable local
          map.set(key, mergeAuditInto({ ...localItem }));
        } else if (!localSellada && remoteSellada) {
          // Prevalece la factura sellada inmutable remota
          map.set(key, mergeAuditInto({ ...remoteItem }));
        } else if (localSellada && remoteSellada) {
          // Ambas están selladas
          const sameNum = (localItem.num || localItem.numero) === (remoteItem.num || remoteItem.numero);
          const sameHash = (localItem.sifHash || localItem.hash) === (remoteItem.sifHash || remoteItem.hash);
          if (sameNum || sameHash) {
            // Misma factura sellada: fusionar atributos auxiliares (ej. notas, estado de cobro)
            const tL = getItemTimestamp(localItem);
            const tR = getItemTimestamp(remoteItem);
            const base = tL >= tR ? { ...remoteItem, ...localItem } : { ...localItem, ...remoteItem };
            // Asegurar que el sello legal original se preserve
            base.sifHash = localItem.sifHash || remoteItem.sifHash;
            map.set(key, mergeAuditInto(base));
          } else {
            // Colisión de cadena Veri*Factu: dos facturas selladas distintas comparten id
            // Se conserva íntegra la local y la divergente pasa a borrador (isSifDraft) para consolidación secuencial
            map.set(key, { ...localItem });
            collisionItems.push(convertSealedDocToSifDraft(remoteItem, 'id_and_chain_collision'));
          }
        } else {
          // Documentos no sellados (presupuestos, albaranes, etc.): LWW
          const tL = getItemTimestamp(localItem);
          const tR = getItemTimestamp(remoteItem);
          const newer = tL >= tR ? localItem : remoteItem;
          const older = tL >= tR ? remoteItem : localItem;
          map.set(key, mergeAuditInto({ ...older, ...newer }));
        }
      } else {
        // Resto de colecciones (gastos, productos, clientes, etc.): LWW
        const tL = getItemTimestamp(localItem);
        const tR = getItemTimestamp(remoteItem);
        const newer = tL >= tR ? localItem : remoteItem;
        const older = tL >= tR ? remoteItem : localItem;
        map.set(key, mergeAuditInto({ ...older, ...newer }));
      }
    }

    // Unir valores y colisiones
    for (const val of map.values()) {
      result.push(val);
    }
    for (const col of collisionItems) {
      result.push(col);
    }

    return result;
  }

  // Fusión de almacenes canónicos
  const mergedDocs = mergeStore('docs', localData.docs || localData.documentos, remoteData.docs || remoteData.documentos);

  // Blindaje Veri*Factu ante bifurcación de cadena (dos facturas selladas con distinto id apuntando al mismo prevHash o mismo nº)
  const localRawDocs = Array.isArray(localData.docs || localData.documentos) ? (localData.docs || localData.documentos) : [];
  const localSealedHashSet = new Set();
  const localSealedNumSet = new Set();
  for (const ld of localRawDocs) {
    if (isFacturaSellada(ld)) {
      const h = String(ld.hash || ld.sifHash || '').trim();
      if (h) localSealedHashSet.add(h);
      const n = String(ld.num || ld.numero || '').trim().toUpperCase();
      if (n) localSealedNumSet.add(n);
    }
  }

  const seenPrevHashes = new Set();
  const seenSealedNums = new Set();
  // Pasada 1: consolidar primero facturas selladas de origen local
  for (let i = 0; i < mergedDocs.length; i++) {
    const d = mergedDocs[i];
    if (!isFacturaSellada(d)) continue;
    const h = String(d.hash || d.sifHash || '').trim();
    const n = String(d.num || d.numero || '').trim().toUpperCase();
    const isLocalOrigin = (h && localSealedHashSet.has(h)) || (n && localSealedNumSet.has(n));
    if (!isLocalOrigin) continue;

    const ph = String(d.prevHash || '').trim();
    if ((ph && seenPrevHashes.has(ph)) || (n && seenSealedNums.has(n))) {
      mergedDocs[i] = convertSealedDocToSifDraft(d, (n && seenSealedNums.has(n)) ? 'duplicate_invoice_number' : 'divergent_chain_tip');
    } else {
      if (ph) seenPrevHashes.add(ph);
      if (n) seenSealedNums.add(n);
    }
  }
  // Pasada 2: validar facturas selladas de origen remoto contra la punta y numeración real
  for (let i = 0; i < mergedDocs.length; i++) {
    const d = mergedDocs[i];
    if (!isFacturaSellada(d)) continue;
    const h = String(d.hash || d.sifHash || '').trim();
    const n = String(d.num || d.numero || '').trim().toUpperCase();
    const isLocalOrigin = (h && localSealedHashSet.has(h)) || (n && localSealedNumSet.has(n));
    if (isLocalOrigin) continue;

    const ph = String(d.prevHash || '').trim();
    const dupNum = Boolean(n && seenSealedNums.has(n));
    const dupPrevHash = Boolean(ph && seenPrevHashes.has(ph));
    if (dupNum || dupPrevHash) {
      mergedDocs[i] = convertSealedDocToSifDraft(d, dupNum ? 'duplicate_invoice_number' : 'divergent_chain_tip');
    } else {
      if (ph) seenPrevHashes.add(ph);
      if (n) seenSealedNums.add(n);
    }
  }

  const sifSplitConflicts = mergedDocs
    .filter(d => d && d.isSifDraft === true)
    .map(d => ({
      num: d.conflictOriginalNum || d.num || '',
      reason: d.sifConflictReason || 'divergent_chain_tip'
    }));

  const mergedGastos = mergeStore('gastos', localData.gastos, remoteData.gastos);
  const mergedRecurrentes = mergeStore('recurrentes', localData.recurrentes, remoteData.recurrentes);
  const mergedProductos = mergeStore('productos', localData.productos, remoteData.productos);
  const mergedActivos = mergeStore('activos', localData.activos, remoteData.activos);
  const mergedClientes = mergeStore('clientes', localData.clientes, remoteData.clientes);
  const mergedProveedores = mergeStore('proveedores', localData.proveedores, remoteData.proveedores);
  const mergedContratos = mergeStore('contratos', localData.contratos, remoteData.contratos);

  // Fusión de perfil y miembros del equipo
  const profL = (localData.profile && typeof localData.profile === 'object') ? localData.profile : {};
  const profR = (remoteData.profile && typeof remoteData.profile === 'object') ? remoteData.profile : {};
  const tPL = getItemTimestamp(profL) || localData.timestamp || 0;
  const tPR = getItemTimestamp(profR) || remoteData.timestamp || 0;
  const mergedProfile = (tPL >= tPR) ? { ...profR, ...profL } : { ...profL, ...profR };
  if (Array.isArray(profL.teamMembers) || Array.isArray(profR.teamMembers)) {
    const membersMap = new Map();
    for (const m of [...(Array.isArray(profR.teamMembers) ? profR.teamMembers : []), ...(Array.isArray(profL.teamMembers) ? profL.teamMembers : [])]) {
      if (m && m.id) membersMap.set(m.id, m);
    }
    mergedProfile.teamMembers = Array.from(membersMap.values());
  }

  const summary = {
    timestamp: Date.now(),
    docs: mergedDocs.length,
    gastos: mergedGastos.length,
    recurrentes: mergedRecurrentes.length,
    productos: mergedProductos.length,
    activos: mergedActivos.length,
    clientes: mergedClientes.length,
    proveedores: mergedProveedores.length,
    contratos: mergedContratos.length,
    contactosTotal: mergedClientes.length + mergedProveedores.length,
    sifDrafts: sifSplitConflicts.length
  };

  const targetPid = localData.profileId || remoteData.profileId || 'legacy';
  const mergedFiscalState = (typeof mergeFiscalStorageSnapshots === 'function')
    ? mergeFiscalStorageSnapshots(localData.fiscalState, remoteData.fiscalState, Number(localData.timestamp) || 0, Number(remoteData.timestamp) || 0, targetPid)
    : (localData.fiscalState || remoteData.fiscalState || null);

  return {
    version: localData.version || remoteData.version || '2.0',
    profileId: targetPid,
    timestamp: Date.now(),
    docs: mergedDocs,
    gastos: mergedGastos,
    recurrentes: mergedRecurrentes,
    productos: mergedProductos,
    activos: mergedActivos,
    clientes: mergedClientes,
    proveedores: mergedProveedores,
    contratos: mergedContratos,
    profile: mergedProfile,
    fiscalState: mergedFiscalState,
    deletedTombstones: mergedTombstones,
    _mergeSummary: summary,
    _sifSplitConflicts: sifSplitConflicts
  };
}

async function resolveSyncConflict(action) {
  const modal = document.getElementById('modal-sync-conflict');
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove('active');
  }
  const conflict = window.currentSyncConflict || {};
  const localData = conflict.localData || {};
  const cloudData = conflict.cloudData || {};
  
  try {
    if (action === 'upload') {
      await uploadToCloud(localData);
      alert('Tus datos locales han sobrescrito la nube.');
    } else if (action === 'download') {
      await importBackupData(cloudData);
      alert('Datos de la nube descargados. Recargando...');
      setTimeout(() => location.reload(), 1000);
    } else if (action === 'merge') {
      const mergedData = mergeSnapshots(localData, cloudData);
      await importBackupData(mergedData);
      await uploadToCloud(mergedData);
      
      const docsCount = (mergedData.docs || []).length;
      const gastosCount = (mergedData.gastos || []).length;
      const crmCount = (mergedData.clientes || []).length + (mergedData.proveedores || []).length;
      const hasSifDrafts = Array.isArray(mergedData.docs) && mergedData.docs.some(d => d && d.isSifDraft === true);
      const msg = hasSifDrafts
        ? `⚠️ Fusión completada con borradores Veri*Factu pendientes de consolidación secuencial.`
        : `✅ Fusión completada: ${docsCount} documentos, ${gastosCount} gastos y ${crmCount} contactos sincronizados sin pérdidas.`;
      
      if (typeof showToast === 'function') {
        showToast(msg, hasSifDrafts ? 'warning' : 'success');
      } else {
        alert(msg);
      }
      if (hasSifDrafts && typeof openSifSplitDiffModal === 'function') {
        await openSifSplitDiffModal();
      } else {
        setTimeout(() => {
          if (typeof updateDashboard === 'function') updateDashboard();
          location.reload();
        }, 1500);
      }
    }
    const statusEl = document.getElementById('cloud-sync-status');
    if (statusEl) {
      statusEl.innerText = 'Última sincronización (' + (action === 'merge' ? 'Fusión' : (action === 'upload' ? 'Subida' : 'Descarga')) + '): ' + new Date().toLocaleString();
    }
    localStorage.setItem('autogest_last_sync', Date.now());
  } catch (e) {
    console.error('Error resolviendo conflicto de sincronización:', e);
    alert('Error resolviendo conflicto: ' + e.message);
  }
}

function resolveActiveCloudProvider(prof = {}) {
  const providerEl = typeof document !== 'undefined' ? document.getElementById('cfg-sync-provider') : null;
  if (providerEl && providerEl.value && providerEl.value !== 'none') {
    return providerEl.value;
  }
  return prof.syncProvider
    || (typeof localStorage !== 'undefined' ? localStorage.getItem('autogest_sync_provider') : null)
    || (providerEl ? providerEl.value : 'none')
    || 'none';
}

async function executeGdriveOperationWith401Retry(operationFn) {
  let token = await ensureValidGoogleDriveToken({ interactive: false });
  if (!token) {
    notifyGoogleDriveAuthExpiredUI();
    throw createGoogleDriveHttpError('Sesión de Google Drive expirada. Pulsa para renovar.', 401);
  }
  try {
    return await operationFn(token);
  } catch (err) {
    if (err && (err.isGoogleDriveAuthError || err.status === 401)) {
      invalidateGoogleDriveToken({ markExpired: true });
      const refreshedToken = await ensureValidGoogleDriveToken({ interactive: false });
      if (refreshedToken) {
        try {
          return await operationFn(refreshedToken);
        } catch (retryErr) {
          if (retryErr && (retryErr.isGoogleDriveAuthError || retryErr.status === 401)) {
            invalidateGoogleDriveToken({ markExpired: true });
            notifyGoogleDriveAuthExpiredUI();
          }
          throw retryErr;
        }
      }
      notifyGoogleDriveAuthExpiredUI();
      throw createGoogleDriveHttpError('Sesión de Google Drive expirada (401). Pulsa para renovar.', 401);
    }
    throw err;
  }
}

async function uploadToCloud(dataObj) {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const provider = resolveActiveCloudProvider(prof);
  const jsonStr = JSON.stringify(dataObj);
  const pin = getCloudEncryptionKey(false);
  if (!pin) {
    console.warn('[AUTOGEST Security] Sincronización cloud cancelada hasta configurar PIN/contraseña de cifrado.');
    return;
  }
  const encrypted = await encryptData(jsonStr, pin);
  const fileBlob = new Blob([encrypted], {type: 'application/octet-stream'});
  
  if (provider === 'webdav') {
    const urlEl = document.getElementById('cfg-webdav-url');
    const userEl = document.getElementById('cfg-webdav-user');
    const passEl = document.getElementById('cfg-webdav-pass');
    const url = urlEl ? urlEl.value : (prof.webdavUrl || '');
    const user = userEl ? userEl.value : (prof.webdavUser || '');
    const pass = passEl ? passEl.value : (prof.webdavPass || '');
    const destUrl = url.endsWith('/') ? url + 'autogest_sync.bin' : url + '/autogest_sync.bin';
    
    const res = await fetch(destUrl, {
      method: 'PUT',
      headers: { 'Authorization': 'Basic ' + btoa(user + ':' + pass) },
      body: fileBlob
    });
    if(!res.ok) throw new Error('WebDAV PUT Error: ' + res.status);
  } else if (provider === 'gdrive') {
    await executeGdriveOperationWith401Retry(async (activeToken) => {
      const { folderId } = await ensureGoogleDriveProfileFolder(activeToken, { migrateLegacy: false });
      const escFolderId = String(folderId).replace(/'/g, "\\'");
      const q = `'${escFolderId}' in parents and name = 'autogest_sync.bin' and trashed = false`;
      const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime)`, {
        headers: { 'Authorization': 'Bearer ' + activeToken }
      });
      if (searchRes.status === 401) {
        throw createGoogleDriveHttpError('Google Drive Search Unauthorized (401)', 401);
      }
      if (!searchRes.ok) {
        throw createGoogleDriveHttpError('Drive Search Error: ' + searchRes.status, searchRes.status);
      }
      const searchData = await searchRes.json();
      const existingFile = searchData.files && searchData.files.length > 0 ? searchData.files[0] : null;
      
      const activeId = getGoogleDriveActiveProfileId();
      const metadata = existingFile
        ? { name: 'autogest_sync.bin' }
        : {
            name: 'autogest_sync.bin',
            parents: [folderId],
            appProperties: {
              autogestApp: 'AUTOGEST',
              autogestProfileId: activeId
            }
          };
      
      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], {type: 'application/json'}));
      form.append('file', fileBlob);
      
      const uploadUrl = existingFile 
        ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingFile.id)}?uploadType=multipart&supportsAllDrives=true`
        : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true';
        
      const res = await fetch(uploadUrl, {
        method: existingFile ? 'PATCH' : 'POST',
        headers: { 'Authorization': 'Bearer ' + activeToken },
        body: form
      });
      if (res.status === 401) {
        throw createGoogleDriveHttpError('Google Drive Upload Unauthorized (401)', 401);
      }
      if (!res.ok) {
        throw createGoogleDriveHttpError('Drive Upload Error: ' + res.status, res.status);
      }
      updateGoogleDriveFolderUI();
    });
  }

  // [P-04] Actualizar timestamp de sincronización y limpiar estado dirty
  localStorage.setItem('autogest_last_sync', String(Date.now()));
  window.isDatabaseDirty = false;
  localStorage.setItem('autogest_db_dirty', 'false');
  if (typeof updateBackupHealthSemaphore === 'function') {
    updateBackupHealthSemaphore();
  }
}

async function downloadFromCloud() {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const provider = resolveActiveCloudProvider(prof);
  
  if (provider === 'webdav') {
    const urlEl = document.getElementById('cfg-webdav-url');
    const userEl = document.getElementById('cfg-webdav-user');
    const passEl = document.getElementById('cfg-webdav-pass');
    const url = urlEl ? urlEl.value : (prof.webdavUrl || '');
    const user = userEl ? userEl.value : (prof.webdavUser || '');
    const pass = passEl ? passEl.value : (prof.webdavPass || '');
    const destUrl = url.endsWith('/') ? url + 'autogest_sync.bin' : url + '/autogest_sync.bin';
    
    const res = await fetch(destUrl, {
      method: 'GET',
      headers: { 'Authorization': 'Basic ' + btoa(user + ':' + pass) }
    });
    if(res.status === 404) return null; 
    if(!res.ok) throw new Error('WebDAV GET Error: ' + res.status);
    
    const lastModStr = res.headers.get('Last-Modified');
    const timestamp = lastModStr ? new Date(lastModStr).getTime() : 0;
    const data = await res.text();
    return { data, timestamp };
    
  } else if (provider === 'gdrive') {
    return await executeGdriveOperationWith401Retry(async (activeToken) => {
      const { folderId } = await ensureGoogleDriveProfileFolder(activeToken, { migrateLegacy: true });
      const escFolderId = String(folderId).replace(/'/g, "\\'");
      const q = `'${escFolderId}' in parents and name = 'autogest_sync.bin' and trashed = false`;
      const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&q=${encodeURIComponent(q)}&fields=files(id,modifiedTime)`, {
        headers: { 'Authorization': 'Bearer ' + activeToken }
      });
      if (searchRes.status === 401) {
        throw createGoogleDriveHttpError('Google Drive Search Unauthorized (401)', 401);
      }
      if (!searchRes.ok) {
        throw createGoogleDriveHttpError('Drive Search Error: ' + searchRes.status, searchRes.status);
      }
      const searchData = await searchRes.json();
      if (!searchData.files || searchData.files.length === 0) return null;
      
      const fileId = searchData.files[0].id;
      const timestamp = new Date(searchData.files[0].modifiedTime).getTime();
      
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`, {
        headers: { 'Authorization': 'Bearer ' + activeToken }
      });
      if (res.status === 401) {
        throw createGoogleDriveHttpError('Google Drive GET Unauthorized (401)', 401);
      }
      if (!res.ok) {
        throw createGoogleDriveHttpError('Drive GET Error: ' + res.status, res.status);
      }
      const data = await res.text();
      return { data, timestamp };
    });
  }
  return null;
}

/* ======================================================================
   RESTAURACIÓN DIRECTA DE COPIAS DE SEGURIDAD DESDE GOOGLE DRIVE
   ====================================================================== */

function showGoogleDriveProgressModal(stepText, detailText = '') {
  let modal = document.getElementById('modal-gdrive-restore-progress');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-gdrive-restore-progress';
    modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.75); z-index:99999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(6px); font-family:sans-serif;';
    modal.innerHTML = `
      <div style="background:var(--bg-card, #1e2430); color:var(--text-main, #fff); padding:26px 28px; border-radius:18px; width:90%; max-width:420px; box-shadow:0 20px 50px rgba(0,0,0,0.6); border:1px solid var(--border-color, #374151); text-align:center;">
        <div style="width:52px; height:52px; margin:0 auto 14px auto; background:linear-gradient(135deg, rgba(66,133,244,0.15) 0%, rgba(52,168,83,0.15) 100%); border-radius:14px; display:flex; align-items:center; justify-content:center;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4285F4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
          </svg>
        </div>
        <h3 id="gdrive-progress-title" style="margin:0 0 8px 0; font-size:16.5px; font-weight:800; color:var(--text-main, #fff);">Restaurando desde Google Drive</h3>
        <p id="gdrive-progress-step" style="margin:0 0 16px 0; font-size:13px; color:var(--primary, #4285F4); font-weight:600; min-height:22px;">Conectando con Google Drive...</p>
        <div style="width:100%; height:6px; background:rgba(255,255,255,0.08); border-radius:6px; overflow:hidden; margin-bottom:10px;">
          <div id="gdrive-progress-bar" style="width:25%; height:100%; background:linear-gradient(90deg, #4285F4, #34A853); border-radius:6px; transition:width 0.3s ease;"></div>
        </div>
        <span id="gdrive-progress-detail" style="font-size:11px; color:var(--text-dim, #9ca3af); display:block; line-height:1.35;">Por favor, espera unos instantes...</span>
      </div>
    `;
    document.body.appendChild(modal);
  }
  modal.style.display = 'flex';
  const stepEl = document.getElementById('gdrive-progress-step');
  const detailEl = document.getElementById('gdrive-progress-detail');
  if (stepEl && stepText) stepEl.textContent = stepText;
  if (detailEl && detailText) detailEl.textContent = detailText;
}

function updateGoogleDriveProgress(pct, stepText, detailText = '') {
  const modal = document.getElementById('modal-gdrive-restore-progress');
  if (!modal || modal.style.display === 'none') {
    showGoogleDriveProgressModal(stepText, detailText);
  }
  const barEl = document.getElementById('gdrive-progress-bar');
  const stepEl = document.getElementById('gdrive-progress-step');
  const detailEl = document.getElementById('gdrive-progress-detail');
  if (barEl) barEl.style.width = `${pct}%`;
  if (stepEl && stepText) stepEl.textContent = stepText;
  if (detailEl && detailText) detailEl.textContent = detailText;
}

function hideGoogleDriveProgressModal() {
  const modal = document.getElementById('modal-gdrive-restore-progress');
  if (modal) modal.style.display = 'none';
}

async function importBackupFromGoogleDrive() {
  // 1. Asegurar que Google Identity Services / token esté disponible y vigente
  const validTok = await ensureValidGoogleDriveToken({ interactive: false });
  if (!validTok) {
    showGoogleDriveProgressModal('Conectando con Google Drive...', 'Selecciona tu cuenta de Google para acceder a tus copias...');
    loginGoogleDrive(async (token) => {
      try {
        await executeRestoreFromGoogleDrive(token);
      } catch (err) {
        hideGoogleDriveProgressModal();
        console.error('Error durante la restauración desde Google Drive:', err);
        alert('❌ Error restaurando copia: ' + (err.message || err.toString()));
      }
    });
    return;
  }

  try {
    await executeRestoreFromGoogleDrive(validTok);
  } catch (err) {
    hideGoogleDriveProgressModal();
    console.error('Error durante la restauración desde Google Drive:', err);
    alert('❌ Error restaurando copia: ' + (err.message || err.toString()));
  }
}

async function executeRestoreFromGoogleDrive(token) {
  if (!token) {
    throw new Error('No se ha obtenido el token de autorización de Google.');
  }

  updateGoogleDriveProgress(30, 'Buscando copias de seguridad...', 'Explorando tu carpeta de AUTOGEST en Google Drive...');

  let backupFile = null;
  let restoredFromFolderId = '';

  // 1. Buscar primero en la carpeta visible vinculada al perfil o en carpetas visibles de Drive
  try {
    const savedFid = getSavedGoogleDriveFolderId();
    if (savedFid) {
      const escFid = savedFid.replace(/'/g, "\\'");
      const qFolder = `'${escFid}' in parents and name = 'autogest_sync.bin' and trashed = false`;
      const fRes = await fetch(
        `https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&q=${encodeURIComponent(qFolder)}&fields=files(id,name,modifiedTime,size,parents)&orderBy=modifiedTime desc`,
        { headers: { 'Authorization': 'Bearer ' + token } }
      );
      if (fRes.status === 401) {
        invalidateGoogleDriveToken({ markExpired: true });
        hideGoogleDriveProgressModal();
        alert('Tu sesión de Google Drive ha caducado. Por favor, pulsa de nuevo para volver a conectar tu cuenta.');
        loginGoogleDrive(async (newToken) => {
          await executeRestoreFromGoogleDrive(newToken);
        });
        return;
      }
      if (fRes.ok) {
        const fData = await fRes.json();
        if (fData.files && fData.files.length > 0) {
          backupFile = fData.files[0];
          restoredFromFolderId = savedFid;
        }
      }
    }

    if (!backupFile) {
      const visRes = await fetch(
        'https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&q=' +
          encodeURIComponent("name = 'autogest_sync.bin' and trashed = false") +
          '&fields=files(id,name,modifiedTime,size,parents)&orderBy=modifiedTime desc',
        { headers: { 'Authorization': 'Bearer ' + token } }
      );
      if (visRes.status === 401) {
        invalidateGoogleDriveToken({ markExpired: true });
        hideGoogleDriveProgressModal();
        alert('Tu sesión de Google Drive ha caducado. Por favor, pulsa de nuevo para volver a conectar tu cuenta.');
        loginGoogleDrive(async (newToken) => {
          await executeRestoreFromGoogleDrive(newToken);
        });
        return;
      }
      if (visRes.ok) {
        const visData = await visRes.json();
        if (visData.files && visData.files.length > 0) {
          backupFile = visData.files[0];
          if (Array.isArray(backupFile.parents) && backupFile.parents.length > 0) {
            restoredFromFolderId = backupFile.parents[0];
          }
        }
      }
    }
  } catch (e) {
    console.warn('Error buscando en carpetas visibles de Drive:', e);
  }

  // 2. Fallback: buscar en appDataFolder (usuarios de versiones anteriores)
  if (!backupFile) {
    try {
      const searchRes = await fetch('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name="autogest_sync.bin"&fields=files(id,name,modifiedTime,size)', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        if (searchData.files && searchData.files.length > 0) {
          backupFile = searchData.files[0];
        }
      }
    } catch (e) {
      console.warn('Error buscando en appDataFolder:', e);
    }
  }

  // 3. Si no se encuentra, buscar archivos generales en Drive con nombre "autogest"
  if (!backupFile) {
    try {
      const searchDriveRes = await fetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&includeItemsFromAllDrives=true&q=name contains "autogest" and mimeType != "application/vnd.google-apps.folder" and name != "LEEME_NO_BORRAR_AUTOGEST.txt" and trashed=false&fields=files(id,name,modifiedTime,size,mimeType,parents)&orderBy=modifiedTime desc', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (searchDriveRes.ok) {
        const driveData = await searchDriveRes.json();
        if (driveData.files && driveData.files.length > 0) {
          backupFile = driveData.files[0];
          if (Array.isArray(backupFile.parents) && backupFile.parents.length > 0) {
            restoredFromFolderId = backupFile.parents[0];
          }
        }
      }
    } catch (e) {
      console.warn('Error buscando en drive general:', e);
    }
  }

  if (!backupFile) {
    hideGoogleDriveProgressModal();
    alert('⚠️ No se ha encontrado ninguna copia de seguridad de AUTOGEST en tu cuenta de Google Drive.\n\nAsegúrate de haber conectado Google Drive y realizado al menos una copia o sincronización desde tu ordenador en Configuración > Sincronización.');
    return;
  }

  const fileDateStr = backupFile.modifiedTime ? new Date(backupFile.modifiedTime).toLocaleString() : 'Reciente';
  updateGoogleDriveProgress(60, 'Descargando copia de seguridad...', `Descargando copia (${fileDateStr})...`);

  // 3. Descargar el archivo
  const fileRes = await fetch(`https://www.googleapis.com/drive/v3/files/${backupFile.id}?alt=media`, {
    headers: { 'Authorization': 'Bearer ' + token }
  });

  if (!fileRes.ok) {
    throw new Error('Error al descargar el archivo desde Google Drive: ' + fileRes.statusText);
  }

  updateGoogleDriveProgress(80, 'Desencriptando y procesando datos...', 'Verificando seguridad e integridad de la copia...');

  let contentStr = '';
  if (backupFile.name && backupFile.name.endsWith('.zip')) {
    const arrayBuffer = await fileRes.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);
    if (zip.file("datos.json")) {
      contentStr = await zip.file("datos.json").async("text");
    } else if (zip.file("datos_encriptados.txt")) {
      contentStr = await zip.file("datos_encriptados.txt").async("text");
    } else {
      throw new Error('El archivo ZIP de Google Drive no contiene datos reconocibles de AUTOGEST.');
    }
  } else {
    contentStr = await fileRes.text();
  }

  let content = contentStr;

  // 4. Comprobar encriptación
  if (!content.trim().startsWith('{')) {
    let activePin = (typeof getAppActivePin === 'function') ? getAppActivePin() : (sessionStorage.getItem('autogest_session_pin') || localStorage.getItem('autogest_pin'));
    let isDecrypted = false;

    // Intentar desencriptar con PIN por defecto 'undefined' o PIN activo
    try {
      content = await decryptData(content.trim(), activePin || 'undefined');
      if (content.trim().startsWith('{')) isDecrypted = true;
    } catch(e) {}

    if (!isDecrypted && activePin) {
      try {
        content = await decryptData(content.trim(), activePin);
        if (content.trim().startsWith('{')) isDecrypted = true;
      } catch(e) {}
    }

    if (!isDecrypted) {
      hideGoogleDriveProgressModal();
      const pin = typeof agPrompt === 'function'
        ? await agPrompt('🔒 Tu copia de seguridad en Google Drive está protegida con PIN.\n\nIntroduce el PIN de seguridad de tu cuenta de AUTOGEST para desencriptarla:', '', { title: 'PIN de seguridad Google Drive', inputType: 'password' })
        : prompt('🔒 Tu copia de seguridad en Google Drive está protegida con PIN.\n\nIntroduce el PIN de seguridad de tu cuenta de AUTOGEST para desencriptarla:');
      if (!pin) {
        return;
      }
      showGoogleDriveProgressModal('Desencriptando con PIN...', 'Validando clave de descifrado...');
      try {
        content = await decryptData(content.trim(), pin);
      } catch (err) {
        hideGoogleDriveProgressModal();
        alert('❌ PIN incorrecto o datos dañados.');
        return;
      }
    }
  }

  updateGoogleDriveProgress(90, 'Restaurando empresa y datos...', 'Guardando facturas, gastos y configuración...');

  const data = JSON.parse(content);

  // Asegurar perfil activo
  let activeId = localStorage.getItem('autogest_active_profile_id');
  if (!activeId || activeId === 'null') {
    activeId = data.profileId || ('prof_' + Date.now());
    localStorage.setItem('autogest_active_profile_id', activeId);
  }

  await importBackupData(data);

  // Habilitar Google Drive como syncProvider en este dispositivo y vincular carpeta visible
  try {
    let profObj = typeof getProfile === 'function' ? getProfile() : {};
    profObj.syncProvider = 'gdrive';
    profObj.cloudAutoSync = true;
    if (restoredFromFolderId) {
      profObj.gdriveFolderId = restoredFromFolderId;
    }
    if (typeof saveProfile === 'function') {
      saveProfile(profObj, activeId);
    } else {
      const profKey = activeId === 'legacy' ? 'autogest_profile' : ('autogest_profile_' + activeId);
      localStorage.setItem(profKey, JSON.stringify(profObj));
      if (activeId === 'legacy') localStorage.setItem('autogest_profile_legacy', JSON.stringify(profObj));
    }
    if (restoredFromFolderId) {
      saveGoogleDriveFolderId(restoredFromFolderId);
    } else {
      // Si la copia venía de appDataFolder, migrarla ahora a la nueva carpeta visible
      await ensureGoogleDriveProfileFolder(token, { migrateLegacy: true });
    }
    localStorage.setItem('autogest_sync_provider', 'gdrive');
    localStorage.setItem('autogest_cloud_auto_sync', 'true');
    localStorage.setItem('autogest_last_sync', Date.now());
  } catch(e) {
    console.warn('Error configurando syncProvider en perfil:', e);
  }

  updateGoogleDriveProgress(100, '¡Restauración completada!', 'Actualizando panel de control...');
  await new Promise(r => setTimeout(r, 600));
  hideGoogleDriveProgressModal();

  const compName = data.profile ? (data.profile.emisorName || data.profile.emisorTitular || 'Empresa') : 'Empresa';
  const docsCount = (data.docs || data.documentos || []).length;
  const gastosCount = (data.gastos || []).length;

  alert(`✅ ¡Copia de seguridad restaurada con éxito desde Google Drive!\n\n🏢 Empresa: ${compName}\n📄 Facturas/Presupuestos: ${docsCount}\n💸 Gastos registrados: ${gastosCount}\n\nLa aplicación se recargará para mostrar todos tus datos.`);

  window.location.reload();
}

/* ======================================================================
   [P-04] SEMÁFORO DE SALUD DE COPIA EN CABECERA + NUDGES PLG CONTEXTUALES
   ====================================================================== */

const PLG_COOLDOWN_14_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
const BACKUP_24H_MS = 24 * 60 * 60 * 1000;
const BACKUP_7D_MS = 7 * BACKUP_24H_MS;

function getLastProtectedBackupTimestamp() {
  const syncTs = parseInt(localStorage.getItem('autogest_last_sync'), 10) || 0;
  const manualOrFolderTs = parseInt(localStorage.getItem('autogest_last_backup_time'), 10) || 0;
  const hasPhysicalDir = !!localStorage.getItem('autogest_backup_dir_name');
  const autoTs = hasPhysicalDir ? (parseInt(localStorage.getItem('autogest_last_auto_backup_time'), 10) || 0) : 0;
  return Math.max(syncTs, manualOrFolderTs, autoTs);
}

function getBackupHealthState() {
  const lastTs = getLastProtectedBackupTimestamp();
  const now = Date.now();

  let dirty = false;
  if (typeof window.isDatabaseDirty === 'boolean') {
    dirty = window.isDatabaseDirty;
  } else {
    const dbDirtyFlag = localStorage.getItem('autogest_db_dirty');
    if (dbDirtyFlag === 'true') {
      dirty = true;
    } else if (lastTs > 0) {
      const lastMutation = parseInt(localStorage.getItem('autogest_last_mutation_time'), 10) || 0;
      if (lastMutation > lastTs) dirty = true;
    }
  }

  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const activeSyncProvider = prof.syncProvider || localStorage.getItem('autogest_sync_provider') || 'none';
  const gdriveExpired = activeSyncProvider === 'gdrive' && isGoogleDriveSessionExpired();

  // 🔴 Riesgo Fiscal: Sin copia en los últimos 7 días o nunca respaldado
  if (!lastTs || (now - lastTs) > BACKUP_7D_MS) {
    return {
      status: 'red',
      label: 'Riesgo Fiscal',
      fullText: '☁️ Riesgo Fiscal',
      title: gdriveExpired
        ? '🔴 Riesgo Fiscal (Art. 66 LGT) y sesión de Google Drive expirada. Pulsa para renovar y proteger tus datos.'
        : '🔴 Riesgo Fiscal (Art. 66 LGT): Sin copia de seguridad en los últimos 7 días. Pulsa para proteger tus datos.'
    };
  }

  if (gdriveExpired) {
    return {
      status: 'yellow',
      label: 'Sesión Drive',
      fullText: '☁️ Sesión Drive',
      title: '⚠️ Sesión de Google Drive expirada. Pulsa para renovar y reanudar la sincronización automática.'
    };
  }

  // 🟡 Cambios sin respaldar: Hay mutaciones locales recientes (isDatabaseDirty === true) o la última copia tiene entre 24h y 7 días
  if (dirty || (now - lastTs) >= BACKUP_24H_MS) {
    return {
      status: 'yellow',
      label: 'Sin respaldar',
      fullText: '☁️ Sin respaldar',
      title: '🟡 Cambios sin respaldar o última copia hace más de 24h. Pulsa para actualizar tu respaldo.'
    };
  }

  // 🟢 Protegido: Copia realizada hace < 24h y sin cambios pendientes (!isDatabaseDirty)
  return {
    status: 'green',
    label: 'Respaldado',
    fullText: '☁️ Respaldado',
    title: '🟢 Protegido: Copia de seguridad al día (< 24h) y sin cambios pendientes.'
  };
}

function updateBackupHealthSemaphore() {
  const state = getBackupHealthState();
  const btn = document.getElementById('btn-backup-health');
  if (!btn) return state;

  btn.classList.remove('status-green', 'status-yellow', 'status-red');
  btn.classList.add('status-' + state.status);
  btn.setAttribute('data-status', state.status);
  btn.title = state.title;

  const labelEl = document.getElementById('backup-health-label') || btn.querySelector('.backup-health-label');
  if (labelEl) {
    labelEl.textContent = state.label;
  }

  return state;
}

function handleBackupHealthClick() {
  // Si ya tiene carpeta física local o nube configurada y hay cambios pendientes, lanzar respaldo rápido en segundo plano
  try {
    const hasDir = !!localStorage.getItem('autogest_backup_dir_name');
    const syncProv = localStorage.getItem('autogest_sync_provider');
    const hasGdrive = syncProv === 'gdrive' && hasValidGoogleDriveToken();
    if (hasDir && typeof runAutomaticBackup === 'function') {
      runAutomaticBackup({ force: true });
    }
    if (hasGdrive && typeof triggerAutoCloudSync === 'function') {
      triggerAutoCloudSync();
    }
  } catch (e) {}

  // Navegar directamente a Ajustes > Seguridad > Copias de Seguridad / Google Drive
  if (typeof switchV2Hub === 'function' && document.getElementById('view-hub-ajustes')) {
    switchV2Hub('hub-ajustes', 'ajustes-perfil');
  } else if (typeof goToConfig === 'function') {
    goToConfig('seguridad');
  }

  if (typeof switchConfigTab === 'function') {
    switchConfigTab('seguridad');
  }

  setTimeout(() => {
    const targetCard = document.getElementById('card-backups-main') || document.getElementById('card-cloud-sync') || document.getElementById('config-card-security');
    if (targetCard && typeof targetCard.scrollIntoView === 'function') {
      try {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) {
        targetCard.scrollIntoView();
      }
    }
  }, 80);
}

/**
 * Nudge 1: En Gastos Manuales
 * Tras guardar el 3.er gasto manual de la semana sin usar OCR/IA y sin tener BYOK activo,
 * muestra un aviso sutil y descartable (con cooldown de 14 días en localStorage).
 */
async function recordManualExpenseForPlgNudge() {
  try {
    // 1. Verificar si ya tiene BYOK activo
    if (typeof AiEngine !== 'undefined' && typeof AiEngine.loadConfig === 'function') {
      const cfg = await AiEngine.loadConfig();
      if (cfg && cfg.enabled && (cfg.apiKey || cfg.provider === 'ollama')) {
        return { triggered: false, reason: 'byok_active' };
      }
    }

    // 2. Incrementar contador semanal de gastos manuales
    const now = Date.now();
    let weekData = { weekStart: now, count: 0 };
    try {
      const raw = localStorage.getItem('autogest_plg_manual_gastos_week');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.weekStart && (now - parsed.weekStart) <= BACKUP_7D_MS) {
          weekData = { weekStart: parsed.weekStart, count: Number(parsed.count) || 0 };
        }
      }
    } catch (e) {}

    weekData.count += 1;
    localStorage.setItem('autogest_plg_manual_gastos_week', JSON.stringify(weekData));

    // 3. Respetar cooldown de 14 días si el usuario lo cerró con ✕
    const cooldownUntil = parseInt(localStorage.getItem('autogest_nudge_ocr_cooldown_until'), 10) || 0;
    if (now < cooldownUntil) {
      return { triggered: false, reason: 'cooldown', count: weekData.count };
    }

    // 4. Al llegar al 3.er gasto manual de la semana, mostrar el nudge contextual
    if (weekData.count >= 3) {
      const banner = document.getElementById('nudge-manual-gastos-ocr');
      const textEl = document.getElementById('nudge-manual-gastos-text');
      if (textEl) {
        textEl.textContent = `Llevas ${weekData.count} gastos registrados a mano esta semana. Activa tu Llave Gratuita de Gemini (BYOK) o usa el escáner OCR para volcar tickets con una foto en segundos.`;
      }
      if (banner) {
        banner.style.display = 'flex';
      }
      return { triggered: true, count: weekData.count };
    }

    return { triggered: false, reason: 'below_threshold', count: weekData.count };
  } catch (err) {
    console.warn('[P-04] Error evaluando nudge de gastos manuales:', err);
    return { triggered: false, reason: 'error' };
  }
}

function dismissManualGastoOcrNudge() {
  const until = Date.now() + PLG_COOLDOWN_14_DAYS_MS;
  localStorage.setItem('autogest_nudge_ocr_cooldown_until', String(until));
  const banner = document.getElementById('nudge-manual-gastos-ocr');
  if (banner) {
    banner.style.display = 'none';
  }
  return until;
}

function openAiByokFromNudge() {
  if (typeof switchV2Hub === 'function' && document.getElementById('view-hub-ajustes')) {
    switchV2Hub('hub-ajustes', 'ajustes-perfil');
  } else if (typeof goToConfig === 'function') {
    goToConfig('ia');
  }
  if (typeof switchConfigTab === 'function') {
    switchConfigTab('ia');
  }
  setTimeout(() => {
    const iaCard = document.getElementById('config-card-ia');
    if (iaCard && typeof iaCard.scrollIntoView === 'function') {
      try { iaCard.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    }
  }, 80);
}

/**
 * Nudge 2: Post-Backup Manual
 * Al descargar un backup manual JSON/ZIP, recuerda en un toast sutil que puede vincular
 * una carpeta local automática o Google Drive para olvidarse de hacerlo a mano.
 */
function showPostManualBackupNudge() {
  try {
    const now = Date.now();
    const cooldownUntil = parseInt(localStorage.getItem('autogest_nudge_postbackup_cooldown_until'), 10) || 0;
    if (now < cooldownUntil) return false;

    const hasLocalFolder = !!localStorage.getItem('autogest_backup_dir_name');
    const syncProv = localStorage.getItem('autogest_sync_provider');
    const hasAutoCloud = (syncProv === 'gdrive' || syncProv === 'webdav') && localStorage.getItem('autogest_cloud_auto_sync') === 'true';
    if (hasLocalFolder && hasAutoCloud) return false;

    let toast = document.getElementById('nudge-post-backup-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'nudge-post-backup-toast';
      toast.className = 'plg-postbackup-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }

    toast.innerHTML = `
      <div class="plg-postbackup-toast-body">
        <span class="plg-postbackup-toast-icon">☁️</span>
        <div class="plg-postbackup-toast-text">
          <strong>Copia manual descargada.</strong> Vincula una carpeta local automática o Google Drive para olvidarte de hacerlo a mano.
        </div>
      </div>
      <div class="plg-postbackup-toast-actions">
        <button type="button" class="plg-postbackup-btn-cta" onclick="handleBackupHealthClick(); dismissPostManualBackupNudge(false);">Automatizar</button>
        <button type="button" class="plg-postbackup-btn-close" id="btn-dismiss-postbackup-nudge" onclick="dismissPostManualBackupNudge(true)" title="No volver a mostrar en 14 días" aria-label="Cerrar aviso">✕</button>
      </div>
    `;
    toast.style.display = 'flex';
    return true;
  } catch (e) {
    console.warn('[P-04] Error mostrando toast post-backup:', e);
    return false;
  }
}

function dismissPostManualBackupNudge(applyCooldown = true) {
  let until = 0;
  if (applyCooldown) {
    until = Date.now() + PLG_COOLDOWN_14_DAYS_MS;
    localStorage.setItem('autogest_nudge_postbackup_cooldown_until', String(until));
  }
  const toast = document.getElementById('nudge-post-backup-toast');
  if (toast) {
    toast.style.display = 'none';
  }
  return until;
}

function bootstrapGoogleDriveOnStartup() {
  try {
    if (isCapacitorNativeRuntime()) {
      registerCapacitorOAuthListeners();
    }
    const prof = (typeof getProfile === 'function') ? getProfile() : {};
    const provider = prof.syncProvider || (typeof localStorage !== 'undefined' ? localStorage.getItem('autogest_sync_provider') : null) || 'none';
    if (provider === 'gdrive') {
      initGoogleDrive();
      if (!hasValidGoogleDriveToken() && typeof localStorage !== 'undefined' && localStorage.getItem('autogest_gdrive_refresh_token')) {
        ensureValidGoogleDriveToken({ interactive: false }).catch(() => {});
      }
    } else {
      updateGoogleDriveFolderUI();
    }
    updateBackupHealthSemaphore();
  } catch (e) {
    console.warn('Error inicializando estado Google Drive al arrancar:', e);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapGoogleDriveOnStartup);
  } else {
    setTimeout(bootstrapGoogleDriveOnStartup, 0);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      maybeAutoPullFromCloud({ reason: 'visibilitychange' });
    }
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('focus', () => {
    maybeAutoPullFromCloud({ reason: 'focus' });
  });
}

window.GDRIVE_OAUTH_SCOPE = GDRIVE_OAUTH_SCOPE;
window.GDRIVE_README_FILENAME = GDRIVE_README_FILENAME;
window.GDRIVE_NATIVE_OAUTH_REDIRECT_URI = GDRIVE_NATIVE_OAUTH_REDIRECT_URI;
window.getCapacitorPlatformName = getCapacitorPlatformName;
window.isCapacitorNativeRuntime = isCapacitorNativeRuntime;
window.getNativeGoogleDriveClientId = getNativeGoogleDriveClientId;
window.getNativeGoogleDriveRedirectUri = getNativeGoogleDriveRedirectUri;
window.generatePkceCodeVerifier = generatePkceCodeVerifier;
window.generatePkceCodeChallenge = generatePkceCodeChallenge;
window.registerCapacitorOAuthListeners = registerCapacitorOAuthListeners;
window.handleCapacitorOAuthRedirectUrl = handleCapacitorOAuthRedirectUrl;
window.cancelCapacitorGoogleDriveAuth = cancelCapacitorGoogleDriveAuth;
window.refreshCapacitorGoogleDriveToken = refreshCapacitorGoogleDriveToken;
window.startCapacitorGoogleDriveLogin = startCapacitorGoogleDriveLogin;
window.getStoredGoogleDriveToken = getStoredGoogleDriveToken;
window.hasValidGoogleDriveToken = hasValidGoogleDriveToken;
window.isGoogleDriveSessionExpired = isGoogleDriveSessionExpired;
window.invalidateGoogleDriveToken = invalidateGoogleDriveToken;
window.notifyGoogleDriveAuthExpiredUI = notifyGoogleDriveAuthExpiredUI;
window.completeGoogleDriveAuthSuccess = completeGoogleDriveAuthSuccess;
window.ensureValidGoogleDriveToken = ensureValidGoogleDriveToken;
window.detectGoogleDriveDesktopRuntime = detectGoogleDriveDesktopRuntime;
window.openExternalInSystemBrowser = openExternalInSystemBrowser;
window.isUserActivelyEditingInUI = isUserActivelyEditingInUI;
window.maybeAutoPullFromCloud = maybeAutoPullFromCloud;
window.uploadToCloud = uploadToCloud;
window.downloadFromCloud = downloadFromCloud;
window.getGoogleDriveFolderName = getGoogleDriveFolderName;
window.getSavedGoogleDriveFolderId = getSavedGoogleDriveFolderId;
window.saveGoogleDriveFolderId = saveGoogleDriveFolderId;
window.getGoogleDriveFolderUrl = getGoogleDriveFolderUrl;
window.updateGoogleDriveFolderUI = updateGoogleDriveFolderUI;
window.openGoogleDriveProfileFolder = openGoogleDriveProfileFolder;
window.buildGoogleDriveReadmeContent = buildGoogleDriveReadmeContent;
window.ensureGoogleDriveFolderReadme = ensureGoogleDriveFolderReadme;
window.migrateAppDataToVisibleFolderIfNeeded = migrateAppDataToVisibleFolderIfNeeded;
window.ensureGoogleDriveProfileFolder = ensureGoogleDriveProfileFolder;
window.executeCollaborativeCloudSync = executeCollaborativeCloudSync;
window.mergeSnapshots = mergeSnapshots;
window.resolveSyncConflict = resolveSyncConflict;
window.exportBackup = exportBackup;
window.importBackup = importBackup;
window.ensureGoogleIdentityLoaded = ensureGoogleIdentityLoaded;
window.initGoogleDrive = initGoogleDrive;
window.loginGoogleDrive = loginGoogleDrive;
window.logoutGoogleDrive = logoutGoogleDrive;
window.deleteRemoteGoogleDriveBackups = deleteRemoteGoogleDriveBackups;
window.importBackupFromGoogleDrive = importBackupFromGoogleDrive;
window.importBackupData = importBackupData;
window.triggerImportBackup = triggerImportBackup;
window.getLastProtectedBackupTimestamp = getLastProtectedBackupTimestamp;
window.getBackupHealthState = getBackupHealthState;
window.updateBackupHealthSemaphore = updateBackupHealthSemaphore;
window.handleBackupHealthClick = handleBackupHealthClick;
window.recordManualExpenseForPlgNudge = recordManualExpenseForPlgNudge;
window.dismissManualGastoOcrNudge = dismissManualGastoOcrNudge;
window.openAiByokFromNudge = openAiByokFromNudge;
window.showPostManualBackupNudge = showPostManualBackupNudge;
window.dismissPostManualBackupNudge = dismissPostManualBackupNudge;

// =============================================================================
// MIGRACIÓN BIDIRECCIONAL MULTI-PERFIL V2 <-> V3 Y ESCUDO PRE-SALTO VERIFACTU
// =============================================================================
const MIGRATION_GLOBAL_KEYS = [
  'autogest_active_profile_id',
  'autogest_profiles',
  'autogest_lang',
  'autogest_theme',
  'autogest_dark_mode',
  'autogest_auto_backup_enabled',
  'autogest_pin',
  'autogest_security_q',
  'autogest_security_a_hash',
  'autogest_ai_provider',
  'autogest_ai_model',
  'autogest_ai_key_enc',
  'autogest_ota_enabled'
];

function isAllowedOriginForMigration(origin) {
  if (!origin || typeof origin !== 'string') return false;
  const trimmed = origin.trim();
  if (trimmed === 'https://autogest-v2.netlify.app' || trimmed === 'https://autogest-v3.netlify.app') {
    return true;
  }
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(trimmed);
}

async function collectFullMigrationBundle() {
  const originalActiveId = (typeof getActiveProfileId === 'function')
    ? getActiveProfileId()
    : ((typeof localStorage !== 'undefined' && localStorage.getItem('autogest_active_profile_id')) || 'legacy');

  const profilesMeta = (typeof getProfilesList === 'function') ? (getProfilesList() || []) : [];
  const profileIdsSet = new Set([originalActiveId]);
  profilesMeta.forEach((p) => {
    if (p && p.id) profileIdsSet.add(p.id);
  });

  const globalStorage = {};
  if (typeof localStorage !== 'undefined') {
    MIGRATION_GLOBAL_KEYS.forEach((k) => {
      const val = localStorage.getItem(k);
      if (val !== null) globalStorage[k] = val;
    });
  }

  const profilesData = [];
  try {
    for (const pid of profileIdsSet) {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('autogest_active_profile_id', pid);
      }
      if (typeof initDB === 'function') await initDB();

      const docs = typeof getAllFromDB === 'function' ? await getAllFromDB() : [];
      const gastos = typeof getAllGastosFromDB === 'function' ? await getAllGastosFromDB() : [];
      const recurrentes = typeof getAllRecurrentesFromDB === 'function' ? await getAllRecurrentesFromDB() : [];
      let productos = [];
      try { if (typeof getAllProductosFromDB === 'function') productos = await getAllProductosFromDB(); } catch (e) {}
      let activos = [];
      try { if (typeof getAllActivosFromDB === 'function') activos = await getAllActivosFromDB(); } catch (e) {}
      let clientes = [];
      try { if (typeof getAllClientesFromDB === 'function') clientes = await getAllClientesFromDB(); } catch (e) {}
      let proveedores = [];
      try { if (typeof getAllProveedoresFromDB === 'function') proveedores = await getAllProveedoresFromDB(); } catch (e) {}
      let contratos = [];
      try { if (typeof getAllContratosFromDB === 'function') contratos = await getAllContratosFromDB(); } catch (e) {}

      let profObj = {};
      if (typeof localStorage !== 'undefined') {
        try {
          const rawProf = localStorage.getItem('autogest_profile_' + pid);
          if (rawProf) profObj = JSON.parse(rawProf);
        } catch (e) {}
      }
      if ((!profObj || Object.keys(profObj).length === 0) && pid === originalActiveId && typeof getProfile === 'function') {
        profObj = getProfile() || {};
      }

      const fiscalState = typeof collectProfileFiscalStorage === 'function' ? collectProfileFiscalStorage(pid) : null;
      const deletedTombstones = typeof getDeletedTombstones === 'function' ? getDeletedTombstones(pid) : [];

      profilesData.push({
        profileId: pid,
        profile: profObj,
        fiscalState,
        deletedTombstones,
        docs,
        gastos,
        recurrentes,
        productos,
        activos,
        clientes,
        proveedores,
        contratos
      });
    }
  } finally {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('autogest_active_profile_id', originalActiveId);
    }
    if (typeof initDB === 'function') {
      try { await initDB(); } catch (e) {}
    }
  }

  return {
    bundleVersion: '3.0-migration',
    exportedAt: new Date().toISOString(),
    sourceOrigin: (typeof window !== 'undefined' && window.location) ? window.location.origin : '',
    activeProfileId: originalActiveId,
    globalStorage,
    profilesData
  };
}

async function applyFullMigrationBundle(bundle) {
  if (!bundle || bundle.bundleVersion !== '3.0-migration' || !Array.isArray(bundle.profilesData)) {
    throw new Error('Paquete de migración V2↔V3 inválido.');
  }

  window.isImportingBackupData = true;
  try {
    if (typeof localStorage !== 'undefined' && bundle.globalStorage && typeof bundle.globalStorage === 'object') {
      MIGRATION_GLOBAL_KEYS.forEach((k) => {
        if (Object.prototype.hasOwnProperty.call(bundle.globalStorage, k) && bundle.globalStorage[k] !== null && bundle.globalStorage[k] !== undefined) {
          localStorage.setItem(k, String(bundle.globalStorage[k]));
        }
      });
    }

    for (const entry of bundle.profilesData) {
      if (!entry || !entry.profileId) continue;
      const pid = String(entry.profileId);

      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('autogest_active_profile_id', pid);
      }
      if (typeof initDB === 'function') await initDB();
      if (typeof clearAllStores === 'function') await clearAllStores();

      const docsList = Array.isArray(entry.docs) ? entry.docs : [];
      for (const d of docsList) {
        if (typeof saveToDB === 'function') await saveToDB(Object.assign({}, d));
      }
      const gastosList = Array.isArray(entry.gastos) ? entry.gastos : [];
      for (const g of gastosList) {
        if (typeof saveGastoToDB === 'function') await saveGastoToDB(Object.assign({}, g));
      }
      const recList = Array.isArray(entry.recurrentes) ? entry.recurrentes : [];
      for (const r of recList) {
        if (typeof saveRecurrenteToDB === 'function') await saveRecurrenteToDB(Object.assign({}, r));
      }
      const prodList = Array.isArray(entry.productos) ? entry.productos : [];
      for (const p of prodList) {
        if (typeof saveProductoToDB === 'function') await saveProductoToDB(Object.assign({}, p));
      }
      const cliList = Array.isArray(entry.clientes) ? entry.clientes : [];
      for (const c of cliList) {
        if (typeof saveClienteToDB === 'function') await saveClienteToDB(Object.assign({}, c));
      }
      const provList = Array.isArray(entry.proveedores) ? entry.proveedores : [];
      for (const pr of provList) {
        if (typeof saveProveedorToDB === 'function') await saveProveedorToDB(Object.assign({}, pr));
      }
      const actList = Array.isArray(entry.activos) ? entry.activos : [];
      for (const a of actList) {
        if (typeof saveActivoToDB === 'function') await saveActivoToDB(Object.assign({}, a));
      }
      const ctList = Array.isArray(entry.contratos) ? entry.contratos : [];
      for (const ct of ctList) {
        if (typeof saveContratoToDB === 'function') await saveContratoToDB(Object.assign({}, ct));
      }

      if (typeof purgeProfileFiscalStorage === 'function') {
        if (entry.fiscalState && typeof restoreProfileFiscalStorage === 'function') {
          restoreProfileFiscalStorage(entry.fiscalState, pid, pid);
        } else {
          purgeProfileFiscalStorage(pid);
        }
      }
      if (Array.isArray(entry.deletedTombstones) && typeof saveDeletedTombstones === 'function') {
        saveDeletedTombstones(entry.deletedTombstones, pid);
      }
      if (entry.profile && typeof entry.profile === 'object' && Object.keys(entry.profile).length > 0) {
        if (typeof saveProfile === 'function') {
          saveProfile(entry.profile, pid);
        } else if (typeof localStorage !== 'undefined') {
          localStorage.setItem('autogest_profile_' + pid, JSON.stringify(entry.profile));
          if (pid === 'legacy') {
            localStorage.setItem('autogest_profile', JSON.stringify(entry.profile));
            localStorage.setItem('autogest_profile_legacy', JSON.stringify(entry.profile));
          }
        }
      }
    }

    const finalActiveId = bundle.activeProfileId || 'legacy';
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('autogest_active_profile_id', finalActiveId);
    }
    if (typeof initDB === 'function') await initDB();

    let sifValid = true;
    if (typeof verifySifChain === 'function' && typeof getAllFromDB === 'function') {
      const restoredDocs = await getAllFromDB();
      const restoredProf = typeof getProfile === 'function' ? (getProfile() || {}) : {};
      const audit = await verifySifChain(restoredDocs, restoredProf);
      sifValid = Boolean(audit && audit.isValid);
      if (!sifValid) {
        throw new Error(`Verificación Veri*Factu fallida tras restaurar (${audit && audit.errorType ? audit.errorType : 'CHAIN_ERROR'}).`);
      }
    }

    return {
      ok: true,
      profilesRestored: bundle.profilesData.length,
      sifValid
    };
  } finally {
    window.isImportingBackupData = false;
  }
}

async function runPreUpgradeSafetyShield(targetLabel = 'V3', options = {}) {
  const bundle = await collectFullMigrationBundle();
  let sifValid = true;
  if (typeof verifySifChain === 'function') {
    const activeEntry = bundle.profilesData.find(p => p.profileId === bundle.activeProfileId) || bundle.profilesData[0];
    if (activeEntry && Array.isArray(activeEntry.docs)) {
      const audit = await verifySifChain(activeEntry.docs, activeEntry.profile || {});
      sifValid = Boolean(audit && audit.isValid);
    }
  }

  if (options.triggerDownload !== false && typeof downloadBlob === 'function') {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const filename = `AUTOGEST-RESPALDO-PRE-${String(targetLabel || 'V3').toUpperCase()}-${dateStr}.json`;
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    downloadBlob(blob, filename);
  }

  return { ok: true, sifValid, bundle };
}

async function startCrossOriginWebMigration(targetBaseUrl, targetLabel = 'V3', options = {}) {
  const shield = await runPreUpgradeSafetyShield(targetLabel, options);
  const cleanTarget = String(targetBaseUrl || '').replace(/\/$/, '');
  const targetUrlObj = new URL(cleanTarget + '/v2.html');
  targetUrlObj.searchParams.set('migrateFrom', window.location.origin);

  const childWin = window.open(targetUrlObj.toString(), '_blank');
  if (!childWin) {
    return {
      ok: false,
      popupBlocked: true,
      targetUrl: cleanTarget,
      shield
    };
  }

  return new Promise((resolve) => {
    let completed = false;
    const timeoutId = setTimeout(() => {
      if (completed) return;
      completed = true;
      window.removeEventListener('message', onMsg);
      resolve({ ok: false, timeout: true, targetUrl: cleanTarget, shield });
    }, options.timeoutMs || 25000);

    function onMsg(event) {
      if (!isAllowedOriginForMigration(event.origin)) return;
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'AUTOGEST_MIGRATION_READY') {
        try {
          childWin.postMessage({ type: 'AUTOGEST_MIGRATION_PAYLOAD', bundle: shield.bundle }, event.origin);
        } catch (err) {
          console.error('Error enviando payload de migración:', err);
        }
      } else if (msg.type === 'AUTOGEST_MIGRATION_COMPLETE') {
        completed = true;
        clearTimeout(timeoutId);
        window.removeEventListener('message', onMsg);
        resolve({ ok: Boolean(msg.ok), details: msg.details || null, targetUrl: cleanTarget, shield });
      }
    }

    window.addEventListener('message', onMsg);
  });
}

function initCrossOriginMigrationBridge() {
  if (typeof window === 'undefined' || !window.location || !window.location.search) return;
  const params = new URLSearchParams(window.location.search);
  const migrateFrom = params.get('migrateFrom');
  if (!migrateFrom || !window.opener) return;
  if (!isAllowedOriginForMigration(migrateFrom)) {
    console.warn('Migración bloqueada: origen no autorizado:', migrateFrom);
    return;
  }

  let handled = false;
  async function handleIncomingMigration(event) {
    if (handled || event.origin !== migrateFrom) return;
    const msg = event.data;
    if (!msg || msg.type !== 'AUTOGEST_MIGRATION_PAYLOAD' || !msg.bundle) return;
    handled = true;
    window.removeEventListener('message', handleIncomingMigration);

    try {
      const result = await applyFullMigrationBundle(msg.bundle);
      try {
        window.opener.postMessage({ type: 'AUTOGEST_MIGRATION_COMPLETE', ok: true, details: result }, migrateFrom);
      } catch (e) {}
      const cleanUrl = window.location.pathname + window.location.hash;
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState({}, document.title, cleanUrl);
      }
      window.location.reload();
    } catch (err) {
      console.error('Error aplicando migración cross-origin:', err);
      try {
        window.opener.postMessage({ type: 'AUTOGEST_MIGRATION_COMPLETE', ok: false, error: err.message }, migrateFrom);
      } catch (e) {}
    }
  }

  window.addEventListener('message', handleIncomingMigration);
  try {
    window.opener.postMessage({ type: 'AUTOGEST_MIGRATION_READY' }, migrateFrom);
  } catch (e) {
    console.error('No se pudo notificar al origen de migración:', e);
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    try { initCrossOriginMigrationBridge(); } catch (e) { console.error(e); }
  });
}

window.isAllowedOriginForMigration = isAllowedOriginForMigration;
window.collectFullMigrationBundle = collectFullMigrationBundle;
window.applyFullMigrationBundle = applyFullMigrationBundle;
window.runPreUpgradeSafetyShield = runPreUpgradeSafetyShield;
window.startCrossOriginWebMigration = startCrossOriginWebMigration;
window.initCrossOriginMigrationBridge = initCrossOriginMigrationBridge;


if (typeof module !== 'undefined' && module.exports) {
  module.exports.isAllowedOriginForMigration = isAllowedOriginForMigration;
  module.exports.collectFullMigrationBundle = collectFullMigrationBundle;
  module.exports.applyFullMigrationBundle = applyFullMigrationBundle;
  module.exports.mergeSnapshots = mergeSnapshots;
  module.exports.resolveSyncConflict = resolveSyncConflict;
  module.exports.hasValidGoogleDriveToken = hasValidGoogleDriveToken;
  module.exports.ensureValidGoogleDriveToken = ensureValidGoogleDriveToken;
  module.exports.completeGoogleDriveAuthSuccess = completeGoogleDriveAuthSuccess;
  module.exports.maybeAutoPullFromCloud = maybeAutoPullFromCloud;
  module.exports.isCapacitorNativeRuntime = isCapacitorNativeRuntime;
  module.exports.handleCapacitorOAuthRedirectUrl = handleCapacitorOAuthRedirectUrl;
  module.exports.cancelCapacitorGoogleDriveAuth = cancelCapacitorGoogleDriveAuth;
  module.exports.refreshCapacitorGoogleDriveToken = refreshCapacitorGoogleDriveToken;
}
