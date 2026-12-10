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
  
  // 1. Test Desktop (1280x800)
  console.log('=== TEST 1: DESKTOP (1280x800) ===');
  const contextDesktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const pageDesktop = await contextDesktop.newPage();
  
  const consoleErrors = [];
  pageDesktop.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  pageDesktop.on('pageerror', err => consoleErrors.push(err.message));

  const targetUrl = 'file:///' + path.resolve('landing/index.html').replace(/\\/g, '/');
  await pageDesktop.goto(targetUrl);
  await pageDesktop.waitForLoadState('domcontentloaded');

  const heroTitleBox = await pageDesktop.locator('.hero-title').boundingBox();
  console.log('Hero Title BoundingBox:', heroTitleBox);

  // Check lines in title
  const line1Box = await pageDesktop.locator('.hero-title-line').nth(0).boundingBox();
  const line2Box = await pageDesktop.locator('.hero-title-line').nth(1).boundingBox();
  console.log('Line 1 BoundingBox:', line1Box);
  console.log('Line 2 BoundingBox:', line2Box);

  // Check Cockpit Simulator Tabs & Panes
  const tabsCount = await pageDesktop.locator('.cockpit-tab-btn').count();
  console.log('Cockpit Tabs count:', tabsCount);

  // Switch to Ventas
  await pageDesktop.click('.cockpit-tab-btn[data-tab="ventas"]');
  const isVentasActive = await pageDesktop.locator('#pane-ventas').getAttribute('class');
  console.log('Switched to Ventas: classes =', isVentasActive);

  // Switch to Gastos
  await pageDesktop.click('.cockpit-tab-btn[data-tab="gastos"]');
  const isGastosActive = await pageDesktop.locator('#pane-gastos').getAttribute('class');
  console.log('Switched to Gastos: classes =', isGastosActive);

  // Switch to CRM
  await pageDesktop.click('.cockpit-tab-btn[data-tab="crm"]');
  const isCrmActive = await pageDesktop.locator('#pane-crm').getAttribute('class');
  console.log('Switched to CRM: classes =', isCrmActive);

  // Switch via Next arrow back to Dashboard
  await pageDesktop.click('#cockpit-next');
  const isDashboardActive = await pageDesktop.locator('#pane-dashboard').getAttribute('class');
  console.log('Switched via Next arrow to Dashboard: classes =', isDashboardActive);

  // Click on FAB factura inside cockpit simulation
  const invoicedBefore = await pageDesktop.locator('#mock-invoiced-val').textContent();
  await pageDesktop.click('.mock-fab-factura');
  const invoicedAfter = await pageDesktop.locator('#mock-invoiced-val').textContent();
  console.log('Cockpit simulation: Invoiced before = ' + invoicedBefore + ' -> after = ' + invoicedAfter);

  // Check Theme Toggle
  await pageDesktop.click('#theme-toggle-btn');
  const isDark = await pageDesktop.evaluate(() => document.body.classList.contains('dark-mode'));
  console.log('Theme toggle clicked: Dark mode active =', isDark);

  // 2. Test Smartphone (375x812)
  console.log('\n=== TEST 2: SMARTPHONE (375x812) ===');
  const contextMobile = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  const pageMobile = await contextMobile.newPage();
  await pageMobile.goto(targetUrl);
  await pageMobile.waitForLoadState('domcontentloaded');

  const fabGridCols = await pageMobile.evaluate(() => {
    const el = document.querySelector('.mock-fab-container');
    return window.getComputedStyle(el).gridTemplateColumns.split(' ').length;
  });
  console.log('Mobile FAB Grid Columns count (Strict rule: 2 for 2x2):', fabGridCols);

  const heroCtaMobileBox = await pageMobile.locator('#hero-cta-btn').boundingBox();
  console.log('Mobile Hero CTA BoundingBox:', heroCtaMobileBox);

  console.log('\nConsole Errors count:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.error('Errors found:', consoleErrors);
  } else {
    console.log('✅ ZERO Console Errors!');
  }

  await browser.close();
  process.exit(consoleErrors.length === 0 ? 0 : 1);
})();
