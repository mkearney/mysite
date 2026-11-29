// Turns content.js into markup. Everything visual is styled in css/style.css.
import { esc, $ } from "./core.js";

// *word* in content becomes an italic serif accent.
const em = (s) => esc(s).replace(/\*(.+?)\*/g, '<em class="serif">$1</em>');

const pad = (n) => String(n).padStart(2, "0");

const chars = (word, offset = 0) =>
  [...word]
    .map((c, i) => `<span class="char" style="--i:${i + offset}"><span>${esc(c)}</span></span>`)
    .join("");

const sectionHead = (num, label, title, aside = "") => `
  <div class="section-head">
    <p class="eyebrow"><span class="eyebrow__num">(${num})</span> ${esc(label)}</p>
    ${title ? `<h2 class="title" data-split>${title}</h2>` : ""}
    ${aside ? `<p class="section-head__aside mono">${aside}</p>` : ""}
  </div>`;

const sunIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><g class="rays">${Array.from({ length: 8 }, (_, i) => `<line x1="12" y1="2.2" x2="12" y2="4.6" transform="rotate(${i * 45} 12 12)"/>`).join("")}</g></svg>`;

export function render(site) {
  const fullName = `${site.name.first} ${site.name.last}`;
  document.title = `${fullName} · ${site.role}`;
  document.querySelector('meta[name="description"]').content = site.description;
  document.querySelector('meta[property="og:title"]').content = fullName;
  document.querySelector('meta[property="og:description"]').content = site.description;
  document.documentElement.style.setProperty("--hue", site.hue);

  // Loader
  $(".loader__name").innerHTML = `<span>${esc(fullName)}</span><span class="mono">${esc(site.role)}</span>`;

  // Nav
  const links = [
    ["work", "Work", "02"],
    ["studio", "Studio", "03"],
    ["notes", "Notes", "06"],
    ["contact", "Contact", "07"],
  ];
  $("[data-nav]").innerHTML = `
    <a class="nav__logo" href="#top" aria-label="${esc(fullName)}, back to top" data-magnetic>
      <span class="nav__mark">${esc(site.initials)}</span>
      <span class="nav__copy mono">${esc(site.name.first)}<br>${esc(site.name.last)}</span>
    </a>
    <nav class="nav__links" aria-label="Primary">
      ${links.map(([id, label, n]) => `<a href="#${id}"><sup class="mono">${n}</sup><span data-scramble>${label}</span></a>`).join("")}
    </nav>
    <div class="nav__right">
      <button class="nav__cmd mono" type="button" data-open-palette aria-label="Open command menu">
        <kbd class="mod-key">⌘</kbd><kbd>K</kbd>
      </button>
      <button class="theme-toggle" type="button" aria-label="Toggle light and dark theme" data-magnetic>${sunIcon}</button>
    </div>`;

  // Hero
  $(".hero").innerHTML = `
    <canvas class="hero__gl" aria-hidden="true"></canvas>
    <div class="hero__veil" aria-hidden="true"></div>
    <div class="hero__inner">
      <div class="hero__top">
        <p class="eyebrow hero__avail reveal-up">${site.availability.open ? '<i class="pulse"></i>' : ""}${esc(site.availability.text)}</p>
        <p class="eyebrow hero__role reveal-up">${esc(site.role)}</p>
      </div>
      <h1 class="hero__name" aria-label="${esc(fullName)}">
        <span class="hero__line" aria-hidden="true">${chars(site.name.first)}</span>
        <span class="hero__line hero__line--2" aria-hidden="true">
          <span class="hero__aside serif reveal-up">${esc(site.hero.aside)}</span>
          <span class="hero__last">${chars(site.name.last, site.name.first.length)}</span>
        </span>
      </h1>
      <div class="hero__bottom">
        <div class="hero__clock mono reveal-up">
          <span>${esc(site.location.city)}, ${esc(site.location.country)}</span>
          <span data-clock>--:--:--</span>
        </div>
        <p class="hero__intro reveal-up">${esc(site.hero.intro)}</p>
        <a class="hero__scroll mono reveal-up" href="#about" data-magnetic>
          <span>Scroll</span><span class="hero__scroll-line"><i></i></span>
        </a>
      </div>
    </div>`;

  // Marquee
  const items = (cls) =>
    site.marquee.map((m) => `<span class="${cls}">${esc(m)}</span><span class="marquee__star" aria-hidden="true">✳</span>`).join("");
  $(".marquee").innerHTML = `
    <div class="marquee__row" data-dir="-1"><div class="marquee__track">${items("m-sans").repeat(3)}</div></div>
    <div class="marquee__row marquee__row--alt" data-dir="1"><div class="marquee__track">${items("m-serif").repeat(3)}</div></div>`;

  // Manifesto
  $(".manifesto").innerHTML = `
    ${sectionHead("01", "About")}
    <p class="manifesto__text" data-words>${esc(site.manifesto)}</p>
    <div class="manifesto__foot">
      <p class="mono">Currently ${site.availability.open ? "taking on new work" : "fully booked"}</p>
      <a class="link-arrow" href="#contact"><span data-scramble>Start a project</span><span aria-hidden="true">→</span></a>
    </div>`;

  // Work
  const years = site.projects.map((p) => +p.year).filter(Boolean);
  $(".work").innerHTML = `
    ${sectionHead("02", "Selected work", `Selected <em class="serif">work</em>`, `${Math.min(...years)} – ${Math.max(...years)} · ${pad(site.projects.length)} projects`)}
    <div class="work__stack">
      ${site.projects
        .map(
          (p, i) => `
        <article class="card" style="--i:${i};--ph:${p.hue}" data-slug="${esc(p.slug)}">
          <a class="card__hit" href="#/work/${esc(p.slug)}" data-cursor="View" aria-label="Open case study: ${esc(p.title)}"></a>
          <div class="card__meta mono">
            <span>${pad(i + 1)} / ${pad(site.projects.length)}</span>
            <span>${esc(p.client)}</span>
            <span>${esc(p.year)}</span>
          </div>
          <div class="card__body">
            <div class="card__text">
              <h3 class="card__title">${esc(p.title)}</h3>
              <div class="card__lower">
                <p class="card__summary">${esc(p.summary)}</p>
                <ul class="tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
                <span class="card__cta mono">View case study <span aria-hidden="true">↗</span></span>
              </div>
            </div>
            <div class="card__art"><canvas data-art="${esc(p.style)}" data-seed="${esc(p.slug)}" data-hue="${p.hue}"></canvas></div>
          </div>
          <div class="card__shade" aria-hidden="true"></div>
        </article>`
        )
        .join("")}
    </div>`;

  // Bento
  $(".bento").innerHTML = `
    ${sectionHead("03", "Studio", `A few <em class="serif">moving</em> parts`)}
    <div class="bento__grid">
      <article class="tile tile--bio" data-reveal>
        <div class="tile__blob" aria-hidden="true"><span>${esc(site.initials)}</span></div>
        <p class="tile__big">Hi, I'm ${esc(site.name.first)}. I work with teams who'd rather <em class="serif">build the thing</em> than talk about it.</p>
        <p class="tile__small">Independent since 2024. Based in ${esc(site.location.city)}, working wherever the Wi-Fi holds up.</p>
      </article>
      <article class="tile tile--clock" data-reveal>
        <p class="tile__label mono">Local time · ${esc(site.location.city)}</p>
        <div class="clock">
          <svg class="clock__arc" viewBox="0 0 200 110" aria-hidden="true">
            <path class="clock__track" d="M10 100 A90 90 0 0 1 190 100"/>
            <path class="clock__fill" d="M10 100 A90 90 0 0 1 190 100" pathLength="1"/>
            <line x1="0" y1="100" x2="200" y2="100" class="clock__horizon"/>
            <circle class="clock__sun" r="7" cx="10" cy="100"/>
          </svg>
          <p class="clock__time"><span data-clock-hm>--:--</span><span class="clock__sec mono" data-clock-s>--</span></p>
          <p class="clock__note mono" data-clock-note></p>
        </div>
      </article>
      <article class="tile tile--stats" data-reveal>
        ${site.stats
          .map(
            (s) => `<div class="stat"><p class="stat__value"><span data-count="${s.value}" data-decimals="${s.decimals || 0}">0</span>${esc(s.suffix || "")}</p><p class="stat__label">${esc(s.label)}</p></div>`
          )
          .join("")}
      </article>
      <article class="tile tile--ascii" data-reveal>
        <canvas aria-hidden="true"></canvas>
        <p class="tile__label mono">Noise field, 60fps · move your cursor through it</p>
      </article>
      <article class="tile tile--spring" data-reveal>
        <p class="tile__label mono">Drag the ball · stiffness <b data-k>170</b> · damping <b data-c>9</b></p>
        <svg class="spring" aria-hidden="true"><line class="spring__line"/><circle class="spring__anchor" r="4"/><circle class="spring__ball" r="26"/></svg>
        <p class="tile__caption">Springs, not curves.</p>
      </article>
      <article class="tile tile--now" data-reveal>
        <p class="tile__label mono">Currently</p>
        <dl>${site.currently.map((c) => `<div><dt class="mono">${esc(c.label)}</dt><dd>${esc(c.value)}</dd></div>`).join("")}</dl>
      </article>
      <article class="tile tile--stack" data-reveal>
        <p class="tile__label mono">Toolbox</p>
        <div class="stack"><ul>${[...site.stack, ...site.stack].map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
      </article>
    </div>`;

  // Timeline
  $(".timeline").innerHTML = `
    ${sectionHead("04", "Experience", `Places I've <em class="serif">been</em>`)}
    <ol class="tl">
      ${site.experience
        .map(
          (e) => `
        <li class="tl__row" data-reveal>
          <span class="tl__years mono">${esc(e.years)}</span>
          <span class="tl__title">${esc(e.title)}</span>
          <span class="tl__org">${esc(e.org)}</span>
          <span class="tl__note">${esc(e.note)}</span>
        </li>`
        )
        .join("")}
    </ol>`;

  // Quotes
  $(".quotes").innerHTML = `
    <div class="quotes__inner">
      <p class="eyebrow"><span class="eyebrow__num">(05)</span> Kind words</p>
      <div class="quotes__stage">
        ${site.testimonials
          .map(
            (t, i) => `
          <figure class="quote${i === 0 ? " is-active" : ""}" aria-hidden="${i !== 0}">
            <blockquote class="serif">${esc(t.quote)
              .split(" ")
              .map((w, j) => `<span style="--j:${j}">${w}</span>`)
              .join(" ")}</blockquote>
            <figcaption><b>${esc(t.name)}</b><span class="mono">${esc(t.role)}</span></figcaption>
          </figure>`
          )
          .join("")}
      </div>
      <div class="quotes__nav" role="tablist" aria-label="Choose a testimonial">
        ${site.testimonials.map((t, i) => `<button role="tab" type="button" aria-label="Quote from ${esc(t.name)}" aria-selected="${i === 0}"><i></i></button>`).join("")}
      </div>
    </div>`;

  // Notes
  $(".notes").innerHTML = `
    ${sectionHead("06", "Notes", `Things I <em class="serif">wrote down</em>`)}
    <ul class="note-list">
      ${site.notes
        .map(
          (n, i) => `
        <li data-reveal>
          <a class="note" href="${esc(n.url)}" data-peek="${i}" data-cursor="Read">
            <span class="note__date mono">${esc(n.date)}</span>
            <span class="note__title">${esc(n.title)}</span>
            <span class="note__read mono">${esc(n.read)}</span>
            <span class="note__arrow" aria-hidden="true">↗</span>
          </a>
        </li>`
        )
        .join("")}
    </ul>`;

  // Footer
  $(".footer").innerHTML = `
    <div class="footer__inner">
      <p class="eyebrow"><span class="eyebrow__num">(07)</span> Contact</p>
      <div class="footer__row">
        <h2 class="footer__title">${site.contact.heading.map((l) => `<span class="footer__line"><span>${em(l)}</span></span>`).join("")}</h2>
        <button class="hello" type="button" data-copy="${esc(site.email)}" data-magnetic data-cursor="Copy">
          <span class="hello__inner"><span>Say hello</span><span class="mono">copy email</span></span>
        </button>
      </div>
      <div class="footer__links">
        <p class="footer__text">${esc(site.contact.text)}</p>
        <div class="footer__reach">
          <a class="footer__email" href="mailto:${esc(site.email)}"><span data-scramble>${esc(site.email)}</span></a>
          <ul class="socials">${site.socials.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener"><span data-scramble>${esc(s.label)}</span> <span aria-hidden="true">↗</span></a></li>`).join("")}</ul>
        </div>
      </div>
      <div class="footer__bottom mono">
        <span>© ${new Date().getFullYear()} ${esc(fullName)}</span>
        <span><span data-clock-short>--:--</span> in ${esc(site.location.city)}</span>
        <span class="footer__hint">Press <kbd class="mod-key">⌘</kbd><kbd>K</kbd> for the menu</span>
        <a href="#top" data-scramble>Back to top ↑</a>
      </div>
    </div>
    <div class="footer__mark" aria-hidden="true"><span>${esc(site.name.first)}</span><span class="serif">${esc(site.name.last)}</span></div>`;
}
