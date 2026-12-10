/**
 * ==========================================================================
 * AUTOGEST V2 - UNIVERSAL AI ENGINE & BYOK MULTI-PROVIDER ADAPTER
 * (www/ai_engine.js)
 * 
 * Zero-Middleman Architecture | Local-First Sovereign Privacy
 * Providers Supported:
 *   - Google Gemini (gemini-3.6-flash / gemini-3.5-flash-lite) [Recommended / Free Tier]
 *   - OpenAI (gpt-4o-mini / gpt-4o)
 *   - Anthropic Claude (claude-3-5-haiku / claude-3-5-sonnet)
 *   - DeepSeek (deepseek-chat)
 *   - Groq (llama-3.3-70b-versatile / mixtral-8x7b-32768)
 *   - Ollama / Local (http://localhost:11434 - 100% Offline, Zero-Egress)
 * ==========================================================================
 */

(function (global) {
  'use strict';

  // Modelos de Gemini retirados o con latencia degradada en Free Tier que migran al default estable
  const MIGRATED_GEMINI_MODELS = new Set([
    'gemini-2.0-flash',
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-2.5-flash',
    'gemini-3.8-flash'
  ]);

  function normalizeGeminiModel(model) {
    if (!model || MIGRATED_GEMINI_MODELS.has(model)) {
      return PROVIDERS.gemini.defaultModel;
    }
    return model;
  }

  // --- Constantes de Proveedores y Modelos Oficiales ---
  const PROVIDERS = {
    gemini: {
      name: 'Google Gemini',
      badge: 'Recomendado (Capa Gratuita)',
      defaultModel: 'gemini-3.6-flash',
      models: ['gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'],
      requiresKey: true,
      hasBaseUrl: false,
      consoleUrl: 'https://aistudio.google.com/app/apikey'
    },
    openai: {
      name: 'OpenAI (ChatGPT)',
      badge: 'Estándar de la Industria',
      defaultModel: 'gpt-4o-mini',
      models: ['gpt-4o-mini', 'gpt-4o'],
      requiresKey: true,
      hasBaseUrl: false,
      consoleUrl: 'https://platform.openai.com/api-keys'
    },
    anthropic: {
      name: 'Anthropic Claude',
      badge: 'Alta Precisión Contable',
      defaultModel: 'claude-3-5-haiku-20241022',
      models: ['claude-3-5-haiku-20241022', 'claude-3-5-sonnet-20241022'],
      requiresKey: true,
      hasBaseUrl: false,
      consoleUrl: 'https://console.anthropic.com/settings/keys'
    },
    deepseek: {
      name: 'DeepSeek',
      badge: 'Ultra-Económico',
      defaultModel: 'deepseek-chat',
      models: ['deepseek-chat', 'deepseek-reasoner'],
      requiresKey: true,
      hasBaseUrl: false,
      consoleUrl: 'https://platform.deepseek.com/api_keys'
    },
    groq: {
      name: 'Groq (Llama / Mixtral)',
      badge: 'Ultra-Rápido (<300ms)',
      defaultModel: 'llama-3.3-70b-versatile',
      models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768'],
      requiresKey: true,
      hasBaseUrl: false,
      consoleUrl: 'https://console.groq.com/keys'
    },
    ollama: {
      name: 'Ollama / Servidor Local',
      badge: 'Privacidad 100% Offline (Zero-Egress)',
      defaultModel: 'llama3.2',
      models: ['llama3.2', 'qwen2.5', 'mistral'],
      requiresKey: false,
      hasBaseUrl: true,
      defaultBaseUrl: 'http://localhost:11434',
      consoleUrl: 'https://ollama.com/'
    }
  };

  // --- Prompt del Sistema: Cerebro Contable & Fiscal Español ---
  const FISCAL_SYSTEM_INSTRUCTION = `Eres el Asistente Contable y Fiscal de AUTOGEST, software de gestión financiera local-first para autónomos, micropymes y particulares en España.
Tu función es interpretar las solicitudes del usuario en lenguaje natural o dictado por voz y convertirlas en una ACCIÓN ESTRUCTURADA en formato JSON estricto.

REGLAS FISCALES Y CONTABLES OBLIGATORIAS (ESPAÑA):
1. Tipos de IVA vigentes:
   - 21% (General: suministros, telefonía, informática, asesoría, vehículos comerciales, honorarios profesionales).
   - 10% (Reducido: hostelería, transporte de viajeros, alimentos básicos no superreducidos, reformas de vivienda habitual según normativa).
   - 4% (Superreducido: pan, leche, frutas, verduras, libros, periódicos, medicamentos humanos).
   - 0% (Exento: operaciones médicas/sanitarias oficiales, formación reglada, o inversión del sujeto pasivo ISP).

2. Retenciones de IRPF en compras/facturas recibidas:
   - 15% (Profesionales independientes / honorarios generales).
   - 7% (Nuevos autónomos en sus 3 primeros años si lo solicitan).
   - 19% (Alquiler de locales u oficinas de actividad).
   - 0% (Facturas emitidas por sociedades mercantiles SL/SA o autónomos sin retención).

3. Categorías de Gastos estándar en AUTOGEST:
   'corriente', 'alquiler', 'salud', 'hogar_suministros', 'alimentacion', 'seguros', 'tributos_municipales', 'ocio_donaciones', 'materiales', 'maquinaria', 'vehiculo', 'oficina', 'tributos', 'dietas', 'atenciones', 'otros'.

4. Criterios de deducibilidad clave:
   - Vehículo turismo: Deducible al 50% en IRPF e IVA salvo vehículo comercial/industrial exclusivo (100%).
   - Dietas / Restaurante: Deducibles si son en días laborables, por motivo de trabajo y pagadas con tarjeta (máx. 26,67 €/día en España o 53,34 € con pernocta).
   - Suministros vivienda habitual para teletrabajadores: 30% de la proporción de metros cuadrados afectos a la actividad.

ESTRUCTURA DE RESPUESTA OBLIGATORIA (SOLO JSON VÁLIDO SIN TEXTO EXTRA NI RODEOS):
{
  "action": "crear_gasto" | "crear_factura" | "crear_presupuesto" | "simular_impuesto" | "consulta_analitica" | "consulta_general",
  "confidence": 0.0 a 1.0,
  "summary": "Breve resumen en una frase amigable para mostrar en la tarjeta de confirmación",
  "payload": {
    // Si action === "crear_gasto":
    "fecha": "YYYY-MM-DD",
    "proveedor": "Nombre del proveedor o comercio",
    "nif": "NIF o CIF si se proporcionó o vacío",
    "concepto": "Descripción clara del gasto",
    "base": 0.00,
    "iva_rate": 21,
    "iva_amount": 0.00,
    "irpf_rate": 0,
    "irpf_amount": 0.00,
    "total": 0.00,
    "categoria": "una de las categorías válidas de AUTOGEST",
    "deducible": true | false,
    "tipo": "corriente" | "inversion",
    "bolsillo": "empresa" | "personal",
    
    // Si action === "crear_factura" o "crear_presupuesto":
    "fecha": "YYYY-MM-DD",
    "cliente": "Nombre o Razón Social del cliente",
    "nif": "NIF/CIF si aplica",
    "items": [
      { "descripcion": "Concepto o línea", "cantidad": 1, "precio": 0.00, "iva_rate": 21 }
    ],
    "retencion_rate": 0,
    "total": 0.00,

    // Si action === "consulta_analitica" (consultas sobre cobros pendientes, clientes clave, gastos agregados o balance):
    "queryType": "facturas_pendientes" | "top_clientes" | "gastos_por_categoria" | "resumen_periodo",
    "periodo": "mes" | "trimestre" | "año" | "todo",
    "categoria": "categoria_opcional_si_aplica",
    "filtroTexto": "texto_libre_de_filtro",

    // Si action === "consulta_general" (dudas del usuario, funcionamiento de la app, preguntas sobre su API key/privacidad o fiscalidad general):
    "respuesta": "Texto completo, didáctico y amigable resolviendo la duda del usuario",

    // Si action === "simular_impuesto":
    "periodo": "1T" | "2T" | "3T" | "4T" | "actual"
  },
  "legal_note": "Explicación breve de por qué se asignó ese IVA, retención o categoría contable"
}`;

  // --- Prompt del Sistema: OCR Multimodal Especializado en Tickets y Facturas ---
  const RECEIPT_OCR_SYSTEM_INSTRUCTION = `Eres el Motor OCR Multimodal de Alta Precisión de AUTOGEST para tickets y facturas en España.
Tu tarea es examinar la imagen del documento comercial y extraer los datos fiscales, mercantiles y económicos con máximo rigor contable.

REGLAS DE EXTRACCIÓN:
1. Proveedor / Comercio: Nombre comercial o denominación social legible (ej. "MERCADONA S.A.", "REPSOL", "LEROY MERLIN", "BAUHAUS").
2. NIF / CIF: Código fiscal español del emisor (ej. B12345678, A28000000). Si no aparece, deja "".
3. Fecha: Fecha de expedición en formato YYYY-MM-DD. Si solo aparece día y mes, asume el año actual. Si es ilegible, deja "".
4. Concepto: Descripción representativa y concisa (ej. "Combustible Diésel", "Materiales fontanería", "Dietas almuerzo", "Material oficina").
5. Categoría: Asigna exactamente una de las categorías válidas de AUTOGEST:
   'vehiculo', 'hogar_suministros', 'dietas', 'oficina', 'materiales', 'corriente', 'salud', 'maquinaria', 'tributos', 'alquiler', 'otros'.
6. Datos Económicos:
   - "base": Importe de la base imponible en euros (número con 2 decimales).
   - "iva_rate": Tipo de IVA en porcentaje (21, 10, 4, 0). Si hay varios, pon el predominante.
   - "iva_amount": Cuota de IVA calculada o visible.
   - "irpf_rate": Retención IRPF si aplica (0, 15, 7, 19). Habitualmente 0 en tickets.
   - "irpf_amount": Cuota de retención.
   - "total": Importe final cobrado en euros (número con 2 decimales).
7. Nivel de certeza ("confidence"): Número entre 0.0 y 1.0 según la nitidez y completitud de los datos.

ESTRUCTURA DE RESPUESTA OBLIGATORIA (ÚNICAMENTE JSON VÁLIDO SIN TEXTO ADICIONAL NI BLOQUES MARKDOWN):
{
  "proveedor": "Nombre del comercio o empresa",
  "nif": "NIF o CIF si existe",
  "fecha": "YYYY-MM-DD",
  "concepto": "Descripción del gasto",
  "categoria": "una categoría válida",
  "base": 0.00,
  "iva_rate": 21,
  "iva_amount": 0.00,
  "irpf_rate": 0,
  "irpf_amount": 0.00,
  "total": 0.00,
  "confidence": 0.95,
  "legal_note": "Anotación contable breve sobre IVA o deducibilidad sugerida"
}`;

  // =========================================================================
  // 1. CRIPTOGRAFÍA LOCAL: ALMACENAMIENTO SEGURO DE CLAVES (AES-GCM / PBKDF2)
  // =========================================================================

  const CRYPTO_SALT_KEY = 'autogest_ai_salt_v1';

  /**
   * Obtiene o genera una Sal persistente para derivación criptográfica en el dispositivo
   */
  function getOrCreateCryptoSalt() {
    if (typeof localStorage === 'undefined') return new Uint8Array(16);
    let saltHex = localStorage.getItem(CRYPTO_SALT_KEY);
    if (!saltHex || saltHex.length !== 32) {
      const bytes = new Uint8Array(16);
      if (global.crypto && global.crypto.getRandomValues) {
        global.crypto.getRandomValues(bytes);
      } else {
        for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
      }
      saltHex = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(CRYPTO_SALT_KEY, saltHex);
    }
    const match = saltHex.match(/.{1,2}/g) || [];
    return new Uint8Array(match.map(byte => parseInt(byte, 16)));
  }

  /**
   * Deriva una clave AES-GCM a partir de un secreto de dispositivo y sal
   */
  async function deriveAesKey(salt) {
    if (!global.crypto || !global.crypto.subtle) return null;
    const activeProfileId = (typeof localStorage !== 'undefined' && localStorage.getItem('autogest_active_profile_id')) || 'default';
    const rawSecret = `AUTOGEST_BYOK_KEY_${activeProfileId}_SECURE_V2`;
    const enc = new TextEncoder();
    const keyMaterial = await global.crypto.subtle.importKey(
      'raw',
      enc.encode(rawSecret),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    return await global.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Cifra una API Key mediante AES-GCM (256 bits)
   */
  async function encryptSecret(plainText) {
    if (!plainText) return null;
    try {
      const salt = getOrCreateCryptoSalt();
      const key = await deriveAesKey(salt);
      if (!key) {
        // Fallback reversible para entornos sin Web Crypto Subtle
        return { mode: 'base64', data: btoa(unescape(encodeURIComponent(plainText))) };
      }
      const iv = new Uint8Array(12);
      global.crypto.getRandomValues(iv);
      const enc = new TextEncoder();
      const ciphertext = await global.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        enc.encode(plainText)
      );
      return {
        mode: 'aes-gcm',
        iv: Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join(''),
        data: Array.from(new Uint8Array(ciphertext)).map(b => b.toString(16).padStart(2, '0')).join('')
      };
    } catch (e) {
      console.warn('[AiEngine] Error en cifrado WebCrypto, usando fallback:', e);
      return { mode: 'base64', data: btoa(unescape(encodeURIComponent(plainText))) };
    }
  }

  /**
   * Descifra una API Key cifrada
   */
  async function decryptSecret(encryptedObj) {
    if (!encryptedObj) return '';
    try {
      if (encryptedObj.mode === 'base64' && encryptedObj.data) {
        return decodeURIComponent(escape(atob(encryptedObj.data)));
      }
      if (encryptedObj.mode === 'aes-gcm' && encryptedObj.data && encryptedObj.iv) {
        const salt = getOrCreateCryptoSalt();
        const key = await deriveAesKey(salt);
        if (!key) return '';
        const ivMatches = encryptedObj.iv.match(/.{1,2}/g) || [];
        const iv = new Uint8Array(ivMatches.map(h => parseInt(h, 16)));
        const dataMatches = encryptedObj.data.match(/.{1,2}/g) || [];
        const cipherBytes = new Uint8Array(dataMatches.map(h => parseInt(h, 16)));
        const decrypted = await global.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: iv },
          key,
          cipherBytes
        );
        return new TextDecoder().decode(decrypted);
      }
      return typeof encryptedObj === 'string' ? encryptedObj : '';
    } catch (e) {
      console.warn('[AiEngine] Error descifrando API Key:', e);
      return '';
    }
  }

  // =========================================================================
  // 2. TUBERÍA DE SANITIZACIÓN LOCAL DE PII (ANTI-EGRESS BIDIRECCIONAL)
  // =========================================================================

  // Expresiones regulares fiscales españolas
  const PII_PATTERNS = {
    // DNI / NIE español (8 dígitos + letra o X/Y/Z + 7 dígitos + letra)
    nif: /\b([XYZxyz]?\d{7,8}[A-HJ-NP-TV-Za-hj-np-tv-z])\b/g,
    // CIF español (Letra entidad + 7 dígitos + dígito/letra control)
    cif: /\b([ABCDEFGHJNPQRSUVWabcdefghjnpqrsuvw]\d{7}[0-9A-Ja-j])\b/g,
    // IBAN español (ES + 22 caracteres alfanuméricos)
    iban: /\b(ES\d{2}[0-9A-Z]{20}|ES\d{2}(?:[ -]?\d{4}){5})\b/gi,
    // Correo electrónico
    email: /\b([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g,
    // Teléfono móvil o fijo español (9 dígitos con prefijo +34/0034 opcional sin comerse espacios previos)
    phone: /(?:\b(?:\+34|0034)[ -]?)?\b[6789]\d{2}(?:[ -]?\d{3}){2}\b/g
  };

  /**
   * Sanitiza un texto reemplazando datos identificativos por tokens anónimos
   * @param {string} text - Texto del usuario o prompt
   * @param {Array} knownEntities - Nombres de clientes/proveedores de la DB a proteger
   * @returns {{ sanitizedText: string, tokenMap: Object, redactedCount: number }}
   */
  function sanitizePrompt(text, knownEntities = []) {
    if (!text || typeof text !== 'string') {
      return { sanitizedText: '', tokenMap: {}, redactedCount: 0 };
    }

    const tokenMap = {};
    let counter = 1;
    let sanitized = text;

    function replaceWithToken(match, prefix) {
      // Si ya está mapeado, reutilizar el mismo token
      for (const [token, val] of Object.entries(tokenMap)) {
        if (val.toLowerCase() === match.toLowerCase()) return token;
      }
      const token = `{{${prefix}_${counter++}}}`;
      tokenMap[token] = match;
      return token;
    }

    // 1. Sanitizar IBANs
    sanitized = sanitized.replace(PII_PATTERNS.iban, m => replaceWithToken(m, 'IBAN'));

    // 2. Sanitizar NIFs y NIEs
    sanitized = sanitized.replace(PII_PATTERNS.nif, m => replaceWithToken(m, 'NIF'));

    // 3. Sanitizar CIFs
    sanitized = sanitized.replace(PII_PATTERNS.cif, m => replaceWithToken(m, 'CIF'));

    // 4. Sanitizar Emails
    sanitized = sanitized.replace(PII_PATTERNS.email, m => replaceWithToken(m, 'EMAIL'));

    // 5. Sanitizar Teléfonos
    sanitized = sanitized.replace(PII_PATTERNS.phone, m => replaceWithToken(m, 'TEL'));

    // 6. Proteger nombres de clientes o proveedores conocidos si se solicitan
    if (Array.isArray(knownEntities) && knownEntities.length > 0) {
      knownEntities.forEach(ent => {
        if (typeof ent === 'string' && ent.trim().length > 3) {
          const safeName = ent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`\\b${safeName}\\b`, 'gi');
          sanitized = sanitized.replace(regex, m => replaceWithToken(m, 'ENTIDAD'));
        }
      });
    }

    return {
      sanitizedText: sanitized,
      tokenMap: tokenMap,
      redactedCount: Object.keys(tokenMap).length
    };
  }

  /**
   * Restaura recursivamente los tokens de PII en cualquier objeto o string
   */
  function restorePII(target, tokenMap) {
    if (!target || !tokenMap || Object.keys(tokenMap).length === 0) return target;

    if (typeof target === 'string') {
      let restored = target;
      for (const [token, originalVal] of Object.entries(tokenMap)) {
        restored = restored.split(token).join(originalVal);
      }
      return restored;
    }

    if (Array.isArray(target)) {
      return target.map(item => restorePII(item, tokenMap));
    }

    if (typeof target === 'object') {
      const result = {};
      for (const [k, v] of Object.entries(target)) {
        result[k] = restorePII(v, tokenMap);
      }
      return result;
    }

    return target;
  }

  // =========================================================================
  // 3. PARSER Y LIMPIADOR ROBUSTO DE JSON (STRUCTURED OUTPUT HEALING)
  // =========================================================================

  /**
   * Extrae y repara JSON estructurado devuelto por cualquier LLM
   */
  function parseAndValidateJson(rawText) {
    if (!rawText || typeof rawText !== 'string') {
      throw new Error('La respuesta del motor de IA está vacía.');
    }

    let cleaned = rawText.trim();

    // Eliminar envoltorios de Markdown tipo ```json ... ```
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
    }

    // Localizar el primer '{' y el último '}'
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      // Intento de reparación rápida de comas finales (trailing commas)
      try {
        const repaired = cleaned.replace(/,\s*([}\]])/g, '$1');
        parsed = JSON.parse(repaired);
      } catch (err2) {
        throw new Error(`Error analizando JSON devuelto por la IA: ${parseErr.message}`);
      }
    }

    // Normalización de campos obligatorios
    if (!parsed.action) parsed.action = 'consulta_general';
    if (!parsed.payload || typeof parsed.payload !== 'object') parsed.payload = {};
    if (typeof parsed.confidence !== 'number') parsed.confidence = 0.9;
    if (!parsed.summary) parsed.summary = 'Propuesta de gestión';

    return parsed;
  }

  // =========================================================================
  // 4. ADAPTADORES DE PROVEEDORES (FETCH DIRECTO CLIENTE -> API)
  // =========================================================================

  /**
   * Ejecuta una llamada directa al proveedor correspondiente sin intermediarios (Soporta Texto y Visión Multimodal)
   */
  async function callProvider({ provider, apiKey, model, baseUrl, systemInstruction, userPrompt, image, timeoutMs = 45000 }) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      switch (provider) {
        case 'gemini': {
          if (!apiKey) throw new Error('Se requiere una Google Gemini API Key.');
          const targetModel = normalizeGeminiModel(model);
          const isAqKey = apiKey.startsWith('AQ.');

          const parts = [{ text: userPrompt }];
          if (image && image.base64) {
            parts.push({
              inlineData: {
                mimeType: image.mimeType || 'image/jpeg',
                data: image.base64
              }
            });
          }

          // Solo x-goog-api-key: Google rechaza x-api-key en el preflight CORS del navegador
          const reqHeaders = {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          };

          const executeGeminiFetch = async (modelName, attemptTimeoutMs) => {
            const url = isAqKey
              ? `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`
              : `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;

            const genConfig = { responseMimeType: 'application/json' };
            if (modelName.includes('3.') || modelName.includes('2.5')) {
              genConfig.thinkingConfig = { thinkingLevel: 'LOW' };
            } else {
              genConfig.temperature = 0.1;
            }

            const payload = {
              systemInstruction: { parts: [{ text: systemInstruction }] },
              contents: [{ role: 'user', parts: parts }],
              generationConfig: genConfig
            };

            const attemptController = new AbortController();
            const attemptTimer = setTimeout(() => attemptController.abort(), attemptTimeoutMs);
            const onOuterAbort = () => attemptController.abort();
            controller.signal.addEventListener('abort', onOuterAbort, { once: true });

            try {
              return await fetch(url, {
                method: 'POST',
                headers: reqHeaders,
                body: JSON.stringify(payload),
                signal: attemptController.signal
              });
            } finally {
              clearTimeout(attemptTimer);
              controller.signal.removeEventListener('abort', onOuterAbort);
            }
          };

          const primaryBudget = targetModel === 'gemini-3.5-flash-lite' ? timeoutMs : Math.min(timeoutMs, 12000);
          let res;
          let shouldFallback = false;

          try {
            res = await executeGeminiFetch(targetModel, primaryBudget);
            if ([404, 400, 429, 503].includes(res.status) && targetModel !== 'gemini-3.5-flash-lite') {
              shouldFallback = true;
            }
          } catch (attemptErr) {
            if (attemptErr.name === 'AbortError' && !controller.signal.aborted && targetModel !== 'gemini-3.5-flash-lite') {
              shouldFallback = true;
            } else {
              throw attemptErr;
            }
          }

          if (shouldFallback) {
            res = await executeGeminiFetch('gemini-3.5-flash-lite', Math.min(timeoutMs, 15000));
          }

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const msg = (errData.error && errData.error.message) || `Error Gemini HTTP ${res.status}`;
            throw new Error(msg);
          }

          const data = await res.json();
          const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!candidateText) throw new Error('Gemini no devolvió contenido.');
          return candidateText;
        }

        case 'openai': {
          if (!apiKey) throw new Error('Se requiere una OpenAI API Key.');
          const targetModel = model || PROVIDERS.openai.defaultModel;
          const url = 'https://api.openai.com/v1/chat/completions';

          let userContent = userPrompt;
          if (image && image.base64) {
            userContent = [
              { type: 'text', text: userPrompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${image.mimeType || 'image/jpeg'};base64,${image.base64}`
                }
              }
            ];
          }

          const res = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey.trim()}`
            },
            body: JSON.stringify({
              model: targetModel,
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: userContent }
              ],
              response_format: { type: 'json_object' },
              temperature: 0.1
            }),
            signal: controller.signal
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const msg = (errData.error && errData.error.message) || `Error OpenAI HTTP ${res.status}`;
            throw new Error(msg);
          }

          const data = await res.json();
          return data.choices?.[0]?.message?.content || '';
        }

        case 'anthropic': {
          if (!apiKey) throw new Error('Se requiere una Anthropic API Key.');
          const targetModel = model || PROVIDERS.anthropic.defaultModel;
          const url = 'https://api.anthropic.com/v1/messages';

          let userContent = [{ type: 'text', text: userPrompt }];
          if (image && image.base64) {
            userContent.unshift({
              type: 'image',
              source: {
                type: 'base64',
                media_type: image.mimeType || 'image/jpeg',
                data: image.base64
              }
            });
          }

          const res = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': apiKey.trim(),
              'anthropic-version': '2023-06-01',
              'dangerously-allow-browser': 'true'
            },
            body: JSON.stringify({
              model: targetModel,
              max_tokens: 1500,
              system: systemInstruction + '\nIMPORTANTE: Devuelve exclusivamente JSON válido sin explicaciones previas ni markdown.',
              messages: [{ role: 'user', content: userContent }],
              temperature: 0.1
            }),
            signal: controller.signal
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const msg = (errData.error && errData.error.message) || `Error Anthropic HTTP ${res.status}`;
            throw new Error(msg);
          }

          const data = await res.json();
          return data.content?.[0]?.text || '';
        }

        case 'deepseek': {
          if (image && image.base64) {
            throw new Error('DeepSeek no admite actualmente visión multimodal de imágenes. Te recomendamos usar Google Gemini o OpenAI.');
          }
          if (!apiKey) throw new Error('Se requiere una DeepSeek API Key.');
          const targetModel = model || PROVIDERS.deepseek.defaultModel;
          const url = 'https://api.deepseek.com/chat/completions';

          const res = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey.trim()}`
            },
            body: JSON.stringify({
              model: targetModel,
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: userPrompt }
              ],
              response_format: { type: 'json_object' },
              temperature: 0.1
            }),
            signal: controller.signal
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const msg = (errData.error && errData.error.message) || `Error DeepSeek HTTP ${res.status}`;
            throw new Error(msg);
          }

          const data = await res.json();
          return data.choices?.[0]?.message?.content || '';
        }

        case 'groq': {
          if (image && image.base64) {
            throw new Error('Groq en este modelo no admite análisis multimodal de imágenes. Selecciona Google Gemini o OpenAI en Ajustes.');
          }
          if (!apiKey) throw new Error('Se requiere una Groq API Key.');
          const targetModel = model || PROVIDERS.groq.defaultModel;
          const url = 'https://api.groq.com/openai/v1/chat/completions';

          const res = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey.trim()}`
            },
            body: JSON.stringify({
              model: targetModel,
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: userPrompt }
              ],
              response_format: { type: 'json_object' },
              temperature: 0.1
            }),
            signal: controller.signal
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const msg = (errData.error && errData.error.message) || `Error Groq HTTP ${res.status}`;
            throw new Error(msg);
          }

          const data = await res.json();
          return data.choices?.[0]?.message?.content || '';
        }

        case 'ollama': {
          const rootUrl = (baseUrl || PROVIDERS.ollama.defaultBaseUrl).replace(/\/+$/, '');
          const targetModel = model || PROVIDERS.ollama.defaultModel;
          const url = `${rootUrl}/api/chat`;

          const userMsg = { role: 'user', content: userPrompt };
          if (image && image.base64) {
            userMsg.images = [image.base64];
          }

          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: targetModel,
              messages: [
                { role: 'system', content: systemInstruction },
                userMsg
              ],
              format: 'json',
              stream: false
            }),
            signal: controller.signal
          });

          if (!res.ok) {
            throw new Error(`Error Ollama HTTP ${res.status}. Asegúrate de que Ollama está ejecutándose en ${rootUrl}`);
          }

          const data = await res.json();
          return data.message?.content || '';
        }

        default:
          throw new Error(`Proveedor de IA desconocido: ${provider}`);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('Tiempo de espera agotado (timeout) conectando con el proveedor de IA.');
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // =========================================================================
  // 5. MOTOR PRINCIPAL: AiEngine
  // =========================================================================

  const AiEngine = {
    PROVIDERS: PROVIDERS,

    /**
     * Devuelve la clave de almacenamiento del perfil activo
     */
    _getStorageKey() {
      const activeId = (typeof localStorage !== 'undefined' && localStorage.getItem('autogest_active_profile_id')) || 'default';
      return `autogest_ai_config_${activeId}`;
    },

    /**
     * Guarda la configuración del copiloto cifrando la API Key
     */
    async saveConfig(cfg = {}) {
      if (typeof localStorage === 'undefined') return;
      const key = this._getStorageKey();
      
      let apiKeyEncrypted = null;
      if (cfg.apiKey && cfg.apiKey.trim()) {
        apiKeyEncrypted = await encryptSecret(cfg.apiKey.trim());
      } else {
        // Preservar la clave anterior si no se modificó
        const prev = await this.loadConfig();
        if (prev && prev.apiKey) {
          apiKeyEncrypted = await encryptSecret(prev.apiKey);
        }
      }

      const provider = cfg.provider || 'gemini';
      let model = cfg.model || PROVIDERS[provider]?.defaultModel || '';
      if (provider === 'gemini') {
        model = normalizeGeminiModel(model);
      }

      const toStore = {
        enabled: !!cfg.enabled,
        provider: provider,
        model: model,
        baseUrl: cfg.baseUrl || '',
        sanitizePii: cfg.sanitizePii !== false, // Activo por defecto
        apiKeyEncrypted: apiKeyEncrypted,
        updatedAt: Date.now()
      };

      localStorage.setItem(key, JSON.stringify(toStore));
      return toStore;
    },

    /**
     * Carga y descifra la configuración activa del copiloto
     */
    async loadConfig() {
      if (typeof localStorage === 'undefined') return null;
      const key = this._getStorageKey();
      const raw = localStorage.getItem(key);
      if (!raw) {
        return {
          enabled: false,
          provider: 'gemini',
          model: PROVIDERS.gemini.defaultModel,
          baseUrl: '',
          sanitizePii: true,
          apiKey: ''
        };
      }

      try {
        const parsed = JSON.parse(raw);
        let apiKey = '';
        if (parsed.apiKeyEncrypted) {
          apiKey = await decryptSecret(parsed.apiKeyEncrypted);
        }

        const provider = parsed.provider || 'gemini';
        let model = parsed.model || PROVIDERS[provider]?.defaultModel || '';
        // Auto-migración transparente de modelos de Gemini descatalogados o saturados
        if (provider === 'gemini') {
          const normalized = normalizeGeminiModel(model);
          if (normalized !== model) {
            model = normalized;
            parsed.model = model;
            try {
              localStorage.setItem(key, JSON.stringify(parsed));
            } catch (migrateErr) {}
          }
        }

        return {
          enabled: !!parsed.enabled,
          provider: provider,
          model: model,
          baseUrl: parsed.baseUrl || '',
          sanitizePii: parsed.sanitizePii !== false,
          apiKey: apiKey
        };
      } catch (e) {
        console.error('[AiEngine] Error cargando configuración:', e);
        return null;
      }
    },

    /**
     * Elimina la configuración del copiloto del perfil activo
     */
    clearConfig() {
      if (typeof localStorage === 'undefined') return;
      localStorage.removeItem(this._getStorageKey());
    },

    /**
     * Realiza un test de conexión y credenciales en tiempo real
     */
    async testConnection(config) {
      const cfg = config || (await this.loadConfig()) || {};
      const provider = cfg.provider || 'gemini';
      const provInfo = PROVIDERS[provider];
      if (!provInfo) throw new Error(`Proveedor ${provider} no válido.`);

      if (provInfo.requiresKey && (!cfg.apiKey || !cfg.apiKey.trim())) {
        return {
          ok: false,
          error: `Introduce una API Key válida de ${provInfo.name} para realizar la prueba.`
        };
      }

      const t0 = performance.now();
      const targetModel = provider === 'gemini' ? normalizeGeminiModel(cfg.model) : (cfg.model || provInfo.defaultModel);
      try {
        const pingPrompt = 'Responde exclusivamente con el JSON: {"status":"ok","message":"conectado"}';
        const rawResponse = await callProvider({
          provider: provider,
          apiKey: cfg.apiKey,
          model: targetModel,
          baseUrl: cfg.baseUrl,
          systemInstruction: 'Eres un sistema de verificación de conexión. Devuelve solo JSON.',
          userPrompt: pingPrompt,
          timeoutMs: 30000
        });

        const elapsed = Math.round(performance.now() - t0);
        const parsed = parseAndValidateJson(rawResponse);

        return {
          ok: true,
          latencyMs: elapsed,
          provider: provInfo.name,
          model: targetModel,
          message: `Conexión verificada con éxito (${elapsed} ms)`
        };
      } catch (err) {
        return {
          ok: false,
          error: err.message || 'Error desconocido verificando la conexión.'
        };
      }
    },

    /**
     * Procesa una solicitud de usuario en lenguaje natural aplicando
     * la tubería de sanitización, ejecución del LLM y de-anonimización.
     */
    async processPrompt(prompt, context = {}) {
      const cfg = await this.loadConfig();
      if (!cfg || !cfg.enabled) {
        throw new Error('El Copiloto de IA está desactivado. Actívalo en Ajustes -> Copiloto IA.');
      }

      const provInfo = PROVIDERS[cfg.provider];
      if (!provInfo) throw new Error(`Proveedor de IA '${cfg.provider}' no reconocido.`);

      if (provInfo.requiresKey && !cfg.apiKey) {
        throw new Error(`Configura tu API Key de ${provInfo.name} en Ajustes -> Copiloto IA.`);
      }

      // 1. Tubería de sanitización local (si no es Ollama o si está activada)
      const shouldSanitize = cfg.sanitizePii && cfg.provider !== 'ollama';
      let promptToSend = prompt;
      let tokenMap = {};

      if (shouldSanitize) {
        const sanResult = sanitizePrompt(prompt, context.knownEntities || []);
        promptToSend = sanResult.sanitizedText;
        tokenMap = sanResult.tokenMap;
        if (sanResult.redactedCount > 0) {
          console.log(`[AiEngine] 🛡️ Sanitizados ${sanResult.redactedCount} datos sensibles (PII) antes de enviar a la nube.`);
        }
      }

      // 2. Inyección de contexto temporal / contable si aplica
      const hoy = new Date().toISOString().slice(0, 10);
      const contextualSystemInstruction = `${FISCAL_SYSTEM_INSTRUCTION}
CONTEXTO ACTUAL DEL USUARIO:
- Fecha de hoy: ${hoy}
- Tipo de entidad fiscal: ${context.entityType || 'autonomo'}
- Vista actual: ${context.currentView || 'dashboard'}`;

      // 3. Llamada al proveedor
      const rawText = await callProvider({
        provider: cfg.provider,
        apiKey: cfg.apiKey,
        model: cfg.model || provInfo.defaultModel,
        baseUrl: cfg.baseUrl,
        systemInstruction: contextualSystemInstruction,
        userPrompt: promptToSend,
        timeoutMs: 45000
      });

      // 4. Parsing del JSON estructurado
      const actionResult = parseAndValidateJson(rawText);

      // 5. De-anonimización / Restauración de PII local
      if (shouldSanitize && Object.keys(tokenMap).length > 0) {
        actionResult.payload = restorePII(actionResult.payload, tokenMap);
        actionResult.summary = restorePII(actionResult.summary, tokenMap);
        if (actionResult.legal_note) {
          actionResult.legal_note = restorePII(actionResult.legal_note, tokenMap);
        }
      }

      return actionResult;
    },

    /**
     * Procesa una imagen de ticket/factura mediante OCR Multimodal con IA
     * aplicando el guardrail aritmético determinista de AUTOGEST
     * @param {string} imageDataUrl - Imagen en formato data:image/...;base64,...
     * @param {Object} options - Parámetros adicionales
     * @returns {Promise<Object>} Datos fiscales extraídos y reconciliados
     */
    async processReceiptImage(imageDataUrl, options = {}) {
      const cfg = await this.loadConfig();
      if (!cfg || !cfg.enabled) {
        throw new Error('El Copiloto de IA está desactivado. Actívalo en Ajustes -> Copiloto IA.');
      }

      const provInfo = PROVIDERS[cfg.provider];
      if (!provInfo) throw new Error(`Proveedor de IA '${cfg.provider}' no reconocido.`);

      if (provInfo.requiresKey && !cfg.apiKey) {
        throw new Error(`Configura tu API Key de ${provInfo.name} para usar la visión multimodal.`);
      }

      if (cfg.provider === 'deepseek' || cfg.provider === 'groq') {
        throw new Error(`El proveedor ${provInfo.name} no cuenta con visión multimodal para tickets. Selecciona Google Gemini o OpenAI en Ajustes -> Copiloto IA.`);
      }

      // Desglosar mimeType y base64 puro
      let mimeType = 'image/jpeg';
      let pureBase64 = imageDataUrl;
      if (typeof imageDataUrl === 'string' && imageDataUrl.startsWith('data:')) {
        const commaIdx = imageDataUrl.indexOf(',');
        if (commaIdx !== -1) {
          const meta = imageDataUrl.substring(0, commaIdx);
          pureBase64 = imageDataUrl.substring(commaIdx + 1);
          const match = meta.match(/data:([^;]+);/);
          if (match) mimeType = match[1];
        }
      }

      const targetModel = cfg.model || provInfo.defaultModel;

      const rawResponse = await callProvider({
        provider: cfg.provider,
        apiKey: cfg.apiKey,
        model: targetModel,
        baseUrl: cfg.baseUrl,
        systemInstruction: RECEIPT_OCR_SYSTEM_INSTRUCTION,
        userPrompt: 'Analiza con precisión este comprobante de gasto (ticket o factura) y extrae los datos fiscales y económicos solicitados en JSON estricto.',
        image: { mimeType, base64: pureBase64 },
        timeoutMs: 40000
      });

      const parsed = parseAndValidateJson(rawResponse);
      const p = (parsed.payload && parsed.proveedor) ? parsed : (parsed.payload || parsed);

      // Guardrail Matemático Anti-Alucinación: Reconciliación determinista en JS
      let base = parseFloat(p.base) || 0;
      let total = parseFloat(p.total) || 0;
      const ivaRate = (p.iva_rate !== undefined && !isNaN(parseInt(p.iva_rate, 10))) ? parseInt(p.iva_rate, 10) : 21;
      const irpfRate = (p.irpf_rate !== undefined && !isNaN(parseInt(p.irpf_rate, 10))) ? parseInt(p.irpf_rate, 10) : 0;

      // Si sólo extrajo el total y la base es 0 (común en tickets simplificados sin base desglosada)
      if (base === 0 && total > 0) {
        base = Math.round((total / (1 + (ivaRate / 100))) * 100) / 100;
      }

      const ivaAmt = Math.round(base * (ivaRate / 100) * 100) / 100;
      const irpfAmt = Math.round(base * (irpfRate / 100) * 100) / 100;
      const calculatedTotal = Math.round((base + ivaAmt - irpfAmt) * 100) / 100;

      if (total === 0 || Math.abs(calculatedTotal - total) > 0.05) {
        total = calculatedTotal > 0 ? calculatedTotal : total;
      }

      return {
        proveedor: p.proveedor || 'Ticket OCR',
        nif: (p.nif || '').replace(/[\s\.-]/g, '').toUpperCase(),
        fecha: p.fecha || new Date().toISOString().slice(0, 10),
        concepto: p.concepto || `Gasto ${p.proveedor || 'Ticket'}`,
        categoria: p.categoria || 'corriente',
        base: base,
        ivaRate: ivaRate,
        ivaAmt: ivaAmt,
        irpfRate: irpfRate,
        irpfAmt: irpfAmt,
        total: total,
        confidence: typeof p.confidence === 'number' ? p.confidence : 0.95,
        legal_note: p.legal_note || ''
      };
    },

    // Utilidades expuestas para pruebas y sanitización
    sanitizePrompt: sanitizePrompt,
    restorePII: restorePII,
    parseAndValidateJson: parseAndValidateJson
  };

  // Exposición en el entorno global
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = AiEngine;
  }
  global.AiEngine = AiEngine;

})(typeof window !== 'undefined' ? window : globalThis);
