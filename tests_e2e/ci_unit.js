const path = require('path');
const fs = require('fs');
const { launchBrowser } = require('./playwright_loader');

async function runUnitTests() {
  console.log('\n======================================================');
  console.log('🧪  CAPA 2: SUITE UNITARIA (tests.html)');
  console.log('======================================================');

  const ROOT_DIR = path.resolve(__dirname, '..');
  const testsPath = path.join(ROOT_DIR, 'www', 'tests.html');

  if (!fs.existsSync(testsPath)) {
    console.error(`❌ Archivo no encontrado: ${testsPath}`);
    return false;
  }

  const browser = await launchBrowser();
  const page = await browser.newPage();

  const unexpectedErrors = [];
  page.on('console', msg => {
    const text = msg.text();
    const isErrType = msg.type() === 'error';
    // Excluir errores esperados por correr bajo protocolo file:// en testing headless
    if (
      (isErrType || text.includes('Error')) &&
      !text.includes('ServiceWorkerRegistration') &&
      !text.includes('Error al limpiar service worker') &&
      !text.includes('No estamos en entorno nativo') &&
      !text.includes('ERR_FILE_NOT_FOUND') &&
      !text.includes('Access to script at')
    ) {
      unexpectedErrors.push(`[Console ${msg.type()}] ${text}`);
    }
  });

  page.on('pageerror', err => {
    unexpectedErrors.push(`[Page Error] ${err.message || err.toString()}`);
  });

  const fileUrl = 'file:///' + testsPath.replace(/\\/g, '/');
  console.log(`Ejecutando suite en ${fileUrl}...`);
  await page.goto(fileUrl);

  try {
    await page.waitForFunction(() => {
      const loader = document.getElementById('loader');
      return loader && loader.style.display === 'none';
    }, { timeout: 35000 });
  } catch (err) {
    console.error('❌ Timeout esperando que finalice la ejecución de tests.html');
    await browser.close();
    return false;
  }

  const total = await page.$eval('#stats-total', el => el.textContent.trim());
  const passed = await page.$eval('#stats-passed', el => el.textContent.trim());
  const failed = await page.$eval('#stats-failed', el => el.textContent.trim());
  const time = await page.$eval('#stats-time', el => el.textContent.trim());

  console.log(`📊 RESULTADOS: Total=${total} | Pasados=${passed} | Fallidos=${failed} | Tiempo=${time}`);

  if (failed !== '0') {
    const failedSuites = await page.$$eval('.test-case', cases => {
      return cases
        .filter(c => c.querySelector('.test-badge.fail'))
        .map(c => ({
          title: c.querySelector('.test-case-title span')?.textContent,
          error: c.querySelector('.test-error')?.textContent
        }));
    });
    console.error('❌ Tests unitarios fallidos:', JSON.stringify(failedSuites, null, 2));
    await browser.close();
    return false;
  }

  if (unexpectedErrors.length > 0) {
    console.error('❌ Se detectaron errores no controlados en la consola:');
    unexpectedErrors.forEach(e => console.error(`  - ${e}`));
    await browser.close();
    return false;
  }

  console.log(`🌟 CAPA 2 SUPERADA CON ÉXITO: 100% Pass (${passed}/${total} pruebas unitarias). 0 errores de consola.\n`);
  await browser.close();
  return true;
}

if (require.main === module) {
  runUnitTests().then(ok => {
    process.exit(ok ? 0 : 1);
  }).catch(err => {
    console.error('Error crítico en ejecución unitaria:', err);
    process.exit(1);
  });
}

module.exports = { runUnitTests };
