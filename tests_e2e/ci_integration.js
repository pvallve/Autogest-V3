const path = require('path');
const { launchBrowser } = require('./playwright_loader');

async function runIntegrationTests() {
  console.log('\n======================================================');
  console.log('🔗  CAPA 3: PRUEBAS DE INTEGRACIÓN (Fiscalidad, SIF y CRM)');
  console.log('======================================================');

  const ROOT_DIR = path.resolve(__dirname, '..');
  const v2Path = path.join(ROOT_DIR, 'www', 'v2.html');
  const fileUrl = 'file:///' + v2Path.replace(/\\/g, '/');

  const browser = await launchBrowser();
  const page = await browser.newPage();

  const unexpectedPageErrors = [];
  page.on('pageerror', err => {
    const msg = err && err.message ? err.message : String(err);
    if (!msg.includes('Failed to get ServiceWorkerRegistration') && !msg.includes('No estamos en entorno nativo')) {
      unexpectedPageErrors.push(msg);
      console.error('[Page Error]:', msg);
    }
  });

  console.log('Cargando runtime de AUTOGEST para pruebas de integración...');
  await page.goto(fileUrl);
  await page.waitForTimeout(1000);

  // Inicializar DB en el contexto del navegador
  await page.evaluate(async () => {
    if (typeof initDB === 'function') await initDB();
  });

  const results = await page.evaluate(async () => {
    const report = [];

    function assert(cond, msg) {
      if (!cond) throw new Error(msg);
    }

    // --------------------------------------------------------------------------
    // Test 3.1: Integración Criptográfica SIF / VeriFactu (Encadenamiento Hash)
    // --------------------------------------------------------------------------
    try {
      assert(typeof generateSifHash === 'function', 'Función generateSifHash no disponible');
      assert(typeof calculateSHA256 === 'function', 'Función calculateSHA256 no disponible');
      assert(typeof getAEATQrUrl === 'function', 'Función getAEATQrUrl no disponible');
      assert(typeof verifySifChain === 'function', 'Función verifySifChain no disponible');

      const prof = { emisorNif: 'B12345678', emisorNombre: 'Empresa Test' };

      // Factura 1
      const inv1 = {
        id: 7001,
        type: 'factura',
        num: 'F-2026-0001',
        fecha: '15/03/2026',
        bruto: 1000.00,
        ivaAmt: 210.00,
        total: 1210.00,
        timestamp: 1773532800000
      };

      const hash1 = await generateSifHash(inv1, '0000000000000000000000000000000000000000000000000000000000000000', prof);
      assert(hash1 && hash1.length === 64, 'La huella SHA-256 debe tener 64 caracteres hexadecimales');
      inv1.hash = hash1;
      inv1.prevHash = '0000000000000000000000000000000000000000000000000000000000000000';

      // Factura 2 encadenada a Factura 1
      const inv2 = {
        id: 7002,
        type: 'factura',
        num: 'F-2026-0002',
        fecha: '16/03/2026',
        bruto: 200.00,
        ivaAmt: 42.00,
        total: 242.00,
        timestamp: 1773619200000
      };

      const hash2 = await generateSifHash(inv2, hash1, prof);
      assert(hash2 && hash2.length === 64, 'La huella 2 debe tener 64 caracteres');
      assert(hash2 !== hash1, 'La huella 2 debe ser única');
      inv2.hash = hash2;
      inv2.prevHash = hash1;

      // Validar auditoría de la cadena mediante verifySifChain
      const auditResult = await verifySifChain([inv1, inv2], prof);
      assert(auditResult.isValid === true, 'La cadena de facturas encadenadas debe ser 100% válida');

      // Validar detección de alteración (Tamper-Evidence)
      const inv1Alterada = { ...inv1, total: 1210.01 }; // Alteración de 1 céntimo
      const auditAlterada = await verifySifChain([inv1Alterada, inv2], prof);
      assert(auditAlterada.isValid === false, 'La alteración de 1 céntimo debe invalidar la cadena criptográfica');

      // Validar formato del QR oficial AEAT
      const qrUrl = getAEATQrUrl(inv1, prof);
      assert(qrUrl.startsWith('AUTOGEST-SHA256|NIF:B12345678|NUM:F-2026-0001'), 'Formato QR de verificación erróneo');

      // Validar manejo de facturas históricas pre-SIF anteriores al encadenamiento (sin false positive)
      const invLegacy = {
        id: 7000,
        type: 'factura',
        num: 'F-2025-0099',
        fecha: '20/12/2025',
        bruto: 500.00,
        ivaAmt: 105.00,
        total: 605.00
      };
      const auditWithLegacy = await verifySifChain([inv2, invLegacy, inv1], prof);
      assert(auditWithLegacy.isValid === true, 'Las facturas históricas pre-SIF deben coexistir con la cadena sin dar error falso');
      assert(auditWithLegacy.legacyUnsignedCount === 1, 'Debe reportar legacyUnsignedCount === 1');
      assert(auditWithLegacy.signedCount === 2, 'Debe reportar signedCount === 2');

      // Validar detección de discontinuidad si aparece factura sin hash posterior al inicio SIF
      const invGap = {
        id: 7003,
        type: 'factura',
        num: 'F-2026-0001B',
        fecha: '15/03/2026',
        bruto: 100.00,
        ivaAmt: 21.00,
        total: 121.00
      };
      const auditGap = await verifySifChain([inv1, invGap, inv2], prof);
      assert(auditGap.isValid === false && auditGap.errorType === 'CHAIN_DISCONTINUITY', 'Factura sin huella posterior al inicio SIF debe marcar CHAIN_DISCONTINUITY');

      report.push({ name: 'SIF / VeriFactu: Encadenamiento SHA-256, Legacy pre-SIF y Detección de Alteraciones', passed: true });
    } catch (e) {
      report.push({ name: 'SIF / VeriFactu: Encadenamiento SHA-256 y Detección de Alteraciones', passed: false, error: e.message });
    }

    // --------------------------------------------------------------------------
    // Test 3.2: Integración Motor Fiscal (Modelos 303 y 130)
    // --------------------------------------------------------------------------
    try {
      assert(typeof calculateModelo303QuarterData === 'function', 'Función calculateModelo303QuarterData no disponible');
      assert(typeof calculateModelo130QuarterData === 'function', 'Función calculateModelo130QuarterData no disponible');

      const prof = { emisorNif: '12345678Z', prorrataIva: 100 };

      // Inyectar facturas de venta T1 2026 (Fechas en formato DD/MM/YYYY)
      const docs = [
        {
          id: 801,
          type: 'factura',
          num: 'F-2026-01',
          fecha: '15/02/2026',
          bruto: 1000,
          ivaRate: 21,
          ivaAmt: 210,
          irpfRate: 15,
          irpfAmt: 150,
          total: 1060,
          partidas: [{ desc: 'Servicios consultoría', cant: 1, precio: 1000, iva: 21 }]
        },
        {
          id: 802,
          type: 'factura',
          num: 'F-2026-02',
          fecha: '20/02/2026',
          bruto: 500,
          ivaRate: 10,
          ivaAmt: 50,
          irpfRate: 0,
          irpfAmt: 0,
          total: 550,
          partidas: [{ desc: 'Servicios reducidos', cant: 1, precio: 500, iva: 10 }]
        }
      ];

      // Inyectar gastos deducibles T1 2026 (Fechas en formato YYYY-MM-DD)
      const gastos = [
        {
          id: 901,
          concepto: 'Hosting Servidor',
          fecha: '2026-02-10',
          base: 300,
          ivaRate: 21,
          ivaAmt: 63,
          irpfRate: 0,
          irpfAmt: 0,
          total: 363,
          categoria: 'servicios',
          status: 'pagado'
        }
      ];

      // Cálculo Modelo 303: T1 (enero-marzo) 2026
      const m303 = calculateModelo303QuarterData(docs, gastos, prof, 2026, 1);
      assert(m303 && typeof m303.c71 === 'number', 'Modelo 303 no generó resultado en Casilla 71');

      // IVA Repercutido / Devengado: 210 (al 21%) + 50 (al 10%) = 260 €
      assert(Math.abs(m303.totalDevengado - 260) < 0.05, `IVA Devengado debe ser 260 €, obtenido: ${m303.totalDevengado}`);

      // IVA Deducible / Soportado: 63 €
      assert(Math.abs(m303.totalDeducible - 63) < 0.05, `IVA Deducible debe ser 63 €, obtenido: ${m303.totalDeducible}`);

      // Resultado 303: 260 - 63 = 197 € (Casilla 71)
      assert(Math.abs(m303.c71 - 197) < 0.05, `Casilla 71 debe ser 197 €, obtenido: ${m303.c71}`);

      // Cálculo Modelo 130: T1 2026
      const m130 = calculateModelo130QuarterData(docs, gastos, prof, 2026, 1);
      assert(m130 && typeof m130.c07 === 'number', 'Modelo 130 no generó resultado en Casilla 07');

      // Casilla 01 (Ingresos): 1000 + 500 = 1500 €
      assert(Math.abs(m130.c01 - 1500) < 0.05, `Casilla 01 Ingresos debe ser 1500 €, obtenido: ${m130.c01}`);

      // Casilla 02 Oficial AEAT (Gastos + 5% Difícil Justificación Art. 30 RIRPF): 300 + 5% de 1200 (60) = 360 €
      assert(Math.abs(m130.gastosDificilJustificacion - 60) < 0.05, `Gastos Difícil Justificación (5%) deben ser 60 €, obtenido: ${m130.gastosDificilJustificacion}`);
      assert(Math.abs(m130.c02 - 360) < 0.05, `Casilla 02 Oficial AEAT (con 5% EDS) debe ser 360 €, obtenido: ${m130.c02}`);

      // Casilla 03 (Rendimiento Neto = c01 - c02): 1500 - 360 = 1140 €
      assert(Math.abs(m130.c03 - 1140) < 0.05, `Casilla 03 Rendimiento debe ser 1140 €, obtenido: ${m130.c03}`);

      // Casilla 04 (20% de 1140 €): 228 €
      assert(Math.abs(m130.c04 - 228) < 0.05, `Casilla 04 Pago fraccionado debe ser 228 €, obtenido: ${m130.c04}`);

      // Casilla 05 (Retenciones soportadas): 150 €
      assert(Math.abs(m130.c05 - 150) < 0.05, `Casilla 05 Retenciones debe ser 150 €, obtenido: ${m130.c05}`);

      // Casilla 07 (A ingresar): 228 - 150 = 78 €
      assert(Math.abs(m130.c07 - 78) < 0.05, `Casilla 07 Resultado debe ser 78 €, obtenido: ${m130.c07}`);

      // Validación adicional: Régimen Especial de Recargo de Equivalencia (Arts. 148-163 LIVA)
      const profRecargo = { emisorNif: '12345678Z', recargoEquivalencia: true };
      const m303Recargo = calculateModelo303QuarterData(docs, gastos, profRecargo, 2026, 1);
      assert(m303Recargo.isRecargoEquivalencia === true, 'isRecargoEquivalencia debe ser true');
      assert(m303Recargo.totalDeducible === 0, `Total deducible en R.E. debe ser 0, obtenido: ${m303Recargo.totalDeducible}`);
      assert(m303Recargo.dedCorrienteBase === 0, `Base deducible corriente en R.E. debe ser 0, obtenido: ${m303Recargo.dedCorrienteBase}`);
      assert(m303Recargo.dedCorrienteIva === 0, `Cuota deducible corriente en R.E. debe ser 0, obtenido: ${m303Recargo.dedCorrienteIva}`);
      assert(m303Recargo.c71 === 0, `Casilla 71 en R.E. debe ser 0 (sin saldo a compensar ficticio), obtenido: ${m303Recargo.c71}`);

      report.push({ name: 'Motor Fiscal: Coherencia de Cálculo Oficial Modelos 303 y 130 (Art. 30 RIRPF)', passed: true });
    } catch (e) {
      report.push({ name: 'Motor Fiscal: Coherencia de Cálculo Oficial Modelos 303 y 130 (Art. 30 RIRPF)', passed: false, error: e.message });
    }

    // --------------------------------------------------------------------------
    // Test 3.3: Integración CRM, IndexedDB & Modelo 347 (Umbral legal > 3.005,06 €)
    // --------------------------------------------------------------------------
    try {
      assert(typeof saveClienteToDB === 'function' && typeof getAllClientesFromDB === 'function', 'Funciones CRM DB ausentes');
      assert(typeof calculateModelo347AnnualData === 'function', 'calculateModelo347AnnualData debe existir');

      const cliA = { id: 998501, nombre: 'Construcciones Norte SL', nif: 'B11111111' };
      const cliB = { id: 998502, nombre: 'Fontanería Rápida', nif: 'B22222222' };
      await saveClienteToDB(cliA);
      await saveClienteToDB(cliB);

      const docs347 = [
        { id: 998601, type: 'factura', num: 'F-347-1', fecha: '2026-03-10', cliente: cliA.nombre, dni: cliA.nif, bruto: 3500, ivaRate: 21, ivaAmt: 735, total: 4235, partidas: [{ desc: 'Obra', cant: 1, precio: 3500, iva: 21 }] },
        { id: 998602, type: 'factura', num: 'F-347-2', fecha: '2026-04-12', cliente: cliB.nombre, dni: cliB.nif, bruto: 1500, ivaRate: 21, ivaAmt: 315, total: 1815, partidas: [{ desc: 'Reparación', cant: 1, precio: 1500, iva: 21 }] }
      ];
      const allClientes = await getAllClientesFromDB();
      assert(allClientes.some(c => c.id === 998501 && c.nif === 'B11111111'), 'Cliente CRM debe persistirse en IndexedDB');

      const res347 = calculateModelo347AnnualData(docs347, [], allClientes, [], 2026, false);
      const declarables = (res347.terceros || res347.declarables || res347.items || []).filter(t => (t.totalAnual || t.total || 0) > 3005.06);
      assert(declarables.length === 1, `Debe haber exactamente 1 tercero declarable > 3005,06 € (obtenidos: ${declarables.length})`);
      assert((declarables[0].nombre || declarables[0].name) === 'Construcciones Norte SL', 'Tercero identificado incorrecto');

      report.push({ name: 'CRM & Fiscal: Umbral Declarativo Modelo 347 (> 3.005,06 €)', passed: true });
    } catch (e) {
      report.push({ name: 'CRM & Fiscal: Umbral Declarativo Modelo 347 (> 3.005,06 €)', passed: false, error: e.message });
    }

    // --------------------------------------------------------------------------
    // Test 3.4: Integración IndexedDB Local-First y Blindaje Legal (Inalterabilidad)
    // --------------------------------------------------------------------------
    try {
      assert(typeof saveToDB === 'function' && typeof getFromDB === 'function' && typeof deleteFromDB === 'function', 'Funciones CRUD de IndexedDB ausentes');

      // 1. Persistencia y recuperación de presupuesto
      const testPresId = 999111;
      const pres = {
        id: testPresId,
        type: 'presupuesto',
        num: 'P-TEST-INT',
        fecha: '2026-05-20',
        cliente: 'Cliente Test Presupuesto',
        bruto: 800,
        ivaAmt: 168,
        total: 968,
        partidas: [{ desc: 'Instalación', cant: 1, precio: 800, iva: 21 }],
        timestamp: Date.now()
      };

      await saveToDB(pres);
      const presRecuperado = await getFromDB(testPresId);
      assert(presRecuperado && presRecuperado.num === 'P-TEST-INT', 'Presupuesto no persistido');
      assert(presRecuperado.total === 968, 'Importe no coincide');

      // 2. Comprobar que los presupuestos sí se pueden borrar
      await deleteFromDB(testPresId);
      const presBorrado = await getFromDB(testPresId);
      assert(!presBorrado, 'El presupuesto debería haberse borrado');

      // 3. Comprobar blindaje legal de inalterabilidad: una factura NO se puede borrar
      const testFactId = 999222;
      const fact = {
        id: testFactId,
        type: 'factura',
        num: 'F-TEST-LEGAL',
        fecha: '2026-05-21',
        cliente: 'Cliente Blindaje Legal',
        bruto: 1000,
        ivaAmt: 210,
        total: 1210,
        partidas: [{ desc: 'Servicio', cant: 1, precio: 1000, iva: 21 }],
        timestamp: Date.now()
      };

      await saveToDB(fact);

      let deletionBlocked = false;
      try {
        await deleteFromDB(testFactId);
      } catch (err) {
        if (err.message.includes('1007/2023') || err.message.includes('no pueden eliminarse')) {
          deletionBlocked = true;
        }
      }
      assert(deletionBlocked === true, 'La eliminación de facturas emitidas debe estar estrictamente bloqueada por RD 1007/2023');

      report.push({ name: 'IndexedDB: Persistencia Local-First y Cumplimiento Inalterabilidad (RD 1007/2023)', passed: true });
    } catch (e) {
      report.push({ name: 'IndexedDB: Persistencia Local-First y Cumplimiento Inalterabilidad (RD 1007/2023)', passed: false, error: e.message });
    }

    // --------------------------------------------------------------------------
    // Test 3.5: Modelos Especiales y Sociedades (M303 UE/ISP, M309, M202, M200, M123/193)
    // --------------------------------------------------------------------------
    try {
      assert(typeof getGastoOperacionTipo === 'function', 'Falta getGastoOperacionTipo');
      assert(typeof calculateModelo309QuarterData === 'function', 'Falta calculateModelo309QuarterData');
      assert(typeof calculateModelo202Data === 'function', 'Falta calculateModelo202Data');
      assert(typeof calculateModelo200AnnualData === 'function', 'Falta calculateModelo200AnnualData');
      assert(typeof calculateModelo123QuarterData === 'function', 'Falta calculateModelo123QuarterData');
      assert(typeof calculateModelo193AnnualData === 'function', 'Falta calculateModelo193AnnualData');

      const docs = [{ id: 8101, type: 'factura', fecha: '10/02/2026', exencionIvaKey: 'art25_intracomunitario', partidas: [{ cant: 1, precio: 2500, iva: 0 }] }];
      const gastos = [{ id: 8102, fecha: '2026-02-15', concepto: 'Meta Ads UE', proveedor: 'Meta Platforms', nif: 'IE9692928F', base: 100, ivaRate: 0, ivaAmt: 0, operacionTipo: 'intracomunitaria', autoIvaRate: 21 }];
      const m303 = calculateModelo303QuarterData(docs, gastos, { prorrataIva: 100, recargoEquivalencia: false }, 2026, 1);
      assert(Math.abs(m303.adqIntraBaseC10 - 100) < 0.01 && Math.abs(m303.dedIntraCuotaC37 - 21) < 0.01 && Math.abs(m303.netoTrimestre) < 0.01, 'M303 UE debe autorrepercutir y deducir neutralmente');
      assert(Math.abs(m303.entregasIntraC59 - 2500) < 0.01, 'M303 [59] debe recoger entrega intracomunitaria');

      const m309 = calculateModelo309QuarterData(2026, 1, { profile: { recargoEquivalencia: true }, gastos });
      assert(m309.appliesToUser === true && Math.abs(m309.resultadoIngresar - 21) < 0.01, 'M309 debe ingresar 21 € en perfil RE con factura Meta UE');

      const m202 = calculateModelo202Data(2026, '1P', { modalidad: 'art40_2', cuota200Prev: 5000 });
      assert(Math.abs(m202.resultadoIngresar - 900) < 0.01, 'M202 Art. 40.2 debe calcular 18% (900 €)');

      const m200 = calculateModelo200AnnualData(2026, {
        ignoreSaved: true,
        profile: { entityType: 'sociedad', sociedadTaxMode: 'micro_21_22', sociedadBinsPendientes: 0 },
        invoices: [{ id: 8103, type: 'factura', fecha: '10/05/2026', partidas: [{ cant: 1, precio: 80000, iva: 21 }] }],
        gastos: [],
        pagos202: 900
      });
      assert(Math.abs(m200.cuotaIntegra - 17100) < 0.01 && Math.abs(m200.cuotaDiferencial - 16200) < 0.01, 'M200 SL microempresa debe aplicar 21%/22% menos pagos 202');

      const m193 = calculateModelo193AnnualData(2026, [{ id: 'd1', fecha: '2026-07-01', perceptorNombre: 'Socio Único', perceptorNif: '11223344A', conceptoTipo: 'dividendos', baseIntegra: 5000, pctRetencion: 19, retencionAmt: 950 }]);
      assert(Math.abs(m193.totalRetenciones - 950) < 0.01, 'M193 debe sumar 950 € de retención al 19%');

      report.push({ name: 'Modelos Fiscales Especiales & Sociedades: M303 UE/ISP, M309, M202, M200 y M123/193', passed: true });
    } catch (e) {
      report.push({ name: 'Modelos Fiscales Especiales & Sociedades: M303 UE/ISP, M309, M202, M200 y M123/193', passed: false, error: e.message });
    }

    // --------------------------------------------------------------------------
    // Test 3.6: Modelos Fiscales Fase 2 (M131 Módulos, M347 Metálico/Exclusiones, M369 OSS UE, M184 CB)
    // --------------------------------------------------------------------------
    try {
      assert(typeof calculateModelo131QuarterData === 'function', 'Falta calculateModelo131QuarterData');
      assert(typeof calculateModelo347AnnualData === 'function', 'Falta calculateModelo347AnnualData');
      assert(typeof calculateModelo369QuarterData === 'function', 'Falta calculateModelo369QuarterData');
      assert(typeof calculateModelo184AnnualData === 'function', 'Falta calculateModelo184AnnualData');

      const m131 = calculateModelo131QuarterData([], { entityType: 'autonomo', irpfRegime: 'modulos', modulosActivityKey: 'hosteleria_cafe', modulosRendimientoAnual: 20000, modulosAsalariados: 1 }, 2026, 1);
      assert(m131.pctAplicable === 3 && Math.abs(m131.resultado - 600) < 0.01, 'M131 1 asalariado debe resultar 600 €');

      const m347Docs = [
        { id: 9601, type: 'factura', fecha: '15/02/2026', cliente: 'Retail Cash SL', dni: 'B77889900', metodoPago: 'efectivo', partidas: [{ cant: 1, precio: 6000, iva: 21 }] },
        { id: 9602, type: 'factura', fecha: '18/02/2026', cliente: 'Abogado Retenido', dni: 'B11220033', irpfRate: 15, irpfAmt: 600, partidas: [{ cant: 1, precio: 4000, iva: 21 }] }
      ];
      const m347 = calculateModelo347AnnualData(m347Docs, [], [], [], 2026, false);
      assert(m347.declarables.length === 1 && m347.metalicoCount === 1 && m347.excludedCount === 1, 'M347 debe declarar Retail Cash SL (>6.000€ efectivo) y excluir IRPF');

      const ossDocs = [
        { id: 9603, type: 'factura', fecha: '10/03/2026', cliente: 'Client FR', ossCountry: 'FR', isOssSale: true, partidas: [{ cant: 1, precio: 11000, iva: 20 }] },
        { id: 9604, type: 'factura', fecha: '15/03/2026', cliente: 'Client ES', partidas: [{ cant: 1, precio: 1000, iva: 21 }] }
      ];
      const m369 = calculateModelo369QuarterData(ossDocs, { ossEnabled: true }, 2026, 1, []);
      const m303NoDup = calculateModelo303QuarterData(ossDocs, [], { prorrataIva: 100, recargoEquivalencia: false }, 2026, 1);
      assert(m369.thresholdExceeded === true && Math.abs(m369.totalIva - 2200) < 0.01, 'M369 OSS debe liquidar 2.200 € (FR 20%)');
      assert(Math.abs(m303NoDup.devIva21 - 210) < 0.01 && Math.abs(m303NoDup.ossC123 - 11000) < 0.01 && Math.abs(m303NoDup.noSujetasIspEmitC61) < 0.01, 'M303 debe aislar base OSS en Casilla [123] sin duplicar IVA ni contaminar C[61]');

      const m184 = calculateModelo184AnnualData(
        [{ id: 9605, type: 'factura', fecha: '01/05/2026', irpfAmt: 200, partidas: [{ cant: 1, precio: 10000, iva: 21 }] }],
        [{ id: 9606, fecha: '2026-06-01', categoria: 'corriente', base: 2000, ivaRate: 21, ivaAmt: 420, total: 2420 }],
        { entityType: 'comunidad_bienes', cbComuneros: [{ id: '1', nombre: 'A', nif: '111A', porcentaje: 50 }, { id: '2', nombre: 'B', nif: '222B', porcentaje: 50 }] },
        2026
      );
      assert(m184.pctValid === true && Math.abs(m184.comuneros[0].rendimientoAtribuido - 4000) < 0.01, 'M184 debe atribuir 4.000 € (50% de 8.000 €) a cada comunero');

      report.push({ name: 'Modelos Fiscales Fase 2: M131 Módulos, M347 (>3.005/Metálico), M369 OSS (Sin doble IVA) y M184 CB', passed: true });
    } catch (e) {
      report.push({ name: 'Modelos Fiscales Fase 2: M131 Módulos, M347 (>3.005/Metálico), M369 OSS (Sin doble IVA) y M184 CB', passed: false, error: e.message });
    }

    // Test 3.7: Colectivos Especiales Fase 3 (REAGP, Artistas, Marinos/Minería, Cripto FIFO, Póker, M721/720)
    try {
      const profRg = { specialCollective: 'reagp', reagpTipo: 'agricola_12' };
      const docsRg = [{ id: 9801, type: 'factura', fecha: '10/02/2026', bruto: 5000, reagpCompensacionRate: 12, reagpCompensacionAmt: 600 }];
      const gasRg = [{ id: 9802, fecha: '2026-02-20', categoria: 'corriente', base: 1000, ivaAmt: 210, total: 1210 }];
      const rg = calculateReagpQuarterData(docsRg, gasRg, 2026, 1, profRg);
      const m303Rg = calculateModelo303QuarterData(docsRg, gasRg, profRg, 2026, 1);
      assert(rg.totalIngresoComputableIRPF === 5600 && m303Rg.isReagp === true && m303Rg.totalDeducible === 0, 'REAGP debe sumar compensación en IRPF y neutralizar M303');

      const art = calculateArtistasStatus([{ id: 9803, type: 'factura', fecha: '15/01/2026', bruto: 10000, irpfRate: 2, irpfAmt: 200 }], [], { specialCollective: 'artistas' }, 2026, { prevYearIncome: 11000, irregularAmount: 20000 });
      assert(art.exoneraM130 === true && art.eligible7Pct === true && art.irregularReduction30 === 6000, 'Artistas debe exonerar M130 con 2% contrato y aplicar 30% reducción irregular');

      const mar = calculateMarinosMineriaStatus({ modo: 'marino', grupoIsm: '3', baseElegida: 1000 });
      assert(Math.abs(mar.cuotaMensual - 105.00) < 0.05, 'Marino Grupo 3º debe aplicar reducción de 2/3 en ISM (31,5% RETM 2026)');

      const fifo = calculateCryptoTradingFIFO([
        { date: '2026-01-01', type: 'buy', asset: 'ETH', qty: 10, unitPriceEur: 2000 },
        { date: '2026-05-01', type: 'sell', asset: 'ETH', qty: 5, unitPriceEur: 3200 }
      ]);
      const poker = calculatePokerNetResult({ premios: 12000, jugado: 8000 });
      const st721 = calculateModelo721And720Status([{ block: 'cripto', name: 'Binance', balance31Dec: 60000 }], 2026);
      assert(Math.abs(fifo.netCapitalGain - 6000) < 0.01 && Math.abs(fifo.cuotaAhorro - 1140) < 0.01, 'FIFO 6.000 € al 19% = 1.140 €');
      assert(poker.baseImponibleGeneral === 4000 && st721.obligado721 === true, 'Póker 4.000 € neto y M721 >50k obligado');

      report.push({ name: 'Colectivos Especiales Fase 3: REAGP, Artistas (2%/7%/30%), Marinos ISM, Cripto FIFO, Póker y M721/720', passed: true });
    } catch (e) {
      report.push({ name: 'Colectivos Especiales Fase 3: REAGP, Artistas (2%/7%/30%), Marinos ISM, Cripto FIFO, Póker y M721/720', passed: false, error: e.message });
    }

    // --------------------------------------------------------------------------
    // Test 3.9: Ciclo de Anticipos en Presupuestos, SIF Chain y Modelo 303/130
    // --------------------------------------------------------------------------
    try {
      assert(typeof registrarAnticipoPresupuesto === 'function', 'registrarAnticipoPresupuesto no disponible');
      assert(typeof buildFacturaFinalFromPresupuesto === 'function', 'buildFacturaFinalFromPresupuesto no disponible');
      assert(typeof getPresupuestoAnticiposSummary === 'function', 'getPresupuestoAnticiposSummary no disponible');

      const presTest = {
        id: 998601,
        type: 'presupuesto',
        num: 'P-INT-2027-01',
        fecha: '10 / 01 / 2027',
        status: 'aceptado',
        cliente: 'Cliente Anticipo Int SL',
        dni: 'B99860111',
        concepto: 'Consultoría Estratégica',
        anticipoRate: 40,
        ivaRate: 21,
        irpfRate: 15,
        bruto: 1000,
        ivaAmt: 210,
        irpfAmt: 150,
        total: 1060,
        partidas: [{ desc: 'Consultoría', cant: 1, precio: 1000, iva: 21 }],
        timestamp: Date.now() - 10000
      };
      await saveToDB(presTest);

      // Registrar 40% Factura de Anticipo cobrada en T1 2027 (cronológicamente posterior a F-TEST-LEGAL de 2026)
      const antRes = await registrarAnticipoPresupuesto(998601, {
        pct: 40,
        fecha: '2027-02-15',
        metodoPago: 'transferencia',
        modalidad: 'factura'
      });

      assert(antRes && antRes.facturaAnticipo, 'Debe emitir Factura de Anticipo en IndexedDB');
      assert(antRes.facturaAnticipo.hash && antRes.facturaAnticipo.hash.length === 64, 'Factura de Anticipo debe llevar sello SHA-256 SIF');
      assert(Math.abs(antRes.facturaAnticipo.total - 424) < 0.01, `Anticipo 40% debe ser 424 €, obtenido: ${antRes.facturaAnticipo.total}`);

      // Construir Factura Final y emitirla en T2 2027 (10/04/2027)
      const finalDraft = await buildFacturaFinalFromPresupuesto(998601);
      finalDraft.fecha = '10 / 04 / 2027';
      assert(Math.abs(finalDraft.total - 636) < 0.01, `Total Factura Final debe ser 636 €, obtenido: ${finalDraft.total}`);
      assert(Math.abs(finalDraft.bruto - 600) < 0.01 && Math.abs(finalDraft.ivaAmt - 126) < 0.01, 'Base e IVA netos finales deben ser 600 € y 126 €');

      const finalInvId = await saveToDB(finalDraft);
      const savedFinal = await getFromDB(finalInvId);
      assert(savedFinal && savedFinal.hash && savedFinal.hash.length === 64, 'Factura Final debe quedar encadenada en SIF');

      // Verificar la cadena SIF completa en IndexedDB (F-TEST-LEGAL -> Anticipo -> Final)
      const allDbDocs = await getAllFromDB();
      const sifCheck = await verifySifChain(allDbDocs, typeof getProfile === 'function' ? getProfile() : {});
      assert(sifCheck && sifCheck.isValid === true, `verifySifChain debe validar toda la cadena SIF incluyendo Anticipo + Final: ${sifCheck ? sifCheck.reason : ''}`);

      // Verificar Modelo 303 T1 (solo anticipo 400 + 84) y T2 (solo neto final 600 + 126)
      const profInt = { emisorNif: '12345678Z', prorrataIva: 100 };
      const pairDocs = [antRes.facturaAnticipo, savedFinal];
      const m303T1 = calculateModelo303QuarterData(pairDocs, [], profInt, 2027, 1);
      const m303T2 = calculateModelo303QuarterData(pairDocs, [], profInt, 2027, 2);
      assert(Math.abs(m303T1.devBase21 - 400) < 0.01 && Math.abs(m303T1.devIva21 - 84) < 0.01, 'M303 T1 debe imputar anticipo (400 € / 84 €)');
      assert(Math.abs(m303T2.devBase21 - 600) < 0.01 && Math.abs(m303T2.devIva21 - 126) < 0.01, 'M303 T2 debe imputar remanente (600 € / 126 €)');

      report.push({ name: 'Anticipos en Presupuestos: Factura de Anticipo SIF, Deducción Final y Modelo 303 T1/T2', passed: true });
    } catch (e) {
      report.push({ name: 'Anticipos en Presupuestos: Factura de Anticipo SIF, Deducción Final y Modelo 303 T1/T2', passed: false, error: e.message });
    }

    // --------------------------------------------------------------------------
    // Test 3.10: Descuentos (% y €) -> Conversión a Factura -> M303/M130 y Rectificativa Simétrica
    // --------------------------------------------------------------------------
    try {
      assert(typeof calcLinePricingDetails === 'function', 'calcLinePricingDetails no disponible en sif.js');
      assert(typeof summarizePartidasDiscounts === 'function', 'summarizePartidasDiscounts no disponible en sif.js');

      const presDtoTest = {
        id: 998701,
        type: 'presupuesto',
        num: 'P-DTO-INT-2027',
        fecha: '01 / 07 / 2027',
        status: 'aceptado',
        cliente: 'Cliente Descuento Int SL',
        dni: 'B99870122',
        concepto: 'Presupuesto con descuentos mixtos',
        anticipoRate: 0,
        ivaRate: 21,
        irpfRate: 15,
        bruto: 400,
        ivaAmt: 84,
        irpfAmt: 60,
        total: 424,
        partidas: [
          { desc: 'Diseño web (-50%)', cant: 1, unidad: 'uds', precio: 200, dto: 50, dtoType: '%', iva: 21 },
          { desc: 'Mantenimiento (-100€)', cant: 2, unidad: 'meses', precio: 200, dto: 100, dtoType: 'eur', iva: 21 }
        ],
        timestamp: Date.now() + 5000
      };
      await saveToDB(presDtoTest);

      // Convertir presupuesto a factura y guardar en 3T 2027 (cronológicamente posterior a T2 2027)
      const invDraft = await buildFacturaFinalFromPresupuesto(998701);
      invDraft.fecha = '15 / 07 / 2027';
      invDraft.num = 'F-2027-DTO-01';
      assert(Math.abs(invDraft.bruto - 400) < 0.01, `Base neta tras descuentos debe ser 400 €, obtenido: ${invDraft.bruto}`);
      assert(Math.abs(invDraft.ivaAmt - 84) < 0.01, `IVA neto tras descuentos debe ser 84 €, obtenido: ${invDraft.ivaAmt}`);
      assert(Math.abs(invDraft.total - 424) < 0.01, `Total neto tras descuentos debe ser 424 €, obtenido: ${invDraft.total}`);

      const savedInvId = await saveToDB(invDraft);
      const savedInv = await getFromDB(savedInvId);
      assert(savedInv && savedInv.hash && savedInv.hash.length === 64, 'Factura con descuentos debe encadenarse en SIF');

      const profDto = { emisorNif: '12345678Z', prorrataIva: 100, irpfMethod: 'simplificada', applyGastosDificil: false };
      const m303Dto = calculateModelo303QuarterData([savedInv], [], profDto, 2027, 3);
      const m130Dto = calculateModelo130QuarterData([savedInv], [], profDto, 2027, 3);
      assert(Math.abs(m303Dto.devBase21 - 400) < 0.01 && Math.abs(m303Dto.devIva21 - 84) < 0.01, 'M303 3T 2027 debe imputar base neta 400 € e IVA 84 €');
      assert(Math.abs(m130Dto.c01 - 400) < 0.01, 'M130 3T 2027 debe sumar base neta 400 € en casilla c01');

      // Verificar anulación rectificativa simétrica de la factura con descuentos
      const rectPartidas = JSON.parse(JSON.stringify(savedInv.partidas));
      rectPartidas.forEach(p => { p.precio = -Math.abs(parseFloat(p.precio) || 0); });
      const rectSummary = summarizePartidasDiscounts(rectPartidas);
      assert(Math.abs(rectSummary.totalNet + 400) < 0.01, `Rectificativa con mismos descuentos debe dar -400 €, obtenido: ${rectSummary.totalNet}`);

      const allDbDocsDto = await getAllFromDB();
      const sifCheckDto = await verifySifChain(allDbDocsDto, typeof getProfile === 'function' ? getProfile() : {});
      assert(sifCheckDto && sifCheckDto.isValid === true, `verifySifChain debe validar cadena tras factura con descuentos: ${sifCheckDto ? sifCheckDto.reason : ''}`);

      report.push({ name: 'Descuentos en Partidas (% y €): Conversión a Factura, Modelo 303/130 y Anulación Simétrica SIF', passed: true });
    } catch (e) {
      report.push({ name: 'Descuentos en Partidas (% y €): Conversión a Factura, Modelo 303/130 y Anulación Simétrica SIF', passed: false, error: e.message });
    }

    // --------------------------------------------------------------------------
    // Test 3.11: Visibilidad de Partidas (Solo total + Dto agregado + Prorrateo) & SIF/M303
    // --------------------------------------------------------------------------
    try {
      assert(typeof buildPdfRenderPartidas === 'function', 'buildPdfRenderPartidas no disponible en sif.js');

      const presVisDoc = {
        id: 998801,
        type: 'presupuesto',
        num: 'P-VIS-INT-2027',
        fecha: '20 / 07 / 2027',
        status: 'aceptado',
        cliente: 'Cliente Escandallo SL',
        dni: 'B99880133',
        concepto: 'Proyecto con escandallo oculto y portes prorrateados',
        anticipoRate: 0,
        ivaRate: 21,
        irpfRate: 0,
        bruto: 240,
        ivaAmt: 50.4,
        irpfAmt: 0,
        total: 290.4,
        partidas: [
          {
            desc: 'Capítulo Instalación',
            unidad: 'PA',
            pdfVisibility: 'summary',
            subpartidas: [
              { desc: 'Material (-50%)', cant: 1, unidad: 'uds', precio: 200, dto: 50, dtoType: '%', iva: 21 },
              { desc: 'Mano obra', cant: 2, unidad: 'h', precio: 50, dto: '', dtoType: '%', iva: 21 }
            ]
          },
          {
            desc: 'Transporte interno',
            cant: 1,
            unidad: 'uds',
            precio: 40,
            dto: '',
            dtoType: '%',
            iva: 21,
            pdfVisibility: 'prorate'
          }
        ],
        timestamp: Date.now() + 9000
      };
      await saveToDB(presVisDoc);

      const invVisDraft = await buildFacturaFinalFromPresupuesto(998801);
      invVisDraft.fecha = '25 / 07 / 2027';
      invVisDraft.num = 'F-2027-VIS-01';
      assert(Math.abs(invVisDraft.bruto - 240) < 0.01 && Math.abs(invVisDraft.ivaAmt - 50.4) < 0.01, 'Base e IVA reales tras convertir deben mantenerse exactos (240 € / 50,40 €)');

      const savedVisId = await saveToDB(invVisDraft);
      const savedVis = await getFromDB(savedVisId);

      // Comprobar que la proyección PDF cuadra céntimo a céntimo con la Base Imponible real declarada
      const pdfProj = buildPdfRenderPartidas(savedVis.partidas, { hideSubpartidas: false, docType: savedVis.type });
      const pdfSum = Math.round((pdfProj.items.reduce((s, it) => s + it._pdfMeta.net, 0) + Number.EPSILON) * 100) / 100;
      assert(pdfProj.items.length === 1 && Math.abs(pdfSum - 240) < 0.01, `PDF resumido+prorrateado debe cuadrar exacto a 240 €, obtenido: ${pdfSum}`);
      assert(pdfProj.items[0]._pdfMeta.aggregatedDto && pdfProj.items[0]._pdfMeta.aggregatedDto.discountAmt === 100, 'Debe conservar el aviso del descuento agregado (100 €)');

      const m303Vis = calculateModelo303QuarterData([savedVis], [], { emisorNif: '12345678Z', prorrataIva: 100 }, 2027, 3);
      assert(Math.abs(m303Vis.devBase21 - 240) < 0.01 && Math.abs(m303Vis.devIva21 - 50.4) < 0.01, 'M303 debe imputar exactamente 240 € y 50,40 €');

      const allDocsVis = await getAllFromDB();
      const sifCheckVis = await verifySifChain(allDocsVis, typeof getProfile === 'function' ? getProfile() : {});
      assert(sifCheckVis && sifCheckVis.isValid === true, `verifySifChain debe seguir válida: ${sifCheckVis ? sifCheckVis.reason : ''}`);

      report.push({ name: 'Visibilidad PDF (Solo total capítulo + Dto agregado + Prorrateo exacto) y Coherencia Fiscal/SIF', passed: true });
    } catch (e) {
      report.push({ name: 'Visibilidad PDF (Solo total capítulo + Dto agregado + Prorrateo exacto) y Coherencia Fiscal/SIF', passed: false, error: e.message });
    }

    return report;
  });

  await browser.close();

  let allPassed = true;
  for (const r of results) {
    if (r.passed) {
      console.log(`✅ ${r.name}`);
    } else {
      allPassed = false;
      console.error(`❌ ${r.name} - ERROR: ${r.error}`);
    }
  }

  if (unexpectedPageErrors.length > 0) {
    allPassed = false;
    console.error(`❌ Errores de consola/página inesperados (${unexpectedPageErrors.length})`);
  }
  if (allPassed) {
    console.log(`🌟 CAPA 3 SUPERADA CON ÉXITO: 100% de subsistemas integrados correctamente.\n`);
  } else {
    console.error(`\n❌ CAPA 3 FALLÓ: Se encontraron discrepancias de integración.\n`);
  }

  return allPassed;
}

if (require.main === module) {
  runIntegrationTests().then(ok => {
    process.exit(ok ? 0 : 1);
  }).catch(err => {
    console.error('Error crítico en ejecución de integración:', err);
    process.exit(1);
  });
}

module.exports = { runIntegrationTests };
