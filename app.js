/* ==========================================================================
   VANEGAS DJ — EPK 2027
   Interacciones: header, reveals, navegación activa, planes → reserva,
   formulario de reserva por WhatsApp (día, hora y lugar).
   ========================================================================== */
(() => {
  'use strict';

  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const WHATSAPP_NUMBER = '573008543156';
  const WHATSAPP_BASE = 'https://wa.me/' + WHATSAPP_NUMBER;

  /* ------------------------------------------------------------------------
     1. Header con fondo al hacer scroll
     ------------------------------------------------------------------------ */
  const head = $('#siteHead');
  const navLinks = $$('.nav a[data-nav]');
  const onScroll = () => {
    if (head) head.classList.toggle('is-stuck', window.scrollY > 24);
    if (window.scrollY < window.innerHeight * 0.55) {
      navLinks.forEach(link => link.classList.remove('active'));
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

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
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => revealIO.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ------------------------------------------------------------------------
     4. Navegación activa según la sección visible
     ------------------------------------------------------------------------ */
  const navSections = navLinks
    .map(link => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length) {
    const navIO = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.dataset.nav === entry.target.id);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    navSections.forEach(section => navIO.observe(section));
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
     7. Planes → preseleccionar duración/tipo y llevar al formulario
     ------------------------------------------------------------------------ */
  const form = $('#bookingForm');
  const nameInput = $('#bName');
  const typeSelect = $('#bType');
  const dateInput = $('#bDate');
  const timeInput = $('#bTime');
  const placeInput = $('#bPlace');
  const durationSelect = $('#bDuration');
  const messageInput = $('#bMessage');
  const formNote = $('#formNote');
  const formFallback = $('#formFallback');

  let selectedPlan = '';
  let applyingPlan = false;

  const setNote = (text, state = '') => {
    if (!formNote) return;
    formNote.textContent = text;
    formNote.classList.toggle('is-error', state === 'error');
    formNote.classList.toggle('is-ok', state === 'ok');
  };

  const clearInvalid = input => {
    if (!input) return;
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
  };

  const markInvalid = input => {
    if (!input) return;
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
  };

  $$('.plan-btn').forEach(button => {
    button.addEventListener('click', () => {
      selectedPlan = button.dataset.plan || '';
      applyingPlan = true;

      if (typeSelect && button.dataset.type) {
        const typeOption = $$('option', typeSelect).find(opt => opt.value === button.dataset.type || opt.textContent.trim() === button.dataset.type);
        if (typeOption) typeSelect.value = typeOption.value;
      }
      if (durationSelect && button.dataset.duration) {
        const durationOption = $$('option', durationSelect).find(opt => opt.value === button.dataset.duration || opt.textContent.trim() === button.dataset.duration);
        if (durationOption) durationSelect.value = durationOption.value;
      }

      applyingPlan = false;

      if (formFallback) formFallback.hidden = true;
      setNote('Plan seleccionado: ' + selectedPlan + '. Completa día, hora y lugar.', 'ok');

      const target = $('#reserva');
      if (target) {
        target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      }
      window.setTimeout(() => {
        if (dateInput) dateInput.focus({ preventScroll: true });
      }, reduceMotion.matches ? 0 : 650);
    });
  });

  if (durationSelect) {
    durationSelect.addEventListener('change', () => {
      if (!applyingPlan) selectedPlan = '';
    });
  }

  /* ------------------------------------------------------------------------
     7. Fecha mínima = hoy
     ------------------------------------------------------------------------ */
  const today = new Date();
  const pad2 = n => String(n).padStart(2, '0');
  const todayISO = today.getFullYear() + '-' + pad2(today.getMonth() + 1) + '-' + pad2(today.getDate());
  if (dateInput) dateInput.min = todayISO;

  /* ------------------------------------------------------------------------
     8. Formato de fecha y hora para el mensaje
     ------------------------------------------------------------------------ */
  const formatDate = value => {
    if (!value) return '';
    const parts = value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return value;
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    try {
      const formatted = new Intl.DateTimeFormat('es-CO', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      }).format(date);
      return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    } catch (error) {
      return value;
    }
  };

  const formatTime = value => {
    if (!value) return '';
    const parts = value.split(':').map(Number);
    if (parts.length < 2 || parts.some(Number.isNaN)) return value;
    const date = new Date(2000, 0, 1, parts[0], parts[1]);
    try {
      return new Intl.DateTimeFormat('es-CO', {
        hour: 'numeric', minute: '2-digit', hour12: true
      }).format(date);
    } catch (error) {
      return value;
    }
  };

  const buildBookingMessage = () => {
    const lines = [
      'Hola Vanegas DJ, quiero reservar una fecha.',
      '',
      '• Nombre: ' + nameInput.value.trim(),
      '• Tipo de evento: ' + typeSelect.value,
      '• Día: ' + formatDate(dateInput.value),
      '• Hora: ' + formatTime(timeInput.value),
      '• Lugar: ' + placeInput.value.trim(),
      '• Duración: ' + durationSelect.value
    ];
    if (selectedPlan) lines.push('• Plan de interés: ' + selectedPlan);
    const details = messageInput.value.trim();
    if (details) lines.push('• Detalles: ' + details);
    return lines.join('\n');
  };

  /* ------------------------------------------------------------------------
     9. Validación y envío a WhatsApp
     ------------------------------------------------------------------------ */
  [nameInput, dateInput, timeInput, placeInput].forEach(input => {
    if (!input) return;
    input.addEventListener('input', () => clearInvalid(input));
    input.addEventListener('change', () => clearInvalid(input));
  });

  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();

      const required = [nameInput, dateInput, timeInput, placeInput];
      required.forEach(clearInvalid);

      const missing = required.filter(input => !input || !input.value.trim());
      const dateIsPast = dateInput && dateInput.value && dateInput.value < todayISO;

      if (missing.length) {
        missing.forEach(markInvalid);
        setNote('Completa nombre, día, hora y lugar para armar tu reserva.', 'error');
        if (formFallback) formFallback.hidden = true;
        if (missing[0]) missing[0].focus();
        return;
      }

      if (dateIsPast) {
        markInvalid(dateInput);
        setNote('Elige una fecha de hoy en adelante.', 'error');
        if (formFallback) formFallback.hidden = true;
        dateInput.focus();
        return;
      }

      const message = buildBookingMessage();
      const url = WHATSAPP_BASE + '?text=' + encodeURIComponent(message);

      if (formFallback) {
        formFallback.href = url;
        formFallback.hidden = false;
      }
      setNote('Abrimos WhatsApp con tu solicitud lista para enviar. Si no se abre, toca el enlace de abajo.', 'ok');

      const opened = window.open(url, '_blank', 'noopener,noreferrer');
      if (!opened) {
        // Si el navegador bloquea la pestaña, el enlace de respaldo queda visible.
        setNote('Tu solicitud está lista. Toca el enlace de abajo para abrir WhatsApp.', 'ok');
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Botón flotante para volver arriba
     ------------------------------------------------------------------------ */
  const toTop = $('#toTop');
  const toggleToTop = () => {
    if (toTop) toTop.classList.toggle('show', window.scrollY > 520);
  };
  toggleToTop();
  window.addEventListener('scroll', toggleToTop, { passive: true });
  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  }
})();
