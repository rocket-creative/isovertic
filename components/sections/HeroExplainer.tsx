import type { CSSProperties } from "react";
import type { HeroCard } from "@/content/hero-explainers";

// How long each card takes to play, so the next one starts when it is done.
const LENGTH: Record<HeroCard["kind"], number> = { search: 1900, answer: 2300, bars: 2400, price: 1800, steps: 2400, flow: 3200 };
const START_MS = 1100; // after the headline and buttons have come in

const at = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

const ICONS = [
  "M14 70 L14 56 L54 16 L68 30 L28 70 Z M46 24 L60 38",
  "M12 16 H72 V68 H12 Z M12 32 H72 M32 32 V68",
  "M30 24 L12 42 L30 60 M54 24 L72 42 L54 60 M46 16 L38 68",
  "M42 10 L70 20 V42 C70 58 58 68 42 74 C26 68 14 58 14 42 V20 Z M30 42 L39 51 L55 33",
];

function Body({ card, t }: { card: HeroCard; t: number }) {
  if (card.kind === "search") {
    return (
      <div className="hx-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5" /><path d="M15 15 L21 21" /></svg>
        <span className="hx-type" style={{ ...at(t + 350), animationTimingFunction: `steps(${card.query.length})` }}>{card.query}</span>
      </div>
    );
  }
  if (card.kind === "answer") {
    return (
      <>
        <div className="hx-row hx-in" style={at(t + 250)}><i /><span className="hx-ghost" style={{ width: "62%" }} /></div>
        <div className="hx-row hx-in" style={at(t + 500)}><i /><span className="hx-ghost" style={{ width: "44%" }} /></div>
        <div className="hx-row hx-you hx-in" style={at(t + 750)}>
          <span className="hx-win" style={at(t + 1500)} aria-hidden="true" />
          <i />
          <strong style={at(t + 1500)}>{card.you}</strong>
        </div>
      </>
    );
  }
  if (card.kind === "bars") {
    return (
      <>
        <div className="hx-barline">
          <span className="hx-when hx-in" style={at(t + 200)}>{card.otherLabel}</span>
          <span className="hx-bar hx-grow" style={at(t + 300)} />
          <span className="hx-value hx-in" style={at(t + 1000)}>{card.otherValue}</span>
        </div>
        <div className="hx-barline hx-gap">
          <span className="hx-when hx-in" style={at(t + 1200)}>{card.ourLabel}</span>
          <span className="hx-bar hx-bar-ours hx-grow" style={at(t + 1300)} />
          <span className="hx-value hx-value-ours hx-in" style={at(t + 1700)}>{card.ourValue}</span>
        </div>
      </>
    );
  }
  if (card.kind === "price") {
    // George, 2026-12-14: big number on the left, a box with what it buys on the right, one row per price.
    return (
      <>
        <div className="hx-prices">
          {card.rows.map((r, i) => (
            <div key={r.value} data-tier={r.value === "$1,295" ? "starter" : r.value === "$5,995" ? "featured" : "full"} className="hx-price-row hx-in" style={at(t + 200 + i * 350)}>
              <p className="hx-price">{r.value}</p>
              <div className="hx-price-box"><strong>{r.name}</strong> {r.info}</div>
            </div>
          ))}
        </div>
        <p className="hx-note hx-in" style={at(t + 300 + card.rows.length * 350)}>{card.note}</p>
      </>
    );
  }
  if (card.kind === "flow") {
    return (
      <div className="hx-flow">
        {card.steps.map((step, i) => (
          <div key={step} className={`hx-flow-step hx-in${i === card.steps.length - 1 ? " hx-flow-last" : ""}`} style={at(t + 300 + i * 700)}>
            <span className="hx-flow-num" aria-hidden="true">{i + 1}</span>
            <span>{step}</span>
            {i < card.steps.length - 1 && <span className="hx-flow-arrow hx-grow" style={at(t + 650 + i * 700)} aria-hidden="true" />}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="hx-steps">
      {card.words.map((word, i) => (
        <div key={word} className="hx-in" style={at(t + 250 + i * 450)}>
          <svg viewBox="0 0 84 84" aria-hidden="true"><path pathLength={1} className="hx-draw" style={at(t + 350 + i * 450)} d={ICONS[i]} /></svg>
          <span>{word}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * The row of motion graphic cards under a hero. Everything is in the HTML from the start;
 * with motion allowed, the cards play left to right and stay, so nothing is ever taken away.
 */
export function HeroExplainer({ cards }: { cards: readonly HeroCard[] }) {
  let t = START_MS;
  return (
    <div className="hero-explainer">
      {cards.map((card, i) => {
        const start = t;
        t += LENGTH[card.kind];
        return (
          <div key={card.label} className={`hx-card hx-in${card.kind === "steps" ? " hx-wide" : ""}`} style={at(start)}>
            <p className="hx-small"><span aria-hidden="true">{String(i + 1).padStart(2, "0")} · </span>{card.label}</p>
            <Body card={card} t={start} />
          </div>
        );
      })}
    </div>
  );
}
