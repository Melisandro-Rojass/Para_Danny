/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ — DÍA 14: UN ANOCHECER CONTIGO
 * Ruta: js/dia-14.js
 * Funcionalidad:
 *   - Paisaje marino animado al anochecer (cielo rosa/naranja/violeta, estrellas, olas suaves y reflejos cálidos).
 *   - Transición suave desde la introducción hacia la presentación y reproductor HTML5 16:9.
 *   - Controles completos sin autoplay, preservando audio y último fotograma al finalizar ('ended').
 */

(function () {
  'use strict';

  var canvas = document.getElementById('dusk-beach-canvas');
  var introScreen = document.getElementById('dusk-intro-screen');
  var btnContemplate = document.getElementById('btn-contemplate-dusk');
  var mainWrapper = document.getElementById('dusk-main-wrapper');

  var playerFrame = document.getElementById('dusk-player-frame');
  var videoEl = document.getElementById('dusk-video');
  var btnCenterPlay = document.getElementById('btn-center-play');
  var unavailableNotice = document.getElementById('video-unavailable-notice');

  var btnPlayPause = document.getElementById('btn-play-pause');
  var playPauseIcon = document.getElementById('play-pause-icon');
  var btnRestart = document.getElementById('btn-restart');
  var btnMute = document.getElementById('btn-mute');
  var muteIcon = document.getElementById('mute-icon');
  var volumeSlider = document.getElementById('volume-slider');
  var btnFullscreen = document.getElementById('btn-fullscreen');

  var progressWrap = document.getElementById('progress-wrap');
  var progressFill = document.getElementById('progress-fill');
  var progressThumb = document.getElementById('progress-thumb');
  var currentTimeEl = document.getElementById('current-time');
  var totalDurationEl = document.getElementById('total-duration');

  var finalDedication = document.getElementById('dusk-final-dedication');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var videoAvailable = true;
  var isDraggingProgress = false;

  /* ======================================================================
     1. CANVAS AMBIENTAL: PLAYA AL ANOCHECER, ESTRELLAS Y OLAS SUTILES
     ====================================================================== */
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var W = 0;
    var H = 0;
    var animId = null;
    var tick = 0;

    var stars = [];
    var particles = [];

    function initScene() {
      stars = [];
      particles = [];

      var starCount = Math.min(75, Math.floor((W * H) / 16000));
      for (var i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H * 0.48,
          r: 0.7 + Math.random() * 1.3,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.02
        });
      }

      var particleCount = W < 600 ? 12 : 20;
      for (var p = 0; p < particleCount; p++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H * 0.85,
          r: 1.4 + Math.random() * 2,
          vy: -(0.12 + Math.random() * 0.22),
          vx: (Math.random() - 0.5) * 0.18,
          alpha: 0.2 + Math.random() * 0.35,
          color: Math.random() < 0.5 ? '#fad3df' : '#f5d292'
        });
      }
    }

    function resizeCanvas() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
      initScene();
    }

    function renderDuskScene() {
      tick += 0.016;
      ctx.clearRect(0, 0, W, H);

      var horizonY = H * 0.64;

      // Estrellas apareciendo en la parte alta del cielo
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var alpha = prefersReducedMotion
          ? 0.55
          : 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(tick * 60 * s.speed + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fff5f2';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Reflejo cálido del anochecer sobre el océano
      ctx.globalAlpha = 1;
      var seaGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      seaGrad.addColorStop(0, 'rgba(130, 62, 98, 0.52)');
      seaGrad.addColorStop(0.55, 'rgba(42, 26, 62, 0.72)');
      seaGrad.addColorStop(1, 'rgba(22, 13, 36, 0.88)');
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, horizonY, W, H - horizonY);

      // Reflejos dorados y rosados sobre el agua
      var shimmerCount = 12;
      for (var r = 0; r < shimmerCount; r++) {
        var ry = horizonY + 10 + r * ((H - horizonY) / (shimmerCount + 2));
        var rw = Math.max(24, (140 - r * 7) + (prefersReducedMotion ? 0 : Math.sin(tick * 1.4 + r) * 18));
        ctx.globalAlpha = 0.16 - r * 0.008;
        ctx.fillStyle = r % 2 === 0 ? '#f5d292' : '#f09e82';
        ctx.fillRect(W * 0.5 - rw * 0.5, ry, rw, 2);
      }

      // Olas animadas muy sutiles
      for (var w = 0; w < 3; w++) {
        ctx.beginPath();
        var waveY = horizonY + 26 + w * 32;
        ctx.moveTo(0, waveY);
        for (var x = 0; x <= W; x += 28) {
          var offset = prefersReducedMotion ? 0 : Math.sin(x * 0.012 + tick * (0.9 + w * 0.25) + w) * 4;
          ctx.lineTo(x, waveY + offset);
        }
        ctx.strokeStyle = 'rgba(250, 211, 223, 0.14)';
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }

      // Partículas luminosas cálidas
      for (var p = 0; p < particles.length; p++) {
        var pt = particles[p];
        if (!prefersReducedMotion) {
          pt.x += pt.vx;
          pt.y += pt.vy;
          if (pt.y < -10) {
            pt.y = H + 10;
            pt.x = Math.random() * W;
          }
        }
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(renderDuskScene);
      }
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    renderDuskScene();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (animId) cancelAnimationFrame(animId);
        animId = null;
      } else if (!prefersReducedMotion && !animId) {
        animId = requestAnimationFrame(renderDuskScene);
      }
    });
  }

  /* ======================================================================
     2. TRANSICIÓN DE ENTRADA
     ====================================================================== */
  if (btnContemplate && introScreen && mainWrapper) {
    btnContemplate.addEventListener('click', function () {
      introScreen.classList.add('is-leaving');
      setTimeout(function () {
        introScreen.hidden = true;
        mainWrapper.hidden = false;
      }, prefersReducedMotion ? 20 : 600);
    });
  }

  /* ======================================================================
     3. REPRODUCTOR HTML5 DEL VIDEO ORIGINAL
     ====================================================================== */
  function formatTime(sec) {
    if (isNaN(sec) || sec < 0) return '0:00';
    var mins = Math.floor(sec / 60);
    var secs = Math.floor(sec % 60);
    return mins + ':' + (secs < 10 ? '0' : '') + secs;
  }

  function updateProgressUI(percent) {
    var clamped = Math.max(0, Math.min(100, percent));
    if (progressFill) progressFill.style.width = clamped + '%';
    if (progressThumb) progressThumb.style.left = clamped + '%';
    if (progressWrap) progressWrap.setAttribute('aria-valuenow', String(Math.round(clamped)));
  }

  function markUnavailable() {
    videoAvailable = false;
    if (unavailableNotice) unavailableNotice.hidden = false;
    if (btnCenterPlay) btnCenterPlay.classList.add('is-hidden');
  }

  function togglePlayPause() {
    if (!videoEl || !videoAvailable) return;
    if (videoEl.paused || videoEl.ended) {
      videoEl.play().catch(function () {});
    } else {
      videoEl.pause();
    }
  }

  if (videoEl) {
    var sourceEl = videoEl.querySelector('source');
    videoEl.addEventListener('error', markUnavailable, { once: true });
    if (sourceEl) {
      sourceEl.addEventListener('error', markUnavailable, { once: true });
    }

    videoEl.addEventListener('loadedmetadata', function () {
      videoAvailable = true;
      if (totalDurationEl) totalDurationEl.textContent = formatTime(videoEl.duration);
    });

    videoEl.addEventListener('play', function () {
      if (playPauseIcon) playPauseIcon.textContent = '⏸';
      if (btnPlayPause) btnPlayPause.setAttribute('aria-label', 'Pausar video');
      if (btnCenterPlay) btnCenterPlay.classList.add('is-hidden');
    });

    videoEl.addEventListener('pause', function () {
      if (playPauseIcon) playPauseIcon.textContent = '▶';
      if (btnPlayPause) btnPlayPause.setAttribute('aria-label', 'Reproducir video');
      if (!videoEl.ended && btnCenterPlay && videoAvailable) {
        btnCenterPlay.classList.remove('is-hidden');
      }
    });

    videoEl.addEventListener('timeupdate', function () {
      if (!isDraggingProgress && videoEl.duration) {
        var pct = (videoEl.currentTime / videoEl.duration) * 100;
        updateProgressUI(pct);
        if (currentTimeEl) currentTimeEl.textContent = formatTime(videoEl.currentTime);
      }
    });

    // Al finalizar: conservar el último fotograma visible sin reiniciar ni ocultar nada
    videoEl.addEventListener('ended', function () {
      if (playPauseIcon) playPauseIcon.textContent = '▶';
      if (btnPlayPause) btnPlayPause.setAttribute('aria-label', 'Reproducir video');
      if (btnCenterPlay) btnCenterPlay.classList.add('is-hidden');
      updateProgressUI(100);
    });

    videoEl.addEventListener('click', togglePlayPause);
  }

  if (btnCenterPlay) {
    btnCenterPlay.addEventListener('click', function (e) {
      e.stopPropagation();
      togglePlayPause();
    });
  }

  if (btnPlayPause) {
    btnPlayPause.addEventListener('click', togglePlayPause);
  }

  if (btnRestart) {
    btnRestart.addEventListener('click', function () {
      if (!videoEl || !videoAvailable) return;
      videoEl.currentTime = 0;
      updateProgressUI(0);
      videoEl.play().catch(function () {});
    });
  }

  if (btnMute && volumeSlider && videoEl) {
    var lastVolume = 1;

    btnMute.addEventListener('click', function () {
      if (videoEl.muted || videoEl.volume === 0) {
        videoEl.muted = false;
        videoEl.volume = lastVolume > 0 ? lastVolume : 0.8;
        volumeSlider.value = String(videoEl.volume);
        if (muteIcon) muteIcon.textContent = '🔊';
      } else {
        lastVolume = videoEl.volume;
        videoEl.muted = true;
        volumeSlider.value = '0';
        if (muteIcon) muteIcon.textContent = '🔇';
      }
    });

    volumeSlider.addEventListener('input', function () {
      var val = parseFloat(volumeSlider.value);
      videoEl.volume = val;
      videoEl.muted = val === 0;
      if (muteIcon) muteIcon.textContent = val === 0 ? '🔇' : '🔊';
      if (val > 0) lastVolume = val;
    });
  }

  if (progressWrap && videoEl) {
    function seekToClientX(clientX) {
      if (!videoAvailable || !videoEl.duration) return;
      var rect = progressWrap.getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      videoEl.currentTime = ratio * videoEl.duration;
      updateProgressUI(ratio * 100);
      if (currentTimeEl) currentTimeEl.textContent = formatTime(videoEl.currentTime);
    }

    progressWrap.addEventListener('pointerdown', function (e) {
      if (!videoAvailable) return;
      isDraggingProgress = true;
      progressWrap.setPointerCapture(e.pointerId);
      seekToClientX(e.clientX);
    });

    progressWrap.addEventListener('pointermove', function (e) {
      if (!isDraggingProgress) return;
      seekToClientX(e.clientX);
    });

    progressWrap.addEventListener('pointerup', function () {
      isDraggingProgress = false;
    });

    progressWrap.addEventListener('pointercancel', function () {
      isDraggingProgress = false;
    });

    progressWrap.addEventListener('keydown', function (e) {
      if (!videoAvailable || !videoEl.duration) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + 2);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        videoEl.currentTime = Math.max(0, videoEl.currentTime - 2);
      }
    });
  }

  if (btnFullscreen && playerFrame && videoEl) {
    btnFullscreen.addEventListener('click', function () {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        return;
      }

      if (playerFrame.requestFullscreen) {
        playerFrame.requestFullscreen().catch(function () {});
      } else if (playerFrame.webkitRequestFullscreen) {
        playerFrame.webkitRequestFullscreen();
      } else if (videoEl.webkitEnterFullscreen) {
        videoEl.webkitEnterFullscreen();
      }
    });
  }
})();
