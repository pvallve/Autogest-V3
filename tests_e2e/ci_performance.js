const path = require('path');
const fs = require('fs');
const { launchBrowser } = require('./playwright_loader');

async function runPerformanceTests() {
  console.log('\n======================================================');
  console.log('⚡  CAPA 5: PRUEBAS DE RENDIMIENTO Y UMBRALES DE LATENCIA');
  console.log('======================================================');

  let passed = true;
  const ROOT_DIR = path.resolve(__dirname, '..');
  const WWW_DIR = path.join(ROOT_DIR, 'www');

  // 1. Auditoría de Peso de Assets Críticos (Budgets)
  console.log('📦 1. Verificando presupuestos de peso de archivos (Asset Budgets)...');
  const budgets = [
    { file: 'styles.css', maxKb: 200 },
    { file: 'v2.css', maxKb: 75 },
    { file: 'app.js', maxKb: 600 },
    { file: 'v2.js', maxKb: 60 },
    { file: 'crm.js', maxKb: 200 },
    { file: 'fiscal.js', maxKb: 200 },
    { file: 'fiscal_aeat_guides.js', maxKb: 75 },
    { file: 'fiscal_special_models.js', maxKb: 90 },
    { file: 'fiscal_fase2_models.js', maxKb: 90 },
    { file: 'fiscal_fase3_nichos.js', maxKb: 100 },
    { file: 'taxes.js', maxKb: 220 },
    { file: 'renta_simulator.js', maxKb: 60 },
    { file: 'sif.js', maxKb: 50 }
  ];

  for (const b of budgets) {
    const fPath = path.join(WWW_DIR, b.file);
    if (!fs.existsSync(fPath)) {
      console.error(`❌ Archivo no encontrado para presupuesto de rendimiento: ${b.file}`);
      passed = false;
      continue;
    }
    const stats = fs.statSync(fPath);
    const sizeKb = Math.round((stats.size / 1024) * 10) / 10;
    if (sizeKb > b.maxKb) {
      console.error(`❌ [${b.file}] Supera el presupuesto de peso: ${sizeKb} KB > ${b.maxKb} KB`);
      passed = false;
    } else {
      console.log(`✅ [${b.file}] ${sizeKb} KB (dentro del límite de ${b.maxKb} KB)`);
    }
  }

  // 2. Latencia de Carga en Frío y Tiempo de Respuesta UI
  console.log('\n⏱️  2. Midiendo latencias de inicialización y respuesta UI en el navegador...');
  const browser = await launchBrowser();
  const page = await browser.newPage();

  const fileUrl = 'file:///' + path.join(WWW_DIR, 'v2.html').replace(/\\/g, '/');

  const startLoad = Date.now();
  await page.goto(fileUrl);
  await page.waitForFunction(() => document.readyState === 'complete');
  const coldLoadTime = Date.now() - startLoad;

  console.log(`⏱️  Tiempo de carga inicial en frío (Cold Load): ${coldLoadTime} ms`);
  if (coldLoadTime > 2500) {
    console.error(`❌ Tiempo de carga excesivo (${coldLoadTime} ms > 2500 ms)`);
    passed = false;
  } else {
    console.log(`✅ Carga en frío rápida (< 2500 ms)`);
  }

  // 3. Medición de Latencia en Operaciones de UI (Switch Hub & Modales)
  const uiPerf = await page.evaluate(async () => {
    const metrics = {};

    // A. Latencia de cambio de Hub (Navegación principal hacia Hub CRM real)
    const t0 = performance.now();
    if (typeof switchV2Hub === 'function') {
      switchV2Hub('hub-crm', null, false);
    }
    metrics.hubSwitchMs = Math.round((performance.now() - t0) * 100) / 100;

    // B. Latencia de apertura de Modal CRM con cliente real en IndexedDB
    if (typeof saveClienteToDB === 'function') {
      await saveClienteToDB({ id: 999, nombre: 'Cliente Perf QA', nif: 'B99999999', email: 'perf@autogest.test' });
    }
    const t1 = performance.now();
    if (typeof openCrmProfile === 'function') {
      await openCrmProfile(999, 'cliente', false);
    }
    metrics.modalOpenMs = Math.round((performance.now() - t1) * 100) / 100;

    // Cerrar modal
    if (typeof closeCrmProfileModal === 'function') closeCrmProfileModal();

    // C. Throughput de cómputo en memoria: Procesar 500 líneas fiscales
    const t2 = performance.now();
    const mockInvoices = [];
    for (let i = 0; i < 500; i++) {
      mockInvoices.push({
        id: i,
        type: 'factura',
        fecha: '15/02/2026',
        bruto: 100 + i,
        ivaRate: 21,
        ivaAmt: (100 + i) * 0.21,
        total: (100 + i) * 1.21,
        partidas: [{ precio: 100 + i, iva: 21 }]
      });
    }
    if (typeof calculateModelo303QuarterData === 'function') {
      calculateModelo303QuarterData(mockInvoices, [], { prorrataIva: 100 }, 2026, 1);
    }
    metrics.taxCalculation500RecordsMs = Math.round((performance.now() - t2) * 100) / 100;

    return metrics;
  });

  await browser.close();

  console.log(`⏱️  Cambio de Hub / Vista: ${uiPerf.hubSwitchMs} ms (Presupuesto: < 60 ms)`);
  if (uiPerf.hubSwitchMs > 60) {
    console.error(`❌ Latencia de cambio de Hub superior a 60 ms`);
    passed = false;
  } else {
    console.log(`✅ Cambio de Hub ultra-fluido`);
  }

  console.log(`⏱️  Apertura de Modal CRM: ${uiPerf.modalOpenMs} ms (Presupuesto: < 80 ms)`);
  if (uiPerf.modalOpenMs > 80) {
    console.error(`❌ Latencia de apertura de modal superior a 80 ms`);
    passed = false;
  } else {
    console.log(`✅ Apertura de modal instantánea`);
  }

  console.log(`⏱️  Cálculo fiscal de 500 facturas: ${uiPerf.taxCalculation500RecordsMs} ms (Presupuesto: < 100 ms)`);
  if (uiPerf.taxCalculation500RecordsMs > 100) {
    console.error(`❌ Cómputo fiscal pesado superior a 100 ms`);
    passed = false;
  } else {
    console.log(`✅ Motor analítico de alto rendimiento`);
  }

  if (passed) {
    console.log('🌟 CAPA 5 SUPERADA CON ÉXITO: Todos los umbrales de rendimiento y presupuestos cumplidos.\n');
  } else {
    console.error('\n❌ CAPA 5 FALLÓ: Se detectaron cuellos de botella de rendimiento.\n');
  }

  return passed;
}

if (require.main === module) {
  runPerformanceTests().then(ok => {
    process.exit(ok ? 0 : 1);
  }).catch(err => {
    console.error('Error crítico en ejecución de rendimiento:', err);
    process.exit(1);
  });
}

module.exports = { runPerformanceTests };
