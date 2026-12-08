import { SearchTwoWays } from "./sqe/SearchTwoWays";
import { SqeSteps } from "./sqe/SqeSteps";
import { DidItHelp } from "./sqe/DidItHelp";
import { BeTheGate } from "./sqe/BeTheGate";
import { CccNumbers } from "./ccc/CccNumbers";
import { CccTries } from "./ccc/CccTries";
import { AttentionExplorer } from "./transformer/AttentionExplorer";
import { AttentionMath } from "./transformer/AttentionMath";
import { AttentionHeads } from "./transformer/AttentionHeads";
import { PositionWaves } from "./transformer/PositionWaves";
import type { Lang } from "./lang";

/** Interactive figures an article can place with `{{figure:name}}` on its own line. */
const FIGURES: Record<string, { label: Record<Lang, string>; Component: (props: { lang: Lang }) => React.JSX.Element }> = {
  "sqe-search": { label: { en: "Two ways to search a memory", fr: "Deux façons de chercher dans une mémoire" }, Component: SearchTwoWays },
  "sqe-steps": { label: { en: "What SQE does, step by step", fr: "Ce que fait SQE, étape par étape" }, Component: SqeSteps },
  "sqe-result": { label: { en: "What SQE changed over 1,000 questions", fr: "Ce que SQE a changé sur 1 000 questions" }, Component: DidItHelp },
  "sqe-gate": { label: { en: "Pick which searches to rewrite", fr: "Choisis les recherches à reformuler" }, Component: BeTheGate },
  "ccc-numbers": { label: { en: "How Claude's C Compiler was built", fr: "Comment le compilateur C de Claude a été construit" }, Component: CccNumbers },
  "ccc-tries": { label: { en: "Each setup I tried and where it stopped", fr: "Chaque configuration testée et où elle s'arrête" }, Component: CccTries },
  "attn-explorer": { label: { en: "Which words each word looks at", fr: "Les mots que regarde chaque mot" }, Component: AttentionExplorer },
  "attn-math": { label: { en: "Attention computed step by step", fr: "L'attention calculée étape par étape" }, Component: AttentionMath },
  "attn-heads": { label: { en: "Two attention heads on the same sentence", fr: "Deux têtes d'attention sur la même phrase" }, Component: AttentionHeads },
  "attn-position": { label: { en: "Positional encodings", fr: "Les encodages de position" }, Component: PositionWaves },
};

/** Renders a named article figure in the article's language. Unknown names render nothing rather than breaking the article. */
export function ArticleFigure({ name, lang = "en" }: { name: string; lang?: Lang }) {
  const figure = FIGURES[name];
  if (!figure) return null;
  const { label, Component } = figure;
  return (
    <figure className="viz" aria-label={label[lang]}>
      <Component lang={lang} />
    </figure>
  );
}
