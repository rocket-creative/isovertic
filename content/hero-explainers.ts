// The hero design for a page: an optional short display headline and line, and the row of
// motion graphic cards under the buttons. Cards arrive one after another and stay on screen.
// Keep the words to labels: the pictures do the explaining.

/** One price in the hero price card: the big number on the left, what it buys in a box on the right. */
export type PriceRow = { value: string; name: string; info: string };

export type HeroCard =
  /** A search box that types a buyer's question. */
  | { kind: "search"; label: string; query: string }
  /** An example AI answer where "you" lights up. */
  | { kind: "answer"; label: string; you: string }
  /** Two bars: what the same website cost a year ago against our price today. */
  | { kind: "bars"; label: string; otherLabel: string; otherValue: string; ourLabel: string; ourValue: string }
  /** Our price, stated first and plainly, with what it buys and the one line of comparison under it. */
  | { kind: "price"; label: string; rows: readonly PriceRow[]; note: string }
  /** A task moving through steps, left to right, joined by arrows. */
  | { kind: "flow"; label: string; steps: readonly string[] }
  /** Four drawn icons, one word each. Takes two columns. */
  | { kind: "steps"; label: string; words: readonly [string, string, string, string] };

export type HeroDesign = {
  /** Two short lines shown as the page's H1 in place of the long search headline. */
  headline?: readonly [string, string];
  /** One line under the headline, in place of the lead paragraph. Without it the lead's first sentence is used. */
  line?: string;
  cards: readonly HeroCard[];
};

const search: HeroCard = { kind: "search", label: "Your buyer asks", query: "Where can I buy an IL6 knockout mouse?" };
const answer: HeroCard = { kind: "answer", label: "Example AI answer", you: "Your company" };
// George, 2026-12-14: a bar chart led with someone else's price, so at a glance it read as if we charged $30,000 or more.
// The hero now states our price first; the comparison with monthly retainers lives in the pricing sections.
const R: PriceRow = { value: "$1,295", name: "Research Page", info: "One page for an early researcher. Paid once." };
const F: PriceRow = { value: "$5,995", name: "Findability Build", info: "A website of up to 15 pages. Paid once, or in two payments." };
const B: PriceRow = { value: "$9,995", name: "Full Build", info: "Up to 40 pages, with product and evidence pages. Two payments." };
const NOTE = "No monthly retainer. Care plans from $95 a month are optional.";
const price: HeroCard = { kind: "price", label: "What it costs", rows: [R, F, B], note: NOTE };
const bars = price;
// Early research stages (1 to 3) and the home page lead with the Research Page, the lowest price.
const starter: HeroCard = { kind: "price", label: "What it costs", rows: [R, F], note: NOTE };
const steps: HeroCard = { kind: "steps", label: "What we do", words: ["Write", "Design", "Build", "Secure"] };

const asks = (query: string): HeroDesign => ({ cards: [{ kind: "search", label: "Your buyer asks", query }, answer, bars] });

// Cards for the new site: the stranger's search, the path they need to finish, and the money line.
const lookup = (query: string): HeroCard => ({ kind: "search", label: "Someone looks you up", query });
const retainer = price;
// Product teams are pointed at the Full Build, so their page shows that price.
const retainerFull: HeroCard = { kind: "price", label: "What it costs", rows: [F, B], note: NOTE };

export const heroDesigns: Record<string, HeroDesign> = {
  "/life-science-ai-automation": {
    line: "We build software and AI that do your repetitive work. Where a wrong answer would cost you, a person still checks it.",
    cards: [{ kind: "flow", label: "How a task gets handed off", steps: ["A request comes in", "Software does the work", "A person checks it", "It goes out"] }],
  },
  "/ai-visibility-audit": { cards: [search, answer] },
  "/ai-search-optimization-life-sciences": { cards: [search, answer] },
  "/cro-marketing": asks("Which CRO runs GLP toxicology studies?"),
  "/research-model-marketing": asks("Where can I buy an IL6 knockout mouse?"),
  "/reagent-antibody-marketing": asks("Which CD3 antibody works in flow cytometry?"),
  "/lab-equipment-marketing": asks("Which plate reader fits a small lab?"),
  "/diagnostics-marketing": asks("Which lab offers a validated PCR assay?"),
  "/medical-device-marketing": asks("Which device is cleared for this procedure?"),
  "/biotech-marketing": asks("Who is developing a therapy for this target?"),
  // The new site (2026-12-06). No "answer" card here: we never show or promise an AI recommending anyone.
  "/": {
    headline: ["AI can write the page. AI can design the page.", "We get you found."],
    cards: [lookup("your name + your lab"), price],
  },
  "/stages": { cards: [lookup("your name + your lab"), starter] },
  "/stages/the-question": { cards: [lookup("your name + your institution"), starter] },
  "/stages/work-underway": { cards: [lookup("your project + your lab"), starter] },
  "/stages/the-first-finding": { cards: [lookup("your finding, in plain words"), starter] },
  "/stages/outside-validation": { cards: [lookup("your method + collaboration"), retainer] },
  "/stages/funding": { cards: [lookup("your name + your technology"), retainer] },
  "/stages/becoming-a-company": { cards: [lookup("your lab name"), retainer] },
  "/stages/selling-a-real-product": { cards: [lookup("your product name"), retainerFull] },
  // Guides (2026-12-06): what each reader types, then the one fee against a year of retainer.
  "/guides": { cards: [lookup("your company name"), retainer] },
  "/guides/biotech-startup-website": { cards: [lookup("your company name"), retainer] },
  "/guides/stealth-biotech-website": { cards: [lookup("your company name"), retainer] },
  "/guides/explain-your-science-to-investors": { cards: [lookup("your company + what it does"), retainer] },
  "/guides/medical-device-startup-website": { cards: [lookup("your device name"), retainer] },
  "/guides/lab-website": { cards: [lookup("your name + your lab"), retainer] },
  "/guides/pitchbook-crunchbase-profile": { cards: [lookup("your company + funding"), retainer] },
  "/guides/what-investors-find-when-they-google-your-startup": { cards: [lookup("your company name"), retainer] },
  "/guides/biotech-found-in-chatgpt": { cards: [lookup("what does your company do?"), retainer] },
  "/guides/sbir-sttr-website": { cards: [lookup("your company name"), retainer] },
  "/guides/check-a-biotech-startup-before-investing": { cards: [lookup("the company + its founders"), retainer] },
  "/guides/university-spinout-support": { cards: [lookup("your spinout's name"), retainer] },
  "/guides/biotech-website-cost": { cards: [lookup("your company name"), retainer] },
  "/guides/diagnostics-startup-website": { cards: [lookup("your test name"), retainer] },
  "/guides/research-tools-company-website": { cards: [lookup("target + species + application"), retainer] },
  "/guides/contract-research-organization-website": { cards: [lookup("study type + model"), retainer] },
  "/guides/digital-health-startup-website": { cards: [lookup("your company name"), retainer] },
  "/guides/google-ai-overviews": { cards: [lookup("what does your company do?"), retainer] },
  "/guides/google-knowledge-panel-for-a-company": { cards: [lookup("your company name"), retainer] },
  "/guides/researcher-online-profile": { cards: [lookup("your name + your institution"), retainer] },
  "/life-science-website-design": { cards: [lookup("your company name"), retainer] },
  "/life-science-marketing-agency": { cards: [lookup("your company name"), retainer] },
  "/pricing": {
    cards: [price],
  },
};
