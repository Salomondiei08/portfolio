"use client";

import { useState } from "react";
import type { Lang } from "../lang";

type Ending = "tired" | "wide";

/**
 * The classic example from Google's 2017 transformer post: what does "it" refer to? The words are real, the weights are
 * hand-set to show the idea (one strong link, the rest spread out), not read from a trained model.
 */
const COPY = {
  en: {
    words: { tired: ["The", "animal", "didn't", "cross", "the", "street", "because", "it", "was", "too", "tired"], wide: ["The", "animal", "didn't", "cross", "the", "street", "because", "it", "was", "too", "wide"] },
    noun: { tired: 1, wide: 5 }, pronoun: 7,
    ending: "Last word", endings: { tired: "…too tired", wide: "…too wide" },
    pick: "Tap a word to see what it looks at",
    looking: (w: string) => <>Attention from <strong>&ldquo;{w}&rdquo;</strong>. The darker a word, the more of it gets mixed into &ldquo;{w}&rdquo;.</>,
    hint: {
      tired: <>Animals get tired, streets do not, so &ldquo;it&rdquo; puts most of its attention on <strong>animal</strong>. Switch the last word to &ldquo;wide&rdquo; and watch it move.</>,
      wide: <>Streets are wide, animals are not, so &ldquo;it&rdquo; now looks at <strong>street</strong>. One word at the end of the sentence changed what a word in the middle means.</>,
    },
    other: "Each word does this at the same time. Tap another one.",
    note: "Weights are illustrative, set by hand to show the idea. A trained model spreads this over many heads and layers.",
  },
  fr: {
    words: { tired: ["L'animal", "n'a", "pas", "traversé", "la", "rue", "parce", "qu'il", "était", "trop", "fatigué"], wide: ["L'animal", "n'a", "pas", "traversé", "la", "rue", "parce", "qu'elle", "était", "trop", "large"] },
    noun: { tired: 0, wide: 5 }, pronoun: 7,
    ending: "Dernier mot", endings: { tired: "…trop fatigué", wide: "…trop large" },
    pick: "Appuie sur un mot pour voir ce qu'il regarde",
    looking: (w: string) => <>Attention de <strong>&ldquo;{w}&rdquo;</strong>. Plus un mot est foncé, plus il est mélangé dans &ldquo;{w}&rdquo;.</>,
    hint: {
      tired: <>Un animal peut être fatigué, pas une rue, donc &ldquo;qu&apos;il&rdquo; met la plupart de son attention sur <strong>animal</strong>. Change le dernier mot en &ldquo;large&rdquo; pour voir l&apos;attention bouger.</>,
      wide: <>Une rue peut être large, pas un animal, donc le pronom regarde maintenant <strong>rue</strong>. En français, &ldquo;il&rdquo; devient &ldquo;elle&rdquo; et la grammaire aide aussi ; en anglais, &ldquo;it&rdquo; ne change pas et seul le sens tranche.</>,
    },
    other: "Chaque mot fait ça en même temps. Appuie sur un autre.",
    note: "Poids illustratifs, choisis à la main pour montrer l'idée. Un modèle entraîné répartit ça sur plusieurs têtes et plusieurs couches.",
  },
};

/** Hand-set attention from word q: a little on itself and its neighbours, a strong link where the meaning needs one. */
function weights(n: number, q: number, links: Record<number, number>) {
  const raw = Array.from({ length: n }, (_, k): number => (k === q ? 1 : Math.abs(k - q) === 1 ? 0.7 : 0.25));
  if (links[q] !== undefined) raw[links[q]] = 6;
  const s = raw.reduce((a, b) => a + b, 0);
  return raw.map((r) => r / s);
}

/** Transformer figure 1: pick a word and see how much it attends to every other word. */
export function AttentionExplorer({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [ending, setEnding] = useState<Ending>("tired");
  const [q, setQ] = useState(t.pronoun);
  const words = t.words[ending];
  const last = words.length - 1;
  // "it" and the last word point at the noun the sentence makes them about; the verb "cross" points at its subject, the animal.
  const links = { [t.pronoun]: t.noun[ending], [last]: t.noun[ending], [3]: t.noun.tired };
  const w = weights(words.length, q, links);
  const max = Math.max(...w.filter((_, i) => i !== q));

  return (
    <>
      <div className="seg" role="group" aria-label={t.ending}>
        {(["tired", "wide"] as const).map((e) => (
          <button key={e} type="button" aria-pressed={ending === e} onClick={() => setEnding(e)}>{t.endings[e]}</button>
        ))}
      </div>
      <p className="lbl">{t.pick}</p>
      <div className="words" role="group" aria-label={t.pick}>
        {words.map((word, i) => (
          <button
            key={`${word}-${i}`}
            type="button"
            aria-pressed={q === i}
            onClick={() => setQ(i)}
            style={{ "--w": i === q ? 0 : w[i] / max } as React.CSSProperties}
          >
            {word}
            {i !== q && <small>{Math.round(w[i] * 100)}%</small>}
          </button>
        ))}
      </div>
      <p className="verdict" aria-live="polite">
        {t.looking(words[q])} {q === t.pronoun ? t.hint[ending] : t.other}
      </p>
      <p className="note">{t.note}</p>
    </>
  );
}
