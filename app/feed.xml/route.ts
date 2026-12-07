import { copyPages } from "@/lib/sitecopy";
import { site } from "@/lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The guides, as a feed. Field notes were retired on 2026-12-06 and their URLs answer 410, so the feed
// lists the pages that replaced them as the site's reading material.
const GUIDES_PUBLISHED = "2026-12-06";

export function GET() {
  const items = copyPages()
    .filter((p) => p.path.startsWith("/guides/"))
    .map((p) => `    <item>
      <title>${esc(p.title.split(" | ")[0])}</title>
      <link>${site.url}${p.path}</link>
      <guid>${site.url}${p.path}</guid>
      <pubDate>${new Date(GUIDES_PUBLISHED).toUTCString()}</pubDate>
      <description>${esc(p.description)}</description>
    </item>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.name)} Guides</title>
    <link>${site.url}/guides</link>
    <atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc(site.description)}</description>
    <language>en-us</language>
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
