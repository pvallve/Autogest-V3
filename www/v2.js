/**
 * AUTOGEST V2 — Master Navigation Controller & Hub Router
 * Provides unified 4-Hub + Ajustes navigation, state routing, robust back-stack handling and scroll stabilization.
 */

var activeV2Hub = 'hub-inicio';
var activeV2SubTabs = {
  'hub-ventas': 'ventas-historial',
  'hub-gastos': 'gastos-registro',
  'hub-crm': 'crm-clientes',
  'hub-fiscal': 'fiscal-modelos',
  'hub-ajustes': 'ajustes-perfil'
};
window.activeV2Hub = activeV2Hub;
window.activeV2SubTabs = activeV2SubTabs;

const DEFAULT_SUBTABS = {
  'hub-ventas': 'ventas-historial',
  'hub-gastos': 'gastos-registro',
  'hub-crm': 'crm-clientes',
  'hub-fiscal': 'fiscal-modelos',
  'hub-ajustes': 'ajustes-perfil'
};
window.DEFAULT_SUBTABS = DEFAULT_SUBTABS;

const V3_HUB_TITLES = {
  'hub-inicio': 'Inicio',
  'hub-ventas': 'Ventas',
  'hub-gastos': 'Gastos',
  'hub-crm': 'CRM',
  'hub-fiscal': 'Fiscal',
  'hub-ajustes': 'Ajustes'
};

let _lastBackPressTime = 0;

/**
 * Switch Active Hub
 * @param {string} hubId - 'hub-inicio' | 'hub-ventas' | 'hub-gastos' | 'hub-fiscal' | 'hub-ajustes'
 * @param {string|null} targetSubTab - Optional specific subtab ID
 * @param {boolean} pushHistory - Whether to push state to history API
 */
function switchV2Hub(hubId, targetSubTab = null, pushHistory = true) {
  // Liberar limpiamente el foco del elemento activo previo para evitar estados zombi al ocultar contenedores
  if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === 'function') {
    try { document.activeElement.blur(); } catch (e) {}
  }

  activeV2Hub = hubId;

  // 1. Update master bottom navigation bar buttons
  document.querySelectorAll('.v2-nav-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-hub') === hubId) {
      btn.classList.add('active');
    }
  });

  // 2. Hide all Hub views, show target Hub
  document.querySelectorAll('.v2-hub-view').forEach(view => {
    view.classList.remove('active');
  });

  // Ensure fullscreen overlays are closed
  ['view-profile-selection', 'view-profile-wizard', 'view-onboarding', 'view-editor', 'view-lock'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('active');
      el.classList.remove('v2-open');
      el.style.display = 'none';
    }
  });

  if (typeof setEntryScreenMode === 'function') {
    setEntryScreenMode(false);
  } else {
    document.body.classList.remove('is-entry-screen', 'is-onboarding');
    ['.app-header', '.v2-header', '.v2-bottom-nav', '#btn-ayudas', '#floating-help-hub'].forEach(sel => {
      const el = document.querySelector(sel);
      if (el && el.style.display === 'none') el.style.display = '';
    });
    if (typeof applyFloatingHelpVisibility === 'function') {
      applyFloatingHelpVisibility();
    } else {
      const helpFab = document.getElementById('floating-help-btn');
      if (helpFab && helpFab.style.display === 'none') helpFab.style.display = '';
    }
  }

  if (typeof checkSandboxBanner === 'function') {
    checkSandboxBanner();
  }

  // Ensure header action buttons remain visible and active on all hubs
  const exitBtn = document.getElementById('btn-exit-profile');
  if (exitBtn) exitBtn.style.display = 'flex';
  const privBtn = document.getElementById('btn-privacy');
  if (privBtn) privBtn.style.display = 'flex';
  const ayudasBtn = document.getElementById('btn-ayudas');
  if (ayudasBtn) ayudasBtn.style.display = 'flex';
  const themeBtn = document.getElementById('btn-theme');
  if (themeBtn) themeBtn.style.display = 'flex';
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'none';

  const targetView = document.getElementById(`view-${hubId}`);
  if (targetView) {
    targetView.classList.add('active');
  }

  const headerTitleEl = document.getElementById('v3-header-view-title');
  if (headerTitleEl) {
    const profTitle = typeof getProfile === 'function' ? getProfile() : {};
    const isDomTitle = profTitle && (profTitle.entityType === 'jubilado' || profTitle.entityType === 'personal');
    if (isDomTitle && hubId === 'hub-ventas') headerTitleEl.textContent = 'Ingresos';
    else if (isDomTitle && hubId === 'hub-crm') headerTitleEl.textContent = 'Contactos';
    else headerTitleEl.textContent = V3_HUB_TITLES[hubId] || 'Inicio';
  }
  if (typeof closeV3QuickNewMenu === 'function') closeV3QuickNewMenu();

  // 3. Activate subtab (or trigger dashboard render for hub-inicio)
  let subTabToActivate = targetSubTab || activeV2SubTabs[hubId];
  if (hubId === 'hub-fiscal') {
    const prof = typeof getProfile === 'function' ? getProfile() : {};
    const isDomestic = prof.entityType === 'jubilado' || prof.entityType === 'personal';
    const defaultFiscalSub = isDomestic ? 'fiscal-renta' : 'fiscal-modelos';
    if (!subTabToActivate) subTabToActivate = defaultFiscalSub;
    if (isDomestic && ['fiscal-planificador'].includes(subTabToActivate)) {
      subTabToActivate = 'fiscal-renta';
      activeV2SubTabs['hub-fiscal'] = 'fiscal-renta';
    }
  }

  if (subTabToActivate) {
    switchV2SubTab(hubId, subTabToActivate);
  } else if (hubId === 'hub-inicio') {
    try {
      if (typeof checkSandboxBanner === 'function') checkSandboxBanner();
      if (typeof updateDashboard === 'function') updateDashboard();
      if (typeof updateChecklistProgress === 'function') updateChecklistProgress();
    } catch (err) {
      console.warn('[V2] Dashboard render notification:', err);
    }
    if (typeof applyTranslations === 'function') {
      applyTranslations();
    }
  }

  // 4. Update browser history state if requested
  if (pushHistory && window.history && window.history.pushState) {
    const currentState = history.state;
    if (!currentState || currentState.hub !== hubId || currentState.subTab !== (targetSubTab || subTabToActivate)) {
      history.pushState({ type: 'v2-hub', hub: hubId, subTab: targetSubTab || subTabToActivate }, '');
    }
  }

  // Scroll smoothly to top on hub change & ensure drag scroll is bound
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (typeof initV2HubTabsDragScroll === 'function') {
    initV2HubTabsDragScroll();
  }
}

/**
 * Switch Subtab within a Hub
 * @param {string} hubId 
 * @param {string} subTabId 
 */
function switchV2SubTab(hubId, subTabId) {
  // Liberar limpiamente el foco activo si se encontraba en una subpestaña que va a ser ocultada
  if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === 'function') {
    try { document.activeElement.blur(); } catch (e) {}
  }

  activeV2SubTabs[hubId] = subTabId;

  const hubContainer = document.getElementById(`view-${hubId}`);
  if (!hubContainer) return;

  // Update sub-tab buttons & scroll active into view
  hubContainer.querySelectorAll('.v2-hub-tab').forEach(tab => {
    tab.classList.remove('active');
    if (tab.getAttribute('data-subtab') === subTabId) {
      tab.classList.add('active');
      try {
        tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      } catch (err) {}
    }
  });

  // Toggle subpane visibility
  hubContainer.querySelectorAll('.v2-hub-subpane').forEach(pane => {
    pane.style.display = 'none';
    pane.classList.remove('v2-subpane-enter');
  });

  const targetPane = document.getElementById(`v2-subpane-${subTabId}`);
  if (targetPane) {
    targetPane.style.display = 'block';
    void targetPane.offsetWidth;
    targetPane.classList.add('v2-subpane-enter');
  }

  if (typeof updateToolbarFilterBadges === 'function') {
    updateToolbarFilterBadges();
  }

  // Trigger targeted subpane renders
  try {
    if (subTabId === 'ventas-historial' && typeof renderHistorial === 'function') renderHistorial();
    if (subTabId === 'ventas-crm' && typeof renderCrm === 'function') renderCrm();
    if (subTabId === 'ventas-productos' && typeof renderProductos === 'function') renderProductos();
    if (subTabId === 'ventas-contratos') {
      if (typeof initContractsView === 'function') initContractsView();
      else if (typeof renderContratos === 'function') renderContratos();
    }
    if (subTabId === 'gastos-registro') {
      if (typeof initGastosView === 'function') initGastosView();
      else if (typeof renderGastosList === 'function') renderGastosList();
      else if (typeof renderGastos === 'function') renderGastos();
    }
    if (subTabId === 'gastos-pagar') {
      if (typeof renderCuentasPorPagarView === 'function') renderCuentasPorPagarView();
      if (typeof renderAgendaPagos === 'function') renderAgendaPagos();
    }
    if (subTabId === 'gastos-fijos') {
      if (typeof syncRecurringExpenses === 'function') Promise.resolve(syncRecurringExpenses()).then(() => {
        if (typeof renderRecurrentesList === 'function') renderRecurrentesList();
      });
      else if (typeof renderRecurrentesList === 'function') renderRecurrentesList();
      if (typeof cancelarEdicionRecurrente === 'function') cancelarEdicionRecurrente();
    }
    if (subTabId === 'crm-clientes') {
      const summaryCard = document.getElementById('crm-summary-card');
      if (summaryCard) summaryCard.style.display = 'block';
      const titleEl = document.getElementById('crm-summary-title-text');
      if (titleEl) titleEl.textContent = 'Concentración de Facturación';
      if (typeof crmAnaliticaTarget !== 'undefined') crmAnaliticaTarget = 'clientes';
      if (typeof currentCrmTab !== 'undefined') currentCrmTab = 'clientes';
      if (typeof renderCrm === 'function') renderCrm();
    }
    if (subTabId === 'crm-proveedores') {
      const summaryCard = document.getElementById('crm-summary-card');
      if (summaryCard) summaryCard.style.display = 'block';
      const titleEl = document.getElementById('crm-summary-title-text');
      if (titleEl) titleEl.textContent = 'Concentración de Compras y Gastos';
      if (typeof crmAnaliticaTarget !== 'undefined') crmAnaliticaTarget = 'proveedores';
      if (typeof currentCrmTab !== 'undefined') currentCrmTab = 'proveedores';
      if (typeof renderCrm === 'function') renderCrm();
    }
    if (subTabId === 'crm-analitica') {
      const summaryCard = document.getElementById('crm-summary-card');
      if (summaryCard) summaryCard.style.display = 'none';
      if (typeof renderCrmAnaliticaTab === 'function') renderCrmAnaliticaTab();
      else {
        if (typeof renderCrm347ControlTable === 'function') renderCrm347ControlTable();
      }
    }
    if (subTabId === 'fiscal-modelos') {
      if (typeof initContabilidadView === 'function') initContabilidadView();
      else if (typeof renderContabilidad === 'function') renderContabilidad();
    }
    if (subTabId === 'fiscal-planificador') {
      if (typeof switchFiscalSubTab === 'function') switchFiscalSubTab('simulador');
      else if (typeof onAutonomoVsSLInputChanged === 'function') onAutonomoVsSLInputChanged();
      else if (typeof renderFiscalDetails === 'function') renderFiscalDetails();
      else if (typeof renderFiscal === 'function') renderFiscal();
    }
    if (subTabId === 'fiscal-renta') {
      if (typeof calculateRentaSimulation === 'function') calculateRentaSimulation();
    }
    if (subTabId === 'fiscal-beneficios') {
      const activeP = (typeof window !== 'undefined' && window.currentBeneficiosPeriod) ? window.currentBeneficiosPeriod : 'mes';
      const tabMes = document.getElementById('b-tab-mes');
      const tabTri = document.getElementById('b-tab-trimestre');
      const tabAnio = document.getElementById('b-tab-anio');
      if (tabMes) tabMes.classList.toggle('active', activeP === 'mes');
      if (tabTri) tabTri.classList.toggle('active', activeP === 'trimestre');
      if (tabAnio) tabAnio.classList.toggle('active', activeP === 'anio');
      if (typeof renderBeneficiosDetails === 'function') renderBeneficiosDetails();
      else if (typeof renderBeneficios === 'function') renderBeneficios();
      if (typeof renderCashFlowForecastWidget === 'function') {
        setTimeout(() => renderCashFlowForecastWidget(), 60);
      }
    }
    if (subTabId === 'fiscal-patrimonio') {
      if (typeof renderPatrimonioList === 'function') renderPatrimonioList();
      else if (typeof renderPatrimonio === 'function') renderPatrimonio();
    }
    if (subTabId === 'ajustes-perfil') {
      if (typeof loadProfileToConfigView === 'function') loadProfileToConfigView();
    }
    if (subTabId === 'ajustes-wikia') {
      document.querySelectorAll('#view-hub-ajustes .config-tab').forEach(btn => btn.classList.remove('active'));
      const wikiaTabBtn = document.getElementById('cfg-tab-wikia');
      if (wikiaTabBtn) wikiaTabBtn.classList.add('active');
      const wikiaView = document.getElementById('view-wikia');
      if (wikiaView) wikiaView.classList.add('active');
      if (typeof renderWikiaList === 'function') renderWikiaList();
      else if (typeof renderWikiaArticles === 'function') renderWikiaArticles();
    }
    if (typeof updateFloatingHelpContext === 'function') updateFloatingHelpContext();
  } catch (e) {
    console.warn('[V2] Subtab render error:', e);
  }

  // Ensure dynamic views are internationalized upon switching SubTab
  if (typeof applyTranslations === 'function') {
    applyTranslations();
  }
}

/**
 * Retrieve unpaid expenses for Cuentas por Pagar view
 */
async function getUnpaidExpenses() {
  if (typeof getAllGastosFromDB !== 'function') return [];
  const gastos = (await getAllGastosFromDB()) || [];
  return gastos.filter(g => g && !g.isOmitted && !g.anulado && (g.estado_pago === 'pendiente' || (!g.estado_pago && g.status === 'pendiente')));
}
window.getUnpaidExpenses = getUnpaidExpenses;

/**
 * Mark an expense as paid and refresh Cuentas por Pagar view
 */
async function markExpensePaid(id) {
  const parsedId = isNaN(Number(id)) ? id : Number(id);
  if (typeof markGastoAsPagado === 'function') {
    await markGastoAsPagado(parsedId);
  }
  await renderCuentasPorPagarView();
}
window.markExpensePaid = markExpensePaid;

/**
 * Dedicated render helper for Cuentas Por Pagar inside Hub 3
 */
async function renderCuentasPorPagarView() {
  const container = document.getElementById('v2-cuentas-pagar-container');
  if (!container) return;
  
  if (typeof getUnpaidExpenses === 'function') {
    try {
      const unpaid = await getUnpaidExpenses();
      if (!unpaid || unpaid.length === 0) {
        container.innerHTML = `
          <div style="text-align:center; padding:24px; color:var(--text-dim);">
            <span style="font-size:32px; display:block; margin-bottom:8px;">✅</span>
            <strong data-i18n="ap_all_current">Todas las cuentas están al día</strong>
            <p style="font-size:12px; margin-top:4px;" data-i18n="ap_no_unpaid">No hay facturas de proveedores con pagos pendientes.</p>
          </div>`;
      } else {
        const dueLbl = (typeof t === 'function') ? t('ap_due_label') : 'Vence:';
        const markPaidLbl = (typeof t === 'function') ? t('ap_btn_mark_paid') : 'Marcar Pagado';
        let html = '<div style="display:flex; flex-direction:column; gap:8px;">';
        unpaid.forEach(exp => {
          const safeTitle = (typeof esc === 'function') ? esc(exp.proveedor || exp.concepto || 'Gasto') : (exp.proveedor || exp.concepto || 'Gasto');
          const dueDate = exp.fecha_vencimiento || exp.fechaVencimiento || exp.fecha || '-';
          html += `
            <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center;">
              <div>
                <strong style="color:var(--text-main); font-size:13px; display:block;">${safeTitle}</strong>
                <span style="color:var(--text-dim); font-size:11px;">${dueLbl} ${dueDate}</span>
              </div>
              <div style="text-align:right;">
                <div style="color:var(--danger); font-size:14px; font-weight:900;">${(parseFloat(exp.total) || 0).toFixed(2)} €</div>
                <button type="button" onclick="markExpensePaid('${exp.id}')" style="margin-top:4px; padding:4px 8px; font-size:10px; background:var(--success); color:#fff; border:none; border-radius:6px; cursor:pointer; font-weight:700;">${markPaidLbl}</button>
              </div>
            </div>`;
        });
        html += '</div>';
        container.innerHTML = html;
      }
      if (typeof applyTranslations === 'function') applyTranslations();
    } catch (e) {
      console.error('Error rendering cuentas por pagar:', e);
    }
  }
}

/**
 * Master Back-Navigation Handler (PC Keyboard, Mouse, Android Hardware/Virtual Back Button, Capacitor)
 * Evaluates priority hierarchy from top-level overlays down to hub navigation.
 */
function handleGlobalBack(e) {
  // 0. Security Guard: NEVER close overlays or switch hubs behind visible PIN lock screen (#view-lock)
  const lockView = document.getElementById('view-lock');
  if (lockView && (lockView.classList.contains('active') || lockView.classList.contains('v2-open') || (lockView.style.display && lockView.style.display !== 'none'))) {
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 0.5. Close V3 Quick New dropdown menu if open
  const quickMenu = document.getElementById('v3-quick-new-menu');
  if (quickMenu && !quickMenu.hidden) {
    closeV3QuickNewMenu();
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 1. Close open autocomplete/suggestion dropdowns
  const autocomplete = document.querySelectorAll('.autocomplete-suggestions');
  let closedDropdown = false;
  autocomplete.forEach(el => {
    if (el.style.display !== 'none' && el.offsetParent !== null) {
      el.style.display = 'none';
      closedDropdown = true;
    }
  });
  const crmDropdown = document.getElementById('wizard-crm-dropdown');
  if (crmDropdown && crmDropdown.style.display !== 'none') {
    crmDropdown.style.display = 'none';
    closedDropdown = true;
  }
  if (closedDropdown) {
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 2. Close dynamic Modelo 347 Modal
  const m347Modal = document.getElementById('modal-m347-dynamic');
  if (m347Modal && m347Modal.parentNode) {
    m347Modal.parentNode.removeChild(m347Modal);
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 3. Close PDF Preview Modal
  const previewModal = document.getElementById('modal-preview');
  if (previewModal && previewModal.style.display !== 'none') {
    if (typeof closePreview === 'function') closePreview();
    else previewModal.style.display = 'none';
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 4. Close Ayudas Modal
  const ayudasModal = document.getElementById('modal-ayudas');
  if (ayudasModal && (ayudasModal.classList.contains('active') || ayudasModal.style.display === 'flex' || ayudasModal.style.display === 'block')) {
    if (typeof closeAyudasModal === 'function') closeAyudasModal();
    else ayudasModal.classList.remove('active');
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 5. Close Calendario Fiscal Modal
  const fiscalModal = document.getElementById('modal-calendario-fiscal');
  if (fiscalModal && (fiscalModal.classList.contains('active') || fiscalModal.style.display === 'flex' || fiscalModal.style.display === 'block')) {
    if (typeof closeCalendarioFiscalModal === 'function') closeCalendarioFiscalModal();
    else fiscalModal.classList.remove('active');
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 6. Close Help Modal
  const helpModal = document.getElementById('help-modal');
  if (helpModal && (helpModal.classList.contains('active') || helpModal.style.display === 'flex' || helpModal.style.display === 'block')) {
    if (typeof closeHelp === 'function') closeHelp();
    else helpModal.classList.remove('active');
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 6.5. Close CRM Edit Gasto Modal
  const crmEditGastoModal = document.getElementById('modal-crm-edit-gasto');
  if (crmEditGastoModal && (crmEditGastoModal.classList.contains('active') || crmEditGastoModal.style.display === 'flex' || crmEditGastoModal.style.display === 'block')) {
    if (typeof closeCrmEditGastoModal === 'function') closeCrmEditGastoModal();
    else {
      crmEditGastoModal.classList.remove('active');
      crmEditGastoModal.style.display = 'none';
    }
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 7. Close CRM Profile Modal
  const crmModal = document.getElementById('modal-crm-profile');
  if (crmModal && crmModal.style.display !== 'none') {

    if (typeof closeCrmProfileModal === 'function') closeCrmProfileModal();
    else crmModal.style.display = 'none';
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 7.5. Close child modals inside Gasto Modal before #modal-gasto-editor itself
  const ocrModal = document.getElementById('ocr-source-modal');
  if (ocrModal && ocrModal.style.display && ocrModal.style.display !== 'none') {
    if (typeof closeOCRSourceModal === 'function') closeOCRSourceModal();
    else ocrModal.style.display = 'none';
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }
  const deducModal = document.getElementById('modal-test-deducibilidad');
  if (deducModal && (deducModal.classList.contains('active') || (deducModal.style.display && deducModal.style.display !== 'none'))) {
    if (typeof closeTestDeducibilidadGastoModal === 'function') closeTestDeducibilidadGastoModal();
    else { deducModal.classList.remove('active'); deducModal.style.display = 'none'; }
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 7.8. Close Gasto Editor Modal (#modal-gasto-editor)
  const gastoModal = document.getElementById('modal-gasto-editor');
  if (gastoModal && (gastoModal.classList.contains('active') || (gastoModal.style.display && gastoModal.style.display !== 'none'))) {
    if (typeof closeGastoModal === 'function') closeGastoModal();
    else {
      gastoModal.classList.remove('active');
      gastoModal.style.display = 'none';
    }
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 8. Close any other open active overlays
  const openOverlays = document.querySelectorAll('.disclaimer-modal-overlay.active, .help-modal-overlay.active');
  if (openOverlays.length > 0) {
    const topOverlay = openOverlays[openOverlays.length - 1];
    topOverlay.classList.remove('active');
    topOverlay.style.display = 'none';
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 9. Close Invoice/Budget Editor View
  const editor = document.getElementById('view-editor');
  if (editor && (editor.classList.contains('v2-open') || (editor.style.display !== 'none' && editor.style.display !== ''))) {
    if (typeof closeEditor === 'function') {
      closeEditor();
    } else {
      editor.classList.remove('v2-open');
      editor.style.display = 'none';
      const btnBack = document.getElementById('btn-back');
      if (btnBack) btnBack.style.display = 'none';
      switchV2Hub(activeV2Hub, null, false);
    }
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 10. Close Profile Wizard View
  const wizard = document.getElementById('view-profile-wizard');
  if (wizard && (wizard.classList.contains('v2-open') || wizard.classList.contains('active') || (wizard.style.display !== 'none' && wizard.style.display !== ''))) {
    if (typeof exitProfileWizard === 'function') {
      exitProfileWizard();
    } else {
      wizard.classList.remove('v2-open', 'active');
      wizard.style.display = 'none';
      const profiles = (typeof getProfilesList === 'function') ? getProfilesList() : [];
      if (profiles.length > 0 && typeof goToProfileSelection === 'function') {
        goToProfileSelection();
      } else if (typeof showOnboarding === 'function') {
        showOnboarding();
      }
    }
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 11. Close Profile Selection View (return to active hub if user already has an active profile)
  const profSel = document.getElementById('view-profile-selection');
  if (profSel && (profSel.classList.contains('v2-open') || profSel.classList.contains('active') || (profSel.style.display !== 'none' && profSel.style.display !== ''))) {
    const activeId = localStorage.getItem('autogest_active_profile_id');
    if (activeId) {
      profSel.classList.remove('v2-open');
      profSel.classList.remove('active');
      profSel.style.display = 'none';
      switchV2Hub('hub-inicio', null, false);
      if (e && e.preventDefault) e.preventDefault();
      return true;
    }
  }

  // 12. Revert to default subtab within current hub if on a secondary subtab
  if (activeV2Hub !== 'hub-inicio') {
    const defaultSubTab = DEFAULT_SUBTABS[activeV2Hub];
    if (defaultSubTab && activeV2SubTabs[activeV2Hub] !== defaultSubTab) {
      switchV2SubTab(activeV2Hub, defaultSubTab);
      if (e && e.preventDefault) e.preventDefault();
      return true;
    }
  }

  // 13. If on another Hub (not Inicio), return to Inicio (Cockpit)
  if (activeV2Hub !== 'hub-inicio') {
    switchV2Hub('hub-inicio', null, true);
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  // 14. Already on Inicio (Cockpit): Android / Capacitor Exit Safety
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
    const now = Date.now();
    if (now - _lastBackPressTime < 2000) {
      window.Capacitor.Plugins.App.exitApp();
    } else {
      _lastBackPressTime = now;
      if (typeof showToast === 'function') {
        showToast('Pulsa atrás de nuevo para salir');
      } else {
        console.log('[AUTOGEST] Pulsa atrás de nuevo para salir');
      }
    }
    if (e && e.preventDefault) e.preventDefault();
    return true;
  }

  return false;
}

/**
 * Header Back button alias
 */
function handleHeaderBack() {
  handleGlobalBack();
}

/**
 * Override & Intercept Navigation Helpers for V2 Architecture
 */
window.goToMenu = () => switchV2Hub('hub-inicio');
window.goToMenuDirect = () => switchV2Hub('hub-inicio', null, false);

window.goToHistorial = async () => switchV2Hub('hub-ventas', 'ventas-historial');
window.goToHistorialDirect = async () => switchV2Hub('hub-ventas', 'ventas-historial', false);

window.goToHistorialConFiltro = async (filterVal) => {
  switchV2Hub('hub-ventas', 'ventas-historial');
  const sel = document.getElementById('filter-history');
  if (sel) {
    sel.value = filterVal;
    if (typeof renderHistorial === 'function') renderHistorial();
  }
};

window.goToCrm = async (sub = 'crm-clientes') => switchV2Hub('hub-crm', sub);
window.goToCrmDirect = async (sub = 'crm-clientes') => switchV2Hub('hub-crm', sub, false);

window.goToProductos = async () => switchV2Hub('hub-ventas', 'ventas-productos');
window.goToProductosDirect = async () => switchV2Hub('hub-ventas', 'ventas-productos', false);

window.goToContratos = async () => switchV2Hub('hub-ventas', 'ventas-contratos');
window.goToContratosDirect = async () => switchV2Hub('hub-ventas', 'ventas-contratos', false);

function openGastoModal() {
  const modal = document.getElementById('modal-gasto-editor');
  if (!modal) return;
  modal.style.display = '';
  modal.classList.add('active');
  document.body.classList.add('modal-open');
  const provInput = document.getElementById('g-prov');
  if (provInput) setTimeout(() => { try { provInput.focus(); } catch (e) {} }, 60);
}

function closeGastoModal() {
  const modal = document.getElementById('modal-gasto-editor');
  if (!modal) return;
  modal.classList.remove('active');
  modal.style.display = '';
  if (!document.querySelector('.disclaimer-modal-overlay.active')) {
    document.body.classList.remove('modal-open');
  }
}

function toggleV3QuickNewMenu(forceState) {
  const btn = document.getElementById('btn-v3-quick-new');
  const menu = document.getElementById('v3-quick-new-menu');
  if (!btn || !menu) return;
  const shouldOpen = typeof forceState === 'boolean' ? forceState : menu.hidden;
  menu.hidden = !shouldOpen;
  btn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
}

function closeV3QuickNewMenu() {
  toggleV3QuickNewMenu(false);
}

async function openV3ScanFromQuickMenu() {
  await switchV2Hub('hub-gastos', 'gastos-registro');
  openGastoModal();
  if (typeof showOCRSourceModal === 'function') showOCRSourceModal();
}

window.goToGastos = async () => {
  switchV2Hub('hub-gastos', 'gastos-registro');
  openGastoModal();
};
window.goToGastosDirect = async () => {
  switchV2Hub('hub-gastos', 'gastos-registro', false);
  openGastoModal();
};
window.goToCuentasPorPagar = async () => switchV2Hub('hub-gastos', 'gastos-pagar');

window.goToFiscal = async (period = 'mes', subtab = 'resumen') => switchV2Hub('hub-fiscal', 'fiscal-modelos');
window.goToFiscalDirect = async (period = 'mes', subtab = 'resumen') => switchV2Hub('hub-fiscal', 'fiscal-modelos', false);

window.goToContabilidad = async () => switchV2Hub('hub-fiscal', 'fiscal-planificador');
window.goToContabilidadDirect = async () => switchV2Hub('hub-fiscal', 'fiscal-planificador', false);

window.goToBeneficios = async (period = 'mes') => {
  if (typeof window.switchBeneficiosPeriod === 'function') {
    window.currentBeneficiosPeriod = period;
    const tabMes = document.getElementById('b-tab-mes');
    const tabTri = document.getElementById('b-tab-trimestre');
    const tabAnio = document.getElementById('b-tab-anio');
    if (tabMes) tabMes.classList.toggle('active', period === 'mes');
    if (tabTri) tabTri.classList.toggle('active', period === 'trimestre');
    if (tabAnio) tabAnio.classList.toggle('active', period === 'anio');
  }
  return switchV2Hub('hub-fiscal', 'fiscal-beneficios');
};

window.goToBeneficiosDirect = async (period = 'mes') => {
  if (typeof window.switchBeneficiosPeriod === 'function') {
    window.currentBeneficiosPeriod = period;
    const tabMes = document.getElementById('b-tab-mes');
    const tabTri = document.getElementById('b-tab-trimestre');
    const tabAnio = document.getElementById('b-tab-anio');
    if (tabMes) tabMes.classList.toggle('active', period === 'mes');
    if (tabTri) tabTri.classList.toggle('active', period === 'trimestre');
    if (tabAnio) tabAnio.classList.toggle('active', period === 'anio');
  }
  return switchV2Hub('hub-fiscal', 'fiscal-beneficios', false);
};

window.goToPatrimonio = async () => switchV2Hub('hub-fiscal', 'fiscal-patrimonio');
window.goToPatrimonioDirect = async () => switchV2Hub('hub-fiscal', 'fiscal-patrimonio', false);

window.goToExportaciones = async () => switchV2Hub('hub-fiscal', 'fiscal-libros');
window.goToExportacionesDirect = async () => switchV2Hub('hub-fiscal', 'fiscal-libros', false);

window.goToFacturaDirect = () => window.goToEditor('factura');
window.goToPresupuestoDirect = () => window.goToEditor('presupuesto');

window.switchView = (viewName) => {
  if (viewName === 'exportaciones') return window.goToExportaciones();
  if (viewName === 'historial') return window.goToHistorial();
  if (viewName === 'gastos') return window.goToGastos();
  if (viewName === 'crm') return window.goToCrm();
  if (viewName === 'fiscal') return window.goToFiscal();
  if (viewName === 'config') return window.goToConfig();
  return switchV2Hub('hub-inicio');
};

function loadProfileToConfigView(section = 'empresa') {
  if (typeof populateConfigFields === 'function') {
    populateConfigFields(section);
  }
  if (typeof switchConfigTab === 'function' && section) {
    switchConfigTab(section);
  }
}
window.loadProfileToConfigView = loadProfileToConfigView;

window.goToConfig = (section = 'empresa') => {
  switchV2Hub('hub-ajustes', 'ajustes-perfil');
  loadProfileToConfigView(section);
};
window.goToConfigDirect = async (section = 'empresa') => {
  switchV2Hub('hub-ajustes', 'ajustes-perfil', false);
  loadProfileToConfigView(section);
};
window.goToConfiguracionDirect = window.goToConfigDirect;

window.goToWikia = async (articleId = null) => {
  await switchV2Hub('hub-ajustes', 'ajustes-wikia');
  const wikiaView = document.getElementById('view-wikia');
  if (wikiaView) wikiaView.classList.add('active');
  if (articleId && typeof showWikiaArticle === 'function') showWikiaArticle(articleId);
};
window.goToWikiaDirect = async (articleId = null) => {
  await switchV2Hub('hub-ajustes', 'ajustes-wikia', false);
  const wikiaView = document.getElementById('view-wikia');
  if (wikiaView) wikiaView.classList.add('active');
  if (articleId && typeof showWikiaArticle === 'function') showWikiaArticle(articleId);
};
window.goToWikiaArticle = async (articleId) => {
  await switchV2Hub('hub-ajustes', 'ajustes-wikia');
  const wikiaView = document.getElementById('view-wikia');
  if (wikiaView) wikiaView.classList.add('active');
  if (articleId && typeof showWikiaArticle === 'function') showWikiaArticle(articleId);
};
if (typeof showWikiaArticle === 'function') window.openWikiaArticle = showWikiaArticle;

// Hook into goToEditor to display back button and modal overlay in V2
const originalGoToEditor = window.goToEditor;
window.goToEditor = async function(mode, existingId = null) {
  if (typeof originalGoToEditor === 'function') {
    await originalGoToEditor(mode, existingId);
  }
  const editor = document.getElementById('view-editor');
  if (editor) {
    editor.classList.add('v2-open');
    editor.classList.add('active');
    editor.style.display = 'flex';
  }
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'flex';

  if (window.history && window.history.pushState) {
    history.pushState({ type: 'v2-editor', mode: mode }, '');
  }
};

// Hook into closeEditor / exitEditor
const originalCloseEditor = window.closeEditor;
window.closeEditor = function() {
  if (typeof originalCloseEditor === 'function') {
    originalCloseEditor();
  }
  const editor = document.getElementById('view-editor');
  if (editor) {
    editor.classList.remove('v2-open');
    editor.classList.remove('active');
    editor.style.display = 'none';
  }
  const btnBack = document.getElementById('btn-back');
  if (btnBack) btnBack.style.display = 'none';
  switchV2Hub(activeV2Hub, null, false);
};

// Hook into goToProfileSelection for V2
const originalGoToProfileSelection = window.goToProfileSelection;
window.goToProfileSelection = function() {
  if (typeof originalGoToProfileSelection === 'function') {
    originalGoToProfileSelection();
  }
  if (typeof setEntryScreenMode === 'function') {
    setEntryScreenMode(true);
  }
  const selView = document.getElementById('view-profile-selection');
  if (selView) {
    selView.classList.add('v2-open');
    selView.classList.add('active');
    selView.style.display = 'flex';
  }

  if (window.history && window.history.pushState) {
    history.pushState({ type: 'v2-overlay', view: 'profile-selection' }, '');
  }
};

// Hook into openProfileWizard for V2
const originalOpenProfileWizard = window.openProfileWizard;
window.openProfileWizard = function(isFirstRun = false, archetype = 'autonomo') {
  if (typeof originalOpenProfileWizard === 'function') {
    originalOpenProfileWizard(isFirstRun, archetype);
  }
  if (typeof setEntryScreenMode === 'function') {
    setEntryScreenMode(true);
  }
  const wizView = document.getElementById('view-profile-wizard');
  if (wizView) {
    wizView.classList.add('v2-open');
    wizView.classList.add('active');
    wizView.style.display = 'flex';
  }
};

// Hook into selectProfile for V2
const originalSelectProfile = window.selectProfile;
window.selectProfile = async function(profId) {
  const selView = document.getElementById('view-profile-selection');
  if (selView) {
    selView.classList.remove('v2-open');
    selView.classList.remove('active');
    selView.style.display = 'none';
  }
  if (typeof originalSelectProfile === 'function') {
    await originalSelectProfile(profId);
  }
  if (typeof applyProfileUITheme === 'function') {
    applyProfileUITheme();
  }
  switchV2Hub('hub-inicio', null, false);
};

// ==============================================================================
// GLOBAL BACK BUTTON LISTENERS (HARDWARE, VIRTUAL, DESKTOP KEYBOARD & MOUSE)
// ==============================================================================

// 1. Browser Popstate Listener
window.addEventListener('popstate', (event) => {
  if (event.state && event.state.type === 'v2-hub') {
    switchV2Hub(event.state.hub, event.state.subTab, false);
  } else {
    handleGlobalBack(event);
  }
});

// 2. Hardware / Keyboard Listeners (Escape, Alt+Left)
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    handleGlobalBack(event);
  } else if (event.altKey && event.key === 'ArrowLeft') {
    handleGlobalBack(event);
  }
});

// 3. Mouse Back Button (Button 3 / 4)
window.addEventListener('mouseup', (event) => {
  if (event.button === 3 || event.button === 4) {
    event.preventDefault();
    handleGlobalBack(event);
  }
});

// 4. Android Cordova / PhoneGap backbutton Event
document.addEventListener('backbutton', (event) => {
  if (event && event.preventDefault) event.preventDefault();
  handleGlobalBack(event);
}, false);

// 5. Capacitor Native App Plugin Listener
if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
  try {
    window.Capacitor.Plugins.App.addListener('backButton', () => {
      handleGlobalBack();
    });
  } catch (e) {
    console.warn('[V2] Capacitor backButton registration:', e);
  }
}

/**
 * Enables smooth drag-to-scroll (mouse and touch gestures) on all .v2-hub-tabs-bar containers
 */
function initV2HubTabsDragScroll() {
  document.querySelectorAll('.v2-hub-tabs-bar, .fiscal-subtabs-bar, .config-tabs').forEach(bar => {
    if (bar._dragScrollInitialized) return;
    bar._dragScrollInitialized = true;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasMoved = false;

    bar.addEventListener('mousedown', (e) => {
      isDown = true;
      hasMoved = false;
      bar.classList.add('dragging');
      startX = e.pageX - bar.offsetLeft;
      scrollLeft = bar.scrollLeft;
    });

    bar.addEventListener('mouseleave', () => {
      isDown = false;
      bar.classList.remove('dragging');
    });

    bar.addEventListener('mouseup', () => {
      isDown = false;
      bar.classList.remove('dragging');
      setTimeout(() => { hasMoved = false; }, 50);
    });

    bar.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const x = e.pageX - bar.offsetLeft;
      const walk = (x - startX);
      if (Math.abs(walk) > 12) {
        hasMoved = true;
        e.preventDefault();
        bar.scrollLeft = scrollLeft - walk * 1.5;
      }
    });

    // Translate vertical mouse wheel to horizontal scrolling on the tabs bar
    bar.addEventListener('wheel', (e) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        bar.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    // Prevent accidental button clicks ONLY when there was genuine dragging
    bar.addEventListener('click', (e) => {
      if (hasMoved) {
        e.preventDefault();
        e.stopPropagation();
        hasMoved = false;
      }
    }, true);
  });
}

// =========================================================================
// ADAPTIVE PROFILE UI THEME ENGINE (JUBILADO / PERSONAL VS. NEGOCIOS)
// =========================================================================

function applyProfileUITheme() {
  const prof = typeof getProfile === 'function' ? getProfile() : {};
  const entityType = prof.entityType || 'autonomo';
  const isDomestic = (entityType === 'jubilado' || entityType === 'personal');
  const isJubilado = (entityType === 'jubilado');
  const isSociedad = (entityType === 'sociedad');

  document.body.setAttribute('data-entity-type', entityType);
  document.body.classList.toggle('mode-domestic', isDomestic);
  document.body.classList.toggle('mode-jubilado', isJubilado);
  document.body.classList.toggle('mode-sociedad', isSociedad);

  // Ejecutar adaptaciones específicas
  adaptNavigationHubs(entityType, isDomestic, isJubilado);
  adaptDashboardWidgets(entityType, isDomestic);
  adaptFABButtons(entityType, isDomestic);

  if (typeof renderGastoCategoryOptions === 'function') {
    renderGastoCategoryOptions(isDomestic);
  }

  if (typeof updateDomesticBeneficiosPanel === 'function') {
    updateDomesticBeneficiosPanel(entityType, isDomestic, isJubilado);
  }

  if (typeof populateConfigFields === 'function' && document.getElementById('cfg-emi-name')) {
    populateConfigFields();
  }
}

function adaptNavigationHubs(entityType, isDomestic, isJubilado) {
  // 1. Bottom Navigation Bar for Hub Ventas / Ingresos
  const navVentasBtn = document.querySelector('.v2-nav-btn[data-hub="hub-ventas"]');
  if (navVentasBtn) {
    const iconEl = navVentasBtn.querySelector('.v2-nav-icon');
    const labelEl = navVentasBtn.querySelector('span:not(.v2-nav-icon)');
    if (isDomestic) {
      if (iconEl) iconEl.innerHTML = '<svg class="ag-icon ag-icon-md"><use href="#ag-icon-wallet"/></svg>';
      if (labelEl) labelEl.textContent = 'Ingresos';
    } else {
      if (iconEl) iconEl.innerHTML = '<svg class="ag-icon ag-icon-md"><use href="#ag-icon-sales"/></svg>';
      if (labelEl) labelEl.textContent = 'Ventas';
    }
  }

  // 2. Subtabs within Hub Ventas / Ingresos
  const ventasTabsBar = document.querySelector('#view-hub-ventas .v2-hub-tabs-bar');
  if (ventasTabsBar) {
    const tabHistorial = ventasTabsBar.querySelector('[data-subtab="ventas-historial"]');
    const tabProductos = ventasTabsBar.querySelector('[data-subtab="ventas-productos"]');
    const tabContratos = ventasTabsBar.querySelector('[data-subtab="ventas-contratos"]');

    if (isDomestic) {
      if (tabHistorial) tabHistorial.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-wallet"/></svg> Historial de Ingresos';
      if (tabProductos) tabProductos.style.display = 'none';
      if (tabContratos) tabContratos.style.display = 'none';

      // Switch away if active subtab is hidden
      if (activeV2SubTabs['hub-ventas'] === 'ventas-productos' || activeV2SubTabs['hub-ventas'] === 'ventas-contratos') {
        switchV2SubTab('hub-ventas', 'ventas-historial');
      }
    } else {
      if (tabHistorial) tabHistorial.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-file-spreadsheet"/></svg> Facturas & Presupuestos';
      if (tabProductos) tabProductos.style.display = '';
      if (tabContratos) tabContratos.style.display = '';
    }
  }

  // 2.1. Adapt Hub CRM Bottom Nav & Subtabs
  const navCrmBtn = document.querySelector('.v2-nav-btn[data-hub="hub-crm"]');
  if (navCrmBtn) {
    const labelEl = navCrmBtn.querySelector('span:not(.v2-nav-icon)');
    if (isDomestic) {
      if (labelEl) labelEl.textContent = 'Contactos';
    } else {
      if (labelEl) labelEl.textContent = 'CRM';
    }
  }

  const crmTabsBar = document.querySelector('#view-hub-crm .v2-hub-tabs-bar');
  if (crmTabsBar) {
    const tabClientes = crmTabsBar.querySelector('[data-subtab="crm-clientes"]');
    const tabProveedores = crmTabsBar.querySelector('[data-subtab="crm-proveedores"]');
    const tabAnalitica = crmTabsBar.querySelector('[data-subtab="crm-analitica"]');

    if (isDomestic) {
      if (tabClientes) tabClientes.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-users"/></svg> Contactos & Personas';
      if (tabProveedores) tabProveedores.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-truck"/></svg> Proveedores & Servicios';
      if (tabAnalitica) tabAnalitica.style.display = 'none';
      if (activeV2SubTabs['hub-crm'] === 'crm-analitica') {
        switchV2SubTab('hub-crm', 'crm-clientes');
      }
    } else {
      if (tabClientes) tabClientes.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-users"/></svg> Clientes';
      if (tabProveedores) tabProveedores.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-truck"/></svg> Proveedores';
      if (tabAnalitica) tabAnalitica.style.display = '';
    }
  }

  // 3. Subtabs within Hub Fiscal
  const fiscalTabsBar = document.querySelector('#view-hub-fiscal .v2-hub-tabs-bar');
  if (fiscalTabsBar) {
    const tabModelos = fiscalTabsBar.querySelector('[data-subtab="fiscal-modelos"]');
    const tabPlanificador = fiscalTabsBar.querySelector('[data-subtab="fiscal-planificador"]');
    const tabRenta = fiscalTabsBar.querySelector('[data-subtab="fiscal-renta"]');
    const tabBeneficios = fiscalTabsBar.querySelector('[data-subtab="fiscal-beneficios"]');
    const tabLibros = fiscalTabsBar.querySelector('[data-subtab="fiscal-libros"]');

    // Libros Oficiales & Exportación: SIEMPRE VISIBLE para todos los perfiles
    if (tabLibros) {
      tabLibros.style.display = '';
      tabLibros.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-file-spreadsheet"/></svg> Libros Oficiales & Exportación';
    }

    if (isDomestic) {
      // Perfiles domésticos/jubilados: Modelos AEAT & Renta permite acceder a M-100 y retenciones M-115
      if (tabModelos) {
        tabModelos.style.display = '';
        tabModelos.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-fiscal"/></svg> Modelos AEAT & Renta';
      }
      if (tabPlanificador) tabPlanificador.style.display = 'none';
      if (tabRenta) tabRenta.style.display = '';
      if (tabBeneficios) {
        tabBeneficios.style.display = '';
        tabBeneficios.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-sparkles"/></svg> Beneficios Fiscales';
      }

      // No redirigir si el usuario está en fiscal-libros o fiscal-modelos
      if (['fiscal-planificador'].includes(activeV2SubTabs['hub-fiscal'])) {
        switchV2SubTab('hub-fiscal', 'fiscal-renta');
      }
    } else {
      if (tabModelos) {
        tabModelos.style.display = '';
        tabModelos.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-fiscal"/></svg> Modelos AEAT';
      }
      if (tabPlanificador) tabPlanificador.style.display = '';
      if (tabRenta) tabRenta.style.display = 'none';
      if (tabBeneficios) {
        tabBeneficios.style.display = '';
        tabBeneficios.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-trending-up"/></svg> Beneficios & Tesorería';
      }

      if (activeV2SubTabs['hub-fiscal'] === 'fiscal-renta') {
        switchV2SubTab('hub-fiscal', 'fiscal-modelos');
      }
    }
  }

  // 4. Hub de Ajustes: Pestañas de configuración
  const isSociedad = (entityType === 'sociedad');
  const isCb = (entityType === 'comunidad_bienes');
  const tabEmpresa = document.getElementById('cfg-tab-empresa');
  if (tabEmpresa) {
    tabEmpresa.innerHTML = isDomestic
      ? '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-user"/></svg> Titular / Personal'
      : '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-building"/></svg> Empresa / Fiscal';
  }

  const tabFamilia = document.getElementById('cfg-tab-familia');
  if (tabFamilia) {
    tabFamilia.style.display = (isSociedad || isCb) ? 'none' : '';
    tabFamilia.innerHTML = '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-home"/></svg> Hogar y Familia';
  }

  const tabEmpleados = document.getElementById('cfg-tab-empleados');
  if (tabEmpleados) {
    tabEmpleados.style.display = isDomestic ? 'none' : '';
  }

  const tabActivos = document.getElementById('cfg-tab-activos');
  if (tabActivos) {
    tabActivos.style.display = '';
    tabActivos.innerHTML = isDomestic
      ? '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-home"/></svg> Inmuebles & Vehículos'
      : '<svg class="ag-icon ag-icon-xs"><use href="#ag-icon-truck"/></svg> Activos de Actividad';
  }

  // Actualizar texto del botón de cambio de perfil
  const btnChangeProf = document.getElementById('btn-cfg-change-profile') || document.querySelector('#btn-change-profile-container button');
  if (btnChangeProf) {
    btnChangeProf.removeAttribute('data-i18n');
    btnChangeProf.innerHTML = isDomestic
      ? '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-users"/></svg> Cambiar de Perfil / Espacio'
      : '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-building"/></svg> Cambiar de Empresa / Autónomo';
  }
  const btnExit = document.getElementById('btn-exit-profile');
  if (btnExit) {
    btnExit.title = isDomestic ? 'Cambiar de Perfil / Espacio' : 'Cambiar de Empresa';
  }

  // Si está en modo doméstico y la pestaña activa de configuración era 'empleados', cambiar a 'empresa'
  if (isDomestic) {
    const activeCfgTab = document.querySelector('.config-tabs .config-tab.active');
    if (activeCfgTab && activeCfgTab.id === 'cfg-tab-empleados') {
      if (typeof switchConfigTab === 'function') switchConfigTab('empresa');
    }
  }

  // Si es sociedad y la pestaña activa era 'familia', cambiar a 'empresa'
  if (isSociedad) {
    const activeCfgTab = document.querySelector('.config-tabs .config-tab.active');
    if (activeCfgTab && activeCfgTab.id === 'cfg-tab-familia') {
      if (typeof switchConfigTab === 'function') switchConfigTab('empresa');
    }
  }
}

function adaptDashboardWidgets(entityType, isDomestic) {
  // 1. Hide/show business alerts
  const m347 = document.getElementById('dash-m347-warning');
  if (m347 && isDomestic) {
    m347.style.display = 'none';
  }

  const fiscalWidget = document.getElementById('dash-fiscal-widget');
  if (fiscalWidget) {
    if (isDomestic) {
      fiscalWidget.style.display = 'none';
    } else if (typeof updateFiscalWidget === 'function') {
      updateFiscalWidget();
    }
  }

  const pendingPresBlock = document.getElementById('dash-pending-pres-block');
  if (pendingPresBlock) {
    pendingPresBlock.style.display = isDomestic ? 'none' : 'flex';
  }

  // 2. Adjust Financial Summary labels
  const facturadoEl = document.getElementById('dash-facturado');
  if (facturadoEl && facturadoEl.parentElement) {
    const lbl = facturadoEl.parentElement.querySelector('.stat-label');
    if (lbl) {
      lbl.textContent = isDomestic ? 'Ingresos Cobrados' : 'Facturado (Devengo)';
      lbl.removeAttribute('data-i18n');
    }
  }

  const beneficioEl = document.getElementById('dash-beneficio');
  if (beneficioEl && beneficioEl.parentElement) {
    const lbl = beneficioEl.parentElement.querySelector('.stat-label');
    if (lbl) {
      lbl.textContent = isDomestic ? 'Ahorro Neto' : 'Beneficio Fiscal';
      lbl.removeAttribute('data-i18n');
    }
  }

  // 3. Hucha de Impuestos in Domestic Mode
  const taxBlock = document.getElementById('dash-tax-preview-block');
  if (taxBlock) {
    const descP = document.getElementById('dash-tax-subtitle') || taxBlock.querySelector('p');
    const ivaRow = document.getElementById('dash-tax-iva')?.parentElement;
    if (isDomestic) {
      if (descP) descP.textContent = 'Previsión de cuota de IRPF y retenciones para la Renta anual.';
      if (ivaRow) ivaRow.style.display = 'none';
    } else {
      if (ivaRow) ivaRow.style.display = '';
    }
  }
}

function adaptFABButtons(entityType, isDomestic) {
  // V3 Quick New Menu adaptation
  const quickMenu = document.getElementById('v3-quick-new-menu');
  if (quickMenu) {
    const qPres = quickMenu.querySelector('[data-action="presupuesto"]');
    const qAlb = quickMenu.querySelector('[data-action="albaran"]');
    const qFact = quickMenu.querySelector('[data-action="factura"]');
    const qGasto = quickMenu.querySelector('[data-action="gasto"]');
    if (isDomestic) {
      if (qPres) qPres.style.display = 'none';
      if (qAlb) qAlb.style.display = 'none';
      if (qFact) {
        const lbl = qFact.querySelector('span:last-child');
        if (lbl) lbl.textContent = '+ Ingreso';
      }
      if (qGasto) {
        const lbl = qGasto.querySelector('span:last-child');
        if (lbl) lbl.textContent = '+ Gasto';
      }
    } else {
      if (qPres) qPres.style.display = '';
      if (qAlb) qAlb.style.display = '';
      if (qFact) {
        const lbl = qFact.querySelector('span:last-child');
        if (lbl) lbl.textContent = 'Factura';
      }
      if (qGasto) {
        const lbl = qGasto.querySelector('span:last-child');
        if (lbl) lbl.textContent = 'Gasto';
      }
    }
  }

  const fabPresupuesto = document.querySelector('.v2-fab-presupuesto');
  const fabAlbaran = document.querySelector('.v2-fab-albaran');
  const fabFactura = document.querySelector('.v2-fab-factura');
  const fabGasto = document.querySelector('.v2-fab-gasto');

  if (!fabFactura || !fabGasto) return;

  if (isDomestic) {
    if (fabPresupuesto) {
      fabPresupuesto.style.display = 'none';
    }
    if (fabAlbaran) {
      fabAlbaran.style.display = 'none';
    }
    fabFactura.style.display = '';
    const factIcon = fabFactura.querySelector('.v2-fab-icon');
    const factText = fabFactura.querySelector('span:last-child');
    if (factIcon) factIcon.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-wallet"/></svg>';
    if (factText) factText.textContent = '+ Ingreso';
    fabFactura.setAttribute('onclick', "goToEditor('factura')");

    fabGasto.style.display = '';
    const gastoIcon = fabGasto.querySelector('.v2-fab-icon');
    const gastoText = fabGasto.querySelector('span:last-child');
    if (gastoIcon) gastoIcon.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-arrow-down-right"/></svg>';
    if (gastoText) gastoText.textContent = '+ Gasto';
    fabGasto.setAttribute('onclick', "goToGastos()");
  } else {
    // Autonomo and Sociedad: Flexible 4-action responsive framework (GEMINI.md)
    if (fabPresupuesto) {
      fabPresupuesto.style.display = '';
      const presIcon = fabPresupuesto.querySelector('.v2-fab-icon');
      const presText = fabPresupuesto.querySelector('span:last-child');
      if (presIcon) presIcon.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-file-plus"/></svg>';
      if (presText) presText.textContent = '+ Presupuesto';
      fabPresupuesto.setAttribute('onclick', "goToEditor('presupuesto')");
    }

    if (fabAlbaran) {
      fabAlbaran.style.display = '';
      const albIcon = fabAlbaran.querySelector('.v2-fab-icon');
      const albText = fabAlbaran.querySelector('span:last-child');
      if (albIcon) albIcon.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-clipboard"/></svg>';
      if (albText) albText.textContent = '+ Albarán';
      fabAlbaran.setAttribute('onclick', "goToEditor('albaran')");
    }

    fabFactura.style.display = '';
    const factIcon = fabFactura.querySelector('.v2-fab-icon');
    const factText = fabFactura.querySelector('span:last-child');
    if (factIcon) factIcon.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-receipt"/></svg>';
    if (factText) factText.textContent = '+ Factura';
    fabFactura.setAttribute('onclick', "goToEditor('factura')");

    fabGasto.style.display = '';
    const gastoIcon = fabGasto.querySelector('.v2-fab-icon');
    const gastoText = fabGasto.querySelector('span:last-child');
    if (gastoIcon) gastoIcon.innerHTML = '<svg class="ag-icon ag-icon-sm"><use href="#ag-icon-arrow-down-right"/></svg>';
    if (gastoText) gastoText.textContent = '+ Gasto';
    fabGasto.setAttribute('onclick', "goToGastos()");
  }
}

// Global Exports
window.handleHeaderBack = handleHeaderBack;
window.handleGlobalBack = handleGlobalBack;
window.switchV2Hub = switchV2Hub;
window.switchV2SubTab = switchV2SubTab;
window.initV2HubTabsDragScroll = initV2HubTabsDragScroll;
window.applyProfileUITheme = applyProfileUITheme;
window.adaptNavigationHubs = adaptNavigationHubs;
window.adaptDashboardWidgets = adaptDashboardWidgets;
window.adaptFABButtons = adaptFABButtons;
window.openGastoModal = openGastoModal;
window.closeGastoModal = closeGastoModal;
window.toggleV3QuickNewMenu = toggleV3QuickNewMenu;
window.closeV3QuickNewMenu = closeV3QuickNewMenu;
window.openV3ScanFromQuickMenu = openV3ScanFromQuickMenu;

document.addEventListener('click', (e) => {
  const wrap = document.getElementById('v3-quick-new-wrap');
  const menu = document.getElementById('v3-quick-new-menu');
  if (wrap && menu && !menu.hidden && !wrap.contains(e.target)) {
    closeV3QuickNewMenu();
  }
});

// Initialize V2 on page load
window.addEventListener('DOMContentLoaded', () => {
  console.log('⚡ AUTOGEST V2 Modern Hub Architecture & Universal Back Controller Initialized');
  initV2HubTabsDragScroll();
  if (typeof applyProfileUITheme === 'function') {
    applyProfileUITheme();
  }
  switchV2Hub('hub-inicio', null, false);
});

// Also initialize immediately in case DOM is already parsed
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  initV2HubTabsDragScroll();
  if (typeof applyProfileUITheme === 'function') {
    applyProfileUITheme();
  }
}

// Controlador Universal de Resiliencia de Foco en Campos Editables (Mitigación Chromium / Transiciones de DOM)
function handleUniversalInputFocus(e) {
  const target = e && e.target;
  if (!target || typeof target.closest !== 'function') return;
  const editable = target.closest('input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="range"]):not([type="color"]), textarea, [contenteditable="true"]');
  if (editable && !editable.disabled && !editable.readOnly) {
    if (document.activeElement !== editable) {
      try {
        editable.focus();
      } catch (err) {}
    }
  }
}
document.addEventListener('click', handleUniversalInputFocus, true);
window.handleUniversalInputFocus = handleUniversalInputFocus;

