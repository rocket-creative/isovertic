import Link from "next/link";
import { Arrow } from "@/components/ui/Arrow";
import { CHECK_GROUPS, type SiteReport } from "@/lib/sitecheck";
import { checkNames, websiteCheck as c } from "@/content/website-check";
import study from "@/content/study-2026.json";

// The free website check. A plain GET form, so it works without JavaScript and the result has its own address.
export function WebsiteCheck({ value, report }: { value?: string; report?: SiteReport }) {
  return (
    <section className="border-b border-rule bg-bright" id="check">
      <div className="mx-auto max-w-[1440px] gutter py-10 lg:py-14">
        <form action="/website-check#result" method="get" className="mx-auto flex max-w-[760px] flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex flex-1 flex-col gap-2 text-[13px] uppercase tracking-[0.1em] text-ink-soft">
            {c.label}
            <input
              name="url"
              type="text"
              inputMode="url"
              autoComplete="url"
              required
              defaultValue={value}
              placeholder={c.placeholder}
              className="min-h-12 border border-ink/30 bg-paper px-4 text-[17px] normal-case tracking-normal text-ink outline-none focus:border-navy"
            />
          </label>
          <button type="submit" className="btn btn-solid min-h-12">{c.button} <Arrow /></button>
        </form>
        <p className="mx-auto mt-3 max-w-[760px] text-[13px] leading-relaxed text-ink-soft">{c.privacy}</p>

        {report && (
          <div id="result" className="mx-auto mt-10 max-w-[760px] scroll-mt-28">
            {!report.ok ? (
              <div role="alert" className="border-l-2 border-navy pl-4">
                <p className="font-display text-[20px] font-medium">{c.failTitle}</p>
                <p className="mt-2 leading-relaxed text-ink-soft">{report.error}</p>
              </div>
            ) : (
              <>
                <p className="eyebrow">{new URL(report.finalUrl ?? report.url).hostname}</p>
                <p className="mt-2 font-display text-h2 font-medium">{c.scoreLine(report.score, report.total)}</p>
                <p className="mt-3 leading-relaxed text-ink-soft">
                  {c.studyLine(report.score, report.total, study.medianScore)}{" "}
                  <Link href={study.path} className="underline underline-offset-4 hover:text-navy">{c.studyLink}</Link>
                </p>
                {CHECK_GROUPS.map((g) => (
                  <div key={g.name} className="mt-8">
                    <h2 className="font-display text-[20px] font-medium">{g.name}</h2>
                    <ul className="mt-3 divide-y divide-rule border-y border-rule">
                      {g.ids.map((id) => {
                        const r = report.results.find((x) => x.id === id)!;
                        return (
                          <li key={id} className="flex gap-4 py-3">
                            <span className={`mt-0.5 inline-flex h-6 min-w-12 items-center justify-center px-2 text-[11px] font-medium uppercase tracking-[0.08em] ${r.pass ? "bg-navy text-paper" : "border border-ink/40 text-ink"}`}>
                              {r.pass ? c.pass : c.fail}
                            </span>
                            <span>
                              <span className="block font-medium">{checkNames[id]}</span>
                              <span className="block break-words text-[14px] leading-relaxed text-ink-soft">{r.detail}</span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
                <div className="mt-10 border-l-2 border-navy pl-4">
                  <p className="font-display text-[20px] font-medium">{c.nextTitle}</p>
                  <p className="mt-2 leading-relaxed text-ink-soft">{c.nextText}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href="/contact" className="btn btn-solid">{c.nextButton} <Arrow /></Link>
                    <Link href="/website-check#check" className="btn">{c.again}</Link>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
