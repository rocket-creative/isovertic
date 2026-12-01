# CLAUDE.md: ISOVERTIC site

Rules for AI assisted maintenance of this repo (Cursor, Claude Code).

## Stack, never deviate
Next.js App Router, TypeScript strict, Tailwind v4 (CSS first, tokens in app/globals.css @theme), Supabase with RLS, Resend, Vercel. No new UI libraries, no CSS in JS, no component frameworks.

## Design law
Editorial luxury minimalism. Warm white #F5F4F0, ink #14181B, one accent: Navy #0F2C3F. No gradients, no shadows, no border radius above 4px, no stock photos except generic people photos (licensed from Envato) that never claim to show a client or the founders, example pictures drawn by tools/figures always carry the word Example or Sample and use made up company names, no custom cursor (system cursor only), no decoration that does not encode information. The ISOVERTIC mark motif (.iso-mark) is the signature: a filled circle and an angled rise. Do not invent new motifs.

## Positioning canon
`CORE-MESSAGE-FOUNDATION.md` at the repo root is the source of truth for what ISOVERTIC is. Every line of copy that describes the company traces to it. Short version: the growth agency for healthcare, pharma, biotech, medical devices, and life sciences; one senior team owns the pipeline from the first search to the booked meeting; the method is the how, not the hat, and it is not listed on public pages. Say growth agency, never growth firm, capture engine, or pipeline shop. The offer has three levels: the $4,999 website, a catalog site from $9,999, and Enterprise (no published price, contact us), plus monthly services bought one by one. Every price of ours ends in 9. The old packages (Ground State, Excitation, Amplification, Quantum Leap) and 12 month terms were removed on 2026-12-01; do not bring them back. Where this file or CORE-MESSAGE-FOUNDATION.md disagrees with content/site-copy, the site copy is current.

**AI visibility first (George, 2026-12-01):** Isovertic is an AI visibility agency for life science companies first, and a website builder second. The home page title, headline, description and first paragraph lead with AI visibility; the $4,999 website is how we deliver it. The home page owns "AI visibility agency for life science companies"; "life science website design agency" belongs to /life-science-website-design only.

## Skills (docs/skills/)
- `docs/skills/isovertic-voice/SKILL.md`: how to write anything a prospect or client reads. Load for copy, field notes, emails, decks.
- `docs/skills/isovertic-marketing/SKILL.md`: positioning, ICP, offer, engagement length defense, and the ten client model playbooks under `references/`. Load for strategy, proposals, briefs.
- `docs/skills/isovertic-search/SKILL.md`: search first rules for titles, headlines, descriptions, FAQs, and links, with the words buyers actually type. Load before changing any page copy or adding a page.
Read the relevant SKILL.md before writing site copy or client material.

## Writing law (hard rules, lint enforced)
- No hyphens used as dashes, no em dashes, no en dashes anywhere in copy. Slugs and CSS are exempt.
- Banned phrases: "clean and professional", "this framing", "happy to", "through line", "operationally".
- No AI filler. Every claim carries a number, an outcome, or a mechanism.
- Founder voice: confident, caring, grounded in real experience.
- Run `npm run lint:copy` after any copy change.

## Architecture rules
- All copy lives in content/ as typed data or markdown. Never hardcode copy in routes.
- Every public page exports Metadata with a canonical. New pages must be added to app/sitemap.ts only if not generated from content collections (collections are picked up automatically).
- All structured data goes through lib/schema.ts builders. No inline JSON-LD objects.
- Server render everything. No "use client" unless the component genuinely needs state or browser APIs.
- Animations are opt in behind prefers-reduced-motion: no-preference. Static state must always be fully visible.
- Forms post to server actions. The Supabase service role key never appears in client components.

## Before any commit
1. `npm run lint:copy`
2. `npm run build` passes with zero type errors
3. View the page without JavaScript: the copy must be fully present in the HTML.

## Checkout
The price builder (content/price-builder.ts) is the price list. lib/price-math.ts does the arithmetic for both the page and the charge, lib/stripe.ts creates Stripe products and prices from the list, and app/pricing/actions.ts opens Stripe Checkout. The pay form shows to everyone only when builderCopy.checkoutOpen is true; /pricing#preview-checkout shows it for review. Production pushes go to both rewrite-preview and main (main is the live site).

## Search and indexing (2026-12-01 audit)
The site is indexable: there is no robots setting in app/layout.tsx, and it must not come back. Only private pages (thanks, snapshot reports, PaperBrief desk and unsubscribe) carry noindex. middleware.ts sends a retired address to its closest live page with a 301 (MOVED), answers 410 for retired sections (GONE), and gives everything else the 404 page; never redirect to the home page. Sitewide structured data is the organization, the WebSite and the two Person nodes (George, Kristen); each copy page adds a WebPage with dateModified from site.copyUpdated in lib/site.ts, so move that date when copy changes. The entity name is "Isovertic"; capitals are for the logo only. Blue text uses --color-signal-ink (#0074AD); the bright --color-signal is for fills, rules and navy sections. A video with speech needs a .vtt file of the same name beside it.
