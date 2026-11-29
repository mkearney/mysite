// Smooth scrolling, scroll-linked effects, the cursor, magnetic buttons,
// text scramble, reveals, and the loader.
import { state, onFrame, emit, on, damp, clamp, lerp, $, $$ } from "./core.js";

// ---------------------------------------------------------------------------
// Smooth scroll. Native scroll stays in charge (keyboard, scrollbar, touch);
// we only smooth out mouse wheels on devices with a fine pointer.
// ---------------------------------------------------------------------------
export function initSmoothScroll() {
  let target = window.scrollY, current = target, active = false, locked = false;
  const max = () => document.documentElement.scrollHeight - window.innerHeight;
  const enabled = () => !state.reduced && state.fine;

  window.addEventListener(
    "wheel",
    (e) => {
      if (locked || !enabled() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.target.closest?.("[data-native-scroll]")) return;
      e.preventDefault();
      let d = e.deltaY;
      if (e.deltaMode === 1) d *= 32;
      else if (e.deltaMode === 2) d *= window.innerHeight;
      if (!active) current = target = window.scrollY;
      target = clamp(target + d, 0, max());
      active = true;
    },
    { passive: false }
  );
  window.addEventListener("scroll", () => {
    if (!active) current = target = window.scrollY;
  }, { passive: true });

  onFrame((dt) => {
    const y = window.scrollY;
    state.velocity = damp(state.velocity, (y - state.scroll) / Math.max(dt, 1e-3), 8, dt);
    state.scroll = y;
    if (!active) return;
    current = damp(current, target, 8.5, dt);
    if (Math.abs(target - current) < 0.5) {
      current = target;
      active = false;
    }
    window.scrollTo(0, current);
  });

  const api = {
    to(y) {
      y = clamp(y, 0, max());
      if (!enabled()) return window.scrollTo({ top: y, behavior: state.reduced ? "auto" : "smooth" });
      if (!active) current = window.scrollY;
      target = y;
      active = true;
    },
    lock(v) {
      locked = v;
      active = false;
      document.documentElement.classList.toggle("is-locked", v);
    },
  };

  // In-page links glide instead of jump.
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").startsWith("#/")) return;
    const id = a.getAttribute("href").slice(1);
    const el = id ? document.getElementById(id) : document.body;
    if (!el) return;
    e.preventDefault();
    const y = id === "top" || !id ? 0 : el.getBoundingClientRect().top + window.scrollY;
    api.to(id === "contact" ? max() : y);
    history.replaceState(null, "", id && id !== "top" ? `#${id}` : location.pathname);
  });
  return api;
}

// ---------------------------------------------------------------------------
// Scroll-linked effects: progress bar, HUD, marquee, manifesto, cards.
// ---------------------------------------------------------------------------
export function initScrollFX() {
  const bar = $(".progress i");
  const hudNum = $(".hud__num"), hudLabel = $(".hud__label");
  const sections = $$("[data-section]");

  // Which section are we in? Pick the one crossing 40% of the viewport.
  let current = null;
  const setSection = (s) => {
    if (s === current) return;
    current = s;
    const hud = $(".hud__section");
    hud.classList.remove("is-swap");
    void hud.offsetWidth;
    hud.classList.add("is-swap");
    hudNum.textContent = s.dataset.section;
    hudLabel.textContent = s.dataset.label;
  };

  // Marquee
  const rows = $$(".marquee__row").map((row) => ({
    row,
    track: $(".marquee__track", row),
    dir: +row.dataset.dir,
    x: 0,
    w: 0,
  }));
  const measure = () => rows.forEach((r) => (r.w = r.track.scrollWidth / 3));
  measure();
  window.addEventListener("resize", measure);
  document.fonts?.ready.then(measure);
  let skew = 0;
  const marquee = $(".marquee");
  let marqueeVisible = true;
  new IntersectionObserver(([e]) => (marqueeVisible = e.isIntersecting)).observe(marquee);

  // Manifesto words
  const text = $("[data-words]");
  const words = text.textContent.split(/\s+/);
  text.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
  const wordEls = $$(".w", text);
  const wordState = wordEls.map(() => 0);

  // Stacked cards
  const cards = $$(".card");

  let cardTops = [];
  const readTops = () => (cardTops = cards.map((c) => parseFloat(getComputedStyle(c).top) || 0));
  readTops();
  window.addEventListener("resize", readTops);

  // Footer slides up from under the page (unless it's taller than the screen).
  const root = document.documentElement;
  const main = $("main"), footer = $(".footer");
  const fitFooter = () =>
    footer.classList.toggle("is-tall", $(".footer__inner").offsetHeight + $(".footer__mark").offsetHeight > window.innerHeight);
  fitFooter();
  window.addEventListener("resize", fitFooter);
  // The footer sits behind the page until revealed, so the browser won't scroll
  // to it for keyboard focus on its own. Do it for them.
  footer.addEventListener("focusin", () => {
    if (main.getBoundingClientRect().bottom > 1) window.scrollTo(0, document.documentElement.scrollHeight);
  });
  document.fonts?.ready.then(fitFooter);

  onFrame((dt) => {
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? state.scroll / max : 0})`;

    const mainBottom = main.getBoundingClientRect().bottom;
    root.classList.toggle("on-footer", mainBottom < 40);
    for (let i = sections.length - 1; i >= 0; i--) {
      const top = sections[i] === footer ? mainBottom : sections[i].getBoundingClientRect().top;
      if (top < vh * 0.45) {
        setSection(sections[i]);
        break;
      }
    }

    // Marquee runs faster and leans when you scroll hard.
    const v = state.velocity;
    skew = damp(skew, clamp(v / 300, -8, 8), 6, dt);
    if (marqueeVisible) {
      const boost = 1 + Math.min(Math.abs(v) / 400, 6);
      rows.forEach((r) => {
        if (!state.reduced) r.x += r.dir * 40 * boost * dt * (v < -20 ? -1 : 1);
        if (r.w) r.x = ((r.x % r.w) + r.w) % r.w;
        r.track.style.transform = `translate3d(${-r.x}px,0,0) skewX(${state.reduced ? 0 : -skew}deg)`;
      });
    }

    // Manifesto: words light up as the paragraph passes through the viewport.
    const tr = text.getBoundingClientRect();
    if (tr.bottom > 0 && tr.top < vh) {
      const p = clamp((vh * 0.8 - tr.top) / (tr.height + vh * 0.15));
      const n = wordEls.length;
      wordEls.forEach((el, i) => {
        const target = state.reduced ? 1 : clamp(p * n * 1.15 - i, 0, 1);
        if (Math.abs(target - wordState[i]) > 0.01) {
          wordState[i] = damp(wordState[i], target, 12, dt);
          el.style.setProperty("--o", wordState[i].toFixed(3));
        }
      });
    }

    // Cards: each one shrinks and dims as the next slides over it.
    for (let i = 0; i < cards.length - 1; i++) {
      const next = cards[i + 1].getBoundingClientRect();
      const top = cardTops[i + 1];
      const q = clamp(1 - (next.top - top) / (vh - top));
      cards[i].style.setProperty("--q", q.toFixed(4));
    }

    if (mainBottom < vh + 50) footer.style.setProperty("--reveal", clamp((vh - mainBottom) / footer.offsetHeight).toFixed(4));
  });
}

// ---------------------------------------------------------------------------
// Reveal on enter.
// ---------------------------------------------------------------------------
export function initReveals() {
  // Split headings into masked words.
  $$("[data-split]").forEach((el) => {
    const walk = (node) =>
      [...node.childNodes]
        .map((n) => {
          if (n.nodeType === 3)
            return n.textContent
              .split(/(\s+)/)
              .map((w) => (w.trim() ? `<span class="sw"><span>${w}</span></span>` : w))
              .join("");
          const clone = n.cloneNode(false);
          clone.innerHTML = walk(n);
          return clone.outerHTML;
        })
        .join("");
    el.innerHTML = walk(el);
    $$(".sw", el).forEach((w, i) => w.style.setProperty("--d", `${i * 70}ms`));
  });

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -12% 0px" }
  );
  $$("[data-reveal], [data-split], .section-head, .footer__title, .tl").forEach((el) => io.observe(el));

  // Stagger siblings that reveal together.
  $$(".bento__grid > [data-reveal]").forEach((el, i) => el.style.setProperty("--d", `${(i % 4) * 80}ms`));
  $$(".tl__row").forEach((el, i) => el.style.setProperty("--d", `${i * 90}ms`));
  $$(".note-list > li").forEach((el, i) => el.style.setProperty("--d", `${i * 70}ms`));
}

// ---------------------------------------------------------------------------
// Cursor: a dot that follows exactly and a ring that follows lazily.
// ---------------------------------------------------------------------------
export function initCursor() {
  if (!state.fine) return;
  const root = document.documentElement;
  const cur = $(".cursor"), ring = $(".cursor__ring"), dot = $(".cursor__dot"), label = $(".cursor__label");
  root.classList.add("has-cursor");
  let rx = state.mx, ry = state.my, scale = 1;

  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest?.("[data-cursor], a, button, input, [role=tab]");
    cur.classList.remove("is-link", "is-label", "is-text");
    label.textContent = "";
    if (!t) return;
    if (t.matches("input")) return cur.classList.add("is-text");
    if (t.dataset.cursor) {
      cur.classList.add("is-label");
      label.textContent = t.dataset.cursor;
    } else cur.classList.add("is-link");
  });
  document.addEventListener("pointerdown", () => cur.classList.add("is-down"));
  document.addEventListener("pointerup", () => cur.classList.remove("is-down"));
  document.documentElement.addEventListener("pointerleave", () => cur.classList.add("is-hidden"));
  document.documentElement.addEventListener("pointerenter", () => cur.classList.remove("is-hidden"));

  onFrame((dt) => {
    if (!state.mouseMoved) return;
    cur.classList.add("is-on");
    const px = rx, py = ry;
    rx = damp(rx, state.mx, 16, dt);
    ry = damp(ry, state.my, 16, dt);
    // Stretch the ring along its direction of travel.
    const vx = rx - px, vy = ry - py;
    const sp = Math.min(Math.hypot(vx, vy) / 30, 0.45);
    scale = damp(scale, 1 + sp, 10, dt);
    const ang = Math.atan2(vy, vx);
    dot.style.transform = `translate3d(${state.mx}px, ${state.my}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) rotate(${ang}rad) scale(${scale}, ${2 - scale})`;
    label.style.transform = `rotate(${-ang}rad)`;
  });
}

// ---------------------------------------------------------------------------
// Magnetic elements lean toward the cursor.
// ---------------------------------------------------------------------------
export function initMagnetic() {
  if (!state.fine) return;
  const items = $$("[data-magnetic]").map((el) => ({ el, x: 0, y: 0 }));
  onFrame((dt) => {
    if (state.reduced) return;
    for (const it of items) {
      const r = it.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = state.mx - cx, dy = state.my - cy;
      const reach = Math.max(r.width, r.height) * 0.9 + 40;
      const inside = Math.hypot(dx, dy) < reach;
      const strength = it.el.classList.contains("hello") ? 0.35 : 0.3;
      it.x = damp(it.x, inside ? dx * strength : 0, inside ? 10 : 6, dt);
      it.y = damp(it.y, inside ? dy * strength : 0, inside ? 10 : 6, dt);
      it.el.style.transform = `translate3d(${it.x.toFixed(2)}px, ${it.y.toFixed(2)}px, 0)`;
    }
  });
}

// ---------------------------------------------------------------------------
// Scramble text on hover.
// ---------------------------------------------------------------------------
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/";
export function scramble(el, duration = 450) {
  if (state.reduced) return;
  const final = el.dataset.text || (el.dataset.text = el.textContent);
  const start = performance.now();
  cancelAnimationFrame(el._raf);
  const step = (now) => {
    const t = clamp((now - start) / duration);
    const reveal = Math.floor(t * final.length);
    el.textContent = [...final]
      .map((c, i) => (i < reveal || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
      .join("");
    if (t < 1) el._raf = requestAnimationFrame(step);
    else el.textContent = final;
  };
  el._raf = requestAnimationFrame(step);
}
export function initScramble() {
  document.addEventListener("pointerover", (e) => {
    const host = e.target.closest?.("a, button");
    if (!host || host.contains(e.relatedTarget)) return;
    host.querySelectorAll("[data-scramble]").forEach((el) => scramble(el));
    if (host.matches("[data-scramble]")) scramble(host);
  });
}

// ---------------------------------------------------------------------------
// Count-up numbers.
// ---------------------------------------------------------------------------
export function initCounters() {
  const io = new IntersectionObserver((entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, dec = +el.dataset.decimals || 0;
      const dur = state.reduced ? 0 : 1600, t0 = performance.now();
      const step = (now) => {
        const t = dur ? clamp((now - t0) / dur) : 1;
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = (to * eased).toFixed(dec);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    })
  );
  $$("[data-count]").forEach((el) => io.observe(el));
}

// ---------------------------------------------------------------------------
// Loader: counts to 100 while fonts load, then lifts like a curtain.
// ---------------------------------------------------------------------------
export function runLoader() {
  const root = document.documentElement;
  const loader = $(".loader");
  const count = $(".loader__count span");
  const bar = $(".loader__bar i");
  let seen = false;
  try { seen = sessionStorage.getItem("seen") === "1"; sessionStorage.setItem("seen", "1"); } catch {}

  if (state.reduced || seen) {
    loader.remove();
    root.classList.add("is-ready");
    return Promise.resolve();
  }
  root.classList.add("is-loading");
  const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]);
  let fontsDone = false;
  fonts.then(() => (fontsDone = true));

  return new Promise((resolve) => {
    let p = 0;
    const t0 = performance.now();
    const step = (now) => {
      const elapsed = (now - t0) / 1000;
      // Time-based so slow devices don't sit here forever; holds at 90 until fonts arrive.
      const eased = 1 - Math.pow(1 - clamp(elapsed / 1.5), 3);
      p = Math.min(fontsDone ? 100 : 90, eased * 100);
      const v = Math.floor(p);
      count.textContent = String(v).padStart(3, "0");
      bar.style.transform = `scaleX(${p / 100})`;
      if (v >= 100) {
        loader.classList.add("is-done");
        root.classList.remove("is-loading");
        setTimeout(() => root.classList.add("is-ready"), 250);
        setTimeout(() => { loader.remove(); resolve(); }, 1300);
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
