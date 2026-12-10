const { test, expect } = require('@playwright/test');
const path = require('path');

test('Run AUTOGEST Unit Test Suite in tests.html', async ({ page }) => {
  const filePath = 'file:///' + path.resolve(__dirname, '../www/tests.html').replace(/\\/g, '/');
  console.log('Loading', filePath);
  await page.goto(filePath);

  await page.waitForFunction(() => {
    const loader = document.getElementById('loader');
    return loader && loader.style.display === 'none';
  }, { timeout: 30000 });

  const total = await page.$eval('#stats-total', el => el.textContent);
  const passed = await page.$eval('#stats-passed', el => el.textContent);
  const failed = await page.$eval('#stats-failed', el => el.textContent);

  console.log(`Unit Tests Summary: Total=${total}, Passed=${passed}, Failed=${failed}`);

  if (failed !== '0') {
    const failures = await page.$$eval('.test-case', cases => {
      return cases
        .filter(c => c.querySelector('.test-badge.fail'))
        .map(c => ({
          title: c.querySelector('.test-case-title span')?.textContent,
          error: c.querySelector('.test-error')?.textContent
        }));
    });
    console.error('Failed tests:', failures);
  }

  expect(Number(failed)).toBe(0);
});
