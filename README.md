# mysite

A template for a personal site with a home page, projects, writing, and an About page. It's the same design and layout as [mikewk.com](https://mikewk.com), without Hugo or R. A Python script with no dependencies turns a settings file and a folder of Markdown posts into plain HTML. GitHub Pages hosts it for free.

The live demo uses a made-up person named Jane Doe. The sample posts are the template's documentation, so reading the demo site is a decent way to learn how it works.

## Make it yours

You need Python 3.12 or newer and a GitHub account.

1. Click **Use this template** on GitHub (or fork the repo), then clone your copy.
2. Run `python3 build.py --serve` and open `http://localhost:8000`. The site rebuilds every time you save a file.
3. Edit `site.toml`. It holds your name, the line under it, the intro, the labels and buttons under the intro, the menu, the project cards, and the footer links. Each setting has a comment.
4. Put your photo in `static/img/` and point `avatar` in `site.toml` at it.
5. Rewrite `pages/about.md`.
6. Delete the sample posts in `posts/` and write your own.
7. Turn on Pages (below) and push.

## Where things live

| Path | What's there |
| --- | --- |
| `site.toml` | All settings and short content: name, intro, buttons, menu, projects, links |
| `posts/` | Blog posts in Markdown. A post with images can be a folder with an `index.md` |
| `pages/` | Other pages in Markdown. `pages/about.md` becomes `/about/` |
| `static/` | Copied to the site as is: CSS, JS, images, PDFs, a `CNAME` file |
| `static/css/main.css` | The whole design. Colors and fonts are variables at the top |
| `build.py` | The build script and the page layouts |
| `_site/` | The built site (generated, not committed) |

## Posts

A post starts with a few settings:

```yaml
---
title: "How posts work"
date: 2026-11-27
tags: [Template, Writing]
---
```

Optional settings: `draft: true` keeps a post off the site, `summary:` replaces the automatic summary, `cover:` sets the image for link previews, and `math: true` loads MathJax. Code blocks are highlighted when you name the language. Tables, quotes, nested lists, and raw HTML all work. The [How posts work](posts/2026-11-27-how-posts-work/index.md) sample shows each one.

The build also writes tag pages, an RSS feed at `/index.xml`, a sitemap, `robots.txt`, and a 404 page.

## Publish on GitHub Pages

`.github/workflows/pages.yml` builds and publishes the site on every push to `main`. Two one-time settings:

1. **Settings → Pages → Source:** GitHub Actions.
2. **Settings → General → Default branch:** `main`. Pages only deploys from the default branch.

The workflow asks GitHub for the site's address and passes it to the build, so links work at `you.github.io/repo/` without editing `site.toml`. For a custom domain, put a `CNAME` file in `static/` and follow the [publishing post](posts/2026-11-28-publish.md).

## Differences from mikewk.com

The design and page structure match. The plumbing is simpler. There's one settings file instead of `config.toml` plus `data/projects.toml`. Posts are plain Markdown, since there's no R Markdown or blogdown step. Highlighting comes from a CDN instead of a bundled copy. The Markdown converter in `build.py` covers what blog posts use, but it isn't a full CommonMark implementation. If you hit something it doesn't handle, write that bit in HTML.
