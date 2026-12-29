// One-off cleanup: reduces each page in src/content/legacy to its <main>
// body fragment and moves the head metadata (title, canonical, meta tags,
// JSON-LD, page scripts) into src/content/legacy-meta.json.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const legacyRoot = join(process.cwd(), 'src', 'content', 'legacy');
const metaPath = join(process.cwd(), 'src', 'content', 'legacy-meta.json');

const META_RE = /<meta\b[^>]*\/?>/gi;
const JSONLD_RE = /<script type="application\/ld\+json">[\s\S]*?<\/script>/gi;
const SCRIPT_RE = /<script\b[^>]*>[\s\S]*?<\/script>/gi;

function htmlFiles(dir, found = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) htmlFiles(full, found);
    else if (entry.endsWith('.html')) found.push(full);
  }
  return found;
}

const meta = {};
let converted = 0;
let skipped = 0;
for (const file of htmlFiles(legacyRoot)) {
  const rel = relative(legacyRoot, file).split(sep).join('/');
  const html = readFileSync(file, 'utf8');
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (!mainMatch) {
    skipped += 1;
    continue;
  }
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const canonicalMatch = html.match(/<link rel="canonical" href="([^"]+)"\s*\/?>/i);
  const head = (html.match(/<head>([\s\S]*?)<\/head>/i) || ['', ''])[1];
  const metas = (head.match(META_RE) || []).filter(
    (tag) => !/charset=/i.test(tag) && !/name="viewport"/i.test(tag),
  );
  const jsonLd = head.match(JSONLD_RE) || [];
  const afterFooter = html.split(/<\/footer>/i).pop() || '';
  const scripts = (afterFooter.match(SCRIPT_RE) || []).filter(
    (script) => !/\bsrc=/i.test(script) && !/nav-toggle/.test(script),
  );
  meta[rel] = {
    title: titleMatch ? titleMatch[1].trim() : '',
    canonical: canonicalMatch ? canonicalMatch[1] : '',
    metaHtml: metas.join('\n  '),
    jsonLdHtml: jsonLd.join('\n  '),
    scriptsHtml: scripts.join('\n  '),
  };
  writeFileSync(file, `${mainMatch[1].trim()}\n`);
  converted += 1;
}
writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
console.log(`Converted ${converted} pages, skipped ${skipped} (already fragments).`);
