// Procedural cover art. Each project gets a seed, a hue and a style, so the
// template looks finished before you have a single screenshot to show.
// Swap any <canvas data-art> for an <img> when you have real images.
import { onFrame, noise3, rng, oklch, css, state, damp } from "./core.js";

const TAU = Math.PI * 2;

function palette(hue) {
  return {
    bg: css(oklch(0.2, 0.035, hue)),
    bg2: css(oklch(0.27, 0.06, hue)),
    fg: (a = 1) => css(oklch(0.94, 0.05, hue), a),
    ac: (a = 1) => css(oklch(0.78, 0.16, hue + 35), a),
    ac2: (a = 1) => css(oklch(0.68, 0.18, hue - 30), a),
  };
}

const styles = {
  flow(ctx, w, h, t, r, c) {
    const n = 240, steps = 46, s = 0.0022 * (900 / Math.max(w, 1)) * 1.2;
    ctx.lineWidth = Math.max(1, w / 600);
    for (let i = 0; i < n; i++) {
      let x = r[i * 2] * w, y = r[i * 2 + 1] * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < steps; k++) {
        const a = noise3(x * s, y * s, t * 0.06) * TAU * 1.4;
        x += Math.cos(a) * w * 0.006;
        y += Math.sin(a) * w * 0.006;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 9 === 0 ? c.ac(0.9) : c.fg(0.12 + (i % 5) * 0.06);
      ctx.stroke();
    }
  },

  topo(ctx, w, h, t, r, c) {
    const cx = w * (0.35 + r[0] * 0.3), cy = h * (0.4 + r[1] * 0.2);
    const rings = 30, maxR = Math.hypot(w, h) * 0.62;
    for (let k = rings; k > 0; k--) {
      const base = (k / rings) * maxR;
      ctx.beginPath();
      for (let j = 0; j <= 160; j++) {
        const a = (j / 160) * TAU;
        const nx = Math.cos(a), ny = Math.sin(a);
        const rr = base * (1 + 0.28 * noise3(nx * 1.2 + 3, ny * 1.2 + 7, k * 0.06 + t * 0.12));
        const x = cx + nx * rr, y = cy + ny * rr * 0.8;
        j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      const major = k % 5 === 0;
      ctx.lineWidth = (major ? 2 : 1) * Math.max(1, w / 700);
      ctx.strokeStyle = major ? c.ac(0.85) : c.fg(0.18 + (1 - k / rings) * 0.25);
      ctx.stroke();
    }
  },

  grid(ctx, w, h, t, r, c) {
    const cols = 42, cell = w / cols, rows = Math.ceil(h / cell);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let v = noise3(x * 0.09, y * 0.09, t * 0.35) * 0.9 + 0.5;
        v += 0.35 * Math.sin((x + y) * 0.25 - t * 2.2 + r[0] * 10) * Math.exp(-(((x - cols * r[1]) ** 2) / 300));
        v = Math.max(0, Math.min(1, v));
        const rad = cell * 0.08 + cell * 0.34 * v * v;
        ctx.fillStyle = v > 0.82 ? c.fg(0.95) : v > 0.6 ? c.ac(0.45 + v * 0.5) : c.fg(0.08 + v * 0.18);
        ctx.beginPath();
        ctx.arc(x * cell + cell / 2, y * cell + cell / 2, rad, 0, TAU);
        ctx.fill();
      }
    }
  },

  orbit(ctx, w, h, t, r, c) {
    const cx = w * 0.56, cy = h * 0.5, s = Math.min(w, h);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 0.22);
    g.addColorStop(0, c.ac(0.95));
    g.addColorStop(1, c.ac(0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.22, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const rx = s * (0.14 + i * 0.075), ry = rx * (0.36 + r[i] * 0.2);
      const rot = r[i + 9] * Math.PI + t * 0.03 * (i % 2 ? 1 : -1);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = c.fg(0.12 + (i % 3) * 0.08);
      ctx.lineWidth = Math.max(1, w / 800);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
      ctx.stroke();
      const dots = 1 + (i % 3);
      for (let d = 0; d < dots; d++) {
        const a = t * (0.5 - i * 0.04) + (d / dots) * TAU + r[i + 18] * TAU;
        ctx.fillStyle = i % 3 === 0 ? c.ac() : c.fg(0.9);
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rx, Math.sin(a) * ry, Math.max(2, s * 0.008 + (i % 2) * s * 0.005), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  },

  bars(ctx, w, h, t, r, c) {
    const n = 56, gap = w / n, bw = gap * 0.5, mid = h * 0.55;
    for (let i = 0; i < n; i++) {
      const v = 0.5 + 0.5 * noise3(i * 0.08, t * 0.5, r[0] * 10);
      const env = Math.sin((i / (n - 1)) * Math.PI) ** 0.6;
      const bh = h * 0.06 + h * 0.62 * v * v * env;
      const x = i * gap + (gap - bw) / 2;
      ctx.fillStyle = i % 7 === 3 ? c.ac(0.95) : c.fg(0.2 + v * 0.55);
      roundRect(ctx, x, mid - bh * 0.62, bw, bh * 0.62, bw / 2);
      ctx.fillStyle = c.fg(0.07 + v * 0.1);
      roundRect(ctx, x, mid + 6, bw, bh * 0.3, bw / 2);
    }
    ctx.fillStyle = c.fg(0.25);
    ctx.fillRect(0, mid + 2, w, 1);
  },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  ctx.fill();
}

export function drawArt(ctx, w, h, { style, seed, hue }, t) {
  const c = palette(hue);
  const r = rngCache(seed);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, c.bg2);
  g.addColorStop(1, c.bg);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  (styles[style] || styles.flow)(ctx, w, h, t, r, c);
}

const cache = new Map();
function rngCache(seed) {
  if (!cache.has(seed)) {
    const R = rng(seed);
    cache.set(seed, Float32Array.from({ length: 600 }, R));
  }
  return cache.get(seed);
}

// Keeps every <canvas data-art> sized, animated while visible, and paused otherwise.
const pieces = new Set();
export function registerArt(canvas, opts = {}) {
  const p = {
    canvas,
    ctx: canvas.getContext("2d"),
    style: opts.style || canvas.dataset.art,
    seed: opts.seed || canvas.dataset.seed,
    hue: opts.hue ?? +canvas.dataset.hue,
    visible: false,
    t: (rng(canvas.dataset.seed || "x")() * 100) | 0,
    speed: 1,
    targetSpeed: 1,
    w: 0,
    h: 0,
  };
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    p.w = canvas.clientWidth;
    p.h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(p.w * dpr));
    canvas.height = Math.max(1, Math.round(p.h * dpr));
    p.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(p);
  };
  p.ro = new ResizeObserver(resize);
  p.ro.observe(canvas);
  p.io = new IntersectionObserver(([e]) => (p.visible = e.isIntersecting), { rootMargin: "80px" });
  p.io.observe(canvas);
  pieces.add(p);
  return {
    set(o) { Object.assign(p, o); p.drawn = false; draw(p); },
    refresh: resize,
    boost(v) { p.targetSpeed = v; },
    destroy() { p.ro.disconnect(); p.io.disconnect(); pieces.delete(p); },
  };
}
const draw = (p) => p.w && drawArt(p.ctx, p.w, p.h, p, p.t);

let acc = 0;
onFrame((dt) => {
  acc += dt;
  if (acc < 1 / 40) return; // 40fps is plenty for slow generative motion
  const step = acc;
  acc = 0;
  for (const p of pieces) {
    if (!p.visible) continue;
    p.speed = damp(p.speed, p.targetSpeed, 4, step);
    if (!state.reduced) p.t += step * p.speed;
    else if (p.drawn) continue;
    draw(p);
    p.drawn = true;
  }
});

export function initArt() {
  document.querySelectorAll("canvas[data-art]").forEach((c) => {
    const art = registerArt(c);
    const card = c.closest(".card");
    if (card) {
      card.addEventListener("pointerenter", () => art.boost(4));
      card.addEventListener("pointerleave", () => art.boost(1));
    }
  });
}
