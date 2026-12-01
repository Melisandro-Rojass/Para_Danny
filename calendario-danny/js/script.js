/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - SCRIPT BASE CENTRALIZADO
 * Ruta: js/script.js
 * Funcionalidad: Motor de partículas ambientales en canvas y efectos globales.
 */

(function () {
  'use strict';

  // Verificar preferencia de reducción de movimiento
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     1. SISTEMA DE PARTÍCULAS AMBIENTALES (Canvas)
     ========================================================================== */
  const canvas = document.getElementById('ambient-canvas');

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let animationFrameId = null;
    let particles = [];

    // Paleta de partículas (rosa pastel, rosa empolvado, lavanda suave, dorado y crema)
    const COLOR_PALETTE = [
      { r: 249, g: 197, b: 209 }, // Rosa pastel
      { r: 212, g: 130, b: 154 }, // Rosa empolvado
      { r: 234, g: 227, b: 247 }, // Lavanda suave
      { r: 223, g: 178, b: 90 },  // Dorado sutil
      { r: 255, g: 245, b: 238 }  // Blanco crema
    ];

    /**
     * Ajusta el canvas con soporte para pantallas de alta densidad (Retina)
     */
    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';

      ctx.scale(dpr, dpr);
    }

    /**
     * Clase Partícula Romántica
     */
    class Particle {
      constructor(isInitial = false) {
        this.reset(isInitial);
      }

      reset(isInitial = false) {
        this.x = Math.random() * width;
        this.y = isInitial ? Math.random() * height : height + 20;
        this.size = Math.random() * 8 + 4;
        this.speedY = Math.random() * 0.45 + 0.2;
        this.swingSpeed = Math.random() * 0.015 + 0.008;
        this.swingOffset = Math.random() * Math.PI * 2;

        const rand = Math.random();
        if (rand < 0.42) {
          this.type = 'heart';
        } else if (rand < 0.72) {
          this.type = 'star';
        } else {
          this.type = 'circle';
        }

        this.color = COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)];
        this.baseAlpha = Math.random() * 0.45 + 0.2;
        this.alpha = this.baseAlpha;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.015;
      }

      update() {
        this.y -= this.speedY;
        this.swingOffset += this.swingSpeed;
        this.x += Math.sin(this.swingOffset) * 0.4;
        this.rotation += this.rotationSpeed;

        // Desvanecimiento suave en la parte superior
        if (this.y < height * 0.15) {
          this.alpha = Math.max(0, (this.y / (height * 0.15)) * this.baseAlpha);
        }

        if (this.y < -30 || this.x < -30 || this.x > width + 30) {
          this.reset(false);
        }
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha})`;

        if (this.type === 'heart') {
          drawHeart(ctx, 0, 0, this.size * 0.7);
        } else if (this.type === 'star') {
          drawStar(ctx, 0, 0, this.size * 0.5);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, this.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    function drawHeart(c, x, y, size) {
      c.beginPath();
      const topCurveHeight = size * 0.3;
      c.moveTo(x, y + topCurveHeight);
      c.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
      c.bezierCurveTo(x - size / 2, y + (size + topCurveHeight) / 2, x, y + (size + topCurveHeight) / 1.4, x, y + size);
      c.bezierCurveTo(x, y + (size + topCurveHeight) / 1.4, x + size / 2, y + (size + topCurveHeight) / 2, x + size / 2, y + topCurveHeight);
      c.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
      c.closePath();
      c.fill();
    }

    function drawStar(c, x, y, size) {
      c.beginPath();
      c.moveTo(x, y - size);
      c.quadraticCurveTo(x, y, x + size, y);
      c.quadraticCurveTo(x, y, x, y + size);
      c.quadraticCurveTo(x, y, x - size, y);
      c.quadraticCurveTo(x, y, x, y - size);
      c.closePath();
      c.fill();
    }

    function initParticles() {
      const count = Math.min(Math.floor((width * height) / 28000), 38);
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push(new Particle(true));
      }
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      animationFrameId = requestAnimationFrame(animate);
    }

    resizeCanvas();
    initParticles();
    animate();

    let resizeTimeout;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(function () {
        resizeCanvas();
        initParticles();
      }, 150);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        cancelAnimationFrame(animationFrameId);
      } else {
        animate();
      }
    });
  }

  /* ==========================================================================
     2. GESTIÓN DEL BOTÓN DE BIENVENIDA
     ========================================================================== */
  const startButton = document.getElementById('btn-start');
  if (startButton) {
    startButton.addEventListener('click', function () {
      const card = document.querySelector('.card-container');
      if (card && !prefersReducedMotion) {
        card.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
        card.style.opacity = '0.92';
        card.style.transform = 'scale(0.99)';
      }
    });
  }

})();
