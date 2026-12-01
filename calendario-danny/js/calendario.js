/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - LÓGICA DEL CALENDARIO
 * Ruta: js/calendario.js
 * Funcionalidad:
 *   - Renderizado dinámico de los 15 días desde CalendarCore.DAYS.
 *   - Cuenta regresiva en tiempo real (zona horaria America/Managua).
 *   - Desbloqueo automático a medianoche sin recargar la página.
 *   - Bloqueo y notificaciones delicadas para días futuros o en preparación.
 */

(function () {
  'use strict';

  var core = window.CalendarCore;
  if (!core) return;

  var calendarGrid = document.getElementById('calendar-grid');
  var toast = document.getElementById('calendar-toast');
  var toastTimeout = null;

  // Estado previo de cada día para detectar transiciones a medianoche sin reconstruir toda la grilla
  var cardStates = {};

  /**
   * Muestra notificación delicada para días no disponibles o en preparación.
   * @param {string} message
   */
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add('toast-visible');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () {
      toast.classList.remove('toast-visible');
      setTimeout(function () {
        toast.hidden = true;
      }, 350);
    }, 2600);
  }

  /**
   * Crea el elemento DOM correspondiente al estado actual de un día.
   * @param {object} dayConfig
   * @param {'locked'|'available'|'preparing'} status
   * @param {number} nowMs
   * @param {boolean} [justUnlocked]
   * @returns {HTMLElement}
   */
  function createDayCardElement(dayConfig, status, nowMs, justUnlocked) {
    var paddedDay = String(dayConfig.day).padStart(2, '0');
    var isAvailable = status === 'available';
    var el = document.createElement(isAvailable ? 'a' : 'article');

    el.setAttribute('data-day', String(dayConfig.day));
    el.setAttribute('data-status', status);
    el.id = 'card-day-' + dayConfig.day;

    if (isAvailable) {
      el.className = 'day-card day-active' + (justUnlocked ? ' day-just-unlocked' : '');
      el.href = dayConfig.url;
      el.setAttribute('aria-label', 'Día ' + dayConfig.day + ': ' + dayConfig.title + '. ¡Ya está disponible!');

      var todayStr = core.getManaguaDateString(nowMs);
      var badgeHtml = dayConfig.unlockDate === todayStr
        ? '<span class="day-badge-unlocked">Hoy ♡</span>'
        : '';

      el.innerHTML =
        badgeHtml +
        '<span class="day-label">Día</span>' +
        '<span class="day-number">' + paddedDay + '</span>' +
        '<span class="day-status">¡Ya está disponible! ♡</span>';
    } else if (status === 'preparing') {
      el.className = 'day-card day-preparing';
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', 'Día ' + dayConfig.day + ': ' + dayConfig.title + '. Contenido en preparación.');

      el.innerHTML =
        '<span class="day-lock-icon" aria-hidden="true">✨</span>' +
        '<span class="day-label">Día</span>' +
        '<span class="day-number">' + paddedDay + '</span>' +
        '<span class="day-status">Contenido en preparación ♡</span>';
    } else {
      var unlockMs = core.getUnlockTimestamp(dayConfig.unlockDate);
      var countdownText = core.formatCountdown(unlockMs - nowMs);

      el.className = 'day-card day-locked';
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', 'Día ' + dayConfig.day + ': Aún no disponible. ' + countdownText);

      el.innerHTML =
        '<span class="day-lock-icon" aria-hidden="true">🔒</span>' +
        '<span class="day-label">Día</span>' +
        '<span class="day-number">' + paddedDay + '</span>' +
        '<span class="day-countdown" data-countdown-day="' + dayConfig.day + '">' + countdownText + '</span>';
    }

    return el;
  }

  /**
   * Inicializa la cuadrícula completa a partir de CalendarCore.DAYS.
   */
  function initCalendar(nowMs) {
    if (!calendarGrid) return;
    var currentMs = typeof nowMs === 'number' ? nowMs : Date.now();
    calendarGrid.innerHTML = '';

    for (var i = 0; i < core.DAYS.length; i++) {
      var dayConfig = core.DAYS[i];
      var status = core.getDayStatus(dayConfig, currentMs);
      var cardEl = createDayCardElement(dayConfig, status, currentMs, false);
      calendarGrid.appendChild(cardEl);
      cardStates[dayConfig.day] = {
        status: status,
        el: cardEl
      };
    }
  }

  /**
   * Actualiza cuentas regresivas cada segundo y desbloquea automáticamente al cambiar la fecha.
   */
  function updateCalendarTick(nowMs) {
    if (!calendarGrid) return;
    var currentMs = typeof nowMs === 'number' ? nowMs : Date.now();

    for (var i = 0; i < core.DAYS.length; i++) {
      var dayConfig = core.DAYS[i];
      var prev = cardStates[dayConfig.day];
      var nextStatus = core.getDayStatus(dayConfig, currentMs);

      if (!prev || prev.status !== nextStatus) {
        var justUnlocked = prev && prev.status === 'locked' && nextStatus === 'available';
        var newCard = createDayCardElement(dayConfig, nextStatus, currentMs, justUnlocked);
        if (prev && prev.el && prev.el.parentNode === calendarGrid) {
          calendarGrid.replaceChild(newCard, prev.el);
        } else {
          calendarGrid.appendChild(newCard);
        }
        cardStates[dayConfig.day] = {
          status: nextStatus,
          el: newCard
        };
      } else if (nextStatus === 'locked') {
        var countdownEl = prev.el.querySelector('.day-countdown');
        if (countdownEl) {
          var unlockMs = core.getUnlockTimestamp(dayConfig.unlockDate);
          countdownEl.textContent = core.formatCountdown(unlockMs - currentMs);
        }
      }
    }
  }

  function handleLockedInteraction(card, e) {
    var status = card.getAttribute('data-status');
    if (status === 'available') return;

    e.preventDefault();
    if (status === 'preparing') {
      showToast('Este detalle aún está en preparación con mucho cariño ♡');
    } else {
      var dayNumber = Number(card.getAttribute('data-day'));
      var dayConfig = core.getDayConfig(dayNumber);
      var remaining = dayConfig ? core.formatCountdown(core.getUnlockTimestamp(dayConfig.unlockDate) - Date.now()) : '';
      showToast('Aún no disponible · ' + remaining + ' ♡');
    }
  }

  if (calendarGrid) {
    initCalendar(Date.now());
    setInterval(function () {
      updateCalendarTick(Date.now());
    }, 1000);

    calendarGrid.addEventListener('click', function (e) {
      var card = e.target.closest('.day-card');
      if (!card) return;
      handleLockedInteraction(card, e);
    });

    calendarGrid.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var card = e.target.closest('.day-card');
        if (!card) return;
        handleLockedInteraction(card, e);
      }
    });
  }
})();
