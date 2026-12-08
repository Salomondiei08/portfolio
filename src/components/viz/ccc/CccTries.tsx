"use client";

import { useState } from "react";
import type { Lang } from "../lang";

type State = "ok" | "fail" | "skip";

/** The five setups from the article, in the order I tried them, and how far each got. */
const TRIES: { tool: string; where: string; stages: State[] }[] = [
  { tool: "gcc", where: "macOS", stages: ["ok", "ok", "ok", "ok"] },
  { tool: "ccc-arm", where: "macOS", stages: ["fail", "skip", "skip", "skip"] },
  { tool: "ccc-arm", where: "Docker · ARM64 Linux", stages: ["ok", "ok", "fail", "skip"] },
  { tool: "ccc", where: "Docker · ARM64 Linux", stages: ["ok", "ok", "fail", "skip"] },
  { tool: "ccc-arm + gcc", where: "Docker · ARM64 Linux", stages: ["ok", "ok", "ok", "ok"] },
];

const COPY = {
  en: {
    pick: "Pick a setup",
    stages: ["Find headers", "Compile", "Link", "Run"],
    state: { ok: "passed", fail: "failed", skip: "not reached" },
    verdicts: [
      <><strong>Compiled and ran straight away.</strong> This was my check that the student project itself was fine.</>,
      <><strong>Stopped at the headers.</strong> No <code>stdio.h</code>, no <code>stdlib.h</code>. CCC expects Linux system headers, and macOS keeps its own in its SDK.</>,
      <><strong>Compiled, then failed to link.</strong> The headers were there in Linux, but the CCC linker could not resolve <code>printf</code>, <code>scanf</code> and <code>system</code>.</>,
      <><strong>Wrong binary.</strong> The default <code>ccc</code> targets x86-64. In an ARM64 container its object files are for the wrong architecture and refuse to link, with no warning.</>,
      <><strong>Built and ran.</strong> Compile the object files with <code>ccc-arm</code>, then link them with <code>gcc</code>.</>,
    ],
    note: "What happened in my own test, on one student project.",
  },
  fr: {
    pick: "Choisis une configuration",
    stages: ["Trouver les en-têtes", "Compiler", "Lier", "Lancer"],
    state: { ok: "réussi", fail: "échoué", skip: "pas atteint" },
    verdicts: [
      <><strong>Compilé et lancé du premier coup.</strong> C&apos;était ma vérification que le projet lui-même fonctionnait.</>,
      <><strong>Bloqué aux en-têtes.</strong> Pas de <code>stdio.h</code>, pas de <code>stdlib.h</code>. CCC attend les en-têtes système de Linux, et macOS range les siens dans son SDK.</>,
      <><strong>Compilé, puis échec à l&apos;édition de liens.</strong> Sous Linux les en-têtes étaient là, mais l&apos;éditeur de liens de CCC ne trouvait pas <code>printf</code>, <code>scanf</code> et <code>system</code>.</>,
      <><strong>Mauvais binaire.</strong> Le <code>ccc</code> par défaut vise x86-64. Dans un conteneur ARM64, ses fichiers objets sont pour la mauvaise architecture et refusent d&apos;être liés, sans avertissement.</>,
      <><strong>Compilé et lancé.</strong> Compiler les fichiers objets avec <code>ccc-arm</code>, puis les lier avec <code>gcc</code>.</>,
    ],
    note: "Ce qui s'est passé dans mon propre test, sur un projet d'étudiant.",
  },
};

/** Compiler figure 2: pick a setup and watch it run through the four stages until it stops. */
export function CccTries({ lang }: { lang: Lang }) {
  const [pick, setPick] = useState(1);
  const t = COPY[lang];
  const tri = TRIES[pick];
  return (
    <>
      <div className="setups" role="group" aria-label={t.pick}>
        {TRIES.map((x, i) => (
          <button key={i} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>
            <code>{x.tool}</code>
            <small>{x.where}</small>
          </button>
        ))}
      </div>
      {/* The key remounts the pipeline so the stages light up again for each setup. */}
      <ol className="pipe" key={pick}>
        {tri.stages.map((s, i) => (
          <li key={t.stages[i]} className={s} style={{ animationDelay: `${i * 0.28}s` }}>
            <span className="mark" aria-hidden="true">{s === "ok" ? "✓" : s === "fail" ? "✕" : "·"}</span>
            <span>{t.stages[i]}</span>
            <span className="sr-only">{t.state[s]}</span>
          </li>
        ))}
      </ol>
      <p className="verdict" aria-live="polite">{t.verdicts[pick]}</p>
      <p className="note">{t.note}</p>
    </>
  );
}
