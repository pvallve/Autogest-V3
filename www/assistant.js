// ==========================================================================
// AUTOGEST SMART FLOATING ASSISTANT & LOCAL NLQ ENGINE (assistant.js)
// ==========================================================================

const SYNONYM_DICTIONARY = {
  vehiculo: ['gasolina', 'coche', 'auto', 'diesel', 'km', 'kilometraje', 'parking', 'peaje', 'combustible', 'furgoneta', 'itv', 'taller', 'reparacion', 'vehiculo de empresa'],
  vivienda: ['casa', 'piso', 'alquiler', 'luz', 'agua', 'gas', 'internet', 'wifi', 'suministros', 'despacho', 'habitacion', 'teletrabajo', 'oficina en casa'],
  dietas: ['comida', 'restaurante', 'dieta', 'viaje', 'hotel', 'alojamiento', 'desplazamiento', 'manutencion', 'cenar', 'comer', 'almorzar'],
  intracomunitario: ['europa', 'francia', 'alemania', 'italia', 'portugal', 'ue', 'roi', 'vies', 'extranjero', 'google', 'meta', 'facebook', 'amazon', 'adobe', 'stripe', 'exportacion', '349', 'aduanas', 'divisas', 'dolares'],
  modelo303: ['303', 'trimestral', 'autoliquidacion', 'liquidar iva', 'iva trimestral', 'aeat iva', 'modelo 303', 'casilla 46'],
  modelo130: ['130', 'pago fraccionado', 'irpf trimestral', 'modelo 130', '20% beneficio'],
  modelo349: ['349', 'declaracion ue', 'modelo 349', 'intracomunitarias'],
  modelo390: ['390', 'resumen anual', 'resumen iva', 'modelo 390', 'anual iva'],
  retencion: ['retencion', 'retenciones', '7%', '15%', 'profesional', 'rendimiento', 'ingreso a cuenta', 'irpf factura', 'retener irpf'],
  iva: ['devengado', 'soportado', 'deducible', '21%', '10%', '4%', 'exento', 'tipos de iva', 'recargo de equivalencia', 'criterio de caja', 'prorrata'],
  verifactu: ['antifraude', 'qr', 'hash', 'encadenamiento', 'ticketbai', 'factura electronica', 'hacienda', 'rd 1007/2023', 'sif', 'verifactu'],
  seguridad: ['privacidad', 'local-first', 'servidor', 'servidores', 'copia', 'backup', 'nube', 'restaurar', 'cifrado', 'datos', 'local', 'seguridad'],
  facturacion: ['serie', 'series', 'numero', 'rectificativa', 'rectificativas', 'abono', 'anular', 'presupuesto', 'proforma', 'anticipo', 'vencimiento', 'suplidos', 'factura legal'],
  inversion: ['amortizar', 'amortizacion', '300', '300€', 'bienes', 'maquinaria', 'ordenador', 'portatil', 'herramienta', 'activo', 'capital', 'bienes de inversion'],
  subvenciones: ['ayuda', 'ayudas', 'subvencion', 'subvenciones', 'kit digital', 'bonificacion', 'bonificaciones', 'cuota cero', 'contratacion', 'notificacion', 'notificaciones', 'buzon', 'oportunidades', 'fondos', 'nextgen', 'enisa', 'cdti', 'red.es', 'deduccion i+d', 'discapacidad'],
  contratos: ['contrato', 'contratos', 'suscripcion', 'suscripciones', 'recurrente', 'periodico', 'tracto sucesivo', 'cuota mensual', 'mantenimiento'],
  productos: ['catalogo', 'producto', 'productos', 'servicio', 'servicios', 'stock', 'inventario', 'tarifa', 'precio'],
  tesoreria: ['liquidez', 'cash flow', 'cuentas por pagar', 'morosidad', 'impagados', 'cobro', 'pago', 'vencimiento', 'proveedores', 'leasing', 'renting', 'prestamo', 'provision', 'bolsillo'],
  patrimonio: ['patrimonio', 'pension', 'pensiones', 'jubilacion', 'inmueble', 'inmuebles', 'ganancia patrimonial', 'sucesiones', 'ric', 'canarias'],
  prorrata: ['prorrata', 'iva mixto', 'actividades mixtas', 'exencion iva'],
  isp: ['inversion sujeto pasivo', 'isp', 'sujeto pasivo', 'sin iva construccion', 'subcontrata'],
  guia: ['tutorial', 'paso a paso', 'manual', 'como usar', 'ayuda', 'empezar', 'guia', 'flujo', 'anticipo', 'entrega a cuenta', 'albaran', 'agrupar', 'firma', 'fusionar', 'combinar', 'gemini', 'api key', 'escaner', 'ocr', 'sumatorio', 'flotante']
};

// ==========================================
// CONFIGURACIÓN DE CONTEXTO INTELIGENTE Y PREGUNTAS SUGERIDAS (V2)
// ==========================================

const CONTEXT_CONFIG = {
  "menu": {
    "badge": {
      "es": "💡 Preguntas útiles del Panel Principal:",
      "ca": "💡 Preguntes útils del Panell Principal:",
      "eu": "💡 Galdera lagungarriak Panel Nagusian:",
      "gl": "💡 Preguntas útiles do Panel Principal:",
      "en": "💡 Helpful questions for Dashboard:"
    },
    "subtitle": {
      "es": "Asistente en Panel de Control",
      "ca": "Assistent en Panell de Control",
      "eu": "Laguntzailea Aginte Panelean",
      "gl": "Asistente en Panel de Control",
      "en": "Assistant in Dashboard"
    },
    "questions": [
      {
        "articleId": "guia-editor-documentos",
        "icon": "🧭",
        "text": {
          "es": "Guía paso a paso: Cómo empezar a crear presupuestos y facturas",
          "ca": "Guia pas a pas: Com començar a crear pressupostos i factures",
          "eu": "Urratsez urrats gida: Nola hasi aurrekontuak eta fakturak sortzen",
          "gl": "Guía paso a paso: Como comezar a crear orzamentos e facturas",
          "en": "Step-by-step guide: How to start creating quotes and invoices"
        }
      },
      {
        "articleId": "fisc-rendimiento",
        "icon": "📈",
        "text": {
          "es": "¿Cómo interpretar el Rendimiento Neto y beneficio real?",
          "ca": "Com interpretar el Rendiment Net i benefici real?",
          "eu": "Nola ulertu Errendimendu Garbia eta benetako irabazia?",
          "gl": "Como interpretar o Rendemento Neto e beneficio real?",
          "en": "How to understand Net Yield and real operating profit?"
        }
      },
      {
        "articleId": "modelo-303",
        "icon": "🏛️",
        "text": {
          "es": "¿Cuándo es el próximo cierre fiscal trimestral en Hacienda?",
          "ca": "Quan és el proper tancament fiscal trimestral a Hisenda?",
          "eu": "Noiz da Ogasuneko hurrengo hiruhileko zerga-itxiera?",
          "gl": "Cando é o vindeiro peche fiscal trimestral en Facenda?",
          "en": "When is the next quarterly tax deadline with the Tax Agency?"
        }
      },
      {
        "articleId": "buzon-oportunidades",
        "icon": "🎁",
        "text": {
          "es": "¿Qué ayudas y subvenciones puedo solicitar hoy mismo?",
          "ca": "Quins ajuts i subvencions puc sol·licitar avui mateix?",
          "eu": "Zein dirulaguntza eska ditzaket gaur bertan?",
          "gl": "Que axudas e subvencións podo solicitar hoxe mesmo?",
          "en": "Which grants and subsidies can I apply for today?"
        }
      },
      {
        "articleId": "fisc-provision",
        "icon": "💰",
        "text": {
          "es": "¿Cómo funciona el 'bolsillo' o provisión para impuestos?",
          "ca": "Com funciona la 'butxaca' o provisió per a impostos?",
          "eu": "Nola funtzionatzen du zergetarako poltsikoak edo hornidurak?",
          "gl": "Como funciona o 'peto' ou provisión para impostos?",
          "en": "How does the tax provisioning reserve pocket work?"
        }
      }
    ]
  },
  "ventas-historial": {
    "badge": {
      "es": "💡 Preguntas útiles en Facturación e Historial:",
      "ca": "💡 Preguntes útils en Facturació i Historial:",
      "eu": "💡 Galdera lagungarriak Fakturazio eta Historikoan:",
      "gl": "💡 Preguntas útiles en Facturación e Historial:",
      "en": "💡 Helpful questions in Invoicing & History:"
    },
    "subtitle": {
      "es": "Asistente en Historial de Ventas",
      "ca": "Assistent en Historial de Vendes",
      "eu": "Laguntzailea Salmenta Historikoan",
      "gl": "Asistente en Historial de Vendas",
      "en": "Assistant in Sales History"
    },
    "questions": [
      {
        "articleId": "guia-ciclo-presupuesto-anticipo-factura",
        "icon": "🧭",
        "text": {
          "es": "Guía: Cómo cobrar anticipos y convertir un presupuesto en factura final",
          "ca": "Guia: Com cobrar bestretes i convertir un pressupost en factura final",
          "eu": "Gida: Nola kobratu aurrerakinak eta bihurtu aurrekontua azken faktura",
          "gl": "Guía: Como cobrar anticipos e converter un orzamento en factura final",
          "en": "Guide: How to record deposits & convert a quote into a final invoice"
        }
      },
      {
        "articleId": "guia-anular-corregir-factura-sif",
        "icon": "🧭",
        "text": {
          "es": "Guía: Cómo anular o corregir una factura emitida (Serie R- / VeriFactu)",
          "ca": "Guia: Com anul·lar o corregir una factura emesa (Sèrie R- / VeriFactu)",
          "eu": "Gida: Nola baliogabetu edo zuzendu igorritako faktura (R- Seriea)",
          "gl": "Guía: Como anular ou corrixir unha factura emitida (Serie R-)",
          "en": "Guide: How to void or correct a sealed invoice (R- Series / VeriFactu)"
        }
      },
      {
        "articleId": "guia-albaranes-firma-agrupacion",
        "icon": "🧭",
        "text": {
          "es": "Guía: Cómo agrupar varios albaranes pendientes en una sola factura",
          "ca": "Guia: Com agrupar diversos albarans pendents en una sola factura",
          "eu": "Gida: Nola bateratu hainbat emate-agiri faktura bakar batean",
          "gl": "Guía: Como agrupar varios albarás pendentes nunha única factura",
          "en": "Guide: How to merge multiple delivery notes into a single invoice"
        }
      },
      {
        "articleId": "guia-recuperar-iva-impagados",
        "icon": "🧭",
        "text": {
          "es": "Guía: Cómo recuperar el IVA de facturas impagadas (+6 meses)",
          "ca": "Guia: Com recuperar l'IVA de factures impagades (+6 mesos)",
          "eu": "Gida: Nola berreskuratu ordaindu gabeko fakturen BEZa (+6 hilabete)",
          "gl": "Guía: Como recuperar o IVE de facturas impagadas (+6 meses)",
          "en": "Guide: How to reclaim VAT from unpaid invoices (+6 months)"
        }
      },
      {
        "articleId": "verifactu",
        "icon": "🛡️",
        "text": {
          "es": "¿Qué exige VeriFactu y cómo funciona el código QR oficial?",
          "ca": "Què exigeix VeriFactu i com funciona el codi QR oficial?",
          "eu": "Zer eskatzen du VeriFactuk eta nola dabil QR kode ofiziala?",
          "gl": "Que esixe VeriFactu e como funciona o código QR oficial?",
          "en": "What does VeriFactu require and how does official QR work?"
        }
      },
      {
        "articleId": "numeracion-series",
        "icon": "🔢",
        "text": {
          "es": "¿Cómo numerar series sin saltos ni fechas desordenadas?",
          "ca": "Com numerar sèries sense salts ni dates desordenades?",
          "eu": "Nola zenbatu serieak hutsunerik eta data nahasirik gabe?",
          "gl": "Como numerar series sen saltos nin datas desordenadas?",
          "en": "How to number series sequentially without gaps or date errors?"
        }
      },
      {
        "articleId": "retencion-irpf",
        "icon": "💶",
        "text": {
          "es": "¿Cuándo debo retener el 15% o 7% de IRPF a empresas?",
          "ca": "Quan he de retenir el 15% o 7% d'IRPF a empreses?",
          "eu": "Noiz atxiki behar dut %15 edo %7ko PFEZ enpresei?",
          "gl": "Cando debo reter o 15% ou 7% de IRPF a empresas?",
          "en": "When should I withhold 15% or 7% income tax to companies?"
        }
      },
      {
        "articleId": "factura-presupuesto",
        "icon": "🔄",
        "text": {
          "es": "¿Cómo emitir una Factura Rectificativa si hubo un error?",
          "ca": "Com emetre una Factura Rectificativa si hi va haver un error?",
          "eu": "Nola igorri Faktura Zuzentzailea akats bat egon bada?",
          "gl": "Como emitir unha Factura Rectificativa se houbo un erro?",
          "en": "How to issue a Corrective Invoice in case of error?"
        }
      },
      {
        "articleId": "help-intracomunitarias",
        "icon": "🇪🇺",
        "text": {
          "es": "¿Cómo facturar a empresas de la UE exento de IVA (VIES)?",
          "ca": "Com facturar a empreses de la UE exempt d'IVA (VIES)?",
          "eu": "Nola fakturatu EBko enpresei BEZik gabe (VIES)?",
          "gl": "Como facturar a empresas da UE exento de IVE (VIES)?",
          "en": "How to invoice EU companies exempt from VAT (VIES)?"
        }
      }
    ]
  },
  "editor-factura": {
    "badge": {
      "es": "💡 Preguntas útiles en Edición de Factura:",
      "ca": "💡 Preguntes útils en Edició de Factura:",
      "eu": "💡 Galdera lagungarriak Faktura Editatzeko:",
      "gl": "💡 Preguntas útiles en Edición de Factura:",
      "en": "💡 Helpful questions in Invoice Editor:"
    },
    "subtitle": {
      "es": "Asistente en Emisión de Facturas",
      "ca": "Assistent en Emissió de Factures",
      "eu": "Laguntzailea Fakturak Igorrietan",
      "gl": "Asistente en Emisión de Facturas",
      "en": "Assistant in Invoice Issuance"
    },
    "questions": [
      {
        "articleId": "guia-editor-documentos",
        "icon": "🧭",
        "text": {
          "es": "Guía: Partidas, sub-partidas con distinto IVA y sumatorio en vivo",
          "ca": "Guia: Partides, sub-partides amb diferent IVA i sumatori en viu",
          "eu": "Gida: Partidak, BEZ desberdineko azpi-partidak eta zuzeneko batuketa",
          "gl": "Guía: Partidas, sub-partidas con distinto IVE e sumatorio ao vivo",
          "en": "Guide: Line items, multi-VAT sub-items & live totals bar"
        }
      },
      {
        "articleId": "guia-facturar-extranjero-sin-iva",
        "icon": "🧭",
        "text": {
          "es": "Guía: Cómo facturar sin IVA a UE (VIES), exportación, Canarias o ISP",
          "ca": "Guia: Com facturar sense IVA a la UE (VIES), exportació, Canàries o ISP",
          "eu": "Gida: Nola fakturatu BEZik gabe EBra (VIES), Kanarietara edo ISP",
          "gl": "Guía: Como facturar sen IVE á UE (VIES), exportación, Canarias ou ISP",
          "en": "Guide: How to invoice 0% VAT (EU VIES, exports, Canary Islands, ISP)"
        }
      },
      {
        "articleId": "factura-presupuesto",
        "icon": "📄",
        "text": {
          "es": "¿Qué datos fiscales obligatorios debe incluir mi factura?",
          "ca": "Quines dades fiscals obligatòries ha d'incloure la factura?",
          "eu": "Zein zerga-datu derrigorrezko izan behar ditu fakturak?",
          "gl": "Que datos fiscais obrigatorios debe incluír a miña factura?",
          "en": "What mandatory tax information must my invoice include?"
        }
      },
      {
        "articleId": "tipos-iva",
        "icon": "🏷️",
        "text": {
          "es": "¿Qué tipo de IVA aplicar a mis servicios (21%, 10%, 4%, 0%)?",
          "ca": "Quin tipus d'IVA he d'aplicar (21%, 10%, 4%, 0%)?",
          "eu": "Zein BEZ mota aplikatu nire zerbitzuetan (21%, 10%, 4%, 0%)?",
          "gl": "Que tipo de IVE aplicar aos meus servizos (21%, 10%, 4%, 0%)?",
          "en": "Which VAT rate applies to my services (21%, 10%, 4%, 0%)?"
        }
      },
      {
        "articleId": "retencion-irpf",
        "icon": "💶",
        "text": {
          "es": "¿Cuándo corresponde aplicar retención de IRPF (7% o 15%)?",
          "ca": "Quan correspon aplicar retenció d'IRPF (7% o 15%)?",
          "eu": "Noiz dagokio PFEZ atxikipena aplikatzea (7% edo 15%)?",
          "gl": "Cando corresponde aplicar retención de IRPF (7% ou 15%)?",
          "en": "When does income tax withholding apply (7% or 15%)?"
        }
      },
      {
        "articleId": "fisc-isp",
        "icon": "🔁",
        "text": {
          "es": "¿Cómo emitir facturas con Inversión del Sujeto Pasivo (ISP)?",
          "ca": "Com emetre factures amb Inversió del Subjecte Passiu (ISP)?",
          "eu": "Nola igorri fakturak Zergapekoaren Inbertsioarekin (ISP)?",
          "gl": "Como emitir facturas con Inversión do Suxeito Pasivo (ISP)?",
          "en": "How to issue invoices with Reverse Charge (ISP)?"
        }
      },
      {
        "articleId": "verifactu",
        "icon": "🛡️",
        "text": {
          "es": "¿Cómo garantiza el sistema la validez VeriFactu y huella hash?",
          "ca": "Com garanteix el sistema la validesa VeriFactu i empremta hash?",
          "eu": "Nola bermatzen du sistemak VeriFactu baliozkotasuna eta hash aztarna?",
          "gl": "Como garante o sistema a validez VeriFactu e pegada hash?",
          "en": "How does the system guarantee VeriFactu validity and hash chain?"
        }
      }
    ]
  },
  "editor-presupuesto": {
    "badge": {
      "es": "💡 Preguntas útiles en Presupuestos:",
      "ca": "💡 Preguntes útils en Pressupostos:",
      "eu": "💡 Galdera lagungarriak Aurrekontuetan:",
      "gl": "💡 Preguntas útiles en Orzamentos:",
      "en": "💡 Helpful questions in Quotes / Budgets:"
    },
    "subtitle": {
      "es": "Asistente en Presupuestos",
      "ca": "Assistent en Pressupostos",
      "eu": "Laguntzailea Aurrekontuetan",
      "gl": "Asistente en Orzamentos",
      "en": "Assistant in Quotes"
    },
    "questions": [
      {
        "articleId": "guia-editor-documentos",
        "icon": "🧭",
        "text": {
          "es": "Guía: Crear partidas, capítulos con sub-partidas y sumatorio en vivo",
          "ca": "Guia: Crear partides, capítols amb sub-partides i sumatori en viu",
          "eu": "Gida: Sortu partidak, azpi-partidak eta zuzeneko batuketa",
          "gl": "Guía: Crear partidas, capítulos con sub-partidas e sumatorio ao vivo",
          "en": "Guide: Create line items, sub-items & track totals live"
        }
      },
      {
        "articleId": "guia-ciclo-presupuesto-anticipo-factura",
        "icon": "🧭",
        "text": {
          "es": "Guía: Cómo cobrar anticipos y convertir luego este presupuesto en factura",
          "ca": "Guia: Com cobrar bestretes i convertir després aquest pressupost en factura",
          "eu": "Gida: Nola kobratu aurrerakinak eta aurrekontua faktura bihurtu",
          "gl": "Guía: Como cobrar anticipos e converter despois este orzamento en factura",
          "en": "Guide: Collect deposits and convert this quote into a final invoice"
        }
      },
      {
        "articleId": "factura-presupuesto",
        "icon": "📄",
        "text": {
          "es": "¿Qué diferencia legal hay entre Presupuesto y Factura?",
          "ca": "Quina diferència legal hi ha entre Pressupost i Factura?",
          "eu": "Zein lege-diferentzia dago Aurrekontuaren eta Fakturaren artean?",
          "gl": "Que diferenza legal hai entre Orzamento e Factura?",
          "en": "What is the legal difference between Quote and Invoice?"
        }
      },
      {
        "articleId": "retencion-irpf",
        "icon": "💶",
        "text": {
          "es": "¿Debo aplicar retención de IRPF (7% o 15%) en el presupuesto?",
          "ca": "He d'aplicar retenció d'IRPF (7% o 15%) al pressupost?",
          "eu": "PFEZ atxikipena (7% edo 15%) aplikatu behar dut aurrekontuan?",
          "gl": "Debo aplicar retención de IRPF (7% ou 15%) no orzamento?",
          "en": "Should I apply income tax withholding (7% or 15%) in quotes?"
        }
      },
      {
        "articleId": "tipos-iva",
        "icon": "🏷️",
        "text": {
          "es": "¿Qué tipo de IVA aplicar en mis partidas (21%, 10%, 4%, 0%)?",
          "ca": "Quin tipus d'IVA he d'aplicar (21%, 10%, 4%, 0%)?",
          "eu": "Zein BEZ mota aplikatu nire partidetan (21%, 10%, 4%, 0%)?",
          "gl": "Que tipo de IVE aplicar nas miñas partidas (21%, 10%, 4%, 0%)?",
          "en": "Which VAT rate applies to my line items (21%, 10%, 4%, 0%)?"
        }
      },
      {
        "articleId": "fact-equivalencia",
        "icon": "🛒",
        "text": {
          "es": "¿Cómo funciona el Recargo de Equivalencia con clientes?",
          "ca": "Com funciona el Recàrrec d'Equivalència amb clients?",
          "eu": "Nola funtzionatzen du Baliokidetasun Errekarguak bezeroekin?",
          "gl": "Como funciona a Recarga de Equivalencia cos clientes?",
          "en": "How does the Surcharge Equivalence system work?"
        }
      },
      {
        "articleId": "help-intracomunitarias",
        "icon": "🇪🇺",
        "text": {
          "es": "¿Presupuesto para cliente europeo en la UE (sin IVA / ROI)?",
          "ca": "Pressupost per a client europeu a la UE (sense IVA / ROI)?",
          "eu": "EBko bezero europarrentzako aurrekontua (BEZik gabe / ROI)?",
          "gl": "Orzamento para cliente europeo na UE (sen IVE / ROI)?",
          "en": "Quote for European EU client (VAT-free / VIES)?"
        }
      },
      {
        "articleId": "tarifa-hora-minima-viable",
        "icon": "🛡️",
        "text": {
          "es": "¿Qué es el guardarraíl de margen en presupuestos y mano de obra?",
          "ca": "Què és el guardaraïl de marge en pressupostos i mà d'obra?",
          "eu": "Zer da marjina-babesa aurrekontuetan eta eskulanean?",
          "gl": "Que é a varanda de marxe en orzamentos e man de obra?",
          "en": "What is the margin guardrail in quotes and labor pricing?"
        }
      }
    ]
  },
  "editor-albaran": {
    "badge": {
      "es": "💡 Preguntas útiles en Albaranes y Entregas:",
      "ca": "💡 Preguntes útils en Albarans i Lliuraments:",
      "eu": "💡 Galdera lagungarriak Emate-agirietan:",
      "gl": "💡 Preguntas útiles en Albarás e Entregas:",
      "en": "💡 Helpful questions in Delivery Notes:"
    },
    "subtitle": {
      "es": "Asistente en Albaranes de Entrega",
      "ca": "Assistent en Albarans de Lliurament",
      "eu": "Laguntzailea Emate-agirietan",
      "gl": "Asistente en Albarás de Entrega",
      "en": "Assistant in Delivery Notes"
    },
    "questions": [
      {
        "articleId": "guia-albaranes-firma-agrupacion",
        "icon": "🧭",
        "text": {
          "es": "Guía: Firma táctil del receptor y facturación agrupada a fin de mes",
          "ca": "Guia: Signatura tàctil del receptor i facturació agrupada a final de mes",
          "eu": "Gida: Hartzailearen sinadura ukigarria eta hileko fakturazio bateratua",
          "gl": "Guía: Sinatura táctil do receptor e facturación agrupada a fin de mes",
          "en": "Guide: Capture touch signatures & batch invoice at month-end"
        }
      },
      {
        "articleId": "albaranes-entrega-firma",
        "icon": "✍️",
        "text": {
          "es": "¿Qué validez tiene un Albarán frente a la Factura definitiva?",
          "ca": "Quina validesa té un Albarà davant la Factura definitiva?",
          "eu": "Zer balio du Emate-agiriak behin betiko Fakturaren aurrean?",
          "gl": "Que validez ten un Albará fronte á Factura definitiva?",
          "en": "What is the legal value of a Delivery Note vs a final Invoice?"
        }
      },
      {
        "articleId": "guia-editor-documentos",
        "icon": "🧭",
        "text": {
          "es": "Guía: Cómo añadir líneas, capítulos y revisar el sumatorio en vivo",
          "ca": "Guia: Com afegir línies, capítols i revisar el sumatori en viu",
          "eu": "Gida: Nola gehitu lerroak, azpi-partidak eta batuketa zuzenean ikusi",
          "gl": "Guía: Como engadir liñas, capítulos e revisar o sumatorio ao vivo",
          "en": "Guide: Add line items, chapters & inspect live totals"
        }
      },
      {
        "articleId": "factura-presupuesto",
        "icon": "📄",
        "text": {
          "es": "¿Cuándo devenga el IVA y el IRPF un albarán entregado?",
          "ca": "Quan merita l'IVA i l'IRPF un albarà lliurat?",
          "eu": "Noiz sortzen ditu BEZa eta PFEZ entregatutako emate-agiriak?",
          "gl": "Cando devenga o IVE e o IRPF un albará entregado?",
          "en": "When do VAT and income taxes accrue on delivered goods?"
        }
      }
    ]
  },
  "ventas-productos": {
    "badge": {
      "es": "💡 Preguntas útiles en Catálogo y Productos:",
      "ca": "💡 Preguntes útils en Catàleg i Productes:",
      "eu": "💡 Galdera lagungarriak Katalogo eta Produktuetan:",
      "gl": "💡 Preguntas útiles en Catálogo e Produtos:",
      "en": "💡 Helpful questions in Catalog & Products:"
    },
    "subtitle": {
      "es": "Asistente en Productos y Tarifas",
      "ca": "Assistent en Productes i Tarifes",
      "eu": "Laguntzailea Produktuetan",
      "gl": "Asistente en Produtos e Tarifas",
      "en": "Assistant in Products & Pricing"
    },
    "questions": [
      {
        "articleId": "ventas-inventario",
        "icon": "📦",
        "text": {
          "es": "¿Cómo configurar IVA y Recargo de Equivalencia en productos?",
          "ca": "Com configurar IVA i Recàrrec d'Equivalència en productes?",
          "eu": "Nola konfiguratu BEZa eta Baliokidetasun Errekargua produktuetan?",
          "gl": "Como configurar IVE e Recarga de Equivalencia en produtos?",
          "en": "How to set up VAT and Equivalence Surcharge on goods?"
        }
      },
      {
        "articleId": "servicios-profesionales",
        "icon": "💼",
        "text": {
          "es": "Diferencia entre venta de bienes comerciales y servicios profesionales",
          "ca": "Diferència entre venda de béns i serveis professionals",
          "eu": "Ondasunen salmentaren eta zerbitzu profesionalen arteko desberdintasuna",
          "gl": "Diferenza entre venda de bens e servizos profesionais",
          "en": "Difference between selling goods vs professional services"
        }
      },
      {
        "articleId": "actividad-exenta-iva",
        "icon": "🏷️",
        "text": {
          "es": "¿Cómo gestionar servicios exentos de IVA (Formación, Salud, Art. 20)?",
          "ca": "Com gestionar serveis exempts d'IVA (Formació, Salut, Art. 20)?",
          "eu": "Nola kudeatu BEZetik salbuetsitako zerbitzuak (Prestakuntza, Osasuna)?",
          "gl": "Como xestionar servizos exentos de IVE (Formación, Saúde, Art. 20)?",
          "en": "How to handle VAT-exempt services (Education, Healthcare, Art. 20)?"
        }
      },
      {
        "articleId": "fisc-intl-divisas",
        "icon": "💱",
        "text": {
          "es": "¿Cómo facturar productos o servicios en moneda extranjera (USD/GBP)?",
          "ca": "Com facturar productes en moneda estrangera (USD/GBP)?",
          "eu": "Nola fakturatu atzerriko monetan (USD/GBP)?",
          "gl": "Como facturar produtos en moeda estranxeira (USD/GBP)?",
          "en": "How to price and invoice in foreign currencies (USD/GBP)?"
        }
      }
    ]
  },
  "crm": {
    "badge": {
      "es": "💡 Preguntas útiles en Clientes y CRM:",
      "ca": "💡 Preguntes útils en Clients i CRM:",
      "eu": "💡 Galdera lagungarriak Bezeroetan eta CRMean:",
      "gl": "💡 Preguntas útiles en Clientes e CRM:",
      "en": "💡 Helpful questions in Clients & CRM:"
    },
    "subtitle": {
      "es": "Asistente en Clientes y Contactos",
      "ca": "Assistent en Clients i Contactes",
      "eu": "Laguntzailea Bezeroetan",
      "gl": "Asistente en Clientes e Contactos",
      "en": "Assistant in Clients & CRM"
    },
    "questions": [
      {
        "articleId": "help-intracomunitarias",
        "icon": "🇪🇺",
        "text": {
          "es": "¿Cómo validar el NIF-IVA de un cliente europeo en VIES?",
          "ca": "Com validar el NIF-IVA d'un client europeu a VIES?",
          "eu": "Nola baliozkotu bezero europar baten IFZ-BEZ VIESen?",
          "gl": "Como validar o NIF-IVE dun cliente europeo en VIES?",
          "en": "How to validate an EU customer VAT number in VIES?"
        }
      },
      {
        "articleId": "retencion-irpf",
        "icon": "💶",
        "text": {
          "es": "¿Qué clientes deben llevar retención de IRPF y cuáles no?",
          "ca": "Quins clients han de portar retenció d'IRPF i quins no?",
          "eu": "Zein bezerok eraman behar dute PFEZ atxikipena eta zeintzuk ez?",
          "gl": "Que clientes deben levar retención de IRPF e cales non?",
          "en": "Which clients require income tax withholding and which do not?"
        }
      },
      {
        "articleId": "dashboard-crm",
        "icon": "👥",
        "text": {
          "es": "¿Cómo crear presupuestos o facturas rápidas desde la ficha del cliente?",
          "ca": "Com crear pressupostos o factures ràpides des de la fitxa del client?",
          "eu": "Nola sortu aurrekontu edo faktura azkarrak bezeroaren fitxatik?",
          "gl": "Como crear orzamentos ou facturas rápidas dende a ficha do cliente?",
          "en": "How to create instant quotes or invoices from client profile card?"
        }
      },
      {
        "articleId": "jurisdiccion-territorial",
        "icon": "📍",
        "text": {
          "es": "¿Cómo tributar según la Comunidad o Haciendas Forales (País Vasco / Navarra)?",
          "ca": "Com tributar segons la Comunitat o Hisendes Forals (País Basc / Navarra)?",
          "eu": "Nola zergapetu Foru Ogasunen arabera (Euskadi / Nafarroa)?",
          "gl": "Como tributar segundo a Comunidade ou Facendas Forais?",
          "en": "Tax differences across Regions and Foral Tax Offices (Basque/Navarre)?"
        }
      }
    ]
  },
  "ventas-contratos": {
    "badge": {
      "es": "💡 Preguntas útiles en Contratos y Recurrencia:",
      "ca": "💡 Preguntes útils en Contractes i Recurrència:",
      "eu": "💡 Galdera lagungarriak Kontratuetan:",
      "gl": "💡 Preguntas útiles en Contratos e Recurrencia:",
      "en": "💡 Helpful questions in Contracts & Subscriptions:"
    },
    "subtitle": {
      "es": "Asistente en Contratos y Proyectos",
      "ca": "Assistent en Contractes i Projectes",
      "eu": "Laguntzailea Kontratuetan",
      "gl": "Asistente en Contratos e Proxectos",
      "en": "Assistant in Contracts & Recurring Plans"
    },
    "questions": [
      {
        "articleId": "dashboard-contratos",
        "icon": "📑",
        "text": {
          "es": "¿Cómo automatizar facturas recurrentes y suscripciones periódicas?",
          "ca": "Com automatitzar factures recurrents i subscripcions periòdiques?",
          "eu": "Nola automatizatu faktura errepikakorrak eta aldizkako harpidetzak?",
          "gl": "Como automatizar facturas recorrentes e subscricións periódicas?",
          "en": "How to automate recurring billing and subscription agreements?"
        }
      },
      {
        "articleId": "modelo-303",
        "icon": "📅",
        "text": {
          "es": "¿Cuándo se devenga el IVA en contratos de tracto sucesivo?",
          "ca": "Quan es merita l'IVA en contractes de tracte successiu?",
          "eu": "Noiz sortzen da BEZa segidako traktuko kontratuetan?",
          "gl": "Cando se devenga o IVE en contratos de tracto sucesivo?",
          "en": "When is VAT accrued in continuous service contracts?"
        }
      },
      {
        "articleId": "servicios-profesionales",
        "icon": "💼",
        "text": {
          "es": "Requisitos legales en contratos y prestación de servicios profesionales",
          "ca": "Requisits legals en contractes i prestació de serveis professionals",
          "eu": "Lege-eskakizunak zerbitzu profesionalen kontratuetan",
          "gl": "Requisitos legais en contratos e prestación de servizos profesionais",
          "en": "Legal guidelines for professional service agreements"
        }
      }
    ]
  },
  "gastos": {
    "badge": {
      "es": "💡 Preguntas útiles en Gastos y Compras:",
      "ca": "💡 Preguntes útils en Despeses i Compres:",
      "eu": "💡 Galdera lagungarriak Gastu eta Erostetan:",
      "gl": "💡 Preguntas útiles en Gastos e Compras:",
      "en": "💡 Helpful questions in Expenses & Purchases:"
    },
    "subtitle": {
      "es": "Asistente en Gastos y Compras",
      "ca": "Assistent en Despeses i Compres",
      "eu": "Laguntzailea Gastuetan",
      "gl": "Asistente en Gastos e Compras",
      "en": "Assistant in Expenses"
    },
    "questions": [
      {
        "articleId": "guia-gastos-deducibles-mixtos",
        "icon": "🧭",
        "text": {
          "es": "Guía: Registrar suministros de casa (30%), coche (50%) y bienes >300 €",
          "ca": "Guia: Registrar subministraments de casa (30%), cotxe (50%) i béns >300 €",
          "eu": "Gida: Etxeko hornidurak (%30), autoa (%50) eta >300 € ondasunak",
          "gl": "Guía: Rexistrar subministracións da casa (30%), coche (50%) e bens >300 €",
          "en": "Guide: Log home office (30%), vehicle (50%) & depreciable assets"
        }
      },
      {
        "articleId": "guia-configurar-ia-escaner-tickets",
        "icon": "🧭",
        "text": {
          "es": "Guía: Activar gratis el Escáner OCR de tickets con cámara en 1 minuto",
          "ca": "Guia: Activar gratis l'Escàner OCR de tiquets amb càmera en 1 minut",
          "eu": "Gida: Aktibatu doan tiketen OCR eskanerra minutu 1ean",
          "gl": "Guía: Activar gratis o Escáner OCR de tícketes con cámara nun minuto",
          "en": "Guide: Activate free AI Receipt OCR Scanner in 1 minute"
        }
      },
      {
        "articleId": "gastos-deducibles",
        "icon": "🧾",
        "text": {
          "es": "¿Qué gastos puedo desgravar como autónomo legalmente?",
          "ca": "Quines despeses puc desgravar com a autònom legalment?",
          "eu": "Zein gastu kendu ditzaket autonomo bezala legez?",
          "gl": "Que gastos podo desgravar como autónomo legalmente?",
          "en": "Which expenses can I legally deduct as freelancer?"
        }
      },
      {
        "articleId": "optimizacion-vehiculo",
        "icon": "⛽",
        "text": {
          "es": "¿Cómo deducir la gasolina y gastos de mi coche (Regla 50%)?",
          "ca": "Com deduir la gasolina i despeses del cotxe (Regla 50%)?",
          "eu": "Nola kendu gasolina eta autoaren gastuak (%50eko araua)?",
          "gl": "Como deducir a gasolina e gastos do meu coche (Regra 50%)?",
          "en": "How to deduct fuel and vehicle expenses (50% rule)?"
        }
      },
      {
        "articleId": "optimizacion-vivienda",
        "icon": "🏠",
        "text": {
          "es": "¿Cómo desgravar internet, luz y agua del teletrabajo en casa?",
          "ca": "Com desgravar internet, llum i aigua del teletreball a casa?",
          "eu": "Nola kendu etxeko telelanaren internet, argia eta ura?",
          "gl": "Como desgravar internet, luz e auga do teletraballo na casa?",
          "en": "How to deduct home office supplies (internet, power, water)?"
        }
      },
      {
        "articleId": "optimizacion-dietas",
        "icon": "🍽️",
        "text": {
          "es": "¿Cómo desgravar comidas de trabajo y dietas de viaje?",
          "ca": "Com desgravar dinars de feina i dietes de viatge?",
          "eu": "Nola kendu laneko bazkariak eta bidaia-dietak?",
          "gl": "Como desgravar comidas de traballo e dietas de viaxe?",
          "en": "How to deduct business meals and travel allowances?"
        }
      },
      {
        "articleId": "bienes-inversion",
        "icon": "💻",
        "text": {
          "es": "¿Cómo amortizar ordenadores y bienes de más de 300€?",
          "ca": "Com amortitzar ordinadors i béns de més de 300€?",
          "eu": "Nola amortizatu ordenagailuak eta 300€tik gorako ondasunak?",
          "gl": "Como amortizar ordenadores e bens de máis de 300€?",
          "en": "How to amortize laptops and equipment over 300€?"
        }
      },
      {
        "articleId": "factura-simplificada",
        "icon": "🏷️",
        "text": {
          "es": "¿Sirve un ticket o necesito factura con NIF para desgravar?",
          "ca": "Serveix un tiquet o necessito factura amb NIF per desgravar?",
          "eu": "Tiket batek balio du ala IFZdun faktura behar dut kengarri izateko?",
          "gl": "Serve un tíckete ou preciso factura con NIF para desgravar?",
          "en": "Is a receipt enough or do I need full invoice with Tax ID?"
        }
      },
      {
        "articleId": "fisc-financiacion",
        "icon": "💳",
        "text": {
          "es": "¿Cómo desgravar compras financiadas: préstamo, leasing o renting?",
          "ca": "Com desgravar compres finançades: préstec, lísing o rénting?",
          "eu": "Nola kendu finantzatutako erosketak: mailegua, leasing edo renting-a?",
          "gl": "Como desgravar compras financiadas: préstamo, leasing ou renting?",
          "en": "How to write off financed purchases: loan, leasing, or renting?"
        }
      }
    ]
  },
  "gastos-pagar": {
    "badge": {
      "es": "💡 Preguntas útiles en Cuentas por Pagar:",
      "ca": "💡 Preguntes útils en Comptes a Pagar:",
      "eu": "💡 Galdera lagungarriak Ordaintzeko Kontuetan:",
      "gl": "💡 Preguntas útiles en Contas por Pagar:",
      "en": "💡 Helpful questions in Accounts Payable:"
    },
    "subtitle": {
      "es": "Asistente en Pagos y Vencimientos",
      "ca": "Assistent en Pagaments i Venciments",
      "eu": "Laguntzailea Ordainketetan",
      "gl": "Asistente en Pagamentos e Vencementos",
      "en": "Assistant in Payables & Cashflow"
    },
    "questions": [
      {
        "articleId": "fisc-liquidez",
        "icon": "💧",
        "text": {
          "es": "¿Cómo calcular el ratio de liquidez y controlar la tesorería?",
          "ca": "Com calcular la ràtio de liquiditat i controlar la tresoreria?",
          "eu": "Nola kalkulatu likidezia erlazioa eta diruzaintza kontrolatu?",
          "gl": "Como calcular o ratio de liquidez e controlar a tesouraría?",
          "en": "How to calculate liquidity ratio and manage working capital?"
        }
      },
      {
        "articleId": "fact-caja",
        "icon": "🏦",
        "text": {
          "es": "¿Qué es el Criterio de Caja para no adelantar IVA hasta cobrar?",
          "ca": "Què és el Criteri de Caixa per no avançar IVA fins a cobrar?",
          "eu": "Zer da Kutxa Irizpidea BEZa kobratu arte ez aurreratzeko?",
          "gl": "Que é o Criterio de Caixa para non adiantar IVE ata cobrar?",
          "en": "What is Cash Accounting Regime to delay VAT until settled?"
        }
      },
      {
        "articleId": "fisc-provision",
        "icon": "💰",
        "text": {
          "es": "¿Cómo provisionar dinero para cubrir gastos y vencimientos?",
          "ca": "Com proveir diners per cobrir despeses i venciments?",
          "eu": "Nola hornitu dirua gastuak eta epemugak estaltzeko?",
          "gl": "Como dotar provisións para cubrir gastos e vencementos?",
          "en": "How to reserve funds to cover supplier bills and deadlines?"
        }
      }
    ]
  },
  "fiscal": {
    "badge": {
      "es": "💡 Preguntas útiles en Impuestos y Modelos:",
      "ca": "💡 Preguntes útils en Impostos i Models:",
      "eu": "💡 Galdera lagungarriak Zergetan eta Ereduetan:",
      "gl": "💡 Preguntas útiles en Impostos e Modelos:",
      "en": "💡 Helpful questions in Taxes & Tax Forms:"
    },
    "subtitle": {
      "es": "Asistente en Impuestos y Modelos",
      "ca": "Assistent en Impostos i Models",
      "eu": "Laguntzailea Zerga Ereduetan",
      "gl": "Asistente en Impostos e Modelos",
      "en": "Assistant in Taxes"
    },
    "questions": [
      {
        "articleId": "guia-cierre-trimestral-aeat-gestoria",
        "icon": "🧭",
        "text": {
          "es": "Guía: Cerrar el trimestre paso a paso (Guías AEAT y Paquete ZIP Gestoría)",
          "ca": "Guia: Tancar el trimestre pas a pas (Guies AEAT i Paquet ZIP Gestoria)",
          "eu": "Gida: Hiruhileko itxiera urratsez urrats (AEAT gidak eta Gestoria ZIP)",
          "gl": "Guía: Pechar o trimestre paso a paso (Guías AEAT e Paquete ZIP)",
          "en": "Guide: Close your tax quarter in 3 mins (AEAT Guides & Accountant ZIP)"
        }
      },
      {
        "articleId": "modelo-303",
        "icon": "🏛️",
        "text": {
          "es": "¿Cómo rellenar el Modelo 303 de IVA y qué casilla pagar?",
          "ca": "Com omplir el Model 303 d'IVA i quina casella pagar?",
          "eu": "Nola bete BEZaren 303 Eredua eta zein laukitxo ordaindu?",
          "gl": "Como cubrir o Modelo 303 de IVE e que casa pagar?",
          "en": "How to fill VAT Form 303 and calculate final settlement?"
        }
      },
      {
        "articleId": "modelo-130",
        "icon": "📊",
        "text": {
          "es": "¿Cómo funciona el pago fraccionado del 20% en el Modelo 130?",
          "ca": "Com funciona el pagament fraccionat del 20% al Model 130?",
          "eu": "Nola dabil %20ko ordainketa zatikatua 130 Ereduan?",
          "gl": "Como funciona o pago fraccionado do 20% no Modelo 130?",
          "en": "How does the 20% installment payment work in Form 130?"
        }
      },
      {
        "articleId": "modelo-349",
        "icon": "🇪🇺",
        "text": {
          "es": "¿Cuándo debo presentar el Modelo 349 de operaciones en la UE?",
          "ca": "Quan he de presentar el Model 349 d'operacions a la UE?",
          "eu": "Noiz aurkeztu behar dut EBko eragiketen 349 Eredua?",
          "gl": "Cando debo presentar o Modelo 349 de operacións na UE?",
          "en": "When should I file Form 349 for EU transactions?"
        }
      },
      {
        "articleId": "modelo-390",
        "icon": "📅",
        "text": {
          "es": "¿Qué es el resumen anual Modelo 390 y cuándo vence?",
          "ca": "Què és el resum anual Model 390 i quan venç?",
          "eu": "Zer da 390 urteko laburpena eta noiz iraungitzen da?",
          "gl": "Que é o resumo anual Modelo 390 e cando vence?",
          "en": "What is annual summary Form 390 and when is deadline?"
        }
      },
      {
        "articleId": "ficha-censal",
        "icon": "📋",
        "text": {
          "es": "¿Cómo consultar mis Epígrafes IAE y Ficha Censal oficial?",
          "ca": "Com consultar els meus Epígrafs IAE i Fitxa Censal oficial?",
          "eu": "Nola kontsultatu nire JEZ Epigrafeak eta Zentsu Fitxa ofiziala?",
          "gl": "Como consultar os meus Epígrafes IAE e Ficha Censal oficial?",
          "en": "How to check my IAE Economic Activity codes & Census data?"
        }
      }
    ]
  },
  "fiscal-planificador": {
    "badge": {
      "es": "💡 Preguntas útiles en Planificador y Liquidez:",
      "ca": "💡 Preguntes útils en Planificador i Liquiditat:",
      "eu": "💡 Galdera lagungarriak Plangintzan eta Likidezian:",
      "gl": "💡 Preguntas útiles en Planificador e Liquidez:",
      "en": "💡 Helpful questions in Tax Planning & Cashflow:"
    },
    "subtitle": {
      "es": "Asistente en Planificación Financiera",
      "ca": "Assistent en Planificació Financera",
      "eu": "Finantza Plangintza Laguntzailea",
      "gl": "Asistente en Planificación Financeira",
      "en": "Assistant in Financial Planning"
    },
    "questions": [
      {
        "articleId": "fisc-provision",
        "icon": "💰",
        "text": {
          "es": "¿Cómo funciona la estimación del 'bolsillo' fiscal de seguridad?",
          "ca": "Com funciona l'estimació de la 'butxaca' fiscal de seguretat?",
          "eu": "Nola dabil segurtasuneko zerga poltsikoaren kalkulua?",
          "gl": "Como funciona a estimación do 'peto' fiscal de seguridade?",
          "en": "How is the safety tax provisioning pocket estimated?"
        }
      },
      {
        "articleId": "fisc-liquidez",
        "icon": "💧",
        "text": {
          "es": "¿Cómo medir el ratio de liquidez para no quedarse sin fondos?",
          "ca": "Com mesurar la ràtio de liquiditat per no quedar-se sense fons?",
          "eu": "Nola neurtu likidezia erlazioa funtsik gabe ez geratzeko?",
          "gl": "Como medir o ratio de liquidez para non quedar sen fondos?",
          "en": "How to monitor liquidity ratio to maintain healthy cash reserves?"
        }
      },
      {
        "articleId": "fisc-financiacion",
        "icon": "🏦",
        "text": {
          "es": "Financiación del negocio: ¿Leasing, Renting o Préstamo bancario?",
          "ca": "Finançament del negoci: Leasing, Renting o Préstec bancari?",
          "eu": "Negozioaren finantzaketa: Leasing, Renting ala Banku Mailegua?",
          "gl": "Financiamento do negocio: Leasing, Renting ou Préstamo bancario?",
          "en": "Business financing: Leasing, Renting or Bank Loan?"
        }
      },
      {
        "articleId": "autonomo-vs-sociedad-sl",
        "icon": "🏢",
        "text": {
          "es": "¿Cuándo conviene pasar de autónomo a Sociedad Limitada (SL / SLP)?",
          "ca": "Quan convé passar d'autònom a Societat Limitada (SL / SLP)?",
          "eu": "Noiz komeni da autonomotik Erantzukizun Mugatuko Sozietatera (SL) pasatzea?",
          "gl": "Cando convén pasar de autónomo a Sociedade Limitada (SL / SLP)?",
          "en": "When is it worth switching from freelance to a Limited Company (LLC)?"
        }
      }
    ]
  },
  "fiscal-renta": {
    "badge": {
      "es": "💡 Preguntas útiles en Simulador de Renta e IRPF:",
      "ca": "💡 Preguntes útils al Simulador de Renda i IRPF:",
      "eu": "💡 Galdera lagungarriak Errenta eta PFEZ Simulagailuan:",
      "gl": "💡 Preguntas útiles no Simulador de Renda e IRPF:",
      "en": "💡 Helpful questions in Income Tax (IRPF) Simulator:"
    },
    "subtitle": {
      "es": "Simulador IRPF y Renta Anual (Modelo 100)",
      "ca": "Simulador IRPF i Renda Anual (Model 100)",
      "eu": "PFEZ eta Urteko Errenta Simulagailua (100 Eredua)",
      "gl": "Simulador IRPF e Renda Anual (Modelo 100)",
      "en": "Annual Income Tax Simulator (Form 100)"
    },
    "questions": [
      {
        "articleId": "modelo-100-renta",
        "icon": "📋",
        "text": {
          "es": "¿Quién está obligado a presentar la Declaración de la Renta anual?",
          "ca": "Qui està obligat a presentar la Declaració de la Renda anual?",
          "eu": "Nor dago behartuta Urteko Errenta Aitorpena aurkeztera?",
          "gl": "Quen está obrigado a presentar a Declaración da Renda anual?",
          "en": "Who is required to file the annual Personal Income Tax return?"
        }
      },
      {
        "articleId": "renta-pension-jubilacion",
        "icon": "👴",
        "text": {
          "es": "¿Cómo tributa la pensión pública y qué retención mensual tiene?",
          "ca": "Com tributa la pensió pública i quina retenció mensual té?",
          "eu": "Nola zergapetzen da pentsio publikoa eta zer hileko atxikipen du?",
          "gl": "Como tributa a pensión pública e que retención mensual ten?",
          "en": "How is a public pension taxed and what monthly withholding applies?"
        }
      },
      {
        "articleId": "beneficios-fiscales-mayores-65",
        "icon": "✨",
        "text": {
          "es": "¿Qué ventajas y exenciones fiscales tienen los mayores de 65 años?",
          "ca": "Quins avantatges i exempcions fiscals tenen els majors de 65 anys?",
          "eu": "Zein abantaila eta zerga-salbuespen dituzte 65 urtetik gorakoek?",
          "gl": "Que vantaxes e exencións fiscais teñen os maiores de 65 anos?",
          "en": "What tax breaks and exemptions are available for seniors over 65?"
        }
      },
      {
        "articleId": "deduccion-donaciones-ong",
        "icon": "❤️",
        "text": {
          "es": "¿Cuánto desgravan las donaciones a ONGs en la cuota final del IRPF?",
          "ca": "Quant desgraven les donacions a ONGs a la quota final de l'IRPF?",
          "eu": "Zenbat kentzen dute GKEentzako dohaintzek PFEZaren azken kuotan?",
          "gl": "Canto desgravan as doazóns a ONGs na cota final do IRPF?",
          "en": "How much do NGO donations reduce the final personal income tax bill?"
        }
      }
    ]
  },
  "fiscal-beneficios": {
    "badge": {
      "es": "💡 Preguntas útiles en Rendimiento y Beneficios:",
      "ca": "💡 Preguntes útils en Rendiment i Beneficis:",
      "eu": "💡 Galdera lagungarriak Errendimendu eta Mozkinetan:",
      "gl": "💡 Preguntas útiles en Rendemento e Beneficios:",
      "en": "💡 Helpful questions in Net Yield & Tax Perks:"
    },
    "subtitle": {
      "es": "Asistente en Beneficios y Deducciones",
      "ca": "Assistent en Beneficis i Deduccions",
      "eu": "Laguntzailea Mozkin eta Kenkarietan",
      "gl": "Asistente en Beneficios e Deducións",
      "en": "Assistant in Net Yield & Tax Perks"
    },
    "questions": [
      {
        "articleId": "fisc-rendimiento",
        "icon": "📈",
        "text": {
          "es": "¿Cómo se calcula el Rendimiento Neto de la actividad?",
          "ca": "Com es calcula el Rendiment Net de l'activitat?",
          "eu": "Nola kalkulatzen da jardueraren Errendimendu Garbia?",
          "gl": "Como se calcula o Rendemento Neto da actividade?",
          "en": "How is business Net Operating Yield calculated?"
        }
      },
      {
        "articleId": "fiscal-erd",
        "icon": "🏢",
        "text": {
          "es": "Ventajas e incentivos para Empresas de Reducida Dimensión (ERD)",
          "ca": "Avantatges i incentius per a Empreses de Reduïda Dimensió (ERD)",
          "eu": "Abantailak eta pizgarriak Dimentsio Txikiko Enpresentzat (ERD)",
          "gl": "Vantaxes e incentivos para Empresas de Reducida Dimensión (ERD)",
          "en": "Tax perks and incentives for Small Business Entities (ERD)"
        }
      },
      {
        "articleId": "discapacidad-info",
        "icon": "♿",
        "text": {
          "es": "¿Qué deducciones y bonificaciones existen por discapacidad?",
          "ca": "Quines deduccions i bonificacions hi ha per discapacitat?",
          "eu": "Zein kenkari eta hobari daude desgaitasunagatik?",
          "gl": "Que deducións e bonificacións existen por discapacidade?",
          "en": "What tax deductions exist for disability and social inclusion?"
        }
      },
      {
        "articleId": "regla-prorrata",
        "icon": "⚖️",
        "text": {
          "es": "¿Cómo funciona la Regla de la Prorrata en actividades con IVA mixto?",
          "ca": "Com funciona la Regla de la Prorrata en activitats amb IVA mixt?",
          "eu": "Nola dabil Prorrata Araua BEZ mistoko jardueretan?",
          "gl": "Como funciona a Regra da Prorrata en actividades con IVE mixto?",
          "en": "How does the Pro-Rata rule work for mixed-VAT activities?"
        }
      },
      {
        "articleId": "tarifa-hora-minima-viable",
        "icon": "⏱️",
        "text": {
          "es": "¿Cómo calcular mi tarifa hora mínima viable para no perder dinero?",
          "ca": "Com calcular la meva tarifa hora mínima viable per no perdre diners?",
          "eu": "Nola kalkulatu nire orduko gutxieneko tarifa bideragarria dirurik ez galtzeko?",
          "gl": "Como calcular a miña tarifa hora mínima viable para non perder diñeiro?",
          "en": "How to calculate my minimum viable hourly rate to avoid losses?"
        }
      }
    ]
  },
  "patrimonio": {
    "badge": {
      "es": "💡 Preguntas útiles en Patrimonio y Activos:",
      "ca": "💡 Preguntes útils en Patrimoni i Actius:",
      "eu": "💡 Galdera lagungarriak Ondarean eta Aktiboetan:",
      "gl": "💡 Preguntas útiles en Patrimonio e Activos:",
      "en": "💡 Helpful questions in Wealth & Assets:"
    },
    "subtitle": {
      "es": "Asistente en Patrimonio y Activos",
      "ca": "Assistent en Patrimoni i Actius",
      "eu": "Laguntzailea Ondarean",
      "gl": "Asistente en Patrimonio e Activos",
      "en": "Assistant in Assets & Wealth"
    },
    "questions": [
      {
        "articleId": "bienes-inversion",
        "icon": "💻",
        "text": {
          "es": "¿Cómo calcular la amortización anual de mis equipos?",
          "ca": "Com calcular l'amortització anual dels meus equips?",
          "eu": "Nola kalkulatu nire ekipoen urteko amortizazioa?",
          "gl": "Como calcular a amortización anual dos meus equipos?",
          "en": "How to calculate annual amortization of equipment?"
        }
      },
      {
        "articleId": "fisc-patrimonio",
        "icon": "🏦",
        "text": {
          "es": "¿Cómo tributan los inmuebles y activos en el IRPF/Patrimonio?",
          "ca": "Com tributen els immobles i actius a l'IRPF/Patrimoni?",
          "eu": "Nola zergapetzen dira higiezinak eta aktiboak PFEZ/Ondarean?",
          "gl": "Como tributan os inmobles e activos no IRPF/Patrimonio?",
          "en": "How do properties and assets get taxed under income tax?"
        }
      },
      {
        "articleId": "fisc-pension",
        "icon": "🛡️",
        "text": {
          "es": "¿Cuánto puedo desgravar por aportar a planes de pensiones?",
          "ca": "Quant puc desgravar per aportar a plans de pensions?",
          "eu": "Zenbat kendu dezaket pentsio planetara ekarpenak egiteagatik?",
          "gl": "Canto podo desgravar por achegar a plans de pensións?",
          "en": "How much can I deduct for contributions to pension plans?"
        }
      },
      {
        "articleId": "fiscal-ric",
        "icon": "🌴",
        "text": {
          "es": "¿Cómo funciona la Reserva para Inversiones en Canarias (RIC)?",
          "ca": "Com funciona la Reserva per a Inversions a Canàries (RIC)?",
          "eu": "Nola funtzionatzen du Kanarietako Inbertsio Erreserbak (RIC)?",
          "gl": "Como funciona a Reserva para Inversións en Canarias (RIC)?",
          "en": "How does the Canary Islands Investment Reserve (RIC) work?"
        }
      }
    ]
  },
  "configuracion": {
    "badge": {
      "es": "💡 Preguntas útiles en Configuración:",
      "ca": "💡 Preguntes útils en Configuració:",
      "eu": "💡 Galdera lagungarriak Konfigurazioan:",
      "gl": "💡 Preguntas útiles en Configuración:",
      "en": "💡 Helpful questions in Settings:"
    },
    "subtitle": {
      "es": "Asistente en Configuración",
      "ca": "Assistent en Configuració",
      "eu": "Laguntzailea Konfigurazioan",
      "gl": "Asistente en Configuración",
      "en": "Assistant in Settings"
    },
    "questions": [
      {
        "articleId": "guia-configurar-ia-escaner-tickets",
        "icon": "🧭",
        "text": {
          "es": "Guía: Activar gratis Google Gemini (BYOK) o Ollama local en 1 minuto",
          "ca": "Guia: Activar gratis Google Gemini (BYOK) o Ollama local en 1 minut",
          "eu": "Gida: Aktibatu doan Google Gemini (BYOK) edo Ollama lokala minutu 1ean",
          "gl": "Guía: Activar gratis Google Gemini (BYOK) ou Ollama local nun minuto",
          "en": "Guide: Set up free Google Gemini (BYOK) or offline Ollama in 1 min"
        }
      },
      {
        "articleId": "guia-sincronizacion-pc-movil-backups",
        "icon": "🧭",
        "text": {
          "es": "Guía: Conectar PC ↔ Móvil con Drive cifrado y fusionar conflictos",
          "ca": "Guia: Connectar PC ↔ Mòbil amb Drive xifrat i fusionar conflictes",
          "eu": "Gida: Konektatu PC ↔ Mugikorra Drive zifratuarekin eta bateratu",
          "gl": "Guía: Conectar PC ↔ Móbil con Drive cifrado e fusionar conflitos",
          "en": "Guide: Sync PC ↔ Phone via encrypted Drive & smart conflict merge"
        }
      },
      {
        "articleId": "local-first",
        "icon": "🔒",
        "text": {
          "es": "¿Por qué Autogest es 100% privado y sin servidores externos?",
          "ca": "Per què Autogest és 100% privat i sense servidors externs?",
          "eu": "Zergatik da Autogest %100 pribatua eta kanpoko zerbitzaririk gabe?",
          "gl": "Por que Autogest é 100% privado e sen servidores externos?",
          "en": "Why is Autogest 100% private with no external servers?"
        }
      },
      {
        "articleId": "backups-seguridad",
        "icon": "💾",
        "text": {
          "es": "¿Cómo programar copias de seguridad cifradas automáticas?",
          "ca": "Com programar còpies de seguretat xifrades automàtiques?",
          "eu": "Nola programatu segurtasun kopia enkriptatu automatikoak?",
          "gl": "Como programar copias de seguridade cifradas automáticas?",
          "en": "How to schedule encrypted automatic backups?"
        }
      },
      {
        "articleId": "sincronizacion-nube",
        "icon": "☁️",
        "text": {
          "es": "¿Cómo sincronizar mis empresas entre mi móvil y ordenador?",
          "ca": "Com sincronitzar les meves empreses entre mòbil i ordinador?",
          "eu": "Nola sinkronizatu nire enpresak mugikorraren eta ordenagailuaren artean?",
          "gl": "Como sincronizar as miñas empresas entre o móbil e o ordenador?",
          "en": "How to sync my company records between phone and PC?"
        }
      },
      {
        "articleId": "help-config-reta",
        "icon": "🛡️",
        "text": {
          "es": "¿Cómo calcular mi cuota de autónomos RETA según ingresos?",
          "ca": "Com calcular la meva quota d'autònoms RETA segons ingressos?",
          "eu": "Nola kalkulatu nire RETA autonomo kuota sarreren arabera?",
          "gl": "Como calcular a miña cota de autónomos RETA segundo ingresos?",
          "en": "How to calculate RETA freelancer monthly fee by income?"
        }
      },
      {
        "articleId": "buzon-oportunidades",
        "icon": "🎁",
        "text": {
          "es": "¿Dónde ver subvenciones y ayudas activas para mi actividad?",
          "ca": "On veure subvencions i ajuts actius per a la meva activitat?",
          "eu": "Non ikusi nire jarduerarako dirulaguntza eta laguntza aktiboak?",
          "gl": "Onde ver subvencións e axudas activas para a miña actividade?",
          "en": "Where to find active grants & subsidies for my business?"
        }
      },
      {
        "articleId": "backups-seguridad",
        "icon": "💾",
        "text": {
          "es": "¿Cómo abrir y consultar mis datos con el visor autónomo del backup?",
          "ca": "Com obrir i consultar les meves dades amb el visor autònom del backup?",
          "eu": "Nola ireki eta kontsultatu datuak segurtasun-kopiaren ikusgailu autonomoarekin?",
          "gl": "Como abrir e consultar os meus datos co visor autónomo da copia?",
          "en": "How to inspect business records using the standalone backup viewer?"
        }
      },
      {
        "articleId": "sincronizacion-nube",
        "icon": "☁️",
        "text": {
          "es": "¿Cómo funciona la fusión inteligente si hay conflictos de sincronización?",
          "ca": "Com funciona la fusió intel·ligent si hi ha conflictes de sincronització?",
          "eu": "Nola dabil bateratze adimentsua sinkronizazio-gatazkak daudenean?",
          "gl": "Como funciona a fusión intelixente se hai conflitos de sincronización?",
          "en": "How does smart merge work when synchronization conflicts occur?"
        }
      },
      {
        "articleId": "deduccion-maternidad-familias",
        "icon": "👶",
        "text": {
          "es": "¿Cómo deducir la maternidad (1.200 €) y gastos de guardería en el IRPF?",
          "ca": "Com deduir la maternitat (1.200 €) i despeses d'escola bressol a l'IRPF?",
          "eu": "Nola kendu amatasuna (1.200 €) eta haurreskola gastuak PFEZean?",
          "gl": "Como deducir a maternidade (1.200 €) e gastos de gardaría no IRPF?",
          "en": "How to claim maternity (€1,200) and daycare allowances on tax returns?"
        }
      }
    ]
  },
  "wikia": {
    "badge": {
      "es": "💡 Preguntas frecuentes de la Wikia:",
      "ca": "💡 Preguntes freqüents de la Wikia:",
      "eu": "💡 Wikiaren ohiko galderak:",
      "gl": "💡 Preguntas frecuentes da Wikia:",
      "en": "💡 Wikia Knowledge Base FAQs:"
    },
    "subtitle": {
      "es": "Centro de Conocimiento Fiscal",
      "ca": "Centre de Coneixement Fiscal",
      "eu": "Zerga Ezagutza Gunea",
      "gl": "Centro de Coñecemento Fiscal",
      "en": "Tax Knowledge Center"
    },
    "questions": [
      {
        "articleId": "guia-editor-documentos",
        "icon": "🧭",
        "text": {
          "es": "Guía de Uso: Dominar presupuestos, facturas, sub-partidas y sumatorio",
          "ca": "Guia d'Ús: Dominar pressupostos, factures, sub-partides i sumatori",
          "eu": "Erabilera Gida: Aurrekontuak, fakturak eta zuzeneko batuketa",
          "gl": "Guía de Uso: Dominar orzamentos, facturas, sub-partidas e sumatorio",
          "en": "User Guide: Master quotes, invoices, sub-items & live totals"
        }
      },
      {
        "articleId": "guia-ciclo-presupuesto-anticipo-factura",
        "icon": "🧭",
        "text": {
          "es": "Guía de Uso: Presupuestos, anticipos con IVA y factura final",
          "ca": "Guia d'Ús: Pressupostos, bestretes amb IVA i factura final",
          "eu": "Erabilera Gida: Aurrekontuak, aurrerakinak eta azken faktura",
          "gl": "Guía de Uso: Orzamentos, anticipos con IVE e factura final",
          "en": "User Guide: Quotes, upfront VAT deposits & final billing"
        }
      },
      {
        "articleId": "local-first",
        "icon": "🔍",
        "text": {
          "es": "¿Cómo funciona la búsqueda inteligente y los sinónimos?",
          "ca": "Com funciona la cerca intel·ligent i els sinònims?",
          "eu": "Nola funtzionatzen du bilaketa adimendunak eta sinonimoek?",
          "gl": "Como funciona a busca intelixente e os sinónimos?",
          "en": "How does intelligent natural search and synonyms work?"
        }
      },
      {
        "articleId": "verifactu",
        "icon": "🛡️",
        "text": {
          "es": "Guía completa del sistema VeriFactu y factura electrónica",
          "ca": "Guia completa del sistema VeriFactu i factura electrònica",
          "eu": "VeriFactu sistemaren eta faktura elektronikoaren gida osoa",
          "gl": "Guía completa do sistema VeriFactu e factura electrónica",
          "en": "Complete guide to VeriFactu compliance & e-invoicing"
        }
      },
      {
        "articleId": "gastos-deducibles",
        "icon": "🧾",
        "text": {
          "es": "Guía completa de gastos deducibles para autónomos",
          "ca": "Guia completa de despeses deduïbles per a autònoms",
          "eu": "Autonomoentzako gastu kengarrien gida osoa",
          "gl": "Guía completa de gastos deducibles para autónomos",
          "en": "Complete deductible expense optimization guide"
        }
      }
    ]
  },
  "wizard": {
    "badge": {
      "es": "💡 Preguntas útiles para empezar:",
      "ca": "💡 Preguntes útils per començar:",
      "eu": "💡 Hasteko galdera lagungarriak:",
      "gl": "💡 Preguntas útiles para comezar:",
      "en": "💡 Helpful questions to get started:"
    },
    "subtitle": {
      "es": "Asistente de Configuración Inicial",
      "ca": "Assistent de Configuració Inicial",
      "eu": "Hasierako Konfigurazio Laguntzailea",
      "gl": "Asistente de Configuración Inicial",
      "en": "Initial Setup Assistant"
    },
    "questions": [
      {
        "articleId": "guia-editor-documentos",
        "icon": "🧭",
        "text": {
          "es": "Tutorial inicial: Cómo crear tu primer presupuesto o factura en 1 minuto",
          "ca": "Tutorial inicial: Com crear el teu primer pressupost o factura en 1 minut",
          "eu": "Hasierako tutoriala: Zure lehen aurrekontua edo faktura minutu 1ean",
          "gl": "Titorial inicial: Como crear o teu primeiro orzamento ou factura nun minuto",
          "en": "Quick tutorial: How to issue your first quote or invoice in 1 min"
        }
      },
      {
        "articleId": "local-first",
        "icon": "🔒",
        "text": {
          "es": "¿Están mis datos fiscales y facturas 100% seguros aquí?",
          "ca": "Estan les meves dades fiscals i factures 100% segures aquí?",
          "eu": "Nire zerga datuak eta fakturak %100 seguru daude hemen?",
          "gl": "Están os meus datos fiscais e facturas 100% seguros aquí?",
          "en": "Are my tax records and invoices 100% safe and local here?"
        }
      },
      {
        "articleId": "help-iae_info",
        "icon": "📋",
        "text": {
          "es": "¿Qué es el Epígrafe IAE y cómo elegir el correcto?",
          "ca": "Què és l'Epígraf IAE i com triar el correcte?",
          "eu": "Zer da JEZ Epigrafea eta nola aukeratu egokia?",
          "gl": "Que é o Epígrafe IAE e como elixir o correcto?",
          "en": "What is the IAE Code and how to choose the right one?"
        }
      },
      {
        "articleId": "retencion-irpf",
        "icon": "💶",
        "text": {
          "es": "¿Qué IRPF debo aplicar al empezar (7% primeros 3 años vs 15%)?",
          "ca": "Quin IRPF he d'aplicar en començar (7% primers 3 anys vs 15%)?",
          "eu": "Zein PFEZ aplikatu behar dut hastean (lehen 3 urteetan %7 vs %15)?",
          "gl": "Que IRPF debo aplicar ao comezar (7% primeiros 3 anos vs 15%)?",
          "en": "What withholding tax rate to use (7% for first 3 years vs 15%)?"
        }
      },
      {
        "articleId": "verifactu",
        "icon": "🛡️",
        "text": {
          "es": "¿Cómo cumple Autogest con la normativa antifraude VeriFactu?",
          "ca": "Com compleix Autogest amb la normativa antifrau VeriFactu?",
          "eu": "Nola betetzen du Autogestek VeriFactu iruzurraren aurkako araudia?",
          "gl": "Como cumpre Autogest coa normativa antifraude VeriFactu?",
          "en": "How does Autogest comply with VeriFactu anti-fraud law?"
        }
      }
    ]
  },
  "oportunidades": {
    "badge": {
      "es": "💡 Preguntas sobre Subvenciones y Ayudas:",
      "ca": "💡 Preguntes sobre Subvencions i Ajuts:",
      "eu": "💡 Dirulaguntzen inguruko galderak:",
      "gl": "💡 Preguntas sobre Subvencións e Axudas:",
      "en": "💡 Grants & Subsidies questions:"
    },
    "subtitle": {
      "es": "Asistente en Ayudas Públicas",
      "ca": "Assistent en Ajuts Públics",
      "eu": "Laguntza Publikoen Laguntzailea",
      "gl": "Asistente en Axudas Públicas",
      "en": "Assistant in Public Grants"
    },
    "questions": [
      {
        "articleId": "buzon-oportunidades",
        "icon": "🎁",
        "text": {
          "es": "¿Cómo funciona la búsqueda de ayudas con privacidad Zero-Knowledge?",
          "ca": "Com funciona la cerca d'ajuts amb privadesa Zero-Knowledge?",
          "eu": "Nola dabil laguntzen bilaketa Zero-Knowledge pribatutasunarekin?",
          "gl": "Como funciona a busca de axudas con privacidade Zero-Knowledge?",
          "en": "How does Zero-Knowledge grant matching protect my data?"
        }
      },
      {
        "articleId": "fiscal-erd",
        "icon": "🏢",
        "text": {
          "es": "Bonificaciones y cuotas reducidas para nuevos autónomos",
          "ca": "Bonificacions i quotes reduïdes per a nous autònoms",
          "eu": "Hobariak eta kuota murriztuak autonomo berrientzat",
          "gl": "Bonificacións e cotas reducidas para novos autónomos",
          "en": "Subsidies and flat fee discounts for new entrepreneurs"
        }
      },
      {
        "articleId": "discapacidad-info",
        "icon": "♿",
        "text": {
          "es": "Incentivos a la contratación y deducciones por discapacidad",
          "ca": "Incentius a la contractació i deduccions per discapacitat",
          "eu": "Kontrataziorako pizgarriak eta desgaitasunagatik kenkariak",
          "gl": "Incentivos á contratación e deducións por discapacidade",
          "en": "Hiring incentives and disability tax credits"
        }
      }
    ]
  }
};

let currentFloatingArticle = null;

// ==========================================
// CONTROLADOR DE APERTURA / CIERRE
// ==========================================

function toggleFloatingHelp(forceState) {
  const hub = document.getElementById('floating-help-hub');
  const fab = document.getElementById('floating-help-btn');
  if (!hub || !fab) return;

  const isOpening = (typeof forceState === 'boolean') ? forceState : !hub.classList.contains('active');

  if (isOpening) {
    hub.classList.add('active');
    fab.classList.add('open');
    updateFloatingHelpContext();
    const searchInput = document.getElementById('floating-help-search');
    if (searchInput) {
      setTimeout(() => searchInput.focus(), 150);
    }
  } else {
    hub.classList.remove('active');
    fab.classList.remove('open');
  }
}

function getWikiArticles() {
  if (typeof WIKI_DATA === 'undefined') return [];
  const lang = (typeof currentLang !== 'undefined' && currentLang) ? currentLang : 'es';
  if (Array.isArray(WIKI_DATA)) return WIKI_DATA;
  if (WIKI_DATA[lang] && Array.isArray(WIKI_DATA[lang])) return WIKI_DATA[lang];
  if (WIKI_DATA['es'] && Array.isArray(WIKI_DATA['es'])) return WIKI_DATA['es'];
  return [];
}

// ==========================================
// DETECCIÓN PRECISA DE PANTALLA Y CONTEXTO
// ==========================================

function detectCurrentScreenContext() {
  // 1. PRIORIDAD MÁXIMA: Modales, diálogos y vistas de superposición (Overlays)
  const isModalOpen = (id) => {
    const el = document.getElementById(id);
    if (!el) return false;
    return el.classList.contains('active') || el.classList.contains('v2-open') || (el.style.display !== 'none' && el.style.display !== '');
  };

  // 1.0 Modales operativos de flujo guiado
  if (isModalOpen('modal-registrar-anticipo') || isModalOpen('modal-art80-recovery') || isModalOpen('modal-rectify-assistant')) {
    return 'ventas-historial';
  }
  if (isModalOpen('modal-sync-conflict')) {
    return 'configuracion';
  }

  // 1.1. Editor de Factura, Albarán o Presupuesto (modal o vista activa)
  const viewEditor = document.getElementById('view-editor');
  if (viewEditor && (viewEditor.classList.contains('active') || viewEditor.classList.contains('v2-open') || (viewEditor.style.display && viewEditor.style.display !== 'none'))) {
    if (typeof currentDocMode !== 'undefined') {
      if (currentDocMode === 'albaran') return 'editor-albaran';
      if (currentDocMode === 'presupuesto') return 'editor-presupuesto';
    }
    const albNumInput = document.getElementById('f-num-alb');
    if (albNumInput && albNumInput.parentElement && albNumInput.parentElement.style.display !== 'none' && albNumInput.parentElement.style.display !== '') {
      return 'editor-albaran';
    }
    const presNumInput = document.getElementById('f-num-pres');
    if (presNumInput && presNumInput.parentElement && presNumInput.parentElement.style.display !== 'none' && presNumInput.parentElement.style.display !== '') {
      return 'editor-presupuesto';
    }
    const subTitleEl = document.getElementById('header-subtitle');
    if (subTitleEl) {
      const subLower = subTitleEl.textContent.toLowerCase();
      if (subLower.includes('albar')) return 'editor-albaran';
      if (subLower.includes('presup') || subTitleEl.getAttribute('data-i18n') === 'header_editing_budget') {
        return 'editor-presupuesto';
      }
    }
    return 'editor-factura';
  }

  // 1.2. Wizard / Onboarding / Selección de perfil
  if (isModalOpen('view-profile-wizard') || isModalOpen('view-onboarding') || isModalOpen('view-profile-selection')) {
    return 'wizard';
  }

  // 1.3. Modales emergentes específicos
  if (isModalOpen('modal-oportunidades')) return 'oportunidades';
  if (isModalOpen('modal-crm-cliente') || isModalOpen('modal-cliente')) return 'crm';
  if (isModalOpen('modal-producto')) return 'ventas-productos';
  if (isModalOpen('modal-contrato')) return 'ventas-contratos';
  if (isModalOpen('modal-gasto') || isModalOpen('modal-expense')) return 'gastos';

  // 2. ENRUTAMIENTO V2: Hubs y Subtabs
  const currentV2Hub = (typeof window !== 'undefined' && window.activeV2Hub) ? window.activeV2Hub : (typeof activeV2Hub !== 'undefined' ? activeV2Hub : null);
  const currentV2SubTabs = (typeof window !== 'undefined' && window.activeV2SubTabs) ? window.activeV2SubTabs : (typeof activeV2SubTabs !== 'undefined' ? activeV2SubTabs : {});

  if (currentV2Hub) {
    if (currentV2Hub === 'hub-inicio') return 'menu';

    if (currentV2Hub === 'hub-ventas') {
      const sub = currentV2SubTabs['hub-ventas'] || '';
      if (sub === 'ventas-crm') return 'crm';
      if (sub === 'ventas-productos') return 'ventas-productos';
      if (sub === 'ventas-contratos') return 'ventas-contratos';
      return 'ventas-historial';
    }

    if (currentV2Hub === 'hub-gastos') {
      const sub = currentV2SubTabs['hub-gastos'] || '';
      if (sub === 'gastos-pagar') return 'gastos-pagar';
      if (sub === 'gastos-fijos') return 'gastos';
      return 'gastos';
    }

    if (currentV2Hub === 'hub-crm') {
      const sub = currentV2SubTabs['hub-crm'] || '';
      if (sub === 'crm-analitica') return 'crm-analitica';
      if (sub === 'crm-proveedores') return 'crm-proveedores';
      return 'crm';
    }

    if (currentV2Hub === 'hub-fiscal') {
      const sub = currentV2SubTabs['hub-fiscal'] || '';
      if (sub === 'fiscal-renta') return 'fiscal-renta';
      if (sub === 'fiscal-planificador') return 'fiscal-planificador';
      if (sub === 'fiscal-beneficios') return 'fiscal-beneficios';
      if (sub === 'fiscal-patrimonio') return 'patrimonio';
      const prof = typeof getProfile === 'function' ? getProfile() : {};
      if (prof && (prof.entityType === 'jubilado' || prof.entityType === 'personal') && !sub) {
        return 'fiscal-renta';
      }
      return 'fiscal';
    }

    if (currentV2Hub === 'hub-ajustes') {
      const sub = currentV2SubTabs['hub-ajustes'] || '';
      const wikiaTab = document.getElementById('cfg-tab-wikia');
      if (sub === 'ajustes-wikia' || (wikiaTab && wikiaTab.classList.contains('active'))) return 'wikia';
      return 'configuracion';
    }
  }

  // 3. COMPATIBILIDAD V1 / CONTENEDORES DOM
  const activeView = document.querySelector('.view-container.active') || document.querySelector('.v2-hub-view.active');
  const activeViewId = activeView ? activeView.id : 'view-menu';

  if (activeViewId === 'view-gastos' || activeViewId === 'view-hub-gastos') return 'gastos';
  if (activeViewId === 'view-fiscal' || activeViewId === 'view-contabilidad' || activeViewId === 'view-taxes' || activeViewId === 'view-hub-fiscal') return 'fiscal';
  if (activeViewId === 'view-crm') return 'crm';
  if (activeViewId === 'view-contratos') return 'ventas-contratos';
  if (activeViewId === 'view-productos') return 'ventas-productos';
  if (activeViewId === 'view-patrimonio' || activeViewId === 'view-beneficios') return 'patrimonio';
  if (activeViewId === 'view-configuracion' || activeViewId === 'view-hub-ajustes') return 'configuracion';
  if (activeViewId === 'view-wikia') return 'wikia';
  if (activeViewId === 'view-historial' || activeViewId === 'view-exportaciones' || activeViewId === 'view-hub-ventas') return 'ventas-historial';

  return 'menu';
}

// ==========================================
// CONSEJO O ALERTA PROACTIVA INTELIGENTE
// ==========================================

function getProactiveSmartTip(lang) {
  const now = new Date();
  const month = now.getMonth(); // 0-indexed: 0=Jan, 3=Apr, 6=Jul, 9=Oct
  const date = now.getDate();

  // 1. Alerta de Cierre Fiscal Trimestral en España (Abril, Julio, Octubre, Enero)
  const isQuarterDeadlineMonth = [0, 3, 6, 9].includes(month) && date <= 20;
  const isQuarterApproaching = [2, 5, 8, 11].includes(month) && date >= 20;

  if (isQuarterDeadlineMonth || isQuarterApproaching) {
    const quarterNames = { 0: 'Q4 (Anual)', 3: 'Q1', 6: 'Q2', 9: 'Q3', 2: 'Q1', 5: 'Q2', 8: 'Q3', 11: 'Q4' };
    const qName = quarterNames[month] || 'Trimestre';
    const texts = {
      es: `Cierre del ${qName}: Revisa tus borradores del Modelo 303 y 130 antes del día 20.`,
      ca: `Tancament del ${qName}: Revisa els teus esborranys del Model 303 i 130 abans del dia 20.`,
      eu: `${qName} itxiera: Begiratu zure 303 eta 130 Ereduen zirriborroak hilaren 20a baino lehen.`,
      gl: `Peche do ${qName}: Revisa os teus borradores do Modelo 303 e 130 antes do día 20.`,
      en: `${qName} Tax Settlement: Review your Form 303 & 130 drafts before the 20th.`
    };
    return {
      articleId: 'modelo-303',
      icon: '🏛️',
      badge: '⚡ ' + (lang === 'en' ? 'FISCAL ALERT' : 'ALERTA FISCAL'),
      text: texts[lang] || texts['es']
    };
  }

  return null;
}

// ==========================================
// ACTUALIZACIÓN DE SUGERENCIAS SEGÚN PANTALLA
// ==========================================

function updateFloatingHelpContext(forcedContext) {
  const chipsContainer = document.getElementById('floating-help-context-chips');
  if (!chipsContainer) return;

  const lang = (typeof currentLang !== 'undefined' && currentLang) ? currentLang : 'es';
  const ctxKey = forcedContext || detectCurrentScreenContext();
  const config = CONTEXT_CONFIG[ctxKey] || CONTEXT_CONFIG['menu'];

  // Actualizar etiqueta del encabezado de sugerencias
  const sectionLabel = document.querySelector('#floating-help-context-section .floating-help-section-label');
  if (sectionLabel && config.badge) {
    sectionLabel.textContent = config.badge[lang] || config.badge['es'] || '💡 Preguntas sugeridas para esta pantalla:';
  }

  // Actualizar subtítulo en la cabecera del Asistente
  const subTitleEl = document.querySelector('#floating-help-hub [data-i18n="assistant_subtitle"]');
  if (subTitleEl && config.subtitle) {
    subTitleEl.textContent = config.subtitle[lang] || config.subtitle['es'] || 'Dudas contables, fiscales y guías';
  }

  let html = '';

  // Inyectar Consejo Proactivo Inteligente si aplica
  const proactiveTip = getProactiveSmartTip(lang);
  if (proactiveTip) {
    html += `
      <button type="button" class="floating-question-card floating-proactive-card" onclick="openFloatingHelpArticle('${proactiveTip.articleId}')" title="${escapeHtml(proactiveTip.text)}" style="background: rgba(54, 122, 161, 0.12); border: 1.5px solid var(--primary); margin-bottom: 6px;">
        <span class="floating-q-icon">${proactiveTip.icon}</span>
        <div style="flex:1; display:flex; flex-direction:column; gap:2px;">
          <span style="font-size:9.5px; font-weight:800; color:var(--primary); text-transform:uppercase; letter-spacing:0.5px;">${escapeHtml(proactiveTip.badge)}</span>
          <span class="floating-q-text" style="font-weight:700;">${escapeHtml(proactiveTip.text)}</span>
        </div>
        <span class="floating-q-arrow">➔</span>
      </button>
    `;
  }

  // Renderizar tarjetas de preguntas contextuales
  config.questions.forEach(q => {
    const qText = q.text[lang] || q.text['es'];
    html += `
      <button type="button" class="floating-question-card" onclick="openFloatingHelpArticle('${q.articleId}')" title="${escapeHtml(qText)}">
        <span class="floating-q-icon">${q.icon}</span>
        <span class="floating-q-text">${escapeHtml(qText)}</span>
        <span class="floating-q-arrow">➔</span>
      </button>
    `;
  });

  chipsContainer.innerHTML = html;
}

// ==========================================
// MOTOR DE BÚSQUEDA INTELIGENTE EN LENGUAJE NATURAL
// ==========================================

const STOP_WORDS = new Set([
  'de', 'la', 'el', 'en', 'y', 'a', 'los', 'del', 'se', 'las', 'por', 'un', 'para', 'con', 'no', 'una', 
  'su', 'al', 'lo', 'como', 'mas', 'pero', 'sus', 'le', 'ya', 'o', 'este', 'si', 'porque', 'esta', 
  'entre', 'cuando', 'muy', 'sin', 'sobre', 'tambien', 'me', 'hasta', 'hay', 'donde', 'quien', 'desde', 
  'todo', 'nos', 'durante', 'todos', 'uno', 'les', 'ni', 'contra', 'otros', 'ese', 'eso', 'ante', 
  'ellos', 'e', 'esto', 'mi', 'mis', 'antes', 'algunos', 'que', 'unos', 'yo', 'otro', 'otras', 'otra', 
  'tanto', 'esa', 'estos', 'mucho', 'quienes', 'nada', 'muchos', 'cual', 'sea', 'poco', 'ella', 'estar', 
  'estas', 'algunas', 'algo', 'nosotros', 'tu', 'tus', 'te', 'ti'
]);

function normalizeText(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Quitar acentos
    .replace(/[^a-z0-9\s%]/g, ' ')
    .trim();
}

function stemWord(w) {
  if (!w || w.length <= 4) return w;
  return w
    .replace(/(es|as|os|is|an|en|on)$/, '')
    .replace(/(a|e|i|o|u|s)$/, '');
}

function searchSmartHelp(rawQuery) {
  const query = normalizeText(rawQuery);
  if (!query) return [];

  // Extraer tokens útiles ignorando palabras vacías (stopwords)
  const rawTokens = query.split(/\s+/).filter(t => t.length >= 2);
  const tokens = rawTokens.filter(t => !STOP_WORDS.has(t));
  const effectiveTokens = tokens.length > 0 ? tokens : rawTokens;
  if (effectiveTokens.length === 0) return [];

  // Expandir tokens con diccionario de sinónimos
  const expandedTerms = new Set(effectiveTokens);
  for (const token of effectiveTokens) {
    const stemToken = stemWord(token);
    for (const [key, synonyms] of Object.entries(SYNONYM_DICTIONARY)) {
      if (key === token || stemWord(key) === stemToken || synonyms.includes(token) || synonyms.some(s => stemWord(s) === stemToken)) {
        expandedTerms.add(key);
        synonyms.forEach(s => expandedTerms.add(s));
      }
    }
  }

  const articles = getWikiArticles();
  if (articles.length === 0) return [];

  // Calcular especificidad de cada token (IDF simple)
  const tokenWeights = {};
  for (const term of effectiveTokens) {
    let count = 0;
    const stem = stemWord(term);
    for (const art of articles) {
      const allText = (art.title + ' ' + (art.summary || '') + ' ' + (art.tags || []).join(' ')).toLowerCase();
      if (allText.includes(term) || (stem.length > 3 && allText.includes(stem))) count++;
    }
    tokenWeights[term] = count <= 3 ? 3.0 : (count <= 8 ? 2.0 : 1.0);
  }

  const scoredResults = [];

  for (const art of articles) {
    let score = 0;
    const idNorm = normalizeText(art.id || '');
    const titleNorm = normalizeText(art.title || '');
    const summaryNorm = normalizeText(art.summary || '');
    const tagsNorm = Array.isArray(art.tags) ? art.tags.map(t => normalizeText(t)).join(' ') : '';
    const contentNorm = normalizeText(art.content || '');

    // 1. Coincidencia de la frase completa
    if (titleNorm.includes(query)) score += 40;
    if (summaryNorm.includes(query)) score += 20;

    // 2. Coincidencia por términos directos ponderados por especificidad
    for (const term of effectiveTokens) {
      const w = tokenWeights[term] || 1.0;
      const stem = stemWord(term);
      if (idNorm.includes(term) || (stem.length > 3 && idNorm.includes(stem))) score += 20 * w;
      if (titleNorm.includes(term) || (stem.length > 3 && titleNorm.includes(stem))) score += 18 * w;
      if (tagsNorm.includes(term) || (stem.length > 3 && tagsNorm.includes(stem))) score += 15 * w;
      if (summaryNorm.includes(term)) score += 8 * w;
      if (contentNorm.includes(term)) score += 2 * w;
    }

    // 3. Coincidencia por sinónimos expandidos
    for (const term of expandedTerms) {
      if (!effectiveTokens.includes(term)) {
        const stem = stemWord(term);
        if (idNorm.includes(term) || (stem.length > 3 && idNorm.includes(stem))) score += 24;
        if (titleNorm.includes(term) || (stem.length > 3 && titleNorm.includes(stem))) score += 22;
        if (tagsNorm.includes(term) || (stem.length > 3 && tagsNorm.includes(stem))) score += 20;
        if (summaryNorm.includes(term)) score += 8;
      }
    }

    if (score > 0) {
      scoredResults.push({ article: art, score });
    }
  }

  // Ordenar por relevancia descendente
  scoredResults.sort((a, b) => b.score - a.score);
  return scoredResults.slice(0, 8).map(r => r.article);
}

// ==========================================
// RENDERIZADO DE RESULTADOS DE BÚSQUEDA
// ==========================================

function handleFloatingHelpSearchInput(val) {
  const clearBtn = document.getElementById('floating-help-clear-btn');
  const resultsContainer = document.getElementById('floating-help-results');
  const contextSection = document.getElementById('floating-help-context-section');
  const articleView = document.getElementById('floating-help-article-view');

  if (articleView) articleView.style.display = 'none';

  if (clearBtn) {
    clearBtn.style.display = val ? 'flex' : 'none';
  }

  if (!val.trim()) {
    if (contextSection) contextSection.style.display = 'block';
    if (resultsContainer) resultsContainer.innerHTML = '';
    return;
  }

  if (contextSection) contextSection.style.display = 'none';

  const matches = searchSmartHelp(val);

  if (matches.length === 0) {
    if (resultsContainer) {
      resultsContainer.innerHTML = `
        <div style="text-align:center; padding:24px 16px; color:var(--text-dim);">
          <span style="font-size:28px; display:block; margin-bottom:8px;">🔍</span>
          <strong style="display:block; font-size:13px; color:var(--text-main); margin-bottom:4px;" data-i18n="assistant_no_results">Sin resultados exactos</strong>
          <span style="font-size:11.5px; line-height:1.4;">Prueba buscando palabras como <em>"gasolina", "IRPF", "303", "factura" o "Europa"</em>.</span>
        </div>`;
    }
    return;
  }

  let html = `<div style="display:flex; flex-direction:column; gap:8px; padding-bottom:8px;">`;
  matches.forEach(art => {
    const categoryBadge = getCategoryEmoji(art.category);
    html += `
      <div class="floating-result-card" onclick="openFloatingHelpArticle('${art.id}')">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px;">
          <span class="floating-result-badge">${categoryBadge} ${escapeHtml(art.category.toUpperCase())}</span>
          <span style="font-size:11px; color:var(--primary); font-weight:700;">Leer ➔</span>
        </div>
        <strong class="floating-result-title">${escapeHtml(art.title)}</strong>
        <p class="floating-result-desc">${escapeHtml(art.summary || '')}</p>
      </div>`;
  });
  html += `</div>`;

  if (resultsContainer) resultsContainer.innerHTML = html;
}

function clearFloatingHelpSearch() {
  const input = document.getElementById('floating-help-search');
  if (input) {
    input.value = '';
    handleFloatingHelpSearchInput('');
    input.focus();
  }
}

function getCategoryEmoji(cat) {
  switch (cat) {
    case 'guia': return '🧭';
    case 'fiscal': return '🏛️';
    case 'facturacion': return '✍️';
    case 'gastos': return '💸';
    case 'app': return '📱';
    case 'optimizacion':
    case 'ahorro': return '💡';
    case 'contratos': return '📑';
    case 'finanzas': return '💰';
    default: return '📖';
  }
}

// ==========================================
// VISOR RÁPIDO DE ARTÍCULO EN EL HELP HUB
// ==========================================

function openFloatingHelpArticle(articleId) {
  const articles = getWikiArticles();
  const art = articles.find(a => a.id === articleId);
  if (!art) return;

  currentFloatingArticle = art;

  const resultsContainer = document.getElementById('floating-help-results');
  const contextSection = document.getElementById('floating-help-context-section');
  const articleView = document.getElementById('floating-help-article-view');

  if (contextSection) contextSection.style.display = 'none';
  if (resultsContainer) resultsContainer.style.display = 'none';
  if (!articleView) return;

  articleView.style.display = 'flex';

  // Renderizar markdown simple
  const parsedContent = parseSimpleMarkdown(art.content || art.summary || '');

  let actionButtonHtml = '';
  if (art.action && art.action.view) {
    actionButtonHtml = `
      <button type="button" class="floating-action-cta" onclick="floatingHelpGoTo('${art.action.view}')">
        🚀 ${escapeHtml(art.action.text || 'Ir al módulo')}
      </button>`;
  }

  articleView.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; border-bottom:1px solid var(--border-color); padding-bottom:8px;">
      <button type="button" class="floating-back-btn" onclick="closeFloatingHelpArticle()">
        ⬅️ Volver
      </button>
      <span class="floating-result-badge">${getCategoryEmoji(art.category)} ${escapeHtml(art.category.toUpperCase())}</span>
    </div>
    <div style="flex:1; overflow-y:auto; padding-right:4px;">
      <h3 style="font-size:15px; font-weight:800; color:var(--text-main); margin-bottom:8px; line-height:1.3;">
        ${escapeHtml(art.title)}
      </h3>
      <div class="floating-article-body" style="font-size:12px; line-height:1.55; color:var(--text-main);">
        ${parsedContent}
      </div>
    </div>
    <div style="margin-top:12px; display:flex; gap:8px; flex-direction:column;">
      ${actionButtonHtml}
      <button type="button" class="floating-wikia-link" onclick="openInFullWikia('${art.id}')">
        📖 Abrir en la Wikia completa
      </button>
    </div>
  `;
}

function closeFloatingHelpArticle() {
  const resultsContainer = document.getElementById('floating-help-results');
  const contextSection = document.getElementById('floating-help-context-section');
  const articleView = document.getElementById('floating-help-article-view');
  const input = document.getElementById('floating-help-search');

  if (articleView) articleView.style.display = 'none';

  if (input && input.value.trim()) {
    if (resultsContainer) resultsContainer.style.display = 'block';
  } else {
    if (contextSection) {
      contextSection.style.display = 'block';
      updateFloatingHelpContext();
    }
    if (resultsContainer) resultsContainer.style.display = 'block';
  }
}

function floatingHelpGoTo(viewName) {
  toggleFloatingHelp(false);
  if (typeof executeWikiAction === 'function' && [
    'contabilidad', 'fiscal', 'fiscal-libros', 'fiscal-renta', 'fiscal-beneficios',
    'fiscal-planificador', 'editor', 'albaran', 'crm', 'historial', 'facturas',
    'configuracion', 'gastos', 'patrimonio', 'exportaciones', 'contratos',
    'ayudas', 'buzon', 'dashboard'
  ].includes(viewName)) {
    executeWikiAction(viewName);
    return;
  }
  switch (viewName) {
    case 'gastos':
      if (typeof goToGastosDirect === 'function') {
        pushViewToHistory('gastos');
        goToGastosDirect();
      }
      break;
    case 'facturas':
    case 'invoice':
      if (typeof goToFacturaDirect === 'function') {
        pushViewToHistory('invoice');
        goToFacturaDirect();
      }
      break;
    case 'presupuestos':
    case 'budget':
      if (typeof goToPresupuestoDirect === 'function') {
        pushViewToHistory('budget');
        goToPresupuestoDirect();
      }
      break;
    case 'taxes':
    case 'impuestos':
      if (typeof goToImpuestosDirect === 'function') {
        pushViewToHistory('taxes');
        goToImpuestosDirect();
      }
      break;
    case 'configuracion':
      if (typeof goToConfiguracionDirect === 'function') {
        pushViewToHistory('configuracion');
        goToConfiguracionDirect();
      }
      break;
    case 'ayudas':
    case 'subvenciones':
    case 'buzon':
      if (typeof openAyudasModal === 'function') {
        openAyudasModal();
      }
      break;
    default:
      if (typeof goToMenuDirect === 'function') {
        pushViewToHistory('menu');
        goToMenuDirect();
      }
      break;
  }
}

function openInFullWikia(articleId) {
  toggleFloatingHelp(false);
  if (typeof goToWikiaDirect === 'function') {
    if (typeof pushViewToHistory === 'function') pushViewToHistory('wikia');
    goToWikiaDirect(articleId);
    setTimeout(() => {
      if (typeof showWikiaArticle === 'function') {
        showWikiaArticle(articleId);
      }
    }, 100);
  }
}

// Conversor ligero de Markdown a HTML seguro
function parseSimpleMarkdown(md) {
  if (!md) return '';
  let html = escapeHtml(md);

  // Headers (### Header)
  html = html.replace(/^### (.*$)/gim, '<h4 style="font-size:13px; font-weight:800; margin:10px 0 4px 0; color:var(--primary);">$1</h4>');
  html = html.replace(/^## (.*$)/gim, '<h3 style="font-size:14px; font-weight:800; margin:12px 0 6px 0; color:var(--primary);">$1</h3>');

  // Callouts (> Texto)
  html = html.replace(/^&gt; (.*$)/gim, '<div style="margin:6px 0; padding:8px 10px; border-radius:8px; background:rgba(54,122,161,0.1); border-left:3px solid var(--primary); font-size:11.5px;">$1</div>');

  // Código inline (`code`) y Negrita (**text**)
  html = html.replace(/`(.*?)`/g, '<code style="background:rgba(128,128,128,0.14); padding:1px 5px; border-radius:4px; font-family:monospace;">$1</code>');
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // Cursiva (*text*)
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Pasos numerados (1. Paso) y Listas con viñetas (* item)
  html = html.replace(/^(\d+)\.\s+(.*$)/gim, '<div style="margin:5px 0 5px 4px; padding:4px 8px; border-radius:6px; background:rgba(54,122,161,0.06); border-left:2px solid var(--primary);"><strong>$1.</strong> $2</div>');
  html = html.replace(/^\* (.*$)/gim, '<li style="margin-left:14px; margin-bottom:3px;">$1</li>');

  // Saltos de línea dobles a párrafos
  html = html.replace(/\n\n/g, '<div style="margin-bottom:8px;"></div>');
  html = html.replace(/\n/g, '<br/>');

  return html;
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ==========================================
// DRAG AND DROP & PERSISTENT POSITIONING
// ==========================================

let isFabDragging = false;
let fabDragStartX = 0;
let fabDragStartY = 0;
let fabInitialLeft = 0;
let fabInitialTop = 0;
let hasFabMoved = false;

function initFloatingHelpDraggable() {
  const fab = document.getElementById('floating-help-btn');
  if (!fab) return;

  // Restaurar estado de visibilidad configurado
  applyFloatingHelpVisibility();

  // Restaurar posición guardada
  restoreFloatingHelpPosition();

  // Eventos de puntero unificados (ratón + táctil)
  fab.addEventListener('pointerdown', handleFabPointerDown);

  // Cerrar asistente con tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const hub = document.getElementById('floating-help-hub');
      if (hub && hub.classList.contains('active')) {
        toggleFloatingHelp(false);
      }
    }
  });
}

function handleFabPointerDown(e) {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  
  const fab = document.getElementById('floating-help-btn');
  if (!fab) return;

  const rect = fab.getBoundingClientRect();
  isFabDragging = true;
  hasFabMoved = false;
  fabDragStartX = e.clientX;
  fabDragStartY = e.clientY;
  fabInitialLeft = rect.left;
  fabInitialTop = rect.top;

  fab.style.transition = 'none';
  try {
    fab.setPointerCapture(e.pointerId);
  } catch (err) {}

  window.addEventListener('pointermove', handleFabPointerMove);
  window.addEventListener('pointerup', handleFabPointerUp);
  window.addEventListener('pointercancel', handleFabPointerUp);
}

function handleFabPointerMove(e) {
  if (!isFabDragging) return;
  
  const dx = e.clientX - fabDragStartX;
  const dy = e.clientY - fabDragStartY;

  if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
    hasFabMoved = true;
  }

  if (hasFabMoved) {
    const fab = document.getElementById('floating-help-btn');
    if (!fab) return;

    let newLeft = fabInitialLeft + dx;
    let newTop = fabInitialTop + dy;

    const fabWidth = fab.offsetWidth || 54;
    const fabHeight = fab.offsetHeight || 54;
    const pad = 8;

    newLeft = Math.max(pad, Math.min(window.innerWidth - fabWidth - pad, newLeft));
    newTop = Math.max(pad, Math.min(window.innerHeight - fabHeight - pad, newTop));

    fab.style.left = newLeft + 'px';
    fab.style.top = newTop + 'px';
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
  }
}

function handleFabPointerUp(e) {
  if (!isFabDragging) return;
  isFabDragging = false;

  const fab = document.getElementById('floating-help-btn');
  if (!fab) return;

  window.removeEventListener('pointermove', handleFabPointerMove);
  window.removeEventListener('pointerup', handleFabPointerUp);
  window.removeEventListener('pointercancel', handleFabPointerUp);
  
  try {
    fab.releasePointerCapture(e.pointerId);
  } catch (err) {}

  fab.style.transition = 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease';

  if (hasFabMoved) {
    const rect = fab.getBoundingClientRect();
    const pos = { left: rect.left, top: rect.top };
    localStorage.setItem('autogest_floating_help_pos', JSON.stringify(pos));
  } else {
    toggleFloatingHelp();
  }
}

function restoreFloatingHelpPosition() {
  const fab = document.getElementById('floating-help-btn');
  if (!fab) return;

  const savedPos = localStorage.getItem('autogest_floating_help_pos');
  if (savedPos) {
    try {
      const { left, top } = JSON.parse(savedPos);
      const fabWidth = 54;
      const fabHeight = 54;
      const pad = 8;
      
      const clampedLeft = Math.max(pad, Math.min(window.innerWidth - fabWidth - pad, left));
      const clampedTop = Math.max(pad, Math.min(window.innerHeight - fabHeight - pad, top));

      fab.style.left = clampedLeft + 'px';
      fab.style.top = clampedTop + 'px';
      fab.style.right = 'auto';
      fab.style.bottom = 'auto';
    } catch (e) {
      console.error('Error restoring FAB position:', e);
    }
  }
}

function resetFloatingHelpPosition() {
  localStorage.removeItem('autogest_floating_help_pos');
  const fab = document.getElementById('floating-help-btn');
  if (fab) {
    fab.style.left = '';
    fab.style.top = '';
    fab.style.right = '';
    fab.style.bottom = '';
  }
  alert('Posición del asistente flotante restablecida a su lugar predeterminado.');
}

// ==========================================
// VISIBILIDAD Y PREFERENCIAS EN AJUSTES
// ==========================================

function isFloatingHelpEnabled() {
  return localStorage.getItem('autogest_floating_help_enabled') !== 'false';
}

function applyFloatingHelpVisibility() {
  const fab = document.getElementById('floating-help-btn');
  const isEnabled = isFloatingHelpEnabled();
  if (fab) {
    fab.style.display = isEnabled ? 'flex' : 'none';
  }
  
  const toggle = document.getElementById('cfg-floating-assistant');
  const card = document.getElementById('card-floating-assistant');
  if (toggle) toggle.checked = isEnabled;
  if (card) card.classList.toggle('active', isEnabled);
}

function toggleFloatingAssistantSetting() {
  const toggle = document.getElementById('cfg-floating-assistant');
  if (!toggle) return;
  const newState = !toggle.checked;
  toggle.checked = newState;
  
  localStorage.setItem('autogest_floating_help_enabled', newState ? 'true' : 'false');
  applyFloatingHelpVisibility();
  
  const hub = document.getElementById('floating-help-hub');
  const fab = document.getElementById('floating-help-btn');
  if (!newState) {
    if (hub) hub.classList.remove('active');
    if (fab) fab.classList.remove('open');
  }
}

// ==========================================
// MODO VISTA LIMPIA / CONMUTADOR GLOBAL DE AYUDAS (?)
// ==========================================

function isHelpTriggersHidden() {
  return localStorage.getItem('autogest_hide_help_triggers') === 'true';
}

function applyHelpTriggersState() {
  const isHidden = isHelpTriggersHidden();
  if (document.body) {
    document.body.classList.toggle('hide-help-triggers', isHidden);
  }

  // Sincronizar botón en el panel del Asistente
  const btn = document.getElementById('btn-toggle-help-triggers');
  const iconEl = document.getElementById('btn-toggle-help-triggers-icon');
  const textEl = document.getElementById('btn-toggle-help-triggers-text');
  
  if (btn) {
    btn.classList.toggle('clean-mode-active', isHidden);
    const titleKey = isHidden ? 'clippy_toggle_help_show_title' : 'clippy_toggle_help_hide_title';
    btn.title = (typeof t === 'function' && t(titleKey) !== titleKey) ? t(titleKey) : (isHidden ? 'Mostrar las ayudas (?) en pantalla' : 'Ocultar las ayudas (?) en pantalla');
  }
  if (iconEl) {
    iconEl.textContent = isHidden ? '💡' : '✨';
  }
  if (textEl) {
    const textKey = isHidden ? 'clippy_toggle_help_show' : 'clippy_toggle_help_hide';
    textEl.setAttribute('data-i18n', textKey);
    textEl.textContent = (typeof t === 'function' && t(textKey) !== textKey) ? t(textKey) : (isHidden ? '💡 Mostrar Ayudas (?)' : '✨ Activar Vista Limpia');
  }

  // Sincronizar con toggle en Ajustes
  const toggleCfg = document.getElementById('cfg-help-triggers');
  const cardCfg = document.getElementById('card-help-triggers');
  if (toggleCfg) toggleCfg.checked = !isHidden;
  if (cardCfg) cardCfg.classList.toggle('active', !isHidden);
}

function toggleHelpTriggersGlobal(explicitHide = null) {
  const currentHidden = isHelpTriggersHidden();
  const newHidden = (explicitHide !== null) ? !!explicitHide : !currentHidden;
  
  localStorage.setItem('autogest_hide_help_triggers', newHidden ? 'true' : 'false');
  applyHelpTriggersState();
}

function toggleHelpTriggersFromSettings() {
  const toggle = document.getElementById('cfg-help-triggers');
  if (!toggle) return;
  const shouldHide = toggle.checked; // Si estaba activo (true), al pulsar cambia a false (ocultar)
  toggleHelpTriggersGlobal(shouldHide);
}

window.isHelpTriggersHidden = isHelpTriggersHidden;
window.applyHelpTriggersState = applyHelpTriggersState;
window.toggleHelpTriggersGlobal = toggleHelpTriggersGlobal;
window.toggleHelpTriggersFromSettings = toggleHelpTriggersFromSettings;

// Inicialización automática
function initAllAssistantFeatures() {
  initFloatingHelpDraggable();
  applyHelpTriggersState();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAllAssistantFeatures);
} else {
  setTimeout(initAllAssistantFeatures, 50);
}


// ==========================================================================
// COPILOTO IA MULTI-PROVEEDOR & VOICE DICTATION (Fase 3)
// ==========================================================================

let copilotSpeechRecognition = null;
let isCopilotListening = false;

function switchFloatingHelpTab(tabName) {
  const copilotBtn = document.getElementById('tab-btn-copilot');
  const wikiaBtn = document.getElementById('tab-btn-wikia');
  const copilotPane = document.getElementById('floating-hub-copilot-pane');
  const wikiaPane = document.getElementById('floating-hub-wikia-pane');

  if (!copilotBtn || !wikiaBtn || !copilotPane || !wikiaPane) return;

  if (tabName === 'wikia') {
    copilotBtn.classList.remove('active');
    wikiaBtn.classList.add('active');
    copilotPane.style.display = 'none';
    wikiaPane.style.display = 'flex';
    localStorage.setItem('autogest_floating_help_tab', 'wikia');
    updateFloatingHelpContext();
    const searchInput = document.getElementById('floating-help-search');
    if (searchInput) setTimeout(() => searchInput.focus(), 120);
  } else {
    wikiaBtn.classList.remove('active');
    copilotBtn.classList.add('active');
    wikiaPane.style.display = 'none';
    copilotPane.style.display = 'flex';
    localStorage.setItem('autogest_floating_help_tab', 'copilot');
    updateCopilotStatusIndicator();
    const promptInput = document.getElementById('copilot-prompt-input');
    if (promptInput) setTimeout(() => promptInput.focus(), 120);
  }
}

async function updateCopilotStatusIndicator() {
  const indicator = document.getElementById('copilot-status-indicator');
  if (!indicator) return;

  let cfg = null;
  if (typeof AiEngine !== 'undefined') {
    try {
      cfg = await AiEngine.loadConfig();
    } catch (e) {
      console.warn('Error loading AiEngine config:', e);
    }
  }

  if (cfg && cfg.enabled && (cfg.provider === 'ollama' || cfg.apiKey)) {
    const provName = cfg.provider === 'gemini' ? 'Google Gemini' :
                     cfg.provider === 'openai' ? 'OpenAI' :
                     cfg.provider === 'anthropic' ? 'Claude' :
                     cfg.provider === 'deepseek' ? 'DeepSeek' :
                     cfg.provider === 'groq' ? 'Groq' : 'Ollama';
    const model = (cfg.model === 'gemini-2.0-flash' || cfg.model === 'gemini-1.5-flash' || cfg.model === 'gemini-2.5-flash' || cfg.model === 'gemini-3.8-flash') ? '3.6 Flash' : (cfg.model || (cfg.provider === 'gemini' ? '3.6 Flash' : 'Activo'));
    indicator.innerHTML = `
      <div class="copilot-status-pill ready">
        <span class="copilot-status-dot green"></span>
        <span class="copilot-status-text"><strong>${provName}</strong> (${model}) · BYOK Soberano</span>
        <span class="copilot-status-action">⚙️</span>
      </div>
    `;
    indicator.title = 'Copiloto activo y conectado. Toca para ver ajustes.';
  } else if (cfg && cfg.enabled && !cfg.apiKey && cfg.provider !== 'ollama') {
    indicator.innerHTML = `
      <div class="copilot-status-pill warning">
        <span class="copilot-status-dot amber"></span>
        <span class="copilot-status-text">Falta clave de <strong>${cfg.provider}</strong> · Toca para configurar</span>
        <span class="copilot-status-action">🔑</span>
      </div>
    `;
    indicator.title = 'Introduce tu API Key en Ajustes para activar el Copiloto.';
  } else {
    indicator.innerHTML = `
      <div class="copilot-status-pill offline">
        <span class="copilot-status-dot gray"></span>
        <span class="copilot-status-text">Copiloto Desconectado · Toca para activar tu API Key</span>
        <span class="copilot-status-action">⚡</span>
      </div>
    `;
    indicator.title = 'Toca para configurar tu API Key gratuita en Ajustes.';
  }
}

function handleCopilotPromptKeyDown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    submitCopilotPrompt();
  }
}

function initCopilotVoiceRecognition() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) return null;

  try {
    const rec = new SpeechRec();
    rec.lang = (typeof currentLang !== 'undefined' && currentLang === 'ca') ? 'ca-ES' : 'es-ES';
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      isCopilotListening = true;
      updateCopilotMicUI(true);
    };

    rec.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentText = finalTranscript || interimTranscript;
      const input = document.getElementById('copilot-prompt-input');
      const transcriptEl = document.getElementById('copilot-voice-transcript');

      if (transcriptEl && currentText) {
        transcriptEl.textContent = currentText;
      }
      if (input && currentText) {
        input.value = currentText;
      }
    };

    rec.onerror = (event) => {
      console.warn('[Copilot Voice] Error en dictado:', event.error);
      isCopilotListening = false;
      updateCopilotMicUI(false);
      if (event.error === 'not-allowed') {
        alert('Permiso de micrófono denegado en tu navegador. Puedes escribir directamente en el campo de texto.');
      }
    };

    rec.onend = () => {
      isCopilotListening = false;
      updateCopilotMicUI(false);
      const input = document.getElementById('copilot-prompt-input');
      if (input && input.value.trim().length > 3) {
        input.focus();
      }
    };

    return rec;
  } catch (e) {
    console.warn('[Copilot Voice] Fallo al instanciar SpeechRecognition:', e);
    return null;
  }
}

function toggleCopilotVoiceRecording() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    alert('Tu navegador no soporta la Web Speech API para dictado por voz. Puedes escribir tu consulta en el campo de texto.');
    return;
  }

  if (isCopilotListening && copilotSpeechRecognition) {
    try {
      copilotSpeechRecognition.stop();
    } catch (e) {}
    isCopilotListening = false;
    updateCopilotMicUI(false);
    return;
  }

  try {
    if (!copilotSpeechRecognition) {
      copilotSpeechRecognition = initCopilotVoiceRecognition();
    }
    if (copilotSpeechRecognition) {
      copilotSpeechRecognition.start();
    }
  } catch (err) {
    console.warn('[Copilot Voice] Error al iniciar dictado:', err);
    isCopilotListening = false;
    updateCopilotMicUI(false);
  }
}

function updateCopilotMicUI(isRecording) {
  const micBtn = document.getElementById('copilot-mic-btn');
  const preview = document.getElementById('copilot-voice-preview');
  const transcriptEl = document.getElementById('copilot-voice-transcript');
  const input = document.getElementById('copilot-prompt-input');

  if (micBtn) {
    micBtn.classList.toggle('recording', !!isRecording);
    micBtn.title = isRecording ? 'Detener dictado' : 'Dictar por voz';
  }
  if (preview) {
    preview.style.display = isRecording ? 'flex' : 'none';
  }
  if (transcriptEl && isRecording) {
    transcriptEl.textContent = 'Escuchando... habla ahora';
  }
  if (input) {
    input.placeholder = isRecording ? 'Escuchando tu voz...' : 'Pide una acción o consulta contable...';
  }
}

function showCopilotLoading(show, providerName = 'IA') {
  const loader = document.getElementById('copilot-loading-indicator');
  const textEl = document.getElementById('copilot-loading-text');
  if (!loader) return;

  loader.style.display = show ? 'flex' : 'none';
  if (textEl && show) {
    const pName = providerName === 'gemini' ? 'Google Gemini' :
                  providerName === 'openai' ? 'OpenAI' :
                  providerName === 'anthropic' ? 'Claude' :
                  providerName === 'deepseek' ? 'DeepSeek' :
                  providerName === 'groq' ? 'Groq' :
                  providerName === 'ollama' ? 'Ollama Local' : 'IA';
    textEl.textContent = `Analizando con ${pName}...`;
  }

  const scrollArea = document.getElementById('copilot-chat-history');
  if (scrollArea && show) {
    scrollArea.scrollTop = scrollArea.scrollHeight;
  }
}

function appendCopilotBubble(sender, contentHtml) {
  const container = document.getElementById('copilot-messages-container');
  if (!container) return;

  const bubble = document.createElement('div');
  bubble.className = `copilot-bubble ${sender}`;

  if (sender === 'user') {
    bubble.innerHTML = `<div class="copilot-msg-text">${escapeHtml(contentHtml)}</div>`;
  } else {
    bubble.innerHTML = `
      <div class="copilot-avatar">
        <svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-sparkles"/></svg>
      </div>
      <div class="copilot-msg-content">${contentHtml}</div>
    `;
  }

  container.appendChild(bubble);

  const scrollArea = document.getElementById('copilot-chat-history');
  if (scrollArea) {
    scrollArea.scrollTop = scrollArea.scrollHeight;
  }
}

async function submitCopilotPrompt(overrideText) {
  const input = document.getElementById('copilot-prompt-input');
  const promptText = (typeof overrideText === 'string') ? overrideText.trim() : (input ? input.value.trim() : '');

  if (!promptText) return;

  if (input) input.value = '';

  // Append user bubble
  appendCopilotBubble('user', promptText);

  // Stop recording if active
  if (isCopilotListening && copilotSpeechRecognition) {
    try { copilotSpeechRecognition.stop(); } catch (e) {}
    isCopilotListening = false;
    updateCopilotMicUI(false);
  }

  // Check AI config
  let aiConfig = null;
  if (typeof AiEngine !== 'undefined') {
    try {
      aiConfig = await AiEngine.loadConfig();
    } catch (e) {
      console.warn('Error loading AI config:', e);
    }
  }

  if (!aiConfig || !aiConfig.enabled) {
    appendCopilotBubble('assistant', `
      <div class="copilot-action-card notice">
        <p style="margin:0 0 6px 0; font-weight:700; color:#d97706;">🛡️ Copiloto de IA Desactivado</p>
        <p style="margin:0 0 10px 0; color:var(--text-dim); font-size:11.5px; line-height:1.4;">
          Para procesar instrucciones y consultas con IA soberana (BYOK), activa el servicio e introduce tu clave gratuita de Google Gemini (o OpenAI / Claude / DeepSeek / Ollama) en Ajustes.
        </p>
        <button type="button" class="h-btn primary" onclick="goToConfig('ia'); toggleFloatingHelp(false);" style="padding:6px 12px; font-size:11.5px; border-radius:6px; cursor:pointer; font-weight:700;">
          ⚙️ Ir a Configurar IA
        </button>
      </div>
    `);
    return;
  }

  if (aiConfig.provider !== 'ollama' && !aiConfig.apiKey) {
    appendCopilotBubble('assistant', `
      <div class="copilot-action-card warning">
        <p style="margin:0 0 6px 0; font-weight:700; color:#ef4444;">🔑 Clave API no configurada</p>
        <p style="margin:0 0 10px 0; color:var(--text-dim); font-size:11.5px; line-height:1.4;">
          Has seleccionado <strong>${aiConfig.provider}</strong>, pero aún no has guardado una API Key válida en el dispositivo.
        </p>
        <button type="button" class="h-btn primary" onclick="goToConfig('ia'); toggleFloatingHelp(false);" style="padding:6px 12px; font-size:11.5px; border-radius:6px; cursor:pointer; font-weight:700;">
          ⚙️ Introducir API Key
        </button>
      </div>
    `);
    return;
  }

  // Show loading
  showCopilotLoading(true, aiConfig.provider);

  try {
    let entityType = 'autonomo';
    if (typeof currentFiscalProfile !== 'undefined' && currentFiscalProfile && currentFiscalProfile.type) {
      entityType = currentFiscalProfile.type;
    }
    let currentView = 'dashboard';
    if (typeof getCurrentSubView === 'function') {
      currentView = getCurrentSubView();
    } else if (typeof currentActiveView !== 'undefined') {
      currentView = currentActiveView;
    }

    const result = await AiEngine.processPrompt(promptText, {
      entityType,
      currentView
    });

    showCopilotLoading(false);
    renderCopilotActionResult(result);

  } catch (err) {
    showCopilotLoading(false);
    console.error('Error in Copilot processPrompt:', err);
    appendCopilotBubble('assistant', `
      <div class="copilot-action-card error">
        <p style="margin:0 0 4px 0; font-weight:700; color:#ef4444;">⚠️ No se pudo procesar la solicitud</p>
        <p style="margin:0 0 8px 0; color:var(--text-dim); font-size:11.5px;">${escapeHtml(err.message || 'Error de comunicación con el motor de IA.')}</p>
        <button type="button" class="h-btn" onclick="goToConfig('ia'); toggleFloatingHelp(false);" style="padding:4px 10px; font-size:11px; border-radius:6px;">
          Ver Ajustes de Conexión
        </button>
      </div>
    `);
  }
}

async function calculateQuarterlyTaxEstimate(targetQuarter = null, targetYear = null) {
  const d = new Date();
  const year = targetYear || d.getFullYear();
  const quarter = targetQuarter || (Math.floor(d.getMonth() / 3) + 1);

  const allDocs = (typeof getAllFromDB === 'function') ? (await getAllFromDB()) : [];
  const allGastos = (typeof getAllGastosFromDB === 'function') ? (await getAllGastosFromDB()) : [];

  let ingresosBase = 0;
  let ivaRepercutido = 0;
  let retencionesSoportadas = 0;

  (allDocs || []).forEach(doc => {
    if (doc.type !== 'factura' || doc.isOmitted) return;
    const parts = (doc.fecha || '').split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const q = Math.floor((m - 1) / 3) + 1;
      if (y === year && q === quarter) {
        ingresosBase += (parseFloat(doc.base) || 0);
        ivaRepercutido += (parseFloat(doc.ivaAmt) || 0);
        retencionesSoportadas += (parseFloat(doc.irpfAmt) || 0);
      }
    }
  });

  let gastosBase = 0;
  let ivaSoportado = 0;

  (allGastos || []).forEach(g => {
    if (g.deducible === false) return;
    const parts = (g.fecha || '').split('-');
    if (parts.length === 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const q = Math.floor((m - 1) / 3) + 1;
      if (y === year && q === quarter) {
        gastosBase += (parseFloat(g.base) || 0);
        ivaSoportado += (parseFloat(g.ivaAmt) || 0);
      }
    }
  });

  const resultado303 = Math.round((ivaRepercutido - ivaSoportado) * 100) / 100;
  const rendimientoNeto = Math.round((ingresosBase - gastosBase) * 100) / 100;
  const estimacion130 = rendimientoNeto > 0 ? Math.round((rendimientoNeto * 0.20 - retencionesSoportadas) * 100) / 100 : 0;
  const pago130 = Math.max(0, estimacion130);
  const reservaTotal = Math.max(0, resultado303) + pago130;

  return {
    quarter,
    year,
    ingresosBase,
    ivaRepercutido,
    gastosBase,
    ivaSoportado,
    resultado303,
    rendimientoNeto,
    pago130,
    reservaTotal
  };
}

async function renderCopilotActionResult(result) {
  if (!result) return;

  // 1. CONSULTA GENERAL / DUDAS FISCALES & CONTABLES
  if (result.action === 'consulta_general') {
    const answerContent = (result.payload && result.payload.respuesta) || result.summary || 'Consulta procesada.';
    const formatted = parseSimpleMarkdown(answerContent);
    let legalNoteHtml = '';
    if (result.legal_note) {
      legalNoteHtml = `<div class="copilot-legal-note">💡 <strong>Nota legal & Criterio AEAT:</strong> ${escapeHtml(result.legal_note)}</div>`;
    }
    appendCopilotBubble('assistant', `
      <div class="copilot-general-answer">
        ${formatted}
        ${legalNoteHtml}
        <div style="margin-top:8px; display:flex; gap:6px;">
          <button type="button" class="h-btn" onclick="switchFloatingHelpTab('wikia')" style="font-size:11px; padding:4px 8px; border-radius:6px; display:inline-flex; align-items:center; gap:4px;">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-help-circle"/></svg> Consultar Guías en Wikia
          </button>
        </div>
      </div>
    `);
    return;
  }

  // 2. CREAR GASTO: TARJETA INTERACTIVA CON EDICIÓN IN-SITU Y RECÁLCULO EN VIVO
  if (result.action === 'crear_gasto') {
    const p = result.payload || {};
    const cardId = 'copilot-card-' + Date.now();
    const today = new Date().toISOString().slice(0, 10);
    const fecha = p.fecha || today;
    const baseVal = parseFloat(p.base) || 0;
    const ivaRate = parseInt(p.iva_rate, 10) !== undefined && !isNaN(parseInt(p.iva_rate, 10)) ? parseInt(p.iva_rate, 10) : 21;
    const ivaAmt = p.iva_amount !== undefined ? parseFloat(p.iva_amount) : Math.round(baseVal * (ivaRate / 100) * 100) / 100;
    const irpfRate = parseInt(p.irpf_rate, 10) || 0;
    const irpfAmt = p.irpf_amount !== undefined ? parseFloat(p.irpf_amount) : Math.round(baseVal * (irpfRate / 100) * 100) / 100;
    const totalVal = p.total !== undefined ? parseFloat(p.total) : Math.round((baseVal + ivaAmt - irpfAmt) * 100) / 100;
    const confidencePct = Math.round((result.confidence || 0.95) * 100);

    const legalNoteHtml = result.legal_note ? `<div class="copilot-legal-note">💡 ${escapeHtml(result.legal_note)}</div>` : '';

    appendCopilotBubble('assistant', `
      <div id="${cardId}" class="copilot-action-card proposal" data-type="gasto">
        <div class="copilot-card-header">
          <div class="copilot-card-title-box">
            <span class="copilot-card-icon">💡</span>
            <div>
              <span class="copilot-card-badge">Propuesta de Gasto</span>
              <span class="copilot-confidence">${confidencePct}% certeza</span>
            </div>
          </div>
          <span class="copilot-tax-reserve-pill">🛡️ Deducción estimada</span>
        </div>
        
        <p class="copilot-card-summary">${escapeHtml(result.summary || 'Nuevo gasto detectado')}</p>

        <div class="copilot-card-form">
          <div class="copilot-form-row">
            <label class="copilot-label">Proveedor / Comercio:</label>
            <input type="text" id="${cardId}-prov" class="copilot-input font-bold" value="${escapeHtml(p.proveedor || '')}" placeholder="Nombre o Razón Social" />
          </div>

          <div class="copilot-form-row">
            <label class="copilot-label">Concepto:</label>
            <input type="text" id="${cardId}-conc" class="copilot-input" value="${escapeHtml(p.concepto || '')}" placeholder="Descripción clara del gasto" />
          </div>

          <div class="copilot-form-grid-2">
            <div class="copilot-form-row">
              <label class="copilot-label">Fecha:</label>
              <input type="date" id="${cardId}-fecha" class="copilot-input" value="${fecha}" />
            </div>
            <div class="copilot-form-row">
              <label class="copilot-label">Categoría:</label>
              <select id="${cardId}-cat" class="copilot-select">
                <option value="vehiculo" ${p.categoria === 'vehiculo' ? 'selected' : ''}>⛽ Vehículo / Combustible</option>
                <option value="hogar_suministros" ${p.categoria === 'hogar_suministros' ? 'selected' : ''}>🏠 Hogar / Suministros</option>
                <option value="dietas" ${p.categoria === 'dietas' ? 'selected' : ''}>🍽️ Dietas / Restaurante</option>
                <option value="oficina" ${p.categoria === 'oficina' ? 'selected' : ''}>🏢 Oficina / Despacho</option>
                <option value="materiales" ${p.categoria === 'materiales' ? 'selected' : ''}>📦 Materiales</option>
                <option value="corriente" ${!p.categoria || p.categoria === 'corriente' ? 'selected' : ''}>💳 Gastos Corrientes</option>
                <option value="salud" ${p.categoria === 'salud' ? 'selected' : ''}>🩺 Salud / Mutua</option>
                <option value="tributos" ${p.categoria === 'tributos' ? 'selected' : ''}>🏛️ Tributos / Tasas</option>
                <option value="otros" ${p.categoria === 'otros' ? 'selected' : ''}>🔖 Otros Gastos</option>
              </select>
            </div>
          </div>

          <div class="copilot-form-grid-3">
            <div class="copilot-form-row">
              <label class="copilot-label">Base Imponible:</label>
              <div class="copilot-input-unit">
                <input type="number" id="${cardId}-base" step="0.01" class="copilot-input" value="${baseVal > 0 ? baseVal.toFixed(2) : ''}" placeholder="0.00" oninput="recalculateCopilotGastoCard('${cardId}', 'base')" />
                <span class="unit">€</span>
              </div>
            </div>
            <div class="copilot-form-row">
              <label class="copilot-label">Tipo IVA:</label>
              <select id="${cardId}-iva" class="copilot-select" onchange="recalculateCopilotGastoCard('${cardId}', 'iva')">
                <option value="21" ${ivaRate === 21 ? 'selected' : ''}>21% General</option>
                <option value="10" ${ivaRate === 10 ? 'selected' : ''}>10% Reducido</option>
                <option value="4" ${ivaRate === 4 ? 'selected' : ''}>4% Superred.</option>
                <option value="0" ${ivaRate === 0 ? 'selected' : ''}>0% Exento</option>
              </select>
            </div>
            <div class="copilot-form-row">
              <label class="copilot-label">Retención IRPF:</label>
              <select id="${cardId}-irpf" class="copilot-select" onchange="recalculateCopilotGastoCard('${cardId}', 'irpf')">
                <option value="0" ${irpfRate === 0 ? 'selected' : ''}>0% Ninguna</option>
                <option value="15" ${irpfRate === 15 ? 'selected' : ''}>15% Profesional</option>
                <option value="7" ${irpfRate === 7 ? 'selected' : ''}>7% Nuevo Aut.</option>
                <option value="19" ${irpfRate === 19 ? 'selected' : ''}>19% Alquiler</option>
              </select>
            </div>
          </div>

          <!-- Live Total Strip -->
          <div class="copilot-total-strip">
            <div class="copilot-total-breakdown">
              <span>Cuota IVA: <strong id="${cardId}-iva-amt">${ivaAmt.toFixed(2)} €</strong></span>
              <span id="${cardId}-irpf-wrap" style="display:${irpfRate > 0 ? 'inline' : 'none'};"> | Ret. IRPF: <strong id="${cardId}-irpf-amt">${irpfAmt.toFixed(2)} €</strong></span>
            </div>
            <div class="copilot-total-final">
              <span class="lbl" style="font-size:11px; font-weight:700; color:var(--text-dim);">TOTAL:</span>
              <span id="${cardId}-total" class="val-total" style="font-size:14px; font-weight:800; color:#10b981;">${totalVal.toFixed(2)} €</span>
            </div>
          </div>
        </div>

        ${legalNoteHtml}

        <div class="copilot-card-actions">
          <button type="button" class="h-btn success copilot-btn-confirm" onclick="confirmAndSaveCopilotGasto('${cardId}')">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-check"/></svg>
            <span>Confirmar y Guardar</span>
          </button>
          <button type="button" class="h-btn copilot-btn-edit" onclick="openCopilotGastoInFullView('${cardId}')" title="Abrir y editar en el formulario completo de gastos">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg>
            <span>Abrir en Formulario</span>
          </button>
          <button type="button" class="h-btn-icon copilot-btn-discard" onclick="discardCopilotCard('${cardId}')" title="Descartar propuesta">✕</button>
        </div>
      </div>
    `);
    return;
  }

  // 3. CREAR FACTURA / PRESUPUESTO: PREVISUALIZACIÓN DE PARTIDAS Y TRASLADO AL EDITOR
  if (result.action === 'crear_factura' || result.action === 'crear_presupuesto') {
    const p = result.payload || {};
    const cardId = 'copilot-card-' + Date.now();
    const docMode = result.action === 'crear_presupuesto' ? 'presupuesto' : 'factura';
    const confidencePct = Math.round((result.confidence || 0.95) * 100);
    const items = (p.items && Array.isArray(p.items) && p.items.length > 0) ? p.items : [
      { descripcion: p.concepto || 'Servicio profesional', cantidad: 1, precio: parseFloat(p.total) || 0, iva_rate: 21 }
    ];

    let itemsTotal = 0;
    const itemsRowsHtml = items.map(it => {
      const cant = parseFloat(it.cantidad || it.cant) || 1;
      const precio = parseFloat(it.precio) || 0;
      const rate = it.iva_rate !== undefined ? it.iva_rate : 21;
      const rowTotal = cant * precio;
      itemsTotal += rowTotal;
      return `
        <tr>
          <td><strong>${escapeHtml(it.descripcion || it.desc || 'Partida')}</strong></td>
          <td style="text-align:center;">${cant}</td>
          <td style="text-align:right;">${precio.toFixed(2)} €</td>
          <td style="text-align:center;">${rate}%</td>
        </tr>
      `;
    }).join('');

    const calculatedTotal = p.total !== undefined ? parseFloat(p.total) : itemsTotal * 1.21;
    const docJson = encodeURIComponent(JSON.stringify(p));
    const legalNoteHtml = result.legal_note ? `<div class="copilot-legal-note">💡 ${escapeHtml(result.legal_note)}</div>` : '';

    appendCopilotBubble('assistant', `
      <div id="${cardId}" class="copilot-action-card proposal" data-type="${docMode}" data-doc="${docJson}">
        <div class="copilot-card-header">
          <div class="copilot-card-title-box">
            <span class="copilot-card-icon">${docMode === 'presupuesto' ? '📄' : '🧾'}</span>
            <div>
              <span class="copilot-card-badge">${docMode === 'presupuesto' ? 'Propuesta de Presupuesto' : 'Propuesta de Factura'}</span>
              <span class="copilot-confidence">${confidencePct}% certeza</span>
            </div>
          </div>
          <span class="copilot-tax-reserve-pill">Borrador IA</span>
        </div>
        
        <p class="copilot-card-summary">${escapeHtml(result.summary || 'Nuevo documento propuesto')}</p>

        <div class="copilot-card-form">
          <div class="copilot-form-grid-2">
            <div class="copilot-form-row">
              <label class="copilot-label">Cliente / Receptor:</label>
              <input type="text" id="${cardId}-cliente" class="copilot-input font-bold" value="${escapeHtml(p.cliente || '')}" placeholder="Nombre o Razón Social" />
            </div>
            <div class="copilot-form-row">
              <label class="copilot-label">NIF / CIF:</label>
              <input type="text" id="${cardId}-nif" class="copilot-input" value="${escapeHtml(p.nif || '')}" placeholder="B12345678 (opcional)" />
            </div>
          </div>

          <!-- Items Table Preview -->
          <div class="copilot-items-table-wrap">
            <table class="copilot-items-table">
              <thead>
                <tr>
                  <th>Concepto / Partida</th>
                  <th style="width:40px; text-align:center;">Cant.</th>
                  <th style="width:70px; text-align:right;">Precio</th>
                  <th style="width:45px; text-align:center;">IVA</th>
                </tr>
              </thead>
              <tbody>
                ${itemsRowsHtml}
              </tbody>
            </table>
          </div>

          <div class="copilot-total-strip">
            <div class="copilot-total-breakdown">
              <span>${items.length} partida(s) detectada(s)</span>
            </div>
            <div class="copilot-total-final">
              <span class="lbl" style="font-size:11px; font-weight:700; color:var(--text-dim);">TOTAL ESTIMADO:</span>
              <span class="val-total" style="font-size:14px; font-weight:800; color:#10b981;">${calculatedTotal.toFixed(2)} €</span>
            </div>
          </div>
        </div>

        ${legalNoteHtml}

        <div class="copilot-card-actions">
          <button type="button" class="h-btn primary copilot-btn-confirm" onclick="openCopilotDocInEditor('${cardId}', '${docMode}')">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-pencil"/></svg>
            <span>Crear y Abrir en Editor de ${docMode === 'presupuesto' ? 'Presupuestos' : 'Facturas'}</span>
          </button>
          <button type="button" class="h-btn-icon copilot-btn-discard" onclick="discardCopilotCard('${cardId}')" title="Descartar propuesta">✕</button>
        </div>
      </div>
    `);
    return;
  }

  // 4. SIMULAR IMPUESTO / DIAGNÓSTICO FISCAL TRIMESTRAL
  if (result.action === 'simular_impuesto') {
    const cardId = 'copilot-card-' + Date.now();
    const taxData = await calculateQuarterlyTaxEstimate();
    const legalNoteHtml = result.legal_note ? `<div class="copilot-legal-note">💡 ${escapeHtml(result.legal_note)}</div>` : '';
    const treasuryNudgeHtml = getMicroTreasuryNudgeHtml();

    appendCopilotBubble('assistant', `
      <div id="${cardId}" class="copilot-action-card proposal" data-type="taxes">
        <div class="copilot-card-header">
          <div class="copilot-card-title-box">
            <span class="copilot-card-icon">🏛️</span>
            <div>
              <span class="copilot-card-badge">Diagnóstico Fiscal Trimestral</span>
              <span class="copilot-confidence">${taxData.quarter}T ${taxData.year}</span>
            </div>
          </div>
          <span class="copilot-tax-reserve-pill">Cálculo Local-First</span>
        </div>
        
        <p class="copilot-card-summary">${escapeHtml(result.summary || 'Estimación en tiempo real según datos registrados')}</p>

        <div class="copilot-card-form">
          <div class="copilot-tax-grid">
            <div class="copilot-tax-kpi">
              <span class="kpi-label">Modelo 303 (IVA Trimestral):</span>
              <span class="kpi-val ${taxData.resultado303 >= 0 ? 'payable' : 'credit'}">${taxData.resultado303.toFixed(2)} €</span>
              <span class="kpi-sub">${taxData.ivaRepercutido.toFixed(2)} € dev. - ${taxData.ivaSoportado.toFixed(2)} € sop.</span>
            </div>
            <div class="copilot-tax-kpi">
              <span class="kpi-label">Modelo 130 (IRPF 20%):</span>
              <span class="kpi-val ${taxData.pago130 > 0 ? 'payable' : 'credit'}">${taxData.pago130.toFixed(2)} €</span>
              <span class="kpi-sub">Rendimiento: ${taxData.rendimientoNeto.toFixed(2)} €</span>
            </div>
          </div>

          <div class="copilot-total-strip">
            <div class="copilot-total-breakdown">
              <span>Colchón de seguridad recomendado</span>
            </div>
            <div class="copilot-total-final">
              <span class="lbl" style="font-size:11px; font-weight:700; color:var(--text-dim);">RESERVA FISCAL:</span>
              <span class="val-total" style="font-size:14px; font-weight:800; color:#d97706;">${taxData.reservaTotal.toFixed(2)} €</span>
            </div>
          </div>
        </div>

        ${treasuryNudgeHtml}
        ${legalNoteHtml}

        <div class="copilot-card-actions">
          <button type="button" class="h-btn primary copilot-btn-confirm" onclick="toggleFloatingHelp(false); if(typeof switchV2Hub==='function'){ switchV2Hub('hub-fiscal','fiscal-modelos'); } else if(typeof goToFiscalDirect==='function'){ goToFiscalDirect(); }">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-building"/></svg>
            <span>Ver Modelos Oficiales en Hub Fiscal</span>
          </button>
          <button type="button" class="h-btn-icon copilot-btn-discard" onclick="discardCopilotCard('${cardId}')" title="Descartar">✕</button>
        </div>
      </div>
    `);
    return;
  }

  // 5. CONSULTA ANALÍTICA AVANZADA LOCAL-FIRST (FACTURAS PENDIENTES, TOP CLIENTES, GASTOS CATEGORÍA)
  if (result.action === 'consulta_analitica') {
    await executeLocalFinancialAnalytics(result.payload || {}, result.summary, result.legal_note);
    return;
  }

  // Fallback
  appendCopilotBubble('assistant', `<div>${escapeHtml(result.summary || 'Acción completada')}</div>`);
}

/**
 * Genera el snippet visual de Micro-Treasury conectado a cashflow_engine.js
 */
function getMicroTreasuryNudgeHtml() {
  if (typeof calculateCashFlowForecast !== 'function') return '';
  try {
    const fc = calculateCashFlowForecast(30);
    if (!fc || !fc.dailyProjections || fc.dailyProjections.length === 0) return '';
    const lastDay = fc.dailyProjections[fc.dailyProjections.length - 1];
    const balance30 = lastDay.projectedBalance !== undefined ? lastDay.projectedBalance : (lastDay.balance || 0);
    const isNegative = balance30 < 0;

    return `
      <div class="copilot-treasury-nudge ${isNegative ? 'warning' : ''}">
        <div class="copilot-treasury-icon">${isNegative ? '⚠️' : '💼'}</div>
        <div class="copilot-treasury-text">
          <div class="copilot-treasury-title">${(typeof t === 'function' && t('copilot_treasury_title')) ? t('copilot_treasury_title') : 'Previsión Micro-Treasury (30 días)'}</div>
          <div class="copilot-treasury-desc">
            ${(typeof t === 'function' && t('copilot_treasury_balance')) ? t('copilot_treasury_balance') : 'Saldo proyectado en caja/bancos:'} <strong style="color:${isNegative ? '#ef4444' : '#10b981'};">${balance30.toFixed(2)} €</strong>
          </div>
        </div>
        <button type="button" class="copilot-treasury-btn" onclick="toggleFloatingHelp(false); if(typeof switchV2Hub==='function'){ switchV2Hub('hub-fiscal','fiscal-tesoreria'); }">
          ${(typeof t === 'function' && t('copilot_treasury_btn')) ? t('copilot_treasury_btn') : 'Ver Tesorería'}
        </button>
      </div>
    `;
  } catch (e) {
    return '';
  }
}

/**
 * Ejecuta análisis financiero local sobre IndexedDB sin transmitir datos confidenciales
 */
async function executeLocalFinancialAnalytics(payload = {}, summary = '', legalNote = '') {
  const queryType = payload.queryType || 'facturas_pendientes';
  const periodo = payload.periodo || 'mes';
  const cardId = 'copilot-analytics-' + Date.now();

  const allDocs = (typeof getAllFromDB === 'function') ? (await getAllFromDB()) : [];
  const allGastos = (typeof getAllGastosFromDB === 'function') ? (await getAllGastosFromDB()) : [];
  const treasuryNudgeHtml = getMicroTreasuryNudgeHtml();
  const legalNoteHtml = legalNote ? `<div class="copilot-legal-note">💡 ${escapeHtml(legalNote)}</div>` : '';

  // CASO A: FACTURAS PENDIENTES & MOROSIDAD
  if (queryType === 'facturas_pendientes') {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const pendientes = [];
    let totalPendiente = 0;
    let totalVencido = 0;

    (allDocs || []).forEach(doc => {
      if (doc.type !== 'factura' || doc.isOmitted) return;
      const st = doc.status || 'emitida';
      if (st === 'cobrada' || st === 'anulada' || st === 'borrador') return;

      const total = parseFloat(doc.total) || 0;
      totalPendiente += total;

      const vDate = doc.vencimiento ? new Date(doc.vencimiento) : (doc.fecha ? new Date(doc.fecha) : null);
      let isOverdue = false;
      let diasVencido = 0;
      if (vDate && !isNaN(vDate.getTime())) {
        vDate.setHours(0, 0, 0, 0);
        if (now > vDate) {
          isOverdue = true;
          diasVencido = Math.floor((now - vDate) / (1000 * 60 * 60 * 24));
          totalVencido += total;
        }
      }

      pendientes.push({
        num: doc.num || doc.id || 'Fac',
        cliente: doc.cliente || 'Cliente sin nombre',
        total: total,
        fecha: doc.fecha || '',
        isOverdue,
        diasVencido
      });
    });

    pendientes.sort((a, b) => (b.isOverdue ? 1 : 0) - (a.isOverdue ? 1 : 0) || b.diasVencido - a.diasVencido);
    const topPendientes = pendientes.slice(0, 4);

    const itemsHtml = topPendientes.length > 0 ? topPendientes.map(p => `
      <div class="copilot-analytics-row">
        <div>
          <strong>${escapeHtml(p.cliente)}</strong>
          <span style="font-size:10px; color:var(--text-dim); display:block;">${escapeHtml(p.num)} · ${p.fecha}</span>
        </div>
        <div style="text-align:right;">
          <strong style="color:${p.isOverdue ? '#ef4444' : 'var(--text-main)'};">${p.total.toFixed(2)} €</strong>
          <span style="font-size:10px; display:block; color:${p.isOverdue ? '#ef4444' : '#10b981'}; font-weight:700;">
            ${p.isOverdue ? `Vencida (+${p.diasVencido}d)` : 'En plazo'}
          </span>
        </div>
      </div>
    `).join('') : '<div style="font-size:11.5px; color:var(--text-dim); padding:6px;">¡Excelente! No tienes facturas pendientes de cobro actualmente.</div>';

    appendCopilotBubble('assistant', `
      <div id="${cardId}" class="copilot-analytics-card">
        <div class="copilot-card-header">
          <div class="copilot-card-title-box">
            <span class="copilot-card-icon">📊</span>
            <div>
              <span class="copilot-card-badge">Control de Cobro &amp; Morosidad</span>
              <span class="copilot-confidence">${pendientes.length} factura(s) pendiente(s)</span>
            </div>
          </div>
          <span class="copilot-tax-reserve-pill">DSO Local</span>
        </div>

        <p class="copilot-card-summary">${escapeHtml(summary || 'Estado de cobros y facturas pendientes en tiempo real')}</p>

        <div class="copilot-analytics-kpis">
          <div class="copilot-analytics-kpi">
            <span class="kpi-title">Total Pendiente de Cobro:</span>
            <span class="kpi-num">${totalPendiente.toFixed(2)} €</span>
          </div>
          <div class="copilot-analytics-kpi">
            <span class="kpi-title">Vencido / Fuera de Plazo:</span>
            <span class="kpi-num ${totalVencido > 0 ? 'alert' : 'success'}">${totalVencido.toFixed(2)} €</span>
          </div>
        </div>

        <div class="copilot-analytics-list">
          ${itemsHtml}
        </div>

        ${treasuryNudgeHtml}
        ${legalNoteHtml}

        <div class="copilot-card-actions">
          <button type="button" class="h-btn primary copilot-btn-confirm" onclick="toggleFloatingHelp(false); if(typeof switchV2Hub==='function'){ switchV2Hub('hub-ventas','ventas-historial'); } else if(typeof goToHistorial==='function'){ goToHistorial(); }">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-clock"/></svg>
            <span>Ver Historial de Ventas</span>
          </button>
          <button type="button" class="h-btn-icon copilot-btn-discard" onclick="discardCopilotCard('${cardId}')" title="Cerrar">✕</button>
        </div>
      </div>
    `);
    return;
  }

  // CASO B: GASTOS POR CATEGORÍA
  if (queryType === 'gastos_por_categoria') {
    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7);
    const currentYear = now.getFullYear();

    const catTotals = {};
    let totalGastosPeriodo = 0;

    (allGastos || []).forEach(g => {
      if (!g || g.deducible === false) return;
      const f = g.fecha || '';
      let match = false;
      if (periodo === 'mes' && f.startsWith(currentMonth)) match = true;
      else if (periodo === 'año' && f.startsWith(String(currentYear))) match = true;
      else if (periodo === 'todo') match = true;
      else if (periodo === 'trimestre') {
        const m = parseInt(f.slice(5, 7), 10);
        const currentQ = Math.floor(now.getMonth() / 3) + 1;
        const gQ = Math.floor((m - 1) / 3) + 1;
        if (f.startsWith(String(currentYear)) && gQ === currentQ) match = true;
      } else {
        match = f.startsWith(currentMonth);
      }

      if (match) {
        const cat = g.categoria || 'corriente';
        const val = parseFloat(g.base || g.total) || 0;
        catTotals[cat] = (catTotals[cat] || 0) + val;
        totalGastosPeriodo += val;
      }
    });

    const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const topCats = sortedCats.slice(0, 5);

    const barsHtml = topCats.length > 0 ? topCats.map(([cat, val]) => {
      const pct = totalGastosPeriodo > 0 ? Math.round((val / totalGastosPeriodo) * 100) : 0;
      const catLabel = (typeof CATEGORY_NAMES !== 'undefined' && CATEGORY_NAMES[cat]) ? CATEGORY_NAMES[cat].replace(/^[^\wáéíóú]+/, '') : cat;
      return `
        <div class="copilot-analytics-bar-wrap">
          <div class="copilot-analytics-bar-header">
            <span>${escapeHtml(catLabel)}</span>
            <strong>${val.toFixed(2)} € (${pct}%)</strong>
          </div>
          <div class="copilot-analytics-progress">
            <div class="copilot-analytics-progress-fill" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    }).join('') : '<div style="font-size:11.5px; color:var(--text-dim); padding:6px;">No se registraron gastos en este periodo.</div>';

    const periodoLabel = periodo === 'año' ? `Año ${currentYear}` : (periodo === 'trimestre' ? 'Trimestre actual' : 'Mes actual');

    appendCopilotBubble('assistant', `
      <div id="${cardId}" class="copilot-analytics-card">
        <div class="copilot-card-header">
          <div class="copilot-card-title-box">
            <span class="copilot-card-icon">🏷️</span>
            <div>
              <span class="copilot-card-badge">Desglose de Gastos</span>
              <span class="copilot-confidence">${periodoLabel}</span>
            </div>
          </div>
          <span class="copilot-tax-reserve-pill">Agregación Local</span>
        </div>

        <p class="copilot-card-summary">${escapeHtml(summary || `Distribución de costes operativos en ${periodoLabel}`)}</p>

        <div class="copilot-analytics-kpis">
          <div class="copilot-analytics-kpi">
            <span class="kpi-title">Total Gastos Periodo:</span>
            <span class="kpi-num">${totalGastosPeriodo.toFixed(2)} €</span>
          </div>
          <div class="copilot-analytics-kpi">
            <span class="kpi-title">Categorías Activas:</span>
            <span class="kpi-num">${sortedCats.length}</span>
          </div>
        </div>

        <div class="copilot-analytics-list" style="margin-top:4px;">
          ${barsHtml}
        </div>

        ${treasuryNudgeHtml}
        ${legalNoteHtml}

        <div class="copilot-card-actions">
          <button type="button" class="h-btn primary copilot-btn-confirm" onclick="toggleFloatingHelp(false); if(typeof switchV2Hub==='function'){ switchV2Hub('hub-gastos','gastos-lista'); } else if(typeof goToGastosDirect==='function'){ goToGastosDirect(); }">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-tag"/></svg>
            <span>Ver Panel de Gastos</span>
          </button>
          <button type="button" class="h-btn-icon copilot-btn-discard" onclick="discardCopilotCard('${cardId}')" title="Cerrar">✕</button>
        </div>
      </div>
    `);
    return;
  }

  // CASO C: TOP CLIENTES
  if (queryType === 'top_clientes') {
    const clientMap = {};
    let totalFacturado = 0;

    (allDocs || []).forEach(doc => {
      if (doc.type !== 'factura' || doc.isOmitted || doc.status === 'anulada') return;
      const cli = (doc.cliente || 'Cliente Varios').trim();
      const val = parseFloat(doc.total) || 0;
      totalFacturado += val;
      if (!clientMap[cli]) {
        clientMap[cli] = { count: 0, total: 0 };
      }
      clientMap[cli].count += 1;
      clientMap[cli].total += val;
    });

    const sortedClients = Object.entries(clientMap).sort((a, b) => b[1].total - a[1].total).slice(0, 5);

    const clientRowsHtml = sortedClients.length > 0 ? sortedClients.map(([cli, data], idx) => {
      const pct = totalFacturado > 0 ? Math.round((data.total / totalFacturado) * 100) : 0;
      return `
        <div class="copilot-analytics-row">
          <div>
            <strong>#${idx + 1} ${escapeHtml(cli)}</strong>
            <span style="font-size:10px; color:var(--text-dim); display:block;">${data.count} factura(s)</span>
          </div>
          <div style="text-align:right;">
            <strong>${data.total.toFixed(2)} €</strong>
            <span style="font-size:10px; color:var(--text-dim); display:block;">${pct}% del total</span>
          </div>
        </div>
      `;
    }).join('') : '<div style="font-size:11.5px; color:var(--text-dim); padding:6px;">No hay clientes facturados todavía.</div>';

    appendCopilotBubble('assistant', `
      <div id="${cardId}" class="copilot-analytics-card">
        <div class="copilot-card-header">
          <div class="copilot-card-title-box">
            <span class="copilot-card-icon">🏆</span>
            <div>
              <span class="copilot-card-badge">Ranking de Clientes Clave</span>
              <span class="copilot-confidence">${sortedClients.length} principales</span>
            </div>
          </div>
          <span class="copilot-tax-reserve-pill">Concentración CRM</span>
        </div>

        <p class="copilot-card-summary">${escapeHtml(summary || 'Tus principales clientes ordenados por volumen facturado')}</p>

        <div class="copilot-analytics-kpis">
          <div class="copilot-analytics-kpi">
            <span class="kpi-title">Volumen Total Facturado:</span>
            <span class="kpi-num success">${totalFacturado.toFixed(2)} €</span>
          </div>
          <div class="copilot-analytics-kpi">
            <span class="kpi-title">Clientes Distintos:</span>
            <span class="kpi-num">${Object.keys(clientMap).length}</span>
          </div>
        </div>

        <div class="copilot-analytics-list">
          ${clientRowsHtml}
        </div>

        ${treasuryNudgeHtml}
        ${legalNoteHtml}

        <div class="copilot-card-actions">
          <button type="button" class="h-btn primary copilot-btn-confirm" onclick="toggleFloatingHelp(false); if(typeof switchV2Hub==='function'){ switchV2Hub('hub-crm','crm-clientes'); }">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-users"/></svg>
            <span>Ver Directorio CRM</span>
          </button>
          <button type="button" class="h-btn-icon copilot-btn-discard" onclick="discardCopilotCard('${cardId}')" title="Cerrar">✕</button>
        </div>
      </div>
    `);
    return;
  }

  // CASO D: RESUMEN DE PERIODO / BALANCE OPERATIVO
  const taxEst = await calculateQuarterlyTaxEstimate();
  const margenNeto = taxEst.rendimientoNeto;
  appendCopilotBubble('assistant', `
    <div id="${cardId}" class="copilot-analytics-card">
      <div class="copilot-card-header">
        <div class="copilot-card-title-box">
          <span class="copilot-card-icon">📈</span>
          <div>
            <span class="copilot-card-badge">Balance de Rendimiento</span>
            <span class="copilot-confidence">${taxEst.quarter}T ${taxEst.year}</span>
          </div>
        </div>
        <span class="copilot-tax-reserve-pill">Cálculo Local</span>
      </div>

      <p class="copilot-card-summary">${escapeHtml(summary || 'Resumen operativo de ingresos, gastos y margen neto')}</p>

      <div class="copilot-analytics-kpis">
        <div class="copilot-analytics-kpi">
          <span class="kpi-title">Ingresos Base Facturados:</span>
          <span class="kpi-num success">${taxEst.ingresosBase.toFixed(2)} €</span>
        </div>
        <div class="copilot-analytics-kpi">
          <span class="kpi-title">Gastos Deducibles Base:</span>
          <span class="kpi-num">${taxEst.gastosBase.toFixed(2)} €</span>
        </div>
      </div>

      <div class="copilot-total-strip">
        <div class="copilot-total-breakdown">
          <span>Rendimiento neto de explotación</span>
        </div>
        <div class="copilot-total-final">
          <span class="lbl" style="font-size:11px; font-weight:700; color:var(--text-dim);">BENEFICIO NETO:</span>
          <span class="val-total" style="font-size:14px; font-weight:800; color:${margenNeto >= 0 ? '#10b981' : '#ef4444'};">${margenNeto.toFixed(2)} €</span>
        </div>
      </div>

      ${treasuryNudgeHtml}
      ${legalNoteHtml}

      <div class="copilot-card-actions">
        <button type="button" class="h-btn primary copilot-btn-confirm" onclick="toggleFloatingHelp(false); if(typeof switchV2Hub==='function'){ switchV2Hub('hub-fiscal','fiscal-modelos'); }">
          <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-building"/></svg>
          <span>Ver Modelos Fiscales</span>
        </button>
        <button type="button" class="h-btn-icon copilot-btn-discard" onclick="discardCopilotCard('${cardId}')" title="Cerrar">✕</button>
      </div>
    </div>
  `);
}

function recalculateCopilotGastoCard(cardId, trigger) {
  const baseInput = document.getElementById(`${cardId}-base`);
  const ivaSelect = document.getElementById(`${cardId}-iva`);
  const irpfSelect = document.getElementById(`${cardId}-irpf`);
  const ivaAmtEl = document.getElementById(`${cardId}-iva-amt`);
  const irpfAmtEl = document.getElementById(`${cardId}-irpf-amt`);
  const irpfWrap = document.getElementById(`${cardId}-irpf-wrap`);
  const totalEl = document.getElementById(`${cardId}-total`);

  if (!baseInput || !ivaSelect || !totalEl) return;

  const base = parseFloat(baseInput.value) || 0;
  const ivaRate = parseInt(ivaSelect.value, 10) || 0;
  const irpfRate = irpfSelect ? (parseInt(irpfSelect.value, 10) || 0) : 0;

  const ivaAmt = Math.round(base * (ivaRate / 100) * 100) / 100;
  const irpfAmt = Math.round(base * (irpfRate / 100) * 100) / 100;
  const total = Math.round((base + ivaAmt - irpfAmt) * 100) / 100;

  if (ivaAmtEl) ivaAmtEl.textContent = `${ivaAmt.toFixed(2)} €`;
  if (irpfAmtEl) irpfAmtEl.textContent = `${irpfAmt.toFixed(2)} €`;
  if (irpfWrap) irpfWrap.style.display = irpfRate > 0 ? 'inline' : 'none';
  totalEl.textContent = `${total.toFixed(2)} €`;
}

async function confirmAndSaveCopilotGasto(cardId) {
  const card = document.getElementById(cardId);
  if (!card) return;

  const provInput = document.getElementById(`${cardId}-prov`);
  const concInput = document.getElementById(`${cardId}-conc`);
  const fechaInput = document.getElementById(`${cardId}-fecha`);
  const catSelect = document.getElementById(`${cardId}-cat`);
  const baseInput = document.getElementById(`${cardId}-base`);
  const ivaSelect = document.getElementById(`${cardId}-iva`);
  const irpfSelect = document.getElementById(`${cardId}-irpf`);

  const proveedor = provInput ? provInput.value.trim() : 'Proveedor';
  const concepto = concInput ? concInput.value.trim() : 'Gasto operativo';
  const fecha = (fechaInput && fechaInput.value) ? fechaInput.value : new Date().toISOString().slice(0, 10);
  const categoria = catSelect ? catSelect.value : 'corriente';
  const base = parseFloat(baseInput ? baseInput.value : 0) || 0;
  const ivaRate = parseInt(ivaSelect ? ivaSelect.value : 21, 10) || 21;
  const irpfRate = parseInt(irpfSelect ? irpfSelect.value : 0, 10) || 0;

  const ivaAmt = Math.round(base * (ivaRate / 100) * 100) / 100;
  const irpfAmt = Math.round(base * (irpfRate / 100) * 100) / 100;
  const total = Math.round((base + ivaAmt - irpfAmt) * 100) / 100;

  const gasto = {
    fecha,
    proveedor,
    concepto,
    base,
    ivaRate,
    ivaAmt,
    irpfRate,
    irpfAmt,
    total,
    tipo: (categoria === 'maquinaria' || base > 300) ? 'inversion' : 'corriente',
    categoria,
    categoriaOtro: '',
    bolsillo: 'empresa',
    status: 'pagado',
    timestamp: new Date(fecha).getTime() || Date.now()
  };

  // Auto-link/save provider in CRM if new
  if (proveedor && typeof getAllProveedoresFromDB === 'function' && typeof saveProveedorToDB === 'function') {
    try {
      const allProv = await getAllProveedoresFromDB();
      const match = (allProv || []).find(p => (p.nombre || '').trim().toLowerCase() === proveedor.toLowerCase());
      if (!match) {
        await saveProveedorToDB({
          nombre: proveedor,
          nif: '',
          direccion: '',
          contacto: '',
          telefono: '',
          email: '',
          notas: 'Añadido automáticamente vía Copiloto IA'
        });
      }
    } catch (provErr) {
      console.warn('Auto-save provider warning:', provErr);
    }
  }

  if (typeof saveGastoToDB === 'function') {
    await saveGastoToDB(gasto);
  }
  if (typeof renderGastosList === 'function') {
    await renderGastosList();
  }
  if (typeof updateDashboard === 'function') {
    updateDashboard();
  }

  card.innerHTML = `
    <div class="copilot-card-success">
      <span style="font-size:18px;">✅</span>
      <div>
        <div style="font-weight:800; color:#10b981; font-size:12.5px;">¡Gasto guardado con éxito!</div>
        <div style="font-size:11px; color:var(--text-dim); margin-top:2px;">
          <strong>${escapeHtml(proveedor)}</strong> · ${total.toFixed(2)} € (${categoria})
        </div>
      </div>
      <button type="button" class="h-btn" onclick="toggleFloatingHelp(false); if(typeof goToGastosDirect==='function') goToGastosDirect();" style="margin-left:auto; font-size:11px; padding:4px 8px; border-radius:6px; cursor:pointer;">
        Ver en Gastos
      </button>
    </div>
  `;
}

function openCopilotGastoInFullView(cardId) {
  const provInput = document.getElementById(`${cardId}-prov`);
  const concInput = document.getElementById(`${cardId}-conc`);
  const fechaInput = document.getElementById(`${cardId}-fecha`);
  const catSelect = document.getElementById(`${cardId}-cat`);
  const baseInput = document.getElementById(`${cardId}-base`);
  const ivaSelect = document.getElementById(`${cardId}-iva`);
  const irpfSelect = document.getElementById(`${cardId}-irpf`);

  const prov = provInput ? provInput.value : '';
  const conc = concInput ? concInput.value : '';
  const fecha = fechaInput ? fechaInput.value : '';
  const cat = catSelect ? catSelect.value : '';
  const base = baseInput ? baseInput.value : '';
  const iva = ivaSelect ? ivaSelect.value : '21';
  const irpf = irpfSelect ? irpfSelect.value : '0';

  toggleFloatingHelp(false);
  if (typeof goToGastosDirect === 'function') goToGastosDirect();

  setTimeout(() => {
    const pEl = document.getElementById('g-proveedor');
    const cEl = document.getElementById('g-concepto');
    const fEl = document.getElementById('g-fecha');
    const bEl = document.getElementById('g-base');
    const iEl = document.getElementById('g-iva-rate');
    const irEl = document.getElementById('g-irpf-rate');
    const catEl = document.getElementById('g-categoria');

    if (pEl && prov) pEl.value = prov;
    if (cEl && conc) cEl.value = conc;
    if (fEl && fecha) fEl.value = fecha;
    if (bEl && base) bEl.value = base;
    if (iEl && iva) iEl.value = iva;
    if (irEl && irpf) irEl.value = irpf;
    if (catEl && cat) catEl.value = cat;

    if (typeof calcularTotalGasto === 'function') calcularTotalGasto();
  }, 200);
}

async function openCopilotDocInEditor(cardId, docMode) {
  const card = document.getElementById(cardId);
  const cliInput = document.getElementById(`${cardId}-cliente`);
  const nifInput = document.getElementById(`${cardId}-nif`);

  const cliente = cliInput ? cliInput.value.trim() : '';
  const nif = nifInput ? nifInput.value.trim() : '';

  let rawData = {};
  if (card && card.dataset.doc) {
    try {
      rawData = JSON.parse(decodeURIComponent(card.dataset.doc));
    } catch (e) {}
  }

  toggleFloatingHelp(false);

  if (typeof goToEditor === 'function') {
    await goToEditor(docMode);

    setTimeout(() => {
      const cliEl = document.getElementById('f-cliente');
      const dniEl = document.getElementById('f-dni');
      if (cliEl && cliente) cliEl.value = cliente;
      if (dniEl && nif) dniEl.value = nif;

      if (rawData.items && Array.isArray(rawData.items) && rawData.items.length > 0) {
        partidas = rawData.items.map(it => ({
          desc: it.descripcion || it.desc || 'Servicio / Producto',
          cant: parseFloat(it.cantidad || it.cant) || 1,
          precio: parseFloat(it.precio) || 0,
          iva: parseInt(it.iva_rate || it.iva, 10) || 21,
          unidad: 'uds'
        }));
        if (typeof renderPartidas === 'function') renderPartidas();
        if (typeof calcTotals === 'function') calcTotals();
      }
    }, 200);
  }
}

function discardCopilotCard(cardId) {
  const card = document.getElementById(cardId);
  if (card) {
    card.style.opacity = '0.4';
    card.style.pointerEvents = 'none';
    card.innerHTML = `<span style="font-size:11px; color:var(--text-dim); font-style:italic;">Propuesta descartada</span>`;
    setTimeout(() => {
      if (card && card.parentElement && card.parentElement.classList.contains('copilot-bubble')) {
        card.parentElement.remove();
      }
    }, 800);
  }
}

// Window exposures
window.switchFloatingHelpTab = switchFloatingHelpTab;
window.updateCopilotStatusIndicator = updateCopilotStatusIndicator;
window.handleCopilotPromptKeyDown = handleCopilotPromptKeyDown;
window.initCopilotVoiceRecognition = initCopilotVoiceRecognition;
window.toggleCopilotVoiceRecording = toggleCopilotVoiceRecording;
window.updateCopilotMicUI = updateCopilotMicUI;
window.submitCopilotPrompt = submitCopilotPrompt;
window.renderCopilotActionResult = renderCopilotActionResult;
window.recalculateCopilotGastoCard = recalculateCopilotGastoCard;
window.confirmAndSaveCopilotGasto = confirmAndSaveCopilotGasto;
window.openCopilotGastoInFullView = openCopilotGastoInFullView;
window.openCopilotDocInEditor = openCopilotDocInEditor;
window.discardCopilotCard = discardCopilotCard;
window.calculateQuarterlyTaxEstimate = calculateQuarterlyTaxEstimate;
window.executeLocalFinancialAnalytics = executeLocalFinancialAnalytics;
window.getMicroTreasuryNudgeHtml = getMicroTreasuryNudgeHtml;
