"use client";

import { useState } from "react";
import type { Lang } from "../lang";

const POSITIONS = 24;
const DIMS = 32;

/** The sinusoidal encoding from "Attention Is All You Need": sin on even dimensions, cos on odd ones. */
const pe = (pos: number, i: number) => {
  const angle = pos / Math.pow(10000, (2 * Math.floor(i / 2)) / DIMS);
  return i % 2 === 0 ? Math.sin(angle) : Math.cos(angle);
};
const GRID = Array.from({ length: POSITIONS }, (_, p) => Array.from({ length: DIMS }, (_, i) => pe(p, i)));
const cos = (a: number[], b: number[]) => {
  const d = a.reduce((s, x, i) => s + x * b[i], 0);
  return d / (Math.hypot(...a) * Math.hypot(...b));
};

const COPY = {
  en: {
    slider: "Position in the sentence",
    pos: (p: number) => <>Word number <strong>{p}</strong>. Its row of {DIMS} numbers is added to the word&apos;s embedding.</>,
    read: "Each row is one position, each column one dimension. Blue is positive, red is negative. Columns on the left wave fast, columns on the right wave slowly, so every position gets a different pattern.",
    near: (a: string, b: string) => <>Similarity with the neighbouring position: <strong>{a}</strong>. With a position 10 words away: <strong>{b}</strong>. Nearby positions look alike, and these numbers stay the same wherever you move the slider: they depend only on the distance between two words, which helps the model learn how far apart words are.</>,
    note: `Computed live with the formula from the 2017 paper, for ${POSITIONS} positions and ${DIMS} dimensions (the paper used 512).`,
    grid: "Heat map of the positional encoding values",
  },
  fr: {
    slider: "Position dans la phrase",
    pos: (p: number) => <>Mot numéro <strong>{p}</strong>. Sa ligne de {DIMS} nombres est ajoutée au plongement (embedding) du mot.</>,
    read: "Chaque ligne est une position, chaque colonne une dimension. Bleu pour positif, rouge pour négatif. Les colonnes de gauche ondulent vite, celles de droite lentement, donc chaque position a un motif différent.",
    near: (a: string, b: string) => <>Similarité avec la position voisine : <strong>{a}</strong>. Avec une position à 10 mots : <strong>{b}</strong>. Des positions proches se ressemblent, et ces nombres restent les mêmes où que tu mettes le curseur : ils ne dépendent que de la distance entre deux mots, ce qui aide le modèle à apprendre l'écart entre les mots.</>,
    note: `Calculé en direct avec la formule de l'article de 2017, pour ${POSITIONS} positions et ${DIMS} dimensions (l'article en utilisait 512).`,
    grid: "Carte de chaleur des valeurs de l'encodage de position",
  },
};

/** Transformer figure 4: the sinusoidal positional encoding as a heat map, with one position picked by a slider. */
export function PositionWaves({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [p, setP] = useState(5);
  const fmt = (n: number) => n.toFixed(2).replace(".", lang === "fr" ? "," : ".");
  const next = fmt(cos(GRID[p], GRID[p < POSITIONS - 1 ? p + 1 : p - 1]));
  const far = fmt(cos(GRID[p], GRID[p + 10 < POSITIONS ? p + 10 : p - 10]));

  return (
    <>
      <div className="pe" role="img" aria-label={t.grid}>
        {GRID.map((row, r) => (
          <div key={r} className={r === p ? "row on" : "row"}>
            {row.map((v, c) => <i key={c} style={{ background: v >= 0 ? `rgba(var(--pe-pos), ${v})` : `rgba(var(--pe-neg), ${-v})` }} />)}
          </div>
        ))}
      </div>
      <label className="range">
        <span>{t.slider}: {p}</span>
        <input type="range" min={0} max={POSITIONS - 1} value={p} onChange={(e) => setP(Number(e.target.value))} />
      </label>
      <p className="verdict" aria-live="polite">{t.pos(p)} {t.near(next, far)}</p>
      <p>{t.read}</p>
      <p className="note">{t.note}</p>
    </>
  );
}
