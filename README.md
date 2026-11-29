# mysite

A light, minimal portfolio template for one person. It has a WebGL hero that looks like pearl-colored silk and dents when you move your cursor over it, stacked project cards that open into case studies, a command menu, and a footer that slides out from under the page. There's no framework, no build step, and no `node_modules`. It's about 3,000 lines of HTML, CSS, and JavaScript you can read in an afternoon.

The person on it, Juniper Vale, doesn't exist. Neither do the clients. Replace them with yourself.

## Run it

Any static file server works. ES modules don't load from `file://`, so you need one.

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Make it yours

Almost everything a visitor reads lives in `content.js`: your name, role, location, projects, stats, experience, testimonials, notes, and links. Edit it and refresh. Text is escaped before it hits the page, so quotes and ampersands are fine. In headings, `*word*` turns into an italic serif accent.

The whole color scheme comes from one number. Set `hue` in `content.js` to anything from 0 to 360 and every color on the page follows, including the shader. Visitors can cycle through `huePresets` by pressing `H` or from the command menu. Their choice is remembered in their browser.

Projects don't need images. Each one gets procedural cover art from its `style` (`flow`, `topo`, `grid`, `orbit`, or `bars`), its `hue`, and its `slug`, which seeds the randomness. The art is stable between visits. When you have real screenshots, swap the `<canvas data-art>` in `js/render.js` for an `<img>`.

Fonts are Geist, Geist Mono, and Instrument Serif from Google Fonts. Change the `<link>` in `index.html` and the three `--font-*` variables at the top of `css/style.css`. The hero's weight effect needs a variable font with a `wght` axis.

## What's in here

| File | What it does |
| --- | --- |
| `content.js` | All the words. Start here. |
| `index.html` | Page skeleton, fonts, and an inline script that sets the theme before first paint |
| `css/style.css` | Everything visual. Colors are OKLCH tokens at the top. Light is the default; dark lives under `[data-theme="dark"]`. |
| `js/main.js` | Boots each module in order |
| `js/render.js` | Turns `content.js` into markup |
| `js/hero.js` | The silk shader (WebGL2) and the letters that get heavier near your cursor. Also the clocks. |
| `js/motion.js` | Smooth wheel scrolling, scroll-linked effects, reveals, cursor, magnetic buttons, text scramble, loader |
| `js/art.js` | Procedural cover art on 2D canvas |
| `js/bento.js` | The ASCII noise field and the spring toy |
| `js/ui.js` | Theme wipe, accent hue, case-study overlay, command menu, testimonials, note previews, toasts |
| `js/core.js` | Shared state, the single animation loop, noise, and color math |

## Things visitors can do

Press `⌘K` (or `Ctrl+K`, or `/`) to open the command menu. Press `T` to switch themes and `H` to change the accent color. Project cards open into case studies with a shared-element morph, and each one has its own URL (`#/work/tidal`), so the back button works. Clicking "Say hello" copies the email address. There's also a Konami code. It does nothing useful.

## Manners

The site respects `prefers-reduced-motion`. With it on, the loader and smooth scrolling are skipped, the shader holds still, and reveals happen instantly. Smooth scrolling only applies to mouse wheels, so keyboard, touch, and scrollbar scrolling stay native. The custom cursor only shows up on devices with a precise pointer. Animations pause when they're off screen. The shader renders below native resolution, because noise is soft and nobody can tell.

If WebGL2 isn't available, the hero falls back to a CSS gradient. View Transitions are used where the browser supports them. Elsewhere the theme switch and case studies still work, just without the wipe and the morph.

## Light and dark

The site opens in light mode for everyone. The sun button in the corner, the `T` key, and the command menu switch to dark, and that choice is remembered. To make dark the default, change the inline script in `index.html`.

## Publish on GitHub Pages

`.github/workflows/pages.yml` deploys the site every time you push to `main`. It copies the static files into an artifact and hands them to Pages. There's nothing to build.

The first time, go to Settings → Pages and set Source to "GitHub Actions," then re-run the workflow from the Actions tab. The workflow can't turn Pages on by itself, because GitHub doesn't give its token that permission. After that, every push to `main` goes live in about a minute at `https://<your-username>.github.io/<repo-name>/`. All paths in the site are relative, so it works under a subfolder like that.
