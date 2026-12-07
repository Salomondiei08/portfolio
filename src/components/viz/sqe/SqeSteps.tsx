"use client";

import { useState } from "react";

/** The gate in the paper: expand only when the best match scores below this similarity. */
const GATE = 0.65;

const EXAMPLES = {
  clear: { question: "How did I fix the failing login test?", score: 0.82 },
  vague: { question: "What regular expression pattern was used to define the digit group variable?", score: 0.49 },
} as const;
type Example = keyof typeof EXAMPLES;

interface Step { icon: string; title: string; body: React.ReactNode }

function stepsFor(score: number): Step[] {
  const unsure = score < GATE;
  const first: Step[] = [
    { icon: "🔎", title: "Search memory with the question", body: "The agent looks for the most similar memories." },
    {
      icon: "📏",
      title: "Check how sure the search is",
      body: (
        <>
          Best match: <strong>{Math.round(score * 100)}% similar</strong>. {unsure ? "Below the 65% line, so it is unsure." : "Above the 65% line, so it is sure."}
          <span className="meter" aria-hidden="true"><i style={{ width: `${score * 100}%`, background: unsure ? "var(--viz-blue)" : "var(--viz-green)" }} /><u /></span>
        </>
      ),
    },
  ];
  if (!unsure) return [...first, { icon: "✅", title: "Keep the first results", body: "No extra AI call, no extra cost." }];
  return [
    ...first,
    {
      icon: "✍️",
      title: "Ask the AI for other ways to say it",
      body: (
        <>
          Two rewordings, and two guesses of what the memory might look like.
          <span className="probes">
            <span>&ldquo;Which regex groups digits?&rdquo;</span>
            <span>&ldquo;Where is the digit pattern defined?&rdquo;</span>
            <span><code>grep &quot;re.compile&quot;</code></span>
            <span><code>NUMBER_RE = ...</code></span>
          </span>
        </>
      ),
    },
    { icon: "🔀", title: "Search again and combine", body: "Each version searches the memory. Memories that keep coming up rise to the top. The extra questions are then thrown away, and the memory itself never changes. In the real run, plain search had missed the right memory; after the rewrites it came back in third place." },
  ];
}

/** Figure 2: SQE step by step, for a question the search is sure about and one it is not. */
export function SqeSteps() {
  const [example, setExample] = useState<Example>("vague");
  const [step, setStep] = useState(0);
  const { question, score } = EXAMPLES[example];
  const steps = stepsFor(score);
  const pick = (e: Example) => { setExample(e); setStep(0); };

  return (
    <>
      <div className="seg" role="group" aria-label="Example question">
        <button type="button" aria-pressed={example === "clear"} onClick={() => pick("clear")}>A clear question</button>
        <button type="button" aria-pressed={example === "vague"} onClick={() => pick("vague")}>A vague question</button>
      </div>
      <div className="ask">
        <span className="who" aria-hidden="true">?</span>
        <p className="bubble">{question}</p>
      </div>
      <p className="sr-only" aria-live="polite">Step {step + 1} of {steps.length}: {steps[step].title}</p>
      <ol className="flow">
        {steps.map((s, i) => (
          <li key={s.title} className={`${i <= step ? "on" : ""} ${i === step ? "now" : ""}`} aria-current={i === step ? "step" : undefined}>
            <span className="ic" aria-hidden="true">{s.icon}</span>
            <span><b>{s.title}</b><span>{s.body}</span></span>
          </li>
        ))}
      </ol>
      <div className="nav">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
        <button type="button" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>{step === steps.length - 1 ? "Done" : "Next step"}</button>
      </div>
      <p className="note">The vague question and its 49% score are real; the clear question and the rewrites are examples. The 65% line and the steps are the real method.</p>
    </>
  );
}
