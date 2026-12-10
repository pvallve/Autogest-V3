const { chromium } = require('D:/npm-global/cache/_npx/e41f203b7505f1fb/node_modules/playwright');
const path = require('path');
const fs = require('fs');

const chromePath = 'C:/Users/pvallve/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe';

async function testPage(pageFile, viewport) {
  console.log(`\n======================================================`);
  console.log(`Testing ${pageFile} at ${viewport.width}x${viewport.height}`);
  console.log(`======================================================`);

  const browser = await chromium.launch({ executablePath: chromePath, headless: true });
  const page = await browser.newPage({ viewport });

  const errors = [];
  page.on('pageerror', err => errors.push(err.toString()));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  const fullPath = 'file:///' + path.resolve(__dirname, '../www', pageFile).replace(/\\/g, '/');
  await page.goto(fullPath);
  await page.waitForTimeout(1500);

  // 1. Check CRM navigation and profile modal
  const crmInfo = await page.evaluate(async () => {
    // Navigate to CRM tab/hub
    if (typeof switchHub === 'function') {
      switchHub('contactos');
    } else if (typeof switchTab === 'function') {
      const tabEl = document.getElementById('tab-crm') || document.querySelector('[data-tab="crm"]');
      switchTab('tab-crm', tabEl);
    }

    // Call openCrmProfile with dummy contact
    const dummy = {
      id: 999,
      nombre: 'Cliente Prueba S.L.',
      nif: 'B99887766',
      telefono: '611223344',
      email: 'info@clienteprueba.es',
      direccion: 'C/ Gran Vía 12, Madrid',
      notas: 'Cliente importante del sector industrial'
    };

    await openCrmProfile(dummy, 'cliente');

    const modal = document.getElementById('modal-crm-profile');
    const content = modal ? modal.querySelector('.disclaimer-modal-content') : null;
    const rect = content ? content.getBoundingClientRect() : null;
    const isFs = content ? content.classList.contains('is-fullscreen') : false;

    return {
      modalExists: !!modal,
      modalDisplay: modal ? window.getComputedStyle(modal).display : null,
      modalActive: modal ? modal.classList.contains('active') : false,
      contentRect: rect ? { width: Math.round(rect.width), height: Math.round(rect.height), top: Math.round(rect.top), left: Math.round(rect.left) } : null,
      isFs,
      windowSize: { width: window.innerWidth, height: window.innerHeight }
    };
  });

  console.log('CRM Profile Initial Open:', JSON.stringify(crmInfo, null, 2));

  // Toggle fullscreen
  const fsInfo = await page.evaluate(() => {
    toggleCrmProfileFullscreen();
    const modal = document.getElementById('modal-crm-profile');
    const content = modal.querySelector('.disclaimer-modal-content');
    const rect = content.getBoundingClientRect();
    const lbl = document.getElementById('lbl-crm-fullscreen')?.textContent;
    return {
      isFs: content.classList.contains('is-fullscreen'),
      lbl,
      contentRect: { width: Math.round(rect.width), height: Math.round(rect.height), top: Math.round(rect.top), left: Math.round(rect.left) },
      windowSize: { width: window.innerWidth, height: window.innerHeight }
    };
  });

  console.log('CRM Profile After toggleCrmProfileFullscreen:', JSON.stringify(fsInfo, null, 2));

  // Test Punto 5: exportExcelAEAT
  const aeatResult = await page.evaluate(async () => {
    try {
      if (typeof exportExcelAEAT !== 'function') return { error: 'exportExcelAEAT not defined' };
      // Save a dummy invoice first to db
      if (typeof saveToDB === 'function') {
        await saveToDB('documentos', {
          id: 888,
          type: 'factura',
          num: 'F-2026-TEST',
          fecha: '2026-03-15',
          cliente: 'Cliente Test AEAT',
          dni: 'B12345678',
          bruto: 1000,
          ivaAmt: 210,
          total: 1210,
          timestamp: Date.now()
        });
      }
      // Call buildLibroOficialAEATWorkbook directly
      const wb = buildLibroOficialAEATWorkbook(
        [{ type: 'factura', num: 'F-2026-TEST', fecha: '2026-03-15', cliente: 'Cliente Test AEAT', total: 1210 }],
        [],
        [],
        { emisorName: 'Tester', emisorNif: '12345678Z' }
      );
      return {
        sheets: wb ? wb.SheetNames : [],
        hasExpedidas: wb ? wb.SheetNames.includes('Facturas Expedidas') : false
      };
    } catch(err) {
      return { error: err.toString(), stack: err.stack };
    }
  });

  console.log('Punto 5 (Libro AEAT) Result:', JSON.stringify(aeatResult, null, 2));

  if (errors.length > 0) {
    console.error('Console/Page Errors during test:', errors);
  } else {
    console.log('0 errors encountered!');
  }

  await browser.close();
}

(async () => {
  await testPage('v2.html', { width: 1280, height: 800 });
  await testPage('v2.html', { width: 375, height: 812 });
  await testPage('index.html', { width: 1280, height: 800 });
})();
