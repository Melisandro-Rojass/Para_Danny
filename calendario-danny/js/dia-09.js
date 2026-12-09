/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 9: UN AMANECER CONTIGO
 * Ruta: js/dia-09.js
 *
 * Motor cinemático de amanecer marítimo estilo anime japonés (Canvas 2D):
 *  - Cielo con transición cromática de 4 fases (madrugada, primeros colores, sol, amanecer completo).
 *  - Nubes volumétricas anime iluminadas desde el horizonte.
 *  - Sol naciente proporcional y reflejo de luz dorada sobre las olas.
 *  - Océano en perspectiva con rompientes rítmicas y arena húmeda reflectante.
 *  - Dos conjuntos de huellas adaptadas a pantalla caminando juntas hacia la orilla.
 *  - 4 mensajes románticos traídos por las olas al tocar la playa.
 *  - Síntesis de sonido ambiental opcional con Web Audio API.
 */

(function () {
  'use strict';

  /* ======================================================================
     0. REFERENCIAS DOM Y ESTADO GLOBAL
     ====================================================================== */
  const canvas = document.getElementById('sunrise-canvas');
  const sceneStage = document.getElementById('sunrise-scene-stage');
  if (!canvas || !sceneStage) return;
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

  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  const soundLabel = document.getElementById('sound-label');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0;
  let H = 0;
  let dpr = 1;
  let animId = null;
  let time = 0;

  // Proporciones equilibradas para vertical y horizontal
  const HORIZON_RATIO = 0.54;
  const OCEAN_RATIO = 0.22;

  let sunriseProgress = prefersReducedMotion ? 1.0 : 0.0;
  let isSunrisePlaying = false;
  let isSunriseCompleted = prefersReducedMotion;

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
  let waveIntervalId = null;

  function showWaveMessage(idx) {
    if (!waveCard || !waveMessageText) return;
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
    const isMobile = window.innerWidth < 600;
    const starCount = prefersReducedMotion ? 40 : (isMobile ? 55 : 105);

    stars.length = 0;
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * (H * HORIZON_RATIO * 0.92),
        r: (Math.random() * 1.4 + 0.4) * dpr,
        baseAlpha: Math.random() * 0.6 + 0.3,
        twinkleSpeed: Math.random() * 2 + 1
      });
    }

    const cloudScaleFactor = isMobile ? 0.68 : 1.0;
    clouds.length = 0;
    const cloudConfigs = [
      { xRel: 0.15, yRel: 0.27, scale: 1.05 * cloudScaleFactor, speed: 0.015 },
      { xRel: 0.48, yRel: 0.20, scale: 1.2 * cloudScaleFactor, speed: 0.012 },
      { xRel: 0.78, yRel: 0.25, scale: 0.95 * cloudScaleFactor, speed: 0.018 },
      { xRel: 0.92, yRel: 0.36, scale: 0.8 * cloudScaleFactor, speed: 0.022 },
      { xRel: 0.06, yRel: 0.39, scale: 0.85 * cloudScaleFactor, speed: 0.02 }
    ];

    for (let i = 0; i < cloudConfigs.length; i++) {
      const c = cloudConfigs[i];
      clouds.push({
        x: c.xRel * W,
        y: c.yRel * H,
        scale: c.scale,
        speed: c.speed,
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

    birds.length = 0;
    const birdCount = isMobile ? 3 : 5;
    for (let i = 0; i < birdCount; i++) {
      birds.push({
        xRel: 0.2 + i * 0.06,
        yRel: 0.28 + (i % 2) * 0.025,
        speed: 0.35 + i * 0.02,
        wingCycle: i * 0.8,
        size: (isMobile ? 2.8 : 3.5) + (i % 2)
      });
    }
  }

  /* ======================================================================
     4. RENDERIZADO: CIELO, NUBES, SOL Y LUNA
     ====================================================================== */
  function drawSky() {
    const horizonY = H * HORIZON_RATIO;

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

    const starsAlpha = Math.max(0, 1 - sunriseProgress * 2.5);
    if (starsAlpha > 0.02) {
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const tw = prefersReducedMotion ? 0.85 : (Math.sin(time * s.twinkleSpeed) * 0.25 + 0.75);
        ctx.fillStyle = `rgba(255, 255, 255, ${s.baseAlpha * tw * starsAlpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const moonAlpha = Math.max(0, 0.85 - sunriseProgress * 2.2);
    if (moonAlpha > 0.02) {
      const moonX = W * 0.82;
      const moonY = H * 0.18;
      const moonR = Math.min(18, W / (24 * dpr)) * dpr;
      ctx.save();
      ctx.fillStyle = `rgba(255, 250, 235, ${moonAlpha})`;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skyGrad;
      ctx.beginPath();
      ctx.arc(moonX + moonR * 0.38, moonY - moonR * 0.22, moonR * 0.88, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawVolumetricClouds() {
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
        if (c.x > W + 120 * dpr) c.x = -120 * dpr;
      }

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale * dpr, c.scale * dpr);

      ctx.fillStyle = cloudShadowColor;
      for (let p = 0; p < c.puffs.length; p++) {
        const puff = c.puffs[p];
        ctx.beginPath();
        ctx.arc(puff.dx, puff.dy + 8, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }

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
    const horizonY = H * HORIZON_RATIO;
    if (sunriseProgress < 0.3) return;

    const sunFraction = Math.min(1, Math.max(0, (sunriseProgress - 0.3) / 0.65));
    const sunX = W * 0.5;
    const maxRise = Math.min(H * 0.14, 85 * dpr);
    const sunY = horizonY + 18 * dpr - sunFraction * maxRise;
    const sunR = Math.min(Math.min(W, H) * 0.075, (24 + sunFraction * 8) * dpr);

    const glowR = sunR * (3.4 + sunFraction * 2.2);
    const glowGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, glowR);
    glowGrad.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
    glowGrad.addColorStop(0.35, 'rgba(255, 190, 130, 0.6)');
    glowGrad.addColorStop(0.7, 'rgba(249, 140, 160, 0.25)');
    glowGrad.addColorStop(1, 'rgba(255, 200, 150, 0)');

    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, glowR, 0, Math.PI * 2);
    ctx.fill();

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
      const wingOffset = prefersReducedMotion ? 0 : Math.sin(time * 5 + b.wingCycle) * 3 * dpr;

      ctx.beginPath();
      ctx.moveTo(bx - b.size * 2 * dpr, by + wingOffset);
      ctx.quadraticCurveTo(bx - b.size * dpr, by - 2 * dpr, bx, by);
      ctx.quadraticCurveTo(bx + b.size * dpr, by - 2 * dpr, bx + b.size * 2 * dpr, by + wingOffset);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ======================================================================
     5. RENDERIZADO: OCÉANO, OLAS Y REFLEJO SOLAR
     ====================================================================== */
  function drawOceanAndWaves() {
    const horizonY = H * HORIZON_RATIO;
    const oceanHeight = H * OCEAN_RATIO;
    const shoreBaseY = horizonY + oceanHeight;
    const isMobile = window.innerWidth < 600;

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
    ctx.fillRect(0, horizonY, W, oceanHeight + 40 * dpr);

    if (sunriseProgress > 0.35) {
      const sunFraction = Math.min(1, (sunriseProgress - 0.35) / 0.65);
      const sunX = W * 0.5;
      const stepY = (isMobile ? 6 : 4) * dpr;

      ctx.save();
      for (let y = horizonY; y < shoreBaseY; y += stepY) {
        const rowProgress = (y - horizonY) / oceanHeight;
        const spreadW = Math.min(W * 0.42, (rowProgress * 130 + 18) * dpr);
        const shimmer = prefersReducedMotion ? 0 : Math.sin(y * 0.2 + time * 3.5) * (12 * dpr);

        const alpha = (1 - rowProgress * 0.4) * sunFraction * 0.85;
        const gradRef = ctx.createRadialGradient(sunX + shimmer * 0.3, y, 0, sunX, y, spreadW);
        gradRef.addColorStop(0, `rgba(255, 245, 195, ${alpha})`);
        gradRef.addColorStop(0.5, `rgba(255, 190, 120, ${alpha * 0.5})`);
        gradRef.addColorStop(1, 'rgba(255, 160, 100, 0)');

        ctx.fillStyle = gradRef;
        ctx.fillRect(sunX - spreadW, y, spreadW * 2, stepY);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.24 + sunriseProgress * 0.2})`;
    ctx.lineWidth = 1.4 * dpr;

    for (let layer = 0; layer < 6; layer++) {
      const ly = horizonY + (layer / 6) * oceanHeight;
      const waveSpeed = (layer + 1) * 1.4;
      const waveAmp = (layer * 0.75 + 1.1) * dpr;

      ctx.beginPath();
      for (let x = 0; x <= W; x += 16 * dpr) {
        const offset = prefersReducedMotion ? 0 : Math.sin(x * 0.015 + time * waveSpeed + layer) * waveAmp;
        if (x === 0) ctx.moveTo(x, ly + offset);
        else ctx.lineTo(x, ly + offset);
      }
      ctx.stroke();
    }
    ctx.restore();

    const waveCycle = prefersReducedMotion ? 0.5 : (time % 6.5) / 6.5;
    const waveAdvance = Math.sin(waveCycle * Math.PI);
    const foamY = shoreBaseY + waveAdvance * Math.min(H * 0.055, 42 * dpr);

    ctx.fillStyle = sunriseProgress < 0.5 ? 'rgba(30, 24, 48, 0.4)' : 'rgba(185, 130, 115, 0.35)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, shoreBaseY + 18 * dpr, W * 0.55, 30 * dpr, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    const foamGrad = ctx.createLinearGradient(0, foamY - 12 * dpr, 0, foamY + 6 * dpr);
    foamGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    foamGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.85)');
    foamGrad.addColorStop(1, 'rgba(235, 245, 255, 0.4)');
    ctx.fillStyle = foamGrad;

    ctx.beginPath();
    for (let x = 0; x <= W; x += 12 * dpr) {
      const fx = x;
      const fy = foamY + (prefersReducedMotion ? 0 : Math.sin(x * 0.02 + time * 4) * (3.5 * dpr));
      if (x === 0) ctx.moveTo(fx, fy);
      else ctx.lineTo(fx, fy);
    }
    ctx.lineTo(W, foamY - 14 * dpr);
    ctx.lineTo(0, foamY - 14 * dpr);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ======================================================================
     6. RENDERIZADO: ARENA DE LA PLAYA Y DOS HUELLAS COMPAÑERAS
     ====================================================================== */
  function drawBeachAndFootprints() {
    const horizonY = H * HORIZON_RATIO;
    const shoreBaseY = horizonY + H * OCEAN_RATIO;

    let sandTop, sandBot;
    if (sunriseProgress < 0.35) {
      sandTop = '#342944';
      sandBot = '#241a30';
    } else if (sunriseProgress < 0.70) {
      sandTop = '#986b68';
      sandBot = '#6c4b58';
    } else {
      sandTop = '#f5c6a5';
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

    // Dos conjuntos de huellas adaptados proporcionalmente al ancho y alto
    const steps = 7;
    const widthScale = Math.min(1, W / (440 * dpr));
    const startX1 = W * 0.70;
    const startX2 = W * 0.75;
    const endX1 = W * 0.48;
    const endX2 = W * 0.52;

    const startY = H * 0.92;
    const endY = shoreBaseY + Math.max(8 * dpr, H * 0.025);

    const shadowColor = sunriseProgress < 0.5 ? 'rgba(25, 18, 38, 0.45)' : 'rgba(120, 65, 50, 0.35)';
    const highlightColor = sunriseProgress < 0.5 ? 'rgba(160, 130, 180, 0.15)' : 'rgba(255, 235, 205, 0.45)';

    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const isAlt = (i % 2 === 0);

      const p1X = lerp(startX1, endX1, t) + (isAlt ? -3.5 * dpr : 3.5 * dpr);
      const p1Y = lerp(startY, endY, t);

      const p2X = lerp(startX2, endX2, t) + (isAlt ? -3.5 * dpr : 3.5 * dpr);
      const p2Y = lerp(startY, endY, t) + 5 * dpr;

      const scale = lerp(1.1, 0.52, t) * dpr * Math.max(0.75, widthScale);

      drawSingleFootprint(p1X, p1Y, scale, -0.15, shadowColor, highlightColor);
      drawSingleFootprint(p2X, p2Y, scale, -0.12, shadowColor, highlightColor);
    }
  }

  function drawSingleFootprint(x, y, scale, angle, shadowColor, highlightColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    ctx.fillStyle = shadowColor;

    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(0, 8, 3.8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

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

    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(0, -2, 4.2, Math.PI * 0.8, Math.PI * 1.8);
    ctx.stroke();

    ctx.restore();
  }

  /* ======================================================================
     7. SÍNTESIS DE SONIDO AMBIENTAL (WEB AUDIO API)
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

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, audioCtx.currentTime);

      waveGainNode = audioCtx.createGain();
      waveGainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(waveGainNode);
      waveGainNode.connect(audioCtx.destination);

      whiteNoise.start(0);

      function waveCycleModulation() {
        if (!isSoundPlaying || !waveGainNode) return;
        const now = audioCtx.currentTime;
        waveGainNode.gain.cancelScheduledValues(now);
        waveGainNode.gain.setValueAtTime(waveGainNode.gain.value, now);
        waveGainNode.gain.linearRampToValueAtTime(0.28, now + 3.2);
        filter.frequency.linearRampToValueAtTime(800, now + 3.2);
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
      if (audioCtx) audioCtx.suspend();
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

    if (prefersReducedMotion) {
      sunriseProgress = 1.0;
      updatePhaseLabel();
      onSunriseCompleted();
      drawStaticFrame();
      showWaveMessage(0);
      return;
    }

    setTimeout(function () {
      showWaveMessage(0);
    }, 3200);

    if (!waveIntervalId) {
      waveIntervalId = setInterval(function () {
        if (isSunrisePlaying) {
          showWaveMessage();
        }
      }, 14000);
    }
  }

  function skipToSunriseFull() {
    sunriseProgress = 1.0;
    updatePhaseLabel();
    onSunriseCompleted();
    if (prefersReducedMotion) drawStaticFrame();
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
    if (btnSkipSunrise) btnSkipSunrise.style.display = 'none';
  }

  /* ======================================================================
     9. EVENTOS E INTERACCIÓN EN LA ORILLA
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

  canvas.addEventListener('click', function (e) {
    const rect = canvas.getBoundingClientRect();
    const relY = (e.clientY - rect.top) * dpr;
    const horizonY = H * HORIZON_RATIO;
    if (relY > horizonY + 20 * dpr) {
      showWaveMessage();
    }
  });

  /* ======================================================================
     10. RESIZE Y BUCLE PRINCIPAL DE ANIMACIÓN
     ====================================================================== */
  function drawStaticFrame() {
    ctx.clearRect(0, 0, W, H);
    drawSky();
    drawVolumetricClouds();
    drawSun();
    drawSeabirds();
    drawOceanAndWaves();
    drawBeachAndFootprints();
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = sceneStage.getBoundingClientRect();
    const cssW = Math.max(300, rect.width || window.innerWidth);
    const cssH = Math.max(420, rect.height || window.innerHeight);

    W = Math.floor(cssW * dpr);
    H = Math.floor(cssH * dpr);

    canvas.width = W;
    canvas.height = H;
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';

    initLandscapeAssets();
    if (prefersReducedMotion) drawStaticFrame();
  }

  window.addEventListener('resize', resize);
  resize();

  function render() {
    time += 0.016;

    if (isSunrisePlaying && sunriseProgress < 1.0) {
      sunriseProgress = Math.min(1.0, sunriseProgress + 0.016 / 32.0);
      updatePhaseLabel();
      if (sunriseProgress >= 1.0) {
        onSunriseCompleted();
      }
    }

    drawStaticFrame();

    if (!prefersReducedMotion) {
      animId = requestAnimationFrame(render);
    }
  }

  if (prefersReducedMotion) {
    drawStaticFrame();
  } else {
    animId = requestAnimationFrame(render);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (animId) cancelAnimationFrame(animId);
      animId = null;
      if (audioCtx && isSoundPlaying) audioCtx.suspend();
    } else {
      if (!prefersReducedMotion && !animId) {
        animId = requestAnimationFrame(render);
      }
      if (audioCtx && isSoundPlaying) audioCtx.resume();
    }
  });

})();
