# mysite

A template for a personal site with a home page, projects, writing, and an About page. It's the same design and layout as [mikewk.com](https://mikewk.com), without Hugo or R. A Python script with no dependencies turns a settings file and a folder of Markdown posts into plain HTML. GitHub Pages hosts it for free.

Every bit of content is a `{placeholder}`. Replace them and the site is yours.

## Make it yours

You need Python 3.12 or newer and a GitHub account.

1. Click **Use this template** on GitHub (or fork the repo), then clone your copy.
2. Run `python3 build.py --serve` and open `http://localhost:8000`. The site rebuilds every time you save a file, so keep the page open and refresh as you go.
3. Fill in `site.toml`: your name, role, intro, focus labels, buttons, projects, and footer links. Each setting has a comment.
4. Put a square photo in `static/img/` and point `avatar` in `site.toml` at it.
5. Fill in `pages/about.md`.
6. Replace the placeholder posts in `posts/` with your own.
7. Turn on Pages (below) and push.

## Where things live

| Path | What's there |
| --- | --- |
| `site.toml` | All settings and short content: name, intro, buttons, menu, projects, links |
| `posts/` | Blog posts in Markdown |
| `pages/` | Other pages in Markdown. `pages/about.md` becomes `/about/`, `pages/talks.md` becomes `/talks/` |
| `static/` | Copied to the site as is: CSS, JS, images, PDFs, a `CNAME` file |
| `static/css/main.css` | The whole design |
| `build.py` | The build script and the page layouts |
| `_site/` | The built site (generated, not committed) |

## Posts

A post is a Markdown file in `posts/`. The file name becomes the address, so `posts/2027-01-15-my-post.md` ends up at `/post/2027-01-15-my-post/`. It starts with a few settings:

```yaml
---
title: "My post"
date: 2027-01-15
tags: [Data, Python]
---
```

There are four optional settings. `draft: true` keeps a post off the site. `summary:` replaces the automatic summary, which is otherwise the first paragraph. `cover:` sets the image for link previews. `math: true` loads MathJax for equations like `$e^{i\pi} + 1 = 0$`. Posts dated in the future are published right away unless you set `build_future = false` in `site.toml`.

If a post has images, make it a folder instead of a file: put the text in `index.md` and the images next to it, then link to them by name. An image on its own line becomes a figure, and text in quotes after the file name becomes its caption: `![alt text](chart.png "Caption")`.

Code blocks are highlighted when you name the language after the opening fence. Tables, quotes, nested lists, and links all work. Anything Markdown can't do, you can write in HTML, and it passes straight through. The converter in `build.py` covers what blog posts use, but it isn't a full CommonMark implementation.

The build also writes tag pages, an RSS feed at `/index.xml`, a sitemap, `robots.txt`, and a 404 page.

## Change the look

The design is one stylesheet, `static/css/main.css`. The first 60 lines define the colors as variables. `--accent` is the green used for links, the role line, and the main button. Change it along with `--accent-strong` (darker, for hover) and `--accent-soft` (pale, for the highlighted menu item), and the whole site follows. Right below is the same set for dark mode, which visitors turn on with the moon button. Light is always the default.

Headings are Merriweather, body text is Nunito Sans, and code is JetBrains Mono, all from Google Fonts. To change them, edit the `--font-` variables in the stylesheet and the Google Fonts link in `build.py` (search for `fonts.googleapis.com`).

The page layouts are plain HTML strings in `build.py`, one function per kind of page: `build_home`, `build_posts`, `build_projects`, and so on. To move something on the home page, find it in `build_home` and move it.

## Publish on GitHub Pages

`.github/workflows/pages.yml` builds and publishes the site on every push to `main`. You only need to set two things, once:

1. **Settings → Pages → Source:** GitHub Actions.
2. **Settings → General → Default branch:** `main`. Pages only deploys from the default branch. If the deploy fails with a message about environment protection rules, this is why.

The first run takes about a minute. The site then lives at `https://<username>.github.io/<repo>/`, or `https://<username>.github.io/` if the repo is named `<username>.github.io`. The workflow asks GitHub for the address and passes it to the build, so you don't need to set `base_url`.

### Custom domain

1. Put a file called `CNAME` in `static/` containing just your domain, like `yourdomain.com`.
2. At your registrar, add the DNS records from GitHub's Pages documentation: four `A` records for a bare domain, or one `CNAME` record pointing at `<username>.github.io` for `www`.
3. In **Settings → Pages**, enter the domain under **Custom domain**, then check **Enforce HTTPS** once it's available.

DNS changes can take a few minutes to a few hours to show up.

## Differences from mikewk.com

The design and page structure match. The plumbing is simpler. There's one settings file instead of `config.toml` plus `data/projects.toml`. Posts are plain Markdown, since there's no R Markdown or blogdown step. Highlighting comes from a CDN instead of a bundled copy.
