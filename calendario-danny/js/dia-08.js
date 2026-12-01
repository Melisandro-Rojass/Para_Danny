/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 8: LA CONSTELACIÓN QUE LLEVA TU NOMBRE
 * Ruta: js/dia-08.js
 *
 * Motor cósmico Canvas 2D:
 *  - Cielo nocturno profundo con nebulosas y 650 estrellas titilantes.
 *  - Construcción progresiva de la constelación astronómica DANNY con líneas luminosas.
 *  - Estrellas fugaces ocasionales con 10 mensajes románticos dedicados a Danny.
 *  - Retrato cósmico interactivo y dedicatoria final en tarjeta celestial.
 */

(function () {
  'use strict';

  /* ======================================================================
     0. REFERENCIAS DOM Y ESTADO GLOBAL
     ====================================================================== */
  const canvas = document.getElementById('cosmos-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const introScreen = document.getElementById('cosmos-intro-screen');
  const btnDiscover = document.getElementById('btn-discover-constellation');

  const portraitContainer = document.getElementById('cosmos-portrait-container');
  const constellationCaption = document.getElementById('constellation-caption');
  const bottomBar = document.getElementById('cosmos-bottom-bar');
  const btnFinalMessage = document.getElementById('btn-final-message');

  const shootingCard = document.getElementById('shooting-star-card');
  const starMessageText = document.getElementById('star-message-text');
  const starCardClose = document.getElementById('star-card-close');

  const cosmosModal = document.getElementById('cosmos-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const btnCloseModal = document.getElementById('btn-close-modal');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0;
  let H = 0;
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
  const STAR_COUNT = 650;

  function initBackgroundStars() {
    backgroundStars.length = 0;
    const tints = ['#ffffff', '#fff8e7', '#fcdde7', '#dbe9fc', '#eedeff'];
    for (let i = 0; i < STAR_COUNT; i++) {
      backgroundStars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.6 + 0.4,
        alpha: Math.random() * 0.6 + 0.3,
        twinkleSpeed: Math.random() * 2 + 0.8,
        twinkleOffset: Math.random() * Math.PI * 2,
        color: tints[Math.floor(Math.random() * tints.length)]
      });
    }
  }

  function drawNebulae() {
    // 3 capas de nebulosas volumétricas cósmicas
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
     3. CONSTELACIÓN "DANNY"
     ====================================================================== */
  // Definición de nodos y líneas de cada letra
  // Cada punto está normalizado entre (0,0) y (1,1) dentro de su celda de letra
  const LETTER_DEFS = {
    D: {
      points: [
        [0.1, 0.0], [0.1, 0.5], [0.1, 1.0], // espina dorsal
        [0.75, 0.18], [0.95, 0.5], [0.75, 0.82] // curva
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
        [1, 3] // travesaño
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
  let constellationProgress = 0; // 0 a 1 durante la construcción
  let isConstellationComplete = false;
  let hoveredConstellationStar = -1;

  function buildConstellationLayout() {
    constellationStars.length = 0;
    constellationLines.length = 0;

    // Calcular dimensiones de la constelación según pantalla
    const isMobile = W < 600 * dpr;
    const boxW = Math.min(W * 0.88, isMobile ? 360 * dpr : 580 * dpr);
    const boxH = isMobile ? 70 * dpr : 95 * dpr;

    // Posición Y justo debajo del retrato
    const startX = (W - boxW) / 2;
    const startY = H * (isMobile ? 0.42 : 0.46);

    const letterKeys = ['D', 'A', 'N1', 'N2', 'Y'];
    const letterW = boxW / letterKeys.length;
    const letterPadding = letterW * 0.15;
    const usableLetterW = letterW - letterPadding * 2;

    let globalStarOffset = 0;

    for (let k = 0; k < letterKeys.length; k++) {
      const def = LETTER_DEFS[letterKeys[k]];
      const lLeft = startX + k * letterW + letterPadding;

      // Crear estrellas de la letra
      const currentLetterStars = [];
      for (let p = 0; p < def.points.length; p++) {
        const pt = def.points[p];
        const sx = lLeft + pt[0] * usableLetterW;
        const sy = startY + pt[1] * boxH;

        const starObj = {
          x: sx,
          y: sy,
          letterIndex: k,
          indexInLetter: p,
          globalIndex: globalStarOffset + p,
          r: 3.5 * dpr,
          pulseOffset: (k * 0.8 + p * 0.4),
          highlight: 0
        };
        constellationStars.push(starObj);
        currentLetterStars.push(starObj);
      }

      // Crear líneas de la letra
      for (let l = 0; l < def.lines.length; l++) {
        const pair = def.lines[l];
        constellationLines.push({
          letterIndex: k,
          from: globalStarOffset + pair[0],
          to: globalStarOffset + pair[1]
        });
      }

      globalStarOffset += def.points.length;
    }
  }

  function drawConstellation() {
    if (constellationProgress <= 0) return;

    const totalStars = constellationStars.length;
    const activeStarCount = Math.floor(constellationProgress * totalStars);

    // 1. Dibujar líneas de conexión
    ctx.lineWidth = 1.8 * dpr;
    ctx.lineCap = 'round';

    for (let i = 0; i < constellationLines.length; i++) {
      const line = constellationLines[i];
      const starA = constellationStars[line.from];
      const starB = constellationStars[line.to];

      // La línea solo se dibuja si ambas estrellas están activas en la secuencia
      const maxIdx = Math.max(line.from, line.to);
      if (maxIdx <= activeStarCount) {
        const isHovered = (hoveredConstellationStar === line.from || hoveredConstellationStar === line.to);

        ctx.strokeStyle = isHovered ? 'rgba(255, 235, 180, 0.95)' : 'rgba(249, 197, 209, 0.75)';
        ctx.shadowColor = isHovered ? 'rgba(223, 178, 90, 0.9)' : 'rgba(212, 130, 154, 0.6)';
        ctx.shadowBlur = isHovered ? 14 : 7;

        ctx.beginPath();
        ctx.moveTo(starA.x, starA.y);
        ctx.lineTo(starB.x, starB.y);
        ctx.stroke();

        ctx.shadowBlur = 0;
      }
    }

    // 2. Dibujar estrellas de la constelación
    for (let i = 0; i < totalStars; i++) {
      if (i <= activeStarCount) {
        const s = constellationStars[i];
        const isHovered = (hoveredConstellationStar === i);

        // Pulso cósmico suave
        const pulse = Math.sin(time * 3 + s.pulseOffset) * 0.25 + 1;
        const currentR = s.r * pulse * (isHovered ? 1.6 : 1);

        // Halo de la estrella
        const haloR = currentR * (isHovered ? 5 : 3.5);
        const haloGrad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, haloR);
        haloGrad.addColorStop(0, isHovered ? 'rgba(255, 240, 200, 0.9)' : 'rgba(249, 197, 209, 0.85)');
        haloGrad.addColorStop(0.5, 'rgba(212, 130, 154, 0.35)');
        haloGrad.addColorStop(1, 'rgba(180, 100, 220, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Núcleo brillante de diamante/estrella
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, currentR, 0, Math.PI * 2);
        ctx.fill();

        // Pequeño brillo estelar en cruz en estrellas destacadas
        if (isHovered || pulse > 1.15) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 1 * dpr;
          const crossLen = currentR * 2.2;
          ctx.beginPath();
          ctx.moveTo(s.x - crossLen, s.y);
          ctx.lineTo(s.x + crossLen, s.y);
          ctx.moveTo(s.x, s.y - crossLen);
          ctx.lineTo(s.x, s.y + crossLen);
          ctx.stroke();
        }
      }
    }
  }

  /* ======================================================================
     4. ESTRELLAS FUGACES CON MENSAJES
     ====================================================================== */
  const shootingStars = [];

  function spawnShootingStar() {
    if (!isCosmosActive) return;

    // Colores cálidos y románticos para las estelas
    const trailColors = [
      { r: 255, g: 220, b: 140 }, // Oro cálido
      { r: 249, g: 197, b: 209 }, // Rosa pastel
      { r: 212, g: 130, b: 154 }, // Rosa empolvado
      { r: 200, g: 160, b: 255 }  // Lavanda celestial
    ];
    const pickedColor = trailColors[Math.floor(Math.random() * trailColors.length)];

    // Ángulo diagonal natural (30 a 50 grados hacia abajo y a la derecha o izquierda)
    const direction = Math.random() < 0.8 ? 1 : -1;
    const angle = (Math.PI / 4) + (Math.random() * 0.3 - 0.15);
    const speed = (Math.random() * 6 + 12) * dpr;

    const startX = direction === 1 ? Math.random() * (W * 0.7) : W * 0.3 + Math.random() * (W * 0.7);
    const startY = Math.random() * (H * 0.45);

    const msg = SHOOTING_MESSAGES[messageIndex % SHOOTING_MESSAGES.length];
    messageIndex++;

    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed * direction,
      vy: Math.sin(angle) * speed,
      length: (Math.random() * 60 + 90) * dpr,
      color: pickedColor,
      life: 0,
      maxLife: Math.floor(Math.random() * 25 + 55),
      message: msg,
      paused: false
    });

    // Mostrar el mensaje en la tarjeta de forma delicada
    showShootingMessage(msg);
  }

  function showShootingMessage(msg) {
    if (!shootingCard || !starMessageText) return;
    starMessageText.innerHTML = msg.replace('Danny', '<span class="highlight-name">Danny</span>');
    shootingCard.classList.add('is-visible');

    if (cardDismissTimer) clearTimeout(cardDismissTimer);
    cardDismissTimer = setTimeout(function () {
      shootingCard.classList.remove('is-visible');
    }, 7000);
  }

  function updateAndDrawShootingStars() {
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];

      if (!s.paused) {
        s.x += s.vx;
        s.y += s.vy;
        s.life++;
      }

      const progress = s.life / s.maxLife;
      const alpha = Math.sin(progress * Math.PI); // Aparece y desaparece suavemente

      if (alpha > 0) {
        // Estela con gradiente
        const tailX = s.x - (s.vx / Math.hypot(s.vx, s.vy)) * s.length;
        const tailY = s.y - (s.vy / Math.hypot(s.vx, s.vy)) * s.length;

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

        // Cabeza brillante de la estrella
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

  // Intervalo natural para estrellas fugaces (cada 6.5 a 10 segundos)
  function scheduleNextShootingStar() {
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

    // 1. Revelar fotografía de Danny
    setTimeout(function () {
      if (portraitContainer) portraitContainer.classList.add('is-visible');
    }, 600);

    // 2. Animar progresivamente la construcción de la constelación DANNY
    setTimeout(function () {
      const startTime = performance.now();
      const duration = 4800; // 4.8 segundos de construcción progresiva

      function stepConstellation(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        constellationProgress = progress;

        if (progress < 1) {
          requestAnimationFrame(stepConstellation);
        } else {
          isConstellationComplete = true;
          // Mostrar leyenda de la constelación y barra inferior
          if (constellationCaption) constellationCaption.classList.add('is-visible');
          if (bottomBar) bottomBar.classList.add('is-visible');

          // Primera estrella fugaz de bienvenida
          setTimeout(spawnShootingStar, 1200);
          scheduleNextShootingStar();
        }
      }

      requestAnimationFrame(stepConstellation);
    }, 1400);
  }

  /* ======================================================================
     6. HIT TESTING E INTERACTIVIDAD
     ====================================================================== */
  function hitTestConstellationStar(clientX, clientY) {
    const cx = clientX * dpr;
    const cy = clientY * dpr;
    const threshold = 18 * dpr;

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

  function hitTestShootingStar(clientX, clientY) {
    const cx = clientX * dpr;
    const cy = clientY * dpr;
    const threshold = 35 * dpr;

    for (let i = 0; i < shootingStars.length; i++) {
      const s = shootingStars[i];
      const dx = cx - s.x;
      const dy = cy - s.y;
      if (dx * dx + dy * dy <= threshold * threshold) {
        return i;
      }
    }
    return -1;
  }

  canvas.addEventListener('mousemove', function (e) {
    if (!isCosmosActive) return;
    const starIdx = hitTestConstellationStar(e.clientX, e.clientY);
    hoveredConstellationStar = starIdx;
    canvas.style.cursor = (starIdx >= 0) ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', function (e) {
    if (!isCosmosActive) return;

    // Verificar si tocó una estrella fugaz
    const shootIdx = hitTestShootingStar(e.clientX, e.clientY);
    if (shootIdx >= 0) {
      const s = shootingStars[shootIdx];
      s.paused = true;
      showShootingMessage(s.message);
      return;
    }

    // Verificar si tocó una estrella de la constelación
    const starIdx = hitTestConstellationStar(e.clientX, e.clientY);
    if (starIdx >= 0) {
      hoveredConstellationStar = starIdx;
      // Pequeño pulso en las estrellas
      constellationStars[starIdx].pulseOffset += 1.5;
    }
  });

  canvas.addEventListener('touchstart', function (e) {
    if (!isCosmosActive || e.touches.length !== 1) return;
    const touch = e.touches[0];

    const shootIdx = hitTestShootingStar(touch.clientX, touch.clientY);
    if (shootIdx >= 0) {
      const s = shootingStars[shootIdx];
      s.paused = true;
      showShootingMessage(s.message);
      return;
    }

    const starIdx = hitTestConstellationStar(touch.clientX, touch.clientY);
    if (starIdx >= 0) {
      hoveredConstellationStar = starIdx;
    }
  }, { passive: true });

  /* ======================================================================
     7. EVENTOS Y MODAL
     ====================================================================== */
  if (btnDiscover) {
    btnDiscover.addEventListener('click', startCosmicExperience);
  }

  if (starCardClose) {
    starCardClose.addEventListener('click', function () {
      shootingCard.classList.remove('is-visible');
    });
  }

  function openCosmicModal() {
    if (cosmosModal) {
      cosmosModal.classList.add('is-open');
      cosmosModal.setAttribute('aria-hidden', 'false');
    }
  }

  function closeCosmicModal() {
    if (cosmosModal) {
      cosmosModal.classList.remove('is-open');
      cosmosModal.setAttribute('aria-hidden', 'true');
    }
  }

  if (btnFinalMessage) {
    btnFinalMessage.addEventListener('click', openCosmicModal);
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeCosmicModal);
  }

  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', closeCosmicModal);
  }

  if (cosmosModal) {
    cosmosModal.addEventListener('click', function (e) {
      if (e.target === cosmosModal) closeCosmicModal();
    });
  }

  // Tecla Escape para cerrar modal o volver al calendario
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (cosmosModal && cosmosModal.classList.contains('is-open')) {
        closeCosmicModal();
      } else {
        window.location.href = 'calendario.html';
      }
    }
  });

  /* ======================================================================
     8. RESIZE Y BUCLE PRINCIPAL
     ====================================================================== */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth * dpr;
    H = window.innerHeight * dpr;

    canvas.width = W;
    canvas.height = H;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';

    initBackgroundStars();
    buildConstellationLayout();
  }

  window.addEventListener('resize', resize);
  resize();

  function render() {
    time += 0.016;

    ctx.clearRect(0, 0, W, H);

    // Fondo cósmico profundo
    ctx.fillStyle = '#03030a';
    ctx.fillRect(0, 0, W, H);

    drawNebulae();
    drawBackgroundStars();
    drawConstellation();
    updateAndDrawShootingStars();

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
