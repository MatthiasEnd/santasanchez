// Dual storybook music-box / celesta + harp background tracks (Public Domain):
//   - "menu": "Deck the Halls" (cheerful festive welcome theme)
//   - "game": "Greensleeves" (warm lantern-lit winter puzzle theme)
// Shares the iOS-hardened Web AudioContext from assets.js (works offline, on GitHub Pages, and on iOS Safari).
window.LSX = window.LSX || {};

(function () {
  const N = {
    E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50,
  };

  function compileTrack(bars, beatSec, beatsPerBar, loopFromBar) {
    const events = [];
    let loopStart = 0;
    let cursor = 0;
    bars.forEach(([chord, mel], barIdx) => {
      if (barIdx === loopFromBar) loopStart = cursor;
      chord.forEach((freq, i) => {
        if (freq) {
          events.push({ t: cursor + i * beatSec, freq, dur: beatSec * (i === 0 ? 2.4 : 1.5), kind: 'harp' });
        }
      });
      let mOff = 0;
      mel.forEach(([freq, beats]) => {
        if (freq) events.push({ t: cursor + mOff * beatSec, freq, dur: beats * beatSec * 1.1, kind: 'mel' });
        mOff += beats;
      });
      cursor += beatsPerBar * beatSec;
    });
    return { events, totalLen: cursor, loopStart, loopLen: cursor - loopStart };
  }

  // 1) "Greensleeves" - In-Game puzzle theme (A minor, 3/4 waltz)
  const GREENSLEEVES = compileTrack([
    // Pickup bar
    [[N.A3, N.E4, N.A4], [[null, 2], [N.A4, 1]]],
    // A section
    [[N.A3, N.E4, N.A4], [[N.C5, 2], [N.D5, 1]]],
    [[N.A3, N.E4, N.A4], [[N.E5, 1.5], [N.F5, 0.5], [N.E5, 1]]],
    [[N.G3, N.D4, N.G4], [[N.D5, 2], [N.B4, 1]]],
    [[N.G3, N.D4, N.G4], [[N.G4, 1.5], [N.A4, 0.5], [N.B4, 1]]],
    [[N.A3, N.E4, N.A4], [[N.C5, 2], [N.A4, 1]]],
    [[N.A3, N.E4, N.A4], [[N.A4, 1.5], [N.Gs4, 0.5], [N.A4, 1]]],
    [[N.E3, N.B3, N.E4], [[N.B4, 2], [N.Gs4, 1]]],
    [[N.E3, N.B3, N.E4], [[N.E4, 2], [N.A4, 1]]],
    // A' section
    [[N.A3, N.E4, N.A4], [[N.C5, 2], [N.D5, 1]]],
    [[N.A3, N.E4, N.A4], [[N.E5, 1.5], [N.F5, 0.5], [N.E5, 1]]],
    [[N.G3, N.D4, N.G4], [[N.D5, 2], [N.B4, 1]]],
    [[N.G3, N.D4, N.G4], [[N.G4, 1.5], [N.A4, 0.5], [N.B4, 1]]],
    [[N.A3, N.E4, N.A4], [[N.C5, 1.5], [N.B4, 0.5], [N.A4, 1]]],
    [[N.E3, N.B3, N.E4], [[N.Gs4, 1.5], [N.Fs4, 0.5], [N.Gs4, 1]]],
    [[N.A3, N.E4, N.A4], [[N.A4, 3]]],
    [[N.A3, N.E4, N.A4], [[null, 3]]],
    // B section (Chorus)
    [[N.C4, N.G4, N.C5], [[N.G5, 3]]],
    [[N.C4, N.G4, N.C5], [[N.G5, 1.5], [N.Fs5, 0.5], [N.E5, 1]]],
    [[N.G3, N.D4, N.G4], [[N.D5, 2], [N.B4, 1]]],
    [[N.G3, N.D4, N.G4], [[N.G4, 1.5], [N.A4, 0.5], [N.B4, 1]]],
    [[N.A3, N.E4, N.A4], [[N.C5, 2], [N.A4, 1]]],
    [[N.A3, N.E4, N.A4], [[N.A4, 1.5], [N.Gs4, 0.5], [N.A4, 1]]],
    [[N.E3, N.B3, N.E4], [[N.B4, 2], [N.Gs4, 1]]],
    [[N.E3, N.B3, N.E4], [[N.E4, 3]]],
    // B' section
    [[N.C4, N.G4, N.C5], [[N.G5, 3]]],
    [[N.C4, N.G4, N.C5], [[N.G5, 1.5], [N.Fs5, 0.5], [N.E5, 1]]],
    [[N.G3, N.D4, N.G4], [[N.D5, 2], [N.B4, 1]]],
    [[N.G3, N.D4, N.G4], [[N.G4, 1.5], [N.A4, 0.5], [N.B4, 1]]],
    [[N.A3, N.E4, N.A4], [[N.C5, 1.5], [N.B4, 0.5], [N.A4, 1]]],
    [[N.E3, N.B3, N.E4], [[N.Gs4, 1.5], [N.Fs4, 0.5], [N.Gs4, 1]]],
    [[N.A3, N.E4, N.A4], [[N.A4, 3]]],
    [[N.A3, N.E4, N.A4], [[null, 2], [N.A4, 1]]],
  ], 0.455, 3, 1);

  // 2) "Deck the Halls" - Main Menu & Submenus theme (C major, bright 4/4)
  const DECK_THE_HALLS = compileTrack([
    // Line 1
    [[N.C4, N.E4, N.G4, N.E4], [[N.G5, 1.5], [N.F5, 0.5], [N.E5, 1], [N.D5, 1]]],
    [[N.C4, N.G4, N.E4, N.G4], [[N.C5, 1], [N.D5, 1], [N.E5, 1], [N.C5, 1]]],
    [[N.G3, N.D4, N.G4, N.B3], [[N.D5, 0.5], [N.E5, 0.5], [N.F5, 0.5], [N.D5, 0.5], [N.E5, 1.5], [N.D5, 0.5]]],
    [[N.C4, N.G4, N.E4, null], [[N.C5, 1], [N.B4, 1], [N.C5, 2]]],
    // Line 2
    [[N.C4, N.E4, N.G4, N.E4], [[N.G5, 1.5], [N.F5, 0.5], [N.E5, 1], [N.D5, 1]]],
    [[N.C4, N.G4, N.E4, N.G4], [[N.C5, 1], [N.D5, 1], [N.E5, 1], [N.C5, 1]]],
    [[N.G3, N.D4, N.G4, N.B3], [[N.D5, 0.5], [N.E5, 0.5], [N.F5, 0.5], [N.D5, 0.5], [N.E5, 1.5], [N.D5, 0.5]]],
    [[N.C4, N.G4, N.E4, null], [[N.C5, 1], [N.B4, 1], [N.C5, 2]]],
    // Bridge
    [[N.G3, N.D4, N.G4, N.D4], [[N.D5, 1.5], [N.E5, 0.5], [N.F5, 1], [N.D5, 1]]],
    [[N.C4, N.E4, N.G4, N.D4], [[N.E5, 1.5], [N.F5, 0.5], [N.G5, 1], [N.D5, 1]]],
    [[N.G3, N.D4, N.G4, N.C4], [[N.E5, 0.5], [N.Fs5, 0.5], [N.G5, 1], [N.A5, 0.5], [N.B5, 0.5], [N.C6, 1]]],
    [[N.G3, N.D4, N.G4, null], [[N.B5, 1], [N.A5, 1], [N.G5, 2]]],
    // Line 3
    [[N.C4, N.E4, N.G4, N.E4], [[N.G5, 1.5], [N.F5, 0.5], [N.E5, 1], [N.D5, 1]]],
    [[N.C4, N.G4, N.E4, N.G4], [[N.C5, 1], [N.D5, 1], [N.E5, 1], [N.C5, 1]]],
    [[N.F3, N.C4, N.F4, N.G3], [[N.A5, 0.5], [N.A5, 0.5], [N.A5, 0.5], [N.A5, 0.5], [N.G5, 1.5], [N.F5, 0.5]]],
    [[N.C4, N.G4, N.E4, null], [[N.E5, 1], [N.D5, 1], [N.C5, 2]]],
  ], 0.37, 4, 0);

  const TRACKS = {
    menu: DECK_THE_HALLS,
    game: GREENSLEEVES,
  };

  const LOOKAHEAD = 0.24;
  const SLICE = 0.12;
  const TICK_MS = 45;

  let timer = null;
  let currentTrackName = null; // 'menu' | 'game' | null
  let musicGain = null;
  let musicFilter = null;
  let startTime = 0;
  let scheduledUpTo = 0;
  let trackPos = 0;
  let tipsyLevel = 0; // 0 = sober, 0.25..1 = mulled wine muffled + slightly slower!
  let activeNodes = [];
  let gestureUnlocked = false;

  function ensureMusicGain(ctx) {
    const dest = window.LSX.getAudioDestination ? window.LSX.getAudioDestination() : ctx.destination;
    if (!musicGain || musicGain.context !== ctx || !musicFilter || musicFilter.context !== ctx) {
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.0001;
      musicFilter = ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = 16000;
      musicFilter.Q.value = 0.7;
      musicGain.connect(musicFilter);
      musicFilter.connect(dest);
    }
    return musicGain;
  }

  function applyTipsyFilter(ctx) {
    if (!musicFilter || !ctx) return;
    const t = currentTrackName === 'game' ? tipsyLevel : 0;
    // Exponential feel: 16000 Hz clear -> ~1600 Hz @ 0.5 -> ~560 Hz muffled @ 1.0
    const cutoff = 16000 * Math.pow(560 / 16000, t);
    const q = 0.7 + t * 0.65;
    const now = ctx.currentTime;
    musicFilter.frequency.setTargetAtTime(cutoff, now, 0.22);
    musicFilter.Q.setTargetAtTime(q, now, 0.22);
  }

  function setTipsy(level) {
    const clamped = Math.max(0, Math.min(1, Number(level) || 0));
    tipsyLevel = clamped;
    const ctx = window.LSX.getAudioContext ? window.LSX.getAudioContext() : null;
    if (ctx && musicFilter) applyTipsyFilter(ctx);
  }

  function trackNode(node, endAt) {
    activeNodes.push(node);
    node.onended = () => {
      const idx = activeNodes.indexOf(node);
      if (idx !== -1) activeNodes.splice(idx, 1);
    };
    node.stop(endAt);
  }

  function killActiveNodes() {
    const nodes = activeNodes;
    activeNodes = [];
    for (let i = 0; i < nodes.length; i++) {
      try { nodes[i].stop(); } catch (_) {}
      try { nodes[i].disconnect(); } catch (_) {}
    }
  }

  function playCelesta(ctx, out, freq, when, dur) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    const g2 = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, when);
    osc2.frequency.setValueAtTime(freq * 2, when);

    const end = when + Math.max(0.24, dur + 0.3);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.2, when + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    g2.gain.setValueAtTime(0.0001, when);
    g2.gain.linearRampToValueAtTime(0.05, when + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(0.42, dur * 0.72 + 0.14));

    osc1.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(out);

    osc1.start(when);
    osc2.start(when);
    trackNode(osc1, end + 0.02);
    trackNode(osc2, end + 0.02);
  }

  function playHarp(ctx, out, freq, when, dur) {
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, when);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(1080, when);
    flt.frequency.exponentialRampToValueAtTime(420, when + dur);

    const end = when + dur + 0.1;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.075, when + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(flt);
    flt.connect(g);
    g.connect(out);

    osc.start(when);
    trackNode(osc, end + 0.02);
  }

  function tick() {
    if (!currentTrackName || !gestureUnlocked) return;
    if (document.hidden || !window.LSX.storage.get().sound) return;
    const tr = TRACKS[currentTrackName];
    if (!tr) return;

    const ctx = window.LSX.getAudioContext ? window.LSX.getAudioContext() : null;
    if (!ctx) return;
    if (ctx.state !== 'running') {
      return;
    }

    const out = ensureMusicGain(ctx);
    const now = ctx.currentTime;
    const windowEnd = now + LOOKAHEAD;

    // Ensure gain is immediately at target volume when playing (no sluggish fade-in on start)
    const targetVol = currentTrackName === 'menu' ? 0.72 : 0.68;
    if (out.gain.value < targetVol * 0.85) {
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(targetVol, now);
    }

    if (scheduledUpTo < now - 0.1 || scheduledUpTo === 0) {
      startTime = now + 0.01;
      scheduledUpTo = startTime;
      trackPos = 0;
    }

    const t = currentTrackName === 'game' ? tipsyLevel : 0;
    const tempoScale = 1 - t * 0.14; // 1.0 normal -> 0.86 minimally slower at 4 mugs
    const durScale = 1 / tempoScale;
    const detuneCents = t > 0.05 ? Math.sin(now * 1.4) * 14 * t : 0;

    const tipsyFreq = (baseFreq, kind) => {
      let cents = detuneCents;
      // Occasionally hit a goofy slightly-off note on the melody when tipsy!
      if (kind === 'mel' && t > 0.2 && Math.random() < (0.06 + 0.16 * t)) {
        const slip = Math.random() < 0.5 ? -1 : 1;
        cents += slip * (55 + Math.random() * 55) * t;
      }
      return cents ? baseFreq * Math.pow(2, cents / 1200) : baseFreq;
    };

    while (scheduledUpTo < windowEnd) {
      const sliceStart = scheduledUpTo;
      const sliceEnd = sliceStart + SLICE;
      const e0 = trackPos;
      const e1 = e0 + SLICE * tempoScale;

      if (e0 < tr.totalLen) {
        for (let i = 0; i < tr.events.length; i++) {
          const ev = tr.events[i];
          if (ev.t >= e0 && ev.t < e1) {
            const evTime = sliceStart + (ev.t - e0) * durScale;
            const freq = tipsyFreq(ev.freq, ev.kind);
            if (ev.kind === 'mel') playCelesta(ctx, out, freq, evTime, ev.dur * durScale);
            else playHarp(ctx, out, freq, evTime, ev.dur * durScale);
          }
        }
      } else {
        const r0 = (e0 - tr.totalLen) % tr.loopLen;
        const r1 = (e1 - tr.totalLen) % tr.loopLen;
        for (let i = 0; i < tr.events.length; i++) {
          const ev = tr.events[i];
          if (ev.t < tr.loopStart) continue;
          const pos = ev.t - tr.loopStart;
          const inWindow = r1 >= r0 ? (pos >= r0 && pos < r1) : (pos >= r0 || pos < r1);
          if (inWindow) {
            const delta = pos >= r0 ? (pos - r0) : (tr.loopLen - r0 + pos);
            const evTime = sliceStart + delta * durScale;
            const freq = tipsyFreq(ev.freq, ev.kind);
            if (ev.kind === 'mel') playCelesta(ctx, out, freq, evTime, ev.dur * durScale);
            else playHarp(ctx, out, freq, evTime, ev.dur * durScale);
          }
        }
      }
      trackPos = e1;
      scheduledUpTo = sliceEnd;
    }
  }

  function setTargetGain(val) {
    const ctx = window.LSX.getAudioContext ? window.LSX.getAudioContext() : null;
    if (!ctx) return;
    const out = ensureMusicGain(ctx);
    const now = ctx.currentTime;
    out.gain.cancelScheduledValues(now);
    out.gain.setTargetAtTime(val, now, 0.14);
  }

  function isActive() {
    return Boolean(gestureUnlocked && window.LSX.storage.get().sound && currentTrackName);
  }

  function notifyUi() {
    if (window.LSX.onAudioUiSync) window.LSX.onAudioUiSync();
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    killActiveNodes();
    setTargetGain(0.0001);
    notifyUi();
  }

  function setTrack(name) {
    const target = TRACKS[name] ? name : null;
    if (target === currentTrackName && timer && window.LSX.storage.get().sound) return;
    currentTrackName = target;
    killActiveNodes();
    if (!target || !window.LSX.storage.get().sound || !gestureUnlocked || document.hidden) {
      if (timer) { clearInterval(timer); timer = null; }
      setTargetGain(0.0001);
      return;
    }
    const ctx = window.LSX.getAudioContext ? window.LSX.getAudioContext() : null;
    if (!ctx) return;
    startTime = ctx.currentTime + 0.01;
    scheduledUpTo = startTime;
    trackPos = 0;
    if (!timer) timer = setInterval(tick, TICK_MS);
    applyTipsyFilter(ctx);
    setTargetGain(target === 'menu' ? 0.72 : 0.68);
    tick();
  }

  function onResumed() {
    if (currentTrackName && window.LSX.storage.get().sound && !document.hidden) {
      if (!timer) timer = setInterval(tick, TICK_MS);
      tick();
      notifyUi();
    }
  }

  function start(trackName) {
    gestureUnlocked = true;
    setTrack(trackName || currentTrackName || 'menu');
    notifyUi();
  }

  function sync() {
    if (!window.LSX.storage.get().sound || document.hidden) {
      stop();
    } else if (gestureUnlocked && currentTrackName) {
      const ctx = window.LSX.getAudioContext ? window.LSX.getAudioContext() : null;
      if (!ctx) return;
      startTime = ctx.currentTime + 0.08;
      scheduledUpTo = startTime;
      if (!timer) timer = setInterval(tick, TICK_MS);
      setTargetGain(currentTrackName === 'menu' ? 0.72 : 0.68);
      tick();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else sync();
  });

  window.LSX.music = { start, stop, setTrack, sync, onResumed, setTipsy, isActive };
})();
