/**
 * PROYECTO: 15 DÍAS PARA DANNY ♡ — DÍA 15: FELIZ CUMPLEAÑOS, DANNY (21 AÑOS)
 * Ruta: js/dia-15.js
 * Funcionalidad:
 *   - Celebración visual en Canvas 2D: confeti delicado, globos flotantes, corazones, pétalos de rosa y destellos.
 *   - Transición suave desde la bienvenida de cumpleaños hacia las 4 secciones.
 *   - Aparición progresiva de secciones al desplazarse (IntersectionObserver).
 *   - Adaptación automática a móvil y respeto a prefers-reduced-motion.
 */

(function () {
  'use strict';

  var canvas = document.getElementById('bday-celebration-canvas');
  var introScreen = document.getElementById('bday-intro-screen');
  var btnStart = document.getElementById('btn-start-celebration');
  var mainWrapper = document.getElementById('bday-main-wrapper');
  var revealSections = document.querySelectorAll('.bday-reveal');

  var btnSecret = document.getElementById('btn-secret-dedication');
  var secretBtnLabel = document.getElementById('secret-btn-label');
  var secretPanel = document.getElementById('secret-dedication-panel');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
     1. CANVAS DE CELEBRACIÓN ROMÁNTICA (GLOBOS, CONFETI, CORAZONES, PÉTALOS)
     ====================================================================== */
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var W = 0;
    var H = 0;
    var animId = null;

    var confetti = [];
    var balloons = [];
    var hearts = [];
    var petals = [];

    var CONFETTI_COLORS = ['#fbd4e2', '#e379a1', '#b48cd9', '#e7be6b', '#ffffff'];
    var BALLOON_COLORS = [
      'rgba(227, 121, 161, 0.36)',
      'rgba(180, 140, 217, 0.34)',
      'rgba(251, 212, 226, 0.42)',
      'rgba(231, 190, 107, 0.30)'
    ];

    function initParticles() {
      confetti = [];
      balloons = [];
      hearts = [];
      petals = [];

      var isMobile = W < 600;
      var confettiCount = prefersReducedMotion ? 0 : (isMobile ? 20 : 38);
      var balloonCount = prefersReducedMotion ? 4 : (isMobile ? 5 : 9);
      var heartCount = prefersReducedMotion ? 0 : (isMobile ? 6 : 12);
      var petalCount = prefersReducedMotion ? 0 : (isMobile ? 10 : 18);

      for (var c = 0; c < confettiCount; c++) {
        confetti.push({
          x: Math.random() * W,
          y: Math.random() * H,
          w: 5 + Math.random() * 5,
          h: 3 + Math.random() * 4,
          vy: 0.55 + Math.random() * 0.75,
          vx: (Math.random() - 0.5) * 0.4,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.04,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          alpha: 0.45 + Math.random() * 0.35
        });
      }

      for (var b = 0; b < balloonCount; b++) {
        balloons.push({
          x: Math.random() * W,
          y: Math.random() * H,
          rx: 14 + Math.random() * 10,
          ry: 18 + Math.random() * 12,
          vy: -(0.3 + Math.random() * 0.35),
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.012 + Math.random() * 0.01,
          color: BALLOON_COLORS[b % BALLOON_COLORS.length]
        });
      }

      for (var h = 0; h < heartCount; h++) {
        hearts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          size: 7 + Math.random() * 6,
          vy: -(0.28 + Math.random() * 0.32),
          alpha: 0.25 + Math.random() * 0.3,
          swayPhase: Math.random() * Math.PI * 2
        });
      }

      for (var p = 0; p < petalCount; p++) {
        petals.push({
          x: Math.random() * W,
          y: Math.random() * H,
          size: 5 + Math.random() * 4,
          vy: 0.45 + Math.random() * 0.55,
          vx: 0.15 + Math.random() * 0.35,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.025,
          swayPhase: Math.random() * Math.PI * 2
        });
      }
    }

    function resizeCanvas() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
      initParticles();
    }

    function drawHeart(x, y, size, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#e379a1';
      ctx.beginPath();
      var s = size * 0.5;
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.6, 0, s * 1.25);
      ctx.bezierCurveTo(s * 1.1, s * 0.6, s, -s * 0.4, 0, s * 0.4);
      ctx.fill();
      ctx.restore();
    }

    function drawBalloon(b) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brillo sutil del globo
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.beginPath();
      ctx.ellipse(-b.rx * 0.32, -b.ry * 0.32, b.rx * 0.2, b.ry * 0.25, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Hilo delicado
      ctx.strokeStyle = 'rgba(156, 56, 96, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, b.ry);
      ctx.quadraticCurveTo(4, b.ry + 14, -2, b.ry + 28);
      ctx.stroke();
      ctx.restore();
    }

    function renderFrame() {
      ctx.clearRect(0, 0, W, H);

      // Globos ascendiendo suavemente
      for (var b = 0; b < balloons.length; b++) {
        var bl = balloons[b];
        if (!prefersReducedMotion) {
          bl.swayPhase += bl.swaySpeed;
          bl.x += Math.sin(bl.swayPhase) * 0.28;
          bl.y += bl.vy;
          if (bl.y < -60) {
            bl.y = H + 50;
            bl.x = Math.random() * W;
          }
        }
        drawBalloon(bl);
      }

      // Confeti delicado
      for (var c = 0; c < confetti.length; c++) {
        var cf = confetti[c];
        cf.x += cf.vx;
        cf.y += cf.vy;
        cf.rot += cf.vRot;
        if (cf.y > H + 15) {
          cf.y = -15;
          cf.x = Math.random() * W;
        }
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.globalAlpha = cf.alpha;
        ctx.fillStyle = cf.color;
        ctx.fillRect(-cf.w * 0.5, -cf.h * 0.5, cf.w, cf.h);
        ctx.restore();
      }

      // Pétalos de rosa cayendo
      for (var p = 0; p < petals.length; p++) {
        var pt = petals[p];
        pt.swayPhase += 0.02;
        pt.x += pt.vx + Math.sin(pt.swayPhase) * 0.45;
        pt.y += pt.vy;
        pt.rot += pt.vRot;
        if (pt.y > H + 20 || pt.x > W + 20) {
          pt.y = -15;
          pt.x = Math.random() * W;
        }
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = '#e379a1';
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size * 0.7, pt.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Corazones flotantes
      for (var h = 0; h < hearts.length; h++) {
        var hr = hearts[h];
        hr.swayPhase += 0.018;
        hr.x += Math.sin(hr.swayPhase) * 0.3;
        hr.y += hr.vy;
        if (hr.y < -20) {
          hr.y = H + 20;
          hr.x = Math.random() * W;
        }
        drawHeart(hr.x, hr.y, hr.size, hr.alpha);
      }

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
     2. TRANSICIÓN DE BIENVENIDA Y REVELADO PROGRESIVO DE SECCIONES
     ====================================================================== */
  function setupScrollReveals() {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      for (var i = 0; i < revealSections.length; i++) {
        revealSections[i].classList.add('is-visible');
      }
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-visible');
          observer.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.12 });

    for (var j = 0; j < revealSections.length; j++) {
      observer.observe(revealSections[j]);
    }
  }

  if (btnStart && introScreen && mainWrapper) {
    btnStart.addEventListener('click', function () {
      startBirthdayMusic();
      introScreen.classList.add('is-leaving');
      setTimeout(function () {
        introScreen.hidden = true;
        mainWrapper.hidden = false;
        setupScrollReveals();
        if (revealSections[0]) {
          revealSections[0].classList.add('is-visible');
        }
      }, prefersReducedMotion ? 20 : 620);
    });
  }

  if (btnSecret && secretPanel) {
    btnSecret.addEventListener('click', function () {
      var isOpen = secretPanel.classList.toggle('is-open');
      btnSecret.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      secretPanel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      if (secretBtnLabel) {
        secretBtnLabel.textContent = isOpen ? 'Ocultar dedicatoria' : 'Presione aquí';
      }
    });
  }

  /* ======================================================================
     3. MÚSICA INSTRUMENTAL DELICADA DE CUMPLEAÑOS (PIANO + CAMPANITAS)
     ====================================================================== */
  var btnMusic = document.getElementById('btn-bday-music');
  var musicIcon = document.getElementById('bday-music-icon');
  var musicLabel = document.getElementById('bday-music-label');
  var musicVolume = document.getElementById('bday-music-volume');

  var audioCtx = null;
  var masterGain = null;
  var isMusicPlaying = false;
  var schedulerId = null;
  var currentStep = 0;

  // Frecuencias en Hz (F Mayor cálido, tempo tranquilo)
  var N = {
    C3: 130.81, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, C4: 261.63,
    D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46
  };

  // Melodía tradicional de "Happy Birthday" con acompañamiento suave de piano
  // [notaMelodía, duraciónEnBeats, notaAcorde1, notaAcorde2, campanita]
  var BEAT_SEC = 0.68; // ~88 BPM tranquilo y emotivo
  var SCORE = [
    [N.C4, 0.75, null, null, false],
    [N.C4, 0.25, null, null, false],
    [N.D4, 1.0,  N.F3, N.A3, false],
    [N.C4, 1.0,  N.C4, null, false],
    [N.F4, 1.0,  N.A3, null, true],
    [N.E4, 2.0,  N.C3, N.G3, false],

    [N.C4, 0.75, null, null, false],
    [N.C4, 0.25, null, null, false],
    [N.D4, 1.0,  N.C3, N.G3, false],
    [N.C4, 1.0,  N.Bb3, null, false],
    [N.G4, 1.0,  N.G3, null, true],
    [N.F4, 2.0,  N.F3, N.A3, false],

    [N.C4, 0.75, null, null, false],
    [N.C4, 0.25, null, null, false],
    [N.C5, 1.0,  N.F3, N.A3, true],
    [N.A4, 1.0,  N.C4, null, false],
    [N.F4, 1.0,  N.A3, null, false],
    [N.E4, 1.0,  N.Bb3, N.D4, false],
    [N.D4, 2.0,  N.F3, null, false],

    [N.Bb4, 0.75, null, null, false],
    [N.Bb4, 0.25, null, null, false],
    [N.A4, 1.0,  N.F3, N.C4, true],
    [N.F4, 1.0,  N.A3, null, false],
    [N.G4, 1.0,  N.C3, N.Bb3, false],
    [N.F4, 2.5,  N.F3, N.C4, true]
  ];

  function playPianoTone(freq, when, dur, gainPeak, isChime) {
    if (!audioCtx || !masterGain || !freq) return;

    var osc = audioCtx.createOscillator();
    var oscHarm = audioCtx.createOscillator();
    var filter = audioCtx.createBiquadFilter();
    var noteGain = audioCtx.createGain();

    osc.type = isChime ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(isChime ? freq * 2 : freq, when);

    oscHarm.type = 'sine';
    oscHarm.frequency.setValueAtTime(isChime ? freq * 4 : freq * 2, when);

    var harmGain = audioCtx.createGain();
    harmGain.gain.setValueAtTime(isChime ? 0.12 : 0.22, when);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isChime ? 3400 : 1750, when);

    noteGain.gain.setValueAtTime(0.0001, when);
    noteGain.gain.linearRampToValueAtTime(gainPeak, when + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, when + dur * (isChime ? 1.4 : 1.15));

    osc.connect(filter);
    oscHarm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(when);
    oscHarm.start(when);
    osc.stop(when + dur * 1.5 + 0.05);
    oscHarm.stop(when + dur * 1.5 + 0.05);
  }

  function scheduleNextStep() {
    if (!isMusicPlaying || !audioCtx) return;

    var step = SCORE[currentStep % SCORE.length];
    var freq = step[0];
    var beats = step[1];
    var chord1 = step[2];
    var chord2 = step[3];
    var hasChime = step[4];
    var durSec = beats * BEAT_SEC;
    var now = audioCtx.currentTime + 0.04;

    playPianoTone(freq, now, durSec, 0.22, false);
    if (chord1) playPianoTone(chord1, now, durSec * 1.25, 0.10, false);
    if (chord2) playPianoTone(chord2, now + 0.04, durSec * 1.15, 0.08, false);
    if (hasChime) playPianoTone(freq, now + 0.02, durSec * 1.3, 0.055, true);

    currentStep = (currentStep + 1) % SCORE.length;
    schedulerId = setTimeout(scheduleNextStep, durSec * 1000);
  }

  function startBirthdayMusic() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      var initialVol = musicVolume ? parseFloat(musicVolume.value) : 0.32;
      masterGain.gain.setValueAtTime(initialVol * 0.55, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    } else if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    isMusicPlaying = true;
    if (btnMusic) {
      btnMusic.classList.add('is-playing');
      btnMusic.setAttribute('aria-pressed', 'true');
    }
    if (musicIcon) musicIcon.textContent = '⏸';
    if (musicLabel) musicLabel.textContent = 'Feliz cumpleaños ♡';
    scheduleNextStep();
  }

  function stopBirthdayMusic() {
    isMusicPlaying = false;
    if (schedulerId) {
      clearTimeout(schedulerId);
      schedulerId = null;
    }
    if (audioCtx && audioCtx.state === 'running') {
      audioCtx.suspend();
    }
    if (btnMusic) {
      btnMusic.classList.remove('is-playing');
      btnMusic.setAttribute('aria-pressed', 'false');
    }
    if (musicIcon) musicIcon.textContent = '🎵';
    if (musicLabel) musicLabel.textContent = 'Feliz cumpleaños ♡';
  }

  if (btnMusic) {
    btnMusic.addEventListener('click', function () {
      if (isMusicPlaying) {
        stopBirthdayMusic();
      } else {
        startBirthdayMusic();
      }
    });
  }

  if (musicVolume) {
    musicVolume.addEventListener('input', function () {
      var val = parseFloat(musicVolume.value);
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(val * 0.55, audioCtx.currentTime, 0.03);
      }
    });
  }

  // Detener la música si regresa al calendario o sale de la página
  window.addEventListener('pagehide', stopBirthdayMusic);
  var backLinks = document.querySelectorAll('a[href="calendario.html"]');
  for (var b = 0; b < backLinks.length; b++) {
    backLinks[b].addEventListener('click', stopBirthdayMusic);
  }

  // Transición suave hacia la página final
  var btnGoFinal = document.getElementById('btn-go-final');
  if (btnGoFinal) {
    btnGoFinal.addEventListener('click', function (e) {
      e.preventDefault();
      stopBirthdayMusic();
      if (prefersReducedMotion) {
        window.location.href = 'final.html';
        return;
      }
      document.body.classList.add('is-leaving-to-final');
      setTimeout(function () {
        window.location.href = 'final.html';
      }, 420);
    });
  }
})();
