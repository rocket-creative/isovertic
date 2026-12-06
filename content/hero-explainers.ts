// The hero design for a page: an optional short display headline and line, and the row of
// motion graphic cards under the buttons. Cards arrive one after another and stay on screen.
// Keep the words to labels: the pictures do the explaining.

export type HeroCard =
  /** A search box that types a buyer's question. */
  | { kind: "search"; label: string; query: string }
  /** An example AI answer where "you" lights up. */
  | { kind: "answer"; label: string; you: string }
  /** Two bars: what the same website cost a year ago against our price today. */
  | { kind: "bars"; label: string; otherLabel: string; otherValue: string; ourLabel: string; ourValue: string }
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
const bars: HeroCard = { kind: "bars", label: "The same website", otherLabel: "A year ago", otherValue: "$34,000", ourLabel: "Today", ourValue: "$4,999" };
const steps: HeroCard = { kind: "steps", label: "What we do", words: ["Write", "Design", "Build", "Secure"] };

const asks = (query: string): HeroDesign => ({ cards: [{ kind: "search", label: "Your buyer asks", query }, answer, bars] });

// Cards for the new site: the stranger's search, the path they need to finish, and the money line.
const lookup = (query: string): HeroCard => ({ kind: "search", label: "Someone looks you up", query });
const retainer: HeroCard = { kind: "bars", label: "A year of marketing", otherLabel: "Monthly retainer", otherValue: "$36,000", ourLabel: "Isovertic, once", ourValue: "$4,995" };
// Product teams are pointed at the Full Build, so their page shows that price.
const retainerFull: HeroCard = { ...retainer, ourValue: "$8,995" } as HeroCard;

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
    cards: [lookup("your name + your lab"), retainer],
  },
  "/stages": { cards: [lookup("your name + your lab"), retainer] },
  "/stages/the-question": { cards: [lookup("your name + your institution"), retainer] },
  "/stages/work-underway": { cards: [lookup("your project + your lab"), retainer] },
  "/stages/the-first-finding": { cards: [lookup("your finding, in plain words"), retainer] },
  "/stages/outside-validation": { cards: [lookup("your method + collaboration"), retainer] },
  "/stages/funding": { cards: [lookup("your company + funding"), retainer] },
  "/stages/becoming-a-company": { cards: [lookup("your lab name"), retainer] },
  "/stages/selling-a-real-product": { cards: [lookup("your product name"), retainerFull] },
  "/life-science-website-design": {
    line: "Up to 15 pages, written from your science and checked by a molecular biologist. Live in three to four weeks.",
    cards: [steps, bars],
  },
  "/pricing": {
    cards: [retainer],
  },
};
