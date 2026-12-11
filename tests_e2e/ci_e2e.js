const path = require('path');
const { launchBrowser } = require('./playwright_loader');

async function runE2ETests() {
  console.log('\n======================================================');
  console.log('📱💻 CAPA 4: PRUEBAS END-TO-END MULTI-VIEWPORT (DOM Real)');
  console.log('======================================================');

  const browser = await launchBrowser();
  let allPassed = true;

  async function testView(filePath, viewport, name) {
    console.log(`\n--- Testeando ${name} en resolución ${viewport.width}x${viewport.height} ---`);
    const page = await browser.newPage({ viewport });
    const e2eErrors = [];
    page.on('console', msg => {
      const txt = msg.text();
      if (
        msg.type() === 'error' &&
        !txt.includes('SecurityError: Failed to get ServiceWorkerRegistration') &&
        !txt.includes('No estamos en entorno nativo') &&
        !txt.includes('Failed to load resource') &&
        !txt.includes('net::ERR_')
      ) {
        e2eErrors.push(`[Console error] ${txt}`);
      }
    });
    page.on('pageerror', err => {
      const msg = err.message || String(err);
      if (
        !msg.includes('ServiceWorkerRegistration') &&
        !msg.includes('No estamos en entorno nativo')
      ) {
        e2eErrors.push(`[PageError] ${msg}`);
      }
    });
    const url = 'file:///' + path.resolve(__dirname, '..', 'www', filePath).replace(/\\/g, '/');
    await page.goto(url);

    await page.waitForFunction(() => {
      const s = document.getElementById('app-splash');
      return !s || getComputedStyle(s).display === 'none';
    }, { timeout: 10000 });
    await page.waitForTimeout(650);
    await page.evaluate(async () => {
      if (typeof initDB === 'function') await initDB();
      if (typeof closeDisclaimer === 'function') closeDisclaimer();
      const bModal = document.getElementById('modal-backup-permission');
      if (bModal) { bModal.classList.remove('active'); bModal.style.display = 'none'; }
      if (typeof setEntryScreenMode === 'function') setEntryScreenMode(false);
      if (typeof goToMenuDirect === 'function') goToMenuDirect();
      document.querySelectorAll('.v2-header, .v2-bottom-nav').forEach(el => {
        if (el.style.display === 'none') el.style.display = '';
      });
    });
    await page.waitForTimeout(200);

    // 1. Verificar Menú de Acción Rápida V3 (+ Nuevo) y disposición responsive
    const quickBtnBox = await page.$eval('#btn-v3-quick-new', el => {
      const rect = el.getBoundingClientRect();
      return { width: Math.round(rect.width), height: Math.round(rect.height), right: Math.round(rect.right) };
    });
    if (quickBtnBox.width <= 0 || quickBtnBox.height <= 0 || quickBtnBox.right > viewport.width + 2) {
      throw new Error(`Botón #btn-v3-quick-new fuera de límites o invisible: ${JSON.stringify(quickBtnBox)}`);
    }
    await page.click('#btn-v3-quick-new');
    await page.waitForTimeout(150);
    const quickItems = await page.$$eval('#v3-quick-new-menu .v3-quick-item', btns => btns.map(b => b.textContent.trim().replace(/\s+/g, ' ')));
    if (!quickItems.some(b => b.includes('Presupuesto')) || !quickItems.some(b => b.includes('Factura')) || !quickItems.some(b => b.includes('Gasto'))) {
      throw new Error(`Menú rápido V3 corrupto: ${JSON.stringify(quickItems)}`);
    }
    const quickMenuBox = await page.$eval('#v3-quick-new-menu', el => {
      const rect = el.getBoundingClientRect();
      return { width: Math.round(rect.width), height: Math.round(rect.height), right: Math.round(rect.right) };
    });
    if (quickMenuBox.width <= 0 || quickMenuBox.height <= 0 || quickMenuBox.right > viewport.width + 2) {
      throw new Error(`Menú #v3-quick-new-menu desborda o no es visible: ${JSON.stringify(quickMenuBox)}`);
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    console.log(`✅ Menú rápido V3 (+ Nuevo ${quickBtnBox.width}x${quickBtnBox.height}px, menú ${quickMenuBox.width}x${quickMenuBox.height}px) verificado.`);

    // 2. Insertar proveedor y gasto de prueba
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

    // 3. Abrir Ficha CRM de Proveedor Tech SL
    await page.evaluate(async () => {
      if (typeof openCrmProfile === 'function') {
        await openCrmProfile(5501, 'proveedor', false);
      }
    });
    await page.waitForTimeout(400);

    // Comprobar visibilidad y dimensiones de #modal-crm-profile
    const modalProfileBox = await page.$eval('#modal-crm-profile', el => {
      const rect = el.getBoundingClientRect();
      return { width: Math.round(rect.width), height: Math.round(rect.height) };
    });
    if (modalProfileBox.width <= 0 || modalProfileBox.height <= 0) {
      throw new Error('Ficha CRM modal no es visible en el DOM');
    }

    // Toggle pantalla completa
    await page.evaluate(() => {
      if (typeof toggleCrmProfileFullscreen === 'function') toggleCrmProfileFullscreen();
    });
    await page.waitForTimeout(200);

    // Restaurar modo flotante
    await page.evaluate(() => {
      if (typeof toggleCrmProfileFullscreen === 'function') toggleCrmProfileFullscreen();
    });
    await page.waitForTimeout(200);

    // Cambiar a pestaña de documentos/gastos
    await page.evaluate(() => {
      if (typeof switchCrmProfileTab === 'function') switchCrmProfileTab('docs');
    });
    await page.waitForTimeout(300);

    // 4. Testear Modal Emergente de Edición Rápida de Gastos In Situ
    const pencilBtn = await page.$('#crm-prof-full-docs-list button[title="Editar Gasto"]');
    if (!pencilBtn) {
      throw new Error('Botón de edición rápida (lápiz) no encontrado en fila de gasto del CRM');
    }
    await pencilBtn.click();
    await page.waitForTimeout(400);

    // Bounding Box del modal de edición
    const editModalOverlayBox = await page.$eval('#modal-crm-edit-gasto', el => {
      const rect = el.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: Math.round(rect.width), height: Math.round(rect.height) };
    });

    const editModalContentBox = await page.$eval('#modal-crm-edit-gasto .disclaimer-modal-content', el => {
      const rect = el.getBoundingClientRect();
      return { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) };
    });

    if (editModalOverlayBox.width !== viewport.width || editModalOverlayBox.height !== viewport.height || editModalOverlayBox.y !== 0) {
      throw new Error(`modal-crm-edit-gasto no cubre la pantalla completa como overlay fijo: ${JSON.stringify(editModalOverlayBox)}`);
    }

    if (editModalContentBox.width <= 0 || editModalContentBox.height <= 0 || editModalContentBox.y < 0) {
      throw new Error(`Contenido de edición fuera de los límites de pantalla: ${JSON.stringify(editModalContentBox)}`);
    }

    console.log(`✅ Modal emergente de gasto centrado en pantalla: ${editModalContentBox.width}x${editModalContentBox.height} px`);

    // 5. Testear tecla Escape / Hardware Back: debe cerrar el modal de gasto sin cerrar la ficha CRM
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    const backCheck = await page.evaluate(() => {
      const mEdit = document.getElementById('modal-crm-edit-gasto');
      const mProf = document.getElementById('modal-crm-profile');
      return {
        mEditDisplay: window.getComputedStyle(mEdit).display,
        mProfDisplay: window.getComputedStyle(mProf).display
      };
    });

    if (backCheck.mEditDisplay !== 'none' || backCheck.mProfDisplay === 'none') {
      throw new Error('Tecla Escape no gestionó la jerarquía de modales correctamente');
    }

    // Reabrir modal y guardar cambios para verificar reactividad de la UI
    await pencilBtn.click();
    await page.waitForTimeout(400);

    await page.evaluate(async () => {
      document.getElementById('crm-edit-gasto-concepto').value = 'Licencia Servidor Anual Actualizada';
      document.getElementById('crm-edit-gasto-base').value = '300';
      await saveCrmEditGasto();
    });
    await page.waitForTimeout(400);

    const postSave = await page.evaluate(() => {
      const docsHtml = document.getElementById('crm-prof-full-docs-list')?.innerHTML || '';
      return {
        hasDoc: docsHtml.includes('Licencia Servidor Anual Actualizada'),
        hasTotal: docsHtml.includes('363')
      };
    });

    if (!postSave.hasDoc || !postSave.hasTotal) {
      throw new Error('La lista de documentos no se refrescó con el gasto editado (363.00 €)');
    }

    console.log('✅ Edición in situ y reactividad de ficha CRM verificadas con éxito.');

    // 6. Testear panel del Modelo 111 y bloque anual del Modelo 190
    await page.evaluate(async () => {
      // Insertar gasto profesional con retención IRPF en IndexedDB
      if (typeof saveGastoToDB === 'function') {
        await saveGastoToDB({
          id: 9901,
          proveedor: 'Abogado Laboralista',
          nif: 'A12345678',
          concepto: 'Asesoría Jurídica Anual',
          fecha: '2026-03-10',
          categoria: 'servicios',
          base: 1000,
          ivaRate: 21,
          ivaAmt: 210,
          irpfRate: 15,
          irpfAmt: 150,
          total: 1060,
          status: 'pagado',
          timestamp: Date.now()
        });
      }

      // Activar la vista fiscal / contabilidad según sea v2 o index
      if (typeof switchV2Hub === 'function') {
        await switchV2Hub('hub-fiscal', 'fiscal-modelos');
      } else {
        const vc = document.getElementById('view-contabilidad');
        if (vc) {
          vc.style.display = 'block';
          vc.classList.add('active');
        }
      }

      // Establecer año 2026 y refrescar contabilidad con los datos de IndexedDB
      const selYear = document.getElementById('tax-year');
      if (selYear) {
        selYear.value = '2026';
      }
      if (typeof renderContabilidad === 'function') {
        await renderContabilidad();
      }

      if (typeof openTaxModelPane === 'function') {
        openTaxModelPane('m111', 'calc');
      } else {
        const pane = document.getElementById('tax-pane-m111');
        if (pane) pane.style.display = 'block';
      }
    });
    await page.waitForTimeout(600);

    const m190CardBox = await page.$eval('#card-m190-annual', el => {
      const rect = el.getBoundingClientRect();
      return { width: Math.round(rect.width), height: Math.round(rect.height) };
    });
    if (m190CardBox.width <= 0 || m190CardBox.height <= 0) {
      throw new Error('#card-m190-annual no es visible o tiene dimensiones nulas');
    }

    const m190TbodyContent = await page.$eval('#m190-perceptores-tbody', el => el.innerHTML);
    if (!m190TbodyContent.includes('Abogado Laboralista') || !m190TbodyContent.includes('Clave G.01')) {
      throw new Error(`Tabla de perceptores M190 no renderizó los datos del profesional: ${m190TbodyContent}`);
    }
    console.log(`✅ Bloque anual Modelo 190 verificado en DOM real (${m190CardBox.width}x${m190CardBox.height} px).`);

    // 7. Testear Motor de Recargo de Equivalencia [W-12] y Nota Wizard [P-15]
    const recargoCheck = await page.evaluate(async () => {
      // Activar recargoEquivalencia en perfil activo usando saveProfile y refrescar M303
      const prof = typeof getProfile === 'function' ? getProfile() : {};
      prof.recargoEquivalencia = true;
      if (typeof saveProfile === 'function') {
        saveProfile(prof);
      } else {
        localStorage.setItem('autogest_profile_legacy', JSON.stringify(prof));
        localStorage.setItem('autogest_profile', JSON.stringify(prof));
      }

      if (typeof renderContabilidad === 'function') {
        await renderContabilidad();
      }
      if (typeof openTaxModelPane === 'function') {
        openTaxModelPane('m303', 'calc');
      } else {
        const pane = document.getElementById('tax-pane-m303');
        if (pane) pane.style.display = 'block';
      }
      if (typeof syncRecargoEquivalenciaUI === 'function') {
        syncRecargoEquivalenciaUI(true);
      }
      if (typeof recalcModelo303 === 'function') {
        recalcModelo303();
      }
      const c28Val = document.getElementById('m303-c28') ? document.getElementById('m303-c28').value : '';
      const c29Val = document.getElementById('m303-c29') ? document.getElementById('m303-c29').value : '';
      const c71Text = document.getElementById('m303-c71') ? document.getElementById('m303-c71').textContent.trim() : '';

      const bannerEl = document.getElementById('m303-recargo-equivalencia-banner');
      const bannerRect = bannerEl ? bannerEl.getBoundingClientRect() : { width: 0, height: 0 };

      // Abrir vista de Gastos y verificar #g-recargo-wrap
      if (typeof goToGastos === 'function') {
        await goToGastos();
      }
      const gWrapEl = document.getElementById('g-recargo-wrap');
      const gWrapRect = gWrapEl ? gWrapEl.getBoundingClientRect() : { width: 0, height: 0 };

      return {
        bannerWidth: Math.round(bannerRect.width),
        bannerHeight: Math.round(bannerRect.height),
        gWrapWidth: Math.round(gWrapRect.width),
        gWrapHeight: Math.round(gWrapRect.height),
        c28Val,
        c29Val,
        c71Text,
        hasCfgToggle: !!document.getElementById('cfg-recargo-equivalencia'),
        hasWizToggle: !!document.getElementById('wiz-recargo-equivalencia'),
        hasWizNotaP15: !!document.getElementById('wizard-nota-estimacion-directa')
      };
    });

    if (recargoCheck.bannerWidth <= 0 || recargoCheck.bannerHeight <= 0) {
      throw new Error(`#m303-recargo-equivalencia-banner no es visible (${recargoCheck.bannerWidth}x${recargoCheck.bannerHeight})`);
    }
    if (parseFloat(recargoCheck.c28Val) !== 0 || parseFloat(recargoCheck.c29Val) !== 0 || recargoCheck.c71Text !== '0,00 €') {
      throw new Error(`Casillas M303 en R.E. deben ser 0 (c28: ${recargoCheck.c28Val}, c29: ${recargoCheck.c29Val}, c71: ${recargoCheck.c71Text})`);
    }
    if (recargoCheck.gWrapWidth <= 0 || recargoCheck.gWrapHeight <= 0) {
      throw new Error(`#g-recargo-wrap no es visible en formulario de Gastos (${recargoCheck.gWrapWidth}x${recargoCheck.gWrapHeight})`);
    }
    if (!recargoCheck.hasCfgToggle || !recargoCheck.hasWizToggle || !recargoCheck.hasWizNotaP15) {
      throw new Error('Faltan controles DOM de Recargo de Equivalencia o Nota P-15 en Ajustes/Wizard');
    }
    console.log(`✅ Recargo de Equivalencia [W-12] verificado (Banner M303: ${recargoCheck.bannerWidth}x${recargoCheck.bannerHeight} px, Gasto Recargo: ${recargoCheck.gWrapWidth}x${recargoCheck.gWrapHeight} px).`);

    // 8. Testear Integridad Veri*Factu [W-03]: Sin sellado silencioso al arranque + Panel Seguridad + Sellado manual explícito
    await page.evaluate(async () => {
      if (typeof forceSaveToDB === 'function') {
        await forceSaveToDB({
          id: 88001,
          type: 'factura',
          num: 'PRE-2024-01',
          fecha: '10/11/2024',
          bruto: 100,
          ivaAmt: 21,
          total: 121
        });
      }
      if (typeof saveToDB === 'function') {
        await saveToDB({
          type: 'factura',
          num: 'SIF-2026-01',
          fecha: '15/03/2026',
          bruto: 200,
          ivaAmt: 42,
          total: 242
        });
      }
      // Cerrar modales/disclaimers abiertos de arranque o pasos previos para interactuar con Ajustes > Seguridad
      if (typeof closeDisclaimer === 'function') {
        closeDisclaimer();
      }
      if (typeof closeCrmProfileModal === 'function') {
        closeCrmProfileModal();
      }
      document.querySelectorAll('.disclaimer-modal-overlay.active').forEach(el => el.classList.remove('active'));
      // Reiniciar conexión DB para confirmar que openDB() NO sella automáticamente PRE-2024-01
      if (typeof openDB === 'function') {
        await openDB();
      }
      if (typeof goToConfig === 'function') {
        goToConfig('seguridad');
      } else if (typeof switchConfigTab === 'function') {
        switchConfigTab('seguridad');
      }
      if (typeof renderSifIntegrityPanel === 'function') {
        await renderSifIntegrityPanel();
      }
    });
    await page.waitForTimeout(350);

    const sifPreState = await page.evaluate(async () => {
      const docs = typeof getAllFromDB === 'function' ? await getAllFromDB() : [];
      const legacyDoc = docs.find(d => d.num === 'PRE-2024-01');
      const card = document.getElementById('card-sif-integrity');
      const sealBtn = document.getElementById('btn-sif-manual-seal');
      const badge = document.getElementById('sif-integrity-status-badge');
      const cardRect = card ? card.getBoundingClientRect() : { width: 0, height: 0 };
      const sealRect = sealBtn ? sealBtn.getBoundingClientRect() : { width: 0, height: 0 };
      return {
        legacyStillUnsigned: Boolean(legacyDoc && !legacyDoc.hash),
        cardWidth: Math.round(cardRect.width),
        cardHeight: Math.round(cardRect.height),
        sealWidth: Math.round(sealRect.width),
        sealHeight: Math.round(sealRect.height),
        signedCount: document.getElementById('sif-signed-count')?.textContent?.trim(),
        legacyCount: document.getElementById('sif-legacy-count')?.textContent?.trim(),
        badgeText: badge ? badge.textContent.trim() : '',
        cardRight: cardRect.right
      };
    });

    if (!sifPreState.legacyStillUnsigned) {
      throw new Error('Regresión RD 1007/2023: openDB() o el arranque selló automáticamente la factura histórica PRE-2024-01');
    }
    if (sifPreState.cardWidth <= 0 || sifPreState.cardHeight <= 0 || sifPreState.sealWidth <= 0 || sifPreState.sealHeight <= 0) {
      throw new Error(`Tarjeta SIF o botón manual no visible en Seguridad: ${JSON.stringify(sifPreState)}`);
    }
    if (viewport.width <= 480 && sifPreState.cardRight > viewport.width + 2) {
      throw new Error(`Tarjeta #card-sif-integrity desborda viewport móvil (${sifPreState.cardRight} > ${viewport.width})`);
    }
    if (Number(sifPreState.legacyCount) < 1 || Number(sifPreState.signedCount) < 1) {
      throw new Error(`Contadores SIF incorrectos antes de sellar: ${JSON.stringify(sifPreState)}`);
    }

    // Probar clic real en el botón manual con diálogo de confirmación explícito
    const dialogsSeen = [];
    const onDialog = async (dialog) => {
      dialogsSeen.push({ type: dialog.type(), message: dialog.message() });
      await dialog.accept();
    };
    page.on('dialog', onDialog);
    await page.click('#btn-sif-manual-seal');
    await page.waitForTimeout(450);
    page.off('dialog', onDialog);

    const sifPostState = await page.evaluate(async () => {
      const docs = typeof getAllFromDB === 'function' ? await getAllFromDB() : [];
      const facturas = docs.filter(d => d.type === 'factura');
      const legacyNow = facturas.find(d => d.num === 'PRE-2024-01');
      const sealBtn = document.getElementById('btn-sif-manual-seal');
      const sealStyle = sealBtn ? window.getComputedStyle(sealBtn).display : 'none';
      const prof = typeof getProfile === 'function' ? getProfile() : {};
      const chainAudit = typeof verifySifChain === 'function' ? await verifySifChain(facturas, prof) : { isValid: false };
      return {
        hasHashNow: Boolean(legacyNow && legacyNow.hash && legacyNow.hash.length === 64),
        sealDisplayAfter: sealStyle,
        legacyCountAfter: document.getElementById('sif-legacy-count')?.textContent?.trim(),
        badgeAfter: document.getElementById('sif-integrity-status-badge')?.textContent?.trim(),
        chainIsValid: chainAudit.isValid
      };
    });

    if (!dialogsSeen.some(d => d.type === 'confirm')) {
      throw new Error('El sellado manual SIF no mostró diálogo de confirmación explícita al usuario');
    }
    if (!sifPostState.hasHashNow || !sifPostState.chainIsValid || Number(sifPostState.legacyCountAfter) !== 0 || sifPostState.sealDisplayAfter !== 'none') {
      throw new Error(`Sellado manual SIF inconsistente tras confirmar: ${JSON.stringify(sifPostState)}`);
    }
    console.log(`✅ Panel Veri*Factu [W-03] verificado (Tarjeta: ${sifPreState.cardWidth}x${sifPreState.cardHeight} px, Botón sellado: ${sifPreState.sealWidth}x${sifPreState.sealHeight} px).`);

    // 7. E2E Multi-Viewport: Selector Operación Fiscal en Gastos (UE/ISP), Modelo 309 (R.E.) y Suite Sociedades SL (M202/M200/M123)
    const opToggleState = await page.evaluate(() => {
      const opSel = document.getElementById('g-operacion-tipo');
      const ivaSel = document.getElementById('g-iva');
      if (!opSel || !ivaSel) return { ok: false, reason: 'Faltan controles #g-operacion-tipo / #g-iva' };
      opSel.value = 'intracomunitaria';
      if (typeof onGastoOperacionTipoChange === 'function') onGastoOperacionTipoChange();
      const lockedZero = ivaSel.value === '0' && ivaSel.disabled === true;
      const autoVisible = document.getElementById('g-auto-iva-wrap')?.style.display !== 'none';
      const hintVisible = document.getElementById('g-operacion-hint')?.style.display !== 'none';
      if (typeof cancelarEdicionGasto === 'function') cancelarEdicionGasto();
      const restored = !ivaSel.disabled && opSel.value === 'interior';
      return { ok: lockedZero && autoVisible && hintVisible && restored, lockedZero, autoVisible, hintVisible, restored };
    });
    if (!opToggleState.ok) {
      throw new Error(`Selector operación fiscal UE/ISP falló en UI: ${JSON.stringify(opToggleState)}`);
    }

    // 7.b Perfil Sociedad Limitada: debe ocultar M130 y mostrar M202, M200 y M123 con dimensiones visibles
    const sociedadUi = await page.evaluate(async () => {
      const origProf = typeof getProfile === 'function' ? getProfile() : {};
      const backupProf = JSON.parse(JSON.stringify(origProf));

      const ensureTaxPeriod2026Q1 = () => {
        const selYearEl = document.getElementById('tax-year');
        if (selYearEl) {
          if (!Array.from(selYearEl.options).some(o => o.value === '2026')) {
            const opt = document.createElement('option');
            opt.value = '2026';
            opt.textContent = '2026';
            selYearEl.appendChild(opt);
          }
          selYearEl.value = '2026';
        }
        const selQEl = document.getElementById('tax-quarter');
        if (selQEl) selQEl.value = '1';
      };

      const navigateToFiscalModels = async () => {
        if (typeof switchV2Hub === 'function') {
          await switchV2Hub('hub-fiscal', 'fiscal-modelos');
        } else if (typeof goToContabilidad === 'function') {
          await goToContabilidad();
        } else {
          if (typeof hideAllViews === 'function') hideAllViews();
          const vc = document.getElementById('view-contabilidad');
          if (vc) {
            vc.style.display = 'block';
            vc.classList.add('active');
          }
        }
        ensureTaxPeriod2026Q1();
        if (typeof renderContabilidad === 'function') await renderContabilidad();
        ensureTaxPeriod2026Q1();
        if (typeof renderFiscalDetails === 'function') await renderFiscalDetails();
      };

      const waitAnim = () => new Promise(r => setTimeout(r, 320));

      try {
        const slProf = Object.assign({}, origProf, {
          entityType: 'sociedad',
          sociedadTaxMode: 'micro_21_22',
          sociedadM202Modalidad: 'art40_2',
          sociedadUltimaCuota200: 10000
        });
        saveProfile(slProf);
        if (typeof goToConfig === 'function') await goToConfig('empresa');
        await waitAnim();
        const cfgSocBoxRect = document.getElementById('cfg-sociedad-fiscal-box')?.getBoundingClientRect();

        await navigateToFiscalModels();
        await waitAnim();

        const hasM130 = Boolean(document.querySelector('.tax-model-card[data-model="m130"]'));
        const card202 = document.querySelector('.tax-model-card[data-model="m202"]')?.getBoundingClientRect();
        const card200 = document.querySelector('.tax-model-card[data-model="m200"]')?.getBoundingClientRect();
        const card123 = document.querySelector('.tax-model-card[data-model="m123"]')?.getBoundingClientRect();

        if (typeof openTaxModelPane === 'function') openTaxModelPane('m200', 'calc');
        await waitAnim();
        const pane200Rect = document.getElementById('tax-pane-m200')?.getBoundingClientRect();
        const docScrollW200 = document.documentElement.scrollWidth;
        if (typeof switchModelSubView === 'function') switchModelSubView('m200', 'guia');
        const guide200Text = document.getElementById('tax-pane-guide-m200')?.textContent || '';

        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        // Probar Modelo 309 en perfil Recargo de Equivalencia con gasto UE en el trimestre 2026-1T
        await saveGastoToDB({
          id: 9981,
          fecha: '2026-03-10',
          proveedor: 'Meta Ireland UE',
          nif: 'IE9692928F',
          concepto: 'Publicidad UE',
          categoria: 'servicios',
          base: 100,
          ivaRate: 0,
          ivaAmt: 0,
          operacionTipo: 'intracomunitaria',
          autoIvaRate: 21,
          total: 100,
          status: 'pagado',
          timestamp: Date.now()
        });
        const reProf = Object.assign({}, origProf, { entityType: 'autonomo', recargoEquivalencia: true });
        saveProfile(reProf);
        await navigateToFiscalModels();
        await waitAnim();
        const card309 = document.querySelector('.tax-model-card[data-model="m309"]')?.getBoundingClientRect();
        if (typeof openTaxModelPane === 'function') openTaxModelPane('m309', 'calc');
        await waitAnim();
        const pane309Rect = document.getElementById('tax-pane-m309')?.getBoundingClientRect();
        const docScrollW309 = document.documentElement.scrollWidth;
        const m309Res = document.getElementById('m309-resultado')?.textContent?.trim() || '';
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();
        if (typeof deleteGastoFromDB === 'function') await deleteGastoFromDB(9981);

        return {
          cfgSocBoxW: cfgSocBoxRect ? Math.round(cfgSocBoxRect.width) : 0,
          cfgSocBoxH: cfgSocBoxRect ? Math.round(cfgSocBoxRect.height) : 0,
          hasM130,
          card202W: card202 ? Math.round(card202.width) : 0,
          card202H: card202 ? Math.round(card202.height) : 0,
          card200W: card200 ? Math.round(card200.width) : 0,
          card200H: card200 ? Math.round(card200.height) : 0,
          card123W: card123 ? Math.round(card123.width) : 0,
          card123H: card123 ? Math.round(card123.height) : 0,
          pane200W: pane200Rect ? Math.round(pane200Rect.width) : 0,
          pane200H: pane200Rect ? Math.round(pane200Rect.height) : 0,
          pane200Right: pane200Rect ? Math.round(pane200Rect.right) : 0,
          docScrollW200,
          hasGuide552: guide200Text.includes('552'),
          card309W: card309 ? Math.round(card309.width) : 0,
          card309H: card309 ? Math.round(card309.height) : 0,
          pane309W: pane309Rect ? Math.round(pane309Rect.width) : 0,
          pane309H: pane309Rect ? Math.round(pane309Rect.height) : 0,
          pane309Right: pane309Rect ? Math.round(pane309Rect.right) : 0,
          docScrollW309,
          m309Res
        };
      } finally {
        try { if (typeof deleteGastoFromDB === 'function') await deleteGastoFromDB(9981); } catch (e) {}
        saveProfile(backupProf);
        if (typeof applyProfileUITheme === 'function') applyProfileUITheme();
        if (typeof renderFiscalDetails === 'function') await renderFiscalDetails();
      }
    });

    if (sociedadUi.cfgSocBoxW <= 0 || sociedadUi.cfgSocBoxH <= 0) {
      throw new Error(`Bloque #cfg-sociedad-fiscal-box invisible en Configuracion SL: ${JSON.stringify(sociedadUi)}`);
    }
    if (sociedadUi.hasM130) {
      throw new Error('En perfil Sociedad Limitada no debe renderizarse tarjeta del Modelo 130');
    }
    if (sociedadUi.card202W <= 0 || sociedadUi.card200W <= 0 || sociedadUi.card123W <= 0 || sociedadUi.pane200W <= 0 || !sociedadUi.hasGuide552) {
      throw new Error(`Tarjetas/paneles SL incompletos: ${JSON.stringify(sociedadUi)}`);
    }
    if (sociedadUi.card309W <= 0 || sociedadUi.pane309W <= 0 || sociedadUi.pane309H <= 0 || !/21[.,]00/.test(sociedadUi.m309Res)) {
      throw new Error(`Modelo 309 en Recargo Equivalencia con factura UE falló: ${JSON.stringify(sociedadUi)}`);
    }
    if (viewport.width <= 480 && (sociedadUi.pane200Right > viewport.width + 2 || sociedadUi.pane309Right > viewport.width + 2 || sociedadUi.docScrollW200 > viewport.width || sociedadUi.docScrollW309 > viewport.width)) {
      throw new Error(`Pane SL/M309 desborda ancho móvil (M200 right=${sociedadUi.pane200Right} scrollW=${sociedadUi.docScrollW200}, M309 right=${sociedadUi.pane309Right} scrollW=${sociedadUi.docScrollW309}, vw=${viewport.width})`);
    }
    console.log(`✅ Modelos Especiales E2E verificados (${viewport.width}x${viewport.height}): cfgSocBox=${sociedadUi.cfgSocBoxW}x${sociedadUi.cfgSocBoxH}px, cards M202=${sociedadUi.card202W}x${sociedadUi.card202H}px M200=${sociedadUi.card200W}x${sociedadUi.card200H}px M123=${sociedadUi.card123W}x${sociedadUi.card123H}px M309=${sociedadUi.card309W}x${sociedadUi.card309H}px, M200 pane=${sociedadUi.pane200W}x${sociedadUi.pane200H}px (scrollW=${sociedadUi.docScrollW200}), M309 pane=${sociedadUi.pane309W}x${sociedadUi.pane309H}px (scrollW=${sociedadUi.docScrollW309}) = ${sociedadUi.m309Res}.`);

    // 8. E2E Multi-Viewport Fase 2: M131 (Módulos + Oculta M130), M347 (Cash >6.000€), M369 (OSS UE >10.000€), M184 (Comunidad Bienes)
    const fase2Ui = await page.evaluate(async () => {
      const origProf = typeof getProfile === 'function' ? getProfile() : {};
      const backupProf = JSON.parse(JSON.stringify(origProf));
      const waitAnim = () => new Promise(r => setTimeout(r, 340));

      const ensureTaxPeriod2026Q1 = () => {
        const selYearEl = document.getElementById('tax-year');
        if (selYearEl) {
          if (!Array.from(selYearEl.options).some(o => o.value === '2026')) {
            const opt = document.createElement('option');
            opt.value = '2026';
            opt.textContent = '2026';
            selYearEl.appendChild(opt);
          }
          selYearEl.value = '2026';
        }
        const selQEl = document.getElementById('tax-quarter');
        if (selQEl) selQEl.value = '1';
      };

      const navigateToFiscalModels = async () => {
        if (typeof switchV2Hub === 'function') {
          await switchV2Hub('hub-fiscal', 'fiscal-modelos');
        } else if (typeof goToContabilidad === 'function') {
          await goToContabilidad();
        } else {
          if (typeof hideAllViews === 'function') hideAllViews();
          const vc = document.getElementById('view-contabilidad');
          if (vc) {
            vc.style.display = 'block';
            vc.classList.add('active');
          }
        }
        ensureTaxPeriod2026Q1();
        if (typeof renderContabilidad === 'function') await renderContabilidad();
        ensureTaxPeriod2026Q1();
        if (typeof renderFiscalDetails === 'function') await renderFiscalDetails();
      };

      try {
        // Insertar facturas de prueba en IndexedDB para M347 (Efectivo 6.500 € -> Total 7.865 €) y M369 OSS (FR 11.000 € -> 20% = 2.200 €)
        if (typeof forceSaveToDB === 'function') {
          await forceSaveToDB({
            id: 9991,
            type: 'factura',
            num: 'F-2026-E2E-CASH',
            fecha: '12/02/2026',
            cliente: 'Mayorista Efectivo E2E',
            dni: 'B44556677',
            metodoPago: 'efectivo',
            partidas: [{ desc: 'Lote Mercancía', cant: 1, precio: 6500, iva: 21 }],
            timestamp: Date.now()
          });
          await forceSaveToDB({
            id: 9992,
            type: 'factura',
            num: 'F-2026-E2E-OSS',
            fecha: '18/02/2026',
            cliente: 'Marie Curie B2C FR',
            dni: 'FR-B2C-001',
            ossCountry: 'FR',
            isOssSale: true,
            partidas: [{ desc: 'Curso Digital OSS', cant: 1, precio: 11000, iva: 20 }],
            timestamp: Date.now()
          });
        }

        // 8.a Perfil Autónomo en Módulos (M131) + OSS activo (M369)
        const modProf = Object.assign({}, origProf, {
          entityType: 'autonomo',
          irpfRegime: 'modulos',
          modulosActivityKey: 'hosteleria_cafe',
          modulosRendimientoAnual: 20000,
          modulosAsalariados: 1,
          ossEnabled: true
        });
        saveProfile(modProf);
        if (typeof goToConfig === 'function') await goToConfig('empresa');
        await waitAnim();
        const cfgModBoxRect = document.getElementById('cfg-modulos-box')?.getBoundingClientRect();

        await navigateToFiscalModels();
        await waitAnim();
        const hasM130InMod = Boolean(document.querySelector('.tax-model-card[data-model="m130"]'));
        const card131 = document.querySelector('.tax-model-card[data-model="m131"]')?.getBoundingClientRect();
        const card347 = document.querySelector('.tax-model-card[data-model="m347"]')?.getBoundingClientRect();
        const card369 = document.querySelector('.tax-model-card[data-model="m369"]')?.getBoundingClientRect();

        if (typeof openTaxModelPane === 'function') openTaxModelPane('m131', 'calc');
        await waitAnim();
        const pane131Rect = document.getElementById('tax-pane-m131')?.getBoundingClientRect();
        const m131ResText = document.getElementById('m131-resultado')?.textContent?.trim() || '';
        const scrollW131 = document.documentElement.scrollWidth;
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        if (typeof openTaxModelPane === 'function') openTaxModelPane('m347', 'calc');
        await waitAnim();
        const pane347Rect = document.getElementById('tax-pane-m347')?.getBoundingClientRect();
        const m347MetalicoText = document.getElementById('m347-total-metalico')?.textContent?.trim() || '';
        const scrollW347 = document.documentElement.scrollWidth;
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        if (typeof openTaxModelPane === 'function') openTaxModelPane('m369', 'calc');
        await waitAnim();
        const pane369Rect = document.getElementById('tax-pane-m369')?.getBoundingClientRect();
        const m369ResText = document.getElementById('m369-resultado')?.textContent?.trim() || '';
        const scrollW369 = document.documentElement.scrollWidth;
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        // 8.b Perfil Comunidad de Bienes (Modelo 184)
        const cbProf = Object.assign({}, origProf, {
          entityType: 'comunidad_bienes',
          irpfRegime: 'directa',
          cbComuneros: [
            { id: 'c1', nombre: 'Comunero Alpha', nif: '12345678A', porcentaje: 60 },
            { id: 'c2', nombre: 'Comunero Beta', nif: '87654321B', porcentaje: 40 }
          ]
        });
        saveProfile(cbProf);
        if (typeof goToConfig === 'function') await goToConfig('empresa');
        await waitAnim();
        const cfgCbBoxRect = document.getElementById('cfg-cb-fiscal-box')?.getBoundingClientRect();

        await navigateToFiscalModels();
        await waitAnim();
        const card184 = document.querySelector('.tax-model-card[data-model="m184"]')?.getBoundingClientRect();
        if (typeof openTaxModelPane === 'function') openTaxModelPane('m184', 'calc');
        await waitAnim();
        const pane184Rect = document.getElementById('tax-pane-m184')?.getBoundingClientRect();
        const m184RowsCount = document.querySelectorAll('#m184-comuneros-body tr').length;
        const scrollW184 = document.documentElement.scrollWidth;
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        return {
          cfgModW: cfgModBoxRect ? Math.round(cfgModBoxRect.width) : 0,
          cfgModH: cfgModBoxRect ? Math.round(cfgModBoxRect.height) : 0,
          hasM130InMod,
          card131W: card131 ? Math.round(card131.width) : 0,
          card131H: card131 ? Math.round(card131.height) : 0,
          pane131W: pane131Rect ? Math.round(pane131Rect.width) : 0,
          pane131H: pane131Rect ? Math.round(pane131Rect.height) : 0,
          pane131Right: pane131Rect ? Math.round(pane131Rect.right) : 0,
          scrollW131,
          m131ResText,
          card347W: card347 ? Math.round(card347.width) : 0,
          card347H: card347 ? Math.round(card347.height) : 0,
          pane347W: pane347Rect ? Math.round(pane347Rect.width) : 0,
          pane347H: pane347Rect ? Math.round(pane347Rect.height) : 0,
          pane347Right: pane347Rect ? Math.round(pane347Rect.right) : 0,
          scrollW347,
          m347MetalicoText,
          card369W: card369 ? Math.round(card369.width) : 0,
          card369H: card369 ? Math.round(card369.height) : 0,
          pane369W: pane369Rect ? Math.round(pane369Rect.width) : 0,
          pane369H: pane369Rect ? Math.round(pane369Rect.height) : 0,
          pane369Right: pane369Rect ? Math.round(pane369Rect.right) : 0,
          scrollW369,
          m369ResText,
          cfgCbW: cfgCbBoxRect ? Math.round(cfgCbBoxRect.width) : 0,
          cfgCbH: cfgCbBoxRect ? Math.round(cfgCbBoxRect.height) : 0,
          card184W: card184 ? Math.round(card184.width) : 0,
          card184H: card184 ? Math.round(card184.height) : 0,
          pane184W: pane184Rect ? Math.round(pane184Rect.width) : 0,
          pane184H: pane184Rect ? Math.round(pane184Rect.height) : 0,
          pane184Right: pane184Rect ? Math.round(pane184Rect.right) : 0,
          scrollW184,
          m184RowsCount
        };
      } finally {
        try {
          if (typeof db !== 'undefined' && db) {
            await new Promise(res => {
              const tx = db.transaction(['documentos'], 'readwrite');
              const st = tx.objectStore('documentos');
              st.delete(9991);
              st.delete(9992);
              tx.oncomplete = res;
              tx.onerror = res;
            });
          }
        } catch (e) {}
        saveProfile(backupProf);
        if (typeof applyProfileUITheme === 'function') applyProfileUITheme();
        if (typeof renderFiscalDetails === 'function') await renderFiscalDetails();
      }
    });

    if (fase2Ui.cfgModW <= 0 || fase2Ui.cfgModH <= 0 || fase2Ui.cfgCbW <= 0 || fase2Ui.cfgCbH <= 0) {
      throw new Error(`Bloques Fase 2 en Configuracion invisibles: ${JSON.stringify(fase2Ui)}`);
    }
    if (fase2Ui.hasM130InMod) {
      throw new Error('En regimen de Modulos (M131) NO debe mostrarse tarjeta de M130');
    }
    if (fase2Ui.card131W <= 0 || fase2Ui.pane131W <= 0 || !/600[.,]00/.test(fase2Ui.m131ResText)) {
      throw new Error(`Modelo 131 fallo en E2E DOM: ${JSON.stringify(fase2Ui)}`);
    }
    if (fase2Ui.card347W <= 0 || fase2Ui.pane347W <= 0 || !fase2Ui.m347MetalicoText.includes('1')) {
      throw new Error(`Modelo 347 o alerta metalico >6000 fallo en E2E DOM: ${JSON.stringify(fase2Ui)}`);
    }
    if (fase2Ui.card369W <= 0 || fase2Ui.pane369W <= 0 || !/2\.?200[.,]00/.test(fase2Ui.m369ResText)) {
      throw new Error(`Modelo 369 OSS fallo en E2E DOM: ${JSON.stringify(fase2Ui)}`);
    }
    if (fase2Ui.card184W <= 0 || fase2Ui.pane184W <= 0 || fase2Ui.m184RowsCount !== 2) {
      throw new Error(`Modelo 184 CB fallo en E2E DOM: ${JSON.stringify(fase2Ui)}`);
    }
    if (viewport.width <= 480 && (
      fase2Ui.scrollW131 > viewport.width || fase2Ui.scrollW347 > viewport.width ||
      fase2Ui.scrollW369 > viewport.width || fase2Ui.scrollW184 > viewport.width ||
      fase2Ui.pane131Right > viewport.width + 2 || fase2Ui.pane347Right > viewport.width + 2 ||
      fase2Ui.pane369Right > viewport.width + 2 || fase2Ui.pane184Right > viewport.width + 2
    )) {
      throw new Error(`Desbordamiento movil en paneles Fase 2 (vw=${viewport.width}): ${JSON.stringify(fase2Ui)}`);
    }
    console.log(`✅ Modelos Fase 2 E2E verificados (${viewport.width}x${viewport.height}): M131 card=${fase2Ui.card131W}x${fase2Ui.card131H}px pane=${fase2Ui.pane131W}x${fase2Ui.pane131H}px (${fase2Ui.m131ResText}), M347 pane=${fase2Ui.pane347W}x${fase2Ui.pane347H}px (cash=${fase2Ui.m347MetalicoText}), M369 pane=${fase2Ui.pane369W}x${fase2Ui.pane369H}px (${fase2Ui.m369ResText}), M184 pane=${fase2Ui.pane184W}x${fase2Ui.pane184H}px (${fase2Ui.m184RowsCount} comuneros), scrollW=${Math.max(fase2Ui.scrollW131, fase2Ui.scrollW347, fase2Ui.scrollW369, fase2Ui.scrollW184)}.`);

    // ------------------------------------------------------------------
    // 9. Colectivos Especiales y Nichos Fase 3 (REAGP, Artistas, Marinos, Traders/M721)
    // ------------------------------------------------------------------
    console.log(`🌾🎭 Verificando Colectivos Fase 3 (REAGP, Artistas, Marinos/Minería, Traders/M721) en ${viewport.width}x${viewport.height}...`);
    const fase3Ui = await page.evaluate(async () => {
      const waitAnim = () => new Promise(r => setTimeout(r, 340));
      const origProf = typeof getProfile === 'function' ? getProfile() : {};
      const backupProf = JSON.parse(JSON.stringify(origProf));
      const navFiscal = async () => {
        if (typeof switchV2Hub === 'function') {
          await switchV2Hub('hub-fiscal', 'fiscal-modelos');
        } else if (typeof goToContabilidad === 'function') {
          await goToContabilidad();
        } else {
          if (typeof hideAllViews === 'function') hideAllViews();
          const vc = document.getElementById('view-contabilidad');
          if (vc) { vc.style.display = 'block'; vc.classList.add('active'); }
        }
        if (typeof renderContabilidad === 'function') await renderContabilidad();
        if (typeof renderFiscalDetails === 'function') await renderFiscalDetails();
      };

      try {
        // 9.a Editor: verificar opción Artista 2% y selector REAGP en Config
        if (typeof goToConfig === 'function') await goToConfig('empresa');
        await waitAnim();
        const cfgScRect = document.getElementById('cfg-special-collective-box')?.getBoundingClientRect();
        const has2PctOpt = Boolean(document.querySelector('#f-irpf option[value="2"]'));

        // 9.b REAGP
        saveProfile(Object.assign({}, origProf, { entityType: 'autonomo', specialCollective: 'reagp', reagpTipo: 'agricola_12' }));
        await navFiscal();
        await waitAnim();
        const cardReagp = document.querySelector('.tax-model-card[data-model="reagp"]')?.getBoundingClientRect();
        if (typeof openTaxModelPane === 'function') openTaxModelPane('reagp', 'calc');
        await waitAnim();
        const paneReagp = document.getElementById('tax-pane-reagp')?.getBoundingClientRect();
        const reagpHasText = (document.getElementById('reagp-calc-container')?.textContent || '').includes('REAGP');
        const scrollWReagp = document.documentElement.scrollWidth;
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        // 9.c Artistas
        saveProfile(Object.assign({}, origProf, { entityType: 'autonomo', specialCollective: 'artistas' }));
        await navFiscal();
        await waitAnim();
        const cardArtistas = document.querySelector('.tax-model-card[data-model="artistas"]')?.getBoundingClientRect();
        if (typeof openTaxModelPane === 'function') openTaxModelPane('artistas', 'calc');
        await waitAnim();
        const paneArtistas = document.getElementById('tax-pane-artistas')?.getBoundingClientRect();
        const hasIrregularInput = Boolean(document.getElementById('artistas-irregular-amount'));
        const scrollWArt = document.documentElement.scrollWidth;
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        // 9.d Marinos / Pesca ISM
        saveProfile(Object.assign({}, origProf, { entityType: 'autonomo', specialCollective: 'marinos_pesca', marinoGrupo: '2a' }));
        await navFiscal();
        await waitAnim();
        const cardMarinos = document.querySelector('.tax-model-card[data-model="marinos"]')?.getBoundingClientRect();
        if (typeof openTaxModelPane === 'function') openTaxModelPane('marinos', 'calc');
        await waitAnim();
        const paneMarinos = document.getElementById('tax-pane-marinos')?.getBoundingClientRect();
        const hasGrupoSelect = Boolean(document.getElementById('marino-grupo-select'));
        const scrollWMar = document.documentElement.scrollWidth;
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        // 9.e Traders, Cripto FIFO, Póker & Modelo 721/720 (+ Guía subtab)
        saveProfile(Object.assign({}, origProf, { entityType: 'autonomo', specialCollective: 'traders_cripto' }));
        await navFiscal();
        await waitAnim();
        const cardM721 = document.querySelector('.tax-model-card[data-model="m721"]')?.getBoundingClientRect();
        if (typeof openTaxModelPane === 'function') openTaxModelPane('m721', 'calc');
        await waitAnim();
        const paneM721 = document.getElementById('tax-pane-m721')?.getBoundingClientRect();
        const hasPokerIn = Boolean(document.getElementById('poker-premios-input'));
        const scrollW721 = document.documentElement.scrollWidth;
        if (typeof switchModelSubView === 'function') switchModelSubView('m721', 'guia');
        await waitAnim();
        const guideM721Rect = document.getElementById('tax-pane-guide-m721')?.getBoundingClientRect();
        const guideHasText = (document.getElementById('tax-pane-guide-m721')?.textContent || '').includes('721');
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        return {
          cfgScW: cfgScRect ? Math.round(cfgScRect.width) : 0,
          cfgScH: cfgScRect ? Math.round(cfgScRect.height) : 0,
          has2PctOpt,
          cardReagpW: cardReagp ? Math.round(cardReagp.width) : 0,
          paneReagpW: paneReagp ? Math.round(paneReagp.width) : 0,
          paneReagpH: paneReagp ? Math.round(paneReagp.height) : 0,
          paneReagpRight: paneReagp ? Math.round(paneReagp.right) : 0,
          reagpHasText, scrollWReagp,
          cardArtW: cardArtistas ? Math.round(cardArtistas.width) : 0,
          paneArtW: paneArtistas ? Math.round(paneArtistas.width) : 0,
          paneArtH: paneArtistas ? Math.round(paneArtistas.height) : 0,
          paneArtRight: paneArtistas ? Math.round(paneArtistas.right) : 0,
          hasIrregularInput, scrollWArt,
          cardMarW: cardMarinos ? Math.round(cardMarinos.width) : 0,
          paneMarW: paneMarinos ? Math.round(paneMarinos.width) : 0,
          paneMarH: paneMarinos ? Math.round(paneMarinos.height) : 0,
          paneMarRight: paneMarinos ? Math.round(paneMarinos.right) : 0,
          hasGrupoSelect, scrollWMar,
          card721W: cardM721 ? Math.round(cardM721.width) : 0,
          pane721W: paneM721 ? Math.round(paneM721.width) : 0,
          pane721H: paneM721 ? Math.round(paneM721.height) : 0,
          pane721Right: paneM721 ? Math.round(paneM721.right) : 0,
          guide721H: guideM721Rect ? Math.round(guideM721Rect.height) : 0,
          guideHasText, hasPokerIn, scrollW721
        };
      } finally {
        saveProfile(backupProf);
        if (typeof applyProfileUITheme === 'function') applyProfileUITheme();
        if (typeof renderFiscalDetails === 'function') await renderFiscalDetails();
      }
    });

    if (fase3Ui.cfgScW <= 0 || fase3Ui.cfgScH <= 0 || !fase3Ui.has2PctOpt) {
      throw new Error(`Selector Colectivo Especial o IRPF 2% Artista ausente: ${JSON.stringify(fase3Ui)}`);
    }
    if (fase3Ui.cardReagpW <= 0 || fase3Ui.paneReagpW <= 0 || !fase3Ui.reagpHasText) {
      throw new Error(`Panel REAGP fallo en E2E DOM: ${JSON.stringify(fase3Ui)}`);
    }
    if (fase3Ui.cardArtW <= 0 || fase3Ui.paneArtW <= 0 || !fase3Ui.hasIrregularInput) {
      throw new Error(`Panel Artistas fallo en E2E DOM: ${JSON.stringify(fase3Ui)}`);
    }
    if (fase3Ui.cardMarW <= 0 || fase3Ui.paneMarW <= 0 || !fase3Ui.hasGrupoSelect) {
      throw new Error(`Panel Marinos/ISM fallo en E2E DOM: ${JSON.stringify(fase3Ui)}`);
    }
    if (fase3Ui.card721W <= 0 || fase3Ui.pane721W <= 0 || !fase3Ui.hasPokerIn || fase3Ui.guide721H <= 0 || !fase3Ui.guideHasText) {
      throw new Error(`Panel Traders/M721 o Guía AEAT fallo en E2E DOM: ${JSON.stringify(fase3Ui)}`);
    }
    if (viewport.width <= 480 && (
      fase3Ui.scrollWReagp > viewport.width || fase3Ui.scrollWArt > viewport.width ||
      fase3Ui.scrollWMar > viewport.width || fase3Ui.scrollW721 > viewport.width ||
      fase3Ui.paneReagpRight > viewport.width + 2 || fase3Ui.paneArtRight > viewport.width + 2 ||
      fase3Ui.paneMarRight > viewport.width + 2 || fase3Ui.pane721Right > viewport.width + 2
    )) {
      throw new Error(`Desbordamiento móvil en paneles Fase 3 (vw=${viewport.width}): ${JSON.stringify(fase3Ui)}`);
    }
    console.log(`✅ Colectivos Fase 3 E2E verificados (${viewport.width}x${viewport.height}): REAGP pane=${fase3Ui.paneReagpW}x${fase3Ui.paneReagpH}px, Artistas pane=${fase3Ui.paneArtW}x${fase3Ui.paneArtH}px, Marinos pane=${fase3Ui.paneMarW}x${fase3Ui.paneMarH}px, M721/Cripto/Póker pane=${fase3Ui.pane721W}x${fase3Ui.pane721H}px (guía h=${fase3Ui.guide721H}px), maxScrollW=${Math.max(fase3Ui.scrollWReagp, fase3Ui.scrollWArt, fase3Ui.scrollWMar, fase3Ui.scrollW721)}.`);

    // 10. Auditar Guías AEAT (12 modelos), Filter Chips del Hub, Hucha ivaEnabled:false y contraste/overflow
    const auditV47 = await page.evaluate(async () => {
      const waitTick = () => new Promise(r => setTimeout(r, 80));
      const origProf = (typeof getProfile === 'function' ? getProfile() : {}) || {};
      const backupProf = JSON.parse(JSON.stringify(origProf));
      try {
        if (typeof switchV2Hub === 'function') await switchV2Hub('hub-fiscal', 'fiscal-modelos');
        else if (typeof goToContabilidad === 'function') await goToContabilidad();
        else if (typeof goToContabilidadDirect === 'function') await goToContabilidadDirect();
        if (typeof switchFiscalSubTab === 'function') switchFiscalSubTab('modelos');
        if (typeof renderFiscalDetails === 'function') await renderFiscalDetails();
        await waitTick();

        // 10.a Guías AEAT reales sin 'undefined' y con dimensiones visibles
        const modelsToAudit = ['m303', 'm309', 'm202', 'm200', 'm123', 'm131', 'm369', 'm184', 'reagp', 'artistas', 'marinos', 'm721'];
        const guideResults = {};
        for (const mId of modelsToAudit) {
          if (typeof openTaxModelPane === 'function') openTaxModelPane(mId, 'guia');
          if (typeof switchModelSubView === 'function') switchModelSubView(mId, 'guia');
          await waitTick();
          const el = document.getElementById(`tax-pane-guide-${mId}`);
          const r = el ? el.getBoundingClientRect() : null;
          const txt = el ? el.textContent.trim() : '';
          guideResults[mId] = {
            w: r ? Math.round(r.width) : 0,
            h: r ? Math.round(r.height) : 0,
            len: txt.length,
            hasUndef: /\bundefined\b/i.test(txt)
          };
          if (typeof closeTaxModelPane === 'function') closeTaxModelPane();
        }

        // 10.b Filter chips (click real) + contraste activo pill
        const chipAll = document.querySelector('#tax-hub-filter-bar .tax-filter-chip[data-filter="all"]');
        const chipAnnual = document.querySelector('#tax-hub-filter-bar .tax-filter-chip[data-filter="annual"]');
        const chipActive = document.querySelector('#tax-hub-filter-bar .tax-filter-chip[data-filter="active"]');
        const countVisibleCards = () => Array.from(document.querySelectorAll('#tax-cards-grid .tax-model-card')).filter(c => c.style.display !== 'none' && getComputedStyle(c).display !== 'none').length;

        if (chipAll) chipAll.click();
        await waitTick();
        const cntAll = countVisibleCards();
        const csChip = chipAll ? getComputedStyle(chipAll) : null;

        if (chipAnnual) chipAnnual.click();
        await waitTick();
        const cntAnnual = countVisibleCards();

        if (chipActive) chipActive.click();
        await waitTick();
        const cntActive = countVisibleCards();

        // 10.c Contraste en tab selector del modal fiscal
        if (typeof openTaxModelPane === 'function') openTaxModelPane('m303', 'calc');
        await waitTick();
        const tabActiveBtn = document.querySelector('#tax-pane-m303 .h-btn.active');
        const csTab = tabActiveBtn ? getComputedStyle(tabActiveBtn) : null;
        if (typeof closeTaxModelPane === 'function') closeTaxModelPane();

        // 10.d Hucha Fiscal con ivaEnabled:false sigue visible en Cockpit/Inicio
        saveProfile(Object.assign({}, origProf, { entityType: 'autonomo', ivaEnabled: false, irpfRegime: 'directa', specialCollective: 'none' }));
        if (typeof switchV2Hub === 'function') switchV2Hub('hub-inicio');
        else if (typeof goToMenu === 'function') goToMenu();
        else if (typeof goToMenuDirect === 'function') goToMenuDirect();
        if (typeof updateDashboard === 'function') await updateDashboard();
        await waitTick();
        const huchaEl = document.getElementById('dash-tax-preview-block');
        const huchaRect = huchaEl ? huchaEl.getBoundingClientRect() : null;
        const huchaDisplay = huchaEl ? getComputedStyle(huchaEl).display : 'none';
        const pillTxt = (document.getElementById('dash-tax-regime-pill')?.textContent || '').trim();
        const subTxt = (document.getElementById('dash-tax-subtitle')?.textContent || '').trim();
        const rootScrollW = document.documentElement.scrollWidth;
        const innerW = window.innerWidth;

        return {
          guideResults,
          cntAll, cntAnnual, cntActive,
          chipColor: csChip ? csChip.color : '',
          chipBg: csChip ? csChip.backgroundColor : '',
          tabColor: csTab ? csTab.color : '',
          tabBg: csTab ? csTab.backgroundColor : '',
          huchaW: huchaRect ? Math.round(huchaRect.width) : 0,
          huchaH: huchaRect ? Math.round(huchaRect.height) : 0,
          huchaDisplay, pillTxt, subTxt,
          rootScrollW, innerW
        };
      } finally {
        saveProfile(backupProf);
        if (typeof applyProfileUITheme === 'function') applyProfileUITheme();
        if (typeof updateDashboard === 'function') await updateDashboard();
      }
    });

    for (const [mId, res] of Object.entries(auditV47.guideResults)) {
      if (res.w <= 0 || res.h <= 0 || res.len < 20 || res.hasUndef) {
        throw new Error(`Guía AEAT E2E fallida en '${mId}': ${JSON.stringify(res)}`);
      }
    }
    if (auditV47.cntAll < auditV47.cntActive || auditV47.cntAnnual < 1 || auditV47.cntActive < 1) {
      throw new Error(`Filter chips Hub no filtran correctamente: all=${auditV47.cntAll}, annual=${auditV47.cntAnnual}, active=${auditV47.cntActive}`);
    }
    if (!auditV47.chipColor || auditV47.chipColor === auditV47.chipBg || !auditV47.tabColor || auditV47.tabColor === auditV47.tabBg) {
      throw new Error(`Fallo de contraste en pill/tab activo: ${JSON.stringify({ chip: [auditV47.chipColor, auditV47.chipBg], tab: [auditV47.tabColor, auditV47.tabBg] })}`);
    }
    if (auditV47.huchaW <= 0 || auditV47.huchaH <= 0 || auditV47.huchaDisplay === 'none') {
      throw new Error(`Hucha Fiscal oculta con ivaEnabled:false: ${JSON.stringify(auditV47)}`);
    }
    if (auditV47.rootScrollW > auditV47.innerW + 2) {
      throw new Error(`Overflow horizontal detectado en Dashboard (${viewport.width}px): scrollWidth=${auditV47.rootScrollW} > innerWidth=${auditV47.innerW}`);
    }
    if (e2eErrors.length > 0) {
      throw new Error(`Errores de consola/runtime en E2E (${name}): ${e2eErrors.join(' | ')}`);
    }
    console.log(`✅ E2E Sabios v2.9.47 (${viewport.width}x${viewport.height}): 12 Guías AEAT OK, Filters (all=${auditV47.cntAll}/annual=${auditV47.cntAnnual}/active=${auditV47.cntActive}), Hucha ivaEnabled:false=${auditV47.huchaW}x${auditV47.huchaH}px (${auditV47.pillTxt}), scrollW=${auditV47.rootScrollW}/${auditV47.innerW}px, 0 errores.`);

    // 11. E2E Visual + Real DOM: Ciclo completo de Anticipo y Deducción en Presupuesto Aceptado
    const presUniqueNum = `P-E2E-ANT-${Date.now()}-${viewport.width}`;
    await page.evaluate(async (pNum) => {
      const todayIso = new Date().toISOString().slice(0, 10);
      const [yy, mm, dd] = todayIso.split('-');
      const fechaES = `${dd} / ${mm} / ${yy}`;
      await saveToDB({
        type: 'presupuesto',
        num: pNum,
        fecha: fechaES,
        status: 'aceptado',
        cliente: 'Cliente E2E Anticipo SL',
        dni: 'B11223344',
        concepto: 'Proyecto Anticipo Visual E2E',
        anticipoRate: 40,
        ivaRate: 21,
        irpfRate: 0,
        bruto: 1000,
        ivaAmt: 210,
        irpfAmt: 0,
        total: 1210,
        partidas: [{ desc: 'Implementación Integral', cant: 1, precio: 1000, iva: 21 }],
        timestamp: Date.now()
      });
      if (typeof goToHistorial === 'function') await goToHistorial();
      else if (typeof renderHistorial === 'function') await renderHistorial();
    }, presUniqueNum);
    await page.waitForTimeout(350);

    // Desplegar opciones mediante clic real en botón ⋮ de la tarjeta de PRESUPUESTO (si el modo actual las pliega) y pulsar "Registrar Adelanto / Anticipo"
    const presCardSelector = `.h-card:has(.h-type-pres:has-text("${presUniqueNum}"))`;
    const optBtnSelector = `${presCardSelector} .h-options-btn`;
    const optBtnVisible = await page.$(optBtnSelector);
    if (optBtnVisible && await optBtnVisible.isVisible()) {
      await optBtnVisible.click();
      await page.waitForTimeout(150);
    }

    const antBtnSelector = `${presCardSelector} button:has-text("Registrar Adelanto / Anticipo")`;
    const antBtn = await page.$(antBtnSelector);
    if (!antBtn) {
      throw new Error(`No se encontró botón Registrar Adelanto / Anticipo en tarjeta ${presUniqueNum}`);
    }
    const antBtnBox = await antBtn.boundingBox();
    if (!antBtnBox || antBtnBox.width <= 0 || antBtnBox.height <= 0) {
      throw new Error(`Botón Registrar Adelanto / Anticipo sin dimensiones visibles: ${JSON.stringify(antBtnBox)}`);
    }
    await antBtn.click();
    await page.waitForTimeout(350);

    // Medir dimensiones reales del modal #modal-registrar-anticipo
    const antModalMetrics = await page.evaluate(() => {
      const overlay = document.getElementById('modal-registrar-anticipo');
      const content = overlay ? overlay.querySelector('.disclaimer-modal-content') : null;
      const pctInput = document.getElementById('anticipo-pct-input');
      const amtInput = document.getElementById('anticipo-amount-input');
      const confirmBtn = document.getElementById('btn-confirmar-anticipo');
      const ovRect = overlay ? overlay.getBoundingClientRect() : null;
      const ctRect = content ? content.getBoundingClientRect() : null;
      const btnRect = confirmBtn ? confirmBtn.getBoundingClientRect() : null;
      return {
        isActive: overlay ? overlay.classList.contains('active') : false,
        ovW: ovRect ? Math.round(ovRect.width) : 0,
        ovH: ovRect ? Math.round(ovRect.height) : 0,
        ctW: ctRect ? Math.round(ctRect.width) : 0,
        ctH: ctRect ? Math.round(ctRect.height) : 0,
        btnW: btnRect ? Math.round(btnRect.width) : 0,
        btnH: btnRect ? Math.round(btnRect.height) : 0,
        pctVal: pctInput ? pctInput.value : '',
        amtVal: amtInput ? amtInput.value : '',
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth
      };
    });

    if (!antModalMetrics.isActive || antModalMetrics.ctW <= 0 || antModalMetrics.ctH <= 0 || antModalMetrics.btnW <= 0 || antModalMetrics.btnH <= 0) {
      throw new Error(`Modal #modal-registrar-anticipo no visible correctamente (${viewport.width}x${viewport.height}): ${JSON.stringify(antModalMetrics)}`);
    }
    if (String(antModalMetrics.pctVal) !== '40' || parseFloat(antModalMetrics.amtVal) !== 484) {
      throw new Error(`Precarga por defecto anticipoRate errónea: pct=${antModalMetrics.pctVal}, amt=${antModalMetrics.amtVal}`);
    }
    if (antModalMetrics.scrollW > antModalMetrics.innerW + 2) {
      throw new Error(`Overflow horizontal en modal de anticipo (${viewport.width}px): ${antModalMetrics.scrollW} > ${antModalMetrics.innerW}`);
    }

    // Confirmar emisión oficial de Factura de Anticipo mediante clic real
    await page.click('#btn-confirmar-anticipo');
    await page.waitForTimeout(500);

    // Verificar seguimiento en tarjeta del presupuesto (filtrando por .h-type-pres para no confundir con la Factura de Anticipo) y volver a desplegar menú
    const cardSummaryAfter = await page.evaluate((pNum) => {
      const cards = Array.from(document.querySelectorAll('#historial-list .h-card'));
      const target = cards.find(c => {
        const typeEl = c.querySelector('.h-type-pres');
        return typeEl && typeEl.textContent.includes(pNum);
      });
      return target ? target.textContent.replace(/\s+/g, ' ') : null;
    }, presUniqueNum);
    if (!cardSummaryAfter || !cardSummaryAfter.includes('Adelanto cobrado:') || !cardSummaryAfter.includes('484,00') || !cardSummaryAfter.includes('Pendiente de liquidar:') || !cardSummaryAfter.includes('726,00')) {
      throw new Error(`Seguimiento de saldo faltante en tarjeta tras anticipo: ${cardSummaryAfter}`);
    }

    const optBtnAfter = await page.$(optBtnSelector);
    if (optBtnAfter && await optBtnAfter.isVisible()) {
      await optBtnAfter.click();
      await page.waitForTimeout(150);
    }

    // Pulsar Convertir a Factura y verificar deducción automática en el Editor
    const convBtnSelector = `${presCardSelector} button:has-text("Convertir a Factura")`;
    await page.click(convBtnSelector);
    await page.waitForTimeout(400);

    const editorSummaryCheck = await page.evaluate(() => {
      const descs = Array.from(document.querySelectorAll('#partidas-container .desc')).map(el => el.value);
      const prices = Array.from(document.querySelectorAll('#partidas-container .precio')).map(el => el.value);
      const tpTotal = document.getElementById('tp-total')?.textContent?.trim() || '';
      return { descs, prices, tpTotal };
    });
    if (!editorSummaryCheck.descs.some(d => d.includes('(-) Deducción por anticipo cobrado')) || !editorSummaryCheck.prices.some(p => Number(p) === -400) || !editorSummaryCheck.tpTotal.includes('726,00')) {
      throw new Error(`Deducción automática fallida al convertir a factura: ${JSON.stringify(editorSummaryCheck)}`);
    }
    if (e2eErrors.length > 0) {
      throw new Error(`Errores de consola/runtime en E2E Anticipos (${name}): ${e2eErrors.join(' | ')}`);
    }
    console.log(`✅ E2E Anticipos (${viewport.width}x${viewport.height}): Modal=${antModalMetrics.ctW}x${antModalMetrics.ctH}px (BtnConfirm=${antModalMetrics.btnW}x${antModalMetrics.btnH}px, AntBtn=${Math.round(antBtnBox.width)}x${Math.round(antBtnBox.height)}px), Saldo 484/726 € OK, Deducción -400 € -> Total ${editorSummaryCheck.tpTotal}, 0 errores.`);

    // ------------------------------------------------------------------
    // 12. Sumatorio en Vivo Dual (#tab-partidas) + Subtotales Partida/Subpartida (v2.9.50)
    // ------------------------------------------------------------------
    await page.evaluate(async () => {
      localStorage.removeItem('autogest_draft');
      localStorage.removeItem('autogest_partidas_sum_mode');
      await goToEditor('presupuesto');
      switchTab('tab-partidas', document.querySelector('#view-editor .bottom-nav button[onclick*="tab-partidas"]'));
    });
    await page.waitForTimeout(250);

    // Simular entrada de teclado real en Partida 0 (Cant: 4, Precio: 50)
    const p0Cant = page.locator('#partidas-container .partida-row').first().locator('input.cant');
    const p0Precio = page.locator('#partidas-container .partida-row').first().locator('input.precio');
    await p0Cant.fill('4');
    await p0Precio.fill('50');

    // Añadir Partida 1 con 2 subpartidas y teclear valores reales
    await page.click('#add-partida');
    await page.evaluate(() => {
      addSubPartida(1);
      addSubPartida(1);
    });
    const p1Sub0Cant = page.locator('#partidas-container .partida-row').nth(1).locator('.subpartida-row').nth(0).locator('input.cant');
    const p1Sub0Precio = page.locator('#partidas-container .partida-row').nth(1).locator('.subpartida-row').nth(0).locator('input.precio');
    const p1Sub1Cant = page.locator('#partidas-container .partida-row').nth(1).locator('.subpartida-row').nth(1).locator('input.cant');
    const p1Sub1Precio = page.locator('#partidas-container .partida-row').nth(1).locator('.subpartida-row').nth(1).locator('input.precio');
    await p1Sub0Cant.fill('2');
    await p1Sub0Precio.fill('75');
    await p1Sub1Cant.fill('3');
    await p1Sub1Precio.fill('30');

    // Añadir 10 partidas adicionales para tener >10 partidas (12 en total) y probar scroll en modo Flotante ('sticky') vs Al pie ('inline')
    await page.evaluate(() => {
      for (let k = 0; k < 10; k++) {
        partidas.push({ desc: `Línea adicional ${k + 1}`, cant: 1, unidad: 'uds', precio: 10, iva: 21 });
      }
      renderPartidas();
      updateTotals();
    });
    await page.waitForTimeout(150);

    const liveSumMetrics = await page.evaluate(() => {
      const appContent = document.querySelector('#view-editor .app-content');
      const sumBox = document.getElementById('partidas-live-summary');
      const bottomNav = document.querySelector('#view-editor .bottom-nav');
      const btnSticky = document.getElementById('pls-mode-sticky');
      const btnInline = document.getElementById('pls-mode-inline');
      const btnGoRes = document.getElementById('pls-btn-go-resumen');

      // Hacer scroll a mitad de la lista de >10 partidas en modo Flotante ('sticky' por defecto)
      appContent.scrollTop = 220;
      const stickyRect = sumBox.getBoundingClientRect();
      const navRect = bottomNav.getBoundingClientRect();
      const btnStickyRect = btnSticky.getBoundingClientRect();
      const btnInlineRect = btnInline.getBoundingClientRect();
      const btnGoResRect = btnGoRes.getBoundingClientRect();
      const sub0El = document.querySelector('[data-partida-subtotal-idx="0"]');
      const sub10El = document.querySelector('[data-subpartida-subtotal="1-0"]');
      const sub11El = document.querySelector('[data-subpartida-subtotal="1-1"]');
      const cap1El = document.querySelector('[data-partida-subtotal-idx="1"]');
      const sub0Rect = sub0El ? sub0El.getBoundingClientRect() : null;
      const cap1Rect = cap1El ? cap1El.getBoundingClientRect() : null;

      // Cambiar a modo Al pie ('inline') y medir en scrollTop = 0
      setPartidasSumMode('inline');
      appContent.scrollTop = 0;
      const inlineTopAtScroll0 = Math.round(sumBox.getBoundingClientRect().top);
      const inlineModeAttr = sumBox.getAttribute('data-sum-mode');
      const inlinePosStyle = window.getComputedStyle(sumBox).position;

      // Volver a modo Flotante ('sticky')
      setPartidasSumMode('sticky');
      appContent.scrollTop = 180;
      const stickyPosStyle = window.getComputedStyle(sumBox).position;

      return {
        stickyW: Math.round(stickyRect.width),
        stickyH: Math.round(stickyRect.height),
        stickyTop: Math.round(stickyRect.top),
        stickyBottom: Math.round(stickyRect.bottom),
        navTop: Math.round(navRect.top),
        navH: Math.round(navRect.height),
        btnStickyW: Math.round(btnStickyRect.width),
        btnStickyH: Math.round(btnStickyRect.height),
        btnInlineW: Math.round(btnInlineRect.width),
        btnInlineH: Math.round(btnInlineRect.height),
        btnGoResW: Math.round(btnGoResRect.width),
        btnGoResH: Math.round(btnGoResRect.height),
        sub0W: sub0Rect ? Math.round(sub0Rect.width) : 0,
        sub0H: sub0Rect ? Math.round(sub0Rect.height) : 0,
        cap1W: cap1Rect ? Math.round(cap1Rect.width) : 0,
        cap1H: cap1Rect ? Math.round(cap1Rect.height) : 0,
        sub0Text: sub0El ? sub0El.textContent.trim() : '',
        sub10Text: sub10El ? sub10El.textContent.trim() : '',
        sub11Text: sub11El ? sub11El.textContent.trim() : '',
        cap1Text: cap1El ? cap1El.textContent.trim() : '',
        plsBase: document.getElementById('pls-base')?.textContent.trim() || '',
        tpBase: document.getElementById('tp-base')?.textContent.trim() || '',
        plsTotal: document.getElementById('pls-total')?.textContent.trim() || '',
        tpTotal: document.getElementById('tp-total')?.textContent.trim() || '',
        inlineTopAtScroll0,
        inlineModeAttr,
        inlinePosStyle,
        stickyPosStyle,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });

    if (
      liveSumMetrics.stickyW <= 0 || liveSumMetrics.stickyH <= 0 ||
      liveSumMetrics.btnStickyW <= 0 || liveSumMetrics.btnInlineW <= 0 || liveSumMetrics.btnGoResW <= 0 ||
      liveSumMetrics.sub0W <= 0 || liveSumMetrics.cap1W <= 0
    ) {
      throw new Error(`Sumatorio en vivo o chips de subtotal invisibles (${viewport.width}x${viewport.height}): ${JSON.stringify(liveSumMetrics)}`);
    }
    if (liveSumMetrics.stickyPosStyle !== 'sticky' || liveSumMetrics.inlinePosStyle !== 'static') {
      throw new Error(`Modo sticky/inline no aplicó CSS position esperado: ${JSON.stringify(liveSumMetrics)}`);
    }
    if (liveSumMetrics.stickyBottom > liveSumMetrics.navTop + 1 || liveSumMetrics.stickyTop < 0) {
      throw new Error(`Sumatorio flotante solapa .bottom-nav o queda fuera de viewport: stickyBottom=${liveSumMetrics.stickyBottom}, navTop=${liveSumMetrics.navTop}`);
    }
    if (
      liveSumMetrics.sub0Text !== '200,00 €' ||
      liveSumMetrics.sub10Text !== '150,00 €' ||
      liveSumMetrics.sub11Text !== '90,00 €' ||
      liveSumMetrics.cap1Text !== '240,00 €' ||
      liveSumMetrics.plsBase !== liveSumMetrics.tpBase ||
      liveSumMetrics.plsTotal !== liveSumMetrics.tpTotal
    ) {
      throw new Error(`Discrepancia en subtotales o sumatorio en vivo: ${JSON.stringify(liveSumMetrics)}`);
    }
    if (liveSumMetrics.scrollW > liveSumMetrics.clientW) {
      throw new Error(`Desbordamiento horizontal en #tab-partidas (${viewport.width}x${viewport.height}): scrollW=${liveSumMetrics.scrollW} > clientW=${liveSumMetrics.clientW}`);
    }
    console.log(`✅ E2E Sumatorio en Vivo (${viewport.width}x${viewport.height}): StickyBox=${liveSumMetrics.stickyW}x${liveSumMetrics.stickyH}px (bottom=${liveSumMetrics.stickyBottom}px <= navTop=${liveSumMetrics.navTop}px), Btns=[${liveSumMetrics.btnStickyW}x${liveSumMetrics.btnStickyH}, ${liveSumMetrics.btnInlineW}x${liveSumMetrics.btnInlineH}, Resumen=${liveSumMetrics.btnGoResW}x${liveSumMetrics.btnGoResH}px], Chips=[sub0=${liveSumMetrics.sub0W}x${liveSumMetrics.sub0H}px (${liveSumMetrics.sub0Text}), cap1=${liveSumMetrics.cap1W}x${liveSumMetrics.cap1H}px (${liveSumMetrics.cap1Text})], Total=${liveSumMetrics.plsTotal}, scrollW=${liveSumMetrics.scrollW}/${liveSumMetrics.clientW}px.`);

    // ------------------------------------------------------------------
    // 13. Perfil Fiscal de Actividad — Casillas Compactas y Jerárquicas
    // ------------------------------------------------------------------
    const fiscalGridMetrics = await page.evaluate(async () => {
      if (typeof goToConfig === 'function') await goToConfig('empresa');
      await new Promise(r => setTimeout(r, 150));
      const gridEl = document.querySelector('.fiscal-profile-grid');
      const vCard = document.getElementById('card-act-ventas');
      const sCard = document.getElementById('card-act-servicios');
      const iCard = document.getElementById('card-act-intra');
      const eCard = document.getElementById('card-act-extra');
      const dCard = document.getElementById('card-act-discapacidad');
      const cCard = document.getElementById('card-act-cripto');
      const gRect = gridEl ? gridEl.getBoundingClientRect() : null;
      const vRect = vCard ? vCard.getBoundingClientRect() : null;
      const sRect = sCard ? sCard.getBoundingClientRect() : null;
      const iRect = iCard ? iCard.getBoundingClientRect() : null;
      const cRect = cCard ? cCard.getBoundingClientRect() : null;
      return {
        gridW: gRect ? Math.round(gRect.width) : 0,
        gridH: gRect ? Math.round(gRect.height) : 0,
        ventasW: vRect ? Math.round(vRect.width) : 0,
        ventasH: vRect ? Math.round(vRect.height) : 0,
        serviciosW: sRect ? Math.round(sRect.width) : 0,
        serviciosH: sRect ? Math.round(sRect.height) : 0,
        intraW: iRect ? Math.round(iRect.width) : 0,
        intraH: iRect ? Math.round(iRect.height) : 0,
        criptoW: cRect ? Math.round(cRect.width) : 0,
        criptoH: cRect ? Math.round(cRect.height) : 0,
        sameTopRowPrimary: vRect && sRect ? Math.abs(vRect.top - sRect.top) < 4 : false,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });

    if (
      fiscalGridMetrics.gridW <= 0 || fiscalGridMetrics.gridH <= 0 ||
      fiscalGridMetrics.ventasH <= 0 || fiscalGridMetrics.ventasH > 90 ||
      fiscalGridMetrics.intraH <= 0 || fiscalGridMetrics.intraH > 90 ||
      !fiscalGridMetrics.sameTopRowPrimary
    ) {
      throw new Error(`Casillas de Perfil Fiscal de Actividad fuera de rango compacto (${viewport.width}x${viewport.height}): ${JSON.stringify(fiscalGridMetrics)}`);
    }
    console.log(`✅ E2E Perfil Fiscal Compacto (${viewport.width}x${viewport.height}): Grid=${fiscalGridMetrics.gridW}x${fiscalGridMetrics.gridH}px, Primarias=[Ventas=${fiscalGridMetrics.ventasW}x${fiscalGridMetrics.ventasH}px, Servicios=${fiscalGridMetrics.serviciosW}x${fiscalGridMetrics.serviciosH}px], Secundarias=[UE=${fiscalGridMetrics.intraW}x${fiscalGridMetrics.intraH}px, Cripto=${fiscalGridMetrics.criptoW}x${fiscalGridMetrics.criptoH}px], scrollW=${fiscalGridMetrics.scrollW}/${fiscalGridMetrics.clientW}px.`);

    // ------------------------------------------------------------------
    // 14. Rediseño Unificado Partidas y Precios + Descuentos (% / €) y PDF (v2.9.55)
    // ------------------------------------------------------------------
    await page.evaluate(async () => {
      localStorage.removeItem('autogest_draft');
      await goToEditor('presupuesto');
      switchTab('tab-partidas', document.querySelector('#view-editor .bottom-nav button[onclick*="tab-partidas"]'));
    });
    await page.waitForTimeout(200);

    const dtoRow0Desc = page.locator('#partidas-container .partida-row').first().locator('textarea.desc');
    const dtoRow0Precio = page.locator('#partidas-container .partida-row').first().locator('input.precio');
    const dtoRow0Dto = page.locator('#partidas-container .partida-row').first().locator('input.dto');
    await dtoRow0Desc.fill('Servicio con Descuento Comercial');
    await dtoRow0Precio.fill('200');
    await dtoRow0Dto.fill('-100');
    await page.waitForTimeout(120);

    const eurDiscountMetrics = await page.evaluate(() => {
      const subText = document.querySelector('[data-partida-subtotal-idx="0"]')?.textContent.trim() || '';
      const dtoPill = document.querySelector('[data-partida-dto-idx="0"]')?.textContent.trim() || '';
      const eurBtnActive = document.querySelector('#partidas-container .partida-row button[data-dto-mode="eur"]')?.classList.contains('active');
      const plsDtoRow = document.getElementById('pls-row-dto');
      const plsDtoVal = document.getElementById('pls-dto')?.textContent.trim() || '';
      const guardBanner = document.getElementById('pricing-guardrail-banner');

      const row = document.querySelector('#partidas-container .partida-row');
      const cantRect = row.querySelector('input.cant')?.getBoundingClientRect();
      const unitRect = row.querySelector('select.unidad-select')?.getBoundingClientRect();
      const priceBoxRect = row.querySelector('.ag-affix-field')?.getBoundingClientRect();
      const dtoBoxRect = row.querySelector('.ag-dto-field')?.getBoundingClientRect();
      const ivaRect = row.querySelector('select.iva-select')?.getBoundingClientRect();
      const chipRect = row.querySelector('.partida-subtotal-chip')?.getBoundingClientRect();
      const addBtnRect = document.getElementById('add-partida')?.getBoundingClientRect();
      const horaBtnRect = document.getElementById('btn-insert-tarifa-hora')?.getBoundingClientRect();

      return {
        subText,
        dtoPill,
        eurBtnActive,
        plsDtoVisible: plsDtoRow ? getComputedStyle(plsDtoRow).display !== 'none' : false,
        plsDtoVal,
        guardrailVisible: guardBanner ? getComputedStyle(guardBanner).display !== 'none' : false,
        guardrailText: guardBanner ? guardBanner.textContent.trim() : '',
        cantH: cantRect ? Math.round(cantRect.height) : 0,
        unitH: unitRect ? Math.round(unitRect.height) : 0,
        priceH: priceBoxRect ? Math.round(priceBoxRect.height) : 0,
        dtoH: dtoBoxRect ? Math.round(dtoBoxRect.height) : 0,
        ivaH: ivaRect ? Math.round(ivaRect.height) : 0,
        chipH: chipRect ? Math.round(chipRect.height) : 0,
        addBtnW: addBtnRect ? Math.round(addBtnRect.width) : 0,
        addBtnH: addBtnRect ? Math.round(addBtnRect.height) : 0,
        horaBtnW: horaBtnRect ? Math.round(horaBtnRect.width) : 0,
        horaBtnH: horaBtnRect ? Math.round(horaBtnRect.height) : 0,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });

    if (
      eurDiscountMetrics.subText !== '100,00 €' ||
      !eurDiscountMetrics.eurBtnActive ||
      !eurDiscountMetrics.plsDtoVisible ||
      !eurDiscountMetrics.guardrailVisible ||
      eurDiscountMetrics.cantH !== 38 ||
      eurDiscountMetrics.unitH !== 38 ||
      eurDiscountMetrics.priceH !== 38 ||
      eurDiscountMetrics.dtoH !== 38 ||
      eurDiscountMetrics.ivaH !== 38 ||
      eurDiscountMetrics.chipH !== 38 ||
      eurDiscountMetrics.scrollW > eurDiscountMetrics.clientW
    ) {
      throw new Error(`Fallo en E2E Rediseño/Descuento -100€ (${viewport.width}x${viewport.height}): ${JSON.stringify(eurDiscountMetrics)}`);
    }

    // Probar cambio inteligente a 50% por teclado + verificar visibilidad en PDF
    await dtoRow0Dto.fill('50%');
    await page.waitForTimeout(120);
    const pctPdfMetrics = await page.evaluate(() => {
      const subText = document.querySelector('[data-partida-subtotal-idx="0"]')?.textContent.trim() || '';
      const pctBtnActive = document.querySelector('#partidas-container .partida-row button[data-dto-mode="%"]')?.classList.contains('active');
      const tpDto = document.getElementById('tp-dto')?.textContent.trim() || '';
      const data = gatherDocData('presupuesto');
      buildDoc(data);
      const modalPrev = document.getElementById('modal-preview');
      if (modalPrev) modalPrev.classList.add('open');
      const docEl = document.getElementById('doc');
      const pillRect = docEl ? docEl.querySelector('.pdf-line-dto-pill')?.getBoundingClientRect() : null;
      const strikeRect = docEl ? docEl.querySelector('.pdf-gross-strike')?.getBoundingClientRect() : null;
      const docText = docEl ? docEl.textContent : '';
      if (modalPrev) modalPrev.classList.remove('open');
      return {
        subText,
        pctBtnActive,
        tpDto,
        hasPdfPill: pillRect ? (pillRect.width > 0 && pillRect.height > 0) : false,
        hasPdfStrike: strikeRect ? (strikeRect.width > 0 && strikeRect.height > 0) : false,
        hasTotalsSavings: docText.includes('Descuento comercial aplicado'),
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });

    if (
      pctPdfMetrics.subText !== '100,00 €' ||
      !pctPdfMetrics.pctBtnActive ||
      !pctPdfMetrics.hasPdfPill ||
      !pctPdfMetrics.hasPdfStrike ||
      !pctPdfMetrics.hasTotalsSavings ||
      pctPdfMetrics.scrollW > pctPdfMetrics.clientW
    ) {
      throw new Error(`Fallo en E2E Descuento 50% / PDF (${viewport.width}x${viewport.height}): ${JSON.stringify(pctPdfMetrics)}`);
    }
    console.log(`✅ E2E Rediseño + Descuentos (${viewport.width}x${viewport.height}): Alturas uniformes 38px [Cant=${eurDiscountMetrics.cantH}, Ud=${eurDiscountMetrics.unitH}, Precio=${eurDiscountMetrics.priceH}, Dto=${eurDiscountMetrics.dtoH}, IVA=${eurDiscountMetrics.ivaH}, Chip=${eurDiscountMetrics.chipH}], Botones=[+Línea=${eurDiscountMetrics.addBtnW}x${eurDiscountMetrics.addBtnH}px, +ManoObra=${eurDiscountMetrics.horaBtnW}x${eurDiscountMetrics.horaBtnH}px], -100€ & 50% -> ${pctPdfMetrics.subText} + Guardarraíl + PDF OK, scrollW=${pctPdfMetrics.scrollW}/${pctPdfMetrics.clientW}px.`);

    // ------------------------------------------------------------------
    // 14b. Visibilidad en PDF por Partida (Solo Total + Dto Agregado + Prorratear + Modo Ejecutivo)
    // ------------------------------------------------------------------
    await page.evaluate(async () => {
      localStorage.removeItem('autogest_draft');
      localStorage.removeItem('pdf_setting_hide_subpartidas');
      await goToEditor('presupuesto');
      switchTab('tab-partidas', document.querySelector('#view-editor .bottom-nav button[onclick*="tab-partidas"]'));
      partidas = [
        {
          desc: 'Capítulo Cocina Oculto',
          cant: 1,
          unidad: 'PA',
          precio: '',
          iva: 21,
          pdfVisibility: 'visible',
          subpartidas: [
            { desc: 'Material secreto (-50%)', cant: 1, unidad: 'uds', precio: 200, dto: 50, dtoType: '%', iva: 21 },
            { desc: 'Mano de obra secreta', cant: 2, unidad: 'h', precio: 50, dto: '', dtoType: '%', iva: 21 }
          ]
        },
        {
          desc: 'Portes Prorrateados',
          cant: 1,
          unidad: 'uds',
          precio: 40,
          dto: '',
          dtoType: '%',
          iva: 21,
          pdfVisibility: 'visible'
        }
      ];
      renderPartidas();
      updateTotals();
    });
    await page.waitForTimeout(150);

    // Pulsar botón de visibilidad en Partida 0 (visible -> summary) y Partida 1 (visible -> prorate)
    await page.click('[data-partida-vis-idx="0"]');
    await page.click('[data-partida-vis-idx="1"]');
    await page.waitForTimeout(150);

    const visE2EMetrics = await page.evaluate(() => {
      const visBtn0 = document.querySelector('[data-partida-vis-idx="0"]');
      const visBtn1 = document.querySelector('[data-partida-vis-idx="1"]');
      const visBadge0 = document.querySelector('#partidas-container .partida-row:nth-child(1) .partida-vis-badge.is-summary');
      const prorateBanner1 = document.querySelector('#partidas-container .partida-row:nth-child(2) .partida-vis-banner.is-prorate');
      const btn0Rect = visBtn0 ? visBtn0.getBoundingClientRect() : null;
      const btn1Rect = visBtn1 ? visBtn1.getBoundingClientRect() : null;
      const ban1Rect = prorateBanner1 ? prorateBanner1.getBoundingClientRect() : null;

      // Renderizar PDF real y comprobar contenido visible
      const data = gatherDocData('presupuesto');
      buildDoc(data);
      const modalPrev = document.getElementById('modal-preview');
      if (modalPrev) modalPrev.classList.add('open');
      const dListText = document.getElementById('d-partidas-list')?.textContent || '';
      const dListHtml = document.getElementById('d-partidas-list')?.innerHTML || '';
      const totText = document.getElementById('totales-table')?.textContent || '';
      const hideSubBtn = document.getElementById('modal-pdf-hide-sub-btn');
      const hideSubCheck = document.getElementById('pdf-setting-hide-subpartidas');
      const hideSubBtnRect = hideSubBtn ? hideSubBtn.getBoundingClientRect() : null;
      if (modalPrev) modalPrev.classList.remove('open');

      localStorage.removeItem('pdf_setting_hide_subpartidas');
      return {
        vis0Mode: visBtn0?.dataset.visMode || '',
        vis1Mode: visBtn1?.dataset.visMode || '',
        hasVisBadge0: Boolean(visBadge0),
        btn0W: btn0Rect ? Math.round(btn0Rect.width) : 0,
        btn0H: btn0Rect ? Math.round(btn0Rect.height) : 0,
        btn1W: btn1Rect ? Math.round(btn1Rect.width) : 0,
        btn1H: btn1Rect ? Math.round(btn1Rect.height) : 0,
        ban1W: ban1Rect ? Math.round(ban1Rect.width) : 0,
        ban1H: ban1Rect ? Math.round(ban1Rect.height) : 0,
        hasSummaryTitle: dListText.includes('Capítulo Cocina Oculto'),
        hidesSubLines: !dListText.includes('Material secreto') && !dListText.includes('Mano de obra secreta'),
        hidesProratedRow: !dListText.includes('Portes Prorrateados'),
        hasAggDtoPill: dListHtml.includes('pdf-line-dto-pill') && dListText.includes('Dto. agregado incluido'),
        hasProratedTotal: dListText.includes('240,00 €') && totText.includes('240,00 €'),
        hasGlobalExecCheck: Boolean(hideSubCheck),
        hideSubBtnExist: Boolean(hideSubBtn && hideSubBtnRect !== null),
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });

    if (
      visE2EMetrics.vis0Mode !== 'summary' ||
      visE2EMetrics.vis1Mode !== 'prorate' ||
      !visE2EMetrics.hasVisBadge0 ||
      visE2EMetrics.btn0H !== 38 ||
      visE2EMetrics.btn1H !== 38 ||
      visE2EMetrics.ban1W <= 0 || visE2EMetrics.ban1H <= 0 ||
      !visE2EMetrics.hasSummaryTitle ||
      !visE2EMetrics.hidesSubLines ||
      !visE2EMetrics.hidesProratedRow ||
      !visE2EMetrics.hasAggDtoPill ||
      !visE2EMetrics.hasProratedTotal ||
      !visE2EMetrics.hasGlobalExecCheck ||
      !visE2EMetrics.hideSubBtnExist ||
      visE2EMetrics.scrollW > visE2EMetrics.clientW
    ) {
      throw new Error(`Fallo en E2E Visibilidad PDF / Prorrateo (${viewport.width}x${viewport.height}): ${JSON.stringify(visE2EMetrics)}`);
    }
    console.log(`✅ E2E Visibilidad PDF + Prorrateo (${viewport.width}x${viewport.height}): BtnVis0=${visE2EMetrics.btn0W}x${visE2EMetrics.btn0H}px (${visE2EMetrics.vis0Mode}), BtnVis1=${visE2EMetrics.btn1W}x${visE2EMetrics.btn1H}px (${visE2EMetrics.vis1Mode}), BannerProrate=${visE2EMetrics.ban1W}x${visE2EMetrics.ban1H}px, PDF=240,00 € (Dto. agregado OK), scrollW=${visE2EMetrics.scrollW}/${visE2EMetrics.clientW}px.`);

    // 14c. E2E Formato Multilínea / Puntos y Aparte en PDF + Unidad PA en Capítulos Mixtos
    const multilineMetrics = await page.evaluate(() => {
      const container = document.getElementById('partidas-container');
      if (!container) throw new Error('Falta #partidas-container en E2E multilínea');
      if (typeof populateForm === 'function') {
        populateForm({
          tipo: 'presupuesto',
          num: 'P-2026-MULTI',
          fecha: '2026-11-22',
          cliente: 'Cliente Tarima S.L.',
          partidas: [
            {
              desc: 'Restauración de tarima exterior (305 m²)\nTrabajaremos sobre las cinco zonas de tarima.\n\nNota sobre el lijado:\nNuestro consejo profesional es lijar toda la superficie.',
              cant: 1,
              unidad: 'h',
              precio: 7700,
              descuento: '-600',
              iva: 21,
              pdfVisibility: 'summary',
              subpartidas: [
                { desc: 'Mano de obra', cant: 50, unidad: 'h', precio: 100, iva: 21 },
                { desc: 'Aceite para teca', cant: 27, unidad: 'uds', precio: 100, iva: 21 }
              ]
            }
          ]
        });
      }

      const firstDesc = container.querySelector('.partida-row textarea.desc');
      if (!firstDesc) throw new Error('Falta textarea.desc tras populateForm');
      const expectedText = 'Restauración de tarima exterior (305 m²)\nTrabajaremos sobre las cinco zonas.\n\nNota sobre el lijado:\nNuestro consejo profesional.';
      firstDesc.value = expectedText;
      firstDesc.dispatchEvent(new Event('input', { bubbles: true }));

      const docData = typeof gatherDocData === 'function' ? gatherDocData() : null;
      if (!docData || !docData.partidas || !docData.partidas[0]) {
        throw new Error('gatherDocData() no devolvió partida multilínea');
      }
      if (!docData.partidas[0].desc.includes('\n\nNota sobre el lijado:')) {
        throw new Error('gatherDocData() perdió los puntos y aparte del textarea');
      }

      const modal = document.getElementById('modal-preview');
      const wasActive = modal ? modal.classList.contains('active') : false;
      const prevDisplay = modal ? modal.style.display : '';
      if (modal) {
        modal.classList.add('active');
        modal.style.display = 'flex';
      }
      if (typeof renderPartidasByLayout === 'function') {
        renderPartidasByLayout(docData, 'items-table', false);
      }

      const listEl = document.getElementById('d-partidas-list');
      const preEl = listEl ? listEl.querySelector('.pdf-desc-pre') : null;
      const tdEl = listEl ? listEl.querySelector('.items-table-grid tbody td') : null;
      const qtyCell = listEl ? (listEl.querySelector('.items-table-grid tbody .col-qty') || Array.from(listEl.querySelectorAll('.items-table-grid tbody td')).find(td => /^\s*\d+([.,]\d+)?\s+(PA|h|uds)\s*$/i.test(td.textContent))) : null;
      const preStyle = preEl ? getComputedStyle(preEl) : null;
      const tdStyle = tdEl ? getComputedStyle(tdEl) : null;
      const preRect = preEl ? preEl.getBoundingClientRect() : { width: 0, height: 0 };
      const listRect = listEl ? listEl.getBoundingClientRect() : { width: 0, height: 0 };
      const preText = preEl ? preEl.textContent : '';
      const qtyText = qtyCell ? qtyCell.textContent.trim() : '';

      const scrollW = document.documentElement.scrollWidth;
      const clientW = document.documentElement.clientWidth;
      const listOverflow = listEl ? (listEl.scrollWidth > listEl.clientWidth + 2) : false;

      if (modal && !wasActive) {
        modal.classList.remove('active');
        modal.style.display = prevDisplay || 'none';
      }

      return {
        preW: Math.round(preRect.width),
        preH: Math.round(preRect.height),
        listW: Math.round(listRect.width),
        whiteSpace: preStyle ? preStyle.whiteSpace : '',
        verticalAlign: tdStyle ? tdStyle.verticalAlign : '',
        hasBlankLine: preText.includes('\n\nNota sobre el lijado:'),
        qtyText,
        scrollW,
        clientW,
        listOverflow
      };
    });

    if (multilineMetrics.whiteSpace !== 'pre-wrap') {
      throw new Error(`Se esperaba white-space: pre-wrap en .pdf-desc-pre, recibido: ${multilineMetrics.whiteSpace}`);
    }
    if (multilineMetrics.verticalAlign !== 'top') {
      throw new Error(`Se esperaba vertical-align: top en .items-table-grid tbody td, recibido: ${multilineMetrics.verticalAlign}`);
    }
    if (!multilineMetrics.hasBlankLine) {
      throw new Error('El texto renderizado en .pdf-desc-pre no conservó el punto y aparte (\\n\\n)');
    }
    if (!multilineMetrics.qtyText.includes('PA') || multilineMetrics.qtyText.includes('h')) {
      throw new Error(`Unidad incorrecta en capítulo mixto resumido: "${multilineMetrics.qtyText}" (esperado "1 PA")`);
    }
    if (multilineMetrics.preW <= 0 || multilineMetrics.preH <= 45) {
      throw new Error(`Dimensiones inesperadas en .pdf-desc-pre multilínea: ${multilineMetrics.preW}x${multilineMetrics.preH}px`);
    }
    if (multilineMetrics.scrollW > multilineMetrics.clientW || multilineMetrics.listOverflow) {
      throw new Error(`Desbordamiento horizontal detectado en PDF multilínea: doc=${multilineMetrics.scrollW}/${multilineMetrics.clientW}, listOverflow=${multilineMetrics.listOverflow}`);
    }
    console.log(`✅ E2E PDF Multilínea + PA (${viewport.width}x${viewport.height}): .pdf-desc-pre=${multilineMetrics.preW}x${multilineMetrics.preH}px, whiteSpace=${multilineMetrics.whiteSpace}, tdAlign=${multilineMetrics.verticalAlign}, qty="${multilineMetrics.qtyText}", scrollW=${multilineMetrics.scrollW}/${multilineMetrics.clientW}px.`);

    // 14d. E2E Rediseño Editorial PDF A4: 4 Arquetipos, Albarán Valorado/Sin Valorar, Factura IBAN+Bizum+VeriFactu, Colofón Pro y Paginación 2+ Páginas
    const editorialMetrics = await page.evaluate(async () => {
      const origTpl = localStorage.getItem('pdf_setting_template');
      const origAf = localStorage.getItem('pdf_setting_autofit');
      const origUnval = localStorage.getItem('pdf_setting_albaran_unvalued');
      const origTier = localStorage.getItem('autogest_plan_tier');

      const docEl = document.getElementById('doc');
      if (!docEl) throw new Error('Falta #doc en DOM');

      // 1. Verificar 4 Arquetipos + migración + 0 solapamientos geométricos con Presupuesto
      localStorage.setItem('pdf_setting_autofit', 'false');
      const afEl = document.getElementById('pdf-setting-autofit');
      if (afEl) afEl.checked = false;

      const presDoc = {
        type: 'presupuesto',
        num: 'P-2026-ED01',
        fecha: '09/12/2026',
        cliente: 'Arquitectura Levante S.L.',
        dni: 'B98765432',
        direccion: 'Av. del Puerto 42, Valencia',
        contacto: 'obras@levante.es',
        concepto: 'Restauración integral de tarima exterior y pérgola de madera',
        anticipoRate: 40,
        conds: 'Presupuesto válido durante 30 días. Plazo de ejecución estimado: 10 días laborables.',
        partidas: [
          { desc: 'Restauración tarima ipe\nLijado integral y 2 manos de aceite teca.', cant: 1, unidad: 'PA', precio: 2500, dto: '10', dtoType: '%', iva: 21 },
          { desc: 'Pérgola pino tratado autoclave', cant: 1, unidad: 'uds', precio: 1200, iva: 21 }
        ]
      };

      const archetypeResults = {};
      for (const arch of ['swiss', 'boutique', 'craft', 'letterhead']) {
        const tplSel = document.getElementById('pdf-setting-template');
        if (tplSel) tplSel.value = arch;
        localStorage.setItem('pdf_setting_template', arch);
        buildDoc(presDoc);

        const hdrR = document.getElementById('doc-header').getBoundingClientRect();
        const cliR = document.getElementById('doc-zone-client').getBoundingClientRect();
        const bodyR = document.getElementById('doc-zone-body').getBoundingClientRect();
        const closeR = document.getElementById('doc-closing-block').getBoundingClientRect();
        const grandR = document.querySelector('#totales-table .tot-row-grand').getBoundingClientRect();
        const kpiR = document.getElementById('doc-kpi-strip').getBoundingClientRect();
        const recR = document.getElementById('doc-meta').getBoundingClientRect();
        const issuerR = document.getElementById('doc-left').getBoundingClientRect();
        const identR = document.getElementById('doc-right').getBoundingClientRect();

        const verticalOk = (hdrR.bottom <= cliR.top + 16) && (cliR.bottom <= bodyR.top + 4) && (bodyR.bottom <= closeR.top + 4);
        const letterheadRailOk = arch !== 'letterhead' || (issuerR.right <= identR.left + 2 && issuerR.right <= cliR.left + 2);
        const boutiqueKpiTopOk = arch !== 'boutique' || (kpiR.top < recR.top);

        if (!verticalOk || !letterheadRailOk || !boutiqueKpiTopOk || grandR.width <= 0 || grandR.height <= 0) {
          throw new Error(`Fallo geométrico en arquetipo ${arch}: verticalOk=${verticalOk}, lhRail=${letterheadRailOk}, bKpiTop=${boutiqueKpiTopOk}, grand=${grandR.width}x${grandR.height}`);
        }
        archetypeResults[arch] = {
          grandW: Math.round(grandR.width),
          grandH: Math.round(grandR.height),
          kpiW: Math.round(kpiR.width),
          kpiH: Math.round(kpiR.height)
        };
      }

      // 2. Verificar Albarán Valorado vs Sin Valorar
      const tplSel = document.getElementById('pdf-setting-template');
      if (tplSel) tplSel.value = 'craft';
      localStorage.setItem('pdf_setting_template', 'craft');
      const albBase = {
        type: 'albaran',
        num: 'ALB-2026-077',
        fecha: '09/12/2026',
        cliente: 'Talleres Sur S.L.',
        concepto: 'Entrega fase 1 mobiliario',
        iban: 'ES9121000418450200051332',
        partidas: [
          { desc: 'Módulo cajonera roble', cant: 3, unidad: 'uds', precio: 300, iva: 21 },
          { desc: 'Encimera compacta 240cm', cant: 1, unidad: 'uds', precio: 450, iva: 21 }
        ]
      };
      buildDoc({ ...albBase, albaranSinValorar: false });
      const albValTotVisible = getComputedStyle(document.getElementById('totales-wrap')).display !== 'none';
      buildDoc({ ...albBase, albaranSinValorar: true });
      const albUnvalTotHidden = getComputedStyle(document.getElementById('totales-wrap')).display === 'none';
      const albUnvalPayHidden = getComputedStyle(document.getElementById('doc-payment-card')).display === 'none';
      const albUnvalChecks = document.querySelectorAll('#d-partidas-list .alb-check-box').length;
      const albConfRect = document.querySelector('#doc-signature-block .doc-conformity-box--albaran')?.getBoundingClientRect();
      const albKpi3 = document.getElementById('doc-kpi-3-val')?.textContent || '';

      // 3. Factura 1 Página con IBAN formateado + Bizum QR + Sello VeriFactu Compacto + Freemium vs Pro + Vista Previa Real
      if (tplSel) tplSel.value = 'swiss';
      localStorage.setItem('pdf_setting_template', 'swiss');
      localStorage.removeItem('autogest_plan_tier');
      const factDoc = {
        type: 'factura',
        num: 'F-2026-108',
        fecha: '09/12/2026',
        vencimiento: '2026-12-30',
        cliente: 'Clínica Dental Sol S.L.',
        dni: 'B55443322',
        direccion: 'C/ Mayor 14, Madrid',
        concepto: 'Diseño y fabricación de mostrador recepción',
        banco: 'BBVA',
        titular: 'Autogest Estudio S.L.',
        iban: 'ES9121000418450200051332',
        bizumPhone: '611 222 333',
        bizumEnabled: true,
        hash: '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        prevHash: 'abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
        partidas: [
          { desc: 'Mostrador recepción lacado blanco', cant: 1, unidad: 'uds', precio: 1800, dto: '150', dtoType: '€', iva: 21 }
        ]
      };
      buildDoc(factDoc);
      const ibanFormattedOk = (document.getElementById('d-bancarios')?.textContent || '').includes('ES91 2100 0418 4502 0005 1332');
      const sifRect = document.getElementById('sif-compliance-container').getBoundingClientRect();
      const sifQrRect = document.getElementById('sif-qr-wrap').getBoundingClientRect();
      const payRect = document.getElementById('doc-payment-card').getBoundingClientRect();
      const freeColophonVisible = getComputedStyle(document.querySelector('#doc-colophon .doc-colophon-brand')).display !== 'none';

      localStorage.setItem('autogest_plan_tier', 'pro');
      buildDoc(factDoc);
      const proColophonHidden = getComputedStyle(document.querySelector('#doc-colophon .doc-colophon-brand')).display === 'none';
      localStorage.removeItem('autogest_plan_tier');

      // 4. Documento largo 2+ páginas (paginación real en los 4 Arquetipos + Vista Previa Real apilada)
      const longPartidas = [];
      for (let i = 1; i <= 22; i++) {
        longPartidas.push({
          desc: `Partida obra #${i} · Suministro e instalación\nDetalle técnico de ejecución y acabados incluidos.`,
          cant: 2,
          unidad: 'm2',
          precio: 75,
          iva: 21
        });
      }
      const longDoc = { ...factDoc, num: 'F-2026-LONG2P', partidas: longPartidas };
      const multiPageCounts = {};
      for (const arch of ['swiss', 'boutique', 'craft', 'letterhead']) {
        if (tplSel) tplSel.value = arch;
        localStorage.setItem('pdf_setting_template', arch);
        buildDoc(longDoc);
        const pag = paginateDocIntoA4Sheets(docEl, longDoc);
        try {
          if (pag.pageCount < 2) throw new Error(`Arquetipo ${arch} no paginó doc largo (>=2 págs): got ${pag.pageCount}`);
          const p1R = pag.pages[0].getBoundingClientRect();
          const lastPage = pag.pages[pag.pages.length - 1];
          const lastPageR = lastPage.getBoundingClientRect();
          const lastClosingR = lastPage.querySelector('.doc-closing-block')?.getBoundingClientRect();
          if (Math.round(p1R.width) !== 794 || Math.round(p1R.height) !== 1123) {
            throw new Error(`Dimensiones A4 incorrectas en ${arch}: ${p1R.width}x${p1R.height}`);
          }
          if (!lastClosingR || lastClosingR.bottom > lastPageR.bottom + 2) {
            throw new Error(`Bloque de cierre cortado en ${arch}`);
          }
          if (!pag.pages[0].textContent.includes('Suma y sigue') || !pag.pages[1].textContent.includes('Suma anterior')) {
            throw new Error(`Falta Suma y sigue / Suma anterior en ${arch}`);
          }
          multiPageCounts[arch] = pag.pageCount;
        } finally {
          pag.cleanup();
        }
      }

      // Abrir vista previa real (#modal-preview) con el documento largo de 2+ páginas en swiss
      if (tplSel) tplSel.value = 'swiss';
      localStorage.setItem('pdf_setting_template', 'swiss');
      const { canvases } = await renderPaginatedDocCanvases(longDoc);
      renderPreviewModalFromCanvases(canvases, longDoc);
      const modalRect = document.getElementById('modal-preview').getBoundingClientRect();
      const sheetImgs = Array.from(document.querySelectorAll('#preview-pages-stack .preview-a4-sheet-img'));
      for (const img of sheetImgs) {
        if (img.decode) {
          try { await img.decode(); } catch (e) {}
        }
      }
      const firstImgRect = sheetImgs[0] ? sheetImgs[0].getBoundingClientRect() : { width: 0, height: 0 };
      const previewScrollW = document.documentElement.scrollWidth;
      const previewClientW = document.documentElement.clientWidth;
      closePreview();

      // Restaurar localStorage
      if (origTpl !== null) localStorage.setItem('pdf_setting_template', origTpl); else localStorage.removeItem('pdf_setting_template');
      if (origAf !== null) localStorage.setItem('pdf_setting_autofit', origAf); else localStorage.removeItem('pdf_setting_autofit');
      if (origUnval !== null) localStorage.setItem('pdf_setting_albaran_unvalued', origUnval); else localStorage.removeItem('pdf_setting_albaran_unvalued');
      if (origTier !== null) localStorage.setItem('autogest_plan_tier', origTier); else localStorage.removeItem('autogest_plan_tier');

      return {
        archetypeResults,
        albValTotVisible,
        albUnvalTotHidden,
        albUnvalPayHidden,
        albUnvalChecks,
        albConfW: albConfRect ? Math.round(albConfRect.width) : 0,
        albConfH: albConfRect ? Math.round(albConfRect.height) : 0,
        albKpi3HasNoEuro: !albKpi3.includes('€'),
        ibanFormattedOk,
        sifW: Math.round(sifRect.width),
        sifH: Math.round(sifRect.height),
        sifQrW: Math.round(sifQrRect.width),
        sifQrH: Math.round(sifQrRect.height),
        payW: Math.round(payRect.width),
        payH: Math.round(payRect.height),
        freeColophonVisible,
        proColophonHidden,
        multiPageCounts,
        modalW: Math.round(modalRect.width),
        modalH: Math.round(modalRect.height),
        previewPagesCount: sheetImgs.length,
        firstImgW: Math.round(firstImgRect.width),
        firstImgH: Math.round(firstImgRect.height),
        previewScrollW,
        previewClientW
      };
    });

    if (
      !editorialMetrics.albValTotVisible ||
      !editorialMetrics.albUnvalTotHidden ||
      !editorialMetrics.albUnvalPayHidden ||
      editorialMetrics.albUnvalChecks < 2 ||
      editorialMetrics.albConfW <= 0 || editorialMetrics.albConfH <= 0 ||
      !editorialMetrics.albKpi3HasNoEuro ||
      !editorialMetrics.ibanFormattedOk ||
      editorialMetrics.sifW <= 0 || editorialMetrics.sifQrW < 60 ||
      editorialMetrics.payW <= 0 || editorialMetrics.payH <= 0 ||
      !editorialMetrics.freeColophonVisible || !editorialMetrics.proColophonHidden ||
      editorialMetrics.previewPagesCount < 2 ||
      editorialMetrics.firstImgW <= 0 || editorialMetrics.firstImgH <= 0 ||
      editorialMetrics.previewScrollW > editorialMetrics.previewClientW
    ) {
      throw new Error(`Fallo en E2E Rediseño Editorial PDF A4 (${viewport.width}x${viewport.height}): ${JSON.stringify(editorialMetrics)}`);
    }
    console.log(`✅ E2E Editorial PDF A4 (${viewport.width}x${viewport.height}): 4 Arquetipos OK [swiss Grand=${editorialMetrics.archetypeResults.swiss.grandW}x${editorialMetrics.archetypeResults.swiss.grandH}px, lh Grand=${editorialMetrics.archetypeResults.letterhead.grandW}x${editorialMetrics.archetypeResults.letterhead.grandH}px], AlbaránConf=${editorialMetrics.albConfW}x${editorialMetrics.albConfH}px (${editorialMetrics.albUnvalChecks} checks), PayCard=${editorialMetrics.payW}x${editorialMetrics.payH}px, SIF=${editorialMetrics.sifW}x${editorialMetrics.sifH}px (QR ${editorialMetrics.sifQrW}x${editorialMetrics.sifQrH}px), Preview=${editorialMetrics.previewPagesCount} págs (${editorialMetrics.firstImgW}x${editorialMetrics.firstImgH}px), scrollW=${editorialMetrics.previewScrollW}/${editorialMetrics.previewClientW}px.`);

    // E2E Google Drive Expirado + Consolidación Veri*Factu (#modal-sif-split-diff)
    const gdriveSifMetrics = await page.evaluate(async () => {
      const editor = document.getElementById('view-editor');
      if (editor) { editor.classList.remove('active', 'v2-open'); editor.style.display = 'none'; }

      // 1. Verificar estado Google Drive expirado en Ajustes > Seguridad
      if (typeof switchV2Hub === 'function') switchV2Hub('hub-ajustes', 'ajustes-perfil', false);
      if (typeof switchConfigTab === 'function') switchConfigTab('seguridad');
      const syncSel = document.getElementById('cfg-sync-provider');
      if (syncSel) {
        syncSel.value = 'gdrive';
        if (typeof toggleSyncProviderUI === 'function') toggleSyncProviderUI();
      }
      localStorage.setItem('autogest_sync_provider', 'gdrive');
      localStorage.setItem('autogest_gdrive_token', 'expired_e2e_tok');
      localStorage.setItem('autogest_gdrive_expires_at', String(Date.now() - 5000));
      if (typeof initGoogleDrive === 'function') initGoogleDrive();

      const gStatusEl = document.getElementById('gdrive-status');
      const gBtnEl = document.getElementById('btn-gdrive-login');
      const gStatusRect = gStatusEl ? gStatusEl.getBoundingClientRect() : null;
      const gBtnRect = gBtnEl ? gBtnEl.getBoundingClientRect() : null;
      const gStatusText = gStatusEl ? gStatusEl.innerText.trim() : '';

      // 2. Verificar mergeSnapshots split-brain -> isSifDraft -> #modal-sif-split-diff
      const genesis = '0000000000000000000000000000000000000000000000000000000000000000';
      const prof = { emisorNif: 'B12345678' };
      const f1 = { id: 1, type: 'factura', num: 'F-2026-001', fecha: '2026-11-01', bruto: 100, ivaAmt: 21, total: 121, timestamp: 1700000001000, prevHash: genesis };
      f1.hash = await generateSifHash(f1, genesis, prof);
      const f2L = { id: 2, type: 'factura', num: 'F-2026-002', fecha: '2026-11-02', bruto: 200, ivaAmt: 42, total: 242, timestamp: 1700000002000, prevHash: f1.hash };
      f2L.hash = await generateSifHash(f2L, f1.hash, prof);
      const f2R = { id: 2, type: 'factura', num: 'F-2026-003', fecha: '2026-11-02', bruto: 300, ivaAmt: 63, total: 363, timestamp: 1700000003000, prevHash: f1.hash };
      f2R.hash = await generateSifHash(f2R, f1.hash, prof);

      const merged = mergeSnapshots({ docs: [f1, f2L] }, { docs: [f1, f2R] });
      await importBackupData(merged);
      await openSifSplitDiffModal();

      const modalEl = document.getElementById('modal-sif-split-diff');
      const modalContent = modalEl ? modalEl.querySelector('.disclaimer-modal-content') : null;
      const consolidateBtn = modalEl ? modalEl.querySelector('.sif-btn-consolidate') : null;
      const modalRect = modalContent ? modalContent.getBoundingClientRect() : null;
      const btnRect = consolidateBtn ? consolidateBtn.getBoundingClientRect() : null;

      return {
        gStatusText,
        gStatusW: gStatusRect ? Math.round(gStatusRect.width) : 0,
        gStatusH: gStatusRect ? Math.round(gStatusRect.height) : 0,
        gBtnW: gBtnRect ? Math.round(gBtnRect.width) : 0,
        gBtnH: gBtnRect ? Math.round(gBtnRect.height) : 0,
        modalW: modalRect ? Math.round(modalRect.width) : 0,
        modalH: modalRect ? Math.round(modalRect.height) : 0,
        btnW: btnRect ? Math.round(btnRect.width) : 0,
        btnH: btnRect ? Math.round(btnRect.height) : 0,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });

    if (
      !gdriveSifMetrics.gStatusText.includes('Sesión de Google expirada') ||
      gdriveSifMetrics.gStatusW <= 0 || gdriveSifMetrics.gBtnW <= 0 ||
      gdriveSifMetrics.modalW <= 0 || gdriveSifMetrics.modalH <= 0 ||
      gdriveSifMetrics.btnW <= 0 || gdriveSifMetrics.btnH <= 0 ||
      gdriveSifMetrics.scrollW > gdriveSifMetrics.clientW
    ) {
      throw new Error(`Fallo en E2E Google Drive Expirado / Modal SIF (${viewport.width}x${viewport.height}): ${JSON.stringify(gdriveSifMetrics)}`);
    }

    // Simular clic real del usuario en "Consolidar y Sellar Secuencialmente"
    await page.click('#modal-sif-split-diff .sif-btn-consolidate');
    await page.waitForTimeout(300);
    const afterConsolidate = await page.evaluate(async () => {
      const docs = await getAllFromDB();
      const audit = await verifySifChain(docs, { emisorNif: 'B12345678' });
      const modal = document.getElementById('modal-sif-split-diff');
      const modalHidden = !modal || modal.style.display === 'none';
      return {
        isValid: audit.isValid,
        signedCount: audit.signedCount,
        draftCount: audit.draftCount,
        modalHidden
      };
    });

    if (!afterConsolidate.isValid || afterConsolidate.signedCount !== 3 || afterConsolidate.draftCount !== 0 || !afterConsolidate.modalHidden) {
      throw new Error(`Fallo consolidando borrador SIF vía clic real (${viewport.width}x${viewport.height}): ${JSON.stringify(afterConsolidate)}`);
    }
    console.log(`✅ E2E Google Drive + SIF Split (${viewport.width}x${viewport.height}): gdriveStatus=${gdriveSifMetrics.gStatusW}x${gdriveSifMetrics.gStatusH}px, gdriveBtn=${gdriveSifMetrics.gBtnW}x${gdriveSifMetrics.gBtnH}px, modalSIF=${gdriveSifMetrics.modalW}x${gdriveSifMetrics.modalH}px, btnConsolidar=${gdriveSifMetrics.btnW}x${gdriveSifMetrics.btnH}px, cadena sellada=${afterConsolidate.signedCount}/3 (isValid=${afterConsolidate.isValid}).`);

    // E2E Fase A Microinteracciones: Quick New interruptible + Sliding Tab Indicators + Reduced Motion + Sticky integridad
    await page.click('#btn-v3-quick-new');
    await page.waitForTimeout(200);
    const quickMenuOpenMetrics = await page.evaluate(() => {
      const btn = document.getElementById('btn-v3-quick-new');
      const menu = document.getElementById('v3-quick-new-menu');
      const bRect = btn ? btn.getBoundingClientRect() : null;
      const mRect = menu ? menu.getBoundingClientRect() : null;
      return {
        expanded: btn ? btn.getAttribute('aria-expanded') : null,
        hidden: menu ? menu.hidden : true,
        btnW: bRect ? Math.round(bRect.width) : 0,
        btnH: bRect ? Math.round(bRect.height) : 0,
        menuW: mRect ? Math.round(mRect.width) : 0,
        menuH: mRect ? Math.round(mRect.height) : 0
      };
    });
    if (quickMenuOpenMetrics.expanded !== 'true' || quickMenuOpenMetrics.hidden || quickMenuOpenMetrics.menuW <= 0 || quickMenuOpenMetrics.menuH <= 0) {
      throw new Error(`Fallo abriendo #btn-v3-quick-new (${viewport.width}x${viewport.height}): ${JSON.stringify(quickMenuOpenMetrics)}`);
    }

    // Prueba de interrumpibilidad (#12): cerrar e interrumpir reabriendo en 30ms, luego cerrar definitivamente
    await page.click('#btn-v3-quick-new');
    await page.waitForTimeout(30);
    await page.click('#btn-v3-quick-new');
    await page.waitForTimeout(220);
    const quickMenuInterruptState = await page.evaluate(() => {
      const btn = document.getElementById('btn-v3-quick-new');
      const menu = document.getElementById('v3-quick-new-menu');
      return { expanded: btn ? btn.getAttribute('aria-expanded') : null, hidden: menu ? menu.hidden : true };
    });
    if (quickMenuInterruptState.expanded !== 'true' || quickMenuInterruptState.hidden) {
      throw new Error(`Fallo de interrumpibilidad en #v3-quick-new-menu (${viewport.width}x${viewport.height}): ${JSON.stringify(quickMenuInterruptState)}`);
    }
    await page.click('#btn-v3-quick-new');
    await page.waitForTimeout(200);

    // Indicador deslizante (#2) en Navegación Principal y Subtabs de Ventas
    await page.click('.v2-nav-btn[data-hub="hub-ventas"]');
    await page.waitForTimeout(260);
    const ventasIndBefore = await page.evaluate(() => {
      const navInd = document.querySelector('.v2-bottom-nav .v3-tab-indicator');
      const tabInd = document.querySelector('#view-hub-ventas .v2-hub-tabs-bar .v3-tab-indicator');
      const tabs = Array.from(document.querySelectorAll('#view-hub-ventas .v2-hub-tabs-bar .v2-hub-tab')).filter(t => t.offsetWidth > 0);
      const navRect = navInd ? navInd.getBoundingClientRect() : null;
      const tabRect = tabInd ? tabInd.getBoundingClientRect() : null;
      return {
        navW: navRect ? Math.round(navRect.width) : 0,
        navH: navRect ? Math.round(navRect.height) : 0,
        indLeft: tabRect ? Math.round(tabRect.left) : 0,
        indW: tabRect ? Math.round(tabRect.width) : 0,
        indH: tabRect ? Math.round(tabRect.height) : 0,
        secondSubtab: tabs[1] ? tabs[1].getAttribute('data-subtab') : null
      };
    });
    if (ventasIndBefore.navW <= 0 || ventasIndBefore.navH <= 0 || ventasIndBefore.indW <= 0 || ventasIndBefore.indH <= 0 || !ventasIndBefore.secondSubtab) {
      throw new Error(`Indicador deslizante no visible en hub-ventas (${viewport.width}x${viewport.height}): ${JSON.stringify(ventasIndBefore)}`);
    }

    await page.click(`#view-hub-ventas .v2-hub-tab[data-subtab="${ventasIndBefore.secondSubtab}"]`);
    await page.waitForTimeout(260);
    const ventasIndAfter = await page.evaluate((subId) => {
      const tabInd = document.querySelector('#view-hub-ventas .v2-hub-tabs-bar .v3-tab-indicator');
      const activeTab = document.querySelector(`#view-hub-ventas .v2-hub-tab[data-subtab="${subId}"]`);
      const pane = document.getElementById(`v2-subpane-${subId}`);
      const indRect = tabInd ? tabInd.getBoundingClientRect() : null;
      const actRect = activeTab ? activeTab.getBoundingClientRect() : null;
      return {
        indLeft: indRect ? Math.round(indRect.left) : 0,
        indW: indRect ? Math.round(indRect.width) : 0,
        actLeft: actRect ? Math.round(actRect.left) : 0,
        actW: actRect ? Math.round(actRect.width) : 0,
        paneTransform: pane ? getComputedStyle(pane).transform : ''
      };
    }, ventasIndBefore.secondSubtab);
    if (ventasIndAfter.indLeft === ventasIndBefore.indLeft || Math.abs(ventasIndAfter.indLeft - ventasIndAfter.actLeft) > 4 || ventasIndAfter.paneTransform !== 'none') {
      throw new Error(`Fallo indicador subtabs o transform residual (${viewport.width}x${viewport.height}): before=${JSON.stringify(ventasIndBefore)} after=${JSON.stringify(ventasIndAfter)}`);
    }

    // Toggle "Animaciones reducidas" e indicador underline en Ajustes > Diseño
    await page.click('.v2-nav-btn[data-hub="hub-ajustes"]');
    await page.waitForTimeout(260);
    await page.click('#view-hub-ajustes .config-tabs button[onclick*="diseno"]');
    await page.waitForTimeout(260);
    const cfgBefore = await page.evaluate(() => {
      const ind = document.querySelector('#view-hub-ajustes .config-tabs.v3-underline-tabs .v3-tab-indicator');
      const btn = document.getElementById('cfg-reduced-motion');
      const indRect = ind ? ind.getBoundingClientRect() : null;
      const btnRect = btn ? btn.getBoundingClientRect() : null;
      return {
        indW: indRect ? Math.round(indRect.width) : 0,
        indH: indRect ? Math.round(indRect.height) : 0,
        btnW: btnRect ? Math.round(btnRect.width) : 0,
        btnH: btnRect ? Math.round(btnRect.height) : 0
      };
    });
    if (cfgBefore.indW <= 0 || cfgBefore.indH <= 0 || cfgBefore.btnW <= 0 || cfgBefore.btnH <= 0) {
      throw new Error(`Fallo en Ajustes > Diseño / underline indicator (${viewport.width}x${viewport.height}): ${JSON.stringify(cfgBefore)}`);
    }
    await page.click('#cfg-reduced-motion');
    const rmActive = await page.evaluate(() => ({
      hasClass: document.body.classList.contains('reduced-motion'),
      stored: localStorage.getItem('autogest_reduced_motion'),
      pressed: document.getElementById('cfg-reduced-motion')?.getAttribute('aria-pressed')
    }));
    if (!rmActive.hasClass || rmActive.stored !== 'true' || rmActive.pressed !== 'true') {
      throw new Error(`Fallo activando Animaciones reducidas (${viewport.width}x${viewport.height}): ${JSON.stringify(rmActive)}`);
    }
    await page.click('#cfg-reduced-motion');

    // E2E Scrollbar Gutter Stable + Fase B (#3, #4, #8, #10)
    await page.click('#view-hub-ajustes .config-tabs button[onclick*="activos"]');
    await page.waitForTimeout(240);
    const leftActivos = await page.evaluate(() => {
      const tabs = document.querySelector('#view-hub-ajustes .config-tabs');
      const hdr = document.querySelector('.v2-header');
      return {
        gutter: getComputedStyle(document.documentElement).scrollbarGutter,
        tabsLeft: tabs ? Math.round(tabs.getBoundingClientRect().left) : 0,
        hdrLeft: hdr ? Math.round(hdr.getBoundingClientRect().left) : 0
      };
    });
    await page.click('#view-hub-ajustes .config-tabs button[onclick*="empresa"]');
    await page.waitForTimeout(240);
    const leftEmpresa = await page.evaluate(() => {
      const tabs = document.querySelector('#view-hub-ajustes .config-tabs');
      const hdr = document.querySelector('.v2-header');
      return {
        tabsLeft: tabs ? Math.round(tabs.getBoundingClientRect().left) : 0,
        hdrLeft: hdr ? Math.round(hdr.getBoundingClientRect().left) : 0
      };
    });
    if (leftActivos.gutter !== 'stable' || Math.abs(leftActivos.tabsLeft - leftEmpresa.tabsLeft) > 1 || Math.abs(leftActivos.hdrLeft - leftEmpresa.hdrLeft) > 1) {
      throw new Error(`Salto lateral o falta scrollbar-gutter: stable (${viewport.width}x${viewport.height}): activos=${JSON.stringify(leftActivos)} empresa=${JSON.stringify(leftEmpresa)}`);
    }

    // #8 Hover labels y API Fase B (#3 Count-Up / #10 FLIP)
    const phaseBHeaderAndApi = await page.evaluate((vw) => {
      const privLbl = document.querySelector('#btn-privacy .v3-hover-label');
      const lblStyle = privLbl ? getComputedStyle(privLbl) : null;
      const lblRect = privLbl ? privLbl.getBoundingClientRect() : null;
      return {
        hasLabel: Boolean(privLbl),
        lblDisplay: lblStyle ? lblStyle.display : '',
        lblW: lblRect ? Math.round(lblRect.width) : -1,
        hasAnimateNumber: typeof window.V3Motion?.animateNumber === 'function',
        hasFlip: typeof window.V3Motion?.playFlipRects === 'function',
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    }, viewport.width);
    if (
      !phaseBHeaderAndApi.hasLabel ||
      !phaseBHeaderAndApi.hasAnimateNumber ||
      !phaseBHeaderAndApi.hasFlip ||
      (viewport.width < 992 && phaseBHeaderAndApi.lblDisplay !== 'none') ||
      (viewport.width >= 992 && phaseBHeaderAndApi.lblW !== 0) ||
      phaseBHeaderAndApi.scrollW > phaseBHeaderAndApi.clientW
    ) {
      throw new Error(`Fallo en #8 Hover Labels / API Fase B (${viewport.width}x${viewport.height}): ${JSON.stringify(phaseBHeaderAndApi)}`);
    }

    // #4 Modal desde origen (Gasto Modal)
    await page.evaluate(() => { if (typeof openGastoModal === 'function') openGastoModal(); });
    await page.waitForTimeout(260);
    const modalOriginMetrics = await page.evaluate(() => {
      const dlg = document.querySelector('#modal-gasto-editor .v3-sheet-dialog');
      const r = dlg ? dlg.getBoundingClientRect() : null;
      const tf = dlg ? getComputedStyle(dlg).transform : '';
      if (typeof closeGastoModal === 'function') closeGastoModal();
      return {
        w: r ? Math.round(r.width) : 0,
        h: r ? Math.round(r.height) : 0,
        transform: tf
      };
    });
    if (modalOriginMetrics.w <= 0 || modalOriginMetrics.h <= 0 || modalOriginMetrics.transform !== 'none') {
      throw new Error(`Fallo en #4 Modal desde origen (${viewport.width}x${viewport.height}): ${JSON.stringify(modalOriginMetrics)}`);
    }

    // Editor #tab-partidas: verificar que #partidas-live-summary sigue intacto y sin transform residual ni desbordamiento
    await page.evaluate(() => { if (typeof goToEditor === 'function') goToEditor('factura'); });
    await page.waitForTimeout(150);
    await page.click('#view-editor .bottom-nav button[onclick*="tab-partidas"]');
    await page.waitForTimeout(260);
    const editorMotionMetrics = await page.evaluate(() => {
      const pane = document.getElementById('tab-partidas');
      const pls = document.getElementById('partidas-live-summary');
      const edInd = document.querySelector('#view-editor .bottom-nav .v3-tab-indicator');
      const plsInd = document.querySelector('.pls-mode-toggle .v3-tab-indicator');
      const plsRect = pls ? pls.getBoundingClientRect() : null;
      const edRect = edInd ? edInd.getBoundingClientRect() : null;
      const pmRect = plsInd ? plsInd.getBoundingClientRect() : null;
      return {
        paneTransform: pane ? getComputedStyle(pane).transform : '',
        plsW: plsRect ? Math.round(plsRect.width) : 0,
        plsH: plsRect ? Math.round(plsRect.height) : 0,
        edIndW: edRect ? Math.round(edRect.width) : 0,
        edIndH: edRect ? Math.round(edRect.height) : 0,
        plsIndW: pmRect ? Math.round(pmRect.width) : 0,
        plsIndH: pmRect ? Math.round(pmRect.height) : 0,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });
    if (
      editorMotionMetrics.paneTransform !== 'none' ||
      editorMotionMetrics.plsW <= 0 || editorMotionMetrics.plsH <= 0 ||
      editorMotionMetrics.edIndW <= 0 || editorMotionMetrics.plsIndW <= 0 ||
      editorMotionMetrics.scrollW > editorMotionMetrics.clientW
    ) {
      throw new Error(`Fallo integridad Editor/Sticky en Fase A (${viewport.width}x${viewport.height}): ${JSON.stringify(editorMotionMetrics)}`);
    }

    // E2E Fase C (#11 Drag & Drop suave + #13 Deshacer animado en #partidas-container)
    const dragSetup = await page.evaluate(() => {
      if (typeof partidas !== 'undefined' && Array.isArray(partidas)) {
        partidas.splice(0, partidas.length,
          { desc: 'Partida Uno', cant: 1, unidad: 'uds', precio: 100, iva: 21 },
          { desc: 'Partida Dos', cant: 1, unidad: 'uds', precio: 200, iva: 21 }
        );
        if (typeof renderPartidas === 'function') renderPartidas();
        if (typeof updateTotals === 'function') updateTotals();
      }
      const handles = document.querySelectorAll('#partidas-container > .partida-row .drag-handle');
      const rows = document.querySelectorAll('#partidas-container > .partida-row');
      if (handles[0] && typeof handles[0].scrollIntoView === 'function') {
        handles[0].scrollIntoView({ block: 'center' });
      }
      const h0 = handles[0] ? handles[0].getBoundingClientRect() : null;
      const r0 = rows[0] ? rows[0].getBoundingClientRect() : null;
      const r1 = rows[1] ? rows[1].getBoundingClientRect() : null;
      const touchAct = handles[0] ? getComputedStyle(handles[0]).touchAction : '';
      return {
        handleW: h0 ? Math.round(h0.width) : 0,
        handleH: h0 ? Math.round(h0.height) : 0,
        startX: h0 ? h0.left + h0.width / 2 : 0,
        startY: h0 ? h0.top + h0.height / 2 : 0,
        dropY: r1 ? r1.top + r1.height * 0.72 : 0,
        r0H: r0 ? Math.round(r0.height) : 0,
        touchAct
      };
    });
    if (dragSetup.handleW <= 0 || dragSetup.handleH <= 0 || dragSetup.touchAct !== 'none') {
      throw new Error(`Fallo en setup .drag-handle Fase C (${viewport.width}x${viewport.height}): ${JSON.stringify(dragSetup)}`);
    }

    await page.mouse.move(dragSetup.startX, dragSetup.startY);
    await page.mouse.down();
    await page.mouse.move(dragSetup.startX, dragSetup.dropY, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(240);

    const afterDrag = await page.evaluate(() => {
      const rows = document.querySelectorAll('#partidas-container > .partida-row');
      const transforms = Array.from(rows).map(r => r.style.transform || '');
      return {
        firstDesc: typeof partidas !== 'undefined' && partidas[0] ? partidas[0].desc : '',
        secondDesc: typeof partidas !== 'undefined' && partidas[1] ? partidas[1].desc : '',
        transforms
      };
    });
    if (afterDrag.firstDesc !== 'Partida Dos' || afterDrag.secondDesc !== 'Partida Uno' || afterDrag.transforms.some(Boolean)) {
      throw new Error(`Fallo en #11 Drag & Drop suave (${viewport.width}x${viewport.height}): ${JSON.stringify(afterDrag)}`);
    }

    // #13 Deshacer animado: borrar la segunda fila ("Partida Uno") y pulsar #btn-v3-undo
    await page.click('#partidas-container > .partida-row:nth-child(2) .del-btn');
    await page.waitForTimeout(140);
    const undoShown = await page.evaluate(() => {
      const toast = document.getElementById('v3-undo-toast');
      const rect = toast ? toast.getBoundingClientRect() : null;
      return {
        len: typeof partidas !== 'undefined' ? partidas.length : -1,
        hidden: toast ? toast.hidden : true,
        w: rect ? Math.round(rect.width) : 0,
        h: rect ? Math.round(rect.height) : 0
      };
    });
    if (undoShown.len !== 1 || undoShown.hidden || undoShown.w <= 0 || undoShown.h <= 0) {
      throw new Error(`Fallo mostrando #v3-undo-toast (#13) (${viewport.width}x${viewport.height}): ${JSON.stringify(undoShown)}`);
    }

    await page.click('#btn-v3-undo');
    await page.waitForTimeout(260);
    const afterUndo = await page.evaluate(() => {
      const toast = document.getElementById('v3-undo-toast');
      return {
        len: typeof partidas !== 'undefined' ? partidas.length : -1,
        secondDesc: typeof partidas !== 'undefined' && partidas[1] ? partidas[1].desc : '',
        toastHidden: toast ? toast.hidden : true,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });
    if (afterUndo.len !== 2 || afterUndo.secondDesc !== 'Partida Uno' || !afterUndo.toastHidden || afterUndo.scrollW > afterUndo.clientW) {
      throw new Error(`Fallo ejecutando #btn-v3-undo (#13) (${viewport.width}x${viewport.height}): ${JSON.stringify(afterUndo)}`);
    }

    console.log(`✅ E2E Fase A+B+C Motion (${viewport.width}x${viewport.height}): quickBtn=${quickMenuOpenMetrics.btnW}x${quickMenuOpenMetrics.btnH}px, quickMenu=${quickMenuOpenMetrics.menuW}x${quickMenuOpenMetrics.menuH}px, navInd=${ventasIndBefore.navW}x${ventasIndBefore.navH}px, subtabInd=${ventasIndAfter.indW}px(left:${ventasIndBefore.indLeft}->${ventasIndAfter.indLeft}), cfgUnderline=${cfgBefore.indW}x${cfgBefore.indH}px, btnReducedMotion=${cfgBefore.btnW}x${cfgBefore.btnH}px, gutter=${leftActivos.gutter}(left:${leftActivos.tabsLeft}->${leftEmpresa.tabsLeft}), gastoSheet=${modalOriginMetrics.w}x${modalOriginMetrics.h}px, hoverLblW=${phaseBHeaderAndApi.lblW}px(${phaseBHeaderAndApi.lblDisplay}), dragHandle=${dragSetup.handleW}x${dragSetup.handleH}px, undoToast=${undoShown.w}x${undoShown.h}px, pls=${editorMotionMetrics.plsW}x${editorMotionMetrics.plsH}px.`);

    // E2E Dashboard Period Selector Opción B + Popover Compacto + Histórico Dinámico + Reset al salir
    await page.evaluate(async () => {
      if (typeof closeEditor === 'function') closeEditor();
      await saveToDB({
        id: 999901,
        type: 'factura',
        num: 'F-2019-901',
        fecha: '2019-04-10',
        cliente: 'Histórico 2019',
        bruto: 100,
        ivaRate: 21,
        ivaAmt: 21,
        total: 121,
        status: 'cobrada',
        timestamp: new Date('2019-04-10T10:00:00Z').getTime()
      });
      if (typeof switchV2Hub === 'function') switchV2Hub('hub-inicio', null, false);
      if (typeof updateDashboard === 'function') await updateDashboard();
    });
    await page.waitForTimeout(260);

    // 1er clic en Año (estando en Mes) cambia a Año sin abrir popover
    await page.click('#d-btn-anio');
    await page.waitForTimeout(220);
    const periodStep1 = await page.evaluate(() => {
      const pop = document.getElementById('v3-select-popover');
      const bar = document.querySelector('.dashboard-period-selector');
      const bMes = document.getElementById('d-btn-mes');
      const bAnio = document.getElementById('d-btn-anio');
      const barRect = bar ? bar.getBoundingClientRect() : null;
      const mesRect = bMes ? bMes.getBoundingClientRect() : null;
      const anioRect = bAnio ? bAnio.getBoundingClientRect() : null;
      return {
        activePeriod: typeof activeDashPeriod !== 'undefined' ? activeDashPeriod : '',
        anioActive: bAnio ? bAnio.classList.contains('active') : false,
        popHidden: pop ? pop.hidden : true,
        barW: barRect ? Math.round(barRect.width) : 0,
        barH: barRect.height ? Math.round(barRect.height) : 0,
        mesW: mesRect ? Math.round(mesRect.width) : 0,
        mesH: mesRect ? Math.round(mesRect.height) : 0,
        anioW: anioRect ? Math.round(anioRect.width) : 0,
        anioH: anioRect ? Math.round(anioRect.height) : 0
      };
    });
    if (periodStep1.activePeriod !== 'anio' || !periodStep1.anioActive || !periodStep1.popHidden) {
      throw new Error(`Fallo 1er toque en #d-btn-anio (${viewport.width}x${viewport.height}): ${JSON.stringify(periodStep1)}`);
    }

    // 2o clic en Año (ya activo) despliega popover compacto con scroll y >= 7 años (hasta 2019)
    await page.click('#d-btn-anio');
    await page.waitForTimeout(220);
    const periodPopMetrics = await page.evaluate(() => {
      const pop = document.getElementById('v3-select-popover');
      const r = pop ? pop.getBoundingClientRect() : null;
      const opts = pop ? pop.querySelectorAll('.v3-select-option') : [];
      const has2019 = Array.from(opts).some(o => o.dataset.value === '2019');
      return {
        hidden: pop ? pop.hidden : true,
        w: r ? Math.round(r.width) : 0,
        h: r ? Math.round(r.height) : 0,
        left: r ? Math.round(r.left) : -1,
        right: r ? Math.round(r.right) : 9999,
        optCount: opts.length,
        has2019,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });
    if (
      periodPopMetrics.hidden || !periodPopMetrics.has2019 || periodPopMetrics.optCount < 7 ||
      periodPopMetrics.h <= 0 || periodPopMetrics.h > 270 ||
      periodPopMetrics.left < 0 || periodPopMetrics.right > viewport.width ||
      periodPopMetrics.scrollW > periodPopMetrics.clientW
    ) {
      throw new Error(`Fallo popover compacto #d-btn-anio (${viewport.width}x${viewport.height}): ${JSON.stringify(periodPopMetrics)}`);
    }

    // Seleccionar 2019, comprobar memoria dentro del dashboard y reset al salir del dashboard
    await page.click('#v3-select-popover .v3-select-option[data-value="2019"]');
    await page.waitForTimeout(220);
    await page.click('#d-btn-mes');
    await page.waitForTimeout(180);
    await page.click('#d-btn-anio');
    await page.waitForTimeout(180);
    const rememberedAnio = await page.evaluate(() => ({
      period: typeof activeDashPeriod !== 'undefined' ? activeDashPeriod : '',
      val: typeof activeDashPeriodValue !== 'undefined' ? String(activeDashPeriodValue) : '',
      label: document.querySelector('#d-btn-anio .v3-period-label')?.textContent?.trim(),
      popHidden: document.getElementById('v3-select-popover')?.hidden
    }));
    if (rememberedAnio.period !== 'anio' || rememberedAnio.val !== '2019' || rememberedAnio.label !== '2019' || !rememberedAnio.popHidden) {
      throw new Error(`Fallo memoria de pestaña en Dashboard (${viewport.width}x${viewport.height}): ${JSON.stringify(rememberedAnio)}`);
    }

    // Salir del dashboard a Ventas y volver -> debe reiniciar al mes en curso
    await page.click('.v2-nav-btn[data-hub="hub-ventas"]');
    await page.waitForTimeout(220);
    await page.click('.v2-nav-btn[data-hub="hub-inicio"]');
    await page.waitForTimeout(260);
    const resetDashCheck = await page.evaluate(() => ({
      period: typeof activeDashPeriod !== 'undefined' ? activeDashPeriod : '',
      selIndex: document.getElementById('d-sel-mes')?.selectedIndex,
      mesActive: document.getElementById('d-btn-mes')?.classList.contains('active')
    }));
    if (resetDashCheck.period !== 'mes' || resetDashCheck.selIndex !== 0 || !resetDashCheck.mesActive) {
      throw new Error(`Fallo reset al mes en curso al volver al Dashboard (${viewport.width}x${viewport.height}): ${JSON.stringify(resetDashCheck)}`);
    }
    console.log(`✅ E2E Selector Período B (${viewport.width}x${viewport.height}): bar=${periodStep1.barW}x${periodStep1.barH}px, btnMes=${periodStep1.mesW}x${periodStep1.mesH}px, btnAnio=${periodStep1.anioW}x${periodStep1.anioH}px, popover=${periodPopMetrics.w}x${periodPopMetrics.h}px (opts=${periodPopMetrics.optCount}, 2019=true), reset=OK.`);

    await page.close();
  }

  try {
    // 1. v2.html Desktop y Móvil
    await testView('v2.html', { width: 1280, height: 800 }, 'v2.html Desktop');
    await testView('v2.html', { width: 375, height: 812 }, 'v2.html Móvil');

    // 2. index.html Desktop y Móvil
    await testView('index.html', { width: 1280, height: 800 }, 'index.html Desktop');
    await testView('index.html', { width: 375, height: 812 }, 'index.html Móvil');

    console.log('🌟 CAPA 4 SUPERADA CON ÉXITO: 100% Pass en escritorio y móvil multi-viewport.\n');
  } catch (err) {
    allPassed = false;
    console.error('❌ CAPA 4 FALLÓ:', err.message);
  } finally {
    await browser.close();
  }

  return allPassed;
}

if (require.main === module) {
  runE2ETests().then(ok => {
    process.exit(ok ? 0 : 1);
  }).catch(err => {
    console.error('Error crítico en ejecución E2E:', err);
    process.exit(1);
  });
}

module.exports = { runE2ETests };
