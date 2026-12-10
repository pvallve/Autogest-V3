// --- DB (IndexedDB) Logic ---
const DAYS_PER_YEAR = 365;
const IRPF_FRACCION_RATE = 0.20;
const DB_VERSION = 9;
const CATEGORY_LABELS = {
  'corriente': 'Gasto General',
  'alquiler': 'Alquiler Inmueble',
  'salud': 'Farmacia y Salud',
  'hogar_suministros': 'Hogar y Suministros',
  'alimentacion': 'Alimentación y Súper',
  'seguros': 'Seguros Hogar/Salud/Vida',
  'tributos_municipales': 'Impuestos Municipales',
  'ocio_donaciones': 'Familia, Ocio y Donaciones',
  'materiales': 'Materiales',
  'maquinaria': 'Maquinaria',
  'vehiculo': 'Vehículo y Combustible',
  'oficina': 'Oficina y Equipos',
  'tributos': 'Tributos, Tasas y Autónomo',
  'dietas': 'Dietas y Manutención',
  'atenciones': 'Atención a Clientes',
  'otros': 'Otros Gastos'
};

let db;

function getActiveProfileId() {
  try {
    return (typeof localStorage !== 'undefined' && localStorage.getItem('autogest_active_profile_id')) || 'legacy';
  } catch (e) {
    return 'legacy';
  }
}

function escHtmlStrict(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;');
}

function sanitizeSpreadsheetCell(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : '0';
  const s = String(val).replace(/\u0000/g, '');
  if (!s) return '';
  const isPureNegativeNumber = /^\s*-\d+(?:[.,]\d+)?\s*$/.test(s);
  if (!isPureNegativeNumber && (
    /^[=+\-@\t\r]/.test(s) ||
    /^[\s\u0001-\u001F]+[=+\-@]/.test(s)
  )) {
    return "'" + s;
  }
  return s;
}

function sanitizeSpreadsheetCsvField(val) {
  return '"' + sanitizeSpreadsheetCell(val).replace(/"/g, '""') + '"';
}

function sanitizeXlsxCellValue(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  return sanitizeSpreadsheetCell(val);
}

const FISCAL_PREFIXED_YEAR_KEYS = ['autogest_m202_', 'autogest_m200_', 'autogest_m369_manual_'];
const FISCAL_PREFIXED_EXACT_KEYS = [
  'autogest_m123_records_',
  'autogest_artistas_sim_',
  'autogest_marinos_sim_',
  'autogest_m721_assets_',
  'autogest_crypto_trades_',
  'autogest_poker_sim_'
];

function getTaxStatusStorageKey(year, quarterOrNull, modelId, profileId) {
  const pid = profileId || getActiveProfileId();
  const isAnnual = quarterOrNull === null || quarterOrNull === undefined || quarterOrNull === '';
  return isAnnual
    ? `autogest_tax_status_p_${pid}_${year}_${modelId}`
    : `autogest_tax_status_p_${pid}_${year}_${quarterOrNull}_${modelId}`;
}

function getLegacyTaxStatusStorageKey(year, quarterOrNull, modelId) {
  const isAnnual = quarterOrNull === null || quarterOrNull === undefined || quarterOrNull === '';
  return isAnnual
    ? `autogest_tax_status_${year}_${modelId}`
    : `autogest_tax_status_${year}_${quarterOrNull}_${modelId}`;
}

function readTaxStatusStorageItem(year, quarterOrNull, modelId, profileId) {
  if (typeof localStorage === 'undefined') return null;
  const pid = profileId || getActiveProfileId();
  const scopedKey = getTaxStatusStorageKey(year, quarterOrNull, modelId, pid);
  const val = localStorage.getItem(scopedKey);
  if (val !== null) return val;
  if (pid === 'legacy') {
    const legKey = getLegacyTaxStatusStorageKey(year, quarterOrNull, modelId);
    return localStorage.getItem(legKey);
  }
  return null;
}

function writeTaxStatusStorageItem(year, quarterOrNull, modelId, value, profileId) {
  if (typeof localStorage === 'undefined') return;
  const pid = profileId || getActiveProfileId();
  const scopedKey = getTaxStatusStorageKey(year, quarterOrNull, modelId, pid);
  try {
    if (value === null || value === undefined || value === '' || value === 'pendiente') {
      localStorage.removeItem(scopedKey);
      if (pid === 'legacy') {
        localStorage.removeItem(getLegacyTaxStatusStorageKey(year, quarterOrNull, modelId));
      }
    } else {
      localStorage.setItem(scopedKey, String(value));
    }
  } catch (e) {
    console.warn('[FiscalStorage] Write error:', e);
  }
}

function readScopedFiscalValue(baseName, profileId) {
  if (typeof localStorage === 'undefined') return null;
  const pid = profileId || getActiveProfileId();
  const scoped = localStorage.getItem(`autogest_fsc_p_${pid}_${baseName}`);
  if (scoped !== null) return scoped;
  if (pid === 'legacy') {
    return localStorage.getItem(`autogest_${baseName}`);
  }
  return null;
}

function writeScopedFiscalValue(baseName, value, profileId) {
  if (typeof localStorage === 'undefined') return;
  const pid = profileId || getActiveProfileId();
  const key = `autogest_fsc_p_${pid}_${baseName}`;
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, String(value));
    }
  } catch (e) {
    console.warn('[FiscalStorage] Scoped value error:', e);
  }
}

function doesFiscalKeyBelongToProfile(key, profileId) {
  if (!key || !profileId) return false;
  for (const pfx of FISCAL_PREFIXED_YEAR_KEYS) {
    if (key.startsWith(pfx + profileId + '_')) return true;
  }
  for (const pfx of FISCAL_PREFIXED_EXACT_KEYS) {
    if (key === pfx + profileId || key.startsWith(pfx + profileId + '_')) return true;
  }
  if (key.startsWith(`autogest_tax_status_p_${profileId}_`)) return true;
  if (key.startsWith(`autogest_fsc_p_${profileId}_`)) return true;
  if (profileId === 'legacy') {
    if (/^autogest_tax_status_\d{4}_/.test(key)) return true;
    if (/^autogest_m303_(?:initial_comp|c67)_\d{4}/.test(key)) return true;
    if (/^autogest_m130_c07_\d{4}/.test(key)) return true;
    if (key === 'autogest_last_cuota200_sync') return true;
  }
  return false;
}

function rewriteFiscalKeyProfile(key, sourcePid, targetPid) {
  if (!key || !targetPid) return key;
  const src = sourcePid || 'legacy';
  if (src === targetPid) return key;
  for (const pfx of FISCAL_PREFIXED_YEAR_KEYS) {
    if (key.startsWith(pfx + src + '_')) {
      return pfx + targetPid + '_' + key.slice((pfx + src + '_').length);
    }
  }
  for (const pfx of FISCAL_PREFIXED_EXACT_KEYS) {
    if (key === pfx + src) return pfx + targetPid;
    if (key.startsWith(pfx + src + '_')) {
      return pfx + targetPid + '_' + key.slice((pfx + src + '_').length);
    }
  }
  if (key.startsWith(`autogest_tax_status_p_${src}_`)) {
    return `autogest_tax_status_p_${targetPid}_` + key.slice(`autogest_tax_status_p_${src}_`.length);
  }
  if (key.startsWith(`autogest_fsc_p_${src}_`)) {
    return `autogest_fsc_p_${targetPid}_` + key.slice(`autogest_fsc_p_${src}_`.length);
  }
  if (/^autogest_tax_status_\d{4}_/.test(key)) {
    return `autogest_tax_status_p_${targetPid}_` + key.slice('autogest_tax_status_'.length);
  }
  if (/^autogest_m303_(?:initial_comp|c67)_\d{4}/.test(key) || /^autogest_m130_c07_\d{4}/.test(key) || key === 'autogest_last_cuota200_sync') {
    return `autogest_fsc_p_${targetPid}_` + key.slice('autogest_'.length);
  }
  return key;
}

function collectProfileFiscalStorage(profileId) {
  const pid = profileId || getActiveProfileId();
  const byKey = {};
  if (typeof localStorage === 'undefined') return { sourceProfileId: pid, byKey };
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (doesFiscalKeyBelongToProfile(k, pid)) {
        const v = localStorage.getItem(k);
        if (v !== null) byKey[k] = v;
      }
    }
  } catch (e) {
    console.warn('[FiscalStorage] Collect error:', e);
  }
  return { sourceProfileId: pid, byKey };
}

function purgeProfileFiscalStorage(profileId) {
  const pid = profileId || getActiveProfileId();
  if (typeof localStorage === 'undefined') return 0;
  let removed = 0;
  try {
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (doesFiscalKeyBelongToProfile(k, pid)) {
        toRemove.push(k);
      } else if (pid === 'legacy') {
        for (const pfx of FISCAL_PREFIXED_EXACT_KEYS) {
          if (k === pfx + 'default') toRemove.push(k);
        }
      }
    }
    toRemove.forEach((k) => {
      localStorage.removeItem(k);
      removed++;
    });
  } catch (e) {
    console.warn('[FiscalStorage] Purge error:', e);
  }
  return removed;
}

function restoreProfileFiscalStorage(fiscalState, targetPid, fallbackSourcePid) {
  const pid = targetPid || getActiveProfileId();
  purgeProfileFiscalStorage(pid);
  if (!fiscalState || typeof fiscalState !== 'object') return 0;
  const rawMap = (fiscalState.byKey && typeof fiscalState.byKey === 'object') ? fiscalState.byKey : fiscalState;
  const srcPid = fiscalState.sourceProfileId || fallbackSourcePid || 'legacy';
  let restored = 0;
  for (const [origKey, val] of Object.entries(rawMap)) {
    if (origKey === 'sourceProfileId' || val === null || val === undefined) continue;
    const mappedKey = rewriteFiscalKeyProfile(origKey, srcPid, pid);
    if (!doesFiscalKeyBelongToProfile(mappedKey, pid)) continue;
    try {
      localStorage.setItem(mappedKey, typeof val === 'string' ? val : JSON.stringify(val));
      restored++;
    } catch (e) {
      console.warn('[FiscalStorage] Restore quota/write warning on', mappedKey, e);
    }
  }
  return restored;
}

function mergeFiscalStorageSnapshots(localFs, remoteFs, tLocal, tRemote, targetPid) {
  const pid = targetPid || getActiveProfileId();
  const lObj = (localFs && typeof localFs === 'object') ? localFs : {};
  const rObj = (remoteFs && typeof remoteFs === 'object') ? remoteFs : {};
  const lMap = (lObj.byKey && typeof lObj.byKey === 'object') ? lObj.byKey : {};
  const rMap = (rObj.byKey && typeof rObj.byKey === 'object') ? rObj.byKey : {};
  const lSrc = lObj.sourceProfileId || pid;
  const rSrc = rObj.sourceProfileId || pid;

  const normLocal = {};
  const normRemote = {};
  for (const [k, v] of Object.entries(lMap)) {
    normLocal[rewriteFiscalKeyProfile(k, lSrc, pid)] = v;
  }
  for (const [k, v] of Object.entries(rMap)) {
    normRemote[rewriteFiscalKeyProfile(k, rSrc, pid)] = v;
  }

  const allKeys = new Set([...Object.keys(normLocal), ...Object.keys(normRemote)]);
  const mergedByKey = {};
  const arrayPrefixes = ['autogest_m123_records_', 'autogest_m721_assets_', 'autogest_crypto_trades_'];

  for (const key of allKeys) {
    const vL = normLocal[key];
    const vR = normRemote[key];
    if (vL === undefined) { mergedByKey[key] = vR; continue; }
    if (vR === undefined) { mergedByKey[key] = vL; continue; }

    if (key.startsWith('autogest_tax_status_')) {
      mergedByKey[key] = (vL === 'presentado' || vR === 'presentado') ? 'presentado' : ((tLocal >= tRemote) ? vL : vR);
      continue;
    }

    if (arrayPrefixes.some(pfx => key.startsWith(pfx))) {
      try {
        const arrL = JSON.parse(vL);
        const arrR = JSON.parse(vR);
        if (Array.isArray(arrL) && Array.isArray(arrR)) {
          const itemMap = new Map();
          const pushItem = (it, isRemote) => {
            if (!it || typeof it !== 'object') return;
            const kId = (it.id !== undefined && it.id !== null) ? String(it.id) : JSON.stringify(it);
            if (!itemMap.has(kId)) {
              itemMap.set(kId, it);
            } else if (isRemote) {
              const prev = itemMap.get(kId);
              const tsL = Number(prev.updatedAt || prev.timestamp || 0);
              const tsR = Number(it.updatedAt || it.timestamp || 0);
              itemMap.set(kId, (tsR > tsL || (!tsL && !tsR && tRemote > tLocal)) ? it : prev);
            }
          };
          arrL.forEach(x => pushItem(x, false));
          arrR.forEach(x => pushItem(x, true));
          mergedByKey[key] = JSON.stringify(Array.from(itemMap.values()));
          continue;
        }
      } catch (e) {}
    }

    mergedByKey[key] = (tLocal >= tRemote) ? vL : vR;
  }

  return { sourceProfileId: pid, byKey: mergedByKey };
}

if (typeof window !== 'undefined') {
  window.getActiveProfileId = getActiveProfileId;
  window.escHtmlStrict = escHtmlStrict;
  window.sanitizeSpreadsheetCell = sanitizeSpreadsheetCell;
  window.sanitizeSpreadsheetCsvField = sanitizeSpreadsheetCsvField;
  window.sanitizeXlsxCellValue = sanitizeXlsxCellValue;
  window.getTaxStatusStorageKey = getTaxStatusStorageKey;
  window.readTaxStatusStorageItem = readTaxStatusStorageItem;
  window.writeTaxStatusStorageItem = writeTaxStatusStorageItem;
  window.readScopedFiscalValue = readScopedFiscalValue;
  window.writeScopedFiscalValue = writeScopedFiscalValue;
  window.collectProfileFiscalStorage = collectProfileFiscalStorage;
  window.purgeProfileFiscalStorage = purgeProfileFiscalStorage;
  window.restoreProfileFiscalStorage = restoreProfileFiscalStorage;
  window.mergeFiscalStorageSnapshots = mergeFiscalStorageSnapshots;
}

function requestPersistentStorage() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().then(granted => {
      // FIXME: Pablo me dijo que mostráramos un alert si no lo garantiza, pero de momento lo dejo así para no asustar al usuario.
      if (granted) {
        console.log(' Almacenamiento persistente garantizado por el navegador.');
      }
    }).catch(() => {});
  }
}

// TODO: Revisar el rendimiento de IndexedDB en móviles antiguos (Safari se cuelga a veces si supera los 50MB)
async function initDB() {
  requestPersistentStorage();
  if (db) {
    db.close();
    db = null;
  }

  const activeId = localStorage.getItem('autogest_active_profile_id');
  const oldDbName = (activeId && activeId !== 'legacy') ? 'KontaDB_' + activeId : 'KontaDB';
  let dbName = 'AutogestDB';
  if (activeId && activeId !== 'legacy') {
    dbName = 'AutogestDB_' + activeId;
  }

  // --- MIGRACIÓN DE KONTADB A AUTOGESTDB ---
  await new Promise((resolve) => {
    const req = indexedDB.open(oldDbName);
    let isNewDb = false;
    req.onblocked = () => resolve();
    req.onupgradeneeded = (e) => {
      isNewDb = true;
      e.target.transaction.abort();
    };
    req.onerror = () => resolve();
    req.onsuccess = (e) => {
      if (isNewDb) { resolve(); return; }
      const oldDb = e.target.result;
      const stores = Array.from(oldDb.objectStoreNames);
      if (stores.length === 0) { oldDb.close(); resolve(); return; }
      
      console.log(`Ejecutando migración automática de datos: ${oldDbName} -> ${dbName}`);
      const newReq = indexedDB.open(dbName, DB_VERSION);
      newReq.onblocked = () => { oldDb.close(); resolve(); };
      newReq.onupgradeneeded = (eNew) => {
        const upDb = eNew.target.result;
        if (!upDb.objectStoreNames.contains('documentos')) upDb.createObjectStore('documentos', { keyPath: 'id', autoIncrement: true });
        if (!upDb.objectStoreNames.contains('gastos')) upDb.createObjectStore('gastos', { keyPath: 'id', autoIncrement: true });
        if (!upDb.objectStoreNames.contains('recurrentes')) upDb.createObjectStore('recurrentes', { keyPath: 'id', autoIncrement: true });
        if (!upDb.objectStoreNames.contains('activos')) upDb.createObjectStore('activos', { keyPath: 'id', autoIncrement: true });
        if (!upDb.objectStoreNames.contains('productos')) upDb.createObjectStore('productos', { keyPath: 'id', autoIncrement: true });
        if (!upDb.objectStoreNames.contains('clientes')) upDb.createObjectStore('clientes', { keyPath: 'id', autoIncrement: true });
        if (!upDb.objectStoreNames.contains('proveedores')) upDb.createObjectStore('proveedores', { keyPath: 'id', autoIncrement: true });
        if (!upDb.objectStoreNames.contains('contratos')) upDb.createObjectStore('contratos', { keyPath: 'id', autoIncrement: true });
        if (!upDb.objectStoreNames.contains('config')) upDb.createObjectStore('config', { keyPath: 'key' });
      };
      newReq.onerror = () => { oldDb.close(); resolve(); };
      newReq.onsuccess = async (eNew) => {
        const destDb = eNew.target.result;
        try {
          for (const store of stores) {
            if (destDb.objectStoreNames.contains(store)) {
              const data = await new Promise(r => {
                const q = oldDb.transaction([store], 'readonly').objectStore(store).getAll();
                q.onsuccess = () => r(q.result);
                q.onerror = () => r([]);
              });
              if (data && data.length > 0) {
                await new Promise(r => {
                  const tx = destDb.transaction([store], 'readwrite');
                  const s = tx.objectStore(store);
                  data.forEach(item => s.put(item));
                  tx.oncomplete = () => r();
                  tx.onerror = () => r();
                  tx.onabort = () => r();
                });
              }
            }
          }
        } catch(err) { console.error('Error durante la migración de BDD:', err); }
        destDb.close();
        oldDb.close();
        indexedDB.deleteDatabase(oldDbName);
        resolve();
      };
    };
  });

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, DB_VERSION);
    request.onerror = e => reject('IndexedDB error');
    request.onblocked = () => {
      alert('La base de datos de AUTOGEST está bloqueada por otra pestaña abierta. Por favor, cierra las demás pestañas de la app para continuar.');
      reject('IndexedDB blocked');
    };
    request.onsuccess = async e => { 
      db = e.target.result; 

      // Failsafe: Si el perfil en localStorage está vacío, recuperar de IndexedDB o Snapshot
      try {
        const currentProf = typeof getProfile === 'function' ? getProfile() : {};
        if (!currentProf.emisorNif && !currentProf.banco && !currentProf.emisorName) {
          const restored = await restoreProfileFromDBOrSnapshot(activeId || 'legacy');
          if (restored && typeof saveProfile === 'function') {
            console.log('🔄 Perfil recuperado automáticamente desde IndexedDB / Snapshot de seguridad');
            saveProfile(restored, activeId || 'legacy');
            if (typeof applyCompanyLogo === 'function') applyCompanyLogo();
            if (typeof applyThemePreset === 'function') applyThemePreset(restored.themePreset || 'copper');
          }
        }
      } catch (profRecoverErr) {
        console.warn('Error comprobando recuperación de perfil:', profRecoverErr);
      }

      resolve(db); 
      // El sellado retrospectivo automático al inicio está deshabilitado (RD 1007/2023):
      // las facturas previas al SIF se mantienen como históricas pre-SIF salvo sellado manual explícito.
    };
    request.onupgradeneeded = e => {
      const upgradeDb = e.target.result;
      if (!upgradeDb.objectStoreNames.contains('documentos')) {
        upgradeDb.createObjectStore('documentos', { keyPath: 'id', autoIncrement: true });
      }
      if (!upgradeDb.objectStoreNames.contains('gastos')) {
        upgradeDb.createObjectStore('gastos', { keyPath: 'id', autoIncrement: true });
      }
      if (!upgradeDb.objectStoreNames.contains('recurrentes')) {
        upgradeDb.createObjectStore('recurrentes', { keyPath: 'id', autoIncrement: true });
      }
      if (!upgradeDb.objectStoreNames.contains('activos')) {
        upgradeDb.createObjectStore('activos', { keyPath: 'id', autoIncrement: true });
      }
      if (!upgradeDb.objectStoreNames.contains('productos')) {
        upgradeDb.createObjectStore('productos', { keyPath: 'id', autoIncrement: true });
      }
      if (!upgradeDb.objectStoreNames.contains('clientes')) {
        upgradeDb.createObjectStore('clientes', { keyPath: 'id', autoIncrement: true });
      }
      if (!upgradeDb.objectStoreNames.contains('proveedores')) {
        upgradeDb.createObjectStore('proveedores', { keyPath: 'id', autoIncrement: true });
      }
      if (!upgradeDb.objectStoreNames.contains('contratos')) {
        upgradeDb.createObjectStore('contratos', { keyPath: 'id', autoIncrement: true });
      }
      if (!upgradeDb.objectStoreNames.contains('config')) {
        upgradeDb.createObjectStore('config', { keyPath: 'key' });
      }
    };
  });
}

async function saveProfileToIndexedDB(activeId, prof) {
  if (!db) return;
  try {
    if (db.objectStoreNames && db.objectStoreNames.contains('config')) {
      const tx = db.transaction(['config'], 'readwrite');
      const store = tx.objectStore('config');
      store.put({ key: 'profile_' + activeId, profile: prof, updatedAt: Date.now() });
      store.put({ key: 'current_active_id', value: activeId });
    }
  } catch (e) {
    console.warn('saveProfileToIndexedDB error:', e);
  }
}

async function loadProfileFromIndexedDB(activeId) {
  if (!db) return null;
  try {
    if (db.objectStoreNames && db.objectStoreNames.contains('config')) {
      return new Promise((resolve) => {
        const tx = db.transaction(['config'], 'readonly');
        const store = tx.objectStore('config');
        const req = store.get('profile_' + activeId);
        req.onsuccess = (e) => {
          if (e.target.result && e.target.result.profile) {
            resolve(e.target.result.profile);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      });
    }
  } catch (e) {
    return null;
  }
  return null;
}

async function restoreProfileFromDBOrSnapshot(activeId) {
  // 1. Intentar desde config store en db
  try {
    const dbProf = await loadProfileFromIndexedDB(activeId);
    if (dbProf && (dbProf.emisorNif || dbProf.banco || dbProf.emisorName)) {
      return dbProf;
    }
  } catch (e) {}

  // 2. Intentar desde snapshots en AUTOGEST_BackupsDB
  try {
    if (!backupsDb) await initBackupsDB();
    const allSnaps = await getAllSnapshots();
    if (allSnaps && allSnaps.length > 0) {
      const snaps = allSnaps
        .filter(s => !activeId || s.profileId === activeId || activeId === 'legacy')
        .sort((a, b) => b.timestamp - a.timestamp);

      for (const s of snaps) {
        let backupObj = null;
        if (s.dataStr) {
          try {
            backupObj = JSON.parse(s.dataStr);
          } catch (err) {}
        } else if (s.data) {
          backupObj = s.data;
        }
        if (backupObj && backupObj.profile && (backupObj.profile.emisorNif || backupObj.profile.banco || backupObj.profile.emisorName)) {
          return backupObj.profile;
        }
      }
    }
  } catch (e) {}
  return null;
}

window.saveProfileToIndexedDB = saveProfileToIndexedDB;
window.loadProfileFromIndexedDB = loadProfileFromIndexedDB;
window.restoreProfileFromDBOrSnapshot = restoreProfileFromDBOrSnapshot;

// ==========================================================================
// FASE 1 MULTIUSUARIO: IDENTIDAD DE MIEMBROS DEL PERFIL Y AUDITORÍA (AUDIT TRAIL)
// ==========================================================================

const TEAM_ROLE_LABELS = {
  'socio_admin': '👑 Socio / Titular',
  'socio': '🤝 Socio',
  'contable': '📊 Contable / Gestoría',
  'empleado': '💼 Administración / Equipo'
};

const TEAM_AVATAR_COLORS = ['#367AA1', '#2E7D32', '#7B1FA2', '#D97706', '#00838F', '#C62828'];

const AUDIT_TRACKED_FIELDS = {
  gastos: [
    { key: 'concepto', label: 'Concepto' },
    { key: 'proveedor', label: 'Proveedor' },
    { key: 'nif', label: 'NIF Proveedor' },
    { key: 'fecha', label: 'Fecha' },
    { key: 'base', label: 'Base Imponible (€)' },
    { key: 'ivaRate', label: '% IVA' },
    { key: 'iva', label: 'Cuota IVA (€)' },
    { key: 'irpfRate', label: '% IRPF' },
    { key: 'recargoPct', label: '% Recargo Eq.' },
    { key: 'total', label: 'Total (€)' },
    { key: 'categoria', label: 'Categoría' },
    { key: 'pagado', label: 'Pagado' },
    { key: 'pctAfectacionIva', label: '% Deducibilidad IVA' },
    { key: 'pctAfectacionIrpf', label: '% Deducibilidad IRPF' },
    { key: 'clienteNombre', label: 'Cliente Imputado' }
  ],
  documentos: [
    { key: 'type', label: 'Tipo' },
    { key: 'num', label: 'Número' },
    { key: 'fecha', label: 'Fecha' },
    { key: 'cliente', label: 'Cliente' },
    { key: 'dni', label: 'NIF/CIF' },
    { key: 'concepto', label: 'Concepto' },
    { key: 'bruto', label: 'Base Imponible (€)' },
    { key: 'ivaRate', label: '% IVA' },
    { key: 'irpfRate', label: '% IRPF' },
    { key: 'total', label: 'Total (€)' },
    { key: 'status', label: 'Estado' },
    { key: 'vencimiento', label: 'Vencimiento' }
  ],
  clientes: [
    { key: 'nombre', label: 'Nombre / Razón Social' },
    { key: 'nif', label: 'NIF / CIF' },
    { key: 'direccion', label: 'Dirección' },
    { key: 'telefono', label: 'Teléfono' },
    { key: 'email', label: 'Email' },
    { key: 'contacto', label: 'Contacto' },
    { key: 'notas', label: 'Notas' }
  ],
  proveedores: [
    { key: 'nombre', label: 'Nombre / Razón Social' },
    { key: 'nif', label: 'NIF / CIF' },
    { key: 'direccion', label: 'Dirección' },
    { key: 'telefono', label: 'Teléfono' },
    { key: 'email', label: 'Email' },
    { key: 'contacto', label: 'Contacto' },
    { key: 'plazoPago', label: 'Plazo Pago' },
    { key: 'notas', label: 'Notas' }
  ],
  productos: [
    { key: 'nombre', label: 'Producto / Servicio' },
    { key: 'ref', label: 'Referencia' },
    { key: 'precio', label: 'Precio (€)' },
    { key: 'iva', label: '% IVA' },
    { key: 'stock', label: 'Stock' }
  ],
  activos: [
    { key: 'nombre', label: 'Bien / Activo' },
    { key: 'valor', label: 'Valor (€)' },
    { key: 'fecha_compra', label: 'Fecha Compra' },
    { key: 'amort_anual', label: '% Amortización' }
  ],
  contratos: [
    { key: 'titulo', label: 'Título' },
    { key: 'clienteNombre', label: 'Cliente' },
    { key: 'estado', label: 'Estado' },
    { key: 'importe', label: 'Importe (€)' }
  ],
  recurrentes: [
    { key: 'concepto', label: 'Concepto' },
    { key: 'proveedor', label: 'Proveedor' },
    { key: 'total', label: 'Total (€)' },
    { key: 'frecuencia', label: 'Frecuencia' }
  ]
};

function getTeamRoleLabel(role) {
  return TEAM_ROLE_LABELS[role] || TEAM_ROLE_LABELS['socio'];
}

function getProfileObjectForAudit() {
  const activeId = getActiveProfileId();
  try {
    if (typeof getProfile === 'function') {
      return getProfile() || {};
    }
    const key = activeId === 'legacy' ? 'autogest_profile' : ('autogest_profile_' + activeId);
    const raw = localStorage.getItem(key) || (activeId === 'legacy' ? localStorage.getItem('autogest_profile_legacy') : null);
    return raw ? (JSON.parse(raw) || {}) : {};
  } catch (e) {
    return {};
  }
}

function getTeamMembers(customProf = null) {
  const prof = customProf || getProfileObjectForAudit();
  const defaultName = ((prof.emisorTitular || prof.emisorName || prof.name || 'Titular') + '').trim() || 'Titular';
  const defaultEmail = ((prof.emisorEmail || '') + '').trim();

  if (Array.isArray(prof.teamMembers) && prof.teamMembers.length > 0) {
    return prof.teamMembers.map((m, idx) => ({
      id: m.id || ('member_' + (idx + 1)),
      name: (m.name || defaultName).trim(),
      email: (m.email || '').trim(),
      role: m.role || (idx === 0 ? 'socio_admin' : 'socio'),
      roleLabel: getTeamRoleLabel(m.role || (idx === 0 ? 'socio_admin' : 'socio')),
      color: m.color || TEAM_AVATAR_COLORS[idx % TEAM_AVATAR_COLORS.length],
      createdAt: m.createdAt || 1700000000000
    }));
  }

  return [
    {
      id: 'member_owner',
      name: defaultName,
      email: defaultEmail,
      role: 'socio_admin',
      roleLabel: getTeamRoleLabel('socio_admin'),
      color: TEAM_AVATAR_COLORS[0],
      createdAt: 1700000000000
    }
  ];
}

function saveTeamMembers(membersList) {
  if (!Array.isArray(membersList) || membersList.length === 0) return getTeamMembers();
  const activeId = getActiveProfileId();
  const normalized = membersList.map((m, idx) => ({
    id: (m.id || ('member_' + Date.now() + '_' + idx)).toString().trim(),
    name: (m.name || 'Usuario').toString().trim(),
    email: (m.email || '').toString().trim(),
    role: m.role || (idx === 0 ? 'socio_admin' : 'socio'),
    color: m.color || TEAM_AVATAR_COLORS[idx % TEAM_AVATAR_COLORS.length],
    createdAt: m.createdAt || Date.now()
  }));

  try {
    const prof = getProfileObjectForAudit();
    prof.teamMembers = normalized;
    if (typeof saveProfile === 'function') {
      saveProfile(prof, activeId);
    } else {
      const profKey = activeId === 'legacy' ? 'autogest_profile' : ('autogest_profile_' + activeId);
      const str = JSON.stringify(prof);
      localStorage.setItem(profKey, str);
      if (activeId === 'legacy') localStorage.setItem('autogest_profile_legacy', str);
    }
  } catch (e) {
    console.warn('Error guardando teamMembers en perfil:', e);
  }
  return getTeamMembers();
}

function getActiveTeamMember(customProf = null) {
  const activeId = getActiveProfileId();
  const members = getTeamMembers(customProf);
  const selectedMemberId = (typeof localStorage !== 'undefined')
    ? localStorage.getItem('autogest_active_member_' + activeId)
    : null;
  const found = selectedMemberId ? members.find(m => m.id === selectedMemberId) : null;
  const active = found || members[0];
  return {
    id: active.id,
    name: active.name,
    email: active.email || '',
    role: active.role,
    roleLabel: getTeamRoleLabel(active.role),
    color: active.color || TEAM_AVATAR_COLORS[0]
  };
}

function setActiveTeamMember(memberId) {
  const activeId = getActiveProfileId();
  const members = getTeamMembers();
  const target = members.find(m => m.id === memberId) || members[0];
  if (target && typeof localStorage !== 'undefined') {
    localStorage.setItem('autogest_active_member_' + activeId, target.id);
  }
  if (typeof renderTeamMembersConfigUI === 'function') {
    renderTeamMembersConfigUI();
  }
  return getActiveTeamMember();
}

function addOrUpdateTeamMember(memberInput = {}) {
  const name = (memberInput.name || '').toString().trim();
  if (!name) throw new Error('El nombre del miembro es obligatorio.');
  const email = (memberInput.email || '').toString().trim();
  const role = memberInput.role && TEAM_ROLE_LABELS[memberInput.role] ? memberInput.role : 'socio';
  const current = getTeamMembers();
  const existingIdx = memberInput.id ? current.findIndex(m => m.id === memberInput.id) : -1;

  if (existingIdx !== -1) {
    current[existingIdx] = {
      ...current[existingIdx],
      name,
      email,
      role,
      roleLabel: getTeamRoleLabel(role)
    };
  } else {
    const newId = 'member_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    current.push({
      id: newId,
      name,
      email,
      role,
      roleLabel: getTeamRoleLabel(role),
      color: memberInput.color || TEAM_AVATAR_COLORS[current.length % TEAM_AVATAR_COLORS.length],
      createdAt: Date.now()
    });
  }

  const saved = saveTeamMembers(current);
  if (typeof renderTeamMembersConfigUI === 'function') {
    renderTeamMembersConfigUI();
  }
  return saved;
}

function removeTeamMember(memberId) {
  const current = getTeamMembers();
  if (current.length <= 1) {
    throw new Error('El perfil debe mantener al menos un miembro titular.');
  }
  const filtered = current.filter(m => m.id !== memberId);
  if (filtered.length === 0) return current;
  const saved = saveTeamMembers(filtered);
  const activeId = getActiveProfileId();
  const currentActive = localStorage.getItem('autogest_active_member_' + activeId);
  if (currentActive === memberId) {
    localStorage.setItem('autogest_active_member_' + activeId, saved[0].id);
  }
  if (typeof renderTeamMembersConfigUI === 'function') {
    renderTeamMembersConfigUI();
  }
  return saved;
}

function formatAuditValue(val) {
  if (val === undefined || val === null || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Sí' : 'No';
  if (typeof val === 'number') {
    return Number.isInteger(val) ? String(val) : val.toFixed(2);
  }
  return String(val).trim();
}

function computeEntityFieldDiffs(oldItem, newItem, storeName) {
  if (!oldItem || !newItem) return [];
  const fields = AUDIT_TRACKED_FIELDS[storeName] || [];
  const diffs = [];

  for (const f of fields) {
    const vOld = oldItem[f.key];
    const vNew = newItem[f.key];
    const sOld = formatAuditValue(vOld);
    const sNew = formatAuditValue(vNew);
    if (sOld !== sNew) {
      diffs.push({
        field: f.key,
        label: f.label,
        from: sOld,
        to: sNew
      });
    }
  }

  // En documentos (presupuestos/albaranes), detectar también si cambiaron las líneas/partidas
  if (storeName === 'documentos' && Array.isArray(oldItem.partidas) && Array.isArray(newItem.partidas)) {
    if (JSON.stringify(oldItem.partidas) !== JSON.stringify(newItem.partidas)) {
      diffs.push({
        field: 'partidas',
        label: 'Partidas / Líneas',
        from: `${oldItem.partidas.length} línea(s)`,
        to: `${newItem.partidas.length} línea(s)`
      });
    }
  }

  return diffs;
}

function buildEntityCreateSummary(item, storeName) {
  if (!item || typeof item !== 'object') return 'Alta de registro';
  if (storeName === 'gastos') {
    const conc = item.concepto || item.proveedor || 'Gasto';
    const tot = typeof item.total === 'number' ? `${item.total.toFixed(2)} €` : '';
    return `Alta de gasto: ${conc}${tot ? ` (${tot})` : ''}`;
  }
  if (storeName === 'documentos') {
    const tipo = (item.type || 'documento').toUpperCase();
    const num = item.num ? ` ${item.num}` : '';
    const tot = typeof item.total === 'number' ? ` (${item.total.toFixed(2)} €)` : '';
    return `Creación de ${tipo}${num}${tot}`;
  }
  if (storeName === 'clientes' || storeName === 'proveedores') {
    return `Alta de ficha CRM: ${item.nombre || item.nif || 'Contacto'}`;
  }
  if (storeName === 'productos') {
    return `Alta en catálogo: ${item.nombre || item.ref || 'Producto'}`;
  }
  if (storeName === 'activos') {
    return `Alta de bien de inversión: ${item.nombre || 'Activo'}`;
  }
  if (storeName === 'contratos') {
    return `Creación de contrato: ${item.titulo || 'Contrato'}`;
  }
  return 'Alta de registro';
}

function mergeAuditLogsChronologically(logA, logB) {
  const listA = Array.isArray(logA) ? logA : [];
  const listB = Array.isArray(logB) ? logB : [];
  if (listA.length === 0) return [...listB];
  if (listB.length === 0) return [...listA];
  const map = new Map();
  for (const entry of [...listA, ...listB]) {
    if (!entry || typeof entry !== 'object') continue;
    const key = entry.id || `${entry.at || 0}_${entry.userId || ''}_${entry.action || ''}_${entry.summary || ''}`;
    if (!map.has(key)) {
      map.set(key, entry);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => (Number(a.at) || 0) - (Number(b.at) || 0))
    .slice(-50);
}

// ==========================================================================
// FASE 2 MULTIUSUARIO: BORRADO LÓGICO (TOMBSTONES) PARA SYNC SIN RESURRECCIÓN
// ==========================================================================

function normalizeTombstoneStoreName(storeName) {
  if (storeName === 'documentos' || storeName === 'docs') return 'docs';
  return String(storeName || 'gastos');
}

function computeTombstoneSemanticKey(item, storeName) {
  if (!item || typeof item !== 'object') return '';
  const canonicalStore = normalizeTombstoneStoreName(storeName);
  if (canonicalStore === 'docs') {
    const type = item.type || item.tipo || 'doc';
    const num = item.num || item.numero || '';
    const fecha = item.fecha || item.fechaEmision || '';
    if (num) return `${type}_${num}_${fecha}`;
  } else if (canonicalStore === 'clientes' || canonicalStore === 'proveedores') {
    const nif = (item.nif || item.cif || item.dni || '').trim().toUpperCase();
    if (nif) return `${canonicalStore}_${nif}`;
    const email = (item.email || '').trim().toLowerCase();
    if (email) return `${canonicalStore}_${email}`;
    const nombre = (item.nombre || item.name || '').trim().toLowerCase();
    if (nombre) return `${canonicalStore}_${nombre}`;
  } else if (canonicalStore === 'productos') {
    const ref = (item.ref || item.codigo || item.sku || '').trim().toUpperCase();
    if (ref) return `prod_${ref}`;
    const nombre = (item.nombre || item.name || '').trim().toLowerCase();
    if (nombre) return `prod_${nombre}`;
  } else if (canonicalStore === 'activos') {
    const ref = (item.ref || item.codigo || item.nombre || '').trim().toUpperCase();
    if (ref) return `activo_${ref}`;
  } else if (canonicalStore === 'contratos') {
    const num = (item.num || item.numero || item.codigo || '').trim();
    if (num) return `contrato_${num}`;
  }
  return '';
}

function getDeletedTombstones(profileId = null) {
  if (typeof localStorage === 'undefined') return [];
  const pid = profileId || getActiveProfileId();
  try {
    const raw = localStorage.getItem('autogest_deleted_tombstones_' + pid);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function mergeDeletedTombstonesLists(listA, listB) {
  const arrA = Array.isArray(listA) ? listA : [];
  const arrB = Array.isArray(listB) ? listB : [];
  if (arrA.length === 0 && arrB.length === 0) return [];
  const map = new Map();
  for (const t of [...arrA, ...arrB]) {
    if (!t || typeof t !== 'object') continue;
    const store = normalizeTombstoneStoreName(t.store);
    const idStr = (t.id !== undefined && t.id !== null) ? String(t.id) : '';
    const semKey = t.semanticKey ? String(t.semanticKey) : '';
    const mapKey = `${store}::${idStr || semKey}`;
    if (!idStr && !semKey) continue;
    const prev = map.get(mapKey);
    if (!prev || (Number(t.deletedAt) || 0) >= (Number(prev.deletedAt) || 0)) {
      map.set(mapKey, { ...t, store });
    }
  }
  return Array.from(map.values())
    .sort((a, b) => (Number(a.deletedAt) || 0) - (Number(b.deletedAt) || 0))
    .slice(-500);
}

function saveDeletedTombstones(list, profileId = null) {
  if (typeof localStorage === 'undefined') return [];
  const pid = profileId || getActiveProfileId();
  const merged = mergeDeletedTombstonesLists(list, []);
  try {
    localStorage.setItem('autogest_deleted_tombstones_' + pid, JSON.stringify(merged));
  } catch (e) {
    console.warn('Error guardando deletedTombstones:', e);
  }
  if (typeof renderTeamMembersConfigUI === 'function') {
    try { renderTeamMembersConfigUI(); } catch (e) {}
  }
  return merged;
}

function recordDeletionTombstone(storeName, itemOrId, customTimestamp = null) {
  if (typeof window !== 'undefined' && window.isImportingBackupData === true) return null;
  const canonicalStore = normalizeTombstoneStoreName(storeName);
  const isObj = itemOrId && typeof itemOrId === 'object';
  const rawId = isObj ? itemOrId.id : itemOrId;
  const idStr = (rawId !== undefined && rawId !== null) ? String(rawId) : '';
  const semanticKey = isObj ? computeTombstoneSemanticKey(itemOrId, canonicalStore) : '';
  if (!idStr && !semanticKey) return null;

  const member = getActiveTeamMember();
  const now = customTimestamp || Date.now();
  let summary = `Baja en ${canonicalStore} (#${idStr || semanticKey})`;
  if (isObj) {
    if (canonicalStore === 'gastos') {
      const conc = itemOrId.concepto || itemOrId.proveedor || 'Gasto';
      const tot = typeof itemOrId.total === 'number' ? ` (${itemOrId.total.toFixed(2)} €)` : '';
      summary = `Gasto eliminado: ${conc}${tot}`;
    } else if (canonicalStore === 'docs') {
      const tipo = (itemOrId.type || 'documento').toUpperCase();
      summary = `${tipo} eliminado: ${itemOrId.num || ''} ${itemOrId.concepto || ''}`.trim();
    } else if (canonicalStore === 'clientes' || canonicalStore === 'proveedores') {
      summary = `Contacto CRM eliminado: ${itemOrId.nombre || itemOrId.nif || idStr}`;
    } else if (canonicalStore === 'productos') {
      summary = `Producto eliminado: ${itemOrId.nombre || itemOrId.ref || idStr}`;
    } else if (canonicalStore === 'activos') {
      summary = `Activo eliminado: ${itemOrId.nombre || idStr}`;
    } else if (canonicalStore === 'contratos') {
      summary = `Contrato eliminado: ${itemOrId.titulo || idStr}`;
    }
  }

  const tombstone = {
    store: canonicalStore,
    id: idStr,
    semanticKey: semanticKey || '',
    summary,
    deletedAt: now,
    deletedBy: {
      userId: member.id,
      name: member.name,
      role: member.role,
      roleLabel: member.roleLabel,
      at: now
    }
  };

  const current = getDeletedTombstones();
  current.push(tombstone);
  saveDeletedTombstones(current);
  return tombstone;
}

function stampEntityAudit(newItem, oldItem = null, storeName = 'gastos') {
  if (!newItem || typeof newItem !== 'object') return newItem;

  // Si estamos importando un backup completo o el registro pide omitir sello, preservar rastro original
  if ((typeof window !== 'undefined' && window.isImportingBackupData === true) || newItem._skipAuditStamp === true) {
    delete newItem._skipAuditStamp;
    if (Array.isArray(newItem.auditLog) && newItem.createdBy) {
      return newItem;
    }
  }

  const member = getActiveTeamMember();
  const now = Date.now();
  const actor = {
    userId: member.id,
    name: member.name,
    role: member.role,
    roleLabel: member.roleLabel,
    email: member.email || '',
    at: now
  };

  if (!oldItem) {
    if (!newItem.createdBy || typeof newItem.createdBy !== 'object') {
      newItem.createdBy = actor;
    }
    newItem.updatedBy = actor;
    newItem.createdAt = newItem.createdAt || now;
    newItem.updatedAt = now;
    const baseLog = Array.isArray(newItem.auditLog) ? [...newItem.auditLog] : [];
    if (baseLog.length === 0) {
      baseLog.push({
        id: 'aud_' + now + '_' + Math.random().toString(36).slice(2, 6),
        action: 'create',
        userId: actor.userId,
        userName: actor.name,
        userRole: actor.role,
        userRoleLabel: actor.roleLabel,
        at: now,
        changes: [],
        summary: buildEntityCreateSummary(newItem, storeName)
      });
    }
    newItem.auditLog = baseLog.slice(-50);
    return newItem;
  }

  // Caso actualización sobre un registro existente
  newItem.createdBy = oldItem.createdBy || newItem.createdBy || actor;
  newItem.createdAt = oldItem.createdAt || newItem.createdAt || now;
  const combinedLog = mergeAuditLogsChronologically(oldItem.auditLog, newItem.auditLog);
  const changes = computeEntityFieldDiffs(oldItem, newItem, storeName);

  if (changes.length > 0 || newItem._forceAuditNote) {
    newItem.updatedBy = actor;
    newItem.updatedAt = now;
    const summaryText = newItem._forceAuditNote
      ? String(newItem._forceAuditNote)
      : changes.map(c => `${c.label}: ${c.from} → ${c.to}`).join(' · ');
    delete newItem._forceAuditNote;

    combinedLog.push({
      id: 'aud_' + now + '_' + Math.random().toString(36).slice(2, 6),
      action: 'update',
      userId: actor.userId,
      userName: actor.name,
      userRole: actor.role,
      userRoleLabel: actor.roleLabel,
      at: now,
      changes: changes,
      summary: summaryText
    });
  } else {
    newItem.updatedBy = oldItem.updatedBy || newItem.updatedBy || newItem.createdBy;
    newItem.updatedAt = newItem.updatedAt || oldItem.updatedAt || now;
  }

  newItem.auditLog = combinedLog.slice(-50);
  return newItem;
}

function renderEntityAuditBadgeHTML(item, storeName, itemId) {
  if (!item || typeof item !== 'object') return '';
  const created = item.createdBy;
  const updated = item.updatedBy;
  const logCount = Array.isArray(item.auditLog) ? item.auditLog.length : 0;
  if (!created && !updated && logCount === 0) return '';

  const creatorName = created && created.name ? escHtmlStrict(created.name) : 'Titular';
  const updaterName = updated && updated.name ? escHtmlStrict(updated.name) : creatorName;
  const wasEdited = logCount > 1 || (updated && created && (updated.userId !== created.userId || (updated.at && created.at && Math.abs(updated.at - created.at) > 2000)));
  const safeId = typeof itemId === 'number' ? itemId : `'${escHtmlStrict(String(itemId || item.id || ''))}'`;

  const labelHtml = wasEdited
    ? `👤 ${creatorName} · ✏️ ${updaterName} (${logCount || 2})`
    : `👤 ${creatorName}`;

  return `<button type="button" class="audit-trail-pill" onclick="openEntityAuditModal('${escHtmlStrict(storeName)}', ${safeId}); event.stopPropagation();" title="Ver historial de cambios y firmas de usuario" style="display:inline-flex; align-items:center; gap:4px; margin-top:3px; padding:2px 7px; border-radius:10px; font-size:9.5px; font-weight:700; background:rgba(54, 122, 161, 0.1); color:var(--primary, #367AA1); border:1px solid rgba(54, 122, 161, 0.25); cursor:pointer; font-family:inherit; line-height:1.3;">${labelHtml}</button>`;
}

if (typeof window !== 'undefined') {
  window.TEAM_ROLE_LABELS = TEAM_ROLE_LABELS;
  window.getTeamRoleLabel = getTeamRoleLabel;
  window.getTeamMembers = getTeamMembers;
  window.saveTeamMembers = saveTeamMembers;
  window.getActiveTeamMember = getActiveTeamMember;
  window.setActiveTeamMember = setActiveTeamMember;
  window.addOrUpdateTeamMember = addOrUpdateTeamMember;
  window.removeTeamMember = removeTeamMember;
  window.computeEntityFieldDiffs = computeEntityFieldDiffs;
  window.mergeAuditLogsChronologically = mergeAuditLogsChronologically;
  window.computeTombstoneSemanticKey = computeTombstoneSemanticKey;
  window.getDeletedTombstones = getDeletedTombstones;
  window.saveDeletedTombstones = saveDeletedTombstones;
  window.mergeDeletedTombstonesLists = mergeDeletedTombstonesLists;
  window.recordDeletionTombstone = recordDeletionTombstone;
  window.stampEntityAudit = stampEntityAudit;
  window.renderEntityAuditBadgeHTML = renderEntityAuditBadgeHTML;
}

function deleteWithTombstoneInStore(storeName, id, triggerSync = true, rejectIfNoDb = false) {
  return new Promise((resolve, reject) => {
    if (!db) {
      if (rejectIfNoDb) return reject('No DB');
      recordDeletionTombstone(storeName, id);
      return resolve();
    }
    try {
      const tx = db.transaction([storeName], 'readwrite');
      const store = tx.objectStore(storeName);
      const lookupKey = (typeof id === 'string' && /^\d+$/.test(id.trim())) ? Number(id.trim()) : id;
      const getReq = store.get(lookupKey);
      getReq.onsuccess = () => {
        const existing = getReq.result || { id: lookupKey };
        recordDeletionTombstone(storeName, existing);
        const delReq = store.delete(lookupKey);
        delReq.onsuccess = () => {
          if (triggerSync && typeof triggerAutoCloudSync === 'function') triggerAutoCloudSync();
          resolve();
        };
        delReq.onerror = (e) => reject(e.target ? e.target.error : e);
      };
      getReq.onerror = () => {
        recordDeletionTombstone(storeName, lookupKey);
        const delReq = store.delete(lookupKey);
        delReq.onsuccess = () => {
          if (triggerSync && typeof triggerAutoCloudSync === 'function') triggerAutoCloudSync();
          resolve();
        };
        delReq.onerror = (e) => reject(e.target ? e.target.error : e);
      };
    } catch (e) {
      if (rejectIfNoDb) return reject(e);
      resolve();
    }
  });
}

function saveWithAuditInStore(storeName, item, triggerSync = true) {
  return new Promise((resolve, reject) => {
    if (!db) return resolve(item && item.id ? item.id : 1);
    try {
      const tx = db.transaction([storeName], 'readwrite');
      const store = tx.objectStore(storeName);
      if (item && item.id !== undefined && item.id !== null && String(item.id).trim() !== '') {
        if (typeof item.id === 'string' && /^\d+$/.test(item.id.trim())) {
          item.id = Number(item.id.trim());
        }
        const getReq = store.get(item.id);
        getReq.onsuccess = () => {
          const oldItem = getReq.result || null;
          stampEntityAudit(item, oldItem, storeName);
          const putReq = store.put(item);
          putReq.onsuccess = (e) => {
            if (triggerSync && typeof triggerAutoCloudSync === 'function') triggerAutoCloudSync();
            resolve(e.target.result);
          };
          putReq.onerror = (e) => reject(e);
        };
        getReq.onerror = () => {
          stampEntityAudit(item, null, storeName);
          const putReq = store.put(item);
          putReq.onsuccess = (e) => {
            if (triggerSync && typeof triggerAutoCloudSync === 'function') triggerAutoCloudSync();
            resolve(e.target.result);
          };
          putReq.onerror = (e) => reject(e);
        };
      } else {
        if (item && !item.id) delete item.id;
        stampEntityAudit(item, null, storeName);
        const addReq = store.add(item);
        addReq.onsuccess = (e) => {
          if (item && typeof e.target.result !== 'undefined') item.id = e.target.result;
          if (triggerSync && typeof triggerAutoCloudSync === 'function') triggerAutoCloudSync();
          resolve(e.target.result);
        };
        addReq.onerror = (e) => reject(e);
      }
    } catch (e) {
      resolve(item && item.id ? item.id : 1);
    }
  });
}

function saveRecurrenteToDB(recurrente) {
  return saveWithAuditInStore('recurrentes', recurrente, true);
}

function getAllRecurrentesFromDB() {
  return new Promise((resolve, reject) => {
    if (!db) return resolve([]);
    try {
      const tx = db.transaction(['recurrentes'], 'readonly');
      const store = tx.objectStore('recurrentes');
      const request = store.getAll();
      request.onsuccess = e => resolve(e.target.result || []);
      request.onerror = e => reject(e);
    } catch(e) {
      resolve([]);
    }
  });
}

function deleteRecurrenteFromDB(id) {
  return deleteWithTombstoneInStore('recurrentes', id, true, false);
}

function saveGastoToDB(gasto) {
  return saveWithAuditInStore('gastos', gasto, true);
}

function getAllGastosFromDB() {
  return new Promise((resolve, reject) => {
    if (!db) return resolve([]);
    try {
      const tx = db.transaction(['gastos'], 'readonly');
      const store = tx.objectStore('gastos');
      const request = store.getAll();
      request.onsuccess = e => resolve(e.target.result || []);
      request.onerror = e => reject(e);
    } catch(e) {
      resolve([]);
    }
  });
}

function deleteGastoFromDB(id) {
  return deleteWithTombstoneInStore('gastos', id, true, false);
}

// CRUD Productos
function saveProductoToDB(producto) {
  return saveWithAuditInStore('productos', producto, true);
}

function getAllProductosFromDB() {
  return new Promise((resolve, reject) => {
    if (!db) return resolve([]);
    try {
      const tx = db.transaction(['productos'], 'readonly');
      const store = tx.objectStore('productos');
      const request = store.getAll();
      request.onsuccess = e => resolve(e.target.result || []);
      request.onerror = e => reject(e);
    } catch(e) {
      resolve([]);
    }
  });
}

function getProductoByIdFromDB(id) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['productos'], 'readonly');
    const store = tx.objectStore('productos');
    const request = store.get(id);
    request.onsuccess = e => resolve(e.target.result);
    request.onerror = e => reject(e);
  });
}

function deleteProductoFromDB(id) {
  return deleteWithTombstoneInStore('productos', id, true, false);
}

async function saveToDB(storeOrDoc, maybeDoc) {
  const doc = (typeof storeOrDoc === 'string' && maybeDoc && typeof maybeDoc === 'object') ? maybeDoc : storeOrDoc;
  if (!doc) return;

  if (doc.type === 'factura') {
    const hasExplicitId = doc.id !== undefined && doc.id !== null && String(doc.id).trim() !== '';
    const existing = hasExplicitId ? await getFromDB(doc.id) : null;
    if (existing && !existing.isSifDraft) {
      // Verificación de inalterabilidad para facturas existentes
      const essentialChanged =
        existing.num !== doc.num ||
        existing.fecha !== doc.fecha ||
        (existing.cliente || '') !== (doc.cliente || '') ||
        (existing.dni || '') !== (doc.dni || '') ||
        Number(existing.ivaRate || 0) !== Number(doc.ivaRate || 0) ||
        Number(existing.irpfRate || 0) !== Number(doc.irpfRate || 0) ||
        Math.abs((existing.bruto || 0) - (doc.bruto || 0)) > 0.01 ||
        Math.abs((existing.total || 0) - (doc.total || 0)) > 0.01 ||
        JSON.stringify(existing.partidas) !== JSON.stringify(doc.partidas);

      if (essentialChanged) {
        throw new Error('Las facturas emitidas son inalterables (Art. 29.2.j LGT y RD 1619/2012). Para corregir cualquier dato fiscal o importe, debe emitir una factura rectificativa.');
      }
    } else if (doc.isSifDraft) {
      // Borrador de conflicto Veri*Factu: no sellar hasta consolidación secuencial guiada
      delete doc.hash;
      delete doc.prevHash;
      delete doc.sifHash;
      delete doc.qr;
      delete doc.selloVerifactu;
    } else if (!doc.hash) {
      // Nueva factura (con o sin id preasignado): Encadenamiento criptográfico usando sif.js
      if (typeof getPreviousInvoiceHash === 'function' && typeof generateSifHash === 'function') {
        const prevHash = await getPreviousInvoiceHash(hasExplicitId ? doc.id : null);
        doc.prevHash = prevHash;
        doc.timestamp = doc.timestamp || (typeof getNextMonotonicSifTimestamp === 'function' ? await getNextMonotonicSifTimestamp() : Date.now());
        doc.hash = await generateSifHash(doc, prevHash);
      } else {
        // Fallback básico si no está cargada la librería
        const allDocs = await getAllFromDB();
        const invoices = allDocs.filter(d => d.type === 'factura').sort((a, b) => a.timestamp - b.timestamp);
        const lastInvoice = invoices[invoices.length - 1];
        doc.prevHash = lastInvoice ? lastInvoice.hash : '0000000000000000000000000000000000000000000000000000000000000000';
        doc.timestamp = doc.timestamp || Date.now();
        const prof = typeof getProfile === 'function' ? getProfile() : {};
        const nifEmisor = doc.emisorNif || prof.emisorNif || '';
        const chainString = `${nifEmisor}|${doc.num}|${doc.fecha}|${doc.bruto ? doc.bruto.toFixed(2) : '0.00'}|${doc.ivaAmt ? doc.ivaAmt.toFixed(2) : '0.00'}|${doc.total ? doc.total.toFixed(2) : '0.00'}|${doc.prevHash}|${doc.timestamp}`;
        doc.hash = typeof calculateSHA256 === 'function' ? await calculateSHA256(chainString) : '';
      }
    }
  } else {
    // Albaranes y presupuestos no forman parte del encadenamiento Veri*Factu (RD 1007/2023)
    delete doc.hash;
    delete doc.prevHash;
  }

  if (!db) return Promise.resolve(doc.id || doc.num || 1);
  return saveWithAuditInStore('documentos', doc, true);
}

function sanitizeDocument(doc) {
  if (!doc) return doc;
  
  // 1. Ensure partidas array exists and is valid
  if (!Array.isArray(doc.partidas)) {
    const rate = doc.ivaRate !== undefined ? doc.ivaRate : 21;
    const base = doc.bruto !== undefined ? doc.bruto : (doc.total !== undefined ? doc.total : 0);
    doc.partidas = [
      {
        desc: doc.concepto || 'Servicios profesionales',
        cant: 1,
        precio: base,
        iva: rate
      }
    ];
  } else {
    // Make sure each partida has an iva rate
    doc.partidas.forEach(p => {
      if (p.iva === undefined) {
        p.iva = doc.ivaRate !== undefined ? doc.ivaRate : 21;
      }
    });
  }
  
  // 2. Ensure conds is a string
  if (doc.conds === undefined || doc.conds === null) {
    if (doc.type === 'presupuesto') {
      const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
      let prof = {};
      try {
        const profStr = localStorage.getItem('autogest_profile_' + activeId);
        if (profStr) prof = JSON.parse(profStr);
      } catch (e) {}
      const ant = doc.anticipoRate !== undefined ? doc.anticipoRate : (prof.anticipoRate !== undefined ? prof.anticipoRate : 0);
      doc.conds = getGeneratedCondPres(ant);
    } else if (doc.type === 'albaran') {
      doc.conds = 'Mercancía o servicio entregado a conformidad del cliente. Documento no válido como factura.';
    } else {
      doc.conds = DEF_COND_FACT;
    }
  }
  
  // 3. Ensure other basic string properties exist
  if (doc.cliente === undefined || doc.cliente === null) doc.cliente = '';
  if (doc.concepto === undefined || doc.concepto === null) doc.concepto = '';
  if (doc.num === undefined || doc.num === null) doc.num = '';
  if (doc.fecha === undefined || doc.fecha === null) doc.fecha = '';
  if (doc.dni === undefined || doc.dni === null) doc.dni = '';
  if (doc.direccion === undefined || doc.direccion === null) doc.direccion = '';
  if (doc.contacto === undefined || doc.contacto === null) doc.contacto = '';
  
  if (doc.banco === undefined || doc.banco === null) doc.banco = '';
  if (doc.titular === undefined || doc.titular === null) doc.titular = '';
  if (doc.iban === undefined || doc.iban === null) doc.iban = '';
  if (doc.swift === undefined || doc.swift === null) doc.swift = '';

  // 4. Recalculate totals if they are missing or if bruto/total is not a number
  if (typeof doc.bruto !== 'number' || typeof doc.total !== 'number') {
    let bruto = 0;
    let ivaAmt = 0;
    const addSanitizedLine = (item) => {
      const base = typeof getLineNetSubtotal === 'function'
        ? getLineNetSubtotal(item)
        : ((item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)))
          ? (parseFloat(item.cant) * (parseFloat(item.precio) || 0))
          : (parseFloat(item.precio) || 0));
      const rate = item.iva !== undefined ? item.iva : (doc.ivaRate !== undefined ? doc.ivaRate : 21);

      const roundedBase = Math.round((base + Number.EPSILON) * 100) / 100;
      bruto += roundedBase;
      let groupIvaAmt = roundedBase * rate / 100;
      groupIvaAmt = Math.round((groupIvaAmt + Number.EPSILON) * 100) / 100;
      ivaAmt += groupIvaAmt;
    };
    doc.partidas.forEach(p => {
      if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
        p.subpartidas.forEach(addSanitizedLine);
      } else {
        addSanitizedLine(p);
      }
    });
    
    bruto = Math.round((bruto + Number.EPSILON) * 100) / 100;
    ivaAmt = Math.round((ivaAmt + Number.EPSILON) * 100) / 100;
    
    const irpfRate = doc.irpfRate !== undefined ? doc.irpfRate : 0;
    let irpfAmt = bruto * irpfRate / 100;
    irpfAmt = Math.round((irpfAmt + Number.EPSILON) * 100) / 100;
    
    const total = Math.round((bruto + ivaAmt - irpfAmt + Number.EPSILON) * 100) / 100;
    
    doc.bruto = bruto;
    doc.ivaAmt = ivaAmt;
    doc.irpfAmt = irpfAmt;
    doc.total = total;
  }
  
  return doc;
}

function getAllFromDB() {
  return new Promise((resolve, reject) => {
    if (!db) return resolve([]);
    try {
      const tx = db.transaction(['documentos'], 'readonly');
      const store = tx.objectStore('documentos');
      const request = store.getAll();
      request.onsuccess = e => {
        const docs = e.target.result || [];
        resolve(docs.map(sanitizeDocument));
      };
      request.onerror = e => reject(e);
    } catch(e) {
      resolve([]);
    }
  });
}

function getFromDB(storeOrId, maybeId) {
  let id = (typeof storeOrId === 'string' && maybeId !== undefined) ? maybeId : storeOrId;
  if (typeof id === 'string' && /^\d+$/.test(id.trim())) {
    id = Number(id.trim());
  }
  return new Promise((resolve, reject) => {
    if (!db) return resolve(null);
    try {
      const tx = db.transaction(['documentos'], 'readonly');
      const store = tx.objectStore('documentos');
      const request = store.get(id);
      request.onsuccess = e => resolve(sanitizeDocument(e.target.result));
      request.onerror = e => reject(e);
    } catch(e) {
      resolve(null);
    }
  });
}

async function deleteFromDB(id) {
  const doc = await getFromDB(id);
  if (doc && doc.type === 'factura' && !doc.isSifDraft) {
    throw new Error('Las facturas emitidas no pueden eliminarse según el Real Decreto 1007/2023.');
  }
  return deleteWithTombstoneInStore('documentos', id, true, false);
}

// CRUD Activos
function getAllActivosFromDB() {
  return new Promise((resolve, reject) => {
    if (!db) return resolve([]);
    try {
      const tx = db.transaction('activos', 'readonly');
      const store = tx.objectStore('activos');
      const request = store.getAll();
      request.onsuccess = e => resolve(e.target.result || []);
      request.onerror = e => reject(e);
    } catch(e) {
      resolve([]);
    }
  });
}

function saveActivoToDB(activo) {
  if (!db) return Promise.reject('No DB');
  return saveWithAuditInStore('activos', activo, true);
}

function deleteActivoFromDB(id) {
  return deleteWithTombstoneInStore('activos', id, true, true);
}


// ==========================================================================
// AUTOGEST BACKUP SYSTEM: AUTOMATIC, SILENT AND LOCAL-FIRST
// ==========================================================================

let backupsDb = null;
let autoBackupInterval = null;

function initBackupsDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('AUTOGEST_BackupsDB', 2);
    request.onblocked = () => reject('Backups DB Blocked');
    request.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('snapshots')) {
        db.createObjectStore('snapshots', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('handles')) {
        db.createObjectStore('handles', { keyPath: 'key' });
      }
    };
    request.onsuccess = e => {
      backupsDb = e.target.result;
      resolve(backupsDb);
    };
    request.onerror = e => reject(e);
  });
}

function saveSnapshot(snapshot) {
  return new Promise((resolve, reject) => {
    if (!backupsDb) return reject('Backups DB not initialized');
    const tx = backupsDb.transaction(['snapshots'], 'readwrite');
    const store = tx.objectStore('snapshots');
    const request = store.put(snapshot);
    request.onsuccess = () => resolve();
    request.onerror = e => reject(e);
  });
}

function getAllSnapshots() {
  return new Promise((resolve, reject) => {
    if (!backupsDb) return reject('Backups DB not initialized');
    const tx = backupsDb.transaction(['snapshots'], 'readonly');
    const store = tx.objectStore('snapshots');
    const request = store.getAll();
    request.onsuccess = e => resolve(e.target.result);
    request.onerror = e => reject(e);
  });
}

function deleteSnapshot(id) {
  return new Promise((resolve, reject) => {
    if (!backupsDb) return reject('Backups DB not initialized');
    const tx = backupsDb.transaction(['snapshots'], 'readwrite');
    const store = tx.objectStore('snapshots');
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = e => reject(e);
  });
}

// --- FILE SYSTEM ACCESS API & DESTINO FÍSICO DE BACKUPS ---

function saveDirectoryHandleToDB(handle) {
  return new Promise((resolve, reject) => {
    if (!backupsDb) return reject('Backups DB not initialized');
    if (!backupsDb.objectStoreNames.contains('handles')) return resolve();
    const tx = backupsDb.transaction(['handles'], 'readwrite');
    const store = tx.objectStore('handles');
    const req = store.put({ key: 'backup_dir', handle: handle, name: handle.name, updatedAt: Date.now() });
    req.onsuccess = () => resolve();
    req.onerror = e => reject(e);
  });
}

function getDirectoryHandleFromDB() {
  return new Promise((resolve, reject) => {
    if (!backupsDb) return reject('Backups DB not initialized');
    if (!backupsDb.objectStoreNames.contains('handles')) return resolve(null);
    const tx = backupsDb.transaction(['handles'], 'readonly');
    const store = tx.objectStore('handles');
    const req = store.get('backup_dir');
    req.onsuccess = e => resolve(e.target.result ? e.target.result.handle : null);
    req.onerror = () => resolve(null);
  });
}

function removeDirectoryHandleFromDB() {
  return new Promise((resolve, reject) => {
    if (!backupsDb) return reject('Backups DB not initialized');
    if (!backupsDb.objectStoreNames.contains('handles')) return resolve();
    const tx = backupsDb.transaction(['handles'], 'readwrite');
    const store = tx.objectStore('handles');
    const req = store.delete('backup_dir');
    req.onsuccess = () => resolve();
    req.onerror = e => reject(e);
  });
}

async function checkDirPermissionGranted(handle) {
  if (!handle || typeof handle.queryPermission !== 'function') return false;
  try {
    const status = await handle.queryPermission({ mode: 'readwrite' });
    return status === 'granted';
  } catch (e) {
    return false;
  }
}

async function writeBackupToDirectoryHandle(dirHandle, filename, contentStr) {
  try {
    const isGranted = await checkDirPermissionGranted(dirHandle);
    if (!isGranted) {
      console.warn('[AUTOGEST Backup] Permiso de escritura en carpeta física no concedido o expirado.');
      return false;
    }
    const fileHandle = await dirHandle.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(contentStr);
    await writable.close();
    console.log(`[AUTOGEST Backup] Copia física guardada en disco: ${filename}`);
    return true;
  } catch (err) {
    console.error('[AUTOGEST Backup] Error al escribir archivo en carpeta física:', err);
    return false;
  }
}

async function pruneDirectoryBackups(dirHandle) {
  try {
    const isGranted = await checkDirPermissionGranted(dirHandle);
    if (!isGranted) return;
    
    const retentionSetting = parseInt(localStorage.getItem('autogest_backup_retention')) || 48;
    const cutoff = Date.now() - retentionSetting * 60 * 60 * 1000;
    
    const sizeLimitSetting = localStorage.getItem('autogest_backup_size_limit') || '50';
    const maxSizeBytes = sizeLimitSetting === 'unlimited' ? Infinity : (parseInt(sizeLimitSetting) * 1024 * 1024);
    
    const entries = [];
    if (typeof dirHandle.entries === 'function') {
      for await (const [name, entry] of dirHandle.entries()) {
        if (entry.kind === 'file' && name.startsWith('AUTOGEST-') && name.endsWith('.autogest')) {
          try {
            const file = await entry.getFile();
            entries.push({ name: name, lastModified: file.lastModified, size: file.size });
          } catch(e) {}
        }
      }
    }
    
    entries.sort((a, b) => a.lastModified - b.lastModified);
    let totalSize = entries.reduce((acc, f) => acc + f.size, 0);
    
    for (const f of entries) {
      const isExpired = f.lastModified < cutoff;
      const isOverSize = totalSize > maxSizeBytes;
      
      if (isExpired || isOverSize) {
        try {
          await dirHandle.removeEntry(f.name);
          totalSize -= f.size;
          console.log(`[AUTOGEST Backup] Purgada copia física antigua en disco: ${f.name}`);
        } catch(e) {
          console.warn(`[AUTOGEST Backup] Error eliminando ${f.name}:`, e);
        }
      }
    }
  } catch (err) {
    console.warn('[AUTOGEST Backup] Error durante purga de carpeta física:', err);
  }
}

function markDatabaseMutation() {
  window.lastDataMutationTimestamp = Date.now();
  window.isDatabaseDirty = true;
  try {
    localStorage.setItem('autogest_last_mutation_time', String(window.lastDataMutationTimestamp));
    localStorage.setItem('autogest_db_dirty', 'true');
  } catch(e) {}
  if (typeof updateBackupHealthSemaphore === 'function') {
    updateBackupHealthSemaphore();
  }
}
window.markDatabaseMutation = markDatabaseMutation;

function escapeBackupHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function detectBackupAdapter(env) {
  const ctx = env || (typeof window !== 'undefined' ? window : {});
  if (ctx && typeof ctx.__AUTOGEST_RPC_TOKEN__ === 'string' && ctx.__AUTOGEST_RPC_TOKEN__.trim().length > 0) {
    return 'electron';
  }
  const hasTauriGlobal = Boolean(
    ctx && (
      (ctx.__TAURI__ && typeof ctx.__TAURI__ === 'object') ||
      (ctx.__TAURI_INTERNALS__ && typeof ctx.__TAURI_INTERNALS__.invoke === 'function')
    )
  );
  if (hasTauriGlobal) {
    return 'tauri';
  }
  if (ctx && typeof ctx.showDirectoryPicker === 'function') {
    return 'chromium';
  }
  return 'fallback';
}
window.detectBackupAdapter = detectBackupAdapter;

function validateBackupFilename(rawName) {
  if (typeof rawName !== 'string' || rawName.length === 0 || rawName.length > 180) {
    return { valid: false, error: 'Nombre de archivo inválido' };
  }
  if (rawName.trim() !== rawName || rawName.includes('\0') || rawName.includes('/') || rawName.includes('\\') || rawName.includes('..') || rawName.includes(':')) {
    return { valid: false, error: 'Nombre de archivo no permitido (Path Traversal detectado)' };
  }
  if (rawName === '.' || rawName === '..') {
    return { valid: false, error: 'Se requiere nombre de archivo simple sin rutas' };
  }
  const lower = rawName.toLowerCase();
  let extLen = 0;
  if (lower.endsWith('.autogest')) extLen = 9;
  else if (lower.endsWith('.json')) extLen = 5;
  else return { valid: false, error: 'Extensión no permitida (solo .autogest o .json)' };

  const stem = rawName.slice(0, rawName.length - extLen);
  if (!stem || !/^[a-zA-Z0-9._-]+$/.test(stem)) {
    return { valid: false, error: 'Caracteres no permitidos en nombre de archivo' };
  }
  return { valid: true, filename: rawName };
}
window.validateBackupFilename = validateBackupFilename;

function buildPhysicalBackupFilename(companyName, timestamp, adapter) {
  const companyClean = (companyName || 'Empresa')
    .replace(/[^a-z0-9]+/gi, '-')
    .toUpperCase()
    .replace(/^-|-$/g, '') || 'EMPRESA';
  const d = new Date(timestamp);
  const pad2 = n => String(n).padStart(2, '0');
  if (adapter === 'electron' || adapter === 'tauri') {
    const stamp = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}_${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}_${String(d.getMilliseconds()).padStart(3, '0')}`;
    return `autogest_auto_${stamp}_${companyClean}.autogest`;
  }
  const dateStr = `${pad2(d.getDate())}-${pad2(d.getMonth() + 1)}-${d.getFullYear()}-${pad2(d.getHours())}${pad2(d.getMinutes())}`;
  return `AUTOGEST-${companyClean}-${dateStr}-BACKUP.autogest`;
}
window.buildPhysicalBackupFilename = buildPhysicalBackupFilename;

function getTauriInvokeFn() {
  if (typeof window === 'undefined') return null;
  if (window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === 'function') {
    return window.__TAURI__.core.invoke.bind(window.__TAURI__.core);
  }
  if (window.__TAURI__ && typeof window.__TAURI__.invoke === 'function') {
    return window.__TAURI__.invoke.bind(window.__TAURI__);
  }
  if (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === 'function') {
    return window.__TAURI_INTERNALS__.invoke.bind(window.__TAURI_INTERNALS__);
  }
  return null;
}

async function electronBackupRpc(endpoint, bodyObj = null, method = 'POST') {
  const token = (typeof window !== 'undefined' && window.__AUTOGEST_RPC_TOKEN__) || '';
  if (!token) {
    throw new Error('Token RPC de Electron no disponible');
  }
  const baseUrl = (typeof window !== 'undefined' && window.__AUTOGEST_RPC_BASE_URL__) || '';
  const opts = {
    method,
    headers: {
      'X-Autogest-Token': token
    }
  };
  if (bodyObj !== null && method !== 'GET') {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(bodyObj);
  }
  const res = await fetch(`${baseUrl}${endpoint}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Error RPC de escritorio (${res.status})`);
  }
  return data;
}

async function invokeTauriBackup(command, args = {}) {
  const invoke = getTauriInvokeFn();
  if (!invoke) {
    throw new Error('API invoke de Tauri v2 no disponible');
  }
  return invoke(command, args);
}

async function getNativeBackupDirStatus(adapter) {
  if (adapter === 'electron') {
    return electronBackupRpc('/api/backup-dir/status', null, 'GET');
  }
  if (adapter === 'tauri') {
    return invokeTauriBackup('backup_dir_status');
  }
  return { ok: false, linked: false };
}

async function selectNativeBackupDir(adapter) {
  if (adapter === 'electron') {
    return electronBackupRpc('/api/backup-dir/select', {}, 'POST');
  }
  if (adapter === 'tauri') {
    return invokeTauriBackup('backup_dir_select');
  }
  return { ok: false, canceled: false };
}

async function writeNativeBackupFile(adapter, filename, content) {
  const check = validateBackupFilename(filename);
  if (!check.valid) {
    throw new Error(check.error);
  }
  if (adapter === 'electron') {
    return electronBackupRpc('/api/backup-dir/write', { filename: check.filename, content }, 'POST');
  }
  if (adapter === 'tauri') {
    return invokeTauriBackup('backup_dir_write', { filename: check.filename, content });
  }
  return { ok: false };
}

async function unlinkNativeBackupDir(adapter) {
  if (adapter === 'electron') {
    return electronBackupRpc('/api/backup-dir/unlink', {}, 'POST');
  }
  if (adapter === 'tauri') {
    return invokeTauriBackup('backup_dir_unlink');
  }
  return { ok: false };
}

async function selectBackupLocalDirectory() {
  const adapter = detectBackupAdapter();

  if (adapter === 'fallback') {
    alert('Tu navegador actual no admite la selección de carpetas del sistema (File System Access API).\n\nPara guardar copias automáticas directamente en tu disco duro (carpeta local, pendrive o disco sincronizado), utiliza la app de escritorio o Google Chrome, Microsoft Edge, Brave u Opera en tu ordenador.');
    return;
  }

  if (adapter === 'electron' || adapter === 'tauri') {
    try {
      const res = await selectNativeBackupDir(adapter);
      if (!res || res.canceled || !res.ok) {
        if (res && res.error) {
          alert('No se pudo vincular la carpeta: ' + res.error);
        }
        return;
      }

      const dirName = res.dirName || 'Carpeta';
      localStorage.setItem('autogest_backup_dir_name', dirName);
      localStorage.setItem('autogest_backup_dir_mode', adapter);

      await runAutomaticBackup({ force: true });
      await updateBackupDestinationUI();
      alert(`¡Carpeta física configurada con éxito!\n\nCarpeta: "${dirName}"${res.dirPath ? `\nRuta: ${res.dirPath}` : ''}\n\nA partir de ahora, cada copia de seguridad automática se guardará directamente como archivo físico (.autogest) en esta carpeta (conservando las 15 copias más recientes).`);
    } catch (err) {
      console.error('Error al seleccionar carpeta nativa de backups:', err);
      alert('Error al vincular la carpeta nativa seleccionada: ' + err.message);
    }
    return;
  }

  try {
    const dirHandle = await window.showDirectoryPicker({
      id: 'autogest_backups_dir',
      mode: 'readwrite',
      startIn: 'documents'
    });
    
    if (!dirHandle) return;
    
    if (typeof dirHandle.requestPermission === 'function') {
      const perm = await dirHandle.requestPermission({ mode: 'readwrite' });
      if (perm !== 'granted') {
        alert('No se concedieron permisos de escritura en la carpeta seleccionada.');
        return;
      }
    }
    
    if (!backupsDb) await initBackupsDB();
    await saveDirectoryHandleToDB(dirHandle);
    localStorage.setItem('autogest_backup_dir_name', dirHandle.name);
    localStorage.setItem('autogest_backup_dir_mode', 'chromium');
    
    await runAutomaticBackup({ force: true });
    await updateBackupDestinationUI();
    alert(`¡Carpeta física configurada con éxito!\n\nCarpeta: "${dirHandle.name}"\n\nA partir de ahora, cada copia de seguridad automática se guardará directamente como archivo físico (.autogest) en esta carpeta.`);
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error('Error al seleccionar carpeta de backups:', err);
      alert('Error al acceder a la carpeta seleccionada: ' + err.message);
    }
  }
}
window.selectBackupLocalDirectory = selectBackupLocalDirectory;

async function unlinkBackupLocalDirectory() {
  if (!confirm('¿Deseas desvincular la carpeta física de copias de seguridad?\n\nLas copias automáticas volverán a guardarse únicamente en la memoria interna del navegador.')) return;
  try {
    const adapter = detectBackupAdapter();
    if (adapter === 'electron' || adapter === 'tauri') {
      await unlinkNativeBackupDir(adapter);
    }
    if (!backupsDb) await initBackupsDB();
    await removeDirectoryHandleFromDB();
    localStorage.removeItem('autogest_backup_dir_name');
    localStorage.removeItem('autogest_backup_dir_mode');
    await updateBackupDestinationUI();
    alert('Carpeta física desvinculada. Las copias volverán a almacenarse en el almacenamiento interno.');
  } catch(e) {
    console.error('Error al desvincular carpeta:', e);
  }
}
window.unlinkBackupLocalDirectory = unlinkBackupLocalDirectory;

async function updateBackupDestinationUI() {
  const nameEl = document.getElementById('backup-dest-name');
  const btnSelect = document.getElementById('btn-select-backup-dir');
  const btnUnlink = document.getElementById('btn-unlink-backup-dir');
  const noticeEl = document.getElementById('backup-dest-notice');
  if (!nameEl) return;

  const adapter = detectBackupAdapter();

  if (adapter === 'fallback') {
    nameEl.innerHTML = `<span style="color:var(--text-dim); font-size:11px;">💾 Memoria interna del navegador (Sandbox IndexedDB)</span>`;
    if (btnSelect) btnSelect.style.display = 'none';
    if (btnUnlink) btnUnlink.style.display = 'none';
    if (noticeEl) {
      noticeEl.innerHTML = `⚠️ <strong style="color:var(--text-main);">Almacenamiento interno del navegador:</strong> Tu navegador actual no admite la selección de carpetas en disco. Las copias automáticas se guardan en la memoria del navegador. Para máxima seguridad, exporta backups periódicos o usa Google Chrome/Edge en ordenador.`;
      noticeEl.style.display = 'block';
    }
    return;
  }

  if (adapter === 'electron' || adapter === 'tauri') {
    try {
      const status = await getNativeBackupDirStatus(adapter);
      if (status && status.linked) {
        const dirName = status.dirName || localStorage.getItem('autogest_backup_dir_name') || 'Carpeta';
        const safeDirName = escapeBackupHtml(dirName);
        const safeDirPath = status.dirPath ? escapeBackupHtml(status.dirPath) : safeDirName;
        localStorage.setItem('autogest_backup_dir_name', dirName);
        localStorage.setItem('autogest_backup_dir_mode', adapter);

        if (status.exists !== false) {
          nameEl.innerHTML = `<span style="color:var(--success, #00E676); font-weight:700; font-size:11.5px;" title="${safeDirPath}">📁 Carpeta física en disco: "${safeDirName}"</span> <span style="font-size:10.5px; font-weight:700; color:var(--success, #00E676);">✅ Control pleno activo (Escritorio Nativo)</span>`;
          if (noticeEl) {
            noticeEl.innerHTML = `✅ <strong style="color:var(--text-main);">Protección nativa permanente en disco:</strong> Las copias automáticas se guardan directamente en <strong>"${safeDirName}"</strong>${status.dirPath ? ` (<code>${safeDirPath}</code>)` : ''} con retención automática de las 15 más recientes, sin pedir permisos tras reiniciar.`;
            noticeEl.style.display = 'block';
            noticeEl.style.background = 'rgba(0, 230, 118, 0.08)';
            noticeEl.style.borderColor = 'rgba(0, 230, 118, 0.2)';
          }
        } else {
          nameEl.innerHTML = `<span style="color:var(--warning, #eab308); font-weight:700; font-size:11.5px;" title="${safeDirPath}">📁 Carpeta "${safeDirName}"</span> <span style="font-size:10px; color:var(--danger, #FF4A4A);">(Carpeta no encontrada en disco)</span>`;
          if (noticeEl) {
            noticeEl.innerHTML = `⚠️ <strong style="color:var(--text-main);">Ruta no accesible:</strong> La carpeta vinculada no se encuentra disponible actualmente en disco. <span style="text-decoration:underline; cursor:pointer; font-weight:700; color:var(--primary);" onclick="selectBackupLocalDirectory()">Haz clic aquí para elegir otra carpeta.</span>`;
            noticeEl.style.display = 'block';
            noticeEl.style.background = 'rgba(234, 179, 8, 0.08)';
            noticeEl.style.borderColor = 'rgba(234, 179, 8, 0.2)';
          }
        }
        if (btnSelect) {
          btnSelect.innerHTML = `<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-folder"/></svg> Cambiar Carpeta...`;
          btnSelect.style.display = 'inline-flex';
        }
        if (btnUnlink) btnUnlink.style.display = 'inline-flex';
      } else {
        localStorage.removeItem('autogest_backup_dir_name');
        localStorage.removeItem('autogest_backup_dir_mode');
        nameEl.innerHTML = `<span style="color:var(--text-dim); font-size:11px;">💾 Memoria interna (Sin carpeta física en disco)</span>`;
        if (btnSelect) {
          btnSelect.innerHTML = `<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-folder"/></svg> Elegir Carpeta...`;
          btnSelect.style.display = 'inline-flex';
        }
        if (btnUnlink) btnUnlink.style.display = 'none';
        if (noticeEl) {
          noticeEl.innerHTML = `⚠️ <strong style="color:var(--text-main);">Atención de seguridad:</strong> Actualmente las copias automáticas solo se guardan en la base interna de la app. <strong>Selecciona una carpeta física de tu ordenador</strong> (como Documentos, OneDrive o un USB) para tener control pleno en disco.`;
          noticeEl.style.display = 'block';
          noticeEl.style.background = 'rgba(234, 179, 8, 0.08)';
          noticeEl.style.borderColor = 'rgba(234, 179, 8, 0.2)';
        }
      }
    } catch (err) {
      console.warn('Error consultando carpeta física nativa:', err);
      nameEl.innerHTML = `<span style="color:var(--warning, #eab308); font-size:11px;">⚠️ No se pudo verificar el estado de la carpeta nativa</span>`;
      if (btnSelect) {
        btnSelect.innerHTML = `<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-folder"/></svg> Elegir Carpeta...`;
        btnSelect.style.display = 'inline-flex';
      }
      if (btnUnlink) btnUnlink.style.display = 'none';
      if (noticeEl) {
        noticeEl.innerHTML = `⚠️ <strong style="color:var(--text-main);">Error de enlace nativo:</strong> ${escapeBackupHtml(err.message || 'No se pudo consultar el destino físico')}.`;
        noticeEl.style.display = 'block';
        noticeEl.style.background = 'rgba(234, 179, 8, 0.08)';
        noticeEl.style.borderColor = 'rgba(234, 179, 8, 0.2)';
      }
    }
    return;
  }

  try {
    if (!backupsDb) await initBackupsDB();
    const dirHandle = await getDirectoryHandleFromDB();
    if (dirHandle) {
      const hasPerm = await checkDirPermissionGranted(dirHandle);
      const dirName = dirHandle.name || localStorage.getItem('autogest_backup_dir_name') || 'Carpeta';
      const safeDirName = escapeBackupHtml(dirName);
      if (hasPerm) {
        nameEl.innerHTML = `<span style="color:var(--success, #00E676); font-weight:700; font-size:11.5px;">📁 Carpeta física en disco: "${safeDirName}"</span> <span style="font-size:10px; color:var(--text-dim);">(Control pleno activo)</span>`;
        if (noticeEl) {
          noticeEl.innerHTML = `✅ <strong style="color:var(--text-main);">Tus datos están protegidos en tu disco:</strong> Las copias automáticas se están guardando como archivos físicos en "${safeDirName}". Están a salvo de limpiezas de historial del navegador.`;
          noticeEl.style.display = 'block';
          noticeEl.style.background = 'rgba(0, 230, 118, 0.08)';
          noticeEl.style.borderColor = 'rgba(0, 230, 118, 0.2)';
        }
      } else {
        nameEl.innerHTML = `<span style="color:var(--warning, #eab308); font-weight:700; font-size:11.5px;">📁 Carpeta "${safeDirName}"</span> <span style="font-size:10px; color:var(--danger, #FF4A4A);">(Permiso de escritura en espera)</span>`;
        if (noticeEl) {
          noticeEl.innerHTML = `⚠️ <strong style="color:var(--text-main);">Permiso requerido:</strong> El navegador necesita que reactives el permiso para escribir en la carpeta física. <span style="text-decoration:underline; cursor:pointer; font-weight:700; color:var(--primary);" onclick="selectBackupLocalDirectory()">Haz clic aquí para conceder permiso.</span>`;
          noticeEl.style.display = 'block';
          noticeEl.style.background = 'rgba(234, 179, 8, 0.08)';
          noticeEl.style.borderColor = 'rgba(234, 179, 8, 0.2)';
        }
      }
      if (btnSelect) {
        btnSelect.innerHTML = `<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-folder"/></svg> Cambiar Carpeta...`;
        btnSelect.style.display = 'inline-flex';
      }
      if (btnUnlink) btnUnlink.style.display = 'inline-flex';
    } else {
      nameEl.innerHTML = `<span style="color:var(--text-dim); font-size:11px;">💾 Memoria interna del navegador (Sin carpeta física en disco)</span>`;
      if (btnSelect) {
        btnSelect.innerHTML = `<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-folder"/></svg> Elegir Carpeta...`;
        btnSelect.style.display = 'inline-flex';
      }
      if (btnUnlink) btnUnlink.style.display = 'none';
      if (noticeEl) {
        noticeEl.innerHTML = `⚠️ <strong style="color:var(--text-main);">Atención de seguridad:</strong> Actualmente las copias automáticas solo se guardan en el navegador. Si borras el historial o la caché, se perderán. <strong>Selecciona una carpeta física de tu ordenador</strong> para tener control pleno y asegurar tus copias en disco.`;
        noticeEl.style.display = 'block';
        noticeEl.style.background = 'rgba(234, 179, 8, 0.08)';
        noticeEl.style.borderColor = 'rgba(234, 179, 8, 0.2)';
      }
    }
  } catch(e) {
    console.warn('Error al verificar UI de destino de backup:', e);
  }
}
window.updateBackupDestinationUI = updateBackupDestinationUI;

async function runAutomaticBackup(options = {}) {
  try {
    if (!backupsDb) await initBackupsDB();
    
    const force = options && options.force === true;
    const lastMutation = parseInt(localStorage.getItem('autogest_last_mutation_time')) || 0;
    const lastBackup = parseInt(localStorage.getItem('autogest_last_auto_backup_time')) || 0;
    
    // Si no es forzado y no ha habido mutaciones desde el último backup, omitir para evitar escrituras redundantes
    if (!force && lastBackup > 0 && lastMutation <= lastBackup) {
      return;
    }
    
    const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
    const prof = typeof getProfile === 'function' ? getProfile() : {};
    const docs = await getAllFromDB();
    const gastos = await getAllGastosFromDB();
    const recurrentes = await getAllRecurrentesFromDB();
    let productos = [];
    try { productos = await getAllProductosFromDB(); } catch(e) {}
    let activos = [];
    try { activos = await getAllActivosFromDB(); } catch(e) {}
    let clientes = [];
    try { clientes = await getAllClientesFromDB(); } catch(e) {}
    let proveedores = [];
    try { proveedores = await getAllProveedoresFromDB(); } catch(e) {}
    let contratos = [];
    try { contratos = await getAllContratosFromDB(); } catch(e) {}
    const fiscalState = typeof collectProfileFiscalStorage === 'function' ? collectProfileFiscalStorage(activeId) : null;
    
    const timestamp = Date.now();
    const snapshotId = `backup_${activeId}_${timestamp}`;
    
    const backupData = {
      version: '2.0',
      profileId: activeId,
      timestamp: new Date(timestamp).toISOString(),
      docs: docs,
      gastos: gastos,
      recurrentes: recurrentes,
      productos: productos,
      activos: activos,
      clientes: clientes,
      proveedores: proveedores,
      contratos: contratos,
      profile: prof,
      fiscalState: fiscalState
    };
    
    let jsonStr = JSON.stringify(backupData);
    const pin = (typeof getAppActivePin === 'function') ? getAppActivePin() : (sessionStorage.getItem('autogest_session_pin') || localStorage.getItem('autogest_pin'));
    if (pin) {
      try {
        jsonStr = await encryptData(jsonStr, pin);
      } catch(e) {
        console.error('Error encrypting auto backup:', e);
      }
    }
    const sizeInBytes = jsonStr.length;
    
    // Obtener posible carpeta física asignada por el usuario
    const adapter = detectBackupAdapter();
    let dirHandle = null;
    let storedInFolder = false;
    let storedFolderName = null;

    if (adapter === 'electron' || adapter === 'tauri') {
      try {
        const status = await getNativeBackupDirStatus(adapter);
        if (status && status.linked && status.exists !== false) {
          const physicalFilename = buildPhysicalBackupFilename(prof.emisorName, timestamp, adapter);
          const writeRes = await writeNativeBackupFile(adapter, physicalFilename, jsonStr);
          storedInFolder = Boolean(writeRes && writeRes.ok);
          if (storedInFolder) {
            storedFolderName = writeRes.dirName || status.dirName || localStorage.getItem('autogest_backup_dir_name') || null;
          }
        }
      } catch (e) {
        console.warn('[AUTOGEST Backup] Error escribiendo backup en carpeta nativa:', e);
      }
    } else if (adapter === 'chromium') {
      try {
        dirHandle = await getDirectoryHandleFromDB();
      } catch(e) {}

      if (dirHandle) {
        const physicalFilename = buildPhysicalBackupFilename(prof.emisorName, timestamp, 'chromium');
        storedInFolder = await writeBackupToDirectoryHandle(dirHandle, physicalFilename, jsonStr);
        if (storedInFolder) {
          await pruneDirectoryBackups(dirHandle);
          storedFolderName = dirHandle.name || null;
        }
      }
    }
    
    const snapshot = {
      id: snapshotId,
      timestamp: timestamp,
      profileId: activeId,
      companyName: prof.emisorName || 'Empresa sin nombre',
      sizeBytes: sizeInBytes,
      dataStr: jsonStr,
      storageDestination: storedInFolder ? 'physical_folder' : 'internal_sandbox',
      folderName: storedInFolder ? storedFolderName : null
    };
    
    // Guardar copia en IndexedDB
    await saveSnapshot(snapshot);
    localStorage.setItem('autogest_last_auto_backup_time', String(timestamp));
    if (storedInFolder) {
      localStorage.setItem('autogest_last_backup_time', String(timestamp));
      window.isDatabaseDirty = false;
      localStorage.setItem('autogest_db_dirty', 'false');
    }
    if (typeof updateBackupHealthSemaphore === 'function') {
      updateBackupHealthSemaphore();
    }

    // 1. Limpieza por Tiempo de Retención Dinámico
    const retentionSetting = parseInt(localStorage.getItem('autogest_backup_retention')) || 48;
    const cutoff = Date.now() - retentionSetting * 60 * 60 * 1000;
    
    let allSnaps = await getAllSnapshots();
    for (const snap of allSnaps) {
      if (snap.timestamp < cutoff) {
        await deleteSnapshot(snap.id);
      }
    }
    
    // 2. Limpieza por Límite de Almacenamiento Dinámico (FIFO)
    const sizeLimitSetting = localStorage.getItem('autogest_backup_size_limit') || '50';
    if (sizeLimitSetting !== 'unlimited') {
      const maxSizeBytes = parseInt(sizeLimitSetting) * 1024 * 1024;
      
      allSnaps = await getAllSnapshots();
      allSnaps.sort((a, b) => a.timestamp - b.timestamp);
      
      let totalSize = allSnaps.reduce((acc, s) => acc + (s.sizeBytes || (s.data ? JSON.stringify(s.data).length : 0)), 0);
      
      for (const snap of allSnaps) {
        if (totalSize > maxSizeBytes) {
          await deleteSnapshot(snap.id);
          const snapSize = snap.sizeBytes || (snap.data ? JSON.stringify(snap.data).length : 0);
          totalSize -= snapSize;
        } else {
          break;
        }
      }
    }
    
    // Volver a renderizar la lista en configuración si está abierta
    const configView = document.getElementById('view-configuracion');
    if (configView && configView.classList.contains('active')) {
      await renderBackupsList();
    }
  } catch (err) {
    console.error('[AUTOGEST Backup] Error al ejecutar copia de seguridad silenciosa', err);
  }
}

function startAutoBackupTimer() {
  if (autoBackupInterval) clearInterval(autoBackupInterval);
  const isEnabled = localStorage.getItem('autogest_auto_backup_enabled') === 'true';
  if (!isEnabled) return;
  
  const freqSetting = localStorage.getItem('autogest_backup_frequency') || '5';
  if (freqSetting === 'startup') {
    return;
  }
  
  const intervalMs = parseInt(freqSetting) * 60 * 1000;
  autoBackupInterval = setInterval(() => {
    runAutomaticBackup();
  }, intervalMs);
}

function stopAutoBackupTimer() {
  if (autoBackupInterval) {
    clearInterval(autoBackupInterval);
    autoBackupInterval = null;
  }
}

function updateBackupAdvancedSettings() {
  const freq = document.getElementById('cfg-backup-freq').value;
  const retention = document.getElementById('cfg-backup-retention').value;
  const sizeLimit = document.getElementById('cfg-backup-size-limit').value;
  
  localStorage.setItem('autogest_backup_frequency', freq);
  localStorage.setItem('autogest_backup_retention', retention);
  localStorage.setItem('autogest_backup_size_limit', sizeLimit);

  // Reiniciar el interval de copia en caliente si está habilitado
  const isEnabled = localStorage.getItem('autogest_auto_backup_enabled') === 'true';
  if (isEnabled) {
    startAutoBackupTimer();
  }
}

function acceptBackupPermission(approved) {
  localStorage.setItem('autogest_auto_backup_enabled', approved ? 'true' : 'false');
  const bModal = document.getElementById('modal-backup-permission');
  if (bModal) {
    bModal.style.display = 'none';
    bModal.classList.remove('active');
  }
  
  if (approved) {
    runAutomaticBackup({ force: true });
    startAutoBackupTimer();
    const freq = localStorage.getItem('autogest_backup_frequency') || '5';
    alert(`¡Copias de seguridad automáticas activadas con éxito! AUTOGEST protegerá tus datos locales cada ${freq === 'startup' ? 'arranque' : (freq + ' minutos')} en segundo plano.`);
  }
}

function toggleAutoBackupCard() {
  const card = document.getElementById('card-auto-backup');
  const input = document.getElementById('cfg-auto-backup');
  if (!card || !input) return;
  
  const nextVal = !input.checked;
  input.checked = nextVal;
  
  if (nextVal) {
    card.classList.add('active');
  } else {
    card.classList.remove('active');
  }
  
  localStorage.setItem('autogest_auto_backup_enabled', nextVal ? 'true' : 'false');
  
  if (nextVal) {
    runAutomaticBackup({ force: true });
    startAutoBackupTimer();
  } else {
    stopAutoBackupTimer();
  }
}

async function renderBackupsList() {
  const container = document.getElementById('backup-list-container');
  if (!container) return;
  
  try {
    if (!backupsDb) await initBackupsDB();
    await updateBackupDestinationUI();
    
    const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
    const allSnaps = await getAllSnapshots();
    
    // Filtrar snapshots del perfil activo y ordenar descendentemente (más recientes primero)
    const activeSnaps = allSnaps
      .filter(s => s.profileId === activeId)
      .sort((a, b) => b.timestamp - a.timestamp);
      
    if (activeSnaps.length === 0) {
      container.innerHTML = `<span style="font-size:11px; color:var(--text-dim); text-align:center; padding:10px 0; display:block;">No hay copias de seguridad automáticas disponibles todavía.</span>`;
      return;
    }
    
    container.innerHTML = '';
    
    // Crear un elemento por cada copia
    activeSnaps.forEach(snap => {
      const d = new Date(snap.timestamp);
      const dateStr = d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const timeStr = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      const isPhysical = snap.storageDestination === 'physical_folder';
      const badgeDestination = isPhysical 
        ? `<span style="display:inline-block; font-size:9.5px; font-weight:700; color:#00E676; background:rgba(0,230,118,0.12); padding:1px 5px; border-radius:4px; margin-left:4px;" title="Copia física guardada en disco (${snap.folderName || 'Carpeta'})">📁 En disco</span>`
        : `<span style="display:inline-block; font-size:9.5px; font-weight:700; color:var(--text-dim); background:rgba(255,255,255,0.05); padding:1px 5px; border-radius:4px; margin-left:4px;" title="Almacenada en memoria interna del navegador">💾 Interna</span>`;
      
      const div = document.createElement('div');
      div.style.display = 'flex';
      div.style.alignItems = 'center';
      div.style.justifyContent = 'space-between';
      div.style.background = 'rgba(255,255,255,0.02)';
      div.style.border = '1px solid var(--border-color)';
      div.style.borderRadius = '10px';
      div.style.padding = '8px 12px';
      
      div.innerHTML = `
        <div style="text-align: left;">
          <div style="display:flex; align-items:center; gap:4px;">
            <span style="font-size:11.5px; font-weight:700; color:var(--text-main);">Copia de Seguridad</span>
            ${badgeDestination}
          </div>
          <span style="font-size:10px; color:var(--text-dim); display:block;">${dateStr} - ${timeStr} (${snap.companyName})</span>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" onclick="restoreBackupSnapshot('${snap.id}')" style="background:rgba(76, 175, 80, 0.15); color:#4CAF50; border:none; border-radius:4px; font-size:10px; font-weight:700; padding:6px 8px; cursor:pointer; display:inline-flex; align-items:center; gap:3px;" title="Restaurar base de datos a este punto"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-refresh"/></svg> Rest.</button>
          <button type="button" onclick="downloadBackupSnapshot('${snap.id}')" style="background:rgba(54, 122, 161, 0.15); color:var(--primary); border:none; border-radius:4px; font-size:10px; font-weight:700; padding:6px 8px; cursor:pointer; display:inline-flex; align-items:center; gap:3px;" title="Descargar copia física .autogest"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-download"/></svg> Desc.</button>
          <button type="button" onclick="deleteBackupSnapshot('${snap.id}')" style="background:rgba(244, 67, 54, 0.15); color:#F44336; border:none; border-radius:4px; font-size:10px; font-weight:700; padding:6px 8px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;" title="Eliminar copia"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-trash"/></svg></button>
        </div>
      `;
      container.appendChild(div);
    });
  } catch (err) {
    container.innerHTML = `<span style="font-size:11px; color:var(--danger); text-align:center; padding:10px 0; display:block;">Error al cargar las copias de seguridad.</span>`;
  }
}

async function restoreBackupSnapshot(snapshotId) {
  if (!confirm(' ¿ADVERTENCIA CRÍTICA? \n\nEstás a punto de restaurar tu base de datos a un punto anterior. Las facturas y gastos que hayas creado DESPUÉS de esta copia de seguridad se perderán de manera permanente.\n\n¿Estás seguro de que deseas proceder con la restauración?')) {
    return;
  }
  
  try {
    if (!backupsDb) await initBackupsDB();
    
    // Obtener snapshot
    const tx = backupsDb.transaction(['snapshots'], 'readonly');
    const store = tx.objectStore('snapshots');
    const getReq = store.get(snapshotId);
    
    getReq.onsuccess = async e => {
      const snap = e.target.result;
      if (!snap || !snap.data) {
        alert('Error: La copia de seguridad está vacía o corrupta.');
        return;
      }
      
      const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
      
      // Verificar que el snapshot pertenece al perfil activo
      if (snap.profileId && snap.profileId !== activeId) {
        if (!confirm(` Esta copia de seguridad pertenece a otra empresa (${snap.companyName || 'desconocida'}).\n\n¿Estás seguro de que quieres restaurarla en la empresa actual?`)) {
          return;
        }
      }
      
      let content = snap.dataStr;
      if (content && !content.trim().startsWith('{')) {
        const pin = typeof agPrompt === 'function'
          ? await agPrompt('Esta copia de seguridad automática está encriptada. Introduce el PIN para desencriptarla:', '', { title: 'PIN de copia de seguridad', inputType: 'password' })
          : prompt('Esta copia de seguridad automática está encriptada. Introduce el PIN para desencriptarla:');
        if(!pin) return;
        try {
          content = await decryptData(content.trim(), pin);
        } catch(err) {
          return alert('PIN incorrecto o archivo dañado.');
        }
      }
      
      try {
        const profilesStr = localStorage.getItem('autogest_profiles');
        if (profilesStr) {
          const profiles = JSON.parse(profilesStr);
          const profile = profiles.find(p => p.id === activeId);
          let dbName = activeId === 'legacy' ? 'AutogestDB' : ('AutogestDB_' + activeId);
          // Migrate profile dbName logic if needed
          if (profile && profile.dbName && profile.dbName.startsWith('KontaDB')) {
            profile.dbName = dbName;
            localStorage.setItem('autogest_profiles', JSON.stringify(profiles));
          }
        }
      } catch (e) {
        console.error('Error migrando dbName en perfiles', e);
      }
      
      const data = content ? JSON.parse(content) : snap.data;
      
      // Borrar IndexedDB de trabajo actual para evitar solapamiento
      const dbName = activeId === 'legacy' ? 'AutogestDB' : ('AutogestDB_' + activeId);
      db.close();
      
      const deleteReq = indexedDB.deleteDatabase(dbName);
      deleteReq.onsuccess = async () => {
        // Reabrir e importar
        await initDB();
        
        if (data.docs && Array.isArray(data.docs)) {
          for (const doc of data.docs) await saveToDB(doc);
        }
        if (data.gastos && Array.isArray(data.gastos)) {
          for (const g of data.gastos) await saveGastoToDB(g);
        }
        if (data.recurrentes && Array.isArray(data.recurrentes)) {
          for (const r of data.recurrentes) await saveRecurrenteToDB(r);
        }
        if (data.productos && Array.isArray(data.productos)) {
          for (const p of data.productos) await saveProductoToDB(p);
        }
        if (data.activos && Array.isArray(data.activos)) {
          for (const a of data.activos) await saveActivoToDB(a);
        }
        
        // Auto-scan legacy backups to extract clients and providers
        if (!data.clientes) data.clientes = [];
        const clientMap = new Map(data.clientes.map(c => [(c.nombre||'').trim().toLowerCase(), true]));
        if (data.docs && Array.isArray(data.docs)) {
          for (const doc of data.docs) {
            if (doc.cliente) {
              const nameLower = doc.cliente.trim().toLowerCase();
              if (!clientMap.has(nameLower)) {
                data.clientes.push({ nombre: doc.cliente.trim(), nif: doc.dni || '', direccion: doc.direccion || '', contacto: doc.contacto || '', telefono: '', email: '', notas: 'Migrado de facturas antiguas' });
                clientMap.set(nameLower, true);
              }
            }
          }
        }
        
        if (!data.proveedores) data.proveedores = [];
        const provMap = new Map(data.proveedores.map(p => [(p.nombre||'').trim().toLowerCase(), true]));
        const scanProv = (doc) => {
          if (doc.proveedor) {
            const nameLower = doc.proveedor.trim().toLowerCase();
            if (!provMap.has(nameLower)) {
              data.proveedores.push({ nombre: doc.proveedor.trim(), nif: '', direccion: '', contacto: '', telefono: '', email: '', notas: 'Migrado de historial antiguo' });
              provMap.set(nameLower, true);
            }
          }
        };
        if (data.gastos) data.gastos.forEach(scanProv);
        if (data.recurrentes) data.recurrentes.forEach(scanProv);
        
        if (data.clientes && Array.isArray(data.clientes)) {
          for (const c of data.clientes) await saveClienteToDB(c);
        }
        if (data.proveedores && Array.isArray(data.proveedores)) {
          for (const p of data.proveedores) await saveProveedorToDB(p);
        }
        if (data.contratos && Array.isArray(data.contratos)) {
          for (const con of data.contratos) await saveContratoToDB(con);
        }
        if (data.profile) {
          localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(data.profile));
          
          // Sincronizar metadatos
          const profiles = getProfilesList();
          let meta = profiles.find(p => p.id === activeId);
          if (!meta) {
            meta = { id: activeId, dbName: dbName };
            profiles.push(meta);
          }
          meta.name = data.profile.emisorName || data.profile.emisorTitular || 'Empresa Restaurada';
          meta.nif = data.profile.emisorNif || '';
          meta.logo = data.profile.companyLogo || '';
          meta.themePreset = data.profile.themePreset || 'copper';
          localStorage.setItem('autogest_profiles', JSON.stringify(profiles));
        }

        if (typeof purgeProfileFiscalStorage === 'function') {
          if (data.fiscalState && typeof restoreProfileFiscalStorage === 'function') {
            restoreProfileFiscalStorage(data.fiscalState, activeId, data.profileId);
          } else {
            purgeProfileFiscalStorage(activeId);
          }
        }
        
        alert('¡Copia de seguridad restaurada correctamente! La aplicación se reiniciará ahora.');
        window.location.reload();
      };
      
      deleteReq.onerror = () => {
        alert('Error al purgar la base de datos de trabajo para restaurar.');
      };
    };
    
    getReq.onerror = () => {
      alert('Error al recuperar el snapshot desde IndexedDB.');
    };
  } catch (err) {
    alert('Error general durante la restauración: ' + err);
  }
}

async function deleteBackupSnapshot(snapshotId) {
  if (!confirm('¿Deseas eliminar permanentemente esta copia de seguridad?')) return;
  try {
    await deleteSnapshot(snapshotId);
    await renderBackupsList();
  } catch (err) {
    alert('Error al eliminar la copia: ' + err);
  }
}

async function downloadBackupSnapshot(snapshotId) {
  try {
    if (!backupsDb) await initBackupsDB();
    const tx = backupsDb.transaction(['snapshots'], 'readonly');
    const store = tx.objectStore('snapshots');
    const req = store.get(snapshotId);
    
    req.onsuccess = e => {
      const snap = e.target.result;
      if (!snap) return alert('Copia no encontrada o vacía.');
      
      const data = snap.dataStr || snap.data;
      if (!data) return alert('Copia no encontrada o vacía.');
      
      const content = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
      const blob = new Blob([content], {type: "application/json;charset=utf-8"});
      const companyName = (snap.companyName || 'Empresa').replace(/[^a-z0-9]+/gi, '-').toUpperCase().replace(/^-|-$/g, '');
      const date = new Date(snap.timestamp);
      const dateStr = String(date.getDate()).padStart(2, '0') + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + date.getFullYear() + '-' + String(date.getHours()).padStart(2, '0') + String(date.getMinutes()).padStart(2, '0');
      const filename = `AUTOGEST-${companyName}-${dateStr}-BACKUP.autogest`;
      
      downloadBlob(blob, filename);
    };
  } catch (err) {
    alert('Error al descargar la copia: ' + err);
  }
}

// --- CLIENTES CRUD LOGIC ---

function saveClienteToDB(cliente) {
  if (!db) return Promise.resolve(cliente.id || 1);
  return saveWithAuditInStore('clientes', cliente, false);
}

function getAllClientesFromDB() {
  return new Promise((resolve, reject) => {
    if (!db) return resolve([]);
    try {
      const tx = db.transaction(['clientes'], 'readonly');
      const store = tx.objectStore('clientes');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = e => reject(e.target.error);
    } catch(e) {
      resolve([]);
    }
  });
}

function deleteClienteFromDB(id) {
  return deleteWithTombstoneInStore('clientes', id, false, false);
}

function getClienteByIdFromDB(id) {
  return new Promise((resolve, reject) => {
    if (!db) return resolve(null);
    try {
      const tx = db.transaction(['clientes'], 'readonly');
      const store = tx.objectStore('clientes');
      const key = (typeof id === 'number') ? id : (parseInt(id, 10) || id);
      const req = store.get(key);
      req.onsuccess = () => {
        if (req.result) resolve(req.result);
        else {
          const req2 = store.get(id);
          req2.onsuccess = () => resolve(req2.result || null);
          req2.onerror = () => resolve(null);
        }
      };
      req.onerror = () => {
        getAllClientesFromDB().then(list => {
          const found = list.find(c => String(c.id) === String(id) || (c.nombre || '').toLowerCase() === String(id).toLowerCase());
          resolve(found || null);
        }).catch(() => resolve(null));
      };
    } catch(e) {
      resolve(null);
    }
  });
}

// --- PROVEEDORES CRUD LOGIC ---

function saveProveedorToDB(proveedor) {
  if (!db) return Promise.resolve();
  return saveWithAuditInStore('proveedores', proveedor, false);
}

function getAllProveedoresFromDB() {
  return new Promise((resolve, reject) => {
    if (!db) return resolve([]);
    try {
      const tx = db.transaction(['proveedores'], 'readonly');
      const store = tx.objectStore('proveedores');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = e => reject(e.target.error);
    } catch(e) {
      resolve([]);
    }
  });
}

function deleteProveedorFromDB(id) {
  return deleteWithTombstoneInStore('proveedores', id, false, false);
}

function getProveedorByIdFromDB(id) {
  return new Promise((resolve, reject) => {
    if (!db) return resolve(null);
    try {
      const tx = db.transaction(['proveedores'], 'readonly');
      const store = tx.objectStore('proveedores');
      const key = (typeof id === 'number') ? id : (parseInt(id, 10) || id);
      const req = store.get(key);
      req.onsuccess = () => {
        if (req.result) resolve(req.result);
        else {
          const req2 = store.get(id);
          req2.onsuccess = () => resolve(req2.result || null);
          req2.onerror = () => resolve(null);
        }
      };
      req.onerror = () => {
        getAllProveedoresFromDB().then(list => {
          const found = list.find(p => String(p.id) === String(id) || (p.nombre || '').toLowerCase() === String(id).toLowerCase());
          resolve(found || null);
        }).catch(() => resolve(null));
      };
    } catch(e) {
      resolve(null);
    }
  });
}

// --- CONTRATOS CRUD LOGIC ---

function saveContratoToDB(contrato) {
  if (!db) return Promise.resolve();
  if (!contrato.updatedAt) contrato.updatedAt = Date.now();
  if (!contrato.createdAt) contrato.createdAt = Date.now();
  return saveWithAuditInStore('contratos', contrato, true);
}

function getAllContratosFromDB() {
  return new Promise((resolve, reject) => {
    if (!db || !db.objectStoreNames || !db.objectStoreNames.contains('contratos')) {
      resolve([]);
      return;
    }
    try {
      const tx = db.transaction(['contratos'], 'readonly');
      const store = tx.objectStore('contratos');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = e => reject(e.target.error);
    } catch(e) {
      resolve([]);
    }
  });
}

function deleteContratoFromDB(id) {
  return deleteWithTombstoneInStore('contratos', id, true, false);
}

function getContratoByIdFromDB(id) {
  return new Promise((resolve, reject) => {
    try {
      if (!db.objectStoreNames.contains('contratos')) {
        resolve(null);
        return;
      }
      const tx = db.transaction(['contratos'], 'readonly');
      const store = tx.objectStore('contratos');
      const key = (typeof id === 'number') ? id : (parseInt(id, 10) || id);
      const req = store.get(key);
      req.onsuccess = () => {
        if (req.result) resolve(req.result);
        else {
          const req2 = store.get(id);
          req2.onsuccess = () => resolve(req2.result || null);
          req2.onerror = () => resolve(null);
        }
      };
      req.onerror = () => {
        getAllContratosFromDB().then(list => {
          const found = list.find(c => String(c.id) === String(id) || (c.ref || '').toLowerCase() === String(id).toLowerCase());
          resolve(found || null);
        }).catch(() => resolve(null));
      };
    } catch(e) {
      resolve(null);
    }
  });
}

function clearAllStores() {
  return new Promise((resolve, reject) => {
    const storesToClear = ["documentos","gastos","recurrentes","productos","clientes","proveedores","activos","contratos"].filter(s => db.objectStoreNames.contains(s));
    const tx = db.transaction(storesToClear, 'readwrite');
    storesToClear.forEach(s => tx.objectStore(s).clear());
    tx.oncomplete = () => resolve();
    tx.onerror = e => reject(e);
  });
}

function getRecordByStoreAndId(storeName, id) {
  return new Promise((resolve) => {
    if (!db || !db.objectStoreNames.contains(storeName)) return resolve(null);
    try {
      const tx = db.transaction([storeName], 'readonly');
      const store = tx.objectStore(storeName);
      const numId = (typeof id === 'number') ? id : (parseInt(id, 10) || id);
      const req = store.get(numId);
      req.onsuccess = () => {
        if (req.result) return resolve(req.result);
        const req2 = store.get(id);
        req2.onsuccess = () => resolve(req2.result || null);
        req2.onerror = () => resolve(null);
      };
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

function formatAuditTimestamp(ts) {
  if (!ts) return '—';
  const d = new Date(Number(ts) || ts);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

async function openEntityAuditModal(storeName, id) {
  const item = await getRecordByStoreAndId(storeName, id);
  if (!item) return;

  let modal = document.getElementById('modal-entity-audit');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-entity-audit';
    modal.className = 'disclaimer-modal-overlay';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    document.body.appendChild(modal);
  }

  const created = item.createdBy || null;
  const updated = item.updatedBy || created || null;
  const logList = Array.isArray(item.auditLog) ? [...item.auditLog].reverse() : [];

  const titleLabel = storeName === 'gastos'
    ? (item.concepto || item.proveedor || 'Gasto #' + id)
    : storeName === 'documentos'
      ? `${(item.type || 'Documento').toUpperCase()} ${item.num || ('#' + id)}`
      : (item.nombre || item.titulo || ('Registro #' + id));

  const logHtml = logList.length === 0
    ? `<div style="padding:14px; text-align:center; color:var(--text-dim); font-size:12px; font-style:italic;">Registro anterior a la activación del historial detallado de cambios.</div>`
    : logList.map(entry => {
        const isCreate = entry.action === 'create';
        const actionBadge = isCreate
          ? `<span style="background:rgba(46,125,50,0.14); color:#2E7D32; padding:2px 7px; border-radius:8px; font-size:10px; font-weight:800;">ALTA</span>`
          : `<span style="background:rgba(54,122,161,0.14); color:var(--primary,#367AA1); padding:2px 7px; border-radius:8px; font-size:10px; font-weight:800;">EDICIÓN</span>`;
        const changesHtml = Array.isArray(entry.changes) && entry.changes.length > 0
          ? `<div style="margin-top:6px; display:flex; flex-direction:column; gap:4px;">` +
              entry.changes.map(c => `
                <div style="font-size:11px; background:var(--bg-input); padding:4px 8px; border-radius:6px; border-left:3px solid var(--primary,#367AA1);">
                  <strong>${escHtmlStrict(c.label || c.field)}:</strong>
                  <span style="text-decoration:line-through; color:var(--text-dim); margin:0 4px;">${escHtmlStrict(c.from)}</span>
                  <span>→</span>
                  <strong style="color:var(--text-main); margin-left:4px;">${escHtmlStrict(c.to)}</strong>
                </div>
              `).join('') +
            `</div>`
          : `<div style="margin-top:4px; font-size:11.5px; color:var(--text-dim);">${escHtmlStrict(entry.summary || '')}</div>`;

        return `
          <div class="audit-log-entry-card" style="padding:10px 12px; border:1px solid var(--border-color); border-radius:10px; background:var(--bg-card); margin-bottom:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <div style="display:flex; align-items:center; gap:6px;">
                ${actionBadge}
                <strong style="font-size:12px; color:var(--text-main);">👤 ${escHtmlStrict(entry.userName || 'Usuario')}</strong>
                <span style="font-size:10.5px; color:var(--text-dim);">${escHtmlStrict(entry.userRoleLabel || getTeamRoleLabel(entry.userRole))}</span>
              </div>
              <span style="font-size:10.5px; color:var(--text-dim); font-weight:600;">🕒 ${escHtmlStrict(formatAuditTimestamp(entry.at))}</span>
            </div>
            ${changesHtml}
          </div>
        `;
      }).join('');

  modal.innerHTML = `
    <div class="disclaimer-modal-content" style="max-width:520px; width:92%; max-height:86vh; overflow-y:auto; text-align:left;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
        <div>
          <div style="font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:1px; color:var(--primary);">Trazabilidad Multiusuario · Audit Trail</div>
          <h3 style="margin:2px 0 0 0; font-size:15.5px; color:var(--text-main);">${escHtmlStrict(titleLabel)}</h3>
        </div>
        <button type="button" id="btn-close-entity-audit" onclick="closeEntityAuditModal()" style="background:var(--bg-input); border:1px solid var(--border-color); color:var(--text-main); width:30px; height:30px; border-radius:8px; font-weight:800; cursor:pointer;">✕</button>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:8px; margin-bottom:14px;">
        <div style="padding:9px 11px; border-radius:8px; background:var(--bg-input); border:1px solid var(--border-color);">
          <div style="font-size:9.5px; font-weight:800; color:var(--text-dim); text-transform:uppercase;">Registrado por</div>
          <div style="font-size:12.5px; font-weight:800; color:var(--text-main); margin-top:2px;">👤 ${escHtmlStrict(created && created.name ? created.name : 'Titular')}</div>
          <div style="font-size:10.5px; color:var(--text-dim);">${escHtmlStrict(created && created.roleLabel ? created.roleLabel : getTeamRoleLabel(created && created.role))} · ${escHtmlStrict(formatAuditTimestamp(created && created.at ? created.at : item.createdAt))}</div>
        </div>
        <div style="padding:9px 11px; border-radius:8px; background:var(--bg-input); border:1px solid var(--border-color);">
          <div style="font-size:9.5px; font-weight:800; color:var(--text-dim); text-transform:uppercase;">Última modificación</div>
          <div style="font-size:12.5px; font-weight:800; color:var(--text-main); margin-top:2px;">✏️ ${escHtmlStrict(updated && updated.name ? updated.name : 'Titular')}</div>
          <div style="font-size:10.5px; color:var(--text-dim);">${escHtmlStrict(updated && updated.roleLabel ? updated.roleLabel : getTeamRoleLabel(updated && updated.role))} · ${escHtmlStrict(formatAuditTimestamp(updated && updated.at ? updated.at : item.updatedAt))}</div>
        </div>
      </div>
      <div style="font-size:11px; font-weight:800; color:var(--text-dim); text-transform:uppercase; margin-bottom:8px;">Historial Cronológico de Actividad (${logList.length})</div>
      <div id="entity-audit-timeline-list" style="max-height:340px; overflow-y:auto; padding-right:2px;">
        ${logHtml}
      </div>
    </div>
  `;
  modal.style.display = 'flex';
  modal.classList.add('active');
}

function closeEntityAuditModal() {
  const modal = document.getElementById('modal-entity-audit');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

function renderTeamMembersConfigUI() {
  if (typeof document === 'undefined') return;
  const members = getTeamMembers();
  const activeMember = getActiveTeamMember();

  const selectEl = document.getElementById('cfg-active-team-member');
  if (selectEl) {
    selectEl.innerHTML = members.map(m =>
      `<option value="${escHtmlStrict(m.id)}" ${m.id === activeMember.id ? 'selected' : ''}>${escHtmlStrict(m.name)} — ${escHtmlStrict(m.roleLabel)}</option>`
    ).join('');
  }

  const listEl = document.getElementById('team-members-list');
  if (listEl) {
    listEl.innerHTML = members.map(m => {
      const isCurrent = m.id === activeMember.id;
      const initials = (m.name || 'U').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'U';
      const canDelete = members.length > 1;
      return `
        <div class="team-member-row" data-member-id="${escHtmlStrict(m.id)}" style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; border-radius:8px; background:${isCurrent ? 'rgba(54,122,161,0.09)' : 'var(--bg-input)'}; border:1px solid ${isCurrent ? 'var(--primary,#367AA1)' : 'var(--border-color)'};">
          <div style="display:flex; align-items:center; gap:9px; min-width:0; overflow:hidden;">
            <div style="width:28px; height:28px; border-radius:50%; background:${escHtmlStrict(m.color || '#367AA1')}; color:#fff; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:800; flex-shrink:0;">${escHtmlStrict(initials)}</div>
            <div style="min-width:0; overflow:hidden;">
              <div style="font-size:12px; font-weight:800; color:var(--text-main); display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <span>${escHtmlStrict(m.name)}</span>
                ${isCurrent ? `<span style="font-size:9px; background:var(--primary,#367AA1); color:#fff; padding:1px 6px; border-radius:8px; font-weight:800;">ACTIVO AQUÍ</span>` : ''}
              </div>
              <div style="font-size:10.5px; color:var(--text-dim); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                ${escHtmlStrict(m.roleLabel)}${m.email ? ` · ${escHtmlStrict(m.email)}` : ''}
              </div>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
            <button type="button" class="h-btn" onclick="openTeamInviteModal('${escHtmlStrict(m.id)}')" title="Generar código de invitación para este miembro" style="font-size:10px; padding:4px 8px; border-radius:6px; font-weight:700; background:rgba(46,125,50,0.12); color:#2E7D32; border:1px solid rgba(46,125,50,0.3); cursor:pointer;">🔗 Invitar</button>
            ${!isCurrent ? `<button type="button" class="h-btn" onclick="handleSelectActiveTeamMember('${escHtmlStrict(m.id)}')" style="font-size:10px; padding:4px 8px; border-radius:6px; font-weight:700; cursor:pointer;">Activar</button>` : ''}
            ${canDelete ? `<button type="button" class="h-btn danger" onclick="handleRemoveTeamMemberFromUI('${escHtmlStrict(m.id)}')" title="Eliminar miembro" style="font-size:10px; padding:4px 7px; border-radius:6px; cursor:pointer;">✕</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const tombstones = getDeletedTombstones().slice(-5).reverse();
    let delBox = document.getElementById('team-deleted-audit-box');
    if (tombstones.length > 0) {
      if (!delBox && listEl.parentElement) {
        delBox = document.createElement('div');
        delBox.id = 'team-deleted-audit-box';
        delBox.style.cssText = 'margin-bottom:12px; padding:8px 10px; border-radius:8px; background:rgba(229,57,53,0.05); border:1px dashed rgba(229,57,53,0.3);';
        listEl.insertAdjacentElement('afterend', delBox);
      }
      if (delBox) {
        delBox.style.display = 'block';
        delBox.innerHTML = `
          <div style="font-size:10px; font-weight:800; color:var(--danger,#E53935); text-transform:uppercase; margin-bottom:5px;">🗑️ Últimas bajas registradas en el equipo (${tombstones.length})</div>
          <div style="display:flex; flex-direction:column; gap:4px;">
            ${tombstones.map(t => `
              <div style="font-size:10.5px; color:var(--text-main); display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                <span><strong>${escHtmlStrict(t.summary || ('Baja #' + t.id))}</strong></span>
                <span style="color:var(--text-dim);">👤 ${escHtmlStrict(t.deletedBy && t.deletedBy.name ? t.deletedBy.name : 'Usuario')} · ${escHtmlStrict(formatAuditTimestamp(t.deletedAt))}</span>
              </div>
            `).join('')}
          </div>
        `;
      }
    } else if (delBox) {
      delBox.style.display = 'none';
    }
  }
}

function handleSelectActiveTeamMember(memberId) {
  setActiveTeamMember(memberId);
  if (typeof renderGastosList === 'function') {
    try { renderGastosList(); } catch (e) {}
  }
}

function handleAddTeamMemberFromUI() {
  const nameEl = document.getElementById('team-member-add-name');
  const emailEl = document.getElementById('team-member-add-email');
  const roleEl = document.getElementById('team-member-add-role');
  const name = nameEl ? nameEl.value.trim() : '';
  const email = emailEl ? emailEl.value.trim() : '';
  const role = roleEl ? roleEl.value : 'socio';
  if (!name) {
    alert('Introduce el nombre o alias del miembro del equipo (ej. Socio 2, Gestoría...).');
    return;
  }
  addOrUpdateTeamMember({ name, email, role });
  if (nameEl) nameEl.value = '';
  if (emailEl) emailEl.value = '';
  if (typeof triggerAutoCloudSync === 'function') triggerAutoCloudSync();
}

function handleRemoveTeamMemberFromUI(memberId) {
  try {
    removeTeamMember(memberId);
    if (typeof triggerAutoCloudSync === 'function') triggerAutoCloudSync();
  } catch (e) {
    alert(e.message);
  }
}

// ==========================================================================
// FASE 3 MULTIUSUARIO: GENERADOR E IMPORTADOR DE INVITACIÓN DE EQUIPO (AGTEAM1)
// ==========================================================================

function extractGoogleDriveFolderIdFromInput(rawStr) {
  const s = (rawStr || '').toString().trim();
  if (!s) return '';
  const urlMatch = s.match(/\/folders\/([a-zA-Z0-9_-]{10,})/);
  if (urlMatch && urlMatch[1]) return urlMatch[1];
  const idParamMatch = s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (idParamMatch && idParamMatch[1]) return idParamMatch[1];
  if (/^[a-zA-Z0-9_-]{10,}$/.test(s) && !s.startsWith('AGTEAM1:')) return s;
  return '';
}

function encodeUtf8Base64(str) {
  return btoa(unescape(encodeURIComponent(str)));
}

function decodeUtf8Base64(b64) {
  return decodeURIComponent(escape(atob(b64.trim())));
}

function generateTeamInviteCode(assignedMemberId = null, customProf = null) {
  const activeId = getActiveProfileId();
  const prof = customProf || getProfileObjectForAudit();
  const members = getTeamMembers(prof);
  const assigned = (assignedMemberId ? members.find(m => m.id === assignedMemberId) : null)
    || members[members.length - 1]
    || members[0];
  const folderId = (typeof getSavedGoogleDriveFolderId === 'function' ? getSavedGoogleDriveFolderId(prof) : '')
    || prof.gdriveFolderId
    || '';

  const payload = {
    v: 1,
    type: 'autogest_team_invite',
    profileId: activeId,
    companyName: (prof.emisorName || prof.name || prof.emisorTitular || 'Empresa Compartida').trim(),
    companyTitular: (prof.emisorTitular || '').trim(),
    companyNif: (prof.emisorNif || '').trim(),
    entityType: prof.entityType || 'sociedad',
    syncProvider: (prof.syncProvider && prof.syncProvider !== 'none') ? prof.syncProvider : 'gdrive',
    gdriveFolderId: folderId,
    webdavUrl: (prof.webdavUrl || '').trim(),
    webdavUser: (prof.webdavUser || '').trim(),
    assignedMemberId: assigned ? assigned.id : 'member_owner',
    assignedMemberName: assigned ? assigned.name : 'Colaborador',
    assignedMemberRole: assigned ? assigned.role : 'socio',
    teamMembers: members.map(m => ({
      id: m.id,
      name: m.name,
      email: m.email || '',
      role: m.role,
      color: m.color || '#367AA1',
      createdAt: m.createdAt || Date.now()
    })),
    issuedAt: Date.now()
  };

  const code = 'AGTEAM1:' + encodeUtf8Base64(JSON.stringify(payload));
  return { code, payload };
}

function parseTeamInviteCode(rawInput) {
  const raw = (rawInput || '').toString().trim();
  if (!raw) throw new Error('Introduce un Código de Invitación de Equipo (AGTEAM1:...) o el enlace de la carpeta compartida.');

  if (raw.startsWith('AGTEAM1:')) {
    const b64 = raw.slice('AGTEAM1:'.length).trim();
    let decoded;
    try {
      decoded = JSON.parse(decodeUtf8Base64(b64));
    } catch (e) {
      throw new Error('El Código de Invitación (AGTEAM1) está incompleto o dañado.');
    }
    if (!decoded || decoded.type !== 'autogest_team_invite' || !decoded.profileId) {
      throw new Error('El paquete de invitación no tiene un formato válido de AUTOGEST.');
    }
    return { mode: 'full_invite', payload: decoded };
  }

  if (raw.startsWith('{')) {
    try {
      const obj = JSON.parse(raw);
      if (obj && obj.type === 'autogest_team_invite' && obj.profileId) {
        return { mode: 'full_invite', payload: obj };
      }
    } catch (e) {}
  }

  const folderId = extractGoogleDriveFolderIdFromInput(raw);
  if (folderId) {
    return { mode: 'folder_only', folderId };
  }

  throw new Error('Formato no reconocido. Pega un código AGTEAM1:... o un enlace de carpeta de Google Drive.');
}

function applyTeamInvitePackage(rawInput) {
  const parsed = parseTeamInviteCode(rawInput);

  if (parsed.mode === 'folder_only') {
    const activeId = getActiveProfileId();
    const prof = getProfileObjectForAudit();
    prof.syncProvider = 'gdrive';
    prof.gdriveFolderId = parsed.folderId;
    prof.cloudAutoSync = true;
    if (typeof saveProfile === 'function') {
      saveProfile(prof, activeId);
    } else {
      const profKey = activeId === 'legacy' ? 'autogest_profile' : ('autogest_profile_' + activeId);
      localStorage.setItem(profKey, JSON.stringify(prof));
    }
    if (typeof saveGoogleDriveFolderId === 'function') {
      saveGoogleDriveFolderId(parsed.folderId);
    }
    localStorage.setItem('autogest_sync_provider', 'gdrive');
    localStorage.setItem('autogest_cloud_auto_sync', 'true');
    return {
      ok: true,
      mode: 'folder_only',
      profileId: activeId,
      gdriveFolderId: parsed.folderId
    };
  }

  const p = parsed.payload;
  const targetPid = String(p.profileId).trim();
  const baseDefaults = (typeof DEFAULT_PROFILE === 'object' && DEFAULT_PROFILE) ? DEFAULT_PROFILE : {};
  let existingProf = {};
  try {
    const existingRaw = localStorage.getItem('autogest_profile_' + targetPid);
    if (existingRaw) existingProf = JSON.parse(existingRaw) || {};
  } catch (e) {}

  const mergedMembers = Array.isArray(p.teamMembers) && p.teamMembers.length > 0
    ? p.teamMembers
    : (Array.isArray(existingProf.teamMembers) ? existingProf.teamMembers : []);

  const profObj = Object.assign({}, baseDefaults, existingProf, {
    emisorName: p.companyName || existingProf.emisorName || 'Empresa Compartida',
    emisorTitular: p.companyTitular || existingProf.emisorTitular || p.companyName || '',
    emisorNif: p.companyNif || existingProf.emisorNif || '',
    entityType: p.entityType || existingProf.entityType || 'sociedad',
    syncProvider: p.syncProvider || 'gdrive',
    gdriveFolderId: p.gdriveFolderId || existingProf.gdriveFolderId || '',
    webdavUrl: p.webdavUrl || existingProf.webdavUrl || '',
    webdavUser: p.webdavUser || existingProf.webdavUser || '',
    cloudAutoSync: true,
    teamMembers: mergedMembers
  });

  // Registrar en lista maestra de perfiles
  let profiles = [];
  try {
    const rawList = localStorage.getItem('autogest_profiles');
    if (rawList) profiles = JSON.parse(rawList) || [];
  } catch (e) {
    profiles = [];
  }
  const metaEntry = {
    id: targetPid,
    name: profObj.emisorName,
    nif: profObj.emisorNif || '',
    entityType: profObj.entityType || 'sociedad',
    logo: profObj.companyLogo || '',
    dbName: targetPid === 'legacy' ? 'AutogestDB' : ('AutogestDB_' + targetPid),
    themePreset: profObj.themePreset || 'copper'
  };
  const idx = profiles.findIndex(x => x && x.id === targetPid);
  if (idx !== -1) profiles[idx] = Object.assign({}, profiles[idx], metaEntry);
  else profiles.push(metaEntry);

  localStorage.setItem('autogest_profiles', JSON.stringify(profiles));
  localStorage.setItem('autogest_active_profile_id', targetPid);
  localStorage.setItem('autogest_profile_' + targetPid, JSON.stringify(profObj));
  if (targetPid === 'legacy') {
    localStorage.setItem('autogest_profile', JSON.stringify(profObj));
    localStorage.setItem('autogest_profile_legacy', JSON.stringify(profObj));
  }
  localStorage.setItem('autogest_sync_provider', profObj.syncProvider);
  localStorage.setItem('autogest_cloud_auto_sync', 'true');

  if (profObj.gdriveFolderId) {
    localStorage.setItem('autogest_gdrive_folder_id_' + targetPid, profObj.gdriveFolderId);
    localStorage.setItem('autogest_gdrive_folder_id', profObj.gdriveFolderId);
  }

  if (p.assignedMemberId) {
    localStorage.setItem('autogest_active_member_' + targetPid, p.assignedMemberId);
  }

  if (typeof updateGoogleDriveFolderUI === 'function') updateGoogleDriveFolderUI();
  if (typeof renderTeamMembersConfigUI === 'function') renderTeamMembersConfigUI();

  return {
    ok: true,
    mode: 'full_invite',
    profileId: targetPid,
    companyName: profObj.emisorName,
    assignedMemberId: p.assignedMemberId,
    assignedMemberName: p.assignedMemberName,
    assignedMemberRole: p.assignedMemberRole,
    gdriveFolderId: profObj.gdriveFolderId
  };
}

function openTeamInviteModal(preselectedMemberId = null) {
  const members = getTeamMembers();
  const targetMember = (preselectedMemberId ? members.find(m => m.id === preselectedMemberId) : null)
    || members[members.length - 1]
    || members[0];
  const { code, payload } = generateTeamInviteCode(targetMember ? targetMember.id : null);

  let modal = document.getElementById('modal-team-invite');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-team-invite';
    modal.className = 'disclaimer-modal-overlay';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    document.body.appendChild(modal);
  }

  const folderUrl = (typeof getGoogleDriveFolderUrl === 'function')
    ? getGoogleDriveFolderUrl(payload.gdriveFolderId)
    : 'https://drive.google.com/drive/my-drive';

  modal.innerHTML = `
    <div class="disclaimer-modal-content" style="max-width:500px; width:92%; max-height:88vh; overflow-y:auto; text-align:left;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
        <div>
          <div style="font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:1px; color:#2E7D32;">Fase 3 Multiusuario · Invitación de Equipo</div>
          <h3 style="margin:2px 0 0 0; font-size:15.5px; color:var(--text-main);">🔗 Invitar Socio o Contable a ${escHtmlStrict(payload.companyName)}</h3>
        </div>
        <button type="button" id="btn-close-team-invite" onclick="closeTeamInviteModal()" style="background:var(--bg-input); border:1px solid var(--border-color); color:var(--text-main); width:30px; height:30px; border-radius:8px; font-weight:800; cursor:pointer;">✕</button>
      </div>

      <div class="field" style="margin-bottom:10px;">
        <label style="font-size:11px; font-weight:700;">1. ¿Para qué miembro del equipo es esta invitación?</label>
        <select id="invite-target-member-select" onchange="refreshTeamInviteModalCode(this.value)" style="width:100%; padding:8px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-input); color:var(--text-main); font-size:12px; font-weight:700;">
          ${members.map(m => `<option value="${escHtmlStrict(m.id)}" ${targetMember && m.id === targetMember.id ? 'selected' : ''}>${escHtmlStrict(m.name)} — ${escHtmlStrict(m.roleLabel)}${m.email ? ` (${escHtmlStrict(m.email)})` : ''}</option>`).join('')}
        </select>
      </div>

      <div style="padding:10px 12px; border-radius:8px; background:rgba(66,133,244,0.08); border:1px solid rgba(66,133,244,0.28); margin-bottom:10px; font-size:11.5px; line-height:1.4;">
        <strong>📂 Paso A: Comparte la carpeta en Google Drive</strong><br>
        <span style="color:var(--text-dim);">Asegúrate de compartir la carpeta visible <strong>«AUTOGEST - ${escHtmlStrict(payload.companyName)}»</strong> en Google Drive con el correo de este colaborador (permiso de Editor).</span>
        <div style="margin-top:7px;">
          <a href="${escHtmlStrict(folderUrl)}" target="_blank" rel="noopener noreferrer" onclick="return openGoogleDriveProfileFolder(event)" style="display:inline-flex; align-items:center; gap:5px; padding:5px 10px; border-radius:6px; background:#4285F4; color:#fff; text-decoration:none; font-size:11px; font-weight:700;">📂 Abrir carpeta en Google Drive para compartir</a>
        </div>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:11px; font-weight:700; display:block; margin-bottom:4px;">📋 Paso B: Envía este Código de Invitación al colaborador</label>
        <textarea id="invite-generated-code-textarea" readonly style="width:100%; height:76px; padding:8px; font-family:monospace; font-size:10.5px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-input); color:var(--text-main); resize:none;">${escHtmlStrict(code)}</textarea>
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" id="btn-copy-team-invite" class="h-btn primary" onclick="copyTeamInviteCodeFromModal()" style="flex:1; padding:9px 12px; border-radius:8px; font-size:12px; font-weight:800; cursor:pointer;">📋 Copiar Código de Invitación</button>
        <button type="button" id="btn-download-team-invite" class="h-btn" onclick="downloadTeamInviteFileFromModal()" style="padding:9px 12px; border-radius:8px; font-size:12px; font-weight:700; cursor:pointer;">💾 Descargar .invite</button>
      </div>
    </div>
  `;

  modal.style.display = 'flex';
  modal.classList.add('active');
}

function refreshTeamInviteModalCode(memberId) {
  const { code } = generateTeamInviteCode(memberId);
  const ta = document.getElementById('invite-generated-code-textarea');
  if (ta) ta.value = code;
}

function closeTeamInviteModal() {
  const modal = document.getElementById('modal-team-invite');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

async function copyTeamInviteCodeFromModal() {
  const ta = document.getElementById('invite-generated-code-textarea');
  const code = ta ? ta.value.trim() : '';
  if (!code) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(code);
    } else if (ta) {
      ta.select();
      document.execCommand('copy');
    }
    const btn = document.getElementById('btn-copy-team-invite');
    if (btn) {
      const prev = btn.innerText;
      btn.innerText = '✅ ¡Código copiado al portapapeles!';
      setTimeout(() => { btn.innerText = prev; }, 2200);
    }
  } catch (e) {
    alert('Código listo para copiar manualmente.');
  }
}

function downloadTeamInviteFileFromModal() {
  const ta = document.getElementById('invite-generated-code-textarea');
  const code = ta ? ta.value.trim() : '';
  if (!code) return;
  const blob = new Blob([code], { type: 'text/plain; charset=utf-8' });
  if (typeof downloadBlob === 'function') {
    downloadBlob(blob, 'invitacion_equipo.autogest-invite');
  }
}

function openJoinTeamModal() {
  let modal = document.getElementById('modal-join-team');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-join-team';
    modal.className = 'disclaimer-modal-overlay';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="disclaimer-modal-content" style="max-width:480px; width:92%; max-height:88vh; overflow-y:auto; text-align:left;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
        <div>
          <div style="font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:1px; color:#2E7D32;">Modo Multiusuario Zero-Server</div>
          <h3 style="margin:2px 0 0 0; font-size:15.5px; color:var(--text-main);">🤝 Unirse a Empresa / Carpeta Compartida</h3>
        </div>
        <button type="button" id="btn-close-join-team" onclick="closeJoinTeamModal()" style="background:var(--bg-input); border:1px solid var(--border-color); color:var(--text-main); width:30px; height:30px; border-radius:8px; font-weight:800; cursor:pointer;">✕</button>
      </div>

      <p style="font-size:11.5px; color:var(--text-dim); line-height:1.45; margin-bottom:10px;">
        Pega aquí el <strong>Código de Invitación (<code>AGTEAM1:...</code>)</strong> que te ha enviado tu socio o cliente, o bien el enlace de la carpeta compartida de Google Drive:
      </p>

      <textarea id="join-team-code-input" placeholder="AGTEAM1:eyJ2IjoxLCJ0eXBlIjoiYXV0b2dlc3RfdGVhbV9pbnZpdGUi... o https://drive.google.com/drive/folders/..." style="width:100%; height:88px; padding:9px; font-family:monospace; font-size:11px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-input); color:var(--text-main); resize:vertical; margin-bottom:12px;"></textarea>

      <div style="display:flex; gap:8px; justify-content:flex-end;">
        <button type="button" class="h-btn" onclick="closeJoinTeamModal()" style="padding:9px 14px; border-radius:8px; font-size:12px; font-weight:700; cursor:pointer;">Cancelar</button>
        <button type="button" id="btn-confirm-join-team" class="h-btn primary" onclick="confirmJoinTeamFromModal()" style="padding:9px 16px; border-radius:8px; font-size:12px; font-weight:800; background:#2E7D32; color:#fff; border:none; cursor:pointer;">🤝 Vincular y Entrar al Perfil</button>
      </div>
    </div>
  `;

  modal.style.display = 'flex';
  modal.classList.add('active');
}

function closeJoinTeamModal() {
  const modal = document.getElementById('modal-join-team');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

async function confirmJoinTeamFromModal() {
  const inputEl = document.getElementById('join-team-code-input');
  const raw = inputEl ? inputEl.value.trim() : '';
  try {
    const res = applyTeamInvitePackage(raw);
    closeJoinTeamModal();

    if (res.mode === 'full_invite' && typeof selectProfile === 'function') {
      await selectProfile(res.profileId);
    } else if (typeof initDB === 'function') {
      await initDB();
    }

    if (typeof executeCollaborativeCloudSync === 'function') {
      const canSyncGdrive = typeof hasValidGoogleDriveToken === 'function'
        ? hasValidGoogleDriveToken()
        : !!(window.gdriveToken || localStorage.getItem('autogest_gdrive_token'));
      if (canSyncGdrive) {
        try {
          await executeCollaborativeCloudSync({ silent: true });
        } catch (e) {}
      }
    }

    if (typeof renderTeamMembersConfigUI === 'function') renderTeamMembersConfigUI();
    if (typeof updateGoogleDriveFolderUI === 'function') updateGoogleDriveFolderUI();
    if (typeof updateDashboard === 'function') {
      try { await updateDashboard(); } catch (e) {}
    }
  } catch (err) {
    alert('❌ ' + (err.message || err));
  }
}

if (typeof window !== 'undefined') {
  window.openEntityAuditModal = openEntityAuditModal;
  window.closeEntityAuditModal = closeEntityAuditModal;
  window.renderTeamMembersConfigUI = renderTeamMembersConfigUI;
  window.handleSelectActiveTeamMember = handleSelectActiveTeamMember;
  window.handleAddTeamMemberFromUI = handleAddTeamMemberFromUI;
  window.handleRemoveTeamMemberFromUI = handleRemoveTeamMemberFromUI;
  window.extractGoogleDriveFolderIdFromInput = extractGoogleDriveFolderIdFromInput;
  window.generateTeamInviteCode = generateTeamInviteCode;
  window.parseTeamInviteCode = parseTeamInviteCode;
  window.applyTeamInvitePackage = applyTeamInvitePackage;
  window.openTeamInviteModal = openTeamInviteModal;
  window.refreshTeamInviteModalCode = refreshTeamInviteModalCode;
  window.closeTeamInviteModal = closeTeamInviteModal;
  window.copyTeamInviteCodeFromModal = copyTeamInviteCodeFromModal;
  window.downloadTeamInviteFileFromModal = downloadTeamInviteFileFromModal;
  window.openJoinTeamModal = openJoinTeamModal;
  window.closeJoinTeamModal = closeJoinTeamModal;
  window.confirmJoinTeamFromModal = confirmJoinTeamFromModal;
}

