/**
 * ==============================================================================
 * AUTOGEST - CATÁLOGO MAESTRO DE AYUDAS Y SUBVIONES (OFFLINE FALLBACK)
 * ==============================================================================
 * Generado automáticamente por el bot de sincronización.
 * Fecha de generación: 2026-11-19T12:33:38.495Z
 * ==============================================================================
 */

const MASTER_AYUDAS = [
  {
    "id": "kit-digital-segmento-3",
    "titulo": "Kit Digital · Bono de Digitalización (Segmento III: 0 a 2 empleados)",
    "organismo": "Ministerio para la Transformación Digital / Red.es",
    "cuantia": "Hasta 3.000 € (100% Subvencionado a fondo perdido)",
    "descripcion": "Ayuda directa para implantar soluciones de digitalización: factura electrónica VeriFactu, sitio web y presencia en internet, ciberseguridad, gestión de clientes (CRM) y puesto de trabajo seguro.",
    "plazoFin": "2026-12-31",
    "urlOficial": "https://www.acelerapyme.gob.es/kit-digital",
    "categoria": "digitalizacion",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "autonomo",
        "sociedad"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 0,
      "maxFacturacion": 6000000,
      "minEmpleados": 0,
      "maxEmpleados": 2
    }
  },
  {
    "id": "kit-digital-segmento-2",
    "titulo": "Kit Digital · Bono de Digitalización (Segmento II: 3 a 9 empleados)",
    "organismo": "Ministerio para la Transformación Digital / Red.es",
    "cuantia": "Hasta 6.000 € (100% Subvencionado a fondo perdido)",
    "descripcion": "Bono digital para pequeñas empresas y autónomos con empleados para digitalizar procesos de facturación, automatización contable, comercio electrónico y ciberseguridad.",
    "plazoFin": "2026-12-31",
    "urlOficial": "https://www.acelerapyme.gob.es/kit-digital",
    "categoria": "digitalizacion",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "autonomo",
        "sociedad"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 0,
      "maxFacturacion": 10000000,
      "minEmpleados": 3,
      "maxEmpleados": 9
    }
  },
  {
    "id": "kit-consulting-ia-pyme",
    "titulo": "Kit Consulting · Asesoramiento Especializado en IA y Transformación Digital",
    "organismo": "Red.es / Fondos NextGenerationEU",
    "cuantia": "De 12.000 € a 24.000 € en servicios de consultoría",
    "descripcion": "Programa de ayudas para la contratación de servicios de asesoramiento en Inteligencia Artificial aplicada a la empresa, análisis de datos y ciberseguridad avanzada.",
    "plazoFin": "2027-04-30",
    "urlOficial": "https://www.acelerapyme.gob.es/kit-consulting",
    "categoria": "digitalizacion",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "sociedad",
        "autonomo"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 50000,
      "maxFacturacion": 50000000,
      "minEmpleados": 10,
      "maxEmpleados": 250
    }
  },
  {
    "id": "tarifa-cero-nuevos-autonomos",
    "titulo": "Tarifa Reducida / Cuota Cero para Nuevos Autónomos",
    "organismo": "Seguridad Social / Comunidades Autónomas",
    "cuantia": "Ahorro de hasta 2.800 € en cuotas RETA durante los primeros 24 meses",
    "descripcion": "Tarifa plana estatal de 80 €/mes durante el primer año, ampliable a un segundo año si los rendimientos netos no superan el Salario Mínimo Interprofesional (SMI), con bonificación del 100% (Cuota Cero) en comunidades adheridas.",
    "plazoFin": "2027-12-31",
    "urlOficial": "https://sede.seg-social.gob.es",
    "categoria": "empleo",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "autonomo"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 0,
      "maxFacturacion": 200000,
      "minEmpleados": 0,
      "maxEmpleados": 5
    }
  },
  {
    "id": "bonificacion-contratacion-indefinida",
    "titulo": "Bonificaciones a la Contratación Indefinida y Jóvenes Menores de 30",
    "organismo": "Servicio Público de Empleo Estatal (SEPE) / FSE+",
    "cuantia": "Hasta 4.500 € - 6.000 € por cada contrato indefinido",
    "descripcion": "Bonificación en las cuotas empresariales a la Seguridad Social por la contratación indefinida de personas jóvenes desempleadas, mujeres en sectores subrepresentados o personas con discapacidad.",
    "plazoFin": "2027-06-30",
    "urlOficial": "https://www.sepe.es",
    "categoria": "empleo",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "autonomo",
        "sociedad"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 0,
      "maxFacturacion": 50000000,
      "minEmpleados": 0,
      "maxEmpleados": 250
    }
  },
  {
    "id": "deduccion-fiscal-id-software",
    "titulo": "Deducción Fiscal por I+D+i y Desarrollo de Software Avanzado",
    "organismo": "Agencia Tributaria (AEAT) / Ministerio de Ciencia e Innovación",
    "cuantia": "Deducción directa de entre el 25% y el 42% del gasto en cuota de Sociedades / IRPF",
    "descripcion": "Incentivo fiscal directo en el Impuesto sobre Sociedades (o IRPF en estimación directa) por actividades de investigación, desarrollo de software propio o innovación tecnológica en procesos de negocio.",
    "plazoFin": "2028-12-31",
    "urlOficial": "https://sede.agenciatributaria.gob.es",
    "categoria": "fiscal",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "sociedad",
        "autonomo"
      ],
      "sectoresIae": [
        "769",
        "843",
        "844",
        "845",
        "profesional",
        "all"
      ],
      "minFacturacion": 10000,
      "maxFacturacion": 50000000,
      "minEmpleados": 0,
      "maxEmpleados": 250
    }
  },
  {
    "id": "reserva-capitalizacion-sociedades",
    "titulo": "Reserva de Capitalización y Nivelación para Microempresas",
    "organismo": "Agencia Estatal de Administración Tributaria (AEAT)",
    "cuantia": "Reducción de hasta el 15% de la base imponible del Impuesto de Sociedades",
    "descripcion": "Beneficio fiscal aplicable a entidades mercantiles que incrementen sus fondos propios y reinviertan los beneficios empresariales en el crecimiento de la sociedad.",
    "plazoFin": "2028-12-31",
    "urlOficial": "https://sede.agenciatributaria.gob.es",
    "categoria": "fiscal",
    "requisitos": {
      "territorios": [
        "comun",
        "canarias",
        "navarra",
        "bizkaia",
        "gipuzkoa",
        "alava"
      ],
      "tiposEntidad": [
        "sociedad"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 15000,
      "maxFacturacion": 10000000,
      "minEmpleados": 0,
      "maxEmpleados": 50
    }
  },
  {
    "id": "canarias-ref-ric-reserva-inversiones",
    "titulo": "Reserva para Inversiones en Canarias (RIC) y Deducción por Activos Nuevos",
    "organismo": "Gobierno de Canarias / Agencia Tributaria Canaria",
    "cuantia": "Reducción de hasta el 90% del beneficio neto destinado a dotación de la RIC",
    "descripcion": "Incentivo fiscal del Régimen Económico y Fiscal de Canarias (REF) que permite a autónomos y sociedades no tributar por hasta el 90% del rendimiento neto si se reinvierte en activos fijos, creación de empleo o I+D en las islas.",
    "plazoFin": "2028-12-31",
    "urlOficial": "https://www.gobiernodecanarias.org/hacienda",
    "categoria": "fiscal",
    "requisitos": {
      "territorios": [
        "canarias"
      ],
      "tiposEntidad": [
        "autonomo",
        "sociedad"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 10000,
      "maxFacturacion": 50000000,
      "minEmpleados": 0,
      "maxEmpleados": 250
    }
  },
  {
    "id": "canarias-cuota-cero-2-anos",
    "titulo": "Canarias · Subvención Cuota Cero al Empleo Autónomo",
    "organismo": "Servicio Canario de Empleo (SCE) / Consejería de Turismo y Empleo",
    "cuantia": "100% de subvención de la cuota mensual de la Seguridad Social",
    "descripcion": "Reintegro del 100% del importe satisfecho en la cuota de la Seguridad Social durante los primeros dos años para trabajadores autónomos domiciliados fiscalmente en Canarias.",
    "plazoFin": "2026-11-30",
    "urlOficial": "https://www.gobiernodecanarias.org/empleo/sce",
    "categoria": "empleo",
    "requisitos": {
      "territorios": [
        "canarias"
      ],
      "tiposEntidad": [
        "autonomo"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 0,
      "maxFacturacion": 100000,
      "minEmpleados": 0,
      "maxEmpleados": 5
    }
  },
  {
    "id": "bizkaia-batuz-deduccion-digital",
    "titulo": "Bizkaia · Deducción del 30% en IRPF / Sociedades por implantación TicketBAI / Batuz",
    "organismo": "Diputación Foral de Bizkaia - Ogasuna",
    "cuantia": "Deducción del 30% de los gastos incurridos en software y hardware de facturación",
    "descripcion": "Incentivo fiscal foral directo aplicable a empresas y autónomos de Bizkaia que utilicen software garante como AUTOGEST para la emisión y registro de facturas electrónicas.",
    "plazoFin": "2027-12-31",
    "urlOficial": "https://www.bizkaia.eus/es/web/ogasuna",
    "categoria": "fiscal",
    "requisitos": {
      "territorios": [
        "bizkaia",
        "gipuzkoa",
        "alava"
      ],
      "tiposEntidad": [
        "autonomo",
        "sociedad"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 0,
      "maxFacturacion": 10000000,
      "minEmpleados": 0,
      "maxEmpleados": 50
    }
  },
  {
    "id": "enisa-jovenes-emprendedores",
    "titulo": "Línea ENISA · Préstamo Participativo para Emprendedores y Pymes Innovadoras",
    "organismo": "Empresa Nacional de Innovación (ENISA) / Fondos NextGenEU",
    "cuantia": "De 25.000 € hasta 300.000 € sin avales ni garantías hipotecarias",
    "descripcion": "Financiación pública en forma de préstamo participativo a tipo de interés ligado a la evolución económica de la empresa, sin dilución de capital ni garantías personales.",
    "plazoFin": "2027-12-31",
    "urlOficial": "https://www.enisa.es",
    "categoria": "inversion",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "sociedad"
      ],
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 20000,
      "maxFacturacion": 10000000,
      "minEmpleados": 1,
      "maxEmpleados": 50
    }
  },
  {
    "id": "enisa-emprendedoras-digitales",
    "titulo": "ENISA Emprendedoras Digitales ┬À Pr├®stamos Participativos para Empresas Lideradas por Mujeres",
    "organismo": "Empresa Nacional de Innovaci├│n (ENISA) / Ministerio de Industria",
    "cuantia": "De 25.000 Ôé¼ hasta 1.500.000 Ôé¼ sin avales personales",
    "descripcion": "L├¡nea de financiaci├│n para apoyar proyectos de emprendimiento digital liderados por mujeres (participaci├│n accionarial mayoritaria o en el ├│rgano de administraci├│n).",
    "plazoFin": "2027-12-31",
    "urlOficial": "https://www.enisa.es/es/financia-tu-empresa/lineas-de-financiacion/linea-emprendedoras-digitales",
    "categoria": "inversion",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "sociedad",
        "autonomo"
      ],
      "genero": "mujer",
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 0,
      "maxFacturacion": 25000000,
      "minEmpleados": 0,
      "maxEmpleados": 250
    }
  },
  {
    "id": "paem-camaras-microcreditos",
    "titulo": "Programa PAEM ┬À Microcr├®ditos MicroBank sin Aval para Mujeres Emprendedoras",
    "organismo": "C├ímaras de Comercio de Espa├▒a / Instituto de las Mujeres / MicroBank",
    "cuantia": "Microcr├®ditos de hasta 30.000 Ôé¼ (100% financiaci├│n sin aval)",
    "descripcion": "Programa de Apoyo Empresarial a las Mujeres (PAEM) con acceso a microcr├®ditos sin garant├¡as ni avales para mujeres con plan de empresa validado por la C├ímara.",
    "plazoFin": "2027-12-31",
    "urlOficial": "https://www.camara.es/creacion-de-empresas/apoyo-empresarial-mujeres-paem",
    "categoria": "inversion",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "autonomo",
        "sociedad"
      ],
      "genero": "mujer",
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 0,
      "maxFacturacion": 5000000,
      "minEmpleados": 0,
      "maxEmpleados": 10
    }
  },
  {
    "id": "bonificacion-reta-maternidad",
    "titulo": "Tarifa Plana / Bonificaci├│n RETA Maternidad (Art. 38 bis LETA)",
    "organismo": "Seguridad Social / TGSS",
    "cuantia": "80% de bonificaci├│n de la cuota RETA durante 24 meses",
    "descripcion": "Bonificaci├│n en la cotizaci├│n a la Seguridad Social para trabajadoras aut├│nomas que se reincorporen a la actividad por cuenta propia tras la maternidad, adopci├│n o acogimiento.",
    "plazoFin": "2028-12-31",
    "urlOficial": "https://www.seg-social.es",
    "categoria": "contratacion",
    "requisitos": {
      "territorios": [
        "all"
      ],
      "tiposEntidad": [
        "autonomo"
      ],
      "genero": "mujer",
      "sectoresIae": [
        "all"
      ],
      "minFacturacion": 0,
      "maxFacturacion": 10000000,
      "minEmpleados": 0,
      "maxEmpleados": 50
    }
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MASTER_AYUDAS };
}
