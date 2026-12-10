/**
 * JURISDICTION & FISCAL COMPLIANCE ENGINE FOR AUTOGEST
 * Handles territorial geolocalization, postal codes, regional tax regimes (IVA, IGIC, Foral, IPSI),
 * cross-border transaction rules (EU/Intl), compliance alerts, and mandatory invoice legal clauses.
 */

(function(global) {
  'use strict';

  // Master dictionary of Spanish Postal Code Prefixes to Provinces & Autonomous Communities
  const SPANISH_PROVINCES = {
    '01': { name: 'Álava / Araba', cc_aa: 'País Vasco', region: 'PAIS_VASCO_ALAVA' },
    '02': { name: 'Albacete', cc_aa: 'Castilla-La Mancha', region: 'REGIMEN_COMUN' },
    '03': { name: 'Alicante / Alacant', cc_aa: 'Comunidad Valenciana', region: 'REGIMEN_COMUN' },
    '04': { name: 'Almería', cc_aa: 'Andalucía', region: 'REGIMEN_COMUN' },
    '05': { name: 'Ávila', cc_aa: 'Castilla y León', region: 'REGIMEN_COMUN' },
    '06': { name: 'Badajoz', cc_aa: 'Extremadura', region: 'REGIMEN_COMUN' },
    '07': { name: 'Illes Balears', cc_aa: 'Islas Baleares', region: 'REGIMEN_COMUN' },
    '08': { name: 'Barcelona', cc_aa: 'Cataluña', region: 'REGIMEN_COMUN' },
    '09': { name: 'Burgos', cc_aa: 'Castilla y León', region: 'REGIMEN_COMUN' },
    '10': { name: 'Cáceres', cc_aa: 'Extremadura', region: 'REGIMEN_COMUN' },
    '11': { name: 'Cádiz', cc_aa: 'Andalucía', region: 'REGIMEN_COMUN' },
    '12': { name: 'Castellón / Castelló', cc_aa: 'Comunidad Valenciana', region: 'REGIMEN_COMUN' },
    '13': { name: 'Ciudad Real', cc_aa: 'Castilla-La Mancha', region: 'REGIMEN_COMUN' },
    '14': { name: 'Córdoba', cc_aa: 'Andalucía', region: 'REGIMEN_COMUN' },
    '15': { name: 'A Coruña', cc_aa: 'Galicia', region: 'REGIMEN_COMUN' },
    '16': { name: 'Cuenca', cc_aa: 'Castilla-La Mancha', region: 'REGIMEN_COMUN' },
    '17': { name: 'Girona', cc_aa: 'Cataluña', region: 'REGIMEN_COMUN' },
    '18': { name: 'Granada', cc_aa: 'Andalucía', region: 'REGIMEN_COMUN' },
    '19': { name: 'Guadalajara', cc_aa: 'Castilla-La Mancha', region: 'REGIMEN_COMUN' },
    '20': { name: 'Gipuzkoa', cc_aa: 'País Vasco', region: 'PAIS_VASCO_GIPUZKOA' },
    '21': { name: 'Huelva', cc_aa: 'Andalucía', region: 'REGIMEN_COMUN' },
    '22': { name: 'Huesca', cc_aa: 'Aragón', region: 'REGIMEN_COMUN' },
    '23': { name: 'Jaén', cc_aa: 'Andalucía', region: 'REGIMEN_COMUN' },
    '24': { name: 'León', cc_aa: 'Castilla y León', region: 'REGIMEN_COMUN' },
    '25': { name: 'Lleida', cc_aa: 'Cataluña', region: 'REGIMEN_COMUN' },
    '26': { name: 'La Rioja', cc_aa: 'La Rioja', region: 'REGIMEN_COMUN' },
    '27': { name: 'Lugo', cc_aa: 'Galicia', region: 'REGIMEN_COMUN' },
    '28': { name: 'Madrid', cc_aa: 'Comunidad de Madrid', region: 'REGIMEN_COMUN' },
    '29': { name: 'Málaga', cc_aa: 'Andalucía', region: 'REGIMEN_COMUN' },
    '30': { name: 'Murcia', cc_aa: 'Región de Murcia', region: 'REGIMEN_COMUN' },
    '31': { name: 'Navarra / Nafarroa', cc_aa: 'Navarra', region: 'NAVARRA_FORAL' },
    '32': { name: 'Ourense', cc_aa: 'Galicia', region: 'REGIMEN_COMUN' },
    '33': { name: 'Asturias', cc_aa: 'Principado de Asturias', region: 'REGIMEN_COMUN' },
    '34': { name: 'Palencia', cc_aa: 'Castilla y León', region: 'REGIMEN_COMUN' },
    '35': { name: 'Las Palmas', cc_aa: 'Canarias', region: 'CANARIAS_IGIC' },
    '36': { name: 'Pontevedra', cc_aa: 'Galicia', region: 'REGIMEN_COMUN' },
    '37': { name: 'Salamanca', cc_aa: 'Castilla y León', region: 'REGIMEN_COMUN' },
    '38': { name: 'Santa Cruz de Tenerife', cc_aa: 'Canarias', region: 'CANARIAS_IGIC' },
    '39': { name: 'Cantabria', cc_aa: 'Cantabria', region: 'REGIMEN_COMUN' },
    '40': { name: 'Segovia', cc_aa: 'Castilla y León', region: 'REGIMEN_COMUN' },
    '41': { name: 'Sevilla', cc_aa: 'Andalucía', region: 'REGIMEN_COMUN' },
    '42': { name: 'Soria', cc_aa: 'Castilla y León', region: 'REGIMEN_COMUN' },
    '43': { name: 'Tarragona', cc_aa: 'Cataluña', region: 'REGIMEN_COMUN' },
    '44': { name: 'Teruel', cc_aa: 'Aragón', region: 'REGIMEN_COMUN' },
    '45': { name: 'Toledo', cc_aa: 'Castilla-La Mancha', region: 'REGIMEN_COMUN' },
    '46': { name: 'Valencia / València', cc_aa: 'Comunidad Valenciana', region: 'REGIMEN_COMUN' },
    '47': { name: 'Valladolid', cc_aa: 'Castilla y León', region: 'REGIMEN_COMUN' },
    '48': { name: 'Bizkaia', cc_aa: 'País Vasco', region: 'PAIS_VASCO_BIZKAIA' },
    '49': { name: 'Zamora', cc_aa: 'Castilla y León', region: 'REGIMEN_COMUN' },
    '50': { name: 'Zaragoza', cc_aa: 'Aragón', region: 'REGIMEN_COMUN' },
    '51': { name: 'Ceuta', cc_aa: 'Ceuta', region: 'CEUTA_MELILLA_IPSI' },
    '52': { name: 'Melilla', cc_aa: 'Melilla', region: 'CEUTA_MELILLA_IPSI' }
  };

  // Tax Jurisdiction Metadata Definitions
  const JURISDICTIONS = {
    REGIMEN_COMUN: {
      id: 'comun',
      key: 'REGIMEN_COMUN',
      name: 'Régimen General (Península y Baleares)',
      taxLabel: 'IVA',
      taxAuthority: 'Agencia Estatal de Administración Tributaria (AEAT)',
      indirectTaxType: 'IVA',
      defaultRates: [21, 10, 4, 0],
      defaultRate: 21,
      activeModels: ['m303', 'm130', 'm111', 'm115', 'm349', 'm390'],
      sifCompliance: 'VERIFACTU_ESTATAL',
      icon: ''
    },
    CANARIAS_IGIC: {
      id: 'canarias',
      key: 'CANARIAS_IGIC',
      name: 'Canarias (Régimen Especial REF / IGIC)',
      taxLabel: 'IGIC',
      taxAuthority: 'Agencia Tributaria Canaria (ATC)',
      indirectTaxType: 'IGIC',
      defaultRates: [7, 3, 0, 9.5, 15, 20],
      defaultRate: 7,
      activeModels: ['m420', 'm425', 'm130', 'm111', 'm115'],
      sifCompliance: 'VERIFACTU_CANARIAS',
      icon: ''
    },
    PAIS_VASCO_BIZKAIA: {
      id: 'bizkaia',
      key: 'PAIS_VASCO_BIZKAIA',
      name: 'País Vasco - Bizkaia (Concierto Económico / Batuz)',
      taxLabel: 'IVA',
      taxAuthority: 'Diputación Foral de Bizkaia',
      indirectTaxType: 'IVA',
      defaultRates: [21, 10, 4, 0],
      defaultRate: 21,
      activeModels: ['batuz_140', 'batuz_240', 'm111_biz'],
      sifCompliance: 'TICKETBAI_BATUZ',
      icon: ''
    },
    PAIS_VASCO_GIPUZKOA: {
      id: 'gipuzkoa',
      key: 'PAIS_VASCO_GIPUZKOA',
      name: 'País Vasco - Gipuzkoa (TicketBAI / Zergabidea)',
      taxLabel: 'IVA',
      taxAuthority: 'Diputación Foral de Gipuzkoa',
      indirectTaxType: 'IVA',
      defaultRates: [21, 10, 4, 0],
      defaultRate: 21,
      activeModels: ['m303_gip', 'm130_gip', 'm111_gip'],
      sifCompliance: 'TICKETBAI_GIPUZKOA',
      icon: ''
    },
    PAIS_VASCO_ALAVA: {
      id: 'alava',
      key: 'PAIS_VASCO_ALAVA',
      name: 'País Vasco - Álava (TicketBAI)',
      taxLabel: 'IVA',
      taxAuthority: 'Diputación Foral de Álava',
      indirectTaxType: 'IVA',
      defaultRates: [21, 10, 4, 0],
      defaultRate: 21,
      activeModels: ['m303_ala', 'm130_ala', 'm111_ala'],
      sifCompliance: 'TICKETBAI_ALAVA',
      icon: ''
    },
    NAVARRA_FORAL: {
      id: 'navarra',
      key: 'NAVARRA_FORAL',
      name: 'Navarra (Convenio Económico Foral)',
      taxLabel: 'IVA',
      taxAuthority: 'Hacienda Foral de Navarra',
      indirectTaxType: 'IVA',
      defaultRates: [21, 10, 4, 0],
      defaultRate: 21,
      activeModels: ['mF69', 'm715'],
      sifCompliance: 'VERIFACTU_ESTATAL',
      icon: ''
    },
    CEUTA_MELILLA_IPSI: {
      id: 'ceuta_melilla',
      key: 'CEUTA_MELILLA_IPSI',
      name: 'Ceuta y Melilla (Régimen Especial IPSI)',
      taxLabel: 'IPSI',
      taxAuthority: 'Servicios Tributarios Locales (Ceuta/Melilla)',
      indirectTaxType: 'IPSI',
      defaultRates: [4, 8, 10, 0],
      defaultRate: 4,
      activeModels: ['ipsi_general', 'm130', 'm111'],
      sifCompliance: 'VERIFACTU_ESTATAL',
      icon: ''
    }
  };

  /**
   * Helper: Extracts a 5-digit Spanish postal code from an address string or CP field.
   */
  function extractPostalCode(str) {
    if (!str || typeof str !== 'string') return '';
    const trimmed = str.trim();
    if (/^\d{5}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/\b(0[1-9]|[1-4]\d|5[0-2])\d{3}\b/);
    return match ? match[0] : '';
  }

  /**
   * Helper: Detects province and jurisdiction from a 5-digit postal code.
   */
  function detectJurisdictionFromPostalCode(cp) {
    const cleanCP = extractPostalCode(cp);
    if (!cleanCP || cleanCP.length !== 5) {
      return {
        detected: false,
        cp: cleanCP,
        province: null,
        cc_aa: null,
        jurisdiction: JURISDICTIONS.REGIMEN_COMUN
      };
    }
    const prefix = cleanCP.substring(0, 2);
    const provInfo = SPANISH_PROVINCES[prefix];
    if (provInfo) {
      const jurKey = provInfo.region;
      return {
        detected: true,
        cp: cleanCP,
        province: provInfo.name,
        cc_aa: provInfo.cc_aa,
        jurisdiction: JURISDICTIONS[jurKey] || JURISDICTIONS.REGIMEN_COMUN
      };
    }
    return {
      detected: false,
      cp: cleanCP,
      province: 'Desconocida',
      cc_aa: 'Desconocida',
      jurisdiction: JURISDICTIONS.REGIMEN_COMUN
    };
  }

  /**
   * Resolves the active effective jurisdiction for a company profile.
   */
  function resolveJurisdiction(profile) {
    const prof = profile || {};
    const mode = prof.jurisdictionMode || 'auto'; // 'auto' | 'manual'
    const forcedRegimeId = prof.taxRegime;
    
    // 1. Manual mode
    if (mode === 'manual' && forcedRegimeId) {
      for (const key in JURISDICTIONS) {
        if (JURISDICTIONS[key].id === forcedRegimeId) {
          return {
            effective: JURISDICTIONS[key],
            mode: 'manual',
            isOverride: true,
            detectedInfo: detectJurisdictionFromPostalCode(prof.emisorCP || prof.emisorDir)
          };
        }
      }
    }

    // 2. Auto mode: Detect from CP or Address
    const cp = prof.emisorCP || extractPostalCode(prof.emisorDir);
    const detected = detectJurisdictionFromPostalCode(cp);
    return {
      effective: detected.jurisdiction,
      mode: 'auto',
      isOverride: false,
      detectedInfo: detected
    };
  }

  /**
   * Checks for consistency and legal compliance between address and selected regime.
   */
  function getJurisdictionComplianceNotice(profile) {
    const res = resolveJurisdiction(profile);
    const detectedJur = res.detectedInfo ? res.detectedInfo.jurisdiction : JURISDICTIONS.REGIMEN_COMUN;
    const effectiveJur = res.effective;
    const cp = (profile && (profile.emisorCP || extractPostalCode(profile.emisorDir))) || '';
    const provName = res.detectedInfo && res.detectedInfo.province ? res.detectedInfo.province : '';

    if (res.mode === 'manual' && effectiveJur.key !== detectedJur.key) {
      if (effectiveJur.key === 'CANARIAS_IGIC') {
        return {
          type: 'warning',
          title: ' Aviso Fiscal: Régimen Canario (IGIC) con Domicilio Fuera de Canarias',
          message: `Has seleccionado Régimen Canario (IGIC), pero tu dirección física está en ${provName || 'territorio peninsular/balear'} (CP ${cp || 'sin definir'}).`,
          legalDetail: 'Para aplicar válidamente el IGIC y no repercutir IVA, la normativa tributaria (Arts. 69 y 70 de la Ley 37/1992 del IVA y Ley 20/1991 del IGIC) exige que la sede de la actividad económica, el establecimiento permanente o la expedición material de los bienes radique físicamente en las Islas Canarias.',
          badge: 'Régimen Forzado Manualmente'
        };
      }
      if (effectiveJur.key === 'REGIMEN_COMUN' && detectedJur.key === 'CANARIAS_IGIC') {
        return {
          type: 'info',
          title: 'ℹ Domicilio en Canarias con Régimen General (IVA)',
          message: 'Tu dirección está ubicada en Canarias, pero tienes configurado el Régimen General de IVA peninsular.',
          legalDetail: 'Si tu actividad se desarrolla en Canarias, habitualmente estarás sujeto a IGIC ante la Agencia Tributaria Canaria (ATC) salvo operaciones localizadas en Península o comercio intracomunitario específico.',
          badge: 'Régimen General Forzado'
        };
      }
      if (effectiveJur.key.startsWith('PAIS_VASCO_') || effectiveJur.key === 'NAVARRA_FORAL') {
        return {
          type: 'warning',
          isForal: true,
          title: `⚠️ Aviso Territorio Foral (${effectiveJur.name})`,
          message: `Has seleccionado tributación foral (${effectiveJur.taxAuthority}) con dirección en ${provName || 'otra comunidad'}.`,
          legalDetail: 'AUTOGEST calcula los modelos estatales de Territorio Común AEAT (303, 130, 390) a título orientativo. Para presentación oficial foral deberás usar TicketBAI / Batuz (140/240) o los modelos propios de Hacienda Foral de Navarra (F69/715).',
          badge: 'Régimen Foral (Orientativo AEAT)'
        };
      }
    }

    if (effectiveJur.key.startsWith('PAIS_VASCO_') || effectiveJur.key === 'NAVARRA_FORAL') {
      return {
        type: 'warning',
        isForal: true,
        title: `⚠️ Régimen Foral Activo: ${effectiveJur.name}`,
        message: `Domicilio en ${provName || effectiveJur.name} (${effectiveJur.taxAuthority}).`,
        legalDetail: `Los cálculos AEAT (M303/M130) mostrados en AUTOGEST son orientativos de Territorio Común y no sustituyen a TicketBAI / Batuz ni a la presentación en la Hacienda Foral de Navarra.`,
        badge: res.mode === 'auto' ? 'Auto Foral (Orientativo)' : 'Foral Manual (Orientativo)'
      };
    }

    return {
      type: 'success',
      title: ` Régimen Activo: ${effectiveJur.name}`,
      message: `Tributación alineada con ${provName || 'tu domicilio fiscal'} (${effectiveJur.taxAuthority}).`,
      legalDetail: `Impuesto indirecto por defecto: ${effectiveJur.taxLabel} (${effectiveJur.defaultRate}%). Modelos habilitados: ${effectiveJur.activeModels.join(', ').toUpperCase()}.`,
      badge: res.mode === 'auto' ? ' Auto por Código Postal' : ' Configuración Manual'
    };
  }

  /**
   * Cross-Territorial and Cross-Border Transaction Tax Matrix.
   */
  function resolveTransactionTaxRule(emisorProfile, clientData, options) {
    const emisorRes = resolveJurisdiction(emisorProfile);
    const emisorJur = emisorRes.effective;
    const client = clientData || {};
    const opts = options || {};

    const clientCountry = (client.pais || client.country || 'ES').trim().toUpperCase();
    const clientCP = client.cp || client.postalCode || extractPostalCode(client.direccion || client.address || '');
    const clientDetected = detectJurisdictionFromPostalCode(clientCP);
    const clientJur = (clientCountry === 'ES' && clientDetected.detected) 
      ? clientDetected.jurisdiction 
      : (clientCountry === 'ES' ? JURISDICTIONS.REGIMEN_COMUN : null);

    const isB2B = opts.isB2B !== undefined ? !!opts.isB2B : (!!client.cif || !!client.nif || !!client.vatNumber || !!client.dni);
    const isService = opts.isService !== undefined ? !!opts.isService : true;

    // 1. Non-EU Export (USA, UK, LATAM...)
    const isEU = ['AT','BE','BG','CY','CZ','DE','DK','EE','EL','GR','ES','FI','FR','HR','HU','IE','IT','LT','LU','LV','MT','NL','PL','PT','RO','SE','SI','SK'].includes(clientCountry);
    if (!isEU && clientCountry !== 'ES') {
      return {
        ruleKey: 'EXPORT_NON_EU',
        isSubject: false,
        isExempt: true,
        taxType: emisorJur.indirectTaxType,
        taxRate: 0,
        taxName: `${emisorJur.taxLabel} 0% (Exportación)`,
        legalClause: 'Operación exenta / no sujeta por exportación de servicios/bienes según art. 21 de la Ley 37/1992 del IVA / Ley del IGIC.'
      };
    }

    // 2. EU Intra-community
    if (isEU && clientCountry !== 'ES') {
      if (isB2B) {
        return {
          ruleKey: 'EU_INTRACOMMUNITY_B2B',
          isSubject: false,
          isExempt: true,
          reverseCharge: true,
          taxType: emisorJur.indirectTaxType,
          taxRate: 0,
          taxName: `${emisorJur.taxLabel} 0% (Intracomunitario UE)`,
          legalClause: 'Operación intracomunitaria exenta de IVA según el art. 25 de la Ley 37/1992 del IVA. Inversión del sujeto pasivo (Reverse Charge - Directive 2006/112/EC Art. 196).'
        };
      } else {
        return {
          ruleKey: 'EU_B2C_OSS',
          isSubject: true,
          isExempt: false,
          taxType: 'IVA',
          taxRate: emisorJur.defaultRate,
          taxName: `IVA ${emisorJur.defaultRate}%`,
          legalClause: 'Operación sujeta a IVA régimen general / Ventanilla Única OSS (Directiva 2006/112/CE).'
        };
      }
    }

    // 3. Domestic Cross-Territory: Península <-> Canarias
    if (emisorJur.key === 'REGIMEN_COMUN' && clientJur && clientJur.key === 'CANARIAS_IGIC') {
      if (isB2B && isService) {
        return {
          ruleKey: 'PENINSULA_TO_CANARIAS_B2B_SERVICE',
          isSubject: false,
          isExempt: false,
          taxType: 'IVA',
          taxRate: 0,
          taxName: 'No Sujeto a IVA (Localización Canarias)',
          legalClause: 'Operación no sujeta a IVA por aplicación de las reglas de localización del art. 69/70 de la Ley 37/1992 del IVA. Tributación en destino (IGIC por inversión de sujeto pasivo).'
        };
      }
    }

    if (emisorJur.key === 'CANARIAS_IGIC' && clientJur && clientJur.key === 'REGIMEN_COMUN') {
      if (isB2B && isService) {
        return {
          ruleKey: 'CANARIAS_TO_PENINSULA_B2B_SERVICE',
          isSubject: false,
          isExempt: false,
          taxType: 'IGIC',
          taxRate: 0,
          taxName: 'No Sujeto a IGIC (Localización Península)',
          legalClause: 'Operación no sujeta a IGIC por aplicación de las reglas de localización espacial de los servicios (Ley 20/1991). Sujeta a IVA peninsular en destino.'
        };
      }
    }

    // 4. Standard Domestic
    return {
      ruleKey: 'DOMESTIC_STANDARD',
      isSubject: true,
      isExempt: false,
      taxType: emisorJur.indirectTaxType,
      taxRate: emisorJur.defaultRate,
      taxName: `${emisorJur.taxLabel} ${emisorJur.defaultRate}%`,
      legalClause: ''
    };
  }

  // --- Catálogo Oficial de Causas de Exención de IVA (Art. 6.1.j RD 1619/2012) ---
  const VAT_EXEMPTION_REASONS = {
    art20_sanidad: {
      key: 'art20_sanidad',
      name: 'Sanidad y Medicina (Art. 20.Uno.3º LIVA)',
      shortLabel: 'Exento Art. 20.Uno.3º',
      clause: 'Operación exenta de IVA en virtud del Art. 20.Uno.3º de la Ley 37/1992 (Servicios de asistencia médica y sanitaria).'
    },
    art20_educacion: {
      key: 'art20_educacion',
      name: 'Educación y Formación (Art. 20.Uno.9º LIVA)',
      shortLabel: 'Exento Art. 20.Uno.9º',
      clause: 'Operación exenta de IVA en virtud del Art. 20.Uno.9º de la Ley 37/1992 (Servicios de educación y formación reglada).'
    },
    art20_general: {
      key: 'art20_general',
      name: 'Exención General Art. 20 (Cultura, Seguros, etc.)',
      shortLabel: 'Exento Art. 20 LIVA',
      clause: 'Operación exenta de IVA en virtud del Art. 20 de la Ley 37/1992 del Impuesto sobre el Valor Añadido.'
    },
    art25_intracomunitario: {
      key: 'art25_intracomunitario',
      name: 'Entrega Intracomunitaria UE (Art. 25 LIVA / VIES)',
      shortLabel: 'Exento Intracomunitario Art. 25',
      clause: 'Operación intracomunitaria exenta de IVA según el Art. 25 de la Ley 37/1992 del IVA / Directiva 2006/112/CE. Inversión del sujeto pasivo.'
    },
    art21_exportacion: {
      key: 'art21_exportacion',
      name: 'Exportación Fuera de la UE (Art. 21 LIVA)',
      shortLabel: 'Exento Exportación Art. 21',
      clause: 'Operación exenta de IVA por exportación de bienes/servicios según el Art. 21 de la Ley 37/1992 del IVA.'
    },
    art84_isp: {
      key: 'art84_isp',
      name: 'Inversión del Sujeto Pasivo (Art. 84.Uno.2º LIVA)',
      shortLabel: 'Inversión Sujeto Pasivo (ISP)',
      clause: 'Operación con Inversión del Sujeto Pasivo conforme al Art. 84.Uno.2º de la Ley 37/1992 del IVA.'
    },
    art69_70_no_sujeto: {
      key: 'art69_70_no_sujeto',
      name: 'No Sujeto por Localización (Canarias / Ceuta / Melilla)',
      shortLabel: 'No Sujeto Reglas Localización',
      clause: 'Operación no sujeta a IVA por aplicación de las reglas de localización espacial de los servicios (Art. 69 y 70 de la Ley 37/1992). Tributación en destino.'
    },
    custom: {
      key: 'custom',
      name: 'Otro Motivo de Exención (Personalizado)',
      shortLabel: 'Personalizado',
      clause: ''
    }
  };

  function getVatExemptionClause(key, customText = '') {
    if (!key) return '';
    if (key === 'custom') return (customText || '').trim();
    const item = VAT_EXEMPTION_REASONS[key];
    return item ? item.clause : (customText || '');
  }

  const JurisdictionEngine = {
    SPANISH_PROVINCES,
    JURISDICTIONS,
    VAT_EXEMPTION_REASONS,
    getVatExemptionClause,
    extractPostalCode,
    detectJurisdictionFromPostalCode,
    resolveJurisdiction,
    getJurisdictionComplianceNotice,
    resolveTransactionTaxRule
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = JurisdictionEngine;
  } else {
    global.JurisdictionEngine = JurisdictionEngine;
    global.getJurisdiction = function() {
      const prof = typeof getProfile === 'function' ? getProfile() : {};
      return resolveJurisdiction(prof);
    };
  }

})(typeof window !== 'undefined' ? window : this);
