const { chromium } = require('D:/npm-global/cache/_npx/e41f203b7505f1fb/node_modules/playwright');
const path = require('path');
const fs = require('fs');
const assert = require('assert');

(async () => {
  console.log('=== INICIANDO PROTOCOLO QA DIRECTOR (5 CAPAS) - FASE 3: MODULARIZACIÓN CASH FLOW ENGINE ===');

  const chromePath = 'C:/Users/pvallve/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe';
  const launchOptions = { headless: true };
  if (fs.existsSync(chromePath)) {
    launchOptions.executablePath = chromePath;
  } else {
    launchOptions.channel = 'msedge';
  }
  const browser = await chromium.launch(launchOptions);

  const viewports = [
    { name: 'Desktop', width: 1280, height: 800 },
    { name: 'Smartphone', width: 375, height: 812 }
  ];

  const htmlTargets = [
    { name: 'AUTOGEST V2 - v2.html', file: 'D:/Users/pvallve/IA/apps/AUTOGEST V2/www/v2.html' },
    { name: 'AUTOGEST V2 - index.html', file: 'D:/Users/pvallve/IA/apps/AUTOGEST V2/www/index.html' },
    { name: 'AUTOGEST - v2.html', file: 'D:/Users/pvallve/IA/apps/AUTOGEST/www/v2.html' },
    { name: 'AUTOGEST - index.html', file: 'D:/Users/pvallve/IA/apps/AUTOGEST/www/index.html' }
  ];

  // CAPA 1 & 5: Integridad Estructural, Paridad, Caché y FAB Buttons
  console.log('\n--- CAPA 1 & 5: Integridad Estructural, FAB Buttons y Versión de Assets (?v=2.9.17) ---');
  for (const target of htmlTargets) {
    const content = fs.readFileSync(target.file, 'utf8');

    // 1. Asset versioning
    assert(content.includes('cashflow_engine.js?v=2.9.17'), `${target.name} debe enlazar cashflow_engine.js?v=2.9.17`);
    assert(content.includes('help_system.js?v=2.9.17'), `${target.name} debe enlazar help_system.js?v=2.9.17`);
    assert(content.includes('signature_pad.js?v=2.9.17'), `${target.name} debe enlazar signature_pad.js?v=2.9.17`);
    assert(content.includes('app.js?v=2.9.17'), `${target.name} debe enlazar app.js?v=2.9.17`);
    assert(content.includes('v2.js?v=2.9.17') || content.includes('styles.css?v=2.9.17'), `${target.name} debe usar versión 2.9.17`);

    // 2. FAB buttons check
    assert(content.includes("onclick=\"goToEditor('presupuesto')\""), `${target.name} debe contener FAB + Presupuesto`);
    assert(content.includes("onclick=\"goToEditor('albaran')\""), `${target.name} debe contener FAB + Albarán`);
    assert(content.includes("onclick=\"goToEditor('factura')\""), `${target.name} debe contener FAB + Factura`);
    assert(content.includes("onclick=\"goToGastos()\""), `${target.name} debe contener FAB + Gasto`);
    assert(content.includes("+ Presupuesto"), `${target.name} debe mostrar etiqueta concisa '+ Presupuesto'`);
    assert(content.includes("+ Albarán"), `${target.name} debe mostrar etiqueta concisa '+ Albarán'`);
    assert(content.includes("+ Factura"), `${target.name} debe mostrar etiqueta concisa '+ Factura'`);
    assert(content.includes("+ Gasto"), `${target.name} debe mostrar etiqueta concisa '+ Gasto'`);

    console.log(`✔ [Capa 1 & 5 OK] ${target.name}: FAB intactos y assets en v2.9.17.`);
  }

  // CAPA 3 & 4: Verificación Visual E2E & Multi-Viewport
  console.log('\n--- CAPA 3 & 4: Verificación Visual E2E & Multi-Viewport ---');

  for (const target of htmlTargets) {
    for (const vp of viewports) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      const consoleErrors = [];
      page.on('console', msg => {
        const text = msg.text();
        if (text.includes('Error') && !text.includes('ServiceWorkerRegistration') && !text.includes('SecurityError') && !text.includes('favicon')) {
          consoleErrors.push(text);
        }
      });
      page.on('pageerror', err => {
        if (!err.message.includes('ServiceWorkerRegistration') && !err.message.includes('SecurityError')) {
          consoleErrors.push(err.message);
        }
      });

      const fileUrl = 'file:///' + target.file.replace(/\\/g, '/');
      await page.goto(fileUrl);
      await page.waitForTimeout(500);

      // 1. Verificar dimensiones visibles del FAB container
      const fabBox = await page.evaluate(() => {
        const el = document.querySelector('.v2-fab-container') || document.querySelector('.fab-container');
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      });
      if (fabBox) {
        assert(fabBox.width > 0 && fabBox.height > 0, `FAB container debe ser visible en ${vp.name}`);
      }

      // 2. Verificar funcionamiento de cashflow_engine.js en la vista Fiscal / Beneficios
      const cashFlowResult = await page.evaluate(async () => {
        if (typeof calculateCashFlowForecast !== 'function' || typeof renderCashFlowForecastWidget !== 'function') {
          return { error: 'Funciones de cashflow_engine no están disponibles globalmente' };
        }

        // Navegar a la vista fiscal / subtab beneficios
        if (typeof switchV2Hub === 'function') {
          switchV2Hub('hub-fiscal', 'fiscal-beneficios', false);
        } else if (typeof switchView === 'function') {
          switchView('beneficios');
        }

        await renderCashFlowForecastWidget(90);

        const card = document.getElementById('cashflow-forecast-card');
        const canvas = document.getElementById('cashflow-forecast-canvas');
        const kpiInit = document.getElementById('cf-kpi-initial');
        const kpiReserve = document.getElementById('cf-kpi-tax-reserve');

        if (!card || !canvas) {
          return { error: 'No se encontraron los elementos DOM del Cash Flow' };
        }

        const rCard = card.getBoundingClientRect();
        const rCanvas = canvas.getBoundingClientRect();

        // Probar cambio de horizonte a 30 días
        if (typeof switchCashFlowHorizon === 'function') {
          await switchCashFlowHorizon(30);
        }

        return {
          cardVisible: rCard.width > 0 && rCard.height > 0,
          cardWidth: rCard.width,
          cardHeight: rCard.height,
          canvasVisible: rCanvas.width > 0 && rCanvas.height > 0,
          canvasWidth: rCanvas.width,
          canvasHeight: rCanvas.height,
          kpiInitText: kpiInit ? kpiInit.textContent : '',
          kpiReserveText: kpiReserve ? kpiReserve.textContent : '',
          activeHorizon: window._currentCashFlowHorizon
        };
      });

      assert(!cashFlowResult.error, `Error en Cash Flow widget: ${cashFlowResult.error}`);
      assert(cashFlowResult.cardVisible, `La tarjeta Cash Flow debe ser visible en ${vp.name}`);
      assert(cashFlowResult.canvasVisible, `El canvas de Cash Flow debe tener dimensiones activas en ${vp.name}`);
      assert(cashFlowResult.activeHorizon === 30, `El horizonte debe actualizarse a 30 días`);

      // 3. Verificar funcionamiento visual de help_system.js
      const helpModalResult = await page.evaluate(() => {
        showHelp('dashboard-taxes');
        const modal = document.getElementById('help-modal');
        const rect = modal.getBoundingClientRect();
        const opened = modal.classList.contains('active') && rect.width > 0 && rect.height > 0;
        closeHelp();
        return { opened, width: rect.width, height: rect.height };
      });
      assert(helpModalResult.opened, `El modal de ayuda debe abrirse en ${vp.name}`);

      // 4. Verificar signature_pad.js
      await page.evaluate(async () => {
        if (typeof goToEditor === 'function') await goToEditor('albaran');
        if (typeof switchTab === 'function') switchTab('tab-resumen');
      });
      await page.waitForTimeout(300);

      const sigCardRect = await page.evaluate(() => {
        const card = document.getElementById('albaran-signature-card');
        const pad = document.getElementById('signature-pad');
        if (!card || !pad) return null;
        const rCard = card.getBoundingClientRect();
        const rPad = pad.getBoundingClientRect();
        return {
          cardVisible: rCard.width > 0 && rCard.height > 0,
          padVisible: rPad.width > 0 && rPad.height > 0,
          padWidth: rPad.width,
          padHeight: rPad.height
        };
      });
      assert(sigCardRect && sigCardRect.cardVisible, `Firma visible en ${vp.name}`);
      assert(sigCardRect && sigCardRect.padVisible, `Canvas firma visible en ${vp.name}`);

      assert(consoleErrors.length === 0, `Excepciones en consola: ${JSON.stringify(consoleErrors)}`);

      console.log(`✔ [Capa 3 & 4 OK] ${target.name} (${vp.name}): CashFlow (${Math.round(cashFlowResult.cardWidth)}x${Math.round(cashFlowResult.cardHeight)}px, Canvas: ${Math.round(cashFlowResult.canvasWidth)}x${Math.round(cashFlowResult.canvasHeight)}px), Firma (${Math.round(sigCardRect.padWidth)}x${Math.round(sigCardRect.padHeight)}px) interactivos.`);

      await page.close();
    }
  }

  await browser.close();
  console.log('\n========================================================================');
  console.log('🎉 PROTOCOLO QA DIRECTOR (5 CAPAS) COMPLETADO CON ÉXITO ABSOLUTO (100% PASS)');
  console.log('========================================================================\n');
})();
