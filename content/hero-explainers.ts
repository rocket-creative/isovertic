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
  "/": {
    headline: ["AI visibility for life science.", "Get recommended by AI."],
    line: "Your buyers ask AI who to hire. We make sure it can read your company and recommend it. The website that does it cost $34,000 a year ago. Today it is $4,999.",
    cards: [search, answer, bars],
  },
  "/life-science-website-design": {
    line: "Up to 15 pages, written from your science and checked by a molecular biologist. Live in three to four weeks.",
    cards: [steps, bars],
  },
  "/pricing": {
    line: "The website is one fixed price. Everything after that is month to month, with no 12 month contract.",
    cards: [bars, steps],
  },
};
