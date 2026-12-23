// Lucky Sanchez: Christmas Special (v2.0) - Watercolor Top-Down Puzzle Engine
// 14x9 grid @ 64px = 896x576 canvas, smooth tweening, Tap-to-Walk (BFS), ice sliding,
// cracked snow, fairy-light warning lasers, patrolling watchdogs, lantern light & snowstorm!
window.LSX = window.LSX || {};

(function () {
  const TILE = 64;
  const COLS = 14;
  const ROWS = 9;
  const W = COLS * TILE; // 896
  const H = ROWS * TILE; // 576

  const STEP_MS = 350;      // Slow & precise for holding finger / manual steering
  const AUTO_STEP_MS = 190; // Fast & snappy for tap-to-walk auto pathing
  const ICE_STEP_MS = 105;
  const DOG_SPEED_PX = 96;      // Smooth continuous px/sec patrol until turning point!
  const DOG_TURN_PAUSE_MS = 140;
  const LASER_CYCLE_MS = 2800;  // 0..1200 off, 1200..1650 warn, 1650..2800 on

  const DIRS = {
    right: { dx: 1, dy: 0, angle: 0 },
    down: { dx: 0, dy: 1, angle: Math.PI / 2 },
    left: { dx: -1, dy: 0, angle: Math.PI },
    up: { dx: 0, dy: -1, angle: -Math.PI / 2 },
  };

  const MAX_DT_MS = 120;        // Longest real-time gap we catch up on (below ~8 fps the game slows down instead)
  const SUBSTEP_MS = 34;        // Simulation slice, so slow devices stay at real-time speed without big jumps

  // --- Adaptive resolution (keeps old tablets smooth, good devices stay crisp) ---
  const SANTA_FRAMES = ['santa0', 'santa1', 'santa2', 'santa3'];
  const DPR_TIERS = [2, 1.5, 1, 0.75];
  const DPR_KEY = 'lucky_sanchez_xmas_dpr';
  const DPR_KEEP_MS = 7 * 24 * 3600 * 1000;
  const SLOW_FRAME_MS = 24;     // Average frame interval above this (~42 fps) counts as slow
  const MEASURE_FRAMES = 45;
  const MAX_BG_PIXELS = 9e6;    // Upper bound for the cached background canvas

  // ctx.roundRect only exists since Chrome 99 / Safari 16: older tablets would crash without this
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const rr = Math.min(r || 0, w / 2, h / 2);
      this.moveTo(x + rr, y);
      this.arcTo(x + w, y, x + w, y + h, rr);
      this.arcTo(x + w, y + h, x, y + h, rr);
      this.arcTo(x, y + h, x, y, rr);
      this.arcTo(x, y, x + w, y, rr);
      this.closePath();
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }

  // Pre-rendered radial glow: scaling a small sprite is far cheaper than a fresh gradient every frame
  function makeGlowSprite(innerRatio, stops) {
    const c = makeCanvas(128, 128);
    const cx = c.getContext('2d');
    const g = cx.createRadialGradient(64, 64, 64 * innerRatio, 64, 64, 64);
    for (const [o, col] of stops) g.addColorStop(o, col);
    cx.fillStyle = g;
    cx.fillRect(0, 0, 128, 128);
    return c;
  }

  function isReady(img) {
    return Boolean(img && (img.naturalWidth === undefined ? img.width : img.complete && img.naturalWidth));
  }

  function dogAngle(dog) {
    if (dog.axis === 'h') return dog.dir > 0 ? 0 : Math.PI;
    return dog.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  }

  function easeOutQuad(t) {
    return 1 - (1 - t) * (1 - t);
  }

  class ChristmasEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.callbacks = callbacks || {};
      this.running = false;
      this.paused = false;
      this.rafId = null;
      this.lastTime = 0;
      this.levelId = 0;
      this.rawHeld = { up: false, down: false, left: false, right: false };
      this.inputQueue = [];
      this.walkPath = [];
      this.tapMarker = null;
      this.state = null;
      this.snow = new window.LSX.WatercolorSnow(W, H, 105);
      this.lightCanvas = document.createElement('canvas');
      this.lightCtx = this.lightCanvas.getContext('2d');
      this.bgCanvas = null;        // Cached static level (floor, walls, switches, doors, house, inner pines)
      this.bgScale = 1;
      this.bgHash = null;
      this.edgePines = [];         // Pines that can overlap moving things: drawn on top every frame
      this.spriteScale = 0;
      this.spriteCache = new Map();
      this.laserCache = null;
      this.glows = {
        halo: makeGlowSprite(6 / 128, [[0, 'rgba(255, 224, 130, 0.50)'], [0.5, 'rgba(251, 191, 36, 0.18)'], [1, 'rgba(251, 191, 36, 0)']]),
        haloTipsy: makeGlowSprite(6 / 100, [[0, 'rgba(255, 204, 110, 0.58)'], [0.5, 'rgba(251, 191, 36, 0.18)'], [1, 'rgba(251, 191, 36, 0)']]),
        red: makeGlowSprite(12 / 38, [[0, 'rgba(255, 214, 153, 0.75)'], [0.55, 'rgba(232, 93, 74, 0.42)'], [1, 'rgba(232, 93, 74, 0)']]),
        blue: makeGlowSprite(12 / 38, [[0, 'rgba(219, 244, 255, 0.75)'], [0.55, 'rgba(72, 168, 232, 0.42)'], [1, 'rgba(72, 168, 232, 0)']]),
      };
      this.initAdaptiveResolution();
      this.blueCandyCanvas = null;
      this.snowOnCache = true;
      this.particles = [];
      this.dpr = 1;
      this.cssW = W;
      this.cssH = H;
      this.viewScale = 1;
      this.camX = 0;
      this.camY = 0;
      this.lastRectCheck = 0;
      this.setupHiDpi();
    }

    // --- Adaptive resolution ---
    initAdaptiveResolution() {
      this.maxDpr = DPR_TIERS[0];
      this.perf = { sum: 0, n: 0, slow: 0, skipUntil: 0, base: null, startDpr: 0, steps: 0, locked: false };
      try {
        const saved = JSON.parse(localStorage.getItem(DPR_KEY));
        if (saved && DPR_TIERS.includes(saved.dpr) && Date.now() - saved.at < DPR_KEEP_MS) this.maxDpr = saved.dpr;
        else if (navigator.deviceMemory && navigator.deviceMemory <= 2) this.maxDpr = 1;
      } catch (_) {}
      this.applySnowDensity();
    }

    applySnowDensity() {
      if (this.snow) this.snow.density = this.maxDpr < 1 ? 0.4 : this.maxDpr <= 1 && (window.devicePixelRatio || 1) > 1 ? 0.6 : 1;
    }

    setMaxDpr(dpr) {
      this.maxDpr = dpr;
      this.applySnowDensity();
      try { localStorage.setItem(DPR_KEY, JSON.stringify({ dpr, at: Date.now() })); } catch (_) {}
    }

    // Lowers the canvas resolution only while that really makes frames faster. If it doesn't
    // (e.g. iOS low-power mode caps everything at 30 fps) the sharp picture is restored.
    trackFrameTime(now, interval) {
      const q = this.perf;
      if (q.locked || now < q.skipUntil || interval > 400) return;
      q.sum += interval;
      q.n++;
      if (q.n < MEASURE_FRAMES && !(q.sum > 1000 && q.n >= 8)) return;
      const avg = q.sum / q.n;
      q.sum = 0;
      q.n = 0;

      if (avg <= SLOW_FRAME_MS) {
        q.slow = 0;
        q.base = null;
        return;
      }
      if (++q.slow < 2) return;   // Ignore a single hiccup
      q.slow = 0;

      const next = DPR_TIERS.find((d) => d < this.dpr - 0.01);
      const helped = q.base == null || avg <= q.base * 0.88;
      if (!helped && (q.steps >= 2 || next === undefined)) {
        this.setMaxDpr(q.startDpr);
        q.locked = true;
        return;
      }
      if (next === undefined) {
        q.locked = true;
        return;
      }
      if (helped) {
        q.base = avg;
        q.startDpr = this.maxDpr;
        q.steps = 0;
      }
      q.steps++;
      this.setMaxDpr(next);
      q.skipUntil = now + 400;
    }

    syncViewportSize(force) {
      const now = performance.now();
      if (!force && now - this.lastRectCheck < 180) return;
      this.lastRectCheck = now;
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        this.cssW = rect.width;
        this.cssH = rect.height;
      } else {
        this.cssW = W;
        this.cssH = H;
      }
      // "cover" scale: fills 100% of ANY display aspect ratio with crisp square tiles (zero black bars, zero stretch!)
      this.viewScale = Math.max(this.cssW / W, this.cssH / H);
    }

    getViewBounds() {
      const sc = this.viewScale || 1;
      return {
        viewW: Math.min(W, this.cssW / sc),
        viewH: Math.min(H, this.cssH / sc),
      };
    }

    snapCamera() {
      const s = this.state;
      if (!s) return;
      this.syncViewportSize(true);
      const { viewW, viewH } = this.getViewBounds();
      const pcx = s.player.x + TILE / 2;
      const pcy = s.player.y + TILE / 2;
      this.camX = Math.max(0, Math.min(W - viewW, pcx - viewW / 2));
      this.camY = Math.max(0, Math.min(H - viewH, pcy - viewH / 2));
    }

    updateCamera(dtSec) {
      const s = this.state;
      if (!s) return;
      this.syncViewportSize(false);
      const { viewW, viewH } = this.getViewBounds();
      const pcx = s.player.x + TILE / 2;
      const pcy = s.player.y + TILE / 2;
      const targetX = Math.max(0, Math.min(W - viewW, pcx - viewW / 2));
      const targetY = Math.max(0, Math.min(H - viewH, pcy - viewH / 2));
      const cAlpha = 1 - Math.exp(-10 * dtSec);
      this.camX += (targetX - this.camX) * cAlpha;
      this.camY += (targetY - this.camY) * cAlpha;
    }

    screenToWorld(normX, normY) {
      const { viewW, viewH } = this.getViewBounds();
      return {
        x: this.camX + normX * viewW,
        y: this.camY + normY * viewH,
      };
    }

    getBlueCandyCanvas() {
      const src = window.LSX.images && window.LSX.images.candycane;
      if (!src || !src.complete || !src.naturalWidth) return src;
      if (this.blueCandyCanvas) return this.blueCandyCanvas;
      const c = document.createElement('canvas');
      c.width = src.naturalWidth;
      c.height = src.naturalHeight;
      const cx = c.getContext('2d');
      cx.drawImage(src, 0, 0);
      // Pure pixel swap so blue gates work on iOS/iPadOS Safari (where ctx.filter is ignored!)
      const img = cx.getImageData(0, 0, c.width, c.height);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        // Tint reddish candy stripes cleanly to frosty blue while preserving white stripes & ink shading
        const redness = r - Math.max(g, b);
        if (redness > 14) {
          d[i] = Math.round(b * 0.78);
          d[i + 1] = Math.round(Math.min(255, g * 1.08 + redness * 0.35));
          d[i + 2] = Math.round(Math.min(255, r * 1.02 + 18));
        }
      }
      cx.putImageData(img, 0, 0);
      this.blueCandyCanvas = c;
      return c;
    }

    setupHiDpi() {
      this.syncViewportSize(false);
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), this.maxDpr);
      const pw = Math.round(this.cssW * dpr);
      const ph = Math.round(this.cssH * dpr);
      if (this.dpr === dpr && this.canvas.width === pw && this.canvas.height === ph) return;
      this.dpr = dpr;
      this.canvas.width = pw;
      this.canvas.height = ph;
    }

    spawnParticles(cx, cy, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (speed || 55) * (0.4 + Math.random() * 0.8);
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          r: 2 + Math.random() * 3,
          color,
          life: 0.35 + Math.random() * 0.3,
          maxLife: 0.65,
        });
      }
    }

    resetInputs() {
      this.rawHeld = { up: false, down: false, left: false, right: false };
      this.inputQueue = [];
      this.walkPath = [];
      this.tapMarker = null;
    }

    setPaused(val) {
      this.paused = Boolean(val);
      if (this.paused) {
        this.rawHeld = { up: false, down: false, left: false, right: false };
      } else {
        this.lastTime = performance.now();
      }
    }

    setDirectionHeld(dir, isDown) {
      if (dir in this.rawHeld) {
        this.rawHeld[dir] = isDown;
        if (isDown) {
          this.walkPath = [];
          this.tapMarker = null;
        }
      }
    }

    queueDirection(dir) {
      if (dir in this.rawHeld) {
        this.walkPath = [];
        this.tapMarker = null;
        if (this.inputQueue.length < 2) this.inputQueue.push(dir);
      }
    }

    mapDirection(dir) {
      return dir;
    }

    loadLevel(levelId) {
      const lv = window.LSX_LEVELS[levelId];
      if (!lv) return;
      this.levelId = levelId;
      this.resetInputs();
      this.particles = [];

      const floor = Array.from({ length: ROWS }, () => Array(COLS).fill('snow'));
      const walls = new Set();
      const pines = [];
      const doors = [];
      const switchesRed = [];
      const switchesBlue = [];
      const gifts = [];
      const pickups = [];
      const lasers = [];
      const dogs = [];
      let player = { gx: 1, gy: 1, x: TILE, y: TILE, angle: 0, scale: 1 };
      let key = { gx: 0, gy: 0, present: false };
      let goal = { gx: 0, gy: 0, open: false };

      for (let y = 0; y < ROWS; y++) {
        const row = lv.rows[y];
        for (let x = 0; x < COLS; x++) {
          const ch = row[x];
          const k = `${x},${y}`;
          switch (ch) {
            case 'X': walls.add(k); break;
            case 'P': pines.push({ gx: x, gy: y }); walls.add(k); break;
            case 'O': player = { gx: x, gy: y, x: x * TILE, y: y * TILE, angle: 0, scale: 1 }; break;
            case 'Z': goal = { gx: x, gy: y, open: false }; break;
            case 'S': key = { gx: x, gy: y, present: true }; break;
            case '#': gifts.push({ gx: x, gy: y, x: x * TILE, y: y * TILE, onRed: false, onBlue: false }); break;
            case 'I': switchesRed.push({ gx: x, gy: y, pressed: false }); break;
            case 'R': switchesBlue.push({ gx: x, gy: y, pressed: false }); break;
            case 'L': doors.push({ gx: x, gy: y, color: 'red', orient: 'h', open: false }); break;
            case 'l': doors.push({ gx: x, gy: y, color: 'red', orient: 'v', open: false }); break;
            case 'T': doors.push({ gx: x, gy: y, color: 'blue', orient: 'h', open: false }); break;
            case 't': doors.push({ gx: x, gy: y, color: 'blue', orient: 'v', open: false }); break;
            case '*': pickups.push({ kind: 'cookie', gx: x, gy: y }); break;
            case '+': pickups.push({ kind: 'gluhwein', gx: x, gy: y }); break;
            case '~': floor[y][x] = 'ice'; break;
            case 'B': floor[y][x] = 'cracked'; break;
            case 'a': lasers.push({ gx: x, gy: y, orient: 'h', phase: 'off' }); break;
            case 'b': lasers.push({ gx: x, gy: y, orient: 'v', phase: 'off' }); break;
            case 'H': dogs.push({ gx: x, gy: y, x: x * TILE, y: y * TILE, axis: 'h', dir: 1, turnPause: 0, phase: Math.random() * 6 }); break;
            case 'V': dogs.push({ gx: x, gy: y, x: x * TILE, y: y * TILE, axis: 'v', dir: 1, turnPause: 0, phase: Math.random() * 6 }); break;
            default: break;
          }
        }
      }

      this.state = {
        levelId,
        par: lv.par,
        floor,
        walls,
        pines,
        doors,
        switchesRed,
        switchesBlue,
        gifts,
        pickups,
        lasers,
        dogs,
        player,
        key,
        goal,
        moves: 0,
        cookies: 0,
        gluhwein: 0,
        drunk: false,
        moveAnim: null,     // { fromX, fromY, toX, toY, dir, elapsed, dur, giftIdx, giftFromX, giftFromY, giftToX, giftToY, sliding }
        walkFrame: 0,
        walkPhase: 0,
        laserClock: 0,
        deadReason: null,   // 'dog' | 'laser'
        deadTimer: 0,
        won: false,
        winTimer: 0,
        winReported: false,
        undoStack: [],
        doorFlash: 0,
        chimneySmoke: [],
        time: 0,
      };

      this.updateSwitchesAndDoors(true);
      this.snapCamera();
      this.notifyHud();
      this.render();
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      this.lastPausedRender = 0;
      this.perf.skipUntil = this.lastTime + 800;
      this.perf.sum = 0;
      this.perf.n = 0;
      const loop = (now) => {
        if (!this.running) return;
        const interval = Math.max(0, now - this.lastTime);
        this.lastTime = now;
        if (!this.paused) {
          // Catch up in small slices so a slow device never plays in slow motion
          let left = Math.min(interval, MAX_DT_MS);
          while (left > 0) {
            const slice = Math.min(left, SUBSTEP_MS);
            this.update(slice);
            left -= slice;
          }
          this.render();
          this.trackFrameTime(now, interval);
        } else if (now - this.lastPausedRender > 250) {
          // Nothing moves behind the pause dialog: only refresh for resizes
          this.lastPausedRender = now;
          this.render();
        }
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.rafId != null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.resetInputs();
    }

    notifyHud() {
      if (this.callbacks.onHudUpdate && this.state) {
        this.callbacks.onHudUpdate(this.state);
      }
    }

    // --- Collision & Grid helpers ---
    isTileBlockedForPlayer(gx, gy) {
      const s = this.state;
      if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) return true;
      if (s.walls.has(`${gx},${gy}`)) return true;
      if (s.floor[gy][gx] === 'hole') return true;
      if (!s.goal.open && gx === s.goal.gx && gy === s.goal.gy) return true;
      for (const d of s.doors) {
        if (!d.open && d.gx === gx && d.gy === gy) return true;
      }
      return false;
    }

    isDogAtTile(gx, gy) {
      const s = this.state;
      const tx0 = gx * TILE;
      const ty0 = gy * TILE;
      const tx1 = tx0 + TILE;
      const ty1 = ty0 + TILE;
      for (const dog of s.dogs) {
        if (dog.gx === gx && dog.gy === gy) return true;
        // Also check live continuous hitbox with small padding so gifts never clip into a moving/cornered dog
        const dx0 = dog.x + 8;
        const dy0 = dog.y + 8;
        const dx1 = dog.x + TILE - 8;
        const dy1 = dog.y + TILE - 8;
        if (dx0 < tx1 && dx1 > tx0 && dy0 < ty1 && dy1 > ty0) return true;
      }
      return false;
    }

    isTileBlockedForGift(gx, gy, ignoreIdx) {
      if (this.isTileBlockedForPlayer(gx, gy)) return true;
      const s = this.state;
      for (let i = 0; i < s.gifts.length; i++) {
        if (i !== ignoreIdx && s.gifts[i].gx === gx && s.gifts[i].gy === gy) return true;
      }
      return false;
    }

    findGiftAt(gx, gy) {
      const s = this.state;
      for (let i = 0; i < s.gifts.length; i++) {
        if (s.gifts[i].gx === gx && s.gifts[i].gy === gy) return i;
      }
      return -1;
    }

    // --- Tap-to-Walk (BFS shortest path) ---
    handleTap(canvasX, canvasY) {
      const s = this.state;
      if (!s || s.deadReason || s.won) return;
      const gx = Math.floor(canvasX / TILE);
      const gy = Math.floor(canvasY / TILE);
      if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) return;
      if (gx === s.player.gx && gy === s.player.gy) return;

      // If tapping an adjacent tile (including a pushable gift!), step/push directly!
      const dx = gx - s.player.gx;
      const dy = gy - s.player.gy;
      if (Math.abs(dx) + Math.abs(dy) === 1) {
        const dir = dx === 1 ? 'right' : dx === -1 ? 'left' : dy === 1 ? 'down' : 'up';
        // Tap directly represents physical desired tile (when drunk, rotate like swipe!)
        this.queueDirection(dir);
        return;
      }

      // Otherwise BFS to target tile (avoiding gifts & closed doors & holes)
      if (this.isTileBlockedForPlayer(gx, gy) || this.findGiftAt(gx, gy) !== -1) return;

      const startKey = `${s.player.gx},${s.player.gy}`;
      const queue = [{ gx: s.player.gx, gy: s.player.gy, path: [] }];
      const visited = new Set([startKey]);
      const order = ['right', 'left', 'down', 'up'];

      while (queue.length > 0) {
        const cur = queue.shift();
        if (cur.gx === gx && cur.gy === gy) {
          this.walkPath = cur.path;
          this.tapMarker = { gx, gy, ttl: 0.7 };
          return;
        }
        for (const d of order) {
          const nx = cur.gx + DIRS[d].dx;
          const ny = cur.gy + DIRS[d].dy;
          const nk = `${nx},${ny}`;
          if (visited.has(nk)) continue;
          if (this.isTileBlockedForPlayer(nx, ny)) continue;
          if (this.findGiftAt(nx, ny) !== -1) continue;
          visited.add(nk);
          queue.push({ gx: nx, gy: ny, path: cur.path.concat(d) });
        }
      }
    }

    // --- Undo stack ---
    pushUndo() {
      const s = this.state;
      s.undoStack.push({
        gx: s.player.gx,
        gy: s.player.gy,
        angle: s.player.angle,
        gifts: s.gifts.map((g) => ({ gx: g.gx, gy: g.gy })),
        floor: s.floor.map((r) => r.slice()),
        pickups: s.pickups.map((p) => ({ ...p })),
        keyPresent: s.key.present,
        goalOpen: s.goal.open,
        moves: s.moves,
        cookies: s.cookies,
        gluhwein: s.gluhwein,
        drunk: s.drunk,
      });
      if (s.undoStack.length > 250) s.undoStack.shift();
    }

    undo() {
      const s = this.state;
      if (!s || s.undoStack.length === 0 || s.won) return;
      const snap = s.undoStack.pop();
      s.player.gx = snap.gx;
      s.player.gy = snap.gy;
      s.player.x = snap.gx * TILE;
      s.player.y = snap.gy * TILE;
      s.player.angle = snap.angle;
      s.player.scale = 1;
      s.gifts = snap.gifts.map((g) => ({
        gx: g.gx, gy: g.gy, x: g.gx * TILE, y: g.gy * TILE, onRed: false, onBlue: false,
      }));
      s.floor = snap.floor.map((r) => r.slice());
      s.pickups = snap.pickups.map((p) => ({ ...p }));
      s.key.present = snap.keyPresent;
      s.goal.open = snap.goalOpen;
      s.moves = snap.moves;
      s.cookies = snap.cookies;
      s.gluhwein = snap.gluhwein;
      s.drunk = snap.drunk;
      s.moveAnim = null;
      s.deadReason = null;
      s.deadTimer = 0;
      this.walkPath = [];
      this.inputQueue = [];
      this.tapMarker = null;
      window.LSX.playSound('undo');
      this.updateSwitchesAndDoors(true);
      this.snapCamera();
      this.notifyHud();
      this.render();
    }

    retry() {
      this.loadLevel(this.levelId);
    }

    // --- Movement initiation ---
    tryStartMove(dir, isIceSlide, isAutoWalk) {
      const s = this.state;
      const d = DIRS[dir];
      const nx = s.player.gx + d.dx;
      const ny = s.player.gy + d.dy;

      s.player.angle = d.angle;
      if (this.isTileBlockedForPlayer(nx, ny)) return false;

      const giftIdx = this.findGiftAt(nx, ny);
      if (giftIdx !== -1) {
        if (isIceSlide) return false; // Stop sliding if Santa hits a gift
        const gnx = nx + d.dx;
        const gny = ny + d.dy;
        if (this.isTileBlockedForGift(gnx, gny, giftIdx) || this.isDogAtTile(gnx, gny)) return false;

        this.pushUndo();
        s.moves++;
        const gift = s.gifts[giftIdx];
        const onIce = s.floor[gny][gnx] === 'ice';
        s.moveAnim = {
          fromX: s.player.gx * TILE,
          fromY: s.player.gy * TILE,
          toX: nx * TILE,
          toY: ny * TILE,
          toGx: nx,
          toGy: ny,
          prevGx: s.player.gx,
          prevGy: s.player.gy,
          dir,
          elapsed: 0,
          dur: STEP_MS,
          giftIdx,
          giftFromX: gift.gx * TILE,
          giftFromY: gift.gy * TILE,
          giftToX: gnx * TILE,
          giftToY: gny * TILE,
          giftToGx: gnx,
          giftToGy: gny,
          giftSlideAfter: onIce,
        };
        this.spawnParticles(gift.x + TILE / 2, gift.y + TILE / 2, '#f8fafc', 7, 45);
        window.LSX.playSound('push');
        window.LSX.vibrate(10);
        this.notifyHud();
        return true;
      }

      if (!isIceSlide) {
        this.pushUndo();
        s.moves++;
      }
      s.moveAnim = {
        fromX: s.player.gx * TILE,
        fromY: s.player.gy * TILE,
        toX: nx * TILE,
        toY: ny * TILE,
        toGx: nx,
        toGy: ny,
        prevGx: s.player.gx,
        prevGy: s.player.gy,
        dir,
        elapsed: 0,
        dur: isIceSlide ? ICE_STEP_MS : (isAutoWalk ? AUTO_STEP_MS : STEP_MS),
        giftIdx: -1,
        sliding: Boolean(isIceSlide),
      };
      if (isIceSlide) {
        this.spawnParticles(s.player.x + TILE / 2, s.player.y + TILE / 2, '#bae6fd', 5, 40);
        window.LSX.playSound('ice');
      } else {
        window.LSX.playSound('step');
      }
      this.notifyHud();
      return true;
    }

    slideGiftOnIce(giftIdx, dir) {
      const s = this.state;
      const g = s.gifts[giftIdx];
      if (!g) return;
      const d = DIRS[dir];
      while (s.floor[g.gy][g.gx] === 'ice') {
        const nx = g.gx + d.dx;
        const ny = g.gy + d.dy;
        if (this.isTileBlockedForGift(nx, ny, giftIdx) || this.isDogAtTile(nx, ny)) break;
        g.gx = nx;
        g.gy = ny;
        g.x = nx * TILE;
        g.y = ny * TILE;
        this.spawnParticles(g.x + TILE / 2, g.y + TILE / 2, '#bae6fd', 5, 45);
      }
      window.LSX.playSound('ice');
    }

    onStepArrived(anim) {
      const s = this.state;
      // Break cracked snow left behind Santa!
      if (s.floor[anim.prevGy][anim.prevGx] === 'cracked') {
        s.floor[anim.prevGy][anim.prevGx] = 'hole';
        this.spawnParticles(anim.prevGx * TILE + TILE / 2, anim.prevGy * TILE + TILE / 2, '#cbd5e1', 10, 60);
        window.LSX.playSound('crack');
        window.LSX.vibrate(14);
      }

      s.player.gx = anim.toGx;
      s.player.gy = anim.toGy;
      s.player.x = anim.toX;
      s.player.y = anim.toY;

      if (anim.giftIdx >= 0 && anim.giftIdx < s.gifts.length) {
        const g = s.gifts[anim.giftIdx];
        g.gx = anim.giftToGx;
        g.gy = anim.giftToGy;
        g.x = anim.giftToX;
        g.y = anim.giftToY;
        if (anim.giftSlideAfter) {
          this.slideGiftOnIce(anim.giftIdx, anim.dir);
        }
      }

      // Collect pickups
      for (let i = s.pickups.length - 1; i >= 0; i--) {
        const p = s.pickups[i];
        if (p.gx === s.player.gx && p.gy === s.player.gy) {
          if (p.kind === 'cookie') {
            s.cookies++;
            if (s.gluhwein > 0) s.gluhwein--;
            this.spawnParticles(s.player.x + TILE / 2, s.player.y + TILE / 2, '#fbbf24', 9, 65);
            window.LSX.playSound('cookie');
            window.LSX.vibrate(10);
          } else {
            if (s.gluhwein < 4) s.gluhwein++;
            this.spawnParticles(s.player.x + TILE / 2, s.player.y + TILE / 2, '#f87171', 9, 60);
            window.LSX.playSound('gluhwein');
            window.LSX.vibrate(18);
          }
          s.pickups.splice(i, 1);
        }
      }

      // Update drunk state (steps down immediately on every gingerbread!)
      s.drunk = s.gluhwein >= 4;

      // Key pickup
      if (s.key.present && s.key.gx === s.player.gx && s.key.gy === s.player.gy) {
        s.key.present = false;
        s.goal.open = true;
        this.spawnParticles(s.player.x + TILE / 2, s.player.y + TILE / 2, '#fde047', 18, 90);
        window.LSX.playSound('key');
        window.LSX.vibrate([18, 24, 24]);
      }

      this.updateSwitchesAndDoors(false);

      // Check win (Chimney!)
      if (s.goal.open && s.player.gx === s.goal.gx && s.player.gy === s.goal.gy) {
        s.won = true;
        s.winTimer = 0;
        this.walkPath = [];
        this.inputQueue = [];
        this.spawnParticles(s.goal.gx * TILE + TILE / 2, s.goal.gy * TILE + TILE / 2, '#fde047', 26, 110);
        window.LSX.playSound('win');
        window.LSX.vibrate([20, 30, 20, 30, 45]);
        this.notifyHud();
        return;
      }

      this.notifyHud();

      // Continue sliding if Santa landed on black ice!
      if (s.floor[s.player.gy][s.player.gx] === 'ice') {
        const slid = this.tryStartMove(anim.dir, true);
        if (slid) return;
      }
    }

    updateSwitchesAndDoors(silent) {
      const s = this.state;
      let swOn = false;
      let swOff = false;

      const checkList = (list) => {
        for (const sw of list) {
          const prev = sw.pressed;
          sw.pressed =
            (s.player.gx === sw.gx && s.player.gy === sw.gy) ||
            s.gifts.some((g) => g.gx === sw.gx && g.gy === sw.gy);
          if (sw.pressed && !prev) swOn = true;
          else if (!sw.pressed && prev) swOff = true;
        }
      };
      checkList(s.switchesRed);
      checkList(s.switchesBlue);

      for (const g of s.gifts) {
        g.onRed = s.switchesRed.some((sw) => sw.gx === g.gx && sw.gy === g.gy);
        g.onBlue = s.switchesBlue.some((sw) => sw.gx === g.gx && sw.gy === g.gy);
      }

      const redOpen = s.switchesRed.length > 0 && s.switchesRed.every((sw) => sw.pressed);
      const blueOpen = s.switchesBlue.length > 0 && s.switchesBlue.every((sw) => sw.pressed);
      let dOpen = false;
      let dClose = false;
      for (const d of s.doors) {
        const prev = d.open;
        if (d.color === 'red' && s.switchesRed.length > 0) d.open = redOpen;
        if (d.color === 'blue' && s.switchesBlue.length > 0) d.open = blueOpen;
        if (d.open && !prev) dOpen = true;
        else if (!d.open && prev) dClose = true;
      }
      if (dOpen || dClose) s.doorFlash = 0.45;
      if (!silent) {
        if (dOpen) window.LSX.playSound('doorOpen');
        else if (dClose) window.LSX.playSound('doorClose');
        else if (swOn) window.LSX.playSound('switchOn');
        else if (swOff) window.LSX.playSound('switchOff');
      }
    }

    updateLasers(dt) {
      const s = this.state;
      s.laserClock = (s.laserClock + dt) % LASER_CYCLE_MS;
      const phase = s.laserClock < 1200 ? 'off' : s.laserClock < 1600 ? 'warn' : 'on';
      for (const lz of s.lasers) {
        lz.phase = phase;
        if (phase === 'on') {
          if (s.player.gx === lz.gx && s.player.gy === lz.gy) {
            this.triggerDeath('laser');
            return;
          }
          for (let i = s.gifts.length - 1; i >= 0; i--) {
            const g = s.gifts[i];
            if (g.gx === lz.gx && g.gy === lz.gy) {
              this.spawnParticles(g.x + TILE / 2, g.y + TILE / 2, '#fde047', 16, 95);
              s.gifts.splice(i, 1);
              window.LSX.playSound('zap');
              this.updateSwitchesAndDoors(false);
            }
          }
        }
      }
    }

    updateDogs(dt) {
      const s = this.state;
      const dtSec = dt / 1000;
      for (const dog of s.dogs) {
        if (dog.turnPause > 0) {
          dog.turnPause -= dt;
        } else {
          // Smooth continuous patrol all the way to the turning point!
          dog.phase += dtSec * 8.5;
          const dx = dog.axis === 'h' ? dog.dir : 0;
          const dy = dog.axis === 'v' ? dog.dir : 0;
          const step = DOG_SPEED_PX * dtSec;
          const nx = dog.x + dx * step;
          const ny = dog.y + dy * step;

          // Look ahead at the leading edge tile
          const checkGx = dog.axis === 'h'
            ? (dog.dir > 0 ? Math.floor((nx + TILE - 10) / TILE) : Math.floor((nx + 10) / TILE))
            : Math.round(nx / TILE);
          const checkGy = dog.axis === 'v'
            ? (dog.dir > 0 ? Math.floor((ny + TILE - 10) / TILE) : Math.floor((ny + 10) / TILE))
            : Math.round(ny / TILE);

          if (this.isTileBlockedForGift(checkGx, checkGy, -1)) {
            dog.dir *= -1;
            dog.turnPause = DOG_TURN_PAUSE_MS;
          } else {
            dog.x = nx;
            dog.y = ny;
          }
          dog.gx = Math.round(dog.x / TILE);
          dog.gy = Math.round(dog.y / TILE);
        }

        // Check catch: ONLY when Santa actually touches the watchdog itself (not its light cone!)
        const playerCx = s.player.x + TILE / 2;
        const playerCy = s.player.y + TILE / 2;
        const dogCx = dog.x + TILE / 2;
        const dogCy = dog.y + TILE / 2;
        const hitDog = Math.hypot(playerCx - dogCx, playerCy - dogCy) < TILE * 0.56;
        if (hitDog) {
          this.triggerDeath('dog');
          return;
        }
      }
    }

    triggerDeath(reason) {
      const s = this.state;
      if (s.deadReason || s.won) return;
      s.deadReason = reason;
      s.deadTimer = 0;
      this.walkPath = [];
      this.inputQueue = [];
      this.spawnParticles(s.player.x + TILE / 2, s.player.y + TILE / 2, reason === 'dog' ? '#fb923c' : '#fde047', 16, 95);
      window.LSX.playSound(reason === 'dog' ? 'bark' : 'zap');
      window.LSX.vibrate([45, 30, 65]);
      this.notifyHud();
    }

    update(dt) {
      const s = this.state;
      if (!s) return;
      const dtSec = dt / 1000;
      s.time += dtSec;
      if (s.doorFlash > 0) s.doorFlash = Math.max(0, s.doorFlash - dtSec);
      if (this.tapMarker) {
        this.tapMarker.ttl -= dtSec;
        if (this.tapMarker.ttl <= 0) this.tapMarker = null;
      }

      // Painterly watercolor snowstorm update
      if (this.snowOnCache && this.snow) {
        this.snow.update(dtSec);
      }

      // Gentle chimney smoke puffs when goal is unlocked!
      if (s.goal.open && Math.random() < dtSec * 3.5) {
        s.chimneySmoke.push({
          x: s.goal.gx * TILE + 32 + (Math.random() - 0.5) * 10,
          y: s.goal.gy * TILE + 18,
          vx: -14 + Math.random() * 8,
          vy: -24 - Math.random() * 14,
          r: 6 + Math.random() * 4,
          life: 1.4,
          maxLife: 1.4,
        });
      }
      for (let i = s.chimneySmoke.length - 1; i >= 0; i--) {
        const sm = s.chimneySmoke[i];
        sm.life -= dtSec;
        sm.x += sm.vx * dtSec;
        sm.y += sm.vy * dtSec;
        sm.r += dtSec * 8;
        if (sm.life <= 0) s.chimneySmoke.splice(i, 1);
      }

      // Action particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dtSec;
        pt.x += pt.vx * dtSec;
        pt.y += pt.vy * dtSec;
        pt.vx *= 0.94;
        pt.vy *= 0.94;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      if (s.deadReason) {
        s.deadTimer += dt;
        if (s.deadTimer >= 1350) this.retry();
        return;
      }

      if (s.won) {
        s.winTimer += dt;
        // Shrink Santa down into the glowing chimney!
        s.player.scale = Math.max(0, 1 - s.winTimer / 520);
        s.player.angle += dtSec * 6;
        if (!s.winReported && s.winTimer >= 700) {
          s.winReported = true;
          const stars = s.moves <= s.par ? 3 : s.moves <= s.par + 8 ? 2 : 1;
          window.LSX.storage.recordWin(s.levelId, s.moves, stars);
          if (this.callbacks.onWin) {
            this.callbacks.onWin({ levelId: s.levelId, moves: s.moves, par: s.par, stars });
          }
        }
        return;
      }

      // Helper: pick & start the next queued / path / held-arrow step immediately
      const startNextMove = () => {
        if (this.inputQueue.length > 0) {
          const nextRaw = this.inputQueue.shift();
          return this.tryStartMove(this.mapDirection(nextRaw), false);
        }
        if (this.walkPath.length > 0) {
          const stepDir = this.walkPath.shift();
          if (this.tryStartMove(stepDir, false, true)) return true;
          this.walkPath = [];
          return false;
        }
        for (const d of ['right', 'left', 'up', 'down']) {
          if (this.rawHeld[d]) {
            if (this.tryStartMove(this.mapDirection(d), false)) return true;
          }
        }
        return false;
      };

      const willKeepMoving = () =>
        this.inputQueue.length > 0 ||
        this.walkPath.length > 0 ||
        this.rawHeld.up || this.rawHeld.down || this.rawHeld.left || this.rawHeld.right;

      // Animate player (and pushed gift) with seamless zero-pause multi-tile chaining!
      this.updateCamera(dtSec);
      if (s.moveAnim) {
        s.walkPhase = (s.walkPhase || 0) + dt;
        let a = s.moveAnim;
        a.elapsed += dt;
        const p = Math.min(1, a.elapsed / a.dur);
        const continuous = a.sliding || willKeepMoving();
        const e = continuous ? p : easeOutQuad(p);
        s.player.x = a.fromX + (a.toX - a.fromX) * e;
        s.player.y = a.fromY + (a.toY - a.fromY) * e;
        if (a.giftIdx >= 0 && a.giftIdx < s.gifts.length) {
          s.gifts[a.giftIdx].x = a.giftFromX + (a.giftToX - a.giftFromX) * e;
          s.gifts[a.giftIdx].y = a.giftFromY + (a.giftToY - a.giftFromY) * e;
        }
        s.walkFrame = Math.floor((s.walkPhase / 75) % 4);
        if (p >= 1) {
          const overflow = Math.min(a.elapsed - a.dur, a.dur * 0.65);
          s.moveAnim = null;
          this.onStepArrived(a);
          // Immediately chain the next step in the same frame so Santa NEVER pauses between tiles!
          if (!s.won && !s.deadReason && !s.moveAnim) {
            if (startNextMove() && s.moveAnim && overflow > 0) {
              const next = s.moveAnim;
              next.elapsed = overflow;
              const np = Math.min(1, next.elapsed / next.dur);
              const ne = (next.sliding || willKeepMoving()) ? np : easeOutQuad(np);
              s.player.x = next.fromX + (next.toX - next.fromX) * ne;
              s.player.y = next.fromY + (next.toY - next.fromY) * ne;
              if (next.giftIdx >= 0 && next.giftIdx < s.gifts.length) {
                s.gifts[next.giftIdx].x = next.giftFromX + (next.giftToX - next.giftFromX) * ne;
                s.gifts[next.giftIdx].y = next.giftFromY + (next.giftToY - next.giftFromY) * ne;
              }
            }
          }
        }
      } else {
        if (!startNextMove()) {
          s.walkFrame = 0;
          s.walkPhase = 0;
        }
      }

      this.updateLasers(dt);
      if (!s.deadReason) this.updateDogs(dt);
    }

    // --- Watercolor Rendering ---
    drawCandyDoor(ctx, d) {
      const imgs = window.LSX.images;
      const sprite = d.color === 'blue' ? this.getBlueCandyCanvas() : imgs.candycane;
      const x = d.gx * TILE;
      const y = d.gy * TILE;
      const cx = x + TILE / 2;
      const cy = y + TILE / 2;

      ctx.save();

      if (d.open) {
        // Subtle open stubs showing where the candycane barrier retracted
        ctx.globalAlpha = 0.45;
        if (d.orient === 'h') {
          ctx.drawImage(sprite, x - 2, y + 18, 12, 28);
          ctx.drawImage(sprite, x + TILE - 10, y + 18, 12, 28);
        } else {
          ctx.drawImage(sprite, x + 18, y - 2, 28, 12);
          ctx.drawImage(sprite, x + 18, y + TILE - 10, 28, 12);
        }
        ctx.restore();
        return;
      }

      // Drop shadow beneath the candycane barrier
      ctx.save();
      ctx.fillStyle = 'rgba(10, 14, 26, 0.35)';
      ctx.translate(cx + 2, cy + 4);
      if (d.orient === 'h') ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.roundRect(-14, -30, 28, 60, 12);
      ctx.fill();
      ctx.restore();

      // Draw hand-painted candycane sprite!
      ctx.translate(cx, cy);
      if (d.orient === 'h') ctx.rotate(Math.PI / 2);
      ctx.drawImage(sprite, -20, -34, 40, 68);
      ctx.restore();
    }

    // Group adjacent same-orientation fairy-light tiles into continuous wall-to-wall strings
    getLaserRuns(lasers) {
      const hSet = new Map();
      const vSet = new Map();
      for (const lz of lasers) {
        const key = `${lz.gx},${lz.gy}`;
        if (lz.orient === 'h') hSet.set(key, lz);
        else vSet.set(key, lz);
      }
      const runs = [];
      const seenH = new Set();
      for (const lz of hSet.values()) {
        const k = `${lz.gx},${lz.gy}`;
        if (seenH.has(k)) continue;
        let x0 = lz.gx;
        while (hSet.has(`${x0 - 1},${lz.gy}`)) x0--;
        let x1 = lz.gx;
        while (hSet.has(`${x1 + 1},${lz.gy}`)) x1++;
        for (let x = x0; x <= x1; x++) seenH.add(`${x},${lz.gy}`);
        runs.push({ orient: 'h', gx0: x0, gy0: lz.gy, gx1: x1, gy1: lz.gy, phase: lz.phase });
      }
      const seenV = new Set();
      for (const lz of vSet.values()) {
        const k = `${lz.gx},${lz.gy}`;
        if (seenV.has(k)) continue;
        let y0 = lz.gy;
        while (vSet.has(`${lz.gx},${y0 - 1}`)) y0--;
        let y1 = lz.gy;
        while (vSet.has(`${lz.gx},${y1 + 1}`)) y1++;
        for (let y = y0; y <= y1; y++) seenV.add(`${lz.gx},${y}`);
        runs.push({ orient: 'v', gx0: lz.gx, gy0: y0, gx1: lz.gx, gy1: y1, phase: lz.phase });
      }
      return runs;
    }

    drawFairyLaserRun(ctx, run, time) {
      const isH = run.orient === 'h';
      const xStart = run.gx0 * TILE;
      const yStart = run.gy0 * TILE;
      const xEnd = (run.gx1 + 1) * TILE;
      const yEnd = (run.gy1 + 1) * TILE;
      const span = isH ? (run.gx1 - run.gx0 + 1) : (run.gy1 - run.gy0 + 1);
      ctx.save();

      // Wrought-iron mounting brackets ONLY on the two outer wall ends!
      ctx.fillStyle = '#2d1e14';
      ctx.strokeStyle = '#c9a45c';
      ctx.lineWidth = 1.5;
      if (isH) {
        ctx.fillRect(xStart, yStart + 24, 7, 16);
        ctx.strokeRect(xStart, yStart + 24, 7, 16);
        ctx.fillRect(xEnd - 7, yStart + 24, 7, 16);
        ctx.strokeRect(xEnd - 7, yStart + 24, 7, 16);
      } else {
        ctx.fillRect(xStart + 24, yStart, 16, 7);
        ctx.strokeRect(xStart + 24, yStart, 16, 7);
        ctx.fillRect(xStart + 24, yEnd - 7, 16, 7);
        ctx.strokeRect(xStart + 24, yEnd - 7, 16, 7);
      }

      // Single continuous sagging Bezier cord from wall to wall
      const x0 = isH ? xStart + 5 : xStart + 32;
      const y0 = isH ? yStart + 32 : yStart + 5;
      const x1 = isH ? xEnd - 5 : xStart + 32;
      const y1 = isH ? yStart + 32 : yEnd - 5;
      const droop = Math.min(20, 6 + span * 3.5);
      const cx = isH ? (x0 + x1) / 2 : xStart + 32 + droop;
      const cy = isH ? yStart + 32 + droop : (y0 + y1) / 2;

      if (run.phase === 'on') {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = run.phase === 'warn' ? '#d97706' : '#1f2937';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();

      const bulbColorsOn = ['#ef4444', '#fde047', '#22c55e', '#38bdf8', '#fb923c'];
      const bulbColorsOff = ['#574141', '#5a533c', '#3c4d42', '#3a4b56', '#594739'];
      const bulbCount = Math.max(4, span * 4);
      for (let i = 0; i < bulbCount; i++) {
        const t = (i + 1) / (bulbCount + 1);
        const inv = 1 - t;
        const bx = inv * inv * x0 + 2 * inv * t * cx + t * t * x1;
        const by = inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
        const cIdx = i % 5;

        ctx.fillStyle = '#3b281c';
        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (run.phase === 'on') {
          ctx.save();
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = bulbColorsOn[cIdx];
          ctx.beginPath();
          ctx.arc(bx, by + (isH ? 3 : 0), 9.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = bulbColorsOn[cIdx];
          ctx.beginPath();
          ctx.arc(bx, by + (isH ? 3 : 0), 4.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(bx - 1, by + (isH ? 2 : -1), 1.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (run.phase === 'warn') {
          const pulse = 0.55 + Math.sin(time * 30 + i) * 0.45;
          ctx.save();
          ctx.globalAlpha = pulse;
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(bx, by + (isH ? 3 : 0), 4.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = bulbColorsOff[cIdx];
          ctx.beginPath();
          ctx.arc(bx, by + (isH ? 3 : 0), 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawWallAutotile(ctx, x, y, imgs, walls, pineSet) {
      const px = x * TILE;
      const py = y * TILE;
      const isBrick = (nx, ny) => {
        const k = `${nx},${ny}`;
        return walls.has(k) && !pineSet.has(k);
      };
      const hasN = isBrick(x, y - 1);
      const hasS = isBrick(x, y + 1);
      const hasW = isBrick(x - 1, y);
      const hasE = isBrick(x + 1, y);

      // Drop shadow cast southward onto dark slate roof
      if (!hasS) {
        ctx.fillStyle = 'rgba(7, 11, 20, 0.48)';
        ctx.fillRect(px, py + TILE, TILE, 10);
      }
      if (!hasE) {
        ctx.fillStyle = 'rgba(7, 11, 20, 0.28)';
        ctx.fillRect(px + TILE, py, 6, TILE);
      }

      // Seamless 4-way tileable warm sandstone watercolor brick wall (no mirroring so mortar & snow align!)
      ctx.drawImage(imgs.tileBrickWall, px, py, TILE, TILE);

      // Subtle warm/cool edge shading + fine sepia contour on exposed wall edges (no blocky white/brown bars!)
      if (!hasN) {
        const ng = ctx.createLinearGradient(0, py, 0, py + 7);
        ng.addColorStop(0, 'rgba(241, 245, 249, 0.28)');
        ng.addColorStop(1, 'rgba(241, 245, 249, 0)');
        ctx.fillStyle = ng;
        ctx.fillRect(px, py, TILE, 7);
      }
      if (!hasS) {
        const sg = ctx.createLinearGradient(0, py + TILE - 8, 0, py + TILE);
        sg.addColorStop(0, 'rgba(38, 22, 12, 0)');
        sg.addColorStop(1, 'rgba(38, 22, 12, 0.32)');
        ctx.fillStyle = sg;
        ctx.fillRect(px, py + TILE - 8, TILE, 8);
      }
      if (!hasW) {
        const wg = ctx.createLinearGradient(px, 0, px + 6, 0);
        wg.addColorStop(0, 'rgba(241, 245, 249, 0.16)');
        wg.addColorStop(1, 'rgba(241, 245, 249, 0)');
        ctx.fillStyle = wg;
        ctx.fillRect(px, py, 6, TILE);
      }
      if (!hasE) {
        const eg = ctx.createLinearGradient(px + TILE - 6, 0, px + TILE, 0);
        eg.addColorStop(0, 'rgba(38, 22, 12, 0)');
        eg.addColorStop(1, 'rgba(38, 22, 12, 0.24)');
        ctx.fillStyle = eg;
        ctx.fillRect(px + TILE - 6, py, 6, TILE);
      }
      ctx.strokeStyle = 'rgba(48, 30, 18, 0.65)';
      ctx.lineWidth = 1.5;
      if (!hasN) { ctx.beginPath(); ctx.moveTo(px, py + 0.75); ctx.lineTo(px + TILE, py + 0.75); ctx.stroke(); }
      if (!hasS) { ctx.beginPath(); ctx.moveTo(px, py + TILE - 0.75); ctx.lineTo(px + TILE, py + TILE - 0.75); ctx.stroke(); }
      if (!hasW) { ctx.beginPath(); ctx.moveTo(px + 0.75, py); ctx.lineTo(px + 0.75, py + TILE); ctx.stroke(); }
      if (!hasE) { ctx.beginPath(); ctx.moveTo(px + TILE - 0.75, py); ctx.lineTo(px + TILE - 0.75, py + TILE); ctx.stroke(); }
    }

    drawHouseChimney(ctx, s, imgs) {
      const gx = s.goal.gx * TILE;
      const gy = s.goal.gy * TILE;
      const cx = gx + TILE / 2;
      const cy = gy + TILE / 2;

      ctx.save();
      // Soft drop shadow underneath the watercolor house roof
      ctx.fillStyle = 'rgba(8, 12, 22, 0.42)';
      ctx.beginPath();
      ctx.roundRect(gx - 12, gy - 6, TILE + 28, TILE + 22, 12);
      ctx.fill();

      // Hand-painted watercolor house roof sprite beneath the chimney!
      if (imgs.house && imgs.house.complete && imgs.house.naturalWidth > 0) {
        ctx.drawImage(imgs.house, gx - 20, gy - 18, TILE + 40, TILE + 36);
      }

      // Extra inviting hearth glow when unlocked
      if (s.goal.open) {
        const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 68);
        glow.addColorStop(0, 'rgba(251, 191, 36, 0.65)');
        glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(gx - 38, gy - 38, TILE + 76, TILE + 76);
      }

      // Chimney sprite centered right on the house gable
      const chimney = s.goal.open ? imgs.chimneyOpen : imgs.chimneyClosed;
      if (isReady(chimney)) ctx.drawImage(chimney, gx + 8, gy + 6, TILE - 16, TILE - 16);

      ctx.restore();
    }

    drawChimneySmoke(ctx, s) {
      if (s.chimneySmoke.length === 0) return;
      ctx.fillStyle = '#f8fafc';
      for (const sm of s.chimneySmoke) {
        ctx.globalAlpha = Math.max(0, (sm.life / sm.maxLife) * 0.55);
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // --- Cached layers & sprites ---
    // Cheap fingerprint of everything baked into the background; it changes only when the level really changes
    staticHash(scale) {
      const s = this.state;
      let h = 17;
      for (let y = 0; y < ROWS; y++) {
        const row = s.floor[y];
        for (let x = 0; x < COLS; x++) {
          const f = row[x];
          h = (h * 31 + (f === 'snow' ? 1 : f === 'ice' ? 2 : f === 'cracked' ? 3 : 4)) | 0;
        }
      }
      for (const d of s.doors) h = (h * 31 + (d.open ? 1 : 2)) | 0;
      for (const sw of s.switchesRed) h = (h * 31 + (sw.pressed ? 1 : 2)) | 0;
      for (const sw of s.switchesBlue) h = (h * 31 + (sw.pressed ? 1 : 2)) | 0;
      return `${h}|${s.goal.open}|${this.levelId}|${scale}|${window.LSX.imagesLoaded || 0}`;
    }

    updateBackground(scale) {
      const hash = this.staticHash(scale);
      if (this.bgCanvas && this.bgHash === hash) return;
      this.bgHash = hash;
      const s = this.state;
      const imgs = window.LSX.images;
      const k = Math.min(scale, Math.sqrt(MAX_BG_PIXELS / (W * H)));
      const pw = Math.ceil(W * k);
      const ph = Math.ceil(H * k);
      if (!this.bgCanvas) this.bgCanvas = document.createElement('canvas');
      if (this.bgCanvas.width !== pw || this.bgCanvas.height !== ph) {
        this.bgCanvas.width = pw;
        this.bgCanvas.height = ph;
      }
      this.bgScale = k;
      const ctx = this.bgCanvas.getContext('2d', { alpha: false });
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#182338';
      ctx.fillRect(0, 0, W, H);

      // 1. Floor tiles (RICH DARK SLATE ROOF so white snowstorm & colorful sprites POP!)
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const ft = s.floor[y][x];
          const px = x * TILE;
          const py = y * TILE;
          if (ft === 'hole') {
            ctx.fillStyle = '#090e1a';
            ctx.fillRect(px, py, TILE, TILE);
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 3;
            ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
          } else if (ft === 'ice') {
            ctx.drawImage(imgs.tileIce, px, py, TILE, TILE);
          } else if (ft === 'cracked') {
            ctx.drawImage(imgs.tileCracked, px, py, TILE, TILE);
          } else {
            ctx.drawImage(imgs.tileRoofDark, px, py, TILE, TILE);
          }
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, TILE, TILE);
        }
      }

      // 2. Autotiled continuous brick walls (pines sit on dark cobblestone floor, never on top of walls!)
      const pineSet = new Set(s.pines.map((p) => `${p.gx},${p.gy}`));
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          const k = `${x},${y}`;
          if (s.walls.has(k) && !pineSet.has(k)) {
            this.drawWallAutotile(ctx, x, y, imgs, s.walls, pineSet);
          }
        }
      }

      // 3. Switches
      for (const sw of s.switchesRed) {
        ctx.drawImage(imgs.switchRed, sw.gx * TILE + 6, sw.gy * TILE + 6, TILE - 12, TILE - 12);
        if (sw.pressed) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(sw.gx * TILE + TILE / 2, sw.gy * TILE + TILE / 2, 23, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      for (const sw of s.switchesBlue) {
        ctx.drawImage(imgs.switchBlue, sw.gx * TILE + 6, sw.gy * TILE + 6, TILE - 12, TILE - 12);
        if (sw.pressed) {
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(sw.gx * TILE + TILE / 2, sw.gy * TILE + TILE / 2, 23, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 4. Doors
      for (const d of s.doors) {
        this.drawCandyDoor(ctx, d);
      }

      // 5. Chimney sitting on a cozy little gable house rooftop!
      this.drawHouseChimney(ctx, s, imgs);

      // 6. Pines enclosed by walls/pines never touch anything that moves, so they can be baked in
      this.edgePines = [];
      for (const pine of s.pines) {
        let open = false;
        for (let dy = -1; dy <= 1 && !open; dy++) {
          for (let dx = -1; dx <= 1 && !open; dx++) {
            const nx = pine.gx + dx;
            const ny = pine.gy + dy;
            if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
            open = !s.walls.has(`${nx},${ny}`);
          }
        }
        if (open) this.edgePines.push(pine);
        else if (isReady(imgs.pine)) ctx.drawImage(imgs.pine, pine.gx * TILE - 16, pine.gy * TILE - 16, TILE + 32, TILE + 32);
      }
    }

    // Draws a sprite from a copy that was scaled once to its exact on-screen size
    drawSprite(ctx, img, x, y, w, h) {
      if (!isReady(img)) return;
      let c = this.spriteCache.get(img);
      if (!c) {
        c = makeCanvas(w * this.spriteScale, h * this.spriteScale);
        const cx = c.getContext('2d');
        cx.imageSmoothingEnabled = true;
        cx.imageSmoothingQuality = 'high';
        cx.drawImage(img, 0, 0, c.width, c.height);
        this.spriteCache.set(img, c);
      }
      ctx.drawImage(c, x, y, w, h);
    }

    // Fairy lights: each blink state is painted once and then reused
    drawLasers(ctx, s) {
      if (s.lasers.length === 0) return;
      const k = this.spriteScale;
      const key = `${this.levelId}|${k}`;
      if (!this.laserCache || this.laserCache.key !== key) this.laserCache = { key, frames: {} };
      const phase = s.lasers[0].phase;
      const pulse = phase === 'warn' ? Math.floor((s.time * 30 * 4) / (Math.PI * 2)) % 4 : 0;
      const id = phase + pulse;
      let frame = this.laserCache.frames[id];
      if (!frame) {
        frame = this.getLaserRuns(s.lasers).map((run) => {
          const pad = 24; // Room for the sagging cord & bulb glow
          const x = run.gx0 * TILE - pad;
          const y = run.gy0 * TILE - pad;
          const w = (run.gx1 - run.gx0 + 1) * TILE + pad * 2;
          const h = (run.gy1 - run.gy0 + 1) * TILE + pad * 2;
          const c = makeCanvas(w * k, h * k);
          const cx = c.getContext('2d');
          cx.setTransform(c.width / w, 0, 0, c.height / h, (-x * c.width) / w, (-y * c.height) / h);
          this.drawFairyLaserRun(cx, run, (pulse * Math.PI * 2) / (4 * 30));
          return { c, x, y, w, h };
        });
        this.laserCache.frames[id] = frame;
      }
      for (const f of frame) ctx.drawImage(f.c, f.x, f.y, f.w, f.h);
    }

    drawLightMask(s, v) {
      const { cw, ch, tipsy, tSec, pcx, pcy } = v;
      const lctx = this.lightCtx;
      const unit = 0.5 / v.sc; // Half a pixel per world unit is plenty for soft light
      const lw = Math.max(1, Math.ceil(cw * unit));
      const lh = Math.max(1, Math.ceil(ch * unit));
      if (this.lightCanvas.width !== lw || this.lightCanvas.height !== lh) {
        this.lightCanvas.width = lw;
        this.lightCanvas.height = lh;
      }

      // Nearly pitch black outside light pools when tipsy/drunk!
      const darkAlpha = 0.76 + tipsy * 0.20; // 0.76 normal -> 0.96 almost completely dark at 4 mugs!
      lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.globalCompositeOperation = 'copy';
      lctx.fillStyle = `rgba(3, 5, 12, ${darkAlpha.toFixed(3)})`;
      lctx.fillRect(0, 0, lw, lh);

      lctx.globalCompositeOperation = 'destination-out';
      v.applyCamera(lctx, unit);

      // Santa's warm lantern circle (shrinks & flickers when drinking mulled wine)
      if (s.player.scale > 0.02) {
        const lFlick = tipsy > 0.01
          ? (1 + (Math.sin(tSec * 8.3) * 0.07 + Math.cos(tSec * 14.1) * 0.04) * tipsy)
          : 1;
        const innerR = (48 - tipsy * 20) * lFlick;
        const outerR = (224 - tipsy * 96) * lFlick; // 224 normal -> ~128 tight tunnel at 4 mugs!
        const sg = lctx.createRadialGradient(pcx, pcy, innerR, pcx, pcy, outerR);
        sg.addColorStop(0, 'rgba(0,0,0,1)');
        sg.addColorStop(0.5, 'rgba(0,0,0,0.68)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = sg;
        lctx.fillRect(pcx - outerR, pcy - outerR, outerR * 2, outerR * 2);
      }

      // Watchdog's lamp beam ONLY (the dog body itself stays unlit in shadow!)
      for (const b of v.beams) {
        lctx.save();
        lctx.translate(b.x, b.y);
        lctx.rotate(b.angle);
        const cg = lctx.createLinearGradient(16, 0, TILE + 76, 0);
        cg.addColorStop(0, 'rgba(0,0,0,1)');
        cg.addColorStop(0.68, 'rgba(0,0,0,0.78)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = cg;
        lctx.beginPath();
        lctx.moveTo(16, -12);
        lctx.lineTo(TILE + 76, -48);
        lctx.lineTo(TILE + 76, 48);
        lctx.lineTo(16, 12);
        lctx.closePath();
        lctx.fill();
        lctx.restore();
      }

      // Open chimney gentle warm hearth pool
      if (s.goal.open) {
        const gcx = s.goal.gx * TILE + TILE / 2;
        const gcy = s.goal.gy * TILE + TILE / 2;
        const hg = lctx.createRadialGradient(gcx, gcy, 18, gcx, gcy, 128);
        hg.addColorStop(0, 'rgba(0,0,0,0.95)');
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = hg;
        lctx.fillRect(gcx - 128, gcy - 128, 256, 256);
      }

      // Cozy twilight storybook edge vignette in SCREEN space (fills full phone display!)
      lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.globalCompositeOperation = 'source-over';
      const vig = lctx.createRadialGradient(lw / 2, lh / 2, Math.min(lw, lh) * 0.42, lw / 2, lh / 2, Math.max(lw, lh) * 0.65);
      vig.addColorStop(0, 'rgba(15, 23, 42, 0)');
      vig.addColorStop(1, tipsy > 0.01
        ? `rgba(${Math.round(8 + tipsy * 112)}, ${Math.round(13 + tipsy * 12)}, ${Math.round(26 - tipsy * 4)}, ${(0.42 + tipsy * 0.24).toFixed(2)})`
        : 'rgba(8, 13, 26, 0.42)');
      lctx.fillStyle = vig;
      lctx.fillRect(0, 0, lw, lh);
    }

    render() {
      this.setupHiDpi();
      const ctx = this.ctx;
      const s = this.state;
      const imgs = window.LSX.images;
      if (!s) return;

      const cw = this.cssW;
      const ch = this.cssH;
      const sc = this.viewScale || 1;
      const k = sc * this.dpr; // World units -> canvas pixels
      if (this.spriteScale !== k) {
        this.spriteScale = k;
        this.spriteCache.clear();
      }
      this.updateBackground(k);

      // Progressive mulled-wine tipsy intensity (exact 1:1 step with s.gluhwein: 0/4 .. 4/4)
      const tipsy = Math.max(0, Math.min(1, (s.gluhwein || 0) / 4));
      const tSec = s.time;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'low'; // Everything below is already pre-scaled

      // Exact full-bleed "cover" camera transform (+ gentle dizzy sway when tipsy!)
      let camX = this.camX;
      let camY = this.camY;
      let swayX = 0;
      let swayY = 0;
      let tilt = 0;
      if (tipsy > 0.01) {
        swayX = Math.sin(tSec * 1.9) * 8 * tipsy;
        swayY = Math.cos(tSec * 1.3) * 5 * tipsy;
        tilt = Math.sin(tSec * 1.1) * 0.028 * tipsy;
        ctx.fillStyle = '#182338';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      } else {
        // Snap to whole pixels so the cached background is a plain 1:1 copy
        camX = Math.round(camX * k) / k;
        camY = Math.round(camY * k) / k;
      }
      const applyCamera = (c, unit) => {
        c.setTransform(unit, 0, 0, unit, 0, 0);
        if (tipsy > 0.01) {
          c.translate(cw / 2 + swayX, ch / 2 + swayY);
          c.rotate(tilt);
          c.translate(-cw / 2, -ch / 2);
        }
        c.scale(sc, sc);
        c.translate(-camX, -camY);
      };
      applyCamera(ctx, this.dpr);

      // 1.-5. Floor, walls, switches, doors, house & enclosed pines come from the cached background
      const bg = this.bgCanvas;
      ctx.drawImage(bg, 0, 0, bg.width / this.bgScale, bg.height / this.bgScale);

      // Tap-to-walk destination ring
      if (this.tapMarker) {
        const mx = this.tapMarker.gx * TILE + TILE / 2;
        const my = this.tapMarker.gy * TILE + TILE / 2;
        ctx.globalAlpha = Math.min(1, this.tapMarker.ttl * 1.5);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(mx, my, 16 + (0.7 - this.tapMarker.ttl) * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      this.drawChimneySmoke(ctx, s);

      // 6. Pickups (Gingerbread & Glühwein with gentle bobbing)
      const bob = Math.sin(s.time * 4) * 2.5;
      for (const p of s.pickups) {
        this.drawSprite(ctx, p.kind === 'cookie' ? imgs.gingerbread : imgs.gluhwein, p.gx * TILE + 10, p.gy * TILE + 10 + bob, TILE - 20, TILE - 20);
      }

      // 7. Key
      if (s.key.present) {
        const kx = s.key.gx * TILE + 8;
        const ky = s.key.gy * TILE + 8 + bob;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
        ctx.beginPath();
        ctx.arc(kx + (TILE - 16) / 2, ky + (TILE - 16) / 2, 22, 0, Math.PI * 2);
        ctx.fill();
        this.drawSprite(ctx, imgs.key, kx, ky, TILE - 16, TILE - 16);
      }

      // 8. Pushable Gifts (soft painterly glow underneath when parked on a switch - no harsh square border!)
      for (const g of s.gifts) {
        const lit = g.onRed || g.onBlue;
        if (lit) {
          const r = 38 * (0.86 + Math.sin(s.time * 4.2) * 0.14);
          ctx.drawImage(g.onRed ? this.glows.red : this.glows.blue, g.x + TILE / 2 - r, g.y + TILE / 2 - r, r * 2, r * 2);
        }
        ctx.fillStyle = 'rgba(30, 25, 40, 0.22)';
        ctx.fillRect(g.x + 8, g.y + 10, TILE - 12, TILE - 12);
        this.drawSprite(ctx, imgs.gift, g.x + 4, g.y + 4, TILE - 8, TILE - 8);
        if (lit) {
          // Delicate soft antique gold rim tucked neatly around the box
          ctx.strokeStyle = g.onRed ? 'rgba(255, 226, 156, 0.65)' : 'rgba(186, 230, 253, 0.72)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(g.x + 5, g.y + 5, TILE - 10, TILE - 10, 6);
          ctx.stroke();
        }
      }

      // 9. Fairy-light Lasers
      this.drawLasers(ctx, s);

      // 10. Patrolling Watchdogs + warm sight cone 1 tile ahead
      const beams = [];
      for (const dog of s.dogs) {
        const dcx = dog.x + TILE / 2;
        const dcy = dog.y + TILE / 2;
        const angle = dogAngle(dog);

        // Sight cone 1 tile ahead (if not blocked by wall/gift)
        const sx = dog.gx + (dog.axis === 'h' ? dog.dir : 0);
        const sy = dog.gy + (dog.axis === 'v' ? dog.dir : 0);
        if (!this.isTileBlockedForGift(sx, sy, -1)) {
          beams.push({ x: dcx, y: dcy, angle });
          ctx.save();
          ctx.translate(dcx, dcy);
          ctx.rotate(angle);
          const cone = ctx.createLinearGradient(12, 0, TILE + 26, 0);
          cone.addColorStop(0, 'rgba(251, 146, 60, 0.42)');
          cone.addColorStop(1, 'rgba(251, 146, 60, 0.05)');
          ctx.fillStyle = cone;
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.lineTo(TILE + 24, -26);
          ctx.lineTo(TILE + 24, 26);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Animated watchdog: continuous gait bobbing + wagging tail!
        const gait = Math.sin(dog.phase * 1.4);
        const wag = Math.sin(dog.phase * 2.8) * 6;
        ctx.save();
        ctx.translate(dcx, dcy - Math.abs(gait) * 2.5);
        ctx.rotate(angle + gait * 0.11);
        // Wagging fluffy tail behind the dog
        ctx.strokeStyle = '#6b4226';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.quadraticCurveTo(-26, wag * 0.6, -30, wag);
        ctx.stroke();
        this.drawSprite(ctx, imgs.watchdog, -26, -26, 52, 52);
        ctx.restore();
      }

      // 11. Santa Sanchez + Warm Lantern Glow!
      const p = s.player;
      const pcx = p.x + TILE / 2;
      const pcy = p.y + TILE / 2;
      if (p.scale > 0.02) {
        // Warm golden storybook lantern halo around Santa (shrinks & flickers warmer with mulled wine!)
        const flicker = tipsy > 0.01
          ? (1 + (Math.sin(tSec * 9.5) * 0.06 + Math.sin(tSec * 15.7) * 0.04) * tipsy)
          : 1;
        const haloR = (128 - tipsy * 42) * flicker;
        ctx.drawImage(tipsy > 0.2 ? this.glows.haloTipsy : this.glows.halo, pcx - haloR, pcy - haloR, haloR * 2, haloR * 2);

        const sp = imgs[SANTA_FRAMES[s.walkFrame % 4]];
        const drawSanta = (x, y) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.angle);
          ctx.scale(p.scale, p.scale);
          this.drawSprite(ctx, sp, -28, -28, 56, 56);
          ctx.restore();
        };
        // Subtle double-vision ghost when fully dizzy
        if (s.drunk) {
          ctx.globalAlpha = 0.28;
          drawSanta(pcx + Math.sin(tSec * 3.1) * 7, pcy + Math.cos(tSec * 2.4) * 4);
          ctx.globalAlpha = 1;
        }
        drawSanta(pcx, pcy);
      }

      // 12. Overhanging Frosted Pine Trees (drawn over Santa!), skipping those outside the camera view
      const { viewW, viewH } = this.getViewBounds();
      const margin = tipsy > 0.01 ? 48 : 0;
      const view = { x0: camX - margin, y0: camY - margin, x1: camX + viewW + margin, y1: camY + viewH + margin };
      for (const pine of this.edgePines) {
        const x = pine.gx * TILE - 16;
        const y = pine.gy * TILE - 16;
        if (x > view.x1 || y > view.y1 || x + TILE + 32 < view.x0 || y + TILE + 32 < view.y0) continue;
        this.drawSprite(ctx, imgs.pine, x, y, TILE + 32, TILE + 32);
      }

      // 13. Action particles
      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 13.5. Painterly Watercolor Snowstorm BELOW the darkness layer so flakes shine ONLY in Santa's & watchdog's light!
      this.snowOnCache = window.LSX.storage.get().snow;
      if (this.snowOnCache && this.snow) this.snow.draw(ctx, view);

      // 14. Darkness + storybook vignette, painted into ONE small screen-space mask
      this.drawLightMask(s, { cw, ch, sc, tipsy, tSec, pcx, pcy, beams, applyCamera });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.lightCanvas, 0, 0, this.canvas.width, this.canvas.height);
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Caught banner centered in SCREEN space
      if (s.deadReason) {
        const lang = window.LSX.storage.get().lang;
        const msg = window.LSX.t(lang, s.deadReason === 'dog' ? 'hud.caughtDog' : 'hud.caughtLaser');
        ctx.save();
        ctx.font = `bold ${Math.round(Math.min(cw, ch) * 0.11)}px Almendra, Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#1e1b2e';
        ctx.strokeText(msg, cw / 2, ch / 2 + 12);
        ctx.fillStyle = '#fca5a5';
        ctx.fillText(msg, cw / 2, ch / 2 + 12);
        ctx.restore();
      }
    }
  }

  window.LSX.TILE = TILE;
  window.LSX.W = W;
  window.LSX.H = H;
  window.LSX.ChristmasEngine = ChristmasEngine;
})();
