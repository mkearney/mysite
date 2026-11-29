import site from "../content.js";
import { render } from "./render.js";
import { initHero, initClock } from "./hero.js";
import {
  initSmoothScroll, initScrollFX, initReveals, initCursor,
  initMagnetic, initScramble, initCounters, runLoader,
} from "./motion.js";
import { initArt } from "./art.js";
import { initAscii, initSpring } from "./bento.js";
import {
  initTheme, initHue, initCase, initPalette, initCopy,
  initQuotes, initPeek, initEasterEggs,
} from "./ui.js";

render(site);

const smooth = initSmoothScroll();
const hue = initHue(site);
const theme = initTheme();
initHero();
initClock(site);
initScrollFX();
initReveals();
initCursor();
initMagnetic();
initScramble();
initCounters();
initArt();
initAscii();
initSpring();
const caseView = initCase(site, smooth);
initPalette(site, { smooth, theme, hue, caseView });
initCopy();
initQuotes();
initPeek(site);
initEasterEggs(site, hue);
runLoader();
