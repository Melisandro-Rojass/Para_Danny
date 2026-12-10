/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 10: UNA CANCIÓN PARA TI
 * Canción: For You — AZU (Naruto Shippuden)
 * Ruta: js/dia-10.js
 *
 * Funcionalidad:
 *  - Canvas ambiental con atardecer anime, pétalos de cerezo y hojas flotantes.
 *  - Detección inteligente de MP4 (video) o MP3 (audio) en assets/music/.
 *  - Reproductor multimedia romántico con controles completos (Play, Seekbar, Volumen, Reinicio).
 *  - Despliegue automático de la tarjeta con dedicatoria al finalizar la canción.
 */

(function () {
  'use strict';

  /* ======================================================================
     0. REFERENCIAS DOM
     ====================================================================== */
  const canvas = document.getElementById('ambient-canvas');
  const introScreen = document.getElementById('music-intro-screen');
  const btnStartMusic = document.getElementById('btn-start-music');

  const videoEl = document.getElementById('player-video');
  const audioEl = document.getElementById('player-audio');
  const albumArtwork = document.getElementById('album-artwork');
  const coverRing = document.getElementById('cover-ring');
  const mediaWaitingNotice = document.getElementById('media-waiting-notice');

  const btnPlayPause = document.getElementById('btn-play-pause');
  const playIcon = document.getElementById('play-icon');
  const btnRestart = document.getElementById('btn-restart');
  const btnMute = document.getElementById('btn-mute');
  const muteIcon = document.getElementById('mute-icon');
  const volumeSlider = document.getElementById('volume-slider');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnVideoCenterPlay = document.getElementById('btn-video-center-play');
  const videoLoadingIndicator = document.getElementById('video-loading-indicator');

  const progressBarWrap = document.getElementById('progress-bar-wrap');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const progressThumb = document.getElementById('progress-thumb');
  const currentTimeEl = document.getElementById('current-time');
  const totalDurationEl = document.getElementById('total-duration');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeMedia = null;
  let isVideoMode = false;
  let isMediaAvailable = false;
  let isDraggingProgress = false;
  let selectedVideoSrc = null;
  let hasAssignedVideoSrc = false;
  let hasTriedFallbackSrc = false;

  /* ======================================================================
     1. CANVAS AMBIENTAL: ATARDECER ANIME, SAKURA Y HOJAS DE KONOHA
     ====================================================================== */
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W = 0;
    let H = 0;
    let animId = null;
    let time = 0;

    const particles = [];
    const PARTICLE_COUNT = window.innerWidth < 600 ? 18 : 36;

    function resizeCanvas() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
    }

    function createParticle(initialY) {
      const isLeaf = Math.random() < 0.35; // 35% hojas de Konoha, 65% pétalos de sakura
      return {
        x: Math.random() * W,
        y: initialY !== undefined ? initialY : -20 - Math.random() * 50,
        size: isLeaf ? (Math.random() * 5 + 9) : (Math.random() * 6 + 7),
        isLeaf: isLeaf,
        vx: (Math.random() * 0.6 + 0.3),
        vy: (Math.random() * 0.7 + 0.5),
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
        swaySpeed: Math.random() * 0.02 + 0.01,
        swayAngle: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.35 + 0.55
      };
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(createParticle(Math.random() * H));
      }
    }

    function drawParticle(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.opacity;

      if (p.isLeaf) {
        // Hoja verde suave estilizada (inspiración Konoha)
        ctx.fillStyle = '#78a86e';
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.quadraticCurveTo(p.size * 0.6, 0, 0, p.size);
        ctx.quadraticCurveTo(-p.size * 0.6, 0, 0, -p.size);
        ctx.fill();

        // Nervadura central
        ctx.strokeStyle = '#4e7a46';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 0.8);
        ctx.lineTo(0, p.size * 0.8);
        ctx.stroke();
      } else {
        // Pétalo de flor de cerezo (Sakura)
        const grad = ctx.createLinearGradient(0, 0, 0, p.size);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.5, '#f9c5d1');
        grad.addColorStop(1, '#e889a2');
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-p.size * 0.5, -p.size * 0.3, -p.size * 0.6, p.size * 0.6, 0, p.size);
        ctx.bezierCurveTo(p.size * 0.6, p.size * 0.6, p.size * 0.5, -p.size * 0.3, 0, 0);
        ctx.fill();
      }

      ctx.restore();
    }

    function renderLoop() {
      time += 0.016;
      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.swayAngle += p.swaySpeed;
          p.x += p.vx + Math.sin(p.swayAngle) * 0.7;
          p.y += p.vy;
          p.rot += p.vRot;

          if (p.y > H + 25 || p.x > W + 25) {
            particles[i] = createParticle(-20);
          }
        }
        drawParticle(p);
      }

      animId = requestAnimationFrame(renderLoop);
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    initParticles();

    if (!prefersReducedMotion) {
      renderLoop();
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        cancelAnimationFrame(animId);
      } else if (!prefersReducedMotion) {
        animId = requestAnimationFrame(renderLoop);
      }
    });
  }

  /* ======================================================================
     2. DETECCIÓN Y CONFIGURACIÓN DEL REPRODUCTOR MULTIMEDIA
     ====================================================================== */
  function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function selectOptimalVideoSource() {
    const mobileSrc = 'assets/music/cancion-dia-10-mobile.mp4';
    const desktopSrc = 'assets/music/cancion-dia-10.mp4';

    const isMobileDevice = window.innerWidth <= 768 ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const isSlowConnection = conn && (conn.saveData || /^(slow-2g|2g|3g)$/i.test(conn.effectiveType || ''));
    const canPlayAV1 = videoEl && typeof videoEl.canPlayType === 'function' &&
      videoEl.canPlayType('video/mp4; codecs="av01.0.04M.08"') !== '';

    if (isMobileDevice || isSlowConnection || !canPlayAV1) {
      return mobileSrc;
    }
    return desktopSrc;
  }

  function setLoadingState(isLoading) {
    if (videoLoadingIndicator) {
      videoLoadingIndicator.hidden = !isLoading;
    }
  }

  function setupMediaElements() {
    if (videoEl) {
      isVideoMode = true;
      isMediaAvailable = true;
      activeMedia = videoEl;
      selectedVideoSrc = selectOptimalVideoSource();
      videoEl.classList.add('is-active');
      if (albumArtwork) albumArtwork.style.display = 'none';
      if (btnFullscreen) btnFullscreen.style.display = 'inline-flex';
      if (totalDurationEl) totalDurationEl.textContent = '4:13';
      bindMediaEvents(videoEl);
    } else {
      tryAudioMode();
    }

    function tryAudioMode() {
      const mp3Candidate = 'assets/music/cancion-dia-10.mp3';
      if (!audioEl) {
        fallbackWaitingNotice();
        return;
      }
      isVideoMode = false;
      isMediaAvailable = true;
      activeMedia = audioEl;
      audioEl.src = mp3Candidate;
      if (videoEl) {
        videoEl.classList.remove('is-active');
        videoEl.style.display = 'none';
      }
      if (albumArtwork) albumArtwork.style.display = 'flex';
      if (btnFullscreen) btnFullscreen.style.display = 'none';
      bindMediaEvents(audioEl);

      audioEl.addEventListener('error', function () {
        fallbackWaitingNotice();
      }, { once: true });
    }
  }

  function ensureVideoSourceLoaded() {
    if (!videoEl || hasAssignedVideoSrc) return;
    hasAssignedVideoSrc = true;
    setLoadingState(true);
    videoEl.src = selectedVideoSrc || 'assets/music/cancion-dia-10-mobile.mp4';
    videoEl.load();
  }

  function fallbackWaitingNotice() {
    isMediaAvailable = false;
    setLoadingState(false);
    if (mediaWaitingNotice) mediaWaitingNotice.style.display = 'flex';
    if (totalDurationEl) totalDurationEl.textContent = '4:13';
  }

  function bindMediaEvents(media) {
    if (volumeSlider) {
      media.volume = parseFloat(volumeSlider.value) || 0.8;
    }

    media.addEventListener('loadedmetadata', function () {
      if (media.duration && !isNaN(media.duration)) {
        totalDurationEl.textContent = formatTime(media.duration);
      }
    });

    media.addEventListener('waiting', function () {
      if (hasAssignedVideoSrc) setLoadingState(true);
    });

    media.addEventListener('canplay', function () {
      setLoadingState(false);
    });

    media.addEventListener('playing', function () {
      setLoadingState(false);
    });

    media.addEventListener('error', function () {
      setLoadingState(false);
      // Si falló la versión desktop, intentar una sola vez la versión H.264 móvil
      if (isVideoMode && !hasTriedFallbackSrc && selectedVideoSrc !== 'assets/music/cancion-dia-10-mobile.mp4') {
        hasTriedFallbackSrc = true;
        selectedVideoSrc = 'assets/music/cancion-dia-10-mobile.mp4';
        videoEl.src = selectedVideoSrc;
        videoEl.load();
        return;
      }
      fallbackWaitingNotice();
    });

    media.addEventListener('timeupdate', function () {
      if (!isDraggingProgress && media.duration) {
        const percent = (media.currentTime / media.duration) * 100;
        progressBarFill.style.width = percent + '%';
        progressThumb.style.left = percent + '%';
        currentTimeEl.textContent = formatTime(media.currentTime);
        if (progressBarWrap) {
          progressBarWrap.setAttribute('aria-valuenow', String(Math.round(percent)));
        }
      }
    });

    media.addEventListener('play', function () {
      playIcon.textContent = '⏸';
      btnPlayPause.setAttribute('aria-label', 'Pausar canción');
      if (coverRing) coverRing.classList.add('is-playing');
      if (btnVideoCenterPlay) btnVideoCenterPlay.classList.add('is-playing');
    });

    media.addEventListener('pause', function () {
      setLoadingState(false);
      playIcon.textContent = '▶';
      btnPlayPause.setAttribute('aria-label', 'Reproducir canción');
      if (coverRing) coverRing.classList.remove('is-playing');
      if (btnVideoCenterPlay) btnVideoCenterPlay.classList.remove('is-playing');
    });

    media.addEventListener('ended', function () {
      setLoadingState(false);
      playIcon.textContent = '▶';
      btnPlayPause.setAttribute('aria-label', 'Reproducir canción');
      if (coverRing) coverRing.classList.remove('is-playing');
      if (btnVideoCenterPlay) btnVideoCenterPlay.classList.remove('is-playing');
    });
  }

  setupMediaElements();

  /* ======================================================================
     3. CONTROLES DEL REPRODUCTOR
     ====================================================================== */
  function togglePlayPause() {
    if (!activeMedia || !isMediaAvailable) {
      fallbackWaitingNotice();
      return;
    }

    if (isVideoMode && !hasAssignedVideoSrc) {
      ensureVideoSourceLoaded();
    }

    if (activeMedia.paused) {
      activeMedia.play().catch(function (err) {
        setLoadingState(false);
        console.warn('Reproducción en espera de interacción o red:', err);
      });
    } else {
      activeMedia.pause();
    }
  }

  if (btnPlayPause) {
    btnPlayPause.addEventListener('click', togglePlayPause);
  }

  if (btnVideoCenterPlay) {
    btnVideoCenterPlay.addEventListener('click', function (e) {
      e.stopPropagation();
      togglePlayPause();
    });
  }

  if (videoEl) {
    videoEl.addEventListener('click', function () {
      togglePlayPause();
    });
  }

  if (btnRestart) {
    btnRestart.addEventListener('click', function () {
      if (activeMedia && isMediaAvailable) {
        if (isVideoMode && !hasAssignedVideoSrc) {
          ensureVideoSourceLoaded();
        }
        activeMedia.currentTime = 0;
        activeMedia.play().catch(function () {});
      }
    });
  }

  if (btnMute && volumeSlider) {
    let lastVolume = 0.8;

    btnMute.addEventListener('click', function () {
      if (!activeMedia) return;
      if (activeMedia.muted || activeMedia.volume === 0) {
        activeMedia.muted = false;
        activeMedia.volume = lastVolume || 0.8;
        volumeSlider.value = activeMedia.volume;
        muteIcon.textContent = '🔊';
      } else {
        lastVolume = activeMedia.volume;
        activeMedia.muted = true;
        activeMedia.volume = 0;
        volumeSlider.value = 0;
        muteIcon.textContent = '🔇';
      }
    });

    volumeSlider.addEventListener('input', function (e) {
      const val = parseFloat(e.target.value);
      if (activeMedia) {
        activeMedia.volume = val;
        activeMedia.muted = (val === 0);
      }
      muteIcon.textContent = val === 0 ? '🔇' : (val < 0.4 ? '🔉' : '🔊');
    });
  }

  // Barra de progreso interactiva
  function seekToPosition(clientX) {
    if (!activeMedia || !activeMedia.duration) return;
    const rect = progressBarWrap.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    activeMedia.currentTime = pos * activeMedia.duration;
    progressBarFill.style.width = (pos * 100) + '%';
    progressThumb.style.left = (pos * 100) + '%';
    currentTimeEl.textContent = formatTime(activeMedia.currentTime);
  }

  if (progressBarWrap) {
    progressBarWrap.addEventListener('pointerdown', function (e) {
      isDraggingProgress = true;
      progressBarWrap.setPointerCapture(e.pointerId);
      seekToPosition(e.clientX);
    });

    progressBarWrap.addEventListener('pointermove', function (e) {
      if (isDraggingProgress) {
        seekToPosition(e.clientX);
      }
    });

    progressBarWrap.addEventListener('pointerup', function () {
      isDraggingProgress = false;
    });

    progressBarWrap.addEventListener('pointercancel', function () {
      isDraggingProgress = false;
    });

    progressBarWrap.addEventListener('keydown', function (e) {
      if (!activeMedia || !activeMedia.duration) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activeMedia.currentTime = Math.min(activeMedia.duration, activeMedia.currentTime + 5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activeMedia.currentTime = Math.max(0, activeMedia.currentTime - 5);
      }
    });
  }

  // Pantalla completa (si es video)
  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', function () {
      if (!videoEl) return;
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        return;
      }
      if (videoEl.requestFullscreen) {
        videoEl.requestFullscreen().catch(function () {});
      } else if (videoEl.webkitRequestFullscreen) {
        videoEl.webkitRequestFullscreen();
      } else if (videoEl.webkitEnterFullscreen) {
        videoEl.webkitEnterFullscreen();
      }
    });
  }

  /* ======================================================================
     4. TRANSICIONES Y ATAJOS DE TECLADO
     ====================================================================== */
  if (btnStartMusic) {
    btnStartMusic.addEventListener('click', function () {
      introScreen.classList.add('is-hidden');
    });
  }

  // Atajos de teclado: Barra espaciadora para Play/Pause, Escape para volver
  document.addEventListener('keydown', function (e) {
    if (e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT') {
      e.preventDefault();
      togglePlayPause();
    } else if (e.key === 'Escape') {
      window.location.href = 'calendario.html';
    }
  });

})();
