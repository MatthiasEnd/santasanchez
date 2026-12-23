// Shared painterly watercolor snowstorm system (used in both Main Menu & Gameplay)
// Replaces hard circles/lines with soft pigment-bloom flakes, delicate hand-drawn
// rotating snowflakes, gentle wind gusts, and curved translucent mist wisps.
window.LSX = window.LSX || {};

(function () {
  function makeSoftBloomSprite(size, innerAlpha, rimTint) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const r = size / 2;

    // 3 slightly offset translucent watercolor blobs (organic hand-dabbed edge!)
    const offsets = [
      [0, 0, r * 0.88],
      [-r * 0.14, r * 0.08, r * 0.62],
      [r * 0.12, -r * 0.1, r * 0.56],
    ];
    for (const [ox, oy, rr] of offsets) {
      const g = ctx.createRadialGradient(r + ox, r + oy, rr * 0.08, r + ox, r + oy, rr);
      g.addColorStop(0, `rgba(255, 252, 246, ${innerAlpha})`);
      g.addColorStop(0.55, `rgba(232, 241, 252, ${innerAlpha * 0.55})`);
      g.addColorStop(0.82, rimTint);
      g.addColorStop(1, 'rgba(210, 226, 244, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(r + ox, r + oy, rr, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }

  function makeCrystalSprite(size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    const rad = size * 0.36;

    // Soft halo underneath
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, size * 0.48);
    g.addColorStop(0, 'rgba(255, 253, 248, 0.55)');
    g.addColorStop(1, 'rgba(220, 234, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Delicate 6-arm watercolor snowflake crystal
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255, 252, 246, 0.85)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.lineWidth = Math.max(1.2, size * 0.045);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -rad);
      ctx.stroke();

      // Tiny side feathers
      ctx.lineWidth = Math.max(1.0, size * 0.03);
      ctx.beginPath();
      ctx.moveTo(0, -rad * 0.55);
      ctx.lineTo(-rad * 0.25, -rad * 0.78);
      ctx.moveTo(0, -rad * 0.55);
      ctx.lineTo(rad * 0.25, -rad * 0.78);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    return c;
  }

  // One painted wind wisp, stretched & faded per instance (instead of 6 huge gradient strokes per frame)
  function makeWispSprite() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, 'rgba(235, 243, 252, 0)');
    g.addColorStop(0.35, 'rgba(235, 243, 252, 1)');
    g.addColorStop(0.7, 'rgba(220, 234, 248, 0.7)');
    g.addColorStop(1, 'rgba(235, 243, 252, 0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.bezierCurveTo(84, 13, 169, 51, 256, 26);
    ctx.stroke();
    return c;
  }

  let cachedSprites = null;
  function getSprites() {
    if (cachedSprites) return cachedSprites;
    cachedSprites = {
      far: makeSoftBloomSprite(20, 0.48, 'rgba(196, 214, 235, 0.14)'),
      mid: makeSoftBloomSprite(28, 0.72, 'rgba(210, 226, 246, 0.20)'),
      near: makeSoftBloomSprite(36, 0.82, 'rgba(218, 232, 248, 0.24)'),
      crystal: makeCrystalSprite(32),
      wisp: makeWispSprite(),
    };
    return cachedSprites;
  }

  class WatercolorSnow {
    constructor(width, height, count) {
      this.w = width;
      this.h = height;
      this.time = Math.random() * 100;
      this.density = 1; // 0..1: share of flakes in use (lowered on slow devices)
      this.flakes = [];
      this.wisps = [];

      const total = count || 95;
      for (let i = 0; i < total; i++) {
        const r = Math.random();
        const kind = r < 0.52 ? 'far' : r < 0.82 ? 'mid' : r < 0.92 ? 'near' : 'crystal';
        this.flakes.push(this.createFlake(kind, true));
      }

      // Soft curved watercolor wind wisps drifting lazily across
      for (let i = 0; i < 6; i++) {
        this.wisps.push(this.createWisp(true));
      }
    }

    createFlake(kind, scatterY) {
      const specs = {
        far: { size: [6, 12], vy: [16, 28], vx: [-14, -26], alpha: [0.35, 0.58] },
        mid: { size: [10, 18], vy: [28, 46], vx: [-26, -46], alpha: [0.55, 0.78] },
        near: { size: [16, 26], vy: [42, 68], vx: [-42, -70], alpha: [0.55, 0.82] },
        crystal: { size: [14, 24], vy: [26, 48], vx: [-28, -54], alpha: [0.65, 0.90] },
      }[kind];

      const rand = (a, b) => a + Math.random() * (b - a);
      return {
        kind,
        x: Math.random() * (this.w + 180) - 40,
        y: scatterY ? Math.random() * this.h : -30 - Math.random() * 40,
        size: rand(specs.size[0], specs.size[1]),
        vx: rand(specs.vx[0], specs.vx[1]),
        vy: rand(specs.vy[0], specs.vy[1]),
        alpha: rand(specs.alpha[0], specs.alpha[1]),
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: rand(12, 30),
        rot: Math.random() * Math.PI * 2,
        rotSpeed: rand(-1.1, 1.1),
      };
    }

    createWisp(scatterX) {
      return {
        x: scatterX ? Math.random() * (this.w + 300) : this.w + 120 + Math.random() * 180,
        y: 40 + Math.random() * (this.h - 80),
        len: 150 + Math.random() * 180,
        amp: 10 + Math.random() * 18,
        vx: -90 - Math.random() * 75,
        alpha: 0.08 + Math.random() * 0.09,
        phase: Math.random() * Math.PI * 2,
        thick: 6 + Math.random() * 10,
      };
    }

    update(dtSec) {
      this.time += dtSec;
      // Gentle breathing wind gust (calms down and swells organically like real winter wind)
      const gust = 0.72 + Math.sin(this.time * 0.55) * 0.35 + Math.sin(this.time * 1.3) * 0.14;

      const active = Math.ceil(this.flakes.length * this.density);
      for (let i = 0; i < active; i++) {
        const f = this.flakes[i];
        f.swayPhase += dtSec * (f.kind === 'far' ? 1.1 : 1.7);
        const driftX = (f.vx * gust) + Math.sin(f.swayPhase) * f.swayAmp;
        const driftY = f.vy * (0.9 + Math.cos(f.swayPhase * 0.8) * 0.12);
        f.x += driftX * dtSec;
        f.y += driftY * dtSec;
        f.rot += f.rotSpeed * dtSec;

        if (f.x < -40 || f.y > this.h + 40) {
          Object.assign(f, this.createFlake(f.kind, false));
          if (Math.random() < 0.35) {
            f.x = this.w + 15 + Math.random() * 40;
            f.y = Math.random() * this.h * 0.8;
          }
        }
      }

      for (const ws of this.wisps) {
        ws.x += ws.vx * gust * dtSec;
        ws.phase += dtSec * 1.4;
        if (ws.x + ws.len < -80) {
          Object.assign(ws, this.createWisp(false));
        }
      }
    }

    // view (optional): visible world rectangle, flakes outside are skipped
    draw(ctx, view) {
      const sp = getSprites();

      // 1. Curved soft translucent watercolor wind wisps
      for (const ws of this.wisps) {
        if (view && (ws.x > view.x1 || ws.x + ws.len < view.x0)) continue;
        const h = 64 * (ws.thick / 11);
        ctx.globalAlpha = ws.alpha;
        ctx.drawImage(sp.wisp, ws.x, ws.y + Math.sin(ws.phase) * 6 - h / 2, ws.len, h);
      }

      // 2. Soft watercolor flakes & delicate rotating crystals
      const active = Math.ceil(this.flakes.length * this.density);
      for (let i = 0; i < active; i++) {
        const f = this.flakes[i];
        if (view && (f.x < view.x0 - 20 || f.x > view.x1 + 20 || f.y < view.y0 - 20 || f.y > view.y1 + 20)) continue;
        const img = sp[f.kind];
        ctx.globalAlpha = f.alpha;
        if (f.kind === 'crystal') {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(img, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(img, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  window.LSX.WatercolorSnow = WatercolorSnow;
})();
