/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ — DÍA 12: UN MENSAJE DESDE LA ALDEA DE LA HOJA
 * Ruta: js/dia-12.js
 * Funcionalidad:
 *   - Revelado suave de la fotografía original sin recortes.
 *   - Simulación orgánica de hojas de Konoha cayendo con 3 planos de profundidad,
 *     rotación 3D sutil, brisa curva, velocidades variadas y progresión suave de entrada.
 *   - Adaptación automática a móvil y respeto a prefers-reduced-motion.
 */

(function () {
  'use strict';

  var mainPhoto = document.getElementById('konoha-main-photo');
  var bgBlur = document.getElementById('konoha-bg-blur');
  var backdrop = bgBlur ? bgBlur.parentElement : null;
  var missingNotice = document.getElementById('konoha-missing-notice');
  var canvas = document.getElementById('konoha-leaves-canvas');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
     1. REVELADO SUAVE DE LA FOTOGRAFÍA ORIGINAL
     ====================================================================== */
  function revealPhoto() {
    if (mainPhoto) mainPhoto.classList.add('is-loaded');
    if (backdrop) backdrop.classList.add('is-loaded');
  }

  if (mainPhoto) {
    if (mainPhoto.complete) {
      if (mainPhoto.naturalWidth > 0) {
        requestAnimationFrame(revealPhoto);
      } else {
        if (missingNotice) missingNotice.hidden = false;
      }
    } else {
      mainPhoto.addEventListener('load', function () {
        revealPhoto();
      });
      mainPhoto.addEventListener('error', function () {
        if (mainPhoto) mainPhoto.style.display = 'none';
        if (backdrop) backdrop.style.display = 'none';
        if (missingNotice) missingNotice.hidden = false;
      });
    }
  }

  /* ======================================================================
     2. ANIMACIÓN ORGÁNICA DE HOJAS DE KONOHA CON PROFUNDIDAD
     ====================================================================== */
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = 0;
  var H = 0;
  var dpr = 1;
  var animId = null;
  var startTime = performance.now();

  // Paleta natural de hojas verdes de Konoha (tonos claros, medios y oscuros)
  var LEAF_PALETTES = [
    { fill: '#8cc665', vein: '#6fa64b' }, // Verde hoja claro
    { fill: '#6bb34e', vein: '#4d8a35' }, // Verde fresco
    { fill: '#4c943a', vein: '#356c27' }, // Verde medio
    { fill: '#357332', vein: '#234f21' }, // Verde bosque profundo
    { fill: '#7ba64c', vein: '#597a34' }, // Verde oliva luminoso
    { fill: '#a2d178', vein: '#79a853' }  // Brote iluminado por el sol
  ];

  var leaves = [];
  var maxLeaves = 42;

  function computeTargetLeafCount() {
    if (prefersReducedMotion) return 10;
    if (W < 600) return 24;
    if (W < 1024) return 34;
    return 46;
  }

  function resizeCanvas() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    maxLeaves = computeTargetLeafCount();
  }

  /**
   * Crea una hoja con capa de profundidad:
   * - layer 0 (fondo): pequeñas, semitransparentes, desenfoque sutil, cruce más ágil.
   * - layer 1 (medio): tamaño estándar, nítidas, caída orgánica moderada.
   * - layer 2 (primer plano): ligeramente mayores, desenfoque suave, caída lenta frente a la imagen.
   */
  function createLeaf(spawnAnywhereY) {
    var roll = Math.random();
    var layer = roll < 0.42 ? 0 : (roll < 0.82 ? 1 : 2);
    var palette = LEAF_PALETTES[Math.floor(Math.random() * LEAF_PALETTES.length)];

    var size, vy, vxBase, alpha, swayAmp, blurPx;
    if (layer === 0) {
      size = 7 + Math.random() * 4;
      vy = 0.95 + Math.random() * 0.75; // Fondo cruza un poco más rápido para crear paralaje
      vxBase = 0.25 + Math.random() * 0.45;
      alpha = 0.34 + Math.random() * 0.2;
      swayAmp = 0.35 + Math.random() * 0.45;
      blurPx = 1.2;
    } else if (layer === 1) {
      size = 10 + Math.random() * 5;
      vy = 0.65 + Math.random() * 0.55;
      vxBase = 0.12 + Math.random() * 0.35;
      alpha = 0.68 + Math.random() * 0.22;
      swayAmp = 0.55 + Math.random() * 0.55;
      blurPx = 0;
    } else {
      size = 13 + Math.random() * 5;
      vy = 0.45 + Math.random() * 0.35; // Primer plano desciende con calma sin estorbar la lectura
      vxBase = -0.05 + Math.random() * 0.3;
      alpha = 0.52 + Math.random() * 0.2;
      swayAmp = 0.7 + Math.random() * 0.6;
      blurPx = 1.6;
    }

    return {
      layer: layer,
      x: Math.random() * (W + 80) - 40,
      y: spawnAnywhereY ? Math.random() * H : (-24 - Math.random() * 80),
      size: size,
      vy: vy,
      vxBase: vxBase,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.014 + Math.random() * 0.018,
      swayAmp: swayAmp,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      spinPhase: Math.random() * Math.PI * 2,
      spinSpeed: 0.02 + Math.random() * 0.025,
      alpha: alpha,
      blurPx: blurPx,
      fill: palette.fill,
      vein: palette.vein
    };
  }

  function drawLeaf(leaf) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rot);

    // Simulación suave de giro sobre su propio eje
    var spinScale = 0.45 + 0.55 * Math.abs(Math.cos(leaf.spinPhase));
    ctx.scale(1, spinScale);
    ctx.globalAlpha = leaf.alpha;

    if (leaf.blurPx > 0) {
      ctx.shadowColor = leaf.fill;
      ctx.shadowBlur = leaf.blurPx * 2.2;
    }

    var s = leaf.size;

    // Silueta orgánica inspirada en una hoja de árbol de Konoha
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, 0);
    ctx.quadraticCurveTo(-s * 0.15, -s * 0.52, s * 0.78, 0);
    ctx.quadraticCurveTo(-s * 0.15, s * 0.52, -s * 0.72, 0);
    ctx.closePath();
    ctx.fillStyle = leaf.fill;
    ctx.fill();

    // Nervadura central delicada
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, 0);
    ctx.lineTo(s * 0.56, 0);
    ctx.strokeStyle = leaf.vein;
    ctx.lineWidth = Math.max(0.7, s * 0.075);
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.restore();
  }

  function initLeaves() {
    leaves = [];
    if (prefersReducedMotion) {
      for (var i = 0; i < maxLeaves; i++) {
        leaves.push(createLeaf(true));
      }
      return;
    }

    // Entrada progresiva: iniciar con pocas hojas y aumentar naturalmente
    var initialCount = Math.min(8, maxLeaves);
    for (var j = 0; j < initialCount; j++) {
      leaves.push(createLeaf(false));
    }
  }

  function renderFrame(now) {
    ctx.clearRect(0, 0, W, H);

    // Progresión suave durante los primeros 2.5 segundos tras entrar
    if (!prefersReducedMotion && leaves.length < maxLeaves) {
      var elapsed = now - startTime;
      var targetNow = Math.min(maxLeaves, 8 + Math.floor((elapsed / 2500) * (maxLeaves - 8)));
      while (leaves.length < targetNow) {
        leaves.push(createLeaf(false));
      }
    }

    // Dibujar por capas (fondo -> medio -> primer plano)
    for (var layer = 0; layer <= 2; layer++) {
      for (var i = 0; i < leaves.length; i++) {
        var leaf = leaves[i];
        if (leaf.layer !== layer) continue;

        if (!prefersReducedMotion) {
          leaf.swayPhase += leaf.swaySpeed;
          leaf.spinPhase += leaf.spinSpeed;
          leaf.x += leaf.vxBase + Math.sin(leaf.swayPhase) * leaf.swayAmp;
          leaf.y += leaf.vy;
          leaf.rot += leaf.vRot;

          if (leaf.y > H + 36 || leaf.x > W + 60 || leaf.x < -60) {
            leaves[i] = createLeaf(false);
          }
        }

        drawLeaf(leaf);
      }
    }

    if (!prefersReducedMotion) {
      animId = requestAnimationFrame(renderFrame);
    }
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  initLeaves();
  animId = requestAnimationFrame(renderFrame);

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (animId) cancelAnimationFrame(animId);
      animId = null;
    } else if (!prefersReducedMotion && !animId) {
      animId = requestAnimationFrame(renderFrame);
    }
  });
})();
