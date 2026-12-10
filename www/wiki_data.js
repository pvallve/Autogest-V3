// ==========================================
// AUTOGEST WIKIA DATABASE
// ==========================================

const WIKI_DATA = {
  "es": [
    {
      "id": "modelo-303",
      "title": "Modelo 303 (IVA Trimestral)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "AEAT",
        "Trimestral"
      ],
      "summary": "Autoliquidación trimestral del IVA devengado frente al deducible.",
      "content": "### ¿Qué es el Modelo 303?\nEl **Modelo 303** es la declaración trimestral obligatoria del Impuesto sobre el Valor Añadido (IVA) que deben presentar la mayoría de autónomos y pymes en España. Su objetivo es calcular la diferencia entre el IVA que has cobrado y el que has pagado.\n\n### Conceptos Clave:\n*   **IVA Devengado (Cobrado)**: Es el IVA que has añadido en las facturas emitidas a tus clientes por tus servicios o ventas.\n*   **IVA Deducible (Pagado)**: Es el IVA que has pagado a tus proveedores en las compras relacionadas directamente con tu actividad económica.\n\n### Resultado de la Liquidación (Casilla 46):\nAl restar el IVA Deducible del IVA Devengado, obtenemos el resultado:\n*   **Positivo (A ingresar)**: Has cobrado más IVA del que has pagado. Debes ingresar esa diferencia a Hacienda.\n*   **Negativo (A compensar/devolver)**: Has pagado más IVA del que has cobrado. Puedes usar este saldo para restar de futuros trimestres positivos (compensar) o solicitar su devolución en el último trimestre del año (Q4).\n\n### Plazos de Presentación:\n*   **Q1 (1er Trimestre)**: 1 al 20 de abril.\n*   **Q2 (2º Trimestre)**: 1 al 20 de julio.\n*   **Q3 (3er Trimestre)**: 1 al 20 de octubre.\n*   **Q4 (4º Trimestre)**: 1 al 30 de enero del año siguiente.\n\n### ⏰ La Regla de la Domiciliación Bancaria:\nAunque el plazo voluntario finaliza el día 20 (o el 30 de enero para el Q4), si deseas que la Agencia Tributaria te **cargue el importe automáticamente en tu cuenta bancaria**, la autoliquidación debe presentarse como máximo **5 días naturales antes**:\n*   **Q1, Q2 y Q3**: Hasta el **15 de abril, 15 de julio y 15 de octubre**.\n*   **Q4**: Hasta el **25 de enero**.\n*   *Pasado ese día, Hacienda inhabilita la domiciliación y deberás solicitar obligatoriamente un código NRC (Número de Referencia Completo) a tu banco antes de enviar el modelo.*",
      "action": {
        "text": "Ver Borrador del Modelo 303",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-130",
      "title": "Modelo 130 (IRPF Autónomos)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Estimación Directa",
        "Trimestral"
      ],
      "summary": "Pago fraccionado a cuenta de la Renta (20% del beneficio acumulado).",
      "content": "### ¿Qué es el Modelo 130?\nEl **Modelo 130** es el pago fraccionado a cuenta del IRPF (Impuesto sobre la Renta de las Personas Físicas) para autónomos en régimen de Estimación Directa. \n\nEs como una \"hucha\" trimestral donde vas adelantando dinero a Hacienda para tu declaración de la Renta anual.\n\n### ¿Cómo se Calcula?\nSe paga el **20% del rendimiento neto** (beneficio: ingresos menos gastos deducibles) acumulado desde el 1 de enero hasta el final del trimestre correspondiente.\n*   Si el resultado acumulado da beneficios, pagas el 20%. De esta cantidad se restan los pagos que ya hayas realizado en trimestres anteriores de ese mismo año y las retenciones soportadas.\n*   Si da pérdidas (resultado negativo), la declaración se presenta con resultado cero y no se realiza ningún pago.\n\n### Plazos de Presentación:\nAl igual que el IVA, se presenta trimestralmente en los primeros 20 días de abril, julio y octubre, y hasta el 30 de enero para el cuarto trimestre.\n\n### ⏰ La Regla de la Domiciliación Bancaria:\nAunque el plazo voluntario finaliza el día 20 (o el 30 de enero para el Q4), si deseas que la Agencia Tributaria te **cargue el importe automáticamente en tu cuenta bancaria**, la autoliquidación debe presentarse como máximo **5 días naturales antes**:\n*   **Q1, Q2 y Q3**: Hasta el **15 de abril, 15 de julio y 15 de octubre**.\n*   **Q4**: Hasta el **25 de enero**.\n*   *Pasado ese día, Hacienda inhabilita la domiciliación y deberás solicitar obligatoriamente un código NRC (Número de Referencia Completo) a tu banco antes de enviar el modelo.*",
      "action": {
        "text": "Ver Borrador del Modelo 130",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-390",
      "title": "Modelo 390 (Resumen Anual IVA)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "Anual",
        "Informativo"
      ],
      "summary": "Declaración informativa anual que resume todos los Modelos 303 del año.",
      "content": "### ¿Qué es el Modelo 390?\nEl **Modelo 390** es una declaración tributaria de carácter informativo que resume todas las operaciones realizadas a lo largo del año natural relacionadas con el IVA. \n\n### Características Importantes:\n*   **Es Informativo**: No requiere realizar ningún pago ni implica devolución de dinero. Solo recopila y cuadra la información ya declarada en los cuatro Modelos 303 del año.\n*   **Obligatoriedad**: Deben presentarlo todos los autónomos obligados a presentar el Modelo 303 trimestral.\n*   **Plazo**: Se presenta obligatoriamente entre el 1 y el 30 de enero del año siguiente.",
      "action": {
        "text": "Ver Borrador del Modelo 390",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-190",
      "title": "Modelo 190 (Resumen Anual de Retenciones IRPF)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Retenciones",
        "M111",
        "Anual",
        "Informativo"
      ],
      "summary": "Declaración informativa anual que resume todas las retenciones del Modelo 111 practicadas a empleados y profesionales.",
      "content": "### ¿Qué es el Modelo 190?\nEl **Modelo 190** es la declaración informativa anual que resume todas las retenciones del IRPF practicadas e ingresadas a lo largo del año a través del **Modelo 111** trimestral.\n\n### Obligados a Presentarlo:\nCualquier autónomo o sociedad que haya contratado trabajadores en nómina o haya recibido facturas de profesionales independientes con retención de IRPF (15% o 7%) durante el ejercicio.\n\n### Principales Claves de Percepción:\n*   **Clave A**: Rendimientos del trabajo. Empleados y trabajadores por cuenta ajena contratados en nómina.\n*   **Clave G (Subclave 01)**: Rendimientos de actividades económicas. Facturas de profesionales independientes (abogados, arquitectos, asesores, desarrolladores freelance) con retención legal en factura.\n\n### Regla de Oro: Cuadre Exacto con los 4 Modelos 111:\nLa suma de las retenciones declaradas perceptor por perceptor en el Modelo 190 **debe coincidir al céntimo** con el total de las casillas [30] de los Modelos 111 de los cuatro trimestres (1T + 2T + 3T + 4T). Cualquier discrepancia generará un requerimiento automático de la AEAT.\n\n### Identificación Fiscal Obligatoria:\nEs estrictamente obligatorio que cada perceptor cuente con su **NIF/CIF válido**. La AEAT rechaza el envío telemático si existe algún perceptor sin NIF o con formato erróneo.\n\n### Plazo de Presentación:\nSe presenta telemáticamente en la Sede Electrónica de la AEAT entre el **1 y el 31 de enero** del año siguiente al ejercicio liquidado.",
      "action": {
        "text": "Ver Borrador del Modelo 190",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-349",
      "title": "Modelo 349 (Op. Intracomunitarias)",
      "category": "fiscal",
      "tags": [
        "UE",
        "Intracomunitario",
        "Informativo"
      ],
      "summary": "Declaración de transacciones comerciales con clientes o proveedores de la UE.",
      "content": "### ¿Qué es el Modelo 349?\nEl **Modelo 349** es una declaración informativa periódica en la que se detallan las operaciones de compra y venta de bienes o servicios realizadas con empresas o profesionales ubicados en otros países de la Unión Europea.\n\n### Requisitos Esenciales:\n1.  Ambos operadores deben estar inscritos en el **ROI** (Registro de Operadores Intracomunitarias) y tener un **NIF-IVA** válido.\n2.  Puedes comprobar la validez de cualquier NIF-IVA de la UE a través de la base de datos europea **VIES**.\n3.  Si la operación cumple los requisitos, la factura se emite **sin IVA**.\n\n### Funcionamiento en Autogest:\nAutogest monitoriza automáticamente tus transacciones con la UE y te genera el borrador del Modelo 349 agrupando las compras y ventas por operador.",
      "action": {
        "text": "Ver Borrador del Modelo 349",
        "view": "contabilidad"
      }
    },
    {
      "id": "ficha-censal",
      "title": "Ficha Censal (Modelo 036 / 037)",
      "category": "fiscal",
      "tags": [
        "Alta",
        "Baja",
        "AEAT",
        "Censo"
      ],
      "summary": "Tus datos oficiales de alta de actividad en la Agencia Tributaria.",
      "content": "### ¿Qué es la Ficha Censal?\nLa **Ficha Censal** es el resumen de tus datos de alta de actividad frente a la Agencia Tributaria. Estos datos se comunican oficialmente al iniciar la actividad a través de los Modelos **036** o **037**.\n\n### Cuándo se Utiliza:\n*   Para darte de alta o baja como autónomo.\n*   Para comunicar variaciones: cambio de domicilio fiscal, cambio de régimen tributario o dar de alta un local comercial.\n*   Para consultar tus epígrafes del **IAE** (Impuesto de Actividades Económicas).\n\n### Utilidad en Autogest:\nEn tu perfil de Autogest puedes rellenar tu ficha censal para tener tus códigos de actividad y obligaciones tributarias siempre a mano.",
      "action": {
        "text": "Ver Mi Ficha Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "factura-presupuesto",
      "title": "Diferencia: Factura vs Presupuesto",
      "category": "facturacion",
      "tags": [
        "Conceptos",
        "Legal",
        "Documentos"
      ],
      "summary": "Diferencia de validez legal y contable entre ambos documentos.",
      "content": "### Presupuesto\n*   **Definición**: Es una oferta comercial no vinculante que entregas a un cliente detallando los precios y condiciones de un futuro trabajo.\n*   **Validez Fiscal**: Ninguna. No genera obligaciones de pago ni de impuestos hasta que sea aceptado.\n*   **Numeración**: Libre y no correlativa.\n\n### Factura\n*   **Definición**: Es el documento legal definitivo que justifica la venta de un bien o servicio y acredita la operación.\n*   **Validez Fiscal**: Total. Obliga a declarar el IVA y el IRPF correspondientes en el trimestre de su fecha de emisión, cobrada o no.\n*   **Numeración**: Obligatoria y secuencial cronológica sin saltos.",
      "action": {
        "text": "Crear Nueva Factura o Presupuesto",
        "view": "editor"
      }
    },
    {
      "id": "numeracion-series",
      "title": "Series de Facturación y Correlatividad",
      "category": "facturacion",
      "tags": [
        "Facturación",
        "Normativa",
        "Seguridad"
      ],
      "summary": "Obligación de seguir una numeración correlativa y uso de series.",
      "content": "### Correlatividad Obligatoria\nPor ley, las facturas emitidas deben estar numeradas de forma **correlativa**:\n*   Si emites la factura `F-2026-001` con fecha 1 de marzo, la factura `F-2026-002` no puede tener una fecha anterior.\n*   No puede haber saltos en la numeración.\n\n### ¿Cuándo Usar Series Especiales?\nPuedes crear series distintas (por ejemplo, con prefijos como `R-` o `EXP-`):\n1.  **Facturas Rectificativas**: Obligatorias para corregir errores de facturas previas.\n2.  **Operaciones específicas**: Exportaciones, ventas intracomunitarias o diferentes líneas de negocio que desees contabilizar por separado.\n3.  **Establecimientos distintos**: Si tienes más de un local.",
      "action": {
        "text": "Ir al Historial de Facturas",
        "view": "historial"
      }
    },
    {
      "id": "retencion-irpf",
      "title": "Retención de IRPF en Facturas",
      "category": "facturacion",
      "tags": [
        "IRPF",
        "Facturas",
        "Impuestos"
      ],
      "summary": "Cuándo y qué porcentaje aplicar al facturar como profesional autónomo.",
      "content": "### ¿Qué es la Retención de IRPF?\nEs un porcentaje que restas del total de tu factura y que tu cliente ingresa en Hacienda en tu nombre como un adelanto de tu impuesto sobre la renta.\n\n### ¿Cuándo es Obligatorio Aplicarla?\n*   **A quién facturas**: Solo debes aplicar retención cuando factures a **otras empresas o autónomos** en España.\n*   **Si facturas a particulares**: Nunca apliques retenciones a clientes particulares ni extranjeros.\n\n### Tipos de Retención Comunes:\n*   **General (15%)**: Es el porcentaje estándar para la mayoría de profesionales.\n*   **Reducido (7%)**: Aplicable opcionalmente por **nuevos autónomos** durante el año del alta y los dos siguientes para disponer de más liquidez.",
      "action": {
        "text": "Ver Ajustes de Facturación",
        "view": "configuracion"
      }
    },
    {
      "id": "tipos-iva",
      "title": "Tipos de IVA en España",
      "category": "fiscal",
      "tags": [
        "IVA",
        "Impuestos",
        "Tipos"
      ],
      "summary": "Clasificación de los tipos impositivos de IVA aplicables.",
      "content": "### Tipos de IVA Vigentes en España\nEl Impuesto sobre el Valor Añadido (IVA) grava el consumo y las operaciones comerciales:\n\n1.  **Tipo General (21%)**: Aplicable por defecto a la gran mayoría de bienes y servicios profesionales, consultoría, tecnología y suministros.\n2.  **Tipo Reducido (10%)**: Hostelería, restauración, transporte de pasajeros, agua y viviendas de obra nueva.\n3.  **Tipo Superreducido (4%)**: Bienes de primera necesidad (pan, leche, huevos, libros, periódicos y medicamentos esenciales).\n\n### ⚠️ Importante: ¿Qué es una Actividad Exenta de IVA?\nA menudo se confunde el \"tipo 0%\" con una **Exención Tributaria (Art. 20 Ley 37/1992)**:\n*   **Operaciones Exentas**: Sanidad reglada (médicos, psicólogos clínicos, odontólogos), educación oficial reglada, mediación financiera y seguros.\n*   En estas facturas **NO se cobra IVA**, debiendo incluir la mención obligatoria: *«Operación exenta en virtud del Artículo 20.Uno de la Ley 37/1992 del IVA»*.\n*   **Impacto contable**: Quien realiza actividades exentas no presenta el Modelo 303, pero **no puede deducir el IVA soportado** de sus compras (el IVA pagado pasa a ser mayor gasto deducible en IRPF).",
      "action": {
        "text": "Configurar Tasas por Defecto",
        "view": "configuracion"
      }
    },
    {
      "id": "gastos-deducibles",
      "title": "Requisitos de un Gasto Deducible",
      "category": "gastos",
      "tags": [
        "Gastos",
        "Deducción",
        "Ahorro"
      ],
      "summary": "Las condiciones que exige Hacienda para restar un gasto de tus impuestos.",
      "content": "### Los 3 Pilares del Gasto Deducible\nPara deducir el coste de un gasto en tus impuestos (IVA e IRPF) se deben cumplir tres condiciones:\n\n1.  **Afecto a la Actividad**: El gasto debe ser estrictamente necesario para el desarrollo de tu trabajo.\n2.  **Justificación Documental**: Debes poseer una **factura completa** a tu nombre. Un ticket simplificado no suele servir para deducir el IVA.\n3.  **Registro Contable**: El gasto debe quedar anotado en tus libros de registro.",
      "action": {
        "text": "Registrar un Nuevo Gasto",
        "view": "gastos"
      }
    },
    {
      "id": "bienes-inversion",
      "title": "Bienes de Inversión y Amortización",
      "category": "gastos",
      "tags": [
        "Amortización",
        "Activos",
        "Patrimonio"
      ],
      "summary": "Cómo deducir de forma progresiva las compras duraderas superiores a 300€.",
      "content": "### ¿Qué es un Bien de Inversión?\nEs cualquier bien duradero y cuyo coste de adquisición (sin IVA) sea **superior a 300€**, como ordenadores, maquinaria o mobiliario.\n\n### ¿Cómo Funciona la Amortización?\nLos bienes de inversión se deducen de forma **prorrateada** a lo largo de los años de su vida útil.\n*   **Coeficiente de Amortización**: Es el porcentaje de coste que deduces cada año (ej. un ordenador al 25% anual tarda 4 años).\n*   **Cálculo Diario**: El primer año se calcula de forma proporcional a los días transcurridos desde la fecha de compra hasta fin de año.\n\n### Gestión en Autogest:\nAl marcar que es un \"Bien de Inversión\", Autogest calcula las tablas de amortización automáticamente y distribuye la deducción en tu Modelo 130 mes a mes.",
      "action": {
        "text": "Ver Mi Módulo de Patrimonio",
        "view": "patrimonio"
      }
    },
    {
      "id": "factura-simplificada",
      "title": "Factura Completa vs Factura Simplificada (Ticket)",
      "category": "gastos",
      "tags": [
        "Ticket",
        "Factura",
        "Deducción",
        "IVA",
        "AEAT",
        "LIRPF"
      ],
      "summary": "Diferencias legales y requisitos de Hacienda para deducir el IVA y el IRPF de tus compras.",
      "content": "### ¿Qué es una Factura Simplificada?\nBajo el Reglamento de Facturación (Real Decreto 1619/2012), la **factura simplificada** sustituyó al antiguo \"ticket\". Es un documento abreviado que los comercios y prestadores de servicios emiten en operaciones al por menor.\n\n### Límites de Importe Legales:\n*   **Hasta 400 € (IVA incluido)**: Aplicable con carácter general a cualquier compra o gasto menor.\n*   **Hasta 3.000 € (IVA incluido)**: Aplicable en sectores específicos al por menor: hostelería, restauración, transporte de viajeros, aparcamientos, peajes, peluquerías y ventas a particulares.\n\n### ¿Puedo deducirme el IVA con un Ticket o Factura Simplificada?\n**NO, con carácter general.** La Agencia Tributaria rechaza tajantemente la deducción del IVA si el documento no incluye:\n1.  El NIF o CIF completo del destinatario (tú como autónomo o tu empresa).\n2.  Tu nombre o razón social y tu domicilio fiscal completo.\n3.  El desglose explícito de la cuota de IVA aplicada (no es válido que solo diga \"IVA incluido\").\n\n> **Regla de oro:** Para deducir el IVA soportado, exige siempre una **Factura Completa** o una **Factura Simplificada Cualificada** con tus datos identificativos completos.\n\n### ¿Y puedo deducir el gasto en el IRPF (Modelo 130 o Renta)?\nPara deducir el importe del gasto en tu IRPF sin poseer factura completa, los Tribunales Económico-Administrativos (TEAC) exigen:\n*   Que el gasto esté **100% afecto y correlacionado con los ingresos** de tu negocio.\n*   Que el pago se haya realizado obligatoriamente por **medios bancarios/electrónicos** (tarjeta o transferencia a tu nombre) para demostrar la trazabilidad del desembolso.\n\n> ⚠️ **Advertencia de Gestión Tributaria:** Aunque diversas resoluciones económico-administrativas (TEAC) admiten la justificación de gastos en IRPF mediante factura simplificada y pago bancario acreditado, el criterio habitual de los órganos de inspección de la AEAT rechaza los tickets que no identifiquen con NIF al receptor e impone regularizaciones con sanción. En la práctica contable y de gestoría, se aconseja exigir siempre factura completa nominativa para asegurar la deducibilidad en el IRPF.",
      "action": {
        "text": "Registrar Nuevo Gasto",
        "view": "gastos"
      }
    },
    {
      "id": "buzon-oportunidades",
      "title": "Buzón de Oportunidades y Subvenciones Públicas",
      "category": "app",
      "tags": [
        "Subvenciones",
        "Ayudas",
        "Privacidad",
        "Zero-Knowledge",
        "Kit Digital",
        "Notificaciones",
        "Alertas",
        "Bonificaciones"
      ],
      "summary": "Cómo detecta AUTOGEST ayudas oficiales y deducciones para tu empresa con privacidad absoluta.",
      "content": "###  ¿Qué es el Buzón de Oportunidades?\nEl **Buzón de Oportunidades y Subvenciones** es el sistema inteligente de avisos de AUTOGEST que monitoriza activamente convocatorias públicas de subvenciones estatales, autonómicas y europeas compatibles con tu negocio (como el Kit Digital, bonificaciones a la contratación indefinida, deducciones fiscales por I+D+i o líneas de financiación ENISA/CDTI).\n\n###  Arquitectura Zero-Knowledge (Privacidad Absoluta)\nA diferencia de los gestores tradicionales en la nube que leen tus datos financieros en sus servidores:\n1. **Catálogo Público Pasivo:** La app descarga periódicamente una copia pública del catálogo oficial de convocatorias (`ayudas.json`).\n2. **Evaluación 100% en tu Dispositivo:** El motor de emparejamiento (`AyudasEngine`) analiza en la memoria local de tu navegador si cumples los requisitos:\n   * **Territorio Fiscal:** Régimen común, Canarias, Bizkaia, Gipuzkoa, Álava, Navarra, etc.\n   * **Tipo de Entidad:** Autónomo (persona física) o Sociedad mercantil.\n   * **Epígrafes IAE:** Sectores de actividad económica de tu empresa.\n   * **Facturación Anual Real:** Calculada al vuelo sumando tus facturas emitidas del año en curso.\n   * **Plantilla de Empleados:** Número real de trabajadores dados de alta.\n3. **Cero Fugas de Datos:** Ni tu NIF, ni tu volumen de ingresos, ni tus facturas salen jamás de tu equipo.\n\n###  Notificaciones y Gestión\n* **Campana en la Cabecera:** Muestra un aviso con contador de oportunidades nuevas pendientes de revisar.\n* **Widget en Dashboard:** Destaca las convocatorias más urgentes o de mayor cuantía en tu panel de control.\n* **Gestión de Estados:** Puedes marcar convocatorias como leídas, guardarlas en **Favoritas ()** o descartarlas si no te interesan.\n* **Enlace Oficial Directo:** Cada oportunidad incluye el enlace directo a la Sede Electrónica oficial o al BOE para iniciar la tramitación sin intermediarios.",
      "action": {
        "text": "Abrir Buzón de Oportunidades",
        "view": "ayudas"
      }
    },
    {
      "id": "local-first",
      "title": "Privacidad Local-First en Autogest",
      "category": "app",
      "tags": [
        "Privacidad",
        "Seguridad",
        "Local-First"
      ],
      "summary": "Tus datos contables te pertenecen. Almacenamiento 100% privado en tu dispositivo.",
      "content": "### Tu Contabilidad, Solo Tuya\nAutogest ha sido diseñada bajo la filosofía **Local-First**:\n*   **Sin servidores intermedios**: Toda la información se guarda en el espacio privado del navegador de tu propio dispositivo.\n*   **Funcionamiento sin conexión**: La aplicación no necesita conexión a Internet para funcionar.\n*   **Control Absoluto**: Tus datos no se venden ni se guardan en nuestros servidores. Eres el único dueño de tu información.",
      "action": {
        "text": "Ver Ajustes y Copias de Seguridad",
        "view": "configuracion"
      }
    },
    {
      "id": "verifactu",
      "title": "Sistema VeriFactu y Seguridad Legal",
      "category": "app",
      "tags": [
        "VeriFactu",
        "Normativa",
        "Seguridad"
      ],
      "summary": "Cómo asegura Autogest la integridad de tus facturas ante Hacienda.",
      "content": "### ¿Qué es VeriFactu?\n**VeriFactu** es el sistema impulsado por la Agencia Tributaria Española bajo el Reglamento de Facturación (Real Decreto 1007/2023) para evitar la manipulación fraudulenta de registros.\n\n### ¿Cómo te Protege Autogest?\nAutogest tiene incorporado un sistema de **encadenamiento criptográfico**:\n1.  **Huella Digital Única**: Cada factura genera una firma digital criptográfica única.\n2.  **Encadenamiento Criptográfico (prevHash)**: La firma de cada factura se calcula usando la firma de la factura anterior.\n3.  **Inalterabilidad**: Esto crea una cadena inalterable. Si se modifica una factura antigua, la cadena posterior se rompe evidenciando la manipulación.\n\nEste mecanismo técnico de encadenamiento e integridad (hash SHA-256) está diseñado conforme a los principios de trazabilidad e inalterabilidad que inspiran el Reglamento Veri*factu (Real Decreto 1007/2023), permitiendo acreditar internamente que los registros contables no han sido alterados con posterioridad a su emisión.\n\n### 📅 Calendario Oficial (RD-ley 15/2025):\n* **1 de enero de 2027**: Obligatorio para sociedades y entidades sujetas al Impuesto sobre Sociedades.\n* **1 de julio de 2027**: Obligatorio para autónomos en IRPF y resto de contribuyentes obligados.",
      "action": {
        "text": "Ver el Cumplimiento del Reglamento de Facturación",
        "view": "contabilidad"
      }
    },
    {
      "id": "backups-seguridad",
      "title": "Copias de Seguridad e Importancia",
      "category": "app",
      "tags": [
        "Copias",
        "Seguridad",
        "Respaldo"
      ],
      "summary": "Cómo proteger tus datos contra pérdidas accidentales de tu navegador.",
      "content": "### Copias de Seguridad Completas y Visor Autónomo (visor.html)\n\nAl tratarse de una arquitectura Local-First donde la base de datos reside en tu dispositivo, garantizar copias de seguridad periódicas es la máxima prioridad para blindar tu contabilidad.\n\n### 1. Respaldo Integral de las 8 Colecciones de Datos:\nEl motor de exportación de AUTOGEST empaqueta en un único archivo comprimido `.zip` el estado consolidado de tu negocio:\n*   **Facturas y Presupuestos** (`docs` con metadatos y sellos hash SIF / VeriFactu).\n*   **Registro de Gastos y Compras** (`gastos` con categorías e imputaciones de IVA/IRPF).\n*   **Gastos Fijos y Recurrentes** (`recurrentes` con periodicidad y agenda).\n*   **Catálogo de Productos y Servicios** (`productos` con precios y tipos impositivos).\n*   **Bienes de Inversión y Patrimonio** (`activos` con valores de amortización acumulada).\n*   **Directorio CRM de Clientes y Proveedores** (`clientes` y `proveedores`).\n*   **Contratos Mercantiles y Acuerdos Legales** (`contratos` generados).\n*   **Perfil de Empresa y Ficha Censal** (`profile` con epígrafes IAE y configuración fiscal).\n\n### 2. Visor HTML Autónomo Interactivo (`visor.html`):\nDentro del archivo ZIP descargado se incluye el archivo `visor.html`:\n*   **100% Autónomo y Offline**: Funciona en cualquier navegador de cualquier ordenador, tablet o móvil **sin necesidad de tener instalado AUTOGEST ni conexión a internet**.\n*   **6 Pestañas Interactivas**: Explora visualmente tus Documentos, Gastos, Catálogo, Bienes/Patrimonio, Contratos y Agenda CRM con filtros de búsqueda instantánea y contadores en vivo.\n*   **Exportación Multi-Formato**: Permite exportar cualquier colección a **JSON**, **CSV** o generar una hoja de cálculo **Excel (XLSX) multi-hoja completa** con un solo clic.\n\n### 3. Copias Locales Automáticas de Seguridad:\nAUTOGEST mantiene un histórico rotativo en tu almacenamiento local que guarda copias de seguridad automáticas de los últimos 2 días para deshacer cualquier acción accidental.",
      "action": {
        "text": "Hacer una Copia de Seguridad Ahora",
        "view": "exportaciones"
      }
    },
    {
      "id": "sincronizacion-nube",
      "title": "Sincronización Cifrada en la Nube",
      "category": "app",
      "tags": [
        "Sincronización",
        "Nube",
        "Cifrado"
      ],
      "summary": "Conecta varios dispositivos usando tu cuenta de Google Drive o WebDAV.",
      "content": "### Sincronización Cifrada en la Nube y Fusión Inteligente (Google Drive)\n\nMantén tus empresas y contabilidad perfectamente sincronizadas entre tu ordenador de sobremesa, portátil y teléfono móvil sin ceder la soberanía de tus datos a terceros.\n\n### 1. Arquitectura Zero-Knowledge y Cifrado de Extremo a Extremo:\n1.  **Clave Maestra Local**: Defines tu contraseña privada directamente en tu dispositivo.\n2.  **Cifrado Previo**: Los datos se cifran con algoritmos criptográficos robustos en tu navegador antes de cualquier transmisión.\n3.  **Almacenamiento Ciego**: El archivo almacenado en tu cuenta privada de Google Drive es completamente ilegible para Google y para terceros. Solo tus dispositivos con la clave maestra pueden descifrarlo.\n\n### 2. Resolución de Conflictos con Fusión Inteligente (Smart Merge):\nSi trabajas simultáneamente en dos dispositivos sin conexión previa, el motor de sincronización detecta la colisión y ofrece la **Fusión Inteligente (Merge)**:\n*   **Inmutabilidad Legal de Facturas (VeriFactu / Crea y Crece)**: Las facturas emitidas y selladas con hash de registro (`sifHash`) son inmutables por ley y jamás se sobrescriben o eliminan.\n*   **Algoritmo Last-Write-Wins (LWW)**: Para presupuestos en borrador, gastos, catálogo de productos, bienes de inversión y contactos CRM, el sistema compara las marcas de tiempo (`updatedAt`) integrando los registros más recientes sin pérdida de información.\n*   **Persistencia y Respaldo Inmediato**: El resultado consolidado se persiste localmente en tu IndexedDB y se sincroniza automáticamente con la nube informando al usuario mediante un desglose detallado de entidades fusionadas.",
      "action": {
        "text": "Configurar Sincronización Cifrada",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-vivienda",
      "title": "Trabajar desde Casa (Suministros)",
      "category": "optimizacion",
      "tags": [
        "IRPF",
        "Casa",
        "Ahorro"
      ],
      "summary": "Deduce el 30% de la proporción de tus suministros si trabajas desde casa.",
      "content": "### Afectación Parcial de la Vivienda\nSi usas una parte de tu casa para trabajar, la Ley permite deducir los gastos de suministros (luz, agua, gas, internet).\n\n### ¿Cómo se calcula la deducción legal?\nSe aplica un **30% a la proporción de metros cuadrados** afectados a la actividad respecto a la superficie total de la vivienda.\n*   **Ejemplo**: Tienes una casa de 100m² y trabajas en una habitación de 20m² (20%). Si tu factura de luz es de 100€, aplicarás el 30% sobre los 20€ correspondientes a esa habitación = **6€ deducibles**.\n\n### Requisito Imprescindible:\nDebes declarar qué porcentaje de tu vivienda está afectado a tu actividad en tu Declaración Censal (Modelo 036 o 037) antes de deducir nada.",
      "action": {
        "text": "Ver Mi Ficha Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-dietas",
      "title": "Dietas de Manutención (Comidas)",
      "category": "optimizacion",
      "tags": [
        "IRPF",
        "Comidas",
        "Ahorro"
      ],
      "summary": "Deduce hasta 26,67 € diarios en comidas durante días laborables.",
      "content": "### Dietas de Manutención\nComo autónomo, tienes derecho a deducirte los gastos de manutención diarios cuando te desplazas o tienes que comer fuera por motivos laborales.\n\n### Requisitos Inflexibles (Ley del IRPF):\n1.  **Días laborables**: Solo puedes deducirlo en días de trabajo.\n2.  **Lugar**: Debe ser en establecimientos de restauración y hostelería (restaurantes, cafeterías). Las compras en supermercados **NO** son deducibles.\n3.  **Método de Pago**: Debe pagarse de forma electrónica (con tarjeta) a nombre del titular de la actividad. Nunca en efectivo.\n4.  **Municipio Distinto**: Conforme al Art. 30.2.5ª.c de la Ley del IRPF, la comida debe realizarse obligatoriamente en un término municipal diferente al del lugar de trabajo habitual y al de tu residencia habitual. Las comidas en tu propio municipio de residencia o trabajo **NO son deducibles**.\n5.  **Justificante**: Debes guardar la factura o justificante nominativo debidamente conservado.\n\n### Límites Diarios Legales:\n*   En España: **26,67 €** diarios (48,08 € si pernoctas).\n*   En el extranjero: **48,08 €** diarios (91,35 € si pernoctas).",
      "action": {
        "text": "Registrar Nuevo Gasto",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-vehiculo",
      "title": "Regla del 50% en Vehículos",
      "category": "optimizacion",
      "tags": [
        "IVA",
        "Coches",
        "Ahorro"
      ],
      "summary": "Presunción legal para deducir el 50% del IVA en vehículos de uso mixto.",
      "content": "### Vehículos de Uso Mixto\nComprar o mantener un coche que se usa tanto para el trabajo como para la vida personal es uno de los temas más controlados por Hacienda.\n\n### Deducción del IVA (La Regla del 50%):\nLa Ley del IVA establece una **presunción legal del 50% de afectación**. Esto significa que puedes deducir el 50% del IVA de la compra del coche, de la gasolina, peajes, reparaciones y mantenimiento, sin tener que demostrar cuánto lo usas para trabajar.\n\n### Deducción en IRPF (Atención):\nA diferencia del IVA, para deducir el coche como gasto en tu IRPF (Modelo 130), el vehículo debe estar afectado al **100% a la actividad**. Solo aplica a profesiones específicas (taxistas, transportistas, comerciales, autoescuelas). Si no eres de ese grupo, **no deduzcas gasolina ni coche en el IRPF**.",
      "action": {
        "text": "Ver Ajustes de Gastos",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-seguros",
      "title": "Seguros Médicos Privados",
      "category": "optimizacion",
      "tags": [
        "IRPF",
        "Seguros",
        "Salud"
      ],
      "summary": "Deduce tu seguro de salud, el de tu cónyuge y el de tus hijos.",
      "content": "### Bonificación Fiscal en Salud\nSi estás en el Régimen de Estimación Directa, el pago de tu seguro médico privado y el de tu familia directa son un **gasto deducible** en tu IRPF.\n\n### Límites de la Deducción:\n*   Hasta **500 € anuales** por tu propia cuota.\n*   Hasta **500 € anuales** por tu cónyuge.\n*   Hasta **500 € anuales** por cada hijo menor de 25 años que conviva contigo.\n*   El límite se amplía a **1.500 € anuales** si la persona tiene alguna discapacidad reconocida.\n\n*(Nota: Esto no aplica al IVA, ya que los seguros están exentos de IVA, pero es un gasto que resta directamente a tus beneficios para que pagues menos IRPF a final de año)*.",
      "action": {
        "text": "Registrar Nuevo Gasto",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-amortizacion",
      "title": "Bienes de Escaso Valor",
      "category": "optimizacion",
      "tags": [
        "Gastos",
        "Amortización",
        "Ahorro"
      ],
      "summary": "Deduce al 100% en el mismo año cualquier compra inferior a 300 €.",
      "content": "### Libertad de Amortización\nLa normativa fiscal permite aplicar la \"Libertad de Amortización\" para los bienes de inversión (equipamiento duradero) de escaso valor.\n\n### ¿Cómo Funciona?\nSi compras herramientas, muebles, programas informáticos o cualquier activo duradero cuyo importe unitario no supere los **300 € (sin IVA)**, no tienes por qué amortizarlo a lo largo de varios años.\n\nPuedes **deducirlo en su totalidad** (el 100% de su valor) como un gasto corriente dentro del mismo año en el que lo has comprado, con un límite máximo acumulado de 25.000 € por año.\n\nEsto te permite un ahorro fiscal inmediato en lugar de diferir la deducción a lo largo del tiempo.",
      "action": {
        "text": "Ir a la Bandeja de Gastos",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-previos",
      "title": "Gastos Previos al Alta",
      "category": "optimizacion",
      "tags": [
        "AEAT",
        "Inicio",
        "Gastos"
      ],
      "summary": "Cómo deducir de forma legal compras realizadas antes de ser autónomo.",
      "content": "### Compras Antes de Empezar\nEs normal tener que hacer inversiones antes de abrir el negocio (comprar un ordenador, pagar el asesoramiento legal, comprar stock).\n\n### ¿Son Deducibles Legalmente?\nSí, pero para hacerlo de forma **100% segura y legal**, debes seguir un procedimiento formal:\n1.  **Declaración Censal Previa**: Antes de realizar los gastos, debes presentar el Modelo 036 marcando las casillas correspondientes a \"Alta previa al inicio de actividad\" (casillas 111 y 504).\n2.  **Solicitar Facturas**: Pedir todas las facturas a tu nombre y DNI con normalidad.\n3.  **Alta Definitiva**: Cuando finalmente vayas a iniciar el trabajo o vender, debes presentar otra modificación (casilla 127) para informar del inicio efectivo de las operaciones.\n\nSi sigues este paso, todo el IVA soportado previamente será plenamente deducible en tu primer trimestre.",
      "action": {
        "text": "Ver Borrador del Modelo 303",
        "view": "contabilidad"
      }
    },
    {
      "id": "fact-equivalencia",
      "title": "Recargo de Equivalencia",
      "category": "facturacion",
      "tags": [
        "IVA",
        "Comercio",
        "Tiendas"
      ],
      "summary": "Régimen especial de IVA obligatorio para comerciantes minoristas.",
      "content": "### ¿Qué es el Recargo de Equivalencia?\nEs un régimen especial de IVA obligatorio para los **comerciantes minoristas** (tiendas, bazares, kioscos) que venden al consumidor final artículos sin transformarlos.\n\n### ¿Cómo funciona?\nAl comprar mercancía a tus proveedores, ellos te cobran el IVA normal más un **\"recargo\" extra**.\nA cambio de pagar este recargo, el comerciante queda liberado de presentar las declaraciones trimestrales de IVA (Modelo 303).\n\n### Los Tipos de Recargo (vigentes):\n* Para artículos al 21% de IVA, el recargo es del **5,2%**.\n* Para artículos al 10% de IVA, el recargo es del **1,4%**.\n* Para artículos al 4% de IVA, el recargo es del **0,5%**.\n* Para artículos al 0% de IVA, el recargo es del **0%**.",
      "action": {
        "text": "Crear Nueva Factura",
        "view": "facturas"
      }
    },
    {
      "id": "fact-caja",
      "title": "Criterio de Caja",
      "category": "facturacion",
      "tags": [
        "IVA",
        "Pagos",
        "Facturas"
      ],
      "summary": "Paga a Hacienda el IVA solo cuando el cliente te haya pagado la factura.",
      "content": "### ¿Qué es el Régimen Especial del Criterio de Caja?\nNormalmente, si emites una factura, debes pagar ese IVA a Hacienda en el trimestre correspondiente, **incluso si el cliente aún no te ha pagado**.\n\nSi te acoges al Criterio de Caja, **solo pagarás a Hacienda el IVA cuando cobres** la factura.\n\n### La Letra Pequeña (Desventajas):\n* Tampoco podrás deducirte el IVA de tus gastos hasta que no los hayas pagado a tus proveedores.\n* Implica llevar un control exhaustivo de las fechas de cobro y pago, lo que requiere más carga administrativa.\n* Es obligatorio marcar en la factura: \"Régimen especial del criterio de caja\".",
      "action": {
        "text": "Ver Facturas Pendientes",
        "view": "facturas"
      }
    },
    {
      "id": "fact-roi",
      "title": "ROI (Operadores Intracomunitarios)",
      "category": "facturacion",
      "tags": [
        "Europa",
        "VIES",
        "Facturas"
      ],
      "summary": "Registro necesario para facturar sin IVA a otros países de Europa.",
      "content": "### El Registro de Operadores Intracomunitarios (ROI)\nSi vas a vender o comprar servicios/bienes a empresas de otros países de la Unión Europea, debes darte de alta en el ROI (Modelo 036).\n\n### El Censo VIES y el IVA:\nUna vez Hacienda aprueba tu alta, te incluirán en el censo VIES. Esto te otorgará un NIF-IVA (tu DNI con \"ES\" delante).\nA partir de ese momento:\n1.  **Si vendes a Europa**: Si tu cliente también está en el VIES, emitirás la factura **sin IVA**.\n2.  **Si compras de Europa**: Tus proveedores europeos (ej. Google, Amazon AWS) te facturarán sin IVA.\n\n*Nota: Todas estas operaciones se deben declarar en el Modelo 349.*",
      "action": {
        "text": "Crear Nueva Factura",
        "view": "facturas"
      }
    },
    {
      "id": "fisc-modulos",
      "title": "Estimación Directa vs Módulos",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Beneficios",
        "Impuestos"
      ],
      "summary": "Diferencia entre tributar por beneficios reales o por una cuota fija.",
      "content": "### Estimación Directa (Lo Habitual)\nPagas impuestos en función de tu **beneficio real** (Ingresos - Gastos).\n* Si ganas mucho, pagas mucho.\n* Si tienes pérdidas, no pagas IRPF (e incluso puedes compensar).\n\n### Estimación Objetiva (Módulos)\nPagas impuestos basados en unos **indicadores fijos** (metros del local, consumo eléctrico, número de empleados, etc.), independientemente de lo que ganes de verdad.\n* Solo está disponible para ciertas actividades (ej. bares, peluquerías, taxis).\n* Es útil si facturas mucho más de lo que indica tu módulo, ya que pagarás una cuota fija menor.\n* Si te va mal el negocio, sigues pagando lo mismo.",
      "action": {
        "text": "Ver Mi Ficha Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-pension",
      "title": "Tributación de la Pensión",
      "category": "fiscal",
      "tags": [
        "Jubilados",
        "Pensión",
        "IRPF"
      ],
      "summary": "Las pensiones públicas computan como rendimiento del trabajo en el IRPF.",
      "content": "### ¿Pagan impuestos los Jubilados?\nSí. Para Hacienda, la pensión pública de jubilación (Seguridad Social) tiene el mismo tratamiento fiscal que la nómina de un trabajador en activo. Es un **Rendimiento del Trabajo**.\n\n### Retenciones y Declaración:\nLa Seguridad Social aplica una retención de IRPF mes a mes en tu pensión. Si tienes dos pagadores (por ejemplo, cobras la pensión y además rescatas un plan de pensiones privado o cobras alquileres), es muy probable que estés **obligado a presentar la Declaración de la Renta**, y las retenciones previas podrían haber sido insuficientes, resultando a pagar.",
      "action": {
        "text": "Simular Retención",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-rescate-plan",
      "title": "Rescate de Plan de Pensiones",
      "category": "optimizacion",
      "tags": [
        "Jubilados",
        "Planes",
        "Ahorro"
      ],
      "summary": "Cómo recuperar un plan de pensiones sin perder dinero en impuestos.",
      "content": "### El Peligro del Rescate en Forma de Capital\nCuando te jubilas, puedes retirar tu Plan de Pensiones Privado. ¡Cuidado! Todo lo que saques computará ese año como **Rendimiento del Trabajo**, sumándose a tu pensión pública.\n\nSi sacas 50.000€ de golpe (forma de capital), la suma total disparará tu base imponible y Hacienda podría llevarse **hasta un 45%** de tus ahorros en el IRPF.\n\n### Optimización (Forma de Renta):\nEs fiscalmente más inteligente rescatar el plan en forma de renta mensual (sacando poco a poco a lo largo de los años). Así evitas saltar a los tramos más altos del IRPF.\n\n*(Excepción: Las aportaciones anteriores al 2007 rescatadas en forma de capital tienen una reducción del 40%, lo que a veces compensa rescatar esa parte de golpe).* ",
      "action": {
        "text": "Ver Panel Contable",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-alquiler",
      "title": "Capital Inmobiliario (Alquileres)",
      "category": "fiscal",
      "tags": [
        "Patrimonio",
        "Alquiler",
        "IRPF"
      ],
      "summary": "Tributación y gastos deducibles al alquilar un piso de tu propiedad.",
      "content": "### Rendimientos del Capital Inmobiliario\nSi eres propietario de un inmueble y lo alquilas, los ingresos obtenidos (menos los gastos) deben tributar en tu IRPF.\n\n### Gastos que puedes restar a los ingresos:\nPara pagar menos impuestos, Hacienda permite deducir del cobro del alquiler los gastos asociados a la vivienda:\n1. **IBI y Tasas** (basura, alumbrado).\n2. **Gastos de Comunidad**.\n3. **Seguros** (hogar, impago).\n4. **Reparaciones y conservación** (pintura, arreglar fontanería). No mejoras de lujo.\n5. **Intereses de la hipoteca**.\n6. **Amortización** (generalmente el 3% del valor de construcción).\n\n*(Nota: Si es alquiler de vivienda habitual para el inquilino, existe una reducción estatal muy favorable sobre el beneficio final).* ",
      "action": {
        "text": "Ir al Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-ganancias",
      "title": "Ganancias Patrimoniales",
      "category": "fiscal",
      "tags": [
        "Inversiones",
        "Bolsa",
        "Patrimonio"
      ],
      "summary": "Cómo tributa vender acciones, fondos, criptos o viviendas.",
      "content": "### Alteraciones del Patrimonio\nCuando vendes un activo que posees (una casa, acciones, ETFs, Bitcoins, oro) por un precio mayor al que lo compraste, generas una **Ganancia Patrimonial**.\n\n### Tributación del Ahorro (Escala vigente 2025–2026):\nEstas ganancias no van a la base general (como la nómina), sino a la **Base del Ahorro**, con los tramos progresivos actuales:\n* Hasta 6.000 €: **19%**\n* De 6.000 a 50.000 €: **21%**\n* De 50.000 a 200.000 €: **23%**\n* De 200.000 a 300.000 €: **27%**\n* Más de 300.000 €: **30%** *(subida respecto al 28% de 2024)*\n\n*Importante: Si vendes por menos de lo que compraste, generas una Pérdida Patrimonial, compensable legalmente (respetando la regla antilavado de 2 meses en valores/cripto).*",
      "action": {
        "text": "Ir al Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-patrimonio",
      "title": "Impuesto sobre el Patrimonio",
      "category": "fiscal",
      "tags": [
        "Patrimonio",
        "Grandes Fortunas"
      ],
      "summary": "Impuesto que grava la riqueza neta de las personas físicas.",
      "content": "### ¿Qué grava?\nA diferencia del IRPF (que grava lo que ganas), el Impuesto sobre el Patrimonio grava **lo que tienes** a fecha 31 de diciembre (inmuebles, cuentas bancarias, seguros, acciones).\n\n### ¿A quién afecta?\nEn general, existe un **mínimo exento estatal de 700.000 €** (además de los primeros 300.000 € de la vivienda habitual). Solo si tu patrimonio neto (bienes menos deudas) supera esa cifra, tendrías que empezar a preocuparte por este impuesto.\n\n*Nota: Es un impuesto cedido a las Comunidades Autónomas, por lo que en algunas regiones está bonificado al 100% y no se paga (como en Madrid o Andalucía), aunque entró en vigor el Impuesto de Solidaridad de las Grandes Fortunas para patrimonios superiores a 3 millones.* ",
      "action": {
        "text": "Ver Panel Contable",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-sucesiones",
      "title": "Sucesiones y Donaciones",
      "category": "fiscal",
      "tags": [
        "Patrimonio",
        "Herencia",
        "Impuestos"
      ],
      "summary": "Diferencia fiscal entre heredar y recibir una donación en vida.",
      "content": "### Sucesiones (Herencia)\nEs el impuesto que se paga al recibir bienes por el **fallecimiento** de alguien.\n* Suele tener **grandes bonificaciones** si la herencia es entre padres, hijos o cónyuges.\n* Depende íntegramente de la Comunidad Autónoma donde residía el fallecido.\n\n### Donaciones (En Vida)\nEs el impuesto que se paga al recibir bienes de alguien de forma gratuita y **estando vivos**.\n* Suele ser **más caro fiscalmente** que la herencia.\n* Depende de la Comunidad Autónoma donde reside el que recibe el regalo (salvo los inmuebles, que tributan donde estén situados).\n* ¡Ojo! El que regala (dona) también puede tener que pagar IRPF si el bien donado ha subido de valor (ganancia patrimonial). ",
      "action": {
        "text": "Ir al Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-base-imponible",
      "title": "Base Imponible y Cuota",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Conceptos",
        "Base"
      ],
      "summary": "Diferencia entre lo que ganas y sobre lo que pagas impuestos.",
      "content": "### Conceptos Clave para entender tus Impuestos:\n\n1. **Ingresos Brutos**: Todo el dinero que entra (tu nómina total o tus ventas como autónomo).\n2. **Base Imponible**: Es la cifra resultante tras restar a los ingresos brutos los gastos deducibles. *Sobre esta cifra es sobre la que se calculará tu impuesto.*\n3. **Base Liquidable**: Es la Base Imponible a la que se le han restado otras reducciones (por ejemplo, lo que aportes a un plan de pensiones).\n4. **Cuota Íntegra**: Es el resultado de aplicar los % (tramos del IRPF) a tu base.\n5. **Cuota Líquida / Diferencial**: Es lo que realmente tienes que pagar finalmente, tras restar las deducciones (maternidad, alquiler, retenciones ya pagadas). Si sale negativa, Hacienda te devuelve. ",
      "action": {
        "text": "Ver Mi Ficha Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-minimo-personal",
      "title": "Mínimo Personal y Familiar",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Familia",
        "Impuestos"
      ],
      "summary": "Cantidad mínima libre de impuestos que garantiza tu subsistencia.",
      "content": "### El Mínimo Exento de IRPF\nHacienda entiende que cualquier persona necesita una cantidad básica de dinero al año para comer, vivir y sobrevivir. **Esta cantidad está libre de impuestos**.\n\n### Cuantías (Base General):\n* El **Mínimo Personal** general es de **5.550 €** al año.\n* Sube a 6.700 € si tienes más de 65 años.\n* Sube a 8.100 € si tienes más de 75 años.\n\n### Mínimo Familiar (Incrementos):\nEsta cantidad libre de impuestos aumenta si tienes personas a tu cargo que convivan contigo:\n* Hijos menores de 25 años que no superen ciertos ingresos.\n* Ascendientes (padres/abuelos) mayores de 65 años a tu cargo.\n* Por grados de discapacidad de la familia. ",
      "action": {
        "text": "Ir al Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "help-intracomunitarias",
      "title": "Operaciones Intracomunitarias (VIES)",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "vies",
        "europa",
        "349",
        "iva"
      ],
      "summary": "Cómo gestionar facturas con clientes y proveedores de la Unión Europea.",
      "content": "Al activar las **Operaciones Intracomunitarias**, le indicas a AUTOGEST que tu negocio compra o vende servicios a empresas situadas en otros países de la Unión Europea.\n\n**¿Cuándo debo activarlo?**\n\n* Si facturas a clientes en Europa (ej. empresas en Francia, Alemania, Irlanda).\n* Si recibes facturas de proveedores tecnológicos europeos (Google Ireland, Meta, Amazon AWS, etc.).\n\n**Implicaciones Fiscales:**\n\nPara que estas operaciones estén **exentas de IVA**, tanto tú como la otra empresa debéis estar dados de alta en el **Registro de Operadores Intracomunitarios (ROI) / VIES**.\n\n* Si activas esta opción, AUTOGEST simulará automáticamente el **Modelo 349** para que sepas qué presentar a Hacienda.\n* Al crear una factura de gasto, podrás marcar la casilla 'Inversión del Sujeto Pasivo' para contabilizar correctamente la autorrepercusión del IVA.\n\n"
    },
    {
      "id": "help-extracomunitarias",
      "title": "Operaciones Extracomunitarias",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "exportacion",
        "importacion",
        "iva",
        "extranjero"
      ],
      "summary": "Cómo gestionar facturas con países fuera de la Unión Europea (EE.UU., Asia, UK, etc.).",
      "content": "Las **Operaciones Extracomunitarias** se refieren a cualquier intercambio comercial con países que no pertenecen a la Unión Europea (incluyendo Reino Unido tras el Brexit, Estados Unidos, América Latina, etc.).\n\n**¿Cuándo debo activarlo?**\n\n* Si vendes software, servicios o productos a clientes en Estados Unidos o cualquier país fuera de la UE.\n* Si compras servicios a empresas que facturan desde fuera de Europa.\n\n**Implicaciones Fiscales:**\n\nLas facturas emitidas a estos clientes se consideran **exportaciones** y, por tanto, van **sin IVA** y sin retención de IRPF.\n\n* Activar esta opción no genera la obligación de presentar el Modelo 349 (que es exclusivo para la UE).\n* Sin embargo, sí afecta a cómo debes declarar tus ingresos en el Modelo 303 (casillas de exportación). AUTOGEST ubicará estos importes en sus casillas correctas automáticamente.\n\n"
    },
    {
      "id": "help-config-reta",
      "title": "Cotización RETA (Autónomos)",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "reta",
        "cuota",
        "autonomo",
        "seguridad social"
      ],
      "summary": "Cómo funciona el nuevo sistema de cotización por ingresos reales en España.",
      "content": "Desde enero de 2023, la **Cuota de Autónomos (RETA)** en España se calcula en función de tus **ingresos reales**.\n\n**¿Cómo funciona el cálculo?**\n\nEl sistema te encuadra en un 'tramo' según tu rendimiento neto mensual previsto:\n\n* **Rendimiento Neto:** Es la suma de todos tus ingresos, menos todos tus gastos deducibles.\n* A esta cantidad se le aplica una reducción por gastos genéricos de difícil justificación (7% para autónomos físicos, 3% para societarios).\n* El resultado final determina tu tramo oficial, que establece una **Base de Cotización mínima y máxima**.\n\n**¿Qué debes configurar en la App?**\n\nEn AUTOGEST debes indicar cuál es la **Base de Cotización** que has elegido en la Tesorería General de la Seguridad Social y la **Cuota Mensual** que pagas realmente (ej. Tarifa Plana de 80€ o tu cuota regular de ~300€). AUTOGEST contabilizará tu cuota de RETA como un **gasto deducible automático**.\n\n"
    },
    {
      "id": "help-config-reta-base",
      "title": "Base de Cotización vs Cuota RETA",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "reta",
        "base",
        "cotizacion"
      ],
      "summary": "Diferencia entre la base por la que cotizas y lo que pagas.",
      "content": "Para configurar correctamente tus parámetros de la Seguridad Social, debes distinguir entre dos conceptos clave:\n\n**1. Base de Cotización (€)**\n\nEs tu 'sueldo teórico'. Es la cantidad sobre la cual la Seguridad Social calcula cuánto paro vas a cobrar si cierras, tu pensión de jubilación y lo que cobrarás por baja médica. Puedes elegirla libremente dentro de los límites de tu tramo de ingresos reales.\n\n**2. Cuota Mensual RETA (€)**\n\nEs el dinero que realmente te cobran del banco cada mes. Por norma general, es el **31,5% (2026 con MEI)** de tu Base de Cotización. Si eres nuevo autónomo, disfrutarás de la Tarifa Plana independientemente de tu base.\n\n **Aviso:** La cuota que pagas de RETA es **100% deducible** en tu IRPF. AUTOGEST la descontará automáticamente de tu rendimiento neto.\n\n"
    },
    {
      "id": "help-iae_info",
      "title": "Epígrafes IAE",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "iae",
        "epigrafe",
        "actividad"
      ],
      "summary": "Gestión de tus actividades y epígrafes del IAE.",
      "content": "El **Impuesto sobre Actividades Económicas (IAE)** es el censo donde te das de alta en Hacienda (Modelo 036 o 037). Define qué haces y bajo qué normas tributas.\n\n**Importancia del Epígrafe**\n\n* **Profesionales (Sección 2) vs Empresariales (Sección 1):** Si eres un profesional independiente (diseñador, programador, abogado), estás obligado a aplicar retención de IRPF en tus facturas a otras empresas. Si eres empresario (tienda, comercio), por lo general, no aplicas IRPF en las facturas.\n* **Modelos Obligatorios:** Tu epígrafe dicta si debes presentar el Modelo 130 de IRPF trimestral (los profesionales que retienen a más del 70% de sus clientes están exentos de presentarlo).\n\nEn AUTOGEST, el alta de tus epígrafes sirve para que el sistema sepa **qué obligaciones fiscales aplican a tu perfil** y configure tus borradores de impuestos correctamente.\n\n"
    },
    {
      "id": "help-perfil-fiscal",
      "title": "Perfil Fiscal de Actividad",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "perfil",
        "fiscal",
        "hacienda"
      ],
      "summary": "Cómo AUTOGEST utiliza tu configuración fiscal.",
      "content": "Tu **Perfil Fiscal** es el cerebro de AUTOGEST. Es la sección de configuración donde defines la naturaleza de tu negocio frente a Hacienda.\n\n**¿Qué debes mantener actualizado?**\n\n* **Tus Epígrafes IAE:** Si añades nuevas líneas de negocio, debes dar de alta el nuevo epígrafe.\n* **Operaciones Internacionales:** Si empiezas a vender fuera de España, debes activar el VIES (UE) o las operaciones extracomunitarias.\n\nAUTOGEST utiliza estos datos de perfil para generar automáticamente advertencias fiscales, recomendarte el porcentaje de IRPF correcto en el editor de facturas, y simular tus impuestos exactos a final de trimestre.\n\n"
    },
    {
      "id": "help-dashboard-taxes",
      "title": "Previsión de Impuestos",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "impuestos",
        "prevision",
        "iva",
        "irpf"
      ],
      "summary": "Cómo interpretar la previsión de impuestos en el panel de control.",
      "content": "La **Previsión de Impuestos** es una de las métricas más importantes de tu panel de control, diseñada para evitar 'sustos' a la hora de pagar a Hacienda.\n\n**¿Cómo lo calcula AUTOGEST?**\n\n* **IVA a Pagar (Modelo 303):** Es el total del IVA que has cobrado a tus clientes en las facturas, menos el IVA que tú has pagado en tus gastos deducibles. Ese dinero no es tuyo, es de Hacienda.\n* **IRPF (Modelo 130):** Es el cálculo del 20% de tus beneficios netos. Si ya has aplicado retenciones de IRPF en tus facturas, AUTOGEST las restará para indicarte lo que aún debes pagar.\n\n **Mejor Práctica:** Observa esta cifra a lo largo del trimestre y transfiere ese dinero a una 'cuenta de ahorro' (bolsillo de impuestos) para que cuando llegue el día 20 del mes de presentación, dispongas de la liquidez necesaria sin desajustar tus finanzas diarias.\n\n"
    },
    {
      "id": "help-gasto-recurrente-form",
      "title": "Suscripciones y Gastos Fijos",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "gastos",
        "fijos",
        "suscripciones"
      ],
      "summary": "Automatización de gastos mensuales y fijos.",
      "content": "El gestor de **Gastos Fijos o Recurrentes** te permite automatizar la contabilidad de tu negocio.\n\n**¿Cómo funciona?**\n\nExisten muchos gastos que se repiten exactamente igual cada mes, trimestre o año (ej. la cuota de autónomos, el recibo de la fibra óptica, la suscripción a Adobe o el pago del seguro).\n\nEn lugar de crear un gasto manual cada vez que te llega el recibo del banco, creas una **Plantilla Recurrente**:\n\n<ol>* Indicando el concepto y el proveedor.\n* Indicando el importe, el IVA aplicable y su deducibilidad.\n* Indicando la frecuencia (ej. Mensual, el día 5).\n</ol>Una vez configurada, AUTOGEST inyectará silenciosamente estos gastos en tu contabilidad cada vez que llegue la fecha, manteniendo tu balance financiero y previsión de impuestos actualizados sin que tengas que hacer nada.\n\n"
    },
    {
      "id": "help-config-backups",
      "title": "Copias de Seguridad (Backups)",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "backups",
        "seguridad",
        "datos"
      ],
      "summary": "Cómo AUTOGEST protege tus datos financieros.",
      "content": "Por defecto, AUTOGEST es una herramienta **Local-First**. Esto significa que todos tus datos residen únicamente en tu navegador, garantizando tu privacidad absoluta. Sin embargo, esto hace crítico el sistema de **Copias de Seguridad**.\n\n**Opciones de Seguridad:**\n\n* **Auto-Guardado Local:** El sistema crea copias automáticas silenciosas en la memoria de tu navegador de manera periódica.\n* **Exportación de Base de Datos:** Es altamente recomendable exportar un archivo .json de seguridad mensual y guardarlo en un disco duro externo o en tu Google Drive.\n* **Sincronización en la Nube:** Si lo deseas, puedes enlazar tu cuenta de Google o Firebase para que tu base de datos se encripte y sincronice online, permitiéndote acceder a la misma empresa desde varios dispositivos.\n\n"
    },
    {
      "id": "help-patrimonio-amortizacion",
      "title": "Amortización de Activos",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "patrimonio",
        "amortizacion",
        "activos",
        "depreciacion"
      ],
      "summary": "Concepto de pérdida de valor de tus bienes a lo largo del tiempo.",
      "content": "La **Amortización Acumulada** en tu Módulo de Patrimonio representa la depreciación de un bien de inversión. Nada (excepto quizá un inmueble o ciertas acciones) dura para siempre ni conserva su valor.\n\n**¿Para qué sirve?**\n\nSi compras un ordenador por 2.000€ para tu negocio, contablemente no es un 'gasto' instantáneo. Es un activo que tiene un valor inicial de 2.000€ y que perderá valor a lo largo de (por ejemplo) 4 años (25% anual).\n\nAUTOGEST calculará este desgaste automáticamente:\n\n* El primer año, indicará que tu ordenador vale 1.500€. Los 500€ perdidos serán tu gasto amortizable.\n* Esta pérdida de valor o **amortización** se puede restar anualmente en tu Modelo 130 de IRPF para reducir los impuestos que pagas (ya que el material de tu empresa está envejeciendo).\n\n"
    },
    {
      "id": "help-ayudas-oportunidades",
      "title": "Buzón de Oportunidades y Subvenciones (Zero-Knowledge)",
      "category": "app",
      "tags": [
        "app",
        "ayuda",
        "subvenciones",
        "ayudas",
        "kit digital",
        "privacidad",
        "zero-knowledge"
      ],
      "summary": "Cómo funciona el matching local de subvenciones y ayudas públicas con privacidad absoluta.",
      "content": "El **Buzón de Oportunidades Fiscales y Subvenciones** de AUTOGEST te avisa de convocatorias públicas vigentes (Kit Digital, bonificaciones de contratación, deducciones I+D o ayudas autonómicas) compatibles con tu negocio.\n\n###  Privacidad Absoluta (Zero-Knowledge)\nA diferencia de otros servicios en la nube que recopilan tus datos financieros:\n* **Descarga anónima:** La app descarga pasivamente el catálogo público oficial (`ayudas.json`).\n* **Matching 100% en tu dispositivo:** El motor Javascript evalúa localmente las reglas contra tu base de datos (tu territorio fiscal, epígrafes IAE, facturación real del año y empleados).\n* **Sin fugas de datos:** Ni tu NIF, ni tus facturas ni tus cuentas bancarias salen jamás de este dispositivo.\n\n###  Acciones Disponibles\n* **Ver Convocatoria Oficial:** Accede directamente a la Sede Electrónica oficial o al BOE para iniciar tu solicitud.\n* **Favoritas y Gestión:** Marca ayudas con estrella para no perderlas de vista o descártalas si no te interesan."
    },
    {
      "id": "fisc-liquidez",
      "title": "Ratio de Liquidez (Cash Flow)",
      "category": "optimizacion",
      "tags": [
        "Liquidez",
        "Estrategia",
        "Caja"
      ],
      "summary": "Por qué tener 'dinero en caja' es más importante que tener beneficios contables.",
      "content": "### El Rey es el Efectivo (Cash is King)\\n\\nEn los negocios, puedes tener beneficios sobre el papel y, sin embargo, quebrar por falta de liquidez. El **Ratio de Liquidez** o Cash Flow mide el dinero real que tienes disponible en el banco frente a tus deudas inminentes.\\n\\n**¿Cómo optimizar tu liquidez?**\\n*   **Cobra antes de pagar:** Intenta negociar cobros a 30 días con tus clientes y pagos a 60 días con tus proveedores.\\n*   **Cuidado con el IVA:** Si emites una factura, debes ingresar el IVA en Hacienda al final del trimestre, ¡incluso si tu cliente aún no te ha pagado! (A menos que te acojas al criterio de caja).\\n*   **Fondo de Emergencia:** Mantén siempre un colchón en efectivo equivalente a 3-6 meses de tus gastos fijos (seguros, cuota de autónomos, alquileres)."
    },
    {
      "id": "fisc-financiacion",
      "title": "Financiación (Leasing, Renting y Préstamos)",
      "category": "optimizacion",
      "tags": [
        "Financiación",
        "Préstamo",
        "Renting",
        "Leasing",
        "Plazos"
      ],
      "summary": "Cómo afecta cada tipo de financiación a tu tesorería y a tus impuestos.",
      "content": "### Estrategias de Financiación (Préstamo, Leasing y Renting)\n\nComprar maquinaria, vehículos o equipamiento tecnológico al contado descapitaliza tu negocio. AUTOGEST incorpora gestión integral de compras financiadas con tratamiento fiscal y contable automático según la modalidad elegida:\n\n### 1. Préstamo Bancario / Compra a plazos:\n*   **Propiedad**: Eres el titular del bien desde el día 1.\n*   **IVA (Modelo 303)**: Te deduces el 100% del IVA soportado de golpe en la liquidación del trimestre de compra.\n*   **IRPF (Modelo 130) / Impuesto de Sociedades**: Cada cuota se desglosa en devolución de principal y gasto financiero. Solo los **intereses del préstamo** son gasto fiscal directo, mientras que el bien se amortiza periódicamente según las tablas oficiales de depreciación.\n\n### 2. Leasing (Arrendamiento Financiero con Opción de Compra):\n*   **Estructura**: Alquiler a medio plazo con compromiso u opción de compra final por un valor residual convenido.\n*   **IVA (Modelo 303)**: El IVA no se anticipa; se deduce fraccionadamente mes a mes con cada cuota devengada.\n*   **IRPF / IS**: Las cuotas de recuperación del coste son fiscalmente deducibles como gasto del ejercicio (con régimen de amortización acelerada para micropymes y ERD), además de los intereses financieros.\n\n### 3. Renting (Arrendamiento Operativo):\n*   **Estructura**: Alquiler puro y simple que suele incluir seguro a todo riesgo, mantenimiento preventivo y reparaciones.\n*   **Propiedad**: El bien nunca entra en tu balance patrimonial ni genera amortizaciones.\n*   **Deducción**: La cuota mensual es **100% gasto corriente deducible** de forma directa en el Modelo 130 / IS, y su IVA deducible mes a mes en el Modelo 303 (siempre que el vehículo o equipo esté afecto a la actividad económica).\n\n### Agenda de Pagos y Cuadros de Cuotas en AUTOGEST:\nAl registrar un gasto financiado indicando tipo, número de cuotas, importe financiado, interés total y opción de compra, AUTOGEST genera automáticamente la agenda de vencimientos a 30 días y computa con exactitud matemática el IVA y las deducciones trimestrales correspondientes."
    },
    {
      "id": "fisc-provision",
      "title": "El 'Bolsillo' o Provisión de Impuestos",
      "category": "optimizacion",
      "tags": [
        "Ahorro",
        "Impuestos",
        "Previsión",
        "IVA",
        "IRPF"
      ],
      "summary": "El sistema de subcuentas para evitar sorpresas con Hacienda.",
      "content": "### La Regla del 'Bolsillo'\\n\\nEl error más común del autónomo novato es ver su saldo bancario, creer que todo es suyo y gastarlo. Cuando llega enero y hay que pagar el IVA del trimestre, la cuenta se queda a cero.\\n\\n**El Método de Provisión:**\\n1.  Abre una **segunda cuenta bancaria gratuita** (o una subcuenta/bolsillo en tu app del banco) que no tenga tarjetas asociadas.\\n2.  Cada vez que un cliente te pague una factura, **transfiere inmediatamente el IVA cobrado** a ese bolsillo intocable.\\n3.  *(Opcional pero recomendado)*: Transfiere también un 15-20% de tu beneficio neto a ese bolsillo para cubrir tu futuro IRPF.\\n\\nDe esta forma, tu cuenta principal mostrará tu **riqueza real**, y cuando llegue el día 20 del mes de liquidación, pagar los impuestos no te generará ningún estrés financiero."
    },
    {
      "id": "fisc-deducibles",
      "title": "Gastos Deducibles vs. No Deducibles",
      "category": "fiscal",
      "tags": [
        "Gastos",
        "Deducciones",
        "Hacienda",
        "Multas"
      ],
      "summary": "La línea roja de Hacienda sobre qué puedes meter como gasto en tu negocio.",
      "content": "### ¿Qué es un gasto deducible?\\n\\nPara que Hacienda acepte que un gasto reduce tus beneficios (y por tanto, pagues menos impuestos), debe cumplir tres reglas absolutas:\\n1.  **Estar afecto a la actividad:** Debe ser absolutamente necesario para ganar dinero en tu negocio.\\n2.  **Estar justificado:** Necesitas una **factura a tu nombre y NIF** (un ticket de caja no permite deducir el IVA).\\n3.  **Estar registrado:** Debe aparecer en tus libros de contabilidad (AUTOGEST lo hace por ti).\\n\\n**Casos Polémicos Frecuentes:**\\n*   **Ropa:** Solo es deducible si es ropa de protección (EPIs) o uniformes con el logo de la empresa cosido. Un traje para ir a una reunión **no** es deducible.\\n*   **Vehículos:** Salvo transportistas, comerciales o taxis, Hacienda presume que el coche se usa también para ir al cine el domingo. Por ley, solo te dejan deducir el **50% del IVA** (y 0% del IRPF) a menos que demuestres que está rotulado y duerme en la empresa.\\n*   **Comidas (Dietas):** Solo son deducibles si comes en bar/restaurante en día laborable, pagas con tarjeta, tienes factura y es por motivos de trabajo en un **municipio distinto a tu residencia y lugar de trabajo** (Art. 30.2.5ª.c LIRPF). Hay topes legales diarios (ej. 26,67 € sin pernocta en España)."
    },
    {
      "id": "fisc-amort-beneficio",
      "title": "Beneficio Fiscal por Amortización",
      "category": "optimizacion",
      "tags": [
        "Amortización",
        "Activos",
        "Beneficio",
        "IRPF"
      ],
      "summary": "Cómo usar la pérdida de valor de tus equipos para pagar menos a Hacienda.",
      "content": "### El Escudo Fiscal de la Amortización\\n\\nCuando compras un bien que va a durar más de un año en tu empresa (un ordenador, mobiliario, un coche), contablemente no puedes ponerlo todo como 'gasto' el primer día. Hacienda dice que debes repartir ese gasto durante los años que te dure el equipo.\\n\\n**El Beneficio Oculto:**\\nImagina que compras un Mac por 2.000€ y lo amortizas en 4 años (25% al año).\\n*   Año 1: Contabilizas 500€ de gasto.\\n*   Año 2: Contabilizas 500€ de gasto.\\n*   Y así sucesivamente.\\n\\nEsto significa que **cada año**, de forma totalmente legal, vas a decirle a Hacienda que has ganado 500€ menos, aunque tú ya pagaste el Mac hace años. Este gasto anual reduce tu rendimiento neto y hace que **pagues menos IRPF**, actuando como un 'escudo fiscal' constante."
    },
    {
      "id": "fisc-iva-tipos",
      "title": "El IVA Soportado vs. IVA Devengado",
      "category": "fiscal",
      "tags": [
        "IVA",
        "303",
        "Hacienda",
        "Devengado",
        "Soportado"
      ],
      "summary": "Entendiendo tu rol como recaudador gratuito del Estado.",
      "content": "### Eres un Recaudador de Impuestos\\n\\nEl Impuesto sobre el Valor Añadido (IVA) no es un impuesto que pague tu negocio; lo paga el consumidor final. Tu única función es recaudarlo para el Estado.\\n\\n*   **IVA Devengado (Repercutido):** Es el IVA que tú sumas en las facturas que emites a tus clientes. Ese dinero entra en tu cuenta, pero **NO ES TUYO**. Se lo debes a Hacienda.\\n*   **IVA Soportado (Deducible):** Es el IVA que tú pagas cuando compras material o servicios para tu negocio. Este dinero te lo debe Hacienda a ti.\\n\\n**La Liquidación Trimestral (Modelo 303):**\\nAl final del trimestre haces la resta: `IVA Devengado - IVA Soportado`.\\n*   Si el resultado es positivo: Ingresas la diferencia a Hacienda.\\n*   Si el resultado es negativo: Hacienda te debe dinero (puedes dejarlo a compensar para el próximo trimestre o pedir devolución en enero)."
    },
    {
      "id": "fisc-isp",
      "title": "Inversión del Sujeto Pasivo (ISP)",
      "category": "fiscal",
      "tags": [
        "ISP",
        "IVA",
        "Facturación",
        "Intracomunitario"
      ],
      "summary": "Qué pasa cuando compras facturas exentas de IVA a gigantes tecnológicos.",
      "content": "### ¿Qué es la Inversión del Sujeto Pasivo?\\n\\nNormalmente, quien emite la factura es quien cobra el IVA y lo ingresa a Hacienda. Pero en operaciones intracomunitarias (ej. pagas anuncios a Facebook Ireland) o en ciertos sectores (como subcontratas de construcción), la ley obliga a 'invertir' esta norma.\\n\\n**¿Cómo funciona?**\\n1.  Tu proveedor extranjero te emite una factura de 100€ con **0% de IVA**.\\n2.  Hacienda española te dice: *'Como Google no me va a pagar el IVA español, te toca a ti, que eres el comprador, autoliquidarlo'.*\\n3.  En tu Modelo 303, AUTOGEST declarará que has 'soportado' 21€ de IVA, pero a la vez declarará que has 'devengado' 21€ de IVA.\\n\\nEl resultado neto a pagar es 0€ (se anula), pero es **estrictamente obligatorio** declararlo para que las bases imponibles cuadren en los controles europeos."
    },
    {
      "id": "fisc-retenciones",
      "title": "Retenciones de IRPF (15% vs 7%)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Retención",
        "Facturas",
        "Profesionales"
      ],
      "summary": "El anticipo de la Renta que aplicas en tus facturas.",
      "content": "### ¿Qué es la retención en factura?\\n\\nSi tu alta en el IAE es de la Sección 2 (Profesionales) y facturas a otra empresa o autónomo, estás obligado a restar un % de tu factura. Tu cliente se queda ese dinero y lo ingresa en Hacienda en tu nombre. Es un anticipo para tu Declaración de la Renta del año que viene.\\n\\n**Los Tipos de Retención:**\\n*   **General (15%):** Es el estándar para todos los profesionales.\\n*   **Reducido (7%):** Si acabas de darte de alta como profesional (y no has estado de alta en el año anterior), la ley te permite aplicar solo un 7% en el año en curso y en los dos siguientes.\\n\\n**¿Por qué usar el 7%?**\\nAl retener menos, **cobras más dinero en efectivo hoy**, mejorando tu liquidez para arrancar tu negocio. A cambio, si a final de año tienes muchos beneficios, tu Declaración de la Renta te saldrá a pagar porque te habrán retenido poco durante el año. ¡Reserva parte de ese extra!"
    },
    {
      "id": "fisc-recargo",
      "title": "Recargo de Equivalencia",
      "category": "fiscal",
      "tags": [
        "Recargo",
        "Equivalencia",
        "Minoristas",
        "Comercio"
      ],
      "summary": "El régimen especial de IVA para tiendas y comercios.",
      "content": "### El Régimen para Comerciantes Minoristas\\n\\nSi vendes productos físicos (no fabricados por ti) directamente al cliente final (ej. una tienda de ropa, un quiosco), es muy probable que Hacienda te obligue a estar en este régimen.\\n\\n**¿Cómo funciona?**\\n1.  **Pagas más caro al comprar:** Tu proveedor te cobrará el IVA normal (21%) + un impuesto extra llamado Recargo de Equivalencia (5,2%).\\n2.  **No haces trimestres de IVA:** A cambio de pagar más caro a tu proveedor, Hacienda te 'libera' de presentar el Modelo 303 de IVA. Todo el IVA que cobres a tus clientes en la tienda te lo quedas tú en la caja registradora.\\n\\nEs un régimen pensado para simplificar la contabilidad a las pequeñas tiendas."
    },
    {
      "id": "autonomo-colaborador",
      "title": "Autónomo Colaborador (Familiar en RETA)",
      "category": "fiscal",
      "tags": [
        "Autónomo Colaborador",
        "Familiar",
        "RETA",
        "Bonificación",
        "Nómina",
        "IRPF"
      ],
      "summary": "Régimen especial para cónyuges y familiares directos que trabajan en el negocio del autónomo titular: bonificaciones RETA, nómina sin IVA y deducción en IRPF.",
      "content": "### ¿Qué es el Autónomo Colaborador?\n\nEs el **cónyuge o familiar directo hasta 2º grado de consanguinidad o afinidad** (hijos, padres, hermanos, nietos, abuelos, suegros o cuñados) que **convive en el mismo hogar** y trabaja de forma **habitual** (no como ayuda puntual) en el negocio del autónomo titular.\n\n**1. Seguridad Social (RETA y Bonificaciones):**\n* Al convivir con el titular, la ley no permite contratarlo en el Régimen General por cuenta ajena (salvo excepción temporal para hijos menores de 30 años), por lo que debe darse de alta en la Seguridad Social como **Familiar Colaborador del RETA**.\n* Cuenta con una **bonificación en la cuota de autónomos del 50% durante los primeros 18 meses** y del **25% durante los 6 meses siguientes** (un total de **24 meses** de ayuda, según el Art. 35 del Estatuto del Trabajo Autónomo).\n\n**2. Inexistencia de IVA y de Alta en Hacienda:**\n* El autónomo colaborador **NO es titular de una actividad económica propia**.\n* **NO se da de alta en Hacienda** (no presenta Modelo 036 ni 037).\n* **NO emite facturas** a nombre propio y **NO presenta declaraciones trimestrales de IVA (Modelo 303) ni de IRPF (Modelo 130)**.\n\n**3. IRPF y Nómina (Gasto Deducible para el Titular):**\n* El colaborador cobra su retribución mediante **nómina mensual**, y sus ingresos tributan en su Declaración de la Renta (Modelo 100) como **Rendimientos del Trabajo**.\n* El autónomo titular practica la retención de IRPF correspondiente en dicha nómina y la ingresa trimestralmente en el **Modelo 111** (y su resumen anual **Modelo 190**).\n* Para el autónomo titular, tanto el **salario bruto de la nómina** como la **cuota de Seguridad Social (RETA) del colaborador** (si la asume y paga el negocio) son un **gasto 100% deducible de personal** en su IRPF (Modelo 130).\n\n**4. Enfoque en Autogest (Cómo registrarlo):**\n* **Si eres el autónomo titular:** Registra la nómina mensual y el recibo de autónomos del familiar en **Gastos > Categoría 'Personal / Nóminas' o 'Seguridad Social'** (con 0% de IVA). **Nunca** lo registres como factura de proveedor con IVA.",
      "action": {
        "text": "Registrar Gasto de Personal",
        "view": "gastos"
      }
    },
    {
      "id": "fisc-rendimiento",
      "title": "El Rendimiento Neto",
      "category": "fiscal",
      "tags": [
        "Rendimiento",
        "Beneficio",
        "IRPF",
        "RETA"
      ],
      "summary": "La cifra mágica sobre la que giran todos tus impuestos.",
      "content": "### El Concepto Vital del Autónomo\\n\\nEl **Rendimiento Neto** es simplemente el beneficio real de tu actividad económica, y se calcula con una fórmula básica:\\n\\n`Rendimiento Neto = Ingresos Computables - Gastos Deducibles`\\n\\n**¿Por qué es tan importante?**\\n1.  **Para el IRPF (Modelo 130/Renta):** Pagarás un 20% trimestral a cuenta sobre esta cifra exacta. Cuantos más gastos legales justifiques, menor será el rendimiento neto y menos IRPF pagarás.\\n2.  **Para tu Cuota de Autónomos (RETA):** Desde 2023, la Seguridad Social coge tu Rendimiento Neto, le aplica una rebaja del 7% (gastos de difícil justificación), y busca esa cifra en una tabla de 15 tramos. El tramo en el que caigas dictará cuánto debes pagar de cuota mensual.\\n\\nEn AUTOGEST, siempre podrás ver la estimación de tu rendimiento neto en la tarjeta del 'Modelo 130'."
    },
    {
      "id": "fisc-intl-ue",
      "title": "Operaciones Intracomunitarias (Unión Europea)",
      "category": "fiscal",
      "tags": [
        "Internacional",
        "VIES",
        "ROI",
        "Modelo 349",
        "Unión Europea"
      ],
      "summary": "Cómo facturar legalmente a clientes y proveedores europeos sin IVA.",
      "content": "### El Registro VIES y el ROI\\n\\nSi vas a trabajar con empresas o profesionales de otros países de la Unión Europea (como facturar a una empresa alemana, o pagar anuncios a Google Ireland), necesitas estar dado de alta en el **ROI (Registro de Operadores Intracomunitarios)**. Se solicita a través del Modelo 036.\\n\\nUna vez Hacienda aprueba tu alta, te incluirán en el censo europeo **VIES**, y tu NIF pasará a ser un 'NIF-IVA' (ej. ES12345678Z).\\n\\n**La Regla de Oro del IVA Europeo:**\\n*   Si **tú y tu cliente** estáis en el VIES: La factura se emite al **0% de IVA**.\\n*   Si tu cliente europeo **NO** está en el VIES (ej. le vendes tus servicios a un particular en Francia): Debes cobrarle el IVA correspondiente (salvo regímenes especiales de Ventanilla Única).\\n\\n**Obligaciones Extra: El Modelo 349**\\nComo Hacienda española no te va a cobrar el IVA de esas facturas, exige un control cruzado con los demás países. Estás obligado a presentar el **Modelo 349** (trimestral o mensual), que es un modelo meramente *informativo* donde le dices a Hacienda: *'He vendido 1000€ a esta empresa de Francia con este NIF-IVA'*.\\n\\n*(Recuerda que si el que compra eres tú, se aplica la Inversión del Sujeto Pasivo en el Modelo 303).*\\n\\n**En AUTOGEST:**\\nAl crear un cliente y seleccionar 'País de la UE (Empresa/VIES)', AUTOGEST aplica automáticamente la exención de IVA por operación intracomunitaria."
    },
    {
      "id": "fisc-intl-ext",
      "title": "Exportaciones e Importaciones (Fuera de la UE)",
      "category": "fiscal",
      "tags": [
        "Exportación",
        "Importación",
        "Internacional",
        "EEUU",
        "Aduanas"
      ],
      "summary": "Qué tener en cuenta al facturar a EE.UU., Latam o UK, y cómo declararlo.",
      "content": "### Facturar al resto del mundo\\n\\nCuando trabajas con países que no pertenecen a la Unión Europea (ej. Estados Unidos, México, Reino Unido tras el Brexit, Suiza), las reglas cambian.\\n\\n**1. Venta de Servicios a Profesionales o Empresas:**\\nSi prestas un servicio (diseño, programación, consultoría) a una empresa extracomunitaria, la factura se emite **sin IVA**. Esto se considera una exportación de servicios. El servicio 'se localiza' en el país del destinatario.\\n\\n**2. Venta de Bienes Físicos:**\\nSi vendes una mesa física y la envías a Nueva York, también va **sin IVA**, pero tendrás que tramitar el DUA de exportación en la aduana.\\n\\n**La Trampa del Modelo 303:**\\nMuchos autónomos piensan: *'Como la factura a mi cliente de EE.UU. va sin IVA, no tengo que meterla en el trimestre del Modelo 303'*. **¡ERROR GRAVE!**\\nDebes incluir absolutamente todas tus ventas extracomunitarias en las casillas específicas de 'Exportaciones' de tu Modelo 303. Así le demuestras a Hacienda por qué tienes ingresos altos pero no le has ingresado el IVA correspondiente (porque estás exento por ley).\\n\\n**En AUTOGEST:**\\nSeleccionando el tipo de cliente 'Fuera de la UE / Exportación', la herramienta elimina el IVA y agrupa automáticamente ese importe en la casilla de exportaciones de tu estimación del Modelo 303."
    },
    {
      "id": "fisc-intl-divisas",
      "title": "Facturación en Moneda Extranjera",
      "category": "app",
      "tags": [
        "Divisas",
        "Moneda",
        "Dólares",
        "Libras",
        "Internacional"
      ],
      "summary": "Las reglas para emitir facturas en dólares, libras u otras divisas.",
      "content": "### Trabajar en Dólares, Libras o Yenes\\n\\nSi tienes clientes internacionales, es muy común que te pidan que la factura esté en su moneda local, por ejemplo, Dólares Estadounidenses (USD).\\n\\n**La Regla de Hacienda sobre el Contravalor en Euros:**\\nPuedes emitir y enviar a tu cliente una factura en la moneda que quieras. Sin embargo, para tu contabilidad y tus impuestos en España (donde pagas en Euros), necesitas fijar un tipo de cambio.\\n\\nLa normativa exige que uses el **tipo de cambio vendedor fijado por el Banco de España** correspondiente a la fecha de devengo (la fecha en la que realizaste el servicio o enviaste el producto).\\n\\n**Buenas Prácticas recomendadas:**\\n1.  Añade una nota al pie de tu factura indicando el equivalente en Euros. (Ej: *'Contravalor total a efectos fiscales: 1.150,00 EUR'*).\\n2.  Si la factura es en Dólares, regístrala en tu contabilidad (en AUTOGEST) usando el **equivalente en Euros** el día que emites la factura. Si cuando el cliente te paga, el cambio de divisa ha variado (ej. el dólar ha bajado y recibes menos euros en tu banco), esa diferencia se contabilizará a final de año como un 'gasto por diferencias negativas de cambio' (o ingreso si es a tu favor)."
    },
    {
      "id": "master-vehiculos",
      "title": "Deducción de Vehículos de Empresa",
      "category": "ahorro",
      "tags": [
        "Vehículos",
        "Afectación",
        "Gasolina",
        "IRPF",
        "IVA"
      ],
      "summary": "Cómo afecta tu coche de empresa a los impuestos y qué puedes deducirte.",
      "content": "### Vehículos y Afectación\\n\\nHacienda es muy estricta con los vehículos. Por regla general, para autónomos (IRPF), un turismo **no es deducible** a menos que esté afectado al 100% a la actividad (como taxistas o transportistas).\\n\\n**En el caso del IVA (Modelo 303):**\\nLa ley permite una presunción de afectación del **50%** para turismos comerciales, lo que significa que puedes deducirte la mitad del IVA de la compra del coche, del combustible, los peajes y el taller.\\n\\n**En AUTOGEST:**\\nAl dar de alta un vehículo en el Master de Vehículos, podrás especificar su % de afectación. Cuando añadas un gasto de gasolina y lo vincules a ese vehículo, la app automáticamente calculará la cuota deducible exacta sin que tengas que hacer matemáticas."
    },
    {
      "id": "master-inmuebles",
      "title": "Deducción de Suministros (Vivienda/Oficina)",
      "category": "ahorro",
      "tags": [
        "Inmuebles",
        "Suministros",
        "Vivienda",
        "Luz",
        "Internet"
      ],
      "summary": "Aprende a deducir la luz, agua e internet si trabajas desde casa.",
      "content": "### Trabajar desde casa\\n\\nSi has notificado a Hacienda (Modelo 036/037) que usas una parte de tu vivienda habitual para trabajar, tienes derecho a deducir una parte de los suministros (luz, agua, gas, internet).\\n\\n**La fórmula legal de Hacienda:**\\nSe aplica un **30% de deducción** sobre la proporción de los metros cuadrados afectados.\\n*Ejemplo:* Si tu casa tiene 100m² y tu despacho 20m² (20% de la casa), podrás deducir el 30% de ese 20%. Es decir, el **6%** del total de la factura de luz.\\n\\n**En AUTOGEST:**\\nRegistra tu inmueble en el Master de Inmuebles, indica los metros totales y los afectados. Cuando registres una factura de luz, vincúlala al inmueble y el sistema extraerá automáticamente solo la pequeña fracción que es legalmente deducible."
    },
    {
      "id": "master-empleados",
      "title": "Gastos de Personal y Nóminas",
      "category": "fiscal",
      "tags": [
        "Empleados",
        "Nóminas",
        "IRPF",
        "Seguridad Social"
      ],
      "summary": "Gestión de los costes laborales y obligaciones fiscales.",
      "content": "### Obligaciones al tener empleados\\n\\nContratar personal implica dos grandes salidas de dinero mensual que debes registrar en tu contabilidad:\\n\\n1.  **Nómina Líquida:** Lo que le pagas al trabajador en el banco.\\n2.  **Seguros Sociales (TC1/TC2):** La cuota que pagas a la Seguridad Social (suele ser un ~30% del salario bruto extra).\\n\\nAdemás, te conviertes en recaudador de impuestos: cada mes le retienes una parte del IRPF al trabajador en su nómina, que luego deberás ingresar a Hacienda trimestralmente mediante el **Modelo 111**.\\n\\n**En AUTOGEST:**\\nDa de alta a tus trabajadores en el Master de Empleados. Al registrar sus nóminas mensuales, la herramienta separará automáticamente el gasto deducible de las retenciones que deberás liquidar a final de trimestre."
    },
    {
      "id": "jurisdiccion-territorial",
      "title": "Haciendas Forales vs AEAT",
      "category": "fiscal",
      "tags": [
        "Hacienda",
        "Navarra",
        "País Vasco",
        "AEAT",
        "Foral"
      ],
      "summary": "Diferencias clave al tributar en régimen común o foral.",
      "content": "### Régimen Común vs Foral\\n\\nEn España existen diferentes normativas fiscales dependiendo de tu territorio fiscal. La mayor parte del territorio tributa bajo la **AEAT (Agencia Estatal de Administración Tributaria)**, pero País Vasco y Navarra tienen sus propias Haciendas Forales.\\n\\n**Diferencias principales:**\\n*   **Tipos de IRPF y Tramos:** Los tramos autonómicos y los mínimos personales varían.\\n*   **Modelos de Impuestos:** Aunque el IVA es muy similar (ej. Modelo 303 vs Modelo F69), los plazos y plataformas de presentación cambian.\\n*   **TicketBAI/Batuz:** Si tributas en las Haciendas Forales del País Vasco, estás obligado a usar sistemas de facturación electrónica encriptada (TicketBAI).\\n\\n**En AUTOGEST:**\\nSelecciona tu Jurisdicción Territorial en la Configuración. La herramienta adaptará los umbrales de IRPF y los cálculos fiscales a tu normativa local."
    },
    {
      "id": "dashboard-crm",
      "title": "Gestión de Clientes (CRM) y Fiscalidad",
      "category": "app",
      "tags": [
        "CRM",
        "Clientes",
        "VIES",
        "Fiscal"
      ],
      "summary": "Por qué es crucial configurar bien el tipo fiscal de cada cliente.",
      "content": "### El Tipo Fiscal del Cliente\\n\\nNo todas las facturas llevan IVA. Dependiendo de dónde esté tu cliente y quién sea, las reglas cambian drásticamente.\\n\\nEn el **CRM de AUTOGEST**, al crear un cliente debes especificar su tipología:\\n*   **Nacional (España):** Se aplicará el IVA e IRPF estándar.\\n*   **Unión Europea (VIES):** Se aplicará la exención por Operación Intracomunitaria (0% IVA) y requerirá el Modelo 349.\\n*   **Fuera de UE (Exportación):** Sin IVA, computará como exportación en el Modelo 303.\\n*   **Exento por Art. 20:** Para servicios médicos o educativos (nacionales sin IVA).\\n\\nUna vez configurado en el directorio de clientes (CRM), al crearle una factura, la herramienta aplicará la normativa fiscal de forma automática."
    },
    {
      "id": "dashboard-contratos",
      "title": "Control de Proyectos y Contratos",
      "category": "app",
      "tags": [
        "Proyectos",
        "Contratos",
        "Rentabilidad",
        "Presupuestos"
      ],
      "summary": "Agrupa presupuestos y facturas para medir el éxito de un trabajo.",
      "content": "### Trabajar por Proyectos\\n\\nCuando ofreces un servicio complejo (ej. desarrollar una app, reformar un local), el ciclo de vida comercial incluye presupuestos, anticipos y varias facturas finales.\\n\\n**El Módulo de Proyectos (Contratos):**\\nSirve como un 'paraguas' para agrupar todos estos documentos. En lugar de tener facturas y presupuestos sueltos, creas un Proyecto y vinculas los documentos a él.\\n\\n**Ventajas:**\\n1.  **Rentabilidad:** Puedes ver fácilmente lo presupuestado vs lo facturado.\\n2.  **Estado de cobro global:** Sabrás si el cliente ya ha pagado el 100% del proyecto o solo los anticipos.\\n3.  **Trazabilidad:** Evita que se te olvide facturar conceptos que fueron aprobados en el presupuesto original."
    },
    {
      "id": "ventas-inventario",
      "title": "Venta de Bienes y Recargo de Equivalencia",
      "category": "fiscal",
      "tags": [
        "Ventas",
        "Bienes",
        "Recargo Equivalencia",
        "IVA"
      ],
      "summary": "Diferencias fiscales al vender bienes físicos en lugar de servicios.",
      "content": "### Epígrafes Empresariales (Ventas)\\n\\nSi tu actividad principal es el comercio minorista (vender productos físicos a clientes finales sin transformar el producto), la AEAT te obliga a acogerte al **Régimen Especial del Recargo de Equivalencia**.\\n\\n**¿Qué significa esto?**\\n*   No tienes que presentar el Modelo 303 de IVA trimestral.\\n*   A cambio, tus proveedores te cobrarán el IVA estándar + un 'Recargo' extra (ej. 21% IVA + 5,2% Recargo).\\n*   Tus facturas de venta no incluyen retenciones de IRPF.\\n\\n**En AUTOGEST:**\\nMarcar tu Perfil Fiscal como 'Ventas e Inventario' permite a la herramienta ajustar tus modelos de impuestos y sugerirte aplicar o no este recargo especial en tus facturas."
    },
    {
      "id": "servicios-profesionales",
      "title": "Servicios Profesionales y Retenciones",
      "category": "fiscal",
      "tags": [
        "Servicios",
        "IRPF",
        "Retenciones",
        "Profesionales"
      ],
      "summary": "Cómo aplicar el IRPF en tus facturas si prestas servicios.",
      "content": "### Epígrafes Profesionales\\n\\nSi ofreces servicios basados en tu conocimiento (diseño, programación, consultoría, etc.), perteneces a las actividades profesionales (Sección 2 del IAE).\\n\\n**Obligación de Retener:**\\nCuando facturas a **otra empresa o autónomo español**, estás obligado por ley a restar un porcentaje de IRPF del total a cobrar.\\n*   **General:** 15%\\n*   **Nuevos autónomos (primeros 3 años):** 7%\\n\\n*Excepción:* Si facturas a un cliente particular (que no es empresa) o a un cliente internacional (fuera de España), **no** se aplica retención de IRPF.\\n\\n**En AUTOGEST:**\\nAl activar 'Servicios Profesionales' en tu Perfil, la herramienta añadirá automáticamente la línea de retención de IRPF en todas las facturas que emitas a otros negocios españoles."
    },
    {
      "id": "discapacidad-info",
      "title": "Bonificaciones por Discapacidad",
      "category": "ahorro",
      "tags": [
        "Discapacidad",
        "Bonificaciones",
        "Seguridad Social",
        "IRPF"
      ],
      "summary": "Ventajas fiscales y laborales para autónomos con discapacidad.",
      "content": "### Beneficios para Autónomos con Discapacidad (≥33%)\\n\\nTener un grado de discapacidad igual o superior al 33% abre la puerta a importantes ahorros fiscales e incentivos laborales en España.\\n\\n**1. En la Cuota de Autónomos (Seguridad Social):**\\n*   **Tarifa Plana Extendida:** En lugar de 1 año, puedes disfrutar de la tarifa reducida (aprox. 80€/mes) durante **24 meses**, prorrogables hasta 5 años si los ingresos son bajos.\\n*   Bonificaciones si te das de alta como autónomo colaborador.\\n\\n**2. En el IRPF (Renta):**\\n*   El 'Mínimo Personal y Familiar' libre de impuestos se incrementa significativamente, lo que reduce tu cuota a pagar en la Declaración de la Renta anual.\\n*   El límite de deducción del Seguro Médico Privado sube de 500€ a **1.500€** anuales.\\n\\n**En AUTOGEST:**\\nMarcar esta casilla recalcula automáticamente tus simulaciones de Renta a final de año y eleva los topes de deducciones de salud."
    },
    {
      "id": "fiscal-erd",
      "title": "Entidades de Reducida Dimensión (ERD)",
      "category": "ahorro",
      "tags": [
        "Sociedades",
        "ERD",
        "Amortización Acelerada",
        "IRPF"
      ],
      "summary": "Beneficios fiscales para pymes que facturan menos de 10 millones.",
      "content": "### ¿Qué es una ERD?\\n\\nPara Hacienda, si la cifra de negocios de tu empresa o actividad autónoma en el año anterior fue **inferior a 10 millones de euros**, tienes la consideración de Entidad de Reducida Dimensión (ERD).\\n\\n**Incentivos Fiscales Clave:**\\n1.  **Libertad de Amortización:** Si creas empleo, puedes deducirte de golpe la inversión en elementos nuevos del inmovilizado material, sin tener que esperar años siguiendo las tablas oficiales.\\n2.  **Amortización Acelerada:** Para activos nuevos, puedes multiplicar por 2 el coeficiente lineal máximo de amortización oficial, reduciendo rápidamente tu beneficio sujeto a impuestos.\\n3.  **Reserva de Nivelación (Solo Sociedades):** Permite reducir la base imponible del año actual hasta un 10%, compensándola con las posibles bases negativas de los próximos 5 años.\\n\\n**En AUTOGEST:**\\nEn el Simulador Fiscal, al activar las opciones ERD, la plataforma calculará los escenarios acelerados de amortización de tus activos fijos."
    },
    {
      "id": "regla-prorrata",
      "title": "La Regla de la Prorrata de IVA",
      "category": "fiscal",
      "tags": [
        "Prorrata",
        "IVA",
        "Gastos Comunes",
        "Actividad Mixta"
      ],
      "summary": "Cómo deducir el IVA cuando tienes actividades con y sin IVA.",
      "content": "### Actividades Mixtas y la Prorrata\\n\\nSi eres un profesional con dos actividades (ej. eres médico [Exento de IVA] pero también haces peritajes para aseguradoras [Sujeto a IVA]), entras en la **Regla de la Prorrata**.\\n\\nComo generas ingresos con IVA y sin IVA, Hacienda no te deja deducirte todo el IVA de tus gastos.\\n\\n**¿Cómo funciona?**\\n*   Los gastos dedicados exclusivamente a los peritajes (con IVA), son 100% deducibles.\\n*   Los gastos dedicados exclusivamente a la medicina, son 0% deducibles.\\n*   **Los gastos comunes (internet, alquiler, ordenador):** Se les aplica el porcentaje (prorrata) que representan tus ventas con IVA sobre el total de tus ventas.\\n\\n*Ejemplo:* Si el 40% de lo que facturas lleva IVA, solo podrás deducirte el 40% del IVA de tu factura de teléfono.\\n\\n**En AUTOGEST:**\\nUsa la calculadora de Prorrata introduciendo tus proporciones, y el sistema ajustará matemáticamente qué cuota de IVA puedes rescatar en tu Modelo 303."
    },
    {
      "id": "actividad-exenta-iva",
      "title": "Actividades Exentas de IVA (Art. 20)",
      "category": "fiscal",
      "tags": [
        "Exención",
        "IVA",
        "Artículo 20",
        "Sanidad",
        "Educación"
      ],
      "summary": "Qué implica no cobrar IVA y cómo afecta a tus deducciones.",
      "content": "### El Artículo 20 del IVA\\n\\nLa Ley de IVA española exime del impuesto a ciertas actividades por considerarlas esenciales o de interés social. Las más comunes son:\\n*   Servicios de hospitalización y asistencia sanitaria (médicos, odontólogos, psicólogos sanitarios).\\n*   Servicios de educación y clases particulares sobre materias del plan de estudios oficial.\\n*   Servicios de asistencia social y seguros.\\n\\n**El Efecto Dominó en tus Gastos:**\\nAl estar exento, tus clientes se benefician porque tus facturas son un 21% más baratas. Sin embargo, para ti tiene una penalización: **No puedes deducirte ni un céntimo de IVA** de las compras que hagas para tu negocio (ordenadores, material médico, alquiler).\\n\\nTodo el IVA que pagues pasará a formar parte del coste del producto y será un gasto contable puro a deducir en IRPF, pero no podrás recuperarlo a través del Modelo 303."
    },
    {
      "id": "fiscal-ric",
      "title": "Reserva para Inversiones en Canarias (RIC)",
      "category": "ahorro",
      "tags": [
        "Canarias",
        "RIC",
        "ZEC",
        "Inversión"
      ],
      "summary": "Incentivos fiscales extremos para residentes fiscales en Canarias.",
      "content": "### El Paraíso Fiscal Legal: La RIC\\n\\nEl Régimen Económico y Fiscal (REF) de Canarias incluye uno de los incentivos más potentes de Europa: la **Reserva para Inversiones en Canarias (RIC)**.\\n\\n**¿En qué consiste?**\\nPermite a los autónomos y sociedades reducir su base imponible del IRPF (o IS) **hasta en un 90%** de sus Beneficios No Distribuidos.\\nEs decir, si ganas 100.000€, puedes dejar 90.000€ exentos de impuestos de golpe.\\n\\n**El Compromiso:**\\nEse dinero no te lo puedes gastar en ocio. Debes 'reservarlo' (dotar la RIC) y comprometerte a **invertirlo** en el plazo máximo de 3 años en el desarrollo económico de Canarias (ej. comprar nuevos locales en las islas, contratar personal, invertir en maquinaria o deuda pública canaria).\\n\\n**En AUTOGEST:**\\nSi configuras tu jurisdicción en Canarias, se habilitarán los módulos de la RIC para ayudarte a calcular cuánto beneficio debes retener para optimizar tu carga tributaria a casi cero."
    },
    {
      "id": "contrato-prestamo-socio-sociedad",
      "title": "Contrato de Préstamo Socio - Sociedad (Art. 18 LIS)",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "LIS",
        "Modelo 600",
        "Modelo 123"
      ],
      "summary": "Regulación de préstamos entre socios y SL con tipo de interés de mercado, Modelo 123 y Modelo 600.",
      "content": "### ¿Qué es el Contrato de Préstamo Socio - Sociedad?\nEs el documento jurídico que formaliza la entrega de capital entre un socio y su sociedad mercantil (o viceversa) como operación vinculada conforme al **artículo 18 de la Ley del Impuesto sobre Sociedades (LIS)**.\n\n### Requisitos Legales y Fiscales Obligatorios:\n1. **Tipo de Interés de Mercado**: El tipo nominal anual no puede ser 0%. Debe fijarse al tipo de interés legal del dinero vigente o tipo de mercado para evitar que Hacienda lo recalifique como donación o dividendo encubierto.\n2. **Cuadro de Amortización**: Debe definir plazos de devolución y cuotas mensuales o anuales mediante el sistema francés o amortización al vencimiento.\n3. **Modelo 600 (ITP-AJD)**: Debe presentarse ante la Agencia Tributaria Autonómica en un plazo de **30 días** desde la firma. La operación está **exenta** (no se paga cuota), pero es indispensable para otorgar **fecha fehaciente** frente a terceros y la AEAT (art. 1227 Código Civil).\n4. **Modelo 123 (Retención del 19%)**: Cuando la SL abona intereses al socio, debe retener el 19% e ingresarlo trimestralmente en el Modelo 123 (y resumen anual Modelo 193).",
      "action": {
        "text": "Abrir Redactor de Contratos",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-arrendamiento-socio-sl",
      "title": "Arrendamiento de Inmueble Socio a Sociedad",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "Alquiler",
        "Modelo 115",
        "Modelo 180"
      ],
      "summary": "Contrato de alquiler de local, oficina o nave del socio a la SL con retención del 19% y Modelo 115.",
      "content": "### ¿Qué es el Arrendamiento Socio - Sociedad?\nEs el contrato mediante el cual el socio cede en alquiler un inmueble privativo (oficina, almacén, local comercial) a su propia empresa para el desarrollo de la actividad económica.\n\n### Claves Jurídicas y Fiscales:\n* **Precios de Transferencia**: El importe del alquiler debe coincidir con los precios de mercado de la zona para no generar ajustes en el Impuesto sobre Sociedades del socio y de la SL.\n* **Retención de IRPF (19%)**: La sociedad debe retener el 19% de la renta mensual e ingresarlo cada trimestre en Hacienda a través del **Modelo 115** (y resumen anual Modelo 180).\n* **Tratamiento del IVA**: Si el socio alquila el inmueble como persona física no empresario, la operación está sujeta a IVA (21%) salvo que sea vivienda sin afectación exclusiva.",
      "action": {
        "text": "Redactar Contrato de Alquiler",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-servicios-socio-sl",
      "title": "Prestación de Servicios Socio - SL",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "Servicios",
        "Precios de Transferencia",
        "IRPF"
      ],
      "summary": "Soporte probatorio documental de los honorarios profesionales del socio para justificar operaciones vinculadas ante Hacienda (art. 18 LIS).",
      "content": "### ¿Por qué formalizar los servicios del socio?\nCuando un socio realiza trabajos técnicos, creativos, de dirección o asesoría para su propia sociedad, Hacienda exige justificar que las retribuciones corresponden a **servicios reales y efectivos a valor de mercado** (art. 18 LIS).\n\n### Ventajas del Contrato Documentado:\n1. **Evita Sanciones**: Desvirtúa la presunción de que el dinero retirado por el socio son dividendos encubiertos o liberalidades no deducibles.\n2. **Deducibilidad en el Impuesto sobre Sociedades**: Justifica el gasto salarial/profesional íntegro en la cuenta de resultados de la SL.\n3. **Facturación Correcta**: Si el socio está en RETA profesional, emitirá facturas con retención del 15% (o 7%) e IVA devengado.",
      "action": {
        "text": "Generar Contrato de Servicios",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-retribucion-flexible",
      "title": "Acuerdo de Retribución Flexible (Art. 42.3 LIRPF)",
      "category": "contratos",
      "tags": [
        "Laboral",
        "Nómina",
        "IRPF",
        "Exenciones",
        "Art. 42 LIRPF"
      ],
      "summary": "Optimización fiscal de nómina con seguro médico, guardería y vales restaurante exentos de IRPF.",
      "content": "### ¿Qué es la Retribución Flexible?\nEs un acuerdo voluntario entre empresa y empleado que permite sustituir hasta un **30% del salario bruto dinerario** por productos y servicios en especie totalmente exentos de IRPF según el **artículo 42.3 de la Ley del IRPF**.\n\n### Conceptos Exentos de IRPF:\n* **Seguro Médico Privado**: Exento hasta **500 € anuales** por cada miembro de la unidad familiar (cónyuge e hijos hasta 25 años) o 1.500 € en caso de discapacidad.\n* **Cheques Guardería / Educación Infantil**: 100% exentos sin límite de importe para hijos de 0 a 3 años en centros autorizados.\n* **Vales Comida / Tarjeta Restaurante**: Exentos hasta **11 € diarios** en días laborables de trabajo.\n* **Tarjeta Transporte Público**: Exenta hasta **1.500 € anuales**.\n\n### Ahorro Fiscal Real:\nEl empleado reduce su base imponible tributando en un tramo marginal menor, lo que incrementa su sueldo neto anual entre 1.000 € y 3.000 € sin coste extra para la empresa.",
      "action": {
        "text": "Simular Retribución Flexible",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-nda-confidencialidad",
      "title": "Acuerdo de Confidencialidad y No Competencia (NDA)",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "NDA",
        "Secretos Empresariales",
        "Protección"
      ],
      "summary": "Protección jurídica de secretos empresariales, know-how, bases de datos y algoritmos con cláusula penal.",
      "content": "### ¿Qué es un Acuerdo de Confidencialidad (NDA)?\nEs el contrato legal que vincula a dos partes para proteger información sensible, secretos industriales, planes de negocio, listas de clientes, propiedad intelectual y código fuente bajo la **Ley 1/2019 de Secretos Empresariales**.\n\n### Elementos Clave del Blindaje:\n1. **Definición Precisa de Información Confidencial**: Abarca datos técnicos, comerciales, financieros y organizativos.\n2. **Pacto de No Competencia y No Captación**: Impide que la parte receptora trabaje directamente para clientes del emisor o monte un servicio idéntico durante el plazo fijado (generalmente 2 a 5 años).\n3. **Cláusula Penal Disuasoria**: Fija una indemnización económica predeterminada (ej. 25.000 € o 50.000 €) en caso de filtración o incumplimiento, facilitando la ejecución judicial inmediata sin necesidad de peritajes complejos de lucro cesante.",
      "action": {
        "text": "Redactar Acuerdo NDA",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-vivienda",
      "title": "Arrendamiento de Vivienda Habitual / Temporada",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "LAU",
        "Alquiler",
        "Fianza"
      ],
      "summary": "Contrato conforme a la Ley de Arrendamientos Urbanos (LAU 29/1994) con depósito obligatorio de fianza.",
      "content": "### Marco Jurídico de la LAU\nEl arrendamiento de vivienda en España se rige por la **Ley 29/1994 de Arrendamientos Urbanos (LAU)**.\n\n### Cláusulas Esenciales:\n1. **Duración y Prórrogas**: Duración mínima de 5 años si el arrendador es persona física (o 7 años si es persona jurídica), con prórrogas tácitas anuales.\n2. **Fianza Legal Obligatoria**: 1 mes de renta en vivienda habitual (2 meses en uso distinto de vivienda o temporada). Es obligatorio depositarla en el organismo autonómico oficial (INCASÒL en Cataluña, IVIMA en Madrid, AVRA en Andalucía, etc.) para evitar infracciones tributarias y permitir deducciones autonómicas al inquilino.\n3. **Actualización de Renta**: Regulada por los límites del IPC o índices de referencia de vivienda vigentes.",
      "action": {
        "text": "Redactar Contrato de Vivienda",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-despacho-opcion-compra",
      "title": "Arrendamiento de Despacho con Opción a Compra",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "Opción Compra",
        "Inversión",
        "Modelo 115"
      ],
      "summary": "Cesión de local o sede con prima de opción, descuento de rentas y derecho preferente de adquisición.",
      "content": "### Estructura de la Opción de Compra\nCombina un contrato de arrendamiento mercantil de uso distinto de vivienda con un derecho real de adquisición preferente a precio cerrado.\n\n### Aspectos Clave:\n* **Prima de Opción**: Cantidad abonada a la firma que garantiza la exclusividad de compra durante el plazo estipulado (ej. 24 a 36 meses).\n* **Descuento de Rentas**: Las mensualidades pagadas durante el alquiler se descuentan total o parcialmente del precio de venta final acordado.\n* **Fiscalidad**: Las rentas mensuales conllevan retención del 19% (Modelo 115) e IVA (21%).",
      "action": {
        "text": "Redactar Opción a Compra",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-comodato-cesion-espacio",
      "title": "Cesión Gratuita de Uso / Comodato de Espacio",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "Comodato",
        "AEAT",
        "Gratuito"
      ],
      "summary": "Justificación fehaciente ante la AEAT del uso de oficina o local sin alquiler presunto ni devengo de IVA.",
      "content": "### ¿Qué es el Contrato de Comodato?\nRegulado en los **artículos 1740 a 1752 del Código Civil**, es el contrato por el cual una parte (comodante) cede gratuitamente a otra (comodatario) el uso de un espacio o inmueble para un fin determinado.\n\n### Utilidad Fiscal ante Hacienda:\n* **Justifica el Domicilio de Actividad**: Permite a autónomos o nuevas empresas fijar su sede fiscal en un inmueble cedido por un familiar o socio sin inventar contratos de alquiler simulados.\n* **Desvirtúa la Presunción de Rentas**: Aporta soporte probatorio documental para desvirtuar la presunción de onerosidad del artículo 40 del IRPF o pretensiones inspectivas de cesión comercial simulada.\n* **Deducción de Suministros Proporcional**: El comodatario puede deducir la parte proporcional de suministros (luz, internet) que abone efectivamente.",
      "action": {
        "text": "Redactar Contrato de Comodato",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-prestacion-servicios-obra",
      "title": "Prestación de Servicios / SLA / Obra y Servicio",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Servicios",
        "SLA",
        "Hitos",
        "Penalizaciones"
      ],
      "summary": "Definición de hitos, entregables, anticipos, penalizaciones por demora y cesión de propiedad intelectual.",
      "content": "### Contrato Mercantil de Servicios\nEs el acuerdo principal para formalizar proyectos de consultoría, desarrollo de software, obras técnicas, diseño o servicios profesionales continuados.\n\n### Cláusulas Críticas:\n1. **Calendario de Hitos y Pagos**: Vincula facturas de anticipo (ej. 40% a la firma, 30% prototipo, 30% final).\n2. **SLA y Penalizaciones por Demora**: Establece indemnizaciones diarias por retraso culpable no justificado.\n3. **Propiedad Intelectual y Garantía**: Transfiere los derechos de explotación al cliente solo tras el pago total y fija un periodo de garantía de 3 meses para corregir defectos.",
      "action": {
        "text": "Redactar Contrato de Servicios",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-reconocimiento-deuda",
      "title": "Reconocimiento de Deuda y Plan de Pagos",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Deuda",
        "Insolvencias",
        "Prescripción"
      ],
      "summary": "Interrupción de prescripción (art. 1973 CC), calendario de cuotas y justificación de insolvencia fiscal.",
      "content": "### Protección frente a Impagos\nEl reconocimiento de deuda es un título jurídico que acredita la existencia líquida y vencida de una deuda comercial derivada de facturas impagadas.\n\n### Beneficios Jurídicos y Fiscales:\n1. **Interrumpe la Prescripción**: Detiene el plazo legal de prescripción de cobro de 5 años (art. 1973 Código Civil).\n2. **Facilita la Vía Judicial Ejecutiva**: Permite acudir directamente al procedimiento monitorio o juicio ejecutivo sin discutir el origen de la factura.\n3. **Deducibilidad Fiscal por Insolvencias**: Justifica ante la AEAT la provisión contable por deterioro de créditos incobrables para restar del Impuesto de Sociedades o IRPF tras 6 meses desde el vencimiento.",
      "action": {
        "text": "Redactar Reconocimiento de Deuda",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-plantilla-libre",
      "title": "Plantilla Libre de Contrato Profesional",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Personalizable",
        "Cláusulas"
      ],
      "summary": "Estructura legal canónica completa lista para personalizar con cualquier estipulación o pacto.",
      "content": "### Estructura Jurídica Canónica\nIncluye todas las partes fundamentales de un contrato profesional válido:\n1. **Encabezamiento y Comparecencia**: Identificación completa con NIF/CIF y poderes de representación.\n2. **Expositivo (Manifiestan / Exponen)**: Antecedentes fácticos y causa del contrato.\n3. **Cláusulas Dispositivas**: Objeto, precio, plazos, confidencialidad y resolución.\n4. **Fuero y Sumisión Expresa**: Jurisdicción territorial competente para resolver controversias.",
      "action": {
        "text": "Crear Contrato Libre",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-prestamo-frances",
      "title": "Cuadro de Amortización por Sistema Francés",
      "category": "contratos",
      "tags": [
        "Financiero",
        "Amortización",
        "Préstamo",
        "Intereses"
      ],
      "summary": "Cálculo de cuotas mensuales constantes y desglose entre devolución de principal e intereses deducibles.",
      "content": "### ¿Cómo funciona el Sistema Francés?\nEs el método financiero más utilizado en préstamos bancarios y mercantiles. Se caracteriza por cuotas mensuales constantes donde:\n* Al inicio se paga una proporción mayor de **intereses** y menos capital.\n* Al final se abona principalmente **capital** amortizado.\n\n### Relevancia Fiscal:\nEn operaciones mercantiles o préstamos de socio a SL, la parte de intereses constituye un gasto deducible en el Impuesto sobre Sociedades y un rendimiento de capital mobiliario sujeto a retención del 19% para el socio (Modelo 123).",
      "action": {
        "text": "Calcular Cuadro de Amortización",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-retribucion-flexible",
      "title": "Simulador de Retribución en Especie e IRPF",
      "category": "contratos",
      "tags": [
        "Financiero",
        "Nómina",
        "IRPF",
        "Exenciones"
      ],
      "summary": "Cálculo del ahorro en IRPF y aumento de salario neto disponible con conceptos en especie exentos.",
      "content": "### Cálculo del Ahorro Fiscal\nEl simulador evalúa el salario bruto anual del trabajador, aplica su tipo medio y marginal de IRPF y calcula el beneficio neto tras incorporar conceptos exentos (seguro de salud, guardería, comidas y transporte).\n\n### Regla Legal del 30%:\nLa suma total de retribuciones en especie no puede exceder el 30% del salario bruto total para mantener la estricta legalidad del plan retributivo.",
      "action": {
        "text": "Abrir Simulador de Nómina",
        "view": "contratos"
      }
    },
    {
      "id": "crm-sepa-mandato",
      "title": "Domiciliación Bancaria y Mandato SEPA",
      "category": "facturacion",
      "tags": [
        "SEPA",
        "Cobros",
        "Bancos",
        "Mandato"
      ],
      "summary": "Requisitos legales del mandato SEPA B2B y Core para cobrar recibos bancarios a clientes.",
      "content": "### ¿Qué es el Mandato SEPA?\nEs la autorización formal firmada por el cliente que faculta al emisor a emitir órdenes de cobro por domiciliación bancaria directa contra su cuenta corriente (IBAN).\n\n### Modalidades SEPA:\n1. **SEPA Core (Consumidores y Empresas)**: El deudor dispone de un plazo de hasta **8 semanas** para devolver un recibo autorizado (o 13 meses si no existiera mandato firmado).\n2. **SEPA B2B (Solo entre Empresas y Autónomos)**: El deudor renuncia al derecho de devolución una vez cargado el recibo, eliminando el riesgo de impago sobrevenido.\n3. **Custodia Obligatoria**: El mandato firmado debe conservarse durante al menos **36 meses** desde el último recibo emitido.",
      "action": {
        "text": "Ver Clientes CRM",
        "view": "crm"
      }
    },
    {
      "id": "editor-gastos-suplidos",
      "title": "Gastos Suplidos en Facturación",
      "category": "facturacion",
      "tags": [
        "Suplidos",
        "Facturas",
        "IVA",
        "Exento"
      ],
      "summary": "Cómo facturar pagos realizados en nombre y por cuenta del cliente sin aplicar IVA ni retención.",
      "content": "### ¿Qué es un Gasto Suplido?\nEs un pago que realizas en nombre, por cuenta y por orden expresa de tu cliente (por ejemplo: tasas oficiales de la DGT o Registro Mercantil, aranceles notariales o fianzas).\n\n### Requisitos Legales Obligatorios (Disp. Adicional 4ª RD 1619/2012):\n1. **Factura a Nombre del Cliente**: La factura del gasto original debe estar emitida directamente con el **NIF y nombre de tu cliente**, no al tuyo.\n2. **Justificación Exacta**: Se debe refacturar por el importe exacto abonado, sin margen ni recargo comercial.\n3. **No Sujeción a IVA ni Retención**: Los suplidos no forman parte de tu base imponible; no devengan IVA ni se les aplica retención de IRPF.\n4. **Desglose Separado**: Deben figurar en una línea diferenciada en la factura bajo el concepto expreso de *\"Suplidos\"*, adjuntando el justificante original.",
      "action": {
        "text": "Crear Nueva Factura",
        "view": "editor"
      }
    },
    {
      "id": "modelo-100-renta",
      "title": "Modelo 100 (IRPF · Declaración de la Renta)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Renta",
        "Modelo 100",
        "AEAT",
        "Anual"
      ],
      "summary": "Declaración anual del IRPF que liquida los rendimientos del trabajo, capital y actividades frente a las retenciones practicadas.",
      "content": "### ¿Qué es el Modelo 100 de la Renta?\nEl **Modelo 100** es el documento oficial mediante el cual los contribuyentes en España liquidan anualmente el **Impuesto sobre la Renta de las Personas Físicas (IRPF)** ante la Agencia Tributaria.\n\n### Estructura de la Liquidación:\n1. **Rendimientos del Trabajo**: Salarios, pensiones públicas de jubilación, prestaciones por desempleo y planes de pensiones privados rescatados.\n2. **Gastos Deducibles (Art. 19 LIRPF)**: Seguridad Social, cotizaciones obligatorias, colegios profesionales preceptivos (hasta 500 €) y gastos generales sin justificar (2.000 €).\n3. **Reducción por Rendimientos del Trabajo (Art. 20 LIRPF)**: Desgravación aplicable a rentas netas inferiores a 19.747,50 €.\n4. **Mínimo del Contribuyente y Familiar**: Parte de la renta que no tributa por destinarse a cubrir necesidades vitales (General: 5.550 €; >65 años: 6.700 €; >75 años: 8.100 €).\n5. **Cuota Íntegra**: Aplicación de la escala progresiva combinada (tramo estatal + tramo autonómico).\n6. **Deducciones en Cuota**: Donaciones (80% / 40%), vivienda habitual pre-2013, familia y deducciones autonómicas.\n7. **Resultado Final (Casilla 595 - 610)**: Si las retenciones ya pagadas son superiores a la cuota líquida, el resultado es **a devolver por Hacienda (+)**. Si las retenciones fueron insuficientes, resulta **a ingresar (-)**.",
      "action": {
        "text": "Abrir Simulador de Renta 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "renta-pension-jubilacion",
      "title": "Tributación de las Pensiones de Jubilación",
      "category": "fiscal",
      "tags": [
        "Pensión",
        "Jubilados",
        "IRPF",
        "Seguridad Social",
        "Retenciones"
      ],
      "summary": "Calificación de la pensión como rendimiento del trabajo, límites para la obligación de declarar y cálculo de retenciones.",
      "content": "### ¿Cómo tributa la pensión de jubilación?\nPara la Agencia Tributaria, la pensión pública de jubilación pagada por la Seguridad Social es considerada a todos los efectos un **Rendimiento Íntegro del Trabajo**, idéntico a una nómina laboral.\n\n### Obligación de Presentar la Declaración:\n*   **Un solo pagador**: Si tus únicos ingresos provienen de la Seguridad Social, el límite que te obliga a declarar es de **22.000 € anuales**.\n*   **Dos o más pagadores**: Si cobras la pensión pública y además tienes ingresos de un plan de pensiones, un empleo a tiempo parcial o rentas de un segundo pagador que superen los 1.500 € anuales, el límite baja a **15.876 € anuales**.\n\n### El Problema de las Retenciones Bajas:\nLa Seguridad Social aplica una tabla de retenciones basada exclusivamente en el importe de la pensión que ella abona. Si tienes un segundo ingreso o no informas de tu situación familiar completa, la retención mensual puede quedarse corta, provocando un resultado a pagar elevado al hacer la Renta.\n\n### Consejo AUTOGEST:\nPuedes solicitar voluntariamente a la Seguridad Social (Modelo 145 o sede electrónica) que incremente tu tipo de retención mensual voluntariamente para evitar sorpresas desagradables en junio.",
      "action": {
        "text": "Calcular Previsión de Renta 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "beneficios-fiscales-mayores-65",
      "title": "Ventajas Fiscales para Mayores de 65 y 75 Años",
      "category": "fiscal",
      "tags": [
        "Jubilados",
        "Mayores 65",
        "Vivienda Habitual",
        "Renta Vitalicia",
        "Exenciones"
      ],
      "summary": "Mínimo personal incrementado, exención total por venta de vivienda habitual y reinversión en rentas vitalicias.",
      "content": "### Beneficios clave en la Ley del IRPF para mayores de 65 años:\n\n#### 1. Mínimo del Contribuyente Incrementado\nLa cuantía de ingresos vitales exenta de tributación aumenta de forma automática:\n*   **General (menor de 65 años)**: 5.550 € anuales.\n*   **A partir de 65 años**: Se incrementa en 1.150 €, alcanzando **6.700 € anuales**.\n*   **A partir de 75 años**: Se incrementa adicionalmente en 1.400 €, alcanzando **8.100 € anuales**.\n\n#### 2. Exención Total por Venta de Vivienda Habitual (Art. 38.3 LIRPF)\nSi tienes 65 años o más y vendes tu **vivienda habitual**, la ganancia patrimonial obtenida está **100% exenta de IRPF**, **sin necesidad de reinvertir el dinero** en otra casa. Esta exención se aplica tanto si vendes el pleno dominio como la nuda propiedad reservándote el usufructo vitalicio.\n\n#### 3. Exención por Renta Vitalicia Asegurada (Art. 38 LIRPF)\nSi vendes cualquier otro elemento patrimonial (una segunda residencia en la playa, un terreno, acciones o participaciones en fondos), la ganancia patrimonial queda exenta de tributar hasta un límite de **240.000 €** si reinviertes el importe obtenido en constituir una **renta vitalicia asegurada** a tu favor en un plazo máximo de 6 meses.",
      "action": {
        "text": "Ver Panel de Beneficios Fiscales",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gastos-salud-dependencia",
      "title": "Deducciones por Salud, Farmacia y Dependencia",
      "category": "gastos",
      "tags": [
        "Salud",
        "Farmacia",
        "Dependencia",
        "Discapacidad",
        "Deducciones Autonómicas"
      ],
      "summary": "Gastos sanitarios deducibles, deducciones autonómicas por óptica/dental y mínimos por dependencia y cuidadores.",
      "content": "### Gastos de Salud y su Desgravación:\nAunque en el tramo estatal del IRPF no existe una deducción genérica por farmacia o visitas al médico, **la mayoría de Comunidades Autónomas contemplan deducciones directas muy potentes**:\n\n*   **Gastos Sanitarios y Dentales**: Comunidades como Canarias, Cantabria o la Comunidad Valenciana permiten desgravar un porcentaje (del 10% al 12%) de las facturas de dentistas, oculistas, fisioterapeutas y salud mental.\n*   **Gafas graduadas y lentes de contacto**: Deducibles en varios tramos autonómicos para mayores o personas con bajos ingresos.\n*   **Atención a la Dependencia y Ayuda a Domicilio**: Gastos de cuidadores contratados para personas dependientes o mayores de 65/75 años cuentan con deducciones en cuota.\n*   **Mínimo por Discapacidad (Art. 60 LIRPF)**: Si el contribuyente, su cónyuge o un ascendiente a cargo tiene reconocida una discapacidad igual o superior al 33%, el mínimo exento anual aumenta en 3.000 € (o en 9.000 € si es igual o superior al 65%).",
      "action": {
        "text": "Registrar Gasto de Salud 💊",
        "view": "gastos"
      }
    },
    {
      "id": "presupuesto-familiar-hogar",
      "title": "Presupuesto Familiar y Gestión del Ahorro",
      "category": "finanzas",
      "tags": [
        "Hogar",
        "Presupuesto",
        "Ahorro",
        "Finanzas Personales",
        "Fondo Emergencia"
      ],
      "summary": "Regla 50/30/20, fondo de emergencia y control de gastos recurrentes en la economía doméstica.",
      "content": "### Domina las Finanzas de tu Hogar con AUTOGEST:\n\n#### 1. El Método 50 / 30 / 20\n*   **50% Necesidades Básicas**: Vivienda (hipoteca o alquiler), suministros (luz, agua, gas, internet), alimentación en supermercado y seguros.\n*   **30% Gastos Personales y Estilo de Vida**: Ocio, viajes, restaurantes, regalos y actividades familiares.\n*   **20% Ahorro e Inversión**: Construcción de patrimonio, aportaciones a planes o amortización anticipada de deudas.\n\n#### 2. El Fondo de Emergencia\nAntes de invertir, mantén en una cuenta remunerada o de alta liquidez el equivalente a **entre 3 y 6 meses de tus gastos fijos**. Este colchón absorbe imprevistos (averías de electrodomésticos, caldera, reparaciones de vehículo o gastos médicos) sin necesidad de endeudarte.\n\n#### 3. Control de Fugas en Gastos Recurrentes\nRevisa periódicamente los gastos fijos del hogar. En AUTOGEST puedes programar recordatorios de vencimiento de pólizas de seguro y contratos de suministro para negociar mejores tarifas antes de su renovación tácita.",
      "action": {
        "text": "Ir al Panel Principal 🏠",
        "view": "dashboard"
      }
    },
    {
      "id": "deduccion-donaciones-ong",
      "title": "Deducción por Donaciones a ONGs y Mecenazgo",
      "category": "fiscal",
      "tags": [
        "Donaciones",
        "ONG",
        "Ley 49/2002",
        "IRPF",
        "Mecenazgo"
      ],
      "summary": "Desgravación directa del 80% en los primeros 250 € y 40% en el exceso según la Ley 49/2002.",
      "content": "### ¿Cómo desgravan las donaciones a entidades benéficas?\nLas donaciones a ONGs, fundaciones, Cruz Roja, Cáritas y entidades sin ánimo de lucro reguladas por la **Ley 49/2002** tienen un incentivo fiscal directo en el IRPF:\n\n*   **Primeros 250 € donados en el año**: Desgravación del **80%**. Por ejemplo, si donas 250 €, Hacienda te devuelve **200 €** en la cuota de la Renta (tu coste neto real es de solo 50 €).\n*   **A partir de 250 €**: El resto desgrava al **40%**.\n*   **Donaciones recurrentes y fidelizadas**: Si has donado a la misma entidad durante los dos ejercicios anteriores por un importe igual o superior, el tipo del exceso se eleva al **45%**.\n*   **Límite**: La base de la deducción no puede superar el 10% de la base liquidable del contribuyente.\n\n### Requisito Imprescindible:\nLa ONG debe remitir a Hacienda el Modelo 182 y emitir un **Certificado Fiscal de Donaciones** a tu nombre con tu NIF y domicilio fiscal.",
      "action": {
        "text": "Simular Donaciones en Renta 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "deduccion-vivienda-habitual",
      "title": "Deducción por Vivienda Habitual y Alquiler",
      "category": "fiscal",
      "tags": [
        "Vivienda",
        "Hipoteca",
        "Alquiler",
        "IRPF",
        "Deducción"
      ],
      "summary": "Régimen transitorio para hipotecas pre-2013 y deducciones autonómicas vigentes para inquilinos.",
      "content": "### 1. Hipotecas de Vivienda Habitual (Pre-2013)\nLos contribuyentes que compraron su vivienda habitual antes del **1 de enero de 2013** conservan el régimen transitorio de deducción por inversión en vivienda:\n*   **Base Máxima Anual**: 9.040 € por declaración (incluyendo capital amortizado, intereses y primas de seguros vinculados como vida e incendios).\n*   **Porcentaje de Deducción**: **15%** (7,5% tramo estatal + 7,5% tramo autonómico).\n*   **Ahorro Máximo Anual**: Hasta **1.356 € por titular** (o 2.712 € en tributación individual si ambos cónyuges son propietarios y pagan de forma separada).\n\n### 2. Alquiler de Vivienda Habitual\n*   **Régimen Estatal**: Se mantiene únicamente para contratos de arrendamiento firmados antes de 2015.\n*   **Deducciones Autonómicas**: Prácticamente todas las CC.AA. cuentan con deducciones directas por alquiler de vivienda para jóvenes, mayores, familias monoparentales o personas con rentas moderadas (entre un 10% y un 20% de las rentas pagadas).",
      "action": {
        "text": "Ver Beneficios Fiscales",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "minimo-familiar-descendientes",
      "title": "Mínimos Familiares por Descendientes e Hijos a Cargo",
      "category": "fiscal",
      "tags": [
        "Familia",
        "Hijos",
        "IRPF",
        "Mínimo Familiar",
        "Maternidad"
      ],
      "summary": "Importes exentos por número de hijos, menores de 3 años y deducción por maternidad en el IRPF.",
      "content": "### Mínimo por Descendientes en el IRPF (Art. 58 LIRPF):\nPor cada hijo menor de 25 años (o con discapacidad de cualquier edad) que conviva con el contribuyente y no tenga rentas anuales superiores a 8.000 €:\n\n*   **Primer hijo**: 2.400 € anuales.\n*   **Segundo hijo**: 2.700 € anuales.\n*   **Tercer hijo**: 4.000 € anuales.\n*   **Cuarto hijo y siguientes**: 4.500 € anuales por cada uno.\n*   **Menores de 3 años**: Se añaden **2.800 € adicionales** al mínimo que corresponda.\n\n### Deducción por Maternidad (Art. 81 LIRPF):\nLas madres con hijos menores de 3 años que coticen a la Seguridad Social o perciban prestaciones tienen derecho a una deducción de hasta **1.200 € anuales** (100 € mensuales cobrados por adelantado).",
      "action": {
        "text": "Ver Beneficios del Hogar",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "eficiencia-energetica-vivienda",
      "title": "Deducciones por Obras de Eficiencia Energética",
      "category": "fiscal",
      "tags": [
        "Vivienda",
        "Energía",
        "Eficiencia",
        "IRPF",
        "Rehabilitación"
      ],
      "summary": "Deducciones en cuota del 20%, 40% y 60% en el IRPF por obras que reduzcan el consumo energético.",
      "content": "### Deducciones Temporales de Eficiencia Energética (Real Decreto-ley 18/2022):\n\n#### 1. Deducción del 20% (Reducción de Demanda)\n*   Para obras que reduzcan al menos un **7% la demanda de calefacción y refrigeración** en la vivienda habitual.\n*   Base máxima: 5.000 € anuales (Deducción máxima: **1.000 €**).\n\n#### 2. Deducción del 40% (Reducción de Consumo de Energía No Renovable)\n*   Para obras que reduzcan al menos un **30% el consumo de energía primaria no renovable** o mejoren la calificación a letra 'A' o 'B'.\n*   Base máxima: 7.500 € anuales (Deducción máxima: **3.000 €**).\n\n#### 3. Deducción del 60% (Rehabilitación Integral de Edificios)\n*   Para obras en edificios residenciales completos que reduzcan un 30% el consumo no renovable.\n*   Base máxima: 5.000 € anuales acumulable hasta 15.000 € en 4 años (Deducción máxima: hasta **9.000 €**).\n\n### Requisito Imprescindible:\nDisponer de dos **Certificados de Eficiencia Energética (CEE)** emitidos por técnico competente: uno antes del inicio de las obras y otro posterior a su finalización.",
      "action": {
        "text": "Ver Beneficios del Hogar",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gestion-saldo-inicial-patrimonio",
      "title": "Saldo Inicial, Liquidez y Patrimonio Neto",
      "category": "finanzas",
      "tags": [
        "Saldo Inicial",
        "Liquidez",
        "Patrimonio",
        "Bancos",
        "Tesoreria"
      ],
      "summary": "Configuración de saldo bancario de partida y cálculo de balance y patrimonio neto personal.",
      "content": "### El Saldo Inicial en AUTOGEST:\nAl crear un espacio doméstico o de jubilado en AUTOGEST, puedes indicar tu **Saldo Inicial Disponible**.\n\n### ¿Para qué sirve?\n*   **Cuadre Bancario Real**: Permite que el panel financiero de AUTOGEST refleje desde el primer día el dinero real que tienes en tu cuenta corriente o libreta de ahorros.\n*   **Cálculo Dinámico de Liquidez**: Conforme registras ingresos (pensiones, nóminas, cobros) y gastos (recibos, compras, suministros), AUTOGEST recalcula en tiempo real tu liquidez disponible disponible sin descuadres.\n*   **Integración con el Balance Patrimonial**: Tu liquidez se suma a tus activos fijos (inmuebles, vehículos, fondos) restando las deudas para ofrecerte tu **Patrimonio Neto Total**.",
      "action": {
        "text": "Ver Patrimonio y Balance",
        "view": "patrimonio"
      }
    },
    {
      "id": "libros-registro-oficiales-aeat",
      "title": "Libros Registro Oficiales AEAT (Orden HAC/773/2019)",
      "category": "fiscal",
      "tags": [
        "AEAT",
        "Libros Registro",
        "HAC/773/2019",
        "Excel",
        "Inspección"
      ],
      "summary": "Formato normalizado obligatorio de los libros registro de IRPF e IVA según la Orden HAC/773/2019 de la Agencia Tributaria.",
      "content": "### ¿Qué son los Libros Registro Oficiales de la AEAT?\nLa **Orden HAC/773/2019** del Ministerio de Hacienda regula el formato normalizado en hoja de cálculo (Excel XLSX) que deben llevar y conservar todos los contribuyentes obligados a la llevanza de libros en el IRPF y en el IVA (autónomos, arrendadores de inmuebles y profesionales).\n\n### Hojas Normalizadas Obligatorias:\n*   **Hoja 1: Libro de Ingresos y Facturas Expedidas**: Recoge todas las facturas emitidas, ingresos por ventas, rendimientos profesionales o arrendamientos, con NIF del pagador, base imponible, tipo y cuota de IVA, y retenciones de IRPF soportadas.\n*   **Hoja 2: Libro de Gastos y Facturas Recibidas**: Detalla todas las facturas y compras recibidas, con desglose de gastos deducibles por actividad, suministros, cuotas a la Seguridad Social, seguros, comunidad de propietarios e IBI, separando el IVA soportado deducible del gasto computable en IRPF.\n*   **Hoja 3: Libro de Bienes de Inversión y Amortizaciones**: Registra todos los activos afectos (inmuebles arrendados, reformas, maquinaria, vehículos e informática), indicando valor de adquisición, fecha de inicio, amortización anual del ejercicio y amortización acumulada.\n\n### Validez Jurídica ante Requerimientos:\nEl archivo Excel generado por AUTOGEST cumple al 100% las especificaciones de diseño, codificación de tipos de factura y columnas normalizadas de la AEAT. El archivo Excel generado por AUTOGEST se ajusta estrictamente a la estructura de campos, codificación y columnas normalizadas de la Orden HAC/773/2019, facilitando su exportación y presentación directa en formato electrónico ante cualquier requerimiento de información contable de la Agencia Tributaria.",
      "action": {
        "text": "Descargar Libros Registro Oficiales",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "rendimientos-capital-inmobiliario",
      "title": "Rendimientos del Capital Inmobiliario (Alquileres)",
      "category": "fiscal",
      "tags": [
        "Alquiler",
        "Inmuebles",
        "IRPF",
        "Gastos Deducibles",
        "Amortización 3%"
      ],
      "summary": "Tributación de los ingresos por arrendamiento en el IRPF, gastos deducibles y cálculo de la amortización legal del 3%.",
      "content": "### ¿Qué son los Rendimientos del Capital Inmobiliario?\nSon los ingresos íntegros procedentes del alquiler o cesión de bienes inmuebles urbanos o rústicos (viviendas, locales comerciales, plazas de garaje o trasteros), siempre que el arrendamiento no se realice como actividad económica empresarial (sin empleado con contrato laboral a jornada completa).\n\n### Gastos Fiscalmente Deducibles (Art. 23 LIRPF):\nPara calcular el rendimiento neto, Hacienda permite restar de los ingresos brutos cobrados todos los gastos necesarios para su obtención:\n*   **Intereses y Gastos de Financiación**: Intereses de hipotecas o préstamos destinados a la compra o mejora del inmueble.\n*   **Tributos y Tasas Locales**: IBI (Impuesto sobre Bienes Inmuebles), tasa de basuras, vados y alcantarillado.\n*   **Gastos de Comunidad**: Cuotas ordinarias y derramas de la comunidad de propietarios asumidas por el arrendador.\n*   **Seguros**: Pólizas de hogar, multirriesgo, responsabilidad civil y seguros de cobertura de impago de alquiler.\n*   **Reparaciones y Conservación**: Pintura, arreglo de instalaciones o sustitución de elementos deteriorados (hasta el límite de los ingresos íntegros del año).\n*   **Suministros**: Luz, agua, gas e internet abonados directamente por el arrendador.\n*   **Amortización del Inmueble (3% anual)**: Deducción por el deterioro del edificio, equivalente al **3% sobre el mayor valor** entre el coste de adquisición satisfecho (descontando el valor del suelo) o el valor catastral de la construcción.\n\n### Reducción por Arrendamiento de Vivienda Habitual:\nSi el inmueble se destina a vivienda permanente del inquilino, el rendimiento neto positivo se beneficia de una reducción general del 50% (o de hasta el 60%-90% en zonas de mercado tensionado o con bajadas de renta según la Ley de Vivienda).",
      "action": {
        "text": "Ver Simulador y Modelos",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "paquete-gestoria-zip",
      "title": "Paquete Integral para la Gestoría (.ZIP)",
      "category": "fiscal",
      "tags": [
        "Gestoría",
        "Asesoría",
        "ZIP",
        "Exportación",
        "Auditoría"
      ],
      "summary": "Archivo comprimido integral con Libros Oficiales AEAT, facturas en PDF, comprobantes escaneados y resumen ejecutivo.",
      "content": "### ¿Qué incluye el Paquete para la Gestoría de AUTOGEST?\nEl exportador genera con un solo clic un archivo `.zip` exhaustivo y ordenado por carpetas para que tu gestor o asesor fiscal liquide tus impuestos sin llamadas ni pérdidas de tiempo:\n\n*   **Libro Oficial AEAT (XLSX)**: Hoja de cálculo normalizada en la raíz con las tres hojas oficiales de la Orden HAC/773/2019.\n*   **Carpeta `/Facturas_e_Ingresos_PDF/`**: Todos los PDFs de las facturas emitidas e ingresos del trimestre o año, correlativos y con numeración oficial.\n*   **Carpeta `/Gastos_y_Recibos/`**: Todas las imágenes, PDFs y comprobantes de compras, tickets de gastos, pólizas de seguros, IBI y recibos comunitarios, acompañados de una **ficha de auditoría contable (.txt)** de cada gasto.\n*   **Resumen de Liquidación (.txt)**: Informe ejecutivo con los cálculos previos de las autoliquidaciones aplicables (Modelos 303, 130, 111, 115 o Modelo 100 de la Renta).\n\n### Ventajas:\nEvita descuidos, garantiza que ningún gasto deducible se quede sin contabilizar y proporciona una trazabilidad total entre cada factura y su soporte documental ante una auditoría.",
      "action": {
        "text": "Exportar Paquete para Gestoría",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "albaranes-entrega-firma",
      "title": "Albaranes de Entrega y Firma Táctil",
      "category": "facturacion",
      "tags": [
        "Albarán",
        "Firma",
        "Facturación",
        "Mercantil",
        "Legal"
      ],
      "summary": "Naturaleza del albarán, valor probatorio de la entrega y facturación agrupada sin devengo fiscal prematuro.",
      "content": "### ¿Qué es un Albarán o Nota de Entrega?\nEl **albarán** (o nota de trabajo) es un documento mercantil que acredita la entrega física de mercancías o la ejecución efectiva de un servicio.\n\n### Diferencias Clave con la Factura:\n*   **Sin devengo tributario**: El albarán **NO genera IVA ni retención de IRPF**. No se declara en el Modelo 303 ni se anota en los Libros Registro Oficiales de IVA.\n*   **Serie independiente**: En AUTOGEST cuenta con la serie `ALB-YYYY-XXX` para garantizar que la correlatividad de las facturas ordinarias quede intacta.\n\n### Valor Jurídico de la Firma Táctil en Pantalla:\nEn caso de controversia o impago, la factura por sí sola no demuestra que el trabajo fue entregado a satisfacción. Un albarán **firmado digitalmente en pantalla** por el cliente constituye un valioso principio de prueba por escrito conforme al artículo 812.1.2ª de la Ley de Enjuiciamiento Civil para acreditar la recepción efectiva de los trabajos en reclamaciones de deuda o procedimientos monitorios, reforzando sustancialmente la posición del acreedor frente a facturas emitidas de forma unilateral.\n\n### Facturación Agrupada en 1 Clic:\nPuedes emitir albaranes diarios o semanales a un mismo cliente y a fin de mes agruparlos desde el Historial para generar **una única Factura legal consolidada**, marcando los albaranes como facturados para evitar duplicidades.",
      "action": {
        "text": "Crear Nuevo Albarán",
        "view": "albaran"
      }
    },
    {
      "id": "modelo-347",
      "title": "Modelo 347 (Operaciones con Terceros > 3.005,06 €)",
      "category": "fiscal",
      "tags": [
        "347",
        "AEAT",
        "Anual",
        "Informativo",
        "Clientes",
        "Proveedores"
      ],
      "summary": "Declaración anual informativa obligatoria de clientes y proveedores que superen 3.005,06 € en el año.",
      "content": "### ¿Qué es el Modelo 347?\nEl **Modelo 347** es una declaración anual informativa donde se comunican a Hacienda todas las operaciones comerciales realizadas con un cliente o proveedor cuyo importe acumulado en el año natural supere los **3.005,06 € (IVA incluido)**.\n\n### Reglas Esenciales:\n1.  **Cruce de Datos Masivo**: No exige pago de impuestos. Su propósito es permitir a la AEAT cruzar lo que tú declaras haber vendido con lo que tu cliente declara haberte comprado.\n2.  **Desglose Trimestral de Devengo**: La información debe computarse desglosada por el trimestre en que se devengó la operación.\n3.  **Plazo Oficial**: Se presenta anualmente durante todo el mes de **febrero**.\n\n### Operaciones Excluidas del Modelo 347:\n*   Facturas con **retención de IRPF** practicada (ya declaradas en los Modelos 111 y 190).\n*   Arrendamientos sujetos a retención (ya declarados en los Modelos 115 y 180).\n*   Operaciones intracomunitarias declaradas en el Modelo 349 o exportaciones fuera de la UE.\n\n### El Cuadre 347 en el CRM de AUTOGEST:\nAUTOGEST monitoriza automáticamente tu facturación. Si superas los 3.005,06 € con un tercero, activa la pastilla `Mod. 347` en su ficha comercial y te ofrece el **desglose trimestral en 1 clic** para cotejar cifras con tu cliente o proveedor antes de enviar el modelo a Hacienda.",
      "action": {
        "text": "Ver Directorio CRM (Clientes y Proveedores)",
        "view": "crm"
      }
    },
    {
      "id": "facturas-rectificativas",
      "title": "Facturas Rectificativas y Anulaciones (Series R)",
      "category": "facturacion",
      "tags": [
        "Rectificativa",
        "Anulación",
        "Abono",
        "Series",
        "Ley Antifraude"
      ],
      "summary": "Cómo rectificar o anular legalmente una factura emitida sin infringir la Ley Antifraude.",
      "content": "### ¿Está permitido borrar una Factura Emitida?\n**ROTUNDAMENTE NO.** La Ley 11/2021 de Prevención del Fraude Fiscal y el RD 1007/2023 (VeriFactu) prohíben expresamente eliminar o alterar facturas ya generadas. Dejar huecos o saltos correlativos puede acarrear sanciones de hasta 50.000 €.\n\n### Cómo se anula o corrige: La Factura Rectificativa:\nCualquier modificación de base imponible, error en datos o anulación por devolución debe documentarse formalmente:\n1.  **Serie Específica e Independiente**: Debe emitirse bajo una serie separada (en AUTOGEST, la serie `R-YYYY-XXX`).\n2.  **Referencia a la Factura de Origen**: Es preceptivo indicar el número y fecha del documento original rectificado.\n3.  **Causa de Rectificación**: Detallar el motivo concreto (anulación total, corrección de tipo impositivo, abono por devolución o concurso de acreedores).\n\n### Modalidades de Rectificación:\n*   **Por Diferencias (Factura de Abono)**: Modifica la base imponible por el importe diferencial (con signo negativo si se trata de una minoración o anulación total).\n*   **Por Sustitución**: Reemplaza íntegramente el contenido de la factura precedente fijando los datos correctos definitivos.",
      "action": {
        "text": "Ver Historial de Facturas",
        "view": "historial"
      }
    },
    {
      "id": "cnae-vs-iae",
      "title": "Código CNAE vs Epígrafe IAE: Diferencias Clave",
      "category": "fiscal",
      "tags": [
        "CNAE",
        "IAE",
        "Censo",
        "Kit Digital",
        "Seguridad Social",
        "Hacienda"
      ],
      "summary": "Diferencia entre tu clasificación tributaria (IAE) y laboral/estadística (CNAE), fundamental para el Kit Digital.",
      "content": "### La Confusión entre CNAE e IAE\nAmbos códigos clasifican tu actividad económica, pero pertenecen a administraciones distintas con implicaciones legales diferentes:\n\n### 1. Epígrafe IAE (Hacienda · AEAT):\n*   **Organismo**: Agencia Estatal de Administración Tributaria (Modelos 036 / 037).\n*   **Ámbito**: Fiscal y tributario.\n*   **Efectos**: Dicta si eres profesional independiente (con retención de IRPF en facturas a empresas) o actividad empresarial, y si estás obligado a presentar el Modelo 130 trimestral.\n\n### 2. Código CNAE (Seguridad Social · TGSS e INE):\n*   **Organismo**: Tesorería General de la Seguridad Social e Instituto Nacional de Estadística.\n*   **Ámbito**: Laboral, estadístico y de prevención de riesgos laborales.\n*   **Efectos**: Determina la tarifa de cotización por contingencias de Accidentes de Trabajo y Enfermedades Profesionales (AT/EP).\n\n### ¿Por qué te piden el CNAE en ayudas como el Kit Digital?\nLas convocatorias públicas de subvenciones estatales y europeas (fondos Next Generation EU, Kit Digital, ENISA, CDTI) utilizan la clasificación oficial **CNAE-2009** a 4 dígitos para delimitar los sectores de actividad subvencionables.\n*   En tu perfil de AUTOGEST puedes consignar ambos códigos para que el Buzón de Oportunidades filtre convocatorias que encajen exactamente con tu actividad.",
      "action": {
        "text": "Ver Perfil y Ficha Censal",
        "view": "configuracion"
      }
    },
    {
      "id": "bizum-cobro-facturas",
      "title": "Cobros Rápidos con Bizum QR en Facturación",
      "category": "facturacion",
      "tags": [
        "Bizum",
        "QR",
        "Cobros",
        "Facturas",
        "Tesorería"
      ],
      "summary": "Cómo integrar cobros instantáneos por Bizum en tus facturas y su tributación frente a Hacienda.",
      "content": "### Cobro Inmediato en Facturas y Presupuestos:\nAcortar el plazo de cobro es esencial para tu tesorería. En AUTOGEST puedes vincular tu teléfono comercial para ofrecer pagos directos con **Bizum**:\n*   **Código QR Dinámico en PDF**: Al emitir o previsualizar el documento, se renderiza un QR con el teléfono, importe exacto y el número de factura como concepto de pago.\n*   **Botonera de Copia Rápida**: Puedes copiar los datos estructurados en un solo clic para pegarlos en WhatsApp o en un correo electrónico con tu cliente.\n\n### Tratamiento Fiscal de los Ingresos por Bizum:\nExiste la falsa creencia de que las transferencias inmediatas por Bizum no dejan rastro fiscal:\n1.  **Misma consideración que una transferencia**: Cualquier cobro percibido por Bizum profesional debe facturarse y computar en los rendimientos del trimestre.\n2.  **Obligación de Notificación Bancaria**: Las entidades bancarias tienen la obligación legal de reportar a la AEAT movimientos periódicos o reiterados en cuentas asociadas a personas con actividad económica.",
      "action": {
        "text": "Configurar Bizum en Ajustes",
        "view": "configuracion"
      }
    },
    {
      "id": "test-deducibilidad-aeat",
      "title": "Test de Deducibilidad del Gasto AEAT (LIVA y LIRPF)",
      "category": "gastos",
      "tags": [
        "Deducibilidad",
        "TEAC",
        "Gastos",
        "Inspección",
        "IRPF",
        "IVA"
      ],
      "summary": "Criterios jurisprudenciales de los tribunales tributarios para blindar la desgravación de compras y suministros.",
      "content": "### ¿Por qué Hacienda rechaza gastos en una comprobación?\nPara que un gasto sea admitido como deducible en IRPF o IVA, debe superar los filtros regulados por la **Ley del IRPF (Art. 30)**, la **Ley del IVA (Art. 95)** y la doctrina consolidada del **TEAC**.\n\n### El Semáforo de Deducibilidad de AUTOGEST:\nAl registrar un gasto, puedes pulsar el botón *«¿Este gasto desgrava? (Test AEAT)»* para evaluar su viabilidad legal:\n\n1.  **Verde (100% Deducible)**: \n    *   Gastos respaldados por factura completa a tu nombre, abonados con tarjeta o transferencia y necesarios de forma directa para el negocio (materiales, software, cuota de autónomo, seguros profesionales).\n2.  **Ámbar (Deducción Parcial Tasada por Ley)**:\n    *   **Vehículos turismo**: Presunción legal del 50% en IVA y 0% en IRPF (salvo vehículos de transporte, comerciales o de autoescuela con afectación 100%).\n    *   **Suministros en teletrabajo (vivienda habitual)**: 30% aplicado sobre la proporción de m² afectos previamente declarados en el Modelo 036.\n3.  **Rojo (Alto Riesgo de Sanción en Inspección)**:\n    *   Gastos personales, vestimenta no profesional, comidas en fines de semana sin justificación comercial fehaciente o tickets simples sin NIF.",
      "action": {
        "text": "Probar Test en Formulario de Gastos",
        "view": "gastos"
      }
    },
    {
      "id": "modelos-111-115",
      "title": "Modelos 111 y 115 (Retenciones Trimestrales)",
      "category": "fiscal",
      "tags": [
        "111",
        "115",
        "Retenciones",
        "Alquiler",
        "Nóminas",
        "AEAT"
      ],
      "summary": "Modelos trimestrales obligatorios si tienes empleados, contratas a profesionales o alquilas oficina o local.",
      "content": "### El Autónomo como Recaudador Delegado de Hacienda:\nCuando pagas nóminas a empleados, contratas a profesionales independientes o abonas el alquiler de tu centro de trabajo, la ley te obliga a retener un porcentaje de su retribución e ingresarlo en la Agencia Tributaria:\n\n### 1. Modelo 111 (Nóminas y Facturas de Profesionales):\n*   **¿Quién debe presentarlo?**: Cualquier autónomo o sociedad que pague nóminas a trabajadores o que reciba facturas de profesionales con retención de IRPF (15% o 7%).\n*   **¿Qué se declara?**: La suma de todas las retenciones practicadas durante el trimestre.\n*   **Resumen Anual**: Modelo 190 (se presenta en enero).\n\n### 2. Modelo 115 (Alquiler de Inmuebles Urbanos):\n*   **¿Quién debe presentarlo?**: Quien tenga alquilado un local comercial, oficina, nave o despacho para su actividad.\n*   **¿Qué se declara?**: La retención del **19%** que debes retener del precio del alquiler mensual a tu arrendador.\n*   **Excepciones**: Si el alquiler no supera los 900 € anuales o si el arrendador aporta certificado de exención del IAE.\n*   **Resumen Anual**: Modelo 180 (se presenta en enero).\n\n### Plazos de Presentación:\nPrimeros 20 días naturales de abril (Q1), julio (Q2), octubre (Q3) y enero (Q4). *Plazo con domiciliación bancaria: hasta el día 15.*",
      "action": {
        "text": "Ver Borradores de Impuestos",
        "view": "contabilidad"
      }
    },
    {
      "id": "tarifa-hora-minima-viable",
      "title": "Calculadora de Tarifa Hora Mínima Viable y Guardarraíl de Margen",
      "category": "fiscal",
      "tags": [
        "Tarifa Hora",
        "Pricing",
        "Costes Fijos",
        "RETA",
        "Margen",
        "Unit Economics"
      ],
      "summary": "Cómo calcular tu precio hora mínimo real absorbiendo costes fijos, IRPF y Seguridad Social, y cómo funciona el guardarraíl de margen en presupuestos.",
      "content": "### ¿Por qué la mayoría de autónomos presupuesta a pérdidas?\nEl error más común al presupuestar servicios por horas es fijar el precio dividiendo el sueldo deseado entre 160 horas mensuales (40 h/semana). Este cálculo ignora tres realidades críticas del negocio:\n1.  **Horas no facturables (35-40%)**: En una semana laboral de 40 horas, solo se facturan realmente entre 22 y 26 horas. El resto se consume en gestión comercial, administración, contabilidad y formación.\n2.  **Semanas laborables reales (46 semanas)**: El año tiene 52 semanas, pero descontando 4 semanas de vacaciones, 2 semanas de festivos y contingencias, solo quedan 46 semanas productivas.\n3.  **Costes fijos e impuestos invisibles**: La cuota de autónomos (RETA), suscripciones, suministros y la reserva para el IRPF (Modelo 130 / Renta) deben ser absorbidos íntegramente por las horas facturables.\n\n### Los Dos Umbrales Financieros Clave:\n*   **Tarifa de Supervivencia (Break-Even)**: `(Costes Fijos Anuales + Cuota RETA Anual) / Horas Facturables Anuales`. Es lo mínimo que debes cobrar solo para que tu negocio no genere pérdidas, **sin incluir sueldo para ti**. Trabajar por debajo de este importe destruye tu patrimonio.\n*   **Tarifa Hora Mínima Viable Recomendada**: Incorpora tu **sueldo neto mensual deseado** y la **reserva efectiva de IRPF**. Garantiza que tras pagar estructura e impuestos te quede exactamente tu sueldo limpio en el bolsillo.\n\n### El Guardarraíl de Margen en AUTOGEST:\nAl redactar presupuestos o facturas:\n*   **Botón [ ⏱️ + Mano de Obra ]**: Inserta en 1 clic una partida de servicio vinculada a tu tarifa hora base fijada.\n*   **Banner de Guardarraíl en Vivo**: Si el precio unitario de alguna partida cae por debajo de tu tarifa viable o de supervivencia, el sistema despliega una alerta visual instantánea indicando el porcentaje de destrucción de margen y ofrece un botón de **corrección automática en 1 clic** para blindar tu rentabilidad.",
      "action": {
        "text": "Abrir Calculadora de Tarifa Hora",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "autonomo-vs-sociedad-sl",
      "title": "Diagnóstico Autónomo vs. Sociedad Limitada (SL / SLP)",
      "category": "fiscal",
      "tags": [
        "Autónomo",
        "SL",
        "Sociedad Limitada",
        "Transición",
        "Impuesto Sociedades",
        "IRPF",
        "Operaciones Vinculadas"
      ],
      "summary": "Criterios económicos, fiscales y mercantiles para saber cuándo dar el salto de autónomo a sociedad sin riesgos.",
      "content": "### ¿Cuándo conviene pasar de Autónomo a Sociedad Limitada (SL)?\nLa conveniencia del salto depende de la rentabilidad neta, la reinversión y la responsabilidad legal:\n\n### 1. El Umbral de Rentabilidad Fiscal (40.000 € - 60.000 € de Beneficio Neto):\n*   **IRPF del Autónomo**: Tipo progresivo que supera el 37%, 45% y hasta 47% en tramos altos.\n*   **Impuesto sobre Sociedades (IS · Ley 7/2024)**: En 2026, las microempresas (<1M € INCN) tributan al **19%** hasta 50.000 € y al **21%** el exceso; PYMEs/ERD al **24%**; régimen general al **25%**; y nuevas entidades al **15%**.\n*   **La Regla de Oro**: Una SL ahorra impuestos **solo si reinviertes parte de los beneficios en la empresa**. Si retiras el 100% para consumo personal vía nómina o dividendos, tributarás igualmente en IRPF más los costes de gestión mercantil.\n\n### 2. Responsabilidad Patrimonial:\nComo autónomo respondes con **todos tus bienes presentes y futuros**. En una SL, la responsabilidad queda limitada al capital social aportado (mínimo 1 € bajo la Ley Crea y Crece).\n\n### 3. Sociedades Profesionales (Ley 2/2007) y Operaciones Vinculadas (Art. 18.6 LIS):\nHacienda audita con rigor a profesionales (consultores, programadores, médicos, abogados):\n*   **Regla del 75%**: Si la sociedad no dispone de medios materiales ni plantilla ajena al socio, la nómina del socio debe alcanzar al menos el 75% del beneficio previo a valor de mercado.\n*   **Riesgo de Sociedad Pantalla**: Si el 80% o más de ingresos procede de un solo cliente sin estructura real, la AEAT puede imputar todo directamente en tu IRPF personal.\n\n### Asistente Seguro de Evolución de AUTOGEST:\nEl botón `🔄 Cambiar / Evolucionar Perfil` en Ajustes te guía para crear una nueva SL **clonando clientes, proveedores y catálogo**, preservando intacto el histórico del autónomo.",
      "action": {
        "text": "Ver Diagnóstico en Simulador",
        "view": "fiscal-planificador"
      }
    },
    {
      "id": "deduccion-maternidad-familias",
      "title": "Deducción por Maternidad y Familias con Hijos (Art. 81 LIRPF)",
      "category": "fiscal",
      "tags": [
        "Maternidad",
        "Familia",
        "IRPF",
        "Deducción",
        "RETA",
        "Guardería",
        "Madres Trabajadoras"
      ],
      "summary": "Deducción de hasta 1.200 € anuales por hijo menor de 3 años, gastos de custodia y bonificaciones de cuota para autónomas.",
      "content": "### ¿En qué consiste la Deducción por Maternidad?\nRegulada en el **Artículo 81 de la Ley del IRPF**, es un beneficio fiscal directo de hasta **1.200 € anuales (100 € al mes)** por cada hijo menor de 3 años nacido o adoptado:\n\n### Requisitos y Cobro Anticipado:\n1.  **Madres trabajadoras por cuenta propia o ajena**: Aplica a autónomas dadas de alta en el RETA o mutualistas que realicen una actividad económica.\n2.  **Cobro anticipado (Modelo 140)**: Puedes solicitar el abono mensual de 100 € directamente en tu cuenta bancaria o aplicarlo en un único pago al presentar la Renta (Modelo 100).\n3.  **Límite de Cotizaciones**: El importe de la deducción tiene como límite el total de las cotizaciones y cuotas devengadas a la Seguridad Social en el año.\n\n### Gastos de Guardería o Custodia (Hasta 1.000 € Adicionales):\nSi satisfaces pagos a escuelas infantiles autorizadas para niños menores de 3 años, se añade una deducción extraordinaria de hasta **1.000 € anuales** en la cuota diferencial del IRPF.\n\n### Bonificación de la Cuota RETA por Reincorporación:\nLas autónomas que cesaron su actividad por maternidad o adopción y se reincorporan en los dos años siguientes tienen derecho a una **cuota fija reducida de 80 € mensuales** durante 24 meses.",
      "action": {
        "text": "Ver Datos Familiares en Ajustes",
        "view": "configuracion"
      }
    },
    {
      "id": "minimo-ascendientes-dependientes",
      "title": "Mínimo por Ascendientes a Cargo en el IRPF (Art. 59 LIRPF)",
      "category": "fiscal",
      "tags": [
        "Ascendientes",
        "Mayores",
        "Dependencia",
        "IRPF",
        "Mínimo Familiar",
        "Padres"
      ],
      "summary": "Requisitos de Hacienda para aplicar reducciones de 1.150 € a 2.550 € en la Renta por padres o abuelos mayores de 65 años o con discapacidad.",
      "content": "### ¿Qué es el Mínimo por Ascendientes?\nEl **Artículo 59 de la Ley del IRPF** establece una cuantía exenta de tributación para contribuyentes que conviven con padres o abuelos mayores o con discapacidad, reduciendo la base imponible:\n\n### Importes de Reducción en la Renta:\n*   **Mayor de 65 años (o con discapacidad ≥33%)**: **1.150 € anuales**.\n*   **Mayor de 75 años**: Se suman **1.400 € adicionales**, alcanzando **2.550 € anuales** por ascendiente.\n*   **Discapacidad ≥65% o asistencia de terceros**: Se incrementa con el mínimo por discapacidad (de 3.000 € a 9.000 € según grado).\n\n### Requisitos de la Agencia Tributaria:\n1.  **Convivencia**: Convivir al menos **la mitad del año natural (6 meses)** con el contribuyente.\n2.  **Límite de Rentas (8.000 €/año)**: El ascendiente no puede percibir rentas anuales superiores a **8.000 €** (excluidas rentas exentas como incapacidad absoluta).\n3.  **Declaración individual**: El ascendiente no puede presentar declaración del IRPF con rentas superiores a 1.800 €.",
      "action": {
        "text": "Ver Perfil y Familia",
        "view": "configuracion"
      }
    },
    {
      "id": "modelo-309",
      "title": "Modelo 309 (IVA No Periódico)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "RE",
        "REAGP",
        "Exentos UE"
      ],
      "summary": "Autoliquidación no periódica para operaciones UE/ISP de sujetos exentos de M303.",
      "content": "### ¿Cuándo se presenta el Modelo 309?\nSi estás en **Recargo de Equivalencia**, **REAGP Agrario** o actividad **exenta de IVA (Art. 20 LIVA)** no presentas Modelo 303, pero sí debes ingresar el IVA mediante el **Modelo 309** cuando recibas servicios de Google/Meta/SaaS de la UE o compres bienes con **Inversión del Sujeto Pasivo**.\n\n*   En Recargo de Equivalencia también se ingresa el recargo correspondiente junto al IVA.\n*   **Plazo**: Del 1 al 20 de abril, julio, octubre y del 1 al 30 de enero.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-200",
      "title": "Modelo 200 (Impuesto sobre Sociedades)",
      "category": "fiscal",
      "tags": [
        "Sociedades",
        "IS",
        "Ley 7/2024",
        "BINs"
      ],
      "summary": "Declaración anual del Impuesto sobre Sociedades con tipos progresivos 2026.",
      "content": "### ¿Qué es el Modelo 200?\nEs la autoliquidación anual del **Impuesto sobre Sociedades (IS)** que presentan las SL/SA entre el **1 y el 25 de julio** del año siguiente.\n\n### Escalas de Gravamen 2026 (Ley 7/2024):\n*   **Microempresas (INCN < 1M €)**: **19%** primeros 50.000 € de base imponible y **21%** resto.\n*   **PYMEs / ERD (< 10M €)**: **24%** en 2026.\n*   **Nueva Creación**: **15%** en los 2 primeros ejercicios con base positiva.\n*   **General**: **25%**.\n\nDel resultado íntegro se restan las **BINs compensables**, retenciones soportadas y pagos fraccionados del **Modelo 202**.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-202",
      "title": "Modelo 202 (Pagos Fraccionados IS)",
      "category": "fiscal",
      "tags": [
        "IS",
        "Sociedades",
        "202"
      ],
      "summary": "Pagos a cuenta del Impuesto sobre Sociedades en octubre, diciembre y abril.",
      "content": "### ¿Cuándo se presenta el Modelo 202?\nLas sociedades que tuvieron cuota positiva en su último Modelo 200 realizan tres pagos a cuenta:\n*   **1P (Abril)**: 1 al 20 de abril.\n*   **2P (Octubre)**: 1 al 20 de octubre.\n*   **3P (Diciembre)**: 1 al 20 de diciembre.\n\n**Modalidades:**\n1.  **Art. 40.2 LIS (General)**: **18%** de la casilla `[599]` del último Modelo 200.\n2.  **Art. 40.3 LIS (Opcional Base Corrida)**: Sobre el resultado real acumulado del ejercicio en curso.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-123-193",
      "title": "Modelos 123 y 193 (Capital Mobiliario 19%)",
      "category": "fiscal",
      "tags": [
        "123",
        "193",
        "Dividendos",
        "Préstamo Socio"
      ],
      "summary": "Retenciones del 19% sobre dividendos e intereses socio-sociedad y su resumen anual.",
      "content": "### ¿Cuándo se aplican?\nCuando una SL reparte **dividendos** a sus socios o abona **intereses** por un préstamo socio-sociedad:\n*   **Modelo 123 (Trimestral)**: Ingreso del **19%** retenido (abril, julio, octubre, enero).\n*   **Modelo 193 (Anual)**: Declaración informativa de enero con el detalle nominativo anual.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-131",
      "title": "Modelo 131 (IRPF Estimación Objetiva / Módulos)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Módulos",
        "131"
      ],
      "summary": "Pago fraccionado trimestral de autónomos en módulos y actividades agrarias.",
      "content": "### ¿Cómo tributa el Modelo 131?\nEn **Estimación Objetiva (Módulos)** no tributas por tu beneficio real, sino aplicando un porcentaje fijo sobre el rendimiento anual de módulos AEAT:\n*   **Sin asalariados**: **2%**.\n*   **1 asalariado**: **3%**.\n*   **2 o más asalariados**: **4%**.\n*   **Actividades agrícolas, ganaderas y pesca**: **2%** sobre el volumen de ingresos del trimestre.\n\n**Plazos**: 1–20 de abril, julio, octubre y 1–30 de enero.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-369",
      "title": "Modelo 369 (Ventanilla Única OSS UE)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "OSS",
        "E-commerce",
        "369"
      ],
      "summary": "Liquidación centralizada en AEAT del IVA de ventas B2C a particulares de otros Estados de la UE.",
      "content": "### Ventanilla Única Europea (OSS · Régimen de la Unión)\nSi vendes bienes o servicios digitales a **particulares (B2C)** de otros países de la UE y superas el umbral comunitario único de **10.000 €/año** (o te acoges voluntariamente), repercutes el **IVA del país de destino**.\n\n*   Con **AUTOGEST**, al marcar una factura como venta OSS UE, su base e IVA por país van directamente al **Modelo 369** sin duplicarse en la cuota nacional del **Modelo 303** (solo se declara informativamente en la Casilla `[123]` del 303).",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-184",
      "title": "Modelo 184 (Comunidades de Bienes y Soc. Civiles)",
      "category": "fiscal",
      "tags": [
        "CB",
        "SC",
        "184",
        "Atribución Rentas"
      ],
      "summary": "Informativa anual de atribución de ingresos, gastos, rendimiento y retenciones a comuneros.",
      "content": "### ¿Cómo tributa una Comunidad de Bienes?\nLas CB y Sociedades Civiles sin objeto mercantil **no pagan IRPF directo ni IS**:\n*   La CB liquida el **IVA (Modelo 303)** y retenciones (M111/M115).\n*   Anualmente (del **1 al 31 de enero**) presenta el **Modelo 184**, imputando el beneficio neto y retenciones a cada comunero según su porcentaje de participación para su declaración de IRPF.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-reagp",
      "title": "REAGP (Agricultura, Ganadería y Pesca)",
      "category": "fiscal",
      "tags": [
        "REAGP",
        "Agrario",
        "IVA",
        "12%"
      ],
      "summary": "Exención de M303 con compensación a tanto alzado del +12% o +10,5%.",
      "content": "### Régimen Especial Agrario (REAGP)\n*   **Exento de Modelo 303**: No presentas liquidaciones periódicas ni deduces IVA soportado en 303 (se computa como mayor gasto en IRPF).\n*   **Compensación REAGP**: Percibes **+12%** (agrícola/forestal) o **+10,5%** (ganadero/pesca) sobre el precio de venta.\n*   **Control UE/ISP**: Si contratas servicios UE o con ISP, presentas **Modelo 309**.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "colectivo-artistas",
      "title": "Colectivo Especial de Artistas (RD-ley 1/2023 y Ley 7/2024)",
      "category": "fiscal",
      "tags": [
        "Artistas",
        "IRPF",
        "Ley 7/2024"
      ],
      "summary": "Exoneración de M130, retención mínima del 2% y reducción del 30% por ingresos irregulares.",
      "content": "### Ventajas Fiscales para Artistas, Músicos y Técnicos Escénicos:\n1.  **Exoneración de Modelo 130**: Quedas exento de presentar pagos fraccionados si en el año anterior más del **70%** de tus ingresos profesionales llevaron retención.\n2.  **Retención reducida del 2%**: Para contratos de duración inferior a 1 año (o **7%** / **15%** general).\n3.  **Reducción del 30% Ley 7/2024**: Reducción extraordinaria en IRPF sobre el exceso del rendimiento neto que supere el **130% de la media de los últimos 3 años**, con límite anual de **150.000 €**.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-marinos-mineria",
      "title": "Marinos (ISM / RETM) y Minería (Coeficientes Reductores)",
      "category": "fiscal",
      "tags": [
        "RETM",
        "Marinos",
        "Minería",
        "SS"
      ],
      "summary": "Cálculo de cotización por grupos ISM al 31,5% (MEI 2026) y jubilación anticipada minera.",
      "content": "### Regímenes Especiales de Seguridad Social:\n*   **Régimen Especial del Mar (RETM / ISM)**: La base de cotización de pescadores y embarcados aplica coeficientes correctores según el grupo (**Grupo 1**: sin reducción; **2ºA**: -1/3; **2ºB**: -50%; **Grupo 3º**: -2/3), cotizando al **31,5%** en 2026 (incluyendo MEI 0,9%).\n*   **Minería (RD 2366/1984)**: Coeficientes reductores sobre la edad ordinaria de jubilación según categoría y años cotizados sin penalización en pensión.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "cripto-fiscalidad-fifo",
      "title": "Criptomonedas en IRPF (FIFO, Permutas y Airdrops)",
      "category": "fiscal",
      "tags": [
        "Cripto",
        "FIFO",
        "Airdrops",
        "Ahorro"
      ],
      "summary": "Valoración FIFO (Art. 37.2 LIRPF), permutas cripto-cripto, regla antilavado y airdrops.",
      "content": "### Tributación Cripto en España:\n*   **Método FIFO Obligatorio (Art. 37.2 LIRPF)**: Las primeras unidades compradas son las primeras que se entienden transmitidas.\n*   **Permutas Cripto-Cripto**: Cambiar BTC por ETH o USDT constituye alteración patrimonial gravable en la **Base del Ahorro** (19% al **30%** >300k € en 2026).\n*   **Regla Antilavado (Art. 33.5.f LIRPF)**: Si vendes con pérdidas y recompras la misma criptomoneda dentro de los **2 meses** anteriores o posteriores, la pérdida queda bloqueada hasta transmitir la recompra.\n*   **Airdrops / Staking**: Tributan en la **Base General** según su valor de mercado al recibirlos.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "juego-poker-irpf",
      "title": "Ganancias de Juego Online y Póker (IRPF)",
      "category": "fiscal",
      "tags": [
        "Póker",
        "Juego",
        "IRPF",
        "Base General"
      ],
      "summary": "Cómputo neto anual positivo en Base General y exclusión de pérdidas netas (Art. 33.5.d LIRPF).",
      "content": "### ¿Cómo tributa el Póker o las Apuestas?\n*   Tributan como **ganancia patrimonial en la Base General** por el **saldo neto anual**: *(Premios/Retiradas + Saldo final − Depósitos − Saldo inicial)*.\n*   **Sin compensación de pérdidas netas (Art. 33.5.d LIRPF)**: Si terminas el año en negativo, declaras **0 €** (no puedes restar pérdidas del juego a tu sueldo ni a tus acciones, ni arrastrarlas a otros años).",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelos-721-720",
      "title": "Modelos 721 y 720 (Bienes y Cripto en el Extranjero)",
      "category": "fiscal",
      "tags": [
        "721",
        "720",
        "Extranjero",
        "Exchanges"
      ],
      "summary": "Obligaciones informativas sobre criptomonedas, cuentas, valores e inmuebles >50.000 € fuera de España.",
      "content": "### Declaraciones Informativas en el Extranjero (1 enero – 31 marzo):\n*   **Modelo 721 (Cripto en exchanges extranjeros)**: Obligatorio si los saldos custodiados fuera de España a **31 de diciembre** superan **50.000 €** *(no se usa saldo medio Q4)*.\n*   **Modelo 720 (3 bloques independientes >50.000 €)**:\n    1.  **Cuentas bancarias**: mayor entre saldo 31/12 y saldo medio Q4.\n    2.  **Valores, fondos, seguros**: valoración a 31/12.\n    3.  **Inmuebles**: valor de adquisición.\n\n*Una vez presentado, solo vuelve a ser obligatorio en años posteriores si algún bloque aumenta o se extingue en más de **20.000 €**.*",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "guia-editor-documentos",
      "title": "Guía Paso a Paso: Crear Presupuestos y Facturas (Partidas, Sub-partidas y Sumatorio)",
      "category": "guia",
      "tags": ["Guía", "Editor", "Presupuestos", "Facturas", "Partidas", "Sumatorio"],
      "summary": "Domina el editor de 4 pasos para añadir partidas, capítulos con sub-partidas a distinto IVA, mano de obra y revisar el sumatorio en vivo.",
      "content": "### Cómo emitir cualquier documento paso a paso\n1. **Elige el tipo en la pestaña Datos**: En la parte superior selecciona **Presupuesto**, **Albarán / Entrega** o **Factura**. La app genera la serie y número correlativo, pero puedes ajustarlos. Al escribir el nombre del cliente, el autocompletado del CRM rellena NIF y dirección en 1 clic.\n2. **Añade partidas, mano de obra o capítulos en Partidas**: Pulsa **Siguiente: Partidas y Precios** o usa la barra inferior. Puedes añadir líneas sueltas, pulsar **⏱️ + Mano de Obra** (usa tu Tarifa Hora Viable para no perder margen) o traer servicios guardados desde **+ Catálogo**.\n3. **Desglosa capítulos con Sub-partidas e IVAs mixtos**: Pulsa **Sub-partida** dentro de una línea para convertirla en capítulo (por ejemplo, Material al 21% y Mano de obra reforma al 10%). Arrastra las líneas desde el icono **≡** para reordenarlas.\n4. **Controla el total sin cambiar de pestaña**: En el recuadro inferior **Sumatorio en vivo** ves Base, IVA, IRPF y Total en directo. Toca **📌 Flotante** para que te siga al hacer scroll o **📄 Al pie** si prefieres dejarlo fijo debajo.\n5. **Configura Pago y guarda en Resumen**: En la pestaña **Pago** define anticipos, cuenta bancaria o QR de Bizum; en **Resumen**, previsualiza el PDF y pulsa **GUARDAR**.\n\n> 💡 Consejo: Cuando emites una factura, queda sellada criptográficamente (SHA-256) bajo normativa SIF/VeriFactu y contabilizada al instante.",
      "action": { "text": "Abrir Editor de Facturas y Presupuestos", "view": "editor" }
    },
    {
      "id": "guia-ciclo-presupuesto-anticipo-factura",
      "title": "Guía Paso a Paso: De Presupuesto a Factura con Anticipos y Entregas a Cuenta",
      "category": "guia",
      "tags": ["Guía", "Presupuesto", "Anticipo", "Entrega a cuenta", "Conversión"],
      "summary": "Aprende a cobrar adelantos antes de empezar una obra o proyecto y generar la factura final descontando automáticamente lo ya pagado.",
      "content": "### Ciclo comercial completo sin descuadres fiscales\n1. **Marca el presupuesto como Aceptado**: Entra en **Ventas → Historial**, localiza el presupuesto aprobado por tu cliente y cambia su estado a **Aceptado**. Al hacerlo aparecerán los botones de **💰 Registrar Adelanto / Anticipo** y **Convertir a Factura**.\n2. **Elige la modalidad de anticipo correcta**:\n* **Emitir Factura de Anticipo oficial (Recomendado fiscalmente)**: Genera al instante una factura oficial con su parte proporcional de IVA e IRPF para el trimestre en curso (Art. 75.Dos LIVA).\n* **Anotación de Tesorería (Sin factura previa)**: Útil solo si el cobro se regulariza dentro del mismo trabajo sin emitir factura independiente del adelanto.\n3. **Emite la Factura Final con deducción automática**: Al terminar el proyecto, pulsa **Convertir a Factura** sobre el presupuesto. AUTOGEST descontará automáticamente en líneas/resumen las facturas de anticipo o entregas a cuenta ya registradas.\n\n> ⚠️ Importante: Si cobraste el anticipo en un trimestre fiscal distinto al de entrega final, Hacienda exige **Emitir Factura de Anticipo oficial** para declarar el IVA en la fecha real del cobro.",
      "action": { "text": "Ir a Historial de Presupuestos", "view": "historial" }
    },
    {
      "id": "guia-albaranes-firma-agrupacion",
      "title": "Guía Paso a Paso: Albaranes con Firma Táctil y Facturación Agrupada Mensual",
      "category": "guia",
      "tags": ["Guía", "Albarán", "Firma táctil", "Agrupar", "Lotes"],
      "summary": "Recoge la firma presencial del cliente en pantalla al entregar pedidos y fusiona varios albaranes de un mismo cliente en una sola factura.",
      "content": "### De la entrega presencial a la factura mensual consolidada\n1. **Crea el Albarán desde el Dashboard o Editor**: Pulsa **+ Albarán**, introduce cliente, fecha y los materiales o servicios entregados (los albaranes no devengan impuestos hasta facturarse).\n2. **Recoge la firma táctil en mano**: En la pestaña **Resumen y Exportar**, aparece el recuadro **✍️ Firma de Conformidad del Cliente**. Pide al receptor que firme con el dedo, introduce su nombre y DNI/NIF y guarda el documento.\n3. **Agrupa varios albaranes en una sola factura**: En **Ventas → Historial**, filtra por **Albaranes**. Verás una casilla de verificación en cada albarán pendiente.\n4. **Genera la factura consolidada**: Marca todos los albaranes del mismo cliente y pulsa **Facturar Albaranes Seleccionados** en la barra superior de lote. Todas sus líneas pasarán a una única factura correlativa y los albaranes quedarán marcados como **Facturados**.\n\n> 💡 Consejo: Si necesitas entregar un albarán sin precios visibles, el albarán deja rastro documental legal de entrega y fecha de devengo.",
      "action": { "text": "Crear Nuevo Albarán", "view": "albaran" }
    },
    {
      "id": "guia-anular-corregir-factura-sif",
      "title": "Guía Paso a Paso: Cómo Anular o Corregir una Factura Emitida (Serie R- y VeriFactu)",
      "category": "guia",
      "tags": ["Guía", "Rectificativa", "Anular", "Serie R", "SIF", "VeriFactu"],
      "summary": "Por qué las facturas emitidas no se pueden borrar tras el sellado antifraude y cómo anularlas o corregirlas en 1 clic con Serie R-.",
      "content": "### Trazabilidad legal sin errores ni sanciones\n1. **Por qué no existe botón Borrar en Facturas**: Conforme al Art. 29.2.j LGT y el RD 1007/2023 (VeriFactu/SIF), toda factura emitida recibe un encadenamiento **SHA-256** inmutable. Borrarla rompería la correlación secuencial y expondría tu contabilidad ante inspección.\n2. **Localiza la factura en Historial**: Entra en **Ventas → Historial**, abre las opciones (**⋮**) de la factura errónea o anulada y pulsa **Anular / Corregir (R)**.\n3. **Elige entre Anulación Total o Corrección Parcial**:\n* **Anulación total en 1 clic**: Genera automáticamente una Factura Rectificativa **Serie R-** por el importe negativo exacto, dejando el saldo neto a **0,00 €** y revirtiendo IVA/IRPF en tus modelos fiscales.\n* **Corregir importe/datos en Editor**: Abre el editor precargado en **Serie R-** por diferencias o sustitución vinculando legalmente el número de factura original.\n\n> 💡 Consejo: Una vez emitida la rectificativa en **Serie R-**, puedes volver a crear la factura correcta ordinaria con la numeración correlativa actual.",
      "action": { "text": "Ir a Historial de Facturas", "view": "historial" }
    },
    {
      "id": "guia-recuperar-iva-impagados",
      "title": "Guía Paso a Paso: Recuperar el IVA de Facturas Impagadas (Art. 80.Cuatro LIVA)",
      "category": "guia",
      "tags": ["Guía", "Impagos", "Morosidad", "Art 80", "IVA", "Rectificativa"],
      "summary": "Cómo usar el asistente automático de AUTOGEST para recuperar en el Modelo 303 el IVA que ya ingresaste a Hacienda de un cliente moroso.",
      "content": "### No pierdas además el IVA de un cliente que no te paga\n1. **Espera el plazo legal mínimo**: Para pymes y autónomos (volumen < 6,01 M€), puedes modificar la base imponible tras **6 meses** desde el devengo de la factura impagada (dispones de 3 meses tras cumplirse los 6 meses, o hasta 1 año en determinados supuestos).\n2. **Deja que AUTOGEST te avise**: Cuando una factura en estado **Pendiente** con IVA supera los 180 días desde su fecha de emisión, muestra automáticamente la insignia roja **Impago +6 meses** y el botón verde **Recuperar IVA (Art. 80 LIVA)** en **Historial**.\n3. **Genera la rectificativa de crédito incobrable**: Pulsa el botón y el asistente creará la factura rectificativa especial que resta ese IVA devengado de tu próximo **Modelo 303**.\n4. **Reclama formalmente y comunica a Hacienda**: Envía burofax/requerimiento fehaciente al deudor y comunica la modificación en la Sede AEAT dentro del plazo de 1 mes desde la fecha de la rectificativa.\n\n> ⚠️ Importante: El cliente sigue debiéndote la Base Imponible; este trámite recupera únicamente la cuota de IVA que adelantaste a Hacienda.",
      "action": { "text": "Revisar Facturas Pendientes", "view": "historial" }
    },
    {
      "id": "guia-gastos-deducibles-mixtos",
      "title": "Guía Paso a Paso: Registrar Gastos de Casa (30%), Vehículo (50%), Dietas y Amortizaciones",
      "category": "guia",
      "tags": ["Guía", "Gastos", "Vivienda 30%", "Vehículo 50%", "Dietas", "Amortización"],
      "summary": "Configura tus activos afectos en Ajustes para que la app aplique automáticamente las reglas legales de Hacienda al registrar tus compras.",
      "content": "### Maximiza tus deducciones sin riesgo de inspección\n1. **Da de alta tu oficina en casa o vehículo una sola vez**: Entra en **Ajustes → Perfil / Activos** (o desde el menú de Gastos) y registra tu **Inmueble** (indicando los m² dedicados al trabajo) o tu **Vehículo** (turismo al 50% o comercial al 100%).\n2. **Registra tus gastos en un toque (o con foto IA)**: Pulsa **💸 + Gasto**. Si seleccionas **Suministros / Vivienda** o **Vehículo / Combustible**, AUTOGEST aplica automáticamente el porcentaje legal (30% de la parte afecta de suministros o 50% IVA vehículo) sobre tus modelos 303 y 130.\n3. **Dietas y Bienes de Inversión (>300 €)**: Marca **Financiación / Amortizable** cuando compres equipos o maquinaria de más de 300 € para calcular su amortización anual según tablas oficiales.\n4. **Separa tu bolsillo personal del negocio**: Indica en cada compra si salió de cuenta profesional o personal para controlar la tesorería real.\n\n> 💡 Consejo: Conserva siempre factura completa con tu NIF (no basta un ticket simplificado de supermercado sin NIF para deducir IVA).",
      "action": { "text": "Ir a Gestión de Gastos", "view": "gastos" }
    },
    {
      "id": "guia-facturar-extranjero-sin-iva",
      "title": "Guía Paso a Paso: Facturar sin IVA al Extranjero (UE VIES, Exportaciones, Canarias e ISP)",
      "category": "guia",
      "tags": ["Guía", "IVA 0%", "VIES", "Intracomunitario", "Exportación", "Canarias", "ISP", "OSS"],
      "summary": "Cómo emitir facturas al 0% de IVA con el texto legal obligatorio correcto o aplicar el IVA de otro país UE vía Ventanilla Única (M369).",
      "content": "### Evita rechazos de facturas internacionales y sanciones\n1. **Comprueba primero si tu cliente está en la UE o fuera**:\n* **Empresa/Autónomo de la UE (B2B)**: Ambos debéis constar en el registro **ROI / VIES**. Pon **IVA 0%** en tus líneas: AUTOGEST detectará el prefijo NIF europeo y sugerirá la cláusula **Art. 25 LIVA / Inversión del Sujeto Pasivo**, computando la venta automáticamente en el **Modelo 349**.\n* **Particular de otro país UE (B2C / E-commerce)**: En **Ajustes Adicionales** del editor, selecciona el **País Destino B2C UE (OSS Modelo 369)** para aplicar su IVA nacional si superas el umbral de 10.000 €.\n* **Fuera de la UE o Canarias/Ceuta/Melilla**: Usa **IVA 0%** y selecciona **Art. 21 Exportación** o **Art. 69/70 Reglas de localización** en el bloque **Motivo Legal de Exención de IVA (0%)** que se despliega automáticamente.\n2. **Verifica el texto legal en la vista previa**: El sistema imprime en el pie del PDF la referencia jurídica exacta exigida por el RD 1619/2012.\n\n> 💡 Consejo: Si recibes facturas de proveedores tecnológicos (Google, Meta, Adobe) con 0% IVA, regístralas indicando operación intracomunitaria (ISP) para que cuadren en tu Modelo 303.",
      "action": { "text": "Abrir Editor con Exenciones IVA", "view": "editor" }
    },
    {
      "id": "guia-configurar-ia-escaner-tickets",
      "title": "Guía Paso a Paso: Activar Gratis el Copiloto IA y Escáner de Tickets en 1 Minuto",
      "category": "guia",
      "tags": ["Guía", "IA", "Gemini", "BYOK", "Escáner OCR", "Tickets"],
      "summary": "Conecta tu propia clave gratuita de Google Gemini (sin tarjeta bancaria) o Ollama 100% offline para digitalizar tickets con una foto.",
      "content": "### IA soberana a coste cero y privacidad cifrada\n1. **Consigue tu clave gratuita en 20 segundos**: Ve a **Ajustes → Copiloto de IA & Privacidad Soberana (BYOK)**, activa la casilla y pulsa **Obtener Clave de API →** (abre Google AI Studio gratis, sin tarjeta de crédito).\n2. **Pega y valida en un solo clic**: Copia tu clave (`AIza...`), vuelve a AUTOGEST y pulsa **📋 Pegar clave y Probar** (también puedes pegarla manualmente y usar **Probar Conexión**).\n3. **Escanea tickets o dicta operaciones**: Con el Copiloto activo, haz una foto a cualquier factura o ticket en **+ Gasto** o usa el botón flotante **✨ Copiloto IA**. AUTOGEST redacta/oculta tus datos privados (DNI, IBAN, clientes) antes de enviar y recalcula la aritmética en local.\n\n> 🔒 Privacidad total: Tu clave API se cifra en tu dispositivo con **AES-GCM 256** y nunca pasa por servidores de AUTOGEST. También puedes conectar **Ollama local** para trabajar 100% sin internet.",
      "action": { "text": "Configurar Copiloto IA", "view": "configuracion" }
    },
    {
      "id": "guia-sincronizacion-pc-movil-backups",
      "title": "Guía Paso a Paso: Usar AUTOGEST en PC y Móvil a la vez (Google Drive Cifrado y Fusión)",
      "category": "guia",
      "tags": ["Guía", "Sincronización", "Google Drive", "Backups", "Multi-dispositivo", "Fusionar"],
      "summary": "Sincroniza de forma cifrada entre móvil y ordenador sin servidor externo y aprende a resolver conflictos combinando datos sin perder nada.",
      "content": "### Tu oficina sincronizada en la carpeta oculta de tu propio Google Drive\n1. **Fija un PIN / contraseña robusta de cifrado**: Antes de subir a la nube, activa tu PIN en **Ajustes → Seguridad**. Ese PIN cifra todos tus datos con **AES-GCM 256 (PBKDF2)** dentro de tu propio navegador antes de salir.\n2. **Conecta tu Google Drive o WebDAV**: En **Ajustes → Copias y Sincronización**, inicia sesión con tu cuenta de Google. Los datos van exclusivamente a la carpeta oculta privada (`appDataFolder`) donde nadie más tiene acceso.\n3. **Usa la Fusión Inteligente si editas en dos dispositivos**: Si añades gastos en el móvil y facturas en el PC y aparece la ventana **Conflicto de Sincronización**, elige siempre **Combinar Datos (Recomendado)**: el motor une ambos historiales conservando todas las facturas selladas sin sobrescribir nada.\n\n> ⚠️ Precaución SIF Multi-dispositivo: Si emites facturas definitivas desde PC y móvil, realiza una sincronización rápida antes de sellar para mantener correlativa la cadena hash SHA-256.",
      "action": { "text": "Ir a Ajustes y Copias en la Nube", "view": "configuracion" }
    },
    {
      "id": "guia-cierre-trimestral-aeat-gestoria",
      "title": "Guía Paso a Paso: Cerrar el Trimestre en 3 Minutos (Guías AEAT y Paquete ZIP Gestoría)",
      "category": "guia",
      "tags": ["Guía", "Cierre Trimestral", "Modelo 303", "Modelo 130", "Gestoría", "ZIP"],
      "summary": "Revisa tus borradores trimestrales con las 12 Guías Casilla a Casilla para presentar tú mismo en Hacienda o envía el ZIP interactivo a tu gestor.",
      "content": "### Presenta tus impuestos sin estrés o envíaselo masticado a tu asesor\n1. **Selecciona el trimestre en el Centro Fiscal**: Entra en **Fiscal → Impuestos y Modelos**, elige el año y el trimestre (`1T`, `2T`, `3T` o `4T`) y revisa la **Hucha Fiscal** para comprobar el neto a pagar o compensar.\n2. **Si presentas tú en la Sede AEAT**: Abre cada modelo activo (303, 130, 111, 115, 349, etc.) y pulsa la pestaña **📘 Guía AEAT Casilla a Casilla**. Verás exactamente qué número copiar en cada casilla del formulario oficial de Hacienda y el enlace directo a la Sede.\n3. **Si trabajas con asesoría / gestoría**: Pulsa **📦 Paquete Gestoría (.ZIP)**. AUTOGEST empaqueta en local todas tus facturas PDF, tickets de gastos, Libros Registro Excel AEAT y un **visor interactivo offline (`visor.html`)** para que tu gestor lo consulte todo sin instalar nada.\n\n> ⏰ Recuerda el plazo de domiciliación: Si quieres domiciliar el pago en tu banco, preséntalo como máximo el día **15** de abril, julio o octubre (o **25** de enero para el 4T).",
      "action": { "text": "Abrir Centro Fiscal y Modelos", "view": "contabilidad" }
    }
  ],
  "en": [
    {
      "id": "modelo-303",
      "title": "Form 303 (Quarterly VAT)",
      "category": "fiscal",
      "tags": [
        "VAT",
        "AEAT",
        "Quarterly"
      ],
      "summary": "Quarterly self-assessment of output VAT vs input VAT.",
      "content": "### What is Form 303?\n**Form 303** is the mandatory quarterly Value Added Tax (VAT) return that must be filed by most freelancers and businesses in Spain. Its purpose is to calculate the difference between the VAT you have charged and the VAT you have paid.\n\n### Key Concepts:\n*   **Output VAT**: The VAT you have charged to your clients on invoices issued for your services or sales.\n*   **Input VAT**: The VAT you have paid to suppliers for purchases directly related to your business.\n\n### Filing Deadlines:\n*   **Q1**: April 1st to 20th.\n*   **Q2**: July 1st to 20th.\n*   **Q3**: October 1st to 20th.\n*   **Q4**: January 1st to 30th of the following year.\n\n### ⏰ The Direct Debit Rule:\nAlthough the standard voluntary deadline ends on the 20th (or January 30th for Q4), if you want the Spanish Tax Agency to **automatically direct-debit the tax payment from your bank account**, the tax return must be filed at least **5 calendar days prior**:\n*   **Q1, Q2, and Q3**: Up to **April 15th, July 15th, and October 15th**.\n*   **Q4**: Up to **January 25th**.\n*   *Past that cutoff date, direct debit is disabled and you must request an NRC reference code from your bank before submitting.*",
      "action": {
        "text": "View Form 303 Draft",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-130",
      "title": "Form 130 (Freelancers Income Tax)",
      "category": "fiscal",
      "tags": [
        "Income Tax",
        "Direct Estimation",
        "Quarterly"
      ],
      "summary": "Fractional quarterly advance payment of personal income tax (20% of profits).",
      "content": "### What is Form 130?\n**Form 130** is the quarterly advance payment of Personal Income Tax (IRPF) for freelancers in Spain under the Direct Estimation regime.\n\nIt functions as a quarterly savings account where you deposit money to the Tax Agency in advance for your annual tax return.\n\n### How is it Calculated?\nYou pay **20% of your net yield** (profits: income minus deductible expenses) accumulated from January 1st until the end of the corresponding quarter.\n*   If you have a cumulative profit, you pay 20%. Any previous payments made in the same year and tax withholdings are deducted.\n*   If you have losses, the form is filed with zero and no payment is made.\n\n### ⏰ The Direct Debit Rule:\nAlthough the standard voluntary deadline ends on the 20th (or January 30th for Q4), if you want the Spanish Tax Agency to **automatically direct-debit the tax payment from your bank account**, the tax return must be filed at least **5 calendar days prior**:\n*   **Q1, Q2, and Q3**: Up to **April 15th, July 15th, and October 15th**.\n*   **Q4**: Up to **January 25th**.\n*   *Past that cutoff date, direct debit is disabled and you must request an NRC reference code from your bank before submitting.*",
      "action": {
        "text": "View Form 130 Draft",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-390",
      "title": "Form 390 (Annual VAT Summary)",
      "category": "fiscal",
      "tags": [
        "VAT",
        "Annual",
        "Informative"
      ],
      "summary": "Informative annual declaration summarizing all quarterly Form 303 returns.",
      "content": "### What is Form 390?\n**Form 390** is an informative annual tax return that compiles all operations carried out throughout the year related to VAT.\n\n### Key Characteristics:\n*   **It is Informative**: It does not require any payment or imply a refund. It just summarizes and matches the data declared in your four quarterly Form 303s.\n*   **Deadline**: It must be filed between January 1st and 30th of the following year.",
      "action": {
        "text": "View Form 390 Draft",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-190",
      "title": "Form 190 (Annual IRPF Withholding Summary)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Withholdings",
        "Form 111",
        "Annual",
        "Informative"
      ],
      "summary": "Annual informative return summarizing all Form 111 IRPF withholdings applied to employees and independent professionals.",
      "content": "### What is Form 190?\n**Form 190** is the annual informative tax return summarizing all IRPF withholdings deducted and paid throughout the calendar year via quarterly **Form 111** filings.\n\n### Who Must File It?\nAny self-employed professional or company that paid employee payrolls or received invoices from freelance professionals with IRPF withholding (15% or 7%) during the tax year.\n\n### Main Income Keys:\n*   **Key A**: Employment income (employees on payroll).\n*   **Key G (Subkey 01)**: Professional business activities (lawyers, architects, consultants, freelance contractors with IRPF withholding on their invoices).\n\n### Golden Rule: Exact Match with All 4 Form 111 Filings:\nThe sum of withholdings declared recipient by recipient in Form 190 **must match to the cent** the total of boxes [30] across all four quarterly Form 111 returns (Q1 + Q2 + Q3 + Q4). Any discrepancy automatically triggers a tax audit request.\n\n### Mandatory Tax ID Verification:\nEvery listed recipient must have a **valid NIF/CIF**. The Spanish Tax Agency (AEAT) rejects electronic filing if any recipient lacks a tax ID or has an invalid format.\n\n### Filing Deadline:\nSubmitted electronically via the AEAT portal between **January 1 and January 31** of the year following the tax period.",
      "action": {
        "text": "View Form 190 Draft",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-349",
      "title": "Form 349 (Intra-EU Transactions)",
      "category": "fiscal",
      "tags": [
        "EU",
        "Intra-EU",
        "Informative"
      ],
      "summary": "Declaration of commercial transactions with EU clients or suppliers.",
      "content": "### What is Form 349?\n**Form 349** is a periodic informative return detailing purchases and sales of goods or services with businesses located in other European Union countries.\n\n### Key Requirements:\n1.  Both operators must be registered in the **ROI** registry and have a valid **VAT Number**.\n2.  You can verify any EU VAT Number via the **VIES** European database.\n3.  If eligible, the invoice is issued **exempt from VAT**.",
      "action": {
        "text": "View Form 349 Draft",
        "view": "contabilidad"
      }
    },
    {
      "id": "ficha-censal",
      "title": "Census Record (Form 036 / 037)",
      "category": "fiscal",
      "tags": [
        "Registration",
        "Tax Agency",
        "Census"
      ],
      "summary": "Your official registration details in the Spanish Tax Agency.",
      "content": "### What is the Census Record?\nThe **Census Record** summarizes your registration details filed with the Spanish Tax Agency. These details are reported when starting a business using Form **036** or **037**.\n\n### When is it Used?\n*   To register or unregister as a freelancer.\n*   To report changes: tax address changes, tax regime modifications, or registering a commercial store.\n*   To check your **IAE** activity codes.",
      "action": {
        "text": "View My Census Record",
        "view": "contabilidad"
      }
    },
    {
      "id": "factura-presupuesto",
      "title": "Difference: Invoice vs Estimate",
      "category": "facturacion",
      "tags": [
        "Concepts",
        "Legal",
        "Documents"
      ],
      "summary": "Comparison of legal and accounting validity between both documents.",
      "content": "### Estimate (Budget)\n*   **Definition**: A non-binding commercial offer detailing the prices and conditions of future work.\n*   **Tax Validity**: None. It does not trigger payment or tax obligations until accepted by the client.\n\n### Invoice\n*   **Definition**: The definitive legal document justifying the sale of goods or services and certifying the transaction.\n*   **Tax Validity**: Full. You must declare the corresponding VAT and Income Tax in the quarter of its emission date, whether paid or not.\n*   **Numbering**: Mandatory, sequential and chronological without gaps.",
      "action": {
        "text": "Create New Invoice or Estimate",
        "view": "editor"
      }
    },
    {
      "id": "numeracion-series",
      "title": "Invoicing Series and Sequentiality",
      "category": "facturacion",
      "tags": [
        "Invoicing",
        "Regulations",
        "Security"
      ],
      "summary": "Obligation to follow sequential numbering and when to use series.",
      "content": "### Mandatory Sequentiality\nBy law, issued invoices must be numbered **sequentially**:\n*   If you issue invoice `F-2026-001` on March 1st, invoice `F-2026-002` cannot have an earlier date.\n*   There cannot be gaps in numbering.\n\n### When to Use Special Series?\nYou can create separate series (e.g. using prefixes like `R-` or `EXP-`):\n1.  **Corrective Invoices**: Mandatory to correct errors in previous invoices.\n2.  **Specific Operations**: Exports, intra-EU sales, or separate business lines.\n3.  **Different Establishments**: If you have multiple commercial venues.",
      "action": {
        "text": "Go to Invoice History",
        "view": "historial"
      }
    },
    {
      "id": "retencion-irpf",
      "title": "Personal Income Tax Withholding (IRPF)",
      "category": "facturacion",
      "tags": [
        "Withholding",
        "Invoices",
        "Taxes"
      ],
      "summary": "When and what percentage to apply on invoices as a freelancer.",
      "content": "### What is Tax Withholding?\nIt is a percentage subtracted from the total of your invoice that your business client pays directly to the Tax Agency on your behalf as an advance payment of your income tax.\n\n### When is it Mandatory?\n*   **Who you bill**: Only apply withholdings when billing **other companies or freelancers** in Spain.\n*   **Individuals/Foreigners**: Never apply withholdings to individuals or foreign clients.\n\n### Common Withholding Rates:\n*   **General (15%)**: Standard rate for most professional freelancers.\n*   **Reduced (7%)**: Optionally applicable by **new freelancers** during the year of registration and the following two years to increase cash flow.",
      "action": {
        "text": "View Billing Settings",
        "view": "configuracion"
      }
    },
    {
      "id": "tipos-iva",
      "title": "VAT Rates in Spain",
      "category": "fiscal",
      "tags": [
        "VAT",
        "Taxes",
        "Rates"
      ],
      "summary": "Classification of applicable Value Added Tax rates.",
      "content": "### Current VAT Rates in Spain\nValue Added Tax (VAT) taxes consumption and commercial transactions:\n\n1.  **Standard Rate (21%)**: Default rate applicable to most goods, professional services, consulting, technology, and utilities.\n2.  **Reduced Rate (10%)**: Hospitality, restaurants, passenger transport, water, and newly built residential housing.\n3.  **Super-Reduced Rate (4%)**: Basic necessities (bread, milk, eggs, books, newspapers, and essential medicines).\n\n### ⚠️ Important: What is a VAT-Exempt Activity?\nPeople often confuse a \"0% rate\" with a statutory **Tax Exemption (Art. 20 Spanish VAT Law 37/1992)**:\n*   **Exempt Operations**: Regulated healthcare (doctors, clinical psychologists, dentists), officially recognized education, financial brokerage, and insurance.\n*   These invoices **DO NOT charge VAT**, and must mandatorily state: *«Operation exempt by virtue of Article 20.One of VAT Law 37/1992»*.\n*   **Accounting Impact**: Anyone carrying out exclusively exempt activities does not file Form 303, but **cannot deduct input VAT** on purchases (input VAT paid becomes a higher deductible expense in Personal Income Tax).",
      "action": {
        "text": "Configure Default VAT Rates",
        "view": "configuracion"
      }
    },
    {
      "id": "gastos-deducibles",
      "title": "Requirements for a Deductible Expense",
      "category": "gastos",
      "tags": [
        "Expenses",
        "Deduction",
        "Savings"
      ],
      "summary": "Conditions required by the Tax Agency to deduct expenses.",
      "content": "### The 3 Pillars of Deductible Expenses\nTo deduct an expense from your taxes (VAT and Income Tax), three conditions must be met:\n\n1.  **Related to Business**: The expense must be strictly necessary for your business activity.\n2.  **Documentary Proof**: You must hold a **complete invoice** in your name. A simplified ticket is generally not valid to deduct VAT.\n3.  **Accounting Record**: The expense must be recorded in your logbooks.",
      "action": {
        "text": "Record a New Expense",
        "view": "gastos"
      }
    },
    {
      "id": "bienes-inversion",
      "title": "Investment Assets and Depreciation",
      "category": "gastos",
      "tags": [
        "Depreciation",
        "Assets",
        "Wealth"
      ],
      "summary": "How to deduct long-term purchases exceeding €300 progressively.",
      "content": "### What is an Investment Asset?\nIt is any durable good that remains in your business for more than a year and whose purchase cost (excluding VAT) exceeds **€300** (e.g. computers, machinery, or office furniture).\n\n### How does Depreciation Work?\nInvestment assets are deducted **proportionally** over the years of their useful life.\n*   **Depreciation Coefficient**: The percentage of cost you deduct each year (e.g., a computer at 25% takes 4 years).\n*   **Daily Calculation**: The first year is calculated proportionally to the days elapsed from purchase until the end of the year.\n\n### Management in Autogest:\nWhen marked as an \"Investment Asset\", Autogest automatically calculates depreciation tables and distributes the deduction in your Form 130 month by month.",
      "action": {
        "text": "View My Wealth Module",
        "view": "patrimonio"
      }
    },
    {
      "id": "factura-simplificada",
      "title": "Full Invoice vs Simplified Invoice (Receipt)",
      "category": "gastos",
      "tags": [
        "Receipt",
        "Invoice",
        "Deduction",
        "VAT",
        "AEAT",
        "PIT"
      ],
      "summary": "Legal differences and Tax Agency requirements to deduct VAT and Personal Income Tax from your purchases.",
      "content": "### What is a Simplified Invoice?\nUnder the Invoicing Regulations (Royal Decree 1619/2012), the **simplified invoice** replaced the old \"ticket/receipt\". It is an abbreviated document issued by retailers and service providers in consumer transactions.\n\n### Legal Amount Limits:\n*   **Up to €400 (VAT included)**: Applicable generally to any minor purchase or expense.\n*   **Up to €3,000 (VAT included)**: Applicable to specific retail sectors: hospitality, restaurants, passenger transport, parking, tolls, hairdressing, and retail sales to consumers.\n\n### Can I deduct VAT with a Simplified Invoice / Receipt?\n**NO, as a general rule.** The Spanish Tax Agency (AEAT) strictly rejects VAT deduction if the document does not include:\n1.  The complete Tax ID (NIF/CIF) of the recipient (you as self-employed or your company).\n2.  Your full legal name or trade name and complete tax address.\n3.  The explicit breakdown of the VAT rate and tax amount (stating just \"VAT included\" is not valid).\n\n> **Golden Rule:** To deduct input VAT, always request a **Full Invoice** or a **Qualified Simplified Invoice** containing your complete identifying details.\n\n### Can I deduct the expense in Personal Income Tax (PIT / Form 130)?\nTo deduct the expense amount in your PIT without possessing a full invoice, Economic-Administrative Courts (TEAC) require:\n*   The expense must be **100% exclusive and linked to business revenue**.\n*   Payment must have been executed via **traceable banking/electronic means** (card or bank transfer in your name).\n\n> ⚠️ **Tax Practice Warning:** Although various economic-administrative rulings (TEAC) accept Personal Income Tax expense deductions via simplified invoices with verified electronic payment, standard Tax Agency audit practice routinely rejects receipts lacking recipient Tax ID and assesses back-taxes with penalties. In professional accounting practice, always request a full nominative invoice to safeguard PIT deductions.",
      "action": {
        "text": "Record New Expense",
        "view": "gastos"
      }
    },
    {
      "id": "buzon-oportunidades",
      "title": "Public Grants & Tax Opportunities Inbox",
      "category": "app",
      "tags": [
        "Grants",
        "Subsidies",
        "Privacy",
        "Zero-Knowledge",
        "Notifications",
        "Alerts",
        "Incentives"
      ],
      "summary": "How AUTOGEST detects official grants and tax deductions for your business with absolute privacy.",
      "content": "###  What is the Opportunities Inbox?\nThe **Opportunities & Grants Inbox** is AUTOGEST's smart alert system that actively monitors official public calls for grants (national, regional and European) matching your business profile (such as Kit Digital, hiring incentives, R&D tax credits or ENISA funding lines).\n\n###  Zero-Knowledge Architecture (Absolute Privacy)\nUnlike traditional cloud systems that read your financial data on external servers:\n1. **Passive Public Catalog:** The app periodically downloads a public copy of active calls (`ayudas.json`).\n2. **100% On-Device Evaluation:** The matching engine (`AyudasEngine`) tests rules strictly within your local browser memory:\n   * **Tax Territory:** Common regime, Canary Islands, Basque Country, Navarre, etc.\n   * **Entity Type:** Self-employed vs Corporate entity.\n   * **IAE / Industry Codes:** Registered economic activity sectors.\n   * **Actual Annual Revenue:** Computed on the fly by aggregating current-year invoices in IndexedDB.\n   * **Headcount:** Number of active employees.\n3. **Zero Data Leaks:** Neither your Tax ID, nor your turnover, nor your invoices ever leave your device.\n\n###  Notifications & Workflow\n* **Header Bell:** Shows real-time badge count of unread opportunities.\n* **Dashboard Widget:** Highlights urgent or high-value grants on your main board.\n* **Status Management:** Mark grants as read, save to **Favorites ()**, or dismiss.\n* **Direct Official Link:** Immediate access to the official Electronic Office / Gazette to submit applications.",
      "action": {
        "text": "Open Grants Inbox",
        "view": "ayudas"
      }
    },
    {
      "id": "local-first",
      "title": "Local-First Privacy in Autogest",
      "category": "app",
      "tags": [
        "Privacy",
        "Security",
        "Local-First"
      ],
      "summary": "Your accounting data belongs to you. 100% private storage on your device.",
      "content": "### Your Accounting, Yours Only\nAutogest is designed with a **Local-First** philosophy:\n*   **No central servers**: All information is saved locally in your browser's private storage area.\n*   **Offline ready**: The app does not need internet to function.\n*   **Absolute Control**: Your data is never sold or saved on our servers. You are the sole owner of your information.",
      "action": {
        "text": "View Settings & Backups",
        "view": "configuracion"
      }
    },
    {
      "id": "verifactu",
      "title": "VeriFactu System and Legal Security",
      "category": "app",
      "tags": [
        "VeriFactu",
        "Regulations",
        "Security"
      ],
      "summary": "How Autogest ensures the integrity of your invoices before Tax Agencies.",
      "content": "### What is VeriFactu?\n**VeriFactu** is the invoicing security system under Royal Decree 1007/2023 in Spain, designed to prevent fraudulent alterations of commercial records.\n\n### How Autogest Protects You:\nAutogest integrates an inalterable **cryptographic chain**:\n1.  **Unique Digital Hash**: Every invoice computes a unique cryptographic digital signature.\n2.  **Chain Linking (prevHash)**: The signature of each invoice is calculated using the signature of the previous one.\n3.  **Inalterability**: This creates an unbroken chain. If an old invoice is modified, the subsequent chain breaks, exposing the alteration.\n\nThis technical chaining and integrity mechanism (SHA-256 hash) is designed in accordance with the traceability and inalterability principles underlying the Veri*factu Regulations (Royal Decree 1007/2023), allowing internal verification that accounting records have not been tampered with post-issuance.\n\n### 📅 Official Rollout Schedule (RD-ley 15/2025):\n* **January 1, 2027**: Mandatory for corporate entities subject to Corporate Tax (IS).\n* **July 1, 2027**: Mandatory for self-employed professionals (IRPF) and remaining taxpayers.",
      "action": {
        "text": "View Invoicing Compliance Status",
        "view": "contabilidad"
      }
    },
    {
      "id": "backups-seguridad",
      "title": "Backups and Data Resiliency",
      "category": "app",
      "tags": [
        "Backups",
        "Security",
        "Resiliency"
      ],
      "summary": "How to protect your data from accidental browser cleanups.",
      "content": "### Protect Your Data\nAs a local-first application, if your device breaks or you wipe your browser data, your accounting records could be lost.\n\n### Integrated Tools:\n*   **Quick Backup (JSON)**: Download a compressed file containing your entire invoices and expenses database.\n*   **Automatic Backups History**: Autogest keeps local automated backups of the last 2 days to undo changes.\n*   **Simple Restore**: If you change computers, simply upload your backup file to retrieve your accounting.",
      "action": {
        "text": "Backup My Data Now",
        "view": "exportaciones"
      }
    },
    {
      "id": "sincronizacion-nube",
      "title": "Encrypted Cloud Synchronization",
      "category": "app",
      "tags": [
        "Sync",
        "Cloud",
        "Encryption"
      ],
      "summary": "Sync multiple devices using your own Google Drive or WebDAV storage.",
      "content": "### Private Sync\nSync your data securely across devices using your own cloud storage accounts (Google Drive or WebDAV).\n\n### End-to-End Encryption:\n1.  **Personal Password**: Set a sync password locally on your device.\n2.  **Pre-encryption**: Data is encrypted locally before being uploaded.\n3.  **Unreadable Files**: Cloud storage files are fully encrypted and unreadable by third parties. Only you can decrypt them.",
      "action": {
        "text": "Configure Encrypted Sync",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-vivienda",
      "title": "Work From Home (Utilities)",
      "category": "optimizacion",
      "tags": [
        "Income Tax",
        "Home",
        "Savings"
      ],
      "summary": "Deduct a percentage of your utility bills if you work from home.",
      "content": "### Partial Use of Home\nIf you use part of your home to work, the Law allows you to deduct utility expenses (electricity, water, gas, internet).\n\n### How is it calculated?\nYou can apply a **30% rate to the proportion of square meters** used for business compared to the total area of the house.\n*   **Example**: Your house is 100m² and your home office is 20m² (20%). If your electricity bill is €100, you apply 30% to the €20 corresponding to that room = **€6 deductible**.\n\n### Mandatory Requirement:\nYou must declare what percentage of your home is used for business in your Census Declaration (Form 036/037) before making deductions.",
      "action": {
        "text": "View My Census Record",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-dietas",
      "title": "Meals and Sustenance",
      "category": "optimizacion",
      "tags": [
        "Income Tax",
        "Meals",
        "Savings"
      ],
      "summary": "Deduct up to €26.67 daily in meals during workdays.",
      "content": "### Subsistence Expenses\nAs a freelancer, you have the right to deduct your daily meal expenses when working outside your home.\n\n### Inflexible Requirements (IRPF Law):\n1.  **Workdays**: Only deductible on working days.\n2.  **Location**: Must be in catering establishments (restaurants, cafes). Supermarket purchases are **NOT** deductible.\n3.  **Payment Method**: Must be paid electronically (card) in the business owner's name. Never in cash.\n4.  **Different Municipality**: Pursuant to Art. 30.2.5.c of the Spanish PIT Law, meals must strictly take place in a municipality other than where your regular business premises and your habitual residence are located. Meals consumed in your own home or office municipality **are NOT tax-deductible**.\n5.  **Proof**: You must keep the properly preserved nominative invoice or receipt.\n\n### Legal Daily Limits:\n*   In Spain: **€26.67** daily (€48.08 if you stay overnight).\n*   Abroad: **€48.08** daily (€91.35 if you stay overnight).",
      "action": {
        "text": "Record New Expense",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-vehiculo",
      "title": "The 50% Rule for Vehicles",
      "category": "optimizacion",
      "tags": [
        "VAT",
        "Cars",
        "Savings"
      ],
      "summary": "Legal presumption to deduct 50% VAT on mixed-use vehicles.",
      "content": "### Mixed-Use Vehicles\nBuying or maintaining a car used for both work and personal life is highly controlled by the Tax Agency.\n\n### VAT Deduction (The 50% Rule):\nVAT Law establishes a **legal presumption of 50% business use**. This means you can deduct 50% of the VAT on the car purchase, fuel, tolls, and maintenance, without having to prove how much you use it for work.\n\n### Income Tax Deduction (Warning):\nUnlike VAT, to deduct the car as a business expense in your Income Tax (Form 130), the vehicle must be **100% used for business**. This only applies to specific professions (taxi drivers, transport, commercial agents). If you are not in that group, **do not deduct fuel or the car in Income Tax**.",
      "action": {
        "text": "View Expense Settings",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-seguros",
      "title": "Private Health Insurance",
      "category": "optimizacion",
      "tags": [
        "Income Tax",
        "Insurance",
        "Health"
      ],
      "summary": "Deduct health insurance for you, your spouse, and your children.",
      "content": "### Health Tax Bonus\nIf you are under the Direct Estimation Regime, the payment of your private medical insurance and your direct family's is a **deductible expense** in your Income Tax.\n\n### Deduction Limits:\n*   Up to **€500 per year** for your own premium.\n*   Up to **€500 per year** for your spouse.\n*   Up to **€500 per year** for each child under 25 living with you.\n*   The limit increases to **€1,500 per year** if the person has a recognized disability.",
      "action": {
        "text": "Record New Expense",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-amortizacion",
      "title": "Low Value Assets",
      "category": "optimizacion",
      "tags": [
        "Expenses",
        "Depreciation",
        "Savings"
      ],
      "summary": "Deduct 100% in the same year for any purchase under €300.",
      "content": "### Freedom of Depreciation\nTax regulations allow applying \"Freedom of Depreciation\" for low-value investment goods (durable equipment).\n\n### How Does it Work?\nIf you buy tools, furniture, software, or any durable asset whose unit cost does not exceed **€300 (excl. VAT)**, you don't have to depreciate it over several years.\n\nYou can **deduct it entirely** (100% of its value) as a current expense in the same year of purchase, up to an annual limit of €25,000.\n\nThis allows immediate tax savings instead of deferring the deduction over time.",
      "action": {
        "text": "Go to Expense Inbox",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-previos",
      "title": "Pre-registration Expenses",
      "category": "optimizacion",
      "tags": [
        "AEAT",
        "Startup",
        "Expenses"
      ],
      "summary": "How to legally deduct purchases made before registering as a freelancer.",
      "content": "### Purchases Before Starting\nIt's normal to make investments before opening the business (buying a computer, legal advice, stock).\n\n### Are They Legally Deductible?\nYes, but to do it **100% safely and legally**, you must follow a formal procedure:\n1.  **Prior Census Declaration**: Before making expenses, you must file Form 036 checking the boxes for \"Prior registration to start of activity\" (boxes 111 and 504).\n2.  **Request Invoices**: Ask for all invoices in your name and ID number as usual.\n3.  **Final Registration**: When you finally start working or selling, you must file another modification (box 127) to report the effective start of operations.\n\nIf you follow this step, all previously supported VAT will be fully deductible in your first quarter.",
      "action": {
        "text": "View Form 303 Draft",
        "view": "contabilidad"
      }
    },
    {
      "id": "fact-equivalencia",
      "title": "Equivalence Surcharge",
      "category": "facturacion",
      "tags": [
        "VAT",
        "Retail",
        "Shops"
      ],
      "summary": "Mandatory special VAT regime for retail merchants.",
      "content": "### What is the Equivalence Surcharge?\nIt is a mandatory special VAT regime for **retailers** (shops, bazaars, kiosks) that sell items to the final consumer without transforming them.\n\n### How does it work?\nWhen buying goods from your suppliers, they charge you the normal VAT plus an extra **\"surcharge\"**.\nIn exchange for paying this surcharge, the merchant is freed from filing quarterly VAT returns (Form 303).\n\n### Surcharge Rates (vigentes):\n* For items at 21% VAT, the surcharge is **5.2%**.\n* For items at 10% VAT, the surcharge is **1.4%**.\n* For items at 4% VAT, the surcharge is **0.5%**.\n* For items at 0% VAT, the surcharge is **0%**.",
      "action": {
        "text": "Create New Invoice",
        "view": "facturas"
      }
    },
    {
      "id": "fact-caja",
      "title": "Cash Basis VAT",
      "category": "facturacion",
      "tags": [
        "VAT",
        "Payments",
        "Invoices"
      ],
      "summary": "Pay VAT to the Tax Office only when the client has paid your invoice.",
      "content": "### What is the Cash Basis Special Regime?\nNormally, if you issue an invoice, you must pay that VAT to the Tax Agency in the corresponding quarter, **even if the client has not yet paid you**.\n\nIf you opt for the Cash Basis, **you will only pay VAT when you collect** the invoice.\n\n### The Fine Print (Disadvantages):\n* You won't be able to deduct VAT on your expenses until you have paid your suppliers.\n* It implies exhaustive control of collection and payment dates, which requires more administrative burden.\n* It is mandatory to mark on the invoice: \"Régimen especial del criterio de caja\" (Special cash basis regime).",
      "action": {
        "text": "View Pending Invoices",
        "view": "facturas"
      }
    },
    {
      "id": "fact-roi",
      "title": "ROI (Intra-Community Operators)",
      "category": "facturacion",
      "tags": [
        "Europe",
        "VIES",
        "Invoices"
      ],
      "summary": "Required registry to invoice without VAT to other European countries.",
      "content": "### Intra-Community Operators Registry (ROI)\nIf you are going to sell or buy services/goods from companies in other European Union countries, you must register in the ROI (Form 036).\n\n### The VIES Census and VAT:\nOnce the Tax Agency approves your registration, they will include you in the VIES census. This will give you a VAT-ID (your ID with \"ES\" in front).\nFrom that moment on:\n1.  **If you sell to Europe**: If your client is also in VIES, you will issue the invoice **without VAT**.\n2.  **If you buy from Europe**: Your European suppliers (e.g. Google, Amazon) will invoice you without VAT.\n\n*Note: All these operations must be declared in Form 349.*",
      "action": {
        "text": "Create New Invoice",
        "view": "facturas"
      }
    },
    {
      "id": "fisc-modulos",
      "title": "Direct Estimation vs Modules",
      "category": "fiscal",
      "tags": [
        "Income Tax",
        "Profits",
        "Taxes"
      ],
      "summary": "Difference between paying taxes on actual profits or a fixed fee.",
      "content": "### Direct Estimation (The Standard)\nYou pay taxes based on your **actual profit** (Income - Expenses).\n* If you earn a lot, you pay a lot.\n* If you have losses, you don't pay Income Tax.\n\n### Objective Estimation (Modules)\nYou pay taxes based on **fixed indicators** (square meters of the premises, electricity consumption, number of employees, etc.), regardless of what you actually earn.\n* It is only available for certain activities (e.g. bars, hairdressers, taxis).\n* It is useful if you invoice much more than your module indicates, as you will pay a lower fixed fee.\n* If your business does poorly, you still pay the same.",
      "action": {
        "text": "View My Census Record",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-pension",
      "title": "Pension Taxation",
      "category": "fiscal",
      "tags": [
        "Retirees",
        "Pension",
        "Income Tax"
      ],
      "summary": "Public pensions count as labor income in Personal Income Tax.",
      "content": "### Do Retirees pay taxes?\nYes. For the Tax Agency, the public retirement pension (Social Security) has the same tax treatment as a worker's payroll. It is considered **Labor Income**.\n\n### Withholdings and Declaration:\nSocial Security applies a monthly Income Tax withholding to your pension. If you have two payers (for example, you receive the pension and also rescue a private pension plan or receive rents), it is highly likely that you are **obliged to file an Income Tax Return**, and prior withholdings might have been insufficient, resulting in you having to pay.",
      "action": {
        "text": "Simulate Withholding",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-rescate-plan",
      "title": "Pension Plan Rescue",
      "category": "optimizacion",
      "tags": [
        "Retirees",
        "Plans",
        "Savings"
      ],
      "summary": "How to withdraw a pension plan without losing money in taxes.",
      "content": "### The Danger of Capital Form Rescue\nWhen you retire, you can withdraw your Private Pension Plan. Careful! Everything you take out will count that year as **Labor Income**, adding to your public pension.\n\nIf you take out €50,000 at once (capital form), the total sum will skyrocket your tax base and the Tax Agency could take **up to 45%** of your savings in Income Tax.\n\n### Optimization (Income Form):\nIt is fiscally smarter to rescue the plan in the form of a monthly income (taking out little by little over the years). This avoids jumping to the highest Income Tax brackets.",
      "action": {
        "text": "View Accounting Panel",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-alquiler",
      "title": "Real Estate Capital (Rents)",
      "category": "fiscal",
      "tags": [
        "Wealth",
        "Rent",
        "Income Tax"
      ],
      "summary": "Taxation and deductible expenses when renting out a property you own.",
      "content": "### Income from Real Estate Capital\nIf you own a property and rent it out, the income obtained (minus expenses) must be taxed in your Income Tax.\n\n### Expenses you can deduct from income:\nTo pay fewer taxes, the Tax Agency allows deducting expenses associated with the home from the rent collected:\n1.  **IBI and Fees** (garbage, lighting).\n2.  **Community Expenses**.\n3.  **Insurance** (home, default).\n4.  **Repairs and conservation** (painting, plumbing fixes). Not luxury improvements.\n5.  **Mortgage interest**.\n6.  **Depreciation** (generally 3% of the construction value).",
      "action": {
        "text": "Go to Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-ganancias",
      "title": "Capital Gains",
      "category": "fiscal",
      "tags": [
        "Investments",
        "Stock",
        "Wealth"
      ],
      "summary": "How selling stocks, funds, crypto or homes is taxed.",
      "content": "### Capital Alterations\nWhen you sell an asset you own (property, stocks, ETFs, crypto, gold) above purchase cost, you realize a **Capital Gain**.\n\n### Savings Base Taxation (2025–2026 Brackets):\nThese gains fall under the progressive **Savings Base**:\n* Up to €6,000: **19%**\n* From €6,000 to €50,000: **21%**\n* From €50,000 to €200,000: **23%**\n* From €200,000 to €300,000: **27%**\n* Over €300,000: **30%** *(up from 28% in 2024)*\n\n*Note: Losses offset gains following FIFO and the 2-month wash-sale rule.*",
      "action": {
        "text": "Go to Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-patrimonio",
      "title": "Wealth Tax",
      "category": "fiscal",
      "tags": [
        "Wealth",
        "Large Fortunes"
      ],
      "summary": "Tax levied on the net wealth of individuals.",
      "content": "### What does it tax?\nUnlike Income Tax (which taxes what you earn), Wealth Tax taxes **what you have** as of December 31 (real estate, bank accounts, insurance, stocks).\n\n### Who does it affect?\nIn general, there is a **state exempt minimum of €700,000** (in addition to the first €300,000 of the primary residence). Only if your net wealth (assets minus debts) exceeds that figure, would you have to start worrying about this tax.\n\n*Note: It is a tax ceded to the Autonomous Communities, so in some regions it is 100% subsidized and not paid (like in Madrid or Andalusia), although the Solidarity Tax on Large Fortunes came into effect for wealth over 3 million.*",
      "action": {
        "text": "View Accounting Panel",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-sucesiones",
      "title": "Inheritance and Donations",
      "category": "fiscal",
      "tags": [
        "Wealth",
        "Inheritance",
        "Taxes"
      ],
      "summary": "Tax difference between inheriting and receiving a donation while alive.",
      "content": "### Inheritance (Sucesiones)\nIt is the tax paid when receiving assets due to someone's **death**.\n*   It usually has **large bonuses** if the inheritance is between parents, children, or spouses.\n*   It depends entirely on the Autonomous Community where the deceased resided.\n\n### Donations (During Life)\nIt is the tax paid when receiving assets from someone for free and **while alive**.\n*   It is usually **more fiscally expensive** than inheritance.\n*   It depends on the Autonomous Community where the receiver resides.\n*   Warning! The person giving the gift (donating) may also have to pay Income Tax if the donated asset has increased in value (capital gain).",
      "action": {
        "text": "Go to Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-base-imponible",
      "title": "Tax Base and Quota",
      "category": "fiscal",
      "tags": [
        "Income Tax",
        "Concepts",
        "Base"
      ],
      "summary": "Difference between what you earn and what you pay taxes on.",
      "content": "### Key Concepts to Understand Your Taxes:\n\n1.  **Gross Income**: All the money that comes in.\n2.  **Taxable Base (Base Imponible)**: It is the resulting figure after subtracting deductible expenses from gross income. *This is the figure on which your tax will be calculated.*\n3.  **Liquid Base (Base Liquidable)**: It is the Taxable Base minus other reductions (for example, contributions to a pension plan).\n4.  **Full Quota (Cuota Íntegra)**: It is the result of applying the % (Income Tax brackets) to your base.\n5.  **Differential Quota**: It is what you really have to pay finally, after subtracting deductions (maternity, rent, already paid withholdings). If it is negative, the Tax Agency refunds you.",
      "action": {
        "text": "View My Census Record",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-minimo-personal",
      "title": "Personal and Family Minimum",
      "category": "fiscal",
      "tags": [
        "Income Tax",
        "Family",
        "Taxes"
      ],
      "summary": "Minimum tax-free amount that guarantees your subsistence.",
      "content": "### The Tax-Exempt Minimum\nThe Tax Agency understands that everyone needs a basic amount of money per year to eat, live, and survive. **This amount is tax-free**.\n\n### Amounts (General Base):\n*   The general **Personal Minimum** is **€5,550** per year.\n*   It goes up to €6,700 if you are over 65.\n*   It goes up to €8,100 if you are over 75.\n\n### Family Minimum (Increases):\nThis tax-free amount increases if you have dependents living with you:\n*   Children under 25 who do not exceed certain income.\n*   Ascendants (parents/grandparents) over 65 dependent on you.\n*   For degrees of disability in the family.",
      "action": {
        "text": "Go to Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "help-intracomunitarias",
      "title": "Intra-Community Operations (VIES)",
      "category": "app",
      "tags": [
        "app",
        "help",
        "vies",
        "europe",
        "349",
        "vat"
      ],
      "summary": "How to manage invoices with clients and suppliers in the European Union.",
      "content": "By enabling **Intra-Community Operations**, you indicate that your business buys or sells services to companies located in other European Union countries.\n\nFor these operations to be **VAT exempt**, both parties must be registered in the **VIES / ROI system**. AUTOGEST will automatically simulate the **Model 349** for your declarations.\n\n"
    },
    {
      "id": "help-extracomunitarias",
      "title": "Extra-Community Operations",
      "category": "app",
      "tags": [
        "app",
        "help",
        "export",
        "import",
        "vat",
        "foreign"
      ],
      "summary": "How to manage invoices outside the European Union.",
      "content": "**Extra-Community Operations** refer to trade with countries outside the European Union (e.g., USA, UK, Latin America). Invoices issued to these clients are considered **exports** and are therefore **VAT exempt**. This setting ensures AUTOGEST correctly places these amounts in the export boxes of your VAT Model 303.\n\n"
    },
    {
      "id": "help-config-reta",
      "title": "Freelance Social Security Quota (RETA)",
      "category": "app",
      "tags": [
        "app",
        "help",
        "reta",
        "quota",
        "freelance",
        "social security"
      ],
      "summary": "How the real-income based social security system works.",
      "content": "Since Jan 2023, the **Social Security Quota (RETA)** in Spain is based on your **real net income**. Your net income dictates the 'bracket' which sets your minimum and maximum Contribution Base. AUTOGEST will automatically account for the quota you pay as a deductible expense.\n\n"
    },
    {
      "id": "help-config-reta-base",
      "title": "Contribution Base vs RETA Quota",
      "category": "app",
      "tags": [
        "app",
        "help",
        "reta",
        "base",
        "contribution"
      ],
      "summary": "The difference between your theoretical salary and what you pay.",
      "content": "**1. Contribution Base (€):** Your theoretical salary, used to calculate your pension and sick leave coverage. You choose it based on your real income bracket.\n\n**2. RETA Quota (€):** The actual cash you pay monthly to the Social Security, typically 31,5% (2026 con MEI) of your base. This is 100% tax deductible.\n\n"
    },
    {
      "id": "help-iae_info",
      "title": "Economic Activity Codes (IAE)",
      "category": "app",
      "tags": [
        "app",
        "help",
        "iae",
        "code",
        "activity"
      ],
      "summary": "Management of your economic activities.",
      "content": "The **IAE Code** defines what you do and your tax rules. Professional codes (Section 2) require IRPF retention on invoices, while Business codes (Section 1) usually do not. AUTOGEST uses your IAE to filter which tax models you are required to submit.\n\n"
    },
    {
      "id": "help-perfil-fiscal",
      "title": "Fiscal Profile",
      "category": "app",
      "tags": [
        "app",
        "help",
        "profile",
        "fiscal"
      ],
      "summary": "How AUTOGEST uses your fiscal setup.",
      "content": "Your **Fiscal Profile** is AUTOGEST's brain. Keep it updated if you add new IAE codes or start selling internationally. AUTOGEST uses this data to generate tax warnings, suggest IRPF rates, and accurately simulate your quarterly taxes.\n\n"
    },
    {
      "id": "help-dashboard-taxes",
      "title": "Tax Forecast",
      "category": "app",
      "tags": [
        "app",
        "help",
        "taxes",
        "forecast",
        "vat",
        "irpf"
      ],
      "summary": "How to interpret the dashboard tax forecast.",
      "content": "The **Tax Forecast** calculates your pending VAT (Model 303) and Income Tax (Model 130) in real-time. It tells you exactly how much money you owe to the Tax Agency.  **Tip:** Keep this amount reserved in a separate bank account so you are always ready for quarterly payments.\n\n"
    },
    {
      "id": "help-gasto-recurrente-form",
      "title": "Fixed & Recurring Expenses",
      "category": "app",
      "tags": [
        "app",
        "help",
        "expenses",
        "fixed",
        "subscriptions"
      ],
      "summary": "Automate your monthly business expenses.",
      "content": "Create a **Recurring Template** for your fixed expenses (internet, rent, software subscriptions, insurance). AUTOGEST will silently log these expenses into your accounting at the right time, keeping your taxes updated without manual data entry.\n\n"
    },
    {
      "id": "help-config-backups",
      "title": "Security Backups",
      "category": "app",
      "tags": [
        "app",
        "help",
        "backups",
        "security",
        "data"
      ],
      "summary": "How AUTOGEST protects your data.",
      "content": "AUTOGEST is a **Local-First** tool, meaning data lives only in your browser. Therefore, backups are critical. You can use Auto-saves, manual .json exports, or activate Cloud Sync via Firebase for encrypted, multi-device syncing.\n\n"
    },
    {
      "id": "help-patrimonio-amortizacion",
      "title": "Asset Amortization",
      "category": "app",
      "tags": [
        "app",
        "help",
        "wealth",
        "amortization",
        "assets",
        "depreciation"
      ],
      "summary": "How the depreciation of your assets works.",
      "content": "**Amortization** tracks the loss of value of your business investments over time. A 2,000€ laptop loses value over 4 years. AUTOGEST calculates this depreciation automatically, allowing you to deduct the loss in your annual income tax.\n\n"
    },
    {
      "id": "fisc-liquidez",
      "title": "Liquidity Ratio (Cash Flow)",
      "category": "optimizacion",
      "tags": [
        "Liquidity",
        "Strategy",
        "Cash"
      ],
      "summary": "Why having 'cash in the bank' is more important than paper profits.",
      "content": "### Cash is King\\n\\nIn business, you can be profitable on paper but still go bankrupt due to a lack of liquidity. The **Cash Flow** measures the real money you have available compared to your upcoming debts.\\n\\n**How to optimize liquidity:**\\n*   **Collect before paying:** Negotiate 30-day payment terms with clients and 60-day terms with suppliers.\\n*   **VAT Awareness:** When you issue an invoice, you owe the VAT to the Tax Agency at quarter-end, even if the client hasn't paid you yet!\\n*   **Emergency Fund:** Always keep a cash buffer equal to 3-6 months of fixed expenses."
    },
    {
      "id": "fisc-financiacion",
      "title": "Financing (Leasing, Renting, Loans)",
      "category": "optimizacion",
      "tags": [
        "Financing",
        "Loan",
        "Renting",
        "Leasing"
      ],
      "summary": "How financing methods impact your cash flow and taxes.",
      "content": "### Financing Strategies\\n\\nBuying equipment outright depletes your liquidity. Financing spreads the cost, but taxes work differently:\\n\\n**1. Bank Loan:**\\n*   You own the asset.\\n*   You deduct all VAT immediately.\\n*   You deduct the asset's depreciation and loan interest gradually in your Income Tax.\\n\\n**2. Leasing:**\\n*   A rental with a mandatory purchase option.\\n*   Monthly fees are 100% tax-deductible.\\n*   VAT is deducted month by month.\\n\\n**3. Renting:**\\n*   A pure rental (often includes insurance/maintenance).\\n*   You never own it.\\n*   Easily deductible as a direct expense (if used 100% for business)."
    },
    {
      "id": "fisc-provision",
      "title": "Tax Provisioning 'The Pocket'",
      "category": "optimizacion",
      "tags": [
        "Savings",
        "Taxes",
        "VAT",
        "Income Tax"
      ],
      "summary": "The sub-account system to avoid surprises with the Tax Agency.",
      "content": "### The 'Pocket' Rule\\n\\nThe biggest mistake for new freelancers is spending all the money in their bank account. When quarter-end arrives, there's no money left for VAT.\\n\\n**The Method:**\\n1.  Open a **second free bank account**.\\n2.  When a client pays you, **immediately transfer the collected VAT** to that untouchable account.\\n3.  *(Optional)* Transfer 15-20% of your net profit for future Income Tax.\\n\\nThis way, your main account shows your true wealth, and paying taxes becomes stress-free."
    },
    {
      "id": "fisc-deducibles",
      "title": "Deductible vs. Non-Deductible Expenses",
      "category": "fiscal",
      "tags": [
        "Expenses",
        "Deductions",
        "Taxes"
      ],
      "summary": "The red line on what you can claim as a business expense.",
      "content": "### What is a deductible expense?\\n\\nFor the Tax Agency to accept an expense:\\n1.  **It must be business-related:** Absolutely necessary to generate income.\\n2.  **It must be justified:** You need a full **invoice** with your ID (a simple receipt is not enough).\\n3.  **It must be registered:** It must be in your accounting books.\\n\\n**Tricky Cases:**\\n*   **Clothing:** Only safety gear or branded uniforms are deductible.\\n*   **Vehicles:** Generally, only 50% of the VAT is deductible, as the Agency assumes personal use.\\n*   **Meals (Per Diems):** Only deductible if eaten in a restaurant on a working day, paid electronically, with an invoice, and for business purposes **in a different municipality from your home and workplace** (Art. 30.2.5.c Spanish PIT Law). Daily statutory caps apply (e.g. €26.67/day in Spain without overnight stay)."
    },
    {
      "id": "fisc-amort-beneficio",
      "title": "Tax Benefits of Amortization",
      "category": "optimizacion",
      "tags": [
        "Amortization",
        "Assets",
        "Income Tax"
      ],
      "summary": "Using asset depreciation to legally lower your taxes.",
      "content": "### The Tax Shield\\n\\nWhen you buy expensive equipment (e.g., a €2,000 laptop), you cannot deduct the full expense on day one. You must spread it over its useful life.\\n\\n**The Hidden Benefit:**\\nIf you depreciate it over 4 years (25% per year), you will register a €500 expense annually. This legally lowers your declared net income each year, acting as a constant 'tax shield' that reduces your Income Tax, even though you paid for the laptop years ago."
    },
    {
      "id": "fisc-iva-tipos",
      "title": "Output VAT vs. Input VAT",
      "category": "fiscal",
      "tags": [
        "VAT",
        "Taxes",
        "Agency"
      ],
      "summary": "Understanding your role as a free tax collector.",
      "content": "### You Are a Tax Collector\\n\\nValue Added Tax (VAT) is paid by the final consumer, not your business.\\n\\n*   **Output VAT (Devengado):** The VAT you charge your clients. This money is **NOT YOURS**.\\n*   **Input VAT (Soportado):** The VAT you pay on business purchases. The Tax Agency owes this to you.\\n\\n**Quarterly Settlement (Model 303):**\\n`Output VAT - Input VAT`\\nIf positive, you pay the difference to the Agency. If negative, they owe you."
    },
    {
      "id": "fisc-isp",
      "title": "Reverse Charge Mechanism (ISP)",
      "category": "fiscal",
      "tags": [
        "ISP",
        "VAT",
        "Intra-Community"
      ],
      "summary": "How to handle 0% VAT invoices from tech giants.",
      "content": "### What is the Reverse Charge?\\n\\nNormally, the seller collects VAT. But in EU operations (e.g., paying Facebook Ads), the rule is reversed.\\n\\n1. Google Ireland sends you a €100 invoice with **0% VAT**.\\n2. The Spanish Tax Agency requires you (the buyer) to self-assess the VAT.\\n3. In Model 303, AUTOGEST declares you paid €21 VAT, but also charged €21 VAT. The net result is €0, but it is **mandatory** to report it."
    },
    {
      "id": "fisc-retenciones",
      "title": "Income Tax Withholding (15% vs 7%)",
      "category": "fiscal",
      "tags": [
        "Income Tax",
        "Withholding",
        "Invoices"
      ],
      "summary": "The tax advance you apply to your invoices.",
      "content": "### Invoice Withholdings\\n\\nIf you are registered as a Professional and bill other companies, you must deduct a % from your invoice. Your client pays this to the Tax Agency on your behalf as an advance on your annual Income Tax.\\n\\n*   **Standard (15%):** For all professionals.\\n*   **Reduced (7%):** New professionals can use 7% for the first 3 years.\\n\\n**Why use 7%?**\\nIt gives you more immediate cash flow. However, if you have high profits, your final Income Tax return might require a large payment."
    },
    {
      "id": "fisc-recargo",
      "title": "Equivalence Surcharge",
      "category": "fiscal",
      "tags": [
        "Surcharge",
        "Retail",
        "VAT"
      ],
      "summary": "The special VAT regime for retail shops.",
      "content": "### Retailer Regime\\n\\nIf you sell physical products directly to final consumers without transforming them, you must use this regime.\\n\\n1. **You pay more:** Your supplier charges you standard VAT (21%) + the Equivalence Surcharge (5.2%).\\n2. **No VAT declarations:** In return, you do not file quarterly VAT models. You keep all the VAT you collect from your shop's customers."
    },
    {
      "id": "autonomo-colaborador",
      "title": "Collaborating Self-Employed (Family Member in RETA)",
      "category": "fiscal",
      "tags": [
        "Autónomo Colaborador",
        "Familiar",
        "RETA",
        "Bonificación",
        "Nómina",
        "IRPF"
      ],
      "summary": "Special regime for spouses and close relatives working in the main self-employed person's business: RETA bonuses, payslip without VAT, and IRPF deduction.",
      "content": "### What is a Collaborating Self-Employed (Autónomo Colaborador)?\n\nIt is the **spouse or close relative up to the 2nd degree of consanguinity or affinity** (children, parents, siblings, grandchildren, grandparents, in-laws) who **lives in the same household** and works **habitually** (not occasionally) in the main self-employed owner's business.\n\n**1. Social Security (RETA and Discounts):**\n* Because they cohabit with the business owner, they must register with Social Security under the **Collaborating Family Member RETA scheme**.\n* They qualify for a **50% reduction on the RETA contribution during the first 18 months** and a **25% reduction during the following 6 months** (a total of **24 months** of reduced quota under Art. 35 of the Self-Employed Workers' Statute).\n\n**2. No VAT and No Tax Agency Registration:**\n* The collaborating family member **does NOT register with the Tax Agency (AEAT)** (no Form 036 or 037).\n* They **do NOT issue invoices** and **do NOT file quarterly VAT returns (Modelo 303) or quarterly income tax returns (Modelo 130)**.\n\n**3. Personal Income Tax (IRPF) and Payslip:**\n* Their earnings are taxed as **Employment Income (Rendimientos del Trabajo)** via a monthly **payslip (nómina)**, with IRPF withholdings declared by the business owner in **Modelo 111 / 190**.\n* For the main self-employed owner, the collaborator's gross salary and Social Security (RETA) quota (if assumed by the business) are a **100% deductible staff expense** in IRPF.\n\n**4. How to Record It in Autogest:**\n* Go to **Expenses (Gastos) > Category 'Personal / Nóminas' or 'Seguridad Social'** (with 0% VAT). **Never** record it as a supplier invoice with VAT.",
      "action": {
        "text": "Record Staff Expense",
        "view": "gastos"
      }
    },
    {
      "id": "fisc-rendimiento",
      "title": "Net Income (Yield)",
      "category": "fiscal",
      "tags": [
        "Net Income",
        "Profit",
        "Income Tax",
        "Quota"
      ],
      "summary": "The magic number that dictates all your taxes.",
      "content": "### The Core Concept\\n\\n**Net Income** is your real profit: `Income - Deductible Expenses`.\\n\\n**Why is it vital?**\\n1. **Income Tax:** You pay ~20% of this amount quarterly.\\n2. **Social Security:** Since 2023, your monthly freelance quota is directly tied to a bracket based on your estimated Net Income. AUTOGEST calculates this in real-time."
    },
    {
      "id": "fisc-intl-ue",
      "title": "Intra-Community Operations (EU)",
      "category": "fiscal",
      "tags": [
        "International",
        "VIES",
        "ROI",
        "EU"
      ],
      "summary": "How to legally invoice European clients and suppliers without VAT.",
      "content": "### The VIES Registry\\n\\nIf you work with businesses in other European Union countries (e.g., billing a German company or paying Google Ireland), you must be registered in the **VIES (VAT Information Exchange System)**. In Spain, this is done via Form 036.\\n\\n**The Golden VAT Rule:**\\n*   If **both you and your client** are in VIES: The invoice is issued at **0% VAT**.\\n*   If your EU client is **NOT** in VIES (e.g., a private individual): You must charge your local VAT.\\n\\n**Extra Duty: Form 349**\\nSince no VAT is collected, you must submit **Form 349** (quarterly or monthly). It's an informational return telling the Tax Agency: *'I sold €1000 to this French VAT ID'*."
    },
    {
      "id": "fisc-intl-ext",
      "title": "Exports and Imports (Outside the EU)",
      "category": "fiscal",
      "tags": [
        "Export",
        "Import",
        "International",
        "USA"
      ],
      "summary": "What to consider when invoicing the US, UK, or Latam.",
      "content": "### Invoicing the rest of the world\\n\\nWhen working with non-EU countries (like the USA, Mexico, or post-Brexit UK), rules change.\\n\\n**1. Selling Services to Businesses:**\\nIf you provide a service to a non-EU company, the invoice is issued **without VAT**. The service is 'located' in the recipient's country.\\n\\n**The Form 303 Trap:**\\nMany freelancers think: *'Since the invoice has no VAT, I don't include it in the VAT return'*. **WRONG!** You must declare all non-EU sales in the specific 'Exports' boxes of Form 303 to justify your VAT-free income."
    },
    {
      "id": "fisc-intl-divisas",
      "title": "Invoicing in Foreign Currencies",
      "category": "app",
      "tags": [
        "Currency",
        "Dollars",
        "International"
      ],
      "summary": "The rules for issuing invoices in USD, GBP, etc.",
      "content": "### Working in USD or GBP\\n\\nYou can issue an invoice in any currency. However, for your Spanish accounting and taxes, you need an exchange rate.\\n\\n**The Euro Countervalue Rule:**\\nYou must use the exchange rate set by the **Bank of Spain** on the invoice's accrual date.\\n\\n**Best Practices:**\\n1. Add a footer note on your invoice: *'Tax countervalue: €1,150.00'*.\\n2. Register the invoice in AUTOGEST using its Euro equivalent. If the exchange rate changes by the time you get paid, the difference is logged as an exchange rate gain or loss."
    },
    {
      "id": "master-vehiculos",
      "title": "Company Vehicle Tax Deduction",
      "category": "ahorro",
      "tags": [
        "Vehicles",
        "Tax Allocation",
        "Fuel",
        "Income Tax",
        "VAT"
      ],
      "summary": "How your company vehicle affects taxes and what expenses are deductible.",
      "content": "### Vehicles and Tax Allocation\n\nThe Tax Agency is very strict with vehicles. As a general rule, for freelancers (personal income tax / IRPF), a passenger car is **not deductible** unless it is 100% dedicated to business activity (such as taxi drivers or freight carriers).\n\n**In the case of VAT (Form 303):**\nThe law establishes a legal presumption of **50% allocation** for commercial passenger cars. This means you can deduct half of the VAT on the purchase of the car, fuel, tolls, and maintenance/repairs.\n\n**In AUTOGEST:**\nWhen registering a vehicle in the Vehicle Master, you can specify its % of tax allocation. When you enter a fuel expense and link it to that vehicle, the app will automatically calculate the exact deductible amount without needing manual math."
    },
    {
      "id": "master-inmuebles",
      "title": "Home Office & Utilities Deduction",
      "category": "ahorro",
      "tags": [
        "Properties",
        "Utilities",
        "Home Office",
        "Electricity",
        "Internet"
      ],
      "summary": "Learn how to deduct electricity, water, and internet when working from home.",
      "content": "### Working from Home\n\nIf you have notified the Tax Agency (Form 036/037) that you use part of your permanent residence for professional work, you are legally entitled to deduct a portion of household utilities (electricity, water, gas, internet).\n\n**The Legal Tax Formula in Spain:**\nA **30% deduction** is applied to the proportion of square meters dedicated to the business.\n*Example:* If your home is 100m² and your home office is 20m² (20% of the home), you can deduct 30% of that 20%. That equals **6%** of your total electricity bill.\n\n**In AUTOGEST:**\nRegister your property in the Property Master, entering the total and dedicated square meters. When entering a utility bill, link it to the property and the system will automatically extract only the exact legally deductible fraction."
    },
    {
      "id": "master-empleados",
      "title": "Staff Costs and Payroll",
      "category": "fiscal",
      "tags": [
        "Employees",
        "Payroll",
        "Income Tax",
        "Social Security"
      ],
      "summary": "Managing labor expenses and employer tax obligations.",
      "content": "### Obligations When Hiring Employees\n\nHiring staff involves two major monthly cash outflows that you must record in your accounts:\n\n1.  **Net Salary:** The amount paid into the employee's bank account.\n2.  **Social Security Contributions:** The employer portion paid to Social Security (typically around ~30% over the gross salary).\n\nIn addition, you become a tax collector: each month you withhold personal income tax (IRPF) from the employee's payroll, which you must remit to the Tax Agency quarterly via **Form 111**.\n\n**In AUTOGEST:**\nAdd your team members in the Employee Master. When logging their monthly payroll, the app automatically separates deductible business expenses from tax withholdings to be settled at quarter-end."
    },
    {
      "id": "jurisdiccion-territorial",
      "title": "Regional Tax Authorities vs AEAT",
      "category": "fiscal",
      "tags": [
        "Tax Agency",
        "Navarre",
        "Basque Country",
        "AEAT",
        "Regional Charter"
      ],
      "summary": "Key differences when filing taxes under common or regional charter systems in Spain.",
      "content": "### Common Regime vs Regional Charter Regimes\n\nIn Spain, different tax regulations apply depending on your registered tax territory. Most of the country files under the **AEAT (State Tax Agency)**, but the Basque Country provinces and Navarre operate under their own autonomous Regional Tax Agencies (Haciendas Forales).\n\n**Key Differences:**\n*   **Income Tax Brackets & Exemptions:** Regional brackets and personal tax-free allowances differ from the central state.\n*   **Tax Forms:** While VAT rules are largely harmonized (e.g., Form 303 vs Form F69), deadlines and electronic platforms change.\n*   **TicketBAI / Batuz:** If you operate under Basque tax agencies, you are legally required to issue cryptographically signed electronic invoices (TicketBAI).\n\n**In AUTOGEST:**\nSelect your Regional Jurisdiction in Settings. The tool adapts income tax thresholds, fiscal calculations, and compliance settings to your local authority."
    },
    {
      "id": "dashboard-crm",
      "title": "Customer Relationship Management (CRM) & Taxes",
      "category": "app",
      "tags": [
        "CRM",
        "Clients",
        "VIES",
        "Tax Status"
      ],
      "summary": "Why configuring each client's tax status correctly is critical.",
      "content": "### Client Tax Classification\n\nNot all invoices carry standard VAT. Depending on where your client is established and their legal entity type, tax treatment changes drastically.\n\nIn the **AUTOGEST CRM**, when creating a customer profile you must define their tax classification:\n*   **National (Spain):** Standard VAT and domestic personal income tax (IRPF) withholding applies.\n*   **European Union (B2B):** If registered in the European VIES/ROI registry, the invoice is issued with 0% VAT under the reverse charge mechanism (and reported in Form 349).\n*   **Export (Outside EU):** Zero-rated VAT applies (Art. 21 LIVA).\n\n**In AUTOGEST:**\nWhen selecting a client in the invoice editor, tax rates, withholdings, and mandatory legal compliance notes are auto-configured automatically based on the client's CRM profile."
    },
    {
      "id": "dashboard-contratos",
      "title": "Project & Contract Profitability",
      "category": "app",
      "tags": [
        "Projects",
        "Contracts",
        "Profitability",
        "Estimates"
      ],
      "summary": "Group estimates and invoices to measure the real profitability of your work.",
      "content": "### Tracking Commercial Projects\n\nIn business, issuing an invoice is only the final step. Successful operations require monitoring negotiations, written agreements, delivery milestones, and payment collections.\n\n**Key Metrics:**\n*   **Budget Deviation:** Compare estimated quotes against actual invoiced amounts.\n*   **Collection Health:** Ensure agreed payment terms (30/60 days) are respected.\n*   **Direct Margins:** Factor in specific subcontractor or material expenses linked to the project.\n\n**In AUTOGEST:**\nThe Contracts & Projects module allows you to group quotes, contracts, and invoices under a single dossier, giving you real-time visibility into project profitability and payment status."
    },
    {
      "id": "ventas-inventario",
      "title": "Sale of Goods and Retail Surcharge",
      "category": "fiscal",
      "tags": [
        "Sales",
        "Goods",
        "Equivalence Surcharge",
        "VAT"
      ],
      "summary": "Tax differences when selling physical inventory instead of services.",
      "content": "### Goods vs Services\n\nSelling physical goods follows distinct accounting rules compared to professional services:\n\n*   **Inventory & Cost of Goods Sold:** You purchase merchandise to resell. The cost is deductible as an inventory purchase.\n*   **Equivalence Surcharge (Recargo de Equivalencia):** Retailers operating as sole traders often belong to this special VAT regime. You pay an additional surcharge on purchases but do not file Form 303 quarterly.\n*   **No Personal Withholding:** Invoices for physical goods to other companies generally do not carry personal income tax (IRPF) withholding.\n\n**In AUTOGEST:**\nEnable the Sales & Inventory profile option in Settings to configure your item catalog, wholesale pricing, and retail surcharge parameters automatically."
    },
    {
      "id": "servicios-profesionales",
      "title": "Professional Services & Tax Withholdings",
      "category": "fiscal",
      "tags": [
        "Services",
        "Income Tax",
        "Withholding",
        "Professionals"
      ],
      "summary": "How to correctly apply personal income tax (IRPF) withholding to B2B invoices.",
      "content": "### Professional Activities & Retentions\n\nFreelancers rendering intellectual, technical, or advisory services (IAE Section 2) must apply personal income tax (IRPF) withholding when invoicing companies or other self-employed professionals in Spain.\n\n**Withholding Rates:**\n*   **Standard Rate (15%):** Applies generally to all professional B2B invoices.\n*   **Reduced Rate (7%):** Available during the first year of registration and the subsequent two tax years for newly registered freelancers.\n*   **Exemption in Invoicing to Individuals (B2C):** When invoicing private consumers, invoices do **not** carry withholding.\n\n**Quarterly Form 130 Exemption:**\nIf more than 70% of your total turnover carries withholding, you may be exempt from filing quarterly Form 130 prepayments.\n\n**In AUTOGEST:**\nConfigure your default withholding rate in your profile. Invoices automatically apply the correct deduction depending on client type."
    },
    {
      "id": "discapacidad-info",
      "title": "Disability Tax Benefits & Allowances",
      "category": "ahorro",
      "tags": [
        "Disability",
        "Allowances",
        "Social Security",
        "Income Tax"
      ],
      "summary": "Tax relief and Social Security contribution reductions for self-employed individuals with disabilities.",
      "content": "### Recognized Disability Status\n\nSelf-employed workers and business owners with an officially recognized disability degree of **33% or higher** are entitled to specific legal and tax benefits in Spain.\n\n**Key Advantages:**\n*   **Social Security Flat Rate:** Extended reduced flat-rate contributions (cuota reducida) for up to 24–36 months upon registering as self-employed.\n*   **Increased Personal Allowance in Income Tax (IRPF):** The base personal tax-free allowance is augmented by €3,000 (disability ≥ 33%) or €9,000 (disability ≥ 65% or assistance required).\n*   **Active Worker Allowance:** Additional deduction on net earned income.\n\n**In AUTOGEST:**\nEnabling the Disability option in your Tax Profile automatically adjusts your annual personal allowances in tax forecasts and Renta simulators."
    },
    {
      "id": "fiscal-erd",
      "title": "Small Business Status (ERD Tax Incentives)",
      "category": "ahorro",
      "tags": [
        "Companies",
        "ERD",
        "Accelerated Depreciation",
        "Corporate Tax"
      ],
      "summary": "Tax advantages for companies and freelancers with annual turnover under €10M.",
      "content": "### What is an ERD (Empresa de Reducida Dimensión)?\n\nUnder Spanish tax law, if your business turnover in the preceding year was **under 10 million euros**, you qualify as a Small Business (Entidad de Reducida Dimensión - ERD).\n\n**Key Tax Incentives:**\n1.  **Immediate Depreciation Freedom:** When creating net employment, you can immediately write off investments in new tangible assets in year one, without following multi-year tables.\n2.  **Accelerated Depreciation:** You may multiply official maximum linear depreciation coefficients by 2, accelerating expense deduction and lowering short-term taxable profit.\n3.  **Leveling Reserve (Reserva de Nivelación - SL only):** Allows companies to reduce current taxable profit by up to 10% in exchange for future loss buffers over 5 years.\n\n**In AUTOGEST:**\nEnabling ERD options in the Tax Simulator incorporates accelerated asset write-offs into your balance sheet and tax projections."
    },
    {
      "id": "regla-prorrata",
      "title": "The VAT Pro-Rata Rule",
      "category": "fiscal",
      "tags": [
        "Pro-Rata",
        "VAT",
        "Shared Expenses",
        "Mixed Activity"
      ],
      "summary": "How to deduct input VAT when operating both exempt and taxed activities.",
      "content": "### Mixed Activities and the Pro-Rata Rule\n\nIf you perform two economic activities—one subject to VAT and another exempt (e.g., healthcare services [exempt] alongside medical consulting for insurance companies [taxed])—the **VAT Pro-Rata Rule** applies.\n\nBecause you earn income with and without VAT, you cannot deduct 100% of the input VAT on your shared purchases.\n\n**How It Works:**\n*   Expenses solely used for the taxed activity: 100% VAT deductible.\n*   Expenses solely used for the exempt activity: 0% VAT deductible.\n*   **Shared common expenses (internet, office rent, computers):** A percentage (pro-rata) is calculated representing your taxed turnover over total turnover.\n\n*Example:* If 40% of your total turnover carries VAT, you can only deduct 40% of the VAT on your phone bill.\n\n**In AUTOGEST:**\nUse the built-in Pro-Rata Calculator to enter your turnover ratio; the system will automatically compute the exact recoverable VAT in Form 303."
    },
    {
      "id": "actividad-exenta-iva",
      "title": "VAT-Exempt Activities (Art. 20 LIVA)",
      "category": "fiscal",
      "tags": [
        "Exemption",
        "VAT",
        "Article 20",
        "Healthcare",
        "Education"
      ],
      "summary": "What it means not to charge VAT and how it impacts your expense deductions.",
      "content": "### Article 20 of the Spanish VAT Act\n\nSpanish VAT legislation exempts specific sectors from charging VAT due to public interest. Key examples include:\n*   Hospitalization and healthcare services (physicians, dentists, clinical psychologists).\n*   Formal education and private tutoring on subjects in official educational curricula.\n*   Social care assistance and insurance intermediation.\n\n**The Domino Effect on Your Expenses:**\nBeing exempt benefits your clients, making invoices 21% cheaper. However, it imposes a significant operational restriction: **You cannot recover any input VAT** on business purchases (computers, clinical tools, office rent).\n\nAll paid VAT becomes part of the acquisition cost and is deducted as an income tax (IRPF) expense, but cannot be refunded or compensated in quarterly Form 303."
    },
    {
      "id": "fiscal-ric",
      "title": "Canary Islands Investment Reserve (RIC)",
      "category": "ahorro",
      "tags": [
        "Canary Islands",
        "RIC",
        "ZEC",
        "Investment"
      ],
      "summary": "Powerful tax reduction incentives for tax residents in the Canary Islands.",
      "content": "### The Canary Islands Economic and Tax Regime (RIC)\n\nThe Canary Islands special fiscal regime offers one of Europe's most substantial tax incentives: the **Reserva para Inversiones en Canarias (RIC)**.\n\n**How It Works:**\nFreelancers and companies can reduce their taxable base for Personal Income Tax (IRPF) or Corporate Income Tax (IS) by **up to 90%** of their Undistributed Operating Profits.\nFor example, on a €100,000 profit, up to €90,000 can be protected from taxation upfront.\n\n**The Reinvestment Commitment:**\nFunds allocated to the RIC must be re-invested within a maximum period of 3 years into qualifying regional investments (e.g., local infrastructure, hiring staff, purchasing production machinery, or Canary public debt).\n\n**In AUTOGEST:**\nWhen configuring your regional jurisdiction as the Canary Islands, dedicated RIC calculation modules help estimate the optimal reserve allocation."
    },
    {
      "id": "help-ayudas-oportunidades",
      "title": "Grants and Opportunities Inbox (Zero-Knowledge)",
      "category": "app",
      "tags": [
        "app",
        "grants",
        "subsidies",
        "kit digital",
        "privacy",
        "zero-knowledge"
      ],
      "summary": "How local-first matching of public grants and subsidies works with absolute privacy.",
      "content": "The AUTOGEST **Grants and Tax Opportunities Inbox** notifies you of official open calls (Digital Kit, hiring incentives, R&D deductions, or regional grants) matching your business profile.\n\n###  Absolute Privacy (Zero-Knowledge)\nUnlike cloud services that collect your financial data:\n* **Anonymous download:** The app passively downloads the official public catalog (`ayudas.json`).\n* **100% On-Device Matching:** The Javascript engine evaluates rules locally against your database (tax territory, IAE headings, yearly revenue, and staff).\n* **Zero data leakage:** Neither your Tax ID, nor invoices or bank accounts ever leave this device.\n\n###  Actions Available\n* **Official Call Link:** Jump directly to the official government portal or Official State Gazette (BOE) to apply.\n* **Bookmark & Manage:** Star opportunities to track them or discard those you do not need."
    },
    {
      "id": "contrato-prestamo-socio-sociedad",
      "title": "Shareholder - Company Loan Agreement (Art. 18 LIS)",
      "category": "contratos",
      "tags": [
        "Related Parties",
        "Corporate Tax",
        "Form 600",
        "Form 123"
      ],
      "summary": "Formalization of loans between partner and company with arm's length interest, Form 123 and Form 600.",
      "content": "### What is a Shareholder - Company Loan Agreement?\nIt is the legal contract governing funds transferred between a shareholder and their limited liability company (SL) as a related-party transaction under **Article 18 of the Spanish Corporate Income Tax Act (LIS)**.\n\n### Essential Legal & Tax Requirements:\n1. **Arm's Length Interest Rate**: The interest rate cannot be 0%. It must equal the official legal/market interest rate to prevent tax reclassification as dividends.\n2. **Amortization Schedule**: Monthly repayment terms must be established using the French amortization system.\n3. **Tax Form 600 (Stamp Duty)**: Must be filed with the regional tax office within **30 days** of signing (tax-exempt) to certify legal timestamp.\n4. **Tax Form 123 (19% Withholding)**: The company must withhold 19% on interest paid to the partner and settle quarterly.",
      "action": {
        "text": "Open Contract Generator",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-arrendamiento-socio-sl",
      "title": "Property Lease Shareholder to Company",
      "category": "contratos",
      "tags": [
        "Related Parties",
        "Rent",
        "Form 115",
        "Form 180"
      ],
      "summary": "Office or commercial lease agreement from partner to company with 19% tax withholding and Form 115.",
      "content": "### What is a Partner - Company Property Lease?\nA formal lease agreement whereby a shareholder rents personal property (office, warehouse, premises) to their limited company for business operations.\n\n### Tax Guidelines:\n* **Arm's Length Rent**: The monthly rent must match local market prices.\n* **19% Withholding (Form 115)**: The company must withhold 19% income tax and file quarterly Form 115.",
      "action": {
        "text": "Generate Commercial Lease",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-servicios-socio-sl",
      "title": "Professional Services Partner - Company",
      "category": "contratos",
      "tags": [
        "Related Parties",
        "Services",
        "Transfer Pricing",
        "Income Tax"
      ],
      "summary": "Documentary evidentiary support for shareholder-professional fees justifying related-party transactions before the Tax Agency (Art. 18 LIS).",
      "content": "### Why document partner services?\nWhen a partner provides professional, management, or technical services to their own company, the Spanish Tax Agency requires documenting that fees reflect **actual services priced at market value** (Art. 18 LIS).",
      "action": {
        "text": "Create Services Agreement",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-retribucion-flexible",
      "title": "Flexible Remuneration Agreement (Art. 42.3 LIRPF)",
      "category": "contratos",
      "tags": [
        "Labor",
        "Payroll",
        "Income Tax",
        "Exemptions",
        "Art. 42 LIRPF"
      ],
      "summary": "Payroll tax optimization with tax-exempt health insurance, nursery, and meal vouchers.",
      "content": "### What is Flexible Remuneration?\nA voluntary scheme allowing employees to convert up to **30% of gross salary** into tax-exempt employee benefits under **Article 42.3 of the Spanish Personal Income Tax Act (LIRPF)**.\n\n### Tax-Exempt Benefits:\n* **Private Health Insurance**: Up to **500 €/year** per family member.\n* **Childcare Vouchers**: 100% tax-free with no cap.\n* **Restaurant Vouchers**: Up to **11 €/working day**.\n* **Public Transit Pass**: Up to **1,500 €/year**.",
      "action": {
        "text": "Simulate Flexible Salary",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-nda-confidencialidad",
      "title": "Non-Disclosure & Non-Compete Agreement (NDA)",
      "category": "contratos",
      "tags": [
        "Commercial",
        "NDA",
        "Trade Secrets",
        "Protection"
      ],
      "summary": "Trade secrets, proprietary know-how, and client portfolio protection with liquidated damages clause.",
      "content": "### What is an NDA Agreement?\nA binding agreement safeguarding confidential data, trade secrets, software code, and business intelligence pursuant to the **Spanish Trade Secrets Act (Ley 1/2019)**.",
      "action": {
        "text": "Draft NDA Agreement",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-vivienda",
      "title": "Residential Property Lease Agreement (LAU)",
      "category": "contratos",
      "tags": [
        "Real Estate",
        "Lease",
        "Rent",
        "Deposit"
      ],
      "summary": "Spanish Urban Tenancies Act (LAU 29/1994) rental contract with mandatory deposit escrow.",
      "content": "### Spanish LAU Tenancy Framework\nResidential rentals in Spain are governed by the **Urban Tenancies Act (LAU 29/1994)**. Security deposits must be deposited into the official regional deposit agency.",
      "action": {
        "text": "Draft Residential Lease",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-despacho-opcion-compra",
      "title": "Commercial Lease with Option to Purchase",
      "category": "contratos",
      "tags": [
        "Real Estate",
        "Purchase Option",
        "Investment",
        "Form 115"
      ],
      "summary": "Commercial tenancy with option premium and rent deduction applied to fixed purchase price.",
      "content": "### Rent-to-Own Commercial Lease\nCombines a commercial premises lease with a unilateral call option to purchase at an agreed fixed valuation.",
      "action": {
        "text": "Draft Lease-Option Contract",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-comodato-cesion-espacio",
      "title": "Gratuitous Space Use / Commodatum Agreement",
      "category": "contratos",
      "tags": [
        "Real Estate",
        "Loan for Use",
        "Tax Agency",
        "Gratuitous"
      ],
      "summary": "Tax-compliant justification of business address without imputed rent or fictitious VAT.",
      "content": "### Commodatum Agreement (Civil Code)\nA formal gratuitous loan for use agreement proving legitimate business address to the Tax Agency without generating imputed rental income.",
      "action": {
        "text": "Draft Commodatum Agreement",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-prestacion-servicios-obra",
      "title": "Master Services Agreement (MSA) & SLA",
      "category": "contratos",
      "tags": [
        "Commercial",
        "Services",
        "SLA",
        "Milestones",
        "Penalties"
      ],
      "summary": "Professional services contract with payment milestones, advance billing, and SLA penalties.",
      "content": "### Master Services Agreement\nStandard commercial agreement for consulting, software development, and technical services with milestone-based invoicing and IP transfer clauses.",
      "action": {
        "text": "Draft Services Contract",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-reconocimiento-deuda",
      "title": "Debt Acknowledgment & Payment Plan",
      "category": "contratos",
      "tags": [
        "Commercial",
        "Debt",
        "Insolvency",
        "Statute of Limitations"
      ],
      "summary": "Statute of limitations interruption, installment schedule, and bad debt tax relief proof.",
      "content": "### Commercial Debt Enforcement\nLegally certifies overdue commercial debt, halts the 5-year statute of limitations (Civil Code art. 1973), and substantiates bad debt tax relief with the Tax Agency.",
      "action": {
        "text": "Draft Debt Acknowledgment",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-plantilla-libre",
      "title": "Custom Professional Contract Template",
      "category": "contratos",
      "tags": [
        "Commercial",
        "Customizable",
        "Clauses"
      ],
      "summary": "Canonical legal framework ready for customized business terms, covenants, and jurisdiction.",
      "content": "### Canonical Contract Structure\nIncludes formal preamble, recitals, custom operational clauses, and express governing law submission.",
      "action": {
        "text": "Create Custom Contract",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-prestamo-frances",
      "title": "French Amortization Schedule Simulator",
      "category": "contratos",
      "tags": [
        "Financial",
        "Amortization",
        "Loan",
        "Interest"
      ],
      "summary": "Constant monthly installment calculation separating principal repayment and deductible interest.",
      "content": "### French Amortization Methodology\nCalculates fixed monthly loan annuities separating deductible interest from principal loan balance reduction.",
      "action": {
        "text": "Calculate Loan Schedule",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-retribucion-flexible",
      "title": "Salary Packaging & Tax Exemption Simulator",
      "category": "contratos",
      "tags": [
        "Financial",
        "Payroll",
        "Income Tax",
        "Exemptions"
      ],
      "summary": "Tax savings and net salary boost calculation through statutory tax-exempt benefits.",
      "content": "### Payroll Tax Savings Simulator\nComputes net take-home salary enhancement by swapping taxable cash for exempt benefits up to the 30% statutory limit.",
      "action": {
        "text": "Open Salary Simulator",
        "view": "contratos"
      }
    },
    {
      "id": "crm-sepa-mandato",
      "title": "SEPA Direct Debit Mandate (B2B & Core)",
      "category": "facturacion",
      "tags": [
        "SEPA",
        "Collections",
        "Banking",
        "Mandate"
      ],
      "summary": "Legal compliance for direct debit bank collections under SEPA Core and B2B rules.",
      "content": "### SEPA Direct Debit Framework\nWritten authorization signed by the debtor allowing the creditor to collect direct debits from their IBAN bank account. B2B mandate waives debtor refund rights.",
      "action": {
        "text": "View CRM Directory",
        "view": "crm"
      }
    },
    {
      "id": "editor-gastos-suplidos",
      "title": "Disbursements & Pass-Through Expenses",
      "category": "facturacion",
      "tags": [
        "Disbursements",
        "Invoices",
        "VAT",
        "Exempt"
      ],
      "summary": "How to invoice expenses paid on behalf of clients without VAT or income tax withholding.",
      "content": "### Pass-Through Disbursements\nPayments made in the client's name and on their behalf (official registry fees, stamp duties). Invoices must be issued in the client's name and are exempt from VAT and tax withholding.",
      "action": {
        "text": "Create Invoice",
        "view": "editor"
      }
    },
    {
      "id": "modelo-100-renta",
      "title": "Form 100 (Personal Income Tax · Annual Tax Return)",
      "category": "fiscal",
      "tags": [
        "Income Tax",
        "Form 100",
        "Tax Return",
        "AEAT",
        "Annual"
      ],
      "summary": "Annual Spanish personal income tax return reconciling earned income, capital gains and withholdings.",
      "content": "### What is Form 100 (Declaración de la Renta)?\n**Form 100** is the official tax return through which Spanish tax residents settle their annual **Personal Income Tax (IRPF)** with the Tax Agency (AEAT).\n\n### Calculation Workflow:\n1. **Earned Income (Rendimientos del Trabajo)**: Wages, state retirement pensions and private pension withdrawals.\n2. **Deductible Expenses (Art. 19 LIRPF)**: Social Security, professional bar dues and unitemized allowance (€2,000).\n3. **Earned Income Reduction (Art. 20 LIRPF)**: Progressive relief for net earned incomes below €19,747.50.\n4. **Personal and Family Minimum Exemption**: Basic living allowance exempt from tax (General: €5,550; >65: €6,700; >75: €8,100).\n5. **Gross Tax Liability (Cuota Íntegra)**: Assessed under the combined progressive state and regional tax scale.\n6. **Tax Deductions**: Charitable donations (80% / 40%), pre-2013 home mortgages, family and regional incentives.\n7. **Final Balance**: If taxes withheld exceed net liability, the result is a **tax refund (+)** from the Tax Agency. If insufficient, a **payment is due (-)**.",
      "action": {
        "text": "Open Income Tax Simulator 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "renta-pension-jubilacion",
      "title": "Taxation of State and Private Retirement Pensions",
      "category": "fiscal",
      "tags": [
        "Pension",
        "Retirement",
        "Income Tax",
        "Social Security",
        "Withholdings"
      ],
      "summary": "Classification of pension income as earned income, filing thresholds and monthly withholding calculations.",
      "content": "### How is a retirement pension taxed in Spain?\nUnder Spanish tax law, state retirement pensions paid by the Social Security administration are treated as **Earned Income (Rendimientos del Trabajo)**, exactly like regular employment wages.\n\n### Filing Obligation Thresholds:\n*   **Single Payer**: If your sole income source is the state pension, the mandatory tax filing threshold is **€22,000 per year**.\n*   **Two or More Payers**: If you receive a state pension and also withdraw from a private pension fund or second payer exceeding €1,500/year, the threshold drops to **€15,876 per year**.",
      "action": {
        "text": "Calculate Income Tax Forecast 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "beneficios-fiscales-mayores-65",
      "title": "Tax Advantages for Individuals Over 65 and 75",
      "category": "fiscal",
      "tags": [
        "Retirement",
        "Over 65",
        "Primary Residence",
        "Annuity",
        "Exemptions"
      ],
      "summary": "Increased personal tax-free allowance, full capital gains tax exemption on primary home sales and annuities.",
      "content": "### Key Tax Relief Provisions for Seniors Over 65:\n\n#### 1. Increased Personal Tax-Free Minimum Allowance\n*   **General (under 65)**: €5,550/year.\n*   **Ages 65 to 74**: Increases to **€6,700/year**.\n*   **Ages 75 and above**: Increases to **€8,100/year**.\n\n#### 2. Primary Residence Capital Gains Exemption (Art. 38.3 LIRPF)\nSeniors aged 65 or older are **100% exempt from personal income tax on capital gains** arising from the sale of their primary residence, **with no reinvestment requirement**.\n\n#### 3. Life Annuity Reinvestment Exemption\nCapital gains from selling secondary residences, shares or investment funds are exempt up to **€240,000** if reinvested in a qualified insured life annuity within 6 months.",
      "action": {
        "text": "View Tax Benefits Panel",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gastos-salud-dependencia",
      "title": "Tax Deductions for Health, Pharmacy and Caregiving",
      "category": "gastos",
      "tags": [
        "Health",
        "Pharmacy",
        "Caregiving",
        "Disability",
        "Regional Deductions"
      ],
      "summary": "Deductible medical and dental expenses, regional sight/hearing relief and care allowances for dependents.",
      "content": "### Healthcare Expenses and Tax Relief:\nWhile federal tax rules offer targeted relief, many Autonomous Communities provide direct tax credits for dental treatment, prescription lenses, home care assistants and disability allowances (Art. 60 LIRPF).",
      "action": {
        "text": "Log Health Expense 💊",
        "view": "gastos"
      }
    },
    {
      "id": "presupuesto-familiar-hogar",
      "title": "Family Budgeting and Household Savings",
      "category": "finanzas",
      "tags": [
        "Household",
        "Budget",
        "Savings",
        "Personal Finance",
        "Emergency Fund"
      ],
      "summary": "The 50/30/20 framework, emergency cash reserves and recurring bill tracking.",
      "content": "### Mastering Household Finances:\n*   **The 50/30/20 Rule**: 50% for essentials (housing, groceries, utilities), 30% for lifestyle and 20% dedicated to savings and debt reduction.\n*   **Emergency Buffer**: Keep 3 to 6 months of living expenses in an accessible, liquid account to absorb unforeseen costs without loans.",
      "action": {
        "text": "Go to Dashboard 🏠",
        "view": "dashboard"
      }
    },
    {
      "id": "deduccion-donaciones-ong",
      "title": "Charitable Donations and Patronage Tax Relief",
      "category": "fiscal",
      "tags": [
        "Charity",
        "Donations",
        "Law 49/2002",
        "Income Tax",
        "Non-Profit"
      ],
      "summary": "Direct 80% tax credit on the first €250 donated and 40% thereafter under Spanish Law 49/2002.",
      "content": "### How Charitable Donations Reduce Your Tax Bill:\nDonations to registered charities, foundations and NGOs under Spanish Law 49/2002 qualify for generous tax credits:\n*   **First €250 donated per calendar year**: **80% direct tax credit** against your personal tax bill (e.g., donating €250 cuts €200 off your taxes).\n*   **Amounts above €250**: **40% tax credit** (rises to **45%** if donating to the same charity for 3 consecutive years).",
      "action": {
        "text": "Simulate Charitable Deductions 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "deduccion-vivienda-habitual",
      "title": "Primary Residence Mortgage and Rental Tax Relief",
      "category": "fiscal",
      "tags": [
        "Housing",
        "Mortgage",
        "Rental",
        "Income Tax",
        "Tax Relief"
      ],
      "summary": "Grandfathered rules for pre-2013 mortgages and regional tax credits for residential tenants.",
      "content": "### Primary Home Tax Benefits:\n*   **Pre-2013 Mortgages**: 15% tax credit on mortgage payments (capital + interest) up to a €9,040 cap (max €1,356/year savings per owner).\n*   **Tenants**: Regional tax credits available for residential rent based on income and age thresholds.",
      "action": {
        "text": "View Tax Benefits Panel",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "minimo-familiar-descendientes",
      "title": "Family Tax Allowances for Children and Dependents",
      "category": "fiscal",
      "tags": [
        "Family",
        "Children",
        "Income Tax",
        "Child Allowance",
        "Maternity"
      ],
      "summary": "Tax-free minimum allowances per child, toddlers under 3 and working mothers tax credits.",
      "content": "### Child Tax Allowances in Spain (Art. 58 LIRPF):\nFor each cohabiting child under 25 earning less than €8,000/year:\n*   **1st child**: €2,400/year.\n*   **2nd child**: €2,700/year.\n*   **3rd child**: €4,000/year.\n*   **4th and subsequent children**: €4,500/year each.\n*   **Under age 3**: Add **€2,800 extra** allowance.\n*   **Maternity Credit**: Up to **€1,200/year** for working mothers with children under 3.",
      "action": {
        "text": "View Household Benefits",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "eficiencia-energetica-vivienda",
      "title": "Home Energy Efficiency Improvement Tax Credits",
      "category": "fiscal",
      "tags": [
        "Housing",
        "Energy",
        "Efficiency",
        "Income Tax",
        "Renovation"
      ],
      "summary": "Tax credits of 20%, 40% and 60% for residential works reducing heating, cooling and non-renewable energy demand.",
      "content": "### Energy Renovation Tax Credits:\n*   **20% Tax Credit**: For works reducing heating/cooling demand by at least 7% (max €1,000 credit).\n*   **40% Tax Credit**: For works cutting non-renewable primary energy by 30% or reaching an 'A'/'B' rating (max €3,000 credit).\n*   **60% Tax Credit**: For comprehensive building envelope retrofits (up to €9,000 credit over 4 years).\n*   *Prerequisite*: Pre-works and post-works Energy Performance Certificates (EPC).",
      "action": {
        "text": "View Household Benefits",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gestion-saldo-inicial-patrimonio",
      "title": "Starting Balance, Liquidity and Net Worth",
      "category": "finanzas",
      "tags": [
        "Starting Balance",
        "Liquidity",
        "Net Worth",
        "Banking",
        "Cash Flow"
      ],
      "summary": "Setting your initial available bank balance to track accurate cash flow and overall net worth.",
      "content": "### Starting Balance in AUTOGEST:\nAllows you to anchor your personal or retirement dashboard to your real liquid funds from day one, recalculating available cash dynamically with every recorded transaction.",
      "action": {
        "text": "View Assets & Net Worth",
        "view": "patrimonio"
      }
    },
    {
      "id": "libros-registro-oficiales-aeat",
      "title": "Official Tax Agency Record Books (Order HAC/773/2019)",
      "category": "fiscal",
      "tags": [
        "AEAT",
        "Record Books",
        "HAC/773/2019",
        "Excel",
        "Audit"
      ],
      "summary": "Mandatory standardized format for Personal Income Tax and VAT record books under Tax Agency Order HAC/773/2019.",
      "content": "### What are AEAT Official Record Books?\n**Order HAC/773/2019** of the Spanish Ministry of Finance regulates the mandatory standardized spreadsheet (Excel XLSX) format required for taxpayers keeping Personal Income Tax (PIT) and VAT records.\n\n### Mandatory Standardized Sheets:\n*   **Sheet 1: Income and Issued Invoices Record Book**: Records all sales invoices, professional income, or rental revenue, including payer Tax ID, tax base, VAT rate, tax amount, and withheld PIT.\n*   **Sheet 2: Expenses and Received Invoices Record Book**: Details all purchases and expense invoices, detailing deductible business expenses, utilities, social security contributions, insurance, and property tax, segregating deductible input VAT from PIT deductible expense.\n*   **Sheet 3: Investment Goods and Depreciation Record Book**: Details allocated assets (leased properties, renovations, equipment, vehicles, computer hardware), stating acquisition value, startup date, annual depreciation, and accumulated depreciation.\n\n### Legal Validity in Tax Inspections:\nThe Excel file generated by AUTOGEST 100% meets the design requirements and official columns of the Tax Agency. The Excel file generated by AUTOGEST strictly complies with the field structure, coding, and standardized columns of Order HAC/773/2019, facilitating direct export and submission in electronic format upon any accounting inquiry from the Tax Agency.",
      "action": {
        "text": "Download Official Record Books",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "rendimientos-capital-inmobiliario",
      "title": "Real Estate Capital Income (Rental Property)",
      "category": "fiscal",
      "tags": [
        "Rental",
        "Real Estate",
        "PIT",
        "Deductible Expenses",
        "3% Depreciation"
      ],
      "summary": "Taxation of rental income under Personal Income Tax, deductible expenses, and calculation of legal 3% depreciation.",
      "content": "### What is Real Estate Capital Income?\nIt encompasses gross income derived from the lease or assignment of urban or rustic real estate (housing, commercial premises, parking spots, storage units), provided leasing is not conducted as an active business activity (without a full-time hired employee).\n\n### Tax-Deductible Expenses (Art. 23 Spanish PIT Law):\nTo calculate net income, the Tax Agency allows deducting all necessary expenses incurred to obtain rental revenue:\n*   **Interest and Financing Expenses**: Mortgage or loan interest used to purchase or improve the property.\n*   **Local Taxes and Levies**: Property tax (IBI), waste disposal, and sewer rates.\n*   **HOA / Community Fees**: Ordinary community fees and building maintenance assessments borne by the landlord.\n*   **Insurance**: Homeowners, multi-risk, third-party liability, and rent default insurance policies.\n*   **Repairs and Maintenance**: Painting, installation servicing, or replacement of deteriorated fixtures (capped at total annual rental income).\n*   **Utilities**: Electricity, water, gas, and internet paid directly by the landlord.\n*   **Property Depreciation (3% per year)**: Deduction for building wear and tear, calculated as **3% of the higher value** between actual acquisition cost (excluding land) and cadastral construction value.\n\n### Reduction for Primary Residence Rental:\nIf leased as the tenant's primary permanent home, net positive income benefits from a statutory 50% reduction (up to 60%-90% in designated high-demand rental market zones).",
      "action": {
        "text": "View Simulator & Tax Forms",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "paquete-gestoria-zip",
      "title": "Comprehensive Accounting Package for Advisors (.ZIP)",
      "category": "fiscal",
      "tags": [
        "Accountant",
        "Advisor",
        "ZIP",
        "Export",
        "Audit"
      ],
      "summary": "All-in-one compressed archive with official AEAT books, invoice PDFs, scanned receipts, and executive tax summaries.",
      "content": "### What does the AUTOGEST Tax Advisor Package include?\nThe exporter generates a single comprehensive `.zip` archive organized neatly into folders with one click:\n\n*   **AEAT Official Record Book (XLSX)**: Standardized spreadsheet at the root meeting Order HAC/773/2019 specifications.\n*   **Folder `/Facturas_e_Ingresos_PDF/`**: All issued invoice PDFs and quarterly/annual revenue documents with sequential numbering.\n*   **Folder `/Gastos_y_Recibos/`**: All images, PDFs, purchase receipts, insurance policies, local taxes, accompanied by an **audit sheet (.txt)** for each expense item.\n*   **Tax Summary (.txt)**: Executive briefing with tax settlement calculations for applicable forms (303, 130, 111, 115, or Personal Income Tax return Form 100).\n\n### Benefits:\nAvoids manual omissions, guarantees that no deductible expense goes unrecorded, and gives full audit traceability between invoices and documentary support.",
      "action": {
        "text": "Export Advisor Package",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "albaranes-entrega-firma",
      "title": "Delivery Notes and Touch Signature",
      "category": "facturacion",
      "tags": [
        "Delivery Note",
        "Signature",
        "Invoicing",
        "Commercial",
        "Legal"
      ],
      "summary": "Nature of delivery notes, evidentiary value of signed deliveries, and consolidated billing without premature tax accrual.",
      "content": "### What is a Delivery Note / Waybill?\nA **delivery note** (or work report) is a commercial document certifying the physical delivery of goods or effective performance of a service.\n\n### Key Differences from Invoices:\n*   **No Tax Accrual**: A delivery note **does NOT trigger VAT or PIT withholding**. It is not declared in Form 303 or recorded in official VAT record books.\n*   **Independent Series**: AUTOGEST issues them under the dedicated `ALB-YYYY-XXX` series to protect the strict sequential numbering of legal invoices.\n\n### Legal Evidentiary Value of On-Screen Touch Signature:\nIn dispute or non-payment scenarios, an invoice alone does not prove completion or acceptance. A delivery note **digitally signed on screen** by the client constitutes a valuable initial written evidence under Article 812.1.2 of the Spanish Civil Procedure Act to prove effective delivery in debt recovery or order for payment proceedings, significantly strengthening the creditor's position compared to unilateral invoices.\n\n### 1-Click Consolidated Invoicing:\nYou can issue daily or weekly delivery notes to a client and group them at month-end to generate **a single consolidated legal invoice**, marking delivery notes as billed to avoid duplicates.",
      "action": {
        "text": "Create New Delivery Note",
        "view": "albaran"
      }
    },
    {
      "id": "modelo-347",
      "title": "Form 347 (Third-Party Transactions > €3,005.06)",
      "category": "fiscal",
      "tags": [
        "347",
        "AEAT",
        "Annual",
        "Informational",
        "Clients",
        "Suppliers"
      ],
      "summary": "Mandatory annual informational declaration of customers and vendors exceeding €3,005.06 in the calendar year.",
      "content": "### What is Form 347?\n**Form 347** is an annual informational return filed with the Spanish Tax Agency reporting all business transactions with any client or supplier whose cumulative volume in the calendar year exceeds **€3,005.06 (VAT included)**.\n\n### Essential Rules:\n1.  **Mass Data Cross-Check**: No tax payment is due. Its purpose is allowing the AEAT to cross-match what you report having sold against what your client reports having purchased.\n2.  **Quarterly Breakdown by Accrual**: Transaction totals must be computed broken down by the calendar quarter in which the transaction took place.\n3.  **Filing Deadline**: Filed annually during the month of **February**.\n\n### Operations Excluded from Form 347:\n*   Invoices subject to **PIT withholding** (already declared in Forms 111 and 190).\n*   Real estate leases subject to withholding (already declared in Forms 115 and 180).\n*   Intra-EU transactions declared in Form 349 or exports outside the EU.\n\n### 347 Reconciliation in AUTOGEST CRM:\nAUTOGEST monitors billing automatically. If you exceed €3,005.06 with a third party, it highlights the `Mod. 347` badge in their CRM card and gives a **1-click quarterly breakdown** to reconcile figures with your client or supplier before filing.",
      "action": {
        "text": "View CRM Directory (Clients & Suppliers)",
        "view": "crm"
      }
    },
    {
      "id": "facturas-rectificativas",
      "title": "Corrective Invoices and Cancellations (R Series)",
      "category": "facturacion",
      "tags": [
        "Corrective",
        "Cancellation",
        "Credit Note",
        "Series",
        "Anti-Fraud Law"
      ],
      "summary": "How to legally rectify or cancel issued invoices without infringing Anti-Fraud legislation.",
      "content": "### Is it permitted to delete an Issued Invoice?\n**ABSOLUTELY NOT.** Spanish Law 11/2021 on Tax Fraud Prevention and RD 1007/2023 (VeriFactu) explicitly prohibit deleting or tampering with already issued invoices. Gaps or sequential jumps can trigger fines of up to €50,000.\n\n### How to cancel or correct: The Corrective Invoice:\nAny modification to the taxable base, data error, or return cancellation must be formally documented:\n1.  **Dedicated Independent Series**: Must be issued under a separate series (in AUTOGEST, series `R-YYYY-XXX`).\n2.  **Original Invoice Reference**: Mentioning the invoice number and date of the original rectified document is mandatory.\n3.  **Reason for Rectification**: Detail the explicit reason (full cancellation, tax rate correction, return refund, or insolvency).\n\n### Types of Rectification:\n*   **By Difference (Credit Note)**: Adjusts the taxable base by the difference amount (negative if minorating or fully cancelling).\n*   **By Substitution**: Completely replaces the previous invoice content setting the definitive correct figures.",
      "action": {
        "text": "View Invoices History",
        "view": "historial"
      }
    },
    {
      "id": "cnae-vs-iae",
      "title": "CNAE Code vs IAE Heading: Key Differences",
      "category": "fiscal",
      "tags": [
        "CNAE",
        "IAE",
        "Census",
        "Kit Digital",
        "Social Security",
        "Tax Agency"
      ],
      "summary": "Difference between tax heading (IAE) and labor/statistical classification (CNAE), crucial for Digital Kit grants.",
      "content": "### The Confusion between CNAE and IAE\nBoth codes classify economic activities, but belong to distinct bodies with separate legal impacts:\n\n### 1. IAE Heading (Spanish Tax Agency · AEAT):\n*   **Body**: Spanish Tax Agency (Forms 036 / 037).\n*   **Scope**: Fiscal and tax.\n*   **Effects**: Determines whether you operate as an independent professional (with PIT withholding on B2B invoices) or a business activity, and whether Form 130 is mandatory.\n\n### 2. CNAE Code (Social Security · TGSS and INE):\n*   **Body**: General Social Security Treasury and National Statistics Institute.\n*   **Scope**: Labor, statistics, and occupational risk prevention.\n*   **Effects**: Dictates contribution rates for occupational accidents and occupational diseases (AT/EP).\n\n### Why is CNAE requested in grants such as Kit Digital?\nPublic calls for state and European subsidies (Next Generation EU, Kit Digital, ENISA, CDTI) use the official 4-digit **CNAE-2009** classification to delimit eligible activity sectors.\n*   You can set both codes in your AUTOGEST profile to let the Opportunities Inbox match grants matching your exact activity.",
      "action": {
        "text": "View Profile & Census Card",
        "view": "configuracion"
      }
    },
    {
      "id": "bizum-cobro-facturas",
      "title": "Instant Payments with Bizum QR on Invoices",
      "category": "facturacion",
      "tags": [
        "Bizum",
        "Payments",
        "Collections",
        "Instant"
      ],
      "summary": "How to integrate instant Bizum payments into your invoices and their tax treatment under the Spanish Tax Agency.",
      "content": "### Instant Collection on Invoices and Estimates:\nShortening payment cycles is essential for cash flow. In AUTOGEST you can link your business phone to offer direct payments with **Bizum**:\n*   **Dynamic QR Code in PDF**: When issuing or previewing an invoice, a QR code renders with your phone number, exact amount, and invoice number as the payment reference.\n*   **Quick Copy Toolbar**: Copy structured payment details in a single click to paste into WhatsApp or an email to your client.\n\n### Tax Treatment of Bizum Revenue:\nThere is a common misconception that Bizum transfers leave no tax footprint:\n1.  **Same Status as a Bank Wire**: Any payment received via Bizum for professional services must be billed and included in quarterly tax returns.\n2.  **Mandatory Bank Reporting**: Financial institutions are legally required to report periodic or repeated inflows on accounts linked to individuals conducting economic activities to the AEAT.",
      "action": {
        "text": "Configure Bizum in Settings",
        "view": "configuracion"
      }
    },
    {
      "id": "test-deducibilidad-aeat",
      "title": "Tax Agency Expense Deductibility Test (VAT & PIT)",
      "category": "gastos",
      "tags": [
        "Deductibility",
        "TEAC",
        "Expenses",
        "Inspection",
        "PIT",
        "VAT"
      ],
      "summary": "Case law criteria from tax courts to safeguard deductions for purchases, supplies, and operating expenses.",
      "content": "### Why does the Tax Agency reject expenses in audits?\nTo qualify as deductible under Personal Income Tax or VAT, an expense must clear conditions established by the **Spanish PIT Law (Art. 30)**, **VAT Law (Art. 95)**, and consolidated **TEAC** jurisprudence.\n\n### The AUTOGEST Deductibility Traffic Light:\nWhen logging an expense, click *«Is this expense deductible? (AEAT Test)»* to verify its legal standing:\n\n1.  **Green (100% Deductible)**: \n    *   Expenses backed by full invoice in your name, paid by card or wire transfer, directly necessary for business operations (supplies, software, social security quotas, professional insurance).\n2.  **Amber (Partial Deduction Fixed by Law)**:\n    *   **Passenger cars**: Legal presumption of 50% for VAT and 0% for PIT (except commercial, transport, or driving school vehicles with 100% allocation).\n    *   **Home office utilities**: 30% applied to the ratio of designated home workspace declared on Form 036.\n3.  **Red (High Audit Penalty Risk)**:\n    *   Personal expenses, everyday clothing, weekend meals without proof of business meeting, or simple receipts without Tax ID.",
      "action": {
        "text": "Try Test in Expenses Form",
        "view": "gastos"
      }
    },
    {
      "id": "modelos-111-115",
      "title": "Forms 111 and 115 (Quarterly Withholdings)",
      "category": "fiscal",
      "tags": [
        "111",
        "115",
        "Withholdings",
        "Rent",
        "Payroll",
        "AEAT"
      ],
      "summary": "Mandatory quarterly forms if you have payroll, hire self-employed professionals, or lease office/premises.",
      "content": "### The Self-Employed as Delegated Tax Collector:\nWhen you pay employee payroll, hire independent contractors, or pay rent on your business premises, the law mandates withholding a percentage of their compensation and paying it directly to the Tax Agency:\n\n### 1. Form 111 (Payroll and Professional Invoices):\n*   **Who must file?**: Any self-employed individual or company paying payroll to employees or receiving professional invoices bearing PIT withholding (15% or 7%).\n*   **What is declared?**: The aggregate sum of all withholdings retained during the calendar quarter.\n*   **Annual Summary**: Form 190 (filed in January).\n\n### 2. Form 115 (Urban Real Estate Lease Withholding):\n*   **Who must file?**: Anyone leasing commercial premises, an office, warehouse, or workspace for business operations.\n*   **What is declared?**: The **19%** withholding that must be deducted from the monthly rental price payable to the landlord.\n*   **Exceptions**: If annual rent does not exceed €900 or if the landlord provides an IAE tax exemption certificate.\n*   **Annual Summary**: Form 180 (filed in January).\n\n### Filing Deadlines:\nFirst 20 calendar days of April (Q1), July (Q2), October (Q3), and January (Q4). *Direct debit deadline: up to day 15.*",
      "action": {
        "text": "View Tax Drafts",
        "view": "contabilidad"
      }
    },
    {
      "id": "tarifa-hora-minima-viable",
      "title": "Minimum Viable Hourly Rate Calculator & Margin Guardrail",
      "category": "fiscal",
      "tags": [
        "Hourly Rate",
        "Pricing",
        "Fixed Costs",
        "Self-Employed",
        "Margin",
        "Unit Economics"
      ],
      "summary": "How to calculate your true minimum hourly rate factoring fixed overhead, PIT reserve, and Social Security, plus live margin protection in quotes.",
      "content": "### Why do most freelancers price services at a loss?\nDividing desired salary by 160 monthly hours overlooks critical overhead:\n1.  **Non-billable hours (35-40%)**: Out of a 40h workweek, only 22-26h are billable. The rest goes to sales, admin, and bookkeeping.\n2.  **Actual productive weeks (46 weeks)**: Excluding vacation, holidays, and sick days, only 46 billable weeks exist per year.\n3.  **Fixed costs & Tax reserves**: Social security quotas, utilities, software, and PIT reserves must be absorbed by billable hours.\n\n### The Two Financial Thresholds:\n*   **Survival Rate (Break-Even)**: Fixed overhead + Social Security divided by billable hours. Zero salary included.\n*   **Recommended Minimum Viable Rate**: Incorporates your **target net take-home pay** and PIT withholding.\n\n### AUTOGEST Margin Guardrail:\n*   **[ ⏱️ + Labor / Hours ] Button**: Injects hourly service lines matching your configured base rate.\n*   **Live Guardrail Banner**: Warns instantly if line rates fall below survival or viability thresholds, offering a **1-click auto-correction**.",
      "action": {
        "text": "Open Hourly Rate Calculator",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "autonomo-vs-sociedad-sl",
      "title": "Self-Employed vs. Limited Company (SL / SLP) Diagnostics",
      "category": "fiscal",
      "tags": [
        "Freelance",
        "Sole Trader",
        "LLC",
        "Transition",
        "Corporate Tax",
        "PIT",
        "Related Parties"
      ],
      "summary": "Economic, legal, and tax criteria to determine when to transition from sole trader to a limited company safely.",
      "content": "### When should you transition from Sole Trader to a Limited Company (SL)?\nThe decision depends on profitability, reinvestment, and asset protection:\n\n### 1. The Fiscal Profitability Threshold (€40,000 - €60,000 Net Profit):\n*   **Personal Income Tax (PIT)**: Progressive tax scaling up to 47%.\n*   **Corporate Income Tax (CIT)**: Flat rate of **25%** (or **15% for newly incorporated companies**).\n*   **The Golden Rule**: An SL saves taxes **only if profit is retained or reinvested in company operations**. Extracting 100% via salary or dividends triggers personal income tax regardless.\n\n### 2. Liability Protection:\nSole traders face unlimited personal liability. A limited company rings-fences risk to corporate share capital.\n\n### 3. Connected Transactions & Professional Companies:\nTax authorities require market-rate partner compensation (minimum 75% profit rule) if the company lacks independent staff or equipment.\n\n### AUTOGEST Profile Evolution Assistant:\nUse `🔄 Change / Evolve Profile` in Settings to create a new corporate entity **cloning clients, vendors, and catalog** while keeping personal history intact.",
      "action": {
        "text": "View Diagnostics in Simulator",
        "view": "fiscal-planificador"
      }
    },
    {
      "id": "deduccion-maternidad-familias",
      "title": "Maternity and Family Tax Deduction (Art. 81 Spanish PIT Law)",
      "category": "fiscal",
      "tags": [
        "Maternity",
        "Family",
        "PIT",
        "Deduction",
        "Social Security",
        "Daycare"
      ],
      "summary": "Tax credit of up to €1,200/year per child under 3, daycare expense allowances, and social security quota discounts for self-employed mothers.",
      "content": "### What is the Maternity Tax Credit?\nUnder **Article 81 of the Spanish PIT Law**, working mothers are entitled to a direct tax reduction of up to **€1,200 annually (€100/month)** for each child under 3 years of age.\n\n### Requirements & Advance Payment:\n*   Applies to self-employed mothers active in the RETA system conducting economic activity.\n*   Can be collected via advance monthly bank transfer of €100 (Form 140) or claimed on the annual tax return (Form 100).\n\n### Daycare & Custody Bonus (Up to €1,000 Extra):\nAn additional tax deduction of up to **€1,000/year** applies for payments made to authorized preschools and childcare centers.\n\n### Self-Employed Social Security Quota Relief:\nMothers returning to self-employment within 2 years of maternity leave benefit from a **reduced flat fee of €80/month** for 24 months.",
      "action": {
        "text": "View Family Details in Settings",
        "view": "configuracion"
      }
    },
    {
      "id": "minimo-ascendientes-dependientes",
      "title": "Elderly & Dependent Ascendants Tax Allowance (Art. 59 Spanish PIT)",
      "category": "fiscal",
      "tags": [
        "Ascendants",
        "Elderly",
        "Dependency",
        "PIT",
        "Tax Allowance",
        "Parents"
      ],
      "summary": "Tax Agency conditions to claim €1,150 to €2,550 annual income deductions for cohabiting parents or grandparents over 65 or disabled.",
      "content": "### What is the Ascendants Tax Allowance?\nUnder **Article 59 of the Spanish PIT Law**, taxpayers supporting cohabiting elderly or disabled parents/grandparents reduce their taxable base:\n\n### Allowance Amounts:\n*   **Over 65 years (or disability ≥33%)**: **€1,150 annually**.\n*   **Over 75 years**: Adds **€1,400 extra**, totaling **€2,550 annually** per ascendant.\n\n### Tax Agency Eligibility Rules:\n1.  **Cohabitation**: Must live with the taxpayer for at least **6 months during the year**.\n2.  **Income Cap (€8,000/year)**: The ascendant must not receive annual income exceeding **€8,000** (exempt pensions excluded).",
      "action": {
        "text": "View Profile & Family",
        "view": "configuracion"
      }
    },
    {
      "id": "modelo-309",
      "title": "Form 309 (Non-Periodic VAT)",
      "category": "fiscal",
      "tags": [
        "VAT",
        "EU",
        "Exempt"
      ],
      "summary": "Non-periodic VAT self-assessment for EU/reverse-charge purchases by Form 303 exempt profiles.",
      "content": "### When is Form 309 required?\nTaxpayers under **Equivalence Surcharge**, **Agricultural REAGP**, or **VAT-exempt activities** do not file Form 303, yet must declare and pay VAT on **intra-EU services (Google/Meta/SaaS)** or reverse-charge purchases using **Form 309**.\n\n*   **Deadline**: Apr 1–20, Jul 1–20, Oct 1–20, and Jan 1–30.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-200",
      "title": "Form 200 (Corporate Income Tax)",
      "category": "fiscal",
      "tags": [
        "IS",
        "Corporate",
        "Law 7/2024"
      ],
      "summary": "Annual Corporate Tax return with 2026 progressive micro-SME brackets.",
      "content": "### What is Form 200?\nThe annual **Corporate Tax (IS)** return filed between **July 1 and 25**.\n\n### 2026 Statutory Brackets (Law 7/2024):\n*   **Micro-enterprises (<€1M turnover)**: **19%** up to €50,000, **21%** excess.\n*   **SMEs / ERD (<€10M)**: **24%**.\n*   **Newly created entities**: **15%**.\n*   **General**: **25%**.\n\nDeduct tax loss carryforwards (BINs), withholdings, and Form 202 advance payments.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-202",
      "title": "Form 202 (Corporate Tax Installments)",
      "category": "fiscal",
      "tags": [
        "IS",
        "Corporate",
        "202"
      ],
      "summary": "Corporate Tax payments on account in April, October and December.",
      "content": "### Form 202 Installment Schedule\nFiled on **1–20 April (1P)**, **1–20 October (2P)** and **1–20 December (3P)** via **Art. 40.2 (18% of prior Form 200 box 599)** or **Art. 40.3 (YTD tax base)**.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-123-193",
      "title": "Forms 123 & 193 (19% Capital Withholding)",
      "category": "fiscal",
      "tags": [
        "123",
        "193",
        "Dividends"
      ],
      "summary": "Quarterly 19% withholding on dividends/intercompany loan interest plus January summary.",
      "content": "### Scope\nWhen distributing **dividends** or paying **shareholder loan interest**:\n*   **Form 123 (Quarterly)**: Pay the **19%** withholding.\n*   **Form 193 (Annual)**: January recipient summary.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-131",
      "title": "Form 131 (Flat-Rate Objective IRPF / Modules)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Modules",
        "131"
      ],
      "summary": "Quarterly PIT advance for simplified module-assessed businesses.",
      "content": "### How Form 131 Works\nQuarterly rate applies to fixed AEAT module yield: **2%** (0 staff), **3%** (1 employee), **4%** (2+ employees), or **2%** of gross quarterly farm/fishing revenue.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-369",
      "title": "Form 369 (EU One-Stop Shop · OSS)",
      "category": "fiscal",
      "tags": [
        "VAT",
        "OSS",
        "E-commerce",
        "369"
      ],
      "summary": "Centralized EU B2C VAT declaration by destination Member State.",
      "content": "### How OSS Works\nOnce EU B2C sales exceed **€10,000/year**, VAT is charged at the customer's EU Member State rate and filed via **Form 369** (reported informatively in Form 303 box 123 without doubling national VAT).",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-184",
      "title": "Form 184 (Income Attribution Entities · CB/SC)",
      "category": "fiscal",
      "tags": [
        "CB",
        "184",
        "Attribution"
      ],
      "summary": "Annual allocation of partnership net yield and withholdings to each partner.",
      "content": "### CB Taxation\nThe entity files **Form 303** VAT directly, while passing net income and withholdings to partners by ownership percentage each January via **Form 184**.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-reagp",
      "title": "REAGP (Agriculture, Livestock & Fishing VAT Regime)",
      "category": "fiscal",
      "tags": [
        "REAGP",
        "Farming",
        "VAT"
      ],
      "summary": "Form 303 exemption with flat +12% or +10.5% compensation on farm receipts.",
      "content": "### Key Rules\nExempt from Form 303; input VAT becomes an IRPF deductible expense. Receive **+12%** (crops/forestry) or **+10.5%** (livestock/fishing) flat compensation; file **Form 309** for EU/reverse-charge services.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "colectivo-artistas",
      "title": "Artists & Cultural Professionals (RDL 1/2023 & Law 7/2024)",
      "category": "fiscal",
      "tags": [
        "Artists",
        "PIT",
        "Law 7/2024"
      ],
      "summary": "Form 130 exemption, 2% short-contract withholding, and 30% irregular-income reduction.",
      "content": "### Special Rules\nExempt from Form 130 if prior-year >70% of income was withheld; eligible for **2%** withholding on <1-year contracts and **30% Law 7/2024 reduction** on excess over **130% of prior 3-year average** (capped at **€150,000**).",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-marinos-mineria",
      "title": "Seafarers (RETM) & Mining Reduction Coefficients",
      "category": "fiscal",
      "tags": [
        "RETM",
        "Mining",
        "Social Security"
      ],
      "summary": "ISM group base reductions at 31.5% (2026 MEI) and mining retirement age coefficients.",
      "content": "### Special Social Security Rules\n*   **RETM / ISM**: Base reduction by vessel/tonnage group (Group 1 full; 2A -1/3; 2B -50%; 3 -2/3) at **31.5%** in 2026.\n*   **Mining (RD 2366/1984)**: Age reduction coefficients for early retirement without pension penalty.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "cripto-fiscalidad-fifo",
      "title": "Crypto Taxation in Spain (FIFO, Swaps & Airdrops)",
      "category": "fiscal",
      "tags": [
        "Crypto",
        "FIFO",
        "Airdrops"
      ],
      "summary": "Mandatory FIFO accounting, taxable token swaps, 2-month wash-sale rule, and general-base airdrops.",
      "content": "### Key Rules\n*   **FIFO (Art. 37.2 LIRPF)** applies globally across exchanges.\n*   **Crypto-to-crypto swaps** trigger **Savings Base** tax (19%–**30%**).\n*   Losses are deferred if repurchased within **2 months**.\n*   **Airdrops/staking** go to the **General Base** upon receipt.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "juego-poker-irpf",
      "title": "Online Gaming & Poker Taxation (IRPF)",
      "category": "fiscal",
      "tags": [
        "Poker",
        "Gaming",
        "PIT"
      ],
      "summary": "Positive annual net wins taxed in General Base; net annual losses non-deductible.",
      "content": "### Spanish PIT Rule (Art. 33.5.d LIRPF)\nNet annual positive gambling wins are added to the **General Base**; net annual losses yield **€0** and cannot offset other income or future years.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelos-721-720",
      "title": "Forms 721 & 720 (Foreign Crypto & Assets >€50,000)",
      "category": "fiscal",
      "tags": [
        "721",
        "720",
        "Foreign Assets"
      ],
      "summary": "Annual Jan–Mar disclosures for foreign crypto exchanges (Dec 31) and foreign bank/stock/property blocks.",
      "content": "### Thresholds & Rules (Jan 1 – Mar 31)\n*   **Form 721**: Foreign crypto custody >**€50,000 on Dec 31**.\n*   **Form 720**: 3 separate >**€50,000** buckets (bank accounts use max of Dec 31 or Q4 average; securities use Dec 31; real estate uses cost). Refile only on >**€20,000** variation.",
      "action": {
        "text": "Open AEAT Tax Hub",
        "view": "contabilidad"
      }
    },
    {
      "id": "guia-editor-documentos",
      "title": "Step-by-Step Guide: Create Quotes & Invoices (Line Items, Sub-items & Live Totals)",
      "category": "guia",
      "tags": ["Guide", "Editor", "Quotes", "Invoices", "Line Items", "Live Summary"],
      "summary": "Master the 4-tab document editor: add line items, multi-VAT chapters, hourly labor, and check totals live without switching tabs.",
      "content": "### How to create any commercial or tax document\n1. **Select document type in Details**: Choose **Quote**, **Delivery Note**, or **Invoice** at the top. Sequential series are generated automatically, and CRM autocomplete fills Tax ID and address in 1 click.\n2. **Add items, labor or catalog entries in Line Items**: Tap **Next: Line Items & Prices**. Add standalone rows, tap **⏱️ + Labor** (using your Viable Hourly Rate), or pick saved products via **+ Catalog**.\n3. **Break down chapters with Sub-items**: Click **Sub-item** on a row to nest multiple components (e.g., 21% materials and 10% reduced-rate labor). Drag the **≡** handle to reorder lines.\n4. **Track totals live on screen**: Check Base, VAT, IRPF withholding, and Final Total directly in the **Live Summary** box below your rows (switch between **📌 Floating** sticky mode and **📄 Inline** bottom mode anytime).\n5. **Set Payment terms & Save in Summary**: Configure deposit %, IBAN, or Bizum QR in **Payment**, then preview and save your PDF in **Summary**.\n\n> 💡 Tip: Saving an invoice seals it locally with SHA-256 hash chaining for anti-fraud VeriFactu/SIF traceability.",
      "action": { "text": "Open Document Editor", "view": "editor" }
    },
    {
      "id": "guia-ciclo-presupuesto-anticipo-factura",
      "title": "Step-by-Step Guide: From Quote to Final Invoice with Deposits & Down Payments",
      "category": "guia",
      "tags": ["Guide", "Quote", "Deposit", "Advance Payment", "Convert"],
      "summary": "Collect upfront deposits before starting work and issue a final invoice that automatically deducts previously paid amounts.",
      "content": "### Complete Quote-to-Cash Workflow\n1. **Mark Quote as Accepted**: Open **Sales → History**, find the approved quote, and switch its status to **Accepted**. This unlocks **💰 Record Deposit / Advance** and **Convert to Invoice**.\n2. **Pick the right deposit mode**:\n* **Issue Official Advance Invoice (Tax Recommended)**: Generates a compliant invoice allocating proportional VAT and withholding to the current quarter.\n* **Treasury Payment Note (No separate invoice)**: Records an internal cash payment against the quote so full taxes are invoiced upon completion.\n3. **Issue the Final Invoice**: Once completed, click **Convert to Invoice**. AUTOGEST automatically deducts all prior advance invoices or treasury deposits from the remaining balance due.\n\n> ⚠️ Important: When an upfront deposit is collected in a different tax quarter than final delivery, tax rules require issuing an official Advance Invoice on the payment date.",
      "action": { "text": "Go to Quotes History", "view": "historial" }
    },
    {
      "id": "guia-albaranes-firma-agrupacion",
      "title": "Step-by-Step Guide: Delivery Notes with Touch Signature & Batch Monthly Invoicing",
      "category": "guia",
      "tags": ["Guide", "Delivery Note", "Signature", "Batch", "Invoicing"],
      "summary": "Capture on-screen client signatures upon goods delivery and merge multiple pending delivery notes into one monthly invoice.",
      "content": "### From physical delivery to consolidated monthly billing\n1. **Create a Delivery Note**: Tap **+ Delivery Note**, pick client and date, and list delivered items or services (delivery notes carry no tax liability until invoiced).\n2. **Capture client signature on screen**: Open the **Summary & Export** tab to reveal the **Client Acceptance Signature** pad. Have the recipient sign directly on screen and save their name/ID.\n3. **Select notes for batch billing**: In **Sales → History**, filter by **Delivery Notes**. Every pending note shows a selection checkbox.\n4. **Merge into one invoice**: Check all pending notes from the same client and tap **Invoice Selected Notes**. All lines merge into a single invoice and the notes turn **Invoiced**.\n\n> 💡 Tip: Check the client selection carefully—only delivery notes from the same customer should be consolidated into one invoice.",
      "action": { "text": "Create Delivery Note", "view": "albaran" }
    },
    {
      "id": "guia-anular-corregir-factura-sif",
      "title": "Step-by-Step Guide: Void or Correct a Sealed Invoice (R- Series & VeriFactu)",
      "category": "guia",
      "tags": ["Guide", "Credit Note", "Corrective", "Void", "SIF", "VeriFactu"],
      "summary": "Why emitted invoices cannot be deleted under anti-fraud regulations and how to void or amend them legally in 1 click using R- Series.",
      "content": "### Legal immutability without headaches\n1. **Why Delete is disabled on Invoices**: Under Spanish Anti-Fraud Law (RD 1007/2023 SIF), issued invoices are cryptographically chained (**SHA-256**). Deleting a row would break sequential numbering.\n2. **Open the invoice options in History**: Go to **Sales → History**, open options (**⋮**) on the invoice, and tap **Void / Correct (R)**.\n3. **Choose Full Void or Partial Correction**:\n* **1-Click Full Annulment**: Issues an offsetting **R- Series** corrective invoice with exact negative amounts, bringing net balance to **€0.00** and reversing VAT/IRPF in tax drafts.\n* **Adjust Amounts in Editor**: Opens a pre-linked **R- Series** draft referencing the original invoice number and reason.\n\n> 💡 Tip: After voiding an erroneous invoice with an R- document, simply issue a new ordinary invoice with the next sequential number.",
      "action": { "text": "Go to Invoice History", "view": "historial" }
    },
    {
      "id": "guia-recuperar-iva-impagados",
      "title": "Step-by-Step Guide: Recover Unpaid Invoice VAT (Bad Debt Art. 80.Four)",
      "category": "guia",
      "tags": ["Guide", "Bad Debt", "Unpaid", "VAT Recovery", "Art 80"],
      "summary": "Use AUTOGEST's automated assistant to reclaim VAT already paid to the Tax Agency on invoices overdue for more than 6 months.",
      "content": "### Stop losing out-of-pocket VAT on unpaid bills\n1. **Wait the statutory 6-month period**: For freelancers and SMBs (< €6.01M turnover), taxable base adjustment opens **6 months** after the accrual date (with a 3-month window to act).\n2. **Spot eligible invoices automatically**: Pending invoices with VAT older than 180 days display a red **Unpaid +6 months** badge and a green **Recover VAT (Art. 80)** button in **History**.\n3. **Issue the bad-debt corrective invoice**: Click the button so AUTOGEST generates the Art. 80.Four corrective invoice, reducing VAT payable in your upcoming **Form 303**.\n4. **Send formal notice & notify AEAT**: Issue a formal payment demand (e.g., certified notice/burofax) and submit the modification to the Tax Agency within 1 month.\n\n> ⚠️ Note: Your customer still owes you the net base amount; this process only reclaims the VAT fraction you advanced.",
      "action": { "text": "Check Overdue Invoices", "view": "historial" }
    },
    {
      "id": "guia-gastos-deducibles-mixtos",
      "title": "Step-by-Step Guide: Mixed Home (30%), Vehicle (50%), Meals & Asset Depreciation",
      "category": "guia",
      "tags": ["Guide", "Expenses", "Home Office 30%", "Vehicle 50%", "Depreciation"],
      "summary": "Set up business assets once in Settings so AUTOGEST automatically applies statutory deduction caps when logging bills.",
      "content": "### Maximize legal write-offs without audit risk\n1. **Register your Home Office or Vehicle once**: In **Settings → Profile / Assets**, enter your property m² assigned to work or register your vehicle (50% passenger car or 100% commercial van).\n2. **Log expenses with 1 tap (or AI scan)**: Tap **💸 + Expense**. When choosing **Home Utilities** or **Vehicle / Fuel**, AUTOGEST automatically calculates the lawful deductible percentage (30% of work-area utility ratio or 50% vehicle VAT) in Forms 303 and 130.\n3. **Meals & Capital Equipment (>€300)**: Toggle **Amortizable Asset** for laptops, machinery, or tools over €300 to prorate depreciation per official tables.\n4. **Track Business vs Personal pocket**: Mark who paid each bill to keep real business cashflow separate.\n\n> 💡 Tip: Always request a full invoice showing your Tax ID to claim VAT—anonymous receipts are not valid for VAT deduction.",
      "action": { "text": "Open Expenses Manager", "view": "gastos" }
    },
    {
      "id": "guia-facturar-extranjero-sin-iva",
      "title": "Step-by-Step Guide: Tax-Free & International Invoicing (EU VIES, Exports, Canary Islands & OSS)",
      "category": "guia",
      "tags": ["Guide", "VAT 0%", "VIES", "EU", "Export", "Canary Islands", "OSS"],
      "summary": "Issue 0% VAT international invoices with the mandatory legal exemption clauses or charge EU destination VAT via OSS (Form 369).",
      "content": "### Avoid rejected cross-border invoices and penalties\n1. **Identify client location & tax profile**:\n* **EU B2B Business (VIES)**: Ensure both parties are VIES-registered. Set **0% VAT**—AUTOGEST auto-detects EU VAT IDs, attaches **Art. 25 Reverse Charge**, and feeds **Form 349**.\n* **EU B2C Consumers (OSS Form 369)**: Under **Additional Settings** in the editor, pick the **EU B2C Country** to apply destination VAT when over the €10,000 threshold.\n* **Non-EU Exports & Canary Islands/Ceuta/Melilla**: Set **0% VAT** and choose **Art. 21 Export** or **Art. 69/70 Place of Supply** in the **VAT Exemption Clause** panel.\n2. **Verify printed legal wording**: The PDF footer automatically prints the statutory clause required by RD 1619/2012.\n\n> 💡 Tip: Record 0% VAT SaaS supplier invoices (Google, Meta, Adobe) as EU Reverse Charge so both output and input VAT reconcile in Form 303.",
      "action": { "text": "Open Editor & VAT Exemptions", "view": "editor" }
    },
    {
      "id": "guia-configurar-ia-escaner-tickets",
      "title": "Step-by-Step Guide: Activate Free AI Copilot & Receipt Scanner in 1 Minute",
      "category": "guia",
      "tags": ["Guide", "AI", "Gemini", "BYOK", "OCR Scanner", "Receipts"],
      "summary": "Connect your own free Google Gemini API key (no credit card required) or 100% offline Ollama server to digitize receipts via photo.",
      "content": "### Sovereign AI at zero server cost\n1. **Get your free key in 20 seconds**: Go to **Settings → AI Copilot & BYOK**, enable the toggle, and click **Get API Key →** to open Google AI Studio (free tier, no credit card needed).\n2. **Paste & Verify in 1 click**: Copy your key (`AIza...`), return to AUTOGEST, and tap **📋 Paste Key & Test** to save and verify live connectivity.\n3. **Scan receipts or ask natural questions**: Take a photo of any receipt in **+ Expense** or open the **✨ AI Copilot** tab. Local PII sanitization strips IDs, IBANs, and names before any cloud call.\n\n> 🔒 Zero-Server Privacy: Your API key is encrypted locally with **AES-GCM 256**. Or point to **Ollama** at `http://localhost:11434` for 100% offline execution.",
      "action": { "text": "Configure AI Copilot", "view": "configuracion" }
    },
    {
      "id": "guia-sincronizacion-pc-movil-backups",
      "title": "Step-by-Step Guide: Sync PC & Mobile via Encrypted Google Drive & Smart Merge",
      "category": "guia",
      "tags": ["Guide", "Sync", "Google Drive", "Backups", "Multi-device", "Merge"],
      "summary": "Sync business data end-to-end encrypted between phone and desktop in your private appDataFolder and resolve conflicts safely.",
      "content": "### Seamless multi-device workflow without external servers\n1. **Set an encryption PIN first**: Activate your Security PIN under **Settings → Security**. This key encrypts every cloud backup locally using **AES-GCM 256 (PBKDF2)** before upload.\n2. **Link Google Drive or WebDAV**: Sign in with Google under **Settings → Backups & Sync**. Encrypted snapshots live strictly inside your hidden `appDataFolder`.\n3. **Use Smart Merge on conflicts**: If you log expenses on mobile and invoices on PC simultaneously, choose **Merge Both (Recommended)** in the Sync Conflict dialog—AUTOGEST merges all records while preserving every sealed invoice.\n\n> ⚠️ Multi-device SIF Tip: Run a quick sync before issuing sealed invoices from a secondary device so SHA-256 hash chaining stays uninterrupted.",
      "action": { "text": "Open Sync & Backup Settings", "view": "configuracion" }
    },
    {
      "id": "guia-cierre-trimestral-aeat-gestoria",
      "title": "Step-by-Step Guide: Quarterly Tax Closing in 3 Minutes (AEAT Guides & Accountant ZIP)",
      "category": "guia",
      "tags": ["Guide", "Quarterly Closing", "Form 303", "Form 130", "Accountant ZIP"],
      "summary": "Use the 12 Box-by-Box AEAT Guides to self-file or export the complete interactive Accountant ZIP package in one click.",
      "content": "### Stress-free tax filing—DIY or with your advisor\n1. **Select the quarter in Tax Hub**: Open **Taxes → Models & Forms**, pick the year and quarter (`Q1–Q4`), and verify your **Tax Provision Pocket**.\n2. **Self-filing on AEAT Portal**: Open each applicable form (303, 130, 111, 115, 349, etc.) and switch to the **📘 Box-by-Box AEAT Guide** tab to copy exact numbers into the official portal.\n3. **Sending everything to your Accountant**: Click **📦 Accountant Package (.ZIP)**. AUTOGEST bundles all invoice PDFs, expense receipts, AEAT Excel ledgers, and an offline interactive viewer (`visor.html`).\n\n> ⏰ Direct Debit Cutoff: Submit by the **15th** of April, July, or October (and **Jan 25** for Q4) if you want Hacienda to auto-debit your bank account.",
      "action": { "text": "Open Tax Hub & Models", "view": "contabilidad" }
    }
  ],
  "ca": [
    {
      "id": "modelo-303",
      "title": "Model 303 (IVA Trimestral)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "AEAT",
        "Trimestral"
      ],
      "summary": "Autoliquidació trimestral de l'IVA meritat enfront del deduïble.",
      "content": "### Què és el Model 303?\nEl **Model 303** és la declaració trimestral obligatòria de l'Impost sobre el Valor Afegit (IVA) que han de presentar la majoria d'autònoms i pimes a Espanya. L'objectiu és calcular la diferència entre l'IVA que has cobrat i el que has pagat.\n\n### Conceptes Clau:\n*   **IVA Meritat (Cobrat)**: És l'IVA que has afegit a les factures emeses als teus clients pels teus serveis o vendes.\n*   **IVA Deduïble (Pagat)**: És l'IVA que has pagat als teus proveïdors en les compres relacionades directament amb la teva activitat econòmica.\n\n### Resultat de la Liquidació:\nAl restar l'IVA Deduïble de l'IVA Meritat, obtenim el resultat:\n*   **Positiu (A ingressar)**: Has cobrat més IVA del que has pagat. Has d'ingressar la diferència a Hisenda.\n*   **Negatiu (A compensar/tornar)**: Has pagat més IVA del que has cobrat. Pots utilitzar aquest saldo per restar de futurs trimestres (compensar) o demanar la devolució en l'últim trimestre de l'any (Q4).\n\n### Terminis de Presentació:\n*   **Q1**: 1 al 20 d'abril.\n*   **Q2**: 1 al 20 de juliol.\n*   **Q3**: 1 al 20 d'octubre.\n*   **Q4**: 1 al 30 de gener de l'any següent.\n\n### ⏰ La Regla de la Domiciliació Bancària:\nTot i que el termini voluntari finalitza el dia 20 (o el 30 de gener per al Q4), si desitges que l'Agència Tributària et **carregui l'import automàticament al teu compte bancari**, l'autoliquidació s'ha de presentar com a màxim **5 dies naturals abans**:\n*   **Q1, Q2 i Q3**: Fins al **15 d'abril, 15 de juliol i 15 d'octubre**.\n*   **Q4**: Fins al **25 de gener**.\n*   *Passat aquest dia, Hisenda inhabilita la domiciliació i hauràs de sol·licitar obligatòriament un codi NRC (Número de Referència Complet) al teu banc abans d'enviar el model.*",
      "action": {
        "text": "Veure Esborrany del Model 303",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-130",
      "title": "Model 130 (IRPF Autònoms)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Estimació Directa",
        "Trimestral"
      ],
      "summary": "Pagament fraccionat a compte de la Renda (20% del benefici acumulat).",
      "content": "### Què és el Model 130?\nEl **Model 130** és el pagament fraccionat a compte de l'IRPF (Impost sobre la Renda de les Persones Físiques) per a autònoms en règim d'Estimació Directa.\n\nÉs com una \"lluqueta\" trimestral on vas avançant diners a Hisenda per a la teva declaració de la Renda anual.\n\n### Com es Calcula?\nEs paga el **20% del rendiment net** (benefici: ingressos menys despeses deduïbles) acumulat des de l'1 de gener fins al final del trimestre.\n*   Si el resultat acumulat dóna beneficis, pagues el 20%. D'aquesta quantitat es resten els pagaments ja fets en trimestres anteriors d'aquest any i les retencions suportades.\n*   Si dóna pèrdues, es presenta amb resultat zero i no es fa cap pagament.\n\n### Terminis de Presentació:\nIgual que l'IVA, es presenta en els primers 20 dies d'abril, juliol i octubre, i fins al 30 de gener per al quart trimestre.\n\n### ⏰ La Regla de la Domiciliació Bancària:\nTot i que el termini voluntari finalitza el dia 20 (o el 30 de gener per al Q4), si desitges que l'Agència Tributària et **carregui l'import automàticament al teu compte bancari**, l'autoliquidació s'ha de presentar com a màxim **5 dies naturals abans**:\n*   **Q1, Q2 i Q3**: Fins al **15 d'abril, 15 de juliol i 15 d'octubre**.\n*   **Q4**: Fins al **25 de gener**.\n*   *Passat aquest dia, Hisenda inhabilita la domiciliació i hauràs de sol·licitar obligatòriament un codi NRC (Número de Referència Complet) al teu banc abans d'enviar el model.*",
      "action": {
        "text": "Veure Esborrany del Model 130",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-390",
      "title": "Model 390 (Resum Anual IVA)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "Anual",
        "Informatiu"
      ],
      "summary": "Declaració informativa anual que resumeix tots els Models 303 de l'any.",
      "content": "### Què és el Model 390?\nEl **Model 390** és una declaració tributària de caràcter informatiu que resumeix totes les operacions realitzades al llarg de l'any natural relacionades amb l'IVA.\n\n### Característiques Importants:\n*   **És Informativa**: No requereix fer cap pagament ni implica devolució de diners. Només recopila i quadra la informació ja declarada en els quatre Models 303 de l'any.\n*   **Termini**: Es presenta obligatòriament entre l'1 i el 30 de gener de l'any següent.",
      "action": {
        "text": "Veure Esborrany del Model 390",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-190",
      "title": "Model 190 (Resum Anual de Retencions IRPF)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Retencions",
        "M111",
        "Anual",
        "Informatiu"
      ],
      "summary": "Declaració informativa anual que resumeix totes les retencions del Model 111 practicades a empleats i professionals.",
      "content": "### Què és el Model 190?\nEl **Model 190** és la declaració informativa anual que resumeix totes les retencions de l'IRPF practicades i ingressades al llarg de l'any mitjançant el **Model 111** trimestral.\n\n### Obligats a Presentar-lo:\nQualsevol autònom o societat que hagi contractat treballadors en nòmina o hagi rebut factures de professionals independents amb retenció d'IRPF (15% o 7%) durant l'exercici.\n\n### Principals Claus de Percepció:\n*   **Clau A**: Rendiments del treball. Empleats i treballadors per compte d'altri contractats en nòmina.\n*   **Clau G (Subclau 01)**: Rendiments d'activitats econòmiques. Factures de professionals independents (advocats, arquitectes, assessors, desenvolupadors freelance) amb retenció legal en factura.\n\n### Regla d'Or: Quadre Exacte amb els 4 Models 111:\nLa suma de les retencions declarades perceptor per perceptor en el Model 190 **ha de coincidir al cèntim** amb el total de les caselles [30] dels Models 111 dels quatre trimestres (1T + 2T + 3T + 4T). Qualsevol discrepància generarà un requeriment automàtic de l'AEAT.\n\n### Identificació Fiscal Obligatòria:\nÉs estrictament obligatori que cada perceptor compti amb el seu **NIF/CIF vàlid**. L'AEAT rebutja l'enviament telemàtic si existeix algun perceptor sense NIF o amb format erroni.\n\n### Termini de Presentació:\nEs presenta telemàticament a la Seu Electrònica de l'AEAT entre l'**1 i el 31 de gener** de l'any següent a l'exercici liquidat.",
      "action": {
        "text": "Veure Esborrany del Model 190",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-349",
      "title": "Model 349 (Op. Intracomunitàries)",
      "category": "fiscal",
      "tags": [
        "UE",
        "Intracomunitari",
        "Informatiu"
      ],
      "summary": "Declaració de transaccions comercials amb clients o proveïdors de la UE.",
      "content": "### Què és el Model 349?\nEl **Model 349** és una declaració informativa periòdica en la qual es detallen les operacions de compra i venda de béns o serveis realitzades amb empreses o professionals ubicats en altres països de la Unió Europea.\n\n### Requisits Essencials:\n1.  Ambdós operadors han d'estar inscrits al **ROI** i tenir un **NIF-IVA** vàlid.\n2.  Pots comprovar la validesa de qualsevol NIF-IVA a través del cens europeu **VIES**.\n3.  Si es compleixen els requisits, la factura s'emet **sense IVA**.",
      "action": {
        "text": "Veure Esborrany del Model 349",
        "view": "contabilidad"
      }
    },
    {
      "id": "ficha-censal",
      "title": "Fitxa Censal (Model 036 / 037)",
      "category": "fiscal",
      "tags": [
        "Alta",
        "Baixa",
        "AEAT",
        "Cens"
      ],
      "summary": "Les teves dades oficials d'alta d'activitat a l'Agència Tributària.",
      "content": "### Què és la Fitxa Censal?\nLa **Fitxa Censal** és el resum de les teves dades d'alta d'activitat davant l'Agència Tributaria. Aquestes dades es comuniquen oficialment en iniciar l'activitat a través dels Models **036** o **037**.\n\n### Quan s'Utilitza:\n*   Per donar-te d'alta o baixa com a autònom.\n*   Per comunicar variacions: canvi de domicili fiscal, canvi de règim tributari o donar d'alta un local comercial.\n*   Per consultar els teus epígrafs de l'**IAE** (Impost d'Activitats Econòmiques).",
      "action": {
        "text": "Veure La Meva Fitxa Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "factura-presupuesto",
      "title": "Diferència: Factura vs Pressupost",
      "category": "facturacion",
      "tags": [
        "Conceptes",
        "Legal",
        "Documents"
      ],
      "summary": "Diferència de validesa legal i comptable entre ambdós documents.",
      "content": "### Pressupost\n*   **Definició**: És una oferta comercial no vinculant que lliures a un client detallant els preus i condicions d'un futur treball.\n*   **Validesa Fiscal**: Cap. No genera obligacions de pagament ni d'impostos fins que sigui acceptat.\n\n### Factura\n*   **Definición**: És el document legal definitiu que justifica la venda d'un bé o servei i acredita l'operació comercial.\n*   **Validesa Fiscal**: Total. Obliga a declarar l'IVA i l'IRPF en el trimestre de la seva data d'emissió, cobrada o no.\n*   **Numeració**: Obligatòria, seqüencial i cronològica sense salts.",
      "action": {
        "text": "Crear Nova Factura o Pressupost",
        "view": "editor"
      }
    },
    {
      "id": "numeracion-series",
      "title": "Sèries de Facturació i Correlativitat",
      "category": "facturacion",
      "tags": [
        "Facturació",
        "Normativa",
        "Seguretat"
      ],
      "summary": "Obligació de seguir una numeració correlativa i ús de sèries.",
      "content": "### Correlativitat Obligatòria\nPer llei, les factures emeses han d'estar numerades de forma **correlativa**:\n*   Si emets la factura `F-2026-001` amb data 1 de març, la factura `F-2026-002` no pot tenir una data anterior.\n*   No hi pot haver salts a la numeració.\n\n### Quan utilitzar Sèries Especials?\nPots crear sèries diferents (per exemple, amb prefixos com `R-` o `EXP-`):\n1.  **Factures Rectificatives**: Obligatòries per corregir errors de factures prèvies.\n2.  **Operacions específiques**: Exportacions, vendes intracomunitàries o diferents línies de negoci que vulguis comptabilitzar per separat.\n3.  **Estableximents diferents**: Si tens més d'un local.",
      "action": {
        "text": "Anar a l'Historial de Factures",
        "view": "historial"
      }
    },
    {
      "id": "retencion-irpf",
      "title": "Retenció d'IRPF a Factures",
      "category": "facturacion",
      "tags": [
        "IRPF",
        "Factures",
        "Impostos"
      ],
      "summary": "Quan i quin percentatge aplicar al facturar com a professional autònom.",
      "content": "### Què és la Retenció d'IRPF?\nEs un percentatge que restes del total de la teva factura i que el teu client ingressa a Hisenda en el teu nom com un avançament del teu impost sobre la renda.\n\n### Quan és Obligatori Aplicar-la?\n*   **A qui factures**: Només has d'aplicar retenció quan facturis a **altres empreses o autònoms** a Espanya.\n*   **A particulars o estrangers**: Mai s'apliquen retencions a clients particulars ni estrangers.\n\n### Percentatges Comuns:\n*   **General (15%)**: Percentatge estàndard per a la majoria de professionals.\n*   **Reduït (7%)**: Aplicable opcionalment per **nous autònoms** durant l'any de l'alta i els dos següents per disposar de més liquiditat.",
      "action": {
        "text": "Veure Ajustos de Facturació",
        "view": "configuracion"
      }
    },
    {
      "id": "tipos-iva",
      "title": "Tipus d'IVA a Espanya",
      "category": "fiscal",
      "tags": [
        "IVA",
        "Impuestos",
        "Tipos"
      ],
      "summary": "Classificació dels tipus impositius d'IVA aplicables.",
      "content": "### Tipus d'IVA Vigents a Espanya\nL'Impost sobre el Valor Afegit (IVA) grava el consum i les operacions comercials:\n\n1.  **Tipus General (21%)**: Aplicable per defecte a la gran majoria de béns i serveis professionals, consultoria, tecnologia i subministraments.\n2.  **Tipus Reduït (10%)**: Hostaleria, restauració, transport de passatgers, aigua i habitatges d'obra nova.\n3.  **Tipus Superreduït (4%)**: Béns de primera necessitat (pa, llet, ous, llibres, diaris i medicaments essencials).\n\n### ⚠️ Important: Què és una Activitat Exempta d'IVA?\nSovint es confon el \"tipus 0%\" amb una **Exempció Tributària (Art. 20 Llei 37/1992)**:\n*   **Operacions Exemptes**: Sanitat reglada (metges, psicòlegs clínics, odontòlegs), educació oficial reglada, mediació financera i assegurances.\n*   En aquestes factures **NO es cobra IVA**, havent d'incloure la menció obligatòria: *«Operació exempta en virtut de l'Article 20.Un de la Llei 37/1992 de l'IVA»*.\n*   **Impacte comptable**: Qui realitza activitats exemptes no presenta el Model 303, però **no pot deduir l'IVA suportat** de les seves compres (l'IVA pagat passa a ser major despesa deduïble en IRPF).",
      "action": {
        "text": "Configurar Taxes per Defecte",
        "view": "configuracion"
      }
    },
    {
      "id": "gastos-deducibles",
      "title": "Requisits d'una Despesa Deduïble",
      "category": "gastos",
      "tags": [
        "Gastos",
        "Deducción",
        "Ahorro"
      ],
      "summary": "Les condicions que exigeix Hisenda per poder restar una despesa dels teus impostos.",
      "content": "### Els 3 Pilars de la Despesa Deduïble\nPer deduir el cost d'una despesa dels teus impostos (IVA i IRPF) s'han de complir tres condicions:\n\n1.  **Vinculat a l'Activitat**: La despesa ha de ser estrictament necessària per al desenvolupament de la teva feina.\n2.  **Justificació Documental**: Has de tenir una **factura completa** al teu nom. Un tiquet simplificat no sol servir per deduir l'IVA.\n3.  **Registre Comptable**: La despesa ha de quedar anotada als teus llibres de registre.",
      "action": {
        "text": "Registrar una Nova Despesa",
        "view": "gastos"
      }
    },
    {
      "id": "bienes-inversion",
      "title": "Béns d'Inversió i Amortització",
      "category": "gastos",
      "tags": [
        "Amortització",
        "Actius",
        "Patrimoni"
      ],
      "summary": "Com deduir de forma progressiva les compres duradores superiors a 300€.",
      "content": "### Què és un Bé d'Inversió?\nÉs qualsevol bé durador el cost d'adquisició del qual (sense IVA) sigui **superior a 300€**, com ordinadors, maquinària o mobiliari d'oficina.\n\n### Com funciona l'Amortització?\nEls béns d'inversió es dedueixen de forma **prorratejada** al llarg dels anys de la seva vida útil.\n*   **Coeficient d'Amortització**: El percentatge de cost que dedueixes cada any (ex: un ordinador al 25% anual triga 4 anys).\n*   **Càlcul Diari**: El primer any es calcula de forma proporcional als dies transcorreguts des de la data de compra fins a final d'any.\n\n### Gestió a Autogest:\nSi marques que és un \"Bé d'Inversió\", Autogest calcula les taules d'amortització automàticament i distribueix la deducció al teu Model 130 mes a mes.",
      "action": {
        "text": "Veure El Meu Mòdul de Patrimoni",
        "view": "patrimonio"
      }
    },
    {
      "id": "factura-simplificada",
      "title": "Factura Completa vs Factura Simplificada (Tiquet)",
      "category": "gastos",
      "tags": [
        "Tiquet",
        "Factura",
        "Deducció",
        "IVA",
        "AEAT",
        "LIRPF"
      ],
      "summary": "Diferències legals i requisits d'Hisenda per deduir l'IVA i l'IRPF de les teves compres.",
      "content": "### Què és una Factura Simplificada?\nSota el Reglament de Facturació (Reial Decret 1619/2012), la **factura simplificada** va substituir l'antic \"tiquet\". És un document abreujat que els comerços i prestadors de serveis emeten en operacions al detall.\n\n### Límits d'Import Legals:\n*   **Fins a 400 € (IVA inclòs)**: Aplicable amb caràcter general a qualsevol compra o despesa menor.\n*   **Fins a 3.000 € (IVA inclòs)**: Aplicable en sectors específics al detall: hostaleria, restauració, transport de viatgers, aparcaments, peatges, perruqueries i vendes a particulars.\n\n### Puc deduir-me l'IVA amb un Tiquet o Factura Simplificada?\n**NO, amb caràcter general.** L'Agència Tributària rebutja taxativament la deducció de l'IVA si el document no inclou:\n1.  El NIF o CIF complet del destinatari (tu com a autònom o la teva empresa).\n2.  El teu nom o raó social i el teu domicili fiscal complet.\n3.  El desglossament explícit de la quota d'IVA aplicada (no és vàlid que només digui \"IVA inclòs\").\n\n> **Regla d'or:** Per deduir l'IVA suportat, exigeix sempre una **Factura Completa** o una **Factura Simplificada Qualificada** amb les teves dades identificatives completes.\n\n### I puc deduir la despesa en l'IRPF (Model 130 o Renda)?\nPer deduir l'import de la despesa en el teu IRPF sense disposar de factura completa, els Tribunals Econòmico-Administratius (TEAC) exigeixen:\n*   Que la despesa estigui **100% afecta i correlacionada amb els ingressos** del teu negoci.\n*   Que el pagament s'hagi realitzat obligatòriament per **mitjans bancaris/electrònics** (targeta o transferència al teu nom) per demostrar la traçabilitat del desemborsament.\n\n> ⚠️ **Advertiment de Gestió Tributària:** Tot i que diverses resolucions econòmico-administratives (TEAC) admeten la justificació de despeses en IRPF mitjançant factura simplificada i pagament bancari acreditat, el criteri habitual dels òrgans d'inspecció de l'AEAT rebutja els tiquets que no identifiquin amb NIF el receptor i imposa regularitzacions amb sanció. En la pràctica comptable i de gestoria, s'aconsella exigir sempre factura completa nominativa per assegurar la deduïbilitat en l'IRPF.",
      "action": {
        "text": "Registrar Nova Despesa",
        "view": "gastos"
      }
    },
    {
      "id": "buzon-oportunidades",
      "title": "Bústia d'Oportunitats i Subvencions Públiques",
      "category": "app",
      "tags": [
        "Subvencions",
        "Ajudes",
        "Privacitat",
        "Zero-Knowledge",
        "Kit Digital",
        "Notificacions",
        "Alertes",
        "Bonificacions"
      ],
      "summary": "Com detecta AUTOGEST ajudes oficials i deduccions per a la teva empresa amb privacitat absoluta.",
      "content": "###  Què és la Bústia d'Oportunitats?\nLa **Bústia d'Oportunitats i Subvencions** és el sistema intel·ligent d'avisos d'AUTOGEST que monitoritza activament convocatòries públiques de subvencions estatals, autonòmiques i europees compatibles amb el teu negoci (com el Kit Digital, bonificacions a la contractació o deduccions per R+D).\n\n###  Arquitectura Zero-Knowledge (Privacitat Absoluta)\n1. **Catàleg Públic Passiu:** L'aplicació descarrega periòdicament el catàleg oficial de convocatòries (`ayudas.json`).\n2. **Avaluació 100% al teu Dispositiu:** El motor (`AyudasEngine`) analitza localment si compleixes els requisits (règim fiscal, tipus d'entitat, IAE, facturació real i nombre d'empleats).\n3. **Sense Fugues de Dades:** Les teves dades comptables i fiscals mai surten del teu equip.\n\n###  Notificacions i Gestió\n* **Campana a la Capçalera:** Avisa d'oportunitats noves disponibles.\n* **Widget al Panell:** Destaca les convocatòries més urgents.\n* **Preferides i Descartades:** Gestiona fàcilment quines ajudes vols seguir i quines no.\n* **Enllaç Oficial Directe:** Accés directe a la Seu Electrònica oficial per a la tramitació.",
      "action": {
        "text": "Obrir Bústia d'Oportunitats",
        "view": "ayudas"
      }
    },
    {
      "id": "local-first",
      "title": "Privacitat Local-First a Autogest",
      "category": "app",
      "tags": [
        "Privacitat",
        "Seguretat",
        "Local-First"
      ],
      "summary": "Les teves dades comptables et pertanyen. Emmagatzematge 100% privat al teu dispositiu.",
      "content": "### La teva Comptabilitat, Només Teva\nAutogest ha estat dissenyada sota la filosofia **Local-First**:\n*   **Sense servidors intermedis**: Tota la informació es guarda a l'espai privat del navegador del teu propi dispositiu.\n*   **Funcionament sense connexió**: L'aplicació no necessita connexió a Internet per funcionar.\n*   **Control Absolut**: Les teves dades no es venen ni es guarden a servidors externs. Ets l'únic propietari de la teva informació.",
      "action": {
        "text": "Veure Ajustos i Còpies de Seguretat",
        "view": "configuracion"
      }
    },
    {
      "id": "verifactu",
      "title": "Sistema VeriFactu i Seguretat Legal",
      "category": "app",
      "tags": [
        "VeriFactu",
        "Normativa",
        "Seguretat"
      ],
      "summary": "Com assegura Autogest la integritat de les teves factures davant Hisenda.",
      "content": "### Què és VeriFactu?\n**VeriFactu** és el sistema impulsat per l'Agència Tributària Espanyola sota el Reglament de Facturació (Reial Decret 1007/2023) per evitar la manipulació fraudulenta de registres.\n\n### Com et protegeix Autogest?\nAutogest té incorporat un sistema d'**encadenament criptogràfic**:\n1.  **Petjada Digital Única**: Cada factura genera una signatura digital criptogràfica única.\n2.  **Encadenament Criptogràfic (prevHash)**: La signatura de cada factura es calcula usant la signatura de la factura anterior.\n3.  **Inalterabilitat**: Això crea una cadena inalterable. Si es modifica una factura antiga, la cadena posterior es trenca.\n\nAquest mecanisme tècnic d'encadenament i integritat (hash SHA-256) està dissenyat segons els principis de traçabilitat i inalterabilitat que inspiren el Reglament Veri*factu (Reial Decret 1007/2023), permetent acreditar internament que els registres comptables no han estat alterats posteriorment a la seva emissió.\n\n### 📅 Calendari Oficial (RD-llei 15/2025):\n* **1 de gener de 2027**: Obligatori per a societats subjectes a l'Impost sobre Societats.\n* **1 de juliol de 2027**: Obligatori per a autònoms i resta de contribuents.",
      "action": {
        "text": "Veure el Compliment del Reglament de Facturació",
        "view": "contabilidad"
      }
    },
    {
      "id": "backups-seguridad",
      "title": "Còpies de Seguretat i Importància",
      "category": "app",
      "tags": [
        "Copias",
        "Seguridad",
        "Respaldo"
      ],
      "summary": "Com protegir les teves dades contra pèrdues accidentals del teu navegador.",
      "content": "### Protegeix la teva Informació\nCom que és una aplicació local-first, si el teu dispositiu es trenca o esborres les dades del navegador, la teva comptabilitat es podria perdre.\n\n### Eines Integrades:\n*   **Còpia de Seguretat Ràpida (JSON)**: Pots descarregar un fitxer que conté tota la teva base de dades de factures i despeses.\n*   **Historial de Backups Automàtics**: Autogest manté còpies locals automàtiques dels darrers 2 dies per poder desfer canvis.\n*   **Restauració Sencilla**: Si canvies d'ordinador, només has de pujar el teu darrer fitxer de còpia per recuperar la comptabilitat.",
      "action": {
        "text": "Fer una Còpia de Seguretat Ara",
        "view": "exportaciones"
      }
    },
    {
      "id": "sincronizacion-nube",
      "title": "Sincronització Xifrada al Núvol",
      "category": "app",
      "tags": [
        "Sincronización",
        "Nube",
        "Cifrado"
      ],
      "summary": "Connecta diversos dispositius usant el teu compte de Google Drive o WebDAV.",
      "content": "### Sincronització Privada\nPots sincronitzar les teves dades a través dels teus comptes al núvol (Google Drive o WebDAV) de forma totalment segura.\n\n### Xifrat d'Extrem a Extrem:\n1.  **Clau Personal**: Configures una contrasenya local al teu dispositiu.\n2.  **Xifrat Previ**: Les dades es xifren al teu dispositiu abans de pujar-se.\n3.  **Dades Il·legibles**: El fitxer al teu núvol és totalment il·legible. Només tu amb la teva contrasenya pots desxifrar-lo als teus altres dispositius.",
      "action": {
        "text": "Configurar Sincronització Xifrada",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-vivienda",
      "title": "Treballar des de Casa (Subministraments)",
      "category": "optimizacion",
      "tags": [
        "IRPF",
        "Casa",
        "Estalvi"
      ],
      "summary": "Dedueix el 30% de la proporció dels teus subministraments si treballes des de casa.",
      "content": "### Afectació Parcial de l'Habitatge\nSi fas servir una part de casa teva per treballar, la Llei permet deduir les despeses de subministraments (llum, aigua, gas, internet).\n\n### Com es calcula la deducció legal?\nS'aplica un **30% a la proporció de metres quadrats** afectats a l'activitat respecte a la superfície total de l'habitatge.\n*   **Exemple**: Tens una casa de 100m² i treballes en una habitació de 20m² (20%). Si la teva factura de llum és de 100€, aplicaràs el 30% sobre els 20€ corresponents a aquesta habitació = **6€ deduïbles**.\n\n### Requisit Imprescindible:\nHas de declarar quin percentatge del teu habitatge està afectat a la teva activitat a la teva Declaració Censal (Model 036 o 037) abans de deduir res.",
      "action": {
        "text": "Veure La Meva Fitxa Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-dietas",
      "title": "Dietes de Manutenció (Menjars)",
      "category": "optimizacion",
      "tags": [
        "IRPF",
        "Menjars",
        "Estalvi"
      ],
      "summary": "Dedueix fins a 26,67 € diaris en menjars durant dies feiners.",
      "content": "### Dietes de Manutenció\nCom a autònom, tens dret a deduir-te les despeses de manutenció diàries quan et desplaces o has de dinar fora per motius laborals.\n\n### Requisits Inflexibles (Llei de l'IRPF):\n1.  **Dies feiners**: Només pots deduir-ho en dies de treball.\n2.  **Lloc**: Ha de ser en establiments de restauració i hostaleria (restaurants, cafeteries). Les compres a supermercats **NO** són deduïbles.\n3.  **Mètode de Pagament**: S'ha de pagar de forma electrònica (amb targeta) a nom del titular de l'activitat. Mai en efectiu.\n4.  **Municipi Diferent**: Segons l'Art. 30.2.5a.c de la Llei de l'IRPF, l'àpat s'ha de produir obligatòriament en un terme municipal diferent d'aquell on radiqui el teu centre de treball i la teva residència habitual. Els àpats en el teu propi municipi de residència o treball **NO són deduïbles**.\n5.  **Justificant**: Has de guardar la factura o comprovant nominatiu degudament conservat.\n\n### Límits Diaris Legals:\n*   A Espanya: **26,67 €** diaris (48,08 € si pernoctes).\n*   A l'estranger: **48,08 €** diaris (91,35 € si pernoctes).",
      "action": {
        "text": "Registrar Nova Despesa",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-vehiculo",
      "title": "Regla del 50% en Vehicles",
      "category": "optimizacion",
      "tags": [
        "IVA",
        "Cotxes",
        "Estalvi"
      ],
      "summary": "Presumpció legal per deduir el 50% de l'IVA en vehicles d'ús mixt.",
      "content": "### Vehicles d'Ús Mixt\nComprar o mantenir un cotxe que s'utilitza tant per a la feina com per a la vida personal és un dels temes més controlats per Hisenda.\n\n### Deducció de l'IVA (La Regla del 50%):\nLa Llei de l'IVA estableix una **presumpció legal del 50% d'afectació**. Això significa que pots deduir el 50% de l'IVA de la compra del cotxe, de la benzina, peatges, reparacions i manteniment, sense haver de demostrar quant l'utilitzes per treballar.\n\n### Deducció a l'IRPF (Atenció):\nA diferència de l'IVA, per deduir el cotxe com a despesa al teu IRPF (Model 130), el vehicle ha d'estar afectat al **100% a l'activitat**. Només aplica a professions específiques (taxistes, transportistes, comercials). Si no ets d'aquest grup, **no dedueixis benzina ni el cotxe a l'IRPF**.",
      "action": {
        "text": "Veure Ajustos de Despeses",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-seguros",
      "title": "Assegurances Mèdiques Privades",
      "category": "optimizacion",
      "tags": [
        "IRPF",
        "Assegurances",
        "Salut"
      ],
      "summary": "Dedueix la teva assegurança de salut, la del teu cònjuge i la dels teus fills.",
      "content": "### Bonificació Fiscal en Salut\nSi estàs al Règim d'Estimació Directa, el pagament de la teva assegurança mèdica privada i la de la teva família directa són una **despesa deduïble** al teu IRPF.\n\n### Límits de la Deducció:\n*   Fins a **500 € anuals** per la teva pròpia quota.\n*   Fins a **500 € anuals** pel teu cònjuge.\n*   Fins a **500 € anuals** per cada fill menor de 25 anys que convisqui amb tu.\n*   El límit s'amplia a **1.500 € anuals** si la persona té alguna discapacitat reconeguda.",
      "action": {
        "text": "Registrar Nova Despesa",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-amortizacion",
      "title": "Béns d'Escàs Valor",
      "category": "optimizacion",
      "tags": [
        "Despeses",
        "Amortització",
        "Estalvi"
      ],
      "summary": "Dedueix al 100% en el mateix any qualsevol compra inferior a 300 €.",
      "content": "### Llibertat d'Amortització\nLa normativa fiscal permet aplicar la \"Llibertat d'Amortització\" per als béns d'inversió (equipament durador) d'escàs valor.\n\n### Com Funciona?\nSi compres eines, mobles, programari o qualsevol actiu durador l'import unitari del qual no superi els **300 € (sense IVA)**, no tens per què amortitzar-lo al llarg de diversos anys.\n\nPots **deduir-lo completament** (el 100% del seu valor) com una despesa corrent dins del mateix any en què l'has comprat, amb un límit màxim acumulat de 25.000 € per any.\n\nAixò et permet un estalvi fiscal immediat en lloc de diferir la deducció al llarg del temps.",
      "action": {
        "text": "Anar a la Bandera de Despeses",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-previos",
      "title": "Despeses Prèvies a l'Alta",
      "category": "optimizacion",
      "tags": [
        "AEAT",
        "Inici",
        "Despeses"
      ],
      "summary": "Com deduir de forma legal compres realitzades abans de ser autònom.",
      "content": "### Compres Abans de Començar\nÉs normal haver de fer inversions abans d'obrir el negoci (comprar un ordinador, pagar l'assessorament legal, comprar estoc).\n\n### Són Deduïbles Legalment?\nSí, però per fer-ho de forma **100% segura i legal**, has de seguir un procediment formal:\n1.  **Declaración Censal Prèvia**: Abans de realitzar les despeses, has de presentar el Model 036 marcant les caselles corresponents a \"Alta prèvia a l'inici d'activitat\" (caselles 111 i 504).\n2.  **Demanar Factures**: Demanar totes les factures al teu nom i DNI amb normalitat.\n3.  **Alta Definitiva**: Quan finalment vagis a començar la feina o vendre, has de presentar una altra modificació (casilla 127) per informar de l'inici efectiu de les operacions.\n\nSi segueixes aquest pas, tot l'IVA suportat prèviament serà plenamente deduïble en el teu primer trimestre.",
      "action": {
        "text": "Veure Esborrany del Model 303",
        "view": "contabilidad"
      }
    },
    {
      "id": "fact-equivalencia",
      "title": "Recàrrec d'Equivalència",
      "category": "facturacion",
      "tags": [
        "IVA",
        "Comerç",
        "Botigues"
      ],
      "summary": "Règim especial d'IVA obligatori per a comerciants minoristes.",
      "content": "### Què és el Recàrrec d'Equivalència?\nÉs un règim especial d'IVA obligatori per als **comerciants minoristes** (botigues, basars, quioscs) que venen al consumidor final articles sense transformar-los.\n\n### Com funciona?\nEn comprar mercaderia als teus proveïdors, ells et cobren l'IVA normal més un **\"recàrrec\" extra**.\nA canvi de pagar aquest recàrrec, el comerciant queda alliberat de presentar les declaracions trimestrals d'IVA (Model 303).",
      "action": {
        "text": "Crear Nova Factura",
        "view": "facturas"
      }
    },
    {
      "id": "fact-caja",
      "title": "Criteri de Caixa",
      "category": "facturacion",
      "tags": [
        "IVA",
        "Pagaments",
        "Factures"
      ],
      "summary": "Paga a Hisenda l'IVA només quan el client t'hagi pagat la factura.",
      "content": "### Què és el Règim Especial del Criteri de Caixa?\nNormalment, si emets una factura, has de pagar aquest IVA a Hisenda en el trimestre corresponent, **fins i tot si el client encara no t'ha pagat**.\n\nSi t'aculls al Criteri de Caixa, **només pagaràs a Hisenda l'IVA quan cobris** la factura.",
      "action": {
        "text": "Veure Factures Pendents",
        "view": "facturas"
      }
    },
    {
      "id": "fact-roi",
      "title": "ROI (Operadors Intracomunitaris)",
      "category": "facturacion",
      "tags": [
        "Europa",
        "VIES",
        "Factures"
      ],
      "summary": "Registre necessari per facturar sense IVA a altres països d'Europa.",
      "content": "### El Registre d'Operadors Intracomunitaris (ROI)\nSi vendràs o compraràs serveis/béns a empreses d'altres països de la Unió Europea, t'has de donar d'alta al ROI (Model 036).",
      "action": {
        "text": "Crear Nova Factura",
        "view": "facturas"
      }
    },
    {
      "id": "fisc-modulos",
      "title": "Estimació Directa vs Mòduls",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Beneficis",
        "Impostos"
      ],
      "summary": "Diferència entre tributar per beneficis reals o per una quota fixa.",
      "content": "### Estimació Directa (L'Habitual)\nPagues impostos en funció del teu **benefici real** (Ingressos - Despeses).\n\n### Estimació Objectiva (Mòduls)\nPagues impostos basats en uns **indicadores fixos** (metres del local, consum elèctric), independentment del que guanyis de veritat.",
      "action": {
        "text": "Veure La Meva Fitxa Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-pension",
      "title": "Tributació de la Pensió",
      "category": "fiscal",
      "tags": [
        "Jubilats",
        "Pensió",
        "IRPF"
      ],
      "summary": "Les pensions públiques computan com a rendiment del treball a l'IRPF.",
      "content": "### Paguen impostos els Jubilats?\nSí. Per a Hisenda, la pensió pública de jubilació té el mateix tractament fiscal que la nòmina d'un treballador en actiu. És un **Rendiment del Treball**.",
      "action": {
        "text": "Simular Retenció",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-rescate-plan",
      "title": "Rescat de Pla de Pensions",
      "category": "optimizacion",
      "tags": [
        "Jubilats",
        "Plans",
        "Estalvi"
      ],
      "summary": "Com recuperar un pla de pensions sense perdre diners en impostos.",
      "content": "### El Perill del Rescat en Forma de Capital\nTreure els estalvis de cop pot disparar la teva base imposable. És fiscalment més intel·ligent rescatar el pla en forma de renda mensual.",
      "action": {
        "text": "Veure Tauler Comptable",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-alquiler",
      "title": "Capital Immobiliari (Lloguers)",
      "category": "fiscal",
      "tags": [
        "Patrimoni",
        "Lloguer",
        "IRPF"
      ],
      "summary": "Tributació i despeses deduïbles en llogar un pis de la teva propietat.",
      "content": "### Rendiments del Capital Immobiliari\nSi ets propietari d'un immoble i el llogues, els ingressos obtinguts (menys les despeses) han de tributar al teu IRPF.",
      "action": {
        "text": "Anar al Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-ganancias",
      "title": "Guanys Patrimonials",
      "category": "fiscal",
      "tags": [
        "Inversions",
        "Borsa",
        "Patrimoni"
      ],
      "summary": "Com tributa vendre accions, fons, criptos o habitatges.",
      "content": "### Alteracions del Patrimoni\nQuan vens un actiu que posseeixes per sobre del preu de compra, generes un **Guany Patrimonial**.\n\n### Tributació de l'Estalvi (Escala vigent 2025–2026):\n* Fins a 6.000 €: **19%**\n* De 6.000 a 50.000 €: **21%**\n* De 50.000 a 200.000 €: **23%**\n* De 200.000 a 300.000 €: **27%**\n* Més de 300.000 €: **30%**",
      "action": {
        "text": "Anar al Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-patrimonio",
      "title": "Impost sobre el Patrimoni",
      "category": "fiscal",
      "tags": [
        "Patrimoni",
        "Grans Fortunes"
      ],
      "summary": "Impost que grava la riquesa neta de les persones físiques.",
      "content": "### Què grava?\nA diferència de l'IRPF, l'Impost sobre el Patrimoni grava **el que tens** a data 31 de desembre. Hi ha un mínim exempt de 700.000 €.",
      "action": {
        "text": "Veure Tauler Comptable",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-sucesiones",
      "title": "Successions i Donacions",
      "category": "fiscal",
      "tags": [
        "Patrimoni",
        "Herència",
        "Impostos"
      ],
      "summary": "Diferència fiscal entre heretar i rebre una donació en vida.",
      "content": "### Successions (Herència)\nÉs l'impost que es paga en rebre béns per la **defunció** d'algú.\n\n### Donacions (En Vida)\nÉs l'impost que es paga en rebre béns d'algú de forma gratuïta i **estant vius**.",
      "action": {
        "text": "Anar al Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-base-imponible",
      "title": "Base Imposable i Quota",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Conceptos",
        "Base"
      ],
      "summary": "Diferència entre el que guanyes i sobre el que pagues impostos.",
      "content": "### Conceptes Clau:\n1. **Ingressos Bruts**: Tots els diners que entren.\n2. **Base Imposable**: És la xifra resultant després de restar als ingressos bruts les despeses deduïbles.",
      "action": {
        "text": "Veure La Meva Fitxa Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-minimo-personal",
      "title": "Mínim Personal i Familiar",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Família",
        "Impostos"
      ],
      "summary": "Quantitat mínima lliure d'impostos que garanteix la teva subsistencia.",
      "content": "### El Mínim Exempt d'IRPF\nHisenda entén que qualsevol persona necessita una quantitat bàsica de diners a l'any per viure. **Aquesta quantitat està lliure d'impostos**.",
      "action": {
        "text": "Anar al Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "help-intracomunitarias",
      "title": "Operacions Intracomunitàries (VIES)",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "vies",
        "europa",
        "349",
        "iva"
      ],
      "summary": "Com gestionar factures amb clients i proveïdors de la Unió Europea.",
      "content": "En activar les **Operacions Intracomunitàries**, indiques a AUTOGEST que vens o compres a empreses de la Unió Europea.\n\nPerquè estiguin **exemptes d'IVA**, tots dos heu d'estar al **VIES (ROI)**. AUTOGEST simularà automàticament el **Model 349** de recapitulació per tu.\n\n"
    },
    {
      "id": "help-extracomunitarias",
      "title": "Operacions Extracomunitàries",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "exportacio",
        "importacio",
        "iva",
        "estranger"
      ],
      "summary": "Com gestionar factures fora de la UE.",
      "content": "Són intercanvis amb països fora de la UE (EUA, Àsia, etc.). Les vendes a aquests clients són **exportacions** i van **sense IVA**. AUTOGEST ubicarà aquests imports a les caselles d'exportació del Model 303 de forma automàtica.\n\n"
    },
    {
      "id": "help-config-reta",
      "title": "Cotització RETA (Autònoms)",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "reta",
        "quota",
        "autonom",
        "seguretat social"
      ],
      "summary": "Com funciona el sistema de cotització per ingressos reals.",
      "content": "Des del 2023, la teva quota d'autònoms es calcula pel teu **rendiment net real**. AUTOGEST restarà aquesta quota com a **despesa deduïble** mes a mes perquè el teu IRPF estigui quadrat.\n\n"
    },
    {
      "id": "help-config-reta-base",
      "title": "Base de Cotització vs Quota",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "reta",
        "base",
        "cotitzacio"
      ],
      "summary": "La diferència entre el que cotitzes teòricament i el que pagues.",
      "content": "**Base:** És el teu sou teòric, que serveix per calcular la teva pensió i atur.\n\n**Quota:** És el que realment et cobren pel banc (normalment el 31,5% (2026 con MEI) de la base), i és una despesa 100% deduïble.\n\n"
    },
    {
      "id": "help-iae_info",
      "title": "Epígrafs IAE",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "iae",
        "epigraf",
        "activitat"
      ],
      "summary": "Gestió dels teus epígrafs fiscals.",
      "content": "El **Codi IAE** defineix quina activitat fas (professional o empresarial) i AUTOGEST l'utilitza per saber quins models d'impostos estàs obligat a presentar (ex. si apliques o no retenció als teus clients).\n\n"
    },
    {
      "id": "help-perfil-fiscal",
      "title": "Perfil Fiscal",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "perfil",
        "fiscal"
      ],
      "summary": "La configuració base del teu AUTOGEST.",
      "content": "El teu **Perfil Fiscal** ajuda a la intel·ligència d'AUTOGEST a donar-te consells automàtics i preparar les teves simulacions del trimestre (Model 303 i 130) amb exactitud.\n\n"
    },
    {
      "id": "help-dashboard-taxes",
      "title": "Previsió d'Impostos",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "impostos",
        "previsio",
        "iva",
        "irpf"
      ],
      "summary": "Com llegir la previsió d'impostos de l'inici.",
      "content": "Et mostra en temps real quant **IVA** has de retornar a Hisenda i quant **IRPF** et tocarà pagar pels teus beneficis nets del trimestre. Reserva aquests diners per evitar sorpreses!\n\n"
    },
    {
      "id": "help-gasto-recurrente-form",
      "title": "Despeses Fixes Automàtiques",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "despeses",
        "fixes",
        "subscripcions"
      ],
      "summary": "Deixa que l'app registri les teves subscripcions mensuals.",
      "content": "Crea **Plantilles Recurrents** per les teves assegurances, fibra, mòbil o lloguer. AUTOGEST crearà el registre comptable cada mes sense que tu hagis de fer res.\n\n"
    },
    {
      "id": "help-config-backups",
      "title": "Còpies de Seguretat",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "backups",
        "seguretat",
        "dades"
      ],
      "summary": "Protegeix la teva facturació.",
      "content": "Com que AUTOGEST és **Local-First** (els teus datos són 100% teus en el teu navegador), fes servir les descàrregues mensuals .json per fer-te còpies de seguretat, o connecta la teva base de dades a Firebase.\n\n"
    },
    {
      "id": "help-patrimonio-amortizacion",
      "title": "Amortització d'Actius",
      "category": "app",
      "tags": [
        "app",
        "ajuda",
        "patrimoni",
        "amortitzacio",
        "actius",
        "depreciacio"
      ],
      "summary": "La pèrdua de valor dels teus béns.",
      "content": "L'**Amortització** calcula quant valor ha perdut el teu material d'empresa (ex: portàtil) amb el temps. Aquesta pèrdua de valor es pot restar com a despesa als teus impostos.\n\n"
    },
    {
      "id": "fisc-liquidez",
      "title": "Ràtio de Liquiditat (Cash Flow)",
      "category": "optimizacion",
      "tags": [
        "Liquidez",
        "Estrategia",
        "Caja"
      ],
      "summary": "Els diners reals al banc enfront dels teus deutes immediats.",
      "content": "### Els Diners Reals Manen (Cash is King)\n\nEn els negocis, pots tenir beneficis sobre el paper i, tanmateix, fer fallida per falta de liquiditat. La **Ràtio de Liquiditat** o Cash Flow mesura els diners reals que tens disponibles al banc enfront dels teus deutes imminents.\n\n**Com optimitzar la teva liquiditat?**\n*   **Cobra abans de pagar:** Intenta negociar cobraments a 30 dies amb els teus clients i pagaments a 60 dies amb els teus proveïdors.\n*   **Compte amb l'IVA:** Si emets una factura, has d'ingressar l'IVA a Hisenda al final del trimestre, fins i tot si el teu client encara no t'ha pagat! (Llevat que t'acullis al criteri de caixa).\n*   **Fons d'Emergència:** Mantén sempre un coixí en efectiu equivalent a 3-6 mesos de les teves despeses fixes (assegurances, quota d'autònoms, lloguers)."
    },
    {
      "id": "fisc-financiacion",
      "title": "Finançament (Lísing, Rènting i Préstecs)",
      "category": "optimizacion",
      "tags": [
        "Finançament",
        "Préstamo",
        "Renting",
        "Leasing",
        "Plazos"
      ],
      "summary": "Com deduir maquinària, ordinadors o vehicles.",
      "content": "### Estratègies de Finançament\n\nComprar maquinària o vehicles al comptat descapitalitza el teu negoci (et deixa sense liquiditat). El finançament et permet pagar a poc a poc, però cada modalitat tributa diferent:\n\n**1. Préstec Bancari / Compra a terminis:**\n*   Ets el propietari del bé des del primer dia.\n*   Et dedueixes l'IVA de cop en el primer trimestre.\n*   Et dedueixes la pèrdua de valor (amortització) mes a mes en el teu IRPF, a més dels interessos del préstec.\n\n**2. Lísing (Arrendament Financer):**\n*   És un lloguer amb opció a compra obligatòria al final.\n*   Les quotes mensuals són 100% deduïbles en l'IRPF com a despesa.\n*   L'IVA es dedueix mes a mes amb cada quota.\n\n**3. Rènting (Lloguer Operatiu):**\n*   És un lloguer pur que sol incloure manteniment i assegurança.\n*   Mai no n'ets el propietari.\n*   És el més fàcil de deduir (sempre que el bé s'utilitzi al 100% per al negoci), ja que tota la quota és directament una despesa de lloguer corrent."
    },
    {
      "id": "fisc-provision",
      "title": "El 'Bolsillo' o Provisió d'Impostos",
      "category": "optimizacion",
      "tags": [
        "Ahorro",
        "Impuestos",
        "Previsión",
        "IVA",
        "IRPF"
      ],
      "summary": "El sistema de subcomptes per evitar ensurts amb Hisenda.",
      "content": "### La Regla del 'Bolsillo'\n\nL'error més comú de l'autònom principiant és mirar el saldo bancari, pensar que tots els diners són seus i gastar-los. Quan arriba el tancament trimestral o la campanya de la Renda, arriben les presses i els problemes de liquiditat.\n\n**Com funciona el mètode de provisió?**\nPer cada factura cobrada, separa immediatament a un subcompte o 'butxaca' fiscal:\n*   **Tot l'IVA cobrat (21%)**: No són diners teus; només n'ets el dipositari temporal per a Hisenda.\n*   **Un 15%-20% del benefici net per a l'IRPF (Model 130 o Renda)**.\n\n**A AUTOGEST:**\nEl giny de 'Hucha Fiscal' del Tauler de Control et diu en temps real quants diners exactes has de mantenir reservats per als impostos del trimestre."
    },
    {
      "id": "fisc-deducibles",
      "title": "Despeses Deduïbles vs. No Deduïbles",
      "category": "fiscal",
      "tags": [
        "Gastos",
        "Deducciones",
        "Hisenda",
        "Multas"
      ],
      "summary": "Les 3 regles d'or perquè Hisenda no et sancioni.",
      "content": "### Què és una despesa deduïble?\n\nPerquè Hisenda accepti que una despesa redueix els teus beneficis (i per tant, paguis menys impostos), ha de complir tres regles absolutes:\n1.  **Estar afecta a l'activitat:** Ha de ser estrictament necessària per obtenir ingressos en el teu negoci.\n2.  **Estar justificada:** Necessites una **factura al teu nom i NIF** (un tiquet simplificat de caixa no permet deduir l'IVA).\n3.  **Estar registrada:** Ha de constar en els teus llibres de comptabilitat (AUTOGEST ho fa per tu).\n\n**Casos Polèmics Freqüents:**\n*   **Roba:** Només és deduïble si és roba de protecció (EPIs) o uniformes amb el logotip de l'empresa brodat. Un vestit per anar a una reunió **no** és deduïble.\n*   **Vehicles:** Excepte transportistes, comercials o taxis, Hisenda presumeix que el vehicle també s'utilitza per a ús privat. Per llei, només es permet deduir el **50% de l'IVA** (i el 0% de l'IRPF), tret que demostris que està retolat i queda aparcat a la nau o seu de l'empresa.\n*   **Àpats (Dietes):** Només són deduïbles si es consumeixen en bar/restaurant en dia laborable, es paguen amb targeta, es disposa de factura i és per motius professionals en un **municipi distint de la residència i lloc habitual de treball** (Art. 30.2.5ª.c LIRPF). Hi ha límits legals diaris (ex. 26,67 € sense pernoctació a Espanya)."
    },
    {
      "id": "fisc-amort-beneficio",
      "title": "Benefici Fiscal per Amortització",
      "category": "optimizacion",
      "tags": [
        "Amortización",
        "Activos",
        "Beneficio",
        "IRPF"
      ],
      "summary": "Dedueix ordinadors o vehicles al llarg de diversos anys.",
      "content": "### L'Escut Fiscal de l'Amortització\n\nSi compres un ordinador de 2.000 €, la llei no et permet desgravar tota la despesa de cop en l'IRPF. L'has d'amortitzar: repartir aquesta despesa al llarg dels anys que s'estima que durarà l'equip.\n\n**Avantatges d'Amortitzar:**\n*   **Redueix els teus impostos futurs:** Cada any et dedueixes una quota fixa sense que surtin diners nous de la teva butxaca.\n*   **Taules Oficials:** Hisenda fixa límits. Per a equips informàtics, sol ser un màxim del 26% anual.\n\nEn AUTOGEST, la secció d'Actius calcula les taules d'amortització de forma automàtica."
    },
    {
      "id": "fisc-iva-tipos",
      "title": "Tipus d'IVA (21%, 10%, 4%, 0%)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "303",
        "Hisenda",
        "Devengado",
        "Soportado"
      ],
      "summary": "Quin percentatge has de cobrar segons el teu sector i servei.",
      "content": "### Ets un Recaptador d'Impostos\n\nL'Impost sobre el Valor Afegit (IVA) no són diners teus; són d'Hisenda. Tu només actues com a recaptador quan cobres als teus clients.\n\n**Tipus vigents a Espanya:**\n*   **General (21%):** S'aplica per defecte a gairebé tots els serveis professionals, comerç, tecnologia, etc.\n*   **Reduït (10%):** Hostaleria, transport de viatgers, aliments en general i productes sanitaris.\n*   **Superreduït (4%):** Pa, llet, ous, fruites, llibres, diaris i medicaments.\n*   **Exempt (0%):** Educació reglada, sanitat, serveis mèdics, psicologia i assegurances.\n\n**Atenció:** En les operacions exemptes (ex. impartir classes particulars), no cobres IVA però tampoc et pots deduir l'IVA de les teves compres."
    },
    {
      "id": "fisc-isp",
      "title": "Inversió del Subjecte Passiu (ISP)",
      "category": "fiscal",
      "tags": [
        "ISP",
        "IVA",
        "Facturación",
        "Intracomunitario"
      ],
      "summary": "Quan facturar sense IVA i que el liquidi el client.",
      "content": "### Què és la Inversió del Subjecte Passiu?\n\nNormalment, qui emet la factura és qui cobra l'IVA i l'ingressa a Hisenda. En la **Inversió del Subjecte Passiu (ISP)**, aquest paper s'inverteix: emets la factura **sense IVA**, i és el teu client (que ha de ser una altra empresa o professional) qui s'encarrega d'autorepercutir-se'l i declarar-lo davant d'Hisenda.\n\n**Casos més habituals:**\n1.  **Sector de la Construcció:** Reformes, obres i execucions d'obra contractades entre contractistes i subcontractistes.\n2.  **Operacions Intracomunitàries (VIES):** Serveis i vendes entre empreses de diferents països de la UE.\n3.  **Ferralla, metalls i residus:** Comerç de materials reciclats.\n\n**Requisits Clau:**\n*   Has d'incloure obligatòriament la menció legal a la factura: *'Operació amb inversió del subjecte passiu d\\'acord amb l\\'Art. 84.Un.2n de la Llei 37/1992 de l\\'IVA'*.\\n*   En AUTOGEST, n'hi ha prou amb marcar la casella 'Inversió del Subjecte Passiu' en confeccionar la factura i el programa aplicarà el tipus al 0% i afegirà el text legal preceptiu."
    },
    {
      "id": "fisc-retenciones",
      "title": "Retencions d'IRPF (15%, 7%)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Retención",
        "Facturas",
        "Profesionales"
      ],
      "summary": "Quan aplicar retenció a les teves factures emeses.",
      "content": "### Què és la retenció a la factura?\n\nSi la teva alta a l'IAE és de la Secció 2 (Professionals) i factures a una altra **empresa o autònom espanyol**, has d'aplicar retenció d'IRPF a la teva factura. El client et reté aquests diners i els ingressa en nom teu a Hisenda com una bestreta del teu IRPF anual.\n\n**Percentatges oficials:**\n*   **General (15%):** El tipus habitual per a tots els autònoms professionals.\n*   **Nous Autònoms (7%):** Pots aplicar-te el 7% durant l'any en què et dones d'alta i els 2 següents, sempre que no hagis estat d'alta en els 12 mesos anteriors. (Cal comunicar-ho per escrit al client).\n\n**Regla d'Or:** Si més del 70% dels teus ingressos porten retenció, estàs exempt de presentar el Model 130 cada trimestre!"
    },
    {
      "id": "fisc-recargo",
      "title": "Recàrrec d'Equivalència",
      "category": "fiscal",
      "tags": [
        "Recargo",
        "Equivalencia",
        "Minoristas",
        "Comercio"
      ],
      "summary": "El règim especial d'IVA per a botigues i petits comerços.",
      "content": "### El Règim per a Comerciants Minoristes\n\nSi vens productes físics (no fabricats per tu) directament al consumidor final (ex. una botiga de roba, quiosc, sabateria), la llei t'obliga a tributar en el **Recàrrec d'Equivalència**.\n\n**Com funciona?**\n1.  **En les teves compres:** El teu proveïdor et cobrarà l'IVA habitual més un extra (recàrrec). Per exemple, en tipus general et cobrarà el 21% d'IVA + 5,2% de recàrrec.\n2.  **En les teves vendes:** Cobres l'IVA als teus clients però te'l quedes tu. **No has de presentar el Model 303 d'IVA ni pagar IVA a Hisenda cada trimestre!**\n3.  **Avantatge:** T'estalvies la burocràcia de l'IVA trimestral i els llibres de factures emeses.\n4.  **Inconvenient:** No pots recuperar l'IVA de les teves despeses i inversions (ordinador, local, lloguers)."
    },
    {
      "id": "autonomo-colaborador",
      "title": "Autònom Col·laborador (Familiar en RETA)",
      "category": "fiscal",
      "tags": [
        "Autónomo Colaborador",
        "Familiar",
        "RETA",
        "Bonificación",
        "Nómina",
        "IRPF"
      ],
      "summary": "Règim especial per a cònjuges i familiars directes que treballen al negoci de l'autònom titular: bonificacions RETA, nòmina sense IVA i deducció en l'IRPF.",
      "content": "### Què és l'Autònom Col·laborador?\n\nÉs el **cònjuge o familiar directe fins a 2n grau de consanguinitat o afinitat** (fills, pares, germans, néts, avis, sogres o cunyats) que **conviu a la mateixa llar** i treballa de manera **habitual** (no puntual) al negoci de l'autònom titular.\n\n**1. Seguretat Social (RETA i Bonificacions):**\n* S'ha de donar d'alta a la Seguretat Social com a **Familiar Col·laborador del RETA**.\n* Gaudeix d'una **bonificació en la quota d'autònoms del 50% durant els primers 18 mesos** i del **25% durant els 6 mesos següents** (un total de **24 mesos**).\n\n**2. Inexistència d'IVA i d'Alta a Hisenda:**\n* El col·laborador **NO es dóna d'alta a Hisenda** (sense Model 036/037), **NO emet factures** i **NO presenta el Model 303 d'IVA ni el Model 130**.\n\n**3. IRPF i Nòmina (Despesa Deduïble per al Titular):**\n* Els seus ingressos tributen com a **Rendiments del Treball** mitjançant **nòmina mensual** (amb retenció declarada al Model 111/190).\n* Per a l'autònom titular, el salari brut i la quota d'autònoms del col·laborador (si l'assumeix el negoci) són una **despesa 100% deduïble de personal** en l'IRPF.\n\n**4. Enfocament a Autogest:**\n* Registra-ho a **Despeses (Gastos) > Categoria 'Personal / Nóminas' o 'Seguridad Social'**, **mai** com a factura de proveïdor amb IVA.",
      "action": {
        "text": "Registrar Despesa de Personal",
        "view": "gastos"
      }
    },
    {
      "id": "fisc-rendimiento",
      "title": "Rendiment Net (El Cor del teu Negoci)",
      "category": "fiscal",
      "tags": [
        "Rendimiento",
        "Beneficio",
        "IRPF",
        "RETA"
      ],
      "summary": "La xifra sobre la qual es calculen els teus impostos i la teva quota d'autònoms.",
      "content": "### El Concepte Vital de l'Autònom\n\nEl **Rendiment Net** és simplement el benefici real de la teva activitat econòmica:\n\n`Rendiment Net = Ingressos Computables - Despeses Deduïbles`\n\n**Per què és tan important?**\n1.  **Per a l'IRPF (Model 130/Renda):** Pagaràs un 20% trimestral a compte sobre aquesta xifra exacta. Com més despeses legals justifiquis, menor serà el rendiment net i menys IRPF pagaràs.\n2.  **Per a la teva Quota d'Autònoms (RETA):** Des del 2023, la Seguretat Social agafa el teu Rendiment Net, li aplica una rebaixa del 7% (despeses de difícil justificació) i cerca aquesta xifra en una taula de 15 trams. El tram en què caiguis dictarà quant has de pagar de quota mensual.\n\nA AUTOGEST, sempre podràs veure l'estimació del teu rendiment net a la targeta del 'Model 130'."
    },
    {
      "id": "fisc-intl-ue",
      "title": "Operacions Intracomunitàries (Unió Europea)",
      "category": "fiscal",
      "tags": [
        "Internacional",
        "VIES",
        "ROI",
        "Modelo 349",
        "Unión Europea"
      ],
      "summary": "Com facturar al 0% d'IVA a clients europeus amb el ROI/VIES.",
      "content": "### El Registre VIES i el ROI\n\nSi treballes amb empreses o professionals d'altres països de la Unió Europea (com facturar a una empresa alemanya o pagar anuncis a Google Ireland), necessites estar donat d'alta al **ROI (Registre d'Operadors Intracomunitaris)**. Se sol·licita mitjançant el Model 036.\n\nUn cop Hisenda aprova la teva alta, t'inclouran en el cens europeu **VIES**, i el teu NIF passarà a ser un 'NIF-IVA' (ex. ES12345678Z).\n\n**La Regla d'Or de l'IVA Europeu:**\n*   Si **tu i el teu client** esteu al VIES: La factura s'emet al **0% d'IVA**.\n*   Si el teu client europeu **NO** està al VIES (ex. vens els teus serveis a un particular a França): Has de cobrar-li l'IVA corresponent (llevat de règims especials de Finestreta Única OSS).\n\n**Obligacions Extra: El Model 349**\nCom que Hisenda no et cobrarà l'IVA d'aquestes factures, exigeix un control creuat amb la resta de països. Estàs obligat a presentar el **Model 349** (trimestral o mensual), que és una declaració purament *informativa* on indiques a Hisenda les vendes a clients de la UE amb NIF-IVA.\n\n*(Recorda que si qui compra ets tu, s'aplica la Inversió del Subjecte Passiu al Model 303).\\n\\n**A AUTOGEST:**\nEn crear un client i seleccionar 'País de la UE (Empresa/VIES)', AUTOGEST aplica automàticament l'exempció d'IVA per operació intracomunitària."
    },
    {
      "id": "fisc-intl-ext",
      "title": "Exportacions i Importacions (Fora de la UE)",
      "category": "fiscal",
      "tags": [
        "Exportación",
        "Importación",
        "Internacional",
        "EEUU",
        "Aduanas"
      ],
      "summary": "Facturar als EUA, Llatinoamèrica o el Regne Unit sense cometre errors.",
      "content": "### Facturar a la resta del món\n\nQuan treballes amb països que no pertanyen a la Unió Europea (ex. Estats Units, Mèxic, Regne Unit després del Brexit, Suïssa), les regles canvien.\n\n**1. Venda de Serveis a Professionals o Empreses:**\nSi prestes un servei (disseny, programació, consultoria) a una empresa extracomunitària, la factura s'emet **sense IVA**. Això es considera una exportació de serveis. El servei 'es localitza' al país del destinatari.\n\n**2. Venda de Béns Físics:**\nSi vens una taula física i l'envies a Nova York, també va **sense IVA**, però hauràs de tramitar el DUA d'exportació a la duana.\n\n**El Parany del Model 303:**\nMolts autònoms pensen: *'Com que la factura al meu client dels EUA va sense IVA, no l'he de posar al trimestre del Model 303'*. **ERROR GREU!**\nHas d'incloure absolutament totes les teves vendes extracomunitàries a les caselles específiques d'exportacions del teu Model 303. Així justifiques a Hisenda per què tens ingressos elevats sense liquidar IVA (en estar exempt per llei).\n\n**A AUTOGEST:**\nSeleccionant el tipus de client 'Fora de la UE / Exportació', l'eina elimina l'IVA i agrupa automàticament l'import a la casella d'exportacions de la teva estimació del Model 303."
    },
    {
      "id": "fisc-intl-divisas",
      "title": "Facturació en Moneda Estrangera",
      "category": "app",
      "tags": [
        "Divisas",
        "Moneda",
        "Dólares",
        "Libras",
        "Internacional"
      ],
      "summary": "Tipus de canvi oficials i diferències de canvi a l'IRPF.",
      "content": "### Treballar en Dòlars, Lliures o Iens\n\nSi tens clients internacionals, és habitual que et demanin que la factura estigui en la seva moneda local, per exemple, Dòlars Nord-americans (USD).\n\n**La Regla d'Hisenda sobre el Contravalor en Euros:**\nPots emetre i enviar al teu client una factura en la moneda que vulguis. Tanmateix, per a la teva comptabilitat i els teus impostos a Espanya (on pagues en Euros), necessites fixar un tipus de canvi.\n\nLa normativa exigeix que facis servir el **tipus de canvi venedor fixat pel Banc d'Espanya** corresponent a la data de meritació (la data en què vas realitzar el servei o vas enviar el producte).\n\n**Bones Pràctiques recomanades:**\n1.  Afegeix una nota al peu de la teva factura indicant l'equivalent en Euros. (Ex: *'Contravalor total a efectes fiscals: 1.150,00 EUR'*).\n2.  Si la factura és en Dòlars, registra-la a la teva comptabilitat (a AUTOGEST) emprant l'**equivalent en Euros** el dia que emets la factura. Si quan el client et paga, el canvi de divisa ha variat (ex. el dòlar ha baixat i reps menys euros al banc), aquesta diferència es comptabilitzarà a final d'any com una 'despesa per diferències negatives de canvi' (o ingrés si és a favor teu)."
    },
    {
      "id": "master-vehiculos",
      "title": "Deducció de Vehicles d'Empresa",
      "category": "ahorro",
      "tags": [
        "Vehicles",
        "Afectació",
        "Benzina",
        "IRPF",
        "IVA"
      ],
      "summary": "Com afecta el teu cotxe d'empresa als impostos i què et pots deduir.",
      "content": "### Vehicles i Afectació Fiscal\n\nHisenda és molt exigent amb els vehicles. Per norma general, per a autònoms (IRPF), un turisme **no és deduïble** a menys que estigui afectat al 100% a l'activitat econòmica (com ara taxistes o transportistes).\n\n**En el cas de l'IVA (Model 303):**\nLa llei permet una presumpció d'afectació del **50%** per a turismes comercials, el que significa que pots deduir-te la meitat de l'IVA de la compra del cotxe, del combustible, peatges i reparacions.\n\n**A AUTOGEST:**\nEn donar d'alta un vehicle al Mestre de Vehicles, podràs especificar el seu % d'afectació. Quan afegeixis una despesa de benzina i la vinculis a aquest vehicle, l'aplicació calcularà automàticament la quota deduïble exacta."
    },
    {
      "id": "master-inmuebles",
      "title": "Deducció de Subministraments (Habitatge/Oficina)",
      "category": "ahorro",
      "tags": [
        "Immobles",
        "Subministraments",
        "Habitatge",
        "Llum",
        "Internet"
      ],
      "summary": "Aprèn a deduir la llum, l'aigua i internet si treballes des de casa.",
      "content": "### Treballar des de casa\n\nSi has notificat a Hisenda (Model 036/037) que fas servir una part del teu habitatge habitual per treballar, tens dret a deduir una part dels subministraments (llum, aigua, gas, internet).\n\n**La fórmula legal d'Hisenda:**\nS'aplica un **30% de deducció** sobre la proporció dels metres quadrats afectats.\n*Exemple:* Si casa teva té 100m² i el teu despatx 20m² (20% de la casa), podràs deduir el 30% d'aquest 20%. És a dir, el **6%** del total de la factura de la llum.\n\n**A AUTOGEST:**\nRegistra el teu immoble al Mestre d'Immobles, indica els metres totals i els afectats. Quan registris una factura de subministraments, vincula-la a l'immoble i el sistema n'extreurà automàticament la fracció deduïble."
    },
    {
      "id": "master-empleados",
      "title": "Despeses de Personal i Nòmines",
      "category": "fiscal",
      "tags": [
        "Treballadors",
        "Nòmines",
        "IRPF",
        "Seguretat Social"
      ],
      "summary": "Gestió dels costos laborals i obligacions fiscals.",
      "content": "### Obligacions en contractar personal\n\nContractar treballadors implica dues grans sortides de diners mensuals que has de registrar a la teva comptabilitat:\n\n1.  **Nòmina Líquida:** El que rep el treballador al compte bancari.\n2.  **Seguretat Social:** La quota empresarial a la Seguretat Social (aproximadament un ~30% extra sobre el salari brut).\n\nA més, actues com a recaptador tributari: cada mes rets una part d'IRPF a la nòmina del treballador, que hauràs d'ingressar a Hisenda trimestralment mitjançant el **Model 111**.\n\n**A AUTOGEST:**\nDóna d'alta els teus empleats al Mestre de Treballadors. En registrar les nòmines, l'eina separarà automàticament la despesa deduïble de les retencions a liquidar."
    },
    {
      "id": "jurisdiccion-territorial",
      "title": "Hisendes Forals vs AEAT",
      "category": "fiscal",
      "tags": [
        "Hisenda",
        "Navarra",
        "País Basc",
        "AEAT",
        "Foral"
      ],
      "summary": "Diferències clau en tributar en règim comú o règim foral.",
      "content": "### Règim Comú vs Règim Foral\n\nA Espanya existeixen diferents normatives fiscals segons el teu domicili tributari. La major part del territori tributa sota l'**AEAT (Agència Estatal d'Administració Tributària)**, però el País Basc i Navarra compten amb les seves pròpies Hisendes Forals.\n\n**Diferències principals:**\n*   **Trams d'IRPF i Mínims:** Els trams autonòmics i els mínims personals varien substancialment.\n*   **Models d'Impostos:** Tot i que l'IVA és similar (ex. Model 303 vs Model F69), els terminis i plataformes de presentació canvien.\n*   **TicketBAI / Batuz:** Si tributes a les Hisendes Forals basques, estàs obligat a utilitzar sistemes de facturació electrònica encriptada (TicketBAI).\n\n**A AUTOGEST:**\nSelecciona la teva Jurisdicció Territorial a Configuració per adaptar càlculs i llindars a la teva normativa local."
    },
    {
      "id": "dashboard-crm",
      "title": "Gestió de Clients (CRM) i Fiscalitat",
      "category": "app",
      "tags": [
        "CRM",
        "Clients",
        "VIES",
        "Fiscalitat"
      ],
      "summary": "Per què és crucial configurar bé el tipus fiscal de cada client.",
      "content": "### El Tipus Fiscal del Client\n\nNo totes les factures porten IVA. Depenent d'on estigui el teu client i de la seva naturalesa jurídica, les regles canvien dràsticament.\n\nAl **CRM d'AUTOGEST**, en crear un client has d'especificar la seva tipologia fiscal:\n*   **Nacional (Espanya):** S'aplicarà l'IVA i l'IRPF estàndard.\n*   **Unió Europea (Empreses / B2B):** Si compta amb NIF intracomunitari (inscrit al VIES), la factura s'emet sense IVA (Inversió del Subjecte Passiu) i es reflecteix al Model 349.\n*   **Exportació (Fora de la UE):** Factures exemptes d'IVA per operacions exteriors.\n\n**A AUTOGEST:**\nEn triar el client a l'editor, l'aplicació ajusta automàticament els impostos i les mencions legals pertinents."
    },
    {
      "id": "dashboard-contratos",
      "title": "Control de Projectes i Contractes",
      "category": "app",
      "tags": [
        "Projectes",
        "Contractes",
        "Rendibilitat",
        "Pressupostos"
      ],
      "summary": "Agrupa pressupostos i factures per mesurar l'èxit i rendibilitat d'un treball.",
      "content": "### Seguiment de Projectes Comercials\n\nEn l'activitat empresarial, emetre una factura és només el pas final. L'èxit requereix monitorar acords, fites de lliurament i terminis de cobrament.\n\n**Mètriques Clau:**\n*   **Desviació de Pressupost:** Compara els pressupostos inicials amb la facturació real.\n*   **Estat de Cobrament:** Controla que es compleixin els terminis acordats.\n*   **Marges Reals:** Vincula despeses i subcontractacions específiques al projecte.\n\n**A AUTOGEST:**\nEl mòdul de Contractes i Projectes permet agrupar documents sota un mateix expedient per avaluar la rendibilitat neta en temps real."
    },
    {
      "id": "ventas-inventario",
      "title": "Venda de Béns i Recàrrec d'Equivalència",
      "category": "fiscal",
      "tags": [
        "Vendes",
        "Béns",
        "Recàrrec Equivalència",
        "IVA"
      ],
      "summary": "Diferències fiscals en vendre productes físics en lloc de serveis.",
      "content": "### Venda de Productes vs Serveis\n\nLa venda de mercaderies comporta regles fiscals específiques:\n\n*   **Compres d'Existències:** Es computen com a compres de mercaderies per a la revenda.\n*   **Recàrrec d'Equivalència:** Règim obligatori per a comerciants minoristes autònoms. Es paga un recàrrec addicional a les compres i no es presenta el Model 303.\n*   **Sense Retenció d'IRPF:** Les factures per venda de béns no porten retenció d'IRPF.\n\n**A AUTOGEST:**\nActiva l'opció de Vendes i Inventari a Configuració per gestionar el teu catàleg de productes i tarifes."
    },
    {
      "id": "servicios-profesionales",
      "title": "Serveis Professionals i Retencions",
      "category": "fiscal",
      "tags": [
        "Serveis",
        "IRPF",
        "Retencions",
        "Professionals"
      ],
      "summary": "Com aplicar l'IRPF a les teves factures si prestes serveis professionals.",
      "content": "### Activitats Professionals i Retencions\n\nEls autònoms que presten serveis intel·lectuals o tècnics han d'aplicar retenció d'IRPF en facturar a empreses o altres professionals a Espanya.\n\n**Percentatges de Retenció:**\n*   **General (15%):** S'aplica de forma estàndard.\n*   **Reduïda (7%):** Disponible durant el primer any d'alta i els dos següents per a nous autònoms.\n*   **Particulars (B2C):** No s'aplica retenció a consumidors finals.\n\n**Exempció del Model 130:**\nSi més del 70% de la teva facturació porta retenció, pots quedar exempt de presentar el Model 130 trimestral.\n\n**A AUTOGEST:**\nConfigura la teva retenció per defecte i s'aplicarà automàticament a les teves factures."
    },
    {
      "id": "discapacidad-info",
      "title": "Bonificacions per Discapacitat",
      "category": "ahorro",
      "tags": [
        "Discapacitat",
        "Bonificacions",
        "Seguretat Social",
        "IRPF"
      ],
      "summary": "Avantatges fiscals i laborals per a autònoms amb discapacitat reconeguda.",
      "content": "### Grau de Discapacitat Reconegut\n\nEls treballadors autònoms amb un grau de discapacitat reconegut **igual o superior al 33%** tenen dret a bonificacions fiscals i laborals a Espanya.\n\n**Avantatges Principals:**\n*   **Tarifa Reduïda a la Seguretat Social:** Ampliació del període de tarifa plana de cotització fins a 24 o 36 mesos.\n*   **Increment del Mínim Personal a l'IRPF:** El mínim exempt s'eleva en 3.000 € (discapacitat ≥ 33%) o 9.000 € (≥ 65% o amb necessitat d'ajuda de tercers).\n*   **Deducció per Treballador Actiu:** Desgravació addicional sobre el rendiment net.\n\n**A AUTOGEST:**\nActivar la condició de discapacitat al teu perfil fiscal actualitza automàticament els mínims exempts a totes les simulacions."
    },
    {
      "id": "fiscal-erd",
      "title": "Entitats de Reduïda Dimensió (ERD)",
      "category": "ahorro",
      "tags": [
        "Societats",
        "ERD",
        "Amortització Accelerada",
        "IRPF"
      ],
      "summary": "Beneficis fiscals per a pimes que facturen menys de 10 milions d'euros.",
      "content": "### Què és una ERD?\n\nSi la xifra de negocis de la teva empresa o activitat en l'exercici anterior va ser **inferior a 10 milions d'euros**, la llei et considera Entitat de Reduïda Dimensió (ERD).\n\n**Incentius Fiscals Destacats:**\n1.  **Llibertat d'Amortització:** Si crees ocupació, pots deduir immediatament noves inversions en actius materials.\n2.  **Amortització Accelerada:** Pots multiplicar per 2 el coeficient lineal màxim de les taules oficials, reduint el benefici tributable.\n3.  **Reserva d'Anivellament (Societats):** Permet minorar la base imposable de l'any fins a un 10% per compensar possibles pèrdues en 5 anys.\n\n**A AUTOGEST:**\nAl Simulador Fiscal, en activar ERD, la plataforma projectarà els escenaris d'amortització accelerada dels teus actius."
    },
    {
      "id": "regla-prorrata",
      "title": "La Regla de la Prorrata d'IVA",
      "category": "fiscal",
      "tags": [
        "Prorrata",
        "IVA",
        "Despeses Comunes",
        "Activitat Mixta"
      ],
      "summary": "Com deduir l'IVA quan combines activitats subjectes i exemptes.",
      "content": "### Activitats Mixtes i la Prorrata\n\nSi ets un professional amb dues activitats (ex. metge [Exempt d'IVA] i alhora perit per a asseguradores [Subjecte a IVA]), s'aplica la **Regla de la Prorrata**.\n\nCom que generes ingressos amb IVA i sense, no pots deduir tot l'IVA suportat en compres generals.\n\n**Com funciona?**\n*   Despeses exclusives de l'activitat subjecta: 100% deduïbles.\n*   Despeses exclusives de l'activitat exempta: 0% deduïbles.\n*   **Despeses comunes (internet, lloguer, ordinador):** S'aplica el percentatge de les vendes amb IVA sobre el total.\n\n*Exemple:* Si el 40% de la facturació porta IVA, només pots deduir el 40% de l'IVA del telèfon.\n\n**A AUTOGEST:**\nIntrodueix les teves proporcions i el sistema calcularà la quota exacta d'IVA a liquidar al Model 303."
    },
    {
      "id": "actividad-exenta-iva",
      "title": "Activitats Exemptes d'IVA (Art. 20)",
      "category": "fiscal",
      "tags": [
        "Exempció",
        "IVA",
        "Article 20",
        "Sanitat",
        "Educació"
      ],
      "summary": "Què implica no cobrar IVA i com afecta les teves deduccions.",
      "content": "### L'Article 20 de la Llei de l'IVA\n\nLa Llei d'IVA eximeix certes activitats per ser essencials o d'interès social. Les més habituals són:\n*   Assistència sanitària i mèdica (metges, odontòlegs, psicòlegs clínics).\n*   Ensenyament oficial i classes particulars sobre plans d'estudi reglats.\n*   Serveis d'assistència social i assegurances.\n\n**L'Efecte en les teves Despeses:**\nEn estar exempt, no cobres IVA als clients, però té una contrapartida: **No pots deduir ni un cèntim d'IVA** de les compres del negoci.\n\nTot l'IVA que paguis s'integra com a major despesa a deduir a l'IRPF, però no es recupera al Model 303."
    },
    {
      "id": "fiscal-ric",
      "title": "Reserva per a Inversions a Canàries (RIC)",
      "category": "ahorro",
      "tags": [
        "Canàries",
        "RIC",
        "ZEC",
        "Inversió"
      ],
      "summary": "Incentius fiscals d'alta intensitat per a residents fiscals a Canàries.",
      "content": "### La Reserva per a Inversions a Canàries (RIC)\n\nEl Règim Econòmic i Fiscal (REF) de les Illes Canàries inclou un dels incentius més potents d'Europa: la **RIC**.\n\n**En què consisteix?**\nPermet a autònoms i societats reduir la base imposable d'IRPF o Impost sobre Societats **fins a un 90%** dels seus beneficis no distribuïts.\n\n**El Compromís de Reinversió:**\nAquests fons s'han de dotar a la reserva i **reinvertir** en un termini màxim de 3 anys en el desenvolupament econòmic de Canàries (instal·lacions, equipaments o contractació).\n\n**A AUTOGEST:**\nConfigurar la teva seu a Canàries activa eines d'estimació de la RIC per optimitzar la teva tributació."
    },
    {
      "id": "help-ayudas-oportunidades",
      "title": "Bústia d'Oportunitats i Subvencions (Zero-Knowledge)",
      "category": "app",
      "tags": [
        "app",
        "ajudes",
        "subvencions",
        "kit digital",
        "privacitat",
        "zero-knowledge"
      ],
      "summary": "Com funciona el matching local de subvencions i ajudes públiques amb privacitat absoluta.",
      "content": "La **Bústia d'Oportunitats Fiscals i Subvencions** d'AUTOGEST t'avisa de convocatòries públiques vigents (Kit Digital, bonificacions de contractació, deduccions R+D o ajudes autonòmiques) compatibles amb el teu negoci.\n\n###  Privacitat Absoluta (Zero-Knowledge)\nA diferència d'altres serveis al núvol que recopilen les teves dades financeres:\n* **Descàrrega anònima:** L'app descarrega passivament el catàleg públic oficial (`ayudas.json`).\n* **Matching 100% al teu dispositiu:** El motor Javascript avalua localment les regles contra la teva base de dades (territori fiscal, epígrafs IAE, facturació real i empleats).\n* **Sense fugues de dades:** Ni el teu NIF, ni les teves factures ni els teus comptes bancaris surten mai d'aquest dispositiu.\n\n###  Accions Disponibles\n* **Veure Convocatòria Oficial:** Accedeix directament a la Seu Electrònica oficial o al DOGC/BOE per iniciar la sol·licitud.\n* **Preferits i Gestió:** Marca ajudes amb estrella per tenir-les presents o descarta les que no t'interessin."
    },
    {
      "id": "contrato-prestamo-socio-sociedad",
      "title": "Contracte de Préstec Soci - Societat (Art. 18 LIS)",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "LIS",
        "Modelo 600",
        "Modelo 123"
      ],
      "summary": "Regulació de préstecs entre socis i SL amb tipus d'interès de mercat, Model 123 i Model 600.",
      "content": "### Què és el Contracte de Préstec Soci - Societat?\nÉs el document jurídic que formalitza el lliurament de capital entre un soci i la seva societat mercantil com a operació vinculada conforme a l'**article 18 de la Llei de l'Impost sobre Societats (LIS)**.\n\n### Requisits Legals i Fiscals Obligatoris:\n1. **Tipus d'Interès de Mercat**: El tipus nominal no pot ser 0%. S'ha de fixar a valor de mercat per evitar sancions d'Hisenda.\n2. **Quadre d'Amortització**: Ha de definir terminis de devolució i quotes mensuals constants.\n3. **Model 600 (ITP-AJD)**: S'ha de presentar en **30 dies** a l'Agència Tributària Autonòmica (operació exempta) per donar **data fefaent**.\n4. **Model 123 (Retenció del 19%)**: La SL ha de retenir el 19% dels interessos pagats al soci i liquidar-lo trimestralment.",
      "action": {
        "text": "Obrir Redactor de Contractes",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-arrendamiento-socio-sl",
      "title": "Arrendament d'Immoble Soci a Societat",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "Alquiler",
        "Modelo 115",
        "Modelo 180"
      ],
      "summary": "Contracte de lloguer de local o oficina del soci a la SL amb retenció del 19% i Model 115.",
      "content": "### Què és l'Arrendament Soci - Societat?\nÉs el contracte mitjançant el qual el soci cedeix en lloguer un immoble privatiu a la seva pròpia empresa per al desenvolupament de l'activitat econòmica.\n\n### Claus Fiscals:\n* **Preus de Mercat**: El preu s'ha d'ajustar al valor de mercat de la zona.\n* **Retenció d'IRPF (19%)**: La societat reté el 19% mensual i el liquida al **Model 115** trimestralment.",
      "action": {
        "text": "Redactar Contracte de Lloguer",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-servicios-socio-sl",
      "title": "Prestació de Serveis Soci - SL",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "Servicios",
        "Precios de Transferencia",
        "IRPF"
      ],
      "summary": "Suport probatori documental dels honoraris professionals del soci per justificar operacions vinculades davant d'Hisenda (art. 18 LIS).",
      "content": "### Per què formalitzar els serveis del soci?\nQuan un soci fa treballs per a la seva societat, Hisenda exigeix justificar que les retribucions corresponen a **serveis reals a valor de mercat** (art. 18 LIS).\n\n### Avantatges:\n1. **Evita Sancions**: Desvirtua la presumpció de dividends encoberts.\n2. **Despesa Deduïble a la SL**: Justifica la despesa en l'Impost sobre Societats.",
      "action": {
        "text": "Generar Contracte de Serveis",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-retribucion-flexible",
      "title": "Acord de Retribució Flexible (Art. 42.3 LIRPF)",
      "category": "contratos",
      "tags": [
        "Laboral",
        "Nómina",
        "IRPF",
        "Exenciones",
        "Art. 42 LIRPF"
      ],
      "summary": "Optimització fiscal de nòmina amb assegurança mèdica, escoleta i tiquets restaurant exempts d'IRPF.",
      "content": "### Què és la Retribució Flexible?\nPermet substituir fins al **30% del salari brut** per serveis en espècie totalment exempts d'IRPF segons l'**art. 42.3 LIRPF**.\n\n### Conceptes Exempts:\n* **Assegurança Mèdica**: Fins a **500 €/any** per membre familiar.\n* **Xecs Escoleta**: 100% exempts sense límit.\n* **Tiquets Restaurant**: Fins a **11 €/dia laborable**.\n* **Targeta Transport**: Fins a **1.500 €/any**.",
      "action": {
        "text": "Simular Retribució Flexible",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-nda-confidencialidad",
      "title": "Acord de Confidencialitat i No Competència (NDA)",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "NDA",
        "Secretos Empresariales",
        "Protección"
      ],
      "summary": "Protecció de secrets empresarials, know-how i bases de dades amb clàusula penal.",
      "content": "### Què és un Acord de Confidencialitat (NDA)?\nProtegeix informació sensible, secrets industrials i carteres de clients sota la **Llei 1/2019 de Secrets Empresarials**.\n\n### Punts Clau:\n* **No Competència**: Evita la captació de clients.\n* **Clàusula Penal**: Fixa una indemnització automàtica per incompliment.",
      "action": {
        "text": "Redactar Acord NDA",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-vivienda",
      "title": "Arrendament d'Habitatge Habitual / Temporada",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "LAU",
        "Alquiler",
        "Fianza"
      ],
      "summary": "Contracte segons la Llei d'Arrendaments Urbans (LAU) amb dipòsit obligatori de fiança a l'INCASÒL.",
      "content": "### Marc Jurídic LAU\nRegit per la **Llei 29/1994 (LAU)** amb dipòsit preceptiu de fiança a l'organisme oficial de la comunitat autònoma.",
      "action": {
        "text": "Redactar Contracte d'Habitatge",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-despacho-opcion-compra",
      "title": "Arrendament de Despatx amb Opció a Compra",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "Opción Compra",
        "Inversión",
        "Modelo 115"
      ],
      "summary": "Lloguer de seu amb prima d'opció, descompte de rendes i dret preferent d'adquisició.",
      "content": "### Opció de Compra\nCombina lloguer comercial amb un dret unilateral de compra a preu tancat, deduint les rendes satisfetes.",
      "action": {
        "text": "Redactar Opció a Compra",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-comodato-cesion-espacio",
      "title": "Cessió Gratuïta d'Ús / Comodat d'Espai",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "Comodato",
        "AEAT",
        "Gratuito"
      ],
      "summary": "Justificació fefaent davant l'AEAT de l'ús d'oficina o local sense lloguer presumpte ni IVA.",
      "content": "### Comodat (Arts. 1740-1752 Codi Civil)\nCessió gratuïta d'un espai per a l'activitat econòmica que justifica el domicili fiscal sense generar obligacions d'IVA o IRPF ficticis.",
      "action": {
        "text": "Redactar Contracte de Comodat",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-prestacion-servicios-obra",
      "title": "Prestació de Serveis / SLA / Obra i Servei",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Servicios",
        "SLA",
        "Hitos",
        "Penalizaciones"
      ],
      "summary": "Definició de fites, entregables, bestretes, penalitzacions per demora i propietat intel·lectual.",
      "content": "### Contracte Mercantil de Serveis\nFormalitza projectes amb fites de pagament, bestretes, garanties i clàusules de penalització per retard.",
      "action": {
        "text": "Redactar Contracte de Serveis",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-reconocimiento-deuda",
      "title": "Reconeixement de Deute i Pla de Pagaments",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Deuda",
        "Insolvencias",
        "Prescripción"
      ],
      "summary": "Interrupció de prescripció (art. 1973 CC), calendari de quotes i pèrdua per insolvència fiscal.",
      "content": "### Protecció davant Impagaments\nAcredita el deute vençut d'una factura impagada, atura la prescripció i justifica la deducció fiscal per insolvència a l'IS/IRPF.",
      "action": {
        "text": "Redactar Reconeixement de Deute",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-plantilla-libre",
      "title": "Plantilla Lliure de Contracte Professional",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Personalizable",
        "Cláusulas"
      ],
      "summary": "Estructura legal canònica completa a punt per personalitzar amb qualsevol pacte.",
      "content": "### Estructura Canònica\nConté compareixença, expositiu, clàusules lliures i submissió jurisdiccional per a qualsevol acord.",
      "action": {
        "text": "Crear Contracte Lliure",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-prestamo-frances",
      "title": "Quadre d'Amortització per Sistema Francès",
      "category": "contratos",
      "tags": [
        "Financiero",
        "Amortización",
        "Préstamo",
        "Intereses"
      ],
      "summary": "Càlcul de quotes constants i desglossament de capital amortitzat i interessos deduïbles.",
      "content": "### Sistema Francès d'Amortització\nQuotes mensuals constants amb desglossament d'interessos deduïbles i amortització de capital.",
      "action": {
        "text": "Calcular Quadre d'Amortització",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-retribucion-flexible",
      "title": "Simulador de Retribució en Espècie i IRPF",
      "category": "contratos",
      "tags": [
        "Financiero",
        "Nómina",
        "IRPF",
        "Exenciones"
      ],
      "summary": "Càlcul de l'estalvi d'IRPF i increment de salari net disponible amb beneficis exempts.",
      "content": "### Simulador Fiscal de Nòmina\nCalcula l'estalvi anual d'IRPF aplicant el límit del 30% en beneficis en espècie exempts.",
      "action": {
        "text": "Obrir Simulador de Nòmina",
        "view": "contratos"
      }
    },
    {
      "id": "crm-sepa-mandato",
      "title": "Domiciliació Bancària i Mandat SEPA",
      "category": "facturacion",
      "tags": [
        "SEPA",
        "Cobros",
        "Bancos",
        "Mandato"
      ],
      "summary": "Requisits legals del mandat SEPA B2B i Core per cobrar rebuts bancaris a clients.",
      "content": "### Mandat SEPA\nAutorització formal signada pel client per emetre rebuts bancaris directes (IBAN). El mandat B2B elimina el dret de devolució.",
      "action": {
        "text": "Veure Clients CRM",
        "view": "crm"
      }
    },
    {
      "id": "editor-gastos-suplidos",
      "title": "Despeses Suplertes en Facturació",
      "category": "facturacion",
      "tags": [
        "Suplidos",
        "Facturas",
        "IVA",
        "Exento"
      ],
      "summary": "Com facturar pagaments fets en nom del client sense aplicar IVA ni retenció.",
      "content": "### Despeses Suplertes\nPagaments fets en nom del client (taxes, aranzels). La factura original ha d'anar a nom del client i no porten IVA ni IRPF.",
      "action": {
        "text": "Crear Nova Factura",
        "view": "editor"
      }
    },
    {
      "id": "modelo-100-renta",
      "title": "Model 100 (IRPF · Declaració de la Renda)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Renda",
        "Model 100",
        "AEAT",
        "Anual"
      ],
      "summary": "Declaració anual de l'IRPF que liquida els rendiments del treball, capital i activitats davant les retencions practicades.",
      "content": "### Què és el Model 100 de la Renda?\nEl **Model 100** és el document oficial mitjançant el qual els contribuents a Espanya liquiden anualment l'**Impost sobre la Renda de les Persones Físiques (IRPF)** davant l'Agència Tributària.\n\n### Estructura de la Liquidació:\n1. **Rendiments del Treball**: Salaris, pensions públiques de jubilació, prestacions per desocupació i plans de pensions privats rescatats.\n2. **Despeses Deduïbles (Art. 19 LIRPF)**: Seguretat Social, col·legis professionals preceptius (fins a 500 €) i despeses generals sense justificar (2.000 €).\n3. **Reducció per Rendiments del Treball (Art. 20 LIRPF)**: Desgravació aplicable a rendes netes inferiors a 19.747,50 €.\n4. **Mínim del Contribuent i Familiar**: Part de la renda que no tributa per cobrir necessitats vitals (General: 5.550 €; >65 anys: 6.700 €; >75 anys: 8.100 €).\n5. **Quota Íntegra**: Aplicació de l'escala progressiva combinada (tram estatal + autonòmic).\n6. **Deduccions en Quota**: Donacions (80% / 40%), habitatge habitual pre-2013 i deduccions autonòmiques.\n7. **Resultat Final**: Si les retencions pagades superen la quota líquida, el resultat és **a tornar per Hisenda**. Si van ser inferiors, resulta **a ingressar**.",
      "action": {
        "text": "Obrir Simulador de Renda 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "renta-pension-jubilacion",
      "title": "Tributació de les Pensions de Jubilació",
      "category": "fiscal",
      "tags": [
        "Pensió",
        "Jubilats",
        "IRPF",
        "Seguretat Social",
        "Retencions"
      ],
      "summary": "Qualificació de la pensió com a rendiment del treball, límits per a l'obligació de declarar i retencions.",
      "content": "### Com tributa la pensió de jubilació?\nPer a l'Agència Tributària, la pensió pública de jubilació pagada per la Seguretat Social es considera a tots els efectes un **Rendiment del Treball**, idèntic a una nòmina laboral.\n\n### Obligació de Presentar la Declaració:\n*   **Un sol pagador**: Si els teus únics ingressos provenen de la Seguretat Social, el límit que t'obliga a declarar és de **22.000 € anuals**.\n*   **Dos o més pagadors**: Si cobres la pensió i a més rescates un pla de pensions privat o tens un segon pagador superior a 1.500 €/any, el límit baixa a **15.876 € anuals**.\n\n### Consell AUTOGEST:\nPots sol·licitar a la Seguretat Social que augmenti el teu tipus de retenció mensual voluntàriament per evitar un resultat a pagar elevat al juny.",
      "action": {
        "text": "Calcular Previsió de Renda 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "beneficios-fiscales-mayores-65",
      "title": "Avantatges Fiscals per a Majors de 65 i 75 Anys",
      "category": "fiscal",
      "tags": [
        "Jubilats",
        "Majors 65",
        "Habitatge Habitual",
        "Renda Vitalícia",
        "Exempcions"
      ],
      "summary": "Mínim personal incrementat, exempció total per venda d'habitatge habitual i rendes vitalícies.",
      "content": "### Beneficis clau en l'IRPF per a majors de 65 anys:\n\n#### 1. Mínim del Contribuent Incrementat\n*   **General (< 65 anys)**: 5.550 €/any.\n*   **A partir de 65 anys**: Puja a **6.700 €/any**.\n*   **A partir de 75 anys**: Puja a **8.100 €/any**.\n\n#### 2. Exempció per Venda d'Habitatge Habitual (Art. 38.3 LIRPF)\nEls majors de 65 anys que transmetin el seu habitatge habitual estan **100% exempts d'IRPF**, sense cap obligació de reinvertir.\n\n#### 3. Renda Vitalícia Assegurada\nLa venda de segones residències o accions queda exempta fins a **240.000 €** si es reinverteix en una renda vitalícia abans de 6 mesos.",
      "action": {
        "text": "Veure Panell de Beneficis Fiscals",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gastos-salud-dependencia",
      "title": "Deduccions per Salut, Farmàcia i Dependència",
      "category": "gastos",
      "tags": [
        "Salut",
        "Farmàcia",
        "Dependència",
        "Discapacitat",
        "Deduccions Autonòmiques"
      ],
      "summary": "Despeses sanitàries deduïbles, deduccions autonòmiques per òptica/dental i mínims per dependència.",
      "content": "### Despeses de Salut i Desgravació:\nEn l'àmbit autonòmic existeixen deduccions específiques per a despeses sanitàries (dentistes, òptica, podologia), cuidadors de persones dependents a domicili i mínims incrementats per discapacitat (Art. 60 LIRPF).",
      "action": {
        "text": "Registrar Despesa de Salut 💊",
        "view": "gastos"
      }
    },
    {
      "id": "presupuesto-familiar-hogar",
      "title": "Pressupost Familiar i Gestió de l'Estalvi",
      "category": "finanzas",
      "tags": [
        "Llar",
        "Pressupost",
        "Estalvi",
        "Finances Personals",
        "Fons Emergència"
      ],
      "summary": "Mètode 50/30/20, fons d'emergència i control de rebuts recurrents en l'economia domèstica.",
      "content": "### Gestió de Finances Domèstiques:\n*   **Mètode 50/30/20**: 50% necessitats bàsiques, 30% despeses personals i 20% estalvi sistemàtic.\n*   **Fons d'Emergència**: Mantenir entre 3 i 6 mesos de despeses fixes en liquiditat per cobrir imprevistos.",
      "action": {
        "text": "Anar al Panell Principal 🏠",
        "view": "dashboard"
      }
    },
    {
      "id": "deduccion-donaciones-ong",
      "title": "Deducció per Donacions a ONGs i Mecenatge",
      "category": "fiscal",
      "tags": [
        "Donacions",
        "ONG",
        "Llei 49/2002",
        "IRPF",
        "Mecenatge"
      ],
      "summary": "Desgravació del 80% en els primers 250 € i del 40% en l'excés segons la Llei 49/2002.",
      "content": "### Com desgraven les donacions?\n*   **Primers 250 €**: Desgravació directa del **80%** a la quota de l'IRPF.\n*   **Resta d'import**: Desgrava al **40%** (o **45%** si és una donació fidelitzada durant 3 anys a la mateixa entitat).",
      "action": {
        "text": "Simular Donacions en Renda 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "deduccion-vivienda-habitual",
      "title": "Deducció per Habitatge Habitual i Lloguer",
      "category": "fiscal",
      "tags": [
        "Habitatge",
        "Hipoteca",
        "Lloguer",
        "IRPF",
        "Deducció"
      ],
      "summary": "Règim transitori per a hipoteques pre-2013 i deduccions autonòmiques de lloguer.",
      "content": "### Deducció per Habitatge Habitual:\n*   **Hipoteques pre-2013**: Deducció del **15%** sobre una base màxima de 9.040 € (estalvi màxim de 1.356 €/any per titular).\n*   **Lloguer**: Deduccions autonòmiques específiques per a arrendataris segons edat i nivell de renda.",
      "action": {
        "text": "Veure Beneficis Fiscals",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "minimo-familiar-descendientes",
      "title": "Mínims Familiars per Descendents i Fills a Càrrec",
      "category": "fiscal",
      "tags": [
        "Família",
        "Fills",
        "IRPF",
        "Mínim Familiar",
        "Maternitat"
      ],
      "summary": "Imports exempts per nombre de fills, menors de 3 anys i deducció per maternitat.",
      "content": "### Mínim per Descendents:\n*   **1r fill**: 2.400 €/any.\n*   **2n fill**: 2.700 €/any.\n*   **3r fill**: 4.000 €/any.\n*   **4t fill i següents**: 4.500 €/any.\n*   **Menors de 3 anys**: +2.800 € addicionals.\n*   **Maternitat**: 1.200 €/any per fill menor de 3 anys.",
      "action": {
        "text": "Veure Beneficis de la Llar",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "eficiencia-energetica-vivienda",
      "title": "Deduccions per Obres d'Eficiència Energètica",
      "category": "fiscal",
      "tags": [
        "Habitatge",
        "Energia",
        "Eficiència",
        "IRPF",
        "Rehabilitació"
      ],
      "summary": "Deduccions del 20%, 40% i 60% en l'IRPF per obres de millora energètica a l'habitatge.",
      "content": "### Trams de Deducció Energètica:\n*   **20%**: Reducció d'almenys un 7% de la demanda (màxim 1.000 € de deducció).\n*   **40%**: Reducció del 30% de consum no renovable o etiqueta 'A'/'B' (màxim 3.000 €).\n*   **60%**: Rehabilitació d'edificis residencials (fins a 9.000 € acumulats).\n*   *Requisit*: Certificat energètic abans i després de l'obra.",
      "action": {
        "text": "Veure Beneficis de la Llar",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gestion-saldo-inicial-patrimonio",
      "title": "Saldo Inicial, Liquiditat i Patrimoni Net",
      "category": "finanzas",
      "tags": [
        "Saldo Inicial",
        "Liquiditat",
        "Patrimoni",
        "Bancs",
        "Tresoreria"
      ],
      "summary": "Configuració de saldo bancari de partida i càlcul de balanç i patrimoni net personal.",
      "content": "### El Saldo Inicial a AUTOGEST:\nPermet reflectir la liquiditat real dels teus comptes bancaris des del primer dia, actualitzant automàticament els fons disponibles amb cada ingrés i despesa.",
      "action": {
        "text": "Veure Patrimoni i Balanç",
        "view": "patrimonio"
      }
    },
    {
      "id": "libros-registro-oficiales-aeat",
      "title": "Llibres Registre Oficials AEAT (Ordre HAC/773/2019)",
      "category": "fiscal",
      "tags": [
        "AEAT",
        "Llibres Registre",
        "HAC/773/2019",
        "Excel",
        "Inspecció"
      ],
      "summary": "Format normalitzat obligatori dels llibres registre d'IRPF i IVA segons l'Ordre HAC/773/2019 de l'Agència Tributària.",
      "content": "### Què són els Llibres Registre Oficials de l'AEAT?\nL'**Ordre HAC/773/2019** del Ministeri d'Hisenda regula el format normalitzat en full de càlcul (Excel XLSX) que han de portar i conservar tots els contribuents obligats a portar llibres en l'IRPF i en l'IVA (autònoms, arrendadors d'immobles i professionals).\n\n### Fulls Normalitzats Obligatoris:\n*   **Full 1: Llibre d'Ingressos i Factures Expedides**: Recull totes les factures emeses, ingressos per vendes, rendiments professionals o arrendaments, amb NIF del pagador, base imposable, tipus i quota d'IVA, i retencions d'IRPF suportades.\n*   **Full 2: Llibre de Despeses i Factures Rebudes**: Detalla totes les factures i compres rebudes, amb desglossament de despeses deduïbles per activitat, subministraments, quotes a la Seguretat Social, assegurances, comunitat de propietaris i IBI, separant l'IVA suportat deduïble de la despesa computable en IRPF.\n*   **Full 3: Llibre de Béns d'Inversió i Amortitzacions**: Registra tots els actius afectes (immobles arrendats, reformes, maquinària, vehicles i informàtica), indicant valor d'adquisició, data d'inici, amortització anual de l'exercici i amortització acumulada.\n\n### Validesa Jurídica davant Requeriments:\nL'arxiu Excel generat per AUTOGEST compleix al 100% les especificacions de disseny, codificació de tipus de factura i columnes normalitzades de l'AEAT. L'arxiu Excel generat per AUTOGEST s'ajusta estrictament a l'estructura de camps, codificació i columnes normalitzades de l'Ordre HAC/773/2019, facilitant la seva exportació i presentació directa en format electrònic davant de qualsevol requeriment d'informació comptable de l'Agència Tributària.",
      "action": {
        "text": "Descarregar Llibres Registre Oficials",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "rendimientos-capital-inmobiliario",
      "title": "Rendiments del Capital Immobiliari (Lloguers)",
      "category": "fiscal",
      "tags": [
        "Lloguer",
        "Immobles",
        "IRPF",
        "Despeses Deduïbles",
        "Amortització 3%"
      ],
      "summary": "Tributació dels ingressos per arrendament en l'IRPF, despeses deduïbles i càlcul de l'amortització legal del 3%.",
      "content": "### Què són els Rendiments del Capital Immobiliari?\nSón els ingressos íntegres procedents del lloguer o cessió de béns immobles urbans o rústics (habitatges, locals comercials, places de garatge o trasters), sempre que l'arrendament no es realitzi com a activitat econòmica empresarial (sense empleat amb contracte laboral a jornada completa).\n\n### Despeses Fiscalment Deduïbles (Art. 23 LIRPF):\nPer calcular el rendiment net, Hisenda permet restar dels ingressos bruts cobrats totes les despeses necessàries per a la seva obtenció:\n*   **Interessos i Despeses de Finançament**: Interessos d'hipoteques o préstecs destinats a la compra o millora de l'immoble.\n*   **Tributs i Taxes Locals**: IBI (Impost sobre Béns Immobles), taxa d'escombraries, guals i clavegueram.\n*   **Despeses de Comunitat**: Quotes ordinàries i derrames de la comunitat de propietaris assumides per l'arrendador.\n*   **Assegurances**: Pòlisses de la llar, multirisc, responsabilitat civil i assegurances de cobertura d'impagament de lloguer.\n*   **Reparacions i Conservació**: Pintura, arranjament d'instal·lacions o substitució d'elements deteriorats (fins al límit dels ingressos íntegres de l'any).\n*   **Subministraments**: Llum, aigua, gas i internet abonats directament per l'arrendador.\n*   **Amortització de l'Immoble (3% anual)**: Deducció pel deteriorament de l'edifici, equivalent al **3% sobre el major valor** entre el cost d'adquisició satisfet (descomptant el valor del sòl) o el valor cadastral de la construcció.\n\n### Reducció per Arrendament d'Habitatge Habitual:\nSi l'immoble es destina a habitatge permanent de l'inquilí, el rendiment net positiu es beneficia d'una reducció general del 50% (o de fins al 60%-90% en zones de mercat tensat segons la Llei d'Habitatge).",
      "action": {
        "text": "Veure Simulador i Models",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "paquete-gestoria-zip",
      "title": "Paquet Integral per a la Gestoria (.ZIP)",
      "category": "fiscal",
      "tags": [
        "Gestoria",
        "Assessoria",
        "ZIP",
        "Exportació",
        "Auditoria"
      ],
      "summary": "Arxiu comprimit integral amb Llibres Oficials AEAT, factures en PDF, comprovants escanejats i resum executiu.",
      "content": "### Què inclou el Paquet per a la Gestoria d'AUTOGEST?\nL'exportador genera amb un sol clic un arxiu `.zip` exhaustiu i ordenat per carpetes perquè el teu gestor o assessor fiscal liquidi els teus impostos sense trucades ni pèrdues de temps:\n\n*   **Llibre Oficial AEAT (XLSX)**: Full de càlcul normalitzat a l'arrel amb els tres fulls oficials de l'Ordre HAC/773/2019.\n*   **Carpeta `/Facturas_e_Ingresos_PDF/`**: Tots els PDFs de les factures emeses i ingressos del trimestre o any, correlatius i amb numeració oficial.\n*   **Carpeta `/Gastos_y_Recibos/`**: Totes les imatges, PDFs i comprovants de compres, tiquets de despeses, pòlisses d'assegurances, IBI i rebuts comunitaris, acompanyats d'una **fitxa d'auditoria comptable (.txt)** de cada despesa.\n*   **Resum de Liquidació (.txt)**: Informe executiu amb els càlculs previs de les autoliquidacions aplicables (Models 303, 130, 111, 115 o Model 100 de la Renda).\n\n### Avantatges:\nEvita descuits, garanteix que cap despesa deduïble es quedi sense comptabilitzar i proporciona una traçabilitat total entre cada factura i el seu suport documental davant d'una auditoria.",
      "action": {
        "text": "Exportar Paquet per a Gestoria",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "albaranes-entrega-firma",
      "title": "Albarans de Lliurament i Signatura Tàctil",
      "category": "facturacion",
      "tags": [
        "Albarà",
        "Signatura",
        "Facturació",
        "Mercantil",
        "Legal"
      ],
      "summary": "Naturalesa de l'albarà, valor probatori del lliurament i facturació agrupada sense meritació fiscal prematura.",
      "content": "### Què és un Albarà o Nota de Lliurament?\nL'**albarà** (o nota de treball) és un document mercantil que acredita el lliurament físic de mercaderies o l'execució efectiva d'un servei.\n\n### Diferències Clau amb la Factura:\n*   **Sense meritació tributària**: L'albarà **NO genera IVA ni retenció d'IRPF**. No es declara en el Model 303 ni s'anota en els Llibres Registre Oficials d'IVA.\n*   **Sèrie independent**: A AUTOGEST compta amb la sèrie `ALB-YYYY-XXX` per garantir que la correlativitat de les factures ordinàries quedi intacta.\n\n### Valor Jurídic de la Signatura Tàctil en Pantalla:\nEn cas de controvèrsia o impagament, la factura per si sola no demostra que la feina va ser lliurada a satisfacció. Un albarà **signat digitalment en pantalla** pel client constitueix un valuós principi de prova per escrit segons l'article 812.1.2a de la Llei d'Enjudiciament Civil per acreditar la recepció efectiva dels treballs en reclamacions de deute o procediments monitoris, reforçant substancialment la posició del creditor davant de factures emeses unilateralment.\n\n### Facturació Agrupada en 1 Clic:\nPots emetre albarans diaris o setmanals a un mateix client i a final de mes agrupar-los des de l'Historial per generar **una única Factura legal consolidada**, marcant els albarans com a facturats per evitar duplicitats.",
      "action": {
        "text": "Crear Nou Albarà",
        "view": "albaran"
      }
    },
    {
      "id": "modelo-347",
      "title": "Model 347 (Operacions amb Tercers > 3.005,06 €)",
      "category": "fiscal",
      "tags": [
        "347",
        "AEAT",
        "Anual",
        "Informatiu",
        "Clients",
        "Proveïdors"
      ],
      "summary": "Declaració anual informativa obligatòria de clients i proveïdors que superin 3.005,06 € l'any.",
      "content": "### Què és el Model 347?\nEl **Model 347** és una declaració anual informativa on es comuniquen a Hisenda totes les operacions comercials realitzades amb un client o proveïdor l'import acumulat de les quals en l'any natural superi els **3.005,06 € (IVA inclòs)**.\n\n### Regles Essencials:\n1.  **Encreuament de Dades Massiu**: No exigeix pagament d'impostos. El seu propòsit és permetre a l'AEAT creuar el que tu declares haver venut amb el que el teu client declara haver-te comprat.\n2.  **Desglossament Trimestral de Meritació**: La informació s'ha de computar desglossada pel trimestre en què es va meritar l'operació.\n3.  **Termini Oficial**: Es presenta anualment durant tot el mes de **febrer**.\n\n### Operacions Excloses del Model 347:\n*   Factures amb **retenció d'IRPF** practicada (ja declarades en els Models 111 i 190).\n*   Arrendaments subjectes a retenció (ja declarats en els Models 115 i 180).\n*   Operacions intracomunitàries declarades en el Model 349 o exportacions fora de la UE.\n\n### El Quadre 347 al CRM d'AUTOGEST:\nAUTOGEST monitoritza automàticament la teva facturació. Si superes els 3.005,06 € amb un tercer, activa la pastilla `Mod. 347` a la seva fitxa comercial i t'ofereix el **desglossament trimestral en 1 clic** per acarar xifres amb el teu client o proveïdor abans d'enviar el model a Hisenda.",
      "action": {
        "text": "Veure Directori CRM (Clients i Proveïdors)",
        "view": "crm"
      }
    },
    {
      "id": "facturas-rectificativas",
      "title": "Factures Rectificatives i Anul·lacions (Sèries R)",
      "category": "facturacion",
      "tags": [
        "Rectificativa",
        "Anul·lació",
        "Abonament",
        "Sèries",
        "Llei Antifrau"
      ],
      "summary": "Com rectificar o anul·lar legalment una factura emesa sense infringir la Llei Antifrau.",
      "content": "### Està permès esborrar una Factura Emesa?\n**ROTONDAMENT NO.** La Llei 11/2021 de Prevenció del Frau Fiscal i el RD 1007/2023 (VeriFactu) prohibeixen expressament eliminar o alterar factures ja generades. Deixar buits o salts correlatius pot comportar sancions de fins a 50.000 €.\n\n### Com s'anul·la o corregeix: La Factura Rectificativa:\nQualsevol modificació de base imposable, error en dades o anul·lació per devolució s'ha de documentar formalment:\n1.  **Sèrie Específica i Independent**: S'ha d'emetre sota una sèrie separada (a AUTOGEST, la sèrie `R-YYYY-XXX`).\n2.  **Referència a la Factura d'Origen**: És preceptiu indicar el número i data del document original rectificat.\n3.  **Causa de Rectificació**: Detallar el motiu concret (anul·lació total, correcció de tipus impositiu, abonament per devolució o concurs de creditors).\n\n### Modalitats de Rectificació:\n*   **Per Diferències (Factura d'Abonament)**: Modifica la base imposable per l'import diferencial (amb signe negatiu si es tracta d'una minoració o anul·lació total).\n*   **Per Substitució**: Reemplaça íntegrament el contingut de la factura precedent fixant les dades correctes definitives.",
      "action": {
        "text": "Veure Historial de Factures",
        "view": "historial"
      }
    },
    {
      "id": "cnae-vs-iae",
      "title": "Codi CNAE vs Epígraf IAE: Diferències Clau",
      "category": "fiscal",
      "tags": [
        "CNAE",
        "IAE",
        "Cens",
        "Kit Digital",
        "Seguretat Social",
        "Hisenda"
      ],
      "summary": "Diferència entre la teva classificació tributària (IAE) i laboral/estadística (CNAE), fonamental per al Kit Digital.",
      "content": "### La Confusió entre CNAE i IAE\nTots dos codis classifiquen la teva activitat econòmica, però pertanyen a administracions diferents amb implicacions legals diferents:\n\n### 1. Epígraf IAE (Hisenda · AEAT):\n*   **Organisme**: Agència Estatal d'Administració Tributària (Models 036 / 037).\n*   **Àmbit**: Fiscal i tributari.\n*   **Efectes**: Dicta si ets professional independent (amb retenció d'IRPF en factures a empreses) o activitat empresarial, i si estàs obligat a presentar el Model 130 trimestral.\n\n### 2. Codi CNAE (Seguretat Social · TGSS i INE):\n*   **Organisme**: Tresoreria General de la Seguretat Social i Institut Nacional d'Estadística.\n*   **Àmbit**: Laboral, estadístic i de prevenció de riscos laborals.\n*   **Efectes**: Determina la tarifa de cotització per contingències d'Accidents de Treball i Malalties Professionals (AT/EP).\n\n### Per què et demanen el CNAE en ajudes com el Kit Digital?\nLes convocatòries públiques de subvencions estatals i europees (fons Next Generation EU, Kit Digital, ENISA, CDTI) utilitzen la classificació oficial **CNAE-2009** a 4 dígits per delimitar els sectors d'activitat subvencionables.\n*   Al teu perfil d'AUTOGEST pots consignar tots dos codis perquè la Bústia d'Oportunitats filtri convocatòries que encaixin exactament amb la teva activitat.",
      "action": {
        "text": "Veure Perfil i Fitxa Censal",
        "view": "configuracion"
      }
    },
    {
      "id": "bizum-cobro-facturas",
      "title": "Cobraments Ràpids amb Bizum QR en Facturació",
      "category": "facturacion",
      "tags": [
        "Bizum",
        "QR",
        "Cobraments",
        "Factures",
        "Tresoreria"
      ],
      "summary": "Com integrar cobraments instantanis per Bizum a les teves factures i la seva tributació davant d'Hisenda.",
      "content": "### Cobrament Immediat en Factures i Pressupostos:\nEscurçar el termini de cobrament és essencial per a la teva tresoreria. A AUTOGEST pots vincular el teu telèfon comercial per oferir pagaments directes amb **Bizum**:\n*   **Codi QR Dinàmic en PDF**: En emetre o previsualitzar el document, es renderitza un QR amb el telèfon, import exacte i el número de factura com a concepte de pagament.\n*   **Botonera de Còpia Ràpida**: Pots copiar les dades estructurades en un sol clic per enganxar-les a WhatsApp o en un correu electrònic amb el teu client.\n\n### Tractament Fiscal dels Ingressos per Bizum:\nHi ha la falsa creença que les transferències immediates per Bizum no deixen rastre fiscal:\n1.  **Mateixa consideració que una transferència**: Qualsevol cobrament percebut per Bizum professional s'ha de facturar i computar en els rendiments del trimestre.\n2.  **Obligació de Notificació Bancària**: Les entitats bancàries tenen l'obligació legal de reportar a l'AEAT moviments periòdics o reiterats en comptes associats a persones amb activitat econòmica.",
      "action": {
        "text": "Configurar Bizum a Ajustos",
        "view": "configuracion"
      }
    },
    {
      "id": "test-deducibilidad-aeat",
      "title": "Test de Deduïbilitat de la Despesa AEAT (LIVA i LIRPF)",
      "category": "gastos",
      "tags": [
        "Deduïbilitat",
        "TEAC",
        "Despeses",
        "Inspecció",
        "IRPF",
        "IVA"
      ],
      "summary": "Criteris jurisprudencials dels tribunals tributaris per blindar la desgravació de compres i subministraments.",
      "content": "### Per què Hisenda rebutja despeses en una comprovació?\nPerquè una despesa sigui admesa com a deduïble en IRPF o IVA, ha de superar els filtres regulats per la **Llei de l'IRPF (Art. 30)**, la **Llei de l'IVA (Art. 95)** i la doctrina consolidada del **TEAC**.\n\n### El Semàfor de Deduïbilitat d'AUTOGEST:\nEn registrar una despesa, pots prémer el botó *«Aquesta despesa desgrava? (Test AEAT)»* per avaluar la seva viabilitat legal:\n\n1.  **Verd (100% Deduïble)**: \n    *   Despeses recolzades per factura completa al teu nom, abonades amb targeta o transferència i necessàries de manera directa per al negoci (materials, programari, quota d'autònom, assegurances professionals).\n2.  **Ambre (Deducció Parcial Taxada per Llei)**:\n    *   **Vehicles turisme**: Presumpció legal del 50% en IVA i 0% en IRPF (tret de vehicles de transport, comercials o d'autoescola amb afectació 100%).\n    *   **Subministraments en teletreball (habitatge habitual)**: 30% aplicat sobre la proporció de m² afectes prèviament declarats en el Model 036.\n3.  **Vermell (Alt Risc de Sanció en Inspecció)**:\n    *   Despeses personals, vestimenta no professional, dinars en caps de setmana sense justificació comercial fefaent o tiquets simples sense NIF.",
      "action": {
        "text": "Provar Test al Formulari de Despeses",
        "view": "gastos"
      }
    },
    {
      "id": "modelos-111-115",
      "title": "Models 111 i 115 (Retencions Trimestrals)",
      "category": "fiscal",
      "tags": [
        "111",
        "115",
        "Retencions",
        "Lloguer",
        "Nòmines",
        "AEAT"
      ],
      "summary": "Models trimestrals obligatoris si tens empleats, contractes professionals o llogues oficina o local.",
      "content": "### L'Autònom com a Recaptador Delegat d'Hisenda:\nQuan pagues nòmines a empleats, contractes professionals independents o abones el lloguer del teu centre de treball, la llei t'obliga a retenir un percentatge de la seva retribució i ingressar-lo a l'Agència Tributària:\n\n### 1. Model 111 (Nòmines i Factures de Professionals):\n*   **Qui l'ha de presentar?**: Qualsevol autònom o societat que pagui nòmines a treballadors o que rebi factures de professionals amb retenció d'IRPF (15% o 7%).\n*   **Què es declara?**: La suma de totes les retencions practicades durant el trimestre.\n*   **Resum Anual**: Model 190 (es presenta al gener).\n\n### 2. Model 115 (Lloguer d'Immobles Urbans):\n*   **Qui l'ha de presentar?**: Qui tingui llogat un local comercial, oficina, nau o despatx per a la seva activitat.\n*   **Què es declara?**: La retenció del **19%** que has de retenir del preu del lloguer mensual al teu arrendador.\n*   **Excepcions**: Si el lloguer no supera els 900 € anuals o si l'arrendador aporta certificat d'exempció de l'IAE.\n*   **Resum Anual**: Model 180 (es presenta al gener).\n\n### Terminis de Presentació:\nPrimers 20 dies naturals d'abril (Q1), juliol (Q2), octubre (Q3) i gener (Q4). *Termini amb domiciliació bancària: fins al dia 15.*",
      "action": {
        "text": "Veure Esborranys d'Impostos",
        "view": "contabilidad"
      }
    },
    {
      "id": "tarifa-hora-minima-viable",
      "title": "Calculadora de Tarifa Hora Mínima Viable i Guardaraïl de Marge",
      "category": "fiscal",
      "tags": [
        "Tarifa Hora",
        "Pricing",
        "Costos Fixos",
        "RETA",
        "Marge",
        "Unit Economics"
      ],
      "summary": "Com calcular el teu preu hora mínim real absorbint costos fixos, IRPF i Seguretat Social, i com funciona el guardaraïl de marge en pressupostos.",
      "content": "### Per què la majoria d'autònoms pressuposta a pèrdues?\nL'error més comú en pressupostar serveis per hores és fixar el preu dividint el sou desitjat entre 160 hores mensuals (40 h/setmana). Aquest càlcul ignora tres realitats crítiques:\n1.  **Hores no facturables (35-40%)**: En una setmana de 40 hores, només es facturen realment entre 22 i 26 hores. La resta es consumeix en gestió comercial, administració i comptabilitat.\n2.  **Setmanes laborables reals (46 setmanes)**: Descomptant vacances, festius i baixes, només queden 46 setmanes productives l'any.\n3.  **Costos fixos i impostos**: La quota RETA, programari, gestoria i l'IRPF han de ser absorbits per les hores facturables.\n\n### Els Dos Llindars Financers Clau:\n*   **Tarifa de Supervivència (Break-Even)**: El mínim per cobrir estructura i RETA sense sous. Treballar per sota destrueix patrimoni.\n*   **Tarifa Hora Mínima Viable**: Incorpora el teu **sou net mensual desitjat** i la **reserva d'IRPF**.\n\n### El Guardaraïl de Marge a AUTOGEST:\n*   **Botó [ ⏱️ + Mà d'Obra ]**: Insereix una partida vinculada a la teva tarifa hora base.\n*   **Alerta en Viu**: Si el preu cau sota el llindar viable, s'activa un avís d'alerta amb **correcció automàtica en 1 clic**.",
      "action": {
        "text": "Obrir Calculadora de Tarifa Hora",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "autonomo-vs-sociedad-sl",
      "title": "Diagnòstic Autònom vs. Societat Limitada (SL / SLP)",
      "category": "fiscal",
      "tags": [
        "Autònom",
        "SL",
        "Societat Limitada",
        "Transició",
        "Impost Societats",
        "IRPF",
        "Operacions Vinculades"
      ],
      "summary": "Criteris econòmics, fiscals i mercantils per saber quan fer el salt d'autònom a societat sense riscos.",
      "content": "### Quan convé passar d'Autònom a Societat Limitada (SL)?\nDepèn de la rendibilitat neta, la reinversió i la responsabilitat patrimonial:\n\n### 1. El Llindar de Rendibilitat Fiscal (40.000 € - 60.000 € de Benefici Net):\n*   **IRPF**: Impost progressiu que arriba fins al 47% en trams alts.\n*   **Impost sobre Societats (IS · Llei 7/2024)**: El 2026, microempreses (<1M € INCN) al **19% / 21%**, PIME/ERD al **24%**, general al **25%** i noves entitats al **15%**.\n*   **Regla d'Or**: Una SL estalvia impostos **si es reinverteixen beneficis** a l'empresa.\n\n### 2. Responsabilitat Patrimonial:\nL'autònom respon amb tot el seu patrimoni present i futur. A la SL queda limitada al capital social.\n\n### 3. Operacions Vinculades (Art. 18.6 LIS):\nHacienda exigeix que la nòmina del soci assoleixi almenys el 75% del benefici si no hi ha plantilla externa.\n\n### Assistent Segur d'Evolució d'AUTOGEST:\nEl botó `🔄 Canviar / Evolucionar Perfil` clona clients i catàleg mantenint segellat l'historial anterior.",
      "action": {
        "text": "Veure Diagnòstic al Simulador",
        "view": "fiscal-planificador"
      }
    },
    {
      "id": "deduccion-maternidad-familias",
      "title": "Deducció per Maternitat i Famílies amb Fills (Art. 81 LIRPF)",
      "category": "fiscal",
      "tags": [
        "Maternitat",
        "Família",
        "IRPF",
        "Deducció",
        "RETA",
        "Escola Bressol"
      ],
      "summary": "Deducció de fins a 1.200 € anuals per fill menor de 3 anys, despeses de custòdia i bonificacions de quota per a autònomes.",
      "content": "### En què consisteix la Deducció per Maternitat?\nRegulada a l'**Article 81 de la Llei de l'IRPF**, és un benefici fiscal directe de fins a **1.200 € anuals (100 € al mes)** per fill menor de 3 anys:\n\n### Requisits i Cobrament Anticipat:\n*   Aplica a autònomes donades d'alta al RETA que desenvolupin activitat econòmica.\n*   Es pot sol·licitar l'abonament anticipat de 100 € mensuals (Model 140) o deduir-lo a la Renda anual (Model 100).\n\n### Despeses d'Escola Bressol (Fins a 1.000 € Addicionals):\nS'afegeix una deducció extraordinària de fins a **1.000 € anuals** per despeses en centres d'educació infantil autoritzats.\n\n### Bonificació de Quota RETA:\nQuota reduïda de 80 €/mes durant 24 mesos per a autònomes que es reincorporen després de la maternitat.",
      "action": {
        "text": "Veure Dades Familiars a Ajustos",
        "view": "configuracion"
      }
    },
    {
      "id": "minimo-ascendientes-dependientes",
      "title": "Mínim per Ascendents a Càrrec en l'IRPF (Art. 59 LIRPF)",
      "category": "fiscal",
      "tags": [
        "Ascendents",
        "Grans",
        "Dependència",
        "IRPF",
        "Mínim Familiar"
      ],
      "summary": "Requisits d'Hisenda per aplicar reduccions d'1.150 € a 2.550 € a la Renda per pares o avis majors de 65 anys o amb discapacitat.",
      "content": "### Què és el Mínim per Ascendents?\nL'**Article 59 de la Llei de l'IRPF** redueix la base liquidable per convivència amb pares o avis grans o dependents:\n\n### Imports de Reducció:\n*   **Major de 65 anys (o discapacitat ≥33%)**: **1.150 € anuals**.\n*   **Major de 75 anys**: S'afegeixen 1.400 € més, fins a **2.550 € anuals**.\n\n### Requisits d'Hisenda:\n1.  **Convivència**: Conviure almenys **6 mesos l'any** amb el contribuent.\n2.  **Límit de Rendes**: L'ascendent no pot percebre rendes superiors a **8.000 € anuals**.",
      "action": {
        "text": "Veure Perfil i Família",
        "view": "configuracion"
      }
    },
    {
      "id": "modelo-309",
      "title": "Model 309 (IVA No Periòdic)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "RE",
        "REAGP",
        "Exempts UE"
      ],
      "summary": "Autoliquidació no periòdica per a operacions UE/ISP de perfils exempts de Model 303.",
      "content": "### Quan es presenta el Model 309?\nSi estàs en **Recàrrec d'Equivalència**, **REAGP** o activitat **exempta d'IVA**, no presentes M303, però sí has d'ingressar l'IVA de serveis intracomunitaris o inversió del subjecte passiu amb el **Model 309**.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-200",
      "title": "Model 200 (Impost sobre Societats)",
      "category": "fiscal",
      "tags": [
        "Societats",
        "IS",
        "Llei 7/2024"
      ],
      "summary": "Declaració anual de l'Impost sobre Societats amb escales 2026.",
      "content": "### Què és el Model 200?\nÉs l'autoliquidació anual de l'IS (1 al 25 de juliol).\n\n### Tipus 2026 (Llei 7/2024):\n*   **Microempreses (<1M € INCN)**: **19%** fins a 50.000 € i **21%** excés.\n*   **PIME/ERD**: **24%**.\n*   **Nova Creació**: **15%**; **General**: **25%**.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-202",
      "title": "Model 202 (Pagaments Fraccionats IS)",
      "category": "fiscal",
      "tags": [
        "IS",
        "Societats",
        "202"
      ],
      "summary": "Pagaments a compte de l'Impost sobre Societats a l'abril, octubre i desembre.",
      "content": "### Modalitats del Model 202\nPresentació en **1–20 d'abril, octubre i desembre**: **Art. 40.2 (18% casella 599 darrer M200)** o **Art. 40.3 (base correguda de l'exercici)**.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-123-193",
      "title": "Models 123 i 193 (Capital Mobiliari 19%)",
      "category": "fiscal",
      "tags": [
        "123",
        "193",
        "Dividends"
      ],
      "summary": "Retencions del 19% sobre dividends i interessos soci-societat.",
      "content": "### Abast\nQuan la SL distribueix **dividends** o paga **interessos de préstec soci-societat**: ingrés trimestral del **19%** al **Model 123** i resum anual al gener al **Model 193**.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-131",
      "title": "Model 131 (IRPF Mòduls / Estimació Objectiva)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Mòduls",
        "131"
      ],
      "summary": "Pagament fraccionat trimestral per mòduls o activitats agràries.",
      "content": "### Càlcul del Model 131\nS'aplica un **2%** (0 assalariats), **3%** (1 assalariat) o **4%** (2+ assalariats) sobre el rendiment net de mòduls, o el **2%** en activitats agrícoles/pesqueres.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-369",
      "title": "Model 369 (Finestreta Única OSS UE)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "OSS",
        "369"
      ],
      "summary": "Declaració d'IVA de vendes B2C a particulars d'altres països UE.",
      "content": "### Finestreta Única OSS\nSi superes **10.000 €/any** en vendes B2C intra-UE, apliques l'IVA del país de destí i el liquides al **Model 369**, informant la base a la casella `[123]` del Model 303 sense duplicar quota.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-184",
      "title": "Model 184 (Comunitats de Béns / SC)",
      "category": "fiscal",
      "tags": [
        "CB",
        "184"
      ],
      "summary": "Declaració anual d'atribució de rendes a cada comuner.",
      "content": "### Tributació d'una CB\nLa CB liquida l'IVA (M303) i atribueix anualment al gener mitjançant el **Model 184** els beneficis i retencions a cada comuner segons el seu percentatge.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-reagp",
      "title": "REAGP (Agricultura, Ramaderia i Pesca)",
      "category": "fiscal",
      "tags": [
        "REAGP",
        "Agrari",
        "IVA"
      ],
      "summary": "Exempció de Model 303 amb compensació del +12% o +10,5%.",
      "content": "### Punts clau\nExempt de M303 (l'IVA suportat és major despesa a l'IRPF). Rebràs **+12%** (agrícola) o **+10,5%** (ramader/pesca) de compensació; control UE amb Model 309.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "colectivo-artistas",
      "title": "Col·lectiu Especial d'Artistes (RDL 1/2023 i Llei 7/2024)",
      "category": "fiscal",
      "tags": [
        "Artistes",
        "IRPF"
      ],
      "summary": "Exoneració de M130, retenció del 2% i reducció del 30% sobre rendiments irregulars.",
      "content": "### Avantatges Fiscals\nExempció de Model 130 si >70% dels ingressos de l'any anterior tenien retenció, tipus del **2%** en contractes <1 any i reducció del **30%** sobre l'excés del **130% de la mitjana de 3 anys** (límit **150.000 €**).",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-marinos-mineria",
      "title": "Marins (ISM / RETM) i Mineria (Coeficients Reductors)",
      "category": "fiscal",
      "tags": [
        "RETM",
        "Mineria",
        "SS"
      ],
      "summary": "Cotització RETM per grups al 31,5% (2026) i jubilació anticipada minera.",
      "content": "### Regles Especials\n*   **RETM / ISM**: Reducció de base segons grup (1: 0%; 2A: 1/3; 2B: 50%; 3: 2/3) al tipus del **31,5%** el 2026.\n*   **Mineria**: Coeficients reductors de l'edat de jubilació (RD 2366/1984).",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "cripto-fiscalidad-fifo",
      "title": "Criptomonedes a l'IRPF (FIFO, Permutes i Airdrops)",
      "category": "fiscal",
      "tags": [
        "Cripto",
        "FIFO",
        "Airdrops"
      ],
      "summary": "Càlcul FIFO, permutes gravables, regla dels 2 mesos i airdrops.",
      "content": "### Punts clau\nMètode **FIFO obligatori**, **permutes cripto-cripto** tributen a la Base de l'Estalvi (19%–**30%**), bloqueig de pèrdues en recompres <2 mesos i **airdrops** a la Base General.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "juego-poker-irpf",
      "title": "Guanys de Joc Online i Pòquer (IRPF)",
      "category": "fiscal",
      "tags": [
        "Pòquer",
        "Joc",
        "IRPF"
      ],
      "summary": "Saldo net anual positiu a la Base General (Art. 33.5.d LIRPF).",
      "content": "### Tributació del Pòquer\nEl saldo net anual positiu va a la **Base General**. Si és negatiu, es declara **0 €** i no compensa altres rendes.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelos-721-720",
      "title": "Models 721 i 720 (Béns i Cripto a l'Estranger)",
      "category": "fiscal",
      "tags": [
        "721",
        "720",
        "Estranger"
      ],
      "summary": "Obligació informativa (>50.000 €) sobre cripto, comptes, valors i immobles fora d'Espanya.",
      "content": "### Llindars (1 gener – 31 març)\n*   **Model 721**: Cripto en custòdia estrangera >**50.000 € el 31/12**.\n*   **Model 720**: Comptes (31/12 o mitjana Q4), valors i immobles >**50.000 €** per bloc; nova declaració per variació >**20.000 €**.",
      "action": {
        "text": "Obrir Models AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "guia-editor-documentos",
      "title": "Guia Pas a Pas: Crear Pressupostos i Factures (Partides, Sub-partides i Sumatori)",
      "category": "guia",
      "tags": ["Guia", "Editor", "Pressupostos", "Factures", "Partides", "Sumatori"],
      "summary": "Domina l'editor de 4 passos per afegir partides, capítols amb sub-partides a diferent IVA, mà d'obra i revisar el sumatori en viu.",
      "content": "### Com emetre qualsevol document pas a pas\n1. **Tria el tipus a la pestanya Dades**: Selecciona **Pressupost**, **Albarà / Lliurament** o **Factura**. L'app genera la sèrie correlativa i autocompleta les dades del client des del CRM.\n2. **Afegeix línies, mà d'obra o catàleg a Partides**: Prem **Següent: Partides i Preus**. Pots afegir línies soltes, **⏱️ + Mà d'Obra** o articles des de **+ Catàleg**.\n3. **Desglossa capítols amb Sub-partides**: Prem **Sub-partida** dins d'una línia per agrupar components amb diferent IVA (p. ex. Material al 21% i Mà d'obra al 10%) i reordena amb **≡**.\n4. **Controla el total sense canviar de pestanya**: Al requadre **Sumatori en viu** veus Base, IVA, IRPF i Total a l'instant, podent alternar entre **📌 Flotant** i **📄 Al peu**.\n5. **Configura Pagament i desa a Resum**: Defineix bestretes, IBAN o QR de Bizum i desa el document.\n\n> 💡 Consell: Tota factura emesa queda segellada criptogràficament (SHA-256) sota normativa SIF/VeriFactu.",
      "action": { "text": "Obrir Editor de Documents", "view": "editor" }
    },
    {
      "id": "guia-ciclo-presupuesto-anticipo-factura",
      "title": "Guia Pas a Pas: De Pressupost a Factura amb Bestretes i Lliuraments a Compte",
      "category": "guia",
      "tags": ["Guia", "Pressupost", "Bestreta", "Lliurament a compte", "Conversió"],
      "summary": "Aprèn a cobrar avançaments abans de començar un projecte i generar la factura final descomptant automàticament el que ja s'ha pagat.",
      "content": "### Cicle comercial complet sense desquadraments fiscals\n1. **Marca el pressupost com a Acceptat**: A **Vendes → Historial**, canvia l'estat a **Acceptat** per activar **💰 Registrar Avançament / Bestreta** i **Convertir a Factura**.\n2. **Tria la modalitat de bestreta adequada**:\n* **Emetre Factura de Bestreta oficial (Recomanat fiscalment)**: Imputa l'IVA i l'IRPF proporcional al trimestre en curs (Art. 75.Dos LIVA).\n* **Anotació de Tresoreria (Sense factura prèvia)**: Útil per a control intern de caixa si facturaràs la totalitat en acabar.\n3. **Emet la Factura Final amb deducció automàtica**: En acabar l'obra, prem **Convertir a Factura** i el sistema restarà automàticament les bestretes cobrades.\n\n> ⚠️ Important: Si cobres una bestreta en un trimestre diferent de l'entrega final, Hisenda exigeix emetre **Factura de Bestreta oficial**.",
      "action": { "text": "Anar a Historial de Pressupostos", "view": "historial" }
    },
    {
      "id": "guia-albaranes-firma-agrupacion",
      "title": "Guia Pas a Pas: Albarans amb Signatura Tàctil i Facturació Agrupada Mensual",
      "category": "guia",
      "tags": ["Guia", "Albarà", "Signatura tàctil", "Agrupar", "Lots"],
      "summary": "Recull la signatura del client a la pantalla en lliurar comandes i fusiona diversos albarans d'un mateix client en una sola factura.",
      "content": "### Del lliurament presencial a la factura mensual\n1. **Crea l'Albarà**: Prem **+ Albarà**, tria client i detalla les unitats lliurades (els albarans no meriten impostos fins a facturar-se).\n2. **Recull la signatura tàctil**: A la pestanya **Resum i Exportar**, fes que el receptor signi directament sobre la pantalla i indica el seu nom i DNI/NIF.\n3. **Agrupa diversos albarans**: A **Vendes → Historial**, filtra per **Albarans** i marca la casella dels albarans pendents del mateix client.\n4. **Genera la factura consolidada**: Prem **Facturar Albarans Seleccionats** per unir totes les línies en una única factura.\n\n> 💡 Consell: Agrupar albarans mensuals redueix tràmits administratius i manté intacta la traçabilitat de cada entrega.",
      "action": { "text": "Crear Nou Albarà", "view": "albaran" }
    },
    {
      "id": "guia-anular-corregir-factura-sif",
      "title": "Guia Pas a Pas: Com Anul·lar o Corregir una Factura Emesa (Sèrie R- i VeriFactu)",
      "category": "guia",
      "tags": ["Guia", "Rectificativa", "Anul·lar", "Sèrie R", "SIF", "VeriFactu"],
      "summary": "Per què no es poden esborrar factures segellades i com anul·lar-les o corregir-les en 1 clic amb una factura rectificativa Sèrie R-.",
      "content": "### Traçabilitat legal sense errors ni sancions\n1. **Per què no hi ha botó Esborrar**: Segons el RD 1007/2023 (VeriFactu/SIF), cada factura té encadenament **SHA-256** immutable.\n2. **Obre opcions a l'Historial**: A **Vendes → Historial**, prem **⋮** sobre la factura i selecciona **Anul·lar / Corregir (R)**.\n3. **Tria Anul·lació Total o Correcció Parcial**:\n* **Anul·lació total en 1 clic**: Emet una rectificativa **Sèrie R-** en negatiu deixant el saldo net a **0,00 €**.\n* **Corregir a l'Editor**: Obre l'esborrany vinculat legalment a la factura original.\n\n> 💡 Consell: Després d'emetre la rectificativa Sèrie R-, pots crear la nova factura ordinària correcta.",
      "action": { "text": "Anar a Historial de Factures", "view": "historial" }
    },
    {
      "id": "guia-recuperar-iva-impagados",
      "title": "Guia Pas a Pas: Recuperar l'IVA de Factures Impagades (Art. 80.Quatre LIVA)",
      "category": "guia",
      "tags": ["Guia", "Impagats", "Morositat", "Art 80", "IVA", "Rectificativa"],
      "summary": "Utilitza l'assistent automàtic per recuperar al Model 303 l'IVA que ja vas ingressar a Hisenda d'un client morós.",
      "content": "### No perdis també l'IVA d'una factura no cobrada\n1. **Espera el termini legal de 6 mesos**: Per a pimes i autònoms, la recuperació s'habilita passats 6 mesos des del meritament.\n2. **Detecció automàtica a l'Historial**: Les factures elegibles mostren la insígnia vermella **Impagat +6 mesos** i el botó **Recuperar IVA (Art. 80 LIVA)**.\n3. **Genera la rectificativa**: Prem el botó per restar aquest IVA al teu proper **Model 303**.\n4. **Reclama fefaentment i comunica a l'AEAT**: Envia burofax al deutor i presenta la comunicació electrònica dins del mes següent.\n\n> ⚠️ Nota: Aquest tràmit recupera únicament la quota d'IVA; el client continua devent la base imposable.",
      "action": { "text": "Revisar Factures Pendents", "view": "historial" }
    },
    {
      "id": "guia-gastos-deducibles-mixtos",
      "title": "Guia Pas a Pas: Registrar Despeses de Casa (30%), Vehicle (50%), Dietes i Amortitzacions",
      "category": "guia",
      "tags": ["Guia", "Despeses", "Habitatge 30%", "Vehicle 50%", "Dietes", "Amortització"],
      "summary": "Configura els teus actius afectes a Ajustos perquè l'app apliqui automàticament els límits legals d'Hisenda en registrar compres.",
      "content": "### Maximitza les deduccions sense risc d'inspecció\n1. **Dona d'alta casa o vehicle un sol cop**: A **Ajustos → Perfil / Actius**, introdueix els m² d'oficina domèstica o el teu vehicle (50% turisme o 100% comercial).\n2. **Registra la despesa en 1 toc**: En triar **Subministraments** o **Vehicle**, l'app aplica soles les regles del 30% sobre zona afecta i 50% IVA vehicle.\n3. **Béns d'Inversió (>300 €)**: Marca **Amortitzable** en ordinadors o maquinària per prorratejar l'amortització.\n4. **Separa butxaca personal i professional**: Controla el flux real de caixa del negoci.\n\n> 💡 Consell: Demana sempre factura completa amb el teu NIF per poder deduir l'IVA.",
      "action": { "text": "Anar a Gestió de Despeses", "view": "gastos" }
    },
    {
      "id": "guia-facturar-extranjero-sin-iva",
      "title": "Guia Pas a Pas: Facturar sense IVA a l'Estranger (UE VIES, Exportacions, Canàries i ISP)",
      "category": "guia",
      "tags": ["Guia", "IVA 0%", "VIES", "Intracomunitari", "Exportació", "Canàries", "OSS"],
      "summary": "Com emetre factures al 0% d'IVA amb la clàusula legal obligatòria o aplicar l'IVA de destinació UE via Finestreta Única (M369).",
      "content": "### Evita rebutjos de factures internacionals\n1. **Identifica la ubicació del client**:\n* **Empresa UE (B2B VIES)**: Posa **IVA 0%**. L'app detecta el NIF europeu, aplica **Art. 25 LIVA** i alimenta el **Model 349**.\n* **Particular UE (B2C OSS Model 369)**: Selecciona el país de destinació a **Ajustos Addicionals** per aplicar el seu IVA nacional.\n* **Fora de la UE o Canàries/Ceuta/Melilla**: Usa **IVA 0%** i tria **Art. 21 Exportació** o **Arts. 69/70** al panell de **Motiu Legal d'Exempció**.\n2. **Comprova la clàusula al PDF**: El peu del PDF inclou automàticament el text legal exigit pel RD 1619/2012.\n\n> 💡 Consell: Les factures de proveïdors UE (Google, Meta, Adobe) s'han de registrar com a Inversió del Subjecte Passiu al Model 303.",
      "action": { "text": "Obrir Editor i Exempcions", "view": "editor" }
    },
    {
      "id": "guia-configurar-ia-escaner-tickets",
      "title": "Guia Pas a Pas: Activar Gratis el Copiloto IA i Escàner de Tiquets en 1 Minut",
      "category": "guia",
      "tags": ["Guia", "IA", "Gemini", "BYOK", "Escàner OCR", "Tiquets"],
      "summary": "Connecta gratuïtament Google Gemini (sense targeta bancària) o Ollama local offline per digitalitzar tiquets amb una foto.",
      "content": "### IA sobirana a cost zero i xifrada\n1. **Aconsegueix la teva clau gratuïta**: Ves a **Ajustos → Copiloto IA (BYOK)** i prem **Obtenir Clau d'API →** (obre Google AI Studio sense targeta).\n2. **Enganxa i valida en 1 clic**: Copia la clau (`AIza...`), torna i prem **📋 Enganxar clau i Provar**.\n3. **Escaneja tiquets o consulta el Copiloto**: Fes una foto a **+ Despesa** o usa el botó flotant **✨ Copiloto IA**. Les dades sensibles (NIF, IBAN, noms) es redacten en local abans d'enviar.\n\n> 🔒 Privadesa total: La clau es desa xifrada amb **AES-GCM 256** al teu dispositiu i també admet **Ollama local** 100% offline.",
      "action": { "text": "Configurar Copiloto IA", "view": "configuracion" }
    },
    {
      "id": "guia-sincronizacion-pc-movil-backups",
      "title": "Guia Pas a Pas: Utilitzar AUTOGEST en PC i Mòbil alhora (Google Drive Xifrat i Fusió)",
      "category": "guia",
      "tags": ["Guia", "Sincronització", "Google Drive", "Backups", "Multi-dispositiu", "Combinar"],
      "summary": "Sincronitza dades xifrades entre mòbil i ordinador a la carpeta oculta de Drive i resol conflictes combinant registres sense pèrdues.",
      "content": "### Oficina multi-dispositiu sense servidors externs\n1. **Activa primer un PIN robust**: Configura el PIN a **Ajustos → Seguretat**; xifrarà les còpies amb **AES-GCM 256 (PBKDF2)** abans de sortir.\n2. **Connecta Google Drive o WebDAV**: Inicia sessió a **Ajustos → Còpies i Sincronització**; la còpia es desa a `appDataFolder` privada.\n3. **Utilitza la Fusió Intel·ligent en conflictes**: Si edites al mòbil i al PC alhora, tria **Combinar Dades (Recomanat)** per unir tots dos historials sense perdre cap factura segellada.\n\n> ⚠️ Consell SIF: Fes una sincronització ràpida abans de segellar factures des d'un segon dispositiu.",
      "action": { "text": "Anar a Ajustos i Sincronització", "view": "configuracion" }
    },
    {
      "id": "guia-cierre-trimestral-aeat-gestoria",
      "title": "Guia Pas a Pas: Tancar el Trimestre en 3 Minuts (Guies AEAT i Paquet ZIP Gestoria)",
      "category": "guia",
      "tags": ["Guia", "Tancament Trimestral", "Model 303", "Model 130", "Gestoria", "ZIP"],
      "summary": "Revisa les 12 Guies Casella a Casella per presentar models tu mateix o envia el paquet ZIP interactiu a la teva gestoria.",
      "content": "### Presenta impostos o envia-ho llest al teu gestor\n1. **Selecciona el trimestre al Centre Fiscal**: Obre **Fiscal → Impostos i Models**, tria any i trimestre (`1T–4T`) i revisa la guardiola fiscal.\n2. **Si presentes tu a la Seu AEAT**: Obre cada model i consulta la pestanya **📘 Guia AEAT Casella a Casella** amb les xifres exactes per copiar.\n3. **Si treballes amb gestoria**: Prem **📦 Paquet Gestoria (.ZIP)** per generar PDFs, tiquets, llibres Excel AEAT i un **visor interactiu (`visor.html`)**.\n\n> ⏰ Termini domiciliació: Presenta com a màxim el dia **15** d'abril, juliol o octubre (i **25 de gener** al 4T) per domiciliar el càrrec bancari.",
      "action": { "text": "Obrir Centre Fiscal i Models", "view": "contabilidad" }
    }
  ],
  "eu": [
    {
      "id": "modelo-303",
      "title": "303 Eredua (Hiruhileko BEZa)",
      "category": "fiscal",
      "tags": [
        "BEZ",
        "AEAT",
        "Hiruhileko"
      ],
      "summary": "Sortutako BEZaren eta BEZ kengarriaren hiruhileko autolikidazioa.",
      "content": "### Zer da 303 Eredua?\n**303 Eredua** Espainiako autonomo eta enpresa gehienek aurkeztu behar duten Balio Erantsiaren gaineko Zergaren (BEZ) hiruhileko aitorpena da. Helburua kobratutako BEZaren eta ordaindutako BEZaren arteko aldea kalkulatzea da.\n\n### Funtsezko Kontzeptuak:\n*   **Sortutako BEZa (Kobratua)**: Zure bezeroei zerbitzu edo salmentengatik egindako fakturetan gehitu duzun BEZ kopurua da.\n*   **BEZ Kengarria (Ordaindua)**: Zure jarduera ekonomikoarekin zuzenean lotutako erosketetan hornitzaileei ordaindu diezun BEZ kopurua da.\n\n### Likidazioaren Emaitza:\nBEZ Kengarria Sortutako BEZari kenduta, emaitza lortzen dugu:\n*   **Positiboa (Ogasunari ordaintzeko)**: Ordaindu duzuna baino BEZ gehiago kobratu duzu. Alde hori Ogasunean sartu behar duzu.\n*   **Negatiboa (Konpentsatzeko/Itzultzeko)**: Kobratu duzuna baino BEZ gehiago ordaindu duzu. Saldo hori hurrengo hiruhileko positiboetan deskontatzeko (konpentsatzeko) erabil dezakezu, edo urteko azken hiruhilekoan (Q4) itzultzeko eska dezakezu.\n\n### Aurkezteko Epeak:\n*   **Q1**: Apirilaren 1etik 20ra.\n*   **Q2**: Uztailaren 1etik 20ra.\n*   **Q3**: Urriaren 1etik 20ra.\n*   **Q4**: Hurrengo urteko urtarrilaren 1etik 30era.\n\n### ⏰ Banku Helbideratzearen Araua:\nBorondatezko epea hilaren 20an amaitzen den arren (edo urtarrilaren 30ean Q4rako), Zerga Agentziak zenbatekoa **zure banku-kontuan automatikoki kargatzea** nahi baduzu, autolikidazioa gehienez **5 egun natural lehenago** aurkeztu behar da:\n*   **Q1, Q2 eta Q3**: **Apirilaren 15era, uztailaren 15era eta urriaren 15era** arte.\n*   **Q4**: **Urtarrilaren 25era** arte.\n*   *Egun hori igarota, Ogasunak helbideratzea desgaitzen du eta derrigorrez NRC kodea eskatu beharko diozu zure bankuari eredua bidali aurretik.*",
      "action": {
        "text": "Ikusi 303 Ereduaren Zirriborroa",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-130",
      "title": "130 Eredua (PFEZ Autonomoak)",
      "category": "fiscal",
      "tags": [
        "PFEZ",
        "Estimazio Zuzena",
        "Hiruhileko"
      ],
      "summary": "Errentaren konturako zatikatutako ordainketa (metatutako etekinaren %20).",
      "content": "### Zer da 130 Eredua?\n**130 Eredua** Estimazio Zuzeneko erregimenean dauden autonomoen PFEZaren (Pertsona Fisikoen Errentaren gaineko Zerga) hiruhileko konturako ordainketa da.\n\nUrteko Errenta aitorpenerako Ogasunean dirua aurreratzen joateko hiruhileko \"itsulapiko\" bat bezalakoa da.\n\n### Nola Kalkulatzen Da?\nUrtarrilaren 1etik hiruhilekoaren amaierara arte metatutako **etekin garbiaren %20** (diru-sarrerak minus gastu kengarriak) ordaintzen da.\n*   Metatutako etekinak irabaziak ematen baditu, %20 ordaintzen duzu. Kopuru horri urte bereko aurreko hiruhilekoetan egindako ordainketak eta jasan dituzun atxikipenak kentzen zaizkio.\n*   Galerak badituzu, emaitza zero da eta ez da ordainketarik egiten.\n\n### Aurkezteko Epeak:\nBEZa bezala, hiruhileko bakoitzaren ondorengo hilabeteko lehen 20 egunetan aurkezten da (apirilean, uztailean, urrian), eta urtarrilaren 30era arte laugarren hiruhilekorako.\n\n### ⏰ Banku Helbideratzearen Araua:\nBorondatezko epea hilaren 20an amaitzen den arren (edo urtarrilaren 30ean Q4rako), Zerga Agentziak zenbatekoa **zure banku-kontuan automatikoki kargatzea** nahi baduzu, autolikidazioa gehienez **5 egun natural lehenago** aurkeztu behar da:\n*   **Q1, Q2 eta Q3**: **Apirilaren 15era, uztailaren 15era eta urriaren 15era** arte.\n*   **Q4**: **Urtarrilaren 25era** arte.\n*   *Egun hori igarota, Ogasunak helbideratzea desgaitzen du eta derrigorrez NRC kodea eskatu beharko diozu zure bankuari eredua bidali aurretik.*",
      "action": {
        "text": "Ikusi 130 Ereduaren Zirriborroa",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-390",
      "title": "390 Eredua (BEZ Urteko Laburpena)",
      "category": "fiscal",
      "tags": [
        "BEZ",
        "Urtekoa",
        "Informatiboa"
      ],
      "summary": "Urteko BEZ aitorpen informatiboa, urteko 303 eredu guztiak laburbiltzen dituena.",
      "content": "### Zer da 390 Eredua?\n**390 Eredua** urtean zehar BEZarekin lotuta egindako eragiketa guztiak biltzen dituen urteko zerga aitorpen informatiboa da.\n\n### Ezaugarri Garrantzitsuak:\n*   **Informatiboa Da**: Ez da ordainketarik egin behar eta ez da dirurik itzultzen. Urteko lau 303 Ereduetan aitortutako informazioa bildu eta koadratu besterik ez du egiten.\n*   **Epea**: Hurrengo urteko urtarrilaren 1etik 30era bitartean aurkeztu behar da derrigorrez.",
      "action": {
        "text": "Ikusi 390 Ereduaren Zirriborroa",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-190",
      "title": "190 Eredua (PFEZ Atxikipenen Urteko Laburpena)",
      "category": "fiscal",
      "tags": [
        "PFEZ",
        "Atxikipenak",
        "111 Eredua",
        "Urtekoa",
        "Informatiboa"
      ],
      "summary": "Urteko aitorpen informatiboa, langileei eta profesionalei egindako 111 Ereduko atxikipen guztiak laburbiltzen dituena.",
      "content": "### Zer da 190 Eredua?\n**190 Eredua** urteko aitorpen informatiboa da, urtean zehar hiruhileko **111 Ereduen** bidez aplikatutako eta sartutako PFEZ atxikipen guztiak laburbiltzen dituena.\n\n### Nork Aurkeztu Behar Du?\nEkitaldian nominan langileak kontratatu dituen edo PFEZ atxikipena (% 15 edo % 7) duten profesional independenteen fakturak jaso dituen edozein autonomok edo sozietatek.\n\n### Pertzepzio Gako Nagusiak:\n*   **A Gakoa**: Lan-etekinak. Nominan kontratatutako langileak.\n*   **G Gakoa (01 Azpigakoa)**: Jarduera ekonomikoen etekinak. Fakturan legezko atxikipena duten profesional independenteen (abokatuak, arkitektoak, aholkulariak, freelance garatzaileak) fakturak.\n\n### Urrezko Araua: 4 111 Ereduekiko Koadraketa Zehatza:\n190 Eredulekuan hartzailez hartzaile aitortutako atxikipenen baturak **zentimoraino bat etorri behar du** lau hiruhilekoetako 111 Ereduen [30] laukitxoen guztizkoarekin (1H + 2H + 3H + 4H). Edozein desadostasunek AEATren errekerimendu automatikoa sortuko du.\n\n### Derrigorrezko Identifikazio Fiskala:\nErabat derrigorrezkoa da hartzaile bakoitzak **IFZ/IFK balioduna** izatea. AEATk bidalketa telematikoa ukatzen du IFZrik gabeko edo formatu okerreko hartzaileren bat badago.\n\n### Aurkezpen Epea:\nAEATren Egoitza Elektronikoan telematikoki aurkezten da likidatutako ekitaldiaren hurrengo urteko **urtarrilaren 1etik 31ra** bitartean.",
      "action": {
        "text": "Ikusi 190 Ereduaren Zirriborroa",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-349",
      "title": "349 Eredua (Elkarrekiko Eragiketak)",
      "category": "fiscal",
      "tags": [
        "EB",
        "Intrakomunitarioa",
        "Informatiboa"
      ],
      "summary": "Europar Batasuneko bezero edo hornitzaileekiko eragiketa komertzialen aitorpena.",
      "content": "### Zer da 349 Eredua?\n**349 Eredua** Europar Batasuneko beste herrialde batzuetako enpresa edo profesionalekin egindako ondasun edo zerbitzuen erosketa eta salmenta eragiketak zehazten dituen aitorpen informatiboa da.\n\n### Funtsezko Baldintzak:\n1.  Bi operadoreek **ROI** (Europar Batasuneko Eragileen Erregistroa) zerrendan izena emanda egon behar dute eta baliozko **BEZ-NIF** zenbakia izan behar dute.\n2.  Edozein BEZ-NIFen baliozkotasuna egiazta dezakezu Europako **VIES** datu-basearen bidez.\n3.  Eragiketak baldintzak betetzen baditu, faktura **BEZik gabe** ematen da.",
      "action": {
        "text": "Ikusi 349 Ereduaren Zirriborroa",
        "view": "contabilidad"
      }
    },
    {
      "id": "ficha-censal",
      "title": "Zentsu Fitxa (036 / 037 Eredua)",
      "category": "fiscal",
      "tags": [
        "Alta",
        "Baja",
        "AEAT",
        "Zentsua"
      ],
      "summary": "Zerga Agentzian jardueran alta emateko dituzun datu ofizialak.",
      "content": "### Zer da Zentsu Fitxa?\n**Zentsu Fitxa** Zerga Agentziaren aurrean duzun jardueraren alta-datuen laburpena da. Datu hauek jarduera hastean jakinarazten dira ofizialki, **036** edo **037** ereduen bidez.\n\n### Noiz Erabiltzen Da:\n*   Autonomo gisa alta edo baja emateko.\n*   Aldaketak jakinarazteko: zerga-helbidea aldatzea, zerga-erregimena aldatzea edo establezimendu bat alta ematea.\n*   Zure **JSE** (Jarduera Ekonomikoen gaineko Zerga) epigrafeak kontsultatzeko.",
      "action": {
        "text": "Ikusi Nire Zentsu Fitxa",
        "view": "contabilidad"
      }
    },
    {
      "id": "factura-presupuesto",
      "title": "Aldea: Faktura vs Aurrekontua",
      "category": "facturacion",
      "tags": [
        "Kontzeptuak",
        "Legala",
        "Dokumentuak"
      ],
      "summary": "Bi dokumentuen arteko baliozkotasun legal eta kontablearen aldea.",
      "content": "### Aurrekontua\n*   **Definizioa**: Etorkizuneko lan baten prezioak eta baldintzak zehazten dituen bezeroari ematen zaion eskaintza komertzial ez-loteslea da.\n*   **Zerga-balioa**: Bat ere ez. Ez du ordaintzeko edo zergak aitortzeko betebeharrik sortzen bezeroak onartu arte.\n\n### Faktura\n*   **Definizioa**: Ondasun baten salmenta edo zerbitzu baten eskaintza justifikatzen duen behin betiko legezko dokumentua da.\n*   **Zerga-balioa**: Erabatekoa. Fakturaren emisio-dataren hiruhilekoan dagokion BEZa eta PFEZa aitortzera behartzen du, kobratu bada zein ez.\n*   **Zenbakia**: Derrigorrezkoa eta sekuentziala, epearen arabera eta hutsunerik gabe.",
      "action": {
        "text": "Sortu Faktura edo Aurrekontu Berria",
        "view": "editor"
      }
    },
    {
      "id": "numeracion-series",
      "title": "Fakturazio Sailak eta Korrelatibitatea",
      "category": "facturacion",
      "tags": [
        "Fakturazioa",
        "Araudia",
        "Segurtasuna"
      ],
      "summary": "Zenbaki korrelatiboak jarraitzeko betebeharra eta sailen erabilera.",
      "content": "### Derrigorrezko Korrelatibitatea\nLegez, emandako fakturak **korrelatiboak** izan behar dira zenbaketan:\n*   `F-2026-001` faktura martxoaren 1eko datarekin ematen baduzu, `F-2026-002` fakturak ezin du lehenagoko datarik izan.\n*   Ezin da zenbaketan hutsunerik egon.\n\n### Noiz Erabili Sail Bereziak?\nSail desberdinak sor ditzakezu (adibidez, `R-` edo `EXP-` bezalako aurrizkiekin):\n1.  **Faktura Zuzentzaileak**: Aurreko fakturen akatsak zuzentzeko derrigorrezkoak.\n2.  **Eragiketa zehatzak**: Esportazioak, EBko salmentak edo bereizita zenbatu nahi dituzun negozio-lerroak.\n3.  **Establezimendu desberdinak**: Lokal bat baino gehiago badituzu.",
      "action": {
        "text": "Joan Fakturen Historialera",
        "view": "historial"
      }
    },
    {
      "id": "retencion-irpf",
      "title": "PFEZ Atxikipena Fakturetan",
      "category": "facturacion",
      "tags": [
        "PFEZ",
        "Fakturak",
        "Zergak"
      ],
      "summary": "Noiz eta zein ehuneko aplikatu autonomo profesional gisa fakturatzean.",
      "content": "### Zer da PFEZ Atxikipena?\nZure fakturaren guztizkoari kentzen diozun ehuneko bat da, eta zure bezeroak zure izenean Ogasunean sartzen duena, errenta zergaren aurrerapen gisa.\n\n### Noiz da Derrigorrezkoa Aplikazioa?\n*   **Nori fakturatzen diozun**: Espainiako **beste enpresa edo autonomo batzuei** fakturatzean soilik aplikatu behar da atxikipena.\n*   **Partikularrei edo atzerrikoei**: Inoiz ez aplikatu atxikipenik bezero partikularrei edo atzerrikoei.\n\n### Atxikipen Ehuneko Ohikoenak:\n*   **Orokorra (%15)**: Profesional gehienek aplikatzen duten ehuneko estandarra da.\n*   **Murriztua (%7)**: **Autonomo berriek** aukeran aplikatu dezaketena alta ematen duten urtean eta hurrengo bietan, likidezia handiagoa izateko.",
      "action": {
        "text": "Ikusi Fakturazio Ezarpenak",
        "view": "configuracion"
      }
    },
    {
      "id": "tipos-iva",
      "title": "BEZ Motak Espainian",
      "category": "fiscal",
      "tags": [
        "BEZ",
        "Zergak",
        "Motak"
      ],
      "summary": "Aplikatu beharreko BEZ zerga-tasen sailkapena.",
      "content": "### Indarrean dauden BEZ Motak Espainian\nBalio Erantsiaren gaineko Zergak (BEZ) kontsumoa eta merkataritza-eragiketak kargatzen ditu:\n\n1.  **Mota Orokorra (%21)**: Lehenespenez ondasun eta lanbide-zerbitzu, aholkularitza, teknologia eta hornidura gehienei aplikagarria.\n2.  **Mota Murriztua (%10)**: Ostalaritza, jatetxeak, bidaiarien garraioa, ura eta obra berriko etxebizitzak.\n3.  **Mota Supermurriztua (%4)**: Lehen mailako ondasunak (ogia, esnea, arrautzak, liburuak, egunkariak eta funtsezko sendagaiak).\n\n### ⚠️ Garrantzitsua: Zer da BEZetik Salbuetsitako Jarduera bat?\nSarritan \"%0 mota\" eta **Zerga Salbuespena (37/1992 Legearen 20. art.)** nahasten dira:\n*   **Salbuetsitako Eragiketak**: Osasun arautua (medikuak, psikologo klinikoak, dentistak), hezkuntza ofizial arautua, finantza-bitartekaritza eta aseguruak.\n*   Faktura hauetan **EZ da BEZik kobratzen**, eta derrigorrezko aipamena jaso behar dute: *«Eragiketa salbuetsia BEZari buruzko 37/1992 Legearen 20.Bat artikuluaren arabera»*.\n*   **Kontabilitate-eragina**: Jarduera salbuetsiak egiten dituenak ez du 303 Eredua aurkezten, baina **ezin du jasandako BEZa kendu** (ordaindutako BEZa PFEZean gastu kengarri handiagoa bihurtzen da).",
      "action": {
        "text": "Konfiguratu Tasak Lehenetsi gisa",
        "view": "configuracion"
      }
    },
    {
      "id": "gastos-deducibles",
      "title": "Gastu Deduzigarri baten Baldintzak",
      "category": "gastos",
      "tags": [
        "Gastuak",
        "Dozena",
        "Aurrezkia"
      ],
      "summary": "Ogasunak gastu bat zure zergetatik kentzeko eskatzen dituen baldintzak.",
      "content": "### Gastu Deduzigarriaren 3 Zutabeak\nZure zergetan (BEZ eta PFEZ) gastu baten kostua deduzitzeko, hiru baldintza bete behar dira:\n\n1.  **Jarduerari Lotua**: Gastuak zorrotz beharrezkoa izan behar du zure lanerako.\n2.  **Frogagiri Dokumentala**: Zure izenean dagoen **faktura osoa** izan behar duzu. Tiket soil batek ez du balio BEZa deduzitzeko.\n3.  **Erregistro Kontablea**: Gastua zure erregistro-liburuetan idatzita geratu behar da.",
      "action": {
        "text": "Erregistratu Gastu Berria",
        "view": "gastos"
      }
    },
    {
      "id": "bienes-inversion",
      "title": "Inbertsio Ondasunak eta Amortizazioa",
      "category": "gastos",
      "tags": [
        "Amortizazioa",
        "Aktiboak",
        "Ondarea"
      ],
      "summary": "Nola deduzitu modu progresiboan 300€-tik gorako erosketa iraunkorrak.",
      "content": "### Zer da Inbertsio Ondasun Bat?\nZure negozioan urtebete baino gehiago iraungo duen ondasuna da, baldin eta erosketa-kostua (BEZik gabe) **300€-tik gorakoa** bada (adibidez, ordenagailuak, makineria edo altzariak).\n\n### Nola Funtzionatzen du Amortizazioak?\nInbertsio ondasunak haien bizitza baliagarriko urteetan zehar deduzitzen dira, **prorrateatuta**.\n*   **Amortizazio Koefizientea**: Urtero deduzitzen duzun kostuaren ehunekoa da (adibidez, ordenagailu bat urteko %25ean amortizatuta, 4 urte behar dira).\n*   **Eguneko Kalkulua**: Lehen urtean erosketa-datatik urte amaierara arte igarotako egunen arabera kalkulatzen da.\n\n### Kudeaketa Autogesten:\nGastu bat \"Inbertsio Ondasun\" gisa markatzen duzunean, Autogestek amortizazio-taulak automatikoki kalkulatzen ditu eta kenkaria zure 130 Ereduan banatzen du hilabetez hilabete.",
      "action": {
        "text": "Ikusi Nire Ondare Modulua",
        "view": "patrimonio"
      }
    },
    {
      "id": "factura-simplificada",
      "title": "Faktura Osoa vs Faktura Simplifikatua (Tiketa)",
      "category": "gastos",
      "tags": [
        "Tiketa",
        "Faktura",
        "Kenkarria",
        "BEZ",
        "AEAT",
        "PFEZ"
      ],
      "summary": "Lege-desberdintasunak eta Ogasunaren baldintzak zure erosketen BEZa eta PFEZa kengarri egiteko.",
      "content": "### Zer da Faktura Simplifikatua?\nFakturazio Arautegiaren arabera (1619/2012 Errege Dekretua), **faktura sinplifikatuak** antzinako \"tiketa\" ordezkatu zuen. Txikizkako eragiketetan merkatariek eta zerbitzu-emaileek jaulkitzen duten agiri laburtua da.\n\n### Legezko Zenbatekoen Mugak:\n*   **400 € arte (BEZa barne)**: Erosketa edo gastu txiki orori aplikagarria orokorrean.\n*   **3.000 € arte (BEZa barne)**: Txikizkako sektore zehatzetan: ostalaritza, jatetxeak, bidaiarien garraioa, aparkalekuak, bidesariak, ile-apaindegiak eta partikularrentzako salmentak.\n\n### Ken al dezaket BEZa Tiket edo Faktura Simplifikatu batekin?\n**EZ, orokorrean.** Zerga Agentziak zorrotz baztertzen du BEZaren kenkaria agiriak honako hauek jasotzen ez baditu:\n1.  Hartzailearen IFZ edo CIF osoa (zu autonomo gisa edo zure enpresa).\n2.  Zure izen-abizenak edo sozietatearen izena eta egoitza fiskal osoa.\n3.  Aplikaturiko BEZ kuotaren banakatze esplizitua (ez du balio \"BEZa barne\" soilik jartzeak).\n\n> **Urrezko araua:** Jasandako BEZa kentzeko, eskatu beti **Faktura Osoa** edo **Faktura Sinplifikatu Kualifikatua** zure identifikazio-datu osoekin.\n\n### Eta kendu al dezaket gastua PFEZean (130 Eredua edo Errenta)?\nFaktura osorik izan gabe zure PFEZean gastuaren zenbatekoa kentzeko, Auzitegi Ekonomiko-Administratiboek (TEAC) honako hau eskatzen dute:\n*   Gastua zure negozioko **sarrerei %100 lotua eta haiekin erlazionatua** egotea.\n*   Ordainketa nahitaez **banku-/elektronika-bideetatik** egin izana (txartela edo transferentzia zure izenean), diru-irteeraren trazabilitatea frogatzeko.\n\n> ⚠️ **Zerga Kudeaketaren Oharra:** Nahiz eta ebazpen ekonomiko-administratibo batzuek (TEAC) PFEZen gastuak faktura sinplifikatuaren eta banku-ordainketa frogatuaren bidez justifikatzea onartu, AEATeko ikuskapen-organoen ohiko irizpideak IFZrik gabe hartzailea identifikatzen ez duten txartelak baztertzen ditu eta zehapenak ezartzen ditu. Kudeatzailetzaren praktikan, beti gomendatzen da izendun faktura osoa eskatzea PFEZen kenkaria ziurtatzeko.",
      "action": {
        "text": "Erregistratu Gastu Berria",
        "view": "gastos"
      }
    },
    {
      "id": "buzon-oportunidades",
      "title": "Aukera eta Dirulaguntza Publikoen Postontzia",
      "category": "app",
      "tags": [
        "Dirulaguntzak",
        "Laguntzak",
        "Pribatutasuna",
        "Zero-Knowledge",
        "Jakinarazpenak",
        "Hobariak"
      ],
      "summary": "Nola hautematen dituen AUTOGESTek zure enpresarako dirulaguntzak erabateko pribatutasunarekin.",
      "content": "###  Zer da Aukeren Postontzia?\nAUTOGESTen abisu-sistema adimenduna da, zure enpresarekin bateragarriak diren estatuko, foru-aldundietako eta Europako dirulaguntza publikoak kontrolatzen dituena.\n\n###  Zero-Knowledge Arkitektura (Erabateko Pribatutasuna)\nBaldintza guztiak (zerga-erregimena, EJZ epigrafeak, benetako fakturazioa eta langileak) %100 zure gailuan ebaluatzen dira. Zure datu pribatuak ez dira inoiz kanpora bidaltzen.\n\n###  Jakinarazpenak eta Kudeaketa\n* Goiburuko kanpaia abisu berriekin.\n* Gogokoak eta baztertuak kudeatzeko aukera.\n* Egoitza Elektroniko ofizialerako esteka zuzena.",
      "action": {
        "text": "Ireki Dirulaguntzen Postontzia",
        "view": "ayudas"
      }
    },
    {
      "id": "local-first",
      "title": "Local-First Pribatutasuna Autogesten",
      "category": "app",
      "tags": [
        "Pribatutasuna",
        "Segurtasuna",
        "Local-First"
      ],
      "summary": "Zure kontabilitate datuak zureak dira. Biltegiratze 100% pribatua zure gailuan.",
      "content": "### Zure Kontabilitatea, Zurea Bakarrik\nAutogest **Local-First** filosofiaren arabera diseinatuta dago:\n*   **Tarteko zerbitzaririk gabe**: Informazio guztia zure gailuko arakatzailearen espazio pribatuan gordetzen da.\n*   **Internet gabe funtzionatzen du**: Aplikazioak ez du Interneteko konexiorik behar funtzionatzeko.\n*   **Kontrol Osoa**: Zure datuak ez dira saltzen eta ez dira gure zerbitzarietan gordetzen. Zure informazioaren jabe bakarra zara.",
      "action": {
        "text": "Ikusi Ezarpenak eta Babeskopiak",
        "view": "configuracion"
      }
    },
    {
      "id": "verifactu",
      "title": "VeriFactu Sistema eta Segurtasun Legala",
      "category": "app",
      "tags": [
        "VeriFactu",
        "Araudia",
        "Segurtasuna"
      ],
      "summary": "Nola bermatzen du Autogestek zure fakturen osotasuna Ogasunaren aurrean.",
      "content": "### Zer da VeriFactu?\n**VeriFactu** Espainiako Zerga Agentziak bultzatutako sistema da, Fakturazio Araudiaren arabera (1007/2023 Errege Dekretua), erregistroak manipulatzea saihesteko.\n\n### Nola Babesten Zaitu Autogestek?\nAutogestek **kateatze kriptografiko** sistema bat du integratua:\n1.  **Sinadura Digital Bakarra**: Faktura bakoitzak sinadura digital kriptografiko bakar bat sortzen du.\n2.  **Kateatze Kriptografikoa (prevHash)**: Faktura bakoitzaren sinadura aurreko fakturaren sinadura erabiliz kalkulatzen da.\n3.  **Aldaezintasuna**: Honek kate aldaezin bat sortzen du. Faktura zaharrago bat aldatuz gero, hurrengo katea hautsi egiten da, manipulazioa agerian utziz.\n\nKateatze eta osotasuneko mekanismo tekniko hau (SHA-256 hash-a) Veri*factu Arautegia (1007/2023 Errege Dekretua) oinarri duten trazabilitate eta aldaezintasun printzipioen arabera diseinatuta dago, kontabilitate-erregistroak jaulki ondoren aldatu ez direla barnean egiaztatzea ahalbidetuz.\n\n### 📅 Egutegi Ofiziala (15/2025 EDL):\n* **2027ko urtarrilaren 1a**: Sozietateen gaineko Zergaren menpeko entitateentzat.\n* **2027ko uztailaren 1a**: Autonomo eta gainerako zergadunentzat.",
      "action": {
        "text": "Ikusi Fakturazio Araudia betetzea",
        "view": "contabilidad"
      }
    },
    {
      "id": "backups-seguridad",
      "title": "Babeskopiak eta haien Garrantzia",
      "category": "app",
      "tags": [
        "Kopiak",
        "Segurtasuna",
        "Babesa"
      ],
      "summary": "Nola babestu zure datuak arakatzailean akatsen bidez ez daitezen galdu.",
      "content": "### Babestu Zure Informazioa\nLocal-first aplikazioa denez, zure gailua hausten bada edo arakatzailearen datuak garbitzen badituzu, zure kontabilitatea galdu egin daiteke.\n\n### Integratutako Tresnak:\n*   **Babeskopia Azkarra (JSON)**: Fakturen eta gastuen datu-base osoa jasotzen duen fitxategia deskarga dezakezu.\n*   **Babeskopia Automatikoen Historia**: Autogestek azken 2 egunetako kopia automatikoak mantentzen ditu aldaketak desegiteko.\n*   **Lehengoratze Erraza**: Ordenagailuz aldatzen bazara, igo zure azken babeskopia kontabilitatea berreskuratzeko.",
      "action": {
        "text": "Egin Babeskopia Orain",
        "view": "exportaciones"
      }
    },
    {
      "id": "sincronizacion-nube",
      "title": "Sinkronizazio Zifratua Hodeian",
      "category": "app",
      "tags": [
        "Sinkronizazioa",
        "Hodeia",
        "Zifratzea"
      ],
      "summary": "Konektatu hainbat gailu zure Google Drive edo WebDAV kontua erabiliz.",
      "content": "### Sinkronizazio Pribatua\nZure datuak hodeiko kontuen bidez (Google Drive edo WebDAV) sinkroniza ditzakezu modu guztiz seguruan.\n\n### Muturrerainoko Zifratzea:\n1.  **Pasahitz Pribatua**: Pasahitz bat konfiguratzen duzu zure gailuan.\n2.  **Zifratu Aurretik**: Datuak zure gailuan zifratzen dira hodeira igo aurretik.\n3.  **Datu Irakurtezinak**: Hodeiko fitxategia guztiz irakurtezina da hirugarrenentzat. Zure pasahitzarekin bakarrik deszifratu dezakezu beste gailuetan.",
      "action": {
        "text": "Konfiguratu Sinkronizazio Zifratua",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-vivienda",
      "title": "Etxetik Lan Egitea (Hornidurak)",
      "category": "optimizacion",
      "tags": [
        "PFEZ",
        "Etxea",
        "Aurrezkia"
      ],
      "summary": "Deduzitu zure horniduren proportzioaren %30a etxetik lan egiten baduzu.",
      "content": "### Etxebizitzaren Aplikazio Partziala\nEtxeko zati bat lan egiteko erabiltzen baduzu, Legeak hornidura-gastuak (argia, ura, gasa, internet) deduzitzea baimentzen du.\n\n### Nola kalkulatzen da dedukzio legala?\n**%30eko tasa bat aplikatzen zaio** jarduerari lotutako metro koadroen proportzioari, etxebizitzaren azalera osoarekiko.\n*   **Adibidea**: 100m²-ko etxea duzu eta 20m²-ko gela batean lan egiten duzu (%20). Zure argi-faktura 100€-koa bada, gela horri dagozkion 20€-ei aplikatuko diezu %30a = **6€ deduzigarri**.\n\n### Ezinbesteko Baldintza:\nZure etxebizitzaren zein ehuneko dagoen zure jarduerari lotuta aitortu behar duzu Zentsu Aitorpenean (036 edo 037 Eredua) ezer deduzitu aurretik.",
      "action": {
        "text": "Ikusi Nire Zentsu Fitxa",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-dietas",
      "title": "Mantenu Dietak (Otorduak)",
      "category": "optimizacion",
      "tags": [
        "PFEZ",
        "Otorduak",
        "Aurrezkia"
      ],
      "summary": "Deduzitu egunean 26,67 € arte otorduetan lanegunetan.",
      "content": "### Mantenu Dietak\nAutonomo gisa, eskubidea duzu eguneroko mantenu-gastuak deduzitzeko lan-arrazoiengatik lekualdatzen zarenean edo kanpoan bazkaldu behar duzunean.\n\n### Baldintza Zorrotzak (PFEZ Legea):\n1.  **Lanegunak**: Lanegunetan soilik deduzitu daiteke.\n2.  **Lekua**: Ostalaritza eta zaharberritze establezimenduetan izan behar da (jatetxeak, kafetegiak). Supermerkatuetako erosketak **EZ** dira deduzigarriak.\n3.  **Ordaintzeko Modua**: Era elektronikoan ordaindu behar da (txartelarekin) jardueraren titularraren izenean. Inoiz ez eskudirutan.\n4.  **Beste Udalerri Bat**: PFEZ Legearen 30.2.5.c art.aren arabera, gastua nahitaez zure lantokia eta ohiko bizilekua ez diren beste udalerri batean gertatu behar da. Zure bizileku edo lan-udalerrian bertan egindako bazkariak **EZ dira kengarriak**.\n5.  **Frogagiria**: Behar bezala gordetako faktura edo egiaztagiri izenduna gorde behar duzu.\n\n### Legezko Eguneko Mugak:\n*   Espainian: **26,67 €** egunero (48,08 € gaua pasatzen baduzu).\n*   Atzerrian: **48,08 €** egunero (91,35 € gaua pasatzen baduzu).",
      "action": {
        "text": "Erregistratu Gastu Berria",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-vehiculo",
      "title": "%50aren Araua Ibilgailuetan",
      "category": "optimizacion",
      "tags": [
        "BEZ",
        "Autoak",
        "Aurrezkia"
      ],
      "summary": "Erabilera mistoko ibilgailuetan BEZaren %50a deduzitzeko legezko presuntzioa.",
      "content": "### Erabilera Mistoko Ibilgailuak\nLanerako zein bizitza pertsonalerako erabiltzen den auto bat erostea edo mantentzea Ogasunak gehien kontrolatzen duen gaietako bat da.\n\n### BEZaren Dedukzioa (%50aren Araua):\nBEZaren Legeak **%50eko aplikazio presuntzio legala** ezartzen du. Horrek esan nahi du autoaren erosketaren, gasolinaren, bidesarien eta konponketen BEZaren %50a deduzitu dezakezula, lanerako zenbat erabiltzen duzun frogatu beharrik gabe.\n\n### PFEZeko Dedukzioa (Kontuz):\nBEZean ez bezala, autoa zure PFEZean (130 Eredua) gastu gisa deduzitzeko, ibilgailua **%100ean jarduerari lotuta** egon behar da. Hori lanbide zehatz batzuei soilik aplikatzen zaie (taxilariak, garraiolariak, komertzialak). Talde horretakoa ez bazara, **ez deduzitu gasolina edo autoa PFEZean**.",
      "action": {
        "text": "Ikusi Gastuen Ezarpenak",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-seguros",
      "title": "Aseguru Mediko Pribatuak",
      "category": "optimizacion",
      "tags": [
        "PFEZ",
        "Aseguruak",
        "Osasuna"
      ],
      "summary": "Deduzitu zure osasun-asegurua, zure ezkontidearena eta zure seme-alabena.",
      "content": "### Hobari Fiskala Osasunean\nEstimazio Zuzeneko Erregimenean bazaude, zure osasun aseguru pribatuaren eta zure zuzeneko familiaren ordainketa **gastu deduzigarria** da zure PFEZean.\n\n### Dedukzioaren Mugak:\n*   Urtean **500 € arte** zure kuota propioagatik.\n*   Urtean **500 € arte** zure ezkontideagatik.\n*   Urtean **500 € arte** zurekin bizi den 25 urtetik beherako seme/alaba bakoitzeko.\n*   Muga urteko **1.500 €-ra** zabaltzen da pertsonak desgaitasun aitortua badu.",
      "action": {
        "text": "Erregistratu Gastu Berria",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-amortizacion",
      "title": "Balio Txikiko Ondasunak",
      "category": "optimizacion",
      "tags": [
        "Gastuak",
        "Amortizazioa",
        "Aurrezkia"
      ],
      "summary": "Deduzitu %100ean urte berean 300 €-tik beherako edozein erosketa.",
      "content": "### Amortizazio Askatasuna\nArau fiskalek balio txikiko inbertsio-ondasunetarako (ekipamendu iraunkorra) \"Amortizazio Askatasuna\" aplikatzea baimentzen dute.\n\n### Nola Funtzionatzen du?\nTresnak, altzariak, softwarea edo unitateko zenbatekoa **300 €-tik (BEZik gabe)** gorakoa ez den edozein aktibo iraunkor erosten baduzu, ez duzu zertan amortizatu behar hainbat urtetan zehar.\n\n**Osorik deduzitu dezakezu** (bere balioaren %100a) gastu arrunt gisa erosi duzun urte berean, gehienez ere 25.000 €-ko urteko muga metatuarekin.\n\nHorrek berehalako aurrezki fiskala ahalbidetzen dizu dedukzioa denboran zehar atzeratu beharrean.",
      "action": {
        "text": "Joan Gastuen Postontzira",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-previos",
      "title": "Alta Aurreko Gastuak",
      "category": "optimizacion",
      "tags": [
        "AEAT",
        "Hasiera",
        "Gastuak"
      ],
      "summary": "Nola deduzitu legez autonomo izan aurretik egindako erosketak.",
      "content": "### Hasi Aurretiko Erosketak\nNormala da negozioa ireki aurretik inbertsioak egin behar izatea (ordenagailua erostea, aholkularitza legala ordaintzea, stocka erostea).\n\n### Legez Deduzigarriak al dira?\nBai, baina modu **%100 seguru eta legalean** egiteko, prozedura formal bat jarraitu behar duzu:\n1.  **Aldez Aurreko Zentsu Aitorpena**: Gastuak egin aurretik, 036 Eredua aurkeztu behar duzu \"Jarduera hasi aurreko alta\" laukitxoak markatuz (111 eta 504 laukiak).\n2.  **Fakturak Eskatu**: Faktura guztiak zure izenean eta NANarekin eskatu ohi bezala.\n3.  **Behin Betiko Alta**: Azkenean lanean edo saltzen hasiko zarenean, beste aldaketa bat aurkeztu behar duzu (127 laukia) eragiketen hasiera eraginkorraren berri emateko.\n\nUrrats hau jarraitzen baduzu, aurrez jasandako BEZ guztia erabat deduzigarria izango da zure lehen hiruhilekoan.",
      "action": {
        "text": "Ikusi 303 Ereduaren Zirriborroa",
        "view": "contabilidad"
      }
    },
    {
      "id": "fact-equivalencia",
      "title": "Baliokidetasun-errekargua",
      "category": "facturacion",
      "tags": [
        "BEZ",
        "Merkataritza",
        "Dendak"
      ],
      "summary": "Txikizkako merkatarientzako derrigorrezko BEZ araubide berezia.",
      "content": "### Zer da Baliokidetasun-errekargua?\nBEZ araubide berezi eta derrigorrezkoa da **txikizkako merkatarientzat**.",
      "action": {
        "text": "Sortu Faktura Berria",
        "view": "facturas"
      }
    },
    {
      "id": "fact-caja",
      "title": "Kutxa Irizpidea",
      "category": "facturacion",
      "tags": [
        "BEZ",
        "Ordainketak",
        "Fakturak"
      ],
      "summary": "Ordaindu BEZa Ogasunari bezeroak faktura ordaindu dizunean soilik.",
      "content": "### Zer da Kutxa Irizpidearen Araubide Berezia?\nKutxa Irizpidea aukeratzen baduzu, **faktura kobratzen duzunean bakarrik** ordainduko diozu BEZa Ogasunari.",
      "action": {
        "text": "Ikusi Egiteke Dauden Fakturak",
        "view": "facturas"
      }
    },
    {
      "id": "fact-roi",
      "title": "ROI (Erkidego Barruko Eragileak)",
      "category": "facturacion",
      "tags": [
        "Europa",
        "VIES",
        "Fakturak"
      ],
      "summary": "Europako beste herrialde batzuetara BEZik gabe fakturatzeko beharrezko erregistroa.",
      "content": "### Erkidego Barruko Eragileen Erregistroa (ROI)\nEuropar Batasuneko beste herrialde batzuetako enpresei saldu edo erosi behar badiezu, ROIn eman behar duzu alta (036 Eredua).",
      "action": {
        "text": "Sortu Faktura Berria",
        "view": "facturas"
      }
    },
    {
      "id": "fisc-modulos",
      "title": "Estimazio Zuzena vs Moduluak",
      "category": "fiscal",
      "tags": [
        "PFEZ",
        "Etekinak",
        "Zergak"
      ],
      "summary": "Benetako irabazien edo kuota finko baten arabera zergak ordaintzearen arteko aldea.",
      "content": "### Estimazio Zuzena (Ohikoena)\nZure **benetako irabazien** arabera ordaintzen dituzu zergak.\n\n### Estimazio Objektiboa (Moduluak)\n**Adierazle finko** batzuetan oinarrituta ordaintzen dituzu zergak.",
      "action": {
        "text": "Ikusi Nire Zentsu Fitxa",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-pension",
      "title": "Pentsioaren Tributazioa",
      "category": "fiscal",
      "tags": [
        "Erretiratuak",
        "Pentsioa",
        "PFEZ"
      ],
      "summary": "Pentsio publikoak lan-etekin gisa hartzen dira PFEZean.",
      "content": "### Erretiratuek zergak ordaintzen al dituzte?\nBai. Ogasunarentzat, erretiro-pentsio publikoa **Lan Etekina** da.",
      "action": {
        "text": "Simulatu Atxikipena",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-rescate-plan",
      "title": "Pentsio Planaren Erreskatea",
      "category": "optimizacion",
      "tags": [
        "Erretiratuak",
        "Planak",
        "Aurrezkia"
      ],
      "summary": "Nola berreskuratu pentsio plan bat zergetan dirurik galdu gabe.",
      "content": "### Kapital Gisa Erreskatatzeko Arriskua\nErretiratzen zarenean dirua kolpean ateratzen baduzu, PFEZaren tarte altuenetara joango zara. Hobe da errenta gisa ateratzea.",
      "action": {
        "text": "Ikusi Kontabilitate Panela",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-alquiler",
      "title": "Kapital Higiezina (Alokairuak)",
      "category": "fiscal",
      "tags": [
        "Ondarea",
        "Alokairua",
        "PFEZ"
      ],
      "summary": "Zure etxebizitza bat alokatzean tributazioa eta gastu deduzigarriak.",
      "content": "### Higiezinen Kapitalaren Etekinak\nJabetzan duzun higiezin bat alokatzen baduzu, lortutako diru-sarrerek zure PFEZean tributatu behar dute.",
      "action": {
        "text": "Joan Arbeleko Panela",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-ganancias",
      "title": "Ondare Irabaziak",
      "category": "fiscal",
      "tags": [
        "Inbertsioak",
        "Burtsa",
        "Ondarea"
      ],
      "summary": "Akzioak, funtsak, kriptoak edo etxebizitzak saltzeak nola tributatzen duen.",
      "content": "### Ondare Aldaketak\nAktibo bat erosketa-balioa baino garestiago saltzean, **Ondare Irabazia** sortzen da.\n\n### Aurrezki Oinarriaren Eskala (2025–2026):\n* 6.000 € arte: **%19**\n* 6.000 € - 50.000 €: **%21**\n* 50.000 € - 200.000 €: **%23**\n* 200.000 € - 300.000 €: **%27**\n* 300.000 € baino gehiago: **%30**",
      "action": {
        "text": "Joan Arbeleko Panela",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-patrimonio",
      "title": "Ondarearen gaineko Zerga",
      "category": "fiscal",
      "tags": [
        "Ondarea",
        "Fortuna Handiak"
      ],
      "summary": "Pertsona fisikoen aberastasun garbia kargatzen duen zerga.",
      "content": "### Zer kargatzen du?\nPFEZak ez bezala, Ondarearen gaineko Zergak abenduaren 31n **duzuna** kargatzen du.",
      "action": {
        "text": "Ikusi Kontabilitate Panela",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-sucesiones",
      "title": "Oinordetzak eta Dohaintzak",
      "category": "fiscal",
      "tags": [
        "Ondarea",
        "Herentzia",
        "Zergak"
      ],
      "summary": "Oinordetza hartzearen eta bizitzan dohaintza bat jasotzearen arteko alde fiskala.",
      "content": "### Oinordetzak (Herentzia)\nNorbaiten **heriotzagatik** ondasunak jasotzean ordaintzen den zerga da.\n\n### Dohaintzak (Bizitzan)\nNorbaitengandik doan eta **bizirik daudela** ondasunak jasotzean ordaintzen den zerga da.",
      "action": {
        "text": "Joan Arbeleko Panela",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-base-imponible",
      "title": "Zerga Oinarria eta Kuota",
      "category": "fiscal",
      "tags": [
        "PFEZ",
        "Kontzeptuak",
        "Oinarria"
      ],
      "summary": "Irabazten duzunaren eta zergak ordaintzen dituzunaren arteko aldea.",
      "content": "### Kontzeptu Gakoak:\n1. **Sarrera Gordinak**: Sartzen den diru guztia.\n2. **Zerga Oinarria**: Sarrera gordinei gastu deduzigarriak kendu ondorengo kopurua.",
      "action": {
        "text": "Ikusi Nire Zentsu Fitxa",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-minimo-personal",
      "title": "Gutxieneko Pertsonala eta Familiarra",
      "category": "fiscal",
      "tags": [
        "PFEZ",
        "Familia",
        "Zergak"
      ],
      "summary": "Zure biziraupena bermatzen duen zergarik gabeko gutxieneko kopurua.",
      "content": "### PFEZetik Salbuetsitako Gutxienekoa\nOgasunak ulertzen du edozein pertsonak urtean oinarrizko diru kopuru bat behar duela bizitzeko. **Kopuru hori zergarik gabe dago**.",
      "action": {
        "text": "Joan Arbeleko Panela",
        "view": "dashboard"
      }
    },
    {
      "id": "help-intracomunitarias",
      "title": "Europar Batasuneko Eragiketak (VIES)",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "vies",
        "europa",
        "349"
      ],
      "summary": "Europako bezero eta hornitzaileak nola kudeatu.",
      "content": "Aukera honek Europar Batasuneko bezeroei (Frantzia, Alemania...) BEZ gabe fakturatzeko eta **349 Eredua** simulatzeko baimena ematen dio sistemari.\n\n"
    },
    {
      "id": "help-extracomunitarias",
      "title": "EBz Kanpoko Eragiketak",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "esportazioa"
      ],
      "summary": "Europatik kanpoko herrialdeekin eragiketak.",
      "content": "AEB, Asia edo Latinoamerikako bezeroei BEZ gabe (esportazio gisa) fakturatzeko.\n\n"
    },
    {
      "id": "help-config-reta",
      "title": "Autonomoen Kuota (RETA)",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "reta",
        "autonomoa"
      ],
      "summary": "Benetako diru-sarreren arabera ordaintzea.",
      "content": "Zure hileko kuota benetako mozkinen arabera kalkulatzen da. Sistemak gastu kengarri gisa gordeko du zergak ongi ateratzeko.\n\n"
    },
    {
      "id": "help-config-reta-base",
      "title": "Oinarria vs Kuota",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "reta",
        "oinarria"
      ],
      "summary": "Kotizazioaren eta benetan ordaintzen denaren arteko aldea.",
      "content": "Oinarria pentsioa kalkulatzeko balio du. Kuota Gizarte Segurantzari ordaintzen diozuna da, normalki oinarriaren %31,5 inguru (2026 MEI barne).\n\n"
    },
    {
      "id": "help-iae_info",
      "title": "Jarduera Epigrafeak (JEZ/IAE)",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "jez",
        "epigrafea"
      ],
      "summary": "Zure jarduera ofiziala ogasunean.",
      "content": "Zer egiten duzun zehazten du epigrafiak (profesionala edo enpresaria), eta sistemari adierazten dio zein zergak aurkeztu behar dituzun.\n\n"
    },
    {
      "id": "help-perfil-fiscal",
      "title": "Profil Fiskala",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "profila",
        "fiskala"
      ],
      "summary": "AUTOGEST aplikazioaren oinarria.",
      "content": "Datu hauek eguneratuta mantendu sistemak PFEZ atxikipenak eta zergak ongi kalkula ditzan.\n\n"
    },
    {
      "id": "help-dashboard-taxes",
      "title": "Zergen Aurreikuspena",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "zergak",
        "aurreikuspena"
      ],
      "summary": "Ogasunari ordaindu beharrekoaren simulazioa.",
      "content": "Zenbat BEZ eta PFEZ ordaindu beharko duzun iragartzen du. Diru hori ez gastatu eta beste kontu batean gordetzea aholkatzen dugu!\n\n"
    },
    {
      "id": "help-gasto-recurrente-form",
      "title": "Gastu Finkoak edo Errepikakorrak",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "gastuak",
        "finkoak"
      ],
      "summary": "Automatizatu zure harpidetzak.",
      "content": "Internet, asegurua edo alokairua hilero automatikoki erregistratzeko sistema, zuk eskuz sartu gabe.\n\n"
    },
    {
      "id": "help-config-backups",
      "title": "Segurtasun Kopiak",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "backups",
        "segurtasuna"
      ],
      "summary": "Zure datuak babestu.",
      "content": "Programa **Local-First** da. Eskuz deskargatu hilero segurtasun kopiak, edo erabili hodeiko sinkronizazioa Firebase bidez.\n\n"
    },
    {
      "id": "help-patrimonio-amortizacion",
      "title": "Ondarearen Amortizazioa",
      "category": "app",
      "tags": [
        "app",
        "laguntza",
        "amortizazioa",
        "aktiboak"
      ],
      "summary": "Ondarearen balioaren galera.",
      "content": "Erositako ordenagailu baten balio galera urtez urte. AUTOGEST-ek kalkulatu egingo du zergak modu hobean ordaintzeko.\n\n"
    },
    {
      "id": "fisc-liquidez",
      "title": "Likidezia-Erlazioa (Cash Flow)",
      "category": "optimizacion",
      "tags": [
        "Liquidez",
        "Estrategia",
        "Caja"
      ],
      "summary": "Bankuko benetako dirua berehalako zorren aurrean.",
      "content": "### Eskudirua da Errege (Cash is King)\n\nNegozioetan, paperean irabaziak izan ditzakezu eta, hala ere, likidezia faltagatik porrot egin. **Likidezia-erlazioak** edo Cash Flow-ak bankuan eskuragarri duzun benetako dirua neurtzen du, berehalako zorren aurrean.\n\n**Nola optimizatu zure likidezia?**\n*   **Kobratu ordaindu aurretik:** Saiatu bezeroekin 30 egunera kobrantzak eta hornitzaileekin 60 egunera ordainketak negoziatzen.\n*   **Kontuz BEZarekin:** Faktura bat jaulkitzen baduzu, hiruhilekoaren amaieran BEZa Ogasunean sartu behar duzu, nahiz eta bezeroak oraindik ordaindu ez dizun! (Kutxa-irizpidera atxikitzen ez bazara behintzat).\n*   **Larrialdietarako Funtsa:** Mantendu beti eskudirutan zure gastu finkoen (aseguruak, autonomoen kuota, alokairuak) 3-6 hilabeteren baliokidea den koltxoi bat."
    },
    {
      "id": "fisc-financiacion",
      "title": "Finantzaketa (Leasinga, Rentinga eta Maileguak)",
      "category": "optimizacion",
      "tags": [
        "Finantzaketa",
        "Préstamo",
        "Renting",
        "Leasing",
        "Plazos"
      ],
      "summary": "Makineria, ordenagailuak edo ibilgailuak nola kendu.",
      "content": "### Finantzaketa-Estrategiak\n\nMakineria edo ibilgailuak eskudirutan erosteak negozioa deskapitalizatzen du (likideziarik gabe uzten zaitu). Finantzaketak poliki-poliki ordaintzeko aukera ematen du, baina modalitate bakoitzak zergapetze ezberdina du:\n\n**1. Banku-mailegua / Epeka erostea:**\n*   Ondasunaren jabea zara 1. egunetik.\n*   BEZ osoa lehenengo hiruhilekoan batera kentzen duzu.\n*   Balio-galera (amortizazioa) eta maileguaren korrituak hilabetez hilabete kengarri dira zure PFEZean.\n\n**2. Leasinga (Finantza-errentamendua):**\n*   Bukaeran nahitaezko erosteko aukera duen alokairua da.\n*   Hileko kuotak %100 kengarriak dira PFEZean gastu gisa.\n*   BEZa hilabetez hilabete kentzen da kuota bakoitzarekin.\n\n**3. Rentinga (Alokairu operatiboa):**\n*   Mantentze-lanak eta asegurua barne hartu ohi dituen alokairu hutsa da.\n*   Inoiz ez zara jabea.\n*   Kengarriena da (betiere ondasuna negozioan %100 erabiltzen bada), kuota osoa zuzenean alokairu-gastu arrunta baita."
    },
    {
      "id": "fisc-provision",
      "title": "'Poltsikoa' edo Zerga Hornidura",
      "category": "optimizacion",
      "tags": [
        "Ahorro",
        "Impuestos",
        "Previsión",
        "IVA",
        "IRPF"
      ],
      "summary": "Azpikontuen sistema Ogasunarekin ezustekoak saihesteko.",
      "content": "### 'Poltsikoaren' Araua\n\nAutonomo berrien akatsik ohikoena bankuko saldoa ikustea da, dena berea dela pentsatzea eta gastatzea. Hiruhileko itxiera edo Errenta aitorpena iristean, likidezia arazoak sortzen dira.\n\n**Nola funtzionatzen du hornidura metodoak?**\nKobratutako faktura bakoitzeko, gorde berehala zerga-azpikontu edo 'poltsiko' batean:\n*   **Kobratutako BEZ osoa (%21)**: Ez da zure dirua; Ogasunaren behin-behineko gordailuzaina besterik ez zara.\n*   **Etekin garbiaren %15-%20 PFEZrako (130 Eredua edo Errenta)**.\n\n**AUTOGESTen:**\nAginte Paneleko 'Zerga Kutxatxoa' atalak denbora errealean esaten dizu zenbat diru gorde behar duzun hiruhilekoko zergak arazorik gabe ordaintzeko."
    },
    {
      "id": "fisc-deducibles",
      "title": "Gastu Kengarriak vs. Kendu Ezin Direnak",
      "category": "fiscal",
      "tags": [
        "Gastos",
        "Deducciones",
        "Ogasuna",
        "Multas"
      ],
      "summary": "Ogasunak zehapenik ez jartzeko urrezko 3 arauak.",
      "content": "### Zer da gastu kengarri bat?\n\nOgasunak gastu batek zure irabaziak murrizten dituela (eta, beraz, zerga gutxiago ordaintzen duzula) onar dezan, hiru arau bete behar ditu ezinbestean:\n1.  **Jarduerari lotuta egotea:** Negozioan dirua irabazteko guztiz beharrezkoa izan behar du.\n2.  **Justifikatuta egotea:** Zure izen eta IFZko **faktura** behar duzu (kutxako tiketak ez du BEZa kentzen uzten).\n3.  **Erregistratuta egotea:** Zure kontabilitate-liburuetan agertu behar du (AUTOGESTek zure ordez egiten du).\n\n**Ohiko Kasu Gatazkatsuak:**\n*   **Arropa:** Babes-arropa (EPIak) edo enpresaren logotipoa daramaten uniformeak soilik dira kengarriak. Bilera batera joateko jantzia **ez** da kengarria.\n*   **Ibilgailuak:** Garraiolariek, merkatariek edo taxiek izan ezik, Ogasunak ibilgailua erabilera pertsonalerako ere erabiltzen dela jotzen du. Legez, **BEZaren %50** baino ez dute kentzen uzten (eta PFEZaren %0), enpresaren izenean binilatuta dagoela eta bertan geratzen dela frogatu ezean.\n*   **Bazkariak (Dietak):** Lanegunetan taberna/jatetxeetan kontsumitu, txartelarekin ordaindu, faktura izan eta **zure bizitoki eta lantoki ez den beste udalerri batean** lan-arrazoiengatik bada bakarrik kendu daitezke (PFEZ Legearen 30.2.5ª.c art.). Eguneko muga legalak daude (adib. 26,67 € Espainian gaua igaro gabe)."
    },
    {
      "id": "fisc-amort-beneficio",
      "title": "Amortizazioagatiko Zerga-Onura",
      "category": "optimizacion",
      "tags": [
        "Amortización",
        "Activos",
        "Beneficio",
        "IRPF"
      ],
      "summary": "Kendu ordenagailuak edo ibilgailuak hainbat urtetan zehar.",
      "content": "### Amortizazioaren Zerga-Ezkutua\n\n2.000 €-ko ordenagailu bat erosten baduzu, legeak ez dizu gastu osoa batera kentzen uzten PFEZean. Amortizatu egin behar duzu: gastu hori ekipoak iraungo duela kalkulatzen den urteetan banatu.\n\n**Amortizatzearen Abantailak:**\n*   **Etorkizuneko zergak murrizten ditu:** Urtero kuota finko bat kentzen duzu poltsikotik diru berririk atera gabe.\n*   **Taula Ofizialak:** Ogasunak mugak ezartzen ditu. Informatika-ekipoetarako, gehienez urteko %26 izan ohi da.\n\nAUTOGESTen, Aktiboen atalak amortizazio-taulak automatikoki kalkulatzen ditu."
    },
    {
      "id": "fisc-iva-tipos",
      "title": "BEZ Motak (%21, %10, %4, %0)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "303",
        "Ogasuna",
        "Devengado",
        "Soportado"
      ],
      "summary": "Zein ehuneko kobratu behar duzun zure sektorearen eta zerbitzuaren arabera.",
      "content": "### Zerga-Biltzailea Zara\n\nBalio Erantsiaren gaineko Zerga (BEZ) ez da zure dirua; Ogasunarena da. Bezeroei kobratzean biltzaile gisa soilik aritzen zara.\n\n**Indarrean dauden tasak Espainian:**\n*   **Orokorra (%21):** Berez zerbitzu profesional, merkataritza eta teknologia gehienetan aplikatzen da.\n*   **Murriztua (%10):** Ostalaritza, bidaiarien garraioa, elikagaiak oro har eta osasun-produktuak.\n*   **Oso murriztua (%4):** Ogia, esnea, arrautzak, frutak, liburuak, egunkariak eta sendagaiak.\n*   **Salbuetsia (%0):** Hezkuntza arautua, osasuna, mediku-zerbitzuak, psikologia eta aseguruak.\n\n**Kontuz:** Eragiketa salbuetsietan (adib. klase partikularrak ematea), ez duzu BEZik kobratzen, baina ezin duzu erosten duzunaren BEZa kendu."
    },
    {
      "id": "fisc-isp",
      "title": "Subjektu Pasiboaren Inbertsioa (SPI)",
      "category": "fiscal",
      "tags": [
        "ISP",
        "IVA",
        "Facturación",
        "Intracomunitario"
      ],
      "summary": "Noiz fakturatu BEZik gabe eta bezeroak likidatu dezan.",
      "content": "### Zer da Subjektu Pasiboaren Inbertsioa?\n\nNormalean, faktura jaulkitzen duenak kobratzen du BEZa eta Ogasunean sartzen du. **Subjektu Pasiboaren Inbertsioan (SPI)**, eginkizun hori alderantzikatu egiten da: faktura **BEZik gabe** jaulkitzen duzu, eta zure bezeroa da (beste enpresa edo profesional bat izan behar duena) BEZa bere gain hartu eta Ogasunaren aurrean aitortzeaz arduratzen dena.\n\n**Kasu ohikoenak:**\n1.  **Eraikuntzaren Sektorea:** Kontratisten eta azpikontratisten artean kontratatutako erreformak eta obrak.\n2.  **Batasun Barruko Eragiketak (VIES):** EBko herrialde ezberdinetako enpresen arteko zerbitzuak eta salmentak.\n3.  **Txatarrak, metalak eta hondakinak:** Birziklatutako materialen merkataritza.\n\n**Funtsezko Baldintzak:**\n*   Legezko aipamena nahitaez sartu behar duzu fakturan: *'Subjektu pasiboaren inbertsioa duen eragiketa, BEZaren 37/1992 Legearen 84.Bat.2 artikuluaren arabera'*.\n*   AUTOGESTen nahikoa da faktura prestatzean 'Subjektu Pasiboaren Inbertsioa' laukitxoa hautatzea, eta sistemak tasa %0an aplikatuko du eta legezko oharra gehituko du."
    },
    {
      "id": "fisc-retenciones",
      "title": "PFEZ Pidatziak (%15, %7)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Retención",
        "Facturas",
        "Profesionales"
      ],
      "summary": "Noiz aplikatu atxikipena jaulkitako fakturetan.",
      "content": "### Zer da fakturako atxikipena?\n\nEJZn (Jarduera Ekonomikoen Zerga) 2. Ataleko (Profesionalak) alta baduzu eta Espainiako beste **enpresa edo autonomo** bati fakturatzen badiozu, PFEZ atxikipena aplikatu behar duzu fakturan. Bezeroak diru hori atxiki eta zure izenean Ogasunean sartzen du, urteko PFEZaren aurrerapen gisa.\n\n**Ehuneko ofizialak:**\n*   **Orokorra (%15):** Autonomo profesional guztientzako ohiko tasa.\n*   **Autonomo Berriak (%7):** Alta ematen duzun urtean eta hurrengo 2 urteetan %7a aplika dezakezu, aurreko 12 hilabeteetan alta emanda egon ez bazara behintzat. (Bezeroari idatziz jakinarazi behar diozu).\n\n**Urrezko Araua:** Zure diru-sarreren %70ek baino gehiagok atxikipena badute, ez duzu 130 Eredua aurkeztu behar hiruhileko bakoitzean!"
    },
    {
      "id": "fisc-recargo",
      "title": "Baliokidetasun-Errekargua",
      "category": "fiscal",
      "tags": [
        "Recargo",
        "Equivalencia",
        "Minoristas",
        "Comercio"
      ],
      "summary": "Denda eta merkataritza txikientzako BEZ araubide berezia.",
      "content": "### Txikizkako Merkatarien Araubidea\n\nProduktu fisikoak (zuk fabrikatu gabekoak) zuzenean azken bezeroari saltzen badizkiozu (adib. arropa denda, kioskoa, zapata-denda), legeak **Baliokidetasun-Errekarguan** zergapetzera behartzen zaitu.\n\n**Nola funtzionatzen du?**\n1.  **Erosketetan:** Hornitzaileak ohiko BEZa gehi errekargu bat kobratuko dizu. Adibidez, tasa orokorrean %21eko BEZa + %5,2ko errekargua kobratuko dizu.\n2.  **Salmentetan:** Zure bezeroei BEZa kobratzen diezu baina zurea da. **Ez duzu hiruhilekoan BEZaren 303 Eredua aurkeztu beharrik ezta Ogasunari BEZik ordaindu beharrik ere!**\n3.  **Abantaila:** Hiruhileko BEZaren burokrazia eta jaulkitako fakturen erregistroa aurrezten dituzu.\n4.  **Desabantaila:** Ezin duzu zure gastuen eta inbertsioen BEZa berreskuratu (ordenagailua, lokala, alokairuak)."
    },
    {
      "id": "autonomo-colaborador",
      "title": "Autonomo Kolaboratzailea (Senidea RETAn)",
      "category": "fiscal",
      "tags": [
        "Autónomo Colaborador",
        "Familiar",
        "RETA",
        "Bonificación",
        "Nómina",
        "IRPF"
      ],
      "summary": "Autonomo titularraren negozioan lan egiten duten ezkontide eta zuzeneko senideentzako araubide berezia: RETA hobariak, BEZik gabeko nomina eta PFEZ kenkaria.",
      "content": "### Zer da Autonomo Kolaboratzailea?\n\nAutonomo titularrarekin **etxe berean bizi** eta bere negozioan **ohikotasunez** lan egiten duen **ezkontidea edo 2. mailara arteko odol- edo ezkontza-ahaidetasuneko senidea** da (seme-alabak, gurasoak, anai-arrebak, bilobak, aitona-amonak, koinatuak edo aitaginarreba/amaginarrebak).\n\n**1. Gizarte Segurantza (RETA eta Hobariak):**\n* Gizarte Segurantzan **RETAko Senide Kolaboratzaile** gisa eman behar du izena.\n* Kuotan **%50eko hobaria du lehenengo 18 hilabeteetan** eta **%25ekoa hurrengo 6 hilabeteetan** (guztira **24 hilabete**).\n\n**2. BEZik eta Ogasuneko Altarik Eza:**\n* Kolaboratzaileak **EZ du Ogasunean izena ematen** (036/037 eredurik gabe), **EZ du fakturarik jaulkitzen** eta **EZ du 303 Eredua aurkezten**.\n\n**3. PFEZ (IRPF) eta Nomina:**\n* Bere diru-sarrerak **Lanaren Etekin** gisa zergapetzen dira **nominaren** bidez. Titularrarentzat, soldata eta autonomo-kuota (negozioak ordaintzen badu) **langile-gastu kengarriak** dira.\n\n**4. Autogest Ikuspegia:**\n* Erregistratu **Gastuak (Gastos) > 'Personal / Nóminas' edo 'Seguridad Social' kategorian**, **inoiz ez** BEZdun hornitzaile-faktura gisa.",
      "action": {
        "text": "Langile Gastua Erregistratu",
        "view": "gastos"
      }
    },
    {
      "id": "fisc-rendimiento",
      "title": "Etekin Garbia (Zure Negozioaren Bihotza)",
      "category": "fiscal",
      "tags": [
        "Rendimiento",
        "Beneficio",
        "IRPF",
        "RETA"
      ],
      "summary": "Zure zergak eta autonomoen kuota kalkulatzeko zifra nagusia.",
      "content": "### Autonomoaren Funtsezko Kontzeptua\n\n**Etekin Garbia** zure jarduera ekonomikoaren benetako irabazia da:\n\n`Etekin Garbia = Diru-sarrera Konputagarriak - Gastu Kengarriak`\n\n**Zergatik da hain garrantzitsua?**\n1.  **PFEZerako (130 Eredua / Errenta):** Hiruhileko bakoitzean kopuru zehatz horren gaineko %20 ordainduko duzu kontura. Zenbat eta gastu legal gehiago frogatu, orduan eta txikiagoa izango da etekin garbia eta PFEZ gutxiago ordainduko duzu.\n2.  **Autonomoen Kuotarako (RETA):** 2023tik aurrera, Gizarte Segurantzak zure Etekin Garbia hartu, %7ko beherapena aplikatu (justifikazio zaileko gastuak), eta 15 tartetako taula batean kokatzen du. Eroritako tarteak zehaztuko du zenbat ordaindu behar duzun hileko kuotan.\n\nAUTOGESTen, beti ikusi ahal izango duzu zure etekin garbiaren zenbatespena '130 Eredua' txartelean."
    },
    {
      "id": "fisc-intl-ue",
      "title": "Batasun Barruko Eragiketak (Europar Batasuna)",
      "category": "fiscal",
      "tags": [
        "Internacional",
        "VIES",
        "ROI",
        "Modelo 349",
        "Unión Europea"
      ],
      "summary": "Nola fakturatu %0 BEZarekin Europako bezeroei ROI/VIES erabiliz.",
      "content": "### VIES Erregistroa eta ROIa\n\nEuropar Batasuneko beste herrialde batzuetako enpresa edo profesionalekin lan egingo baduzu (adibidez, enpresa alemaniar bati fakturatzea edo Google Ireland-i publizitatea ordaintzea), **ROIen (Batasun Barruko Eragileen Erregistroan)** alta emanda egon behar duzu. 036 Ereduaren bidez eskatzen da.\n\nOgasunak alta onartzen duenean, Europako **VIES** erroldan sartuko zaituzte, eta zure IFZa 'IFZ-BEZ' bihurtuko da (adib. ES12345678Z).\n\n**Europako BEZaren Urrezko Araua:**\n*   **Zu eta zure bezeroa** VIESen bazaudete: Faktura **%0 BEZarekin** jaulkitzen da.\n*   Europako bezeroa VIESen **EZ** badago (adib. Frantziako partikular bati zerbitzuak saltzen badizkiozu): Dagokion BEZa kobratu behar diozu (Leihatila Bakarreko erregimen berezietan izan ezik).\n\n**Betebehar Gehigarriak: 349 Eredua**\nOgasunak faktura horien BEZa kobratuko ez dizunez, gainerako herrialdeekin gurutzatutako kontrola eskatzen du. **349 Eredua** (hiruhilekoa edo hilerokoa) aurkeztera behartuta zaude, BEZ-IFZa duten EBko bezeroei egindako eragiketak jakinarazteko informazio-eredua.\n\n*(Gogoratu erosten duena zu bazara, Subjektu Pasiboaren Inbertsioa aplikatzen dela 303 Ereduan).\n\n**AUTOGESTen:**\nBezero bat sortzean eta 'EBko Herrialdea (Enpresa/VIES)' hautatzean, AUTOGESTek automatikoki aplikatzen du Batasun Barruko BEZ salbuespena."
    },
    {
      "id": "fisc-intl-ext",
      "title": "Esportazioak eta Inportazioak (EBetik Kanpo)",
      "category": "fiscal",
      "tags": [
        "Exportación",
        "Importación",
        "Internacional",
        "EEUU",
        "Aduanas"
      ],
      "summary": "Nola fakturatu AEB, Latinoamerika edo Erresuma Batura akatsik gabe.",
      "content": "### Munduko gainerako herrialdeei fakturatzea\n\nEuropar Batasunekoak ez diren herrialdeekin lan egiten duzunean (adib. Ameriketako Estatu Batuak, Mexiko, Erresuma Batua Brexit-aren ostean, Suitza), arauak aldatu egiten dira.\n\n**1. Zerbitzuen Salmenta Profesional edo Enpresei:**\nEBtik kanpoko enpresa bati zerbitzu bat ematen badiozu (diseinua, programazioa, aholkularitza), faktura **BEZik gabe** jaulkitzen da. Hori zerbitzuen esportaziotzat jotzen da. Zerbitzua hartzailearen herrialdean kokatzen da.\n\n**2. Ondasun Fisikoen Salmenta:**\nOndasun fisiko bat saldu eta New Yorkera bidaltzen baduzu, **BEZik gabe** ere badoa, baina aduanan esportazioko DUA kudeatu beharko duzu.\n\n**303 Ereduaren Tranpa:**\nAutonomo askok pentsatzen dute: *'AEBko nire bezeroaren fakturak BEZik ez duenez, ez dut 303 Ereduan sartu behar'*. **AKATS LARRI BAT DA!**\nEBtik kanpoko salmenta guztiak sartu behar dituzu 303 Ereduko 'Esportazioak' laukietan. Horrela, diru-sarrera handiak izan arren BEZa zergatik ordaindu ez duzun frogatzen diozu Ogasunari (legez salbuetsita zaudelako).\n\n**AUTOGESTen:**\n'EBetik kanpo / Esportazioa' bezero mota hautatuta, tresnak BEZa kendu eta zenbateko hori automatikoki 303 Ereduaren kalkuluko esportazioen laukian kokatzen du."
    },
    {
      "id": "fisc-intl-divisas",
      "title": "Atzerriko Monetan Fakturatzea",
      "category": "app",
      "tags": [
        "Divisas",
        "Moneda",
        "Dólares",
        "Libras",
        "Internacional"
      ],
      "summary": "Kanbio-tasa ofizialak eta kanbio-diferentziak PFEZean.",
      "content": "### Dolar, Libera edo Yenetan Lan Egitea\n\nNazioarteko bezeroak badituzu, oso ohikoa da faktura haien tokiko monetan egotea eskatzea, adibidez, AEBetako Dolarretan (USD).\n\n**Ogasunaren Araua Euroko Kontra-balioari Buruz:**\nFaktura nahi duzun monetan jaulki eta bidal diezaiokezu bezeroari. Hala ere, Espainian zure kontabilitaterako eta zergetarako (Eurotan ordaintzen baituzu), kanbio-tasa finkatu behar duzu.\n\nAraudiaren arabera, sortzapen-datari (zerbitzua egin zenuen edo produktua bidali zenuen data) dagokion **Espainiako Bankuak finkatutako salmentako kanbio-tasa** erabili behar duzu.\n\n**Gomendatutako Praktika Onak:**\n1.  Gehitu ohar bat fakturaren oinean, euroko baliokidea adieraziz. (Adib: *'Zerga-ondorioetarako kontra-balio osoa: 1.150,00 EUR'*).\n2.  Faktura Dolarretan bada, erregistratu zure kontabilitatean (AUTOGESTen) faktura jaulkitzen duzun eguneko **euroko baliokidea** erabiliz. Bezeroak ordaintzen dizunean dibisa-kanbioa aldatu bada (adibidez, dolarra jaitsi egin bada eta zure bankuan euro gutxiago jasotzen badituzu), alde hori urte amaieran 'kanbio-diferentzia negatiboengatiko gastu' gisa kontabilizatuko da (edo diru-sarrera gisa zure aldekoa bada)."
    },
    {
      "id": "master-vehiculos",
      "title": "Enpresa Ibilgailuen Zerga Kenkaria",
      "category": "ahorro",
      "tags": [
        "Ibilgailuak",
        "Esleipena",
        "Erregaia",
        "PFEZ",
        "BEZ"
      ],
      "summary": "Nola eragiten dion zure enpresako autoak zergei eta zer ken dezakezun.",
      "content": "### Ibilgailuak eta Jarduerari Atxikitzea\n\nOgasuna oso zorrotza da ibilgailuekin. Arau orokorrez, autonomoentzat (PFEZ/IRPF), turismo bat **ez da kengarria**, salbu eta jarduerari %100ean atxikita badago (taxilariak edo garraiolariak, adibidez).\n\n**BEZaren kasuan (303 Eredua):**\nLegeak **%50eko atxikipen-presuntzioa** onartzen du turismo komertzialentzat. Horrek esan nahi du autoaren erosketaren, erregaiaren, bidesarien eta tailerraren BEZaren erdia kendu dezakezula.\n\n**AUTOGESTen:**\nIbilgailuen Masterrean autoa erregistratzean, bere atxikipen-%a zehaztu ahal izango duzu. Erregai-gastu bat sartzean eta ibilgailu horrekin lotzean, aplikazioak automatikoki kalkulatuko du kuota kengarri zehatza."
    },
    {
      "id": "master-inmuebles",
      "title": "Horniduren Kenkaria (Etxebizitza/Bulegoa)",
      "category": "ahorro",
      "tags": [
        "Higiezinak",
        "Hornidurak",
        "Etxebizitza",
        "Argia",
        "Interneta"
      ],
      "summary": "Ikasi argia, ura eta interneta kentzen etxetik lan egiten baduzu.",
      "content": "### Etxetik lan egitea\n\nOgasunari jakinarazi badiozu (036/037 Eredua) zure ohiko etxebizitzaren zati bat lanerako erabiltzen duzula, etxeko horniduren zati bat kentzeko eskubidea duzu (argia, ura, gasa, interneta).\n\n**Ogasunaren legezko formula:**\nJarduerari atxikitako metro karratuen proportzioaren gainean **%30eko kenkaria** aplikatzen da.\n*Adibidea:* Zure etxeak 100m² baditu eta zure bulegoak 20m² (%20), %20 horren %30 kendu ahal izango duzu. Hau da, argiaren faktura osoaren **%6**.\n\n**AUTOGESTen:**\nErregistratu zure higiezina Higiezinen Masterrean, metro osoak eta erabiliak adieraziz. Hornidura-faktura bat sartzean, lotu higiezinarekin eta sistemak legez kengarria den zatia bakarrik kalkulatuko du."
    },
    {
      "id": "master-empleados",
      "title": "Langile Gastuak eta Nominak",
      "category": "fiscal",
      "tags": [
        "Langileak",
        "Nominak",
        "PFEZ",
        "Gizarte Segurantza"
      ],
      "summary": "Lan-kostuen eta zerga-betebeharren kudeaketa.",
      "content": "### Langileak kontratatzeko betebeharrak\n\nLangileak kontratatzeak hileroko bi gastu nagusi dakartza zure kontabilitatean erregistratu beharrekoak:\n\n1.  **Nomina Garbia:** Langileari bankuan ordaintzen zaiona.\n2.  **Gizarte Segurantza:** Gizarte Segurantzari ordaintzen zaion kuota (soldata gordinaren gaineko ~%30 inguru gehiago izaten da).\n\nGainera, zergak biltzen dituzu: hilero PFEZaren zati bat atxikitzen diozu langileari nominan, eta hiruhilero Ogasunari ordaindu behar diozu **111 Ereduaren** bidez.\n\n**AUTOGESTen:**\nErregistratu zure langileak Langileen Masterrean. Hileroko nominak sartzean, tresnak gastu kengarria eta hiruhilekoaren amaieran kitatu beharreko atxikipenak bereiziko ditu automatikoki."
    },
    {
      "id": "jurisdiccion-territorial",
      "title": "Foru Ogasunak vs AEAT",
      "category": "fiscal",
      "tags": [
        "Ogasuna",
        "Nafarroa",
        "Euskadi",
        "AEAT",
        "Forala"
      ],
      "summary": "Erregimen komuneko edo foraleko zerga-desberdintasun nagusiak.",
      "content": "### Erregimen Komuna vs Forala\n\nEspainian zerga-araudi desberdinak daude zure lurralde fiskalaren arabera. Lurralde gehienak **AEATren (Estatuko Zerga Agentzia)** menpe daude, baina Euskal Autonomia Erkidegoak eta Nafarroak beren Foru Ogasunak dituzte.\n\n**Desberdintasun nagusiak:**\n*   **PFEZ Tarak eta Gutxienekoak:** Tokiko tarteak eta gutxieneko pertsonalak desberdinak dira.\n*   **Zerga Ereduak:** BEZa oso antzekoa den arren (adibidez, 303 Eredua vs F69 Eredua), aurkezteko epeak eta plataformak aldatu egiten dira.\n*   **TicketBAI / Batuz:** Euskal Foru Ogasunetan tributatzen baduzu, fakturazio elektroniko zifratuaren sistemak (TicketBAI) erabiltzera behartuta zaude.\n\n**AUTOGESTen:**\nHautatu zure Lurralde Jurisdikzioa Ezarpenetan. Tresnak PFEZ atalaseak eta kalkuluak zure tokiko araudira egokituko ditu."
    },
    {
      "id": "dashboard-crm",
      "title": "Bezeroen Kudeaketa (CRM) eta Fiskalitatea",
      "category": "app",
      "tags": [
        "CRM",
        "Bezeroak",
        "VIES",
        "Fiskala"
      ],
      "summary": "Zergatik den funtsezkoa bezero bakoitzaren zerga-mota ondo konfiguratzea.",
      "content": "### Bezeroaren Zerga Mota\n\nFaktura guztiek ez dute BEZik eramaten. Zure bezeroa non dagoen eta nor den kontuan hartuta, arauak goitik behera aldatzen dira.\n\n**AUTOGESTeko CRMan**, bezero bat sortzean bere tipologia zehaztu behar duzu:\n*   **Nazionala (Espainia):** Ohiko BEZa eta PFEZa aplikatuko dira.\n*   **Europar Batasuna (B2B):** VIES / ROI erregistroan inskribatuta badago, faktura BEZik gabe jaulkitzen da (Subjektu Pasiboaren Inbertsioa) eta 349 Ereduan aitortzen da.\n*   **Esportazioa (EBtik kanpo):** BEZik gabeko fakturak aplikatzen dira.\n\n**AUTOGESTen:**\nFaktura-editorean bezeroa hautatzean, sistemak automatikoki doituko ditu zergak eta legezko oharrak."
    },
    {
      "id": "dashboard-contratos",
      "title": "Proiektuen eta Kontratuen Kontrola",
      "category": "app",
      "tags": [
        "Proiektuak",
        "Kontratuak",
        "Errentagarritasuna",
        "Aurrekontuak"
      ],
      "summary": "Elkartu aurrekontuak eta fakturak lan baten errentagarritasuna neurtzeko.",
      "content": "### Proiektu Komertzialen Jarraipena\n\nEnpresa-jardueran faktura jaulkitzea azken urratsa besterik ez da. Arrakastak akordioak, mugarriak eta kobrantza-epeak kontrolatzea eskatzen du.\n\n**Metrika Nagusiak:**\n*   **Aurrekontuaren Desbideratzea:** Konparatu hasierako aurrekontua benetan fakturatutakoarekin.\n*   **Kobrantza Egoera:** Egiaztatu adostutako epeak betetzen direla.\n*   **Marjina Garbiak:** Lotu proiektuari dagozkion gastu zehatzak.\n\n**AUTOGESTen:**\nKontratu eta Proiektuen moduluak dokumentu guztiak espediente berean biltzeko aukera ematen dizu, lanaren errentagarritasuna denbora errealean aztertzeko."
    },
    {
      "id": "ventas-inventario",
      "title": "Ondasunen Salmenta eta Baliokidetasun-Errekargua",
      "category": "fiscal",
      "tags": [
        "Salmentak",
        "Ondasunak",
        "Baliokidetasun Errekargua",
        "BEZ"
      ],
      "summary": "Zerga-desberdintasunak zerbitzuen ordez ondasun fisikoak saltzean.",
      "content": "### Produktuen Salmenta vs Zerbitzuak\n\nMerkantzia fisikoak saltzeak arau bereziak ditu:\n\n*   **Izakinen Erosketak:** Berriz saltzeko erositako merkantzia gisa kontabilizatzen dira.\n*   **Baliokidetasun-Errekargua:** Saltzaile txikientzako araubide berezia. Erosketetan errekargu gehigarri bat ordaintzen da baina ez da 303 Eredua aurkezten.\n*   **PFEZ Atxikipenik Gabe:** Produktu fisikoen fakturek ez dute PFEZ atxikipenik eramaten.\n\n**AUTOGESTen:**\nGaitu Salmentak eta Inbentarioa Ezarpenetan zure produktu-katalogoa eta prezioak kudeatzeko."
    },
    {
      "id": "servicios-profesionales",
      "title": "Zerbitzu Profesionalak eta Atxikipenak",
      "category": "fiscal",
      "tags": [
        "Zerbitzuak",
        "PFEZ",
        "Atxikipenak",
        "Profesionalak"
      ],
      "summary": "Nola aplikatu PFEZa zure fakturetan zerbitzuak eskaintzen badituzu.",
      "content": "### Jarduera Profesionalak eta Atxikipenak\n\nZerbitzu intelektual edo teknikoak ematen dituzten autonomoek PFEZ atxikipena aplikatu behar dute Espainiako enpresei edo beste autonomoei fakturatzean.\n\n**Atxikipen Tasak:**\n*   **Orokorra (%15):** Faktura profesionaletan orokorrean aplikatzen dena.\n*   **Murriztua (%7):** Alta eman den lehen urtean eta hurrengo bietan erabil daiteke.\n*   **Partikularrak (B2C):** Kontsumitzaile partikularrei egiten zaizkien fakturek ez dute atxikipenik eramaten.\n\n**130 Ereduaren Salbuespena:**\nZure fakturazioaren %70 baino gehiagok atxikipena badu, hiruhileko 130 Eredua aurkeztu beharretik salbuetsita egon zaitezke.\n\n**AUTOGESTen:**\nKonfiguratu zure atxikipena profilean eta faktura-editoreak automatikoki kalkulatuko du."
    },
    {
      "id": "discapacidad-info",
      "title": "Ezgaitasunagatiko Hobariak",
      "category": "ahorro",
      "tags": [
        "Ezgaitasuna",
        "Hobariak",
        "Gizarte Segurantza",
        "PFEZ"
      ],
      "summary": "Zerga- eta lan-abantailak ezgaitasuna duten langile autonomoentzat.",
      "content": "### Aitortutako Ezgaitasun-Maila\n\n**%33ko edo gehiagoko** ezgaitasuna aitortuta duten langile autonomoek zerga- eta lan-onura bereziak dituzte Espainian.\n\n**Abantaila Nagusiak:**\n*   **Gizarte Segurantzako Hobaria:** Kuota murriztuaren epea luzatzea 24 edo 36 hilabetera arte.\n*   **PFEZaren Gutxieneko Pertsonala Handitzea:** Zergatik salbuetsitako gutxienekoa 3.000 €-tan igotzen da (%33tik aurrera) edo 9.000 €-tan (%65etik aurrera edo laguntza behar denean).\n*   **Langile Aktiboaren Kenkaria:** Etekin garbiaren gaineko kenkari osagarria.\n\n**AUTOGESTen:**\nZure profilean ezgaitasun-aukera gaitzeak automatikoki doitzen ditu zerga-aurreikuspenak eta Errenta simulazioak."
    },
    {
      "id": "fiscal-erd",
      "title": "Tamaina Txikiko Entitateak (ERD)",
      "category": "ahorro",
      "tags": [
        "Sozietateak",
        "ERD",
        "Amortizazio Azeleratua",
        "PFEZ"
      ],
      "summary": "Urtean 10 milioi euro baino gutxiago fakturatzen duten ETEentzako zerga-abantailak.",
      "content": "### Zer da ERD bat?\n\nOgasunaren arabera, zure enpresaren negozio-bolumena aurreko urtean **10 milioi eurotik beherakoa** izan bazen, Tamaina Txikiko Entitatetzat (ERD) hartzen zara.\n\n**Zerga Pizgarri Nagusiak:**\n1.  **Amortizazio Askatasuna:** Enplegua sortuz gero, ibilgetu materialeko elementu berrien inbertsioa berehala kendu dezakezu.\n2.  **Amortizazio Azeleratua:** Aktibo berrientzat, gehieneko koefiziente lineala bider 2 biderkatu dezakezu, etekin zergagarria azkar murriztuz.\n3.  **Berdintze Erreserba (Sozietateak bakarrik):** Uneko zerga-oinarria %10era arte murrizteko aukera ematen du hurrengo 5 urteetako galerak konpentsatzeko.\n\n**AUTOGESTen:**\nZerga Simuladorean ERD aukerak gaitzean, sistemak amortizazio azeleratuko egoerak kalkulatuko ditu."
    },
    {
      "id": "regla-prorrata",
      "title": "BEZaren Prorrataren Araua",
      "category": "fiscal",
      "tags": [
        "Prorrata",
        "BEZ",
        "Gastu Bateratuak",
        "Jarduera Mistoa"
      ],
      "summary": "Nola kendu BEZa jarduera salbuetsiak eta zergagarriak batera dituzunean.",
      "content": "### Jarduera Mistoak eta Prorrata\n\nBi jarduera dituen profesionala bazara (adibidez, medikua [BEZik gabe] eta aldi berean aseguruentzako peritua [BEZduna]), **Prorrataren Arauan** sartzen zara.\n\nBEZdun eta BEZ gabeko diru-sarrerak sortzen dituzunez, ezin duzu zure gastuen BEZ guztia kendu.\n\n**Nola funtzionatzen du?**\n*   Jarduera zergagarrirako gastuak: %100 kengarriak.\n*   Jarduera salbuetsirako gastuak: %0 kengarriak.\n*   **Gastu arruntak (interneta, alokairua, ordenagailua):** Zure BEZdun salmentek salmenta guztien gainean duten ehunekoa (prorrata) aplikatzen da.\n\n*Adibidea:* Fakturatzen duzunaren %40k BEZa badu, telefono-fakturaren BEZaren %40 bakarrik kendu ahal izango duzu.\n\n**AUTOGESTen:**\nErabili Prorrata kalkulagailua eta sistemak 303 Ereduan berreskura dezakezun BEZ kuota zehatza kalkulatuko du."
    },
    {
      "id": "actividad-exenta-iva",
      "title": "BEZetik Salbuetsitako Jarduerak (20. Art.)",
      "category": "fiscal",
      "tags": [
        "Salbuespena",
        "BEZ",
        "20. Artikulua",
        "Osasuna",
        "Hezkuntza"
      ],
      "summary": "Zer dakarren BEZik ez kobratzeak eta nola eragiten dien zure kenkariei.",
      "content": "### BEZaren 20. Artikulua\n\nBEZaren Legeak zenbait jarduera zerga honetatik salbuesten ditu, funtsezkotzat jotzen direlako. Ohikoenak:\n*   Ospitaleratze eta osasun-zerbitzuak (medikuak, odontologoak, osasun-psikologoak).\n*   Hezkuntza-zerbitzuak eta ikasketa-plan ofizialeko irakasgaien eskola partikularrak.\n*   Gizarte-laguntzako zerbitzuak eta aseguruak.\n\n**Eragina Zure Gastuetan:**\nSalbuetsita egotean, zure bezeroek ez dute BEZik ordaintzen. Hala ere, desabantaila bat du: **ezin duzu BEZik kendu** negozioaren erosketetan (ordenagailuak, material medikoa, alokairua).\n\nOrdaintzen duzun BEZ guztia produktuaren kostuaren zati izango da eta PFEZean gastu arrunt gisa kenduko da, baina ezin izango duzu 303 Ereduaren bidez berreskuratu."
    },
    {
      "id": "fiscal-ric",
      "title": "Kanarietako Inbertsio Erreserba (RIC)",
      "category": "ahorro",
      "tags": [
        "Kanariak",
        "RIC",
        "ZEC",
        "Inbertsioa"
      ],
      "summary": "Inbertsio pizgarri garrantzitsuak Kanarietan zergak ordaintzen dituztenentzat.",
      "content": "### Kanarietako Ekonomia eta Zerga Erregimena (RIC)\n\nKanarietako erregimen bereziak Europako zerga pizgarri handienetako bat eskaintzen du: **Kanarietako Inbertsio Erreserba (RIC)**.\n\n**Zertan datza?**\nAutonomoek eta sozietateek PFEZaren edo Sozietateen Zergaren zerga-oinarria banatu gabeko etekinen **%90eraino murriztu** dezakete.\n\n**Inbertsio Konpromisoa:**\nDiru hori erreserban gorde behar da eta gehienez 3 urteko epean Kanarietako garapen ekonomikoan **berrinbertitu** behar da (lokalak erosi, langileak kontratatu edo makinerian inbertitu).\n\n**AUTOGESTen:**\nZure egoitza Kanarietan konfiguratzen baduzu, RIC moduluak aktibatuko dira zergak optimizatzeko."
    },
    {
      "id": "help-ayudas-oportunidades",
      "title": "Aukera eta Dirulaguntzen Postontzia (Zero-Knowledge)",
      "category": "app",
      "tags": [
        "app",
        "laguntzak",
        "dirulaguntzak",
        "kit digitala",
        "pribatutasuna",
        "zero-knowledge"
      ],
      "summary": "Nola dabil dirulaguntza publikoen tokiko parekatzea erabateko pribatutasunarekin.",
      "content": "AUTOGESTeko **Zerga Aukeren eta Dirulaguntzen Postontziak** zure negozioarekin bateragarriak diren deialdi publikoen berri ematen dizu (Kit Digitala, kontratazio-hobariak, I+G dedukzioak edo foru-laguntzak).\n\n###  Erabateko Pribatutasuna (Zero-Knowledge)\nZure finantza-datuak biltzen dituzten hodeiko beste zerbitzu batzuek ez bezala:\n* **Deskarga anonimoa:** Aplikazioak modu pasiboan deskargatzen du katalogo publiko ofiziala (`ayudas.json`).\n* **%100 Zure gailuko matching-a:** Javascript motorrak tokian bertan ebaluatzen ditu arauak zure datu-basearen aurka (zerga-lurraldea, JEZ epigrafeak, urteko fakturazioa eta langileak).\n* **Datu-ihesik gabe:** Zure IFZa, fakturak edo banku-kontuak ez dira inoiz gailu honetatik irteten.\n\n###  Ekintza Erabilgarriak\n* **Ikusi Deialdi Ofiziala:** Sar zaitez zuzenean Egoitza Elektroniko ofizialean edo EHAA/BOEn eskaera hasteko.\n* **Gogokoak eta Kudeaketa:** Markatu laguntzak izar batekin edo baztertu interesatzen ez zaizkizunak."
    },
    {
      "id": "contrato-prestamo-socio-sociedad",
      "title": "Bazkide - Enpresa Mailegu Kontratua (18. Art. LIS)",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "LIS",
        "Modelo 600",
        "Modelo 123"
      ],
      "summary": "Bazkide eta SL arteko maileguen arauketa merkatuko interes-tasarekin, 123 eta 600 Ereduekin.",
      "content": "### Zer da Bazkide - Enpresa Mailegu Kontratua?\nBazkide baten eta bere merkataritza-sozietatearen arteko kapital-lagapena formalizatzen duen legezko dokumentua da, **Sozietateen gaineko Zergaren Legearen (LIS) 18. artikuluaren** arabera.\n\n### Betebehar Nagusiak:\n1. **Merkatuko Interes Tasa**: Ezin da %0 izan; merkatuko legezko tasa ezarri behar da.\n2. **Amortizazio Koadroa**: Itzulketa epeak eta hileko kuotak argi zehaztu behar dira.\n3. **600 Eredua**: 30 eguneko epean aurkeztu behar da Foru Ogasunean data frogagarria lortzeko (zergarik gabe salbuetsita).\n4. **123 Eredua (%19ko Atxikipena)**: SL-k bazkideari ordaindutako interesen %19 atxiki behar du hiruhilero.",
      "action": {
        "text": "Ireki Kontratu Idazlea",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-arrendamiento-socio-sl",
      "title": "Higiezin Alokairua Bazkidetik Sozietatera",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "Alquiler",
        "Modelo 115",
        "Modelo 180"
      ],
      "summary": "Bazkidearen bulego edo lokalaren alokairua SL-ri %19ko atxikipenarekin eta 115 Ereduarekin.",
      "content": "### Zer da Bazkide - Sozietate Alokairua?\nBazkideak bere higiezin bat enpresari alokatzen dion kontratua da bere jarduera ekonomikoa garatzeko.\n\n### Zerga Argiak:\n* **Merkatuko Prezioa**: Prezioak inguruko merkatu-balioarekin bat etorri behar du.\n* **%19ko PFEZ Atxikipena**: Enpresak %19 atxiki behar du hilero eta **115 Ereduan** ordaindu.",
      "action": {
        "text": "Idatzi Alokairu Kontratua",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-servicios-socio-sl",
      "title": "Bazkide - SL Zerbitzu Profesionalen Kontratua",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "Servicios",
        "Precios de Transferencia",
        "IRPF"
      ],
      "summary": "Bazkidearen lanbide-ordainsarien agiri bidezko froga-euskarria Ogasunaren aurrean lotutako eragiketak justifikatzeko (SZLren 18. art.).",
      "content": "### Zergatik formalizatu bazkidearen zerbitzuak?\nBazkide batek bere enpresarentzat lan egiten duenean, Ogasunak **benetako zerbitzuak merkatuko balioan** direla justifikatzea eskatzen du (18. Art. LIS).",
      "action": {
        "text": "Sortu Zerbitzu Kontratua",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-retribucion-flexible",
      "title": "Ordainsari Malguaren Akordioa (42.3 Art. LIRPF)",
      "category": "contratos",
      "tags": [
        "Laboral",
        "Nómina",
        "IRPF",
        "Exenciones",
        "Art. 42 LIRPF"
      ],
      "summary": "Nomina zergak optimizatzea PFEZrik gabeko osasun-aseguru, haurtzaindegi eta jatetxe-txartelekin.",
      "content": "### Zer da Ordainsari Malgua?\nNomina gordinaren **%30eraino** ordezkatzeko aukera ematen du PFEZrik gabeko produktuekin (42.3 Art. LIRPF).\n\n### Kontzeptu Salbuetsiak:\n* **Osasun Asegurua**: **500 €/urteko** familiako kide bakoitzeko.\n* **Haurtzaindegia**: %100 salbuetsita mugarik gabe.\n* **Jatetxe Txartela**: **11 €/eguneko**.\n* **Garraio Txartela**: **1.500 €/urteko**.",
      "action": {
        "text": "Simulatu Ordainsari Malgua",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-nda-confidencialidad",
      "title": "Konfidentzialtasun eta Ez-Lehiakortasun Akordioa (NDA)",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "NDA",
        "Secretos Empresariales",
        "Protección"
      ],
      "summary": "Enpresa-sekretuak, bezero-zorroa eta know-how-a babestea zigor-klausularekin.",
      "content": "### Zer da NDA Akordioa?\nEnpresaren sekretuak eta informazio estrategikoa babesten dituen kontratua da (1/2019 Legea).",
      "action": {
        "text": "Idatzi NDA Akordioa",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-vivienda",
      "title": "Ohiko / Denboraldiko Etxebizitza Alokairua",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "LAU",
        "Alquiler",
        "Fianza"
      ],
      "summary": "Hiri Errentamenduen Legearen (LAU) araberako kontratua fidantza gordailu derrigorrezkoarekin.",
      "content": "### LAU Lege-Esparrua\nEspainiako **LAU 29/1994 Legearen** araberako etxebizitza-alokairua, fidantza ofizialki gordailutzeko betebeharrarekin.",
      "action": {
        "text": "Idatzi Etxebizitza Kontratua",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-despacho-opcion-compra",
      "title": "Bulego Alokairua Erosteko Aukerarekin",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "Opción Compra",
        "Inversión",
        "Modelo 115"
      ],
      "summary": "Lokal alokairua aukera-primarekin, errenten deskontuarekin eta lehentasunezko erosketa-eskubidearekin.",
      "content": "### Erosteko Aukeraren Egitura\nMerkataritza-alokairua eta prezio itxian erosteko eskubidea uztartzen ditu, ordaindutako errentak deskontatuz.",
      "action": {
        "text": "Idatzi Erosteko Aukera",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-comodato-cesion-espacio",
      "title": "Espazioaren Doako Lagapena / Komodatoa",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "Comodato",
        "AEAT",
        "Gratuito"
      ],
      "summary": "Bulego edo lokalaren erabilera Ogasunaren aurrean justifikatzea alokairu faltsurik gabe.",
      "content": "### Komodato Kontratua (Kode Zibila)\nEspazio baten doako lagapena jarduera ekonomikorako, alokairu fikziorik eta BEZ bidegaberik gabe egoitza justifikatuz.",
      "action": {
        "text": "Idatzi Komodato Kontratua",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-prestacion-servicios-obra",
      "title": "Zerbitzu Prestazioa / SLA / Obra eta Zerbitzua",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Servicios",
        "SLA",
        "Hitos",
        "Penalizaciones"
      ],
      "summary": "Mugarriak, aurrerakinak, atzerapen-zigorrak eta jabetza intelektuala zehaztea.",
      "content": "### Merkataritza Zerbitzu Kontratua\nProiektuak formalizatzeko kontratua: ordainketa-egutegia, bermeak eta atzerapenengatiko zigorrak ezarriz.",
      "action": {
        "text": "Idatzi Zerbitzu Kontratua",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-reconocimiento-deuda",
      "title": "Zor Aitortza eta Ordainketa Plana",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Deuda",
        "Insolvencias",
        "Prescripción"
      ],
      "summary": "Preskripzioa etetea (1973 Art. Kode Zibila), kuota-egutegia eta zerga-insolbentziaren frogagiria.",
      "content": "### Ordainketa Ezaren Babesa\nZor likidoa eta iraungia aitortzen du, preskripzioa eteten du eta Ogasunaren aurrean kobratu ezinezko kredituen zerga-kenkaria ahalbidetzen du.",
      "action": {
        "text": "Idatzi Zor Aitortza",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-plantilla-libre",
      "title": "Kontratu Profesional Librearen Txantiloia",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Personalizable",
        "Cláusulas"
      ],
      "summary": "Egitura legal kanoniko osoa edozein itun pertsonalizatzeko prest.",
      "content": "### Egitura Kanonikoa\nAgerraldia, azalpenak, klausula libreak eta foru-eskumenak biltzen ditu edozein akordiorako.",
      "action": {
        "text": "Sortu Kontratu Librea",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-prestamo-frances",
      "title": "Frantziar Sistemako Amortizazio Koadroa",
      "category": "contratos",
      "tags": [
        "Financiero",
        "Amortización",
        "Préstamo",
        "Intereses"
      ],
      "summary": "Hileko kuota konstanteen kalkulua eta interes kengarrien eta kapitalaren banaketa.",
      "content": "### Frantziar Amortizazio Sistema\nHileko kuota finkoak non interesak kengarriak diren Sozietateen Zergan.",
      "action": {
        "text": "Kalkulatu Amortizazio Koadroa",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-retribucion-flexible",
      "title": "Gauzatiko Ordainsariaren eta PFEZren Simulagailua",
      "category": "contratos",
      "tags": [
        "Financiero",
        "Nómina",
        "IRPF",
        "Exenciones"
      ],
      "summary": "PFEZren aurrezpenaren eta soldata garbiaren kalkulua salbuetsitako kontzeptuekin.",
      "content": "### Nomina Zergen Simulagailua\nGauzatiko produktuen bidezko PFEZ aurrezpena kalkulatzen du, %30eko legezko mugarekin.",
      "action": {
        "text": "Ireki Nomina Simulagailua",
        "view": "contratos"
      }
    },
    {
      "id": "crm-sepa-mandato",
      "title": "Banku Helbideratzea eta SEPA Agindua",
      "category": "facturacion",
      "tags": [
        "SEPA",
        "Cobros",
        "Bancos",
        "Mandato"
      ],
      "summary": "SEPA B2B eta Core aginduaren legezko baldintzak bezeroei banku-ordainagiriak kobratzeko.",
      "content": "### SEPA Agindua\nBezeroak sinatutako baimena da banku-helbideratze bidez kobratzeko. B2B modalitateak itzultzeko eskubidea kentzen du.",
      "action": {
        "text": "Ikusi CRM Bezeroak",
        "view": "crm"
      }
    },
    {
      "id": "editor-gastos-suplidos",
      "title": "Ordezkatutako Gastuak Fakturazioan (Suplidos)",
      "category": "facturacion",
      "tags": [
        "Suplidos",
        "Facturas",
        "IVA",
        "Exento"
      ],
      "summary": "Bezeroaren izenean egindako ordainketak nola fakturatu BEZ eta atxikipenik gabe.",
      "content": "### Ordezkatutako Gastuak\nBezeroaren izenean ordaindutako tasak. Jatorrizko fakturak bezeroaren IFZa eraman behar du eta ez dute BEZik.",
      "action": {
        "text": "Sortu Faktura Berria",
        "view": "editor"
      }
    },
    {
      "id": "modelo-100-renta",
      "title": "100 Eredua (PFEZ · Errenta Aitorpena)",
      "category": "fiscal",
      "tags": [
        "PFEZ",
        "Errenta",
        "100 Eredua",
        "Ogasuna",
        "Urtekoa"
      ],
      "summary": "Laneko, ondareko eta jardueretako etekinak ordaindutako atxikipenen aurrean likidatzen dituen urteko PFEZ aitorpena.",
      "content": "### Zer da Errentaren 100 Eredua?\n**100 Eredua** zergadunek urtero Pertsona Fisikoen Errentaren gaineko Zerga (PFEZ) likidatzeko erabiltzen duten dokumentu ofiziala da.\n\n### Likidazioaren Egitura:\n1. **Lanaren Etekinak**: Soldatak, erretiro-pentsio publikoak eta erreskatatutako pentsio-planak.\n2. **Gastu Kengarriak**: Gizarte Segurantza eta justifikatu gabeko gastu orokorrak (2.000 €).\n3. **Lanaren Etekinengatiko Murrizketa**: 19.747,50 €-tik beherako errenta garbietarako aplikagarria.\n4. **Zergadunaren Gutxienekoa**: Zergarik gabeko bizi-kopurua (Orokorra: 5.550 €; >65 urte: 6.700 €; >75 urte: 8.100 €).\n5. **Kuota Integrala**: Eskala progresibo konbinatuaren aplikazioa.\n6. **Kenkariak**: Dohaintzak (80% / 40%), ohiko etxebizitza eta kenkari autonomikoak.\n7. **Azken Emaitza**: Atxikipenak handiagoak badira, Ogasunak **itzuli** egingo du; baxuagoak badira, **ordaindu** egin beharko da.",
      "action": {
        "text": "Ireki Errenta Simulatzailea 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "renta-pension-jubilacion",
      "title": "Erretiro Pentsioen Zergapetzea",
      "category": "fiscal",
      "tags": [
        "Pentsioa",
        "Erretiratuak",
        "PFEZ",
        "Gizarte Segurantza",
        "Atxikipenak"
      ],
      "summary": "Pentsioa lanaren etekintzat jotzea, aitorpena aurkezteko mugak eta hileko atxikipenak.",
      "content": "### Nola zergapetzen da erretiro-pentsioa?\nOgasunarentzat, Gizarte Segurantzak ordaindutako erretiro-pentsio publikoa **Lanaren Etekina** da, lan-soldata bat bezalaxe.\n\n### Aitorpena Aurkezteko Betebeharra:\n*   **Ordaintzaile bakarra**: Errenta 22.000 €-tik gorakoa denean bakarrik dago aitorpena egiteko betebeharra.\n*   **Bi ordaintzaile edo gehiago**: Pentsioaz gain pentsio-plan pribatu bat jasotzen bada (1.500 €-tik gora), muga **15.876 €-ra** jaisten da.",
      "action": {
        "text": "Kalkulatu Errenta Aurreikuspena 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "beneficios-fiscales-mayores-65",
      "title": "65 eta 75 Urtetik Gorakoen Zerga Abantailak",
      "category": "fiscal",
      "tags": [
        "Erretiratuak",
        "65 Urte",
        "Ohiko Etxebizitza",
        "Bizi Errenta",
        "Salbuespenak"
      ],
      "summary": "Zergadunaren gutxieneko handitua, ohiko etxebizitzaren salmentagatiko salbuespena eta bizi-errentak.",
      "content": "### 65 urtetik gorakoentzako PFEZ onurak:\n1. **Gutxieneko Handitua**: 65 urtetik aurrera **6.700 €** dira eta 75 urtetik aurrera **8.100 €**.\n2. **Ohiko Etxebizitza Saltzea (38.3 art.)**: Irabazia guztiz salbuetsita dago, berrinbertitzeko beharrik gabe.\n3. **Bizi Errenta**: Beste ondasun batzuk saltzean lortutako etekina salbuetsita dago 240.000 €-raino bizi-errenta eratzen bada.",
      "action": {
        "text": "Ikusi Zerga Onurak",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gastos-salud-dependencia",
      "title": "Osasuna, Farmazia eta Menpekotasun Kenkariak",
      "category": "gastos",
      "tags": [
        "Osasuna",
        "Farmazia",
        "Menpekotasuna",
        "Desgaitasuna",
        "Kenkariak"
      ],
      "summary": "Osasun gastu kengarriak, zaintzaileen gastuak eta desgaitasunagatik gutxieneko handituak.",
      "content": "### Osasun Gastuak Zergapetan:\nHainbat foru-arautegi eta erkidegotan mediku, dentista eta optika gastuak desgraiba daitezke, baita menpekotasuna duten adinekoen zaintza gastuak ere.",
      "action": {
        "text": "Erregistratu Osasun Gastua 💊",
        "view": "gastos"
      }
    },
    {
      "id": "presupuesto-familiar-hogar",
      "title": "Etxeko Aurrekontua eta Aurrezkiaren Kudeaketa",
      "category": "finanzas",
      "tags": [
        "Etxea",
        "Aurrekontua",
        "Aurrezkia",
        "Finantza Pertsonalak",
        "Larrialdi Funtsa"
      ],
      "summary": "50/30/20 metodoa, larrialdi funtsa eta etxeko ohiko gastuen kontrola.",
      "content": "### Etxeko Finantzak Kudeatu:\n*   **50/30/20 Araua**: %50 oinarrizko beharrak, %30 gastu pertsonalak eta %20 aurrezkia.\n*   **Larrialdi Funtsa**: 3-6 hilabeteko gastu finkoak eskura izatea ezustekoei aurre egiteko.",
      "action": {
        "text": "Joan Panel Nagusira 🏠",
        "view": "dashboard"
      }
    },
    {
      "id": "deduccion-donaciones-ong",
      "title": "GKEei Egindako Dohaintzen Kenkaria",
      "category": "fiscal",
      "tags": [
        "Dohaintzak",
        "GKE",
        "49/2002 Legea",
        "PFEZ",
        "Mazenotza"
      ],
      "summary": "Lehenengo 250 €-etan %80ko kenkaria eta gainerakoan %40koa 49/2002 Legearen arabera.",
      "content": "### Nola kentzen dira dohaintzak?\n*   **Lehenengo 250 €**: %80ko kenkari zuzena kuotan.\n*   **Gainerakoa**: %40ko kenkaria (%45 3 urtez jarraian entitate berari emanez gero).",
      "action": {
        "text": "Simulatu Dohaintzak Errentan 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "deduccion-vivienda-habitual",
      "title": "Ohiko Etxebizitza eta Alokairu Kenkaria",
      "category": "fiscal",
      "tags": [
        "Etxebizitza",
        "Hipoteka",
        "Alokairua",
        "PFEZ",
        "Kenkaria"
      ],
      "summary": "2013 aurreko hipoteken araubidea eta alokairuagatiko kenkariak.",
      "content": "### Etxebizitza Kenkaria:\n*   **2013 aurreko hipotekak**: %15eko kenkaria gehienez 9.040 €-ko oinarrian.\n*   **Alokairua**: Euskal foru aldundiek alokairuagatiko kenkari bereziak mantentzen dituzte.",
      "action": {
        "text": "Ikusi Zerga Onurak",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "minimo-familiar-descendientes",
      "title": "Ondorengoengatiko Gutxienekoak eta Kargapeko Seme-Alabak",
      "category": "fiscal",
      "tags": [
        "Familia",
        "Seme-Alabak",
        "PFEZ",
        "Familiako Gutxienekoa",
        "Amatasuna"
      ],
      "summary": "Seme-alaba kopuruagatik salbuetsitako kopuruak eta amatasun kenkaria.",
      "content": "### Seme-alabengatiko Gutxienekoak:\n*   1. semea/alaba: 2.400 €; 2.: 2.700 €; 3.: 4.000 €; 4.etik aurrera: 4.500 €.\n*   3 urtetik beherakoak: +2.800 € gehiago.\n*   Amatasuna: 1.200 € urtean.",
      "action": {
        "text": "Ikusi Etxeko Onurak",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "eficiencia-energetica-vivienda",
      "title": "Eraginkortasun Energetikoko Obren Kenkariak",
      "category": "fiscal",
      "tags": [
        "Etxebizitza",
        "Energia",
        "Eraginkortasuna",
        "PFEZ",
        "Errehabilitazioa"
      ],
      "summary": "%20, %40 eta %60ko kenkariak energia-kontsumoa murrizten duten obrengatik.",
      "content": "### Kenkari Energetikoak:\n*   %20, %40 edo %60ko kenkaria etxebizitzan berokuntza edo energia-kontsumoa murrizteagatik, aurreko eta ondorengo ziurtagiri teknikoekin.",
      "action": {
        "text": "Ikusi Etxeko Onurak",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gestion-saldo-inicial-patrimonio",
      "title": "Hasierako Saldoa, Likidezia eta Ondare Garbia",
      "category": "finanzas",
      "tags": [
        "Hasierako Saldoa",
        "Likidezia",
        "Ondarea",
        "Bankuak",
        "Diruzaintza"
      ],
      "summary": "Hasierako banku-saldoa konfiguratzea eta ondare garbiaren kalkulua.",
      "content": "### Hasierako Saldoa AUTOGESTen:\nZure kontuko diru erreala lehen egunetik islatzeko aukera ematen du, gastu eta sarrera bakoitzarekin eskuragarri duzun likidezia zehatza erakutsiz.",
      "action": {
        "text": "Ikusi Ondarea eta Balantzea",
        "view": "patrimonio"
      }
    },
    {
      "id": "libros-registro-oficiales-aeat",
      "title": "AEATeko Erregistro Liburu Ofizialak (HAC/773/2019 Agindua)",
      "category": "fiscal",
      "tags": [
        "AEAT",
        "Erregistro Liburuak",
        "HAC/773/2019",
        "Excel",
        "Ikuskapena"
      ],
      "summary": "PFEZ eta BEZ erregistro-liburuen formatu normalizatu derrigorrezkoa Zerga Agentziaren HAC/773/2019 Aginduaren arabera.",
      "content": "### Zer dira AEATen Erregistro Liburu Ofizialak?\nOgasun Ministerioaren **HAC/773/2019 Aginduak** kalkulu-orriko (Excel XLSX) formatu normalizatua arautzen du, PFEZ eta BEZ liburuak eramatera behartuta dauden zergadun guztiek (autonomoak, higiezinen errentatzaileak eta profesionalak) eraman eta gorde behar dutena.\n\n### Derrigorrezko Orri Normalizatuak:\n*   **1. orria: Sarreren eta Jaulkitako Fakturen Liburua**: Jaulkitako faktura guztiak, salmenta-sarrerak, lanbide-etekinak edo alokairuak biltzen ditu, ordaintzailearen IFZ, zerga-oinarria, BEZ mota eta kuota, eta jasandako PFEZ atxikipenak adieraziz.\n*   **2. orria: Gastuen eta Jasotako Fakturen Liburua**: Jasotako faktura eta erosketa guztiak zehazten ditu, jardueragatiko gastu kengarriak, hornidurak, Gizarte Segurantzako kuotak, aseguruak, jabeen erkidegoa eta OHZ xehatuz, BEZ kengarria PFEZ gastutik bereiziz.\n*   **3. orria: Inbertsio-ondasunen eta Amortizazioen Liburua**: Atxikitako aktibo guztiak erregistratzen ditu (alokatutako higiezinak, erreformak, makineria, ibilgailuak eta informatika), eskuratze-balioa, hasiera-data, ekitaldiko urteko amortizazioa eta amortizazio metatua adieraziz.\n\n### Balio Juridikoa Errekerimenduen Aurrean:\nAUTOGESTek sortutako Excel fitxategiak %100ean betetzen ditu AEATen diseinu-zehaztapenak eta zutabe normalizatuak. AUTOGESTek sortutako Excel fitxategia zorrotz egokitzen da HAC/773/2019 Aginduko eremu-egitura, kodeketa eta zutabe normalizatuetara, Zerga Agentziaren kontabilitate-informazioaren edozein errekerimenduren aurrean formatu elektronikoan zuzenean esportatzea eta aurkeztea erraztuz.",
      "action": {
        "text": "Deskargatu Erregistro Liburu Ofizialak",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "rendimientos-capital-inmobiliario",
      "title": "Ondasun Higiezinen Kapitalei Etekinak (Alokairuak)",
      "category": "fiscal",
      "tags": [
        "Alokairua",
        "Higiezinak",
        "PFEZ",
        "Gastu Kengarriak",
        "%3ko Amortizazioa"
      ],
      "summary": "Errentamendu-sarreren tributazioa PFEZean, gastu kengarriak eta %3ko legezko amortizazioaren kalkulua.",
      "content": "### Zer dira Ondasun Higiezinen Kapitalei Etekinak?\nHiri- edo landa-higiezinak (etxebizitzak, merkataritza-lokalak, garaje-partzelak edo trastelekuak) alokatzeagatik edo lagatzeagatik lortutako sarrera osoak dira, baldin eta errentamendua enpresa-jarduera ekonomiko gisa egiten ez bada (lanaldi osoko kontratudun langilerik gabe).\n\n### Zerga Arloan Gastu Kengarriak (PFEZ Legearen 23. art.):\nEtekin garbia kalkulatzeko, Ogasunak lortutako sarrera gordinetatik horiek lortzeko beharrezko gastu guztiak kentzeko aukera ematen du:\n*   **Finantzaketa-interesak eta gastuak**: Higiezina erosteko edo hobetzeko hipoteken edo maileguen interesak.\n*   **Tokiko Zergak eta Tasak**: OHZ (Ondasun Higiezinen gaineko Zerga), zabor-tasa, pasabideak eta estolderia.\n*   **Erkidegoko Gastuak**: Errentatzaileak bere gain hartutako jabeen erkidegoko ohiko kuotak eta derramak.\n*   **Aseguruak**: Etxeko polizak, arrisku anitzekoak, erantzukizun zibila eta alokairua ez ordaintzeagatiko estaldura-aseguruak.\n*   **Konponketak eta Kontserbazioa**: Pintura, instalazioak konpontzea edo hondatutako elementuak ordezkatzea (urteko sarrera osoen mugaraino).\n*   **Hornidurak**: Errentatzaileak zuzenean ordaindutako argia, ura, gasa eta interneta.\n*   **Higiezinaren Amortizazioa (urteko %3)**: Eraikinaren narriaduragatiko kenkaria, **balio handienaren %3koa**, ordaindutako eskuratze-kostuaren (lurzoruaren balioa kenduta) edo eraikuntzaren katastro-balioaren artean.\n\n### Ohiko Etxebizitzaren Errentamenduagatiko Murrizketa:\nHigiezina maizterraren bizileku iraunkorrerako bada, etekin garbi positiboak %50eko murrizketa orokorra du (edo %60-%90erainokoa tentsiopeko merkatu-eremuetan).",
      "action": {
        "text": "Ikusi Simulagailua eta Ereduak",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "paquete-gestoria-zip",
      "title": "Kudeatzailetzarako Pakete Integrala (.ZIP)",
      "category": "fiscal",
      "tags": [
        "Kudeatzailetza",
        "Aholkularitza",
        "ZIP",
        "Esportazioa",
        "Ikuskaritza"
      ],
      "summary": "Konprimitutako fitxategi integrala AEATeko Liburu Ofizialekin, PDF fakturekin, egiaztagiri eskaneatuekin eta laburpen betearazlearekin.",
      "content": "### Zer biltzen du AUTOGESTen Kudeatzailetzarako Paketeak?\nEsportatzaileak klik bakarrarekin karpetaka ordenatutako `.zip` fitxategi zehatza sortzen du, zure aholkulari fiskalak zure zergak likidatu ditzan deirik eta denborarik galdu gabe:\n\n*   **AEATeko Liburu Ofiziala (XLSX)**: HAC/773/2019 Aginduaren hiru orri ofizialak dituen kalkulu-orri normalizatua erroan.\n*   **`/Facturas_e_Ingresos_PDF/` Karpeta**: Jaulkitako fakturen eta hiruhileko/urteko sarreren PDF guztiak, korrelatiboak eta zenbaki ofizialarekin.\n*   **`/Gastos_y_Recibos/` Karpeta**: Erosketa-frogagiri, gastu-txartel, aseguru-poliza, OHZ eta erkidego-ordainagiri guztien irudiak eta PDFak, gastu bakoitzeko **kontabilitate-ikuskaritzako fitxa (.txt)** batekin.\n*   **Likidazioaren Laburpena (.txt)**: Txosten betearazlea, aplikagarri diren autolikidazioen kalkuluekin (303, 130, 111, 115 ereduak edo Errentaren 100 eredua).\n\n### Abantailak:\nAhazteak saihesten ditu, gastu kengarri bat ere zenbatu gabe ez geratzea bermatzen du eta faktura bakoitzaren eta bere agiri-euskarriaren arteko erabateko trazabilitatea eskaintzen du ikuskapen baten aurrean.",
      "action": {
        "text": "Esportatu Kudeatzailetzarako Paketea",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "albaranes-entrega-firma",
      "title": "Entregako Albaranak eta Ukipen Bidezko Sinadura",
      "category": "facturacion",
      "tags": [
        "Albarana",
        "Sinadura",
        "Fakturazioa",
        "Merkataritza",
        "Legala"
      ],
      "summary": "Albaranaren izaera, entrega-froga eta fakturazio bateratua zerga-sortzapen goiztiarrik gabe.",
      "content": "### Zer da Albaran edo Entrega-oharra?\n**Albarana** (edo lan-oharra) merkataritza-agiria da, salgaiak fisikoki entregatu direla edo zerbitzu bat gauzatu dela egiaztatzen duena.\n\n### Fakturarekiko Funtsezko Desberdintasunak:\n*   **Zerga-sortzapenik gabe**: Albaranak **EZ du sortzen ez BEZik ez PFEZ atxikipenik**. Ez da 303 Ereduan aitortzen, ezta BEZeko Erregistro Liburu Ofizialetan idazten ere.\n*   **Sail independentea**: AUTOGESTen `ALB-YYYY-XXX` sail independentea du, faktura arrunten korrelatibitatea ukitu gabe bermatzeko.\n\n### Pantailako Ukipen Bidezko Sinaduraren Balio Juridikoa:\nEztabaida edo ez-ordaintze kasuetan, fakturak bakarrik ez du frogatzen lana behar bezala entregatu zenik. Bezeroak **pantailan digitalki sinatutako** albarana idatzizko hasierako froga-printzipio baliotsua da Prozedura Zibilaren Legearen 812.1.2 artikuluaren arabera zorrak erreklamatzeko edo prozedura monitorioetan lanen benetako harrera frogatzeko, hartzekodunaren posizioa nabarmen indartuz aldebakarreko fakturen aurrean.\n\n### Fakturazio Taldekatua Klik Bakarrean:\nEguneroko edo asteko albaranak egin ditzakezu bezero berari, eta hilabete amaieran Historialetik taldekatu **faktura legal bateratu bakar bat** sortzeko.",
      "action": {
        "text": "Sortu Albaran Berria",
        "view": "albaran"
      }
    },
    {
      "id": "modelo-347",
      "title": "347 Eredua (Hirugarrenekin Eragiketak > 3.005,06 €)",
      "category": "fiscal",
      "tags": [
        "347",
        "AEAT",
        "Urtekoa",
        "Informatiboa",
        "Bezeroak",
        "Hornitzaileak"
      ],
      "summary": "Urtean 3.005,06 € gainditzen duten bezero eta hornitzaileen derrigorrezko urteko aitorpen informatiboa.",
      "content": "### Zer da 347 Eredua?\n**347 Eredua** urteko aitorpen informatiboa da, eta Ogasunari jakinarazten zaizkio bezero edo hornitzaile batekin egindako merkataritza-eragiketa guztiak, baldin eta urte naturalean metatutako zenbatekoa **3.005,06 € (BEZa barne)** baino handiagoa bada.\n\n### Funtsezko Arauak:\n1.  **Datuen Gurutzaketa Masiboa**: Ez du zerga-ordainketarik eskatzen. Bere helburua da AEATi baimena ematea zuk saldutakoa eta zure bezeroak zuri erositakoa gurutzatzeko.\n2.  **Hiruhileko Banakapena Sortzapenaren Arabera**: Informazioa eragiketa sortu zen hiruhilekoaren arabera banakatuta kalkulatu behar da.\n3.  **Epe Ofiziala**: Urtero aurkezten da **otsailean** zehar.\n\n### 347 Eredutik Kanpo Geratzen Diren Eragiketak:\n*   **PFEZ atxikipena** duten fakturak (dagoeneko 111 eta 190 ereduetan aitortuak).\n*   Atxikipenari lotutako errentamenduak (dagoeneko 115 eta 180 ereduetan aitortuak).\n*   349 Ereduan aitortutako erkidego barruko eragiketak edo EBtik kanpoko esportazioak.\n\n### 347 Koadratzea AUTOGESTeko CRMean:\nAUTOGESTek automatikoki kontrolatzen du zure fakturazioa. Hirugarren batekin 3.005,06 € gainditzen badituzu, `Mod. 347` etiketa aktibatzen du bere fitxan eta **hiruhileko banakapena klik bakarrean** eskaintzen dizu zifrak alderatzeko.",
      "action": {
        "text": "Ikusi CRM Direktorioa (Bezeroak eta Hornitzaileak)",
        "view": "crm"
      }
    },
    {
      "id": "facturas-rectificativas",
      "title": "Faktura Zuzentzaileak eta Baliogabetzeak (R Sailak)",
      "category": "facturacion",
      "tags": [
        "Zuzentzailea",
        "Baliogabetzea",
        "Abonua",
        "Sailak",
        "Iruzurraren Aurkako Legea"
      ],
      "summary": "Nola zuzendu edo baliogabetu legez jaulkitako faktura bat Iruzurraren Aurkako Legea urratu gabe.",
      "content": "### Baimenduta al dago Jaulkitako Faktura bat ezabatzea?\n**EZ, INOLA ERE EZ.** Zerga Iruzurra Prebenitzeko 11/2021 Legeak eta 1007/2023 EDk (VeriFactu) espresuki debekatzen dute sortutako fakturak ezabatzea edo aldatzea. Hutsuneak uzteak 50.000 €-rainoko zigorrak ekar ditzake.\n\n### Nola baliogabetzen edo zuzentzen da: Faktura Zuzentzailea:\nZerga-oinarriaren edozein aldaketa, datu-akats edo itzulketagatiko baliogabetze formalki dokumentatu behar da:\n1.  **Sail Espezifiko eta Independentea**: Sail bereizi batean jaulki behar da (AUTOGESTen, `R-YYYY-XXX` saila).\n2.  **Jatorrizko Fakturaren Erreferentzia**: Derrigorrezkoa da zuzendutako jatorrizko agiriaren zenbakia eta data adieraztea.\n3.  **Zuzenketaren Arrazoia**: Arrazoi zehatza xehatu (baliogabetze osoa, zerga-mota zuzentzea, itzulketagatiko abonua edo hartzekodunen konkurtsoa).\n\n### Zuzenketa Modalitateak:\n*   **Diferentziengatik (Abonu Faktura)**: Zerga-oinarria zenbateko diferentzialagatik aldatzen du (zeinu negatiboarekin, gutxitzea edo baliogabetze osoa bada).\n*   **Ordezkapen bidez**: Aurreko fakturaren edukia guztiz ordezkatzen du behin betiko datu zuzenak ezarriz.",
      "action": {
        "text": "Ikusi Fakturen Historiala",
        "view": "historial"
      }
    },
    {
      "id": "cnae-vs-iae",
      "title": "Jarduera Kodea (CNAE) vs JEZ Epigrafea: Funtsezko Desberdintasunak",
      "category": "fiscal",
      "tags": [
        "CNAE",
        "JEZ",
        "Errolda",
        "Kit Digitala",
        "Gizarte Segurantza",
        "Ogasuna"
      ],
      "summary": "Zure zerga-sailkapenaren (JEZ) eta lan/estatistika-sailkapenaren (CNAE) arteko desberdintasuna, Kit Digitalerako ezinbestekoa.",
      "content": "### CNAE eta JEZ arteko Nahasmena\nBi kodeek zure jarduera ekonomikoa sailkatzen dute, baina administrazio desberdinetakoak dira eta legezko ondorio desberdinak dituzte:\n\n### 1. JEZ Epigrafea (Ogasuna · AEAT):\n*   **Erakundea**: Zerga Administrazioko Estatu Agentzia (036 / 037 ereduak).\n*   **Esparrua**: Fiskala eta zergazkoa.\n*   **Ondorioak**: Profesional independentea zaren (enpresei egindako fakturetan PFEZ atxikipenarekin) edo enpresa-jarduera zaren zehazten du, eta hiruhileko 130 Eredua aurkeztera behartuta zauden ala ez.\n\n### 2. CNAE Kodea (Gizarte Segurantza · TGSS eta INE):\n*   **Erakundea**: Gizarte Segurantzaren Diruzaintza Nagusia eta Estatistika Institutu Nazionala.\n*   **Esparrua**: Lanekoa, estatistikoa eta laneko arriskuen prebentziokoa.\n*   **Ondorioak**: Lan-istripuen eta Lanbide Gaixotasunen (AT/EP) kotizazio-tarifa zehazten du.\n\n### Zergatik eskatzen dizute CNAE Kit Digitala bezalako laguntzetan?\nEstatuko eta Europako dirulaguntzen deialdi publikoek (Next Generation EU funtsak, Kit Digitala, ENISA, CDTI) 4 digituko **CNAE-2009** sailkapen ofiziala erabiltzen dute diruz lagundu daitezkeen jarduera-sektoreak mugatzeko.",
      "action": {
        "text": "Ikusi Profila eta Errolda Fitxa",
        "view": "configuracion"
      }
    },
    {
      "id": "bizum-cobro-facturas",
      "title": "Ordainketa Azkarrak Bizum QR bidez Fakturazioan",
      "category": "facturacion",
      "tags": [
        "Bizum",
        "QR",
        "Kobrantzak",
        "Fakturak",
        "Diruzaintza"
      ],
      "summary": "Nola integratu berehalako kobrantzak Bizum bidez zure fakturetan eta horren tributazioa Ogasunaren aurrean.",
      "content": "### Berehalako Kobrantza Fakturetan eta Aurrekontuetan:\nKobratzeko epea laburtzea ezinbestekoa da zure diruzaintzarako. AUTOGESTen zure telefono komertziala lotu dezakezu **Bizum** bidezko ordainketa zuzenak eskaintzeko:\n*   **QR Kode Dinamikoa PDFan**: Agiria jaulkitzean edo aurreikustean, QR bat bistaratzen da telefonoarekin, zenbateko zehatzarekin eta faktura-zenbakiarekin ordainketa-kontzeptu gisa.\n*   **Kopia Azkarreko Botoiak**: Datu egituratuak klik bakarrean kopiatu ditzakezu WhatsAppen edo posta elektronikoan itsasteko.\n\n### Bizum Bidezko Sarreren Zerga-tratamendua:\nUste okerra dago Bizum bidezko berehalako transferentziek zerga-arrastorik uzten ez dutela:\n1.  **Banku-transferentzia baten kontsiderazio bera**: Bizum profesional bidez jasotako edozein kobrantza fakturatu eta hiruhileko etekinetan sartu behar da.\n2.  **Bankuen Jakinarazpen-betebeharra**: Bankuek legezko betebeharra dute jarduera ekonomikoa duten pertsonei lotutako kontuetan aldizkako mugimenduak AEATi jakinarazteko.",
      "action": {
        "text": "Konfiguratu Bizum Ezarpenetan",
        "view": "configuracion"
      }
    },
    {
      "id": "test-deducibilidad-aeat",
      "title": "AEAT Gastuen Kengarritasun Testa (BEZ eta PFEZ Legeak)",
      "category": "gastos",
      "tags": [
        "Kengarritasuna",
        "TEAC",
        "Gastuak",
        "Ikuskapena",
        "PFEZ",
        "BEZ"
      ],
      "summary": "Zerga-auzitegien jurisprudentzia-irizpideak erosketen eta horniduren desgrabazioa babesteko.",
      "content": "### Zergatik baztertzen ditu Ogasunak gastuak egiaztapen batean?\nGastu bat PFEZean edo BEZean kengarritzat har dadin, **PFEZ Legeak (30. art.)**, **BEZ Legeak (95. art.)** eta **TEAC**en doktrina finkatuak araututako iragazkiak gainditu behar ditu.\n\n### AUTOGESTen Kengarritasun Semaforoa:\nGastu bat erregistratzean, *«Gastu honek desgrabatzen al du? (AEAT Testa)»* botoia sakatu dezakezu bere bideragarritasun legala ebaluatzeko:\n\n1.  **Berdea (%100 Kengarria)**: \n    *   Zure izenean faktura osoa duten gastuak, txartelarekin edo transferentziarekin ordainduak eta negozioko jarduerarako zuzenean beharrezkoak direnak (materialak, softwarea, autonomo-kuota, aseguru profesionalak).\n2.  **Anbarea (Legez Mugatutako Kenkari Partziala)**:\n    *   **Turismo-ibilgailuak**: Legezko presuntzioa BEZean %50ekoa eta PFEZean %0koa (garraioko, merkataritzako edo autoeskolako ibilgailuak izan ezik, %100eko atxikipenarekin).\n    *   **Telelaneko hornidurak (ohiko etxebizitza)**: 036 Ereduan aurrez aitortutako m²-en proportzioaren gainean aplikatutako %30a.\n3.  **Gorria (Ikuskapenean Zigor Arrisku Handia)**:\n    *   Gastu pertsonalak, lanbidekoa ez den arropa, asteburuetako bazkariak merkataritza-justifikazio fidagarririk gabe edo IFZrik gabeko txartel sinpleak.",
      "action": {
        "text": "Probatu Testa Gastuen Inprimakian",
        "view": "gastos"
      }
    },
    {
      "id": "modelos-111-115",
      "title": "111 eta 115 Ereduak (Hiruhileko Atxikipenak)",
      "category": "fiscal",
      "tags": [
        "111",
        "115",
        "Atxikipenak",
        "Alokairua",
        "Nominak",
        "AEAT"
      ],
      "summary": "Derrigorrezko hiruhileko ereduak langileak badituzu, profesionalak kontratatzen badituzu edo bulego/lokala alokatzen baduzu.",
      "content": "### Autonomoa Ogasunaren Diru-biltzaile Ordezkari gisa:\nLangileei nominak ordaintzen dizkietenean, profesional independenteak kontratatzean edo zure lanlekuaren alokairua ordaintzean, legeak behartzen zaitu ordainsariaren ehuneko bat atxiki eta Zerga Agentzian sartzera:\n\n### 1. 111 Eredua (Nominak eta Profesionalen Fakturak):\n*   **Nork aurkeztu behar du?**: Langileei nominak ordaintzen dizkien edo PFEZ atxikipena (%15 edo %7) duten profesionalen fakturak jasotzen dituen edozein autonomo edo sozietatek.\n*   **Zer aitortzen da?**: Hiruhilekoan zehar egindako atxikipen guztien batura.\n*   **Urteko Laburpena**: 190 Eredua (urtarrilean aurkezten da).\n\n### 2. 115 Eredua (Hiri Higiezinen Alokairua):\n*   **Nork aurkeztu behar du?**: Bere jarduerarako merkataritza-lokal, bulego edo lantoki bat alokatuta daukatenek.\n*   **Zer aitortzen da?**: Zure errentatzaileari hileroko alokairuaren prezioari kendu behar diozun **%19ko** atxikipena.\n*   **Salbuespenak**: Alokairua urtean 900 € baino handiagoa ez bada edo errentatzaileak JEZaren salbuespen-ziurtagiria aurkezten badu.\n*   **Urteko Laburpena**: 180 Eredua (urtarrilean aurkezten da).\n\n### Aurkezteko Epeak:\nApirileko (Q1), uztaileko (Q2), urriko (Q3) eta urtarrileko (Q4) lehen 20 egun naturalak. *Banku-helbideratzea duten epeak: hilaren 15era arte.*",
      "action": {
        "text": "Ikusi Zerga Zirriborroak",
        "view": "contabilidad"
      }
    },
    {
      "id": "tarifa-hora-minima-viable",
      "title": "Orduko Gutxieneko Tarifa Bideragarriaren Kalkulagailua eta Marjina Babesa",
      "category": "fiscal",
      "tags": [
        "Orduko Tarifa",
        "Prezioak",
        "Gastu Finkoak",
        "RETA",
        "Marjina",
        "Unit Economics"
      ],
      "summary": "Nola kalkulatu benetako orduko gutxieneko prezioa gastu finkoak, PFEZ eta Gizarte Segurantza xurgatuz, eta nola dabil marjina-babesa aurrekontuetan.",
      "content": "### Zergatik egiten dituzte autonomo gehienek galerak dituzten aurrekontuak?\nZerbitzuen prezioa hileko 160 ordurekin banatzeak negozioaren errealitate garrantzitsuak baztertzen ditu:\n1.  **Fakturatu ezin diren orduak (%35-40)**: Astean 22-26 ordu baino ez dira benetan fakturatzen.\n2.  **Benetako lan-asteak (46 aste)**: Urtean 46 aste produktibo baino ez daude oporrak eta jaiegunak kenduta.\n3.  **Gastu finkoak eta zergak**: RETA kuota, kudeaketa eta PFEZ erreserbak ordu fakturagarriek ordaindu behar dituzte.\n\n### Bi Muga Finantzario Nagusiak:\n*   **Biziraupen Tarifa (Break-Even)**: Gastu finkoak estaltzeko behar den gutxienekoa, soldatarik gabe.\n*   **Orduko Gutxieneko Tarifa Bideragarria**: Zure **nahi duzun hileko soldata garbia** eta PFEZ erreserba bermatzen dituena.\n\n### Marjina-Babesa AUTOGESTen:\n*   **[ ⏱️ + Eskulan ] Botoia**: Zure orduko tarifarekin lerroak txertatzen ditu klik bakarrean.\n*   **Zuzeneko Alerta**: Prezioa muga bideragarritik behera jaisten bada, ohartarazpena eta **klik bakarreko zuzenketa** eskaintzen ditu.",
      "action": {
        "text": "Ireki Orduko Tarifaren Kalkulagailua",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "autonomo-vs-sociedad-sl",
      "title": "Autonomoa vs. Erantzukizun Mugatuko Sozietatea (SL / SLP) Diagnostikoa",
      "category": "fiscal",
      "tags": [
        "Autonomoa",
        "SL",
        "Sozietatea",
        "Trantsizioa",
        "Sozietateen Zerga",
        "PFEZ"
      ],
      "summary": "Autonomotik sozietatera igarotzeko irizpide ekonomiko, fiskal eta merkataritzakoak arriskurik gabe.",
      "content": "### Noiz komeni da Autonomotik Sozietate Mugatura (SL) pasatzea?\nMozkin garbiaren, berrinbertsioaren eta erantzukizunaren araberakoa da:\n\n### 1. Mozkin Fiskalaren Muga (40.000 € - 60.000 € Etekin Garbia):\n*   **PFEZ**: %47rainoko zerga-tasa progresiboa goiko mailetan.\n*   **Sozietateen gaineko Zerga (7/2024 Legea)**: 2026an mikroenpresek (<1M €) **%19 / %21**, ETEek **%24**, araubide orokorrak **%25** eta berriek **%15** ordaintzen dute.\n*   **Urrezko Araua**: SL batek zergak aurrezten ditu **etekinak enpresan berrinbertitzen badira**.\n\n### 2. Ondare Erantzukizuna:\nAutonomoak bere ondasun guztiekin erantzuten du; SLan erantzukizuna ekarritako kapitalera mugatzen da.\n\n### AUTOGESTeko Eboluzio Segururako Laguntzailea:\nEzarpenetako botoiak bezeroak eta katalogoa klonatzen ditu aurreko fakturazio historikoa ukitu gabe.",
      "action": {
        "text": "Ikusi Diagnostikoa Simulagailuan",
        "view": "fiscal-planificador"
      }
    },
    {
      "id": "deduccion-maternidad-familias",
      "title": "Amatasun eta Seme-Alabadun Familientzako Kenkaria (PFEZ 81. art.)",
      "category": "fiscal",
      "tags": [
        "Amatasuna",
        "Familia",
        "PFEZ",
        "Kenkaria",
        "RETA",
        "Haurreskola"
      ],
      "summary": "3 urtetik beherako seme-alaba bakoitzeko 1.200 € arteko kenkaria, haurreskola gastuak eta kuota hobariak emakume autonomoentzat.",
      "content": "### Zer da Amatasunagatiko Kenkaria?\n**PFEZ Legearen 81. artikuluak** 3 urtetik beherako seme-alaba bakoitzeko **urtean 1.200 € arteko (100 € hilean)** zerga-onura zuzena ezartzen du.\n\n### Baldintzak eta Aurretiazko Kobrantza:\n*   RETAn alta emandako eta jarduera ekonomikoa duten emakume autonomoentzat.\n*   Hilean 100 €-ko aldez aurreko ordainketa eska daiteke (140 Eredua) edo urteko Errentan kendu (100 Eredua).\n\n### Haurreskola Gastuen Hobaria (1.000 € Gehiago):\nUrtean **1.000 € gehiago** kendu daitezke baimendutako haur-eskoletan egindako ordainketengatik.",
      "action": {
        "text": "Ikusi Familiako Datuak Ezarpenetan",
        "view": "configuracion"
      }
    },
    {
      "id": "minimo-ascendientes-dependientes",
      "title": "Pentsiodun eta Mendeko Igoerakoen Gutxienekoa PFEZean (59. art.)",
      "category": "fiscal",
      "tags": [
        "Igoerakoak",
        "Adinekoak",
        "Mendekotasuna",
        "PFEZ",
        "Familia Gutxienekoa"
      ],
      "summary": "Ogasunaren baldintzak 1.150 €-tik 2.550 €-ra bitarteko kenkariak aplikatzeko 65 urtetik gorako edo desgaitasuna duten gurasoengatik.",
      "content": "### Zer da Igoerakoen Gutxienekoa?\n**PFEZ Legearen 59. artikuluak** zerga-oinarria murrizten du 65 urtetik gorako guraso edo aitona-amonekin bizi diren zergadunentzat:\n\n### Murrizketa Zenbatekoak:\n*   **65 urtetik gora (edo %33ko desgaitasuna)**: **1.150 € urtean**.\n*   **75 urtetik gora**: 1.400 € gehiago, guztira **2.550 € urtean**.\n\n### Baldintzak:\n1.  **Bizikidetza**: Zergadunarekin gutxienez **6 hilabetez** bizi izana urtean zehar.\n2.  **Errenta Muga**: Igoerakoak ezin du urtean **8.000 € baino gehiago** jaso.",
      "action": {
        "text": "Ikusi Profila eta Familia",
        "view": "configuracion"
      }
    },
    {
      "id": "modelo-309",
      "title": "309 Eredua (Aldizkakoa Ez Den BEZa)",
      "category": "fiscal",
      "tags": [
        "BEZ",
        "EB",
        "Salbuetsiak"
      ],
      "summary": "Aldizkakoa ez den BEZ autolikidazioa EBko edo alderantzizko subjektu pasiboko erosketetarako.",
      "content": "### Noiz aurkezten da 309 Eredua?\n**Baliokidetasun-errekarguan**, **REAGPan** edo **BEZetik salbuetsitako** jardueretan zaudenean, EBko zerbitzuak (Google/Meta/SaaS) jasotzean BEZa 309 Ereduaren bidez ordaindu behar duzu.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-200",
      "title": "200 Eredua (Sozietateen gaineko Zerga)",
      "category": "fiscal",
      "tags": [
        "SZ",
        "Sozietateak",
        "7/2024 Legea"
      ],
      "summary": "Sozietateen gaineko Zergaren urteko aitorpena 2026ko eskalarekin.",
      "content": "### Zer da 200 Eredua?\nUrteko Sozietateen Zerga da (uztailaren 1etik 25era).\n\n### 2026ko Tasak (7/2024 Legea):\n*   **Mikroenpresak (<1M €)**: **%19** 50.000 € arte eta **%21** gainerakoa.\n*   **ETEak / ERD**: **%24**.\n*   **Sorrerako berriak**: **%15**; **Orokorra**: **%25**.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-202",
      "title": "202 Eredua (SZ Ordainketa Zatikatuak)",
      "category": "fiscal",
      "tags": [
        "SZ",
        "Sozietateak",
        "202"
      ],
      "summary": "Sozietateen gaineko Zergaren konturako ordainketak apirilean, urrian eta abenduan.",
      "content": "### 202 Ereduaren Modalitateak\n**Apirilak 1–20, Urriak 1–20 eta Abenduak 1–20**: **Art. 40.2 (azken 200 Ereduko [599] laukitxoaren %18)** edo **Art. 40.3 (urteko oinarri erreala)**.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-123-193",
      "title": "123 eta 193 Ereduak (Kapital Higigarria %19)",
      "category": "fiscal",
      "tags": [
        "123",
        "193",
        "Dibidenduak"
      ],
      "summary": "Dibidendu eta bazkide-sozietate interesen gaineko %19ko atxikipenak.",
      "content": "### Eremua\nSL batek **dibidenduak** edo **bazkide-maileguen interesak** ordaintzean: **%19ko atxikipena 123 Ereduan** eta urteko laburpena **193 Ereduan**.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-131",
      "title": "131 Eredua (PFEZ Moduluak)",
      "category": "fiscal",
      "tags": [
        "PFEZ",
        "Moduluak",
        "131"
      ],
      "summary": "Moduluen araberako hiruhileko ordainketa zatikatua.",
      "content": "### Kalkulua\nModuluen urteko etekinaren gaineko **%2** (soldatapekorik gabe), **%3** (1) edo **%4** (2+), eta **%2** nekazaritza/arrantza diru-sarreretan.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-369",
      "title": "369 Eredua (EBko Leihatila Bakarra OSS)",
      "category": "fiscal",
      "tags": [
        "BEZ",
        "OSS",
        "369"
      ],
      "summary": "EBko partikularrei egindako salmenten BEZaren likidazioa.",
      "content": "### OSS Funtzionamendua\nEBko B2C salmentek **10.000 €/urte** gainditzean, helmugako herrialdeko BEZa aplikatu eta **369 Ereduan** ordaintzen da (303 Ereduko `[123]` laukian informatuz).",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-184",
      "title": "184 Eredua (Ondasun Erkidegoak / SC)",
      "category": "fiscal",
      "tags": [
        "OE",
        "184"
      ],
      "summary": "Bazkide bakoitzari etekin garbia eta atxikipenak esleitzeko urteko aitorpena.",
      "content": "### Tributazioa\nErkidegoak BEZa (303) ordaintzen du eta urtarrilean **184 Ereduaren** bidez esleitzen dizkie etekinak bazkideei portzentajearen arabera.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-reagp",
      "title": "REAGP (Nekazaritza, Abeltzaintza eta Arrantza)",
      "category": "fiscal",
      "tags": [
        "REAGP",
        "Nekazaritza"
      ],
      "summary": "303 Eredutik salbuetsia +%12 edo +%10,5eko konpentsazioarekin.",
      "content": "### Arau nagusiak\nEz duzu 303 aurkezten; +%12 (nekazaritza) edo +%10,5 (abeltzaintza/arrantza) jasotzen duzu. EBko erosketetarako 309 Eredua.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "colectivo-artistas",
      "title": "Artisten Kolektibo Berezia (1/2023 EDL eta 7/2024 Legea)",
      "category": "fiscal",
      "tags": [
        "Artistak",
        "PFEZ"
      ],
      "summary": "130 Ereduaren salbuespena, %2ko atxikipena eta %30eko murrizketa.",
      "content": "### Abantaila Fiskalak\n130etik salbuetsia aurreko urteko diru-sarreren >%70 atxikipenarekin bazen; %2ko atxikipena <1 urteko kontratuetan eta %30eko murrizketa azken 3 urteen batez bestekoaren %130eko gehiegikeriaren gainean (muga 150.000 €).",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-marinos-mineria",
      "title": "Itsasgizonak (ISM / RETM) eta Meatzaritza",
      "category": "fiscal",
      "tags": [
        "RETM",
        "Meatzaritza",
        "GS"
      ],
      "summary": "ISM taldeen kotizazio-murrizketak (%31,5 2026an) eta erretiro-koefizienteak.",
      "content": "### Arau Bereziak\n*   **RETM / ISM**: Taldearen araberako murrizketak (1: %0; 2A: 1/3; 2B: %50; 3: 2/3) 2026ko **%31,5eko** tasarekin.\n*   **Meatzaritza**: Erretiro-adina aurreratzeko koefiziente murriztaileak.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "cripto-fiscalidad-fifo",
      "title": "Kriptodibisak PFEZean (FIFO, Trukeak eta Airdrop-ak)",
      "category": "fiscal",
      "tags": [
        "Kripto",
        "FIFO",
        "Airdrop"
      ],
      "summary": "FIFO metodoa, zergapeko trukeak, 2 hilabeteko araua eta airdrop-ak.",
      "content": "### Oinarrizko Arauak\n**FIFO metodoa** derrigorrezkoa; **kripto-kripto trukeak** Aurrezki Oinarrian (%19–**%30**); 2 hilabeteko galeren blokeoa; **airdrop-ak** Oinarri Orokorrean.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "juego-poker-irpf",
      "title": "Online Jokoa eta Pokerra PFEZean",
      "category": "fiscal",
      "tags": [
        "Poker",
        "Jokoa",
        "PFEZ"
      ],
      "summary": "Urteko saldo garbi positiboa Oinarri Orokorrean (33.5.d art.).",
      "content": "### Tributazioa\nUrteko etekin garbi positiboa **Oinarri Orokorrean** aitortzen da; urtea galerekin itxiz gero **0 €** eta ezin da konpentsatu.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelos-721-720",
      "title": "721 eta 720 Ereduak (Atzerriko Ondasunak eta Kriptoak)",
      "category": "fiscal",
      "tags": [
        "721",
        "720",
        "Atzerria"
      ],
      "summary": "Atzerrian >50.000 € duten kripto, kontu, balore eta higiezinen urteko aitorpena.",
      "content": "### Mugak (urtarrilak 1 – martxoak 31)\n*   **721 Eredua**: Atzerriko kriptoak >**50.000 € abenduaren 31n**.\n*   **720 Eredua**: Banku-kontuak (31/12 edo Q4 batez bestekoa), baloreak eta higiezinak >**50.000 €** bloke bakoitzean.",
      "action": {
        "text": "Ireki AEAT Ereduak",
        "view": "contabilidad"
      }
    },
    {
      "id": "guia-editor-documentos",
      "title": "Urratsez Urrats Gida: Aurrekontuak eta Fakturak Sortzea (Partidak eta Laburpena)",
      "category": "guia",
      "tags": ["Gida", "Editorea", "Aurrekontuak", "Fakturak", "Partidak", "Batuketa"],
      "summary": "Ikasi 4 fitxako editorea erabiltzen: gehitu partidak, BEZ desberdineko azpi-partidak, eskulana eta egiaztatu batuketa zuzenean.",
      "content": "### Dokumentuak urratsez urrats sortzea\n1. **Aukeratu mota Datuak fitxan**: Hautatu **Aurrekontua**, **Emate-agiria** edo **Faktura** eta hautatu bezeroa CRMtik.\n2. **Gehitu lerroak Partidak fitxan**: Sakatu **Hurrengoa: Partidak eta Prezioak**, gehitu eskulana (**⏱️ + Eskulana**) edo katalogoko produktuak.\n3. **Banatu azpi-partidekin**: Sortu BEZ tasa desberdinetako osagaiak lerro berean eta berrordenatu **≡** ikonoarekin.\n4. **Jarraitu batuketa zuzenean**: Beheko **Zuzeneko batuketa** kutxan ikusiko duzu Oinarria, BEZa, PFEZ eta Guztira (**📌 Mugikorra** edo **📄 Oinean**).\n5. **Konfiguratu Ordainketa eta gorde Laburpenean**: Ezarri aurrerakina, IBANa eta gorde PDFa.\n\n> 💡 Aholkua: Faktura gordetzean SHA-256 aztarna kriptografikoarekin zigilatzen da VeriFactu araudiaren arabera.",
      "action": { "text": "Ireki Dokumentu Editorea", "view": "editor" }
    },
    {
      "id": "guia-ciclo-presupuesto-anticipo-factura",
      "title": "Urratsez Urrats Gida: Aurrekontutik Fakturara Aurrerakinekin eta Konturako Ordainketekin",
      "category": "guia",
      "tags": ["Gida", "Aurrekontua", "Aurrerakina", "Fakturazioa"],
      "summary": "Ikasi lana hasi aurretik aurrerakinak kobratzen eta azken fakturan ordaindutakoa automatikoki kentzen.",
      "content": "### Aurrekontutik fakturara akatsik gabe\n1. **Jarri aurrekontua Onartua egoeran**: Joan **Salmentak → Historikoa** atalera eta hautatu **Onartua**.\n2. **Aukeratu aurrerakin mota**:\n* **Igorri Aurrerakin Faktura ofiziala**: Dagokion hiruhilekoan BEZa eta PFEZ aitortzeko (LIVA 75.Bi art.).\n* **Diruzaintzako oharra**: Kutxa-kontrolerako bakarrik.\n3. **Sortu Azken Faktura**: Sakatu **Fakturara Bihurtu** eta sistemak automatikoki kenduko ditu aurrerakinak.\n\n> ⚠️ Garrantzitsua: Aurrerakina beste hiruhileko batean kobratuz gero, Aurrerakin Faktura ofiziala igortzea derrigorrezkoa da.",
      "action": { "text": "Joan Historikora", "view": "historial" }
    },
    {
      "id": "guia-albaranes-firma-agrupacion",
      "title": "Urratsez Urrats Gida: Sinadura Ukigarriko Emate-agiriak eta Hileko Fakturazio Bateratua",
      "category": "guia",
      "tags": ["Gida", "Emate-agiria", "Sinadura", "Bateratzea"],
      "summary": "Jaso bezeroaren sinadura pantailan entregatzean eta elkartu hainbat emate-agiri hileko faktura bakar batean.",
      "content": "### Entregatik hileko faktura bateratura\n1. **Sortu Emate-agiria**: Sakatu **+ Emate-agiria** eta gehitu bezeroa eta produktuak.\n2. **Jaso pantailako sinadura**: **Laburpena** fitxan, bezeroak hatzarekin sina dezake bere izena eta NANa adierazita.\n3. **Hautatu hainbat emate-agiri**: **Historikoa** atalean iragazi emate-agiriak eta markatu bezero beraren laukitxoak.\n4. **Bateratu faktura bakarrean**: Sakatu **Fakturatu Hautatutako Emate-agiriak**.\n\n> 💡 Aholkua: Bezero beraren emate-agiriak bakarrik bateratu faktura berean.",
      "action": { "text": "Sortu Emate-agiria", "view": "albaran" }
    },
    {
      "id": "guia-anular-corregir-factura-sif",
      "title": "Urratsez Urrats Gida: Igorritako Faktura Baliogabetu edo Zuzentzea (R- Seriea eta VeriFactu)",
      "category": "guia",
      "tags": ["Gida", "Zuzentzailea", "Baliogabetu", "R Seriea", "SIF", "VeriFactu"],
      "summary": "Zergatik ezin diren faktura zigilatuak ezabatu eta nola baliogabetu edo zuzendu klik bakarrean R- Seriearekin.",
      "content": "### Legezkotasuna eta trazabilitatea\n1. **Zergatik ez dago Ezabatu botoirik**: RD 1007/2023 araudiak **SHA-256** kate aldaezina eskatzen du faktura guztietan.\n2. **Ireki aukerak Historikoan**: Sakatu **⋮** fakturan eta hautatu **Baliogabetu / Zuzendu (R)**.\n3. **Aukeratu Baliogabetze Osoa edo Zuzenketa**: Klik bakarreko baliogabetzeak saldo garbia **0,00 €** uzten du **R- Serie** negatiboarekin.\n\n> 💡 Aholkua: Zuzendu ondoren, ohiko faktura berri bat igor dezakezu uneko zenbakiarekin.",
      "action": { "text": "Joan Fakturen Historikora", "view": "historial" }
    },
    {
      "id": "guia-recuperar-iva-impagados",
      "title": "Urratsez Urrats Gida: Ordaindu Gabeko Fakturen BEZa Berreskuratzea (LIVA 80.Lau Art.)",
      "category": "guia",
      "tags": ["Gida", "Ordaindu gabeak", "BEZa berreskuratu", "80 Art."],
      "summary": "Erabili laguntzaile automatikoa 6 hilabete baino gehiago ordaindu gabe daramaten fakturen BEZa 303 Ereduan berreskuratzeko.",
      "content": "### Ez galdu aurreratutako BEZa\n1. **Itxaron legezko 6 hilabete**: ETE eta autonomoek 6 hilabete igarotzean eska dezakete.\n2. **Detekzio automatikoa**: 180 egun baino gehiagoko fakturek **Berreskuratu BEZa (80 Art.)** botoi berdea erakusten dute.\n3. **Igorri kreditu kobraezineko zuzentzailea**: Hurrengo **303 Ereduan** BEZa deskontatuko da.\n4. **Erreklamatu eta jakinarazi Ogasunari**: Bidali burofaxa eta komunikatu epearen barruan.\n\n> ⚠️ Oharra: BEZa bakarrik berreskuratzen da; bezeroak oinarria zor izaten jarraitzen du.",
      "action": { "text": "Ikusi Ordaintzeke Fakturak", "view": "historial" }
    },
    {
      "id": "guia-gastos-deducibles-mixtos",
      "title": "Urratsez Urrats Gida: Etxeko (%30), Ibilgailuko (%50), Dieten eta Amortizazioen Gastuak",
      "category": "guia",
      "tags": ["Gida", "Gastuak", "Etxebizitza %30", "Ibilgailua %50", "Amortizazioa"],
      "summary": "Konfiguratu aktiboak Ezarpenetan aplikazioak automatikoki aplika ditzan Ogasunaren kenkari-mugak.",
      "content": "### Kenkari zuzenak ikuskapen-arriskurik gabe\n1. **Erregistratu Etxea edo Ibilgailua Ezarpenetan**: Adierazi lanerako m²-ak edo ibilgailua (%50 edo %100).\n2. **Gehitu gastuak**: Hornidura edo erregaia aukeratzean, sistemak %30/%50 arauak automatikoki aplikatzen ditu.\n3. **Inbertsio-ondasunak (>300 €)**: Aktibatu **Amortizagarria** aukera taula ofizialen arabera banatzeko.\n\n> 💡 Aholkua: Eskatu beti zure IFZ duen faktura osoa BEZa kendu ahal izateko.",
      "action": { "text": "Joan Gastuen Kudeaketara", "view": "gastos" }
    },
    {
      "id": "guia-facturar-extranjero-sin-iva",
      "title": "Urratsez Urrats Gida: Atzerrira BEZik Gabe Fakturatzea (EB VIES, Esportazioak, Kanariak eta OSS)",
      "category": "guia",
      "tags": ["Gida", "BEZ %0", "VIES", "Esportazioa", "Kanariak", "OSS"],
      "summary": "Igorri nazioarteko fakturak %0ko BEZarekin legezko klausularekin edo aplikatu helmugako BEZa Leihatila Bakarrarekin (369).",
      "content": "### Nazioarteko fakturazio garbia\n1. **Begiratu bezeroaren kokapena**:\n* **EBko enpresa (B2B VIES)**: Jarri **%0 BEZa** eta aplikatu **LIVA 25. Art.** (349 Eredua).\n* **EBko partikularra (OSS 369)**: Aukeratu herrialdea **Ezarpen Gehigarrietan**.\n* **EBz kanpokoak edo Kanariak/Ceuta/Melilla**: Erabili **%0 BEZa** eta aukeratu salbuespen-klausula egokia.\n2. **PDFak legezko klausula txertatzen du**: RD 1619/2012 araudia betez.\n\n> 💡 Aholkua: Google/Meta motako hornitzaileen %0 fakturak ISP gisa erregistratu.",
      "action": { "text": "Ireki Editorea eta Salbuespenak", "view": "editor" }
    },
    {
      "id": "guia-configurar-ia-escaner-tickets",
      "title": "Urratsez Urrats Gida: Aktibatu Doan AA Kopilotua eta Tiketen Eskanerra Minutu 1ean",
      "category": "guia",
      "tags": ["Gida", "AA", "Gemini", "BYOK", "Eskanerra OCR", "Tiketak"],
      "summary": "Konektatu doako Google Gemini gakoa (txartelik gabe) edo lineaz kanpoko Ollama lokala argazkiekin tiketak digitalizatzeko.",
      "content": "### AA pribatua zerbitzari-kosturik gabe\n1. **Lortu zure doako API gakoa**: Joan **Ezarpenak → AA Kopilotua (BYOK)** eta ireki Google AI Studio.\n2. **Itsatsi eta probatu klik batean**: Sakatu **📋 Itsatsi gakoa eta Probatu** konexioa egiaztatzeko.\n3. **Eskaneatu tiketak argazkiz**: Erabili **💸 + Gastua** edo **✨ AA Kopilotua**. Datu pribatuak (IFZ, IBAN, izenak) lokalki ezkutatzen dira.\n\n> 🔒 Pribatutasun osoa: Gakoa **AES-GCM 256** bidez zifratuta gordetzen da eta **Ollama lokala** onartzen du.",
      "action": { "text": "Konfiguratu AA Kopilotua", "view": "configuracion" }
    },
    {
      "id": "guia-sincronizacion-pc-movil-backups",
      "title": "Urratsez Urrats Gida: AUTOGEST PCn eta Mugikorrean Bateratzea (Google Drive eta Fusioa)",
      "category": "guia",
      "tags": ["Gida", "Sinkronizazioa", "Google Drive", "Backups", "Bateratzea"],
      "summary": "Sinkronizatu zifratuta gailuen artean zure Google Drive pribatuan eta elkartu datuak gatazkarik gabe.",
      "content": "### Gailu anitzeko sinkronizazio zifratua\n1. **Ezarri Segurtasun PIN bat**: Aktibatu PINa **AES-GCM 256** zifraketa erabiltzeko hodeira igo aurretik.\n2. **Konektatu Google Drive edo WebDAV**: Datuak `appDataFolder` karpeta ezkutuan gordetzen dira.\n3. **Erabili Bateratze Adimentsua**: Bi gailutan batera lan egitean gatazka agertzen bada, sakatu **Datuak Bateratu (Gomendatua)**.\n\n> ⚠️ SIF Aholkua: Sinkronizatu bigarren gailuan faktura zigilatu bat igorri aurretik.",
      "action": { "text": "Joan Sinkronizazio Ezarpenetara", "view": "configuracion" }
    },
    {
      "id": "guia-cierre-trimestral-aeat-gestoria",
      "title": "Urratsez Urrats Gida: Hiruhileko Itxiera 3 Minututan (AEAT Gidak eta Gestoria ZIPa)",
      "category": "guia",
      "tags": ["Gida", "Itxiera", "303 Eredua", "130 Eredua", "Gestoria", "ZIP"],
      "summary": "Kontsultatu AEAT Laukitxo Gidak zeure kabuz aurkezteko edo bidali ZIP pakete interaktiboa zure aholkulariari.",
      "content": "### Zerga-aurkezpen erraza eta antolatua\n1. **Aukeratu hiruhilekoa Zerga Gunean**: Joan **Zergak → Ereduak** atalera eta egiaztatu poltsiko fiskala.\n2. **Zuk aurkezten baduzu**: Erabili **📘 AEAT Laukitxo Gida** zifra bakoitza AEATen kopiatzeko.\n3. **Aholkulariarentzat**: Sakatu **📦 Gestoria Paketea (.ZIP)** PDFak, Excelak eta `visor.html` ikusgailua biltzeko.\n\n> ⏰ Helbideratze-epea: Hilaren **15a** baino lehen aurkeztu apirila, uztaila eta urrian (edo **urtarrilak 25** 4Tan).",
      "action": { "text": "Ireki Zerga Gunea", "view": "contabilidad" }
    }
  ],
  "gl": [
    {
      "id": "modelo-303",
      "title": "Modelo 303 (IVE Trimestral)",
      "category": "fiscal",
      "tags": [
        "IVE",
        "AEAT",
        "Trimestral"
      ],
      "summary": "Autoliquidación trimestral do IVE devindicado fronte ao deducible.",
      "content": "### Que é o Modelo 303?\nO **Modelo 303** é a declaración trimestral obrigatoria do Imposto sobre o Valor Engadido (IVE) que deben presentar a maioría dos autónomos e pemes en España. O obxectivo é calcular a diferenza entre o IVE que cobraches e o que pagaches.\n\n### Conceptos Clave:\n*   **IVE Devindicado (Cobrado)**: É o IVE que engadiches nas facturas emitidas aos teus clientes polos teus servizos ou vendas.\n*   **IVE Deducible (Pagado)**: É o IVE que pagaches aos teus provedores nas compras relacionadas directamente coa túa actividade económica.\n\n### Resultado da Liquidación:\nAo restar o IVE Deducible do IVE Devindicado, obtemos o resultado:\n*   **Positivo (A ingresar)**: Cobraches máis IVE do que pagaches. Debes ingresar esa diferenza en Facenda.\n*   **Negativo (A compensar/devolver)**: Pagaches máis IVE do que cobraches. Podes usar este saldo para restar de futuros trimestres (compensar) ou solicitar a devolución no último trimestre do ano (Q4).\n\n### Prazos de Presentación:\n*   **Q1**: 1 ao 20 de abril.\n*   **Q2**: 1 ao 20 de xullo.\n*   **Q3**: 1 ao 20 de outubro.\n*   **Q4**: 1 ao 30 de xaneiro do ano seguinte.\n\n### ⏰ A Regra da Domiciliación Bancaria:\nAínda que o prazo voluntario finaliza o día 20 (ou o 30 de xaneiro para o Q4), se desexas que a Axencia Tributaria che **cargue o importe automaticamente na túa conta bancaria**, a autoliquidación debe presentarse como máximo **5 días naturais antes**:\n*   **Q1, Q2 e Q3**: Ata o **15 de abril, 15 de xullo e 15 de outubro**.\n*   **Q4**: Ata o **25 de xaneiro**.\n*   *Pasado ese día, Facenda inhabilita a domiciliación e deberás solicitar obrigatoriamente un código NRC (Número de Referencia Completo) ao teu banco antes de enviar o modelo.*",
      "action": {
        "text": "Ver Borrador do Modelo 303",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-130",
      "title": "Modelo 130 (IRPF Autónomos)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Estimación Directa",
        "Trimestral"
      ],
      "summary": "Pago fraccionado por conta da Renda (20% do beneficio acumulado).",
      "content": "### Que é o Modelo 130?\nO **Modelo 130** é o pago fraccionado por conta do IRPF (Imposto sobre a Renda das Persoas Físicas) para autónomos en réxime de Estimación Directa.\n\nÉ como unha \"hucha\" trimestral onde vas adiantando diñeiro a Facenda para a túa declaración da Renda anual.\n\n### Como se Calcula?\nPágase o **20% do rendemento neto** (beneficio: ingresos menos gastos deducibles) acumulado desde o 1 de xaneiro ata o final do trimestre correspondente.\n*   Si o resultado acumulado dá beneficios, pagas o 20%. Desta cantidade réstanse os pagos xa feitos en trimestres anteriores dese ano e as retencións soportadas.\n*   Si dá perdas, a declaración preséntase con resultado cero e non se realiza ningún pago.\n\n### Prazos de Presentación:\nAo igual que o IVE, preséntase trimestralmente nos primeiros 20 días de abril, xullo e outubro, e ata o 30 de xaneiro para o cuarto trimestre.\n\n### ⏰ A Regra da Domiciliación Bancaria:\nAínda que o prazo voluntario finaliza o día 20 (ou o 30 de xaneiro para o Q4), se desexas que a Axencia Tributaria che **cargue o importe automaticamente na túa conta bancaria**, a autoliquidación debe presentarse como máximo **5 días naturais antes**:\n*   **Q1, Q2 e Q3**: Ata o **15 de abril, 15 de xullo e 15 de outubro**.\n*   **Q4**: Ata o **25 de xaneiro**.\n*   *Pasado ese día, Facenda inhabilita a domiciliación e deberás solicitar obrigatoriamente un código NRC (Número de Referencia Completo) ao teu banco antes de enviar o modelo.*",
      "action": {
        "text": "Ver Borrador do Modelo 130",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-390",
      "title": "Modelo 390 (Resumo Anual IVE)",
      "category": "fiscal",
      "tags": [
        "IVE",
        "Anual",
        "Informativo"
      ],
      "summary": "Declaración informativa anual que resume todos os Modelos 303 do ano.",
      "content": "### Que é o Modelo 390?\nO **Modelo 390** é unha declaración tributaria de carácter informativo que resume todas as operacións realizadas ao longo do ano natural relacionadas co IVE.\n\n### Características Importantes:\n*   **É Informativo**: Non require realizar ningún pago nin implica devolución de diñeiro. Só recompila e cadra a información xa declarada nos catro Modelos 303 do ano.\n*   **Prazo**: Preséntase obrigatoriamente entre o 1 e o 30 de xaneiro do ano seguinte.",
      "action": {
        "text": "Ver Borrador do Modelo 390",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-190",
      "title": "Modelo 190 (Resumo Anual de Retencións IRPF)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Retencións",
        "M111",
        "Anual",
        "Informativo"
      ],
      "summary": "Declaración informativa anual que resume todas as retencións do Modelo 111 practicadas a empregados e profesionais.",
      "content": "### Que é o Modelo 190?\nO **Modelo 190** é a declaración informativa anual que resume todas as retencións do IRPF practicadas e ingresadas ao longo do ano a través do **Modelo 111** trimestral.\n\n### Obrigados a Presentalo:\nCalquera autónomo ou sociedade que contratase traballadores en nómina ou recibise facturas de profesionais independentes con retención de IRPF (15% ou 7%) durante o exercicio.\n\n### Principais Claves de Percepción:\n*   **Clave A**: Rendeiros do traballo. Empregados e traballadores por conta allea contratados en nómina.\n*   **Clave G (Subclave 01)**: Rendeiros de actividades económicas. Facturas de profesionais independentes (avogados, arquitectos, asesores, desenvolvedores freelance) con retención legal en factura.\n\n### Regra de Ouro: Cadro Exacto cos 4 Modelos 111:\nA suma das retencións declaradas perceptor por perceptor no Modelo 190 **debe coincidir ao céntimo** co total das casas [30] dos Modelos 111 dos catro trimestres (1T + 2T + 3T + 4T). Calquera discrepancia xerará un requirimento automático da AEAT.\n\n### Identificación Fiscal Obrigatoria:\nÉ estritamente obrigatorio que cada perceptor conte co seu **NIF/CIF válido**. A AEAT rexeita o envío telemático se existe algún perceptor sen NIF ou con formato erróneo.\n\n### Prazo de Presentación:\nPreséntase telematicamente na Sede Electrónica da AEAT entre o **1 e o 31 de xaneiro** do ano seguinte ao exercicio liquidado.",
      "action": {
        "text": "Ver Borrador do Modelo 190",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-349",
      "title": "Modelo 349 (Op. Intracomunitarias)",
      "category": "fiscal",
      "tags": [
        "UE",
        "Intracomunitario",
        "Informativo"
      ],
      "summary": "Declaración de transaccións comerciais con clientes ou provedores da UE.",
      "content": "### Que é o Modelo 349?\nO **Modelo 349** é unha declaración informativa periódica na que se detallan as operacións de compra e venda de bens ou servizos realizadas con empresas ou profesionais ubicados noutros países da Unión Europea.\n\n### Requisitos Esenciais:\n1.  Ambos operadores deben estar inscritos no **ROI** e ter un **NIF-IVA** válido.\n2.  Podes comprobar a validez de calquera NIF-IVA a través da base de datos europea **VIES**.\n3.  Se a operación cumpre os requisitos, a factura emítese **sen IVE**.",
      "action": {
        "text": "Ver Borrador do Modelo 349",
        "view": "contabilidad"
      }
    },
    {
      "id": "ficha-censal",
      "title": "Ficha Censal (Modelo 036 / 037)",
      "category": "fiscal",
      "tags": [
        "Alta",
        "Baixa",
        "AEAT",
        "Censo"
      ],
      "summary": "Os teus datos oficiais de alta de actividade na Axencia Tributaria.",
      "content": "### Que é la Ficha Censal?\nA **Ficha Censal** é o resumo dos teus datos de alta de actividade fronte á Axencia Tributaria. Estes datos comunícanse oficialmente ao iniciar a actividade a través dos Modelos **036** ou **037**.\n\n### Cando se Utiliza:\n*   Para darte de alta ou baixa como autónomo.\n*   Para comunicar variacións: cambio de domicilio fiscal, cambio de réxime tributario ou dar de alta un local comercial.\n*   Para consultar os teus epígrafes do **IAE** (Imposto de Actividades Económicas).",
      "action": {
        "text": "Ver A Miña Ficha Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "factura-presupuesto",
      "title": "Diferenza: Factura vs Orzamento",
      "category": "facturacion",
      "tags": [
        "Conceptos",
        "Legal",
        "Documentos"
      ],
      "summary": "Diferenza de validez legal e contable entre ambos documentos.",
      "content": "### Orzamento\n*   **Definición**: É unha oferta comercial non vinculante que entregas a un cliente detallando os prezos e condicións dun futuro traballo.\n*   **Validez Fiscal**: Ningunha. No xera obrigacións de pago nin de impostos ata que sexa aceptado polo cliente.\n\n### Factura\n*   **Definición**: É o documento legal definitivo que xustifica a venda dun ben ou servizo e acredita a operación.\n*   **Validez Fiscal**: Total. Obriga a declarar o IVE e o IRPF correspondentes no trimestre da súa data de emisión, cobrada ou non.\n*   **Numeración**: Obrigatoria e secuencial cronolóxica sen saltos.",
      "action": {
        "text": "Crear Nova Factura ou Orzamento",
        "view": "editor"
      }
    },
    {
      "id": "numeracion-series",
      "title": "Series de Facturación e Correlatividade",
      "category": "facturacion",
      "tags": [
        "Facturación",
        "Normativa",
        "Seguridade"
      ],
      "summary": "Obrigación de seguir unha numeración correlativa e uso de series.",
      "content": "### Correlatividade Obrigatoria\nPor lei, as facturas emitidas deben estar numeradas de forma **correlativa**:\n*   Se emites a factura `F-2026-001` con data 1 de marzo, a factura `F-2026-002` non pode ter unha data anterior.\n*   Non pode haber saltos na numeración.\n\n### Cando Usar Series Especiais?\nPodes crear series distintas (por exemplo, con prefixos como `R-` ou `EXP-`):\n1.  **Facturas Rectificativas**: Obrigatorias para corrixir erros de facturas previas.\n2.  **Operacións específicas**: Exportacións, vendas intracomunitarias ou diferentes liñas de negocio.\n3.  **Establecementos distintos**: Se tes máis dun local.",
      "action": {
        "text": "Ir ao Historial de Facturas",
        "view": "historial"
      }
    },
    {
      "id": "retencion-irpf",
      "title": "Retención de IRPF nas Facturas",
      "category": "facturacion",
      "tags": [
        "IRPF",
        "Facturas",
        "Impostos"
      ],
      "summary": "Cando e que porcentaxe aplicar ao facturar como profesional autónomo.",
      "content": "### Que é a Retención de IRPF?\nÉ unha porcentaxe que restas do total da túa factura e que o teu cliente ingresa en Facenda no teu nome como un adianto do teu imposto sobre a renda.\n\n### Cando é Obrigatorio Aplicar para?\n*   **A quen facturas**: Só debes aplicar retención cando factures a **outras empresas ou autónomos** en España.\n*   **Se facturas a particulares**: Nunca apliques retencións a clientes particulares nin estranxeiros.\n\n### Tipos de Retención Comúns:\n*   **Xeral (15%)**: É a porcentaxe estándar para a maioría de profesionais.\n*   **Reducido (7%)**: Aplicable opcionalmente por **novos autónomos** durante o ano do alta e os dous seguintes para dispoñer de máis liquidez.",
      "action": {
        "text": "Ver Axustes de Facturación",
        "view": "configuracion"
      }
    },
    {
      "id": "tipos-iva",
      "title": "Tipos de IVE en España",
      "category": "fiscal",
      "tags": [
        "IVE",
        "Impostos",
        "Tipos"
      ],
      "summary": "Clasificación dos tipos impositivos de IVE aplicables.",
      "content": "### Tipos de IVE Vixentes en España\nO Imposto sobre o Valor Engadido (IVE) grava o consumo e as operacións comerciais:\n\n1.  **Tipo Xeral (21%)**: Aplicable por defecto á gran maioría de bens e servizos profesionais, consultoría, tecnoloxía e subministracións.\n2.  **Tipo Reducido (10%)**: Hostalaría, restauración, transporte de pasaxeiros, auga e vivendas de obra nova.\n3.  **Tipo Superreducido (4%)**: Bens de primeira necesidade (pan, leite, ovos, libros, xornais e medicamentos esenciais).\n\n### ⚠️ Importante: Que é unha Actividade Exenta de IVE?\nA miúdo confúndese o \"tipo 0%\" cunha **Exención Tributaria (Art. 20 Lei 37/1992)**:\n*   **Operacións Exentas**: Sanidade regulada (médicos, psicólogos clínicos, odontólogos), educación oficial regulada, mediación financeira e seguros.\n*   Nestas facturas **NON se cobra IVE**, debendo incluír a mención obrigatoria: *«Operación exenta en virtude do Artigo 20.Un da Lei 37/1992 do IVE»*.\n*   **Impacto contable**: Quen realiza actividades exentas non presenta o Modelo 303, pero **non pode deducir o IVE soportado** das súas compras (o IVE pagado pasa a ser maior gasto deducible en IRPF).",
      "action": {
        "text": "Configurar Taxas por Defecto",
        "view": "configuracion"
      }
    },
    {
      "id": "gastos-deducibles",
      "title": "Requisitos dun Gasto Deducible",
      "category": "gastos",
      "tags": [
        "Gastos",
        "Deducción",
        "Aforro"
      ],
      "summary": "As condicións que esixe Facenda para restar un gasto dos teus impostos.",
      "content": "### Os 3 Pilares do Gasto Deducible\nPara deducir o custo dun gasto nos teus impostos (IVE e IRPF) débense cumprir tres condicións:\n\n1.  **Afecto á Actividade**: O gasto debe ser estritamente necesario para o desenvolvemento do teu traballo.\n2.  **Xustificación Documental**: Debes posuír unha **factura completa** ao teu nome. Un ticket simplificado non adoita servir para deducir o IVE.\n3.  **Rexistro Contable**: O gasto debe quedar anotado nos teus libros de rexistro.",
      "action": {
        "text": "Rexistrar un Novo Gasto",
        "view": "gastos"
      }
    },
    {
      "id": "bienes-inversion",
      "title": "Bens de Investimento e Amortización",
      "category": "gastos",
      "tags": [
        "Amortización",
        "Activos",
        "Patrimonio"
      ],
      "summary": "Como deducir de forma progresiva as compras duradeiras superiores a 300€.",
      "content": "### Que é un Ben de Investimento?\nÉ calquera ben duradeiro e cuxo custo de adquisición (sen IVE) sexa **superior a 300€**, como ordenadores, maquinaria ou mobiliario de oficina.\n\n### Como Funciona a Amortización?\nOs bens de investimento dedúcense de forma **prorrateada** ao longo dos anos da súa vida útil.\n*   **Coeficiente de Amortización**: É a porcentaxe de custo que deduces cada ano (ex: un ordenador ao 25% anual tarda 4 anos).\n*   **Cálculo Diario**: O primeiro ano calcúlase de forma proporcional aos días transcorridos desde a data de compra ata fin de ano.\n\n### Xestión en Autogest:\nAo marcar que é un \"Ben de Investimento\", Autogest calcula as táboas de amortización automaticamente e distribúe a dedución no teu Modelo 130 mes a mes.",
      "action": {
        "text": "Ver O Meu Módulo de Patrimonio",
        "view": "patrimonio"
      }
    },
    {
      "id": "factura-simplificada",
      "title": "Factura Completa vs Factura Simplificada (Ticket)",
      "category": "gastos",
      "tags": [
        "Ticket",
        "Factura",
        "Dedución",
        "IVE",
        "AEAT",
        "IRPF"
      ],
      "summary": "Diferenzas legais e requisitos de Facenda para deducir o IVE e o IRPF das túas compras.",
      "content": "### Que é unha Factura Simplificada?\nBaixo o Regulamento de Facturación (Real Decreto 1619/2012), a **factura simplificada** substituíu o antigo \"ticket\". É un documento abreviado que os comercios e prestadores de servizos emiten en operacións polo miúdo.\n\n### Límites de Importe Legais:\n*   **Ata 400 € (IVE incluído)**: Aplicable con carácter xeral a calquera compra ou gasto menor.\n*   **Ata 3.000 € (IVE incluído)**: Aplicable en sectores específicos polo miúdo: hostalaría, restauración, transporte de viaxeiros, aparcadoiros, peaxes, barbarías e vendas a particulares.\n\n### Podo deducirme o IVE cun Ticket ou Factura Simplificada?\n**NON, con carácter xeral.** A Axencia Tributaria rexeita tallantemente a dedución do IVE se o documento non inclúe:\n1.  O NIF ou CIF completo do destinatario (ti como autónomo ou a túa empresa).\n2.  O teu nome ou razón social e o teu domicilio fiscal completo.\n3.  A desagregación explícita da cota de IVE aplicada (non é válido que só diga \"IVE incluído\").\n\n> **Regra de ouro:** Para deducir o IVE soportado, esixe sempre unha **Factura Completa** ou unha **Factura Simplificada Cualificada** cos teus datos identificativos completos.\n\n### E podo deducir o gasto no IRPF (Modelo 130 ou Renda)?\nPara deducir o importe do gasto no teu IRPF sen posuír factura completa, os Tribunais Económico-Administrativos (TEAC) esixen:\n*   Que o gasto estea **100% afecto e correlacionado cos ingresos** do teu negocio.\n*   Que o pago se realizase obrigatoriamente por **medios bancarios/electrónicos** (tarxeta ou transferencia ao teu nome) para demostrar a trazabilidade do desembolso.\n\n> ⚠️ **Advertencia de Xestión Tributaria:** Aínda que diversas resolucións económico-administrativas (TEAC) admiten a xustificación de gastos en IRPF mediante factura simplificada e pago bancario acreditado, o criterio habitual dos órganos de inspección da AEAT rexeita os tickets que non identifiquen con NIF ao receptor e impón regularizacións con sanción. Na práctica contable e de xestoría, aconséllase esixir sempre factura completa nominativa para asegurar a deducibilidade no IRPF.\n\n> ⚠️ **Advertencia de Xestión Tributaria:** Aínda que diversas resolucións económico-administrativas (TEAC) admiten a xustificación de gastos en IRPF mediante factura simplificada e pago bancario acreditado, o criterio habitual dos órganos de inspección da AEAT rexeita os tickets que non identifiquen con NIF ao receptor e impón regularizacións con sanción. Na práctica contable e de xestoría, aconséllase esixir sempre factura completa nominativa para asegurar a deducibilidade no IRPF.",
      "action": {
        "text": "Rexistrar Novo Gasto",
        "view": "gastos"
      }
    },
    {
      "id": "buzon-oportunidades",
      "title": "Caixa de Oportunidades e Subvencións Públicas",
      "category": "app",
      "tags": [
        "Subvencións",
        "Axudas",
        "Privacidade",
        "Zero-Knowledge",
        "Notificacións",
        "Bonificacións"
      ],
      "summary": "Como detecta AUTOGEST axudas oficiais e deducións para a túa empresa con privacidade absoluta.",
      "content": "###  Que é a Caixa de Oportunidades?\nÉ o sistema intelixente de avisos de AUTOGEST que monitoriza convocatorias públicas de subvencións estatais, autonómicas e europeas compatibles co teu negocio.\n\n###  Arquitectura Zero-Knowledge (Privacidade Absoluta)\nO emparellamento realízase 100% no teu dispositivo (réxime fiscal, IAE, facturación real e empregados) sen enviar ningún dato contable a servidores externos.\n\n###  Notificacións e Xestión\n* Campá na cabeceira con contador de novidades.\n* Xestión de favoritas e descartadas.\n* Ligazón directa á Sede Electrónica oficial.",
      "action": {
        "text": "Abrir Caixa de Oportunidades",
        "view": "ayudas"
      }
    },
    {
      "id": "local-first",
      "title": "Privacidade Local-First en Autogest",
      "category": "app",
      "tags": [
        "Privacidade",
        "Seguridade",
        "Local-First"
      ],
      "summary": "Os teus datos contables pertencente. Almacenamento 100% privado no teu dispositivo.",
      "content": "### A túa Contabilidade, Só Túa\nAutogest foi deseñada baixo a filosofía **Local-First**:\n*   **Sen servidores intermedios**: Toda a información gárdase no espazo privado do navegador do teu propio dispositivo.\n*   **Funcionamento sen conexión**: A aplicación non precisa conexión a Internet para funcionar.\n*   **Control Absoluto**: Os teus datos non se venden nin se gardan nos nosos servidores. Es o único dono da túa información.",
      "action": {
        "text": "Ver Axustes e Copias de Seguridade",
        "view": "configuracion"
      }
    },
    {
      "id": "verifactu",
      "title": "Sistema VeriFactu e Seguridade Legal",
      "category": "app",
      "tags": [
        "VeriFactu",
        "Normativa",
        "Seguridade"
      ],
      "summary": "Como asegura Autogest a integridade das túas facturas ante Facenda.",
      "content": "### Que é VeriFactu?\n**VeriFactu** é o sistema impulsado pola Axencia Tributaria Española baixo o Regulamento de Facturación (Real Decreto 1007/2023) para evitar a manipulación fraudulenta de rexistros.\n\n### Como te Protexe Autogest?\nAutogest ten incorporado un sistema de **encadenamiento criptográfico**:\n1.  **Pegada Digital Única**: Cada factura xera unha firma dixital criptográfica única.\n2.  **Encadeamento Criptográfico (prevHash)**: A firma de cada factura calcúlase usando a firma da factura anterior.\n3.  **Inalterabilidade**: Isto crea unha cadea inalterable. Se se modifica unha factura antiga, a cadea posterior rúmpese evidenciando a manipulación.\n\nEste mecanismo técnico de encadeamento e integridade (hash SHA-256) está deseñado segundo os principios de trazabilidade e inalterabilidade que inspiran o Regulamento Veri*factu (Real Decreto 1007/2023), permitindo acreditar internamente que os rexistros contables non foron alterados con posterioridade á súa emisión.\n\n### 📅 Calendario Oficial (RD-lei 15/2025):\n* **1 de xaneiro de 2027**: Obrigatorio para sociedades suxeitas ao Imposto sobre Sociedades.\n* **1 de xullo de 2027**: Obrigatorio para autónomos e resto de contribuíntes.",
      "action": {
        "text": "Ver o Cumprimento do Regulamento de Facturación",
        "view": "contabilidad"
      }
    },
    {
      "id": "backups-seguridad",
      "title": "Copias de Seguridade e Importancia",
      "category": "app",
      "tags": [
        "Copias",
        "Seguridade",
        "Respaldo"
      ],
      "summary": "Como protexer os teus datos contra perdas accidentais do teu navegador.",
      "content": "### Protexe A túa Información\nAo ser unha aplicación local-first, se o teu dispositivo rompe ou borras os datos do teu navegador, a túa contabilidade podería perderse.\n\n### Ferramentas Integradas:\n*   **Copia de Seguridade Rápida (JSON)**: Podes descargar un arquivo que contén toda a túa base de datos de facturas e gastos.\n*   **Historial de Backups Automáticos**: Autogest mantén copias locais automáticas dos últimos 2 días para deshacer cambios.\n*   **Restauración Sencilla**: Se cambias de ordenador, só tes que subir o teu último arquivo de backup para recuperar a contabilidad.",
      "action": {
        "text": "Facer unha Copia de Seguridade Agora",
        "view": "exportaciones"
      }
    },
    {
      "id": "sincronizacion-nube",
      "title": "Sincronización Cifrada na Nube",
      "category": "app",
      "tags": [
        "Sincronización",
        "Nube",
        "Cifrado"
      ],
      "summary": "Conecta varios dispositivos usando a túa conta de Google Drive ou WebDAV.",
      "content": "### Sincronización Privada\nPodes sincronizar os teus datos a través das túas contas na nube (Google Drive ou WebDAV) de forma totalmente segura.\n\n### Cifrado de Extremo a Extremo:\n1.  **Clave Persoal**: Configuras un contrasinal local no teu dispositivo.\n2.  **Cifrado Previo**: Os datos cífranse no teu dispositivo antes de subirse.\n3.  **Datos Ilexibles**: O arquivo na túa nube é totalmente ilexible. Só ti co teu contrasinal podes descifralo nos teus outros dispositivos.",
      "action": {
        "text": "Configurar Sincronización Cifrada",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-vivienda",
      "title": "Traballar desde a Casa (Subministracións)",
      "category": "optimizacion",
      "tags": [
        "IRPF",
        "Casa",
        "Aforro"
      ],
      "summary": "Deduce o 30% da proporción das túas subministracións se traballas desde a casa.",
      "content": "### Afectación Parcial da Vivenda\nSe usas unha parte da túa casa para traballar, a Lei permite deducir os gastos de subministracións (luz, auga, gas, internet).\n\n### Como se calcula a dedución legal?\nAplícase un **30% á proporción de metros cadrados** afectados á actividade respecto á superficie total da vivenda.\n*   **Exemplo**: Tes unha casa de 100m² e traballas nunha habitación de 20m² (20%). Se a túa factura de luz é de 100€, aplicarás o 30% sobre os 20€ correspondentes a esa habitación = **6€ deducibles**.\n\n### Requisito Imprescindible:\nDebes declarar que porcentaxe da túa vivenda está afectado á túa actividade na túa Declaración Censal (Modelo 036 ou 037) antes de deducir nada.",
      "action": {
        "text": "Ver A Miña Ficha Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-dietas",
      "title": "Dietas de Manutención (Xantares)",
      "category": "optimizacion",
      "tags": [
        "IRPF",
        "Comidas",
        "Aforro"
      ],
      "summary": "Deduce ata 26,67 € diarios en comidas durante días laborables.",
      "content": "### Dietas de Manutención\nComo autónomo, tes dereito a deducirche os gastos de manutención diarios cando te desprazas ou tes que comer fóra por motivos laborais.\n\n### Requisitos Inflexibles (Lei do IRPF):\n1.  **Días laborables**: Só podes deducilo en días de traballo.\n2.  **Lugar**: Debe ser en establecementos de restauración e hostalaría (restaurantes, cafeterías). As compras en supermercados **NON** son deducibles.\n3.  **Método de Pago**: Debe pagarse de forma electrónica (con tarxeta) a nome do titular da actividade. Nunca en efectivo.\n4.  **Municipio Distinto**: Segundo o Art. 30.2.5ª.c da Lei do IRPF, a comida debe realizarse obrigatoriamente nun termo municipal diferente ao do lugar de traballo habitual e ao da túa residencia habitual. As comidas no teu propio municipio de residencia ou traballo **NON son deducibles**.\n5.  **Xustificante**: Debes gardar a factura ou xustificante nominativo debidamente conservado.\n\n### Límites Diaris Legais:\n*   En España: **26,67 €** diarios (48,08 € se pernoitas).\n*   No estranxeiro: **48,08 €** diarios (91,35 € se pernoitas).",
      "action": {
        "text": "Rexistrar Novo Gasto",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-vehiculo",
      "title": "Regra do 50% en Vehículos",
      "category": "optimizacion",
      "tags": [
        "IVE",
        "Coches",
        "Aforro"
      ],
      "summary": "Presunción legal para deducir o 50% do IVE en vehículos de uso mixto.",
      "content": "### Vehículos de Uso Mixto\nComprar ou manter un coche que se usa tanto para o traballo como para a vida persoal é un dos temas máis controlados por Facenda.\n\n### Dedución do IVE (A Regra do 50%):\nA Lei do IVE establece unha **presunción legal do 50% de afectación**. Isto significa que podes deducir o 50% do IVE da compra do coche, da gasolina, peaxes, reparacións e mantemento, sen ter que demostrar canto o usas para traballar.\n\n### Dedución en IRPF (Atención):\nA diferenza do IVE, para deducir o coche como gasto no teu IRPF (Modelo 130), o vehículo debe estar afectado ao **100% á actividade**. Só aplica a profesións específicas (taxistes, transportistas, comerciais). Se non es dese grupo, **non deduzas gasolina nin coche no IRPF**.",
      "action": {
        "text": "Ver Axustes de Gastos",
        "view": "configuracion"
      }
    },
    {
      "id": "optimizacion-seguros",
      "title": "Seguros Médicos Privados",
      "category": "optimizacion",
      "tags": [
        "IRPF",
        "Seguros",
        "Saúde"
      ],
      "summary": "Deduce o teu seguro de saúde, o do teu cónxuxe e o dos teus fillos.",
      "content": "### Bonificación Fiscal en Saúde\nSe estás no Réxime de Estimación Directa, o pago do teu seguro médico privado e o da túa familia directa son un **gasto deducible** no teu IRPF.\n\n### Límites da Dedución:\n*   Ata **500 € anuais** pola túa propia cota.\n*   Ata **500 € anuais** polo teu cónxuxe.\n*   Ata **500 € anuais** por cada fillo menor de 25 anos que conviva contigo.\n*   O límite amplíase a **1.500 € anuais** se a persoa ten algunha discapacidade recoñecida.",
      "action": {
        "text": "Rexistrar Novo Gasto",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-amortizacion",
      "title": "Bens de Escaso Valor",
      "category": "optimizacion",
      "tags": [
        "Gastos",
        "Amortización",
        "Aforro"
      ],
      "summary": "Deduce ao 100% no mesmo ano calquera compra inferior a 300 €.",
      "content": "### Liberdade de Amortización\nA normativa fiscal permite aplicar a \"Liberdade de Amortización\" para os bens de investimento (equipamento duradeiro) de escaso valor.\n\n### Como Funciona?\nSe compras ferramentas, mobles, programas informáticos ou calquera activo duradeiro cuxo importe unitario non supere os **300 € (sen IVE)**, non tes por que amortizalo ao longo de varios anos.\n\nPodes **deducilo na súa totalidade** (o 100% do seu valor) como un gasto corrente dentro do mesmo ano no que o compraches, cun límite máximo acumulado de 25.000 € por ano.\n\nIsto permíteche un aforro fiscal inmediato en lugar de diferir a dedución ao longo do tempo.",
      "action": {
        "text": "Ir á Bandexa de Gastos",
        "view": "gastos"
      }
    },
    {
      "id": "optimizacion-previos",
      "title": "Gastos Previos ao Alta",
      "category": "optimizacion",
      "tags": [
        "AEAT",
        "Inicio",
        "Gastos"
      ],
      "summary": "Como deducir de forma legal compras realizadas antes de ser autónomo.",
      "content": "### Compras Antes de Empezar\nÉ normal ter que facer investimentos antes de abrir o negocio (comprar un ordenador, pagar o asesoramento legal, comprar stock).\n\n### Son Deducibles Legalmente?\nSi, pero para facelo de forma **100% segura e legal**, debes seguir un procedemento formal:\n1.  **Declaración Censal Previa**: Antes de realizar os gastos, debes presentar o Modelo 036 marcando os cadros correspondentes a \"Alta previa ao inicio de actividade\" (cadros 111 e 504).\n2.  **Solicitar Facturas**: Pedir todas as facturas ao teu nome e DNI con normalidade.\n3.  **Alta Definitiva**: Cando finalmente vaias empezar o traballo ou vender, debes presentar outra modificación (cadro 127) para informar do inicio efectivo das operacións.\n\nSe segues este paso, todo o IVE soportado previamente será plenamente deducible no teu primeiro trimestre.",
      "action": {
        "text": "Ver Borrador do Modelo 303",
        "view": "contabilidad"
      }
    },
    {
      "id": "fact-equivalencia",
      "title": "Recarga de Equivalencia",
      "category": "facturacion",
      "tags": [
        "IVE",
        "Comercio",
        "Tendas"
      ],
      "summary": "Réxime especial de IVE obrigatorio para comerciantes retallistas.",
      "content": "### Que é a Recarga de Equivalencia?\nÉ un réxime especial de IVE obrigatorio para os **comerciantes retallistas**.\n\n### Como funciona?\nAo comprar mercadoría aos teus provedores, eles cóbranche o IVE normal máis unha **\"recarga\" extra**.",
      "action": {
        "text": "Crear Nova Factura",
        "view": "facturas"
      }
    },
    {
      "id": "fact-caja",
      "title": "Criterio de Caixa",
      "category": "facturacion",
      "tags": [
        "IVE",
        "Pagos",
        "Facturas"
      ],
      "summary": "Paga a Facenda o IVE só cando o cliente che pagara a factura.",
      "content": "### Que é o Réxime Especial do Criterio de Caixa?\nSe te acolle ao Criterio de Caixa, **só pagarás a Facenda o IVE cando cobres** a factura.",
      "action": {
        "text": "Ver Facturas Pendentes",
        "view": "facturas"
      }
    },
    {
      "id": "fact-roi",
      "title": "ROI (Operadores Intracomunitarios)",
      "category": "facturacion",
      "tags": [
        "Europa",
        "VIES",
        "Facturas"
      ],
      "summary": "Rexistro necesario para facturar sen IVE a outros países de Europa.",
      "content": "### O Rexistro de Operadores Intracomunitarios (ROI)\nSe vas vender ou comprar servizos/bens a empresas doutros países da Unión Europea, debes darte de alta no ROI (Modelo 036).",
      "action": {
        "text": "Crear Nova Factura",
        "view": "facturas"
      }
    },
    {
      "id": "fisc-modulos",
      "title": "Estimación Directa vs Módulos",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Beneficios",
        "Impostos"
      ],
      "summary": "Diferenza entre tributar por beneficios reais ou por unha cota fixa.",
      "content": "### Estimación Directa (O Habitual)\nPagas impostos en función do teu **beneficio real** (Ingresos - Gastos).\n\n### Estimación Obxectiva (Módulos)\nPagas impostos baseados nuns **indicadores fixos** (metros do local, consumo eléctrico).",
      "action": {
        "text": "Ver A Miña Ficha Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-pension",
      "title": "Tributación da Pensión",
      "category": "fiscal",
      "tags": [
        "Xubilados",
        "Pensión",
        "IRPF"
      ],
      "summary": "As pensións públicas computan como rendemento do traballo no IRPF.",
      "content": "### Pagan impostos os Xubilados?\nSi. Para Facenda, a pensión pública de xubilación ten o mesmo tratamento fiscal que a nómina dun traballador en activo. É un **Rendemento do Traballo**.",
      "action": {
        "text": "Simular Retención",
        "view": "contabilidad"
      }
    },
    {
      "id": "optimizacion-rescate-plan",
      "title": "Rescate de Plan de Pensións",
      "category": "optimizacion",
      "tags": [
        "Xubilados",
        "Plans",
        "Aforro"
      ],
      "summary": "Como recuperar un plan de pensións sen perder diñeiro en impostos.",
      "content": "### O Perigo do Rescate en Forma de Capital\nCando te xubilas, sacar os teus aforros de golpe pode disparar a túa base impoñible. É fiscalmente máis intelixente rescatar o plan en forma de renda mensual.",
      "action": {
        "text": "Ver Cadro Contable",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-alquiler",
      "title": "Capital Inmobiliario (Alugueiros)",
      "category": "fiscal",
      "tags": [
        "Patrimonio",
        "Alugueiro",
        "IRPF"
      ],
      "summary": "Tributación e gastos deducibles ao alugar un piso da túa propiedade.",
      "content": "### Rendementos do Capital Inmobiliario\nSe es propietario dun inmoble e o alugas, os ingresos obtidos (menos os gastos) deben tributar no teu IRPF.",
      "action": {
        "text": "Ir ao Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-ganancias",
      "title": "Gañancias Patrimoniais",
      "category": "fiscal",
      "tags": [
        "Investimentos",
        "Bolsa",
        "Patrimonio"
      ],
      "summary": "Como tributa vender accións, fondos, criptos ou vivendas.",
      "content": "### Alteracións do Patrimonio\nCando vendes un activo por riba do custo de adquisición, xeras unha **Gañancia Patrimonial**.\n\n### Tributación do Aforro (Escala 2025–2026):\n* Ata 6.000 €: **19%**\n* De 6.000 a 50.000 €: **21%**\n* De 50.000 a 200.000 €: **23%**\n* De 200.000 a 300.000 €: **27%**\n* Máis de 300.000 €: **30%**",
      "action": {
        "text": "Ir ao Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-patrimonio",
      "title": "Imposto sobre o Patrimonio",
      "category": "fiscal",
      "tags": [
        "Patrimonio",
        "Grandes Fortunas"
      ],
      "summary": "Imposto que grava a riqueza neta das persoas físicas.",
      "content": "### Que grava?\nA diferenza do IRPF, o Imposto sobre o Patrimonio grava **o que tes** a data 31 de decembro. Existe un mínimo exento xeral de 700.000 €.",
      "action": {
        "text": "Ver Cadro Contable",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-sucesiones",
      "title": "Sucesións e Doazóns",
      "category": "fiscal",
      "tags": [
        "Patrimonio",
        "Herdanza",
        "Impostos"
      ],
      "summary": "Diferenza fiscal entre herdar e recibir unha doazón en vida.",
      "content": "### Sucesións (Herdanza)\nÉ o imposto que se paga ao recibir bens polo **falecemento** dalguén.\n\n### Doazóns (En Vida)\nÉ o imposto que se paga ao recibir bens dalguén de forma gratuíta e **estando vivos**.",
      "action": {
        "text": "Ir ao Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "fisc-base-imponible",
      "title": "Base Impoñible e Cota",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Conceptos",
        "Base"
      ],
      "summary": "Diferenza entre o que gañas e sobre o que pagas impostos.",
      "content": "### Conceptos Clave:\n1. **Ingresos Brutos**: Todo o diñeiro que entra.\n2. **Base Impoñible**: É a cifra resultant tras restar aos ingresos brutos os gastos deducibles.",
      "action": {
        "text": "Ver A Miña Ficha Censal",
        "view": "contabilidad"
      }
    },
    {
      "id": "fisc-minimo-personal",
      "title": "Mínimo Persoal e Familiar",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Familia",
        "Impostos"
      ],
      "summary": "Cantidade mínima libre de impostos que garante a túa subsistencia.",
      "content": "### O Mínimo Exento de IRPF\nFacenda entende que calquera persoa necesita unha cantidade básica de diñeiro ao ano para vivir. **Esta cantidade está libre de impostos**.",
      "action": {
        "text": "Ir ao Dashboard",
        "view": "dashboard"
      }
    },
    {
      "id": "help-intracomunitarias",
      "title": "Operacións Intracomunitarias",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "vies",
        "europa",
        "349"
      ],
      "summary": "Operacións con Europa.",
      "content": "Activa isto se facturas con países europeos e tes NIF Intracomunitario (ROI). Estarás exento de IVE e o sistema xerará a simulación do **Modelo 349**.\n\n"
    },
    {
      "id": "help-extracomunitarias",
      "title": "Operacións Extracomunitarias",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "exportacion"
      ],
      "summary": "Operacións fóra de Europa.",
      "content": "Para clientes de EEUU, Latam ou Asia. As facturas van sen IVE (exportación) e o sistema situará as contías nas casas de exportación do Modelo 303.\n\n"
    },
    {
      "id": "help-config-reta",
      "title": "Cotización RETA",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "reta",
        "autonomo"
      ],
      "summary": "Sistema de cotización de autónomos.",
      "content": "A túa cota calculase polos teus beneficios reais. AUTOGEST aplicaraa como un gasto deducible no cálculo do teu IRPF.\n\n"
    },
    {
      "id": "help-config-reta-base",
      "title": "Base vs Cota RETA",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "reta",
        "base"
      ],
      "summary": "Diferenza da Seguridade Social.",
      "content": "A túa base é o soldo teórico para xubilación e baixas. A cota é o 31,5% (2026 con MEI) que realmente pagas de xeito mensual ao banco.\n\n"
    },
    {
      "id": "help-iae_info",
      "title": "Epígrafes do IAE",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "iae",
        "epigrafe"
      ],
      "summary": "O teu código de actividade en Facenda.",
      "content": "O código IAE determina se fas retencións (profesionais) ou non, e sinala cales modelos trimestrais debes presentar (ex. Modelo 130).\n\n"
    },
    {
      "id": "help-perfil-fiscal",
      "title": "Perfil Fiscal",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "perfil",
        "fiscal"
      ],
      "summary": "O cerebro do teu AUTOGEST.",
      "content": "Configura o teu perfil para que o sistema dea avisos e simulacións exactas sobre os impostos e retencións recomendables.\n\n"
    },
    {
      "id": "help-dashboard-taxes",
      "title": "Previsión de Impostos",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "impostos",
        "prevision"
      ],
      "summary": "A hucha de Facenda.",
      "content": "Mostra a simulación a tempo real do IVE e o IRPF que vas deber a fin de trimestre. Reserva os cartos noutra conta para estar tranquilo!\n\n"
    },
    {
      "id": "help-gasto-recurrente-form",
      "title": "Gastos Fixos ou Recurrentes",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "gastos",
        "fixos"
      ],
      "summary": "Contabilidade en piloto automático.",
      "content": "Programa os gastos que sempre pagas (internet, seguros) para que se rexistren sos cada mes no sistema.\n\n"
    },
    {
      "id": "help-config-backups",
      "title": "Copias de Seguridade",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "backups",
        "seguridade"
      ],
      "summary": "As túas copias a salvo.",
      "content": "Usa a exportación mensual de ficheiros ou activa a sincronización na nube para que a túa facturación estea segura de perdas accidentais.\n\n"
    },
    {
      "id": "help-patrimonio-amortizacion",
      "title": "Amortización",
      "category": "app",
      "tags": [
        "app",
        "axuda",
        "patrimonio",
        "amortizacion"
      ],
      "summary": "A perda de valor dos bens.",
      "content": "Os activos coma o teu equipo de traballo perden valor co tempo. AUTOGEST debita esta cantidade para que a descontes dos teus impostos.\n\n"
    },
    {
      "id": "fisc-liquidez",
      "title": "Ratio de Liquidez (Cash Flow)",
      "category": "optimizacion",
      "tags": [
        "Liquidez",
        "Estrategia",
        "Caja"
      ],
      "summary": "O diñeiro real no banco fronte ás túas débedas inmediatas.",
      "content": "### O Efectivo é o Rei (Cash is King)\n\nNos negocios, podes ter beneficios sobre o papel e, con todo, quebrar por falta de liquidez. O **Ratio de Liquidez** ou Cash Flow mide o diñeiro real que tes dispoñible no banco fronte ás túas débedas inminentes.\n\n**Como optimizar a túa liquidez?**\n*   **Cobra antes de pagar:** Intenta negociar cobramentos a 30 días cos teus clientes e pagamentos a 60 días cos teus provedores.\n*   **Coidado co IVE:** Se emites unha factura, debes ingresar o IVE en Facenda ao final do trimestre, mesmo se o teu cliente aínda non che pagou! (A non ser que te acolles ao criterio de caixa).\n*   **Fondo de Emerxencia:** Mantén sempre un colchón en efectivo equivalente a 3-6 meses dos teus gastos fixos (seguros, cota de autónomos, alugueres)."
    },
    {
      "id": "fisc-financiacion",
      "title": "Financiamento (Leasing, Renting e Préstamos)",
      "category": "optimizacion",
      "tags": [
        "Financiamento",
        "Préstamo",
        "Renting",
        "Leasing",
        "Plazos"
      ],
      "summary": "Como deducir maquinaria, ordenadores ou vehículos.",
      "content": "### Estratexias de Financiamento\n\nComprar maquinaria ou vehículos ao contado descapitaliza o teu negocio (déixate sen liquidez). O financiamento permíteche pagar pouco a pouco, pero cada modalidade tributa diferente:\n\n**1. Préstamo Bancario / Compra a prazos:**\n*   Es o propietario do ben desde o primeiro día.\n*   Dedúcesche o IVE de golpe no primeiro trimestre.\n*   Dedúcesche a perda de valor (amortización) mes a mes no teu IRPF, ademais dos xuros do préstamo.\n\n**2. Leasing (Arrendamento Financeiro):**\n*   É un aluguer con opción de compra obrigatoria ao final.\n*   As cotas mensuais son 100% deducibles no IRPF como gasto.\n*   O IVE dedúcese mes a mes con cada cota.\n\n**3. Renting (Aluguer Operativo):**\n*   É un aluguer puro que adoita incluír mantemento e seguro.\n*   Nunca es o propietario.\n*   É o máis sinxelo de deducir (sempre que o ben se use ao 100% para o negocio), xa que toda a cota é directamente un gasto corrente de aluguer."
    },
    {
      "id": "fisc-provision",
      "title": "O 'Petillo' ou Provisión de Impostos",
      "category": "optimizacion",
      "tags": [
        "Ahorro",
        "Impuestos",
        "Previsión",
        "IVA",
        "IRPF"
      ],
      "summary": "O sistema de subcontas para evitar sorpresas con Facenda.",
      "content": "### A Regla do 'Petillo'\n\nO erro máis común do autónomo principiante é ver o saldo do banco, crer que todo é seu e gastalo. Cando chega o peche do trimestre ou a declaración da Renda, aparecen os atrancos de liquidez.\n\n**Como funciona o método de provisión?**\nPor cada factura cobrada, separa de contado nunha subconta ou 'petillo' fiscal:\n*   **Todo o IVE cobrado (21%)**: Non é teu; es só un depositario temporal para Facenda.\n*   **Un 15%-20% do beneficio neto para o IRPF (Modelo 130 ou Renda)**.\n\n**En AUTOGEST:**\nO trebello de 'Hucha Fiscal' do Cadro de Mandos indícache en tempo real canto diñeiro exacto debes manter reservado para cumprir con Facenda sen sobresaltos."
    },
    {
      "id": "fisc-deducibles",
      "title": "Gastos Deducibles vs. Non Deducibles",
      "category": "fiscal",
      "tags": [
        "Gastos",
        "Deducciones",
        "Facenda",
        "Multas"
      ],
      "summary": "As 3 regras de ouro para que Facenda non che poña multas.",
      "content": "### Que é un gasto deducible?\n\nPara que Facenda acepte que un gasto reduce os teus beneficios (e por tanto, pagues menos impostos), debe cumprir tres regras absolutas:\n1.  **Estar afecto á actividade:** Debe ser estritamente necesario para xerar ingresos no teu negocio.\n2.  **Estar xustificado:** Precisas unha **factura ao teu nome e NIF** (un tícket simple de caixa non permite deducir o IVE).\n3.  **Estar rexistrado:** Debe aparecer nos teus libros de contabilidade (AUTOGEST faino por ti).\n\n**Casos Polémicos Frecuentes:**\n*   **Roupa:** Só é deducible se é roupa de protección (EPIs) ou uniformes co logotipo da empresa cosido. Un traxe para ir a unha xuntanza **non** é deducible.\n*   **Vehículos:** Agás transportistas, axentes comerciais ou taxis, Facenda presume que o vehículo tamén se usa para fins particulares. Por lei, só permiten deducir o **50% do IVE** (e o 0% do IRPF), a non ser que demostres que está rotulado e dorme na sede da empresa.\n*   **Comidas (Dietas):** Só son deducibles se comes en bar/restaurante en día laborable, pagas con tarxeta, tes factura e é por motivos profesionais nun **concello distinto ao da túa residencia e centro de traballo** (Art. 30.2.5ª.c LIRPF). Hai topes legais diarios (ex. 26,67 € sen durmir fóra en España)."
    },
    {
      "id": "fisc-amort-beneficio",
      "title": "Beneficio Fiscal por Amortización",
      "category": "optimizacion",
      "tags": [
        "Amortización",
        "Activos",
        "Beneficio",
        "IRPF"
      ],
      "summary": "Deduce ordenadores ou vehículos ao longo de varios anos.",
      "content": "### O Escudo Fiscal da Amortización\n\nSe compras un ordenador de 2.000 €, a lei non che permite desgravar todo o gasto de golpe no IRPF. Tes que amortizalo: repartir ese gasto ao longo dos anos que se estima que durará o equipo.\n\n**Vantaxes de Amortizar:**\n*   **Reduce os teus impostos futuros:** Cada ano dedúcesche unha cota fixa sen que saia diñeiro novo do teu peto.\n*   **Táboas Oficiais:** Facenda fixa límites. Para equipos informáticos, adoita ser un máximo do 26% ao ano.\n\nEn AUTOGEST, a sección de Activos calcula as táboas de amortización de xeito automático."
    },
    {
      "id": "fisc-iva-tipos",
      "title": "Tipos de IVE (21%, 10%, 4%, 0%)",
      "category": "fiscal",
      "tags": [
        "IVA",
        "303",
        "Facenda",
        "Devengado",
        "Soportado"
      ],
      "summary": "Que porcentaxe debes cobrar segundo o teu sector e servizo.",
      "content": "### Es un Recadador de Impostos\n\nO Imposto sobre o Valor Engadido (IVE) non é diñeiro teu; é de Facenda. Ti só actuas como recadador cando cobras aos teus clientes.\n\n**Tipos vixentes en España:**\n*   **Xeral (21%):** Aplícase por defecto a case todos os servizos profesionais, comercio, tecnoloxía, etc.\n*   **Reducido (10%):** Hostalaría, transporte de viaxeiros, alimentos en xeral e produtos sanitarios.\n*   **Superreducido (4%):** Pan, leite, ovos, froitas, libros, xornais e medicamentos.\n*   **Exento (0%):** Educación regulada, sanidade, servizos médicos, psicoloxía e seguros.\n\n**Atención:** Nas operacións exentas (ex. impartir clases particulares), non cobras IVE pero tampouco podes deducir o IVE das túas compras."
    },
    {
      "id": "fisc-isp",
      "title": "Inversión do Suxeito Pasivo (ISP)",
      "category": "fiscal",
      "tags": [
        "ISP",
        "IVA",
        "Facturación",
        "Intracomunitario"
      ],
      "summary": "Cando facturar sen IVE e que o liquide o cliente.",
      "content": "### Que é a Inversión do Suxeito Pasivo?\n\nNormalmente, quen emite a factura é quen cobra o IVE e o ingresa en Facenda. Na **Inversión do Suxeito Pasivo (ISP)**, este papel invértese: emites a factura **sen IVE**, e é o teu cliente (que debe ser outra empresa ou profesional) quen se encarga de autorrepercutirse e declaralo ante Facenda.\n\n**Casos máis habituais:**\n1.  **Sector da Construción:** Reformas, obras e execucións de obra contratadas entre contratistas e subcontratistas.\n2.  **Operacións Intracomunitarias (VIES):** Servizos e vendas entre empresas de distintos países da UE.\n3.  **Chatarras, metais e residuos:** Comercio de materiais reciclados.\n\n**Requisitos Clave:**\n*   Debes incluír obrigatoriamente a mención legal na factura: *'Operación con inversión do suxeito pasivo consonte o Art. 84.Un.2º da Lei 37/1992 do IVE'*.\\n*   En AUTOGEST, abondará con marcar o recadro 'Inversión do Suxeito Pasivo' ao redactar a factura e a aplicación aplicará o tipo ao 0% e engadirá o pé legal preceptivo."
    },
    {
      "id": "fisc-retenciones",
      "title": "Retencións de IRPF (15%, 7%)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Retención",
        "Facturas",
        "Profesionales"
      ],
      "summary": "Cando aplicar retención nas túas facturas emitidas.",
      "content": "### Que é a retención na factura?\n\nSe a túa alta no IAE é da Sección 2 (Profesionais) e facturas a outra **empresa ou autónomo español**, debes aplicar retención de IRPF na túa factura. O cliente retenche ese diñeiro e ingrésao ao teu nome en Facenda como un adianto do teu IRPF anual.\n\n**Porcentaxes oficiais:**\n*   **Xeral (15%):** O tipo habitual para todos os autónomos profesionais.\n*   **Novos Autónomos (7%):** Podes aplicarte o 7% durante o ano en que te dás de alta e os 2 seguintes, sempre que non estiveses de alta nos 12 meses anteriores. (Debes avisar por escrito ao teu cliente).\n\n**Regra de Ouro:** Se máis do 70% dos teus ingresos levan retención, estás exento de presentar o Modelo 130 cada trimestre!"
    },
    {
      "id": "fisc-recargo",
      "title": "Recarga de Equivalencia",
      "category": "fiscal",
      "tags": [
        "Recargo",
        "Equivalencia",
        "Minoristas",
        "Comercio"
      ],
      "summary": "O réxime especial de IVE para tendas e comercios polo miúdo.",
      "content": "### O Réxime para Comerciantes Polo Miúdo\n\nSe vendes produtos físicos (non fabricados por ti) directamente ao cliente final (ex. unha tenda de roupa, quiosco, zapatería), a lei obrigate a tributar na **Recarga de Equivalencia**.\n\n**Como funciona?**\n1.  **Nas túas compras:** O teu provedor cobrarache o IVE habitual máis un extra (recarga). Por exemplo, no tipo xeral cobrarache o 21% de IVE + 5,2% de recarga.\n2.  **Nas túas vendas:** Cobras o IVE aos teus clientes pero quédalo ti. **Non tes que presentar o Modelo 303 de IVE nin pagar IVE a Facenda cada trimestre!**\n3.  **Vantaxe:** Afórraste a burocracia do IVE trimestral e os libros de facturas emitidas.\n4.  **Inconveniente:** Non podes recuperar o IVE dos teus gastos e investimentos (ordenador, local, alugueres)."
    },
    {
      "id": "autonomo-colaborador",
      "title": "Autónomo Colaborador (Familiar en RETA)",
      "category": "fiscal",
      "tags": [
        "Autónomo Colaborador",
        "Familiar",
        "RETA",
        "Bonificación",
        "Nómina",
        "IRPF"
      ],
      "summary": "Réxime especial para cónxuxes e familiares directos que traballan no negocio do autónomo titular: bonificacións RETA, nómina sen IVE e dedución no IRPF.",
      "content": "### Que é o Autónomo Colaborador?\n\nÉ o **cónxuxe ou familiar directo ata 2º grao de consanguinidade ou afinidade** (fillos, pais, irmáns, netos, avós, sogros ou cuñados) que **convive no mesmo fogar** e traballa de forma **habitual** (non puntual) no negocio do autónomo titular.\n\n**1. Seguridade Social (RETA e Bonificacións):**\n* Debe darse de alta na Seguridade Social como **Familiar Colaborador do RETA**.\n* Conta cunha **bonificación na cota do 50% durante os primeiros 18 meses** e do **25% durante os 6 meses seguintes** (un total de **24 meses**).\n\n**2. Inexistencia de IVE e de Alta en Facenda:**\n* O colaborador **NON se dá de alta en Facenda** (sen Modelo 036/037), **NON emite facturas** e **NON presenta o Modelo 303 nin o Modelo 130**.\n\n**3. IRPF e Nómina (Gasto Deducible para o Titular):**\n* Os seus ingresos tributan como **Rendementos do Traballo** mediante **nómina mensual** (con retención declarada no Modelo 111/190).\n* Para o autónomo titular, o salario bruto e a cota de autónomos do colaborador (se a asume o negocio) son un **gasto 100% deducible de persoal** no IRPF.\n\n**4. Enfoque en Autogest:**\n* Rexístrao en **Gastos > Categoría 'Personal / Nóminas' ou 'Seguridad Social'**, **nunca** como factura de provedor con IVE.",
      "action": {
        "text": "Rexistrar Gasto de Persoal",
        "view": "gastos"
      }
    },
    {
      "id": "fisc-rendimiento",
      "title": "Rendemento Neto (O Corazón do teu Negocio)",
      "category": "fiscal",
      "tags": [
        "Rendimiento",
        "Beneficio",
        "IRPF",
        "RETA"
      ],
      "summary": "A cifra sobre a cal se calculan os teus impostos e a túa cota de autónomos.",
      "content": "### O Concepto Vital do Autónomo\n\nO **Rendemento Neto** é simplemente o beneficio real da túa actividade económica:\n\n`Rendemento Neto = Ingresos Computables - Gastos Deducibles`\n\n**Por que é tan importante?**\n1.  **Para o IRPF (Modelo 130/Renda):** Pagarás un 20% trimestral a conta sobre esta cifra exacta. Cantos máis gastos legais xustifiques, menor será o rendemento neto e menos IRPF pagarás.\n2.  **Para a túa Cota de Autónomos (RETA):** Desde 2023, a Seguridade Social colle o teu Rendemento Neto, aplícalle unha rebaixa do 7% (gastos de difícil xustificación) e busca esa cifra nunha táboa de 15 tramos. O tramo en que caigas ditará canto debes pagar de cota mensual.\n\nEn AUTOGEST, sempre poderás ver a estimación do teu rendemento neto no cartón do 'Modelo 130'."
    },
    {
      "id": "fisc-intl-ue",
      "title": "Operacións Intracomunitarias (Unión Europea)",
      "category": "fiscal",
      "tags": [
        "Internacional",
        "VIES",
        "ROI",
        "Modelo 349",
        "Unión Europea"
      ],
      "summary": "Como facturar ao 0% de IVE a clientes europeos co ROI/VIES.",
      "content": "### O Rexistro VIES e o ROI\n\nSe vas traballar con empresas ou profesionais doutros países da Unión Europea (como facturar a unha empresa alemá ou pagar anuncios a Google Ireland), precisas estar dado de alta no **ROI (Rexistro de Operadores Intracomunitarios)**. Solicítase a través do Modelo 036.\n\nUnha vez Facenda aproba a túa alta, incluírante no censo europeo **VIES**, e o teu NIF pasará a ser un 'NIF-IVE' (ex. ES12345678Z).\n\n**A Regra de Ouro do IVE Europeo:**\n*   Se **ti e o teu cliente** estades no VIES: A factura emítese ao **0% de IVE**.\n*   Se o teu cliente europeo **NON** está no VIES (ex. vendes servizos a un particular en Francia): Debes cobrarlle o IVE correspondente (agás réximes especiais de Garanchela Única OSS).\n\n**Obriga Extra: O Modelo 349**\nComo Facenda non che vai cobrar o IVE desas facturas, esixe un control cruzado cos outros países. Estás obrigado a presentar o **Modelo 349** (trimestral ou mensual), que é unha declaración puramente *informativa* onde lle indicas a Facenda as vendas a clientes da UE con NIF-IVE.\n\n*(Lembra que se quen compra es ti, aplícase a Inversión do Suxeito Pasivo no Modelo 303).\n\n**En AUTOGEST:**\nAo crear un cliente e seleccionar 'País da UE (Empresa/VIES)', AUTOGEST aplica de xeito automático a exención de IVE por operación intracomunitaria."
    },
    {
      "id": "fisc-intl-ext",
      "title": "Exportacións e Importacións (Fóra da UE)",
      "category": "fiscal",
      "tags": [
        "Exportación",
        "Importación",
        "Internacional",
        "EEUU",
        "Aduanas"
      ],
      "summary": "Facturar aos EUA, Latinoamérica ou Reino Unido sen cometer erros.",
      "content": "### Facturar ao resto do mundo\n\nCando traballas con países que non pertencen á Unión Europea (ex. Estados Unidos, México, Reino Unido tralo Brexit, Suíza), as normas cambian.\n\n**1. Venda de Servizos a Profesionais ou Empresas:**\nSe prestas un servizo (deseño, programación, consultoría) a unha empresa extracomunitaria, a factura emítese **sen IVE**. Isto considérase unha exportación de servizos. O servizo 'localízase' no país do destinatario.\n\n**2. Venda de Bens Físicos:**\nSe vendes un ben físico e o envías a Nova York, tamén vai **sen IVE**, pero terás que tramitar o DUA de exportación na aduana.\n\n**A Trampa do Modelo 303:**\nMoitos autónomos pensan: *'Como a factura ao meu cliente de EE.UU. vai sen IVE, non teño que metela no trimestre do Modelo 303'*. **ERRO GRAVE!**\nDebes incluír absolutamente todas as túas vendas extracomunitarias nos recadros específicos de 'Exportacións' do teu Modelo 303. Así xustificas ante Facenda por que tes ingresos sen ter que liquidar IVE (ao estares exento por lei).\n\n**En AUTOGEST:**\nSeleccionando o tipo de cliente 'Fóra da UE / Exportación', o programa elimina o IVE e agrupa de xeito automático ese importe no recadro de exportacións da túa estimación do Modelo 303."
    },
    {
      "id": "fisc-intl-divisas",
      "title": "Facturación en Moeda Estranxeira",
      "category": "app",
      "tags": [
        "Divisas",
        "Moneda",
        "Dólares",
        "Libras",
        "Internacional"
      ],
      "summary": "Tipos de cambio oficiais e diferenzas de cambio no IRPF.",
      "content": "### Traballar en Dólares, Libras ou Iens\n\nSe tes clientes internacionais, é moi habitual que che pidan que a factura estea na súa moeda local, por exemplo, Dólares Estadounidenses (USD).\n\n**A Regra de Facenda sobre o Contravalor en Euros:**\nPodes emitir e enviar ao teu cliente unha factura na moeda que queiras. Non obstante, para a túa contabilidade e os teus impostos en España (onde pagas en Euros), cómpre fixar un tipo de cambio.\n\nA normativa esixe que empregues o **tipo de cambio vendedor fixado polo Banco de España** correspondente á data de devengo (a data na que realizaches o servizo ou enviaches o produto).\n\n**Boas Prácticas recomendadas:**\n1.  Engade unha nota ao pé da túa factura indicando o equivalente en Euros. (Ex: *'Contravalor total para efectos fiscais: 1.150,00 EUR'*).\n2.  Se a factura é en Dólares, rexístraa na túa contabilidade (en AUTOGEST) usando o **equivalente en Euros** o día en que emites a factura. Se cando o cliente che paga o cambio de divisa variou (ex. o dólar baixou e recibes menos euros no teu banco), esa diferenza contabilizarase ao final do ano como un 'gasto por diferenzas negativas de cambio' (ou ingreso se é ao teu favor)."
    },
    {
      "id": "master-vehiculos",
      "title": "Dedución de Vehículos de Empresa",
      "category": "ahorro",
      "tags": [
        "Vehículos",
        "Afectación",
        "Gasolina",
        "IRPF",
        "IVE"
      ],
      "summary": "Como afecta o teu coche de empresa aos impostos e que podes deducir.",
      "content": "### Vehículos e Afectación Fiscal\n\nFacenda é moi estrita cos vehículos. Por norma xeral, para autónomos (IRPF), un turismo **non é deducible** a menos que estea afecto ao 100% á actividade (como taxistas ou transportistas).\n\n**No caso do IVE (Modelo 303):**\nA lei permite unha presunción de afectación do **50%** para turismos comerciais, o que significa que podes deducir a metade do IVE da compra do coche, do combustible, peaxes e taller.\n\n**En AUTOGEST:**\nAo dar de alta un vehículo no Máster de Vehículos, poderás especificar a súa % de afectación. Cando engadas un gasto de gasolina e o vincules a ese vehículo, a app calculará automaticamente a cota deducible exacta."
    },
    {
      "id": "master-inmuebles",
      "title": "Dedución de Subministracións (Vivenda/Oficina)",
      "category": "ahorro",
      "tags": [
        "Inmobles",
        "Subministracións",
        "Vivenda",
        "Luz",
        "Internet"
      ],
      "summary": "Aprende a deducir a luz, auga e internet se traballas desde a casa.",
      "content": "### Traballar desde a casa\n\nSe notificaches a Facenda (Modelo 036/037) que usas unha parte da túa vivenda habitual para traballar, tes dereito a deducir unha parte das subministracións (luz, auga, gas, internet).\n\n**A fórmula legal de Facenda:**\nAplícase un **30% de dedución** sobre a proporción dos metros cadrados afectos.\n*Exemplo:* Se a túa casa ten 100m² e o teu despacho 20m² (20% da casa), poderás deducir o 30% dese 20%. É dicir, o **6%** do total da factura da luz.\n\n**En AUTOGEST:**\nRexistra o teu inmoble no Máster de Inmobles, indicando os metros totais e os afectos. Cando rexistres unha factura de luz, vincúlaa ao inmoble e o sistema extraera automaticamente só a fracción legalmente deducible."
    },
    {
      "id": "master-empleados",
      "title": "Gastos de Persoal e Nóminas",
      "category": "fiscal",
      "tags": [
        "Empregados",
        "Nóminas",
        "IRPF",
        "Seguridade Social"
      ],
      "summary": "Xestión dos custos laborais e obrigacións fiscais.",
      "content": "### Obrigacións ao contratar persoal\n\nContratar persoal implica dúas grandes saídas de diñeiro mensual que debes rexistrar na túa contabilidade:\n\n1.  **Nómina Líquida:** O que lle ingresas ao traballador no banco.\n2.  **Seguros Sociais:** A cota que pagas á Seguridade Social (adoita ser un ~30% extra sobre o salario bruto).\n\nAdemais, convérteste en recadador de impostos: cada mes retés unha parte de IRPF na nómina do empregado, que logo deberás ingresar a Facenda trimestralmente mediante o **Modelo 111**.\n\n**En AUTOGEST:**\nDá de alta os teus traballadores no Máster de Empregados. Ao rexistrar as nóminas, a ferramenta separará o gasto deducible das retencións a liquidar."
    },
    {
      "id": "jurisdiccion-territorial",
      "title": "Facendas Forais vs AEAT",
      "category": "fiscal",
      "tags": [
        "Facenda",
        "Navarra",
        "País Vasco",
        "AEAT",
        "Foral"
      ],
      "summary": "Diferenzas clave ao tributar en réxime común ou foral.",
      "content": "### Réxime Común vs Foral\n\nEn España existen diferentes normativas fiscais dependendo do teu territorio fiscal. A meirande parte do territorio tributa baixo a **AEAT (Axencia Estatal de Administración Tributaria)**, mais País Vasco e Navarra teñen as súas propias Facendas Forais.\n\n**Diferenzas principais:**\n*   **Tipos de IRPF e Tramos:** Os tramos autonómicos e os mínimos persoais varían.\n*   **Modelos de Impostos:** Aínda que o IVE é moi semellante (ex. Modelo 303 vs Modelo F69), os prazos e plataformas de presentación mudan.\n*   **TicketBAI / Batuz:** Se tributas nas Facendas Forais do País Vasco, estás obrigado a usar sistemas de facturación electrónica cifrada (TicketBAI).\n\n**En AUTOGEST:**\nSelecciona a túa Xurisdición Territorial na Configuración para adaptar os cálculos á túa normativa local."
    },
    {
      "id": "dashboard-crm",
      "title": "Xestión de Clientes (CRM) e Fiscalidade",
      "category": "app",
      "tags": [
        "CRM",
        "Clientes",
        "VIES",
        "Fiscal"
      ],
      "summary": "Por que é crucial configurar ben o tipo fiscal de cada cliente.",
      "content": "### O Tipo Fiscal do Cliente\n\nNon todas as facturas levan IVE. Dependendo de onde estea o teu cliente e quen sexa, as regras cambian notablemente.\n\nNo **CRM de AUTOGEST**, ao crear un cliente debes especificar a súa tipoloxía:\n*   **Nacional (España):** Aplicarase o IVE e IRPF estándar.\n*   **Unión Europea (B2B):** Se dispón de NIF intracomunitario (no censo VIES), a factura emítese sen IVE (Inversión do Suxeito Pasivo) e inclúese no Modelo 349.\n*   **Exportación (Fóra da UE):** Facturas exentas de IVE.\n\n**En AUTOGEST:**\nAo seleccionar o cliente no editor, o sistema axustará os impostos e as cláusulas legais correspondentes."
    },
    {
      "id": "dashboard-contratos",
      "title": "Control de Proxectos e Contratos",
      "category": "app",
      "tags": [
        "Proxectos",
        "Contratos",
        "Rendibilidade",
        "Orzamentos"
      ],
      "summary": "Agrupa orzamentos e facturas para medir a rendibilidade real dun traballo.",
      "content": "### Seguimento de Proxectos Comerciais\n\nNo negocio, emitir unha factura é só o último paso. O éxito require supervisar acordos, fitos e prazos de cobramento.\n\n**Métricas Clave:**\n*   **Desvío de Orzamento:** Compara os orzamentos emitidos co facturado final.\n*   **Estado de Cobramento:** Asegura o cumprimento dos vencementos.\n*   **Marxe Real:** Vincula compras e subcontratas específicas ao proxecto.\n\n**En AUTOGEST:**\nO módulo de Contratos e Proxectos permite xestionar todas as pezas baixo un mesmo expediente para medir a rendibilidade en tempo real."
    },
    {
      "id": "ventas-inventario",
      "title": "Venda de Bens e Recargo de Equivalencia",
      "category": "fiscal",
      "tags": [
        "Vendas",
        "Bens",
        "Recargo Equivalencia",
        "IVE"
      ],
      "summary": "Diferenzas fiscais ao vender bens físicos no canto de servizos.",
      "content": "### Venda de Mercadorías vs Servizos\n\nVender bens físicos ten implicacións contables propias:\n\n*   **Existencias:** Computan como compras de mercadorías para revenda.\n*   **Recargo de Equivalencia:** Réxime especial para comerciantes polo miúdo autónomos. Pagas unha porcentaxe extra nas compras e non presentas o Modelo 303.\n*   **Sen Retención de IRPF:** A venda de bens a outras empresas non leva retención de IRPF.\n\n**En AUTOGEST:**\nActiva Vendas e Inventario na Configuración para xestionar o teu catálogo de produtos con facilidade."
    },
    {
      "id": "servicios-profesionales",
      "title": "Servizos Profesionais e Retencións",
      "category": "fiscal",
      "tags": [
        "Servizos",
        "IRPF",
        "Retencións",
        "Profesionais"
      ],
      "summary": "Como aplicar o IRPF nas túas facturas se prestas servizos.",
      "content": "### Actividades Profesionais e Retencións\n\nOs autónomos que prestan servizos técnicos ou intelectuais deben aplicar retención de IRPF ao facturar a empresas ou outros profesionais en España.\n\n**Tipos de Retención:**\n*   **Xeral (15%):** Aplicable como norma xeral.\n*   **Reducida (7%):** Aplicable no ano de alta e nos dous seguintes para novos profesionais.\n*   **Particulares (B2C):** Non se aplica retención nas facturas a particulares.\n\n**Exención do Modelo 130:**\nSe máis do 70% da túa facturación leva retención, podes quedar liberado de presentar o Modelo 130.\n\n**En AUTOGEST:**\nIndica a túa retención habitual en Axustes e aplicarase directamente a cada factura."
    },
    {
      "id": "discapacidad-info",
      "title": "Bonificacións por Discapacidade",
      "category": "ahorro",
      "tags": [
        "Discapacidade",
        "Bonificacións",
        "Seguridade Social",
        "IRPF"
      ],
      "summary": "Vantaxes fiscais e laborais para autónomos con discapacidade.",
      "content": "### Discapacidade Recoñecida\n\nOs profesionais autónomos cun grao de discapacidade **igual ou superior ao 33%** contan con incentivos fiscais e reducións de cotas.\n\n**Vantaxes Principais:**\n*   **Cota Reducida á Seguridade Social:** Ampliación da tarifa reducida de autónomos ata 24-36 meses.\n*   **Incremento do Mínimo Persoal en IRPF:** Aumenta en 3.000 € (discapacidade ≥ 33%) ou 9.000 € (≥ 65% ou axuda de terceiros).\n*   **Dedución por Traballador Activo:** Redución directa sobre o rendemento do traballo.\n\n**En AUTOGEST:**\nActiva a opción de discapacidade no teu Perfil Fiscal para axustar as deducións e previsións da Renda anual."
    },
    {
      "id": "fiscal-erd",
      "title": "Entidades de Reducida Dimensión (ERD)",
      "category": "ahorro",
      "tags": [
        "Sociedades",
        "ERD",
        "Amortización Acelerada",
        "IRPF"
      ],
      "summary": "Beneficios fiscais para pemes que facturan menos de 10 millóns de euros.",
      "content": "### Que é unha ERD?\n\nSe o volume de negocio da túa actividade no ano anterior foi **inferior a 10 millóns de euros**, considéraste Entidade de Reducida Dimensión (ERD).\n\n**Incentivos Fiscais Principais:**\n1.  **Liberdade de Amortización:** Se creas emprego, podes amortizar nun só ano o investimento en bens novos.\n2.  **Amortización Acelerada:** Podes multiplicar por 2 o coeficiente máximo oficial para reducir o beneficio suxeito a impostos.\n3.  **Reserva de Nivelación (Só SL):** Permite reducir a base impoñible ata un 10% vinculada a posibles perdas en 5 anos.\n\n**En AUTOGEST:**\nNo Simulador Fiscal, ao activar as opcións ERD, calcularanse os plans de amortización acelerada dos teus activos."
    },
    {
      "id": "regla-prorrata",
      "title": "A Regra da Prorrata de IVE",
      "category": "fiscal",
      "tags": [
        "Prorrata",
        "IVE",
        "Gastos Comúns",
        "Actividade Mixta"
      ],
      "summary": "Como deducir o IVE cando tes actividades con e sen IVE.",
      "content": "### Actividades Mixtas e a Prorrata\n\nSe realizas dúas actividades (ex. médico [Exento de IVE] e asesor para aseguradoras [Suxeito a IVE]), aplícase a **Regra da Prorrata**.\n\nAo xerar ingresos con e sen IVE, Facenda non permite deducir o 100% do IVE soportado nos gastos compartidos.\n\n**Como funciona?**\n*   Gastos exclusivos da actividade con IVE: 100% deducibles.\n*   Gastos exclusivos da actividade exenta: 0% deducibles.\n*   **Gastos comúns (internet, alugueiro, ordenador):** Aplícase a porcentaxe que representan as vendas con IVE sobre o total facturado.\n\n*Exemplo:* Se o 40% do facturado leva IVE, deduces o 40% do IVE do teléfono.\n\n**En AUTOGEST:**\nO sistema calcula a proporción exacta para axustar o IVE deducible no teu Modelo 303."
    },
    {
      "id": "actividad-exenta-iva",
      "title": "Actividades Exentas de IVE (Art. 20)",
      "category": "fiscal",
      "tags": [
        "Exención",
        "IVE",
        "Artigo 20",
        "Sanidade",
        "Educación"
      ],
      "summary": "Que implica non cobrar IVE e como afecta ás túas deducións.",
      "content": "### O Artigo 20 do IVE\n\nA Lei do IVE exime determinadas actividades esenciais:\n*   Servizos sanitarios (médicos, odontólogos, psicólogos sanitarios).\n*   Servizos de educación e clases particulares regradas.\n*   Asistencia social e seguros.\n\n**O Impacto nos teus Gastos:**\nNon cobras IVE aos teus clientes, pero **tampouco podes deducir o IVE** das túas compras de negocio.\n\nO IVE soportado convértese en maior gasto deducible en IRPF, mais non se liquida a través do Modelo 303."
    },
    {
      "id": "fiscal-ric",
      "title": "Reserva para Investimentos en Canarias (RIC)",
      "category": "ahorro",
      "tags": [
        "Canarias",
        "RIC",
        "ZEC",
        "Investimento"
      ],
      "summary": "Incentivos fiscais de gran alcance para residentes en Canarias.",
      "content": "### A Reserva para Investimentos en Canarias (RIC)\n\nO Réxime Económico e Fiscal (REF) de Canarias ofrece unha das figuras fiscais máis potentes: a **RIC**.\n\n**En que consiste?**\nPermite a autónomos e sociedades reducir a base impoñible de IRPF ou Sociedades **ata nun 90%** dos beneficios non distribuídos.\n\n**O Compromiso:**\nEse importe debe dotarse á reserva e **investirse** nun prazo de 3 anos no desenvolvemento económico insular.\n\n**En AUTOGEST:**\nSe configuras a túa xurisdición en Canarias, disporás de cálculo específico para optimizar a dotación da RIC."
    },
    {
      "id": "help-ayudas-oportunidades",
      "title": "Caixa de Oportunidades e Subvencións (Zero-Knowledge)",
      "category": "app",
      "tags": [
        "app",
        "axudas",
        "subvencións",
        "kit digital",
        "privacidade",
        "zero-knowledge"
      ],
      "summary": "Como funciona o emparellamento local de subvencións e axudas públicas con privacidade absoluta.",
      "content": "A **Caixa de Oportunidades Fiscais e Subvencións** de AUTOGEST avísate de convocatorias públicas vixentes (Kit Dixital, bonificacións de contratación, deducións I+D ou axudas autonómicas) compatibles co teu negocio.\n\n###  Privacidade Absoluta (Zero-Knowledge)\nA diferenza doutros servizos na nube que recompilan os teus datos financeiros:\n* **Descarga anónima:** A app descarga pasivamente o catálogo público oficial (`ayudas.json`).\n* **Matching 100% no teu dispositivo:** O motor Javascript avalía localmente as regras contra a túa base de datos (territorio fiscal, epígrafes IAE, facturación real e empregados).\n* **Sen fugas de datos:** Nin o teu NIF, nin as túas facturas nin as túas contas bancarias saen xamais deste dispositivo.\n\n###  Accións Dispoñibles\n* **Ver Convocatoria Oficial:** Accede directamente á Sede Electrónica oficial ou ao DOG/BOE para iniciar a túa solicitude.\n* **Favoritas e Xestión:** Marca axudas con estrela para telas presentes ou descártaas se non che interesan."
    },
    {
      "id": "contrato-prestamo-socio-sociedad",
      "title": "Contrato de Préstamo Socio - Sociedade (Art. 18 LIS)",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "LIS",
        "Modelo 600",
        "Modelo 123"
      ],
      "summary": "Regulación de préstamos entre socios e SL con tipo de xuro de mercado, Modelo 123 e Modelo 600.",
      "content": "### Que é o Contrato de Préstamo Socio - Sociedade?\nÉ o documento xurídico que formaliza a entrega de capital entre un socio e a súa sociedade mercantil como operación vinculada consonte o **artigo 18 da Lei do Imposto sobre Sociedades (LIS)**.\n\n### Requisitos Legais e Fiscais:\n1. **Tipo de Xuro de Mercado**: Debe fixarse consonte o xuro legal do diñeiro vixente.\n2. **Cadro de Amortización**: Establece prazos e cotas mensuais polo sistema francés.\n3. **Modelo 600**: Presentación obrigatoria en 30 días na Axencia Tributaria de Galicia (operación exenta) para data fehaciente.\n4. **Modelo 123 (Retención do 19%)**: Retención trimestral sobre os xuros aboados ao socio.",
      "action": {
        "text": "Abrir Redactor de Contratos",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-arrendamiento-socio-sl",
      "title": "Arrendamento de Inmoble Socio a Sociedade",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "Alquiler",
        "Modelo 115",
        "Modelo 180"
      ],
      "summary": "Contrato de aluguer de local ou oficina do socio á SL con retención do 19% e Modelo 115.",
      "content": "### Que é o Arrendamento Socio - Sociedade?\nContrato polo que o socio cede en aluguer un inmoble propio á súa empresa para a actividade económica.\n\n### Puntos Fiscais:\n* **Prezo de Mercado**: Obrigatorio valorar a prezo real de mercado.\n* **Retención do 19%**: A empresa retén o 19% mensual e preséntao no **Modelo 115**.",
      "action": {
        "text": "Redactar Contrato de Aluguer",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-servicios-socio-sl",
      "title": "Prestación de Servizos Socio - SL",
      "category": "contratos",
      "tags": [
        "Vinculadas",
        "Servicios",
        "Precios de Transferencia",
        "IRPF"
      ],
      "summary": "Soporte probatorio documental dos honorarios profesionais do socio para xustificar operacións vinculadas ante Facenda (art. 18 LIS).",
      "content": "### Por que formalizar os servizos do socio?\nXustifica ante Facenda que os honorarios cobrados corresponden a **servizos reais a prezo de mercado** (art. 18 LIS).",
      "action": {
        "text": "Xerar Contrato de Servizos",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-retribucion-flexible",
      "title": "Acordo de Retribución Flexible (Art. 42.3 LIRPF)",
      "category": "contratos",
      "tags": [
        "Laboral",
        "Nómina",
        "IRPF",
        "Exenciones",
        "Art. 42 LIRPF"
      ],
      "summary": "Optimización fiscal de nómina con seguro médico, gardaría e vales restaurante exentos de IRPF.",
      "content": "### Que é a Retribución Flexible?\nSubstitúe ata o **30% do salario bruto** por conceptos en especie exentos de IRPF consonte o **art. 42.3 LIRPF**.\n\n### Conceptos Exentos:\n* **Seguro Médico**: Ata **500 €/ano** por membro familiar.\n* **Gardaría Infantil**: 100% exenta sen límite.\n* **Vales Comida**: Ata **11 €/día laborable**.\n* **Transporte Público**: Ata **1.500 €/ano**.",
      "action": {
        "text": "Simular Retribución Flexible",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-nda-confidencialidad",
      "title": "Acordo de Confidencialidade e Non Competencia (NDA)",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "NDA",
        "Secretos Empresariales",
        "Protección"
      ],
      "summary": "Protección de segredos empresariais, know-how e carteira de clientes con cláusula penal.",
      "content": "### Que é un Acordo NDA?\nProtexe información confidencial e estratexia comercial ao abeiro da **Lei 1/2019 de Segredos Empresariais**.",
      "action": {
        "text": "Redactar Acordo NDA",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-vivienda",
      "title": "Arrendamento de Vivenda Habitual / Tempada",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "LAU",
        "Alquiler",
        "Fianza"
      ],
      "summary": "Contrato consonte a Lei de Arrendamentos Urbanos (LAU) con depósito de fianza obrigatorio.",
      "content": "### Marco Xurídico LAU\nRegulado pola **Lei 29/1994 (LAU)** co depósito preceptivo de fianza no organismo autonómico correspondente.",
      "action": {
        "text": "Redactar Contrato de Vivenda",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-alquiler-despacho-opcion-compra",
      "title": "Arrendamento de Despacho con Opción a Compra",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "Opción Compra",
        "Inversión",
        "Modelo 115"
      ],
      "summary": "Aluguer de local con prima de opción, desconto de rendas e dereito preferente de compra.",
      "content": "### Opción de Compra\nCombina o aluguer con dereito preferente de adquisición deducindo as mensualidades pagadas.",
      "action": {
        "text": "Redactar Opción de Compra",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-comodato-cesion-espacio",
      "title": "Cesión Gratuíta de Uso / Comodato de Espazo",
      "category": "contratos",
      "tags": [
        "Inmobiliario",
        "Comodato",
        "AEAT",
        "Gratuito"
      ],
      "summary": "Xustificación fehaciente ante a AEAT do uso de oficina ou local sen aluguer presunto nin IVE.",
      "content": "### Comodato de Espazo (Código Civil)\nPermite xustificar a sede fiscal sen crear contratos de aluguer simulados nin tributación ficticia.",
      "action": {
        "text": "Redactar Contrato de Comodato",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-prestacion-servicios-obra",
      "title": "Prestación de Servizos / SLA / Obra e Servizo",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Servicios",
        "SLA",
        "Hitos",
        "Penalizaciones"
      ],
      "summary": "Definición de fitos, anticipos, penalizacións por demora e propiedade intelectual.",
      "content": "### Contrato Mercantil de Servizos\nAcordo para proxectos profesionais con calendario de pagamentos, anticipos e garantías de entrega.",
      "action": {
        "text": "Redactar Contrato de Servizos",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-reconocimiento-deuda",
      "title": "Recoñecemento de Débeda e Plan de Pagamentos",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Deuda",
        "Insolvencias",
        "Prescripción"
      ],
      "summary": "Interrupción de prescrición (art. 1973 CC), cotas fraccionadas e dedución fiscal por insolvencia.",
      "content": "### Xustificación de Débeda Comercial\nInterrompe a prescrición legal da débeda e serve de proba ante Facenda para a dedución por créditos incobrables.",
      "action": {
        "text": "Redactar Recoñecemento de Débeda",
        "view": "contratos"
      }
    },
    {
      "id": "contrato-plantilla-libre",
      "title": "Modelo Libre de Contrato Profesional",
      "category": "contratos",
      "tags": [
        "Mercantil",
        "Personalizable",
        "Cláusulas"
      ],
      "summary": "Estrutura legal canónica completa lista para personalizar con calquera pacto.",
      "content": "### Estrutura Canónica\nComparecencia, expositivo, cláusulas libres e xurisdición competente para calquera acordo comercial.",
      "action": {
        "text": "Crear Contrato Libre",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-prestamo-frances",
      "title": "Cadro de Amortización por Sistema Francés",
      "category": "contratos",
      "tags": [
        "Financiero",
        "Amortización",
        "Préstamo",
        "Intereses"
      ],
      "summary": "Cálculo de cotas constantes e desglose de capital amortizado e xuros deducibles.",
      "content": "### Sistema Francés de Préstamo\nCotas mensuais fixas con discriminación de xuros deducibles no Imposto de Sociedades.",
      "action": {
        "text": "Calcular Cadro de Amortización",
        "view": "contratos"
      }
    },
    {
      "id": "simulador-retribucion-flexible",
      "title": "Simulador de Retribución en Especie e IRPF",
      "category": "contratos",
      "tags": [
        "Financiero",
        "Nómina",
        "IRPF",
        "Exenciones"
      ],
      "summary": "Cálculo do aforro en IRPF e aumento do salario neto con conceptos exentos.",
      "content": "### Simulador de Nómina\nCalcula o aforro fiscal en IRPF respectando o límite do 30% en retribución en especie.",
      "action": {
        "text": "Abrir Simulador de Nómina",
        "view": "contratos"
      }
    },
    {
      "id": "crm-sepa-mandato",
      "title": "Domiciliación Bancaria e Mandato SEPA",
      "category": "facturacion",
      "tags": [
        "SEPA",
        "Cobros",
        "Bancos",
        "Mandato"
      ],
      "summary": "Requisitos legais do mandato SEPA B2B e Core para cobrar recibos bancarios a clientes.",
      "content": "### Mandato SEPA\nAutorización asinada polo cliente para emitir recibos bancarios directos contra o seu IBAN.",
      "action": {
        "text": "Ver Clientes no CRM",
        "view": "crm"
      }
    },
    {
      "id": "editor-gastos-suplidos",
      "title": "Gastos Supridos en Facturación",
      "category": "facturacion",
      "tags": [
        "Suplidos",
        "Facturas",
        "IVA",
        "Exento"
      ],
      "summary": "Como facturar pagamentos realizados en nome do cliente sen aplicar IVE nin retención.",
      "content": "### Gastos Supridos\nPagamentos realizados en nome do cliente (taxas, rexistros) sen marxe comercial e exentos de IVE e IRPF.",
      "action": {
        "text": "Crear Nova Factura",
        "view": "editor"
      }
    },
    {
      "id": "modelo-100-renta",
      "title": "Modelo 100 (IRPF · Declaración da Renda)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Renda",
        "Modelo 100",
        "AEAT",
        "Anual"
      ],
      "summary": "Declaración anual do IRPF que liquida os rendementos do traballo, capital e actividades fronte ás retencións practicadas.",
      "content": "### Que é o Modelo 100 da Renda?\nO **Modelo 100** é o documento oficial mediante o cal os contribuíntes liquidan anualmente o **Imposto sobre a Renda das Persoas Físicas (IRPF)** ante a Axencia Tributaria.\n\n### Estrutura da Liquidación:\n1. **Rendementos do Traballo**: Salarios, pensións públicas de xubilación e plans de pensións privados rescatados.\n2. **Gastos Deducibles (Art. 19 LIRPF)**: Seguridade Social, colexios preceptivos e gastos xerais sen xustificar (2.000 €).\n3. **Redución por Rendementos do Traballo (Art. 20 LIRPF)**: Desgravación para rendas netas inferiores a 19.747,50 €.\n4. **Mínimo do Contribuínte e Familiar**: Parte exenta para necesidades básicas (Xeral: 5.550 €; >65 anos: 6.700 €; >75 anos: 8.100 €).\n5. **Cota Íntegra**: Aplicación da escala progresiva combinada.\n6. **Deducións en Cota**: Doazóns (80% / 40%), vivenda habitual pre-2013 e deducións autonómicas.\n7. **Resultado Final**: Se as retencións superan a cota líquida, resulta **a devolver por Facenda**. Se foron insuficientes, resulta **a ingresar**.",
      "action": {
        "text": "Abrir Simulador de Renda 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "renta-pension-jubilacion",
      "title": "Tributación das Pensións de Xubilación",
      "category": "fiscal",
      "tags": [
        "Pensión",
        "Xubilados",
        "IRPF",
        "Seguridade Social",
        "Retencións"
      ],
      "summary": "Cualificación da pensión como rendemento do traballo, límites para a obriga de declarar e retencións.",
      "content": "### Como tributa a pensión de xubilación?\nPara a Axencia Tributaria, a pensión pública de xubilación é considerada a todos os efectos un **Rendemento Íntegro do Traballo**, igual ca unha nómina.\n\n### Obriga de Declarar:\n*   **Un só pagador**: O límite que obriga a declarar é de **22.000 € anuais**.\n*   **Dous ou máis pagadores**: Se cobras a pensión e ademais rescatas un plan privado que supere 1.500 €, o límite baixa a **15.876 € anuais**.",
      "action": {
        "text": "Calcular Previsión de Renda 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "beneficios-fiscales-mayores-65",
      "title": "Vantaxes Fiscais para Maiores de 65 e 75 Anos",
      "category": "fiscal",
      "tags": [
        "Xubilados",
        "Maiores 65",
        "Vivenda Habitual",
        "Renda Vitalicia",
        "Exencións"
      ],
      "summary": "Mínimo persoal incrementado, exención por venda de vivenda habitual e rendas vitalicias.",
      "content": "### Beneficios no IRPF para maiores de 65 anos:\n1. **Mínimo Persoal Incrementado**: A partir de 65 anos sobe a **6.700 €** e a partir de 75 anos a **8.100 €**.\n2. **Venda de Vivenda Habitual (Art. 38.3 LIRPF)**: A ganancia está 100% exenta sen obriga de reinvestir.\n3. **Renda Vitalicia**: Venda doutros bens exenta ata **240.000 €** se se constitúe unha renda vitalicia antes de 6 meses.",
      "action": {
        "text": "Ver Beneficios Fiscais",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gastos-salud-dependencia",
      "title": "Deducións por Saúde, Farmacia e Dependencia",
      "category": "gastos",
      "tags": [
        "Saúde",
        "Farmacia",
        "Dependencia",
        "Discapacidade",
        "Deducións Autonómicas"
      ],
      "summary": "Gastos sanitarios deducibles, deducións autonómicas por óptica/dental e mínimos por dependencia.",
      "content": "### Gastos de Saúde e Desgravación:\nNo IRPF existen deducións autonómicas directas por tratamentos médicos, dentais, coidado de persoas dependentes no fogar e mínimos incrementados por discapacidade.",
      "action": {
        "text": "Rexistrar Gasto de Saúde 💊",
        "view": "gastos"
      }
    },
    {
      "id": "presupuesto-familiar-hogar",
      "title": "Orzamento Familiar e Xestión do Aforro",
      "category": "finanzas",
      "tags": [
        "Fogar",
        "Orzamento",
        "Aforro",
        "Finanzas Persoais",
        "Fondo Emerxencia"
      ],
      "summary": "Método 50/30/20, fondo de emerxencia e control de recibos periódicos do fogar.",
      "content": "### Xestión do Orzamento Doméstico:\n*   **Método 50/30/20**: 50% necesidades básicas, 30% ocio e 20% aforro fixo.\n*   **Fondo de Emerxencia**: Conservar entre 3 e 6 meses de gastos fixos para imprevistos.",
      "action": {
        "text": "Ir ao Panel Principal 🏠",
        "view": "dashboard"
      }
    },
    {
      "id": "deduccion-donaciones-ong",
      "title": "Dedución por Doazóns a ONGs e Mecenado",
      "category": "fiscal",
      "tags": [
        "Doazóns",
        "ONG",
        "Lei 49/2002",
        "IRPF",
        "Mecenado"
      ],
      "summary": "Desgravación directa do 80% nos primeiros 250 € e do 40% no resto segundo a Lei 49/2002.",
      "content": "### Como desgravan as doazóns?\n*   **Primeiros 250 €**: Desgravación directa do **80%** en cota.\n*   **Resto**: Desgrava ao **40%** (ou **45%** se se manteñen achegas durante 3 anos).",
      "action": {
        "text": "Simular Doazóns en Renda 🧮",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "deduccion-vivienda-habitual",
      "title": "Dedución por Vivenda Habitual e Aluguer",
      "category": "fiscal",
      "tags": [
        "Vivenda",
        "Hipoteca",
        "Aluguer",
        "IRPF",
        "Dedución"
      ],
      "summary": "Réxime transitorio para hipotecas pre-2013 e deducións autonómicas de aluguer.",
      "content": "### Dedución por Vivenda:\n*   **Hipotecas pre-2013**: Dedución do **15%** ata 9.040 € de base máxima (aforro de 1.356 €/ano).\n*   **Aluguer**: Deducións autonómicas directas para inquilinos.",
      "action": {
        "text": "Ver Beneficios Fiscais",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "minimo-familiar-descendientes",
      "title": "Mínimos Familiares por Descendentes e Fillos a Cargo",
      "category": "fiscal",
      "tags": [
        "Familia",
        "Fillos",
        "IRPF",
        "Mínimo Familiar",
        "Maternidade"
      ],
      "summary": "Importes exentos por número de fillos, menores de 3 anos e dedución por maternidade.",
      "content": "### Mínimo por Descendentes:\n*   1º fillo: 2.400 €; 2º: 2.700 €; 3º: 4.000 €; 4º e sucesivos: 4.500 €.\n*   Menores de 3 anos: +2.800 € adicionais.\n*   Maternidade: 1.200 € ao ano.",
      "action": {
        "text": "Ver Beneficios do Fogar",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "eficiencia-energetica-vivienda",
      "title": "Deducións por Obras de Eficiencia Enerxética",
      "category": "fiscal",
      "tags": [
        "Vivenda",
        "Enerxía",
        "Eficiencia",
        "IRPF",
        "Rehabilitación"
      ],
      "summary": "Deducións do 20%, 40% e 60% no IRPF por obras que reduzan o consumo enerxético.",
      "content": "### Tramos de Dedución Enerxética:\n*   **20%**: Redución do 7% da demanda térmica (máximo 1.000 €).\n*   **40%**: Redución do 30% de consumo non renovable (máximo 3.000 €).\n*   **60%**: Rehabilitación de edificios completos (ata 9.000 €).\n*   *Requisito*: Certificado enerxético previo e posterior.",
      "action": {
        "text": "Ver Beneficios do Fogar",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "gestion-saldo-inicial-patrimonio",
      "title": "Saldo Inicial, Liquidez e Patrimonio Neto",
      "category": "finanzas",
      "tags": [
        "Saldo Inicial",
        "Liquidez",
        "Patrimonio",
        "Bancos",
        "Tesouraría"
      ],
      "summary": "Configuración do saldo bancario de partida e cálculo de balance e patrimonio neto persoal.",
      "content": "### O Saldo Inicial en AUTOGEST:\nPermite reflectir a liquidez real das túas contas dende o primeiro día, actualizando automaticamente os fondos dispoñibles con cada ingreso e gasto.",
      "action": {
        "text": "Ver Patrimonio e Balance",
        "view": "patrimonio"
      }
    },
    {
      "id": "libros-registro-oficiales-aeat",
      "title": "Libros Rexistro Oficiais AEAT (Orde HAC/773/2019)",
      "category": "fiscal",
      "tags": [
        "AEAT",
        "Libros Rexistro",
        "HAC/773/2019",
        "Excel",
        "Inspección"
      ],
      "summary": "Formato normalizado obrigatorio dos libros rexistro de IRPF e IVE segundo a Orde HAC/773/2019 da Axencia Tributaria.",
      "content": "### Que son os Libros Rexistro Oficiais da AEAT?\nA **Orde HAC/773/2019** do Ministerio de Facenda regula o formato normalizado en folla de cálculo (Excel XLSX) que deben levar e conservar todos os contribuíntes obrigados á levanza de libros no IRPF e no IVE (autónomos, arrendadores de inmobles e profesionais).\n\n### Follas Normalizadas Obrigatorias:\n*   **Folla 1: Libro de Ingresos e Facturas Expedidas**: Recolle todas as facturas emitidas, ingresos por vendas, rendementos profesionais ou arrendamentos, con NIF do pagador, base impoñible, tipo e cota de IVE, e retencións de IRPF soportadas.\n*   **Folla 2: Libro de Gastos e Facturas Recibidas**: Detalla todas as facturas e compras recibidas, con desglose de gastos deducibles por actividade, subministracións, cotas á Seguridade Social, seguros, comunidade de propietarios e IBI, separando o IVE soportado deducible do gasto computable en IRPF.\n*   **Folla 3: Libro de Bens de Inversión e Amortizacións**: Rexistra todos os activos afectos (inmobles arrendados, reformas, maquinaria, vehículos e informática), indicando valor de adquisición, data de inicio, amortización anual do exercicio e amortización acumulada.\n\n### Validez Xurídica ante Requirimentos:\nO arquivo Excel xerado por AUTOGEST cumpre ao 100% as especificacións de deseño, codificación de tipos de factura e columnas normalizadas da AEAT. O arquivo Excel xerado por AUTOGEST axústase estritamente á estrutura de campos, codificación e columnas normalizadas da Orde HAC/773/2019, facilitando a súa exportación e presentación directa en formato electrónico ante calquera requirimento de información contable da Axencia Tributaria.",
      "action": {
        "text": "Descargar Libros Rexistro Oficiais",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "rendimientos-capital-inmobiliario",
      "title": "Rendementos do Capital Inmobiliario (Alugueres)",
      "category": "fiscal",
      "tags": [
        "Aluguer",
        "Inmobles",
        "IRPF",
        "Gastos Deducibles",
        "Amortización 3%"
      ],
      "summary": "Tributación dos ingresos por arrendamento no IRPF, gastos deducibles e cálculo da amortización legal do 3%.",
      "content": "### Que son os Rendementos do Capital Inmobiliario?\nSon os ingresos íntegros procedentes do aluguer ou cesión de bens inmobles urbanos ou rústicos (vivendas, locais comerciais, prazas de garaxe ou trasteiros), sempre que o arrendamento non se realice como actividade económica empresarial (sen empregado con contrato laboral a xornada completa).\n\n### Gastos Fiscalmente Deducibles (Art. 23 LIRPF):\nPara calcular o rendemento neto, Facenda permite restar dos ingresos brutos cobrados todos os gastos necesarios para a súa obtención:\n*   **Intereses e Gastos de Financiamento**: Intereses de hipotecas ou préstamos destinados á compra ou mellora do inmoble.\n*   **Tributos e Taxas Locais**: IBI (Imposto sobre Bens Inmobles), taxa de lixos, vaos e sumidoiros.\n*   **Gastos de Comunidade**: Cotas ordinarias e derramas da comunidade de propietarios asumidas polo arrendador.\n*   **Seguros**: Pólizas de fogar, multirrisco, responsabilidade civil e seguros de cobertura de falta de pagamento de aluguer.\n*   **Reparacións e Conservación**: Pintura, arranxo de instalacións ou substitución de elementos deteriorados (ata o límite dos ingresos íntegros do ano).\n*   **Subministracións**: Luz, auga, gas e internet abonados directamente polo arrendador.\n*   **Amortización do Inmoble (3% anual)**: Dedución pola deterioración do edificio, equivalente ao **3% sobre o maior valor** entre o custo de adquisición satisfeito (descontando o valor do solo) ou o valor catastral da construción.\n\n### Redución por Arrendamento de Vivenda Habitual:\nSe o inmoble se destina a vivenda permanente do inquilino, o rendemento neto positivo benefíciase dunha redución xeral do 50% (ou de ata o 60%-90% en zonas de mercado tensionado segundo a Lei de Vivenda).",
      "action": {
        "text": "Ver Simulador e Modelos",
        "view": "fiscal-renta"
      }
    },
    {
      "id": "paquete-gestoria-zip",
      "title": "Paquete Integral para a Xestoría (.ZIP)",
      "category": "fiscal",
      "tags": [
        "Xestoría",
        "Asesoría",
        "ZIP",
        "Exportación",
        "Auditoría"
      ],
      "summary": "Arquivo comprimido integral con Libros Oficiais AEAT, facturas en PDF, comprobantes escaneados e resumo executivo.",
      "content": "### Que inclúe o Paquete para a Xestoría de AUTOGEST?\nO exportador xera cun só clic un arquivo `.zip` exhaustivo e ordenado por carpetas para que o teu xestor ou asesor fiscal liquide os teus impostos sen chamadas nin perdas de tempo:\n\n*   **Libro Oficial AEAT (XLSX)**: Folla de cálculo normalizada na raíz coas tres follas oficiais da Orde HAC/773/2019.\n*   **Carpeta `/Facturas_e_Ingresos_PDF/`**: Todos os PDFs das facturas emitidas e ingresos do trimestre ou ano, correlativos e con numeración oficial.\n*   **Carpeta `/Gastos_y_Recibos/`**: Todas as imaxes, PDFs e comprobantes de compras, tickets de gastos, pólizas de seguros, IBI e recibos comunitarios, acompañados dunha **ficha de auditoría contable (.txt)** de cada gasto.\n*   **Resumo de Liquidación (.txt)**: Informe executivo cos cálculos previos das autoliquidacións aplicables (Modelos 303, 130, 111, 115 ou Modelo 100 da Renda).\n\n### Vantaxes:\nEvita descoidos, garante que ningún gasto deducible quede sen contabilizar e proporciona unha trazabilidade total entre cada factura e o seu soporte documental ante unha auditoría.",
      "action": {
        "text": "Exportar Paquete para Xestoría",
        "view": "fiscal-libros"
      }
    },
    {
      "id": "albaranes-entrega-firma",
      "title": "Albarás de Entrega e Sinatura Táctil",
      "category": "facturacion",
      "tags": [
        "Albará",
        "Sinatura",
        "Facturación",
        "Mercantil",
        "Legal"
      ],
      "summary": "Natureza do albará, valor probatorio da entrega e facturación agrupada sen devengo fiscal prematuro.",
      "content": "### Que é un Albará ou Nota de Entrega?\nO **albará** (ou nota de traballo) é un documento mercantil que acredita a entrega física de mercancías ou a execución efectiva dun servizo.\n\n### Diferenzas Clave coa Factura:\n*   **Sen devengo tributario**: O albará **NON xera IVE nin retención de IRPF**. Non se declara no Modelo 303 nin se anota nos Libros Rexistro Oficiais de IVE.\n*   **Serie independente**: En AUTOGEST conta coa serie `ALB-YYYY-XXX` para garantir que a correlatividade das facturas ordinarias quede intacta.\n\n### Valor Xurídico da Sinatura Táctil en Pantalla:\nEn caso de controversia ou falta de pagamento, a factura por si soa non demostra que o traballo fose entregado a satisfacción. Un albará **asinado dixitalmente en pantalla** polo cliente constitúe un valioso principio de proba por escrito segundo o artigo 812.1.2ª da Lei de Enxuizamento Civil para acreditar a recepción efectiva dos traballos en reclamacións de débeda ou procedementos monitorios, reforzando substancialmente a posición do acredor fronte a facturas emitidas unilateralmente.\n\n### Facturación Agrupada en 1 Clic:\nPodes emitir albarás diarios ou semanais a un mesmo cliente e a fin de mes agrupalos desde o Historial para xerar **unha única Factura legal consolidada**.",
      "action": {
        "text": "Crear Novo Albará",
        "view": "albaran"
      }
    },
    {
      "id": "modelo-347",
      "title": "Modelo 347 (Operacións con Terceiros > 3.005,06 €)",
      "category": "fiscal",
      "tags": [
        "347",
        "AEAT",
        "Anual",
        "Informativo",
        "Clientes",
        "Provedores"
      ],
      "summary": "Declaración anual informativa obrigatoria de clientes e provedores que superen 3.005,06 € no ano.",
      "content": "### Que é o Modelo 347?\nO **Modelo 347** é unha declaración anual informativa onde se comunican a Facenda todas as operacións comerciais realizadas cun cliente ou provedor cuxo importe acumulado no ano natural supere os **3.005,06 € (IVE incluído)**.\n\n### Regras Esenciais:\n1.  **Cruzamento de Datos Masivo**: Non esixe pago de impostos. O seu propósito é permitir á AEAT cruzar o que ti declaras vender co que o teu cliente declara comprarte.\n2.  **Desglose Trimestral de Devengo**: A información debe computarse desagregada polo trimestre en que se devengou a operación.\n3.  **Prazo Oficial**: Preséntase anualmente durante todo o mes de **febreiro**.\n\n### Operacións Excluídas do Modelo 347:\n*   Facturas con **retención de IRPF** practicada (xa declaradas nos Modelos 111 e 190).\n*   Arrendamentos suxeitos a retención (xa declarados nos Modelos 115 e 180).\n*   Operacións intracomunitarias declaradas no Modelo 349 ou exportacións fóra da UE.\n\n### O Cadre 347 no CRM de AUTOGEST:\nAUTOGEST monitoriza automaticamente a túa facturación. Se superas os 3.005,06 € cun terceiro, activa a pastilla `Mod. 347` na súa ficha comercial e ofréceche o **desglose trimestral en 1 clic**.",
      "action": {
        "text": "Ver Directorio CRM (Clientes e Provedores)",
        "view": "crm"
      }
    },
    {
      "id": "facturas-rectificativas",
      "title": "Facturas Rectificativas e Anulacións (Series R)",
      "category": "facturacion",
      "tags": [
        "Rectificativa",
        "Anulación",
        "Abono",
        "Series",
        "Lei Antifraude"
      ],
      "summary": "Como rectificar ou anular legalmente unha factura emitida sen infrinxir a Lei Antifraude.",
      "content": "### Está permitido borrar unha Factura Emitida?\n**ROTUNDAMENTE NON.** A Lei 11/2021 de Prevención da Fraude Fiscal e o RD 1007/2023 (VeriFactu) prohiben expresamente eliminar ou alterar facturas xa xeradas. Deixar ocos ou saltos correlativos pode implicar sancións de ata 50.000 €.\n\n### Como se anula ou corrixe: A Factura Rectificativa:\nCalquera modificación de base impoñible, erro en datos ou anulación por devolución debe documentarse formalmente:\n1.  **Serie Específica e Independente**: Debe emitirse baixo unha serie separada (en AUTOGEST, a serie `R-YYYY-XXX`).\n2.  **Referencia á Factura de Orixe**: É preceptivo indicar o número e data do documento orixinal rectificado.\n3.  **Causa de Rectificación**: Detallar o motivo concreto (anulación total, corrección de tipo impositivo, abono por devolución ou concurso de acredores).\n\n### Modalidades de Rectificación:\n*   **Por Diferenzas (Factura de Abono)**: Modifica a base impoñible polo importe diferencial (con signo negativo se se trata dunha minoración ou anulación total).\n*   **Por Substitución**: Substitúe integramente o contido da factura precedente fixando os datos correctos definitivos.",
      "action": {
        "text": "Ver Historial de Facturas",
        "view": "historial"
      }
    },
    {
      "id": "cnae-vs-iae",
      "title": "Código CNAE vs Epígrafe IAE: Diferenzas Clave",
      "category": "fiscal",
      "tags": [
        "CNAE",
        "IAE",
        "Censo",
        "Kit Digital",
        "Seguridade Social",
        "Facenda"
      ],
      "summary": "Diferenza entre a túa clasificación tributaria (IAE) e laboral/estatística (CNAE), fundamental para o Kit Digital.",
      "content": "### A Confusión entre CNAE e IAE\nAmbos os códigos clasifican a túa actividade económica, pero pertencen a administracións distintas con implicacións legais diferentes:\n\n### 1. Epígrafe IAE (Facenda · AEAT):\n*   **Organismo**: Axencia Estatal de Administración Tributaria (Modelos 036 / 037).\n*   **Ámbito**: Fiscal e tributario.\n*   **Efectos**: Dita se es profesional independente (con retención de IRPF en facturas a empresas) ou actividade empresarial, e se estás obrigado a presentar o Modelo 130 trimestral.\n\n### 2. Código CNAE (Seguridade Social · TGSS e INE):\n*   **Organismo**: Tesouraría Xeral da Seguridade Social e Instituto Nacional de Estatística.\n*   **Ámbito**: Laboral, estatístico e de prevención de riscos laborais.\n*   **Efectos**: Determina a tarifa de cotización por continxencias de Accidentes de Traballo e Enfermidades Profesionais (AT/EP).\n\n### Por que che piden o CNAE en axudas como o Kit Dixital?\nAs convocatorias públicas de subvencións estatais e europeas (fondos Next Generation EU, Kit Digital, ENISA, CDTI) utilizan a clasificación oficial **CNAE-2009** a 4 díxitos para delimitar os sectores de actividade subvencionables.",
      "action": {
        "text": "Ver Perfil e Ficha Censal",
        "view": "configuracion"
      }
    },
    {
      "id": "bizum-cobro-facturas",
      "title": "Cobramentos Rápidos con Bizum QR en Facturación",
      "category": "facturacion",
      "tags": [
        "Bizum",
        "QR",
        "Cobros",
        "Facturas",
        "Tesouraría"
      ],
      "summary": "Como integrar cobros instantáneos por Bizum nas túas facturas e a súa tributación fronte a Facenda.",
      "content": "### Cobro Inmediato en Facturas e Orzamentos:\nAcurtar o prazo de cobro é esencial para a túa tesouraría. En AUTOGEST podes vincular o teu teléfono comercial para ofrecer pagos directos con **Bizum**:\n*   **Código QR Dinámico en PDF**: Ao emitir ou previsualizar o documento, renderízase un QR co teléfono, importe exacto e o número de factura como concepto de pago.\n*   **Botonera de Copia Rápida**: Podes copiar os datos estruturados nun só clic para pegalos en WhatsApp ou nun correo electrónico co teu cliente.\n\n### Tratamento Fiscal dos Ingresos por Bizum:\nExiste a falsa crenza de que as transferencias inmediatas por Bizum non deixan rastro fiscal:\n1.  **Mesma consideración que unha transferencia**: Calquera cobro percibido por Bizum profesional debe facturarse e computar nos rendementos do trimestre.\n2.  **Obrigación de Notificación Bancaria**: As entidades bancarias teñen a obrigación legal de reportar á AEAT movementos periódicos ou reiterados en contas asociadas a persoas con actividade económica.",
      "action": {
        "text": "Configurar Bizum en Axustes",
        "view": "configuracion"
      }
    },
    {
      "id": "test-deducibilidad-aeat",
      "title": "Test de Deducibilidade do Gasto AEAT (LIVE e LIRPF)",
      "category": "gastos",
      "tags": [
        "Deducibilidade",
        "TEAC",
        "Gastos",
        "Inspección",
        "IRPF",
        "IVE"
      ],
      "summary": "Criterios xurisprudenciais dos tribunais tributarios para blindar a desgravación de compras e subministracións.",
      "content": "### Por que Facenda rexeita gastos nunha comprobación?\nPara que un gasto sexa admitido como deducible en IRPF ou IVE, debe superar os filtros regulados pola **Lei do IRPF (Art. 30)**, a **Lei do IVE (Art. 95)** e a doutrina consolidada do **TEAC**.\n\n### O Semáforo de Deducibilidade de AUTOGEST:\nAo rexistrar un gasto, podes pulsar o botón *«Este gasto desgrava? (Test AEAT)»* para avaliar a súa viabilidade legal:\n\n1.  **Verde (100% Deducible)**: \n    *   Gastos respaldados por factura completa ao teu nome, abonados con tarxeta ou transferencia e necesarios de forma directa para o negocio (materiais, software, cota de autónomo, seguros profesionais).\n2.  **Ámbar (Dedución Parcial Taxada por Lei)**:\n    *   **Vehículos turismo**: Presunción legal do 50% en IVE e 0% en IRPF (salvo vehículos de transporte, comerciais ou de autoescola con afectación 100%).\n    *   **Subministracións en teletraballo (vivenda habitual)**: 30% aplicado sobre a proporción de m² afectos previamente declarados no Modelo 036.\n3.  **Vermello (Alto Risco de Sanción en Inspección)**:\n    *   Gastos persoais, vestimenta non profesional, xantares en fins de semana sen xustificación comercial fehaciente ou tickets simples sen NIF.",
      "action": {
        "text": "Probar Test no Formulario de Gastos",
        "view": "gastos"
      }
    },
    {
      "id": "modelos-111-115",
      "title": "Modelos 111 e 115 (Retencións Trimestrais)",
      "category": "fiscal",
      "tags": [
        "111",
        "115",
        "Retencións",
        "Aluguer",
        "Nóminas",
        "AEAT"
      ],
      "summary": "Modelos trimestrais obrigatorios se tes empregados, contratas profesionais ou alugas oficina ou local.",
      "content": "### O Autónomo como Recadador Delegado de Facenda:\nCando pagas nóminas a empregados, contratas profesionais independentes ou abonas o aluguer do teu centro de traballo, a lei obrígache a reter unha porcentaxe da súa retribución e ingresalo na Axencia Tributaria:\n\n### 1. Modelo 111 (Nóminas e Facturas de Profesionais):\n*   **Quen debe presentalo?**: Calquera autónomo ou sociedade que pague nóminas a traballadores ou que reciba facturas de profesionais con retención de IRPF (15% ou 7%).\n*   **Que se declara?**: A suma de todas as retencións practicadas durante o trimestre.\n*   **Resumo Anual**: Modelo 190 (preséntase en xaneiro).\n\n### 2. Modelo 115 (Aluguer de Inmobles Urbanos):\n*   **Quen debe presentalo?**: Quen teña alugado un local comercial, oficina, nave ou despacho para a súa actividade.\n*   **Que se declara?**: A retención do **19%** que debes reter do prezo do aluguer mensual ao teu arrendador.\n*   **Excepcións**: Se o aluguer non supera os 900 € anuais ou se o arrendador achega certificado de exención do IAE.\n*   **Resumo Anual**: Modelo 180 (preséntase en xaneiro).\n\n### Prazos de Presentación:\nPrimeiros 20 días naturais de abril (Q1), xullo (Q2), outubro (Q3) e xaneiro (Q4). *Prazo con domiciliación bancaria: ata o día 15.*",
      "action": {
        "text": "Ver Borradores de Impostos",
        "view": "contabilidad"
      }
    },
    {
      "id": "tarifa-hora-minima-viable",
      "title": "Calculadora de Tarifa Hora Mínima Viable e Varanda de Marxe",
      "category": "fiscal",
      "tags": [
        "Tarifa Hora",
        "Pricing",
        "Custos Fixos",
        "RETA",
        "Marxe",
        "Unit Economics"
      ],
      "summary": "Como calcular o teu prezo hora mínimo real absorbendo custos fixos, IRPF e Seguridade Social, e como funciona a varanda de marxe en orzamentos.",
      "content": "### Por que a maioría dos autónomos orzamenta a perdas?\nDividir o soldo desexado entre 160 horas ao mes ignora realidades esenciais:\n1.  **Horas non facturables (35-40%)**: Só se facturan realmente 22-26 horas semanais.\n2.  **Semanas laborables reais (46 semanas)**: Descontando vacacións e festivos, só restan 46 semanas produtivas ao ano.\n3.  **Custos fixos e impostos**: A cota RETA, subministracións e a reserva de IRPF deben ser absorbidas polas horas facturables.\n\n### Os Dous Limiares Financeiros Clave:\n*   **Tarifa de Supervivencia (Break-Even)**: O mínimo para cubrir custos sen soldo persoal.\n*   **Tarifa Hora Mínima Viable**: Incorpora o teu **soldo neto mensual desexado** e a **reserva de IRPF**.\n\n### A Varanda de Marxe en AUTOGEST:\n*   **Botón [ ⏱️ + Man de Obra ]**: Insire partidas vinculadas á túa tarifa hora base.\n*   **Alerta en Vivo**: Alerta se unha partida destrúe marxe e ofrece **corrección automática en 1 clic**.",
      "action": {
        "text": "Abrir Calculadora de Tarifa Hora",
        "view": "fiscal-beneficios"
      }
    },
    {
      "id": "autonomo-vs-sociedad-sl",
      "title": "Diagnóstico Autónomo vs. Sociedade Limitada (SL / SLP)",
      "category": "fiscal",
      "tags": [
        "Autónomo",
        "SL",
        "Sociedade Limitada",
        "Transición",
        "Imposto Sociedades",
        "IRPF"
      ],
      "summary": "Criterios económicos, fiscais e mercantís para saber cando dar o salto de autónomo a sociedade sen riscos.",
      "content": "### Cando convén pasar de Autónomo a Sociedade Limitada (SL)?\nDepende da rendibilidade neta, da reinversión e da responsabilidade patrimonial:\n\n### 1. O Limiar de Rendibilidade Fiscal (40.000 € - 60.000 € de Beneficio Neto):\n*   **IRPF**: Tipo progresivo que supera o 45% nos tramos altos.\n*   **Imposto sobre Sociedades (IS · Lei 7/2024)**: En 2026, microempresas (<1M €) ao **19% / 21%**, PEME/ERD ao **24%**, xeral ao **25%** e novas entidades ao **15%**.\n*   **Regra de Ouro**: A SL aforra impostos **se se reinvisten beneficios** na actividade.\n\n### 2. Responsabilidade Patrimonial:\nNa SL a responsabilidade queda limitada ao capital social achegado.\n\n### Asistente Seguro de Evolución de AUTOGEST:\nO botón `🔄 Cambiar / Evolucionar Perfil` permite migrar a SL clonando clientes e catálogo sen alterar o histórico previo.",
      "action": {
        "text": "Ver Diagnóstico no Simulador",
        "view": "fiscal-planificador"
      }
    },
    {
      "id": "deduccion-maternidad-familias",
      "title": "Dedución por Maternidade e Familias con Fillos (Art. 81 LIRPF)",
      "category": "fiscal",
      "tags": [
        "Maternidade",
        "Familia",
        "IRPF",
        "Dedución",
        "RETA",
        "Garda-escola"
      ],
      "summary": "Dedución de ata 1.200 € anuais por fillo menor de 3 anos, gastos de gardaría e bonificacións de cota para autónomas.",
      "content": "### En que consiste a Dedución por Maternidade?\nRegulada no **Artigo 81 da Lei do IRPF**, é un beneficio fiscal directo de ata **1.200 € anuais (100 € ao mes)** por cada fillo menor de 3 anos:\n\n### Requisitos e Cobro Anticipado:\n*   Aplica a autónomas dadas de alta no RETA con actividade económica.\n*   Pódese solicitar o pagamento anticipado de 100 € mensuais (Modelo 140) ou aplicalo na Renda anual.\n\n### Gastos de Gardaría (Ata 1.000 € Adicionais):\nEngádese unha dedución extraordinaria de ata **1.000 € anuais** por pagamentos a escolas infantís autorizadas.",
      "action": {
        "text": "Ver Datos Familiares en Axustes",
        "view": "configuracion"
      }
    },
    {
      "id": "minimo-ascendientes-dependientes",
      "title": "Mínimo por Ascendentes a Cargo no IRPF (Art. 59 LIRPF)",
      "category": "fiscal",
      "tags": [
        "Ascendentes",
        "Maiores",
        "Dependencia",
        "IRPF",
        "Mínimo Familiar"
      ],
      "summary": "Requisitos de Facenda para aplicar reducións de 1.150 € a 2.550 € na Renda por pais ou avós maiores de 65 anos ou con discapacidade.",
      "content": "### Que é o Mínimo por Ascendentes?\nO **Artigo 59 da Lei do IRPF** reduce a base impoñible por convivencia con pais ou avós maiores ou dependentes:\n\n### Contías de Redución:\n*   **Maior de 65 anos (ou discapacidade ≥33%)**: **1.150 € anuais**.\n*   **Maior de 75 anos**: Súmanse 1.400 € máis, ata **2.550 € anuais**.\n\n### Requisitos:\n1.  **Convivencia**: Convivir polo menos **6 meses ao ano** co contribuínte.\n2.  **Límite de Rendas**: O ascendente non pode superar os **8.000 € anuais** de ingresos.",
      "action": {
        "text": "Ver Perfil e Familia",
        "view": "configuracion"
      }
    },
    {
      "id": "modelo-309",
      "title": "Modelo 309 (IVE Non Periódico)",
      "category": "fiscal",
      "tags": [
        "IVE",
        "RE",
        "REAGP",
        "Exentos UE"
      ],
      "summary": "Autoliquidación non periódica para operacións UE/ISP de suxeitos exentos de Modelo 303.",
      "content": "### Cando se presenta o Modelo 309?\nSe estás en **Recarga de Equivalencia**, **REAGP** ou actividade **exenta de IVE**, non presentas M303, mais debes ingresar o IVE de servizos intracomunitarios ou ISP mediante o **Modelo 309**.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-200",
      "title": "Modelo 200 (Imposto sobre Sociedades)",
      "category": "fiscal",
      "tags": [
        "Sociedades",
        "IS",
        "Lei 7/2024"
      ],
      "summary": "Declaración anual do Imposto sobre Sociedades con tipos 2026.",
      "content": "### Que é o Modelo 200?\nÉ a autoliquidación anual do IS (1 ao 25 de xullo).\n\n### Escalas 2026 (Lei 7/2024):\n*   **Microempresas (<1M €)**: **19%** ata 50.000 € e **21%** exceso.\n*   **PEME / ERD**: **24%**.\n*   **Nova Creación**: **15%**; **Xeral**: **25%**.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-202",
      "title": "Modelo 202 (Pagamentos Fraccionados IS)",
      "category": "fiscal",
      "tags": [
        "IS",
        "Sociedades",
        "202"
      ],
      "summary": "Pagamentos á conta do IS en abril, outubro e decembro.",
      "content": "### Modalidades do Modelo 202\nPresentación do **1–20 de abril, outubro e decembro**: **Art. 40.2 (18% recadro 599 último M200)** ou **Art. 40.3 (base corrida)**.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-123-193",
      "title": "Modelos 123 e 193 (Capital Mobiliario 19%)",
      "category": "fiscal",
      "tags": [
        "123",
        "193",
        "Dividendos"
      ],
      "summary": "Retencións do 19% sobre dividendos e xuros socio-sociedade.",
      "content": "### Alcance\nCando a SL reparte **dividendos** ou paga **xuros de préstamo socio-sociedade**: ingreso trimestral do **19%** no **Modelo 123** e resumo anual en xaneiro no **Modelo 193**.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-131",
      "title": "Modelo 131 (IRPF Módulos / Estimación Obxectiva)",
      "category": "fiscal",
      "tags": [
        "IRPF",
        "Módulos",
        "131"
      ],
      "summary": "Pagamento fraccionado trimestral por módulos.",
      "content": "### Cálculo do Modelo 131\nAplícase o **2%** (0 asalariados), **3%** (1) ou **4%** (2+) sobre o rendemento anual de módulos, ou **2%** sobre ingresos agrarios/pesqueiros.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-369",
      "title": "Modelo 369 (Xanela Única OSS UE)",
      "category": "fiscal",
      "tags": [
        "IVE",
        "OSS",
        "369"
      ],
      "summary": "Liquidación do IVE de vendas B2C a particulares doutros países da UE.",
      "content": "### Como funciona o OSS\nSuperados os **10.000 €/ano** en vendas B2C UE, aplícase o IVE de destino no **Modelo 369**, declarándoo informativamente no recadro `[123]` do Modelo 303.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelo-184",
      "title": "Modelo 184 (Comunidades de Bens / SC)",
      "category": "fiscal",
      "tags": [
        "CB",
        "184"
      ],
      "summary": "Informativa anual de atribución de rendas a comuneiros.",
      "content": "### Tributación dunha CB\nA CB liquida o IVE (M303) e atribúe en xaneiro mediante o **Modelo 184** o rendemento neto e retencións a cada comuneiro segundo a súa porcentaxe.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-reagp",
      "title": "REAGP (Agricultura, Gandería e Pesca)",
      "category": "fiscal",
      "tags": [
        "REAGP",
        "Agrario",
        "IVE"
      ],
      "summary": "Exención de Modelo 303 con compensación do +12% ou +10,5%.",
      "content": "### Regras clave\nExento de M303; o IVE soportado é maior gasto en IRPF. Percibes **+12%** (agrícola) ou **+10,5%** (gandeiro/pesca), e presentas Modelo 309 por servizos UE.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "colectivo-artistas",
      "title": "Colectivo Especial de Artistas (RDL 1/2023 e Lei 7/2024)",
      "category": "fiscal",
      "tags": [
        "Artistas",
        "IRPF"
      ],
      "summary": "Exoneración do M130, retención do 2% e redución do 30% por ingresos irregulares.",
      "content": "### Vantaxes Fiscais\nExención do M130 se >70% dos ingresos previos tiveron retención, retención do **2%** en contratos <1 ano e redución do **30%** sobre o exceso do **130% da media de 3 anos** (límite **150.000 €**).",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "regimen-marinos-mineria",
      "title": "Mariñeiros (ISM / RETM) e Minaría",
      "category": "fiscal",
      "tags": [
        "RETM",
        "Minaría",
        "SS"
      ],
      "summary": "Cotización RETM por grupos ao 31,5% (2026) e xubilación anticipada mineira.",
      "content": "### Regras Especiais\n*   **RETM / ISM**: Redución de base segundo grupo (1: 0%; 2A: 1/3; 2B: 50%; 3: 2/3) ao **31,5%** en 2026.\n*   **Minaría**: Coeficientes redutores da idade de xubilación (RD 2366/1984).",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "cripto-fiscalidad-fifo",
      "title": "Criptomoedas no IRPF (FIFO, Permutas e Airdrops)",
      "category": "fiscal",
      "tags": [
        "Cripto",
        "FIFO",
        "Airdrops"
      ],
      "summary": "Valoración FIFO, permutas gravables, regra dos 2 meses e airdrops.",
      "content": "### Regras clave\nMétodo **FIFO obrigatorio**, **permutas cripto-cripto** na Base do Aforro (19%–**30%**), regra antilavado de **2 meses** e **airdrops** na Base Xeral.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "juego-poker-irpf",
      "title": "Gañancias de Xogo Online e Póker (IRPF)",
      "category": "fiscal",
      "tags": [
        "Póker",
        "Xogo",
        "IRPF"
      ],
      "summary": "Saldo neto anual positivo na Base Xeral (Art. 33.5.d LIRPF).",
      "content": "### Tributación do Póker\nO saldo neto anual positivo tributa na **Base Xeral**. Se rematas en negativo, declárase **0 €** sen compensación.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "modelos-721-720",
      "title": "Modelos 721 e 720 (Bens e Cripto no Estranxeiro)",
      "category": "fiscal",
      "tags": [
        "721",
        "720",
        "Estranxeiro"
      ],
      "summary": "Informativa (>50.000 €) sobre cripto en exchanges, contas, valores e inmobles fóra de España.",
      "content": "### Limiares (1 xaneiro – 31 marzo)\n*   **Modelo 721**: Cripto fóra de España >**50.000 € a 31/12**.\n*   **Modelo 720**: Contas (31/12 ou media Q4), valores e inmobles >**50.000 €** por bloque; redeclaración por incremento >**20.000 €**.",
      "action": {
        "text": "Abrir Modelos AEAT",
        "view": "contabilidad"
      }
    },
    {
      "id": "guia-editor-documentos",
      "title": "Guía Paso a Paso: Crear Orzamentos e Facturas (Partidas, Sub-partidas e Sumatorio)",
      "category": "guia",
      "tags": ["Guía", "Editor", "Orzamentos", "Facturas", "Partidas", "Sumatorio"],
      "summary": "Domina o editor de 4 pasos para engadir partidas, capítulos con sub-partidas a distinto IVE, man de obra e revisar o sumatorio ao vivo.",
      "content": "### Como emitir calquera documento paso a paso\n1. **Elixe o tipo na pestana Datos**: Selecciona **Orzamento**, **Albará / Entrega** ou **Factura**. O CRM autocompleta NIF e enderezo do cliente nun clic.\n2. **Engade partidas ou man de obra en Partidas**: Preme **Seguinte: Partidas e Prezos**, usa **⏱️ + Man de Obra** ou **+ Catálogo**.\n3. **Desagrega con Sub-partidas**: Agrupa distintos tipos de IVE baixo un mesmo capítulo (ex. 21% material e 10% man de obra) e reordena desde **≡**.\n4. **Controla o total no Sumatorio ao vivo**: Consulta Base, IVE, IRPF e Total sen saír das partidas, alternando entre **📌 Flotante** e **📄 Ao pé**.\n5. **Configura Pagamento e garda en Resumo**: Define anticipos, IBAN ou Bizum QR.\n\n> 💡 Consello: Ao gardar unha factura sélase criptograficamente con SHA-256 (VeriFactu/SIF).",
      "action": { "text": "Abrir Editor de Documentos", "view": "editor" }
    },
    {
      "id": "guia-ciclo-presupuesto-anticipo-factura",
      "title": "Guía Paso a Paso: De Orzamento a Factura con Anticipos e Entregas a Conta",
      "category": "guia",
      "tags": ["Guía", "Orzamento", "Anticipo", "Entrega a conta", "Conversión"],
      "summary": "Cobra adiantos antes de comezar un proxecto e xera a factura final descontando automaticamente o xa aboado.",
      "content": "### Ciclo comercial completo sen desaxustes\n1. **Marca o orzamento como Aceptado**: En **Vendas → Historial**, cambia o estado a **Aceptado**.\n2. **Elixe a modalidade de anticipo**:\n* **Emitir Factura de Anticipo oficial (Recomendado fiscalmente)**: Imputa IVE/IRPF no trimestre real do cobro.\n* **Anotación de Tesouraría**: Control interno de caixa sen factura previa.\n3. **Emite a Factura Final**: Preme **Converter a Factura** e descontaranse automaticamente os anticipos rexistrados.\n\n> ⚠️ Importante: Se cobras nun trimestre distinto á entrega final, é obrigatorio emitir **Factura de Anticipo oficial**.",
      "action": { "text": "Ir a Historial de Orzamentos", "view": "historial" }
    },
    {
      "id": "guia-albaranes-firma-agrupacion",
      "title": "Guía Paso a Paso: Albarás con Sinatura Táctil e Facturación Agrupada Mensual",
      "category": "guia",
      "tags": ["Guía", "Albará", "Sinatura táctil", "Agrupar", "Lotes"],
      "summary": "Recolle a sinatura do cliente na pantalla ao entregar pedidos e fusiona varios albarás nunha única factura mensual.",
      "content": "### Da entrega presencial á factura mensual\n1. **Crea o Albará**: Preme **+ Albará** e detalla os conceptos entregados.\n2. **Recolle a sinatura táctil**: Na pestana **Resumo**, o receptor asina directamente co dedo e rexístrase o seu nome e DNI/NIF.\n3. **Marca os albarás pendentes**: En **Historial**, filtra por **Albarás** e selecciona varios do mesmo cliente.\n4. **Agrupa nunha factura**: Preme **Facturar Albarás Seleccionados**.\n\n> 💡 Consello: Agrupa varios albarás dun mesmo cliente nunha soa factura correlativa ao final do mes.",
      "action": { "text": "Crear Novo Albará", "view": "albaran" }
    },
    {
      "id": "guia-anular-corregir-factura-sif",
      "title": "Guía Paso a Paso: Como Anular ou Corrixir unha Factura Emitida (Serie R- e VeriFactu)",
      "category": "guia",
      "tags": ["Guía", "Rectificativa", "Anular", "Serie R", "SIF", "VeriFactu"],
      "summary": "Por que non se poden borrar facturas seladas e como anulalas ou corrixilas nun clic mediante Serie R-.",
      "content": "### Trazabilidade antifraude sen erros\n1. **Por que non existe Borrar en Facturas**: O RD 1007/2023 (VeriFactu/SIF) esixe cadea **SHA-256** inmutable.\n2. **Abre opcións en Historial**: Preme **⋮** na factura e escolle **Anular / Corrixir (R)**.\n3. **Anulación total ou Corrección**: A anulación nun clic emite unha rectificativa **Serie R-** negativa deixando o saldo neto en **0,00 €**.\n\n> 💡 Consello: Despois de emitir a rectificativa Serie R-, emite a nova factura ordinaria correcta.",
      "action": { "text": "Ir a Historial de Facturas", "view": "historial" }
    },
    {
      "id": "guia-recuperar-iva-impagados",
      "title": "Guía Paso a Paso: Recuperar o IVE de Facturas Impagadas (Art. 80.Catro LIVA)",
      "category": "guia",
      "tags": ["Guía", "Impagos", "Morosidade", "Art 80", "IVE", "Rectificativa"],
      "summary": "Usa o asistente automático para recuperar no Modelo 303 o IVE xa ingresado a Facenda dun cliente moroso.",
      "content": "### Non perdas tamén o IVE dun cliente que non paga\n1. **Agarda 6 meses desde o devengo**: Habilitado para pemes e autónomos.\n2. **Detección automática en Historial**: As facturas pendentes >180 días amosan o botón **Recuperar IVE (Art. 80 LIVA)**.\n3. **Xera a rectificativa**: Preme o botón para deducir o IVE no próximo **Modelo 303**.\n4. **Reclama por burofax e comunica á AEAT**: No prazo dun mes desde a rectificativa.\n\n> ⚠️ Nota: O cliente segue debendo a base impoñible; só se recupera a cota de IVE.",
      "action": { "text": "Revisar Facturas Pendentes", "view": "historial" }
    },
    {
      "id": "guia-gastos-deducibles-mixtos",
      "title": "Guía Paso a Paso: Rexistrar Gastos de Casa (30%), Vehículo (50%), Dietas e Amortizacións",
      "category": "guia",
      "tags": ["Guía", "Gastos", "Vivenda 30%", "Vehículo 50%", "Amortización"],
      "summary": "Configura os teus activos afectos en Axustes para aplicar automaticamente as regras legais de Facenda ao rexistrar compras.",
      "content": "### Maximiza deducións sen riscos\n1. **Dá de alta vivenda ou vehículo en Axustes**: Indica os m² de despacho ou vehículo (50% turismo / 100% comercial).\n2. **Rexistra o gasto**: Ao escoller **Subministracións** ou **Vehículo**, aplícanse sós os límites do 30% e 50%.\n3. **Bens >300 €**: Marca **Amortizable** para prorratear o gasto segundo táboas oficiais.\n\n> 💡 Consello: Pide sempre factura completa co teu NIF para poder deducir o IVE.",
      "action": { "text": "Ir a Xestión de Gastos", "view": "gastos" }
    },
    {
      "id": "guia-facturar-extranjero-sin-iva",
      "title": "Guía Paso a Paso: Facturar sen IVE ao Estranxeiro (UE VIES, Exportacións, Canarias e ISP)",
      "category": "guia",
      "tags": ["Guía", "IVE 0%", "VIES", "Intracomunitario", "Exportación", "Canarias", "OSS"],
      "summary": "Como emitir facturas ao 0% de IVE coa mención legal correcta ou aplicar o IVE de destino UE vía Ventanilla Única (M369).",
      "content": "### Facturación internacional sen erros\n1. **Comproba o destino do cliente**:\n* **Empresa UE (B2B VIES)**: Pon **IVE 0%**; aplica **Art. 25 LIVA** e nutre o **Modelo 349**.\n* **Particular UE (OSS M369)**: Escolle o país de destino en **Axustes Adicionais**.\n* **Fóra da UE ou Canarias/Ceuta/Melilla**: Usa **IVE 0%** e escolle a exención correspondente.\n2. **Verifica o texto legal no PDF**: Cumpre co RD 1619/2012 automaticamente.\n\n> 💡 Consello: As facturas sen IVE de Google, Meta ou Adobe rexístranse como Inversión do Suxeito Pasivo (ISP).",
      "action": { "text": "Abrir Editor e Exencións", "view": "editor" }
    },
    {
      "id": "guia-configurar-ia-escaner-tickets",
      "title": "Guía Paso a Paso: Activar Gratis o Copiloto IA e Escáner de Tícketes nun Minuto",
      "category": "guia",
      "tags": ["Guía", "IA", "Gemini", "BYOK", "Escáner OCR", "Tícketes"],
      "summary": "Conecta gratis a túa chave de Google Gemini (sen tarxeta) ou Ollama local offline para dixitalizar tícketes cunha foto.",
      "content": "### IA soberana e cifrada\n1. **Obtén a túa chave gratuíta**: Vai a **Axustes → Copiloto IA (BYOK)** e preme **Obter Chave de API →**.\n2. **Pega e valida nun clic**: Preme **📋 Pegar chave e Probar** para verificar a conexión.\n3. **Escanea tícketes**: Fai unha foto en **+ Gasto** ou usa **✨ Copiloto IA**. Os datos persoais redáctanse localmente.\n\n> 🔒 Privacidade total: A chave cífrase con **AES-GCM 256** e admite **Ollama local** 100% sen internet.",
      "action": { "text": "Configurar Copiloto IA", "view": "configuracion" }
    },
    {
      "id": "guia-sincronizacion-pc-movil-backups",
      "title": "Guía Paso a Paso: Usar AUTOGEST en PC e Móbil á vez (Google Drive Cifrado e Fusión)",
      "category": "guia",
      "tags": ["Guía", "Sincronización", "Google Drive", "Backups", "Fusionar"],
      "summary": "Sincroniza cifrado entre dispositivos na túa carpeta oculta de Drive e resolve conflitos combinando sen perdas.",
      "content": "### Oficina multi-dispositivo privada\n1. **Configura un PIN en Seguridade**: Cifra os backups con **AES-GCM 256 (PBKDF2)**.\n2. **Conecta Google Drive ou WebDAV**: Gárdanse só na carpeta oculta `appDataFolder`.\n3. **Usa Combinar Datos (Recomendado)**: En caso de conflito entre PC e móbil, a fusión une todo sen perder facturas seladas.\n\n> ⚠️ Aviso SIF: Sincroniza antes de emitir facturas desde un segundo dispositivo.",
      "action": { "text": "Ir a Axustes e Sincronización", "view": "configuracion" }
    },
    {
      "id": "guia-cierre-trimestral-aeat-gestoria",
      "title": "Guía Paso a Paso: Pechar o Trimestre en 3 Minutos (Guías AEAT e Paquete ZIP Xestoría)",
      "category": "guia",
      "tags": ["Guía", "Peche Trimestral", "Modelo 303", "Modelo 130", "Xestoría", "ZIP"],
      "summary": "Consulta as 12 Guías Casa a Casa AEAT para presentar ti mesmo ou envía o ZIP interactivo á túa xestoría.",
      "content": "### Impostos sen estrés\n1. **Elixe o trimestre no Centro Fiscal**: Comproba o neto a pagar na caixa de provisión.\n2. **Se presentas ti**: Abre a pestana **📘 Guía AEAT Casa a Casa** en cada modelo.\n3. **Se traballas con xestoría**: Preme **📦 Paquete Xestoría (.ZIP)** con PDFs, libros Excel e `visor.html`.\n\n> ⏰ Domiciliación bancaria: Presenta antes do día **15** de abril, xullo ou outubro (**25 de xaneiro** no 4T).",
      "action": { "text": "Abrir Centro Fiscal e Modelos", "view": "contabilidad" }
    }
  ]
};

if (typeof window !== 'undefined') {
  window.WIKI_DATA = WIKI_DATA;
}
