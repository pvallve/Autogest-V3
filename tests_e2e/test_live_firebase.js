const { chromium } = require('D:/npm-global/cache/_npx/e41f203b7505f1fb/node_modules/playwright');
const fs = require('fs');

(async () => {
  const chromePath = 'C:/Users/pvallve/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe';
  const launchOptions = { headless: true };
  if (fs.existsSync(chromePath)) launchOptions.executablePath = chromePath;
  else launchOptions.channel = 'msedge';
  
  const browser = await chromium.launch(launchOptions);
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));

  const response = await page.goto('https://autogest-oficial.web.app', { waitUntil: 'networkidle' });
  console.log('HTTP Status:', response.status());
  
  const title = await page.title();
  console.log('Live Page Title:', title);

  const heroLine1 = await page.locator('.hero-title-line').nth(0).textContent();
  const heroLine2 = await page.locator('.hero-title-line').nth(1).textContent();
  console.log('Live Hero Line 1:', heroLine1);
  console.log('Live Hero Line 2:', heroLine2);

  // Switch Cockpit Tab on live site
  await page.click('.cockpit-tab-btn[data-tab="ventas"]');
  const isVentasActive = await page.locator('#pane-ventas').getAttribute('class');
  console.log('Live Tab Switch to Ventas:', isVentasActive);

  console.log('Live Console Errors count:', errors.length);
  await browser.close();
  process.exit(errors.length === 0 ? 0 : 1);
})();
