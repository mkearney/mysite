---
title: "Start here: make this site yours"
date: 2026-11-29
tags: [Template, Getting started]
---

This site is a template. Everything you see is sample content, and you can replace all of it in about half an hour. You need a GitHub account and Python 3.12 or newer. You don't need to install anything else.

## Copy it

Go to the template's repo on GitHub and click **Use this template**, or fork it. Name the new repo whatever you like. If you name it `yourname.github.io`, the site will live at that address. Any other name puts it at `yourname.github.io/reponame/`, which works just as well.

## Preview it on your computer

Clone your copy and run one command from its folder:

```sh
python3 build.py --serve
```

Then open `http://localhost:8000`. The script rebuilds the site every time you save a file, so you can keep the page open and refresh as you go.

## Change the words

Open `site.toml`. It holds your name, the line under it, the intro paragraph, the labels under the intro, the buttons, the menu, the project cards, and the footer links. Each setting has a comment saying what it does. Change them from the top down and refresh after each one.

Your About page is `pages/about.md`. Any other Markdown file you put in `pages/` becomes a page at its own address, so `pages/talks.md` shows up at `/talks/`. Add it to the menu in `site.toml` if you want a link to it.

## Change the picture

Put a square photo in `static/img/`, then point `avatar` in `site.toml` at it. Anything in `static/` is copied to the site as is, so this is also where a CV, a PDF of a paper, or a `CNAME` file for a custom domain goes.

## Replace the posts

Delete the files in `posts/` once you've read them, or keep them as drafts by adding `draft: true` to the top. [How posts work](/post/2026-11-27-how-posts-work/) covers writing your own.

## Publish it

Push your changes to GitHub and follow [Publish it free with GitHub Pages](/post/2026-11-28-publish/). After the first time, every push to `main` updates the site in about a minute.
