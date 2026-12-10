const { app, BrowserWindow, globalShortcut, session, Menu, MenuItem, dialog } = require('electron');
const path = require('path');
const http = require('http');
const https = require('https');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const { spawn, execFile } = require('child_process');

// Token efímero de sesión aleatorio para proteger los endpoints RPC locales
const desktopRpcToken = crypto.randomBytes(32).toString('hex');

// Nonce de un solo uso para proteger el traspaso del token OAuth2 local
let pendingOAuthCallback = null;

function timingSafeTokenEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Lista blanca estricta de URLs iniciales autorizadas (solo repositorios y despliegues propios V2 y V3)
function isAllowedUpdateUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.hostname === 'autogest-v2.netlify.app' || parsed.hostname === 'autogest-v3.netlify.app') {
      return parsed.pathname === '/update.zip' || parsed.pathname === '/update.json' || parsed.pathname === '/AUTOGEST.apk';
    }
    if (parsed.hostname === 'github.com') {
      return parsed.pathname.startsWith('/pvallve/Autogest-V2/releases/download/') ||
             parsed.pathname.startsWith('/pvallve/Autogest-V3/releases/download/');
    }
    return false;
  } catch (e) {
    return false;
  }
}

// Validación estricta de cada salto de redirección HTTPS en descargas de actualización
function isAllowedRedirectUrl(urlString) {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.hostname === 'autogest-v2.netlify.app') {
      return parsed.pathname === '/update.zip' || parsed.pathname === '/update.json';
    }
    if (parsed.hostname === 'github.com') {
      return parsed.pathname.startsWith('/pvallve/Autogest-V2/');
    }
    return parsed.hostname === 'objects.githubusercontent.com' ||
      parsed.hostname === 'release-assets.githubusercontent.com';
  } catch (e) {
    return false;
  }
}

// Verificación estricta de cabeceras Host, Origin y Token para mitigar CSRF, DNS Rebinding y RCE
function verifyDesktopRpcAuth(req, res) {
  const host = req.headers['host'];
  if (host !== 'localhost:43210' && host !== '127.0.0.1:43210') {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, error: 'Acceso denegado: Host inválido' }));
    return false;
  }
  const origin = req.headers['origin'];
  if (origin && origin !== 'http://localhost:43210' && origin !== 'http://127.0.0.1:43210') {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, error: 'Acceso denegado: Origen no autorizado' }));
    return false;
  }
  const token = req.headers['x-autogest-token'];
  if (!timingSafeTokenEqual(token, desktopRpcToken)) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, error: 'Acceso denegado: Token RPC no válido o ausente' }));
    return false;
  }
  return true;
}

// Exige autenticación RPC y cabecera x-autogest-token estricta para operaciones en disco
function verifyBackupRpcAuth(req, res) {
  return verifyDesktopRpcAuth(req, res);
}

const BACKUP_AUTO_RETENTION_LIMIT = 15;
let authorizedBackupDir = null;

function getBackupDirConfigPath() {
  return path.join(app.getPath('userData'), 'backup-dir.json');
}

function loadAuthorizedBackupDir() {
  if (authorizedBackupDir && authorizedBackupDir.dirPath) {
    return authorizedBackupDir;
  }
  try {
    const cfgPath = getBackupDirConfigPath();
    if (!fs.existsSync(cfgPath)) return null;
    const raw = fs.readFileSync(cfgPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.dirPath === 'string' && path.isAbsolute(parsed.dirPath)) {
      const resolved = path.resolve(parsed.dirPath);
      authorizedBackupDir = {
        dirPath: resolved,
        dirName: parsed.dirName || path.basename(resolved) || resolved,
        updatedAt: parsed.updatedAt || Date.now()
      };
      return authorizedBackupDir;
    }
  } catch (err) {
    console.warn('Error leyendo configuración de carpeta de backups:', err.message);
  }
  return null;
}

function saveAuthorizedBackupDir(dirPath) {
  const resolved = path.resolve(dirPath);
  const dirName = path.basename(resolved) || resolved;
  const payload = {
    dirPath: resolved,
    dirName: dirName,
    updatedAt: Date.now()
  };
  const cfgPath = getBackupDirConfigPath();
  fs.mkdirSync(path.dirname(cfgPath), { recursive: true });
  fs.writeFileSync(cfgPath, JSON.stringify(payload, null, 2), 'utf8');
  authorizedBackupDir = payload;
  return payload;
}

function clearAuthorizedBackupDir() {
  authorizedBackupDir = null;
  try {
    const cfgPath = getBackupDirConfigPath();
    if (fs.existsSync(cfgPath)) {
      fs.unlinkSync(cfgPath);
    }
  } catch (err) {
    console.warn('Error limpiando configuración de carpeta de backups:', err.message);
  }
}

function validateBackupFilename(rawName) {
  if (typeof rawName !== 'string' || rawName.length === 0 || rawName.length > 180) {
    return { valid: false, error: 'Nombre de archivo inválido' };
  }
  if (rawName.trim() !== rawName || rawName.includes('\0') || rawName.includes('/') || rawName.includes('\\') || rawName.includes('..') || rawName.includes(':')) {
    return { valid: false, error: 'Nombre de archivo no permitido (Path Traversal detectado)' };
  }
  const base = path.basename(rawName);
  if (base !== rawName || base === '.' || base === '..') {
    return { valid: false, error: 'Se requiere nombre de archivo simple sin rutas' };
  }
  const ext = path.extname(base).toLowerCase();
  if (ext !== '.autogest' && ext !== '.json') {
    return { valid: false, error: 'Extensión no permitida (solo .autogest o .json)' };
  }
  const stem = base.slice(0, base.length - ext.length);
  if (!stem || !/^[a-zA-Z0-9._-]+$/.test(stem)) {
    return { valid: false, error: 'Caracteres no permitidos en nombre de archivo' };
  }
  return { valid: true, filename: base };
}

function isAutoBackupFilename(name) {
  if (typeof name !== 'string') return false;
  return (name.startsWith('autogest_auto_') && name.endsWith('.autogest')) ||
    (name.startsWith('AUTOGEST-') && name.endsWith('-BACKUP.autogest'));
}

function prunePhysicalAutoBackups(dirPath, keepFilename = null, maxKeep = BACKUP_AUTO_RETENTION_LIMIT) {
  let pruned = 0;
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    const backups = [];
    for (const entry of entries) {
      if (!entry.isFile() || !isAutoBackupFilename(entry.name)) continue;
      const fullPath = path.join(dirPath, entry.name);
      try {
        const stat = fs.statSync(fullPath);
        backups.push({ name: entry.name, fullPath, mtimeMs: stat.mtimeMs });
      } catch (_) {}
    }

    backups.sort((a, b) => {
      if (keepFilename) {
        if (a.name === keepFilename && b.name !== keepFilename) return -1;
        if (b.name === keepFilename && a.name !== keepFilename) return 1;
      }
      if (b.mtimeMs !== a.mtimeMs) return b.mtimeMs - a.mtimeMs;
      return b.name.localeCompare(a.name);
    });

    for (let i = maxKeep; i < backups.length; i++) {
      try {
        fs.unlinkSync(backups[i].fullPath);
        pruned++;
      } catch (err) {
        console.warn('No se pudo podar backup antiguo:', backups[i].name, err.message);
      }
    }
  } catch (err) {
    console.warn('Error podando copias físicas antiguas:', err.message);
  }
  return pruned;
}

function readJsonRequestBody(req, maxBytes = 64 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks = [];
    let aborted = false;

    req.on('data', chunk => {
      if (aborted) return;
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        aborted = true;
        reject(Object.assign(new Error('Payload demasiado grande'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (aborted) return;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (_) {
        reject(Object.assign(new Error('JSON inválido'), { statusCode: 400 }));
      }
    });

    req.on('error', err => {
      if (!aborted) reject(err);
    });
  });
}

function sendJsonResponse(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

// --- Validación anti Zip-Slip y extractor nativo sin shell (execFile) ---
function assertSafeZipArchive(zipFilePath) {
  return new Promise((resolve, reject) => {
    execFile('tar', ['-tf', zipFilePath], { maxBuffer: 10 * 1024 * 1024 }, (err, stdout) => {
      if (err) {
        return reject(new Error(`No se pudo inspeccionar el archivo ZIP antes de extraer: ${err.message}`));
      }
      const entries = stdout.split(/\r?\n/).map(e => e.trim()).filter(Boolean);
      for (const entry of entries) {
        const normalized = entry.replace(/\\/g, '/');
        if (
          normalized.startsWith('/') ||
          normalized.includes('..') ||
          /^[a-zA-Z]:/.test(normalized) ||
          normalized.includes('\0')
        ) {
          return reject(new Error(`Entrada ZIP peligrosa rechazada (Zip-Slip): ${entry}`));
        }
      }
      resolve();
    });
  });
}

function extractZipNative(zipFilePath, destDir) {
  return new Promise(async (resolve, reject) => {
    try {
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }
      await assertSafeZipArchive(zipFilePath);

      // 1. Intentar con 'tar' sin invocación de shell
      execFile('tar', ['-xf', zipFilePath, '-C', destDir], (tarErr) => {
        if (!tarErr) return resolve();

        // 2. Fallback a PowerShell nativo en Windows pasando rutas por variables de entorno
        if (process.platform === 'win32') {
          execFile(
            'powershell',
            ['-NoProfile', '-Command', 'Expand-Archive -LiteralPath $env:AG_ZIP_PATH -DestinationPath $env:AG_DEST_DIR -Force'],
            { env: { ...process.env, AG_ZIP_PATH: zipFilePath, AG_DEST_DIR: destDir } },
            (psErr) => {
              if (!psErr) return resolve();
              reject(new Error(`Fallo al descomprimir: ${tarErr ? tarErr.message : ''} | ${psErr.message}`));
            }
          );
        } else {
          // Fallback a unzip en Unix sin shell
          execFile('unzip', ['-o', zipFilePath, '-d', destDir], (unzipErr) => {
            if (!unzipErr) return resolve();
            reject(new Error(`Fallo al descomprimir: ${tarErr ? tarErr.message : ''} | ${unzipErr.message}`));
          });
        }
      });
    } catch (validationErr) {
      reject(validationErr);
    }
  });
}

// --- Helper de descarga HTTPS con validación estricta de cada redirección ---
function fetchHttpsBuffer(url, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    if (redirectsLeft < 0) {
      return reject(new Error('Demasiadas redirecciones HTTPS'));
    }
    if (!isAllowedRedirectUrl(url)) {
      return reject(new Error(`Destino HTTPS no autorizado: ${url}`));
    }
    https.get(url, { headers: { 'User-Agent': 'AUTOGEST-Desktop-Updater' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = new URL(res.headers.location, url).toString();
        if (!isAllowedRedirectUrl(nextUrl)) {
          res.resume();
          return reject(new Error(`Redirección bloqueada por política de seguridad: ${nextUrl}`));
        }
        return fetchHttpsBuffer(nextUrl, redirectsLeft - 1).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
      }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

// --- Estado global de la descarga del instalador completo ---
let installerDownloadState = {
  status: 'idle', // 'idle' | 'downloading' | 'completed' | 'error'
  progress: 0,
  error: null,
  filePath: null
};

function downloadInstallerFile(url, destPath, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    if (redirectsLeft < 0) {
      const err = new Error('Demasiadas redirecciones HTTPS');
      installerDownloadState = { status: 'error', progress: 0, error: err.message, filePath: null };
      return reject(err);
    }
    if (!isAllowedRedirectUrl(url)) {
      const err = new Error(`Destino HTTPS no autorizado: ${url}`);
      installerDownloadState = { status: 'error', progress: 0, error: err.message, filePath: null };
      return reject(err);
    }

    installerDownloadState = { status: 'downloading', progress: 0, error: null, filePath: destPath };
    
    https.get(url, { headers: { 'User-Agent': 'AUTOGEST-Desktop-Updater' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = new URL(res.headers.location, url).toString();
        if (!isAllowedRedirectUrl(nextUrl)) {
          res.resume();
          const err = new Error(`Redirección bloqueada por política de seguridad: ${nextUrl}`);
          installerDownloadState = { status: 'error', progress: 0, error: err.message, filePath: null };
          return reject(err);
        }
        return downloadInstallerFile(nextUrl, destPath, redirectsLeft - 1).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        res.resume();
        const err = new Error(`HTTP ${res.statusCode}`);
        installerDownloadState = { status: 'error', progress: 0, error: err.message, filePath: null };
        return reject(err);
      }

      const totalBytes = parseInt(res.headers['content-length'] || '0', 10);
      let receivedBytes = 0;
      const fileStream = fs.createWriteStream(destPath);

      res.on('data', (chunk) => {
        receivedBytes += chunk.length;
        if (totalBytes > 0) {
          installerDownloadState.progress = Math.min(100, Math.round((receivedBytes / totalBytes) * 100));
        }
      });

      res.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close(() => {
          installerDownloadState = { status: 'completed', progress: 100, error: null, filePath: destPath };
          resolve(destPath);
        });
      });

      fileStream.on('error', (err) => {
        installerDownloadState = { status: 'error', progress: 0, error: err.message, filePath: null };
        reject(err);
      });
    }).on('error', (err) => {
      installerDownloadState = { status: 'error', progress: 0, error: err.message, filePath: null };
      reject(err);
    });
  });
}

let localServer;
let mainWindow;

function ensureMainWindowKeyboardFocus(force = false) {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return { ok: false, winFocused: false, wcFocused: false };
  }
  if (mainWindow.isMinimized() || !mainWindow.isVisible()) {
    return {
      ok: false,
      winFocused: mainWindow.isFocused(),
      wcFocused: Boolean(mainWindow.webContents && !mainWindow.webContents.isDestroyed() && mainWindow.webContents.isFocused())
    };
  }
  try {
    const winWasFocused = mainWindow.isFocused();
    const wcWasFocused = Boolean(
      mainWindow.webContents &&
      !mainWindow.webContents.isDestroyed() &&
      mainWindow.webContents.isFocused()
    );
    if (!winWasFocused) {
      mainWindow.focus();
    }
    if (mainWindow.webContents && !mainWindow.webContents.isDestroyed() && (force || !winWasFocused || !wcWasFocused)) {
      mainWindow.webContents.focus();
    }
    return {
      ok: true,
      healed: !winWasFocused || !wcWasFocused,
      winFocused: mainWindow.isFocused(),
      wcFocused: Boolean(
        mainWindow.webContents &&
        !mainWindow.webContents.isDestroyed() &&
        mainWindow.webContents.isFocused()
      )
    };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

function startLocalServer() {
  return new Promise((resolve) => {
    localServer = http.createServer((req, res) => {
      const parsedUrl = new URL(req.url, 'http://localhost:43210');
      let pathname = decodeURIComponent(parsedUrl.pathname);
      
      // --- ENDPOINTS DE ESCRITORIO Y ACTUALIZACIÓN ---
      if (pathname === '/api/desktop-info') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          isDesktop: true,
          platform: process.platform,
          version: app.getVersion()
        }));
        return;
      }

      if (pathname === '/api/desktop/ensure-focus' && req.method === 'POST') {
        if (!verifyDesktopRpcAuth(req, res)) return;
        readJsonRequestBody(req, 16 * 1024)
          .then((data) => {
            const result = ensureMainWindowKeyboardFocus(Boolean(data && data.force));
            sendJsonResponse(res, 200, result);
          })
          .catch(() => {
            const result = ensureMainWindowKeyboardFocus(false);
            sendJsonResponse(res, 200, result);
          });
        return;
      }

      // --- BACKUP EN CARPETA FÍSICA NATIVA (Local-First) ---
      if (pathname === '/api/backup-dir/status' && req.method === 'GET') {
        if (!verifyBackupRpcAuth(req, res)) return;
        const cfg = loadAuthorizedBackupDir();
        let exists = false;
        if (cfg && cfg.dirPath) {
          try {
            exists = fs.existsSync(cfg.dirPath) && fs.statSync(cfg.dirPath).isDirectory();
          } catch (_) {
            exists = false;
          }
        }
        sendJsonResponse(res, 200, {
          ok: true,
          linked: Boolean(cfg && cfg.dirPath),
          dirName: cfg ? cfg.dirName : null,
          dirPath: cfg ? cfg.dirPath : null,
          exists
        });
        return;
      }

      if (pathname === '/api/backup-dir/select' && req.method === 'POST') {
        if (!verifyBackupRpcAuth(req, res)) return;
        (async () => {
          try {
            const dialogOpts = {
              title: 'Seleccionar carpeta física para copias de seguridad',
              properties: ['openDirectory', 'createDirectory']
            };
            const parentWin = (mainWindow && !mainWindow.isDestroyed()) ? mainWindow : null;
            let result;
            try {
              result = parentWin
                ? await dialog.showOpenDialog(parentWin, dialogOpts)
                : await dialog.showOpenDialog(dialogOpts);
            } finally {
              setTimeout(() => ensureMainWindowKeyboardFocus(true), 30);
            }

            if (!result || result.canceled || !Array.isArray(result.filePaths) || result.filePaths.length === 0) {
              sendJsonResponse(res, 200, { ok: false, canceled: true });
              return;
            }

            const selectedPath = path.resolve(result.filePaths[0]);
            if (!fs.existsSync(selectedPath) || !fs.statSync(selectedPath).isDirectory()) {
              sendJsonResponse(res, 400, { ok: false, error: 'La ruta seleccionada no es una carpeta válida.' });
              return;
            }

            const saved = saveAuthorizedBackupDir(selectedPath);
            sendJsonResponse(res, 200, {
              ok: true,
              dirName: saved.dirName,
              dirPath: saved.dirPath
            });
          } catch (err) {
            console.error('Error en /api/backup-dir/select:', err);
            sendJsonResponse(res, 500, { ok: false, error: err.message });
          }
        })();
        return;
      }

      if (pathname === '/api/backup-dir/write' && req.method === 'POST') {
        if (!verifyBackupRpcAuth(req, res)) return;
        (async () => {
          try {
            const cfg = loadAuthorizedBackupDir();
            if (!cfg || !cfg.dirPath) {
              sendJsonResponse(res, 400, { ok: false, error: 'No hay ninguna carpeta física de backups autorizada.' });
              return;
            }
            if (!fs.existsSync(cfg.dirPath) || !fs.statSync(cfg.dirPath).isDirectory()) {
              sendJsonResponse(res, 400, { ok: false, error: 'La carpeta vinculada no existe o no es accesible en disco.' });
              return;
            }

            const data = await readJsonRequestBody(req);
            const nameCheck = validateBackupFilename(data && data.filename);
            if (!nameCheck.valid) {
              sendJsonResponse(res, 400, { ok: false, error: nameCheck.error });
              return;
            }

            let payloadStr = null;
            if (typeof data.content === 'string') {
              payloadStr = data.content;
            } else if (data && data.content && typeof data.content === 'object') {
              payloadStr = JSON.stringify(data.content);
            } else {
              sendJsonResponse(res, 400, { ok: false, error: 'Payload de backup ausente o inválido.' });
              return;
            }

            const realDir = fs.realpathSync(cfg.dirPath);
            const safeBasename = path.basename(nameCheck.filename);
            const targetPath = path.join(realDir, safeBasename);

            if (path.dirname(targetPath) !== realDir) {
              sendJsonResponse(res, 400, { ok: false, error: 'Ruta fuera del directorio autorizado.' });
              return;
            }
            if (fs.existsSync(targetPath) && fs.lstatSync(targetPath).isSymbolicLink()) {
              sendJsonResponse(res, 400, { ok: false, error: 'No se permite sobrescribir enlaces simbólicos.' });
              return;
            }

            fs.writeFileSync(targetPath, payloadStr, 'utf8');
            const pruned = prunePhysicalAutoBackups(realDir, safeBasename, BACKUP_AUTO_RETENTION_LIMIT);

            sendJsonResponse(res, 200, {
              ok: true,
              filename: safeBasename,
              dirName: cfg.dirName,
              dirPath: cfg.dirPath,
              pruned
            });
          } catch (err) {
            const code = err && err.statusCode ? err.statusCode : 500;
            sendJsonResponse(res, code, { ok: false, error: err.message });
          }
        })();
        return;
      }

      if (pathname === '/api/backup-dir/unlink' && req.method === 'POST') {
        if (!verifyBackupRpcAuth(req, res)) return;
        clearAuthorizedBackupDir();
        sendJsonResponse(res, 200, { ok: true });
        return;
      }

      // ⚡ 1. Aplicar Actualización Rápida en Caliente (Hot-Update OTA)
      if (pathname === '/api/update/hot-apply' && req.method === 'POST') {
        if (!verifyDesktopRpcAuth(req, res)) return;

        readJsonRequestBody(req, 16 * 1024)
          .then(async (data) => {
            const zipUrl = (data && typeof data.url === 'string' && data.url.trim())
              ? data.url.trim()
              : 'https://autogest-v2.netlify.app/update.zip';

            if (!isAllowedUpdateUrl(zipUrl)) {
              sendJsonResponse(res, 400, { success: false, error: 'URL de actualización no autorizada por política de seguridad' });
              return;
            }

            console.log('⚡ Descargando paquete OTA desde:', zipUrl);

            // Verificar hash SHA-256 oficial si el manifiesto update.json del origen destino lo declara
            let expectedSha256 = null;
            try {
              const manifestUrl = new URL('/update.json', zipUrl).toString();
              if (isAllowedUpdateUrl(manifestUrl)) {
                const manifestBuf = await fetchHttpsBuffer(manifestUrl);
                const manifest = JSON.parse(manifestBuf.toString('utf8'));
                if (manifest && typeof manifest.sha256 === 'string' && /^[a-f0-9]{64}$/i.test(manifest.sha256)) {
                  expectedSha256 = manifest.sha256.toLowerCase();
                }
              }
            } catch (manifestErr) {
              console.warn('⚠️ No se pudo leer el hash SHA-256 de update.json:', manifestErr.message);
            }

            const zipBuffer = await fetchHttpsBuffer(zipUrl);
            if (expectedSha256) {
              const actualSha256 = crypto.createHash('sha256').update(zipBuffer).digest('hex').toLowerCase();
              if (!timingSafeTokenEqual(actualSha256, expectedSha256)) {
                throw new Error('Integridad comprometida: el hash SHA-256 de update.zip no coincide con el manifiesto.');
              }
            }

            const tempZipPath = path.join(os.tmpdir(), `autogest_update_${Date.now()}.zip`);
            fs.writeFileSync(tempZipPath, zipBuffer);

            // En producción empaquetada usamos la carpeta de usuario (siempre con permisos de escritura)
            const targetDir = app.isPackaged
              ? path.join(app.getPath('userData'), 'www_update')
              : path.join(__dirname, 'www');
            
            console.log('📦 Extrayendo archivos nativamente en:', targetDir);
            try {
              await extractZipNative(tempZipPath, targetDir);
            } finally {
              // Eliminar archivo zip temporal incluso si falla
              try { fs.unlinkSync(tempZipPath); } catch (_) {}
            }

            console.log('✅ Actualización OTA aplicada con éxito.');
            
            // Limpiar cachés y recargar la ventana
            if (mainWindow) {
              await session.defaultSession.clearStorageData({
                storages: ['serviceworkers', 'cachestorage']
              });
              setTimeout(() => {
                if (mainWindow) mainWindow.loadURL('http://localhost:43210?v=' + Date.now());
              }, 600);
            }

            sendJsonResponse(res, 200, { success: true, message: 'Actualización aplicada' });
          })
          .catch((err) => {
            console.error('❌ Error aplicando actualización OTA:', err);
            const code = err && err.statusCode ? err.statusCode : 500;
            sendJsonResponse(res, code, { success: false, error: err.message });
          });
        return;
      }

      // 📦 2. Iniciar Descarga de Instalador Completo (.exe / .dmg)
      if (pathname === '/api/update/installer-download' && req.method === 'POST') {
        if (!verifyDesktopRpcAuth(req, res)) return;

        readJsonRequestBody(req, 16 * 1024)
          .then((data) => {
            const isMac = process.platform === 'darwin';
            const defaultFilename = isMac ? 'AUTOGEST-Setup.dmg' : 'AUTOGEST-Setup.exe';
            const downloadUrl = (data && typeof data.url === 'string' && data.url.trim())
              ? data.url.trim()
              : `https://github.com/pvallve/Autogest-V2/releases/download/latest-build/${defaultFilename}`;

            if (!isAllowedUpdateUrl(downloadUrl)) {
              sendJsonResponse(res, 400, { success: false, error: 'URL de instalador no autorizada por política de seguridad' });
              return;
            }

            const destPath = path.join(os.tmpdir(), defaultFilename);

            console.log(`📦 Iniciando descarga de instalador: ${downloadUrl} -> ${destPath}`);
            downloadInstallerFile(downloadUrl, destPath).catch(err => {
              console.error('❌ Error en descarga de instalador:', err);
            });

            sendJsonResponse(res, 200, { success: true, message: 'Descarga iniciada' });
          })
          .catch((err) => {
            const code = err && err.statusCode ? err.statusCode : 500;
            sendJsonResponse(res, code, { success: false, error: err.message });
          });
        return;
      }

      // 📊 3. Consultar Progreso del Instalador
      if (pathname === '/api/update/installer-progress') {
        if (!verifyDesktopRpcAuth(req, res)) return;

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(installerDownloadState));
        return;
      }

      // 🚀 4. Ejecutar Instalador Descargado y Cerrar App
      if (pathname === '/api/update/installer-execute' && req.method === 'POST') {
        if (!verifyDesktopRpcAuth(req, res)) return;

        if (installerDownloadState.status !== 'completed' || !installerDownloadState.filePath) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'El instalador no está listo' }));
          return;
        }

        const installerPath = installerDownloadState.filePath;
        console.log('🚀 Ejecutando instalador:', installerPath);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Ejecutando instalador' }));

        setTimeout(() => {
          try {
            if (process.platform === 'win32') {
              spawn(installerPath, ['/S'], { detached: true, stdio: 'ignore' }).unref();
            } else if (process.platform === 'darwin') {
              spawn('open', [installerPath], { detached: true, stdio: 'ignore' }).unref();
            }
            app.quit();
          } catch (e) {
            console.error('Error lanzando instalador:', e);
          }
        }, 1000);
        return;
      }

      // --- OAUTH2 DESKTOP FLOW ENDPOINTS ---
      if (pathname === '/oauth2callback' && req.method === 'GET') {
        const host = req.headers['host'];
        if (host !== 'localhost:43210' && host !== '127.0.0.1:43210') {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        const oauthNonce = crypto.randomBytes(32).toString('hex');
        pendingOAuthCallback = {
          nonce: oauthNonce,
          expiresAt: Date.now() + 120 * 1000
        };
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store'
        });
        res.end(`
          <html><head><title>AUTOGEST Autenticando...</title></head><body style="background:#1e1e1e; color:white; font-family:sans-serif; text-align:center; padding-top:100px;">
          <h2>Completando autenticación con Google...</h2>
          <script>
            const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
            const accessToken = params.get('access_token');
            const expiresIn = parseInt(params.get('expires_in') || '3600', 10) || 3600;
            if (accessToken) {
              fetch('/oauth2token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  access_token: accessToken,
                  expires_in: expiresIn,
                  nonce: ${JSON.stringify(oauthNonce)}
                })
              }).then((r) => {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                document.body.innerHTML = '<h1 style="color:#4caf50;">✅ Autenticación completada con éxito.</h1><p>Ya puedes cerrar esta pestaña y volver a la aplicación AUTOGEST.</p>';
                setTimeout(() => window.close(), 3000);
              }).catch(() => {
                document.body.innerHTML = '<h1 style="color:#f44336;">❌ Error enviando token a AUTOGEST.</h1>';
              });
            } else {
              document.body.innerHTML = '<h1 style="color:#f44336;">❌ Autenticación cancelada o errónea.</h1><p>No se recibió token. Vuelve a AUTOGEST e inténtalo de nuevo.</p>';
            }
          </script>
          </body></html>
        `);
        return;
      }
      
      if (pathname === '/oauth2token') {
        if (req.method !== 'POST') {
          sendJsonResponse(res, 405, { ok: false, error: 'Método no permitido' });
          return;
        }
        const host = req.headers['host'];
        const origin = req.headers['origin'];
        if (
          (host !== 'localhost:43210' && host !== '127.0.0.1:43210') ||
          (origin !== 'http://localhost:43210' && origin !== 'http://127.0.0.1:43210')
        ) {
          sendJsonResponse(res, 403, { ok: false, error: 'Origen no autorizado' });
          return;
        }
        readJsonRequestBody(req, 16 * 1024)
          .then((payload) => {
            const activePending = pendingOAuthCallback;
            pendingOAuthCallback = null; // Nonce de un solo uso
            if (
              !activePending ||
              Date.now() > activePending.expiresAt ||
              !timingSafeTokenEqual(payload && payload.nonce, activePending.nonce)
            ) {
              sendJsonResponse(res, 401, { ok: false, error: 'Nonce OAuth inválido o expirado' });
              return;
            }
            const token = payload && typeof payload.access_token === 'string' ? payload.access_token.trim() : '';
            const expiresIn = Math.max(60, Math.min(86400, parseInt(payload && payload.expires_in, 10) || 3600));
            if (!token || token.length > 4096) {
              sendJsonResponse(res, 400, { ok: false, error: 'Token OAuth inválido' });
              return;
            }
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.executeJavaScript(`
                if (typeof window.completeGoogleDriveAuthSuccess === 'function') {
                  window.completeGoogleDriveAuthSuccess(${JSON.stringify(token)}, ${expiresIn}, { source: 'electron', triggerInitialSync: true });
                } else if (typeof gdriveToken !== 'undefined') {
                  gdriveToken = ${JSON.stringify(token)};
                  localStorage.setItem('autogest_gdrive_token', ${JSON.stringify(token)});
                  localStorage.setItem('autogest_gdrive_expires_at', String(Date.now() + (${expiresIn} * 1000)));
                  localStorage.removeItem('autogest_gdrive_session_expired');
                  localStorage.setItem('autogest_sync_provider', 'gdrive');
                  if (typeof window.gdrivePendingAuthCallback === 'function') {
                    const cb = window.gdrivePendingAuthCallback;
                    window.gdrivePendingAuthCallback = null;
                    cb(${JSON.stringify(token)});
                  }
                }
              `).catch(err => console.error(err));
            }
            sendJsonResponse(res, 200, { ok: true });
          })
          .catch((err) => {
            const code = err && err.statusCode ? err.statusCode : 400;
            sendJsonResponse(res, code, { ok: false, error: err.message });
          });
        return;
      }
      // -------------------------------------

      if (pathname === '/') pathname = '/index.html';
      const ext = path.extname(pathname).toLowerCase();
      const mimeTypes = {
        '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
        '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
        '.ico': 'image/x-icon', '.svg': 'image/svg+xml'
      };

      // Prevención estricta de Directory Traversal con separador de ruta
      const safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
      const updatedDir = path.resolve(app.getPath('userData'), 'www_update');
      const wwwDir = path.resolve(__dirname, 'www');
      const updatedFilePath = path.resolve(updatedDir, safePath.replace(/^[\/\\]+/, ''));
      const defaultFilePath = path.resolve(wwwDir, safePath.replace(/^[\/\\]+/, ''));

      const isInsideUpdated = updatedFilePath.startsWith(updatedDir + path.sep);
      const isInsideWww = defaultFilePath.startsWith(wwwDir + path.sep);

      const filePath = (app.isPackaged && isInsideUpdated && fs.existsSync(updatedFilePath) && fs.statSync(updatedFilePath).isFile())
        ? updatedFilePath
        : defaultFilePath;

      if (!filePath.startsWith(wwwDir + path.sep) && !filePath.startsWith(updatedDir + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end();
          return;
        }
        res.writeHead(200, {
          'Content-Type': mimeTypes[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        });
        res.end(data);
      });
    });
    localServer.listen(43210, '127.0.0.1', () => resolve());
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 380,
    minHeight: 500,
    title: "AUTOGEST - Gestión Inteligente",
    icon: path.join(__dirname, 'www', 'AUTOGEST LOGO.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  // Inyectar token RPC exclusivo en el contexto seguro de la ventana
  const injectRpcToken = () => {
    if (mainWindow && mainWindow.webContents) {
      mainWindow.webContents.executeJavaScript(`window.__AUTOGEST_RPC_TOKEN__ = "${desktopRpcToken}"; if (typeof window.initElectronDialogFocusGuard === 'function') window.initElectronDialogFocusGuard(); if (typeof window.updateBackupDestinationUI === 'function') window.updateBackupDestinationUI();`).catch(() => {});
      if (mainWindow.isFocused()) {
        ensureMainWindowKeyboardFocus(true);
      }
    }
  };
  mainWindow.webContents.on('dom-ready', injectRpcToken);
  mainWindow.webContents.on('did-finish-load', injectRpcToken);

  // Load the web app entry point through the local server
  mainWindow.loadURL('http://localhost:43210');

  // Destruir por completo la barra de menú predeterminada de Electron para evitar el secuestro
  // de pulsaciones de teclado por parte del loop Win32 HMENU al pulsar Alt o al cambiar de apartado
  Menu.setApplicationMenu(null);
  mainWindow.removeMenu();
  mainWindow.setAutoHideMenuBar(true);
  mainWindow.setMenuBarVisibility(false);

  // Evitar que la tecla Alt o aceleradores del sistema operativo desvíen el foco del teclado fuera del lienzo web
  if (mainWindow.webContents && typeof mainWindow.webContents.setIgnoreMenuShortcuts === 'function') {
    mainWindow.webContents.setIgnoreMenuShortcuts(true);
  }

  // Garantizar que cada vez que la ventana de la aplicación recibe foco, se muestra o se restaura,
  // el motor de renderizado de Chromium tome el foco de teclado inmediatamente
  mainWindow.once('ready-to-show', () => {
    ensureMainWindowKeyboardFocus(true);
  });
  mainWindow.on('focus', () => {
    ensureMainWindowKeyboardFocus(true);
  });
  mainWindow.on('show', () => {
    setTimeout(() => ensureMainWindowKeyboardFocus(true), 25);
  });
  mainWindow.on('restore', () => {
    setTimeout(() => ensureMainWindowKeyboardFocus(true), 25);
  });

  // Native spellchecker context menu
  mainWindow.webContents.on('context-menu', (event, params) => {
    const menu = new Menu();

    // Check if the user right-clicked a misspelled word
    if (params.dictionarySuggestions && params.dictionarySuggestions.length > 0) {
      for (const suggestion of params.dictionarySuggestions) {
        menu.append(new MenuItem({
          label: suggestion,
          click: () => mainWindow.webContents.replaceMisspelling(suggestion)
        }));
      }
      menu.append(new MenuItem({ type: 'separator' }));
      menu.append(new MenuItem({
        label: 'Añadir al diccionario',
        click: () => mainWindow.webContents.session.addWordToSpellCheckerDictionary(params.misspelledWord)
      }));
      menu.append(new MenuItem({ type: 'separator' }));
    }

    // Basic edit options
    if (params.isEditable) {
      menu.append(new MenuItem({ role: 'cut', label: 'Cortar' }));
      menu.append(new MenuItem({ role: 'copy', label: 'Copiar' }));
      menu.append(new MenuItem({ role: 'paste', label: 'Pegar' }));
    } else if (params.selectionText && params.selectionText.trim().length > 0) {
      menu.append(new MenuItem({ role: 'copy', label: 'Copiar' }));
    }

    if (menu.items.length > 0) {
      let restored = false;
      const restoreAfterMenu = () => {
        if (restored) return;
        restored = true;
        setTimeout(() => ensureMainWindowKeyboardFocus(true), 25);
      };
      menu.once('menu-will-close', restoreAfterMenu);
      menu.popup({ window: mainWindow, callback: restoreAfterMenu });
    }
  });

  // Intercept all external links and communication protocols, delegating to the OS
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:') || url.startsWith('tel:')) {
      require('electron').shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith('mailto:') || url.startsWith('tel:')) {
      event.preventDefault();
      require('electron').shell.openExternal(url);
    }
  });

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.on('ready', async () => {
  // Ocultar la identidad de Electron para evitar el bloqueo de Google OAuth (Error 400: invalid_request)
  // Reemplazamos toda la cadena para eliminar también "autogest/1.0.x" que Google detecta.
  app.userAgentFallback = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

  await startLocalServer();

  try {
    // Force clean any broken service worker registrations and cached web assets from older builds
    await session.defaultSession.clearStorageData({
      storages: ['serviceworkers', 'cachestorage']
    });
    console.log('🧹 Cleaned service worker and cache registries successfully.');
  } catch (err) {
    console.error('Error clearing local registries:', err);
  }

  try {
    // Habilitar corrector ortográfico multilingüe (solo desktop)
    // NOTA: 'eu' (euskera) y 'gl' (gallego) no están en la lista oficial de Chromium/Hunspell por defecto,
    // intentar cargarlos congela el motor de renderizado al hacer clic en un cuadro de texto.
    // session.defaultSession.setSpellCheckerLanguages(['es', 'ca', 'en-US']);
    // console.log('📝 Corrector ortográfico activado para: es, ca, en');
  } catch(e) {
    console.error('Error activando corrector ortográfico:', e);
  }

  // Garantizar que ningún menú por defecto de Electron sea registrado a nivel global
  Menu.setApplicationMenu(null);

  createWindow();
  // Register development shortcuts
  globalShortcut.register('F5', () => {
    if (mainWindow) mainWindow.reload();
  });

  globalShortcut.register('CommandOrControl+R', () => {
    if (mainWindow) mainWindow.reload();
  });

  globalShortcut.register('F12', () => {
    if (mainWindow) mainWindow.webContents.toggleDevTools();
  });

  globalShortcut.register('CommandOrControl+Shift+I', () => {
    if (mainWindow) mainWindow.webContents.toggleDevTools();
  });
});

app.on('will-quit', () => {
  // Unregister all shortcuts
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', function () {
  if (mainWindow === null) {
    // Garantizar que ningún menú por defecto de Electron sea registrado a nivel global
  Menu.setApplicationMenu(null);

  createWindow();
  }
});
