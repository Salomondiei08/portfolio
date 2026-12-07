import { SearchTwoWays } from "./sqe/SearchTwoWays";
import { SqeSteps } from "./sqe/SqeSteps";
import { DidItHelp } from "./sqe/DidItHelp";
import { BeTheGate } from "./sqe/BeTheGate";

/** Interactive figures an article can place with `{{figure:name}}` on its own line. */
const FIGURES: Record<string, { label: string; Component: () => React.JSX.Element }> = {
  "sqe-search": { label: "Two ways to search a memory", Component: SearchTwoWays },
  "sqe-steps": { label: "What SQE does, step by step", Component: SqeSteps },
  "sqe-result": { label: "What SQE changed over 1,000 questions", Component: DidItHelp },
  "sqe-gate": { label: "Pick which searches to rewrite", Component: BeTheGate },
};

/** Renders a named article figure in the dark tile. Unknown names render nothing rather than breaking the article. */
export function ArticleFigure({ name }: { name: string }) {
  const figure = FIGURES[name];
  if (!figure) return null;
  const { label, Component } = figure;
  return (
    <figure className="viz" aria-label={label}>
      <Component />
    </figure>
  );
}
