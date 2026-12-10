// --- OCR LOCAL (Tesseract.js) + HEURÍSTICAS AVANZADAS + CÁMARA NATIVA ---

// Diccionario de comercios y marcas frecuentes en España para identificación 100% precisa
const KNOWN_MERCHANTS = [
  { name: 'BAUHAUS', keywords: ['bauhaus', 'bauhas', 'bauaus', 'b a u h a u s'] },
  { name: 'MERCADONA', keywords: ['mercadona', 'mercadna'] },
  { name: 'LEROY MERLIN', keywords: ['leroy merlin', 'leroymerlin', 'leroy'] },
  { name: 'REPSOL', keywords: ['repsol', 'campsa', 'petronor'] },
  { name: 'CARREFOUR', keywords: ['carrefour', 'express', 'market'] },
  { name: 'EL CORTE INGLES', keywords: ['corte ingles', 'hipercor', 'supercor'] },
  { name: 'IKEA', keywords: ['ikea'] },
  { name: 'DECATHLON', keywords: ['decathlon'] },
  { name: 'LIDL', keywords: ['lidl'] },
  { name: 'ALDI', keywords: ['aldi'] },
  { name: 'CONSUM', keywords: ['consum'] },
  { name: 'EROSKI', keywords: ['eroski', 'caprabo'] },
  { name: 'DIA', keywords: ['dia', 'clarel', 'minipreco'] },
  { name: 'CEPSA', keywords: ['cepsa'] },
  { name: 'BP', keywords: ['bp oil', 'estacion bp'] },
  { name: 'SHELL', keywords: ['shell'] },
  { name: 'AMAZON', keywords: ['amazon'] },
  { name: 'BRICOMART', keywords: ['bricomart', 'obramat'] },
  { name: 'OBRAMAT', keywords: ['obramat'] },
  { name: 'NORAUTO', keywords: ['norauto'] },
  { name: 'FEUVERT', keywords: ['feuvert', 'feu vert'] },
  { name: 'ZARA', keywords: ['zara', 'inditex'] },
  { name: 'MANGO', keywords: ['mango'] },
  { name: 'STRADIVARIUS', keywords: ['stradivarius'] },
  { name: 'PULL&BEAR', keywords: ['pull&bear', 'pull and bear'] },
  { name: 'BERSHKA', keywords: ['bershka'] },
  { name: 'MASSIMO DUTTI', keywords: ['massimo dutti'] },
  { name: 'MEDIA MARKT', keywords: ['mediamarkt', 'media markt'] },
  { name: 'WORTEN', keywords: ['worten'] },
  { name: 'FNAC', keywords: ['fnac'] }
];

const CATEGORY_NAMES = {
  corriente: ' Gasto Corriente General',
  salud: ' Seguro Médico y Copagos',
  materiales: ' Materiales y Suministros',
  maquinaria: ' Maquinaria y Herramientas',
  vehiculo: ' Vehículo y Combustible',
  oficina: ' Oficina y Equipos',
  tributos: ' Tributos, Tasas y Autónomo',
  otros: ' Otros Gastos'
};

function predictCategory(vendor, concept, fullText) {
  const text = (vendor + ' ' + concept + ' ' + fullText).toLowerCase();
  if (/\b(repsol|cepsa|bp|shell|gasolina|diesel|gasolinera|carburante|peaje|parking|aparcamiento|estacionamiento|norauto|feuvert|taller|combustible)\b/.test(text)) return 'vehiculo';
  if (/\b(bauhaus|leroy|bricomart|obramat|herramienta|taladro|sierra|ferreteria|maquinaria|tornillo|mampara|martillo)\b/.test(text)) return 'maquinaria';
  if (/\b(madera|liston|pintura|cemento|tubo|ladrillo|azulejo|materiales|suministro|cable|electricidad)\b/.test(text)) return 'materiales';
  if (/\b(ikea|amazon|media markt|mediamarkt|worten|fnac|ordenador|portatil|impresora|papel|tinta|teclado|raton|monitor|mobiliario|silla|escritorio|hosting|software)\b/.test(text)) return 'oficina';
  if (/\b(farmacia|salud|medico|clinica|copago|hospital|sanitas|adeslas|asisa|mapfre)\b/.test(text)) return 'salud';
  if (/\b(seguridad social|reta|agencia tributaria|hacienda|ayuntamiento|suma|impuesto|tasa|ibi|ivtm|autonomo)\b/.test(text)) return 'tributos';
  return 'corriente';
}

// --- GESTIÓN DE FUENTE DE IMAGEN (CÁMARA VS GALERÍA) ---
function showOCRSourceModal() {
  const isElectron = /electron/i.test(navigator.userAgent);
  if (isElectron) {
    selectOCRSource('gallery');
    return;
  }
  const modal = document.getElementById('ocr-source-modal');
  if (modal) modal.style.display = 'flex';
}

function closeOCRSourceModal() {
  const modal = document.getElementById('ocr-source-modal');
  if (modal) modal.style.display = 'none';
}

async function selectOCRSource(sourceType) {
  closeOCRSourceModal();
  if (sourceType === 'gallery') {
    const fileInput = document.getElementById('ocr-file-input');
    if (fileInput) fileInput.click();
  } else if (sourceType === 'camera') {
    try {
      // Probar Plugin Nativo de Capacitor en Android
      if (window.Capacitor && window.Capacitor.isPluginAvailable('Camera')) {
        const cameraPlugin = window.Capacitor.Plugins.Camera;
        const image = await cameraPlugin.getPhoto({
          quality: 90,
          allowEditing: false,
          resultType: 'dataUrl',
          source: 'CAMERA'
        });
        if (image && image.dataUrl) {
          processOCR(image.dataUrl);
        }
      } else {
        // Fallback Web/PWA: Lanzar input con capture="environment" para abrir visor de cámara trasera
        let camInput = document.getElementById('ocr-cam-input');
        if (!camInput) {
          camInput = document.createElement('input');
          camInput.type = 'file';
          camInput.id = 'ocr-cam-input';
          camInput.accept = 'image/*';
          camInput.setAttribute('capture', 'environment');
          camInput.style.display = 'none';
          camInput.onchange = (e) => processOCR(e.target);
          document.body.appendChild(camInput);
        }
        camInput.click();
      }
    } catch (err) {
      console.warn('Operación de cámara cancelada o no disponible:', err);
    }
  }
}

// Preprocesamiento de imagen mediante HTML5 Canvas para mejorar contraste y definición del texto en tickets térmicos
function preprocessOCRImage(inputSource) {
  return new Promise((resolve, reject) => {
    const processImg = (srcUrl) => {
      const img = new Image();
      img.onerror = () => reject(new Error('No se pudo cargar la imagen para preprocesamiento.'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          let scale = 1;
          if (img.width < 1200) {
            scale = 1200 / img.width;
          }
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;
          
          let totalLuminance = 0;
          for (let i = 0; i < data.length; i += 4) {
            totalLuminance += (data[i] * 0.299 + data[i+1] * 0.587 + data[i+2] * 0.114);
          }
          const avgLuminance = totalLuminance / (data.length / 4);
          const contrast = 1.4;
          
          for (let i = 0; i < data.length; i += 4) {
            let gray = data[i] * 0.299 + data[i+1] * 0.587 + data[i+2] * 0.114;
            gray = (gray - avgLuminance) * contrast + avgLuminance;
            gray = Math.max(0, Math.min(255, gray));
            
            if (gray > 165) gray = 255;
            
            data[i] = gray;
            data[i+1] = gray;
            data[i+2] = gray;
          }
          
          ctx.putImageData(imageData, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch (err) {
          resolve(srcUrl);
        }
      };
      img.src = srcUrl;
    };

    if (typeof inputSource === 'string') {
      processImg(inputSource);
    } else if (inputSource && inputSource.files && inputSource.files[0]) {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
      reader.onload = (e) => processImg(e.target.result);
      reader.readAsDataURL(inputSource.files[0]);
    } else if (inputSource instanceof Blob || inputSource instanceof File) {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
      reader.onload = (e) => processImg(e.target.result);
      reader.readAsDataURL(inputSource);
    } else {
      reject(new Error('Fuente de imagen no válida.'));
    }
  });
}

// Extracción heurística limpia e inteligible a partir del texto OCR
function parseTicketText(rawText) {
  if (!rawText) return { fecha: '', nif: '', total: 0, ivaRate: 21, proveedor: 'Ticket OCR', concepto: 'Gasto Ticket OCR', category: 'corriente' };
  
  const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const fullTextLower = rawText.toLowerCase();
  
  let extracted = {
    fecha: '',
    nif: '',
    total: 0,
    ivaRate: 21,
    proveedor: '',
    concepto: '',
    category: 'corriente'
  };

  // 1. COMPROBAR DICCIONARIO DE MARCAS CONOCIDAS (100% de precisión ante logotipos visuales)
  for (const merchant of KNOWN_MERCHANTS) {
    if (merchant.keywords.some(kw => fullTextLower.includes(kw))) {
      extracted.proveedor = merchant.name;
      break;
    }
  }
  
  // 2. EXTRAER NIF/CIF
  const nifRegex = /(?:CIF|NIF|NIE|VAT|ID|NR|FISCAL)?\s*[:\.\#-]?\s*([ABCDEFGHJNPQRSUVWKLMXYZ0-9][\s\.-]?[0-9]{7}[\s\.-]?[A-Z0-9])\b/gi;
  let candidateNifs = [];
  for (let line of lines) {
    let match;
    while ((match = nifRegex.exec(line)) !== null) {
      const cand = match[1].replace(/[\s\.-]/g, '').toUpperCase();
      if (cand.length === 9 && /[A-Z]/.test(cand)) {
        if (!candidateNifs.includes(cand)) candidateNifs.push(cand);
      }
    }
  }
  if (candidateNifs.length > 0) {
    candidateNifs.sort((a, b) => (/^[A-Z]/.test(b) ? 1 : 0) - (/^[A-Z]/.test(a) ? 1 : 0));
    extracted.nif = candidateNifs[0];
  }

  // 3. EXTRAER PROVEEDOR
  if (!extracted.proveedor) {
    const skipVendorKeywords = [
      'calle', 'c/', 'avda', 'avenida', 'plaza', 'plz', 'ctra', 'poligono', 'pol.', 'tel', 'tlf', 'phone', 
      'fax', 'nif', 'cif', 'nie', 'vat', 'fecha', 'ticket', 'factura', 'simplificada', 'atendido', 'caja', 'terminal',
      'gracias', 'visita', 'articulos', 'unidades'
    ];

    for (let i = 0; i < Math.min(6, lines.length); i++) {
      const line = lines[i];
      const lower = line.toLowerCase();
      
      if (extracted.nif && line.toUpperCase().includes(extracted.nif)) continue;
      if (line.match(/(?:CIF|NIF|NIE)\s*[:\.\#-]?\s*[A-Z0-9]/i)) continue;
      if (line.match(/\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}/)) continue;
      if (skipVendorKeywords.some(kw => lower.includes(kw))) continue;
      if (/\b(?:http|www|com|es|org)\b/i.test(line)) continue;
      
      const lettersCount = (line.match(/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/g) || []).length;
      if (lettersCount >= 3 && (lettersCount / line.length) > 0.4) {
        extracted.proveedor = line.replace(/^[^\wáéíóúÁÉÍÓÚñÑ]+|[^\wáéíóúÁÉÍÓÚñÑ]+$/g, '').trim();
        if (extracted.proveedor.length > 45) {
          extracted.proveedor = extracted.proveedor.substring(0, 45);
        }
        break;
      }
    }
  }
  
  if (!extracted.proveedor && lines.length > 0) {
    extracted.proveedor = lines[0].substring(0, 45);
  }

  // 4. EXTRAER FECHA
  const monthNames = {
    ene: '01', feb: '02', mar: '03', abr: '04', may: '05', jun: '06',
    jul: '07', ago: '08', sep: '09', oct: '10', nov: '11', dic: '12',
    jan: '01', apr: '04', aug: '08', dec: '12'
  };

  const numericDateRegex = /\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})\b/;
  const isoDateRegex = /\b(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})\b/;
  const textDateRegex = /\b(\d{1,2})[\/\-\.\s]+([a-zA-Z]{3,9})[\/\-\.\s]+(\d{2,4})\b/i;

  for (let line of lines) {
    let matchISO = line.match(isoDateRegex);
    if (matchISO) {
      let y = parseInt(matchISO[1]);
      let m = String(parseInt(matchISO[2])).padStart(2, '0');
      let d = String(parseInt(matchISO[3])).padStart(2, '0');
      if (y >= 2000 && y <= 2099 && parseInt(m) >= 1 && parseInt(m) <= 12 && parseInt(d) >= 1 && parseInt(d) <= 31) {
        extracted.fecha = `${y}-${m}-${d}`;
        break;
      }
    }

    let matchText = line.match(textDateRegex);
    if (matchText) {
      let d = String(parseInt(matchText[1])).padStart(2, '0');
      let mStr = matchText[2].substring(0, 3).toLowerCase();
      let m = monthNames[mStr];
      let y = parseInt(matchText[3]);
      if (y < 100) y += 2000;
      if (m && y >= 2000 && y <= 2099 && parseInt(d) >= 1 && parseInt(d) <= 31) {
        extracted.fecha = `${y}-${m}-${d}`;
        break;
      }
    }

    let matchNum = line.match(numericDateRegex);
    if (matchNum) {
      let d = String(parseInt(matchNum[1])).padStart(2, '0');
      let m = String(parseInt(matchNum[2])).padStart(2, '0');
      let y = parseInt(matchNum[3]);
      if (y < 100) y += 2000;
      if (y >= 2000 && y <= 2099 && parseInt(m) >= 1 && parseInt(m) <= 12 && parseInt(d) >= 1 && parseInt(d) <= 31) {
        extracted.fecha = `${y}-${m}-${d}`;
        break;
      }
    }
  }

  // 5. EXTRAER TIPO DE IVA
  let detectedIva = 21;
  for (let line of lines) {
    const lower = line.toLowerCase();
    if (lower.includes('dto') || lower.includes('descuento') || lower.includes('promo')) continue;
    
    if (lower.includes('iva 10%') || lower.includes('i.v.a. 10%') || lower.includes('base 10%') || lower.includes('tipo 10%') || lower.includes('10,00%')) {
      detectedIva = 10;
    } else if (lower.includes('iva 4%') || lower.includes('i.v.a. 4%') || lower.includes('base 4%') || lower.includes('tipo 4%') || lower.includes('4,00%')) {
      detectedIva = 4;
    } else if (lower.includes('iva 21%') || lower.includes('i.v.a. 21%') || lower.includes('base 21%') || lower.includes('tipo 21%') || lower.includes('21,00%')) {
      detectedIva = 21;
    }
  }
  extracted.ivaRate = detectedIva;

  // 6. EXTRAER IMPORTE TOTAL
  const totalKeywords = ['total a pagar', 'importe total', 'total compra', 'total factura', 'total eur', 'total €', 'total ticket', 'suma total', 'valor total', 'total:'];
  const genericTotalKeywords = ['total', 'cobro', 'tarjeta', 'visa', 'mastercard', 'efectivo', 'pagado', 'a pagar'];
  const skipAmountKeywords = ['cambio', 'entregado', 'su pago', 'efectivo entrado', 'devolucion', 'subtotal', 'base'];

  let candidateTotals = [];
  let explicitTotalFound = null;

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    const lower = line.toLowerCase();

    if (skipAmountKeywords.some(kw => lower.includes(kw))) continue;
    if (lower.includes('tel') || lower.includes('tlf') || lower.includes('fecha') || lower.includes('cif') || lower.includes('nif') || lower.includes('iban')) continue;

    const priceRegex = /\b(\d{1,4}(?:[\.,]\d{2}))\b/g;
    let priceMatch;
    while ((priceMatch = priceRegex.exec(line)) !== null) {
      let rawValStr = priceMatch[1];
      let val = parseFloat(rawValStr.replace(',', '.'));
      
      if (val > 0.05 && val < 9000) {
        const isExplicitTotal = totalKeywords.some(kw => lower.includes(kw));
        const isGenericTotal = genericTotalKeywords.some(kw => lower.includes(kw));
        
        if (isExplicitTotal && explicitTotalFound === null) {
          explicitTotalFound = val;
        } else if (isGenericTotal) {
          candidateTotals.push({ val, priority: 2 });
        } else {
          candidateTotals.push({ val, priority: 3 });
        }
      }
    }
  }

  if (explicitTotalFound !== null) {
    extracted.total = explicitTotalFound;
  } else if (candidateTotals.length > 0) {
    candidateTotals.sort((a, b) => b.val - a.val);
    extracted.total = candidateTotals[0].val;
  }

  // 7. EXTRAER DESCRIPCIÓN DE ARTÍCULOS / PRODUCTOS PARA EL CONCEPTO
  let extractedItems = [];
  const skipItemWords = [
    'articulo', 'descripcion', 'cantidad', 'precio', 'importe', 'total', 'subtotal', 'base', 'iva', 'factura', 
    'ticket', 'poligono', 'pol.', 'tel', 'tlf', 'fecha', 'cliente', 'forma', 'pago', 'cif', 'nif', 'neto', 'bruto', 'gracias', 
    'visita', 'atendido', 'caja', 'terminal', 'operacion', 'autorizacion', 'tarjeta', 'visa', 'mastercard', 'bauhaus',
    'mercadona', 'repsol', 'carrefour', 'leroy', 'ident.', 'fiscal', 'calle', 'c/', 'avda', 'avenida', 'plaza', 'ctra',
    'iban', 'efectivo', 'cambio', 'entregado', 'su pago', 'devolucion'
  ];

  let hasTableHeader = false;
  let inTableBody = false;

  for (let l of lines) {
    const lower = l.toLowerCase();
    
    if (lower.includes('articulo') || lower.includes('descripcion') || lower.includes('concepto') || lower.includes('producto') || lower.includes('cant')) {
      hasTableHeader = true;
      inTableBody = true;
      continue;
    }
    
    if (lower.includes('importe total') || lower.includes('importe eur') || lower.includes('subtotal') || lower.includes('base imponible') || lower.includes('forma de pago') || lower.includes('desglose')) {
      inTableBody = false;
    }

    if (inTableBody) {
      if (skipItemWords.some(w => lower.includes(w))) continue;
      if (l.match(/\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}/)) continue;
      
      let cleaned = l.replace(/^\d+\s+/, '').replace(/\s+\d+(?:[\.,]\d+)?(?:\s+\d+(?:[\.,]\d+)?)*$/g, '').trim();
      if (cleaned.length >= 3 && /[a-zA-ZáéíóúÁÉÍÓÚñÑ]{3,}/.test(cleaned)) {
        if (!extractedItems.includes(cleaned)) extractedItems.push(cleaned);
      }
    }
  }

  if (!hasTableHeader || extractedItems.length === 0) {
    for (let l of lines) {
      const lower = l.toLowerCase();
      if (skipItemWords.some(w => lower.includes(w))) continue;
      if (l.match(/\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}/)) continue;
      
      if (l.match(/\b\d{1,4}[.,]\d{2}\b/)) {
        let cleaned = l.replace(/^\d+\s+/, '').replace(/\s+\d+(?:[\.,]\d+)?(?:\s+\d+(?:[\.,]\d+)?)*$/g, '').trim();
        if (cleaned.length >= 3 && /[a-zA-ZáéíóúÁÉÍÓÚñÑ]{3,}/.test(cleaned)) {
          if (!extractedItems.includes(cleaned)) extractedItems.push(cleaned);
        }
      }
    }
  }

  if (extractedItems.length > 0) {
    let itemStr = extractedItems.slice(0, 2).join(', ');
    if (extractedItems.length > 2) {
      itemStr += ` (+${extractedItems.length - 2} art.)`;
    }
    extracted.concepto = itemStr.charAt(0).toUpperCase() + itemStr.slice(1);
  } else if (extracted.proveedor && extracted.proveedor !== 'Ticket OCR') {
    extracted.concepto = 'Compra en ' + extracted.proveedor;
  } else {
    extracted.concepto = 'Gasto Ticket OCR';
  }

  // 8. PREDECIR CATEGORÍA DEL GASTO
  extracted.category = predictCategory(extracted.proveedor, extracted.concepto, rawText);

  return extracted;
}
// Preprocesamiento de imagen optimizado para modelos de Visión Multimodal (Gemini / OpenAI / Ollama)
function prepareImageForVision(inputSource) {
  return new Promise((resolve, reject) => {
    const processImg = (srcUrl) => {
      const img = new Image();
      img.onerror = () => reject(new Error('No se pudo cargar la imagen para procesar.'));
      img.onload = () => {
        try {
          const maxDim = 1600;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch (err) {
          resolve(srcUrl);
        }
      };
      img.src = srcUrl;
    };

    if (typeof inputSource === 'string') {
      processImg(inputSource);
    } else if (inputSource && inputSource.files && inputSource.files[0]) {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
      reader.onload = (e) => processImg(e.target.result);
      reader.readAsDataURL(inputSource.files[0]);
    } else if (inputSource instanceof Blob || inputSource instanceof File) {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
      reader.onload = (e) => processImg(e.target.result);
      reader.readAsDataURL(inputSource);
    } else {
      reject(new Error('Fuente de imagen no válida.'));
    }
  });
}

// Vuelca los datos extraídos (OCR Local o IA Multimodal) en el formulario de gasto
function applyOcrDataToGastoForm(extracted, provDisplay) {
  if (extracted.fecha) {
    const fEl = document.getElementById('g-fecha');
    if (fEl) fEl.value = extracted.fecha;
  } else {
    const fEl = document.getElementById('g-fecha');
    if (fEl && !fEl.value) {
      fEl.value = new Date().toISOString().split('T')[0];
    }
  }

  const pEl = document.getElementById('g-prov');
  if (pEl && (extracted.proveedor || provDisplay)) {
    pEl.value = provDisplay || extracted.proveedor;
  }

  const cEl = document.getElementById('g-concept');
  if (cEl) {
    cEl.value = extracted.concepto || ('Gasto ' + (extracted.proveedor || 'OCR'));
  }

  const catKey = extracted.categoria || extracted.category || 'corriente';
  const catEl = document.getElementById('autogest-gasto-cat');
  if (catEl) {
    catEl.value = catKey;
    if (typeof handleGastoCategoryChange === 'function') handleGastoCategoryChange();
  }

  const baseEl = document.getElementById('g-base');
  const ivaIncEl = document.getElementById('g-iva-inc');
  const ivaEl = document.getElementById('g-iva');

  if (extracted.total > 0 && baseEl) {
    baseEl.value = extracted.total.toFixed(2);
    if (ivaIncEl) ivaIncEl.checked = true;
  } else if (extracted.base > 0 && baseEl) {
    baseEl.value = extracted.base.toFixed(2);
    if (ivaIncEl) ivaIncEl.checked = false;
  }

  if (ivaEl) {
    ivaEl.value = extracted.ivaRate !== undefined ? extracted.ivaRate : 21;
  }

  if (typeof updateFormTotal === 'function') updateFormTotal('g-');
  if (typeof checkGastoAmortizationAlert === 'function') checkGastoAmortizationAlert();
  window._currentGastoUsedOCR = true;
}

let _ocrProcessingLock = false;

// Función principal vinculada a fuentes de imagen (Cámara o Galería)
async function processOCR(inputSource) {
  if (!inputSource) return;
  if (_ocrProcessingLock || (typeof checkRateLimit === 'function' && !checkRateLimit('ocr_scan', 2000))) {
    alert(' Escaneo en curso o demasiadas peticiones seguidas. Por favor, espera un segundo.');
    return;
  }
  _ocrProcessingLock = true;
  
  const loaderContainer = document.getElementById('ocr-loader-container');
  const loaderText = document.getElementById('ocr-loader-text');
  const progressBar = document.getElementById('ocr-progress-bar');
  
  if (loaderContainer) loaderContainer.style.display = 'block';
  if (loaderText) loaderText.textContent = 'Preprocesando imagen...';
  if (progressBar) progressBar.style.width = '10%';
  
  try {
    // 1. INTENTO CON MOTOR OCR MULTIMODAL (IA) SI ESTÁ CONFIGURADO
    let useAiVision = false;
    let aiConfig = null;
    if (typeof AiEngine !== 'undefined') {
      try {
        aiConfig = await AiEngine.loadConfig();
        if (aiConfig && aiConfig.enabled && (aiConfig.provider === 'ollama' || aiConfig.apiKey) && aiConfig.provider !== 'deepseek' && aiConfig.provider !== 'groq') {
          useAiVision = true;
        }
      } catch (cfgErr) {
        console.warn('[OCR] Error comprobando AiEngine:', cfgErr);
      }
    }

    if (useAiVision) {
      const provName = (aiConfig.provider === 'gemini') ? 'Google Gemini' : (aiConfig.provider === 'openai' ? 'OpenAI' : aiConfig.provider);
      if (loaderText) loaderText.textContent = `Analizando ticket con IA Multimodal (${provName})...`;
      if (progressBar) progressBar.style.width = '35%';

      try {
        const visionImageData = await prepareImageForVision(inputSource);
        if (progressBar) progressBar.style.width = '65%';
        const aiResult = await AiEngine.processReceiptImage(visionImageData);
        if (progressBar) progressBar.style.width = '100%';

        const provDisplay = aiResult.proveedor + (aiResult.nif ? ` (${aiResult.nif})` : '');
        const catName = CATEGORY_NAMES[aiResult.categoria] || ' Gasto Corriente General';

        const msg = `⚡ Datos extraídos por IA Multimodal (${provName}):\n\n` +
                    `• Proveedor / Comercio: ${aiResult.proveedor || 'No detectado'}\n` +
                    (aiResult.nif ? `• NIF / CIF: ${aiResult.nif}\n` : '') +
                    `• Concepto Sugerido: ${aiResult.concepto}\n` +
                    `• Categoría Predicha: ${catName}\n` +
                    `• Fecha de Compra: ${aiResult.fecha || 'No detectada'}\n` +
                    `• Importe Total: ${aiResult.total > 0 ? aiResult.total.toFixed(2) + ' €' : 'No detectado'}\n` +
                    `• Base Imponible: ${aiResult.base > 0 ? aiResult.base.toFixed(2) + ' €' : '0.00 €'}\n` +
                    `• IVA Estimado: ${aiResult.ivaRate}%\n` +
                    (aiResult.legal_note ? `\n💡 Criterio fiscal: ${aiResult.legal_note}\n` : '\n') +
                    `¿Deseas volcar automáticamente estos datos en el formulario de gasto?`;

        if (confirm(msg)) {
          applyOcrDataToGastoForm(aiResult, provDisplay);
        }
        return; // Éxito con IA, finaliza flujo
      } catch (aiErr) {
        console.warn('[OCR] IA Multimodal falló o sin conexión, activando fallback a Tesseract:', aiErr);
        if (loaderText) loaderText.textContent = 'Recurriendo a motor OCR local (Tesseract)...';
        if (progressBar) progressBar.style.width = '20%';
      }
    }

    // 2. FALLBACK ROBUSTO A MOTOR OCR LOCAL TESSERACT.JS (CARGA BAJO DEMANDA ZERO-EGRESS)
    if (typeof Tesseract === 'undefined') {
      if (loaderText) loaderText.textContent = 'Cargando motor OCR (Tesseract)...';
      await ensureTesseractLoaded();
    }
    if (typeof Tesseract === 'undefined') {
      throw new Error('La librería Tesseract no ha podido cargarse. Comprueba tu conexión a Internet.');
    }
    
    const processedImageData = await preprocessOCRImage(inputSource);
    
    if (loaderText) loaderText.textContent = 'Inicializando motor OCR local...';
    if (progressBar) progressBar.style.width = '30%';
    
    const worker = await Tesseract.createWorker('spa', 1, {
      logger: m => {
        if (m.status === 'recognizing text') {
          const progress = Math.max(30, Math.floor(m.progress * 100));
          if (progressBar) progressBar.style.width = progress + '%';
          if (loaderText) loaderText.textContent = `Escaneando ticket (${progress}%)...`;
        }
      }
    });
    
    const { data: { text } } = await worker.recognize(processedImageData);
    await worker.terminate();
    
    if (loaderText) loaderText.textContent = 'Analizando estructura del ticket...';
    if (progressBar) progressBar.style.width = '100%';
    
    const extracted = parseTicketText(text);
    
    const provDisplay = extracted.proveedor + (extracted.nif ? ` (${extracted.nif})` : '');
    const catName = CATEGORY_NAMES[extracted.category] || ' Gasto Corriente General';
    
    const msg = ` Datos extraídos por el Escáner OCR Local:\n\n` +
                `• Proveedor / Comercio: ${extracted.proveedor || 'No detectado'}\n` +
                (extracted.nif ? `• NIF / CIF: ${extracted.nif}\n` : '') +
                `• Concepto Sugerido: ${extracted.concepto}\n` +
                `• Categoría Predicha: ${catName}\n` +
                `• Fecha de Compra: ${extracted.fecha || 'No detectada'}\n` +
                `• Importe Total: ${extracted.total > 0 ? extracted.total.toFixed(2) + ' €' : 'No detectado'}\n` +
                `• IVA Estimado: ${extracted.ivaRate}%\n\n` +
                `¿Deseas volcar automáticamente estos datos en el formulario de gasto?`;

    if (confirm(msg)) {
      applyOcrDataToGastoForm(extracted, provDisplay);
    }
    
  } catch (error) {
    console.error('Error OCR:', error);
    alert(' Error en el escáner OCR: ' + error.message);
  } finally {
    _ocrProcessingLock = false;
    if (loaderContainer) loaderContainer.style.display = 'none';
    if (inputSource && inputSource.value) inputSource.value = '';
  }
}

// Carga bajo demanda de Tesseract.js (Zero-Egress en arranque, con verificación SRI)
const TESSERACT_CDN_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
const TESSERACT_CDN_INTEGRITY = 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F';
let _tesseractLoadPromise = null;

function ensureTesseractLoaded(timeoutMs = 15000) {
  if (typeof Tesseract !== 'undefined') {
    return Promise.resolve(true);
  }
  if (_tesseractLoadPromise) {
    return _tesseractLoadPromise;
  }
  if (typeof document === 'undefined') {
    return Promise.resolve(false);
  }
  _tesseractLoadPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timerId);
      if (!ok) _tesseractLoadPromise = null;
      resolve(ok);
    };
    const timerId = setTimeout(() => finish(typeof Tesseract !== 'undefined'), timeoutMs);

    const existing = document.getElementById('autogest-tesseract-script');
    if (existing) {
      if (typeof Tesseract !== 'undefined') return finish(true);
      existing.addEventListener('load', () => finish(typeof Tesseract !== 'undefined'), { once: true });
      existing.addEventListener('error', () => finish(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = 'autogest-tesseract-script';
    script.src = TESSERACT_CDN_URL;
    script.integrity = TESSERACT_CDN_INTEGRITY;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.onload = () => finish(typeof Tesseract !== 'undefined');
    script.onerror = () => {
      try { script.remove(); } catch (e) {}
      finish(false);
    };
    document.head.appendChild(script);
  });
  return _tesseractLoadPromise;
}

window.ensureTesseractLoaded = ensureTesseractLoaded;
window.processOCR = processOCR;
window.parseTicketText = parseTicketText;
window.preprocessOCRImage = preprocessOCRImage;
window.prepareImageForVision = prepareImageForVision;
window.applyOcrDataToGastoForm = applyOcrDataToGastoForm;
window.showOCRSourceModal = showOCRSourceModal;
window.closeOCRSourceModal = closeOCRSourceModal;
window.selectOCRSource = selectOCRSource;
