import { aiAnswerDiagram, priceDiagram, questionLiftDiagram, searchBoardDiagram, snapshotDiagram } from "@/content/site-visuals";
import { CountText } from "@/components/ui/CountText";
import { PriceBuilder } from "@/components/sections/PriceBuilder";
import Link from "next/link";
import { stageRows, stageRowsLabel, stageRowsNote } from "@/content/stages";

// Diagrams for the rewritten pages. Server rendered; motion comes from the parent .reveal block in CSS.

function Snapshot() {
  const d = snapshotDiagram;
  return (
    <figure className="mt-10 max-w-[1040px]" aria-label={d.label}>
      <ol className="flow grid gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {d.steps.map((s, i) => (
          <li key={s.label} className="flow-step" style={{ transitionDelay: `${i * 140}ms` }}>
            <CountText text={s.figure} className="flow-figure" />
            <span className="flow-rule" aria-hidden="true" />
            <span className="mt-3 block max-w-[18ch] text-[14px] leading-snug text-ink-soft">{s.label}</span>
            {"detail" in s && (
              <span className="mt-3 flex max-w-[22ch] flex-wrap gap-1.5">
                {s.detail.map((n) => (
                  <span key={n} className="border border-rule px-2 py-1 text-[11px] uppercase tracking-[0.08em] text-ink-soft">{n}</span>
                ))}
              </span>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Price() {
  const d = priceDiagram;
  return (
    <figure className="mt-10 max-w-[880px]" aria-label={d.label}>
      <div className="space-y-7">
        {d.rows.map((r) => {
          const ours = "ours" in r;
          return (
            <div key={r.name}>
              <div className="flex items-baseline justify-between gap-6">
                <span className="text-[13px] uppercase tracking-[0.1em] text-ink-soft">{r.name}</span>
                <span className={`font-display font-medium ${ours ? "text-[clamp(28px,4vw,44px)] text-highlight-ink" : "text-[clamp(18px,2.2vw,24px)]"}`}>{r.value}</span>
              </div>
              <div className="relative mt-2 h-3 bg-rule">
                <span
                  className={`bar-grow absolute inset-y-0 ${ours ? "bg-signal" : "bg-ink"}`}
                  style={{ left: `${(r.from / d.max) * 100}%`, width: `${((r.to - r.from) / d.max) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

// One cell per search, in tier order, so the whole set is one picture. The cells carry no
// text of their own: the legend under them names each tier and its count.
function SearchBoard() {
  const d = searchBoardDiagram;
  const total = d.tiers.reduce((n, t) => n + t.count, 0);
  let placed = 0;
  return (
    <figure className="mt-10 max-w-[880px]" aria-label={d.label}>
      <div className="board" role="img" aria-label={`${total} searches: ${d.tiers.map((t) => `${t.count} ${t.name.toLowerCase()}`).join(", ")}`}>
        {d.tiers.flatMap((t) =>
          Array.from({ length: t.count }, () => {
            const i = placed++;
            return <span key={i} className={`board-cell board-${t.tone}`} style={{ transitionDelay: `${i * 22}ms` }} />;
          }),
        )}
      </div>
      <ul className="mt-7 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
        {d.tiers.map((t) => (
          <li key={t.name} className="flex items-baseline gap-3 border-t border-rule pt-3">
            <span className={`board-key board-${t.tone}`} aria-hidden="true" />
            <span className="font-display text-[22px] font-medium leading-none">{t.count}</span>
            <span className="text-[13px] leading-snug text-ink-soft">{t.name}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

// The finding: how the nine plain questions and comparisons did against the other 53 searches.
function QuestionLift() {
  const d = questionLiftDiagram;
  return (
    <figure className="mt-10 max-w-[880px]" aria-label={d.label}>
      <div className="space-y-9">
        {d.rows.map((r) => (
          <div key={r.name}>
            <p className="eyebrow">{r.name}</p>
            <div className="mt-4 space-y-3">
              {d.groups.map((g, gi) => {
                const value = r.values[gi];
                const pct = Math.round((value / g.searches) * 100);
                return (
                  <div key={g.name} className="grid grid-cols-[1fr] gap-1 sm:grid-cols-[minmax(0,17ch)_1fr] sm:items-center sm:gap-5">
                    <span className="text-[13px] leading-snug text-ink-soft">{g.name}</span>
                    <span className="flex items-center gap-4">
                      <span className="relative block h-5 flex-1 bg-rule">
                        <span className={`bar-grow absolute inset-y-0 left-0 ${gi === 0 ? "bg-signal" : "bg-ink"}`} style={{ width: `${pct}%` }} />
                      </span>
                      <span className={`w-[13ch] flex-none font-display text-[15px] font-medium ${gi === 0 ? "text-highlight-ink" : ""}`}>
                        {pct}% · {value} of {g.searches}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}

function AiAnswers() {
  const d = aiAnswerDiagram;
  return (
    <figure className="mt-10 max-w-[880px]" aria-label={d.label}>
      <div className="space-y-7">
        {d.rows.map((r) => {
          const ours = "ours" in r;
          return (
            <div key={r.name}>
              <div className="flex items-baseline justify-between gap-6">
                <span className="text-[13px] uppercase tracking-[0.1em] text-ink-soft">{r.name}</span>
                <span className={`font-display font-medium ${ours ? "text-[clamp(28px,4vw,44px)] text-highlight-ink" : "text-[clamp(18px,2.2vw,24px)]"}`}>
                  {r.value} of {d.max}
                </span>
              </div>
              <div className="relative mt-2 h-3 bg-rule">
                <span className={`bar-grow absolute inset-y-0 left-0 ${ours ? "bg-signal" : "bg-ink"}`} style={{ width: `${(r.value / d.max) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

// George, 2026-12-14: big number on the left, the stage in a box, the suggested one time price in a square on the right.
function StageRows() {
  return (
    <figure className="mt-10 max-w-[1040px]" aria-label={stageRowsLabel}>
      <ol className="stage-rows">
        {stageRows.map((r) => (
          <li key={r.n} className="stage-row">
            <span className="stage-num" aria-hidden="true">{r.n}</span>
            <Link href={r.href} className="stage-box">
              <span className="stage-kicker">Stage {r.n} of 7</span>
              <strong className="stage-title">{r.title}</strong>
              <span className="stage-line">{r.where}</span>
              <span className="stage-line"><span className="stage-who">Who looks you up:</span> {r.who}</span>
            </Link>
            <span className="stage-price" data-tier={r.price === "$1,295" ? "starter" : r.price === "$5,995" ? "featured" : "full"}>
              <span className="stage-price-value">{r.price}</span>
              <span className="stage-price-name">{r.build}, once</span>
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-[13px] text-ink-soft">{stageRowsNote}</figcaption>
    </figure>
  );
}

export function CopyDiagram({ name }: { name: string }) {
  if (name === "stage-rows") return <StageRows />;
  if (name === "search-board") return <SearchBoard />;
  if (name === "question-lift") return <QuestionLift />;
  if (name === "ai-answers") return <AiAnswers />;
  if (name === "snapshot") return <Snapshot />;
  if (name === "price") return <Price />;
  if (name === "builder") return <PriceBuilder />;
  if (name === "automation-builder") return <PriceBuilder list="automation" />;
  return null;
}
