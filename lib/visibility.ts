import Anthropic from "@anthropic-ai/sdk";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PROVIDER_ORDER, activeProviders, ask, type Citation, type Provider } from "@/lib/visibility-providers";
import type { Subject, SubjectKind } from "@/lib/visibility-subject";

// The free AI visibility snapshot, software only. Server only.
// 1. Read the company's own site and check whether AI crawlers can.
// 2. Write the questions a buyer would ask (the requester can edit them).
// 3. Ask each assistant each question several times, because answers change from run to run.
// 4. Count how often the company is named, and have Claude compare what was said with the site.
// Nobody at Isovertic reads a snapshot before the requester does. The report says so.

export const QUESTIONS = 10;
export const RUNS = 3;
export const DAYS_BETWEEN = 30;
export const JOBS_PER_DAY = 20;

export type Crawl = {
  reachable: boolean;
  robots: "found" | "missing";
  bots: { name: string; owner: string; blocked: boolean }[];
  words: number;
  title: string;
  description: string;
  structuredData: boolean;
  sitemap: boolean;
  llmsTxt: boolean;
  /** The home page asks search engines not to index it, by meta tag or by header. Absent on reports made before 2026-12-01. */
  noindex?: boolean;
};
export type Job = {
  id: string; created_at: string; account_id: string; company: string; buyers: string | null;
  /** Null on a subject the requester gave no website for: a researcher with only a paper. */
  domain: string | null;
  /** Null on a job started from one typed line, where the subject carries the description instead. */
  sells: string | null;
  /** The line the requester typed. Null on jobs made before 2026-12-09. */
  asked_for: string | null;
  /** What the snapshot is about. Null on jobs made before 2026-12-09, which were always a domain. */
  subject: Subject | null;
  competitors: string[]; questions: string[]; crawl: Crawl | null; site_text: string | null;
  /** Parallel to questions. Empty on jobs made before 2026-12-09, which were all discovery. */
  question_kinds: QuestionKind[];
  status: "questions" | "running" | "analyzing" | "done" | "failed"; report: Report | null; origin: string | null;
  locked_until: string | null; started_at: string | null; done_at: string | null; google_requested_at: string | null;
};
export type Report = {
  providers: Provider[];
  /** Discovery questions only, so the number means "came up without being named". */
  overall: { named: number; asked: number };
  /** Questions that named the subject outright. Absent on reports made before 2026-12-09. */
  lookup?: { named: number; asked: number };
  byProvider: { provider: Provider; named: number; asked: number; failed: number }[];
  byQuestion: { question: string; kind: QuestionKind; cells: { provider: Provider; named: number; asked: number }[] }[];
  /**
   * The pages the assistants read while answering, most cited first. `mine` marks a page on the
   * subject's own host, so the report can show which answers leaned on somebody else's page.
   * Absent on reports made before 2026-12-09.
   */
  cited?: { url: string; title: string; answers: number; mine: boolean }[];
  headline: string;
  described: string;
  competitors: { name: string; mentions: number }[];
  wrong: { assistant: string; question: string; said: string; site_says: string }[];
  fixes: { title: string; why: string; how: string }[];
};

// ---------- reading the site ----------

const BOTS: [string, string][] = [
  ["GPTBot", "OpenAI training"],
  ["OAI-SearchBot", "ChatGPT search"],
  ["ChatGPT-User", "ChatGPT browsing"],
  ["ClaudeBot", "Anthropic"],
  ["Claude-SearchBot", "Claude search"],
  ["PerplexityBot", "Perplexity"],
  ["Google-Extended", "Gemini"],
  ["Googlebot", "Google Search and AI answers"],
];

async function get(url: string, max = 700_000): Promise<{ ok: boolean; status: number; text: string; robotsHeader: string }> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "IsoverticSnapshot/1.0 (+https://isovertic.com/ai-visibility-audit)", Accept: "text/html,text/plain,*/*" },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const text = res.ok ? (await res.text()).slice(0, max) : "";
    return { ok: res.ok, status: res.status, text, robotsHeader: res.headers.get("x-robots-tag") ?? "" };
  } catch {
    return { ok: false, status: 0, text: "", robotsHeader: "" };
  }
}

/** Is this crawler shut out of the whole site by robots.txt? Reads its own group, else the * group. */
function blocked(robots: string, bot: string): boolean {
  const groups: { agents: string[]; rules: string[] }[] = [];
  let current: { agents: string[]; rules: string[] } | null = null;
  let lastWasAgent = false;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!current || !lastWasAgent) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (current && (key === "disallow" || key === "allow")) current.rules.push(`${key}:${value}`);
    }
  }
  const group = groups.find((g) => g.agents.includes(bot.toLowerCase())) ?? groups.find((g) => g.agents.includes("*"));
  return Boolean(group && group.rules.includes("disallow:/") && !group.rules.includes("allow:/"));
}

const visible = (html: string) =>
  html
    .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Fetches the page the way a crawler does, with no JavaScript, and reports what a crawler would find.
 * Takes a bare domain ("acmebio.com") or a full address ("https://med.yale.edu/lab/doe"), because the
 * page worth checking for a researcher is their lab or faculty page, not their university's homepage.
 * robots.txt, the sitemap and llms.txt are always read at the origin, since that is where they live.
 */
export async function readSite(target: string): Promise<{ crawl: Crawl; text: string }> {
  let origin: string;
  let page: string;
  let domain: string;
  try {
    const u = new URL(/^https?:\/\//i.test(target) ? target : `https://${target}`);
    origin = u.origin;
    page = u.href;
    domain = u.hostname;
  } catch {
    throw new Error("not a readable address");
  }
  const [home, robots, llms, sitemap] = await Promise.all([get(page), get(`${origin}/robots.txt`, 100_000), get(`${origin}/llms.txt`, 2000), get(`${origin}/sitemap.xml`, 2000)]);
  const homeText = visible(home.text);
  const robotsOk = robots.ok && !/<html/i.test(robots.text);

  // A few more pages give the fact check something to check against. Same host only.
  const links = [...home.text.matchAll(/href=["']([^"'#?]+)["']/gi)]
    .map((m) => m[1])
    .filter((h) => /about|service|product|capabilit|technolog|platform|solution|what-we|model|catalog/i.test(h))
    .map((h) => {
      try {
        // Relative links resolve against the page we read, not the origin, so a lab page deep in a
        // university site still follows its own neighbours.
        const u = new URL(h, page);
        return u.hostname.replace(/^www\./, "") === domain.replace(/^www\./, "") ? u.href : "";
      } catch {
        return "";
      }
    })
    .filter(Boolean);
  const extra = await Promise.all([...new Set(links)].slice(0, 4).map((u) => get(u, 400_000)));
  const text = [homeText.slice(0, 9000), ...extra.map((p) => visible(p.text).slice(0, 5000))].filter(Boolean).join("\n\n").slice(0, 26_000);

  return {
    text,
    crawl: {
      reachable: home.ok,
      robots: robotsOk ? "found" : "missing",
      bots: BOTS.map(([name, owner]) => ({ name, owner, blocked: robotsOk ? blocked(robots.text, name) : false })),
      words: homeText ? homeText.split(" ").length : 0,
      title: visible(home.text.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").slice(0, 160),
      description: (home.text.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ?? "").slice(0, 300),
      structuredData: /application\/ld\+json/i.test(home.text),
      sitemap: sitemap.ok || /^sitemap:/im.test(robots.text),
      llmsTxt: llms.ok && !/<html/i.test(llms.text),
      noindex: /noindex|none/i.test(home.robotsHeader) || [...home.text.matchAll(/<meta\b[^>]*>/gi)].some((m) => /name=["']?(robots|googlebot|bingbot)["']?/i.test(m[0]) && /content=["'][^"']*\b(noindex|none)\b/i.test(m[0])),
    },
  };
}

// ---------- Claude: questions and the final read ----------

const MODEL = "claude-opus-5-5";
const tidy = (s: string) => s.replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim();

async function structured<T>(system: string, user: string, schema: Record<string, unknown>, effort: "low" | "medium" | "high"): Promise<T> {
  const client = new Anthropic({ timeout: 180_000, maxRetries: 1 });
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16_000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort, format: { type: "json_schema", schema } },
    system,
    messages: [{ role: "user", content: user }],
  });
  if (response.stop_reason === "refusal") throw new Error("declined");
  const block = response.content.find((b) => b.type === "text");
  if (!block || block.type !== "text") throw new Error("no output");
  return JSON.parse(block.text) as T;
}

const QUESTION_SYSTEM = `You write the test questions for an AI visibility snapshot. The snapshot asks AI assistants (ChatGPT, Gemini, Perplexity, Claude) the questions a buyer would ask when looking for a vendor, then counts how often a particular life science company is named in the answers.

Write exactly ${QUESTIONS} questions a real buyer of this company's products or services would type into an AI assistant. The buyer is a working professional in the field: a scientist, lab manager, study director, procurement lead, or founder, depending on what the company sells.

What makes a question useful here:
- It asks for vendors, providers, suppliers, or options, so that a good answer names companies. "Which CROs run GLP toxicology studies in minipigs?" works. "What is a GLP toxicology study?" does not, because no company would be named.
- It never contains the company's own name or its product brand names. The point is to see whether the assistant brings the company up unprompted.
- It is specific to what this company actually offers, in the terms a specialist would use. Use the company's site text to find its real specialties, and spread the questions across them.
- It reads like something a person would type: one sentence, no preamble.

Cover a range: a few broad category questions, several about specific capabilities, one or two comparison or "alternatives to" questions (naming a competitor if any were given), and one about a location or a constraint such as budget, turnaround, or company size when that fits the business.`;

export async function writeQuestions(input: { company: string; domain: string; sells: string; buyers: string | null; competitors: string[]; siteText: string }): Promise<string[]> {
  const out = await structured<{ questions: string[] }>(
    QUESTION_SYSTEM,
    [
      `Company: ${input.company} (${input.domain})`,
      `What it sells, in the requester's words: ${input.sells}`,
      `Who buys it: ${input.buyers || "not given"}`,
      `Competitors the requester expects to be named beside: ${input.competitors.join("; ") || "none given"}`,
      `<site_text>\n${input.siteText.slice(0, 9000) || "The site returned no readable text."}\n</site_text>`,
    ].join("\n\n"),
    { type: "object", properties: { questions: { type: "array", items: { type: "string" } } }, required: ["questions"], additionalProperties: false },
    "medium",
  );
  return out.questions.map(tidy).filter(Boolean).slice(0, QUESTIONS);
}

/** Whether a question hides the subject's name to see if it comes up, or asks about it outright. */
export type QuestionKind = "discovery" | "lookup";

const PERSON_SYSTEM = `You write the test questions for an AI visibility snapshot about a researcher, a lab, or a piece of work such as a paper, trial, dataset or technology.

The snapshot asks AI assistants (ChatGPT, Gemini, Perplexity, Claude) each question several times and records what came back. Isovertic runs it so the subject can see what someone finds when they check their work. The three people who do that checking are:
- an investor who hears about the project and looks it up
- a collaborator who finds the paper and wants to know whether the work is still active
- a buyer or licensee who sees a demo and needs something they can send to purchasing or to legal

Write exactly ${QUESTIONS} questions, each tagged with its kind.

A "discovery" question never contains the subject's name or the name of their lab. It asks the field's question, the way someone who does not yet know about them would type it, so that a good answer would name people or groups working on it. "Who is working on tau aggregation imaging at Yale?" works. Spread these across the subject's actual specialities, and include at least one that names the institution or the location, because that is how a collaborator searches.

A "lookup" question does name the subject outright. It asks what someone already holding the name would ask: what they work on, where they are now, whether the work is current, what they have published, who to contact about it, whether a stated finding is theirs. These test whether the assistants know the subject at all and whether what they say is right.

Write ${Math.ceil(QUESTIONS / 2)} discovery questions and the rest lookup.

Each question is one sentence a real person would type, with no preamble. Use the terms the field uses. Do not ask a question whose answer could not name a person or a group, such as a definition question.`;

const PERSON_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: { question: { type: "string" }, kind: { type: "string", enum: ["discovery", "lookup"] } },
        required: ["question", "kind"],
        additionalProperties: false,
      },
    },
  },
  required: ["questions"],
  additionalProperties: false,
} as const;

/**
 * Writes the questions for a resolved subject. A company still gets buyer questions. A person or a
 * piece of work gets the three checking scenarios from the site, split between questions that hide
 * the name and questions that use it.
 */
export async function writeSubjectQuestions(input: { subject: Subject; askedFor: string; competitors: string[]; siteText: string }): Promise<{ questions: string[]; kinds: QuestionKind[] }> {
  const { subject } = input;
  const facts = [
    `Subject: ${subject.name}`,
    `Kind: ${subject.kind}`,
    `Affiliation: ${subject.affiliation || "not known"}`,
    `Field: ${subject.field || "not known"}`,
    `Also written as: ${subject.aliases.join("; ") || "no other forms known"}`,
    `Public records found: ${subject.identifiers.map((i) => `${i.kind} ${i.value}`).join("; ") || "none"}`,
    `What the requester asked us to look up, in their words: ${input.askedFor}`,
    `Others the requester expects to be named alongside: ${input.competitors.join("; ") || "none given"}`,
    `<page_text>\n${input.siteText.slice(0, 9000) || "No readable page was found for this subject."}\n</page_text>`,
  ].join("\n\n");

  if (subject.kind === "company") {
    const questions = await writeQuestions({
      company: subject.name,
      domain: subject.url || subject.affiliation || "",
      sells: [subject.field, input.askedFor].filter(Boolean).join(". "),
      buyers: null,
      competitors: input.competitors,
      siteText: input.siteText,
    });
    return { questions, kinds: questions.map(() => "discovery" as QuestionKind) };
  }

  const out = await structured<{ questions: { question: string; kind: QuestionKind }[] }>(PERSON_SYSTEM, facts, PERSON_SCHEMA, "medium");
  const picked = out.questions.map((q) => ({ question: tidy(q.question), kind: q.kind === "lookup" ? ("lookup" as const) : ("discovery" as const) })).filter((q) => q.question).slice(0, QUESTIONS);
  return { questions: picked.map((q) => q.question), kinds: picked.map((q) => q.kind) };
}

const ANALYSIS_COMMON = `Rules:
- Use only what is in front of you. Do not invent rankings, traffic, or anything that is not in the page text or the answers.
- Do not promise outcomes. Nobody can guarantee an assistant will name anyone.
- Never say whether the work or the science itself is any good. That is not what this report is about and it is not ours to judge.
- Plain words, short sentences, no dashes used as punctuation, no hype.`;

const ANALYSIS_COMPANY = `You write the findings for an AI visibility snapshot from Isovertic, an agency that builds websites for life science companies. The reader runs or markets the company in question. They are not an AI specialist. No person at Isovertic reviews this before they read it, so it has to be right and it has to be plain.

You are given the company's details, the readable text of its own website, a crawler check, counts of how often each assistant named the company, and the assistants' answers to the buyer questions.

Produce:
- headline: one sentence that states the main finding with its number, for example how many of the answers named the company.
- described: one or two sentences on how the assistants describe the company in the answers that mention it. If none mention it, say that plainly.
- competitors: the other companies named most often across the answers as vendors or providers, with a count of answers naming each. Real company names only, most named first, at most eight. Leave out the company itself, the AI assistants, and publishers or directories.
- wrong: statements the assistants made about this company that its own website contradicts. Quote or closely paraphrase what was said, then say what the site says. Include an item only when the site text you were given clearly says otherwise. A statement the site neither confirms nor contradicts is not an error; leave it out. At most six. An empty list is a good and common result.
- fixes: exactly three, in priority order, chosen from what this evidence shows. Each has a short title, why it matters given these results, and how to do it in two or three sentences a marketing lead could hand to whoever maintains the website. If the crawler check shows noindex is true, that is the first fix, because a page that asks not to be indexed cannot appear in search or in the AI answers built on their results. Other typical causes worth checking: a crawler blocked in robots.txt, a homepage with little readable text without JavaScript, no page that answers a question buyers asked, capabilities described vaguely where competitors are specific, or facts on the site that the assistants got wrong.

${ANALYSIS_COMMON}`;

const ANALYSIS_PERSON = `You write the findings for an AI visibility snapshot from Isovertic, which builds websites that make research findable. The reader is the researcher, lab or team the snapshot is about, or someone who works with them. They are not an AI specialist. No person at Isovertic reviews this before they read it, so it has to be right and it has to be plain.

You are given the subject's details, the readable text of the best page found about them, a crawler check, counts of how often each assistant named them without being given the name, and the assistants' answers.

Two kinds of question were asked. A discovery question never named the subject: it asked the field's question to see whether they come up on their own. A lookup question named them outright, to see whether the assistants know them and get it right. Each answer below is tagged with its question's kind. Keep the two apart in your findings, and never present a mention in a lookup answer as evidence that they were found.

Produce:
- headline: one sentence stating the main finding with its number. The number that matters is how many discovery answers named them. If that is zero, say so plainly: not being named is the usual result and the one worth acting on.
- described: one or two sentences on how the assistants describe the subject in the answers that mention them, drawing mainly on the lookup answers. If the assistants clearly do not know who the subject is, say that. If they confused the subject with somebody else of a similar name, say that here, because it is the most important thing on the page.
- competitors: the other people, labs, groups or companies named most often in the discovery answers as working on this, with a count of answers naming each. Real names only, most named first, at most eight. Leave out the subject, the AI assistants, and publishers or journals. These are not rivals: they are who came up instead.
- wrong: statements the assistants made about the subject that the page text contradicts, or that give the subject's work to someone else, or that confuse them with a different person or group. Quote or closely paraphrase what was said, then say what the page says. Include an item only when the text you were given clearly says otherwise, or when the answer plainly describes a different person. A statement the page neither confirms nor contradicts is not an error; leave it out. At most six.
- fixes: exactly three, in priority order, from what this evidence shows. Each has a short title, why it matters given these results, and how to do it in two or three sentences the reader could act on or hand to whoever maintains the page. If the crawler check shows noindex is true, that is the first fix. Other things worth checking: a crawler blocked in robots.txt, a page with little readable text before JavaScript runs, no single page that gathers the work and says it is current, no public profile such as ORCID or Google Scholar tying the name to the work, a name that collides with somebody better known, or work described only inside a PDF that nothing links to.

${ANALYSIS_COMMON}`;

/** The company prompt still serves companies; a person or a piece of work gets its own. */
const analysisSystem = (kind: SubjectKind | undefined) => (kind === "person" || kind === "work" ? ANALYSIS_PERSON : ANALYSIS_COMPANY);

type Analysis = Pick<Report, "headline" | "described" | "competitors" | "wrong" | "fixes">;

const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    headline: { type: "string" },
    described: { type: "string" },
    competitors: { type: "array", items: { type: "object", properties: { name: { type: "string" }, mentions: { type: "integer" } }, required: ["name", "mentions"], additionalProperties: false } },
    wrong: {
      type: "array",
      items: {
        type: "object",
        properties: { assistant: { type: "string" }, question: { type: "string" }, said: { type: "string" }, site_says: { type: "string" } },
        required: ["assistant", "question", "said", "site_says"],
        additionalProperties: false,
      },
    },
    fixes: {
      type: "array",
      items: { type: "object", properties: { title: { type: "string" }, why: { type: "string" }, how: { type: "string" } }, required: ["title", "why", "how"], additionalProperties: false },
    },
  },
  required: ["headline", "described", "competitors", "wrong", "fixes"],
  additionalProperties: false,
};

// ---------- counting ----------

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Is the subject named in this answer? Matches any of its names or its domain, as whole words. */
export function names(...forms: (string | null | undefined)[]): RegExp {
  const parts = [...new Set(forms.map((s) => (s ?? "").trim().replace(/^www\./, "")).filter((s) => s.length >= 3))]
    .map((s) => escape(s).replace(/\s+/g, "\\s+"));
  // Nothing long enough to match on. A regex that can never match beats one that matches everything.
  if (!parts.length) return /(?!)/;
  return new RegExp(`(^|[^a-z0-9])(${parts.join("|")})([^a-z0-9]|$)`, "i");
}

/** Every written form of a job's subject: its name, its aliases, and the host of its best page. */
export function subjectForms(job: Pick<Job, "company" | "domain" | "subject">): string[] {
  const forms = [job.company, job.domain];
  if (job.subject) {
    forms.push(job.subject.name, ...job.subject.aliases);
    try {
      if (job.subject.url) forms.push(new URL(job.subject.url).hostname);
    } catch {
      // A stored url that no longer parses just contributes nothing.
    }
  }
  return forms.filter((s): s is string => Boolean(s));
}

type AnswerRow = {
  id: string; provider: Provider; q_index: number; run: number; status: "pending" | "done" | "error";
  answer: string | null; mentioned: boolean | null;
  /** Null on answers collected before 2026-12-09, when citations were not kept. */
  citations: Citation[] | null;
};

/** The sources an assistant cited, for the analysis prompt. Empty when none were recorded. */
const citedIn = (r: AnswerRow) =>
  r.citations?.length ? `<cited>\n${r.citations.map((x) => `${x.url}${x.title ? ` (${x.title})` : ""}`).join("\n")}\n</cited>\n` : "";

/** A job's question kinds, defaulting to discovery for the jobs made before kinds existed. */
export const kindsOf = (job: Pick<Job, "questions" | "question_kinds">): QuestionKind[] =>
  job.questions.map((_, i) => (job.question_kinds?.[i] === "lookup" ? "lookup" : "discovery"));

/** The hosts that count as the subject's own, for marking a cited page as theirs. */
function ownHosts(job: Job): Set<string> {
  const hosts = new Set<string>();
  const add = (h: string | null | undefined) => {
    if (h) hosts.add(h.replace(/^www\./, "").toLowerCase());
  };
  add(job.domain);
  for (const u of [job.subject?.url, ...(job.subject?.identifiers ?? []).map((i) => i.url)]) {
    if (!u) continue;
    try {
      add(new URL(u).hostname);
    } catch {
      // Not an address we can compare.
    }
  }
  return hosts;
}

/** Counts how many answers cited each page. One answer citing a page twice still counts once. */
function citedPages(job: Job, done: AnswerRow[]): NonNullable<Report["cited"]> {
  const mine = ownHosts(job);
  const tally = new Map<string, { url: string; title: string; answers: number }>();
  for (const row of done) {
    for (const url of new Set((row.citations ?? []).map((x) => x.url))) {
      const title = (row.citations ?? []).find((x) => x.url === url)?.title ?? "";
      const seen = tally.get(url);
      if (seen) seen.answers += 1;
      else tally.set(url, { url, title, answers: 1 });
    }
  }
  return [...tally.values()]
    .sort((a, b) => b.answers - a.answers || a.url.localeCompare(b.url))
    .slice(0, 20)
    .map((x) => {
      let host = "";
      try {
        host = new URL(x.url).hostname.replace(/^www\./, "").toLowerCase();
      } catch {
        host = "";
      }
      return { ...x, mine: Boolean(host) && mine.has(host) };
    });
}

function score(job: Job, rows: AnswerRow[]): Pick<Report, "providers" | "overall" | "lookup" | "byProvider" | "byQuestion" | "cited"> {
  const providers = PROVIDER_ORDER.filter((p) => rows.some((r) => r.provider === p));
  const kinds = kindsOf(job);
  const done = rows.filter((r) => r.status === "done");
  // A lookup question puts the subject's name in the question, so being "named" in the answer is not
  // a finding. Only discovery questions go into the headline count.
  const discovery = done.filter((r) => kinds[r.q_index] !== "lookup");
  const lookups = done.filter((r) => kinds[r.q_index] === "lookup");
  const count = (rs: AnswerRow[]) => ({ named: rs.filter((r) => r.mentioned).length, asked: rs.length });
  return {
    providers,
    overall: count(discovery),
    lookup: count(lookups),
    byProvider: providers.map((p) => ({ provider: p, ...count(discovery.filter((r) => r.provider === p)), failed: rows.filter((r) => r.provider === p && r.status === "error").length })),
    byQuestion: job.questions.map((question, i) => ({
      question,
      kind: kinds[i],
      cells: providers.map((p) => ({ provider: p, ...count(done.filter((r) => r.provider === p && r.q_index === i)) })),
    })),
    cited: citedPages(job, done),
  };
}

// ---------- running a job ----------

const PER_PROVIDER = 6;
const BUDGET_MS = 235_000;

/**
 * Moves a job forward: asks whatever is still unasked, then writes the report.
 * Safe to call from every page load. A lock keeps two calls from doing the same work, and a call
 * that runs out of time simply stops; the next one picks up where it left off.
 */
export async function advance(
  c: SupabaseClient,
  jobId: string,
  onDone?: (job: Job) => Promise<void>,
  onUnfinished?: (job: Job) => Promise<void>,
): Promise<void> {
  const started = Date.now();
  const now = new Date().toISOString();
  const { data: locked } = await c
    .from("visibility_jobs")
    .update({ locked_until: new Date(started + 290_000).toISOString() })
    .eq("id", jobId)
    .in("status", ["running", "analyzing"])
    .or(`locked_until.is.null,locked_until.lt."${now}"`)
    .select("*");
  const job = (locked?.[0] as Job | undefined) ?? null;
  if (!job) return;
  const release = (patch: Record<string, unknown> = {}) => c.from("visibility_jobs").update({ locked_until: null, ...patch }).eq("id", jobId);

  try {
    const kinds = kindsOf(job);
    const match = names(...subjectForms(job));
    const { data: pendingRows } = await c.from("visibility_answers").select("id, provider, q_index, run").eq("job_id", jobId).eq("status", "pending");
    const active = activeProviders();
    // A question queued for an assistant whose key has since been removed can never be asked.
    // Close those out now, or the job would wait on them forever.
    const orphaned = (pendingRows ?? []).filter((r) => !active.includes(r.provider as Provider)).map((r) => r.id as string);
    if (orphaned.length) await c.from("visibility_answers").update({ status: "error", error: "assistant not configured", finished_at: now }).in("id", orphaned);
    const pending = ((pendingRows ?? []) as Pick<AnswerRow, "id" | "provider" | "q_index" | "run">[]).filter((r) => active.includes(r.provider));
    const queued = pending.length;

    // Each assistant gets its own short queue, so one slow provider does not hold up the others.
    await Promise.all(
      active.map(async (provider) => {
        const queue = pending.filter((r) => r.provider === provider);
        const worker = async () => {
          for (let row = queue.shift(); row; row = queue.shift()) {
            if (Date.now() - started > BUDGET_MS) return;
            try {
              const { text: answer, citations, model } = await ask(provider, job.questions[row.q_index]);
              await c.from("visibility_answers").update({ status: "done", answer, citations, model: model || null, mentioned: match.test(answer), finished_at: new Date().toISOString() }).eq("id", row.id);
            } catch (e) {
              await c.from("visibility_answers").update({ status: "error", error: (e as Error).message.slice(0, 300), finished_at: new Date().toISOString() }).eq("id", row.id);
            }
          }
        };
        await Promise.all(Array.from({ length: PER_PROVIDER }, worker));
      }),
    );

    const { count: left } = await c.from("visibility_answers").select("id", { count: "exact", head: true }).eq("job_id", jobId).eq("status", "pending");
    if ((left ?? 0) > 0 || Date.now() - started > BUDGET_MS) {
      await release();
      // Out of time with work left. Hand the rest to a fresh run so it finishes with nobody watching.
      // Only when this run got something done, so a run that cannot make progress never calls itself in a loop.
      if (onUnfinished && (left ?? 0) < queued) await onUnfinished(job);
      return;
    }

    await c.from("visibility_jobs").update({ status: "analyzing" }).eq("id", jobId);
    const { data: all } = await c.from("visibility_answers").select("id, provider, q_index, run, status, answer, mentioned, citations").eq("job_id", jobId);
    const rows = (all ?? []) as AnswerRow[];
    const scores = score(job, rows);
    // Nothing at all came back. A job whose questions are all lookups still has answers to report.
    if (rows.filter((r) => r.status === "done").length === 0) {
      await release({ status: "failed" });
      return;
    }

    const answers = rows
      .filter((r) => r.status === "done" && r.answer)
      .sort((a, b) => a.q_index - b.q_index || a.provider.localeCompare(b.provider) || a.run - b.run)
      .map(
        (r) =>
          `<answer assistant="${r.provider}" question="${r.q_index + 1}" kind="${kinds[r.q_index]}" run="${r.run}" names_subject="${r.mentioned ? "yes" : "no"}">\n${(r.answer ?? "").slice(0, 1700)}\n${citedIn(r)}</answer>`,
      )
      .join("\n");
    const subject = job.subject;
    const about = subject
      ? [
          `Subject: ${subject.name}`,
          `Kind: ${subject.kind}`,
          `Affiliation: ${subject.affiliation || "not known"}`,
          `Field: ${subject.field || "not known"}`,
          `Page we read: ${subject.url || "none found"}`,
          `Public records found: ${subject.identifiers.map((i) => `${i.kind} ${i.value}`).join("; ") || "none"}`,
          `What the requester asked us to look up, in their words: ${job.asked_for || "not recorded"}`,
        ].join("\n")
      : [`Company: ${job.company} (${job.domain ?? "no website given"})`, `What it sells: ${job.sells ?? "not recorded"}`].join("\n");
    let analysis: Analysis;
    try {
      analysis = await structured<Analysis>(
        analysisSystem(subject?.kind),
        [
          about,
          `Named in ${scores.overall.named} of ${scores.overall.asked} discovery answers, the ones that did not give the name. By assistant: ${scores.byProvider.map((p) => `${p.provider} ${p.named}/${p.asked}`).join(", ")}.`,
          `Named in ${scores.lookup?.named ?? 0} of ${scores.lookup?.asked ?? 0} lookup answers, which gave the name in the question.`,
          `Questions:\n${job.questions.map((q, i) => `${i + 1}. [${kinds[i]}] ${q}`).join("\n")}`,
          `<crawler_check>\n${JSON.stringify(job.crawl)}\n</crawler_check>`,
          `<page_text>\n${job.site_text || "No readable page text was found."}\n</page_text>`,
          `<answers>\n${answers}\n</answers>`,
        ].join("\n\n"),
        ANALYSIS_SCHEMA,
        "medium",
      );
    } catch (e) {
      // The counts stand on their own. A report without the written findings beats no report.
      console.error("Snapshot analysis failed:", (e as Error).message);
      analysis = { headline: "", described: "", competitors: [], wrong: [], fixes: [] };
    }
    const report: Report = {
      ...scores,
      headline: tidy(analysis.headline),
      described: tidy(analysis.described),
      competitors: analysis.competitors.slice(0, 8).map((x) => ({ name: tidy(x.name), mentions: x.mentions })),
      wrong: analysis.wrong.slice(0, 6).map((w) => ({ assistant: tidy(w.assistant), question: tidy(w.question), said: tidy(w.said), site_says: tidy(w.site_says) })),
      fixes: analysis.fixes.slice(0, 3).map((f) => ({ title: tidy(f.title), why: tidy(f.why), how: tidy(f.how) })),
    };
    const done_at = new Date().toISOString();
    await release({ status: "done", report, done_at });
    if (onDone) await onDone({ ...job, status: "done", report, done_at });
  } catch (e) {
    console.error("Snapshot run failed:", (e as Error).message);
    await release();
  }
}

/** Snapshots that were started and have sat untouched for a while. The daily sweep restarts them. */
export async function stalled(c: SupabaseClient, limit = 3): Promise<string[]> {
  const cutoff = new Date(Date.now() - 10 * 60_000).toISOString();
  const { data } = await c
    .from("visibility_jobs")
    .select("id")
    .in("status", ["running", "analyzing"])
    .lt("started_at", cutoff)
    .or(`locked_until.is.null,locked_until.lt."${new Date().toISOString()}"`)
    .order("started_at")
    .limit(limit);
  return (data ?? []).map((r) => r.id as string);
}

export async function getJob(c: SupabaseClient, id: string, accountId: string): Promise<Job | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await c.from("visibility_jobs").select("*").eq("id", id).eq("account_id", accountId).maybeSingle();
  return (data as Job | null) ?? null;
}

export async function progress(c: SupabaseClient, jobId: string): Promise<{ total: number; finished: number }> {
  const [total, pending] = await Promise.all([
    c.from("visibility_answers").select("id", { count: "exact", head: true }).eq("job_id", jobId),
    c.from("visibility_answers").select("id", { count: "exact", head: true }).eq("job_id", jobId).eq("status", "pending"),
  ]);
  return { total: total.count ?? 0, finished: (total.count ?? 0) - (pending.count ?? 0) };
}
