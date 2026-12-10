const { launchBrowser } = require('./playwright_loader');
const http = require('http');
const fs = require('fs');
const path = require('path');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const relPath = cleanUrl === '/' ? 'v2.html' : decodeURIComponent(cleanUrl).replace(/^\/+/, '');
      const absPath = path.resolve(rootDir, relPath);
      if (!absPath.startsWith(rootDir) || !fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(absPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(absPath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

(async () => {
  const wwwDir = path.resolve(__dirname, '../www');
  const workspaceName = path.basename(path.resolve(__dirname, '..'));
  const { server, baseUrl } = await startStaticServer(wwwDir);
  const browser = await launchBrowser();

  const viewports = [
    { name: 'Desktop (1280x800)', width: 1280, height: 800 },
    { name: 'Smartphone (375x812)', width: 375, height: 812 }
  ];

  const targets = [
    { name: `${workspaceName} index.html`, url: `${baseUrl}/index.html` },
    { name: `${workspaceName} v2.html`, url: `${baseUrl}/v2.html` }
  ];

  const report = [];
  let anyFailed = false;

  const assertTrue = (cond, msg) => {
    if (!cond) {
      console.error(`  FAIL: ${msg}`);
      anyFailed = true;
    } else {
      console.log(`  PASS: ${msg}`);
    }
  };

  for (const vp of viewports) {
    for (const target of targets) {
      console.log(`\n==================================================`);
      console.log(`E2E Clean Entry Screens: ${target.name} @ ${vp.name}`);
      console.log(`==================================================`);

      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      const errors = [];
      page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
      page.on('console', msg => {
        if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
      });

      await page.goto(target.url);
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
        localStorage.setItem('autogest_legal_accepted_v2', 'true');
        location.reload();
      });

      const readLayoutState = () => page.evaluate(() => {
        const isVisible = (el) => {
          if (!el) return false;
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        };
        const getRect = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width), height: Math.round(r.height), right: Math.round(r.right) };
        };
        const header = document.querySelector('.v2-header') || document.querySelector('.app-header');
        const nav = document.querySelector('.v2-bottom-nav');
        const navInicio = document.querySelector('.v2-nav-btn[data-hub="hub-inicio"]');
        const ayudas = document.getElementById('btn-ayudas');
        const floatingBtn = document.getElementById('floating-help-btn');
        const floatingHub = document.getElementById('floating-help-hub');
        const retBox = document.getElementById('box-return-profile-selection');
        const onb = document.getElementById('view-onboarding');
        const profSel = document.getElementById('view-profile-selection');
        const wiz = document.getElementById('view-profile-wizard');
        const hubInicio = document.getElementById('view-hub-inicio');
        const wizardExitBtn = document.getElementById('wizard-btn-exit');
        const wizardTitle = document.getElementById('wizard-title');
        const profCard = document.querySelector('#profile-selection-grid .profile-selection-card');
        const createBtn = document.querySelector('#view-profile-selection .btn-create-profile-main');
        const flagsGrid = document.querySelector('#view-onboarding .lang-flags-grid');
        const modalArch = document.getElementById('modal-archetype-selector');
        const fabs = Array.from(document.querySelectorAll('.v2-fab-container .v2-fab-btn')).map(b => ({
          text: b.innerText.replace(/\s+/g, ' ').trim(),
          visible: isVisible(b),
          rect: getRect(b)
        }));

        return {
          bodyClasses: Array.from(document.body.classList),
          chrome: {
            headerVisible: isVisible(header),
            headerRect: getRect(header),
            navVisible: isVisible(nav),
            navRect: getRect(nav),
            navInicioVisible: isVisible(navInicio),
            ayudasVisible: isVisible(ayudas),
            floatingBtnVisible: isVisible(floatingBtn),
            floatingBtnRect: getRect(floatingBtn),
            floatingHubVisible: isVisible(floatingHub),
            returnBoxVisible: isVisible(retBox)
          },
          views: {
            onboardingVisible: isVisible(onb),
            onboardingRect: getRect(onb),
            flagsGridVisible: isVisible(flagsGrid),
            flagsGridRect: getRect(flagsGrid),
            profileSelectionVisible: isVisible(profSel),
            profileSelectionRect: getRect(profSel),
            profileCardVisible: isVisible(profCard),
            profileCardRect: getRect(profCard),
            createBtnVisible: isVisible(createBtn),
            createBtnRect: getRect(createBtn),
            wizardVisible: isVisible(wiz),
            wizardRect: getRect(wiz),
            wizardExitVisible: isVisible(wizardExitBtn),
            wizardExitRect: getRect(wizardExitBtn),
            wizardTitleVisible: isVisible(wizardTitle),
            wizardTitleRect: getRect(wizardTitle),
            modalArchVisible: isVisible(modalArch),
            modalArchRect: getRect(modalArch),
            hubInicioVisible: isVisible(hubInicio),
            hubInicioRect: getRect(hubInicio),
            fabs
          }
        };
      });

      // 1. ONBOARDING CHECK
      await page.waitForSelector('#view-onboarding.active', { state: 'visible', timeout: 15000 });
      await page.waitForTimeout(450);
      const sOnb = await readLayoutState();
      console.log('[1] Onboarding:', JSON.stringify({ chrome: sOnb.chrome, rect: sOnb.views.onboardingRect, flags: sOnb.views.flagsGridRect }));

      assertTrue(!sOnb.chrome.headerVisible, 'Onboarding: header hidden');
      assertTrue(!sOnb.chrome.navVisible && !sOnb.chrome.navInicioVisible, 'Onboarding: nav/Inicio hidden');
      assertTrue(!sOnb.chrome.ayudasVisible && !sOnb.chrome.floatingBtnVisible && !sOnb.chrome.floatingHubVisible, 'Onboarding: floating/ayudas hidden');
      assertTrue(sOnb.views.onboardingVisible && sOnb.views.onboardingRect.top === 0 && sOnb.views.onboardingRect.width === vp.width, `Onboarding: top=0 & full width (${sOnb.views.onboardingRect?.width}x${sOnb.views.onboardingRect?.height})`);
      assertTrue(sOnb.views.flagsGridVisible && sOnb.views.flagsGridRect.right <= vp.width, 'Onboarding: language flags visible without horizontal clipping');

      // 2. ONBOARDING -> WIZARD -> EXIT BACK TO ONBOARDING
      await page.click('#view-onboarding [onclick*="startProfileCreation(\'autonomo\')"]');
      await page.waitForSelector('#view-profile-wizard.active', { state: 'visible', timeout: 10000 });
      await page.waitForTimeout(300);
      const sWiz1 = await readLayoutState();
      console.log('[2] Wizard (from Onboarding):', JSON.stringify({ rect: sWiz1.views.wizardRect, exitRect: sWiz1.views.wizardExitRect, chrome: sWiz1.chrome }));

      assertTrue(!sWiz1.chrome.headerVisible && !sWiz1.chrome.navVisible && !sWiz1.chrome.floatingBtnVisible, 'Wizard (0 profiles): chrome completely hidden');
      assertTrue(sWiz1.views.wizardVisible && sWiz1.views.wizardRect.top === 0 && sWiz1.views.wizardRect.width === vp.width, `Wizard: top=0 & full viewport width (${sWiz1.views.wizardRect?.width})`);
      assertTrue(sWiz1.views.wizardExitVisible && sWiz1.views.wizardExitRect.width > 0 && sWiz1.views.wizardTitleVisible, 'Wizard: #wizard-btn-exit & title visible');

      await page.click('#wizard-btn-exit');
      await page.waitForSelector('#view-onboarding.active', { state: 'visible', timeout: 10000 });
      await page.waitForTimeout(250);
      const sBackOnb = await readLayoutState();
      assertTrue(sBackOnb.views.onboardingVisible && !sBackOnb.views.wizardVisible, 'Wizard Exit (0 profiles): returned cleanly to Onboarding');
      assertTrue(!sBackOnb.chrome.headerVisible && !sBackOnb.chrome.navVisible && !sBackOnb.chrome.floatingBtnVisible, 'Wizard Exit -> Onboarding: chrome still hidden');

      // 3. SEED ACTIVE PROFILE -> DASHBOARD -> PROFILE SELECTION -> MODAL -> WIZARD -> PROFILE SELECTION -> DASHBOARD
      await page.evaluate(() => {
        const prof = {
          id: 'prof_test_1',
          dbName: 'AutogestDB_prof_test_1',
          name: 'Vallve Woodworks',
          nif: '39717147B',
          entityType: 'autonomo',
          themePreset: 'copper',
          ivaEnabled: true,
          irpfRate: 15
        };
        localStorage.setItem('autogest_profiles', JSON.stringify([prof]));
        localStorage.setItem('autogest_profile_prof_test_1', JSON.stringify(prof));
        localStorage.setItem('autogest_active_profile_id', 'prof_test_1');
        localStorage.setItem('autogest_tutorial_done', 'true');
        localStorage.setItem('autogest_floating_help_enabled', 'true');
        localStorage.setItem('autogest_auto_backup_enabled', 'true');
        localStorage.setItem('autogest_legal_accepted_v2', 'true');
        location.reload();
      });

      await page.waitForFunction(() => {
        const sp = document.getElementById('app-splash');
        if (!sp) return true;
        const st = window.getComputedStyle(sp);
        return st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0';
      }, { timeout: 15000 });
      await page.waitForSelector('#view-hub-inicio.active', { state: 'visible', timeout: 15000 });
      await page.waitForSelector('#btn-exit-profile', { state: 'visible', timeout: 15000 });
      await page.waitForTimeout(500);

      // Click building icon in top header to go to Profile Selection
      await page.click('#btn-exit-profile');
      await page.waitForSelector('#view-profile-selection.active', { state: 'visible', timeout: 10000 });
      await page.waitForTimeout(350);

      const sProfSel = await readLayoutState();
      console.log('[3] Profile Selection:', JSON.stringify({
        rect: sProfSel.views.profileSelectionRect,
        cardRect: sProfSel.views.profileCardRect,
        createRect: sProfSel.views.createBtnRect,
        chrome: sProfSel.chrome
      }));

      assertTrue(!sProfSel.chrome.headerVisible, 'Profile Selection: top header hidden');
      assertTrue(!sProfSel.chrome.navVisible && !sProfSel.chrome.navInicioVisible, 'Profile Selection: sidebar/Inicio hidden');
      assertTrue(!sProfSel.chrome.ayudasVisible && !sProfSel.chrome.floatingBtnVisible && !sProfSel.chrome.floatingHubVisible, 'Profile Selection: ayudas & floating help hidden');
      assertTrue(!sProfSel.chrome.returnBoxVisible, 'Profile Selection: no back button shown');
      assertTrue(sProfSel.views.profileSelectionVisible && sProfSel.views.profileSelectionRect.top === 0 && sProfSel.views.profileSelectionRect.width === vp.width, `Profile Selection: top=0 & full width (${sProfSel.views.profileSelectionRect?.width}x${sProfSel.views.profileSelectionRect?.height})`);
      assertTrue(sProfSel.views.profileCardVisible && sProfSel.views.profileCardRect.width > 0 && sProfSel.views.profileCardRect.right <= vp.width, 'Profile Selection: profile card visible without overflow');
      assertTrue(sProfSel.views.createBtnVisible && sProfSel.views.createBtnRect.right <= vp.width, 'Profile Selection: "+ Crear Nuevo Perfil" button visible without overflow');

      // Open Archetype Modal from Profile Selection -> choose Jubilado -> Wizard
      await page.click('#view-profile-selection .btn-create-profile-main');
      await page.waitForSelector('#modal-archetype-selector.active', { state: 'visible', timeout: 10000 });
      const sModal = await readLayoutState();
      assertTrue(sModal.views.modalArchVisible && sModal.views.modalArchRect.width > 0, 'Profile Selection -> Archetype modal opens on top cleanly');

      await page.click('#modal-archetype-selector [onclick*="jubilado"]');
      await page.waitForSelector('#view-profile-wizard.active', { state: 'visible', timeout: 10000 });
      await page.waitForTimeout(300);
      const sWiz2 = await readLayoutState();
      assertTrue(!sWiz2.chrome.headerVisible && !sWiz2.chrome.navVisible && !sWiz2.chrome.floatingBtnVisible, 'Wizard (from existing profile): chrome completely hidden');
      assertTrue(sWiz2.views.wizardExitVisible && sWiz2.views.wizardRect.top === 0 && sWiz2.views.wizardRect.width === vp.width, 'Wizard (from existing profile): #wizard-btn-exit visible, top=0 & full width');

      // Exit Wizard -> back to Profile Selection (NOT Onboarding, because profile exists)
      await page.click('#wizard-btn-exit');
      await page.waitForSelector('#view-profile-selection.active', { state: 'visible', timeout: 10000 });
      await page.waitForTimeout(250);
      const sBackProf = await readLayoutState();
      assertTrue(sBackProf.views.profileSelectionVisible && !sBackProf.views.wizardVisible, 'Wizard Exit (1+ profiles): returned cleanly to Profile Selection');
      assertTrue(!sBackProf.chrome.headerVisible && !sBackProf.chrome.navVisible && !sBackProf.chrome.floatingBtnVisible, 'Wizard Exit -> Profile Selection: chrome still hidden');

      // Re-enter active profile by clicking its profile card
      await page.click('#profile-selection-grid .profile-selection-card');
      await page.waitForSelector('#view-hub-inicio.active', { state: 'visible', timeout: 15000 });
      await page.waitForTimeout(450);
      const sDash = await readLayoutState();
      console.log('[4] Dashboard Restored:', JSON.stringify({ chrome: sDash.chrome, fabs: sDash.views.fabs.map(f => ({ text: f.text, rect: f.rect })) }));

      assertTrue(sDash.chrome.headerVisible && sDash.chrome.headerRect.height > 0, `Dashboard restored: header visible (${sDash.chrome.headerRect?.width}x${sDash.chrome.headerRect?.height})`);
      assertTrue(sDash.chrome.navVisible && sDash.chrome.navInicioVisible && sDash.chrome.navRect.height > 0, `Dashboard restored: nav & Inicio visible (${sDash.chrome.navRect?.width}x${sDash.chrome.navRect?.height})`);
      assertTrue(sDash.chrome.floatingBtnVisible && sDash.chrome.floatingBtnRect.width > 0, 'Dashboard restored: floating help FAB visible');
      const expectedFabs = ['+ Presupuesto', '+ Albarán', '+ Factura', '+ Gasto'];
      const actualFabs = sDash.views.fabs.filter(f => f.visible).map(f => f.text);
      const fabOk = expectedFabs.every(lbl => actualFabs.some(a => a.includes(lbl)));
      assertTrue(fabOk, `Dashboard FABs comply with rule: ${actualFabs.join(' | ')}`);
      assertTrue(errors.length === 0, `Zero console/page errors (count=${errors.length}${errors.length ? ': ' + errors.join('; ') : ''})`);

      report.push({
        target: target.name,
        viewport: vp.name,
        onbRect: sOnb.views.onboardingRect,
        profSelRect: sProfSel.views.profileSelectionRect,
        profCardRect: sProfSel.views.profileCardRect,
        wizRect: sWiz2.views.wizardRect,
        wizExitRect: sWiz2.views.wizardExitRect,
        restoredHeaderRect: sDash.chrome.headerRect,
        restoredNavRect: sDash.chrome.navRect
      });

      await page.close();
    }
  }

  await browser.close();
  await new Promise(r => server.close(r));
  console.log('\n=== SUMMARY MEASUREMENTS (getBoundingClientRect) ===');
  console.log(JSON.stringify(report, null, 2));

  if (anyFailed) {
    console.error('\nOVERALL RESULT: FAILED');
    process.exit(1);
  } else {
    console.log('\nOVERALL RESULT: ALL CLEAN-ENTRY SCREEN TESTS PASSED (100% Pass)');
    process.exit(0);
  }
})();
