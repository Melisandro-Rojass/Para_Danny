/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 6: DONDE FLORECE MI UNIVERSO
 * Ruta: js/dia-06.js
 * Funcionalidad: Caída suave de pétalos de sakura (Canvas 2D),
 * revelación serena y pausada de las estrofas poéticas, y navegación accesible.
 */

(function () {
  'use strict';

  const canvas = document.getElementById('sakura-canvas');
  const stanzas = document.querySelectorAll('.poem-stanza');
  const finalDedication = document.getElementById('sakura-final-dedication');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
     1. MOTOR DE PÉTALOS DE SAKURA (CANVAS)
     ====================================================================== */
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let animId = null;
    const PETAL_COUNT = 32;
    const petals = [];

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }

    function createPetal(initialY) {
      return {
        x: Math.random() * width,
        y: initialY !== undefined ? initialY : -20 - Math.random() * 40,
        size: Math.random() * 7 + 8,
        speedY: Math.random() * 0.75 + 0.65,
        speedX: Math.random() * 0.5 - 0.25,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        swaySpeed: Math.random() * 0.015 + 0.008,
        swayAngle: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.35 + 0.45,
        colorType: Math.random() < 0.6 ? 1 : 2
      };
    }

    function initPetals() {
      petals.length = 0;
      for (let i = 0; i < PETAL_COUNT; i++) {
        petals.push(createPetal(Math.random() * height));
      }
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;

      // Forma botánica de pétalo de flor de cerezo con muesca suave
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-p.size * 0.5, -p.size * 0.3, -p.size * 0.6, p.size * 0.6, 0, p.size);
      ctx.bezierCurveTo(p.size * 0.6, p.size * 0.6, p.size * 0.5, -p.size * 0.3, 0, 0);

      const grad = ctx.createLinearGradient(0, 0, 0, p.size);
      if (p.colorType === 1) {
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.4, '#fbc5d3');
        grad.addColorStop(1, '#e889a2');
      } else {
        grad.addColorStop(0, '#fff5f7');
        grad.addColorStop(0.5, '#f8b4c4');
        grad.addColorStop(1, '#df7b94');
      }

      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    function updateAndDraw() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayAngle += p.swaySpeed;
        p.x += p.speedX + Math.sin(p.swayAngle) * 0.7;
        p.y += p.speedY;
        p.rotation += p.rotSpeed;

        // Si sale de pantalla, reaparecer arriba
        if (p.y > height + 20 || p.x < -30 || p.x > width + 30) {
          petals[i] = createPetal(-15);
        }

        drawPetal(p);
      }

      animId = requestAnimationFrame(updateAndDraw);
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    initPetals();

    if (!prefersReducedMotion) {
      updateAndDraw();
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        cancelAnimationFrame(animId);
      } else if (!prefersReducedMotion) {
        animId = requestAnimationFrame(updateAndDraw);
      }
    });
  }

  /* ======================================================================
     2. REVELACIÓN PAUSADA Y ELEGANTE DEL POEMA
     ====================================================================== */
  function revealPoem() {
    if (prefersReducedMotion) {
      stanzas.forEach(function (s) { s.classList.add('stanza-visible'); });
      if (finalDedication) finalDedication.classList.add('dedication-visible');
      return;
    }

    stanzas.forEach(function (stanza, index) {
      setTimeout(function () {
        stanza.classList.add('stanza-visible');
      }, 400 + index * 260);
    });

    if (finalDedication) {
      setTimeout(function () {
        finalDedication.classList.add('dedication-visible');
      }, 400 + stanzas.length * 260 + 200);
    }
  }

  revealPoem();

  /* ======================================================================
     3. NAVEGACIÓN ACCESIBLE: ESCAPE PARA VOLVER
     ====================================================================== */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      window.location.href = 'calendario.html';
    }
  });

})();
