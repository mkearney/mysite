# mysite

This is a template for a personal website. It looks like [mikewk.com](https://mikewk.com): your name and photo at the top, then your projects, then your writing. GitHub hosts it for free. You can set it up in a web browser in about 20 minutes without installing anything.

## Make your site

First, you need a GitHub account. GitHub is a website that stores files for code projects, and it can also host simple websites. If you don't have an account, make one at [github.com/signup](https://github.com/signup). It's free.

Next, make your own copy of this template. Go to [github.com/mkearney/mysite](https://github.com/mkearney/mysite), click the green "Use this template" button, and choose "Create a new repository." A repository (everyone says "repo") is a folder of files that GitHub keeps track of. Name it `yourusername.github.io`, with your actual GitHub username in place of `yourusername`. That name makes it your site's address. Leave it public and click "Create repository."

Then turn on hosting. In your new repo, click "Settings," then "Pages" in the left sidebar. Under "Source," pick "GitHub Actions." GitHub already tried to build your site once, before hosting was on, so you'll see one failed attempt in the "Actions" tab. Ignore it.

Now put your name on it. Click `site.toml` in your repo's list of files, then click the pencil icon to edit it. Replace every `{placeholder}`, braces included, with your own text. Keep the quote marks around it. When you're done, click "Commit changes," then "Commit changes" again in the box that pops up. Committing is GitHub's word for saving.

Every commit rebuilds your site, which takes about a minute. The "Actions" tab shows a yellow dot while it works and a green check when it's done. Then go to `https://yourusername.github.io`. That's your site.

## Fill it in

Your photo goes in the `static/img` folder. Open that folder, click "Add file," then "Upload files," and drag in a square picture. Commit it. Then edit `site.toml` again and change the `avatar` line to your file's name, like `avatar = "img/me.jpg"`.

Your About page is `pages/about.md`. Edit it the same way you edited `site.toml`. It's written in Markdown, which is plain text with a few symbols for formatting. A `#` at the start of a line makes a heading, `[words](https://address)` makes a link, and a blank line starts a new paragraph.

Your posts live in the `posts` folder. To write one, open the folder, click "Add file," then "Create new file." Name it with the date and a few words, like `2027-01-15-first-post.md`. Put these lines at the top, then write the post underneath:

```
---
title: "Your title"
date: 2027-01-15
---
```

To get rid of a placeholder post, open it, click the "..." button near the top right, choose "Delete file," and commit.

Your projects are in `site.toml`, in the blocks that start with `[[projects]]`. Copy a whole block to add a project. Delete one to remove it. The first link in each block is where the project's name points.

## Extras

You can use your own domain, like `yourname.com`, if you buy one. They cost about $12 a year, which makes it the only part of this that costs money. Put a file named `CNAME` in the `static` folder with just your domain in it. Then follow GitHub's [custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site) to point the domain at your site.

The colors and fonts are set in the first 60 lines of `static/css/main.css`. Changing `--accent` changes the green to whatever color you pick.

If you'd rather work on your own computer, you'll need Python 3.12 or newer. Run `python3 build.py --serve` in the repo's folder and open `http://localhost:8000`. The preview updates every time you save a file. You don't need any of this to run the site.
