import { readFileSync, readdirSync } from 'node:fs';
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
  if (!cachedMeta) {
    cachedMeta = JSON.parse(readFileSync(join(contentRoot, 'legacy-meta.json'), 'utf8'));
  }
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

const JSONLD_RE = /<script type="application\/ld\+json">[\s\S]*?<\/script>/gi;

export function loadLegacy(rel: string): LegacyPage {
  const meta = metaMap()[rel];
  if (!meta) throw new Error(`No metadata for legacy page: ${rel}`);
  return { ...meta, mainHtml: read(rel).trim() };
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
  const meta = metaMap()[rel];
  if (!meta) throw new Error(`No metadata for legacy post: ${rel}`);
  const fragment = read(rel);
  let headline = '';
  let description = '';
  let published = '';
  let modified = '';
  let section = '';
  let keywords = '';
  for (const block of meta.jsonLdHtml.match(JSONLD_RE) || []) {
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
  const metaDescription = metaContent(meta.metaHtml, 'name', 'description') || '';
  const timeMatch = fragment.match(/<time datetime="(\d{4}-\d{2}-\d{2})"/i);
  const publishedDate = published || metaContent(meta.metaHtml, 'property', 'article:published_time') || (timeMatch ? timeMatch[1] : '') || '1970-01-01';
  const modifiedDate = modified || metaContent(meta.metaHtml, 'property', 'article:modified_time') || publishedDate;
  const tagMetas = metaContents(meta.metaHtml, 'property', 'article:tag');
  const keywordTags = keywords
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean);
  const sectionName = section || metaContent(meta.metaHtml, 'property', 'article:section') || '';
  return {
    slug,
    title: headline || decodeEntities(meta.title).split(' | ')[0].trim() || slug,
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
