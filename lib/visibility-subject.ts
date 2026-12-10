import Anthropic from "@anthropic-ai/sdk";

// What the snapshot looks up. Server only.
//
// Until 2026-12-09 the snapshot audited the domain in the requester's email address. That only worked
// for a company with a website. A professor at a university got the university's homepage audited, and
// a researcher on a free mail provider was turned away at the gate. The people this site is written for
// are often a person with a paper, not a company with a domain.
//
// So the requester types one line, in their own words, naming who or what to look for:
//   "Professor Jane Doe, Yale, research in protein misfolding"
//   "Acme Bio, acmebio.com, surgical robotics"
//   "our paper on prone lateral fusion outcomes, published in Spine last year"
// Claude reads that line, searches the web, and resolves it into a subject the rest of the snapshot can
// work with. The requester sees what we resolved and corrects it before anything is asked or counted.

export type SubjectKind = "company" | "person" | "work";

/** A public record of the subject: an ORCID, a Scholar profile, a DOI, a company domain. */
export type Identifier = { kind: string; value: string; url: string };

export type Subject = {
  kind: SubjectKind;
  /** The name to look for in the assistants' answers. */
  name: string;
  /** Other ways the same subject appears in writing, so the count is not fooled by a middle initial. */
  aliases: string[];
  /** The university, company or institute the subject belongs to. Empty when there is none. */
  affiliation: string;
  /** The field or market, in the words the field uses. */
  field: string;
  /** The single best page about the subject, for the crawler check. Empty when we found none. */
  url: string;
  identifiers: Identifier[];
  /** False when the search turned up nothing public. That is a finding, not a failure. */
  found: boolean;
  /** One plain sentence on what we found, shown to the requester on the review step. */
  note: string;
};

const MODEL = process.env.VISIBILITY_CLAUDE_MODEL || "claude-opus-5-5";
const TIMEOUT = 120_000;
const tidy = (s: string) => s.replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim();

const RESEARCH_SYSTEM = `You research who or what someone has asked to be looked up, so that an AI visibility snapshot can be run on it.

You are given one line a person typed, in their own words, plus the domain of the email address they signed up with. Search the web and report what is publicly findable.

Work out which of these the line describes:
- a company or other organisation that sells something
- a person, such as a researcher, principal investigator, founder or clinician
- a piece of work, such as a paper, preprint, trial, dataset, product or technology

Then report, from what you actually find:
- the full name as it is written publicly, and any other spellings or forms it appears under
- the university, company or institute it belongs to
- the field or market, in the words that field uses
- the web pages that are about it: a faculty or lab page, a company site, a journal page, a profile
- public records: ORCID, Google Scholar, PubMed, a DOI, a clinical trial number, a company domain
- whether the pages you found are really about this subject, or about somebody else with a similar name

Say plainly when a search turns up nothing, or nothing you can confirm is the right person or thing. That is a useful answer here, not a failure, and you must never fill the gap with a guess. Do not invent a URL, an identifier or an affiliation. If the line is too vague to search for, say which detail is missing.

The email domain is a hint about where the person works. It is not the subject, and the subject may have nothing to do with it.`;

const SUBJECT_SCHEMA = {
  type: "object",
  properties: {
    kind: { type: "string", enum: ["company", "person", "work"] },
    name: { type: "string" },
    aliases: { type: "array", items: { type: "string" } },
    affiliation: { type: "string" },
    field: { type: "string" },
    url: { type: "string" },
    identifiers: {
      type: "array",
      items: {
        type: "object",
        properties: { kind: { type: "string" }, value: { type: "string" }, url: { type: "string" } },
        required: ["kind", "value", "url"],
        additionalProperties: false,
      },
    },
    found: { type: "boolean" },
    note: { type: "string" },
  },
  required: ["kind", "name", "aliases", "affiliation", "field", "url", "identifiers", "found", "note"],
  additionalProperties: false,
} as const;

const EXTRACT_SYSTEM = `You turn a research note into one structured record of the subject of an AI visibility snapshot.

Use only what the research note contains. Never add a name, URL, affiliation or identifier that is not in the note.

- kind: company for an organisation that sells something, person for an individual, work for a paper, trial, dataset, product or technology.
- name: the subject's name as it is written publicly. For a person, the form they publish under. Not a sentence.
- aliases: other forms the same subject appears under, such as a name with and without a middle initial, an abbreviation, or a former company name. Leave the list empty rather than inventing variants. Never include a different person or company.
- affiliation: the university, company or institute. Empty string when there is none or the note does not say.
- field: the research field or market in the words that field uses. A few words, not a sentence.
- url: the single best page about the subject, as a full https address. Empty string when the note names none, or when the note says the pages found are about somebody else.
- identifiers: only records the note actually gives. kind is a short label such as ORCID, Google Scholar, PubMed, DOI, Clinical trial, Website.
- found: false when the note says nothing public was found, or that nothing could be confirmed as this subject.
- note: one plain sentence for the requester about what we found or did not find. Say it to them, not about them. No dashes used as punctuation.`;

async function research(askedFor: string, emailDomain: string): Promise<string> {
  const client = new Anthropic({ timeout: TIMEOUT, maxRetries: 1 });
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    {
      role: "user",
      content: `They asked us to look up:\n${askedFor}\n\nThe email address they signed up with is at: ${emailDomain || "not given"}`,
    },
  ];
  let text = "";
  // Web search runs on Anthropic's side. A long search pauses the turn; sending it back resumes it.
  for (let turn = 0; turn < 4; turn++) {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium" },
      system: RESEARCH_SYSTEM,
      tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 6 }],
      messages,
    });
    if (response.stop_reason === "refusal") throw new Error("declined");
    text += response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    if (response.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: response.content });
  }
  if (!text.trim()) throw new Error("no research");
  return text.slice(0, 20_000);
}

const httpsOnly = (u: string) => {
  try {
    const url = new URL(u.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
};

/**
 * Reads the line the requester typed and returns the subject to run the snapshot on.
 * Two calls: one that searches the web, one that structures what it found. The split keeps the
 * search free to range and the output strictly shaped.
 */
export async function resolveSubject(askedFor: string, emailDomain: string): Promise<Subject> {
  const note = await research(askedFor, emailDomain);
  const client = new Anthropic({ timeout: TIMEOUT, maxRetries: 1 });
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: SUBJECT_SCHEMA } },
    system: EXTRACT_SYSTEM,
    messages: [{ role: "user", content: `They asked us to look up:\n${askedFor}\n\n<research_note>\n${note}\n</research_note>` }],
  });
  if (response.stop_reason === "refusal") throw new Error("declined");
  const block = response.content.find((b) => b.type === "text");
  if (!block || block.type !== "text") throw new Error("no output");
  const raw = JSON.parse(block.text) as Subject;

  const name = tidy(raw.name).slice(0, 160);
  if (!name) throw new Error("no subject name");
  return {
    kind: raw.kind === "person" || raw.kind === "work" ? raw.kind : "company",
    name,
    // A one or two character alias would match almost any answer, so it is dropped.
    aliases: [...new Set((raw.aliases ?? []).map((a) => tidy(a)).filter((a) => a.length >= 3))].slice(0, 6),
    affiliation: tidy(raw.affiliation ?? "").slice(0, 160),
    field: tidy(raw.field ?? "").slice(0, 160),
    url: httpsOnly(raw.url ?? ""),
    identifiers: (raw.identifiers ?? [])
      .map((i) => ({ kind: tidy(i.kind).slice(0, 40), value: tidy(i.value).slice(0, 120), url: httpsOnly(i.url) }))
      .filter((i) => i.kind && i.value)
      .slice(0, 8),
    found: Boolean(raw.found),
    note: tidy(raw.note ?? "").slice(0, 400),
  };
}
