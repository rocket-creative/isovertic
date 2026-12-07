// The website check behind the free tool at /website-check and the 2026 biotech startup website study.
// It reads one public homepage, its robots.txt and its sitemap the way a crawler does (no JavaScript),
// and answers yes or no to each check. Plain TypeScript with no framework imports, so the study script
// can run the exact same code with Node.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export type CheckId =
  | "loads"
  | "https"
  | "title"
  | "description"
  | "h1"
  | "text"
  | "org"
  | "profiles"
  | "team"
  | "contact"
  | "dated"
  | "aiCrawlers"
  | "sitemap"
  | "mobile"
  | "canonical"
  | "share"
  | "fast";

export type CheckResult = { id: CheckId; pass: boolean; detail: string };
export type SiteReport = { url: string; finalUrl?: string; checkedAt: string; ok: boolean; error?: string; ms?: number; results: CheckResult[]; score: number; total: number };

// Which group each check belongs to, in the order the tool shows them.
export const CHECK_GROUPS: { name: string; ids: CheckId[] }[] = [
  { name: "What an investor sees", ids: ["title", "h1", "team", "contact", "dated"] },
  { name: "What Google and AI assistants can read", ids: ["text", "org", "profiles", "aiCrawlers", "sitemap", "description", "canonical"] },
  { name: "The basics", ids: ["loads", "https", "mobile", "fast", "share"] },
];

const UA = "IsoverticWebsiteCheck/1.0 (+https://isovertic.com/website-check)";
const MAX_BYTES = 2_000_000;
const TIMEOUT_MS = 8000;
// Search and answer crawlers from the AI companies. A site that blocks these cannot be read for AI answers.
const AI_BOTS = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot", "Googlebot"];

function privateAddress(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
    const mapped = v.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    return mapped ? privateAddress(mapped[1]) : false;
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

/** Turns what a person typed into a public http(s) URL, or explains why it cannot be checked. */
export function normalizeUrl(input: string): URL | string {
  const raw = input.trim();
  if (!raw) return "Type a website address.";
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return "That does not look like a website address.";
  }
  if (!["http:", "https:"].includes(u.protocol)) return "Only website addresses can be checked.";
  if (u.port && !["80", "443"].includes(u.port)) return "Only standard website addresses can be checked.";
  if (u.username || u.password) return "Leave out any user name or password.";
  if (!u.hostname.includes(".") || isIP(u.hostname) || /\.(local|internal|localhost)$/i.test(u.hostname)) return "Type a public website address, such as example.com.";
  return u;
}

async function safeHost(host: string): Promise<boolean> {
  try {
    const addrs = await lookup(host, { all: true });
    return addrs.length > 0 && addrs.every((a) => !privateAddress(a.address));
  } catch {
    return false;
  }
}

// Fetches one public URL, following up to four redirects and checking every hop is a public address.
async function get(url: URL): Promise<{ status: number; url: URL; text: string; ms: number } | null> {
  let current = url;
  const t0 = Date.now();
  for (let hop = 0; hop < 5; hop++) {
    if (!["http:", "https:"].includes(current.protocol) || !(await safeHost(current.hostname))) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const r = await fetch(current, { redirect: "manual", signal: ctrl.signal, headers: { "User-Agent": UA, Accept: "text/html,text/plain;q=0.9,*/*;q=0.5" } });
      if (r.status >= 300 && r.status < 400 && r.headers.get("location")) {
        current = new URL(r.headers.get("location")!, current);
        continue;
      }
      const reader = r.body?.getReader();
      let text = "";
      if (reader) {
        const dec = new TextDecoder();
        let size = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.length;
          text += dec.decode(value, { stream: true });
          if (size > MAX_BYTES) { await reader.cancel(); break; }
        }
      }
      return { status: r.status, url: current, text, ms: Date.now() - t0 };
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

const strip = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const meta = (html: string, attr: string, name: string) => {
  const re = new RegExp(`<meta[^>]+${attr}=["']?${name}["']?[\\s/>][^>]*>?`, "i");
  const tag = html.match(re)?.[0];
  return (tag?.match(/content=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.slice(1).find((x) => x !== undefined) ?? "").trim();
};

// Reads robots.txt and says whether a crawler may fetch the home page.
function allowed(robots: string, bot: string): boolean {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
  let cur: (typeof groups)[number] | null = null;
  let lastWasAgent = false;
  for (const line of robots.split(/\r?\n/)) {
    const m = line.replace(/#.*/, "").trim().match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === "user-agent") {
      if (!cur || !lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else if (cur && (key === "allow" || key === "disallow")) {
      cur.rules.push({ allow: key === "allow", path: val });
      lastWasAgent = false;
    } else lastWasAgent = false;
  }
  const b = bot.toLowerCase();
  const group = groups.find((g) => g.agents.includes(b)) ?? groups.find((g) => g.agents.includes("*"));
  if (!group) return true;
  let best: { allow: boolean; path: string } | null = null;
  for (const r of group.rules) {
    if (!r.path) continue;
    // Robots patterns: "*" matches anything, a trailing "$" anchors the end, everything else is a prefix.
    const re = new RegExp(`^${r.path.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$|\$$/, "$")}`);
    if (re.test("/") && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow))) best = r;
  }
  return best ? best.allow : true;
}

const ORG_TYPES = /"@type"\s*:\s*(\[[^\]]*)?"(Organization|Corporation|LocalBusiness|ProfessionalService|MedicalOrganization|NGO|ResearchOrganization|EducationalOrganization|Hospital|MedicalBusiness)"/;

export async function checkSite(input: string): Promise<SiteReport> {
  const checkedAt = new Date().toISOString();
  const u = normalizeUrl(input);
  if (typeof u === "string") return { url: input, checkedAt, ok: false, error: u, results: [], score: 0, total: 0 };
  const home = await get(new URL("/", u));
  if (!home || home.status >= 400 || !home.text) {
    return { url: u.toString(), checkedAt, ok: false, error: home ? `The site answered with an error (${home.status}).` : "We could not reach that site within 8 seconds.", results: [], score: 0, total: 0 };
  }
  const html = home.text;
  const origin = new URL("/", home.url);
  const [robotsRes, sitemapRes] = await Promise.all([get(new URL("/robots.txt", origin)), get(new URL("/sitemap.xml", origin))]);
  const robots = robotsRes && robotsRes.status < 400 && !/<html/i.test(robotsRes.text.slice(0, 500)) ? robotsRes.text : "";
  const text = strip(html);
  const words = text.split(" ").filter((w) => /[A-Za-z]{2}/.test(w)).length;
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const titleWords = title.split(/[\s|:–—-]+/).filter(Boolean).length;
  const description = meta(html, "name", "description");
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => strip(m[1])).filter(Boolean);
  const ld = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join("\n");
  const links = [...html.matchAll(/<a\b[^>]*href=(?:"([^"]+)"|'([^']+)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => ({ href: m[1] ?? m[2] ?? m[3], text: strip(m[4]).toLowerCase() }));
  const sameAs = /"sameAs"/.test(ld);
  const profileLink = links.some((l) => /linkedin\.com\/company|crunchbase\.com|pitchbook\.com/i.test(l.href));
  const teamLink = links.some((l) => /\/(team|about|leadership|people|our-team|who-we-are|company)(\/|$|#|\?)/i.test(l.href) || /^(team|our team|leadership|about|about us|people|who we are)$/.test(l.text));
  const contact = links.some((l) => /^mailto:|^tel:/i.test(l.href) || /\/(contact|get-in-touch|connect)(\/|$|#|\?)/i.test(l.href) || /^contact( us)?$/.test(l.text));
  const year = new Date().getFullYear();
  const dated = new RegExp(`\\b(${year - 1}|${year})\\b`).test(text.replace(/(©|copyright|&copy;)\s*\d{4}/gi, ""));
  const newsLink = links.some((l) => /\/(news|press|updates|media|blog)(\/|$|#|\?)/i.test(l.href) || /^(news|press|updates|newsroom|press releases?)$/.test(l.text));
  const sitemapFound = (sitemapRes && sitemapRes.status < 400 && /<(urlset|sitemapindex)/i.test(sitemapRes.text)) || /^\s*sitemap\s*:/im.test(robots);
  const blocked = AI_BOTS.filter((b) => robots && !allowed(robots, b));
  const viewport = /<meta[^>]+name=["']?viewport["']?[^>]*width=device-width/i.test(html);
  const canonical = /<link[^>]+rel=["']?canonical["']?[\s/>]/i.test(html);
  const ogImage = meta(html, "property", "og:image") || meta(html, "name", "twitter:image");

  const r = (id: CheckId, pass: boolean, detail: string): CheckResult => ({ id, pass, detail });
  const results: CheckResult[] = [
    r("loads", true, `The home page answered in ${(home.ms / 1000).toFixed(1)} seconds.`),
    r("https", home.url.protocol === "https:", home.url.protocol === "https:" ? "The site uses a secure connection." : "The site does not use a secure (https) connection."),
    r("title", title.length >= 15 && titleWords >= 3, title ? `Title: "${title.slice(0, 90)}"` : "The page has no title."),
    r("description", description.length >= 50, description ? `Description: "${description.slice(0, 120)}"` : "There is no search description, so Google writes its own."),
    r("h1", h1s.length >= 1, h1s.length ? `Main headline: "${h1s[0].slice(0, 90)}"` : "No main headline (H1) in the page as delivered."),
    r("text", words >= 150, `${words} words are readable without JavaScript.${words < 150 ? " Most AI crawlers do not run JavaScript, so they see almost nothing." : ""}`),
    r("org", ORG_TYPES.test(ld), ORG_TYPES.test(ld) ? "Organization data tells search engines who the company is." : "No organization data, so machines have to guess who the company is."),
    r("profiles", sameAs || profileLink, sameAs || profileLink ? "The site points to the company's profiles elsewhere." : "No link to LinkedIn, Crunchbase or PitchBook, and no profile data."),
    r("team", teamLink, teamLink ? "A team or about page is linked from the home page." : "No team or about page linked from the home page."),
    r("contact", contact, contact ? "There is a way to reach someone." : "No contact page, email or phone linked from the home page."),
    r("dated", dated || newsLink, dated ? `The home page shows ${year - 1} or ${year}, so it reads as current.` : newsLink ? "A news or updates page is linked." : "Nothing on the home page shows when it was last updated."),
    r("aiCrawlers", blocked.length === 0, blocked.length ? `robots.txt blocks ${blocked.join(", ")}.` : "Search and AI answer crawlers are allowed in."),
    r("sitemap", !!sitemapFound, sitemapFound ? "A sitemap lists the pages." : "No sitemap found."),
    r("mobile", viewport, viewport ? "The page is set up for phones." : "No mobile viewport setting."),
    r("canonical", canonical, canonical ? "The page names its preferred address." : "No canonical tag."),
    r("share", !!ogImage, ogImage ? "Links shared on LinkedIn or Slack show a preview image." : "No preview image when the link is shared."),
    r("fast", home.ms < 2500, `First response in ${(home.ms / 1000).toFixed(1)} seconds${home.ms < 2500 ? "." : ", slower than most visitors wait."}`),
  ];
  return { url: u.toString(), finalUrl: home.url.toString(), checkedAt, ok: true, ms: home.ms, results, score: results.filter((x) => x.pass).length, total: results.length };
}
