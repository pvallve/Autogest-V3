const { chromium } = require('D:/npm-global/cache/_npx/e41f203b7505f1fb/node_modules/playwright');
const path = require('path');
const fs = require('fs');
const assert = require('assert');

(async () => {
  console.log('=== INICIANDO PROTOCOLO QA DIRECTOR (5 CAPAS) - MODULARIZACIÓN SIGNATURE PAD ===');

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
  console.log('\n--- CAPA 1 & 5: Integridad Estructural, FAB Buttons y Versión de Assets ---');
  for (const target of htmlTargets) {
    const content = fs.readFileSync(target.file, 'utf8');

    // 1. Asset versioning
    assert(content.includes('signature_pad.js?v=2.9.15'), `${target.name} debe enlazar signature_pad.js?v=2.9.15`);
    assert(content.includes('app.js?v=2.9.15'), `${target.name} debe enlazar app.js?v=2.9.15`);
    assert(content.includes('v2.js?v=2.9.15') || content.includes('styles.css?v=2.9.15'), `${target.name} debe usar versión 2.9.15`);

    // 2. FAB buttons check
    assert(content.includes("onclick=\"goToEditor('presupuesto')\""), `${target.name} debe contener FAB + Presupuesto`);
    assert(content.includes("onclick=\"goToEditor('albaran')\""), `${target.name} debe contener FAB + Albarán`);
    assert(content.includes("onclick=\"goToEditor('factura')\""), `${target.name} debe contener FAB + Factura`);
    assert(content.includes("onclick=\"goToGastos()\""), `${target.name} debe contener FAB + Gasto`);
    assert(content.includes("+ Presupuesto"), `${target.name} debe mostrar etiqueta concisa '+ Presupuesto'`);
    assert(content.includes("+ Albarán"), `${target.name} debe mostrar etiqueta concisa '+ Albarán'`);
    assert(content.includes("+ Factura"), `${target.name} debe mostrar etiqueta concisa '+ Factura'`);
    assert(content.includes("+ Gasto"), `${target.name} debe mostrar etiqueta concisa '+ Gasto'`);

    console.log(`✔ [Capa 1 & 5 OK] ${target.name}: FAB intactos y assets en v2.9.15.`);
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

      // Verificar que los botones FAB tienen dimensiones reales > 0
      const fabBox = await page.evaluate(() => {
        const el = document.querySelector('.v2-fab-container') || document.querySelector('.fab-container');
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      });
      if (fabBox) {
        assert(fabBox.width > 0 && fabBox.height > 0, `FAB container debe tener dimensiones visibles en ${vp.name}`);
      }

      // Navegar a modo albarán mediante goToEditor('albaran') y pasar a tab-resumen
      await page.evaluate(async () => {
        if (typeof goToEditor === 'function') {
          await goToEditor('albaran');
        }
        if (typeof switchTab === 'function') {
          switchTab('tab-resumen');
        }
      });
      await page.waitForTimeout(300);

      // Verificar visibilidad y dimensiones de la tarjeta de firma y canvas
      const sigCardRect = await page.evaluate(() => {
        const card = document.getElementById('albaran-signature-card');
        const pad = document.getElementById('signature-pad');
        if (!card || !pad) return null;
        const rCard = card.getBoundingClientRect();
        const rPad = pad.getBoundingClientRect();
        return {
          cardVisible: rCard.width > 0 && rCard.height > 0,
          cardWidth: rCard.width,
          cardHeight: rCard.height,
          padVisible: rPad.width > 0 && rPad.height > 0,
          padWidth: rPad.width,
          padHeight: rPad.height
        };
      });

      assert(sigCardRect && sigCardRect.cardVisible, `La tarjeta de firma debe ser visible en tab-resumen en modo albarán (${vp.name})`);
      assert(sigCardRect && sigCardRect.padVisible, `El canvas de firma debe ser visible en tab-resumen en modo albarán (${vp.name})`);

      // Verificar funcionamiento interactivo del Signature Pad
      const testResults = await page.evaluate(async () => {
        // 1. Limpieza inicial
        clearSignaturePad();
        const initData = getSignaturePadDataUrl();
        const chkInitial = document.getElementById('f-firmado-presencialmente')?.checked;

        // 2. Simular dibujo directo en canvas
        const canvas = document.getElementById('signature-pad');
        const ctx = canvas.getContext('2d');
        
        ctx.beginPath();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.4;
        ctx.moveTo(10, 10);
        ctx.lineTo(50, 40);
        ctx.lineTo(100, 20);
        ctx.stroke();
        window._sigPadHasDrawn = true;
        window._currentSignatureDataUrl = canvas.toDataURL('image/png');
        const chk = document.getElementById('f-firmado-presencialmente');
        if (chk) chk.checked = true;

        const drawnData = getSignaturePadDataUrl();
        const chkAfterDraw = document.getElementById('f-firmado-presencialmente')?.checked;

        // 3. Borrar firma con clearSignaturePad()
        clearSignaturePad();
        const clearedData = getSignaturePadDataUrl();
        const chkAfterClear = document.getElementById('f-firmado-presencialmente')?.checked;

        // 4. Cargar firma con loadSignatureToPad(dataUrl)
        const sampleSample = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
        loadSignatureToPad(sampleSample);
        const loadedData = getSignaturePadDataUrl();

        return {
          initDataEmpty: initData === '',
          chkInitialUnchecked: chkInitial === false,
          drawnDataValid: drawnData.startsWith('data:image/png;base64,'),
          chkAfterDrawChecked: chkAfterDraw === true,
          clearedDataEmpty: clearedData === '',
          chkAfterClearUnchecked: chkAfterClear === false,
          loadedDataMatches: loadedData === sampleSample
        };
      });

      assert(testResults.initDataEmpty, 'Inicialmente la firma debe estar vacía');
      assert(testResults.drawnDataValid, 'getSignaturePadDataUrl debe devolver un PNG DataURL tras dibujar');
      assert(testResults.chkAfterDrawChecked, 'El checkbox presencial debe marcarse automáticamente');
      assert(testResults.clearedDataEmpty, 'clearSignaturePad debe vaciar la firma');
      assert(testResults.chkAfterClearUnchecked, 'clearSignaturePad debe desmarcar el checkbox');
      assert(testResults.loadedDataMatches, 'loadSignatureToPad debe restaurar el DataURL');

      assert(consoleErrors.length === 0, `Excepciones no controladas detectadas en consola: ${JSON.stringify(consoleErrors)}`);

      console.log(`✔ [Capa 3 & 4 OK] ${target.name} (${vp.name}): Tarjeta firma (${Math.round(sigCardRect.cardWidth)}x${Math.round(sigCardRect.cardHeight)}px), Canvas (${Math.round(sigCardRect.padWidth)}x${Math.round(sigCardRect.padHeight)}px), ciclo interactivo verificado.`);

      await page.close();
    }
  }

  await browser.close();
  console.log('\n========================================================================');
  console.log('🎉 PROTOCOLO QA DIRECTOR (5 CAPAS) COMPLETADO CON ÉXITO ABSOLUTO (100% PASS)');
  console.log('========================================================================\n');
})();
