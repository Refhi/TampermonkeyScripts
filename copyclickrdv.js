// ==UserScript==
// @name         ClicRDV - Emoji copier sur Fiche client
// @namespace    https://example.com/
// @version      1.0.0
// @description  Ajoute l’emoji 📋 à "Fiche client" quand #dlgRdvFiche devient visible
// @match        https://www.clicrdv.com/pro*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const COPY_EMOJI = '📋';
  let lastVisible = false;

  const isVisible = (el) => {
    if (!el) return false;
    const rects = el.getClientRects();
    if (!rects || rects.length === 0) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  };

    // Récupère et nettoie la valeur d'un input par name
  const getInputValue = (name) => {
    const el = document.querySelector(`input[name="${name}"]`);
    return el ? el.value.trim() : '';
  };

  // Concatène lastname et firstname avec un unique espace (en ignorant les vides)
  const buildFullName = () => {
    const last = getInputValue('lastname');
    const first = getInputValue('firstname');
    return [last, first].filter(Boolean).join(' ');
  };

  // Copie dans le presse-papier avec fallback
  const copyFullNameToClipboard = async () => {
    const fullName = buildFullName();
    if (!fullName) return;
    try {
      await navigator.clipboard.writeText(fullName);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = fullName;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } finally { document.body.removeChild(ta); }
    }
  };

  const addEmojiToToolTitle = () => {
    const spans = document.querySelectorAll('span.tool-title');
    for (const s of spans) {
      const txt = s.innerText.trim();
      if (txt === 'Fiche client') {
        if (!s.textContent.includes(COPY_EMOJI)) {
          s.appendChild(document.createTextNode(' ' + COPY_EMOJI));
        }
        // Attache l'écouteur une seule fois
        if (!s.dataset.copyFullnameBound) {
          s.addEventListener('click', (e) => {
            // Clique sur le titre → copier le nom complet
            copyFullNameToClipboard();
          });
          s.dataset.copyFullnameBound = '1';
        }
        return true;
      }
    }
    return false;
  };

  const checkAndApply = () => {
    const dlg = document.querySelector('#dlgRdvFiche');
    const visible = isVisible(dlg);
    if (visible && !lastVisible) {
      // Il vient de devenir visible → tenter d’ajouter l’emoji (avec retries si le titre arrive un peu après)
      addEmojiToToolTitle();
    }
    lastVisible = visible;
  };

  const initObserver = () => {
    // Observer les changements du DOM et des attributs pour détecter les bascules de visibilité
    const obs = new MutationObserver(() => {
      // Déclencher la vérification, en limitant le coût (raf)
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          checkAndApply();
        });
      }
    });
    obs.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'hidden', 'aria-hidden']
    });
  };

  let scheduled = false;

  const start = () => {
    checkAndApply();    // Premier passage
    initObserver();     // Surveiller les changements
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();