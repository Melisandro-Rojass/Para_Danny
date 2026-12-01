/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 2: SPARKLE (RADWIMPS)
 * Ruta: js/dia-02.js
 * Funcionalidad: Reproductor de video real integrado para cancion-dia-02.mp4,
 * portada interactiva con el Hilo Rojo del Destino formando un corazón,
 * controles accesibles, pantalla completa y mensaje de cierre.
 */

(function () {
  'use strict';

  // Elementos DOM principales
  const videoEl = document.getElementById('player-video');
  const playerScreen = document.getElementById('player-screen');
  const posterOverlay = document.getElementById('poster-overlay');
  const posterImg = document.getElementById('player-poster-img');
  const redThreadContainer = document.getElementById('red-thread-container');
  const btnCentralPlay = document.getElementById('btn-central-play');
  const btnPlayPause = document.getElementById('btn-play-pause');
  const playPauseIcon = document.getElementById('play-pause-icon');
  const btnReplay = document.getElementById('btn-replay');
  const btnMute = document.getElementById('btn-mute');
  const muteIcon = document.getElementById('mute-icon');
  const volumeSlider = document.getElementById('volume-slider');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const fullscreenIcon = document.getElementById('fullscreen-icon');
  const progressContainer = document.getElementById('progress-container');
  const progressFill = document.getElementById('progress-fill');
  const currentTimeEl = document.getElementById('current-time');
  const totalDurationEl = document.getElementById('total-duration');
  const mediaPendingMsg = document.getElementById('media-pending-msg');
  const completionSection = document.getElementById('completion-section');

  let isDraggingProgress = false;
  let previousVolume = 0.85;
  let videoLoadError = false;

  /**
   * Formatea segundos a mm:ss
   */
  function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  /**
   * Verificación de imagen externa opcional (portada-dia-02.jpg)
   * Si existe, se muestra sutilmente; si no, el Hilo Rojo SVG resplandece como diseño principal.
   */
  if (posterImg) {
    const testImg = new Image();
    testImg.src = posterImg.src;
    testImg.onload = function () {
      posterImg.style.display = 'block';
      if (redThreadContainer) {
        redThreadContainer.classList.add('has-custom-bg');
      }
    };
    testImg.onerror = function () {
      posterImg.style.display = 'none';
    };
  }

  /**
   * Configuración de eventos del video
   */
  function initVideo() {
    videoEl.volume = 0.85;

    // Actualizar duración total cuando la metadata esté disponible
    videoEl.addEventListener('loadedmetadata', function () {
      videoLoadError = false;
      if (!isNaN(videoEl.duration) && videoEl.duration > 0) {
        totalDurationEl.textContent = formatTime(videoEl.duration);
      }
    });

    // Control de errores si el archivo aún no ha sido colocado
    videoEl.addEventListener('error', function () {
      videoLoadError = true;
    });

    // Actualización de tiempo y barra de progreso
    videoEl.addEventListener('timeupdate', function () {
      if (isDraggingProgress) return;
      const current = videoEl.currentTime;
      const duration = videoEl.duration;

      if (!isNaN(current)) {
        currentTimeEl.textContent = formatTime(current);
      }

      if (!isNaN(duration) && duration > 0) {
        const percent = (current / duration) * 100;
        progressFill.style.width = percent + '%';
        progressContainer.setAttribute('aria-valuenow', Math.round(percent));
        totalDurationEl.textContent = formatTime(duration);
      }
    });

    // Evento de pausa
    videoEl.addEventListener('pause', function () {
      if (playPauseIcon) playPauseIcon.textContent = '▶';
      btnPlayPause.setAttribute('aria-label', 'Reproducir video');
    });

    // Evento de reproducción
    videoEl.addEventListener('play', function () {
      if (playPauseIcon) playPauseIcon.textContent = '❚❚';
      btnPlayPause.setAttribute('aria-label', 'Pausar video');
    });

    // Evento de finalización de la canción
    videoEl.addEventListener('ended', function () {
      pauseVideo();
      // Opcionalmente devolver la portada
      if (posterOverlay) {
        posterOverlay.classList.remove('poster-hidden');
      }
      // Mostrar el mensaje final cariñoso
      if (completionSection) {
        completionSection.style.display = 'block';
        completionSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  /**
   * Inicia la reproducción del video
   */
  function playVideo() {
    // Si el video falla al cargar o no existe el archivo aún
    if (videoLoadError || videoEl.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      if (mediaPendingMsg) {
        mediaPendingMsg.style.display = 'block';
        mediaPendingMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }

    videoEl.play().then(function () {
      // Ocultar la portada con transición suave
      if (posterOverlay) {
        posterOverlay.classList.add('poster-hidden');
      }
      videoEl.style.display = 'block';
      if (mediaPendingMsg) mediaPendingMsg.style.display = 'none';
    }).catch(function (err) {
      console.warn('Reproducción de video en espera de archivo o permiso de usuario.', err);
      // Si el archivo físico aún no existe, mostrar el aviso discreto sin romper la pantalla
      if (mediaPendingMsg) {
        mediaPendingMsg.style.display = 'block';
      }
    });
  }

  /**
   * Pausa el video
   */
  function pauseVideo() {
    videoEl.pause();
  }

  /**
   * Alterna play / pause
   */
  function togglePlay() {
    if (videoEl.paused) {
      playVideo();
    } else {
      pauseVideo();
    }
  }

  /**
   * Reinicia el video desde el principio
   */
  function replayVideo() {
    videoEl.currentTime = 0;
    playVideo();
  }

  /**
   * Manejo de la barra de progreso
   */
  function seekToPosition(event) {
    if (isNaN(videoEl.duration) || videoEl.duration <= 0) return;
    const rect = progressContainer.getBoundingClientRect();
    const clientX = event.clientX || (event.touches && event.touches[0].clientX);
    const clickX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = clickX / rect.width;

    videoEl.currentTime = percent * videoEl.duration;
    progressFill.style.width = (percent * 100) + '%';
  }

  /**
   * Ajuste de volumen
   */
  function setVolume(value) {
    const vol = parseFloat(value);
    videoEl.volume = vol;

    if (vol === 0) {
      muteIcon.textContent = '🔇';
    } else if (vol < 0.5) {
      muteIcon.textContent = '🔉';
    } else {
      muteIcon.textContent = '🔊';
    }
  }

  /**
   * Silenciar o restaurar volumen
   */
  function toggleMute() {
    if (videoEl.volume > 0) {
      previousVolume = videoEl.volume;
      setVolume(0);
      volumeSlider.value = 0;
    } else {
      const restored = previousVolume > 0 ? previousVolume : 0.85;
      setVolume(restored);
      volumeSlider.value = restored;
    }
  }

  /**
   * Alternar pantalla completa
   */
  function toggleFullscreen() {
    const target = playerScreen || videoEl;
    if (!document.fullscreenElement) {
      if (target.requestFullscreen) {
        target.requestFullscreen();
      } else if (target.webkitRequestFullscreen) {
        target.webkitRequestFullscreen();
      }
      if (fullscreenIcon) fullscreenIcon.textContent = '🗗';
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      if (fullscreenIcon) fullscreenIcon.textContent = '⛶';
    }
  }

  // Asignación de listeners
  if (btnCentralPlay) {
    btnCentralPlay.addEventListener('click', playVideo);
  }

  if (btnPlayPause) {
    btnPlayPause.addEventListener('click', togglePlay);
  }

  if (btnReplay) {
    btnReplay.addEventListener('click', replayVideo);
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', function (e) {
      setVolume(e.target.value);
    });
  }

  if (btnMute) {
    btnMute.addEventListener('click', toggleMute);
  }

  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', toggleFullscreen);
  }

  // Interacción en la barra de progreso (clic y arrastre)
  if (progressContainer) {
    progressContainer.addEventListener('click', seekToPosition);

    progressContainer.addEventListener('mousedown', function (e) {
      isDraggingProgress = true;
      seekToPosition(e);
      const onMouseMove = function (moveEvent) {
        seekToPosition(moveEvent);
      };
      const onMouseUp = function () {
        isDraggingProgress = false;
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });

    // Soporte táctil en dispositivos móviles
    progressContainer.addEventListener('touchstart', function (e) {
      isDraggingProgress = true;
      seekToPosition(e);
    }, { passive: true });

    progressContainer.addEventListener('touchmove', function (e) {
      if (isDraggingProgress) seekToPosition(e);
    }, { passive: true });

    progressContainer.addEventListener('touchend', function () {
      isDraggingProgress = false;
    });
  }

  // Atajos de teclado: Espacio para reproducir/pausar, Esc para volver
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'Escape' && !document.fullscreenElement) {
      const backBtn = document.getElementById('btn-back-calendar');
      if (backBtn && backBtn.href) {
        window.location.href = backBtn.href;
      }
    }
  });

  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && fullscreenIcon) {
      fullscreenIcon.textContent = '⛶';
    }
  });

  // Inicializar
  initVideo();

})();
