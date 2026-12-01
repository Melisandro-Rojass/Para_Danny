/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 4: LA BELLEZA DE MI UNIVERSO
 * Ruta: js/dia-04.js
 * Funcionalidad: Gestión de carga del retrato, espacio provisional elegante,
 * inclinación sutil 3D del marco y navegación accesible.
 */

(function () {
  'use strict';

  const portraitStage = document.getElementById('portrait-stage');
  const portraitFrame = document.getElementById('portrait-frame');
  const portraitPhoto = document.getElementById('portrait-photo');
  const portraitPlaceholder = document.getElementById('portrait-placeholder');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * 1. Gestión de la fotografía con respaldo de rutas (.png / .jpg)
   */
  function setupPhotoDisplay() {
    if (!portraitPhoto || !portraitPlaceholder) return;

    const candidateSources = [
      'assets/images/foto-dia-04.png',
      'assets/images/foto-dia-4.png',
      'assets/images/foto-dia-04.jpg',
      'assets/images/foto-dia-4.jpg'
    ];
    let candidateIndex = 0;

    function showPhoto() {
      portraitPhoto.classList.remove('is-hidden');
      portraitPlaceholder.classList.add('is-hidden');
    }

    function showPlaceholder() {
      portraitPhoto.classList.add('is-hidden');
      portraitPlaceholder.classList.remove('is-hidden');
    }

    // Si ya cargó en caché
    if (portraitPhoto.complete && portraitPhoto.naturalWidth > 0) {
      showPhoto();
    }

    portraitPhoto.addEventListener('load', function () {
      if (portraitPhoto.naturalWidth > 0) {
        showPhoto();
      } else {
        tryNextCandidate();
      }
    });

    function tryNextCandidate() {
      candidateIndex++;
      if (candidateIndex < candidateSources.length) {
        portraitPhoto.src = candidateSources[candidateIndex];
      } else {
        showPlaceholder();
      }
    }

    portraitPhoto.addEventListener('error', function () {
      tryNextCandidate();
    });
  }

  setupPhotoDisplay();

  /**
   * 2. Inclinación 3D sutil y delicada para el marco
   */
  if (portraitStage && portraitFrame && !prefersReducedMotion) {
    let isDragging = false;
    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;
    let animFrameId = null;

    function handlePointerMove(clientX, clientY) {
      const rect = portraitStage.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Normalizado de -1 a 1
      const normX = Math.max(-1, Math.min(1, (clientX - centerX) / (rect.width / 2)));
      const normY = Math.max(-1, Math.min(1, (clientY - centerY) / (rect.height / 2)));

      // Inclinación muy sutil y contenida (máximo ±5° en X, ±7° en Y)
      targetRotX = -normY * 5;
      targetRotY = normX * 7;
    }

    function resetTilt() {
      targetRotX = 0;
      targetRotY = 0;
    }

    // Eventos de ratón
    portraitStage.addEventListener('mousemove', function (e) {
      handlePointerMove(e.clientX, e.clientY);
    });

    portraitStage.addEventListener('mouseleave', function () {
      resetTilt();
    });

    // Eventos táctiles (móviles)
    portraitStage.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) {
        isDragging = true;
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchmove', function (e) {
      if (isDragging && e.touches.length === 1) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchend', function () {
      isDragging = false;
      resetTilt();
    });

    window.addEventListener('touchcancel', function () {
      isDragging = false;
      resetTilt();
    });

    // Bucle de física suave (lerp)
    function updatePhysics() {
      currentRotX += (targetRotX - currentRotX) * 0.08;
      currentRotY += (targetRotY - currentRotY) * 0.08;

      const rotX = currentRotX.toFixed(2);
      const rotY = currentRotY.toFixed(2);

      portraitFrame.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      animFrameId = requestAnimationFrame(updatePhysics);
    }

    updatePhysics();

    // Pausar física si la pestaña pasa a segundo plano
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        cancelAnimationFrame(animFrameId);
      } else {
        updatePhysics();
      }
    });
  }

  /**
   * 3. Atajo de teclado accesible: Escape para regresar al calendario
   */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      window.location.href = 'calendario.html';
    }
  });

})();
