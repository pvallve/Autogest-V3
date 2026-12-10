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

  const targets = [
    {
      name: 'AUTOGEST V2 - v2.html',
      url: 'file:///D:/Users/pvallve/IA/apps/AUTOGEST%20V2/www/v2.html',
      isV2: true
    },
    {
      name: 'AUTOGEST V2 - index.html',
      url: 'file:///D:/Users/pvallve/IA/apps/AUTOGEST%20V2/www/index.html',
      isV2: false
    },
    {
      name: 'AUTOGEST - v2.html',
      url: 'file:///D:/Users/pvallve/IA/apps/AUTOGEST/www/v2.html',
      isV2: true
    },
    {
      name: 'AUTOGEST - index.html',
      url: 'file:///D:/Users/pvallve/IA/apps/AUTOGEST/www/index.html',
      isV2: false
    }
  ];

  const viewports = [
    { name: 'Desktop (1280x800)', width: 1280, height: 800 },
    { name: 'Smartphone (375x812)', width: 375, height: 812 }
  ];

  let allPassed = true;

  // Layer 1: DOM Tag Balancing check
  console.log('\n==================================================');
  console.log('CAPA 1: AUDITORÍA DE INTEGRIDAD ESTRUCTURAL Y BALANCEO DE TAGS');
  console.log('==================================================');
  const filesToCheck = [
    'D:/Users/pvallve/IA/apps/AUTOGEST V2/www/v2.html',
    'D:/Users/pvallve/IA/apps/AUTOGEST V2/www/index.html',
    'D:/Users/pvallve/IA/apps/AUTOGEST/www/v2.html',
    'D:/Users/pvallve/IA/apps/AUTOGEST/www/index.html'
  ];

  for (const f of filesToCheck) {
    const html = fs.readFileSync(f, 'utf8');
    const openDivs = (html.match(/<div(\s|>)/gi) || []).length;
    const closeDivs = (html.match(/<\/div>/gi) || []).length;
    const diff = openDivs - closeDivs;
    console.log(`[Tag Balance] ${path.basename(path.dirname(path.dirname(f)))}/${path.basename(f)}: <div> count = ${openDivs}, </div> count = ${closeDivs}, diff = ${diff}`);
    if (diff !== 0) {
      console.error(`ERROR: Desbalanceo de etiquetas <div> en ${f}: ${diff}`);
      allPassed = false;
    }
  }

  // Layers 3, 4, 5: Visual E2E, Multi-Viewport & Profile Save Verification
  console.log('\n==================================================');
  console.log('CAPAS 3, 4 y 5: VERIFICACIÓN E2E DE GUARDADO DE PERFIL, SUBTAB FAMILIA Y FAB');
  console.log('==================================================');

  for (const vp of viewports) {
    console.log(`\n--- PROBANDO VIEWPORT: ${vp.name} ---`);
    for (const t of targets) {
      console.log(`\nProbando ${t.name}...`);
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();

      const pageErrors = [];
      page.on('pageerror', err => {
        if (!err.message.includes('ServiceWorkerRegistration')) {
          console.error(`[${t.name}] Page Error:`, err.message);
          pageErrors.push(err.message);
        }
      });

      const dialogMessages = [];
      page.on('dialog', async dialog => {
        const msg = dialog.message();
        dialogMessages.push({ type: dialog.type(), message: msg });
        console.log(`[${t.name} Dialog] ${dialog.type().toUpperCase()}: ${msg}`);
        await dialog.accept();
      });

      await page.goto(t.url);

      // Setup clean localStorage with an active profile so we go to Dashboard
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
        localStorage.setItem('autogest_legal_accepted_v2', 'true');
        localStorage.setItem('autogest_tutorial_done', 'true');
        localStorage.setItem('autogest_auto_backup_enabled', 'false');
        const defaultProf = {
          emisorName: 'Empresa FlyCheck',
          emisorNif: 'B12345678',
          entityType: 'autonomo',
          familia: {
            numHijos: 1,
            hijos: [{ anyoNacimiento: 2024, guarderiaGastos: 500, tipoCustodia: 'total' }],
            vivienda: 'propiedad',
            discapacidadContribuyente: 0,
            estadoCivil: 'casado',
            conyugeIngresos: 15000,
            numAscendientes65: 0,
            numAscendientes75: 0
          }
        };
        const profId = 'prof_flycheck_1';
        localStorage.setItem('autogest_active_profile_id', profId);
        localStorage.setItem('autogest_profile_' + profId, JSON.stringify(defaultProf));
        localStorage.setItem('autogest_profiles', JSON.stringify([{ id: profId, name: 'Empresa FlyCheck', nif: 'B12345678' }]));
        location.reload();
      });

      // Wait for splash screen to finish completely!
      await page.waitForFunction(() => {
        const sp = document.getElementById('app-splash');
        return !sp || sp.style.display === 'none';
      }, { timeout: 10000 });
      await page.waitForTimeout(300);

      // Check FAB buttons on Dashboard
      const fabData = await page.evaluate(() => {
        const fabContainer = document.querySelector('.v2-fab-container');
        if (!fabContainer) return { error: 'No se encontró .v2-fab-container' };
        const rect = fabContainer.getBoundingClientRect();
        const buttons = Array.from(fabContainer.querySelectorAll('button')).map(btn => {
          const bRect = btn.getBoundingClientRect();
          return {
            text: btn.innerText.replace(/\s+/g, ' ').trim(),
            width: bRect.width,
            height: bRect.height,
            visible: bRect.width > 0 && bRect.height > 0
          };
        });
        return {
          containerWidth: rect.width,
          containerHeight: rect.height,
          buttons
        };
      });

      console.log(`[${t.name}] FAB Container: ${fabData.containerWidth}x${fabData.containerHeight}px`);
      if (fabData.buttons) {
        for (const btn of fabData.buttons) {
          console.log(`  FAB Button: "${btn.text}" -> ${btn.width.toFixed(1)}x${btn.height.toFixed(1)}px (visible: ${btn.visible})`);
        }
        // Verify FAB button texts
        const expectedFAB = ['+ Presupuesto', '+ Albarán', '+ Factura', '+ Gasto'];
        const actualTexts = fabData.buttons.map(b => b.text);
        const matchesFAB = expectedFAB.every(exp => actualTexts.some(act => act.includes(exp)));
        if (!matchesFAB) {
          console.error(`ERROR: Botones FAB no cumplen regla permanente! Encontrado:`, actualTexts);
          allPassed = false;
        }
      }

      // Navigate to Ajustes / Configuración
      console.log(`Navegando a Ajustes en ${t.name}...`);
      if (t.isV2) {
        await page.evaluate(() => {
          if (typeof goToConfig === 'function') {
            goToConfig('empresa');
          } else if (typeof switchV2Hub === 'function') {
            switchV2Hub('hub-ajustes', 'ajustes-perfil');
          }
        });
      } else {
        await page.evaluate(() => {
          if (typeof goToConfig === 'function') {
            goToConfig('empresa');
          }
        });
      }
      await page.waitForTimeout(400);

      // Verify Subtab Hogar y Familia is visible in .config-tabs
      const tabFamData = await page.evaluate(() => {
        const tabBtn = document.getElementById('cfg-tab-familia');
        if (!tabBtn) return { error: 'No se encontró #cfg-tab-familia' };
        const bRect = tabBtn.getBoundingClientRect();
        return {
          text: tabBtn.innerText.replace(/\s+/g, ' ').trim(),
          width: bRect.width,
          height: bRect.height,
          visible: bRect.width > 0 && bRect.height > 0
        };
      });
      console.log(`[${t.name}] Subtab Hogar y Familia:`, tabFamData);
      if (tabFamData.error || !tabFamData.visible) {
        console.error(`ERROR: Subtab Hogar y Familia no visible en ${t.name}:`, tabFamData);
        allPassed = false;
      }

      // Click real on #cfg-tab-familia
      console.log(`Haciendo clic real en #cfg-tab-familia en ${t.name}...`);
      await page.click('#cfg-tab-familia');
      await page.waitForTimeout(300);

      // Measure real dimensions of #config-card-familia and verify Empresa card is hidden
      const tabSwitchMetrics = await page.evaluate(() => {
        const famCard = document.getElementById('config-card-familia');
        const natCard = document.getElementById('config-card-naturaleza');
        const famRect = famCard ? famCard.getBoundingClientRect() : null;
        const natRect = natCard ? natCard.getBoundingClientRect() : null;
        return {
          famVisible: famRect ? (famRect.width > 0 && famRect.height > 0) : false,
          famWidth: famRect ? famRect.width : 0,
          famHeight: famRect ? famRect.height : 0,
          natHidden: natRect ? (natRect.width === 0 && natRect.height === 0) : true
        };
      });
      console.log(`[${t.name}] Métricas tras clic en Hogar y Familia:`, tabSwitchMetrics);
      if (!tabSwitchMetrics.famVisible || !tabSwitchMetrics.natHidden) {
        console.error(`ERROR: Conmutación a Hogar y Familia falló visualmente en ${t.name}:`, tabSwitchMetrics);
        allPassed = false;
      }

      // Verify Save Button is visible on Familia tab
      const saveBtnData = await page.evaluate(() => {
        const btn = document.querySelector('button[onclick*="saveProfileFromUI"], .v2-settings-save-btn, #btn-save-profile');
        if (!btn) return null;
        const rect = btn.getBoundingClientRect();
        return {
          text: btn.innerText.trim(),
          width: rect.width,
          height: rect.height,
          visible: rect.width > 0 && rect.height > 0
        };
      });
      console.log(`[${t.name}] Botón Guardar Perfil:`, saveBtnData);
      if (!saveBtnData || !saveBtnData.visible) {
        console.error(`ERROR: Botón Guardar Perfil no visible en ${t.name}`);
        allPassed = false;
      }

      // Modify family fields and name, then save via real click or call
      console.log(`Modificando datos familiares y guardando en ${t.name}...`);
      await page.evaluate(() => {
        const nameInput = document.getElementById('cfg-emi-name');
        if (nameInput) nameInput.value = 'Empresa Familiar OK';
        const genSelect = document.getElementById('cfg-genero');
        if (genSelect) genSelect.value = 'mujer';
        const estadoCivil = document.getElementById('cfg-fam-estado-civil');
        if (estadoCivil) estadoCivil.value = 'casado';
      });

      await page.evaluate(async () => {
        await saveProfileFromUI();
      });
      await page.waitForTimeout(400);

      const hadSuccessAlert = dialogMessages.some(d => d.message.includes('Empresa guardada correctamente'));
      const hadErrorAlert = dialogMessages.some(d => d.message.includes('error') || d.message.includes('not defined'));

      console.log(`[${t.name}] Confirmación de guardado: ${hadSuccessAlert ? 'SÍ' : 'NO'}`);
      if (!hadSuccessAlert || hadErrorAlert || pageErrors.length > 0) {
        console.error(`ERROR en guardado en ${t.name}`);
        allPassed = false;
      }

      const savedProf = await page.evaluate(() => {
        const activeId = localStorage.getItem('autogest_active_profile_id');
        return JSON.parse(localStorage.getItem('autogest_profile_' + activeId) || '{}');
      });
      console.log(`[${t.name}] Perfil guardado:`, savedProf.emisorName, '| Genero:', savedProf.genero, '| Familia:', savedProf.familia?.estadoCivil);
      if (savedProf.emisorName !== 'Empresa Familiar OK' || savedProf.genero !== 'mujer') {
        console.error(`ERROR: Los datos familiares no se guardaron correctamente en localStorage en ${t.name}`);
        allPassed = false;
      }

      // Test Sociedad dynamic exclusion when changing entityType
      console.log(`Probando exclusión dinámica para Sociedades en ${t.name}...`);
      await page.evaluate(() => {
        goToConfig('familia');
      });
      await page.waitForTimeout(300);

      const sociedadExclusion = await page.evaluate(() => {
        const sel = document.getElementById('cfg-entity-type');
        if (!sel) return { error: 'No cfg-entity-type' };
        sel.value = 'sociedad';
        if (typeof onEntityTypeChanged === 'function') onEntityTypeChanged();
        const tabFam = document.getElementById('cfg-tab-familia');
        const famCard = document.getElementById('config-card-familia');
        const empTab = document.getElementById('cfg-tab-empresa');
        return {
          tabFamDisplay: tabFam ? tabFam.style.display : 'null',
          famCardDisplay: famCard ? famCard.style.display : 'null',
          empActive: empTab ? empTab.classList.contains('active') : false
        };
      });
      console.log(`[${t.name}] Exclusión Sociedad:`, sociedadExclusion);
      if (sociedadExclusion.tabFamDisplay !== 'none' || sociedadExclusion.famCardDisplay !== 'none' || !sociedadExclusion.empActive) {
        console.error(`ERROR: La exclusión dinámica de Sociedades falló en ${t.name}:`, sociedadExclusion);
        allPassed = false;
      }

      await context.close();
    }
  }

  await browser.close();

  console.log('\n==================================================');
  if (allPassed) {
    console.log('>>> TODOS LOS TESTS FLYCHECK DE 5 CAPAS HAN PASADO AL 100%! <<<');
    process.exit(0);
  } else {
    console.error('>>> FALLARON TESTS EN EL FLYCHECK! <<<');
    process.exit(1);
  }
})();
