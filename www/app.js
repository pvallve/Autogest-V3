// --- LocalStorage Migration (AUTOGEST -> AUTOGEST) ---
(function migrateLocalStorage() {
  const keysToMigrate = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.includes('konta_')) {
      keysToMigrate.push(key);
    }
  }
  keysToMigrate.forEach(oldKey => {
    const newKey = oldKey.replace('konta_', 'autogest_');
    if (!localStorage.getItem(newKey)) {
      localStorage.setItem(newKey, localStorage.getItem(oldKey));
    }
    localStorage.removeItem(oldKey);
  });
})();

// --- Service Worker Registration ---
const isLocalFile = window.location.protocol === 'file:';
const isElectronEnv = /electron/i.test(navigator.userAgent);
const isDevHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname === '::1';

if (isLocalFile || isElectronEnv || isDevHost) {
  // Desregistrar Service Workers existentes y purgar cachés en entornos de desarrollo / locales (no disponible bajo protocolo file://)
  if (!isLocalFile && 'serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistrations === 'function') {
    try {
      navigator.serviceWorker.getRegistrations().then(registrations => {
        for (const registration of registrations) {
          registration.unregister().then(success => {
            if (success) console.log(' Service Worker desregistrado con éxito en entorno local/desarrollo.');
          });
        }
      }).catch(err => console.warn('Error al limpiar service worker:', err));
    } catch (e) {}
  }
  if (!isLocalFile && 'caches' in window) {
    try {
      caches.keys().then(keys => {
        keys.forEach(k => caches.delete(k));
      }).catch(() => {});
    } catch (e) {}
  }
} else if ('serviceWorker' in navigator) {
  // Registro estándar solo en entornos Web/PWA reales en producción
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      console.log(' Service Worker registrado para entorno Web/PWA.');
    }).catch(err => {
      console.warn('Error al registrar Service Worker:', err);
    });
  });
}

// --- Dynamic Subtitle Helper ---
function setHeaderSubtitle(key, fallback) {
  const el = document.getElementById('header-subtitle');
  if (el) {
    el.setAttribute('data-i18n', key);
    el.textContent = typeof t === 'function' ? t(key) : fallback;
  }
}

// --- Global State & Date Helpers ---
let currentDocId = null; 
let currentDocMode = 'presupuesto'; 
if (typeof window !== 'undefined') window.currentDocMode = currentDocMode;
let currentStatus = 'pendiente';
let currentRecurrentesTab = 'clientes'; 
let activeDashPeriod = 'mes';
let activeDashPeriodValue = null;

let gastosSortKey = 'fecha';
let gastosSortDesc = true;
let recurrentsSortKey = 'inicio';
let recurrentsSortDesc = false;

let ivaRate = 21;
let irpfRate = 0;
let anticipoRate = 0;
let fotoDataUrl = null;
let partidas = [{desc:'', cant:1, unidad:'uds', precio:'', iva:21}];

function getTodayDateStr() {
  const d = new Date();
  const p = n => String(n).padStart(2,'0');
  return `${p(d.getDate())} / ${p(d.getMonth()+1)} / ${d.getFullYear()}`;
}

function getMonthYearStr() {
  const d = new Date();
  const p = n => String(n).padStart(2,'0');
  return `${d.getFullYear()}${p(d.getMonth()+1)}`;
}

// --- Profile & Configuration (AUTOGEST Vacío por Defecto) ---
const DEFAULT_PROFILE = {
  emisorName: '',
  emisorTitular: '',
  emisorNif: '',
  emisorDir: '',
  emisorCP: '',
  emisorDirOperativa: '',
  jurisdictionMode: 'auto',
  taxRegime: 'comun',
  emisorTel: '',
  emisorEmail: '', // Nuevo campo
  companyLogo: '',  // Carga de logotipo corporativo (Base64)
  themePreset: 'copper', // Tema por defecto
  accentColor: '#367AA1', // Color corporativo por defecto en PDF
  iaeCode: '', // Código de epígrafe IAE
  cnaeCode: '', // Código CNAE oficial (ej. '6201')
  cnaeDesc: '', // Descripción de la actividad según CNAE
  fechaInicioActividad: '', // Fecha de alta censal en Hacienda (YYYY-MM-DD)
  seguridadSocialNaf: '', // Nº de Afiliación a la Seguridad Social (NAF / NASS, 12 dígitos)
  seguridadSocialCcc: '', // Código Cuenta Cotización (CCC, 11 dígitos)
  colegioProfesional: '', // Nombre del colegio oficial
  numeroColegiado: '', // Número de colegiado profesional
  actividad: {
    categoriaVentas: false,
    categoriaServicios: false,
    opeIntracomunitarias: false,
    opeExtracomunitarias: false
  },
  genero: 'no_especificado', // 'no_especificado' | 'mujer' | 'hombre'
  familia: {
    numHijos: 0,
    hijos: [], // Array: [{ anyoNacimiento: 2023, discapacidad: false, guarderiaGastos: 0, tipoCustodia: 'total' }] // discapacidad: true|false, tipoCustodia: 'total' | 'compartida'
    vivienda: 'propiedad', // 'propiedad' | 'alquiler' | 'propiedad_hipoteca_antigua'
    discapacidadContribuyente: 0, // 0 | 33 | 65
    anyoNacimientoTitular: null, // O edad manual
    estadoCivil: 'soltero', // 'soltero' | 'casado' | 'separado_divorciado' | 'viudo'
    conyugeIngresos: 0, // Ingresos netos estimados anuales del cónyuge
    numAscendientes65: 0, // Ascendientes > 65 años (o disc. ≥33%) convivientes sin rentas > 8.000 €
    numAscendientes75: 0  // De los anteriores, cuántos superan los 75 años
  },
  banco: '', 
  titular: '', 
  iban: '', 
  swift: '', 
  bizumPhone: '',
  bizumEnabled: false,
  ivaRateA: 21,     // Preferencias iniciales genéricas de AUTOGEST
  ivaRateB: 10, 
  anticipoRate: 0,
  currency: 'EUR',
  saldoInicial: 0,
  entityType: 'autonomo', // 'autonomo', 'sociedad', 'jubilado', 'personal'
  ivaEnabled: true,
  recargoEquivalencia: false,
  rgpdType: 'standard',
  mercRegistro: '',
  mercTomo: '',
  mercFolio: '',
  mercSeccion: '',
  mercHoja: '',
  mercInscripcion: '',
  retaTipo: 'fisica',
  retaBase: 950.98,
  retaCuota: 298.61,
  vehiculos: [],
  inmuebles: [],
  empleados: [],
  prorrataIva: 100,
  sociedadTaxMode: 'micro_19_21',
  sociedadM202Modalidad: 'art40_2',
  sociedadUltimaCuota200: 0,
  sociedadBinsPendientes: 0,
  rendimientoNetoAnioAnterior: null,
  irpfRegime: 'directa',
  modulosActivityKey: 'hosteleria_cafe',
  modulosRendimientoAnual: 18500,
  modulosAsalariados: 0,
  ossEnabled: false,
  specialCollective: 'ninguno',
  reagpTipo: 'agricola_12',
  marinoGrupo: '2a',
  cbSharePct: 50,
  cbComuneros: [],
  syncProvider: 'none',
  gdriveFolderId: '',
  teamMembers: [],
  cloudAutoSync: false,
  webdavUrl: '',
  webdavUser: '',
  webdavPass: '',
  autoBackupEnabled: false,
  tarifaHoraMinima: null,
  tarifaHoraSupervivencia: null,
  pricingConfig: null
};

if (typeof window !== 'undefined') {
  window.DEFAULT_PROFILE = DEFAULT_PROFILE;
}

function getProfilesList() {
  try {
    const p = localStorage.getItem('autogest_profiles');
    if (p) {
      const parsed = JSON.parse(p);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}

  // Probar migración retrocompatible silenciosa
  const legacyProfileStr = localStorage.getItem('autogest_profile_legacy') || localStorage.getItem('autogest_profile');
  if (legacyProfileStr) {
    try {
      const legacyData = JSON.parse(legacyProfileStr);
      const legacyName = legacyData.emisorName || legacyData.emisorTitular || 'Empresa Heredada';
      const legacyNif = legacyData.emisorNif || '';
      const legacyLogo = legacyData.companyLogo || '';
      const legacyTheme = legacyData.themePreset || 'copper';

      const legacyMeta = {
        id: 'legacy',
        name: legacyName,
        nif: legacyNif,
        logo: legacyLogo,
        dbName: 'AutogestDB',
        themePreset: legacyTheme
      };

      // Guardar el perfil completo y metadatos sincronizados
      localStorage.setItem('autogest_profile_legacy', legacyProfileStr);
      localStorage.setItem('autogest_profile', legacyProfileStr);
      localStorage.setItem('autogest_profiles', JSON.stringify([legacyMeta]));
      localStorage.setItem('autogest_active_profile_id', 'legacy');

      return [legacyMeta];
    } catch (e) {
      console.error('Error during legacy migration:', e);
    }
  }
  return [];
}

function getProfile() {
  try {
    let activeId = localStorage.getItem('autogest_active_profile_id');
    if (!activeId || activeId === 'null') {
      const profiles = getProfilesList();
      if (profiles && profiles.length > 0 && profiles[0].id) {
        activeId = profiles[0].id;
        localStorage.setItem('autogest_active_profile_id', activeId);
      } else {
        activeId = 'legacy';
      }
    }
    
    let p = localStorage.getItem('autogest_profile_' + activeId);
    if (!p && (activeId === 'legacy' || activeId === 'null' || !activeId)) {
      p = localStorage.getItem('autogest_profile_legacy') || localStorage.getItem('autogest_profile');
      if (p) {
        localStorage.setItem('autogest_profile_legacy', p);
        localStorage.setItem('autogest_profile', p);
      }
    }
    if (!p) {
      p = localStorage.getItem('autogest_profile') || localStorage.getItem('autogest_profile_legacy');
    }
    if (p) {
      const parsed = JSON.parse(p);
      const profile = Object.assign({}, DEFAULT_PROFILE, parsed);
      if (!profile.accentColor || profile.accentColor.toLowerCase() === '#1a1a1a') {
        profile.accentColor = '#367AA1';
      }
      profile.actividad = Object.assign({}, DEFAULT_PROFILE.actividad, parsed.actividad || {});
      profile.familia = Object.assign({}, DEFAULT_PROFILE.familia, parsed.familia || {});
      if (!Array.isArray(profile.familia.hijos)) {
        profile.familia.hijos = [];
      }
      if (!profile.syncProvider) {
        profile.syncProvider = localStorage.getItem('autogest_sync_provider') || 'none';
      }
      if (profile.cloudAutoSync === undefined) {
        profile.cloudAutoSync = localStorage.getItem('autogest_cloud_auto_sync') === 'true';
      }
      return profile;
    }
  } catch (e) {
    console.warn('Error leyendo perfil de localStorage:', e);
  }
  const profile = Object.assign({}, DEFAULT_PROFILE);
  profile.actividad = Object.assign({}, DEFAULT_PROFILE.actividad);
  profile.familia = Object.assign({}, DEFAULT_PROFILE.familia);
  profile.familia.hijos = [];
  if (!profile.syncProvider) {
    profile.syncProvider = localStorage.getItem('autogest_sync_provider') || 'none';
  }
  if (profile.cloudAutoSync === undefined) {
    profile.cloudAutoSync = localStorage.getItem('autogest_cloud_auto_sync') === 'true';
  }
  return profile;
}

function saveProfile(prof, profId = null) {
  const activeId = profId || localStorage.getItem('autogest_active_profile_id') || 'legacy';
  const profStr = JSON.stringify(prof);
  
  localStorage.setItem('autogest_profile_' + activeId, profStr);
  if (activeId === 'legacy') {
    localStorage.setItem('autogest_profile', profStr);
    localStorage.setItem('autogest_profile_legacy', profStr);
  }
  
  if (prof.syncProvider) {
    localStorage.setItem('autogest_sync_provider', prof.syncProvider);
  }
  if (prof.cloudAutoSync !== undefined) {
    localStorage.setItem('autogest_cloud_auto_sync', prof.cloudAutoSync ? 'true' : 'false');
  }
  if (prof.autoBackupEnabled !== undefined) {
    localStorage.setItem('autogest_auto_backup_enabled', prof.autoBackupEnabled ? 'true' : 'false');
  }
  
  const profiles = getProfilesList();
  let meta = profiles.find(p => p.id === activeId);
  if (!meta) {
    meta = { id: activeId, dbName: activeId === 'legacy' ? 'AutogestDB' : ('AutogestDB_' + activeId) };
    profiles.push(meta);
  }
  meta.name = prof.emisorName || meta.name || 'Mi Empresa';
  meta.nif = prof.emisorNif || meta.nif || '';
  meta.logo = prof.companyLogo || meta.logo || '';
  meta.themePreset = prof.themePreset || meta.themePreset || 'copper';
  localStorage.setItem('autogest_profiles', JSON.stringify(profiles));
  
  if (typeof saveProfileToIndexedDB === 'function') {
    saveProfileToIndexedDB(activeId, prof).catch(e => console.warn('Error guardando perfil en IndexedDB:', e));
  }
  if (typeof applyProfileUITheme === 'function') {
    applyProfileUITheme();
  }
}
window.saveProfile = saveProfile;

function goToProfileSelection() {
  if (history.state && history.state.view !== 'profile-selection') {
    history.replaceState({ view: 'profile-selection' }, '');
  }
  hideAllViews();
  setEntryScreenMode(true);
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'none';
  const exitBtn = document.getElementById('btn-exit-profile');
  if (exitBtn) exitBtn.style.display = 'none';
  const privBtn = document.getElementById('btn-privacy');
  if (privBtn) privBtn.style.display = 'none';
  const ayudasBtn = document.getElementById('btn-ayudas');
  if (ayudasBtn) ayudasBtn.style.display = 'none';
  
  setHeaderSubtitle('header_company_selection', 'Selección de Empresa');
  
  // Ocultar logo corporativo y título en cabecera mientras estemos seleccionando
  const logoEl = document.getElementById('header-logo-img');
  if (logoEl) logoEl.style.display = 'none';
  const titleTextEl = document.getElementById('header-title-text');
  if (titleTextEl) titleTextEl.textContent = 'AUTOGEST';

  renderProfileSelectionGrid();
  
  const sel = document.getElementById('view-profile-selection');
  if (sel) {
    sel.classList.add('active');
    sel.style.display = 'flex';
  }
}

function renderProfileSelectionGrid() {
  const grid = document.getElementById('profile-selection-grid');
  if (!grid) return;
  grid.innerHTML = '';
  
  const profiles = getProfilesList();
  
  profiles.forEach(prof => {
    const card = document.createElement('div');
    card.className = 'profile-selection-card';
    
    card.onclick = (e) => {
      if (e.target.closest('.btn-delete-profile') || e.target.closest('.btn-clone-profile')) return;
      selectProfile(prof.id);
    };
    
    // Resolve entityType for older profiles that might not have it in list metadata
    let entityType = prof.entityType;
    if (!entityType) {
      const pKey = prof.id === 'legacy' ? 'autogest_profile' : ('autogest_profile_' + prof.id);
      const rawP = localStorage.getItem(pKey);
      if (rawP) {
        try {
          const parsedP = JSON.parse(rawP);
          entityType = parsedP.entityType;
        } catch (e) {}
      }
    }
    if (!entityType) entityType = 'autonomo';
    
    // Archetype Icon, Label and Badge Class
    let archetypeIconId = 'ag-icon-user';
    let archetypeLabelKey = 'archetype_autonomo_title';
    let archetypeBadgeClass = 'profile-badge-autonomo';
    
    if (entityType === 'sociedad') {
      archetypeIconId = 'ag-icon-building';
      archetypeLabelKey = 'archetype_sociedad_title';
      archetypeBadgeClass = 'profile-badge-sociedad';
    } else if (entityType === 'comunidad_bienes') {
      archetypeIconId = 'ag-icon-users';
      archetypeLabelKey = 'Comunidad de Bienes (M184)';
      archetypeBadgeClass = 'profile-badge-sociedad';
    } else if (entityType === 'jubilado') {
      archetypeIconId = 'ag-icon-sparkles';
      archetypeLabelKey = 'archetype_jubilado_title';
      archetypeBadgeClass = 'profile-badge-jubilado';
    } else if (entityType === 'personal') {
      archetypeIconId = 'ag-icon-home';
      archetypeLabelKey = 'archetype_personal_title';
      archetypeBadgeClass = 'profile-badge-personal';
    }
    
    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete-profile';
    delBtn.innerHTML = '<svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-trash"/></svg>';
    delBtn.title = (typeof t === 'function' && t('tooltip_delete_profile')) ? t('tooltip_delete_profile') : 'Eliminar Perfil';
    delBtn.style = 'position:absolute; top:8px; right:8px; background:rgba(255,0,0,0.1); border:none; border-radius:50%; width:30px; height:30px; cursor:pointer; display:flex; align-items:center; justify-content:center; opacity:0.8; transition:all 0.2s; z-index:10; font-size:14px;';
    delBtn.onclick = (e) => {
      e.stopPropagation();
      confirmDeleteProfile(prof.id, prof.name);
    };
    card.appendChild(delBtn);
    
    const cloneBtn = document.createElement('button');
    cloneBtn.className = 'btn-clone-profile';
    cloneBtn.innerHTML = '<svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-file-spreadsheet"/></svg>';
    cloneBtn.title = (typeof t === 'function' && t('tooltip_clone_profile')) ? t('tooltip_clone_profile') : 'Duplicar Perfil';
    cloneBtn.style = 'position:absolute; top:8px; right:44px; background:rgba(255,255,255,0.1); border:none; border-radius:50%; width:30px; height:30px; cursor:pointer; display:flex; align-items:center; justify-content:center; opacity:0.8; transition:all 0.2s; z-index:10; font-size:14px;';
    cloneBtn.onclick = (e) => {
      e.stopPropagation();
      cloneProfile(prof.id, prof.name);
    };
    card.appendChild(cloneBtn);
    
    const avatarWrap = document.createElement('div');
    avatarWrap.className = 'profile-avatar-wrap';
    if (prof.logo) {
      const img = document.createElement('img');
      img.className = 'profile-avatar-img';
      img.src = prof.logo;
      img.alt = prof.name;
      img.onerror = () => {
        img.style.display = 'none';
        if (!avatarWrap.querySelector('.profile-avatar-icon')) {
          const fallbackIcon = document.createElement('span');
          fallbackIcon.className = 'profile-avatar-icon';
          fallbackIcon.innerHTML = `<svg class="ag-icon ag-icon-md ag-icon-primary"><use href="#${archetypeIconId}"/></svg>`;
          avatarWrap.appendChild(fallbackIcon);
        }
      };
      avatarWrap.appendChild(img);
    } else {
      const icon = document.createElement('span');
      icon.className = 'profile-avatar-icon';
      icon.innerHTML = `<svg class="ag-icon ag-icon-md ag-icon-primary"><use href="#${archetypeIconId}"/></svg>`;
      avatarWrap.appendChild(icon);
    }
    card.appendChild(avatarWrap);
    
    const nameEl = document.createElement('div');
    nameEl.className = 'profile-card-name';
    nameEl.textContent = prof.name || (entityType === 'personal' || entityType === 'jubilado' ? 'Espacio Personal' : 'Empresa Sin Nombre');
    card.appendChild(nameEl);
    
    // Archetype Badge
    const badgeEl = document.createElement('div');
    badgeEl.className = `profile-card-badge ${archetypeBadgeClass}`;
    const badgeLabel = (typeof t === 'function' && t(archetypeLabelKey)) ? t(archetypeLabelKey) : entityType;
    badgeEl.innerHTML = `<svg class="ag-icon ag-icon-xs" style="width:12px;height:12px;"><use href="#${archetypeIconId}"/></svg> <span>${badgeLabel}</span>`;
    card.appendChild(badgeEl);
    
    const nifEl = document.createElement('div');
    nifEl.className = 'profile-card-nif';
    let nifText = prof.nif;
    if (!nifText) {
      if (entityType === 'jubilado') {
        nifText = (typeof t === 'function' && t('nif_desc_jubilado')) ? t('nif_desc_jubilado') : 'Control de Pensión & Hogar';
      } else if (entityType === 'personal') {
        nifText = (typeof t === 'function' && t('nif_desc_personal')) ? t('nif_desc_personal') : 'Finanzas Personales & Hogar';
      } else {
        nifText = (typeof t === 'function' && t('profile_nif_unregistered')) ? t('profile_nif_unregistered') : 'NIF no registrado';
      }
    }
    nifEl.textContent = nifText;
    card.appendChild(nifEl);
    
    grid.appendChild(card);
  });
}

function openArchetypeSelectorModal() {
  const modal = document.getElementById('modal-archetype-selector');
  if (modal) {
    modal.classList.add('active');
    modal.style.display = 'flex';
  }
}
window.openArchetypeSelectorModal = openArchetypeSelectorModal;

function closeArchetypeSelectorModal() {
  const modal = document.getElementById('modal-archetype-selector');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}
window.closeArchetypeSelectorModal = closeArchetypeSelectorModal;

function selectArchetypeFromModal(archetype = 'autonomo') {
  closeArchetypeSelectorModal();
  openProfileWizard(false, archetype);
}
window.selectArchetypeFromModal = selectArchetypeFromModal;

function confirmDeleteProfile(id, name) {
  const p1 = confirm(`¿Estás seguro de que deseas eliminar este perfil "${name}"?\n\nEsta acción borrará permanentemente todos sus datos de configuración.`);
  if (!p1) return;
  
  const p2 = prompt(`⚠️ ADVERTENCIA CRÍTICA: Se van a eliminar también TODOS los gastos, facturas, presupuestos e historial de este perfil. Esta acción es irreversible y provocará la pérdida del 100% de sus datos locales.\n\nEscribe "ELIMINAR" para confirmar:`);
  if (p2 !== 'ELIMINAR') {
    alert('Eliminación cancelada.');
    return;
  }
  
  deleteProfile(id);
}

async function cloneProfile(origId, origName) {
  const p1 = confirm(`¿Deseas duplicar el perfil "${origName}"?\nSe copiará toda la configuración del perfil para crear un nuevo perfil.`);
  if (!p1) return;
  
  const p2 = confirm(`¿Quieres incluir en el duplicado una copia exacta del historial de facturas y presupuestos?`);
  
  const newId = 'prof_' + Date.now();
  
  const origKey = origId === 'legacy' ? 'autogest_profile' : ('autogest_profile_' + origId);
  const origConfig = localStorage.getItem(origKey);
  let origEntityType = 'autonomo';
  if (origConfig) {
    const pData = JSON.parse(origConfig);
    origEntityType = pData.entityType || 'autonomo';
    pData.emisorName = pData.emisorName + ' (Copia)';
    localStorage.setItem('autogest_profile_' + newId, JSON.stringify(pData));
  }
  
  const profiles = getProfilesList();
  const origProfileItem = profiles.find(p=>p.id===origId);
  profiles.push({
    id: newId,
    dbName: 'AutogestDB_' + newId,
    name: origName + ' (Copia)',
    nif: origProfileItem?.nif || '',
    logo: origProfileItem?.logo || '',
    themePreset: origProfileItem?.themePreset || 'copper',
    entityType: origProfileItem?.entityType || origEntityType
  });
  localStorage.setItem('autogest_profiles', JSON.stringify(profiles));
  
  if (p2) {
    try {
      const origDbName = origId === 'legacy' ? 'AutogestDB' : ('AutogestDB_' + origId);
      const origDb = await new Promise((res, rej) => {
        const req = indexedDB.open(origDbName, DB_VERSION);
        req.onsuccess = e => res(e.target.result);
        req.onerror = () => rej();
      });
      
      const tx = origDb.transaction(['documentos', 'gastos', 'recurrentes'], 'readonly');
      
      const docs = await new Promise(r => { const req = tx.objectStore('documentos').getAll(); req.onsuccess = () => r(req.result); });
      const gastos = await new Promise(r => { const req = tx.objectStore('gastos').getAll(); req.onsuccess = () => r(req.result); });
      const recurrentes = await new Promise(r => { const req = tx.objectStore('recurrentes').getAll(); req.onsuccess = () => r(req.result); });
      origDb.close();
      
      const newDb = await new Promise((res, rej) => {
        const req = indexedDB.open('AutogestDB_' + newId, DB_VERSION);
        req.onupgradeneeded = e => {
          const upDb = e.target.result;
          if (!upDb.objectStoreNames.contains('documentos')) upDb.createObjectStore('documentos', { keyPath: 'id', autoIncrement: true });
          if (!upDb.objectStoreNames.contains('gastos')) upDb.createObjectStore('gastos', { keyPath: 'id', autoIncrement: true });
          if (!upDb.objectStoreNames.contains('recurrentes')) upDb.createObjectStore('recurrentes', { keyPath: 'id', autoIncrement: true });
          if (!upDb.objectStoreNames.contains('activos')) upDb.createObjectStore('activos', { keyPath: 'id', autoIncrement: true });
        };
        req.onsuccess = e => res(e.target.result);
        req.onerror = () => rej();
      });
      
      const nTx = newDb.transaction(['documentos', 'gastos', 'recurrentes'], 'readwrite');
      docs.forEach(d => nTx.objectStore('documentos').add(d));
      gastos.forEach(g => nTx.objectStore('gastos').add(g));
      recurrentes.forEach(r => nTx.objectStore('recurrentes').add(r));
      
      await new Promise(r => { nTx.oncomplete = () => r(); });
      newDb.close();
    } catch(err) {
      console.error('Error clonando DB', err);
      alert('Hubo un error al copiar el historial.');
    }
  }
  
  renderProfilesList();
  alert('Perfil clonado correctamente.\n\nEntra en la nueva empresa y dirígete a Ajustes para actualizar su NIF, nombre o configuración fiscal.');
}

// ==========================================================================
// ASISTENTE SEGURO DE EVOLUCIÓN Y CAMBIO DE PERFIL (AUTÓNOMO -> SL / SLP)
// ==========================================================================

function updateEntityTypeBadgeUI(type) {
  const badge = document.getElementById('cfg-entity-type-badge');
  if (!badge) return;
  const labels = {
    'autonomo': { icon: '💼', text: 'Autónomo / Profesional' },
    'sociedad': { icon: '🏢', text: 'Sociedad / Microempresa (SL)' },
    'comunidad_bienes': { icon: '🤝', text: 'Comunidad de Bienes / Soc. Civil' },
    'jubilado': { icon: '👴', text: 'Jubilado / Pensionista' },
    'personal': { icon: '🏠', text: 'Cuentas Personales / Hogar' }
  };
  const item = labels[type] || labels['autonomo'];
  badge.innerHTML = `<span style="font-size:16px;">${item.icon}</span> <span>${item.text}</span>`;
}

function onEntityTypeChanged() {
  const sel = document.getElementById('cfg-entity-type');
  if (!sel) return;
  const val = sel.value;
  updateEntityTypeBadgeUI(val);
  const isSociedad = (val === 'sociedad');
  const isCb = (val === 'comunidad_bienes');
  const isDomestic = (val === 'personal' || val === 'jubilado');
  const isJubilado = (val === 'jubilado');
  const isAutonomoPure = (val === 'autonomo');

  document.body.setAttribute('data-entity-type', val);
  document.body.classList.toggle('mode-domestic', isDomestic);
  document.body.classList.toggle('mode-jubilado', isJubilado);
  document.body.classList.toggle('mode-sociedad', isSociedad);

  if (typeof adaptNavigationHubs === 'function') {
    adaptNavigationHubs(val, isDomestic, isJubilado);
  }
  
  // Tab familia
  const tabFam = document.getElementById('cfg-tab-familia');
  if (tabFam) {
    tabFam.style.display = (isSociedad || isCb) ? 'none' : '';
  }
  document.querySelectorAll('.cfg-cb-only').forEach(el => {
    el.style.display = isCb ? 'block' : 'none';
  });
  const irpfRegBox = document.getElementById('cfg-irpf-regime-box');
  if (irpfRegBox) {
    irpfRegBox.style.display = isAutonomoPure ? 'block' : 'none';
  }
  if (typeof onConfigIrpfRegimeChange === 'function') onConfigIrpfRegimeChange();
  if (typeof onConfigSpecialCollectiveChange === 'function') onConfigSpecialCollectiveChange();
  
  // Si actualmente está en el tab familia y cambia a sociedad o CB, volver a empresa
  const activeTab = document.querySelector('.config-tab.active');
  if ((isSociedad || isCb) && activeTab && activeTab.id === 'cfg-tab-familia') {
    switchConfigTab('empresa');
  }

  // Actualizar visibilidad de bloques cfg-sociedad-only y cfg-business-only
  document.querySelectorAll('.cfg-sociedad-only').forEach(el => {
    el.style.display = isSociedad ? '' : 'none';
  });
  document.querySelectorAll('.cfg-business-only').forEach(el => {
    if (!el.classList.contains('cfg-sociedad-only') && !el.classList.contains('cfg-cb-only')) {
      el.style.display = isDomestic ? 'none' : '';
    }
  });
  
  const famCard = document.getElementById('cfg-familia-card') || document.getElementById('config-card-familia');
  if (famCard) {
    if (isSociedad || isCb) {
      famCard.style.display = 'none';
    } else {
      const isFamTabActive = document.getElementById('cfg-tab-familia') && document.getElementById('cfg-tab-familia').classList.contains('active');
      famCard.style.display = isFamTabActive ? 'block' : 'none';
    }
  }
}

function onConfigIrpfRegimeChange() {
  const entSel = document.getElementById('cfg-entity-type');
  const regSel = document.getElementById('cfg-irpf-regime');
  const modBox = document.getElementById('cfg-modulos-box');
  if (!modBox) return;
  const ent = entSel ? entSel.value : 'autonomo';
  const reg = regSel ? regSel.value : 'directa';
  modBox.style.display = (ent === 'autonomo' && reg === 'modulos') ? 'block' : 'none';
}

function onConfigModulosActivityChange() {
  const actSel = document.getElementById('cfg-modulos-activity');
  const yieldIn = document.getElementById('cfg-modulos-rendimiento');
  if (!actSel || !yieldIn || typeof MODULOS_ACTIVITY_PRESETS === 'undefined') return;
  const preset = MODULOS_ACTIVITY_PRESETS[actSel.value];
  if (preset && (!yieldIn.value || parseFloat(yieldIn.value) === 0 || Object.values(MODULOS_ACTIVITY_PRESETS).some(p => p.defaultBaseYield === parseFloat(yieldIn.value)))) {
    yieldIn.value = preset.defaultBaseYield;
  }
}

function onConfigSpecialCollectiveChange() {
  const scSel = document.getElementById('cfg-special-collective');
  const reagpBox = document.getElementById('cfg-reagp-box');
  const marinoBox = document.getElementById('cfg-marino-box');
  const val = scSel ? scSel.value : 'ninguno';
  if (reagpBox) reagpBox.style.display = val === 'reagp' ? 'block' : 'none';
  if (marinoBox) marinoBox.style.display = val === 'marinos_pesca' ? 'block' : 'none';
}

function onEditorOssCountryChange(applyVatRate = true) {
  const cEl = document.getElementById('f-oss-country');
  const chkEl = document.getElementById('f-is-oss-sale');
  const hintEl = document.getElementById('f-oss-rate-hint');
  if (!cEl || !chkEl) return;
  const code = String(cEl.value || '').trim().toUpperCase();
  if (!code || code === 'ES') {
    if (hintEl) hintEl.textContent = '';
    return;
  }
  const rate = (typeof getM369CountryRate === 'function') ? getM369CountryRate(code) : 21;
  if (hintEl) {
    hintEl.textContent = chkEl.checked
      ? `Ventanilla Única OSS (${code}): IVA destino ${rate}% (se liquidará en Modelo 369, exento de cuota M303)`
      : `Destino UE (${code}): marca OSS si superas 10.000 €/año B2C (IVA destino ${rate}%)`;
  }
  if (applyVatRate && chkEl.checked && Array.isArray(partidas)) {
    partidas.forEach(p => { p.iva = rate; });
    if (typeof setIva === 'function') setIva(String(rate), true);
    if (typeof renderPartidas === 'function') renderPartidas();
    if (typeof updateTotals === 'function') updateTotals();
  }
}

function checkLey112021CashWarning(totalAmt, metodoPago, profObj) {
  const prof = profObj || (typeof getProfile === 'function' ? getProfile() : {});
  const entityType = (prof && prof.entityType) || 'autonomo';
  const isDomestic = entityType === 'personal' || entityType === 'jubilado';
  if (isDomestic) return '';
  if (String(metodoPago || '').toLowerCase() !== 'efectivo') return '';
  const total = Math.abs(parseFloat(totalAmt) || 0);
  if (total < 1000) return '';
  return `⚠️ Aviso Ley 11/2021 (Art. 7): El pago en efectivo (${total.toFixed(2)} € ≥ 1.000 €) está prohibido cuando interviene un empresario o profesional (sanción AEAT del 25%). Usa transferencia, tarjeta o Bizum.`;
}

function updateCashLimitInlineBanner(bannerId, totalAmt, metodoPago) {
  const banner = document.getElementById(bannerId);
  if (!banner) return;
  const msg = checkLey112021CashWarning(totalAmt, metodoPago);
  if (msg) {
    banner.textContent = msg;
    banner.style.display = 'block';
  } else {
    banner.textContent = '';
    banner.style.display = 'none';
  }
}

if (typeof window !== 'undefined') {
  window.updateEntityTypeBadgeUI = updateEntityTypeBadgeUI;
  window.onEntityTypeChanged = onEntityTypeChanged;
  window.onConfigIrpfRegimeChange = onConfigIrpfRegimeChange;
  window.onConfigSpecialCollectiveChange = onConfigSpecialCollectiveChange;
  window.onConfigModulosActivityChange = onConfigModulosActivityChange;
  window.onEditorOssCountryChange = onEditorOssCountryChange;
  window.checkLey112021CashWarning = checkLey112021CashWarning;
  window.updateCashLimitInlineBanner = updateCashLimitInlineBanner;
}

function deleteProfile(profId) {
  let profiles = getProfilesList();
  profiles = profiles.filter(p => p.id !== profId);
  localStorage.setItem('autogest_profiles', JSON.stringify(profiles));
  
  localStorage.removeItem('autogest_profile_' + profId);
  
  if (profId === 'legacy') {
    localStorage.removeItem('autogest_profile');
  }
  if (typeof purgeProfileFiscalStorage === 'function') {
    purgeProfileFiscalStorage(profId);
  }
  
  const dbName = profId === 'legacy' ? 'AutogestDB' : ('AutogestDB_' + profId);
  
  const activeId = localStorage.getItem('autogest_active_profile_id');
  if (activeId === profId) {
    if (db) {
      db.close();
      db = null;
    }
    localStorage.removeItem('autogest_active_profile_id');
  }
  
  const req = indexedDB.deleteDatabase(dbName);
  req.onsuccess = () => {
    alert('Empresa y todos sus registros eliminados correctamente.');
    
    const updatedProfiles = getProfilesList();
    if (updatedProfiles.length === 0) {
      history.replaceState({ view: 'onboarding' }, '');
      showOnboarding();
    } else {
      goToProfileSelection();
    }
  };
  req.onblocked = () => {
    alert('La base de datos está siendo usada en otra pestaña. Cierra las demás pestañas de AUTOGEST e inténtalo de nuevo.');
  };
  req.onerror = () => {
    alert('Error al borrar la base de datos física de la empresa.');
    goToProfileSelection();
  };
}

async function selectProfile(profId) {
  localStorage.setItem('autogest_active_profile_id', profId);

  if (profId === DEMO_SANDBOX_PROFILE_ID && typeof checkAndRefreshDemoQuarterIfStale === 'function') {
    await checkAndRefreshDemoQuarterIfStale();
  }

  await initDB();
  
  applyCompanyLogo();
  const prof = getProfile();
  applyThemePreset(prof.themePreset || 'copper');
  
  await syncRecurringExpenses();
  
  // Reiniciar timer de backups automáticos para el nuevo perfil
  try {
    if (!backupsDb) await initBackupsDB();
    startAutoBackupTimer();
  } catch (e) {
    console.error('Error al reiniciar backups tras cambio de perfil:', e);
  }

  if (typeof updateGoogleDriveFolderUI === 'function') {
    updateGoogleDriveFolderUI();
  }
  if (typeof maybeAutoPullFromCloud === 'function') {
    maybeAutoPullFromCloud({ reason: 'selectProfile', bypassCooldown: true }).catch(() => {});
  }
  
  pushViewToHistory('menu');
  goToMenuDirect();
}

// ==========================================================================
// AUTOGEST DEMO SANDBOX PROFILE & GETTING STARTED CHECKLIST
// ==========================================================================

const DEMO_SANDBOX_PROFILE_ID = 'demo_sandbox_profile';
const DEMO_ARCHETYPES = ['autonomo', 'sociedad', 'personal'];

function normalizeDemoArchetype(archetype) {
  const raw = String(archetype || '').toLowerCase().trim();
  if (raw === 'sociedad' || raw === 'empresa' || raw === 'sl') return 'sociedad';
  if (raw === 'personal' || raw === 'particular' || raw === 'hogar' || raw === 'jubilado') return 'personal';
  return 'autonomo';
}

function getDemoArchetype() {
  try {
    const raw = localStorage.getItem('autogest_profile_' + DEMO_SANDBOX_PROFILE_ID);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.demoArchetype) return normalizeDemoArchetype(parsed.demoArchetype);
    }
  } catch (e) {}
  return normalizeDemoArchetype(localStorage.getItem('autogest_demo_archetype'));
}

function formatLocalYMD(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Calcula fechas dinámicas garantizadas dentro del trimestre natural en curso [qStart, qEnd].
 * Todas las operaciones emitidas/registradas quedan en [qStart, today] y vencimientos en [today, qEnd].
 */
function buildDemoTrimestreDates(nowInput) {
  const base = (nowInput instanceof Date && !isNaN(nowInput.getTime())) ? new Date(nowInput.getTime()) : new Date();
  const year = base.getFullYear();
  const monthIdx = base.getMonth();
  const quarter = Math.floor(monthIdx / 3) + 1;
  const qStartMonth = (quarter - 1) * 3;
  const qStart = new Date(year, qStartMonth, 1, 12, 0, 0, 0);
  const qEnd = new Date(year, qStartMonth + 3, 0, 12, 0, 0, 0);
  const today = new Date(year, monthIdx, base.getDate(), 12, 0, 0, 0);
  const currentMonthStart = new Date(year, monthIdx, 1, 12, 0, 0, 0);

  const msPerDay = 86400000;
  const elapsedDays = Math.max(0, Math.round((today.getTime() - qStart.getTime()) / msPerDay));
  const currentMonthElapsed = Math.max(0, Math.round((today.getTime() - currentMonthStart.getTime()) / msPerDay));

  const atRatio = (ratio) => {
    const r = Math.max(0, Math.min(1, Number(ratio) || 0));
    const offset = Math.round(elapsedDays * r);
    return formatLocalYMD(new Date(qStart.getTime() + offset * msPerDay));
  };

  const upcoming = (offsetDays) => {
    const days = Math.max(0, Number(offsetDays) || 0);
    let dt = new Date(today.getTime() + days * msPerDay);
    if (dt.getTime() > qEnd.getTime()) dt = new Date(qEnd.getTime());
    if (dt.getTime() < qStart.getTime()) dt = new Date(qStart.getTime());
    return formatLocalYMD(dt);
  };

  const inCurrentMonthAt = (ratio) => {
    const r = Math.max(0, Math.min(1, Number(ratio) || 0));
    const offset = Math.round(currentMonthElapsed * r);
    return formatLocalYMD(new Date(currentMonthStart.getTime() + offset * msPerDay));
  };

  return {
    year,
    quarter,
    quarterKey: `${year}-Q${quarter}`,
    qStartStr: formatLocalYMD(qStart),
    qEndStr: formatLocalYMD(qEnd),
    todayStr: formatLocalYMD(today),
    currentMonthStartStr: formatLocalYMD(currentMonthStart),
    elapsedDays,
    atRatio,
    upcoming,
    inCurrentMonthAt
  };
}

function buildDemoAuditFields(creatorMember, updaterMember, ts, summaryText, updateSummary) {
  const c = creatorMember || { id: 'member_demo_owner', name: 'Pau Valero', role: 'socio_admin', roleLabel: '👑 Socio / Titular', email: '', color: '#367AA1' };
  const u = updaterMember || c;
  const isoTs = Number(ts) || Date.now();
  const actorCreate = {
    userId: c.id,
    name: c.name,
    role: c.role || 'socio_admin',
    roleLabel: c.roleLabel || '👑 Socio / Titular',
    email: c.email || '',
    at: isoTs
  };
  const auditLog = [
    {
      id: 'aud_' + isoTs + '_1',
      action: 'create',
      userId: actorCreate.userId,
      userName: actorCreate.name,
      userRole: actorCreate.role,
      userRoleLabel: actorCreate.roleLabel,
      at: isoTs,
      changes: [],
      summary: summaryText || 'Registro demo inicial'
    }
  ];
  let actorUpdate = actorCreate;
  let updatedAt = isoTs;
  if (u.id !== c.id || updateSummary) {
    updatedAt = isoTs + 3600000;
    actorUpdate = {
      userId: u.id,
      name: u.name,
      role: u.role || 'contable',
      roleLabel: u.roleLabel || '📊 Contable / Gestoría',
      email: u.email || '',
      at: updatedAt
    };
    auditLog.push({
      id: 'aud_' + updatedAt + '_2',
      action: 'update',
      userId: actorUpdate.userId,
      userName: actorUpdate.name,
      userRole: actorUpdate.role,
      userRoleLabel: actorUpdate.roleLabel,
      at: updatedAt,
      changes: [],
      summary: updateSummary || 'Validación contable'
    });
  }
  return {
    createdBy: actorCreate,
    updatedBy: actorUpdate,
    createdAt: isoTs,
    updatedAt,
    auditLog
  };
}

function buildDemoProfileData(archetypeInput, dateCtxInput) {
  const archetype = normalizeDemoArchetype(archetypeInput);
  const dateCtx = dateCtxInput || buildDemoTrimestreDates(new Date());

  if (archetype === 'sociedad') {
    const teamMembers = [
      { id: 'member_demo_admin', name: 'Alejandro Morales', email: 'alejandro@valerodigital.es', role: 'socio_admin', roleLabel: '👑 Socio / Titular', color: '#367AA1', createdAt: 1700000000000 },
      { id: 'member_demo_cfo', name: 'Marta López · Asesoría', email: 'fiscal@lopezasociados.es', role: 'contable', roleLabel: '📊 Contable / Gestoría', color: '#2E7D32', createdAt: 1700000001000 },
      { id: 'member_demo_ops', name: 'Carlos Ruiz', email: 'facturacion@valerodigital.es', role: 'empleado', roleLabel: '💼 Administración / Equipo', color: '#7B1FA2', createdAt: 1700000002000 }
    ];
    const demoProfile = {
      emisorName: 'Soluciones Digitales Valero S.L. (Demo)',
      emisorTitular: 'Alejandro Morales (Admin.)',
      emisorNif: 'B98765432',
      emisorEmail: 'hola@valerodigital.es',
      emisorTel: '+34 910 321 400',
      emisorDir: 'Paseo de la Castellana 100, 28046 Madrid',
      banco: 'Banco Santander',
      bancoTitular: 'Soluciones Digitales Valero S.L.',
      bancoIban: 'ES66 0049 1500 0512 3456 7890',
      serie: 'SL-',
      nextNum: 5,
      entityType: 'sociedad',
      tipoEntidad: 'sociedad',
      sociedadTaxMode: 'micro_19_21',
      regimenFiscal: 'sociedades',
      irpfRate: 0,
      ivaEnabled: true,
      themePreset: 'sapphire',
      isDemoSandbox: true,
      demoArchetype: 'sociedad',
      demoQuarterKey: dateCtx.quarterKey,
      tarifaHoraMinima: { calculatedRate: 78, costesFijosMes: 3400, sueldoDeseado: 3600, horasFacturablesMes: 110, margen: 22 },
      vehiculos: [
        { id: 'veh_demo_sl_1', matricula: '7741-MBG', modelo: 'Renault Kangoo E-Tech Furgoneta', tipo: 'comercial', afectacion: 100, usoExclusivo: true }
      ],
      inmuebles: [
        { id: 'inm_demo_sl_1', nombre: 'Oficina Sede Paseo Castellana', tipo: 'local', pct: 100, isAlquiler: true, cuota: 1250, dia: 1, arrendador: 'Patrimonial Castellana S.A.' }
      ],
      teamMembers,
      actividad: { servicios: true, ventas: true, intracomunitario: true, extracomunitario: false }
    };
    const demoMeta = {
      id: DEMO_SANDBOX_PROFILE_ID,
      dbName: 'AutogestDB_' + DEMO_SANDBOX_PROFILE_ID,
      name: '🏢 Demo Sociedad SL (Sandbox)',
      nif: 'B98765432',
      logo: '',
      themePreset: 'sapphire',
      isDemoSandbox: true,
      demoArchetype: 'sociedad',
      demoQuarterKey: dateCtx.quarterKey
    };
    return { archetype, demoProfile, demoMeta, teamMembers };
  }

  if (archetype === 'personal') {
    const teamMembers = [
      { id: 'member_demo_home', name: 'Pau Valero', email: 'pau.familia@correo.es', role: 'socio_admin', roleLabel: '👑 Socio / Titular', color: '#2E7D32', createdAt: 1700000000000 },
      { id: 'member_demo_partner', name: 'Clara Gómez', email: 'clara.gomez@correo.es', role: 'socio', roleLabel: '🤝 Socio', color: '#D97706', createdAt: 1700000001000 }
    ];
    const demoProfile = {
      emisorName: 'Economía Familiar Valero (Demo)',
      emisorTitular: 'Pau Valero Márquez',
      emisorNif: '00000000T',
      emisorEmail: 'familia@valerohogar.es',
      emisorTel: '+34 612 345 678',
      emisorDir: 'Calle Aragón 215, 08007 Barcelona',
      banco: 'ING Cuenta Nómina',
      bancoTitular: 'Pau Valero y Clara Gómez',
      bancoIban: 'ES42 1465 0100 9217 0045 8812',
      serie: 'FAM-',
      nextNum: 3,
      entityType: 'personal',
      tipoEntidad: 'personal',
      regimenFiscal: 'particular',
      irpfRate: 0,
      ivaEnabled: false,
      themePreset: 'emerald',
      isDemoSandbox: true,
      demoArchetype: 'personal',
      demoQuarterKey: dateCtx.quarterKey,
      vehiculos: [],
      inmuebles: [
        { id: 'inm_demo_home_1', nombre: 'Vivienda Habitual Barcelona', tipo: 'vivienda', pct: 100, isAlquiler: false, cuota: 0, dia: 1, arrendador: '' }
      ],
      teamMembers,
      actividad: { servicios: false, ventas: false, intracomunitario: false, extracomunitario: false }
    };
    const demoMeta = {
      id: DEMO_SANDBOX_PROFILE_ID,
      dbName: 'AutogestDB_' + DEMO_SANDBOX_PROFILE_ID,
      name: '🏠 Demo Hogar / Personal (Sandbox)',
      nif: '00000000T',
      logo: '',
      themePreset: 'emerald',
      isDemoSandbox: true,
      demoArchetype: 'personal',
      demoQuarterKey: dateCtx.quarterKey
    };
    return { archetype, demoProfile, demoMeta, teamMembers };
  }

  // Default: Autónomo Profesional
  const teamMembers = [
    { id: 'member_demo_owner', name: 'Pau Valero', email: 'pau@estudiovalero.es', role: 'socio_admin', roleLabel: '👑 Socio / Titular', color: '#367AA1', createdAt: 1700000000000 },
    { id: 'member_demo_gestor', name: 'Marta López · Gestoría', email: 'marta@lopezasociados.es', role: 'contable', roleLabel: '📊 Contable / Gestoría', color: '#2E7D32', createdAt: 1700000001000 }
  ];
  const demoProfile = {
    emisorName: 'Estudio Valero Digital (Demo)',
    emisorTitular: 'Pau Valero Márquez',
    emisorNif: '12345678Z',
    emisorEmail: 'pau@estudiovalero.es',
    emisorTel: '+34 612 345 678',
    emisorDir: 'Carrer de Balmes 142, 08008 Barcelona',
    banco: 'Banco Sabadell',
    bancoTitular: 'Pau Valero Márquez',
    bancoIban: 'ES91 0081 0200 1100 0123 4567',
    serie: 'DEMO-',
    nextNum: 6,
    entityType: 'autonomo',
    tipoEntidad: 'autonomo',
    regimenFiscal: 'directa_simplificada',
    irpfRate: 15,
    ivaEnabled: true,
    themePreset: 'copper',
    isDemoSandbox: true,
    demoArchetype: 'autonomo',
    demoQuarterKey: dateCtx.quarterKey,
    tarifaHoraMinima: { calculatedRate: 62.5, costesFijosMes: 1450, sueldoDeseado: 2800, horasFacturablesMes: 96, margen: 20 },
    vehiculos: [
      { id: 'veh_demo_1', matricula: '4582-KLM', modelo: 'Volkswagen Caddy Hybrid', tipo: 'turismo', afectacion: 50, usoExclusivo: false }
    ],
    inmuebles: [
      { id: 'inm_demo_1', nombre: 'Despacho en Vivienda Habitual (30%)', tipo: 'vivienda', pct: 30, isAlquiler: false, cuota: 0, dia: 1, arrendador: '' },
      { id: 'inm_demo_2', nombre: 'Puesto Coworking Eixample (Alquiler)', tipo: 'local', pct: 100, isAlquiler: true, cuota: 480, dia: 1, arrendador: 'Inmobiliaria Diagonal Patrimonial S.L.' }
    ],
    teamMembers,
    actividad: { servicios: true, ventas: true, intracomunitario: true, extracomunitario: false }
  };
  const demoMeta = {
    id: DEMO_SANDBOX_PROFILE_ID,
    dbName: 'AutogestDB_' + DEMO_SANDBOX_PROFILE_ID,
    name: '💼 Demo Autónomo (Sandbox)',
    nif: '12345678Z',
    logo: '',
    themePreset: 'copper',
    isDemoSandbox: true,
    demoArchetype: 'autonomo',
    demoQuarterKey: dateCtx.quarterKey
  };
  return { archetype: 'autonomo', demoProfile, demoMeta, teamMembers };
}

function buildDemoDataset(archetypeInput, dateCtxInput, profileBundle) {
  const archetype = normalizeDemoArchetype(archetypeInput);
  const dateCtx = dateCtxInput || buildDemoTrimestreDates(new Date());
  const bundle = profileBundle || buildDemoProfileData(archetype, dateCtx);
  const { demoProfile, teamMembers } = bundle;
  const owner = teamMembers[0];
  const reviewer = teamMembers[1] || owner;
  const year = dateCtx.year;

  const tsFromYMD = (ymd, offsetSec = 0) => {
    const dt = new Date(ymd + 'T10:00:00');
    return (isNaN(dt.getTime()) ? Date.now() : dt.getTime()) + (offsetSec * 1000);
  };

  if (archetype === 'personal') {
    const d1 = dateCtx.atRatio(0.10);
    const d2 = dateCtx.atRatio(0.65);
    const dMonthly = dateCtx.inCurrentMonthAt(0.20);
    const docs = [
      Object.assign({
        type: 'factura', tipo: 'factura', num: `NOM-${year}-0001`, numero: `NOM-${year}-0001`,
        fecha: d1, emisorNif: demoProfile.emisorNif, cliente: 'Empresa Tecnológica Ibérica S.L.', dni: 'B80112233',
        direccion: 'Av. Diagonal 400, 08037 Barcelona', contacto: 'RRHH Nóminas', email: 'nominas@iberia.es',
        concepto: 'Ingreso Nómina Mensual Neta',
        partidas: [{ desc: 'Nómina Mensual Neta', cant: 1, precio: 2350, iva: 0 }],
        bruto: 2350, ivaRate: 0, ivaAmt: 0, irpfRate: 0, irpfAmt: 0, total: 2350,
        status: 'cobrada', vencimiento: d1, metodoPago: 'Transferencia Bancaria',
        timestamp: tsFromYMD(d1, 10), isDemo: true
      }, buildDemoAuditFields(owner, owner, tsFromYMD(d1, 10), 'Registro ingreso nómina')),
      Object.assign({
        type: 'factura', tipo: 'factura', num: `ING-${year}-0002`, numero: `ING-${year}-0002`,
        fecha: d2, emisorNif: demoProfile.emisorNif, cliente: 'Alquiler Plaza Garaje Propia', dni: '44556677K',
        direccion: 'Calle Aragón 217, 08007 Barcelona', contacto: 'Vecino Plaza 14', email: '',
        concepto: 'Alquiler Plaza Garaje y Reembolso Compartido',
        partidas: [{ desc: 'Cuota Mensual Plaza Garaje', cant: 1, precio: 145, iva: 0 }],
        bruto: 145, ivaRate: 0, ivaAmt: 0, irpfRate: 0, irpfAmt: 0, total: 145,
        status: 'cobrada', vencimiento: d2, metodoPago: 'Bizum / Transferencia',
        timestamp: tsFromYMD(d2, 20), isDemo: true
      }, buildDemoAuditFields(reviewer, owner, tsFromYMD(d2, 20), 'Ingreso garaje familiar'))
    ];

    const recurrentes = [
      {
        proveedor: 'Comercializadora Energía Hogar S.A.', nif: 'A28015865',
        concepto: 'Luz, Gas e Internet Fibra Doméstica', base: 88.50, ivaRate: 0, ivaAmt: 0,
        irpfRate: 0, irpfAmt: 0, afectacionInmueble: 100, total: 88.50,
        categoria: 'hogar_suministros', frecuencia: 'mensual', fechaInicio: dateCtx.currentMonthStartStr, fechaFin: '',
        tipo: 'corriente', activo: true, timestamp: tsFromYMD(dateCtx.currentMonthStartStr, 5), isDemo: true, _linkKey: 'rec_luz'
      },
      {
        proveedor: 'Mutua Seguros Hogar y Salud', nif: 'A58004422',
        concepto: 'Seguro Vivienda y Asistencia Familiar', base: 215, ivaRate: 0, ivaAmt: 0,
        irpfRate: 0, irpfAmt: 0, afectacionInmueble: 100, total: 215,
        categoria: 'seguros', frecuencia: 'trimestral', fechaInicio: dateCtx.qStartStr, fechaFin: '',
        tipo: 'corriente', activo: true, timestamp: tsFromYMD(dateCtx.qStartStr, 5), isDemo: true, _linkKey: 'rec_seguro'
      }
    ];

    const gastos = [
      Object.assign({
        fecha: d1, proveedor: 'Supermercados Bonpreu / Mercadona', nif: 'A46103834',
        concepto: 'Compra semanal alimentación hogar', base: 146.40, ivaRate: 0, ivaAmt: 0,
        recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 146.40,
        tipo: 'corriente', categoria: 'alimentacion', bolsillo: 'personal', pocket: 'personal',
        status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
        afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Tarjeta Débito',
        timestamp: tsFromYMD(d1, 30), isDemo: true
      }, buildDemoAuditFields(owner, owner, tsFromYMD(d1, 30), 'Ticket supermercado')),
      Object.assign({
        fecha: dMonthly, proveedor: 'Comercializadora Energía Hogar S.A.', nif: 'A28015865',
        concepto: 'Luz, Gas e Internet Fibra Doméstica', base: 88.50, ivaRate: 0, ivaAmt: 0,
        recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 88.50,
        tipo: 'corriente', categoria: 'hogar_suministros', bolsillo: 'personal', pocket: 'personal',
        status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
        afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Domiciliación Bancaria',
        _linkRecurrenteKey: 'rec_luz', timestamp: tsFromYMD(dMonthly, 35), isDemo: true
      }, buildDemoAuditFields(owner, owner, tsFromYMD(dMonthly, 35), 'Recibo suministros')),
      Object.assign({
        fecha: dateCtx.atRatio(0.45), proveedor: 'Farmacia Central Eixample', nif: '39112233M',
        concepto: 'Farmacia y cuidado personal familiar', base: 54.80, ivaRate: 0, ivaAmt: 0,
        recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 54.80,
        tipo: 'corriente', categoria: 'salud', bolsillo: 'personal', pocket: 'personal',
        status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
        afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Tarjeta Débito',
        timestamp: tsFromYMD(dateCtx.atRatio(0.45), 40), isDemo: true
      }, buildDemoAuditFields(reviewer, reviewer, tsFromYMD(dateCtx.atRatio(0.45), 40), 'Gasto salud')),
      Object.assign({
        fecha: dateCtx.qStartStr, proveedor: 'Mutua Seguros Hogar y Salud', nif: 'A58004422',
        concepto: 'Seguro Vivienda y Asistencia Familiar', base: 215, ivaRate: 0, ivaAmt: 0,
        recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 215,
        tipo: 'corriente', categoria: 'seguros', bolsillo: 'personal', pocket: 'personal',
        status: 'pendiente', estado_pago: 'pendiente', dueDate: dateCtx.upcoming(6),
        amortPct: 0, amortCat: '', assetId: null, afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false,
        metodoPago: 'Domiciliación Bancaria', _linkRecurrenteKey: 'rec_seguro',
        timestamp: tsFromYMD(dateCtx.qStartStr, 45), isDemo: true
      }, buildDemoAuditFields(owner, reviewer, tsFromYMD(dateCtx.qStartStr, 45), 'Seguro trimestral', 'Programado en agenda de pagos')),
      Object.assign({
        fecha: dateCtx.atRatio(0.80), proveedor: 'Renfe / Escapada Cultura', nif: 'Q2801659J',
        concepto: 'Entradas teatro y excursión fin de semana', base: 112.00, ivaRate: 0, ivaAmt: 0,
        recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 112.00,
        tipo: 'corriente', categoria: 'ocio_donaciones', bolsillo: 'personal', pocket: 'personal',
        status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
        afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Tarjeta',
        timestamp: tsFromYMD(dateCtx.atRatio(0.80), 50), isDemo: true
      }, buildDemoAuditFields(reviewer, reviewer, tsFromYMD(dateCtx.atRatio(0.80), 50), 'Ocio familiar'))
    ];

    const clientes = [
      Object.assign({ nombre: 'Empresa Tecnológica Ibérica S.L.', nif: 'B80112233', direccion: 'Av. Diagonal 400, 08037 Barcelona', contacto: 'RRHH Nóminas', telefono: '+34 934 001 122', email: 'nominas@iberia.es', pais: 'ES', notas: 'Pagador nómina mensual', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(d1), 'Pagador nómina'))
    ];
    const proveedores = [
      Object.assign({ nombre: 'Comercializadora Energía Hogar S.A.', nif: 'A28015865', direccion: 'Calle Orense 34, Madrid', contacto: 'Atención Hogar', telefono: '900 100 200', email: 'hogar@energia.es', plazoPago: 0, notas: 'Suministro mensual vivienda', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(d1))),
      Object.assign({ nombre: 'Supermercados Bonpreu / Mercadona', nif: 'A46103834', direccion: 'Barcelona', contacto: 'Tienda Barrio', telefono: '', email: '', plazoPago: 0, notas: 'Alimentación semanal', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(d1))),
      Object.assign({ nombre: 'Mutua Seguros Hogar y Salud', nif: 'A58004422', direccion: 'Paseo Gràcia 50, Barcelona', contacto: 'Pólizas Hogar', telefono: '+34 932 889 900', email: 'polizas@mutuahogar.es', plazoPago: 15, notas: 'Póliza vivienda habitual', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(d1)))
    ];
    const productos = [];
    const activos = [
      Object.assign({ nombre: 'Electrodomésticos y Climatización Eficiente Hogar', categoria: 'equipos', valor: 2200, fecha_compra: dateCtx.qStartStr, amort_anual: 10, isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(dateCtx.qStartStr)))
    ];
    const contratos = [];
    return { docs, gastos, recurrentes, clientes, proveedores, productos, activos, contratos };
  }

  if (archetype === 'sociedad') {
    const f1Date = dateCtx.atRatio(0.08);
    const f2Date = dateCtx.atRatio(0.32);
    const f3Date = dateCtx.atRatio(0.58);
    const f4Date = dateCtx.atRatio(0.78);
    const preDate = dateCtx.atRatio(0.50);
    const albDate = dateCtx.atRatio(0.84);
    const rentDate = dateCtx.inCurrentMonthAt(0.15);

    const docs = [
      Object.assign({
        type: 'factura', tipo: 'factura', num: `SL-${year}-0001`, numero: `SL-${year}-0001`,
        fecha: f1Date, emisorNif: demoProfile.emisorNif, cliente: 'Grupo Industrial Iberia S.A.', dni: 'A28998877',
        direccion: 'Calle Velázquez 84, 28006 Madrid', contacto: 'Dirección TI', email: 'facturas@grupoiberia.es',
        concepto: 'Plataforma Cloud B2B e Integración ERP (Fase 1)',
        partidas: [{ desc: 'Plataforma Cloud B2B e Integración ERP (Fase 1)', cant: 1, precio: 3600, iva: 21 }],
        bruto: 3600, ivaRate: 21, ivaAmt: 756, irpfRate: 0, irpfAmt: 0, total: 4356,
        status: 'cobrada', vencimiento: f1Date, metodoPago: 'Transferencia Bancaria',
        timestamp: tsFromYMD(f1Date, 10), isDemo: true
      }, buildDemoAuditFields(owner, reviewer, tsFromYMD(f1Date, 10), 'Emisión factura SL', 'Conciliada en contabilidad')),
      Object.assign({
        type: 'factura', tipo: 'factura', num: `SL-${year}-0002`, numero: `SL-${year}-0002`,
        fecha: f2Date, emisorNif: demoProfile.emisorNif, cliente: 'Logística Mediterránea S.L.', dni: 'B46554433',
        direccion: 'Av. del Puerto 120, 46023 Valencia', contacto: 'Ana Pastor', email: 'admin@logimed.es',
        concepto: 'Soporte DevOps y Seguridad Servidores',
        partidas: [{ desc: 'Soporte DevOps y Seguridad Servidores', cant: 20, precio: 85, iva: 21 }],
        bruto: 1700, ivaRate: 21, ivaAmt: 357, irpfRate: 0, irpfAmt: 0, total: 2057,
        status: 'cobrada', vencimiento: f2Date, metodoPago: 'Transferencia SEPA',
        timestamp: tsFromYMD(f2Date, 20), isDemo: true
      }, buildDemoAuditFields(teamMembers[2] || owner, owner, tsFromYMD(f2Date, 20), 'Factura soporte mensual')),
      Object.assign({
        type: 'factura', tipo: 'factura', num: `SL-${year}-0003`, numero: `SL-${year}-0003`,
        fecha: f3Date, emisorNif: demoProfile.emisorNif, cliente: 'Studio Lumière SAS', dni: 'FR98765432101',
        direccion: '12 Rue de la Paix, 75002 Paris (Francia)', contacto: 'Claire Dubois', email: 'compta@lumiere.fr',
        concepto: 'Licencia SaaS y Consultoría Arquitectura (Intracomunitaria VIES)',
        partidas: [{ desc: 'Licencia SaaS y Arquitectura API (Inversión Sujeto Pasivo)', cant: 1, precio: 2900, iva: 0 }],
        bruto: 2900, ivaRate: 0, ivaAmt: 0, irpfRate: 0, irpfAmt: 0, total: 2900,
        status: 'pendiente', vencimiento: dateCtx.upcoming(8), metodoPago: 'Transferencia SEPA',
        timestamp: tsFromYMD(f3Date, 30), isDemo: true
      }, buildDemoAuditFields(owner, reviewer, tsFromYMD(f3Date, 30), 'Factura VIES UE', 'Validado NIF-IVA ROI VIES')),
      Object.assign({
        type: 'factura', tipo: 'factura', num: `R-${year}-0001`, numero: `R-${year}-0001`,
        fecha: f4Date, emisorNif: demoProfile.emisorNif, cliente: 'Logística Mediterránea S.L.', dni: 'B46554433',
        direccion: 'Av. del Puerto 120, 46023 Valencia', contacto: 'Ana Pastor', email: 'admin@logimed.es',
        concepto: 'Abono parcial ajuste SLA mensual',
        partidas: [{ desc: 'Rectificación 2 horas SLA no consumidas', cant: 1, precio: -170, iva: 21 }],
        bruto: -170, ivaRate: 21, ivaAmt: -35.7, irpfRate: 0, irpfAmt: 0, total: -205.7,
        isRectificativa: true, rectifiedInvoice: `SL-${year}-0002`,
        status: 'cobrada', vencimiento: f4Date, metodoPago: 'Compensación en cuenta',
        timestamp: tsFromYMD(f4Date, 40), isDemo: true
      }, buildDemoAuditFields(reviewer, owner, tsFromYMD(f4Date, 40), 'Emisión rectificativa Serie R')),
      Object.assign({
        type: 'presupuesto', tipo: 'presupuesto', num: `PRE-${year}-0001`, numero: `PRE-${year}-0001`,
        fecha: preDate, emisorNif: demoProfile.emisorNif, cliente: 'Grupo Industrial Iberia S.A.', dni: 'A28998877',
        direccion: 'Calle Velázquez 84, 28006 Madrid', contacto: 'Dirección TI', email: 'facturas@grupoiberia.es',
        concepto: 'Implantación Módulo IA Analítica Financiera',
        partidas: [{ desc: 'Implantación Módulo Analítica ERP', cant: 1, precio: 4200, iva: 21 }],
        bruto: 4200, ivaRate: 21, ivaAmt: 882, irpfRate: 0, irpfAmt: 0, total: 5082,
        status: 'aceptado', vencimiento: dateCtx.upcoming(10), metodoPago: 'Transferencia Bancaria',
        timestamp: tsFromYMD(preDate, 15), isDemo: true
      }, buildDemoAuditFields(owner, owner, tsFromYMD(preDate, 15), 'Presupuesto aceptado')),
      Object.assign({
        type: 'albaran', tipo: 'albaran', num: `ALB-${year}-0001`, numero: `ALB-${year}-0001`,
        fecha: albDate, emisorNif: demoProfile.emisorNif, cliente: 'Logística Mediterránea S.L.', dni: 'B46554433',
        direccion: 'Av. del Puerto 120, 46023 Valencia', contacto: 'Ana Pastor', email: 'admin@logimed.es',
        concepto: 'Entrega despliegue nodo redundante almacén',
        partidas: [{ desc: 'Configuración infraestructura nodo Valencia', cant: 8, precio: 90, iva: 21 }],
        bruto: 720, ivaRate: 21, ivaAmt: 151.2, irpfRate: 0, irpfAmt: 0, total: 871.2,
        status: 'pendiente', vencimiento: dateCtx.upcoming(5), metodoPago: 'Transferencia Bancaria',
        timestamp: tsFromYMD(albDate, 25), isDemo: true
      }, buildDemoAuditFields(teamMembers[2] || owner, owner, tsFromYMD(albDate, 25), 'Albarán pendiente de facturar'))
    ];

    const recurrentes = [
      {
        proveedor: 'Patrimonial Castellana S.A.', nif: 'A28110099',
        concepto: 'Alquiler Oficina Sede Castellana (Ret. M115)', base: 1250, ivaRate: 21, ivaAmt: 262.5,
        irpfRate: 19, irpfAmt: 237.5, afectacionInmueble: 100, total: 1275,
        categoria: 'alquiler', frecuencia: 'mensual', fechaInicio: dateCtx.currentMonthStartStr, fechaFin: '',
        tipo: 'corriente', activo: true, timestamp: tsFromYMD(dateCtx.currentMonthStartStr, 5), isDemo: true, _linkKey: 'rec_alquiler_sl'
      },
      {
        proveedor: 'López y Asociados Asesoría S.L.', nif: 'B63344556',
        concepto: 'Iguala Contable, Mercantil y Fiscal S.L.', base: 290, ivaRate: 21, ivaAmt: 60.9,
        irpfRate: 0, irpfAmt: 0, afectacionInmueble: 100, total: 350.9,
        categoria: 'oficina', frecuencia: 'trimestral', fechaInicio: dateCtx.qStartStr, fechaFin: '',
        tipo: 'corriente', activo: true, timestamp: tsFromYMD(dateCtx.qStartStr, 5), isDemo: true, _linkKey: 'rec_asesoria_sl'
      }
    ];

    const gastos = [
      Object.assign({
        fecha: dateCtx.atRatio(0.05), proveedor: 'Dell / Hardware Corporativo España S.L.', nif: 'B81112223',
        concepto: 'Servidor Rack y Estación Trabajo Ingeniería (Inversión)', base: 2450, ivaRate: 21, ivaAmt: 514.5,
        recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 2964.5,
        tipo: 'inversion', categoria: 'oficina', bolsillo: 'negocio', pocket: 'negocio',
        status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 25, amortCat: 'equipos', assetId: null,
        afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Transferencia Bancaria',
        timestamp: tsFromYMD(dateCtx.atRatio(0.05), 10), isDemo: true
      }, buildDemoAuditFields(owner, reviewer, tsFromYMD(dateCtx.atRatio(0.05), 10), 'Alta inmovilizado', 'Verificada tabla amortización 25%')),
      Object.assign({
        fecha: rentDate, proveedor: 'Patrimonial Castellana S.A.', nif: 'A28110099',
        concepto: 'Alquiler Oficina Sede Castellana (Ret. M115)', base: 1250, ivaRate: 21, ivaAmt: 262.5,
        recargoPct: 0, recargoCuota: 0, irpfRate: 19, irpfAmt: 237.5, total: 1275,
        tipo: 'corriente', categoria: 'alquiler', bolsillo: 'negocio', pocket: 'negocio',
        status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
        afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Domiciliación Bancaria',
        _linkRecurrenteKey: 'rec_alquiler_sl', timestamp: tsFromYMD(rentDate, 15), isDemo: true
      }, buildDemoAuditFields(teamMembers[2] || owner, reviewer, tsFromYMD(rentDate, 15), 'Alquiler sede mensual', 'Cuadre Modelo 115')),
      Object.assign({
        fecha: dateCtx.qStartStr, proveedor: 'López y Asociados Asesoría S.L.', nif: 'B63344556',
        concepto: 'Iguala Contable, Mercantil y Fiscal S.L.', base: 290, ivaRate: 21, ivaAmt: 60.9,
        recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 350.9,
        tipo: 'corriente', categoria: 'oficina', bolsillo: 'negocio', pocket: 'negocio',
        status: 'pendiente', estado_pago: 'pendiente', dueDate: dateCtx.upcoming(5), amortPct: 0, amortCat: '', assetId: null,
        afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Transferencia Bancaria',
        _linkRecurrenteKey: 'rec_asesoria_sl', timestamp: tsFromYMD(dateCtx.qStartStr, 20), isDemo: true
      }, buildDemoAuditFields(reviewer, owner, tsFromYMD(dateCtx.qStartStr, 20), 'Factura asesoría trimestral')),
      Object.assign({
        fecha: dateCtx.atRatio(0.45), proveedor: 'Amazon Web Services EMEA SARL', nif: 'LU26888617',
        concepto: 'Infraestructura Cloud Kubernetes Producción', base: 410, ivaRate: 21, ivaAmt: 86.1,
        recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 496.1,
        tipo: 'corriente', categoria: 'corriente', bolsillo: 'negocio', pocket: 'negocio',
        status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
        afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Tarjeta Empresa',
        timestamp: tsFromYMD(dateCtx.atRatio(0.45), 25), isDemo: true
      }, buildDemoAuditFields(teamMembers[2] || owner, teamMembers[2] || owner, tsFromYMD(dateCtx.atRatio(0.45), 25), 'Factura cloud AWS')),
      Object.assign({
        fecha: dateCtx.atRatio(0.68), proveedor: 'Iberdrola / Flota Eléctrica Madrid', nif: 'A95758389',
        concepto: 'Recarga Furgoneta Comercial 100% Afecta', base: 95, ivaRate: 21, ivaAmt: 19.95,
        recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 114.95,
        tipo: 'corriente', categoria: 'vehiculo', bolsillo: 'negocio', pocket: 'negocio',
        status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
        afectacionInmueble: 100, vehiculoTipo: 'comercial', usoExclusivo: true, metodoPago: 'Tarjeta Solred',
        timestamp: tsFromYMD(dateCtx.atRatio(0.68), 30), isDemo: true
      }, buildDemoAuditFields(owner, owner, tsFromYMD(dateCtx.atRatio(0.68), 30), 'Carga vehículo comercial'))
    ];

    const clientes = [
      Object.assign({ nombre: 'Grupo Industrial Iberia S.A.', nif: 'A28998877', direccion: 'Calle Velázquez 84, 28006 Madrid', contacto: 'Dirección TI', telefono: '+34 914 220 330', email: 'facturas@grupoiberia.es', pais: 'ES', notas: 'Cliente estratégico M347 > 3.005,06 €', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
      Object.assign({ nombre: 'Logística Mediterránea S.L.', nif: 'B46554433', direccion: 'Av. del Puerto 120, 46023 Valencia', contacto: 'Ana Pastor', telefono: '+34 963 441 550', email: 'admin@logimed.es', pais: 'ES', notas: 'Contrato SLA activo', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f2Date))),
      Object.assign({ nombre: 'Studio Lumière SAS', nif: 'FR98765432101', direccion: '12 Rue de la Paix, 75002 Paris', contacto: 'Claire Dubois', telefono: '+33 1 42 68 00 00', email: 'compta@lumiere.fr', pais: 'FR', notas: 'Operación Intracomunitaria ROI (Modelo 349)', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f3Date)))
    ];
    const proveedores = [
      Object.assign({ nombre: 'Patrimonial Castellana S.A.', nif: 'A28110099', direccion: 'Paseo Castellana 98, Madrid', contacto: 'Gestión Alquileres', telefono: '+34 915 001 234', email: 'recibos@castellana.es', plazoPago: 5, notas: 'Arrendador sede (Modelo 115)', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
      Object.assign({ nombre: 'López y Asociados Asesoría S.L.', nif: 'B63344556', direccion: 'Gran Via Corts Catalanes 630, Barcelona', contacto: 'Marta López', telefono: '+34 933 210 987', email: 'marta@lopezasociados.es', plazoPago: 15, notas: 'Asesoría fiscal y contable', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
      Object.assign({ nombre: 'Dell / Hardware Corporativo España S.L.', nif: 'B81112223', direccion: 'Madrid', contacto: 'Empresas', telefono: '+34 917 229 000', email: 'b2b@dell-es.example', plazoPago: 30, notas: 'Equipamiento TI', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date)))
    ];
    const productos = [
      Object.assign({ ref: 'CONS-B2B', desc: 'Arquitectura Software e Integración ERP', tipo: 'servicio', unidad: 'h', precio: 90, coste: 42, iva: 21, tags: ['B2B', 'ERP'], activo: true, notas: 'Tarifa estándar consultoría senior', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
      Object.assign({ ref: 'SAAS-ENT', desc: 'Licencia Plataforma SaaS Corporativa', tipo: 'servicio', unidad: 'mes', precio: 450, coste: 85, iva: 21, tags: ['SaaS', 'Recurrente'], activo: true, notas: 'Suscripción mensual B2B', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
      Object.assign({ ref: 'NODE-SEC', desc: 'Auditoría Seguridad y Despliegue Cloud', tipo: 'servicio', unidad: 'uds', precio: 1200, coste: 320, iva: 21, tags: ['Cloud', 'Seguridad'], activo: true, notas: 'Paquete llave en mano', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date)))
    ];
    const activos = [
      Object.assign({ nombre: 'Servidor Rack y Estación Ingeniería Dell', categoria: 'equipos', valor: 2450, fecha_compra: dateCtx.atRatio(0.05), amort_anual: 25, isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(dateCtx.atRatio(0.05)))),
      Object.assign({ nombre: 'Renault Kangoo E-Tech (Flota S.L.)', categoria: 'vehiculo', valor: 24500, fecha_compra: dateCtx.qStartStr, amort_anual: 16, isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(dateCtx.qStartStr)))
    ];
    const contratos = [
      Object.assign({
        ref: `CT-${year}-001`, titulo: 'Arrendamiento Oficina Sede Castellana', templateId: 'arrendamiento_local', categoria: 'inmobiliario',
        contraparteNombre: 'Patrimonial Castellana S.A.', contraparteNif: 'A28110099', importe: 1250, estado: 'vigente',
        fechaInicio: dateCtx.qStartStr, modelo600Alert: false, isDemo: true
      }, buildDemoAuditFields(owner, reviewer, tsFromYMD(dateCtx.qStartStr), 'Contrato arrendamiento sede')),
      Object.assign({
        ref: `CT-${year}-002`, titulo: 'Contrato Préstamo Socio - Sociedad (Circulante)', templateId: 'prestamo_socio_sociedad', categoria: 'vinculadas',
        contraparteNombre: 'Alejandro Morales (Socio)', contraparteNif: '50112233H', importe: 10000, estado: 'vigente',
        fechaInicio: dateCtx.qStartStr, modelo600Alert: true, isDemo: true
      }, buildDemoAuditFields(reviewer, owner, tsFromYMD(dateCtx.qStartStr), 'Operación vinculada Art. 18 LIS'))
    ];
    return { docs, gastos, recurrentes, clientes, proveedores, productos, activos, contratos };
  }

  // Arquetipo por defecto: Autónomo Profesional (Estudio Valero Digital)
  const f1Date = dateCtx.atRatio(0.08);
  const f2Date = dateCtx.atRatio(0.26);
  const f3Date = dateCtx.atRatio(0.45);
  const f4Date = dateCtx.atRatio(0.64);
  const f5Date = dateCtx.atRatio(0.76);
  const preDate = dateCtx.atRatio(0.54);
  const alb1Date = dateCtx.atRatio(0.70);
  const alb2Date = dateCtx.atRatio(0.88);
  const rentDate = dateCtx.inCurrentMonthAt(0.15);

  const docs = [
    Object.assign({
      type: 'factura', tipo: 'factura', num: `DEMO-${year}-0001`, numero: `DEMO-${year}-0001`,
      fecha: f1Date, emisorNif: demoProfile.emisorNif, cliente: 'Innovación Digital S.L.', dni: 'B11223344',
      direccion: 'Gran Vía 45, 28013 Madrid', contacto: 'Laura Serrano', email: 'contacto@innovaciondigital.es',
      concepto: 'Desarrollo Plataforma Web y Pasarela API (Fase 1)',
      partidas: [{ desc: 'Desarrollo Plataforma Web y Pasarela API (Fase 1)', cant: 1, precio: 1850, iva: 21 }],
      bruto: 1850, ivaRate: 21, ivaAmt: 388.5, irpfRate: 15, irpfAmt: 277.5, total: 1961,
      status: 'cobrada', vencimiento: f1Date, metodoPago: 'Transferencia Bancaria',
      timestamp: tsFromYMD(f1Date, 10), isDemo: true
    }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date, 10), 'Emisión factura Fase 1')),
    Object.assign({
      type: 'factura', tipo: 'factura', num: `DEMO-${year}-0002`, numero: `DEMO-${year}-0002`,
      fecha: f2Date, emisorNif: demoProfile.emisorNif, cliente: 'Atelier Digital Barcelona S.L.', dni: 'B65432109',
      direccion: 'Rambla de Catalunya 78, 08007 Barcelona', contacto: 'Marc Puig', email: 'adm@atelierdigital.cat',
      concepto: 'Auditoría UX Móvil y Rediseño Checkout',
      partidas: [{ desc: 'Auditoría UX Móvil y Rediseño Checkout', cant: 24, precio: 65, iva: 21 }],
      bruto: 1560, ivaRate: 21, ivaAmt: 327.6, irpfRate: 15, irpfAmt: 234, total: 1653.6,
      status: 'cobrada', vencimiento: f2Date, metodoPago: 'Transferencia Bancaria',
      timestamp: tsFromYMD(f2Date, 20), isDemo: true
    }, buildDemoAuditFields(owner, owner, tsFromYMD(f2Date, 20), 'Emisión factura consultoría')),
    Object.assign({
      type: 'factura', tipo: 'factura', num: `DEMO-${year}-0003`, numero: `DEMO-${year}-0003`,
      fecha: f3Date, emisorNif: demoProfile.emisorNif, cliente: 'Innovación Digital S.L.', dni: 'B11223344',
      direccion: 'Gran Vía 45, 28013 Madrid', contacto: 'Laura Serrano', email: 'contacto@innovaciondigital.es',
      concepto: 'Despliegue Infraestructura e Integración ERP (Fase 2)',
      partidas: [{ desc: 'Despliegue Infraestructura e Integración ERP', cant: 1, precio: 1180, iva: 21 }],
      bruto: 1180, ivaRate: 21, ivaAmt: 247.8, irpfRate: 15, irpfAmt: 177, total: 1250.8,
      status: 'cobrada', vencimiento: f3Date, metodoPago: 'Transferencia Bancaria',
      timestamp: tsFromYMD(f3Date, 30), isDemo: true
    }, buildDemoAuditFields(owner, reviewer, tsFromYMD(f3Date, 30), 'Emisión factura Fase 2', 'Cliente supera 3.005,06 € (Alerta M347)')),
    Object.assign({
      type: 'factura', tipo: 'factura', num: `DEMO-${year}-0004`, numero: `DEMO-${year}-0004`,
      fecha: f4Date, emisorNif: demoProfile.emisorNif, cliente: 'Studio Lumière SAS', dni: 'FR98765432101',
      direccion: '12 Rue de la Paix, 75002 Paris (Francia)', contacto: 'Claire Dubois', email: 'compta@lumiere.fr',
      concepto: 'Consultoría Diseño UI/UX (Operación Intracomunitaria VIES)',
      partidas: [{ desc: 'Consultoría Diseño UI/UX (Inversión Sujeto Pasivo UE)', cant: 1, precio: 2200, iva: 0 }],
      bruto: 2200, ivaRate: 0, ivaAmt: 0, irpfRate: 0, irpfAmt: 0, total: 2200,
      status: 'pendiente', vencimiento: dateCtx.upcoming(7), metodoPago: 'Transferencia SEPA',
      timestamp: tsFromYMD(f4Date, 40), isDemo: true
    }, buildDemoAuditFields(owner, reviewer, tsFromYMD(f4Date, 40), 'Emisión factura intracomunitaria UE', 'Verificado operador ROI VIES para M349')),
    Object.assign({
      type: 'factura', tipo: 'factura', num: `R-${year}-0001`, numero: `R-${year}-0001`,
      fecha: f5Date, emisorNif: demoProfile.emisorNif, cliente: 'Atelier Digital Barcelona S.L.', dni: 'B65432109',
      direccion: 'Rambla de Catalunya 78, 08007 Barcelona', contacto: 'Marc Puig', email: 'adm@atelierdigital.cat',
      concepto: 'Abono descuento ajuste horas de revisión',
      partidas: [{ desc: 'Rectificación parcial 2 horas ajuste alcance', cant: 1, precio: -130, iva: 21 }],
      bruto: -130, ivaRate: 21, ivaAmt: -27.3, irpfRate: 15, irpfAmt: -19.5, total: -137.8,
      isRectificativa: true, rectifiedInvoice: `DEMO-${year}-0002`,
      status: 'cobrada', vencimiento: f5Date, metodoPago: 'Compensación en cuenta',
      timestamp: tsFromYMD(f5Date, 50), isDemo: true
    }, buildDemoAuditFields(reviewer, owner, tsFromYMD(f5Date, 50), 'Emisión factura rectificativa Serie R')),
    Object.assign({
      type: 'presupuesto', tipo: 'presupuesto', num: `PRE-${year}-0001`, numero: `PRE-${year}-0001`,
      fecha: preDate, emisorNif: demoProfile.emisorNif, cliente: 'Clínica Dental Sarrià S.L.', dni: 'B66778899',
      direccion: 'Passeig Reina Elisenda 18, 08034 Barcelona', contacto: 'Dra. Puig', email: 'gerencia@clinicasarria.es',
      concepto: 'Portal Pacientes y Sistema Cita Online Anual',
      partidas: [{ desc: 'Portal Pacientes Cita Online', cant: 1, precio: 1440, iva: 21 }],
      bruto: 1440, ivaRate: 21, ivaAmt: 302.4, irpfRate: 15, irpfAmt: 216, total: 1526.4,
      status: 'aceptado', vencimiento: dateCtx.upcoming(10), metodoPago: 'Transferencia Bancaria',
      timestamp: tsFromYMD(preDate, 15), isDemo: true
    }, buildDemoAuditFields(owner, owner, tsFromYMD(preDate, 15), 'Presupuesto aceptado')),
    Object.assign({
      type: 'albaran', tipo: 'albaran', num: `ALB-${year}-0001`, numero: `ALB-${year}-0001`,
      fecha: alb1Date, emisorNif: demoProfile.emisorNif, cliente: 'Innovación Digital S.L.', dni: 'B11223344',
      direccion: 'Gran Vía 45, 28013 Madrid', contacto: 'Laura Serrano', email: 'contacto@innovaciondigital.es',
      concepto: 'Sprint Soporte Evolutivo y Rendimiento App',
      partidas: [{ desc: 'Horas Consultoría y Optimización PWA', cant: 12, precio: 65, iva: 21 }],
      bruto: 780, ivaRate: 21, ivaAmt: 163.8, irpfRate: 15, irpfAmt: 117, total: 826.8,
      status: 'pendiente', vencimiento: dateCtx.upcoming(5), metodoPago: 'Transferencia Bancaria',
      timestamp: tsFromYMD(alb1Date, 25), isDemo: true
    }, buildDemoAuditFields(owner, owner, tsFromYMD(alb1Date, 25), 'Albarán pendiente de facturar')),
    Object.assign({
      type: 'albaran', tipo: 'albaran', num: `ALB-${year}-0002`, numero: `ALB-${year}-0002`,
      fecha: alb2Date, emisorNif: demoProfile.emisorNif, cliente: 'Atelier Digital Barcelona S.L.', dni: 'B65432109',
      direccion: 'Rambla de Catalunya 78, 08007 Barcelona', contacto: 'Marc Puig', email: 'adm@atelierdigital.cat',
      concepto: 'Auditoría Core Web Vitals y SEO Técnico',
      partidas: [{ desc: 'Auditoría Rendimiento Core Web Vitals', cant: 1, precio: 450, iva: 21 }],
      bruto: 450, ivaRate: 21, ivaAmt: 94.5, irpfRate: 15, irpfAmt: 67.5, total: 477,
      status: 'pendiente', vencimiento: dateCtx.upcoming(12), metodoPago: 'Transferencia Bancaria',
      timestamp: tsFromYMD(alb2Date, 35), isDemo: true
    }, buildDemoAuditFields(owner, owner, tsFromYMD(alb2Date, 35), 'Albarán listo para agrupar en factura'))
  ];

  const recurrentes = [
    {
      proveedor: 'Inmobiliaria Diagonal Patrimonial S.L.', nif: 'B61122334',
      concepto: 'Alquiler Puesto Coworking Eixample (Ret. M115)', base: 480, ivaRate: 21, ivaAmt: 100.8,
      irpfRate: 19, irpfAmt: 91.2, afectacionInmueble: 100, total: 489.6,
      categoria: 'alquiler', frecuencia: 'mensual', fechaInicio: dateCtx.currentMonthStartStr, fechaFin: '',
      tipo: 'corriente', activo: true, timestamp: tsFromYMD(dateCtx.currentMonthStartStr, 5), isDemo: true, _linkKey: 'rec_coworking'
    },
    {
      proveedor: 'Hetzner Online GmbH / Cloud Tools', nif: 'DE812871812',
      concepto: 'Servidores Cloud y Licencia Suite Software', base: 145, ivaRate: 21, ivaAmt: 30.45,
      irpfRate: 0, irpfAmt: 0, afectacionInmueble: 100, total: 175.45,
      categoria: 'oficina', frecuencia: 'trimestral', fechaInicio: dateCtx.qStartStr, fechaFin: '',
      tipo: 'corriente', activo: true, timestamp: tsFromYMD(dateCtx.qStartStr, 5), isDemo: true, _linkKey: 'rec_cloud'
    }
  ];

  const gastos = [
    Object.assign({
      fecha: dateCtx.atRatio(0.05), proveedor: 'Apple Store España S.L.U.', nif: 'A80000000',
      concepto: 'Portátil MacBook Pro M3 14" (Bien de Inversión)', base: 1800, ivaRate: 21, ivaAmt: 378,
      recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 2178,
      tipo: 'inversion', categoria: 'oficina', bolsillo: 'negocio', pocket: 'negocio',
      status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 25, amortCat: 'equipos', assetId: null,
      afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Tarjeta Empresa',
      timestamp: tsFromYMD(dateCtx.atRatio(0.05), 10), isDemo: true
    }, buildDemoAuditFields(owner, reviewer, tsFromYMD(dateCtx.atRatio(0.05), 10), 'Compra equipo trabajo', 'Clasificado como bien de inversión 25% anual')),
    Object.assign({
      fecha: rentDate, proveedor: 'Inmobiliaria Diagonal Patrimonial S.L.', nif: 'B61122334',
      concepto: 'Alquiler Puesto Coworking Eixample (Ret. M115)', base: 480, ivaRate: 21, ivaAmt: 100.8,
      recargoPct: 0, recargoCuota: 0, irpfRate: 19, irpfAmt: 91.2, total: 489.6,
      tipo: 'corriente', categoria: 'alquiler', bolsillo: 'negocio', pocket: 'negocio',
      status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
      afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Domiciliación Bancaria',
      _linkRecurrenteKey: 'rec_coworking', timestamp: tsFromYMD(rentDate, 15), isDemo: true
    }, buildDemoAuditFields(owner, reviewer, tsFromYMD(rentDate, 15), 'Recibo coworking mensual', 'Retención 19% vinculada a Modelo 115')),
    Object.assign({
      fecha: dateCtx.atRatio(0.38), proveedor: 'Tesorería General de la Seguridad Social', nif: 'Q2827001A',
      concepto: 'Cuota Seguridad Social RETA Autónomo', base: 328.5, ivaRate: 0, ivaAmt: 0,
      recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 328.5,
      tipo: 'corriente', categoria: 'tributos', bolsillo: 'negocio', pocket: 'negocio',
      status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
      afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Domiciliación Bancaria',
      timestamp: tsFromYMD(dateCtx.atRatio(0.38), 20), isDemo: true
    }, buildDemoAuditFields(owner, owner, tsFromYMD(dateCtx.atRatio(0.38), 20), 'Cuota RETA deducible IRPF')),
    Object.assign({
      fecha: dateCtx.atRatio(0.56), proveedor: 'Telefónica de España S.A.U.', nif: 'A82018474',
      concepto: 'Fibra Óptica e Internet Despacho (Afectación 30% Vivienda)', base: 60, ivaRate: 21, ivaAmt: 12.6,
      recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 72.6,
      tipo: 'corriente', categoria: 'corriente', bolsillo: 'negocio', pocket: 'negocio',
      status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
      afectacionInmueble: 30, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Domiciliación Bancaria',
      timestamp: tsFromYMD(dateCtx.atRatio(0.56), 25), isDemo: true
    }, buildDemoAuditFields(owner, reviewer, tsFromYMD(dateCtx.atRatio(0.56), 25), 'Suministro vivienda', 'Aplicada afectación parcial 30% vivienda habitual')),
    Object.assign({
      fecha: dateCtx.atRatio(0.72), proveedor: 'Repsol Estación de Servicio', nif: 'A78000000',
      concepto: 'Combustible Visita Comercial Cliente (Regla 50% Turismo)', base: 72, ivaRate: 21, ivaAmt: 15.12,
      recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 87.12,
      tipo: 'corriente', categoria: 'vehiculo', bolsillo: 'negocio', pocket: 'negocio',
      status: 'pagado', estado_pago: 'pagado', dueDate: '', amortPct: 0, amortCat: '', assetId: null,
      afectacionInmueble: 50, vehiculoTipo: 'turismo', usoExclusivo: false, metodoPago: 'Tarjeta Negocio',
      timestamp: tsFromYMD(dateCtx.atRatio(0.72), 30), isDemo: true
    }, buildDemoAuditFields(owner, owner, tsFromYMD(dateCtx.atRatio(0.72), 30), 'Ticket combustible 50% IVA')),
    Object.assign({
      fecha: dateCtx.qStartStr, proveedor: 'Hetzner Online GmbH / Cloud Tools', nif: 'DE812871812',
      concepto: 'Servidores Cloud y Licencia Suite Software', base: 145, ivaRate: 21, ivaAmt: 30.45,
      recargoPct: 0, recargoCuota: 0, irpfRate: 0, irpfAmt: 0, total: 175.45,
      tipo: 'corriente', categoria: 'oficina', bolsillo: 'negocio', pocket: 'negocio',
      status: 'pendiente', estado_pago: 'pendiente', dueDate: dateCtx.upcoming(6), amortPct: 0, amortCat: '', assetId: null,
      afectacionInmueble: 100, vehiculoTipo: '', usoExclusivo: false, metodoPago: 'Transferencia SEPA',
      _linkRecurrenteKey: 'rec_cloud', timestamp: tsFromYMD(dateCtx.qStartStr, 35), isDemo: true
    }, buildDemoAuditFields(owner, reviewer, tsFromYMD(dateCtx.qStartStr, 35), 'Suscripción trimestral cloud', 'Pendiente vencimiento próximo'))
  ];

  const clientes = [
    Object.assign({ nombre: 'Innovación Digital S.L.', nif: 'B11223344', direccion: 'Gran Vía 45, 28013 Madrid', contacto: 'Laura Serrano', telefono: '+34 912 345 678', email: 'contacto@innovaciondigital.es', pais: 'ES', notas: 'Cliente principal (> 3.005,06 € anual — Control M347)', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
    Object.assign({ nombre: 'Atelier Digital Barcelona S.L.', nif: 'B65432109', direccion: 'Rambla de Catalunya 78, 08007 Barcelona', contacto: 'Marc Puig', telefono: '+34 932 456 789', email: 'adm@atelierdigital.cat', pais: 'ES', notas: 'Colaboración UX recurrente', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f2Date))),
    Object.assign({ nombre: 'Studio Lumière SAS', nif: 'FR98765432101', direccion: '12 Rue de la Paix, 75002 Paris (Francia)', contacto: 'Claire Dubois', telefono: '+33 1 42 68 00 00', email: 'compta@lumiere.fr', pais: 'FR', notas: 'Cliente Intracomunitario ROI VIES (Modelo 349)', isDemo: true }, buildDemoAuditFields(owner, reviewer, tsFromYMD(f4Date))),
    Object.assign({ nombre: 'Clínica Dental Sarrià S.L.', nif: 'B66778899', direccion: 'Passeig Reina Elisenda 18, 08034 Barcelona', contacto: 'Dra. Puig', telefono: '+34 932 041 122', email: 'gerencia@clinicasarria.es', pais: 'ES', notas: 'Presupuesto Portal Cita Online aceptado', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(preDate)))
  ];

  const proveedores = [
    Object.assign({ nombre: 'Inmobiliaria Diagonal Patrimonial S.L.', nif: 'B61122334', direccion: 'Av. Diagonal 418, 08037 Barcelona', contacto: 'Administración Fincas', telefono: '+34 934 112 233', email: 'recibos@diagonalpatrimonial.es', plazoPago: 5, notas: 'Alquiler oficina coworking (Retención M115)', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
    Object.assign({ nombre: 'Apple Store España S.L.U.', nif: 'A80000000', direccion: 'Paseo de Gracia 1, 08007 Barcelona', contacto: 'Empresas B2B', telefono: '900 150 503', email: 'empresas@apple-es.example', plazoPago: 0, notas: 'Hardware e inmovilizado', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
    Object.assign({ nombre: 'Telefónica de España S.A.U.', nif: 'A82018474', direccion: 'Ronda de la Comunicación s/n, Madrid', contacto: 'Empresas', telefono: '900 101 010', email: 'facturas@telefonica-es.example', plazoPago: 0, notas: 'Fibra despacho afectación 30%', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
    Object.assign({ nombre: 'López y Asociados Gestoría S.L.', nif: 'B63344556', direccion: 'Gran Via Corts Catalanes 630, Barcelona', contacto: 'Marta López', telefono: '+34 933 210 987', email: 'marta@lopezasociados.es', plazoPago: 15, notas: 'Asesoría fiscal trimestral', isDemo: true }, buildDemoAuditFields(owner, reviewer, tsFromYMD(f1Date)))
  ];

  const productos = [
    Object.assign({ ref: 'SERV-01', desc: 'Consultoría Desarrollo Web & API', tipo: 'servicio', unidad: 'h', precio: 65, coste: 22, iva: 21, tags: ['Web', 'Desarrollo'], activo: true, notas: 'Tarifa hora mínima viable: 62,50 €/h', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
    Object.assign({ ref: 'SERV-02', desc: 'Auditoría UX & Core Web Vitals', tipo: 'servicio', unidad: 'uds', precio: 450, coste: 120, iva: 21, tags: ['UX', 'Auditoría'], activo: true, notas: 'Incluye informe técnico accionable', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
    Object.assign({ ref: 'MANT-01', desc: 'Mantenimiento Cloud y Soporte Mensual', tipo: 'servicio', unidad: 'mes', precio: 140, coste: 30, iva: 21, tags: ['Cloud', 'Soporte'], activo: true, notas: 'Monitorización 24/7 y copias de seguridad', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date))),
    Object.assign({ ref: 'FORM-01', desc: 'Sesión Formación Técnica Equipo', tipo: 'servicio', unidad: 'uds', precio: 220, coste: 45, iva: 21, tags: ['Formación'], activo: true, notas: 'Workshop práctico de 3 horas', isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date)))
  ];

  const activos = [
    Object.assign({ nombre: 'MacBook Pro M3 14" (Equipo Estudio)', categoria: 'equipos', valor: 1800, fecha_compra: dateCtx.atRatio(0.05), amort_anual: 25, isDemo: true }, buildDemoAuditFields(owner, reviewer, tsFromYMD(dateCtx.atRatio(0.05)))),
    Object.assign({ nombre: 'Monitor Dell UltraSharp 32" 4K', categoria: 'equipos', valor: 680, fecha_compra: dateCtx.qStartStr, amort_anual: 25, isDemo: true }, buildDemoAuditFields(owner, owner, tsFromYMD(dateCtx.qStartStr)))
  ];

  const contratos = [
    Object.assign({
      ref: `CT-${year}-001`, titulo: 'Arrendamiento Puesto Coworking Eixample', templateId: 'arrendamiento_local', categoria: 'inmobiliario',
      contraparteNombre: 'Inmobiliaria Diagonal Patrimonial S.L.', contraparteNif: 'B61122334', importe: 480, estado: 'vigente',
      fechaInicio: dateCtx.qStartStr, modelo600Alert: false, isDemo: true
    }, buildDemoAuditFields(owner, reviewer, tsFromYMD(dateCtx.qStartStr), 'Contrato coworking activo')),
    Object.assign({
      ref: `CT-${year}-002`, titulo: 'Acuerdo Marco Prestación Servicios Digitales', templateId: 'servicios_profesionales', categoria: 'mercantil',
      contraparteNombre: 'Innovación Digital S.L.', contraparteNif: 'B11223344', importe: 1850, estado: 'vigente',
      fechaInicio: f1Date, modelo600Alert: false, isDemo: true
    }, buildDemoAuditFields(owner, owner, tsFromYMD(f1Date), 'Acuerdo marco cliente principal'))
  ];

  return { docs, gastos, recurrentes, clientes, proveedores, productos, activos, contratos };
}

function syncSandboxBannerArchetype() {
  const selectEl = document.getElementById('sandbox-archetype-select');
  if (selectEl) {
    selectEl.value = getDemoArchetype();
  }
}

function checkSandboxBanner() {
  const activeId = localStorage.getItem('autogest_active_profile_id');
  const banner = document.getElementById('sandbox-top-banner');
  if (!banner) return;

  if (activeId === DEMO_SANDBOX_PROFILE_ID) {
    banner.style.display = 'flex';
    syncSandboxBannerArchetype();
  } else {
    banner.style.display = 'none';
  }
}

async function refreshDemoActiveViews() {
  if (typeof applyProfileUITheme === 'function') {
    try { applyProfileUITheme(); } catch (e) {}
  }
  if (typeof populateConfigFields === 'function') {
    try { populateConfigFields(); } catch (e) {}
  }
  if (typeof updateDashboard === 'function') {
    try { await updateDashboard(); } catch (e) {}
  }
  if (typeof renderHistorial === 'function') {
    try { await renderHistorial(); } catch (e) {}
  }
  if (typeof renderGastosList === 'function') {
    try { await renderGastosList(); } catch (e) {}
  }
  if (typeof renderRecurrentesList === 'function') {
    try { await renderRecurrentesList(); } catch (e) {}
  }
  if (typeof renderAgendaPagos === 'function') {
    try { await renderAgendaPagos(); } catch (e) {}
  }
  if (typeof renderCrm === 'function') {
    try { await renderCrm(); } catch (e) {}
  }
  if (typeof renderProductos === 'function') {
    try { await renderProductos(); } catch (e) {}
  }
  if (typeof renderPatrimonioList === 'function') {
    try { await renderPatrimonioList(); } catch (e) {}
  }
  if (typeof initContractsView === 'function') {
    try { await initContractsView(); } catch (e) {}
  }
  if (typeof renderMasterVehiculos === 'function') {
    try { renderMasterVehiculos(); } catch (e) {}
  }
  if (typeof renderMasterInmuebles === 'function') {
    try { renderMasterInmuebles(); } catch (e) {}
  }
}

function saveDemoProfileMetadata(bundle) {
  const { demoProfile, demoMeta, archetype } = bundle;
  localStorage.setItem('autogest_demo_archetype', archetype);
  localStorage.setItem('autogest_profile_' + DEMO_SANDBOX_PROFILE_ID, JSON.stringify(demoProfile));

  const profiles = getProfilesList();
  const existingIdx = profiles.findIndex(p => p.id === DEMO_SANDBOX_PROFILE_ID);
  if (existingIdx !== -1) {
    profiles[existingIdx] = demoMeta;
  } else {
    profiles.push(demoMeta);
  }
  localStorage.setItem('autogest_profiles', JSON.stringify(profiles));
}

async function checkAndRefreshDemoQuarterIfStale() {
  try {
    const currentQuarterKey = buildDemoTrimestreDates(new Date()).quarterKey;
    const raw = localStorage.getItem('autogest_profile_' + DEMO_SANDBOX_PROFILE_ID);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || parsed.demoQuarterKey !== currentQuarterKey || !parsed.demoArchetype) {
      const archetype = parsed && parsed.demoArchetype ? normalizeDemoArchetype(parsed.demoArchetype) : getDemoArchetype();
      const dateCtx = buildDemoTrimestreDates(new Date());
      const bundle = buildDemoProfileData(archetype, dateCtx);
      saveDemoProfileMetadata(bundle);
      await populateDemoData(archetype, dateCtx, bundle);
      return true;
    }
  } catch (e) {
    console.warn('Error comprobando frescura trimestral del perfil Demo:', e);
  }
  return false;
}

async function launchDemoSandbox(archetypeInput) {
  const currentActive = localStorage.getItem('autogest_active_profile_id');
  if (currentActive && currentActive !== DEMO_SANDBOX_PROFILE_ID) {
    localStorage.setItem('autogest_pre_demo_profile_id', currentActive);
  }

  const archetype = normalizeDemoArchetype(archetypeInput || getDemoArchetype());
  const dateCtx = buildDemoTrimestreDates(new Date());
  const bundle = buildDemoProfileData(archetype, dateCtx);

  saveDemoProfileMetadata(bundle);
  await populateDemoData(archetype, dateCtx, bundle);
  await selectProfile(DEMO_SANDBOX_PROFILE_ID);
}

async function switchDemoArchetype(archetypeInput) {
  const archetype = normalizeDemoArchetype(archetypeInput);
  const dateCtx = buildDemoTrimestreDates(new Date());
  const bundle = buildDemoProfileData(archetype, dateCtx);

  saveDemoProfileMetadata(bundle);
  await populateDemoData(archetype, dateCtx, bundle);

  if (localStorage.getItem('autogest_active_profile_id') !== DEMO_SANDBOX_PROFILE_ID) {
    await selectProfile(DEMO_SANDBOX_PROFILE_ID);
    return;
  }

  if (db) {
    db.close();
    db = null;
  }
  await initDB();
  await syncRecurringExpenses();
  applyCompanyLogo();
  applyThemePreset(bundle.demoProfile.themePreset || 'copper');
  checkSandboxBanner();
  await refreshDemoActiveViews();
}

async function exitDemoSandbox() {
  const returnProfileId = localStorage.getItem('autogest_pre_demo_profile_id');
  const profiles = getProfilesList().filter(p => p.id !== DEMO_SANDBOX_PROFILE_ID);

  let targetId = returnProfileId;
  if (!targetId || !profiles.some(p => p.id === targetId)) {
    targetId = profiles.length > 0 ? profiles[0].id : null;
  }

  if (targetId) {
    await selectProfile(targetId);
  } else {
    localStorage.removeItem('autogest_active_profile_id');
    checkSandboxBanner();
    showOnboarding();
  }
}

async function resetDemoSandbox(skipConfirm = false) {
  if (!skipConfirm && typeof confirm === 'function') {
    if (!confirm('¿Deseas reiniciar todos los datos de la Empresa Demo al trimestre actual?')) return;
  }
  const archetype = getDemoArchetype();
  const dateCtx = buildDemoTrimestreDates(new Date());
  const bundle = buildDemoProfileData(archetype, dateCtx);

  saveDemoProfileMetadata(bundle);
  await populateDemoData(archetype, dateCtx, bundle);

  if (db) {
    db.close();
    db = null;
  }
  await initDB();
  await syncRecurringExpenses();
  applyCompanyLogo();
  applyThemePreset(bundle.demoProfile.themePreset || 'copper');
  checkSandboxBanner();
  await refreshDemoActiveViews();
  if (!skipConfirm && typeof alert === 'function') {
    alert('Empresa Demo reiniciada con datos actualizados del trimestre.');
  }
}

async function populateDemoData(archetypeInput, dateCtxInput, profileBundleInput) {
  const archetype = normalizeDemoArchetype(archetypeInput || getDemoArchetype());
  const dateCtx = dateCtxInput || buildDemoTrimestreDates(new Date());
  const bundle = profileBundleInput || buildDemoProfileData(archetype, dateCtx);
  const { demoProfile } = bundle;
  const dataset = buildDemoDataset(archetype, dateCtx, bundle);

  // Calcular cadena criptográfica Veri*Factu (SIF) secuencial antes de abrir transacción IDB
  let prevSifHash = '';
  for (const doc of dataset.docs) {
    if (doc.type === 'factura') {
      doc.prevHash = prevSifHash;
      if (typeof generateSifHash === 'function') {
        try {
          doc.hash = await generateSifHash(doc, prevSifHash, demoProfile);
          prevSifHash = doc.hash;
        } catch (e) {
          doc.hash = '';
        }
      }
    }
  }

  const dbName = 'AutogestDB_' + DEMO_SANDBOX_PROFILE_ID;
  if (db && localStorage.getItem('autogest_active_profile_id') === DEMO_SANDBOX_PROFILE_ID) {
    db.close();
    db = null;
  }

  await new Promise((resolve) => {
    const req = indexedDB.deleteDatabase(dbName);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });

  const targetVersion = (typeof DB_VERSION === 'number' && DB_VERSION > 0) ? DB_VERSION : 9;
  const demoDb = await new Promise((resolve, reject) => {
    const req = indexedDB.open(dbName, targetVersion);
    req.onupgradeneeded = (e) => {
      const d = e.target.result;
      if (!d.objectStoreNames.contains('documentos')) d.createObjectStore('documentos', { keyPath: 'id', autoIncrement: true });
      if (!d.objectStoreNames.contains('gastos')) d.createObjectStore('gastos', { keyPath: 'id', autoIncrement: true });
      if (!d.objectStoreNames.contains('recurrentes')) d.createObjectStore('recurrentes', { keyPath: 'id', autoIncrement: true });
      if (!d.objectStoreNames.contains('activos')) d.createObjectStore('activos', { keyPath: 'id', autoIncrement: true });
      if (!d.objectStoreNames.contains('productos')) d.createObjectStore('productos', { keyPath: 'id', autoIncrement: true });
      if (!d.objectStoreNames.contains('clientes')) d.createObjectStore('clientes', { keyPath: 'id', autoIncrement: true });
      if (!d.objectStoreNames.contains('proveedores')) d.createObjectStore('proveedores', { keyPath: 'id', autoIncrement: true });
      if (!d.objectStoreNames.contains('contratos')) d.createObjectStore('contratos', { keyPath: 'id', autoIncrement: true });
      if (!d.objectStoreNames.contains('config')) d.createObjectStore('config', { keyPath: 'key' });
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e);
  });

  // Transacción 1: sembrar recurrentes y capturar sus IDs sin suspender la transacción activa
  const recurrenteIdMap = {};
  if (dataset.recurrentes.length > 0) {
    const txRec = demoDb.transaction(['recurrentes'], 'readwrite');
    const recStore = txRec.objectStore('recurrentes');
    dataset.recurrentes.forEach((rec) => {
      const linkKey = rec._linkKey;
      const recClean = Object.assign({}, rec);
      delete recClean._linkKey;
      const r = recStore.put(recClean);
      r.onsuccess = () => {
        if (linkKey) recurrenteIdMap[linkKey] = r.result;
      };
    });
    await new Promise((resolve, reject) => {
      txRec.oncomplete = () => resolve();
      txRec.onerror = () => reject(txRec.error);
    });
  }

  // Transacción 2: sembrar el resto de colecciones de forma síncrona dentro de la misma transacción
  const storeNames = ['documentos', 'gastos', 'activos', 'productos', 'clientes', 'proveedores', 'contratos', 'config'];
  const tx = demoDb.transaction(storeNames, 'readwrite');

  const docStore = tx.objectStore('documentos');
  dataset.docs.forEach(doc => docStore.add(doc));

  const gastoStore = tx.objectStore('gastos');
  dataset.gastos.forEach(g => {
    const gClean = Object.assign({}, g);
    if (gClean._linkRecurrenteKey && recurrenteIdMap[gClean._linkRecurrenteKey]) {
      gClean.recurrenteId = recurrenteIdMap[gClean._linkRecurrenteKey];
    }
    delete gClean._linkRecurrenteKey;
    gastoStore.add(gClean);
  });

  const clientStore = tx.objectStore('clientes');
  dataset.clientes.forEach(c => clientStore.add(c));

  const provStore = tx.objectStore('proveedores');
  dataset.proveedores.forEach(p => provStore.add(p));

  const prodStore = tx.objectStore('productos');
  dataset.productos.forEach(pr => prodStore.add(pr));

  const actStore = tx.objectStore('activos');
  dataset.activos.forEach(a => actStore.add(a));

  const contractStore = tx.objectStore('contratos');
  dataset.contratos.forEach(ct => contractStore.add(ct));

  const cfgStore = tx.objectStore('config');
  cfgStore.put({
    key: 'demoMeta',
    archetype,
    quarterKey: dateCtx.quarterKey,
    generatedAt: Date.now()
  });

  await new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  demoDb.close();
}

if (typeof window !== 'undefined') {
  window.DEMO_SANDBOX_PROFILE_ID = DEMO_SANDBOX_PROFILE_ID;
  window.buildDemoTrimestreDates = buildDemoTrimestreDates;
  window.buildDemoProfileData = buildDemoProfileData;
  window.buildDemoDataset = buildDemoDataset;
  window.normalizeDemoArchetype = normalizeDemoArchetype;
  window.launchDemoSandbox = launchDemoSandbox;
  window.switchDemoArchetype = switchDemoArchetype;
  window.resetDemoSandbox = resetDemoSandbox;
  window.exitDemoSandbox = exitDemoSandbox;
  window.checkAndRefreshDemoQuarterIfStale = checkAndRefreshDemoQuarterIfStale;
  window.populateDemoData = populateDemoData;
}

async function updateChecklistProgress() {
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  const checklistCard = document.getElementById('dashboard-checklist-card');
  const checklistDrawer = document.getElementById('v3-checklist-drawer');
  if (!checklistCard) return;

  if (localStorage.getItem('checklist_dismissed_' + activeId) === 'true') {
    checklistCard.style.display = 'none';
    if (checklistDrawer) checklistDrawer.style.display = 'none';
    return;
  }

  if (activeId === DEMO_SANDBOX_PROFILE_ID) {
    checklistCard.style.display = 'none';
    if (checklistDrawer) checklistDrawer.style.display = 'none';
    return;
  }

  const prof = getProfile();
  const hasProfile = Boolean(prof.emisorName && prof.emisorNif && prof.emisorNif !== 'Pendiente');

  let hasInvoices = false;
  let hasExpenses = false;
  let hasClients = false;
  
  try {
    if (db) {
      const hasClientesStore = db.objectStoreNames.contains('clientes');
      const hasContactosStore = db.objectStoreNames.contains('contactos');
      const clientStoreName = hasClientesStore ? 'clientes' : (hasContactosStore ? 'contactos' : null);
      const stores = ['documentos', 'gastos'];
      if (clientStoreName) stores.push(clientStoreName);

      const tx = db.transaction(stores, 'readonly');
      const docs = await new Promise(r => { const req = tx.objectStore('documentos').getAll(); req.onsuccess = () => r(req.result || []); req.onerror = () => r([]); });
      const expenses = await new Promise(r => { const req = tx.objectStore('gastos').getAll(); req.onsuccess = () => r(req.result || []); req.onerror = () => r([]); });
      const contacts = clientStoreName
        ? await new Promise(r => { const req = tx.objectStore(clientStoreName).getAll(); req.onsuccess = () => r(req.result || []); req.onerror = () => r([]); })
        : [];
      
      hasInvoices = docs.length > 0;
      hasExpenses = expenses.length > 0;
      hasClients = contacts.length > 0;
    }
  } catch (e) {
    console.error('Error checking checklist data:', e);
  }

  const hasBackup = localStorage.getItem('last_backup_date_' + activeId) !== null;

  const items = [
    { id: 'chk-item-profile', done: hasProfile },
    { id: 'chk-item-invoice', done: hasInvoices },
    { id: 'chk-item-expense', done: hasExpenses },
    { id: 'chk-item-client', done: hasClients },
    { id: 'chk-item-backup', done: hasBackup }
  ];

  let completedCount = 0;
  items.forEach(item => {
    const el = document.getElementById(item.id);
    if (el) {
      if (item.done) {
        completedCount++;
        el.classList.add('completed');
        const icon = el.querySelector('.chk-icon-status');
        if (icon) icon.innerHTML = '<svg class="ag-icon ag-icon-xs ag-icon-success"><use href="#ag-icon-check"/></svg>';
        const btn = el.querySelector('.chk-action-btn');
        if (btn) {
          btn.textContent = 'Listo ';
          btn.disabled = true;
          btn.classList.add('done');
        }
      } else {
        el.classList.remove('completed');
        const icon = el.querySelector('.chk-icon-status');
        if (icon) icon.innerHTML = '';
        const btn = el.querySelector('.chk-action-btn');
        if (btn) {
          btn.disabled = false;
          btn.classList.remove('done');
        }
      }
    }
  });

  const pct = Math.round((completedCount / items.length) * 100);
  const progressBar = document.getElementById('checklist-progress-bar');
  const pctBadge = document.getElementById('checklist-pct-badge');
  const progressText = document.getElementById('checklist-progress-text');

  if (progressBar) progressBar.style.width = pct + '%';
  if (pctBadge) pctBadge.textContent = pct + '%';
  if (progressText) {
    if (pct === 100) {
      progressText.innerHTML = '<strong style="color:var(--success, #2e7d32);">¡Enhorabuena! Entorno 100% configurado</strong>';
    } else {
      progressText.textContent = `${completedCount} de ${items.length} misiones completadas`;
    }
  }

  checklistCard.style.display = 'block';
  if (checklistDrawer) {
    checklistDrawer.style.display = '';
    if (!checklistDrawer.dataset.toggleBound) {
      checklistDrawer.dataset.toggleBound = '1';
      checklistDrawer.addEventListener('toggle', () => {
        checklistDrawer.dataset.userToggled = '1';
      });
    }
    if (!checklistDrawer.dataset.userToggled) {
      checklistDrawer.open = !(completedCount >= items.length || completedCount >= 3);
    }
  }
}

function dismissChecklistCard() {
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  localStorage.setItem('checklist_dismissed_' + activeId, 'true');
  const checklistCard = document.getElementById('dashboard-checklist-card');
  const checklistDrawer = document.getElementById('v3-checklist-drawer');
  if (checklistCard) {
    checklistCard.style.display = 'none';
  }
  if (checklistDrawer) {
    checklistDrawer.style.display = 'none';
  }
}

// ==========================================================================
// AUTOGEST ONBOARDING & PROFILE CREATION WIZARD (STEP-BY-STEP)
// ==========================================================================

let currentWizardStep = 1;
let currentWizardArchetype = 'autonomo';
let wizardTempLogo = '';

function isPersonalArchetype(arch = currentWizardArchetype) {
  return arch === 'jubilado' || arch === 'personal';
}

function startProfileCreation(archetype = 'autonomo') {
  localStorage.removeItem('autogest_active_profile_id');
  openProfileWizard(true, archetype);
}
window.startProfileCreation = startProfileCreation;

function wizardApplyArchetypeUI() {
  const isPers = isPersonalArchetype();
  const getTxt = (key, fallback) => (typeof t === 'function' && t(key)) ? t(key) : fallback;

  // Header & Badges
  const badgeEl = document.getElementById('wizard-badge-text');
  if (badgeEl) {
    badgeEl.setAttribute('data-i18n', isPers ? 'wizard_badge_personal' : 'wizard_badge');
    badgeEl.textContent = getTxt(isPers ? 'wizard_badge_personal' : 'wizard_badge', isPers ? 'Espacio Personal' : 'Configuración Inicial');
  }

  const titleEl = document.getElementById('wizard-title');
  if (titleEl) {
    titleEl.setAttribute('data-i18n', isPers ? 'wizard_title_personal' : 'wizard_title');
    titleEl.textContent = getTxt(isPers ? 'wizard_title_personal' : 'wizard_title', isPers ? 'Configura tu Espacio Personal' : 'Crea tu Empresa');
  }

  const subEl = document.getElementById('wizard-subtitle');
  if (subEl) {
    subEl.setAttribute('data-i18n', isPers ? 'wizard_subtitle_personal' : 'wizard_subtitle');
    subEl.textContent = getTxt(isPers ? 'wizard_subtitle_personal' : 'wizard_subtitle', isPers ? 'Solo necesitamos tu nombre o alias para personalizar tu panel de control.' : 'Solo te llevará 2 minutos configurar tu entorno de trabajo seguro y local.');
  }

  // Step 1: Identidad
  const s1Title = document.getElementById('wizard-step1-title');
  if (s1Title) {
    s1Title.setAttribute('data-i18n', isPers ? 'wizard_step1_title_personal' : 'wizard_step1_title');
    s1Title.textContent = getTxt(isPers ? 'wizard_step1_title_personal' : 'wizard_step1_title', isPers ? 'Tu Identidad' : 'Datos de tu Empresa o Actividad');
  }

  const s1Sub = document.getElementById('wizard-step1-sub');
  if (s1Sub) {
    s1Sub.setAttribute('data-i18n', isPers ? 'wizard_step1_sub_personal' : 'wizard_step1_sub');
    s1Sub.textContent = getTxt(isPers ? 'wizard_step1_sub_personal' : 'wizard_step1_sub', isPers ? 'Tu nombre o alias para tus registros personales.' : 'Esta información aparecerá en las cabeceras de tus facturas y presupuestos.');
  }

  const logoTitle = document.getElementById('wizard-logo-title');
  if (logoTitle) {
    logoTitle.setAttribute('data-i18n', isPers ? 'wizard_logo_title_personal' : 'wizard_logo_title');
    logoTitle.textContent = getTxt(isPers ? 'wizard_logo_title_personal' : 'wizard_logo_title', isPers ? 'Avatar o Icono Personal (Opcional)' : 'Logotipo Comercial (Opcional)');
  }

  const nameLabelText = document.getElementById('wizard-name-label-text');
  if (nameLabelText) {
    nameLabelText.setAttribute('data-i18n', isPers ? 'wizard_name_label_personal' : 'config_company_name');
    nameLabelText.textContent = getTxt(isPers ? 'wizard_name_label_personal' : 'config_company_name', isPers ? 'Tu Nombre o Nombre de la Familia' : 'Razón Social / Nombre Comercial');
  }

  const nameInput = document.getElementById('wizard-emi-name');
  if (nameInput) {
    nameInput.placeholder = isPers 
      ? (currentWizardArchetype === 'jubilado' ? 'Ej: Juan, Papá, Mi Pensión' : 'Ej: Familia Pérez, Papá, Juan') 
      : 'Ej: Tech Soluciones / Estudio Creativo / Reformas Ruiz';
  }

  const titularBox = document.getElementById('wizard-box-titular');
  if (titularBox) {
    titularBox.style.display = isPers ? 'none' : 'block';
  }

  const nifLabelText = document.getElementById('wizard-nif-label-text');
  if (nifLabelText) {
    nifLabelText.setAttribute('data-i18n', isPers ? 'wizard_nif_label_personal' : 'config_nif_cif');
    nifLabelText.textContent = getTxt(isPers ? 'wizard_nif_label_personal' : 'config_nif_cif', isPers ? 'NIF / DNI (Opcional)' : 'NIF / CIF');
  }

  const nifStar = document.getElementById('wizard-nif-required-star');
  if (nifStar) {
    nifStar.style.display = isPers ? 'none' : 'inline';
  }

  const nifHelper = document.getElementById('wizard-nif-helper');
  if (nifHelper) {
    nifHelper.style.display = isPers ? 'block' : 'none';
  }

  const nifInput = document.getElementById('wizard-emi-nif');
  if (nifInput) {
    nifInput.placeholder = isPers ? 'Ej: 12345678Z (Opcional)' : 'Ej: 12345678Z o B12345678';
  }

  // Step 2 & Stepper adjustments
  const stepNode2 = document.getElementById('step-node-2');
  const stepLine1 = document.getElementById('step-line-1');
  const stepNode3 = document.getElementById('step-node-3');

  if (stepNode2) stepNode2.style.display = isPers ? 'none' : 'flex';
  if (stepLine1) stepLine1.style.display = isPers ? 'none' : 'block';

  if (stepNode3) {
    const circle = stepNode3.querySelector('.step-circle');
    const label = stepNode3.querySelector('.step-label');
    if (circle) circle.textContent = isPers ? '2' : '3';
    if (label) {
      label.setAttribute('data-i18n', isPers ? 'wizard_step3_label_personal' : 'wizard_step3_label');
      label.textContent = getTxt(isPers ? 'wizard_step3_label_personal' : 'wizard_step3_label', isPers ? 'Moneda & Saldo' : 'Cobro & Estilo');
    }
  }

  // Step 3 Pane
  const s3Title = document.getElementById('wizard-step3-title');
  if (s3Title) {
    s3Title.setAttribute('data-i18n', isPers ? 'wizard_step3_title_personal' : 'wizard_step3_title');
    s3Title.textContent = getTxt(isPers ? 'wizard_step3_title_personal' : 'wizard_step3_title', isPers ? 'Moneda y Saldo Inicial' : 'Cobro, Facturación y Personalización');
  }

  const s3Sub = document.getElementById('wizard-step3-sub');
  if (s3Sub) {
    s3Sub.setAttribute('data-i18n', isPers ? 'wizard_step3_sub_personal' : 'wizard_step3_sub');
    s3Sub.textContent = getTxt(isPers ? 'wizard_step3_sub_personal' : 'wizard_step3_sub', isPers ? 'Configura tu divisa, saldo disponible y estilo visual.' : 'Configura cómo cobrarás y dale tu toque personal a la aplicación.');
  }

  const currSaldoBox = document.getElementById('wizard-box-currency-saldo');
  if (currSaldoBox) {
    currSaldoBox.style.display = isPers ? 'flex' : 'none';
  }

  const serieAnticipoBox = document.getElementById('wizard-box-serie-anticipo');
  if (serieAnticipoBox) {
    serieAnticipoBox.style.display = isPers ? 'none' : 'grid';
  }

  const finishBtnText = document.getElementById('wizard-btn-finish-text');
  if (finishBtnText) {
    finishBtnText.setAttribute('data-i18n', isPers ? 'wizard_finish_personal' : 'wizard_finish');
    finishBtnText.textContent = getTxt(isPers ? 'wizard_finish_personal' : 'wizard_finish', isPers ? 'Comenzar a Gestionar mis Cuentas' : 'Crear Empresa y Empezar');
  }

  const entityTypeVal = document.getElementById('wizard-entity-type-val');
  if (entityTypeVal) {
    entityTypeVal.value = currentWizardArchetype;
  }
}

function openProfileWizard(isFirstRun = false, archetype = 'autonomo') {
  pushViewToHistory('profile-wizard');
  openProfileWizardDirect(isFirstRun, archetype);
}

function openProfileWizardDirect(isFirstRun = false, archetype = 'autonomo') {
  currentWizardArchetype = archetype || 'autonomo';
  currentWizardStep = 1;
  wizardTempLogo = '';
  
  // Limpiar inputs del Wizard
  const nameEl = document.getElementById('wizard-emi-name');
  const titEl = document.getElementById('wizard-emi-titular');
  const nifEl = document.getElementById('wizard-emi-nif');
  const emailEl = document.getElementById('wizard-emi-email');
  const telEl = document.getElementById('wizard-emi-tel');
  const dirEl = document.getElementById('wizard-emi-dir');
  
  if (nameEl) nameEl.value = '';
  if (titEl) titEl.value = '';
  if (nifEl) nifEl.value = '';
  if (emailEl) emailEl.value = '';
  if (telEl) telEl.value = '';
  if (dirEl) dirEl.value = '';
  
  wizardRemoveLogo();
  if (currentWizardArchetype === 'sociedad') {
    wizardSelectEntity('sociedad');
  } else {
    wizardSelectEntity('autonomo');
  }
  
  // Resetear checkboxes de actividad (Servicios activo por defecto)
  const chkServ = document.getElementById('wcheck-act-servicios');
  const chkVent = document.getElementById('wcheck-act-ventas');
  const chkIntra = document.getElementById('wcheck-act-intra');
  if (chkServ) chkServ.checked = true;
  if (chkVent) chkVent.checked = false;
  if (chkIntra) chkIntra.checked = false;
  
  const cardServ = document.getElementById('wcard-act-servicios');
  const cardVent = document.getElementById('wcard-act-ventas');
  const cardIntra = document.getElementById('wcard-act-intra');
  if (cardServ) cardServ.classList.add('selected');
  if (cardVent) cardVent.classList.remove('selected');
  if (cardIntra) cardIntra.classList.remove('selected');
  
  wizardClearIae();
  
  const bancoEl = document.getElementById('wizard-banco');
  const bancoTitEl = document.getElementById('wizard-banco-titular');
  const ibanEl = document.getElementById('wizard-iban');
  const serieEl = document.getElementById('wizard-serie');
  const antEl = document.getElementById('wizard-anticipo');
  const currEl = document.getElementById('wizard-currency');
  const saldoEl = document.getElementById('wizard-saldo-inicial');
  
  if (bancoEl) bancoEl.value = '';
  if (bancoTitEl) bancoTitEl.value = '';
  if (ibanEl) ibanEl.value = '';
  if (currEl) currEl.value = 'EUR';
  if (saldoEl) saldoEl.value = '';
  
  const curYear = new Date().getFullYear();
  if (serieEl) serieEl.value = curYear + '-';
  if (antEl) antEl.value = 0;
  
  wizardSelectTheme('copper');
  wizardApplyArchetypeUI();
  
  hideAllViews();
  setEntryScreenMode(true);
  const wizView = document.getElementById('view-profile-wizard');
  if (wizView) {
    wizView.classList.add('active');
    wizView.style.display = 'flex';
  }
  
  if (isPersonalArchetype()) {
    setHeaderSubtitle('wizard_badge_personal', 'Configurar Espacio Personal');
  } else {
    setHeaderSubtitle('header_create_company', 'Crear Nueva Empresa');
  }
  
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'none';
  
  wizardUpdateUI();
  if (typeof applyTranslations === 'function') applyTranslations();
  document.querySelectorAll('#lang-selector, #onboarding-lang-selector, .lang-selector').forEach(sel => {
    if (typeof currentLang !== 'undefined') sel.value = currentLang;
  });
}

function createNewProfileWizard() {
  openArchetypeSelectorModal();
}
window.createNewProfileWizard = createNewProfileWizard;

function wizardGoToStep(step) {
  if (step < 1 || step > 3) return;
  if (isPersonalArchetype() && step === 2) return;
  if (step > currentWizardStep) {
    if (!wizardValidateCurrentStep()) return;
  }
  currentWizardStep = step;
  wizardUpdateUI();
}

function wizardNextStep() {
  if (!wizardValidateCurrentStep()) return;
  if (isPersonalArchetype()) {
    if (currentWizardStep === 1) {
      currentWizardStep = 3;
      wizardUpdateUI();
    }
  } else {
    if (currentWizardStep < 3) {
      currentWizardStep++;
      wizardUpdateUI();
    }
  }
}

function wizardPrevStep() {
  if (isPersonalArchetype()) {
    if (currentWizardStep === 3) {
      currentWizardStep = 1;
      wizardUpdateUI();
    }
  } else {
    if (currentWizardStep > 1) {
      currentWizardStep--;
      wizardUpdateUI();
    }
  }
}

function wizardValidateCurrentStep() {
  if (currentWizardStep === 1) {
    const name = document.getElementById('wizard-emi-name') ? document.getElementById('wizard-emi-name').value.trim() : '';
    const titular = document.getElementById('wizard-emi-titular') ? document.getElementById('wizard-emi-titular').value.trim() : '';
    const nif = document.getElementById('wizard-emi-nif') ? document.getElementById('wizard-emi-nif').value.trim() : '';
    
    if (isPersonalArchetype()) {
      if (!name && !titular) {
        alert(typeof t === 'function' && t('alert_fill_personal_name') ? t('alert_fill_personal_name') : 'Por favor, introduce tu nombre o el de tu familia.');
        const nameInput = document.getElementById('wizard-emi-name');
        if (nameInput) nameInput.focus();
        return false;
      }
      return true;
    } else {
      if (!name && !titular) {
        alert(typeof t === 'function' && t('Por favor, introduce el nombre o razón social de tu empresa/actividad.') ? t('Por favor, introduce el nombre o razón social de tu empresa/actividad.') : 'Por favor, introduce el nombre o razón social de tu empresa/actividad.');
        const nameInput = document.getElementById('wizard-emi-name');
        if (nameInput) nameInput.focus();
        return false;
      }
      if (!nif) {
        alert(typeof t === 'function' && t('Por favor, introduce tu NIF / CIF o NIE para poder facturar.') ? t('Por favor, introduce tu NIF / CIF o NIE para poder facturar.') : 'Por favor, introduce tu NIF / CIF o NIE para poder facturar.');
        const nifInput = document.getElementById('wizard-emi-nif');
        if (nifInput) nifInput.focus();
        return false;
      }
    }
  }
  return true;
}

function wizardUpdateUI() {
  const isPers = isPersonalArchetype();
  for (let i = 1; i <= 3; i++) {
    const node = document.getElementById(`step-node-${i}`);
    const pane = document.getElementById(`wizard-step-${i}`);
    if (pane) {
      if (isPers && i === 2) {
        pane.style.display = 'none';
        pane.classList.remove('active');
      } else {
        pane.style.display = (i === currentWizardStep) ? 'block' : 'none';
        if (i === currentWizardStep) pane.classList.add('active');
        else pane.classList.remove('active');
      }
    }
    
    if (node) {
      node.classList.remove('active', 'completed');
      if (isPers && i === 2) {
        node.style.display = 'none';
      } else {
        node.style.display = 'flex';
        if (i === currentWizardStep) {
          node.classList.add('active');
        } else if (i < currentWizardStep) {
          node.classList.add('completed');
        }
      }
    }
    
    if (i < 3) {
      const line = document.getElementById(`step-line-${i}`);
      if (line) {
        if (isPers && i === 1) {
          line.style.display = 'none';
        } else {
          line.style.display = 'block';
          line.classList.toggle('completed', isPers ? (currentWizardStep === 3) : (i < currentWizardStep));
        }
      }
    }
  }
  
  const btnPrev = document.getElementById('wizard-btn-prev');
  const btnNext = document.getElementById('wizard-btn-next');
  const btnFinish = document.getElementById('wizard-btn-finish');
  
  if (btnPrev) btnPrev.style.display = (currentWizardStep > 1) ? 'flex' : 'none';
  if (btnNext) btnNext.style.display = (currentWizardStep < 3) ? 'flex' : 'none';
  if (btnFinish) btnFinish.style.display = (currentWizardStep === 3) ? 'flex' : 'none';
  
  const wiz = document.getElementById('view-profile-wizard');
  if (wiz) wiz.scrollTop = 0;
}

function wizardSelectEntity(type) {
  const inputVal = document.getElementById('wizard-entity-type-val');
  if (inputVal) inputVal.value = type;
  
  const btnAutonomo = document.getElementById('btn-entity-autonomo');
  const btnSociedad = document.getElementById('btn-entity-sociedad');
  const btnCb = document.getElementById('btn-entity-cb');
  if (btnAutonomo) btnAutonomo.classList.toggle('active', type === 'autonomo');
  if (btnSociedad) btnSociedad.classList.toggle('active', type === 'sociedad');
  if (btnCb) btnCb.classList.toggle('active', type === 'comunidad_bienes');
  const wizSocBox = document.getElementById('wizard-sociedad-box');
  if (wizSocBox) wizSocBox.style.display = type === 'sociedad' ? 'block' : 'none';
  const wizCbBox = document.getElementById('wizard-cb-box');
  if (wizCbBox) wizCbBox.style.display = type === 'comunidad_bienes' ? 'block' : 'none';
  const wizIrpfBox = document.getElementById('wizard-nota-estimacion-directa');
  if (wizIrpfBox) wizIrpfBox.style.display = type === 'autonomo' ? 'block' : 'none';
}

function wizardToggleAct(key) {
  const chk = document.getElementById(`wcheck-act-${key}`);
  const card = document.getElementById(`wcard-act-${key}`);
  if (chk && card) {
    chk.checked = !chk.checked;
    card.classList.toggle('selected', chk.checked);
  }
}

function wizardSearchIae(query) {
  const dropdown = document.getElementById('wizard-iae-dropdown');
  if (!dropdown) return;
  
  const q = (query || '').toLowerCase().trim();
  if (q.length < 2) {
    dropdown.style.display = 'none';
    dropdown.innerHTML = '';
    return;
  }
  
  const db = (typeof IAE_DATABASE !== 'undefined') ? IAE_DATABASE : [];
  const matches = db.filter(item => {
    return item.code.toLowerCase().includes(q) || 
           item.title.toLowerCase().includes(q) || 
           (item.desc && item.desc.toLowerCase().includes(q));
  }).slice(0, 8);
  
  if (matches.length === 0) {
    dropdown.innerHTML = `
      <div style="padding: 10px 14px; font-size: 12px; color: var(--text-dim);">
        No se encontró ningún epígrafe para "<strong>${escapeHtml(query)}</strong>". Puedes escribir tu código directamente.
      </div>
    `;
    dropdown.style.display = 'block';
    return;
  }
  
  dropdown.innerHTML = matches.map(m => `
    <div style="padding: 10px 14px; border-bottom: 1px solid var(--border-color); cursor: pointer; transition: background 0.15s;" 
         onmouseover="this.style.background='var(--bg-input)'" 
         onmouseout="this.style.background='transparent'"
         onclick="wizardSelectIae('${m.code}', '${escapeHtml(m.title)}')">
      <div style="font-size: 12.5px; font-weight: 700; color: var(--primary);">
        Epígrafe ${m.code} - ${escapeHtml(m.title)}
      </div>
      <div style="font-size: 11px; color: var(--text-dim); line-height: 1.3;">
        ${escapeHtml(m.desc || '')}
      </div>
    </div>
  `).join('');
  
  dropdown.style.display = 'block';
}

function wizardSelectIae(code, title) {
  const inputVal = document.getElementById('wizard-iae-val');
  if (inputVal) inputVal.value = code;
  
  const tag = document.getElementById('wizard-iae-selected-tag');
  const codeDisp = document.getElementById('wizard-iae-code-display');
  const titleDisp = document.getElementById('wizard-iae-title-display');
  const searchInput = document.getElementById('wizard-iae-search');
  const dropdown = document.getElementById('wizard-iae-dropdown');
  
  if (codeDisp) codeDisp.textContent = 'Epígrafe ' + code;
  if (titleDisp) titleDisp.textContent = title;
  if (tag) tag.style.display = 'flex';
  if (searchInput) searchInput.value = '';
  if (dropdown) {
    dropdown.style.display = 'none';
    dropdown.innerHTML = '';
  }
}

function wizardClearIae() {
  const inputVal = document.getElementById('wizard-iae-val');
  if (inputVal) inputVal.value = '';
  const tag = document.getElementById('wizard-iae-selected-tag');
  if (tag) tag.style.display = 'none';
  const searchInput = document.getElementById('wizard-iae-search');
  if (searchInput) searchInput.value = '';
}

function wizardHandleLogoUpload(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      wizardTempLogo = e.target.result;
      const img = document.getElementById('wizard-logo-img');
      const placeholder = document.getElementById('wizard-logo-placeholder');
      const removeBtn = document.getElementById('wizard-logo-remove-btn');
      if (img) {
        img.src = wizardTempLogo;
        img.style.display = 'block';
      }
      if (placeholder) placeholder.style.display = 'none';
      if (removeBtn) removeBtn.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
}

function wizardRemoveLogo() {
  wizardTempLogo = '';
  const img = document.getElementById('wizard-logo-img');
  const placeholder = document.getElementById('wizard-logo-placeholder');
  const removeBtn = document.getElementById('wizard-logo-remove-btn');
  const input = document.getElementById('wizard-logo-input');
  if (img) {
    img.src = '';
    img.style.display = 'none';
  }
  if (placeholder) placeholder.style.display = 'block';
  if (removeBtn) removeBtn.style.display = 'none';
  if (input) input.value = '';
}

function wizardSelectTheme(themeName) {
  const themeInput = document.getElementById('wizard-theme-val');
  if (themeInput) themeInput.value = themeName;
  
  document.querySelectorAll('.wizard-theme-option').forEach(el => {
    el.classList.toggle('active', el.id === `wtheme-${themeName}`);
  });
  applyThemePreset(themeName);
}

async function finishProfileWizard() {
  try {
    const isPers = isPersonalArchetype();
    const nameEl = document.getElementById('wizard-emi-name');
    const titEl = document.getElementById('wizard-emi-titular');
    const nifEl = document.getElementById('wizard-emi-nif');
    const emailEl = document.getElementById('wizard-emi-email');
    const telEl = document.getElementById('wizard-emi-tel');
    const dirEl = document.getElementById('wizard-emi-dir');
    
    const defaultName = isPers ? 'Mi Espacio Personal' : 'Mi Empresa';
    const name = (nameEl ? nameEl.value.trim() : '') || defaultName;
    const titular = titEl ? titEl.value.trim() : (isPers ? name : '');
    const nif = (nifEl ? nifEl.value.trim() : '') || (isPers ? '' : 'Pendiente');
    const email = emailEl ? emailEl.value.trim() : '';
    const tel = telEl ? telEl.value.trim() : '';
    const dir = dirEl ? dirEl.value.trim() : '';
    
    let entityType = currentWizardArchetype;
    if (!isPers) {
      const entityTypeInput = document.getElementById('wizard-entity-type-val');
      entityType = entityTypeInput ? entityTypeInput.value : 'autonomo';
    }
    
    const isServicios = isPers ? false : (document.getElementById('wcheck-act-servicios') ? document.getElementById('wcheck-act-servicios').checked : true);
    const isVentas = isPers ? false : (document.getElementById('wcheck-act-ventas') ? document.getElementById('wcheck-act-ventas').checked : false);
    const isIntra = isPers ? false : (document.getElementById('wcheck-act-intra') ? document.getElementById('wcheck-act-intra').checked : false);
    const isRecargoEq = isPers ? false : (document.getElementById('wiz-recargo-equivalencia') ? document.getElementById('wiz-recargo-equivalencia').checked : false);
    const iaeCode = isPers ? '' : (document.getElementById('wizard-iae-val') ? document.getElementById('wizard-iae-val').value.trim() : '');
    
    const bancoEl = document.getElementById('wizard-banco');
    const bancoTitEl = document.getElementById('wizard-banco-titular');
    const ibanEl = document.getElementById('wizard-iban');
    const antEl = document.getElementById('wizard-anticipo');
    const themeInput = document.getElementById('wizard-theme-val');
    
    const banco = bancoEl ? bancoEl.value.trim() : '';
    const bancoTitular = (bancoTitEl ? bancoTitEl.value.trim() : '') || titular || name;
    const iban = ibanEl ? ibanEl.value.trim() : '';
    const anticipo = (!isPers && antEl) ? (parseInt(antEl.value) || 0) : 0;
    const theme = themeInput ? (themeInput.value || 'copper') : 'copper';
    
    const currencyEl = document.getElementById('wizard-currency');
    const saldoEl = document.getElementById('wizard-saldo-inicial');
    const currency = (isPers && currencyEl) ? (currencyEl.value || 'EUR') : 'EUR';
    const saldoInicial = (isPers && saldoEl) ? (parseFloat(saldoEl.value) || 0) : 0;
    
    const activeId = 'prof_' + Date.now();
    localStorage.setItem('autogest_active_profile_id', activeId);
    
    const wizIrpfEl = document.getElementById('wizard-irpf-regime');
    const wizSocTaxEl = document.getElementById('wizard-sociedad-tax-mode');
    const wizIvaExemptEl = document.getElementById('wizard-iva-exempt');
    const wizSpecColEl = document.getElementById('wizard-special-collective');
    const wizCbPctEl = document.getElementById('wizard-cb-share-pct');

    const mappedCnae = (typeof mapIaeToCnae === 'function') ? mapIaeToCnae(iaeCode) : null;
    const prof = Object.assign({}, DEFAULT_PROFILE, {
      emisorName: name,
      emisorTitular: titular,
      emisorNif: nif,
      emisorDir: dir,
      emisorTel: tel,
      emisorEmail: email,
      companyLogo: wizardTempLogo,
      themePreset: theme,
      accentColor: '#367AA1',
      docFont: 'Inter',
      iaeCode: iaeCode,
      cnaeCode: mappedCnae ? mappedCnae.code : '',
      cnaeDesc: mappedCnae ? mappedCnae.desc : '',
      fechaInicioActividad: '',
      seguridadSocialNaf: '',
      seguridadSocialCcc: '',
      colegioProfesional: '',
      numeroColegiado: '',
      currency: currency,
      saldoInicial: saldoInicial,
      actividad: {
        categoriaVentas: isVentas,
        categoriaServicios: isServicios,
        opeIntracomunitarias: isIntra,
        opeExtracomunitarias: false
      },
      banco: banco,
      titular: bancoTitular,
      iban: iban,
      swift: '',
      ivaRateA: isPers ? 0 : 21,
      ivaRateB: isPers ? 0 : 10,
      anticipoRate: anticipo,
      entityType: entityType,
      irpfRegime: (!isPers && entityType === 'autonomo' && wizIrpfEl) ? (wizIrpfEl.value || 'directa') : 'directa',
      sociedadTaxMode: wizSocTaxEl ? (wizSocTaxEl.value || 'micro_19_21') : 'micro_19_21',
      specialCollective: (!isPers && wizSpecColEl) ? (wizSpecColEl.value || 'ninguno') : 'ninguno',
      cbSharePct: (entityType === 'comunidad_bienes' && wizCbPctEl) ? (Math.min(100, Math.max(1, parseFloat(wizCbPctEl.value) || 50))) : 50,
      ivaEnabled: !isPers && !(wizIvaExemptEl && wizIvaExemptEl.checked),
      recargoEquivalencia: !isPers && Boolean(isRecargoEq)
    });
    
    localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
    
    const profiles = getProfilesList();
    profiles.push({
      id: activeId,
      name: prof.emisorName,
      nif: prof.emisorNif,
      logo: prof.companyLogo,
      themePreset: prof.themePreset,
      entityType: prof.entityType,
      dbName: 'AutogestDB_' + activeId
    });
    localStorage.setItem('autogest_profiles', JSON.stringify(profiles));
    
    try {
      await initDB();
    } catch (dbErr) {
      console.error('Error al inicializar DB tras wizard:', dbErr);
    }
    
    applyCompanyLogo();
    applyThemePreset(prof.themePreset || 'copper');
    
    if (!isPers) {
      const serieEl = document.getElementById('wizard-serie');
      const initialSerie = serieEl ? serieEl.value.trim() : '';
      if (initialSerie) {
        localStorage.setItem('autogest_custom_serie_' + activeId, initialSerie);
      }
    }
    
    if (isPers) {
      alert(typeof t === 'function' && t('wizard_setup_personal_success') ? t('wizard_setup_personal_success') : '¡Espacio personal configurado con éxito! Bienvenido a AUTOGEST.');
    } else {
      alert(typeof t === 'function' && t('¡Empresa configurada con éxito! Bienvenido a AUTOGEST.') ? t('¡Empresa configurada con éxito! Bienvenido a AUTOGEST.') : '¡Empresa configurada con éxito! Bienvenido a AUTOGEST.');
    }
    
    history.replaceState({ view: 'menu' }, '');
    goToMenuDirect();
    
    if (profiles.length === 1 && localStorage.getItem('autogest_tutorial_done') !== 'true') {
      startTutorial();
    }
  } catch (err) {
    console.error('Error al finalizar Wizard de perfil:', err);
    alert('Error al guardar el perfil: ' + err.message);
  }
}

function handleHeaderBack() {
  history.back();
}

async function saveProfileFromUI() {
  try {
    const name = document.getElementById('cfg-emi-name').value.trim() || 'Mi Empresa';
    const nif = document.getElementById('cfg-emi-nif').value.trim() || 'Pendiente';

    let activeId = localStorage.getItem('autogest_active_profile_id');
    if (window.isNewProfileWizard || !activeId) {
      activeId = 'prof_' + Date.now();
      localStorage.setItem('autogest_active_profile_id', activeId);
    }
    
    const existingProf = getProfile();
    
    const syncProvVal = document.getElementById('cfg-sync-provider') 
      ? document.getElementById('cfg-sync-provider').value 
      : (existingProf.syncProvider || localStorage.getItem('autogest_sync_provider') || 'none');
    const cloudSyncVal = document.getElementById('cfg-cloud-auto-sync') 
      ? document.getElementById('cfg-cloud-auto-sync').checked 
      : (existingProf.cloudAutoSync !== undefined ? existingProf.cloudAutoSync : (localStorage.getItem('autogest_cloud_auto_sync') === 'true'));
    
    // Datos familiares y de vivienda (Zero-Knowledge)
    let famData = existingProf.familia || Object.assign({}, DEFAULT_PROFILE.familia);
    if (document.getElementById('cfg-fam-vivienda')) {
      const hijosArr = (typeof window.getHijosConfigList === 'function')
        ? window.getHijosConfigList()
        : (Array.isArray(famData.hijos) ? famData.hijos : []);
      const discVal = document.getElementById('cfg-fam-discapacidad') ? (parseInt(document.getElementById('cfg-fam-discapacidad').value, 10) || 0) : (famData.discapacidadContribuyente || 0);
      const anyoTitularVal = (document.getElementById('cfg-fam-anyo-titular') && document.getElementById('cfg-fam-anyo-titular').value) ? parseInt(document.getElementById('cfg-fam-anyo-titular').value, 10) : famData.anyoNacimientoTitular;
      const numHijosSel = document.getElementById('cfg-fam-num-hijos') ? (parseInt(document.getElementById('cfg-fam-num-hijos').value, 10) || hijosArr.length) : hijosArr.length;
      const estadoCivilVal = document.getElementById('cfg-fam-estado-civil') ? document.getElementById('cfg-fam-estado-civil').value : (famData.estadoCivil || 'soltero');
      const conyugeIngresosVal = document.getElementById('cfg-fam-conyuge-ingresos') ? (parseFloat(document.getElementById('cfg-fam-conyuge-ingresos').value) || 0) : (famData.conyugeIngresos || 0);
      const asc65Val = document.getElementById('cfg-fam-asc-65') ? (parseInt(document.getElementById('cfg-fam-asc-65').value, 10) || 0) : (famData.numAscendientes65 || 0);
      const asc75Val = document.getElementById('cfg-fam-asc-75') ? (parseInt(document.getElementById('cfg-fam-asc-75').value, 10) || 0) : (famData.numAscendientes75 || 0);

      famData = {
        numHijos: Math.max(numHijosSel, hijosArr.length),
        hijos: hijosArr,
        vivienda: document.getElementById('cfg-fam-vivienda').value || 'propiedad',
        discapacidadContribuyente: discVal,
        anyoNacimientoTitular: anyoTitularVal,
        estadoCivil: estadoCivilVal,
        conyugeIngresos: conyugeIngresosVal,
        numAscendientes65: asc65Val,
        numAscendientes75: asc75Val
      };
    }

    const prof = {
      emisorName: name,
      emisorTitular: document.getElementById('cfg-emi-titular') ? document.getElementById('cfg-emi-titular').value.trim() : (existingProf.emisorTitular || ''),
      emisorNif: nif,
      emisorDir: document.getElementById('cfg-emi-dir') ? document.getElementById('cfg-emi-dir').value.trim() : (existingProf.emisorDir || ''),
      emisorCP: document.getElementById('cfg-emi-cp') ? document.getElementById('cfg-emi-cp').value.trim() : (existingProf.emisorCP || ''),
      emisorDirOperativa: document.getElementById('cfg-emi-dir-operativa') ? document.getElementById('cfg-emi-dir-operativa').value.trim() : (existingProf.emisorDirOperativa || ''),
      jurisdictionMode: document.getElementById('cfg-jurisdiction-mode') ? document.getElementById('cfg-jurisdiction-mode').value : (existingProf.jurisdictionMode || 'auto'),
      taxRegime: document.getElementById('cfg-tax-regime') ? document.getElementById('cfg-tax-regime').value : (existingProf.taxRegime || 'comun'),
      emisorTel: document.getElementById('cfg-emi-tel') ? document.getElementById('cfg-emi-tel').value.trim() : (existingProf.emisorTel || ''),
      emisorEmail: document.getElementById('cfg-emi-email') ? document.getElementById('cfg-emi-email').value.trim() : (existingProf.emisorEmail || ''),
      companyLogo: (document.getElementById('logo-preview-img') && document.getElementById('logo-preview-img').src && document.getElementById('logo-preview-img').src.startsWith('data:image')) ? document.getElementById('logo-preview-img').src : (existingProf.companyLogo || ''),
      themePreset: document.getElementById('cfg-theme-preset') ? document.getElementById('cfg-theme-preset').value : (existingProf.themePreset || 'copper'),
      accentColor: document.getElementById('cfg-accent-color') ? document.getElementById('cfg-accent-color').value : (existingProf.accentColor || '#367AA1'),
      docFont: document.getElementById('cfg-doc-font') ? document.getElementById('cfg-doc-font').value : (existingProf.docFont || 'Inter'),
      iaeCode: document.getElementById('autogest-iae-input') ? document.getElementById('autogest-iae-input').value.trim() : (existingProf.iaeCode || ''),
      cnaeCode: document.getElementById('cfg-cnae-code') ? document.getElementById('cfg-cnae-code').value.trim() : (existingProf.cnaeCode || ''),
      cnaeDesc: document.getElementById('cfg-cnae-desc') ? document.getElementById('cfg-cnae-desc').value.trim() : (existingProf.cnaeDesc || ''),
      fechaInicioActividad: document.getElementById('cfg-fecha-inicio-actividad') ? document.getElementById('cfg-fecha-inicio-actividad').value.trim() : (existingProf.fechaInicioActividad || ''),
      seguridadSocialNaf: document.getElementById('cfg-ss-naf') ? document.getElementById('cfg-ss-naf').value.trim() : (existingProf.seguridadSocialNaf || ''),
      seguridadSocialCcc: document.getElementById('cfg-ss-ccc') ? document.getElementById('cfg-ss-ccc').value.trim() : (existingProf.seguridadSocialCcc || ''),
      colegioProfesional: document.getElementById('cfg-colegio-profesional') ? document.getElementById('cfg-colegio-profesional').value.trim() : (existingProf.colegioProfesional || ''),
      numeroColegiado: document.getElementById('cfg-numero-colegiado') ? document.getElementById('cfg-numero-colegiado').value.trim() : (existingProf.numeroColegiado || ''),
      actividad: {
        categoriaVentas: document.getElementById('cfg-act-ventas') ? document.getElementById('cfg-act-ventas').checked : (existingProf.actividad ? existingProf.actividad.categoriaVentas : true),
        categoriaServicios: document.getElementById('cfg-act-servicios') ? document.getElementById('cfg-act-servicios').checked : (existingProf.actividad ? existingProf.actividad.categoriaServicios : true),
        opeIntracomunitarias: document.getElementById('cfg-act-intra') ? document.getElementById('cfg-act-intra').checked : (existingProf.actividad ? existingProf.actividad.opeIntracomunitarias : false),
        opeExtracomunitarias: document.getElementById('cfg-act-extra') ? document.getElementById('cfg-act-extra').checked : (existingProf.actividad ? existingProf.actividad.opeExtracomunitarias : false)
      },
      discapacidad: (document.getElementById('cfg-act-discapacidad') ? document.getElementById('cfg-act-discapacidad').checked : false) || (famData.discapacidadContribuyente >= 33),
      criptoExtranjero: document.getElementById('cfg-act-cripto') ? document.getElementById('cfg-act-cripto').checked : Boolean(existingProf.criptoExtranjero),
      genero: document.getElementById('cfg-genero') ? document.getElementById('cfg-genero').value : (existingProf.genero || 'no_especificado'),
      familia: famData,
      banco: document.getElementById('cfg-banco') ? document.getElementById('cfg-banco').value.trim() : (existingProf.banco || ''),
      titular: document.getElementById('cfg-titular') ? document.getElementById('cfg-titular').value.trim() : (existingProf.titular || ''),
      iban: document.getElementById('cfg-iban') ? document.getElementById('cfg-iban').value.trim() : (existingProf.iban || ''),
      swift: document.getElementById('cfg-swift') ? document.getElementById('cfg-swift').value.trim() : (existingProf.swift || ''),
      bizumPhone: document.getElementById('cfg-bizum-phone') ? document.getElementById('cfg-bizum-phone').value.trim() : (existingProf.bizumPhone || ''),
      bizumEnabled: document.getElementById('cfg-bizum-enabled') ? document.getElementById('cfg-bizum-enabled').checked : Boolean(existingProf.bizumEnabled),
      rgpdText: document.getElementById('cfg-rgpd') ? document.getElementById('cfg-rgpd').value.trim() : (existingProf.rgpdText || ''),
      rgpdType: document.getElementById('cfg-rgpd-type') ? document.getElementById('cfg-rgpd-type').value : (existingProf.rgpdType || 'standard'),
      mercRegistro: document.getElementById('cfg-merc-registro') ? document.getElementById('cfg-merc-registro').value.trim() : (existingProf.mercRegistro || ''),
      mercTomo: document.getElementById('cfg-merc-tomo') ? document.getElementById('cfg-merc-tomo').value.trim() : (existingProf.mercTomo || ''),
      mercFolio: document.getElementById('cfg-merc-folio') ? document.getElementById('cfg-merc-folio').value.trim() : (existingProf.mercFolio || ''),
      mercSeccion: document.getElementById('cfg-merc-seccion') ? document.getElementById('cfg-merc-seccion').value.trim() : (existingProf.mercSeccion || ''),
      mercHoja: document.getElementById('cfg-merc-hoja') ? document.getElementById('cfg-merc-hoja').value.trim() : (existingProf.mercHoja || ''),
      mercInscripcion: document.getElementById('cfg-merc-inscripcion') ? document.getElementById('cfg-merc-inscripcion').value.trim() : (existingProf.mercInscripcion || ''),
      ivaRateA: document.getElementById('cfg-iva-a') ? (parseInt(document.getElementById('cfg-iva-a').value) || 21) : (existingProf.ivaRateA !== undefined ? existingProf.ivaRateA : 21),
      ivaRateB: document.getElementById('cfg-iva-b') ? (parseInt(document.getElementById('cfg-iva-b').value) || 10) : (existingProf.ivaRateB !== undefined ? existingProf.ivaRateB : 10),
      anticipoRate: document.getElementById('cfg-anticipo') ? (parseInt(document.getElementById('cfg-anticipo').value) || 0) : (existingProf.anticipoRate !== undefined ? existingProf.anticipoRate : 0),
      entityType: document.getElementById('cfg-entity-type') ? document.getElementById('cfg-entity-type').value : (existingProf.entityType || 'autonomo'),
      ivaEnabled: document.getElementById('cfg-iva-enabled') ? document.getElementById('cfg-iva-enabled').checked : (existingProf.ivaEnabled !== undefined ? existingProf.ivaEnabled : true),
      recargoEquivalencia: document.getElementById('cfg-recargo-equivalencia') ? document.getElementById('cfg-recargo-equivalencia').checked : Boolean(existingProf.recargoEquivalencia),
      retaTipo: document.getElementById('cfg-reta-tipo') ? document.getElementById('cfg-reta-tipo').value : (existingProf.retaTipo || 'general'),
      retaBase: document.getElementById('cfg-reta-base') ? (parseFloat(document.getElementById('cfg-reta-base').value) || 0) : (existingProf.retaBase !== undefined ? existingProf.retaBase : 0),
      retaCuota: document.getElementById('cfg-reta-cuota') ? (parseFloat(document.getElementById('cfg-reta-cuota').value) || 0) : (existingProf.retaCuota !== undefined ? existingProf.retaCuota : 0),
      syncProvider: syncProvVal,
      gdriveFolderId: existingProf.gdriveFolderId || '',
      teamMembers: Array.isArray(existingProf.teamMembers) ? existingProf.teamMembers : [],
      webdavUrl: document.getElementById('cfg-webdav-url') ? document.getElementById('cfg-webdav-url').value.trim() : (existingProf.webdavUrl || ''),
      webdavUser: document.getElementById('cfg-webdav-user') ? document.getElementById('cfg-webdav-user').value.trim() : (existingProf.webdavUser || ''),
      webdavPass: document.getElementById('cfg-webdav-pass') ? document.getElementById('cfg-webdav-pass').value : (existingProf.webdavPass || ''),
      cloudAutoSync: cloudSyncVal,
      prorrataIva: document.getElementById('cfg-prorrata-iva') ? (parseFloat(document.getElementById('cfg-prorrata-iva').value) || 100) : (existingProf.prorrataIva !== undefined ? existingProf.prorrataIva : 100),
      sociedadTaxMode: document.getElementById('cfg-sociedad-tax-mode') ? document.getElementById('cfg-sociedad-tax-mode').value : (existingProf.sociedadTaxMode || 'micro_19_21'),
      sociedadM202Modalidad: document.getElementById('cfg-sociedad-m202-mode') ? document.getElementById('cfg-sociedad-m202-mode').value : (existingProf.sociedadM202Modalidad || 'art40_2'),
      sociedadUltimaCuota200: document.getElementById('cfg-sociedad-cuota200-prev') ? (parseFloat(document.getElementById('cfg-sociedad-cuota200-prev').value) || 0) : (parseFloat(existingProf.sociedadUltimaCuota200) || 0),
      sociedadBinsPendientes: document.getElementById('cfg-sociedad-bins') ? (parseFloat(document.getElementById('cfg-sociedad-bins').value) || 0) : (parseFloat(existingProf.sociedadBinsPendientes) || 0),
      rendimientoNetoAnioAnterior: document.getElementById('cfg-rendimiento-anterior') ? (document.getElementById('cfg-rendimiento-anterior').value.trim() !== '' ? (parseFloat(document.getElementById('cfg-rendimiento-anterior').value) || 0) : null) : (existingProf.rendimientoNetoAnioAnterior !== undefined ? existingProf.rendimientoNetoAnioAnterior : null),
      irpfRegime: document.getElementById('cfg-irpf-regime') ? document.getElementById('cfg-irpf-regime').value : (existingProf.irpfRegime || 'directa'),
      modulosActivityKey: document.getElementById('cfg-modulos-activity') ? document.getElementById('cfg-modulos-activity').value : (existingProf.modulosActivityKey || 'hosteleria_cafe'),
      modulosRendimientoAnual: document.getElementById('cfg-modulos-rendimiento') ? (parseFloat(document.getElementById('cfg-modulos-rendimiento').value) || 0) : (parseFloat(existingProf.modulosRendimientoAnual) || 18500),
      modulosAsalariados: document.getElementById('cfg-modulos-asalariados') ? (parseInt(document.getElementById('cfg-modulos-asalariados').value, 10) || 0) : (parseInt(existingProf.modulosAsalariados, 10) || 0),
      ossEnabled: document.getElementById('cfg-oss-enabled') ? Boolean(document.getElementById('cfg-oss-enabled').checked) : Boolean(existingProf.ossEnabled),
      specialCollective: document.getElementById('cfg-special-collective') ? document.getElementById('cfg-special-collective').value : (existingProf.specialCollective || 'ninguno'),
      reagpTipo: document.getElementById('cfg-reagp-tipo') ? document.getElementById('cfg-reagp-tipo').value : (existingProf.reagpTipo || 'agricola_12'),
      marinoGrupo: document.getElementById('cfg-marino-grupo') ? document.getElementById('cfg-marino-grupo').value : (existingProf.marinoGrupo || '2a'),
      cbSharePct: document.getElementById('cfg-cb-share-pct') ? Math.min(100, Math.max(1, parseFloat(document.getElementById('cfg-cb-share-pct').value) || 50)) : (parseFloat(existingProf.cbSharePct) || 50),
      cbComuneros: Array.isArray(existingProf.cbComuneros) ? existingProf.cbComuneros : [],
      vehiculos: existingProf.vehiculos || [],
      inmuebles: existingProf.inmuebles || [],
      empleados: existingProf.empleados || [],
      tarifaHoraMinima: existingProf.tarifaHoraMinima !== undefined ? existingProf.tarifaHoraMinima : null,
      tarifaHoraSupervivencia: existingProf.tarifaHoraSupervivencia !== undefined ? existingProf.tarifaHoraSupervivencia : null,
      pricingConfig: existingProf.pricingConfig || null
    };
    
    // Auto backups
    if (document.getElementById('cfg-auto-backup')) {
      const isAutoBackup = document.getElementById('cfg-auto-backup').checked;
      localStorage.setItem('autogest_auto_backup_enabled', isAutoBackup ? 'true' : 'false');
      prof.autoBackupEnabled = isAutoBackup;
    }
    if (document.getElementById('cfg-backup-freq')) {
      localStorage.setItem('autogest_backup_frequency', document.getElementById('cfg-backup-freq').value);
    }
    if (document.getElementById('cfg-backup-retention')) {
      localStorage.setItem('autogest_backup_retention', document.getElementById('cfg-backup-retention').value);
    }
    if (document.getElementById('cfg-backup-size-limit')) {
      localStorage.setItem('autogest_backup_size_limit', document.getElementById('cfg-backup-size-limit').value);
    }
    
    saveProfile(prof, activeId);
    if (typeof syncRecargoEquivalenciaUI === 'function') syncRecargoEquivalenciaUI();
    
    if (typeof saveAiConfigFromUI === 'function') {
      try {
        await saveAiConfigFromUI();
      } catch (aiErr) {
        console.error('Error guardando configuracion del Copiloto IA:', aiErr);
      }
    }
    
    try {
      await initDB();
    } catch (dbErr) {
      console.error('Error al inicializar la base de datos IndexedDB:', dbErr);
      alert('Aviso: La base de datos local tardó en responder. Los datos se han guardado en el navegador, pero es posible que debas recargar la página si no se muestran en el historial.');
    }
    
    applyCompanyLogo();
    applyThemePreset(prof.themePreset || 'copper');
    
    try {
      await syncRecurringExpenses();
    } catch (syncErr) {
      console.error('Error al sincronizar gastos recurrentes:', syncErr);
    }
    
    alert('Empresa guardada correctamente.');

    const profiles = (typeof getProfilesList === 'function') ? getProfilesList() : [];
    const isFirstProfile = profiles.length === 1;
    const wasNewWizard = window.isNewProfileWizard;
    window.isNewProfileWizard = false;

    try {
      if (wasNewWizard) {
        history.replaceState({ view: 'menu' }, '');
        if (typeof goToMenuDirect === 'function') {
          goToMenuDirect();
        }
      } else {
        if (typeof switchV2Hub === 'function' && document.getElementById('view-hub-ajustes')) {
          try {
            history.back();
          } catch (_) {
            switchV2Hub('hub-inicio', null, false);
          }
        } else {
          history.back();
        }
      }
      if (isFirstProfile && localStorage.getItem('autogest_tutorial_done') !== 'true') {
        startTutorial();
      }
    } catch (routeErr) {
      console.error('Error al navegar al menú principal:', routeErr);
      hideAllViews();
      const vm = document.getElementById('view-menu') || document.getElementById('view-hub-inicio');
      if (vm) vm.classList.add('active');
    }
  } catch (err) {
    console.error('Error crítico en saveProfileFromUI:', err);
    alert('Ha ocurrido un error al guardar el perfil: ' + err.message + '\nPor favor, inténtalo de nuevo.');
  }
}

function getGeneratedCondPres(pct) {
  if (pct <= 0) return "Al confirmar este presupuesto, no se requiere ningún pago inicial de anticipo. El 100% del coste total estimado del proyecto se abonará una vez finalizado el proyecto y tras su completa satisfacción, conforme a los términos acordados. Cualquier modificación en el alcance que altere el presupuesto final será comunicada y ajustada con su aprobación. Mantenemos un compromiso de transparencia económica y estamos a su disposición para cualquier consulta.";
  return `Al confirmar este presupuesto, se requiere un pago inicial del ${pct}% del coste total estimado del proyecto. Este anticipo se destinará a la adquisición de los materiales necesarios y a la planificación inicial del trabajo. El ${100 - pct}% restante se abonará una vez finalizado el proyecto y tras su completa satisfacción, conforme a los términos acordados. Cualquier modificación en el alcance que altere el presupuesto final será comunicada y ajustada con su aprobación. Mantenemos un compromiso de transparencia económica y estamos a su disposición para cualquier consulta.`;
}
const DEF_COND_FACT = "Pago mediante transferencia bancaria en un plazo de 15 días desde la fecha de la factura. Gracias por su confianza.";

// --- Logotipo Corporativo (AUTOGEST Additions) ---
function previewAndLoadLogo(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const base64 = e.target.result;
      document.getElementById('logo-preview-img').src = base64;
      document.getElementById('logo-preview-container').style.display = 'flex';
    };
    reader.readAsDataURL(input.files[0]);
  }
}

function removeCompanyLogo() {
  document.getElementById('cfg-logo-input').value = '';
  document.getElementById('logo-preview-img').src = '';
  document.getElementById('logo-preview-container').style.display = 'none';
}

function applyCompanyLogo() {
  const prof = getProfile();
  const logoEl = document.getElementById('header-logo-img');
  const titleTextEl = document.getElementById('header-title-text');
  const docLogoEl = document.getElementById('doc-logo');
  
  if (prof.companyLogo) {
    if (logoEl) {
      logoEl.src = prof.companyLogo;
      logoEl.style.display = 'block';
    }
    if (docLogoEl) {
      docLogoEl.src = prof.companyLogo;
      docLogoEl.style.display = 'block';
    }
    updateFavicon(prof.companyLogo);
  } else {
    // Fallback: No logo in header (only text title), as AUTOGEST logo only appears in Splash Screen
    if (logoEl) {
      logoEl.src = '';
      logoEl.style.display = 'none';
    }
    if (docLogoEl) {
      docLogoEl.src = '';
      docLogoEl.style.display = 'none';
    }
    resetFavicon();
  }
  
  // Título dinámico
  if (prof.emisorName && titleTextEl) {
    titleTextEl.textContent = prof.emisorName.length > 15 ? prof.emisorName.substring(0, 12) + '...' : prof.emisorName;
  } else if (titleTextEl) {
    titleTextEl.textContent = 'AUTOGEST';
  }
}

function updateFavicon(base64Image) {
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.getElementsByTagName('head')[0].appendChild(link);
  }
  link.href = base64Image;
}

function resetFavicon() {
  let link = document.querySelector("link[rel~='icon']");
  if (link) link.href = 'AUTOGEST LOGO.png?v=3.0.4';
}

// --- Disclaimer / Legal Modal ---
function openDisclaimer() {
  const modal = document.getElementById('disclaimer-modal');
  if (modal) {
    modal.classList.add('active');
  }
}

function closeDisclaimer() {
  const modal = document.getElementById('disclaimer-modal');
  if (modal) {
    modal.classList.remove('active');
  }
}

function acceptLegalDisclaimer() {
  const record = {
    accepted: true,
    version: '2.0',
    timestamp: new Date().toISOString()
  };
  localStorage.setItem('autogest_legal_accepted_v2', JSON.stringify(record));
  closeDisclaimer();
}

// --- Theme Logic ---
function applyTheme(isDark) {
  const btnTheme = document.getElementById('btn-theme');
  const settingsLabel = document.getElementById('settings-dark-mode-label');
  if (isDark) {
    document.body.classList.add('dark-mode');
    document.body.classList.remove('light-mode');
    if (btnTheme) btnTheme.textContent = '';
    if (settingsLabel) settingsLabel.textContent = 'Modo Claro';
  } else {
    document.body.classList.add('light-mode');
    document.body.classList.remove('dark-mode');
    if (btnTheme) btnTheme.textContent = '';
    if (settingsLabel) settingsLabel.textContent = 'Modo Oscuro';
  }
}
function toggleDarkMode() {
  const isDark = !document.body.classList.contains('dark-mode');
  localStorage.setItem('autogest_dark_mode', isDark);
  applyTheme(isDark);
}

window.onload = async () => {
  const isDark = localStorage.getItem('autogest_dark_mode') === 'true';
  applyTheme(isDark);
  
  const profiles = getProfilesList();
  let activeId = localStorage.getItem('autogest_active_profile_id');
  if ((!activeId || !profiles.some(p => p.id === activeId)) && profiles.length > 0) {
    activeId = profiles[0].id;
    localStorage.setItem('autogest_active_profile_id', activeId);
  }
  
  if (profiles.length > 0) {
    if (activeId && profiles.some(p => p.id === activeId)) {
      try {
        if (activeId === DEMO_SANDBOX_PROFILE_ID && typeof checkAndRefreshDemoQuarterIfStale === 'function') {
          await checkAndRefreshDemoQuarterIfStale();
        }
        await initDB();
        await syncRecurringExpenses();
        applyCompanyLogo();
        const prof = getProfile();
        applyThemePreset(prof.themePreset || 'copper');
        updateDashboard();
        
        // Sincronizar campos del DOM de configuración al arrancar
        try {
          populateConfigFields();
        } catch(e) {}

        if (typeof maybeAutoPullFromCloud === 'function') {
          maybeAutoPullFromCloud({ reason: 'initApp', bypassCooldown: true }).catch(() => {});
        }
        
        // Inicializar y arrancar copias de seguridad automáticas si están habilitadas
        try {
          await initBackupsDB();
          startAutoBackupTimer();
        } catch (e) {
          console.error('Error al inicializar base de datos de backups en el arranque', e);
        }
      } catch (err) {
        console.error('Error durante la inicialización del perfil en el arranque:', err);
      }
    }
  }
  
  // Ocultar pantalla Splash con transición
  setTimeout(() => {
    const splash = document.getElementById('app-splash');
    if (splash) {
      splash.style.opacity = '0';
      setTimeout(() => {
        splash.style.display = 'none';
        const liveProfiles = getProfilesList();
        const liveActiveId = localStorage.getItem('autogest_active_profile_id');
        
        // Comprobar flujos de arranque
        if (liveProfiles.length === 0) {
          if (history.state === null) {
            history.replaceState({ view: 'onboarding' }, '');
          }
          // Si no hay perfiles creados, mostrar el panel de bienvenida y onboarding
          showOnboarding();
        } else {
          // Si ya tiene un perfil activo válido, entra directo al menú principal en lugar de forzar el selector
          if (liveActiveId && liveProfiles.some(p => p.id === liveActiveId)) {
            // Seed history stack: first profile-selection, then menu!
            history.replaceState({ view: 'profile-selection' }, '');
            history.pushState({ view: 'menu' }, '');
            goToMenuDirect();
          } else {
            if (history.state === null) {
              history.replaceState({ view: 'profile-selection' }, '');
            }
            goToProfileSelectionDirect();
          }
          
          // Si el usuario tiene perfiles creados pero nunca ha configurado los backups automáticos,
          // mostrar modal de consentimiento de seguridad
          const backupEnabled = localStorage.getItem('autogest_auto_backup_enabled');
          if (backupEnabled === null || backupEnabled === undefined) {
            const bModal = document.getElementById('modal-backup-permission');
            if (bModal) {
              bModal.style.display = 'flex';
              bModal.classList.add('active');
            }
          }
        }

        // Clickwrap Legal Obligatorio (Términos, RGPD y Descargo de Responsabilidad)
        try {
          const legalAccepted = localStorage.getItem('autogest_legal_accepted_v2');
          if (!legalAccepted) {
            setTimeout(() => {
              openDisclaimer();
            }, 500);
          }
        } catch (e) {}
      }, 500);
    }
  }, 1200);
};

window.goToConfiguracionDirect = typeof goToConfigDirect === 'function' ? goToConfigDirect : goToConfig;

// --- Textarea Auto-expand ---
function autoExpand(field) {
  field.style.height = 'inherit';
  const computed = window.getComputedStyle(field);
  const height = parseInt(computed.getPropertyValue('border-top-width'), 10)
               + parseInt(computed.getPropertyValue('padding-top'), 10)
               + field.scrollHeight
               + parseInt(computed.getPropertyValue('padding-bottom'), 10)
               + parseInt(computed.getPropertyValue('border-bottom-width'), 10);
  field.style.height = height + 'px';
}
document.addEventListener('input', function(e) {
  if (e.target.classList.contains('auto-expand')) autoExpand(e.target);
});

function setEntryScreenMode(isEntry) {
  document.body.classList.toggle('is-entry-screen', !!isEntry);
  document.body.classList.toggle('is-onboarding', !!isEntry);

  const shellEls = [
    document.querySelector('.app-header'),
    document.querySelector('.v2-header'),
    document.querySelector('.v2-bottom-nav'),
    document.getElementById('btn-ayudas')
  ];
  shellEls.forEach(el => {
    if (!el) return;
    if (isEntry) {
      el.style.display = 'none';
    } else if (el.style.display === 'none') {
      el.style.display = '';
    }
  });

  const helpHub = document.getElementById('floating-help-hub');
  if (helpHub) {
    if (isEntry) {
      helpHub.classList.remove('active');
      helpHub.style.display = 'none';
    } else if (helpHub.style.display === 'none') {
      helpHub.style.display = '';
    }
  }

  const helpFab = document.getElementById('floating-help-btn');
  if (isEntry) {
    if (helpFab) helpFab.style.display = 'none';
    const sbBanner = document.getElementById('sandbox-top-banner');
    if (sbBanner) sbBanner.style.display = 'none';
  } else {
    if (typeof applyFloatingHelpVisibility === 'function') {
      applyFloatingHelpVisibility();
    } else if (helpFab && helpFab.style.display === 'none') {
      helpFab.style.display = '';
    }
    if (typeof checkSandboxBanner === 'function') {
      checkSandboxBanner();
    }
  }
}
window.setEntryScreenMode = setEntryScreenMode;

function exitProfileWizard() {
  const wizView = document.getElementById('view-profile-wizard');
  if (wizView) {
    wizView.classList.remove('active', 'v2-open');
    wizView.style.display = 'none';
  }
  const profiles = (typeof getProfilesList === 'function') ? getProfilesList() : [];
  if (profiles.length > 0 && typeof goToProfileSelection === 'function') {
    goToProfileSelection();
  } else if (typeof showOnboarding === 'function') {
    showOnboarding();
  }
}
window.exitProfileWizard = exitProfileWizard;

function showOnboarding() {
  hideAllViews();
  setEntryScreenMode(true);
  const onb = document.getElementById('view-onboarding');
  if (onb) {
    onb.classList.add('active');
    onb.style.display = 'flex';
  }
}
window.showOnboarding = showOnboarding;

function hideAllViews() {
  if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === 'function') {
    try { document.activeElement.blur(); } catch (e) {}
  }
  setEntryScreenMode(false);

  document.querySelectorAll('.view-container').forEach(v => {
    v.classList.remove('active', 'v2-open');
    if (v.style.display && v.style.display !== 'none') {
      v.style.display = '';
    }
  });
  const sel = document.getElementById('view-profile-selection');
  if (sel) {
    sel.classList.remove('active', 'v2-open');
    sel.style.display = '';
  }
  const onb = document.getElementById('view-onboarding');
  if (onb) {
    onb.classList.remove('active', 'v2-open');
    onb.style.display = 'none';
  }
  const wiz = document.getElementById('view-profile-wizard');
  if (wiz) {
    wiz.classList.remove('active', 'v2-open');
    wiz.style.display = 'none';
  }
}

function goToMenu() {
  hideAllViews();
  const vm = document.getElementById('view-menu') || document.getElementById('view-hub-inicio');
  if (vm) vm.classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'none';
  const exitBtn = document.getElementById('btn-exit-profile');
  if (exitBtn) exitBtn.style.display = 'flex';
  const privBtn = document.getElementById('btn-privacy');
  if (privBtn) privBtn.style.display = 'flex';
  
  setHeaderSubtitle('header_panel_management', 'Panel de Gestión');
  checkSandboxBanner();
  updateDashboard();
  updateChecklistProgress();
}

async function goToHistorial() {
  pushViewToHistory('historial');
  hideAllViews();
  const vh = document.getElementById('view-historial') || document.getElementById('view-hub-ventas');
  if (vh) vh.classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  setHeaderSubtitle('header_history', 'Historial');
  const fHist = document.getElementById('filter-history');
  if (fHist) fHist.value = 'all';
  const sHist = document.getElementById('search-history');
  if (sHist) sHist.value = '';
  await renderHistorial();
}

async function goToCrm() {
  pushViewToHistory('crm');
  goToCrmDirect();
}

async function goToProductos() {
  pushViewToHistory('productos');
  hideAllViews();
  document.getElementById('view-productos').classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_productos', 'Catálogo de Productos');
  document.getElementById('search-productos').value = '';
  
  // Clean up any open forms just in case (though it will be rendered within the container)
  const prodForm = document.getElementById('producto-form-container');
  if (prodForm) prodForm.style.display = 'none';
  
  renderProductos();
}

async function generateMasterDataRecurrentGastos() {
  const prof = getProfile();
  if (!prof) return;
  const activeId = localStorage.getItem('autogest_active_profile_id');
  if (!activeId) return;
  
  const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
  const lastGenKey = 'autogest_master_gen_' + activeId + '_' + currentMonth;
  const lastGen = localStorage.getItem(lastGenKey);
  if (lastGen === 'true') return; // Already generated this month

  let newGastosCount = 0;
  
  // 1. Rents (Alquileres)
  const inms = prof.inmuebles || [];
  for (const i of inms) {
    if (i.isAlquiler && i.cuota > 0) {
      const day = String(i.diaPago || 1).padStart(2, '0');
      const g = {
        id: 'g_master_alq_' + Date.now() + Math.random().toString(36).substr(2, 5),
        fecha: currentMonth + '-' + day,
        proveedor: i.arrendador || 'Arrendador',
        concepto: 'Alquiler ' + (i.nombre || 'Local'),
        base: i.cuota,
        ivaRate: 21,
        ivaAmt: Math.round(i.cuota * 0.21 * 100)/100,
        total: Math.round(i.cuota * 1.21 * 100)/100,
        irpfRate: 19,
        irpfAmt: Math.round(i.cuota * 0.19 * 100)/100,
        categoria: 'arrendamientos',
        afectacionInmueble: i.tipo === 'local' ? 100 : (i.pctAfectacion || 100),
        isVirtualParent: false,
        pagado: true,
        bolsillo: 'empresa'
      };
      await saveGastoToDB(g);
      newGastosCount++;
    }
  }

  // 2. Payrolls (Nóminas)
  const emps = prof.empleados || [];
  for (const e of emps) {
    if (e.bruto > 0 && e.pagas > 0) {
      const isExtra = e.pagas === 14 && (currentMonth.endsWith('-06') || currentMonth.endsWith('-12'));
      const divisor = e.pagas; 
      const mensualBruto = e.bruto / divisor;
      const ssEmpresa = mensualBruto * 0.30; // aprox 30% SS empresa
      
      const day = String(e.diaPago || 1).padStart(2, '0');
      
      const loops = isExtra ? 2 : 1;
      
      for (let i = 0; i < loops; i++) {
        const isPagaExtraIter = isExtra && i === 1;
        
        const gNom = {
          id: 'g_master_nom_' + Date.now() + Math.random().toString(36).substr(2, 5),
          fecha: currentMonth + '-' + day,
          proveedor: e.nombre,
          concepto: 'Nómina ' + currentMonth + (isPagaExtraIter ? ' (Paga Extra)' : ''),
          base: mensualBruto,
          ivaRate: 0,
          ivaAmt: 0,
          total: mensualBruto,
          irpfRate: e.irpfPct || 0,
          irpfAmt: Math.round(mensualBruto * (e.irpfPct || 0) / 100 * 100)/100,
          categoria: 'sueldos_salarios',
          afectacionInmueble: 100,
          isVirtualParent: false,
          status: 'pendiente',
          bolsillo: 'empresa'
        };
        await saveGastoToDB(gNom);
        newGastosCount++;

        // La paga extra genera Seguros Sociales? Normalmente sí, pero el prorrateo ya suele estar pagado en las mensuales. 
        // Para simplificar: AUTOGEST generará el SS solo en la nómina normal, no en la iteración de paga extra.
        if (ssEmpresa > 0 && !isPagaExtraIter) {
          const gSS = {
            id: 'g_master_ss_' + Date.now() + Math.random().toString(36).substr(2, 5),
            fecha: currentMonth + '-' + day,
            proveedor: 'Seguridad Social',
            concepto: 'SS Empresa: ' + e.nombre,
            base: ssEmpresa,
            ivaRate: 0,
            ivaAmt: 0,
            total: ssEmpresa,
            irpfRate: 0,
            irpfAmt: 0,
            categoria: 'seguridad_social',
            afectacionInmueble: 100,
            isVirtualParent: false,
            status: 'pendiente',
            bolsillo: 'empresa'
          };
          await saveGastoToDB(gSS);
          newGastosCount++;
        }
      }
    }
  }

  if (newGastosCount > 0) {
    localStorage.setItem(lastGenKey, 'true');
    if (typeof renderGastosList === 'function') renderGastosList();
  }
}

// Populate Asset Selectors in Gasto Form
function populateGastoAssetSelectors() {
  const prof = getProfile();
  if (!prof) return;
  
  const sVeh = document.getElementById('g-asset-vehiculo');
  if (sVeh) {
    sVeh.innerHTML = '<option value="">-- Sin Vehículo Seleccionado (Presunción Turismo 50% IVA / 0% IRPF) --</option>';
    (prof.vehiculos || []).forEach(v => {
      const val = encodeURIComponent(JSON.stringify(v));
      const is100 = v.afectacion === '100' || v.afectacion === 100 || v.tipo === 'comercial' || v.tipo === 'industrial' || v.tipo === 'agente_comercial' || v.usoExclusivo;
      const tipoText = is100 
        ? 'Comercial/Furgoneta (100% IVA y 100% IRPF)' 
        : 'Turismo General (50% IVA / 0% IRPF)';
      const text = `${v.matricula}${v.modelo ? ' (' + v.modelo + ')' : ''} - ${tipoText}`;
      sVeh.innerHTML += `<option value="${val}">${text}</option>`;
    });
  }
  
  const sInm = document.getElementById('g-asset-inmueble');
  if (sInm) {
    sInm.innerHTML = '<option value="">-- Sin Inmueble Seleccionado --</option>';
    (prof.inmuebles || []).forEach(i => {
      const val = encodeURIComponent(JSON.stringify(i));
      const pct = i.pct !== undefined ? i.pct : (i.pctAfectacion || 100);
      const isLocal = i.tipo === 'local' || pct >= 100;
      const irpfVivienda = (pct * 0.30).toFixed(1);
      const text = i.nombre + ` - ` + (isLocal ? '100% Local (IVA 100% / IRPF 100%)' : `${pct}% Vivienda (IVA 0% / IRPF ${irpfVivienda}%)`);
      sInm.innerHTML += `<option value="${val}">${text}</option>`;
    });
  }
}



function toggleRgpdCustomText() {
  const typeEl = document.getElementById('cfg-rgpd-type');
  const container = document.getElementById('rgpd-custom-container');
  if (typeEl && container) {
    container.style.display = typeEl.value === 'custom' ? 'block' : 'none';
  }
}

function switchConfigTab(tabName) {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const entSelect = document.getElementById('cfg-entity-type');
  const isConfigVisible = (document.getElementById('view-configuracion') && document.getElementById('view-configuracion').classList.contains('active')) ||
                          (document.getElementById('view-hub-ajustes') && document.getElementById('view-hub-ajustes').classList.contains('active'));
  const activeEntType = (entSelect && isConfigVisible && entSelect.value) ? entSelect.value : (prof.entityType || 'autonomo');

  const isDomestic = (activeEntType === 'personal' || activeEntType === 'jubilado');
  const isSociedad = (activeEntType === 'sociedad');
  const isCb = (activeEntType === 'comunidad_bienes');
  const isAutonomoPure = (activeEntType === 'autonomo');

  // Si es sociedad o CB y se intenta conmutar a familia, redirigir a empresa
  if ((isSociedad || isCb) && tabName === 'familia') {
    tabName = 'empresa';
  }

  const subpanePerfil = document.getElementById('v2-subpane-ajustes-perfil');
  const subpaneWikia = document.getElementById('v2-subpane-ajustes-wikia');
  if (tabName === 'wikia') {
    if (subpanePerfil) subpanePerfil.style.display = 'none';
    if (subpaneWikia) subpaneWikia.style.display = 'block';
    const wikiaView = document.getElementById('view-wikia');
    if (wikiaView) wikiaView.classList.add('active');
    if (typeof window !== 'undefined' && window.activeV2SubTabs) {
      window.activeV2SubTabs['hub-ajustes'] = 'ajustes-wikia';
    }
    document.querySelectorAll('.config-tab').forEach(btn => btn.classList.remove('active'));
    const wikiaBtn = document.getElementById('cfg-tab-wikia');
    if (wikiaBtn) wikiaBtn.classList.add('active');
    if (typeof renderWikiaList === 'function') renderWikiaList();
    else if (typeof renderWikiaArticles === 'function') renderWikiaArticles();
    return;
  } else {
    if (subpanePerfil) subpanePerfil.style.display = 'block';
    if (subpaneWikia) subpaneWikia.style.display = 'none';
    if (typeof window !== 'undefined' && window.activeV2SubTabs) {
      window.activeV2SubTabs['hub-ajustes'] = 'ajustes-perfil';
    }
  }

  const mercDetails = document.getElementById('cfg-mercantil-details');
  if (mercDetails && tabName === 'empresa') {
    if (!mercDetails.dataset.toggleBound) {
      mercDetails.dataset.toggleBound = '1';
      mercDetails.addEventListener('toggle', () => { mercDetails.dataset.userToggled = '1'; });
    }
    if (!mercDetails.dataset.userToggled) {
      mercDetails.open = isSociedad;
    }
  }

  document.querySelectorAll('.cfg-group').forEach(el => {
    el.style.display = 'none';
  });
  
  document.querySelectorAll('.cfg-group-' + tabName).forEach(el => {
    if (el.id === 'btn-change-profile-container') {
      if (!window.isNewProfileWizard) {
        el.style.display = 'block';
      }
    } else if (isDomestic && el.classList.contains('cfg-business-only')) {
      el.style.display = 'none';
    } else if (!isSociedad && el.classList.contains('cfg-sociedad-only')) {
      el.style.display = 'none';
    } else if (!isCb && el.classList.contains('cfg-cb-only')) {
      el.style.display = 'none';
    } else {
      el.style.display = 'block';
    }
  });

  // Ensure inner sub-blocks obey business vs domestic, sociedad and CB rules
  if (isDomestic) {
    document.querySelectorAll('.cfg-business-only').forEach(el => el.style.display = 'none');
  } else {
    document.querySelectorAll('.cfg-sociedad-only').forEach(el => {
      el.style.display = isSociedad ? '' : 'none';
    });
  }

  // Visibilidad del tab familia para personas jurídicas / CB vs físicas
  const tabFam = document.getElementById('cfg-tab-familia');
  if (tabFam) {
    tabFam.style.display = (isSociedad || isCb) ? 'none' : '';
  }
  document.querySelectorAll('.cfg-cb-only').forEach(el => {
    el.style.display = isCb ? 'block' : 'none';
  });
  const irpfRegBox = document.getElementById('cfg-irpf-regime-box');
  if (irpfRegBox) {
    irpfRegBox.style.display = isAutonomoPure ? 'block' : 'none';
  }
  if (typeof onConfigIrpfRegimeChange === 'function') onConfigIrpfRegimeChange();
  if (typeof onConfigSpecialCollectiveChange === 'function') onConfigSpecialCollectiveChange();

  // Si la entidad es sociedad o CB, asegurar que config-card-familia siempre esté oculto
  const famCard = document.getElementById('cfg-familia-card') || document.getElementById('config-card-familia');
  if (famCard && (isSociedad || isCb)) {
    famCard.style.display = 'none';
  }
  
  document.querySelectorAll('.config-tab').forEach(btn => {
    btn.classList.remove('active');
  });
  const activeTabBtn = document.getElementById('cfg-tab-' + tabName);
  if (activeTabBtn) {
    activeTabBtn.classList.add('active');
    try {
      activeTabBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    } catch (e) {}
  }

  // Smooth scroll back to top of configuration view if user switched tab while scrolled down
  if (window.scrollY > 120) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (tabName === 'seguridad' && typeof renderSifIntegrityPanel === 'function') {
    renderSifIntegrityPanel();
  }
}

function goToConfig(section) {
  pushViewToHistory('configuracion');
  hideAllViews();
  document.getElementById('view-configuracion').classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_profile_config', 'Configuración de Perfil');
  
  window.isNewProfileWizard = false;
  populateConfigFields(section);
  switchConfigTab(section || 'empresa');
  if (typeof applyFloatingHelpVisibility === 'function') applyFloatingHelpVisibility();
}

function populateConfigFields(section) {
  const prof = getProfile();
  const isDomestic = (prof.entityType === 'personal' || prof.entityType === 'jubilado');
  const isSociedad = (prof.entityType === 'sociedad');
  const isCb = (prof.entityType === 'comunidad_bienes');
  const isAutonomoPure = (!isDomestic && !isSociedad && !isCb);

  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = (val !== undefined && val !== null) ? val : ''; };
  const setChecked = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };

  // Control de visibilidad de bloques exclusivos empresariales
  if (isDomestic) {
    document.querySelectorAll('.cfg-business-only').forEach(el => el.style.display = 'none');
  } else {
    document.querySelectorAll('.cfg-business-only').forEach(el => {
      if (!el.classList.contains('cfg-sociedad-only') && !el.classList.contains('cfg-cb-only')) {
        el.style.display = '';
      }
    });
    document.querySelectorAll('.cfg-sociedad-only').forEach(el => {
      el.style.display = isSociedad ? '' : 'none';
    });
    document.querySelectorAll('.cfg-cb-only').forEach(el => {
      el.style.display = isCb ? 'block' : 'none';
    });
  }
  const irpfRegBox = document.getElementById('cfg-irpf-regime-box');
  if (irpfRegBox) {
    irpfRegBox.style.display = isAutonomoPure ? 'block' : 'none';
  }
  const famCard = document.getElementById('cfg-familia-card') || document.getElementById('config-card-familia');
  if (famCard) {
    if (isSociedad || isCb) {
      famCard.style.display = 'none';
    } else {
      const famTab = document.getElementById('cfg-tab-familia');
      if (!famTab || famTab.classList.contains('active')) {
        famCard.style.display = 'block';
      } else {
        famCard.style.display = 'none';
      }
    }
  }

  // Actualizar etiquetas de emisor / titular
  const emiNameInput = document.getElementById('cfg-emi-name');
  if (emiNameInput && emiNameInput.parentElement) {
    const lbl = emiNameInput.parentElement.querySelector('label');
    if (lbl) {
      lbl.removeAttribute('data-i18n');
      lbl.textContent = isDomestic ? 'Nombre o Alias del Titular / Familia' : 'Razón Social / Nombre Comercial';
    }
  }

  const emiNifInput = document.getElementById('cfg-emi-nif');
  if (emiNifInput && emiNifInput.parentElement) {
    const lbl = emiNifInput.parentElement.querySelector('label');
    if (lbl) {
      lbl.removeAttribute('data-i18n');
      lbl.textContent = isDomestic ? 'DNI / NIF (Para Renta y gestiones)' : 'NIF / CIF';
    }
  }

  const emiCard = emiNameInput ? emiNameInput.closest('.card') : null;
  if (emiCard) {
    const titleSpan = emiCard.querySelector('h2.card-title span');
    if (titleSpan) {
      titleSpan.removeAttribute('data-i18n');
      titleSpan.textContent = isDomestic ? 'Datos del Titular (Personales)' : 'Datos del Emisor (Fiscales)';
    }
  }

  setVal('cfg-emi-name', prof.emisorName || '');
  setVal('cfg-emi-titular', prof.emisorTitular || '');
  setVal('cfg-emi-nif', prof.emisorNif || '');
  setVal('cfg-emi-dir', prof.emisorDir || '');
  setVal('cfg-emi-cp', prof.emisorCP || (typeof JurisdictionEngine !== 'undefined' ? JurisdictionEngine.extractPostalCode(prof.emisorDir || '') : ''));
  setVal('cfg-emi-dir-operativa', prof.emisorDirOperativa || '');
  setVal('cfg-jurisdiction-mode', prof.jurisdictionMode || 'auto');
  setVal('cfg-tax-regime', prof.taxRegime || 'comun');
  if (typeof updateJurisdictionUI === 'function') updateJurisdictionUI();

  setVal('cfg-emi-tel', prof.emisorTel || '');
  setVal('cfg-emi-email', prof.emisorEmail || '');
  setVal('cfg-doc-font', prof.docFont || 'Inter');
  setVal('cfg-rgpd-type', prof.rgpdType || 'standard');
  setVal('cfg-merc-registro', prof.mercRegistro || '');
  setVal('cfg-merc-tomo', prof.mercTomo || '');
  setVal('cfg-merc-folio', prof.mercFolio || '');
  setVal('cfg-merc-seccion', prof.mercSeccion || '');
  setVal('cfg-merc-hoja', prof.mercHoja || '');
  setVal('cfg-merc-inscripcion', prof.mercInscripcion || '');
  
  if (typeof toggleRgpdCustomText === 'function') toggleRgpdCustomText();
  
  const defaultRgpd = 'PROTECCIÓN DE DATOS (RGPD 2016/679 y LOPDGDD 3/2018): Responsable: El emisor identificado en el encabezado. Finalidad: Gestión administrativa, contable, fiscal y de facturación de la relación comercial/profesional. Legitimación: Ejecución de un contrato o prestación de servicios (art. 6.1.b RGPD) y cumplimiento de obligaciones legales tributarias y mercantiles (art. 6.1.c RGPD y Ley 58/2003 General Tributaria). Conservación: Durante la vigencia de la relación y, posteriormente, bloqueados durante los plazos legales de prescripción tributaria (4 años, art. 66 LGT) y mercantil (6 años, art. 30 Código de Comercio). Destinatarios: Administración Tributaria (AEAT), entidades bancarias para la gestión del cobro y asesores fiscales/contables legitimados como encargados del tratamiento. No se realizarán transferencias internacionales salvo obligación legal. Derechos: Puede ejercer sus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad dirigiéndose por escrito al domicilio fiscal o correo electrónico del emisor, así como presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).';
  setVal('cfg-rgpd', prof.rgpdText !== undefined ? prof.rgpdText : defaultRgpd);

  const logoImg = document.getElementById('logo-preview-img');
  const logoCont = document.getElementById('logo-preview-container');
  if (logoImg && logoCont) {
    if (prof.companyLogo) {
      logoImg.src = prof.companyLogo;
      logoCont.style.display = 'flex';
    } else {
      logoImg.src = '';
      logoCont.style.display = 'none';
    }
  }
  
  const act = prof.actividad || DEFAULT_PROFILE.actividad;
  setVal('autogest-iae-input', prof.iaeCode || '');
  if (typeof renderIaeTags === 'function') renderIaeTags();
  setVal('cfg-cnae-code', prof.cnaeCode || '');
  setVal('cfg-cnae-desc', prof.cnaeDesc || '');
  setVal('cfg-fecha-inicio-actividad', prof.fechaInicioActividad || '');
  setVal('cfg-ss-naf', prof.seguridadSocialNaf || '');
  setVal('cfg-ss-ccc', prof.seguridadSocialCcc || '');
  setVal('cfg-colegio-profesional', prof.colegioProfesional || '');
  setVal('cfg-numero-colegiado', prof.numeroColegiado || '');
  setChecked('cfg-act-ventas', !!act.categoriaVentas);
  setChecked('cfg-act-servicios', !!act.categoriaServicios);
  setChecked('cfg-act-intra', !!act.opeIntracomunitarias);
  setChecked('cfg-act-extra', !!act.opeExtracomunitarias);
  setChecked('cfg-act-discapacidad', !!prof.discapacidad);
  setChecked('cfg-act-cripto', !!prof.criptoExtranjero);

  if (typeof updateFiscalCardVisual === 'function') {
    updateFiscalCardVisual('card-act-ventas', 'cfg-act-ventas');
    updateFiscalCardVisual('card-act-servicios', 'cfg-act-servicios');
    updateFiscalCardVisual('card-act-intra', 'cfg-act-intra');
    updateFiscalCardVisual('card-act-extra', 'cfg-act-extra');
    if (document.getElementById('cfg-act-discapacidad')) {
      updateFiscalCardVisual('card-act-discapacidad', 'cfg-act-discapacidad');
    }
    if (document.getElementById('cfg-act-cripto')) {
      updateFiscalCardVisual('card-act-cripto', 'cfg-act-cripto');
    }
  }

  setVal('cfg-banco', prof.banco || '');
  setVal('cfg-titular', prof.titular || '');
  setVal('cfg-iban', prof.iban || '');
  setVal('cfg-swift', prof.swift || '');
  setVal('cfg-bizum-phone', prof.bizumPhone || '');
  setChecked('cfg-bizum-enabled', Boolean(prof.bizumEnabled));
  setVal('cfg-iva-a', prof.ivaRateA !== undefined ? prof.ivaRateA : 21);
  setVal('cfg-iva-b', prof.ivaRateB !== undefined ? prof.ivaRateB : 10);
  setVal('cfg-anticipo', prof.anticipoRate !== undefined ? prof.anticipoRate : 0);
  setVal('cfg-theme-preset', prof.themePreset || 'copper');
  setVal('cfg-accent-color', prof.accentColor || '#367AA1');
  const curEntType = prof.entityType || 'autonomo';
  setVal('cfg-entity-type', curEntType);
  if (typeof onEntityTypeChanged === 'function') onEntityTypeChanged();
  else if (typeof updateEntityTypeBadgeUI === 'function') updateEntityTypeBadgeUI(curEntType);
  setChecked('cfg-iva-enabled', prof.ivaEnabled !== undefined ? prof.ivaEnabled : true);
  setChecked('cfg-recargo-equivalencia', Boolean(prof.recargoEquivalencia));
  if (typeof syncRecargoEquivalenciaUI === 'function') syncRecargoEquivalenciaUI();
  setVal('cfg-reta-tipo', prof.retaTipo || 'fisica');
  setVal('cfg-reta-base', prof.retaBase !== undefined ? prof.retaBase : 950.98);
  setVal('cfg-reta-cuota', prof.retaCuota !== undefined ? prof.retaCuota : 298.61);

  const isAutoBackupEnabled = localStorage.getItem('autogest_auto_backup_enabled') === 'true';
  const autoBackupInput = document.getElementById('cfg-auto-backup');
  const autoBackupCard = document.getElementById('card-auto-backup');
  if (autoBackupInput && autoBackupCard) {
    autoBackupInput.checked = isAutoBackupEnabled;
    if (isAutoBackupEnabled) {
      autoBackupCard.classList.add('active');
    } else {
      autoBackupCard.classList.remove('active');
    }
  }
  
  const freqVal = localStorage.getItem('autogest_backup_frequency') || '5';
  const retentionVal = localStorage.getItem('autogest_backup_retention') || '48';
  const sizeLimitVal = localStorage.getItem('autogest_backup_size_limit') || '50';
  
  setVal('cfg-backup-freq', freqVal);
  setVal('cfg-backup-retention', retentionVal);
  setVal('cfg-backup-size-limit', sizeLimitVal);
  setVal('cfg-prorrata-iva', prof.prorrataIva !== undefined ? prof.prorrataIva : 100);
  setVal('cfg-sociedad-tax-mode', prof.sociedadTaxMode || 'micro_19_21');
  setVal('cfg-sociedad-m202-mode', prof.sociedadM202Modalidad || 'art40_2');
  setVal('cfg-sociedad-cuota200-prev', prof.sociedadUltimaCuota200 !== undefined ? prof.sociedadUltimaCuota200 : 0);
  setVal('cfg-sociedad-bins', prof.sociedadBinsPendientes !== undefined ? prof.sociedadBinsPendientes : 0);
  setVal('cfg-rendimiento-anterior', (prof.rendimientoNetoAnioAnterior !== undefined && prof.rendimientoNetoAnioAnterior !== null) ? prof.rendimientoNetoAnioAnterior : '');
  setVal('cfg-irpf-regime', prof.irpfRegime || 'directa');
  setVal('cfg-modulos-activity', prof.modulosActivityKey || 'hosteleria_cafe');
  setVal('cfg-modulos-rendimiento', prof.modulosRendimientoAnual !== undefined ? prof.modulosRendimientoAnual : 18500);
  setVal('cfg-modulos-asalariados', prof.modulosAsalariados !== undefined ? prof.modulosAsalariados : 0);
  setChecked('cfg-oss-enabled', Boolean(prof.ossEnabled));
  setVal('cfg-special-collective', prof.specialCollective || 'ninguno');
  setVal('cfg-reagp-tipo', prof.reagpTipo || 'agricola_12');
  setVal('cfg-marino-grupo', prof.marinoGrupo || '2a');
  setVal('cfg-cb-share-pct', prof.cbSharePct !== undefined ? prof.cbSharePct : 50);
  if (typeof onConfigIrpfRegimeChange === 'function') onConfigIrpfRegimeChange();
  if (typeof onConfigSpecialCollectiveChange === 'function') onConfigSpecialCollectiveChange();
  
  // Sincronización en la Nube / Google Drive
  const syncProviderVal = prof.syncProvider || localStorage.getItem('autogest_sync_provider') || 'none';
  const syncProvEl = document.getElementById('cfg-sync-provider');
  if (syncProvEl) {
    syncProvEl.value = syncProviderVal;
    if (typeof toggleSyncProviderUI === 'function') {
      toggleSyncProviderUI();
    }
  }
  if (typeof updateGoogleDriveFolderUI === 'function') {
    updateGoogleDriveFolderUI();
  }
  if (typeof renderTeamMembersConfigUI === 'function') {
    renderTeamMembersConfigUI();
  }

  const cloudAutoSyncEl = document.getElementById('cfg-cloud-auto-sync');
  if (cloudAutoSyncEl) {
    cloudAutoSyncEl.checked = prof.cloudAutoSync !== undefined 
      ? !!prof.cloudAutoSync 
      : (localStorage.getItem('autogest_cloud_auto_sync') === 'true');
  }

  setVal('cfg-webdav-url', prof.webdavUrl || '');
  setVal('cfg-webdav-user', prof.webdavUser || '');
  setVal('cfg-webdav-pass', prof.webdavPass || '');

  if (typeof renderMasterVehiculos === 'function') renderMasterVehiculos();
  if (typeof renderMasterInmuebles === 'function') renderMasterInmuebles();
  if (typeof renderMasterEmpleados === 'function') renderMasterEmpleados();
  
  if (typeof renderBackupsList === 'function') renderBackupsList();

  if (typeof renderProfileRetaSuggestion === 'function') {
    renderProfileRetaSuggestion();
  }

  // Población de datos familiares y de vivienda
  if (document.getElementById('cfg-fam-vivienda')) {
    const fam = prof.familia || DEFAULT_PROFILE.familia;
    setVal('cfg-fam-vivienda', fam.vivienda || 'propiedad');
    setVal('cfg-fam-discapacidad', (fam.discapacidadContribuyente !== undefined) ? fam.discapacidadContribuyente : (prof.discapacidad ? 33 : 0));
    setVal('cfg-fam-anyo-titular', fam.anyoNacimientoTitular || '');
    if (typeof onFamiliaTitularAnyoChanged === 'function') onFamiliaTitularAnyoChanged();
    setVal('cfg-genero', prof.genero || 'no_especificado');
    setVal('cfg-fam-estado-civil', fam.estadoCivil || 'soltero');
    if (typeof onEstadoCivilChanged === 'function') onEstadoCivilChanged();
    setVal('cfg-fam-conyuge-ingresos', fam.conyugeIngresos !== undefined ? fam.conyugeIngresos : 0);
    setVal('cfg-fam-asc-65', fam.numAscendientes65 || 0);
    setVal('cfg-fam-asc-75', fam.numAscendientes75 || 0);
    const numH = (fam.numHijos !== undefined && fam.numHijos !== null) ? fam.numHijos : (Array.isArray(fam.hijos) ? fam.hijos.length : 0);
    setVal('cfg-fam-num-hijos', numH >= 6 ? '6' : String(numH));
    if (typeof renderHijosConfigList === 'function') {
      renderHijosConfigList(fam.hijos || []);
    }
    if (typeof updateFamiliaNumerosaCheckbox === 'function') updateFamiliaNumerosaCheckbox();
  }

  if (typeof populateAiConfigFields === 'function') {
    populateAiConfigFields();
  }

  if (section === 'reta') {
    setTimeout(() => {
      const retaGroup = document.getElementById('config-reta-group');
      if (retaGroup) {
        retaGroup.scrollIntoView({ behavior: 'smooth', block: 'center' });
        retaGroup.classList.remove('reta-glow-highlight');
        void retaGroup.offsetWidth;
        retaGroup.classList.add('reta-glow-highlight');
      }
    }, 200);
  }
}

// --- GESTIÓN DE PERFIL FAMILIAR Y VIVIENDA (ZERO-KNOWLEDGE) ---
let currentConfigHijosList = [];

function toggleFamiliaCard() {
  const body = document.getElementById('fam-card-body');
  const icon = document.getElementById('fam-card-toggle-icon');
  if (!body) return;
  const isHidden = body.style.display === 'none';
  body.style.display = isHidden ? 'block' : 'none';
  if (icon) {
    icon.textContent = isHidden ? '▼' : '►';
  }
}

function onEstadoCivilChanged() {
  const sel = document.getElementById('cfg-fam-estado-civil');
  const wrap = document.getElementById('cfg-fam-conyuge-ingresos-wrap');
  if (!sel || !wrap) return;
  wrap.style.display = (sel.value === 'casado') ? 'block' : 'none';
}

function onFamiliaTitularAnyoChanged() {
  const input = document.getElementById('cfg-fam-anyo-titular');
  const badge = document.getElementById('cfg-fam-edad-badge');
  if (!input || !badge) return;
  const anyo = parseInt(input.value, 10);
  const currentYear = new Date().getFullYear();
  if (anyo && anyo >= 1900 && anyo <= currentYear) {
    const age = currentYear - anyo;
    if (age >= 75) {
      badge.textContent = `👴 ${age} años (Senior +75)`;
    } else if (age >= 65) {
      badge.textContent = `👴 ${age} años (Senior +65)`;
    } else {
      badge.textContent = `(${age} años)`;
    }
  } else {
    badge.textContent = '';
  }
}

function updateFamiliaNumerosaCheckbox() {
  const num = currentConfigHijosList.length;
  const hasDisabledChild = currentConfigHijosList.some(h => !!h.discapacidad);
  const discTitular = parseInt(document.getElementById('cfg-fam-discapacidad')?.value, 10) || 0;
  const isNumerosa = (num >= 3) || (num >= 2 && (hasDisabledChild || discTitular >= 33));
  const chk = document.getElementById('cfg-fam-numerosa');
  if (chk) chk.checked = isNumerosa;
}

function onFamiliaFieldChanged() {
  updateFamiliaNumerosaCheckbox();
}

function onNumHijosSelectorChanged() {
  const sel = document.getElementById('cfg-fam-num-hijos');
  if (!sel) return;
  const targetCount = parseInt(sel.value, 10) || 0;
  const currentYear = new Date().getFullYear();
  
  while (currentConfigHijosList.length < targetCount) {
    currentConfigHijosList.push({ anyoNacimiento: currentYear, discapacidad: false, guarderiaGastos: 0, tipoCustodia: 'total' });
  }
  if (currentConfigHijosList.length > targetCount) {
    currentConfigHijosList.splice(targetCount);
  }
  renderHijosConfigList(currentConfigHijosList);
}

function renderHijosConfigList(hijos) {
  currentConfigHijosList = Array.isArray(hijos) ? JSON.parse(JSON.stringify(hijos)) : [];
  const container = document.getElementById('cfg-fam-hijos-list');
  const wrap = document.getElementById('cfg-fam-hijos-wrap');
  const sel = document.getElementById('cfg-fam-num-hijos');
  
  if (sel) {
    const count = currentConfigHijosList.length;
    sel.value = count >= 6 ? '6' : String(count);
  }
  
  if (wrap) {
    wrap.style.display = currentConfigHijosList.length > 0 ? 'block' : 'none';
  }
  
  if (!container) return;
  container.innerHTML = '';
  
  const currentYear = new Date().getFullYear();

  currentConfigHijosList.forEach((hijo, idx) => {
    const birthYear = parseInt(hijo.anyoNacimiento, 10) || currentYear;
    const age = currentYear - birthYear;
    const isMenor3 = (age < 3);
    const custodia = hijo.tipoCustodia || 'total';
    const guarderia = hijo.guarderiaGastos !== undefined ? hijo.guarderiaGastos : 0;

    const row = document.createElement('div');
    row.style.cssText = 'display:flex; flex-direction:column; gap:8px; background:var(--bg-input); border:1px solid var(--border-color); border-radius:8px; padding:10px 12px; margin-bottom:8px;';
    row.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:12px; font-weight:700; color:var(--primary);">Hijo ${idx + 1}</span>
          <label style="font-size:11px; color:var(--text-dim); margin:0;">Año nacimiento:</label>
          <input type="number" min="1990" max="2035" value="${hijo.anyoNacimiento || ''}" placeholder="Ej: 2023" style="width:80px; padding:4px 6px; border:1px solid var(--border-color); border-radius:4px; background:var(--bg-card); color:var(--text-main); font-size:12px;" onchange="updateHijoField(${idx}, 'anyoNacimiento', this.value)" />
          <span style="font-size:11px; color:var(--text-dim); font-weight:600;">(${age >= 0 ? age : 0} años)</span>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <label style="font-size:11px; color:var(--text-dim); margin:0;">Custodia:</label>
          <select id="g-hijo-custodia-${idx}" class="g-hijo-custodia" onchange="updateHijoField(${idx}, 'tipoCustodia', this.value)" style="padding:4px 8px; border:1px solid var(--border-color); border-radius:4px; background:var(--bg-card); color:var(--text-main); font-size:11.5px; outline:none;">
            <option value="total" ${custodia === 'total' ? 'selected' : ''}>Total (100%)</option>
            <option value="compartida" ${custodia === 'compartida' ? 'selected' : ''}>Compartida (50%)</option>
          </select>
          <label style="display:flex; align-items:center; gap:4px; font-size:11px; margin:0; cursor:pointer;">
            <input type="checkbox" ${hijo.discapacidad ? 'checked' : ''} onchange="updateHijoField(${idx}, 'discapacidad', this.checked)" style="accent-color:var(--primary); cursor:pointer;" /> Disc. (≥33%)
          </label>
          <button type="button" onclick="removeHijoFromFamilia(${idx})" style="background:none; border:none; color:var(--danger); cursor:pointer; padding:2px 6px; font-weight:bold;" title="Eliminar">✕</button>
        </div>
      </div>
      <div id="g-hijo-guarderia-wrap-${idx}" class="g-hijo-guarderia-wrap" style="display:${isMenor3 ? 'flex' : 'none'}; align-items:center; gap:8px; border-top:1px dashed var(--border-color); padding-top:6px; margin-top:2px;">
        <label style="font-size:11px; color:var(--text-dim); margin:0;">Gastos Guardería/Custodia (€/año):</label>
        <input type="number" min="0" max="15000" step="50" id="g-hijo-guarderia-${idx}" class="g-hijo-guarderia" value="${guarderia}" placeholder="0" style="width:90px; padding:4px 6px; border:1px solid var(--border-color); border-radius:4px; background:var(--bg-card); color:var(--text-main); font-size:12px;" onchange="updateHijoField(${idx}, 'guarderiaGastos', this.value)" />
        <a class="help-trigger" onclick="event.stopPropagation(); alert('Conforme a la STS 8/1/2024, aplicable a cualquier guardería o centro de educación infantil con licencia municipal, con o sin autorización educativa de la Consejería.');" title="STS 8/1/2024">?</a>
        <span style="font-size:10px; color:var(--text-dim);">(Deducción hasta 1.000 €/año según STS 8/1/2024)</span>
      </div>
    `;
    container.appendChild(row);
  });
  
  updateFamiliaNumerosaCheckbox();
}

function addHijoToFamilia() {
  const currentYear = new Date().getFullYear();
  currentConfigHijosList.push({ anyoNacimiento: currentYear, discapacidad: false, guarderiaGastos: 0, tipoCustodia: 'total' });
  renderHijosConfigList(currentConfigHijosList);
}

function removeHijoFromFamilia(index) {
  currentConfigHijosList.splice(index, 1);
  renderHijosConfigList(currentConfigHijosList);
}

function updateHijoField(index, field, value) {
  if (currentConfigHijosList[index]) {
    if (field === 'anyoNacimiento') {
      currentConfigHijosList[index][field] = parseInt(value, 10) || null;
      renderHijosConfigList(currentConfigHijosList);
      return;
    } else if (field === 'guarderiaGastos') {
      currentConfigHijosList[index][field] = parseFloat(value) || 0;
    } else if (field === 'tipoCustodia') {
      currentConfigHijosList[index][field] = value === 'compartida' ? 'compartida' : 'total';
    } else if (field === 'discapacidad') {
      currentConfigHijosList[index][field] = !!value;
    }
    updateFamiliaNumerosaCheckbox();
  }
}

function getHijosConfigList() {
  return currentConfigHijosList;
}

window.toggleFamiliaCard = toggleFamiliaCard;
window.onFamiliaTitularAnyoChanged = onFamiliaTitularAnyoChanged;
window.updateFamiliaNumerosaCheckbox = updateFamiliaNumerosaCheckbox;
window.onFamiliaFieldChanged = onFamiliaFieldChanged;
window.onNumHijosSelectorChanged = onNumHijosSelectorChanged;
window.renderHijosConfigList = renderHijosConfigList;
window.addHijoToFamilia = addHijoToFamilia;
window.removeHijoFromFamilia = removeHijoFromFamilia;
window.updateHijoField = updateHijoField;
window.getHijosConfigList = getHijosConfigList;
window.onEstadoCivilChanged = onEstadoCivilChanged;
window.loadProfileToUI = populateConfigFields;

// --- JURISDICTION & TERRITORY EVENT HANDLERS ---
function onFiscalAddressChanged() {
  const dirEl = document.getElementById('cfg-emi-dir');
  const cpEl = document.getElementById('cfg-emi-cp');
  if (dirEl && cpEl && typeof JurisdictionEngine !== 'undefined') {
    const extracted = JurisdictionEngine.extractPostalCode(dirEl.value);
    if (extracted && (!cpEl.value || cpEl.value.length !== 5)) {
      cpEl.value = extracted;
    }
  }
  updateJurisdictionUI();
}

function onPostalCodeChanged() {
  updateJurisdictionUI();
}

function onJurisdictionModeChanged() {
  updateJurisdictionUI();
}

function onTaxRegimeSelected() {
  updateJurisdictionUI(true);
}

function updateJurisdictionUI(notifyForal = false) {
  if (typeof JurisdictionEngine === 'undefined') return;
  const modeEl = document.getElementById('cfg-jurisdiction-mode');
  const regimeEl = document.getElementById('cfg-tax-regime');
  const cpEl = document.getElementById('cfg-emi-cp');
  const dirEl = document.getElementById('cfg-emi-dir');
  const alertEl = document.getElementById('cfg-jurisdiction-alert');
  if (!modeEl || !regimeEl || !alertEl) return;

  const mode = modeEl.value;
  const cp = cpEl ? cpEl.value.trim() : '';
  const dir = dirEl ? dirEl.value.trim() : '';

  if (mode === 'auto') {
    regimeEl.disabled = true;
    regimeEl.style.opacity = '0.65';
    regimeEl.style.cursor = 'not-allowed';
    const detected = JurisdictionEngine.detectJurisdictionFromPostalCode(cp || dir);
    if (detected.detected && detected.jurisdiction) {
      regimeEl.value = detected.jurisdiction.id;
    } else {
      regimeEl.value = 'comun';
    }
  } else {
    regimeEl.disabled = false;
    regimeEl.style.opacity = '1';
    regimeEl.style.cursor = 'default';
  }

  const tempProf = {
    emisorDir: dir,
    emisorCP: cp,
    jurisdictionMode: mode,
    taxRegime: regimeEl.value
  };

  const notice = JurisdictionEngine.getJurisdictionComplianceNotice(tempProf);
  if (notice) {
    alertEl.style.display = 'block';
    if (notice.type === 'warning') {
      alertEl.style.background = 'var(--warning-bg, rgba(255, 152, 0, 0.12))';
      alertEl.style.border = '1px solid var(--warning, #ff9800)';
      alertEl.style.color = 'var(--warning-text, #ffb74d)';
    } else if (notice.type === 'info') {
      alertEl.style.background = 'rgba(41, 121, 255, 0.12)';
      alertEl.style.border = '1px solid var(--info)';
      alertEl.style.color = 'var(--text-main)';
    } else {
      alertEl.style.background = 'rgba(0, 230, 118, 0.08)';
      alertEl.style.border = '1px solid var(--success)';
      alertEl.style.color = 'var(--text-main)';
    }
    alertEl.innerHTML = `
      <div style="font-weight:700; margin-bottom:4px; display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
        <span>${notice.title}</span>
        <span style="font-size:9.5px; padding:2px 6px; border-radius:4px; background:rgba(128,128,128,0.14); font-weight:700;">${notice.badge}</span>
      </div>
      <p style="margin:2px 0 4px 0;">${notice.message}</p>
      <p style="margin:0; font-size:10px; opacity:0.9; line-height:1.35;">${notice.legalDetail}</p>
    `;
    if (notifyForal && notice.isForal && typeof showToast === 'function') {
      showToast('⚠️ Territorio Foral: los modelos AEAT de AUTOGEST son orientativos (no sustituyen a TicketBAI/Batuz ni Hacienda Foral de Navarra).', 'warning');
    }
  } else {
    alertEl.style.display = 'none';
  }
}

async function getSuggestedAlbaranNumber() {
  const docs = (await getAllFromDB()) || [];
  const albaranes = docs.filter(doc => doc.type === 'albaran').sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  if (albaranes.length > 0 && albaranes[0].num) {
    return incrementStringNumber(albaranes[0].num);
  }
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  return `ALB-${ym}-001`;
}

async function setDocMode(mode) {
  if (!['presupuesto', 'albaran', 'factura'].includes(mode)) mode = 'presupuesto';
  currentDocMode = mode;
  if (typeof window !== 'undefined') window.currentDocMode = mode;

  const btnPresPill = document.getElementById('btn-tipo-doc-presupuesto');
  const btnAlbPill = document.getElementById('btn-tipo-doc-albaran');
  const btnFactPill = document.getElementById('btn-tipo-doc-factura');
  if (btnPresPill) btnPresPill.classList.toggle('active', mode === 'presupuesto');
  if (btnAlbPill) btnAlbPill.classList.toggle('active', mode === 'albaran');
  if (btnFactPill) btnFactPill.classList.toggle('active', mode === 'factura');

  const btnPres = document.getElementById('btn-pres');
  const btnAlb = document.getElementById('btn-alb');
  const btnFact = document.getElementById('btn-fact');
  if (btnPres) btnPres.style.display = mode === 'presupuesto' ? 'flex' : 'none';
  if (btnAlb) btnAlb.style.display = mode === 'albaran' ? 'flex' : 'none';
  if (btnFact) btnFact.style.display = mode === 'factura' ? 'flex' : 'none';

  // Toggle field containers in Tab 1 (Numeración y fecha)
  const wrapPres = document.getElementById('wrap-fields-pres');
  const wrapAlb = document.getElementById('wrap-fields-alb');
  const wrapFact = document.getElementById('wrap-fields-fact');
  if (wrapPres) wrapPres.style.display = mode === 'presupuesto' ? 'grid' : 'none';
  if (wrapAlb) wrapAlb.style.display = mode === 'albaran' ? 'grid' : 'none';
  if (wrapFact) wrapFact.style.display = mode === 'factura' ? 'block' : 'none';

  // Fallback for flat structure
  const fieldsAlb = document.getElementById('fields-albaran');
  if (fieldsAlb && !wrapAlb) fieldsAlb.style.display = mode === 'albaran' ? 'grid' : 'none';

  // Factura Rectificativa controls
  const rowTipoFact = document.getElementById('row-tipo-factura');
  const boxRect = document.getElementById('box-rectificativa-fields');
  if (rowTipoFact) rowTipoFact.style.display = mode === 'factura' ? 'block' : 'none';
  if (boxRect && mode !== 'factura') boxRect.style.display = 'none';

  // Tab 3 Conditions toggling
  const fieldCondPres = document.getElementById('field-cond-pres');
  const fieldCondFact = document.getElementById('field-cond-fact');
  const fieldCondAlb = document.getElementById('field-cond-alb');
  if (fieldCondPres) fieldCondPres.style.display = mode === 'presupuesto' ? 'block' : 'none';
  if (fieldCondFact) fieldCondFact.style.display = mode === 'factura' ? 'block' : 'none';
  if (fieldCondAlb) fieldCondAlb.style.display = mode === 'albaran' ? 'block' : 'none';

  // Anticipo block (not applicable to delivery notes)
  const fieldAnticipo = document.getElementById('field-anticipo-block');
  if (fieldAnticipo) fieldAnticipo.style.display = mode === 'albaran' ? 'none' : 'block';

  // Signature card on Tab 4
  const sigCard = document.getElementById('albaran-signature-card');
  if (sigCard) sigCard.style.display = mode === 'albaran' ? 'block' : 'none';

  if (mode === 'presupuesto') {
    setHeaderSubtitle('header_editing_budget', 'Editando Presup.');
  } else if (mode === 'albaran') {
    setHeaderSubtitle('header_editing_albaran', 'Editando Albarán');
    const numAlbEl = document.getElementById('f-num-alb');
    const fechaAlbEl = document.getElementById('f-fecha-alb');
    const condAlbEl = document.getElementById('f-cond-alb');
    if (numAlbEl && !numAlbEl.value.trim()) {
      numAlbEl.value = await getSuggestedAlbaranNumber();
    }
    if (fechaAlbEl && !fechaAlbEl.value.trim()) {
      fechaAlbEl.value = getTodayDateStr();
    }
    if (condAlbEl && !condAlbEl.value.trim()) {
      condAlbEl.value = 'Mercancía / servicio entregado a conformidad del cliente. Pendiente de facturación.';
    }
  } else {
    setHeaderSubtitle('header_editing_invoice', 'Editando Factura');
    const numFactEl = document.getElementById('f-num-fact');
    const fechaFactEl = document.getElementById('f-fecha-fact');
    if (numFactEl && !numFactEl.value.trim()) {
      numFactEl.value = await getSuggestedOrdinaryInvoiceNumber();
    }
    if (fechaFactEl && !fechaFactEl.value.trim()) {
      fechaFactEl.value = getTodayDateStr();
    }
  }

  if (typeof updateTotals === 'function') updateTotals();
}

window.setDocMode = setDocMode;
window.getSuggestedAlbaranNumber = getSuggestedAlbaranNumber;

async function goToEditor(mode, existingId = null) {
  if (mode === 'factura' && existingId) {
    alert('Las facturas emitidas son inalterables según el Real Decreto 1007/2023. Si necesitas realizar un cambio, debes emitir una factura rectificativa.');
    return;
  }
  pushViewToHistory('editor');
  hideAllViews();
  document.getElementById('view-editor').classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  const banner = document.getElementById('banner-rectificativa-editing');
  if (banner && (mode !== 'factura' || !existingId)) banner.style.display = 'none';

  await setDocMode(mode);

  if (existingId) {
    const doc = await getFromDB(existingId);
    if(doc) populateForm(doc);
  } else {
    currentDocId = null;
    currentStatus = 'pendiente';
    window.pendingAlbaranIdsToInvoice = null;
    window.pendingPresupuestoIdToInvoice = null;
    window.pendingPresupuestoNumToInvoice = null;
    window.pendingPresupuestoPagadoACuenta = 0;
    window.pendingPresupuestoAnticiposTesoreria = null;
    await clearForm(mode);
    
    // --- Recuperar Borrador (Auto-save) ---
    try {
      const draftStr = localStorage.getItem('autogest_draft');
      if (draftStr) {
        const draft = JSON.parse(draftStr);
        if (draft.type === mode && confirm('Tienes un borrador sin guardar recuperado automáticamente. ¿Quieres continuar editándolo?')) {
           populateForm(draft);
           currentDocId = null; 
           let draftNum = draft.num;
           if (mode === 'factura' && !draft.isRectificativa && String(draftNum || '').toUpperCase().startsWith('R-F-')) {
             draftNum = String(draftNum).substring(2);
           }
           const targetInputId = mode === 'presupuesto' ? 'f-num-pres' : (mode === 'albaran' ? 'f-num-alb' : 'f-num-fact');
           const targetInput = document.getElementById(targetInputId);
           if (targetInput) targetInput.value = draftNum;
        } else {
           localStorage.removeItem('autogest_draft');
        }
      }
    } catch(e){}
  }
  
  switchTab('tab-datos', document.querySelector('.bottom-nav .nav-item'));
  setTimeout(() => document.querySelectorAll('.auto-expand').forEach(el => autoExpand(el)), 100);
}

function parseDashOpYearMonth(item, maxYear) {
  if (!item || typeof item !== 'object') return null;
  let y = NaN;
  let m = NaN;
  if (typeof item.fecha === 'string' && item.fecha.trim()) {
    const f = item.fecha.trim();
    const iso = f.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) {
      y = parseInt(iso[1], 10);
      m = parseInt(iso[2], 10) - 1;
    } else {
      const es = f.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (es) {
        y = parseInt(es[3], 10);
        m = parseInt(es[2], 10) - 1;
      }
    }
  }
  if ((isNaN(y) || isNaN(m)) && typeof item.timestamp === 'number' && item.timestamp > 0) {
    const dt = new Date(item.timestamp);
    if (!isNaN(dt.getTime())) {
      y = dt.getFullYear();
      m = dt.getMonth();
    }
  }
  if (!Number.isInteger(y) || !Number.isInteger(m) || y < 1990 || y > maxYear || m < 0 || m > 11) {
    return null;
  }
  return { y, m };
}

function computeDashPeriodOptions(docs = [], gastos = [], nowDate = new Date()) {
  const d = nowDate instanceof Date && !isNaN(nowDate.getTime()) ? nowDate : new Date();
  const currentMonth = d.getMonth();
  const currentYear = d.getFullYear();
  const currentQuarter = Math.floor(currentMonth / 3);
  const curTotalMonths = currentYear * 12 + currentMonth;

  let earliestTotalMonths = curTotalMonths;
  let earliestYear = currentYear;
  let earliestMonth = currentMonth;

  const inspectList = (arr, ignoreOmitted) => {
    if (!Array.isArray(arr)) return;
    for (let i = 0; i < arr.length; i++) {
      const item = arr[i];
      if (!item || (ignoreOmitted && item.isOmitted)) continue;
      const ym = parseDashOpYearMonth(item, currentYear);
      if (!ym) continue;
      const tm = ym.y * 12 + ym.m;
      if (tm < earliestTotalMonths) {
        earliestTotalMonths = tm;
        earliestYear = ym.y;
        earliestMonth = ym.m;
      }
    }
  };

  inspectList(docs, true);
  inspectList(gastos, false);

  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const shortMonths = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  const totalMonths = Math.max(1, Math.min(360, curTotalMonths - earliestTotalMonths + 1));
  const months = [];
  for (let i = 0; i < totalMonths; i++) {
    const tm = curTotalMonths - i;
    const y = Math.floor(tm / 12);
    const m = tm % 12;
    months.push({
      value: `${y}-${m}`,
      label: `${monthNames[m]} ${y}`,
      shortLabel: i === 0 ? monthNames[m] : `${shortMonths[m]} ${y}`,
      badge: i === 0 ? 'Actual' : ''
    });
  }

  const curTotalQuarters = currentYear * 4 + currentQuarter;
  const earliestQuarter = Math.floor(earliestMonth / 3);
  const earliestTotalQuarters = earliestYear * 4 + earliestQuarter;
  const totalQuarters = Math.max(1, Math.min(120, curTotalQuarters - earliestTotalQuarters + 1));
  const quarters = [];
  for (let i = 0; i < totalQuarters; i++) {
    const tq = curTotalQuarters - i;
    const y = Math.floor(tq / 4);
    const q = tq % 4;
    quarters.push({
      value: `${y}-${q}`,
      label: `${q + 1}º Trimestre ${y}`,
      shortLabel: i === 0 ? `${q + 1}º Trim` : `${q + 1}º Trim ${y}`,
      badge: i === 0 ? 'Actual' : ''
    });
  }

  const totalYears = Math.max(1, Math.min(30, currentYear - earliestYear + 1));
  const years = [];
  for (let i = 0; i < totalYears; i++) {
    const y = currentYear - i;
    years.push({
      value: `${y}`,
      label: `Ejercicio ${y}`,
      shortLabel: `${y}`,
      badge: i === 0 ? 'Actual' : ''
    });
  }

  return { months, quarters, years };
}

function fillHiddenPeriodSelect(sel, list) {
  if (!sel || !Array.isArray(list)) return;
  const prevVal = sel.value;
  sel.innerHTML = '';
  let hasPrev = false;
  list.forEach(item => {
    const opt = document.createElement('option');
    opt.value = item.value;
    opt.textContent = item.shortLabel;
    opt.dataset.shortLabel = item.shortLabel;
    opt.dataset.fullLabel = item.label;
    if (item.badge) opt.dataset.badge = item.badge;
    if (item.value === prevVal) hasPrev = true;
    sel.appendChild(opt);
  });
  if (hasPrev) {
    sel.value = prevVal;
  } else if (sel.options.length > 0) {
    sel.selectedIndex = 0;
  }
}

function populateDashPeriodSelectors(docs = null, gastos = null) {
  const prevCache = window._v3DashPeriodOptions;
  const opts = (Array.isArray(docs) || Array.isArray(gastos))
    ? computeDashPeriodOptions(docs || [], gastos || [])
    : (prevCache || computeDashPeriodOptions([], []));
  window._v3DashPeriodOptions = opts;

  fillHiddenPeriodSelect(document.getElementById('d-sel-mes'), opts.months);
  fillHiddenPeriodSelect(document.getElementById('d-sel-trimestre'), opts.quarters);
  fillHiddenPeriodSelect(document.getElementById('d-sel-anio'), opts.years);

  syncDashPeriodUI();
}

function syncDashPeriodUI() {
  const defaults = {
    mes: (typeof t === 'function' && t('opt_period_month')) ? t('opt_period_month') : 'Mes',
    trimestre: (typeof t === 'function' && t('opt_period_quarter')) ? t('opt_period_quarter') : 'Trimestre',
    anio: (typeof t === 'function' && t('opt_period_year')) ? t('opt_period_year') : 'Año'
  };

  ['mes', 'trimestre', 'anio'].forEach(p => {
    const btn = document.getElementById(`d-btn-${p}`);
    const sel = document.getElementById(`d-sel-${p}`);
    const isActive = activeDashPeriod === p;
    if (sel) {
      sel.classList.toggle('active', isActive);
    }
    if (!btn) return;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    if (!isActive && btn.getAttribute('aria-expanded') === 'true') {
      btn.setAttribute('aria-expanded', 'false');
    }

    const labelSpan = btn.querySelector('.v3-period-label');
    if (labelSpan) {
      if (isActive && sel && sel.selectedIndex >= 0 && sel.options[sel.selectedIndex]) {
        const opt = sel.options[sel.selectedIndex];
        labelSpan.textContent = opt.dataset.shortLabel || opt.textContent || defaults[p];
      } else {
        labelSpan.textContent = defaults[p];
      }
    }
  });

  if (window.V3Motion && typeof window.V3Motion.syncAllTabIndicators === 'function') {
    window.V3Motion.syncAllTabIndicators(false);
  }
}

function handleDashPeriodBtnClick(period, btnEl) {
  if (activeDashPeriod !== period) {
    if (window.V3Motion && typeof window.V3Motion.closeSelectPopover === 'function') {
      window.V3Motion.closeSelectPopover(true);
    }
    switchDashPeriod(period);
    return;
  }

  const sel = document.getElementById(`d-sel-${period}`);
  const cache = window._v3DashPeriodOptions;
  const mapKey = period === 'mes' ? 'months' : (period === 'trimestre' ? 'quarters' : 'years');
  let options = cache && Array.isArray(cache[mapKey]) ? cache[mapKey] : null;
  if ((!options || options.length === 0) && sel) {
    options = Array.from(sel.options).map((o, idx) => ({
      value: o.value,
      label: o.dataset.fullLabel || o.textContent,
      shortLabel: o.dataset.shortLabel || o.textContent,
      badge: o.dataset.badge || (idx === 0 ? 'Actual' : '')
    }));
  }

  if (window.V3Motion && typeof window.V3Motion.openSelectPopover === 'function' && options && options.length > 0) {
    const ariaMap = {
      mes: 'Seleccionar mes',
      trimestre: 'Seleccionar trimestre',
      anio: 'Seleccionar ejercicio'
    };
    window.V3Motion.openSelectPopover({
      anchorEl: btnEl || document.getElementById(`d-btn-${period}`),
      options,
      selectedValue: sel ? sel.value : '',
      ariaLabel: ariaMap[period] || 'Seleccionar período',
      onSelect: (val) => switchDashPeriod(period, val)
    });
  }
}

function resetDashPeriodToCurrent(silent = false) {
  activeDashPeriod = 'mes';
  ['mes', 'trimestre', 'anio'].forEach(p => {
    const sel = document.getElementById(`d-sel-${p}`);
    if (sel && sel.options.length > 0) {
      sel.selectedIndex = 0;
    }
  });
  const selMes = document.getElementById('d-sel-mes');
  activeDashPeriodValue = selMes && selMes.options.length > 0 ? selMes.value : null;

  if (window.V3Motion && typeof window.V3Motion.closeSelectPopover === 'function') {
    window.V3Motion.closeSelectPopover(true);
  }
  syncDashPeriodUI();
  if (!silent && typeof updateDashboard === 'function') {
    updateDashboard();
  }
}

// --- Dashboard Logic ---
function switchDashPeriod(period, value) {
  activeDashPeriod = period;

  document.querySelectorAll('.dashboard-period-selector select').forEach(sel => {
    sel.classList.remove('active');
  });

  const activeSel = document.getElementById(`d-sel-${period}`);
  if (activeSel) {
    activeSel.classList.add('active');

    if (value !== undefined && value !== null) {
      activeSel.value = value;
      activeDashPeriodValue = value;
    } else {
      activeDashPeriodValue = activeSel.value;
    }
  }
  syncDashPeriodUI();
  updateDashboard();
}

if (typeof window !== 'undefined') {
  window.computeDashPeriodOptions = computeDashPeriodOptions;
  window.populateDashPeriodSelectors = populateDashPeriodSelectors;
  window.syncDashPeriodUI = syncDashPeriodUI;
  window.handleDashPeriodBtnClick = handleDashPeriodBtnClick;
  window.resetDashPeriodToCurrent = resetDashPeriodToCurrent;
  window.switchDashPeriod = switchDashPeriod;
}

function getGastoStatus(g) {
  if (!g) return 'pagado';
  if (g.status) return g.status;
  if (g.estadoPago) return g.estadoPago;
  if (g.estado_pago) return g.estado_pago;
  if (g.pagado === true && g.concepto) {
    const c = g.concepto.toLowerCase();
    if (c.startsWith('nómina') || c.startsWith('ss empresa')) {
      return 'pendiente';
    }
  }
  if (g.pagado === true) return 'pagado';
  if (g.pagado === false) return 'pendiente';
  if (g.isGenerated || g.recurrenteId) return 'pendiente';
  return 'pagado';
}async function updateDashboard() {
  const docs = await getAllFromDB();
  const allGastos = await getAllGastosFromDB();
  if (typeof populateDashPeriodSelectors === 'function') {
    populateDashPeriodSelectors(docs, allGastos);
    const activeHiddenSel = document.getElementById(`d-sel-${activeDashPeriod}`);
    if (activeHiddenSel && activeHiddenSel.value) {
      activeDashPeriodValue = activeHiddenSel.value;
    }
  }
  let activos = [];
  try {
    activos = await getAllActivosFromDB();
  } catch(e) {}
  const prof = getProfile();
  
  const d = new Date();
  
  let targetYear = d.getFullYear();
  let targetMonth = d.getMonth();
  let targetQuarter = Math.floor(targetMonth / 3);

  if (activeDashPeriodValue) {
    if (activeDashPeriod === 'mes') {
      const parts = activeDashPeriodValue.split('-');
      targetYear = parseInt(parts[0]);
      targetMonth = parseInt(parts[1]);
    } else if (activeDashPeriod === 'trimestre') {
      const parts = activeDashPeriodValue.split('-');
      targetYear = parseInt(parts[0]);
      targetQuarter = parseInt(parts[1]);
    } else if (activeDashPeriod === 'anio') {
      targetYear = parseInt(activeDashPeriodValue);
    }
  }

  // Define start and end date of the selected dashboard period
  let startDate, endDate;
  let labelPeriodText = "";

  if (activeDashPeriod === 'mes') {
    startDate = new Date(targetYear, targetMonth, 1);
    endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);
    labelPeriodText = `Mes: ${targetMonth + 1}/${targetYear}`;
  } else if (activeDashPeriod === 'trimestre') {
    startDate = new Date(targetYear, targetQuarter * 3, 1);
    endDate = new Date(targetYear, (targetQuarter + 1) * 3, 0, 23, 59, 59);
    labelPeriodText = `${targetQuarter + 1}º Trimestre ${targetYear}`;
  } else { // 'año'
    startDate = new Date(targetYear, 0, 1);
    endDate = new Date(targetYear, 12, 0, 23, 59, 59);
    labelPeriodText = `Año ${targetYear}`;
  }

  let totalFacturado = 0;
  let totalGastosVal = 0;
  let totalGastosPendientesPeriodoAmt = 0;
  let totalAmortizacionesPeriodoAmt = 0;
  
  let ivaDevengado = 0;
  let retencionesSoportadas = 0;
  let brutoFacturado = 0;
  
  let totalPendientesCobroAmt = 0;
  let totalPendientesCobroPeriodoAmt = 0;
  let countPendientesCobro = 0;
  let expiringInvoices = 0;
  
  let totalPresupuestosPendientes = 0;
  let countPresupuestosPendientes = 0;

  // Variables para Dos Bolsillos
  let totalTraspasos = 0;
  let totalGastosPersonales = 0;

  // 1. Calculate Revenue (Invoices emitted in this period & Pending items)
  docs.forEach(doc => {
    if (doc && doc.type === 'factura' && !doc.isOmitted && !doc.anulada && !doc.isSifDraft) {
      const parts = parseInvoiceDate(doc.fecha);
      if (parts.length === 3) {
        const docDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        if (docDate.getTime() >= startDate.getTime() && docDate.getTime() <= endDate.getTime()) {
          totalFacturado += doc.total;
          ivaDevengado += doc.ivaAmt || 0;
          retencionesSoportadas += doc.irpfAmt || 0;
          brutoFacturado += doc.bruto || 0;
          if (doc.status === 'pendiente') {
            const pendingPeriodAmt = Math.max(0, (parseFloat(doc.total) || 0) - (parseFloat(doc.paidAmount) || 0));
            totalPendientesCobroPeriodoAmt += pendingPeriodAmt;
          }
        }
      }
      if (doc.status === 'pendiente') {
        const pendingAllAmt = Math.max(0, (parseFloat(doc.total) || 0) - (parseFloat(doc.paidAmount) || 0));
        totalPendientesCobroAmt += pendingAllAmt;
        if (pendingAllAmt > 0) countPendientesCobro++;
        if (doc.vencimiento) {
          const vDate = new Date(doc.vencimiento + 'T00:00:00');
          const diffDays = (vDate.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
          if (diffDays <= 5) expiringInvoices++;
        }
      }
    } else if (doc.type === 'presupuesto') {
      if (doc.status === 'pendiente') {
        totalPresupuestosPendientes += doc.total || 0;
        countPresupuestosPendientes++;
      }
    }
  });

  // 2. Calculate Expenses (Gastos in this period & bases/IVA)
  let ivaDeducible = 0;
  let baseGastos = 0;

  allGastos.forEach(g => {
    if (!g || g.anulado) return;
    const isInv = (g.tipo === 'inversion' || g.plazoTipo === 'leasing') && g.plazoTipo !== 'renting';

    if (g.isVirtualParent && g.plazoNum > 0) {
      // 1. IVA Deducible (Préstamo: 100% fecha inicial. Otros: prorrateo en cada cuota)
      if (g.plazoTipo === 'prestamo') {
        const gDate = new Date(g.fecha + 'T00:00:00');
        if (gDate.getTime() >= startDate.getTime() && gDate.getTime() <= endDate.getTime()) {
          ivaDeducible += g.ivaAmt || 0;
        }
      } else {
        const ivaPerInst = (g.ivaAmt || 0) / g.plazoNum;
        for (let i = 0; i < g.plazoNum; i++) {
          const instDateStr = typeof calculateInstallmentDate === 'function'
            ? calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo)
            : g.fecha;
          const iDate = new Date(instDateStr + 'T00:00:00');
          if (iDate.getTime() >= startDate.getTime() && iDate.getTime() <= endDate.getTime()) {
            ivaDeducible += ivaPerInst;
          }
        }
      }

      // 2. Gastos en Cuenta de Resultados / Cockpit
      if (g.plazoTipo === 'prestamo' || g.plazoTipo === 'leasing') {
        if (isInv) {
          const gDate = new Date(g.fecha + 'T00:00:00');
          if (gDate.getTime() <= endDate.getTime()) {
            const startAmort = gDate.getTime() < startDate.getTime() ? startDate : gDate;
            const msDiff = endDate.getTime() - startAmort.getTime();
            let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
            if (daysActive < 0) daysActive = 0;
            const periodDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
            if (daysActive > periodDays) daysActive = periodDays;

            const annualAmort = g.base * ((g.amortPct || 10) / 100);
            const dailyAmort = annualAmort / DAYS_PER_YEAR;
            const amortCalculated = dailyAmort * daysActive;
            totalGastosVal += amortCalculated;
            baseGastos += amortCalculated;
            totalAmortizacionesPeriodoAmt += amortCalculated;
          }
        }
        // Intereses vencidos en el periodo
        const interestPerInst = (g.plazoInteresTotal || 0) / g.plazoNum;
        for (let i = 0; i < g.plazoNum; i++) {
          const instDateStr = typeof calculateInstallmentDate === 'function'
            ? calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo)
            : g.fecha;
          const iDate = new Date(instDateStr + 'T00:00:00');
          if (iDate.getTime() >= startDate.getTime() && iDate.getTime() <= endDate.getTime()) {
            totalGastosVal += interestPerInst;
            baseGastos += interestPerInst;
          }
        }
      } else {
        // Renting o Fraccionamiento Simple: Cuotas periódicas corrientes
        const totalPerInst = (g.total || 0) / g.plazoNum;
        const basePerInst = (g.base || 0) / g.plazoNum;
        for (let i = 0; i < g.plazoNum; i++) {
          const instDateStr = typeof calculateInstallmentDate === 'function'
            ? calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo)
            : g.fecha;
          const iDate = new Date(instDateStr + 'T00:00:00');
          if (iDate.getTime() >= startDate.getTime() && iDate.getTime() <= endDate.getTime()) {
            totalGastosVal += totalPerInst;
            baseGastos += basePerInst;
            if (getGastoStatus(g) === 'pendiente') {
              totalGastosPendientesPeriodoAmt += totalPerInst;
            }
          }
        }
      }
    } else {
      // Gasto estándar no financiado
      const gDate = new Date(g.fecha + 'T00:00:00');
      const inPeriod = gDate.getTime() >= startDate.getTime() && gDate.getTime() <= endDate.getTime();
      
      if (inPeriod) {
        ivaDeducible += g.ivaAmt || 0;
      }

      if (g.tipo === 'inversion') {
        // Amortization fraction for this specific dashboard period
        if (gDate.getTime() <= endDate.getTime()) {
          const startAmort = gDate.getTime() < startDate.getTime() ? startDate : gDate;
          const msDiff = endDate.getTime() - startAmort.getTime();
          let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
          if (daysActive < 0) daysActive = 0;
          
          const periodDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
          if (daysActive > periodDays) daysActive = periodDays;

          const annualAmort = g.base * (g.amortPct / 100);
          const dailyAmort = annualAmort / DAYS_PER_YEAR;
          const amortCalculated = dailyAmort * daysActive;
          totalGastosVal += amortCalculated;
          baseGastos += amortCalculated;
          totalAmortizacionesPeriodoAmt += amortCalculated;
        }
      } else if (g.tipo === 'traspaso') {
        if (inPeriod) {
          totalTraspasos += g.total || 0;
        }
      } else {
        // Gasto Corriente
        if (inPeriod) {
          if (prof.entityType === 'sociedad' && g.bolsillo === 'personal') {
            totalGastosPersonales += g.total;
          } else {
            totalGastosVal += g.total;
            baseGastos += g.base || 0;
            if (getGastoStatus(g) === 'pendiente') {
              totalGastosPendientesPeriodoAmt += g.total;
            }
          }
        }
      }
    }
  });

  totalFacturado = Math.round((totalFacturado + Number.EPSILON) * 100) / 100;
  totalGastosVal = Math.round((totalGastosVal + Number.EPSILON) * 100) / 100;
  const beneficio = Math.round((totalFacturado - totalGastosVal + Number.EPSILON) * 100) / 100;

  // 3. Calculate Estimated Taxes for the period
  const isDomesticProfile = (prof.entityType === 'personal' || prof.entityType === 'jubilado');
  let ivaEstimado = Math.round((ivaDevengado - ivaDeducible + Number.EPSILON) * 100) / 100;
  const rendimientoVal = Math.round((brutoFacturado - baseGastos + Number.EPSILON) * 100) / 100;
  const pagoFracVal = rendimientoVal > 0 ? Math.round((rendimientoVal * IRPF_FRACCION_RATE + Number.EPSILON) * 100) / 100 : 0;
  let irpfEstimado = Math.round((pagoFracVal - retencionesSoportadas + Number.EPSILON) * 100) / 100;

  let ivaReserva = (!isDomesticProfile && ivaEstimado > 0) ? ivaEstimado : 0;
  let irpfReserva = irpfEstimado > 0 ? irpfEstimado : 0;
  let custodiaReserva = 0;
  let totalExigible = Math.round((ivaReserva + irpfReserva + Number.EPSILON) * 100) / 100;
  let reservaTotal = totalExigible;
  let taxSummary = null;

  if (typeof calculateTaxReserveSummary === 'function' && !isDomesticProfile) {
    const dashQuarterParam = activeDashPeriod === 'trimestre' ? (targetQuarter + 1) : null;
    taxSummary = calculateTaxReserveSummary(docs, allGastos, prof, targetYear, dashQuarterParam, startDate, endDate);
    if (taxSummary) {
      ivaReserva = Number(taxSummary.ivaReserva) || 0;
      irpfReserva = Number(taxSummary.irpfOrIsReserva) || 0;
      custodiaReserva = Number(taxSummary.custodiaReserva) || 0;
      totalExigible = Number(taxSummary.totalExigible) || 0;
      reservaTotal = Number(taxSummary.totalReserva) || totalExigible;
    }
  }
  
  const facturasCobradas = totalFacturado - totalPendientesCobroPeriodoAmt;
  const gastosPagados = totalGastosVal - totalGastosPendientesPeriodoAmt - totalAmortizacionesPeriodoAmt;
  const cajaLibreReal = Math.round((facturasCobradas - gastosPagados - reservaTotal + Number.EPSILON) * 100) / 100;

  let liquidez = 0;
  const activosLiquidez = activos.filter(a => a.categoria === 'liquidez');
  if (activosLiquidez.length > 0) {
    activosLiquidez.forEach(a => {
      liquidez += getAssetCurrentValue(a);
    });
  } else {
    liquidez = Math.round((facturasCobradas - gastosPagados - totalExigible + Number.EPSILON) * 100) / 100;
  }

  // Render elements - Financial Summary
  const facturadoEl = document.getElementById('dash-facturado');
  const gastosEl = document.getElementById('dash-gastos');
  const beneficioEl = document.getElementById('dash-beneficio');
  const liquidezEl = document.getElementById('dash-liquidez');

  if (facturadoEl) facturadoEl.textContent = eur(totalFacturado) + ' €';
  if (gastosEl) gastosEl.textContent = eur(totalGastosVal) + ' €';
  if (beneficioEl) {
    beneficioEl.textContent = (beneficio >= 0 ? '+' : '') + eur(beneficio) + ' €';
    if (beneficio >= 0) {
      beneficioEl.style.color = 'var(--success)';
    } else {
      beneficioEl.style.color = 'var(--danger)';
    }
  }
  if (liquidezEl) {
    liquidezEl.textContent = (liquidez >= 0 ? '+' : '') + eur(liquidez) + ' €';
    if (liquidez >= 0) {
      liquidezEl.style.color = 'var(--success)';
    } else {
      liquidezEl.style.color = 'var(--danger)';
    }
  }

  // Lógica Dos Bolsillos (solo Sociedades)
  const blockBolsillos = document.getElementById('dash-dos-bolsillos-block');
  if (blockBolsillos) {
    if (prof.entityType === 'sociedad') {
      blockBolsillos.style.display = 'block';
      const cajaEmpresa = Math.round((beneficio - totalTraspasos - totalExigible + Number.EPSILON) * 100) / 100;
      const cajaPersonal = Math.round((totalTraspasos - totalGastosPersonales + Number.EPSILON) * 100) / 100;
      document.getElementById('dash-caja-empresa').textContent = eur(cajaEmpresa) + ' €';
      document.getElementById('dash-caja-personal').textContent = eur(cajaPersonal) + ' €';
    } else {
      blockBolsillos.style.display = 'none';
    }
  }

  // Render elements - Taxes Previsualization / Hucha Fiscal
  const labelPeriodEl = document.getElementById('dash-tax-period-label');
  if (labelPeriodEl) {
    labelPeriodEl.textContent = labelPeriodText;
  }

  const regimePillEl = document.getElementById('dash-tax-regime-pill');
  if (regimePillEl) {
    regimePillEl.textContent = (taxSummary && taxSummary.regimeBadge) ? taxSummary.regimeBadge : (isDomesticProfile ? 'Particular / Renta' : 'Autónomo · M130');
  }

  const subtitleEl = document.getElementById('dash-tax-subtitle');
  if (subtitleEl && taxSummary && taxSummary.subtitle) {
    subtitleEl.textContent = taxSummary.subtitle;
  }

  const taxIvaLabelEl = document.getElementById('dash-tax-iva-label');
  if (taxIvaLabelEl && taxSummary && taxSummary.ivaLabel) {
    taxIvaLabelEl.textContent = taxSummary.ivaLabel;
  }

  const taxIrpfLabelEl = document.getElementById('dash-tax-irpf-label');
  if (taxIrpfLabelEl && taxSummary && taxSummary.directLabel) {
    taxIrpfLabelEl.textContent = taxSummary.directLabel;
  }

  const custodiaWrapEl = document.getElementById('dash-tax-custodia-wrap');
  const custodiaEl = document.getElementById('dash-tax-custodia');
  if (custodiaWrapEl && custodiaEl) {
    if (custodiaReserva > 0) {
      custodiaWrapEl.style.display = 'inline';
      custodiaEl.textContent = eur(custodiaReserva) + ' €';
    } else {
      custodiaWrapEl.style.display = 'none';
    }
  }
  
  const taxIvaEl = document.getElementById('dash-tax-iva');
  if (taxIvaEl) {
    taxIvaEl.textContent = eur(ivaReserva) + ' €';
    taxIvaEl.style.color = ivaReserva > 0 ? 'var(--danger)' : 'var(--success)';
  }
  
  const taxIrpfEl = document.getElementById('dash-tax-irpf');
  if (taxIrpfEl) {
    taxIrpfEl.textContent = eur(irpfReserva) + ' €';
    taxIrpfEl.style.color = irpfReserva > 0 ? 'var(--danger)' : 'var(--success)';
  }
  
  const taxTotalEl = document.getElementById('dash-tax-total');
  if (taxTotalEl) {
    taxTotalEl.textContent = (reservaTotal > 0 ? '+' : '') + eur(reservaTotal) + ' €';
    taxTotalEl.style.color = reservaTotal > 0 ? 'var(--primary)' : 'var(--success)';
  }

  const saldoDevengo = Math.round((beneficio - reservaTotal + Number.EPSILON) * 100) / 100;
  const saldoDisponible = cajaLibreReal;
  const huchaDispEl = document.getElementById('dash-hucha-disponible');
  if (huchaDispEl) {
    const signStr = saldoDisponible >= 0 ? '+' : '';
    const formatted = eur(saldoDisponible);
    const commaIdx = formatted.lastIndexOf(',');
    if (commaIdx > -1) {
      huchaDispEl.innerHTML = `${signStr}${formatted.slice(0, commaIdx)}<span style="font-size:0.68em; opacity:0.68;">${formatted.slice(commaIdx)} €</span>`;
    } else {
      huchaDispEl.textContent = signStr + formatted + ' €';
    }
    huchaDispEl.style.color = saldoDisponible >= 0 ? 'var(--success)' : 'var(--danger)';
  }

  const gapNoteEl = document.getElementById('v3-accrual-gap-note');
  if (gapNoteEl) {
    const diff = Math.round((saldoDevengo - cajaLibreReal + Number.EPSILON) * 100) / 100;
    if (Math.abs(diff) >= 0.01) {
      gapNoteEl.hidden = false;
      gapNoteEl.textContent = `Brecha devengo vs. caja: ${diff >= 0 ? '+' : ''}${eur(diff)} € (Resultado devengado: ${eur(saldoDevengo)} €)`;
    } else {
      gapNoteEl.hidden = true;
      gapNoteEl.textContent = '';
    }
  }

  const huchaMsgEl = document.getElementById('dash-hucha-message');
  if (huchaMsgEl) {
    if (isDomesticProfile) {
      if (reservaTotal > 0) {
        huchaMsgEl.innerHTML = `Tienes <strong>${eur(reservaTotal)} €</strong> previstos de ahorro fiscal. Tu dinero libre de compromisos es <strong>${eur(saldoDisponible)} €</strong>.`;
      } else {
        huchaMsgEl.innerHTML = `Sin compromisos fiscales pendientes. Tu ahorro neto acumulado es de <strong>${eur(saldoDisponible)} €</strong>.`;
      }
    } else {
      const extraNote = (taxSummary && taxSummary.patrimonioExtraReserva > 0)
        ? ` (incluye <strong>${eur(taxSummary.patrimonioExtraReserva)} €</strong> de provisión Cripto/Póker)`
        : '';
      if (reservaTotal > 0) {
        huchaMsgEl.innerHTML = `Tienes <strong>${eur(reservaTotal)} €</strong> reservados para el próximo pago de impuestos${extraNote}. Tu dinero libre de compromisos es <strong>${eur(saldoDisponible)} €</strong>.`;
      } else if (taxSummary && taxSummary.isCB && taxSummary.cbComuneroInfo > 0) {
        huchaMsgEl.innerHTML = `La CB no paga IRPF directo; imputa <strong>${eur(taxSummary.cbComuneroInfo)} €</strong> orientativos a tu cuota M184. Libre estimado: <strong>${eur(saldoDisponible)} €</strong>.`;
      } else {
        huchaMsgEl.innerHTML = `No tienes saldo pendiente de reserva para impuestos en este período. Tu dinero libre de compromisos es <strong>${eur(saldoDisponible)} €</strong>.`;
      }
    }
  }

  // Render elements - Compact Collections & Budgets
  const pCountEl = document.getElementById('dash-pendientes-count');
  if (pCountEl) {
    let txt = countPendientesCobro === 1 ? '1 factura sin cobrar' : `${countPendientesCobro} facturas sin cobrar`;
    if (expiringInvoices > 0) {
      txt += ` (${expiringInvoices} vencen pronto)`;
      pCountEl.style.color = 'var(--danger)';
      pCountEl.style.fontWeight = 'bold';
    } else {
      pCountEl.style.color = '';
      pCountEl.style.fontWeight = '';
    }
    pCountEl.textContent = txt;
  }
  
  const pAmtEl = document.getElementById('dash-pendientes-amt');
  if (pAmtEl) {
    pAmtEl.textContent = eur(totalPendientesCobroAmt) + ' €';
  }
  
  const presDescEl = document.getElementById('dash-presupuestos-desc');
  if (presDescEl) {
    presDescEl.textContent = countPresupuestosPendientes === 1 ? '1 en negociación' : `${countPresupuestosPendientes} en negociación`;
  }
  
  const presAmtEl = document.getElementById('dash-presupuestos-amt');
  if (presAmtEl) {
    presAmtEl.textContent = eur(totalPresupuestosPendientes) + ' €';
  }

  // --- CUENTAS POR PAGAR (Gastos Pendientes) ---
  const pendingPagos = allGastos.filter(g => g && !g.anulado && getGastoStatus(g) === 'pendiente');
  pendingPagos.sort((a, b) => {
    const da = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    const db = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
    return da - db;
  });

  const apWidget = document.getElementById('dash-ap-widget');
  const apCount = document.getElementById('dash-ap-count');
  const apList = document.getElementById('dash-ap-list');

  if (apWidget && apCount && apList) {
    if (pendingPagos.length === 0) {
      apWidget.classList.add('is-calm');
      apWidget.classList.remove('is-urgent');
      apCount.textContent = '✓ Al día (0)';
      apCount.style.backgroundColor = '';
      apCount.style.color = '';
      apList.innerHTML = '<div style="font-size:12px; color:var(--text-dim); text-align:center;">Todo al día. No hay pagos pendientes.</div>';
    } else {
      apWidget.classList.remove('is-calm');
      apCount.textContent = `${pendingPagos.length} pendientes`;
      apCount.style.backgroundColor = 'var(--danger)';
      apCount.style.color = '#fff';
      apList.innerHTML = '';
      
      const toShow = pendingPagos.slice(0, 4); // Mostrar máx 4 para no ocupar mucho
      toShow.forEach(g => {
        let isLate = false;
        let daysStr = 'Sin fecha';
        let color = 'var(--text-dim)';
        if (g.dueDate) {
          const due = new Date(g.dueDate);
          const now = new Date();
          due.setHours(0,0,0,0);
          now.setHours(0,0,0,0);
          const diffMs = due.getTime() - now.getTime();
          const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
          
          if (diffDays < 0) {
            isLate = true;
            daysStr = `hace ${Math.abs(diffDays)}d`;
            color = 'var(--danger)';
          } else if (diffDays === 0) {
            daysStr = 'HOY';
            color = '#ff9800';
          } else {
            daysStr = `en ${diffDays}d`;
            if (diffDays <= 7) color = '#ff9800';
          }
        }
        
        const provName = g.proveedor || 'Gasto General';
        const row = document.createElement('div');
        row.style = 'display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid rgba(255,255,255,0.05);';
        row.innerHTML = `
          <div style="font-size:12px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:60%; color:var(--text-main);">${esc(provName)}</div>
          <div style="font-size:12px; text-align:right;">
            <span style="font-weight:700;">${eur(g.total)}€</span>
            <span style="display:block; font-size:9px; color:${color}; font-weight:700; text-transform:uppercase;">${daysStr}</span>
          </div>
        `;
        apList.appendChild(row);
      });
      if (pendingPagos.length > 4) {
         const more = document.createElement('div');
         more.style = 'font-size:10px; color:var(--text-dim); text-align:center; padding-top:4px;';
         more.textContent = `+ ${pendingPagos.length - 4} más...`;
         apList.appendChild(more);
      }
    }
  }

  // --- VISIBILIDAD CONDICIONAL (Naturaleza Jurídica y Fiscal) ---
  
  const taxPreviewBlock = document.getElementById('dash-tax-preview-block');
  const btnMenuTaxes = document.getElementById('btn-menu-taxes');
  
  if (!isDomesticProfile) {
    if (taxPreviewBlock) taxPreviewBlock.style.display = 'block';
    if (btnMenuTaxes) btnMenuTaxes.style.display = 'flex';
  } else {
    if (taxPreviewBlock) taxPreviewBlock.style.display = 'none';
    if (btnMenuTaxes) btnMenuTaxes.style.display = 'none';
  }
  
  const pendingPresBlock = document.getElementById('dash-pending-pres-block');
  const btnNewPres = document.getElementById('btn-new-presupuesto');
  const btnNewFact = document.getElementById('btn-new-factura');
  
  if (prof.entityType === 'personal' || prof.entityType === 'jubilado') {
    // Particular / Jubilado: No hay presupuestos, ni ptes de cobro (por ahora), ni "Facturas" a clientes (se cambia a Ingresos)
    if (pendingPresBlock) pendingPresBlock.style.display = 'none';
    if (btnNewPres) btnNewPres.style.display = 'none';
    if (btnNewFact) {
      btnNewFact.querySelector('strong').textContent = typeof t === 'function' ? t('register_income') : 'Registrar Ingreso';
      btnNewFact.querySelector('span:last-child').textContent = typeof t === 'function' ? t('income_desc') : 'Nómina, pensión, rentas...';
    }
  } else {
    if (pendingPresBlock) pendingPresBlock.style.display = 'flex';
    if (btnNewPres) btnNewPres.style.display = 'flex';
    if (btnNewFact) {
      btnNewFact.querySelector('strong').textContent = typeof t === 'function' ? t('new_invoice') : 'Nueva Factura';
      btnNewFact.querySelector('span:last-child').textContent = typeof t === 'function' ? t('invoice_desc') : 'Facturar un trabajo directo';
    }
  }
  // AVISO MODELO 347 (CURRENT YEAR)
  let currentYearM347 = new Date().getFullYear();
  let clientes347 = {};
  let proveedores347 = {};
  
  docs.forEach(doc => {
    if (doc && doc.type === 'factura' && !doc.isOmitted && !doc.anulada && doc.cliente) {
      const parts = parseInvoiceDate(doc.fecha);
      if (parts.length === 3 && parseInt(parts[2]) === currentYearM347) {
        if (!clientes347[doc.cliente]) clientes347[doc.cliente] = { nif: doc.dni, total: 0 };
        clientes347[doc.cliente].total += (doc.total || 0);
      }
    }
  });
  
  allGastos.forEach(g => {
    if (g && !g.anulado && g.proveedor && g.tipo !== 'traspaso' && g.categoria !== 'traspaso' && g.bolsillo !== 'personal') {
      const gDate = new Date(g.fecha + 'T00:00:00');
      if (gDate.getFullYear() === currentYearM347) {
        if (!proveedores347[g.proveedor]) proveedores347[g.proveedor] = { nif: g.dni || g.nif || '', total: 0 };
        proveedores347[g.proveedor].total += (g.total || 0);
      }
    }
  });
  
  window.superan347 = { clientes: [], proveedores: [] };
  for (let c in clientes347) {
    if (clientes347[c].total > 3005.06) window.superan347.clientes.push({ nombre: c, nif: clientes347[c].nif, total: clientes347[c].total });
  }
  for (let p in proveedores347) {
    if (proveedores347[p].total > 3005.06) window.superan347.proveedores.push({ nombre: p, nif: proveedores347[p].nif, total: proveedores347[p].total });
  }
  
  const w347 = document.getElementById('dash-m347-warning');
  const w347Text = document.getElementById('dash-m347-text');
  const totalSuperan = window.superan347.clientes.length + window.superan347.proveedores.length;
  if (w347 && w347Text) {
    if (totalSuperan > 0 && !isDomesticProfile) {
      w347.style.display = 'block';
      w347Text.textContent = `Tienes ${totalSuperan} tercero(s) (clientes/proveedores) que superan los 3.005,06€ este año.`;
    } else {
      w347.style.display = 'none';
    }
  }

  updateFiscalWidget();
  if (typeof applyProfileUITheme === 'function') {
    applyProfileUITheme();
  }
  if (typeof window.AyudasEngine !== 'undefined') {
    window.AyudasEngine.updateUI();
  }
}

function updateFiscalWidget() {
  const widget = document.getElementById('dash-fiscal-widget');
  if (!widget) return;
  
  const prof = getProfile();
  if (prof.entityType === 'personal' || prof.entityType === 'jubilado') {
    widget.style.display = 'none'; // Particular/Jubilado no presenta trimestrales de actividad
    return;
  }
  widget.style.display = 'flex';
  
  const now = new Date();
  const year = now.getFullYear();
  
  // Fechas límite (aprox, el 20 del mes siguiente al trimestre, Q4 es 30 de enero del año siguiente)
  const deadlines = [
    { title: '1º Trimestre (Q1)', date: new Date(year, 3, 20) }, // Abril 20
    { title: '2º Trimestre (Q2)', date: new Date(year, 6, 20) }, // Julio 20
    { title: '3º Trimestre (Q3)', date: new Date(year, 9, 20) }, // Octubre 20
    { title: '4º Trimestre (Q4) y Anual', date: new Date(year + 1, 0, 30) } // Enero 30
  ];
  
  let nextDeadline = null;
  for (let d of deadlines) {
    if (d.date > now) {
      nextDeadline = d;
      break;
    }
  }
  
  // Si estamos a final de año y ha pasado Q4 (ej. 31 Dic, aunque Q4 es el 30 Ene del año sgte, por lo que nunca pasará a no ser que sea febrero)
  // El for anterior ya cubre hasta Enero del año siguiente.
  if (!nextDeadline) {
    nextDeadline = { title: '1º Trimestre (Q1)', date: new Date(year + 1, 3, 20) };
  }
  
  const diffTime = nextDeadline.date - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  document.getElementById('fiscal-widget-title').textContent = nextDeadline.title;
  const daysEl = document.getElementById('fiscal-widget-days');
  daysEl.textContent = diffDays;
  
  if (diffDays <= 7) {
    daysEl.style.color = 'var(--danger)';
    widget.style.borderLeftColor = 'var(--danger)';
  } else if (diffDays <= 15) {
    daysEl.style.color = 'var(--warning)';
    widget.style.borderLeftColor = 'var(--warning)';
  } else {
    daysEl.style.color = 'var(--primary)';
    widget.style.borderLeftColor = 'var(--primary)';
  }
}

function openCalendarioFiscalModal() {
  const modal = document.getElementById('modal-calendario-fiscal');
  if(modal) modal.classList.add('active');
}

function closeCalendarioFiscalModal() {
  const modal = document.getElementById('modal-calendario-fiscal');
  if(modal) modal.classList.remove('active');
}

async function goToHistorialConFiltro(filterVal) {
  pushViewToHistory('historial');
  hideAllViews();
  const vh = document.getElementById('view-historial') || document.getElementById('view-hub-ventas');
  if (vh) vh.classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  setHeaderSubtitle('header_history', 'Historial');
  
  // Set filter in UI
  const fHist = document.getElementById('filter-history');
  if (fHist) fHist.value = filterVal;
  const sHist = document.getElementById('search-history');
  if (sHist) sHist.value = '';
  
  // Render
  await renderHistorial();
}

// --- Auto Save Draft (Idea B) ---
let draftTimeout = null;
function queueDraftSave() {
  if (currentDocId) return; // Solo autoguardar si es un documento nuevo no guardado
  const editor = document.getElementById('view-editor');
  if (!editor || !editor.classList.contains('active')) return;
  clearTimeout(draftTimeout);
  draftTimeout = setTimeout(() => {
    if (!editor.classList.contains('active')) return;
    const data = gatherDocData(currentDocMode);
    if (data) localStorage.setItem('autogest_draft', JSON.stringify(data));
  }, 1000);
}
document.addEventListener('input', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') queueDraftSave();
});

// --- Tipo de Factura & Lógica Rectificativa ---
let currentInvoiceType = 'ordinaria';

function isDocRectificativa(doc) {
  if (!doc) return false;
  if (doc.isRectificativa === true) return true;
  const num = (doc.num || '').trim().toUpperCase();
  return num.startsWith('R-') || num.startsWith('RECT-') || num.startsWith('FR-') || num.startsWith('R_');
}

async function getSuggestedOrdinaryInvoiceNumber() {
  const docs = await getAllFromDB();
  const ordinaryDocs = docs.filter(doc => {
    if (doc.type !== 'factura') return false;
    if (isDocRectificativa(doc)) return false;
    return true;
  }).sort((a,b) => b.timestamp - a.timestamp);

  if (ordinaryDocs.length > 0) {
    let candidate = incrementStringNumber(ordinaryDocs[0].num).replace(/^(?:R|RECT|FR)[-_]?/i, '');
    const usedNums = new Set(ordinaryDocs.map(d => String(d.num || '').trim()));
    if (usedNums.has(candidate)) {
      let seq = ordinaryDocs.length + 1;
      candidate = `F-${getMonthYearStr()}-${String(seq).padStart(3, '0')}`;
      while (usedNums.has(candidate)) {
        seq++;
        candidate = `F-${getMonthYearStr()}-${String(seq).padStart(3, '0')}`;
      }
    }
    return candidate;
  }

  // Si no hay facturas ordinarias pero había registros previos con R-F-..., extraer la base
  const allFacturas = docs.filter(doc => doc.type === 'factura').sort((a,b) => b.timestamp - a.timestamp);
  for (const f of allFacturas) {
    const rawNum = (f.num || '').trim();
    const m = rawNum.match(/^(?:R|RECT|FR)[-_]?(F[-_]?\d+)/i);
    if (m && m[1]) {
      return incrementStringNumber(m[1]);
    }
  }

  return `F-${getMonthYearStr()}-001`;
}

async function setInvoiceType(type, modifyNumber = true) {
  currentInvoiceType = type;
  const btnOrd = document.getElementById('btn-tipo-fact-ordinaria');
  const btnRect = document.getElementById('btn-tipo-fact-rectificativa');
  const boxRect = document.getElementById('box-rectificativa-fields');
  const numFactInput = document.getElementById('f-num-fact');
  const banner = document.getElementById('banner-rectificativa-editing');
  const bannerText = document.getElementById('banner-rectificativa-text');

  if (type === 'ordinaria') {
    if (btnOrd) btnOrd.classList.add('active');
    if (btnRect) btnRect.classList.remove('rect-active');
    if (boxRect) boxRect.style.display = 'none';
    if (banner) banner.style.display = 'none';
    setHeaderSubtitle('header_editing_invoice', 'Editando Factura');

    if (modifyNumber && numFactInput) {
      let curVal = numFactInput.value.trim();
      if (curVal.toUpperCase().startsWith('R-F-')) {
        numFactInput.value = curVal.substring(2);
      } else if (curVal.toUpperCase().startsWith('R-') || curVal.toUpperCase().startsWith('RECT-') || curVal.toUpperCase().startsWith('FR-')) {
        numFactInput.value = await getSuggestedOrdinaryInvoiceNumber();
      }
    }
  } else {
    if (btnOrd) btnOrd.classList.remove('active');
    if (btnRect) btnRect.classList.add('rect-active');
    if (boxRect) boxRect.style.display = 'block';
    setHeaderSubtitle('header_editing_rectificativa', 'Editando Factura Rectificativa');

    if (banner) {
      const origNum = document.getElementById('f-rectified-num') ? document.getElementById('f-rectified-num').value.trim() : '';
      if (bannerText) {
        bannerText.textContent = origNum ? `Editando Rectificación de la Factura ${origNum}` : 'Editando Factura Rectificativa';
      }
      banner.style.display = 'flex';
    }

    if (modifyNumber && numFactInput) {
      let curVal = numFactInput.value.trim();
      if (!isDocRectificativa({ num: curVal })) {
        if (typeof getNextRectificativaNumber === 'function') {
          numFactInput.value = await getNextRectificativaNumber();
        } else {
          numFactInput.value = `R-${curVal}`;
        }
      }
    }
  }

  if (typeof updateTotals === 'function') updateTotals();
  if (typeof queueDraftSave === 'function') queueDraftSave();
}

function onRectMotivoChanged() {
  if (typeof queueDraftSave === 'function') queueDraftSave();
  if (typeof updateTotals === 'function') updateTotals();
}

// --- Editor Form Logic ---
async function clearForm(mode) {
  const hoy = getTodayDateStr();
  const prof = getProfile();
  
  const rowTipoFact = document.getElementById('row-tipo-factura');
  const boxRect = document.getElementById('box-rectificativa-fields');

  if (mode === 'presupuesto') {
    if (rowTipoFact) rowTipoFact.style.display = 'none';
    if (boxRect) boxRect.style.display = 'none';
    const docs = await getAllFromDB();
    const sameTypeDocs = docs.filter(doc => doc.type === 'presupuesto').sort((a,b) => b.timestamp - a.timestamp);
    const suggestedNum = sameTypeDocs.length > 0 ? incrementStringNumber(sameTypeDocs[0].num) : getMonthYearStr();
    document.getElementById('f-num-pres').value = suggestedNum;
    document.getElementById('f-fecha-pres').value = hoy;
    document.getElementById('f-cond-pres').value = getGeneratedCondPres(prof.anticipoRate);
  } else if (mode === 'albaran') {
    if (rowTipoFact) rowTipoFact.style.display = 'none';
    if (boxRect) boxRect.style.display = 'none';
    const suggestedAlbNum = await getSuggestedAlbaranNumber();
    if (document.getElementById('f-num-alb')) document.getElementById('f-num-alb').value = suggestedAlbNum;
    if (document.getElementById('f-fecha-alb')) document.getElementById('f-fecha-alb').value = hoy;
    if (document.getElementById('f-cond-alb')) {
      document.getElementById('f-cond-alb').value = 'Mercancía / servicio entregado a conformidad del cliente. Pendiente de facturación.';
    }
    document.getElementById('f-num-pres').value = suggestedAlbNum;
    document.getElementById('f-fecha-pres').value = hoy;
  } else {
    if (rowTipoFact) rowTipoFact.style.display = 'block';
    await setInvoiceType('ordinaria', false);
    const suggestedNum = await getSuggestedOrdinaryInvoiceNumber();
    document.getElementById('f-num-fact').value = suggestedNum;
    document.getElementById('f-fecha-fact').value = hoy;
    document.getElementById('f-cond-fact').value = DEF_COND_FACT;
    if (document.getElementById('f-rectified-num')) document.getElementById('f-rectified-num').value = '';
    if (document.getElementById('f-rect-motivo')) document.getElementById('f-rect-motivo').value = 'error';
  }

  clearSignaturePad();
  if (document.getElementById('f-firma-nombre')) document.getElementById('f-firma-nombre').value = '';
  if (document.getElementById('f-firma-dni')) document.getElementById('f-firma-dni').value = '';
  if (document.getElementById('f-firmado-presencialmente')) document.getElementById('f-firmado-presencialmente').checked = false;

  document.getElementById('f-cliente').value = '';
  document.getElementById('f-dni').value = '';
  document.getElementById('f-direccion').value = '';
  if (document.getElementById('f-vencimiento')) document.getElementById('f-vencimiento').value = '';
  document.getElementById('f-contacto').value = '';
  document.getElementById('f-concepto').value = '';
  document.getElementById('f-banco').value = prof.banco;
  document.getElementById('f-titular').value = prof.titular;
  document.getElementById('f-iban').value = prof.iban;
  document.getElementById('f-swift').value = prof.swift;
  if (document.getElementById('f-bizum-phone')) document.getElementById('f-bizum-phone').value = prof.bizumPhone || '';
  if (document.getElementById('f-bizum-enabled')) document.getElementById('f-bizum-enabled').checked = Boolean(prof.bizumEnabled);
  if (document.getElementById('f-is-recurrent')) document.getElementById('f-is-recurrent').checked = false;
  
  const rateA = prof.ivaRateA !== undefined ? prof.ivaRateA : 10;
  const rateB = prof.ivaRateB !== undefined ? prof.ivaRateB : 21;
  document.getElementById('btn-iva-a').textContent = `${rateA}%`;
  document.getElementById('btn-iva-b').textContent = `${rateB}%`;
  setIva(rateA.toString());
  setAnticipo(prof.anticipoRate, false, false);
  irpfRate = 0;
  if (document.getElementById('f-irpf')) {
    document.getElementById('f-irpf').value = "0";
  }
  const reagpWrap = document.getElementById('f-reagp-wrap');
  const reagpSel = document.getElementById('f-reagp-rate');
  const isReagpMode = Boolean(prof && prof.specialCollective === 'reagp');
  if (reagpWrap) reagpWrap.style.display = isReagpMode ? 'block' : 'none';
  if (reagpSel) reagpSel.value = isReagpMode ? (prof.reagpTipo === 'ganadero_pesca_10_5' ? '10.5' : '12') : '0';
  if (document.getElementById('f-metodo-pago')) document.getElementById('f-metodo-pago').value = 'transferencia';
  if (document.getElementById('f-oss-country')) document.getElementById('f-oss-country').value = '';
  if (document.getElementById('f-is-oss-sale')) document.getElementById('f-is-oss-sale').checked = false;
  if (document.getElementById('f-oss-rate-hint')) document.getElementById('f-oss-rate-hint').textContent = '';
  partidas = [{desc:'', cant:1, unidad:'uds', precio:'', iva: rateA}];
  quitarFoto();
  renderPartidas();
  updateTotals();
  
  setTimeout(() => document.querySelectorAll('.auto-expand').forEach(el => autoExpand(el)), 50);
}

function populateForm(doc) {
  const prof = getProfile();
  currentDocId = doc.id;
  currentStatus = doc.status;
  if (doc.type === 'factura' && doc.sourcePresupuestoId) {
    window.pendingPresupuestoIdToInvoice = doc.sourcePresupuestoId;
    window.pendingPresupuestoNumToInvoice = doc.sourcePresupuestoNum || '';
    window.pendingPresupuestoPagadoACuenta = parseFloat(doc.pagadoACuenta || doc.paidAmount) || 0;
    window.pendingPresupuestoAnticiposTesoreria = Array.isArray(doc.anticiposTesoreria) ? JSON.parse(JSON.stringify(doc.anticiposTesoreria)) : null;
  } else {
    window.pendingPresupuestoIdToInvoice = null;
    window.pendingPresupuestoNumToInvoice = null;
    window.pendingPresupuestoPagadoACuenta = 0;
    window.pendingPresupuestoAnticiposTesoreria = null;
  }

  const rowTipoFact = document.getElementById('row-tipo-factura');
  const boxRect = document.getElementById('box-rectificativa-fields');

  if (doc.type === 'presupuesto') {
    if (rowTipoFact) rowTipoFact.style.display = 'none';
    if (boxRect) boxRect.style.display = 'none';
    document.getElementById('f-num-pres').value = doc.num;
    document.getElementById('f-fecha-pres').value = doc.fecha;
    document.getElementById('f-cond-pres').value = doc.conds;
  } else if (doc.type === 'albaran') {
    if (rowTipoFact) rowTipoFact.style.display = 'none';
    if (boxRect) boxRect.style.display = 'none';
    if (document.getElementById('f-num-alb')) document.getElementById('f-num-alb').value = doc.num || '';
    if (document.getElementById('f-fecha-alb')) document.getElementById('f-fecha-alb').value = doc.fecha || '';
    if (document.getElementById('f-cond-alb')) document.getElementById('f-cond-alb').value = doc.conds || '';
    const albUnvaluedEl = document.getElementById('pdf-setting-albaran-unvalued');
    if (albUnvaluedEl) {
      albUnvaluedEl.checked = doc.albaranSinValorar !== undefined
        ? Boolean(doc.albaranSinValorar)
        : (localStorage.getItem('pdf_setting_albaran_unvalued') === 'true');
    }
    document.getElementById('f-num-pres').value = doc.num || '';
    document.getElementById('f-fecha-pres').value = doc.fecha || '';
  } else {
    document.getElementById('f-num-fact').value = doc.num;
    document.getElementById('f-fecha-fact').value = doc.fecha;
    document.getElementById('f-cond-fact').value = doc.conds;
    if (rowTipoFact) rowTipoFact.style.display = 'block';
    const isRect = isDocRectificativa(doc);
    setInvoiceType(isRect ? 'rectificativa' : 'ordinaria', false);
    if (document.getElementById('f-rectified-num')) {
      document.getElementById('f-rectified-num').value = doc.rectifiedInvoice || '';
    }
    if (document.getElementById('f-rect-motivo')) {
      document.getElementById('f-rect-motivo').value = doc.rectMotivo || 'error';
    }
  }

  if (doc.signatureData) {
    loadSignatureToPad(doc.signatureData);
  } else {
    clearSignaturePad();
  }
  if (document.getElementById('f-firma-nombre')) document.getElementById('f-firma-nombre').value = doc.signerName || '';
  if (document.getElementById('f-firma-dni')) document.getElementById('f-firma-dni').value = doc.signerNif || '';
  if (document.getElementById('f-firmado-presencialmente')) {
    document.getElementById('f-firmado-presencialmente').checked = Boolean(doc.signedInPerson || doc.signatureData);
  }

  document.getElementById('f-cliente').value = doc.cliente || '';
  document.getElementById('f-dni').value = doc.dni || '';
  document.getElementById('f-direccion').value = doc.direccion || '';
  if (document.getElementById('f-vencimiento')) document.getElementById('f-vencimiento').value = doc.vencimiento || '';
  document.getElementById('f-contacto').value = doc.contacto || '';
  document.getElementById('f-concepto').value = doc.concepto || '';
  document.getElementById('f-banco').value = doc.banco || '';
  document.getElementById('f-titular').value = doc.titular || '';
  document.getElementById('f-iban').value = doc.iban || '';
  document.getElementById('f-swift').value = doc.swift || '';
  if (document.getElementById('f-bizum-phone')) document.getElementById('f-bizum-phone').value = (doc.bizumPhone && String(doc.bizumPhone).trim()) ? doc.bizumPhone : (prof.bizumPhone || '');
  if (document.getElementById('f-bizum-enabled')) document.getElementById('f-bizum-enabled').checked = Boolean(prof.bizumEnabled || doc.bizumEnabled);

  const rateA = prof.ivaRateA !== undefined ? prof.ivaRateA : 10;
  const rateB = prof.ivaRateB !== undefined ? prof.ivaRateB : 21;
  document.getElementById('btn-iva-a').textContent = `${rateA}%`;
  document.getElementById('btn-iva-b').textContent = `${rateB}%`;
  setIva((doc.ivaRate !== undefined ? doc.ivaRate : rateA).toString());
  setAnticipo(doc.anticipoRate !== undefined ? doc.anticipoRate : 50, false, false);
  
  irpfRate = doc.irpfRate !== undefined ? parseFloat(doc.irpfRate) || 0 : 0;
  if (document.getElementById('f-irpf')) {
    document.getElementById('f-irpf').value = irpfRate.toString();
  }
  const docReagpRate = parseFloat(doc.reagpCompensacionRate) || 0;
  const reagpWrap = document.getElementById('f-reagp-wrap');
  const reagpSel = document.getElementById('f-reagp-rate');
  if (reagpWrap) reagpWrap.style.display = (Boolean(prof && prof.specialCollective === 'reagp') || docReagpRate > 0) ? 'block' : 'none';
  if (reagpSel) reagpSel.value = docReagpRate > 0 ? String(docReagpRate) : '0';
  if (document.getElementById('f-metodo-pago')) {
    document.getElementById('f-metodo-pago').value = doc.metodoPago || 'transferencia';
  }
  if (document.getElementById('f-oss-country')) {
    document.getElementById('f-oss-country').value = doc.ossCountry || '';
  }
  if (document.getElementById('f-is-oss-sale')) {
    document.getElementById('f-is-oss-sale').checked = Boolean(doc.isOssSale);
  }
  if (typeof onEditorOssCountryChange === 'function') onEditorOssCountryChange(false);
  
  partidas = JSON.parse(JSON.stringify(doc.partidas));
  const docIva = doc.ivaRate !== undefined ? doc.ivaRate : rateA;
  partidas.forEach(p => {
    if (p.iva === undefined) p.iva = docIva;
    if (!p.unidad) p.unidad = 'uds';
    if (p.dto !== undefined && !p.dtoType) p.dtoType = '%';
    if (p.pdfVisibility === 'summary' && (!Array.isArray(p.subpartidas) || p.subpartidas.length === 0)) {
      p.pdfVisibility = 'visible';
    }
    if (p.subpartidas && Array.isArray(p.subpartidas)) {
      p.subpartidas.forEach(sub => {
        if (sub.iva === undefined) sub.iva = docIva;
        if (!sub.unidad) sub.unidad = 'uds';
        if (sub.dto !== undefined && !sub.dtoType) sub.dtoType = '%';
      });
    }
  });

  if (doc.fotoDataUrl) {
    fotoDataUrl = doc.fotoDataUrl;
    document.getElementById('foto-preview-img').src = fotoDataUrl;
    document.getElementById('foto-preview-wrap').style.display = 'flex';
    document.getElementById('foto-label').innerHTML = '<span class="icon"></span> Imagen cargada';
  } else {
    quitarFoto();
  }

  renderPartidas();
  updateTotals();
  
  setTimeout(() => document.querySelectorAll('.auto-expand').forEach(el => autoExpand(el)), 50);
}

function gatherDocData(mode) {
  const prof = (typeof getProfile === 'function') ? getProfile() : {};
  const isPres = mode === 'presupuesto';
  const isAlb = mode === 'albaran';
  const numEl = document.getElementById(isPres ? 'f-num-pres' : (isAlb ? 'f-num-alb' : 'f-num-fact')) || document.getElementById(isPres ? 'f-num-pres' : 'f-num-fact');
  if (!numEl) return null;
  const isRect = (mode === 'factura') && (
    (document.getElementById('btn-tipo-fact-rectificativa')?.classList.contains('rect-active')) ||
    (currentInvoiceType === 'rectificativa') ||
    ((document.getElementById('f-num-fact')?.value || '').trim().toUpperCase().startsWith('R-') && currentInvoiceType !== 'ordinaria')
  );
  const {bruto, ivaAmt, reagpCompensacionRate, reagpCompensacionAmt, irpfAmt, total, totalDiscountAmt} = calcTotals();
  const fechaEl = document.getElementById(isPres ? 'f-fecha-pres' : (isAlb ? 'f-fecha-alb' : 'f-fecha-fact')) || document.getElementById(isPres ? 'f-fecha-pres' : 'f-fecha-fact');
  const condEl = document.getElementById(isPres ? 'f-cond-pres' : (isAlb ? 'f-cond-alb' : 'f-cond-fact')) || document.getElementById(isPres ? 'f-cond-pres' : 'f-cond-fact');
  const sigData = getSignaturePadDataUrl();

  const data = {
    type: mode,
    isRectificativa: isRect,
    rectifiedInvoice: isRect ? (document.getElementById('f-rectified-num')?.value || '') : '',
    rectMotivo: isRect ? (document.getElementById('f-rect-motivo')?.value || '') : '',
    num: numEl.value,
    fecha: fechaEl?.value || '',
    cliente: document.getElementById('f-cliente')?.value || '',
    dni: document.getElementById('f-dni')?.value || '',
    direccion: document.getElementById('f-direccion')?.value || '',
    contacto: document.getElementById('f-contacto')?.value || '',
    concepto: document.getElementById('f-concepto')?.value || '',
    vencimiento: document.getElementById('f-vencimiento') ? document.getElementById('f-vencimiento').value : '',
    partidas: JSON.parse(JSON.stringify(partidas)),
    ivaRate: ivaRate,
    irpfRate: irpfRate,
    irpfAmt: irpfAmt,
    anticipoRate: anticipoRate,
    isRecurrent: document.getElementById('f-is-recurrent') ? document.getElementById('f-is-recurrent').checked : false,
    fotoDataUrl: fotoDataUrl,
    conds: condEl?.value || '',
    banco: document.getElementById('f-banco')?.value || '',
    titular: document.getElementById('f-titular')?.value || '',
    iban: document.getElementById('f-iban')?.value || '',
    swift: document.getElementById('f-swift')?.value || '',
    bizumPhone: (document.getElementById('f-bizum-phone') && document.getElementById('f-bizum-phone').value.trim()) ? document.getElementById('f-bizum-phone').value.trim() : (prof.bizumPhone || ''),
    bizumEnabled: document.getElementById('f-bizum-enabled') ? document.getElementById('f-bizum-enabled').checked : Boolean(prof.bizumEnabled),
    signatureData: sigData || '',
    signerName: document.getElementById('f-firma-nombre') ? document.getElementById('f-firma-nombre').value.trim() : '',
    signerNif: document.getElementById('f-firma-dni') ? document.getElementById('f-firma-dni').value.trim() : '',
    signedInPerson: document.getElementById('f-firmado-presencialmente') ? document.getElementById('f-firmado-presencialmente').checked : Boolean(sigData),
    albaranSinValorar: isAlb ? Boolean(document.getElementById('pdf-setting-albaran-unvalued')?.checked) : false,
    exencionIvaKey: document.getElementById('f-exencion-iva-tipo') ? document.getElementById('f-exencion-iva-tipo').value : '',
    metodoPago: document.getElementById('f-metodo-pago') ? document.getElementById('f-metodo-pago').value : 'transferencia',
    ossCountry: document.getElementById('f-oss-country') ? String(document.getElementById('f-oss-country').value || '').toUpperCase() : '',
    isOssSale: document.getElementById('f-is-oss-sale') ? Boolean(document.getElementById('f-is-oss-sale').checked) : false,
    exencionIvaCustomText: document.getElementById('f-exencion-custom-text') ? document.getElementById('f-exencion-custom-text').value : '',
    exencionIvaMotivo: (function() {
      const select = document.getElementById('f-exencion-iva-tipo');
      const customInput = document.getElementById('f-exencion-custom-text');
      if (!select) return '';
      return typeof JurisdictionEngine !== 'undefined'
        ? JurisdictionEngine.getVatExemptionClause(select.value, customInput ? customInput.value : '')
        : (customInput ? customInput.value : '');
    })(),
    bruto, ivaAmt, reagpCompensacionRate, reagpCompensacionAmt, total, totalDiscountAmt: totalDiscountAmt || 0,
    status: currentStatus,
    timestamp: Date.now()
  };
  if (mode === 'factura' && Array.isArray(window.pendingAlbaranIdsToInvoice) && window.pendingAlbaranIdsToInvoice.length > 0) {
    data.sourceAlbaranes = [...window.pendingAlbaranIdsToInvoice];
  }
  if (mode === 'factura' && window.pendingPresupuestoIdToInvoice) {
    data.sourcePresupuestoId = window.pendingPresupuestoIdToInvoice;
    data.sourcePresupuestoNum = window.pendingPresupuestoNumToInvoice || '';
    const pagadoACuentaVal = Math.round(((parseFloat(window.pendingPresupuestoPagadoACuenta) || 0) + Number.EPSILON) * 100) / 100;
    if (pagadoACuentaVal > 0) {
      data.pagadoACuenta = pagadoACuentaVal;
      data.paidAmount = pagadoACuentaVal;
      data.pendientePago = Math.max(0, Math.round((total - pagadoACuentaVal + Number.EPSILON) * 100) / 100);
      if (Array.isArray(window.pendingPresupuestoAnticiposTesoreria)) {
        data.anticiposTesoreria = JSON.parse(JSON.stringify(window.pendingPresupuestoAnticiposTesoreria));
      }
    }
    const efectivoPendiente = data.pendientePago !== undefined ? data.pendientePago : total;
    if (efectivoPendiente <= 0.005) {
      data.status = 'cobrada';
    }
  }
  if (currentDocId) data.id = currentDocId;
  return data;
}

// --- Tab Switching Logic ---
function switchTab(tabId, btnElement) {
  if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === 'function') {
    try { document.activeElement.blur(); } catch (e) {}
  }
  document.querySelectorAll('.tab-pane').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
  const targetTab = document.getElementById(tabId);
  if (targetTab) targetTab.classList.add('active');
  const resolvedBtn = btnElement || document.querySelector(`#view-editor .bottom-nav button[onclick*="${tabId}"]`);
  if (resolvedBtn) resolvedBtn.classList.add('active');
  if (tabId === 'tab-partidas') {
    if (typeof restorePartidasSumMode === 'function') restorePartidasSumMode();
    if (typeof updateTotals === 'function') updateTotals();
  }
  if (tabId === 'tab-resumen') {
    if (currentDocMode === 'albaran') setTimeout(() => initSignaturePad(), 50);
    updateTotals();
    if (typeof applyPDFStylePreferences === 'function') {
      applyPDFStylePreferences(document.getElementById('doc'));
    }
  }
  if (typeof applyTranslations === 'function') applyTranslations();
  setTimeout(() => document.querySelectorAll('.auto-expand').forEach(el => autoExpand(el)), 50);
}

// --- VAT & Anticipo Logic ---
function setIva(v) {
  ivaRate = parseFloat(v);
  if (isNaN(ivaRate)) ivaRate = 21;
  
  const prof = getProfile();
  const rateA = prof.ivaRateA !== undefined ? prof.ivaRateA : 10;
  const rateB = prof.ivaRateB !== undefined ? prof.ivaRateB : 21;
  
  document.getElementById('btn-iva-a').classList.toggle('active', ivaRate === rateA);
  document.getElementById('btn-iva-b').classList.toggle('active', ivaRate === rateB);
  
  updateTotals();
  queueDraftSave();
}

function setAnticipo(val, fromInput = false, updateText = true) {
  let v = parseInt(val);
  if (isNaN(v)) v = 0; if (v < 0) v = 0; if (v > 100) v = 100;
  anticipoRate = v;
  document.querySelectorAll('.anticipo-btn').forEach(btn => btn.classList.remove('active'));
  const btn = document.getElementById(`ant-${v}`);
  if (btn) btn.classList.add('active');
  if (!fromInput) document.getElementById('f-anticipo-val').value = v;
  if (updateText && currentDocMode === 'presupuesto') {
    const ta = document.getElementById('f-cond-pres');
    ta.value = getGeneratedCondPres(v);
    autoExpand(ta);
  }
  updateTotals();
  queueDraftSave();
}

// --- Partidas Logic (With Drag & Drop Idea A) ---
// Autocomplete logic for partidas
let cachedProductos = null;

async function handlePartidaAutocomplete(input, index) {
  if (cachedProductos === null) {
    cachedProductos = await getAllProductosFromDB();
  }
  
  const val = input.value.toLowerCase();
  let suggestionsContainer = input.parentElement.querySelector('.autocomplete-suggestions');
  
  if (!suggestionsContainer) {
    suggestionsContainer = document.createElement('div');
    suggestionsContainer.className = 'autocomplete-suggestions';
    suggestionsContainer.style.position = 'absolute';
    suggestionsContainer.style.top = '100%';
    suggestionsContainer.style.left = '0';
    suggestionsContainer.style.right = '0';
    suggestionsContainer.style.background = 'var(--bg-card)';
    suggestionsContainer.style.border = '1px solid var(--primary)';
    suggestionsContainer.style.borderRadius = '8px';
    suggestionsContainer.style.zIndex = '100';
    suggestionsContainer.style.maxHeight = '150px';
    suggestionsContainer.style.overflowY = 'auto';
    suggestionsContainer.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)';
    input.parentElement.appendChild(suggestionsContainer);
  }
  
  if (!val || val.length < 2) {
    suggestionsContainer.innerHTML = '';
    suggestionsContainer.style.display = 'none';
    return;
  }
  
  const matches = cachedProductos.filter(p => p.desc.toLowerCase().includes(val) || (p.ref && p.ref.toLowerCase().includes(val)));
  
  if (matches.length === 0) {
    suggestionsContainer.innerHTML = '';
    suggestionsContainer.style.display = 'none';
    return;
  }
  
  suggestionsContainer.innerHTML = '';
  matches.forEach(m => {
    const item = document.createElement('div');
    item.style.padding = '8px 12px';
    item.style.cursor = 'pointer';
    item.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
    item.style.fontSize = '12px';
    item.style.color = 'var(--text-main)';
    const unidad = (m.unidad || (m.tipo === 'servicio' ? 'h' : 'uds')).trim();
    item.innerHTML = `<strong>${m.ref ? m.ref+' - ' : ''}</strong>${m.desc} <span style="float:right; color:var(--primary); font-weight:bold;">${parseFloat(m.precio).toFixed(2)}€ <span style="font-size:11px; font-weight:600; color:var(--text-dim);">/ ${unidad}</span></span>`;
    
    item.onmousedown = () => {
      partidas[index].desc = m.desc;
      partidas[index].precio = m.precio;
      partidas[index].unidad = unidad;
      partidas[index].iva = m.iva;
      input.value = m.desc;
      suggestionsContainer.style.display = 'none';
      updateTotals();
      renderPartidas();
    };
    
    item.onmouseenter = () => item.style.background = 'rgba(212, 175, 55, 0.1)';
    item.onmouseleave = () => item.style.background = 'transparent';
    
    suggestionsContainer.appendChild(item);
  });
  suggestionsContainer.style.display = 'block';
}

function renderPartidas() {
  const c = document.getElementById('partidas-container');
  if (!c) return;
  c.innerHTML = '';
  const prof = getProfile();
  const rateA = prof.ivaRateA !== undefined ? prof.ivaRateA : 10;
  const rateB = prof.ivaRateB !== undefined ? prof.ivaRateB : 21;

  partidas.forEach((p, i) => {
    const row = document.createElement('div');
    row.className = 'partida-row';
    row.dataset.index = i;
    
    // HTML5 Drag & Drop handlers
    row.addEventListener('dragstart', handleDragStart);
    row.addEventListener('dragover', handleDragOver);
    row.addEventListener('dragenter', handleDragEnter);
    row.addEventListener('dragleave', handleDragLeave);
    row.addEventListener('drop', handleDrop);

    const isCustom = [rateA, rateB, 4, 0].indexOf(p.iva) === -1;

    const hasSub = p.subpartidas && p.subpartidas.length > 0;
    let sumPrecio = 0;
    if (hasSub) {
      p.subpartidas.forEach(sub => {
        sumPrecio += getLineNetSubtotal(sub);
      });
      sumPrecio = Math.round((sumPrecio + Number.EPSILON) * 100) / 100;
    }
    const pInfo = typeof calcLinePricingDetails === 'function'
      ? calcLinePricingDetails(p)
      : { hasDiscount: false, net: getLineNetSubtotal(p), discountAmt: 0 };
    const partidaNet = hasSub ? sumPrecio : pInfo.net;
    const pDtoBadge = (pInfo.hasDiscount && typeof formatLineDiscountLabel === 'function')
      ? formatLineDiscountLabel(p)
      : '';
    const pDtoMode = p.dtoType === 'eur' ? 'eur' : '%';
    const pDtoNum = parseFloat(String(p.dto !== undefined && p.dto !== null ? p.dto : '').replace(',', '.').replace(/[^0-9.-]/g, '')) || 0;
    const pDtoDisplay = pDtoNum > 0
      ? (Number.isInteger(pDtoNum) ? String(pDtoNum) : String(pDtoNum).replace('.', ','))
      : '';

    const currentUnit = p.unidad || 'uds';
    const visMode = p.pdfVisibility === 'prorate'
      ? 'prorate'
      : ((hasSub && p.pdfVisibility === 'summary') ? 'summary' : 'visible');
    if (visMode !== 'visible') {
      row.classList.add('is-pdf-' + visMode);
    }
    const visBtnIcon = visMode === 'visible' ? '#ag-icon-eye' : '#ag-icon-eye-off';
    const visBtnLabel = visMode === 'prorate' ? 'Prorratear' : (visMode === 'summary' ? 'Solo total' : 'Visible');
    const visBtnTitle = hasSub
      ? 'Cambiar visibilidad en PDF (Visible completa → Solo total capítulo → Prorrateada en el resto)'
      : 'Cambiar visibilidad en PDF (Visible → Oculta y prorrateada en líneas visibles del mismo IVA)';
    const visBtnClass = visMode === 'visible'
      ? 'partida-action-btn--neutral'
      : (visMode === 'summary' ? 'is-summary' : 'is-prorate');

    row.innerHTML = `
      <div class="partida-top" style="position:relative;">
        <div class="drag-handle" style="cursor: move;">≡</div>
        <textarea class="desc auto-expand" rows="1" placeholder="Descripción de la tarea..." 
          oninput="partidas[${i}].desc=this.value; handlePartidaAutocomplete(this, ${i}); updateTotals()"
          onblur="setTimeout(() => { const s = this.parentElement.querySelector('.autocomplete-suggestions'); if(s) s.style.display = 'none'; }, 200)">${esc(p.desc)}</textarea>
      </div>
      ${visMode === 'prorate' ? `
      <div class="partida-vis-banner is-prorate">
        <span>🪄 <strong>Oculta en PDF:</strong> este importe se prorratea automáticamente entre las líneas visibles del mismo IVA.</span>
      </div>` : ''}
      <div class="partida-bottom">
        <div class="input-subfield input-subfield--cant">
          <label>Cant.</label>
          <input type="number" class="cant" placeholder="1" value="${hasSub ? '1' : (p.cant !== undefined && p.cant !== null ? p.cant : '')}" ${hasSub ? 'disabled' : `oninput="partidas[${i}].cant=this.value;updateTotals()"`}/>
        </div>
        <div class="input-subfield input-subfield--unidad">
          <label>Ud.</label>
          <select class="unidad-select" ${hasSub ? 'disabled' : ''} data-prev-val="${esc(currentUnit)}" onchange="if(typeof handleUnitSelectChange === 'function'){ handleUnitSelectChange(this, (v) => { partidas[${i}].unidad=v; updateTotals(); queueDraftSave(); }); } else { partidas[${i}].unidad=this.value; updateTotals(); queueDraftSave(); }">
            ${typeof renderUnitOptionsHtml === 'function' ? renderUnitOptionsHtml(currentUnit, true) : `<option value="${esc(currentUnit)}">${esc(currentUnit)}</option>`}
          </select>
        </div>
        <div class="input-subfield input-subfield--precio">
          <label>Precio (€)</label>
          <div class="ag-affix-field ${hasSub ? 'is-disabled' : ''}">
            <input type="number" class="precio" placeholder="0,00" value="${hasSub ? sumPrecio.toFixed(2) : p.precio}" ${hasSub ? 'disabled' : `oninput="partidas[${i}].precio=this.value;updateTotals()"`}/>
            <span class="ag-affix-suffix" aria-hidden="true">€</span>
          </div>
        </div>
        <div class="input-subfield input-subfield--dto" ${hasSub ? 'style="display:none;"' : ''}>
          <label>Dto.</label>
          <div class="ag-dto-field" data-dto-wrap="p-${i}">
            <input type="text" inputmode="decimal" class="dto" placeholder="0" value="${esc(pDtoDisplay)}"
              oninput="handlePartidaDiscountInput(this, ${i})"
              onblur="handlePartidaDiscountBlur(this, ${i})"
              aria-label="Descuento de la partida"/>
            <div class="ag-dto-mode" role="group" aria-label="Tipo de descuento">
              <button type="button" class="ag-dto-mode-btn ${pDtoMode === '%' ? 'active' : ''}" data-dto-mode="%" aria-pressed="${pDtoMode === '%' ? 'true' : 'false'}" onclick="setPartidaDiscountMode(${i}, '%')" title="Descuento en porcentaje (%)">%</button>
              <button type="button" class="ag-dto-mode-btn ${pDtoMode === 'eur' ? 'active' : ''}" data-dto-mode="eur" aria-pressed="${pDtoMode === 'eur' ? 'true' : 'false'}" onclick="setPartidaDiscountMode(${i}, 'eur')" title="Descuento en euros (€)">€</button>
            </div>
          </div>
        </div>
        <div class="input-subfield input-subfield--iva" ${hasSub ? 'style="display:none;"' : ''}>
          <label>IVA (%)</label>
          <select class="iva-select" onchange="const val=this.value; if(val==='custom'){ const m=prompt('Introduce el tipo de IVA manual (%):',''); if(m!==null && !isNaN(parseInt(m))){ partidas[${i}].iva=parseInt(m); }else{ this.value=partidas[${i}].iva; } }else{ partidas[${i}].iva=parseInt(val); } updateTotals(); renderPartidas(); queueDraftSave();">
            <option value="${rateA}" ${p.iva === rateA ? 'selected' : ''}>${rateA}%</option>
            <option value="${rateB}" ${p.iva === rateB ? 'selected' : ''}>${rateB}%</option>
            <option value="4" ${p.iva === 4 ? 'selected' : ''}>4%</option>
            <option value="0" ${p.iva === 0 ? 'selected' : ''}>0%</option>
            <option value="custom" ${isCustom ? 'selected' : ''}>${isCustom ? p.iva + '%' : 'Manual...'}</option>
          </select>
        </div>
        ${!hasSub ? `
        <div class="partida-subtotal-chip ${pInfo.hasDiscount ? 'is-discounted' : ''}" data-partida-subtotal-wrap="${i}" title="Subtotal neto de línea (Base Imponible)">
          <div class="partida-subtotal-top">
            <span class="partida-subtotal-label" data-i18n="line_subtotal_label">Subtotal</span>
            <span class="partida-dto-pill" data-partida-dto-idx="${i}" style="${pInfo.hasDiscount ? '' : 'display:none;'}">${esc(pDtoBadge)}</span>
          </div>
          <strong class="partida-subtotal-val" data-partida-subtotal-idx="${i}">${eur(partidaNet)} €</strong>
        </div>
        ` : ''}
        <div class="partida-actions">
          ${partidas.length > 1 ? `<button type="button" class="del-btn partida-action-btn partida-action-btn--danger" onclick="removePartida(${i})" title="Borrar partida"><svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-trash"/></svg> <span class="txt-large">Borrar</span></button>` : ''}
          <button type="button" class="add-sub-btn partida-action-btn partida-action-btn--vis ${visBtnClass}" data-partida-vis-idx="${i}" data-vis-mode="${visMode}" onclick="cyclePartidaPdfVisibility(${i})" title="${visBtnTitle}">
            <svg class="ag-icon ag-icon-xs"><use href="${visBtnIcon}"/></svg> <span class="txt-large">${visBtnLabel}</span>
          </button>
          <button type="button" class="add-sub-btn partida-action-btn partida-action-btn--neutral" onclick="addSubPartida(${i})" title="Añadir sub-partida">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-plus"/></svg> <span class="txt-large">Sub-partida</span>
          </button>
          <button type="button" class="add-sub-btn partida-action-btn partida-action-btn--catalog" onclick="openProductPickerModal('subpartida', ${i})" title="Añadir sub-partida desde catálogo">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-package"/></svg> <span class="txt-large">+ Catálogo</span>
          </button>
        </div>
      </div>
      ${hasSub ? `
      <div class="subpartidas-container">
        <div class="subpartidas-header">
          <span class="subpartidas-header-title">Sub-partidas desglosadas</span>
          ${visMode === 'summary' ? `<span class="partida-vis-badge is-summary">📦 En PDF: Solo título + total</span>` : ''}
          <div class="subpartidas-chapter-chip" data-partida-subtotal-wrap="${i}">
            <span class="subpartidas-chapter-label" data-chapter-count-idx="${i}">Subtotal capítulo (${p.subpartidas.length} ${p.subpartidas.length === 1 ? 'sub-partida' : 'sub-partidas'}):</span>
            <strong class="partida-subtotal-val" data-partida-subtotal-idx="${i}">${eur(sumPrecio)} €</strong>
          </div>
        </div>
        ${p.subpartidas.map((sub, j) => {
          const isSubCustom = [rateA, rateB, 4, 0].indexOf(sub.iva) === -1;
          const currentSubUnit = sub.unidad || 'uds';
          const sInfo = typeof calcLinePricingDetails === 'function'
            ? calcLinePricingDetails(sub)
            : { hasDiscount: false, net: getLineNetSubtotal(sub), discountAmt: 0 };
          const subNet = sInfo.net;
          const subDtoBadge = (sInfo.hasDiscount && typeof formatLineDiscountLabel === 'function')
            ? formatLineDiscountLabel(sub)
            : '';
          const subDtoMode = sub.dtoType === 'eur' ? 'eur' : '%';
          const subDtoNum = parseFloat(String(sub.dto !== undefined && sub.dto !== null ? sub.dto : '').replace(',', '.').replace(/[^0-9.-]/g, '')) || 0;
          const subDtoDisplay = subDtoNum > 0
            ? (Number.isInteger(subDtoNum) ? String(subDtoNum) : String(subDtoNum).replace('.', ','))
            : '';
          return `
            <div class="subpartida-row">
              <textarea class="desc auto-expand" rows="1" placeholder="Descripción sub-partida..." oninput="partidas[${i}].subpartidas[${j}].desc=this.value; updateTotals()">${esc(sub.desc)}</textarea>
              <div class="input-subfield input-subfield--cant">
                <label>Cant.</label>
                <input type="number" class="cant" placeholder="1" value="${sub.cant !== undefined && sub.cant !== null ? sub.cant : ''}" oninput="partidas[${i}].subpartidas[${j}].cant=this.value; updateTotals();"/>
              </div>
              <div class="input-subfield input-subfield--unidad">
                <label>Ud.</label>
                <select class="unidad-select" data-prev-val="${esc(currentSubUnit)}" onchange="if(typeof handleUnitSelectChange === 'function'){ handleUnitSelectChange(this, (v) => { partidas[${i}].subpartidas[${j}].unidad=v; updateTotals(); queueDraftSave(); }); } else { partidas[${i}].subpartidas[${j}].unidad=this.value; updateTotals(); queueDraftSave(); }">
                  ${typeof renderUnitOptionsHtml === 'function' ? renderUnitOptionsHtml(currentSubUnit, true) : `<option value="${esc(currentSubUnit)}">${esc(currentSubUnit)}</option>`}
                </select>
              </div>
              <div class="input-subfield input-subfield--precio">
                <label>Precio (€)</label>
                <div class="ag-affix-field ag-affix-field--sm">
                  <input type="number" class="precio" placeholder="0,00" value="${sub.precio}" oninput="partidas[${i}].subpartidas[${j}].precio=this.value; updateTotals();"/>
                  <span class="ag-affix-suffix" aria-hidden="true">€</span>
                </div>
              </div>
              <div class="input-subfield input-subfield--dto">
                <label>Dto.</label>
                <div class="ag-dto-field ag-dto-field--sm" data-dto-wrap="s-${i}-${j}">
                  <input type="text" inputmode="decimal" class="dto" placeholder="0" value="${esc(subDtoDisplay)}"
                    oninput="handlePartidaDiscountInput(this, ${i}, ${j})"
                    onblur="handlePartidaDiscountBlur(this, ${i}, ${j})"
                    aria-label="Descuento de la sub-partida"/>
                  <div class="ag-dto-mode" role="group" aria-label="Tipo de descuento">
                    <button type="button" class="ag-dto-mode-btn ${subDtoMode === '%' ? 'active' : ''}" data-dto-mode="%" aria-pressed="${subDtoMode === '%' ? 'true' : 'false'}" onclick="setPartidaDiscountMode(${i}, '%', ${j})" title="Descuento en porcentaje (%)">%</button>
                    <button type="button" class="ag-dto-mode-btn ${subDtoMode === 'eur' ? 'active' : ''}" data-dto-mode="eur" aria-pressed="${subDtoMode === 'eur' ? 'true' : 'false'}" onclick="setPartidaDiscountMode(${i}, 'eur', ${j})" title="Descuento en euros (€)">€</button>
                  </div>
                </div>
              </div>
              <div class="input-subfield input-subfield--iva">
                <label>IVA (%)</label>
                <select class="iva-select" onchange="const val=this.value; if(val==='custom'){ const m=prompt('Introduce el tipo de IVA manual (%):',''); if(m!==null && !isNaN(parseInt(m))){ partidas[${i}].subpartidas[${j}].iva=parseInt(m); }else{ this.value=partidas[${i}].subpartidas[${j}].iva; } }else{ partidas[${i}].subpartidas[${j}].iva=parseInt(val); } updateTotals(); renderPartidas(); queueDraftSave();">
                  <option value="${rateA}" ${sub.iva === rateA ? 'selected' : ''}>${rateA}%</option>
                  <option value="${rateB}" ${sub.iva === rateB ? 'selected' : ''}>${rateB}%</option>
                  <option value="4" ${sub.iva === 4 ? 'selected' : ''}>4%</option>
                  <option value="0" ${sub.iva === 0 ? 'selected' : ''}>0%</option>
                  <option value="custom" ${isSubCustom ? 'selected' : ''}>${isSubCustom ? sub.iva + '%' : 'Manual...'}</option>
                </select>
              </div>
              <div class="subpartida-subtotal-chip ${sInfo.hasDiscount ? 'is-discounted' : ''}" data-subpartida-subtotal-wrap="${i}-${j}" title="Subtotal neto de sub-partida (Base)">
                <div class="partida-subtotal-top">
                  <span class="subpartida-subtotal-label" data-i18n="line_subtotal_label">Subtotal</span>
                  <span class="partida-dto-pill" data-subpartida-dto="${i}-${j}" style="${sInfo.hasDiscount ? '' : 'display:none;'}">${esc(subDtoBadge)}</span>
                </div>
                <strong class="subpartida-subtotal-val" data-subpartida-subtotal="${i}-${j}" data-partida-idx="${i}" data-subpartida-idx="${j}">${eur(subNet)} €</strong>
              </div>
              <button type="button" class="del-btn partida-action-btn partida-action-btn--danger subpartida-del-btn" onclick="removeSubPartida(${i}, ${j})" title="Borrar sub-partida">
                <svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-trash"/></svg>
              </button>
            </div>
          `;
        }).join('')}
      </div>
      ` : ''}
    `;
    c.appendChild(row);
  });
  if (typeof restorePartidasSumMode === 'function') {
    restorePartidasSumMode();
  }
  if (typeof updatePartidasLiveSummary === 'function') {
    updatePartidasLiveSummary();
  }
  if (typeof evaluateEditorPricingGuardrail === 'function') {
    evaluateEditorPricingGuardrail();
  }
  setTimeout(() => document.querySelectorAll('.desc.auto-expand').forEach(el => autoExpand(el)), 50);
}

let dragIndex = -1;
function handleDragStart(e) {
  dragIndex = parseInt(this.dataset.index);
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', dragIndex);
  this.classList.add('dragging');
}
function handleDragOver(e) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; return false; }
function handleDragEnter(e) { this.classList.add('over'); }
function handleDragLeave(e) { this.classList.remove('over'); }
function handleDrop(e) {
  e.stopPropagation();
  const targetIndex = parseInt(this.dataset.index);
  if (dragIndex !== targetIndex && dragIndex !== -1) {
    const moved = partidas.splice(dragIndex, 1)[0];
    partidas.splice(targetIndex, 0, moved);
    renderPartidas();
    updateTotals();
    queueDraftSave();
  }
  this.classList.remove('over');
  return false;
}
document.addEventListener('dragend', () => {
  document.querySelectorAll('.partida-row').forEach(r => { r.classList.remove('dragging'); r.classList.remove('over'); });
});

function addPartida() {
  partidas.push({desc:'', cant:1, unidad:'uds', precio:'', dto:'', dtoType:'%', iva: ivaRate});
  renderPartidas();
  updateTotals();
  const content = document.querySelector('.app-content');
  if (content) setTimeout(() => content.scrollTo({ top: content.scrollHeight, behavior: 'smooth' }), 50);
  queueDraftSave();
}
function removePartida(i) {
  partidas.splice(i, 1);
  renderPartidas();
  updateTotals();
  queueDraftSave();
}

function addSubPartida(i) {
  if (!partidas[i].subpartidas) {
    partidas[i].subpartidas = [];
  }
  const prof = getProfile();
  const rateB = prof.ivaRateB !== undefined ? prof.ivaRateB : 21;
  partidas[i].subpartidas.push({desc:'', cant:1, unidad:'uds', precio:'', dto:'', dtoType:'%', iva: rateB});
  renderPartidas();
  updateTotals();
  queueDraftSave();
}

function removeSubPartida(i, j) {
  if (partidas[i].subpartidas) {
    partidas[i].subpartidas.splice(j, 1);
    if (partidas[i].subpartidas.length === 0) {
      delete partidas[i].subpartidas;
      if (partidas[i].pdfVisibility === 'summary') {
        partidas[i].pdfVisibility = 'visible';
      }
    }
  }
  renderPartidas();
  updateTotals();
  queueDraftSave();
}

function cyclePartidaPdfVisibility(i) {
  if (!Array.isArray(partidas) || !partidas[i]) return;
  const p = partidas[i];
  const hasSub = Array.isArray(p.subpartidas) && p.subpartidas.length > 0;
  const current = p.pdfVisibility === 'prorate'
    ? 'prorate'
    : ((hasSub && p.pdfVisibility === 'summary') ? 'summary' : 'visible');
  const order = hasSub ? ['visible', 'summary', 'prorate'] : ['visible', 'prorate'];
  const next = order[(order.indexOf(current) + 1) % order.length];
  p.pdfVisibility = next;

  renderPartidas();
  updateTotals();
  queueDraftSave();

  if (typeof showToast === 'function') {
    const msgs = {
      visible: '👁️ En PDF: Partida visible completa',
      summary: '📦 En PDF: Solo título y total del capítulo',
      prorate: '🪄 En PDF: Partida oculta y prorrateada entre líneas visibles'
    };
    showToast(msgs[next] || msgs.visible);
  }
}
if (typeof window !== 'undefined') {
  window.cyclePartidaPdfVisibility = cyclePartidaPdfVisibility;
}

function getTargetPartidaItem(i, j = null) {
  if (!Array.isArray(partidas) || !partidas[i]) return null;
  if (j !== null && j !== undefined) {
    return (partidas[i].subpartidas && partidas[i].subpartidas[j]) ? partidas[i].subpartidas[j] : null;
  }
  return partidas[i];
}

function syncDiscountToggleButtonsUI(wrap, mode) {
  if (!wrap) return;
  wrap.querySelectorAll('.ag-dto-mode-btn').forEach(btn => {
    const isAct = btn.dataset.dtoMode === mode;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
  });
}

function handlePartidaDiscountInput(inputEl, i, j = null) {
  const item = getTargetPartidaItem(i, j);
  if (!item || !inputEl) return;
  const rawVal = inputEl.value;
  if (!String(rawVal || '').trim()) {
    delete inputEl.dataset.modeLocked;
  }
  const locked = inputEl.dataset.modeLocked === 'true';
  const parsed = typeof parseDiscountRawInput === 'function'
    ? parseDiscountRawInput(rawVal, item.dtoType || '%', locked)
    : { dto: Math.abs(parseFloat(String(rawVal).replace(',', '.')) || 0), dtoType: String(rawVal).includes('€') ? 'eur' : (String(rawVal).trim().startsWith('-') && !String(rawVal).includes('%') && !locked ? 'eur' : (item.dtoType || '%')) };

  item.dto = parsed.dto > 0 ? parsed.dto : '';
  item.dtoType = parsed.dtoType;
  syncDiscountToggleButtonsUI(inputEl.closest('.ag-dto-field'), item.dtoType);
  updateTotals();
  queueDraftSave();
}

function handlePartidaDiscountBlur(inputEl, i, j = null) {
  const item = getTargetPartidaItem(i, j);
  if (!item || !inputEl) return;
  const valNum = parseFloat(item.dto);
  if (!isNaN(valNum) && valNum > 0) {
    inputEl.value = Number.isInteger(valNum) ? String(valNum) : String(valNum).replace('.', ',');
  } else {
    inputEl.value = '';
    item.dto = '';
    delete inputEl.dataset.modeLocked;
  }
  updateTotals();
}

function setPartidaDiscountMode(i, mode, j = null) {
  const item = getTargetPartidaItem(i, j);
  if (!item) return;
  const validMode = mode === 'eur' ? 'eur' : '%';
  item.dtoType = validMode;
  const wrapSelector = (j !== null && j !== undefined) ? `[data-dto-wrap="s-${i}-${j}"]` : `[data-dto-wrap="p-${i}"]`;
  const wrap = document.querySelector(wrapSelector);
  if (wrap) {
    const inp = wrap.querySelector('input.dto');
    if (inp) {
      inp.dataset.modeLocked = 'true';
      const cleaned = String(inp.value || '').replace(/[%€]/g, '').trim();
      if (cleaned !== inp.value) inp.value = cleaned;
    }
    syncDiscountToggleButtonsUI(wrap, validMode);
  }
  updateTotals();
  queueDraftSave();
}

// --- Photo Logic ---
function loadFoto(input) {
  const file = input.files[0]; 
  if(!file) return;
  const r = new FileReader();
  r.onload = e => {
    fotoDataUrl = e.target.result;
    document.getElementById('foto-preview-img').src = fotoDataUrl;
    document.getElementById('foto-preview-wrap').style.display = 'flex';
    document.getElementById('foto-label').innerHTML = '<svg class="ag-icon ag-icon-xs ag-icon-success"><use href="#ag-icon-check"/></svg> Imagen cargada';
    queueDraftSave();
  };
  r.readAsDataURL(file);
}
function quitarFoto() {
  fotoDataUrl = null;
  document.getElementById('foto-input').value = '';
  document.getElementById('foto-preview-wrap').style.display = 'none';
  document.getElementById('foto-label').innerHTML = '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-camera"/></svg> Subir imagen';
  queueDraftSave();
}

// --- Live Totals & Dual Live Summary (#tab-partidas) ---
const PARTIDAS_SUM_MODE_STORAGE_KEY = 'autogest_partidas_sum_mode';

function hasQuantity(p) {
  return p.cant !== undefined && p.cant !== null && String(p.cant).trim() !== '' && !isNaN(parseFloat(p.cant));
}

if (typeof window !== 'undefined' && typeof window.getLineNetSubtotal !== 'function') {
  window.getLineNetSubtotal = function(item) {
    if (!item) return 0;
    const price = parseFloat(item.precio) || 0;
    const raw = hasQuantity(item) ? (parseFloat(item.cant) * price) : price;
    return Math.round((raw + Number.EPSILON) * 100) / 100;
  };
}

function getPartidasSumMode() {
  try {
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(PARTIDAS_SUM_MODE_STORAGE_KEY) : null;
    if (stored === 'inline' || stored === 'sticky') return stored;
  } catch (e) {}
  return 'sticky';
}

function applyPartidasSumModeUI(mode) {
  const validMode = mode === 'inline' ? 'inline' : 'sticky';
  const box = document.getElementById('partidas-live-summary');
  if (box) {
    box.setAttribute('data-sum-mode', validMode);
    box.classList.toggle('is-sticky', validMode === 'sticky');
    box.classList.toggle('is-inline', validMode === 'inline');
  }
  const btnSticky = document.getElementById('pls-mode-sticky');
  const btnInline = document.getElementById('pls-mode-inline');
  if (btnSticky) {
    const isSticky = validMode === 'sticky';
    btnSticky.classList.toggle('active', isSticky);
    btnSticky.setAttribute('aria-pressed', isSticky ? 'true' : 'false');
  }
  if (btnInline) {
    const isInline = validMode === 'inline';
    btnInline.classList.toggle('active', isInline);
    btnInline.setAttribute('aria-pressed', isInline ? 'true' : 'false');
  }
}

function setPartidasSumMode(mode) {
  const validMode = mode === 'inline' ? 'inline' : 'sticky';
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PARTIDAS_SUM_MODE_STORAGE_KEY, validMode);
    }
  } catch (e) {}
  applyPartidasSumModeUI(validMode);
  return validMode;
}

function restorePartidasSumMode() {
  const mode = getPartidasSumMode();
  applyPartidasSumModeUI(mode);
  return mode;
}

function togglePartidasIvaBreakdown() {
  const el = document.getElementById('pls-iva-breakdown');
  if (!el || !el.innerHTML.trim()) return;
  el.style.display = el.style.display === 'none' ? 'flex' : 'none';
}

function updatePartidasLiveSummary(precalculatedTotals = null) {
  const totalsObj = precalculatedTotals || calcTotals();
  const { bruto, ivaAmt, reagpCompensacionRate, reagpCompensacionAmt, irpfAmt, total, ivaGroups, totalDiscountAmt, discountSummary } = totalsObj;

  const plsBase = document.getElementById('pls-base');
  if (plsBase && typeof eur === 'function') plsBase.textContent = eur(bruto) + ' €';

  const plsRowDto = document.getElementById('pls-row-dto');
  if (plsRowDto) {
    const dtoAmt = parseFloat(totalDiscountAmt) || 0;
    if (dtoAmt > 0) {
      plsRowDto.style.display = 'flex';
      const plsDtoLbl = document.getElementById('pls-dto-label');
      if (plsDtoLbl) {
        const effPct = discountSummary && discountSummary.effectivePct > 0 ? ` (${discountSummary.effectivePct}%)` : '';
        plsDtoLbl.textContent = `Descuento${effPct}`;
      }
      const plsDto = document.getElementById('pls-dto');
      if (plsDto && typeof eur === 'function') plsDto.textContent = `- ${eur(dtoAmt)} €`;
    } else {
      plsRowDto.style.display = 'none';
    }
  }

  const groupKeys = Object.keys(ivaGroups || {});
  const rates = groupKeys.map(r => r + '%').join(' + ');
  const plsIvaLabel = document.getElementById('pls-iva-label');
  if (plsIvaLabel) plsIvaLabel.textContent = `IVA (${rates})`;
  const plsIva = document.getElementById('pls-iva');
  if (plsIva && typeof eur === 'function') plsIva.textContent = eur(ivaAmt) + ' €';

  const breakdownEl = document.getElementById('pls-iva-breakdown');
  if (breakdownEl && typeof eur === 'function') {
    if (groupKeys.length > 1) {
      const chips = groupKeys.map(rate => {
        const rawBase = ivaGroups[rate] || 0;
        const rBase = Math.round((rawBase + Number.EPSILON) * 100) / 100;
        const rIva = Math.round((rBase * parseFloat(rate) / 100 + Number.EPSILON) * 100) / 100;
        return `<span class="pls-iva-chip">Base ${rate}%: <strong>${eur(rBase)} €</strong> · IVA: <strong>${eur(rIva)} €</strong></span>`;
      }).join('');
      breakdownEl.innerHTML = chips;
    } else {
      breakdownEl.innerHTML = '';
      breakdownEl.style.display = 'none';
    }
  }

  const plsRowIrpf = document.getElementById('pls-row-irpf');
  if (plsRowIrpf) {
    if (irpfRate > 0) {
      plsRowIrpf.style.display = 'flex';
      const plsIrpfLabel = document.getElementById('pls-irpf-label');
      if (plsIrpfLabel) plsIrpfLabel.textContent = `Retención IRPF (${irpfRate}%)`;
      const plsIrpf = document.getElementById('pls-irpf');
      if (plsIrpf && typeof eur === 'function') plsIrpf.textContent = `- ${eur(irpfAmt)} €`;
    } else {
      plsRowIrpf.style.display = 'none';
    }
  }

  const plsRowReagp = document.getElementById('pls-row-reagp');
  if (plsRowReagp) {
    if (reagpCompensacionAmt > 0) {
      plsRowReagp.style.display = 'flex';
      const plsReagpLabel = document.getElementById('pls-reagp-label');
      if (plsReagpLabel) plsReagpLabel.textContent = `Compensación REAGP (+${reagpCompensacionRate}%)`;
      const plsReagp = document.getElementById('pls-reagp');
      if (plsReagp && typeof eur === 'function') plsReagp.textContent = `+ ${eur(reagpCompensacionAmt)} €`;
    } else {
      plsRowReagp.style.display = 'none';
    }
  }

  const plsTotal = document.getElementById('pls-total');
  if (plsTotal && typeof eur === 'function') {
    plsTotal.textContent = eur(total) + ' €';
    plsTotal.classList.toggle('is-negative', total < 0);
  }

  const zeroBadge = document.getElementById('pls-zero-badge');
  if (zeroBadge) {
    let effectiveCount = 0;
    let zeroLinesCount = 0;
    (partidas || []).forEach(p => {
      if (p && p.subpartidas && p.subpartidas.length > 0) {
        effectiveCount += p.subpartidas.length;
      } else if (p) {
        effectiveCount++;
      }
    });
    (partidas || []).forEach(p => {
      if (p && p.subpartidas && p.subpartidas.length > 0) {
        p.subpartidas.forEach(sub => {
          const net = getLineNetSubtotal(sub);
          const hasDesc = String((sub && sub.desc) || '').trim().length > 0;
          if (Math.abs(net) < 0.005 && (hasDesc || effectiveCount > 1)) {
            zeroLinesCount++;
          }
        });
      } else if (p) {
        const net = getLineNetSubtotal(p);
        const hasDesc = String(p.desc || '').trim().length > 0;
        if (Math.abs(net) < 0.005 && (hasDesc || effectiveCount > 1)) {
          zeroLinesCount++;
        }
      }
    });
    if (zeroLinesCount > 0) {
      zeroBadge.textContent = `${zeroLinesCount} ${zeroLinesCount === 1 ? 'línea en 0 €' : 'líneas en 0 €'}`;
      zeroBadge.style.display = 'inline-flex';
    } else {
      zeroBadge.style.display = 'none';
    }
  }
}

window.handlePartidaDiscountInput = handlePartidaDiscountInput;
window.handlePartidaDiscountBlur = handlePartidaDiscountBlur;
window.setPartidaDiscountMode = setPartidaDiscountMode;
window.getPartidasSumMode = getPartidasSumMode;
window.setPartidasSumMode = setPartidasSumMode;
window.restorePartidasSumMode = restorePartidasSumMode;
window.togglePartidasIvaBreakdown = togglePartidasIvaBreakdown;
window.updatePartidasLiveSummary = updatePartidasLiveSummary;

function calcTotals() {
  const ivaGroups = {};
  const addItemGroup = (item) => {
    const base = getLineNetSubtotal(item);
    const rate = item.iva !== undefined ? item.iva : ivaRate;
    if (!ivaGroups[rate]) {
      ivaGroups[rate] = 0;
    }
    ivaGroups[rate] += base;
  };

  partidas.forEach(p => {
    if (p.subpartidas && p.subpartidas.length > 0) {
      p.subpartidas.forEach(addItemGroup);
    } else {
      addItemGroup(p);
    }
  });
  
  let totalBruto = 0;
  let totalIvaAmt = 0;
  
  for (const [rate, base] of Object.entries(ivaGroups)) {
    const roundedBase = Math.round((base + Number.EPSILON) * 100) / 100;
    totalBruto += roundedBase;
    let groupIvaAmt = roundedBase * parseFloat(rate) / 100;
    groupIvaAmt = Math.round((groupIvaAmt + Number.EPSILON) * 100) / 100;
    totalIvaAmt += groupIvaAmt;
  }
  
  totalBruto = Math.round((totalBruto + Number.EPSILON) * 100) / 100;
  totalIvaAmt = Math.round((totalIvaAmt + Number.EPSILON) * 100) / 100;
  
  let irpfAmt = totalBruto * irpfRate / 100;
  irpfAmt = Math.round((irpfAmt + Number.EPSILON) * 100) / 100;

  const reagpEl = typeof document !== 'undefined' ? document.getElementById('f-reagp-rate') : null;
  const reagpCompensacionRate = reagpEl ? (parseFloat(reagpEl.value) || 0) : 0;
  const reagpCompensacionAmt = reagpCompensacionRate > 0
    ? Math.round((totalBruto * reagpCompensacionRate / 100 + Number.EPSILON) * 100) / 100
    : 0;

  const total = Math.round((totalBruto + totalIvaAmt + reagpCompensacionAmt - irpfAmt + Number.EPSILON) * 100) / 100;
  const discountSummary = typeof summarizePartidasDiscounts === 'function'
    ? summarizePartidasDiscounts(partidas)
    : { totalGross: totalBruto, totalDiscountAmt: 0, totalNet: totalBruto, effectivePct: 0, discountedLinesCount: 0, negativeNetLinesCount: 0 };

  return {
    bruto: totalBruto,
    ivaAmt: totalIvaAmt,
    reagpCompensacionRate,
    reagpCompensacionAmt,
    irpfAmt,
    total,
    ivaGroups,
    totalDiscountAmt: discountSummary.totalDiscountAmt,
    discountSummary
  };
}

function onExencionIvaChanged() {
  const select = document.getElementById('f-exencion-iva-tipo');
  const customWrap = document.getElementById('f-exencion-custom-wrap');
  const customInput = document.getElementById('f-exencion-custom-text');
  const preview = document.getElementById('f-exencion-preview');
  if (!select) return;

  select.dataset.userModified = 'true';
  const key = select.value;
  if (key === 'custom') {
    if (customWrap) customWrap.style.display = 'block';
  } else {
    if (customWrap) customWrap.style.display = 'none';
  }

  const clause = typeof JurisdictionEngine !== 'undefined'
    ? JurisdictionEngine.getVatExemptionClause(key, customInput ? customInput.value : '')
    : (key === 'custom' ? (customInput ? customInput.value : '') : '');

  if (preview) {
    if (clause) {
      preview.innerHTML = `<strong>Texto obligatorio en el PDF:</strong> "${esc(clause)}"`;
      preview.style.display = 'block';
    } else if (key === 'custom') {
      preview.innerHTML = `<em>Escribe el artículo o texto legal que aparecerá en el pie del PDF.</em>`;
      preview.style.display = 'block';
    } else {
      preview.style.display = 'none';
    }
  }

  queueDraftSave();
}

function updateExencionIvaUI(ivaGroups) {
  const container = document.getElementById('exencion-iva-container');
  if (!container) return;

  const hasZeroVat = ivaGroups && (ivaGroups['0'] !== undefined || ivaGroups[0] !== undefined);

  if (hasZeroVat) {
    container.style.display = 'block';
    const select = document.getElementById('f-exencion-iva-tipo');
    
    // Auto-sugerencia inteligente si el usuario no ha tocado el selector manualmente
    if (select && (!select.dataset.userModified || select.dataset.userModified === 'false')) {
      const dniVal = (document.getElementById('f-dni') ? document.getElementById('f-dni').value : '').trim().toUpperCase();
      const prof = getProfile();
      
      const isEuNif = /^(AT|BE|BG|CY|CZ|DE|DK|EE|EL|GR|FI|FR|HR|HU|IE|IT|LT|LU|LV|MT|NL|PL|PT|RO|SE|SI|SK)/.test(dniVal);
      if (isEuNif) {
        select.value = 'art25_intracomunitario';
      } else if (prof.actividadPrincipal && (prof.actividadPrincipal.toLowerCase().includes('sanit') || prof.actividadPrincipal.toLowerCase().includes('medic') || prof.actividadPrincipal.toLowerCase().includes('psicol') || prof.actividadPrincipal.toLowerCase().includes('salud'))) {
        select.value = 'art20_sanidad';
      } else if (prof.actividadPrincipal && (prof.actividadPrincipal.toLowerCase().includes('docen') || prof.actividadPrincipal.toLowerCase().includes('educa') || prof.actividadPrincipal.toLowerCase().includes('forma') || prof.actividadPrincipal.toLowerCase().includes('profesor') || prof.actividadPrincipal.toLowerCase().includes('curso'))) {
        select.value = 'art20_educacion';
      } else if (prof.epigrafeIAE && (prof.epigrafeIAE.startsWith('83') || prof.epigrafeIAE.startsWith('91'))) {
        select.value = 'art20_sanidad';
      } else if (prof.epigrafeIAE && (prof.epigrafeIAE.startsWith('93') || prof.epigrafeIAE.startsWith('82'))) {
        select.value = 'art20_educacion';
      } else {
        select.value = 'art20_general';
      }
    }
    onExencionIvaChanged();
  } else {
    container.style.display = 'none';
  }
}

function updateTotals() {
  const totalsObj = calcTotals();
  const {bruto, ivaAmt, reagpCompensacionRate, reagpCompensacionAmt, irpfAmt, total, ivaGroups, totalDiscountAmt, discountSummary} = totalsObj;
  
  try {
    const rows = document.querySelectorAll('#partidas-container .partida-row');
    partidas.forEach((p, i) => {
      const rowEl = rows[i] || document;
      if (p.subpartidas && p.subpartidas.length > 0) {
        let sumPrecio = 0;
        p.subpartidas.forEach((sub, j) => {
          const sInfo = typeof calcLinePricingDetails === 'function' ? calcLinePricingDetails(sub) : { hasDiscount: false, net: getLineNetSubtotal(sub) };
          const subNet = sInfo.net;
          sumPrecio += subNet;
          const subEl = rowEl.querySelector(`[data-subpartida-subtotal="${i}-${j}"]`) || document.querySelector(`[data-subpartida-subtotal="${i}-${j}"]`);
          if (subEl && typeof eur === 'function') {
            subEl.textContent = eur(subNet) + ' €';
          }
          const subWrapEl = rowEl.querySelector(`[data-subpartida-subtotal-wrap="${i}-${j}"]`) || document.querySelector(`[data-subpartida-subtotal-wrap="${i}-${j}"]`);
          const subDtoEl = rowEl.querySelector(`[data-subpartida-dto="${i}-${j}"]`) || document.querySelector(`[data-subpartida-dto="${i}-${j}"]`);
          if (subWrapEl) subWrapEl.classList.toggle('is-discounted', Boolean(sInfo.hasDiscount));
          if (subDtoEl) {
            if (sInfo.hasDiscount && typeof formatLineDiscountLabel === 'function') {
              subDtoEl.textContent = formatLineDiscountLabel(sub);
              subDtoEl.style.display = 'inline-block';
            } else {
              subDtoEl.textContent = '';
              subDtoEl.style.display = 'none';
            }
          }
        });
        sumPrecio = Math.round((sumPrecio + Number.EPSILON) * 100) / 100;
        if (rows[i]) {
          const parentPrecioInput = rows[i].querySelector('.partida-bottom .precio');
          if (parentPrecioInput) {
            parentPrecioInput.value = sumPrecio.toFixed(2);
          }
        }
        const capCountEl = rowEl.querySelector(`[data-chapter-count-idx="${i}"]`) || document.querySelector(`[data-chapter-count-idx="${i}"]`);
        if (capCountEl) {
          const n = p.subpartidas.length;
          capCountEl.textContent = `Subtotal capítulo (${n} ${n === 1 ? 'sub-partida' : 'sub-partidas'}):`;
        }
        const partSubEl = rowEl.querySelector(`[data-partida-subtotal-idx="${i}"]`) || document.querySelector(`[data-partida-subtotal-idx="${i}"]`);
        if (partSubEl && typeof eur === 'function') {
          partSubEl.textContent = eur(sumPrecio) + ' €';
        }
      } else {
        const pInfo = typeof calcLinePricingDetails === 'function' ? calcLinePricingDetails(p) : { hasDiscount: false, net: getLineNetSubtotal(p) };
        const partidaNet = pInfo.net;
        const partSubEl = rowEl.querySelector(`[data-partida-subtotal-idx="${i}"]`) || document.querySelector(`[data-partida-subtotal-idx="${i}"]`);
        if (partSubEl && typeof eur === 'function') {
          partSubEl.textContent = eur(partidaNet) + ' €';
        }
        const partWrapEl = rowEl.querySelector(`[data-partida-subtotal-wrap="${i}"]`) || document.querySelector(`[data-partida-subtotal-wrap="${i}"]`);
        const partDtoEl = rowEl.querySelector(`[data-partida-dto-idx="${i}"]`) || document.querySelector(`[data-partida-dto-idx="${i}"]`);
        if (partWrapEl) partWrapEl.classList.toggle('is-discounted', Boolean(pInfo.hasDiscount));
        if (partDtoEl) {
          if (pInfo.hasDiscount && typeof formatLineDiscountLabel === 'function') {
            partDtoEl.textContent = formatLineDiscountLabel(p);
            partDtoEl.style.display = 'inline-block';
          } else {
            partDtoEl.textContent = '';
            partDtoEl.style.display = 'none';
          }
        }
      }
    });
  } catch (e) {
    console.error('Error in updateTotals DOM update:', e);
  }

  if (typeof updatePartidasLiveSummary === 'function') {
    updatePartidasLiveSummary(totalsObj);
  }

  // Comprobar cumplimiento de exención de IVA
  updateExencionIvaUI(ivaGroups);

  const tpBase = document.getElementById('tp-base');
  if (tpBase && typeof eur === 'function') tpBase.textContent = eur(bruto) + ' €';

  const rowDtoResumen = document.getElementById('resumen-row-dto');
  if (rowDtoResumen) {
    const dtoTotalVal = parseFloat(totalDiscountAmt) || 0;
    if (dtoTotalVal > 0) {
      rowDtoResumen.style.display = 'flex';
      const tpDtoLabel = document.getElementById('tp-dto-label');
      if (tpDtoLabel) {
        const effPct = discountSummary && discountSummary.effectivePct > 0 ? ` (${discountSummary.effectivePct}%)` : '';
        tpDtoLabel.textContent = `Descuento aplicado s/ tarifa${effPct}`;
      }
      const tpDto = document.getElementById('tp-dto');
      if (tpDto && typeof eur === 'function') tpDto.textContent = `- ${eur(dtoTotalVal)} €`;
    } else {
      rowDtoResumen.style.display = 'none';
    }
  }
  
  const rates = Object.keys(ivaGroups).map(r => r + '%').join(' + ');
  const tpIvaLabel = document.getElementById('tp-iva-label');
  if (tpIvaLabel) tpIvaLabel.textContent = `IVA (${rates})`;
  const tpIva = document.getElementById('tp-iva');
  if (tpIva && typeof eur === 'function') tpIva.textContent = eur(ivaAmt) + ' €';
  
  const rowIrpf = document.getElementById('resumen-row-irpf');
  if (rowIrpf) {
    if (irpfRate > 0) {
      rowIrpf.style.display = 'flex';
      const tpIrpfLabel = document.getElementById('tp-irpf-label');
      if (tpIrpfLabel) tpIrpfLabel.textContent = `Retención IRPF (${irpfRate}%)`;
      const tpIrpf = document.getElementById('tp-irpf');
      if (tpIrpf && typeof eur === 'function') tpIrpf.textContent = `- ${eur(irpfAmt)} €`;
    } else {
      rowIrpf.style.display = 'none';
    }
  }

  const rowReagp = document.getElementById('resumen-row-reagp');
  if (rowReagp) {
    if (reagpCompensacionAmt > 0) {
      rowReagp.style.display = 'flex';
      const tpReagpLabel = document.getElementById('tp-reagp-label');
      if (tpReagpLabel) tpReagpLabel.textContent = `Compensación REAGP (+${reagpCompensacionRate}%)`;
      const tpReagp = document.getElementById('tp-reagp');
      if (tpReagp && typeof eur === 'function') tpReagp.textContent = `+ ${eur(reagpCompensacionAmt)} €`;
    } else {
      rowReagp.style.display = 'none';
    }
  }
  
  const tpTotal = document.getElementById('tp-total');
  if (tpTotal && typeof eur === 'function') tpTotal.textContent = eur(total) + ' €';
  
  const rowPago = document.getElementById('resumen-row-pago');
  if (rowPago) {
    if (currentDocMode === 'presupuesto') {
      if (anticipoRate > 0) {
        rowPago.style.display = 'flex';
        const spanEl = rowPago.querySelector('span');
        if (spanEl) spanEl.textContent = `Anticipo ${anticipoRate}%`;
        const tpPago = document.getElementById('tp-pago');
        if (tpPago && typeof eur === 'function') tpPago.textContent = eur(total * (anticipoRate/100)) + ' €';
      } else {
        rowPago.style.display = 'none';
      }
    } else {
      rowPago.style.display = 'none';
    }
  }

  const rowPagadoCuenta = document.getElementById('resumen-row-pagado-cuenta');
  const rowPendientePagar = document.getElementById('resumen-row-pendiente-pagar');
  const pagadoCuentaAmt = (currentDocMode === 'factura' && parseFloat(window.pendingPresupuestoPagadoACuenta) > 0)
    ? (Math.round(((parseFloat(window.pendingPresupuestoPagadoACuenta) || 0) + Number.EPSILON) * 100) / 100)
    : 0;
  if (rowPagadoCuenta && rowPendientePagar) {
    if (pagadoCuentaAmt > 0) {
      const pendienteFinal = Math.max(0, Math.round((total - pagadoCuentaAmt + Number.EPSILON) * 100) / 100);
      rowPagadoCuenta.style.display = 'flex';
      rowPendientePagar.style.display = 'flex';
      const tpPagadoEl = document.getElementById('tp-pagado-cuenta');
      const tpPendienteEl = document.getElementById('tp-pendiente-pagar');
      if (tpPagadoEl && typeof eur === 'function') tpPagadoEl.textContent = `- ${eur(pagadoCuentaAmt)} €`;
      if (tpPendienteEl && typeof eur === 'function') tpPendienteEl.textContent = `${eur(pendienteFinal)} €`;
    } else {
      rowPagadoCuenta.style.display = 'none';
      rowPendientePagar.style.display = 'none';
    }
  }

  if (typeof evaluateEditorPricingGuardrail === 'function') {
    evaluateEditorPricingGuardrail();
  }
  if (typeof updateCashLimitInlineBanner === 'function') {
    const metodoEl = document.getElementById('f-metodo-pago');
    updateCashLimitInlineBanner('f-cash-limit-warning', total, metodoEl ? metodoEl.value : 'transferencia');
  }
}

// --- Formatting Helpers ---

function parseDateToObj(dateVal) {
  if (!dateVal) return null;
  if (dateVal instanceof Date) return isNaN(dateVal.getTime()) ? null : dateVal;
  if (typeof dateVal === 'number') {
    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? null : d;
  }
  const str = String(dateVal).trim();
  if (!str) return null;

  if (str.includes('-')) {
    const parts = str.split('-').map(p => p.trim());
    if (parts.length === 3) {
      if (parts[0].length === 4) {
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      } else {
        return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
      }
    }
  } else if (str.includes('/')) {
    const parts = str.split('/').map(p => p.trim());
    if (parts.length === 3) {
      if (parts[2].length === 4) {
        return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
      } else if (parts[0].length === 4) {
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      }
    }
  }
  const parsed = new Date(str);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function parseInvoiceDate(dateStr) {
  const d = parseDateToObj(dateStr);
  if (d) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return [dd, mm, String(yyyy)];
  }
  return (dateStr || '').split('/').map(p => p.trim());
}

function parseGastoDate(dateStr) {
  const d = parseDateToObj(dateStr);
  if (d) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return [yyyy, mm, dd];
  }
  return (dateStr || '').split('-').map(p => p.trim());
}

if (typeof window !== 'undefined') {
  window.parseDateToObj = parseDateToObj;
  window.parseInvoiceDate = parseInvoiceDate;
  window.parseGastoDate = parseGastoDate;
}

// --- SEGURIDAD: RATE LIMITING & ESCAPADO DE SCRIPTS (XSS) ---
const _rateLimitTracker = {};
function checkRateLimit(actionKey, minIntervalMs = 1500) {
  const now = Date.now();
  const lastTime = _rateLimitTracker[actionKey] || 0;
  if (now - lastTime < minIntervalMs) {
    return false;
  }
  _rateLimitTracker[actionKey] = now;
  return true;
}

function eur(n) { return (Number(n) || 0).toLocaleString('es-ES', {minimumFractionDigits:2, maximumFractionDigits:2}); }
function esc(s) { 
  if (s === null || s === undefined) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
window.esc = esc;
window.checkRateLimit = checkRateLimit;

// ==========================================================================
// AUTOGEST PHASE 2: CHROMATIC THEMES, CONTEXTUAL HELP & GUIDED TOUR
// ==========================================================================

// --- Chromatic Themes ---
function applyThemePreset(themeName) {
  themeName = themeName || 'copper';
  document.body.classList.remove('theme-emerald', 'theme-sapphire', 'theme-amethyst');
  if (themeName && themeName !== 'copper') {
    document.body.classList.add(`theme-${themeName}`);
  }
  
  // Sincronizar select si existe
  const select = document.getElementById('cfg-theme-preset');
  if (select) select.value = themeName;

  // Sincronizar swatches visuales en Ajustes
  document.querySelectorAll('.cfg-theme-swatch').forEach(el => {
    el.classList.toggle('active', el.getAttribute('data-theme') === themeName);
  });

  // Sincronizar color por defecto del PDF si no ha sido personalizado por el usuario
  const colorInput = document.getElementById('cfg-accent-color');
  if (colorInput && (!colorInput.dataset.customized || colorInput.dataset.customized === 'false')) {
    const themeColors = {
      copper: '#367AA1',
      emerald: '#2E7D32',
      sapphire: '#1565C0',
      amethyst: '#7B1FA2'
    };
    if (themeColors[themeName]) {
      colorInput.value = themeColors[themeName];
    }
  }
}

const IAE_DATABASE = [
  // ==========================================
  // SECCIÓN 1: ACTIVIDADES EMPRESARIALES
  // ==========================================
  { code: '322.0', name: 'Fabricación de artículos de joyería, platería, relojería y bisutería', cat: 'empresarial' },
  { code: '330.1', name: 'Fabricación de maquinaria para madera, metal y artes gráficas', cat: 'empresarial' },
  { code: '330.2', name: 'Talleres mecánicos de mantenimiento y construcción de maquinaria', cat: 'empresarial' },
  { code: '419.1', name: 'Panadería: fabricación de pan, picos y masas congeladas', cat: 'empresarial' },
  { code: '419.2', name: 'Pastelería, bollería, repostería y confitería de obrador', cat: 'empresarial' },
  { code: '423.9', name: 'Elaboración de platos preparados, catering industrial y otros productos alimenticios', cat: 'empresarial' },
  { code: '453.0', name: 'Confección en serie de prendas de vestir y accesorios de moda', cat: 'empresarial' },
  { code: '463.0', name: 'Fabricación de artículos de madera, corcho, cestería y espartería (excepto muebles)', cat: 'empresarial' },
  { code: '468.1', name: 'Carpintería, ebanistería y fabricación de muebles de madera', cat: 'empresarial' },
  { code: '468.2', name: 'Fabricación de muebles de metal, plástico y otros materiales sintéticos', cat: 'empresarial' },
  { code: '501.1', name: 'Construcción completa, edificación, reformas y obra civil', cat: 'empresarial' },
  { code: '502.1', name: 'Demoliciones, derribos, excavaciones, movimientos de tierras y cimentaciones', cat: 'empresarial' },
  { code: '503.1', name: 'Preparación de obras, consolidación y saneamiento de terrenos', cat: 'empresarial' },
  { code: '504.1', name: 'Instalaciones eléctricas y electrónicas de baja y alta tensión', cat: 'empresarial' },
  { code: '504.2', name: 'Instalaciones de fontanería, calefacción, climatización, ventilación y gas', cat: 'empresarial' },
  { code: '504.3', name: 'Instalaciones de telecomunicaciones, telefonía, TV, satélite y redes informáticas', cat: 'empresarial' },
  { code: '504.4', name: 'Instalaciones de aislamiento térmico, acústico y protección contra incendios', cat: 'empresarial' },
  { code: '505.1', name: 'Revestimientos de yeso, escayola, enlucidos y yeseros en general', cat: 'empresarial' },
  { code: '505.2', name: 'Instalación de carpintería metálica, cerrajería, rejas, puertas y cristalería', cat: 'empresarial' },
  { code: '505.3', name: 'Trabajos de pintura de cualquier tipo, empapelados y acabados decorativos', cat: 'empresarial' },
  { code: '505.4', name: 'Colocación de aislamientos e impermeabilizaciones en cubiertas y fachadas', cat: 'empresarial' },
  { code: '505.5', name: 'Montaje e instalación de cocinas, armarios empotrados y carpintería de madera', cat: 'empresarial' },
  { code: '505.6', name: 'Instalación de pavimentos, mármoles, baldosas, parqué, tarimas y revestimientos', cat: 'empresarial' },
  { code: '505.7', name: 'Molduras de escayola, techos desmontables y placas de cartón-yeso (Pladur)', cat: 'empresarial' },
  { code: '507.0', name: 'Construcción, reparación y mantenimiento de carreteras, vías urbanas y pistas', cat: 'empresarial' },
  { code: '612.1', name: 'Comercio al por mayor de maderas, corcho y materiales de construcción', cat: 'empresarial' },
  { code: '613.1', name: 'Comercio al por mayor de fontanería, calefacción, climatización y material eléctrico', cat: 'empresarial' },
  { code: '613.9', name: 'Comercio al por mayor de electrodomésticos y otros aparatos de uso doméstico', cat: 'empresarial' },
  { code: '614.1', name: 'Comercio al por mayor de productos alimenticios, bebidas y tabaco', cat: 'empresarial' },
  { code: '615.1', name: 'Comercio al por mayor de muebles, alfombras y artículos de decoración', cat: 'empresarial' },
  { code: '615.3', name: 'Comercio al por mayor de prendas de vestir, calzado y complementos', cat: 'empresarial' },
  { code: '616.1', name: 'Comercio al por mayor de ordenadores, tecnología, software y periféricos', cat: 'empresarial' },
  { code: '619.1', name: 'Comercio al por mayor de juguetes, artículos de deporte y ocio', cat: 'empresarial' },
  { code: '641.0', name: 'Comercio al por menor de frutas, verduras, hortalizas y tubérculos (Frutería)', cat: 'empresarial' },
  { code: '642.1', name: 'Comercio al por menor de carnes, casquería, embutidos y granja (Carnicería)', cat: 'empresarial' },
  { code: '642.5', name: 'Comercio al por menor de pescados, mariscos y moluscos (Pescadería)', cat: 'empresarial' },
  { code: '643.1', name: 'Comercio al por menor de pan, repostería, pastelería y confitería (Panadería)', cat: 'empresarial' },
  { code: '644.1', name: 'Comercio al por menor de vinos, bebidas y licores (Bodega)', cat: 'empresarial' },
  { code: '647.1', name: 'Comercio al por menor de productos alimenticios en general (Supermercados, ultramarinos)', cat: 'empresarial' },
  { code: '647.2', name: 'Comercio al por menor de productos de alimentación en régimen de autoservicio (Tiendas de barrio)', cat: 'empresarial' },
  { code: '647.3', name: 'Comercio al por menor de frutos secos, patatas fritas, golosinas y variantes', cat: 'empresarial' },
  { code: '651.1', name: 'Comercio al por menor de prendas de vestir y complementos de moda (Tienda de ropa)', cat: 'empresarial' },
  { code: '651.2', name: 'Comercio al por menor de calzado, pieles y artículos de viaje (Zapatería)', cat: 'empresarial' },
  { code: '652.2', name: 'Comercio al por menor de artículos de droguería, perfumería, cosmética e higiene', cat: 'empresarial' },
  { code: '652.3', name: 'Comercio al por menor de medicamentos y productos sanitarios (Oficinas de Farmacia)', cat: 'empresarial' },
  { code: '652.4', name: 'Comercio al por menor de plantas, hierbas y productos dietéticos (Herbolarios)', cat: 'empresarial' },
  { code: '653.1', name: 'Comercio al por menor de electrodomésticos, aparatos eléctricos y equipos de sonido', cat: 'empresarial' },
  { code: '653.2', name: 'Comercio al por menor de instrumentos de música, partituras y discos', cat: 'empresarial' },
  { code: '653.3', name: 'Comercio al por menor de artículos de menaje, ferretería, bricolaje y pintura', cat: 'empresarial' },
  { code: '653.9', name: 'Comercio al por menor de otros artículos para el hogar (muebles auxiliares, tapicería)', cat: 'empresarial' },
  { code: '654.1', name: 'Comercio al por menor de vehículos terrestres, automóviles y motocicletas', cat: 'empresarial' },
  { code: '654.2', name: 'Comercio al por menor de embarcaciones de recreo y artículos de náutica', cat: 'empresarial' },
  { code: '654.5', name: 'Comercio al por menor de accesorios, recambios y piezas para vehículos terrestres', cat: 'empresarial' },
  { code: '659.1', name: 'Comercio al por menor de libros, revistas, periódicos y papelería (Librerías/Quioscos)', cat: 'empresarial' },
  { code: '659.2', name: 'Comercio al por menor de muebles de oficina y del hogar (Mueblería)', cat: 'empresarial' },
  { code: '659.3', name: 'Comercio al por menor de ordenadores, consumibles, tecnología, software y telefonía', cat: 'empresarial' },
  { code: '659.4', name: 'Comercio al por menor de material deportivo, bicicletas, ropa de montaña y complementos', cat: 'empresarial' },
  { code: '659.5', name: 'Comercio al por menor de joyería, platería, relojería, bisutería y objetos de arte', cat: 'empresarial' },
  { code: '659.6', name: 'Comercio al por menor de juguetes, artículos de regalo, fiesta y bazar', cat: 'empresarial' },
  { code: '659.8', name: 'Comercio al por menor de flores, plantas, semillas, abonos, mascotas y piensos', cat: 'empresarial' },
  { code: '661.1', name: 'Comercio al por menor en grandes almacenes, hipermercados e instalaciones mixtas', cat: 'empresarial' },
  { code: '662.2', name: 'Comercio al por menor de artículos diversos mediante máquinas automáticas (Vending)', cat: 'empresarial' },
  { code: '663.0', name: 'Comercio al por menor fuera de establecimiento comercial permanente (Mercadillos y venta ambulante)', cat: 'empresarial' },
  { code: '665.0', name: 'Comercio al por menor por correo, catálogo, teléfono o internet (E-commerce, Dropshipping, Venta online)', cat: 'empresarial' },
  { code: '671.1', name: 'Restaurantes de lujo, de cinco, cuatro y tres tenedores', cat: 'empresarial' },
  { code: '671.4', name: 'Restaurantes de comida rápida, pizzerías, hamburgueserías, asadores y autoservicios', cat: 'empresarial' },
  { code: '671.5', name: 'Servicios de degustación, creperías y heladerías independientes', cat: 'empresarial' },
  { code: '672.1', name: 'Servicios de catering y suministro de comidas preparadas para colectivos', cat: 'empresarial' },
  { code: '673.1', name: 'Cafeterías de categoría especial, primera y segunda clase', cat: 'empresarial' },
  { code: '673.2', name: 'Cafeterías, bares, tabernas, tascas, cantinas, pubs y cervecerías', cat: 'empresarial' },
  { code: '674.6', name: 'Salones de banquetes, bodas, celebraciones y eventos gastronómicos', cat: 'empresarial' },
  { code: '675.0', name: 'Servicios de catering y preparación de comidas en camiones de comida (Foodtrucks)', cat: 'empresarial' },
  { code: '676.0', name: 'Chocolaterías, churrerías, horchaterías y establecimientos similares', cat: 'empresarial' },
  { code: '681.0', name: 'Servicio de hospedaje en hoteles, apartahoteles, moteles, hostales y pensiones', cat: 'empresarial' },
  { code: '682.0', name: 'Servicio de hospedaje en albergues juveniles, refugios y residencias vacacionales', cat: 'empresarial' },
  { code: '685.0', name: 'Alojamientos turísticos extrahoteleros (Viviendas de uso turístico, casas rurales y apartamentos vacacionales)', cat: 'empresarial' },
  { code: '686.0', name: 'Servicios de hospedaje en campings, zonas de acampada y estacionamiento de autocaravanas', cat: 'empresarial' },
  { code: '691.1', name: 'Reparación de vehículos automóviles, talleres mecánicos, electricidad y chapa/pintura', cat: 'empresarial' },
  { code: '691.2', name: 'Reparación de motocicletas, ciclomotores, quads y bicicletas', cat: 'empresarial' },
  { code: '691.9', name: 'Reparación de otros artículos y vehículos de transporte (embarcaciones, remolques)', cat: 'empresarial' },
  { code: '692.0', name: 'Reparación de calzado, artículos de cuero, bolsos, maletas y guarnicionería', cat: 'empresarial' },
  { code: '699.0', name: 'Otras reparaciones: electrodomésticos, ordenadores, móviles, relojes y muebles', cat: 'empresarial' },
  { code: '721.2', name: 'Transporte de mercancías por carretera (Camioneros, áridos, transporte pesado)', cat: 'empresarial' },
  { code: '722.0', name: 'Transporte de viajeros por carretera (Taxis y Licencias VTC / Chofer privado)', cat: 'empresarial' },
  { code: '726.0', name: 'Transporte escolar, discrecional de viajeros y autobuses turísticos', cat: 'empresarial' },
  { code: '751.5', name: 'Servicios de mudanzas, embalajes y transporte de muebles por carretera', cat: 'empresarial' },
  { code: '757.0', name: 'Servicios de mensajería, reparto rápido en moto/bici, riders y cartería', cat: 'empresarial' },
  { code: '761.1', name: 'Servicios de telecomunicación telefónica y transmisión de datos', cat: 'empresarial' },
  { code: '833.1', name: 'Servicios inmobiliarios: promoción, compra, venta y tasación de fincas', cat: 'empresarial' },
  { code: '833.2', name: 'Servicios inmobiliarios: arrendamiento y alquiler de locales, naves, oficinas e inmuebles', cat: 'empresarial' },
  { code: '834.0', name: 'Servicios de administración de propiedades, gestores e intermediarios de fincas', cat: 'empresarial' },
  { code: '843.1', name: 'Servicios técnicos de análisis clínicos, ensayos de laboratorio e investigación', cat: 'empresarial' },
  { code: '843.3', name: 'Servicios técnicos de prospecciones, sondeos y geología aplicada', cat: 'empresarial' },
  { code: '844.0', name: 'Servicios de publicidad, relaciones públicas, agencias de marketing y comunicación (Agencias)', cat: 'empresarial' },
  { code: '845.0', name: 'Explotación electrónica de sistemas informáticos, servidores, hosting y Cloud Computing', cat: 'empresarial' },
  { code: '846.0', name: 'Agencias de selección, colocación e intermediación de personal temporal (ETT)', cat: 'empresarial' },
  { code: '847.0', name: 'Servicios de guardias de seguridad, vigilancia, control de accesos y detectives privados', cat: 'empresarial' },
  { code: '849.1', name: 'Servicios de cobro de deudas, recobros, facturación e informes de solvencia', cat: 'empresarial' },
  { code: '849.2', name: 'Servicios de traducción comercial, interpretación de idiomas y redacción técnica', cat: 'empresarial' },
  { code: '849.3', name: 'Servicios de limpieza de oficinas, locales comerciales, comunidades de vecinos y cristalería', cat: 'empresarial' },
  { code: '849.4', name: 'Servicios de desinfección, desinsectación, desratización y control de plagas', cat: 'empresarial' },
  { code: '849.5', name: 'Servicios de reparto de publicidad en buzones, parabriseado, cartelería y buzoneo', cat: 'empresarial' },
  { code: '849.9', name: 'Otros servicios independientes: copisterías, diseño gráfico, organización de eventos, ferias y congresos', cat: 'empresarial' },
  { code: '851.0', name: 'Servicios de alquiler de automóviles, turismos y furgonetas sin conductor', cat: 'empresarial' },
  { code: '854.0', name: 'Servicios de alquiler de maquinaria y equipo agrícola o forestal', cat: 'empresarial' },
  { code: '855.0', name: 'Servicios de alquiler de maquinaria y equipo de construcción, andamios, grúas e ingeniería civil', cat: 'empresarial' },
  { code: '859.0', name: 'Servicios de alquiler de otros bienes: herramientas de obra, equipos de sonido, iluminación, trajes y mobiliario', cat: 'empresarial' },
  { code: '931.1', name: 'Clínicas médicas generales, sanatorios, policlínicas y hospitales', cat: 'empresarial' },
  { code: '932.1', name: 'Clínicas de medicina estética y tratamientos dermatológicos estéticos', cat: 'empresarial' },
  { code: '933.9', name: 'Otros servicios sanitarios de empresa: centros de fisioterapia, clínicas dentales, logopedia', cat: 'empresarial' },
  { code: '934.0', name: 'Clínicas y consultorios veterinarios de mascotas y animales de granja', cat: 'empresarial' },
  { code: '961.1', name: 'Producción de películas cinematográficas, vídeos corporativos y spots publicitarios', cat: 'empresarial' },
  { code: '962.1', name: 'Salas de exhibición de cine, cines de verano, teatros e instalaciones culturales', cat: 'empresarial' },
  { code: '965.1', name: 'Espectáculos en salas, teatros, conciertos musicales y eventos artísticos', cat: 'empresarial' },
  { code: '967.1', name: 'Explotación de instalaciones deportivas, gimnasios, centros de pádel, piscinas y spas', cat: 'empresarial' },
  { code: '967.2', name: 'Escuelas de tenis, natación, golf, surf, artes marciales y entrenamiento físico', cat: 'empresarial' },
  { code: '968.1', name: 'Servicios recreativos y de entretenimiento: parques infantiles, salas de escape, boleras', cat: 'empresarial' },
  { code: '971.1', name: 'Servicios de peluquería de señora, caballero y barberías independientes', cat: 'empresarial' },
  { code: '971.3', name: 'Servicios de salones de belleza, institutos de estética, manicura, pedicura, masajes y bronceado', cat: 'empresarial' },
  { code: '972.1', name: 'Servicios de lavandería, tintorería, autoservicio de lavado y planchado textil', cat: 'empresarial' },
  { code: '972.2', name: 'Servicios de limpieza, teñido y lavado de alfombras, cortinas, tapicerías y cueros', cat: 'empresarial' },
  { code: '973.1', name: 'Servicios fotográficos: fotógrafos de estudio, reportajes de bodas y eventos sociales', cat: 'empresarial' },
  { code: '973.2', name: 'Servicios de revelado de fotografía, impresión digital y auto-impresión de fotos', cat: 'empresarial' },
  { code: '973.3', name: 'Servicios de copistería, reprografía, fotocopias y encuadernación de textos', cat: 'empresarial' },
  { code: '975.0', name: 'Servicios de cuidado de animales de compañía: adiestramiento, guarderías y peluquería canina', cat: 'empresarial' },
  { code: '979.1', name: 'Servicios de pompas fúnebres, tanatorios, velatorios y crematorios', cat: 'empresarial' },
  { code: '979.9', name: 'Otros servicios personales: tarotistas, astrólogos, detectives personales, personal shopper', cat: 'empresarial' },
  { code: '982.2', name: 'Explotación de atracciones recreativas en ferias, parques de atracciones y carruseles', cat: 'empresarial' },
  { code: '999.0', name: 'Otros servicios no clasificados (actividades diversas de servicios generales)', cat: 'empresarial' },
  // ==========================================
  // SECCIÓN 2: ACTIVIDADES PROFESIONALES
  // ==========================================
  { code: '111.0', name: 'Profesionales de la agricultura, agrónomos independientes y fitoterapeutas', cat: 'profesional' },
  { code: '112.0', name: 'Profesionales de la ganadería, asesores pecuarios y zootecnistas', cat: 'profesional' },
  { code: '211.0', name: 'Médicos de medicina general y médicos especialistas (consultas médicas independientes)', cat: 'profesional' },
  { code: '212.0', name: 'Odontólogos, dentistas, cirujanos maxilofaciales y estomatólogos independientes', cat: 'profesional' },
  { code: '221.0', name: 'Farmacéuticos titulares y profesionales independientes de farmacia', cat: 'profesional' },
  { code: '222.0', name: 'Veterinarios profesionales, especialistas en salud de mascotas y ganadería', cat: 'profesional' },
  { code: '223.0', name: 'Enfermeros, enfermeras, ayudantes técnicos sanitarios (ATS) y matronas independientes', cat: 'profesional' },
  { code: '224.0', name: 'Fisioterapeutas, osteópatas, quiroprácticos y masajistas terapéuticos independientes', cat: 'profesional' },
  { code: '225.0', name: 'Podólogos, podiatras y cirujanos independientes del pie', cat: 'profesional' },
  { code: '226.0', name: 'Logopedas, terapeutas del habla, del lenguaje y foniatras independientes', cat: 'profesional' },
  { code: '227.0', name: 'Ópticos-optometristas independientes en consultas ópticas', cat: 'profesional' },
  { code: '229.0', name: 'Otros profesionales sanitarios independientes: dietistas, nutricionistas, higienistas dentales', cat: 'profesional' },
  { code: '311.0', name: 'Ingenieros de minas, geólogos y técnicos en extracción de minerales', cat: 'profesional' },
  { code: '321.0', name: 'Ingenieros químicos, investigadores de laboratorio y bioquímicos independientes', cat: 'profesional' },
  { code: '331.0', name: 'Ingenieros mecánicos, industriales y técnicos de fabricación metalúrgica', cat: 'profesional' },
  { code: '332.0', name: 'Ingenieros electricistas, ingenieros de potencia y técnicos electro-mecánicos', cat: 'profesional' },
  { code: '341.0', name: 'Ingenieros de telecomunicaciones, redes, transmisión y radiofrecuencia', cat: 'profesional' },
  { code: '351.0', name: 'Ingenieros navales, marinos y peritos náuticos independientes', cat: 'profesional' },
  { code: '361.0', name: 'Ingenieros aeronáuticos, aeroespaciales y peritos de aviación', cat: 'profesional' },
  { code: '371.0', name: 'Ingenieros agrónomos, ingenieros forestales, ecólogos y paisajistas de entorno', cat: 'profesional' },
  { code: '381.0', name: 'Ingenieros textiles, de confección y diseñadores de tecnología de calzado', cat: 'profesional' },
  { code: '411.0', name: 'Arquitectos, urbanistas y planificadores de espacio o territorio independientes', cat: 'profesional' },
  { code: '421.0', name: 'Aparejadores, arquitectos técnicos, ingenieros de edificación e inspectores de obra', cat: 'profesional' },
  { code: '431.0', name: 'Ingenieros de caminos, canales, puertos, presas y estructuras de obra civil', cat: 'profesional' },
  { code: '511.0', name: 'Agentes comerciales independientes, representantes, delegados y comisionistas de comercio', cat: 'profesional' },
  { code: '521.0', name: 'Corredores de seguros, mediadores, agentes libres y tasadores de riesgos de pólizas', cat: 'profesional' },
  { code: '599.0', name: 'Otros profesionales independientes del comercio y del sector de la hostelería', cat: 'profesional' },
  { code: '711.0', name: 'Abogados, juristas independientes, asesores legales, árbitros y mediadores', cat: 'profesional' },
  { code: '712.0', name: 'Procuradores de los tribunales de justicia y de cortes de apelación', cat: 'profesional' },
  { code: '713.0', name: 'Notarios públicos independientes', cat: 'profesional' },
  { code: '714.0', name: 'Registradores de la propiedad, mercantiles y de bienes muebles', cat: 'profesional' },
  { code: '721.0', name: 'Economistas independientes, consultores de micro/macroeconomía e investigadores de negocio', cat: 'profesional' },
  { code: '722.0', name: 'Actuarios de seguros, analistas matemáticos de riesgos e investigadores financieros', cat: 'profesional' },
  { code: '723.0', name: 'Auditores independientes de cuentas, censores jurados de balances y contabilidad', cat: 'profesional' },
  { code: '724.0', name: 'Asesores fiscales, gestores administrativos, contables y graduados sociales independientes', cat: 'profesional' },
  { code: '725.0', name: 'Administradores de fincas independientes, gestores de comunidades de vecinos', cat: 'profesional' },
  { code: '726.0', name: 'Agentes de la propiedad inmobiliaria (API), peritos de tasación y tasadores de fincas', cat: 'profesional' },
  { code: '731.0', name: 'Traductores, intérpretes oficiales de idiomas, correctores de textos y redactores técnicos', cat: 'profesional' },
  { code: '732.0', name: 'Diseñadores gráficos, ilustradores, dibujantes publicitarios, maquetistas y diseñadores web', cat: 'profesional' },
  { code: '733.0', name: 'Diseñadores de moda, creadores textiles de calzado, joyería y complementos', cat: 'profesional' },
  { code: '734.0', name: 'Diseñadores industriales, modeladores de producto, creadores 3D y de ergonomía', cat: 'profesional' },
  { code: '741.0', name: 'Profesionales de la publicidad: directores creativos, redactores (copywriters) y estrategas de marketing', cat: 'profesional' },
  { code: '742.0', name: 'Profesionales del marketing digital: SEO, SEM, community managers, analistas web y Growth Hackers', cat: 'profesional' },
  { code: '743.0', name: 'Relaciones públicas, asesores de imagen, directores de comunicación corporativa y prensa', cat: 'profesional' },
  { code: '751.0', name: 'Psicólogos clínicos, psicoterapeutas, sexólogos y psicoanalistas independientes', cat: 'profesional' },
  { code: '752.0', name: 'Coaches de desarrollo personal, mentores ejecutivos, asesores de liderazgo y motivación', cat: 'profesional' },
  { code: '761.0', name: 'Programadores de software, desarrolladores web/móvil (frontend/backend), arquitectos Cloud y DevOps', cat: 'profesional' },
  { code: '762.0', name: 'Administradores de bases de datos, redes de ordenadores, ingenieros de ciberseguridad y sistemas', cat: 'profesional' },
  { code: '763.0', name: 'Consultores de tecnologías de la información (IT), auditores de sistemas y directores técnicos', cat: 'profesional' },
  { code: '764.0', name: 'Científicos de datos (Data Scientists), especialistas en inteligencia artificial y machine learning', cat: 'profesional' },
  { code: '771.0', name: 'Periodistas independientes, redactores de contenidos, editores, bloggers y podcasters', cat: 'profesional' },
  { code: '772.0', name: 'Escritores independientes, novelistas, ensayistas, poetas y creadores de textos literarios', cat: 'profesional' },
  { code: '773.0', name: 'Fotógrafos de prensa, reporteros gráficos independientes y cronistas de eventos', cat: 'profesional' },
  { code: '774.0', name: 'Diseñadores de interiores, decoradores de espacios e inmuebles, escaparatistas', cat: 'profesional' },
  { code: '779.0', name: 'Peritos judiciales, tasadores de siniestros, investigadores privados y detectives', cat: 'profesional' },
  { code: '821.0', name: 'Monitores de educación infantil, pedagogos y maestros independientes', cat: 'profesional' },
  { code: '822.0', name: 'Docentes de enseñanza secundaria, bachillerato y formación profesional de aula', cat: 'profesional' },
  { code: '823.0', name: 'Profesionales de la enseñanza de idiomas extranjeros (profesores de idiomas)', cat: 'profesional' },
  { code: '824.0', name: 'Profesionales de la enseñanza de música, solfeo, canto e instrumentos musicales', cat: 'profesional' },
  { code: '825.0', name: 'Profesionales de la enseñanza de danza, baile de salón, baile moderno y ballet', cat: 'profesional' },
  { code: '826.0', name: 'Profesionales de la formación no reglada: profesores particulares, formadores de empresa, conferenciantes', cat: 'profesional' },
  { code: '827.0', name: 'Entrenadores personales (personal trainers), profesores de yoga, pilates, fitness y actividades deportivas', cat: 'profesional' },
  { code: '881.0', name: 'Guías oficiales de turismo, guías de montaña, monitores de senderismo, aire libre y excursiones', cat: 'profesional' },
  // ==========================================
  // SECCIÓN 3: ACTIVIDADES ARTÍSTICAS Y DEPORTIVAS
  // ==========================================
  { code: '011.0', name: 'Actores de teatro, cine, televisión, actores de doblaje, directores artísticos y guionistas escénicos', cat: 'profesional' },
  { code: '012.0', name: 'Bailarines de ballet clásico, danza contemporánea, folclore y coreógrafos profesionales de espectáculos', cat: 'profesional' },
  { code: '013.0', name: 'Músicos independientes, cantantes solistas, concertistas y directores de orquesta', cat: 'profesional' },
  { code: '014.0', name: 'Directores de cine, televisión, realizadores de vídeo de autor y productores artísticos independientes', cat: 'profesional' },
  { code: '015.0', name: 'Humoristas, magos, ventrílocuos, ilusionistas, artistas de circo y acróbatas profesionales', cat: 'profesional' },
  { code: '018.0', name: 'Técnicos de sonido en espectáculos vivos, iluminadores de escena y tramoyistas independientes', cat: 'profesional' },
  { code: '021.0', name: 'Deportistas profesionales (ciclistas, futbolistas, atletas, tenistas)', cat: 'profesional' },
  { code: '022.0', name: 'Entrenadores, preparadores físicos y directores técnicos de equipos profesionales', cat: 'profesional' },
  { code: '023.0', name: 'Árbitros, jueces deportivos independientes y cronometradores de competiciones oficiales', cat: 'profesional' },
  { code: '031.0', name: 'Matadores de toros, toreros profesionales y rejoneadores independientes', cat: 'profesional' },
  { code: '861.1', name: 'Pintores artísticos, escultores, grabadores y dibujantes creativos', cat: 'profesional' },
  { code: '861.2', name: 'Fotógrafos artísticos, creadores audiovisuales, videógrafos independientes y operadores de cámara', cat: 'profesional' },
  // ==========================================
  // SECTOR PRIMARIO, MARÍTIMO, PESCA Y MINERÍA (REAGP / RETM ISM / COEF. REDUCTORES)
  // ==========================================
  { code: '061.0', name: 'Explotación agrícola, huerta, frutales, olivar, viñedo y silvicultura (REAGP Agrario)', cat: 'empresarial' },
  { code: '091.0', name: 'Pesca marítima costera/altura, armadores artesanales y marisqueo (REAGP 10,5% / RETM ISM)', cat: 'empresarial' },
  { code: '211.1', name: 'Extracción y preparación de minerales metálicos, carbón y minería subterránea (Coef. Reductores)', cat: 'empresarial' },
  { code: '231.1', name: 'Extracción de piedra, arenas, arcillas, áridos y canteras de minería exterior (Coef. Reductores)', cat: 'empresarial' }
];

// --- IAE Database Picker Logic ---
function openIaePicker() {
  const modal = document.getElementById('iae-picker-modal') || document.getElementById('modal-iae-picker');
  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add('active');
    const searchEl = document.getElementById('iae-search-input');
    if (searchEl) searchEl.value = '';
    renderIaeOptions('');
  }
}

function closeIaePicker() {
  const modal = document.getElementById('iae-picker-modal') || document.getElementById('modal-iae-picker');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

function filterIaeList() {
  const searchEl = document.getElementById('iae-search-input');
  renderIaeOptions(searchEl ? searchEl.value : '');
}
window.filterIaeList = filterIaeList;

function renderIaeOptions(query) {
  const container = document.getElementById('iae-list-container');
  if (!container) return;
  
  query = (query || '').toLowerCase().trim();
  
  // Current selected IAEs from the hidden/raw input
  const currentIaeInput = document.getElementById('autogest-iae-input');
  const selectedIaes = currentIaeInput ? currentIaeInput.value.split(',').map(s => s.trim()).filter(Boolean) : [];
  
  const filtered = IAE_DATABASE.filter(item => {
    const codeStr = (item.code || '').toLowerCase();
    const nameStr = (item.name || '').toLowerCase();
    const descStr = (item.desc || item.cat || '').toLowerCase();
    return codeStr.includes(query) || nameStr.includes(query) || descStr.includes(query);
  });
  
  container.innerHTML = '';
  
  if (filtered.length === 0 && !query) {
    container.innerHTML = '<div style="text-align:center; padding:20px; color:var(--text-dim); font-size:12px;">No se encontraron epígrafes.</div>';
    return;
  }
  
  filtered.forEach(item => {
    const isChecked = selectedIaes.includes(item.code);
    const div = document.createElement('label');
    div.className = 'iae-picker-option';
    const descText = item.desc || (item.cat === 'profesional' ? 'Actividad Profesional / Artística' : 'Actividad Empresarial');
    
    div.innerHTML = `
      <input type="checkbox" value="${item.code}" ${isChecked ? 'checked' : ''} style="margin-top:2px;" />
      <div class="iae-picker-option-details">
        <span class="iae-picker-option-code">Epígrafe ${esc(item.code)}</span>
        <span class="iae-picker-option-name">${esc(item.name)}</span>
        <span class="iae-picker-option-desc">${esc(descText)}</span>
      </div>
    `;
    container.appendChild(div);
  });
  
  // If user searched for a specific code that doesn't exist, allow quick-adding it
  if (query && !IAE_DATABASE.some(i => i.code === query)) {
    const customRow = document.createElement('div');
    customRow.className = 'iae-picker-option';
    customRow.style.borderTop = '1px dashed var(--border-color)';
    customRow.style.marginTop = '10px';
    customRow.style.background = 'rgba(255,255,255,0.02)';
    customRow.onclick = () => addCustomIae(query);
    
    customRow.innerHTML = `
      <span style="font-size:16px; color:var(--primary); padding-left:4px; display:inline-flex; align-items:center;"><svg class="ag-icon ag-icon-sm"><use href="#ag-icon-plus"/></svg></span>
      <div class="iae-picker-option-details" style="cursor:pointer;">
        <span style="font-weight:700; color:var(--primary); font-size:12px;">¿No encuentras tu epígrafe?</span>
        <span style="font-size:11px; color:var(--text-main);">Añadir código personalizado: <strong>${esc(query)}</strong></span>
      </div>
    `;
    container.appendChild(customRow);
  }
}

function addCustomIae(code) {
  const currentIaeInput = document.getElementById('autogest-iae-input');
  if (!currentIaeInput) return;
  
  let iaes = currentIaeInput.value.split(',')
    .map(s => s.trim())
    .filter(Boolean);
    
  if (!iaes.includes(code)) {
    iaes.push(code);
    currentIaeInput.value = iaes.join(', ');
    renderIaeTags();
    suggestCnaeFromIae();
  }
  closeIaePicker();
}

function confirmSelectedIaes() {
  const container = document.getElementById('iae-list-container');
  if (!container) return;
  
  const checkboxes = container.querySelectorAll('input[type="checkbox"]:checked');
  const selected = Array.from(checkboxes).map(chk => chk.value);
  
  // Also preserve any custom active codes that were not part of the current filtered list
  const currentIaeInput = document.getElementById('autogest-iae-input');
  const allCurrentIaes = currentIaeInput.value.split(',').map(s => s.trim()).filter(Boolean);
  
  // Filter currently visible checkboxes (checked or unchecked) to know what to overwrite
  const allVisibleCodes = Array.from(container.querySelectorAll('input[type="checkbox"]')).map(chk => chk.value);
  
  // We keep previous codes that were NOT displayed in the current filtered modal list
  const notDisplayedCustoms = allCurrentIaes.filter(code => !allVisibleCodes.includes(code));
  
  const finalIaes = [...notDisplayedCustoms, ...selected];
  
  currentIaeInput.value = finalIaes.join(', ');
  renderIaeTags();
  suggestCnaeFromIae();
  closeIaePicker();
}

function removeIaeCode(code) {
  const currentIaeInput = document.getElementById('autogest-iae-input');
  if (!currentIaeInput) return;
  
  const iaes = currentIaeInput.value.split(',')
    .map(s => s.trim())
    .filter(Boolean);
    
  const filtered = iaes.filter(c => c !== code);
  currentIaeInput.value = filtered.join(', ');
  renderIaeTags();
}

function renderIaeTags() {
  const container = document.getElementById('autogest-iae-tags-container');
  if (!container) return;
  
  const inputVal = document.getElementById('autogest-iae-input').value;
  const iaes = inputVal.split(',')
    .map(s => s.trim())
    .filter(Boolean);
    
  container.innerHTML = '';
  
  if (iaes.length === 0) {
    container.innerHTML = `
      <div style="font-size:11px; color:var(--text-dim); padding:6px 0; display:flex; align-items:center; gap:6px;">
        <svg class="ag-icon ag-icon-xs ag-icon-warning"><use href="#ag-icon-alert"/></svg> Ningún epígrafe IAE activo. Por favor, añade uno.
      </div>
    `;
    return;
  }
  
  iaes.forEach(code => {
    const dbMatch = IAE_DATABASE.find(item => item.code === code);
    const displayName = dbMatch 
      ? `${code} - ${dbMatch.name}`
      : `${code} - Actividad Personalizada`;
      
    const tag = document.createElement('div');
    tag.className = 'iae-tag';
    tag.innerHTML = `
      <span>${esc(displayName)}</span>
      <span class="remove-btn" onclick="removeIaeCode('${code}')" title="Eliminar epígrafe">✕</span>
    `;
    container.appendChild(tag);
  });
}

// ==========================================
// MAPEO INTELIGENTE IAE -> CNAE Y DATOS CENSALES
// ==========================================
const IAE_TO_CNAE_MAP = {
  '769.9': { code: '6201', desc: 'Actividades de programación informática' },
  '763.2': { code: '6202', desc: 'Actividades de consultoría informática' },
  '501.1': { code: '4121', desc: 'Construcción de edificios residenciales' },
  '501.3': { code: '4121', desc: 'Construcción de edificios residenciales' },
  '849.7': { code: '7430', desc: 'Actividades de traducción e interpretación' },
  '844':   { code: '7311', desc: 'Agencias de publicidad' },
  '861.1': { code: '9003', desc: 'Creación artística y literaria' },
  '799':   { code: '7410', desc: 'Actividades de diseño especializado' },
  '831.1': { code: '6910', desc: 'Actividades jurídicas' },
  '841':   { code: '6920', desc: 'Actividades de contabilidad, teneduría de libros, auditoría y asesoría fiscal' },
  '711':   { code: '7112', desc: 'Servicios técnicos de arquitectura e ingeniería' },
  '659.2': { code: '4771', desc: 'Comercio al por menor de prendas de vestir' },
  '659.3': { code: '4771', desc: 'Comercio al por menor de prendas de vestir' },
  '691.1': { code: '5610', desc: 'Restaurantes y puestos de comidas' }
};

const CNAE_DESCRIPTIONS = {
  '6201': 'Actividades de programación informática',
  '6202': 'Actividades de consultoría informática',
  '4121': 'Construcción de edificios residenciales',
  '7430': 'Actividades de traducción e interpretación',
  '7311': 'Agencias de publicidad',
  '9003': 'Creación artística y literaria',
  '7410': 'Actividades de diseño especializado',
  '6910': 'Actividades jurídicas',
  '6920': 'Actividades de contabilidad, teneduría de libros, auditoría y asesoría fiscal',
  '7112': 'Servicios técnicos de arquitectura e ingeniería',
  '4771': 'Comercio al por menor de prendas de vestir',
  '5610': 'Restaurantes y puestos de comidas'
};

function mapIaeToCnae(iaeInput) {
  if (!iaeInput) return null;
  const codes = String(iaeInput).split(',').map(s => s.trim()).filter(Boolean);
  for (const rawCode of codes) {
    if (IAE_TO_CNAE_MAP[rawCode]) return IAE_TO_CNAE_MAP[rawCode];
    const cleanCode = rawCode.replace(/\./g, '');
    for (const [key, val] of Object.entries(IAE_TO_CNAE_MAP)) {
      if (key.replace(/\./g, '') === cleanCode) return val;
    }
  }
  return null;
}
window.mapIaeToCnae = mapIaeToCnae;

function suggestCnaeFromIae(force = false) {
  const iaeInput = document.getElementById('autogest-iae-input');
  const cnaeCodeInput = document.getElementById('cfg-cnae-code');
  const cnaeDescInput = document.getElementById('cfg-cnae-desc');
  if (!iaeInput || !cnaeCodeInput || !cnaeDescInput) return;
  
  if (!force && cnaeCodeInput.value.trim() !== '') return;
  
  const match = mapIaeToCnae(iaeInput.value);
  if (match) {
    cnaeCodeInput.value = match.code;
    cnaeDescInput.value = match.desc;
  }
}
window.suggestCnaeFromIae = suggestCnaeFromIae;

function onCnaeCodeChange() {
  const cnaeCodeInput = document.getElementById('cfg-cnae-code');
  const cnaeDescInput = document.getElementById('cfg-cnae-desc');
  if (!cnaeCodeInput || !cnaeDescInput) return;
  
  const code = cnaeCodeInput.value.trim();
  if (CNAE_DESCRIPTIONS[code] && !cnaeDescInput.value.trim()) {
    cnaeDescInput.value = CNAE_DESCRIPTIONS[code];
  }

  const scSel = document.getElementById('cfg-special-collective');
  if (scSel && scSel.value === 'ninguno' && code.length >= 2) {
    let suggested = '';
    if (/^(01|02)/.test(code)) suggested = 'reagp';
    else if (/^(03|501|502|503|504)/.test(code)) suggested = 'marinos_pesca';
    else if (/^(05|06|07|08|09)/.test(code)) suggested = 'mineria';
    else if (/^(900[1-4]|591[1-6])/.test(code)) suggested = 'artistas';
    if (suggested) {
      scSel.value = suggested;
      if (typeof onConfigSpecialCollectiveChange === 'function') onConfigSpecialCollectiveChange();
    }
  }
}
window.onCnaeCodeChange = onCnaeCodeChange;

// --- Guided Tour Tutorial ---
let currentSlide = 0;
const totalSlides = 4;

function navigateTutorial(direction) {
  currentSlide = Math.max(0, Math.min(totalSlides - 1, currentSlide + direction));
  
  // Desplazar contenedor
  const container = document.getElementById('tutorial-slides-wrap');
  if (container) {
    container.style.transform = `translateX(-${currentSlide * 25}%)`;
  }
  
  // Visibilidad de botón Anterior
  const prevBtn = document.getElementById('t-btn-prev');
  if (prevBtn) {
    prevBtn.style.visibility = currentSlide === 0 ? 'hidden' : 'visible';
  }
  
  // Texto y comportamiento del botón Siguiente
  const nextBtn = document.getElementById('t-btn-next');
  if (nextBtn) {
    if (currentSlide === totalSlides - 1) {
      nextBtn.textContent = 'Iniciar AUTOGEST';
      nextBtn.onclick = () => finishTutorial();
    } else {
      nextBtn.textContent = 'Siguiente';
      nextBtn.onclick = () => navigateTutorial(1);
    }
  }
  
  // Actualizar puntos de progreso
  const dots = document.querySelectorAll('.tutorial-dot');
  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === currentSlide);
  });
}

function startTutorial() {
  currentSlide = 0;
  navigateTutorial(0);
  const modal = document.getElementById('tutorial-modal');
  if (modal) modal.classList.add('active');
}

function finishTutorial() {
  localStorage.setItem('autogest_tutorial_done', 'true');
  localStorage.setItem('autogest_tutorial_done', 'true');
  const modal = document.getElementById('tutorial-modal');
  if (modal) modal.classList.remove('active');
  
  // Si acabamos el tutorial y el perfil está vacío, invitar a Configuración
  const prof = getProfile();
  if (!prof.emisorName && !prof.emisorNif) {
    setTimeout(() => {
      if (confirm('¡Genial! Ahora que conoces AUTOGEST, ¿te gustaría ir a "Mi Perfil" para configurar tus datos y cargar tu logo corporativo?')) {
        goToConfig();
      }
    }, 300);
  }
}

function resetTutorial() {
  startTutorial();
}

// --- EVALUACION DE MODELOS POR IAE (CONDITIONAL RENDERING) ---


// --- PERFIL FISCAL & SWITCHES ---


// --- VISUAL CARD CLASS SWITCHER ---


// --- IMPUESTOS CARD GENERATOR ---


// --- PRESESENTED STATUS SWITCHER ---


// --- SUB-NAVEGACION DE MODELOS (SPA) ---




// --- DETALLE MODELO 349 (INTRAC0MUNITARIAS) ---


// --- CONSOLIDACION MODELO 390 (RESUMEN ANUAL) ---


// --- ONBOARDING & BIENVENIDA FLOWS (PRIMER ARRANQUE) ---
function importBackupFromOnboarding(input) {
  const activeId = 'prof_' + Date.now();
  localStorage.setItem('autogest_active_profile_id', activeId);
  importBackup(input);
}
window.importBackupFromOnboarding = importBackupFromOnboarding;

async function exploreAppWithoutProfile() {
  await launchDemoSandbox();
}

function goToFacturaDirect() {
  return goToEditor('factura');
}
window.goToFacturaDirect = goToFacturaDirect;

function switchView(viewName) {
  if (viewName === 'exportaciones' && typeof goToExportaciones === 'function') return goToExportaciones();
  if (viewName === 'historial' && typeof goToHistorial === 'function') return goToHistorial();
  if (viewName === 'gastos' && typeof goToGastos === 'function') return goToGastos();
  if (viewName === 'crm' && typeof goToCrm === 'function') return goToCrm();
  if (viewName === 'fiscal' && typeof goToFiscal === 'function') return goToFiscal();
  if (viewName === 'config' && typeof goToConfig === 'function') return goToConfig();
  if (typeof goToMenu === 'function') return goToMenu();
}
window.switchView = switchView;

// --- PWA NATIVE SYSTEM BACK BUTTON ROUTING ENGINE ---
function pushViewToHistory(viewName) {
  if (history.state && history.state.view === viewName) return;
  history.pushState({ view: viewName }, '');
}

// Interceptar botón atrás de hardware en Android (Capacitor App Plugin)
if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
  window.Capacitor.Plugins.App.addListener('backButton', (data) => {
    // Si estamos en la raíz (ej. menú principal sin historial real)
    if (!data.canGoBack || (history.state && history.state.view === 'menu')) {
      // Preguntar si quiere salir o simplemente mandar a background
      window.Capacitor.Plugins.App.exitApp();
    } else {
      window.history.back();
    }
  });
}

window.addEventListener('popstate', function(event) {
  // En arquitectura V2 (cuando v2.js está activo o el estado es v2-*), delegar en el router de v2.js
  if (typeof switchV2Hub === 'function' || (event.state && event.state.type && String(event.state.type).startsWith('v2-'))) {
    return;
  }
  if (event.state && event.state.view) {
    const target = event.state.view;
    
    if (target === 'menu') {
      goToMenuDirect();
    } else if (target === 'onboarding') {
      showOnboarding();
    } else if (target === 'profile-selection') {
      goToProfileSelectionDirect();
    } else if (target === 'historial') {
      goToHistorialDirect();
    } else if (target === 'crm') {
      goToCrmDirect();
    } else if (target === 'productos') {
      goToProductosDirect();
    } else if (target === 'configuracion') {
      goToConfigDirect();
    } else if (target === 'gastos') {
      goToGastosDirect();
    } else if (target === 'contabilidad') {
      goToContabilidadDirect();
    } else if (target === 'fiscal') {
      goToFiscalDirect(currentFiscalPeriod);
    } else if (target === 'beneficios') {
      goToBeneficiosDirect(currentBeneficiosPeriod);
    } else if (target === 'patrimonio') {
      goToPatrimonioDirect();
    } else if (target === 'contratos') {
      goToContratosDirect();
    } else if (target === 'exportaciones') {
      goToExportacionesDirect();
    } else if (target === 'editor') {
      // Si volvemos atrás al editor, pero no hay datos válidos o se canceló
      history.back();
    } else if (target === 'profile-wizard') {
      openProfileWizardDirect();
    } else if (target === 'wikia') {
      goToWikiaDirect();
    }
  } else {
    const profiles = getProfilesList();
    const activeId = localStorage.getItem('autogest_active_profile_id');
    if (profiles.length > 0) {
      if (activeId) {
        goToMenuDirect();
      } else {
        goToProfileSelectionDirect();
      }
    } else {
      showOnboarding();
    }
  }
});

// Funciones de navegación directa (Direct) para evitar bucles de historial
function goToMenuDirect() {
  hideAllViews();
  const vm = document.getElementById('view-menu') || document.getElementById('view-hub-inicio');
  if (vm) vm.classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'none';
  const exitBtn = document.getElementById('btn-exit-profile');
  if (exitBtn) exitBtn.style.display = 'flex';
  const privBtn = document.getElementById('btn-privacy');
  if (privBtn) privBtn.style.display = 'flex';
  setHeaderSubtitle('header_panel_management', 'Panel de Gestión');
  checkSandboxBanner();
  updateDashboard();
  updateChecklistProgress();
}

function goToProfileSelectionDirect() {
  hideAllViews();
  setEntryScreenMode(true);
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'none';
  const exitBtn = document.getElementById('btn-exit-profile');
  if (exitBtn) exitBtn.style.display = 'none';
  const privBtn = document.getElementById('btn-privacy');
  if (privBtn) privBtn.style.display = 'none';
  const ayudasBtn = document.getElementById('btn-ayudas');
  if (ayudasBtn) ayudasBtn.style.display = 'none';
  setHeaderSubtitle('header_company_selection', 'Selección de Empresa');
  const logoEl = document.getElementById('header-logo-img');
  if (logoEl) logoEl.style.display = 'none';
  const titleTextEl = document.getElementById('header-title-text');
  if (titleTextEl) titleTextEl.textContent = 'AUTOGEST';
  renderProfileSelectionGrid();
  const sel = document.getElementById('view-profile-selection');
  if (sel) {
    sel.classList.add('active');
    sel.style.display = 'flex';
  }
}

async function goToHistorialDirect() {
  hideAllViews();
  const vh = document.getElementById('view-historial') || document.getElementById('view-hub-ventas');
  if (vh) vh.classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  setHeaderSubtitle('header_history', 'Historial');
  const fHist = document.getElementById('filter-history');
  if (fHist) fHist.value = 'all';
  const sHist = document.getElementById('search-history');
  if (sHist) sHist.value = '';
  await renderHistorial();
}

async function goToCrmDirect() {
  if (typeof switchV2Hub === 'function' && document.getElementById('view-hub-crm')) {
    return switchV2Hub('hub-crm', 'crm-clientes', false);
  }
  hideAllViews();
  const crmEl = document.getElementById('view-crm') || document.getElementById('view-hub-crm');
  if (crmEl) crmEl.classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  setHeaderSubtitle('header_crm', 'Directorio CRM');
  const searchInput = document.getElementById('search-crm');
  if (searchInput) searchInput.value = '';
  const formCont = document.getElementById('cliente-form-container');
  if (formCont) formCont.style.display = 'none';
  const provFormCont = document.getElementById('proveedor-form-container');
  if (provFormCont) provFormCont.style.display = 'none';
  renderCrm();
}

async function goToProductosDirect() {
  hideAllViews();
  document.getElementById('view-productos').classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_productos', 'Catálogo de Productos');
}

async function goToContratos() {
  pushViewToHistory('contratos');
  await goToContratosDirect();
}

async function goToContratosDirect() {
  hideAllViews();
  const viewContratos = document.getElementById('view-contratos');
  if (viewContratos) viewContratos.classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_contratos', 'Contratos y Gestión Documental');
  if (typeof initContractsView === 'function') {
    await initContractsView();
  }
}

async function goToConfigDirect() {
  hideAllViews();
  document.getElementById('view-configuracion').classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_profile_config', 'Configuración de Perfil');
  window.isNewProfileWizard = false;
  switchConfigTab('empresa');
  if (typeof applyFloatingHelpVisibility === 'function') applyFloatingHelpVisibility();
  
  populateConfigFields('empresa');
}

async function goToGastosDirect() {
  hideAllViews();
  document.getElementById('view-gastos').classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_expense_management', 'Gestión de Gastos');
  
  document.getElementById('g-prov').value = '';
  document.getElementById('g-concept').value = '';
  document.getElementById('g-base').value = '';
  document.getElementById('g-iva').value = '21';
  document.getElementById('g-total-label').textContent = '0,00 €';
  document.getElementById('autogest-gasto-cat').value = 'corriente';
  document.getElementById('g-cat-otro-wrap').style.display = 'none';
  document.getElementById('g-cat-otro').value = '';
  document.getElementById('g-fecha').value = new Date().toISOString().substring(0, 10);
  
  const prof = getProfile();
  if (prof.entityType === 'sociedad') {
    document.getElementById('g-bolsillo-wrap').style.display = 'block';
    document.querySelector('input[name="gasto_bolsillo"][value="empresa"]').checked = true;
  } else {
    document.getElementById('g-bolsillo-wrap').style.display = 'none';
  }

  document.getElementById('g-amort-check').checked = false;
  document.getElementById('g-amort-warning').style.display = 'none';
  toggleAmortCheck(false);
  
  currentGastoEditId = null;
  document.getElementById('btn-save-gasto').innerHTML = '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-check"/></svg> Guardar Gasto';
  document.getElementById('btn-cancel-edit-gasto').style.display = 'none';
  
  const searchGastoEl = document.getElementById('search-gasto');
  if (searchGastoEl) searchGastoEl.value = '';
  const searchGastoRegEl = document.getElementById('search-gasto-registry');
  if (searchGastoRegEl) searchGastoRegEl.value = '';
  
  await renderGastosList();
  
  // GASTO RECURRENTE FORM RESET
  document.getElementById('gr-prov').value = '';
  document.getElementById('gr-concept').value = '';
  document.getElementById('gr-base').value = '';
  document.getElementById('gr-iva').value = '21';
  document.getElementById('gr-total-label').textContent = '0,00 €';
  document.getElementById('gr-cat').value = 'corriente';
  document.getElementById('gr-cat-otro-wrap').style.display = 'none';
  document.getElementById('gr-cat-otro').value = '';
  document.getElementById('gr-frecuencia').value = 'mensual';
  document.getElementById('gr-fecha-inicio').value = new Date().toISOString().substring(0, 10);
  document.getElementById('gr-fecha-fin').value = '';
  
  currentRecurrenteEditId = null;
  document.getElementById('btn-save-recurrente').innerHTML = '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-check"/></svg> Guardar Plantilla';
  document.getElementById('btn-cancel-edit-recurrente').style.display = 'none';
  
  document.getElementById('search-recurrente-list').value = '';
  
  await renderRecurrentesList();
}

async function goToContabilidadDirect() {
  hideAllViews();
  document.getElementById('view-contabilidad').classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_official_models', 'Modelos Oficiales');
  
  if (typeof initContabilidadView === 'function') {
    await initContabilidadView();
  } else if (typeof renderContabilidad === 'function') {
    await renderContabilidad();
  }
  if (typeof switchTaxTab === 'function' && typeof activeTaxTab !== 'undefined') {
    switchTaxTab(activeTaxTab);
  }
}

async function goToFiscal(period = 'mes', subtab = 'resumen') {
  pushViewToHistory('fiscal');
  await goToFiscalDirect(period, subtab);
}

async function goToFiscalDirect(period = 'mes', subtab = 'resumen') {
  currentFiscalPeriod = period;
  hideAllViews();
  document.getElementById('view-fiscal').classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_fiscal_summary', 'Gestión y Planificación Fiscal');

  if (document.getElementById('f-tab-mes')) {
    document.getElementById('f-tab-mes').classList.toggle('active', period === 'mes');
    document.getElementById('f-tab-trimestre').classList.toggle('active', period === 'trimestre');
    document.getElementById('f-tab-anio').classList.toggle('active', period === 'anio');
  }

  if (typeof switchFiscalSubTab === 'function') {
    switchFiscalSubTab(subtab);
  }

  await renderFiscalDetails();
}
// --- Resumen de Beneficios View Logic ---
let currentBeneficiosPeriod = 'mes';
if (typeof window !== 'undefined') {
  window.currentBeneficiosPeriod = currentBeneficiosPeriod;
}

function switchBeneficiosPeriod(period) {
  currentBeneficiosPeriod = period;
  if (typeof window !== 'undefined') {
    window.currentBeneficiosPeriod = period;
  }
  const tabMes = document.getElementById('b-tab-mes');
  const tabTri = document.getElementById('b-tab-trimestre');
  const tabAnio = document.getElementById('b-tab-anio');
  if (tabMes) tabMes.classList.toggle('active', period === 'mes');
  if (tabTri) tabTri.classList.toggle('active', period === 'trimestre');
  if (tabAnio) tabAnio.classList.toggle('active', period === 'anio');

  renderBeneficiosDetails();
}

async function goToBeneficios(period = 'mes') {
  currentBeneficiosPeriod = period;
  if (typeof window !== 'undefined') {
    window.currentBeneficiosPeriod = period;
  }
  const tabMes = document.getElementById('b-tab-mes');
  const tabTri = document.getElementById('b-tab-trimestre');
  const tabAnio = document.getElementById('b-tab-anio');
  if (tabMes) tabMes.classList.toggle('active', period === 'mes');
  if (tabTri) tabTri.classList.toggle('active', period === 'trimestre');
  if (tabAnio) tabAnio.classList.toggle('active', period === 'anio');

  if (typeof switchV2Hub === 'function') {
    return switchV2Hub('hub-fiscal', 'fiscal-beneficios');
  }

  pushViewToHistory('beneficios');
  hideAllViews();
  const vBenef = document.getElementById('view-beneficios');
  if (vBenef) vBenef.classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  setHeaderSubtitle('header_profit_summary', 'Resumen de Beneficios');

  await renderBeneficiosDetails();
}

async function goToBeneficiosDirect(period = 'mes') {
  currentBeneficiosPeriod = period;
  if (typeof window !== 'undefined') {
    window.currentBeneficiosPeriod = period;
  }
  const tabMes = document.getElementById('b-tab-mes');
  const tabTri = document.getElementById('b-tab-trimestre');
  const tabAnio = document.getElementById('b-tab-anio');
  if (tabMes) tabMes.classList.toggle('active', period === 'mes');
  if (tabTri) tabTri.classList.toggle('active', period === 'trimestre');
  if (tabAnio) tabAnio.classList.toggle('active', period === 'anio');

  if (typeof switchV2Hub === 'function') {
    return switchV2Hub('hub-fiscal', 'fiscal-beneficios', false);
  }

  hideAllViews();
  const vBenef = document.getElementById('view-beneficios');
  if (vBenef) vBenef.classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  setHeaderSubtitle('header_profit_summary', 'Resumen de Beneficios');

  await renderBeneficiosDetails();
}

async function goToExportaciones() {
  pushViewToHistory('exportaciones');
  await goToExportacionesDirect();
}

async function goToExportacionesDirect() {
  hideAllViews();
  const vExport = document.getElementById('view-exportaciones');
  if (vExport) vExport.classList.add('active');
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';
  setHeaderSubtitle('header_exports', 'Exportaciones e Informes');
}

async function renderBeneficiosDetails() {
  try {
    const docs = (await getAllFromDB()) || [];
    const allGastos = (await getAllGastosFromDB()) || [];
    
    const d = new Date();
    const currentMonth = d.getMonth();
    const currentYear = d.getFullYear();
    const currentQuarter = Math.floor(currentMonth / 3);

    const activePeriod = (typeof window !== 'undefined' && window.currentBeneficiosPeriod) || currentBeneficiosPeriod || 'mes';
    currentBeneficiosPeriod = activePeriod;

    let startDate, endDate;
    if (activePeriod === 'mes') {
      startDate = new Date(currentYear, currentMonth, 1);
      endDate = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
    } else if (activePeriod === 'trimestre') {
      startDate = new Date(currentYear, currentQuarter * 3, 1);
      endDate = new Date(currentYear, (currentQuarter + 1) * 3, 0, 23, 59, 59);
    } else {
      startDate = new Date(currentYear, 0, 1);
      endDate = new Date(currentYear, 12, 0, 23, 59, 59);
    }

    const parseToDate = (val) => {
      if (!val) return null;
      if (typeof parseDateToObj === 'function') {
        const parsed = parseDateToObj(val);
        if (parsed && !isNaN(parsed.getTime())) return parsed;
      }
      const parsed = new Date(val);
      return isNaN(parsed.getTime()) ? null : parsed;
    };

    let totalFacturado = 0;
    let totalPendientesCobroPeriodoAmt = 0;
    let totalGastosVal = 0;
    
    let ivaDevengado = 0;
    let retencionesSoportadas = 0;
    let brutoFacturado = 0;
    
    docs.forEach(doc => {
      if (doc && doc.type === 'factura' && !doc.isOmitted && !doc.anulada) {
        const docDate = parseToDate(doc.fecha);
        if (docDate && docDate.getTime() >= startDate.getTime() && docDate.getTime() <= endDate.getTime()) {
          const tot = Number(doc.total) || 0;
          totalFacturado += tot;
          ivaDevengado += Number(doc.ivaAmt) || 0;
          retencionesSoportadas += Number(doc.irpfAmt) || 0;
          brutoFacturado += Number(doc.bruto) || 0;
          if (doc.status === 'pendiente') {
            totalPendientesCobroPeriodoAmt += tot;
          }
        }
      }
    });

    let ivaDeducible = 0;
    let baseGastos = 0;

    allGastos.forEach(g => {
      if (!g || g.anulado) return;
      const isInv = (g.tipo === 'inversion' || g.plazoTipo === 'leasing') && g.plazoTipo !== 'renting';

      if (g.isVirtualParent && g.plazoNum > 0) {
        if (g.plazoTipo === 'prestamo') {
          const gDate = parseToDate(g.fecha);
          if (gDate && gDate.getTime() >= startDate.getTime() && gDate.getTime() <= endDate.getTime()) {
            ivaDeducible += Number(g.ivaAmt) || 0;
          }
        } else {
          const ivaPerInst = (Number(g.ivaAmt) || 0) / g.plazoNum;
          for (let i = 0; i < g.plazoNum; i++) {
            const instDateStr = typeof calculateInstallmentDate === 'function'
              ? calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo)
              : g.fecha;
            const iDate = parseToDate(instDateStr);
            if (iDate && iDate.getTime() >= startDate.getTime() && iDate.getTime() <= endDate.getTime()) {
              ivaDeducible += ivaPerInst;
            }
          }
        }

        if (g.plazoTipo === 'prestamo' || g.plazoTipo === 'leasing') {
          if (isInv) {
            const gDate = parseToDate(g.fecha);
            if (gDate && gDate.getTime() <= endDate.getTime()) {
              const startAmort = gDate.getTime() < startDate.getTime() ? startDate : gDate;
              const msDiff = endDate.getTime() - startAmort.getTime();
              let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
              if (daysActive < 0) daysActive = 0;
              const periodDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
              if (daysActive > periodDays) daysActive = periodDays;

              const annualAmort = (Number(g.base) || 0) * ((Number(g.amortPct) || 10) / 100);
              const dailyAmort = annualAmort / (typeof DAYS_PER_YEAR !== 'undefined' ? DAYS_PER_YEAR : 365);
              const amortCalculated = dailyAmort * daysActive;
              totalGastosVal += amortCalculated;
              baseGastos += amortCalculated;
            }
          }
          const interestPerInst = (Number(g.plazoInteresTotal) || 0) / g.plazoNum;
          for (let i = 0; i < g.plazoNum; i++) {
            const instDateStr = typeof calculateInstallmentDate === 'function'
              ? calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo)
              : g.fecha;
            const iDate = parseToDate(instDateStr);
            if (iDate && iDate.getTime() >= startDate.getTime() && iDate.getTime() <= endDate.getTime()) {
              totalGastosVal += interestPerInst;
              baseGastos += interestPerInst;
            }
          }
        } else {
          const totalPerInst = (Number(g.total) || 0) / g.plazoNum;
          const basePerInst = (Number(g.base) || 0) / g.plazoNum;
          for (let i = 0; i < g.plazoNum; i++) {
            const instDateStr = typeof calculateInstallmentDate === 'function'
              ? calculateInstallmentDate(g.fecha, i, g.plazoFrecuencia, g.plazoDiaCargo)
              : g.fecha;
            const iDate = parseToDate(instDateStr);
            if (iDate && iDate.getTime() >= startDate.getTime() && iDate.getTime() <= endDate.getTime()) {
              totalGastosVal += totalPerInst;
              baseGastos += basePerInst;
            }
          }
        }
      } else {
        const gDate = parseToDate(g.fecha);
        const inPeriod = gDate && (gDate.getTime() >= startDate.getTime() && gDate.getTime() <= endDate.getTime());
        
        if (inPeriod) {
          ivaDeducible += Number(g.ivaAmt) || 0;
        }

        if (g.tipo === 'inversion') {
          if (gDate && gDate.getTime() <= endDate.getTime()) {
            const startAmort = gDate.getTime() < startDate.getTime() ? startDate : gDate;
            const msDiff = endDate.getTime() - startAmort.getTime();
            let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
            if (daysActive < 0) daysActive = 0;
            
            const periodDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
            if (daysActive > periodDays) daysActive = periodDays;

            const annualAmort = (Number(g.base) || 0) * ((Number(g.amortPct) || 10) / 100);
            const dailyAmort = annualAmort / (typeof DAYS_PER_YEAR !== 'undefined' ? DAYS_PER_YEAR : 365);
            const amortCalculated = dailyAmort * daysActive;
            totalGastosVal += amortCalculated;
            baseGastos += amortCalculated;
          }
        } else {
          if (inPeriod) {
            totalGastosVal += Number(g.total) || 0;
            baseGastos += Number(g.base) || 0;
          }
        }
      }
    });

    totalFacturado = Math.round((totalFacturado + Number.EPSILON) * 100) / 100;
    totalGastosVal = Math.round((totalGastosVal + Number.EPSILON) * 100) / 100;
    const beneficio = Math.round((totalFacturado - totalGastosVal + Number.EPSILON) * 100) / 100;

    const profBenef = typeof getProfile === 'function' ? getProfile() : {};
    const isDomBenef = profBenef && (profBenef.entityType === 'personal' || profBenef.entityType === 'jubilado');
    let ivaEstimado = Math.round((ivaDevengado - ivaDeducible + Number.EPSILON) * 100) / 100;
    const rendimientoVal = Math.round((brutoFacturado - baseGastos + Number.EPSILON) * 100) / 100;
    const fracRate = typeof IRPF_FRACCION_RATE !== 'undefined' ? IRPF_FRACCION_RATE : 0.20;
    const pagoFracVal = rendimientoVal > 0 ? Math.round((rendimientoVal * fracRate + Number.EPSILON) * 100) / 100 : 0;
    let irpfEstimado = Math.round((pagoFracVal - retencionesSoportadas + Number.EPSILON) * 100) / 100;
    
    let ivaReserva = (!isDomBenef && ivaEstimado > 0) ? ivaEstimado : 0;
    let irpfReserva = irpfEstimado > 0 ? irpfEstimado : 0;
    let totalExigibleBenef = Math.round((ivaReserva + irpfReserva + Number.EPSILON) * 100) / 100;
    let reservaTotal = totalExigibleBenef;
    let benefTaxSummary = null;

    if (typeof calculateTaxReserveSummary === 'function' && !isDomBenef) {
      const benefQuarterParam = activePeriod === 'trimestre' ? (currentQuarter + 1) : null;
      benefTaxSummary = calculateTaxReserveSummary(docs, allGastos, profBenef, currentYear, benefQuarterParam, startDate, endDate);
      if (benefTaxSummary) {
        ivaReserva = Number(benefTaxSummary.ivaReserva) || 0;
        irpfReserva = Number(benefTaxSummary.irpfOrIsReserva) || 0;
        totalExigibleBenef = Number(benefTaxSummary.totalExigible) || 0;
        reservaTotal = Number(benefTaxSummary.totalReserva) || totalExigibleBenef;
        ivaEstimado = ivaReserva;
        irpfEstimado = irpfReserva;
      }
    }

    const liquidez = Math.round((totalFacturado - totalPendientesCobroPeriodoAmt - totalGastosVal - totalExigibleBenef + Number.EPSILON) * 100) / 100;

    const ingEl = document.getElementById('beneficios-ingresos');
    if (ingEl) ingEl.textContent = eur(totalFacturado) + ' €';
    const gasEl = document.getElementById('beneficios-gastos');
    if (gasEl) gasEl.textContent = eur(totalGastosVal) + ' €';
    
    const beneficioEl = document.getElementById('beneficios-neto');
    if (beneficioEl) {
      beneficioEl.textContent = (beneficio >= 0 ? '+' : '') + eur(beneficio) + ' €';
      beneficioEl.style.color = beneficio >= 0 ? 'var(--success)' : 'var(--danger)';
    }

    const liquidezEl = document.getElementById('beneficios-liquidez');
    if (liquidezEl) {
      liquidezEl.textContent = (liquidez >= 0 ? '+' : '') + eur(liquidez) + ' €';
      liquidezEl.style.color = liquidez >= 0 ? 'var(--success)' : 'var(--danger)';
    }

    const taxIvaLblEl = document.getElementById('beneficios-tax-iva-label');
    if (taxIvaLblEl && benefTaxSummary && benefTaxSummary.ivaLabel) {
      taxIvaLblEl.textContent = benefTaxSummary.ivaLabel;
    }

    const taxIrpfLblEl = document.getElementById('beneficios-tax-irpf-label');
    if (taxIrpfLblEl && benefTaxSummary && benefTaxSummary.directLabel) {
      taxIrpfLblEl.textContent = benefTaxSummary.directLabel;
    }

    const taxIvaEl = document.getElementById('beneficios-tax-iva');
    if (taxIvaEl) {
      taxIvaEl.textContent = eur(ivaEstimado) + ' €';
      taxIvaEl.style.color = ivaEstimado > 0 ? 'var(--danger)' : 'var(--success)';
    }
    
    const taxIrpfEl = document.getElementById('beneficios-tax-irpf');
    if (taxIrpfEl) {
      taxIrpfEl.textContent = eur(irpfEstimado) + ' €';
      taxIrpfEl.style.color = irpfEstimado > 0 ? 'var(--danger)' : 'var(--success)';
    }
    
    const resTotEl = document.getElementById('beneficios-reserva-total');
    if (resTotEl) resTotEl.textContent = eur(reservaTotal) + ' €';

    let monthsToRender = [];
    if (activePeriod === 'mes') {
      monthsToRender.push(currentMonth);
    } else if (activePeriod === 'trimestre') {
      const startM = currentQuarter * 3;
      monthsToRender = [startM, startM + 1, startM + 2];
    } else {
      monthsToRender = Array.from({length: 12}, (_, i) => i);
    }

    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const tableBody = document.getElementById('beneficios-table-body');
    if (tableBody) tableBody.innerHTML = '';

    const monthlyData = monthsToRender.map(m => {
      let mFacturado = 0;
      let mGastos = 0;

      docs.forEach(doc => {
        if (doc && doc.type === 'factura' && !doc.isOmitted && !doc.anulada) {
          const docDate = parseToDate(doc.fecha);
          if (docDate && docDate.getFullYear() === currentYear && docDate.getMonth() === m) {
            mFacturado += Number(doc.total) || 0;
          }
        }
      });

      allGastos.forEach(g => {
        if (!g || g.anulado) return;
        const gDate = parseToDate(g.fecha);
        if (!gDate) return;
        const docMonth = gDate.getMonth();
        const docYear = gDate.getFullYear();

        if (docYear === currentYear && docMonth === m) {
          if (g.tipo === 'inversion') {
            const startM = new Date(currentYear, m, 1);
            const endM = new Date(currentYear, m + 1, 0, 23, 59, 59);
            if (gDate.getTime() <= endM.getTime()) {
              const startAmort = gDate.getTime() < startM.getTime() ? startM : gDate;
              const msDiff = endM.getTime() - startAmort.getTime();
              let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
              if (daysActive < 0) daysActive = 0;
              const periodDays = Math.ceil((endM.getTime() - startM.getTime()) / (1000 * 60 * 60 * 24));
              if (daysActive > periodDays) daysActive = periodDays;

              const annualAmort = (Number(g.base) || 0) * ((Number(g.amortPct) || 10) / 100);
              const dailyAmort = annualAmort / (typeof DAYS_PER_YEAR !== 'undefined' ? DAYS_PER_YEAR : 365);
              const amortCalculated = dailyAmort * daysActive;
              mGastos += amortCalculated;
            }
          } else {
            mGastos += Number(g.total) || 0;
          }
        }
      });

      mFacturado = Math.round((mFacturado + Number.EPSILON) * 100) / 100;
      mGastos = Math.round((mGastos + Number.EPSILON) * 100) / 100;
      const mBeneficio = Math.round((mFacturado - mGastos + Number.EPSILON) * 100) / 100;
      let mMargen = 0;
      if (mFacturado > 0) {
        mMargen = Math.round(((mBeneficio / mFacturado) * 100 + Number.EPSILON) * 100) / 100;
      }

      return {
        monthIdx: m,
        monthName: monthNames[m],
        ingresos: mFacturado,
        gastos: mGastos,
        beneficio: mBeneficio,
        margen: mMargen
      };
    });

    if (tableBody) {
      monthlyData.forEach(row => {
        const marginText = row.ingresos > 0 ? `${row.margen > 0 ? '+' : ''}${eur(row.margen)}%` : '—';
        const beneficioStyle = row.beneficio >= 0 ? 'color: var(--success); font-weight: bold;' : 'color: var(--danger); font-weight: bold;';
        tableBody.innerHTML += `
          <tr>
            <td style="padding: 8px 4px; font-weight: 600;">${row.monthName}</td>
            <td style="padding: 8px 4px; text-align: right; color: var(--primary); font-weight: 600;">${eur(row.ingresos)} €</td>
            <td style="padding: 8px 4px; text-align: right; color: var(--danger);">${eur(row.gastos)} €</td>
            <td style="padding: 8px 4px; text-align: right; ${beneficioStyle}">${row.beneficio >= 0 ? '+' : ''}${eur(row.beneficio)} €</td>
            <td style="padding: 8px 4px; text-align: right; color: var(--text-dim);">${marginText}</td>
          </tr>
        `;
      });
    }

    const chartContainer = document.getElementById('beneficios-chart');
    if (chartContainer) {
      chartContainer.innerHTML = '';
      
      const allVals = monthlyData.flatMap(r => [r.ingresos, r.gastos]);
      const maxVal = Math.max(...allVals, 100);

      let barsHtml = '';
      monthlyData.forEach(row => {
        const ingPct = Math.min(100, Math.max(0, (row.ingresos / maxVal) * 100));
        const gasPct = Math.min(100, Math.max(0, (row.gastos / maxVal) * 100));

        barsHtml += `
          <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1;">
            <div style="display: flex; align-items: flex-end; gap: 4px; height: 100px; width: 100%; justify-content: center;">
              <div style="width: 14px; display: flex; flex-direction: column; justify-content: flex-end; height: 100%; align-items: center;">
                <span style="font-size: 7px; color: var(--primary); font-weight: 700; margin-bottom: 2px; writing-mode: vertical-rl; transform: rotate(180deg);">${row.ingresos > 0 ? eur(row.ingresos) : ''}</span>
                <div class="chart-bar" style="height: 0px; width: 100%; background: var(--primary); border-radius: 3px 3px 0 0; transition: height 0.4s ease;" data-h="${ingPct}%"></div>
              </div>
              <div style="width: 14px; display: flex; flex-direction: column; justify-content: flex-end; height: 100%; align-items: center;">
                <span style="font-size: 7px; color: var(--danger); font-weight: 700; margin-bottom: 2px; writing-mode: vertical-rl; transform: rotate(180deg);">${row.gastos > 0 ? eur(row.gastos) : ''}</span>
                <div class="chart-bar" style="height: 0px; width: 100%; background: var(--danger); border-radius: 3px 3px 0 0; transition: height 0.4s ease;" data-h="${gasPct}%"></div>
              </div>
            </div>
            <span style="font-size: 9px; font-weight: 700; color: var(--text-dim); text-align: center; margin-top: 4px;">${row.monthName.substring(0,3)}</span>
          </div>
        `;
      });

      chartContainer.innerHTML = barsHtml;
      setTimeout(() => {
        chartContainer.querySelectorAll('.chart-bar').forEach(b => {
          b.style.height = b.getAttribute('data-h');
        });
      }, 50);
    }

    if (typeof renderCashFlowForecastWidget === 'function') {
      renderCashFlowForecastWidget();
    }

    if (typeof initPricingPowerCalculator === 'function') {
      await initPricingPowerCalculator(allGastos, docs);
    }
  } catch (err) {
    console.error('[AUTOGEST] Error in renderBeneficiosDetails:', err);
  }
}

// ============================================================================
// [P-08] MOTOR DE PRICING POWER & TARIFA HORA MÍNIMA VIABLE (CEREBRO FINANCIERO)
// ============================================================================

/**
 * Calcula la Tarifa Hora de Supervivencia (Break-Even) y la Tarifa Hora Mínima Viable Recomendada
 * absorbiendo Costes Fijos, Cuota RETA, Sueldo Neto Deseado y Reserva Fiscal de IRPF.
 * @param {Object} params - Parámetros económicos
 * @returns {Object} Resultado detallado de Pricing Power & Unit Economics
 */
function calculateMinimumViableHourlyRate(params = {}) {
  const sueldoNetoMensual = Math.max(0, parseFloat(params.sueldoNetoMensual !== undefined ? params.sueldoNetoMensual : 2000) || 0);
  const costesFijosMensuales = Math.max(0, parseFloat(params.costesFijosMensuales !== undefined ? params.costesFijosMensuales : 0) || 0);
  const cuotaRetaMensual = Math.max(0, parseFloat(params.cuotaRetaMensual !== undefined ? params.cuotaRetaMensual : 310) || 0);
  const irpfRateRaw = parseFloat(params.irpfRate !== undefined ? params.irpfRate : 20);
  const irpfRate = Math.min(80, Math.max(0, isNaN(irpfRateRaw) ? 20 : irpfRateRaw));
  const semanasRaw = parseFloat(params.semanasAnio !== undefined ? params.semanasAnio : 46);
  const semanasAnio = Math.min(52, Math.max(1, isNaN(semanasRaw) || semanasRaw <= 0 ? 46 : semanasRaw));
  const horasRaw = parseFloat(params.horasSemana !== undefined ? params.horasSemana : 25);
  const horasSemana = Math.min(168, Math.max(1, isNaN(horasRaw) || horasRaw <= 0 ? 25 : horasRaw));
  const ivaRateVal = Math.max(0, parseFloat(params.ivaRate !== undefined ? params.ivaRate : 21) || 21);

  const horasFacturablesAnuales = Math.max(1, Math.round((semanasAnio * horasSemana + Number.EPSILON) * 100) / 100);
  const horasFacturablesMensuales = Math.round(((horasFacturablesAnuales / 12) + Number.EPSILON) * 100) / 100;

  const costesFijosAnuales = Math.round((costesFijosMensuales * 12 + Number.EPSILON) * 100) / 100;
  const retaAnual = Math.round((cuotaRetaMensual * 12 + Number.EPSILON) * 100) / 100;
  const costeEstructuraAnual = Math.round((costesFijosAnuales + retaAnual + Number.EPSILON) * 100) / 100;

  // 1) Tarifa Hora de Supervivencia (Break-Even / Punto Muerto: 0 € sueldo neto)
  const tarifaSupervivencia = Math.round(((costeEstructuraAnual / horasFacturablesAnuales) + Number.EPSILON) * 100) / 100;

  // 2) Tarifa Hora Mínima Viable Recomendada (Sueldo Neto + Reserva IRPF + Costes Fijos + RETA)
  const sueldoNetoAnual = Math.round((sueldoNetoMensual * 12 + Number.EPSILON) * 100) / 100;
  const factorIrpf = 1 - (irpfRate / 100);
  const rendimientoAntesImpuestosAnual = factorIrpf > 0
    ? Math.round(((sueldoNetoAnual / factorIrpf) + Number.EPSILON) * 100) / 100
    : sueldoNetoAnual;
  const provisionIrpfAnual = Math.round((rendimientoAntesImpuestosAnual - sueldoNetoAnual + Number.EPSILON) * 100) / 100;
  const provisionIrpfMensual = Math.round(((provisionIrpfAnual / 12) + Number.EPSILON) * 100) / 100;

  const brutoNecesarioAnual = Math.round((costeEstructuraAnual + rendimientoAntesImpuestosAnual + Number.EPSILON) * 100) / 100;
  const facturacionMensualObjetivo = Math.round(((brutoNecesarioAnual / 12) + Number.EPSILON) * 100) / 100;

  const tarifaHoraMinima = Math.round(((brutoNecesarioAnual / horasFacturablesAnuales) + Number.EPSILON) * 100) / 100;
  const tarifaHoraConIva = Math.round(((tarifaHoraMinima * (1 + (ivaRateVal / 100))) + Number.EPSILON) * 100) / 100;
  const precioDiaJornada = Math.round(((tarifaHoraMinima * 8) + Number.EPSILON) * 100) / 100;

  const splitEstructura = tarifaSupervivencia;
  const splitIrpf = Math.round(((provisionIrpfAnual / horasFacturablesAnuales) + Number.EPSILON) * 100) / 100;
  const splitSueldo = Math.round(((sueldoNetoAnual / horasFacturablesAnuales) + Number.EPSILON) * 100) / 100;

  return {
    sueldoNetoMensual,
    costesFijosMensuales,
    cuotaRetaMensual,
    irpfRate,
    semanasAnio,
    horasSemana,
    ivaRate: ivaRateVal,
    horasFacturablesAnuales,
    horasFacturablesMensuales,
    costesFijosAnuales,
    retaAnual,
    costeEstructuraAnual,
    sueldoNetoAnual,
    rendimientoAntesImpuestosAnual,
    provisionIrpfAnual,
    provisionIrpfMensual,
    brutoNecesarioAnual,
    facturacionMensualObjetivo,
    tarifaSupervivencia,
    breakEvenHourlyRate: tarifaSupervivencia,
    tarifaHoraMinima,
    recommendedHourlyRate: tarifaHoraMinima,
    tarifaHoraConIva,
    precioDiaJornada,
    dailyRate8h: precioDiaJornada,
    desgloseHora: {
      estructura: splitEstructura,
      irpf: splitIrpf,
      sueldoNeto: splitSueldo
    }
  };
}

/**
 * Estima automáticamente los costes fijos mensuales del negocio a partir de los gastos recurrentes
 * y la media mensual de gastos operativos del ejercicio actual (excluyendo gastos personales y RETA).
 */
function estimateMonthlyFixedCostsForPricing(allGastos = [], recurrentes = []) {
  const gastosList = Array.isArray(allGastos) ? allGastos : [];
  const recList = Array.isArray(recurrentes) ? recurrentes : [];

  // 1. Sumar plantillas recurrentes activas de gasto (si existen)
  let recurringSum = 0;
  recList.forEach(r => {
    if (!r || r.activo === false) return;
    const cat = String(r.categoria || '').toLowerCase();
    const conc = String(r.concepto || r.proveedor || '').toLowerCase();
    if (cat === 'tributos' && (conc.includes('reta') || conc.includes('autonomo') || conc.includes('autónomo') || conc.includes('seguridad social'))) {
      return; // Evitar duplicar RETA
    }
    const baseVal = parseFloat(r.base !== undefined ? r.base : r.total) || 0;
    if (baseVal <= 0) return;
    const freq = String(r.frecuencia || 'mensual').toLowerCase();
    if (freq === 'trimestral') recurringSum += baseVal / 3;
    else if (freq === 'anual') recurringSum += baseVal / 12;
    else if (freq === 'semanal') recurringSum += baseVal * 4.33;
    else recurringSum += baseVal;
  });

  // 2. Sumar gastos marcados como recurrentes o calcular media mensual de gastos corrientes del año
  const currentYear = new Date().getFullYear();
  const currentMonthIdx = new Date().getMonth(); // 0..11
  const elapsedMonths = Math.max(1, currentMonthIdx + 1);

  let flaggedRecurringMonthly = 0;
  let annualOperatingBaseSum = 0;

  gastosList.forEach(g => {
    if (!g || g.bolsillo === 'personal') return;
    const cat = String(g.categoria || '').toLowerCase();
    const conc = String(g.concepto || g.proveedor || g.prov || '').toLowerCase();
    if (cat === 'tributos' && (conc.includes('reta') || conc.includes('autonomo') || conc.includes('autónomo') || conc.includes('seguridad social'))) {
      return; // Excluir cuota RETA porque tiene su casilla dedicada
    }
    const baseAmt = parseFloat(g.base !== undefined ? g.base : g.total) || 0;
    if (baseAmt <= 0) return;

    const gDate = typeof parseDateToObj === 'function' ? parseDateToObj(g.fecha) : new Date(g.fecha);
    const isCurrentYear = gDate && !isNaN(gDate.getTime()) && gDate.getFullYear() === currentYear;

    if (g.recurrente === true || g.esRecurrente === true) {
      if (isCurrentYear && gDate.getMonth() === currentMonthIdx) {
        flaggedRecurringMonthly += baseAmt;
      }
    }
    if (isCurrentYear) {
      if (g.tipo === 'inversion') {
        const pct = (parseFloat(g.amortPct) || 10) / 100;
        annualOperatingBaseSum += (baseAmt * pct);
      } else {
        annualOperatingBaseSum += baseAmt;
      }
    }
  });

  const avgMonthlyOperating = annualOperatingBaseSum / elapsedMonths;
  const bestEstimate = Math.max(recurringSum, flaggedRecurringMonthly, avgMonthlyOperating);
  return Math.round((bestEstimate + Number.EPSILON) * 100) / 100;
}

window._pricingPowerInitialized = false;
window._pricingPowerManualFixedCosts = false;

async function initPricingPowerCalculator(customGastos = null, customDocs = null) {
  const card = document.getElementById('pricing-power-calculator-card');
  if (!card) return;

  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const entityType = (prof.entityType || 'autonomo').toLowerCase();
  if (entityType === 'personal' || entityType === 'jubilado') {
    card.style.display = 'none';
    return;
  }
  card.style.display = '';

  const allGastos = Array.isArray(customGastos) ? customGastos : ((typeof getAllGastosFromDB === 'function' ? await getAllGastosFromDB() : []) || []);
  const docs = Array.isArray(customDocs) ? customDocs : ((typeof getAllFromDB === 'function' ? await getAllFromDB() : []) || []);
  let recurrentes = [];
  if (typeof getAllRecurrentesFromDB === 'function') {
    try { recurrentes = (await getAllRecurrentesFromDB()) || []; } catch (_) {}
  }

  const savedCfg = prof.pricingConfig || {};
  const autoFixedCosts = estimateMonthlyFixedCostsForPricing(allGastos, recurrentes);

  // Pre-cargar Cuota RETA desde perfil o motor RETA
  let defaultReta = parseFloat(savedCfg.cuotaRetaMensual);
  if (isNaN(defaultReta) || defaultReta <= 0) {
    defaultReta = parseFloat(prof.retaCuota) || parseFloat(prof.cuotaRetaManual) || 0;
    if (defaultReta <= 0 && typeof calculateEstimatedRetaProjection === 'function') {
      try {
        const curQ = Math.floor(new Date().getMonth() / 3) + 1;
        const proj = calculateEstimatedRetaProjection(docs, allGastos, prof, new Date().getFullYear(), curQ);
        if (proj && proj.minQuota > 0) defaultReta = proj.minQuota;
      } catch (_) {}
    }
    if (defaultReta <= 0) defaultReta = 310;
  }

  const defaultSueldo = savedCfg.sueldoNetoMensual !== undefined ? savedCfg.sueldoNetoMensual : 2000;
  const defaultCostes = (savedCfg.costesFijosMensuales !== undefined && (savedCfg.costesFijosMensuales > 0 || autoFixedCosts === 0))
    ? savedCfg.costesFijosMensuales
    : autoFixedCosts;
  const defaultIrpf = savedCfg.irpfRate !== undefined ? savedCfg.irpfRate : 20;
  const defaultSemanas = savedCfg.semanasAnio !== undefined ? savedCfg.semanasAnio : 46;
  const defaultHoras = savedCfg.horasSemana !== undefined ? savedCfg.horasSemana : 25;

  const setInputIfNotFocused = (id, val) => {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el) {
      el.value = val;
    }
  };

  setInputIfNotFocused('pp-input-sueldo', defaultSueldo);
  if (!window._pricingPowerManualFixedCosts) {
    setInputIfNotFocused('pp-input-costes-fijos', defaultCostes);
  }
  setInputIfNotFocused('pp-input-reta', Math.round(defaultReta * 100) / 100);
  setInputIfNotFocused('pp-input-irpf', defaultIrpf);
  setInputIfNotFocused('pp-input-semanas', defaultSemanas);
  setInputIfNotFocused('pp-input-horas-semana', defaultHoras);

  const hintEl = document.getElementById('pp-costes-fijos-hint');
  if (hintEl) {
    hintEl.textContent = autoFixedCosts > 0
      ? `Media detectada en tus gastos: ${eur(autoFixedCosts)} €/mes`
      : 'Sin gastos aún (edítalo manualmente)';
  }

  updatePricingPowerCalculatorUI();
}

async function recalculateAutoFixedCostsForPricing() {
  window._pricingPowerManualFixedCosts = false;
  const allGastos = (typeof getAllGastosFromDB === 'function' ? await getAllGastosFromDB() : []) || [];
  let recurrentes = [];
  if (typeof getAllRecurrentesFromDB === 'function') {
    try { recurrentes = (await getAllRecurrentesFromDB()) || []; } catch (_) {}
  }
  const autoFixed = estimateMonthlyFixedCostsForPricing(allGastos, recurrentes);
  const el = document.getElementById('pp-input-costes-fijos');
  if (el) el.value = autoFixed;
  updatePricingPowerCalculatorUI();
}

function onPricingPowerInputChange(isManualFixedCost = false) {
  if (isManualFixedCost) {
    window._pricingPowerManualFixedCosts = true;
  }
  updatePricingPowerCalculatorUI();
}

function getPricingPowerInputsFromDOM() {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const ivaRateVal = prof.ivaRateA !== undefined ? parseFloat(prof.ivaRateA) : 21;
  return {
    sueldoNetoMensual: parseFloat(document.getElementById('pp-input-sueldo')?.value || 0) || 0,
    costesFijosMensuales: parseFloat(document.getElementById('pp-input-costes-fijos')?.value || 0) || 0,
    cuotaRetaMensual: parseFloat(document.getElementById('pp-input-reta')?.value || 0) || 0,
    irpfRate: parseFloat(document.getElementById('pp-input-irpf')?.value || 0) || 0,
    semanasAnio: parseFloat(document.getElementById('pp-input-semanas')?.value || 46) || 46,
    horasSemana: parseFloat(document.getElementById('pp-input-horas-semana')?.value || 25) || 25,
    ivaRate: isNaN(ivaRateVal) ? 21 : ivaRateVal
  };
}

function updatePricingPowerCalculatorUI() {
  const params = getPricingPowerInputsFromDOM();
  const res = calculateMinimumViableHourlyRate(params);
  const fmt = typeof eur === 'function' ? eur : (n => Number(n || 0).toFixed(2).replace('.', ','));

  const horasLabel = document.getElementById('pp-horas-anuales-label');
  if (horasLabel) {
    horasLabel.textContent = `${res.horasFacturablesAnuales} h facturables/año (~${Math.round(res.horasFacturablesMensuales)} h/mes)`;
  }

  const beEl = document.getElementById('pp-out-breakeven');
  if (beEl) beEl.textContent = `${fmt(res.tarifaSupervivencia)} €/h`;

  const beDetailEl = document.getElementById('pp-out-breakeven-detail');
  if (beDetailEl) {
    beDetailEl.textContent = `Estructura anual: ${fmt(res.costeEstructuraAnual)} € / ${res.horasFacturablesAnuales} h`;
  }

  const viableEl = document.getElementById('pp-out-viable');
  if (viableEl) viableEl.textContent = `${fmt(res.tarifaHoraMinima)} €/h`;

  const viableIvaEl = document.getElementById('pp-out-viable-iva');
  if (viableIvaEl) viableIvaEl.textContent = `${fmt(res.tarifaHoraConIva)} €/h`;

  const dailyEl = document.getElementById('pp-out-daily-rate');
  if (dailyEl) dailyEl.textContent = `${fmt(res.precioDiaJornada)} €/día`;

  const monthlyTargetEl = document.getElementById('pp-out-monthly-target');
  if (monthlyTargetEl) monthlyTargetEl.textContent = `${fmt(res.facturacionMensualObjetivo)} €/mes`;

  const annualTargetEl = document.getElementById('pp-out-annual-target');
  if (annualTargetEl) annualTargetEl.textContent = `${fmt(res.brutoNecesarioAnual)} €/año`;

  const splitEstEl = document.getElementById('pp-split-estructura');
  if (splitEstEl) splitEstEl.textContent = `${fmt(res.desgloseHora.estructura)} €/h`;

  const splitIrpfEl = document.getElementById('pp-split-irpf');
  if (splitIrpfEl) splitIrpfEl.textContent = `${fmt(res.desgloseHora.irpf)} €/h`;

  const splitSueldoEl = document.getElementById('pp-split-sueldo');
  if (splitSueldoEl) splitSueldoEl.textContent = `${fmt(res.desgloseHora.sueldoNeto)} €/h`;

  // Mostrar badge si ya hay tarifa base guardada en el perfil
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const badgeEl = document.getElementById('pp-saved-badge');
  const badgeValEl = document.getElementById('pp-saved-badge-val');
  if (badgeEl && badgeValEl) {
    if (prof && Number(prof.tarifaHoraMinima) > 0) {
      badgeEl.style.display = 'inline-flex';
      badgeValEl.textContent = `${fmt(prof.tarifaHoraMinima)} €/h`;
    } else {
      badgeEl.style.display = 'none';
    }
  }

  return res;
}

function saveMinimumViableHourlyRateToProfile() {
  const params = getPricingPowerInputsFromDOM();
  const res = calculateMinimumViableHourlyRate(params);
  const prof = typeof getProfile === 'function' ? getProfile() : {};

  prof.tarifaHoraMinima = res.tarifaHoraMinima;
  prof.tarifaHoraSupervivencia = res.tarifaSupervivencia;
  prof.pricingConfig = {
    sueldoNetoMensual: res.sueldoNetoMensual,
    costesFijosMensuales: res.costesFijosMensuales,
    cuotaRetaMensual: res.cuotaRetaMensual,
    irpfRate: res.irpfRate,
    semanasAnio: res.semanasAnio,
    horasSemana: res.horasSemana,
    updatedAt: new Date().toISOString()
  };

  if (typeof saveProfile === 'function') {
    saveProfile(prof);
  }

  updatePricingPowerCalculatorUI();

  if (typeof evaluateEditorPricingGuardrail === 'function') {
    evaluateEditorPricingGuardrail();
  }

  const fmt = typeof eur === 'function' ? eur : (n => Number(n || 0).toFixed(2).replace('.', ','));
  const btn = document.getElementById('btn-save-pricing-power');
  if (btn) {
    const origHtml = btn.innerHTML;
    btn.innerHTML = `✅ Tarifa Hora Base Fijada: ${fmt(res.tarifaHoraMinima)} €/h`;
    setTimeout(() => {
      if (btn) btn.innerHTML = origHtml;
    }, 2200);
  }
  if (typeof showToast === 'function') {
    showToast(`📌 Tarifa hora base fijada en ${fmt(res.tarifaHoraMinima)} €/h (+IVA)`);
  }
  return res;
}

/**
 * Inserta en 1 clic una partida de Mano de Obra / Servicio con la Tarifa Hora Mínima Viable del perfil
 * en el Editor de Presupuestos, Albaranes y Facturas.
 */
function insertTarifaHoraPartida() {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  let rateToUse = parseFloat(prof.tarifaHoraMinima);
  if (isNaN(rateToUse) || rateToUse <= 0) {
    const calc = calculateMinimumViableHourlyRate(prof.pricingConfig || {});
    rateToUse = calc.tarifaHoraMinima;
    prof.tarifaHoraMinima = rateToUse;
    prof.tarifaHoraSupervivencia = calc.tarifaSupervivencia;
    if (typeof saveProfile === 'function') saveProfile(prof);
  }

  const defaultIva = typeof ivaRate !== 'undefined' ? ivaRate : (prof.ivaRateA !== undefined ? prof.ivaRateA : 21);

  if (Array.isArray(partidas) && partidas.length === 1 && !partidas[0].desc && (!partidas[0].precio || parseFloat(partidas[0].precio) === 0) && (!partidas[0].subpartidas || partidas[0].subpartidas.length === 0)) {
    partidas[0].desc = 'Mano de obra / Servicio profesional';
    partidas[0].cant = 1;
    partidas[0].unidad = 'h';
    partidas[0].precio = rateToUse;
    partidas[0].iva = defaultIva;
  } else if (Array.isArray(partidas)) {
    partidas.push({
      desc: 'Mano de obra / Servicio profesional',
      cant: 1,
      unidad: 'h',
      precio: rateToUse,
      iva: defaultIva
    });
  }

  if (typeof renderPartidas === 'function') renderPartidas();
  if (typeof updateTotals === 'function') updateTotals();
  if (typeof queueDraftSave === 'function') queueDraftSave();

  const fmt = typeof eur === 'function' ? eur : (n => Number(n || 0).toFixed(2).replace('.', ','));
  if (typeof showToast === 'function') {
    showToast(`⏱️ Partida añadida con tu Tarifa Hora Base (${fmt(rateToUse)} €/h)`);
  }
}

/**
 * Evalúa si alguna partida por horas en el Editor está por debajo de la Tarifa Hora Mínima Viable
 * o del Punto Muerto de Supervivencia, mostrando el Guardarraíl de Margen en tiempo real.
 */
function evaluateEditorPricingGuardrail() {
  const banner = document.getElementById('pricing-guardrail-banner');
  if (!banner) return;

  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const entityType = (prof.entityType || 'autonomo').toLowerCase();
  if (entityType === 'personal' || entityType === 'jubilado' || !Array.isArray(partidas)) {
    banner.style.display = 'none';
    return;
  }

  const fallbackCalc = calculateMinimumViableHourlyRate(prof.pricingConfig || {});
  const minViable = parseFloat(prof.tarifaHoraMinima) > 0 ? parseFloat(prof.tarifaHoraMinima) : fallbackCalc.tarifaHoraMinima;
  const breakEven = parseFloat(prof.tarifaHoraSupervivencia) > 0 ? parseFloat(prof.tarifaHoraSupervivencia) : fallbackCalc.tarifaSupervivencia;
  const fmt = typeof eur === 'function' ? eur : (n => Number(n || 0).toFixed(2).replace('.', ','));

  const isHourlyUnit = (u) => {
    const norm = String(u || '').toLowerCase().trim();
    return norm === 'h' || norm === 'hora' || norm === 'horas' || norm === 'hr' || norm === 'hrs';
  };

  let lowestHourlyPrice = Infinity;
  let underpricedCount = 0;
  let discountedHourlyAffected = false;

  const checkHourlyItem = (item) => {
    if (!item || !isHourlyUnit(item.unidad)) return;
    const rawPrice = parseFloat(item.precio);
    if (isNaN(rawPrice) || rawPrice <= 0) return;
    const details = typeof calcLinePricingDetails === 'function'
      ? calcLinePricingDetails(item)
      : { effectiveUnitPrice: rawPrice, hasDiscount: false };
    const effectiveRate = details.effectiveUnitPrice;
    if (effectiveRate < minViable) {
      underpricedCount++;
      if (details.hasDiscount) discountedHourlyAffected = true;
      if (effectiveRate < lowestHourlyPrice) lowestHourlyPrice = effectiveRate;
    }
  };

  partidas.forEach(p => {
    if (!p) return;
    if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
      p.subpartidas.forEach(checkHourlyItem);
    } else {
      checkHourlyItem(p);
    }
  });

  const dtoSummary = typeof summarizePartidasDiscounts === 'function'
    ? summarizePartidasDiscounts(partidas)
    : { totalGross: 0, totalDiscountAmt: 0, effectivePct: 0, discountedLinesCount: 0, negativeNetLinesCount: 0 };

  if (dtoSummary.negativeNetLinesCount > 0) {
    banner.className = 'pricing-guardrail-banner guardrail-danger';
    banner.style.display = 'flex';
    banner.innerHTML = `
      <div style="flex:1; min-width:210px;">
        <strong>🛑 Descuento excesivo (Subtotal negativo):</strong>
        Tienes ${dtoSummary.negativeNetLinesCount} ${dtoSummary.negativeNetLinesCount === 1 ? 'línea cuyo descuento supera el 100% del importe' : 'líneas cuyo descuento supera el 100% del importe'}. Verifica el campo <strong>Dto.</strong> antes de emitir el documento.
      </div>
    `;
    return;
  }

  if (underpricedCount > 0 && lowestHourlyPrice !== Infinity) {
    const isBelowBreakEven = lowestHourlyPrice < breakEven;
    banner.className = `pricing-guardrail-banner ${isBelowBreakEven ? 'guardrail-danger' : 'guardrail-warning'}`;
    banner.style.display = 'flex';
    banner.innerHTML = `
      <div style="flex:1; min-width:210px;">
        <strong>${isBelowBreakEven ? '🛑 Alerta Destructora de Margen (Bajo Punto Muerto):' : '⚠️ Guardarraíl de Margen (Pricing Power):'}</strong>
        Estás presupuestando a <strong>${fmt(lowestHourlyPrice)} €/h${discountedHourlyAffected ? ' netos tras descuento' : ''}</strong>, por debajo de tu ${isBelowBreakEven ? `Tarifa de Supervivencia (${fmt(breakEven)} €/h)` : `Tarifa Hora Mínima Viable (${fmt(minViable)} €/h)`}.
      </div>
      <button type="button" onclick="applyViableRateToUnderpricedPartidas()" style="padding:7px 12px; border-radius:8px; font-size:11.5px; font-weight:800; border:none; cursor:pointer; background:${isBelowBreakEven ? '#ef4444' : '#f59e0b'}; color:#fff; white-space:nowrap;">
        Corregir a ${fmt(minViable)} €/h
      </button>
    `;
    return;
  }

  if (dtoSummary.discountedLinesCount > 0 && dtoSummary.effectivePct >= 30 && dtoSummary.totalDiscountAmt > 0) {
    const pctFmt = Number.isInteger(dtoSummary.effectivePct) ? dtoSummary.effectivePct : String(dtoSummary.effectivePct).replace('.', ',');
    banner.className = 'pricing-guardrail-banner guardrail-warning';
    banner.style.display = 'flex';
    banner.innerHTML = `
      <div style="flex:1; min-width:210px;">
        <strong>🧠 Radar de Margen (Cerebro Financiero):</strong>
        Estás aplicando un descuento comercial del <strong>${pctFmt}%</strong> (−${fmt(dtoSummary.totalDiscountAmt)} € sobre tarifa base). Asegúrate de que el margen restante cubre tus costes fijos y reserva fiscal.
      </div>
    `;
    return;
  }

  if (typeof buildPdfRenderPartidas === 'function') {
    const pdfCheck = buildPdfRenderPartidas(partidas, {
      hideSubpartidas: false,
      fallbackIvaRate: typeof ivaRate !== 'undefined' ? ivaRate : 21,
      docType: typeof currentDocMode !== 'undefined' ? currentDocMode : 'presupuesto'
    });
    if (pdfCheck && pdfCheck.warnings && pdfCheck.warnings.unallocatedProrateCount > 0) {
      banner.className = 'pricing-guardrail-banner guardrail-warning';
      banner.style.display = 'flex';
      banner.innerHTML = `
        <div style="flex:1; min-width:210px;">
          <strong>⚠️ Prorrateo sin línea destino compatible:</strong>
          Tienes ${pdfCheck.warnings.unallocatedProrateCount} ${pdfCheck.warnings.unallocatedProrateCount === 1 ? 'partida marcada como Prorratear' : 'partidas marcadas como Prorratear'} sin otra partida visible del mismo IVA que absorba su importe. Se mostrará visible en el PDF para cuadrar los impuestos.
        </div>
      `;
      return;
    }
  }

  banner.style.display = 'none';
  banner.innerHTML = '';
}

function applyViableRateToUnderpricedPartidas() {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const fallbackCalc = calculateMinimumViableHourlyRate(prof.pricingConfig || {});
  const minViable = parseFloat(prof.tarifaHoraMinima) > 0 ? parseFloat(prof.tarifaHoraMinima) : fallbackCalc.tarifaHoraMinima;

  const isHourlyUnit = (u) => {
    const norm = String(u || '').toLowerCase().trim();
    return norm === 'h' || norm === 'hora' || norm === 'horas' || norm === 'hr' || norm === 'hrs';
  };

  const fixHourlyItem = (item) => {
    if (!item || !isHourlyUnit(item.unidad)) return;
    const rawPrice = parseFloat(item.precio);
    if (isNaN(rawPrice) || rawPrice <= 0) return;
    const details = typeof calcLinePricingDetails === 'function'
      ? calcLinePricingDetails(item)
      : { effectiveUnitPrice: rawPrice };
    if (details.effectiveUnitPrice < minViable) {
      if (rawPrice < minViable) item.precio = minViable;
      item.dto = '';
      item.dtoType = '%';
    }
  };

  if (Array.isArray(partidas)) {
    partidas.forEach(p => {
      if (!p) return;
      if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
        p.subpartidas.forEach(fixHourlyItem);
      } else {
        fixHourlyItem(p);
      }
    });
  }

  if (typeof renderPartidas === 'function') renderPartidas();
  if (typeof updateTotals === 'function') updateTotals();
  if (typeof queueDraftSave === 'function') queueDraftSave();
}

if (typeof window !== 'undefined') {
  window.calculateMinimumViableHourlyRate = calculateMinimumViableHourlyRate;
  window.estimateMonthlyFixedCostsForPricing = estimateMonthlyFixedCostsForPricing;
  window.initPricingPowerCalculator = initPricingPowerCalculator;
  window.recalculateAutoFixedCostsForPricing = recalculateAutoFixedCostsForPricing;
  window.onPricingPowerInputChange = onPricingPowerInputChange;
  window.updatePricingPowerCalculatorUI = updatePricingPowerCalculatorUI;
  window.saveMinimumViableHourlyRateToProfile = saveMinimumViableHourlyRateToProfile;
  window.insertTarifaHoraPartida = insertTarifaHoraPartida;
  window.evaluateEditorPricingGuardrail = evaluateEditorPricingGuardrail;
  window.applyViableRateToUnderpricedPartidas = applyViableRateToUnderpricedPartidas;
}

async function exportExcelBeneficios() {
  const docs = (await getAllFromDB()) || [];
  const allGastos = (await getAllGastosFromDB()) || [];
  const d = new Date();
  const currentMonth = d.getMonth();
  const currentYear = d.getFullYear();
  const currentQuarter = Math.floor(currentMonth / 3);

  const activePeriod = (typeof window !== 'undefined' && window.currentBeneficiosPeriod) || currentBeneficiosPeriod || 'mes';

  let monthsToRender = [];
  if (activePeriod === 'mes') {
    monthsToRender.push(currentMonth);
  } else if (activePeriod === 'trimestre') {
    const startM = currentQuarter * 3;
    monthsToRender = [startM, startM + 1, startM + 2];
  } else {
    monthsToRender = Array.from({length: 12}, (_, i) => i);
  }

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const parseToDate = (val) => {
    if (!val) return null;
    if (typeof parseDateToObj === 'function') {
      const parsed = parseDateToObj(val);
      if (parsed && !isNaN(parsed.getTime())) return parsed;
    }
    const parsed = new Date(val);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const monthlyData = monthsToRender.map(m => {
    let mFacturado = 0;
    let mGastos = 0;

    docs.forEach(doc => {
      if (doc && doc.type === 'factura' && !doc.isOmitted && !doc.anulada) {
        const docDate = parseToDate(doc.fecha);
        if (docDate && docDate.getFullYear() === currentYear && docDate.getMonth() === m) {
          mFacturado += Number(doc.total) || 0;
        }
      }
    });

    allGastos.forEach(g => {
      if (!g || g.anulado) return;
      const gDate = parseToDate(g.fecha);
      if (!gDate) return;
      const docMonth = gDate.getMonth();
      const docYear = gDate.getFullYear();

      if (docYear === currentYear && docMonth === m) {
        if (g.tipo === 'inversion') {
          const startM = new Date(currentYear, m, 1);
          const endM = new Date(currentYear, m + 1, 0, 23, 59, 59);
          if (gDate.getTime() <= endM.getTime()) {
            const startAmort = gDate.getTime() < startM.getTime() ? startM : gDate;
            const msDiff = endM.getTime() - startAmort.getTime();
            let daysActive = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
            if (daysActive < 0) daysActive = 0;
            const periodDays = Math.ceil((endM.getTime() - startM.getTime()) / (1000 * 60 * 60 * 24));
            if (daysActive > periodDays) daysActive = periodDays;

            const annualAmort = (Number(g.base) || 0) * ((Number(g.amortPct) || 10) / 100);
            const dailyAmort = annualAmort / (typeof DAYS_PER_YEAR !== 'undefined' ? DAYS_PER_YEAR : 365);
            const amortCalculated = dailyAmort * daysActive;
            mGastos += amortCalculated;
          }
        } else {
          mGastos += Number(g.total) || 0;
        }
      }
    });

    mFacturado = Math.round((mFacturado + Number.EPSILON) * 100) / 100;
    mGastos = Math.round((mGastos + Number.EPSILON) * 100) / 100;
    const mBeneficio = Math.round((mFacturado - mGastos + Number.EPSILON) * 100) / 100;
    let mMargen = 0;
    if (mFacturado > 0) {
      mMargen = Math.round(((mBeneficio / mFacturado) * 100 + Number.EPSILON) * 100) / 100;
    }

    return {
      "Mes": monthNames[m],
      "Ingresos Brutos (€)": mFacturado,
      "Gastos Totales (€)": mGastos,
      "Beneficio Neto (€)": mBeneficio,
      "Margen Neto (%)": mMargen
    };
  });

  if (monthlyData.length === 0) return alert('No hay datos en este periodo para exportar.');

  const ws = XLSX.utils.json_to_sheet(monthlyData);
  const wb = XLSX.utils.book_new();
  
  let periodName = '';
  if (currentBeneficiosPeriod === 'mes') periodName = `Mes_${currentMonth + 1}`;
  else if (currentBeneficiosPeriod === 'trimestre') periodName = `Trimestre_${currentQuarter + 1}`;
  else periodName = `Año_${currentYear}`;

  XLSX.utils.book_append_sheet(wb, ws, "Balance Beneficios");
  const filename = `Balance_Beneficios_${periodName}_${currentYear}.xlsx`;
  
  previewExcel(wb, async () => {
    const wbout = XLSX.write(wb, {bookType: 'xlsx', type: 'array'});
    const blob = new Blob([wbout], {type: "application/octet-stream"});
    const file = new File([blob], filename, {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});

    let shared = false;
    try {
      if (navigator.share && navigator.canShare) {
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'Balance de Beneficios AUTOGEST', text: `Desglose de beneficios del periodo ${periodName}` });
          shared = true;
        }
      }
    } catch (e) {
    }

    if (!shared) {
      downloadBlob(blob, filename);
    }
  });
}

// --- MODULO PATRIMONIO ---

let currentActivoEditId = null;

async function goToPatrimonioDirect() {
  hideAllViews();
  document.getElementById('view-patrimonio').classList.add('active');
  document.getElementById('btn-back').style.display = 'flex';
  setHeaderSubtitle('header_patrimonio_module', 'Módulo de Patrimonio');
  
  await renderPatrimonioList();
}

async function goToPatrimonio() {
  pushViewToHistory('patrimonio');
  await goToPatrimonioDirect();
}

function getAssetCurrentValue(a) {
  if (!a.fecha_compra || !a.amort_anual || a.amort_anual <= 0) {
    return a.valor;
  }
  const purchaseDate = new Date(a.fecha_compra + 'T00:00:00');
  if (isNaN(purchaseDate.getTime())) {
    return a.valor;
  }
  const now = new Date();
  const diffTime = now.getTime() - purchaseDate.getTime();
  if (diffTime <= 0) {
    return a.valor;
  }
  const yearsElapsed = diffTime / (1000 * 60 * 60 * 24 * 365.25);
  const deprecPct = a.amort_anual || 0;
  const depreciatedValue = a.valor - (a.valor * (deprecPct / 100) * yearsElapsed);
  return Math.max(0, Math.round(depreciatedValue * 100) / 100);
}

function getAssetCategoryLabel(cat) {
  const keys = {
    'inmueble': 'asset_cat_property',
    'acciones': 'asset_cat_shares',
    'cripto': 'asset_cat_crypto',
    'vehiculo': 'asset_cat_vehicle',
    'liquidez': 'asset_cat_cash',
    'otro': 'asset_cat_other'
  };
  const key = keys[cat] || 'asset_cat_other';
  return t(key);
}

function toggleAssetAmortizationFields() {
  const isChecked = document.getElementById('activo-amortizable-check').checked;
  const fields = document.getElementById('activo-amortizacion-fields');
  fields.style.display = isChecked ? 'block' : 'none';
  if (!isChecked) {
    document.getElementById('activo-amort-pct').value = '';
    document.getElementById('activo-amort-preset').value = 'custom';
  }
}

function applyAssetAmortPreset() {
  const preset = document.getElementById('activo-amort-preset').value;
  const pctInput = document.getElementById('activo-amort-pct');
  if (preset === 'inmueble') {
    pctInput.value = '2';
  } else if (preset === 'vehiculo') {
    pctInput.value = '16';
  } else if (preset === 'it') {
    pctInput.value = '26';
  } else if (preset === 'custom') {
    pctInput.value = '';
  }
}

let patrimonioChartAnimationId = null;

async function renderPatrimonioList() {
  // 1. Calcular Balance de Situación oficial (PGC PYMES) y ratios financieros
  let bal = null;
  if (typeof calculateBalanceDeSituacion === 'function') {
    try {
      bal = await calculateBalanceDeSituacion();
    } catch (e) {
      console.warn('Error calculando balance de situacion:', e);
    }
  }

  if (bal) {
    if (document.getElementById('balance-patrimonio-neto')) {
      document.getElementById('balance-patrimonio-neto').textContent = eur(bal.patrimonioNeto.total) + ' €';
    }
    if (document.getElementById('balance-ratio-liquidez')) {
      document.getElementById('balance-ratio-liquidez').textContent = bal.ratios.ratioLiquidez.toFixed(2);
      const bBadge = document.getElementById('balance-solvencia-badge');
      if (bBadge) {
        if (bal.ratios.solvenciaStatus === 'optimo') {
          bBadge.textContent = 'Excelente';
          bBadge.style.background = 'rgba(76,175,80,0.15)';
          bBadge.style.color = 'var(--success)';
        } else if (bal.ratios.solvenciaStatus === 'equilibrado') {
          bBadge.textContent = 'Equilibrado';
          bBadge.style.background = 'rgba(255,152,0,0.15)';
          bBadge.style.color = 'var(--warning)';
        } else {
          bBadge.textContent = 'Alerta Tensión';
          bBadge.style.background = 'rgba(244,67,54,0.15)';
          bBadge.style.color = 'var(--danger)';
        }
      }
      if (document.getElementById('balance-solvencia-desc')) {
        document.getElementById('balance-solvencia-desc').textContent = bal.ratios.solvenciaLabel;
      }
    }
    if (document.getElementById('balance-fondo-maniobra')) {
      document.getElementById('balance-fondo-maniobra').textContent = (bal.ratios.fondoManiobra >= 0 ? '+' : '') + eur(bal.ratios.fondoManiobra) + ' €';
      document.getElementById('balance-fondo-maniobra').style.color = bal.ratios.fondoManiobra >= 0 ? 'var(--info)' : 'var(--danger)';
    }
    if (document.getElementById('balance-ratio-endeudamiento')) {
      document.getElementById('balance-ratio-endeudamiento').textContent = bal.ratios.ratioEndeudamiento.toFixed(1) + '%';
    }

    // Activo Columna
    if (document.getElementById('bal-anc-total')) {
      document.getElementById('bal-anc-total').textContent = eur(bal.activo.noCorriente.total) + ' €';
      if (document.getElementById('bal-anc-coste')) document.getElementById('bal-anc-coste').textContent = eur(bal.activo.noCorriente.inmovilizadoCoste) + ' €';
      if (document.getElementById('bal-anc-amort')) document.getElementById('bal-anc-amort').textContent = '-' + eur(bal.activo.noCorriente.amortizacionAcumulada) + ' €';
    }
    if (document.getElementById('bal-ac-total')) {
      document.getElementById('bal-ac-total').textContent = eur(bal.activo.corriente.total) + ' €';
      if (document.getElementById('bal-ac-clientes')) document.getElementById('bal-ac-clientes').textContent = eur(bal.activo.corriente.deudoresClientes) + ' €';
      if (document.getElementById('bal-ac-stock')) document.getElementById('bal-ac-stock').textContent = eur(bal.activo.corriente.existenciasStock) + ' €';
      if (document.getElementById('bal-ac-tesoreria')) document.getElementById('bal-ac-tesoreria').textContent = eur(bal.activo.corriente.tesoreria) + ' €';
    }
    const balActivoTotalEl = document.getElementById('bal-total-activo') || document.getElementById('bal-activo-total');
    if (balActivoTotalEl) {
      balActivoTotalEl.textContent = eur(bal.activo.total) + ' €';
    }

    // Pasivo y PN Columna
    if (document.getElementById('bal-pn-total')) {
      document.getElementById('bal-pn-total').textContent = eur(bal.patrimonioNeto.total) + ' €';
      if (document.getElementById('bal-pn-fondos')) document.getElementById('bal-pn-fondos').textContent = eur(bal.patrimonioNeto.fondosPropios) + ' €';
    }
    if (document.getElementById('bal-pnc-total')) {
      document.getElementById('bal-pnc-total').textContent = eur(bal.pasivo.noCorriente.total) + ' €';
      const balPncDeudasEl = document.getElementById('bal-pnc-deudas') || document.getElementById('bal-pnc-largo');
      if (balPncDeudasEl) balPncDeudasEl.textContent = eur(bal.pasivo.noCorriente.deudasLargoPlazo) + ' €';
    }
    if (document.getElementById('bal-pc-total')) {
      document.getElementById('bal-pc-total').textContent = eur(bal.pasivo.corriente.total) + ' €';
      if (document.getElementById('bal-pc-proveedores')) document.getElementById('bal-pc-proveedores').textContent = eur(bal.pasivo.corriente.proveedoresCuentasPagar) + ' €';
      const balPcDeudasEl = document.getElementById('bal-pc-deudas') || document.getElementById('bal-pc-corto');
      if (balPcDeudasEl) balPcDeudasEl.textContent = eur(bal.pasivo.corriente.deudasCortoPlazo) + ' €';
      const balPcImpuestosEl = document.getElementById('bal-pc-impuestos') || document.getElementById('bal-pc-hacienda');
      if (balPcImpuestosEl) balPcImpuestosEl.textContent = eur(bal.pasivo.corriente.impuestosPendientes) + ' €';
    }
    const balPasivoTotalEl = document.getElementById('bal-total-pasivo-pn') || document.getElementById('bal-pasivo-total');
    if (balPasivoTotalEl) {
      balPasivoTotalEl.textContent = eur(bal.totalPasivoYPatrimonioNeto) + ' €';
    }
  }

  // Activos List
  const activos = await getAllActivosFromDB();
  const container = document.getElementById('patrimonio-list-container') || document.getElementById('patrimonio-activos-list');
  if (!container) return;

  const categoryNames = {
    'inmuebles': 'Inmuebles',
    'vehiculos': 'Vehículos',
    'maquinaria': 'Maquinaria y Equipos',
    'equipos_informaticos': 'Equipos Informáticos',
    'mobiliario': 'Mobiliario y Enseres',
    'patentes_marcas': 'Intangibles y Software',
    'tesoreria_bancos': 'Tesorería y Liquidez',
    'existencias': 'Existencias y Stock',
    'deudores_comerciales': 'Facturas Pendientes de Cobro',
    'otros': 'Otros Activos'
  };

  let html = '';
  
  let totalNeto = 0;
  let totalOriginal = 0;
  let totalLiquidez = 0;
  
  const catSums = {
    'inmueble': 0,
    'acciones': 0,
    'cripto': 0,
    'vehiculo': 0,
    'liquidez': 0,
    'otro': 0
  };

  const catColors = {
    'inmueble': 'hsl(260, 60%, 60%)',
    'acciones': 'hsl(200, 70%, 50%)',
    'cripto': 'hsl(40, 80%, 55%)',
    'vehiculo': 'hsl(340, 70%, 55%)',
    'liquidez': 'hsl(145, 60%, 45%)',
    'otro': 'hsl(210, 10%, 60%)'
  };

  if (document.getElementById('patrimonio-chart-count-label')) {
    document.getElementById('patrimonio-chart-count-label').textContent = `${activos.length} activos registrados`;
  }

  if (activos.length === 0) {
    html = `<div style="text-align:center; padding:30px 20px; color:var(--text-dim);">
      <div style="font-size:36px; margin-bottom:8px; opacity:0.5; display:flex; justify-content:center;"><svg class="ag-icon ag-icon-xl"><use href="#ag-icon-building"/></svg></div>
      <p style="font-size:13.5px; margin-bottom:4px;" data-i18n="no_assets_registered">Aún no tienes activos patrimoniales registrados.</p>
      <p style="font-size:11.5px; margin:0;" data-i18n="add_asset_instruction">Haz clic en "+ Añadir Activo" para registrar inmuebles, vehículos, informática o liquidez.</p>
    </div>`;
    
    if (document.getElementById('patrimonio-neto-total')) document.getElementById('patrimonio-neto-total').textContent = (bal ? eur(bal.patrimonioNeto.total) : '0,00') + ' €';
    if (document.getElementById('patrimonio-chart-count')) document.getElementById('patrimonio-chart-count').textContent = '0';
    if (document.getElementById('patrimonio-kpi-liquidez')) document.getElementById('patrimonio-kpi-liquidez').textContent = '0.0%';
    if (document.getElementById('patrimonio-kpi-depreciacion')) document.getElementById('patrimonio-kpi-depreciacion').textContent = '0,00 €';
    
    const canvas = document.getElementById('patrimonio-chart');
    if (canvas) {
      drawPatrimonioDonutChartFrame(canvas, [], 1);
    }
    if (document.getElementById('patrimonio-legend')) {
      document.getElementById('patrimonio-legend').innerHTML = '<span style="font-size:11px; color:var(--text-dim);">Sin datos de distribución</span>';
    }
    container.innerHTML = html;
    return;
  } else {
    activos.forEach(a => {
      const origVal = a.valor || 0;
      const curVal = getAssetCurrentValue(a);
      
      totalNeto += curVal;
      totalOriginal += origVal;
      
      if (a.categoria === 'liquidez') {
        totalLiquidez += curVal;
      }
      
      if (catSums[a.categoria] !== undefined) {
        catSums[a.categoria] += curVal;
      } else {
        catSums['otro'] += curVal;
      }
    });
    
    const liquidityPct = totalNeto > 0 ? (totalLiquidez / totalNeto) * 100 : 0;
    const totalDepreciated = Math.max(0, totalOriginal - totalNeto);
    
    if (document.getElementById('patrimonio-neto-total')) document.getElementById('patrimonio-neto-total').textContent = (bal ? eur(bal.patrimonioNeto.total) : eur(totalNeto)) + ' €';
    if (document.getElementById('patrimonio-chart-count')) document.getElementById('patrimonio-chart-count').textContent = activos.length;
    if (document.getElementById('patrimonio-kpi-liquidez')) document.getElementById('patrimonio-kpi-liquidez').textContent = liquidityPct.toFixed(1) + '%';
    if (document.getElementById('patrimonio-kpi-depreciacion')) document.getElementById('patrimonio-kpi-depreciacion').textContent = eur(totalDepreciated) + ' €';
    
    activos.sort((a, b) => getAssetCurrentValue(b) - getAssetCurrentValue(a));
    
    activos.forEach(a => {
      const origVal = a.valor || 0;
      const curVal = getAssetCurrentValue(a);
      
      let iconSymbol = 'package';
      if(a.categoria === 'inmueble') iconSymbol = 'building';
      if(a.categoria === 'acciones') iconSymbol = 'trending-up';
      if(a.categoria === 'vehiculo') iconSymbol = 'truck';
      if(a.categoria === 'liquidez') iconSymbol = 'wallet';
      
      let dateInfo = '';
      if (a.fecha_compra) {
        const dateParts = a.fecha_compra.split('-');
        const formattedDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}` : a.fecha_compra;
        dateInfo = `<span style="margin-left: 8px; color: var(--text-dim); font-size: 11px;">${formattedDate}</span>`;
      }
      
      let amortInfo = '';
      if (a.amort_anual && a.amort_anual > 0) {
        amortInfo = `<span style="margin-left: 8px; color: var(--warning); font-size: 11px; background: rgba(255, 152, 0, 0.1); padding: 2px 6px; border-radius: 4px;">-${a.amort_anual}%/año</span>`;
      }

      let valueDisplay = '';
      if (a.amort_anual && a.amort_anual > 0 && curVal < origVal) {
        valueDisplay = `
          <div style="text-align:right; flex-shrink:0;">
            <div style="font-weight:900; font-size:16px; color:var(--primary);">${eur(curVal)} €</div>
            <div style="font-size:11px; color:var(--text-dim); text-decoration:line-through;">${eur(origVal)} €</div>
          </div>
        `;
      } else {
        valueDisplay = `
          <div style="font-weight:900; font-size:16px; color:var(--primary); white-space:nowrap; flex-shrink:0;">
            ${eur(curVal)} €
          </div>
        `;
      }

      html += `
        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:16px; display:flex; align-items:center; gap:16px; position:relative;">
          <div style="background:var(--bg-input); width:48px; height:48px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
            <svg class="ag-icon ag-icon-md ag-icon-primary"><use href="#ag-icon-${iconSymbol}"/></svg>
          </div>
          <div style="flex:1; min-width:0;">
            <div style="font-weight:700; font-size:15px; margin-bottom:4px; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(a.nombre)}</div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:4px;">
              <span style="font-size:11px; color:var(--text-dim); text-transform:uppercase; letter-spacing:0.5px;">${getAssetCategoryLabel(a.categoria)}</span>
              ${dateInfo}
              ${amortInfo}
            </div>
          </div>
          ${valueDisplay}
          <div style="position:absolute; top:8px; right:8px; display:flex; gap:8px;">
            <button onclick="editActivo(${a.id})" style="background:none; border:none; color:var(--info); font-size:14px; cursor:pointer;" title="Editar activo"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg></button>
            <button onclick="deleteActivo(${a.id})" style="background:none; border:none; color:var(--danger); font-size:14px; cursor:pointer;" title="Eliminar activo"><svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-trash"/></svg></button>
          </div>
        </div>
      `;
    });
    
    const chartData = [];
    Object.keys(catSums).forEach(cat => {
      if (catSums[cat] > 0) {
        chartData.push({
          label: getAssetCategoryLabel(cat),
          value: catSums[cat],
          color: catColors[cat]
        });
      }
    });
    
    chartData.sort((a, b) => b.value - a.value);
    
    const canvas = document.getElementById('patrimonio-chart');
    if (canvas) {
      drawPatrimonioDonutChartAnimated(canvas, chartData);
    }
    
    let legendHtml = '';
    chartData.forEach(d => {
      const pct = totalNeto > 0 ? ((d.value / totalNeto) * 100).toFixed(1) : '0.0';
      legendHtml += `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; font-size:12px; color:var(--text-main); width:100%;">
          <div style="display:flex; align-items:center; gap:6px; flex:1; min-width:0;">
            <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${d.color}; flex-shrink:0;"></span>
            <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${d.label}</span>
          </div>
          <div style="font-weight:700; white-space:nowrap; text-align:right;">
            ${eur(d.value)} € <span style="font-weight:normal; color:var(--text-dim); margin-left:4px; font-size:11px;">(${pct}%)</span>
          </div>
        </div>
      `;
    });
    document.getElementById('patrimonio-legend').innerHTML = legendHtml;
  }
  
  container.innerHTML = html;
}

function drawPatrimonioDonutChartAnimated(canvas, categoriesData) {
  if (patrimonioChartAnimationId) cancelAnimationFrame(patrimonioChartAnimationId);
  const startTime = performance.now();
  const duration = 800;
  
  function animate(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 4);
    
    drawPatrimonioDonutChartFrame(canvas, categoriesData, ease);
    
    if (progress < 1) {
      patrimonioChartAnimationId = requestAnimationFrame(animate);
    }
  }
  patrimonioChartAnimationId = requestAnimationFrame(animate);
}

function drawPatrimonioDonutChartFrame(canvas, categoriesData, progress) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  
  canvas.width = 150 * dpr;
  canvas.height = 150 * dpr;
  canvas.style.width = '150px';
  canvas.style.height = '150px';
  ctx.scale(dpr, dpr);
  
  const width = 150;
  const height = 150;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 65;
  const innerRadius = 42;
  const lineWidth = radius - innerRadius;
  const midRadius = (radius + innerRadius) / 2;
  
  ctx.clearRect(0, 0, width, height);
  
  let total = 0;
  categoriesData.forEach(d => total += d.value);
  
  if (total === 0) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, midRadius, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(128, 128, 128, 0.15)';
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    return;
  }
  
  let startAngle = -Math.PI / 2;
  categoriesData.forEach(d => {
    const sliceAngle = (d.value / total) * 2 * Math.PI * progress;
    if (sliceAngle > 0.001) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, midRadius, startAngle, startAngle + sliceAngle);
      ctx.strokeStyle = d.color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'butt';
      ctx.stroke();
      startAngle += sliceAngle;
    }
  });
}

function openActivoModal() {
  currentActivoEditId = null;
  document.getElementById('activo-nombre').value = '';
  document.getElementById('activo-categoria').value = 'inmueble';
  document.getElementById('activo-valor').value = '';
  document.getElementById('activo-fecha').value = new Date().toISOString().split('T')[0];
  document.getElementById('activo-amortizable-check').checked = false;
  document.getElementById('activo-amort-preset').value = 'custom';
  document.getElementById('activo-amort-pct').value = '';
  document.getElementById('activo-amortizacion-fields').style.display = 'none';
  
  document.getElementById('activo-crear-gasto-container').style.display = 'flex';
  document.getElementById('activo-crear-gasto-check').checked = true;
  
  document.getElementById('modal-title-activo').textContent = t('new_asset_title') || 'Nuevo Activo';
  
  const modal = document.getElementById('modal-activo');
  modal.style.display = 'flex';
  modal.classList.add('active');
}

function closeActivoModal() {
  const modal = document.getElementById('modal-activo');
  modal.style.display = 'none';
  modal.classList.remove('active');
}

async function saveActivoFromUI() {
  const nombre = document.getElementById('activo-nombre').value.trim();
  const categoria = document.getElementById('activo-categoria').value;
  const valorStr = document.getElementById('activo-valor').value.trim();
  const fecha = document.getElementById('activo-fecha').value;
  const isAmortizable = document.getElementById('activo-amortizable-check').checked;
  const amortPctStr = document.getElementById('activo-amort-pct').value.trim();
  const crearGasto = document.getElementById('activo-crear-gasto-check').checked;
  
  if(!nombre) return alert(typeof t === 'function' && t('asset_name_required') ? t('asset_name_required') : 'Debes introducir un nombre para el activo.');
  if(!valorStr) return alert(typeof t === 'function' && t('asset_value_required') ? t('asset_value_required') : 'Debes introducir un valor para el activo.');
  const valor = parseFloat(valorStr.replace(',', '.'));
  if(isNaN(valor) || valor <= 0) return alert(typeof t === 'function' && t('asset_value_invalid') ? t('asset_value_invalid') : 'El valor introducido no es válido.');
  if(!fecha) return alert(typeof t === 'function' && t('asset_date_required') ? t('asset_date_required') : 'Debes introducir una fecha de adquisición.');
  
  let amort_anual = 0;
  if (isAmortizable) {
    amort_anual = parseFloat(amortPctStr.replace(',', '.'));
    if(isNaN(amort_anual) || amort_anual < 0 || amort_anual > 100) {
      return alert(typeof t === 'function' && t('asset_amort_required') ? t('asset_amort_required') : 'Debes introducir un porcentaje de amortización válido (0-100).');
    }
  }

  const isNew = (currentActivoEditId === null);
  const activo = {
    id: currentActivoEditId || Date.now(),
    nombre,
    categoria,
    valor,
    fecha_compra: fecha,
    amort_anual
  };

  await saveActivoToDB(activo);
  
  if (isNew && crearGasto) {
    let mappedCategory = 'otros';
    if (categoria === 'inmueble') mappedCategory = 'oficina';
    else if (categoria === 'vehiculo') mappedCategory = 'vehiculo';
    
    const newGasto = {
      id: Date.now() + 1,
      fecha,
      proveedor: (t('inversion_asset') || 'Inversión') + ': ' + nombre,
      concepto: (t('inversion_asset_concept') || 'Adquisición de Activo') + ': ' + nombre,
      base: valor,
      ivaRate: 0,
      ivaAmt: 0,
      total: valor,
      tipo: isAmortizable ? 'inversion' : 'corriente',
      categoria: mappedCategory,
      timestamp: new Date(fecha).getTime() || Date.now()
    };
    if (isAmortizable) {
      newGasto.amortPct = amort_anual;
      newGasto.amortCat = mappedCategory;
    }
    await saveGastoToDB(newGasto);
    if (typeof renderGastosList === 'function') await renderGastosList();
    if (typeof updateDashboard === 'function') updateDashboard();
  }

  closeActivoModal();
  await renderPatrimonioList();
}

async function editActivo(id) {
  const activos = await getAllActivosFromDB();
  const a = activos.find(x => x.id === id);
  if (!a) return;

  currentActivoEditId = a.id;
  document.getElementById('activo-nombre').value = a.nombre;
  document.getElementById('activo-categoria').value = a.categoria;
  document.getElementById('activo-valor').value = a.valor;
  document.getElementById('activo-fecha').value = a.fecha_compra || '';
  
  const hasAmort = a.amort_anual && a.amort_anual > 0;
  document.getElementById('activo-amortizable-check').checked = hasAmort;
  document.getElementById('activo-amortizacion-fields').style.display = hasAmort ? 'block' : 'none';
  document.getElementById('activo-amort-pct').value = hasAmort ? a.amort_anual : '';
  
  const pct = a.amort_anual;
  if (pct === 2) {
    document.getElementById('activo-amort-preset').value = 'inmueble';
  } else if (pct === 16) {
    document.getElementById('activo-amort-preset').value = 'vehiculo';
  } else if (pct === 26) {
    document.getElementById('activo-amort-preset').value = 'it';
  } else {
    document.getElementById('activo-amort-preset').value = 'custom';
  }

  document.getElementById('activo-crear-gasto-container').style.display = 'none';
  document.getElementById('activo-crear-gasto-check').checked = false;
  
  document.getElementById('modal-title-activo').textContent = t('edit_asset_title') || 'Editar Activo';
  
  const modal = document.getElementById('modal-activo');
  modal.style.display = 'flex';
  modal.classList.add('active');
}

async function deleteActivo(id) {
  if(confirm('¿Seguro que deseas eliminar este activo de tu patrimonio?')) {
    await deleteActivoFromDB(id);
    await renderPatrimonioList();
  }
}

async function promptTraspaso() {
  const prof = getProfile();
  if (prof.entityType !== 'sociedad') return;

  const importeStr = prompt('¿Qué importe vas a traspasar de la Empresa a tu cuenta Personal? (Ej: 1500)');
  if (!importeStr) return;
  const importe = parseFloat(importeStr.replace(',', '.'));
  if (isNaN(importe) || importe <= 0) {
    alert('Importe inválido.');
    return;
  }

  const concepto = prompt('Concepto del traspaso (Ej: Nómina Junio)', 'Nómina / Retribución Socio');
  if (!concepto) return;

  const confirmacion = confirm(`¿Confirmas el traspaso de ${eur(importe)} € de Empresa a Personal por concepto "${concepto}"?`);
  if (!confirmacion) return;

  const gasto = {
    id: Date.now(),
    tipo: 'traspaso',
    proveedor: 'Traspaso a Personal',
    concepto: concepto,
    base: importe,
    ivaPct: 0,
    ivaAmt: 0,
    total: importe,
    categoria: 'traspaso',
    fecha: new Date().toISOString().substring(0, 10),
    bolsillo: 'empresa',
    timestamp: Date.now()
  };

  await saveGastoToDB(gasto);
  updateDashboard();
  if (document.getElementById('view-gastos').classList.contains('active')) {
    await renderGastosList();
  }
}

// --- Sistema de Actualización Automática Multiplataforma (Desktop / Android / Web) ---
let currentUpdateInfo = null;

window.getAppPlatform = function() {
  const ua = (navigator.userAgent || '').toLowerCase();
  const isCapacitor = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const capPlatform = (isCapacitor && window.Capacitor.getPlatform) ? window.Capacitor.getPlatform() : null;

  if (capPlatform === 'android' || ua.includes('android')) {
    return 'android';
  }
  if (capPlatform === 'ios' || ua.includes('iphone') || ua.includes('ipad')) {
    return 'ios';
  }
  // En Electron Desktop el servidor local corre exclusivamente en el puerto 43210
  if (window.location.port === '43210' || ua.includes('electron')) {
    return ua.includes('mac') ? 'electron-mac' : 'electron-win';
  }
  if (ua.includes('mac')) {
    return 'mac';
  }
  if (ua.includes('win')) {
    return 'windows';
  }
  return 'web';
};

window.checkForUpdates = async function(btnElement) {
  const originalText = btnElement ? btnElement.innerHTML : '';
  if (btnElement) {
    btnElement.innerHTML = ' <svg class="ag-icon ag-icon-xs" style="animation: spin 1s linear infinite;"><use href="#ag-icon-search"/></svg> Buscando...';
    btnElement.disabled = true;
  }

  try {
    const resUpdate = await fetch('https://autogest-v3.netlify.app/update.json?t=' + Date.now());
    const updateData = resUpdate.ok ? await resUpdate.json() : null;
    
    const uiVerEl = document.getElementById('ui-current-version') || document.getElementById('ui-current-version-onboarding');
    let currentVersion = uiVerEl ? uiVerEl.innerText.trim() : (localStorage.getItem('autogest_ota_version') || '3.0.0');
    currentVersion = currentVersion.replace(/^v/i, '').trim();
    const onlineVersion = updateData ? updateData.version : null;

    if (!updateData || !onlineVersion) {
      alert('No se pudo verificar la versión online. Comprueba tu conexión a internet.');
      return;
    }

    currentUpdateInfo = {
      currentVersion,
      onlineVersion,
      zipUrl: updateData.url || 'https://autogest-v3.netlify.app/update.zip',
      apkUrl: updateData.apkUrl || 'https://autogest-v3.netlify.app/AUTOGEST.apk'
    };

    const isNewer = onlineVersion.localeCompare(currentVersion, undefined, { numeric: true, sensitivity: 'base' }) > 0;
    
    openUpdatePickerModal(currentUpdateInfo, isNewer);
  } catch (err) {
    console.error('Error al comprobar actualizaciones:', err);
    alert('Error al buscar actualizaciones. Comprueba tu conexión a internet.');
  } finally {
    if (btnElement) {
      btnElement.innerHTML = originalText;
      btnElement.disabled = false;
    }
  }
};

window.openUpdatePickerModal = function(info, isNewer) {
  const modal = document.getElementById('modal-update-picker');
  if (!modal) return;

  const platform = getAppPlatform();

  const badge = document.getElementById('update-modal-version-badge');
  if (badge) {
    let platLabel = 'Escritorio';
    if (platform === 'android') platLabel = 'Android';
    else if (platform === 'ios') platLabel = 'iOS';
    else if (platform.includes('mac')) platLabel = 'macOS';
    else if (platform.includes('win')) platLabel = 'Windows';

    if (isNewer) {
      badge.innerHTML = `Nueva versión disponible (${platLabel}): <strong>v${esc(info.onlineVersion)}</strong> (Actual: v${esc(info.currentVersion)})`;
      badge.style.color = 'var(--success, #22c55e)';
    } else {
      badge.innerHTML = `Tienes la versión más reciente en ${platLabel} (<strong>v${esc(info.currentVersion)}</strong>).`;
      badge.style.color = 'var(--primary, #367aa1)';
    }
  }

  // Adaptar textos e iconos según la plataforma detectada
  const cardInstIcon = document.getElementById('update-installer-icon');
  const cardInstTitle = document.getElementById('update-installer-title');
  const cardInstDesc = document.getElementById('update-installer-desc');
  const cardOtaTitle = document.getElementById('update-ota-title');
  const cardOtaDesc = document.getElementById('update-ota-desc');

  if (platform === 'android') {
    if (cardInstIcon) cardInstIcon.innerText = '📱';
    if (cardInstTitle) cardInstTitle.innerText = 'Instalador Android (.apk)';
    if (cardInstDesc) cardInstDesc.innerText = 'Descarga el paquete oficial AUTOGEST.apk para instalar o actualizar en tu móvil.';
    if (cardOtaTitle) cardOtaTitle.innerText = 'Actualización Instantánea (OTA)';
    if (cardOtaDesc) cardOtaDesc.innerText = 'Aplica las novedades directamente en la app en 2 segundos sin reinstalar la APK.';
  } else if (platform.includes('mac')) {
    if (cardInstIcon) cardInstIcon.innerText = '🍏';
    if (cardInstTitle) cardInstTitle.innerText = 'Instalador macOS (.dmg)';
    if (cardInstDesc) cardInstDesc.innerText = 'Descarga el paquete oficial .dmg para macOS.';
    if (cardOtaTitle) cardOtaTitle.innerText = 'Actualización Instantánea';
    if (cardOtaDesc) cardOtaDesc.innerText = 'Aplica cambios al instante sin reiniciar ni reinstalar el programa.';
  } else {
    if (cardInstIcon) cardInstIcon.innerText = '📦';
    if (cardInstTitle) cardInstTitle.innerText = 'Instalador Completo de Escritorio (.exe)';
    if (cardInstDesc) cardInstDesc.innerText = 'Descarga el paquete oficial .exe y lo ejecuta automáticamente.';
    if (cardOtaTitle) cardOtaTitle.innerText = 'Actualización Instantánea';
    if (cardOtaDesc) cardOtaDesc.innerText = 'Aplica cambios y novedades fiscales al instante sin reinstalar.';
  }

  // Reset views
  const bodyView = document.getElementById('update-modal-body');
  const progView = document.getElementById('update-modal-progress-view');
  const footView = document.getElementById('update-modal-footer');
  if (bodyView) bodyView.style.display = 'block';
  if (progView) progView.style.display = 'none';
  if (footView) footView.style.display = 'flex';

  modal.classList.add('active');
  modal.style.display = 'flex';
  modal.style.opacity = '1';
};

window.closeUpdatePickerModal = function() {
  const modal = document.getElementById('modal-update-picker');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
};

// ⚡ 1. Ejecutar Actualización Rápida en Caliente (OTA)
window.startHotUpdate = async function() {
  const bodyView = document.getElementById('update-modal-body');
  const progView = document.getElementById('update-modal-progress-view');
  const footView = document.getElementById('update-modal-footer');
  const progTitle = document.getElementById('update-progress-title');
  const progSub = document.getElementById('update-progress-subtitle');
  const progBar = document.getElementById('update-progress-bar');
  const progPct = document.getElementById('update-progress-percent');

  if (bodyView) bodyView.style.display = 'none';
  if (footView) footView.style.display = 'none';
  if (progView) progView.style.display = 'block';

  if (progTitle) progTitle.innerText = '⚡ Aplicando Actualización Instantánea...';
  if (progSub) progSub.innerText = 'Descargando paquete y aplicando cambios en caliente...';
  if (progBar) progBar.style.width = '30%';
  if (progPct) progPct.innerText = 'Descargando...';

  try {
    const platform = getAppPlatform();
    const zipUrl = currentUpdateInfo ? currentUpdateInfo.zipUrl : 'https://autogest-v3.netlify.app/update.zip';
    const targetVersion = currentUpdateInfo ? currentUpdateInfo.onlineVersion : '2.0.0';

    // 1. Entorno Nativo Android (Capacitor Updater OTA)
    if (platform === 'android' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorUpdater) {
      if (progBar) progBar.style.width = '50%';
      if (progSub) progSub.innerText = 'Descargando actualización OTA en Android...';

      const CapacitorUpdater = window.Capacitor.Plugins.CapacitorUpdater;
      const downloadResult = await CapacitorUpdater.download({
        version: targetVersion,
        url: zipUrl
      });

      if (downloadResult && downloadResult.id) {
        if (progBar) progBar.style.width = '90%';
        if (progSub) progSub.innerText = 'Aplicando versión en Android...';
        localStorage.setItem('autogest_ota_version', targetVersion);
        await CapacitorUpdater.set({ id: downloadResult.id });
        if (progBar) progBar.style.width = '100%';
        if (progPct) progPct.innerText = '100%';
        if (progSub) progSub.innerText = '¡Actualizado con éxito! Reiniciando app...';
        return;
      } else {
        throw new Error('Fallo al descargar paquete OTA de Android.');
      }
    }

    // 2. Entorno Desktop (Electron)
    if (platform.startsWith('electron')) {
      if (progBar) progBar.style.width = '60%';
      const resp = await fetch('/api/update/hot-apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Autogest-Token': window.__AUTOGEST_RPC_TOKEN__ || ''
        },
        body: JSON.stringify({ url: zipUrl })
      });

      const resJson = await resp.json();
      if (!resp.ok || !resJson.success) {
        throw new Error(resJson.error || 'Error al aplicar actualización OTA en Desktop');
      }

      // Guardar versión aplicada en localStorage para persistencia visual en Desktop
      localStorage.setItem('autogest_ota_version', targetVersion);
      document.querySelectorAll('.app-current-version-label, #ui-current-version, #ui-current-version-onboarding').forEach(el => { el.textContent = targetVersion; });

      if (progBar) progBar.style.width = '100%';
      if (progPct) progPct.innerText = '100%';
      if (progSub) progSub.innerText = '¡Listo! Recargando aplicación...';

      setTimeout(() => {
        window.location.reload();
      }, 800);
      return;
    }

    // 3. Entorno Web / PWA / Fallback
    if (progBar) progBar.style.width = '80%';
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      for (let reg of regs) {
        await reg.update();
      }
    }
    if (progBar) progBar.style.width = '100%';
    if (progPct) progPct.innerText = '100%';
    if (progSub) progSub.innerText = '¡Caché actualizada! Recargando...';
    setTimeout(() => {
      window.location.reload(true);
    }, 800);

  } catch (e) {
    console.error('Error en actualización rápida:', e);
    alert('Error al aplicar la actualización en caliente: ' + e.message);
    closeUpdatePickerModal();
  }
};

// 📦 2. Descargar e Instalar Paquete Completo (.exe / .apk / .dmg)
window.startInstallerUpdate = async function() {
  const bodyView = document.getElementById('update-modal-body');
  const progView = document.getElementById('update-modal-progress-view');
  const footView = document.getElementById('update-modal-footer');
  const progTitle = document.getElementById('update-progress-title');
  const progSub = document.getElementById('update-progress-subtitle');
  const progBar = document.getElementById('update-progress-bar');
  const progPct = document.getElementById('update-progress-percent');

  const platform = getAppPlatform();

  // A) ANDROID: Descargar APK directamente
  if (platform === 'android') {
    const apkUrl = (currentUpdateInfo && currentUpdateInfo.apkUrl)
      ? currentUpdateInfo.apkUrl
      : 'https://autogest-v3.netlify.app/AUTOGEST.apk';
    window.open(apkUrl, '_blank');
    closeUpdatePickerModal();
    return;
  }

  // B) MAC: Descargar DMG
  if (platform === 'mac' || platform === 'electron-mac') {
    const downloadUrl = 'https://github.com/pvallve/Autogest-V3/releases/download/latest-build/AUTOGEST-Setup.dmg';
    window.open(downloadUrl, '_blank');
    closeUpdatePickerModal();
    return;
  }

  // C) ELECTRON WINDOWS: Descarga e instalación automática en segundo plano
  if (platform === 'electron-win') {
    if (bodyView) bodyView.style.display = 'none';
    if (footView) footView.style.display = 'none';
    if (progView) progView.style.display = 'block';

    if (progTitle) progTitle.innerText = '📦 Descargando Instalador de Escritorio...';
    if (progSub) progSub.innerText = 'Descargando el archivo de instalación en segundo plano...';

    try {
      await fetch('/api/update/installer-download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Autogest-Token': window.__AUTOGEST_RPC_TOKEN__ || ''
        },
        body: JSON.stringify({})
      });

      const pollInterval = setInterval(async () => {
        try {
          const progRes = await fetch('/api/update/installer-progress', {
            headers: {
              'X-Autogest-Token': window.__AUTOGEST_RPC_TOKEN__ || ''
            }
          });
          const state = await progRes.json();

          if (state.status === 'downloading') {
            if (progBar) progBar.style.width = `${state.progress}%`;
            if (progPct) progPct.innerText = `${state.progress}%`;
            if (progSub) progSub.innerText = `Descargando paquete oficial: ${state.progress}%`;
          } else if (state.status === 'completed') {
            clearInterval(pollInterval);
            if (progBar) progBar.style.width = '100%';
            if (progPct) progPct.innerText = '100%';
            if (progTitle) progTitle.innerText = '🚀 Ejecutando Instalador...';
            if (progSub) progSub.innerText = 'Cerrando aplicación y ejecutando la instalación en segundo plano...';

            await fetch('/api/update/installer-execute', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Autogest-Token': window.__AUTOGEST_RPC_TOKEN__ || ''
              }
            });
          } else if (state.status === 'error') {
            clearInterval(pollInterval);
            let errMsg = state.error || 'Fallo durante la descarga del instalador';
            if (errMsg.includes('404')) {
              errMsg = 'El archivo ejecutable independiente no se encuentra disponible directamente. Te recomendamos usar la opción "Actualización Instantánea (OTA)", que aplica todas las novedades al instante en 2 segundos.';
            }
            throw new Error(errMsg);
          }
        } catch (pollErr) {
          clearInterval(pollInterval);
          console.error('Error sondeando descarga:', pollErr);
          alert('Error al descargar el instalador: ' + pollErr.message);
          closeUpdatePickerModal();
        }
      }, 500);

    } catch (err) {
      console.error('Error al iniciar instalador:', err);
      alert('Error al iniciar la descarga del instalador: ' + err.message);
      closeUpdatePickerModal();
    }
    return;
  }

  // D) NAVEGADOR WINDOWS / OTROS: Abrir descarga de instalador
  const downloadUrl = 'https://github.com/pvallve/Autogest-V3/releases/download/latest-build/AUTOGEST-Setup.exe';
  window.open(downloadUrl, '_blank');
  closeUpdatePickerModal();
};

// 🚀 Cambio de canal bidireccional V3 <-> V2 con Escudo Anti-Pérdida Veri*Factu
window.startChannelSwitch = async function(targetChannel = 'v2', mode = 'ota') {
  const isToV3 = String(targetChannel).toLowerCase() === 'v3';
  const targetLabel = isToV3 ? 'V3' : 'V2';
  const targetBaseUrl = isToV3 ? 'https://autogest-v3.netlify.app' : 'https://autogest-v2.netlify.app';
  const defaultRepo = isToV3 ? 'Autogest-V3' : 'Autogest-V2';
  const zipUrl = `${targetBaseUrl}/update.zip`;
  const apkUrl = `${targetBaseUrl}/AUTOGEST.apk`;
  const exeUrl = `https://github.com/pvallve/${defaultRepo}/releases/download/latest-build/AUTOGEST-Setup.exe`;
  const dmgUrl = `https://github.com/pvallve/${defaultRepo}/releases/download/latest-build/AUTOGEST-Setup.dmg`;
  const targetVersion = isToV3 ? '3.0.0-alpha.2' : '2.9.63';

  const bodyView = document.getElementById('update-modal-body');
  const progView = document.getElementById('update-modal-progress-view');
  const footView = document.getElementById('update-modal-footer');
  const progTitle = document.getElementById('update-progress-title');
  const progSub = document.getElementById('update-progress-subtitle');
  const progBar = document.getElementById('update-progress-bar');
  const progPct = document.getElementById('update-progress-percent');

  if (bodyView) bodyView.style.display = 'none';
  if (footView) footView.style.display = 'none';
  if (progView) progView.style.display = 'block';
  if (progTitle) progTitle.innerText = `🛡️ Escudo Anti-Pérdida Veri*Factu (${targetLabel})`;
  if (progSub) progSub.innerText = 'Generando respaldo completo multi-perfil y verificando cadena SHA-256...';
  if (progBar) progBar.style.width = '25%';
  if (progPct) progPct.innerText = '25%';

  try {
    if (typeof runPreUpgradeSafetyShield === 'function') {
      await runPreUpgradeSafetyShield(targetLabel, { triggerDownload: true });
    }

    const platform = getAppPlatform();
    if (mode === 'installer') {
      if (platform === 'android') { window.open(apkUrl, '_blank'); closeUpdatePickerModal(); return; }
      if (platform === 'mac' || platform === 'electron-mac') { window.open(dmgUrl, '_blank'); closeUpdatePickerModal(); return; }
      window.open(exeUrl, '_blank');
      closeUpdatePickerModal();
      return;
    }

    if (platform === 'android' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorUpdater) {
      if (progBar) progBar.style.width = '60%';
      const CapacitorUpdater = window.Capacitor.Plugins.CapacitorUpdater;
      const dl = await CapacitorUpdater.download({ version: targetVersion, url: zipUrl });
      if (!dl || !dl.id) throw new Error(`Fallo al descargar OTA ${targetLabel}`);
      localStorage.setItem('autogest_ota_version', targetVersion);
      await CapacitorUpdater.set({ id: dl.id });
      return;
    }

    if (platform.startsWith('electron')) {
      if (progBar) progBar.style.width = '60%';
      const resp = await fetch('/api/update/hot-apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Autogest-Token': window.__AUTOGEST_RPC_TOKEN__ || '' },
        body: JSON.stringify({ url: zipUrl })
      });
      if (resp.status === 400) {
        const pkgUrl = platform === 'electron-mac' ? dmgUrl : exeUrl;
        window.open(pkgUrl, '_blank');
        closeUpdatePickerModal();
        return;
      }
      const resJson = await resp.json();
      if (!resp.ok || !resJson.success) throw new Error(resJson.error || `Error aplicando canal ${targetLabel}`);
      localStorage.setItem('autogest_ota_version', targetVersion);
      if (progBar) progBar.style.width = '100%';
      if (progPct) progPct.innerText = '100%';
      setTimeout(() => { window.location.reload(); }, 800);
      return;
    }

    if (progBar) progBar.style.width = '65%';
    if (progPct) progPct.innerText = '65%';
    if (progSub) progSub.innerText = `Abriendo AUTOGEST ${targetLabel} y transfiriendo todos tus perfiles e IndexedDB...`;
    const migRes = await startCrossOriginWebMigration(targetBaseUrl, targetLabel, { triggerDownload: false });
    if (migRes && migRes.ok) {
      if (progBar) progBar.style.width = '100%';
      if (progPct) progPct.innerText = '100%';
      if (progTitle) progTitle.innerText = `✅ ¡Migración a ${targetLabel} completada!`;
      if (progSub) progSub.innerText = `Todos tus perfiles y facturas Veri*Factu ya están en ${targetBaseUrl}.`;
    } else if (migRes && migRes.popupBlocked) {
      if (progSub) progSub.innerHTML = `Tu navegador bloqueó la ventana emergente. Ya tienes descargado el respaldo JSON; abre <a href="${esc(targetBaseUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary); font-weight:700;">${esc(targetBaseUrl)}</a> e impórtalo en Ajustes.`;
    } else {
      if (progSub) progSub.innerText = `Ventana de ${targetLabel} abierta. Si no se completó automáticamente, importa el archivo JSON recién descargado en Ajustes.`;
    }
    if (footView) footView.style.display = 'flex';
  } catch (err) {
    console.error('Error en cambio de canal:', err);
    alert('Error durante la migración: ' + err.message);
    closeUpdatePickerModal();
  }
};

window.goToCRM = goToCrm;
window.goToCrm = goToCrm;
window.goToContratos = goToContratos;
window.goToContratosDirect = goToContratosDirect;

window.showM347Modal = function() {
  if (!window.superan347) return;
  const cList = window.superan347.clientes.map(c => `<li style="margin-bottom:6px;">${esc(c.nombre)} (${esc(c.nif)}): <strong>${eur(c.total)} €</strong></li>`).join('');
  const pList = window.superan347.proveedores.map(p => `<li style="margin-bottom:6px;">${esc(p.nombre)} (${esc(p.nif)}): <strong>${eur(p.total)} €</strong></li>`).join('');
  
  // Close any existing M347 modal first
  const existing = document.getElementById('modal-m347-dynamic');
  if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

  const overlay = document.createElement('div');
  overlay.id = 'modal-m347-dynamic';
  overlay.className = 'disclaimer-modal-overlay active';
  overlay.style.display = 'flex';
  overlay.style.zIndex = '99999';
  overlay.onclick = function(e) {
    if (e.target === overlay) {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }
  };

  overlay.innerHTML = `
    <div class="disclaimer-modal-content" style="max-height:85dvh; display:flex; flex-direction:column; max-width:460px; width:92%; margin:auto;">
      <div class="disclaimer-modal-header">
        <h3 style="margin:0; font-size:16px; color:#ff9800; display:flex; align-items:center; gap:8px;"> Modelo 347 (Año Actual)</h3>
        <button type="button" class="disclaimer-close-btn" onclick="document.getElementById('modal-m347-dynamic').remove()"></button>
      </div>
      <div class="disclaimer-modal-body" style="overflow-y:auto; -webkit-overflow-scrolling:touch; max-height:calc(85dvh - 120px); padding:16px 20px;">
        <p style="font-size:12.5px; color:var(--text-dim); margin-bottom:14px; line-height:1.5;">La Agencia Tributaria exige declarar en febrero todas las operaciones con terceros que hayan superado los <strong>3.005,06 €</strong> anuales (IVA incluido).</p>
        
        <h4 style="margin-bottom:6px; font-size:13px; font-weight:800; color:var(--text-main);"> Clientes (Ventas acumuladas)</h4>
        <ul style="font-size:12.5px; color:var(--text-main); margin-bottom:14px; padding-left:18px;">
          ${cList || '<li style="color:var(--text-dim);">Ningún cliente supera los 3.005,06 €</li>'}
        </ul>
        
        <h4 style="margin-bottom:6px; font-size:13px; font-weight:800; color:var(--text-main);"> Proveedores (Compras/Gastos acumulados)</h4>
        <ul style="font-size:12.5px; color:var(--text-main); margin-bottom:10px; padding-left:18px;">
          ${pList || '<li style="color:var(--text-dim);">Ningún proveedor supera los 3.005,06 €</li>'}
        </ul>
      </div>
      <div class="disclaimer-modal-footer" style="display:flex; justify-content:flex-end;">
        <button type="button" class="btn btn-primary" onclick="document.getElementById('modal-m347-dynamic').remove()" style="padding:8px 18px; font-weight:700; border-radius:8px;">Entendido</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(overlay);
};

if (typeof window !== 'undefined') {
  window.renderPatrimonio = renderPatrimonioList;
  window.renderBalanceDeSituacion = renderPatrimonioList;
  window.renderPatrimonioList = renderPatrimonioList;
  window.renderBeneficios = renderBeneficiosDetails;
  window.renderBeneficiosDetails = renderBeneficiosDetails;
  window.switchBeneficiosPeriod = switchBeneficiosPeriod;
  window.goToBeneficios = goToBeneficios;
  window.goToBeneficiosDirect = goToBeneficiosDirect;
  window.exportExcelBeneficios = exportExcelBeneficios;
  window.currentBeneficiosPeriod = currentBeneficiosPeriod;
}


// =========================================================================
// COPILOTO DE IA MULTI-PROVEEDOR & PRIVACIDAD SOBERANA (BYOK) - UI HANDLERS
// =========================================================================

async function populateAiConfigFields() {
  if (typeof AiEngine === 'undefined') return;
  const cfg = await AiEngine.loadConfig();
  const enabledInput = document.getElementById('cfg-ai-enabled');
  if (!enabledInput) return;

  const provSelect = document.getElementById('cfg-ai-provider');
  const keyInput = document.getElementById('cfg-ai-api-key');
  const baseUrlInput = document.getElementById('cfg-ai-base-url');
  const modelInput = document.getElementById('cfg-ai-model');
  const sanitizeInput = document.getElementById('cfg-ai-sanitize-pii');
  const keyStatus = document.getElementById('cfg-ai-key-status');

  const isEnabled = cfg ? !!cfg.enabled : false;
  enabledInput.checked = isEnabled;
  if (provSelect) provSelect.value = (cfg && cfg.provider) || 'gemini';
  if (baseUrlInput) baseUrlInput.value = (cfg && cfg.baseUrl) || 'http://localhost:11434';
  if (modelInput) {
    let curModel = (cfg && cfg.model) || (AiEngine.PROVIDERS.gemini?.defaultModel || 'gemini-3.6-flash');
    if ((!cfg || !cfg.provider || cfg.provider === 'gemini') && (curModel === 'gemini-2.0-flash' || curModel === 'gemini-1.5-flash' || curModel === 'gemini-1.5-pro' || curModel === 'gemini-2.5-flash' || curModel === 'gemini-3.8-flash')) {
      curModel = AiEngine.PROVIDERS.gemini?.defaultModel || 'gemini-3.6-flash';
    }
    modelInput.value = curModel;
  }
  if (sanitizeInput) sanitizeInput.checked = cfg ? (cfg.sanitizePii !== false) : true;

  if (keyInput) {
    if (cfg && cfg.apiKey) {
      keyInput.value = cfg.apiKey;
      if (keyStatus) keyStatus.style.display = 'inline';
    } else {
      keyInput.value = '';
      if (keyStatus) keyStatus.style.display = 'none';
    }
  }

  toggleAiEnabledUI();
  toggleAiProviderUI(false);
}

async function saveAiConfigFromUI() {
  if (typeof AiEngine === 'undefined') return;
  const enabledInput = document.getElementById('cfg-ai-enabled');
  if (!enabledInput) return;

  const provSelect = document.getElementById('cfg-ai-provider');
  const keyInput = document.getElementById('cfg-ai-api-key');
  const baseUrlInput = document.getElementById('cfg-ai-base-url');
  const modelInput = document.getElementById('cfg-ai-model');
  const sanitizeInput = document.getElementById('cfg-ai-sanitize-pii');

  const provider = provSelect ? provSelect.value : 'gemini';
  const apiKey = keyInput ? keyInput.value.trim() : '';
  const baseUrl = baseUrlInput ? baseUrlInput.value.trim() : '';
  const model = modelInput ? modelInput.value.trim() : '';
  const sanitizePii = sanitizeInput ? sanitizeInput.checked : true;
  const enabled = enabledInput.checked;

  await AiEngine.saveConfig({
    enabled,
    provider,
    apiKey,
    baseUrl,
    model,
    sanitizePii
  });
}

function toggleAiEnabledUI() {
  const enabledInput = document.getElementById('cfg-ai-enabled');
  const body = document.getElementById('cfg-ai-settings-body');
  if (!enabledInput || !body) return;
  body.style.display = enabledInput.checked ? 'flex' : 'none';
}

function toggleAiProviderUI(resetModel = true) {
  if (typeof AiEngine === 'undefined') return;
  const provSelect = document.getElementById('cfg-ai-provider');
  if (!provSelect) return;
  const provider = provSelect.value;
  const provInfo = AiEngine.PROVIDERS[provider] || AiEngine.PROVIDERS.gemini;

  const badgeEl = document.getElementById('cfg-ai-provider-badge');
  const linkEl = document.getElementById('cfg-ai-key-link');
  const keyGroup = document.getElementById('cfg-ai-key-group');
  const baseUrlGroup = document.getElementById('cfg-ai-base-url-group');
  const modelInput = document.getElementById('cfg-ai-model');
  const modelHint = document.getElementById('cfg-ai-model-hint');

  if (badgeEl) badgeEl.textContent = provInfo.badge || '';
  if (linkEl) {
    linkEl.href = provInfo.consoleUrl || '#';
    linkEl.style.display = provInfo.consoleUrl ? 'inline-flex' : 'none';
  }

  if (keyGroup) keyGroup.style.display = provInfo.requiresKey ? 'block' : 'none';
  if (baseUrlGroup) baseUrlGroup.style.display = provInfo.hasBaseUrl ? 'block' : 'none';

  if (resetModel && modelInput) {
    modelInput.value = provInfo.defaultModel || '';
  }
  if (modelHint) {
    modelHint.textContent = 'Modelo por defecto: ' + (provInfo.defaultModel || 'automático');
  }
}

function toggleAiKeyVisibility() {
  const keyInput = document.getElementById('cfg-ai-api-key');
  const iconUse = document.querySelector('#cfg-ai-eye-icon use');
  if (!keyInput) return;
  if (keyInput.type === 'password') {
    keyInput.type = 'text';
    if (iconUse) iconUse.setAttribute('href', '#ag-icon-eye-off');
  } else {
    keyInput.type = 'password';
    if (iconUse) iconUse.setAttribute('href', '#ag-icon-eye');
  }
}

async function testAiConnectionFromUI() {
  if (typeof AiEngine === 'undefined') {
    alert('El motor de IA no está disponible en este momento.');
    return;
  }
  const btn = document.getElementById('btn-ai-test-connection');
  const resultBox = document.getElementById('cfg-ai-test-result');
  if (!btn || !resultBox) return;

  const provSelect = document.getElementById('cfg-ai-provider');
  const keyInput = document.getElementById('cfg-ai-api-key');
  const baseUrlInput = document.getElementById('cfg-ai-base-url');
  const modelInput = document.getElementById('cfg-ai-model');

  const provider = provSelect ? provSelect.value : 'gemini';
  const apiKey = keyInput ? keyInput.value.trim() : '';
  const baseUrl = baseUrlInput ? baseUrlInput.value.trim() : '';
  const model = modelInput ? modelInput.value.trim() : '';

  const originalBtnHtml = btn.innerHTML;
  btn.disabled = true;
  btn.style.opacity = '0.7';
  btn.innerHTML = '<svg class="ag-icon ag-icon-xs ag-spin"><use href="#ag-icon-refresh"/></svg> Verificando conexión en tiempo real...';

  resultBox.style.display = 'block';
  resultBox.style.background = 'rgba(54, 122, 161, 0.08)';
  resultBox.style.border = '1px solid var(--border-color)';
  resultBox.style.color = 'var(--text-dim)';
  resultBox.innerHTML = 'Enviando ping de autenticación directa a ' + provider + '...';

  try {
    const res = await AiEngine.testConnection({
      provider,
      apiKey,
      baseUrl,
      model
    });

    if (res.ok) {
      resultBox.style.background = 'rgba(16, 185, 129, 0.12)';
      resultBox.style.border = '1px solid #10b981';
      resultBox.style.color = '#10b981';
      resultBox.innerHTML = 
        '<div style="display:flex; align-items:center; gap:8px; font-weight:700;">' +
          '<svg class="ag-icon ag-icon-xs" style="color:#10b981;"><use href="#ag-icon-check"/></svg>' +
          '<span>' + res.message + '</span>' +
        '</div>' +
        '<div style="font-size:11px; margin-top:4px; opacity:0.85;">' +
          'Proveedor: <strong>' + res.provider + '</strong> | Modelo: <code>' + res.model + '</code> | Latencia: <strong>' + res.latencyMs + ' ms</strong>' +
        '</div>';
      
      const keyStatus = document.getElementById('cfg-ai-key-status');
      if (keyStatus && apiKey) keyStatus.style.display = 'inline';
    } else {
      resultBox.style.background = 'rgba(239, 68, 68, 0.12)';
      resultBox.style.border = '1px solid #ef4444';
      resultBox.style.color = '#ef4444';
      resultBox.innerHTML = 
        '<div style="display:flex; align-items:center; gap:8px; font-weight:700;">' +
          '<svg class="ag-icon ag-icon-xs" style="color:#ef4444;"><use href="#ag-icon-x"/></svg>' +
          '<span>Error de conexión</span>' +
        '</div>' +
        '<div style="font-size:11px; margin-top:4px; opacity:0.9;">' +
          (res.error || 'No se pudo conectar con el proveedor.') +
        '</div>';
    }
  } catch (err) {
    resultBox.style.background = 'rgba(239, 68, 68, 0.12)';
    resultBox.style.border = '1px solid #ef4444';
    resultBox.style.color = '#ef4444';
    resultBox.innerHTML = 
      '<div style="display:flex; align-items:center; gap:8px; font-weight:700;">' +
        '<svg class="ag-icon ag-icon-xs" style="color:#ef4444;"><use href="#ag-icon-x"/></svg>' +
        '<span>Excepción en la prueba</span>' +
      '</div>' +
      '<div style="font-size:11px; margin-top:4px; opacity:0.9;">' +
        (err.message || 'Error de red inesperado') +
      '</div>';
  } finally {
    btn.disabled = false;
    btn.style.opacity = '1';
    btn.innerHTML = originalBtnHtml;
  }
}

async function pasteAndTestAiKeyFromUI() {
  const enabledInput = document.getElementById('cfg-ai-enabled');
  const keyInput = document.getElementById('cfg-ai-api-key');
  if (!keyInput) return;

  let pasted = '';
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
      pasted = (await navigator.clipboard.readText()) || '';
    }
  } catch (e) {
    console.warn('[AiEngine UI] Acceso directo al portapapeles denegado:', e);
  }

  if (!pasted || !pasted.trim()) {
    const manual = prompt('📋 Pega aquí tu API Key copiada (ej. AIzaSy...):', '');
    if (!manual || !manual.trim()) return;
    pasted = manual;
  }

  keyInput.value = pasted.trim();
  if (enabledInput && !enabledInput.checked) {
    enabledInput.checked = true;
    toggleAiEnabledUI();
  }
  await saveAiConfigFromUI();
  await testAiConnectionFromUI();
}

if (typeof window !== 'undefined') {
  window.populateAiConfigFields = populateAiConfigFields;
  window.saveAiConfigFromUI = saveAiConfigFromUI;
  window.toggleAiEnabledUI = toggleAiEnabledUI;
  window.toggleAiProviderUI = toggleAiProviderUI;
  window.toggleAiKeyVisibility = toggleAiKeyVisibility;
  window.testAiConnectionFromUI = testAiConnectionFromUI;
  window.pasteAndTestAiKeyFromUI = pasteAndTestAiKeyFromUI;
}
