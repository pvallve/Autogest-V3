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

  const targetArg = process.argv[2];
  const targetFiles = targetArg ? [targetArg] : [
    'D:/Users/pvallve/IA/apps/AUTOGEST V2/www/tests.html',
    'D:/Users/pvallve/IA/apps/AUTOGEST/www/tests.html'
  ];

  let overallPassed = true;

  for (const file of targetFiles) {
    const page = await browser.newPage();
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('Error') && !text.includes('SecurityError: Failed to get ServiceWorkerRegistration')) {
        console.log(`[${path.basename(path.dirname(file))}] PAGE LOG:`, text);
      }
    });
    page.on('pageerror', err => console.error(`[${path.basename(path.dirname(file))}] PAGE ERROR:`, err));

    const fileUrl = 'file:///' + file.replace(/\\/g, '/');
    console.log(`\n--- Testing ${fileUrl} ---`);
    await page.goto(fileUrl);

    await page.waitForFunction(() => {
      const loader = document.getElementById('loader');
      return loader && loader.style.display === 'none';
    }, { timeout: 30000 });

    const total = await page.$eval('#stats-total', el => el.textContent);
    const passed = await page.$eval('#stats-passed', el => el.textContent);
    const failed = await page.$eval('#stats-failed', el => el.textContent);
    const time = await page.$eval('#stats-time', el => el.textContent);

    console.log(`RESULTS [${path.basename(path.dirname(file))}]: Total=${total}, Passed=${passed}, Failed=${failed}, Time=${time}`);

    if (failed !== '0') {
      overallPassed = false;
      const failedSuites = await page.$$eval('.test-case', cases => {
        return cases
          .filter(c => c.querySelector('.test-badge.fail'))
          .map(c => ({
            title: c.querySelector('.test-case-title span')?.textContent,
            error: c.querySelector('.test-error')?.textContent
          }));
      });
      console.error('Failed test details:', JSON.stringify(failedSuites, null, 2));
    }

    await page.close();
  }

  await browser.close();
  process.exit(overallPassed ? 0 : 1);
})();
