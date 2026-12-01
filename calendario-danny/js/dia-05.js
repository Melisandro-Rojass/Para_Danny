/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ - DÍA 5: UN UNIVERSO ENTERO PARA TI
 * Ruta: js/dia-05.js
 *
 * Motor del universo interactivo con Canvas 2D:
 *  - Campo estelar con titilación
 *  - Nebulosas volumétricas con movimiento sutil
 *  - Estrella central radiante
 *  - 5 planetas orbitales con texturas procedurales
 *  - Etiquetas HTML vinculadas a las posiciones de los planetas
 *  - Interacción: hover / click / touch en planetas y estrella central
 */

(function () {
  'use strict';

  /* ======================================================================
     0. CONFIGURACIÓN Y REFERENCIAS DOM
     ====================================================================== */
  const canvas = document.getElementById('universe-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const labelsLayer = document.getElementById('planet-labels-layer');
  const centralDedication = document.getElementById('central-dedication');
  const dedicationCloseBtn = document.getElementById('dedication-close-btn');
  const starHint = document.getElementById('star-hint');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0;
  let H = 0;
  let CX = 0;
  let CY = 0;
  let dpr = 1;
  let animFrameId = null;
  let elapsedTime = 0;
  let lastTimestamp = 0;
  let introProgress = 0; // 0 → 1 during first ~2.5s

  /* ======================================================================
     1. CAMPO ESTELAR
     ====================================================================== */
  const STAR_COUNT = 900;
  const stars = [];

  function createStars() {
    stars.length = 0;
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.6 + 0.3,
        baseAlpha: Math.random() * 0.5 + 0.3,
        twinkleSpeed: Math.random() * 2.5 + 0.8,
        twinkleOffset: Math.random() * Math.PI * 2,
        hue: Math.random() < 0.15 ? (Math.random() < 0.5 ? 220 : 35) : 0,
        saturation: Math.random() < 0.15 ? 40 : 0
      });
    }
  }

  function drawStars(t) {
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = prefersReducedMotion
        ? s.baseAlpha
        : s.baseAlpha + Math.sin(t * s.twinkleSpeed + s.twinkleOffset) * 0.25;
      const alpha = Math.max(0.05, Math.min(1, twinkle)) * introProgress;

      if (s.saturation > 0) {
        ctx.fillStyle = `hsla(${s.hue}, ${s.saturation}%, 88%, ${alpha})`;
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ======================================================================
     2. NEBULOSAS
     ====================================================================== */
  const nebulae = [
    { cx: 0.18, cy: 0.25, rx: 0.22, ry: 0.16, color: [140, 60, 180], alpha: 0.08, drift: 0.0003 },
    { cx: 0.78, cy: 0.70, rx: 0.20, ry: 0.14, color: [60, 90, 200],  alpha: 0.07, drift: -0.0002 },
    { cx: 0.55, cy: 0.15, rx: 0.18, ry: 0.12, color: [200, 80, 140], alpha: 0.06, drift: 0.00025 },
    { cx: 0.30, cy: 0.80, rx: 0.24, ry: 0.10, color: [80, 60, 180],  alpha: 0.05, drift: -0.00015 }
  ];

  function drawNebulae(t) {
    for (const n of nebulae) {
      const offset = prefersReducedMotion ? 0 : Math.sin(t * 0.3 + n.drift * 1000) * 15;
      const x = n.cx * W + offset;
      const y = n.cy * H;
      const rx = n.rx * W;
      const ry = n.ry * H;

      const grad = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
      const [r, g, b] = n.color;
      const a = n.alpha * introProgress;
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a * 1.5})`);
      grad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, ${a * 0.7})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.save();
      ctx.scale(1, ry / rx);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y * (rx / ry), rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ======================================================================
     3. ESTRELLA CENTRAL
     ====================================================================== */
  const centralStar = {
    color: [255, 240, 200],
    baseRadius: 0,
    pulseAmp: 0
  };

  function sizeStar() {
    const ref = Math.min(W, H);
    centralStar.baseRadius = ref * 0.038;
    centralStar.pulseAmp = ref * 0.006;
  }

  function drawCentralStar(t) {
    const pulse = prefersReducedMotion ? 0 : Math.sin(t * 1.5) * centralStar.pulseAmp;
    const r = centralStar.baseRadius + pulse;
    const alpha = introProgress;

    // Outer glow layers
    for (let layer = 4; layer >= 1; layer--) {
      const glowR = r * (1 + layer * 1.4);
      const glowAlpha = 0.025 * alpha / layer;
      const grad = ctx.createRadialGradient(CX, CY, 0, CX, CY, glowR);
      grad.addColorStop(0, `rgba(255, 240, 200, ${glowAlpha * 2})`);
      grad.addColorStop(0.5, `rgba(255, 220, 160, ${glowAlpha})`);
      grad.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(CX, CY, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Core
    const coreGrad = ctx.createRadialGradient(CX, CY, 0, CX, CY, r);
    coreGrad.addColorStop(0, `rgba(255, 255, 240, ${0.95 * alpha})`);
    coreGrad.addColorStop(0.4, `rgba(255, 240, 200, ${0.85 * alpha})`);
    coreGrad.addColorStop(0.8, `rgba(255, 210, 140, ${0.6 * alpha})`);
    coreGrad.addColorStop(1, `rgba(255, 180, 80, ${0.2 * alpha})`);
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(CX, CY, r, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ======================================================================
     4. SISTEMA PLANETARIO
     ====================================================================== */
  const PLANET_DATA = [
    {
      name: 'rosa',
      orbitFactor: 0.16,
      sizeFactor: 0.028,
      speed: 0.25,
      startAngle: 0,
      colors: { base: [220, 130, 170], highlight: [255, 180, 210], shadow: [140, 50, 90] },
      hasRing: false,
      atmosphere: [255, 190, 220]
    },
    {
      name: 'azul',
      orbitFactor: 0.24,
      sizeFactor: 0.034,
      speed: 0.18,
      startAngle: 1.3,
      colors: { base: [80, 150, 220], highlight: [140, 200, 255], shadow: [30, 60, 120] },
      hasRing: false,
      atmosphere: [120, 180, 255]
    },
    {
      name: 'dorado',
      orbitFactor: 0.31,
      sizeFactor: 0.025,
      speed: 0.14,
      startAngle: 2.8,
      colors: { base: [220, 180, 90], highlight: [255, 230, 150], shadow: [140, 100, 30] },
      hasRing: true,
      atmosphere: [255, 220, 140]
    },
    {
      name: 'violeta',
      orbitFactor: 0.37,
      sizeFactor: 0.031,
      speed: 0.11,
      startAngle: 4.2,
      colors: { base: [140, 80, 200], highlight: [190, 140, 255], shadow: [60, 20, 110] },
      hasRing: true,
      atmosphere: [170, 120, 240]
    },
    {
      name: 'carmesi',
      orbitFactor: 0.44,
      sizeFactor: 0.027,
      speed: 0.08,
      startAngle: 5.5,
      colors: { base: [200, 60, 80], highlight: [255, 120, 140], shadow: [100, 20, 30] },
      hasRing: false,
      atmosphere: [240, 100, 120]
    }
  ];

  // Live computed positions
  const planets = PLANET_DATA.map(function (d) {
    return {
      data: d,
      x: 0,
      y: 0,
      radius: 0,
      orbitA: 0,
      orbitB: 0,
      angle: d.startAngle,
      hovered: false,
      selected: false,
      glowIntensity: 0
    };
  });

  function sizePlanets() {
    const ref = Math.min(W, H);
    for (const p of planets) {
      p.radius = ref * p.data.sizeFactor;
      p.orbitA = W * p.data.orbitFactor * 0.95;
      p.orbitB = H * p.data.orbitFactor * 0.55;
    }
  }

  /* --- Draw orbits --- */
  function drawOrbits() {
    const alpha = 0.1 * introProgress;
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 0.6;
    for (const p of planets) {
      ctx.beginPath();
      ctx.ellipse(CX, CY, p.orbitA, p.orbitB, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  /* --- Draw a single planet --- */
  function drawPlanet(p) {
    const d = p.data;
    const alpha = introProgress;
    const r = p.radius * (p.hovered || p.selected ? 1.12 : 1);
    const x = p.x;
    const y = p.y;

    // Atmosphere glow
    const atm = d.atmosphere;
    const atmR = r * 2.4;
    const atmGrad = ctx.createRadialGradient(x, y, r * 0.8, x, y, atmR);
    const glowAlpha = (p.hovered || p.selected ? 0.18 : 0.08) * alpha;
    atmGrad.addColorStop(0, `rgba(${atm[0]}, ${atm[1]}, ${atm[2]}, ${glowAlpha})`);
    atmGrad.addColorStop(1, `rgba(${atm[0]}, ${atm[1]}, ${atm[2]}, 0)`);
    ctx.fillStyle = atmGrad;
    ctx.beginPath();
    ctx.arc(x, y, atmR, 0, Math.PI * 2);
    ctx.fill();

    // Ring (behind the planet — lower half)
    if (d.hasRing) {
      drawRing(x, y, r, d, alpha, false);
    }

    // Planet body sphere illusion
    const lightOffX = -r * 0.3;
    const lightOffY = -r * 0.3;
    const bodyGrad = ctx.createRadialGradient(
      x + lightOffX, y + lightOffY, r * 0.1,
      x, y, r
    );
    const c = d.colors;
    bodyGrad.addColorStop(0, `rgba(${c.highlight[0]}, ${c.highlight[1]}, ${c.highlight[2]}, ${alpha})`);
    bodyGrad.addColorStop(0.5, `rgba(${c.base[0]}, ${c.base[1]}, ${c.base[2]}, ${alpha})`);
    bodyGrad.addColorStop(1, `rgba(${c.shadow[0]}, ${c.shadow[1]}, ${c.shadow[2]}, ${alpha})`);

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Surface texture lines (subtle)
    ctx.save();
    ctx.globalAlpha = 0.08 * alpha;
    ctx.strokeStyle = `rgba(${c.highlight[0]}, ${c.highlight[1]}, ${c.highlight[2]}, 1)`;
    ctx.lineWidth = 0.6;
    for (let band = -3; band <= 3; band++) {
      const by = y + band * r * 0.22;
      const bw = Math.sqrt(Math.max(0, r * r - (band * r * 0.22) ** 2));
      if (bw > 2) {
        ctx.beginPath();
        ctx.ellipse(x, by, bw, bw * 0.08, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Specular highlight
    const specGrad = ctx.createRadialGradient(
      x + lightOffX * 0.6, y + lightOffY * 0.6, 0,
      x + lightOffX * 0.6, y + lightOffY * 0.6, r * 0.55
    );
    specGrad.addColorStop(0, `rgba(255, 255, 255, ${0.25 * alpha})`);
    specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Ring (in front — upper half)
    if (d.hasRing) {
      drawRing(x, y, r, d, alpha, true);
    }
  }

  function drawRing(x, y, r, d, alpha, front) {
    const c = d.colors;
    ctx.save();
    ctx.translate(x, y);

    const ringInner = r * 1.4;
    const ringOuter = r * 2.0;

    ctx.globalAlpha = (front ? 0.3 : 0.15) * alpha;
    ctx.strokeStyle = `rgba(${c.highlight[0]}, ${c.highlight[1]}, ${c.highlight[2]}, 0.7)`;
    ctx.lineWidth = ringOuter - ringInner;

    ctx.beginPath();
    if (front) {
      ctx.ellipse(0, 0, (ringInner + ringOuter) / 2, (ringInner + ringOuter) / 2 * 0.25, 0, Math.PI, Math.PI * 2);
    } else {
      ctx.ellipse(0, 0, (ringInner + ringOuter) / 2, (ringInner + ringOuter) / 2 * 0.25, 0, 0, Math.PI);
    }
    ctx.stroke();

    ctx.restore();
  }

  /* ======================================================================
     5. LÓGICA DE ACTUALIZACIÓN DE POSICIONES
     ====================================================================== */
  function updatePlanets(dt) {
    for (const p of planets) {
      if (!prefersReducedMotion) {
        p.angle += p.data.speed * dt;
        if (p.angle > Math.PI * 2) p.angle -= Math.PI * 2;
      }
      p.x = CX + Math.cos(p.angle) * p.orbitA;
      p.y = CY + Math.sin(p.angle) * p.orbitB;

      // Smooth glow interpolation
      const targetGlow = (p.hovered || p.selected) ? 1 : 0;
      p.glowIntensity += (targetGlow - p.glowIntensity) * 0.1;
    }
  }

  /* ======================================================================
     6. ETIQUETAS HTML POSICIONADAS SEGÚN LOS PLANETAS
     ====================================================================== */
  const labelElements = [];

  function setupLabels() {
    labelElements.length = 0;
    for (let i = 0; i < planets.length; i++) {
      const el = document.getElementById('label-planet-' + i);
      if (el) labelElements.push(el);
    }
  }

  function updateLabels() {
    for (let i = 0; i < planets.length; i++) {
      const p = planets[i];
      const el = labelElements[i];
      if (!el) continue;

      // Position the label above the planet, converted from canvas coords to CSS coords
      const cssX = p.x / dpr;
      const cssY = (p.y / dpr) - (p.radius / dpr) - 14;

      el.style.left = cssX + 'px';
      el.style.top = cssY + 'px';

      if (introProgress > 0.8) {
        el.classList.add('is-visible');
      }

      if (p.hovered || p.selected) {
        el.classList.add('is-highlighted');
      } else {
        el.classList.remove('is-highlighted');
      }
    }
  }

  /* ======================================================================
     7. INTERACCIÓN: MOUSE / TOUCH
     ====================================================================== */
  let pointerX = -1;
  let pointerY = -1;

  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * dpr,
      y: (clientY - rect.top) * dpr
    };
  }

  function hitTestPlanet(cx, cy) {
    // Test in reverse draw order (outermost planet first)
    for (let i = planets.length - 1; i >= 0; i--) {
      const p = planets[i];
      const dx = cx - p.x;
      const dy = cy - p.y;
      const hitR = p.radius * 2.2; // generous hit area
      if (dx * dx + dy * dy <= hitR * hitR) {
        return i;
      }
    }
    return -1;
  }

  function hitTestStar(cx, cy) {
    const dx = cx - CX;
    const dy = cy - CY;
    const hitR = centralStar.baseRadius * 3;
    return dx * dx + dy * dy <= hitR * hitR;
  }

  // Hover
  canvas.addEventListener('mousemove', function (e) {
    const c = getCanvasCoords(e.clientX, e.clientY);
    pointerX = c.x;
    pointerY = c.y;

    const hitIdx = hitTestPlanet(c.x, c.y);
    for (let i = 0; i < planets.length; i++) {
      planets[i].hovered = (i === hitIdx);
    }

    canvas.style.cursor = (hitIdx >= 0 || hitTestStar(c.x, c.y)) ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', function () {
    for (const p of planets) p.hovered = false;
    canvas.style.cursor = 'default';
  });

  // Click / Touch
  function handleInteraction(cx, cy) {
    // Test star first
    if (hitTestStar(cx, cy)) {
      openDedication();
      return;
    }

    const hitIdx = hitTestPlanet(cx, cy);
    if (hitIdx >= 0) {
      const p = planets[hitIdx];
      p.selected = !p.selected;
      // Deselect others
      for (let i = 0; i < planets.length; i++) {
        if (i !== hitIdx) planets[i].selected = false;
      }
    } else {
      for (const p of planets) p.selected = false;
    }
  }

  canvas.addEventListener('click', function (e) {
    const c = getCanvasCoords(e.clientX, e.clientY);
    handleInteraction(c.x, c.y);
  });

  canvas.addEventListener('touchstart', function (e) {
    if (e.touches.length === 1) {
      const c = getCanvasCoords(e.touches[0].clientX, e.touches[0].clientY);
      // Update hover state for touch
      const hitIdx = hitTestPlanet(c.x, c.y);
      for (let i = 0; i < planets.length; i++) {
        planets[i].hovered = (i === hitIdx);
      }
      handleInteraction(c.x, c.y);
    }
  }, { passive: true });

  // Also let label clicks toggle planet selection
  if (labelsLayer) {
    labelsLayer.addEventListener('click', function (e) {
      const label = e.target.closest('.planet-label');
      if (!label) return;
      const idx = parseInt(label.getAttribute('data-planet'), 10);
      if (isNaN(idx) || idx < 0 || idx >= planets.length) return;
      const p = planets[idx];
      p.selected = !p.selected;
      for (let i = 0; i < planets.length; i++) {
        if (i !== idx) planets[i].selected = false;
      }
    });
  }

  /* ======================================================================
     8. DEDICATORIA CENTRAL (estrella)
     ====================================================================== */
  function openDedication() {
    if (!centralDedication) return;
    centralDedication.classList.add('is-open');
    if (starHint) starHint.classList.add('is-hidden');
  }

  function closeDedication() {
    if (!centralDedication) return;
    centralDedication.classList.remove('is-open');
  }

  if (dedicationCloseBtn) {
    dedicationCloseBtn.addEventListener('click', closeDedication);
  }

  if (centralDedication) {
    centralDedication.addEventListener('click', function (e) {
      if (e.target === centralDedication) closeDedication();
    });
  }

  /* ======================================================================
     9. PARTÍCULAS ESPACIALES DE POLVO ESTELAR
     ====================================================================== */
  const DUST_COUNT = 60;
  const dustParticles = [];

  function createDust() {
    dustParticles.length = 0;
    for (let i = 0; i < DUST_COUNT; i++) {
      dustParticles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.2 + 0.4,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.1,
        alpha: Math.random() * 0.2 + 0.05,
        hue: Math.random() < 0.5 ? 270 : 220
      });
    }
  }

  function drawDust(dt) {
    for (const d of dustParticles) {
      if (!prefersReducedMotion) {
        d.x += d.vx;
        d.y += d.vy;
        // Wrap around
        if (d.x < 0) d.x = W;
        if (d.x > W) d.x = 0;
        if (d.y < 0) d.y = H;
        if (d.y > H) d.y = 0;
      }
      ctx.fillStyle = `hsla(${d.hue}, 50%, 75%, ${d.alpha * introProgress})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ======================================================================
     10. RESIZE
     ====================================================================== */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth * dpr;
    H = window.innerHeight * dpr;
    CX = W / 2;
    CY = H / 2;
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    sizeStar();
    sizePlanets();
    createStars();
    createDust();
  }

  window.addEventListener('resize', resize);
  resize();
  setupLabels();

  /* ======================================================================
     11. BUCLE PRINCIPAL DE RENDERIZADO
     ====================================================================== */
  function render(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dtMs = Math.min(timestamp - lastTimestamp, 50); // cap at 50ms
    lastTimestamp = timestamp;
    const dt = dtMs / 1000;
    elapsedTime += dt;

    // Intro progression (0 → 1 over ~2.5 seconds)
    if (introProgress < 1) {
      introProgress = Math.min(1, elapsedTime / 2.5);
    }

    // Clear
    ctx.clearRect(0, 0, W, H);

    // Background gradient
    const bgGrad = ctx.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * 0.7);
    bgGrad.addColorStop(0, '#0d0b1e');
    bgGrad.addColorStop(0.5, '#090818');
    bgGrad.addColorStop(1, '#05050e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Render layers
    drawNebulae(elapsedTime);
    drawStars(elapsedTime);
    drawDust(dt);
    drawOrbits();

    // Update planet positions
    updatePlanets(dt);

    // Sort planets by Y for depth ordering (back-to-front)
    const sortedPlanets = planets.slice().sort(function (a, b) { return a.y - b.y; });

    // Draw planets behind the star (y < CY)
    for (const p of sortedPlanets) {
      if (p.y < CY) drawPlanet(p);
    }

    drawCentralStar(elapsedTime);

    // Draw planets in front (y >= CY)
    for (const p of sortedPlanets) {
      if (p.y >= CY) drawPlanet(p);
    }

    // Update HTML labels
    updateLabels();

    animFrameId = requestAnimationFrame(render);
  }

  animFrameId = requestAnimationFrame(render);

  // Pause when hidden
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(animFrameId);
      lastTimestamp = 0;
    } else {
      lastTimestamp = 0;
      animFrameId = requestAnimationFrame(render);
    }
  });

  // Keyboard: Escape → back to calendar
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (centralDedication && centralDedication.classList.contains('is-open')) {
        closeDedication();
      } else {
        window.location.href = 'calendario.html';
      }
    }
  });

})();
