// ==========================================
// AUTOGEST WIKIA CONTROLLER LOGIC
// ==========================================

let currentWikiaCategory = 'all';
let currentWikiaSearch = '';
let activeWikiaArticleId = null;

function parseWikiMarkdown(md) {
  if (!md) return '';
  let lines = md.split('\n');
  let html = '';
  let inList = false;
  let inOrderedList = false;

  const closeActiveLists = () => {
    if (inList) {
      html += '</ul>';
      inList = false;
    }
    if (inOrderedList) {
      html += '</ol>';
      inOrderedList = false;
    }
  };
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    if (line === '') {
      closeActiveLists();
      continue;
    }
    
    // Escapar HTML básico de la línea antes de renderizar tokens
    let escapedLine = escapeHtml(line);
    
    // Convertir tokens inline (negrita y código inline)
    // Nota: Reemplazamos los delimitadores de vuelta a etiquetas HTML seguras
    let parsedLine = escapedLine
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.*?)`/g, '<code>$1</code>');

    const olMatch = parsedLine.match(/^(\d+)\.\s+(.*)$/);
      
    if (parsedLine.startsWith('### ')) {
      closeActiveLists();
      html += '<h3>' + parsedLine.substring(4) + '</h3>';
    } else if (parsedLine.startsWith('&gt; ')) {
      closeActiveLists();
      html += '<div class="wikia-callout">' + parsedLine.substring(5) + '</div>';
    } else if (olMatch) {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      if (!inOrderedList) {
        const startNum = parseInt(olMatch[1], 10) || 1;
        html += `<ol class="wikia-steps-list" start="${startNum}">`;
        inOrderedList = true;
      }
      html += '<li>' + olMatch[2] + '</li>';
    } else if (parsedLine.startsWith('* ')) {
      if (inOrderedList) {
        html += '</ol>';
        inOrderedList = false;
      }
      if (!inList) {
        html += '<ul>';
        inList = true;
      }
      html += '<li>' + parsedLine.substring(2) + '</li>';
    } else {
      closeActiveLists();
      html += '<p>' + parsedLine + '</p>';
    }
  }
  
  closeActiveLists();
  
  return html;
}

function getWikiaCategoryLabel(category, compact = false) {
  const keyMap = {
    guia: 'wiki_cat_guia',
    fiscal: 'wiki_cat_fiscal',
    facturacion: 'wiki_cat_facturacion',
    gastos: 'wiki_cat_gastos',
    app: 'wiki_cat_app',
    optimizacion: 'wiki_cat_optimizacion',
    ahorro: 'wiki_cat_optimizacion',
    contratos: 'wiki_cat_contratos',
    finanzas: 'wiki_cat_finanzas'
  };
  const k = keyMap[category];
  let label = (k && typeof t === 'function' && t(k) !== k) ? t(k) : category;
  if (compact && category !== 'guia') label = label.replace(/ /g, '');
  return label;
}

function goToWikia() {
  pushViewToHistory('wikia');
  goToWikiaDirect();
}

function goToWikiaDirect(articleId = null) {
  hideAllViews();
  
  const view = document.getElementById('view-wikia');
  if (view) {
    view.classList.add('active');
    if (!articleId) {
      view.classList.remove('active-detail');
    } else {
      view.classList.add('active-detail');
    }
  }
  
  document.getElementById('btn-back').style.display = 'flex';
  const exitBtn = document.getElementById('btn-exit-profile');
  if (exitBtn) exitBtn.style.display = 'none';
  const privBtn = document.getElementById('btn-privacy');
  if (privBtn) privBtn.style.display = 'none';
  
  setHeaderSubtitle('header_wikia', 'Glosario y Wikia');
  
  // Limpiar estados de búsqueda
  currentWikiaCategory = 'all';
  currentWikiaSearch = '';
  const searchInput = document.getElementById('search-wikia');
  if (searchInput) searchInput.value = '';
  const clearBtn = document.getElementById('clear-search-wikia');
  if (clearBtn) clearBtn.style.display = 'none';
  
  // Resetear chips activos
  document.querySelectorAll('#wikia-category-chips .category-chip').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-category') === 'all') {
      btn.classList.add('active');
    }
  });
  
  renderWikiaList();
  
  if (articleId) {
    showWikiaArticle(articleId);
  } else {
    // Estado vacío en escritorio
    const detailPanel = document.getElementById('wikia-article-details');
    if (detailPanel) {
      detailPanel.innerHTML = `
        <div class="wikia-empty-state">
          <div class="empty-icon"></div>
          <h3 data-i18n="wiki_empty_title">${t('wiki_empty_title')}</h3>
          <p data-i18n="wiki_empty_desc">${t('wiki_empty_desc')}</p>
        </div>
      `;
    }
  }
}

function filterWikiaCategory(category) {
  currentWikiaCategory = category;
  
  document.querySelectorAll('#wikia-category-chips .category-chip').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-category') === category) {
      btn.classList.add('active');
    }
  });
  
  renderWikiaList();
}

function clearWikiaSearch() {
  const searchInput = document.getElementById('search-wikia');
  if (searchInput) searchInput.value = '';
  const clearBtn = document.getElementById('clear-search-wikia');
  if (clearBtn) clearBtn.style.display = 'none';
  
  currentWikiaSearch = '';
  renderWikiaList();
}

function renderWikiaList() {
  const listContainer = document.getElementById('wikia-articles-list');
  if (!listContainer) return;
  
  const searchInput = document.getElementById('search-wikia');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  currentWikiaSearch = query;
  
  const clearBtn = document.getElementById('clear-search-wikia');
  if (clearBtn) {
    clearBtn.style.display = query.length > 0 ? 'flex' : 'none';
  }
  
  const lang = (typeof currentLang !== 'undefined') ? currentLang : 'es';
  const articles = WIKI_DATA[lang] || WIKI_DATA['es'] || [];
  
  let filtered = articles;
  
  if (currentWikiaCategory !== 'all') {
    if (currentWikiaCategory === 'optimizacion') {
      filtered = filtered.filter(a => a.category === 'optimizacion' || a.category === 'ahorro');
    } else {
      filtered = filtered.filter(a => a.category === currentWikiaCategory);
    }
  }
  
  if (query.length > 0) {
    filtered = filtered.filter(a => {
      const matchTitle = a.title.toLowerCase().includes(query);
      const matchSummary = a.summary.toLowerCase().includes(query);
      const matchTags = a.tags.some(tag => tag.toLowerCase().includes(query));
      return matchTitle || matchSummary || matchTags;
    });
  }
  
  listContainer.innerHTML = '';
  
  if (filtered.length === 0) {
    listContainer.innerHTML = `
      <div style="padding: 24px; text-align: center; color: var(--text-dim); font-size: 13px;">
         No se encontraron artículos.
      </div>
    `;
    return;
  }
  
  filtered.forEach(article => {
    const item = document.createElement('div');
    item.className = 'wikia-item';
    if (article.id === activeWikiaArticleId) {
      item.classList.add('active');
    }
    item.setAttribute('data-id', article.id);
    item.onclick = () => showWikiaArticle(article.id);
    
    let catText = getWikiaCategoryLabel(article.category, true);
    
    const tagsHtml = article.tags.map(t => `<span class="wikia-tag">#${t}</span>`).join('');
    
    item.innerHTML = `
      <div class="wikia-item-header">
        <span class="wikia-item-title">${escapeHtml(article.title)}</span>
        <span class="wikia-item-category cat-${article.category}">${catText}</span>
      </div>
      <div class="wikia-item-summary">${escapeHtml(article.summary)}</div>
      <div class="wikia-item-tags">${tagsHtml}</div>
    `;
    listContainer.appendChild(item);
  });
}

function showWikiaArticle(id) {
  activeWikiaArticleId = id;
  
  document.querySelectorAll('#wikia-articles-list .wikia-item').forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('data-id') === id) {
      item.classList.add('active');
    }
  });
  
  const detailPanel = document.getElementById('wikia-article-details');
  if (!detailPanel) return;
  
  const lang = (typeof currentLang !== 'undefined') ? currentLang : 'es';
  const articles = WIKI_DATA[lang] || WIKI_DATA['es'] || [];
  const article = articles.find(a => a.id === id);
  
  if (!article) return;
  
  const view = document.getElementById('view-wikia');
  if (view) {
    view.classList.add('active-detail');
  }
  
  let catText = getWikiaCategoryLabel(article.category, false);
  
  const tagsHtml = article.tags.map(t => `<span class="wikia-tag">#${t}</span>`).join(' ');
  const bodyHtml = parseWikiMarkdown(article.content);
  
  let actionHtml = '';
  if (article.action) {
    actionHtml = `
      <div class="wikia-action-card">
        <p>${(typeof t === 'function' && t('wiki_action_prompt')) ? t('wiki_action_prompt') : '¿Quieres ir a esta sección en la herramienta?'}</p>
        <button class="wikia-action-btn" onclick="executeWikiAction('${article.action.view}')">
          ${escapeHtml(article.action.text)}
        </button>
      </div>
    `;
  }

  const disclaimerTitle = (typeof t === 'function' ? t('wiki_disclaimer_title') : '') || 'Nota Legal Informativa:';
  const disclaimerDesc = (typeof t === 'function' ? t('wiki_disclaimer_desc') : '') || 'Esta guía tiene carácter meramente divulgativo y pedagógico. No constituye asesoramiento fiscal, contable, mercantil ni jurídico vinculante. La deducibilidad de gastos y el cumplimiento tributario dependen de las circunstancias específicas de cada caso y del criterio de la AEAT o de tu asesor colegiado.';

  const legalNoticeHtml = `
    <div class="wikia-legal-notice" style="margin-top: 24px; padding: 12px 16px; background: rgba(0,0,0,0.03); border-left: 3px solid #64748b; border-radius: 4px; font-size: 11px; color: var(--text-dim, #64748b); line-height: 1.45;">
      <strong>⚖️ ${escapeHtml(disclaimerTitle)}</strong> ${escapeHtml(disclaimerDesc)}
    </div>
  `;
  
  detailPanel.innerHTML = `
    <button class="wikia-mobile-back" onclick="closeWikiaMobileDetail()">${(typeof t === 'function' && t('wiki_back_to_glossary')) ? t('wiki_back_to_glossary') : '⬅ Volver al glosario'}</button>
    <div class="wikia-article-header">
      <div class="wikia-article-meta">
        <span class="wikia-item-category cat-${article.category}">${catText}</span>
        <span style="color: var(--text-dim); font-size: 11px; margin-left: 8px;">${tagsHtml}</span>
      </div>
      <h2 class="wikia-article-title">${escapeHtml(article.title)}</h2>
    </div>
    <div class="wikia-article-body">
      ${bodyHtml}
    </div>
    ${actionHtml}
    ${legalNoticeHtml}
  `;
}

function executeWikiAction(targetView) {
  if (targetView === 'contabilidad' || targetView === 'fiscal' || targetView === 'fiscal-libros' || targetView === 'fiscal-renta' || targetView === 'fiscal-beneficios' || targetView === 'fiscal-planificador') {
    if (typeof switchV2Hub === 'function') {
      const subTab = (targetView === 'fiscal-libros' || targetView === 'fiscal-renta' || targetView === 'fiscal-beneficios' || targetView === 'fiscal-planificador') ? targetView : 'fiscal-modelos';
      switchV2Hub('hub-fiscal', subTab);
    } else {
      goToContabilidad();
    }
  } else if (targetView === 'editor') {
    goToEditor('factura');
  } else if (targetView === 'albaran') {
    if (typeof goToEditor === 'function') goToEditor('albaran');
  } else if (targetView === 'crm') {
    if (typeof goToCrm === 'function') goToCrm();
    else if (typeof switchTab === 'function') switchTab('tab-crm', document.getElementById('btn-nav-crm'));
  } else if (targetView === 'historial' || targetView === 'facturas') {
    goToHistorial();
  } else if (targetView === 'configuracion') {
    goToConfig();
  } else if (targetView === 'gastos') {
    goToGastos();
  } else if (targetView === 'patrimonio') {
    goToPatrimonio();
  } else if (targetView === 'exportaciones') {
    goToExportaciones();
  } else if (targetView === 'contratos') {
    if (typeof goToContracts === 'function') goToContracts();
    else if (typeof switchTab === 'function') switchTab('tab-contratos', document.getElementById('btn-nav-contratos'));
  } else if (targetView === 'ayudas' || targetView === 'buzon') {
    if (typeof openAyudasModal === 'function') openAyudasModal();
  } else if (targetView === 'dashboard') {
    if (typeof goToDashboard === 'function') goToDashboard();
  }
}

function closeWikiaMobileDetail() {
  const view = document.getElementById('view-wikia');
  if (view) {
    view.classList.remove('active-detail');
  }
  activeWikiaArticleId = null;
  document.querySelectorAll('#wikia-articles-list .wikia-item').forEach(item => {
    item.classList.remove('active');
  });
}

function goToWikiaArticle(id) {
  pushViewToHistory('wikia');
  goToWikiaDirect(id);
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

if (typeof window !== 'undefined') {
  window.renderWikiaArticles = renderWikiaList;
  window.renderWikiaList = renderWikiaList;
}
