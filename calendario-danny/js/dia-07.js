/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 7: EL JARDÍN QUE FLORECE POR TI
 * Ruta: js/dia-07.js
 *
 * Motor interactivo de jardín Canvas 2D:
 *  - Paisaje multicapa con profundidad, cielo al atardecer y colinas verdes.
 *  - Árbol central de cerezo con ramas orgánicas y copa florecida.
 *  - 5 flores protagonistas con botánica detallada e identificable.
 *  - Animaciones: viento en tallos, mariposas, pétalos cayendo y luciérnagas.
 *  - Cámara con zoom cinemático hacia la flor seleccionada y tarjeta modal.
 */

(function () {
  'use strict';

  /* ======================================================================
     0. ELEMENTOS DEL DOM Y ESTADO
     ====================================================================== */
  const canvas = document.getElementById('garden-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const introScreen = document.getElementById('garden-intro-screen');
  const btnEnterGarden = document.getElementById('btn-enter-garden');
  const exploreHint = document.getElementById('garden-explore-hint');

  const flowerModal = document.getElementById('flower-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const btnReturnGarden = document.getElementById('btn-return-garden');
  const modalFlowerIcon = document.getElementById('modal-flower-icon');
  const modalFlowerTag = document.getElementById('modal-flower-tag');
  const modalFlowerTitle = document.getElementById('modal-flower-title');
  const modalFlowerText = document.getElementById('modal-flower-text');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let animId = null;
  let time = 0;
  let isGardenActive = false;

  // Cámara con zoom y paneo suave (lerp)
  const camera = {
    x: 0,
    y: 0,
    zoom: 1,
    targetX: 0,
    targetY: 0,
    targetZoom: 1
  };

  /* ======================================================================
     1. DATOS DE FLORES PROTAGONISTAS Y ÁRBOL CENTRAL
     ====================================================================== */
  const FLOWERS = [
    {
      id: 'rose',
      name: 'Rosa rosada',
      subtitle: 'Rosa rosada — Tu belleza',
      tag: 'Tu belleza',
      icon: '🌹',
      text: '«Si cada rosa representara una parte de tu belleza, necesitaría un jardín infinito para intentar describirla. Y aun así, ninguna sería tan especial como tú, Danny. ♡»',
      relX: 0.22,
      relY: 0.82,
      scale: 1.15,
      type: 'rose'
    },
    {
      id: 'tulip',
      name: 'Tulipán blanco',
      subtitle: 'Tulipán blanco — Tu dulzura',
      tag: 'Tu dulzura',
      icon: '🌷',
      text: '«Hay algo en tu manera de ser que transmite una dulzura difícil de explicar. Como un tulipán que florece en silencio, haces que incluso los momentos más sencillos tengan algo bonito. ♡»',
      relX: 0.36,
      relY: 0.88,
      scale: 1.1,
      type: 'tulip'
    },
    {
      id: 'tree',
      name: 'Árbol de cerezo central',
      subtitle: 'El corazón de mi universo',
      tag: 'Para ti, Danny',
      icon: '🌸',
      text: '«Danny, si pudiera crear un lugar donde guardar todas las cosas bonitas que me haces sentir, sería un jardín como este. Pondría en él una flor por cada sonrisa que me regalas, una estrella por cada pensamiento bonito que me inspiras y un árbol que creciera eternamente para representar lo mucho que significa tu existencia. Y aunque este jardín estuviera lleno de las flores más hermosas del mundo, seguiría teniendo algo muy claro: la flor más especial siempre serías tú. ♡»',
      relX: 0.50,
      relY: 0.58,
      scale: 1.0,
      type: 'tree'
    },
    {
      id: 'sunflower',
      name: 'Girasol dorado',
      subtitle: 'Girasol dorado — Tu sonrisa',
      tag: 'Tu sonrisa',
      icon: '🌻',
      text: '«Los girasoles buscan la luz del sol, pero si pudieran conocerte, probablemente pasarían sus días mirando tu sonrisa. Porque tienes una manera muy especial de iluminarlo todo. ♡»',
      relX: 0.64,
      relY: 0.86,
      scale: 1.25,
      type: 'sunflower'
    },
    {
      id: 'sakura',
      name: 'Flor de cerezo',
      subtitle: 'Flor de cerezo — Tu esencia',
      tag: 'Tu esencia',
      icon: '🌸',
      text: '«Las flores de cerezo nos recuerdan que la belleza puede encontrarse en los pequeños instantes. Tú eres así, Danny: una de esas personas cuya existencia hace que el mundo parezca un poquito más bonito. ♡»',
      relX: 0.78,
      relY: 0.80,
      scale: 1.05,
      type: 'sakura'
    },
    {
      id: 'lily',
      name: 'Lirio blanco',
      subtitle: 'Lirio blanco — Lo especial que eres',
      tag: 'Lo especial que eres',
      icon: '🤍',
      text: '«Entre tantas flores diferentes, cada una con su propio encanto, ninguna necesita parecerse a otra para ser hermosa. Y tú tampoco necesitas ser nadie más, porque tu esencia es lo que te hace tan especial. ♡»',
      relX: 0.88,
      relY: 0.85,
      scale: 1.1,
      type: 'lily'
    }
  ];

  let hoveredFlowerIndex = -1;
  let selectedFlowerIndex = -1;

  /* ======================================================================
     2. PARTÍCULAS: PÉTALOS, LUCIÉRNAGAS Y MARIPOSAS
     ====================================================================== */
  const petals = [];
  const fireflies = [];
  const butterflies = [];

  function initParticles() {
    petals.length = 0;
    for (let i = 0; i < 30; i++) {
      petals.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: Math.random() * 5 + 6,
        vx: Math.random() * 0.8 + 0.4,
        vy: Math.random() * 0.7 + 0.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.03,
        swaySpeed: Math.random() * 0.02 + 0.01,
        swayAmp: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.4 + 0.5
      });
    }

    fireflies.length = 0;
    for (let i = 0; i < 35; i++) {
      fireflies.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.7 + H * 0.3,
        baseR: Math.random() * 2 + 1.5,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.3,
        pulseSpeed: Math.random() * 2 + 1,
        pulseOffset: Math.random() * Math.PI * 2
      });
    }

    butterflies.length = 0;
    const butterflyColors = ['#f8b4c4', '#ffd59e', '#cfc2e8'];
    for (let i = 0; i < 3; i++) {
      butterflies.push({
        baseX: W * (0.25 + i * 0.25),
        baseY: H * (0.65 + (i % 2) * 0.1),
        orbitRx: 80 + i * 30,
        orbitRy: 35 + i * 15,
        speed: 0.015 + i * 0.005,
        angle: i * 2,
        wingAngle: 0,
        color: butterflyColors[i % butterflyColors.length]
      });
    }
  }

  /* ======================================================================
     3. RENDERIZADO: CIELO, COLINAS, CAMINO Y VEGETACIÓN
     ====================================================================== */
  function drawSky() {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.75);
    skyGrad.addColorStop(0, '#ebd8ed');   // Lavanda suave
    skyGrad.addColorStop(0.35, '#fde3ea');// Rosa amanecer
    skyGrad.addColorStop(0.7, '#fff1e0'); // Oro atardecer
    skyGrad.addColorStop(1, '#fffaeb');   // Crema cálido
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Sol cálido con halo dorado
    const sunX = W * 0.5;
    const sunY = H * 0.32;
    const sunPulse = prefersReducedMotion ? 0 : Math.sin(time * 0.8) * 4;

    const sunHalo = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 130 + sunPulse);
    sunHalo.addColorStop(0, 'rgba(255, 248, 220, 0.75)');
    sunHalo.addColorStop(0.4, 'rgba(255, 225, 175, 0.35)');
    sunHalo.addColorStop(1, 'rgba(255, 215, 160, 0)');
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 130 + sunPulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff9ec';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 32, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDistantHills() {
    // Colinas lejanas (lila/verde brumoso)
    ctx.fillStyle = '#cfb9d1';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.55);
    ctx.quadraticCurveTo(W * 0.25, H * 0.48, W * 0.5, H * 0.54);
    ctx.quadraticCurveTo(W * 0.75, H * 0.60, W, H * 0.50);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Colinas medias (verde salvia suave)
    ctx.fillStyle = '#a1be99';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.62);
    ctx.quadraticCurveTo(W * 0.35, H * 0.56, W * 0.65, H * 0.64);
    ctx.quadraticCurveTo(W * 0.85, H * 0.68, W, H * 0.60);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
  }

  function drawPathAndLawn() {
    // Césped principal del primer plano
    const lawnGrad = ctx.createLinearGradient(0, H * 0.65, 0, H);
    lawnGrad.addColorStop(0, '#7ea974');
    lawnGrad.addColorStop(0.5, '#6c9662');
    lawnGrad.addColorStop(1, '#5a8251');
    ctx.fillStyle = lawnGrad;

    ctx.beginPath();
    ctx.moveTo(0, H * 0.66);
    ctx.quadraticCurveTo(W * 0.3, H * 0.62, W * 0.5, H * 0.66);
    ctx.quadraticCurveTo(W * 0.75, H * 0.70, W, H * 0.65);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Pequeño camino serpenteante hacia el centro
    ctx.fillStyle = '#e5d7c3';
    ctx.beginPath();
    ctx.moveTo(W * 0.44, H * 0.68);
    ctx.quadraticCurveTo(W * 0.47, H * 0.78, W * 0.41, H);
    ctx.lineTo(W * 0.59, H);
    ctx.quadraticCurveTo(W * 0.53, H * 0.78, W * 0.56, H * 0.68);
    ctx.closePath();
    ctx.fill();

    // Textura y guijarros en el camino
    ctx.fillStyle = 'rgba(195, 175, 155, 0.45)';
    for (let i = 0; i < 24; i++) {
      const px = W * (0.46 + Math.sin(i * 9) * 0.05);
      const py = H * (0.70 + (i / 24) * 0.28);
      ctx.beginPath();
      ctx.ellipse(px, py, 4 + (i % 3), 2.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ======================================================================
     4. ÁRBOL CENTRAL DE CEREZO
     ====================================================================== */
  function drawCherryTree(x, y, isHovered) {
    ctx.save();
    ctx.translate(x, y);

    const sway = prefersReducedMotion ? 0 : Math.sin(time * 0.8) * 0.015;
    ctx.rotate(sway);

    // Halo cálido si está en hover
    if (isHovered) {
      const halo = ctx.createRadialGradient(0, -90, 20, 0, -90, 150);
      halo.addColorStop(0, 'rgba(255, 235, 180, 0.55)');
      halo.addColorStop(0.6, 'rgba(249, 197, 209, 0.3)');
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -90, 150, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tronco y ramas orgánicas
    ctx.strokeStyle = '#5c4033';
    ctx.lineCap = 'round';

    // Tronco principal
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.quadraticCurveTo(-6, -20, 0, -60);
    ctx.stroke();

    // Rama izquierda
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, -45);
    ctx.quadraticCurveTo(-35, -70, -65, -85);
    ctx.stroke();

    // Rama derecha
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.quadraticCurveTo(30, -75, 60, -90);
    ctx.stroke();

    // Rama central superior
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.quadraticCurveTo(10, -95, 0, -120);
    ctx.stroke();

    // Copa florecida en racimos suaves
    const clusters = [
      { cx: 0, cy: -125, r: 42, color: '#fbc5d3' },
      { cx: -50, cy: -95, r: 38, color: '#f9b5c7' },
      { cx: 50, cy: -100, r: 40, color: '#fad0dc' },
      { cx: -25, cy: -75, r: 35, color: '#f7a9be' },
      { cx: 30, cy: -75, r: 36, color: '#fbc3d2' },
      { cx: 0, cy: -85, r: 45, color: '#fff0f4' }
    ];

    for (const c of clusters) {
      const grad = ctx.createRadialGradient(c.cx, c.cy, c.r * 0.2, c.cx, c.cy, c.r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, c.color);
      grad.addColorStop(1, 'rgba(235, 140, 165, 0.7)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.cx, c.cy, c.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pequeñas flores de acento
    for (let i = 0; i < 18; i++) {
      const fx = Math.sin(i * 2.3) * 55;
      const fy = -100 + Math.cos(i * 3.1) * 35;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dfb25a';
      ctx.beginPath();
      ctx.arc(fx, fy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Indicador circular si está en hover
    if (isHovered) {
      ctx.fillStyle = '#dfb25a';
      ctx.font = 'bold 15px serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', 0, -170);
    }

    ctx.restore();
  }

  /* ======================================================================
     5. DIBUJO DE LAS FLORES INDIVIDUALES
     ====================================================================== */
  function drawStem(stemH, swayAngle) {
    ctx.strokeStyle = '#4e7a42';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(swayAngle * 15, -stemH * 0.5, swayAngle * 30, -stemH);
    ctx.stroke();

    // Hoja izquierda
    ctx.fillStyle = '#5c8c50';
    ctx.beginPath();
    ctx.ellipse(-10 + swayAngle * 8, -stemH * 0.4, 12, 5, -0.6, 0, Math.PI * 2);
    ctx.fill();

    // Hoja derecha
    ctx.beginPath();
    ctx.ellipse(10 + swayAngle * 12, -stemH * 0.55, 12, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1. Rosa Rosada
  function drawRoseFlower(isHovered, swayAngle) {
    const stemH = 65;
    drawStem(stemH, swayAngle);

    ctx.save();
    ctx.translate(swayAngle * 30, -stemH);
    if (isHovered) ctx.scale(1.12, 1.12);

    // Cáliz verde
    ctx.fillStyle = '#3c6633';
    ctx.beginPath();
    ctx.arc(0, 4, 8, 0, Math.PI);
    ctx.fill();

    // Pétalos superpuestos de rosa
    const layers = [
      { r: 24, c1: '#eb7a98', c2: '#c94266' },
      { r: 18, c1: '#f89ab2', c2: '#d45377' },
      { r: 12, c1: '#fbc5d3', c2: '#e56c8c' },
      { r: 7,  c1: '#fff0f4', c2: '#eb7a98' }
    ];

    for (let i = 0; i < layers.length; i++) {
      const l = layers[i];
      const grad = ctx.createRadialGradient(0, -3, 2, 0, 0, l.r);
      grad.addColorStop(0, l.c1);
      grad.addColorStop(1, l.c2);
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.ellipse(0, 0, l.r, l.r * 0.88, (i % 2) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Espiral central
    ctx.strokeStyle = '#851d38';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -1, 3.5, 0.2, Math.PI * 1.6);
    ctx.stroke();

    ctx.restore();
  }

  // 2. Tulipán Blanco
  function drawTulipFlower(isHovered, swayAngle) {
    const stemH = 70;
    drawStem(stemH, swayAngle);

    ctx.save();
    ctx.translate(swayAngle * 30, -stemH);
    if (isHovered) ctx.scale(1.12, 1.12);

    // Copa del tulipán
    const tulipGrad = ctx.createLinearGradient(0, -25, 0, 10);
    tulipGrad.addColorStop(0, '#ffffff');
    tulipGrad.addColorStop(0.7, '#fbf3f5');
    tulipGrad.addColorStop(1, '#edd3db');
    ctx.fillStyle = tulipGrad;

    // Pétalo trasero
    ctx.beginPath();
    ctx.ellipse(0, -8, 14, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pétalo izquierdo
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-7, -5, 10, 18, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Pétalo derecho
    ctx.beginPath();
    ctx.ellipse(7, -5, 10, 18, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Borde acentuado
    ctx.strokeStyle = 'rgba(212, 160, 180, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -14, 5, 0, Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  // 3. Girasol Dorado
  function drawSunflower(isHovered, swayAngle) {
    const stemH = 80;
    drawStem(stemH, swayAngle);

    ctx.save();
    ctx.translate(swayAngle * 30, -stemH);
    if (isHovered) ctx.scale(1.12, 1.12);

    // Pétalos dorados radiantes
    const petalCount = 14;
    ctx.fillStyle = '#fdb82c';
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, -22, 6, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd15c';
      ctx.beginPath();
      ctx.ellipse(0, -21, 3.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Centro marrón aterciopelado
    const centerGrad = ctx.createRadialGradient(0, 0, 3, 0, 0, 14);
    centerGrad.addColorStop(0, '#4a2c11');
    centerGrad.addColorStop(0.7, '#6b401a');
    centerGrad.addColorStop(1, '#8c5322');
    ctx.fillStyle = centerGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    // Semillas / textura
    ctx.fillStyle = '#dfb25a';
    for (let i = 0; i < 8; i++) {
      const sa = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(sa) * 7, Math.sin(sa) * 7, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 4. Flor de Cerezo (Sakura abierta)
  function drawSakuraFlower(isHovered, swayAngle) {
    const stemH = 60;
    drawStem(stemH, swayAngle);

    ctx.save();
    ctx.translate(swayAngle * 30, -stemH);
    if (isHovered) ctx.scale(1.12, 1.12);

    // 5 pétalos con muesca suave
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      ctx.save();
      ctx.rotate(angle);

      const petalGrad = ctx.createRadialGradient(0, -14, 2, 0, -14, 16);
      petalGrad.addColorStop(0, '#ffffff');
      petalGrad.addColorStop(0.6, '#f9c5d1');
      petalGrad.addColorStop(1, '#e889a2');
      ctx.fillStyle = petalGrad;

      ctx.beginPath();
      ctx.ellipse(0, -14, 9, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Muesca sutil de flor de cerezo
      ctx.fillStyle = '#ebd8ed';
      ctx.beginPath();
      ctx.arc(0, -26, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Estambres y pistilo
    ctx.strokeStyle = '#d4829a';
    ctx.lineWidth = 1;
    for (let j = 0; j < 8; j++) {
      const sa = (j / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * 6, Math.sin(sa) * 6);
      ctx.stroke();
    }

    ctx.fillStyle = '#dfb25a';
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 5. Lirio Blanco
  function drawLilyFlower(isHovered, swayAngle) {
    const stemH = 75;
    drawStem(stemH, swayAngle);

    ctx.save();
    ctx.translate(swayAngle * 30, -stemH);
    if (isHovered) ctx.scale(1.12, 1.12);

    // 6 pétalos curvados elegantes
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      ctx.save();
      ctx.rotate(angle);

      const lilyGrad = ctx.createLinearGradient(0, 0, 0, -28);
      lilyGrad.addColorStop(0, '#d1e6cb'); // Base verde lima suave
      lilyGrad.addColorStop(0.3, '#ffffff');
      lilyGrad.addColorStop(1, '#fffaf8');
      ctx.fillStyle = lilyGrad;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-6, -16, 0, -28);
      ctx.quadraticCurveTo(6, -16, 0, 0);
      ctx.fill();

      // Vena central
      ctx.strokeStyle = 'rgba(160, 200, 150, 0.5)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -24);
      ctx.stroke();

      ctx.restore();
    }

    // Estambres dorados salientes
    for (let j = 0; j < 5; j++) {
      const sa = (j / 5) * Math.PI * 2;
      ctx.strokeStyle = '#c5dbb8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * 11, Math.sin(sa) * 11);
      ctx.stroke();

      ctx.fillStyle = '#b8860b';
      ctx.beginPath();
      ctx.ellipse(Math.cos(sa) * 11, Math.sin(sa) * 11, 2.5, 1.2, sa, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /* ======================================================================
     6. DIBUJO GENERAL DE FLORES Y DETECCIÓN
     ====================================================================== */
  function drawAllFlowers() {
    for (let i = 0; i < FLOWERS.length; i++) {
      const f = FLOWERS[i];
      const fx = W * f.relX;
      const fy = H * f.relY;
      const isHovered = (i === hoveredFlowerIndex);

      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(f.scale, f.scale);

      // Brillo / Aura cuando está en hover
      if (isHovered && f.type !== 'tree') {
        const glow = ctx.createRadialGradient(0, -60, 10, 0, -60, 65);
        glow.addColorStop(0, 'rgba(255, 240, 200, 0.65)');
        glow.addColorStop(0.7, 'rgba(249, 197, 209, 0.35)');
        glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -60, 65, 0, Math.PI * 2);
        ctx.fill();
      }

      const swayOffset = i * 1.1;
      const sway = prefersReducedMotion ? 0 : Math.sin(time * 1.4 + swayOffset) * 0.12;

      switch (f.type) {
        case 'tree':
          drawCherryTree(0, 0, isHovered);
          break;
        case 'rose':
          drawRoseFlower(isHovered, sway);
          break;
        case 'tulip':
          drawTulipFlower(isHovered, sway);
          break;
        case 'sunflower':
          drawSunflower(isHovered, sway);
          break;
        case 'sakura':
          drawSakuraFlower(isHovered, sway);
          break;
        case 'lily':
          drawLilyFlower(isHovered, sway);
          break;
      }

      ctx.restore();
    }
  }

  /* ======================================================================
     7. ANIMACIÓN DE PÉTALOS, LUCIÉRNAGAS Y MARIPOSAS
     ====================================================================== */
  function updateAndDrawParticles() {
    // 1. Pétalos cayendo
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      if (!prefersReducedMotion) {
        p.x += p.vx + Math.sin(time * p.swaySpeed) * p.swayAmp;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y > H + 20 || p.x > W + 20) {
          p.x = Math.random() * W * 0.7;
          p.y = -15;
        }
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.opacity;

      const pGrad = ctx.createLinearGradient(0, 0, p.size, p.size);
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(0.5, '#f9c5d1');
      pGrad.addColorStop(1, '#e889a2');
      ctx.fillStyle = pGrad;

      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Luciérnagas flotantes
    for (let i = 0; i < fireflies.length; i++) {
      const f = fireflies[i];
      if (!prefersReducedMotion) {
        f.x += f.vx;
        f.y += f.vy;

        if (f.x < 0) f.x = W;
        if (f.x > W) f.x = 0;
        if (f.y < H * 0.3) f.y = H * 0.95;
        if (f.y > H) f.y = H * 0.35;
      }

      const pulse = prefersReducedMotion ? 0.6 : Math.sin(time * f.pulseSpeed + f.pulseOffset) * 0.35 + 0.65;
      const r = f.baseR * pulse;

      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r * 3);
      grad.addColorStop(0, 'rgba(255, 245, 180, 0.9)');
      grad.addColorStop(0.5, 'rgba(255, 220, 130, 0.4)');
      grad.addColorStop(1, 'rgba(255, 220, 130, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Mariposas
    for (let i = 0; i < butterflies.length; i++) {
      const b = butterflies[i];
      if (!prefersReducedMotion) {
        b.angle += b.speed;
        b.wingAngle = Math.sin(time * 14) * 0.7;
      }

      const bx = b.baseX + Math.cos(b.angle) * b.orbitRx;
      const by = b.baseY + Math.sin(b.angle * 2) * b.orbitRy;

      ctx.save();
      ctx.translate(bx, by);

      // Alas izquierda y derecha batiendo
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.85;

      // Ala izquierda
      ctx.save();
      ctx.scale(Math.cos(b.wingAngle), 1);
      ctx.beginPath();
      ctx.ellipse(-6, -4, 6, 9, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Ala derecha
      ctx.save();
      ctx.scale(Math.cos(b.wingAngle), 1);
      ctx.beginPath();
      ctx.ellipse(6, -4, 6, 9, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Cuerpo
      ctx.fillStyle = '#5c4033';
      ctx.beginPath();
      ctx.ellipse(0, -2, 1.5, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  /* ======================================================================
     8. HIT TESTING (Detección de click/hover en flores)
     ====================================================================== */
  function getFlowerAtCoords(clientX, clientY) {
    // Convertir de coordenadas de pantalla a espacio de mundo con la cámara
    const screenX = clientX * dpr;
    const screenY = clientY * dpr;

    // Invertir transformación de cámara
    const worldX = (screenX - W / 2) / camera.zoom + camera.x;
    const worldY = (screenY - H / 2) / camera.zoom + camera.y;

    for (let i = 0; i < FLOWERS.length; i++) {
      const f = FLOWERS[i];
      const fx = W * f.relX;
      let fy = H * f.relY;
      let hitRadius = 45 * f.scale * dpr;

      if (f.type === 'tree') {
        fy -= 80; // Centro de la copa
        hitRadius = 85 * dpr;
      } else {
        fy -= 45; // Centro de la flor
      }

      const dx = worldX - fx;
      const dy = worldY - fy;

      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        return i;
      }
    }
    return -1;
  }

  /* ======================================================================
     9. MODAL Y CONTROL DE CÁMARA
     ====================================================================== */
  function openFlowerModal(index) {
    if (index < 0 || index >= FLOWERS.length) return;
    selectedFlowerIndex = index;
    const f = FLOWERS[index];

    modalFlowerIcon.textContent = f.icon;
    modalFlowerTag.textContent = f.tag;
    modalFlowerTitle.textContent = f.subtitle;
    modalFlowerText.innerHTML = f.text.replace('Danny', '<span class="highlight-name">Danny</span>');

    flowerModal.classList.add('is-open');
    flowerModal.setAttribute('aria-hidden', 'false');
    if (exploreHint) exploreHint.classList.add('is-hidden');

    // Acercar la cámara a la flor seleccionada
    const fx = W * f.relX;
    const fy = H * f.relY - (f.type === 'tree' ? 80 : 45);
    camera.targetX = fx;
    camera.targetY = fy;
    camera.targetZoom = f.type === 'tree' ? 1.25 : 1.45;
  }

  function closeFlowerModal() {
    selectedFlowerIndex = -1;
    flowerModal.classList.remove('is-open');
    flowerModal.setAttribute('aria-hidden', 'true');
    if (exploreHint) exploreHint.classList.remove('is-hidden');

    // Regresar cámara al centro y zoom 1.0
    camera.targetX = W / 2;
    camera.targetY = H / 2;
    camera.targetZoom = 1.0;
  }

  /* ======================================================================
     10. EVENTOS: RATÓN, TOUCH Y TECLADO
     ====================================================================== */
  canvas.addEventListener('mousemove', function (e) {
    if (!isGardenActive) return;
    const hitIdx = getFlowerAtCoords(e.clientX, e.clientY);
    hoveredFlowerIndex = hitIdx;
    canvas.style.cursor = (hitIdx >= 0) ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', function () {
    hoveredFlowerIndex = -1;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', function (e) {
    if (!isGardenActive) return;
    const hitIdx = getFlowerAtCoords(e.clientX, e.clientY);
    if (hitIdx >= 0) {
      openFlowerModal(hitIdx);
    }
  });

  canvas.addEventListener('touchstart', function (e) {
    if (!isGardenActive) return;
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const hitIdx = getFlowerAtCoords(touch.clientX, touch.clientY);
      if (hitIdx >= 0) {
        openFlowerModal(hitIdx);
      }
    }
  }, { passive: true });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeFlowerModal);
  }

  if (btnReturnGarden) {
    btnReturnGarden.addEventListener('click', closeFlowerModal);
  }

  if (flowerModal) {
    flowerModal.addEventListener('click', function (e) {
      if (e.target === flowerModal) closeFlowerModal();
    });
  }

  // Transición de entrada al jardín
  if (btnEnterGarden) {
    btnEnterGarden.addEventListener('click', function () {
      introScreen.classList.add('is-hidden');
      isGardenActive = true;
    });
  }

  // Atajo de teclado: Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (flowerModal && flowerModal.classList.contains('is-open')) {
        closeFlowerModal();
      } else {
        window.location.href = 'calendario.html';
      }
    }
  });

  /* ======================================================================
     11. RESIZE Y BUCLE PRINCIPAL
     ====================================================================== */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth * dpr;
    H = window.innerHeight * dpr;

    canvas.width = W;
    canvas.height = H;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';

    camera.x = W / 2;
    camera.y = H / 2;
    camera.targetX = W / 2;
    camera.targetY = H / 2;

    initParticles();
  }

  window.addEventListener('resize', resize);
  resize();

  function render() {
    time += 0.016;

    // Interpolación de cámara (lerp)
    camera.x += (camera.targetX - camera.x) * 0.07;
    camera.y += (camera.targetY - camera.y) * 0.07;
    camera.zoom += (camera.targetZoom - camera.zoom) * 0.07;

    ctx.clearRect(0, 0, W, H);

    ctx.save();
    // Aplicar transformación de cámara con pivote al centro de pantalla
    ctx.translate(W / 2, H / 2);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);

    drawSky();
    drawDistantHills();
    drawPathAndLawn();
    drawAllFlowers();
    updateAndDrawParticles();

    ctx.restore();

    animId = requestAnimationFrame(render);
  }

  animId = requestAnimationFrame(render);

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(animId);
    } else {
      animId = requestAnimationFrame(render);
    }
  });

})();
