// --- MODO PRIVACIDAD ---
let privacyModeActive = false;
function togglePrivacyMode() {
  privacyModeActive = !privacyModeActive;
  if (privacyModeActive) {
    document.body.classList.add('privacy-mode');
  } else {
    document.body.classList.remove('privacy-mode');
  }
}

// --- APP LOCK (SEGURIDAD Y CIFRADO PBKDF2) ---
let currentPinInput = '';
let isAppFirstUnlocked = false;
let isBiometricPromptActive = false;
let failedPinAttempts = 0;
let pinLockoutUntil = 0;

// Utilidades criptográficas con Web Crypto API (PBKDF2/SHA-256 + Salt de 16 bytes)
function generateSalt(len = 16) {
  const bytes = new Uint8Array(len);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hashPin(pin, saltHex) {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(String(pin)),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const saltBytes = new Uint8Array(saltHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations: 100000,
      hash: "SHA-256"
    },
    keyMaterial,
    256
  );
  const hashArray = Array.from(new Uint8Array(derivedBits));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function isPinConfigured() {
  return !!(localStorage.getItem('autogest_pin_hash') || localStorage.getItem('autogest_pin'));
}

function getAppActivePin() {
  return sessionStorage.getItem('autogest_session_pin') || localStorage.getItem('autogest_pin') || null;
}

function togglePinSetup() {
  const box = document.getElementById('pin-setup-box');
  const chk = document.getElementById('cfg-pin-enabled');
  const bioBox = document.getElementById('biometric-setup-box');
  if(chk.checked) {
    box.style.display = 'block';
    if (window.PublicKeyCredential && typeof window.Capacitor !== 'undefined') {
      bioBox.style.display = 'flex';
    }
  } else {
    box.style.display = 'none';
    if (bioBox) bioBox.style.display = 'none';
    localStorage.removeItem('autogest_pin');
    localStorage.removeItem('autogest_pin_hash');
    localStorage.removeItem('autogest_pin_salt');
    sessionStorage.removeItem('autogest_session_pin');
    localStorage.removeItem('autogest_security_q');
    localStorage.removeItem('autogest_security_a');
    localStorage.removeItem('autogest_security_a_hash');
    localStorage.removeItem('autogest_security_a_salt');
    localStorage.removeItem('autogest_biometric_enabled');
    localStorage.removeItem('autogest_biometric_cred_id');
    const chkBio = document.getElementById('cfg-biometric-enabled');
    if (chkBio) chkBio.checked = false;
    alert('Bloqueo por PIN desactivado.');
  }
}

async function savePinSetup() {
  const pin = document.getElementById('cfg-new-pin').value;
  const q = document.getElementById('cfg-security-q').value;
  const a = document.getElementById('cfg-security-a').value;
  
  if(pin.length !== 4) return alert('El PIN debe tener 4 dígitos.');
  if(!q || !a) return alert('Debes configurar la pregunta y respuesta de seguridad.');
  
  try {
    const salt = generateSalt();
    const hash = await hashPin(pin, salt);

    const aSalt = generateSalt();
    const aHash = await hashPin(a.toLowerCase().trim(), aSalt);

    localStorage.setItem('autogest_pin_hash', hash);
    localStorage.setItem('autogest_pin_salt', salt);
    localStorage.setItem('autogest_security_q', q);
    localStorage.setItem('autogest_security_a_hash', aHash);
    localStorage.setItem('autogest_security_a_salt', aSalt);

    // Guardar PIN en memoria de sesión activa (desaparece al cerrar pestaña)
    sessionStorage.setItem('autogest_session_pin', pin);

    // Limpiar claves legacy en texto plano
    localStorage.removeItem('autogest_pin');
    localStorage.removeItem('autogest_security_a');

    isAppFirstUnlocked = true;
    alert('Seguridad configurada correctamente con hash criptográfico.');
  } catch (err) {
    console.error('Error configurando PIN:', err);
    alert('Error al cifrar el PIN: ' + err.message);
  }
}

async function toggleBiometricSetup() {
  if (typeof window.Capacitor === 'undefined') return;
  const chk = document.getElementById('cfg-biometric-enabled');
  if (!chk) return;
  
  if (chk.checked) {
    if (!window.PublicKeyCredential) {
      alert('Tu navegador o dispositivo no soporta autenticación biométrica.');
      chk.checked = false;
      return;
    }
    
    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      
      const userId = new Uint8Array(16);
      window.crypto.getRandomValues(userId);
      
      const options = {
        publicKey: {
          challenge: challenge,
          rp: {
            name: "AUTOGEST Local",
            id: window.location.hostname
          },
          user: {
            id: userId,
            name: "usuario_local",
            displayName: "Usuario Local de Autogest"
          },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },
            { type: "public-key", alg: -257 }
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required"
          },
          timeout: 60000
        }
      };
      
      const credential = await navigator.credentials.create(options);
      if (credential) {
        const credId = btoa(String.fromCharCode.apply(null, new Uint8Array(credential.rawId)));
        localStorage.setItem('autogest_biometric_enabled', 'true');
        localStorage.setItem('autogest_biometric_cred_id', credId);
        alert('¡Huella / Identidad biométrica vinculada con éxito!');
      } else {
        chk.checked = false;
      }
    } catch (err) {
      console.error('Error al registrar biometría:', err);
      alert('No se pudo registrar la biometría. Asegúrate de tener configurada la huella/cara en tu dispositivo.');
      chk.checked = false;
    }
  } else {
    localStorage.removeItem('autogest_biometric_enabled');
    localStorage.removeItem('autogest_biometric_cred_id');
    alert('Desbloqueo biométrico desactivado.');
  }
}

async function triggerBiometricUnlock() {
  if (typeof window.Capacitor === 'undefined') return;
  const isBio = localStorage.getItem('autogest_biometric_enabled') === 'true';
  const credIdStr = localStorage.getItem('autogest_biometric_cred_id');
  
  if (!isBio || !credIdStr) return;
  if (isBiometricPromptActive) return;
  
  const btnRetry = document.getElementById('btn-retry-biometric');
  if (btnRetry) btnRetry.style.display = 'flex';
  
  if (!window.PublicKeyCredential) return;
  
  isBiometricPromptActive = true;
  try {
    const challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);
    
    const rawCredId = new Uint8Array(
      atob(credIdStr).split("").map(c => c.charCodeAt(0))
    );
    
    const options = {
      publicKey: {
        challenge: challenge,
        allowCredentials: [{
          type: "public-key",
          id: rawCredId
        }],
        userVerification: "required",
        timeout: 60000
      }
    };
    
    const assertion = await navigator.credentials.get(options);
    if (assertion) {
      isBiometricPromptActive = false;
      onBiometricSuccess();
    }
  } catch (err) {
    isBiometricPromptActive = false;
    console.warn('Error o cancelación de biometría:', err);
  }
}

function onBiometricSuccess() {
  document.getElementById('view-lock').style.display = 'none';
  document.getElementById('view-lock').classList.remove('active');
  
  if (isAppFirstUnlocked) {
    return;
  }
  isAppFirstUnlocked = true;
  
  const profiles = getProfilesList();
  if (profiles.length === 0) {
    const onb = document.getElementById('view-onboarding');
    onb.style.display = 'flex';
    onb.classList.add('active');
  } else {
    goToProfileSelectionDirect();
  }
}

function lockAppDynamically() {
  if (!isPinConfigured()) return;
  if (!isAppFirstUnlocked) return;
  
  // Limpiar clave de sesión en memoria al bloquear la aplicación
  sessionStorage.removeItem('autogest_session_pin');
  currentPinInput = '';
  updatePinDots();
  
  const lockView = document.getElementById('view-lock');
  if (lockView && !lockView.classList.contains('active')) {
    lockView.style.display = 'flex';
    lockView.classList.add('active');
    
    setTimeout(() => {
      triggerBiometricUnlock();
    }, 300);
  }
}

function enterPin(digit) {
  if (currentPinInput.length < 4) {
    currentPinInput += digit;
    updatePinDots();
  }
  if (currentPinInput.length === 4) {
    checkPin();
  }
}

function clearPin() {
  currentPinInput = currentPinInput.slice(0, -1);
  updatePinDots();
}

function updatePinDots() {
  for(let i=1; i<=4; i++) {
    const dot = document.getElementById('pin-dot-' + i);
    if (dot) {
      if(i <= currentPinInput.length) {
        dot.style.background = 'var(--primary)';
      } else {
        dot.style.background = 'transparent';
      }
    }
  }
}

async function checkPin() {
  const err = document.getElementById('pin-error');

  // 1. Control de bloqueo por fuerza bruta
  if (Date.now() < pinLockoutUntil) {
    const remainingSecs = Math.ceil((pinLockoutUntil - Date.now()) / 1000);
    currentPinInput = '';
    updatePinDots();
    if (err) {
      err.innerText = `Bloqueado temporalmente. Espera ${remainingSecs}s.`;
      err.style.opacity = '1';
      setTimeout(() => { if (err) err.style.opacity = '0'; }, 3000);
    }
    return;
  }

  const savedHash = localStorage.getItem('autogest_pin_hash');
  const savedSalt = localStorage.getItem('autogest_pin_salt');
  const legacyPin = localStorage.getItem('autogest_pin');

  let isValid = false;

  // 2. Validación con hash PBKDF2
  if (savedHash && savedSalt) {
    try {
      const inputHash = await hashPin(currentPinInput, savedSalt);
      isValid = (inputHash === savedHash);
    } catch(e) {
      console.error('Error calculando hash de PIN:', e);
    }
  } else if (legacyPin) {
    // 3. Fallback y migración transparente de PIN legacy en texto plano
    isValid = (currentPinInput === legacyPin);
    if (isValid) {
      try {
        const newSalt = generateSalt();
        const newHash = await hashPin(legacyPin, newSalt);
        localStorage.setItem('autogest_pin_hash', newHash);
        localStorage.setItem('autogest_pin_salt', newSalt);
        localStorage.removeItem('autogest_pin');

        const legacyA = localStorage.getItem('autogest_security_a');
        if (legacyA) {
          const aSalt = generateSalt();
          const aHash = await hashPin(legacyA.toLowerCase().trim(), aSalt);
          localStorage.setItem('autogest_security_a_hash', aHash);
          localStorage.setItem('autogest_security_a_salt', aSalt);
          localStorage.removeItem('autogest_security_a');
        }
      } catch (migrErr) {
        console.error('Error migrando PIN legacy a hash:', migrErr);
      }
    }
  }

  if (isValid) {
    failedPinAttempts = 0;
    pinLockoutUntil = 0;

    // Almacenar PIN en memoria de sesión activa (sessionStorage) para backups y sync
    sessionStorage.setItem('autogest_session_pin', currentPinInput);

    const lockView = document.getElementById('view-lock');
    if (lockView) {
      lockView.style.display = 'none';
      lockView.classList.remove('active');
    }
    
    currentPinInput = '';
    updatePinDots();
    
    if (isAppFirstUnlocked) {
      return;
    }
    isAppFirstUnlocked = true;
    
    // Check if onboarding or profile selection is next
    const profiles = (typeof getProfilesList === 'function') ? getProfilesList() : [];
    if(profiles.length === 0) {
      const onb = document.getElementById('view-onboarding');
      if (onb) {
        onb.style.display = 'flex';
        onb.classList.add('active');
      }
    } else {
      if (typeof goToProfileSelectionDirect === 'function') {
        goToProfileSelectionDirect();
      }
    }
  } else {
    failedPinAttempts++;
    currentPinInput = '';
    updatePinDots();

    // Rate Limiting progresivo contra fuerza bruta
    if (failedPinAttempts >= 5) {
      pinLockoutUntil = Date.now() + 30000; // 30 segundos
      failedPinAttempts = 0;
      if (err) {
        err.innerText = 'Demasiados intentos fallidos. Bloqueado 30 segundos.';
        err.style.opacity = '1';
        setTimeout(() => { if (err) err.style.opacity = '0'; }, 5000);
      }
    } else if (failedPinAttempts >= 3) {
      pinLockoutUntil = Date.now() + 5000; // 5 segundos
      if (err) {
        err.innerText = `PIN incorrecto (${failedPinAttempts}/5). Espera 5 segundos.`;
        err.style.opacity = '1';
        setTimeout(() => { if (err) err.style.opacity = '0'; }, 3000);
      }
    } else {
      if (err) {
        err.innerText = 'PIN incorrecto.';
        err.style.opacity = '1';
        setTimeout(() => { if (err) err.style.opacity = '0'; }, 2000);
      }
    }
  }
}

async function forgotPin() {
  const q = localStorage.getItem('autogest_security_q');
  const aHash = localStorage.getItem('autogest_security_a_hash');
  const aSalt = localStorage.getItem('autogest_security_a_salt');
  const legacyA = localStorage.getItem('autogest_security_a');

  if(!q || (!aHash && !legacyA)) {
    if (typeof agAlert === 'function') await agAlert('No configuraste una pregunta de recuperación.');
    else alert('No configuraste una pregunta de recuperación.');
    return;
  }
  
  const answer = typeof agPrompt === 'function'
    ? await agPrompt(q, '', { title: 'Recuperación de PIN' })
    : prompt(q);
  if (!answer) return;

  let isValidAnswer = false;
  const cleanAns = answer.toLowerCase().trim();

  if (aHash && aSalt) {
    try {
      const inputAHash = await hashPin(cleanAns, aSalt);
      isValidAnswer = (inputAHash === aHash);
    } catch (e) {
      console.error('Error verificando respuesta de seguridad:', e);
    }
  } else if (legacyA) {
    isValidAnswer = (cleanAns === legacyA.toLowerCase().trim());
  }

  if (isValidAnswer) {
    alert('Respuesta correcta. PIN desactivado.');
    localStorage.removeItem('autogest_pin');
    localStorage.removeItem('autogest_pin_hash');
    localStorage.removeItem('autogest_pin_salt');
    sessionStorage.removeItem('autogest_session_pin');
    localStorage.removeItem('autogest_security_q');
    localStorage.removeItem('autogest_security_a');
    localStorage.removeItem('autogest_security_a_hash');
    localStorage.removeItem('autogest_security_a_salt');
    location.reload();
  } else {
    alert('Respuesta incorrecta.');
  }
}

// Check lock on load
window.addEventListener('DOMContentLoaded', () => {
  if (typeof populateDashPeriodSelectors === 'function') {
    populateDashPeriodSelectors();
  }
  
  if(isPinConfigured()) {
    hideAllViews(); // Oculta onboarding o selector de empresa si ya se abrieron
    const lockView = document.getElementById('view-lock');
    lockView.style.display = 'flex';
    lockView.classList.add('active');
    
    setTimeout(() => {
      triggerBiometricUnlock();
    }, 450);
  } else {
    isAppFirstUnlocked = true;
  }
  
  // Generar gastos recurrentes automáticos de Master Data (Alquileres, Nóminas)
  if (typeof generateMasterDataRecurrentGastos === 'function') {
    generateMasterDataRecurrentGastos().catch(console.error);
  }
  
  // Rellenar checkbox de config
  if(isPinConfigured()) {
    const chkPin = document.getElementById('cfg-pin-enabled');
    if (chkPin) chkPin.checked = true;
    const boxPin = document.getElementById('pin-setup-box');
    if (boxPin) boxPin.style.display = 'block';
    
    const bioBox = document.getElementById('biometric-setup-box');
    if (bioBox && window.PublicKeyCredential && typeof window.Capacitor !== 'undefined') {
      bioBox.style.display = 'flex';
      const isBio = localStorage.getItem('autogest_biometric_enabled') === 'true';
      const chkBio = document.getElementById('cfg-biometric-enabled');
      if (chkBio) chkBio.checked = isBio;
    }
  }

  // Detectar segundo plano en Navegador (Web)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      lockAppDynamically();
    }
  });

  // Detectar segundo plano en Móvil (Capacitor)
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
    window.Capacitor.Plugins.App.addListener('appStateChange', (state) => {
      if (!state.isActive) {
        lockAppDynamically();
      }
    });
  }

  // Cargar preferencias de PDF
  const densityEl = document.getElementById('pdf-setting-density');
  const afEl = document.getElementById('pdf-setting-autofit');
  const sigEl = document.getElementById('pdf-setting-signature');
  const hideVatEl = document.getElementById('pdf-setting-hide-unit-vat');
  if (densityEl) densityEl.value = localStorage.getItem('pdf_setting_density') || 'normal';
  if (afEl) afEl.checked = localStorage.getItem('pdf_setting_autofit') !== null ? (localStorage.getItem('pdf_setting_autofit') === 'true') : true;
  if (sigEl) sigEl.checked = localStorage.getItem('pdf_setting_signature') === 'true';
  if (hideVatEl) hideVatEl.checked = localStorage.getItem('pdf_setting_hide_unit_vat') === 'true';
  
  // Inicializar colapsado de agenda de pagos
  initAgendaPagosCollapse();
});

/* ======================================================================
   IMPORTADOR MASIVO (EXCEL/CSV)
   ====================================================================== */

let massImportData = [];
let massImportHeaders = [];

function handleMassImportFile(input) {
  const file = input.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    const data = new Uint8Array(e.target.result);
    if(typeof XLSX === 'undefined') {
      alert('Error: Librería SheetJS no cargada.');
      return;
    }
    const workbook = XLSX.read(data, {type: 'array'});
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const json = XLSX.utils.sheet_to_json(worksheet, {header: 1});
    
    if(json.length < 2) {
      alert('El archivo no contiene datos suficientes.');
      return;
    }
    
    massImportHeaders = json[0];
    massImportData = json.slice(1).filter(row => row.length > 0 && row.some(cell => cell));
    
    renderImportMapping();
  };
  reader.readAsArrayBuffer(file);
}

function renderImportMapping() {
  const type = document.getElementById('cfg-import-type').value;
  const container = document.getElementById('import-mapping-container');
  container.innerHTML = '';
  
  let fieldsToMap = [];
  if(type === 'gastos') {
    fieldsToMap = [
      { id: 'fecha', label: 'Fecha (ej. 2024-01-30)' },
      { id: 'concepto', label: 'Concepto / Descripción' },
      { id: 'proveedor', label: 'Proveedor' },
      { id: 'base', label: 'Base Imponible' },
      { id: 'iva', label: '% IVA (ej. 21)' },
      { id: 'irpf', label: '% IRPF (Retención)' }
    ];
  } else if (type === 'facturas' || type === 'presupuestos') {
    fieldsToMap = [
      { id: 'numero', label: 'Número' },
      { id: 'fecha', label: 'Fecha' },
      { id: 'cliente', label: 'Cliente (Nombre/Empresa)' },
      { id: 'concepto', label: 'Concepto del Servicio' },
      { id: 'base', label: 'Base Imponible' },
      { id: 'iva', label: '% IVA' },
      { id: 'irpf', label: '% IRPF' }
    ];
  } else if (type === 'activos') {
    fieldsToMap = [
      { id: 'nombre', label: 'Nombre del Activo' },
      { id: 'fecha', label: 'Fecha de Adquisición' },
      { id: 'valor', label: 'Valor Adquisición' },
      { id: 'amortizacion', label: '% Amortización Anual' }
    ];
  }
  
  fieldsToMap.forEach(field => {
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.justifyContent = 'space-between';
    row.style.alignItems = 'center';
    row.style.background = 'rgba(0,0,0,0.02)';
    row.style.padding = '8px';
    row.style.borderRadius = '6px';
    row.style.border = '1px solid var(--border-color)';
    row.style.marginBottom = '6px';
    
    const lbl = document.createElement('label');
    lbl.innerText = field.label;
    lbl.style.fontSize = '12px';
    lbl.style.fontWeight = '600';
    lbl.style.flex = '1';
    
    const sel = document.createElement('select');
    sel.id = 'map_' + field.id;
    sel.style.flex = '1';
    sel.style.padding = '6px';
    sel.style.borderRadius = '6px';
    sel.style.border = '1px solid var(--border-color)';
    sel.style.background = 'var(--bg-input)';
    sel.style.color = 'var(--text-main)';
    
    const optNone = document.createElement('option');
    optNone.value = '';
    optNone.innerText = '-- Ignorar --';
    sel.appendChild(optNone);
    
    massImportHeaders.forEach((h, idx) => {
      const opt = document.createElement('option');
      opt.value = idx;
      opt.innerText = String(h).substring(0, 30);
      
      if (String(h).toLowerCase().includes(field.id.toLowerCase())) {
        opt.selected = true;
      }
      sel.appendChild(opt);
    });
    
    row.appendChild(lbl);
    row.appendChild(sel);
    container.appendChild(row);
  });
  
  const modal = document.getElementById('modal-import-mapping');
  modal.style.display = 'flex';
  modal.classList.add('active');
}

async function processMassImport() {
  const type = document.getElementById('cfg-import-type').value;
  const storeName = (type === 'facturas' || type === 'presupuestos') ? 'documentos' : type;
  let count = 0;
  
  try {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    
    for (let row of massImportData) {
      let item = {};
      
      if (type === 'gastos') {
        const idxFecha = document.getElementById('map_fecha')?.value;
        const idxConcepto = document.getElementById('map_concepto')?.value;
        const idxProv = document.getElementById('map_proveedor')?.value;
        const idxBase = document.getElementById('map_base')?.value;
        const idxIva = document.getElementById('map_iva')?.value;
        const idxIrpf = document.getElementById('map_irpf')?.value;
        
        if (idxFecha === '' || idxConcepto === '' || idxBase === '') continue;
        
        const base = parseFloat(row[idxBase]) || 0;
        const ivaPct = parseFloat(row[idxIva]) || 0;
        const irpfPct = parseFloat(row[idxIrpf]) || 0;
        const ivaAmt = (base * ivaPct) / 100;
        const irpfAmt = (base * irpfPct) / 100;

        item.fecha = String(row[idxFecha] || '').trim();
        item.concepto = String(row[idxConcepto] || '').trim();
        item.proveedor = idxProv !== '' ? String(row[idxProv] || '').trim() : '';
        item.base = base;
        item.iva = ivaPct;
        item.ivaPct = ivaPct;
        item.cuotaIva = ivaAmt;
        item.ivaAmt = ivaAmt;
        item.irpf = irpfPct;
        item.irpfPct = irpfPct;
        item.cuotaIrpf = irpfAmt;
        item.irpfAmt = irpfAmt;
        item.total = base + ivaAmt - irpfAmt;
        item.categoria = 'otros';
        item.deducible = 100;
        item.estado_pago = 'pagado';
        item.estado = 'PAGADO';
        
      } else if (type === 'facturas' || type === 'presupuestos') {
        const idxNum = document.getElementById('map_numero')?.value;
        const idxFecha = document.getElementById('map_fecha')?.value;
        const idxCliente = document.getElementById('map_cliente')?.value;
        const idxConcepto = document.getElementById('map_concepto')?.value;
        const idxBase = document.getElementById('map_base')?.value;
        const idxIva = document.getElementById('map_iva')?.value;
        const idxIrpf = document.getElementById('map_irpf')?.value;
        
        if (idxNum === '' || idxFecha === '' || idxBase === '') continue;
        
        const base = parseFloat(row[idxBase]) || 0;
        const ivaPct = idxIva !== '' && row[idxIva] !== undefined ? (parseFloat(row[idxIva]) || 0) : 21;
        const irpfPct = idxIrpf !== '' ? (parseFloat(row[idxIrpf]) || 0) : 0;
        const ivaAmt = (base * ivaPct) / 100;
        const irpfAmt = (base * irpfPct) / 100;
        const conceptoStr = idxConcepto !== '' && row[idxConcepto] ? String(row[idxConcepto]).trim() : 'Servicios';
        const clienteStr = idxCliente !== '' && row[idxCliente] ? String(row[idxCliente]).trim() : '';

        item.type = (type === 'facturas') ? 'factura' : 'presupuesto';
        item.num = String(row[idxNum] || '').trim();
        item.fecha = String(row[idxFecha] || '').trim();
        item.cliente = clienteStr;
        item.dni = '';
        item.direccion = '';
        item.partidas = [{
          concepto: conceptoStr,
          unidades: 1,
          precio: base,
          iva: ivaPct
        }];
        item.bruto = base;
        item.base = base;
        item.ivaPct = ivaPct;
        item.ivaAmt = ivaAmt;
        item.irpfPct = irpfPct;
        item.irpfAmt = irpfAmt;
        item.total = base + ivaAmt - irpfAmt;
        item.status = (type === 'facturas') ? 'cobrado' : 'pendiente';
        item.notas = 'Importado masivamente';
      } else if (type === 'activos') {
        const idxNombre = document.getElementById('map_nombre')?.value;
        const idxFecha = document.getElementById('map_fecha')?.value;
        const idxValor = document.getElementById('map_valor')?.value;
        const idxAmort = document.getElementById('map_amortizacion')?.value;
        
        if (idxNombre === '' || idxValor === '') continue;
        
        const valCompra = parseFloat(row[idxValor]) || 0;
        const amortPct = idxAmort !== '' ? (parseFloat(row[idxAmort]) || 0) : 0;
        item.nombre = String(row[idxNombre] || '').trim();
        item.fecha_compra = idxFecha !== '' ? String(row[idxFecha] || '').trim() : '';
        item.valor = valCompra;
        item.valor_adquisicion = valCompra;
        item.amort_anual = amortPct;
        item.amortizacion_anual = amortPct;
      }
      
      store.put(item);
      count++;
    }
    
    await new Promise((res, rej) => {
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    
    alert(`✅ Importación completada: ${count} registros insertados.`);
    const modal = document.getElementById('modal-import-mapping');
    if (modal) {
      modal.style.display = 'none';
      modal.classList.remove('active');
    }
    const fileInput = document.getElementById('import-mass-file');
    if (fileInput) fileInput.value = '';
    if (typeof updateDashboard === 'function') updateDashboard();
  } catch(e) {
    alert('❌ Error durante la importación: ' + e.message);
  }
}

// RETA Calculation & Suggestion Functions
async function renderProfileRetaSuggestion() {
  const box = document.getElementById('cfg-reta-suggestion-box');
  if (!box) return;

  const retaTipoSelect = document.getElementById('cfg-reta-tipo');
  const selectedTipo = retaTipoSelect ? retaTipoSelect.value : 'fisica';

  const baseInput = document.getElementById('cfg-reta-base');
  const quotaInput = document.getElementById('cfg-reta-cuota');
  const currentQuota = quotaInput ? (parseFloat(quotaInput.value) || 0) : 0;

  // Compute projection
  let proj = null;
  if (typeof calculateEstimatedRetaProjection === 'function') {
    proj = await calculateEstimatedRetaProjection(selectedTipo);
  }

  if (!proj || !proj.tramo) {
    box.innerHTML = `<span style="color:var(--text-dim);">Calculando recomendación de tramo RETA...</span>`;
    return;
  }

  const { tramo, minQuota, maxQuota, monthlyAverageYield, redPct } = proj;
  const eurStr = (val) => typeof eur === 'function' ? eur(val) : (parseFloat(val) || 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Status calculation
  let statusBadgeClass = 'aligned';
  let statusBadgeText = ' Alineado con tramo';
  let statusDetailText = `Tu cuota actual (<strong>${eurStr(currentQuota)} €/mes</strong>) está dentro del rango recomendado de tu tramo.`;

  if (currentQuota < minQuota - 0.05) {
    const diff = minQuota - currentQuota;
    statusBadgeClass = 'under';
    statusBadgeText = ' Por debajo del tramo';
    statusDetailText = `Tu cuota actual (<strong>${eurStr(currentQuota)} €/mes</strong>) es inferior al mínimo recomendado (<strong>${eurStr(minQuota)} €/mes</strong>). Riesgo de regularización anual de aprox. <strong>${eurStr(diff)} €/mes</strong> (${eurStr(diff * 12)} €/año).`;
  } else if (currentQuota > maxQuota + 0.05) {
    statusBadgeClass = 'over';
    statusBadgeText = ' Por encima del tramo';
    statusDetailText = `Tu cuota actual (<strong>${eurStr(currentQuota)} €/mes</strong>) supera el tramo estimado (<strong>${eurStr(maxQuota)} €/mes</strong>). Genera mayor protección social voluntaria.`;
  }

  box.innerHTML = `
    <div class="cfg-reta-box-header">
      <div class="cfg-reta-badge"> Sugerencia RETA (Ingresos Reales)</div>
      <span class="cfg-reta-status-badge ${statusBadgeClass}">${statusBadgeText}</span>
    </div>
    <div style="margin-bottom: 8px;">
      <div>Rendimiento neto mensual estimado: <strong>${eurStr(monthlyAverageYield)} €/mes</strong> <span style="font-size:10px; color:var(--text-dim);">(-${redPct}% gastos genéricos)</span></div>
      <div style="margin-top: 2px;">
        Tramo sugerido: <strong>${tramo.id}</strong> (Rendimientos de ${eurStr(tramo.minRend)} a ${eurStr(tramo.maxRend)} €/mes)
      </div>
      <div style="margin-top: 2px;">
        Bases recomendadas: <strong>${eurStr(tramo.minBase)} € – ${eurStr(tramo.maxBase)} €</strong>
      </div>
      <div style="margin-top: 2px;">
        Cuota sugerida (31,4%): <strong>${eurStr(minQuota)} € – ${eurStr(maxQuota)} €/mes</strong>
      </div>
    </div>
    <div style="font-size: 11px; margin-bottom: 10px; color: var(--text-dim); line-height: 1.35; padding: 6px 8px; background: rgba(0,0,0,0.08); border-radius: 6px;">
      ${statusDetailText}
    </div>
    <div style="display: flex; gap: 8px; flex-wrap: wrap;">
      <button type="button" class="cfg-reta-quick-btn" onclick="applyRetaBaseToProfile(${tramo.minBase}, ${minQuota})">
         Aplicar Mínimo (${eurStr(tramo.minBase)} € → ${eurStr(minQuota)} €/mes)
      </button>
      <button type="button" class="cfg-reta-quick-btn" style="background: rgba(255,255,255,0.04); color: var(--text-main); border-color: var(--border-color);" onclick="applyRetaBaseToProfile(${tramo.maxBase}, ${maxQuota})">
         Aplicar Máximo (${eurStr(tramo.maxBase)} € → ${eurStr(maxQuota)} €/mes)
      </button>
    </div>
  `;
}

function applyRetaBaseToProfile(base, cuota) {
  const baseInput = document.getElementById('cfg-reta-base');
  const quotaInput = document.getElementById('cfg-reta-cuota');
  if (baseInput) baseInput.value = base;
  if (quotaInput) quotaInput.value = cuota;
  renderProfileRetaSuggestion();
}

async function onProfileRetaTypeChange() {
  await renderProfileRetaSuggestion();
}

function onProfileRetaQuotaInput() {
  const baseInput = document.getElementById('cfg-reta-base');
  const quotaInput = document.getElementById('cfg-reta-cuota');
  if (baseInput && quotaInput) {
    const quotaVal = parseFloat(quotaInput.value) || 0;
    if (quotaVal > 0) {
      const estimatedBase = Math.round((quotaVal / 0.314 + Number.EPSILON) * 100) / 100;
      baseInput.value = estimatedBase;
    }
  }
  renderProfileRetaSuggestion();
}

function updateCalculatedRetaQuota() {
  const baseInput = document.getElementById('cfg-reta-base');
  const quotaInput = document.getElementById('cfg-reta-cuota');
  if (baseInput && quotaInput) {
    const baseVal = parseFloat(baseInput.value) || 0;
    const quotaVal = Math.round((baseVal * 0.314 + Number.EPSILON) * 100) / 100;
    quotaInput.value = quotaVal;
  }
  renderProfileRetaSuggestion();
}

// Expose globally
window.updateCalculatedRetaQuota = updateCalculatedRetaQuota;
window.renderProfileRetaSuggestion = renderProfileRetaSuggestion;
window.applyRetaBaseToProfile = applyRetaBaseToProfile;
window.onProfileRetaTypeChange = onProfileRetaTypeChange;
window.onProfileRetaQuotaInput = onProfileRetaQuotaInput;

/* ======================================================================
   INFORME DE POSICIÓN GLOBAL (KPIs & PDF EJECUTIVO)
   ====================================================================== */

async function showGlobalReportModal() {
  try {
    const modal = document.getElementById('modal-informe-global');
    if (modal) {
      modal.style.display = 'flex';
      modal.classList.add('active');
    }
    
    // Resetear filtros a valor por defecto
    const typeSelect = document.getElementById('rep-tipo-periodo');
    if (typeSelect) typeSelect.value = 'anio';
    
    await onReportPeriodTypeChange();
  } catch (err) {
    console.error("Error al abrir el informe global:", err);
    alert("No se pudo abrir la configuración del informe: " + err.message);
  }
}

function closeGlobalReportModal() {
  const modal = document.getElementById('modal-informe-global');
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove('active');
  }
}

async function onReportPeriodTypeChange() {
  try {
    const typeEl = document.getElementById('rep-tipo-periodo');
    const type = typeEl ? typeEl.value : 'anio';
    const sel = document.getElementById('rep-sel-periodo');
    if (!sel) return;
    sel.innerHTML = '';
    
    const docs = (await getAllFromDB()) || [];
    const gastos = (await getAllGastosFromDB()) || [];
    
    // Agrupar todos los años disponibles en los registros
    const years = new Set();
    years.add(new Date().getFullYear());
    
    docs.concat(gastos).forEach(d => {
      if (d && d.fecha) {
        const dDate = parseDateToObj(d.fecha);
        if (dDate && !isNaN(dDate.getTime())) {
          years.add(dDate.getFullYear());
        }
      }
    });
    
    const sortedYears = Array.from(years).sort((a, b) => b - a);
    
    if (type === 'anio') {
      sortedYears.forEach(y => {
        const opt = document.createElement('option');
        opt.value = y;
        opt.textContent = `Año Completo ${y}`;
        sel.appendChild(opt);
      });
    } else if (type === 'trimestre') {
      sortedYears.forEach(y => {
        for (let q = 1; q <= 4; q++) {
          const opt = document.createElement('option');
          opt.value = `${y}-Q${q}`;
          opt.textContent = `${q}º Trimestre (${y})`;
          sel.appendChild(opt);
        }
      });
    } else if (type === 'mes') {
      const monthNames = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
      ];
      sortedYears.forEach(y => {
        monthNames.forEach((m, idx) => {
          const opt = document.createElement('option');
          opt.value = `${y}-${idx}`;
          opt.textContent = `${m} (${y})`;
          sel.appendChild(opt);
        });
      });
    }
    
    await updateGlobalReport();
  } catch (err) {
    console.error("Error en onReportPeriodTypeChange:", err);
    alert("Error al cargar los períodos del informe: " + err.message);
  }
}

async function updateGlobalReport() {
  try {
    const typeEl = document.getElementById('rep-tipo-periodo');
    const type = typeEl ? typeEl.value : 'anio';
    const periodSelect = document.getElementById('rep-sel-periodo');
    const periodVal = periodSelect ? periodSelect.value : '';
    const anonEl = document.getElementById('rep-anonimizar');
    const anon = anonEl ? anonEl.checked : false;
    if (!periodVal) return;
    
    const docs = (await getAllFromDB()) || [];
    const allGastos = (await getAllGastosFromDB()) || [];
    
    let startPeriod, endPeriod;
    let monthsToAnalyze = [];
    
    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
  
  if (type === 'anio') {
    const year = parseInt(periodVal);
    startPeriod = new Date(year, 0, 1);
    endPeriod = new Date(year, 11, 31, 23, 59, 59);
    for (let m = 0; m < 12; m++) {
      monthsToAnalyze.push({ index: m, year: year });
    }
  } else if (type === 'trimestre') {
    const parts = periodVal.split('-');
    const y = parseInt(parts[0]);
    const q = parseInt(parts[1].replace('Q', ''));
    const startMonth = (q - 1) * 3;
    startPeriod = new Date(y, startMonth, 1);
    endPeriod = new Date(y, startMonth + 3, 0, 23, 59, 59);
    for (let m = startMonth; m < startMonth + 3; m++) {
      monthsToAnalyze.push({ index: m, year: y });
    }
  } else if (type === 'mes') {
    const parts = periodVal.split('-');
    const y = parseInt(parts[0]);
    const m = parseInt(parts[1]);
    startPeriod = new Date(y, m, 1);
    endPeriod = new Date(y, m + 1, 0, 23, 59, 59);
    monthsToAnalyze.push({ index: m, year: y });
  }
  
  // Filtrar facturas (sólo ingresos reales) en el rango temporal
  const filteredInvoices = docs.filter(d => {
    if (d.type !== 'factura') return false;
    const parts = parseInvoiceDate(d.fecha);
    if (parts.length === 3) {
      const dDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
      return dDate.getTime() >= startPeriod.getTime() && dDate.getTime() <= endPeriod.getTime();
    }
    return false;
  });
  
  // Filtrar gastos en el rango temporal
  const filteredGastos = allGastos.filter(g => {
    const gDate = new Date(g.fecha + 'T00:00:00');
    return gDate.getTime() >= startPeriod.getTime() && gDate.getTime() <= endPeriod.getTime();
  });
  
  // Calcular KPIs
  let totalFacturado = 0;
  let totalCobrado = 0;
  let totalGastos = 0;
  
  filteredInvoices.forEach(d => {
    totalFacturado += d.total || 0;
    if (d.status === 'cobrada') {
      totalCobrado += d.total || 0;
    }
  });
  
  filteredGastos.forEach(g => {
    if (g.tipo === 'inversion') {
      // Calcular la porción amortizable correspondiente al periodo analizado
      const gDate = new Date(g.fecha + 'T00:00:00');
      const startAmort = gDate.getTime() < startPeriod.getTime() ? startPeriod : gDate;
      const msDiff = endPeriod.getTime() - startAmort.getTime();
      let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
      if (daysActive < 0) daysActive = 0;
      const periodDays = Math.ceil((endPeriod.getTime() - startPeriod.getTime()) / (1000 * 60 * 60 * 24));
      if (daysActive > periodDays) daysActive = periodDays;
      const annualAmort = g.base * ((g.amortPct || 0) / 100);
      const dailyAmort = annualAmort / 365;
      totalGastos += dailyAmort * daysActive;
    } else {
      totalGastos += g.total || 0;
    }
  });
  
  const beneficio = totalFacturado - totalGastos;
  let margen = 0;
  if (totalFacturado > 0) {
    margen = (beneficio / totalFacturado) * 100;
  }
  const ratioCobro = totalFacturado > 0 ? (totalCobrado / totalFacturado) * 100 : 0;
  const ticketMedio = filteredInvoices.length > 0 ? totalFacturado / filteredInvoices.length : 0;
  
  // Rellenar KPIs en la interfaz
  document.getElementById('rep-kpi-facturado').textContent = eur(totalFacturado) + ' €';
  document.getElementById('rep-kpi-gastos').textContent = eur(totalGastos) + ' €';
  
  const benefEl = document.getElementById('rep-kpi-beneficio');
  benefEl.textContent = (beneficio >= 0 ? '+' : '') + eur(beneficio) + ' €';
  benefEl.style.color = beneficio >= 0 ? 'var(--success)' : 'var(--danger)';
  
  document.getElementById('rep-kpi-margen').textContent = margen.toFixed(1) + ' %';
  document.getElementById('rep-kpi-ratio-cobro').textContent = eur(totalCobrado) + ' € (' + ratioCobro.toFixed(0) + '%)';
  document.getElementById('rep-kpi-ticket-medio').textContent = eur(ticketMedio) + ' €';
  
  // Rellenar tabla de desglose
  const tbody = document.getElementById('rep-tabla-desglose');
  tbody.innerHTML = '';
  
  monthsToAnalyze.forEach(m => {
    let mFacturado = 0;
    let mGastos = 0;
    
    filteredInvoices.forEach(d => {
      const parts = parseInvoiceDate(d.fecha);
      const dMonth = parseInt(parts[1]) - 1;
      const dYear = parseInt(parts[2]);
      if (dYear === m.year && dMonth === m.index) {
        mFacturado += d.total || 0;
      }
    });
    
    filteredGastos.forEach(g => {
      const gDate = new Date(g.fecha + 'T00:00:00');
      const docMonth = gDate.getMonth();
      const docYear = gDate.getFullYear();
      if (docYear === m.year && docMonth === m.index) {
        if (g.tipo === 'inversion') {
          const startM = new Date(m.year, m.index, 1);
          const endM = new Date(m.year, m.index + 1, 0, 23, 59, 59);
          const startAmort = gDate.getTime() < startM.getTime() ? startM : gDate;
          const msDiff = endM.getTime() - startAmort.getTime();
          let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
          if (daysActive < 0) daysActive = 0;
          const periodDays = Math.ceil((endM.getTime() - startM.getTime()) / (1000 * 60 * 60 * 24));
          if (daysActive > periodDays) daysActive = periodDays;
          const annualAmort = g.base * ((g.amortPct || 0) / 100);
          const dailyAmort = annualAmort / 365;
          mGastos += dailyAmort * daysActive;
        } else {
          mGastos += g.total || 0;
        }
      }
    });
    
    const mBeneficio = mFacturado - mGastos;
    let mMargen = 0;
    if (mFacturado > 0) {
      mMargen = (mBeneficio / mFacturado) * 100;
    }
    
    if (type === 'anio' || mFacturado > 0 || mGastos > 0) {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-color)';
      tr.innerHTML = `
        <td style="padding:8px 4px; font-weight:600;">${monthNames[m.index]}</td>
        <td style="padding:8px 4px; text-align:right;">${eur(mFacturado)} €</td>
        <td style="padding:8px 4px; text-align:right; color:var(--danger);">${eur(mGastos)} €</td>
        <td style="padding:8px 4px; text-align:right; font-weight:700; color:${mBeneficio >= 0 ? 'var(--success)' : 'var(--danger)'};">${mBeneficio >= 0 ? '+' : ''}${eur(mBeneficio)} €</td>
        <td style="padding:8px 4px; text-align:right; font-weight:600; color:#367aa1;">${mMargen.toFixed(1)}%</td>
      `;
      tbody.appendChild(tr);
    }
  });
  
  // Concentración de clientes (Top 3)
  const clientRevenue = {};
  filteredInvoices.forEach(d => {
    const cName = (d.cliente || 'Sin Cliente').trim();
    clientRevenue[cName] = (clientRevenue[cName] || 0) + (d.total || 0);
  });
  
  const sortedClients = Object.entries(clientRevenue)
    .sort((a,b) => b[1] - a[1])
    .slice(0, 3);
    
  const rankContainer = document.getElementById('rep-ranking-clientes');
  rankContainer.innerHTML = '';
  
  if (sortedClients.length === 0) {
    rankContainer.innerHTML = `<div style="font-size:12px; color:var(--text-dim); text-align:center; padding:10px 0;">No hay ingresos de clientes registrados en este periodo.</div>`;
  } else {
    sortedClients.forEach(([cName, amount], idx) => {
      const letters = ['A', 'B', 'C'];
      const displayName = anon ? `Cliente Anonimizado ${letters[idx] || (idx + 1)}` : cName;
      const percentage = totalFacturado > 0 ? (amount / totalFacturado) * 100 : 0;
      
      const item = document.createElement('div');
      item.style = 'display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.02); border:1px solid var(--border-color); border-radius:8px; padding:10px 14px;';
      item.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="font-size:16px; font-weight:900; color:var(--primary); width:20px;">#${idx+1}</span>
          <span style="font-size:13px; font-weight:700;">${esc(displayName)}</span>
        </div>
        <div style="text-align:right;">
          <span style="font-size:13px; font-weight:800; color:var(--primary);">${eur(amount)} €</span>
          <span style="font-size:10px; color:var(--text-dim); display:block;">${percentage.toFixed(1)}% del total</span>
        </div>
      `;
      rankContainer.appendChild(item);
    });
  }
  } catch (err) {
    console.error("Error en updateGlobalReport:", err);
    alert("Error al actualizar el informe global: " + err.message);
  }
}

async function exportGlobalReportPDF() {
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  let companyName = 'Mi Empresa';
  let companyNif = '';
  try {
    const profStr = localStorage.getItem('autogest_profile_' + activeId);
    if (profStr) {
      const prof = JSON.parse(profStr);
      companyName = prof.emisorName || 'Mi Empresa';
      companyNif = prof.emisorNif || '';
    }
  } catch(e){}

  const periodSelect = document.getElementById('rep-sel-periodo');
  const periodText = periodSelect ? periodSelect.options[periodSelect.selectedIndex].text : '';
  const anon = document.getElementById('rep-anonimizar').checked;

  // Clona la información para dibujarla en un A4 corporativo limpio
  const printEl = document.createElement('div');
  printEl.style = 'width:800px; padding:45px; background:#ffffff; color:#222222; font-family:"Helvetica Neue", Arial, sans-serif; box-sizing:border-box; position:absolute; left:-9999px; top:0;';
  
  // Header Corporativo
  let headerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #367aa1; padding-bottom:15px; margin-bottom:25px;">
      <div>
        <h1 style="font-size:26px; font-weight:800; color:#222; margin:0; text-transform:uppercase; letter-spacing:0.5px;">${companyName}</h1>
        <p style="font-size:12px; color:#666; margin:4px 0 0 0;">NIF: ${companyNif}</p>
      </div>
      <div style="text-align:right;">
        <h2 style="font-size:14px; font-weight:700; color:#367aa1; margin:0; text-transform:uppercase; letter-spacing:0.5px;">INFORME DE POSICIÓN GLOBAL</h2>
        <p style="font-size:11px; color:#555; margin:4px 0 0 0; font-weight:600; background:#f4f9f9; padding:4px 8px; border-radius:4px; border:1px solid #e1eded; display:inline-block;">${periodText}</p>
      </div>
    </div>
  `;
  
  // Obtener KPIs del modal
  const facturado = document.getElementById('rep-kpi-facturado').textContent;
  const gastos = document.getElementById('rep-kpi-gastos').textContent;
  const beneficio = document.getElementById('rep-kpi-beneficio').textContent;
  const margen = document.getElementById('rep-kpi-margen').textContent;
  const ratioCobro = document.getElementById('rep-kpi-ratio-cobro').textContent;
  const ticketMedio = document.getElementById('rep-kpi-ticket-medio').textContent;
  const beneficioColor = beneficio.startsWith('-') ? '#d32f2f' : '#2e7d32';

  let kpisHTML = `
    <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:30px;">
      <div style="background:#fcfcfc; border:1px solid #e2e2e2; border-radius:8px; padding:12px; text-align:center;">
        <div style="font-size:9px; font-weight:700; color:#666; text-transform:uppercase; margin-bottom:6px; letter-spacing:0.5px;">Facturado (Devengo)</div>
        <div style="font-size:16px; font-weight:900; color:#bfa25c;">${facturado}</div>
      </div>
      <div style="background:#fcfcfc; border:1px solid #e2e2e2; border-radius:8px; padding:12px; text-align:center;">
        <div style="font-size:9px; font-weight:700; color:#666; text-transform:uppercase; margin-bottom:6px; letter-spacing:0.5px;">Gastos Deducibles</div>
        <div style="font-size:16px; font-weight:900; color:#d32f2f;">${gastos}</div>
      </div>
      <div style="background:#fcfcfc; border:1px solid #e2e2e2; border-radius:8px; padding:12px; text-align:center;">
        <div style="font-size:9px; font-weight:700; color:#666; text-transform:uppercase; margin-bottom:6px; letter-spacing:0.5px;">Resultado Neto</div>
        <div style="font-size:16px; font-weight:900; color:${beneficioColor};">${beneficio}</div>
      </div>
      <div style="background:#fcfcfc; border:1px solid #e2e2e2; border-radius:8px; padding:12px; text-align:center;">
        <div style="font-size:9px; font-weight:700; color:#666; text-transform:uppercase; margin-bottom:6px; letter-spacing:0.5px;">Margen de Beneficio</div>
        <div style="font-size:16px; font-weight:900; color:#367aa1;">${margen}</div>
      </div>
      <div style="background:#fcfcfc; border:1px solid #e2e2e2; border-radius:8px; padding:12px; text-align:center;">
        <div style="font-size:9px; font-weight:700; color:#666; text-transform:uppercase; margin-bottom:6px; letter-spacing:0.5px;">Cobrado / Ratio Caja</div>
        <div style="font-size:14px; font-weight:900; color:#333;">${ratioCobro}</div>
      </div>
      <div style="background:#fcfcfc; border:1px solid #e2e2e2; border-radius:8px; padding:12px; text-align:center;">
        <div style="font-size:9px; font-weight:700; color:#666; text-transform:uppercase; margin-bottom:6px; letter-spacing:0.5px;">Ticket Medio</div>
        <div style="font-size:16px; font-weight:900; color:#333;">${ticketMedio}</div>
      </div>
    </div>
  `;

  // Duplicar tabla
  const originalTableHTML = document.getElementById('rep-tabla-desglose').innerHTML;
  let tableHTML = `
    <div style="margin-bottom:30px;">
      <h3 style="font-size:12px; font-weight:800; color:#367aa1; border-bottom:1px solid #ddd; padding-bottom:6px; margin:0 0 12px 0; text-transform:uppercase; letter-spacing:0.5px;"> Evolución Mensual</h3>
      <table style="width:100%; border-collapse:collapse; font-size:11px; text-align:left;">
        <thead>
          <tr style="border-bottom:2px solid #ddd; color:#555;">
            <th style="padding:6px 4px;">Mes</th>
            <th style="padding:6px 4px; text-align:right;">Ingresos (€)</th>
            <th style="padding:6px 4px; text-align:right;">Gastos (€)</th>
            <th style="padding:6px 4px; text-align:right;">Beneficio (€)</th>
            <th style="padding:6px 4px; text-align:right;">Margen %</th>
          </tr>
        </thead>
        <tbody>
          ${originalTableHTML}
        </tbody>
      </table>
    </div>
  `;

  // Duplicar ranking
  const originalRankingHTML = document.getElementById('rep-ranking-clientes').innerHTML;
  let rankingHTML = `
    <div style="margin-bottom:35px;">
      <h3 style="font-size:12px; font-weight:800; color:#367aa1; border-bottom:1px solid #ddd; padding-bottom:6px; margin:0 0 12px 0; text-transform:uppercase; letter-spacing:0.5px;"> Concentración de Clientes (Top 3)</h3>
      <div style="display:flex; flex-direction:column; gap:6px;">
        ${originalRankingHTML}
      </div>
    </div>
  `;

  // Certificación legal de datos
  const dateObj = new Date();
  const certDateStr = String(dateObj.getDate()).padStart(2, '0') + '/' + String(dateObj.getMonth() + 1).padStart(2, '0') + '/' + dateObj.getFullYear() + ' ' + String(dateObj.getHours()).padStart(2, '0') + ':' + String(dateObj.getMinutes()).padStart(2, '0');
  let certHTML = `
    <div style="background:#fafafa; border:1px solid #e5e5e5; border-radius:6px; padding:12px; font-size:10px; color:#555; line-height:1.4; margin-top:20px; box-sizing:border-box;">
       <strong>Certificado de Trazabilidad Comercial</strong><br>
      Este documento es una representación fiel de los registros almacenados de forma local e inalterable en la aplicación AUTOGEST de acuerdo al Real Decreto 1007/2023 (VeriFactu). Los sellos criptográficos encadenados se encuentran archivados en la base de datos de la empresa.
      <div style="margin-top:6px; font-size:9px; color:#777; text-align:right;">Generado el ${certDateStr}</div>
    </div>
  `;

  printEl.innerHTML = headerHTML + kpisHTML + tableHTML + rankingHTML + certHTML;
  document.body.appendChild(printEl);

  // Forzar estilos de color y fondos en la impresión
  const elements = printEl.getElementsByTagName('*');
  for (let el of elements) {
    el.style.webkitPrintColorAdjust = 'exact';
    el.style.printColorAdjust = 'exact';
  }

  // Generar PDF usando html2canvas y jsPDF
  try {
    const canvas = await html2canvas(printEl, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    let MyjsPDF = window.jsPDF;
    if (!MyjsPDF && window.jspdf) MyjsPDF = window.jspdf.jsPDF;
    if (!MyjsPDF) throw new Error("Librería jsPDF no encontrada.");

    const pdf = new MyjsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgHeightMm = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, imgHeightMm);

    const cleanCompanyName = companyName.replace(/[^a-z0-9]+/gi, '-').toUpperCase().replace(/^-|-$/g, '');
    const cleanPeriod = periodText.replace(/[^a-z0-9]+/gi, '-').toUpperCase();
    const pdfFilename = `AUTOGEST-INFORME-${cleanCompanyName}-${cleanPeriod}.pdf`;

    const pdfBlobUrl = pdf.output('bloburl');
    let html = `<div style="height:100%; display:flex; flex-direction:column; min-height:600px;">
                  <h4 style="color:var(--primary); margin: 0 0 10px 0;">Vista Previa de Documento A4</h4>
                  <iframe src="${pdfBlobUrl}" style="width:100%; flex:1; border:none; border-radius:8px;"></iframe>
                </div>`;

    if (typeof showPreviewExportModal === 'function') {
      showPreviewExportModal(html, async () => {
        const pdfBlob = pdf.output('blob');
        const file = new File([pdfBlob], pdfFilename, { type: "application/pdf" });

        let shared = false;
        try {
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: `Informe Global - ${companyName}`, text: `Informe ejecutivo exportado desde AUTOGEST` });
            shared = true;
          }
        } catch (e) {}

        if (!shared) {
          downloadBlob(pdfBlob, pdfFilename);
        }
      });
    } else {
      const pdfBlob = pdf.output('blob');
      const file = new File([pdfBlob], pdfFilename, { type: "application/pdf" });

      let shared = false;
      try {
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: `Informe Global - ${companyName}`, text: `Informe ejecutivo exportado desde AUTOGEST` });
          shared = true;
        }
      } catch (e) {}

      if (!shared) {
        downloadBlob(pdfBlob, pdfFilename);
      }
    }
  } catch(err) {
    alert("Error al generar el PDF del informe: " + err.message);
  } finally {
    document.body.removeChild(printEl);
  }
}

// Exponer funciones globales
window.showGlobalReportModal = showGlobalReportModal;
window.closeGlobalReportModal = closeGlobalReportModal;
window.onReportPeriodTypeChange = onReportPeriodTypeChange;
window.updateGlobalReport = updateGlobalReport;
window.exportGlobalReportPDF = exportGlobalReportPDF;

