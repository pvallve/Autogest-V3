const { runComplianceChecks } = require('./ci_compliance');
const { runUnitTests } = require('./ci_unit');
const { runIntegrationTests } = require('./ci_integration');
const { runE2ETests } = require('./ci_e2e');
const { runPerformanceTests } = require('./ci_performance');

async function runFullPipeline() {
  const startTime = Date.now();
  console.log('================================================================');
  console.log('🚀 INICIANDO PIPELINE DE CI/CD - AUTOGEST MULTI-TIER TEST SUITE');
  console.log('================================================================');

  const layers = [
    { name: 'Capa 1: Compliance, Invariantes y DOM', fn: runComplianceChecks },
    { name: 'Capa 2: Suite Unitaria (100% Pass)', fn: runUnitTests },
    { name: 'Capa 3: Pruebas de Integración (Fiscal, SIF, CRM, DB)', fn: runIntegrationTests },
    { name: 'Capa 4: Pruebas E2E Multi-Viewport (Desktop y Móvil)', fn: runE2ETests },
    { name: 'Capa 5: Rendimiento y Presupuestos de Latencia', fn: runPerformanceTests }
  ];

  const results = [];

  for (const layer of layers) {
    const t0 = Date.now();
    let passed = false;
    try {
      passed = await layer.fn();
    } catch (err) {
      console.error(`💥 Error fatal en ${layer.name}:`, err);
      passed = false;
    }
    const elapsed = Math.round((Date.now() - t0) / 100) / 10;
    results.push({ name: layer.name, passed, elapsed });

    // Si una capa falla, detenemos el pipeline de inmediato (Fail-Fast)
    if (!passed) {
      console.error(`\n🚨 PIPELINE INTERRUMPIDO: Fallo en ${layer.name}`);
      break;
    }
  }

  const totalTime = Math.round((Date.now() - startTime) / 100) / 10;
  console.log('\n================================================================');
  console.log('📊 RESUMEN EJECUTIVO DEL PIPELINE CI/CD');
  console.log('================================================================');

  let allSuccess = true;
  results.forEach(r => {
    const status = r.passed ? '✅ PASSED' : '❌ FAILED';
    console.log(`${status} [${r.elapsed}s] - ${r.name}`);
    if (!r.passed) allSuccess = false;
  });

  console.log(`\nTiempo total de ejecución: ${totalTime}s`);

  if (allSuccess && results.length === layers.length) {
    console.log('\n🎉 ¡PIPELINE 100% EXITOSO! El código está blindado y listo para producción.');
    return true;
  } else {
    console.error('\n🛑 PIPELINE FALLIDO. El despliegue a producción o push debe ser bloqueado.');
    return false;
  }
}

if (require.main === module) {
  runFullPipeline().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(err => {
    console.error('Error no controlado en runner CI:', err);
    process.exit(1);
  });
}

module.exports = { runFullPipeline };
