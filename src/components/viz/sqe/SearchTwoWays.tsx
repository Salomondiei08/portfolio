"use client";

import { useState } from "react";
import type { Lang } from "../lang";

/**
 * A small, simplified memory built around a real case from the experiment (seed 42, q_0168): meaning search
 * ranked the right step first, word search did not have it in its top 10. The other three cards are invented.
 * The memories stay in English in both languages, as in the experiment; the French question highlights its own words.
 */
const COPY = {
  en: {
    question: "What happened in the test that checks an empty module name?",
    matched: ["test", "module", "name", "empty"],
    titles: ["Ran the test for an empty module name", "Renamed a module in the setup file", "Checked what happened to a user record", "Read the logging config"],
    picked: "picked",
    method: "Search method",
    words: "Match the words",
    meaning: "Match the meaning",
    idle: "The right memory is the first one. Which search finds it? Tap a button.",
    wrong: (
      <>
        <strong>Wrong memory.</strong> Word matching grabs the note that shares &ldquo;module&rdquo;, &ldquo;name&rdquo; and &ldquo;test&rdquo;. The right memory says <code>empty_modname</code>, one long word that the question never uses.
      </>
    ),
    right: (
      <>
        <strong>Right memory.</strong> Meaning search understands that &ldquo;empty module name&rdquo; and <code>empty_modname</code> are about the same thing. In my tests it found the right memory in its top five 69 times out of 100, against 30 for word matching.
      </>
    ),
    note: "Simplified from a real search in the experiment: meaning search ranked this memory first, word matching did not have it in its top 10. The real memory holds 5,000 steps.",
  },
  fr: {
    question: "Que s'est-il passé dans le test qui vérifie un nom de module vide (empty module name) ?",
    matched: ["test", "module", "name", "empty"],
    titles: ["A lancé le test pour un nom de module vide", "A renommé un module dans le fichier setup", "A vérifié ce qui est arrivé à un utilisateur", "A lu la config des logs"],
    picked: "choisi",
    method: "Méthode de recherche",
    words: "Chercher les mots",
    meaning: "Chercher le sens",
    idle: "La bonne mémoire est la première. Quelle recherche la trouve ? Appuie sur un bouton.",
    wrong: (
      <>
        <strong>Mauvaise mémoire.</strong> La recherche par mots prend la note qui partage &ldquo;module&rdquo;, &ldquo;name&rdquo; et &ldquo;test&rdquo;. La bonne mémoire dit <code>empty_modname</code>, un seul long mot que la question n&apos;utilise jamais.
      </>
    ),
    right: (
      <>
        <strong>Bonne mémoire.</strong> La recherche par sens comprend que &ldquo;empty module name&rdquo; et <code>empty_modname</code> parlent de la même chose. Dans mes tests, elle trouvait la bonne mémoire dans ses cinq premiers résultats 69 fois sur 100, contre 30 pour la recherche par mots.
      </>
    ),
    note: "Simplifié à partir d'une vraie recherche de l'expérience : la recherche par sens classait cette mémoire en premier, la recherche par mots ne l'avait pas dans son top 10. La vraie mémoire contient 5 000 étapes.",
  },
};

const MEMORIES = [
  { code: "test_raises_exception_for_empty_modname PASSED", words: [] as string[] },
  { code: "module name: test-helpers", words: ["module", "name", "test"] },
  { code: "User.objects.get(name=\"\")  # empty", words: ["name", "empty"] },
  { code: "logging.basicConfig(level=INFO)", words: [] },
];
const PICK = { words: 1, meaning: 0 } as const;
type Mode = keyof typeof PICK;

/** Wraps the words a keyword search would match, so readers see why the wrong card wins. */
function highlight(text: string, words: readonly string[]) {
  if (!words.length) return text;
  const parts = text.split(new RegExp(`(${words.join("|")})`, "i"));
  return parts.map((part, i) => (words.some((w) => w.toLowerCase() === part.toLowerCase()) ? <mark key={i}>{part}</mark> : part));
}

/** Figure 1: the same question searched by matching words and by matching meaning. */
export function SearchTwoWays({ lang }: { lang: Lang }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const t = COPY[lang];

  return (
    <>
      <div className="ask">
        <span className="who" aria-hidden="true">?</span>
        <p className="bubble">{mode === "words" ? highlight(t.question, t.matched) : t.question}</p>
      </div>
      <ul className="mems">
        {MEMORIES.map((m, i) => {
          const picked = mode !== null && PICK[mode] === i;
          return (
            <li key={m.code} className={`${picked ? "pick" : ""} ${mode && !picked ? "dim" : ""}`}>
              {picked && <span className="badge">{t.picked}</span>}
              <b>{t.titles[i]}</b>
              <code>{mode === "words" ? highlight(m.code, m.words) : m.code}</code>
            </li>
          );
        })}
      </ul>
      <div className="seg" role="group" aria-label={t.method}>
        <button type="button" aria-pressed={mode === "words"} onClick={() => setMode("words")}>{t.words}</button>
        <button type="button" aria-pressed={mode === "meaning"} onClick={() => setMode("meaning")}>{t.meaning}</button>
      </div>
      <p className="verdict" aria-live="polite">
        {mode === null && t.idle}
        {mode === "words" && t.wrong}
        {mode === "meaning" && t.right}
      </p>
      <p className="note">{t.note}</p>
    </>
  );
}
