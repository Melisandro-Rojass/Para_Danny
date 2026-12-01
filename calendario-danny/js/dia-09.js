/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 9: UN AMANECER CONTIGO
 * Ruta: js/dia-09.js
 *
 * Motor cinemático de amanecer marítimo estilo anime japonés (Canvas 2D):
 *  - Cielo con transición cromática de 4 fases (madrugada, primeros colores, sol, amanecer completo).
 *  - Nubes volumétricas anime iluminadas desde el horizonte.
 *  - Sol naciente con reflejo de luz dorada (minamo / komorebi) sobre las olas.
 *  - Océano en perspectiva con rompientes rítmicas y arena húmeda reflectante.
 *  - Dos conjuntos de huellas caminando juntas hacia la orilla.
 *  - 4 mensajes románticos traídos por las olas al tocar la playa.
 *  - Síntesis de sonido ambiental opcional con Web Audio API (cero dependencias externas).
 */

(function () {
  'use strict';

  /* ======================================================================
     0. REFERENCIAS DOM Y ESTADO GLOBAL
     ====================================================================== */
  const canvas = document.getElementById('sunrise-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const introScreen = document.getElementById('sunrise-intro-screen');
  const btnStartSunrise = document.getElementById('btn-start-sunrise');

  const controlsFloating = document.getElementById('sunrise-controls-floating');
  const phaseLabel = document.getElementById('sunrise-phase-label');
  const btnSkipSunrise = document.getElementById('btn-skip-sunrise');

  const waveCard = document.getElementById('wave-message-card');
  const waveMessageText = document.getElementById('wave-message-text');
  const waveCardClose = document.getElementById('wave-card-close');
  const shoreHint = document.getElementById('shore-interaction-hint');

  const bottomBar = document.getElementById('sunrise-bottom-bar');
  const btnFinalWish = document.getElementById('btn-final-wish');

  const sunriseModal = document.getElementById('sunrise-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const btnCloseModal = document.getElementById('btn-close-modal');

  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  const soundLabel = document.getElementById('sound-label');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let animId = null;
  let time = 0;

  // Estado del amanecer: 0.0 (madrugada) a 1.0 (amanecer pleno)
  let sunriseProgress = 0.0;
  let isSunrisePlaying = false;
  let isSunriseCompleted = false;

  /* ======================================================================
     1. MENSAJES DE LAS OLAS
     ====================================================================== */
  const WAVE_MESSAGES = [
    '«Si pudiera elegir dónde comenzar cada mañana, elegiría un lugar donde pudiera contemplar el amanecer contigo. ♡»',
    '«No importa cuántos amaneceres existan, siempre encontraría uno más bonito si pudiera compartirlo contigo. ♡»',
    '«Hay momentos que no necesitan palabras, solamente una compañía que los haga especiales. ♡»',
    '«Ojalá algún día podamos contemplar un amanecer así, sin prisa, disfrutando simplemente de estar juntos. ♡»'
  ];
  let currentWaveMessageIndex = 0;
  let waveCardTimer = null;

  function showWaveMessage(idx) {
    if (idx === undefined) {
      idx = currentWaveMessageIndex % WAVE_MESSAGES.length;
      currentWaveMessageIndex++;
    }
    const msg = WAVE_MESSAGES[idx];
    waveMessageText.innerHTML = msg.replace('Danny', '<span class="highlight-name">Danny</span>');
    waveCard.classList.add('is-visible');

    if (shoreHint) shoreHint.classList.add('is-hidden');

    if (waveCardTimer) clearTimeout(waveCardTimer);
    waveCardTimer = setTimeout(function () {
      waveCard.classList.remove('is-visible');
    }, 8500);
  }

  /* ======================================================================
     2. COLOR INTERPOLATION HELPERS
     ====================================================================== */
  function hexToRgb(hex) {
    const bigint = parseInt(hex.slice(1), 16);
    return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    const rgb1 = hexToRgb(c1);
    const rgb2 = hexToRgb(c2);
    const r = Math.round(lerp(rgb1[0], rgb2[0], t));
    const g = Math.round(lerp(rgb1[1], rgb2[1], t));
    const b = Math.round(lerp(rgb1[2], rgb2[2], t));
    return `rgb(${r}, ${g}, ${b})`;
  }

  /* ======================================================================
     3. RECURSOS DEL PAISAJE (ESTRELLAS, NUBES, AVES)
     ====================================================================== */
  const stars = [];
  const clouds = [];
  const birds = [];

  function initLandscapeAssets() {
    // 1. Estrellas de madrugada
    stars.length = 0;
    for (let i = 0; i < 110; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * (H * 0.55),
        r: Math.random() * 1.5 + 0.4,
        baseAlpha: Math.random() * 0.6 + 0.3,
        twinkleSpeed: Math.random() * 2 + 1
      });
    }

    // 2. Nubes volumétricas estilo anime
    clouds.length = 0;
    const cloudConfigs = [
      { xRel: 0.15, yRel: 0.28, scale: 1.1, speed: 0.015 },
      { xRel: 0.45, yRel: 0.20, scale: 1.3, speed: 0.012 },
      { xRel: 0.78, yRel: 0.25, scale: 1.0, speed: 0.018 },
      { xRel: 0.92, yRel: 0.38, scale: 0.85, speed: 0.022 },
      { xRel: 0.05, yRel: 0.42, scale: 0.9, speed: 0.02 }
    ];

    for (let i = 0; i < cloudConfigs.length; i++) {
      const c = cloudConfigs[i];
      clouds.push({
        x: c.xRel * W,
        y: c.yRel * H,
        scale: c.scale,
        speed: c.speed,
        // Estructura de cúmulos redondeados
        puffs: [
          { dx: 0, dy: 0, r: 45 },
          { dx: -35, dy: 10, r: 35 },
          { dx: 35, dy: 8, r: 38 },
          { dx: -60, dy: 18, r: 28 },
          { dx: 65, dy: 16, r: 30 },
          { dx: -20, dy: -22, r: 32 },
          { dx: 22, dy: -20, r: 34 }
        ]
      });
    }

    // 3. Aves lejanas cruzando el cielo matutino
    birds.length = 0;
    for (let i = 0; i < 5; i++) {
      birds.push({
        xRel: 0.2 + i * 0.04,
        yRel: 0.28 + (i % 2) * 0.025,
        speed: 0.35 + (i * 0.02),
        wingCycle: i * 0.8,
        size: 3.5 + (i % 2)
      });
    }
  }

  /* ======================================================================
     4. RENDERIZADO: CIELO, NUBES, SOL Y LUNA
     ====================================================================== */
  function drawSky() {
    const horizonY = H * 0.58;

    // Gradientes según fase del amanecer
    // Paletas clave:
    // P0 (Noche): #040718 -> #091230 -> #14244a
    // P1 (Primeros colores 0.35): #0e183a -> #3c2452 -> #8d4b76
    // P2 (Salida del sol 0.65): #1d2c56 -> #7c4675 -> #ff9d71 / #ffe099
    // P3 (Pleno amanecer 1.0): #3866a6 -> #7ea5d6 -> #ffd8a8 / #fff6d2

    let topColor, midColor, botColor;

    if (sunriseProgress < 0.35) {
      const t = sunriseProgress / 0.35;
      topColor = lerpColor('#040718', '#0e183a', t);
      midColor = lerpColor('#091230', '#3c2452', t);
      botColor = lerpColor('#14244a', '#8d4b76', t);
    } else if (sunriseProgress < 0.70) {
      const t = (sunriseProgress - 0.35) / 0.35;
      topColor = lerpColor('#0e183a', '#1d2c56', t);
      midColor = lerpColor('#3c2452', '#7c4675', t);
      botColor = lerpColor('#8d4b76', '#ff9d71', t);
    } else {
      const t = (sunriseProgress - 0.70) / 0.30;
      topColor = lerpColor('#1d2c56', '#3866a6', t);
      midColor = lerpColor('#7c4675', '#7ea5d6', t);
      botColor = lerpColor('#ff9d71', '#ffd8a8', t);
    }

    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, topColor);
    skyGrad.addColorStop(0.55, midColor);
    skyGrad.addColorStop(1, botColor);

    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, horizonY);

    // Estrellas de madrugada (desvanecen al salir el sol)
    const starsAlpha = Math.max(0, 1 - sunriseProgress * 2.5);
    if (starsAlpha > 0.02) {
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const tw = Math.sin(time * s.twinkleSpeed) * 0.25 + 0.75;
        ctx.fillStyle = `rgba(255, 255, 255, ${s.baseAlpha * tw * starsAlpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Luna menguante que se oculta suavemente
    const moonAlpha = Math.max(0, 0.85 - sunriseProgress * 2.2);
    if (moonAlpha > 0.02) {
      const moonX = W * 0.82;
      const moonY = H * 0.18;
      ctx.save();
      ctx.fillStyle = `rgba(255, 250, 235, ${moonAlpha})`;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
      ctx.fill();
      // Muesca para hacerla menguante
      ctx.fillStyle = skyGrad;
      ctx.beginPath();
      ctx.arc(moonX + 7, moonY - 4, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawVolumetricClouds() {
    const horizonY = H * 0.58;

    // Colores de la nube según la luz solar
    let cloudLitColor, cloudShadowColor;
    if (sunriseProgress < 0.35) {
      cloudLitColor = 'rgba(75, 55, 95, 0.75)';
      cloudShadowColor = 'rgba(25, 20, 50, 0.85)';
    } else if (sunriseProgress < 0.7) {
      cloudLitColor = 'rgba(255, 185, 175, 0.88)';
      cloudShadowColor = 'rgba(120, 65, 110, 0.85)';
    } else {
      cloudLitColor = 'rgba(255, 252, 245, 0.95)';
      cloudShadowColor = 'rgba(215, 165, 185, 0.85)';
    }

    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      if (!prefersReducedMotion) {
        c.x += c.speed * dpr;
        if (c.x > W + 120) c.x = -120;
      }

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale * dpr, c.scale * dpr);

      // Dibujar sombra base
      ctx.fillStyle = cloudShadowColor;
      for (let p = 0; p < c.puffs.length; p++) {
        const puff = c.puffs[p];
        ctx.beginPath();
        ctx.arc(puff.dx, puff.dy + 8, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dibujar cuerpo iluminado
      ctx.fillStyle = cloudLitColor;
      for (let p = 0; p < c.puffs.length; p++) {
        const puff = c.puffs[p];
        ctx.beginPath();
        ctx.arc(puff.dx, puff.dy, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function drawSun() {
    const horizonY = H * 0.58;

    // El sol empieza a emerger a partir de progreso 0.35
    if (sunriseProgress < 0.3) return;

    const sunFraction = Math.min(1, Math.max(0, (sunriseProgress - 0.3) / 0.65));
    const sunX = W * 0.5;

    // Altura del sol: nace justo en el horizonte y asciende
    const sunY = horizonY + 22 - (sunFraction * 85 * dpr);
    const sunR = (24 + sunFraction * 8) * dpr;

    // Halos luminosos anime (resplandor circular suave)
    const glowR = sunR * (3.5 + sunFraction * 2.5);
    const glowGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, glowR);
    glowGrad.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
    glowGrad.addColorStop(0.35, 'rgba(255, 190, 130, 0.6)');
    glowGrad.addColorStop(0.7, 'rgba(249, 140, 160, 0.25)');
    glowGrad.addColorStop(1, 'rgba(255, 200, 150, 0)');

    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Disco del sol brillante
    const coreGrad = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.6, '#fff4d6');
    coreGrad.addColorStop(1, '#ffc785');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSeabirds() {
    if (sunriseProgress < 0.65) return;
    const alpha = Math.min(1, (sunriseProgress - 0.65) / 0.3);

    ctx.save();
    ctx.strokeStyle = `rgba(50, 65, 95, ${alpha * 0.75})`;
    ctx.lineWidth = 1.6 * dpr;
    ctx.lineCap = 'round';

    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      if (!prefersReducedMotion) {
        b.xRel += b.speed * 0.0003;
        if (b.xRel > 1.15) b.xRel = -0.1;
      }

      const bx = b.xRel * W;
      const by = b.yRel * H;
      const wingOffset = Math.sin(time * 5 + b.wingCycle) * 3 * dpr;

      ctx.beginPath();
      ctx.moveTo(bx - b.size * 2 * dpr, by + wingOffset);
      ctx.quadraticCurveTo(bx - b.size * dpr, by - 2 * dpr, bx, by);
      ctx.quadraticCurveTo(bx + b.size * dpr, by - 2 * dpr, bx + b.size * 2 * dpr, by + wingOffset);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ======================================================================
     5. RENDERIZADO: OCÉANO, OLAS Y REFLEJO SOLAR (KOMOREBI / MINAMO)
     ====================================================================== */
  function drawOceanAndWaves() {
    const horizonY = H * 0.58;
    const oceanHeight = H * 0.22;
    const shoreBaseY = horizonY + oceanHeight;

    // Gradiente del mar en perspectiva
    let seaDeep, seaMid, seaShore;
    if (sunriseProgress < 0.35) {
      seaDeep = '#0a1632';
      seaMid = '#122648';
      seaShore = '#1a375e';
    } else if (sunriseProgress < 0.70) {
      seaDeep = '#18244a';
      seaMid = '#2a4468';
      seaShore = '#3c6482';
    } else {
      seaDeep = '#1b3f6b';
      seaMid = '#2a6a96';
      seaShore = '#4592b5';
    }

    const oceanGrad = ctx.createLinearGradient(0, horizonY, 0, shoreBaseY);
    oceanGrad.addColorStop(0, seaDeep);
    oceanGrad.addColorStop(0.5, seaMid);
    oceanGrad.addColorStop(1, seaShore);

    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, horizonY, W, oceanHeight + 40);

    // Reflejo dorado del sol sobre el agua (Camino de luz / Minamo)
    if (sunriseProgress > 0.35) {
      const sunFraction = Math.min(1, (sunriseProgress - 0.35) / 0.65);
      const sunX = W * 0.5;

      ctx.save();
      for (let y = horizonY; y < shoreBaseY; y += 4 * dpr) {
        const rowProgress = (y - horizonY) / oceanHeight;
        const spreadW = (rowProgress * 140 + 20) * dpr;
        const shimmer = Math.sin(y * 0.2 + time * 3.5) * (15 * dpr);

        const alpha = (1 - rowProgress * 0.4) * sunFraction * 0.85;
        const gradRef = ctx.createRadialGradient(sunX + shimmer * 0.3, y, 0, sunX, y, spreadW);
        gradRef.addColorStop(0, `rgba(255, 245, 195, ${alpha})`);
        gradRef.addColorStop(0.5, `rgba(255, 190, 120, ${alpha * 0.5})`);
        gradRef.addColorStop(1, 'rgba(255, 160, 100, 0)');

        ctx.fillStyle = gradRef;
        ctx.fillRect(sunX - spreadW, y, spreadW * 2, 3.5 * dpr);
      }
      ctx.restore();
    }

    // Ondulaciones y crestas de olas suaves en perspectiva
    ctx.save();
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.25 + sunriseProgress * 0.2})`;
    ctx.lineWidth = 1.4 * dpr;

    for (let layer = 0; layer < 6; layer++) {
      const ly = horizonY + (layer / 6) * oceanHeight;
      const waveSpeed = (layer + 1) * 1.5;
      const waveAmp = (layer * 0.8 + 1.2) * dpr;

      ctx.beginPath();
      for (let x = 0; x <= W; x += 15 * dpr) {
        const offset = Math.sin(x * 0.015 + time * waveSpeed + layer) * waveAmp;
        if (x === 0) ctx.moveTo(x, ly + offset);
        else ctx.lineTo(x, ly + offset);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Rompiente rítmica en la orilla (ciclo de marea ~6.5s)
    const waveCycle = (time % 6.5) / 6.5; // 0 a 1
    // La ola avanza hacia adelante (seno positivo) y se retira suavemente
    const waveAdvance = Math.sin(waveCycle * Math.PI);
    const foamY = shoreBaseY + waveAdvance * (45 * dpr);

    // Zona de arena mojada dejada por la ola
    ctx.fillStyle = sunriseProgress < 0.5 ? 'rgba(30, 24, 48, 0.4)' : 'rgba(185, 130, 115, 0.35)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, shoreBaseY + 22 * dpr, W * 0.55, 35 * dpr, 0, 0, Math.PI * 2);
    ctx.fill();

    // Espuma blanca de la ola que rompe
    ctx.save();
    const foamGrad = ctx.createLinearGradient(0, foamY - 12 * dpr, 0, foamY + 6 * dpr);
    foamGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    foamGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.85)');
    foamGrad.addColorStop(1, 'rgba(235, 245, 255, 0.4)');
    ctx.fillStyle = foamGrad;

    ctx.beginPath();
    for (let x = 0; x <= W; x += 10 * dpr) {
      const fx = x;
      const fy = foamY + Math.sin(x * 0.02 + time * 4) * (4 * dpr);
      if (x === 0) ctx.moveTo(fx, fy);
      else ctx.lineTo(fx, fy);
    }
    ctx.lineTo(W, foamY - 15 * dpr);
    ctx.lineTo(0, foamY - 15 * dpr);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ======================================================================
     6. RENDERIZADO: ARENA DE LA PLAYA Y DOS HUELLAS COMPAÑERAS
     ====================================================================== */
  function drawBeachAndFootprints() {
    const horizonY = H * 0.58;
    const shoreBaseY = horizonY + H * 0.22;

    // Gradiente de la arena según la iluminación del sol
    let sandTop, sandBot;
    if (sunriseProgress < 0.35) {
      sandTop = '#342944';
      sandBot = '#241a30';
    } else if (sunriseProgress < 0.70) {
      sandTop = '#986b68';
      sandBot = '#6c4b58';
    } else {
      sandTop = '#f5c6a5'; // Arena dorada cálida anime
      sandBot = '#d89c7c';
    }

    const sandGrad = ctx.createLinearGradient(0, shoreBaseY, 0, H);
    sandGrad.addColorStop(0, sandTop);
    sandGrad.addColorStop(1, sandBot);

    ctx.fillStyle = sandGrad;
    ctx.beginPath();
    ctx.moveTo(0, shoreBaseY);
    ctx.lineTo(W, shoreBaseY);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // DOS CONJUNTOS DE HUELLAS CAMINANDO JUNTAS HACIA EL MAR
    // Caminan desde el primer plano inferior derecho hacia la orilla central
    const steps = 7;
    const startX1 = W * 0.72;
    const startX2 = W * 0.76;
    const endX1 = W * 0.49;
    const endX2 = W * 0.52;

    const startY = H * 0.94;
    const endY = shoreBaseY + 12 * dpr;

    // Color de las huellas (hundimiento con sombra suave y resplandor al amanecer)
    const shadowColor = sunriseProgress < 0.5 ? 'rgba(25, 18, 38, 0.45)' : 'rgba(120, 65, 50, 0.35)';
    const highlightColor = sunriseProgress < 0.5 ? 'rgba(160, 130, 180, 0.15)' : 'rgba(255, 235, 205, 0.45)';

    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const isAlt = (i % 2 === 0);

      // Interpolación curva hacia el mar
      const p1X = lerp(startX1, endX1, t) + (isAlt ? -4 * dpr : 4 * dpr);
      const p1Y = lerp(startY, endY, t);

      const p2X = lerp(startX2, endX2, t) + (isAlt ? -4 * dpr : 4 * dpr);
      const p2Y = lerp(startY, endY, t) + 6 * dpr;

      // Escala por perspectiva (más grandes cerca, más pequeñas hacia el horizonte)
      const scale = lerp(1.2, 0.55, t) * dpr;

      drawSingleFootprint(p1X, p1Y, scale, -0.15, shadowColor, highlightColor);
      drawSingleFootprint(p2X, p2Y, scale, -0.12, shadowColor, highlightColor);
    }
  }

  function drawSingleFootprint(x, y, scale, angle, shadowColor, highlightColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Sombra del hundimiento de la huella
    ctx.fillStyle = shadowColor;

    // Planta del pie (forma anatómica delicada en arena)
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Talón
    ctx.beginPath();
    ctx.ellipse(0, 8, 3.8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 5 dedos en arco
    const toes = [
      { dx: -3.5, dy: -10, r: 1.6 },
      { dx: -1.8, dy: -11.5, r: 1.4 },
      { dx: 0.2, dy: -11.8, r: 1.3 },
      { dx: 2.1, dy: -11, r: 1.1 },
      { dx: 3.8, dy: -9.5, r: 0.9 }
    ];

    for (let t = 0; t < toes.length; t++) {
      ctx.beginPath();
      ctx.arc(toes[t].dx, toes[t].dy, toes[t].r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Borde iluminado superior
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(0, -2, 4.2, Math.PI * 0.8, Math.PI * 1.8);
    ctx.stroke();

    ctx.restore();
  }

  /* ======================================================================
     7. SÍNTESIS DE SONIDO AMBIENTAL (WEB AUDIO API - CERO ARCHIVOS EXTERNOS)
     ====================================================================== */
  let audioCtx = null;
  let isSoundPlaying = false;
  let waveGainNode = null;
  let soundTimer = null;

  function initWebAudioWaves() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;

      audioCtx = new AudioContext();

      // Generador de buffer de ruido blanco/rosa (5 segundos en loop)
      const bufferSize = audioCtx.sampleRate * 4;
      const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        output[i] = (b0 + b1 + b2) * 0.11;
      }

      const whiteNoise = audioCtx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      // Filtro pasa-banda resonante para simular la textura del agua
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, audioCtx.currentTime);

      // Ganancia modulada para el ir y venir de las olas
      waveGainNode = audioCtx.createGain();
      waveGainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(waveGainNode);
      waveGainNode.connect(audioCtx.destination);

      whiteNoise.start(0);

      // Ciclo continuo de flujo y reflujo de olas
      function waveCycleModulation() {
        if (!isSoundPlaying || !waveGainNode) return;
        const now = audioCtx.currentTime;
        // La ola se aproxima
        waveGainNode.gain.cancelScheduledValues(now);
        waveGainNode.gain.setValueAtTime(waveGainNode.gain.value, now);
        waveGainNode.gain.linearRampToValueAtTime(0.28, now + 3.2);
        filter.frequency.linearRampToValueAtTime(800, now + 3.2);
        // La ola rompe y retrocede
        waveGainNode.gain.linearRampToValueAtTime(0.02, now + 6.5);
        filter.frequency.linearRampToValueAtTime(320, now + 6.5);

        soundTimer = setTimeout(waveCycleModulation, 6500);
      }

      waveCycleModulation();
      return true;
    } catch (e) {
      console.warn('AudioContext no inicializado:', e);
      return false;
    }
  }

  function toggleSound() {
    if (!isSoundPlaying) {
      if (!audioCtx) {
        initWebAudioWaves();
      } else if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      isSoundPlaying = true;
      btnSoundToggle.classList.add('is-playing');
      soundIcon.textContent = '🔊';
      soundLabel.textContent = 'Silenciar mar';
    } else {
      if (audioCtx) {
        audioCtx.suspend();
      }
      if (soundTimer) clearTimeout(soundTimer);
      isSoundPlaying = false;
      btnSoundToggle.classList.remove('is-playing');
      soundIcon.textContent = '🔈';
      soundLabel.textContent = 'Sonido del mar';
    }
  }

  /* ======================================================================
     8. CONTROL CINEMATOGRÁFICO DE LA SECUENCIA DEL AMANECER
     ====================================================================== */
  function startSunriseExperience() {
    introScreen.classList.add('is-hidden');
    isSunrisePlaying = true;
    controlsFloating.classList.add('is-visible');

    // Primera ola con mensaje de bienvenida tras 3 segundos
    setTimeout(function () {
      showWaveMessage(0);
    }, 3200);

    // Mensajes periódicos cada 14 segundos
    setInterval(function () {
      if (isSunrisePlaying) {
        showWaveMessage();
      }
    }, 14000);
  }

  function skipToSunriseFull() {
    sunriseProgress = 1.0;
    updatePhaseLabel();
    onSunriseCompleted();
  }

  function updatePhaseLabel() {
    if (!phaseLabel) return;
    if (sunriseProgress < 0.25) {
      phaseLabel.textContent = 'La madrugada silenciosa...';
    } else if (sunriseProgress < 0.55) {
      phaseLabel.textContent = 'Los primeros colores en el horizonte...';
    } else if (sunriseProgress < 0.85) {
      phaseLabel.textContent = 'La llegada del sol sobre el océano...';
    } else {
      phaseLabel.textContent = 'Un amanecer completo para ti ♡';
    }
  }

  function onSunriseCompleted() {
    if (isSunriseCompleted) return;
    isSunriseCompleted = true;
    bottomBar.classList.add('is-visible');
    if (btnSkipSunrise) btnSkipSunrise.style.display = 'none';
  }

  /* ======================================================================
     9. EVENTOS, MODAL Y CLICK EN LA ORILLA
     ====================================================================== */
  if (btnStartSunrise) {
    btnStartSunrise.addEventListener('click', startSunriseExperience);
  }

  if (btnSkipSunrise) {
    btnSkipSunrise.addEventListener('click', skipToSunriseFull);
  }

  if (btnSoundToggle) {
    btnSoundToggle.addEventListener('click', toggleSound);
  }

  if (waveCardClose) {
    waveCardClose.addEventListener('click', function () {
      waveCard.classList.remove('is-visible');
    });
  }

  // Interacción táctil o con ratón en la orilla
  canvas.addEventListener('click', function (e) {
    const horizonY = H * 0.58;
    // Si toca en la zona de la orilla o la arena
    if (e.clientY * dpr > horizonY + 30 * dpr) {
      showWaveMessage();
    }
  });

  // Modal final
  function openSunriseModal() {
    if (sunriseModal) {
      sunriseModal.classList.add('is-open');
      sunriseModal.setAttribute('aria-hidden', 'false');
    }
  }

  function closeSunriseModal() {
    if (sunriseModal) {
      sunriseModal.classList.remove('is-open');
      sunriseModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (btnFinalWish) {
    btnFinalWish.addEventListener('click', openSunriseModal);
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeSunriseModal);
  }

  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', closeSunriseModal);
  }

  if (sunriseModal) {
    sunriseModal.addEventListener('click', function (e) {
      if (e.target === sunriseModal) closeSunriseModal();
    });
  }

  // Atajo de teclado: Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (sunriseModal && sunriseModal.classList.contains('is-open')) {
        closeSunriseModal();
      } else {
        window.location.href = 'calendario.html';
      }
    }
  });

  /* ======================================================================
     10. RESIZE Y BUCLE PRINCIPAL DE ANIMACIÓN
     ====================================================================== */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth * dpr;
    H = window.innerHeight * dpr;

    canvas.width = W;
    canvas.height = H;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';

    initLandscapeAssets();
  }

  window.addEventListener('resize', resize);
  resize();

  function render() {
    time += 0.016;

    // Progresión cinemática del amanecer (~30 segundos de duración)
    if (isSunrisePlaying && sunriseProgress < 1.0) {
      sunriseProgress = Math.min(1.0, sunriseProgress + (0.016 / 32.0));
      updatePhaseLabel();
      if (sunriseProgress >= 1.0) {
        onSunriseCompleted();
      }
    }

    ctx.clearRect(0, 0, W, H);

    // 1. Cielo y estrellas
    drawSky();

    // 2. Nubes volumétricas
    drawVolumetricClouds();

    // 3. Sol y resplandor
    drawSun();

    // 4. Aves en la distancia
    drawSeabirds();

    // 5. Océano, rompiente y reflejo solar
    drawOceanAndWaves();

    // 6. Playa y dos huellas juntas
    drawBeachAndFootprints();

    animId = requestAnimationFrame(render);
  }

  animId = requestAnimationFrame(render);

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(animId);
      if (audioCtx && isSoundPlaying) audioCtx.suspend();
    } else {
      animId = requestAnimationFrame(render);
      if (audioCtx && isSoundPlaying) audioCtx.resume();
    }
  });

})();
