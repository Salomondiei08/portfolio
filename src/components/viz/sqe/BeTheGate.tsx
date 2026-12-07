"use client";

import { useRef, useState } from "react";
import { GATE_HANDS, type GateQuery } from "./gate-hands";

const BUDGET = 2;
/** SQE's real rule: rewrite every search whose best match is below this similarity. */
const GATE = 0.65;

/** Net effect of rewriting a set of picked cards: searches fixed minus searches broken. */
const net = (hand: GateQuery[], picked: Set<number>) => [...picked].reduce((sum, i) => sum + hand[i][2], 0);
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

/** Figure 4: the reader plays the gate and picks which real searches to rewrite. */
export function BeTheGate() {
  const [handIndex, setHandIndex] = useState(0);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState(false);
  const afterReveal = useRef<HTMLButtonElement>(null);
  const firstCard = useRef<HTMLButtonElement>(null);
  const hand = GATE_HANDS[handIndex];


  const gate = new Set(hand.flatMap((q, i) => (q[1] < GATE ? [i] : [])));
  const fixedScore = hand.find((q) => q[2] > 0)?.[1] ?? 0;
  const brokenScore = hand.find((q) => q[2] < 0)?.[1] ?? 0;

  const toggle = (i: number) => {
    const next = new Set(picked);
    if (next.has(i)) next.delete(i);
    else if (next.size < BUDGET) next.add(i);
    setPicked(next);
  };
  // The button under focus unmounts on reveal and on a new hand, so move focus to the control that replaces it.
  const focusSoon = (ref: React.RefObject<HTMLButtonElement | null>) => requestAnimationFrame(() => ref.current?.focus({ preventScroll: true }));
  const nextHand = () => { setHandIndex((handIndex + 1) % GATE_HANDS.length); setPicked(new Set()); setRevealed(false); focusSoon(firstCard); };
  const reveal = () => { setRevealed(true); focusSoon(afterReveal); };

  return (
    <>
      <p>Rewriting costs money, so you can only rewrite <strong>{BUDGET}</strong> of these 8 real searches. The bar shows how sure plain search was. Pick the {BUDGET} where a rewrite will find the right memory.</p>
      <div className="cards">
        {hand.map(([question, score, effect], i) => {
          const outcome = effect > 0 ? "helped" : effect < 0 ? "hurt" : "same";
          return (
            <button
              key={question}
              ref={i === 0 ? firstCard : undefined}
              type="button"
              aria-pressed={picked.has(i)}
              disabled={revealed}
              onClick={() => toggle(i)}
              className={revealed ? outcome : ""}
            >
              <span>{question}</span>
              <span className="conf">
                <small>sure: {Math.round(score * 100)}%</small>
                <span className="meter" aria-hidden="true"><i style={{ width: `${score * 100}%`, background: "var(--viz-blue)" }} /></span>
              </span>
              {revealed && <span className={`res ${outcome}`}>{effect > 0 ? "Rewrite fixed it" : effect < 0 ? "Rewrite broke it" : "No change"}</span>}
            </button>
          );
        })}
      </div>
      <div className="nav">
        {revealed ? (
          <button ref={afterReveal} type="button" onClick={nextHand}>Try another set</button>
        ) : (
          <>
            <button type="button" onClick={() => setPicked(new Set(hand.map((q, i) => [q[1], i] as const).sort((a, b) => a[0] - b[0]).slice(0, BUDGET).map(([, i]) => i)))}>Pick the {BUDGET} least sure</button>
            <button type="button" disabled={picked.size !== BUDGET} onClick={reveal}>
              {picked.size === BUDGET ? "Reveal" : `Pick ${BUDGET - picked.size} more`}
            </button>
          </>
        )}
      </div>
      <div className="verdict" aria-live="polite" hidden={!revealed}>
        {revealed && (
          <>
            <p><strong>You: {signed(net(hand, picked))}</strong> (searches fixed minus searches broken). The real 65% rule would rewrite {gate.size} of these and score {signed(net(hand, gate))}. Picking at random scores 0 on average.</p>
            <p>
              {fixedScore < brokenScore
                ? `In this set the low score pointed the right way: the search the rewrite fixed was less sure (${Math.round(fixedScore * 100)}%) than the one it broke (${Math.round(brokenScore * 100)}%).`
                : `In this set the low score pointed the wrong way: the search the rewrite broke was the less sure one (${Math.round(brokenScore * 100)}% against ${Math.round(fixedScore * 100)}%).`}
              {" "}Over many searches it evens out. Rewriting fixed about 5 in 100 and broke about 4 in 100, and a low score did not reliably tell them apart. Over all 4,000 test questions, the 65% rule could not reliably beat rewriting the same share at random (69.4% against 68.9%).
            </p>
          </>
        )}
      </div>
      <p className="note">Real questions and scores from the experiment, shortened. Each set was chosen to include one search the rewrite fixed and one it broke; in the full data about 1 search in 10 changed.</p>
    </>
  );
}
