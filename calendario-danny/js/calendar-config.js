/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - CONFIGURACIÓN CENTRAL Y PROTECCIÓN POR FECHA
 * Ruta: js/calendar-config.js
 * Funcionalidad:
 *   - Configuración centralizada de los 15 días del calendario.
 *   - Cálculo de disponibilidad en zona horaria America/Managua (UTC-6, 00:00:00).
 *   - Formateo de cuenta regresiva sin valores negativos.
 *   - Protección automática de acceso directo a las páginas individuales (dia-XX.html).
 */

(function (global) {
  'use strict';

  var TIMEZONE = 'America/Managua';
  var LOCK_MESSAGE = 'Todavía falta un poquito para descubrir este detalle, Danny. La paciencia también forma parte de esta pequeña aventura. ♡';

  /**
   * Configuración centralizada de los 15 días.
   * Para habilitar un nuevo día (11-15), basta con actualizar `url`, `title` e `implemented: true`.
   */
  var DAYS = [
    { day: 1, unlockDate: '2026-12-01', title: 'Un comienzo para ti', url: 'dia-01.html', implemented: true },
    { day: 2, unlockDate: '2026-12-02', title: 'Una melodía para ti', url: 'dia-02.html', implemented: true },
    { day: 3, unlockDate: '2026-12-03', title: 'Una flor para ti', url: 'dia-03.html', implemented: true },
    { day: 4, unlockDate: '2026-12-04', title: 'La belleza de mi universo', url: 'dia-04.html', implemented: true },
    { day: 5, unlockDate: '2026-12-05', title: 'Un universo entero para ti', url: 'dia-05.html', implemented: true },
    { day: 6, unlockDate: '2026-12-06', title: 'Donde florece mi universo', url: 'dia-06.html', implemented: true },
    { day: 7, unlockDate: '2026-12-07', title: 'El jardín que florece por ti', url: 'dia-07.html', implemented: true },
    { day: 8, unlockDate: '2026-12-08', title: 'La constelación que lleva tu nombre', url: 'dia-08.html', implemented: true },
    { day: 9, unlockDate: '2026-12-09', title: 'Un amanecer contigo', url: 'dia-09.html', implemented: true },
    { day: 10, unlockDate: '2026-12-10', title: 'Una canción para ti', url: 'dia-10.html', implemented: true },
    { day: 11, unlockDate: '2026-12-11', title: 'Un corazón bajo las estrellas', url: 'dia-11.html', implemented: true },
    { day: 12, unlockDate: '2026-12-12', title: 'Un cariño que crece con cada día', url: 'dia-12.html', implemented: true },
    { day: 13, unlockDate: '2026-12-13', title: 'Construyendo una vida para ti', url: 'dia-13.html', implemented: true },
    { day: 14, unlockDate: '2026-12-14', title: 'Un anochecer contigo', url: 'dia-14.html', implemented: true },
    { day: 15, unlockDate: '2026-12-15', title: 'El día de alguien muy especial', url: 'dia-15.html', implemented: true, previewUnlocked: true }
  ];

  /**
   * Convierte una fecha 'YYYY-MM-DD' al instante exacto de las 00:00:00 en America/Managua (UTC-6).
   * @param {string} dateStr
   * @returns {number} Timestamp en milisegundos (UTC epoch)
   */
  function getUnlockTimestamp(dateStr) {
    return new Date(dateStr + 'T00:00:00-06:00').getTime();
  }

  /**
   * Obtiene la fecha actual (YYYY-MM-DD) en la zona horaria America/Managua.
   * @param {number} [nowMs]
   * @returns {string}
   */
  function getManaguaDateString(nowMs) {
    var ms = typeof nowMs === 'number' ? nowMs : Date.now();
    try {
      var parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(new Date(ms));

      var y = '', m = '', d = '';
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'year') y = parts[i].value;
        if (parts[i].type === 'month') m = parts[i].value;
        if (parts[i].type === 'day') d = parts[i].value;
      }
      return y + '-' + m + '-' + d;
    } catch (e) {
      // Fallback UTC-6 fijo si Intl no estuviera disponible
      var shifted = new Date(ms - 6 * 3600 * 1000);
      return shifted.toISOString().slice(0, 10);
    }
  }

  /**
   * Determina el estado de un día:
   * - 'locked': aún no llega su fecha (00:00 America/Managua)
   * - 'available': ya llegó su fecha y está implementado
   * - 'preparing': ya llegó su fecha pero su contenido aún está en preparación
   * @param {object} dayConfig
   * @param {number} [nowMs]
   * @returns {'locked' | 'available' | 'preparing'}
   */
  function getDayStatus(dayConfig, nowMs) {
    if (!dayConfig) return 'locked';
    if (dayConfig.previewUnlocked) {
      return dayConfig.implemented ? 'available' : 'preparing';
    }
    var currentMs = typeof nowMs === 'number' ? nowMs : Date.now();
    var unlockMs = getUnlockTimestamp(dayConfig.unlockDate);

    if (currentMs < unlockMs) {
      return 'locked';
    }
    return dayConfig.implemented ? 'available' : 'preparing';
  }

  /**
   * Formatea el tiempo restante hasta el desbloqueo.
   * Nunca retorna valores negativos.
   * @param {number} diffMs - Milisegundos restantes
   * @returns {string}
   */
  function formatCountdown(diffMs) {
    if (typeof diffMs !== 'number' || diffMs <= 0) {
      return '¡Ya está disponible! ♡';
    }

    var totalSeconds = Math.ceil(diffMs / 1000);
    if (totalSeconds <= 0) {
      return '¡Ya está disponible! ♡';
    }

    // Menos de 1 minuto: mostrar segundos exactos
    if (totalSeconds < 60) {
      return (totalSeconds === 1 ? 'Falta 1 segundo' : 'Faltan ' + totalSeconds + ' segundos');
    }

    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);

    if (days > 0) {
      var dayPart = days === 1 ? '1 día' : days + ' días';
      if (hours > 0) {
        var hourPart = hours === 1 ? '1 hora' : hours + ' horas';
        return (days === 1 ? 'Falta ' : 'Faltan ') + dayPart + ', ' + hourPart;
      }
      return (days === 1 ? 'Falta ' : 'Faltan ') + dayPart;
    }

    if (hours > 0) {
      var hPart = hours === 1 ? '1 hora' : hours + ' horas';
      if (minutes > 0) {
        var mPart = minutes === 1 ? '1 minuto' : minutes + ' minutos';
        return (hours === 1 ? 'Falta ' : 'Faltan ') + hPart + ', ' + mPart;
      }
      return (hours === 1 ? 'Falta ' : 'Faltan ') + hPart;
    }

    return (minutes === 1 ? 'Falta 1 minuto' : 'Faltan ' + minutes + ' minutos');
  }

  /**
   * Busca la configuración de un día por su número (1..15).
   * @param {number} dayNumber
   * @returns {object|null}
   */
  function getDayConfig(dayNumber) {
    var num = Number(dayNumber);
    for (var i = 0; i < DAYS.length; i++) {
      if (DAYS[i].day === num) return DAYS[i];
    }
    return null;
  }

  /**
   * Protege una página individual (dia-XX.html) contra acceso anticipado.
   * Si se invoca desde <head>, bloquea la renderización del contenido antes del primer paint
   * y muestra una pantalla elegante de espera con desbloqueo automático a medianoche.
   * @param {number} dayNumber
   */
  function protectDayPage(dayNumber) {
    if (typeof document === 'undefined') return;
    var dayConfig = getDayConfig(dayNumber);
    if (!dayConfig) return;

    var status = getDayStatus(dayConfig, Date.now());
    if (status === 'available') return;

    var root = document.documentElement;
    root.classList.add('day-access-locked');

    var guardStyle = document.createElement('style');
    guardStyle.id = 'day-guard-style';
    guardStyle.textContent = [
      'html.day-access-locked body > *:not(#day-guard-overlay) { display: none !important; }',
      'html.day-access-locked body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #fff5f8 0%, #f6effb 50%, #fdf2ea 100%); font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif; color: #4a2c3a; padding: 1.5rem; box-sizing: border-box; }',
      '#day-guard-overlay { max-width: 520px; width: 100%; background: rgba(255, 253, 252, 0.94); border: 1.5px solid rgba(249, 197, 209, 0.75); border-radius: 28px; padding: 2.5rem 2rem; text-align: center; box-shadow: 0 24px 60px -15px rgba(130, 70, 95, 0.25); backdrop-filter: blur(12px); animation: guardFadeIn 0.6s ease both; }',
      '@keyframes guardFadeIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }',
      '.guard-lock-badge { display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(135deg, #fde8ed, #eae3f7); font-size: 1.5rem; margin-bottom: 1.15rem; box-shadow: 0 6px 18px rgba(212, 130, 154, 0.2); }',
      '.guard-day-label { display: block; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.14em; color: #b8627d; font-weight: 600; margin-bottom: 0.5rem; }',
      '.guard-message { font-family: "Cormorant Garamond", Georgia, serif; font-size: clamp(1.35rem, 3.2vw, 1.7rem); line-height: 1.45; color: #4a2c3a; margin: 0 0 1.25rem; font-weight: 600; }',
      '.guard-countdown { display: inline-block; padding: 0.45rem 1rem; border-radius: 999px; background: rgba(249, 197, 209, 0.28); color: #8f4860; font-size: 0.88rem; font-weight: 500; margin-bottom: 1.75rem; font-variant-numeric: tabular-nums; }',
      '.guard-back-btn { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.8rem 1.65rem; border-radius: 999px; background: linear-gradient(135deg, #d4829a, #b8627d); color: #ffffff; text-decoration: none; font-weight: 500; font-size: 0.92rem; box-shadow: 0 10px 24px rgba(184, 98, 125, 0.28); transition: transform 0.2s ease, box-shadow 0.2s ease; }',
      '.guard-back-btn:hover { transform: translateY(-2px); box-shadow: 0 14px 28px rgba(184, 98, 125, 0.36); }'
    ].join('\n');
    (document.head || root).appendChild(guardStyle);

    function mountOverlay() {
      if (!document.body) return;
      // Silenciar cualquier audio/video en caso de existir en el DOM
      var mediaEls = document.querySelectorAll('audio, video');
      for (var i = 0; i < mediaEls.length; i++) {
        try {
          mediaEls[i].pause();
          mediaEls[i].autoplay = false;
        } catch (err) {}
      }

      var overlay = document.getElementById('day-guard-overlay');
      if (!overlay) {
        overlay = document.createElement('section');
        overlay.id = 'day-guard-overlay';
        overlay.setAttribute('aria-live', 'polite');

        var currentStatus = getDayStatus(dayConfig, Date.now());
        var unlockMs = getUnlockTimestamp(dayConfig.unlockDate);
        var subtitleText = currentStatus === 'preparing'
          ? 'Contenido en preparación ♡'
          : formatCountdown(unlockMs - Date.now());

        overlay.innerHTML =
          '<div class="guard-lock-badge" aria-hidden="true">🔒</div>' +
          '<span class="guard-day-label">Día ' + String(dayConfig.day).padStart(2, '0') + ' · Diciembre</span>' +
          '<p class="guard-message">' + LOCK_MESSAGE + '</p>' +
          '<div class="guard-countdown" id="guard-countdown-text">' + subtitleText + '</div><br>' +
          '<a href="calendario.html" class="guard-back-btn">← Volver al calendario</a>';

        document.body.appendChild(overlay);
      }

      // Vigilar el paso del tiempo para desbloquear automáticamente a medianoche
      var timerId = setInterval(function () {
        var now = Date.now();
        var nextStatus = getDayStatus(dayConfig, now);
        if (nextStatus === 'available') {
          clearInterval(timerId);
          window.location.reload();
          return;
        }
        var countdownEl = document.getElementById('guard-countdown-text');
        if (countdownEl && nextStatus === 'locked') {
          countdownEl.textContent = formatCountdown(getUnlockTimestamp(dayConfig.unlockDate) - now);
        }
      }, 1000);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountOverlay);
    } else {
      mountOverlay();
    }
  }

  var api = {
    TIMEZONE: TIMEZONE,
    LOCK_MESSAGE: LOCK_MESSAGE,
    DAYS: DAYS,
    getUnlockTimestamp: getUnlockTimestamp,
    getManaguaDateString: getManaguaDateString,
    getDayStatus: getDayStatus,
    formatCountdown: formatCountdown,
    getDayConfig: getDayConfig,
    protectDayPage: protectDayPage
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.CalendarCore = api;

  // Auto-ejecución si el tag <script> incluye data-protect-day="N"
  if (typeof document !== 'undefined' && document.currentScript) {
    var protectAttr = document.currentScript.getAttribute('data-protect-day');
    if (protectAttr) {
      protectDayPage(Number(protectAttr));
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
