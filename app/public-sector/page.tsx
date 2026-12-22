import Link from "next/link";
import type { Metadata } from "next";
import { PageHero, Section } from "@/components/sections/Shell";
import { RevealBlock } from "@/components/ui/RevealBlock";
import { Arrow } from "@/components/ui/Arrow";
import { title, description, h1, lead, ai, build, steps, demo, controls } from "@/content/public-sector";

// Public sector capabilities page, 2026-12-15. Unlisted: not in the navigation, the footer or the sitemap,
// and noindex until George approves it for search. It is sent by direct link to evaluators on bids.
// Copy lives in content/public-sector.ts.

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/public-sector" },
  robots: { index: false, follow: true },
};

export default function PublicSector() {
  return (
    <>
      <PageHero
        eyebrow="Public sector"
        h1={h1}
        lead={lead}
        cta={
          <Link href="/contact" className="btn btn-solid">
            Tell us what you&rsquo;re building <Arrow />
          </Link>
        }
      />

      <Section label="Build">
        <RevealBlock>
          <h2 className="font-display text-h2 font-medium">What we build</h2>
        </RevealBlock>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {build.map((b) => (
            <RevealBlock key={b.h} className="border-t border-ink pt-5">
              <h3 className="font-display text-h3 font-medium">{b.h}</h3>
              <p className="mt-3 leading-relaxed text-ink/90">{b.p}</p>
            </RevealBlock>
          ))}
        </div>
      </Section>

      <Section label="AI" tone="navy">
        <RevealBlock>
          <h2 className="font-display text-h2 font-medium text-paper">{ai.h}</h2>
        </RevealBlock>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {ai.points.map(([h, p]) => (
            <RevealBlock key={h} className="border-t-2 border-highlight pt-5">
              <h3 className="font-display text-h3 font-medium text-paper">{h}</h3>
              <p className="mt-3 leading-relaxed text-paper/85">{p}</p>
            </RevealBlock>
          ))}
        </div>
      </Section>

      <Section label="Process" tone="bright">
        <RevealBlock>
          <h2 className="font-display text-h2 font-medium">How we work</h2>
        </RevealBlock>
        <ol className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {steps.map(([h, p], i) => (
            <li key={h} className="border-t border-rule pt-5">
              <p className="eyebrow">Step {i + 1}</p>
              <h3 className="mt-2 font-display text-h3 font-medium">{h}</h3>
              <p className="mt-2 leading-relaxed text-ink/90">{p}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section label="Proof">
        <RevealBlock>
          <h2 className="font-display text-h2 font-medium">What a prototype shows</h2>
          <p className="mt-4 max-w-[62ch] leading-relaxed text-ink/90">
            An example flow with made up content, the kind we build in the first weeks so your staff can test it.
          </p>
        </RevealBlock>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {demo.map(([h, p], i) => (
            <li key={h} className="border-t border-ink pt-5">
              <p className="eyebrow">{i + 1}</p>
              <h3 className="mt-2 font-display text-h3 font-medium">{h}</h3>
              <p className="mt-2 leading-relaxed text-ink/90">{p}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section label="Controls" tone="bright">
        <RevealBlock>
          <h2 className="font-display text-h2 font-medium">Security and accessibility you can check</h2>
          <p className="mt-4 max-w-[62ch] leading-relaxed text-ink/90">
            We name the controls in the work itself, so your team can verify each one.
          </p>
        </RevealBlock>
        <ul className="mt-8 max-w-[72ch] space-y-4">
          {controls.map((c) => (
            <li key={c} className="border-l-2 border-highlight-ink pl-4 leading-relaxed text-ink/90">{c}</li>
          ))}
        </ul>
      </Section>

      <Section label="Contact">
        <RevealBlock>
          <h2 className="font-display text-h2 font-medium">Tell us what you&rsquo;re building.</h2>
          <p className="mt-4 max-w-[62ch] leading-relaxed text-ink/90">
            Send us the solicitation or a short description of the work. Isovertic is the delivery team. Contracts and
            invoices are issued by our parent company,{" "}
            <a href="https://www.rocketcreative.net/" className="underline decoration-highlight-ink decoration-2 underline-offset-4">
              Rocket Creative LLC
            </a>
            , which builds websites, databases and secure systems for towns, cities and public agencies.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/contact" className="btn btn-solid">
              Contact Isovertic <Arrow />
            </Link>
            <a href="https://www.rocketcreative.net/" className="cta-link">
              See our full public sector capabilities <Arrow />
            </a>
          </div>
        </RevealBlock>
      </Section>
    </>
  );
}
