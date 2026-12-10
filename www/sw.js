const CACHE_NAME = 'autogest-v3-0-6';
const ASSETS = [
  '/',
  '/index.html',
  '/v2.html',
  '/styles.css',
  '/v2.css',
  '/v3_ui.css',
  '/v3_motion.css',
  '/pdf_editorial.css',
  '/help_system.js',
  '/signature_pad.js',
  '/app.js',
  '/v2.js',
  '/v3_motion.js',
  '/i18n.js',
  '/ai_engine.js',
  '/assistant.js',
  '/ayudas_engine.js',
  '/contracts.js',
  '/crm.js',
  '/db.js',
  '/export.js',
  '/fiscal.js',
  '/fiscal_aeat_guides.js',
  '/fiscal_special_models.js',
  '/fiscal_fase2_models.js',
  '/fiscal_fase3_nichos.js',
  '/cashflow_engine.js',
  '/renta_simulator.js',
  '/history.js',
  '/jurisdiction_engine.js',
  '/master_ayudas.js',
  '/master_data.js',
  '/ocr.js',
  '/pdf_generator.js',
  '/planner.js',
  '/productos.js',
  '/qrcode.min.js',
  '/security.js',
  '/sif.js',
  '/sync.js',
  '/taxes.js',
  '/updater.js',
  '/wikia.js',
  '/wiki_data.js',
  '/ayudas.json',
  '/html2canvas.min.js',
  '/jspdf.umd.min.js',
  '/xlsx.mini.min.js',
  '/jszip.min.js',
  '/manifest.json',
  '/AUTOGEST.png',
  '/AUTOGEST LOGO.png',
  '/AUTOGEST LOGO.ico',
  '/privacidad.html',
  '/fonts/Outfit-Regular.woff2',
  '/fonts/Outfit-Medium.woff2',
  '/fonts/Outfit-SemiBold.woff2',
  '/fonts/Outfit-Bold.woff2'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        ASSETS.map(asset => {
          return fetch(new Request(asset, { cache: 'reload' })).then(response => {
            if (response.ok) {
              return cache.put(asset, response);
            }
            throw new Error('Network response not ok for ' + asset);
          });
        })
      );
    })
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) {
          console.log(' Eliminando caché antigua de ServiceWorker:', key);
          return caches.delete(key);
        }
      }));
    }).then(() => self.clients.claim())
  );
});

// Network-First with Offline Cache Fallback (same-origin only)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') {
    return;
  }
  let reqUrl = null;
  try {
    reqUrl = new URL(e.request.url);
    if (reqUrl.origin !== self.location.origin) {
      return;
    }
  } catch (_) {
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(e.request).then((res) => res || caches.match(e.request, { ignoreSearch: true }));
      })
  );
});
