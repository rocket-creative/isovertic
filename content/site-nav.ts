// Navigation and review notices for the rewritten site. Paths match the URL lines in content/site-copy.
export const primaryNav = [
  { href: "/", label: "$4,999 website" },
  { href: "/life-science-ai-automation", label: "Automation" },
  { href: "/ai-visibility-audit", label: "AI visibility" },
  { href: "/ai-training-for-small-business", label: "AI training" },
  { href: "/paperbrief", label: "PaperBrief" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
] as const;

export const headerCta = { href: "/ai-visibility-snapshot", label: "Get the free snapshot" } as const;

export const footerCols = [
  {
    h: "Services",
    items: [
      ["The $4,999 website", "/life-science-website-design"],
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
  {
    h: "Company",
    items: [
      ["Pricing", "/pricing"],
      ["What a biotech website costs", "/biotech-website-cost"],
      ["Agency or in house", "/agency-vs-in-house"],
      ["Connecticut", "/connecticut-life-science-marketing-agency"],
      ["About", "/about"],
      ["Contact", "/contact"],
      ["Terms", "/terms"],
      ["Privacy", "/privacy"],
    ],
  },
] as const;

export const footerLine = "AI visibility and websites for life science companies.";
export const contactForm = {
  error: "We need your name, a working email, and your company website. Please check those three and send it again.",
  failed: "Something failed on our side and your request did not reach us. Please email sales@isovertic.com and we will answer from there.",
  subject: "Contact form",
} as const;

// Search first plumbing. One list of published prices feeds the structured data and llms.txt,
// so a price is never stated one way on a page and another way to a crawler.
export const publishedOffers: readonly { name: string; price: number; unit?: string }[] = [
  { name: "AI visibility snapshot", price: 0 },
  { name: "Life science website, up to 15 pages", price: 4999 },
  { name: "Catalog site, built from your product data", price: 9999, unit: "and up" },
  { name: "Full AI visibility audit", price: 2499 },
  { name: "Website hosting and care", price: 49, unit: "a month and up" },
  { name: "AI visibility monitoring", price: 499, unit: "a month and up" },
  { name: "Search and publishing", price: 999, unit: "a month" },
  { name: "Google Ads management", price: 749, unit: "a month plus 10% of ad spend" },
];

// The row of links near the foot of each page. Crawlers and readers both use it to reach sibling pages.
export const related = { label: "Related", heading: "Related pages" } as const;

// What llms.txt tells AI assistants about the company.
export const llms = {
  name: "Isovertic",
  summary:
    "Isovertic is an AI visibility agency for life science companies: a boutique agency with the impact of a much larger firm. It helps life science companies show up on Google and get recommended by AI assistants such as ChatGPT, and it builds the complete websites that make that possible for a fixed price of $4,999. That includes contract research organizations, research model providers, reagent and antibody suppliers, lab equipment makers, diagnostics companies, medical device companies, and biotech startups.",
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
    "People: George Stoff, Founder and Lead Engineer, has built software for more than 30 years. Kristen Coughlin, Chief Operating Officer, is a trained molecular biologist.",
    "Location: Long Island, New York. Isovertic works with life science companies across the United States and meets clients in Connecticut, New York, and Boston.",
    "The website price is fixed at $4,999 for up to 15 pages. Monthly services run month to month. Clients can stop them with 30 days notice. There is no 12 month contract.",
    "There are three ways to buy: the $4,999 website, a catalog site from $9,999 with a page for each product built from the client's data, and Enterprise for larger companies and several brands, which is scoped with the client and has no published price. Monthly services are added one by one.",
    "Software runs the free AI visibility snapshot. It asks ChatGPT, Gemini, Perplexity, and Claude ten buyer questions, three times each. The report arrives within 24 hours.",
    "AI helps build the first draft from the client's materials. Kristen reviews the technical wording, and the client's team approves the copy before anything launches.",
  ],
} as const;
