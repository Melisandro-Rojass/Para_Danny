/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ — DÍA 11: UN CORAZÓN BAJO LAS ESTRELLAS
 * Ruta: js/dia-11.js
 * Funcionalidad:
 *   - Fondo nocturno animado estilo Minecraft (estrellas cuadradas, nubes cúbicas, terreno de bloques, partículas y fuegos discretos en intro).
 *   - Transición suave: Pantalla inicial -> Presentación con portada -> Reproductor HTML5 del video original.
 *   - Controles táctiles y de escritorio (play/pausa, progreso, volumen, reinicio, pantalla completa).
 *   - Preservación del último fotograma al finalizar ('ended') y aparición de la dedicatoria final debajo.
 */

(function () {
  'use strict';

  var canvas = document.getElementById('minecraft-sky-canvas');
  var introScreen = document.getElementById('intro-screen');
  var btnDiscover = document.getElementById('btn-discover-world');
  var mainWrapper = document.getElementById('main-wrapper');

  var videoStage = document.getElementById('video-stage');
  var playerFrame = document.getElementById('player-frame');
  var videoEl = document.getElementById('mc-video');
  var btnCenterPlay = document.getElementById('btn-center-play');
  var playerUnavailableNotice = document.getElementById('player-unavailable-notice');
  var videoLoadingIndicator = document.getElementById('video-loading-indicator');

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

  var finalDedicationCard = document.getElementById('final-dedication-card');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var introActive = true;
  var videoAvailable = true;
  var isDraggingProgress = false;
  var selectedVideoSrc = null;
  var hasAssignedVideoSrc = false;
  var hasTriedFallbackSrc = false;

  /* ======================================================================
     1. CANVAS NOCTURNO ESTILO MINECRAFT
     ====================================================================== */
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var W = 0;
    var H = 0;
    var animId = null;
    var frameTick = 0;

    var stars = [];
    var clouds = [];
    var particles = [];
    var sparks = [];
    var terrainBlocks = [];

    function initSceneElements() {
      stars = [];
      clouds = [];
      particles = [];
      terrainBlocks = [];

      var isMobile = W < 600;
      var starCount = prefersReducedMotion ? 35 : (isMobile ? 48 : 85);
      for (var i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H * 0.72,
          size: Math.random() < 0.25 ? 4 : (Math.random() < 0.6 ? 3 : 2),
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.025,
          color: Math.random() < 0.2 ? '#f5d282' : (Math.random() < 0.2 ? '#f6b8cc' : '#fff8ee')
        });
      }

      for (var c = 0; c < 4; c++) {
        clouds.push({
          x: Math.random() * W,
          y: H * (0.1 + c * 0.09),
          w: 70 + Math.random() * 60,
          h: 14 + Math.random() * 8,
          speed: 0.12 + Math.random() * 0.12
        });
      }

      var particleCount = prefersReducedMotion ? 8 : (isMobile ? 12 : 22);
      for (var p = 0; p < particleCount; p++) {
        particles.push({
          x: Math.random() * W,
          y: H * (0.2 + Math.random() * 0.75),
          size: Math.random() < 0.5 ? 3 : 4,
          vy: -(0.18 + Math.random() * 0.28),
          vx: (Math.random() - 0.5) * 0.2,
          alpha: 0.25 + Math.random() * 0.45,
          color: Math.random() < 0.5 ? '#f6b8cc' : '#f5d282'
        });
      }

      // Silueta de terreno de bloques en la parte inferior
      var blockSize = Math.max(24, Math.floor(W / 32));
      var cols = Math.ceil(W / blockSize) + 1;
      for (var col = 0; col < cols; col++) {
        var hillWave = Math.sin(col * 0.35) * 1.4 + Math.cos(col * 0.18) * 1.1;
        var rows = Math.max(1, Math.round(2.4 + hillWave));
        terrainBlocks.push({
          x: col * blockSize,
          w: blockSize,
          h: rows * blockSize
        });
      }
    }

    function resizeCanvas() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
      initSceneElements();
    }

    function spawnDiscreetFirework() {
      if (!introActive || prefersReducedMotion) return;
      var cx = W * (0.15 + Math.random() * 0.7);
      var cy = H * (0.14 + Math.random() * 0.3);
      var palette = ['#f6b8cc', '#f5d282', '#e48ba8', '#fff8ee'];
      var chosen = palette[Math.floor(Math.random() * palette.length)];

      for (var i = 0; i < 12; i++) {
        var angle = (Math.PI * 2 * i) / 12;
        var speed = 0.7 + Math.random() * 0.9;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.015 + Math.random() * 0.008,
          color: chosen,
          size: 3
        });
      }
    }

    function renderSky() {
      frameTick++;
      ctx.clearRect(0, 0, W, H);

      // Estrellas cuadradas
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var alpha = prefersReducedMotion
          ? 0.7
          : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frameTick * s.speed + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      }

      // Nubes cúbicas muy sutiles
      ctx.globalAlpha = 0.06;
      ctx.fillStyle = '#e7daf2';
      for (var c = 0; c < clouds.length; c++) {
        var cl = clouds[c];
        if (!prefersReducedMotion) {
          cl.x += cl.speed;
          if (cl.x > W + 40) cl.x = -cl.w - 40;
        }
        ctx.fillRect(Math.round(cl.x), Math.round(cl.y), cl.w, cl.h);
        ctx.fillRect(Math.round(cl.x + cl.w * 0.2), Math.round(cl.y - 8), cl.w * 0.55, 8);
      }

      // Partículas luminosas cuadradas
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
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }

      // Fuegos artificiales muy discretos únicamente en pantalla de introducción
      if (introActive && !prefersReducedMotion && frameTick % 160 === 40 && sparks.length < 30) {
        spawnDiscreetFirework();
      }
      for (var k = sparks.length - 1; k >= 0; k--) {
        var sp = sparks[k];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.012;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          sparks.splice(k, 1);
          continue;
        }
        ctx.globalAlpha = sp.life * 0.65;
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
      }

      // Terreno cúbico oscuro en el horizonte
      ctx.globalAlpha = 0.92;
      for (var b = 0; b < terrainBlocks.length; b++) {
        var blk = terrainBlocks[b];
        ctx.fillStyle = '#070b18';
        ctx.fillRect(blk.x, H - blk.h, blk.w + 1, blk.h);
        ctx.fillStyle = '#15203d';
        ctx.fillRect(blk.x, H - blk.h, blk.w + 1, 4);
      }

      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(renderSky);
      }
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    renderSky();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (animId) cancelAnimationFrame(animId);
        animId = null;
      } else if (!prefersReducedMotion && !animId) {
        animId = requestAnimationFrame(renderSky);
      }
    });
  }

  /* ======================================================================
     2. DETECCIÓN DEL VIDEO REAL Y CARGA DIFERIDA
     ====================================================================== */
  function selectOptimalVideoSource() {
    var mobileSrc = 'assets/videos/video-dia-11-mobile.mp4';
    var desktopSrc = 'assets/videos/video-dia-11.mp4';

    var isMobileDevice = window.innerWidth <= 768 ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var isSlowConnection = conn && (conn.saveData || /^(slow-2g|2g|3g)$/i.test(conn.effectiveType || ''));

    return (isMobileDevice || isSlowConnection) ? mobileSrc : desktopSrc;
  }

  function setLoadingState(isLoading) {
    if (videoLoadingIndicator) {
      videoLoadingIndicator.hidden = !isLoading;
    }
  }

  function markVideoUnavailable() {
    videoAvailable = false;
    setLoadingState(false);
    if (playerUnavailableNotice) playerUnavailableNotice.hidden = false;
    if (btnCenterPlay) btnCenterPlay.classList.add('is-hidden');
  }

  function ensureVideoSourceLoaded() {
    if (!videoEl || hasAssignedVideoSrc) return;
    hasAssignedVideoSrc = true;
    setLoadingState(true);
    selectedVideoSrc = selectedVideoSrc || selectOptimalVideoSource();
    videoEl.src = selectedVideoSrc;
    videoEl.load();
  }

  if (videoEl) {
    selectedVideoSrc = selectOptimalVideoSource();
    if (totalDurationEl) totalDurationEl.textContent = '0:34';

    videoEl.addEventListener('error', function () {
      setLoadingState(false);
      if (!hasTriedFallbackSrc && selectedVideoSrc !== 'assets/videos/video-dia-11-mobile.mp4') {
        hasTriedFallbackSrc = true;
        selectedVideoSrc = 'assets/videos/video-dia-11-mobile.mp4';
        videoEl.src = selectedVideoSrc;
        videoEl.load();
        return;
      }
      markVideoUnavailable();
    });

    videoEl.addEventListener('waiting', function () {
      if (hasAssignedVideoSrc) setLoadingState(true);
    });

    videoEl.addEventListener('canplay', function () {
      setLoadingState(false);
    });

    videoEl.addEventListener('playing', function () {
      setLoadingState(false);
    });

    videoEl.addEventListener('loadedmetadata', function () {
      videoAvailable = true;
      if (totalDurationEl && videoEl.duration && !isNaN(videoEl.duration)) {
        totalDurationEl.textContent = formatTime(videoEl.duration);
      }
    });
  }

  /* ======================================================================
     3. TRANSICIONES DE PANTALLA
     ====================================================================== */
  if (btnDiscover && introScreen && mainWrapper) {
    btnDiscover.addEventListener('click', function () {
      introActive = false;
      introScreen.classList.add('is-leaving');
      setTimeout(function () {
        introScreen.hidden = true;
        mainWrapper.hidden = false;
      }, prefersReducedMotion ? 20 : 620);
    });
  }

  /* ======================================================================
     4. CONTROLES DEL REPRODUCTOR HTML5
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

  function togglePlayPause() {
    if (!videoEl || !videoAvailable) return;
    if (!hasAssignedVideoSrc) {
      ensureVideoSourceLoaded();
    }
    if (videoEl.paused || videoEl.ended) {
      videoEl.play().catch(function () {
        setLoadingState(false);
      });
    } else {
      videoEl.pause();
    }
  }

  if (videoEl) {
    videoEl.addEventListener('play', function () {
      if (playPauseIcon) playPauseIcon.textContent = '⏸';
      if (btnPlayPause) btnPlayPause.setAttribute('aria-label', 'Pausar video');
      if (btnCenterPlay) btnCenterPlay.classList.add('is-hidden');
    });

    videoEl.addEventListener('pause', function () {
      setLoadingState(false);
      if (playPauseIcon) playPauseIcon.textContent = '▶';
      if (btnPlayPause) btnPlayPause.setAttribute('aria-label', 'Reproducir video');
      // Si terminó el video, mantener limpio el último fotograma del corazón iluminado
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

    // Momento final: mantener visible el último fotograma del corazón iluminado sin reiniciar
    videoEl.addEventListener('ended', function () {
      setLoadingState(false);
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

  // Volumen y silencio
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

  // Barra de progreso interactiva (mouse, táctil y teclado)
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
        videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + 5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        videoEl.currentTime = Math.max(0, videoEl.currentTime - 5);
      }
    });
  }

  // Pantalla completa (desktop + iOS fallback)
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
