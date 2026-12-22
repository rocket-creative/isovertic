import { NextResponse, type NextRequest } from "next/server";
import { footerCols, primaryNav } from "@/content/site-nav";

// Only the pages in the navigation are reachable. A retired address goes to the live page that answers the same
// need with a permanent redirect, or says it is gone. Anything else gets the 404 page. Nothing redirects to the
// home page, because search engines read a mass redirect to the home page as a soft 404.
// The contact form and the two tools (PaperBrief and the AI visibility snapshot) have to post, so their paths accept form submissions.
const livePaths = new Set<string>([
  "/",
  // Where Stripe returns a buyer after paying.
  "/thanks",
  // Unlisted public sector page, sent by direct link on bids (2026-12-15). Not in the nav, footer or sitemap.
  "/public-sector",
  ...primaryNav.map((l) => l.href),
  ...footerCols.flatMap((c) => c.items.map(([, href]) => href)),
]);

// Retired 2026-12-06 with the new site: each old page goes to the live page that answers the same need.
// Exact matches are evaluated before broader retired sections. Do not send old articles to an unrelated
// hub or to another retired URL. Search Console historically reported those as redirect/404 exclusions.
const EXACT_MOVED = new Map<string, string>([
  ["/industries/startups", "/guides/biotech-startup-website"],
  ["/answers/how-do-i-get-my-company-cited-by-chatgpt", "/guides/biotech-found-in-chatgpt"],
  ["/answers/how-much-does-a-life-science-marketing-agency-cost", "/guides/agency-retainer-vs-one-fee"],
  ["/field-notes/how-to-get-cited-by-ai-search", "/guides/biotech-found-in-chatgpt"],
]);
// Withdrawn offers and medical-marketing compliance documents have no equivalent current page.
// Keep their deliberate retirement explicit, without creating misleading or generic redirects.
const EXACT_GONE = new Set([
  "/compliance/baa-request",
  "/compliance/sensitive-data-governance",
  "/compliance/hipaa-posture",
  "/review-status",
  "/answers/how-long-does-mlr-review-take",
  "/answers/what-happens-in-the-first-90-days",
  "/answers/what-is-the-difference-between-baseline-and-catalyst",
  "/answers/what-is-a-claim-library",
  "/answers/do-social-posts-need-mlr-review",
  "/answers/what-content-should-a-biotech-publish-monthly",
]);

const MOVED: [string, string][] = [
  // Printed on the conference cards as a QR code, so it must keep landing somewhere useful.
  ["/what-is-isovertic", "/about"],
  ["/ai-visibility-audit", "/pricing"],
  ["/ai-search-optimization-life-sciences", "/guides/biotech-found-in-chatgpt"],
  ["/life-science-website-redesign", "/life-science-website-design"],
  ["/biotech-website-design", "/life-science-website-design"],
  ["/biotech-website-cost", "/guides/biotech-website-cost"],
  ["/life-science-seo", "/guides/google-ai-overviews"],
  ["/agency-vs-in-house", "/life-science-marketing-agency"],
  ["/cro-marketing", "/guides/contract-research-organization-website"],
  ["/research-model-marketing", "/guides/research-tools-company-website"],
  ["/reagent-antibody-marketing", "/guides/research-tools-company-website"],
  ["/lab-equipment-marketing", "/guides/research-tools-company-website"],
  ["/diagnostics-marketing", "/guides/diagnostics-startup-website"],
  ["/medical-device-marketing", "/guides/medical-device-startup-website"],
  ["/medical-device-launch-marketing", "/guides/medical-device-startup-website"],
  ["/cdmo-marketing", "/guides/cdmo-website"],
  ["/biotech-marketing", "/life-science-marketing-agency"],
  ["/life-science-consulting-marketing", "/life-science-marketing-agency"],
  ["/answers", "/about"],
  ["/results", "/about"],
  ["/compare", "/pricing"],
  ["/web-development", "/pricing"],
  ["/audit", "/pricing"],
  ["/start", "/contact"],
  ["/services", "/pricing"],
  ["/people", "/about"],
  ["/system", "/about"],
  ["/protocol", "/about"],
];
// Services no longer offered on the site, retired 2026-12-06.
const GONE = ["/field-notes", "/resources", "/glossary", "/problems", "/industries", "/welcome", "/life-science-google-ads", "/life-science-lead-generation", "/connecticut-life-science-marketing-agency"];
const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);
const gonePage = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>This page was removed | Isovertic</title></head><body style="font-family:system-ui,sans-serif;background:#F5F4F0;color:#14181B;margin:0;padding:12vh 24px;text-align:center"><h1 style="font-size:28px">This page was removed</h1><p>We rebuilt the site and this page did not come with it.</p><p><a href="/" style="color:#0F2C3F">Go to the Isovertic home page</a></p></body></html>`;

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, "") || "/";
  // The price builder posts its checkout form to the page it sits on.
  const open = path === "/contact" || path === "/pricing" || path === "/life-science-ai-automation" || ["/paperbrief", "/ai-visibility-snapshot"].some((p) => path === p || path.startsWith(`${p}/`));
  if (open || path === "/api/cron/paperbrief" || path === "/api/cron/paperbrief-digest" || path === "/api/snapshot/continue" || path === "/api/stripe/sync") return NextResponse.next();
  if (path.startsWith("/api/") || (request.method !== "GET" && request.method !== "HEAD"))
    return new NextResponse("This address does not accept submissions.", { status: 503 });
  if (!livePaths.has(path)) {
    const exact = EXACT_MOVED.get(path);
    if (exact) return NextResponse.redirect(new URL(exact, request.url), 301);
    if (EXACT_GONE.has(path)) return new NextResponse(gonePage, { status: 410, headers: { "Content-Type": "text/html; charset=utf-8" } });
    const moved = MOVED.find(([from]) => under(path, from));
    if (moved) return NextResponse.redirect(new URL(moved[1], request.url), 301);
    if (GONE.some((g) => under(path, g))) return new NextResponse(gonePage, { status: 410, headers: { "Content-Type": "text/html; charset=utf-8" } });
    // No such single segment page exists, so this renders the 404 page with a 404 status.
    return NextResponse.rewrite(new URL("/page-not-found", request.url));
  }
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next/|.*\\.[^/]+$).*)"] };
