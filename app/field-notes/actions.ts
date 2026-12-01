"use server";

import { capture, text, EMAIL_RE, type CaptureState } from "@/lib/capture";

export async function subscribe(_prev: CaptureState, formData: FormData): Promise<CaptureState> {
  if (text(formData, "hp_url")) return { ok: true };
  const email = text(formData, "email");
  if (!EMAIL_RE.test(email)) return { ok: false, error: "That email does not look right." };
  const list = text(formData, "list") || "thought_leadership_subscriber";
  return capture({
    name: email,
    email,
    message: `Subscribe. Tag: ${list}`,
    sourcePath: text(formData, "source_path") || "/field-notes",
    subject: `New subscriber (${list}): ${email}`,
  });
}
