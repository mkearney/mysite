---
title: "How posts work"
date: 2026-11-27
tags: [Template, Writing]
math: true
---

A post is a Markdown file in `posts/`. The file name becomes the address, so `posts/2026-11-27-how-posts-work.md` ends up at `/post/2026-11-27-how-posts-work/`. Starting the name with the date keeps the folder in order. This post shows what you can put in one.

## The top of the file

Every post starts with a few settings between two lines of dashes:

```yaml
---
title: "How posts work"
date: 2026-11-27
tags: [Template, Writing]
---
```

There are four optional settings too. `draft: true` keeps a post off the site. `summary:` replaces the automatic one, which is otherwise the first paragraph. `cover:` sets the image shown when someone shares the link. `math: true` loads MathJax so you can write equations like $e^{i\pi} + 1 = 0$.

A post dated in the future is published right away unless you set `build_future = false` in `site.toml`. Then it waits until its date and the next build.

## Images

If a post has images, make it a folder instead of a file. Put the text in `index.md` and the images next to it, then link to them by name. This post is set up that way:

![A bar chart of how long it takes to write a post, by stage. Editing takes the longest.](chart.svg "Where the time goes, according to nobody")

An image on its own line becomes a figure. Text in quotes after the file name becomes the caption.

## Code

Code blocks get syntax highlighting if you name the language after the opening fence:

```python
from statistics import mean

def rolling_mean(values, window=7):
    """Average each value with the ones before it."""
    return [mean(values[max(0, i - window + 1): i + 1]) for i in range(len(values))]
```

Short bits of code like `rolling_mean()` go in single backticks.

## Tables, quotes, and lists

Tables use pipes and dashes. Colons in the dash row set the alignment.

| Stage    | Minutes | Share |
|:---------|--------:|------:|
| Outline  |      15 |   10% |
| Draft    |      45 |   30% |
| Edit     |      75 |   50% |
| Publish  |      15 |   10% |

> A quote is a line that starts with `>`. It's good for pulling out a sentence from somewhere else.

Lists work the way you'd expect:

- A dash starts a bulleted item.
- Indent by two spaces to nest one.
  - Like this.
- Numbers start a numbered list instead.

Anything Markdown can't do, you can write in plain HTML, and it passes straight through to the page.
