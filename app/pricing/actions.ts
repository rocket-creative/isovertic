"use server";

import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { builderCopy as c } from "@/content/price-builder";
import { EMAIL_RE } from "@/lib/capture";
import { listItems, totals, type ListName, type Qty } from "@/lib/price-math";
import { ensureProduct, itemPrices, SITE_START, siteUrl, stripe } from "@/lib/stripe";

export type PayState = { error?: string } | null;

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const PATHS: Record<ListName, string> = { web: "/pricing", automation: "/life-science-ai-automation" };

// Reads the buyer's selection, prices it again on the server from the published list, and sends the buyer to Stripe.
// Nothing the browser says about a price is trusted.
export async function startCheckout(_prev: PayState, formData: FormData): Promise<PayState> {
  if (String(formData.get("hp_url") || "")) return null;
  const list: ListName = formData.get("list") === "automation" ? "automation" : "web";
  const email = String(formData.get("email") || "").trim();
  const company = String(formData.get("company") || "").trim().slice(0, 200);
  if (!EMAIL_RE.test(email) || !company) return { error: c.payError };

  const items = listItems(list);
  const qty: Qty = {};
  try {
    const raw = JSON.parse(String(formData.get("qty") || "{}")) as Record<string, unknown>;
    const choices = new Set<string>();
    for (const item of items) {
      const n = Math.floor(Number(raw[item.id]));
      if (!Number.isFinite(n) || n < 1) continue;
      if (item.choice) {
        if (choices.has(item.choice)) return { error: c.payFailed };
        choices.add(item.choice);
      }
      qty[item.id] = Math.min(n, item.quantity?.max ?? 1);
    }
  } catch {
    return { error: c.payFailed };
  }
  const t = totals(list, qty);
  if (!t.selfServe || t.payNow <= 0) return { error: c.payFailed };

  let url: string | null = null;
  try {
    const s = stripe();
    const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    if (t.siteNow > 0) {
      const product = await ensureProduct(SITE_START);
      line_items.push({ price_data: { currency: "usd", product, unit_amount: t.siteNow * 100 }, quantity: 1 });
    }
    for (const item of t.picked) {
      const prices = await itemPrices(item);
      const partOfSite = t.site && (item.choice === "site" || item.id === "pages");
      if (prices.once && !partOfSite) line_items.push({ price: prices.once, quantity: qty[item.id] });
      if (prices.monthly) line_items.push({ price: prices.monthly, quantity: 1 });
    }
    const recurring = t.monthly > 0;
    const notes = [
      t.atLaunch > 0 ? c.payLaunch(usd(t.atLaunch)) : "",
      t.credit > 0 ? c.creditNote : "",
      recurring ? c.payMonthly : "",
    ].filter(Boolean).join(" ");
    const metadata = {
      list,
      company,
      items: t.picked.map((i) => `${i.id}:${qty[i.id]}`).join(",").slice(0, 490),
      due_at_launch: String(t.atLaunch),
      monthly: String(t.monthly),
    };
    const base = siteUrl();
    const session = await s.checkout.sessions.create({
      mode: recurring ? "subscription" : "payment",
      line_items,
      customer_email: email,
      billing_address_collection: "required",
      success_url: `${base}/thanks?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}${PATHS[list]}`,
      metadata,
      ...(recurring ? { subscription_data: { metadata } } : { customer_creation: "always" as const, invoice_creation: { enabled: true } }),
      ...(notes ? { custom_text: { submit: { message: notes } } } : {}),
    });
    url = session.url;
  } catch (e) {
    console.error("checkout failed", (e as Error).message);
    return { error: c.payFailed };
  }
  if (!url) return { error: c.payFailed };
  redirect(url);
}
