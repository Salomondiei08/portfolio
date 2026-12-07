"use client";

import { useState } from "react";
import { GATE_HANDS, type GateQuery } from "./gate-hands";

const BUDGET = 2;

/** Net effect of rewriting a set of picked cards: searches fixed minus searches broken. */
const net = (hand: GateQuery[], picked: Set<number>) => [...picked].reduce((sum, i) => sum + hand[i][2], 0);
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

/** Figure 4: the reader plays the gate and picks which real searches to rewrite. */
export function BeTheGate() {
  const [handIndex, setHandIndex] = useState(0);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState(false);
  const hand = GATE_HANDS[handIndex];
  // What the "least sure" rule would rewrite with the same budget.
  const rule = new Set(hand.map((q, i) => [q[1], i] as const).sort((a, b) => a[0] - b[0]).slice(0, BUDGET).map(([, i]) => i));

  const toggle = (i: number) => {
    const next = new Set(picked);
    if (next.has(i)) next.delete(i);
    else if (next.size < BUDGET) next.add(i);
    setPicked(next);
  };
  const nextHand = () => { setHandIndex((handIndex + 1) % GATE_HANDS.length); setPicked(new Set()); setRevealed(false); };

  return (
    <>
      <p>Rewriting costs money, so you can only rewrite <strong>{BUDGET}</strong> of these 8 searches. The bar shows how sure plain search was. Pick the {BUDGET} where a rewrite will find the right memory.</p>
      <div className="cards">
        {hand.map(([question, score, effect], i) => {
          const outcome = effect > 0 ? "helped" : effect < 0 ? "hurt" : "same";
          return (
            <button key={question} type="button" aria-pressed={picked.has(i)} disabled={revealed} onClick={() => toggle(i)} className={revealed ? outcome : ""}>
              <span>{question}</span>
              <span className="conf">
                <small>sure: {Math.round(score * 100)}%</small>
                <span className="meter" aria-hidden="true"><i style={{ width: `${score * 100}%`, background: "var(--agents)" }} /></span>
              </span>
              {revealed && <span className={`res ${outcome}`}>{effect > 0 ? "Rewrite fixed it" : effect < 0 ? "Rewrite broke it" : "No change"}</span>}
            </button>
          );
        })}
      </div>
      <div className="nav">
        {revealed ? (
          <button type="button" onClick={nextHand}>Try another set</button>
        ) : (
          <>
            <button type="button" onClick={() => setPicked(rule)}>Pick the {BUDGET} least sure</button>
            <button type="button" disabled={picked.size !== BUDGET} onClick={() => setRevealed(true)}>
              {picked.size === BUDGET ? "Reveal" : `Pick ${BUDGET - picked.size} more`}
            </button>
          </>
        )}
      </div>
      {revealed && (
        <p className="verdict" aria-live="polite">
          <strong>You: {signed(net(hand, picked))}</strong> · Least-sure rule: {signed(net(hand, rule))} · Random guess: 0 on average.
          <br /><br />
          The &ldquo;sure&rdquo; bar did not separate the search the rewrite fixed from the one it broke. Across all 2,000 held-out questions, rewriting fixed about 5 in 100 searches, broke about 4 in 100, and left the rest alone. That is why the &ldquo;unsure&rdquo; rule could not reliably beat picking at random.
        </p>
      )}
      <p className="note">Real questions from the experiment, shortened. Each set was chosen to include one search the rewrite fixed and one it broke; in the full data about 1 search in 10 changed.</p>
    </>
  );
}
