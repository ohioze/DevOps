# John Isemede, DevOps portfolio

The source of [ohioze.github.io/DevOps](https://ohioze.github.io/DevOps/), a static site with no build step.

## How it ships

1. A pull request runs [Site checks](.github/workflows/checks.yml): valid HTML, JavaScript that parses, and working links.
2. A merge to `main` runs the same checks. Only if they pass does [the deploy workflow](.github/workflows/deploy-pages.yml) publish to GitHub Pages.
3. The checks also run every Monday, to catch links that break later.

The site shows the date of its own last deployment, read from the GitHub API. The portal, cloud, release and monitoring screens are illustrations with sample data, and are labeled that way.

## Files

| File | What it holds |
|---|---|
| `index.html` | All the content |
| `site.css` | Styles and motion |
| `site.js` | Menu, scroll animations and deployment date |
| `resume.js` | Builds the résumé PDF in the browser |
| `media/` | Pictures: the aircraft, sky, frames and my project poster. Sources are in [media/CREDITS.md](media/CREDITS.md) |
| `fonts/` | Archivo, Cormorant and JetBrains Mono, under the SIL Open Font License |

All motion turns off for visitors who prefer reduced motion, and the page stays readable if a script fails.

## Showing a real certificate

Each frame in `index.html` has a comment that marks the place. Save the photo in `media/`, cover any ID numbers and signatures, and add one `<img class="real">` line there. It covers the text in that frame.

To preview the site, run `python3 -m http.server` and open `localhost:8000`.

[LinkedIn](https://www.linkedin.com/in/john-isemede-/) · [GitHub](https://github.com/ohioze)
