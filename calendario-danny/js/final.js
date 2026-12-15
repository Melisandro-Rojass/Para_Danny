/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ — PÁGINA FINAL
 * Ruta: js/final.js
 * Funcionalidad:
 *   - Fondo oscuro con partículas luminosas flotando lentamente y destellos sutiles.
 *   - Corazón tridimensional paramétrico en Canvas 2D con sombreado volumétrico,
 *     brillo especular y latido humano realista (lub-dub) con iluminación rojiza.
 *   - Respeto total a prefers-reduced-motion.
 */

(function () {
  'use strict';

  var bgCanvas = document.getElementById('final-bg-canvas');
  var heartCanvas = document.getElementById('heart-canvas');
  var auraEl = document.getElementById('heart-ambient-aura');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
     1. PARTÍCULAS LUMINOSAS SUTILES DE FONDO
     ====================================================================== */
  if (bgCanvas) {
    var bgCtx = bgCanvas.getContext('2d');
    var BW = 0;
    var BH = 0;
    var bgAnimId = null;
    var particles = [];

    function initBgParticles() {
      particles = [];
      var count = prefersReducedMotion ? 16 : (BW < 600 ? 22 : 38);
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * BW,
          y: Math.random() * BH,
          r: 0.8 + Math.random() * 1.6,
          vy: -(0.12 + Math.random() * 0.22),
          vx: (Math.random() - 0.5) * 0.14,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.02,
          color: Math.random() < 0.35 ? '#f5b8c8' : '#e8ecff'
        });
      }
    }

    function resizeBg() {
      BW = window.innerWidth;
      BH = window.innerHeight;
      bgCanvas.width = BW;
      bgCanvas.height = BH;
      initBgParticles();
    }

    function renderBg() {
      bgCtx.clearRect(0, 0, BW, BH);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (!prefersReducedMotion) {
          p.phase += p.speed;
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) {
            p.y = BH + 10;
            p.x = Math.random() * BW;
          }
          if (p.x < -10) p.x = BW + 10;
          if (p.x > BW + 10) p.x = -10;
        }
        var alpha = prefersReducedMotion ? 0.35 : (0.18 + 0.38 * (0.5 + 0.5 * Math.sin(p.phase)));
        bgCtx.globalAlpha = alpha;
        bgCtx.fillStyle = p.color;
        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        bgCtx.fill();
      }
      bgCtx.globalAlpha = 1;
      if (!prefersReducedMotion) {
        bgAnimId = requestAnimationFrame(renderBg);
      }
    }

    window.addEventListener('resize', resizeBg);
    resizeBg();
    renderBg();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (bgAnimId) cancelAnimationFrame(bgAnimId);
        bgAnimId = null;
      } else if (!prefersReducedMotion && !bgAnimId) {
        bgAnimId = requestAnimationFrame(renderBg);
      }
    });
  }

  /* ======================================================================
     2. CORAZÓN VOLUMÉTRICO CON LATIDO HUMANO REALISTA (LUB-DUB)
     ====================================================================== */
  if (heartCanvas) {
    var hCtx = heartCanvas.getContext('2d');
    var HW = 0;
    var HH = 0;
    var dpr = 1;
    var heartAnimId = null;
    var startTs = performance.now();

    function resizeHeart() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = heartCanvas.parentElement.getBoundingClientRect();
      var cssW = Math.max(180, rect.width || 280);
      var cssH = Math.max(170, rect.height || 260);
      HW = Math.floor(cssW * dpr);
      HH = Math.floor(cssH * dpr);
      heartCanvas.width = HW;
      heartCanvas.height = HH;
      if (prefersReducedMotion) {
        drawHeartFrame(1.0, 0.35);
      }
    }

    /**
     * Curva paramétrica clásica de corazón suave y simétrico.
     * x = 16 sin^3(t)
     * y = -(13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t))
     */
    function traceHeartPath(ctx, cx, cy, unitScale) {
      ctx.beginPath();
      var steps = 160;
      for (var i = 0; i <= steps; i++) {
        var t = (i / steps) * Math.PI * 2;
        var hx = 16 * Math.pow(Math.sin(t), 3);
        var hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        var px = cx + hx * unitScale;
        var py = cy + (hy + 2.2) * unitScale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }

    /**
     * Simula un latido humano fisiológico (lub-dub) en ciclo de 1.2s.
     * Retorna { scale, glow } con transiciones suaves sin saltos bruscos.
     */
    function computeHeartbeat(elapsedMs) {
      var cycleMs = 1220;
      var phase = (elapsedMs % cycleMs) / cycleMs; // 0..1

      // Pulso 1 (Lub): pico en phase = 0.10
      var lub = Math.exp(-Math.pow((phase - 0.10) / 0.055, 2));
      // Pulso 2 (Dub): pico en phase = 0.27
      var dub = 0.65 * Math.exp(-Math.pow((phase - 0.27) / 0.06, 2));

      var pulse = Math.max(lub, dub);
      return {
        scale: 1.0 + pulse * 0.095,
        glow: 0.28 + pulse * 0.72
      };
    }

    function drawHeartFrame(beatScale, glowIntensity) {
      hCtx.clearRect(0, 0, HW, HH);

      var cx = HW * 0.5;
      var cy = HH * 0.5;
      var baseUnit = (Math.min(HW, HH) / 38) * beatScale;

      // 1. Halo exterior suave rojizo que crece con el latido
      var haloR = Math.min(HW, HH) * (0.44 + glowIntensity * 0.08);
      var outerGlow = hCtx.createRadialGradient(cx, cy, baseUnit * 4, cx, cy, haloR);
      outerGlow.addColorStop(0, 'rgba(235, 48, 86, ' + (0.36 + glowIntensity * 0.28) + ')');
      outerGlow.addColorStop(0.55, 'rgba(180, 24, 64, ' + (0.12 + glowIntensity * 0.12) + ')');
      outerGlow.addColorStop(1, 'rgba(120, 10, 40, 0)');
      hCtx.fillStyle = outerGlow;
      hCtx.beginPath();
      hCtx.arc(cx, cy, haloR, 0, Math.PI * 2);
      hCtx.fill();

      // 2. Cuerpo principal del corazón con sombreado 3D volumétrico
      hCtx.save();
      traceHeartPath(hCtx, cx, cy, baseUnit);

      hCtx.shadowColor = 'rgba(235, 52, 92, ' + (0.45 + glowIntensity * 0.4) + ')';
      hCtx.shadowBlur = (18 + glowIntensity * 18) * dpr;

      var bodyGrad = hCtx.createRadialGradient(
        cx - baseUnit * 5.2,
        cy - baseUnit * 5.5,
        baseUnit * 1.2,
        cx + baseUnit * 1.5,
        cy + baseUnit * 2.5,
        baseUnit * 20
      );
      bodyGrad.addColorStop(0, '#ff8fa8');
      bodyGrad.addColorStop(0.22, '#eb325a');
      bodyGrad.addColorStop(0.62, '#a81235');
      bodyGrad.addColorStop(1, '#4a0618');

      hCtx.fillStyle = bodyGrad;
      hCtx.fill();
      hCtx.restore();

      // 3. Iluminación interna cálida (subsurface glow) + recorte dentro del corazón
      hCtx.save();
      traceHeartPath(hCtx, cx, cy, baseUnit);
      hCtx.clip();

      var innerGlow = hCtx.createRadialGradient(
        cx,
        cy - baseUnit * 1.5,
        0,
        cx,
        cy,
        baseUnit * 14
      );
      innerGlow.addColorStop(0, 'rgba(255, 195, 210, ' + (0.14 + glowIntensity * 0.22) + ')');
      innerGlow.addColorStop(1, 'rgba(255, 80, 110, 0)');
      hCtx.fillStyle = innerGlow;
      hCtx.fillRect(0, 0, HW, HH);

      // Reflejo especular suave en el lóbulo izquierdo para sensación 3D
      hCtx.save();
      hCtx.translate(cx - baseUnit * 6.2, cy - baseUnit * 5.4);
      hCtx.rotate(-0.48);
      var specGrad = hCtx.createRadialGradient(0, 0, 0, 0, 0, baseUnit * 4.2);
      specGrad.addColorStop(0, 'rgba(255, 240, 245, 0.58)');
      specGrad.addColorStop(0.6, 'rgba(255, 200, 215, 0.16)');
      specGrad.addColorStop(1, 'rgba(255, 200, 215, 0)');
      hCtx.fillStyle = specGrad;
      hCtx.beginPath();
      hCtx.ellipse(0, 0, baseUnit * 4.2, baseUnit * 2.3, 0, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.restore();

      // Borde inferior sutil de luz reflejada
      hCtx.strokeStyle = 'rgba(255, 175, 195, ' + (0.22 + glowIntensity * 0.18) + ')';
      hCtx.lineWidth = 1.6 * dpr;
      traceHeartPath(hCtx, cx, cy, baseUnit * 0.99);
      hCtx.stroke();

      hCtx.restore();

      if (auraEl) {
        auraEl.style.opacity = String(0.35 + glowIntensity * 0.5);
      }
    }

    function renderHeart(now) {
      var beat = computeHeartbeat(now - startTs);
      drawHeartFrame(beat.scale, beat.glow);
      if (!prefersReducedMotion) {
        heartAnimId = requestAnimationFrame(renderHeart);
      }
    }

    window.addEventListener('resize', resizeHeart);
    resizeHeart();

    if (prefersReducedMotion) {
      drawHeartFrame(1.0, 0.35);
    } else {
      heartAnimId = requestAnimationFrame(renderHeart);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (heartAnimId) cancelAnimationFrame(heartAnimId);
        heartAnimId = null;
      } else if (!prefersReducedMotion && !heartAnimId) {
        heartAnimId = requestAnimationFrame(renderHeart);
      }
    });
  }
})();
