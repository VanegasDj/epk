/* ==========================================================================
   VANEGAS DJ — EPK 2027 · AFTER HOURS OS (NEO)
   Interacciones: luz líquida en el hero, botones magnéticos, spotlight de
   cristal, capítulos de la noche, tabs de transiciones, reproductores,
   reserva en 3 pasos y envío por WhatsApp.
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
     8. Reserva en 3 pasos (mismo flujo validado del EPK v2)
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
  const stepLabel = $('#formStepLabel');
  const stepDots = $$('.form-step-dot');
  const stepPanels = $$('.form-step[data-step-panel]');
  const summaryBox = $('#bookingSummary');
  const copyBtn = $('#copyBooking');
  const TOTAL_STEPS = 3;

  let selectedPlan = '';
  let applyingPlan = false;
  let currentStep = 1;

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

  const copyText = async text => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) { /* método clásico */ }
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, area.value.length);
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (error) {
      return false;
    }
  };

  const today = new Date();
  const pad2 = n => String(n).padStart(2, '0');
  const todayISO = today.getFullYear() + '-' + pad2(today.getMonth() + 1) + '-' + pad2(today.getDate());
  if (dateInput) dateInput.min = todayISO;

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

  const stepDefaults = {
    1: { focus: () => dateInput, note: 'Elige día, hora y duración. Después vemos el lugar.' },
    2: { focus: () => placeInput, note: 'Cuéntame dónde es y cualquier detalle que ayude.' },
    3: { focus: () => nameInput, note: 'Revisa el resumen y envía tu solicitud por WhatsApp.' }
  };

  const addSummaryRow = (list, label, value) => {
    if (!value) return;
    const row = document.createElement('div');
    row.className = 'sum-row';
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    row.append(dt, dd);
    list.append(row);
  };

  const renderSummary = () => {
    if (!summaryBox) return;
    summaryBox.replaceChildren();
    const title = document.createElement('p');
    title.className = 'sum-title';
    title.textContent = 'Resumen de tu reserva';
    const list = document.createElement('dl');
    list.style.margin = '0';
    addSummaryRow(list, 'Evento', typeSelect ? typeSelect.value : '');
    addSummaryRow(list, 'Duración', durationSelect ? durationSelect.value : '');
    addSummaryRow(list, 'Día', formatDate(dateInput ? dateInput.value : ''));
    addSummaryRow(list, 'Hora', formatTime(timeInput ? timeInput.value : ''));
    addSummaryRow(list, 'Lugar', placeInput ? placeInput.value.trim() : '');
    addSummaryRow(list, 'Plan', selectedPlan);
    addSummaryRow(list, 'A nombre de', nameInput ? nameInput.value.trim() : '');
    addSummaryRow(list, 'Detalles', messageInput ? messageInput.value.trim() : '');
    summaryBox.append(title, list);
  };

  const validateStep = (step, { focus = true } = {}) => {
    let ok = true;
    let firstInvalid = null;
    const fail = input => {
      markInvalid(input);
      if (!firstInvalid) firstInvalid = input;
    };

    if (step === 1) {
      [dateInput, timeInput].forEach(clearInvalid);
      if (!dateInput || !dateInput.value.trim()) { fail(dateInput); ok = false; }
      if (!timeInput || !timeInput.value.trim()) { fail(timeInput); ok = false; }
      if (dateInput && dateInput.value && dateInput.value < todayISO) { fail(dateInput); ok = false; }
      if (!ok) {
        const past = dateInput && dateInput.value && dateInput.value < todayISO;
        setNote(past ? 'Elige una fecha de hoy en adelante.' : 'Elige día y hora para tu evento.', 'error');
      }
    } else if (step === 2) {
      clearInvalid(placeInput);
      if (!placeInput || !placeInput.value.trim()) { fail(placeInput); ok = false; }
      if (!ok) setNote('Cuéntame el lugar: local, dirección o ciudad.', 'error');
    } else if (step === 3) {
      clearInvalid(nameInput);
      if (!nameInput || !nameInput.value.trim()) { fail(nameInput); ok = false; }
      if (!ok) setNote('Escribe tu nombre para la reserva.', 'error');
    }

    if (!ok) {
      if (formFallback) formFallback.hidden = true;
      if (focus && firstInvalid) firstInvalid.focus();
    }
    return ok;
  };

  const goToStep = (step, { focus = true } = {}) => {
    const target = clamp(Number(step) || 1, 1, TOTAL_STEPS);
    currentStep = target;
    if (form) form.dataset.step = String(target);
    if (stepLabel) stepLabel.textContent = 'PASO ' + target + ' DE ' + TOTAL_STEPS;
    stepPanels.forEach(panel => {
      panel.hidden = Number(panel.dataset.stepPanel) !== target;
    });
    stepDots.forEach(dot => {
      const dotStep = Number(dot.dataset.stepDot);
      const btn = $('.form-step-btn', dot);
      dot.classList.toggle('is-current', dotStep === target);
      dot.classList.toggle('is-done', dotStep < target);
      if (btn) {
        btn.disabled = dotStep >= target;
        if (dotStep === target) btn.setAttribute('aria-current', 'step');
        else btn.removeAttribute('aria-current');
      }
    });
    if (formFallback) formFallback.hidden = true;
    if (target === 3) renderSummary();
    const defaults = stepDefaults[target];
    if (defaults) setNote(defaults.note, '');
    if (focus && defaults) {
      window.setTimeout(() => {
        const el = defaults.focus && defaults.focus();
        if (el) el.focus({ preventScroll: true });
      }, reduceMotion.matches ? 0 : 70);
    }
  };

  /* Planes → preseleccionar duración/tipo, volver al paso 1 y llevar al formulario */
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

      if (form) goToStep(1, { focus: false });
      if (formFallback) formFallback.hidden = true;
      setNote('Plan seleccionado: ' + selectedPlan + '. Completa día, hora y lugar.', 'ok');

      const target = $('#reserva');
      if (target) {
        target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      }
      window.setTimeout(() => {
        if (dateInput) dateInput.focus({ preventScroll: true });
      }, reduceMotion.matches ? 0 : 700);
    });
  });

  if (durationSelect) {
    durationSelect.addEventListener('change', () => {
      if (!applyingPlan) selectedPlan = '';
    });
  }

  /* Pasos: continuar, atrás y puntos completados */
  $$('.form-next').forEach(btn => {
    btn.addEventListener('click', () => {
      if (validateStep(currentStep)) goToStep(currentStep + 1);
    });
  });

  $$('.form-back').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.back) || currentStep - 1;
      if (target >= 1) goToStep(target);
    });
  });

  stepDots.forEach(dot => {
    const btn = $('.form-step-btn', dot);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const target = Number(dot.dataset.stepDot);
      if (target >= 1 && target < currentStep) goToStep(target);
    });
  });

  [nameInput, dateInput, timeInput, placeInput].forEach(input => {
    if (!input) return;
    input.addEventListener('input', () => clearInvalid(input));
    input.addEventListener('change', () => clearInvalid(input));
  });
  if (nameInput) {
    nameInput.addEventListener('input', () => {
      if (currentStep === 3) renderSummary();
    });
  }

  /* Copiar resumen */
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      copyText(buildBookingMessage()).then(ok => {
        if (!ok) {
          setNote('No se pudo copiar automáticamente. Mantén pulsado el resumen para copiarlo.', 'error');
          return;
        }
        const original = copyBtn.innerHTML;
        copyBtn.classList.add('is-copied');
        copyBtn.textContent = '✓ Resumen copiado';
        setNote('Resumen copiado. Puedes pegarlo en un chat o correo.', 'ok');
        window.setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyBtn.innerHTML = original;
        }, 1800);
      });
    });
  }

  /* Validación y envío a WhatsApp (solo en el paso 3) */
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();

      if (currentStep < 3) {
        if (validateStep(currentStep)) goToStep(currentStep + 1);
        return;
      }

      if (!validateStep(1, { focus: false })) {
        goToStep(1, { focus: false });
        validateStep(1);
        return;
      }
      if (!validateStep(2, { focus: false })) {
        goToStep(2, { focus: false });
        validateStep(2);
        return;
      }
      if (!validateStep(3)) return;

      const message = buildBookingMessage();
      const url = WHATSAPP_BASE + '?text=' + encodeURIComponent(message);

      if (formFallback) {
        formFallback.href = url;
        formFallback.hidden = false;
      }
      setNote('Abrimos WhatsApp con tu solicitud lista para enviar. Si no se abre, toca el enlace de abajo.', 'ok');

      const opened = window.open(url, '_blank', 'noopener,noreferrer');
      if (!opened) {
        setNote('Tu solicitud está lista. Toca el enlace de abajo para abrir WhatsApp.', 'ok');
      }
    });

    goToStep(1, { focus: false });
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
