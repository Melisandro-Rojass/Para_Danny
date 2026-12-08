/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 8: LA CONSTELACIÓN QUE LLEVA TU NOMBRE
 * Ruta: js/dia-08.js
 *
 * Motor cósmico Canvas 2D:
 *  - Cielo nocturno profundo con nebulosas y campo estelar adaptable a móvil/escritorio.
 *  - Construcción progresiva de la constelación astronómica DANNY en su propio escenario proporcional.
 *  - Estrellas fugaces con 10 mensajes románticos y soporte táctil + botón de deseo.
 *  - Dedicatoria integrada al final de la página.
 */

(function () {
  'use strict';

  /* ======================================================================
     0. REFERENCIAS DOM Y ESTADO GLOBAL
     ====================================================================== */
  const canvas = document.getElementById('cosmos-canvas');
  const constCanvas = document.getElementById('constellation-canvas');
  const constStage = document.getElementById('constellation-stage');
  if (!canvas || !constCanvas || !constStage) return;

  const ctx = canvas.getContext('2d');
  const cCtx = constCanvas.getContext('2d');

  const introScreen = document.getElementById('cosmos-intro-screen');
  const btnDiscover = document.getElementById('btn-discover-constellation');

  const portraitContainer = document.getElementById('cosmos-portrait-container');
  const constellationCaption = document.getElementById('constellation-caption');

  const shootingCard = document.getElementById('shooting-star-card');
  const starMessageText = document.getElementById('star-message-text');
  const starCardClose = document.getElementById('star-card-close');
  const btnWishStar = document.getElementById('btn-wish-star');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0;
  let H = 0;
  let CW = 0;
  let CH = 0;
  let dpr = 1;
  let animId = null;
  let time = 0;
  let isCosmosActive = false;

  /* ======================================================================
     1. MENSAJES DE ESTRELLAS FUGACES
     ====================================================================== */
  const SHOOTING_MESSAGES = [
    '«Si pudiera pedirle un deseo al universo, sería seguir encontrando motivos para verte sonreír. ♡»',
    '«Ni la estrella más brillante podría competir con la luz que hay en tus ojos. ♡»',
    '«Entre tantos destinos posibles, qué bonito es que exista uno en el que pude conocerte. ♡»',
    '«Si las estrellas pudieran hablar, seguramente pasarían la noche intentando describir tu belleza. ♡»',
    '«No necesitas iluminar el cielo entero; con tu existencia ya haces más bonito mi pequeño universo. ♡»',
    '«Hay luces que se observan desde lejos y otras que se sienten en el corazón. Tú eres ambas cosas para mí. ♡»',
    '«Si pudiera guardar un instante para siempre, elegiría uno en el que estuvieras sonriendo. ♡»',
    '«El universo puede ser infinito, pero mi admiración por ti siempre encuentra una forma de crecer. ♡»',
    '«Algunas estrellas tardan millones de años en llegar hasta nosotros; tú solo necesitaste existir para dejar una luz en mis pensamientos. ♡»',
    '«Ojalá cada vez que mires el cielo recuerdes que, en algún lugar, hay alguien que piensa que eres extraordinaria. ♡»'
  ];
  let messageIndex = 0;
  let cardDismissTimer = null;

  /* ======================================================================
     2. CAMPO ESTELAR Y NEBULOSAS
     ====================================================================== */
  const backgroundStars = [];

  function initBackgroundStars() {
    backgroundStars.length = 0;
    const isMobile = window.innerWidth < 600;
    const starCount = prefersReducedMotion ? 160 : (isMobile ? 260 : 580);
    const tints = ['#ffffff', '#fff8e7', '#fcdde7', '#dbe9fc', '#eedeff'];

    for (let i = 0; i < starCount; i++) {
      backgroundStars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.5 + 0.4,
        alpha: Math.random() * 0.6 + 0.3,
        twinkleSpeed: Math.random() * 2 + 0.8,
        twinkleOffset: Math.random() * Math.PI * 2,
        color: tints[Math.floor(Math.random() * tints.length)]
      });
    }
  }

  function drawNebulae() {
    const nebulae = [
      { cx: W * 0.25, cy: H * 0.35, r: Math.max(W, H) * 0.45, c1: 'rgba(160, 60, 220, 0.12)', c2: 'rgba(80, 20, 140, 0)' },
      { cx: W * 0.75, cy: H * 0.40, r: Math.max(W, H) * 0.50, c1: 'rgba(230, 80, 160, 0.10)', c2: 'rgba(120, 20, 80, 0)' },
      { cx: W * 0.50, cy: H * 0.70, r: Math.max(W, H) * 0.55, c1: 'rgba(60, 120, 240, 0.08)', c2: 'rgba(20, 50, 120, 0)' }
    ];

    for (let i = 0; i < nebulae.length; i++) {
      const n = nebulae[i];
      const grad = ctx.createRadialGradient(n.cx, n.cy, 0, n.cx, n.cy, n.r);
      grad.addColorStop(0, n.c1);
      grad.addColorStop(1, n.c2);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.cx, n.cy, n.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBackgroundStars() {
    for (let i = 0; i < backgroundStars.length; i++) {
      const s = backgroundStars[i];
      const twinkle = prefersReducedMotion ? s.alpha : s.alpha + Math.sin(time * s.twinkleSpeed + s.twinkleOffset) * 0.28;
      const finalAlpha = Math.max(0.1, Math.min(1, twinkle));

      ctx.fillStyle = s.color;
      ctx.globalAlpha = finalAlpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;
  }

  /* ======================================================================
     3. CONSTELACIÓN PROPORCIONAL "DANNY"
     ====================================================================== */
  const LETTER_DEFS = {
    D: {
      points: [
        [0.1, 0.0], [0.1, 0.5], [0.1, 1.0],
        [0.75, 0.18], [0.95, 0.5], [0.75, 0.82]
      ],
      lines: [
        [0, 1], [1, 2],
        [0, 3], [3, 4], [4, 5], [5, 2]
      ]
    },
    A: {
      points: [
        [0.05, 1.0], [0.28, 0.5], [0.5, 0.0],
        [0.72, 0.5], [0.95, 1.0]
      ],
      lines: [
        [0, 1], [1, 2], [2, 3], [3, 4],
        [1, 3]
      ]
    },
    N1: {
      points: [
        [0.1, 1.0], [0.1, 0.0],
        [0.9, 1.0], [0.9, 0.0]
      ],
      lines: [
        [0, 1], [1, 2], [2, 3]
      ]
    },
    N2: {
      points: [
        [0.1, 1.0], [0.1, 0.0],
        [0.9, 1.0], [0.9, 0.0]
      ],
      lines: [
        [0, 1], [1, 2], [2, 3]
      ]
    },
    Y: {
      points: [
        [0.1, 0.0], [0.5, 0.48], [0.9, 0.0],
        [0.5, 1.0]
      ],
      lines: [
        [0, 1], [2, 1], [1, 3]
      ]
    }
  };

  const constellationStars = [];
  const constellationLines = [];
  let constellationProgress = 0;
  let hoveredConstellationStar = -1;

  function buildConstellationLayout() {
    constellationStars.length = 0;
    constellationLines.length = 0;

    const padX = CW * 0.04;
    const padY = CH * 0.18;
    const boxW = CW - padX * 2;
    const boxH = CH - padY * 2;

    const letterKeys = ['D', 'A', 'N1', 'N2', 'Y'];
    const letterW = boxW / letterKeys.length;
    const letterPadding = letterW * 0.16;
    const usableLetterW = letterW - letterPadding * 2;

    let globalStarOffset = 0;

    for (let k = 0; k < letterKeys.length; k++) {
      const def = LETTER_DEFS[letterKeys[k]];
      const lLeft = padX + k * letterW + letterPadding;

      for (let p = 0; p < def.points.length; p++) {
        const pt = def.points[p];
        constellationStars.push({
          x: lLeft + pt[0] * usableLetterW,
          y: padY + pt[1] * boxH,
          r: Math.max(2.6, Math.min(3.8, CW / (155 * dpr))) * dpr,
          pulseOffset: k * 0.8 + p * 0.4
        });
      }

      for (let l = 0; l < def.lines.length; l++) {
        const pair = def.lines[l];
        constellationLines.push({
          from: globalStarOffset + pair[0],
          to: globalStarOffset + pair[1]
        });
      }

      globalStarOffset += def.points.length;
    }
  }

  function drawConstellation() {
    cCtx.clearRect(0, 0, CW, CH);
    if (constellationProgress <= 0) return;

    const totalStars = constellationStars.length;
    const activeStarCount = Math.floor(constellationProgress * totalStars);

    cCtx.lineWidth = Math.max(1.3, CW / (320 * dpr)) * dpr;
    cCtx.lineCap = 'round';

    for (let i = 0; i < constellationLines.length; i++) {
      const line = constellationLines[i];
      const starA = constellationStars[line.from];
      const starB = constellationStars[line.to];

      if (Math.max(line.from, line.to) <= activeStarCount) {
        const isHovered = (hoveredConstellationStar === line.from || hoveredConstellationStar === line.to);

        cCtx.strokeStyle = isHovered ? 'rgba(255, 235, 180, 0.95)' : 'rgba(249, 197, 209, 0.78)';
        cCtx.shadowColor = isHovered ? 'rgba(223, 178, 90, 0.9)' : 'rgba(212, 130, 154, 0.6)';
        cCtx.shadowBlur = isHovered ? 12 : 6;

        cCtx.beginPath();
        cCtx.moveTo(starA.x, starA.y);
        cCtx.lineTo(starB.x, starB.y);
        cCtx.stroke();

        cCtx.shadowBlur = 0;
      }
    }

    for (let i = 0; i < totalStars; i++) {
      if (i <= activeStarCount) {
        const s = constellationStars[i];
        const isHovered = (hoveredConstellationStar === i);

        const pulse = prefersReducedMotion ? 1 : (Math.sin(time * 3 + s.pulseOffset) * 0.22 + 1);
        const currentR = s.r * pulse * (isHovered ? 1.55 : 1);

        const haloR = currentR * (isHovered ? 4.8 : 3.4);
        const haloGrad = cCtx.createRadialGradient(s.x, s.y, 0, s.x, s.y, haloR);
        haloGrad.addColorStop(0, isHovered ? 'rgba(255, 240, 200, 0.92)' : 'rgba(249, 197, 209, 0.85)');
        haloGrad.addColorStop(0.5, 'rgba(212, 130, 154, 0.35)');
        haloGrad.addColorStop(1, 'rgba(180, 100, 220, 0)');
        cCtx.fillStyle = haloGrad;
        cCtx.beginPath();
        cCtx.arc(s.x, s.y, haloR, 0, Math.PI * 2);
        cCtx.fill();

        cCtx.fillStyle = '#ffffff';
        cCtx.beginPath();
        cCtx.arc(s.x, s.y, currentR, 0, Math.PI * 2);
        cCtx.fill();
      }
    }
  }

  /* ======================================================================
     4. ESTRELLAS FUGACES CON MENSAJES
     ====================================================================== */
  const shootingStars = [];

  function spawnShootingStar() {
    if (!isCosmosActive) return;

    const trailColors = [
      { r: 255, g: 220, b: 140 },
      { r: 249, g: 197, b: 209 },
      { r: 212, g: 130, b: 154 },
      { r: 200, g: 160, b: 255 }
    ];
    const pickedColor = trailColors[Math.floor(Math.random() * trailColors.length)];

    // Trayectorias contenidas dentro de la pantalla tanto en móvil como en escritorio
    const direction = Math.random() < 0.7 ? 1 : -1;
    const angle = (Math.PI / 4) + (Math.random() * 0.24 - 0.12);
    const isMobile = window.innerWidth < 600;
    const speed = (isMobile ? (Math.random() * 4 + 7) : (Math.random() * 6 + 11)) * dpr;

    const startX = direction === 1 ? (W * 0.12 + Math.random() * W * 0.48) : (W * 0.4 + Math.random() * W * 0.48);
    const startY = H * 0.08 + Math.random() * (H * 0.32);

    const msg = SHOOTING_MESSAGES[messageIndex % SHOOTING_MESSAGES.length];
    messageIndex++;

    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed * direction,
      vy: Math.sin(angle) * speed,
      length: (isMobile ? 45 + Math.random() * 35 : 65 + Math.random() * 55) * dpr,
      color: pickedColor,
      life: 0,
      maxLife: Math.floor(Math.random() * 20 + 48),
      message: msg,
      paused: false
    });

    showShootingMessage(msg);
  }

  function showShootingMessage(msg) {
    if (!shootingCard || !starMessageText) return;
    starMessageText.innerHTML = msg.replace('Danny', '<span class="highlight-name">Danny</span>');
    shootingCard.classList.add('is-visible');

    if (cardDismissTimer) clearTimeout(cardDismissTimer);
    cardDismissTimer = setTimeout(function () {
      shootingCard.classList.remove('is-visible');
    }, 8000);
  }

  function updateAndDrawShootingStars() {
    if (prefersReducedMotion) return;

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];

      if (!s.paused) {
        s.x += s.vx;
        s.y += s.vy;
        s.life++;
      }

      const progress = s.life / s.maxLife;
      const alpha = Math.sin(progress * Math.PI);

      if (alpha > 0) {
        const mag = Math.hypot(s.vx, s.vy) || 1;
        const tailX = s.x - (s.vx / mag) * s.length;
        const tailY = s.y - (s.vy / mag) * s.length;

        const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.95})`);
        grad.addColorStop(0.3, `rgba(${s.color.r}, ${s.color.g}, ${s.color.b}, ${alpha * 0.8})`);
        grad.addColorStop(1, `rgba(${s.color.r}, ${s.color.g}, ${s.color.b}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2 * dpr;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        const headGrad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 8 * dpr);
        headGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        headGrad.addColorStop(0.5, `rgba(${s.color.r}, ${s.color.g}, ${s.color.b}, ${alpha})`);
        headGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 8 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      if (s.life >= s.maxLife) {
        shootingStars.splice(i, 1);
      }
    }
  }

  function scheduleNextShootingStar() {
    if (prefersReducedMotion) return;
    const delay = Math.random() * 3500 + 6500;
    setTimeout(function () {
      if (isCosmosActive) {
        spawnShootingStar();
      }
      scheduleNextShootingStar();
    }, delay);
  }

  /* ======================================================================
     5. SECUENCIA CINEMATOGRÁFICA
     ====================================================================== */
  function startCosmicExperience() {
    isCosmosActive = true;
    introScreen.classList.add('is-hidden');

    setTimeout(function () {
      if (portraitContainer) portraitContainer.classList.add('is-visible');
    }, prefersReducedMotion ? 50 : 450);

    if (prefersReducedMotion) {
      constellationProgress = 1;
      drawConstellation();
      if (constellationCaption) constellationCaption.classList.add('is-visible');
      showShootingMessage(SHOOTING_MESSAGES[0]);
      return;
    }

    setTimeout(function () {
      const startTime = performance.now();
      const duration = 4200;

      function stepConstellation(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        constellationProgress = progress;

        if (progress < 1) {
          requestAnimationFrame(stepConstellation);
        } else {
          if (constellationCaption) constellationCaption.classList.add('is-visible');
          setTimeout(spawnShootingStar, 900);
          scheduleNextShootingStar();
        }
      }

      requestAnimationFrame(stepConstellation);
    }, 1000);
  }

  /* ======================================================================
     6. INTERACTIVIDAD EN ESCRITORIO Y TÁCTIL
     ====================================================================== */
  function hitTestConstellationStar(clientX, clientY) {
    const rect = constCanvas.getBoundingClientRect();
    const cx = (clientX - rect.left) * dpr;
    const cy = (clientY - rect.top) * dpr;
    const threshold = 24 * dpr;

    for (let i = 0; i < constellationStars.length; i++) {
      const s = constellationStars[i];
      const dx = cx - s.x;
      const dy = cy - s.y;
      if (dx * dx + dy * dy <= threshold * threshold) {
        return i;
      }
    }
    return -1;
  }

  constCanvas.addEventListener('mousemove', function (e) {
    if (!isCosmosActive) return;
    const starIdx = hitTestConstellationStar(e.clientX, e.clientY);
    hoveredConstellationStar = starIdx;
    constCanvas.style.cursor = starIdx >= 0 ? 'pointer' : 'default';
  });

  constCanvas.addEventListener('click', function (e) {
    if (!isCosmosActive) return;
    const starIdx = hitTestConstellationStar(e.clientX, e.clientY);
    if (starIdx >= 0) {
      hoveredConstellationStar = starIdx;
      constellationStars[starIdx].pulseOffset += 1.5;
    }
  });

  constCanvas.addEventListener('touchstart', function (e) {
    if (!isCosmosActive || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const starIdx = hitTestConstellationStar(touch.clientX, touch.clientY);
    if (starIdx >= 0) {
      hoveredConstellationStar = starIdx;
      constellationStars[starIdx].pulseOffset += 1.5;
    }
  }, { passive: true });

  if (btnDiscover) {
    btnDiscover.addEventListener('click', startCosmicExperience);
  }

  if (btnWishStar) {
    btnWishStar.addEventListener('click', function () {
      if (!isCosmosActive) return;
      spawnShootingStar();
    });
  }

  if (starCardClose) {
    starCardClose.addEventListener('click', function () {
      shootingCard.classList.remove('is-visible');
    });
  }

  /* ======================================================================
     7. RESIZE Y BUCLE PRINCIPAL
     ====================================================================== */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth * dpr;
    H = window.innerHeight * dpr;

    canvas.width = W;
    canvas.height = H;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';

    const stageRect = constStage.getBoundingClientRect();
    CW = Math.max(260, stageRect.width) * dpr;
    CH = Math.max(80, stageRect.height) * dpr;
    constCanvas.width = CW;
    constCanvas.height = CH;

    initBackgroundStars();
    buildConstellationLayout();
  }

  window.addEventListener('resize', resize);
  resize();

  function render() {
    time += 0.016;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#03030a';
    ctx.fillRect(0, 0, W, H);

    drawNebulae();
    drawBackgroundStars();
    updateAndDrawShootingStars();
    drawConstellation();

    if (!prefersReducedMotion) {
      animId = requestAnimationFrame(render);
    }
  }

  render();

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (animId) cancelAnimationFrame(animId);
      animId = null;
    } else if (!prefersReducedMotion && !animId) {
      animId = requestAnimationFrame(render);
    }
  });

})();
