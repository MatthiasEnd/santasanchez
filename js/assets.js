// Watercolor sprite loader + festive iOS-hardened Web Audio API sound effects
window.LSX = window.LSX || {};

(function () {
  const SPRITES = {
    santa0: 'assets/sprites/new_santa_walk/santa_0.png',
    santa1: 'assets/sprites/new_santa_walk/santa_1.png',
    santa2: 'assets/sprites/new_santa_walk/santa_2.png',
    santa3: 'assets/sprites/new_santa_walk/santa_3.png',
    gift: 'assets/sprites/gift.png',
    chimneyClosed: 'assets/sprites/chimney_closed.png',
    chimneyOpen: 'assets/sprites/chimney_open.png',
    key: 'assets/sprites/key.png',
    gingerbread: 'assets/sprites/gingerbread.png',
    gluhwein: 'assets/sprites/gluhwein.png',
    switchRed: 'assets/sprites/switch_red.png',
    switchBlue: 'assets/sprites/switch_blue.png',
    pine: 'assets/sprites/pine.png',
    watchdog: 'assets/sprites/watchdog.png',
    house: 'assets/sprites/house.png',
    candycane: 'assets/sprites/candycane.png',
    tileRoofDark: 'assets/sprites/tile_roof_dark.png',
    tileBrickWall: 'assets/sprites/tile_brick_wall.png',
    tileIce: 'assets/sprites/tile_ice.png',
    tileCracked: 'assets/sprites/tile_cracked.png',
    santaFront: 'assets/sprites/santa_front.png',
    santaFront1: 'assets/sprites/santa_front_1.png',
    santaFront2: 'assets/sprites/santa_front_2.png',
    santaFront3: 'assets/sprites/santa_front_3.png',
  };

  const images = {};
  let readyPromise = null;
  let audioCtx = null;
  let masterNode = null;
  let noiseBuffer = null;
  let stepToggle = false;
  let audioUnlocked = false;
  let resumePending = 0;

  function setPlaybackSession() {
    try {
      if (navigator.audioSession && 'type' in navigator.audioSession) {
        navigator.audioSession.type = 'playback';
      }
    } catch (_) {}
  }
  setPlaybackSession();

  function loadAll() {
    if (readyPromise) return readyPromise;
    const tasks = Object.entries(SPRITES).map(([k, src]) =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          window.LSX.imagesLoaded = (window.LSX.imagesLoaded || 0) + 1; // Tells the engine to refresh its cached background
          resolve();
        };
        img.onerror = () => {
          console.warn('Failed to load sprite:', src);
          // Drawing a broken image throws and would freeze the game loop: use an empty stand-in
          images[k] = document.createElement('canvas');
          resolve();
        };
        img.src = src;
        images[k] = img;
      })
    );
    readyPromise = Promise.all(tasks);
    return readyPromise;
  }

  function getAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (audioCtx && audioCtx.state === 'closed') {
      audioCtx = null;
      masterNode = null;
      noiseBuffer = null;
      audioUnlocked = false;
    }
    if (!audioCtx) {
      audioCtx = new AC({ latencyHint: 'interactive' });
      audioCtx.onstatechange = () => {
        if (!audioCtx) return;
        if (audioCtx.state === 'running') {
          resumePending = 0;
          if (window.LSX.music && window.LSX.music.onResumed) window.LSX.music.onResumed();
        } else if (audioCtx.state === 'interrupted' || audioCtx.state === 'suspended') {
          audioUnlocked = false;
        }
      };
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.12;
      masterNode = audioCtx.createGain();
      masterNode.gain.value = 0.85;
      masterNode.connect(comp);
      comp.connect(audioCtx.destination);
    }
    setPlaybackSession();
    if (!noiseBuffer) {
      const len = Math.floor(audioCtx.sampleRate * 0.25);
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const d = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return audioCtx;
  }

  function safeResume(ctx, force) {
    if (!ctx || ctx.state === 'running') return;
    // Never let a stale pending resume block a real user gesture on iOS Safari!
    if (!force && resumePending && (Date.now() - resumePending) < 400) return;
    resumePending = Date.now();
    try {
      const p = ctx.resume();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          resumePending = 0;
          if (window.LSX.music && window.LSX.music.onResumed) window.LSX.music.onResumed();
        }).catch(() => { resumePending = 0; });
      } else {
        resumePending = 0;
      }
    } catch (_) {
      resumePending = 0;
    }
  }

  function unlockAudio(ev) {
    const isGesture = !ev || ev.isTrusted !== false;
    const ctx = getAudioCtx();
    if (!ctx) return;
    // Always attempt resume synchronously on a real gesture (fixes iPhone cold-start & 'interrupted' state)
    if (isGesture) safeResume(ctx, true);
    if (!audioUnlocked && isGesture) {
      try {
        // Triggering a 1-sample silent buffer synchronously INSIDE the gesture unlocks WebKit audio
        const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
        const src = ctx.createBufferSource();
        src.buffer = silent;
        src.connect(ctx.destination);
        src.start(0);
        if (ctx.state === 'running') audioUnlocked = true;
      } catch (_) {}
    }
  }

  // Capture phase so button handlers that call stopPropagation() never skip the unlock!
  ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach((ev) => {
    window.addEventListener(ev, unlockAudio, { passive: true, capture: true });
  });
  // On iPhone bfcache restore / app switcher return, mark audio for re-unlock on next real tap
  window.addEventListener('pageshow', () => {
    audioUnlocked = false;
    resumePending = 0;
    if (audioCtx && audioCtx.state === 'running' && window.LSX.music && window.LSX.music.onResumed) {
      window.LSX.music.onResumed();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      resumePending = 0;
      if (audioCtx && audioCtx.state === 'running' && window.LSX.music && window.LSX.music.onResumed) {
        window.LSX.music.onResumed();
      } else {
        audioUnlocked = false;
      }
    }
  });

  function playTone(ctx, type, f0, f1, start, dur, gainPeak) {
    const out = masterNode || ctx.destination;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, start);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(gainPeak, start + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(out);
    osc.onended = () => { try { osc.disconnect(); g.disconnect(); } catch (_) {} };
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  function playNoise(ctx, filterType, freq, q, start, dur, gainPeak) {
    if (!noiseBuffer) return;
    const out = masterNode || ctx.destination;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, start);
    flt.Q.setValueAtTime(q, start);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(gainPeak, start + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(out);
    src.onended = () => { try { src.disconnect(); flt.disconnect(); g.disconnect(); } catch (_) {} };
    src.start(start);
    src.stop(start + dur + 0.02);
  }

  function playSound(name) {
    if (!window.LSX.storage.get().sound) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state !== 'running') {
      safeResume(ctx);
      return;
    }
    const t = ctx.currentTime + 0.005;

    switch (name) {
      case 'step': {
        // Soft snowy crunch (~50 ms)
        stepToggle = !stepToggle;
        playNoise(ctx, 'bandpass', stepToggle ? 1550 : 1850, 1.8, t, 0.048, 0.085);
        playTone(ctx, 'triangle', stepToggle ? 130 : 145, 70, t, 0.04, 0.045);
        break;
      }
      case 'push': {
        // Paper gift box sliding on snow
        playNoise(ctx, 'lowpass', 650, 1.1, t, 0.11, 0.13);
        playTone(ctx, 'triangle', 120, 62, t, 0.09, 0.09);
        break;
      }
      case 'ice': {
        // Shimmering skate glide
        playNoise(ctx, 'highpass', 2600, 1.4, t, 0.14, 0.06);
        playTone(ctx, 'sine', 920, 1280, t, 0.13, 0.05);
        break;
      }
      case 'crack': {
        // Cracked snow breaking into gap
        playNoise(ctx, 'bandpass', 900, 2.2, t, 0.12, 0.15);
        playTone(ctx, 'triangle', 220, 75, t, 0.12, 0.12);
        break;
      }
      case 'cookie': {
        // Crisp gingerbread chime
        playNoise(ctx, 'highpass', 2600, 1.0, t, 0.03, 0.045);
        playTone(ctx, 'sine', 659.25, 659.25, t, 0.08, 0.11);
        playTone(ctx, 'sine', 987.77, 987.77, t + 0.05, 0.12, 0.1);
        break;
      }
      case 'gluhwein': {
        // Warm cozy gulp
        playTone(ctx, 'sine', 260, 520, t, 0.075, 0.12);
        playTone(ctx, 'sine', 310, 610, t + 0.08, 0.085, 0.11);
        break;
      }
      case 'key': {
        // Sleigh-bell golden chime!
        [784, 988, 1175, 1568].forEach((f, i) => {
          playTone(ctx, 'sine', f, f, t + i * 0.065, 0.24, 0.11);
        });
        playNoise(ctx, 'highpass', 5000, 1.0, t, 0.08, 0.035);
        break;
      }
      case 'switchOn':
        playTone(ctx, 'triangle', 420, 640, t, 0.06, 0.09);
        break;
      case 'switchOff':
        playTone(ctx, 'triangle', 420, 260, t, 0.06, 0.07);
        break;
      case 'doorOpen':
        playTone(ctx, 'sine', 320, 520, t, 0.11, 0.07);
        break;
      case 'doorClose':
        playTone(ctx, 'sine', 420, 240, t, 0.11, 0.06);
        break;
      case 'undo':
        playTone(ctx, 'triangle', 480, 320, t, 0.07, 0.08);
        break;
      case 'bark': {
        // Cute gruff double woof!
        playTone(ctx, 'sawtooth', 260, 130, t, 0.1, 0.11);
        playNoise(ctx, 'bandpass', 600, 1.8, t, 0.09, 0.1);
        playTone(ctx, 'sawtooth', 290, 140, t + 0.14, 0.12, 0.12);
        playNoise(ctx, 'bandpass', 650, 1.8, t + 0.14, 0.1, 0.1);
        break;
      }
      case 'zap': {
        playNoise(ctx, 'bandpass', 2000, 2.0, t, 0.14, 0.13);
        playTone(ctx, 'sawtooth', 360, 120, t, 0.28, 0.09);
        break;
      }
      case 'win': {
        // Festive Jingle-Bell triad fanfare!
        const notes = [
          [659.25, 0.0, 0.12],
          [659.25, 0.13, 0.12],
          [659.25, 0.26, 0.22],
          [783.99, 0.44, 0.13],
          [523.25, 0.57, 0.13],
          [587.33, 0.70, 0.13],
          [659.25, 0.83, 0.35],
        ];
        notes.forEach(([f, off, dur]) => {
          playTone(ctx, 'triangle', f, f, t + off, dur, 0.12);
          playTone(ctx, 'sine', f * 2, f * 2, t + off, dur * 0.8, 0.035);
        });
        break;
      }
      default:
        break;
    }
  }

  function vibrate(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
    } catch (_) {}
  }

  window.LSX.images = images;
  window.LSX.loadAssets = loadAll;
  window.LSX.playSound = playSound;
  window.LSX.unlockAudio = unlockAudio;
  window.LSX.getAudioContext = getAudioCtx;
  window.LSX.getAudioDestination = () => masterNode || (audioCtx && audioCtx.destination);
  window.LSX.vibrate = vibrate;
})();
