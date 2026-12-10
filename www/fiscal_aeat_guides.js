// ============================================================================
// AUTOGEST — Security, Multi-Profile Storage, Multi-Regime & AEAT Guides
// Extracted from fiscal.js to keep core engine well under 200 KB performance budget.
// ============================================================================

if (typeof window !== 'undefined') {
  window.AEAT_MODELS_GUIDE = window.AEAT_MODELS_GUIDE || {};
}
var AEAT_MODELS_GUIDE = (typeof window !== 'undefined' ? window.AEAT_MODELS_GUIDE : (typeof globalThis !== 'undefined' ? (globalThis.AEAT_MODELS_GUIDE = globalThis.AEAT_MODELS_GUIDE || {}) : {}));

const SPECIAL_TAX_PROCEDURES = [
  {
    id: 'modificacion',
    title: 'Modificar una Declaración ya Presentada',
    subtitle: 'Declaración Complementaria vs. Autoliquidación Rectificativa',
    urgency: 'importante',
    urgencyLabel: '🟡 Importante',
    icon: 'ag-icon-pencil',
    summary: '¿Te has dado cuenta de un error o factura omitida tras presentar un modelo? La AEAT exige dos vías totalmente diferentes según a quién beneficie la corrección.',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GZ28.shtml',
    urlLabel: 'Modificación de Autoliquidaciones en la Sede AEAT',
    sections: [
      {
        title: 'Caso A: Pagaste de menos (A favor de Hacienda)',
        tag: 'Declaración Complementaria',
        tagClass: 'badge-danger',
        desc: 'Aplica cuando omitiste ingresos, dedujiste gastos indebidos o te devolvieron más de lo debido.',
        steps: [
          'Abre el modelo correspondiente en la Sede Electrónica (ej. M303 o M130).',
          'En el tipo de declaración, marca obligatoriamente la casilla "Declaración Complementaria".',
          'Introduce el número de justificante (código de 13 dígitos) de la declaración anterior que estás corrigiendo.',
          'Rellena las casillas con los importes CORRECTOS y TOTALES del trimestre (no solo la diferencia).',
          'En la casilla de resultado final (ej. casilla [70] en M303), el sistema restará automáticamente lo ya ingresado y solo te cobrará la diferencia.'
        ],
        tip: 'Presenta la complementaria cuanto antes: si la presentas voluntariamente antes de que Hacienda te requiera, solo pagarás el recargo del Art. 27 LGT (1% por mes) sin sanción de infracción tributaria.'
      },
      {
        title: 'Caso B: Pagaste de más o dedujiste de menos (A tu favor)',
        tag: 'Autoliquidación Rectificativa',
        tagClass: 'badge-success',
        desc: 'Aplica si olvidaste meter facturas de gastos deducibles, aplicaste un tipo de IVA superior o ingresaste de más por error.',
        steps: [
          'Desde la reforma tributaria de 2024, la rectificación se realiza directamente en el propio modelo oficial marcando la casilla "Autoliquidación rectificativa".',
          'Indica el número de justificante de la autoliquidación previa que vas a rectificar.',
          'Consigna el motivo de la rectificación (puedes copiar el texto modelo de abajo) y adjunta las facturas de gasto omitidas.',
          'Introduce tu código IBAN bancario para que la Agencia Tributaria te ingrese la devolución.'
        ],
        templateText: 'Por medio del presente escrito se solicita la rectificación de la autoliquidación del periodo correspondiente por omisión involuntaria de facturas de gastos y cuotas soportadas necesarias para el desarrollo de la actividad económica y no computadas previamente.',
        tip: 'Hacienda dispone de 6 meses para ordenar la devolución. Transcurrido ese plazo sin pago, devengarán intereses de demora automáticos a tu favor sin necesidad de reclamarlos.'
      }
    ]
  },
  {
    id: 'fuera_plazo',
    title: 'Presentación Fuera de Plazo (Extemporánea)',
    subtitle: 'Regla de Oro del Art. 27 LGT y solución al bloqueo de domiciliación',
    urgency: 'urgente',
    urgencyLabel: '🔴 Crítico / Urgente',
    icon: 'ag-icon-alert',
    summary: '¿Se te ha pasado el día 20 del trimestre? Lo peor que puedes hacer es esperar. Presentar por propia iniciativa antes de recibir una carta de Hacienda te ahorrará sanciones del 50% al 150%.',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/deudas-apremios-embargos-subastas/pagar-aplazar-consultar/pago-impuestos.shtml',
    urlLabel: 'Pago de Impuestos y Generación de NRC en la Sede AEAT',
    criticalAlert: {
      tipo: 'danger',
      titulo: '🚫 ¡NUNCA hagas una transferencia bancaria ordinaria a Hacienda!',
      texto: 'NUNCA hagas una transferencia bancaria ordinaria a Hacienda. El pago de impuestos fuera de plazo se efectúa exclusivamente mediante NRC generado en tu banca online (sección Impuestos / AEAT) o directamente con tarjeta de crédito/débito en la pasarela de la propia AEAT. Cualquier transferencia directa a cuentas del Tesoro quedará huérfana y Hacienda te sancionará por falta de ingreso.'
    },
    sections: [
      {
        title: '1. La Regla de Oro Legal: Art. 27 LGT (Recargo vs Sanción)',
        tag: 'Ahorro de hasta el 150%',
        tagClass: 'badge-warning',
        desc: 'La Ley General Tributaria premia la espontaneidad y castiga severamente la inacción:',
        steps: [
          'Si presentas TÚ voluntariamente sin requerimiento previo: NO HAY SANCIÓN. Solo se aplica un recargo creciente del 1% por cada mes completo de retraso (1 mes = 1%, 2 meses = 2%, etc.).',
          'Bonificación extra: Si pagas el recargo en periodo voluntario, se te aplica una reducción adicional del 25% sobre dicho recargo.',
          'Si esperas a que Hacienda te envíe la carta / requerimiento: Se inicia expediente sancionador del Art. 191 LGT con MULTA del 50% al 150% del importe no ingresado, más intereses de demora.'
        ],
        tip: 'Conclusión del gestor: Presenta el modelo hoy mismo, aunque sea con días de retraso. La diferencia económica es abismal.'
      },
      {
        title: '2. Problema Técnico: Domiciliación Bloqueada',
        tag: 'Cómo pagar fuera de plazo',
        tagClass: 'badge-info',
        desc: 'El plazo de domiciliación bancaria finaliza 5 días antes del cierre del trimestre (días 15/17). Fuera de plazo no se puede domiciliar en cuenta.',
        steps: [
          'Opción A (NRC en tu Banca Online): Accede a la web o app de tu banco > Pago de Impuestos AEAT > Selecciona el modelo, ejercicio, trimestre e importe exacto. El banco cargará el importe y te facilitará al instante un código NRC de 22 dígitos.',
          'Opción B (Pasarela de Pago AEAT con Tarjeta): En el momento de firmar y enviar el modelo en la web de la AEAT, selecciona la opción "Pago con tarjeta de crédito/débito". Se cargará en tu tarjeta y el NRC se genera automáticamente en la misma pantalla.',
          'Pega el código NRC en la casilla del modelo y pulsa "Firmar y Enviar". La declaración quedará legalmente presentada.'
        ]
      }
    ]
  },
  {
    id: 'aplazamiento',
    title: 'Aplazamiento o Fraccionamiento de Deuda',
    subtitle: 'Art. 65 LGT y exención de avales hasta 50.000 €',
    urgency: 'importante',
    urgencyLabel: '🟡 Importante',
    icon: 'ag-icon-calendar',
    summary: '¿No dispones de liquidez suficiente para liquidar el IVA o el IRPF? Nunca dejes de presentar el modelo: solicita aplazamiento y mantén tu situación fiscal regularizada.',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/RB01.shtml',
    urlLabel: 'Solicitud de Aplazamiento y Fraccionamiento en la AEAT (Trámite RB01)',
    criticalAlert: {
      tipo: 'danger',
      titulo: '🚨 ¡PELIGRO DE EMBARGO Y APREMIO! Marcar el modelo NO basta por sí solo',
      texto: 'Marcar "Reconocimiento de deuda con solicitud de aplazamiento" en el modelo trimestral NO aplaza la deuda por sí solo. Es OBLIGATORIO hacer clic en el botón "Tramitar Deuda" que aparece en la misma pantalla del justificante final o acudir inmediatamente al trámite RB01 de la Sede AEAT para fijar el número de plazos mensuales y la cuenta IBAN. Si no completas este trámite, Hacienda considerará la deuda no atendida y emitirá automáticamente providencia de apremio con un recargo del 10% al 20% más intereses.'
    },
    sections: [
      {
        title: 'Normativa de Alivio: Orden HFP/583/2023',
        tag: 'Sin Aval hasta 50.000 €',
        tagClass: 'badge-success',
        desc: 'Desde 2023, las deudas tributarias de hasta 50.000 € acumuladas NO requieren aportar avales bancarios, hipotecas ni garantías patrimoniales.',
        steps: [
          'Al cumplimentar el modelo (M303, M130, etc.), en la forma de pago marca: "Reconocimiento de deuda con solicitud de aplazamiento".',
          'Firma y presenta el modelo. Obtendrás un número de justificante y la clave de liquidación de la deuda.',
          '¡OBLIGATORIO!: Haz clic en el botón "Tramitar Deuda" que aparece en esa misma pantalla de justificante o accede directamente al trámite RB01 de la AEAT.',
          'Propón un calendario de cuotas (lo habitual para autónomos son entre 6 y 12 plazos mensuales).',
          'Indica tu cuenta bancaria para el cobro mensual domiciliado de cada cuota.',
          'Indica brevemente el motivo de la falta de liquidez (ej. "Dificultades transitorias de tesorería por retrasos en el cobro de facturas de clientes").'
        ],
        tip: 'Se aplicará el tipo del interés legal del dinero (aprox. 4% anual sobre el saldo aplazado). El trámite para deudas menores de 50.000 € se resuelve automáticamente de forma casi inmediata.'
      }
    ]
  },
  {
    id: 'requerimiento',
    title: 'Responder a un Requerimiento o Carta de Hacienda',
    subtitle: 'Procedimiento de comprobación limitada y preparación de dossier',
    urgency: 'urgente',
    urgencyLabel: '🔴 Crítico / Urgente',
    icon: 'ag-icon-file-text',
    summary: '¿Has recibido una notificación de la AEAT solicitando justificantes? Tranquilo: la inmensa mayoría son comprobaciones rutinarias de cotejo de facturas.',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/ZZ01.shtml',
    urlLabel: 'Contestar Requerimientos o Aportar Documentación (AEAT)',
    criticalAlert: {
      tipo: 'warning',
      titulo: '📁 Formatos Oficiales Permitidos por la AEAT (PDF o ZIP de hasta 64 MB)',
      texto: 'La Sede Electrónica de la AEAT solo admite archivos en formato PDF o un archivo ZIP único comprimido de hasta 64 MB (sin tildes, eñes ni caracteres especiales en los nombres de archivo). Puedes usar el botón "Generar Dossier ZIP para Hacienda" que tienes abajo para empaquetar automáticamente los libros de facturas emitidas y recibidas listos para adjuntar.'
    },
    sections: [
      {
        title: 'Filtro Anti-Pánico: ¿Qué es una Comprobación Limitada?',
        tag: 'Trámite Rutinario',
        tagClass: 'badge-info',
        desc: 'Los cruces informáticos automáticos de la AEAT saltan por discrepancias de unos céntimos con un proveedor o por un gasto alto inusual. No es una inspección judicial ni presupone dolo.',
        steps: [
          'Localiza en la primera página de la carta el Número de Expediente o Código Seguro de Verificación (CSV).',
          'Comprueba el plazo de contestación: habitualmente dispones de 10 días hábiles (no cuentan sábados, domingos ni festivos).',
          'Lee el apartado "Se solicita": típicamente piden Libro Registro de Facturas Emitidas/Recibidas y copia de facturas de importe superior a 300 € o 1.000 €.',
          'Formatos admitidos: La AEAT admite PDFs o un archivo ZIP único comprimido de hasta 64 MB. En AUTOGEST pulsa el botón "Generar Dossier ZIP para Hacienda" de abajo para generar el paquete con los libros Excel/CSV y facturas ordenadas.',
          'Entra en el enlace de la AEAT con tu Certificado Digital, introduce el expediente y adjunta los documentos con un breve escrito de remisión.'
        ],
        tip: 'Nunca dejes un requerimiento sin contestar: no aportar la documentación solicitada conlleva sanciones accesorias del Art. 203 LGT (resistencia/obstrucción, mínimo 150 € a 600 €) además de perder el derecho a deducir el gasto.'
      }
    ]
  },
  {
    id: 'certificado_corriente',
    title: 'Certificado de Estar al Corriente con Hacienda',
    subtitle: 'Obtención exprés para bancos, clientes y subvenciones',
    urgency: 'preventivo',
    urgencyLabel: '🟢 Preventivo',
    icon: 'ag-icon-shield',
    summary: 'Acredita oficialmente que no tienes deudas pendientes con la Agencia Tributaria. El certificado se genera en 30 segundos en formato PDF con firma electrónica verificable.',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G322.shtml',
    urlLabel: 'Solicitar Certificado Tributario en la Sede AEAT',
    sections: [
      {
        title: 'Tipos de Certificado y Casos de Uso',
        tag: 'Validez Inmediata',
        tagClass: 'badge-success',
        desc: 'Elige el tipo adecuado según la entidad que te lo solicita:',
        steps: [
          'Certificado Genérico: Válido para entidades bancarias (pólizas de crédito, préstamos), arrendadores de locales u homologación como proveedor con grandes clientes.',
          'Para Contratar con el Sector Público: Imprescindible para licitar o facturar con administraciones públicas, ayuntamientos o universidades.',
          'Para Subvenciones: Requisito indispensable para cobrar ayudas públicas (Kit Digital, ayudas Next Generation, tarifa plana, etc.).',
          'Accede a la sede con Certificado Digital o Cl@ve, selecciona el tipo y pulsa "Firmar y Enviar". El PDF se descarga en el acto con validez de 6 meses.'
        ],
        tip: 'Si te sale denegado por una deuda pendiente que desconocías, la misma pantalla te mostrará el importe exacto para pagarlo por NRC y desbloquear el certificado en 24-48 horas.'
      }
    ]
  },
  {
    id: 'censo_036_037',
    title: 'Modificaciones Censales Básicas (Modelo 036 / 037)',
    subtitle: 'Cambio de domicilio, cuenta bancaria o cese temporal',
    urgency: 'preventivo',
    urgencyLabel: '🟢 Preventivo',
    icon: 'ag-icon-settings',
    summary: 'Gestiona los cambios vitales de tu negocio como autónomo sin necesidad de acudir presencialmente a una delegación de Hacienda.',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G324.shtml',
    urlLabel: 'Presentación Telemática de Modelos 036 y 037 (AEAT)',
    sections: [
      {
        title: 'Los 4 Trámites Censales Más Habituales',
        tag: 'Modelo 037 Simplificado',
        tagClass: 'badge-info',
        desc: 'Como persona física autónoma, el Modelo 037 simplificado cubre el 95% de las gestiones en solo 3 páginas:',
        steps: [
          'Cambio de Domicilio Fiscal / Notificaciones: Si cambias de residencia habitual o de local/oficina, tienes 1 mes de plazo legal para comunicarlo en la página 1 del M037.',
          'Cambio de Cuenta Bancaria para Devoluciones: Si abres cuenta en otro banco o cierras la anterior, comunícalo en la página 1 para evitar que tus devoluciones de IRPF o IVA queden retenidas.',
          'Alta de Nuevo Epígrafe IAE: Si amplías tu actividad profesional o añades un servicio diferente (ej. comercio online o docencia), marca modificación en la página 3 y añade el epígrafe sin pagar IAE adicional.',
          'Baja Temporal por Fin de Temporada: Si tu actividad es estacional o atraviesas un periodo sin ingresos, tramita una baja temporal en el censo para congelar la obligación de presentar modelos trimestrales vacíos.'
        ],
        tip: 'Recuerda que en AUTOGEST puedes consultar tu ficha censal actual pulsando el botón "Consultar Ficha Censal (Modelo 036/037)" al pie de la sección de Modelos Periódicos.'
      }
    ]
  }
];


function renderSpecialTaxProcedures() {
  const container = document.getElementById('special-procedures-container');
  if (!container) return;
  
  container.innerHTML = `
    <div style="margin-bottom: 20px;">
      <h2 style="font-size: 18px; font-weight: 900; color: var(--text-main); display: flex; align-items: center; gap: 8px;">
        <svg class="ag-icon ag-icon-md" style="color: #f59e0b;"><use href="#ag-icon-zap"/></svg>
        <span>Centro de Trámites Especiales & Guías de Emergencia AEAT</span>
      </h2>
      <p style="font-size: 13px; color: var(--text-dim); margin: 4px 0 0 0; line-height: 1.5;">
        Soluciones prácticas paso a paso, redactadas en lenguaje humano y con base legal, para resolver incidencias fiscales, modificaciones, aplazamientos y requerimientos de Hacienda.
      </p>
    </div>
  `;

  SPECIAL_TAX_PROCEDURES.forEach((proc, index) => {
    const isFirst = index === 0;
    const card = document.createElement('div');
    card.className = 'special-proc-card';
    card.id = `special-proc-card-${proc.id}`;

    let sectionsHtml = '';
    proc.sections.forEach(sec => {
      let stepsHtml = '';
      if (sec.steps && sec.steps.length) {
        stepsHtml = `
          <ol class="proc-step-list">
            ${sec.steps.map((st, i) => `
              <li class="proc-step-item">
                <span class="proc-step-num">${i + 1}</span>
                <span class="proc-step-text">${st}</span>
              </li>
            `).join('')}
          </ol>
        `;
      }

      let templateBoxHtml = '';
      if (sec.templateText) {
        const escapedTpl = sec.templateText.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        templateBoxHtml = `
          <div class="proc-template-box" style="margin: 12px 0;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; flex-wrap:wrap; gap:6px;">
              <span style="font-size:11px; font-weight:800; color:var(--text-dim); text-transform:uppercase;">📝 Texto Justificativo Modelo para la AEAT:</span>
              <button type="button" class="aeat-copy-btn" onclick="copySpecialProcText(this, '${escapedTpl}')" style="padding: 4px 10px; font-size: 11px;">
                <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-copy"/></svg> <span>📋 Copiar Texto</span>
              </button>
            </div>
            <p style="font-size:12px; font-style:italic; color:var(--text-main); margin:0; line-height:1.5;">"${sec.templateText}"</p>
          </div>
        `;
      }

      let tipBoxHtml = '';
      if (sec.tip) {
        tipBoxHtml = `
          <div class="proc-tip-box">
            <strong>💡 Consejo del Gestor:</strong> ${sec.tip}
          </div>
        `;
      }

      sectionsHtml += `
        <div class="proc-section-block" style="margin-bottom: 16px;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
            <h4 style="font-size:13.5px; font-weight:800; color:var(--text-main); margin:0;">${sec.title}</h4>
            <span class="aeat-step-tag ${sec.tagClass || ''}">${sec.tag}</span>
          </div>
          ${sec.desc ? `<p style="font-size:12.5px; color:var(--text-dim); margin:0 0 8px 0; line-height:1.4;">${sec.desc}</p>` : ''}
          ${stepsHtml}
          ${templateBoxHtml}
          ${tipBoxHtml}
        </div>
      `;
    });

    let criticalAlertHtml = '';
    if (proc.criticalAlert) {
      const isWarn = proc.criticalAlert.tipo === 'warning';
      const borderCol = isWarn ? '#f59e0b' : '#ef4444';
      const bgCol = isWarn ? 'rgba(245, 158, 11, 0.08)' : 'rgba(239, 68, 68, 0.08)';
      criticalAlertHtml = `
        <div class="aeat-alert-box ${proc.criticalAlert.tipo || 'danger'}" style="margin: 0 0 16px 0; border-left: 4px solid ${borderCol}; background: ${bgCol}; border-radius: 8px; padding: 12px 14px;">
          <strong style="color: ${borderCol}; font-size: 13px; display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">${proc.criticalAlert.titulo}</strong>
          <p style="margin: 0; font-size: 12px; line-height: 1.5; color: var(--text-main);">${proc.criticalAlert.texto}</p>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="special-proc-header" onclick="toggleSpecialProcedureCollapse('${proc.id}')" style="cursor:pointer;" title="Pulsar para desplegar o plegar">
        <div style="display:flex; align-items:center; gap:12px; flex:1;">
          <div class="special-proc-icon-wrap">
            <svg class="ag-icon ag-icon-md"><use href="#${proc.icon}"/></svg>
          </div>
          <div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:2px;">
              <h3 class="special-proc-title">${proc.title}</h3>
              <span class="special-proc-badge urgency-${proc.urgency}">${proc.urgencyLabel}</span>
            </div>
            <p class="special-proc-subtitle">${proc.subtitle}</p>
          </div>
        </div>
        <button type="button" class="special-proc-toggle-btn" aria-label="Desplegar guía" style="background:none; border:none; color:var(--text-dim); cursor:pointer; padding:6px;">
          <svg class="ag-icon ag-icon-sm special-proc-chevron" id="special-proc-chevron-${proc.id}" style="transition:transform 0.25s ease; ${isFirst ? 'transform:rotate(180deg);' : ''}"><use href="#ag-icon-arrow-down-right"/></svg>
        </button>
      </div>

      <p class="special-proc-summary">${proc.summary}</p>

      <div id="special-proc-body-${proc.id}" class="special-proc-body" style="display:${isFirst ? 'block' : 'none'}; margin-top:14px; border-top:1px solid var(--border-color); padding-top:14px;">
        ${criticalAlertHtml}
        ${sectionsHtml}
        <div class="special-proc-actions" style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px; padding-top:12px; border-top:1px solid rgba(255,255,255,0.05); align-items:center;">
          <a href="${proc.urlSede}" target="_blank" rel="noopener noreferrer" class="aeat-sede-btn" style="text-decoration:none; display:inline-flex; align-items:center; gap:6px;">
            <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-compass"/></svg> <span>🌐 ${proc.urlLabel} ↗</span>
          </a>
          ${proc.id === 'requerimiento' ? `
            <button type="button" class="btn-gestoria-pack" onclick="exportQuarterlyGestoriaPack()" style="padding:0 12px; height:34px; border-radius:8px; border:none; background:linear-gradient(135deg, #059669 0%, #10b981 100%); color:#fff; font-weight:700; font-size:12px; cursor:pointer; display:inline-flex; align-items:center; gap:6px;">
              <svg class="ag-icon ag-icon-xs"><use href="#ag-icon-package"/></svg> <span>Generar Dossier ZIP para Hacienda</span>
            </button>
          ` : ''}
        </div>
      </div>
    `;

    container.appendChild(card);
  });
}

function toggleSpecialProcedureCollapse(procId) {
  const body = document.getElementById(`special-proc-body-${procId}`);
  const chevron = document.getElementById(`special-proc-chevron-${procId}`);
  if (!body) return;
  const isHidden = body.style.display === 'none' || body.style.display === '';
  body.style.display = isHidden ? 'block' : 'none';
  if (chevron) {
    chevron.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
  }
}

function copySpecialProcText(btn, textToCopy) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textToCopy).then(() => {
      showCopyBtnFeedback(btn);
    }).catch(() => {
      fallbackCopyText(textToCopy, () => showCopyBtnFeedback(btn));
    });
  } else {
    fallbackCopyText(textToCopy, () => showCopyBtnFeedback(btn));
  }
}

function showCopyBtnFeedback(btn) {
  if (!btn) return;
  const originalHtml = btn.innerHTML;
  btn.innerHTML = '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-check"/></svg> <span>¡Copiado!</span>';
  btn.style.background = 'rgba(16, 185, 129, 0.2)';
  btn.style.color = '#10b981';
  btn.style.borderColor = '#10b981';
  setTimeout(() => {
    btn.innerHTML = originalHtml;
    btn.style.background = '';
    btn.style.color = '';
    btn.style.borderColor = '';
  }, 2200);
}

function openSpecialProcedureFromCard(modelId, procId = null) {
  const mKey = String(modelId || '').toLowerCase();
  let resolvedProc = procId;
  if (!resolvedProc) {
    if (mKey === 'm036' || mKey === 'm037') {
      resolvedProc = 'censo_036_037';
    } else if (typeof getTaxModelWindowStatus === 'function') {
      const y = parseInt(document.getElementById('tax-year')?.value, 10) || new Date().getFullYear();
      const q = parseInt(document.getElementById('tax-quarter')?.value, 10) || 1;
      const st = getTaxModelWindowStatus(mKey, y, q);
      resolvedProc = (st && st.status === 'fuera_plazo') ? 'fuera_plazo' : 'modificacion';
    } else {
      resolvedProc = 'modificacion';
    }
  }
  switchFiscalModelsSubTab('especiales');
  const container = document.getElementById('special-procedures-container');
  if (container && mKey) {
    let ctxBanner = document.getElementById('special-proc-origin-context');
    if (!ctxBanner) {
      ctxBanner = document.createElement('div');
      ctxBanner.id = 'special-proc-origin-context';
      ctxBanner.style.cssText = 'margin-bottom:14px; padding:10px 14px; border-radius:10px; background:rgba(var(--primary-rgb, 54,122,161), 0.12); border:1px solid var(--primary); font-size:12px; font-weight:700; color:var(--text-main); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;';
      container.insertBefore(ctxBanner, container.firstChild);
    }
    const escM = typeof escHtmlStrict === 'function' ? escHtmlStrict(mKey.toUpperCase()) : mKey.toUpperCase();
    ctxBanner.innerHTML = `<span>📌 Contexto de trámite abierto para <strong>Modelo ${escM}</strong></span><span class="tax-badge tax-badge--info">${resolvedProc === 'fuera_plazo' ? 'Fuera de plazo' : (resolvedProc === 'censo_036_037' ? 'Censal 036/037' : 'Rectificativa / Complementaria')}</span>`;
  }
  const body = document.getElementById(`special-proc-body-${resolvedProc}`);
  const chevron = document.getElementById(`special-proc-chevron-${resolvedProc}`);
  if (body) {
    body.style.display = 'block';
    if (chevron) chevron.style.transform = 'rotate(180deg)';
  }
  const card = document.getElementById(`special-proc-card-${resolvedProc}`);
  if (card) {
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    card.classList.add('highlight-pulse');
    setTimeout(() => card.classList.remove('highlight-pulse'), 2000);
  }
}


function getM303Casillas(mockData = null) {
  const c01 = mockData ? (mockData.c01 || 0) : (parseFloat(document.getElementById('m303-c01')?.value) || 0);
  const c03 = mockData ? (mockData.c03 || 0) : (parseFloat(document.getElementById('m303-c03')?.value) || 0);
  const c04 = mockData ? (mockData.c04 || 0) : (parseFloat(document.getElementById('m303-c04')?.value) || 0);
  const c06 = mockData ? (mockData.c06 || 0) : (parseFloat(document.getElementById('m303-c06')?.value) || 0);
  const c07 = mockData ? (mockData.c07 || 0) : (parseFloat(document.getElementById('m303-c07')?.value) || 0);
  const c09 = mockData ? (mockData.c09 || 0) : (parseFloat(document.getElementById('m303-c09')?.value) || 0);
  const c10 = mockData ? (mockData.c10 || mockData.adqIntraBaseC10 || 0) : (parseFloat(document.getElementById('m303-c10')?.value) || 0);
  const c11 = mockData ? (mockData.c11 || mockData.adqIntraCuotaC11 || 0) : (parseFloat(document.getElementById('m303-c11')?.value) || 0);
  const c12 = mockData ? (mockData.c12 || mockData.ispRecBaseC12 || 0) : (parseFloat(document.getElementById('m303-c12')?.value) || 0);
  const c13 = mockData ? (mockData.c13 || mockData.ispRecCuotaC13 || 0) : (parseFloat(document.getElementById('m303-c13')?.value) || 0);
  const c27 = Math.round((c03 + c06 + c09 + c11 + c13 + Number.EPSILON) * 100) / 100;

  const c28 = mockData ? (mockData.c28 || 0) : (parseFloat(document.getElementById('m303-c28')?.value) || 0);
  const c29 = mockData ? (mockData.c29 || 0) : (parseFloat(document.getElementById('m303-c29')?.value) || 0);
  const c30 = mockData ? (mockData.c30 || 0) : (parseFloat(document.getElementById('m303-c30')?.value) || 0);
  const c31 = mockData ? (mockData.c31 || 0) : (parseFloat(document.getElementById('m303-c31')?.value) || 0);
  const c36 = mockData ? (mockData.c36 || mockData.dedIntraBaseC36 || 0) : (parseFloat(document.getElementById('m303-c36')?.value) || 0);
  const c37 = mockData ? (mockData.c37 || mockData.dedIntraCuotaC37 || 0) : (parseFloat(document.getElementById('m303-c37')?.value) || 0);
  const c45 = Math.round((c29 + c31 + c37 + Number.EPSILON) * 100) / 100;
  const c46 = Math.round((c27 - c45 + Number.EPSILON) * 100) / 100;

  const c59 = mockData ? (mockData.c59 || mockData.entregasIntraC59 || 0) : (parseFloat(document.getElementById('m303-c59')?.value) || 0);
  const c60 = mockData ? (mockData.c60 || mockData.exportacionesC60 || 0) : (parseFloat(document.getElementById('m303-c60')?.value) || 0);
  const c61 = mockData ? (mockData.c61 || mockData.noSujetasIspEmitC61 || 0) : (parseFloat(document.getElementById('m303-c61')?.value) || 0);
  const c123 = mockData ? (mockData.c123 || mockData.ossC123 || 0) : (parseFloat(document.getElementById('m303-c123')?.value) || 0);

  const c110 = mockData ? (mockData.c110 !== undefined ? mockData.c110 : (mockData.c67 || 0)) : (parseFloat(document.getElementById('m303-c67')?.value) || 0);

  let c71 = 0;
  if (c46 > 0) {
    const applied = Math.min(c46, c110);
    c71 = Math.round((c46 - applied + Number.EPSILON) * 100) / 100;
  } else if (c46 < 0) {
    c71 = c46;
  } else {
    c71 = 0;
  }

  const page2Title = 'Página 2: IVA Devengado y Deducible (Régimen General)';
  const page3Title = 'Página 3: Información Adicional (Exentas / Exportaciones / ISP)';
  const page4Title = 'Página 4: Compensación y Resultado';

  const rows = [];
  rows.push({
    box: '01',
    aeatPage: page2Title,
    officialLabel: 'Régimen General: Base imponible al 21%',
    humanLabel: 'Base imponible de las facturas emitidas a clientes al 21%',
    value: c01
  });
  rows.push({
    box: '03',
    aeatPage: page2Title,
    officialLabel: 'Régimen General: Cuota devengada al 21%',
    humanLabel: 'IVA que has cobrado de tus clientes (21%)',
    value: c03
  });

  if (c04 > 0 || c06 > 0) {
    rows.push({
      box: '04',
      aeatPage: page2Title,
      officialLabel: 'Régimen General: Base imponible al 10%',
      humanLabel: 'Base imponible facturada al tipo reducido del 10%',
      value: c04
    });
    rows.push({
      box: '06',
      aeatPage: page2Title,
      officialLabel: 'Régimen General: Cuota devengada al 10%',
      humanLabel: 'IVA repercutido al tipo reducido del 10%',
      value: c06
    });
  }

  if (c07 > 0 || c09 > 0) {
    rows.push({
      box: '07',
      aeatPage: page2Title,
      officialLabel: 'Régimen General: Base imponible al 4%',
      humanLabel: 'Base imponible facturada al tipo superreducido del 4%',
      value: c07
    });
    rows.push({
      box: '09',
      aeatPage: page2Title,
      officialLabel: 'Régimen General: Cuota devengada al 4%',
      humanLabel: 'IVA repercutido al 4%',
      value: c09
    });
  }

  if (c10 > 0 || c11 > 0) {
    rows.push({
      box: '10',
      aeatPage: page2Title,
      officialLabel: 'Adquisiciones intracomunitarias de bienes y servicios: Base',
      humanLabel: 'Compras UE recibidas sin IVA (Google/Meta Ads, SaaS UE, mercancía UE)',
      value: c10
    });
    rows.push({
      box: '11',
      aeatPage: page2Title,
      officialLabel: 'Adquisiciones intracomunitarias de bienes y servicios: Cuota devengada',
      humanLabel: 'IVA autorrepercutido de tus compras UE (se compensa en casilla [37])',
      value: c11
    });
  }

  if (c12 > 0 || c13 > 0) {
    rows.push({
      box: '12',
      aeatPage: page2Title,
      officialLabel: 'Otras operaciones con inversión del sujeto pasivo: Base',
      humanLabel: 'Servicios o ejecuciones de obra recibidas sin IVA por ISP (Art. 84)',
      value: c12
    });
    rows.push({
      box: '13',
      aeatPage: page2Title,
      officialLabel: 'Otras operaciones con inversión del sujeto pasivo: Cuota devengada',
      humanLabel: 'IVA autorrepercutido por ISP recibida (deducible en [29]/[31])',
      value: c13
    });
  }

  rows.push({
    box: '27',
    aeatPage: page2Title,
    officialLabel: 'Total cuota devengada',
    humanLabel: 'Suma total del IVA devengado en el trimestre',
    value: c27
  });

  rows.push({
    box: '28',
    aeatPage: page2Title,
    officialLabel: 'Por cuotas soportadas en operaciones interiores corrientes: Base',
    humanLabel: 'Base imponible de tus compras y gastos corrientes deducibles',
    value: c28
  });
  rows.push({
    box: '29',
    aeatPage: page2Title,
    officialLabel: 'Por cuotas soportadas en operaciones interiores corrientes: Cuota',
    humanLabel: 'IVA que has pagado a proveedores y te desgravas',
    value: c29
  });

  if (c30 > 0 || c31 > 0) {
    rows.push({
      box: '30',
      aeatPage: page2Title,
      officialLabel: 'Por cuotas soportadas en bienes de inversión: Base',
      humanLabel: 'Base de bienes de inversión (maquinaria, equipos informáticos)',
      value: c30
    });
    rows.push({
      box: '31',
      aeatPage: page2Title,
      officialLabel: 'Por cuotas soportadas en bienes de inversión: Cuota',
      humanLabel: 'IVA deducible de bienes de inversión',
      value: c31
    });
  }

  if (c36 > 0 || c37 > 0) {
    rows.push({
      box: '36',
      aeatPage: page2Title,
      officialLabel: 'Adquisiciones intracomunitarias de bienes y servicios corrientes: Base',
      humanLabel: 'Base deducible de compras UE autoliquidadas en casilla [10]',
      value: c36
    });
    rows.push({
      box: '37',
      aeatPage: page2Title,
      officialLabel: 'Adquisiciones intracomunitarias de bienes y servicios corrientes: Cuota',
      humanLabel: 'IVA deducible de tus compras UE (neutraliza [11] si deduces al 100%)',
      value: c37
    });
  }

  if (c59 > 0) {
    rows.push({
      box: '59',
      aeatPage: page3Title,
      officialLabel: 'Entregas intracomunitarias exentas (Art. 25 LIVA)',
      humanLabel: 'Facturas emitidas sin IVA a clientes UE con NIF-IVA intracomunitario',
      value: c59
    });
  }
  if (c60 > 0) {
    rows.push({
      box: '60',
      aeatPage: page3Title,
      officialLabel: 'Exportaciones y operaciones asimiladas (Art. 21 LIVA)',
      humanLabel: 'Facturas emitidas fuera de la Unión Europea',
      value: c60
    });
  }
  if (c61 > 0) {
    rows.push({
      box: '61',
      aeatPage: page3Title,
      officialLabel: 'Operaciones no sujetas por reglas de localización o ISP emitidas',
      humanLabel: 'Facturas emitidas con Inversión del Sujeto Pasivo o no sujetas Art. 69/70',
      value: c61
    });
  }
  if (c123 > 0) {
    rows.push({
      box: '123',
      aeatPage: page3Title,
      officialLabel: 'Operaciones acogidas a los regímenes especiales OSS / IOSS (no gravadas en M303)',
      humanLabel: 'Ventas B2C a particulares UE declaradas en tu Modelo 369 de Ventanilla Única',
      value: c123
    });
  }

  if (c110 > 0) {
    rows.push({
      box: '110',
      aeatPage: page4Title,
      officialLabel: 'Cuotas a compensar pendientes de periodos anteriores aplicadas',
      humanLabel: 'Saldo acumulado a tu favor de trimestres anteriores que descuentas',
      value: c110
    });
  }

  rows.push({
    box: '71',
    aeatPage: page4Title,
    officialLabel: 'Resultado de la autoliquidación',
    humanLabel: c71 > 0 ? 'Importe final a pagar a Hacienda' : (c71 < 0 ? 'Importe a compensar en siguientes trimestres' : 'Resultado cero (sin pago ni compensación)'),
    value: c71
  });

  return rows.map(r => ({
    ...r,
    formatted: (typeof eur === 'function' ? eur(r.value) : r.value.toFixed(2)) + ' €',
    rawCopy: Math.abs(r.value).toFixed(2).replace('.', ',')
  }));
}

function getM130Casillas(mockData = null) {
  const c01 = mockData ? (mockData.c01 || 0) : (parseFloat(document.getElementById('m130-c01')?.value) || 0);
  const c02 = mockData ? (mockData.c02 || 0) : (parseFloat(document.getElementById('m130-c02')?.value) || 0);
  const c03 = Math.round((c01 - c02 + Number.EPSILON) * 100) / 100;
  const c04 = c03 > 0 ? Math.round((c03 * 0.20 + Number.EPSILON) * 100) / 100 : 0;
  const c05 = mockData ? (mockData.c05 || 0) : (parseFloat(document.getElementById('m130-c06')?.value) || 0);
  const c07ret = mockData ? (mockData.c07 !== undefined ? mockData.c07 : (mockData.c05 || 0)) : (parseFloat(document.getElementById('m130-c05')?.value) || 0);
  const c13 = mockData ? (mockData.c13 || 0) : (parseFloat(document.getElementById('m130-c13')?.value) || 0);

  const prevRes = c04 - c07ret - c05;
  let c19 = 0;
  if (prevRes > 0) {
    c19 = Math.max(0, Math.round((prevRes - c13 + Number.EPSILON) * 100) / 100);
  } else {
    c19 = Math.round((prevRes + Number.EPSILON) * 100) / 100;
  }

  const page1Title = 'Página 1: Actividades Económicas en Estimación Directa (Apartado I)';
  const page2Title = 'Página 2: Liquidación y Resultado Final (Apartado III)';

  const rows = [
    {
      box: '01',
      aeatPage: page1Title,
      officialLabel: 'Ingresos computables de la actividad (acumulado anual)',
      humanLabel: 'Facturación total cobrada desde el 1 de enero hasta fin de trimestre',
      value: c01
    },
    {
      box: '02',
      aeatPage: page1Title,
      officialLabel: 'Gastos fiscalmente deducibles (acumulado anual)',
      humanLabel: 'Gastos acumulados de tu actividad desde el 1 de enero',
      value: c02
    },
    {
      box: '03',
      aeatPage: page1Title,
      officialLabel: 'Rendimiento neto ([01] - [02])',
      humanLabel: 'Beneficio neto acumulado de tu negocio en lo que va de año',
      value: c03
    },
    {
      box: '04',
      aeatPage: page1Title,
      officialLabel: 'Pago fraccionado previo (20% de [03])',
      humanLabel: '20% de anticipo a cuenta del IRPF anual sobre tu rendimiento neto',
      value: c04
    },
    {
      box: '05',
      aeatPage: page2Title,
      officialLabel: 'A deducir: Pagos fraccionados ingresados por trimestres anteriores',
      humanLabel: 'Lo que ya pagaste en los Modelos 130 de trimestres anteriores de este año (1T, 2T, 3T)',
      value: c05,
      warningText: '🚨 ¡MUY IMPORTANTE! Si ya presentaste y pagaste el Modelo 130 en 1T, 2T o 3T de este año, comprueba que has introducido la suma. Dejar esta casilla a 0 duplicará el pago de tu IRPF.'
    },
    {
      box: '07',
      aeatPage: page2Title,
      officialLabel: 'Retenciones e ingresos a cuenta soportados en el ejercicio',
      humanLabel: 'Retenciones de IRPF que tus clientes ya te descontaron en tus facturas',
      value: c07ret
    }
  ];

  if (c13 > 0) {
    rows.push({
      box: '13',
      aeatPage: page2Title,
      officialLabel: 'Deducción por rentas bajas (Art. 110.3.c RIRPF)',
      humanLabel: 'Minoración legal por rendimientos año anterior inferiores a 12.000 €',
      value: c13
    });
  }

  rows.push({
    box: '19',
    aeatPage: page2Title,
    officialLabel: 'Resultado de la autoliquidación (Total a ingresar)',
    humanLabel: c19 > 0 ? 'Pago a ingresar en Hacienda por este trimestre' : 'Resultado cero (no hay que pagar nada)',
    value: c19
  });

  return rows.map(r => ({
    ...r,
    formatted: (typeof eur === 'function' ? eur(r.value) : r.value.toFixed(2)) + ' €',
    rawCopy: Math.abs(r.value).toFixed(2).replace('.', ',')
  }));
}

function getM111Casillas(mockData = null) {
  const c01 = mockData ? (mockData.c01 || 0) : (parseFloat(document.getElementById('m111-c01')?.value) || 0);
  let c02 = 0;
  if (mockData) {
    c02 = mockData.c02 || 0;
  } else {
    const c02El = document.getElementById('m111-c02');
    c02 = c02El ? (parseFloat(c02El.textContent.replace(/[^0-9.-]/g, '')) || 0) : 0;
  }

  const c07 = mockData ? (mockData.c07 || 0) : (parseFloat(document.getElementById('m111-c07')?.value) || 0);
  let c09 = 0;
  if (mockData) {
    c09 = mockData.c09 || 0;
  } else {
    const c09El = document.getElementById('m111-c09');
    c09 = c09El ? (parseFloat(c09El.textContent.replace(/[^0-9.-]/g, '')) || 0) : 0;
  }

  const total = Math.round((c02 + c09 + Number.EPSILON) * 100) / 100;

  const pageTrabajo = 'Página 1: Rendimientos del Trabajo (Apartado I)';
  const pageProfesionales = 'Página 1: Rendimientos de Actividades Económicas (Apartado II)';
  const pageTotal = 'Página 2: Total Liquidación (Apartado III)';

  const rows = [];
  if (c01 > 0 || c02 > 0) {
    rows.push({
      box: '02',
      aeatPage: pageTrabajo,
      officialLabel: 'Rendimientos del trabajo: Importe de las percepciones',
      humanLabel: 'Bases brutas salariales abonadas a trabajadores en nómina',
      value: c01
    });
    rows.push({
      box: '03',
      aeatPage: pageTrabajo,
      officialLabel: 'Rendimientos del trabajo: Importe de las retenciones',
      humanLabel: 'Retenciones IRPF descontadas a empleados en nómina',
      value: c02
    });
  }

  rows.push({
    box: '08',
    aeatPage: pageProfesionales,
    officialLabel: 'Rendimientos de actividades económicas: Importe de las percepciones',
    humanLabel: 'Base imponible de facturas recibidas de profesionales con retención',
    value: c07
  });
  rows.push({
    box: '09',
    aeatPage: pageProfesionales,
    officialLabel: 'Rendimientos de actividades económicas: Importe de las retenciones',
    humanLabel: 'Retención de IRPF retenida a profesionales que ahora ingresas a Hacienda',
    value: c09
  });

  rows.push({
    box: '28',
    aeatPage: pageTotal,
    officialLabel: 'Total liquidación (Resultado a ingresar)',
    humanLabel: 'Total retenciones del trimestre a pagar a la AEAT',
    value: total
  });

  return rows.map(r => ({
    ...r,
    formatted: (typeof eur === 'function' ? eur(r.value) : r.value.toFixed(2)) + ' €',
    rawCopy: Math.abs(r.value).toFixed(2).replace('.', ',')
  }));
}

function getM115Casillas(mockData = null) {
  const c01 = mockData ? (mockData.c01 || 0) : (parseInt(document.getElementById('m115-c01')?.value || 0) || 0);
  const c02 = mockData ? (mockData.c02 || 0) : (parseFloat(document.getElementById('m115-c02')?.value || 0) || 0);
  const c03 = mockData ? (mockData.c03 || 0) : (parseFloat(document.getElementById('m115-c03')?.value || 0) || 0);
  const c04 = mockData ? (mockData.c04 || 0) : (parseFloat(document.getElementById('m115-c04')?.value || 0) || 0);
  const c05 = Math.round((c03 - c04 + Number.EPSILON) * 100) / 100;

  const page1Title = 'Página 1: Liquidación de Retenciones de Arrendamientos';

  const rows = [
    {
      box: '01',
      aeatPage: page1Title,
      officialLabel: 'Número de perceptores',
      humanLabel: 'Número de propietarios a los que pagas alquiler con retención',
      value: c01,
      isInteger: true
    },
    {
      box: '02',
      aeatPage: page1Title,
      officialLabel: 'Base de las retenciones',
      humanLabel: 'Importe del alquiler neto de oficinas o locales del trimestre',
      value: c02
    },
    {
      box: '03',
      aeatPage: page1Title,
      officialLabel: 'Retenciones e ingresos a cuenta (19%)',
      humanLabel: '19% de retención practicada que debes ingresar en Hacienda',
      value: c03
    }
  ];

  if (c04 > 0) {
    rows.push({
      box: '04',
      aeatPage: page1Title,
      officialLabel: 'A deducir (declaraciones anteriores)',
      humanLabel: 'Pagos previos efectuados en declaraciones de este mismo periodo',
      value: c04
    });
  }

  rows.push({
    box: '05',
    aeatPage: page1Title,
    officialLabel: 'Resultado a ingresar',
    humanLabel: 'Total a pagar a la AEAT por el alquiler del local',
    value: c05
  });

  return rows.map(r => ({
    ...r,
    formatted: r.isInteger ? String(r.value) : ((typeof eur === 'function' ? eur(r.value) : r.value.toFixed(2)) + ' €'),
    rawCopy: r.isInteger ? String(r.value) : Math.abs(r.value).toFixed(2).replace('.', ',')
  }));
}


Object.assign(AEAT_MODELS_GUIDE, {
  m303: {
    id: 'm303',
    title: 'Modelo 303 · Autoliquidación del Impuesto sobre el Valor Añadido (IVA)',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G414.shtml',
    preguntasPrevias: [
      {
        pregunta: '¿Tributa exclusivamente en territorio común?',
        respuestaRecomendada: 'SÍ',
        badge: 'Sí',
        explicacion: 'Salvo que tengas domicilio fiscal y tributes en las Haciendas Forales (País Vasco o Navarra).'
      },
      {
        pregunta: '¿Está inscrito en el Registro de Devolución Mensual (REDEME)?',
        respuestaRecomendada: 'NO',
        badge: 'No',
        explicacion: 'Los autónomos y micropymes tributan por trimestres ordinarios salvo solicitud expresa previa.'
      },
      {
        pregunta: '¿Aplica la regla de prorrata en este periodo?',
        respuestaRecomendada: 'NO (Salvo actividades exentas)',
        badge: 'General: No',
        explicacion: 'Marca NO salvo que realices actividades exentas (médicas, formativas) junto a tu actividad comercial.'
      },
      {
        pregunta: '¿Ha sido declarado en concurso de acreedores en este periodo?',
        respuestaRecomendada: 'NO',
        badge: 'No',
        explicacion: 'Solo aplica a empresas en proceso judicial concursal.'
      },
      {
        pregunta: '¿Está acogido al régimen especial del Criterio de Caja?',
        respuestaRecomendada: 'NO',
        badge: 'No',
        explicacion: 'Solo marca SÍ si tramitaste previamente tu opción censal ante la Agencia Tributaria.'
      }
    ],
    alertasClave: [
      {
        tipo: 'warning',
        titulo: '⚠️ Cuidado con la Casilla [110] en la Página 4 (Arrastre de compensación anterior)',
        texto: 'Si el trimestre anterior te salió con saldo negativo (a compensar), Hacienda NO lo traslada sola. Debes avanzar hasta la Página 4 del formulario oficial y revisar que el importe aparezca en la Casilla [110] para no pagar de más.'
      },
      {
        tipo: 'info',
        titulo: '⏰ Plazos oficiales de domiciliación bancaria vs NRC',
        texto: 'Domiciliación en cuenta bancaria: del día 1 al 15 de abril/julio/octubre (y hasta el 25 de enero en 4T). Pasado ese plazo (días 16 al 20/30), debes pagar mediante NRC o tarjeta de crédito.'
      }
    ],
    getCasillas: (mockData) => getM303Casillas(mockData)
  },
  m130: {
    id: 'm130',
    title: 'Modelo 130 · Pago Fraccionado IRPF Autónomos (Estimación Directa)',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/G601.shtml',
    preguntasPrevias: [
      {
        pregunta: '¿Modalidad de Estimación Directa?',
        respuestaRecomendada: 'Simplificada',
        badge: 'Simplificada',
        explicacion: 'Modalidad general para el 99% de autónomos con facturación inferior a 600.000 € anuales.'
      },
      {
        pregunta: '¿Realiza actividades agrícolas, ganaderas, forestales o pesqueras?',
        respuestaRecomendada: 'NO',
        badge: 'No',
        explicacion: 'Solo cumplimentar el Apartado I (Actividades económicas distintas de las agrícolas).'
      },
      {
        pregunta: '¿Deducción del Art. 110.3.c del Reglamento (Rendimientos bajos año anterior)?',
        respuestaRecomendada: 'Automática en Casilla [13]',
        badge: 'Automática',
        explicacion: 'Si tu rendimiento neto en el ejercicio anterior fue ≤ 12.000 €, AUTOGEST aplica la minoración en casilla [13].'
      }
    ],
    alertasClave: [
      {
        tipo: 'danger',
        titulo: '🚨 Casilla [05]: ¡Punto ciego de doble pago de IRPF!',
        texto: 'El Modelo 130 es acumulativo desde el 1 de enero. Si estás en el 2T, 3T o 4T y ya hiciste pagos fraccionados en los trimestres previos, es IMPRESCINDIBLE consignar la suma en la Casilla [05]. Si la dejas a 0, Hacienda te volverá a cobrar todo el IRPF acumulado desde enero.'
      },
      {
        tipo: 'warning',
        titulo: '⚠️ Casilla 07: Retenciones de IRPF soportadas en tus facturas',
        texto: 'Si emites facturas a empresas u otros autónomos con retención del 7% o 15%, asegúrate de que están computadas en la Casilla [07] para descontarlas íntegramente del pago trimestral.'
      },
      {
        tipo: 'info',
        titulo: '⏰ Modelo Acumulado Anual',
        texto: 'El Modelo 130 no es trimestral estanco: suma ingresos y gastos desde el 1 de enero. Lo pagado en trimestres anteriores se descuenta automáticamente en la Casilla [05].'
      }
    ],
    getCasillas: (mockData) => getM130Casillas(mockData)
  },
  m111: {
    id: 'm111',
    title: 'Modelo 111 · Retenciones e Ingresos a Cuenta (Nóminas y Profesionales)',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GH01.shtml',
    preguntasPrevias: [
      {
        pregunta: '¿Tiene trabajadores por cuenta ajena contratados en nómina?',
        respuestaRecomendada: 'Según tu plantilla',
        badge: 'Verificar',
        explicacion: 'Si no tienes contratados empleados, deja las casillas [01]-[03] a 0 y rellena solo las casillas de profesionales.'
      },
      {
        pregunta: '¿Has pagado facturas con retención a profesionales independientes?',
        respuestaRecomendada: 'SÍ',
        badge: 'Casillas [07]-[09]',
        explicacion: 'Es obligatorio declarar e ingresar las retenciones del 7% o 15% que aplicaste en facturas de tu asesor, diseñador o abogado.'
      }
    ],
    alertasClave: [
      {
        tipo: 'warning',
        titulo: '⚠️ Obligación estricta de ingreso',
        texto: 'El dinero retenido pertenece a Hacienda y a los profesionales. No ingresarlo en plazo conlleva recargos y sanciones inmediatas.'
      },
      {
        tipo: 'info',
        titulo: '⏰ Resumen Anual Modelo 190',
        texto: 'En enero deberás presentar el Modelo 190 identificando a cada profesional y trabajador con su NIF e importes anuales.'
      }
    ],
    getCasillas: (mockData) => getM111Casillas(mockData)
  },
  m115: {
    id: 'm115',
    title: 'Modelo 115 · Retenciones por Arrendamiento de Inmuebles Urbanos (Locales)',
    urlSede: 'https://sede.agenciatributaria.gob.es/Sede/procedimientoini/GH02.shtml',
    preguntasPrevias: [
      {
        pregunta: '¿Tiene arrendado un local, nave u oficina para la actividad?',
        respuestaRecomendada: 'SÍ',
        badge: 'Sí',
        explicacion: 'Obligatorio si eres el arrendatario y recibes factura mensual con retención del 19% de IRPF.'
      },
      {
        pregunta: '¿El importe anual abonado al arrendador supera los 900 €?',
        respuestaRecomendada: 'SÍ',
        badge: 'Sí',
        explicacion: 'Si no supera los 900 € anuales a un mismo propietario, la ley te exime de retener y presentar este modelo.'
      }
    ],
    alertasClave: [
      {
        tipo: 'warning',
        titulo: '⚠️ Retención oficial fija al 19%',
        texto: 'Verifica que la base imponible y el 19% cuadren exactamente con la suma de las facturas de alquiler emitidas por tu arrendador.'
      },
      {
        tipo: 'info',
        titulo: '⏰ Resumen Anual Modelo 180',
        texto: 'En enero deberás presentar el Modelo 180 con la Referencia Catastral del inmueble y el NIF del propietario.'
      }
    ],
    getCasillas: (mockData) => getM115Casillas(mockData)
  }
});


function r2Fiscal(val) {
  return Math.round(((Number(val) || 0) + Number.EPSILON) * 100) / 100;
}

/**
 * Motor unificado multi-régimen de reserva fiscal (Hucha Cockpit, Beneficios, Cashflow y Balance 475x).
 * Regla de oro CFO: nunca compensa saldos negativos de un impuesto (ej. M303) contra impuestos positivos a ingresar (ej. M369/M111/M130).
 */
function calculateTaxReserveSummary(docs = [], allGastos = [], prof = {}, year = null, quarterOrAll = null, startDate = null, endDate = null) {
  const p = prof && typeof prof === 'object' ? prof : {};
  const targetYear = parseInt(year, 10) || new Date().getFullYear();
  const qNum = (quarterOrAll >= 1 && quarterOrAll <= 4) ? Number(quarterOrAll) : null;
  const entityType = p.entityType || 'autonomo';
  const isDomestic = entityType === 'personal' || entityType === 'jubilado';
  const isSociedad = entityType === 'sociedad';
  const isCB = entityType === 'comunidad_bienes';
  const sc = p.specialCollective || 'none';
  const irpfRegime = p.irpfRegime || 'directa';
  const isModulos = irpfRegime === 'modulos' && !isSociedad && !isDomestic;
  const isRE = Boolean(p.recargoEquivalencia) && !isSociedad && !isDomestic;
  const isReagp = sc === 'reagp' && !isSociedad && !isDomestic;
  const isIvaExempt = (p.ivaEnabled === false) && !isDomestic;
  const isIgic = p.taxRegime === 'igic';
  const ossEnabled = Boolean(p.ossEnabled);
  const ivaAppliesM303 = !isDomestic && !isRE && !isReagp && !isIvaExempt;

  if (isDomestic) {
    return {
      isDomestic: true,
      ivaAppliesM303: false,
      isSociedad: false,
      isCB: false,
      isModulos: false,
      isRE: false,
      isReagp: false,
      isExoneradoArtistas: false,
      m303: 0, m420: 0, m309: 0, m369: 0,
      m130: 0, m131: 0, isReserva: 0,
      m111: 0, m115: 0, m123: 0,
      cbComuneroInfo: 0,
      rentaDiferencial: 0,
      cryptoReserva: 0,
      pokerReserva: 0,
      patrimonioExtraReserva: 0,
      hasNichePatrimonio: false,
      indirectosReserva: 0,
      directosReserva: 0,
      custodiaReserva: 0,
      ivaReserva: 0,
      irpfOrIsReserva: 0,
      retencionesReserva: 0,
      totalExigible: 0,
      totalReserva: 0,
      ivaLabel: 'IVA:',
      directLabel: 'IRPF:',
      regimeBadge: 'Particular / Doméstico',
      subtitle: 'Perfil doméstico sin actividad económica ni modelos trimestrales.'
    };
  }

  const parseAnyFiscalDate = (raw) => {
    if (!raw) return null;
    if (raw instanceof Date) return isNaN(raw.getTime()) ? null : raw;
    const s = String(raw).trim();
    if (!s) return null;
    if (/^\d{4}-\d{1,2}-\d{1,2}/.test(s)) {
      const [yy, mm, dd] = s.slice(0, 10).split('-').map(Number);
      return new Date(yy, (mm || 1) - 1, dd || 1);
    }
    if (/^\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{4}/.test(s)) {
      const [dd, mm, yy] = s.split('/').map(Number);
      return new Date(yy, (mm || 1) - 1, dd || 1);
    }
    const parsed = new Date(s);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const extractDocBreakdown = (doc) => {
    let base = 0;
    let iva = 0;
    if (Array.isArray(doc.partidas) && doc.partidas.length > 0) {
      doc.partidas.forEach((pt) => {
        const price = parseFloat(pt.precio) || 0;
        const qtyRaw = pt.cant;
        const lineBase = (qtyRaw !== undefined && qtyRaw !== null && String(qtyRaw).trim() !== '' && !isNaN(parseFloat(qtyRaw)))
          ? (parseFloat(qtyRaw) * price) : price;
        const rate = pt.iva !== undefined ? (parseFloat(pt.iva) || 0) : (parseFloat(doc.ivaRate) || 21);
        base += lineBase;
        iva += lineBase * (rate / 100);
      });
    } else {
      base = parseFloat(doc.bruto ?? doc.base ?? doc.subtotal ?? 0) || 0;
      const rate = doc.ivaRate !== undefined ? (parseFloat(doc.ivaRate) || 0) : 21;
      iva = doc.ivaAmt !== undefined ? (parseFloat(doc.ivaAmt) || 0) : (base * (rate / 100));
    }
    const irpfAmt = parseFloat(doc.irpfAmt) || (doc.irpfRate ? base * (parseFloat(doc.irpfRate) / 100) : 0);
    return { base: r2Fiscal(base), iva: r2Fiscal(iva), irpf: r2Fiscal(irpfAmt) };
  };

  let sDate = startDate instanceof Date ? startDate : null;
  let eDate = endDate instanceof Date ? endDate : null;
  if ((!sDate || !eDate) && qNum) {
    sDate = new Date(targetYear, (qNum - 1) * 3, 1);
    eDate = new Date(targetYear, qNum * 3, 0, 23, 59, 59, 999);
  }
  const inRange = (rawDate) => {
    if (!sDate && !eDate) return true;
    const d = parseAnyFiscalDate(rawDate);
    if (!d || isNaN(d.getTime())) return false;
    if (sDate && d < sDate) return false;
    if (eDate && d > eDate) return false;
    return true;
  };

  const validDocs = (Array.isArray(docs) ? docs : []).filter(d =>
    d && (d.type === 'factura' || d.type === 'rectificativa') && !d.isOmitted && !d.anulada && inRange((d.isAnticipo && d.fechaCobro) ? d.fechaCobro : (d.fecha || d.date))
  );
  const validGastos = (Array.isArray(allGastos) ? allGastos : []).filter(g => {
    if (!g || g.anulado) return false;
    if (g.tipo === 'traspaso' || g.categoria === 'traspaso') return false;
    if (g.bolsillo === 'personal') return false;
    if (g.isVirtualParent && g.tipo !== 'prestamo') return false;
    return inRange(g.fecha || g.date);
  });

  const multsFn = typeof getGastoTaxMultipliers === 'function' ? getGastoTaxMultipliers : (() => ({ multiplierIVA: 1, multiplierIRPF: 1 }));
  const prorrataPct = (p.prorrataIva !== undefined && p.prorrataIva !== null && p.prorrataIva !== '') ? Math.max(0, Math.min(100, Number(p.prorrataIva))) : 100;
  const prorrataFactor = isNaN(prorrataPct) ? 1 : (prorrataPct / 100);

  let ivaDev = 0;
  let ivaDed = 0;
  let ossVat = 0;
  let brutoPeriod = 0;
  let reagpCompPeriod = 0;
  let retSoportadasPeriod = 0;
  let gastosDedDirectPeriod = 0;

  validDocs.forEach(doc => {
    const t = extractDocBreakdown(doc);
    const isOssDoc = Boolean(doc.isOssSale && doc.ossCountry && String(doc.ossCountry).toUpperCase() !== 'ES');
    brutoPeriod += t.base;
    reagpCompPeriod += (Number(doc.reagpCompensacionAmt || 0));
    retSoportadasPeriod += t.irpf;
    if (isOssDoc) {
      ossVat += t.iva;
    } else if (ivaAppliesM303) {
      ivaDev += t.iva;
    }
  });

  validGastos.forEach(g => {
    const mults = multsFn(g);
    if (ivaAppliesM303 && g.categoria !== 'tributos') {
      ivaDed += (Number(g.ivaAmt) || 0) * mults.multiplierIVA * prorrataFactor;
    }
    if (g.deducible !== false && g.tipo !== 'suplido' && g.tipo !== 'prestamo') {
      const rawIrpf = typeof getGastoRawCostForIrpf === 'function' ? getGastoRawCostForIrpf(g, p) : (Number(g.base) || 0);
      gastosDedDirectPeriod += isSociedad ? rawIrpf : (rawIrpf * mults.multiplierIRPF);
    }
  });

  // 1. Indirectos
  let m303 = 0;
  let m420 = 0;
  let m309 = 0;
  let m369 = 0;

  if (qNum && ivaAppliesM303 && !isIgic && typeof calculateModelo303QuarterData === 'function') {
    const d303 = calculateModelo303QuarterData(docs, allGastos, p, targetYear, qNum);
    m303 = Math.max(0, r2Fiscal(d303 ? d303.c71 : 0));
  } else if (ivaAppliesM303) {
    if (isIgic) m420 = Math.max(0, r2Fiscal(ivaDev - ivaDed));
    else m303 = Math.max(0, r2Fiscal(ivaDev - ivaDed));
  }

  if (!ivaAppliesM303) {
    if (qNum && typeof calculateModelo309QuarterData === 'function') {
      const d309 = calculateModelo309QuarterData(targetYear, qNum, { profile: p, gastos: allGastos });
      m309 = Math.max(0, r2Fiscal(d309 ? d309.resultadoIngresar : 0));
    } else {
      let autoVatRe = 0;
      validGastos.forEach(g => {
        if (g.operacionTipo === 'intracomunitaria' || g.operacionTipo === 'isp') {
          const b = Number(g.base) || 0;
          const pct = (g.ivaRate > 0 ? Number(g.ivaRate) : 21);
          const rePct = isRE ? (pct === 10 ? 1.4 : (pct === 4 ? 0.5 : 5.2)) : 0;
          autoVatRe += b * ((pct + rePct) / 100);
        }
      });
      m309 = Math.max(0, r2Fiscal(autoVatRe));
    }
  }

  if (ossEnabled) {
    if (qNum && typeof calculateModelo369QuarterData === 'function') {
      const d369 = calculateModelo369QuarterData(docs, p, targetYear, qNum);
      m369 = Math.max(0, r2Fiscal(d369 ? d369.totalIva : 0));
    } else {
      m369 = Math.max(0, r2Fiscal(ossVat));
    }
  }

  const indirectosReserva = r2Fiscal(m303 + m420 + m309 + m369);

  // 2. Custodia (retenciones practicadas a terceros: M111, M115, M123)
  let m111 = 0;
  let m115 = 0;
  let m123 = 0;
  validGastos.forEach(g => {
    const rAmt = Number(g.irpfAmt) || 0;
    if (rAmt <= 0) return;
    if (g.categoria === 'alquiler' || (g.assetType === 'inmueble' && Number(g.irpfRate) === 19)) return;
    m111 += rAmt;
  });
  m111 = Math.max(0, r2Fiscal(m111));

  if (qNum && typeof calculateModelo115QuarterData === 'function') {
    const d115 = calculateModelo115QuarterData(allGastos, targetYear, qNum);
    m115 = Math.max(0, r2Fiscal(d115 ? d115.c05 : 0));
  } else {
    validGastos.forEach(g => {
      if (g.categoria === 'alquiler' || (g.assetType === 'inmueble' && Number(g.irpfRate) === 19)) {
        const base = Number(g.base) || 0;
        const ret = Number(g.irpfAmt) || r2Fiscal(base * ((Number(g.irpfRate) || 19) / 100));
        m115 += ret;
      }
    });
    m115 = Math.max(0, r2Fiscal(m115));
  }

  if (qNum && isSociedad && typeof calculateModelo123QuarterData === 'function') {
    const d123 = calculateModelo123QuarterData(targetYear, qNum);
    m123 = Math.max(0, r2Fiscal(d123 ? d123.retencionesTotal : 0));
  }
  const custodiaReserva = r2Fiscal(m111 + m115 + m123);

  // 3. Directos + Exoneraciones + Patrimonio Nicho
  let m130 = 0;
  let m131 = 0;
  let isReserva = 0;
  let cbComuneroInfo = 0;
  let rentaDiferencial = 0;
  let isExoneradoArtistas = false;

  if (sc === 'artistas' && typeof calculateArtistasStatus === 'function') {
    const art = calculateArtistasStatus(docs, allGastos, p, targetYear);
    isExoneradoArtistas = Boolean(art && art.exoneraM130);
    if (isExoneradoArtistas) {
      const ytdNet = Math.max(0, r2Fiscal(brutoPeriod - gastosDedDirectPeriod));
      const estRate = ytdNet > 20200 ? 0.24 : 0.19;
      rentaDiferencial = Math.max(0, r2Fiscal(ytdNet * estRate - retSoportadasPeriod));
    }
  }

  if (isSociedad) {
    const refQ = qNum || Math.min(4, Math.floor((new Date().getMonth()) / 3) + 1);
    const maxMonth = Math.min(12, refQ * 3);
    let m202PaidYtd = 0;
    try {
      const pid = typeof getActiveProfileId === 'function' ? getActiveProfileId() : 'legacy';
      const raw202 = typeof localStorage !== 'undefined' ? localStorage.getItem(`autogest_m202_${pid}_${targetYear}`) : null;
      if (raw202) {
        const parsed202 = JSON.parse(raw202);
        const payObj = parsed202 && parsed202.payments ? parsed202.payments : {};
        m202PaidYtd = r2Fiscal((parseFloat((payObj['1P'] || {}).amount) || 0) + (parseFloat((payObj['2P'] || {}).amount) || 0) + (parseFloat((payObj['3P'] || {}).amount) || 0));
      }
    } catch (e) {}

    if (typeof computeSociedadYtdResult === 'function' && typeof calculateISQuota === 'function') {
      const ytd = computeSociedadYtdResult(targetYear, maxMonth, { profile: p, invoices: docs, gastos: allGastos });
      const bins = Math.max(0, Number(p.sociedadBinsPendientes) || 0);
      const bai = Math.max(0, ytd.resultadoContable || 0);
      const bi = Math.max(0, bai - Math.min(bai, bins));
      const taxMode = p.sociedadTaxMode || 'micro_19_21';
      const isEstObj = calculateISQuota(bi, taxMode, targetYear);
      const isEst = isEstObj && typeof isEstObj === 'object' ? (Number(isEstObj.cuotaIntegra) || 0) : (Number(isEstObj) || 0);
      let m202Due = 0;
      if (typeof calculateModelo202Data === 'function' && qNum && qNum !== 2) {
        const m202P = qNum === 4 ? '3P' : (qNum === 3 ? '2P' : '1P');
        const d202 = calculateModelo202Data(targetYear, m202P, { profile: p, invoices: docs, gastos: allGastos });
        m202Due = d202 ? Math.max(0, Number(d202.resultadoIngresar) || 0) : 0;
      }
      isReserva = Math.max(m202Due, Math.max(0, r2Fiscal(isEst - (ytd.retencionesFacturas || 0) - m202PaidYtd)));
    } else {
      const profit = Math.max(0, brutoPeriod - gastosDedDirectPeriod);
      isReserva = Math.max(0, r2Fiscal(profit * 0.20 - retSoportadasPeriod));
    }
  } else if (isCB) {
    let pctMain = (Number(p.cbSharePct) > 0 && Number(p.cbSharePct) <= 100) ? Number(p.cbSharePct) : 50;
    try {
      const coms = Array.isArray(p.cbComuneros) ? p.cbComuneros : JSON.parse(p.cbComuneros || '[]');
      if (Array.isArray(coms) && coms.length > 0 && coms[0].pct) pctMain = Number(coms[0].pct) || pctMain;
    } catch (e) {}
    const rnCb = r2Fiscal(brutoPeriod - gastosDedDirectPeriod);
    cbComuneroInfo = Math.max(0, r2Fiscal((rnCb * (pctMain / 100) * 0.20) - (retSoportadasPeriod * (pctMain / 100))));
  } else if (isModulos) {
    if (qNum && typeof calculateModelo131QuarterData === 'function') {
      const d131 = calculateModelo131QuarterData(docs, p, targetYear, qNum);
      m131 = Math.max(0, r2Fiscal(d131 ? d131.resultado : 0));
    } else {
      const rendAnual = Number(p.modulosRendimientoAnual) || 0;
      const pctAsal = p.modulosAsalariados === '0' ? 0.02 : (p.modulosAsalariados === '1' ? 0.03 : 0.04);
      m131 = Math.max(0, r2Fiscal(rendAnual * pctAsal));
    }
  } else if (!isExoneradoArtistas) {
    if (qNum && typeof calculateModelo130QuarterData === 'function') {
      const d130 = calculateModelo130QuarterData(docs, allGastos, p, targetYear, qNum);
      m130 = Math.max(0, r2Fiscal(d130 ? d130.c07 : 0));
    } else {
      const revTotal = brutoPeriod + reagpCompPeriod;
      const net = revTotal - gastosDedDirectPeriod;
      const netAjustado = (irpfRegime !== 'directa_normal' && net > 0) ? Math.max(0, net - Math.min(2000, net * 0.05)) : net;
      m130 = Math.max(0, r2Fiscal(netAjustado * 0.20 - retSoportadasPeriod));
    }
  }

  let cryptoReserva = 0;
  let pokerReserva = 0;
  let m721Obligado = false;
  if (!isSociedad && !isCB) {
    try {
      if (typeof calculateCryptoTradingFIFO === 'function' && typeof getCryptoStorageKey === 'function') {
        const trades = JSON.parse(localStorage.getItem(getCryptoStorageKey()) || '[]');
        if (Array.isArray(trades) && trades.length > 0) {
          const cRes = calculateCryptoTradingFIFO(trades, targetYear);
          const ahorro = Number(cRes.totalAhorroBase) || 0;
          const airdropGen = Number(cRes.airdropYieldEur) || 0;
          if (ahorro > 0 && typeof calculateSavingsTaxScale === 'function') {
            const savObj = calculateSavingsTaxScale(ahorro);
            cryptoReserva += savObj && typeof savObj === 'object' ? (Number(savObj.cuotaIntegra) || 0) : (Number(savObj) || 0);
          } else if (ahorro > 0) {
            cryptoReserva += r2Fiscal(ahorro * 0.19);
          }
          if (airdropGen > 0) cryptoReserva += r2Fiscal(airdropGen * 0.24);
          cryptoReserva = r2Fiscal(cryptoReserva);
        }
      }
      if (typeof calculatePokerNetResult === 'function') {
        const pk = calculatePokerNetResult(null, null, targetYear);
        if (pk && pk.taxableBase > 0) {
          pokerReserva = r2Fiscal(pk.estimatedQuota24 || (pk.taxableBase * 0.24));
        }
      }
      if (typeof calculateModelo721And720Status === 'function') {
        const m721st = calculateModelo721And720Status();
        m721Obligado = Boolean(m721st && (m721st.m721Obligado || m721st.m720CuentasObligado || m721st.m720ValoresObligado || m721st.m720InmueblesObligado));
      }
    } catch (e) {}
  }
  const patrimonioExtraReserva = r2Fiscal(cryptoReserva + pokerReserva);
  const hasNichePatrimonio = patrimonioExtraReserva > 0 || m721Obligado;

  const directosReserva = r2Fiscal(m130 + m131 + isReserva);
  const totalExigible = r2Fiscal(indirectosReserva + directosReserva + custodiaReserva);
  const totalReserva = r2Fiscal(totalExigible + (hasNichePatrimonio ? patrimonioExtraReserva : 0));

  let ivaLabel = isIgic ? 'IGIC (M420):' : 'IVA:';
  if (!ivaAppliesM303) {
    ivaLabel = m309 > 0 ? 'M309 (UE/ISP):' : (m369 > 0 ? 'OSS (M369):' : 'IVA (Exento/RE):');
  } else if (m369 > 0 && m303 === 0) {
    ivaLabel = 'OSS (M369):';
  }

  let directLabel = 'IRPF (M130):';
  let regimeBadge = 'Autónomo · M130';
  let subtitle = 'IVA e IRPF estimados según tu actividad.';
  if (isSociedad) {
    directLabel = 'IS (M200/202):';
    regimeBadge = 'SL · M200/202';
    subtitle = 'Provisión IS (M202) + impuestos en custodia. Se resta de Caja Empresa.';
  } else if (isCB) {
    directLabel = 'M184 Socios:';
    regimeBadge = 'CB / SC · M184';
    subtitle = 'La CB liquida IVA/retenciones; el IRPF se atribuye a comuneros (M184).';
  } else if (isModulos) {
    directLabel = 'Módulos (M131):';
    regimeBadge = 'Módulos · M131';
    subtitle = 'Cuota fija trimestral M131 estimada por tus signos e índices.';
  } else if (isReagp) {
    directLabel = 'IRPF (REAGP):';
    regimeBadge = 'REAGP Agrario';
    subtitle = 'Exento de M303. Compensación REAGP + IVA de compras como mayor gasto.';
  } else if (isRE) {
    directLabel = 'IRPF (R.E.):';
    regimeBadge = 'Recargo Equiv.';
    subtitle = 'Exento de M303. Control de M309 (UE/ISP) e IRPF con IVA+RE deducible.';
  } else if (isExoneradoArtistas) {
    directLabel = 'IRPF (Exento M130):';
    regimeBadge = 'Artistas · Exento M130';
    subtitle = 'M130 exonerado (>=70% ret.). Solo reservas diferencial estimado de Renta.';
  } else if (ossEnabled) {
    regimeBadge = 'E-commerce · M369 OSS';
    subtitle = 'IVA España (M303) + Ventanilla Única UE (M369) + IRPF (M130).';
  } else if (isIvaExempt) {
    regimeBadge = 'Exento IVA Art. 20';
    subtitle = 'Sin M303. IVA soportado computa como mayor gasto en IRPF (M130).';
  }

  return {
    isDomestic: false,
    ivaAppliesM303,
    isSociedad,
    isCB,
    isModulos,
    isRE,
    isReagp,
    isIvaExempt,
    isExoneradoArtistas,
    m303, m420, m309, m369,
    m130, m131, isReserva,
    m111, m115, m123,
    cbComuneroInfo,
    rentaDiferencial,
    cryptoReserva,
    pokerReserva,
    m721Obligado,
    patrimonioExtraReserva,
    hasNichePatrimonio,
    indirectosReserva,
    directosReserva,
    custodiaReserva,
    ivaReserva: indirectosReserva,
    irpfOrIsReserva: directosReserva,
    retencionesReserva: custodiaReserva,
    totalExigible,
    totalReserva,
    ivaLabel,
    directLabel,
    regimeBadge,
    subtitle
  };
}

function computeQuarterTaxLiability(docs = [], allGastos = [], prof = {}, year = null, quarter = 1) {
  const y = parseInt(year, 10) || new Date().getFullYear();
  const q = parseInt(quarter, 10) || 1;
  const summary = calculateTaxReserveSummary(docs, allGastos, prof, y, q);
  if (summary.isDomestic) return { total: 0, breakdown: summary };

  let directQuarterCash = summary.directosReserva;
  if (summary.isSociedad && typeof calculateModelo202Data === 'function') {
    if (q === 2) {
      directQuarterCash = 0;
    } else {
      const m202P = q === 4 ? '3P' : (q === 3 ? '2P' : '1P');
      const d202 = calculateModelo202Data(y, m202P, { profile: prof, invoices: docs, gastos: allGastos });
      directQuarterCash = d202 ? Math.max(0, r2Fiscal(d202.resultadoIngresar)) : 0;
    }
  }
  return {
    total: r2Fiscal(summary.indirectosReserva + directQuarterCash + summary.custodiaReserva),
    breakdown: summary
  };
}

if (typeof window !== 'undefined') {
  window.SPECIAL_TAX_PROCEDURES = SPECIAL_TAX_PROCEDURES;
  window.renderSpecialTaxProcedures = renderSpecialTaxProcedures;
  window.toggleSpecialProcedureCollapse = toggleSpecialProcedureCollapse;
  window.copySpecialProcText = copySpecialProcText;
  window.showCopyBtnFeedback = showCopyBtnFeedback;
  window.openSpecialProcedureFromCard = openSpecialProcedureFromCard;
  window.getM303Casillas = getM303Casillas;
  window.getM130Casillas = getM130Casillas;
  window.getM111Casillas = getM111Casillas;
  window.getM115Casillas = getM115Casillas;
  window.calculateTaxReserveSummary = calculateTaxReserveSummary;
  window.computeQuarterTaxLiability = computeQuarterTaxLiability;
}
