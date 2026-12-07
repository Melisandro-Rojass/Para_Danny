/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ — DÍA 13: CONSTRUYENDO UNA VIDA PARA TI
 * Ruta: js/dia-13.js
 * Funcionalidad:
 *   - Cielo nocturno azul inspirado en Fortnite (estrellas, luna tenue, partículas azules/violetas y siluetas discretas de estructuras).
 *   - Transición suave desde la introducción hacia la imagen original de Fortnite.
 *   - Revelado progresivo de la imagen protagonista y dedicatoria inferior.
 */

(function () {
  'use strict';

  var canvas = document.getElementById('fn-night-canvas');
  var introScreen = document.getElementById('fn-intro-screen');
  var btnDiscover = document.getElementById('btn-discover-build');
  var mainWrapper = document.getElementById('fn-main-wrapper');
  var mainImage = document.getElementById('fn-main-image');
  var dedicationCard = document.getElementById('fn-dedication-card');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
     1. CANVAS NOCTURNO INSPIRADO EN FORTNITE
     ====================================================================== */
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var W = 0;
    var H = 0;
    var animId = null;
    var tick = 0;

    var stars = [];
    var particles = [];

    function initNightScene() {
      stars = [];
      particles = [];

      var starCount = Math.min(85, Math.floor((W * H) / 15000));
      for (var i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H * 0.72,
          r: 0.7 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.014 + Math.random() * 0.022
        });
      }

      var particleCount = W < 600 ? 14 : 24;
      for (var p = 0; p < particleCount; p++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 1.5 + Math.random() * 2.2,
          vy: -(0.15 + Math.random() * 0.25),
          vx: (Math.random() - 0.5) * 0.2,
          alpha: 0.2 + Math.random() * 0.4,
          color: Math.random() < 0.65 ? '#7cc4ff' : '#b79cff'
        });
      }
    }

    function resizeCanvas() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
      initNightScene();
    }

    function drawFortniteSilhouettes() {
      // Siluetas discretas de estructuras (rampas y muros) en el horizonte inferior
      ctx.save();
      ctx.fillStyle = 'rgba(3, 9, 24, 0.72)';
      ctx.strokeStyle = 'rgba(110, 178, 255, 0.14)';
      ctx.lineWidth = 1.5;

      var baseH = H;
      // Rampa izquierda
      ctx.beginPath();
      ctx.moveTo(W * 0.05, baseH);
      ctx.lineTo(W * 0.17, baseH - 72);
      ctx.lineTo(W * 0.17, baseH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Torre/muro derecho
      ctx.beginPath();
      ctx.rect(W * 0.84, baseH - 86, 48, 86);
      ctx.fill();
      ctx.stroke();

      // Rampa conectada derecha
      ctx.beginPath();
      ctx.moveTo(W * 0.84, baseH);
      ctx.lineTo(W * 0.76, baseH - 54);
      ctx.lineTo(W * 0.84, baseH - 54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    function drawMoon() {
      var mx = W * 0.82;
      var my = H * 0.16;
      var mr = Math.min(34, Math.max(20, W * 0.032));

      var glow = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.8);
      glow.addColorStop(0, 'rgba(203, 232, 255, 0.35)');
      glow.addColorStop(0.5, 'rgba(130, 198, 255, 0.1)');
      glow.addColorStop(1, 'rgba(130, 198, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mx, my, mr * 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(225, 242, 255, 0.82)';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    function renderFrame() {
      tick++;
      ctx.clearRect(0, 0, W, H);

      drawMoon();

      // Estrellas
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var alpha = prefersReducedMotion
          ? 0.65
          : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(tick * s.speed + s.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#eaf4ff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Partículas azules y violetas flotando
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
      drawFortniteSilhouettes();

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(renderFrame);
      }
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    renderFrame();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (animId) cancelAnimationFrame(animId);
        animId = null;
      } else if (!prefersReducedMotion && !animId) {
        animId = requestAnimationFrame(renderFrame);
      }
    });
  }

  /* ======================================================================
     2. TRANSICIÓN DE ENTRADA Y REVELADO DE LA IMAGEN PRINCIPAL
     ====================================================================== */
  function revealMainExperience() {
    if (mainImage) {
      if (mainImage.complete) {
        requestAnimationFrame(function () {
          mainImage.classList.add('is-revealed');
        });
      } else {
        mainImage.addEventListener('load', function () {
          mainImage.classList.add('is-revealed');
        }, { once: true });
      }
    }

    if (dedicationCard) {
      setTimeout(function () {
        dedicationCard.classList.add('is-revealed');
      }, prefersReducedMotion ? 50 : 650);
    }
  }

  if (btnDiscover && introScreen && mainWrapper) {
    btnDiscover.addEventListener('click', function () {
      introScreen.classList.add('is-leaving');
      setTimeout(function () {
        introScreen.hidden = true;
        mainWrapper.hidden = false;
        revealMainExperience();
      }, prefersReducedMotion ? 20 : 600);
    });
  }
})();
