import type { APIRoute } from 'astro';
import { escapeXml, listProjectSlugs, listTopicSlugs, postEntries } from '../lib/legacy';

export const prerender = true;

const SITE = 'https://logismikolabs.com';

const PAGE_LASTMOD: Record<string, string> = {
  '/': '2026-12-23',
  '/services/': '2026-12-23',
  '/faq/': '2026-12-23',
  '/accessibility/': '2026-12-28',
  '/audit/': '2026-12-28',
  '/projects/': '2026-12-28',
  '/writing/': '2026-12-28',
};

const OLDER_PROJECTS = new Set([
  'mobile-engineering-standards',
  'web-design-system',
  'screencap',
  'screencheck',
  'pngtool',
]);

export const GET: APIRoute = () => {
  const entries: Array<[string, string]> = [];
  for (const [path, lastmod] of Object.entries(PAGE_LASTMOD)) entries.push([path, lastmod]);
  for (const slug of listProjectSlugs()) {
    entries.push([`/projects/${slug}/`, OLDER_PROJECTS.has(slug) ? '2026-12-23' : '2026-12-28']);
  }
  for (const post of postEntries()) {
    entries.push([`/writing/${post.slug}.html`, post.modified]);
  }
  for (const topic of listTopicSlugs()) {
    entries.push([`/writing/topics/${topic}/`, '2026-12-28']);
  }
  const urls = entries
    .map(([path, lastmod]) => `  <url>\n    <loc>${escapeXml(SITE + path)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
