"use client";

import { useState } from "react";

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

const CAPTIONS: React.ReactNode[] = [
  <><span className="big">1,000</span> questions an agent asked its memory. One dot each.</>,
  <><strong>659</strong> were found with or without SQE. <strong>280</strong> were missed either way.</>,
  <>SQE <strong className="g">rescued 35</strong> that plain search missed, but <strong className="c">lost 26</strong> that plain search had found.</>,
  <><span className="big">+9</span> That is the real gain: 9 more questions answered out of 1,000. Small, and not solid once chance is accounted for.</>,
  <>The bigger win is cost. Rewriting every question gives the same result for more than twice the AI tokens.</>,
];

/** Which look a dot has at a given step of the story. */
function dotClass(c: Cat, step: number) {
  if (step === 0) return "";
  if (step === 1) return c === "both" ? "f" : "";
  if (c === "rescued") return "r";
  if (c === "lost") return "l";
  return step === 2 && c === "both" ? "f" : "";
}

const COST = [
  { label: "Plain search, no rewriting", tokens: 0, found: "68.5%", color: "var(--viz-dot-on)" },
  { label: "Rewrite every question", tokens: 899, found: "69.2%", color: "var(--viz-blue)" },
  { label: "SQE, rewrite only unsure ones", tokens: 405, found: "69.4%", color: "var(--viz-green)" },
];

/** Figure 3: what SQE changed, told in five steps over 1,000 dots, ending on the cost comparison. */
export function DidItHelp() {
  const [step, setStep] = useState(0);
  const last = CAPTIONS.length - 1;

  return (
    <>
      {step < last ? (
        <>
          <div className={`dots ${step >= 3 ? "focus" : ""}`} role="img" aria-label="1,000 dots, one per question">
            {DOTS.map((c, i) => <i key={i} className={dotClass(c, step)} />)}
          </div>
          {step >= 1 && (
            <p className="legend">
              <span><i className="f" />found</span>
              {step >= 2 && <><span><i className="r" />rescued by SQE</span><span><i className="l" />lost by SQE</span></>}
            </p>
          )}
        </>
      ) : (
        <div className="bars">
          {COST.map((b) => (
            <div key={b.label}>
              <p className="lbl"><span>{b.label}</span><span>{b.tokens} tokens · {b.found} found</span></p>
              <div className="track"><div style={{ width: `${Math.max(1, (b.tokens / 899) * 100)}%`, background: b.color }} /></div>
            </div>
          ))}
          <p>Same quality, 55% fewer tokens than rewriting everything.</p>
        </div>
      )}
      <p className="caption" aria-live="polite">{CAPTIONS[step]}</p>
      <div className="nav">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button type="button" disabled={step === last} onClick={() => setStep(step + 1)}>{step === last ? "Done" : "Next"}</button>
      </div>
      <p className="note">Real results from 4,000 test questions, scaled to 1,000. Dot positions are shuffled. Tokens: what the AI model is billed by, per question, in one measured run.</p>
    </>
  );
}
