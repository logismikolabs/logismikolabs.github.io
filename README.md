# logismikolabs.github.io

Website for [Logismiko Labs](https://logismikolabs.com/): project index, brand system, and engineering writing.

## Structure

- `index.html`: homepage: hero, baseline comparison, services (four offers), process, open-source project cards, Writing, FAQ, contact. Homepage styles are in `styles.css`.
- `writing/`: engineering posts. Add a post as a new HTML file here using `writing/styles.css`, then link it from `writing/index.html` and the homepage Writing section.
- `assets/`: optimized banner and project icons.
- `favicon.svg`, `robots.txt`, `sitemap.xml`: site metadata. Keep the sitemap in sync when adding pages.

Subpath documentation sites (`/screencap/`, `/screencheck/`, `/pngtool/`, `/mobile-engineering-standards/`, `/web-design-system/`) are built and deployed from their own repositories by GitHub Pages workflows; they are not part of this repo.

## Local preview

Serve the folder with any static file server, for example:

```bash
npx serve .
```

Then open the printed local URL. There is no build step.

## Writing conventions

- No em dashes (U+2014) in prose, titles, or alt text. Use commas, colons, parentheses, or separate sentences.
- Every number must trace to a measurement: name the tool version, the environment, and the method. Link the post from the relevant project docs site (footer links live in each project's `docs/index.html`).

## Deployment

Pushing to `main` deploys via the GitHub Pages workflow in `.github/workflows/pages.yml`. If a push-triggered deploy fails with an artifact error, dispatch the workflow manually from the Actions tab; that has resolved the transient failures seen so far.
