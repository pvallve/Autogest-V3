(function (window, document) {
  'use strict';

  const STORAGE_KEY = 'autogest_reduced_motion';
  const HUB_ORDER = [
    'hub-inicio',
    'hub-ventas',
    'hub-gastos',
    'hub-crm',
    'hub-fiscal',
    'hub-ajustes'
  ];
  const EDITOR_TAB_ORDER = [
    'tab-datos',
    'tab-partidas',
    'tab-opciones',
    'tab-resumen'
  ];

  const INDICATOR_TARGETS = [
    { selector: '.v2-hub-tabs-bar', active: '.v2-hub-tab.active', variant: 'pill' },
    { selector: '#view-hub-ajustes .config-tabs.v3-underline-tabs', active: '.config-tab.active', variant: 'underline' },
    { selector: '.v2-bottom-nav', active: '.v2-nav-btn.active', variant: 'pill' },
    { selector: '#view-editor .bottom-nav', active: '.nav-item.active', variant: 'pill' },
    { selector: '.pls-mode-toggle', active: '.pls-mode-btn.active', variant: 'pill', extraClass: 'v3-tab-indicator--solid' },
    { selector: '.dashboard-period-selector', active: '.v3-period-btn.active', variant: 'pill', extraClass: 'v3-tab-indicator--segment' }
  ];

  const KPI_IDS = [
    'dash-hucha-disponible',
    'dash-facturado',
    'dash-gastos',
    'dash-beneficio',
    'dash-liquidez',
    'dash-tax-total',
    'dash-tax-iva',
    'dash-tax-irpf',
    'dash-caja-empresa',
    'dash-caja-personal'
  ];
  const MAX_FLIP_ITEMS = 40;
  const HOVER_ACTION_LABELS = [
    { selector: '#btn-ayudas', label: 'Ayudas' },
    { selector: '#btn-privacy', label: 'Privacidad' },
    { selector: '#btn-exit-profile', label: 'Empresas' }
  ];
  const MAGNETIC_SELECTOR = '#btn-v3-quick-new, #floating-help-btn, .btn-add-partida, .btn-save, .btn-fact, .btn-pres';
  const SPOTLIGHT_SELECTOR = '.v3-hero-card, .hucha-fiscal-card, #dash-fiscal-widget, .v3-kpi-item, .cfg-theme-swatch';

  const activeAnimations = typeof WeakMap === 'function' ? new WeakMap() : null;
  const activeCountUps = typeof WeakMap === 'function' ? new WeakMap() : null;
  const partidaObjectKeys = typeof WeakMap === 'function' ? new WeakMap() : null;
  let partidaKeySeq = 1;
  const lastKpiNumbers = {};
  let lastHubId = 'hub-inicio';
  const lastSubTabByHub = {};
  let lastEditorTabId = 'tab-datos';
  let lastConfigTab = 'empresa';
  let insideHubSwitch = false;
  let menuAnimToken = 0;
  let menuAnimInstance = null;
  let menuAnimClosing = false;
  let lastOriginRect = null;
  let lastOriginTime = 0;
  let pointerMoveRaf = 0;
  let lastPointerEvent = null;
  let activeMagneticEl = null;
  let activeSpotlightEl = null;
  let pendingUndo = null;
  let toastAnimToken = 0;
  let toastAnimInstance = null;
  let popoverAnimToken = 0;
  let popoverAnimInstance = null;
  let popoverAnchorEl = null;
  let popoverClosing = false;
  let resizeRaf = 0;
  let resizeObserver = null;
  let initialized = false;
  let mqlReduced = null;
  let mqlFinePointer = null;

  function safeGetStorage(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function safeSetStorage(key, val) {
    try {
      if (!window.localStorage) return;
      if (val === null || val === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, String(val));
      }
    } catch (e) {}
  }

  function isReducedMotion() {
    const stored = safeGetStorage(STORAGE_KEY);
    if (stored === 'true') return true;
    if (stored === 'false') return false;
    if (!mqlReduced && typeof window.matchMedia === 'function') {
      mqlReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    }
    return Boolean(mqlReduced && mqlReduced.matches);
  }

  function syncReducedMotionUI() {
    if (!document.body) return;
    const stored = safeGetStorage(STORAGE_KEY);
    const reduced = isReducedMotion();
    document.body.classList.toggle('reduced-motion', reduced);
    document.body.classList.toggle('force-motion', stored === 'false');

    const btn = document.getElementById('cfg-reduced-motion');
    const label = document.getElementById('settings-reduced-motion-label');
    if (btn) {
      btn.setAttribute('aria-pressed', reduced ? 'true' : 'false');
      if (btn.type === 'checkbox') {
        btn.checked = reduced;
      }
    }
    if (label) {
      label.textContent = reduced ? 'Activado' : 'Desactivado';
    }
  }

  function setReducedMotion(enabled) {
    if (enabled === null || enabled === undefined) {
      safeSetStorage(STORAGE_KEY, null);
    } else {
      safeSetStorage(STORAGE_KEY, enabled ? 'true' : 'false');
    }
    syncReducedMotionUI();
    return isReducedMotion();
  }

  function toggleReducedMotion() {
    return setReducedMotion(!isReducedMotion());
  }

  function computeDirection(orderedIds, prevId, nextId) {
    if (!Array.isArray(orderedIds) || !prevId || !nextId || prevId === nextId) return 0;
    const prevIdx = orderedIds.indexOf(prevId);
    const nextIdx = orderedIds.indexOf(nextId);
    if (prevIdx === -1 || nextIdx === -1 || prevIdx === nextIdx) return 0;
    return nextIdx > prevIdx ? 1 : -1;
  }

  function cancelElementAnimation(el) {
    if (!activeAnimations || !el) return;
    const prev = activeAnimations.get(el);
    if (prev && typeof prev.cancel === 'function') {
      try { prev.cancel(); } catch (e) {}
    }
    activeAnimations.delete(el);
  }

  function animateDirectionalEnter(el, direction) {
    if (!el) return null;
    cancelElementAnimation(el);
    if (isReducedMotion() || typeof el.animate !== 'function') {
      return null;
    }

    const offset = direction === 0 ? 0 : (direction > 0 ? 16 : -16);
    const keyframes = offset
      ? [
          { opacity: 0.72, transform: 'translate3d(' + offset + 'px, 0, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ]
      : [
          { opacity: 0.8, transform: 'translate3d(0, 4px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ];

    try {
      const anim = el.animate(keyframes, {
        duration: 195,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
      });
      if (activeAnimations) {
        activeAnimations.set(el, anim);
        const cleanup = () => {
          if (activeAnimations.get(el) === anim) {
            activeAnimations.delete(el);
          }
        };
        anim.onfinish = cleanup;
        anim.oncancel = cleanup;
      }
      return anim;
    } catch (e) {
      return null;
    }
  }

  function triggerIconPop(btnSelector) {
    if (isReducedMotion()) return;
    const btn = document.querySelector(btnSelector);
    if (!btn) return;
    const svg = btn.querySelector('svg') || btn;
    svg.classList.remove('v3-icon-pop');
    void svg.offsetWidth;
    svg.classList.add('v3-icon-pop');
    window.setTimeout(() => {
      svg.classList.remove('v3-icon-pop');
    }, 240);
  }

  function getOrCreateIndicator(container, cfg) {
    let ind = null;
    for (let i = 0; i < container.children.length; i++) {
      const child = container.children[i];
      if (child.classList && child.classList.contains('v3-tab-indicator')) {
        ind = child;
        break;
      }
    }
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 'v3-tab-indicator v3-tab-indicator--' + cfg.variant + (cfg.extraClass ? ' ' + cfg.extraClass : '');
      ind.setAttribute('aria-hidden', 'true');
      container.insertBefore(ind, container.firstChild);
    }
    return ind;
  }

  function syncTabIndicator(container, activeSelector, variant, options) {
    if (!container) return false;
    const opts = options || {};
    const cfg = {
      variant: variant || 'pill',
      extraClass: opts.extraClass || ''
    };
    const activeEl = container.querySelector(activeSelector);

    if (container.offsetWidth <= 0 || container.offsetHeight <= 0 || !activeEl || activeEl.offsetWidth <= 0 || activeEl.offsetHeight <= 0) {
      return false;
    }

    container.classList.add('v3-ind-host');
    const ind = getOrCreateIndicator(container, cfg);

    // Coordinate relative to container's padding/scroll space
    let left;
    let top;
    const width = activeEl.offsetWidth;
    const height = activeEl.offsetHeight;

    if (activeEl.offsetParent === container) {
      left = activeEl.offsetLeft;
      top = activeEl.offsetTop;
    } else {
      const cRect = container.getBoundingClientRect();
      const aRect = activeEl.getBoundingClientRect();
      left = (aRect.left - cRect.left - (container.clientLeft || 0)) + (container.scrollLeft || 0);
      top = (aRect.top - cRect.top - (container.clientTop || 0)) + (container.scrollTop || 0);
    }

    const firstPaint = !ind.dataset.positioned;
    const disableAnim = Boolean(opts.instant || firstPaint || isReducedMotion());
    if (disableAnim) {
      ind.classList.add('no-anim');
    }

    if (cfg.variant === 'underline') {
      const y = top + height - 2.5;
      ind.style.width = width + 'px';
      ind.style.height = '2.5px';
      ind.style.transform = 'translate3d(' + Math.round(left) + 'px, ' + Math.round(y) + 'px, 0)';
    } else {
      ind.style.width = width + 'px';
      ind.style.height = height + 'px';
      ind.style.transform = 'translate3d(' + Math.round(left) + 'px, ' + Math.round(top) + 'px, 0)';
    }

    ind.classList.add('is-visible');
    container.classList.add('v3-ind-ready');
    ind.dataset.positioned = '1';

    if (disableAnim && !isReducedMotion()) {
      void ind.offsetWidth;
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => {
          ind.classList.remove('no-anim');
        });
      } else {
        ind.classList.remove('no-anim');
      }
    }
    return true;
  }

  function syncAllTabIndicators(instant) {
    if (!document.body) return;
    INDICATOR_TARGETS.forEach(target => {
      const nodes = document.querySelectorAll(target.selector);
      nodes.forEach(container => {
        syncTabIndicator(container, target.active, target.variant, {
          instant: Boolean(instant),
          extraClass: target.extraClass || ''
        });
      });
    });
  }

  function scheduleIndicatorSync(instant) {
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => syncAllTabIndicators(instant));
    } else {
      syncAllTabIndicators(instant);
    }
  }

  function getVisibleSubTabOrder(hubId) {
    const bar = document.querySelector('#view-' + hubId + ' .v2-hub-tabs-bar');
    if (!bar) return [];
    const list = [];
    bar.querySelectorAll('.v2-hub-tab[data-subtab]').forEach(btn => {
      if (btn.style.display !== 'none') {
        list.push(btn.getAttribute('data-subtab'));
      }
    });
    return list;
  }

  function getVisibleConfigTabOrder() {
    const bar = document.querySelector('#view-hub-ajustes .config-tabs');
    if (!bar) return [];
    const list = [];
    bar.querySelectorAll('.config-tab').forEach(btn => {
      if (btn.style.display !== 'none') {
        const oc = btn.getAttribute('onclick') || '';
        const match = oc.match(/switchConfigTab\(['"]([^'"]+)['"]\)/);
        if (match && match[1]) list.push(match[1]);
      }
    });
    return list;
  }

  function wrapNavigationHooks() {
    // 1. switchV2Hub
    if (typeof window.switchV2Hub === 'function' && !window.switchV2Hub.__v3MotionWrapped) {
      const origSwitchV2Hub = window.switchV2Hub;
      const wrappedSwitchV2Hub = function (hubId, targetSubTab, pushHistory) {
        const prevHub = lastHubId;
        const dir = computeDirection(HUB_ORDER, lastHubId, hubId);
        const changed = hubId !== lastHubId;
        lastHubId = hubId;

        closeSelectPopover(true);
        if (prevHub === 'hub-inicio' && hubId !== 'hub-inicio' && typeof window.resetDashPeriodToCurrent === 'function') {
          window.resetDashPeriodToCurrent(true);
        }

        insideHubSwitch = true;
        let res;
        try {
          res = origSwitchV2Hub.apply(this, arguments);
        } finally {
          insideHubSwitch = false;
        }

        if (changed) {
          const targetView = document.getElementById('view-' + hubId);
          animateDirectionalEnter(targetView, dir);
        }
        scheduleIndicatorSync(false);
        return res;
      };
      wrappedSwitchV2Hub.__v3MotionWrapped = true;
      window.switchV2Hub = wrappedSwitchV2Hub;
    }

    // 2. switchV2SubTab
    if (typeof window.switchV2SubTab === 'function' && !window.switchV2SubTab.__v3MotionWrapped) {
      const origSwitchV2SubTab = window.switchV2SubTab;
      const wrappedSwitchV2SubTab = function (hubId, subTabId) {
        const prevSub = lastSubTabByHub[hubId];
        const order = getVisibleSubTabOrder(hubId);
        const dir = computeDirection(order, prevSub, subTabId);
        const changed = Boolean(prevSub && prevSub !== subTabId);
        lastSubTabByHub[hubId] = subTabId;

        const res = origSwitchV2SubTab.apply(this, arguments);

        if (!insideHubSwitch && changed) {
          const pane = document.getElementById('v2-subpane-' + subTabId);
          animateDirectionalEnter(pane, dir);
        }
        scheduleIndicatorSync(false);
        return res;
      };
      wrappedSwitchV2SubTab.__v3MotionWrapped = true;
      window.switchV2SubTab = wrappedSwitchV2SubTab;
    }

    // 3. switchTab (Editor bottom tabs)
    if (typeof window.switchTab === 'function' && !window.switchTab.__v3MotionWrapped) {
      const origSwitchTab = window.switchTab;
      const wrappedSwitchTab = function (tabId, btnElement) {
        const dir = computeDirection(EDITOR_TAB_ORDER, lastEditorTabId, tabId);
        const changed = tabId !== lastEditorTabId;
        lastEditorTabId = tabId;

        const res = origSwitchTab.apply(this, arguments);

        if (changed) {
          const pane = document.getElementById(tabId);
          animateDirectionalEnter(pane, dir);
        }
        scheduleIndicatorSync(false);
        return res;
      };
      wrappedSwitchTab.__v3MotionWrapped = true;
      window.switchTab = wrappedSwitchTab;
    }

    // 4. switchConfigTab (Ajustes underline bar + sections)
    if (typeof window.switchConfigTab === 'function' && !window.switchConfigTab.__v3MotionWrapped) {
      const origSwitchConfigTab = window.switchConfigTab;
      const wrappedSwitchConfigTab = function (tabName) {
        const order = getVisibleConfigTabOrder();
        const dir = computeDirection(order, lastConfigTab, tabName);
        const changed = Boolean(lastConfigTab && lastConfigTab !== tabName);
        lastConfigTab = tabName;

        const res = origSwitchConfigTab.apply(this, arguments);

        if (changed && !insideHubSwitch) {
          if (tabName === 'wikia') {
            animateDirectionalEnter(document.getElementById('v2-subpane-ajustes-wikia'), dir);
          } else {
            document.querySelectorAll('.cfg-group-' + tabName).forEach(group => {
              if (group.style.display !== 'none') {
                animateDirectionalEnter(group, dir);
              }
            });
          }
        }
        scheduleIndicatorSync(false);
        return res;
      };
      wrappedSwitchConfigTab.__v3MotionWrapped = true;
      window.switchConfigTab = wrappedSwitchConfigTab;
    }

    // 5. setPartidasSumMode (sync pill indicator on toggle)
    if (typeof window.setPartidasSumMode === 'function' && !window.setPartidasSumMode.__v3MotionWrapped) {
      const origSetSumMode = window.setPartidasSumMode;
      const wrappedSetSumMode = function () {
        const res = origSetSumMode.apply(this, arguments);
        scheduleIndicatorSync(false);
        return res;
      };
      wrappedSetSumMode.__v3MotionWrapped = true;
      window.setPartidasSumMode = wrappedSetSumMode;
    }

    // 6. toggleV3QuickNewMenu (#12 interruptible popover open/close)
    if (typeof window.toggleV3QuickNewMenu === 'function' && !window.toggleV3QuickNewMenu.__v3MotionWrapped) {
      const origToggleMenu = window.toggleV3QuickNewMenu;
      const wrappedToggleMenu = function (forceState) {
        const btn = document.getElementById('btn-v3-quick-new');
        const menu = document.getElementById('v3-quick-new-menu');
        if (!btn || !menu) {
          return origToggleMenu.apply(this, arguments);
        }

        const isCurrentlyOpen = !menu.hidden && !menuAnimClosing;
        const shouldOpen = typeof forceState === 'boolean' ? forceState : !isCurrentlyOpen;
        menuAnimToken += 1;
        const token = menuAnimToken;

        let fromOpacity = 0;
        let fromTransform = 'translate3d(0, -6px, 0) scale(0.97)';
        if (menuAnimInstance && !menu.hidden) {
          try {
            const cs = window.getComputedStyle(menu);
            if (cs) {
              const op = parseFloat(cs.opacity);
              if (!isNaN(op)) fromOpacity = op;
              if (cs.transform && cs.transform !== 'none') fromTransform = cs.transform;
            }
          } catch (e) {}
        }

        if (menuAnimInstance && typeof menuAnimInstance.cancel === 'function') {
          try { menuAnimInstance.cancel(); } catch (e) {}
          menuAnimInstance = null;
        }

        if (shouldOpen) {
          menuAnimClosing = false;
          const res = origToggleMenu.call(this, true);
          if (!isReducedMotion() && typeof menu.animate === 'function') {
            try {
              const anim = menu.animate(
                [
                  { opacity: fromOpacity, transform: fromTransform },
                  { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
                ],
                { duration: 165, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
              );
              menuAnimInstance = anim;
              anim.onfinish = () => {
                if (menuAnimInstance === anim) menuAnimInstance = null;
              };
              anim.oncancel = () => {
                if (menuAnimInstance === anim) menuAnimInstance = null;
              };
            } catch (e) {}
          }
          return res;
        }

        // Closing path
        if (menu.hidden || isReducedMotion() || typeof menu.animate !== 'function') {
          menuAnimClosing = false;
          return origToggleMenu.call(this, false);
        }

        menuAnimClosing = true;
        btn.setAttribute('aria-expanded', 'false');
        try {
          const anim = menu.animate(
            [
              { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              { opacity: 0, transform: 'translate3d(0, -5px, 0) scale(0.97)' }
            ],
            { duration: 120, easing: 'cubic-bezier(0.4, 0, 1, 1)' }
          );
          menuAnimInstance = anim;
          anim.onfinish = () => {
            if (menuAnimInstance === anim) menuAnimInstance = null;
            if (token === menuAnimToken) {
              menuAnimClosing = false;
              origToggleMenu.call(this, false);
            }
          };
          anim.oncancel = () => {
            if (menuAnimInstance === anim) menuAnimInstance = null;
            if (token === menuAnimToken) menuAnimClosing = false;
          };
        } catch (e) {
          menuAnimClosing = false;
          return origToggleMenu.call(this, false);
        }
        return undefined;
      };
      wrappedToggleMenu.__v3MotionWrapped = true;
      window.toggleV3QuickNewMenu = wrappedToggleMenu;
    }

    // 7. togglePrivacyMode & toggleDarkMode (#7 state-morph icon pop)
    if (typeof window.togglePrivacyMode === 'function' && !window.togglePrivacyMode.__v3MotionWrapped) {
      const origTogglePrivacy = window.togglePrivacyMode;
      const wrappedPrivacy = function () {
        const res = origTogglePrivacy.apply(this, arguments);
        triggerIconPop('#btn-privacy');
        return res;
      };
      wrappedPrivacy.__v3MotionWrapped = true;
      window.togglePrivacyMode = wrappedPrivacy;
    }

    if (typeof window.toggleDarkMode === 'function' && !window.toggleDarkMode.__v3MotionWrapped) {
      const origToggleDark = window.toggleDarkMode;
      const wrappedDark = function () {
        const res = origToggleDark.apply(this, arguments);
        triggerIconPop('#btn-settings-dark-mode');
        scheduleIndicatorSync(true);
        return res;
      };
      wrappedDark.__v3MotionWrapped = true;
      window.toggleDarkMode = wrappedDark;
    }

    wrapPhaseBHooks();
    wrapPhaseCHooks();
  }

  // ------------------------------------------------------------------------
  // PHASE B: #3 COUNT-UP NUMBERS
  // ------------------------------------------------------------------------
  function parseLocalizedNumber(text) {
    if (typeof text !== 'string') return null;
    const raw = text.trim();
    if (!raw || raw.indexOf('*') !== -1) return null;
    const match = raw.match(/^([^0-9\-+]*)(-?\d{1,3}(?:\.\d{3})*(?:,\d+)?|-?\d+(?:,\d+)?)(.*)$/);
    if (!match) return null;
    const prefix = match[1] || '';
    const numStr = match[2];
    const suffix = match[3] || '';
    const commaIdx = numStr.indexOf(',');
    const decimals = commaIdx >= 0 ? (numStr.length - commaIdx - 1) : 0;
    const hasThousands = numStr.indexOf('.') !== -1;
    const normalized = numStr.replace(/\./g, '').replace(',', '.');
    const num = parseFloat(normalized);
    if (!Number.isFinite(num)) return null;
    return { num, decimals, prefix, suffix, hasThousands };
  }

  function formatNumberLike(value, meta) {
    if (!meta || !Number.isFinite(value)) return String(value);
    const decimals = meta.decimals || 0;
    const absFixed = Math.abs(value).toFixed(decimals);
    const parts = absFixed.split('.');
    let intPart = parts[0];
    const decPart = parts[1];
    if (meta.hasThousands || intPart.length > 3) {
      intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    const isZeroText = /^0+$/.test(parts[0]) && (!decPart || /^0+$/.test(decPart));
    const sign = value < 0 && !isZeroText ? '-' : '';
    const body = decimals > 0 ? (intPart + ',' + decPart) : intPart;
    return (meta.prefix || '') + sign + body + (meta.suffix || '');
  }

  function animateNumber(el, fromVal, toVal, finalText, durationMs) {
    if (!el) return false;
    if (activeCountUps) {
      const prevRaf = activeCountUps.get(el);
      if (prevRaf && typeof window.cancelAnimationFrame === 'function') {
        try { window.cancelAnimationFrame(prevRaf); } catch (e) {}
      }
      activeCountUps.delete(el);
    }

    el.dataset.v3TargetValue = finalText;
    const dur = typeof durationMs === 'number' ? durationMs : 340;
    if (
      isReducedMotion() ||
      typeof window.requestAnimationFrame !== 'function' ||
      typeof fromVal !== 'number' ||
      typeof toVal !== 'number' ||
      !Number.isFinite(fromVal) ||
      !Number.isFinite(toVal) ||
      Math.abs(toVal - fromVal) < 0.01
    ) {
      el.textContent = finalText;
      return false;
    }

    const meta = parseLocalizedNumber(finalText);
    if (!meta) {
      el.textContent = finalText;
      return false;
    }

    const start = (window.performance && typeof window.performance.now === 'function')
      ? window.performance.now()
      : Date.now();

    function step(now) {
      if (el.dataset.v3TargetValue !== finalText) return;
      const elapsed = Math.max(0, (now || Date.now()) - start);
      const p = dur > 0 ? Math.min(1, elapsed / dur) : 1;
      if (p >= 1 || isReducedMotion()) {
        el.textContent = finalText;
        if (activeCountUps) activeCountUps.delete(el);
        return;
      }
      const eased = 1 - Math.pow(1 - p, 4);
      const cur = fromVal + (toVal - fromVal) * eased;
      el.textContent = formatNumberLike(cur, meta);
      const nextId = window.requestAnimationFrame(step);
      if (activeCountUps) activeCountUps.set(el, nextId);
    }

    const firstId = window.requestAnimationFrame(step);
    if (activeCountUps) activeCountUps.set(el, firstId);
    return true;
  }

  function captureKpiSnapshot() {
    const snap = {};
    KPI_IDS.forEach(id => {
      if (typeof lastKpiNumbers[id] === 'number') {
        snap[id] = lastKpiNumbers[id];
        return;
      }
      const el = document.getElementById(id);
      if (!el) return;
      const parsed = parseLocalizedNumber(el.textContent);
      snap[id] = parsed ? parsed.num : 0;
    });
    return snap;
  }

  function runDashboardCountUp(prevSnap) {
    const privacyActive = document.body && document.body.classList.contains('privacy-mode');
    KPI_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const nextText = el.textContent;
      const parsed = parseLocalizedNumber(nextText);
      if (!parsed) return;
      const prevVal = typeof prevSnap[id] === 'number' ? prevSnap[id] : 0;
      lastKpiNumbers[id] = parsed.num;
      if (!privacyActive && !isReducedMotion() && el.offsetWidth > 0 && Math.abs(parsed.num - prevVal) >= 0.01) {
        animateNumber(el, prevVal, parsed.num, nextText, 340);
      }
    });
  }

  // ------------------------------------------------------------------------
  // PHASE B: #4 EXPANDING CARDS & MODALS FROM ORIGIN
  // ------------------------------------------------------------------------
  function clampVal(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function recordInteractionOrigin(e) {
    if (!e || !e.target || typeof e.target.closest !== 'function') return;
    const trigger = e.target.closest('button, a, .clickable, .v3-kpi-item, .ag-card, [onclick]');
    const node = trigger || e.target;
    if (node && typeof node.getBoundingClientRect === 'function') {
      const rect = node.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        lastOriginRect = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height
        };
        lastOriginTime = Date.now();
      }
    }
  }

  function getRecentOriginRect() {
    if (!lastOriginRect || (Date.now() - lastOriginTime) > 600) return null;
    return lastOriginRect;
  }

  function animateModalFromOrigin(dialogEl, originRect) {
    if (!dialogEl) return null;
    cancelElementAnimation(dialogEl);
    if (isReducedMotion() || typeof dialogEl.animate !== 'function') {
      return null;
    }

    const srcRect = originRect || getRecentOriginRect();
    let dx = 0;
    let dy = 14;
    if (srcRect && typeof dialogEl.getBoundingClientRect === 'function') {
      const dst = dialogEl.getBoundingClientRect();
      if (dst.width > 0 && dst.height > 0) {
        const srcCx = srcRect.left + srcRect.width / 2;
        const srcCy = srcRect.top + srcRect.height / 2;
        const dstCx = dst.left + dst.width / 2;
        const dstCy = dst.top + dst.height / 2;
        dx = clampVal(Math.round((srcCx - dstCx) * 0.14), -48, 48);
        dy = clampVal(Math.round((srcCy - dstCy) * 0.14), -36, 36);
      }
    }

    try {
      const anim = dialogEl.animate(
        [
          { opacity: 0.35, transform: 'translate3d(' + dx + 'px, ' + dy + 'px, 0) scale(0.94)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
        ],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
      if (activeAnimations) {
        activeAnimations.set(dialogEl, anim);
        const cleanup = () => {
          if (activeAnimations.get(dialogEl) === anim) activeAnimations.delete(dialogEl);
        };
        anim.onfinish = cleanup;
        anim.oncancel = cleanup;
      }
      return anim;
    } catch (e) {
      return null;
    }
  }

  function animateExpandReveal(panelEl) {
    if (!panelEl) return null;
    cancelElementAnimation(panelEl);
    if (isReducedMotion() || typeof panelEl.animate !== 'function') {
      return null;
    }
    try {
      const anim = panelEl.animate(
        [
          { opacity: 0.45, transform: 'translate3d(0, -6px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ],
        { duration: 175, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
      if (activeAnimations) {
        activeAnimations.set(panelEl, anim);
        const cleanup = () => {
          if (activeAnimations.get(panelEl) === anim) activeAnimations.delete(panelEl);
        };
        anim.onfinish = cleanup;
        anim.oncancel = cleanup;
      }
      return anim;
    } catch (e) {
      return null;
    }
  }

  // ------------------------------------------------------------------------
  // PHASE B: #8 HOVER-EXPANDING ACTION LABELS
  // ------------------------------------------------------------------------
  function initHoverExpandButtons() {
    HOVER_ACTION_LABELS.forEach(item => {
      const btn = document.querySelector(item.selector);
      if (!btn || btn.querySelector('.v3-hover-label')) return;
      btn.classList.add('v3-hover-expand-btn');
      const span = document.createElement('span');
      span.className = 'v3-hover-label';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = item.label;
      btn.appendChild(span);
    });
  }

  // ------------------------------------------------------------------------
  // PHASE B: #10 FLIP ANIMATED SORTING & FILTERING
  // ------------------------------------------------------------------------
  function defaultItemKey(el, idx) {
    if (!el || typeof el.getAttribute !== 'function') return 'idx:' + idx;
    const direct =
      el.getAttribute('data-doc-id') ||
      el.getAttribute('data-id') ||
      el.getAttribute('data-gasto-id') ||
      el.getAttribute('data-client-id');
    if (direct) return 'id:' + direct;
    const inner = el.querySelector && el.querySelector('[data-id]');
    if (inner) {
      const nested = inner.getAttribute('data-id');
      if (nested) return 'nid:' + nested;
    }
    const ocEl = el.hasAttribute('onclick') ? el : (el.querySelector && el.querySelector('[onclick]'));
    if (ocEl) {
      const oc = ocEl.getAttribute('onclick') || '';
      const m = oc.match(/\((\d+)/);
      if (m && m[1]) return 'oc:' + m[1];
    }
    const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48);
    return txt ? ('txt:' + txt) : ('idx:' + idx);
  }

  function collectFlipElements(container, itemSelector) {
    if (!container) return [];
    const list = itemSelector && itemSelector !== ':scope > *'
      ? Array.from(container.querySelectorAll(itemSelector))
      : Array.from(container.children || []);
    return list.slice(0, MAX_FLIP_ITEMS);
  }

  function captureFlipRects(container, itemSelector, getKey) {
    const map = new Map();
    if (!container || container.offsetWidth <= 0 || isReducedMotion()) return map;
    const keyFn = typeof getKey === 'function' ? getKey : defaultItemKey;
    const els = collectFlipElements(container, itemSelector);
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (!el || el.offsetWidth <= 0 || el.offsetHeight <= 0) continue;
      const key = String(keyFn(el, i));
      if (!map.has(key)) {
        map.set(key, el.getBoundingClientRect());
      }
    }
    return map;
  }

  function playFlipRects(container, itemSelector, getKey, firstMap) {
    if (!container || !firstMap || firstMap.size === 0 || isReducedMotion() || container.offsetWidth <= 0) {
      return 0;
    }
    const keyFn = typeof getKey === 'function' ? getKey : defaultItemKey;
    const els = collectFlipElements(container, itemSelector);
    let moved = 0;
    let entered = 0;

    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (!el || typeof el.animate !== 'function' || el.offsetWidth <= 0 || el.offsetHeight <= 0) continue;
      const key = String(keyFn(el, i));
      const first = firstMap.get(key);
      if (first) {
        const last = el.getBoundingClientRect();
        const dx = first.left - last.left;
        const dy = first.top - last.top;
        if ((Math.abs(dx) > 1 || Math.abs(dy) > 1) && Math.abs(dx) < 600 && Math.abs(dy) < 600) {
          cancelElementAnimation(el);
          try {
            const anim = el.animate(
              [
                { transform: 'translate3d(' + Math.round(dx) + 'px, ' + Math.round(dy) + 'px, 0)' },
                { transform: 'translate3d(0, 0, 0)' }
              ],
              { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            );
            if (activeAnimations) {
              activeAnimations.set(el, anim);
              const cleanup = () => {
                if (activeAnimations.get(el) === anim) activeAnimations.delete(el);
              };
              anim.onfinish = cleanup;
              anim.oncancel = cleanup;
            }
            moved += 1;
          } catch (e) {}
        }
      } else if (entered < 10) {
        cancelElementAnimation(el);
        try {
          const anim = el.animate(
            [
              { opacity: 0.35, transform: 'translate3d(0, 6px, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' }
            ],
            { duration: 170, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
          if (activeAnimations) {
            activeAnimations.set(el, anim);
            const cleanup = () => {
              if (activeAnimations.get(el) === anim) activeAnimations.delete(el);
            };
            anim.onfinish = cleanup;
            anim.oncancel = cleanup;
          }
          entered += 1;
        } catch (e) {}
      }
    }
    return moved;
  }

  function scheduleModalOriginAnim(modalSelector, dialogSelector, originRect) {
    const run = () => {
      const modal = document.querySelector(modalSelector);
      if (!modal) return;
      const isVisible = modal.classList.contains('active') || (modal.style.display && modal.style.display !== 'none');
      if (!isVisible) return;
      const dialog = modal.querySelector(dialogSelector) || modal.firstElementChild;
      if (dialog) animateModalFromOrigin(dialog, originRect);
    };
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(run);
    } else {
      run();
    }
  }

  function wrapPhaseBHooks() {
    // #3 Count-Up on updateDashboard
    if (typeof window.updateDashboard === 'function' && !window.updateDashboard.__v3MotionWrapped) {
      const origUpdateDash = window.updateDashboard;
      const wrappedUpdateDash = function () {
        const snap = captureKpiSnapshot();
        const res = origUpdateDash.apply(this, arguments);
        if (res && typeof res.then === 'function') {
          return res.then(val => {
            runDashboardCountUp(snap);
            return val;
          });
        }
        runDashboardCountUp(snap);
        return res;
      };
      wrappedUpdateDash.__v3MotionWrapped = true;
      window.updateDashboard = wrappedUpdateDash;
    }

    // #4 Modals from origin
    if (typeof window.openGastoModal === 'function' && !window.openGastoModal.__v3MotionWrapped) {
      const origOpenGasto = window.openGastoModal;
      const wrappedOpenGasto = function () {
        const origin = getRecentOriginRect();
        const res = origOpenGasto.apply(this, arguments);
        scheduleModalOriginAnim('#modal-gasto-editor', '.v3-sheet-dialog', origin);
        return res;
      };
      wrappedOpenGasto.__v3MotionWrapped = true;
      window.openGastoModal = wrappedOpenGasto;
    }

    if (typeof window.openCrmProfile === 'function' && !window.openCrmProfile.__v3MotionWrapped) {
      const origOpenCrm = window.openCrmProfile;
      const wrappedOpenCrm = function () {
        const origin = getRecentOriginRect();
        const res = origOpenCrm.apply(this, arguments);
        const sel = '.crm-profile-modal-box, .disclaimer-modal-content';
        if (res && typeof res.then === 'function') {
          return res.then(val => {
            scheduleModalOriginAnim('#modal-crm-profile', sel, origin);
            return val;
          });
        }
        scheduleModalOriginAnim('#modal-crm-profile', sel, origin);
        return res;
      };
      wrappedOpenCrm.__v3MotionWrapped = true;
      window.openCrmProfile = wrappedOpenCrm;
    }

    if (typeof window.openCrmEditGastoModal === 'function' && !window.openCrmEditGastoModal.__v3MotionWrapped) {
      const origOpenEditGasto = window.openCrmEditGastoModal;
      const wrappedOpenEditGasto = function () {
        const origin = getRecentOriginRect();
        const res = origOpenEditGasto.apply(this, arguments);
        if (res && typeof res.then === 'function') {
          return res.then(val => {
            scheduleModalOriginAnim('#modal-crm-edit-gasto', '.disclaimer-modal-content', origin);
            return val;
          });
        }
        scheduleModalOriginAnim('#modal-crm-edit-gasto', '.disclaimer-modal-content', origin);
        return res;
      };
      wrappedOpenEditGasto.__v3MotionWrapped = true;
      window.openCrmEditGastoModal = wrappedOpenEditGasto;
    }

    if (typeof window.openCalendarioFiscalModal === 'function' && !window.openCalendarioFiscalModal.__v3MotionWrapped) {
      const origOpenCal = window.openCalendarioFiscalModal;
      const wrappedOpenCal = function () {
        const origin = getRecentOriginRect();
        const res = origOpenCal.apply(this, arguments);
        scheduleModalOriginAnim('#modal-calendario-fiscal', '.help-modal-content, .disclaimer-modal-content', origin);
        return res;
      };
      wrappedOpenCal.__v3MotionWrapped = true;
      window.openCalendarioFiscalModal = wrappedOpenCal;
    }

    if (typeof window.openAyudasModal === 'function' && !window.openAyudasModal.__v3MotionWrapped) {
      const origOpenAyudas = window.openAyudasModal;
      const wrappedOpenAyudas = function () {
        const origin = getRecentOriginRect();
        const res = origOpenAyudas.apply(this, arguments);
        if (res && typeof res.then === 'function') {
          return res.then(val => {
            scheduleModalOriginAnim('#modal-ayudas', '.disclaimer-modal-content', origin);
            return val;
          });
        }
        scheduleModalOriginAnim('#modal-ayudas', '.disclaimer-modal-content', origin);
        return res;
      };
      wrappedOpenAyudas.__v3MotionWrapped = true;
      window.openAyudasModal = wrappedOpenAyudas;
    }

    // #4 Expand reveal panels
    if (typeof window.toggleToolbarFilters === 'function' && !window.toggleToolbarFilters.__v3MotionWrapped) {
      const origToggleFilters = window.toggleToolbarFilters;
      const wrappedToggleFilters = function (scope) {
        const res = origToggleFilters.apply(this, arguments);
        if (res) {
          animateExpandReveal(document.getElementById(scope + '-filters-collapsible'));
        }
        return res;
      };
      wrappedToggleFilters.__v3MotionWrapped = true;
      window.toggleToolbarFilters = wrappedToggleFilters;
    }

    [
      { name: 'toggleGastoAvanzado', targetId: 'gasto-avanzado-wrap' },
      { name: 'toggleRecurrenteAvanzado', targetId: 'recurrente-avanzado-wrap' },
      { name: 'toggleVentasChartCollapse', targetId: 'ventas-breakdown-content' },
      { name: 'toggleGastosChartCollapse', targetId: 'gastos-breakdown-content' },
      { name: 'toggleCrmChartCollapse', targetId: 'crm-breakdown-content' }
    ].forEach(cfg => {
      const orig = window[cfg.name];
      if (typeof orig === 'function' && !orig.__v3MotionWrapped) {
        const wrapped = function () {
          const res = orig.apply(this, arguments);
          const panel = document.getElementById(cfg.targetId);
          if (panel && panel.style.display !== 'none') {
            animateExpandReveal(panel);
          }
          return res;
        };
        wrapped.__v3MotionWrapped = true;
        window[cfg.name] = wrapped;
      }
    });

    // #10 FLIP list animations
    if (typeof window.renderHistorial === 'function' && !window.renderHistorial.__v3MotionWrapped) {
      const origRenderHistorial = window.renderHistorial;
      const wrappedRenderHistorial = function () {
        const container = document.getElementById('historial-list');
        const firstMap = captureFlipRects(container, ':scope > *');
        const res = origRenderHistorial.apply(this, arguments);
        if (res && typeof res.then === 'function') {
          return res.then(val => {
            playFlipRects(document.getElementById('historial-list'), ':scope > *', null, firstMap);
            return val;
          });
        }
        playFlipRects(container, ':scope > *', null, firstMap);
        return res;
      };
      wrappedRenderHistorial.__v3MotionWrapped = true;
      window.renderHistorial = wrappedRenderHistorial;
    }

    if (typeof window.renderGastosList === 'function' && !window.renderGastosList.__v3MotionWrapped) {
      const origRenderGastos = window.renderGastosList;
      const wrappedRenderGastos = function () {
        const container = document.getElementById('gastos-list-tbody');
        const firstMap = captureFlipRects(container, 'tr');
        const res = origRenderGastos.apply(this, arguments);
        if (res && typeof res.then === 'function') {
          return res.then(val => {
            playFlipRects(document.getElementById('gastos-list-tbody'), 'tr', null, firstMap);
            return val;
          });
        }
        playFlipRects(container, 'tr', null, firstMap);
        return res;
      };
      wrappedRenderGastos.__v3MotionWrapped = true;
      window.renderGastosList = wrappedRenderGastos;
    }

    if (typeof window.renderCrm === 'function' && !window.renderCrm.__v3MotionWrapped) {
      const origRenderCrm = window.renderCrm;
      const wrappedRenderCrm = function () {
        const c1 = document.getElementById('crm-list');
        const c2 = document.getElementById('crm-list-proveedores');
        const first1 = captureFlipRects(c1, ':scope > *');
        const first2 = captureFlipRects(c2, ':scope > *');
        const res = origRenderCrm.apply(this, arguments);
        if (res && typeof res.then === 'function') {
          return res.then(val => {
            playFlipRects(document.getElementById('crm-list'), ':scope > *', null, first1);
            playFlipRects(document.getElementById('crm-list-proveedores'), ':scope > *', null, first2);
            return val;
          });
        }
        playFlipRects(c1, ':scope > *', null, first1);
        playFlipRects(c2, ':scope > *', null, first2);
        return res;
      };
      wrappedRenderCrm.__v3MotionWrapped = true;
      window.renderCrm = wrappedRenderCrm;
    }
  }

  // ------------------------------------------------------------------------
  // PHASE C: #5 MAGNETIC BUTTONS & #6 CURSOR SPOTLIGHT
  // ------------------------------------------------------------------------
  function hasFinePointer() {
    if (typeof window.matchMedia !== 'function') return false;
    if (!mqlFinePointer) {
      mqlFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    }
    return Boolean(mqlFinePointer && mqlFinePointer.matches);
  }

  function clearMagneticElement() {
    if (!activeMagneticEl) return;
    activeMagneticEl.classList.remove('v3-magnetic-active');
    activeMagneticEl.style.removeProperty('--v3-mag-x');
    activeMagneticEl.style.removeProperty('--v3-mag-y');
    activeMagneticEl = null;
  }

  function clearSpotlightElement() {
    if (!activeSpotlightEl) return;
    activeSpotlightEl.classList.remove('v3-spot-on');
    activeSpotlightEl = null;
  }

  function processPointerMoveFrame() {
    pointerMoveRaf = 0;
    const e = lastPointerEvent;
    if (!e || isReducedMotion() || !hasFinePointer()) {
      clearMagneticElement();
      clearSpotlightElement();
      return;
    }

    const target = e.target && typeof e.target.closest === 'function' ? e.target : null;

    // #5 Magnetic buttons
    const magEl = target ? target.closest(MAGNETIC_SELECTOR) : null;
    if (magEl !== activeMagneticEl) {
      clearMagneticElement();
    }
    if (magEl && !magEl.disabled && magEl.offsetWidth > 0) {
      const rect = magEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const dx = clampVal((e.clientX - (rect.left + rect.width / 2)) * 0.18, -4, 4);
        const dy = clampVal((e.clientY - (rect.top + rect.height / 2)) * 0.18, -3, 3);
        magEl.style.setProperty('--v3-mag-x', dx.toFixed(2) + 'px');
        magEl.style.setProperty('--v3-mag-y', dy.toFixed(2) + 'px');
        magEl.classList.add('v3-magnetic-active');
        activeMagneticEl = magEl;
      }
    }

    // #6 Cursor spotlight
    const spotEl = target ? target.closest(SPOTLIGHT_SELECTOR) : null;
    if (spotEl !== activeSpotlightEl) {
      clearSpotlightElement();
    }
    if (spotEl && spotEl.offsetWidth > 0) {
      const rect = spotEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        spotEl.style.setProperty('--v3-spot-x', Math.round(e.clientX - rect.left) + 'px');
        spotEl.style.setProperty('--v3-spot-y', Math.round(e.clientY - rect.top) + 'px');
        spotEl.classList.add('v3-spot-on');
        activeSpotlightEl = spotEl;
      }
    }
  }

  function handlePointerMove(e) {
    if (!e || (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen')) return;
    if (isReducedMotion() || !hasFinePointer()) {
      clearMagneticElement();
      clearSpotlightElement();
      return;
    }
    lastPointerEvent = e;
    if (!pointerMoveRaf) {
      if (typeof window.requestAnimationFrame === 'function') {
        pointerMoveRaf = window.requestAnimationFrame(processPointerMoveFrame);
      } else {
        processPointerMoveFrame();
      }
    }
  }

  // ------------------------------------------------------------------------
  // PHASE C: #11 SMOOTH POINTER DRAG & DROP FOR PARTIDAS
  // ------------------------------------------------------------------------
  function getPartidasRef() {
    try {
      return (typeof partidas !== 'undefined' && Array.isArray(partidas)) ? partidas : null;
    } catch (e) {
      return null;
    }
  }

  function getPartidaObjectKey(obj) {
    if (!obj || typeof obj !== 'object') return String(obj);
    if (!partidaObjectKeys) return String(partidaKeySeq++);
    let k = partidaObjectKeys.get(obj);
    if (!k) {
      k = String(partidaKeySeq++);
      partidaObjectKeys.set(obj, k);
    }
    return k;
  }

  function reorderPartidas(fromIdx, toIdx) {
    const list = getPartidasRef();
    if (!list || fromIdx === toIdx) return false;
    if (fromIdx < 0 || toIdx < 0 || fromIdx >= list.length || toIdx >= list.length) return false;
    const moved = list.splice(fromIdx, 1)[0];
    list.splice(toIdx, 0, moved);
    if (typeof window.renderPartidas === 'function') window.renderPartidas();
    if (typeof window.updateTotals === 'function') window.updateTotals();
    if (typeof window.queueDraftSave === 'function') window.queueDraftSave();
    return true;
  }

  function initPartidasPointerDrag() {
    document.addEventListener('pointerdown', (e) => {
      if (!e || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const handle = e.target && typeof e.target.closest === 'function'
        ? e.target.closest('#partidas-container .drag-handle')
        : null;
      if (!handle) return;

      const container = document.getElementById('partidas-container');
      if (!container) return;
      const rows = Array.from(container.querySelectorAll(':scope > .partida-row'));
      if (rows.length < 2) return;

      const draggedRow = handle.closest('.partida-row');
      const originIdx = rows.indexOf(draggedRow);
      if (!draggedRow || originIdx === -1) return;

      e.preventDefault();

      const prevDraggable = rows.map(r => r.draggable);
      rows.forEach(r => { r.draggable = false; });

      const rects = rows.map(r => r.getBoundingClientRect());
      const originRect = rects[originIdx];
      const gap = rects.length > 1 ? Math.max(0, rects[1].top - rects[0].bottom) : 10;
      const draggedSpan = originRect.height + gap;
      const originCenterY = originRect.top + originRect.height / 2;
      const midpoints = rects.map(r => r.top + r.height / 2);

      const startY = e.clientY;
      let targetIdx = originIdx;

      draggedRow.classList.add('v3-drag-active');
      rows.forEach((r, idx) => {
        if (idx !== originIdx) r.classList.add('v3-drag-sibling');
      });

      if (typeof handle.setPointerCapture === 'function' && e.pointerId !== undefined) {
        try { handle.setPointerCapture(e.pointerId); } catch (err) {}
      }

      function applyDragPositions(clientY) {
        const dy = clientY - startY;
        draggedRow.style.transform = 'translate3d(0, ' + Math.round(dy) + 'px, 0) scale(1.01)';

        const curCenterY = originCenterY + dy;
        let nextIdx = originIdx;
        for (let k = 0; k < midpoints.length; k++) {
          if (k < originIdx && curCenterY < midpoints[k]) {
            nextIdx = k;
            break;
          }
          if (k > originIdx && curCenterY > midpoints[k]) {
            nextIdx = k;
          }
        }
        targetIdx = nextIdx;

        for (let k = 0; k < rows.length; k++) {
          if (k === originIdx) continue;
          let shift = 0;
          if (targetIdx > originIdx && k > originIdx && k <= targetIdx) {
            shift = -draggedSpan;
          } else if (targetIdx < originIdx && k >= targetIdx && k < originIdx) {
            shift = draggedSpan;
          }
          rows[k].style.transform = shift ? ('translate3d(0, ' + Math.round(shift) + 'px, 0)') : '';
        }
      }

      function cleanupDrag(commit) {
        document.removeEventListener('pointermove', onMove, true);
        document.removeEventListener('pointerup', onUp, true);
        document.removeEventListener('pointercancel', onCancel, true);
        document.removeEventListener('keydown', onKeyDown, true);

        if (typeof handle.releasePointerCapture === 'function' && e.pointerId !== undefined) {
          try {
            if (handle.hasPointerCapture && handle.hasPointerCapture(e.pointerId)) {
              handle.releasePointerCapture(e.pointerId);
            }
          } catch (err) {}
        }

        rows.forEach((r, idx) => {
          r.classList.remove('v3-drag-active', 'v3-drag-sibling');
          r.style.transform = '';
          r.draggable = prevDraggable[idx];
        });

        if (commit && targetIdx !== originIdx) {
          if (reorderPartidas(originIdx, targetIdx) && !isReducedMotion()) {
            const newRows = container.querySelectorAll(':scope > .partida-row');
            const landed = newRows[targetIdx];
            if (landed && typeof landed.animate === 'function') {
              try {
                const anim = landed.animate(
                  [
                    { transform: 'scale(1.01)' },
                    { transform: 'scale(1)' }
                  ],
                  { duration: 150, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                );
                if (activeAnimations) activeAnimations.set(landed, anim);
              } catch (err) {}
            }
          }
        }
      }

      function onMove(ev) {
        if (e.pointerId !== undefined && ev.pointerId !== undefined && ev.pointerId !== e.pointerId) return;
        applyDragPositions(ev.clientY);
      }
      function onUp(ev) {
        if (e.pointerId !== undefined && ev.pointerId !== undefined && ev.pointerId !== e.pointerId) return;
        cleanupDrag(true);
      }
      function onCancel() {
        cleanupDrag(false);
      }
      function onKeyDown(ev) {
        if (ev && ev.key === 'Escape') {
          cleanupDrag(false);
        }
      }

      document.addEventListener('pointermove', onMove, true);
      document.addEventListener('pointerup', onUp, true);
      document.addEventListener('pointercancel', onCancel, true);
      document.addEventListener('keydown', onKeyDown, true);
    });
  }

  // ------------------------------------------------------------------------
  // PHASE C: #13 ANIMATED GHOST EXIT & UNDO TOAST (Non-VeriFactu draft items)
  // ------------------------------------------------------------------------
  function animateGhostExit(sourceEl) {
    if (!sourceEl || isReducedMotion() || typeof sourceEl.animate !== 'function' || !document.body) {
      return;
    }
    const rect = sourceEl.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const ghost = sourceEl.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    ghost.classList.add('v3-ghost-exit');
    ghost.style.left = rect.left + 'px';
    ghost.style.top = rect.top + 'px';
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    document.body.appendChild(ghost);

    const removeGhost = () => {
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
    };

    try {
      const anim = ghost.animate(
        [
          { opacity: 0.95, transform: 'translate3d(0, 0, 0) scale(1)' },
          { opacity: 0, transform: 'translate3d(26px, 0, 0) scale(0.97)' }
        ],
        { duration: 180, easing: 'cubic-bezier(0.4, 0, 1, 1)' }
      );
      anim.onfinish = removeGhost;
      anim.oncancel = removeGhost;
      window.setTimeout(removeGhost, 260);
    } catch (e) {
      removeGhost();
    }
  }

  function ensureUndoToast() {
    let toast = document.getElementById('v3-undo-toast');
    if (toast) return toast;
    toast = document.createElement('div');
    toast.id = 'v3-undo-toast';
    toast.className = 'v3-undo-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.hidden = true;
    toast.innerHTML =
      '<span class="v3-undo-msg"></span>' +
      '<button type="button" id="btn-v3-undo" class="v3-undo-btn">Deshacer</button>' +
      '<button type="button" id="btn-v3-undo-close" class="v3-undo-close" aria-label="Cerrar">✕</button>' +
      '<span class="v3-undo-progress" aria-hidden="true"></span>';
    document.body.appendChild(toast);

    const undoBtn = toast.querySelector('#btn-v3-undo');
    const closeBtn = toast.querySelector('#btn-v3-undo-close');
    if (undoBtn) {
      undoBtn.addEventListener('click', () => executePendingUndo());
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', () => dismissUndoToast(false));
    }
    return toast;
  }

  function clearPendingUndoTimers() {
    if (!pendingUndo) return;
    if (pendingUndo.timerId) {
      window.clearTimeout(pendingUndo.timerId);
    }
    if (pendingUndo.progressAnim && typeof pendingUndo.progressAnim.cancel === 'function') {
      try { pendingUndo.progressAnim.cancel(); } catch (e) {}
    }
  }

  function dismissUndoToast(immediate) {
    clearPendingUndoTimers();
    pendingUndo = null;
    const toast = document.getElementById('v3-undo-toast');
    if (!toast || toast.hidden) return;

    toastAnimToken += 1;
    const token = toastAnimToken;
    if (toastAnimInstance && typeof toastAnimInstance.cancel === 'function') {
      try { toastAnimInstance.cancel(); } catch (e) {}
      toastAnimInstance = null;
    }

    if (immediate || isReducedMotion() || typeof toast.animate !== 'function') {
      toast.hidden = true;
      return;
    }

    try {
      const anim = toast.animate(
        [
          { opacity: 1, transform: 'translate3d(-50%, 0, 0) scale(1)' },
          { opacity: 0, transform: 'translate3d(-50%, 14px, 0) scale(0.97)' }
        ],
        { duration: 130, easing: 'cubic-bezier(0.4, 0, 1, 1)' }
      );
      toastAnimInstance = anim;
      anim.onfinish = () => {
        if (toastAnimInstance === anim) toastAnimInstance = null;
        if (token === toastAnimToken) toast.hidden = true;
      };
      anim.oncancel = () => {
        if (toastAnimInstance === anim) toastAnimInstance = null;
      };
    } catch (e) {
      toast.hidden = true;
    }
  }

  function showUndoToast(label, restoreFn, timeoutMs) {
    if (!document.body) return;
    const dur = typeof timeoutMs === 'number' ? timeoutMs : 5000;
    clearPendingUndoTimers();

    const toast = ensureUndoToast();
    const msgEl = toast.querySelector('.v3-undo-msg');
    const progEl = toast.querySelector('.v3-undo-progress');
    if (msgEl) msgEl.textContent = label || 'Elemento eliminado';

    toastAnimToken += 1;
    if (toastAnimInstance && typeof toastAnimInstance.cancel === 'function') {
      try { toastAnimInstance.cancel(); } catch (e) {}
      toastAnimInstance = null;
    }
    toast.hidden = false;

    if (!isReducedMotion() && typeof toast.animate === 'function') {
      try {
        const anim = toast.animate(
          [
            { opacity: 0, transform: 'translate3d(-50%, 16px, 0) scale(0.96)' },
            { opacity: 1, transform: 'translate3d(-50%, 0, 0) scale(1)' }
          ],
          { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        toastAnimInstance = anim;
        anim.onfinish = () => { if (toastAnimInstance === anim) toastAnimInstance = null; };
        anim.oncancel = () => { if (toastAnimInstance === anim) toastAnimInstance = null; };
      } catch (e) {}
    }

    let progressAnim = null;
    if (progEl && !isReducedMotion() && typeof progEl.animate === 'function') {
      try {
        progressAnim = progEl.animate(
          [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
          { duration: dur, easing: 'linear' }
        );
      } catch (e) {}
    }

    const timerId = window.setTimeout(() => {
      dismissUndoToast(false);
    }, dur);

    pendingUndo = {
      label,
      restoreFn: typeof restoreFn === 'function' ? restoreFn : null,
      timerId,
      progressAnim
    };
  }

  function executePendingUndo() {
    if (!pendingUndo) return false;
    const fn = pendingUndo.restoreFn;
    dismissUndoToast(true);
    if (typeof fn === 'function') {
      fn();
    }
    return true;
  }

  function animateRestoredRow(rowEl) {
    if (!rowEl || isReducedMotion() || typeof rowEl.animate !== 'function') return;
    cancelElementAnimation(rowEl);
    try {
      const anim = rowEl.animate(
        [
          { opacity: 0.2, transform: 'translate3d(-20px, 0, 0) scale(0.97)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
        ],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
      if (activeAnimations) activeAnimations.set(rowEl, anim);
    } catch (e) {}
  }

  function wrapPhaseCHooks() {
    if (typeof window.removePartida === 'function' && !window.removePartida.__v3MotionWrapped) {
      const origRemovePartida = window.removePartida;
      const wrappedRemovePartida = function (i) {
        const list = getPartidasRef();
        if (!list || i < 0 || i >= list.length || !list[i]) {
          return origRemovePartida.apply(this, arguments);
        }

        const snapshot = JSON.parse(JSON.stringify(list[i]));
        const container = document.getElementById('partidas-container');
        const rowsBefore = container ? Array.from(container.querySelectorAll(':scope > .partida-row')) : [];
        const rowEl = rowsBefore[i] || (container ? container.querySelector('.partida-row[data-index="' + i + '"]') : null);
        const rowKeysBefore = rowsBefore.map((r, idx) => (list[idx] ? ('obj:' + getPartidaObjectKey(list[idx])) : ('idx:' + idx)));
        const firstMap = captureFlipRects(container, ':scope > .partida-row', (el, idx) => rowKeysBefore[idx] || ('idx:' + idx));

        animateGhostExit(rowEl);
        const res = origRemovePartida.apply(this, arguments);

        const afterContainer = document.getElementById('partidas-container');
        const curListAfter = getPartidasRef();
        if (afterContainer && curListAfter) {
          playFlipRects(afterContainer, ':scope > .partida-row', (el, k) => (curListAfter[k] ? ('obj:' + getPartidaObjectKey(curListAfter[k])) : ('idx:' + k)), firstMap);
        }

        showUndoToast('Partida eliminada', () => {
          const curList = getPartidasRef();
          if (!curList) return;
          const restoreContainer = document.getElementById('partidas-container');
          const curRows = restoreContainer ? Array.from(restoreContainer.querySelectorAll(':scope > .partida-row')) : [];
          const curKeys = curRows.map((r, idx) => (curList[idx] ? ('obj:' + getPartidaObjectKey(curList[idx])) : ('idx:' + idx)));
          const restoreFirstMap = captureFlipRects(restoreContainer, ':scope > .partida-row', (el, idx) => curKeys[idx] || ('idx:' + idx));

          const insertIdx = Math.min(i, curList.length);
          curList.splice(insertIdx, 0, snapshot);
          if (typeof window.renderPartidas === 'function') window.renderPartidas();
          if (typeof window.updateTotals === 'function') window.updateTotals();
          if (typeof window.queueDraftSave === 'function') window.queueDraftSave();

          const updatedContainer = document.getElementById('partidas-container');
          if (updatedContainer) {
            playFlipRects(updatedContainer, ':scope > .partida-row', (el, k) => (curList[k] ? ('obj:' + getPartidaObjectKey(curList[k])) : ('idx:' + k)), restoreFirstMap);
            const restoredRows = updatedContainer.querySelectorAll(':scope > .partida-row');
            animateRestoredRow(restoredRows[insertIdx]);
          }
        }, 5000);

        return res;
      };
      wrappedRemovePartida.__v3MotionWrapped = true;
      window.removePartida = wrappedRemovePartida;
    }

    if (typeof window.removeSubPartida === 'function' && !window.removeSubPartida.__v3MotionWrapped) {
      const origRemoveSub = window.removeSubPartida;
      const wrappedRemoveSub = function (i, j) {
        const list = getPartidasRef();
        const parent = list && list[i];
        if (!parent || !Array.isArray(parent.subpartidas) || j < 0 || j >= parent.subpartidas.length) {
          return origRemoveSub.apply(this, arguments);
        }

        const snapshot = JSON.parse(JSON.stringify(parent.subpartidas[j]));
        const prevPdfVisibility = parent.pdfVisibility;
        const parentRow = document.querySelector('#partidas-container .partida-row[data-index="' + i + '"]');
        const subEl = parentRow ? parentRow.querySelectorAll('.subpartida-row')[j] : null;

        animateGhostExit(subEl);
        const res = origRemoveSub.apply(this, arguments);

        showUndoToast('Subpartida eliminada', () => {
          const curList = getPartidasRef();
          if (!curList || !curList[i]) return;
          if (!Array.isArray(curList[i].subpartidas)) curList[i].subpartidas = [];
          const insertIdx = Math.min(j, curList[i].subpartidas.length);
          curList[i].subpartidas.splice(insertIdx, 0, snapshot);
          if (prevPdfVisibility !== undefined) curList[i].pdfVisibility = prevPdfVisibility;
          if (typeof window.renderPartidas === 'function') window.renderPartidas();
          if (typeof window.updateTotals === 'function') window.updateTotals();
          if (typeof window.queueDraftSave === 'function') window.queueDraftSave();

          const updatedParent = document.querySelector('#partidas-container .partida-row[data-index="' + i + '"]');
          const restoredSub = updatedParent ? updatedParent.querySelectorAll('.subpartida-row')[insertIdx] : null;
          animateRestoredRow(restoredSub);
        }, 5000);

        return res;
      };
      wrappedRemoveSub.__v3MotionWrapped = true;
      window.removeSubPartida = wrappedRemoveSub;
    }

    if (typeof window.goToEditor === 'function' && !window.goToEditor.__v3MotionWrapped) {
      const origGoToEditor = window.goToEditor;
      const wrappedGoToEditor = function () {
        closeSelectPopover(true);
        if (lastHubId === 'hub-inicio' && typeof window.resetDashPeriodToCurrent === 'function') {
          window.resetDashPeriodToCurrent(true);
        }
        return origGoToEditor.apply(this, arguments);
      };
      wrappedGoToEditor.__v3MotionWrapped = true;
      window.goToEditor = wrappedGoToEditor;
    }

    if (typeof window.goToProfileSelection === 'function' && !window.goToProfileSelection.__v3MotionWrapped) {
      const origGoToProfiles = window.goToProfileSelection;
      const wrappedGoToProfiles = function () {
        closeSelectPopover(true);
        if (lastHubId === 'hub-inicio' && typeof window.resetDashPeriodToCurrent === 'function') {
          window.resetDashPeriodToCurrent(true);
        }
        return origGoToProfiles.apply(this, arguments);
      };
      wrappedGoToProfiles.__v3MotionWrapped = true;
      window.goToProfileSelection = wrappedGoToProfiles;
    }
  }

  // ------------------------------------------------------------------------
  // REUSABLE COMPACT SELECT POPOVER PORTAL (Zero native full-screen select)
  // ------------------------------------------------------------------------
  function ensureSelectPopover() {
    let pop = document.getElementById('v3-select-popover');
    if (pop) return pop;
    pop = document.createElement('div');
    pop.id = 'v3-select-popover';
    pop.className = 'v3-select-popover';
    pop.setAttribute('role', 'listbox');
    pop.hidden = true;
    const list = document.createElement('div');
    list.className = 'v3-select-popover-list';
    pop.appendChild(list);
    document.body.appendChild(pop);

    pop.addEventListener('keydown', (e) => {
      if (!e) return;
      const items = Array.from(pop.querySelectorAll('.v3-select-option'));
      if (!items.length) return;
      const curIdx = items.indexOf(document.activeElement);
      if (e.key === 'Escape') {
        e.preventDefault();
        const anchor = popoverAnchorEl;
        closeSelectPopover(false);
        if (anchor && typeof anchor.focus === 'function') {
          try { anchor.focus(); } catch (err) {}
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = items[(curIdx + 1) % items.length];
        if (next) next.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = items[curIdx <= 0 ? items.length - 1 : curIdx - 1];
        if (prev) prev.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1].focus();
      }
    });

    return pop;
  }

  function closeSelectPopover(immediate) {
    const pop = document.getElementById('v3-select-popover');
    const anchor = popoverAnchorEl;
    if (anchor) {
      anchor.setAttribute('aria-expanded', 'false');
    }
    popoverAnchorEl = null;

    if (!pop || pop.hidden) {
      popoverClosing = false;
      return;
    }

    popoverAnimToken += 1;
    const token = popoverAnimToken;
    if (popoverAnimInstance && typeof popoverAnimInstance.cancel === 'function') {
      try { popoverAnimInstance.cancel(); } catch (e) {}
      popoverAnimInstance = null;
    }

    if (immediate || isReducedMotion() || typeof pop.animate !== 'function') {
      popoverClosing = false;
      pop.hidden = true;
      return;
    }

    popoverClosing = true;
    const isTop = pop.getAttribute('data-placement') === 'top';
    const dy = isTop ? 5 : -5;
    try {
      const anim = pop.animate(
        [
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          { opacity: 0, transform: 'translate3d(0, ' + dy + 'px, 0) scale(0.97)' }
        ],
        { duration: 120, easing: 'cubic-bezier(0.4, 0, 1, 1)' }
      );
      popoverAnimInstance = anim;
      anim.onfinish = () => {
        if (popoverAnimInstance === anim) popoverAnimInstance = null;
        if (token === popoverAnimToken) {
          popoverClosing = false;
          pop.hidden = true;
        }
      };
      anim.oncancel = () => {
        if (popoverAnimInstance === anim) popoverAnimInstance = null;
        if (token === popoverAnimToken) popoverClosing = false;
      };
    } catch (e) {
      popoverClosing = false;
      pop.hidden = true;
    }
  }

  function openSelectPopover(config) {
    if (!config || !config.anchorEl || !Array.isArray(config.options) || !document.body) {
      return false;
    }
    const anchorEl = config.anchorEl;
    const pop = ensureSelectPopover();
    const isOpenSameAnchor = !pop.hidden && !popoverClosing && popoverAnchorEl === anchorEl;
    if (isOpenSameAnchor) {
      closeSelectPopover(false);
      return false;
    }

    if (popoverAnchorEl && popoverAnchorEl !== anchorEl) {
      popoverAnchorEl.setAttribute('aria-expanded', 'false');
    }

    popoverAnimToken += 1;
    popoverClosing = false;
    if (popoverAnimInstance && typeof popoverAnimInstance.cancel === 'function') {
      try { popoverAnimInstance.cancel(); } catch (e) {}
      popoverAnimInstance = null;
    }

    popoverAnchorEl = anchorEl;
    anchorEl.setAttribute('aria-expanded', 'true');
    if (config.ariaLabel) {
      pop.setAttribute('aria-label', config.ariaLabel);
    }

    const listEl = pop.querySelector('.v3-select-popover-list');
    listEl.innerHTML = '';

    let selectedBtn = null;
    const selectedVal = config.selectedValue !== undefined && config.selectedValue !== null
      ? String(config.selectedValue)
      : '';

    config.options.forEach(opt => {
      if (!opt) return;
      const optVal = String(opt.value !== undefined ? opt.value : '');
      const isSelected = optVal === selectedVal;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v3-select-option' + (isSelected ? ' is-selected' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.dataset.value = optVal;

      const labelSpan = document.createElement('span');
      labelSpan.className = 'v3-select-option-label';
      labelSpan.textContent = String(opt.label !== undefined ? opt.label : optVal);
      btn.appendChild(labelSpan);

      if (opt.badge || isSelected) {
        const metaSpan = document.createElement('span');
        metaSpan.className = 'v3-select-option-meta';
        if (opt.badge) {
          const badge = document.createElement('span');
          badge.className = 'v3-select-badge';
          badge.textContent = String(opt.badge);
          metaSpan.appendChild(badge);
        }
        if (isSelected) {
          const chk = document.createElement('span');
          chk.className = 'v3-select-check';
          chk.setAttribute('aria-hidden', 'true');
          chk.textContent = '✓';
          metaSpan.appendChild(chk);
        }
        btn.appendChild(metaSpan);
      }

      btn.addEventListener('click', () => {
        const cb = config.onSelect;
        closeSelectPopover(false);
        if (typeof cb === 'function') cb(opt.value, opt);
      });

      if (isSelected) selectedBtn = btn;
      listEl.appendChild(btn);
    });

    const aRect = anchorEl.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth || 375;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const popW = Math.min(260, Math.max(196, Math.round(aRect.width + 44)), Math.max(160, vw - 24));
    const left = clampVal(Math.round(aRect.right - popW), 12, Math.max(12, vw - popW - 12));

    pop.style.width = popW + 'px';
    pop.style.left = left + 'px';
    pop.style.visibility = 'hidden';
    pop.hidden = false;

    const popH = Math.min(248, pop.offsetHeight || 220);
    const spaceBelow = vh - aRect.bottom - 76;
    const openAbove = spaceBelow < 160 && aRect.top > popH + 16;
    const top = openAbove
      ? Math.max(12, Math.round(aRect.top - popH - 6))
      : Math.min(vh - popH - 12, Math.round(aRect.bottom + 6));

    pop.setAttribute('data-placement', openAbove ? 'top' : 'bottom');
    pop.style.top = top + 'px';
    pop.style.visibility = '';

    if (selectedBtn && typeof selectedBtn.scrollIntoView === 'function') {
      try { selectedBtn.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }

    if (!isReducedMotion() && typeof pop.animate === 'function') {
      const enterDy = openAbove ? 6 : -6;
      try {
        const anim = pop.animate(
          [
            { opacity: 0, transform: 'translate3d(0, ' + enterDy + 'px, 0) scale(0.96)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
          ],
          { duration: 165, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        popoverAnimInstance = anim;
        anim.onfinish = () => { if (popoverAnimInstance === anim) popoverAnimInstance = null; };
        anim.oncancel = () => { if (popoverAnimInstance === anim) popoverAnimInstance = null; };
      } catch (e) {}
    }

    return true;
  }

  function handleResize() {
    closeSelectPopover(true);
    if (resizeRaf) {
      if (typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(resizeRaf);
      }
    }
    if (typeof window.requestAnimationFrame === 'function') {
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        syncAllTabIndicators(true);
      });
    } else {
      syncAllTabIndicators(true);
    }
  }

  function initObservers() {
    if (resizeObserver || typeof window.ResizeObserver !== 'function') return;
    resizeObserver = new window.ResizeObserver(() => {
      handleResize();
    });
    INDICATOR_TARGETS.forEach(target => {
      document.querySelectorAll(target.selector).forEach(el => {
        resizeObserver.observe(el);
      });
    });
  }

  function init() {
    syncReducedMotionUI();
    initHoverExpandButtons();
    wrapNavigationHooks();

    if (!initialized) {
      initialized = true;
      document.addEventListener('pointerdown', (e) => {
        clearMagneticElement();
        recordInteractionOrigin(e);
        const pop = document.getElementById('v3-select-popover');
        if (pop && !pop.hidden && e && e.target) {
          const insidePop = pop.contains(e.target);
          const insideAnchor = popoverAnchorEl && popoverAnchorEl.contains(e.target);
          if (!insidePop && !insideAnchor) {
            closeSelectPopover(false);
          }
        }
      }, { capture: true, passive: true });
      document.addEventListener('click', recordInteractionOrigin, { capture: true, passive: true });
      document.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('pointerleave', () => {
        clearMagneticElement();
        clearSpotlightElement();
      }, { passive: true });
      window.addEventListener('blur', () => {
        clearMagneticElement();
        clearSpotlightElement();
      });
      initPartidasPointerDrag();
      window.addEventListener('resize', handleResize, { passive: true });
      if (typeof window.matchMedia === 'function') {
        mqlReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mqlReduced && typeof mqlReduced.addEventListener === 'function') {
          mqlReduced.addEventListener('change', () => syncReducedMotionUI());
        }
      }
      initObservers();
    }

    scheduleIndicatorSync(true);
  }

  window.V3Motion = {
    init,
    isReducedMotion,
    setReducedMotion,
    toggleReducedMotion,
    syncReducedMotionUI,
    computeDirection,
    animateDirectionalEnter,
    syncTabIndicator,
    syncAllTabIndicators,
    wrapNavigationHooks,
    parseLocalizedNumber,
    formatNumberLike,
    animateNumber,
    animateModalFromOrigin,
    captureFlipRects,
    playFlipRects,
    initHoverExpandButtons,
    reorderPartidas,
    showUndoToast,
    dismissUndoToast,
    executePendingUndo,
    openSelectPopover,
    closeSelectPopover
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
