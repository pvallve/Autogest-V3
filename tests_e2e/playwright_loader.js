const path = require('path');
const fs = require('fs');

function resolvePlaywright() {
  const candidatePaths = [
    'playwright',
    path.resolve(__dirname, 'node_modules/playwright'),
    './node_modules/playwright',
    'D:/npm-global/cache/_npx/e41f203b7505f1fb/node_modules/playwright'
  ];

  for (const cand of candidatePaths) {
    try {
      return require(cand);
    } catch (e) {
      // Continue searching
    }
  }

  throw new Error(
    'No se pudo encontrar el paquete Playwright. Por favor, ejecuta "npm install playwright" o "npm install".'
  );
}

const playwright = resolvePlaywright();
const { chromium } = playwright;

async function launchBrowser(customOptions = {}) {
  const launchOptions = {
    headless: true,
    ...customOptions
  };

  // Only apply local Windows paths if NOT running in CI and executablePath is not explicitly given
  if (!process.env.CI && !launchOptions.executablePath) {
    const localChrome = 'C:/Users/pvallve/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe';
    if (fs.existsSync(localChrome)) {
      launchOptions.executablePath = localChrome;
    } else {
      // Fallback to installed system channel if available
      launchOptions.channel = 'msedge';
    }
  }

  return await chromium.launch(launchOptions);
}

module.exports = {
  playwright,
  chromium,
  launchBrowser
};
