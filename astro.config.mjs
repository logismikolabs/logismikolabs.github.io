import { defineConfig } from 'astro/config';
import { existsSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

// The site's posts live at /writing/<slug>.html. Astro's directory build format
// writes every page as <route>/index.html, so this hook moves each post page
// from dist/writing/<slug>/index.html up to dist/writing/<slug>.html and
// removes the now-empty directory. Directory routes such as /projects/<slug>/
// and /writing/topics/<topic>/ keep index.html.
function postSlugs() {
  const dir = fileURLToPath(new URL('./src/content/legacy/writing/', import.meta.url));
  return readdirSync(dir)
    .filter((file) => file.endsWith('.html') && file !== 'index.html')
    .map((file) => file.slice(0, -5));
}

function flattenPostPages() {
  return {
    name: 'flatten-post-pages',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        let moved = 0;
        for (const slug of postSlugs()) {
          const from = join(out, 'writing', slug, 'index.html');
          const to = join(out, 'writing', `${slug}.html`);
          if (!existsSync(from)) continue;
          renameSync(from, to);
          rmSync(join(out, 'writing', slug), { recursive: true, force: true });
          moved += 1;
        }
        if (logger) logger.info(`Moved ${moved} post pages to /writing/<slug>.html`);
      },
    },
  };
}

export default defineConfig({
  site: 'https://logismikolabs.com',
  trailingSlash: 'ignore',
  compressHTML: false,
  build: {
    format: 'directory',
  },
  devToolbar: {
    enabled: false,
  },
  integrations: [flattenPostPages()],
});
