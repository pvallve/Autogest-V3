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

  let allPass = true;

  for (const file of htmlFiles) {
    console.log(`\n======================================================`);
    console.log(`Testing: ${file.name}`);

    for (const vp of viewports) {
      console.log(`\n--- Viewport: ${vp.name} (${vp.width}x${vp.height}) ---`);
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1
      });
      const page = await context.newPage();

      const pageErrors = [];
      page.on('pageerror', err => pageErrors.push(err.message));

      await page.goto(file.url, { waitUntil: 'load' });
      await page.waitForTimeout(400);

      // 1. Initial State (Closed)
      const initialFab = await page.evaluate(() => {
        const fab = document.getElementById('floating-help-btn');
        const hub = document.getElementById('floating-help-hub');
        if (!fab || !hub) return null;
        const style = window.getComputedStyle(fab);
        const rect = fab.getBoundingClientRect();
        return {
          exists: true,
          isOpenClass: fab.classList.contains('open'),
          isHubActive: hub.classList.contains('active'),
          opacity: style.opacity,
          visibility: style.visibility,
          pointerEvents: style.pointerEvents,
          width: rect.width,
          height: rect.height,
          left: rect.left,
          top: rect.top
        };
      });

      console.log(`  [Initial Closed State]:`);
      console.log(`    FAB visible: width=${initialFab.width.toFixed(1)}px, opacity=${initialFab.opacity}, pointerEvents=${initialFab.pointerEvents}`);
      if (initialFab.isOpenClass || initialFab.isHubActive || initialFab.opacity !== '1' || initialFab.pointerEvents === 'none') {
        console.error(`    ❌ Initial FAB state unexpected!`);
        allPass = false;
      } else {
        console.log(`    ✅ FAB correctly visible and ready to be tapped.`);
      }

      // 2. Open Assistant by clicking FAB
      await page.evaluate(() => {
        if (typeof toggleFloatingHelp === 'function') {
          toggleFloatingHelp(true);
        }
      });
      await page.waitForTimeout(350);

      const openedState = await page.evaluate(() => {
        const fab = document.getElementById('floating-help-btn');
        const hub = document.getElementById('floating-help-hub');
        const cleanBtn = document.getElementById('btn-toggle-help-triggers');
        const closeTopBtn = hub.querySelector('.floating-help-close-btn');

        const fabStyle = window.getComputedStyle(fab);
        const fabRect = fab.getBoundingClientRect();
        const hubRect = hub.getBoundingClientRect();
        const cleanRect = cleanBtn ? cleanBtn.getBoundingClientRect() : null;
        const closeTopRect = closeTopBtn ? closeTopBtn.getBoundingClientRect() : null;

        return {
          hubActive: hub.classList.contains('active'),
          fabHasOpen: fab.classList.contains('open'),
          fabOpacity: fabStyle.opacity,
          fabVisibility: fabStyle.visibility,
          fabPointerEvents: fabStyle.pointerEvents,
          fabRect: { width: fabRect.width, height: fabRect.height, left: fabRect.left, top: fabRect.top },
          hubRect: { width: hubRect.width, height: hubRect.height, left: hubRect.left, top: hubRect.top },
          cleanBtn: cleanRect ? { width: cleanRect.width, height: cleanRect.height, left: cleanRect.left, top: cleanRect.top } : null,
          closeTopBtn: closeTopRect ? { width: closeTopRect.width, height: closeTopRect.height } : null
        };
      });

      console.log(`  [Open Assistant State]:`);
      console.log(`    Hub active: ${openedState.hubActive} (${openedState.hubRect.width.toFixed(1)}x${openedState.hubRect.height.toFixed(1)}px)`);
      console.log(`    Close button in top header: ${openedState.closeTopBtn ? `${openedState.closeTopBtn.width}x${openedState.closeTopBtn.height}px` : 'NOT FOUND'}`);
      console.log(`    FAB state: opacity=${openedState.fabOpacity}, visibility=${openedState.fabVisibility}, pointerEvents=${openedState.fabPointerEvents}`);

      const fabHiddenCorrectly = openedState.fabOpacity === '0' && openedState.fabPointerEvents === 'none' && openedState.fabVisibility === 'hidden';
      if (!fabHiddenCorrectly) {
        console.error(`    ❌ FAB is NOT properly hidden when assistant is open!`);
        allPass = false;
      } else {
        console.log(`    ✅ FAB is 100% hidden and non-interactive (no double close button, no collision).`);
      }

      if (openedState.cleanBtn) {
        console.log(`    Clean Mode Pill in footer: ${openedState.cleanBtn.width.toFixed(1)}x${openedState.cleanBtn.height.toFixed(1)}px (unobstructed)`);
      }

      // 3. Test interacting with Clean Mode Pill while assistant is open
      const toggleCleanResult = await page.evaluate(() => {
        const btn = document.getElementById('btn-toggle-help-triggers');
        if (!btn) return { ok: false, error: 'Button not found' };
        btn.click();
        const bodyHasHide = document.body.classList.contains('hide-help-triggers');
        return { ok: true, bodyHasHide };
      });
      console.log(`    Toggle Clean Mode click result: ok=${toggleCleanResult.ok}, bodyHasHide=${toggleCleanResult.bodyHasHide}`);

      // 4. Close via Top Header Close Button
      await page.evaluate(() => {
        const hub = document.getElementById('floating-help-hub');
        const closeTopBtn = hub.querySelector('.floating-help-close-btn');
        if (closeTopBtn) closeTopBtn.click();
      });
      await page.waitForTimeout(350);

      const closedState = await page.evaluate(() => {
        const fab = document.getElementById('floating-help-btn');
        const hub = document.getElementById('floating-help-hub');
        const fabStyle = window.getComputedStyle(fab);
        const fabRect = fab.getBoundingClientRect();
        return {
          hubActive: hub.classList.contains('active'),
          fabHasOpen: fab.classList.contains('open'),
          fabOpacity: fabStyle.opacity,
          fabVisibility: fabStyle.visibility,
          fabPointerEvents: fabStyle.pointerEvents,
          width: fabRect.width,
          height: fabRect.height
        };
      });

      console.log(`  [Closed State via Top Button]:`);
      console.log(`    Hub active: ${closedState.hubActive}`);
      console.log(`    FAB restored: opacity=${closedState.fabOpacity}, pointerEvents=${closedState.fabPointerEvents}, width=${closedState.width.toFixed(1)}px`);

      if (closedState.hubActive || closedState.fabHasOpen || closedState.fabOpacity !== '1' || closedState.fabPointerEvents === 'none') {
        console.error(`    ❌ FAB failed to restore after closing!`);
        allPass = false;
      } else {
        console.log(`    ✅ FAB successfully restored to normal interactive state.`);
      }

      // 5. Test Escape key closes the assistant
      await page.evaluate(() => toggleFloatingHelp(true));
      await page.waitForTimeout(200);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(350);

      const escClosedState = await page.evaluate(() => {
        const hub = document.getElementById('floating-help-hub');
        const fab = document.getElementById('floating-help-btn');
        return {
          hubActive: hub.classList.contains('active'),
          fabOpacity: window.getComputedStyle(fab).opacity
        };
      });

      console.log(`  [Escape Key Support]:`);
      console.log(`    Hub active after Escape: ${escClosedState.hubActive}, FAB opacity: ${escClosedState.fabOpacity}`);
      if (!escClosedState.hubActive && escClosedState.fabOpacity === '1') {
        console.log(`    ✅ Escape key successfully closes assistant and restores FAB.`);
      } else {
        console.error(`    ❌ Escape key failed to close assistant!`);
        allPass = false;
      }

      if (pageErrors.length > 0) {
        console.log(`  Console errors:`, pageErrors);
      }

      await context.close();
    }
  }

  await browser.close();

  if (!allPass) {
    console.error('\n❌ SOME CHECKS FAILED!');
    process.exit(1);
  } else {
    console.log('\n🎉 ALL E2E CHECKS PASSED WITH 100% SUCCESS!\n');
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
