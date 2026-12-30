# John Isemede, DevOps portfolio

The source of [ohioze.github.io/DevOps](https://ohioze.github.io/DevOps/), a static site with no build step.

## How it ships

1. A pull request runs [Site checks](.github/workflows/checks.yml): valid HTML, JavaScript that parses, and working links.
2. A merge to `main` runs the same checks. Only if they pass does [the deploy workflow](.github/workflows/deploy-pages.yml) publish to GitHub Pages.
3. The checks also run every Monday, to catch links that break later.

The site shows its own latest workflow run. The pipeline and incident panels beside it are simulations and are labeled that way.

## Files

| File | What it holds |
|---|---|
| `index.html` | All the content |
| `base.css`, `aviation.css`, `styles.css` | Styles |
| `script.js` | Menu, animations, workflow status and the résumé PDF |

To preview it, run `python3 -m http.server` and open `localhost:8000`.

[LinkedIn](https://www.linkedin.com/in/john-isemede-/) · [GitHub](https://github.com/ohioze)
