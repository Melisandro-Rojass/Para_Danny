/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 3: UNA FLOR PARA TI
 * Ruta: js/dia-03.js
 * Funcionalidad: Rosa botánica real con perspectiva 3D sutil, flotación delicada
 * e interacción suave táctil y de puntero.
 */

(function () {
  'use strict';

  const roseStage = document.getElementById('rose-stage');
  const roseInteractive = document.getElementById('rose-interactive');
  const interactionHint = document.getElementById('rose-interaction-hint');

  if (!roseStage || !roseInteractive) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isHovered = false;
  let isDragging = false;
  let targetRotX = 0;
  let targetRotY = 0;
  let currentRotX = 0;
  let currentRotY = 0;
  let hasInteracted = false;
  let animFrameId = null;

  function dismissHint() {
    if (!hasInteracted && interactionHint) {
      hasInteracted = true;
      interactionHint.classList.add('hint-hidden');
    }
  }

  /**
   * Calcula la inclinación en función de la posición del puntero respecto al centro del contenedor
   */
  function handlePointerMove(clientX, clientY) {
    dismissHint();
    const rect = roseStage.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Normalizado de -1 a 1
    const normX = Math.max(-1, Math.min(1, (clientX - centerX) / (rect.width / 2)));
    const normY = Math.max(-1, Math.min(1, (clientY - centerY) / (rect.height / 2)));

    // Inclinación suave y contenida para mantener el realismo sin deformar
    targetRotX = -normY * 11; // Máximo ±11 grados vertical
    targetRotY = normX * 14;  // Máximo ±14 grados horizontal
  }

  function resetTilt() {
    targetRotX = 0;
    targetRotY = 0;
  }

  // Eventos de Mouse
  roseStage.addEventListener('mouseenter', function () {
    isHovered = true;
  });

  roseStage.addEventListener('mousemove', function (e) {
    isHovered = true;
    handlePointerMove(e.clientX, e.clientY);
  });

  roseStage.addEventListener('mouseleave', function () {
    isHovered = false;
    resetTilt();
  });

  // Eventos Táctiles (Móviles / Tablets)
  roseStage.addEventListener('touchstart', function (e) {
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

  /**
   * Bucle de física e interpolación suave (lerp)
   */
  function updatePhysics() {
    if (!prefersReducedMotion) {
      currentRotX += (targetRotX - currentRotX) * 0.08;
      currentRotY += (targetRotY - currentRotY) * 0.08;

      const rotX = currentRotX.toFixed(2);
      const rotY = currentRotY.toFixed(2);

      roseInteractive.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }

    animFrameId = requestAnimationFrame(updatePhysics);
  }

  updatePhysics();

  // Optimización cuando la pestaña está en segundo plano
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(animFrameId);
    } else {
      updatePhysics();
    }
  });

  // Atajo de teclado: Escape para volver al calendario
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      window.location.href = 'calendario.html';
    }
  });
})();
