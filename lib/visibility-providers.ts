import Anthropic from "@anthropic-ai/sdk";

// The four assistants the free snapshot asks. Server only.
// Each one gets the buyer's question exactly as a buyer would type it, with web search on and no
// system prompt, so the answer is as close as an API gets to what a person sees in the app.
// It is close, not identical: the apps add their own instructions, memory, and location.
// A provider only runs when its key is set. Model names can be changed in Vercel without a deploy.

export type Provider = "chatgpt" | "gemini" | "perplexity" | "claude";
export const PROVIDER_ORDER: Provider[] = ["chatgpt", "gemini", "perplexity", "claude"];

const KEY: Record<Provider, string> = {
  chatgpt: "OPENAI_API_KEY",
  gemini: "GEMINI_API_KEY",
  perplexity: "PERPLEXITY_API_KEY",
  claude: "ANTHROPIC_API_KEY",
};

export const activeProviders = (): Provider[] => PROVIDER_ORDER.filter((p) => Boolean(process.env[KEY[p]]));

const TIMEOUT = 80_000;

async function post(url: string, headers: Record<string, string>, body: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as Record<string, unknown>;
}

async function chatgpt(question: string): Promise<Answer> {
  const data = await post(
    "https://api.openai.com/v1/responses",
    { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    { model: process.env.OPENAI_MODEL || "gpt-5", tools: [{ type: "web_search" }], input: question },
  );
  type Part = { type: string; text?: string; annotations?: { type?: string; url?: string; title?: string }[] };
  const out = (data.output as { type: string; content?: Part[] }[] | undefined) ?? [];
  const parts = out.filter((o) => o.type === "message").flatMap((o) => o.content ?? []);
  const text = parts.filter((c) => c.type === "output_text").map((c) => c.text ?? "").join("\n");
  return { text, citations: cite(parts.flatMap((c) => c.annotations ?? []).filter((a) => a.type === "url_citation")), model: String(data.model ?? "") };
}

async function gemini(question: string): Promise<Answer> {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const data = await post(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    { "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
    { contents: [{ role: "user", parts: [{ text: question }] }], tools: [{ google_search: {} }] },
  );
  type Candidate = {
    content?: { parts?: { text?: string }[] };
    groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] };
  };
  const candidate = (data.candidates as Candidate[] | undefined)?.[0];
  const text = (candidate?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  const chunks = candidate?.groundingMetadata?.groundingChunks ?? [];
  return { text, citations: cite(chunks.map((c) => ({ url: c.web?.uri, title: c.web?.title }))), model: String(data.modelVersion ?? model) };
}

async function perplexity(question: string): Promise<Answer> {
  const data = await post(
    "https://api.perplexity.ai/chat/completions",
    { Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}` },
    { model: process.env.PERPLEXITY_MODEL || "sonar", messages: [{ role: "user", content: question }] },
  );
  const text = (data.choices as { message?: { content?: string } }[] | undefined)?.[0]?.message?.content ?? "";
  // Older responses carry a flat list of addresses; newer ones carry titles beside them.
  const results = (data.search_results as { url?: string; title?: string }[] | undefined) ?? [];
  const flat = ((data.citations as unknown[] | undefined) ?? []).map((u) => ({ url: typeof u === "string" ? u : undefined }));
  return { text, citations: cite(results.length ? results : flat), model: String(data.model ?? "") };
}

async function claude(question: string): Promise<Answer> {
  const client = new Anthropic({ timeout: TIMEOUT, maxRetries: 1 });
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: question }];
  let text = "";
  const found: { url?: string; title?: string }[] = [];
  let model = "";
  // Web search runs on Anthropic's side. A long search can pause the turn; sending the turn back resumes it.
  for (let turn = 0; turn < 3; turn++) {
    const response = await client.beta.messages.create({
      model: process.env.VISIBILITY_CLAUDE_MODEL || "claude-opus-5-5",
      max_tokens: 6000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 3 }],
      messages,
    });
    if (response.stop_reason === "refusal") throw new Error("declined");
    model = response.model;
    text += response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    for (const block of response.content) {
      if (block.type !== "web_search_tool_result") continue;
      const results = block.content as unknown;
      if (Array.isArray(results)) found.push(...(results as { url?: string; title?: string }[]));
    }
    if (response.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: response.content });
  }
  return { text, citations: cite(found), model };
}

const CALL: Record<Provider, (q: string) => Promise<Answer>> = { chatgpt, gemini, perplexity, claude };

/** A page an assistant read while answering. The report shows these beside what it said. */
export type Citation = { url: string; title: string };
/** model is the version the provider says answered, kept so every report can name it. */
type Answer = { text: string; citations: Citation[]; model: string };

/** Keeps one entry per address, drops anything that is not a web address, and caps the list. */
function cite(raw: { url?: unknown; title?: unknown }[]): Citation[] {
  const seen = new Map<string, Citation>();
  for (const r of raw) {
    const href = typeof r.url === "string" ? r.url.trim() : "";
    if (!href) continue;
    try {
      const u = new URL(href);
      if (u.protocol !== "https:" && u.protocol !== "http:") continue;
      if (!seen.has(u.href)) seen.set(u.href, { url: u.href, title: (typeof r.title === "string" ? r.title : "").slice(0, 200) });
    } catch {
      // Not an address we can show. Skip it.
    }
    if (seen.size >= 12) break;
  }
  return [...seen.values()];
}

export async function ask(provider: Provider, question: string): Promise<Answer> {
  const { text, citations, model } = await CALL[provider](question);
  const answer = text.trim();
  if (!answer) throw new Error("empty answer");
  return { text: answer.slice(0, 12_000), citations, model: model.slice(0, 120) };
}
