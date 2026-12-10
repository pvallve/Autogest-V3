const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const WWW_DIR = path.join(ROOT_DIR, 'www');

function runComplianceChecks() {
  console.log('\n======================================================');
  console.log('🏛️  CAPA 1: COMPLIANCE, INVARIANTES Y ESTRUCTURA DOM');
  console.log('======================================================');

  let passed = true;
  const errors = [];

  const htmlFiles = ['index.html', 'v2.html'];
  const fileVersions = {};

  for (const htmlFile of htmlFiles) {
    const filePath = path.join(WWW_DIR, htmlFile);
    if (!fs.existsSync(filePath)) {
      errors.push(`Archivo no encontrado: ${htmlFile}`);
      passed = false;
      continue;
    }

    const content = fs.readFileSync(filePath, 'utf8');

    // 1. Balanceo de etiquetas básicas
    const openSections = (content.match(/<section(\s|>)/gi) || []).length;
    const closeSections = (content.match(/<\/section>/gi) || []).length;
    if (openSections !== closeSections) {
      errors.push(`[${htmlFile}] Desbalanceo en <section>: open=${openSections}, close=${closeSections}`);
      passed = false;
    }

    const openForms = (content.match(/<form(\s|>)/gi) || []).length;
    const closeForms = (content.match(/<\/form>/gi) || []).length;
    if (openForms !== closeForms) {
      errors.push(`[${htmlFile}] Desbalanceo en <form>: open=${openForms}, close=${closeForms}`);
      passed = false;
    }

    const openDivs = (content.match(/<div(\s|>)/gi) || []).length;
    const closeDivs = (content.match(/<\/div>/gi) || []).length;
    if (openDivs !== closeDivs) {
      errors.push(`[${htmlFile}] Desbalanceo en <div>: open=${openDivs}, close=${closeDivs}`);
      passed = false;
    }

    // 2. Verificación de Acceso Rápido Unificado V3 (+ Nuevo) y hoja v3_ui.css
    if (!content.includes('v3_ui.css')) {
      errors.push(`[${htmlFile}] Falta el enlace a v3_ui.css en el DOM`);
      passed = false;
    }
    if (!content.includes('v3-quick-new-menu') || !content.includes('btn-v3-quick-new')) {
      errors.push(`[${htmlFile}] Falta el menú de acceso rápido V3 (#btn-v3-quick-new / #v3-quick-new-menu)`);
      passed = false;
    }

    const requiredQuickActions = [
      { text: 'Presupuesto', onclick: "goToEditor('presupuesto')" },
      { text: 'Albarán', onclick: "goToEditor('albaran')" },
      { text: 'Factura', onclick: "goToEditor('factura')" },
      { text: 'Gasto', onclick: 'goToGastos()' },
      { text: 'Escanear Ticket', onclick: 'openV3ScanFromQuickMenu()' }
    ];

    for (const act of requiredQuickActions) {
      if (!content.includes(act.text) || !content.includes(act.onclick)) {
        errors.push(`[${htmlFile}] Acción rápida V3 inválida o ausente: "${act.text}" con acción "${act.onclick}"`);
        passed = false;
      }
    }

    // 3. Verificación de modales críticos y overlays
    const criticalModals = ['modal-gasto-editor', 'modal-crm-profile', 'modal-crm-edit-gasto', 'modal-preview'];
    for (const mId of criticalModals) {
      if (!content.includes(`id="${mId}"`)) {
        errors.push(`[${htmlFile}] Modal crítico ausente del DOM: #${mId}`);
        passed = false;
      }
    }

    // 4. Verificación de versionado de caché (?v=X.X.X)
    const versionMatches = content.match(/\?v=\d+\.\d+\.\d+/g) || [];
    if (versionMatches.length < 15) {
      errors.push(`[${htmlFile}] Insuficientes etiquetas con invalidación de caché ?v= (detectadas: ${versionMatches.length})`);
      passed = false;
    }

    const uniqueVersions = Array.from(new Set(versionMatches));
    if (uniqueVersions.length > 1) {
      errors.push(`[${htmlFile}] Discrepancia interna en query strings de caché: ${uniqueVersions.join(', ')}`);
      passed = false;
    }
    if (uniqueVersions[0]) fileVersions[htmlFile] = uniqueVersions[0];

    console.log(`✅ [${htmlFile}] Integridad DOM, FABs y versión (${uniqueVersions[0] || 'N/A'}) verificados.`);
  }

  if (fileVersions['index.html'] && fileVersions['v2.html'] && fileVersions['index.html'] !== fileVersions['v2.html']) {
    errors.push(`Discrepancia de versión entre index.html (${fileVersions['index.html']}) y v2.html (${fileVersions['v2.html']})`);
    passed = false;
  }

  // 5. Verificación de codificación sin BOM UTF-8 en HTMLs principales
  for (const htmlBomCheck of ['index.html', 'v2.html']) {
    const hp = path.join(WWW_DIR, htmlBomCheck);
    if (fs.existsSync(hp)) {
      const buf = fs.readFileSync(hp);
      if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
        errors.push(`BOM UTF-8 prohibido detectado en ${hp}`);
        passed = false;
      }
    }
  }

  // 6. Privacy & Zero-Egress Boot Guard (RGPD / LG München I / LSSI-CE)
  const LANDING_DIR = path.join(ROOT_DIR, 'landing');
  const zeroEgressFiles = [
    { label: 'www/index.html', filePath: path.join(WWW_DIR, 'index.html'), checkNoExternalScripts: true, checkAgeClause: true },
    { label: 'www/v2.html', filePath: path.join(WWW_DIR, 'v2.html'), checkNoExternalScripts: true, checkAgeClause: true },
    { label: 'www/styles.css', filePath: path.join(WWW_DIR, 'styles.css'), checkNoExternalScripts: false, checkAgeClause: false },
    { label: 'www/privacidad.html', filePath: path.join(WWW_DIR, 'privacidad.html'), checkNoExternalScripts: true, checkAgeClause: true },
    { label: 'www/tests.html', filePath: path.join(WWW_DIR, 'tests.html'), checkNoExternalScripts: true, checkAgeClause: false },
    { label: 'landing/index.html', filePath: path.join(LANDING_DIR, 'index.html'), checkNoExternalScripts: true, checkAgeClause: false },
    { label: 'landing/styles.css', filePath: path.join(LANDING_DIR, 'styles.css'), checkNoExternalScripts: false, checkAgeClause: false },
    { label: 'landing/privacidad.html', filePath: path.join(LANDING_DIR, 'privacidad.html'), checkNoExternalScripts: true, checkAgeClause: true }
  ];

  const forbiddenPrivacyPatterns = [
    { name: 'Google Fonts remoto', regex: /fonts\.googleapis\.com|fonts\.gstatic\.com/i },
    { name: 'Tracker / Session Replay prohibido', regex: /hotjar\.com|clarity\.ms|posthog\.com|mixpanel\.com|googletagmanager\.com|google-analytics\.com|fullstory\.com|logrocket\.com/i }
  ];

  for (const target of zeroEgressFiles) {
    if (!fs.existsSync(target.filePath)) continue;
    const raw = fs.readFileSync(target.filePath, 'utf8');
    for (const rule of forbiddenPrivacyPatterns) {
      if (rule.regex.test(raw)) {
        errors.push(`[Zero-Egress Guard] ${target.label} contiene ${rule.name}`);
        passed = false;
      }
    }
    if (target.checkNoExternalScripts) {
      const extScripts = raw.match(/<script\b[^>]*\bsrc=["']https?:\/\/[^"']+["'][^>]*>/gi) || [];
      if (extScripts.length > 0) {
        errors.push(`[Zero-Egress Guard] ${target.label} carga scripts externos al arrancar: ${extScripts.join(' | ')}`);
        passed = false;
      }
    }
    if (target.checkAgeClause && !/mayores de 18 años/i.test(raw)) {
      errors.push(`[Compliance +18] ${target.label} carece de la cláusula de edad mínima (mayores de 18 años)`);
      passed = false;
    }
  }

  const localJszipPath = path.join(WWW_DIR, 'jszip.min.js');
  if (!fs.existsSync(localJszipPath)) {
    errors.push('[Zero-Egress Guard] Falta la librería local www/jszip.min.js');
    passed = false;
  } else {
    console.log('✅ [Zero-Egress Guard] Cero Google Fonts, cero trackers, cero scripts externos al arrancar y JSZip local verificados.');
  }

  if (!passed) {
    console.error('\n❌ CAPA 1 FALLÓ. Errores detectados:');
    errors.forEach(e => console.error(`  - ${e}`));
    return false;
  }

  console.log('🌟 CAPA 1 SUPERADA CON ÉXITO: 0 inconsistencias estructurales o de compliance.\n');
  return true;
}

if (require.main === module) {
  const ok = runComplianceChecks();
  process.exit(ok ? 0 : 1);
}

module.exports = { runComplianceChecks };
