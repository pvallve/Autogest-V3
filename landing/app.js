/**
 * AUTOGEST — Official Landing Page JavaScript
 * Ultra-lightweight, Zero Dependencies, Core Web Vitals Optimized
 */

(function () {
  'use strict';

  // --- 1. Detect Operating System & Highlight Download Card ---
  function detectUserOS() {
    const userAgent = window.navigator.userAgent || window.navigator.vendor || window.opera;
    const platform = window.navigator?.userAgentData?.platform || window.navigator.platform || '';

    let os = 'windows';
    let osName = 'Windows';
    let fileExt = '.exe';
    let targetCardId = 'dl-windows';
    let downloadHref = 'https://github.com/pvallve/Autogest-V2/releases/download/latest-build/AUTOGEST-Setup.exe';

    if (/android/i.test(userAgent)) {
      os = 'android';
      osName = 'Android';
      fileExt = '.apk';
      targetCardId = 'dl-android';
      downloadHref = 'https://autogest-v2.netlify.app/AUTOGEST.apk';
    } else if (/Mac|Macintosh|MacIntel|MacPPC|Mac68K/i.test(userAgent) || /Mac/i.test(platform)) {
      if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
        os = 'ios';
        osName = 'iOS (Web App)';
        fileExt = 'PWA';
        targetCardId = 'dl-web';
        downloadHref = 'https://autogest-v2.netlify.app';
      } else {
        os = 'mac';
        osName = 'macOS';
        fileExt = 'PWA';
        targetCardId = 'dl-mac';
        downloadHref = 'https://autogest-v2.netlify.app';
      }
    } else if (/Win/i.test(userAgent) || /Win/i.test(platform)) {
      os = 'windows';
      osName = 'Windows';
      fileExt = '.exe';
      targetCardId = 'dl-windows';
      downloadHref = 'https://github.com/pvallve/Autogest-V2/releases/download/latest-build/AUTOGEST-Setup.exe';
    }

    // Update Hero Primary CTA text and href
    const heroBtn = document.getElementById('hero-cta-btn');
    const heroBtnText = document.getElementById('hero-cta-text');
    if (heroBtn && heroBtnText) {
      if (os === 'ios' || os === 'mac') {
        heroBtnText.textContent = `Abrir Web App para ${osName}`;
        heroBtn.href = downloadHref;
        heroBtn.target = '_blank';
        heroBtn.rel = 'noopener';
      } else {
        heroBtnText.textContent = `Descargar gratis para ${osName} (${fileExt})`;
        heroBtn.href = downloadHref;
      }
    }

    // Highlight target download card
    const targetCard = document.getElementById(targetCardId);
    if (targetCard) {
      targetCard.classList.add('highlighted');
      const badge = document.createElement('div');
      badge.className = 'download-badge-recommended';
      badge.textContent = '🌟 Tu Sistema Detectado';
      targetCard.prepend(badge);
    }
  }

  // --- 2. Theme Toggle (Light / Dark Mode) ---
  function initTheme() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    const savedTheme = localStorage.getItem('autogest_landing_theme');
    const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
      document.body.classList.add('dark-mode');
      if (themeBtn) themeBtn.textContent = '☀️';
    } else {
      document.body.classList.remove('dark-mode');
      if (themeBtn) themeBtn.textContent = '🌙';
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        const isDark = document.body.classList.toggle('dark-mode');
        themeBtn.textContent = isDark ? '☀️' : '🌙';
        localStorage.setItem('autogest_landing_theme', isDark ? 'dark' : 'light');
      });
    }
  }

  // --- 3. Interactive FAQ Accordion ---
  function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
      const questionBtn = item.querySelector('.faq-question');
      if (!questionBtn) return;

      questionBtn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        faqItems.forEach(other => {
          if (other !== item) other.classList.remove('active');
        });
        item.classList.toggle('active', !isActive);
      });
    });
  }

  // --- 4. Cockpit Interactive Multi-Module Simulator & Slider ---
  function initCockpitSimulator() {
    const tabButtons = document.querySelectorAll('.cockpit-tab-btn');
    const panes = document.querySelectorAll('.cockpit-pane');
    const dots = document.querySelectorAll('.cockpit-dot');
    const btnPrev = document.getElementById('cockpit-prev');
    const btnNext = document.getElementById('cockpit-next');

    if (!tabButtons.length || !panes.length) return;

    const moduleKeys = ['dashboard', 'ventas', 'gastos', 'crm'];
    let currentIndex = 0;

    function switchModule(index) {
      if (index < 0) index = moduleKeys.length - 1;
      if (index >= moduleKeys.length) index = 0;
      currentIndex = index;

      const activeKey = moduleKeys[currentIndex];

      // Update Tabs
      tabButtons.forEach(btn => {
        if (btn.getAttribute('data-tab') === activeKey) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      // Update Panes
      panes.forEach(pane => {
        if (pane.id === `pane-${activeKey}`) {
          pane.classList.add('active');
        } else {
          pane.classList.remove('active');
        }
      });

      // Update Dots
      dots.forEach((dot, dotIdx) => {
        if (dotIdx === currentIndex) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    // Tab Clicks
    tabButtons.forEach(btn => {
      btn.addEventListener('click', function () {
        const key = this.getAttribute('data-tab');
        const idx = moduleKeys.indexOf(key);
        if (idx !== -1) switchModule(idx);
      });
    });

    // Dot Clicks
    dots.forEach((dot, dotIdx) => {
      dot.addEventListener('click', () => switchModule(dotIdx));
    });

    // Slider Arrows
    if (btnPrev) btnPrev.addEventListener('click', () => switchModule(currentIndex - 1));
    if (btnNext) btnNext.addEventListener('click', () => switchModule(currentIndex + 1));

    // Interactive FAB Simulation inside Dashboard Pane
    const fabButtons = document.querySelectorAll('.mock-fab-btn');
    const reserveVal = document.getElementById('mock-tax-reserve');
    const invoiceVal = document.getElementById('mock-invoiced-val');
    const netVal = document.getElementById('mock-net-salary');

    if (reserveVal && invoiceVal) {
      let baseInvoiced = 8450.00;
      let baseReserve = 2215.00;
      let baseNet = 4114.60;

      fabButtons.forEach(btn => {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          const actionType = this.getAttribute('data-action');

          if (actionType === 'factura') {
            baseInvoiced += 750.00;
            baseReserve += 202.50; // IVA 21% + IRPF 20%
            baseNet += 547.50;
            this.style.transform = 'scale(0.95)';
            setTimeout(() => { this.style.transform = ''; }, 150);
          } else if (actionType === 'gasto') {
            baseReserve = Math.max(0, baseReserve - 45.00); // IVA soportado y gasto reducen
            baseNet = Math.max(0, baseNet - 120.00);
            this.style.transform = 'scale(0.95)';
            setTimeout(() => { this.style.transform = ''; }, 150);
          }

          invoiceVal.textContent = baseInvoiced.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
          reserveVal.textContent = baseReserve.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
          if (netVal) {
            netVal.textContent = baseNet.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
          }
        });
      });
    }
  }

  // --- 5. DOM Ready Initialization ---
  document.addEventListener('DOMContentLoaded', function () {
    detectUserOS();
    initTheme();
    initFAQ();
    initCockpitSimulator();
  });
})();
