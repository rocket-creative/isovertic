import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { RevealBlock } from "@/components/ui/RevealBlock";

// The closing ask for pages that are not drafted in content/site-copy (terms, privacy).
// The line is a <p>, not a heading, so it does not repeat in every page's heading outline.
export function CTABand({ tone = "slate" }: { tone?: "slate" | "bright" } = {}) {
  return (
    <section className={`${tone === "bright" ? "bg-bright" : "bg-slate-soft"} text-ink`}>
      <div className="mx-auto max-w-[1440px] gutter py-24">
        <RevealBlock>
          <p className="eyebrow">Free</p>
          <p className="mt-4 font-display text-h1 font-medium">See what people find when they look you up.</p>
          <p className="mt-6 max-w-[60ch] leading-relaxed text-ink/90">
            Send us a name: yours, your lab, your company or your product. We will look it up the way an investor, a collaborator or a buyer would and show you what came back.
          </p>
          <div className="iso-mark mt-10 max-w-[420px]" aria-hidden="true" />
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link href="/contact" className="btn btn-solid">
              Start with a search <Arrow />
            </Link>
            <Link href="/pricing" className="cta-link">
              See every price <Arrow />
            </Link>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
