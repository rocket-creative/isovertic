"use server";

import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { formCopy } from "@/content/form";
import { notifyEnvelope } from "@/lib/notify";
import { site } from "@/lib/site";
import { redirect } from "next/navigation";
import { contactForm } from "@/content/site-nav";
import { capture, EMAIL_RE, saveFiltered } from "@/lib/capture";
import { pitchCheck } from "@/lib/spam";
import { copyPage, fieldId } from "@/lib/sitecopy";

export type LeadState = { ok: boolean; error?: string } | null;

function text(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  const name = text(formData, "name");
  const email = text(formData, "email");
  const companyWebsite = text(formData, "company_website");
  const industry = text(formData, "industry");
  const tier = text(formData, "tier");
  const marketingSpend = text(formData, "marketing_spend");
  const startWhen = text(formData, "start_when");
  const clinicalClaims = text(formData, "clinical_claims");
  const salesOwner = text(formData, "sales_owner");
  const messageRaw = text(formData, "message");
  const foundUs = text(formData, "found_us");
  const sourcePath = text(formData, "source_path") || "/contact";
  const honey = text(formData, "hp_url");

  if (honey) return { ok: true };
  if (!name || !email || !/.+@.+\..+/.test(email)) {
    return { ok: false, error: formCopy.error };
  }

  const details = [
    `Website: ${companyWebsite || "none given"}`,
    `Industry: ${industry || "Pick one"}`,
    `Tier: ${tier || "Not sure yet"}`,
    `Marketing spend: ${marketingSpend || "Pick one"}`,
    `Start: ${startWhen || "Pick one"}`,
    `Clinical claims: ${clinicalClaims || "Not sure"}`,
    `Who closes: ${salesOwner || "Pick one"}`,
    `Found us: ${foundUs || "Pick one"}`,
    `From page: ${sourcePath}`,
    "",
    "What number are they trying to move:",
    messageRaw || "(blank)",
  ].join("\n");

  const errors: string[] = [];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    try {
      const supabase = createClient(url, key, { auth: { persistSession: false } });
      const { error } = await supabase.from("leads").insert({
        name,
        email,
        company: companyWebsite || null,
        message: details,
        source_path: sourcePath,
      });
      if (error) errors.push(`supabase: ${error.message}`);
    } catch (e) {
      errors.push(`supabase: ${(e as Error).message}`);
    }
  } else {
    errors.push("supabase env missing");
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      await resend.emails.send({
        ...notifyEnvelope(),
        replyTo: email,
        subject: `Pipeline call request: ${name}${companyWebsite ? ` (${companyWebsite})` : ""}`,
        text: `Name: ${name}\nEmail: ${email}\n${details}`,
      });
    } catch (e) {
      errors.push(`resend: ${(e as Error).message}`);
    }
  } else {
    errors.push("resend env missing");
  }

  if (errors.length === 2) {
    console.error("Lead delivery failed entirely:", errors);
    if (process.env.NODE_ENV !== "production") {
      console.warn("Lead captured in development without Supabase or Resend:", { name, email, companyWebsite, details });
      return { ok: true };
    }
    return { ok: false, error: `Something failed on our side. Email ${site.email} directly and we will take the hint about our own form.` };
  }
  if (errors.length) console.warn("Lead partially delivered:", errors);
  return { ok: true };
}

// The contact form on the rewritten site. Its fields are written in content/site-copy, so this reads
// the same list the page renders and posts each answer under its label.
export async function sendContact(formData: FormData): Promise<void> {
  if (text(formData, "hp_url")) redirect("/contact?sent=1");
  const page = copyPage("/contact");
  const labels = page.sections.flatMap((s) => s.blocks).flatMap((b) => (b.type === "fields" ? b.items : []));
  const answer = (test: RegExp) => text(formData, fieldId(labels.find((l) => test.test(l)) ?? ""));
  const name = answer(/name/i);
  const email = answer(/email/i);
  const website = answer(/website/i);
  // What they want looked up. A researcher may have no website at all, so this, not the website, is
  // the thing we identify them by.
  const subject = answer(/search for/i);
  if (!name || !EMAIL_RE.test(email)) redirect("/contact?problem=error");
  const request = text(formData, "request");
  const message = [`Wants: ${request || "(not chosen)"}`, "", ...labels.map((l) => `${l}\n${text(formData, fieldId(l)) || "(blank)"}\n`)].join("\n");
  const label = website || subject;

  // Sales pitches aimed at us are saved, marked and kept out of the sales inbox. The sender sees the
  // normal thank you page, so a script learns nothing about what was caught.
  const started = Number(text(formData, "form_started"));
  const check = pitchCheck({
    website,
    answers: [subject, ...labels.filter((l) => !/name|email|website|search for/i.test(l)).map((l) => text(formData, fieldId(l)))],
    elapsedMs: Number.isFinite(started) && started > 0 ? Date.now() - started : null,
  });
  if (check.filtered) {
    await saveFiltered({ name, email, company: website || subject || undefined, message: `Filtered as a sales pitch (score ${check.score}): ${check.reasons.join("; ")}\n\n${message}` });
    redirect("/contact?sent=1");
  }

  const result = await capture({ name, email, company: website || subject || undefined, message, sourcePath: "/contact", subject: `${contactForm.subject}: ${name}${label ? ` (${label})` : ""}` });
  redirect(result.ok ? "/contact?sent=1" : "/contact?problem=failed");
}
