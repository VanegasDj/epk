/* ==========================================================================
   VANEGAS DJ — EPK 2027 · AFTER HOURS OS (NEO)
   Interacciones: luz líquida en el hero, botones magnéticos, spotlight de
   cristal, capítulos de la noche, tabs de transiciones, reproductores,
   agenda en línea (enlace externo) y contacto por WhatsApp.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const WHATSAPP_NUMBER = '573008543156';
  const WHATSAPP_BASE = 'https://wa.me/' + WHATSAPP_NUMBER;

  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

  /* ------------------------------------------------------------------------
     1. Header + navegación activa + riel de progreso
     ------------------------------------------------------------------------ */
  const head = $('#siteHead');
  const navEl = $('.hud-nav');
  const navIndicator = $('.nav-indicator');
  const navLinks = $$('[data-nav]');
  const railLinks = $$('[data-rail]');
  const railFill = $('#railFill');
  const sections = $$('main section[data-chapter]');

  const moveNavIndicator = () => {
    if (!navIndicator || !navEl) return;
    const active = $('a.active', navEl);
    if (!active || !navEl.offsetWidth) {
      navIndicator.classList.remove('is-on');
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const rect = active.getBoundingClientRect();
    navIndicator.style.setProperty('--nav-x', (rect.left - navRect.left) + 'px');
    navIndicator.style.setProperty('--nav-w', rect.width + 'px');
    navIndicator.classList.add('is-on');
  };

  let lastSectionId = '';
  let lastProgress = -1;
  const updateScrollState = () => {
    const y = window.scrollY;
    if (head) head.classList.toggle('is-stuck', y > 24);

    const toTop = $('#toTop');
    if (toTop) toTop.classList.toggle('show', y > 560);

    if (railFill) {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = clamp(y / max, 0, 1);
      if (Math.abs(progress - lastProgress) > 0.002) {
        railFill.style.transform = 'scaleY(' + progress.toFixed(4) + ')';
        lastProgress = progress;
      }
    }

    if (!sections.length) return;
    const doc = document.documentElement;
    const probe = y + window.innerHeight * 0.36;
    let current = sections[0];
    sections.forEach(section => {
      if (section.offsetTop <= probe) current = section;
    });
    if (y + window.innerHeight >= doc.scrollHeight - 4) current = sections[sections.length - 1];
    const id = current.id || '';
    if (id === lastSectionId) return;
    lastSectionId = id;
    navLinks.forEach(link => link.classList.toggle('active', link.dataset.nav === id));
    railLinks.forEach(link => link.classList.toggle('active', link.dataset.rail === id));
    moveNavIndicator();
  };

  let scrollTicking = false;
  const requestScrollState = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      scrollTicking = false;
      updateScrollState();
    });
  };
  updateScrollState();
  window.addEventListener('scroll', requestScrollState, { passive: true });
  window.addEventListener('resize', () => {
    lastSectionId = '';
    updateScrollState();
    moveNavIndicator();
  }, { passive: true });

  /* ------------------------------------------------------------------------
     2. Año del footer
     ------------------------------------------------------------------------ */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
     3. Reveals al entrar en pantalla
     ------------------------------------------------------------------------ */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealIO = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    revealEls.forEach(el => revealIO.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ------------------------------------------------------------------------
     4. Hero: lente líquida que sigue el cursor + botones magnéticos + spotlight
     ------------------------------------------------------------------------ */
  const hero = $('.hero');
  const lens = $('#heroLens');
  if (hero && lens && finePointer.matches && !reduceMotion.matches) {
    let lensRaf = 0;
    let lensX = 0;
    let lensY = 0;
    const paintLens = () => {
      lensRaf = 0;
      lens.style.setProperty('--lx', lensX.toFixed(1) + 'px');
      lens.style.setProperty('--ly', lensY.toFixed(1) + 'px');
    };
    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      const rect = hero.getBoundingClientRect();
      lensX = event.clientX - rect.left;
      lensY = event.clientY - rect.top;
      lens.classList.add('is-on');
      if (!lensRaf) lensRaf = window.requestAnimationFrame(paintLens);
    });
    hero.addEventListener('pointerleave', () => lens.classList.remove('is-on'));
    hero.addEventListener('pointerdown', () => {
      lens.style.setProperty('--ls', '.94');
      window.setTimeout(() => lens.style.setProperty('--ls', '1'), 180);
    });
    hero.addEventListener('pointerup', () => lens.style.setProperty('--ls', '1'));
  }

  if (finePointer.matches && !reduceMotion.matches) {
    /* Botones magnéticos */
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        const rect = el.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        el.style.setProperty('--mx', clamp(dx * 0.16, -6, 6).toFixed(1) + 'px');
        el.style.setProperty('--my', clamp(dy * 0.22, -4, 4).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });

    /* Spotlight de cristal */
    $$('.spotlight').forEach(el => {
      el.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', (event.clientX - rect.left).toFixed(0) + 'px');
        el.style.setProperty('--my', (event.clientY - rect.top).toFixed(0) + 'px');
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mx', '50%');
        el.style.setProperty('--my', '-20%');
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. YouTube: fachada ligera → reproductor solo al tocar "Reproducir"
     ------------------------------------------------------------------------ */
  $$('.yt-facade').forEach(facade => {
    facade.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const id = facade.dataset.yt;
      const frame = facade.closest('.yt-frame');
      if (!id || !frame) return;

      event.preventDefault();
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      iframe.title = facade.dataset.ytTitle || 'Set de Vanegas DJ en YouTube';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      iframe.setAttribute('loading', 'eager');
      frame.replaceChildren(iframe);
      iframe.focus({ preventScroll: true });
    });
  });

  /* ------------------------------------------------------------------------
     6. SoundCloud: reproductor incrustado en escritorio; en móvil abre la app/web
     ------------------------------------------------------------------------ */
  const scEmbed = $('#scEmbed');
  if (scEmbed && window.matchMedia('(min-width: 900px)').matches) {
    const iframe = document.createElement('iframe');
    iframe.className = 'sc-player';
    iframe.src = scEmbed.dataset.src;
    iframe.title = 'Vanegas DJ — DEEP LUXURY Lounge Elegante en SoundCloud';
    iframe.height = '166';
    iframe.setAttribute('scrolling', 'no');
    iframe.setAttribute('frameborder', 'no');
    iframe.allow = 'autoplay';
    scEmbed.replaceChildren(iframe);
  }

  /* ------------------------------------------------------------------------
     7. Mezcla: tabs de transiciones (Corte / Voz sola / Eco)
     ------------------------------------------------------------------------ */
  const fxTabs = $$('.fx-tab');
  const fxPanels = $$('[data-fx-panel]');
  const activateFx = (name, moveFocus = false) => {
    fxTabs.forEach(tab => {
      const on = tab.dataset.fx === name;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      if (on && moveFocus) tab.focus();
    });
    fxPanels.forEach(panel => {
      panel.hidden = panel.dataset.fxPanel !== name;
      panel.classList.toggle('is-active', panel.dataset.fxPanel === name);
    });
  };
  if (fxTabs.length) {
    fxTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateFx(tab.dataset.fx));
      tab.addEventListener('keydown', event => {
        let next = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % fxTabs.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + fxTabs.length) % fxTabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = fxTabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        activateFx(fxTabs[next].dataset.fx, true);
      });
    });
    activateFx(fxTabs.find(tab => tab.classList.contains('is-active'))?.dataset.fx || fxTabs[0].dataset.fx);
  }

  /* ------------------------------------------------------------------------
     9. Botón flotante para volver arriba
     ------------------------------------------------------------------------ */
  const toTopBtn = $('#toTop');
  if (toTopBtn) {
    toTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  }
})();
