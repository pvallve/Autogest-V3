/**
 * AUTOGEST V2 - Signature Pad Module
 * Gestor de firma manuscrita/biométrica en pantalla táctil y ratón para Albaranes.
 */

if (typeof window !== 'undefined') {
  window._currentSignatureDataUrl = window._currentSignatureDataUrl || '';
  window._sigPadHasDrawn = window._sigPadHasDrawn || false;
}

function initSignaturePad() {
  if (typeof document === 'undefined') return;
  const canvas = document.getElementById('signature-pad');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (window._currentSignatureDataUrl && !window._sigPadHasDrawn) {
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      window._sigPadHasDrawn = true;
    };
    img.src = window._currentSignatureDataUrl;
  }

  if (canvas.dataset.sigEventsBound === 'true') return;
  canvas.dataset.sigEventsBound = 'true';

  let drawing = false;
  let lastX = 0;
  let lastY = 0;

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / (rect.width || canvas.width || 1);
    const scaleY = canvas.height / (rect.height || canvas.height || 1);
    const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDraw = (e) => {
    if (e.cancelable) e.preventDefault();
    drawing = true;
    const pos = getPos(e);
    lastX = pos.x;
    lastY = pos.y;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
  };

  const moveDraw = (e) => {
    if (!drawing) return;
    if (e.cancelable) e.preventDefault();
    const pos = getPos(e);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastX = pos.x;
    lastY = pos.y;
    window._sigPadHasDrawn = true;
  };

  const endDraw = () => {
    if (!drawing) return;
    drawing = false;
    if (window._sigPadHasDrawn) {
      try {
        window._currentSignatureDataUrl = canvas.toDataURL('image/png');
        const chk = document.getElementById('f-firmado-presencialmente');
        if (chk) chk.checked = true;
        if (typeof queueDraftSave === 'function') queueDraftSave();
      } catch (err) {}
    }
  };

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', moveDraw);
  window.addEventListener('mouseup', endDraw);
  canvas.addEventListener('touchstart', startDraw, { passive: false });
  canvas.addEventListener('touchmove', moveDraw, { passive: false });
  window.addEventListener('touchend', endDraw);
}

function clearSignaturePad() {
  if (typeof window !== 'undefined') {
    window._currentSignatureDataUrl = '';
    window._sigPadHasDrawn = false;
  }
  if (typeof document === 'undefined') return;
  const canvas = document.getElementById('signature-pad');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }
  const chk = document.getElementById('f-firmado-presencialmente');
  if (chk) chk.checked = false;
  if (typeof queueDraftSave === 'function') queueDraftSave();
}

function loadSignatureToPad(dataUrl) {
  clearSignaturePad();
  if (!dataUrl) return;
  if (typeof window !== 'undefined') {
    window._currentSignatureDataUrl = dataUrl;
    window._sigPadHasDrawn = true;
  }
  if (typeof document === 'undefined') return;
  const canvas = document.getElementById('signature-pad');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  };
  img.src = dataUrl;
}

function getSignaturePadDataUrl() {
  if (typeof window !== 'undefined' && window._currentSignatureDataUrl) {
    return window._currentSignatureDataUrl;
  }
  if (typeof document !== 'undefined' && typeof window !== 'undefined' && window._sigPadHasDrawn) {
    const canvas = document.getElementById('signature-pad');
    if (canvas) {
      try {
        return canvas.toDataURL('image/png');
      } catch (e) {}
    }
  }
  return '';
}

// Global exports
if (typeof window !== 'undefined') {
  window.initSignaturePad = initSignaturePad;
  window.clearSignaturePad = clearSignaturePad;
  window.loadSignatureToPad = loadSignatureToPad;
  window.getSignaturePadDataUrl = getSignaturePadDataUrl;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initSignaturePad,
    clearSignaturePad,
    loadSignatureToPad,
    getSignaturePadDataUrl
  };
}
