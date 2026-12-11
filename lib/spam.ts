// Scores a contact form submission for signs that it is a sales pitch aimed at us rather than a request
// for our help. Every pitch the form received from September to December 2026 named isovertic.com in its
// own message ("I took a quick look at isovertic.com..."), which a buyer asking about their own work
// almost never does, so that signal alone crosses the line. The others add up.
//
// A filtered submission is still saved to the leads table (source_path ends in "(filtered)") with the
// reasons, so a real request caught by mistake can be found. It just does not email sales.

export const PITCH_THRESHOLD = 3;

const PITCH_PHRASES: [RegExp, string][] = [
  [/\b(came across|stumbled (up)?on|took a (quick )?look|was (looking|going) (over|through)|checked out) (your|isovertic)/i, "opens with a look at our site"],
  [/\bnoticed (an opportunity|that you|your (site|website))/i, "noticed something about our site"],
  [/\b(we|our team|our agency|our company) (help|helps|offer|offers|provide|provides|specialize|specializes|build|builds)\b/i, "describes a service they sell"],
  [/\b(search index|submit (your )?(site|website)|backlinks?|guest post|link building|white ?label|lead generation|outsourc)/i, "classic vendor offer"],
  [/\b(instagram|tiktok|followers|likes and views|social media (growth|presence))\b/i, "social growth offer"],
  [/\b(rank (higher|on (the )?first page)|first page of google|organic listings|SEO (and|&|\+) GEO|(SEO|GEO) services)\b/i, "SEO pitch"],
  [/\b(projects? start(s)? (from|at)|starting (from|at) \$|per month|samples? (of our work|if you)|portfolio)\b/i, "quotes their own prices"],
  [/\b(if you('| a)re (interested|open)|happy to (send|share|chat)|let me know if (you|this)|worth a (quick )?(chat|call))\b/i, "sales close"],
  [/\b(unsubscribe|opt out|reply (with )?(stop|no))\b/i, "mailing list footer"],
];

const OWN_DOMAIN = /isovertic\s*\.\s*com|https?:\/\/(www\.)?isovertic/i;

export type PitchCheck = { score: number; reasons: string[]; filtered: boolean };

export function pitchCheck(input: {
  website: string;
  /** The answers a buyer writes about themselves: what to search for, stage, audience, anything else. */
  answers: string[];
  /** Milliseconds since the page loaded, from the hidden field the browser fills. Null if missing. */
  elapsedMs: number | null;
}): PitchCheck {
  const reasons: string[] = [];
  let score = 0;
  const add = (n: number, why: string) => {
    score += n;
    reasons.push(why);
  };
  const all = input.answers.join("\n");

  if (OWN_DOMAIN.test(all)) add(3, "names isovertic.com in the message");
  for (const [re, why] of PITCH_PHRASES) if (re.test(all)) add(1, why);

  const links = all.match(/https?:\/\/\S+|\b[a-z0-9-]+\.(com|net|io|pro|site|business|biz|co)\b/gi) ?? [];
  const foreign = links.filter((l) => !OWN_DOMAIN.test(l) && !(input.website && l.toLowerCase().includes(input.website.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").split("/")[0])));
  if (foreign.length >= 2) add(1, "links to other sites");

  // The search box asks for a name, not a letter. A greeting or several paragraphs there is a pitch pasted in.
  const first = input.answers[0] ?? "";
  if (/^\s*(hi|hello|hey|dear|greetings|good (morning|afternoon))\b/i.test(first)) add(1, "starts the search box with a greeting");
  if (first.length > 300 || (first.match(/\n\s*\n/g) ?? []).length >= 2) add(1, "writes a letter in the search box");

  // A website field holding a person's name, not an address.
  if (input.website && !/[.]/.test(input.website) && /\s/.test(input.website.trim())) add(1, "website field holds a name");

  if (input.elapsedMs === null) add(1, "browser script did not run");
  else if (input.elapsedMs < 4000) add(2, "sent within four seconds of loading");

  return { score, reasons, filtered: score >= PITCH_THRESHOLD };
}
