const { chromium } = require('D:/npm-global/cache/_npx/e41f203b7505f1fb/node_modules/playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const chromePath = 'C:/Users/pvallve/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe';
  const launchOptions = { headless: true };
  if (fs.existsSync(chromePath)) {
    launchOptions.executablePath = chromePath;
  } else {
    launchOptions.channel = 'msedge';
  }

  const browser = await chromium.launch(launchOptions);

  async function testView(filePath, viewport, name) {
    console.log(`\n=== Testing ${name} at ${viewport.width}x${viewport.height} ===`);
    const page = await browser.newPage({ viewport });
    const url = 'file:///' + path.resolve(__dirname, filePath).replace(/\\/g, '/');
    await page.goto(url);

    // Wait for app load and ensure initDB is complete
    await page.waitForTimeout(1000);
    await page.evaluate(async () => {
      if (typeof initDB === 'function') {
        await initDB();
      }
    });

    // Verify FAB buttons presence and label
    const fabBtns = await page.$$eval('.v2-fab-btn', btns => btns.map(b => b.textContent.trim().replace(/\s+/g, ' ')));
    console.log('FAB buttons found:', fabBtns);
    if (!fabBtns.some(b => b.includes('+ Presupuesto')) || !fabBtns.some(b => b.includes('+ Factura')) || !fabBtns.some(b => b.includes('+ Gasto'))) {
      throw new Error('FAB buttons corrupted!');
    }

    // Insert test contact and gasto into in-page DB/state
    await page.evaluate(async () => {
      if (typeof saveProveedorToDB === 'function') {
        await saveProveedorToDB({
          id: 5501,
          nombre: 'Proveedor Tech SL',
          nif: 'B99887766',
          telefono: '600112233',
          email: 'contacto@tech.es',
          direccion: 'Calle Mayor 1',
          contacto: 'Ana Gómez',
          notas: 'Proveedor habitual'
        });
      }
      if (typeof saveGastoToDB === 'function') {
        await saveGastoToDB({
          id: 8801,
          proveedor: 'Proveedor Tech SL',
          concepto: 'Licencia Servidor Anual',
          fecha: '2026-05-15',
          categoria: 'servicios',
          base: 200,
          ivaRate: 21,
          ivaAmt: 42,
          irpfRate: 0,
          irpfAmt: 0,
          total: 242,
          status: 'pagado',
          timestamp: Date.now()
        });
      }
    });

    // Go to CRM Hub
    await page.evaluate(() => {
      if (typeof switchTab === 'function') {
        const crmNavItem = document.querySelector('[data-tab="tab-crm"]');
        switchTab('tab-crm', crmNavItem);
      }
      if (typeof setCrmViewMode === 'function') {
        setCrmViewMode('proveedores');
      }
    });
    await page.waitForTimeout(500);

    // Verify CRM cards do NOT have redundant "Ficha" button
    const fichaBtnsInCards = await page.$$eval('.h-card .h-header button', btns => btns.map(b => b.textContent.trim()).filter(t => t.includes('Ficha')));
    console.log('Redundant "Ficha" buttons in card headers:', fichaBtnsInCards.length);
    if (fichaBtnsInCards.length > 0) {
      throw new Error(`Found ${fichaBtnsInCards.length} redundant "Ficha" button(s) in card headers!`);
    }

    // Open CRM Profile modal for Proveedor Tech SL
    await page.evaluate(async () => {
      await openCrmProfile(5501, 'proveedor', false);
    });
    await page.waitForTimeout(400);

    // Check modal visibility and bounding rect
    const modalProfile = await page.$('#modal-crm-profile');
    const modalBox = await modalProfile.boundingBox();
    console.log('CRM Profile Modal dimensions (Floating mode):', modalBox);

    const isFullscreenInitial = await page.evaluate(() => {
      const m = document.getElementById('modal-crm-profile');
      const c = m.querySelector('.disclaimer-modal-content');
      const lbl = document.getElementById('lbl-crm-fullscreen')?.textContent;
      const btn = document.getElementById('btn-crm-profile-fullscreen')?.title;
      return {
        mHasFull: m.classList.contains('is-fullscreen'),
        cHasFull: c.classList.contains('is-fullscreen'),
        lbl,
        title: btn
      };
    });
    console.log('Fullscreen initial state:', isFullscreenInitial);
    if (isFullscreenInitial.mHasFull || isFullscreenInitial.cHasFull || isFullscreenInitial.lbl !== '⤢' || isFullscreenInitial.title !== 'Maximizar Pantalla Completa') {
      throw new Error('CRM profile did not open in floating mode by default!');
    }

    // Toggle fullscreen
    await page.evaluate(() => toggleCrmProfileFullscreen());
    await page.waitForTimeout(300);

    const isFullscreenToggled = await page.evaluate(() => {
      const m = document.getElementById('modal-crm-profile');
      const c = m.querySelector('.disclaimer-modal-content');
      const lbl = document.getElementById('lbl-crm-fullscreen')?.textContent;
      const btn = document.getElementById('btn-crm-profile-fullscreen')?.title;
      return {
        mHasFull: m.classList.contains('is-fullscreen'),
        cHasFull: c.classList.contains('is-fullscreen'),
        lbl,
        title: btn
      };
    });
    console.log('Fullscreen toggled state:', isFullscreenToggled);
    if (!isFullscreenToggled.mHasFull || !isFullscreenToggled.cHasFull || isFullscreenToggled.lbl !== '⤡' || isFullscreenToggled.title !== 'Restaurar Tamaño') {
      throw new Error('toggleCrmProfileFullscreen failed to switch to fullscreen!');
    }

    // Restore back to floating mode
    await page.evaluate(() => toggleCrmProfileFullscreen());
    await page.waitForTimeout(200);

    // Switch to docs tab
    await page.evaluate(() => switchCrmProfileTab('docs'));
    await page.waitForTimeout(300);

    // Verify pencil button exists and invokes openCrmEditGastoModal
    const pencilBtn = await page.$('#crm-prof-full-docs-list button[title="Editar Gasto"]');
    if (!pencilBtn) {
      throw new Error('Pencil button not found in expense row inside CRM profile docs tab!');
    }
    const pencilOnclick = await pencilBtn.getAttribute('onclick');
    console.log('Pencil button onclick:', pencilOnclick);
    if (!pencilOnclick.includes('openCrmEditGastoModal')) {
      throw new Error(`Pencil button onclick does not invoke openCrmEditGastoModal: ${pencilOnclick}`);
    }

    // Click pencil button to open in-situ expense edit modal
    await pencilBtn.click();
    await page.waitForTimeout(400);

    // Check modal-crm-edit-gasto overlay & content card bounding box
    const editGastoModal = await page.$('#modal-crm-edit-gasto');
    const editGastoBox = await editGastoModal.boundingBox();
    const editGastoContent = await page.$('#modal-crm-edit-gasto .disclaimer-modal-content');
    const editGastoContentBox = await editGastoContent.boundingBox();

    console.log('modal-crm-edit-gasto overlay dimensions:', editGastoBox);
    console.log('modal-crm-edit-gasto content card dimensions:', editGastoContentBox);

    if (!editGastoBox || editGastoBox.width !== viewport.width || editGastoBox.height !== viewport.height || editGastoBox.y !== 0) {
      throw new Error(`modal-crm-edit-gasto is NOT a full viewport fixed overlay! Got: ${JSON.stringify(editGastoBox)}`);
    }

    if (!editGastoContentBox || editGastoContentBox.width <= 0 || editGastoContentBox.height <= 0 || editGastoContentBox.y < 0 || (editGastoContentBox.y + 50) > viewport.height) {
      throw new Error(`modal-crm-edit-gasto content card is offscreen! Got: ${JSON.stringify(editGastoContentBox)}`);
    }

    const editGastoState = await page.evaluate(() => {
      const m = document.getElementById('modal-crm-edit-gasto');
      const concept = document.getElementById('crm-edit-gasto-concepto')?.value;
      const base = document.getElementById('crm-edit-gasto-base')?.value;
      const iva = document.getElementById('crm-edit-gasto-iva')?.value;
      return {
        display: window.getComputedStyle(m).display,
        concept,
        base,
        iva
      };
    });
    console.log('modal-crm-edit-gasto form state:', editGastoState);
    if (editGastoState.display === 'none' || !editGastoState.concept.includes('Licencia Servidor') || parseFloat(editGastoState.base) !== 200) {
      throw new Error('modal-crm-edit-gasto was not correctly displayed or populated!');
    }

    // Test Escape key closes edit gasto modal first without closing crm profile
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    const escCheck = await page.evaluate(() => {
      const mEdit = document.getElementById('modal-crm-edit-gasto');
      const mProf = document.getElementById('modal-crm-profile');
      return {
        mEditDisplay: window.getComputedStyle(mEdit).display,
        mProfDisplay: window.getComputedStyle(mProf).display
      };
    });
    console.log('After Escape key press:', escCheck);
    if (escCheck.mEditDisplay !== 'none' || escCheck.mProfDisplay === 'none') {
      throw new Error('Escape key did not cleanly close modal-crm-edit-gasto while preserving modal-crm-profile!');
    }

    // Reopen modal to test saving
    await pencilBtn.click();
    await page.waitForTimeout(400);

    // Modify concept and base and save

    await page.evaluate(async () => {
      document.getElementById('crm-edit-gasto-concepto').value = 'Licencia Servidor Anual Actualizada';
      document.getElementById('crm-edit-gasto-base').value = '300';
      await saveCrmEditGasto();
    });
    await page.waitForTimeout(500);

    // Verify edit gasto modal is closed and CRM Profile is still open
    const postSaveState = await page.evaluate(() => {
      const mEdit = document.getElementById('modal-crm-edit-gasto');
      const mProf = document.getElementById('modal-crm-profile');
      const docsListHtml = document.getElementById('crm-prof-full-docs-list')?.innerHTML || '';
      return {
        mEditDisplay: window.getComputedStyle(mEdit).display,
        mProfDisplay: window.getComputedStyle(mProf).display,
        hasUpdatedDoc: docsListHtml.includes('Licencia Servidor Anual Actualizada'),
        hasUpdatedTotal: docsListHtml.includes('363') // 300 + 21% = 363.00
      };
    });
    console.log('Post-save state:', postSaveState);
    if (postSaveState.mEditDisplay !== 'none') {
      throw new Error('modal-crm-edit-gasto did not close after save!');
    }
    if (postSaveState.mProfDisplay === 'none') {
      throw new Error('modal-crm-profile was unexpectedly closed!');
    }
    if (!postSaveState.hasUpdatedDoc || !postSaveState.hasUpdatedTotal) {
      throw new Error('CRM profile docs tab did not refresh with the updated values (363.00 €)!');
    }

    // Close CRM profile modal
    await page.evaluate(() => closeCrmProfileModal());
    await page.waitForTimeout(300);

    const finalProfDisplay = await page.evaluate(() => {
      const mProf = document.getElementById('modal-crm-profile');
      return window.getComputedStyle(mProf).display;
    });
    console.log('Final profile display:', finalProfDisplay);
    if (finalProfDisplay !== 'none') {
      throw new Error('modal-crm-profile did not close properly!');
    }

    console.log(`PASS: ${name} verified successfully at ${viewport.width}x${viewport.height}`);
    await page.close();
  }

  // 1. AUTOGEST V2 - Desktop & Mobile
  await testView('../www/v2.html', { width: 1280, height: 800 }, 'AUTOGEST V2 (v2.html Desktop)');
  await testView('../www/v2.html', { width: 375, height: 812 }, 'AUTOGEST V2 (v2.html Mobile)');

  // 2. AUTOGEST V2 - index.html Desktop & Mobile
  await testView('../www/index.html', { width: 1280, height: 800 }, 'AUTOGEST V2 (index.html Desktop)');
  await testView('../www/index.html', { width: 375, height: 812 }, 'AUTOGEST V2 (index.html Mobile)');

  await browser.close();
  console.log('\n ALL E2E FLY-CHECK TESTS PASSED WITH 100% SUCCESS!');
  process.exit(0);
})().catch(err => {
  console.error('\n❌ E2E TEST FAILED:', err);
  process.exit(1);
});
