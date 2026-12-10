#!/usr/bin/env node
/**
 * AUTOGEST V2 — Radar Oficial del BOE y Watchlist Consolidada (Datos Abiertos AEBOE)
 * ===================================================================================
 * Consulta la API REST oficial de Datos Abiertos del BOE:
 * - Sumario diario: https://www.boe.es/datosabiertos/api/boe/sumario/{AAAAMMDD}
 * - Disposición XML: https://www.boe.es/diario_boe/xml.php?id={BOE-A-...}
 * - Legislación Consolidada: https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id}/metadatos
 *
 * Uso:
 *   node boe_radar.js                       # Sumario de hoy (Europe/Madrid)
 *   node boe_radar.js --date 20261124       # Sumario de una fecha concreta
 *   node boe_radar.js --days 7              # Barrido de los últimos 7 días naturales
 *   node boe_radar.js --id BOE-A-2026-24607 # Texto estructurado de una disposición
 *   node boe_radar.js --check-watchlist     # Revisa actualizaciones de leyes troncales y watchlist
 *   node boe_radar.js --days 3 --json       # Salida en formato JSON
 */

'use strict';

const fs = require('fs');
const path = require('path');

const BOE_SUMMARY_API = 'https://www.boe.es/datosabiertos/api/boe/sumario';
const BOE_CONSOLIDADA_API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id';
const BOE_XML_ITEM_URL = 'https://www.boe.es/diario_boe/xml.php?id=';
const DEFAULT_WATCHLIST_PATH = path.resolve(__dirname, '..', '..', '..', '..', 'INFO INTERNA', 'legislacion_watchlist.json');
const TIMEOUT_MS = 15000;

const RELEVANT_PATTERNS = [
  { label: 'autonomos', re: /\b(autonomo|autonomos|trabajo autonomo|trabajador(?:es|as)? autonom(?:o|a|os|as)|reta)\b/ },
  { label: 'pyme/empresa', re: /\b(pyme|pymes|microempresa|microempresas|sociedades mercantiles|sociedad limitada|emprendedor(?:es|as)?)\b/ },
  { label: 'fiscal/tributario', re: /\b(tributari[oa]s?|fiscal|fiscales|hacienda|aeat|agencia estatal de administracion tributaria|medidas fiscales|presupuestos generales)\b/ },
  { label: 'impuestos', re: /\b(iva|igic|ipsi|irpf|impuesto sobre sociedades|impuesto sobre el valor anadido|impuesto sobre la renta|itp|ajd)\b/ },
  { label: 'seguridad-social', re: /\b(seguridad social|tesoreria general|cotizaci[oó]n|cuota cero|tarifa plana|regimen especial de trabajadores)\b/ },
  { label: 'facturacion/verifactu', re: /\b(verifactu|sistema[s]? informatico[s]? de facturacion|facturaci[oó]n electronica|factura electronica|ley crea y crece|morosidad)\b/ },
  { label: 'subvenciones', re: /\b(subvenci[oó]n|subvenciones|kit digital|bdns|base de datos nacional de subvenciones|bonificaci[oó]n|bonificaciones|ayudas publicas)\b/ },
  { label: 'laboral/smi', re: /\b(salario minimo|smi|estatuto de los trabajadores|estatuto del trabajo autonomo|contrataci[oó]n)\b/ },
  { label: 'modelos-aeat', re: /\b(modelo\s+(303|130|131|100|200|202|347|349|390|111|115|123|184|193|309|369|420|720|721)|orden de modulos|estimacion objetiva|ticketbai|batuz)\b/ },
  { label: 'deducciones/cripto', re: /\b(deducci[oó]n|deducciones|amortizaci[oó]n|arrendamiento|criptoactivo[s]?|monedas virtuales)\b/ },
  { label: 'ccaa/foral', re: /\b(ley foral|concierto economico|convenio economico|regimen economico y fiscal de canarias|zona especial canaria|hacienda foral|diputacion foral|agencia tributaria de)\b/ }
];

const NOISE_EXCLUSIONS = [
  /\bextravio de titulo\b/,
  /\bcomisaria de aguas\b/,
  /\bdeclaracion,? en concreto,? de utilidad publica\b/,
  /\blinea aerea-subterranea\b/,
  /\bsubestacion\b/,
  /\bparque eolico\b/,
  /\bplanta solar fotovoltaica\b/
];

const TARGET_DEPARTMENTS = [
  'jefatura del estado',
  'hacienda',
  'economia, comercio y empresa',
  'trabajo y economia social',
  'inclusion, seguridad social y migraciones',
  'transformacion digital',
  'industria y turismo',
  'presidencia, justicia y relaciones con las cortes',
  'comunidades autonomas',
  'comunidad autonoma'
];

function asArray(val) {
  if (val === undefined || val === null) return [];
  return Array.isArray(val) ? val : [val];
}

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function getMadridDateString(offsetDays = 0) {
  const now = new Date();
  const madridNow = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
  madridNow.setDate(madridNow.getDate() + offsetDays);
  const y = madridNow.getFullYear();
  const m = String(madridNow.getMonth() + 1).padStart(2, '0');
  const d = String(madridNow.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function shiftYYYYMMDD(yyyymmdd, offsetDays) {
  const y = Number(yyyymmdd.slice(0, 4));
  const m = Number(yyyymmdd.slice(4, 6)) - 1;
  const d = Number(yyyymmdd.slice(6, 8));
  const dt = new Date(Date.UTC(y, m, d + offsetDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

function formatReadableDate(yyyymmdd) {
  return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
}

function matchRelevance(deptName, epigrafeName, title) {
  const titleOnlyNorm = normalizeText(title);
  const epiNorm = normalizeText(epigrafeName);
  const searchTarget = /^(comunidades autonomas|universidades|administracion local)$/i.test(epiNorm)
    ? titleOnlyNorm
    : `${epiNorm} ${titleOnlyNorm}`;
  const deptNorm = normalizeText(deptName);
  const isExcludedNoise = NOISE_EXCLUSIONS.some(re => re.test(titleOnlyNorm));
  const matchedKeywords = isExcludedNoise
    ? []
    : RELEVANT_PATTERNS.filter(p => p.re.test(searchTarget)).map(p => p.label);
  const matchedDept = TARGET_DEPARTMENTS.some(d => deptNorm.includes(d));
  const isStrongDeptHint = !isExcludedNoise && matchedDept && /\b(resolucion|orden|real decreto|ley|decreto-ley|extracto|convenio)\b/.test(titleOnlyNorm) && /\b(subvencion|subvenciones|ayuda|ayudas|autonomo|autonomos|fiscal|tributari[oa]|cotizaci|factur|modelo|pyme|microempresa|sociedades|presupuesto|deducci)\b/.test(titleOnlyNorm);
  return {
    isRelevant: matchedKeywords.length > 0 || isStrongDeptHint,
    matchedDept,
    matchedKeywords
  };
}

async function fetchWithTimeout(url, acceptHeader) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': acceptHeader,
        'User-Agent': 'AUTOGEST-V2-Legislative-Radar/1.1'
      },
      signal: controller.signal
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function extractItemsFromDepartment(dept) {
  const results = [];
  for (const epi of asArray(dept.epigrafe)) {
    for (const item of asArray(epi.item)) {
      results.push({ epigrafe: epi.nombre || '', item });
    }
  }
  for (const item of asArray(dept.item)) {
    results.push({ epigrafe: '', item });
  }
  return results;
}

async function fetchBoeDaySummary(yyyymmdd) {
  const url = `${BOE_SUMMARY_API}/${yyyymmdd}`;
  try {
    const res = await fetchWithTimeout(url, 'application/json');
    if (res.status === 404) {
      return { date: yyyymmdd, status: 'no_publication', url, sections: [], error: null };
    }
    if (!res.ok) {
      return { date: yyyymmdd, status: 'http_error', url, sections: [], error: `HTTP ${res.status}` };
    }

    const payload = await res.json();
    const diarios = asArray(payload?.data?.sumario?.diario);
    const outSections = [];

    for (const diario of diarios) {
      const boeNum = diario?.numero || '';
      for (const sec of asArray(diario?.seccion)) {
        const secCode = String(sec.codigo || '');
        if (!['1', '3', '5B'].includes(secCode)) continue;

        const secItems = [];
        for (const dept of asArray(sec.departamento)) {
          const deptName = dept.nombre || '';
          const entries = extractItemsFromDepartment(dept);
          for (const { epigrafe, item } of entries) {
            const rel = matchRelevance(deptName, epigrafe, item.titulo);
            if (secCode === '1' || rel.isRelevant) {
              secItems.push({
                id: item.identificador || '',
                titulo: item.titulo || '',
                departamento: deptName,
                epigrafe,
                relevante: rel.isRelevant,
                keywords: rel.matchedKeywords.slice(0, 6),
                urlHtml: item.url_html || '',
                urlPdf: item?.url_pdf?.texto || '',
                urlXml: item.url_xml || ''
              });
            }
          }
        }

        if (secItems.length > 0 || secCode === '1') {
          outSections.push({
            diarioNumero: boeNum,
            codigo: secCode,
            nombre: sec.nombre || `Sección ${secCode}`,
            items: secItems
          });
        }
      }
    }

    return { date: yyyymmdd, status: 'ok', url, sections: outSections, error: null };
  } catch (err) {
    return {
      date: yyyymmdd,
      status: 'network_error',
      url,
      sections: [],
      error: err && err.message ? err.message : String(err)
    };
  }
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)));
}

async function fetchBoeDispositionText(boeId) {
  const cleanId = String(boeId || '').trim().toUpperCase();
  if (!/^BOE-[A-Z]-\d{4}-\d+$/.test(cleanId)) {
    throw new Error(`Identificador BOE inválido: "${boeId}". Formato esperado: BOE-A-YYYY-NNNN`);
  }
  const url = `${BOE_XML_ITEM_URL}${encodeURIComponent(cleanId)}`;
  const res = await fetchWithTimeout(url, 'application/xml, text/xml');
  if (!res.ok) {
    throw new Error(`No se pudo descargar ${cleanId} (HTTP ${res.status})`);
  }
  const xml = await res.text();
  const extractTag = (tag) => {
    const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
    return m ? decodeXmlEntities(m[1]).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
  };

  const titulo = extractTag('titulo');
  const departamento = extractTag('departamento');
  const rango = extractTag('rango');
  const fechaPub = extractTag('fecha_publicacion');
  const fechaVig = extractTag('fecha_vigencia');
  const textoMatch = xml.match(/<texto[^>]*>([\s\S]*?)<\/texto>/i);
  const rawBody = textoMatch ? decodeXmlEntities(textoMatch[1]) : xml;
  const cleanBody = rawBody
    .replace(/<\/(p|blockquote|h\d|li|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  const MAX_CHARS = 12000;
  const truncated = cleanBody.length > MAX_CHARS;
  return {
    id: cleanId,
    urlHtml: `https://www.boe.es/diario_boe/txt.php?id=${cleanId}`,
    urlXml: url,
    titulo,
    rango,
    departamento,
    fechaPublicacion: fechaPub,
    fechaVigencia: fechaVig,
    texto: truncated ? `${cleanBody.slice(0, MAX_CHARS)}\n\n[... TRUNCADO (${cleanBody.length} caracteres totales); consultar https://www.boe.es/diario_boe/txt.php?id=${cleanId} ...]` : cleanBody
  };
}

async function checkWatchlist(watchlistPath) {
  if (!fs.existsSync(watchlistPath)) {
    throw new Error(`No existe archivo de watchlist en: ${watchlistPath}`);
  }
  const raw = JSON.parse(fs.readFileSync(watchlistPath, 'utf8'));
  const leyes = asArray(raw.leyesTroncales);
  const seguimientos = asArray(raw.normasEnSeguimiento);

  const checks = await Promise.all(leyes.map(async (ley) => {
    const url = `${BOE_CONSOLIDADA_API}/${encodeURIComponent(ley.id)}/metadatos`;
    try {
      const res = await fetchWithTimeout(url, 'application/json');
      if (!res.ok) {
        return { ...ley, status: 'http_error', error: `HTTP ${res.status}`, actualBOE: null, changed: false };
      }
      const payload = await res.json();
      const meta = (Array.isArray(payload.data) ? payload.data[0] : payload.data) || {};
      const actualFecha = meta.fecha_actualizacion || '';
      const changed = Boolean(ley.ultimaFechaActualizacionBOE && actualFecha && actualFecha !== ley.ultimaFechaActualizacionBOE);
      return {
        ...ley,
        status: 'ok',
        actualFechaBOE: actualFecha,
        changed,
        vigenciaAgotada: meta.vigencia_agotada || 'N',
        urlConsolidada: meta.url_html_consolidada || `https://www.boe.es/buscar/act.php?id=${ley.id}`
      };
    } catch (err) {
      return {
        ...ley,
        status: 'network_error',
        error: err && err.message ? err.message : String(err),
        actualFechaBOE: null,
        changed: false
      };
    }
  }));

  return { watchlistPath, leyesTroncales: checks, normasEnSeguimiento: seguimientos };
}

function renderWatchlistMarkdown(data) {
  const lines = ['# Watchlist Legislación Consolidada y Normas en Seguimiento', ''];
  lines.push('## Leyes Troncales (API Legislación Consolidada BOE)');
  for (const l of data.leyesTroncales) {
    if (l.status !== 'ok') {
      lines.push(`- [ERROR] \`${l.id}\` (${l.alias}): ${l.error || l.status}`);
      continue;
    }
    const badge = l.changed ? '**[CAMBIO DETECTADO EN CONSOLIDACIÓN]** ' : '[SIN CAMBIOS] ';
    lines.push(`- ${badge}\`${l.id}\` · **${l.alias}** · Última actualización BOE: \`${l.actualFechaBOE}\` (Base guardada: \`${l.ultimaFechaActualizacionBOE || '-'}\`)`);
    lines.push(`  - Consolidada: ${l.urlConsolidada}`);
  }
  lines.push('', '## Normas en Seguimiento (Pendientes BOE / Vacatio Legis / CCAA)');
  for (const s of data.normasEnSeguimiento) {
    lines.push(`- **${s.id}** · ${s.estado} — ${s.titulo}`);
    lines.push(`  - Ámbito: ${s.ambito} | Vigencia prevista: ${s.fechaEntradaEnVigorPrevista}`);
  }
  lines.push('');
  return lines.join('\n');
}

function renderMarkdownDigest(daysResults) {
  const lines = ['# Radar Oficial BOE — Resumen Filtrado', ''];
  for (const day of daysResults) {
    lines.push(`## ${formatReadableDate(day.date)} (${day.date})`);
    if (day.status === 'no_publication') {
      lines.push('- Sin publicación de BOE en esta fecha (domingo o festivo nacional).', '');
      continue;
    }
    if (day.status !== 'ok') {
      lines.push(`- [ERROR DE CONSULTA] ${day.error || day.status} — Endpoint: ${day.url}`, '');
      continue;
    }

    let totalShown = 0;
    for (const sec of day.sections) {
      if (sec.items.length === 0) continue;
      lines.push(`### ${sec.nombre} (BOE n.º ${sec.diarioNumero})`);
      for (const it of sec.items) {
        totalShown += 1;
        const tag = it.relevante
          ? `**[RELEVANTE: ${it.keywords.length ? it.keywords.join(', ') : 'Ministerio/CCAA Clave'}]** `
          : '';
        lines.push(`- ${tag}\`${it.id}\` · *${it.departamento}* — ${it.titulo}`);
        lines.push(`  - HTML: ${it.urlHtml} | PDF: ${it.urlPdf}`);
      }
      lines.push('');
    }
    if (totalShown === 0) {
      lines.push('- Sin disposiciones generales ni avisos relevantes para autónomos/pymes.', '');
    }
  }
  return lines.join('\n');
}

function parseArgs(argv) {
  const args = {
    date: null,
    days: 1,
    id: null,
    checkWatchlist: false,
    watchlistPath: DEFAULT_WATCHLIST_PATH,
    json: false
  };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--date' && argv[i + 1]) {
      args.date = argv[++i].replace(/-/g, '');
    } else if (a === '--days' && argv[i + 1]) {
      args.days = Math.max(1, Math.min(31, parseInt(argv[++i], 10) || 1));
    } else if (a === '--id' && argv[i + 1]) {
      args.id = argv[++i];
    } else if (a === '--check-watchlist') {
      args.checkWatchlist = true;
    } else if (a === '--watchlist' && argv[i + 1]) {
      args.watchlistPath = path.resolve(argv[++i]);
    } else if (a === '--json') {
      args.json = true;
    }
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv);

  if (args.id) {
    const doc = await fetchBoeDispositionText(args.id);
    if (args.json) {
      console.log(JSON.stringify(doc, null, 2));
    } else {
      console.log(`# ${doc.id} — ${doc.rango || 'Disposición'}\n`);
      console.log(`- **Departamento:** ${doc.departamento}`);
      console.log(`- **Publicación:** ${doc.fechaPublicacion} | **Vigencia:** ${doc.fechaVigencia || 'Ver texto'}`);
      console.log(`- **URL Oficial:** ${doc.urlHtml}\n`);
      console.log(`## ${doc.titulo}\n`);
      console.log(doc.texto);
    }
    return;
  }

  if (args.checkWatchlist) {
    const wl = await checkWatchlist(args.watchlistPath);
    if (args.json) {
      console.log(JSON.stringify(wl, null, 2));
    } else {
      console.log(renderWatchlistMarkdown(wl));
    }
    return;
  }

  const endDate = args.date || getMadridDateString(0);
  if (!/^\d{8}$/.test(endDate)) {
    throw new Error(`Fecha inválida "${endDate}". Formato esperado: AAAAMMDD`);
  }

  const dates = [];
  for (let offset = 0; offset < args.days; offset += 1) {
    dates.push(shiftYYYYMMDD(endDate, -offset));
  }

  const results = [];
  for (const dt of dates) {
    results.push(await fetchBoeDaySummary(dt));
  }

  if (args.json) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    console.log(renderMarkdownDigest(results));
  }
}

main().catch((err) => {
  console.error(`[BOE Radar Error] ${err && err.message ? err.message : err}`);
  process.exit(1);
});
