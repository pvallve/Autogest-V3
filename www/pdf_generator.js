// --- PDF Editorial Architecture & Style Preference Helpers ---
const PDF_A4_WIDTH_PX = 794;
const PDF_A4_HEIGHT_PX = 1123;

const PDF_TEMPLATE_MIGRATION = {
  classic: 'swiss',
  modern: 'boutique',
  technical: 'craft',
  elegant: 'letterhead',
  split: 'letterhead'
};
const PDF_VALID_TEMPLATES = ['swiss', 'boutique', 'craft', 'letterhead'];

function normalizePdfTemplate(raw) {
  if (!raw) return 'swiss';
  const key = String(raw).trim().toLowerCase();
  if (PDF_VALID_TEMPLATES.includes(key)) return key;
  if (PDF_TEMPLATE_MIGRATION[key]) return PDF_TEMPLATE_MIGRATION[key];
  return 'swiss';
}

function isWhiteLabelPdfActive(prof) {
  const p = prof || (typeof getProfile === 'function' ? getProfile() : {}) || {};
  return Boolean(
    p.plan === 'pro' ||
    p.plan === 'asesoria' ||
    p.isPro === true ||
    (typeof localStorage !== 'undefined' && localStorage.getItem('autogest_plan_tier') === 'pro')
  );
}

function formatIbanDisplay(rawIban) {
  if (!rawIban) return '';
  const cleaned = String(rawIban).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (!cleaned) return '';
  return cleaned.replace(/(.{4})(?=.)/g, '$1 ');
}

function formatShortSifHash(rawHash) {
  const h = String(rawHash || '').trim();
  if (!h) return '—';
  if (h.length <= 16) return h;
  return `${h.slice(0, 8)}...${h.slice(-8)}`;
}

function computePdfAccentTokens(hexColor) {
  let hex = String(hexColor || '#367AA1').trim().replace(/^#/, '');
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) hex = '367AA1';
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const toLin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  return {
    hex: `#${hex}`,
    soft: `rgba(${r}, ${g}, ${b}, 0.07)`,
    tint: `rgba(${r}, ${g}, ${b}, 0.14)`,
    border: `rgba(${r}, ${g}, ${b}, 0.30)`,
    on: lum > 0.52 ? '#0f172a' : '#ffffff'
  };
}

function isAlbaranUnvaluedActive(docData) {
  if (docData && docData.type && docData.type !== 'albaran') return false;
  if (docData && docData._forceAlbaranUnvalued !== undefined) {
    return Boolean(docData._forceAlbaranUnvalued);
  }
  if (docData && docData.albaranSinValorar !== undefined) {
    return Boolean(docData.albaranSinValorar);
  }
  const el = document.getElementById('pdf-setting-albaran-unvalued');
  if (el) return Boolean(el.checked);
  return typeof localStorage !== 'undefined' && localStorage.getItem('pdf_setting_albaran_unvalued') === 'true';
}

function countAlbaranUnits(partidas) {
  let totalUnits = 0;
  let lineCount = 0;
  const unitsSet = new Set();
  const addItem = (item) => {
    if (!item) return;
    const hasCant = item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant));
    const qty = hasCant ? parseFloat(item.cant) : 1;
    if (qty > 0) totalUnits += qty;
    lineCount += 1;
    unitsSet.add(item.unidad || 'uds');
  };
  (Array.isArray(partidas) ? partidas : []).forEach(p => {
    if (p && Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
      p.subpartidas.forEach(addItem);
    } else if (p && (p.desc || p.cant || p.precio)) {
      addItem(p);
    }
  });
  const roundedUnits = Math.round((totalUnits + Number.EPSILON) * 100) / 100;
  const unitLbl = unitsSet.size === 1 ? Array.from(unitsSet)[0] : 'uds';
  return { totalUnits: roundedUnits, lineCount, unitLbl };
}

function convertQrCanvasToImg(containerEl, sizePx) {
  if (!containerEl) return;
  const canvas = containerEl.querySelector('canvas');
  if (!canvas) return;
  try {
    const dataUrl = canvas.toDataURL('image/png');
    if (dataUrl && dataUrl.startsWith('data:image')) {
      containerEl.innerHTML = `<img src="${dataUrl}" width="${sizePx}" height="${sizePx}" style="width:${sizePx}px;height:${sizePx}px;display:block;object-fit:contain;" alt="QR" />`;
    }
  } catch (e) {}
}

if (typeof window !== 'undefined') {
  window.normalizePdfTemplate = normalizePdfTemplate;
  window.isWhiteLabelPdfActive = isWhiteLabelPdfActive;
  window.formatIbanDisplay = formatIbanDisplay;
  window.formatShortSifHash = formatShortSifHash;
  window.isAlbaranUnvaluedActive = isAlbaranUnvaluedActive;
}

function applyPDFStylePreferences(docEl) {
  if (!docEl) return;

  const vars = [
    '--pdf-font-size', '--pdf-emisor-font-size', '--pdf-emisor-strong-font-size',
    '--pdf-validez-font-size', '--pdf-meta-font-size', '--pdf-section-title-font-size',
    '--pdf-item-font-size', '--pdf-table-font-size-th', '--pdf-table-font-size-td',
    '--pdf-bancarios-font-size', '--pdf-conditions-font-size', '--pdf-page-padding',
    '--pdf-header-margin', '--pdf-hr-margin', '--pdf-hr-margin-thin', '--pdf-item-padding',
    '--pdf-totales-margin', '--pdf-table-padding', '--pdf-bancarios-margin', '--pdf-conditions-margin',
    '--pdf-accent-soft', '--pdf-accent-tint', '--pdf-accent-border', '--pdf-accent-on'
  ];
  vars.forEach(v => docEl.style.removeProperty(v));

  const prof = (typeof getProfile === 'function' ? getProfile() : {}) || {};
  const defaultColor = prof.accentColor || prof.pdfColor || '#367AA1';
  const defaultTemplate = normalizePdfTemplate(prof.pdfTemplate || 'swiss');
  const defaultItemsLayout = prof.pdfItemsLayout || 'items-table';
  const defaultDensity = prof.pdfDensity || 'normal';
  const defaultLogoPos = prof.pdfLogoPos || 'left';
  const defaultAutofit = prof.pdfAutofit !== undefined ? Boolean(prof.pdfAutofit) : false;
  const defaultSignature = prof.pdfSignature !== undefined ? Boolean(prof.pdfSignature) : false;
  const defaultHideUnitVat = prof.pdfHideUnitVat !== undefined ? Boolean(prof.pdfHideUnitVat) : false;
  const defaultHideSubpartidas = prof.pdfHideSubpartidas !== undefined ? Boolean(prof.pdfHideSubpartidas) : false;
  const defaultAlbaranUnvalued = prof.pdfAlbaranUnvalued !== undefined ? Boolean(prof.pdfAlbaranUnvalued) : false;

  const tempEl = document.getElementById('pdf-setting-template');
  const itemsLayoutEl = document.getElementById('pdf-setting-items-layout');
  const densityEl = document.getElementById('pdf-setting-density');
  const colorEl = document.getElementById('pdf-setting-color');
  const logoEl = document.getElementById('pdf-setting-logopos');
  const afEl = document.getElementById('pdf-setting-autofit');
  const sigEl = document.getElementById('pdf-setting-signature');
  const hideVatEl = document.getElementById('pdf-setting-hide-unit-vat');
  const hideSubEl = document.getElementById('pdf-setting-hide-subpartidas');
  const albUnvaluedEl = document.getElementById('pdf-setting-albaran-unvalued');
  const noteEl = document.getElementById('pdf-setting-customnote');

  // Backward compatibility migration for density from old fontsize
  if (!localStorage.getItem('pdf_setting_density')) {
    const oldFs = localStorage.getItem('pdf_setting_fontsize');
    if (oldFs) {
      if (oldFs === 'large') localStorage.setItem('pdf_setting_density', 'spacious');
      else if (oldFs === 'minimal') localStorage.setItem('pdf_setting_density', 'minimal');
      else if (oldFs === 'compact' || oldFs === 'very-compact') localStorage.setItem('pdf_setting_density', 'compact');
      else localStorage.setItem('pdf_setting_density', 'normal');
    }
  }

  // Automatic migration of legacy template keys in localStorage
  const storedRawTemplate = localStorage.getItem('pdf_setting_template');
  const migratedStoredTemplate = storedRawTemplate ? normalizePdfTemplate(storedRawTemplate) : null;
  if (storedRawTemplate && migratedStoredTemplate !== storedRawTemplate) {
    localStorage.setItem('pdf_setting_template', migratedStoredTemplate);
  }

  // Initialize input values from localStorage/default if not initialized
  if (tempEl && !tempEl.dataset.initialized) {
    tempEl.value = migratedStoredTemplate || defaultTemplate;
    tempEl.dataset.initialized = 'true';
  }
  if (itemsLayoutEl && !itemsLayoutEl.dataset.initialized) {
    itemsLayoutEl.value = localStorage.getItem('pdf_setting_items_layout') || defaultItemsLayout;
    itemsLayoutEl.dataset.initialized = 'true';
  }
  if (densityEl && !densityEl.dataset.initialized) {
    densityEl.value = localStorage.getItem('pdf_setting_density') || defaultDensity;
    densityEl.dataset.initialized = 'true';
  }
  if (colorEl && !colorEl.dataset.initialized) {
    colorEl.value = localStorage.getItem('pdf_setting_color') || defaultColor;
    colorEl.dataset.initialized = 'true';
  }
  if (logoEl && !logoEl.dataset.initialized) {
    logoEl.value = localStorage.getItem('pdf_setting_logopos') || defaultLogoPos;
    logoEl.dataset.initialized = 'true';
  }
  if (afEl && !afEl.dataset.initialized) {
    afEl.checked = localStorage.getItem('pdf_setting_autofit') !== null
      ? (localStorage.getItem('pdf_setting_autofit') === 'true')
      : defaultAutofit;
    afEl.dataset.initialized = 'true';
  }
  if (sigEl && !sigEl.dataset.initialized) {
    sigEl.checked = localStorage.getItem('pdf_setting_signature') !== null
      ? (localStorage.getItem('pdf_setting_signature') === 'true')
      : defaultSignature;
    sigEl.dataset.initialized = 'true';
  }
  if (hideVatEl && !hideVatEl.dataset.initialized) {
    hideVatEl.checked = localStorage.getItem('pdf_setting_hide_unit_vat') !== null
      ? (localStorage.getItem('pdf_setting_hide_unit_vat') === 'true')
      : defaultHideUnitVat;
    hideVatEl.dataset.initialized = 'true';
  }
  if (hideSubEl && !hideSubEl.dataset.initialized) {
    hideSubEl.checked = localStorage.getItem('pdf_setting_hide_subpartidas') !== null
      ? (localStorage.getItem('pdf_setting_hide_subpartidas') === 'true')
      : defaultHideSubpartidas;
    hideSubEl.dataset.initialized = 'true';
  }
  if (albUnvaluedEl && !albUnvaluedEl.dataset.initialized) {
    albUnvaluedEl.checked = localStorage.getItem('pdf_setting_albaran_unvalued') !== null
      ? (localStorage.getItem('pdf_setting_albaran_unvalued') === 'true')
      : defaultAlbaranUnvalued;
    albUnvaluedEl.dataset.initialized = 'true';
  }
  if (noteEl && !noteEl.dataset.initialized) {
    noteEl.value = localStorage.getItem('pdf_setting_customnote') || '';
    noteEl.dataset.initialized = 'true';
  }

  const rawTemplate = tempEl ? tempEl.value : (migratedStoredTemplate || defaultTemplate);
  const template = normalizePdfTemplate(rawTemplate);
  if (tempEl && tempEl.value !== template) tempEl.value = template;

  const itemsLayout = itemsLayoutEl ? itemsLayoutEl.value : (localStorage.getItem('pdf_setting_items_layout') || defaultItemsLayout);
  const density = densityEl ? densityEl.value : (localStorage.getItem('pdf_setting_density') || defaultDensity);
  const color = colorEl ? colorEl.value : (localStorage.getItem('pdf_setting_color') || defaultColor);
  const logopos = logoEl ? logoEl.value : (localStorage.getItem('pdf_setting_logopos') || defaultLogoPos);
  const autofit = afEl ? afEl.checked : (localStorage.getItem('pdf_setting_autofit') !== null ? localStorage.getItem('pdf_setting_autofit') === 'true' : defaultAutofit);
  const signature = sigEl ? sigEl.checked : (localStorage.getItem('pdf_setting_signature') === 'true');
  const hideUnitVat = hideVatEl ? hideVatEl.checked : (localStorage.getItem('pdf_setting_hide_unit_vat') === 'true');
  const hideSubpartidas = hideSubEl ? hideSubEl.checked : (localStorage.getItem('pdf_setting_hide_subpartidas') === 'true');
  const albaranUnvalued = albUnvaluedEl ? albUnvaluedEl.checked : (localStorage.getItem('pdf_setting_albaran_unvalued') === 'true');
  const customnote = noteEl ? noteEl.value : (localStorage.getItem('pdf_setting_customnote') || '');

  localStorage.setItem('pdf_setting_template', template);
  localStorage.setItem('pdf_setting_items_layout', itemsLayout);
  localStorage.setItem('pdf_setting_density', density);
  localStorage.setItem('pdf_setting_color', color);
  localStorage.setItem('pdf_setting_logopos', logopos);
  localStorage.setItem('pdf_setting_autofit', autofit);
  localStorage.setItem('pdf_setting_signature', signature);
  localStorage.setItem('pdf_setting_hide_unit_vat', hideUnitVat);
  localStorage.setItem('pdf_setting_hide_subpartidas', hideSubpartidas);
  localStorage.setItem('pdf_setting_albaran_unvalued', albaranUnvalued);
  localStorage.setItem('pdf_setting_customnote', customnote);

  // Apply archetype template class (cleanly removing legacy classes too)
  const allTemplates = [
    'tpl-classic', 'tpl-modern', 'tpl-elegant', 'tpl-split', 'tpl-technical',
    'tpl-swiss', 'tpl-boutique', 'tpl-craft', 'tpl-letterhead'
  ];
  allTemplates.forEach(t => docEl.classList.remove(t));
  docEl.classList.add(`tpl-${template}`);

  // Apply items layout class
  const layouts = ['items-table', 'items-workshop', 'items-construction', 'items-services', 'items-minimal'];
  layouts.forEach(l => docEl.classList.remove(l));
  docEl.classList.add(itemsLayout);

  // Local self-hosted Outfit typography managed by CSS (no unbundled remote fonts)
  docEl.style.removeProperty('font-family');

  // Apply custom accent color + WCAG auto-contrasted derived tokens
  const accentTokens = computePdfAccentTokens(color);
  docEl.style.setProperty('--pdf-accent-color', accentTokens.hex);
  docEl.style.setProperty('--pdf-accent-soft', accentTokens.soft);
  docEl.style.setProperty('--pdf-accent-tint', accentTokens.tint);
  docEl.style.setProperty('--pdf-accent-border', accentTokens.border);
  docEl.style.setProperty('--pdf-accent-on', accentTokens.on);
  const colorValEl = document.getElementById('pdf-setting-color-val');
  if (colorValEl) colorValEl.textContent = accentTokens.hex;

  // Apply logo position
  const docLeftEl = document.getElementById('doc-left');
  if (docLeftEl) {
    docLeftEl.classList.remove('logo-left', 'logo-center', 'logo-hidden');
    docLeftEl.classList.add(`logo-${logopos}`);
  }

  // Apply custom footer note
  const customNoteEl = document.getElementById('doc-custom-note');
  if (customNoteEl) {
    if (customnote.trim()) {
      customNoteEl.textContent = customnote;
      customNoteEl.style.display = 'block';
    } else {
      customNoteEl.textContent = '';
      customNoteEl.style.display = 'none';
    }
  }

  // Apply signature block baseline
  const sigBlock = document.getElementById('doc-signature-block');
  if (sigBlock) {
    sigBlock.style.display = signature ? 'block' : 'none';
  }

  // Unified Density values (comfortable readable editorial baseline >= 9.5px body)
  let baseFs = 11;
  let emisorFs = 9.5;
  let emisorStrongFs = 11.5;
  let validezFs = 9;
  let metaFs = 10;
  let sectionTitleFs = 11.5;
  let itemFs = 10.5;
  let tableThFs = 9;
  let tableTdFs = 10.5;
  let bancariosFs = 9.5;
  let conditionsFs = 9;

  let padPage = '32px 40px 26px';
  let marHeader = 14;
  let marHr = 12;
  let marHrThin = 10;
  let padItem = '6px 8px';
  let marTotales = 14;
  let padTable = '5px 8px';
  let marBancarios = 0;
  let marConditions = 10;

  if (density === 'spacious') {
    baseFs = 12; emisorFs = 10.5; emisorStrongFs = 12.5; validezFs = 9.5; metaFs = 11;
    sectionTitleFs = 12.5; itemFs = 11.5; tableThFs = 9.5; tableTdFs = 11.5;
    bancariosFs = 10.5; conditionsFs = 9.5;

    padPage = '36px 44px 30px';
    marHeader = 18; marHr = 16; marHrThin = 12;
    padItem = '7px 9px'; marTotales = 18;
    padTable = '6px 9px'; marConditions = 12;
  } else if (density === 'compact') {
    baseFs = 10; emisorFs = 8.8; emisorStrongFs = 10.5; validezFs = 8.5; metaFs = 9.2;
    sectionTitleFs = 10.5; itemFs = 9.8; tableThFs = 8.5; tableTdFs = 9.8;
    bancariosFs = 8.8; conditionsFs = 8.5;

    padPage = '24px 32px 20px';
    marHeader = 10; marHr = 8; marHrThin = 8;
    padItem = '4.5px 7px'; marTotales = 10;
    padTable = '4px 7px'; marConditions = 8;
  } else if (density === 'minimal') {
    baseFs = 9.5; emisorFs = 8.4; emisorStrongFs = 9.8; validezFs = 8; metaFs = 8.8;
    sectionTitleFs = 9.8; itemFs = 9.5; tableThFs = 8; tableTdFs = 9.5;
    bancariosFs = 8.5; conditionsFs = 8;

    padPage = '18px 26px 16px';
    marHeader = 8; marHr = 6; marHrThin = 6;
    padItem = '3.5px 6px'; marTotales = 8;
    padTable = '3px 6px'; marConditions = 6;
  }

  docEl.style.setProperty('--pdf-font-size', `${baseFs}px`);
  docEl.style.setProperty('--pdf-emisor-font-size', `${emisorFs}px`);
  docEl.style.setProperty('--pdf-emisor-strong-font-size', `${emisorStrongFs}px`);
  docEl.style.setProperty('--pdf-validez-font-size', `${validezFs}px`);
  docEl.style.setProperty('--pdf-meta-font-size', `${metaFs}px`);
  docEl.style.setProperty('--pdf-section-title-font-size', `${sectionTitleFs}px`);
  docEl.style.setProperty('--pdf-item-font-size', `${itemFs}px`);
  docEl.style.setProperty('--pdf-table-font-size-th', `${tableThFs}px`);
  docEl.style.setProperty('--pdf-table-font-size-td', `${tableTdFs}px`);
  docEl.style.setProperty('--pdf-bancarios-font-size', `${bancariosFs}px`);
  docEl.style.setProperty('--pdf-conditions-font-size', `${conditionsFs}px`);

  docEl.style.setProperty('--pdf-page-padding', padPage);
  docEl.style.setProperty('--pdf-header-margin', `${marHeader}px`);
  docEl.style.setProperty('--pdf-hr-margin', `${marHr}px`);
  docEl.style.setProperty('--pdf-hr-margin-thin', `${marHrThin}px`);
  docEl.style.setProperty('--pdf-item-padding', padItem);
  docEl.style.setProperty('--pdf-totales-margin', `${marTotales}px`);
  docEl.style.setProperty('--pdf-table-padding', padTable);
  docEl.style.setProperty('--pdf-bancarios-margin', `${marBancarios}px`);
  docEl.style.setProperty('--pdf-conditions-margin', `${marConditions}px`);

  updatePDFSummaryBadge(template, density, autofit, itemsLayout, hideSubpartidas, albaranUnvalued);
  syncModalControlsUI(template, density, autofit, itemsLayout, hideSubpartidas, albaranUnvalued);
}

function applyAutoFitScale(docEl, density, autofit) {
  if (!docEl || !autofit) return;

  const currentHeight = docEl.scrollHeight || docEl.offsetHeight;
  const maxHeight = PDF_A4_HEIGHT_PX - 12;

  if (currentHeight > maxHeight && currentHeight < 1460) {
    let baseFs = 11;
    let emisorFs = 9.5;
    let emisorStrongFs = 11.5;
    let validezFs = 9;
    let metaFs = 10;
    let sectionTitleFs = 11.5;
    let itemFs = 10.5;
    let tableThFs = 9;
    let tableTdFs = 10.5;
    let bancariosFs = 9.5;
    let conditionsFs = 9;
    let padPageTop = 32;
    let padPageSide = 40;
    let marHeader = 14;
    let marHr = 12;
    let marHrThin = 10;
    let padItemTop = 6;
    let padItemSide = 8;
    let marTotales = 14;
    let padTableTop = 5;
    let padTableSide = 8;
    let marConditions = 10;

    if (density === 'spacious') {
      baseFs = 12; emisorFs = 10.5; emisorStrongFs = 12.5; validezFs = 9.5; metaFs = 11;
      sectionTitleFs = 12.5; itemFs = 11.5; tableThFs = 9.5; tableTdFs = 11.5;
      bancariosFs = 10.5; conditionsFs = 9.5;
      padPageTop = 36; padPageSide = 44; marHeader = 18; marHr = 16; marHrThin = 12;
      padItemTop = 7; padItemSide = 9; marTotales = 18; padTableTop = 6; padTableSide = 9; marConditions = 12;
    } else if (density === 'compact') {
      baseFs = 10; emisorFs = 8.8; emisorStrongFs = 10.5; validezFs = 8.5; metaFs = 9.2;
      sectionTitleFs = 10.5; itemFs = 9.8; tableThFs = 8.5; tableTdFs = 9.8;
      bancariosFs = 8.8; conditionsFs = 8.5;
      padPageTop = 24; padPageSide = 32; marHeader = 10; marHr = 8; marHrThin = 8;
      padItemTop = 4.5; padItemSide = 7; marTotales = 10; padTableTop = 4; padTableSide = 7; marConditions = 8;
    } else if (density === 'minimal') {
      baseFs = 9.5; emisorFs = 8.4; emisorStrongFs = 9.8; validezFs = 8; metaFs = 8.8;
      sectionTitleFs = 9.8; itemFs = 9.5; tableThFs = 8; tableTdFs = 9.5;
      bancariosFs = 8.5; conditionsFs = 8;
      padPageTop = 18; padPageSide = 26; marHeader = 8; marHr = 6; marHrThin = 6;
      padItemTop = 3.5; padItemSide = 6; marTotales = 8; padTableTop = 3; padTableSide = 6; marConditions = 6;
    }

    // Never compress body text below 9.5px readability floor
    const minFontRatio = Math.min(1, 9.5 / baseFs);
    const fontRatio = Math.max(minFontRatio, maxHeight / currentHeight);
    const spaceRatio = Math.max(0.72, maxHeight / currentHeight);

    docEl.style.setProperty('--pdf-font-size', `${Math.max(9.5, baseFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-emisor-font-size', `${Math.max(8.2, emisorFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-emisor-strong-font-size', `${Math.max(9.5, emisorStrongFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-validez-font-size', `${Math.max(8, validezFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-meta-font-size', `${Math.max(8.8, metaFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-section-title-font-size', `${Math.max(9.8, sectionTitleFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-item-font-size', `${Math.max(9.5, itemFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-table-font-size-th', `${Math.max(8, tableThFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-table-font-size-td', `${Math.max(9.5, tableTdFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-bancarios-font-size', `${Math.max(8.5, bancariosFs * fontRatio).toFixed(2)}px`);
    docEl.style.setProperty('--pdf-conditions-font-size', `${Math.max(8, conditionsFs * fontRatio).toFixed(2)}px`);

    docEl.style.setProperty('--pdf-page-padding', `${Math.round(padPageTop * spaceRatio)}px ${Math.round(padPageSide * spaceRatio)}px ${Math.round(20 * spaceRatio)}px`);
    docEl.style.setProperty('--pdf-header-margin', `${Math.round(marHeader * spaceRatio)}px`);
    docEl.style.setProperty('--pdf-hr-margin', `${Math.round(marHr * spaceRatio)}px`);
    docEl.style.setProperty('--pdf-hr-margin-thin', `${Math.round(marHrThin * spaceRatio)}px`);
    docEl.style.setProperty('--pdf-item-padding', `${(padItemTop * spaceRatio).toFixed(1)}px ${Math.round(padItemSide * spaceRatio)}px`);
    docEl.style.setProperty('--pdf-totales-margin', `${Math.round(marTotales * spaceRatio)}px`);
    docEl.style.setProperty('--pdf-table-padding', `${(padTableTop * spaceRatio).toFixed(1)}px ${Math.round(padTableSide * spaceRatio)}px`);
    docEl.style.setProperty('--pdf-conditions-margin', `${Math.round(marConditions * spaceRatio)}px`);
  }
}

function updatePDFSummaryBadge(template, density, autofit, itemsLayout, hideSubpartidas = false, albaranUnvalued = false) {
  const badgeEl = document.getElementById('pdf-summary-badge');
  if (!badgeEl) return;

  const tplMap = {
    swiss: 'Editorial Suizo',
    boutique: 'Boutique Ejecutiva',
    craft: 'Oficio & Obra',
    letterhead: 'Papel Timbrado'
  };
  const densMap = {
    spacious: 'Espaciosa', normal: 'Normal', compact: 'Compacta', minimal: 'Mínima'
  };
  const layMap = {
    'items-table': 'Tabla',
    'items-workshop': 'Taller',
    'items-construction': 'Obra',
    'items-services': 'Servicios',
    'items-minimal': 'Minimal'
  };

  const tplName = tplMap[normalizePdfTemplate(template)] || 'Editorial Suizo';
  const densName = densMap[density] || 'Normal';
  const layName = layMap[itemsLayout] || 'Tabla';
  const afText = autofit ? ' · 1 Pág' : '';
  const execText = hideSubpartidas ? ' · Ejecutivo' : '';
  const unvalText = albaranUnvalued ? ' · Sin valorar' : '';

  badgeEl.textContent = `${tplName} · ${layName} · ${densName}${afText}${execText}${unvalText}`;
}

function syncModalControlsUI(template, density, autofit, itemsLayout, hideSubpartidas = false, albaranUnvalued = false) {
  const normTpl = normalizePdfTemplate(template);
  const modalTpl = document.getElementById('modal-pdf-template');
  if (modalTpl && modalTpl.value !== normTpl) modalTpl.value = normTpl;

  const modalLay = document.getElementById('modal-pdf-items-layout');
  if (modalLay && modalLay.value !== itemsLayout) modalLay.value = itemsLayout;

  const modalDens = document.getElementById('modal-pdf-density');
  if (modalDens && modalDens.value !== density) modalDens.value = density;

  const modalAfBtn = document.getElementById('modal-pdf-autofit-btn');
  if (modalAfBtn) {
    modalAfBtn.classList.toggle('active', Boolean(autofit));
    modalAfBtn.setAttribute('aria-pressed', autofit ? 'true' : 'false');
  }

  const modalHideSubBtn = document.getElementById('modal-pdf-hide-sub-btn');
  if (modalHideSubBtn) {
    modalHideSubBtn.classList.toggle('active', Boolean(hideSubpartidas));
    modalHideSubBtn.setAttribute('aria-pressed', hideSubpartidas ? 'true' : 'false');
  }

  const modalUnvalBtn = document.getElementById('modal-pdf-unvalued-btn');
  if (modalUnvalBtn) {
    modalUnvalBtn.classList.toggle('active', Boolean(albaranUnvalued));
    modalUnvalBtn.setAttribute('aria-pressed', albaranUnvalued ? 'true' : 'false');
  }
}

function syncModalPDFPreference(type, value) {
  if (type === 'template') {
    const norm = normalizePdfTemplate(value);
    const el = document.getElementById('pdf-setting-template');
    if (el) el.value = norm;
    localStorage.setItem('pdf_setting_template', norm);
  } else if (type === 'itemsLayout') {
    const el = document.getElementById('pdf-setting-items-layout');
    if (el) el.value = value;
  } else if (type === 'density') {
    const el = document.getElementById('pdf-setting-density');
    if (el) el.value = value;
  }
  updatePDFPreviewPreferences();
}

function toggleModalAutofit() {
  const el = document.getElementById('pdf-setting-autofit');
  const nextVal = el ? !el.checked : (localStorage.getItem('pdf_setting_autofit') !== 'true');
  if (el) el.checked = nextVal;
  localStorage.setItem('pdf_setting_autofit', nextVal);
  updatePDFPreviewPreferences();
}

function toggleModalHideSubpartidas() {
  const el = document.getElementById('pdf-setting-hide-subpartidas');
  const current = el ? el.checked : (localStorage.getItem('pdf_setting_hide_subpartidas') === 'true');
  const nextVal = !current;
  if (el) {
    el.checked = nextVal;
  }
  localStorage.setItem('pdf_setting_hide_subpartidas', nextVal);
  updatePDFPreviewPreferences();
}

function toggleModalAlbaranUnvalued() {
  const el = document.getElementById('pdf-setting-albaran-unvalued');
  const current = el ? el.checked : (localStorage.getItem('pdf_setting_albaran_unvalued') === 'true');
  const nextVal = !current;
  if (el) {
    el.checked = nextVal;
  }
  localStorage.setItem('pdf_setting_albaran_unvalued', nextVal);
  if (window._lastPreviewedDocData && window._lastPreviewedDocData.type === 'albaran') {
    window._lastPreviewedDocData.albaranSinValorar = nextVal;
    window._lastPreviewedDocData._forceAlbaranUnvalued = nextVal;
  }
  updatePDFPreviewPreferences();
}
if (typeof window !== 'undefined') {
  window.toggleModalHideSubpartidas = toggleModalHideSubpartidas;
  window.toggleModalAlbaranUnvalued = toggleModalAlbaranUnvalued;
}

function saveCurrentPDFSettingsAsDefault() {
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  const prof = getProfile();

  const template = normalizePdfTemplate(document.getElementById('pdf-setting-template')?.value || 'swiss');
  const itemsLayout = document.getElementById('pdf-setting-items-layout')?.value || 'items-table';
  const density = document.getElementById('pdf-setting-density')?.value || 'normal';
  const color = document.getElementById('pdf-setting-color')?.value || '#367AA1';
  const logopos = document.getElementById('pdf-setting-logopos')?.value || 'left';
  const autofit = document.getElementById('pdf-setting-autofit')?.checked || false;
  const signature = document.getElementById('pdf-setting-signature')?.checked || false;
  const hideUnitVat = document.getElementById('pdf-setting-hide-unit-vat')?.checked || false;
  const hideSubpartidas = document.getElementById('pdf-setting-hide-subpartidas')?.checked || false;
  const albaranUnvalued = document.getElementById('pdf-setting-albaran-unvalued')?.checked || false;

  prof.pdfTemplate = template;
  prof.pdfItemsLayout = itemsLayout;
  prof.pdfDensity = density;
  prof.accentColor = color;
  prof.pdfColor = color;
  prof.pdfLogoPos = logopos;
  prof.pdfAutofit = autofit;
  prof.pdfSignature = signature;
  prof.pdfHideUnitVat = hideUnitVat;
  prof.pdfHideSubpartidas = hideSubpartidas;
  prof.pdfAlbaranUnvalued = albaranUnvalued;

  localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
  alert(typeof t === 'function' ? t('pdf_setting_defaults_saved') : 'Diseño guardado como predeterminado para esta empresa');
}

function updatePDFPreviewPreferences() {
  const docEl = document.getElementById('doc');
  if (docEl) {
    applyPDFStylePreferences(docEl);
  }
  const previewModal = document.getElementById('modal-preview');
  if (previewModal && previewModal.style.display === 'flex') {
    if (window._previewDocSource === 'history' && window._lastPreviewedDocData && typeof previewPDFDirectly === 'function' && window._lastPreviewedDocData.id) {
      previewPDFDirectly(window._lastPreviewedDocData.id, {
        forceUnvaluedOverride: window._lastPreviewedDocData._forceAlbaranUnvalued
      });
    } else {
      previewPDF();
    }
  }
}

// --- Modular Partidas Layout Renderers (5 Layouts) ---
function renderPartidasByLayout(docData, layout, hideUnitVat) {
  const list = document.getElementById('d-partidas-list');
  if (!list) return;
  list.innerHTML = '';

  const hideSubEl = document.getElementById('pdf-setting-hide-subpartidas');
  const hideSubpartidas = Boolean(docData && docData._forceHideSubpartidas !== undefined
    ? docData._forceHideSubpartidas
    : (hideSubEl ? hideSubEl.checked : (localStorage.getItem('pdf_setting_hide_subpartidas') === 'true')));
  const renderData = (typeof buildPdfRenderPartidas === 'function' && docData && Array.isArray(docData.partidas))
    ? {
        ...docData,
        partidas: buildPdfRenderPartidas(docData.partidas, {
          hideSubpartidas,
          fallbackIvaRate: docData.ivaRate !== undefined ? docData.ivaRate : 21,
          docType: docData.type || 'presupuesto'
        }).items
      }
    : docData;

  if (isAlbaranUnvaluedActive(docData)) {
    renderLayoutAlbaranUnvalued(renderData, list);
    return;
  }

  if (layout === 'items-workshop') {
    renderLayoutWorkshop(renderData, list, hideUnitVat);
  } else if (layout === 'items-construction') {
    renderLayoutConstruction(renderData, list, hideUnitVat);
  } else if (layout === 'items-services') {
    renderLayoutServices(renderData, list, hideUnitVat);
  } else if (layout === 'items-minimal') {
    renderLayoutMinimal(renderData, list, hideUnitVat);
  } else {
    // Default: items-table
    renderLayoutTable(renderData, list, hideUnitVat);
  }
}

function renderLayoutAlbaranUnvalued(docData, container) {
  const table = document.createElement('table');
  table.className = 'items-table-grid items-albaran-unvalued-grid';
  table.innerHTML = `
    <thead>
      <tr>
        <th class="col-cant" style="width:18%; text-align:center;">CANT. / UD.</th>
        <th class="col-desc" style="width:68%; text-align:left;">CONCEPTO / MATERIAL ENTREGADO</th>
        <th class="col-verif" style="width:14%; text-align:center;">VERIF.</th>
      </tr>
    </thead>
  `;
  const tbody = document.createElement('tbody');

  (docData.partidas || []).forEach(p => {
    const hasSub = p.subpartidas && p.subpartidas.length > 0;
    const pInfo = getPdfLineCalc(p);
    const cant = pInfo.hasCant ? pInfo.cant : 1;
    const unit = (pInfo && pInfo.unit) || p.unidad || 'uds';
    const hasContent = Boolean(p.desc || hasSub || pInfo.hasCant);
    if (!hasContent) return;

    const tr = document.createElement('tr');
    tr.className = hasSub ? 'item-row parent-row' : 'item-row single-row';
    tr.dataset.itemNet = '0';
    if (hasSub) {
      tr.dataset.isParentHeader = 'true';
      tr.innerHTML = `
        <td class="col-cant td-center">—</td>
        <td class="col-desc"><strong>${formatPdfDescHtml(p.desc)}</strong></td>
        <td class="col-verif td-center"><span class="alb-check-box" aria-hidden="true"></span></td>
      `;
      tbody.appendChild(tr);

      p.subpartidas.forEach(sub => {
        const sInfo = getPdfLineCalc(sub);
        const sCant = sInfo.hasCant ? sInfo.cant : 1;
        const sUnit = (sInfo && sInfo.unit) || sub.unidad || 'uds';
        if (!sub.desc && !sInfo.hasCant) return;
        const subTr = document.createElement('tr');
        subTr.className = 'item-row subpartida-table-row';
        subTr.dataset.itemNet = '0';
        subTr.innerHTML = `
          <td class="col-cant td-center"><strong>${sCant}</strong> <span class="unit-tag">${esc(sUnit)}</span></td>
          <td class="col-desc sub-desc"><div class="pdf-prefixed-desc"><span class="tree-connector">↳</span>${formatPdfDescHtml(sub.desc)}</div></td>
          <td class="col-verif td-center"><span class="alb-check-box" aria-hidden="true"></span></td>
        `;
        tbody.appendChild(subTr);
      });
    } else {
      tr.innerHTML = `
        <td class="col-cant td-center"><strong>${cant}</strong> <span class="unit-tag">${esc(unit)}</span></td>
        <td class="col-desc">${formatPdfDescHtml(p.desc)}</td>
        <td class="col-verif td-center"><span class="alb-check-box" aria-hidden="true"></span></td>
      `;
      tbody.appendChild(tr);
    }
  });

  table.appendChild(tbody);
  container.appendChild(table);
}

function getPdfLineCalc(item) {
  if (item && item._pdfMeta) {
    return item._pdfMeta;
  }
  if (typeof calcLinePricingDetails === 'function') {
    return calcLinePricingDetails(item);
  }
  const price = parseFloat(item && item.precio) || 0;
  const hasCant = Boolean(item && item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant)));
  const cant = hasCant ? parseFloat(item.cant) : 1;
  const gross = Math.round(((hasCant ? cant * price : price) + Number.EPSILON) * 100) / 100;
  return { price, cant, hasCant, gross, dtoValue: 0, dtoType: '%', hasDiscount: false, discountAmt: 0, net: gross };
}

function getPdfDiscountTagHtml(info, item) {
  if (!info) return '';
  if (info.aggregatedDto && info.aggregatedDto.discountAmt > 0) {
    const pctTag = info.dtoLabel ? `${esc(info.dtoLabel)} ` : '';
    return `<div class="pdf-line-dto-note"><span class="pdf-line-dto-pill">Dto. agregado incluido: ${pctTag}(−${eur(info.aggregatedDto.discountAmt)} €)</span></div>`;
  }
  if (!info.hasDiscount) return '';
  const lbl = info.dtoLabel || (typeof formatLineDiscountLabel === 'function' ? formatLineDiscountLabel(item) : `−${eur(info.discountAmt)} €`);
  return `<div class="pdf-line-dto-note"><span class="pdf-line-dto-pill">Dto. ${esc(lbl)} (−${eur(info.discountAmt)} €)</span></div>`;
}

function getPdfLineTotalHtml(info, showPrice, bold = false) {
  if (!showPrice) return '';
  const netStr = bold ? `<strong>${eur(info.net)} €</strong>` : `${eur(info.net)} €`;
  if (!info.hasDiscount) return netStr;
  return `<span class="pdf-gross-strike">${eur(info.gross)} €</span> ${netStr}`;
}

function formatPdfDescHtml(rawText) {
  const text = String(rawText === undefined || rawText === null ? '' : rawText);
  if (!text) return '';
  return `<div class="pdf-desc-pre">${esc(text)}</div>`;
}

function renderLayoutTable(docData, container, hideUnitVat) {
  const table = document.createElement('table');
  table.className = 'items-table-grid';
  table.innerHTML = `
    <thead>
      <tr>
        <th class="col-desc" style="width:46%; text-align:left;">${t('doc_col_desc') || 'DESCRIPCIÓN'}</th>
        <th class="col-cant" style="width:14%; text-align:center;">${t('doc_col_cant') || 'CANT.'}</th>
        <th class="col-price" style="width:18%; text-align:right;">${t('doc_col_unit_price') || 'PRECIO/UD'}</th>
        <th class="col-total td-right" style="width:22%; text-align:right;">${t('doc_total') || 'TOTAL'}</th>
      </tr>
    </thead>
  `;
  const tbody = document.createElement('tbody');

  docData.partidas.forEach(p => {
    const hasSub = p.subpartidas && p.subpartidas.length > 0;
    let sumPrecio = 0;
    if (hasSub) {
      p.subpartidas.forEach(sub => {
        sumPrecio += getPdfLineCalc(sub).net;
      });
      sumPrecio = Math.round((sumPrecio + Number.EPSILON) * 100) / 100;
    }

    const pInfo = getPdfLineCalc(p);
    const price = hasSub ? sumPrecio : pInfo.price;
    const hasCant = !hasSub && pInfo.hasCant;
    const cant = pInfo.cant;
    const unit = (pInfo && pInfo.unit) || p.unidad || 'uds';
    const showPrice = hasSub || (p.precio !== undefined && p.precio !== null && String(p.precio).trim() !== '') || hasCant;

    if (p.desc || showPrice) {
      const tr = document.createElement('tr');
      tr.className = hasSub ? 'item-row parent-row' : 'item-row single-row';
      if (hasSub) {
        tr.dataset.itemNet = '0';
        tr.dataset.isParentHeader = 'true';
        tr.innerHTML = `
          <td class="col-desc"><strong>${formatPdfDescHtml(p.desc)}</strong></td>
          <td class="col-cant td-center">—</td>
          <td class="col-price td-right">—</td>
          <td class="col-total td-right"><strong>${eur(sumPrecio)} €</strong></td>
        `;
        tbody.appendChild(tr);

        p.subpartidas.forEach(sub => {
          const sInfo = getPdfLineCalc(sub);
          const sPrice = sInfo.price;
          const sHasCant = sInfo.hasCant;
          const sCant = sInfo.cant;
          const sUnit = (sInfo && sInfo.unit) || sub.unidad || 'uds';
          const sShowPrice = (sub.precio !== undefined && sub.precio !== null && String(sub.precio).trim() !== '') || sHasCant;

          if (sub.desc || sShowPrice) {
            const subTr = document.createElement('tr');
            subTr.className = 'item-row subpartida-table-row';
            subTr.dataset.itemNet = String(sInfo.net || 0);
            subTr.innerHTML = `
              <td class="col-desc sub-desc"><div class="pdf-prefixed-desc"><span class="tree-connector">↳</span>${formatPdfDescHtml(sub.desc)}</div>${getPdfDiscountTagHtml(sInfo, sub)}</td>
              <td class="col-cant td-center">${sHasCant ? `${sCant} <span class="unit-tag">${esc(sUnit)}</span>` : `1 <span class="unit-tag">${esc(sUnit)}</span>`}</td>
              <td class="col-price td-right">${sHasCant ? `${eur(sPrice)} €` : '—'}</td>
              <td class="col-total td-right">${getPdfLineTotalHtml(sInfo, sShowPrice)}</td>
            `;
            tbody.appendChild(subTr);
          }
        });
      } else {
        tr.dataset.itemNet = String(pInfo.net || 0);
        tr.innerHTML = `
          <td class="col-desc">${formatPdfDescHtml(p.desc)}${getPdfDiscountTagHtml(pInfo, p)}</td>
          <td class="col-cant td-center">${hasCant ? `${cant} <span class="unit-tag">${esc(unit)}</span>` : `1 <span class="unit-tag">${esc(unit)}</span>`}</td>
          <td class="col-price td-right">${hasCant ? `${eur(price)} €` : '—'}</td>
          <td class="col-total td-right">${getPdfLineTotalHtml(pInfo, showPrice)}</td>
        `;
        tbody.appendChild(tr);
      }
    }
  });

  table.appendChild(tbody);
  container.appendChild(table);
}

function renderLayoutWorkshop(docData, container, hideUnitVat) {
  const wrap = document.createElement('div');
  wrap.className = 'items-workshop-wrap';

  docData.partidas.forEach(p => {
    const hasSub = p.subpartidas && p.subpartidas.length > 0;
    let sumPrecio = 0;
    if (hasSub) {
      p.subpartidas.forEach(sub => {
        sumPrecio += getPdfLineCalc(sub).net;
      });
      sumPrecio = Math.round((sumPrecio + Number.EPSILON) * 100) / 100;
    }

    const pInfo = getPdfLineCalc(p);
    const price = hasSub ? sumPrecio : pInfo.price;
    const hasCant = !hasSub && pInfo.hasCant;
    const cant = pInfo.cant;
    const unit = (pInfo && pInfo.unit) || p.unidad || 'uds';
    const showPrice = hasSub || (p.precio !== undefined && p.precio !== null && String(p.precio).trim() !== '') || hasCant;

    if (p.desc || showPrice) {
      const card = document.createElement('div');
      card.className = 'workshop-card';
      card.dataset.itemNet = String(hasSub ? sumPrecio : (pInfo.net || 0));

      if (hasSub) {
        card.innerHTML = `
          <div class="workshop-header-row parent">
            <div class="workshop-title"><strong>${formatPdfDescHtml(p.desc)}</strong></div>
            <div class="workshop-price"><strong>${eur(sumPrecio)} €</strong></div>
          </div>
          <div class="workshop-tree-list">
            ${p.subpartidas.map(sub => {
              const sInfo = getPdfLineCalc(sub);
              const sPrice = sInfo.price;
              const sHasCant = sInfo.hasCant;
              const sCant = sInfo.cant;
              const sUnit = (sInfo && sInfo.unit) || sub.unidad || 'uds';
              const sShowPrice = (sub.precio !== undefined && sub.precio !== null && String(sub.precio).trim() !== '') || sHasCant;
              if (!sub.desc && !sShowPrice) return '';

              return `
                <div class="workshop-tree-row">
                  <div class="tree-branch-symbol">│ •</div>
                  <div class="tree-content">
                    <span class="tree-text">${formatPdfDescHtml(sub.desc)}</span>
                    ${sHasCant ? `<span class="spec-pill-compact">${sCant} ${esc(sUnit)} × ${eur(sPrice)} €/${esc(sUnit)}</span>` : ''}
                    ${getPdfDiscountTagHtml(sInfo, sub)}
                  </div>
                  <div class="tree-amount">${getPdfLineTotalHtml(sInfo, sShowPrice)}</div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      } else {
        card.innerHTML = `
          <div class="workshop-header-row">
            <div class="workshop-title">${formatPdfDescHtml(p.desc)}${getPdfDiscountTagHtml(pInfo, p)}</div>
            <div class="workshop-price">${getPdfLineTotalHtml(pInfo, showPrice)}</div>
          </div>
          ${hasCant ? `
            <div class="workshop-spec-badge">
              <span class="badge-qty">${cant} ${esc(unit)}</span>
              <span class="badge-x">×</span>
              <span class="badge-rate">${eur(price)} €/${esc(unit)}</span>
            </div>
          ` : ''}
        `;
      }
      wrap.appendChild(card);
    }
  });

  container.appendChild(wrap);
}

function renderLayoutConstruction(docData, container, hideUnitVat) {
  const table = document.createElement('table');
  table.className = 'items-construction-grid';
  table.innerHTML = `
    <thead>
      <tr>
        <th class="col-code-desc" style="width:42%; text-align:left;">${t('doc_col_partida_desc') || 'PARTIDA / DESCRIPCIÓN'}</th>
        <th class="col-unit td-center" style="width:10%; text-align:center;">${t('doc_col_unit') || 'UD'}</th>
        <th class="col-meas td-center" style="width:14%; text-align:center;">${t('doc_col_measurement') || 'MEDICIÓN'}</th>
        <th class="col-price td-right" style="width:16%; text-align:right;">${t('doc_col_unit_price') || 'PRECIO/UD'}</th>
        <th class="col-total td-right" style="width:18%; text-align:right;">${t('doc_col_subtotal') || 'SUBTOTAL'}</th>
      </tr>
    </thead>
  `;
  const tbody = document.createElement('tbody');

  docData.partidas.forEach((p, idx) => {
    const hasSub = p.subpartidas && p.subpartidas.length > 0;
    let sumPrecio = 0;
    if (hasSub) {
      p.subpartidas.forEach(sub => {
        sumPrecio += getPdfLineCalc(sub).net;
      });
      sumPrecio = Math.round((sumPrecio + Number.EPSILON) * 100) / 100;
    }

    const pInfo = getPdfLineCalc(p);
    const price = hasSub ? sumPrecio : pInfo.price;
    const hasCant = !hasSub && pInfo.hasCant;
    const cant = pInfo.cant;
    const unit = (pInfo && pInfo.unit) || p.unidad || 'uds';
    const showPrice = hasSub || (p.precio !== undefined && p.precio !== null && String(p.precio).trim() !== '') || hasCant;
    const code = String(idx + 1).padStart(2, '0');

    if (p.desc || showPrice) {
      const tr = document.createElement('tr');
      tr.className = hasSub ? 'item-row constr-parent-row' : 'item-row constr-single-row';
      if (hasSub) {
        tr.dataset.itemNet = '0';
        tr.dataset.isParentHeader = 'true';
        tr.innerHTML = `
          <td class="col-code-desc"><div class="pdf-prefixed-desc"><span class="constr-code-badge">${code}</span><strong>${formatPdfDescHtml(p.desc)}</strong></div></td>
          <td class="col-unit td-center">PA</td>
          <td class="col-meas td-center">1,00</td>
          <td class="col-price td-right">—</td>
          <td class="col-total td-right"><strong>${eur(sumPrecio)} €</strong></td>
        `;
        tbody.appendChild(tr);

        p.subpartidas.forEach((sub, j) => {
          const sInfo = getPdfLineCalc(sub);
          const sPrice = sInfo.price;
          const sHasCant = sInfo.hasCant;
          const sCant = sInfo.cant;
          const sUnit = (sInfo && sInfo.unit) || sub.unidad || 'uds';
          const sShowPrice = (sub.precio !== undefined && sub.precio !== null && String(sub.precio).trim() !== '') || sHasCant;
          const subCode = `${code}.${String(j + 1).padStart(2, '0')}`;

          if (sub.desc || sShowPrice) {
            const subTr = document.createElement('tr');
            subTr.className = 'item-row constr-sub-row';
            subTr.dataset.itemNet = String(sInfo.net || 0);
            subTr.innerHTML = `
              <td class="col-code-desc constr-sub-desc"><div class="pdf-prefixed-desc"><span class="constr-subcode">${subCode}</span>${formatPdfDescHtml(sub.desc)}</div>${getPdfDiscountTagHtml(sInfo, sub)}</td>
              <td class="col-unit td-center constr-unit">${esc(sUnit)}</td>
              <td class="col-meas td-center">${sHasCant ? sCant : '1'}</td>
              <td class="col-price td-right">${eur(sPrice)} €</td>
              <td class="col-total td-right">${getPdfLineTotalHtml(sInfo, sShowPrice)}</td>
            `;
            tbody.appendChild(subTr);
          }
        });
      } else {
        tr.dataset.itemNet = String(pInfo.net || 0);
        tr.innerHTML = `
          <td class="col-code-desc"><div class="pdf-prefixed-desc"><span class="constr-code-badge">${code}</span>${formatPdfDescHtml(p.desc)}</div>${getPdfDiscountTagHtml(pInfo, p)}</td>
          <td class="col-unit td-center constr-unit">${esc(unit)}</td>
          <td class="col-meas td-center">${hasCant ? cant : '1'}</td>
          <td class="col-price td-right">${hasCant ? `${eur(price)} €` : '—'}</td>
          <td class="col-total td-right">${getPdfLineTotalHtml(pInfo, showPrice)}</td>
        `;
        tbody.appendChild(tr);
      }
    }
  });

  table.appendChild(tbody);
  container.appendChild(table);
}

function renderLayoutServices(docData, container, hideUnitVat) {
  const wrap = document.createElement('div');
  wrap.className = 'items-services-wrap';

  docData.partidas.forEach((p, idx) => {
    const hasSub = p.subpartidas && p.subpartidas.length > 0;
    let sumPrecio = 0;
    if (hasSub) {
      p.subpartidas.forEach(sub => {
        sumPrecio += getPdfLineCalc(sub).net;
      });
      sumPrecio = Math.round((sumPrecio + Number.EPSILON) * 100) / 100;
    }

    const pInfo = getPdfLineCalc(p);
    const price = hasSub ? sumPrecio : pInfo.price;
    const hasCant = !hasSub && pInfo.hasCant;
    const cant = pInfo.cant;
    const unit = (pInfo && pInfo.unit) || p.unidad || 'uds';
    const showPrice = hasSub || (p.precio !== undefined && p.precio !== null && String(p.precio).trim() !== '') || hasCant;

    if (p.desc || showPrice) {
      const block = document.createElement('div');
      block.className = 'services-block';
      block.dataset.itemNet = String(hasSub ? sumPrecio : (pInfo.net || 0));

      block.innerHTML = `
        <div class="services-main-row">
          <div class="services-title-col">
            <span class="services-phase-tag">${t('doc_col_milestone') || 'HITO'} ${String(idx + 1).padStart(2, '0')}</span>
            <div class="services-title-wrap">
              <span class="services-title ${hasSub ? 'parent' : ''}">${formatPdfDescHtml(p.desc)}</span>
              ${!hasSub ? getPdfDiscountTagHtml(pInfo, p) : ''}
            </div>
          </div>
          <div class="services-total-col">${hasSub ? (showPrice ? `${eur(sumPrecio)} €` : '') : getPdfLineTotalHtml(pInfo, showPrice)}</div>
        </div>
        ${hasCant ? `
          <div class="services-dedication-pill">
            <span class="srv-lbl">${t('doc_col_dedication') || 'DEDICACIÓN / TARIFA'}:</span>
            <strong>${cant} ${esc(unit)}</strong> <span class="srv-dot">·</span> ${eur(price)} €/${esc(unit)}
          </div>
        ` : ''}
        ${hasSub ? `
          <div class="services-deliverables-box">
            <div class="srv-deliv-header">${t('doc_services_deliverables') || 'Entregables comprendidos'}:</div>
            <div class="srv-deliv-list">
              ${p.subpartidas.map(sub => {
                const sInfo = getPdfLineCalc(sub);
                const sPrice = sInfo.price;
                const sHasCant = sInfo.hasCant;
                const sCant = sInfo.cant;
                const sUnit = (sInfo && sInfo.unit) || sub.unidad || 'uds';
                const sShowPrice = (sub.precio !== undefined && sub.precio !== null && String(sub.precio).trim() !== '') || sHasCant;
                if (!sub.desc && !sShowPrice) return '';

                return `
                  <div class="srv-deliv-row">
                    <span class="deliv-bullet">✓</span>
                    <span class="deliv-text">${formatPdfDescHtml(sub.desc)}${getPdfDiscountTagHtml(sInfo, sub)}</span>
                    ${sHasCant ? `<span class="deliv-detail">(${sCant} ${esc(sUnit)} · ${eur(sPrice)} €/${esc(sUnit)})</span>` : ''}
                    <span class="deliv-price">${getPdfLineTotalHtml(sInfo, sShowPrice)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      `;
      wrap.appendChild(block);
    }
  });

  container.appendChild(wrap);
}

function renderLayoutMinimal(docData, container, hideUnitVat) {
  const wrap = document.createElement('div');
  wrap.className = 'items-minimal-wrap';

  docData.partidas.forEach(p => {
    const hasSub = p.subpartidas && p.subpartidas.length > 0;
    let sumPrecio = 0;
    if (hasSub) {
      p.subpartidas.forEach(sub => {
        sumPrecio += getPdfLineCalc(sub).net;
      });
      sumPrecio = Math.round((sumPrecio + Number.EPSILON) * 100) / 100;
    }

    const pInfo = getPdfLineCalc(p);
    const price = hasSub ? sumPrecio : pInfo.price;
    const hasCant = !hasSub && pInfo.hasCant;
    const cant = pInfo.cant;
    const unit = (pInfo && pInfo.unit) || p.unidad || 'uds';
    const showPrice = hasSub || (p.precio !== undefined && p.precio !== null && String(p.precio).trim() !== '') || hasCant;

    if (p.desc || showPrice) {
      const itemBlock = document.createElement('div');
      itemBlock.className = 'minimal-item-block';
      itemBlock.dataset.itemNet = String(hasSub ? sumPrecio : (pInfo.net || 0));

      itemBlock.innerHTML = `
        <div class="minimal-row">
          <div class="minimal-desc-col">
            <div class="minimal-title ${hasSub ? 'parent' : ''}">${formatPdfDescHtml(p.desc)}${!hasSub ? getPdfDiscountTagHtml(pInfo, p) : ''}</div>
            ${hasCant ? `<div class="minimal-submeta">${cant} ${esc(unit)} &nbsp;·&nbsp; ${eur(price)} €/${esc(unit)}</div>` : ''}
          </div>
          <div class="minimal-price-col ${hasSub ? 'parent' : ''}">${hasSub ? (showPrice ? `${eur(sumPrecio)} €` : '') : getPdfLineTotalHtml(pInfo, showPrice)}</div>
        </div>
        ${hasSub ? `
          <div class="minimal-sub-list">
            ${p.subpartidas.map(sub => {
              const sInfo = getPdfLineCalc(sub);
              const sPrice = sInfo.price;
              const sHasCant = sInfo.hasCant;
              const sCant = sInfo.cant;
              const sUnit = (sInfo && sInfo.unit) || sub.unidad || 'uds';
              const sShowPrice = (sub.precio !== undefined && sub.precio !== null && String(sub.precio).trim() !== '') || sHasCant;
              if (!sub.desc && !sShowPrice) return '';

              return `
                <div class="minimal-sub-row">
                  <div class="minimal-sub-desc">
                    <div class="pdf-prefixed-desc">
                      <span class="minimal-bullet">―</span>
                      <div>
                        ${formatPdfDescHtml(sub.desc)}
                        ${sHasCant ? `<span class="minimal-sub-meta">(${sCant} ${esc(sUnit)} · ${eur(sPrice)} €)</span>` : ''}
                        ${getPdfDiscountTagHtml(sInfo, sub)}
                      </div>
                    </div>
                  </div>
                  <div class="minimal-sub-price">${getPdfLineTotalHtml(sInfo, sShowPrice)}</div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      `;
      wrap.appendChild(itemBlock);
    }
  });

  container.appendChild(wrap);
}

// --- Build PDF Document Template (4-Zone Editorial Architecture) ---
function buildDoc(docData) {
  const safeDoc = docData || { type: 'presupuesto', partidas: [] };
  const isPres = safeDoc.type === 'presupuesto';
  const isAlb = safeDoc.type === 'albaran';
  const isFact = !isPres && !isAlb;
  const pct = safeDoc.anticipoRate !== undefined ? (parseFloat(safeDoc.anticipoRate) || 0) : 0;
  const isUnvalued = isAlb && isAlbaranUnvaluedActive(safeDoc);

  const docEl = document.getElementById('doc');
  if (!docEl) return;
  applyPDFStylePreferences(docEl);

  const prof = (typeof getProfile === 'function' ? getProfile() : {}) || {};

  // Document type & mode classes on #doc
  docEl.classList.remove('doc-type-presupuesto', 'doc-type-albaran', 'doc-type-factura', 'doc-is-rectificativa', 'is-albaran-unvalued');
  docEl.classList.add(isPres ? 'doc-type-presupuesto' : (isAlb ? 'doc-type-albaran' : 'doc-type-factura'));
  if (isUnvalued) docEl.classList.add('is-albaran-unvalued');

  const isRect = isFact && (
    safeDoc.isRectificativa === true ||
    (safeDoc.isRectificativa !== false && safeDoc.num && (
      String(safeDoc.num).toUpperCase().startsWith('R-') ||
      String(safeDoc.num).toUpperCase().startsWith('RECT-') ||
      String(safeDoc.num).toUpperCase().startsWith('FR-')
    ))
  );
  if (isRect) docEl.classList.add('doc-is-rectificativa');

  const isArt80 = isRect && (safeDoc.rectificativaMorosidad || (safeDoc.conds && safeDoc.conds.includes('80.Cuatro')) || (safeDoc.concepto && safeDoc.concepto.includes('80.Cuatro')));
  const isAnticipoDoc = isFact && Boolean(safeDoc.isAnticipo);

  const docTitle = isPres
    ? (typeof t === 'function' ? t('doc_budget') : 'PRESUPUESTO')
    : (isAlb
      ? 'ALBARÁN DE ENTREGA'
      : (isArt80
        ? 'FACTURA RECTIFICATIVA (ART. 80 LIVA)'
        : (isRect
          ? 'FACTURA RECTIFICATIVA'
          : (isAnticipoDoc ? 'FACTURA DE ANTICIPO' : (typeof t === 'function' ? t('doc_invoice') : 'FACTURA')))));

  const kickerText = isPres
    ? 'PROPUESTA ECONÓMICA'
    : (isAlb
      ? (isUnvalued ? 'ALBARÁN SIN VALORAR · ENTREGA' : 'NOTA DE ENTREGA VALORADA')
      : (isRect ? 'DOCUMENTO RECTIFICATIVO' : (isAnticipoDoc ? 'ANTICIPO A CUENTA · ART. 75 LIVA' : 'DOCUMENTO FISCAL')));

  // --- Pre-calculate Totals & Tax Groups so Zone 2 KPIs & Zone 4 Cascade match 100% ---
  const ivaGroups = {};
  const accumulatePdfLine = (item) => {
    const base = getPdfLineCalc(item).net;
    const rate = item.iva !== undefined ? item.iva : (safeDoc.ivaRate !== undefined ? safeDoc.ivaRate : 10);
    if (!ivaGroups[rate]) ivaGroups[rate] = 0;
    ivaGroups[rate] += base;
  };
  (safeDoc.partidas || []).forEach(p => {
    if (p && p.subpartidas && p.subpartidas.length > 0) {
      p.subpartidas.forEach(accumulatePdfLine);
    } else if (p) {
      accumulatePdfLine(p);
    }
  });

  const dtoSummary = typeof summarizePartidasDiscounts === 'function'
    ? summarizePartidasDiscounts(safeDoc.partidas || [])
    : { totalGross: 0, totalDiscountAmt: 0 };

  let totalBruto = 0;
  let totalIvaAmt = 0;
  const sortedRates = Object.keys(ivaGroups).sort((a, b) => parseFloat(b) - parseFloat(a));
  const rateBreakdowns = sortedRates.map(rateKey => {
    const roundedBase = Math.round(((ivaGroups[rateKey] || 0) + Number.EPSILON) * 100) / 100;
    const numRate = parseFloat(rateKey) || 0;
    const groupIvaAmt = Math.round(((roundedBase * numRate / 100) + Number.EPSILON) * 100) / 100;
    totalBruto += roundedBase;
    totalIvaAmt += groupIvaAmt;
    return { rateKey, numRate, roundedBase, groupIvaAmt };
  });
  totalBruto = Math.round((totalBruto + Number.EPSILON) * 100) / 100;
  totalIvaAmt = Math.round((totalIvaAmt + Number.EPSILON) * 100) / 100;

  const hasZeroVat = rateBreakdowns.some(b => b.numRate === 0);
  const irpfRateVal = safeDoc.irpfRate !== undefined ? (parseFloat(safeDoc.irpfRate) || 0) : 0;
  const irpfAmtVal = safeDoc.irpfAmt !== undefined ? (parseFloat(safeDoc.irpfAmt) || 0) : (totalBruto * irpfRateVal / 100);
  const roundedIrpfAmt = Math.round((irpfAmtVal + Number.EPSILON) * 100) / 100;

  const recargoRateVal = parseFloat(safeDoc.recargoRate) || 0;
  const recargoAmtRaw = safeDoc.recargoAmt !== undefined
    ? (parseFloat(safeDoc.recargoAmt) || 0)
    : (recargoRateVal > 0 ? (totalBruto * recargoRateVal / 100) : 0);
  const roundedRecargoAmt = Math.round((recargoAmtRaw + Number.EPSILON) * 100) / 100;

  const reagpRateVal = parseFloat(safeDoc.reagpCompensacionRate) || 0;
  const reagpAmtRaw = safeDoc.reagpCompensacionAmt !== undefined
    ? (parseFloat(safeDoc.reagpCompensacionAmt) || 0)
    : (reagpRateVal > 0 ? (totalBruto * reagpRateVal / 100) : 0);
  const roundedReagpAmt = Math.round((reagpAmtRaw + Number.EPSILON) * 100) / 100;

  const finalTotal = Math.round((totalBruto + totalIvaAmt + roundedRecargoAmt + roundedReagpAmt - roundedIrpfAmt + Number.EPSILON) * 100) / 100;
  const pagadoCuentaVal = isFact ? (parseFloat(safeDoc.pagadoACuenta || safeDoc.paidAmount) || 0) : 0;
  const effectivePayableTotal = pagadoCuentaVal > 0
    ? Math.max(0, Math.round((finalTotal - pagadoCuentaVal + Number.EPSILON) * 100) / 100)
    : finalTotal;

  // --- ZONA 1: CABECERA E IDENTIDAD ---
  const kickerEl = document.getElementById('doc-kicker');
  if (kickerEl) kickerEl.textContent = kickerText;
  const titleEl = document.getElementById('doc-title');
  if (titleEl) titleEl.textContent = docTitle;
  const numEl = document.getElementById('d-num');
  if (numEl) numEl.textContent = safeDoc.num || '—';

  const validezEl = document.getElementById('doc-validez');
  let formattedVenc = '';
  if (safeDoc.vencimiento && String(safeDoc.vencimiento).includes('-')) {
    const [vy, vm, vd] = String(safeDoc.vencimiento).split('-');
    if (vy && vm && vd) formattedVenc = `${vd}/${vm}/${vy}`;
  } else if (safeDoc.vencimiento) {
    formattedVenc = String(safeDoc.vencimiento);
  }

  if (validezEl) {
    if (isRect && safeDoc.rectifiedInvoice) {
      const art80Tag = isArt80 ? ' · <span style="color:#b91c1c; font-weight:700;">Crédito Incobrable Art. 80.Cuatro LIVA</span>' : '';
      validezEl.innerHTML = `<span style="color:#b91c1c; font-weight:700;">Rectifica a Factura Nº ${esc(safeDoc.rectifiedInvoice)}</span>` + (safeDoc.rectifiedDate ? ` (${esc(safeDoc.rectifiedDate)})` : '') + art80Tag;
      validezEl.style.display = 'block';
    } else if (isAnticipoDoc) {
      const cobroTxt = safeDoc.fechaCobro ? ` · Cobrado el ${esc(safeDoc.fechaCobro)}` : '';
      const refPres = safeDoc.sourcePresupuestoNum ? `s/ Presupuesto Nº ${esc(safeDoc.sourcePresupuestoNum)}` : 'Pago a cuenta (Art. 75.Dos LIVA)';
      validezEl.innerHTML = `<span style="color:#047857; font-weight:700;">${refPres}</span>${cobroTxt}`;
      validezEl.style.display = 'block';
    } else if (isAlb) {
      validezEl.textContent = isUnvalued
        ? 'Control físico de entrega · Documento sin valorar'
        : 'Parte de entrega valorado · Sin validez fiscal de factura';
      validezEl.style.display = 'block';
    } else if (isPres) {
      validezEl.textContent = typeof t === 'function' ? t('doc_validity') : 'Presupuesto válido durante 30 días';
      validezEl.style.display = 'block';
    } else {
      validezEl.textContent = '';
      validezEl.style.display = 'none';
    }
  }

  // Emisor clean fields (hide empty rows to avoid visual gaps)
  const setEmiField = (id, wrapId, val) => {
    const el = document.getElementById(id);
    const wrap = wrapId ? document.getElementById(wrapId) : el;
    const text = String(val || '').trim();
    if (el) el.textContent = text;
    if (wrap) wrap.style.display = text ? '' : 'none';
  };
  setEmiField('doc-emi-name', 'doc-emi-name', prof.emisorName || '');
  const titularDiff = (prof.emisorTitular && prof.emisorTitular.trim() && prof.emisorTitular.trim() !== (prof.emisorName || '').trim())
    ? prof.emisorTitular.trim() : '';
  setEmiField('doc-emi-titular', 'doc-emi-titular', titularDiff);
  setEmiField('doc-emi-nif', 'doc-emi-nif-wrap', prof.emisorNif || '');
  setEmiField('doc-emi-dir', 'doc-emi-dir', prof.emisorDir || '');
  setEmiField('doc-emi-tel', 'doc-emi-tel-wrap', prof.emisorTel || '');

  const emailWrap = document.getElementById('doc-emi-email-wrap');
  const emailEl = document.getElementById('doc-emi-email');
  if (emailWrap && emailEl) {
    if (prof.emisorEmail && prof.emisorEmail.trim()) {
      emailEl.textContent = prof.emisorEmail.trim();
      emailWrap.style.display = 'inline';
    } else {
      emailEl.textContent = '';
      emailWrap.style.display = 'none';
    }
  }
  const contactWrap = document.getElementById('doc-emi-contact-wrap');
  if (contactWrap) {
    contactWrap.style.display = (prof.emisorTel || prof.emisorEmail) ? '' : 'none';
  }

  // Logo dinámico
  const docLogoEl = document.getElementById('doc-logo');
  if (docLogoEl) {
    if (prof.companyLogo) {
      docLogoEl.src = prof.companyLogo;
      docLogoEl.style.display = 'block';
    } else {
      docLogoEl.src = '';
      docLogoEl.style.display = 'none';
    }
  }

  // Registro mercantil text (used in footer & tpl-letterhead sidebar)
  let mercTextStr = '';
  if (prof.mercRegistro || prof.mercTomo || prof.mercFolio || prof.mercHoja) {
    const rawMerc = typeof t === 'function'
      ? t('doc_merc_registered_in')
      : 'Inscrita en el Reg. Mercantil de {registro}, Tomo {tomo}, Folio {folio}, Sección {seccion}, Hoja {hoja}, Inscripción {inscripcion}.';
    mercTextStr = rawMerc
      .replace('{registro}', prof.mercRegistro || '___')
      .replace('{tomo}', prof.mercTomo || '___')
      .replace('{folio}', prof.mercFolio || '___')
      .replace('{seccion}', prof.mercSeccion || '___')
      .replace('{hoja}', prof.mercHoja || '___')
      .replace('{inscripcion}', prof.mercInscripcion || '___')
      .replace(/,\s*(Sección|Secció|Sekzioa|Section)\s*___/g, '')
      .replace(/,\s*(Inscripción|Inscripció|Inskripzioa|Inscription)\s*___/g, '')
      .replace(/___/g, '')
      .trim();
  }
  const letterheadMercEl = document.getElementById('doc-letterhead-merc');
  if (letterheadMercEl) {
    if (mercTextStr) {
      letterheadMercEl.textContent = mercTextStr;
      letterheadMercEl.style.display = '';
    } else {
      letterheadMercEl.textContent = '';
      letterheadMercEl.style.display = 'none';
    }
  }

  // --- ZONA 2: DESTINATARIO + TIRA DE 3 HITOS CLAVE + PROYECTO ---
  const clienteEl = document.getElementById('d-cliente');
  if (clienteEl) clienteEl.textContent = safeDoc.cliente || '—';

  const dniRow = document.getElementById('doc-meta-dni-row');
  const dirRow = document.getElementById('doc-meta-dir-row');
  const contRow = document.getElementById('doc-meta-cont-row');
  if (safeDoc.dni) {
    const el = document.getElementById('d-dni');
    if (el) el.textContent = safeDoc.dni;
    if (dniRow) dniRow.style.display = 'block';
  } else if (dniRow) {
    dniRow.style.display = 'none';
  }
  if (safeDoc.direccion) {
    const el = document.getElementById('d-direccion');
    if (el) el.textContent = safeDoc.direccion;
    if (dirRow) dirRow.style.display = 'block';
  } else if (dirRow) {
    dirRow.style.display = 'none';
  }
  if (safeDoc.contacto) {
    const el = document.getElementById('d-contacto');
    if (el) el.textContent = safeDoc.contacto;
    if (contRow) contRow.style.display = 'block';
  } else if (contRow) {
    contRow.style.display = 'none';
  }

  // Tira Resumen Ejecutiva (3 Hitos Clave adaptados por tipo de documento)
  const kpi1Lbl = document.getElementById('doc-kpi-1-label');
  const kpi1Val = document.getElementById('d-fecha');
  const kpi2Lbl = document.getElementById('doc-kpi-2-label');
  const kpi2Val = document.getElementById('doc-kpi-2-val');
  const kpi3Lbl = document.getElementById('doc-kpi-3-label');
  const kpi3Val = document.getElementById('doc-kpi-3-val');
  const kpi3Card = document.getElementById('doc-kpi-3-card');

  if (kpi1Val) kpi1Val.textContent = safeDoc.fecha || '—';
  if (isPres) {
    if (kpi1Lbl) kpi1Lbl.textContent = 'FECHA';
    if (kpi2Lbl) kpi2Lbl.textContent = 'VALIDEZ';
    if (kpi2Val) kpi2Val.textContent = safeDoc.validez || '30 días';
    if (kpi3Lbl) kpi3Lbl.textContent = 'TOTAL PRESUPUESTO';
    if (kpi3Val) kpi3Val.textContent = `${eur(finalTotal)} €`;
    if (kpi3Card) kpi3Card.classList.remove('is-unvalued-kpi');
  } else if (isAlb) {
    const albUnits = countAlbaranUnits(safeDoc.partidas || []);
    if (kpi1Lbl) kpi1Lbl.textContent = 'FECHA ENTREGA';
    if (kpi2Lbl) kpi2Lbl.textContent = 'REFERENCIA';
    if (kpi2Val) kpi2Val.textContent = safeDoc.sourcePresupuestoNum
      ? `Pres. ${safeDoc.sourcePresupuestoNum}`
      : (safeDoc.referencia || safeDoc.num || '—');
    if (isUnvalued) {
      if (kpi3Lbl) kpi3Lbl.textContent = 'ESTADO · UDS.';
      if (kpi3Val) kpi3Val.textContent = `${albUnits.totalUnits} ${albUnits.unitLbl} · Entrega`;
      if (kpi3Card) kpi3Card.classList.add('is-unvalued-kpi');
    } else {
      if (kpi3Lbl) kpi3Lbl.textContent = 'TOTAL VALORADO';
      if (kpi3Val) kpi3Val.textContent = `${eur(finalTotal)} €`;
      if (kpi3Card) kpi3Card.classList.remove('is-unvalued-kpi');
    }
  } else {
    if (kpi1Lbl) kpi1Lbl.textContent = 'FECHA EMISIÓN';
    if (isRect && safeDoc.rectifiedInvoice) {
      if (kpi2Lbl) kpi2Lbl.textContent = 'RECTIFICA A';
      if (kpi2Val) kpi2Val.textContent = `Nº ${safeDoc.rectifiedInvoice}`;
    } else if (isAnticipoDoc && safeDoc.sourcePresupuestoNum) {
      if (kpi2Lbl) kpi2Lbl.textContent = 'REF. PRESUPUESTO';
      if (kpi2Val) kpi2Val.textContent = `Nº ${safeDoc.sourcePresupuestoNum}`;
    } else {
      if (kpi2Lbl) kpi2Lbl.textContent = 'VENCIMIENTO';
      if (kpi2Val) kpi2Val.textContent = formattedVenc || 'A la vista';
    }
    if (kpi3Lbl) kpi3Lbl.textContent = pagadoCuentaVal > 0 ? 'PENDIENTE A PAGAR' : 'IMPORTE A PAGAR';
    if (kpi3Val) kpi3Val.textContent = `${eur(effectivePayableTotal)} €`;
    if (kpi3Card) kpi3Card.classList.remove('is-unvalued-kpi');
  }

  // Caja de Proyecto / Referencia justo encima de Partidas
  const projectBox = document.getElementById('doc-project-box');
  const subtituloEl = document.getElementById('d-subtitulo');
  if (safeDoc.concepto && String(safeDoc.concepto).trim()) {
    if (subtituloEl) subtituloEl.textContent = safeDoc.concepto;
    if (projectBox) projectBox.style.display = 'block';
  } else {
    if (subtituloEl) subtituloEl.textContent = '';
    if (projectBox) projectBox.style.display = 'none';
  }

  // --- ZONA 3: CUERPO DE PARTIDAS ---
  const fw = document.getElementById('doc-foto-wrap');
  if (fw) {
    if (safeDoc.fotoDataUrl) {
      const fotoImg = document.getElementById('d-foto');
      if (fotoImg) fotoImg.src = safeDoc.fotoDataUrl;
      fw.style.display = '';
    } else {
      fw.style.display = 'none';
    }
  }

  const hideUnitVat = document.getElementById('pdf-setting-hide-unit-vat')?.checked || (localStorage.getItem('pdf_setting_hide_unit_vat') === 'true');
  const itemsLayout = localStorage.getItem('pdf_setting_items_layout') || prof.pdfItemsLayout || 'items-table';
  renderPartidasByLayout(safeDoc, itemsLayout, hideUnitVat);

  // --- ZONA 4 (DERECHA): CASCADA FINANCIERA VERTICAL DE 2 COLUMNAS (#totales-table) ---
  const totalesWrap = document.getElementById('totales-wrap');
  const closingGrid = document.getElementById('doc-closing-grid');
  const table = document.getElementById('totales-table');

  if (closingGrid) closingGrid.classList.toggle('is-single-col', isUnvalued);

  if (totalesWrap) {
    totalesWrap.style.display = isUnvalued ? 'none' : 'block';
  }

  if (table) {
    table.innerHTML = '';
    table.className = 'totales-cascade-table';

    if (!isUnvalued) {
      const jurInfo = typeof JurisdictionEngine !== 'undefined' ? JurisdictionEngine.resolveJurisdiction(prof) : null;
      const taxLabel = jurInfo && jurInfo.effective ? jurInfo.effective.taxLabel : 'IVA';
      const isIsp = safeDoc.exencionIvaKey === 'art84_isp';
      const tbody = document.createElement('tbody');

      const addCascadeRow = (labelHtml, amountHtml, rowClass = '') => {
        const tr = document.createElement('tr');
        if (rowClass) tr.className = rowClass;
        tr.innerHTML = `
          <td class="tot-lbl">${labelHtml}</td>
          <td class="tot-val td-right">${amountHtml}</td>
        `;
        tbody.appendChild(tr);
      };

      // 1. Tarifa y Ahorro/Descuento (si existe)
      if (dtoSummary && dtoSummary.totalDiscountAmt > 0) {
        addCascadeRow('Importe tarifa', `${eur(dtoSummary.totalGross)} €`, 'tot-row-tariff');
        addCascadeRow('Ahorro · Descuento comercial aplicado', `−${eur(dtoSummary.totalDiscountAmt)} €`, 'tot-row-discount');
      }

      // 2. Subtotal Base imponible + Desglose de IVA / IGIC / IPSI
      if (rateBreakdowns.length <= 1) {
        const single = rateBreakdowns[0] || { numRate: safeDoc.ivaRate || 0, roundedBase: totalBruto, groupIvaAmt: totalIvaAmt };
        const zeroTag = single.numRate === 0 ? (isIsp ? ' · ISP' : ' · Exento') : '';
        addCascadeRow(`Subtotal (Base imponible)${zeroTag}`, `${eur(totalBruto)} €`, 'tot-row-base');
        if (!hideUnitVat || single.groupIvaAmt !== 0) {
          const taxTag = single.numRate === 0
            ? `${taxLabel} (0%${isIsp ? ' ISP' : ' Exento'})`
            : `${taxLabel} (${single.numRate}%)`;
          const sign = single.groupIvaAmt > 0 ? '+' : '';
          addCascadeRow(taxTag, `${sign}${eur(single.groupIvaAmt)} €`, 'tot-row-tax');
        }
      } else {
        addCascadeRow('Subtotal (Base imponible)', `${eur(totalBruto)} €`, 'tot-row-base');
        rateBreakdowns.forEach(b => {
          const zNote = b.numRate === 0 ? (isIsp ? ' (ISP)' : ' (Exento)') : '';
          addCascadeRow(`Base al ${b.numRate}%${zNote}`, `${eur(b.roundedBase)} €`, 'tot-row-sub');
          if (b.numRate !== 0 || !hideUnitVat) {
            const sign = b.groupIvaAmt > 0 ? '+' : '';
            addCascadeRow(`${taxLabel} (${b.numRate}%)`, `${sign}${eur(b.groupIvaAmt)} €`, 'tot-row-tax');
          }
        });
      }

      // 3. Líneas condicionales (solo si aplican)
      if (irpfRateVal > 0 || roundedIrpfAmt > 0) {
        addCascadeRow(`Retención IRPF (−${irpfRateVal}%)`, `−${eur(roundedIrpfAmt)} €`, 'tot-row-irpf');
      }
      if (roundedRecargoAmt > 0 || recargoRateVal > 0) {
        addCascadeRow(`Recargo de Equivalencia (+${recargoRateVal}%)`, `+${eur(roundedRecargoAmt)} €`, 'tot-row-re');
      }
      if (roundedReagpAmt > 0 || reagpRateVal > 0) {
        addCascadeRow(`Compensación REAGP (+${reagpRateVal}%)`, `+${eur(roundedReagpAmt)} €`, 'tot-row-reagp');
      }

      // 4. Caja Protagonista de Alto Contraste (TOTAL o PENDIENTE A PAGAR)
      const grandLabel = isPres ? 'TOTAL PRESUPUESTO' : (isAlb ? 'TOTAL ALBARÁN' : 'TOTAL FACTURA');
      if (pagadoCuentaVal > 0) {
        addCascadeRow(grandLabel, `${eur(finalTotal)} €`, 'tot-row-subtotal-bold');
        addCascadeRow('(-) Ya abonado a cuenta', `−${eur(pagadoCuentaVal)} €`, 'tot-row-paid');
        addCascadeRow('PENDIENTE A PAGAR', `${eur(effectivePayableTotal)} €`, 'row-gold tot-row-grand');
      } else {
        addCascadeRow(grandLabel, `${eur(finalTotal)} €`, 'row-gold tot-row-grand');
      }

      // 5. Anticipo para inicio (Presupuesto con pct > 0)
      if (isPres && pct > 0) {
        const anticipoImporte = Math.round(((finalTotal * (pct / 100)) + Number.EPSILON) * 100) / 100;
        addCascadeRow(`Anticipo para inicio (${pct}%)`, `${eur(anticipoImporte)} €`, 'tot-row-anticipo');
      }

      table.appendChild(tbody);
    }
  }

  // --- ZONA 4 (IZQUIERDA): TARJETA UNIFICADA DE PAGO (IBAN + BIZUM QR) ---
  window._lastPreviewedDocData = { ...safeDoc, finalTotal: effectivePayableTotal };

  const paymentCardEl = document.getElementById('doc-payment-card');
  const bancariosSectionEl = document.getElementById('bancarios');
  const bancariosValEl = document.getElementById('d-bancarios');
  const formattedIban = formatIbanDisplay(safeDoc.iban);
  const bankRows = [];
  if (formattedIban) bankRows.push(`<div class="bank-row bank-row--iban"><span class="bank-k">IBAN</span><span class="bank-v iban-formatted">${esc(formattedIban)}</span></div>`);
  if (safeDoc.banco && String(safeDoc.banco).trim()) bankRows.push(`<div class="bank-row"><span class="bank-k">Banco</span><span class="bank-v">${esc(safeDoc.banco)}</span></div>`);
  if (safeDoc.titular && String(safeDoc.titular).trim()) bankRows.push(`<div class="bank-row"><span class="bank-k">Titular</span><span class="bank-v">${esc(safeDoc.titular)}</span></div>`);
  if (safeDoc.swift && String(safeDoc.swift).trim()) bankRows.push(`<div class="bank-row"><span class="bank-k">BIC / SWIFT</span><span class="bank-v iban-formatted">${esc(safeDoc.swift)}</span></div>`);
  if (bankRows.length > 0 && safeDoc.num) {
    bankRows.push(`<div class="bank-row"><span class="bank-k">Concepto</span><span class="bank-v"><strong>${esc(safeDoc.num)}</strong></span></div>`);
  }
  const hasBankData = bankRows.length > 0 && !isAlb;
  if (bancariosValEl) bancariosValEl.innerHTML = bankRows.join('');
  if (bancariosSectionEl) bancariosSectionEl.style.display = hasBankData ? 'block' : 'none';

  // Bizum integrado dentro de la misma Tarjeta Unificada de Pago
  const bizumPill = document.getElementById('doc-bizum-pill');
  const effectiveBizumPhone = (safeDoc.bizumPhone !== undefined && String(safeDoc.bizumPhone).trim())
    ? String(safeDoc.bizumPhone).trim()
    : (prof.bizumPhone ? String(prof.bizumPhone).trim() : '');
  const isProfileBizumActive = Boolean(prof.bizumEnabled && effectiveBizumPhone);
  const effectiveBizumEnabled = safeDoc.bizumExplicitlyDisabled
    ? false
    : (safeDoc.bizumEnabled !== undefined ? Boolean(safeDoc.bizumEnabled || isProfileBizumActive) : isProfileBizumActive);
  const showBizum = Boolean(effectiveBizumEnabled && effectiveBizumPhone && !isAlb);

  const copyBizumBtn = document.getElementById('btn-preview-copy-bizum');
  if (copyBizumBtn) {
    copyBizumBtn.style.display = showBizum ? 'inline-flex' : 'none';
  }
  const unvaluedToolbarBtn = document.getElementById('modal-pdf-unvalued-btn');
  if (unvaluedToolbarBtn) {
    unvaluedToolbarBtn.style.display = isAlb ? 'inline-flex' : 'none';
    unvaluedToolbarBtn.classList.toggle('active', isUnvalued);
    unvaluedToolbarBtn.setAttribute('aria-pressed', isUnvalued ? 'true' : 'false');
  }

  if (bizumPill) {
    if (showBizum) {
      const cleanPhone = effectiveBizumPhone.trim();
      const qrPhone = cleanPhone.replace(/\s+/g, '');
      const amountToPay = (isPres && pct > 0)
        ? Math.round((finalTotal * (pct / 100) + Number.EPSILON) * 100) / 100
        : effectivePayableTotal;
      const conceptRef = (safeDoc.num || 'FACTURA').trim();
      const bizumTextEl = document.getElementById('doc-bizum-text');
      if (bizumTextEl) {
        const amountStr = amountToPay > 0 ? `<br/>Importe: <strong>${eur(amountToPay)} €</strong> · Concepto: <strong>${esc(conceptRef)}</strong>` : `<br/>Concepto: <strong>${esc(conceptRef)}</strong>`;
        bizumTextEl.innerHTML = `Tel. Bizum: <strong class="iban-formatted">${esc(cleanPhone)}</strong>${amountStr}`;
      }
      const bizumQrEl = document.getElementById('doc-bizum-qr');
      if (bizumQrEl) {
        bizumQrEl.innerHTML = '';
        const bizumPayload = amountToPay > 0
          ? `BIZUM:${qrPhone}?amount=${amountToPay.toFixed(2)}&concept=${encodeURIComponent(conceptRef)}`
          : `BIZUM:${qrPhone}?concept=${encodeURIComponent(conceptRef)}`;
        if (typeof QRCode !== 'undefined') {
          new QRCode(bizumQrEl, {
            text: bizumPayload,
            width: 56,
            height: 56,
            colorDark: '#0f172a',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.M
          });
          convertQrCanvasToImg(bizumQrEl, 56);
        }
      }
      bizumPill.style.display = 'flex';
      bizumPill.classList.toggle('has-bank-above', hasBankData);
    } else {
      bizumPill.style.display = 'none';
    }
  }

  if (paymentCardEl) {
    paymentCardEl.style.display = (!isAlb && (hasBankData || showBizum)) ? 'block' : 'none';
  }

  // --- BLOQUE DE FIRMA / CONFORMIDAD (Protagonista en Albarán; opcional en Presupuesto/Factura) ---
  const sigBlockEl = document.getElementById('doc-signature-block');
  if (sigBlockEl) {
    const hasTouchSig = Boolean(safeDoc.signatureData && String(safeDoc.signatureData).startsWith('data:image'));
    const sigSettingChecked = document.getElementById('pdf-setting-signature')?.checked || (localStorage.getItem('pdf_setting_signature') === 'true');
    if (isAlb) {
      sigBlockEl.style.display = 'block';
      sigBlockEl.innerHTML = `
        <div class="doc-conformity-box doc-conformity-box--albaran">
          <div class="doc-conformity-head">RECEPCIÓN Y CONFORMIDAD DE ENTREGA</div>
          <div class="doc-conformity-cols">
            <div class="doc-sig-pane">
              <div class="doc-sig-label">Entregado por (Emisor)</div>
              <div class="doc-sig-space"></div>
              <div class="doc-sig-meta">${esc(prof.emisorName || 'Firma y sello')}</div>
            </div>
            <div class="doc-sig-pane doc-sig-pane--receptor">
              <div class="doc-sig-label">Recibido y conforme (Cliente / Receptor)</div>
              ${hasTouchSig
                ? `<div class="doc-sig-img-wrap"><img src="${safeDoc.signatureData}" alt="Firma Cliente" /></div>`
                : '<div class="doc-sig-space doc-sig-space--tall"></div>'}
              <div class="doc-sig-fields">
                <span><strong>Nombre:</strong> ${esc(safeDoc.signerName || '_______________________')}</span>
                <span><strong>NIF / DNI:</strong> ${esc(safeDoc.signerNif || '_____________')}</span>
                <span><strong>Fecha:</strong> ${esc(safeDoc.fecha || '___ / ___ / 202_')}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (hasTouchSig || sigSettingChecked) {
      sigBlockEl.style.display = 'block';
      const signerMeta = [
        safeDoc.signerName ? `Firmante: ${esc(safeDoc.signerName)}` : '',
        safeDoc.signerNif ? `NIF/DNI: ${esc(safeDoc.signerNif)}` : '',
        safeDoc.fecha ? `Fecha: ${esc(safeDoc.fecha)}` : ''
      ].filter(Boolean).join(' · ');
      sigBlockEl.innerHTML = `
        <div class="doc-conformity-box">
          <div class="doc-conformity-head">${isPres ? 'ACEPTACIÓN DEL PRESUPUESTO' : 'CONFORMIDAD Y FIRMA'}</div>
          <div class="doc-conformity-cols">
            <div class="doc-sig-pane">
              <div class="doc-sig-label">Firma y Sello Emisor</div>
              <div class="doc-sig-space"></div>
              <div class="doc-sig-meta">${esc(prof.emisorName || '')}</div>
            </div>
            <div class="doc-sig-pane doc-sig-pane--receptor">
              <div class="doc-sig-label">Conforme Cliente</div>
              ${hasTouchSig
                ? `<div class="doc-sig-img-wrap"><img src="${safeDoc.signatureData}" alt="Firma Cliente" /></div>`
                : '<div class="doc-sig-space"></div>'}
              <div class="doc-sig-meta">${signerMeta || 'Nombre, NIF y Fecha: ___ / ___ / 202_'}</div>
            </div>
          </div>
        </div>
      `;
    } else {
      sigBlockEl.style.display = 'none';
      sigBlockEl.innerHTML = '';
    }
  }

  // --- CONDICIONES Y CLÁUSULAS LEGALES AUTOMÁTICAS (Art. 6.1.j RD 1619/2012) ---
  let autoLegalClause = '';
  if (isFact) {
    if (hasZeroVat) {
      if (safeDoc.exencionIvaMotivo) {
        autoLegalClause = safeDoc.exencionIvaMotivo;
      } else if (safeDoc.exencionIvaKey && typeof JurisdictionEngine !== 'undefined') {
        autoLegalClause = JurisdictionEngine.getVatExemptionClause(safeDoc.exencionIvaKey, safeDoc.exencionIvaCustomText);
      }
      if (!autoLegalClause && typeof JurisdictionEngine !== 'undefined') {
        const txRule = JurisdictionEngine.resolveTransactionTaxRule(prof, {
          dni: safeDoc.dni,
          nif: safeDoc.dni,
          direccion: safeDoc.direccion
        });
        if (txRule && txRule.legalClause) autoLegalClause = txRule.legalClause;
      }
      if (!autoLegalClause) {
        autoLegalClause = 'Operación exenta de IVA en virtud de la Ley 37/1992 del Impuesto sobre el Valor Añadido.';
      }
    } else if (typeof JurisdictionEngine !== 'undefined') {
      const txRule = JurisdictionEngine.resolveTransactionTaxRule(prof, {
        dni: safeDoc.dni,
        nif: safeDoc.dni,
        direccion: safeDoc.direccion
      });
      if (txRule && txRule.legalClause) autoLegalClause = txRule.legalClause;
    }
  }

  let finalConds = safeDoc.conds || '';
  if (isArt80) {
    const art80Clause = `Factura rectificativa emitida al amparo del Art. 80.Cuatro de la Ley 37/1992 del IVA para la modificación de la base imponible por crédito incobrable correspondiente a la Factura original Nº ${esc(safeDoc.rectifiedInvoice || '')} de fecha ${esc(safeDoc.rectifiedDate || '')}.`;
    if (!finalConds.includes('80.Cuatro')) {
      finalConds = (finalConds ? (finalConds + '<br>') : '') + `<div class="doc-legal-callout doc-legal-callout--danger"><strong>Cláusula Legal Preceptiva:</strong> ${art80Clause}</div>`;
    }
  } else if (autoLegalClause && !finalConds.includes(autoLegalClause)) {
    finalConds = (finalConds ? (finalConds + '<br>') : '') + `<div class="doc-legal-callout"><strong>Mención legal:</strong> ${esc(autoLegalClause)}</div>`;
  }

  const condEl = document.getElementById('conditions-text');
  if (condEl) {
    if (isPres && pct > 0) {
      const advPrefixRaw = typeof t === 'function' ? t('doc_advance_text') : 'Se requiere un anticipo del ';
      const advPrefix = advPrefixRaw.endsWith(' ') ? advPrefixRaw : (advPrefixRaw + ' ');
      const first = `${advPrefix}${pct}${typeof t === 'function' ? t('doc_advance_text2') : '% para iniciar los trabajos.'}`;
      const rest = finalConds.startsWith(first) ? finalConds.slice(first.length).trim() : finalConds;
      condEl.innerHTML = `<div class="doc-cond-title">CONDICIONES</div><div><strong>${esc(first)}</strong>${rest ? ' ' + rest : ''}</div>`;
      condEl.style.display = 'block';
    } else if (finalConds && String(finalConds).trim()) {
      condEl.innerHTML = `<div class="doc-cond-title">CONDICIONES</div><div>${finalConds}</div>`;
      condEl.style.display = 'block';
    } else {
      condEl.innerHTML = '';
      condEl.style.display = 'none';
    }
  }

  // --- PIE SILENCIOSO (RGPD + MERCANTIL) ---
  const rgpdEl = document.getElementById('rgpd-text');
  if (rgpdEl) {
    let rgpdFinal = '';
    if (prof.rgpdType === 'custom') {
      rgpdFinal = prof.rgpdText || '';
    } else {
      rgpdFinal = typeof t === 'function' ? t('doc_rgpd_boilerplate') : '';
      if (mercTextStr) rgpdFinal += (rgpdFinal ? ' ' : '') + mercTextStr;
    }
    rgpdEl.textContent = rgpdFinal;
  }

  // --- SELLO DE INTEGRIDAD COMPACTO VERI*FACTU / SIF (SOLO FACTURAS) ---
  const sifContainer = document.getElementById('sif-compliance-container');
  if (sifContainer) {
    if (isFact) {
      sifContainer.style.display = 'flex';

      const fullHash = String(safeDoc.hash || '').trim();
      const fullPrev = String(safeDoc.prevHash || '').trim();
      const hashEl = document.getElementById('sif-doc-hash');
      const prevHashEl = document.getElementById('sif-prev-hash');
      if (hashEl) {
        hashEl.setAttribute('data-full-hash', fullHash);
        hashEl.textContent = fullHash
          ? `${formatShortSifHash(fullHash)} · ${fullPrev ? 'Encadenada' : 'Génesis'}`
          : 'Pendiente de sellado';
      }
      if (prevHashEl) {
        prevHashEl.setAttribute('data-full-hash', fullPrev);
        prevHashEl.textContent = fullPrev ? `Ant.: ${formatShortSifHash(fullPrev)}` : 'Inicio de cadena SIF';
      }

      const nifEmisor = (prof.emisorNif || '').trim().toUpperCase();
      const numFactura = (safeDoc.num || '').trim();
      const fechaFactura = (safeDoc.fecha || '').trim();
      const totalFactura = finalTotal;
      const hashPrefix = fullHash.substring(0, 16);
      const qrPayload = typeof getAEATQrUrl === 'function'
        ? getAEATQrUrl({ ...safeDoc, total: totalFactura }, prof)
        : `AUTOGEST-SHA256|NIF:${nifEmisor}|NUM:${numFactura}|FECHA:${fechaFactura}|TOTAL:${parseFloat(totalFactura).toFixed(2)}|HASH:${hashPrefix}`;

      const qrWrap = document.getElementById('sif-qr-wrap');
      if (qrWrap) {
        qrWrap.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
          new QRCode(qrWrap, {
            text: qrPayload,
            width: 64,
            height: 64,
            colorDark: '#0f172a',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.M
          });
          convertQrCanvasToImg(qrWrap, 64);
        }
      }
    } else {
      sifContainer.style.display = 'none';
      const qrWrap = document.getElementById('sif-qr-wrap');
      if (qrWrap) qrWrap.innerHTML = '';
    }
  }

  // --- COLOFÓN PLAN GRATUITO VS MARCA BLANCA PRO ---
  const whiteLabel = isWhiteLabelPdfActive(prof);
  const colophonEl = document.getElementById('doc-colophon');
  if (colophonEl) {
    const brandSpan = colophonEl.querySelector('.doc-colophon-brand');
    const pageSpan = document.getElementById('doc-page-indicator');
    if (brandSpan) brandSpan.style.display = whiteLabel ? 'none' : 'inline';
    if (pageSpan) pageSpan.textContent = '';
    colophonEl.style.display = whiteLabel ? 'none' : 'flex';
  }

  // --- Two-Pass AutoFit Scale Execution (opt-in; defaults to false) ---
  const density = localStorage.getItem('pdf_setting_density') || prof.pdfDensity || 'normal';
  const afChecked = document.getElementById('pdf-setting-autofit')?.checked !== undefined
    ? document.getElementById('pdf-setting-autofit').checked
    : (localStorage.getItem('pdf_setting_autofit') === 'true');
  applyAutoFitScale(docEl, density, afChecked);
}

function getPDFFilename(docData) {
  const prefix = docData.type === 'presupuesto' ? 'P' : (docData.type === 'albaran' ? 'A' : 'F');
  const num = docData.num || 'Borrador';
  
  // Limpiar y formatear nombres de cliente y emisor en mayúsculas
  const clientName = (docData.cliente || 'SIN_CLIENTE')
    .replace(/[^a-z0-9]+/gi, '-')
    .toUpperCase()
    .replace(/^-|-$/g, '');
    
  const prof = getProfile();
  const userName = (prof.emisorName || 'AUTOGEST')
    .replace(/[^a-z0-9]+/gi, '-')
    .toUpperCase()
    .replace(/^-|-$/g, '');
    
  // Formatear la fecha Dia-Mes-Año con guiones para evitar barras de directorio prohibidas en el SO
  let cleanDate = (docData.fecha || '')
    .trim()
    .replace(/\//g, '-')
    .replace(/[^a-z0-9\-]+/gi, '')
    .replace(/^-|-$/g, '');
    
  if (!cleanDate) {
    const today = new Date();
    cleanDate = String(today.getDate()).padStart(2, '0') + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + today.getFullYear();
  }
  
  return `${prefix}${num}-${clientName}-${userName}-${cleanDate}.pdf`;
}

// --- Real A4 Block-Level Pagination Engine (794 x 1123 px, Zero Sliced Rows) ---

function stripDuplicateIds(rootEl) {
  if (!rootEl) return rootEl;
  if (rootEl.removeAttribute && rootEl.id) rootEl.removeAttribute('id');
  rootEl.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
  return rootEl;
}

function copyDocInlineVars(sourceEl, targetEl) {
  if (!sourceEl || !targetEl) return;
  for (let i = 0; i < sourceEl.style.length; i++) {
    const prop = sourceEl.style[i];
    if (prop && prop.startsWith('--pdf-')) {
      targetEl.style.setProperty(prop, sourceEl.style.getPropertyValue(prop));
    }
  }
}

function createContinuationHeaderEl(sourceDocEl, docData, prof) {
  const header = document.createElement('div');
  header.className = 'doc-continuation-header';
  const titleTxt = sourceDocEl.querySelector('#doc-title')?.textContent || 'DOCUMENTO';
  const numTxt = docData.num || sourceDocEl.querySelector('#d-num')?.textContent || '—';
  const clientTxt = docData.cliente || sourceDocEl.querySelector('#d-cliente')?.textContent || '—';
  const dateTxt = docData.fecha || sourceDocEl.querySelector('#d-fecha')?.textContent || '';
  const logoEl = sourceDocEl.querySelector('#doc-logo');
  const docLeft = sourceDocEl.querySelector('#doc-left');
  const showLogo = Boolean(logoEl && logoEl.src && logoEl.style.display !== 'none' && (!docLeft || !docLeft.classList.contains('logo-hidden')));
  header.innerHTML = `
    <div class="doc-cont-left">
      ${showLogo ? `<img class="doc-cont-logo" src="${logoEl.src}" alt="Logo" />` : ''}
      <div>
        <div class="doc-cont-title">${esc(titleTxt)} <span class="doc-cont-num">Nº ${esc(numTxt)}</span></div>
        <div class="doc-cont-issuer">${esc(prof.emisorName || '')}</div>
      </div>
    </div>
    <div class="doc-cont-right">
      <div class="doc-cont-client">${esc(clientTxt)}</div>
      ${dateTxt ? `<div class="doc-cont-date">${esc(dateTxt)}</div>` : ''}
    </div>
  `;
  return header;
}

function createCarryBannerEl(kind, amount, isUnvalued) {
  const banner = document.createElement('div');
  banner.className = `doc-carry-banner doc-carry-${kind}`;
  if (isUnvalued) {
    banner.innerHTML = kind === 'out'
      ? `<span>Continúa en la página siguiente...</span><span>Entrega parcial</span>`
      : `<span>Continuación de albarán · Página anterior</span><span></span>`;
  } else {
    const label = kind === 'out' ? 'Suma y sigue (Base acumulada)...' : 'Suma anterior (Base acumulada)...';
    banner.innerHTML = `<span>${label}</span><strong>${eur(amount)} €</strong>`;
  }
  return banner;
}

function createPageColophonEl(pageNum, totalPages, whiteLabel) {
  const bar = document.createElement('div');
  bar.className = 'doc-colophon doc-page-colophon';
  const brandHtml = whiteLabel
    ? '<span class="doc-colophon-spacer"></span>'
    : '<span class="doc-colophon-brand">Emitido con AUTOGEST · Gestión Fiscal Local-First</span>';
  const pageHtml = totalPages > 1
    ? `<span class="doc-colophon-page">Página ${pageNum} de ${totalPages}</span>`
    : '<span class="doc-colophon-page"></span>';
  bar.innerHTML = `${brandHtml}${pageHtml}`;
  if (whiteLabel && totalPages <= 1) {
    bar.style.display = 'none';
  }
  return bar;
}

function paginateDocIntoA4Sheets(sourceDocEl, docData) {
  const safeDoc = docData || {};
  const prof = (typeof getProfile === 'function' ? getProfile() : {}) || {};
  const whiteLabel = isWhiteLabelPdfActive(prof);
  const isUnvalued = safeDoc.type === 'albaran' && isAlbaranUnvaluedActive(safeDoc);
  const isLetterhead = sourceDocEl.classList.contains('tpl-letterhead');

  const stage = document.createElement('div');
  stage.id = 'doc-pagination-stage';
  stage.className = 'doc-pagination-stage';
  document.body.appendChild(stage);

  const cleanup = () => {
    if (stage && stage.parentNode) stage.parentNode.removeChild(stage);
  };

  // Detect atomic items & container template from #d-partidas-list
  const srcList = sourceDocEl.querySelector('#d-partidas-list');
  const srcTable = srcList ? srcList.querySelector('table') : null;
  const srcWrap = !srcTable && srcList ? srcList.firstElementChild : null;

  const isTableMode = Boolean(srcTable && srcTable.querySelector('tbody'));
  const tableClass = srcTable ? srcTable.className : '';
  const theadHtml = (srcTable && srcTable.querySelector('thead')) ? srcTable.querySelector('thead').outerHTML : '';
  const wrapClass = srcWrap ? srcWrap.className : 'items-list-wrap';
  const atomicItems = isTableMode
    ? Array.from(srcTable.querySelector('tbody').children)
    : (srcWrap ? Array.from(srcWrap.children) : []);

  const srcClosing = sourceDocEl.querySelector('#doc-closing-block');
  const buildCleanClosingClone = () => {
    if (!srcClosing) return null;
    const clone = srcClosing.cloneNode(true);
    const innerColophon = clone.querySelector('#doc-colophon, .doc-colophon');
    if (innerColophon && innerColophon.parentNode) innerColophon.parentNode.removeChild(innerColophon);
    return stripDuplicateIds(clone);
  };

  const makePageShell = (isContinuation, carryInAmt) => {
    const page = document.createElement('div');
    page.className = `${sourceDocEl.className} doc-a4-page${isContinuation ? ' doc-a4-page--cont' : ' doc-a4-page--first'}`;
    copyDocInlineVars(sourceDocEl, page);
    page.style.width = `${PDF_A4_WIDTH_PX}px`;
    page.style.height = 'auto';
    page.style.minHeight = '0';

    if (!isContinuation) {
      const hdr = sourceDocEl.querySelector('#doc-header');
      const hr = sourceDocEl.querySelector('.hr-thick');
      const zoneClient = sourceDocEl.querySelector('#doc-zone-client');
      if (hdr) page.appendChild(stripDuplicateIds(hdr.cloneNode(true)));
      if (hr) page.appendChild(hr.cloneNode(true));
      if (zoneClient) page.appendChild(stripDuplicateIds(zoneClient.cloneNode(true)));
    } else {
      if (isLetterhead) {
        const rail = document.createElement('div');
        rail.className = 'doc-letterhead-cont-rail';
        rail.innerHTML = `<div class="doc-lh-cont-name">${esc(prof.emisorName || '')}</div>${prof.emisorNif ? `<div class="doc-lh-cont-nif">NIF: ${esc(prof.emisorNif)}</div>` : ''}`;
        page.appendChild(rail);
      }
      page.appendChild(createContinuationHeaderEl(sourceDocEl, safeDoc, prof));
      page.appendChild(createCarryBannerEl('in', carryInAmt, isUnvalued));
    }

    const bodyZone = document.createElement('div');
    bodyZone.className = 'doc-zone-body';
    if (!isContinuation) {
      const titleNode = sourceDocEl.querySelector('#doc-concepto-title');
      if (titleNode && titleNode.style.display !== 'none') {
        bodyZone.appendChild(stripDuplicateIds(titleNode.cloneNode(true)));
      }
    }
    const conceptoWrap = document.createElement('div');
    conceptoWrap.className = 'doc-concepto-wrap';
    if (!isContinuation) {
      const fotoWrap = sourceDocEl.querySelector('#doc-foto-wrap');
      if (fotoWrap && fotoWrap.style.display !== 'none') {
        conceptoWrap.appendChild(stripDuplicateIds(fotoWrap.cloneNode(true)));
      }
    }
    const partidasCol = document.createElement('div');
    partidasCol.className = 'doc-partidas';

    let itemsHost;
    if (isTableMode) {
      const tbl = document.createElement('table');
      tbl.className = tableClass;
      if (theadHtml) tbl.innerHTML = theadHtml;
      itemsHost = document.createElement('tbody');
      tbl.appendChild(itemsHost);
      partidasCol.appendChild(tbl);
    } else {
      itemsHost = document.createElement('div');
      itemsHost.className = wrapClass;
      partidasCol.appendChild(itemsHost);
    }

    conceptoWrap.appendChild(partidasCol);
    bodyZone.appendChild(conceptoWrap);
    page.appendChild(bodyZone);
    stage.appendChild(page);
    return { page, bodyZone, itemsHost, itemCount: 0, carryOutAmt: null };
  };

  // Reserves inside 1123px A4 canvas so carry banner + colophon never clip
  const CONT_RESERVE_PX = 62;
  const FINAL_RESERVE_PX = whiteLabel ? 26 : 34;

  const pagesMeta = [];
  let runningNet = 0;
  let current = makePageShell(false, 0);
  pagesMeta.push(current);

  const parseItemNet = (el) => {
    const v = parseFloat(el && el.dataset ? el.dataset.itemNet : '0');
    return isNaN(v) ? 0 : v;
  };

  for (let i = 0; i < atomicItems.length; i++) {
    const itemClone = stripDuplicateIds(atomicItems[i].cloneNode(true));
    const itemNet = parseItemNet(atomicItems[i]);
    current.itemsHost.appendChild(itemClone);
    current.itemCount += 1;

    const fitsOnPage = current.page.scrollHeight <= (PDF_A4_HEIGHT_PX - CONT_RESERVE_PX);
    if (!fitsOnPage && current.itemCount > 1) {
      // Pop overflowing item
      current.itemsHost.removeChild(itemClone);
      current.itemCount -= 1;

      // Prevent orphaned chapter header row at the very bottom of a page
      const poppedForNext = [];
      const prevEl = current.itemsHost.lastElementChild;
      if (prevEl && prevEl.dataset && prevEl.dataset.isParentHeader === 'true' && current.itemCount > 1) {
        current.itemsHost.removeChild(prevEl);
        current.itemCount -= 1;
        poppedForNext.push(prevEl);
      }
      poppedForNext.push(itemClone);

      const carryRounded = Math.round((runningNet + Number.EPSILON) * 100) / 100;
      current.carryOutAmt = carryRounded;
      current.page.appendChild(createCarryBannerEl('out', carryRounded, isUnvalued));

      // Open continuation page and place popped item(s)
      current = makePageShell(true, carryRounded);
      pagesMeta.push(current);
      poppedForNext.forEach(node => {
        current.itemsHost.appendChild(node);
        current.itemCount += 1;
      });
    }

    runningNet = Math.round((runningNet + itemNet + Number.EPSILON) * 100) / 100;
  }

  // Place unbreakable Zone 4 Closing Block (Payment + Totals + Signature + Footer + VeriFactu)
  const closingClone = buildCleanClosingClone();
  if (closingClone) {
    current.page.appendChild(closingClone);
    const fitsWithClosing = current.page.scrollHeight <= (PDF_A4_HEIGHT_PX - FINAL_RESERVE_PX);
    if (!fitsWithClosing && current.itemCount > 0) {
      current.page.removeChild(closingClone);
      const carryRounded = Math.round((runningNet + Number.EPSILON) * 100) / 100;
      current.carryOutAmt = carryRounded;
      current.page.appendChild(createCarryBannerEl('out', carryRounded, isUnvalued));

      // New final page exclusively for Closing Block (no empty items table)
      const finalPage = document.createElement('div');
      finalPage.className = `${sourceDocEl.className} doc-a4-page doc-a4-page--cont doc-a4-page--closing-only`;
      copyDocInlineVars(sourceDocEl, finalPage);
      finalPage.style.width = `${PDF_A4_WIDTH_PX}px`;
      finalPage.style.height = 'auto';
      finalPage.style.minHeight = '0';
      if (isLetterhead) {
        const rail = document.createElement('div');
        rail.className = 'doc-letterhead-cont-rail';
        rail.innerHTML = `<div class="doc-lh-cont-name">${esc(prof.emisorName || '')}</div>${prof.emisorNif ? `<div class="doc-lh-cont-nif">NIF: ${esc(prof.emisorNif)}</div>` : ''}`;
        finalPage.appendChild(rail);
      }
      finalPage.appendChild(createContinuationHeaderEl(sourceDocEl, safeDoc, prof));
      finalPage.appendChild(createCarryBannerEl('in', carryRounded, isUnvalued));
      finalPage.appendChild(closingClone);
      stage.appendChild(finalPage);
      current = { page: finalPage, bodyZone: null, itemsHost: null, itemCount: 0, carryOutAmt: null };
      pagesMeta.push(current);
    }
  }

  // Stamp exact page numbers + colophon on EVERY sheet and lock exact A4 height (794 x 1123 px)
  const totalPages = pagesMeta.length;
  pagesMeta.forEach((meta, idx) => {
    meta.page.dataset.pageNum = String(idx + 1);
    meta.page.dataset.totalPages = String(totalPages);
    meta.page.appendChild(createPageColophonEl(idx + 1, totalPages, whiteLabel));
    meta.page.style.height = `${PDF_A4_HEIGHT_PX}px`;
    meta.page.style.minHeight = `${PDF_A4_HEIGHT_PX}px`;
    meta.page.style.overflow = 'hidden';
  });

  return {
    stage,
    pages: pagesMeta.map(m => m.page),
    pageCount: totalPages,
    cleanup
  };
}

if (typeof window !== 'undefined') {
  window.paginateDocIntoA4Sheets = paginateDocIntoA4Sheets;
}

async function renderPaginatedDocCanvases(docData) {
  buildDoc(docData);
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 150))]);
    } catch (e) {}
  }
  await new Promise(r => setTimeout(r, 120));

  const docEl = document.getElementById('doc');
  const paginated = paginateDocIntoA4Sheets(docEl, docData);
  const canvases = [];
  try {
    for (let i = 0; i < paginated.pages.length; i++) {
      const pageEl = paginated.pages[i];
      const canvas = await html2canvas(pageEl, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: PDF_A4_WIDTH_PX,
        height: PDF_A4_HEIGHT_PX,
        windowWidth: PDF_A4_WIDTH_PX,
        windowHeight: PDF_A4_HEIGHT_PX
      });
      canvases.push(canvas);
    }
  } finally {
    paginated.cleanup();
  }
  return { canvases, pageCount: canvases.length };
}

function renderPreviewModalFromCanvases(canvases, docData) {
  const stackEl = document.getElementById('preview-pages-stack');
  const firstImg = document.getElementById('preview-img');
  const totalPages = canvases.length;

  if (stackEl) {
    // Remove any previously injected multi-page wrappers while keeping #preview-img intact
    Array.from(stackEl.querySelectorAll('.preview-page-card, .preview-page-badge')).forEach(el => el.remove());

    if (totalPages === 1) {
      const imgData = canvases[0].toDataURL('image/jpeg', 0.95);
      if (firstImg) {
        firstImg.src = imgData;
        firstImg.style.display = 'block';
        if (firstImg.parentNode !== stackEl) stackEl.appendChild(firstImg);
      }
    } else if (totalPages > 1) {
      canvases.forEach((canvas, idx) => {
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const card = document.createElement('div');
        card.className = 'preview-page-card';
        const badge = document.createElement('div');
        badge.className = 'preview-page-badge';
        badge.textContent = `Página ${idx + 1} de ${totalPages}`;
        card.appendChild(badge);
        if (idx === 0 && firstImg) {
          firstImg.src = imgData;
          firstImg.style.display = 'block';
          card.appendChild(firstImg);
        } else {
          const img = document.createElement('img');
          img.className = 'preview-a4-sheet-img';
          img.alt = `Vista previa página ${idx + 1}`;
          img.src = imgData;
          card.appendChild(img);
        }
        stackEl.appendChild(card);
      });
    }
  } else if (firstImg && canvases[0]) {
    firstImg.src = canvases[0].toDataURL('image/jpeg', 0.95);
  }

  const unvalBtn = document.getElementById('modal-pdf-unvalued-btn');
  if (unvalBtn) {
    const isAlb = docData && docData.type === 'albaran';
    unvalBtn.style.display = isAlb ? 'inline-flex' : 'none';
    if (isAlb) {
      const active = isAlbaranUnvaluedActive(docData);
      unvalBtn.classList.toggle('active', active);
      unvalBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  const modal = document.getElementById('modal-preview');
  if (modal) modal.style.display = 'flex';
}

// --- PDF Vectorial Engine (Paginated A4 Sheets -> jsPDF) ---
async function renderAndGetPDFBlob(docData) {
  const { canvases } = await renderPaginatedDocCanvases(docData);

  let MyjsPDF = window.jsPDF;
  if (!MyjsPDF && window.jspdf) MyjsPDF = window.jspdf.jsPDF;
  if (!MyjsPDF && window.html2pdf) MyjsPDF = window.html2pdf.jsPDF;

  if (!MyjsPDF) {
    throw new Error('Librería jsPDF no encontrada en el navegador.');
  }

  const pdf = new MyjsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  canvases.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL('image/jpeg', 0.96);
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
  });

  return pdf.output('blob');
}

async function downloadOrSharePDFBlob(pdfBlob, filename) {
  // 1. Intentar usar Capacitor Nativo si estamos en App
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem && window.Capacitor.Plugins.Share) {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(pdfBlob);
      reader.onloadend = async function() {
        try {
          const base64data = reader.result.split(',')[1];
          const Filesystem = window.Capacitor.Plugins.Filesystem;
          const Share = window.Capacitor.Plugins.Share;
          
          const savedFile = await Filesystem.writeFile({
            path: filename,
            data: base64data,
            directory: 'CACHE'
          });
          
          await Share.share({
            title: filename,
            text: 'Aquí tienes tu documento',
            url: savedFile.uri,
            dialogTitle: 'Guardar o Compartir PDF'
          });
        } catch (e) {
          console.error("Error al compartir en nativo:", e);
          alert('Error al compartir o guardar el PDF: ' + (e.message || e.toString()));
        }
      };
      return; 
    } catch (err) {
      console.error("Error inicializando descarga nativa:", err);
    }
  }

  // 2. Flujo Web (Escritorio o Navegador PWA)
  let shared = false;
  try {
    if (navigator.share && navigator.canShare) {
      const file = new File([pdfBlob], filename, {type: 'application/pdf'});
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: filename, text: `Adjunto documento: ${filename}` });
        shared = true;
      }
    }
  } catch (e) {
    console.error("Error en Web Share API:", e);
  }
  
  if (!shared) {
    downloadBlob(pdfBlob, filename);
  }
}

// --- Direct PDF Export (From History) ---
async function exportPDFDirectly(id) {
  const btn = document.querySelector(`.btn-pdf-direct-${id}`);
  const originalHtml = btn ? btn.innerHTML : ' PDF';
  if (btn) { btn.innerHTML = '...'; btn.disabled = true; }
  
  try {
    const docData = await getFromDB(id);
    if (!docData) throw new Error("Documento no encontrado");
    
    const pdfBlob = await renderAndGetPDFBlob(docData);
    const filename = getPDFFilename(docData);
    
    await downloadOrSharePDFBlob(pdfBlob, filename);
  } catch(e) {
    alert('Error al generar el PDF: ' + (e.message || e.toString()));
    console.error(e);
  } finally {
    if (btn) { btn.innerHTML = originalHtml; btn.disabled = false; }
  }
}

async function previewPDFDirectly(id, opts = {}) {
  window._previewDocSource = 'history';
  const btn = document.querySelector(`.btn-preview-direct-${id}`);
  const originalHtml = btn ? btn.innerHTML : ' Ver';
  if (btn) { btn.innerHTML = '...'; btn.disabled = true; }

  try {
    const docData = await getFromDB(id);
    if (!docData) throw new Error('Documento no encontrado');
    const previewDoc = { ...docData };
    if (previewDoc.type === 'albaran' && opts && opts.forceUnvaluedOverride !== undefined) {
      previewDoc.albaranSinValorar = Boolean(opts.forceUnvaluedOverride);
      previewDoc._forceAlbaranUnvalued = Boolean(opts.forceUnvaluedOverride);
    }

    const { canvases } = await renderPaginatedDocCanvases(previewDoc);
    renderPreviewModalFromCanvases(canvases, previewDoc);
  } catch (e) {
    alert('Error al generar la vista previa: ' + (e.message || e.toString()));
    console.error(e);
  } finally {
    if (btn) {
      btn.innerHTML = originalHtml;
      btn.disabled = false;
    }
  }
}

async function generateEditorPDF() {
  const btn = document.querySelector('.export-actions .btn-fact:nth-child(2)');
  const originalHtml = btn ? btn.innerHTML : ' DESCARGAR PDF';
  if (btn) {
    btn.innerHTML = '<span class="btn-icon"></span> GENERANDO...';
    btn.disabled = true;
  }
  try {
    const docData = gatherDocData(currentDocMode);
    const pdfBlob = await renderAndGetPDFBlob(docData);
    const filename = getPDFFilename(docData);
    await downloadOrSharePDFBlob(pdfBlob, filename);
  } catch (e) {
    alert('Error al generar el PDF: ' + (e.message || e.toString()));
    console.error(e);
  } finally {
    if (btn) {
      btn.innerHTML = originalHtml;
      btn.disabled = false;
    }
  }
}

// --- Preview PDF (Paginated A4 Stack) ---
async function previewPDF() {
  window._previewDocSource = 'editor';
  const docData = gatherDocData(currentDocMode);
  const btn = document.querySelector('#tab-resumen .export-actions .btn-fact');
  const originalHtml = btn ? btn.innerHTML : '';
  try {
    if (btn) {
      btn.innerHTML = '<span class="btn-icon"><svg class="ag-icon ag-icon-xs"><use href="#ag-icon-refresh"/></svg></span> GENERANDO...';
      btn.disabled = true;
    }

    const { canvases } = await renderPaginatedDocCanvases(docData);
    renderPreviewModalFromCanvases(canvases, docData);
  } catch (e) {
    alert('Error al generar la vista previa: ' + (e.message || e.toString()));
    console.error(e);
  } finally {
    if (btn && originalHtml) {
      btn.innerHTML = originalHtml;
      btn.disabled = false;
    }
  }
}

function closePreview() {
  const modal = document.getElementById('modal-preview');
  if (modal) modal.style.display = 'none';
  const stackEl = document.getElementById('preview-pages-stack');
  const firstImg = document.getElementById('preview-img');
  if (firstImg) firstImg.src = '';
  if (stackEl) {
    if (firstImg && firstImg.parentNode !== stackEl) stackEl.appendChild(firstImg);
    Array.from(stackEl.querySelectorAll('.preview-page-card, .preview-page-badge')).forEach(el => el.remove());
  }
}

async function copyBizumPaymentData(customDoc) {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const doc = customDoc || window._lastPreviewedDocData || (typeof gatherDocData === 'function' ? gatherDocData(currentDocMode) : {});
  const phone = (doc && doc.bizumPhone ? String(doc.bizumPhone) : (prof.bizumPhone || '')).trim();
  if (!phone) {
    if (typeof showToast === 'function') showToast('Configura primero tu teléfono Bizum en Ajustes > Datos Bancarios o en el editor');
    return '';
  }
  const amount = doc && (doc.finalTotal !== undefined ? doc.finalTotal : doc.total) || 0;
  const concept = (doc && doc.num) ? doc.num : 'FACTURA';
  const textToCopy = `📱 Pago instantáneo por Bizum\nTeléfono: ${phone}\nImporte: ${typeof eur === 'function' ? eur(amount) : Number(amount).toFixed(2)} €\nConcepto: ${concept}`;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(textToCopy);
    }
  } catch (e) {}
  if (typeof showToast === 'function') {
    showToast(`📱 Datos de pago Bizum copiados (${phone} · ${typeof eur === 'function' ? eur(amount) : Number(amount).toFixed(2)} €)`);
  }
  return textToCopy;
}
window.copyBizumPaymentData = copyBizumPaymentData;

// --- Fiscal View Logic ---
let currentFiscalPeriod = 'mes';









// --- Generate PDF & Save ---
async function generateAndSave(mode) {
  const btnId = mode === 'presupuesto' ? 'btn-pres' : (mode === 'albaran' ? 'btn-alb' : 'btn-fact');
  const btn = document.getElementById(btnId);
  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.innerHTML = `<span class="btn-icon"></span> GUARDANDO Y GENERANDO...`;
    btn.disabled = true;
  }

  try {
    const docData = gatherDocData(mode);
    if (mode === 'factura' && typeof checkLey112021CashWarning === 'function') {
      const prof = typeof getProfile === 'function' ? getProfile() : {};
      const cashWarn = checkLey112021CashWarning(docData.total, docData.metodoPago, prof);
      if (cashWarn && typeof showToast === 'function') {
        showToast(cashWarn, 'warning');
      }
    }
    
    // Auto-guardar cliente en CRM si no existe
    if (docData.cliente) {
      const clientNameLower = docData.cliente.trim().toLowerCase();
      const allClientes = await getAllClientesFromDB();
      const existingClient = allClientes.find(c => (c.nombre || '').trim().toLowerCase() === clientNameLower);
      
      if (!existingClient) {
        await saveClienteToDB({
          nombre: docData.cliente.trim(),
          nif: docData.dni || '',
          direccion: docData.direccion || '',
          contacto: docData.contacto || '',
          telefono: '',
          email: '',
          notas: ''
        });
      }
    }
    
    currentDocId = await saveToDB(docData);

    // Si es una Factura generada agrupando Albaranes, marcar los Albaranes origen como facturados
    if (mode === 'factura' && Array.isArray(docData.sourceAlbaranes) && docData.sourceAlbaranes.length > 0) {
      for (const albId of docData.sourceAlbaranes) {
        const albDoc = await getFromDB(albId);
        if (albDoc && albDoc.type === 'albaran') {
          albDoc.status = 'facturado';
          albDoc.invoicedInId = currentDocId;
          albDoc.invoicedInNum = docData.num;
          await saveToDB(albDoc);
        }
      }
      window.pendingAlbaranIdsToInvoice = null;
    }

    // Si es una Factura Final generada desde Presupuesto Aceptado, marcar el presupuesto origen como facturado
    if (mode === 'factura' && docData.sourcePresupuestoId) {
      try {
        const presDoc = await getFromDB(docData.sourcePresupuestoId);
        if (presDoc && presDoc.type === 'presupuesto') {
          presDoc.status = 'facturado';
          presDoc.invoicedInId = currentDocId;
          presDoc.invoicedInNum = docData.num;
          await saveToDB(presDoc);
        }
      } catch (presErr) {
        console.warn('No se pudo actualizar estado del presupuesto origen:', presErr);
      }
      window.pendingPresupuestoIdToInvoice = null;
      window.pendingPresupuestoNumToInvoice = null;
      window.pendingPresupuestoPagadoACuenta = 0;
      window.pendingPresupuestoAnticiposTesoreria = null;
    }
    
    // Clear draft safely now that it is successfully saved
    localStorage.removeItem('autogest_draft');

    const pdfBlob = await renderAndGetPDFBlob(docData);
    const filename = getPDFFilename(docData);
    await downloadOrSharePDFBlob(pdfBlob, filename);
    
    goToHistorial();
  } catch(e) { 
    alert('Error al generar el PDF: ' + (e.message || e.toString())); 
    console.error(e); 
  } finally {
    if (btn) {
      btn.disabled = false; 
      btn.innerHTML = originalHtml;
    }
  }
}
