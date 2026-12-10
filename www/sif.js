/**
 * SIF / VERI*FACTU Compliance Module for AUTOGEST
 * Real Decreto 1007/2023 compliance
 */

// Generate SHA-256 hash using Web Crypto API
async function calculateSHA256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Parse DD/MM/YYYY, YYYY-MM-DD or Date into epoch ms for consistent chronological sorting
function parseSifDate(dateVal) {
  if (!dateVal) return 0;
  if (dateVal instanceof Date) return isNaN(dateVal.getTime()) ? 0 : dateVal.getTime();
  if (typeof dateVal === 'number') return isFinite(dateVal) ? dateVal : 0;
  const str = String(dateVal).trim();
  if (!str) return 0;
  const esMatch = str.match(/^(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})$/);
  if (esMatch) {
    return new Date(Number(esMatch[3]), Number(esMatch[2]) - 1, Number(esMatch[1])).getTime() || 0;
  }
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])).getTime() || 0;
  }
  const ts = Date.parse(str);
  return isNaN(ts) ? 0 : ts;
}

function getMaxSifTimestamp(docs) {
  let maxTs = Date.now() - 1;
  if (Array.isArray(docs)) {
    for (const d of docs) {
      if (typeof d.timestamp === 'number' && d.timestamp > maxTs) maxTs = d.timestamp;
      if (typeof d.retrospectiveSealedAt === 'number' && d.retrospectiveSealedAt > maxTs) maxTs = d.retrospectiveSealedAt;
    }
  }
  return maxTs;
}

async function getNextMonotonicSifTimestamp(preloadedDocs = null) {
  let docs = preloadedDocs;
  if (!docs && typeof getAllFromDB === 'function') {
    try { docs = await getAllFromDB(); } catch (e) { docs = []; }
  }
  return getMaxSifTimestamp(docs) + 1;
}

// Compute a transitive sort tuple [tier, primaryKey, dateKey, numStr, seqTs]
function getSifSortKey(inv, minRetroTime) {
  const dateMs = parseSifDate(inv.fecha);
  const ts = typeof inv.timestamp === 'number' ? inv.timestamp : 0;
  let tier = 0;
  let primaryKey = dateMs;
  if (minRetroTime !== null) {
    if (typeof inv.retrospectiveSealedAt === 'number') {
      tier = 1;
      primaryKey = inv.retrospectiveSealedAt;
    } else if (inv.hash && ts >= minRetroTime) {
      tier = 2;
      primaryKey = dateMs;
    }
  }
  return { tier, primaryKey, dateMs, num: (inv.num || '').trim(), ts };
}

function sortInvoicesForSifChain(invoices) {
  if (!Array.isArray(invoices) || invoices.length === 0) return [];
  let minRetroTime = null;
  for (const inv of invoices) {
    if (typeof inv.retrospectiveSealedAt === 'number') {
      if (minRetroTime === null || inv.retrospectiveSealedAt < minRetroTime) {
        minRetroTime = inv.retrospectiveSealedAt;
      }
    }
  }
  return [...invoices].sort((a, b) => {
    const ka = getSifSortKey(a, minRetroTime);
    const kb = getSifSortKey(b, minRetroTime);
    if (ka.tier !== kb.tier) return ka.tier - kb.tier;
    if (ka.primaryKey !== kb.primaryKey) return ka.primaryKey - kb.primaryKey;
    if (ka.dateMs !== kb.dateMs) return ka.dateMs - kb.dateMs;
    const numCmp = ka.num.localeCompare(kb.num, undefined, { numeric: true, sensitivity: 'base' });
    if (numCmp !== 0) return numCmp;
    return ka.ts - kb.ts;
  });
}

function getSifActiveProfile() {
  let prof = {};
  if (typeof localStorage !== 'undefined') {
    const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
    try {
      const profStr = localStorage.getItem('autogest_profile_' + activeId);
      if (profStr) prof = JSON.parse(profStr) || {};
    } catch (e) {}
  }
  return prof;
}

// Generates SIF hash for an invoice document
async function generateSifHash(doc, prevHash = "", customProf = null) {
  const prof = customProf || getSifActiveProfile();

  const nifEmisor = (doc.emisorNif || prof.emisorNif || "").trim().toUpperCase();
  if (doc && !doc.emisorNif && nifEmisor) {
    doc.emisorNif = nifEmisor;
  }
  const numFactura = (doc.num || "").trim();
  const fechaFactura = (doc.fecha || "").trim(); // YYYY-MM-DD o DD/MM/YYYY
  const bruto = typeof doc.bruto === 'number' ? doc.bruto : 0;
  const ivaAmt = typeof doc.ivaAmt === 'number' ? doc.ivaAmt : 0;
  const total = typeof doc.total === 'number' ? doc.total : 0;
  const timestamp = (doc.timestamp !== undefined && doc.timestamp !== null) ? doc.timestamp : Date.now();
  if (doc && (doc.timestamp === undefined || doc.timestamp === null)) {
    doc.timestamp = timestamp;
  }

  // Standard chain concatenation format
  const chainString = `${nifEmisor}|${numFactura}|${fechaFactura}|${bruto.toFixed(2)}|${ivaAmt.toFixed(2)}|${total.toFixed(2)}|${prevHash}|${timestamp}`;
  return await calculateSHA256(chainString);
}

// Finds the previous signed invoice hash chronologically
async function getPreviousInvoiceHash(currentDocId = null) {
  if (typeof getAllFromDB !== 'function') return "";
  try {
    const docs = await getAllFromDB();
    const signedInvoices = sortInvoicesForSifChain(
      docs.filter(d => d.type === 'factura' && d.hash && !d.isSifDraft && d.id !== currentDocId)
    );
    
    if (signedInvoices.length > 0) {
      return signedInvoices[signedInvoices.length - 1].hash;
    }
  } catch(e) {
    console.error('Error fetching previous invoice hash:', e);
  }
  return '0000000000000000000000000000000000000000000000000000000000000000';
}

// Explicit manual sealing of unsigned historical / migrated invoices (never triggered automatically at startup)
async function applyRetrospectiveSifSigning() {
  if (typeof getAllFromDB !== 'function') return { sealedCount: 0 };
  try {
    const docs = await getAllFromDB();
    const unsignedInvoices = docs
      .filter(d => d.type === 'factura' && !d.hash && !d.isSifDraft)
      .sort((a, b) => {
        const dateA = parseSifDate(a.fecha);
        const dateB = parseSifDate(b.fecha);
        if (dateA - dateB !== 0) return dateA - dateB;
        return (a.num || '').localeCompare(b.num || '', undefined, { numeric: true, sensitivity: 'base' });
      });

    if (unsignedInvoices.length === 0) {
      return { sealedCount: 0 };
    }

    console.log(` [VERI*FACTU] Sellado manual de ${unsignedInvoices.length} facturas pendientes...`);

    const signedInvoices = sortInvoicesForSifChain(
      docs.filter(d => d.type === 'factura' && d.hash && !d.isSifDraft)
    );

    let lastHash = signedInvoices.length > 0
      ? signedInvoices[signedInvoices.length - 1].hash
      : '0000000000000000000000000000000000000000000000000000000000000000';

    const baseSealTime = getMaxSifTimestamp(docs);
    const hasExistingChain = signedInvoices.length > 0;

    for (let idx = 0; idx < unsignedInvoices.length; idx++) {
      const inv = unsignedInvoices[idx];
      const sealTime = baseSealTime + idx + 1;
      if (inv.timestamp === undefined || inv.timestamp === null) {
        inv.timestamp = sealTime;
      }
      if (hasExistingChain) {
        inv.retrospectiveSealedAt = sealTime;
      }
      inv.prevHash = lastHash;
      inv.hash = await generateSifHash(inv, lastHash);

      // Save directly to db bypassing the inalterability checks during confirmed manual sealing
      await forceSaveToDB(inv);
      lastHash = inv.hash;
      console.log(` Factura ${inv.num} firmada con hash: ${lastHash.substring(0, 8)}...`);
    }
    console.log(' [VERI*FACTU] Proceso de sellado manual completado con éxito.');
    return { sealedCount: unsignedInvoices.length, lastHash };
  } catch (err) {
    console.error(' Error en el sellado manual:', err);
    return { sealedCount: 0, error: err };
  }
}

// Bypasses the db.js UI/Write check for retrospective initial signing migrations
function forceSaveToDB(doc) {
  return new Promise((resolve, reject) => {
    if (!db) return reject('No database connection');
    const tx = db.transaction(['documentos'], 'readwrite');
    const store = tx.objectStore('documentos');
    const request = store.put(doc);
    request.onsuccess = e => resolve(e.target.result);
    request.onerror = e => reject(e);
  });
}

// Generates the local SHA-256 cryptographic verification payload for the QR code
function getAEATQrUrl(doc, prof) {
  const nifEmisor = (prof.emisorNif || "").trim().toUpperCase();
  const numFactura = (doc.num || "").trim();
  const fechaFactura = (doc.fecha || "").trim();
  const totalFactura = typeof doc.total === 'number' ? doc.total : 0;
  const hashPrefix = (doc.hash || "").substring(0, 16);
  
  return `AUTOGEST-SHA256|NIF:${nifEmisor}|NUM:${numFactura}|FECHA:${fechaFactura}|TOTAL:${parseFloat(totalFactura).toFixed(2)}|HASH:${hashPrefix}`;
}

// Auditoría forense de integridad de la cadena SIF / Veri*Factu (RD 1007/2023)
async function verifySifChain(invoices, prof = {}) {
  if (!Array.isArray(invoices) || invoices.length === 0) {
    return { isValid: true, count: 0, signedCount: 0, legacyUnsignedCount: 0, legacyInvoices: [], draftCount: 0, draftInvoices: [] };
  }

  const draftInvoices = invoices.filter(d => (!d.type || d.type === 'factura') && d.isSifDraft === true);
  const onlyInvoices = invoices.filter(d => (!d.type || d.type === 'factura') && !d.isSifDraft);
  if (onlyInvoices.length === 0) {
    return { isValid: true, count: 0, signedCount: 0, legacyUnsignedCount: 0, legacyInvoices: [], draftCount: draftInvoices.length, draftInvoices };
  }

  const sorted = sortInvoicesForSifChain(onlyInvoices);
  const hasHash = (inv) => Boolean(inv && inv.hash && String(inv.hash).trim() !== '');
  const firstSignedIndex = sorted.findIndex(hasHash);

  let legacyUnsignedCount = 0;
  let signedCount = 0;
  const legacyInvoices = [];
  let expectedPrevHash = firstSignedIndex !== -1
    ? (sorted[firstSignedIndex].prevHash || '0000000000000000000000000000000000000000000000000000000000000000')
    : '0000000000000000000000000000000000000000000000000000000000000000';

  for (let i = 0; i < sorted.length; i++) {
    const inv = sorted[i];

    // Facturas sin hash previas al primer registro SIF: históricas legítimas pre-SIF
    if (!hasHash(inv)) {
      if (firstSignedIndex === -1 || i < firstSignedIndex) {
        legacyUnsignedCount++;
        legacyInvoices.push({
          id: inv.id,
          num: inv.num,
          fecha: inv.fecha,
          statusLabel: 'Histórica pre-SIF'
        });
        continue;
      }
      // Cualquier factura sin hash posterior al inicio de la cadena SIF supone discontinuidad
      return {
        isValid: false,
        errorIndex: i,
        invoiceNum: inv.num,
        errorType: 'CHAIN_DISCONTINUITY',
        signedCount,
        legacyUnsignedCount,
        reason: `Factura sin huella SHA-256 (${inv.num}) detectada después del inicio de la cadena SIF.`
      };
    }

    // 1. Verificación del enlace con el bloque anterior
    if (inv.prevHash !== expectedPrevHash) {
      return {
        isValid: false,
        errorIndex: i,
        invoiceNum: inv.num,
        errorType: 'CHAIN_DISCONTINUITY',
        signedCount,
        legacyUnsignedCount,
        reason: `Discontinuidad en la cadena de hash en factura ${inv.num}. Esperado prevHash: ${expectedPrevHash}, encontrado: ${inv.prevHash}`
      };
    }

    // 2. Verificación matemática del hash SHA-256 del contenido
    const docNifEmisor = (inv.emisorNif || (prof && prof.emisorNif) || "").trim().toUpperCase();
    const bruto = typeof inv.bruto === 'number' ? inv.bruto : 0;
    const ivaAmt = typeof inv.ivaAmt === 'number' ? inv.ivaAmt : 0;
    const total = typeof inv.total === 'number' ? inv.total : 0;
    const timestamp = (inv.timestamp !== undefined && inv.timestamp !== null) ? inv.timestamp : 0;
    const chainString = `${docNifEmisor}|${(inv.num || "").trim()}|${(inv.fecha || "").trim()}|${bruto.toFixed(2)}|${ivaAmt.toFixed(2)}|${total.toFixed(2)}|${inv.prevHash}|${timestamp}`;
    const calculatedHash = await calculateSHA256(chainString);

    if (inv.hash !== calculatedHash) {
      return {
        isValid: false,
        errorIndex: i,
        invoiceNum: inv.num,
        errorType: 'HASH_TAMPERED',
        signedCount,
        legacyUnsignedCount,
        reason: `Huella SHA-256 adulterada en factura ${inv.num}. Hash registrado: ${inv.hash}, hash calculado: ${calculatedHash}`
      };
    }

    signedCount++;
    expectedPrevHash = inv.hash;
  }

  return {
    isValid: true,
    count: sorted.length,
    signedCount,
    legacyUnsignedCount,
    legacyInvoices,
    draftCount: draftInvoices.length,
    draftInvoices
  };
}

// Renderiza el estado de integridad SIF / Veri*Factu en Ajustes > Seguridad
async function renderSifIntegrityPanel() {
  if (typeof document === 'undefined') return null;
  const badgeEl = document.getElementById('sif-integrity-status-badge');
  const signedEl = document.getElementById('sif-signed-count');
  const legacyEl = document.getElementById('sif-legacy-count');
  const summaryEl = document.getElementById('sif-integrity-summary');
  const sealBtn = document.getElementById('btn-sif-manual-seal');
  if (!badgeEl && !summaryEl) return null;

  try {
    const docs = typeof getAllFromDB === 'function' ? await getAllFromDB() : [];
    const invoices = Array.isArray(docs) ? docs.filter(d => d.type === 'factura') : [];
    const audit = await verifySifChain(invoices, getSifActiveProfile());

    if (signedEl) signedEl.textContent = String(audit.signedCount || 0);
    if (legacyEl) legacyEl.textContent = String(audit.legacyUnsignedCount || 0);

    const hasDraftConflicts = (audit.draftCount || 0) > 0;

    if (!audit.isValid) {
      if (badgeEl) {
        badgeEl.textContent = '⚠️ Integridad Comprometida';
        badgeEl.style.background = 'rgba(239,68,68,0.16)';
        badgeEl.style.color = '#ef4444';
      }
      if (summaryEl) {
        summaryEl.textContent = `Error ${audit.errorType} en factura ${audit.invoiceNum || '-'}: ${audit.reason || 'Ruptura de encadenamiento SHA-256.'}`;
      }
      if (sealBtn) sealBtn.style.display = 'none';
    } else if (hasDraftConflicts) {
      if (badgeEl) {
        badgeEl.textContent = `⚠️ ${audit.draftCount} Borrador(es) Conflicto SIF`;
        badgeEl.style.background = 'rgba(245,158,11,0.18)';
        badgeEl.style.color = '#d97706';
      }
      if (summaryEl) {
        summaryEl.textContent = `Cadena SIF íntegra (${audit.signedCount} sellada(s)). Hay ${audit.draftCount} factura(s) divergente(s) en borrador tras sincronización multi-dispositivo pendientes de consolidación secuencial.`;
      }
      if (sealBtn) {
        sealBtn.style.display = 'inline-flex';
        sealBtn.textContent = `🔗 Consolidar ${audit.draftCount} Factura(s) en Cadena SIF...`;
        sealBtn.onclick = () => { if (typeof openSifSplitDiffModal === 'function') openSifSplitDiffModal(); };
      }
    } else if ((audit.signedCount || 0) === 0 && (audit.legacyUnsignedCount || 0) === 0) {
      if (badgeEl) {
        badgeEl.textContent = '⚪ Sin Facturas';
        badgeEl.style.background = 'rgba(148,163,184,0.16)';
        badgeEl.style.color = 'var(--text-dim)';
      }
      if (summaryEl) {
        summaryEl.textContent = 'No hay facturas registradas todavía. Las nuevas facturas emitidas se encadenarán automáticamente con SHA-256.';
      }
      if (sealBtn) sealBtn.style.display = 'none';
    } else if ((audit.legacyUnsignedCount || 0) > 0) {
      if (badgeEl) {
        badgeEl.textContent = '🟡 Pre-SIF Detectadas';
        badgeEl.style.background = 'rgba(245,158,11,0.16)';
        badgeEl.style.color = '#f59e0b';
      }
      if (summaryEl) {
        summaryEl.textContent = `Cadena SIF válida (${audit.signedCount} sellada(s)). Hay ${audit.legacyUnsignedCount} factura(s) marcada(s) como «Histórica pre-SIF» sin alterar automáticamente. Puedes sellarlas manualmente bajo confirmación si proceden de una migración o borrador.`;
      }
      if (sealBtn) {
        sealBtn.style.display = 'inline-flex';
        sealBtn.textContent = `🔏 Sellar ${audit.legacyUnsignedCount} Histórica(s) Pendiente(s)...`;
        sealBtn.onclick = () => confirmAndApplyRetrospectiveSifSigning();
      }
    } else {
      if (badgeEl) {
        badgeEl.textContent = '✅ Cadena Íntegra';
        badgeEl.style.background = 'rgba(16,185,129,0.15)';
        badgeEl.style.color = '#10b981';
      }
      if (summaryEl) {
        summaryEl.textContent = `Auditoría completada: ${audit.signedCount} factura(s) verificada(s) y encadenada(s) sin alteraciones.`;
      }
      if (sealBtn) sealBtn.style.display = 'none';
    }
    return audit;
  } catch (err) {
    if (badgeEl) {
      badgeEl.textContent = '⚠️ Error Lectura';
      badgeEl.style.background = 'rgba(239,68,68,0.16)';
      badgeEl.style.color = '#ef4444';
    }
    if (summaryEl) {
      summaryEl.textContent = `No se pudo comprobar la cadena SIF: ${err.message || err}`;
    }
    if (sealBtn) sealBtn.style.display = 'none';
    return null;
  }
}

// Sellado manual explícito bajo confirmación consciente del usuario
async function confirmAndApplyRetrospectiveSifSigning() {
  if (typeof getAllFromDB !== 'function') return { sealedCount: 0 };
  const docs = await getAllFromDB();
  const invoices = Array.isArray(docs) ? docs.filter(d => d.type === 'factura') : [];
  const audit = await verifySifChain(invoices, getSifActiveProfile());

  if (!audit.isValid) {
    if (typeof alert === 'function') {
      alert(`No es posible sellar pendientes porque la cadena presenta un fallo (${audit.errorType}) en la factura ${audit.invoiceNum || '-'}.`);
    }
    return { sealedCount: 0, aborted: true };
  }

  if (!audit.legacyUnsignedCount) {
    if (typeof alert === 'function') {
      alert('No hay facturas históricas pendientes de sellado.');
    }
    await renderSifIntegrityPanel();
    return { sealedCount: 0 };
  }

  const msg = `⚠️ Confirmación de Sellado Manual Veri*Factu (RD 1007/2023):\n\n` +
    `Se han detectado ${audit.legacyUnsignedCount} factura(s) «Histórica pre-SIF» sin huella SHA-256.\n\n` +
    `Para evitar alteraciones silenciosas de registros anteriores, Autogest no sella estas facturas automáticamente. Si continúas, se generará su huella SHA-256 encadenada con marca temporal actual.\n\n` +
    `¿Confirmas el sellado manual de estas ${audit.legacyUnsignedCount} factura(s)?`;

  const confirmed = typeof confirm === 'function' ? confirm(msg) : false;
  if (!confirmed) {
    return { sealedCount: 0, cancelled: true };
  }

  const res = await applyRetrospectiveSifSigning();
  await renderSifIntegrityPanel();
  if (typeof alert === 'function' && res && res.sealedCount > 0) {
    alert(`✅ Sellado manual completado: ${res.sealedCount} factura(s) incorporada(s) correctamente a la cadena SHA-256.`);
  }
  return res;
}

function parseDiscountRawInput(rawValue, currentMode = '%', modeLocked = false) {
  const str = String(rawValue === undefined || rawValue === null ? '' : rawValue).trim();
  const hasPct = str.includes('%');
  const hasEur = /€|\beur\b/i.test(str);
  const startsMinus = str.startsWith('-');

  let dtoType = currentMode === 'eur' ? 'eur' : '%';
  if (hasPct) {
    dtoType = '%';
  } else if (hasEur) {
    dtoType = 'eur';
  } else if (startsMinus && !modeLocked) {
    dtoType = 'eur';
  }

  const normalizedNumStr = str.replace(',', '.').replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(normalizedNumStr);
  const dto = (!isNaN(parsed) && isFinite(parsed)) ? Math.abs(parsed) : 0;

  return {
    dto,
    dtoType,
    hasExplicitSuffix: hasPct || hasEur
  };
}

function calcLinePricingDetails(item) {
  if (!item) {
    return {
      price: 0,
      cant: 1,
      hasCant: false,
      gross: 0,
      dtoValue: 0,
      dtoType: '%',
      hasDiscount: false,
      discountAmt: 0,
      net: 0,
      effectivePct: 0,
      effectiveUnitPrice: 0
    };
  }
  const price = parseFloat(item.precio) || 0;
  const hasCant = item.cant !== undefined && item.cant !== null && String(item.cant).trim() !== '' && !isNaN(parseFloat(item.cant));
  const rawCant = hasCant ? parseFloat(item.cant) : 1;
  const grossRaw = hasCant ? (rawCant * price) : price;
  const gross = Math.round((grossRaw + Number.EPSILON) * 100) / 100;

  const dtoType = item.dtoType === 'eur' ? 'eur' : '%';
  const rawDto = parseFloat(String(item.dto !== undefined && item.dto !== null ? item.dto : '').replace(',', '.').replace(/[^0-9.-]/g, ''));
  const dtoValue = (!isNaN(rawDto) && isFinite(rawDto)) ? Math.abs(rawDto) : 0;

  const hasDiscount = dtoValue > 0 && gross !== 0;
  let discountAmt = 0;
  if (hasDiscount) {
    if (dtoType === 'eur') {
      discountAmt = Math.round((dtoValue + Number.EPSILON) * 100) / 100;
    } else {
      discountAmt = Math.round(((Math.abs(gross) * dtoValue / 100) + Number.EPSILON) * 100) / 100;
    }
  }

  const sign = gross >= 0 ? 1 : -1;
  const net = hasDiscount
    ? Math.round(((gross - sign * discountAmt) + Number.EPSILON) * 100) / 100
    : gross;
  const effectivePct = (hasDiscount && Math.abs(gross) > 0)
    ? Math.round(((discountAmt / Math.abs(gross) * 100) + Number.EPSILON) * 100) / 100
    : 0;
  const denom = hasCant && Math.abs(rawCant) > 0 ? Math.abs(rawCant) : 1;
  const effectiveUnitPrice = Math.round(((net / denom) + Number.EPSILON) * 100) / 100;

  return {
    price,
    cant: rawCant,
    hasCant,
    gross,
    dtoValue,
    dtoType,
    hasDiscount,
    discountAmt,
    net,
    effectivePct,
    effectiveUnitPrice
  };
}

function getLineNetSubtotal(item) {
  return calcLinePricingDetails(item).net;
}

function formatLineDiscountLabel(item) {
  const details = calcLinePricingDetails(item);
  if (!details.hasDiscount) return '';
  const fmtNum = (n, decimals = 2) => {
    const val = Math.round((Number(n) + Number.EPSILON) * 100) / 100;
    return val.toLocaleString('es-ES', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };
  if (details.dtoType === 'eur') {
    return `−${fmtNum(details.discountAmt, 2)} €`;
  }
  const pctStr = Number.isInteger(details.dtoValue)
    ? String(details.dtoValue)
    : fmtNum(details.dtoValue, 2).replace(/,00$/, '');
  return `−${pctStr}%`;
}

function summarizePartidasDiscounts(partidasList) {
  let totalGross = 0;
  let totalDiscountAmt = 0;
  let totalNet = 0;
  let discountedLinesCount = 0;
  let negativeNetLinesCount = 0;

  const inspectLeaf = (leaf) => {
    if (!leaf) return;
    const d = calcLinePricingDetails(leaf);
    totalGross += d.gross;
    totalNet += d.net;
    if (d.hasDiscount) {
      totalDiscountAmt += (d.gross >= 0 ? d.discountAmt : -d.discountAmt);
      discountedLinesCount++;
      if (d.gross > 0 && d.net < 0) {
        negativeNetLinesCount++;
      }
    }
  };

  if (Array.isArray(partidasList)) {
    partidasList.forEach(p => {
      if (!p) return;
      if (Array.isArray(p.subpartidas) && p.subpartidas.length > 0) {
        p.subpartidas.forEach(inspectLeaf);
      } else {
        inspectLeaf(p);
      }
    });
  }

  totalGross = Math.round((totalGross + Number.EPSILON) * 100) / 100;
  totalDiscountAmt = Math.round((totalDiscountAmt + Number.EPSILON) * 100) / 100;
  totalNet = Math.round((totalNet + Number.EPSILON) * 100) / 100;
  const effectivePct = Math.abs(totalGross) > 0
    ? Math.round(((Math.abs(totalDiscountAmt) / Math.abs(totalGross) * 100) + Number.EPSILON) * 100) / 100
    : 0;

  return {
    totalGross,
    totalDiscountAmt,
    totalNet,
    effectivePct,
    discountedLinesCount,
    negativeNetLinesCount
  };
}

function escSifHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getNextSequentialInvoiceNumber(docs, referenceNum = '') {
  const list = Array.isArray(docs) ? docs : [];
  const existingNums = new Set(
    list
      .filter(d => d && (!d.type || d.type === 'factura') && !d.isSifDraft && d.num)
      .map(d => String(d.num).trim().toUpperCase())
  );

  const signed = sortInvoicesForSifChain(
    list.filter(d => d && (!d.type || d.type === 'factura') && !d.isSifDraft && (d.hash || d.sifHash))
  );
  let seed = (signed.length > 0 && signed[signed.length - 1].num)
    ? String(signed[signed.length - 1].num).trim()
    : (String(referenceNum || '').trim() || `F-${new Date().getFullYear()}-001`);

  const bump = (str) => {
    const regex = /(\d+)(?!.*\d)/;
    const match = str.match(regex);
    if (match) {
      const numStr = match[1];
      const next = parseInt(numStr, 10) + 1;
      return str.replace(regex, String(next).padStart(numStr.length, '0'));
    }
    return str + '-1';
  };

  let candidate = bump(seed);
  let guard = 0;
  while (existingNums.has(candidate.toUpperCase()) && guard < 500) {
    candidate = bump(candidate);
    guard++;
  }
  return candidate;
}

async function openSifSplitDiffModal() {
  if (typeof document === 'undefined') return null;
  const modal = document.getElementById('modal-sif-split-diff');
  const bodyEl = document.getElementById('sif-split-diff-body');
  if (!modal || !bodyEl) return null;

  const docs = (typeof getAllFromDB === 'function') ? await getAllFromDB() : [];
  const invoices = Array.isArray(docs) ? docs.filter(d => !d.type || d.type === 'factura') : [];
  const drafts = invoices.filter(d => d.isSifDraft === true);
  const signed = sortInvoicesForSifChain(invoices.filter(d => !d.isSifDraft && (d.hash || d.sifHash)));
  const lastTip = signed.length > 0 ? signed[signed.length - 1] : null;

  if (drafts.length === 0) {
    closeSifSplitDiffModal();
    return { draftsCount: 0 };
  }

  let simulatedDocs = [...invoices];
  const tipHtml = lastTip
    ? `<div class="sif-split-tip-card">
         <div class="sif-split-tip-label">Último eslabón real de la cadena SIF</div>
         <div class="sif-split-tip-row">
           <strong>${escSifHtml(lastTip.num || 'S/N')}</strong>
           <span>${escSifHtml(lastTip.fecha || '')} · ${(Number(lastTip.total) || 0).toFixed(2)} €</span>
         </div>
         <div class="sif-split-tip-hash">Hash: <code>${escSifHtml(String(lastTip.hash || lastTip.sifHash || '').slice(0, 20))}...</code></div>
       </div>`
    : `<div class="sif-split-tip-card">
         <div class="sif-split-tip-label">Inicio de cadena SIF (Génesis)</div>
         <div class="sif-split-tip-row"><span>La primera factura consolidada abrirá la cadena SHA-256.</span></div>
       </div>`;

  const draftCardsHtml = drafts.map((d, idx) => {
    const suggestedNum = getNextSequentialInvoiceNumber(simulatedDocs, d.num || d.conflictOriginalNum || '');
    simulatedDocs.push({ type: 'factura', num: suggestedNum, isSifDraft: false });
    const safeId = escSifHtml(d.id);
    const origNum = escSifHtml(d.conflictOriginalNum || d.num || 'Sin número');
    const cliente = escSifHtml(d.cliente || 'Cliente sin especificar');
    const fecha = escSifHtml(d.fecha || '');
    const total = (Number(d.total) || 0).toFixed(2);
    const reasonText = d.sifConflictReason === 'duplicate_invoice_number'
      ? 'Numeración duplicada en otro dispositivo'
      : 'Emisión simultánea offline sobre el mismo prevHash';

    return `
      <div class="sif-split-draft-card" data-draft-id="${safeId}">
        <div class="sif-split-draft-head">
          <span class="sif-split-draft-badge">Borrador #${idx + 1} · ${escSifHtml(reasonText)}</span>
          <span class="sif-split-draft-total">${total} €</span>
        </div>
        <div class="sif-split-draft-meta">
          <div><strong>Nº origen:</strong> ${origNum} · <strong>Fecha:</strong> ${fecha}</div>
          <div><strong>Cliente:</strong> ${cliente}</div>
        </div>
        <div class="sif-split-draft-input-row">
          <label for="sif-draft-num-${safeId}">Nuevo nº correlativo:</label>
          <input type="text" id="sif-draft-num-${safeId}" class="sif-draft-num-input" value="${escSifHtml(suggestedNum)}" />
        </div>
        <div class="sif-split-draft-actions">
          <button type="button" class="h-btn primary sif-btn-consolidate" onclick="consolidateSifDraftInvoice('${safeId}')">
            🔗 Consolidar y Sellar Secuencialmente
          </button>
          <button type="button" class="h-btn danger sif-btn-discard" onclick="discardSifDraftInvoice('${safeId}')">
            🗑️ Descartar
          </button>
        </div>
      </div>
    `;
  }).join('');

  bodyEl.innerHTML = `
    <p class="sif-split-intro">
      Para proteger la integridad criptográfica <strong>Veri*Factu (RD 1007/2023)</strong> ante facturación simultánea en varios dispositivos, las facturas divergentes se han guardado como borrador (<code>isSifDraft</code>) sin romper la cadena SHA-256.
    </p>
    ${tipHtml}
    <div class="sif-split-drafts-list">${draftCardsHtml}</div>
  `;

  modal.style.display = 'flex';
  modal.classList.add('active');
  return { draftsCount: drafts.length };
}

function closeSifSplitDiffModal() {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('modal-sif-split-diff');
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
  }
}

async function consolidateSifDraftInvoice(docId, customNum = null) {
  if (typeof getAllFromDB !== 'function') return { ok: false, error: 'DB unavailable' };
  const docs = await getAllFromDB();
  const draft = docs.find(d => String(d.id) === String(docId) && d.isSifDraft === true);
  if (!draft) {
    return { ok: false, error: 'Borrador SIF no encontrado' };
  }

  let targetNum = customNum;
  if (!targetNum && typeof document !== 'undefined') {
    const inp = document.getElementById(`sif-draft-num-${docId}`);
    if (inp && inp.value.trim()) targetNum = inp.value.trim();
  }
  if (!targetNum) {
    targetNum = getNextSequentialInvoiceNumber(docs, draft.num || draft.conflictOriginalNum || '');
  }

  const collision = docs.some(d =>
    d && (!d.type || d.type === 'factura') && !d.isSifDraft &&
    String(d.id) !== String(draft.id) &&
    String(d.num || '').trim().toUpperCase() === targetNum.trim().toUpperCase()
  );
  if (collision) {
    const msg = `El número de factura "${targetNum}" ya existe en la cadena sellada. Elige un número correlativo libre.`;
    if (typeof alert === 'function') alert(msg);
    return { ok: false, error: msg };
  }

  const prevHash = await getPreviousInvoiceHash(draft.id);
  const monotonicTs = await getNextMonotonicSifTimestamp(docs);

  draft.num = targetNum.trim();
  draft.isSifDraft = false;
  delete draft.isSifDraft;
  delete draft.sifConflictReason;
  delete draft.conflictOriginalNum;
  delete draft.conflictOriginalHash;
  delete draft.conflictOriginalPrevHash;

  draft.prevHash = prevHash;
  draft.timestamp = monotonicTs;
  draft.hash = await generateSifHash(draft, prevHash);

  if (typeof stampEntityAudit === 'function') {
    stampEntityAudit(draft, null, 'docs');
  }
  await forceSaveToDB(draft);

  if (typeof renderSifIntegrityPanel === 'function') {
    try { await renderSifIntegrityPanel(); } catch (e) {}
  }
  if (typeof updateDashboard === 'function') {
    try { await updateDashboard(); } catch (e) {}
  }
  if (typeof renderHistorial === 'function') {
    try { await renderHistorial(); } catch (e) {}
  }
  if (typeof triggerAutoCloudSync === 'function') {
    try { triggerAutoCloudSync(); } catch (e) {}
  }

  // Re-evaluar si quedan borradores pendientes en el modal
  const updatedDocs = await getAllFromDB();
  const remainingDrafts = updatedDocs.filter(d => (!d.type || d.type === 'factura') && d.isSifDraft === true);
  if (remainingDrafts.length > 0) {
    await openSifSplitDiffModal();
  } else {
    closeSifSplitDiffModal();
    if (typeof showToast === 'function') {
      showToast(`✅ Factura ${draft.num} consolidada y sellada en la cadena Veri*Factu.`, 'success');
    }
  }

  return { ok: true, doc: draft };
}

async function consolidateAllSifDrafts() {
  if (typeof getAllFromDB !== 'function') return { ok: false, consolidatedCount: 0 };
  const docs = await getAllFromDB();
  const drafts = docs.filter(d => (!d.type || d.type === 'factura') && d.isSifDraft === true);
  let count = 0;
  for (const d of drafts) {
    const res = await consolidateSifDraftInvoice(d.id);
    if (res && res.ok) count++;
  }
  return { ok: true, consolidatedCount: count };
}

async function discardSifDraftInvoice(docId) {
  if (typeof getFromDB !== 'function' || typeof deleteFromDB !== 'function') return { ok: false };
  const doc = await getFromDB(docId);
  if (!doc || !doc.isSifDraft) return { ok: false };
  if (typeof confirm === 'function') {
    const confirmed = confirm(`¿Descartar el borrador en conflicto (${doc.num || 'S/N'})? Esta copia no estaba sellada todavía en la cadena Veri*Factu.`);
    if (!confirmed) return { ok: false, cancelled: true };
  }
  await deleteFromDB(doc.id);
  if (typeof renderSifIntegrityPanel === 'function') {
    try { await renderSifIntegrityPanel(); } catch (e) {}
  }
  if (typeof renderHistorial === 'function') {
    try { await renderHistorial(); } catch (e) {}
  }
  const remaining = typeof getAllFromDB === 'function' ? (await getAllFromDB()).filter(d => (!d.type || d.type === 'factura') && d.isSifDraft === true) : [];
  if (remaining.length > 0) {
    await openSifSplitDiffModal();
  } else {
    closeSifSplitDiffModal();
  }
  return { ok: true };
}

function roundSif2(n) {
  return Math.round(((Number(n) || 0) + Number.EPSILON) * 100) / 100;
}

function allocateCentsProportionally(totalCents, weights) {
  const n = Array.isArray(weights) ? weights.length : 0;
  if (n === 0) return [];
  const absWeights = weights.map(w => {
    const val = Math.abs(Number(w) || 0);
    return val > 0 ? val : 0;
  });
  let weightSum = absWeights.reduce((a, b) => a + b, 0);
  const effectiveWeights = weightSum > 0 ? absWeights : weights.map(() => 1);
  if (weightSum <= 0) weightSum = n;

  const shares = new Array(n).fill(0);
  const remainders = [];
  let assigned = 0;

  for (let i = 0; i < n; i++) {
    const exact = (totalCents * effectiveWeights[i]) / weightSum;
    const base = Math.trunc(exact);
    shares[i] = base;
    assigned += base;
    remainders.push({ idx: i, frac: Math.abs(exact - base), weight: effectiveWeights[i] });
  }

  let rem = totalCents - assigned;
  if (rem !== 0) {
    remainders.sort((a, b) => (b.frac - a.frac) || (b.weight - a.weight) || (a.idx - b.idx));
    const step = rem > 0 ? 1 : -1;
    let cursor = 0;
    while (rem !== 0 && remainders.length > 0) {
      shares[remainders[cursor % remainders.length].idx] += step;
      rem -= step;
      cursor++;
    }
  }
  return shares;
}

function buildPdfRenderPartidas(partidasList, options = {}) {
  const opts = options || {};
  const hideSubpartidas = Boolean(opts.hideSubpartidas);
  const docType = opts.docType || 'presupuesto';
  const fallbackRate = opts.fallbackIvaRate !== undefined ? (parseFloat(opts.fallbackIvaRate) || 0) : 21;
  const srcList = JSON.parse(JSON.stringify(Array.isArray(partidasList) ? partidasList : []));

  const proratedBuckets = {}; // rate -> { amount, items: [] }
  const visibleRows = [];
  const leafTargetsByRate = {}; // rate -> [{ itemRef, parentChapterRef }]
  let summarizedChaptersCount = 0;
  let proratedLinesCount = 0;
  let unallocatedProrateCount = 0;
  let mixedVatSummarySplitCount = 0;

  const makeMetaFromCalc = (item, isSummary = false) => {
    const d = calcLinePricingDetails(item);
    const rate = item && item.iva !== undefined && item.iva !== null && !isNaN(parseFloat(item.iva))
      ? parseFloat(item.iva)
      : fallbackRate;
    const hasDesc = Boolean(item && String(item.desc || '').trim());
    const hasPriceInput = Boolean(item && item.precio !== undefined && item.precio !== null && String(item.precio).trim() !== '');
    return {
      price: d.price,
      cant: d.cant,
      hasCant: d.hasCant,
      unit: (item && item.unidad) ? item.unidad : (isSummary ? 'PA' : 'uds'),
      gross: d.gross,
      discountAmt: d.discountAmt,
      hasDiscount: d.hasDiscount,
      dtoLabel: d.hasDiscount ? formatLineDiscountLabel(item) : '',
      net: d.net,
      rate,
      isSummary,
      aggregatedDto: null,
      proratedAdded: 0,
      isRenderable: Boolean(hasDesc || hasPriceInput || d.hasCant || d.net !== 0)
    };
  };

  const registerLeafTarget = (targetRef, parentChapterRef = null) => {
    const r = targetRef._pdfMeta.rate;
    if (!leafTargetsByRate[r]) leafTargetsByRate[r] = [];
    leafTargetsByRate[r].push({ itemRef: targetRef, parentChapterRef });
  };

  const queueProrateBucket = (rate, amount, originalObj) => {
    if (!proratedBuckets[rate]) {
      proratedBuckets[rate] = { amount: 0, entries: [] };
    }
    proratedBuckets[rate].amount = roundSif2(proratedBuckets[rate].amount + amount);
    proratedBuckets[rate].entries.push(originalObj);
  };

  const createSummaryItem = (desc, unit, rate, children) => {
    let sumGross = 0;
    let sumDiscount = 0;
    let sumNet = 0;
    children.forEach(sub => {
      const sd = calcLinePricingDetails(sub);
      sumGross += sd.gross;
      sumNet += sd.net;
      if (sd.hasDiscount) {
        sumDiscount += (sd.gross >= 0 ? sd.discountAmt : -sd.discountAmt);
      }
    });
    sumGross = roundSif2(sumGross);
    sumDiscount = roundSif2(sumDiscount);
    sumNet = roundSif2(sumNet);

    const hasAggDto = Math.abs(sumDiscount) > 0.005;
    const effPct = (hasAggDto && Math.abs(sumGross) > 0)
      ? roundSif2((Math.abs(sumDiscount) / Math.abs(sumGross)) * 100)
      : 0;

    const summaryObj = {
      desc,
      cant: 1,
      unidad: unit || 'PA',
      precio: hasAggDto ? sumGross : sumNet,
      iva: rate,
      dto: '',
      dtoType: '%'
    };
    summaryObj._pdfMeta = {
      price: hasAggDto ? sumGross : sumNet,
      cant: 1,
      hasCant: true,
      unit: unit || 'PA',
      gross: sumGross,
      discountAmt: Math.abs(sumDiscount),
      hasDiscount: hasAggDto,
      dtoLabel: hasAggDto ? `−${Number.isInteger(effPct) ? effPct : effPct.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}%` : '',
      net: sumNet,
      rate,
      isSummary: true,
      aggregatedDto: hasAggDto ? {
        gross: sumGross,
        discountAmt: Math.abs(sumDiscount),
        effectivePct: effPct,
        net: sumNet
      } : null,
      proratedAdded: 0,
      isRenderable: true
    };
    return summaryObj;
  };

  srcList.forEach(p => {
    if (!p) return;
    const hasSub = Array.isArray(p.subpartidas) && p.subpartidas.length > 0;
    const rawVis = p.pdfVisibility === 'prorate' ? 'prorate' : (p.pdfVisibility === 'summary' ? 'summary' : 'visible');
    const effVis = rawVis === 'prorate'
      ? 'prorate'
      : ((hasSub && (rawVis === 'summary' || hideSubpartidas)) ? 'summary' : 'visible');

    if (effVis === 'prorate') {
      proratedLinesCount++;
      if (hasSub) {
        const subByRate = {};
        p.subpartidas.forEach(sub => {
          const r = sub && sub.iva !== undefined && sub.iva !== null && !isNaN(parseFloat(sub.iva)) ? parseFloat(sub.iva) : fallbackRate;
          sub._pdfMeta = makeMetaFromCalc(sub, false);
          if (!subByRate[r]) subByRate[r] = 0;
          subByRate[r] = roundSif2(subByRate[r] + sub._pdfMeta.net);
        });
        Object.entries(subByRate).forEach(([rStr, amt]) => {
          const clonePart = JSON.parse(JSON.stringify(p));
          clonePart.iva = parseFloat(rStr);
          clonePart._pdfMeta = makeMetaFromCalc({ desc: p.desc, cant: 1, unidad: p.unidad || 'PA', precio: amt, iva: parseFloat(rStr) }, true);
          queueProrateBucket(parseFloat(rStr), amt, clonePart);
        });
      } else {
        p._pdfMeta = makeMetaFromCalc(p, false);
        queueProrateBucket(p._pdfMeta.rate, p._pdfMeta.net, p);
      }
      return;
    }

    if (effVis === 'summary' && hasSub) {
      summarizedChaptersCount++;
      const byRate = {};
      p.subpartidas.forEach(sub => {
        const r = sub && sub.iva !== undefined && sub.iva !== null && !isNaN(parseFloat(sub.iva)) ? parseFloat(sub.iva) : fallbackRate;
        if (!byRate[r]) byRate[r] = [];
        byRate[r].push(sub);
      });
      const rateKeys = Object.keys(byRate);
      const subUnits = Array.from(new Set(p.subpartidas.map(s => (s && s.unidad) || 'uds')));
      const chapterUnit = (subUnits.length === 1 && subUnits[0] && subUnits[0] !== 'uds') ? subUnits[0] : 'PA';
      if (docType === 'factura' && rateKeys.length > 1) {
        mixedVatSummarySplitCount++;
        rateKeys.forEach(rStr => {
          const rNum = parseFloat(rStr);
          const sumItem = createSummaryItem(`${String(p.desc || 'Capítulo').trim()} (IVA ${rNum}%)`, chapterUnit, rNum, byRate[rStr]);
          visibleRows.push(sumItem);
          registerLeafTarget(sumItem, null);
        });
      } else {
        const primaryRate = rateKeys.length > 0 ? parseFloat(rateKeys[0]) : fallbackRate;
        const sumItem = createSummaryItem(p.desc || '', chapterUnit, primaryRate, p.subpartidas);
        visibleRows.push(sumItem);
        registerLeafTarget(sumItem, null);
      }
      return;
    }

    if (hasSub) {
      let sumNet = 0;
      p.subpartidas.forEach(sub => {
        sub._pdfMeta = makeMetaFromCalc(sub, false);
        sumNet += sub._pdfMeta.net;
      });
      sumNet = roundSif2(sumNet);
      p._pdfMeta = {
        price: sumNet,
        cant: 1,
        hasCant: false,
        unit: p.unidad || 'uds',
        gross: sumNet,
        discountAmt: 0,
        hasDiscount: false,
        dtoLabel: '',
        net: sumNet,
        rate: fallbackRate,
        isSummary: false,
        aggregatedDto: null,
        proratedAdded: 0,
        isRenderable: true
      };
      visibleRows.push(p);
      p.subpartidas.forEach(sub => {
        if (sub._pdfMeta.isRenderable) registerLeafTarget(sub, p);
      });
    } else {
      p._pdfMeta = makeMetaFromCalc(p, false);
      visibleRows.push(p);
      if (p._pdfMeta.isRenderable) registerLeafTarget(p, null);
    }
  });

  const parentChaptersToRecompute = new Set();

  Object.entries(proratedBuckets).forEach(([rStr, bucket]) => {
    const rate = parseFloat(rStr);
    const totalCents = Math.round(bucket.amount * 100);
    const candidates = (leafTargetsByRate[rate] || []).filter(t => t.itemRef && t.itemRef._pdfMeta);

    if (candidates.length === 0) {
      // Fallback seguro: sin línea visible compatible del mismo IVA, conservar en PDF para cuadrar al 100%
      unallocatedProrateCount++;
      bucket.entries.forEach(entry => {
        entry._pdfFallbackFromProrate = true;
        visibleRows.push(entry);
      });
      return;
    }

    const weights = candidates.map(c => Math.abs(c.itemRef._pdfMeta.net) > 0 ? Math.abs(c.itemRef._pdfMeta.net) : 1);
    const shares = allocateCentsProportionally(totalCents, weights);

    candidates.forEach((cand, idx) => {
      const delta = (shares[idx] || 0) / 100;
      if (Math.abs(delta) < 0.0001) return;
      const meta = cand.itemRef._pdfMeta;
      meta.proratedAdded = roundSif2((meta.proratedAdded || 0) + delta);
      meta.net = roundSif2(meta.net + delta);
      meta.gross = roundSif2(meta.gross + delta);

      if (meta.hasCant && Math.abs(meta.cant) > 0) {
        meta.price = roundSif2(meta.gross / meta.cant);
      } else {
        meta.price = meta.gross;
      }

      if (meta.aggregatedDto) {
        meta.aggregatedDto.gross = meta.gross;
        meta.aggregatedDto.net = meta.net;
        if (Math.abs(meta.gross) > 0 && meta.aggregatedDto.discountAmt > 0) {
          const pct = roundSif2((meta.aggregatedDto.discountAmt / Math.abs(meta.gross)) * 100);
          meta.aggregatedDto.effectivePct = pct;
          meta.dtoLabel = `−${Number.isInteger(pct) ? pct : pct.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}%`;
        }
      }

      if (cand.parentChapterRef) {
        parentChaptersToRecompute.add(cand.parentChapterRef);
      }
    });
  });

  parentChaptersToRecompute.forEach(parent => {
    if (!parent || !Array.isArray(parent.subpartidas)) return;
    let sumNet = 0;
    parent.subpartidas.forEach(sub => {
      sumNet += sub._pdfMeta ? sub._pdfMeta.net : getLineNetSubtotal(sub);
    });
    sumNet = roundSif2(sumNet);
    if (parent._pdfMeta) {
      parent._pdfMeta.net = sumNet;
      parent._pdfMeta.gross = sumNet;
      parent._pdfMeta.price = sumNet;
    }
  });

  return {
    items: visibleRows,
    warnings: {
      unallocatedProrateCount,
      mixedVatSummarySplitCount
    },
    summary: {
      proratedLinesCount,
      summarizedChaptersCount
    }
  };
}

if (typeof window !== 'undefined') {
  window.verifySifChain = verifySifChain;
  window.generateSifHash = generateSifHash;
  window.getPreviousInvoiceHash = getPreviousInvoiceHash;
  window.getNextMonotonicSifTimestamp = getNextMonotonicSifTimestamp;
  window.applyRetrospectiveSifSigning = applyRetrospectiveSifSigning;
  window.renderSifIntegrityPanel = renderSifIntegrityPanel;
  window.confirmAndApplyRetrospectiveSifSigning = confirmAndApplyRetrospectiveSifSigning;
  window.parseSifDate = parseSifDate;
  window.sortInvoicesForSifChain = sortInvoicesForSifChain;
  window.parseDiscountRawInput = parseDiscountRawInput;
  window.calcLinePricingDetails = calcLinePricingDetails;
  window.getLineNetSubtotal = getLineNetSubtotal;
  window.formatLineDiscountLabel = formatLineDiscountLabel;
  window.summarizePartidasDiscounts = summarizePartidasDiscounts;
  window.buildPdfRenderPartidas = buildPdfRenderPartidas;
  window.getNextSequentialInvoiceNumber = getNextSequentialInvoiceNumber;
  window.openSifSplitDiffModal = openSifSplitDiffModal;
  window.closeSifSplitDiffModal = closeSifSplitDiffModal;
  window.consolidateSifDraftInvoice = consolidateSifDraftInvoice;
  window.consolidateAllSifDrafts = consolidateAllSifDrafts;
  window.discardSifDraftInvoice = discardSifDraftInvoice;
}
