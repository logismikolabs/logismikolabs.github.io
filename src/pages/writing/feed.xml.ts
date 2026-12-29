import type { APIRoute } from 'astro';
import { escapeXml, postEntries } from '../../lib/legacy';

export const prerender = true;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function rfc822(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return 'Thu, 01 Jan 1970 00:00:00 GMT';
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  return `${DAYS[parsed.getUTCDay()]}, ${day} ${MONTHS[parsed.getUTCMonth()]} ${parsed.getUTCFullYear()} 00:00:00 GMT`;
}

export const GET: APIRoute = () => {
  const posts = postEntries();
  const lastBuild = posts.reduce((latest, post) => (post.modified > latest ? post.modified : latest), posts[0]?.modified ?? '2026-12-28');
  const items = posts
    .map((post) => {
      const link = `https://logismikolabs.com/writing/${post.slug}.html`;
      const categories = [post.section, ...post.tags]
        .filter(Boolean)
        .map((category) => `      <category>${escapeXml(category)}</category>`)
        .join('\n');
      return [
        '    <item>',
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="false">${link}</guid>`,
        `      <pubDate>${rfc822(post.published)}</pubDate>`,
        `      <description>${escapeXml(post.description)}</description>`,
        '      <author>logismikolabs@gmail.com (Logismiko Labs)</author>',
        categories,
        '    </item>',
      ].join('\n');
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Logismiko Labs · Writing</title>
    <link>https://logismikolabs.com/writing/</link>
    <description>Engineering notes from Logismiko Labs on mobile budgets, store review, visual QA, AI engineering, web engineering, and product consulting.</description>
    <lastBuildDate>${rfc822(lastBuild)}</lastBuildDate>
    <language>en-US</language>
    <managingEditor>logismikolabs@gmail.com (Logismiko Labs)</managingEditor>
    <webMaster>logismikolabs@gmail.com (Logismiko Labs)</webMaster>
    <atom:link href="https://logismikolabs.com/writing/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
