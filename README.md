# logismikolabs.github.io

Website for [Logismiko Labs](https://logismikolabs.com/): project index, brand system, and engineering writing. Built with Astro 7 and deployed to GitHub Pages.

## Structure

- `astro.config.mjs`, `package.json`, `package-lock.json`: Astro project. Build with `npm run build`, which writes the static site to `dist/`. A build hook moves each writing post from `dist/writing/<slug>/index.html` to `dist/writing/<slug>.html` so the published post URLs keep their `.html` suffix.
- `src/layouts/BaseLayout.astro`, `src/components/`: shared page shell (head, header navigation, footer, menu script).
- `src/pages/`: routes. `index.astro` is the homepage, plus `services/`, `faq/`, `accessibility/`, `audit/`, `projects/` (index and `[slug]` project pages), `writing/` (index, `[slug]` posts, `topics/[topic]`), `404.astro`, `sitemap.xml.ts`, and `writing/feed.xml.ts`.
- `src/lib/legacy.ts`: loads page metadata from `src/content/legacy-meta.json` and page bodies from `src/content/legacy/`, and builds the post metadata used by the RSS feed and sitemap.
- `src/content/legacy/`: page bodies, one HTML fragment per page at its original path. Each file holds only the markup that goes inside `<main id="main-content">`; the layout renders the head, header, and footer.
- `src/content/legacy-meta.json`: one entry per page, keyed by its path under `src/content/legacy/`, with `title`, `canonical`, `metaHtml` (meta description, Open Graph, Twitter, robots, article tags), `jsonLdHtml`, and `scriptsHtml` (page-specific inline script, if any).
- `public/`: static files served as they are: `styles.css`, `quicknav.js`, `home.js` (homepage hero and project brief form), `writing/styles.css`, `writing/post.js`, `assets/` (banner, project icons, and `assets/writing/<slug>.svg` article illustrations), `favicon.svg`, `robots.txt`, `CNAME`, `site.webmanifest`, `llms.txt`.

Subpath documentation sites (`/screencap/`, `/screencheck/`, `/pngtool/`, `/mobile-engineering-standards/`, `/web-design-system/`) are built and deployed from their own repositories by GitHub Pages workflows; they are not part of this repo.

## Local preview

Requires Node.js 22.23.4 or newer (Astro 7 requirement).

```bash
npm ci
npm run dev
```

Then open the printed local URL. To preview the production build, run `npm run build` and `npm run preview`.

## Writing conventions

- No em dashes (U+2014) in prose, titles, or alt text. Use commas, colons, parentheses, or separate sentences.
- Every number must trace to a measurement: name the tool version, the environment, and the method. Link the post from the relevant project docs site (footer links live in each project's `docs/index.html`).
- A new post is a new HTML fragment in `src/content/legacy/writing/<slug>.html` (copy an existing post as the body template), a matching entry in `src/content/legacy-meta.json` (title, canonical URL, meta tags, BlogPosting JSON-LD), a card in the writing index (`src/content/legacy/writing/index.html`), and the matching topic page. The post route, RSS feed, and sitemap pick the fragment up automatically.

## Deployment

Pushing to `main` builds the Astro site with `npm ci` and deploys `dist/` via the GitHub Pages workflow in `.github/workflows/pages.yml`. The check workflow in `.github/workflows/check.yml` builds the site on every push and pull request and fails on broken local links. If a push-triggered deploy fails with an artifact error, dispatch the workflow manually from the Actions tab; that has resolved the transient failures seen so far.
