#!/usr/bin/env node
/**
 * AUTOGEST V2 — Agente Backup Organizer: Auditor Forense (100% SOLO-LECTURA)
 *
 * NORMA SUPREMA: Este script NUNCA borra, modifica ni mueve ningun archivo de backup.
 * Zero-Knowledge: NUNCA imprime PII, NIFs, nombres de clientes, importes ni PINs.
 *
 * Uso:
 *   node ".agents/skills/agente-backup-organizer/scripts/backup_audit.js"
 *   node ".agents/skills/agente-backup-organizer/scripts/backup_audit.js" --write-catalog
 *   node ".agents/skills/agente-backup-organizer/scripts/backup_audit.js" --json
 *   node ".agents/skills/agente-backup-organizer/scripts/backup_audit.js" --extra-dir "C:\otra\carpeta"
 */

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..', '..', '..');
let AdmZip = null;
try {
  AdmZip = require(path.join(WORKSPACE_ROOT, 'node_modules', 'adm-zip'));
} catch (_) {
  try {
    AdmZip = require('adm-zip');
  } catch (__) {
    AdmZip = null;
  }
}

const KNOWN_BACKUP_EXTENSIONS = new Set(['.zip', '.autogest', '.json']);
const EXPECTED_COLLECTIONS = [
  'docs',
  'gastos',
  'recurrentes',
  'productos',
  'activos',
  'clientes',
  'proveedores',
  'contratos'
];

function parseCliArgs(argv) {
  const opts = {
    json: false,
    writeCatalog: false,
    extraDirs: []
  };
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') opts.json = true;
    else if (arg === '--write-catalog') opts.writeCatalog = true;
    else if (arg === '--extra-dir' && argv[i + 1]) {
      opts.extraDirs.push(path.resolve(argv[++i]));
    }
  }
  return opts;
}

function getDefaultSources(extraDirs) {
  const userProfile = process.env.USERPROFILE || os.homedir();
  const appData = process.env.APPDATA || '';
  const localAppData = process.env.LOCALAPPDATA || '';
  const sources = [
    { label: 'DESKTOP_MANUAL', dir: path.join(userProfile, 'Desktop', 'AUTOGEST backups') },
    { label: 'WORKSPACE_V2_BACKUPS', dir: path.join(WORKSPACE_ROOT, 'BACKUPS') },
    { label: 'APPS_BACKUPS_HIST', dir: path.resolve(WORKSPACE_ROOT, '..', 'BACKUPS apps') }
  ];

  // Detectar carpeta fisica configurada por Electron o Tauri (solo lectura)
  const nativeConfigCandidates = [
    path.join(appData, 'autogest-v2', 'backup-dir.json'),
    path.join(appData, 'AUTOGEST', 'backup-dir.json'),
    path.join(appData, 'com.autogest.app', 'backup-dir.json'),
    path.join(localAppData, 'com.autogest.app', 'backup-dir.json')
  ];
  for (const cfgPath of nativeConfigCandidates) {
    try {
      if (cfgPath && fs.existsSync(cfgPath)) {
        const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
        if (parsed && typeof parsed.dirPath === 'string' && parsed.dirPath.trim()) {
          sources.push({ label: 'NATIVE_APP_DIR', dir: path.resolve(parsed.dirPath) });
        }
      }
    } catch (_) {}
  }

  for (const extra of extraDirs) {
    sources.push({ label: 'EXTRA_DIR', dir: extra });
  }

  // Deduplicar por ruta normalizada (case-insensitive en Windows)
  const seen = new Set();
  return sources.filter((s) => {
    const norm = path.resolve(s.dir).toLowerCase();
    if (seen.has(norm)) return false;
    seen.add(norm);
    return true;
  });
}

function walkFiles(dirPath, acc = []) {
  if (!fs.existsSync(dirPath)) return acc;
  let entries;
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch (_) {
    return acc;
  }
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (entry.isFile()) {
      acc.push(full);
    }
  }
  return acc;
}

function computeSha256(filePath) {
  const hash = crypto.createHash('sha256');
  const buf = fs.readFileSync(filePath);
  hash.update(buf);
  return { sha256: hash.digest('hex'), buffer: buf };
}

function parseMetadataFromFilename(filename) {
  const upper = filename.toUpperCase();
  const isTest = upper.includes('TEST_BACKUP') || upper.includes('_TEST_') || upper.startsWith('TEST_') || upper.includes('ORGANICO');

  // Patron oficial: AUTOGEST-<PERFIL>-DD-MM-YYYY-HHMM-(BACKUP|datos).<ext>
  const m = filename.match(/^AUTOGEST-(.+?)-(\d{2})-(\d{2})-(\d{4})-(\d{4})-(?:BACKUP|datos)\.(zip|autogest|json)$/i);
  if (m) {
    const [, rawProfile, dd, mm, yyyy, hhmm] = m;
    const hh = hhmm.slice(0, 2);
    const min = hhmm.slice(2, 4);
    const iso = `${yyyy}-${mm}-${dd}T${hh}:${min}:00`;
    return {
      env: isTest ? 'TEST' : 'PROD',
      profile: rawProfile.toUpperCase(),
      filenameDateIso: iso,
      filenameDateValid: !Number.isNaN(Date.parse(iso))
    };
  }

  // Patron ISO opcional: YYYY-MM-DD_HHmm__AUTOGEST-<PERFIL>...
  const isoMatch = filename.match(/^(\d{4}-\d{2}-\d{2})[_T](\d{2})(\d{2})__AUTOGEST-(.+?)-/i);
  if (isoMatch) {
    const [, ymd, hh, min, rawProfile] = isoMatch;
    const iso = `${ymd}T${hh}:${min}:00`;
    return {
      env: isTest ? 'TEST' : 'PROD',
      profile: rawProfile.toUpperCase(),
      filenameDateIso: iso,
      filenameDateValid: !Number.isNaN(Date.parse(iso))
    };
  }

  // Patron auto: autogest_auto_<timestamp>.autogest
  const autoMatch = filename.match(/^autogest_auto_(\d+)\.autogest$/i);
  if (autoMatch) {
    const ts = Number(autoMatch[1]);
    const iso = Number.isFinite(ts) ? new Date(ts).toISOString() : null;
    return {
      env: isTest ? 'TEST' : 'PROD',
      profile: 'AUTO_SNAPSHOT',
      filenameDateIso: iso,
      filenameDateValid: Boolean(iso)
    };
  }

  return {
    env: isTest ? 'TEST' : (KNOWN_BACKUP_EXTENSIONS.has(path.extname(filename).toLowerCase()) ? 'PROD_OR_LEGACY' : 'OTHER'),
    profile: isTest ? 'TEST_FIXTURE' : 'NO_DETECTADO',
    filenameDateIso: null,
    filenameDateValid: false
  };
}

function summarizePlainJsonZeroKnowledge(rawText) {
  let obj;
  try {
    obj = JSON.parse(rawText);
  } catch (err) {
    return { valid: false, error: `JSON invalido: ${err.message}` };
  }
  if (!obj || typeof obj !== 'object') {
    return { valid: false, error: 'Raiz JSON no es un objeto' };
  }
  const counts = {};
  let totalRecords = 0;
  for (const col of EXPECTED_COLLECTIONS) {
    if (Array.isArray(obj[col])) {
      counts[col] = obj[col].length;
      totalRecords += obj[col].length;
    }
  }
  const hasEncryptedFields = Boolean(obj.encrypted || (obj.iv && obj.salt && obj.ciphertext));
  return {
    valid: true,
    schemaVersion: obj.version || null,
    payloadTimestamp: obj.timestamp || null,
    hasFiscalState: Boolean(obj.fiscalState),
    hasProfile: Boolean(obj.profile),
    hasEncryptedFields,
    collectionCounts: counts,
    totalRecords
  };
}

function inspectBase64AesGcm(rawText) {
  const clean = String(rawText || '').trim().replace(/\s+/g, '');
  if (!clean) return { valid: false, error: 'Payload cifrado vacio' };
  if (!/^[A-Za-z0-9+/=]+$/.test(clean)) {
    return { valid: false, error: 'Payload cifrado no es Base64 valido' };
  }
  const decoded = Buffer.from(clean, 'base64');
  // salt(16) + iv(12) + minimo authTag(16) = 44 bytes
  if (decoded.length < 44) {
    return { valid: false, error: `Payload AES-GCM truncado (${decoded.length} B < 44 B)` };
  }
  return { valid: true, decodedBytes: decoded.length };
}

function inspectBackupFile(filePath, sourceLabel) {
  const stat = fs.statSync(filePath);
  const filename = path.basename(filePath);
  const ext = path.extname(filename).toLowerCase();
  const meta = parseMetadataFromFilename(filename);

  const record = {
    sourceLabel,
    path: filePath,
    filename,
    ext,
    sizeBytes: stat.size,
    mtimeIso: stat.mtime.toISOString(),
    effectiveDateIso: meta.filenameDateValid ? meta.filenameDateIso : stat.mtime.toISOString(),
    env: meta.env,
    profile: meta.profile,
    sha256: null,
    encryption: 'DESCONOCIDO',
    status: 'OK',
    anomalies: [],
    details: {}
  };

  if (stat.size === 0) {
    record.sha256 = crypto.createHash('sha256').update(Buffer.alloc(0)).digest('hex');
    record.status = 'CORRUPTO_VACIO';
    record.anomalies.push('Archivo de 0 bytes (vacio/corrupto)');
    return record;
  }

  const { sha256, buffer } = computeSha256(filePath);
  record.sha256 = sha256;

  if (!KNOWN_BACKUP_EXTENSIONS.has(ext)) {
    record.env = 'OTHER';
    record.status = 'ARCHIVO_NO_BACKUP';
    record.encryption = 'N/A';
    record.anomalies.push(`Archivo auxiliar o suelto fuera de formato de backup (${ext || 'sin extension'})`);
    return record;
  }

  if (ext === '.zip') {
    if (!AdmZip) {
      record.status = 'ERROR_DEPENDENCIA';
      record.anomalies.push('No se pudo cargar adm-zip para inspeccionar el ZIP');
      return record;
    }
    try {
      const zip = new AdmZip(buffer);
      const entries = zip.getEntries();
      const entryNames = entries.map((e) => e.entryName);
      record.details.zipEntries = entryNames;

      const hasEnc = entryNames.includes('datos_encriptados.txt');
      const hasPlain = entryNames.includes('datos.json');
      const hasVisor = entryNames.includes('visor.html');
      const hasLeeme = entryNames.includes('LEEME.txt');

      record.details.hasVisorHtml = hasVisor;
      record.details.hasLeeme = hasLeeme;

      if (!hasEnc && !hasPlain) {
        record.status = 'CORRUPTO_ESTRUCTURA';
        record.anomalies.push('ZIP sin datos_encriptados.txt ni datos.json');
        return record;
      }

      if (hasEnc) {
        record.encryption = 'AES-GCM-256';
        const encEntry = zip.getEntry('datos_encriptados.txt');
        const check = inspectBase64AesGcm(encEntry.getData().toString('utf8'));
        if (!check.valid) {
          record.status = 'CORRUPTO_CIFRADO';
          record.anomalies.push(check.error);
        } else {
          record.details.encryptedPayloadBytes = check.decodedBytes;
        }
      } else if (hasPlain) {
        record.encryption = 'TEXTO_PLANO';
        if (record.env === 'PROD') {
          record.anomalies.push('Backup de produccion sin cifrado PIN (datos.json en texto plano)');
        }
        const plainEntry = zip.getEntry('datos.json');
        const summary = summarizePlainJsonZeroKnowledge(plainEntry.getData().toString('utf8'));
        if (!summary.valid) {
          record.status = 'CORRUPTO_JSON';
          record.anomalies.push(summary.error);
        } else {
          record.details = { ...record.details, ...summary };
        }
      }

      if (!hasVisor) {
        record.anomalies.push('ZIP sin visor.html autonomo offline');
      }
    } catch (err) {
      record.status = 'CORRUPTO_ZIP';
      record.anomalies.push(`No se pudo abrir ZIP: ${err.message}`);
    }
    return record;
  }

  // .autogest o .json
  const text = buffer.toString('utf8');
  const trimmed = text.trim();
  if (trimmed.startsWith('{')) {
    const summary = summarizePlainJsonZeroKnowledge(text);
    if (!summary.valid) {
      record.status = 'CORRUPTO_JSON';
      record.anomalies.push(summary.error);
      return record;
    }
    record.encryption = summary.hasEncryptedFields ? 'AES-GCM-JSON' : 'TEXTO_PLANO';
    record.details = summary;
    if (!summary.hasEncryptedFields && record.env === 'PROD') {
      record.anomalies.push(`Archivo ${ext} de produccion en texto plano (sin cifrado PIN)`);
    }
  } else {
    const check = inspectBase64AesGcm(text);
    if (check.valid) {
      record.encryption = 'AES-GCM-256';
      record.details.encryptedPayloadBytes = check.decodedBytes;
    } else {
      record.status = 'CORRUPTO_FORMATO';
      record.anomalies.push(`Formato no reconocido: ${check.error}`);
    }
  }

  return record;
}

function getEffectiveMs(rec) {
  const parsed = Date.parse(rec.effectiveDateIso);
  return Number.isFinite(parsed) ? parsed : Date.parse(rec.mtimeIso);
}

function auditGitBlindSpots() {
  const blindSpotPaths = [
    '.env',
    'INFO INTERNA',
    'BACKUPS',
    'AUTOGEST-v1.0.apk',
    'AUTOGEST-Windows.zip'
  ];
  const found = [];
  for (const rel of blindSpotPaths) {
    const full = path.join(WORKSPACE_ROOT, rel);
    if (fs.existsSync(full)) {
      const stat = fs.statSync(full);
      found.push({
        relativePath: rel,
        type: stat.isDirectory() ? 'directory' : 'file',
        sizeBytes: stat.isFile() ? stat.size : null,
        mtimeIso: stat.mtime.toISOString()
      });
    }
  }
  return found;
}

function main() {
  const opts = parseCliArgs(process.argv);
  const sources = getDefaultSources(opts.extraDirs);
  const scannedSources = [];
  const files = [];

  for (const src of sources) {
    const exists = fs.existsSync(src.dir);
    scannedSources.push({ label: src.label, dir: src.dir, exists });
    if (!exists) continue;
    const foundPaths = walkFiles(src.dir);
    for (const fp of foundPaths) {
      files.push(inspectBackupFile(fp, src.label));
    }
  }

  // Orden cronologico real descendente
  files.sort((a, b) => getEffectiveMs(b) - getEffectiveMs(a));

  // Detectar duplicados exactos por SHA-256
  const byHash = new Map();
  for (const f of files) {
    if (!f.sha256 || f.status === 'CORRUPTO_VACIO') continue;
    if (!byHash.has(f.sha256)) byHash.set(f.sha256, []);
    byHash.get(f.sha256).push(f);
  }
  const duplicateGroups = [];
  for (const [sha256, group] of byHash.entries()) {
    if (group.length > 1) {
      duplicateGroups.push({
        sha256,
        count: group.length,
        sizeBytes: group[0].sizeBytes,
        paths: group.map((g) => g.path)
      });
    }
  }

  // Detectar caidas anomalas de tamano (>25%) por perfil + extension en produccion valida
  const validProd = files.filter((f) => f.env === 'PROD' && f.status === 'OK');
  const grouped = new Map();
  for (const f of validProd) {
    const key = `${f.profile}|${f.ext}`;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(f);
  }
  for (const group of grouped.values()) {
    // Orden ascendente para comparar cada copia contra la inmediatamente anterior
    const asc = [...group].sort((a, b) => getEffectiveMs(a) - getEffectiveMs(b));
    for (let i = 1; i < asc.length; i++) {
      const prev = asc[i - 1];
      const curr = asc[i];
      if (prev.sizeBytes > 0 && curr.sizeBytes < prev.sizeBytes * 0.75) {
        const dropPct = Math.round((1 - curr.sizeBytes / prev.sizeBytes) * 100);
        curr.anomalies.push(`Caida anomala de tamano (-${dropPct}% respecto a ${prev.filename})`);
      }
    }
  }

  const latestProdOverall = validProd[0] || null;
  const latestProdZip = validProd.find((f) => f.ext === '.zip') || null;
  const latestProdAutogest = validProd.find((f) => f.ext === '.autogest') || null;
  const latestProdJson = validProd.find((f) => f.ext === '.json') || null;

  const nowMs = Date.now();
  const rpoHours = latestProdOverall ? Number(((nowMs - getEffectiveMs(latestProdOverall)) / 3600000).toFixed(1)) : null;
  let healthStatus = 'RED';
  if (rpoHours !== null && rpoHours < 24) healthStatus = 'GREEN';
  else if (rpoHours !== null && rpoHours <= 24 * 7) healthStatus = 'YELLOW';

  const report = {
    generatedAt: new Date().toISOString(),
    policy: 'NO_DELETE_EVER',
    scannedSources,
    summary: {
      totalFilesScanned: files.length,
      validProdBackups: validProd.length,
      testFixtures: files.filter((f) => f.env === 'TEST').length,
      corruptOrEmpty: files.filter((f) => f.status.startsWith('CORRUPTO')).length,
      otherStrayFiles: files.filter((f) => f.status === 'ARCHIVO_NO_BACKUP').length,
      unencryptedProdBackups: validProd.filter((f) => f.encryption === 'TEXTO_PLANO').length,
      exactDuplicateGroups: duplicateGroups.length,
      rpoHours,
      localHealthStatus: healthStatus
    },
    latestValidProd: {
      overall: latestProdOverall ? {
        filename: latestProdOverall.filename,
        path: latestProdOverall.path,
        effectiveDateIso: latestProdOverall.effectiveDateIso,
        sizeBytes: latestProdOverall.sizeBytes,
        encryption: latestProdOverall.encryption,
        sha256: latestProdOverall.sha256,
        details: latestProdOverall.details
      } : null,
      zip: latestProdZip ? {
        filename: latestProdZip.filename,
        path: latestProdZip.path,
        effectiveDateIso: latestProdZip.effectiveDateIso,
        sizeBytes: latestProdZip.sizeBytes,
        encryption: latestProdZip.encryption,
        sha256: latestProdZip.sha256
      } : null,
      autogest: latestProdAutogest ? {
        filename: latestProdAutogest.filename,
        path: latestProdAutogest.path,
        effectiveDateIso: latestProdAutogest.effectiveDateIso,
        sizeBytes: latestProdAutogest.sizeBytes,
        encryption: latestProdAutogest.encryption,
        sha256: latestProdAutogest.sha256
      } : null,
      json: latestProdJson ? {
        filename: latestProdJson.filename,
        path: latestProdJson.path,
        effectiveDateIso: latestProdJson.effectiveDateIso,
        sizeBytes: latestProdJson.sizeBytes,
        encryption: latestProdJson.encryption,
        sha256: latestProdJson.sha256
      } : null
    },
    duplicateGroups,
    gitBlindSpots: auditGitBlindSpots(),
    files
  };

  if (opts.writeCatalog) {
    const catalogDir = path.join(WORKSPACE_ROOT, 'INFO INTERNA');
    fs.mkdirSync(catalogDir, { recursive: true });
    const catalogPath = path.join(catalogDir, 'backup_catalog.json');
    fs.writeFileSync(catalogPath, JSON.stringify(report, null, 2), 'utf8');
    report.catalogWrittenTo = catalogPath;
  }

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  // Salida legible para humanos (Zero-Knowledge)
  console.log('=== AUDITORIA FORENSE DE BACKUPS AUTOGEST V2 (SOLO-LECTURA / CERO BORRADOS) ===');
  console.log(`Fecha auditoria: ${report.generatedAt}`);
  console.log(`Salud RPO local: ${healthStatus} (RPO: ${rpoHours !== null ? `${rpoHours} h / ${(rpoHours / 24).toFixed(1)} dias` : 'SIN COPIAS'})`);
  console.log('\n--- Fuentes escaneadas ---');
  for (const s of scannedSources) {
    console.log(`- [${s.exists ? 'OK' : 'NO EXISTE'}] ${s.label}: ${s.dir}`);
  }
  console.log('\n--- Resumen ---');
  console.log(`- Total archivos analizados: ${report.summary.totalFilesScanned}`);
  console.log(`- Backups PRODUCCION validos: ${report.summary.validProdBackups}`);
  console.log(`- Fixtures / Tests: ${report.summary.testFixtures}`);
  console.log(`- Corruptos / 0 B: ${report.summary.corruptOrEmpty}`);
  console.log(`- Otros archivos sueltos: ${report.summary.otherStrayFiles}`);
  console.log(`- Produccion en texto plano (sin PIN): ${report.summary.unencryptedProdBackups}`);
  console.log(`- Grupos duplicados exactos (SHA-256): ${report.summary.exactDuplicateGroups}`);

  console.log('\n--- Backup sano mas reciente (PRODUCCION) ---');
  if (latestProdOverall) {
    console.log(`- Archivo: ${latestProdOverall.filename}`);
    console.log(`- Ruta:    ${latestProdOverall.path}`);
    console.log(`- Fecha:   ${latestProdOverall.effectiveDateIso}`);
    console.log(`- Tamano:  ${(latestProdOverall.sizeBytes / 1024 / 1024).toFixed(2)} MB (${latestProdOverall.sizeBytes} B)`);
    console.log(`- Cifrado: ${latestProdOverall.encryption}`);
    console.log(`- SHA-256: ${latestProdOverall.sha256}`);
    if (latestProdOverall.details && latestProdOverall.details.collectionCounts) {
      console.log(`- Colecciones: ${JSON.stringify(latestProdOverall.details.collectionCounts)}`);
    }
  } else {
    console.log('- NINGUNO encontrado');
  }

  if (duplicateGroups.length > 0) {
    console.log('\n--- Duplicados exactos detectados (CONSERVAR - NO BORRAR) ---');
    for (const d of duplicateGroups) {
      console.log(`* SHA-256 ${d.sha256.slice(0, 12)}... (${d.count} copias, ${d.sizeBytes} B):`);
      for (const p of d.paths) console.log(`    - ${p}`);
    }
  }

  console.log('\n--- Inventario cronologico completo (mas reciente primero) ---');
  for (const f of files) {
    const mb = (f.sizeBytes / 1024 / 1024).toFixed(2).padStart(6);
    const flags = f.anomalies.length ? ` | ALERTAS: ${f.anomalies.join('; ')}` : '';
    console.log(`${f.effectiveDateIso} | ${f.env.padEnd(5)} | ${f.status.padEnd(17)} | ${f.encryption.padEnd(12)} | ${mb} MB | [${f.sourceLabel}] ${f.filename}${flags}`);
  }

  if (report.catalogWrittenTo) {
    console.log(`\nCatalogo guardado en: ${report.catalogWrittenTo}`);
  }
}

main();
