"use client";

import { useRef, useState } from "react";
import { GATE_HANDS, type GateQuery } from "./gate-hands";
import type { Lang } from "../lang";

const BUDGET = 2;
/** SQE's real rule: rewrite every search whose best match is below this similarity. */
const GATE = 0.65;

/** Net effect of rewriting a set of picked cards: searches fixed minus searches broken. */
const net = (hand: GateQuery[], picked: Set<number>) => [...picked].reduce((sum, i) => sum + hand[i][2], 0);
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
const pct = (s: number) => Math.round(s * 100);

const COPY = {
  en: {
    intro: <>Rewriting costs money, so you can only rewrite <strong>{BUDGET}</strong> of these 8 real searches. The bar shows how sure plain search was. Pick the {BUDGET} where a rewrite will find the right memory.</>,
    sure: (s: number) => `sure: ${pct(s)}%`,
    fixed: "Rewrite fixed it", broke: "Rewrite broke it", same: "No change",
    again: "Try another set", least: `Pick the ${BUDGET} least sure`, reveal: "Reveal", more: (n: number) => `Pick ${n} more`,
    you: (n: number, size: number, rule: number) => <><strong>You: {signed(n)}</strong> (searches fixed minus searches broken). The real 65% rule would rewrite {size} of these and score {signed(rule)}. Picking at random scores 0 on average.</>,
    right: (f: number, b: number) => `In this set the low score pointed the right way: the search the rewrite fixed was less sure (${pct(f)}%) than the one it broke (${pct(b)}%).`,
    wrong: (f: number, b: number) => `In this set the low score pointed the wrong way: the search the rewrite broke was the less sure one (${pct(b)}% against ${pct(f)}%).`,
    overall: "Over many searches it evens out. Rewriting fixed about 5 in 100 and broke about 4 in 100, and a low score did not reliably tell them apart. Over all 4,000 test questions, the 65% rule could not reliably beat rewriting the same share at random (69.4% against 68.9%).",
    note: "Real questions and scores from the experiment, shortened. Each set was chosen to include one search the rewrite fixed and one it broke; in the full data about 1 search in 10 changed.",
  },
  fr: {
    intro: <>Reformuler coûte de l&apos;argent, donc tu ne peux reformuler que <strong>{BUDGET}</strong> de ces 8 vraies recherches. La barre montre à quel point la recherche simple était sûre. Choisis les {BUDGET} où une reformulation trouvera la bonne mémoire.</>,
    sure: (s: number) => `sûre : ${pct(s)} %`,
    fixed: "Reformuler l'a réparée", broke: "Reformuler l'a cassée", same: "Aucun changement",
    again: "Essayer une autre série", least: `Choisir les ${BUDGET} moins sûres`, reveal: "Révéler", more: (n: number) => `Encore ${n} à choisir`,
    you: (n: number, size: number, rule: number) => <><strong>Toi : {signed(n)}</strong> (recherches réparées moins recherches cassées). La vraie règle des 65 % en reformulerait {size} et ferait {signed(rule)}. Choisir au hasard donne 0 en moyenne.</>,
    right: (f: number, b: number) => `Dans cette série, le score bas indiquait la bonne direction : la recherche réparée était moins sûre (${pct(f)} %) que celle qui a été cassée (${pct(b)} %).`,
    wrong: (f: number, b: number) => `Dans cette série, le score bas indiquait la mauvaise direction : la recherche cassée était la moins sûre (${pct(b)} % contre ${pct(f)} %).`,
    overall: "Sur beaucoup de recherches, ça s'équilibre. Reformuler en réparait environ 5 sur 100 et en cassait environ 4 sur 100, et un score bas ne permettait pas de les distinguer de façon fiable. Sur les 4 000 questions de test, la règle des 65 % ne battait pas de façon fiable une reformulation de la même part au hasard (69,4 % contre 68,9 %).",
    note: "Vraies questions et vrais scores de l'expérience, raccourcis et laissés en anglais. Chaque série contient une recherche réparée et une recherche cassée ; dans toutes les données, environ 1 recherche sur 10 changeait.",
  },
};

/** Figure 4: the reader plays the gate and picks which real searches to rewrite. */
export function BeTheGate({ lang }: { lang: Lang }) {
  const [handIndex, setHandIndex] = useState(0);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [revealed, setRevealed] = useState(false);
  const afterReveal = useRef<HTMLButtonElement>(null);
  const firstCard = useRef<HTMLButtonElement>(null);
  const hand = GATE_HANDS[handIndex];
  const t = COPY[lang];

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
      <p>{t.intro}</p>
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
              <span lang="en">{question}</span>
              <span className="conf">
                <small>{t.sure(score)}</small>
                <span className="meter" aria-hidden="true"><i style={{ width: `${score * 100}%`, background: "var(--viz-blue)" }} /></span>
              </span>
              {revealed && <span className={`res ${outcome}`}>{effect > 0 ? t.fixed : effect < 0 ? t.broke : t.same}</span>}
            </button>
          );
        })}
      </div>
      <div className="nav">
        {revealed ? (
          <button ref={afterReveal} type="button" onClick={nextHand}>{t.again}</button>
        ) : (
          <>
            <button type="button" onClick={() => setPicked(new Set(hand.map((q, i) => [q[1], i] as const).sort((a, b) => a[0] - b[0]).slice(0, BUDGET).map(([, i]) => i)))}>{t.least}</button>
            <button type="button" disabled={picked.size !== BUDGET} onClick={reveal}>
              {picked.size === BUDGET ? t.reveal : t.more(BUDGET - picked.size)}
            </button>
          </>
        )}
      </div>
      <div className="verdict" aria-live="polite" hidden={!revealed}>
        {revealed && (
          <>
            <p>{t.you(net(hand, picked), gate.size, net(hand, gate))}</p>
            <p>
              {fixedScore < brokenScore ? t.right(fixedScore, brokenScore) : t.wrong(fixedScore, brokenScore)}
              {" "}{t.overall}
            </p>
          </>
        )}
      </div>
      <p className="note">{t.note}</p>
    </>
  );
}
