---
title: "Change the look"
date: 2026-11-26
tags: [Template, Design]
---

The design is one stylesheet, `static/css/main.css`. It's plain CSS with no preprocessor, and most of what you'd want to change sits in the first 60 lines.

## Colors

The top of the file defines about a dozen colors as variables. `--accent` is the green used for links, the role line, and the main button. Change it and the matching `--accent-strong` (a darker version for hover) and `--accent-soft` (a pale version for the highlighted menu item) and the whole site follows. A deep blue like `#1f5fbf` or a brick red like `#b1462b` both work on the off-white background.

Right below is a second set of the same variables for dark mode. Visitors switch to it with the moon button in the corner, and the site remembers their choice. Light is always the default.

## Fonts

Headings are Merriweather, body text is Nunito Sans, and code is JetBrains Mono, all from Google Fonts. To change them, edit the `--font-` variables in the stylesheet and the Google Fonts link in `build.py`. Search for `fonts.googleapis.com` to find it. Pick a serif and a sans that look comfortable together at small sizes. The serif carries the headings, so it can have more personality than the sans.

## Layout

The page layouts live in `build.py`, in plain Python strings. Each kind of page has its own function: `build_home`, `build_posts`, `build_projects`, and so on. To move something on the home page, find it in `build_home` and move it. To add a section, copy one of the existing `<section>` blocks.

If you change the layout, run `python3 build.py --serve` and check the page at phone width too. Most browsers can do this from their developer tools. The stylesheet already handles small screens for everything that ships with the template.
