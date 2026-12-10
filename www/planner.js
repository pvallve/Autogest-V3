/**
 * planner.js - Motor de Planificación y Simulación Fiscal para AUTOGEST
 * Ámbito: IRPF (Estimación Directa) vs. IS (ERD, ZEC, Foral) + Incentivos (LIS, RIC) + Prorrata IVA/IGIC
 * Compatible con Local-First, Vanilla JS, PWA Offline y Suite de Pruebas.
 */

(function (global) {
  'use strict';

  const FiscalPlanner = {
    // Tablas estatales de IRPF (Base General de referencia 2026)
    IRPF_BRACKETS: [
      { limit: 12450, rate: 0.19 },
      { limit: 20200, rate: 0.24 },
      { limit: 35200, rate: 0.30 },
      { limit: 60000, rate: 0.37 },
      { limit: 300000, rate: 0.45 },
      { limit: Infinity, rate: 0.47 }
    ],

    // Tipos de Impuesto sobre Sociedades (IS) aplicables por territorio y régimen
    IS_RATES: {
      general: 0.25,
      reducido_erd: 0.23,       // Cifra de negocios < 1M€ (Régimen Común)
      emprendedores: 0.15,      // Primer periodo con BI positiva y el siguiente
      canarias_zec: 0.04,       // Zona Especial Canaria (ZEC)
      foral_euskadi_micro: 0.20,// Microempresas País Vasco (Bizkaia/Gipuzkoa/Álava)
      foral_euskadi_gen: 0.24,  // General País Vasco
      foral_navarra_micro: 0.19,// Pequeña empresa Navarra
      foral_navarra_gen: 0.28   // General Navarra
    },

    /**
     * 1. Cálculo de cuota IRPF por tramos progresivos
     * @param {number} rendimientoNeto - Rendimiento neto de la actividad
     * @param {string} territorio - 'comun', 'canarias', 'ceuta_melilla', 'bizkaia', 'gipuzkoa', 'alava', 'navarra'
     */
    calculateIRPF(rendimientoNeto, territorio = 'comun') {
      if (rendimientoNeto <= 0) return 0;
      let tax = 0;
      let previousLimit = 0;

      for (const bracket of this.IRPF_BRACKETS) {
        if (rendimientoNeto > bracket.limit) {
          tax += (bracket.limit - previousLimit) * bracket.rate;
          previousLimit = bracket.limit;
        } else {
          tax += (rendimientoNeto - previousLimit) * bracket.rate;
          break;
        }
      }

      // Bonificación 50% para Ceuta y Melilla (Art. 68.4 LIRPF)
      if (territorio === 'ceuta_melilla') {
        tax = tax * 0.50;
      }

      return Math.round((tax + Number.EPSILON) * 100) / 100;
    },

    /**
     * 2. Comparador: Autónomo vs. SL Multijurisdiccional
     * Evalúa el impacto fiscal según el beneficio anual, % retenido en SL y territorio.
     * @param {number} beneficioBruto - Rendimiento neto de la actividad antes de impuestos y SS
     * @param {number} porcentajeAhorroEmpresa - Porcentaje que se queda en la sociedad (0 a 1)
     * @param {number} cuotaAutonomoAnual - Coste anual de Seguridad Social (RETA)
     * @param {number|null} customIsRate - Tipo de IS forzado o personalizado
     * @param {string} territorio - 'comun', 'canarias', 'ceuta_melilla', 'bizkaia', 'gipuzkoa', 'alava', 'navarra'
     */
    compareAutonomoVsSL(beneficioBruto, porcentajeAhorroEmpresa = 0.30, cuotaAutonomoAnual = 3600, customIsRate = null, territorio = 'comun') {
      if (beneficioBruto <= 0) {
        return {
          beneficioBruto: 0,
          autonomo: { impuestos: 0, costeSS: cuotaAutonomoAnual, netoFinal: 0, tipoEfectivo: '0.00%' },
          sociedad: { impuestoSociedades: 0, impuestoSocioIRPF: 0, totalImpuestos: 0, costeSS: cuotaAutonomoAnual * 1.15, capitalRetenidoEnSociedad: 0, netoLiquidoSocio: 0, tipoEfectivoGlobal: '0.00%' },
          ahorroFiscalAnual: 0,
          recomendacion: 'MANTENER_AUTONOMO',
          motivo: 'Beneficio nulo o negativo'
        };
      }

      // --- ESCENARIO A: AUTÓNOMO PERSONA FÍSICA ---
      const baseIRPF = Math.max(0, beneficioBruto - cuotaAutonomoAnual);
      // Deducción por gastos de difícil justificación (5% con tope de 2.000 € en Estimación Directa Simplificada)
      const gastosDificilJust = Math.min(baseIRPF * 0.05, 2000);
      const baseLiquidableIRPF = Math.max(0, baseIRPF - gastosDificilJust);
      const impuestoAutonomo = this.calculateIRPF(baseLiquidableIRPF, territorio);
      const netoDisponibleAutonomo = Math.max(0, beneficioBruto - cuotaAutonomoAnual - impuestoAutonomo);

      // --- ESCENARIO B: SOCIEDAD LIMITADA ---
      let tipoIS = customIsRate;
      if (tipoIS === null || tipoIS === undefined) {
        if (territorio === 'canarias_zec') {
          tipoIS = this.IS_RATES.canarias_zec; // 4% ZEC
        } else if (territorio === 'bizkaia' || territorio === 'gipuzkoa' || territorio === 'alava') {
          tipoIS = beneficioBruto < 10000000 ? this.IS_RATES.foral_euskadi_micro : this.IS_RATES.foral_euskadi_gen;
        } else if (territorio === 'navarra') {
          tipoIS = beneficioBruto < 10000000 ? this.IS_RATES.foral_navarra_micro : this.IS_RATES.foral_navarra_gen;
        } else {
          tipoIS = beneficioBruto < 1000000 ? this.IS_RATES.reducido_erd : this.IS_RATES.general;
        }
      }

      const gastosEstructuraSL = 1200; // Costes de mantenimiento mercantil/gestoría extra
      const costeSSAutonomoSocietario = cuotaAutonomoAnual * 1.15; // RETA societario estimado

      // Salario asignado al socio (lo que no se queda en caja societaria)
      const baseDisponibleSL = Math.max(0, beneficioBruto - gastosEstructuraSL);
      const sueldoBrutoSocio = Math.max(0, baseDisponibleSL * (1 - porcentajeAhorroEmpresa));
      
      // Beneficio contable de la sociedad tras retribución al socio (el sueldo es deducible para IS)
      const baseImponibleIS = Math.max(0, baseDisponibleSL - sueldoBrutoSocio);
      let cuotaIS = baseImponibleIS * tipoIS;

      // Bonificación 50% en IS para Ceuta y Melilla
      if (territorio === 'ceuta_melilla') {
        cuotaIS = cuotaIS * 0.50;
      }

      cuotaIS = Math.round((cuotaIS + Number.EPSILON) * 100) / 100;
      const impuestoSocioIRPF = this.calculateIRPF(sueldoBrutoSocio, territorio);

      const totalImpuestosSL = Math.round((cuotaIS + impuestoSocioIRPF + Number.EPSILON) * 100) / 100;
      const ahorroFiscal = Math.round(((impuestoAutonomo - totalImpuestosSL) + Number.EPSILON) * 100) / 100;

      // Umbrales de decisión: ZEC requiere menos beneficio por su tipo al 4%, Común a partir de 45.000€
      const umbralBeneficio = (territorio === 'canarias_zec' || tipoIS <= 0.15) ? 25000 : 45000;
      const umbralAhorroMinimo = (territorio === 'canarias_zec' || tipoIS <= 0.15) ? 1000 : 1500;
      const convieneSL = (ahorroFiscal >= umbralAhorroMinimo) && (beneficioBruto >= umbralBeneficio);

      return {
        beneficioBruto,
        porcentajeAhorroEmpresa,
        tipoISAplicado: tipoIS,
        territorio,
        autonomo: {
          impuestos: impuestoAutonomo,
          costeSS: cuotaAutonomoAnual,
          gastosDificilJust: Math.round(gastosDificilJust * 100) / 100,
          netoFinal: Math.round(netoDisponibleAutonomo * 100) / 100,
          tipoEfectivo: ((impuestoAutonomo / beneficioBruto) * 100).toFixed(2) + '%'
        },
        sociedad: {
          impuestoSociedades: cuotaIS,
          impuestoSocioIRPF: impuestoSocioIRPF,
          totalImpuestos: totalImpuestosSL,
          costeSS: Math.round(costeSSAutonomoSocietario * 100) / 100,
          capitalRetenidoEnSociedad: Math.round((baseImponibleIS - cuotaIS) * 100) / 100,
          netoLiquidoSocio: Math.round((sueldoBrutoSocio - impuestoSocioIRPF) * 100) / 100,
          tipoEfectivoGlobal: ((totalImpuestosSL / beneficioBruto) * 100).toFixed(2) + '%'
        },
        ahorroFiscalAnual: ahorroFiscal,
        recomendacion: convieneSL ? 'CONSTITUIR_SL' : 'MANTENER_AUTONOMO',
        motivo: convieneSL 
          ? `Ahorras ${ahorroFiscal} € al año canalizando parte del beneficio en la sociedad.`
          : `Para tu volumen actual, los costes de estructura de una SL superan la ventaja fiscal.`
      };
    },

    /**
     * 3. Simulador de Sueldo Óptimo Socio-Sociedad
     * Busca la nómina que minimiza la suma de IRPF + IS explotando los tramos marginales.
     * @param {number} beneficioAntesDeRetribucion - Beneficio total generado por la sociedad
     * @param {number|null} customIsRate - Tipo de IS
     * @param {string} territorio - 'comun', 'canarias', etc.
     */
    calculateOptimalSalary(beneficioAntesDeRetribucion, customIsRate = null, territorio = 'comun') {
      if (beneficioAntesDeRetribucion <= 0) {
        return {
          beneficioTotal: 0,
          sueldoOptimoRecomendado: 0,
          beneficioEnSociedad: 0,
          impuestoIRPF: 0,
          impuestoIS: 0,
          costeFiscalMinimo: 0
        };
      }

      let optimalSalary = 0;
      let minCombinedTax = Infinity;
      const tipoIS = customIsRate !== null ? customIsRate : (beneficioAntesDeRetribucion < 1000000 ? this.IS_RATES.reducido_erd : this.IS_RATES.general);

      // Iteración en tramos de 500 € para hallar el mínimo global
      for (let salary = 0; salary <= beneficioAntesDeRetribucion; salary += 500) {
        const irpfSocio = this.calculateIRPF(salary, territorio);
        const baseIS = Math.max(0, beneficioAntesDeRetribucion - salary);
        let cuotaIS = baseIS * tipoIS;
        if (territorio === 'ceuta_melilla') cuotaIS = cuotaIS * 0.50;

        const totalTax = irpfSocio + cuotaIS;

        if (totalTax < minCombinedTax) {
          minCombinedTax = totalTax;
          optimalSalary = salary;
        }
      }

      const optBaseIS = Math.max(0, beneficioAntesDeRetribucion - optimalSalary);
      let optCuotaIS = optBaseIS * tipoIS;
      if (territorio === 'ceuta_melilla') optCuotaIS = optCuotaIS * 0.50;

      return {
        beneficioTotal: beneficioAntesDeRetribucion,
        tipoISAplicado: tipoIS,
        sueldoOptimoRecomendado: optimalSalary,
        beneficioEnSociedad: optBaseIS,
        impuestoIRPF: this.calculateIRPF(optimalSalary, territorio),
        impuestoIS: Math.round((optCuotaIS + Number.EPSILON) * 100) / 100,
        costeFiscalMinimo: Math.round((minCombinedTax + Number.EPSILON) * 100) / 100
      };
    },

    /**
     * 4. Incentivos Fiscales ERD (Impuesto sobre Sociedades - Régimen Común)
     * Aplica Reserva de Nivelación (art. 105 LIS) y Reserva de Capitalización (art. 25 LIS).
     * @param {number} baseImponiblePrevia - BI positiva antes de dotaciones
     * @param {number} incrementoFondosPropios - Aumento de fondos propios en el ejercicio
     * @param {number|null} customIsRate - Tipo de IS
     */
    calculateERDIncentives(baseImponiblePrevia, incrementoFondosPropios = 0, customIsRate = null) {
      if (baseImponiblePrevia <= 0) {
        return {
          baseImponiblePrevia: 0,
          reservaNivelacionDotar: 0,
          reservaCapitalizacionDotar: 0,
          baseImponibleAjustada: 0,
          cuotaIS: 0,
          ahorroInmediatoCaja: 0,
          condicionesLegales: []
        };
      }

      // Reserva de Nivelación: minoración máx. del 10% con tope de 1.000.000 € (indisponible 5 años)
      const maxReservaNivelacion = Math.min(baseImponiblePrevia * 0.10, 1000000);

      // Reserva de Capitalización: reducción del 10% del incremento de fondos propios (máx. 10% de la BI)
      const limiteCapitalizacion = baseImponiblePrevia * 0.10;
      const dotacionCapitalizacion = Math.min(incrementoFondosPropios * 0.10, limiteCapitalizacion);

      const minoracionTotal = maxReservaNivelacion + dotacionCapitalizacion;
      const baseImponibleAjustada = Math.max(0, baseImponiblePrevia - minoracionTotal);
      const tipoIS = customIsRate !== null ? customIsRate : this.IS_RATES.reducido_erd;

      const cuotaSinIncentivos = baseImponiblePrevia * tipoIS;
      const cuotaConIncentivos = baseImponibleAjustada * tipoIS;

      return {
        baseImponiblePrevia,
        reservaNivelacionDotar: Math.round(maxReservaNivelacion * 100) / 100,
        reservaCapitalizacionDotar: Math.round(dotacionCapitalizacion * 100) / 100,
        minoracionTotal: Math.round(minoracionTotal * 100) / 100,
        baseImponibleAjustada: Math.round(baseImponibleAjustada * 100) / 100,
        cuotaSinIncentivos: Math.round((cuotaSinIncentivos + Number.EPSILON) * 100) / 100,
        cuotaIS: Math.round((cuotaConIncentivos + Number.EPSILON) * 100) / 100,
        ahorroInmediatoCaja: Math.round(((cuotaSinIncentivos - cuotaConIncentivos) + Number.EPSILON) * 100) / 100,
        condicionesLegales: [
          'Reserva de Nivelación (Art. 105 LIS): Dotar reserva indisponible 5 años. Pérdidas futuras compensarán prioritariamente esta reserva.',
          'Reserva de Capitalización (Art. 25 LIS): Mantener el incremento de fondos propios durante 5 años.',
          'Ambos incentivos son acumulables y permiten rebajar la factura de Sociedades de forma inmediata.'
        ]
      };
    },

    /**
     * 5. Incentivo Especial Canarias: Reserva para Inversiones en Canarias (RIC)
     * Art. 27 Ley 19/1994 del REF Canario.
     * Permite reducir hasta el 90% del beneficio neto no distribuido destinado a la RIC.
     * @param {number} beneficioNeto - Beneficio contable antes de impuestos
     * @param {number} dotacionPropuesta - Importe que se propone dotar a la RIC
     * @param {number} tipoIS - Tipo de IS aplicable (defecto 23%)
     */
    calculateRICIncentive(beneficioNeto, dotacionPropuesta = 0, tipoIS = 0.23) {
      if (beneficioNeto <= 0) {
        return { beneficioNeto: 0, maxDotacionRIC: 0, dotacionEfectiva: 0, baseAjustada: 0, ahorroImpuesto: 0 };
      }

      // Máximo legal: 90% de los beneficios no distribuidos
      const maxDotacionRIC = Math.round((beneficioNeto * 0.90 + Number.EPSILON) * 100) / 100;
      const dotacionEfectiva = Math.min(Math.max(0, dotacionPropuesta), maxDotacionRIC);
      const baseAjustada = Math.max(0, beneficioNeto - dotacionEfectiva);

      const cuotaSinRIC = beneficioNeto * tipoIS;
      const cuotaConRIC = baseAjustada * tipoIS;
      const ahorroImpuesto = cuotaSinRIC - cuotaConRIC;

      return {
        beneficioNeto,
        maxDotacionRIC,
        dotacionEfectiva: Math.round(dotacionEfectiva * 100) / 100,
        baseAjustada: Math.round(baseAjustada * 100) / 100,
        cuotaIS: Math.round((cuotaConRIC + Number.EPSILON) * 100) / 100,
        ahorroImpuesto: Math.round((ahorroImpuesto + Number.EPSILON) * 100) / 100,
        condicionesLegales: [
          'Materialización: Los importes dotados a la RIC deben invertirse en Canarias en un plazo máximo de 3 años.',
          'Mantenimiento: Los activos invertidos deben permanecer en funcionamiento al menos 5 años (o su vida útil).',
          'Límite: Hasta el 90% de los beneficios de establecimientos en Canarias no destinados a dividendos.'
        ]
      };
    },

    /**
     * 6. Motor de Prorrata de IVA / IGIC (Arts. 102 a 106 LIVA y Ley 20/1991 IGIC)
     * @param {number} operacionesConDerecho - Ingresos por ventas/servicios sujetos con derecho a deducir
     * @param {number} operacionesExentas - Ingresos por actividades exentas sin derecho (medicina, formación, etc.)
     */
    calculateProrrata(operacionesConDerecho, operacionesExentas) {
      const total = operacionesConDerecho + operacionesExentas;
      if (total <= 0) {
        return { totalOperaciones: 0, operacionesConDerecho: 0, operacionesExentas: 0, porcentajeExacto: 100, porcentajeDefinitivo: 100, reglaRedondeo: '100% por defecto (sin operaciones exentas)' };
      }

      const exacto = (operacionesConDerecho / total) * 100;
      // Art. 104.Cuatro LIVA / Art. 29 Ley IGIC: Redondeo siempre al número entero superior
      const porcentajeDefinitivo = Math.min(100, Math.ceil(exacto));

      return {
        totalOperaciones: Math.round((total + Number.EPSILON) * 100) / 100,
        operacionesConDerecho: Math.round((operacionesConDerecho + Number.EPSILON) * 100) / 100,
        operacionesExentas: Math.round((operacionesExentas + Number.EPSILON) * 100) / 100,
        porcentajeExacto: Number(exacto.toFixed(2)),
        porcentajeDefinitivo,
        reglaRedondeo: 'Redondeo legal por exceso al entero superior (Art. 104.Cuatro LIVA / Art. 29 Ley IGIC)'
      };
    },

    /**
     * 7. Comparador Prorrata General vs. Prorrata Especial
     * @param {number} ivaGastosExclusivosSujetos - IVA de gastos dedicados 100% a la actividad con IVA
     * @param {number} ivaGastosExclusivosExentos - IVA de gastos dedicados 100% a la actividad exenta
     * @param {number} ivaGastosComunes - IVA de gastos compartidos / estructura general (luz, gestoría, internet)
     * @param {number} porcentajeProrrata - % de prorrata general calculado
     */
    compareProrrataGeneralVsEspecial(ivaGastosExclusivosSujetos, ivaGastosExclusivosExentos, ivaGastosComunes, porcentajeProrrata = 100) {
      const prorrataFactor = (porcentajeProrrata || 100) / 100;
      const totalIvaSoportado = ivaGastosExclusivosSujetos + ivaGastosExclusivosExentos + ivaGastosComunes;

      // Prorrata General: Aplica el % a todo el IVA soportado
      const deducibleGeneral = totalIvaSoportado * prorrataFactor;

      // Prorrata Especial: 100% de los sujetos + 0% de los exentos + % de los comunes
      const deducibleEspecial = ivaGastosExclusivosSujetos + (ivaGastosComunes * prorrataFactor);

      const diferencia = deducibleEspecial - deducibleGeneral;
      // Art. 103.Dos.1º LIVA: Si la deducción con la general supera en >10% a la especial, la especial es obligatoria
      const obligatoriedadEspecial = deducibleGeneral > (deducibleEspecial * 1.10) && deducibleEspecial > 0;

      return {
        totalIvaSoportado: Math.round(totalIvaSoportado * 100) / 100,
        deducibleGeneral: Math.round(deducibleGeneral * 100) / 100,
        deducibleEspecial: Math.round(deducibleEspecial * 100) / 100,
        diferenciaAhorro: Math.round(Math.abs(diferencia) * 100) / 100,
        metodoOptimo: deducibleEspecial >= deducibleGeneral ? 'PRORRATA_ESPECIAL' : 'PRORRATA_GENERAL',
        obligatoriedadEspecial,
        advertenciaLegal: obligatoriedadEspecial 
          ? ' Atención: La Agencia Tributaria exige aplicar la Prorrata Especial porque la deducción General excede en más de un 10% a la Especial.' 
          : 'Puedes optar libremente por el método que te otorgue mayor deducción.'
      };
    },

    /**
     * 8. Simulador de Ahorro Fiscal: Planes de Pensiones de Empleo Simplificados (PPES)
     * Art. 51 y 52 Ley 35/2006 del IRPF.
     * Permite reducir de la base imponible general de IRPF hasta 5.750 € al año
     * (1.500 € del límite individual general + 4.250 € adicionales por aportaciones a planes simplificados de autónomos).
     * @param {number} beneficioNetoAnual - Rendimiento neto anual previo
     * @param {number} aportacionPropuesta - Cantidad anual aportada (0 a 5.750 €)
     * @param {string} territorio - 'comun', 'canarias', 'ceuta_melilla', 'bizkaia', 'gipuzkoa', 'alava', 'navarra'
     */
    calculatePPESOptimization(beneficioNetoAnual, aportacionPropuesta = 0, territorio = 'comun') {
      if (beneficioNetoAnual <= 0) {
        return {
          beneficioNetoAnual: 0,
          maxAportacionDeducible: 0,
          aportacionEfectiva: 0,
          ahorroFiscalIRPF: 0,
          tipoMarginalAhorro: '0.0%',
          costeRealAportacion: 0,
          cuotaSinPPES: 0,
          cuotaConPPES: 0,
          tramoIndividual: 0,
          tramoEmpleoAutonomo: 0
        };
      }

      const maxLegalDeducible = Math.min(5750, Math.round((beneficioNetoAnual + Number.EPSILON) * 100) / 100);
      const aportacionEfectiva = Math.min(Math.max(0, aportacionPropuesta), maxLegalDeducible);

      // Base liquidable previa estimada (descontando 5% gastos difícil justificación)
      const gastosDificilJust = Math.min(beneficioNetoAnual * 0.05, 2000);
      const baseLiquidablePrevia = Math.max(0, beneficioNetoAnual - gastosDificilJust);

      const cuotaSinPPES = this.calculateIRPF(baseLiquidablePrevia, territorio);

      // Base reducida por la aportación al plan de pensiones (Art. 51 LIRPF)
      const baseLiquidableReducida = Math.max(0, baseLiquidablePrevia - aportacionEfectiva);
      const cuotaConPPES = this.calculateIRPF(baseLiquidableReducida, territorio);

      const ahorroFiscalIRPF = Math.round(((cuotaSinPPES - cuotaConPPES) + Number.EPSILON) * 100) / 100;
      const costeRealAportacion = Math.round(((aportacionEfectiva - ahorroFiscalIRPF) + Number.EPSILON) * 100) / 100;

      const tipoMarginalNum = aportacionEfectiva > 0 ? (ahorroFiscalIRPF / aportacionEfectiva) * 100 : 0;
      const tipoMarginalAhorro = tipoMarginalNum.toFixed(1) + '%';

      const tramoIndividual = Math.min(1500, aportacionEfectiva);
      const tramoEmpleoAutonomo = Math.max(0, aportacionEfectiva - 1500);

      return {
        beneficioNetoAnual,
        maxAportacionDeducible: maxLegalDeducible,
        aportacionEfectiva: Math.round(aportacionEfectiva * 100) / 100,
        ahorroFiscalIRPF,
        tipoMarginalAhorro,
        costeRealAportacion,
        cuotaSinPPES: Math.round(cuotaSinPPES * 100) / 100,
        cuotaConPPES: Math.round(cuotaConPPES * 100) / 100,
        tramoIndividual: Math.round(tramoIndividual * 100) / 100,
        tramoEmpleoAutonomo: Math.round(tramoEmpleoAutonomo * 100) / 100
      };
    },

    /**
     * Helper asíncrono para extraer datos reales de facturación y gastos de AutogestDB
     * para alimentar los simuladores en un clic.
     */
    async getLiveFiscalData(selYear = new Date().getFullYear()) {
      try {
        const allDocs = typeof getAllFromDB === 'function' ? await getAllFromDB() : [];
        const allGastos = typeof getAllGastosFromDB === 'function' ? await getAllGastosFromDB() : [];

        let totalIngresosSujetos = 0;
        let totalIngresosExentos = 0;
        let totalGastosDeducibles = 0;
        let totalIvaSoportado = 0;

        // 1. Facturas emitidas del año
        allDocs.forEach(doc => {
          if (doc.type !== 'factura') return;
          const parts = typeof parseInvoiceDate === 'function' ? parseInvoiceDate(doc.fecha) : (doc.fecha ? doc.fecha.split('/') : []);
          if (parts.length === 3) {
            const y = parseInt(parts[2]);
            if (y === selYear) {
              const isExempt = (doc.ivaRate === 0 || doc.ivaAmt === 0);
              const baseAmt = doc.total - (doc.ivaAmt || 0) + (doc.irpfAmt || 0);
              if (isExempt) {
                totalIngresosExentos += (baseAmt > 0 ? baseAmt : doc.total);
              } else {
                totalIngresosSujetos += (baseAmt > 0 ? baseAmt : doc.total);
              }
            }
          }
        });

        // 2. Gastos deducibles del año (excluyendo traspasos internos y gastos personales)
        allGastos.forEach(g => {
          if (g.tipo === 'traspaso' || g.categoria === 'traspaso' || g.bolsillo === 'personal') return;
          const parts = typeof parseGastoDate === 'function' ? parseGastoDate(g.fecha) : (g.fecha ? g.fecha.split('-') : []);
          if (parts.length === 3) {
            const y = parseInt(parts[0]);
            if (y === selYear) {
              totalGastosDeducibles += (parseFloat(g.base) || 0);
              totalIvaSoportado += (parseFloat(g.ivaAmt) || 0);
            }
          }
        });

        const totalIngresos = totalIngresosSujetos + totalIngresosExentos;
        const beneficioNeto = Math.max(0, totalIngresos - totalGastosDeducibles);

        return {
          selYear,
          totalIngresosSujetos: Math.round(totalIngresosSujetos * 100) / 100,
          totalIngresosExentos: Math.round(totalIngresosExentos * 100) / 100,
          totalIngresos: Math.round(totalIngresos * 100) / 100,
          totalGastosDeducibles: Math.round(totalGastosDeducibles * 100) / 100,
          totalIvaSoportado: Math.round(totalIvaSoportado * 100) / 100,
          beneficioNeto: Math.round(beneficioNeto * 100) / 100
        };
      } catch (err) {
        console.error('Error fetching live fiscal data:', err);
        return {
          selYear,
          totalIngresosSujetos: 0,
          totalIngresosExentos: 0,
          totalIngresos: 0,
          totalGastosDeducibles: 0,
          totalIvaSoportado: 0,
          beneficioNeto: 0
        };
      }
    },

    /**
     * Comprueba si un epígrafe IAE (o lista) pertenece a Actividades Profesionales (Sección 2).
     * @param {string|string[]} iaeInput - Código(s) IAE
     * @returns {boolean}
     */
    isProfessionalIAE(iaeInput) {
      if (!iaeInput) return false;
      const codes = Array.isArray(iaeInput)
        ? iaeInput
        : String(iaeInput).split(',').map(s => s.trim()).filter(Boolean);

      if (codes.length === 0) return false;

      for (const c of codes) {
        const codeClean = c.trim();
        // 1. Chequeo en la base de datos oficial cargada si existe
        if (typeof IAE_DATABASE !== 'undefined' && Array.isArray(IAE_DATABASE)) {
          const match = IAE_DATABASE.find(item => item.code === codeClean);
          if (match && match.cat === 'profesional') return true;
        }
        // 2. Comprobación de prefijos de sección 2:
        // División 7 (Profesionales del derecho, economía, publicidad, software, psicología)
        // División 8 (Profesionales de la ciencia, docencia, sanidad)
        // Grupos profesionales 111-112, 211-229, 311-381, 411-431, 511-599
        const numPrefix = parseFloat(codeClean);
        if (!isNaN(numPrefix)) {
          if ((numPrefix >= 700 && numPrefix <= 899) ||
              (numPrefix >= 211 && numPrefix <= 229) ||
              (numPrefix >= 111 && numPrefix <= 112) ||
              (numPrefix >= 311 && numPrefix <= 381) ||
              (numPrefix >= 411 && numPrefix <= 431) ||
              (numPrefix >= 511 && numPrefix <= 599)) {
            return true;
          }
        }
      }
      return false;
    },

    /**
     * Diagnóstico integral e inteligente Autónomo vs. SL / SLP (Auditoría Local-First)
     * @param {Object|null} override - Datos opcionales para testeo / simulación manual
     */
    async diagnoseAutonomoVsSL(override = null) {
      let beneficioNeto = 0;
      let totalIngresos = 0;
      let totalGastos = 0;
      let cuotaAutonomoAnual = 3600;
      let territorio = 'comun';
      let iaeCodes = [];
      let topClientShare = 0;
      let topClientName = '';
      let deudasVivas = 0;
      let numFacturas = 0;
      let retencionCajaDeseada = 0.30;

      if (override) {
        beneficioNeto = override.beneficioNeto !== undefined ? override.beneficioNeto : 0;
        totalIngresos = override.totalIngresos !== undefined ? override.totalIngresos : beneficioNeto;
        totalGastos = override.totalGastos !== undefined ? override.totalGastos : 0;
        cuotaAutonomoAnual = override.cuotaAutonomoAnual !== undefined ? override.cuotaAutonomoAnual : 3600;
        territorio = override.territorio || 'comun';
        iaeCodes = override.iaeCodes || [];
        topClientShare = override.topClientShare !== undefined ? override.topClientShare : 0;
        topClientName = override.topClientName || 'Cliente Principal';
        deudasVivas = override.deudasVivas !== undefined ? override.deudasVivas : 0;
        numFacturas = override.numFacturas !== undefined ? override.numFacturas : 0;
        retencionCajaDeseada = override.retencionCajaDeseada !== undefined ? override.retencionCajaDeseada : 0.30;
      } else {
        const year = new Date().getFullYear();
        const live = await this.getLiveFiscalData(year);
        beneficioNeto = live.beneficioNeto;
        totalIngresos = live.totalIngresos;
        totalGastos = live.totalGastosDeducibles;

        const prof = typeof getProfile === 'function' ? getProfile() : {};
        cuotaAutonomoAnual = prof.retaCuota ? (parseFloat(prof.retaCuota) * 12) : 3600;
        territorio = prof.territorio || 'comun';
        iaeCodes = (prof.iaeCode || '').split(',').map(s => s.trim()).filter(Boolean);

        // Clientes y Concentración
        try {
          const docs = typeof getAllFromDB === 'function' ? await getAllFromDB() : [];
          numFacturas = docs.length;
          const docsYear = docs.filter(d => {
            if (d.type !== 'factura' && d.tipo !== 'factura') return false;
            let docYear = 0;
            if (typeof parseInvoiceDate === 'function' && d.fecha) {
              const p = parseInvoiceDate(d.fecha);
              if (p.length === 3) docYear = parseInt(p[2]);
            } else if (d.fecha) {
              if (d.fecha.includes('/')) {
                const p = d.fecha.split('/');
                if (p.length === 3) docYear = parseInt(p[2]);
              } else if (d.fecha.includes('-')) {
                const p = d.fecha.split('-');
                if (p.length === 3) docYear = parseInt(p[0]);
              }
            }
            return docYear === year;
          });

          const revenueByClient = {};
          let totalYearFacturado = 0;
          docsYear.forEach(d => {
            const cId = d.clienteId || d.cifCliente || d.clienteNombre || d.cliente || 'anonimo';
            const val = parseFloat(d.total) || 0;
            if (!revenueByClient[cId]) {
              revenueByClient[cId] = { total: 0, name: d.clienteNombre || d.cliente || d.cifCliente || 'Cliente' };
            }
            revenueByClient[cId].total += val;
            totalYearFacturado += val;
          });

          let maxVal = 0;
          for (const k in revenueByClient) {
            if (revenueByClient[k].total > maxVal) {
              maxVal = revenueByClient[k].total;
              topClientName = revenueByClient[k].name;
            }
          }
          if (totalYearFacturado > 0) {
            topClientShare = maxVal / totalYearFacturado;
          }
        } catch (e) {
          console.warn('Error calculando concentración de clientes:', e);
        }

        // Deudas vivas (gastos no pagados)
        try {
          const gastos = typeof getAllGastosFromDB === 'function' ? await getAllGastosFromDB() : [];
          gastos.forEach(g => {
            const st = typeof getGastoStatus === 'function' ? getGastoStatus(g) : (g.status || g.estado || 'pagado');
            if (st === 'pendiente' || g.pagado === false) {
              deudasVivas += (parseFloat(g.total) || 0);
            }
          });
        } catch (e) {
          console.warn('Error calculando deudas vivas:', e);
        }
      }

      const esProfesionalSLP = this.isProfessionalIAE(iaeCodes);
      const alertaConcentracionCliente = topClientShare >= 0.75;

      // Si es SLP, el socio profesional está sujeto a la regla de operaciones vinculadas (Art. 18.6 LIS):
      // la retención en caja no puede ser abusiva; habitualmente máximo 20%-25%.
      let tasaRetencionEfectiva = retencionCajaDeseada;
      if (esProfesionalSLP && tasaRetencionEfectiva > 0.25) {
        tasaRetencionEfectiva = 0.25;
      }

      // Ejecución de la comparativa de base
      const comp = this.compareAutonomoVsSL(beneficioNeto, tasaRetencionEfectiva, cuotaAutonomoAnual, null, territorio);

      // Ahorro neto real considerando estructura:
      // Riqueza neta generada en SL frente a Autónomo
      const riquezaSL = (comp.sociedad.netoLiquidoSocio || 0) + (comp.sociedad.capitalRetenidoEnSociedad || 0);
      const riquezaAutonomo = comp.autonomo.netoFinal || 0;
      const ahorroNetoRealAnual = Math.round((riquezaSL - riquezaAutonomo) * 100) / 100;

      // Diagnóstico y Semáforo
      let semaforo = 'rojo'; // 'verde' | 'amarillo' | 'rojo'
      let tipoRecomendado = esProfesionalSLP ? 'SLP' : 'SL';
      let motivoPrincipal = '';

      if (beneficioNeto < 30000 || ahorroNetoRealAnual <= 0) {
        semaforo = 'rojo';
        motivoPrincipal = `Con un beneficio de ${typeof eur === 'function' ? eur(beneficioNeto) : beneficioNeto} €, los costes fijos de una sociedad (~1.200 €/año de contabilidad mercantil, depósito de cuentas y libros) anulan la ventaja fiscal. Te recomendamos mantenerte como Autónomo.`;
      } else if (beneficioNeto >= 50000 && ahorroNetoRealAnual >= 1200) {
        semaforo = 'verde';
        motivoPrincipal = `Tu volumen actual genera un ahorro neto de ${typeof eur === 'function' ? eur(ahorroNetoRealAnual) : ahorroNetoRealAnual} €/año tras descontar todos los costes de estructura. Es el momento idóneo para dar el salto a ${tipoRecomendado}.`;
      } else {
        semaforo = 'amarillo';
        motivoPrincipal = `Te encuentras en zona de transición (beneficio de ${typeof eur === 'function' ? eur(beneficioNeto) : beneficioNeto} € con ahorro neto de ${typeof eur === 'function' ? eur(ahorroNetoRealAnual) : ahorroNetoRealAnual} €/año). El paso a ${tipoRecomendado} es recomendable si deseas blindar tu patrimonio personal o prevés contratar empleados.`;
      }

      // Ventajas e Inconvenientes estratégicos
      const ventajasClave = [
        "Blindaje Patrimonial: Responsabilidad limitada al capital social frente a acreedores (el autónomo responde con todos sus bienes presentes y futuros).",
        `Tipo Impositivo Fijo: Tributación en Sociedades al ${Math.round((comp.tipoISAplicado || 0.23) * 100)}% frente a los tramos de IRPF que alcanzan hasta el 47%.`,
        "Prestigio Comercial: Mayor facilidad para licitaciones públicas, financiación bancaria y acuerdos con grandes corporaciones.",
        "Deducción ampliada: Mayor flexibilidad en gastos afectos y amortización acelerada para pymes (ERD)."
      ];

      const inconvenientesClave = [
        "Coste Fijo de Estructura: ~1.200 €/año en gestoría mercantil, legalización de libros contables y depósito de cuentas en el Registro Mercantil.",
        "Caja Independiente: No puedes retirar dinero libremente para uso particular sin nómina justificada o reparto formal de dividendos.",
        "Coste de Constitución: Gastos iniciales de notaría, registro mercantil y depósito de capital social (~3.000 €).",
        esProfesionalSLP
          ? "Obligación de SLP (Art. 18.6 LIS): Al ser actividad profesional, debes pagarte en nómina al menos el 75%-85% del resultado a precio de mercado."
          : "Mayor carga de obligaciones formales y requerimientos documentales ante Hacienda."
      ];

      return {
        tipoRecomendado,
        esProfesionalSLP,
        semaforo,
        ahorroNetoRealAnual,
        ahorroFiscalBruto: comp.ahorroFiscalAnual,
        motivoPrincipal,
        alertaConcentracionCliente,
        topClientShare: Math.round(topClientShare * 100),
        topClientName,
        deudasVivas: Math.round(deudasVivas * 100) / 100,
        numFacturas,
        tasaRetencionEfectiva,
        beneficioNeto,
        totalIngresos,
        totalGastos,
        compBase: comp,
        ventajasClave,
        inconvenientesClave
      };
    }
  };

  // --- CONTROLADOR DE INTERFAZ Y EVENTOS DE PLANIFICACIÓN FISCAL ---

  function initFiscalSubtabsDragScroll() {
    if (typeof window !== 'undefined' && typeof window.initV2HubTabsDragScroll === 'function') {
      window.initV2HubTabsDragScroll();
      return;
    }
  }

  let activeFiscalSubTab = 'simulador';

  function switchFiscalSubTab(tabId) {
    activeFiscalSubTab = tabId;
    if (typeof global !== 'undefined') global.activeFiscalSubTab = tabId;
    document.querySelectorAll('.fiscal-subtab').forEach(t => t.classList.remove('active'));
    const activeBtn = document.getElementById(`fsub-tab-${tabId}`);
    if (activeBtn) {
      activeBtn.classList.add('active');
      if (typeof activeBtn.scrollIntoView === 'function') {
        try {
          activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } catch (e) {}
      }
    }

    document.querySelectorAll('.fiscal-subpane').forEach(p => p.style.display = 'none');
    const pane = document.getElementById(`fsub-pane-${tabId}`);
    if (pane) pane.style.display = 'block';

    initFiscalSubtabsDragScroll();

    try {
      if (tabId === 'simulador' || tabId === 'incentivos' || tabId === 'prorrata') {
        refreshActivePlannerTab(tabId);
      }
    } catch (err) {
      console.error('Error refreshing planner subtab:', err);
    }
  }

  async function refreshActivePlannerTab(tabId) {
    if (tabId === 'simulador') {
      onAutonomoVsSLInputChanged();
      if (document.getElementById('sim-sl-diag-executive-card')) {
        runDiagnosticoAutonomoVsSLUI();
      }
    } else if (tabId === 'incentivos') {
      onERDInputChanged();
    } else if (tabId === 'prorrata') {
      onProrrataInputChanged();
    }
  }

  function onAutonomoVsSLInputChanged() {
    const profitInput = document.getElementById('sim-sl-profit');
    const savingInput = document.getElementById('sim-sl-saving');
    const retaInput = document.getElementById('sim-sl-reta');
    const territorySelect = document.getElementById('sim-sl-territory');

    if (!profitInput) return;

    const profit = parseFloat(profitInput.value) || 0;
    const savingPct = (parseFloat(savingInput ? savingInput.value : 30) || 30) / 100;
    const reta = parseFloat(retaInput ? retaInput.value : 3600) || 3600;
    const territory = territorySelect ? territorySelect.value : 'comun';

    // Label indicators
    const profitValLabel = document.getElementById('sim-sl-profit-val');
    if (profitValLabel) profitValLabel.textContent = typeof eur === 'function' ? eur(profit) + ' €' : profit + ' €';

    const savingValLabel = document.getElementById('sim-sl-saving-val');
    if (savingValLabel) savingValLabel.textContent = Math.round(savingPct * 100) + '%';

    // Execution
    const result = FiscalPlanner.compareAutonomoVsSL(profit, savingPct, reta, null, territory);
    const optimalSalaryResult = FiscalPlanner.calculateOptimalSalary(profit, result.tipoISAplicado, territory);

    // Populate Results UI
    const elRecBadge = document.getElementById('sim-sl-rec-badge');
    if (elRecBadge) {
      if (result.recomendacion === 'CONSTITUIR_SL') {
        elRecBadge.className = 'sim-badge-rec rec-sl';
        elRecBadge.innerHTML = ' RECOMENDACIÓN: CONSTITUIR SOCIEDAD LIMITADA (SL)';
      } else {
        elRecBadge.className = 'sim-badge-rec rec-autonomo';
        elRecBadge.innerHTML = ' RECOMENDACIÓN: MANTENERSE COMO AUTÓNOMO';
      }
    }

    const elRecMotivo = document.getElementById('sim-sl-rec-motivo');
    if (elRecMotivo) elRecMotivo.textContent = result.motivo;

    const elAhorro = document.getElementById('sim-sl-ahorro-val');
    if (elAhorro) {
      const isPos = result.ahorroFiscalAnual >= 0;
      elAhorro.textContent = (isPos ? '+' : '') + (typeof eur === 'function' ? eur(result.ahorroFiscalAnual) : result.ahorroFiscalAnual) + ' €/año';
      elAhorro.style.color = isPos ? 'var(--success)' : 'var(--danger)';
    }

    // Card Autónomo
    if (document.getElementById('sim-aut-impuestos')) {
      document.getElementById('sim-aut-impuestos').textContent = (typeof eur === 'function' ? eur(result.autonomo.impuestos) : result.autonomo.impuestos) + ' €';
      document.getElementById('sim-aut-dificil').textContent = (typeof eur === 'function' ? eur(result.autonomo.gastosDificilJust) : result.autonomo.gastosDificilJust) + ' €';
      document.getElementById('sim-aut-neto').textContent = (typeof eur === 'function' ? eur(result.autonomo.netoFinal) : result.autonomo.netoFinal) + ' €';
      document.getElementById('sim-aut-tipo').textContent = result.autonomo.tipoEfectivo;
    }

    // Card Sociedad
    if (document.getElementById('sim-sl-is-cuota')) {
      document.getElementById('sim-sl-is-cuota').textContent = (typeof eur === 'function' ? eur(result.sociedad.impuestoSociedades) : result.sociedad.impuestoSociedades) + ' €';
      document.getElementById('sim-sl-socio-irpf').textContent = (typeof eur === 'function' ? eur(result.sociedad.impuestoSocioIRPF) : result.sociedad.impuestoSocioIRPF) + ' €';
      document.getElementById('sim-sl-total-tax').textContent = (typeof eur === 'function' ? eur(result.sociedad.totalImpuestos) : result.sociedad.totalImpuestos) + ' €';
      document.getElementById('sim-sl-socio-neto').textContent = (typeof eur === 'function' ? eur(result.sociedad.netoLiquidoSocio) : result.sociedad.netoLiquidoSocio) + ' €';
      document.getElementById('sim-sl-caja-ret').textContent = (typeof eur === 'function' ? eur(result.sociedad.capitalRetenidoEnSociedad) : result.sociedad.capitalRetenidoEnSociedad) + ' €';
      document.getElementById('sim-sl-tipo-glob').textContent = result.sociedad.tipoEfectivoGlobal;
    }

    // Optimal Salary Box
    if (document.getElementById('sim-opt-sueldo')) {
      document.getElementById('sim-opt-sueldo').textContent = (typeof eur === 'function' ? eur(optimalSalaryResult.sueldoOptimoRecomendado) : optimalSalaryResult.sueldoOptimoRecomendado) + ' €';
      document.getElementById('sim-opt-benef-sl').textContent = (typeof eur === 'function' ? eur(optimalSalaryResult.beneficioEnSociedad) : optimalSalaryResult.beneficioEnSociedad) + ' €';
      document.getElementById('sim-opt-min-tax').textContent = (typeof eur === 'function' ? eur(optimalSalaryResult.costeFiscalMinimo) : optimalSalaryResult.costeFiscalMinimo) + ' €';
    }

    // Actualizar también la Tarjeta Ejecutiva de Diagnóstico en tiempo real
    const prof = typeof getProfile === 'function' ? getProfile() : {};
    const iaeCodes = (prof.iaeCode || '').split(',').map(s => s.trim()).filter(Boolean);
    const esProfesionalSLP = FiscalPlanner.isProfessionalIAE(iaeCodes);
    const tipoRecomendado = esProfesionalSLP ? 'SLP' : 'SL';

    const riquezaSL = (result.sociedad.netoLiquidoSocio || 0) + (result.sociedad.capitalRetenidoEnSociedad || 0);
    const riquezaAutonomo = result.autonomo.netoFinal || 0;
    const ahorroNetoRealAnual = Math.round((riquezaSL - riquezaAutonomo) * 100) / 100;

    let semaforo = 'rojo';
    let motivoPrincipal = '';

    if (profit < 30000 || ahorroNetoRealAnual <= 0) {
      semaforo = 'rojo';
      motivoPrincipal = `Con un beneficio de ${typeof eur === 'function' ? eur(profit) : profit} €, los costes fijos de una sociedad (~1.200 €/año de contabilidad mercantil, depósito de cuentas y libros) anulan la ventaja fiscal. Te recomendamos mantenerte como Autónomo.`;
    } else if (profit >= 50000 && ahorroNetoRealAnual >= 1200) {
      semaforo = 'verde';
      motivoPrincipal = `Tu volumen genera un ahorro neto de ${typeof eur === 'function' ? eur(ahorroNetoRealAnual) : ahorroNetoRealAnual} €/año tras descontar todos los costes de estructura mercantil. Es el momento idóneo para dar el salto a ${tipoRecomendado}.`;
    } else {
      semaforo = 'amarillo';
      motivoPrincipal = `Te encuentras en zona de transición (beneficio de ${typeof eur === 'function' ? eur(profit) : profit} € con ahorro neto de ${typeof eur === 'function' ? eur(ahorroNetoRealAnual) : ahorroNetoRealAnual} €/año). El paso a ${tipoRecomendado} es recomendable si deseas blindar tu patrimonio personal o contratar empleados.`;
    }

    const ventajasClave = [
      "Blindaje Patrimonial: Responsabilidad limitada al capital social frente a acreedores (el autónomo responde con todos sus bienes presentes y futuros).",
      `Tipo Impositivo Fijo: Tributación en Sociedades al ${Math.round((result.tipoISAplicado || 0.23) * 100)}% frente a los tramos de IRPF que alcanzan hasta el 47%.`,
      "Prestigio Comercial: Mayor facilidad para licitaciones públicas, financiación bancaria y acuerdos con grandes corporaciones.",
      "Deducción ampliada: Mayor flexibilidad en gastos afectos y amortización acelerada para pymes (ERD)."
    ];

    const inconvenientesClave = [
      "Coste Fijo de Estructura: ~1.200 €/año en gestoría mercantil, legalización de libros contables y depósito de cuentas en el Registro Mercantil.",
      "Caja Independiente: No puedes retirar dinero libremente para uso particular sin nómina justificada o reparto formal de dividendos.",
      "Coste de Constitución: Gastos iniciales de notaría, registro mercantil y depósito de capital social (~3.000 €).",
      esProfesionalSLP
        ? "Obligación de SLP (Art. 18.6 LIS): Al ser actividad profesional, debes pagarte en nómina al menos el 75%-85% del resultado a precio de mercado."
        : "Mayor carga de obligaciones formales y requerimientos documentales ante Hacienda."
    ];

    renderExecutiveCard({
      tipoRecomendado,
      esProfesionalSLP,
      semaforo,
      ahorroNetoRealAnual,
      motivoPrincipal,
      beneficioNeto: profit,
      topClientShare: window._lastAuditResult ? window._lastAuditResult.topClientShare : 0,
      topClientName: window._lastAuditResult ? window._lastAuditResult.topClientName : '',
      alertaConcentracionCliente: window._lastAuditResult ? window._lastAuditResult.alertaConcentracionCliente : false,
      deudasVivas: window._lastAuditResult ? window._lastAuditResult.deudasVivas : 0,
      ventajasClave,
      inconvenientesClave
    });

    // Also update PPES optimization live with current profit and territory
    onPPESInputChanged();
  }

  function renderExecutiveCard(diag) {
    const card = document.getElementById('sim-sl-diag-executive-card');
    if (!card) return;
    card.style.display = 'block';

    const elBadge = document.getElementById('diag-semaforo-badge');
    if (elBadge) {
      if (diag.semaforo === 'verde') {
        elBadge.className = 'diag-badge diag-verde';
        elBadge.style.background = 'rgba(0, 230, 118, 0.15)';
        elBadge.style.border = '1px solid var(--success)';
        elBadge.style.color = 'var(--success)';
        elBadge.innerHTML = `🟢 <strong>MOMENTO ÓPTIMO: CONSTITUIR ${diag.tipoRecomendado}</strong>`;
      } else if (diag.semaforo === 'amarillo') {
        elBadge.className = 'diag-badge diag-amarillo';
        elBadge.style.background = 'rgba(255, 179, 0, 0.15)';
        elBadge.style.border = '1px solid #ffb300';
        elBadge.style.color = '#ffb300';
        elBadge.innerHTML = `🟡 <strong>ZONA DE TRANSICIÓN: ESTUDIO RECOMENDADO</strong>`;
      } else {
        elBadge.className = 'diag-badge diag-rojo';
        elBadge.style.background = 'rgba(255, 74, 74, 0.15)';
        elBadge.style.border = '1px solid var(--danger)';
        elBadge.style.color = 'var(--danger)';
        elBadge.innerHTML = `🔴 <strong>RECOMENDACIÓN: MANTENERSE COMO AUTÓNOMO</strong>`;
      }
    }

    const elMotivo = document.getElementById('diag-motivo-text');
    if (elMotivo) elMotivo.textContent = diag.motivoPrincipal;

    const elAhorroNeto = document.getElementById('diag-ahorro-neto-real');
    if (elAhorroNeto) {
      const isPos = diag.ahorroNetoRealAnual > 0;
      elAhorroNeto.textContent = (isPos ? '+' : '') + (typeof eur === 'function' ? eur(diag.ahorroNetoRealAnual) : diag.ahorroNetoRealAnual) + ' €/año';
      elAhorroNeto.style.color = isPos ? 'var(--success)' : 'var(--danger)';
    }

    const elBeneficioReal = document.getElementById('diag-beneficio-real');
    if (elBeneficioReal) {
      elBeneficioReal.textContent = (typeof eur === 'function' ? eur(diag.beneficioNeto) : diag.beneficioNeto) + ' €';
    }

    const elSlpAlert = document.getElementById('diag-slp-alert');
    if (elSlpAlert) {
      elSlpAlert.style.display = diag.esProfesionalSLP ? 'flex' : 'none';
    }

    const elConcentracionAlert = document.getElementById('diag-concentracion-alert');
    if (elConcentracionAlert) {
      if (diag.alertaConcentracionCliente) {
        elConcentracionAlert.style.display = 'flex';
        const elText = document.getElementById('diag-concentracion-text');
        if (elText) {
          elText.innerHTML = `El <strong>${diag.topClientShare}%</strong> de tu facturación proviene de tu cliente principal (<em>${diag.topClientName || 'Cliente Top'}</em>). Para evitar inspecciones de Hacienda por «sociedad pantalla o interpuesta», asegúrate de contar con infraestructura propia antes de dar el salto.`;
        }
      } else {
        elConcentracionAlert.style.display = 'none';
      }
    }

    const elDeudasBox = document.getElementById('diag-deudas-box');
    if (elDeudasBox) {
      if (diag.deudasVivas > 0) {
        elDeudasBox.style.display = 'block';
        const elDeudasText = document.getElementById('diag-deudas-text');
        if (elDeudasText) {
          elDeudasText.textContent = `Tienes ${typeof eur === 'function' ? eur(diag.deudasVivas) : diag.deudasVivas} € en pagos comerciales pendientes. Constituir una SL blindaría tu vivienda y ahorros personales frente a contingencias económicas.`;
        }
      } else {
        elDeudasBox.style.display = 'none';
      }
    }

    const elVentajasList = document.getElementById('diag-ventajas-list');
    if (elVentajasList && Array.isArray(diag.ventajasClave)) {
      elVentajasList.innerHTML = diag.ventajasClave.map(v => `<li style="margin-bottom:6px;"> ${v}</li>`).join('');
    }

    const elInconvenientesList = document.getElementById('diag-inconvenientes-list');
    if (elInconvenientesList && Array.isArray(diag.inconvenientesClave)) {
      elInconvenientesList.innerHTML = diag.inconvenientesClave.map(i => `<li style="margin-bottom:6px;"> ${i}</li>`).join('');
    }

    const elCtaBtn = document.getElementById('diag-cta-transition-btn');
    if (elCtaBtn) {
      elCtaBtn.textContent = `🚀 Iniciar Transición a ${diag.tipoRecomendado} con AUTOGEST`;
    }
  }

  async function runDiagnosticoAutonomoVsSLUI() {
    try {
      const diag = await FiscalPlanner.diagnoseAutonomoVsSL();
      window._lastAuditResult = diag;

      // Sincronizar slider de beneficio con el beneficio real auditado si es positivo
      const profitInput = document.getElementById('sim-sl-profit');
      if (profitInput && diag.beneficioNeto > 0) {
        profitInput.value = diag.beneficioNeto;
      }

      // Sincronizar slider de ahorro si aplica
      const savingInput = document.getElementById('sim-sl-saving');
      if (savingInput && diag.tasaRetencionEfectiva !== undefined) {
        savingInput.value = Math.round(diag.tasaRetencionEfectiva * 100);
      }

      onAutonomoVsSLInputChanged();

      // Renderizar con datos auditados
      renderExecutiveCard(diag);

      if (typeof showToast === 'function') {
        showToast(` Auditoría inteligente completada con tus cuentas reales.`);
      }
    } catch (e) {
      console.error('Error ejecutando diagnóstico Autónomo vs SL:', e);
    }
  }

  function onPPESInputChanged() {
    const profitInput = document.getElementById('sim-sl-profit');
    const aportacionInput = document.getElementById('sim-ppes-aportacion');
    const territorySelect = document.getElementById('sim-sl-territory');

    const profit = parseFloat(profitInput ? profitInput.value : 45000) || 45000;
    const aportacion = parseFloat(aportacionInput ? aportacionInput.value : 5750) || 0;
    const territory = territorySelect ? territorySelect.value : 'comun';

    const aportacionLabel = document.getElementById('sim-ppes-aportacion-val');
    if (aportacionLabel) {
      aportacionLabel.textContent = typeof eur === 'function' ? eur(aportacion) + ' €' : aportacion + ' €';
    }

    const result = FiscalPlanner.calculatePPESOptimization(profit, aportacion, territory);

    if (document.getElementById('sim-ppes-ahorro')) {
      document.getElementById('sim-ppes-ahorro').textContent = (typeof eur === 'function' ? eur(result.ahorroFiscalIRPF) : result.ahorroFiscalIRPF) + ' €';
      document.getElementById('sim-ppes-tipo').textContent = result.tipoMarginalAhorro;
      document.getElementById('sim-ppes-coste-real').textContent = (typeof eur === 'function' ? eur(result.costeRealAportacion) : result.costeRealAportacion) + ' €';
      document.getElementById('sim-ppes-max-legal').textContent = (typeof eur === 'function' ? eur(result.maxAportacionDeducible) : result.maxAportacionDeducible) + ' €';
    }

    const elExp = document.getElementById('sim-ppes-explanation');
    if (elExp) {
      if (result.aportacionEfectiva <= 0) {
        elExp.innerHTML = `Mueve el control deslizante para simular una aportación a tu plan de jubilación y ver tu ahorro inmediato en IRPF.`;
      } else {
        elExp.innerHTML = ` <strong>Análisis:</strong> Al aportar <strong>${typeof eur === 'function' ? eur(result.aportacionEfectiva) : result.aportacionEfectiva} €</strong> a tu Plan de Pensiones de Autónomo (PPES), Hacienda te rebaja <strong>${typeof eur === 'function' ? eur(result.ahorroFiscalIRPF) : result.ahorroFiscalIRPF} €</strong> de IRPF. Por tanto, acumulas ${typeof eur === 'function' ? eur(result.aportacionEfectiva) : result.aportacionEfectiva} € de patrimonio para tu jubilación con un desembolso real de tu bolsillo de solo <strong>${typeof eur === 'function' ? eur(result.costeRealAportacion) : result.costeRealAportacion} €</strong> (subvención fiscal del <strong>${result.tipoMarginalAhorro}</strong>).`;
      }
    }
  }

  function onERDInputChanged() {
    const biInput = document.getElementById('sim-erd-bi');
    const fpInput = document.getElementById('sim-erd-fp');
    const isRateSelect = document.getElementById('sim-erd-rate');

    if (!biInput) return;

    const bi = parseFloat(biInput.value) || 0;
    const fp = parseFloat(fpInput ? fpInput.value : 0) || 0;
    const rate = parseFloat(isRateSelect ? isRateSelect.value : 0.23) || 0.23;

    const result = FiscalPlanner.calculateERDIncentives(bi, fp, rate);

    if (document.getElementById('sim-erd-res-niv')) {
      document.getElementById('sim-erd-res-niv').textContent = (typeof eur === 'function' ? eur(result.reservaNivelacionDotar) : result.reservaNivelacionDotar) + ' €';
      document.getElementById('sim-erd-res-cap').textContent = (typeof eur === 'function' ? eur(result.reservaCapitalizacionDotar) : result.reservaCapitalizacionDotar) + ' €';
      document.getElementById('sim-erd-bi-adj').textContent = (typeof eur === 'function' ? eur(result.baseImponibleAjustada) : result.baseImponibleAjustada) + ' €';
      document.getElementById('sim-erd-cuota-final').textContent = (typeof eur === 'function' ? eur(result.cuotaIS) : result.cuotaIS) + ' €';
      document.getElementById('sim-erd-ahorro').textContent = (typeof eur === 'function' ? eur(result.ahorroInmediatoCaja) : result.ahorroInmediatoCaja) + ' €';
    }

    // Canarias RIC
    const ricDotInput = document.getElementById('sim-ric-dot');
    const ricDot = parseFloat(ricDotInput ? ricDotInput.value : bi * 0.50) || 0;
    const ricResult = FiscalPlanner.calculateRICIncentive(bi, ricDot, rate);

    if (document.getElementById('sim-ric-max')) {
      document.getElementById('sim-ric-max').textContent = (typeof eur === 'function' ? eur(ricResult.maxDotacionRIC) : ricResult.maxDotacionRIC) + ' €';
      document.getElementById('sim-ric-cuota').textContent = (typeof eur === 'function' ? eur(ricResult.cuotaIS) : ricResult.cuotaIS) + ' €';
      document.getElementById('sim-ric-ahorro').textContent = (typeof eur === 'function' ? eur(ricResult.ahorroImpuesto) : ricResult.ahorroImpuesto) + ' €';
    }
  }

  function onProrrataInputChanged() {
    const sujetaInput = document.getElementById('sim-pro-sujeta');
    const exentaInput = document.getElementById('sim-pro-exenta');

    if (!sujetaInput || !exentaInput) return;

    const sujeta = parseFloat(sujetaInput.value) || 0;
    const exenta = parseFloat(exentaInput.value) || 0;

    const proResult = FiscalPlanner.calculateProrrata(sujeta, exenta);

    if (document.getElementById('sim-pro-pct-exacto')) {
      document.getElementById('sim-pro-pct-exacto').textContent = proResult.porcentajeExacto + '%';
      document.getElementById('sim-pro-pct-definitivo').textContent = proResult.porcentajeDefinitivo + '%';
      document.getElementById('sim-pro-total-ops').textContent = (typeof eur === 'function' ? eur(proResult.totalOperaciones) : proResult.totalOperaciones) + ' €';
    }

    // Prorrata General vs Especial
    const ivaSujetos = parseFloat(document.getElementById('sim-pro-iva-sujetos')?.value) || 0;
    const ivaExentos = parseFloat(document.getElementById('sim-pro-iva-exentos')?.value) || 0;
    const ivaComunes = parseFloat(document.getElementById('sim-pro-iva-comunes')?.value) || 0;

    const compResult = FiscalPlanner.compareProrrataGeneralVsEspecial(ivaSujetos, ivaExentos, ivaComunes, proResult.porcentajeDefinitivo);

    if (document.getElementById('sim-pro-ded-general')) {
      document.getElementById('sim-pro-ded-general').textContent = (typeof eur === 'function' ? eur(compResult.deducibleGeneral) : compResult.deducibleGeneral) + ' €';
      document.getElementById('sim-pro-ded-especial').textContent = (typeof eur === 'function' ? eur(compResult.deducibleEspecial) : compResult.deducibleEspecial) + ' €';
      document.getElementById('sim-pro-dif-ahorro').textContent = (typeof eur === 'function' ? eur(compResult.diferenciaAhorro) : compResult.diferenciaAhorro) + ' €';
      
      const elOptimo = document.getElementById('sim-pro-optimo');
      if (elOptimo) {
        elOptimo.textContent = compResult.metodoOptimo === 'PRORRATA_ESPECIAL' ? ' PRORRATA ESPECIAL (Mayor Deducción)' : ' PRORRATA GENERAL (Más Sencilla)';
      }

      const elAlert = document.getElementById('sim-pro-legal-alert');
      if (elAlert) {
        elAlert.textContent = compResult.advertenciaLegal;
        elAlert.style.display = compResult.obligatoriedadEspecial ? 'block' : 'none';
      }
    }
  }

  async function loadLiveFinancialDataToPlanner() {
    try {
      const year = new Date().getFullYear();
      const live = await FiscalPlanner.getLiveFiscalData(year);

      // 1. Sliders Autónomo vs SL
      const profitSlider = document.getElementById('sim-sl-profit');
      if (profitSlider) {
        profitSlider.value = live.beneficioNeto > 0 ? live.beneficioNeto : 45000;
      }

      // 2. Prorrata
      const sujetaInput = document.getElementById('sim-pro-sujeta');
      const exentaInput = document.getElementById('sim-pro-exenta');
      if (sujetaInput) sujetaInput.value = live.totalIngresosSujetos;
      if (exentaInput) exentaInput.value = live.totalIngresosExentos;

      // 3. Gastos para Prorrata
      const ivaComunesInput = document.getElementById('sim-pro-iva-comunes');
      if (ivaComunesInput && live.totalIvaSoportado > 0) {
        ivaComunesInput.value = live.totalIvaSoportado;
      }

      // 4. Incentivos ERD
      const biInput = document.getElementById('sim-erd-bi');
      if (biInput) {
        biInput.value = live.beneficioNeto > 0 ? live.beneficioNeto : 30000;
      }

      // Sync active view
      onAutonomoVsSLInputChanged();
      onERDInputChanged();
      onProrrataInputChanged();

      if (typeof showToast === 'function') {
        showToast(` Datos reales del ejercicio ${year} cargados en los simuladores.`);
      }
    } catch (e) {
      console.error('Error loading live data to planner:', e);
    }
  }

  function saveProrrataAndRetaConfig() {
    try {
      const prorrataVal = document.getElementById('sim-pro-pct-definitivo') 
        ? parseInt(document.getElementById('sim-pro-pct-definitivo').textContent) 
        : 100;
      const customProrrataInput = document.getElementById('cfg-active-prorrata');
      const activeProrrata = customProrrataInput ? (parseFloat(customProrrataInput.value) || prorrataVal || 100) : (prorrataVal || 100);

      const retaInput = document.getElementById('sim-sl-reta');
      const retaCuota = retaInput ? (parseFloat(retaInput.value) || 3600) : 3600;

      let prof = typeof getProfile === 'function' ? getProfile() : {};
      prof.prorrataIva = activeProrrata;
      prof.retaCuotaAnual = retaCuota;

      if (typeof saveProfileDirectly === 'function') {
        saveProfileDirectly(prof);
      } else {
        localStorage.setItem('autogest_profile', JSON.stringify(prof));
      }

      if (typeof showToast === 'function') {
        showToast(` Ajustes guardados: Prorrata al ${activeProrrata}% aplicada a tus impuestos.`);
      }
    } catch (e) {
      console.error('Error saving fiscal config from planner:', e);
    }
  }

  // Export to window/module
  global.FiscalPlanner = FiscalPlanner;
  global.switchFiscalSubTab = switchFiscalSubTab;
  global.onAutonomoVsSLInputChanged = onAutonomoVsSLInputChanged;
  global.onPPESInputChanged = onPPESInputChanged;
  global.onERDInputChanged = onERDInputChanged;
  global.onProrrataInputChanged = onProrrataInputChanged;
  global.loadLiveFinancialDataToPlanner = loadLiveFinancialDataToPlanner;
  global.saveProrrataAndRetaConfig = saveProrrataAndRetaConfig;
  global.initFiscalSubtabsDragScroll = initFiscalSubtabsDragScroll;
  global.runDiagnosticoAutonomoVsSLUI = runDiagnosticoAutonomoVsSLUI;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = FiscalPlanner;
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      initFiscalSubtabsDragScroll();
    });
  }

})(typeof window !== 'undefined' ? window : this);
