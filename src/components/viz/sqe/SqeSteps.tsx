"use client";

import { useState } from "react";
import type { Lang } from "../lang";

/** The gate in the paper: expand only when the best match scores below this similarity. */
const GATE = 0.65;

const SCORES = { clear: 0.82, vague: 0.49 } as const;
type Example = keyof typeof SCORES;

const COPY = {
  en: {
    questions: { clear: "How did I fix the failing login test?", vague: "What regular expression pattern was used to define the digit group variable?" },
    exampleLabel: "Example question", clear: "A clear question", vague: "A vague question",
    search: ["Search memory with the question", "The agent looks for the most similar memories."],
    check: "Check how sure the search is",
    best: (p: number) => <>Best match: <strong>{p}% similar</strong>. </>,
    below: "Below the 65% line, so it is unsure.", above: "Above the 65% line, so it is sure.",
    keep: ["Keep the first results", "No extra AI call, no extra cost."],
    ask: ["Ask the AI for other ways to say it", "Two rewordings, and two guesses of what the memory might look like."],
    probes: ["Which regex groups digits?", "Where is the digit pattern defined?"],
    merge: ["Search again and combine", "Each version searches the memory. Memories that keep coming up rise to the top. The extra questions are then thrown away, and the memory itself never changes. In the real run, plain search had missed the right memory; after the rewrites it came back in third place."],
    step: (n: number, of: number, title: string) => `Step ${n} of ${of}: ${title}`,
    back: "Back", next: "Next step", done: "Done",
    note: "The vague question and its 49% score are real; the clear question and the rewrites are examples. The 65% line and the steps are the real method.",
  },
  fr: {
    questions: { clear: "Comment j'ai corrigé le test de connexion qui échouait ?", vague: "Quelle expression régulière a servi à définir la variable du groupe de chiffres ?" },
    exampleLabel: "Question d'exemple", clear: "Une question claire", vague: "Une question floue",
    search: ["Chercher dans la mémoire avec la question", "L'agent cherche les mémoires les plus proches."],
    check: "Vérifier à quel point la recherche est sûre",
    best: (p: number) => <>Meilleur résultat : <strong>{p} % de similarité</strong>. </>,
    below: "Sous la ligne des 65 %, donc elle n'est pas sûre.", above: "Au-dessus de la ligne des 65 %, donc elle est sûre.",
    keep: ["Garder les premiers résultats", "Pas d'appel à l'IA en plus, pas de coût en plus."],
    ask: ["Demander à l'IA d'autres façons de le dire", "Deux reformulations, et deux idées de ce à quoi la mémoire pourrait ressembler."],
    probes: ["Quelle regex regroupe les chiffres ?", "Où est défini le motif des chiffres ?"],
    merge: ["Chercher à nouveau et combiner", "Chaque version cherche dans la mémoire. Les mémoires qui reviennent souvent montent en tête. Les questions en plus sont ensuite jetées, et la mémoire elle-même ne change jamais. Dans le vrai test, la recherche simple avait raté la bonne mémoire ; après les reformulations, elle revenait en troisième position."],
    step: (n: number, of: number, title: string) => `Étape ${n} sur ${of} : ${title}`,
    back: "Retour", next: "Étape suivante", done: "Terminé",
    note: "La question floue et son score de 49 % sont réels (posée en anglais dans l'expérience) ; la question claire et les reformulations sont des exemples. La ligne des 65 % et les étapes sont la vraie méthode.",
  },
};

interface Step { icon: string; title: string; body: React.ReactNode }

function stepsFor(score: number, t: (typeof COPY)["en"]): Step[] {
  const unsure = score < GATE;
  const first: Step[] = [
    { icon: "🔎", title: t.search[0], body: t.search[1] },
    {
      icon: "📏",
      title: t.check,
      body: (
        <>
          {t.best(Math.round(score * 100))}{unsure ? t.below : t.above}
          <span className="meter" aria-hidden="true"><i style={{ width: `${score * 100}%`, background: unsure ? "var(--viz-blue)" : "var(--viz-green)" }} /><u /></span>
        </>
      ),
    },
  ];
  if (!unsure) return [...first, { icon: "✅", title: t.keep[0], body: t.keep[1] }];
  return [
    ...first,
    {
      icon: "✍️",
      title: t.ask[0],
      body: (
        <>
          {t.ask[1]}
          <span className="probes">
            <span>&ldquo;{t.probes[0]}&rdquo;</span>
            <span>&ldquo;{t.probes[1]}&rdquo;</span>
            <span><code>grep &quot;re.compile&quot;</code></span>
            <span><code>NUMBER_RE = ...</code></span>
          </span>
        </>
      ),
    },
    { icon: "🔀", title: t.merge[0], body: t.merge[1] },
  ];
}

/** Figure 2: SQE step by step, for a question the search is sure about and one it is not. */
export function SqeSteps({ lang }: { lang: Lang }) {
  const [example, setExample] = useState<Example>("vague");
  const [step, setStep] = useState(0);
  const t = COPY[lang];
  const steps = stepsFor(SCORES[example], t);
  const pick = (e: Example) => { setExample(e); setStep(0); };

  return (
    <>
      <div className="seg" role="group" aria-label={t.exampleLabel}>
        <button type="button" aria-pressed={example === "clear"} onClick={() => pick("clear")}>{t.clear}</button>
        <button type="button" aria-pressed={example === "vague"} onClick={() => pick("vague")}>{t.vague}</button>
      </div>
      <div className="ask">
        <span className="who" aria-hidden="true">?</span>
        <p className="bubble">{t.questions[example]}</p>
      </div>
      <p className="sr-only" aria-live="polite">{t.step(step + 1, steps.length, steps[step].title)}</p>
      <ol className="flow">
        {steps.map((s, i) => (
          <li key={s.title} className={`${i <= step ? "on" : ""} ${i === step ? "now" : ""}`} aria-current={i === step ? "step" : undefined}>
            <span className="ic" aria-hidden="true">{s.icon}</span>
            <span><b>{s.title}</b><span>{s.body}</span></span>
          </li>
        ))}
      </ol>
      <div className="nav">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>{t.back}</button>
        <button type="button" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>{step === steps.length - 1 ? t.done : t.next}</button>
      </div>
      <p className="note">{t.note}</p>
    </>
  );
}
