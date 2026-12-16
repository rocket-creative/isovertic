// Navigation and review notices for the rewritten site. Paths match the URL lines in content/site-copy.
// The new site (2026-12-06): stages, pricing, team, contact. Older pages stay reachable from the footer
// because middleware.ts only serves paths linked from the nav or the footer; dropping a link retires a page.
import { visibility } from "@/content/visibility";

export const primaryNav = [
  { href: "/stages", label: "Research stages" },
  { href: "/ingenious-case-study", label: "Case study" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "Team" },
  { href: "/contact", label: "Contact" },
] as const;

export const headerCta = { href: "/contact", label: "See what AI says" } as const;

// Sitewide offer strip above the header. Set to null to remove it.
export const promoBanner: { long: string; short: string; href: string; cta: string } | null = {
  long: "Met us at PitchFest? Take $1,000 off a Findability Build or Full Build through December 31.",
  short: "PitchFest: $1,000 off your build until Dec 31.",
  href: "/contact",
  cta: "Claim it",
};

export const footerCols = [
  {
    h: "Research stages",
    items: [
      ["All seven stages", "/stages"],
      ["1. Explain a new idea", "/stages/the-question"],
      ["2. Show the work is active", "/stages/work-underway"],
      ["3. Share a first result", "/stages/the-first-finding"],
      ["4. Find a validation partner", "/stages/outside-validation"],
      ["5. Prepare for investors", "/stages/funding"],
      ["6. Launch the company", "/stages/becoming-a-company"],
      ["7. Help buyers find your product", "/stages/selling-a-real-product"],
    ],
  },
  {
    h: "Company",
    items: [
      ["Pricing", "/pricing"],
      ["Team", "/about"],
      ["Contact", "/contact"],
      ["Terms", "/terms"],
      ["Privacy", "/privacy"],
    ],
  },
  {
    h: "Guides",
    items: [
      ["All guides", "/guides"],
      ["Biotech startup website", "/guides/biotech-startup-website"],
      ["Stealth biotech website", "/guides/stealth-biotech-website"],
      ["Explain your science to investors", "/guides/explain-your-science-to-investors"],
      ["Medical device startup website", "/guides/medical-device-startup-website"],
      ["Lab website or company website", "/guides/lab-website"],
      ["PitchBook and Crunchbase profile", "/guides/pitchbook-crunchbase-profile"],
      ["What investors find on Google", "/guides/what-investors-find-when-they-google-your-startup"],
      ["Found in ChatGPT", "/guides/biotech-found-in-chatgpt"],
      ["SBIR and STTR website funds", "/guides/sbir-sttr-website"],
      ["Check a biotech startup", "/guides/check-a-biotech-startup-before-investing"],
      ["For tech transfer offices", "/guides/university-spinout-support"],
      ["Biotech website cost", "/guides/biotech-website-cost"],
      ["Diagnostics startup website", "/guides/diagnostics-startup-website"],
      ["Research tools company website", "/guides/research-tools-company-website"],
      ["Contract research organization website", "/guides/contract-research-organization-website"],
      ["Digital health startup website", "/guides/digital-health-startup-website"],
      ["Google AI Overviews", "/guides/google-ai-overviews"],
      ["Google knowledge panel", "/guides/google-knowledge-panel-for-a-company"],
      ["Google Scholar and ORCID", "/guides/researcher-online-profile"],
      ["Retainer or one fee", "/guides/agency-retainer-vs-one-fee"],
      ["Agency, freelancer or DIY", "/guides/biotech-website-agency-freelancer-or-diy"],
      ["CDMO website", "/guides/cdmo-website"],
      ["Lab equipment company website", "/guides/lab-equipment-company-website"],
    ],
  },
  {
    h: "More",
    items: [
      ["ingenious case study", "/ingenious-case-study"],
      ...(visibility.listed ? [["Free search: what AI says about you", visibility.path] as [string, string]] : []),
      ["Free website check", "/website-check"],
      ["Biotech startup website study", "/biotech-startup-website-study"],
      ["How we use AI", "/how-we-use-ai"],
      ["Life science website design", "/life-science-website-design"],
      ["Life science marketing agency", "/life-science-marketing-agency"],
      ["AI automation", "/life-science-ai-automation"],
      ["AI training for small businesses", "/ai-training-for-small-business"],
    ],
  },
] as const;

export const footerLine = "We get you found. One fee, so your money stays in the lab.";
export const contactForm = {
  error: "We need your name, a working email, and your company website. Please check those three and send it again.",
  failed: "Something failed on our side and your request did not reach us. Please email sales@isovertic.com and we will answer from there.",
  subject: "Contact form",
} as const;

// Search first plumbing. One list of published prices feeds the structured data and llms.txt,
// so a price is never stated one way on a page and another way to a crawler.
export const publishedOffers: readonly { name: string; price: number; unit?: string }[] = [
  { name: "Free search: what people find when they look you up", price: 0 },
  { name: "Research Page, one page, one time", price: 1295 },
  { name: "Findability Build, up to 15 pages, one time", price: 5995 },
  { name: "Full Build, up to 40 pages, one time in two payments", price: 9995 },
  { name: "Care plan", price: 95, unit: "a month and up" },
  { name: "Extra page", price: 250 },
];

// The row of links near the foot of each page. Crawlers and readers both use it to reach sibling pages.
export const related = { label: "Related", heading: "Related pages" } as const;

// What llms.txt tells AI assistants about the company.
export const llms = {
  name: "Isovertic",
  summary:
    "Isovertic gets life science researchers, spinouts and product teams found. When an investor, a collaborator or a buyer looks up a researcher, a lab, a project or a product, Isovertic makes sure they find the work, understand it, and reach the right person. Kristen Coughlin leads scientific review and George Stoff leads design and development. It charges one fee instead of a monthly retainer: $1,295 for a Research Page (one page for an early researcher), $5,995 for a Findability Build or $9,995 in two payments for a Full Build, with optional care plans from $95 a month. Its campaign line is: your money belongs in the lab.",
  knowsAbout: [
    "Helping life science researchers, spinouts and product teams get found",
    "Scientific writing for business and scientific readers",
    "Biotech, spinout and life science product websites",
    "AI visibility",
    "AI search optimization",
    "Life science website design",
    "Biotech website design",
    "Life science SEO",
    "Scientific content marketing",
    "Google Ads for life science companies",
    "Marketing for contract research organizations",
    "Medical device marketing",
    "Diagnostics marketing",
    "Research model and reagent marketing",
    "AI automation for life science companies",
    "AI training for small businesses on Long Island and in New York",
  ],
  facts: [
    "People: Kristen Coughlin, a trained molecular biologist with ten years in translational research sales, leads scientific review. George Stoff, who has built software for more than 30 years, leads design and development.",
    "Location: Long Island, New York. Isovertic works with life science teams across the United States.",
    "Three prices, all one time: a Research Page for $1,295 with one page, a Findability Build for $5,995 with up to 15 pages, and a Full Build for $9,995, paid in two payments, with up to 40 pages, proof and purchasing pages, and the searches rechecked at 90 days. Optional care plans run month to month from $95. The build does not require a retainer.",
    "Isovertic organizes its work around seven stages of a life science project: explain a new idea, show the work is active, share a first result, find a validation partner, prepare for investors, launch the company, and help buyers find your product.",
    "AI does the production work of writing and design. Kristen reviews the wording against what the client has published; the client's team approves every word before anything goes public.",
    "Isovertic does not promise that AI tools will name or recommend a client, does not promise rankings or funding, and does not sell investor introductions.",
  ],
} as const;
