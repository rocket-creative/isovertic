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
  /** Four drawn icons, one word each. Takes two columns. */
  | { kind: "steps"; label: string; words: readonly [string, string, string, string] };

export type HeroDesign = {
  /** Two short lines shown as the page's H1 in place of the long search headline. */
  headline?: readonly [string, string];
  /** One line under the headline, in place of the lead paragraph. */
  line?: string;
  cards: readonly HeroCard[];
};

const search: HeroCard = { kind: "search", label: "Your buyer asks", query: "Where can I buy an IL6 knockout mouse?" };
const answer: HeroCard = { kind: "answer", label: "Example AI answer", you: "Your company" };
const bars: HeroCard = { kind: "bars", label: "The same website", otherLabel: "A year ago", otherValue: "$34,000", ourLabel: "Today", ourValue: "$4,995" };
const steps: HeroCard = { kind: "steps", label: "What we do", words: ["Write", "Design", "Build", "Secure"] };

export const heroDesigns: Record<string, HeroDesign> = {
  "/": {
    headline: ["Get found on Google.", "Get recommended by AI."],
    line: "Life science websites, written from your science. $4,995 for up to 15 pages.",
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
