import Link from "next/link";
import type { Metadata } from "next";
import { PageHero, Section } from "@/components/sections/Shell";
import { Arrow } from "@/components/ui/Arrow";
import { builderCopy } from "@/content/price-builder";
import { capture } from "@/lib/capture";
import { site } from "@/lib/site";
import { stripe } from "@/lib/stripe";

const c = builderCopy.thanks;

export const metadata: Metadata = {
  title: { absolute: c.title },
  alternates: { canonical: "/thanks" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0 })}`;

// Where Stripe sends a buyer after paying. Shows what was bought and tells sales once.
export default async function Thanks({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  let paid: { email: string; lines: { name: string; amount: number }[]; total: number; atLaunch: number; monthly: number } | null = null;
  if (session_id && /^cs_[A-Za-z0-9_]+$/.test(session_id)) {
    try {
      const s = stripe();
      const session = await s.checkout.sessions.retrieve(session_id, { expand: ["line_items"] });
      if (session.status === "complete") {
        const email = session.customer_details?.email || session.customer_email || "";
        const lines = (session.line_items?.data ?? []).map((l) => ({ name: `${l.description}${(l.quantity ?? 1) > 1 ? ` x ${l.quantity}` : ""}`, amount: l.amount_total }));
        paid = { email, lines, total: session.amount_total ?? 0, atLaunch: Number(session.metadata?.due_at_launch || 0), monthly: Number(session.metadata?.monthly || 0) };
        if (session.metadata?.notified !== "yes") {
          await s.checkout.sessions.update(session.id, { metadata: { ...session.metadata, notified: "yes" } });
          await capture({
            name: session.customer_details?.name || email,
            email,
            company: session.metadata?.company,
            message: [
              `Paid online: ${usd(paid.total)}`,
              ...lines.map((l) => `- ${l.name}: ${usd(l.amount)}`),
              paid.atLaunch ? `Due at launch: $${paid.atLaunch.toLocaleString("en-US")}` : "",
              paid.monthly ? `Each month: $${paid.monthly.toLocaleString("en-US")}` : "",
              `Stripe session: ${session.id}`,
            ].filter(Boolean).join("\n"),
            sourcePath: "/thanks",
            subject: `New online order: ${session.metadata?.company || email}`,
          });
        }
      }
    } catch (e) {
      console.error("thanks page", (e as Error).message);
    }
  }

  return (
    <>
      <PageHero eyebrow={c.eyebrow} h1={paid ? c.h1 : c.unknownH1} lead={paid ? c.lead : c.unknownLead} />
      <Section label={c.label} deferred={false}>
        <div className="max-w-[60ch]">
          {paid && (
            <>
              <ul className="text-[15px]">
                {paid.lines.map((l, i) => (
                  <li key={i} className="flex justify-between gap-6 border-b border-rule py-3">
                    <span>{l.name}</span>
                    <span className="shrink-0 tabular-nums text-ink-soft">{usd(l.amount)}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-6 py-3 font-medium">
                  <span>{c.paid}</span>
                  <span className="shrink-0 tabular-nums">{usd(paid.total)}</span>
                </li>
              </ul>
              {paid.atLaunch > 0 && <p className="mt-4 leading-relaxed text-ink/90">{c.atLaunch(`$${paid.atLaunch.toLocaleString("en-US")}`)}</p>}
              <h2 className="mt-12 font-display text-h3 font-medium">{c.nextH2}</h2>
              <ol className="mt-6 space-y-4">
                {c.next.map((step, i) => (
                  <li key={i} className="flex gap-4 leading-relaxed text-ink/90">
                    <span className="eyebrow !text-ink-soft">0{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </>
          )}
          <p className="mt-10 text-[14px] leading-relaxed text-ink-soft">
            {c.help} <a href={`mailto:${site.email}`} className="underline underline-offset-4">{site.email}</a>
          </p>
          <div className="mt-8">
            <Link href="/" className="cta-link">{c.home} <Arrow /></Link>
          </div>
        </div>
      </Section>
    </>
  );
}
