"use client";

import { useState } from "react";
import type { Lang } from "../lang";

/**
 * A toy example with three words and two numbers per vector, small enough to follow by hand.
 * The vectors are made up; every number on screen is computed from them with the real formula.
 */
const Q = [[1, 0], [0.5, 1], [0, 1]];
const K = [[1, 0.2], [0.3, 1], [0.1, 1.2]];
const V = [[1, 0], [0, 1], [0.5, 0.5]];
const D = 2;

const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
const f2 = (n: number, lang: Lang) => n.toFixed(2).replace(".", lang === "fr" ? "," : ".");

const COPY = {
  en: {
    words: ["cats", "chase", "mice"],
    from: "Word asking", stepLabel: "Step",
    steps: ["1. Scores", "2. Scale", "3. Softmax", "4. Mix"],
    explain: [
      (w: string) => <>Take the query of <strong>{w}</strong> and the key of every word. Their dot product is a score: how well that word matches what <strong>{w}</strong> is looking for.</>,
      () => <>Divide each score by √d, the square root of the vector size (here √2 ≈ 1.41). With hundreds of dimensions, raw scores get large and the next step would put almost all the weight on one word.</>,
      () => <>Softmax turns the scores into weights that are positive and add up to 100%.</>,
      (w: string) => <>The new vector for <strong>{w}</strong> is a weighted mix of every word&apos;s value. This mix is what attention outputs.</>,
    ],
    score: "score", weight: "weight", value: "value", out: (w: string) => `New vector for “${w}”`,
    note: "Toy vectors with 2 numbers each, made up so the arithmetic is readable. Real models use 64 to 128 numbers per head, learned in training.",
  },
  fr: {
    words: ["chats", "chassent", "souris"],
    from: "Mot qui demande", stepLabel: "Étape",
    steps: ["1. Scores", "2. Échelle", "3. Softmax", "4. Mélange"],
    explain: [
      (w: string) => <>On prend la requête (query) de <strong>{w}</strong> et la clé (key) de chaque mot. Leur produit scalaire donne un score : à quel point ce mot correspond à ce que <strong>{w}</strong> cherche.</>,
      () => <>On divise chaque score par √d, la racine de la taille des vecteurs (ici √2 ≈ 1,41). Avec des centaines de dimensions, les scores bruts deviennent grands et l&apos;étape suivante mettrait presque tout le poids sur un seul mot.</>,
      () => <>Le softmax transforme les scores en poids positifs qui font 100 % au total.</>,
      (w: string) => <>Le nouveau vecteur de <strong>{w}</strong> est un mélange pondéré des valeurs (values) de tous les mots. Ce mélange, c&apos;est la sortie de l&apos;attention.</>,
    ],
    score: "score", weight: "poids", value: "valeur", out: (w: string) => `Nouveau vecteur de « ${w} »`,
    note: "Vecteurs jouets de 2 nombres, inventés pour que le calcul reste lisible. Les vrais modèles utilisent 64 à 128 nombres par tête, appris pendant l'entraînement.",
  },
};

/** Transformer figure 2: scaled dot-product attention for one word, computed live in four steps. */
export function AttentionMath({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [q, setQ] = useState(0);
  const [step, setStep] = useState(0);
  const raw = K.map((k) => dot(Q[q], k));
  const scaled = raw.map((s) => s / Math.sqrt(D));
  const e = scaled.map(Math.exp);
  const sum = e.reduce((a, b) => a + b, 0);
  const w = e.map((x) => x / sum);
  const out = [0, 1].map((d) => w.reduce((s, wi, i) => s + wi * V[i][d], 0));
  const cell = (i: number) => (step === 0 ? f2(raw[i], lang) : step === 1 ? f2(scaled[i], lang) : `${Math.round(w[i] * 100)}${lang === "fr" ? " %" : "%"}`);

  return (
    <>
      <div className="seg" role="group" aria-label={t.from}>
        {t.words.map((word, i) => (
          <button key={word} type="button" aria-pressed={q === i} onClick={() => setQ(i)}>{word}</button>
        ))}
      </div>
      <div className="seg steps" role="group" aria-label={t.stepLabel}>
        {t.steps.map((s, i) => (
          <button key={s} type="button" aria-pressed={step === i} onClick={() => setStep(i)}>{s}</button>
        ))}
      </div>
      <table className="calc">
        <thead>
          <tr><th scope="col" /><th scope="col">{step < 2 ? t.score : t.weight}</th>{step === 3 && <th scope="col">{t.value}</th>}</tr>
        </thead>
        <tbody>
          {t.words.map((word, i) => (
            <tr key={word}>
              <th scope="row">{word}</th>
              <td>
                {step >= 2 && <span className="wbar" style={{ width: `${w[i] * 100}%` }} aria-hidden="true" />}
                <span className="num">{cell(i)}</span>
              </td>
              {step === 3 && <td><code>[{f2(V[i][0], lang)}; {f2(V[i][1], lang)}]</code></td>}
            </tr>
          ))}
        </tbody>
      </table>
      {step === 3 && (
        <p className="lbl out"><span>{t.out(t.words[q])}</span><code>[{f2(out[0], lang)}; {f2(out[1], lang)}]</code></p>
      )}
      <p className="verdict" aria-live="polite">{t.explain[step](t.words[q])}</p>
      <p className="note">{t.note}</p>
    </>
  );
}
