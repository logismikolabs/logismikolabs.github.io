import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Astro bundles prerendered pages into dist/.prerender before running them, so
// paths are resolved from the project root (the build runs with cwd = repo root).
const contentRoot = join(process.cwd(), 'src', 'content');
const root = join(contentRoot, 'legacy');

interface LegacyMeta {
  title: string;
  canonical: string;
  metaHtml: string;
  jsonLdHtml: string;
  scriptsHtml: string;
}

export interface LegacyPage extends LegacyMeta {
  mainHtml: string;
}

export interface PostEntry {
  slug: string;
  title: string;
  description: string;
  published: string;
  modified: string;
  section: string;
  tags: string[];
}

export function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function read(rel: string): string {
  return readFileSync(join(root, rel), 'utf8');
}

let cachedMeta: Record<string, LegacyMeta> | null = null;

function metaMap(): Record<string, LegacyMeta> {
  if (cachedMeta) return cachedMeta;
  const file = join(contentRoot, 'legacy-meta.json');
  cachedMeta = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  return cachedMeta;
}

export function listPostSlugs(): string[] {
  return readdirSync(join(root, 'writing'))
    .filter((file) => file.endsWith('.html') && file !== 'index.html')
    .map((file) => file.slice(0, -5))
    .sort();
}

export function listProjectSlugs(): string[] {
  return readdirSync(join(root, 'projects'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function listTopicSlugs(): string[] {
  return readdirSync(join(root, 'writing/topics'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

const META_RE = /<meta\b[^>]*\/?>/gi;
const JSONLD_RE = /<script type="application\/ld\+json">[\s\S]*?<\/script>/gi;
const SCRIPT_RE = /<script\b[^>]*>[\s\S]*?<\/script>/gi;

export function loadLegacy(rel: string): LegacyPage {
  const html = read(rel);
  const meta = metaMap()[rel];
  if (meta) {
    return { ...meta, mainHtml: html.trim() };
  }
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const canonicalMatch = html.match(/<link rel="canonical" href="([^"]+)"\s*\/?>/i);
  const head = (html.match(/<head>([\s\S]*?)<\/head>/i) || ['', ''])[1];
  const metas = (head.match(META_RE) || []).filter(
    (tag) => !/charset=/i.test(tag) && !/name="viewport"/i.test(tag),
  );
  const jsonLd = head.match(JSONLD_RE) || [];
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const afterFooter = html.split(/<\/footer>/i).pop() || '';
  const scripts = (afterFooter.match(SCRIPT_RE) || []).filter(
    (script) => !/\bsrc=/i.test(script) && !/nav-toggle/.test(script),
  );
  return {
    title: titleMatch ? titleMatch[1].trim() : '',
    canonical: canonicalMatch ? canonicalMatch[1] : '',
    metaHtml: metas.join('\n  '),
    jsonLdHtml: jsonLd.join('\n  '),
    mainHtml: mainMatch ? mainMatch[1].trim() : html.trim(),
    scriptsHtml: scripts.join('\n  '),
  };
}

function metaContent(head: string, attr: string, name: string): string | null {
  const re = new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"`, 'i');
  const match = head.match(re);
  return match ? decodeEntities(match[1]) : null;
}

function metaContents(head: string, attr: string, name: string): string[] {
  const re = new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"`, 'gi');
  return Array.from(head.matchAll(re), (m) => decodeEntities(m[1]));
}

export function postEntry(slug: string): PostEntry {
  const rel = `writing/${slug}.html`;
  const html = read(rel);
  const meta = metaMap()[rel];
  const head = meta ? meta.metaHtml : (html.match(/<head>([\s\S]*?)<\/head>/i) || ['', ''])[1];
  const jsonLdSource = meta ? meta.jsonLdHtml : head;
  const jsonLdBlocks = jsonLdSource.match(JSONLD_RE) || [];
  let headline = '';
  let description = '';
  let published = '';
  let modified = '';
  let section = '';
  let keywords = '';
  for (const block of jsonLdBlocks) {
    const raw = block.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '');
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      continue;
    }
    const nodes = Array.isArray((data as { '@graph'?: unknown[] })?.['@graph'])
      ? (data as { '@graph': unknown[] })['@graph']
      : [data];
    for (const node of nodes) {
      const item = node as Record<string, unknown>;
      if (item['@type'] === 'BlogPosting') {
        headline = typeof item.headline === 'string' ? item.headline : headline;
        description = typeof item.description === 'string' ? item.description : description;
        published = typeof item.datePublished === 'string' ? item.datePublished : published;
        modified = typeof item.dateModified === 'string' ? item.dateModified : modified;
        section = typeof item.articleSection === 'string' ? item.articleSection : section;
        keywords = typeof item.keywords === 'string' ? item.keywords : keywords;
      }
    }
  }
  const titleTag = html.match(/<title>([\s\S]*?)<\/title>/i);
  const fallbackTitle = meta ? decodeEntities(meta.title) : titleTag ? decodeEntities(titleTag[1]) : '';
  const metaDescription = metaContent(head, 'name', 'description') || '';
  const timeMatch = html.match(/<time datetime="(\d{4}-\d{2}-\d{2})"/i);
  const publishedDate = published || metaContent(head, 'property', 'article:published_time') || (timeMatch ? timeMatch[1] : '') || '1970-01-01';
  const modifiedDate = modified || metaContent(head, 'property', 'article:modified_time') || publishedDate;
  const tagMetas = metaContents(head, 'property', 'article:tag');
  const keywordTags = keywords
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean);
  const sectionName = section || metaContent(head, 'property', 'article:section') || '';
  return {
    slug,
    title: headline || fallbackTitle.split(' | ')[0].trim() || slug,
    description: description || metaDescription,
    published: publishedDate,
    modified: modifiedDate,
    section: sectionName,
    tags: tagMetas.length ? tagMetas : keywordTags,
  };
}

export function postEntries(): PostEntry[] {
  return listPostSlugs()
    .map(postEntry)
    .sort((a, b) => {
      if (a.published === b.published) return a.slug.localeCompare(b.slug);
      return a.published < b.published ? 1 : -1;
    });
}
