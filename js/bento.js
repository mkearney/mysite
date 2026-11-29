// Interactive tiles in the Studio grid: an ASCII noise field and a spring toy.
import { state, onFrame, on, noise3, damp, clamp, $ } from "./core.js";

export function initAscii() {
  const tile = $(".tile--ascii");
  if (!tile) return;
  const canvas = $("canvas", tile);
  const ctx = canvas.getContext("2d");
  const RAMP = " .·:-=+*%#@";
  let visible = false, W = 0, H = 0, cols = 0, rows = 0, cw = 0, ch = 0, fg = "#fff", ac = "#f80";
  let mx = -999, my = -999, heat = 0;

  const colors = () => {
    const cs = getComputedStyle(document.documentElement);
    fg = cs.getPropertyValue("--fg").trim() || "#fff";
    ac = cs.getPropertyValue("--accent").trim() || "#f80";
  };
  on("theme", () => requestAnimationFrame(colors));
  on("hue", colors);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cw = W < 500 ? 9 : 11;
    ch = cw * 1.45;
    cols = Math.ceil(W / cw);
    rows = Math.ceil(H / ch);
    ctx.font = `500 ${cw * 1.15}px "Geist Mono", ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
  };
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(tile);
  colors();

  let t = 0;
  onFrame((dt) => {
    if (!visible || !W) return;
    if (!state.reduced) t += dt;
    const r = canvas.getBoundingClientRect();
    const inside = state.mx > r.left && state.mx < r.right && state.my > r.top && state.my < r.bottom;
    heat = damp(heat, inside ? 1 : 0, 4, dt);
    mx = damp(mx, state.mx - r.left, 10, dt);
    my = damp(my, state.my - r.top, 10, dt);
    ctx.clearRect(0, 0, W, H);
    const R = Math.min(W, H) * 0.42;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * cw + cw / 2, py = y * ch + ch / 2;
        let v = noise3(x * 0.07, y * 0.11, t * 0.25) * 0.8 + 0.42;
        v += 0.12 * Math.sin(x * 0.18 + y * 0.12 - t * 1.4);
        const d = Math.hypot(px - mx, py - my);
        const bump = heat * Math.exp(-(d * d) / (R * R * 0.35));
        v += bump * 0.9;
        v = clamp(v, 0, 0.999);
        const ci = Math.floor(v * RAMP.length);
        if (ci === 0) continue;
        ctx.globalAlpha = 0.18 + v * 0.75;
        ctx.fillStyle = bump > 0.35 && ci > 6 ? ac : fg;
        ctx.fillText(RAMP[ci], px, py);
      }
    }
    ctx.globalAlpha = 1;
  });
}

export function initSpring() {
  const tile = $(".tile--spring");
  if (!tile) return;
  const svg = $(".spring", tile), ball = $(".spring__ball", tile), line = $(".spring__line", tile), anchor = $(".spring__anchor", tile);
  const K = 170, C = 9;
  let ax = 0, ay = 0, x = 0, y = 0, vx = 0, vy = 0, drag = false, ox = 0, oy = 0, visible = false;

  const layout = () => {
    const r = svg.getBoundingClientRect();
    ax = r.width / 2;
    ay = r.height / 2;
    anchor.setAttribute("cx", ax);
    anchor.setAttribute("cy", ay);
  };
  new ResizeObserver(layout).observe(svg);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(tile);

  // A little nudge when it scrolls into view, so people notice it moves.
  let nudged = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !nudged && !state.reduced) {
      nudged = true;
      setTimeout(() => { vx = 900; vy = -500; }, 600);
    }
  }, { threshold: 0.6 }).observe(tile);

  ball.addEventListener("pointerdown", (e) => {
    drag = true;
    ball.setPointerCapture(e.pointerId);
    const r = svg.getBoundingClientRect();
    ox = e.clientX - r.left - (ax + x);
    oy = e.clientY - r.top - (ay + y);
    tile.classList.add("is-dragging");
  });
  ball.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const r = svg.getBoundingClientRect();
    const nx = e.clientX - r.left - ox - ax, ny = e.clientY - r.top - oy - ay;
    vx = (nx - x) * 60;
    vy = (ny - y) * 60;
    // Rubber band: harder to pull the further you go.
    const d = Math.hypot(nx, ny), lim = Math.min(r.width, r.height) * 0.6;
    const k = d > 0 ? (lim * Math.tanh(d / lim)) / d : 1;
    x = nx * k;
    y = ny * k;
  });
  const up = () => { drag = false; tile.classList.remove("is-dragging"); };
  ball.addEventListener("pointerup", up);
  ball.addEventListener("pointercancel", up);

  onFrame((dt) => {
    if (!visible) return;
    if (!drag) {
      // Semi-implicit Euler, substepped so it stays stable.
      const n = 4, h = dt / n;
      for (let i = 0; i < n; i++) {
        vx += (-K * x - C * vx) * h;
        vy += (-K * y - C * vy) * h;
        x += vx * h;
        y += vy * h;
      }
    }
    const stretch = clamp(Math.hypot(vx, vy) / 2500, 0, 0.35);
    const ang = Math.atan2(vy, vx);
    ball.setAttribute("cx", ax + x);
    ball.setAttribute("cy", ay + y);
    ball.style.transformOrigin = `${ax + x}px ${ay + y}px`;
    ball.style.transform = `rotate(${ang}rad) scale(${1 + stretch}, ${1 - stretch * 0.7})`;
    line.setAttribute("x1", ax);
    line.setAttribute("y1", ay);
    line.setAttribute("x2", ax + x);
    line.setAttribute("y2", ay + y);
  });
}
