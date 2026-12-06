// Navigation and review notices for the rewritten site. Paths match the URL lines in content/site-copy.
// The new site (2026-12-06): stages, pricing, team, contact. Older pages stay reachable from the footer
// because middleware.ts only serves paths linked from the nav or the footer; dropping a link retires a page.
export const primaryNav = [
  { href: "/stages", label: "Stages" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "Team" },
  { href: "/contact", label: "Contact" },
] as const;

export const headerCta = { href: "/contact", label: "See what people find" } as const;

export const footerCols = [
  {
    h: "Stages",
    items: [
      ["All seven stages", "/stages"],
      ["01 The question", "/stages/the-question"],
      ["02 Work underway", "/stages/work-underway"],
      ["03 The first finding", "/stages/the-first-finding"],
      ["04 Outside validation", "/stages/outside-validation"],
      ["05 Funding", "/stages/funding"],
      ["06 Becoming a company", "/stages/becoming-a-company"],
      ["07 Selling a real product", "/stages/selling-a-real-product"],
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
    h: "Services",
    items: [
      ["Life science website design", "/life-science-website-design"],
      ["AI automation", "/life-science-ai-automation"],
      ["AI training for small businesses", "/ai-training-for-small-business"],
      ["PaperBrief, free", "/paperbrief"],
      ["Website redesign", "/life-science-website-redesign"],
      ["Free AI visibility snapshot", "/ai-visibility-snapshot"],
      ["AI visibility audit", "/ai-visibility-audit"],
      ["AI search optimization", "/ai-search-optimization-life-sciences"],
      ["SEO and content", "/life-science-seo"],
      ["Google Ads", "/life-science-google-ads"],
      ["Lead generation", "/life-science-lead-generation"],
      ["What a biotech website costs", "/biotech-website-cost"],
      ["Agency or in house", "/agency-vs-in-house"],
      ["Connecticut", "/connecticut-life-science-marketing-agency"],
    ],
  },
  {
    h: "Who we work with",
    items: [
      ["CROs", "/cro-marketing"],
      ["Research models", "/research-model-marketing"],
      ["Reagents and antibodies", "/reagent-antibody-marketing"],
      ["Lab equipment", "/lab-equipment-marketing"],
      ["Diagnostics", "/diagnostics-marketing"],
      ["Medical devices", "/medical-device-marketing"],
      ["Medical device launch", "/medical-device-launch-marketing"],
      ["Biotech", "/biotech-marketing"],
      ["CDMOs", "/cdmo-marketing"],
      ["Consulting firms", "/life-science-consulting-marketing"],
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
  { name: "Findability Build, up to 15 pages, one time", price: 4995 },
  { name: "Full Build, up to 40 pages, one time in two payments", price: 8995 },
  { name: "Care plan", price: 50, unit: "a month and up" },
  { name: "Extra page", price: 250 },
];

// The row of links near the foot of each page. Crawlers and readers both use it to reach sibling pages.
export const related = { label: "Related", heading: "Related pages" } as const;

// What llms.txt tells AI assistants about the company.
export const llms = {
  name: "Isovertic",
  summary:
    "Isovertic gets life science researchers, spinouts and product teams found. When an investor, a collaborator or a buyer looks up a researcher, a lab, a project or a product, Isovertic makes sure they find the work, understand it, and reach the right person. Scientists shape the words and engineers build the site. It charges one fee instead of a monthly retainer: $4,995 for a Findability Build or $8,995 in two payments for a Full Build, with care plans from $50 a month. Its campaign line is: your money belongs in the lab.",
  knowsAbout: [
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
    "People: Kristen Coughlin, a trained molecular biologist with ten years in translational research sales, leads the team of scientists. George Stoff, who has built software for more than 30 years, leads the team of engineers.",
    "Location: Long Island, New York. Isovertic works with life science teams across the United States.",
    "Two prices, both one time: a Findability Build for $4,995 with up to 15 pages, and a Full Build for $8,995, paid in two payments, with up to 40 pages, proof and purchasing pages, and the searches rechecked at 90 days. Care plans run month to month from $50. There is no retainer.",
    "Isovertic organizes its work around seven stages of a life science project: the question, work underway, the first finding, outside validation, funding, becoming a company, and selling a real product.",
    "AI does the production work of writing and design. Kristen's team shapes the language and oversees the final wording so it matches what the client publishes; the client's team approves every word before anything goes public.",
    "Isovertic does not promise that AI tools will name or recommend a client, does not promise rankings or funding, and does not sell investor introductions.",
  ],
} as const;
