// Theme, accent hue, case-study overlay, command menu, quotes, note previews,
// toasts, and a couple of things you're not supposed to find.
import { state, emit, on, onFrame, damp, clamp, esc, store, $, $$ } from "./core.js";
import { registerArt } from "./art.js";

const root = document.documentElement;
const vt = (fn) => (document.startViewTransition && !state.reduced ? document.startViewTransition(fn) : (fn(), null));

// ---------------------------------------------------------------------------
// Toast
// ---------------------------------------------------------------------------
let toastTimer;
export function toast(msg) {
  const el = $(".toast");
  el.textContent = msg;
  el.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-on"), 2600);
}

// ---------------------------------------------------------------------------
// Theme: the new theme grows out of wherever you clicked.
// ---------------------------------------------------------------------------
export function initTheme() {
  state.theme = root.dataset.theme;
  const apply = (t) => {
    root.dataset.theme = t;
    state.theme = t;
    store.set("theme", t);
    $('meta[name="theme-color"]').content = t === "light" ? "#f6f3ee" : "#121214";
    emit("theme", t);
  };
  const toggle = (e) => {
    const next = state.theme === "dark" ? "light" : "dark";
    if (!document.startViewTransition || state.reduced) return apply(next);
    const x = e?.clientX ?? window.innerWidth - 40, y = e?.clientY ?? 40;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add("vt-theme");
    const t = document.startViewTransition(() => apply(next));
    t.ready.then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 800, easing: "cubic-bezier(.76,0,.24,1)", pseudoElement: "::view-transition-new(root)" }
      )
    );
    t.finished.finally(() => root.classList.remove("vt-theme"));
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".theme-toggle");
    if (b) toggle(e.detail ? e : null);
  });
  emit("theme", state.theme);
  return { toggle };
}

// ---------------------------------------------------------------------------
// Accent hue: one number drives every color on the page and in the shader.
// ---------------------------------------------------------------------------
export function initHue(site) {
  const saved = parseFloat(store.get("hue"));
  state.hue = Number.isFinite(saved) ? saved : site.hue;
  let target = state.hue, spin = 0;
  const set = (h) => {
    state.hue = h;
    root.style.setProperty("--hue", h.toFixed(2));
    emit("hue", h);
  };
  set(state.hue);

  onFrame((dt) => {
    if (spin > 0) {
      spin -= dt;
      target += dt * 160;
    }
    if (Math.abs(target - state.hue) > 0.05) set(damp(state.hue, target, spin > 0 ? 20 : 5, dt));
  });

  const presets = site.huePresets?.length ? site.huePresets : [site.hue];
  const api = {
    next() {
      const cur = ((target % 360) + 360) % 360;
      const i = presets.findIndex((p) => Math.abs(p - cur) < 1);
      const nxt = presets[(i + 1) % presets.length];
      // Always rotate forward around the wheel; it looks better than snapping back.
      target += ((nxt - cur + 360) % 360) || 360;
      store.set("hue", ((target % 360) + 360) % 360);
    },
    party(sec = 3.5) { spin = sec; },
  };
  $(".hue-dial")?.addEventListener("click", api.next);
  return api;
}

// ---------------------------------------------------------------------------
// Case study overlay. Opening it morphs the card's art into the hero image.
// ---------------------------------------------------------------------------
export function initCase(site, smooth) {
  const el = $(".case");
  el.innerHTML = `
    <div class="case__scroll" data-native-scroll tabindex="-1">
      <div class="case__bar">
        <p class="mono case__crumb"></p>
        <button class="case__close mono" type="button" data-cursor="Close"><span>Close</span><kbd>esc</kbd></button>
      </div>
      <header class="case__head">
        <h2 class="case__title" id="case-title"></h2>
        <p class="case__summary"></p>
      </header>
      <div class="case__art"><canvas></canvas></div>
      <dl class="case__meta"></dl>
      <div class="case__body"></div>
      <div class="case__metrics"></div>
      <a class="case__next" href="#"><span class="mono">Next project</span><span class="case__next-title"></span></a>
    </div>`;
  const canvas = $(".case__art canvas", el);
  const art = registerArt(canvas, { style: "flow", seed: "x", hue: 0 });
  let openSlug = null, lastFocus = null;

  const fill = (p) => {
    const i = site.projects.indexOf(p);
    const next = site.projects[(i + 1) % site.projects.length];
    el.style.setProperty("--ph", p.hue);
    $(".case__crumb", el).textContent = `Case study · ${String(i + 1).padStart(2, "0")} / ${String(site.projects.length).padStart(2, "0")}`;
    $(".case__title", el).textContent = p.title;
    $(".case__summary", el).textContent = p.summary;
    $(".case__meta", el).innerHTML = [
      ["Client", p.client],
      ["Year", p.year],
      ["Role", p.role],
      ["Stack", p.tags.join(", ")],
    ].map(([k, v]) => `<div><dt class="mono">${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    $(".case__body", el).innerHTML = (p.body || []).map((b) => `<p>${esc(b)}</p>`).join("");
    $(".case__metrics", el).innerHTML = (p.metrics || [])
      .map((m) => `<div class="metric"><p class="metric__value">${esc(m.value)}</p><p class="metric__label">${esc(m.label)}</p></div>`)
      .join("");
    const nx = $(".case__next", el);
    nx.href = `#/work/${next.slug}`;
    $(".case__next-title", nx).textContent = next.title;
    art.set({ style: p.style, seed: p.slug, hue: p.hue });
    $(".case__scroll", el).scrollTop = 0;
  };

  const names = (card, on) => {
    $(".card__art", card).style.viewTransitionName = on ? "case-art" : "";
    $(".card__title", card).style.viewTransitionName = on ? "case-title" : "";
  };
  const caseNames = (on) => {
    $(".case__art", el).style.viewTransitionName = on ? "case-art" : "";
    $(".case__title", el).style.viewTransitionName = on ? "case-title" : "";
  };

  function open(slug, { push = true } = {}) {
    const p = site.projects.find((x) => x.slug === slug);
    if (!p) return;
    if (openSlug) {
      // Already open: swap content with a quick crossfade.
      openSlug = slug;
      vt(() => fill(p));
      if (push) history.replaceState({ case: slug }, "", `#/work/${slug}`);
      return;
    }
    openSlug = slug;
    lastFocus = document.activeElement;
    const card = $(`.card[data-slug="${CSS.escape(slug)}"]`);
    if (card) names(card, true);
    root.classList.add("vt-case");
    const t = vt(() => {
      if (card) names(card, false);
      fill(p);
      el.hidden = false;
      art.refresh();
      caseNames(true);
      smooth.lock(true);
      root.classList.add("case-open");
    });
    const done = () => { caseNames(false); root.classList.remove("vt-case"); $(".case__close", el).focus({ preventScroll: true }); };
    t ? t.finished.finally(done) : done();
    if (push) history.pushState({ case: slug }, "", `#/work/${slug}`);
  }

  function close({ pop = false } = {}) {
    if (!openSlug) return;
    const card = $(`.card[data-slug="${CSS.escape(openSlug)}"]`);
    openSlug = null;
    caseNames(true);
    root.classList.add("vt-case");
    const t = vt(() => {
      caseNames(false);
      el.hidden = true;
      root.classList.remove("case-open");
      smooth.lock(false);
      if (card) names(card, true);
    });
    const done = () => { if (card) names(card, false); root.classList.remove("vt-case"); lastFocus?.focus?.({ preventScroll: true }); };
    t ? t.finished.finally(done) : done();
    if (!pop) history.pushState(null, "", location.pathname + location.search);
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#/work/"]');
    if (!a) return;
    e.preventDefault();
    open(a.getAttribute("href").slice(7));
  });
  $(".case__close", el).addEventListener("click", () => close());
  el.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
    if (e.key === "Tab") trapFocus(e, el);
  });
  window.addEventListener("popstate", () => {
    const m = location.hash.match(/^#\/work\/(.+)$/);
    m ? open(m[1], { push: false }) : close({ pop: true });
  });
  const m = location.hash.match(/^#\/work\/(.+)$/);
  if (m) setTimeout(() => open(m[1], { push: false }), 300);

  return { open, close, isOpen: () => !!openSlug };
}

function trapFocus(e, container) {
  const f = $$('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])', container).filter((x) => x.offsetParent);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

// ---------------------------------------------------------------------------
// Command menu (⌘K / Ctrl+K / "/")
// ---------------------------------------------------------------------------
export function initPalette(site, { smooth, theme, hue, caseView }) {
  const el = $(".palette");
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (!isMac) $$(".mod-key").forEach((k) => (k.textContent = "Ctrl"));
  el.innerHTML = `
    <div class="palette__backdrop" data-close></div>
    <div class="palette__panel">
      <div class="palette__field">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
        <input type="text" placeholder="Search projects, jump to a section, or change things" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list" spellcheck="false" autocomplete="off">
      </div>
      <ul class="palette__list" id="palette-list" role="listbox" data-native-scroll></ul>
      <div class="palette__foot mono"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> select</span><span><kbd>esc</kbd> close</span></div>
    </div>`;
  const input = $("input", el), list = $(".palette__list", el);

  const go = (id) => () => {
    const t = document.getElementById(id);
    if (t) smooth.to(id === "contact" ? 1e9 : t.getBoundingClientRect().top + window.scrollY);
  };
  const copy = () => copyEmail(site.email);
  const items = [
    ...[["top", "Home", "00"], ["about", "About", "01"], ["work", "Selected work", "02"], ["studio", "Studio", "03"], ["experience", "Experience", "04"], ["notes", "Notes", "06"], ["contact", "Contact", "07"]]
      .map(([id, label, n]) => ({ group: "Go to", label, hint: n, run: go(id) })),
    ...site.projects.map((p) => ({ group: "Projects", label: p.title, hint: p.year, sub: p.summary, run: () => caseView.open(p.slug) })),
    { group: "Do", label: "Copy email address", hint: site.email, run: copy },
    { group: "Do", label: "Toggle light / dark", hint: "T", run: () => theme.toggle() },
    { group: "Do", label: "Shuffle accent color", hint: "H", run: () => hue.next() },
    { group: "Do", label: "View source", hint: "GitHub", run: () => window.open(site.sourceUrl, "_blank", "noopener") },
    ...site.socials.map((s) => ({ group: "Elsewhere", label: s.label, hint: "↗", run: () => window.open(s.url, "_blank", "noopener") })),
  ];

  let shown = items, active = 0;
  const score = (q, s) => {
    s = s.toLowerCase();
    if (s.includes(q)) return 100 - s.indexOf(q);
    let i = 0, sc = 0;
    for (const ch of s) if (ch === q[i]) { i++; sc++; }
    return i === q.length ? sc : -1;
  };
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    shown = q
      ? items.map((it) => ({ it, s: score(q, `${it.label} ${it.sub || ""} ${it.group}`) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s).map((x) => x.it)
      : items;
    active = clamp(active, 0, Math.max(0, shown.length - 1));
    let g = "";
    list.innerHTML = shown.length
      ? shown.map((it, i) => {
          const head = !q && it.group !== g ? `<li class="palette__group mono" role="presentation">${(g = it.group)}</li>` : "";
          return `${head}<li class="palette__item${i === active ? " is-active" : ""}" role="option" id="pi-${i}" aria-selected="${i === active}" data-i="${i}">
            <span class="palette__label">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ""}</span>
            <span class="palette__hint mono">${esc(it.hint || "")}</span></li>`;
        }).join("")
      : `<li class="palette__empty">Nothing matches. Try "work" or "email".</li>`;
    input.setAttribute("aria-activedescendant", shown.length ? `pi-${active}` : "");
    $(".is-active", list)?.scrollIntoView({ block: "nearest" });
  };

  let last = null;
  const open = () => {
    if (!el.hidden) return;
    last = document.activeElement;
    el.hidden = false;
    input.value = "";
    active = 0;
    draw();
    requestAnimationFrame(() => { el.classList.add("is-open"); input.focus(); });
    smooth.lock(true);
  };
  const close = () => {
    el.classList.remove("is-open");
    smooth.lock(caseView.isOpen());
    setTimeout(() => (el.hidden = true), 250);
    last?.focus?.({ preventScroll: true });
  };
  const run = (i) => {
    const it = shown[i];
    if (!it) return;
    close();
    setTimeout(it.run, 120);
  };

  input.addEventListener("input", () => { active = 0; draw(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % shown.length; draw(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + shown.length) % shown.length; draw(); }
    else if (e.key === "Enter") { e.preventDefault(); run(active); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") e.preventDefault();
  });
  list.addEventListener("pointermove", (e) => {
    const li = e.target.closest(".palette__item");
    if (li && +li.dataset.i !== active) { active = +li.dataset.i; draw(); }
  });
  list.addEventListener("click", (e) => {
    const li = e.target.closest(".palette__item");
    if (li) run(+li.dataset.i);
  });
  el.addEventListener("click", (e) => e.target.matches("[data-close]") && close());
  document.addEventListener("click", (e) => e.target.closest("[data-open-palette]") && open());

  // Global shortcuts.
  document.addEventListener("keydown", (e) => {
    const typing = e.target.matches?.("input, textarea, [contenteditable]");
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); el.hidden ? open() : close(); return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "/") { e.preventDefault(); open(); }
    else if (e.key.toLowerCase() === "t" && el.hidden) theme.toggle();
    else if (e.key.toLowerCase() === "h" && el.hidden) hue.next();
  });
}

// ---------------------------------------------------------------------------
// Email copy
// ---------------------------------------------------------------------------
export async function copyEmail(email) {
  try {
    await navigator.clipboard.writeText(email);
    toast(`Copied ${email}. Talk soon.`);
  } catch {
    window.location.href = `mailto:${email}`;
  }
}
export function initCopy() {
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy]");
    if (b) copyEmail(b.dataset.copy);
  });
}

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------
export function initQuotes() {
  const quotes = $$(".quote"), tabs = $$(".quotes__nav button");
  if (!quotes.length) return;
  let i = 0, timer, paused = false;
  const DUR = 7000;
  const show = (n) => {
    i = (n + quotes.length) % quotes.length;
    quotes.forEach((q, k) => { q.classList.toggle("is-active", k === i); q.setAttribute("aria-hidden", k !== i); });
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.classList.remove("is-run"); });
    void tabs[i].offsetWidth;
    if (!paused && !state.reduced) tabs[i].classList.add("is-run");
    clearTimeout(timer);
    if (!state.reduced) timer = setTimeout(() => !paused && show(i + 1), DUR);
  };
  tabs.forEach((t, k) => t.addEventListener("click", () => show(k)));
  const stage = $(".quotes");
  stage.addEventListener("pointerenter", () => { paused = true; clearTimeout(timer); stage.classList.add("is-paused"); });
  stage.addEventListener("pointerleave", () => { paused = false; stage.classList.remove("is-paused"); show(i); });
  // Start the clock when the section is on screen.
  let started = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = true; show(0); } }).observe(stage);
}

// ---------------------------------------------------------------------------
// Note preview that trails the cursor.
// ---------------------------------------------------------------------------
export function initPeek(site) {
  if (!state.fine) return;
  const peek = $(".peek"), text = $("p", peek), canvas = $("canvas", peek);
  const art = registerArt(canvas, { style: "orbit", seed: "peek", hue: site.hue });
  let x = 0, y = 0, on = false, vis = 0, current = -1;
  document.addEventListener("pointerover", (e) => {
    const a = e.target.closest("[data-peek]");
    if (!a) { on = false; return; }
    on = true;
    const i = +a.dataset.peek;
    if (i !== current) {
      current = i;
      const n = site.notes[i];
      text.textContent = n.excerpt;
      art.set({ style: n.style || "orbit", seed: n.title, hue: n.hue ?? site.hue });
    }
  });
  onFrame((dt) => {
    vis = damp(vis, on ? 1 : 0, 10, dt);
    const tx = state.mx + 28, ty = state.my - 120;
    const px = x;
    x = damp(x, tx, 9, dt);
    y = damp(y, ty, 9, dt);
    const rot = clamp((x - px) * 0.4, -12, 12);
    peek.style.opacity = vis.toFixed(3);
    peek.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${0.85 + vis * 0.15})`;
    peek.style.visibility = vis < 0.01 ? "hidden" : "visible";
  });
}

// ---------------------------------------------------------------------------
// Small delights
// ---------------------------------------------------------------------------
export function initEasterEggs(site, hue) {
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let k = 0;
  document.addEventListener("keydown", (e) => {
    k = e.key === code[k] ? k + 1 : e.key === code[0] ? 1 : 0;
    if (k === code.length) {
      k = 0;
      hue.party(4);
      toast("Cheat code accepted. You win nothing, but look at it go.");
    }
  });

  const title = document.title;
  document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? `Still here, ${site.name.first}'s portfolio` : title;
  });

  const accent = getComputedStyle(root).getPropertyValue("--accent").trim();
  console.log(
    `%c${site.name.first} ${site.name.last}%c\nHi. Since you opened the console: everything here is hand-written HTML, CSS and JS.\nNo framework, no build step. Edit content.js to make it yours.\n${site.sourceUrl}`,
    `font: 600 28px Geist, system-ui; color: ${accent}; padding: 8px 0;`,
    "font: 13px/1.6 'Geist Mono', monospace;"
  );
}
