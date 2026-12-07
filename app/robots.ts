import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Everyone may crawl. The AI crawlers are named anyway so the choice is explicit: the search bots
// (OAI-SearchBot, Claude-SearchBot, PerplexityBot) decide whether we can be cited in answers, and the
// user bots (ChatGPT-User, Claude-User, Perplexity-User) fetch a page when someone asks about it.
const AI_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "meta-externalagent",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }, ...AI_BOTS.map((userAgent) => ({ userAgent, allow: "/" }))],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
