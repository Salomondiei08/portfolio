"use client";

import { useState } from "react";
import type { Lang } from "../lang";

type Cat = "both" | "rescued" | "lost" | "neither";

/**
 * The paper's Table 4 over 4,000 queries (both found 2,635, rescued 140, lost 105, neither 1,120),
 * scaled to 1,000 dots: 659, 35, 26, 280. Shuffled with a fixed seed so server and client render the same grid.
 */
const DOTS: Cat[] = (() => {
  const dots: Cat[] = [];
  ([["both", 659], ["rescued", 35], ["lost", 26], ["neither", 280]] as const).forEach(([c, n]) => { for (let i = 0; i < n; i++) dots.push(c); });
  let seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = dots.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [dots[i], dots[j]] = [dots[j], dots[i]]; }
  return dots;
})();

const COPY = {
  en: {
    captions: [
      <><span className="big">1,000</span> questions an agent asked its memory. One dot each.</>,
      <><strong>659</strong> were found with or without SQE. <strong>280</strong> were missed either way.</>,
      <>SQE <strong className="g">rescued 35</strong> that plain search missed, but <strong className="c">lost 26</strong> that plain search had found.</>,
      <><span className="big">+9</span> That is the real gain: 9 more questions answered out of 1,000. Small, and not solid once chance is accounted for.</>,
      <>The bigger win is cost. Rewriting every question gives the same result for more than twice the AI tokens.</>,
    ],
    dotsLabel: "1,000 dots, one per question", found: "found", rescued: "rescued by SQE", lost: "lost by SQE",
    cost: ["Plain search, no rewriting", "Rewrite every question", "SQE, rewrite only unsure ones"],
    bar: (tokens: number, found: string) => `${tokens} tokens · ${found} found`,
    summary: "Same quality, 55% fewer tokens than rewriting everything.",
    found_: ["68.5%", "69.2%", "69.4%"],
    back: "Back", next: "Next", done: "Done",
    note: "Real results from 4,000 test questions, scaled to 1,000. Dot positions are shuffled. Tokens: what the AI model is billed by, per question, in one measured run.",
  },
  fr: {
    captions: [
      <><span className="big">1 000</span> questions qu&apos;un agent a posées à sa mémoire. Un point par question.</>,
      <><strong>659</strong> ont été trouvées avec ou sans SQE. <strong>280</strong> ont été ratées dans les deux cas.</>,
      <>SQE en a <strong className="g">sauvé 35</strong> que la recherche simple ratait, mais en a <strong className="c">perdu 26</strong> que la recherche simple trouvait.</>,
      <><span className="big">+9</span> C&apos;est le vrai gain : 9 questions de plus trouvées sur 1 000. C&apos;est peu, et ça ne tient pas une fois le hasard pris en compte.</>,
      <>Le vrai gain, c&apos;est le coût. Reformuler chaque question donne le même résultat pour plus de deux fois plus de tokens.</>,
    ],
    dotsLabel: "1 000 points, un par question", found: "trouvée", rescued: "sauvée par SQE", lost: "perdue par SQE",
    cost: ["Recherche simple, sans reformuler", "Reformuler chaque question", "SQE, reformuler seulement les incertaines"],
    bar: (tokens: number, found: string) => `${tokens} tokens · ${found} trouvées`,
    summary: "Même qualité, 55 % de tokens en moins que tout reformuler.",
    found_: ["68,5 %", "69,2 %", "69,4 %"],
    back: "Retour", next: "Suivant", done: "Terminé",
    note: "Vrais résultats sur 4 000 questions de test, ramenés à 1 000. La position des points est mélangée. Tokens : l'unité que le modèle d'IA facture, par question, sur une exécution mesurée.",
  },
};

/** Which look a dot has at a given step of the story. */
function dotClass(c: Cat, step: number) {
  if (step === 0) return "";
  if (step === 1) return c === "both" ? "f" : "";
  if (c === "rescued") return "r";
  if (c === "lost") return "l";
  return step === 2 && c === "both" ? "f" : "";
}

const COST = [
  { tokens: 0, color: "var(--viz-dot-on)" },
  { tokens: 899, color: "var(--viz-blue)" },
  { tokens: 405, color: "var(--viz-green)" },
];

/** Figure 3: what SQE changed, told in five steps over 1,000 dots, ending on the cost comparison. */
export function DidItHelp({ lang }: { lang: Lang }) {
  const [step, setStep] = useState(0);
  const t = COPY[lang];
  const last = t.captions.length - 1;

  return (
    <>
      {step < last ? (
        <>
          <div className={`dots ${step >= 3 ? "focus" : ""}`} role="img" aria-label={t.dotsLabel}>
            {DOTS.map((c, i) => <i key={i} className={dotClass(c, step)} />)}
          </div>
          {step >= 1 && (
            <p className="legend">
              <span><i className="f" />{t.found}</span>
              {step >= 2 && <><span><i className="r" />{t.rescued}</span><span><i className="l" />{t.lost}</span></>}
            </p>
          )}
        </>
      ) : (
        <div className="bars">
          {COST.map((b, i) => (
            <div key={t.cost[i]}>
              <p className="lbl"><span>{t.cost[i]}</span><span>{t.bar(b.tokens, t.found_[i])}</span></p>
              <div className="track"><div style={{ width: `${Math.max(1, (b.tokens / 899) * 100)}%`, background: b.color }} /></div>
            </div>
          ))}
          <p>{t.summary}</p>
        </div>
      )}
      <p className="caption" aria-live="polite">{t.captions[step]}</p>
      <div className="nav">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>{t.back}</button>
        <button type="button" disabled={step === last} onClick={() => setStep(step + 1)}>{step === last ? t.done : t.next}</button>
      </div>
      <p className="note">{t.note}</p>
    </>
  );
}
