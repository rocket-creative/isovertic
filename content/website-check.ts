import type { CheckId } from "@/lib/sitecheck";

// Words for the free website check at /website-check. The page around it is in content/site-copy/10-proof.md.
export const websiteCheck = {
  label: "Your website address",
  placeholder: "yourcompany.com",
  button: "Check my site",
  running: "Checking. This takes up to 20 seconds.",
  scoreLine: (score: number, total: number) => `${score} of ${total} checks passed`,
  studyLine: (score: number, total: number, median: number) =>
    `The median biotech startup in our 2026 study passed ${median} of ${total}. You passed ${score}.`,
  studyLink: "Read the study",
  again: "Check another site",
  privacy: "We read the public home page, robots.txt and sitemap, the way a search crawler does. We do not store the address you type.",
  failTitle: "We could not check that site",
  nextTitle: "What to do about it",
  nextText: "Every failed check is something we fix in a Findability Build, for $4,995 once.",
  nextButton: "Talk to us about the result",
  pass: "Pass",
  fail: "Fix",
} as const;

export const checkNames: Record<CheckId, string> = {
  loads: "The home page loads",
  https: "Secure connection",
  title: "The page title says what you do",
  description: "A search description is written",
  h1: "A main headline is on the page",
  text: "Readable without JavaScript",
  org: "Organization data for search engines",
  profiles: "Linked to LinkedIn, Crunchbase or PitchBook",
  team: "A team page is one click away",
  contact: "A way to reach a person",
  dated: "Something shows the site is current",
  aiCrawlers: "AI and search crawlers allowed in",
  sitemap: "A sitemap lists the pages",
  mobile: "Set up for phones",
  canonical: "A preferred address is named",
  share: "A preview image when the link is shared",
  fast: "First response in under 2.5 seconds",
};
