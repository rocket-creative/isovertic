import { NextResponse, type NextRequest } from "next/server";
import { footerCols, primaryNav } from "@/content/site-nav";

// Only the pages in the navigation are reachable. A retired address goes to the live page that answers the same
// need with a permanent redirect, or says it is gone. Anything else gets the 404 page. Nothing redirects to the
// home page, because search engines read a mass redirect to the home page as a soft 404.
// The contact form and the two tools (PaperBrief and the AI visibility snapshot) have to post, so their paths accept form submissions.
const livePaths = new Set<string>([
  "/",
  // Printed on the conference cards as a QR code, so it is open without a nav link.
  "/what-is-isovertic",
  // Where Stripe returns a buyer after paying.
  "/thanks",
  ...primaryNav.map((l) => l.href),
  ...footerCols.flatMap((c) => c.items.map(([, href]) => href)),
]);

const MOVED: [string, string][] = [
  ["/answers", "/what-is-isovertic"],
  ["/results", "/what-is-isovertic"],
  ["/compare", "/agency-vs-in-house"],
  ["/audit", "/ai-visibility-audit"],
  ["/start", "/contact"],
  ["/services", "/pricing"],
  ["/people", "/about"],
  ["/system", "/about"],
  ["/protocol", "/about"],
];
const GONE = ["/field-notes", "/resources", "/glossary", "/problems", "/industries", "/welcome"];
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
    const moved = MOVED.find(([from]) => under(path, from));
    if (moved) return NextResponse.redirect(new URL(moved[1], request.url), 301);
    if (GONE.some((g) => under(path, g))) return new NextResponse(gonePage, { status: 410, headers: { "Content-Type": "text/html; charset=utf-8" } });
    // No such single segment page exists, so this renders the 404 page with a 404 status.
    return NextResponse.rewrite(new URL("/page-not-found", request.url));
  }
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next/|.*\\.[^/]+$).*)"] };
