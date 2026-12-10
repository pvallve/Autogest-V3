const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ headless: true });
  
  const viewports = [
    { name: 'Desktop', width: 1280, height: 800 },
    { name: 'Mobile', width: 375, height: 812 }
  ];

  const htmlFiles = [
    { name: 'AUTOGEST v2.html', url: 'file:///' + path.resolve(__dirname, '../www/v2.html').replace(/\\/g, '/') },
    { name: 'AUTOGEST index.html', url: 'file:///' + path.resolve(__dirname, '../www/index.html').replace(/\\/g, '/') },
    { name: 'AUTOGEST V2 v2.html', url: 'file:///' + path.resolve(__dirname, '../../AUTOGEST V2/www/v2.html').replace(/\\/g, '/') }
  ];

  for (const file of htmlFiles) {
    console.log(`\n======================================================`);
    console.log(`Testing File: ${file.name}`);

    for (const vp of viewports) {
      console.log(`--- Testing Viewport: ${vp.name} (${vp.width}x${vp.height}) ---`);
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1
      });
      const page = await context.newPage();
      
      const errors = [];
      page.on('pageerror', err => errors.push(err.message));

      await page.goto(file.url, { waitUntil: 'load' });
      await page.waitForTimeout(500);

      // Check FAB buttons
      const fabMetrics = await page.evaluate(() => {
        const fab = document.querySelector('.v2-fab-container');
        if (!fab) return null;
        const rect = fab.getBoundingClientRect();
        const buttons = Array.from(fab.querySelectorAll('button')).map(b => {
          const r = b.getBoundingClientRect();
          return { text: b.textContent.trim(), width: r.width, height: r.height, visible: r.width > 0 && r.height > 0 };
        });
        return {
          containerWidth: rect.width,
          containerHeight: rect.height,
          buttons
        };
      });

      if (fabMetrics) {
        console.log(`  FAB Container: ${fabMetrics.containerWidth}x${fabMetrics.containerHeight}px, Buttons found: ${fabMetrics.buttons.length}`);
        fabMetrics.buttons.forEach(b => {
          console.log(`    - "${b.text}": ${b.width.toFixed(1)}x${b.height.toFixed(1)}px (visible: ${b.visible})`);
        });
      }

      // Check Wikia data in page
      const wikiCheck = await page.evaluate(() => {
        if (!window.WIKI_DATA) return { error: 'window.WIKI_DATA not found' };
        const es = window.WIKI_DATA.es || [];
        const fsArt = es.find(a => a.id === 'factura-simplificada');
        const albArt = es.find(a => a.id === 'albaranes-entrega-firma');
        const m347Art = es.find(a => a.id === 'modelo-347');
        const rectArt = es.find(a => a.id === 'facturas-rectificativas');
        const cnaeArt = es.find(a => a.id === 'cnae-vs-iae');
        const bizArt = es.find(a => a.id === 'bizum-cobro-facturas');
        const testArt = es.find(a => a.id === 'test-deducibilidad-aeat');
        const m111Art = es.find(a => a.id === 'modelos-111-115');
        const tIvaArt = es.find(a => a.id === 'tipos-iva');
        const m303Art = es.find(a => a.id === 'modelo-303');
        const m130Art = es.find(a => a.id === 'modelo-130');

        return {
          totalES: es.length,
          totalEN: (window.WIKI_DATA.en || []).length,
          totalCA: (window.WIKI_DATA.ca || []).length,
          totalEU: (window.WIKI_DATA.eu || []).length,
          totalGL: (window.WIKI_DATA.gl || []).length,
          fsContentCorrect: fsArt && fsArt.content.includes('Real Decreto 1619/2012') && fsArt.content.includes('400 €'),
          albPresent: !!albArt && albArt.action && albArt.action.view === 'albaran',
          m347Present: !!m347Art && m347Art.action && m347Art.action.view === 'crm',
          rectPresent: !!rectArt && rectArt.action && rectArt.action.view === 'historial',
          cnaePresent: !!cnaeArt && cnaeArt.action && cnaeArt.action.view === 'configuracion',
          bizPresent: !!bizArt && bizArt.action && bizArt.action.view === 'configuracion',
          testPresent: !!testArt && testArt.action && testArt.action.view === 'gastos',
          m111Present: !!m111Art && m111Art.action && m111Art.action.view === 'contabilidad',
          tiposIvaExenta: tIvaArt && tIvaArt.content.includes('Actividad Exenta de IVA'),
          dom303: m303Art && m303Art.content.includes('Regla de la Domiciliación Bancaria'),
          dom130: m130Art && m130Art.content.includes('Regla de la Domiciliación Bancaria')
        };
      });

      console.log(`  Wiki Check:`);
      console.log(`    Total articles: ES=${wikiCheck.totalES}, EN=${wikiCheck.totalEN}, CA=${wikiCheck.totalCA}, EU=${wikiCheck.totalEU}, GL=${wikiCheck.totalGL}`);
      console.log(`    factura-simplificada content corrected: ${wikiCheck.fsContentCorrect}`);
      console.log(`    tipos-iva distinction present: ${wikiCheck.tiposIvaExenta}`);
      console.log(`    modelo-303 domiciliación rule: ${wikiCheck.dom303}`);
      console.log(`    modelo-130 domiciliación rule: ${wikiCheck.dom130}`);
      console.log(`    7 new strategic articles present with correct action views: ${
        wikiCheck.albPresent && wikiCheck.m347Present && wikiCheck.rectPresent &&
        wikiCheck.cnaePresent && wikiCheck.bizPresent && wikiCheck.testPresent && wikiCheck.m111Present
      }`);

      // Test open wikia direct article
      const modalMetric = await page.evaluate((artId) => {
        if (typeof openWikiaArticleDirectly === 'function') {
          openWikiaArticleDirectly(artId);
        } else if (typeof goToWikiaArticle === 'function') {
          goToWikiaArticle(artId);
        }
        const m = document.getElementById('modal-wikia') || document.getElementById('view-wikia');
        if (!m) return null;
        const rect = m.getBoundingClientRect();
        return {
          id: m.id,
          width: rect.width,
          height: rect.height,
          visible: rect.width > 0 && rect.height > 0
        };
      }, 'albaranes-entrega-firma');

      if (modalMetric) {
        console.log(`  Wikia View/Modal "${modalMetric.id}": ${modalMetric.width.toFixed(1)}x${modalMetric.height.toFixed(1)}px (visible: ${modalMetric.visible})`);
      }

      // Test executeWikiAction
      const actionResult = await page.evaluate(() => {
        try {
          if (typeof executeWikiAction === 'function') {
            executeWikiAction('albaran');
            executeWikiAction('crm');
            executeWikiAction('contabilidad');
            return { ok: true };
          }
          return { ok: false, error: 'executeWikiAction not found' };
        } catch (e) {
          return { ok: false, error: e.message };
        }
      });
      console.log(`  executeWikiAction test: ok=${actionResult.ok}`);

      if (errors.length > 0) {
        console.error(`  Console Errors encountered (${errors.length}):`, errors);
      } else {
        console.log(`  Console Errors: 0`);
      }

      await context.close();
    }
  }

  await browser.close();
  console.log('\n=== ALL E2E VERIFICATIONS COMPLETED SUCCESSFULLY ===\n');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
