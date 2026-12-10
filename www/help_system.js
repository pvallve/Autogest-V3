/**
 * AUTOGEST V2 - Contextual Help & Legal Guidance System
 * Sistema de ayuda contextual, tooltips legales y puente directo a la Wikia.
 */

const HELP_TEXTS = {
  "dashboard-summary": {
    "title": "Resumen Financiero",
    "text": "Calcula tus ingresos netos y gastos basándose en las facturas emitidas y compras cargadas dentro del período seleccionado (Mes, Trimestre o Año). Las amortizaciones de inversión se calculan de manera prorrateada."
  },
  "dashboard-taxes": {
    "title": "Previsión de Impuestos",
    "text": "Muestra una estimación en tiempo real del IVA e IRPF (Modelo 130) acumulados durante el período seleccionado, recomendándote una reserva de efectivo para tus próximas declaraciones trimestrales."
  },
  "dashboard-pending": {
    "title": "Ptes. de Cobro",
    "text": "Muestra la cantidad total de facturas emitidas que aún están pendientes de recibir pago. Te ayuda a mantener un control estricto del estado de tu flujo de caja."
  },
  "dashboard-presupuestos": {
    "title": "Presupuestos Emitidos",
    "text": "Indica el recuento de propuestas comerciales aceptadas por tus clientes frente a las que aún están pendientes de confirmación."
  },
  "config-emisor": {
    "title": "Datos del Emisor",
    "text": "Introduce aquí los datos fiscales que aparecerán legalmente en las cabeceras de tus facturas y presupuestos, incluyendo el NIF y el nuevo correo de contacto comercial."
  },
  "jurisdiccion-territorial": {
    "title": "Jurisdicción Territorial y Régimen Fiscal",
    "text": "AUTOGEST detecta automáticamente tu Comunidad Autónoma y régimen tributario a partir de tu Código Postal (Península/Baleares: IVA, Canarias: IGIC - Mod. 420/425, País Vasco: TicketBAI/Batuz, Navarra: Foral, Ceuta/Melilla: IPSI). Puedes forzar manualmente otro régimen si operas desde otra comunidad, en cuyo caso la app te advertirá de los requisitos de establecimiento permanente y reglas de localización (Arts. 69/70 Ley del IVA)."
  },
  "config-marca": {
    "title": "Personalización de Marca",
    "text": "Sube tu logotipo comercial (.png, .jpg o .webp). Se inyectará automáticamente en la barra superior de navegación y en el membrete de todos tus documentos en PDF."
  },
  "config-tema": {
    "title": "Tema de la Interfaz",
    "text": "Personaliza los colores de tu área de trabajo. Puedes elegir entre el elegante Cobre por defecto, el verde Esmeralda, el azul Zafiro o el púrpura Amatista."
  },
  "config-bancarios": {
    "title": "Datos Bancarios de Cobro",
    "text": "Establece la cuenta bancaria donde quieres recibir los pagos. Estos datos se inyectarán de forma automática en los pies de página de tus facturas."
  },
  "config-preferencias": {
    "title": "Preferencias de Negocio",
    "text": "Configura tus tasas de IVA por defecto (por ejemplo, el 21% general o el 10% reducido) y el porcentaje de anticipo estándar para tus propuestas."
  },
  "config-backups": {
    "title": "Copias de Seguridad (Backups)",
    "text": "Administra tus copias de seguridad locales. Puedes activar el guardado automático de 5 minutos, descargar copias físicas a tu disco o restaurar tu base de datos a cualquier punto de las últimas 48 horas."
  },
  "editor-numeracion": {
    "title": "Numeración y Serie",
    "text": "Fija el número de factura o presupuesto. La app calcula series correlativas en base al año y mes actual, pero eres libre de editar cualquier numeración a tu gusto."
  },
  "editor-cliente": {
    "title": "Ficha del Cliente",
    "text": "Escribe el nombre del cliente. El autocompletado inteligente te sugerirá clientes antiguos para autocompletar su dirección, NIF y persona de contacto en 1 clic."
  },
  "editor-concepto": {
    "title": "Concepto General",
    "text": "Es el título de la factura o presupuesto, que describe el trabajo o proyecto global de forma concisa."
  },
  "editor-partidas": {
    "title": "Partidas y Precios",
    "text": "Desglosa las líneas del presupuesto o factura indicando descripción, cantidad y precio unitario. Puedes arrastrarlas para reordenarlas de forma táctil."
  },
  "editor-ajustes": {
    "title": "Ajustes de Impuestos",
    "text": "Cambia las tasas de IVA de este documento o aplica retenciones del IRPF de autónomos (15% general, 7% de nuevo autónomo o manual)."
  },
  "editor-pago": {
    "title": "Plazos de Anticipo",
    "text": "Indica si requieres un cobro previo antes de comenzar el trabajo. El sistema redactará las cláusulas de pago oportunas de forma automatizada en el PDF."
  },
  "editor-bancarios": {
    "title": "Datos Bancarios Especiales",
    "text": "Sobrescribe los datos de transferencia bancaria por defecto solo para este documento si es necesario."
  },
  "intracomunitarias": {
    "title": "Operaciones Intracomunitarias",
    "text": "Actívalo si vendes servicios/bienes a clientes en otros países de la Unión Europea (con NIF-IVA de operador intracomunitario - ROI) o recibes facturas de proveedores europeos (como Google, Meta, etc.). Habilitará la simulación del Modelo 349."
  },
  "extracomunitarias": {
    "title": "Operaciones Extracomunitarias",
    "text": "Actívalo si comercias con clientes o proveedores fuera de la Unión Europea (ej. EE.UU., Asia). Estas operaciones de exportación e importación están exentas de IVA pero requieren tratamiento aduanero específico."
  },
  "iae_info": {
    "title": "Tu Epígrafe IAE",
    "text": "Introduce el código numérico de tu actividad en Hacienda. AUTOGEST filtrará automáticamente los modelos trimestrales que debes presentar."
  },
  "gastos_categorias": {
    "title": "Clasificación de Gastos",
    "text": "Selecciona el origen exacto de tu factura. AUTOGEST se encargará de limitar el importe según la normativa fiscal vigente."
  },
  "gasto-form": {
    "title": "Añadir Gasto Deducible",
    "text": "Registra cualquier gasto corriente de tu negocio o inversión amortizable. El motor contable evaluará su deducibilidad en tus impuestos correspondientes."
  },
  "gasto-recurrente-form": {
    "title": "Gastos Fijos o Recurrentes",
    "text": "Configura tus cuotas de alquiler, seguros, gestoría o suscripciones periódicas. El motor autogenerará los recibos correspondientes en tu registro de forma automatizada."
  },
  "perfil-fiscal": {
    "title": "Perfil Fiscal de Actividad",
    "text": "Establece las directrices fiscales de tu negocio: comercio, servicios, operaciones en la UE (Modelo 349) o fuera de ella, y gestiona tus epígrafes del IAE activos."
  },
  "fiscal-resumen": {
    "title": "Resumen de Impuestos",
    "text": "Visualiza la simulación en tiempo real de tus borradores fiscales trimestrales (Modelos 303 y 130) y tu estimación de rendimiento neto del año."
  },
  "dashboard-nuevo-presupuesto": {
    "title": "Nuevo Presupuesto",
    "text": "Te permite elaborar y presupuestar proyectos para tus clientes. Puedes incluir partidas detalladas, establecer porcentajes de anticipo, retenciones de IRPF y tasas de IVA personalizadas antes de guardarlo o exportarlo a PDF."
  },
  "dashboard-nueva-factura": {
    "title": "Nueva Factura",
    "text": "Crea facturas de cobro directo para tus trabajos finalizados. El sistema generará la numeración correlativa automáticamente, aplicará tus datos bancarios y calculará las bases imponibles e impuestos correspondientes."
  },
  "dashboard-historial": {
    "title": "Historial y Registros",
    "text": "Consulta todos los presupuestos y facturas emitidos. Desde aquí puedes filtrar por tipo de documento, buscar clientes, descargar copias en PDF, registrar cobros y exportar tu facturación consolidada a Excel."
  },
  "dashboard-gastos": {
    "title": "Gestión de Gastos",
    "text": "Registra las compras y gastos deducibles de tu actividad comercial, incluyendo bienes de inversión amortizables. Te permite adjuntar conceptos y ver la evolución gráfica de tus salidas de dinero."
  },
  "dashboard-modelos-impuestos": {
    "title": "Modelos de Impuestos",
    "text": "Calcula de forma simulada los borradores de tus declaraciones trimestrales ante Hacienda (Modelos 303 de IVA, 130 de IRPF y 036). Te ayuda a rellenar las casillas oficiales sin errores."
  },
  "dashboard-crm": {
    "title": "Directorio CRM",
    "text": "Gestor de base de datos de clientes y contactos. Crea facturas y presupuestos rápidamente."
  },
  "dashboard-productos": {
    "title": "Catálogo de Productos",
    "text": "Catálogo de productos y servicios. Reutilízalos al crear presupuestos y facturas."
  },
  "dashboard-patrimonio": {
    "title": "Módulo de Patrimonio",
    "text": "Realiza un seguimiento de tus activos personales y empresariales, como cuentas bancarias, inmuebles, acciones, fondos o criptomonedas. Te ayuda a calcular tu riqueza neta consolidada."
  },
  "patrimonio-total": {
    "title": "Patrimonio Neto Total",
    "text": "Es el valor total de todos tus bienes y derechos (activos) consolidados, una vez descontada la pérdida de valor por depreciación o amortización a lo largo del tiempo."
  },
  "patrimonio-liquidez": {
    "title": "Ratio de Liquidez",
    "text": "Indica qué porcentaje de tu patrimonio está disponible de forma inmediata o se puede convertir en efectivo rápidamente (efectivo, cuentas bancarias, acciones o criptomonedas frente a inmuebles o vehículos)."
  },
  "patrimonio-amortizacion": {
    "title": "Amortización Acumulada",
    "text": "Representa la pérdida de valor total acumulada de tus bienes depreciables (como vehículos, informática o inmuebles) desde su fecha de adquisición hasta hoy."
  },
  "activo-categoria": {
    "title": "Categoría del Activo",
    "text": "Clasifica tu bien para un mejor desglose en el gráfico y cálculo del ratio de liquidez. Por ejemplo: inmuebles, acciones/fondos, cripto, vehículos, efectivo u otros."
  },
  "activo-amortizable": {
    "title": "Activo Amortizable / Depreciable",
    "text": "Activa esta opción para bienes que pierden valor con el tiempo (como vehículos o equipos informáticos). El sistema calculará automáticamente su valor neto actual aplicando la tasa anual."
  },
  "activo-gasto-contabilidad": {
    "title": "Registrar en Contabilidad",
    "text": "Si está activado, creará automáticamente un registro de gasto/compra en tu sección de Gastos por el importe total y la fecha indicados, integrándolo en tus cálculos fiscales."
  },
  "dashboard-perfil": {
    "title": "Mi Perfil",
    "text": "Configura tus datos fiscales de emisor, dirección de facturación, cuenta bancaria, logotipo corporativo, tema visual de la interfaz y las opciones del RGPD o Registro Mercantil."
  },
  "dashboard-exportaciones": {
    "title": "Exportaciones e Informes",
    "text": "Centraliza todas las herramientas de exportación de AUTOGEST. Desde aquí puedes generar informes ejecutivos de posición global para inversores o socios (en PDF), exportar listados de facturas, gastos y resúmenes fiscales a Excel, y gestionar tus copias de seguridad locales."
  },
  "config-reta": {
    "title": "Cotización RETA (Ingresos Reales)",
    "text": "Desde 2023, la cuota de autónomos en España se calcula sobre tu rendimiento neto mensual real (ingresos menos gastos deducibles, aplicando un 7% de reducción para persona física o 3% para societarios). Se asigna uno de los 15 tramos oficiales, cada uno con una base de cotización mínima y máxima. Tu cuota mensual es el 31,5% en 2026 (incluyendo MEI del 0,9%) sobre la base elegida. Si cotizas por debajo del mínimo de tu tramo real, la Seguridad Social te exigirá regularizar (pagar) la diferencia tras presentar la declaración de la renta."
  },
  "config-reta-base": {
    "title": "Base de Cotización",
    "text": "Es el sueldo teórico mensual sobre el cual cotizas a la Seguridad Social. Según tus rendimientos netos mensuales, la Seguridad Social establece un rango (base mínima y máxima) para tu tramo. Puedes elegir cualquier base dentro de ese rango."
  },
  "config-reta-cuota": {
    "title": "Cuota Mensual RETA",
    "text": "Es el importe mensual que pagas a la Seguridad Social. Se calcula aplicando el 31,5% (2026 con MEI 0,9%) a tu Base de Cotización. Si cuentas con bonificaciones (como la Tarifa Plana de nuevo autónomo), puedes editar esta cantidad de forma manual para reflejar tu pago real."
  },
  "ventas-resumen": {
    "title": "Resumen de Cobros y Ventas",
    "text": "Muestra la distribución de tu facturación entre cobradas, pendientes de cobro en plazo y vencidas en mora, además de presupuestos en curso. Puedes activar \"Ocultar cobradas\" para enfocar el análisis en la deuda pendiente de cobro y evitar tensiones de liquidez."
  },
  "gastos-resumen": {
    "title": "Resumen de Pagos y Gastos",
    "text": "Muestra la distribución de tus compras entre gastos liquidados/pagados, pendientes de abono en plazo, vencidos y cuotas fijas o recurrentes. Puedes activar \"Ocultar pagados\" para enfocar el análisis en la salida de caja inminente y controlar la liquidez."
  },
  "agenda-pagos": {
    "title": "Agenda de Pagos",
    "text": "Te avisa de los pagos que vencen en los próximos 30 días."
  },
  "gastos-desglose": {
    "title": "Desglose por Categoría",
    "text": "Muestra visualmente cuánto gastas en cada categoría de negocio."
  },
  "gasto-bolsillo": {
    "title": "Bolsillo de Origen",
    "text": "Indica si has pagado este gasto con dinero personal o de la empresa. Útil para separar finanzas."
  },
  "gasto-plazos": {
    "title": "Financiación y Plazos",
    "text": "Configura compras financiadas: Préstamo (propiedad e IVA inicial), Leasing (opción a compra con amortización e intereses) o Renting (alquiler operativo con cuota íntegra deducible)."
  },
  "gasto-amortizacion": {
    "title": "Amortización",
    "text": "Activa esta opción para registrar este gasto como un bien de inversión que se devalúa con el tiempo (vehículos, informática, maquinaria)."
  },
  "gasto-recurrente-frecuencia": {
    "title": "Frecuencia de Cobro",
    "text": "Indica cada cuánto tiempo se te cobra este gasto (mensual, anual, etc.). AUTOGEST generará automáticamente los gastos basándose en esta frecuencia."
  },
  "gasto-recurrente-fechas": {
    "title": "Fechas del Gasto Recurrente",
    "text": "La fecha de inicio determina cuándo se registró el primer cobro. Si el servicio se cancela o tiene un límite, puedes establecer una fecha de fin."
  },
  "gastos-recurrentes-activos": {
    "title": "Gastos Recurrentes Activos",
    "text": "Lista todas tus suscripciones y pagos fijos actuales. Puedes editarlos, cancelarlos o ver su impacto mensual."
  },
  "gastos-registro": {
    "title": "Registro de Gastos",
    "text": "Es el historial completo de todos tus gastos y compras. Puedes buscar por proveedor o concepto."
  },
  "ayudas-oportunidades": {
    "title": "Buzón de Oportunidades y Subvenciones",
    "text": "AUTOGEST analiza de forma pasiva y privada convocatorias oficiales de subvenciones estatales, autonómicas y europeas (Kit Digital, bonificaciones de contratación, deducciones I+D). Gracias a la arquitectura Local-First y Privacidad Absoluta (Zero-Knowledge), el motor evalúa las reglas directamente en tu dispositivo (tu territorio fiscal, tipo de entidad, epígrafes IAE, facturación real y empleados) sin enviar jamás ningún dato contable o fiscal fuera de tu equipo."
  },
  "gasto-estado": {
    "title": "Estado del Pago",
    "text": "Indica si el gasto ya ha sido abonado o si está pendiente de pago. Los gastos pendientes te permiten llevar el control de tus deudas a proveedores y planificar tu tesorería antes del vencimiento."
  },
  "master-vehiculos": {
    "title": "Master de Vehículos de Empresa",
    "text": "Gestiona tu flota de vehículos afectos a la actividad. Permite asociar automáticamente la matrícula a las compras de combustible, mantenimiento o seguros, aplicando la presunción legal del 50% en turismos o el 100% en vehículos comerciales."
  },
  "master-inmuebles": {
    "title": "Master de Inmuebles y Suministros",
    "text": "Registra tus locales u oficina en casa. Calcula la deducción legal del 30% sobre el porcentaje de metros cuadrados dedicados a la actividad para suministros domésticos (luz, agua, gas, internet)."
  },
  "dietas-info": {
    "title": "Dietas de Manutención",
    "text": "Deduce tus comidas de trabajo en días laborables (hasta 26,67 € diarios en España o 48,08 € con pernocta). Requisito indispensable: abonado con tarjeta electrónica en un establecimiento de restauración y justificado con factura o ticket nominativo."
  },
  "fiscal-erd": {
    "title": "Empresa de Reducida Dimensión (ERD)",
    "text": "Incentivos fiscales para autónomos y micropymes con facturación inferior a 10M€. Permite amortización acelerada, libertad de amortización por creación de empleo y reserva de nivelación."
  },
  "fiscal-ric": {
    "title": "Reserva para Inversiones en Canarias (RIC)",
    "text": "Incentivo tributario del REF Canario que permite reducir hasta un 90% del beneficio neto en IRPF o Impuesto de Sociedades siempre que se reinvierta en activos fijos o creación de empleo en Canarias."
  },
  "regla-prorrata": {
    "title": "Regla de Prorrata (IVA / IGIC)",
    "text": "Aplica si realizas simultáneamente actividades que generan derecho a deducir IVA y otras exentas (ej. formación reglada o servicios médicos). Determina el porcentaje de IVA soportado deducible en gastos compartidos."
  },
  "beneficios-impuestos": {
    "title": "Previsión de Impuestos y Reservas",
    "text": "Calcula en tiempo real la reserva de liquidez que debes guardar en tu cuenta bancaria para afrontar las próximas autoliquidaciones trimestrales de IVA (Modelo 303) e IRPF (Modelo 130) sin sorpresas."
  },
  "config-security": {
    "title": "Seguridad y Bloqueo por PIN / Biometría",
    "text": "Protege el acceso a tus datos contables locales mediante un código PIN o reconocimiento biométrico del dispositivo (Touch ID, Windows Hello o sensor de huellas)."
  },
  "config-tipo-perfil": {
    "title": "Naturaleza Jurídica y Fiscal",
    "text": "Configura si operas como Autónomo Individual (Persona Física) o Sociedad Mercantil (SL/SA/Cooperativa). Esto adapta los cálculos de retenciones, cuotas de Seguridad Social e impuestos aplicables."
  },
  "actividad-exenta-iva": {
    "title": "Actividades Exentas de IVA",
    "text": "Indica si tu actividad profesional se encuentra exenta de IVA según el Artículo 20 de la Ley del IVA (como servicios sanitarios, enseñanza oficial o mediación de seguros). No repercutirás IVA en facturas ni deducirás IVA en compras."
  },
  "recargo-equivalencia": {
    "title": "Régimen Especial del Recargo de Equivalencia (Comercio Minorista)",
    "text": "Obligatorio para autónomos comerciantes minoristas que venden productos sin transformarlos (tiendas físicas o e-commerce). Tus proveedores te repercuten en sus facturas el IVA más un recargo adicional (+5,2% para IVA 21%, +1,4% para IVA 10% o +0,5% para IVA 4%) y lo ingresan directamente en Hacienda. A cambio, estás exento de presentar autoliquidaciones trimestrales de IVA (Modelo 303) por esta actividad, y el total soportado (Base + IVA + Recargo) se deduce íntegramente como mayor coste de compra en tu Modelo 130 (IRPF). Recuerda que deberás presentar puntualmente el Modelo 309 si realizas adquisiciones intracomunitarias o operaciones con inversión del sujeto pasivo."
  },
  "fisc-recargo": {
    "title": "Régimen Especial del Recargo de Equivalencia (Comercio Minorista)",
    "text": "Obligatorio para autónomos comerciantes minoristas que venden productos sin transformarlos (tiendas físicas o e-commerce). Tus proveedores te repercuten en sus facturas el IVA más un recargo adicional (+5,2% para IVA 21%, +1,4% para IVA 10% o +0,5% para IVA 4%) y lo ingresan directamente en Hacienda. A cambio, estás exento de presentar autoliquidaciones trimestrales de IVA (Modelo 303) por esta actividad, y el total soportado (Base + IVA + Recargo) se deduce íntegramente como mayor coste de compra en tu Modelo 130 (IRPF). Recuerda que deberás presentar puntualmente el Modelo 309 si realizas adquisiciones intracomunitarias o operaciones con inversión del sujeto pasivo."
  },
  "master-empleados": {
    "title": "Plantilla y Nóminas",
    "text": "Controla el coste de personal, cotizaciones a la Seguridad Social (TC1/TC2) y retenciones de IRPF a cuenta de tus trabajadores (Modelo 111)."
  },
  "fiscal-modelo-190": {
    "title": "Modelo 190: Resumen Anual de Retenciones IRPF",
    "text": "Declaración informativa anual que recopila todas las retenciones del IRPF practicadas en nóminas (Clave A) y facturas de profesionales (Clave G.01) declaradas en los Modelos 111 trimestrales. Debe presentarse en enero ante la AEAT con el NIF y percepciones de cada perceptor, cuadrando exactamente con el total acumulado en el año."
  },
  "fiscal-modelo-180": {
    "title": "Modelo 180: Resumen Anual de Retenciones por Alquileres",
    "text": "Declaración informativa anual que agrupa por arrendador todas las retenciones del 19% practicadas durante el ejercicio por alquiler de locales comerciales u oficinas (declaradas trimestralmente en el Modelo 115). Se presenta en enero ante la AEAT indicando el NIF del propietario y la referencia catastral del inmueble."
  },
  "assistant-info": {
    "title": "Asistente Inteligente Autogest",
    "text": "Asistente financiero y contable flotante local-first. Proporciona sugerencias contextuales según la pantalla en la que te encuentres, responde preguntas en lenguaje natural y te guía por la Wikia."
  },
  "ventas-inventario": {
    "title": "Ventas e Inventario (Epígrafes Comerciales)",
    "text": "Indica si tu actividad incluye la compraventa de mercancías o productos físicos (Sección 1 IAE). Modifica las obligaciones de facturación y exime de practicar retención de IRPF a tus clientes comerciales."
  },
  "servicios-profesionales": {
    "title": "Servicios Profesionales (Epígrafes Profesionales)",
    "text": "Indica si ejerces una actividad técnica, intelectual o creativa (Sección 2 IAE). Te obliga a aplicar retención del 15% (o 7% para nuevos autónomos) en facturas emitidas a empresas o autónomos en España."
  },
  "discapacidad-info": {
    "title": "Grado de Discapacidad Reconocida (≥33%)",
    "text": "Aumenta el mínimo personal y familiar exento en las estimaciones de IRPF y te informa de bonificaciones aplicables en las cuotas de cotización del RETA."
  },
  "terminos-rgpd": {
    "title": "Cláusula de Privacidad y RGPD",
    "text": "Texto legal sobre protección de datos que se inyecta automáticamente al pie de tus presupuestos y facturas en PDF para cumplir con el Reglamento General de Protección de Datos."
  },
  "config-sync": {
    "title": "Sincronización Cloud y Nube Privada",
    "text": "Permite sincronizar tu base de datos local cifrada con tu propio almacenamiento en la nube (Google Drive) para mantener sincronizados varios dispositivos bajo arquitectura Zero-Knowledge."
  },
  "config-importador": {
    "title": "Importador Universal de Datos",
    "text": "Permite importar tus facturas, gastos, clientes y catálogo de productos desde archivos de Excel (.xlsx) o CSV de otras herramientas de gestión."
  },
  "contrato-prestamo-socio-sociedad": {
    "title": "Préstamo Socio - Sociedad (Art. 18 LIS)",
    "text": "Operación vinculada que exige fijar tipo de interés de mercado, retener el 19% en el Modelo 123 y presentar el Modelo 600 exento para fecha fehaciente ante Hacienda."
  },
  "contrato-arrendamiento-socio-sl": {
    "title": "Arrendamiento Socio a Sociedad",
    "text": "Justifica el alquiler de inmuebles del socio a la SL a precios de mercado, con retención del 19% en el Modelo 115 y resumen anual Modelo 180."
  },
  "contrato-servicios-socio-sl": {
    "title": "Servicios Profesionales Socio - SL",
    "text": "Blindaje de la retribución del socio por servicios reales a valor de mercado, evitando presunciones de dividendos encubiertos o liberalidades."
  },
  "contrato-retribucion-flexible": {
    "title": "Acuerdo de Retribución Flexible",
    "text": "Sustituye hasta el 30% del salario bruto por conceptos exentos de IRPF (seguro médico hasta 500€/año/familiar, guardería, tarjeta restaurante)."
  },
  "contrato-nda-confidencialidad": {
    "title": "Acuerdo de Confidencialidad (NDA)",
    "text": "Protección de secretos empresariales (Ley 1/2019), know-how, cartera de clientes y algoritmos con cláusula penal económica por incumplimiento."
  },
  "contrato-alquiler-vivienda": {
    "title": "Arrendamiento de Vivienda (LAU)",
    "text": "Contrato según la Ley de Arrendamientos Urbanos (LAU 29/1994) con depósito obligatorio de fianza en el organismo autonómico oficial."
  },
  "contrato-alquiler-despacho-opcion-compra": {
    "title": "Arrendamiento con Opción a Compra",
    "text": "Combina alquiler mercantil de sede con prima de opción exclusiva y descuento de rentas mensuales sobre el precio final de compraventa."
  },
  "contrato-comodato-cesion-espacio": {
    "title": "Comodato / Cesión Gratuita de Espacio",
    "text": "Acredita ante la AEAT el uso legítimo de oficina o despacho (arts. 1740-1752 CC) sin que se presuma devengo de IVA ni alquiler ficticio."
  },
  "contrato-prestacion-servicios-obra": {
    "title": "Prestación de Servicios / SLA / Obra",
    "text": "Regula hitos de entrega, facturación de anticipos vinculada, penalizaciones por demora y transferencia de propiedad intelectual."
  },
  "contrato-reconocimiento-deuda": {
    "title": "Reconocimiento de Deuda y Pagos",
    "text": "Interrumpe la prescripción legal de cobro (art. 1973 CC), fija calendario de cuotas y justifica el deterioro fiscal por insolvencias en la AEAT."
  },
  "contrato-plantilla-libre": {
    "title": "Plantilla Libre de Contrato",
    "text": "Estructura jurídica canónica completa (encabezados, exponen, cláusulas libres y fuero) personalizable para cualquier acuerdo."
  },
  "simulador-prestamo-frances": {
    "title": "Cuadro de Amortización Francés",
    "text": "Calcula cuotas mensuales constantes y desglosa la devolución de principal frente a los intereses deducibles en el Impuesto de Sociedades."
  },
  "simulador-retribucion-flexible": {
    "title": "Simulador de Retribución en Especie",
    "text": "Calcula el ahorro neto en IRPF incorporando productos exentos y verificando el cumplimiento del límite legal del 30% del salario."
  },
  "producto-precio-iva": {
    "title": "IVA y Recargos en Productos",
    "text": "Configura el tipo impositivo de IVA (21%, 10%, 4%, 0%) y Recargo de Equivalencia aplicables a cada artículo de tu catálogo."
  },
  "producto-tipo-bien-servicio": {
    "title": "Bienes vs Servicios Profesionales",
    "text": "Diferencia entre la entrega de bienes comerciales y la prestación de servicios profesionales para determinar retenciones y libros contables."
  },
  "producto-exencion-iva": {
    "title": "Servicios Exentos de IVA (Art. 20)",
    "text": "Operaciones no sujetas a IVA como formación reglada, servicios médicos, odontología o mediación de seguros conforme a la Ley del IVA."
  },
  "crm-nif-vies": {
    "title": "Validación NIF-IVA Comunitario (VIES)",
    "text": "Verificación censal del NIF en la base de datos europea VIES para emitir o recibir facturas intracomunitarias sin IVA (Modelo 349)."
  },
  "crm-recargo-equivalencia": {
    "title": "Recargo de Equivalencia en Clientes",
    "text": "Régimen obligatorio para comerciantes minoristas autónomos que no transforman productos. Exime de presentar el Modelo 303."
  },
  "crm-retencion-profesional": {
    "title": "Retención de IRPF en Clientes",
    "text": "Obligación legal de aplicar retención del 15% (o 7% para nuevos autónomos) en facturas emitidas a empresas o profesionales en España."
  },
  "crm-sepa-mandato": {
    "title": "Domiciliación y Mandatos SEPA",
    "text": "Autorización formal del cliente para emitir órdenes de cobro bancario directo. Las modalidades B2B eliminan el derecho de devolución."
  },
  "gasto-cliente-crm": {
    "title": "Vinculación a Cliente/Proyecto CRM",
    "text": "Asocia compras y gastos directos a un cliente o proyecto específico para calcular su margen de beneficio neto real y rentabilidad acumulada en el CRM."
  },
  "gasto-deducibilidad-reglas": {
    "title": "Requisitos de Gasto Deducible",
    "text": "Criterios de Hacienda: afección exclusiva a la actividad, devengo en el ejercicio, registro contable y factura justificativa completa."
  },
  "gasto-ticket-vs-factura": {
    "title": "Factura Completa vs Ticket",
    "text": "Los tickets (facturas simplificadas) solo permiten deducir el gasto en IRPF/IS. Para deducir el IVA soportado se exige factura completa con NIF."
  },
  "gasto-criterio-caja": {
    "title": "Criterio de Caja en Gastos",
    "text": "El IVA de compras no se computa como deducible en el Modelo 303 hasta la fecha en que se efectúe el pago real de la factura."
  },
  "gasto-cuentas-pagar": {
    "title": "Gestión de Cuentas por Pagar",
    "text": "Planificación de tesorería y calendario de vencimientos de facturas de proveedores para evitar tensiones de liquidez."
  },
  "fiscal-modelo-303": {
    "title": "Modelo 303 (IVA Trimestral)",
    "text": "Autoliquidación periódica del IVA devengado a clientes menos el IVA soportado en compras deducibles (casilla 46: a ingresar o compensar)."
  },
  "fiscal-modelo-130": {
    "title": "Modelo 130 (IRPF Trimestral)",
    "text": "Pago fraccionado a cuenta de la Renta del 20% sobre el rendimiento neto acumulado para autónomos en Estimación Directa."
  },
  "fiscal-modelo-349": {
    "title": "Modelo 349 (Operaciones UE)",
    "text": "Declaración recapitulativa informativa de compras y ventas de bienes y servicios realizadas con empresas de la Unión Europea."
  },
  "fiscal-modelo-390": {
    "title": "Modelo 390 (Resumen Anual IVA)",
    "text": "Declaración informativa anual que recopila y cuadra los cuatro trimestres declarados en los Modelos 303 del ejercicio."
  },
  "fiscal-ficha-036": {
    "title": "Ficha Censal (Modelos 036 / 037)",
    "text": "Datos oficiales de alta, modificación censal, domicilio fiscal y epígrafes del IAE registrados en la Agencia Tributaria."
  },
  "fiscal-bolsillo-reserva": {
    "title": "Bolsillo de Provisión de Impuestos",
    "text": "Estimación matemática del efectivo que debes mantener reservado en cuenta para abonar las autoliquidaciones trimestrales sin descubierto."
  },
  "fiscal-ratio-liquidez": {
    "title": "Ratio de Liquidez y Tesorería",
    "text": "Relación entre activos líquidos disponibles (bancos, caja) y deudas a corto plazo para evaluar la solvencia inmediata del negocio."
  },
  "fiscal-financiacion-activos": {
    "title": "Financiación: Leasing vs Renting",
    "text": "Comparativa fiscal entre compra financiada, leasing financiero (con opción de compra) y renting operativo (cuota 100% deducible)."
  },
  "editor-inversion-sujeto-pasivo": {
    "title": "Inversión del Sujeto Pasivo (ISP)",
    "text": "Mecanismo legal (art. 84 LIVA) donde la obligación de autorrepercutir el IVA recae en el destinatario de la factura."
  },
  "editor-gastos-suplidos": {
    "title": "Gastos Suplidos en Factura",
    "text": "Cantidades pagadas en nombre y por cuenta del cliente con factura original a su NIF. No devengan IVA ni retención de IRPF."
  },
  "editor-factura-rectificativa": {
    "title": "Facturas Rectificativas y Abonos",
    "text": "Documento oficial para subsanar errores de facturación, devoluciones de mercancía o recuperar el IVA de facturas incobrables."
  },
  "config-local-first": {
    "title": "Privacidad Local-First",
    "text": "Tus datos contables residen exclusivamente en tu navegador y dispositivo, sin almacenamiento en servidores de terceros ni rastreo externo."
  },
  "config-seguridad-cifrado": {
    "title": "Cifrado y Seguridad de Datos",
    "text": "Protección de copias de seguridad mediante algoritmos de cifrado de última generación para evitar accesos no autorizados."
  },
  "sim-renta-modelo-100": {
    "title": "Simulador Modelo 100 (IRPF)",
    "text": "Previsión interactiva de la Declaración de la Renta anual aplicando la escala combinada estatal y autonómica, tramos progresivos y deducciones vigentes de la LIRPF."
  },
  "sim-renta-ingresos": {
    "title": "Rendimientos Íntegros Anuales",
    "text": "Suma de ingresos brutos anuales del trabajo: pensión pública de la Seguridad Social, salarios o rendimientos de planes de pensiones privados."
  },
  "sim-renta-gastos-deducibles": {
    "title": "Gastos Deducibles del Trabajo",
    "text": "Gastos legalmente deducibles en IRPF: cotizaciones a la Seguridad Social, cuotas a colegios profesionales obligatorios (hasta 500 €) y gastos generales del Art. 19 LIRPF."
  },
  "sim-renta-retenciones": {
    "title": "Retenciones y Pagos a Cuenta",
    "text": "Total de IRPF retenido a lo largo del año en tu nómina o pensión mensual por la Seguridad Social. Si superan tu cuota líquida, Hacienda te devolverá la diferencia."
  },
  "sim-renta-donaciones": {
    "title": "Deducción por Donaciones a ONGs",
    "text": "Desgravación en cuota según la Ley 49/2002: el 80% sobre los primeros 250 € donados en el año y el 40% (o 45% por fidelidad) sobre las cantidades restantes."
  },
  "sim-renta-edad": {
    "title": "Mínimo Personal por Edad",
    "text": "Parte de la renta no sujeta a tributación por cubrir necesidades básicas: General 5.550 €, a partir de 65 años 6.700 € y a partir de 75 años 8.100 €."
  },
  "beneficio-vivienda-mayor-65": {
    "title": "Exención Venta Vivienda Habitual",
    "text": "Art. 38.3 LIRPF: Los mayores de 65 años están 100% exentos de tributar por la plusvalía de su vivienda habitual, sin obligación de reinversión en otra casa."
  },
  "beneficio-renta-vitalicia": {
    "title": "Exención por Renta Vitalicia",
    "text": "La ganancia patrimonial por vender segundas residencias, acciones o fondos queda exenta hasta 240.000 € si se reinvierte en una renta vitalicia en 6 meses."
  },
  "beneficio-donaciones-hogar": {
    "title": "Deducción por Donaciones Benéficas",
    "text": "Desgravación directa del 80% en los primeros 250 € aportados a entidades acogidas a la Ley 49/2002 (Cruz Roja, Cáritas, protectoras, ONGs)."
  },
  "beneficio-descendientes-hogar": {
    "title": "Mínimo Familiar por Descendientes",
    "text": "Reducciones de IRPF por hijos menores de 25 años a cargo: 2.400 € (1º), 2.700 € (2º), 4.000 € (3º), 4.500 € (4º) más 2.800 € para menores de 3 años."
  },
  "beneficio-eficiencia-vivienda": {
    "title": "Obras de Eficiencia Energética",
    "text": "Deducciones del 20%, 40% y 60% en IRPF por obras que reduzcan la demanda térmica o el consumo de energía no renovable con certificado CEE."
  },
  "beneficio-vivienda-alquiler": {
    "title": "Vivienda Habitual y Alquiler",
    "text": "Deducción hipotecaria pre-2013 (hasta 1.356 € por titular) y deducciones autonómicas vigentes por alquiler de vivienda para el inquilino."
  },
  "perfil-jubilado-info": {
    "title": "Perfil Jubilado / Pensionista",
    "text": "Modo adaptado para el control de la pensión pública y privada, gastos de salud y farmacia, recibos del hogar, ahorro y simulación de la Renta anual."
  },
  "perfil-personal-info": {
    "title": "Perfil Cuentas Personales / Hogar",
    "text": "Modo adaptado a la economía doméstica: control de nóminas, presupuesto familiar 50/30/20, recibos recurrentes, fondo de emergencia y ahorro."
  },
  "wizard-saldo-inicial-info": {
    "title": "Saldo Inicial en Cuenta",
    "text": "Permite fijar la liquidez bancaria real de partida para que tu panel financiero y balance patrimonial coincidan con tus fondos disponibles."
  },
  "libros-registro-aeat": {
    "title": "Libros Registro Oficiales AEAT (Orden HAC/773/2019)",
    "text": "Formato normalizado oficial en hoja de cálculo (Excel XLSX) conforme a la Orden HAC/773/2019 de la Agencia Tributaria. Incluye las 3 hojas reglamentarias: Hoja 1 (Ingresos y Facturas Expedidas), Hoja 2 (Gastos y Facturas Recibidas) y Hoja 3 (Bienes de Inversión y Amortizaciones). Documento vinculante y directamente admisible ante cualquier requerimiento de inspección de Hacienda."
  },
  "paquete-gestoria-zip": {
    "title": "Paquete Integral para Gestoría (.ZIP)",
    "text": "Genera un archivo comprimido integral con el Libro Oficial AEAT en Excel, la carpeta /Facturas_e_Ingresos_PDF/, la carpeta /Gastos_y_Recibos/ (con todos los comprobantes, IBI, comunidad y seguros adjuntos, más sus fichas de auditoría contable) y el resumen ejecutivo de liquidación fiscal en texto."
  },
  "patrimonio-posicion-global": {
    "title": "Informe de Patrimonio y Posición Global",
    "text": "Resumen financiero de saldos bancarios consolidados, cartera de valores, inmuebles y patrimonio neto. Incluye ratios de liquidez, solvencia y amortización acumulada, exportable en PDF ejecutivo de una página para bancos o inversores."
  },
  "renta-web-aeat": {
    "title": "Resumen Fiscal Consolidado (Renta Web AEAT)",
    "text": "Informe desglosado diseñado para el traslado directo de importes a las casillas del programa oficial Renta Web de la AEAT (Modelo 100): rendimientos del trabajo, rendimientos del capital inmobiliario, ganancias patrimoniales, retenciones soportadas y deducciones por donaciones."
  },
  "capital-inmobiliario": {
    "title": "Rendimientos del Capital Inmobiliario (Alquileres)",
    "text": "Ingresos procedentes del arrendamiento de inmuebles. Son fiscalmente deducibles todos los gastos necesarios para su obtención (IBI, comunidad, seguros de hogar e impago, suministros, reparaciones) y la amortización legal del 3% anual sobre el valor de la construcción."
  },
  "exencion-vivienda-65": {
    "title": "Exención por Venta de Vivienda Habitual (>65 años)",
    "text": "Art. 38.3 LIRPF: Los contribuyentes mayores de 65 años están 100% exentos de tributar por la ganancia patrimonial derivada de la venta de su vivienda habitual, sin ninguna obligación de reinversión en otra casa."
  },
  "donaciones-deducciones": {
    "title": "Deducciones por Donaciones y Mecenazgo",
    "text": "Ley 49/2002: Desgravación en cuota de IRPF del 80% sobre los primeros 250 € donados en el año a entidades benéficas y ONGs, y del 40% (o 45% por fidelidad continuada de al menos 3 años) para el resto."
  },
  "pricing-power-calculator": {
    "title": "Calculadora de Tarifa Hora Mínima Viable (Pricing Power)",
    "text": "Calcula tu precio hora mínimo real absorbiendo tus costes fijos de estructura, tu cuota de autónomos RETA, la reserva fiscal de IRPF y tu sueldo neto objetivo sobre las horas efectivamente facturables del año (descontando vacaciones, festivos y horas de gestión comercial/administrativa no facturables)."
  },
  "genero-maternidad": {
    "title": "Género y Deducción por Maternidad (Art. 81 LIRPF)",
    "text": "Dato local-first utilizado para calcular la deducción por maternidad de hasta 1.200 € anuales (100 €/mes) por hijo menor de 3 años, gastos de guardería de hasta 1.000 € y bonificaciones de cuota RETA para autónomas."
  },
  "ascendientes-lirpf": {
    "title": "Mínimo por Ascendientes a Cargo (Art. 59 LIRPF)",
    "text": "Reducción en IRPF por padres o abuelos que convivan al menos 6 meses y no perciban rentas anuales superiores a 8.000 €: 1.150 € para mayores de 65 años (o con discapacidad ≥33%) y 2.550 € a partir de 75 años."
  },
  "beneficios-fiscales-mayores-65": {
    "title": "Ventajas Fiscales para Mayores de 65 y 75 Años",
    "text": "Exención del 100% en la ganancia patrimonial por venta de vivienda habitual (sin reinversión obligatoria), exención de hasta 240.000 € reinvertidos en rentas vitalicias e incremento del mínimo personal en la Renta."
  },
  "tarifa-hora-minima-viable": {
    "title": "Calculadora de Tarifa Hora Mínima Viable y Guardarraíl de Margen",
    "text": "Calcula tu precio hora mínimo real absorbiendo costes fijos, cuota RETA, IRPF y sueldo neto sobre horas realmente facturables (25h/sem), alertando en presupuestos si una partida destruye margen."
  },
  "autonomo-vs-sociedad-sl": {
    "title": "Diagnóstico Autónomo vs. Sociedad Limitada (SL / SLP)",
    "text": "Evalúa cuándo conviene crear una SL analizando tu rendimiento neto (>40.000€), IAE profesional (Ley 2/2007), tipos del IS Ley 7/2024 (19%/21% micropyme, 24% ERD, 15% nueva creación), regla del 75% de operaciones vinculadas y concentración de clientes para evitar riesgos de sociedad pantalla."
  },
  "fiscal-modelo-309": {
    "title": "Modelo 309 — Autoliquidación no periódica IVA",
    "text": "Obligatorio si estás en Recargo de Equivalencia, REAGP o exento de IVA (Art. 20 LIVA) y adquieres servicios/bienes intracomunitarios o con Inversión del Sujeto Pasivo (Google, Meta, SaaS UE): ingresas el IVA (y recargo en RE) sin poder deducirlo."
  },
  "fiscal-modelo-200": {
    "title": "Modelo 200 — Impuesto sobre Sociedades (Anual)",
    "text": "Liquidación anual del Impuesto sobre Sociedades (1 al 25 de julio). Aplica las escalas de la Ley 7/2024 vigentes en 2026: Microempresa INCN < 1M € (19% hasta 50.000 €, 21% exceso), PYME/ERD (24%), Nueva Creación (15%) o General (25%), restando BINs y pagos a cuenta del Modelo 202."
  },
  "fiscal-modelo-202": {
    "title": "Modelo 202 — Pagos Fraccionados Sociedades",
    "text": "Pagos a cuenta del IS presentados en octubre (2P), diciembre (3P) y abril (1P). Modalidad general Art. 40.2 LIS (18% de la casilla 599 del último Modelo 200) u opcional Art. 40.3 LIS (sobre base imponible corrida del año)."
  },
  "fiscal-modelo-123": {
    "title": "Modelo 123 — Retenciones Capital Mobiliario (19%)",
    "text": "Ingreso trimestral de la retención del 19% practicada sobre dividendos repartidos a socios o intereses abonados por préstamos del socio a la SL (operación vinculada Art. 18 LIS)."
  },
  "fiscal-modelo-193": {
    "title": "Modelo 193 — Resumen Anual Capital Mobiliario",
    "text": "Declaración informativa anual (1 al 31 de enero) con el desglose nominativo de perceptores y retenciones del 19% ingresadas trimestralmente en el Modelo 123."
  },
  "fiscal-modelo-131": {
    "title": "Modelo 131 — Estimación Objetiva (Módulos)",
    "text": "Pago fraccionado trimestral de IRPF para autónomos en Módulos (signos e índices AEAT): se aplica un porcentaje fijo (2%, 3% o 4% según asalariados, o 2% directo en actividades agrícolas/ganaderas/pesca sobre volumen de ingresos)."
  },
  "fiscal-modelo-369": {
    "title": "Modelo 369 — Ventanilla Única UE (OSS)",
    "text": "Régimen especial OSS para ventas B2C de bienes o servicios digitales a particulares de otros Estados de la UE cuando superas 10.000 € anuales (o por opción voluntaria). Tributa al tipo de IVA del país de destino sin presentarlo en el Modelo 303."
  },
  "fiscal-modelo-184": {
    "title": "Modelo 184 — Entidades en Atribución de Rentas",
    "text": "Informativa anual (mes de enero) para Comunidades de Bienes (CB) y Sociedades Civiles: la entidad liquida el IVA (M303) y atribuye sus beneficios y retenciones a cada comunero según su porcentaje de participación para tributar en su IRPF."
  },
  "fiscal-reagp": {
    "title": "REAGP — Régimen Especial Agricultura, Ganadería y Pesca",
    "text": "Exento de presentar Modelo 303. El agricultor o ganadero cobra una compensación a tanto alzado (+12% agrícola/forestal; +10,5% ganadero/pesca) reflejada en recibo agrario o factura, manteniendo control de operaciones UE/ISP vía Modelo 309."
  },
  "fiscal-artistas": {
    "title": "Colectivo Especial de Artistas (RD-ley 1/2023 y Ley 7/2024)",
    "text": "Incluye exoneración del Modelo 130 si más del 70% de ingresos del ejercicio previo tuvieron retención, tipo reducido de retención del 2% en contratos inferiores a 1 año y reducción del 30% por rendimientos irregulares Ley 7/2024 (sobre el exceso del 130% de la media de los últimos 3 años o 150.000 €)."
  },
  "fiscal-marinos-mineria": {
    "title": "Regímenes Especiales RETM (Marinos) y Minería",
    "text": "En el Régimen Especial de Trabajadores del Mar (ISM), los grupos 2ºA, 2ºB y 3º aplican coeficientes reductores de base de cotización (1/3, 50% y 2/3) sobre el tipo del 31,5% en 2026 (con MEI 0,9%). En Minería (RD 2366/1984), la simulación aplica coeficientes reductores de edad de jubilación."
  },
  "fiscal-cripto-fifo": {
    "title": "Tributación Cripto FIFO, Permutas y Airdrops (Art. 37.2 LIRPF)",
    "text": "Las transmisiones y permutas cripto-cripto se calculan estrictamente por método FIFO (First-In, First-Out) descontando ventas recompradas antes de 2 meses (regla antilavado Art. 33.5.f) en Base del Ahorro (19% a 30% en 2026). Los airdrops y staking sin transmisión van a Base General."
  },
  "fiscal-poker": {
    "title": "Ganancias de Juego Online / Póker en IRPF",
    "text": "Tributan como ganancia patrimonial en la Base General (Art. 33.5.d LIRPF) por el importe neto anual (retiradas/premios menos depósitos/entradas). Si el neto anual es negativo se declara 0 € y nunca compensa otras ganancias ni pérdidas de ejercicios previos."
  },
  "fiscal-modelo-721": {
    "title": "Modelo 721 — Monedas Virtuales en el Extranjero",
    "text": "Informativa obligatoria (1 de enero a 31 de marzo) si la suma de tus saldos en criptomonedas custodiadas en exchanges no españoles supera los 50.000 € a 31 de diciembre (o variación > 20.000 € respecto a declaración anterior)."
  },
  "fiscal-modelo-720": {
    "title": "Modelo 720 — Bienes y Derechos en el Extranjero",
    "text": "Informativa anual (enero–marzo) en tres bloques independientes (cuentas bancarias valorando 31/12 o saldo medio Q4; valores/acciones; inmuebles) con umbral de 50.000 € por bloque y redeclaración por incremento > 20.000 €."
  },
  "guia-editor-documentos": {
    "title": "Guía: Crear Presupuestos, Albaranes y Facturas",
    "text": "Flujo paso a paso de las 4 pestañas del editor: autocompletado de cliente, partidas sueltas, mano de obra viable, capítulos con sub-partidas a distinto IVA, sumatorio en vivo (Flotante o Al pie) y sellado PDF."
  },
  "guia-ciclo-presupuesto-anticipo-factura": {
    "title": "Guía: Presupuestos, Anticipos y Factura Final",
    "text": "Cómo marcar un presupuesto como Aceptado, elegir entre Factura de Anticipo oficial (recomendada si cambia el trimestre fiscal) o Entrega a cuenta en Tesorería, y emitir la Factura Final descontando automáticamente lo pagado."
  },
  "guia-albaranes-firma-agrupacion": {
    "title": "Guía: Albaranes con Firma Táctil y Agrupación",
    "text": "Recoge la firma en pantalla del cliente al entregar mercancía y selecciona varios albaranes pendientes de un mismo cliente en Historial para fusionarlos en una sola factura mensual."
  },
  "guia-anular-corregir-factura-sif": {
    "title": "Guía: Anular o Corregir una Factura (Serie R-)",
    "text": "Por ley (RD 1007/2023 SIF), las facturas emitidas quedan encadenadas con SHA-256 y no se pueden borrar. Usa Anular / Corregir (R) para emitir una rectificativa en 1 clic que deje el saldo neto en 0 € sin perder trazabilidad."
  },
  "guia-recuperar-iva-impagados": {
    "title": "Guía: Recuperar IVA de Impagados (Art. 80.Cuatro)",
    "text": "Tras 6 meses desde el devengo de una factura pendiente con IVA, el asistente marca la factura en Historial y genera la rectificativa por crédito incobrable para descontar ese IVA en tu próximo Modelo 303."
  },
  "guia-gastos-deducibles-mixtos": {
    "title": "Guía: Gastos de Casa (30%), Coche (50%) y Amortizaciones",
    "text": "Da de alta tu vivienda u oficina y tus vehículos en Ajustes para que los gastos de suministros y combustible calculen automáticamente su porcentaje deducible legal en IRPF e IVA."
  },
  "guia-facturar-extranjero-sin-iva": {
    "title": "Guía: Facturar a UE (VIES/OSS), Exportaciones y Canarias",
    "text": "Aplica IVA 0% seleccionando la cláusula de exención correcta del RD 1619/2012 (Art. 25 ROI, Art. 21 Exportación, Arts. 69/70 Canarias/ISP) o selecciona el país de destino B2C UE para liquidar mediante Modelo 369 OSS."
  },
  "guia-configurar-ia-escaner-tickets": {
    "title": "Guía: Activar Gratis el Copiloto IA y Escáner OCR",
    "text": "Crea en 20 segundos tu API Key gratuita de Google AI Studio (sin tarjeta) o conecta Ollama local 100% offline. Pégala en un clic para escanear tickets con cámara manteniendo cifrado AES-256 y redactado PII."
  },
  "guia-sincronizacion-pc-movil-backups": {
    "title": "Guía: Sincronización Cifrada PC ↔ Móvil y Fusión",
    "text": "Fija un PIN de cifrado AES-GCM 256, vincula tu propio Google Drive (carpeta oculta appDataFolder) o WebDAV y usa siempre Combinar Datos (Recomendado) si editas desde dos dispositivos para unir cambios sin perder facturas."
  },
  "guia-cierre-trimestral-aeat-gestoria": {
    "title": "Guía: Cierre Trimestral AEAT y Paquete ZIP Gestoría",
    "text": "Consulta las 12 Guías Casilla a Casilla para presentar modelos por tu cuenta o genera en 1 clic el Paquete ZIP con PDFs, Libros Excel y visor interactivo offline para tu asesor."
  }
};

const HELP_TO_WIKI_MAP = {
  "dashboard-summary": "fisc-rendimiento",
  "dashboard-taxes": "help-dashboard-taxes",
  "dashboard-pending": "fisc-liquidez",
  "dashboard-presupuestos": "factura-presupuesto",
  "dashboard-nuevo-presupuesto": "factura-presupuesto",
  "dashboard-nueva-factura": "factura-presupuesto",
  "dashboard-historial": "factura-presupuesto",
  "dashboard-gastos": "gastos-deducibles",
  "dashboard-modelos-impuestos": "modelo-303",
  "dashboard-crm": "dashboard-crm",
  "dashboard-productos": "dashboard-crm",
  "dashboard-patrimonio": "fisc-patrimonio",
  "dashboard-perfil": "ficha-censal",
  "dashboard-exportaciones": "backups-seguridad",
  "agenda-pagos": "fisc-liquidez",
  "ventas-resumen": "factura-presupuesto",
  "gastos-desglose": "gastos-deducibles",
  "gastos-resumen": "gastos-deducibles",
  "gasto-form": "gastos-deducibles",
  "gasto-bolsillo": "fisc-provision",
  "gasto-estado": "fisc-liquidez",
  "gastos_categorias": "gastos-deducibles",
  "master-vehiculos": "master-vehiculos",
  "master-inmuebles": "master-inmuebles",
  "dietas-info": "optimizacion-dietas",
  "gasto-plazos": "fisc-financiacion",
  "gasto-amortizacion": "bienes-inversion",
  "gasto-recurrente-form": "help-gasto-recurrente-form",
  "gasto-recurrente-frecuencia": "help-gasto-recurrente-form",
  "gasto-recurrente-fechas": "help-gasto-recurrente-form",
  "gastos-recurrentes-activos": "help-gasto-recurrente-form",
  "gastos-registro": "gastos-deducibles",
  "fiscal-resumen": "help-perfil-fiscal",
  "fiscal-modelo-190": "modelo-190",
  "fiscal-modelo-180": "modelos-111-115",
  "fiscal-erd": "fiscal-erd",
  "fiscal-ric": "fiscal-ric",
  "regla-prorrata": "regla-prorrata",
  "beneficios-impuestos": "fisc-provision",
  "intracomunitarias": "help-intracomunitarias",
  "extracomunitarias": "help-extracomunitarias",
  "iae_info": "help-iae_info",
  "perfil-fiscal": "help-perfil-fiscal",
  "actividad-exenta-iva": "actividad-exenta-iva",
  "recargo-equivalencia": "fisc-recargo",
  "fisc-recargo": "fisc-recargo",
  "jurisdiccion-territorial": "jurisdiccion-territorial",
  "ventas-inventario": "ventas-inventario",
  "servicios-profesionales": "servicios-profesionales",
  "discapacidad-info": "discapacidad-info",
  "patrimonio-total": "fisc-patrimonio",
  "patrimonio-liquidez": "fisc-liquidez",
  "patrimonio-amortizacion": "help-patrimonio-amortizacion",
  "activo-categoria": "bienes-inversion",
  "activo-amortizable": "help-patrimonio-amortizacion",
  "activo-gasto-contabilidad": "bienes-inversion",
  "config-security": "local-first",
  "config-tipo-perfil": "help-perfil-fiscal",
  "config-emisor": "ficha-censal",
  "master-empleados": "master-empleados",
  "config-marca": "factura-presupuesto",
  "config-tema": "local-first",
  "assistant-info": "local-first",
  "config-reta": "help-config-reta",
  "config-reta-base": "help-config-reta-base",
  "config-reta-cuota": "help-config-reta",
  "config-bancarios": "factura-presupuesto",
  "terminos-rgpd": "local-first",
  "config-preferencias": "tipos-iva",
  "config-backups": "help-config-backups",
  "config-sync": "sincronizacion-nube",
  "config-importador": "backups-seguridad",
  "editor-numeracion": "numeracion-series",
  "editor-cliente": "dashboard-crm",
  "editor-concepto": "factura-presupuesto",
  "editor-partidas": "tipos-iva",
  "editor-ajustes": "retencion-irpf",
  "editor-pago": "factura-presupuesto",
  "editor-bancarios": "factura-presupuesto",
  "ayudas-oportunidades": "help-ayudas-oportunidades",
  "contrato-prestamo-socio-sociedad": "contrato-prestamo-socio-sociedad",
  "contrato-arrendamiento-socio-sl": "contrato-arrendamiento-socio-sl",
  "contrato-servicios-socio-sl": "contrato-servicios-socio-sl",
  "contrato-retribucion-flexible": "contrato-retribucion-flexible",
  "contrato-nda-confidencialidad": "contrato-nda-confidencialidad",
  "contrato-alquiler-vivienda": "contrato-alquiler-vivienda",
  "contrato-alquiler-despacho-opcion-compra": "contrato-alquiler-despacho-opcion-compra",
  "contrato-comodato-cesion-espacio": "contrato-comodato-cesion-espacio",
  "contrato-prestacion-servicios-obra": "contrato-prestacion-servicios-obra",
  "contrato-reconocimiento-deuda": "contrato-reconocimiento-deuda",
  "contrato-plantilla-libre": "contrato-plantilla-libre",
  "simulador-prestamo-frances": "simulador-prestamo-frances",
  "simulador-retribucion-flexible": "simulador-retribucion-flexible",
  "producto-precio-iva": "tipos-iva",
  "producto-tipo-bien-servicio": "servicios-profesionales",
  "producto-exencion-iva": "actividad-exenta-iva",
  "crm-nif-vies": "help-intracomunitarias",
  "crm-recargo-equivalencia": "fact-equivalencia",
  "crm-retencion-profesional": "retencion-irpf",
  "crm-sepa-mandato": "crm-sepa-mandato",
  "gasto-cliente-crm": "dashboard-crm",
  "gasto-deducibilidad-reglas": "gastos-deducibles",
  "gasto-ticket-vs-factura": "factura-simplificada",
  "gasto-criterio-caja": "fact-caja",
  "gasto-cuentas-pagar": "fisc-liquidez",
  "fiscal-modelo-303": "modelo-303",
  "fiscal-modelo-130": "modelo-130",
  "fiscal-modelo-349": "modelo-349",
  "fiscal-modelo-390": "modelo-390",
  "fiscal-ficha-036": "ficha-censal",
  "fiscal-bolsillo-reserva": "fisc-provision",
  "fiscal-ratio-liquidez": "fisc-liquidez",
  "fiscal-financiacion-activos": "fisc-financiacion",
  "editor-inversion-sujeto-pasivo": "fisc-isp",
  "editor-gastos-suplidos": "editor-gastos-suplidos",
  "editor-factura-rectificativa": "factura-presupuesto",
  "config-local-first": "local-first",
  "config-seguridad-cifrado": "backups-seguridad",
  "sim-renta-modelo-100": "modelo-100-renta",
  "sim-renta-ingresos": "renta-pension-jubilacion",
  "sim-renta-gastos-deducibles": "renta-pension-jubilacion",
  "sim-renta-retenciones": "renta-pension-jubilacion",
  "sim-renta-donaciones": "deduccion-donaciones-ong",
  "sim-renta-edad": "beneficios-fiscales-mayores-65",
  "beneficio-vivienda-mayor-65": "beneficios-fiscales-mayores-65",
  "beneficio-renta-vitalicia": "beneficios-fiscales-mayores-65",
  "beneficio-donaciones-hogar": "deduccion-donaciones-ong",
  "beneficio-descendientes-hogar": "minimo-familiar-descendientes",
  "beneficio-eficiencia-vivienda": "eficiencia-energetica-vivienda",
  "beneficio-vivienda-alquiler": "deduccion-vivienda-habitual",
  "perfil-jubilado-info": "renta-pension-jubilacion",
  "perfil-personal-info": "presupuesto-familiar-hogar",
  "wizard-saldo-inicial-info": "gestion-saldo-inicial-patrimonio",
  "libros-registro-aeat": "libros-registro-oficiales-aeat",
  "paquete-gestoria-zip": "paquete-gestoria-zip",
  "patrimonio-posicion-global": "fisc-patrimonio",
  "renta-web-aeat": "modelo-100-renta",
  "capital-inmobiliario": "rendimientos-capital-inmobiliario",
  "exencion-vivienda-65": "beneficios-fiscales-mayores-65",
  "donaciones-deducciones": "deduccion-donaciones-ong",
  "pricing-power-calculator": "tarifa-hora-minima-viable",
  "genero-maternidad": "deduccion-maternidad-familias",
  "ascendientes-lirpf": "minimo-ascendientes-dependientes",
  "beneficios-fiscales-mayores-65": "beneficios-fiscales-mayores-65",
  "tarifa-hora-minima-viable": "tarifa-hora-minima-viable",
  "autonomo-vs-sociedad-sl": "autonomo-vs-sociedad-sl",
  "fiscal-modelo-309": "modelo-309",
  "fiscal-modelo-200": "modelo-200",
  "fiscal-modelo-202": "modelo-202",
  "fiscal-modelo-123": "modelo-123-193",
  "fiscal-modelo-193": "modelo-123-193",
  "fiscal-modelo-131": "modelo-131",
  "fiscal-modelo-369": "modelo-369",
  "fiscal-modelo-184": "modelo-184",
  "fiscal-reagp": "regimen-reagp",
  "fiscal-artistas": "colectivo-artistas",
  "fiscal-marinos-mineria": "regimen-marinos-mineria",
  "fiscal-cripto-fifo": "cripto-fiscalidad-fifo",
  "fiscal-poker": "juego-poker-irpf",
  "fiscal-modelo-721": "modelos-721-720",
  "fiscal-modelo-720": "modelos-721-720",
  "guia-editor-documentos": "guia-editor-documentos",
  "guia-ciclo-presupuesto-anticipo-factura": "guia-ciclo-presupuesto-anticipo-factura",
  "guia-albaranes-firma-agrupacion": "guia-albaranes-firma-agrupacion",
  "guia-anular-corregir-factura-sif": "guia-anular-corregir-factura-sif",
  "guia-recuperar-iva-impagados": "guia-recuperar-iva-impagados",
  "guia-gastos-deducibles-mixtos": "guia-gastos-deducibles-mixtos",
  "guia-facturar-extranjero-sin-iva": "guia-facturar-extranjero-sin-iva",
  "guia-configurar-ia-escaner-tickets": "guia-configurar-ia-escaner-tickets",
  "guia-sincronizacion-pc-movil-backups": "guia-sincronizacion-pc-movil-backups",
  "guia-cierre-trimestral-aeat-gestoria": "guia-cierre-trimestral-aeat-gestoria"
};

function showHelp(key) {
  const titleKey = `help_title_${key}`;
  const textKey = `help_text_${key}`;
  const data = HELP_TEXTS[key] || {};
  
  const hasTransTitle = typeof t === 'function' && t(titleKey) !== titleKey;
  const hasTransText = typeof t === 'function' && t(textKey) !== textKey;
  
  const translatedTitle = hasTransTitle ? t(titleKey) : (data.title || key);
  const translatedText = hasTransText ? t(textKey) : (data.text || '');
  
  if (translatedText || data.text) {
    let extraHtml = '';
    // Verificar si existe el artículo extendido en la Wikia (probando con 'help-' + key, key directo, o mapeo)
    const directWikiId = `help-${key}`;
    const mappedWikiId = HELP_TO_WIKI_MAP[key];
    let resolvedArticleId = null;

    if (typeof WIKI_DATA !== 'undefined') {
      const lang = (typeof currentLang !== 'undefined' && currentLang) ? currentLang : 'es';
      const articles = WIKI_DATA[lang] || WIKI_DATA['es'] || [];
      if (articles.some(a => a.id === directWikiId)) {
        resolvedArticleId = directWikiId;
      } else if (articles.some(a => a.id === key)) {
        resolvedArticleId = key;
      } else if (mappedWikiId && articles.some(a => a.id === mappedWikiId)) {
        resolvedArticleId = mappedWikiId;
      }
    }

    if (resolvedArticleId) {
      const readMoreLabel = (typeof t === 'function' && t('help_modal_read_more')) ? t('help_modal_read_more') : '📖 Leer artículo extendido en la Wikia';
      extraHtml = `
        <div style="margin-top: 14px; padding-top: 10px; border-top: 1px dashed var(--border-color); text-align: right;">
          <button type="button" class="btn-wikia-link" onclick="closeHelpModal(); goToWikiaDirect('${resolvedArticleId}')" style="background:none; border:none; color:var(--primary); font-weight:700; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; gap:6px;">
            ${readMoreLabel} ➔
          </button>
        </div>
      `;
    }

    openHelpModal(translatedTitle, translatedText + extraHtml);
  }
}

function openHelpModal(title, contentHtml) {
  const modal = document.getElementById('help-modal') || document.getElementById('modal-help-global');
  const titleEl = document.getElementById('help-title') || document.getElementById('modal-help-title');
  const bodyEl = document.getElementById('help-body') || document.getElementById('modal-help-body');
  
  if (modal && titleEl && bodyEl) {
    titleEl.textContent = title;
    bodyEl.innerHTML = contentHtml;
    modal.classList.add('active');
    modal.style.display = 'flex';
  } else {
    alert(`${title}:\n\n${contentHtml.replace(/<[^>]+>/g, '')}`);
  }
}

function closeHelp() {
  const modal = document.getElementById('help-modal') || document.getElementById('modal-help-global');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

function closeHelpModal() {
  closeHelp();
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const trigger = e.target && typeof e.target.closest === 'function' ? e.target.closest('[data-help-key]') : null;
    if (!trigger) return;
    e.preventDefault();
    e.stopPropagation();
    const key = trigger.getAttribute('data-help-key');
    if (key && typeof showHelp === 'function') showHelp(key);
  });
}

if (typeof window !== 'undefined') {
  window.HELP_TEXTS = HELP_TEXTS;
  window.HELP_TO_WIKI_MAP = HELP_TO_WIKI_MAP;
  window.showHelp = showHelp;
  window.closeHelp = closeHelp;
  window.openHelpModal = openHelpModal;
  window.closeHelpModal = closeHelpModal;
}
