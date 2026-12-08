"use client";

import { useEffect, useState } from "react";
import { num, type Lang } from "../lang";
import { useInView } from "../useInView";

/** Figures from Anthropic's post on building CCC with agent teams. */
const STATS = [
  { value: 16, prefix: "", suffix: "" },
  { value: 2, prefix: "", suffix: "" },
  { value: 100000, prefix: "", suffix: "" },
  { value: 20000, prefix: "$", suffix: "" },
  { value: 99, prefix: "", suffix: "%" },
];

const COPY = {
  en: {
    labels: ["Claude instances working in parallel", "weeks of work", "lines of Rust", "in API credits", "of the GCC torture test suite passed"],
    builds: "Projects it compiles, according to Anthropic",
    note: "Numbers from Anthropic's engineering post. The figure counts up when it scrolls into view.",
  },
  fr: {
    labels: ["instances de Claude en parallèle", "semaines de travail", "lignes de Rust", "de crédits d'API", "de la suite de tests « torture » de GCC réussie"],
    builds: "Projets qu'il compile, selon Anthropic",
    note: "Chiffres tirés de l'article technique d'Anthropic. Les compteurs démarrent quand la figure apparaît à l'écran.",
  },
};
const BUILDS = ["Linux kernel", "PostgreSQL", "SQLite", "Redis", "FFmpeg", "QEMU", "Doom"];

/** Counts from 0 to `to` over about a second once `run` is true. */
function useCount(to: number, run: boolean) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 1100);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run]);
  return run ? v : 0;
}

function Stat({ value, prefix, suffix, label, run, lang }: (typeof STATS)[number] & { label: string; run: boolean; lang: Lang }) {
  const v = useCount(value, run);
  return (
    <li>
      {/* French puts units after the number with a space: 20 000 $, 99 %. */}
      <span className="big">{lang === "fr" ? `${num(v, lang)}${prefix || suffix ? ` ${prefix}${suffix}` : ""}` : `${prefix}${num(v, lang)}${suffix}`}</span>
      <span>{label}</span>
    </li>
  );
}

/** Compiler figure 1: how CCC was built, in five numbers, and what it can compile. */
export function CccNumbers({ lang }: { lang: Lang }) {
  const [ref, seen] = useInView<HTMLUListElement>();
  const t = COPY[lang];
  return (
    <>
      <ul className="stats" ref={ref}>
        {STATS.map((s, i) => <Stat key={t.labels[i]} {...s} label={t.labels[i]} run={seen} lang={lang} />)}
      </ul>
      <p className="lbl">{t.builds}</p>
      <ul className={`chips ${seen ? "in" : ""}`}>
        {BUILDS.map((b, i) => <li key={b} style={{ transitionDelay: `${0.9 + i * 0.08}s` }}>{b}</li>)}
      </ul>
      <p className="note">{t.note}</p>
    </>
  );
}
