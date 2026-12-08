"use client";

import { useState } from "react";
import type { Lang } from "../lang";

type Head = "order" | "meaning";

/**
 * Two attention patterns researchers often find in trained models: one head that looks at the previous word, and one
 * that links words by meaning. Drawn by hand on one sentence to show the idea, not read from a trained model.
 */
const COPY = {
  en: {
    words: ["The", "robot", "picked", "up", "the", "ball", "because", "it", "was", "light"],
    // For each word, the word the "meaning" head links it to (itself when there is no clear link).
    meaning: [0, 1, 1, 2, 5, 2, 6, 5, 7, 5],
    heads: { order: "Head 1: word order", meaning: "Head 2: meaning" },
    pick: "Attention head",
    text: {
      order: <>This head always looks one word back. It keeps track of order: which word came just before.</>,
      meaning: <>This head links words that belong together: <strong>picked</strong> to <strong>robot</strong> (who picked), <strong>it</strong> and <strong>light</strong> to <strong>ball</strong> (what was light).</>,
    },
    both: "Each head reads the same sentence and pulls out something different. The model joins what all its heads found.",
    note: "Patterns drawn by hand to show the idea. Heads like these have been found in trained models, but a real head is rarely this clean.",
    figure: "Lines from each word on the left to the word it attends to on the right.",
  },
  fr: {
    words: ["Le", "robot", "a", "ramassé", "la", "balle", "parce", "qu'elle", "était", "légère"],
    meaning: [0, 1, 3, 1, 5, 3, 6, 5, 7, 5],
    heads: { order: "Tête 1 : l'ordre", meaning: "Tête 2 : le sens" },
    pick: "Tête d'attention",
    text: {
      order: <>Cette tête regarde toujours un mot en arrière. Elle garde la trace de l&apos;ordre : quel mot venait juste avant.</>,
      meaning: <>Cette tête relie les mots qui vont ensemble : <strong>ramassé</strong> à <strong>robot</strong> (qui a ramassé), <strong>qu&apos;elle</strong> et <strong>légère</strong> à <strong>balle</strong> (qu&apos;est-ce qui est léger).</>,
    },
    both: "Chaque tête lit la même phrase et en tire autre chose. Le modèle combine ce que toutes ses têtes ont trouvé.",
    note: "Motifs dessinés à la main pour montrer l'idée. On trouve des têtes de ce genre dans les modèles entraînés, mais une vraie tête est rarement aussi nette.",
    figure: "Des lignes vont de chaque mot à gauche vers le mot qu'il regarde à droite.",
  },
};

const ROW = 30, TOP = 18, LX = 96, RX = 224;

/** Transformer figure 3: two heads attending over the same sentence, drawn as lines between two columns of words. */
export function AttentionHeads({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [head, setHead] = useState<Head>("order");
  const n = t.words.length;
  const target = (i: number) => (head === "order" ? Math.max(0, i - 1) : t.meaning[i]);
  const y = (i: number) => TOP + i * ROW;

  return (
    <>
      <div className="seg" role="group" aria-label={t.pick}>
        {(["order", "meaning"] as const).map((h) => (
          <button key={h} type="button" aria-pressed={head === h} onClick={() => setHead(h)}>{t.heads[h]}</button>
        ))}
      </div>
      <svg className={`heads ${head}`} viewBox={`0 0 320 ${TOP * 2 + (n - 1) * ROW}`} role="img" aria-label={t.figure}>
        {t.words.map((_, i) => {
          const j = target(i);
          const strong = head === "meaning" && j !== i;
          return <path key={`${head}-${i}`} d={`M ${LX + 6} ${y(i)} C ${(LX + RX) / 2} ${y(i)}, ${(LX + RX) / 2} ${y(j)}, ${RX - 6} ${y(j)}`} className={strong ? "link strong" : "link"} style={{ animationDelay: `${i * 0.05}s` }} />;
        })}
        {t.words.map((word, i) => (
          <g key={word + i}>
            <text x={LX} y={y(i) + 5} textAnchor="end">{word}</text>
            <text x={RX} y={y(i) + 5}>{word}</text>
          </g>
        ))}
      </svg>
      <p className="verdict" aria-live="polite">{t.text[head]} {t.both}</p>
      <p className="note">{t.note}</p>
    </>
  );
}
