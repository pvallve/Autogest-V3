// =============================================================================
// AUTOGEST - MÓDULO DE CONTRATOS, GOBERNANZA CORPORATIVA Y GESTIÓN DOCUMENTAL
// =============================================================================

// Estado y variables del módulo
let currentContracts = [];
let currentContractFilter = 'all';
let currentContractCategory = 'all';
let currentContractSearch = '';
let currentContractViewMode = localStorage.getItem('autogest_contract_view_mode') || 'large';
let editingContractId = null;
let currentContractTab = 'template'; // 'template', 'parties', 'financial', 'clauses', 'preview'

// Función de escape HTML para blindaje contra XSS en renderizado de plantillas y tarjetas
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Definición de Familias y Categorías
const CONTRACT_CATEGORIES = {
  'vinculadas': { label: 'Operaciones Vinculadas', icon: '<svg class="ag-icon ag-icon-md ag-icon-primary"><use href="#ag-icon-scale"/></svg>', desc: 'Precios de transferencia y soporte documental socio-sociedad' },
  'laboral': { label: 'Laboral y Retribución', icon: '<svg class="ag-icon ag-icon-md ag-icon-primary"><use href="#ag-icon-users"/></svg>', desc: 'Planificación de IRPF y acuerdos de confidencialidad' },
  'inmobiliario': { label: 'Inmobiliario y Real Estate', icon: '<svg class="ag-icon ag-icon-md ag-icon-primary"><use href="#ag-icon-building"/></svg>', desc: 'Arrendamientos, viviendas, sedes y comodatos' },
  'mercantil': { label: 'Mercantil y Operativa', icon: '<svg class="ag-icon ag-icon-md ag-icon-primary"><use href="#ag-icon-contract"/></svg>', desc: 'Servicios, obras, anticipos y planes de pago' },
  'libre': { label: 'Plantillas Libres', icon: '<svg class="ag-icon ag-icon-md ag-icon-primary"><use href="#ag-icon-pencil"/></svg>', desc: 'Modelos base totalmente personalizables' }
};

// =============================================================================
// CATÁLOGO DE PLANTILLAS JURÍDICO-FISCALES
// =============================================================================
const CONTRACT_TEMPLATES = {
  // --- 1. OPERACIONES VINCULADAS ---
  'prestamo_socio_sociedad': {
    id: 'prestamo_socio_sociedad',
    category: 'vinculadas',
    title: 'Contrato de Préstamo Socio - Sociedad',
    badge: 'Art. 18 LIS',
    summary: 'Fija tipo de interés de mercado, cuadro de amortización, deducción de intereses y alerta de Modelo 123 y Modelo 600.',
    requiresFinancial: true,
    requiresAmortization: true,
    legalAlerts: [
      { type: 'warning', code: 'MOD_600', text: 'Presentar Modelo 600 en tu Agencia Tributaria Autonómica en un plazo de 30 días (operación exenta) para otorgar fecha fehaciente ante Hacienda (art. 1227 CC).' },
      { type: 'info', code: 'MOD_123', text: 'Los intereses abonados por la SL al socio conllevan retención del 19% que debe ingresarse trimestralmente en el Modelo 123.' }
    ],
    defaultValues: {
      tipoPrestamo: 'socio_a_sociedad',
      importe: 10000,
      plazoMeses: 36,
      interesAnual: 3.5,
      carenciaMeses: 0,
      destinoFondos: 'Financiación de circulante y tesorería operativa de la actividad mercantil.'
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'OBJETO Y ENTREGA DEL CAPITAL', text: 'El PRESTAMISTA entrega en este acto a la PRESTATARIA, en concepto de préstamo mutuo mercantil con interés, la cantidad de {{importe_letras}} EUROS ({{importe}} €), mediante transferencia bancaria a la cuenta corriente titularidad de la PRESTATARIA.' },
      { num: 'SEGUNDA', title: 'DESTINO DE LOS FONDOS', text: 'La parte prestataria destinará íntegramente los fondos prestados a {{destino_fondos}}, quedando acreditada la causa económica real del préstamo.' },
      { num: 'TERCERA', title: 'INTERÉS PACTADO Y VALORACIÓN DE MERCADO', text: 'De conformidad con el artículo 18 de la Ley 27/2014 del Impuesto sobre Sociedades (LIS) relativo a operaciones vinculadas, las partes pactan un tipo de interés nominal anual fijo del {{interes_anual}}%, correspondiente al tipo de interés legal/mercado vigente a la fecha de suscripción.' },
      { num: 'CUARTA', title: 'PLAZO Y CUADRO DE AMORTIZACIÓN', text: 'El préstamo se amortizará en un plazo de {{plazo_meses}} meses mediante cuotas mensuales constantes (sistema francés), según el cuadro de amortización anexo a este contrato. Las cuotas vencerán el último día de cada mes natural.' },
      { num: 'QUINTA', title: 'RETENCIÓN FISCAL A CUENTA', text: 'La sociedad prestataria practicará sobre los intereses brutos devengados la retención que legalmente corresponda a cuenta del IRPF/IS (actualmente el 19%), expidiendo el correspondiente certificado de retenciones e ingresando la cuota mediante el Modelo 123.' },
      { num: 'SEXTA', title: 'AMORTIZACIÓN ANTICIPADA', text: 'La prestataria podrá amortizar total o parcialmente el capital pendiente en cualquier momento sin penalización ni comisión alguna por cancelación anticipada.' },
      { num: 'SÉPTIMA', title: 'RÉGIMEN FISCAL Y MODELO 600', text: 'La presente operación está sujeta a la modalidad de Transmisiones Patrimoniales Onerosas y Actos Jurídicos Documentados (ITP-AJD), encontrándose legalmente EXENTA conforme al art. 45.I.B.15 del Texto Refundido de la Ley del ITP y AJD, comprometiéndose las partes a su autoliquidación informativa ante la Delegación de Hacienda Autonómica.' }
    ]
  },

  'arrendamiento_socio_sl': {
    id: 'arrendamiento_socio_sl',
    category: 'vinculadas',
    title: 'Arrendamiento de Inmueble Socio a Sociedad',
    badge: 'Modelo 115 / Art. 18 LIS',
    summary: 'Documenta el alquiler en la SL, el rendimiento del socio y la retención del 19% a liquidar en el Modelo 115.',
    requiresFinancial: true,
    legalAlerts: [
      { type: 'info', code: 'MOD_115', text: 'La sociedad debe practicar un 19% de retención sobre la renta mensual e ingresarlo trimestralmente en el Modelo 115.' },
      { type: 'warning', code: 'VINCULACION', text: 'El precio del alquiler debe ajustarse a precios de mercado de la zona para evitar ajustes de precios de transferencia en el Impuesto de Sociedades.' }
    ],
    defaultValues: {
      inmuebleDireccion: '',
      referenciaCatastral: '',
      rentaMensual: 600,
      retencionPct: 19,
      fianzaMeses: 2,
      ivaAplica: false,
      usoInmueble: 'Oficina / Sede comercial y operativa de la actividad'
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'OBJETO DEL ARRENDAMIENTO', text: 'El ARRENDADOR cede en arrendamiento a la ARRENDATARIA el inmueble sito en {{inmueble_direccion}}, con Referencia Catastral {{referencia_catastral}}, para destinarlo exclusivamente a {{uso_inmueble}}.' },
      { num: 'SEGUNDA', title: 'RENTA, RETENCIÓN FISCAL Y FORMA DE PAGO', text: 'La renta mensual acordada a valor de mercado es de {{renta_mensual}} € netos. La sociedad arrendataria practicará la retención legal del 19% ({{retencion_importe}} €), transfiriendo al arrendador la cantidad líquida de {{renta_liquida}} € dentro de los primeros cinco días de cada mes.' },
      { num: 'TERCERA', title: 'DURACIÓN Y PRÓRROGAS', text: 'El presente contrato tendrá una duración de 1 año a contar desde {{fecha_inicio}}, prorrogándose tácitamente por periodos anuales salvo denuncia de cualquiera de las partes con 30 días de antelación.' },
      { num: 'CUARTA', title: 'GASTOS Y SUMINISTROS', text: 'Los suministros individualizados por contador (electricidad, agua, telecomunicaciones) serán a cargo exclusivo de la arrendataria, mientras que los tributos sobre la propiedad (IBI y gastos ordinarios de comunidad) serán asumidos por el arrendador.' },
      { num: 'QUINTA', title: 'OBLIGACIONES TRIBUTARIAS', text: 'La arrendataria ingresará trimestralmente la retención practicada en la Agencia Tributaria a través del Modelo 115 y emitirá al cierre del ejercicio el Modelo 180 y certificado acreditativo.' }
    ]
  },

  'servicios_socio_sl': {
    id: 'servicios_socio_sl',
    category: 'vinculadas',
    title: 'Prestación de Servicios Profesionales Socio - SL',
    badge: 'Precios de Transferencia',
    summary: 'Soporte documental de la retribución del socio por servicios profesionales conforme al régimen de operaciones vinculadas.',
    requiresFinancial: true,
    legalAlerts: [
      { type: 'warning', code: 'IRPF_RET', text: 'Si el socio está dado de alta en RETA/actividad profesional, facturará a la SL con retención de IRPF (15% o 7%) e IVA si procede.' }
    ],
    defaultValues: {
      honorariosMensuales: 2000,
      descripcionServicios: 'Servicios de dirección técnica, gestión de proyectos y desarrollo de negocio.',
      dedicacionHoras: 40,
      irpfRetencion: 15
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'OBJETO Y NATURALEZA DE LOS SERVICIOS', text: 'El PROFESIONAL prestará de forma independiente y con medios propios a la SOCIEDAD los siguientes servicios: {{descripcion_servicios}}, con una dedicación estimada de {{dedicacion_horas}} horas semanales.' },
      { num: 'SEGUNDA', title: 'HONORARIOS Y VALORACIÓN A PRECIOS DE MERCADO', text: 'En estricto cumplimiento del art. 18 LIS, los honorarios pactados a valor de mercado se fijan en {{honorarios_mensuales}} € mensuales (más IVA y menos retención de IRPF del {{irpf_retencion}}%), emitiéndose la correspondiente factura reglamentaria a mes vencido.' },
      { num: 'TERCERA', title: 'INDEPENDENCIA TÉCNICA', text: 'El profesional desarrollará los servicios con plena autonomía técnica y organizativa, sin relación de subordinación laboral, respondiendo de la calidad y ejecución de los trabajos encomendados.' },
      { num: 'CUARTA', title: 'CONFIDENCIALIDAD Y PROPIEDAD INTELECTUAL', text: 'Todos los desarrollos, informes y activos generados en el marco del presente contrato quedarán transferidos a la sociedad, manteniendo el profesional el deber de estricta confidencialidad.' }
    ]
  },

  // --- 2. LABORAL Y RETRIBUCIÓN ---
  'retribucion_flexible': {
    id: 'retribucion_flexible',
    category: 'laboral',
    title: 'Acuerdo de Retribución Flexible (Exenciones IRPF)',
    badge: 'Art. 42.3 LIRPF',
    summary: 'Estructura la nómina con conceptos exentos (seguro médico hasta 500€/año/familiar, tarjeta restaurante, guardería) optimizando el IRPF.',
    requiresFinancial: true,
    requiresFlexibleSimulator: true,
    legalAlerts: [
      { type: 'info', code: 'LIRPF_42', text: 'Los productos de retribución flexible no pueden superar el 30% de la retribución bruta total del trabajador.' },
      { type: 'success', code: 'AHORRO', text: 'El seguro médico (máx 500€/año por miembro de la unidad familiar) y los vales guardería/comida están totalmente exentos de IRPF.' }
    ],
    defaultValues: {
      salarioBrutoAnual: 30000,
      seguroMedicoAnual: 600,
      guarderiaAnual: 1200,
      restauranteAnual: 1100,
      transporteAnual: 500,
      empleadoNombre: '',
      empleadoDni: ''
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'OBJETO Y MARCO JURÍDICO', text: 'El presente acuerdo novatorio complementa el contrato laboral del TRABAJADOR, acogiéndose al Plan de Retribución Flexible de la EMPRESA conforme al artículo 42.3 de la Ley 35/2006 del IRPF.' },
      { num: 'SEGUNDA', title: 'DESGLOSE DE CONCEPTOS EN ESPECIE Y EXENCIONES', text: 'El trabajador solicita sustituir de su salario dinerario bruto anual los siguientes conceptos exentos: Seguro de salud privado ({{seguro_medico}} €/año), cheques guardería ({{guarderia}} €/año), vales restaurante ({{restaurante}} €/año) y tarjeta transporte ({{transporte}} €/año).' },
      { num: 'TERCERA', title: 'NEUTRALIDAD DE COSTES Y SEGURIDAD SOCIAL', text: 'La implantación del plan no supone alteración de las bases de cotización a la Seguridad Social, manteniéndose inalterada la base reguladora de prestaciones.' },
      { num: 'CUARTA', title: 'VIGENCIA Y REVISIÓN', text: 'El presente acuerdo tendrá vigencia de un año natural, renovándose anualmente salvo manifestación en contrario con un mes de antelación.' }
    ]
  },

  'nda_confidencialidad': {
    id: 'nda_confidencialidad',
    category: 'laboral',
    title: 'Acuerdo de Confidencialidad y No Competencia (NDA)',
    badge: 'Protección Know-How',
    summary: 'Protección contractual de secretos comerciales, cartera de clientes, algoritmos, bases de datos y propiedad intelectual con cláusula penal.',
    requiresFinancial: false,
    legalAlerts: [
      { type: 'info', code: 'SECRETO', text: 'Regulado conforme a la Ley 1/2019 de Secretos Empresariales.' }
    ],
    defaultValues: {
      penalizacionIncumplimiento: 25000,
      duracionAnos: 3,
      jurisdiccionJuzgados: 'los Juzgados y Tribunales del domicilio del emisor'
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'DEFINICIÓN DE INFORMACIÓN CONFIDENCIAL', text: 'Toda información técnica, financiera, comercial, estratégica, código fuente, know-how o listados de clientes compartidos entre las partes tendrá la consideración estricta de Información Confidencial.' },
      { num: 'SEGUNDA', title: 'DEBER DE CUSTODIA Y LIMITACIÓN DE USO', text: 'La parte receptora se compromete a no divulgar, reproducir ni poner a disposición de terceros dicha información, empleándola únicamente para la finalidad del proyecto pactado.' },
      { num: 'TERCERA', title: 'NO COMPETENCIA Y PROTECCIÓN DE CARTERA', text: 'La parte receptora se abstendrá, durante la vigencia del contrato y en los {{duracion_anos}} años posteriores, de captar o prestar servicios directamente a clientes del emisor.' },
      { num: 'CUARTA', title: 'CLÁUSULA PENAL POR INCUMPLIMIENTO', text: 'En caso de vulneración acreditada del deber de confidencialidad o no competencia, la parte infractora deberá abonar una indemnización fija en concepto de cláusula penal de {{penalizacion_incumplimiento}} €, sin perjuicio de la reclamación de daños y perjuicios adicionales.' }
    ]
  },

  // --- 3. INMOBILIARIO & REAL ESTATE ---
  'alquiler_vivienda': {
    id: 'alquiler_vivienda',
    category: 'inmobiliario',
    title: 'Arrendamiento de Vivienda Habitual / Temporada',
    badge: 'LAU 29/1994',
    summary: 'Modelo completo según Ley de Arrendamientos Urbanos con fianza obligatoria, suministros, inventario y cláusulas de conservación.',
    requiresFinancial: true,
    legalAlerts: [
      { type: 'warning', code: 'FIANZA_CCAA', text: 'Es preceptivo depositar la fianza legal de 1 mes (o 2 en temporada) en el organismo autonómico oficial (INCASÒL, IVIMA, AVRA, etc.) dentro del plazo legal para evitar sanciones.' }
    ],
    defaultValues: {
      tipoVivienda: 'habitual',
      inmuebleDireccion: '',
      referenciaCatastral: '',
      rentaMensual: 850,
      fianzaImporte: 850,
      garantiaAdicional: 0,
      duracionAnos: 5,
      actualizacionIpc: true
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'OBJETO Y ESTADO DEL INMUEBLE', text: 'El ARRENDADOR cede en arrendamiento la vivienda sita en {{inmueble_direccion}} (Ref. Catastral: {{referencia_catastral}}), la cual se entrega en perfecto estado de habitabilidad, conservación y funcionamiento de sus instalaciones.' },
      { num: 'SEGUNDA', title: 'DURACIÓN DEL CONTRATO', text: 'El plazo de duración pactado es de {{duracion_anos}} años a contar desde {{fecha_inicio}}, prorrogable con arreglo a lo dispuesto en la legislación aplicable.' },
      { num: 'TERCERA', title: 'RENTA MENSUAL Y ACTUALIZACIÓN', text: 'La renta mensual se fija en {{renta_mensual}} € abonaderos dentro de los primeros 7 días de cada mes por domiciliación o transferencia bancaria al IBAN designado por el arrendador.' },
      { num: 'CUARTA', title: 'FIANZA LEGAL Y GARANTÍAS', text: 'La arrendataria entrega en este acto la cantidad de {{fianza_importe}} € en concepto de fianza legal obligatoria, la cual será debidamente depositada en el organismo oficial de la Comunidad Autónoma.' },
      { num: 'QUINTA', title: 'SUMINISTROS, CONSUMOS Y TRIBUTOS', text: 'Los gastos por suministros individualizados (luz, gas, agua, telecomunicaciones) serán satisfechos íntegramente por la arrendataria, correspondiendo al arrendador el IBI y las cuotas de comunidad.' },
      { num: 'SEXTA', title: 'PROHIBICIÓN DE SUBARRIENDO Y ANIMALES', text: 'Queda expresamente prohibido el subarriendo total o parcial de la vivienda, así como su cesión para usos turísticos o de hospedaje temporal.' }
    ]
  },

  'alquiler_despacho_opcion_compra': {
    id: 'alquiler_despacho_opcion_compra',
    category: 'inmobiliario',
    title: 'Arrendamiento de Sede / Despacho con Opción a Compra',
    badge: 'Modelo 115 / Inversión',
    summary: 'Diferencia fianza, renta mensual, prima de opción a compra e imputación de suministros con derecho preferente de adquisición.',
    requiresFinancial: true,
    legalAlerts: [
      { type: 'info', code: 'OPCION_COMPRA', text: 'La prima de opción a compra y las rentas imputadas reducen el precio final pactado de compraventa.' },
      { type: 'info', code: 'MOD_115', text: 'La parte arrendataria deducirá la retención del 19% de la renta mensual para su ingreso en el Modelo 115.' }
    ],
    defaultValues: {
      inmuebleDireccion: '',
      referenciaCatastral: '',
      rentaMensual: 900,
      precioCompraventa: 180000,
      primaOpcion: 5000,
      plazoOpcionMeses: 24,
      pctRentasDeduciblesCompra: 100
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'OBJETO Y DESTINO DEL ARRENDAMIENTO', text: 'Se arrienda el local/despacho sito en {{inmueble_direccion}} (Ref. Catastral {{referencia_catastral}}) para sede comercial y actividades propias del objeto social de la arrendataria.' },
      { num: 'SEGUNDA', title: 'RENTA MENSUAL Y RETENCIÓN', text: 'La renta mensual asciende a {{renta_mensual}} € más IVA menos la retención correspondiente a efectos del Modelo 115.' },
      { num: 'TERCERA', title: 'DERECHO DE OPCIÓN DE COMPRA', text: 'El arrendador concede a la arrendataria un derecho unilateral de opción de compra exclusivo sobre el inmueble por un precio fijado en {{precio_compraventa}} €, ejecutable en un plazo máximo de {{plazo_opcion_meses}} meses.' },
      { num: 'CUARTA', title: 'PRIMA DE OPCIÓN Y APLICACIÓN DE RENTAS', text: 'La arrendataria satisface en este acto una prima de {{prima_opcion}} €. Al ejercitar la opción, se deducirá del precio final el {{pct_rentas_deducibles_compra}}% de las mensualidades de renta abonadas hasta la fecha.' }
    ]
  },

  'comodato_cesion_espacio': {
    id: 'comodato_cesion_espacio',
    category: 'inmobiliario',
    title: 'Cesión Gratuita de Uso / Comodato de Espacio',
    badge: 'Soporte Documental',
    summary: 'Documenta la cesión gratuita de uso de un local, despacho o nave conforme a los arts. 1740 a 1752 del Código Civil.',
    requiresFinancial: false,
    legalAlerts: [
      { type: 'success', code: 'COMODATO_AEAT', text: 'El contrato de comodato (arts. 1740-1752 CC) sirve de soporte documental del título de uso sin contraprestación, sujeto a valoración de las circunstancias reales por la Administración.' }
    ],
    defaultValues: {
      inmuebleDireccion: '',
      metrosAfectos: 25,
      porcentajeAfeccion: 20,
      destinoCesion: 'Espacio de trabajo y despacho profesional afecto a la actividad económica.'
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'OBJETO Y CARÁCTER GRATUITO', text: 'El COMODANTE cede gratuitamente al COMODATARIO el uso de una superficie de {{metros_afectos}} m² ({{porcentaje_afeccion}}% del inmueble) sito en {{inmueble_direccion}}.' },
      { num: 'SEGUNDA', title: 'DESTINO Y CAUSA', text: 'El espacio cedido se destinará de forma exclusiva a {{destino_cesion}}, sin contraprestación económica dineraria ni en especie.' },
      { num: 'TERCERA', title: 'GASTOS CORRIENTES Y SUMINISTROS', text: 'El comodatario contribuirá a los gastos de suministros (luz, internet, agua) en proporción exacta al porcentaje de superficie afecta a su actividad profesional.' },
      { num: 'CUARTA', title: 'DURACIÓN Y RESTITUCIÓN', text: 'La cesión se pacta por plazo de 1 año renovable, comprometiéndose el comodatario a restituir el inmueble en el mismo estado en que lo recibe.' }
    ]
  },

  // --- 4. MERCANTIL Y OPERATIVA ---
  'prestacion_servicios_obra': {
    id: 'prestacion_servicios_obra',
    category: 'mercantil',
    title: 'Prestación de Servicios Profesionales / Obra y Servicio',
    badge: 'Mercantil / SLA',
    summary: 'Define hitos de entrega, anticipos, penalizaciones por demora, soporte, protección de propiedad intelectual y límites de responsabilidad.',
    requiresFinancial: true,
    legalAlerts: [
      { type: 'info', code: 'FACTURACION', text: 'Permite generar facturas de anticipo e hitos parciales directamente vinculadas a este contrato.' }
    ],
    defaultValues: {
      importeTotal: 3500,
      anticipoPct: 40,
      anticipoImporte: 1400,
      hitosPago: '40% a la firma del contrato, 30% a la entrega del prototipo y 30% a la aceptación final.',
      plazoEntregaSemanas: 6,
      penalizacionDemoraDiaria: 50,
      descripcionAlcance: 'Desarrollo, implantación y configuración a medida de la solución tecnológica acordada.'
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'OBJETO Y ALCANCE DE LOS TRABAJOS', text: 'El PRESTADOR se compromete a realizar para el CLIENTE los siguientes servicios: {{descripcion_alcance}}.' },
      { num: 'SEGUNDA', title: 'PRECIO Y CONDICIONES DE PAGO', text: 'El precio total asciende a {{importe_total}} € (IVA no incluido). El pago se efectuará conforme al siguiente calendario de hitos: {{hitos_pago}}.' },
      { num: 'TERCERA', title: 'PLAZOS DE ENTREGA Y PENALIZACIONES', text: 'Los trabajos se entregarán en un plazo máximo de {{plazo_entrega_semanas}} semanas desde la formalización del contrato. Cada día de retraso injustificado imputable al prestador devengará una penalización de {{penalizacion_demora_diaria}} €.' },
      { num: 'CUARTA', title: 'DERECHOS DE PROPIEDAD INTELECTUAL', text: 'Una vez satisfecho íntegramente el precio pactado, se transferirán al cliente los derechos de explotación sobre los entregables definitivos.' },
      { num: 'QUINTA', title: 'GARANTÍA Y SOPORTE', text: 'El prestador ofrece un periodo de garantía de 3 meses tras la entrega definitiva para la subsanación de cualquier incidencia o defecto sin coste adicional.' }
    ]
  },

  'reconocimiento_deuda': {
    id: 'reconocimiento_deuda',
    category: 'mercantil',
    title: 'Reconocimiento de Deuda y Plan de Pagos',
    badge: 'Garantía de Cobro',
    summary: 'Interrumpe plazos de prescripción de cobros, fija calendario de pagos con intereses y documenta el crédito vencido y exigible.',
    requiresFinancial: true,
    legalAlerts: [
      { type: 'warning', code: 'INSOLVENCIA_IS', text: 'En caso de impago acreditado durante más de 6 meses desde el vencimiento, este documento aporta soporte documental para el deterioro de créditos.' }
    ],
    defaultValues: {
      deudaTotal: 4800,
      facturasOrigen: 'Facturas nº 2025-042 y 2025-055',
      cuotasNumero: 6,
      cuotaMensual: 800,
      interesDemoraPct: 5,
      fechaPrimerPago: ''
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'RECONOCIMIENTO EXPRESO DE DEUDA', text: 'El DEUDOR reconoce formal, libre y expresamente adeudar al ACREEDOR la cantidad líquida, vencida y exigible de {{deuda_total}} €, dimanante de {{facturas_origen}}.' },
      { num: 'SEGUNDA', title: 'PLAN DE PAGOS FRACCIONADO', text: 'Las partes acuerdan fraccionar la amortización de la deuda en {{cuotas_numero}} cuotas mensuales consecutivas de {{cuota_mensual}} € cada una, a satisfacer dentro de los primeros cinco días de cada mes.' },
      { num: 'TERCERA', title: 'CONDICIÓN RESOLUTORIA Y VENCIMIENTO ANTICIPADO', text: 'El impago de una sola de las cuotas pactadas producirá el vencimiento automático e inmediato de la totalidad de la deuda pendiente, devengando un interés de demora del {{interes_demora_pct}}% anual.' },
      { num: 'CUARTA', title: 'INTERRUPCIÓN DE LA PRESCRIPCIÓN', text: 'El presente documento interrumpe expresamente todos los plazos de prescripción legal respecto de la deuda contraída (art. 1973 Código Civil).' }
    ]
  },

  // --- 5. PLANTILLA LIBRE / TOTALMENTE EDITABLE ---
  'plantilla_libre': {
    id: 'plantilla_libre',
    category: 'libre',
    title: 'Plantilla Libre de Contrato Profesional',
    badge: '100% Personalizable',
    summary: 'Estructura canónica completa (Encabezados, Exponen, Cláusulas libres, Ley aplicable y Firmas) lista para redactar cualquier acuerdo.',
    requiresFinancial: false,
    legalAlerts: [],
    defaultValues: {
      tituloContrato: 'CONTRATO DE ACUERDO PROFESIONAL',
      exponenTexto: 'Que ambas partes se reconocen mutua capacidad legal suficiente para obligarse y celebrar el presente contrato, a cuyo efecto:',
      fueroJurisdiccion: 'los Juzgados y Tribunales de la ciudad del Emisor'
    },
    defaultClauses: [
      { num: 'PRIMERA', title: 'OBJETO DEL CONTRATO', text: 'Constituye el objeto del presente contrato regular las condiciones y compromisos asumidos mutuamente entre las partes firmantes.' },
      { num: 'SEGUNDA', title: 'DURACIÓN Y PLAZO', text: 'El presente acuerdo entrará en vigor el día de su firma y mantendrá su vigencia durante el tiempo necesario para la completa satisfacción de los compromisos adquiridos.' },
      { num: 'TERCERA', title: 'CONDICIONES ECONÓMICAS', text: 'Las contraprestaciones económicas o compromisos de pago se liquidarán de conformidad con las facturas o anexos emitidos al efecto.' },
      { num: 'CUARTA', title: 'CONFIDENCIALIDAD', text: 'Las partes mantendrán el más estricto secreto profesional respecto a cualquier información técnica, operativa o comercial que conozcan con ocasión del presente acuerdo.' },
      { num: 'QUINTA', title: 'LEY APLICABLE Y JURISDICCIÓN', text: 'Para la resolución de cualquier discrepancia o controversia que pudiera derivarse de la interpretación o ejecución del contrato, las partes se someten a {{fuero_jurisdiccion}}.' }
    ]
  }
};

// =============================================================================
// MOTOR DE CÁLCULO FINANCIERO Y SIMULADORES
// =============================================================================

function calculateAmortizationSchedule(principal, annualRatePct, months) {
  const p = parseFloat(principal) || 0;
  const r = (parseFloat(annualRatePct) || 0) / 100 / 12;
  const n = parseInt(months, 10) || 1;

  if (p <= 0 || n <= 0) return { cuotaMensual: 0, totalIntereses: 0, totalPagado: 0, rows: [] };

  let cuota = 0;
  if (r > 0) {
    cuota = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  } else {
    cuota = p / n;
  }

  let saldo = p;
  let totalIntereses = 0;
  const rows = [];

  for (let i = 1; i <= n; i++) {
    const interes = saldo * r;
    const capitalAmortizado = cuota - interes;
    saldo = Math.max(0, saldo - capitalAmortizado);
    totalIntereses += interes;

    rows.push({
      mes: i,
      cuota: cuota,
      capital: capitalAmortizado,
      interes: interes,
      saldoPendiente: saldo
    });
  }

  return {
    cuotaMensual: cuota,
    totalIntereses: totalIntereses,
    totalPagado: p + totalIntereses,
    rows: rows
  };
}

function calculateFlexibleRemuneration(params) {
  const salarioBruto = parseFloat(params.salarioBrutoAnual) || 0;
  const seguro = parseFloat(params.seguroMedicoAnual) || 0;
  const guarderia = parseFloat(params.guarderiaAnual) || 0;
  const restaurante = parseFloat(params.restauranteAnual) || 0;
  const transporte = parseFloat(params.transporteAnual) || 0;

  const totalEspecieExenta = seguro + guarderia + restaurante + transporte;
  const maxExentoPermitido = salarioBruto * 0.30;
  const esLegal = totalEspecieExenta <= maxExentoPermitido;

  let tipoMedioIrpf = 0.15;
  if (salarioBruto > 60000) tipoMedioIrpf = 0.37;
  else if (salarioBruto > 35200) tipoMedioIrpf = 0.30;
  else if (salarioBruto > 20200) tipoMedioIrpf = 0.24;
  else if (salarioBruto > 12450) tipoMedioIrpf = 0.19;

  const ahorroIrpfEmpleado = totalEspecieExenta * tipoMedioIrpf;
  const nuevoNetoEstimado = (salarioBruto - totalEspecieExenta) * (1 - tipoMedioIrpf) + totalEspecieExenta;

  return {
    salarioBruto,
    totalEspecieExenta,
    maxExentoPermitido,
    esLegal,
    tipoMedioIrpf: (tipoMedioIrpf * 100).toFixed(1),
    ahorroIrpfEmpleado,
    ahorroMensual: ahorroIrpfEmpleado / 12,
    nuevoNetoEstimado
  };
}

// =============================================================================
// MOTOR DE VARIABLES Y PLACEHOLDERS
// =============================================================================

function getContractPlaceholdersMap(contratoData) {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const hoy = new Date();
  const fechaStr = `${String(hoy.getDate()).padStart(2, '0')} / ${String(hoy.getMonth() + 1).padStart(2, '0')} / ${hoy.getFullYear()}`;

  const importeNum = parseFloat(contratoData.importe || contratoData.customValues?.importe || contratoData.customValues?.importeTotal || contratoData.customValues?.rentaMensual || contratoData.customValues?.deudaTotal || 0);

  return {
    'emisor_nombre': prof.emisorName || prof.emisorTitular || 'EMPRESA EMISORA S.L.',
    'emisor_titular': prof.emisorTitular || prof.emisorName || 'Titular de la Empresa',
    'emisor_cif': prof.emisorNif || 'B-00000000',
    'emisor_dir': prof.emisorDir || 'Calle Principal 1, Ciudad',
    'emisor_tel': prof.emisorTel || '',
    'emisor_email': prof.emisorEmail || '',
    'emisor_iban': prof.iban || '',

    'cliente_nombre': contratoData.contraparteNombre || 'CONTRAPARTE S.L.',
    'cliente_cif': contratoData.contraparteNif || 'B-99999999',
    'cliente_dir': contratoData.contraparteDir || 'Avenida Comercial 2, Ciudad',
    'cliente_contacto': contratoData.contraparteContacto || '',
    'cliente_email': contratoData.contraparteEmail || '',
    'cliente_tel': contratoData.contraparteTel || '',

    'fecha_hoy': fechaStr,
    'fecha_inicio': contratoData.fechaInicio || fechaStr,
    'fecha_fin': contratoData.fechaFin || 'Indefinida',
    'importe': importeNum.toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'importe_letras': numberToSpanishWords(importeNum),
    
    'interes_anual': contratoData.customValues?.interesAnual || '3.50',
    'plazo_meses': contratoData.customValues?.plazoMeses || '36',
    'destino_fondos': contratoData.customValues?.destinoFondos || 'necesidades operativas de tesorería',
    
    'inmueble_direccion': contratoData.customValues?.inmuebleDireccion || 'Calle Inmueble 10, Planta 1',
    'referencia_catastral': contratoData.customValues?.referenciaCatastral || '9876543VK3797N0001TR',
    'renta_mensual': (parseFloat(contratoData.customValues?.rentaMensual || 0)).toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'retencion_importe': ((parseFloat(contratoData.customValues?.rentaMensual || 0)) * 0.19).toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'renta_liquida': ((parseFloat(contratoData.customValues?.rentaMensual || 0)) * 0.81).toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'fianza_importe': (parseFloat(contratoData.customValues?.fianzaImporte || contratoData.customValues?.rentaMensual || 0)).toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'duracion_anos': contratoData.customValues?.duracionAnos || '1',
    'uso_inmueble': contratoData.customValues?.usoInmueble || 'Sede comercial y despacho profesional',

    'seguro_medico': contratoData.customValues?.seguroMedicoAnual || '0',
    'guarderia': contratoData.customValues?.guarderiaAnual || '0',
    'restaurante': contratoData.customValues?.restauranteAnual || '0',
    'transporte': contratoData.customValues?.transporteAnual || '0',

    'penalizacion_incumplimiento': (parseFloat(contratoData.customValues?.penalizacionIncumplimiento || 0)).toLocaleString('es-ES', { minimumFractionDigits: 2 }),

    'importe_total': (parseFloat(contratoData.customValues?.importeTotal || 0)).toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'hitos_pago': contratoData.customValues?.hitosPago || '50% a la firma y 50% a la entrega',
    'plazo_entrega_semanas': contratoData.customValues?.plazoEntregaSemanas || '4',
    'penalizacion_demora_diaria': contratoData.customValues?.penalizacionDemoraDiaria || '50',
    'descripcion_alcance': contratoData.customValues?.descripcionAlcance || 'Servicios profesionales contratados',

    'deuda_total': (parseFloat(contratoData.customValues?.deudaTotal || 0)).toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'facturas_origen': contratoData.customValues?.facturasOrigen || 'Facturas pendientes',
    'cuotas_numero': contratoData.customValues?.cuotasNumero || '6',
    'cuota_mensual': (parseFloat(contratoData.customValues?.cuotaMensual || 0)).toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'interes_demora_pct': contratoData.customValues?.interesDemoraPct || '5',

    'metros_afectos': contratoData.customValues?.metrosAfectos || '25',
    'porcentaje_afeccion': contratoData.customValues?.porcentajeAfeccion || '20',
    'destino_cesion': contratoData.customValues?.destinoCesion || 'despacho y actividad profesional',

    'precio_compraventa': (parseFloat(contratoData.customValues?.precioCompraventa || 0)).toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'prima_opcion': (parseFloat(contratoData.customValues?.primaOpcion || 0)).toLocaleString('es-ES', { minimumFractionDigits: 2 }),
    'plazo_opcion_meses': contratoData.customValues?.plazoOpcionMeses || '24',
    'pct_rentas_deducibles_compra': contratoData.customValues?.pctRentasDeduciblesCompra || '100',

    'fuero_jurisdiccion': contratoData.customValues?.fueroJurisdiccion || 'los Juzgados y Tribunales competentes de la sede del emisor'
  };
}

function replaceContractPlaceholders(text, placeholderMap) {
  if (!text) return '';
  let res = text;
  for (const key in placeholderMap) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    res = res.replace(regex, placeholderMap[key]);
  }
  return res;
}

function numberToSpanishWords(num) {
  const n = Math.floor(Math.abs(num || 0));
  if (n === 0) return 'CERO';
  const units = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
  const tens = ['', 'DIEZ', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
  const teens = ['DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
  
  if (n < 10) return units[n];
  if (n >= 10 && n < 20) return teens[n - 10];
  if (n >= 20 && n < 100) {
    const u = n % 10;
    const t = Math.floor(n / 10);
    return u === 0 ? tens[t] : `${tens[t]} Y ${units[u]}`;
  }
  if (n >= 100 && n < 1000) {
    if (n === 100) return 'CIEN';
    const c = Math.floor(n / 100);
    const rem = n % 100;
    const centenas = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];
    return `${centenas[c]} ${numberToSpanishWords(rem)}`.trim();
  }
  if (n >= 1000 && n < 1000000) {
    const thousands = Math.floor(n / 1000);
    const rem = n % 1000;
    const prefix = thousands === 1 ? 'MIL' : `${numberToSpanishWords(thousands)} MIL`;
    return rem === 0 ? prefix : `${prefix} ${numberToSpanishWords(rem)}`.trim();
  }
  return n.toString();
}

// =============================================================================
// RENDERIZADO Y CONTROL DE VISTAS DE CONTRATOS
// =============================================================================

async function initContractsView() {
  await loadContracts();
  renderContractsDashboard();
  renderContractsList();
}

async function loadContracts() {
  try {
    currentContracts = await getAllContratosFromDB();
  } catch (err) {
    console.error('Error cargando contratos:', err);
    currentContracts = [];
  }
}

function renderContractsDashboard() {
  const totalContratos = currentContracts.length;
  const vigentes = currentContracts.filter(c => c.estado === 'vigente' || !c.estado).length;
  const pendientesFirma = currentContracts.filter(c => c.estado === 'pendiente_firma').length;
  const alertas600 = currentContracts.filter(c => c.modelo600Alert && c.estado !== 'cancelado').length;

  let valorTotalComprometido = 0;
  currentContracts.forEach(c => {
    if (c.estado === 'vigente' || !c.estado) {
      const imp = parseFloat(c.importe || c.customValues?.importe || c.customValues?.importeTotal || c.customValues?.rentaMensual || c.customValues?.deudaTotal || 0);
      valorTotalComprometido += imp;
    }
  });

  const kpiTotal = document.getElementById('contracts-kpi-total');
  const kpiVigentes = document.getElementById('contracts-kpi-vigentes');
  const kpiAlertas = document.getElementById('contracts-kpi-alertas');
  const kpiValor = document.getElementById('contracts-kpi-valor');

  if (kpiTotal) kpiTotal.textContent = totalContratos;
  if (kpiVigentes) kpiVigentes.textContent = vigentes;
  if (kpiAlertas) kpiAlertas.textContent = alertas600 + pendientesFirma;
  if (kpiValor) kpiValor.textContent = valorTotalComprometido.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

function filterContracts() {
  const searchInput = document.getElementById('contracts-search-input');
  currentContractSearch = (searchInput ? searchInput.value : '').trim().toLowerCase();
  renderContractsList();
}

function setContractCategoryFilter(category) {
  currentContractCategory = category;
  document.querySelectorAll('.contract-cat-chip').forEach(el => {
    if (el.dataset.cat === category) el.classList.add('active');
    else el.classList.remove('active');
  });
  renderContractsList();
}

function setContractStatusFilter(status) {
  currentContractFilter = status;
  document.querySelectorAll('.contract-status-pill').forEach(el => {
    if (el.dataset.status === status) el.classList.add('active');
    else el.classList.remove('active');
  });
  renderContractsList();
}

function setContractViewMode(mode) {
  currentContractViewMode = mode;
  localStorage.setItem('autogest_contract_view_mode', mode);
  document.querySelectorAll('.contract-view-toggle').forEach(el => {
    if (el.dataset.mode === mode) el.classList.add('active');
    else el.classList.remove('active');
  });
  renderContractsList();
}

function renderContractsList() {
  if (typeof updateToolbarFilterBadges === 'function') {
    updateToolbarFilterBadges('contracts');
  }
  const container = document.getElementById('contracts-list-container');
  if (!container) return;

  let list = [...currentContracts];

  if (currentContractCategory !== 'all') {
    list = list.filter(c => c.categoria === currentContractCategory || (CONTRACT_TEMPLATES[c.templateId]?.category === currentContractCategory));
  }

  if (currentContractFilter !== 'all') {
    list = list.filter(c => (c.estado || 'vigente') === currentContractFilter);
  }

  if (currentContractSearch) {
    list = list.filter(c => {
      const q = currentContractSearch;
      return (c.titulo || '').toLowerCase().includes(q) ||
             (c.ref || '').toLowerCase().includes(q) ||
             (c.contraparteNombre || '').toLowerCase().includes(q) ||
             (c.contraparteNif || '').toLowerCase().includes(q);
    });
  }

  const disclaimerBanner = `
    <div style="margin-bottom: 14px; padding: 10px 14px; border-radius: 10px; background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.25); color: var(--text-secondary); font-size: 11.5px; line-height: 1.45;">
      <strong style="color: #f59e0b;">⚖️ Aviso sobre Modelos Contractuales:</strong> Las plantillas de este módulo son borradores orientativos de carácter general. No constituyen asesoramiento jurídico individualizado ni sustituyen la revisión por un abogado colegiado. Su eficacia probatoria frente a terceros o ante la Administración Tributaria (art. 1227 CC) requiere su elevación a público o presentación ante registro/organismo oficial (ej. Modelo 600 / depósito de fianza).
    </div>
  `;

  if (list.length === 0) {
    container.innerHTML = disclaimerBanner + `
      <div class="empty-state-box" style="text-align:center; padding: 48px 20px; color: var(--text-dim);">
        <div style="margin-bottom: 12px;"><svg class="ag-icon ag-icon-xl ag-icon-dim" style="width:48px; height:48px;"><use href="#ag-icon-contract"/></svg></div>
        <h3 style="margin-bottom: 8px; color: var(--text-main);">No hay contratos en esta sección</h3>
        <p style="font-size: 13px; max-width: 400px; margin: 0 auto 20px;">
          Genera un nuevo borrador de contrato mercantil, operación vinculada o arrendamiento para documentar tus operaciones.
        </p>
        <button class="btn-primary" onclick="openContractWizard()" style="padding: 10px 20px; font-weight: 600; display:inline-flex; align-items:center; gap:6px;">
          <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-plus"/></svg> Nuevo Contrato
        </button>
      </div>
    `;
    return;
  }

  list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  let html = disclaimerBanner;
  if (currentContractViewMode === 'large') {
    html += `<div class="contracts-grid-large" style="display:flex; flex-direction:column; gap:14px;">` +
      list.map(c => renderContractCardLarge(c)).join('') +
      `</div>`;
  } else if (currentContractViewMode === 'medium') {
    html += `<div class="contracts-grid-medium" style="display:grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap:14px;">` +
      list.map(c => renderContractCardMedium(c)).join('') +
      `</div>`;
  } else {
    html += `<div class="contracts-grid-small" style="display:flex; flex-direction:column; gap:8px;">` +
      list.map(c => renderContractCardSmall(c)).join('') +
      `</div>`;
  }

  container.innerHTML = html;
}

function getStatusBadge(estado) {
  const st = estado || 'vigente';
  switch (st) {
    case 'vigente':
      return `<span class="badge-status badge-vigente" style="background:rgba(0,230,118,0.15); color:#00E676; border:1px solid rgba(0,230,118,0.3); padding:3px 8px; border-radius:12px; font-size:11px; font-weight:600;">Vigente</span>`;
    case 'pendiente_firma':
      return `<span class="badge-status badge-pendiente" style="background:rgba(255,193,7,0.15); color:#FFC107; border:1px solid rgba(255,193,7,0.3); padding:3px 8px; border-radius:12px; font-size:11px; font-weight:600;">Pend. Firma</span>`;
    case 'borrador':
      return `<span class="badge-status badge-borrador" style="background:rgba(158,158,158,0.15); color:#B0BEC5; border:1px solid rgba(158,158,158,0.3); padding:3px 8px; border-radius:12px; font-size:11px; font-weight:600;">Borrador</span>`;
    case 'vencido':
      return `<span class="badge-status badge-vencido" style="background:rgba(255,87,34,0.15); color:#FF7043; border:1px solid rgba(255,87,34,0.3); padding:3px 8px; border-radius:12px; font-size:11px; font-weight:600;">Vencido</span>`;
    case 'cancelado':
      return `<span class="badge-status badge-cancelado" style="background:rgba(244,67,54,0.15); color:#EF5350; border:1px solid rgba(244,67,54,0.3); padding:3px 8px; border-radius:12px; font-size:11px; font-weight:600;">Cancelado</span>`;
    default:
      return `<span class="badge-status">${st}</span>`;
  }
}

function renderContractCardLarge(c) {
  const cat = CONTRACT_CATEGORIES[c.categoria] || CONTRACT_CATEGORIES['mercantil'];
  const template = CONTRACT_TEMPLATES[c.templateId];
  const badgeTemplate = template?.badge ? `<span style="background:rgba(212,175,55,0.15); color:var(--primary); padding:2px 6px; border-radius:4px; font-size:10px; font-weight:600;">${template.badge}</span>` : '';
  const importe = parseFloat(c.importe || c.customValues?.importe || c.customValues?.importeTotal || c.customValues?.rentaMensual || c.customValues?.deudaTotal || 0);

  let legalAlertHtml = '';
  if (c.modelo600Alert) {
    legalAlertHtml = `
      <div style="background:rgba(255,152,0,0.1); border-left:3px solid #FF9800; padding:6px 10px; border-radius:4px; margin-top:8px; font-size:11px; color:#FFA726; display:flex; align-items:center; gap:6px;">
        <svg class="ag-icon ag-icon-xs ag-icon-warning"><use href="#ag-icon-alert"/></svg> <span><strong>Alerta Fiscal:</strong> Recuerda presentar el Modelo 600 autonómico (exento) para otorgar fecha fehaciente (art. 1227 CC).</span>
      </div>
    `;
  }

  const hasAttachment = c.attachedDocument ? '<svg class="ag-icon ag-icon-xs ag-icon-success"><use href="#ag-icon-check"/></svg> Documento Firmado Adjunto' : 'Sin adjunto firmado';

  return `
    <div class="billing-card ag-card contract-card" style="transition:all 0.2s ease;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px; flex-wrap:wrap; gap:6px;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:20px; display:inline-flex; align-items:center;">${cat.icon}</span>
          <div>
            <div style="font-weight:700; font-size:15px; color:var(--text-main); display:flex; align-items:center; gap:6px;">
              ${escapeHtml(c.titulo || 'Contrato sin título')}
              ${badgeTemplate}
            </div>
            <div style="font-size:11px; color:var(--text-dim); margin-top:2px;">
              Ref: <strong style="color:var(--text-main);">${escapeHtml(c.ref || 'CT-' + c.id)}</strong> • Categoría: <strong>${escapeHtml(cat.label)}</strong>
            </div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          ${getStatusBadge(c.estado)}
          <div style="font-size:16px; font-weight:700; color:var(--primary);">
            ${importe > 0 ? importe.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €' : 'Sin cuantía fija'}
          </div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:10px; background:var(--bg-input); padding:10px 12px; border-radius:8px; margin:10px 0; font-size:12px;">
        <div>
          <span style="color:var(--text-dim); display:block; font-size:11px;">Contraparte:</span>
          <strong>${escapeHtml(c.contraparteNombre || 'No especificada')}</strong> (${escapeHtml(c.contraparteNif || 'NIF sin indicar')})
        </div>
        <div>
          <span style="color:var(--text-dim); display:block; font-size:11px;">Fecha Inicio / Firma:</span>
          <strong>${escapeHtml(c.fechaInicio || 'Fecha no fijada')}</strong>
        </div>
        <div>
          <span style="color:var(--text-dim); display:block; font-size:11px;">Soporte Contable & Archivo:</span>
          <span style="color:${c.attachedDocument ? 'var(--success)' : 'var(--text-dim)'};">${hasAttachment}</span>
        </div>
      </div>

      ${legalAlertHtml}

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; border-top:1px solid rgba(255,255,255,0.05); padding-top:10px; flex-wrap:wrap; gap:8px;">
        <div style="font-size:11px; color:var(--text-dim);">
          ${c.vinculadoGastoId ? `Gasto vinculado ID #${Number(c.vinculadoGastoId)}` : (c.vinculadoRecurrenteId ? `Recurrente vinculado ID #${Number(c.vinculadoRecurrenteId)}` : 'No vinculado a apunte contable')}
        </div>
        <div style="display:flex; gap:6px;">
          <button class="btn-secondary" onclick="viewContractDetail(${Number(c.id)})" style="padding:6px 12px; font-size:12px; display:inline-flex; align-items:center; gap:4px;">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-eye"/></svg> Ver / Editar
          </button>
          <button class="btn-secondary" onclick="exportContractToPDF(${Number(c.id)})" style="padding:6px 12px; font-size:12px; display:inline-flex; align-items:center; gap:4px;" title="Descargar PDF">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-download"/></svg> PDF
          </button>
          <button class="btn-secondary" onclick="promptDeleteContract(${Number(c.id)})" style="padding:6px 10px; font-size:12px; color:var(--danger); display:inline-flex; align-items:center;" title="Eliminar">
            <svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-trash"/></svg>
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderContractCardMedium(c) {
  const cat = CONTRACT_CATEGORIES[c.categoria] || CONTRACT_CATEGORIES['mercantil'];
  const importe = parseFloat(c.importe || c.customValues?.importe || c.customValues?.importeTotal || c.customValues?.rentaMensual || c.customValues?.deudaTotal || 0);

  return `
    <div class="billing-card ag-card ag-card--compact contract-card" style="display:flex; flex-direction:column; justify-content:space-between;">
      <div>
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
          <span style="font-size:18px;">${cat.icon}</span>
          ${getStatusBadge(c.estado)}
        </div>
        <div style="font-weight:700; font-size:14px; color:var(--text-main); margin-bottom:4px;">
          ${escapeHtml(c.titulo || 'Contrato')}
        </div>
        <div style="font-size:11px; color:var(--text-dim); margin-bottom:10px;">
          ${escapeHtml(c.contraparteNombre || 'Sin cliente')} • <strong>${escapeHtml(c.ref || 'CT-' + c.id)}</strong>
        </div>
        <div style="font-size:15px; font-weight:700; color:var(--primary); margin-bottom:8px;">
          ${importe > 0 ? importe.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €' : '—'}
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-color); padding-top:8px; margin-top:8px;">
        <span style="font-size:11px; color:var(--text-dim);">${escapeHtml(c.fechaInicio || '')}</span>
        <div style="display:flex; gap:4px;">
          <button class="btn-secondary" onclick="viewContractDetail(${Number(c.id)})" style="padding:4px 8px; font-size:11px;">Ver</button>
          <button class="btn-secondary" onclick="exportContractToPDF(${Number(c.id)})" style="padding:4px 8px; font-size:11px;">PDF</button>
        </div>
      </div>
    </div>
  `;
}

function renderContractCardSmall(c) {
  const cat = CONTRACT_CATEGORIES[c.categoria] || CONTRACT_CATEGORIES['mercantil'];
  const importe = parseFloat(c.importe || c.customValues?.importe || c.customValues?.importeTotal || c.customValues?.rentaMensual || c.customValues?.deudaTotal || 0);

  return `
    <div class="billing-card ag-card ag-card--compact" style="display:flex; justify-content:space-between; align-items:center; font-size:12px;">
      <div style="display:flex; align-items:center; gap:8px; flex:1; min-width:0;">
        <span>${cat.icon}</span>
        <strong style="color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(c.titulo || '')}</strong>
        <span style="color:var(--text-dim); font-size:11px;">(${escapeHtml(c.contraparteNombre || 'Contraparte')})</span>
      </div>
      <div style="display:flex; align-items:center; gap:12px;">
        <span style="font-weight:700; color:var(--primary);">${importe > 0 ? importe.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + ' €' : ''}</span>
        ${getStatusBadge(c.estado)}
        <button class="btn-secondary" onclick="viewContractDetail(${Number(c.id)})" style="padding:3px 8px; font-size:11px;">Abrir</button>
      </div>
    </div>
  `;
}

// =============================================================================
// ASISTENTE WIZARD / EDITOR DE CONTRATOS
// =============================================================================

let activeContractDraft = null;

function openContractWizard(prefillClienteId = null) {
  editingContractId = null;
  activeContractDraft = {
    ref: 'CT-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 900) + 100),
    templateId: 'prestacion_servicios_obra',
    categoria: 'mercantil',
    titulo: 'Contrato de Prestación de Servicios / Obra y Servicio',
    contraparteTipo: 'cliente',
    contraparteId: prefillClienteId || null,
    contraparteNombre: '',
    contraparteNif: '',
    contraparteDir: '',
    contraparteEmail: '',
    contraparteTel: '',
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaFin: '',
    estado: 'vigente',
    importe: 3500,
    customValues: { ...CONTRACT_TEMPLATES['prestacion_servicios_obra'].defaultValues },
    clauses: JSON.parse(JSON.stringify(CONTRACT_TEMPLATES['prestacion_servicios_obra'].defaultClauses)),
    autoGenerarGasto: false,
    autoGenerarRecurrente: false,
    attachedDocument: null,
    modelo600Alert: false,
    modelo115Alert: false,
    modelo123Alert: false
  };

  if (prefillClienteId) {
    if (typeof getClienteByIdFromDB === 'function') {
      getClienteByIdFromDB(prefillClienteId).then(cli => {
        if (cli) {
          activeContractDraft.contraparteNombre = cli.nombre || '';
          activeContractDraft.contraparteNif = cli.nif || '';
          activeContractDraft.contraparteDir = cli.direccion || '';
          activeContractDraft.contraparteEmail = cli.email || '';
          activeContractDraft.contraparteTel = cli.telefono || '';
        }
        renderContractWizardModal();
      });
      return;
    }
  }

  renderContractWizardModal();
}

async function viewContractDetail(id) {
  editingContractId = id;
  const contract = await getContratoByIdFromDB(id);
  if (!contract) {
    alert(typeof t === 'function' && t('Contrato no encontrado.') ? t('Contrato no encontrado.') : 'Contrato no encontrado.');
    return;
  }
  activeContractDraft = JSON.parse(JSON.stringify(contract));
  renderContractWizardModal(true);
}

function renderContractWizardModal(isEditing = false) {
  const modal = document.getElementById('modal-contrato-editor');
  if (!modal) return;

  currentContractTab = 'template';
  modal.classList.add('active');
  modal.style.display = 'flex';
  renderContractWizardTabs();
}

function closeContractWizardModal() {
  const modal = document.getElementById('modal-contrato-editor');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
  editingContractId = null;
  activeContractDraft = null;
}

function setContractWizardTab(tab) {
  currentContractTab = tab;
  renderContractWizardTabs();
}

function renderContractWizardTabs() {
  document.querySelectorAll('.contract-wizard-tab-btn').forEach(btn => {
    if (btn.dataset.tab === currentContractTab) btn.classList.add('active');
    else btn.classList.remove('active');
  });

  const bodyContainer = document.getElementById('contract-wizard-body');
  if (!bodyContainer) return;

  switch (currentContractTab) {
    case 'template':
      bodyContainer.innerHTML = renderWizardTabTemplate();
      break;
    case 'parties':
      bodyContainer.innerHTML = renderWizardTabParties();
      attachPartiesAutocomplete();
      break;
    case 'financial':
      bodyContainer.innerHTML = renderWizardTabFinancial();
      break;
    case 'clauses':
      bodyContainer.innerHTML = renderWizardTabClauses();
      break;
    case 'preview':
      bodyContainer.innerHTML = renderWizardTabPreview();
      break;
  }
}

// 1. Pestaña de Selección de Plantilla
function renderWizardTabTemplate() {
  let categoriesHtml = '';
  for (const catKey in CONTRACT_CATEGORIES) {
    const cat = CONTRACT_CATEGORIES[catKey];
    const templatesInCat = Object.values(CONTRACT_TEMPLATES).filter(t => t.category === catKey);

    const templatesCards = templatesInCat.map(t => {
      const isSelected = activeContractDraft.templateId === t.id;
      const helpKey = `contrato-${t.id.replace(/_/g, '-')}`;
      return `
        <div class="template-select-card ${isSelected ? 'selected' : ''}" 
             onclick="selectContractTemplate('${t.id}')"
             style="border: 2px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}; background:${isSelected ? 'rgba(212,175,55,0.08)' : 'var(--bg-card)'}; padding:14px; border-radius:10px; cursor:pointer; transition:all 0.2s ease;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px;">
            <div style="font-weight:700; color:var(--text-main); font-size:14px; display:flex; align-items:center; gap:6px;">
              <span>${t.title}</span>
              <a class="help-trigger" onclick="event.stopPropagation(); showHelp('${helpKey}')" style="font-size:11px; padding:1px 5px;" title="Ver ayuda rápida y base legal">?</a>
            </div>
            ${t.badge ? `<span style="background:rgba(212,175,55,0.15); color:var(--primary); padding:2px 6px; border-radius:4px; font-size:10px; font-weight:700;">${t.badge}</span>` : ''}
          </div>
          <div style="font-size:12px; color:var(--text-dim); line-height:1.4;">${t.summary}</div>
        </div>
      `;
    }).join('');

    categoriesHtml += `
      <div style="margin-bottom:20px;">
        <div style="font-size:14px; font-weight:700; color:var(--primary); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
          <span>${cat.icon}</span> <span>${cat.label}</span>
          <span style="font-size:11px; color:var(--text-dim); font-weight:normal;">— ${cat.desc}</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:10px;">
          ${templatesCards}
        </div>
      </div>
    `;
  }

  return `
    <div style="padding:10px 0;">
      <p style="font-size:13px; color:var(--text-dim); margin-bottom:16px;">
        Selecciona el modelo que mejor se adapta a la operación jurídica que deseas formalizar y blindar contablemente:
      </p>
      ${categoriesHtml}
      <div style="display:flex; justify-content:flex-end; margin-top:20px;">
        <button class="btn-primary" onclick="setContractWizardTab('parties')" style="padding:10px 24px;">Siguiente: Datos de las Partes</button>
      </div>
    </div>
  `;
}

function selectContractTemplate(templateId) {
  const t = CONTRACT_TEMPLATES[templateId];
  if (!t) return;
  activeContractDraft.templateId = t.id;
  activeContractDraft.categoria = t.category;
  activeContractDraft.titulo = t.title;
  activeContractDraft.customValues = JSON.parse(JSON.stringify(t.defaultValues || {}));
  activeContractDraft.clauses = JSON.parse(JSON.stringify(t.defaultClauses || []));
  activeContractDraft.modelo600Alert = t.legalAlerts.some(a => a.code === 'MOD_600');
  activeContractDraft.modelo115Alert = t.legalAlerts.some(a => a.code === 'MOD_115');
  activeContractDraft.modelo123Alert = t.legalAlerts.some(a => a.code === 'MOD_123');

  renderContractWizardTabs();
}

// 2. Pestaña de Datos de las Partes
function renderWizardTabParties() {
  const prof = typeof getProfile === 'function' ? getProfile() : {};

  return `
    <div style="padding:10px 0; display:flex; flex-direction:column; gap:18px;">
      <!-- Emisor -->
      <div class="billing-card ag-card ag-card--compact">
        <div style="font-weight:700; font-size:13px; color:var(--primary); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
          <svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-building"/></svg> <span>PARTE EMISORA (Nuestra Empresa)</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:10px; font-size:12px;">
          <div><span style="color:var(--text-dim);">Razón Social:</span> <strong>${prof.emisorName || prof.emisorTitular || 'No configurado'}</strong></div>
          <div><span style="color:var(--text-dim);">NIF / CIF:</span> <strong>${prof.emisorNif || 'No configurado'}</strong></div>
          <div><span style="color:var(--text-dim);">Domicilio:</span> <strong>${prof.emisorDir || 'No configurado'}</strong></div>
          <div><span style="color:var(--text-dim);">IBAN:</span> <strong>${prof.iban || 'No configurado'}</strong></div>
        </div>
      </div>

      <!-- Contraparte -->
      <div class="billing-card ag-card ag-card--compact">
        <div style="font-weight:700; font-size:13px; color:var(--text-main); margin-bottom:12px; display:flex; justify-content:space-between; align-items:center;">
          <div style="display:flex; align-items:center; gap:6px;">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-users"/></svg> <span>CONTRAPARTE (Segunda Parte Interviniente)</span>
          </div>
          <div style="display:flex; gap:8px;">
            <select id="wizard-party-type" onchange="changePartyType(this.value)" style="padding:4px 8px; font-size:11px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;">
              <option value="cliente" ${activeContractDraft.contraparteTipo === 'cliente' ? 'selected' : ''}>Cliente CRM</option>
              <option value="proveedor" ${activeContractDraft.contraparteTipo === 'proveedor' ? 'selected' : ''}>Proveedor CRM</option>
              <option value="socio" ${activeContractDraft.contraparteTipo === 'socio' ? 'selected' : ''}>Socio / Administrador</option>
              <option value="empleado" ${activeContractDraft.contraparteTipo === 'empleado' ? 'selected' : ''}>Empleado / Profesional</option>
            </select>
          </div>
        </div>

        <div style="margin-bottom:12px; position:relative;">
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Cargar desde Agenda / CRM:</label>
          <input type="text" id="wizard-crm-autocomplete" placeholder="Escribe el nombre o NIF para autocompletar..." 
                 style="width:100%; padding:8px 12px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:8px;" />
          <div id="wizard-crm-dropdown" style="display:none; position:absolute; top:100%; left:0; right:0; background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; z-index:100; max-height:160px; overflow-y:auto; box-shadow:0 6px 20px rgba(0,0,0,0.5);"></div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px;">
          <div>
            <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Nombre / Razón Social *</label>
            <input type="text" id="wizard-party-nombre" value="${activeContractDraft.contraparteNombre || ''}" oninput="activeContractDraft.contraparteNombre = this.value"
                   style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" required />
          </div>
          <div>
            <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">NIF / DNI / CIF *</label>
            <input type="text" id="wizard-party-nif" value="${activeContractDraft.contraparteNif || ''}" oninput="activeContractDraft.contraparteNif = this.value"
                   style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" required />
          </div>
          <div>
            <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Domicilio Completo</label>
            <input type="text" id="wizard-party-dir" value="${activeContractDraft.contraparteDir || ''}" oninput="activeContractDraft.contraparteDir = this.value"
                   style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
          </div>
          <div>
            <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Email de Contacto</label>
            <input type="email" id="wizard-party-email" value="${activeContractDraft.contraparteEmail || ''}" oninput="activeContractDraft.contraparteEmail = this.value"
                   style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
          </div>
        </div>
      </div>

      <!-- Fechas y Referencia -->
      <div class="billing-card ag-card ag-card--compact" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:12px;">
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Código de Referencia</label>
          <input type="text" value="${activeContractDraft.ref || ''}" oninput="activeContractDraft.ref = this.value"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Fecha de Firma / Inicio</label>
          <input type="date" value="${activeContractDraft.fechaInicio || ''}" oninput="activeContractDraft.fechaInicio = this.value"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Estado del Contrato</label>
          <select onchange="activeContractDraft.estado = this.value" style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;">
            <option value="vigente" ${activeContractDraft.estado === 'vigente' ? 'selected' : ''}>Vigente / Activo</option>
            <option value="pendiente_firma" ${activeContractDraft.estado === 'pendiente_firma' ? 'selected' : ''}>Pendiente de Firma</option>
            <option value="borrador" ${activeContractDraft.estado === 'borrador' ? 'selected' : ''}>Borrador</option>
            <option value="vencido" ${activeContractDraft.estado === 'vencido' ? 'selected' : ''}>Vencido</option>
            <option value="cancelado" ${activeContractDraft.estado === 'cancelado' ? 'selected' : ''}>Cancelado</option>
          </select>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; margin-top:10px;">
        <button class="btn-secondary" onclick="setContractWizardTab('template')" style="padding:10px 20px;">Plantilla</button>
        <button class="btn-primary" onclick="setContractWizardTab('financial')" style="padding:10px 24px;">Siguiente: Condiciones Económicas</button>
      </div>
    </div>
  `;
}

function changePartyType(type) {
  activeContractDraft.contraparteTipo = type;
}

async function attachPartiesAutocomplete() {
  const input = document.getElementById('wizard-crm-autocomplete');
  const dropdown = document.getElementById('wizard-crm-dropdown');
  if (!input || !dropdown) return;

  const clientes = (typeof getAllClientesFromDB === 'function') ? await getAllClientesFromDB() : [];
  const proveedores = (typeof getAllProveedoresFromDB === 'function') ? await getAllProveedoresFromDB() : [];
  const allEntities = [
    ...clientes.map(c => ({ ...c, _tipo: 'cliente' })),
    ...proveedores.map(p => ({ ...p, _tipo: 'proveedor' }))
  ];

  input.addEventListener('input', (e) => {
    const q = (e.target.value || '').trim().toLowerCase();
    if (!q) {
      dropdown.style.display = 'none';
      return;
    }
    const filtered = allEntities.filter(it => (it.nombre || '').toLowerCase().includes(q) || (it.nif || '').toLowerCase().includes(q));
    if (filtered.length === 0) {
      dropdown.style.display = 'none';
      return;
    }

    dropdown.innerHTML = filtered.map(it => `
      <div style="padding:8px 12px; cursor:pointer; border-bottom:1px solid rgba(255,255,255,0.05); font-size:12px;"
           onclick="selectAutocompleteParty('${encodeURIComponent(JSON.stringify(it))}')">
        <strong>${escapeHtml(it.nombre)}</strong> (${escapeHtml(it.nif || 'Sin NIF')}) — <span style="color:var(--primary); font-size:10px;">${escapeHtml(it._tipo.toUpperCase())}</span>
      </div>
    `).join('');
    dropdown.style.display = 'block';
  });
}

function selectAutocompleteParty(encodedJson) {
  try {
    const party = JSON.parse(decodeURIComponent(encodedJson));
    activeContractDraft.contraparteNombre = party.nombre || '';
    activeContractDraft.contraparteNif = party.nif || '';
    activeContractDraft.contraparteDir = party.direccion || '';
    activeContractDraft.contraparteEmail = party.email || '';
    activeContractDraft.contraparteTel = party.telefono || '';
    activeContractDraft.contraparteTipo = party._tipo || 'cliente';
    activeContractDraft.contraparteId = party.id || null;

    renderContractWizardTabs();
  } catch (err) {
    console.error('Error parseando party autocomplete:', err);
  }
}

// 3. Pestaña de Parámetros Económicos y Simuladores
function renderWizardTabFinancial() {
  let specificFieldsHtml = '';

  if (activeContractDraft.templateId === 'prestamo_socio_sociedad') {
    const principal = activeContractDraft.customValues.importe || 10000;
    const rate = activeContractDraft.customValues.interesAnual || 3.5;
    const months = activeContractDraft.customValues.plazoMeses || 36;
    const schedule = calculateAmortizationSchedule(principal, rate, months);

    specificFieldsHtml = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px; margin-bottom:16px;">
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Capital del Préstamo (€) *</label>
          <input type="number" step="100" value="${principal}" oninput="activeContractDraft.customValues.importe = parseFloat(this.value)||0; activeContractDraft.importe = activeContractDraft.customValues.importe; updateAmortizationTable();"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Tipo de Interés Anual Fijo (%) *</label>
          <input type="number" step="0.1" value="${rate}" oninput="activeContractDraft.customValues.interesAnual = parseFloat(this.value)||0; updateAmortizationTable();"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Plazo de Devolución (Meses) *</label>
          <input type="number" step="1" value="${months}" oninput="activeContractDraft.customValues.plazoMeses = parseInt(this.value,10)||1; updateAmortizationTable();"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Destino de los Fondos</label>
          <input type="text" value="${activeContractDraft.customValues.destinoFondos || ''}" oninput="activeContractDraft.customValues.destinoFondos = this.value"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
      </div>

      <div id="amortization-summary-box" class="billing-card ag-card ag-card--compact" style="margin-bottom:16px;">
        <div style="font-weight:700; font-size:13px; color:var(--primary); margin-bottom:10px; display:flex; align-items:center; gap:6px;">
          <svg class="ag-icon ag-icon-sm"><use href="#ag-icon-trending-up"/></svg>
          <span>CUADRO DE AMORTIZACIÓN Y CUOTA MENSUAL (MÉTODO FRANCÉS)</span>
          <a class="help-trigger" onclick="showHelp('simulador-prestamo-frances'); event.stopPropagation();" style="font-size:11px; padding:1px 5px;" title="Ver explicación del sistema francés">?</a>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:12px; margin-bottom:12px;">
          <div>Cuota Mensual Constante: <strong style="color:var(--success); font-size:14px;">${schedule.cuotaMensual.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</strong></div>
          <div>Total Intereses Deducibles: <strong style="color:var(--primary); font-size:14px;">${schedule.totalIntereses.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</strong></div>
          <div>Total a Devolver: <strong>${schedule.totalPagado.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</strong></div>
        </div>

        <div style="max-height:160px; overflow-y:auto; border:1px solid var(--border-color); border-radius:6px;">
          <table style="width:100%; font-size:11px; border-collapse:collapse; text-align:right;">
            <thead>
              <tr style="background:var(--bg-input); color:var(--text-dim); text-align:right;">
                <th style="padding:6px 8px; text-align:left;">Mes</th>
                <th style="padding:6px 8px;">Cuota</th>
                <th style="padding:6px 8px;">Capital</th>
                <th style="padding:6px 8px;">Intereses</th>
                <th style="padding:6px 8px;">Saldo Pendiente</th>
              </tr>
            </thead>
            <tbody>
              ${schedule.rows.slice(0, 12).map(r => `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.03);">
                  <td style="padding:5px 8px; text-align:left;">#${r.mes}</td>
                  <td style="padding:5px 8px;">${r.cuota.toFixed(2)} €</td>
                  <td style="padding:5px 8px;">${r.capital.toFixed(2)} €</td>
                  <td style="padding:5px 8px; color:var(--primary);">${r.interes.toFixed(2)} €</td>
                  <td style="padding:5px 8px;">${r.saldoPendiente.toFixed(2)} €</td>
                </tr>
              `).join('')}
              ${schedule.rows.length > 12 ? `<tr><td colspan="5" style="text-align:center; padding:6px; color:var(--text-dim); font-size:10px;">... y ${schedule.rows.length - 12} meses más (ver anexo completo en PDF)</td></tr>` : ''}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (activeContractDraft.templateId === 'retribucion_flexible') {
    const flex = calculateFlexibleRemuneration(activeContractDraft.customValues);

    specificFieldsHtml = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px; margin-bottom:16px;">
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Salario Bruto Anual (€)</label>
          <input type="number" step="500" value="${activeContractDraft.customValues.salarioBrutoAnual || 30000}" oninput="activeContractDraft.customValues.salarioBrutoAnual = parseFloat(this.value)||0; renderContractWizardTabs();"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Seguro Médico Anual (€)</label>
          <input type="number" step="50" value="${activeContractDraft.customValues.seguroMedicoAnual || 600}" oninput="activeContractDraft.customValues.seguroMedicoAnual = parseFloat(this.value)||0; renderContractWizardTabs();"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Guardería Anual (€)</label>
          <input type="number" step="100" value="${activeContractDraft.customValues.guarderiaAnual || 1200}" oninput="activeContractDraft.customValues.guarderiaAnual = parseFloat(this.value)||0; renderContractWizardTabs();"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Tarjeta Restaurante Anual (€)</label>
          <input type="number" step="50" value="${activeContractDraft.customValues.restauranteAnual || 1100}" oninput="activeContractDraft.customValues.restauranteAnual = parseFloat(this.value)||0; renderContractWizardTabs();"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
      </div>

      <div class="billing-card ag-card ag-card--compact" style="margin-bottom:16px;">
        <div style="font-weight:700; font-size:13px; color:var(--success); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
          <svg class="ag-icon ag-icon-sm"><use href="#ag-icon-sparkles"/></svg>
          <span>SIMULADOR DE AHORRO FISCAL IRPF (ART. 42.3 LIRPF)</span>
          <a class="help-trigger" onclick="showHelp('simulador-retribucion-flexible'); event.stopPropagation();" style="font-size:11px; padding:1px 5px;" title="Ver optimización de retribución flexible">?</a>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:12px;">
          <div>Total Especie Exenta: <strong>${flex.totalEspecieExenta.toFixed(2)} €/año</strong></div>
          <div>Límite Máximo 30%: <strong style="color:${flex.esLegal ? 'var(--success)' : 'var(--danger)'};">${flex.maxExentoPermitido.toFixed(2)} €</strong> (${flex.esLegal ? 'Cumple límite' : 'Supera el 30%'})</div>
          <div>Ahorro IRPF para el Empleado: <strong style="color:var(--success); font-size:14px;">+${flex.ahorroIrpfEmpleado.toFixed(2)} €/año</strong> (${flex.ahorroMensual.toFixed(2)} €/mes neto extra)</div>
        </div>
      </div>
    `;
  } else if (activeContractDraft.templateId === 'alquiler_vivienda' || activeContractDraft.templateId === 'arrendamiento_socio_sl' || activeContractDraft.templateId === 'alquiler_despacho_opcion_compra') {
    specificFieldsHtml = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px; margin-bottom:16px;">
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Dirección del Inmueble *</label>
          <input type="text" value="${activeContractDraft.customValues.inmuebleDireccion || ''}" oninput="activeContractDraft.customValues.inmuebleDireccion = this.value"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Referencia Catastral</label>
          <input type="text" value="${activeContractDraft.customValues.referenciaCatastral || ''}" oninput="activeContractDraft.customValues.referenciaCatastral = this.value"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Renta Mensual (€) *</label>
          <input type="number" step="50" value="${activeContractDraft.customValues.rentaMensual || 600}" oninput="activeContractDraft.customValues.rentaMensual = parseFloat(this.value)||0; activeContractDraft.importe = activeContractDraft.customValues.rentaMensual;"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Fianza Legal (€)</label>
          <input type="number" step="50" value="${activeContractDraft.customValues.fianzaImporte || activeContractDraft.customValues.rentaMensual || 600}" oninput="activeContractDraft.customValues.fianzaImporte = parseFloat(this.value)||0;"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
      </div>
    `;
  } else {
    specificFieldsHtml = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:12px; margin-bottom:16px;">
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Importe Total / Presupuesto (€)</label>
          <input type="number" step="50" value="${activeContractDraft.importe || 0}" oninput="activeContractDraft.importe = parseFloat(this.value)||0; if(activeContractDraft.customValues) activeContractDraft.customValues.importeTotal = activeContractDraft.importe;"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-dim); display:block; margin-bottom:4px;">Hitos / Condiciones de Pago</label>
          <input type="text" value="${activeContractDraft.customValues?.hitosPago || ''}" oninput="if(activeContractDraft.customValues) activeContractDraft.customValues.hitosPago = this.value"
                 style="width:100%; padding:8px 10px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px;" />
        </div>
      </div>
    `;
  }

  const accountingAutoHtml = `
    <div class="billing-card ag-card ag-card--compact" style="margin-top:16px;">
      <div style="font-weight:700; font-size:13px; color:var(--primary); margin-bottom:10px; display:flex; align-items:center; gap:6px;">
        <svg class="ag-icon ag-icon-sm"><use href="#ag-icon-sparkles"/></svg>
        <span>AUTOMATIZACIÓN CONTABLE (AUTOGEST ERP)</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px; font-size:12px;">
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
          <input type="checkbox" ${activeContractDraft.autoGenerarRecurrente ? 'checked' : ''} onchange="activeContractDraft.autoGenerarRecurrente = this.checked;" />
          <span>Generar automáticamente regla de <strong>Gasto Recurrente Periódico</strong> (para alquileres, préstamos o cuotas).</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
          <input type="checkbox" ${activeContractDraft.modelo600Alert ? 'checked' : ''} onchange="activeContractDraft.modelo600Alert = this.checked;" />
          <span>Activar <strong>Alerta de Liquidación Modelo 600</strong> (plazo de 30 días en Agencia Tributaria Autonómica).</span>
        </label>
      </div>
    </div>
  `;

  return `
    <div style="padding:10px 0;">
      <p style="font-size:13px; color:var(--text-dim); margin-bottom:16px;">
        Ajusta las variables financieras y el cuadro de pagos que se integrarán en las cláusulas y en la contabilidad:
      </p>
      ${specificFieldsHtml}
      ${accountingAutoHtml}

      <div style="display:flex; justify-content:space-between; margin-top:20px;">
        <button class="btn-secondary" onclick="setContractWizardTab('parties')" style="padding:10px 20px;">Partes</button>
        <button class="btn-primary" onclick="setContractWizardTab('clauses')" style="padding:10px 24px;">Siguiente: Cláusulas y Texto</button>
      </div>
    </div>
  `;
}

function updateAmortizationTable() {
  const summaryBox = document.getElementById('amortization-summary-box');
  if (!summaryBox) return;
  const principal = activeContractDraft.customValues.importe || 10000;
  const rate = activeContractDraft.customValues.interesAnual || 3.5;
  const months = activeContractDraft.customValues.plazoMeses || 36;
  const schedule = calculateAmortizationSchedule(principal, rate, months);

  summaryBox.innerHTML = `
    <div style="font-weight:700; font-size:13px; color:var(--primary); margin-bottom:10px;">CUADRO DE AMORTIZACIÓN Y CUOTA MENSUAL (MÉTODO FRANCÉS)</div>
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; font-size:12px; margin-bottom:12px;">
      <div>Cuota Mensual Constante: <strong style="color:var(--success); font-size:14px;">${schedule.cuotaMensual.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</strong></div>
      <div>Total Intereses Deducibles: <strong style="color:var(--primary); font-size:14px;">${schedule.totalIntereses.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</strong></div>
      <div>Total a Devolver: <strong>${schedule.totalPagado.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</strong></div>
    </div>
    <div style="max-height:160px; overflow-y:auto; border:1px solid var(--border-color); border-radius:6px;">
      <table style="width:100%; font-size:11px; border-collapse:collapse; text-align:right;">
        <thead>
          <tr style="background:var(--bg-input); color:var(--text-dim); text-align:right;">
            <th style="padding:6px 8px; text-align:left;">Mes</th>
            <th style="padding:6px 8px;">Cuota</th>
            <th style="padding:6px 8px;">Capital</th>
            <th style="padding:6px 8px;">Intereses</th>
            <th style="padding:6px 8px;">Saldo Pendiente</th>
          </tr>
        </thead>
        <tbody>
          ${schedule.rows.slice(0, 12).map(r => `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.03);">
              <td style="padding:5px 8px; text-align:left;">#${r.mes}</td>
              <td style="padding:5px 8px;">${r.cuota.toFixed(2)} €</td>
              <td style="padding:5px 8px;">${r.capital.toFixed(2)} €</td>
              <td style="padding:5px 8px; color:var(--primary);">${r.interes.toFixed(2)} €</td>
              <td style="padding:5px 8px;">${r.saldoPendiente.toFixed(2)} €</td>
            </tr>
          `).join('')}
          ${schedule.rows.length > 12 ? `<tr><td colspan="5" style="text-align:center; padding:6px; color:var(--text-dim); font-size:10px;">... y ${schedule.rows.length - 12} meses más (ver anexo completo en PDF)</td></tr>` : ''}
        </tbody>
      </table>
    </div>
  `;
}

// 4. Pestaña de Edición de Cláusulas
function renderWizardTabClauses() {
  const clauses = activeContractDraft.clauses || [];

  const clausesHtml = clauses.map((c, idx) => `
    <div class="billing-card ag-card ag-card--compact" style="margin-bottom:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex:1;">
          <input type="text" value="${c.num || 'CLÁUSULA'}" oninput="activeContractDraft.clauses[${idx}].num = this.value"
                 style="width:100px; padding:4px 8px; font-weight:700; font-size:12px; background:var(--bg-input); color:var(--primary); border:1px solid var(--border-color); border-radius:4px;" />
          <input type="text" value="${c.title || ''}" oninput="activeContractDraft.clauses[${idx}].title = this.value" placeholder="Título de la Cláusula"
                 style="flex:1; padding:4px 8px; font-weight:700; font-size:12px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:4px;" />
        </div>
        <button class="btn-secondary" onclick="deleteContractClause(${idx})" style="padding:4px 8px; font-size:11px; color:var(--danger); margin-left:8px; display:inline-flex; align-items:center;" title="Eliminar Cláusula">
          <svg class="ag-icon ag-icon-xs ag-icon-danger"><use href="#ag-icon-trash"/></svg>
        </button>
      </div>
      <textarea oninput="activeContractDraft.clauses[${idx}].text = this.value" rows="3"
                style="width:100%; padding:8px 10px; font-size:12px; background:var(--bg-input); color:var(--text-main); border:1px solid var(--border-color); border-radius:6px; line-height:1.4; resize:vertical;">${c.text || ''}</textarea>
    </div>
  `).join('');

  return `
    <div style="padding:10px 0;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <p style="font-size:13px; color:var(--text-dim); margin:0;">
          Puedes editar, añadir o suprimir cláusulas libremente. Las variables <code style="color:var(--primary);">{{variable}}</code> se sustituirán automáticamente.
        </p>
        <button class="btn-secondary" onclick="addContractClause()" style="padding:6px 12px; font-size:12px; display:inline-flex; align-items:center; gap:4px;">
          <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-plus"/></svg> Añadir Cláusula
        </button>
      </div>

      <div id="clauses-list-container">
        ${clausesHtml}
      </div>

      <div style="display:flex; justify-content:space-between; margin-top:20px;">
        <button class="btn-secondary" onclick="setContractWizardTab('financial')" style="padding:10px 20px;">Económicas</button>
        <button class="btn-primary" onclick="setContractWizardTab('preview')" style="padding:10px 24px;">Siguiente: Vista Previa y Guardar</button>
      </div>
    </div>
  `;
}

function addContractClause() {
  if (!activeContractDraft.clauses) activeContractDraft.clauses = [];
  const nextNum = 'CLÁUSULA ' + (activeContractDraft.clauses.length + 1);
  activeContractDraft.clauses.push({
    num: nextNum,
    title: 'NUEVA ESTIPULACIÓN',
    text: 'Las partes convienen y acuerdan que...'
  });
  renderContractWizardTabs();
}

function deleteContractClause(index) {
  if (confirm('¿Eliminar esta cláusula del contrato?')) {
    activeContractDraft.clauses.splice(index, 1);
    renderContractWizardTabs();
  }
}

// 5. Pestaña de Vista Previa A4 y Guardado
function renderWizardTabPreview() {
  const placeholderMap = getContractPlaceholdersMap(activeContractDraft);
  const clauses = activeContractDraft.clauses || [];

  const renderedClausesHtml = clauses.map(c => `
    <div style="margin-bottom:14px; text-align:justify;">
      <strong style="color:#111; font-size:13px;">${c.num}. ${c.title}.-</strong>
      <span style="color:#222; font-size:12px; line-height:1.5;">${replaceContractPlaceholders(c.text, placeholderMap)}</span>
    </div>
  `).join('');

  return `
    <div style="padding:10px 0;">
      <!-- Hoja de Contrato en Formato A4 -->
      <div id="contract-a4-preview" style="background:#ffffff; color:#111111; padding:36px 40px; border-radius:8px; box-shadow:0 8px 30px rgba(0,0,0,0.4); max-width:800px; margin:0 auto 20px auto; font-family:'Helvetica Neue', Arial, sans-serif; font-size:12px; line-height:1.5;">
        <!-- Cabecera -->
        <div style="text-align:center; border-bottom:2px solid #333; padding-bottom:14px; margin-bottom:20px;">
          <h2 style="margin:0 0 6px 0; font-size:18px; text-transform:uppercase; letter-spacing:1px; color:#111;">${activeContractDraft.titulo}</h2>
          <div style="font-size:11px; color:#666;">Ref. Documental: <strong>${activeContractDraft.ref}</strong> • En fecha: <strong>${placeholderMap.fecha_hoy}</strong></div>
        </div>

        <!-- Comparecen -->
        <div style="margin-bottom:18px; text-align:justify;">
          <div style="font-weight:700; text-transform:uppercase; margin-bottom:6px; color:#111; font-size:12px;">REUNIDOS / INTERVINIENTES:</div>
          <p style="margin:0 0 8px 0;">
            De una parte, <strong>${placeholderMap.emisor_nombre}</strong>, con CIF/NIF <strong>${placeholderMap.emisor_cif}</strong> y domicilio social en <strong>${placeholderMap.emisor_dir}</strong>, representada por <strong>${placeholderMap.emisor_titular}</strong> (en adelante, la <em>"PRIMERA PARTE"</em>).
          </p>
          <p style="margin:0;">
            Y de otra parte, <strong>${placeholderMap.cliente_nombre}</strong>, con NIF/CIF <strong>${placeholderMap.cliente_cif}</strong> y domicilio en <strong>${placeholderMap.cliente_dir}</strong> (en adelante, la <em>"SEGUNDA PARTE"</em>).
          </p>
        </div>

        <!-- Exponen -->
        <div style="margin-bottom:18px; text-align:justify;">
          <div style="font-weight:700; text-transform:uppercase; margin-bottom:6px; color:#111; font-size:12px;">EXPONEN:</div>
          <p style="margin:0;">
            Que ambas partes se reconocen mutua y plena capacidad jurídica suficiente para obligarse y celebrar el presente contrato, a cuyo efecto convienen libremente las siguientes:
          </p>
        </div>

        <!-- Cláusulas -->
        <div style="margin-bottom:24px;">
          <div style="font-weight:700; text-transform:uppercase; margin-bottom:10px; color:#111; font-size:12px; border-bottom:1px solid #ddd; padding-bottom:4px;">ESTIPULACIONES / CLÁUSULAS:</div>
          ${renderedClausesHtml}
        </div>

        <!-- Firmas -->
        <div style="margin-top:40px; padding-top:20px; border-top:1px solid #ccc; display:flex; justify-content:space-between; text-align:center;">
          <div style="flex:1; margin-right:20px;">
            <div style="font-size:11px; color:#555; margin-bottom:40px;">Por la PRIMERA PARTE:</div>
            <div style="font-weight:700; color:#111; font-size:12px;">${placeholderMap.emisor_nombre}</div>
            <div style="font-size:10px; color:#666;">Firma y Sello</div>
          </div>
          <div style="flex:1; margin-left:20px;">
            <div style="font-size:11px; color:#555; margin-bottom:40px;">Por la SEGUNDA PARTE:</div>
            <div style="font-weight:700; color:#111; font-size:12px;">${placeholderMap.cliente_nombre}</div>
            <div style="font-size:10px; color:#666;">Firma y Sello</div>
          </div>
        </div>
      </div>

      <!-- Adjuntar Documento Firmado -->
      <div class="billing-card ag-card ag-card--compact" style="margin-bottom:20px;">
        <div style="font-weight:700; font-size:13px; color:var(--text-main); margin-bottom:8px; display:flex; align-items:center; gap:6px;">
          <svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-contract"/></svg> <span>ARCHIVO DOCUMENTAL (Adjuntar PDF o Foto Firmada)</span>
        </div>
        <p style="font-size:12px; color:var(--text-dim); margin-bottom:10px;">
          Guarda la copia escaneada o fotografiada una vez rubricada por las partes para disponer de prueba fehaciente ante Hacienda.
        </p>
        <input type="file" id="contract-signed-upload" accept="application/pdf,image/*" onchange="handleContractFileUpload(event)" style="font-size:12px; color:var(--text-main);" />
        ${activeContractDraft.attachedDocument ? `
          <div style="margin-top:8px; font-size:12px; color:var(--success); display:flex; align-items:center; gap:6px;">
            <svg class="ag-icon ag-icon-xs ag-icon-success"><use href="#ag-icon-check"/></svg> <span>Archivo adjunto guardado (${activeContractDraft.attachedDocumentName || 'documento.pdf'})</span>
            <button class="btn-secondary" onclick="activeContractDraft.attachedDocument=null; renderContractWizardTabs();" style="padding:2px 6px; font-size:10px; color:var(--danger);">Quitar</button>
          </div>
        ` : ''}
      </div>

      <!-- Botones de Acción Final -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <button class="btn-secondary" onclick="setContractWizardTab('clauses')" style="padding:10px 20px;">Editar Cláusulas</button>
        <div style="display:flex; gap:10px;">
          <button class="btn-secondary" onclick="exportActiveDraftPDF()" style="padding:10px 18px; display:inline-flex; align-items:center; gap:6px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-download"/></svg> Descargar PDF A4</button>
          <button class="btn-primary" onclick="saveActiveContract()" style="padding:10px 28px; font-weight:700; display:inline-flex; align-items:center; gap:6px;"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-check"/></svg> Guardar Contrato</button>
        </div>
      </div>
    </div>
  `;
}

function handleContractFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 15 * 1024 * 1024) {
    alert(typeof t === 'function' && t('El archivo supera los 15MB. Te recomendamos comprimirlo para no saturar la base de datos local.') ? t('El archivo supera los 15MB. Te recomendamos comprimirlo para no saturar la base de datos local.') : 'El archivo supera los 15MB. Te recomendamos comprimirlo para no saturar la base de datos local.');
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    activeContractDraft.attachedDocument = e.target.result;
    activeContractDraft.attachedDocumentName = file.name;
    activeContractDraft.attachedDocumentType = file.type;
    renderContractWizardTabs();
  };
  reader.readAsDataURL(file);
}

// =============================================================================
// GUARDADO Y VINCULACIÓN CONTABLE
// =============================================================================

async function saveActiveContract() {
  if (!activeContractDraft.contraparteNombre) {
    alert(typeof t === 'function' && t('Por favor, indica el nombre de la contraparte en la pestaña "Datos de las Partes".') ? t('Por favor, indica el nombre de la contraparte en la pestaña "Datos de las Partes".') : 'Por favor, indica el nombre de la contraparte en la pestaña "Datos de las Partes".');
    setContractWizardTab('parties');
    return;
  }

  try {
    if (editingContractId) {
      activeContractDraft.id = editingContractId;
    }

    const savedId = await saveContratoToDB(activeContractDraft);
    activeContractDraft.id = savedId;

    if (activeContractDraft.autoGenerarRecurrente && typeof saveRecurrenteToDB === 'function') {
      const recurrenteItem = {
        proveedor: activeContractDraft.contraparteNombre,
        dni: activeContractDraft.contraparteNif || '',
        concepto: `Contrato ${activeContractDraft.ref}: ${activeContractDraft.titulo}`,
        total: parseFloat(activeContractDraft.importe || 0),
        iva: 21,
        categoria: 'corriente',
        frecuencia: 'mensual',
        activo: true,
        contratoId: savedId,
        contratoRef: activeContractDraft.ref
      };
      await saveRecurrenteToDB(recurrenteItem);
      activeContractDraft.vinculadoRecurrenteId = recurrenteItem.id;
      await saveContratoToDB(activeContractDraft);
    }

    alert(typeof t === 'function' && t('¡Contrato guardado correctamente en AUTOGEST!') ? t('¡Contrato guardado correctamente en AUTOGEST!') : '¡Contrato guardado correctamente en AUTOGEST!');
    closeContractWizardModal();
    await initContractsView();
  } catch (err) {
    console.error('Error guardando contrato:', err);
    alert('Error al guardar contrato en la base de datos: ' + err.message);
  }
}

async function promptDeleteContract(id) {
  if (confirm('¿Estás seguro de que deseas eliminar este contrato del registro? Esta acción no se puede deshacer.')) {
    try {
      await deleteContratoFromDB(id);
      await initContractsView();
    } catch (err) {
      console.error('Error eliminando contrato:', err);
      alert(typeof t === 'function' && t('Error al eliminar contrato.') ? t('Error al eliminar contrato.') : 'Error al eliminar contrato.');
    }
  }
}

// =============================================================================
// EXPORTACIÓN A PDF A4 DE ALTA FIDELIDAD
// =============================================================================

async function exportContractToPDF(contractId) {
  const contract = await getContratoByIdFromDB(contractId);
  if (!contract) return;
  activeContractDraft = contract;
  exportActiveDraftPDF();
}

function exportActiveDraftPDF() {
  const previewEl = document.getElementById('contract-a4-preview');
  if (!previewEl) {
    alert(typeof t === 'function' && t('Abre la pestaña de vista previa para generar el PDF.') ? t('Abre la pestaña de vista previa para generar el PDF.') : 'Abre la pestaña de vista previa para generar el PDF.');
    return;
  }

  const opt = {
    margin: [10, 10, 10, 10],
    filename: `Contrato_${(activeContractDraft.ref || 'doc').replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, logging: false },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  if (window.html2pdf) {
    window.html2pdf().set(opt).from(previewEl).save().then(() => {
      console.log('PDF generado exitosamente');
    }).catch(err => {
      console.error('Error generando PDF:', err);
      window.print();
    });
  } else {
    window.print();
  }
}

// Exportar funciones globales
window.initContractsView = initContractsView;
window.renderContratos = initContractsView;
window.renderContracts = initContractsView;
window.renderContractsList = renderContractsList;
window.filterContracts = filterContracts;
window.setContractCategoryFilter = setContractCategoryFilter;
window.setContractStatusFilter = setContractStatusFilter;
window.setContractViewMode = setContractViewMode;
window.openContractWizard = openContractWizard;
window.viewContractDetail = viewContractDetail;
window.closeContractWizardModal = closeContractWizardModal;
window.setContractWizardTab = setContractWizardTab;
window.selectContractTemplate = selectContractTemplate;
window.changePartyType = changePartyType;
window.selectAutocompleteParty = selectAutocompleteParty;
window.updateAmortizationTable = updateAmortizationTable;
window.addContractClause = addContractClause;
window.deleteContractClause = deleteContractClause;
window.handleContractFileUpload = handleContractFileUpload;
window.saveActiveContract = saveActiveContract;
window.promptDeleteContract = promptDeleteContract;
window.exportContractToPDF = exportContractToPDF;
window.exportActiveDraftPDF = exportActiveDraftPDF;
