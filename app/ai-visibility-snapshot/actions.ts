"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { visibility } from "@/content/visibility";
import { capture, text } from "@/lib/capture";
import { db } from "@/lib/paperbrief-db";
import { emailDomain } from "@/lib/paperbrief-domain";
import { getSession } from "@/lib/session";
import { DAYS_BETWEEN, JOBS_PER_DAY, QUESTIONS, RUNS, advance, getJob, readSite, writeSubjectQuestions, type Crawl } from "@/lib/visibility";
import { announce, continueLater } from "@/lib/visibility-notify";
import { activeProviders } from "@/lib/visibility-providers";
import { resolveSubject, type Subject } from "@/lib/visibility-subject";

const base = visibility.path;

async function context() {
  const session = await getSession();
  const client = db();
  if (!session?.a || !client) redirect(`${base}#start`);
  return { session, client, accountId: session.a };
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};

/** Reads whatever page we have for the subject. A subject with no page is normal, and is a finding. */
async function readSubjectPage(url: string): Promise<{ crawl: Crawl | null; text: string }> {
  if (!url) return { crawl: null, text: "" };
  try {
    const { crawl, text: siteText } = await readSite(url);
    return { crawl, text: siteText };
  } catch (e) {
    console.warn("Snapshot could not read the subject's page:", (e as Error).message);
    return { crawl: null, text: "" };
  }
}

/**
 * Step one: take the one line the requester typed, work out who or what it means, read whatever page
 * exists for it, and write the questions for them to review.
 *
 * Before 2026-12-09 this took a company name and audited the domain in the requester's email address.
 * That turned away everyone whose work is not a company with a website, which is most of the people
 * this site is written for.
 */
export async function createSnapshot(formData: FormData): Promise<void> {
  const { session, client, accountId } = await context();
  const askedFor = text(formData, "asked_for").slice(0, 600);
  const competitors = text(formData, "competitors").split(",").map((s) => s.trim().slice(0, 80)).filter(Boolean).slice(0, 3);
  if (askedFor.length < 8) redirect(`${base}?error=fields#start`);
  if (!process.env.ANTHROPIC_API_KEY || !activeProviders().length) redirect(`${base}?error=off#start`);

  // One snapshot per requester per 30 days. This is the per person cap: the snapshot is 120 calls to
  // four paid APIs, and the gate now takes a name and an email, so the account is what we can hold on to.
  const since = new Date(Date.now() - DAYS_BETWEEN * 86_400_000).toISOString();
  const { data: recent } = await client
    .from("visibility_jobs")
    .select("id, status")
    .eq("account_id", accountId)
    .gte("created_at", since)
    .neq("status", "failed")
    .order("created_at", { ascending: false })
    .limit(1);
  if (recent?.[0]) redirect(recent[0].status === "questions" ? `${base}/${recent[0].id}` : `${base}?error=recent#start`);
  const today = new Date().toISOString().slice(0, 10);
  const { count } = await client.from("visibility_jobs").select("id", { count: "exact", head: true }).gte("created_at", today);
  if ((count ?? 0) >= JOBS_PER_DAY) redirect(`${base}?error=busy#start`);

  let id = "";
  try {
    const subject = await resolveSubject(askedFor, emailDomain(session.e));
    const { crawl, text: siteText } = await readSubjectPage(subject.url);
    const { questions, kinds } = await writeSubjectQuestions({ subject, askedFor, competitors, siteText });
    if (questions.length < QUESTIONS) throw new Error("too few questions");
    const h = await headers();
    const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
    const { data, error } = await client
      .from("visibility_jobs")
      .insert({
        account_id: accountId,
        company: subject.name,
        domain: hostOf(subject.url),
        sells: null,
        asked_for: askedFor,
        subject,
        buyers: null,
        competitors,
        questions,
        question_kinds: kinds,
        crawl,
        site_text: siteText,
        origin,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    id = data.id as string;
  } catch (e) {
    console.error("Snapshot setup failed:", (e as Error).message);
    redirect(`${base}?error=site#start`);
  }
  redirect(`${base}/${id}`);
}

/**
 * Step two: the requester confirms who we think they are and which questions to ask, then it runs.
 * They can correct the name we matched on and the page we read. Correcting the page re-reads it, so
 * the crawler check in the report is about the page they actually care about.
 */
export async function runSnapshot(formData: FormData): Promise<void> {
  const { client, accountId } = await context();
  const id = text(formData, "id");
  const job = await getJob(client, id, accountId);
  if (!job) redirect(base);
  if (job.status !== "questions") redirect(`${base}/${id}`);
  const questions = Array.from({ length: QUESTIONS }, (_, i) => text(formData, `q${i}`).replace(/\s+/g, " ").slice(0, 300));
  if (questions.some((q) => q.length < 15)) redirect(`${base}/${id}?error=questions`);
  const providers = activeProviders();
  if (!providers.length) redirect(`${base}?error=off#start`);

  const patch: Record<string, unknown> = { questions, status: "running", started_at: new Date().toISOString() };
  if (job.subject) {
    const name = text(formData, "subject_name").slice(0, 160) || job.subject.name;
    const url = text(formData, "subject_url").slice(0, 500);
    const subject: Subject = { ...job.subject, name, url };
    patch.subject = subject;
    patch.company = name;
    patch.domain = hostOf(url);
    // Only re-read when they pointed us somewhere else, so a plain confirmation stays fast.
    // Clearing the field means there is no page, so the old crawler check has to go with it,
    // or the report would describe a page they just told us was not theirs.
    if (url !== job.subject.url) {
      const { crawl, text: siteText } = await readSubjectPage(url);
      patch.crawl = crawl;
      patch.site_text = siteText;
    }
  }

  const rows = providers.flatMap((provider) => questions.flatMap((_, q_index) => Array.from({ length: RUNS }, (_, run) => ({ job_id: id, provider, q_index, run: run + 1 }))));
  await client.from("visibility_answers").upsert(rows, { onConflict: "job_id,provider,q_index,run", ignoreDuplicates: true });
  await client.from("visibility_jobs").update(patch).eq("id", id);
  after(() => advance(client, id, announce, continueLater));
  redirect(`${base}/${id}`);
}

// The human run upgrade: Google's AI answers, collected by hand, with a call. This only tells sales.
export async function requestGoogle(formData: FormData): Promise<void> {
  const { session, client, accountId } = await context();
  const id = text(formData, "id");
  const job = await getJob(client, id, accountId);
  if (!job) redirect(base);
  if (!job.google_requested_at) {
    await client.from("visibility_jobs").update({ google_requested_at: new Date().toISOString() }).eq("id", id);
    await capture({
      name: session.n,
      email: session.e,
      company: job.company,
      message: `Google AI answers upgrade requested for ${job.company}${job.domain ? ` (${job.domain})` : ""}.\nThey want a person to run their ten questions on Google and a call to go through the report.\nSnapshot: ${job.origin ?? ""}${base}/${id}\n\nQuestions:\n${job.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`,
      sourcePath: `${base}/${id}`,
      subject: `Google AI answers upgrade requested: ${job.company}`,
    });
  }
  redirect(`${base}/${id}#google`);
}
