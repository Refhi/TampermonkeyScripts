// ==UserScript==
// @name         ClicRDV - Emoji copier sur Fiche client
// @namespace    https://example.com/
// @version      1.0.0
// @description  rend chaque nom de client cliquable pour le copier dans le presse-papier
// @match        https://www.clicrdv.com/pro*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  // Copie un texte arbitraire dans le presse-papier avec fallback
  const copyTextToClipboard = async (text) => {
    const value = (text ?? '').toString();
    if (!value) return false;
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } finally { document.body.removeChild(ta); }
      return ok;
    }
  };

  // Ajoute le click pour copier sur #mainPlagesContainer .name
  const applyNameCopyHandlers = (root = document) => {
    const nodes = root.querySelectorAll('#mainPlagesContainer .name');
    nodes.forEach(el => {
      if (el.dataset.copyClickAttached === '1') return;
      el.addEventListener('click', async (e) => {
        const txt = e.currentTarget.innerText?.trim() ?? '';
        if (!txt) return;
        const ok = await copyTextToClipboard(txt);
        if (ok) showCopyToast(); // message par défaut
      });
      el.style.cursor = 'copy';
      if (!el.title) el.title = 'Cliquer pour copier';
      el.dataset.copyClickAttached = '1';
    });
  };


  // Affiche un toast de confirmation
  const showCopyToast = (msg = 'Nom copié dans le presse‑papier') => {
    const ID = 'tmCopyToast';
    let el = document.getElementById(ID);
    if (!el) {
      el = document.createElement('div');
      el.id = ID;
      el.style.position = 'fixed';
      el.style.right = '16px';
      el.style.bottom = '16px';
      el.style.zIndex = '999999';
      el.style.background = '#323232';
      el.style.color = '#fff';
      el.style.padding = '8px 12px';
      el.style.borderRadius = '6px';
      el.style.boxShadow = '0 4px 12px rgba(0,0,0,0.25)';
      el.style.font = '13px/1.4 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif';
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity .2s ease, transform .2s ease';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    // reset show
    requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
    // hide later
    clearTimeout(el._hideT);
    el._hideT = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
    }, 1400);
  };

  // Observe les changements pour gérer les éléments dynamiques
  const initNameCopyObserver = () => {
    applyNameCopyHandlers(document);
    const obs = new MutationObserver(() => applyNameCopyHandlers(document));
    obs.observe(document.body, { childList: true, subtree: true });
  };




  const start = () => {
    initNameCopyObserver();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();