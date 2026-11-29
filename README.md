# mysite

A quiet, light portfolio template for one person. It's plain HTML and CSS: a home page, a page per project, and a 404. There's no framework, no build step, and nothing moves. The only script shows the local time and adds a "Copy address" button, and the site works fine without it.

The home page, stylesheet, and script add up to about 20 kilobytes before images.

The person on it, Juniper Vale, doesn't exist. Neither do the clients. Replace them with yourself.

## Run it

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` straight from disk also works. The server just makes links behave the way they will online.

## Make it yours

The words live in the HTML. Edit `index.html` for the home page and the files in `work/` for each project. Each project page is self-contained. To add one, copy `work/tidal.html`, change the text, and add a matching entry to the work list in `index.html`.

The covers in `assets/work/` are placeholder drawings saved as SVG. Replace them with your own images at 16:10 (1600 × 1000 works well) and update the `src` and `alt` in the HTML. Write the `alt` text as if you were describing the image to someone on the phone.

The look is set by a handful of variables at the top of `css/style.css`: paper, ink, three grays, a rule color, and one accent. Fonts are Newsreader and Inter from Google Fonts. To change them, edit the `<link>` in each page's `<head>` and the `--serif` and `--sans` variables.

The header and footer are repeated on every page. If you change one, change them all. With seven files that's a two-minute job, and it's the price of having no build step.

## Things it does without trying to impress you

Every page is real HTML, so search engines and screen readers get the full content. Images have their dimensions set, so nothing jumps while the page loads. In browsers that support speculation rules, hovering a project link loads the page in the background, so clicking it feels instant. The home page includes structured data that tells search engines who you are. There's a skip link, visible keyboard focus, and a print stylesheet that spells out link addresses.

## Publish on GitHub Pages

`.github/workflows/pages.yml` publishes the site whenever you push to `main`. It copies the files into a bundle and hands it to Pages. There's nothing to build.

The first time, set Settings → Pages → Source to "GitHub Actions." Also make `main` the default branch under Settings → General, because Pages only accepts deploys from the default branch. After that, every push to `main` goes live in about a minute at `https://<username>.github.io/<repo>/`.

`404.html` uses absolute links that include the repo name (`/mysite/`), because GitHub serves it from whatever broken address the visitor typed. If you rename the repo, update those links.
