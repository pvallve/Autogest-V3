/**
 * ==============================================================================
 * AUTOGEST - MOTOR DE EMPAREJAMIENTO DE AYUDAS Y NOTIFICACIONES LOCALES
 * ==============================================================================
 * Arquitectura 100% Local-First & Zero-Knowledge:
 * 1. Descarga el catálogo público estático de forma anónima (o usa fallback offline).
 * 2. Evalúa las condiciones localmente en el dispositivo del usuario:
 *    - Régimen fiscal (taxRegime)
 *    - Tipo de entidad (entityType)
 *    - Epígrafes IAE (prof.iaeCode)
 *    - Facturación anual real calculada desde IndexedDB
 *    - Número de empleados en nómina
 * 3. Persiste el estado de las alertas (leídas, favoritas, descartadas) en LocalStorage.
 * 4. Gestiona la campana del Header, el Buzón Modal y el Widget del Dashboard.
 * ==============================================================================
 */

(function(global) {
  'use strict';

  let cachedCatalog = null;
  let currentAyudasTab = 'todas'; // 'todas', 'nuevas', 'favoritas', 'descartadas'
  let currentAyudasCategoryFilter = 'all'; // 'all', 'familia', 'vivienda', 'senior', 'empresa'
  let isFetchingCatalog = false;

  const CATEGORY_META = {
    'digitalizacion': { iconSymbol: 'sparkles', label: 'Digitalización & IA', badgeClass: 'badge-digital' },
    'empleo': { iconSymbol: 'users', label: 'Empleo & Contratación', badgeClass: 'badge-empleo' },
    'inversion': { iconSymbol: 'trending-up', label: 'Inversión & Expansión', badgeClass: 'badge-inversion' },
    'fiscal': { iconSymbol: 'scale', label: 'Fiscal & Deducciones', badgeClass: 'badge-fiscal' },
    'familia': { iconSymbol: 'users', label: 'Familia & Infancia', badgeClass: 'badge-familia' },
    'vivienda': { iconSymbol: 'home', label: 'Vivienda & Hogar', badgeClass: 'badge-vivienda' },
    'energia': { iconSymbol: 'sparkles', label: 'Energía & Clima', badgeClass: 'badge-energia' },
    'social': { iconSymbol: 'shield', label: 'Protección Social & Discapacidad', badgeClass: 'badge-social' },
    'jubilacion': { iconSymbol: 'user', label: 'Jubilación & Mayores', badgeClass: 'badge-jubilacion' }
  };

  /**
   * Carga el catálogo público de ayudas (desde CDN con fallback local y offline)
   */
  async function loadAyudasCatalog() {
    if (cachedCatalog && cachedCatalog.length > 0) {
      return cachedCatalog;
    }

    if (isFetchingCatalog) {
      return new Promise(resolve => {
        const interval = setInterval(() => {
          if (!isFetchingCatalog) {
            clearInterval(interval);
            resolve(cachedCatalog || (typeof MASTER_AYUDAS !== 'undefined' ? MASTER_AYUDAS : []));
          }
        }, 50);
      });
    }

    isFetchingCatalog = true;

    // Intentos de carga con fallback en cascada
    try {
      // 1. Intentar descargar catálogo remoto de Netlify con timestamp anti-caché
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      
      const remoteUrl = `https://autogest-v3.netlify.app/ayudas.json?t=${Date.now()}`;
      const response = await fetch(remoteUrl, { signal: controller.signal }).catch(() => null);
      clearTimeout(timeoutId);

      if (response && response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          cachedCatalog = data;
          isFetchingCatalog = false;
          return cachedCatalog;
        }
      }
    } catch (e) {
      // Ignorar fallo de red y pasar al fallback
    }

    try {
      // 2. Fallback a archivo local relativo /ayudas.json
      const localResponse = await fetch(`ayudas.json?t=${Date.now()}`).catch(() => null);
      if (localResponse && localResponse.ok) {
        const data = await localResponse.json();
        if (Array.isArray(data) && data.length > 0) {
          cachedCatalog = data;
          isFetchingCatalog = false;
          return cachedCatalog;
        }
      }
    } catch (e) {}

    // 3. Fallback a MASTER_AYUDAS (código JS empaquetado 100% offline)
    if (typeof MASTER_AYUDAS !== 'undefined' && Array.isArray(MASTER_AYUDAS)) {
      cachedCatalog = MASTER_AYUDAS;
    } else {
      cachedCatalog = [];
    }

    isFetchingCatalog = false;
    return cachedCatalog;
  }

  /**
   * Obtiene la clave de almacenamiento local según el perfil activo
   */
  function getStorageKey() {
    const activeId = localStorage.getItem('autogest_active_profile_id') || 'default';
    return `autogest_ayudas_state_${activeId}`;
  }

  /**
   * Obtiene el mapa de estados de alertas del LocalStorage
   */
  function getAyudasStateMap() {
    try {
      const raw = localStorage.getItem(getStorageKey());
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  /**
   * Guarda el mapa de estados de alertas en LocalStorage
   */
  function saveAyudasStateMap(stateMap) {
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(stateMap));
    } catch (e) {}
  }

  /**
   * Obtiene el estado de una ayuda específica
   */
  function getAyudaState(ayudaId) {
    const map = getAyudasStateMap();
    return map[ayudaId] || { read: false, favorite: false, dismissed: false };
  }

  /**
   * Actualiza el estado de una ayuda
   */
  function setAyudaState(ayudaId, partial) {
    const map = getAyudasStateMap();
    map[ayudaId] = Object.assign({}, map[ayudaId] || { read: false, favorite: false, dismissed: false }, partial, {
      updatedAt: new Date().toISOString()
    });
    saveAyudasStateMap(map);
    updateAyudasUI();
  }

  /**
   * Calcula la facturación anual real acumulada del perfil activo
   */
  async function calculateAnnualRevenue() {
    try {
      if (typeof getAllFromDB !== 'function') return 0;
      const docs = await getAllFromDB();
      if (!Array.isArray(docs)) return 0;
      
      const currentYear = new Date().getFullYear();
      let totalFacturado = 0;

      docs.forEach(doc => {
        if (doc.type === 'factura') {
          // Extraer año de la factura
          let docYear = currentYear;
          if (doc.fecha) {
            const parts = typeof parseInvoiceDate === 'function' ? parseInvoiceDate(doc.fecha) : doc.fecha.split('/');
            if (parts && parts.length === 3) {
              docYear = parseInt(parts[2], 10);
            }
          }
          if (docYear === currentYear) {
            totalFacturado += parseFloat(doc.total) || 0;
          }
        }
      });

      return Math.round((totalFacturado + Number.EPSILON) * 100) / 100;
    } catch (e) {
      console.warn('No se pudo calcular la facturación anual para el filtro de ayudas:', e);
      return 0;
    }
  }

  /**
   * Calcula la antigüedad de la actividad a partir de la fecha censal de inicio
   */
  function calculateActividadAntiguedad(fechaStr, refDate = new Date()) {
    if (!fechaStr) return null;
    const start = new Date(fechaStr);
    if (isNaN(start.getTime())) return null;
    const now = new Date(refDate);
    if (now < start) return { years: 0, months: 0, totalMonths: 0, text: 'Reciente' };

    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();
    if (days < 0) {
      months--;
    }
    if (months < 0) {
      years--;
      months += 12;
    }
    const totalMonths = (years * 12) + months;
    let text = '';
    if (years > 0 && months > 0) {
      text = `${years} año${years > 1 ? 's' : ''} y ${months} mes${months > 1 ? 'es' : ''}`;
    } else if (years > 0) {
      text = `${years} año${years > 1 ? 's' : ''}`;
    } else {
      text = `${months} mes${months !== 1 ? 'es' : ''}`;
    }
    return { years, months, totalMonths, text };
  }

  /**
   * Evalúa si una ayuda cumple los requisitos del perfil de la empresa (Zero-Knowledge)
   */
  function evaluateAyudaCriteria(ayuda, prof, annualRevenue, empleadosCount) {
    if (!ayuda || !ayuda.requisitos) return false;

    // 1. Plazo vigente
    const now = new Date();
    const deadline = new Date(ayuda.plazoFin + 'T23:59:59');
    if (deadline < now) {
      return false; // Convocatoria caducada
    }

    const req = ayuda.requisitos;

    // 2. Territorio Fiscal
    const userRegime = (prof.taxRegime || 'comun').toLowerCase();
    if (req.territorios && !req.territorios.includes('all')) {
      const allowedTerritories = req.territorios.map(t => t.toLowerCase());
      if (!allowedTerritories.includes(userRegime)) {
        return false;
      }
    }

    // 3. Tipo de Entidad (Autónomo vs Sociedad)
    const userEntityType = (prof.entityType || 'autonomo').toLowerCase();
    if (req.tiposEntidad && !req.tiposEntidad.includes('all')) {
      const allowedEntities = req.tiposEntidad.map(e => e.toLowerCase());
      if (!allowedEntities.includes(userEntityType)) {
        return false;
      }
    }

    // 4. Epígrafes IAE
    if (req.sectoresIae && !req.sectoresIae.includes('all')) {
      const userIaeRaw = (prof.iaeCode || '').toLowerCase();
      const userIaeList = userIaeRaw.split(',').map(s => s.trim()).filter(Boolean);

      // Si el usuario no tiene IAE configurado todavía, se considera compatible para que no pierda la oportunidad
      if (userIaeList.length > 0) {
        const matchesIae = req.sectoresIae.some(reqIae => {
          const reqClean = reqIae.toLowerCase().trim();
          return userIaeList.some(userIae => userIae.startsWith(reqClean) || reqClean.startsWith(userIae));
        });
        if (!matchesIae) {
          return false;
        }
      }
    }

    // 4.1 Sectores CNAE
    if (req.sectoresCnae && !req.sectoresCnae.includes('all')) {
      const userCnae = (prof.cnaeCode || '').toLowerCase().trim();
      if (userCnae) {
        const matchesCnae = req.sectoresCnae.some(reqCnae => {
          const reqClean = String(reqCnae).toLowerCase().trim();
          return userCnae.startsWith(reqClean) || reqClean.startsWith(userCnae);
        });
        if (!matchesCnae) {
          return false;
        }
      }
    }

    // 4.2 Antigüedad Mínima de la Actividad (ej. Kit Digital: mínimo 6 meses)
    const minAntiguedad = req.minAntiguedadMeses !== undefined ? req.minAntiguedadMeses : req.antiguedadMinimaMeses;
    if (minAntiguedad !== undefined && minAntiguedad > 0 && prof.fechaInicioActividad) {
      const ant = calculateActividadAntiguedad(prof.fechaInicioActividad);
      if (ant && ant.totalMonths < minAntiguedad) {
        return false;
      }
    }

    // 5. Facturación anual
    if (req.minFacturacion !== undefined && annualRevenue < req.minFacturacion) {
      return false;
    }
    if (req.maxFacturacion !== undefined && req.maxFacturacion > 0 && annualRevenue > req.maxFacturacion) {
      return false;
    }

    // 6. Número de Empleados
    if (req.minEmpleados !== undefined && empleadosCount < req.minEmpleados) {
      return false;
    }
    if (req.maxEmpleados !== undefined && empleadosCount > req.maxEmpleados) {
      return false;
    }

    // 7. Requisitos Sociales, Familiares y de Vivienda (Zero-Knowledge)
    const fam = prof.familia || {};

    // 7.1 Situación de Vivienda
    if (req.situacionesVivienda && !req.situacionesVivienda.includes('all')) {
      const userVivienda = (fam.vivienda || 'propiedad').toLowerCase();
      const matches = req.situacionesVivienda.some(v => userVivienda.includes(v.toLowerCase()));
      if (!matches) return false;
    }
    if (req.tiposVivienda && !req.tiposVivienda.includes('all')) {
      const userVivienda = (fam.vivienda || 'propiedad').toLowerCase();
      const matches = req.tiposVivienda.some(v => userVivienda.includes(v.toLowerCase()));
      if (!matches) return false;
    }

    // 7.2 Edad del Titular / Mayores de 65 años
    const currentYear = new Date().getFullYear();
    const userAge = fam.anyoNacimientoTitular ? (currentYear - parseInt(fam.anyoNacimientoTitular, 10)) : (userEntityType === 'jubilado' ? 66 : 0);
    if (req.edadMinimaTitular !== undefined && req.edadMinimaTitular > 0) {
      if (userAge < req.edadMinimaTitular) return false;
    }
    if (req.minEdadTitular !== undefined && req.minEdadTitular > 0) {
      if (userAge < req.minEdadTitular) return false;
    }
    if (req.maxEdadTitular !== undefined && userAge > 0) {
      if (userAge > req.maxEdadTitular) return false;
    }

    // 7.3 Hijos a cargo y edades específicas
    const userHijosCount = parseInt(fam.numHijos, 10) || (Array.isArray(fam.hijos) ? fam.hijos.length : 0);
    if (req.minHijos !== undefined && req.minHijos > 0) {
      const tieneDiscapacidadHijo = Array.isArray(fam.hijos) && fam.hijos.some(h => !!h.discapacidad);
      if (userHijosCount < req.minHijos && !(req.minHijos === 3 && userHijosCount >= 2 && tieneDiscapacidadHijo)) {
        return false;
      }
    }
    if (req.maxHijos !== undefined && userHijosCount > req.maxHijos) {
      return false;
    }

    const maxAgeReq = req.edadHijoMax !== undefined ? req.edadHijoMax : req.hijosMaxEdad;
    if (maxAgeReq !== undefined && maxAgeReq > 0) {
      const tieneHijoMenor = Array.isArray(fam.hijos) && fam.hijos.some(h => {
        const age = h.anyoNacimiento ? (currentYear - parseInt(h.anyoNacimiento, 10)) : 99;
        return age <= maxAgeReq;
      });
      if (!tieneHijoMenor) return false;
    }

    if (req.requiereHijoConDiscapacidad) {
      const hasDisabledChild = Array.isArray(fam.hijos) && fam.hijos.some(h => !!h.discapacidad);
      if (!hasDisabledChild) return false;
    }

    // 7.4 Discapacidad
    const discContribuyente = (fam.discapacidadContribuyente !== undefined && fam.discapacidadContribuyente !== null)
      ? parseInt(fam.discapacidadContribuyente, 10)
      : (prof.discapacidad ? 33 : 0);

    if (req.discapacidadRequerida && discContribuyente < 33) {
      return false;
    }
    if (req.minDiscapacidad !== undefined && req.minDiscapacidad > 0 && discContribuyente < req.minDiscapacidad) {
      return false;
    }

    // 7.5 Género / Sexo Registral
    if (req.genero && req.genero !== 'all') {
      const userGen = prof.genero || 'no_especificado';
      if (req.genero === 'mujer' && userGen !== 'mujer') return false;
    }

    return true;
  }

  /**
   * Obtiene la lista de ayudas compatibles evaluadas localmente
   */
  async function getCompatibleAyudas() {
    const catalog = await loadAyudasCatalog();
    const prof = typeof getProfile === 'function' ? getProfile() : {};
    const annualRevenue = await calculateAnnualRevenue();
    const empleadosCount = Array.isArray(prof.empleados) ? prof.empleados.length : 0;

    const compatible = [];
    catalog.forEach(ayuda => {
      if (evaluateAyudaCriteria(ayuda, prof, annualRevenue, empleadosCount)) {
        const state = getAyudaState(ayuda.id);
        const daysRemaining = calculateDaysRemaining(ayuda.plazoFin);
        compatible.push(Object.assign({}, ayuda, {
          state: state,
          daysRemaining: daysRemaining,
          annualRevenueEvaluated: annualRevenue,
          empleadosEvaluated: empleadosCount
        }));
      }
    });

    // Ordenar: primero no leídas, luego por fecha más próxima de fin de plazo
    compatible.sort((a, b) => {
      if (a.state.read !== b.state.read) {
        return a.state.read ? 1 : -1;
      }
      return a.daysRemaining - b.daysRemaining;
    });

    return compatible;
  }

  /**
   * Calcula los días restantes hasta el fin de plazo
   */
  function calculateDaysRemaining(plazoFinStr) {
    const now = new Date();
    const deadline = new Date(plazoFinStr + 'T23:59:59');
    const diffMs = deadline - now;
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }

  /**
   * Formatea el badge de cuenta atrás
   */
  function getDaysRemainingBadgeHtml(days) {
    if (days <= 0) {
      return `<span class="ayuda-deadline-badge expired">Plazo cerrado</span>`;
    }
    if (days <= 15) {
      return `<span class="ayuda-deadline-badge urgent">¡Últimos ${days} días!</span>`;
    }
    if (days <= 45) {
      return `<span class="ayuda-deadline-badge warning">Quedan ${days} días</span>`;
    }
    return `<span class="ayuda-deadline-badge normal">Plazo abierto (${days} días)</span>`;
  }

  /**
   * Genera los chips de requisitos cumplidos para la tarjeta
   */
  function getRequirementChipsHtml(ayuda, prof) {
    const chips = [];
    
    // Chip Territorio
    const regime = prof.taxRegime || 'comun';
    const regimeNames = {
      'comun': 'Régimen Común',
      'canarias': 'Canarias (REF)',
      'bizkaia': 'Bizkaia',
      'gipuzkoa': 'Gipuzkoa',
      'alava': 'Álava',
      'navarra': 'Navarra',
      'ceuta_melilla': 'Ceuta y Melilla'
    };
    chips.push(`<span class="ayuda-req-chip"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-building"/></svg> ${regimeNames[regime] || regime}</span>`);

    // Chip Tipo de Entidad
    const entityNames = {
      'autonomo': 'Autónomos',
      'sociedad': 'Sociedades / Pymes',
      'jubilado': 'Jubilados / Pensionistas',
      'personal': 'Particular / Hogar'
    };
    chips.push(`<span class="ayuda-req-chip"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-user"/></svg> ${entityNames[prof.entityType || 'autonomo'] || 'Empresa'}</span>`);

    // Chips de Situación Familiar y Vivienda
    const fam = prof.familia;
    if (fam) {
      const numHijosTotal = (fam.numHijos !== undefined && fam.numHijos !== null) ? fam.numHijos : (Array.isArray(fam.hijos) ? fam.hijos.length : 0);
      if (numHijosTotal > 0) {
        chips.push(`<span class="ayuda-req-chip"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-users"/></svg> ${numHijosTotal} ${numHijosTotal === 1 ? 'hijo' : 'hijos'}</span>`);
      }
      if (fam.vivienda) {
        const vivNames = {
          'propiedad': 'Vivienda propiedad',
          'alquiler': 'Vivienda alquiler',
          'propiedad_hipoteca_antigua': 'Hipoteca anterior 2013'
        };
        chips.push(`<span class="ayuda-req-chip"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-home"/></svg> ${vivNames[fam.vivienda] || fam.vivienda}</span>`);
      }
      if (fam.discapacidadContribuyente > 0) {
        chips.push(`<span class="ayuda-req-chip"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-shield"/></svg> Discapacidad (${fam.discapacidadContribuyente}%)</span>`);
      }
    }

    // Chip Empleados si no es personal ni jubilado
    if (prof.entityType !== 'personal' && prof.entityType !== 'jubilado') {
      const emps = Array.isArray(prof.empleados) ? prof.empleados.length : 0;
      chips.push(`<span class="ayuda-req-chip"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-users"/></svg> ${emps === 0 ? 'Sin empleados' : emps + ' empleados'}</span>`);
    }

    // Chip CNAE
    if (prof.cnaeCode) {
      chips.push(`<span class="ayuda-req-chip"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-file-text"/></svg> CNAE ${escapeHtml(prof.cnaeCode)}</span>`);
    }

    // Chip Antigüedad de la Actividad
    if (prof.fechaInicioActividad) {
      const ant = calculateActividadAntiguedad(prof.fechaInicioActividad);
      if (ant && ant.text) {
        chips.push(`<span class="ayuda-req-chip"><svg class="ag-icon ag-icon-xs ag-icon-primary"><use href="#ag-icon-check"/></svg> Antigüedad: ${escapeHtml(ant.text)}</span>`);
      }
    }

    return chips.join(' ');
  }

  /**
   * Actualiza los elementos de la interfaz de usuario (Header, Widget de Dashboard y Modal si está abierto)
   */
  async function updateAyudasUI() {
    const activeProfileId = localStorage.getItem('autogest_active_profile_id');
    const btnAyudas = document.getElementById('btn-ayudas');
    const badgeAyudas = document.getElementById('ayudas-badge');
    const widgetCont = document.getElementById('dash-ayudas-widget');

    if (!activeProfileId) {
      if (btnAyudas) btnAyudas.style.display = 'none';
      if (widgetCont) widgetCont.style.display = 'none';
      return;
    }

    if (btnAyudas) {
      btnAyudas.style.display = 'inline-flex';
    }

    try {
      const compatibleGrants = await getCompatibleAyudas();
      const unreadCount = compatibleGrants.filter(a => !a.state.read && !a.state.dismissed).length;

      // Actualizar campana en la cabecera
      if (badgeAyudas) {
        if (unreadCount > 0) {
          badgeAyudas.textContent = unreadCount > 99 ? '99+' : unreadCount;
          badgeAyudas.style.display = 'inline-flex';
        } else {
          badgeAyudas.style.display = 'none';
        }
      }

      // Actualizar widget en el Dashboard
      updateDashboardWidget(compatibleGrants, unreadCount);

      // Si el modal está activo y abierto, refrescarlo
      const modal = document.getElementById('modal-ayudas');
      if (modal && modal.classList.contains('active')) {
        renderAyudasModalContent(compatibleGrants);
      }
    } catch (err) {
      console.warn('[AyudasEngine] Error actualizando interfaz:', err);
    }
  }

  /**
   * Actualiza el widget de oportunidades en el Dashboard
   */
  function updateDashboardWidget(compatibleGrants, unreadCount) {
    const widget = document.getElementById('dash-ayudas-widget');
    if (!widget) return;

    const visibleGrants = compatibleGrants.filter(a => !a.state.dismissed);
    if (visibleGrants.length === 0) {
      widget.style.display = 'none';
      return;
    }

    widget.style.display = 'flex';

    const titleEl = document.getElementById('dash-ayudas-widget-title') || document.getElementById('dash-ayudas-title');
    const descEl = document.getElementById('dash-ayudas-widget-desc') || document.getElementById('dash-ayudas-desc');
    const badgeEl = document.getElementById('dash-ayudas-widget-count') || document.getElementById('dash-ayudas-count');

    if (badgeEl) {
      badgeEl.textContent = unreadCount > 0 ? `${unreadCount} nuevas` : `${visibleGrants.length} activas`;
    }

    if (titleEl) {
      const topGrant = visibleGrants[0];
      if (topGrant) {
        titleEl.textContent = topGrant.titulo;
      } else if (unreadCount > 0) {
        titleEl.textContent = `Tienes ${unreadCount} ${unreadCount === 1 ? 'ayuda oficial compatible' : 'ayudas oficiales compatibles'}`;
      } else {
        titleEl.textContent = `Tienes ${visibleGrants.length} ${visibleGrants.length === 1 ? 'convocatoria disponible' : 'convocatorias disponibles'}`;
      }
    }

    if (descEl) {
      const topGrant = visibleGrants[0];
      if (topGrant) {
        descEl.textContent = `${topGrant.organismo} · ${topGrant.cuantia}`;
      }
    }
  }

  /**
   * Renderiza el contenido del modal de ayudas con pestañas y tarjetas
   */
  function renderAyudasModalContent(compatibleGrants) {
    const listCont = document.getElementById('ayudas-list-container');
    const badgeTotalEl = document.getElementById('ayudas-modal-total-badge');
    const subtitleEl = document.getElementById('ayudas-modal-subtitle');
    const prof = typeof getProfile === 'function' ? getProfile() : {};

    if (!listCont) return;

    // Actualizar contadores de pestañas
    const totalCount = compatibleGrants.filter(a => !a.state.dismissed).length;
    const unreadCount = compatibleGrants.filter(a => !a.state.read && !a.state.dismissed).length;
    const favCount = compatibleGrants.filter(a => a.state.favorite && !a.state.dismissed).length;
    const dismissedCount = compatibleGrants.filter(a => a.state.dismissed).length;

    const tabTodasCount = document.getElementById('ayudas-tab-todas-count');
    const tabNuevasCount = document.getElementById('ayudas-tab-nuevas-count');
    const tabFavCount = document.getElementById('ayudas-tab-fav-count');
    const tabDescCount = document.getElementById('ayudas-tab-desc-count');

    if (tabTodasCount) tabTodasCount.textContent = totalCount;
    if (tabNuevasCount) tabNuevasCount.textContent = unreadCount;
    if (tabFavCount) tabFavCount.textContent = favCount;
    if (tabDescCount) tabDescCount.textContent = dismissedCount;

    if (badgeTotalEl) {
      badgeTotalEl.textContent = `${unreadCount} nuevas`;
      badgeTotalEl.style.display = unreadCount > 0 ? 'inline-flex' : 'none';
    }

    if (subtitleEl) {
      const baseSub = typeof t === 'function' ? t('ayudas_modal_subtitle') : 'Convocatorias oficiales según el perfil de tu empresa';
      const companyName = prof.emisorName ? ` (${prof.emisorName})` : '';
      subtitleEl.textContent = `${baseSub}${companyName}`;
    }

    // Filtrar según pestaña seleccionada
    let filtered = [];
    if (currentAyudasTab === 'todas') {
      filtered = compatibleGrants.filter(a => !a.state.dismissed);
    } else if (currentAyudasTab === 'nuevas') {
      filtered = compatibleGrants.filter(a => !a.state.read && !a.state.dismissed);
    } else if (currentAyudasTab === 'favoritas') {
      filtered = compatibleGrants.filter(a => a.state.favorite && !a.state.dismissed);
    } else if (currentAyudasTab === 'descartadas') {
      filtered = compatibleGrants.filter(a => a.state.dismissed);
    }

    // Actualizar estado visual de los botones de categoría
    document.querySelectorAll('.ayudas-cat-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === currentAyudasCategoryFilter);
    });

    // Filtrar según categoría rápida seleccionada
    if (currentAyudasCategoryFilter === 'familia') {
      filtered = filtered.filter(a => a.categoria === 'familia' || (a.requisitos && (a.requisitos.minHijos !== undefined || a.requisitos.edadHijoMax !== undefined || a.requisitos.hijosMaxEdad !== undefined)));
    } else if (currentAyudasCategoryFilter === 'vivienda') {
      filtered = filtered.filter(a => a.categoria === 'vivienda' || (a.requisitos && (a.requisitos.situacionesVivienda || a.requisitos.tiposVivienda)));
    } else if (currentAyudasCategoryFilter === 'senior') {
      filtered = filtered.filter(a => a.categoria === 'jubilacion' || (a.requisitos && (a.requisitos.edadMinimaTitular !== undefined || a.requisitos.minEdadTitular !== undefined)) || (a.requisitos && a.requisitos.tiposEntidad && a.requisitos.tiposEntidad.includes('jubilado') && !a.requisitos.tiposEntidad.includes('sociedad')));
    } else if (currentAyudasCategoryFilter === 'empresa') {
      filtered = filtered.filter(a => a.categoria === 'digitalizacion' || a.categoria === 'empleo' || a.categoria === 'inversion' || (a.requisitos && ((a.requisitos.sectoresIae && !a.requisitos.sectoresIae.includes('all')) || (a.requisitos.minFacturacion !== undefined && a.requisitos.minFacturacion > 0) || (a.requisitos.minEmpleados !== undefined && a.requisitos.minEmpleados > 0))));
    }

    // Renderizar estado vacío
    if (filtered.length === 0) {
      let emptyMsg = 'No hay convocatorias en esta sección.';
      let emptyIconSymbol = 'help-circle';
      if (currentAyudasTab === 'nuevas') {
        emptyMsg = '¡Estás al día! No tienes nuevas ayudas pendientes de revisar.';
        emptyIconSymbol = 'check';
      } else if (currentAyudasTab === 'favoritas') {
        emptyMsg = 'No has guardado ninguna ayuda en favoritas todavía.';
        emptyIconSymbol = 'sparkles';
      } else if (currentAyudasTab === 'descartadas') {
        emptyMsg = 'No tienes ninguna ayuda descartada.';
        emptyIconSymbol = 'trash';
      } else if (compatibleGrants.length === 0) {
        emptyMsg = 'Actualmente no hay ayudas activas para tu territorio o sector.';
        emptyIconSymbol = 'search';
      }

      listCont.innerHTML = `
        <div class="ayudas-empty-state">
          <div class="ayudas-empty-icon" style="display:flex; justify-content:center; margin-bottom:12px;"><svg class="ag-icon ag-icon-xl ag-icon-dim" style="width:48px; height:48px;"><use href="#ag-icon-${emptyIconSymbol}"/></svg></div>
          <p class="ayudas-empty-text">${emptyMsg}</p>
        </div>
      `;
      return;
    }

    // Renderizar tarjetas con aviso orientativo
    let html = `
      <div style="margin-bottom: 12px; padding: 10px 12px; border-radius: 8px; background: rgba(59, 130, 246, 0.08); border: 1px solid rgba(59, 130, 246, 0.25); color: var(--text-secondary); font-size: 11px; line-height: 1.4;">
        <strong>ℹ️ Información orientativa:</strong> Este radar compara de forma preliminar los datos de tu perfil local con convocatorias públicas. No garantiza el cumplimiento de todos los requisitos ni la concesión de la ayuda. Verifica siempre las bases reguladoras y plazos oficiales en el boletín correspondiente (BOE/BDNS/CCAA).
      </div>
    `;
    filtered.forEach(ayuda => {
      const catMeta = CATEGORY_META[ayuda.categoria] || { iconSymbol: 'file-spreadsheet', label: 'Convocatoria', badgeClass: 'badge-general' };
      const isUnread = !ayuda.state.read && !ayuda.state.dismissed;
      const isFav = ayuda.state.favorite;
      const isDismissed = ayuda.state.dismissed;

      html += `
        <div class="ayuda-card ${isUnread ? 'unread' : ''} ${isFav ? 'favorite' : ''}" id="ayuda-card-${ayuda.id}">
          <div class="ayuda-card-header">
            <div class="ayuda-category-tag ${catMeta.badgeClass}" style="display:inline-flex; align-items:center; gap:6px;">
              <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-${catMeta.iconSymbol}"/></svg> <span>${catMeta.label}</span>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              ${getDaysRemainingBadgeHtml(ayuda.daysRemaining)}
              <button type="button" class="ayuda-fav-btn ${isFav ? 'active' : ''}" onclick="window.AyudasEngine.toggleFavorite('${ayuda.id}')" title="${isFav ? 'Quitar de favoritas' : 'Guardar en favoritas'}">
                ${isFav ? '★' : '☆'}
              </button>
            </div>
          </div>

          <h4 class="ayuda-title">${escapeHtml(ayuda.titulo)}</h4>
          <div class="ayuda-organismo">${escapeHtml(ayuda.organismo)}</div>

          <div class="ayuda-cuantia-box">
            <span class="ayuda-cuantia-label">Importe de la ayuda:</span>
            <span class="ayuda-cuantia-val">${escapeHtml(ayuda.cuantia)}</span>
          </div>

          <p class="ayuda-desc">${escapeHtml(ayuda.descripcion)}</p>

          <div class="ayuda-reqs-box">
            <span class="ayuda-reqs-label">Encaje preliminar según tu perfil:</span>
            <div class="ayuda-reqs-list">
              ${getRequirementChipsHtml(ayuda, prof)}
            </div>
          </div>

          <div class="ayuda-card-footer">
            <a href="${ayuda.urlOficial}" target="_blank" rel="noopener noreferrer" class="ayuda-btn-official" onclick="window.AyudasEngine.markAsRead('${ayuda.id}')">
              <svg class="ag-icon ag-icon-xs" style="margin-right:4px;"><use href="#ag-icon-arrow-down-right"/></svg> <span>Ver Convocatoria Oficial</span>
            </a>
            <div class="ayuda-card-actions">
              ${!isDismissed ? `
                <button type="button" class="ayuda-action-btn" onclick="window.AyudasEngine.toggleRead('${ayuda.id}')" title="${isUnread ? 'Marcar como leída' : 'Marcar como no leída'}">
                  ${isUnread ? '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-check"/></svg> <span>Leída</span>' : '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-file-text"/></svg> <span>No leída</span>'}
                </button>
                <button type="button" class="ayuda-action-btn danger" onclick="window.AyudasEngine.dismiss('${ayuda.id}')" title="Descartar ayuda">
                  <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-x"/></svg> <span>Descartar</span>
                </button>
              ` : `
                <button type="button" class="ayuda-action-btn primary" onclick="window.AyudasEngine.restore('${ayuda.id}')" title="Restaurar ayuda">
                  <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-refresh"/></svg> <span>Recuperar</span>
                </button>
              `}
            </div>
          </div>
        </div>
      `;
    });

    listCont.innerHTML = html;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Abre el modal del Buzón de Oportunidades
   */
  async function openAyudasModal(initialTab = 'todas') {
    currentAyudasTab = initialTab;
    const modal = document.getElementById('modal-ayudas');
    if (!modal) return;

    if (typeof applyTranslations === 'function') {
      applyTranslations();
    }

    // Actualizar selector de pestañas
    document.querySelectorAll('.ayudas-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === currentAyudasTab);
    });

    modal.classList.add('active');

    // Renderizar cargando mientras resuelve
    const listCont = document.getElementById('ayudas-list-container');
    if (listCont) {
      listCont.innerHTML = `
        <div style="text-align:center; padding:30px 10px; color:var(--text-dim); font-size:13px;">
          <div style="display:flex; justify-content:center; margin-bottom:8px;"><svg class="ag-icon ag-icon-lg animate-spin"><use href="#ag-icon-refresh"/></svg></div>
          Comprobando convocatorias disponibles para tu empresa...
        </div>
      `;
    }

    const compatible = await getCompatibleAyudas();
    renderAyudasModalContent(compatible);

    if (typeof applyTranslations === 'function') {
      applyTranslations();
    }
  }

  /**
   * Cierra el modal de ayudas
   */
  function closeAyudasModal() {
    const modal = document.getElementById('modal-ayudas');
    if (modal) modal.classList.remove('active');
  }

  /**
   * Cambia la pestaña activa del modal
   */
  async function switchAyudasTab(tab) {
    currentAyudasTab = tab;
    document.querySelectorAll('.ayudas-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === currentAyudasTab);
    });
    const compatible = await getCompatibleAyudas();
    renderAyudasModalContent(compatible);
  }

  /**
   * Cambia el filtro rápido de categoría en el buzón
   */
  async function switchAyudasCategoryFilter(cat) {
    currentAyudasCategoryFilter = cat;
    document.querySelectorAll('.ayudas-cat-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === cat);
    });
    const compatible = await getCompatibleAyudas();
    renderAyudasModalContent(compatible);
  }

  /**
   * Marca una ayuda como leída
   */
  function markAyudaAsRead(id) {
    setAyudaState(id, { read: true });
  }

  /**
   * Alterna entre leída y no leída
   */
  function toggleAyudaRead(id) {
    const state = getAyudaState(id);
    setAyudaState(id, { read: !state.read });
  }

  /**
   * Alterna estado favorito
   */
  function toggleAyudaFavorite(id) {
    const state = getAyudaState(id);
    setAyudaState(id, { favorite: !state.favorite });
  }

  /**
   * Descarta una ayuda
   */
  function dismissAyuda(id) {
    setAyudaState(id, { dismissed: true, read: true });
  }

  /**
   * Restaura una ayuda descartada
   */
  function restoreAyuda(id) {
    setAyudaState(id, { dismissed: false });
  }

  /**
   * Marca todas las ayudas compatibles como leídas
   */
  async function markAllAyudasAsRead() {
    const compatible = await getCompatibleAyudas();
    const map = getAyudasStateMap();
    compatible.forEach(a => {
      map[a.id] = Object.assign({}, map[a.id] || {}, { read: true, updatedAt: new Date().toISOString() });
    });
    saveAyudasStateMap(map);
    updateAyudasUI();
  }

  /**
   * Oculta el widget del dashboard para la sesión actual
   */
  function dismissDashboardWidget() {
    const dashWidget = document.getElementById('dash-ayudas-widget');
    if (dashWidget) dashWidget.style.display = 'none';
  }

  // Exportar API global
  global.AyudasEngine = {
    loadCatalog: loadAyudasCatalog,
    evaluateCriteria: evaluateAyudaCriteria,
    calculateActividadAntiguedad: calculateActividadAntiguedad,
    getCompatibleAyudas: getCompatibleAyudas,
    updateUI: updateAyudasUI,
    openModal: openAyudasModal,
    closeModal: closeAyudasModal,
    switchTab: switchAyudasTab,
    switchCategoryFilter: switchAyudasCategoryFilter,
    markAsRead: markAyudaAsRead,
    toggleRead: toggleAyudaRead,
    toggleFavorite: toggleAyudaFavorite,
    dismiss: dismissAyuda,
    restore: restoreAyuda,
    markAllAsRead: markAllAyudasAsRead,
    dismissDashboardWidget: dismissDashboardWidget
  };

  // Exponer funciones globales directas para onclick en HTML
  global.openAyudasModal = openAyudasModal;
  global.closeAyudasModal = closeAyudasModal;
  global.switchAyudasTab = switchAyudasTab;
  global.switchAyudasCategoryFilter = switchAyudasCategoryFilter;
  global.markAllAyudasAsRead = markAllAyudasAsRead;
  global.dismissDashboardAyudasWidget = dismissDashboardWidget;
  global.calculateActividadAntiguedad = calculateActividadAntiguedad;

})(typeof window !== 'undefined' ? window : this);
