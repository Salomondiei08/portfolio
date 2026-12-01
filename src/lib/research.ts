export const siteUrl = "https://salomon.reinvent-labs.com";
export const scholarProfile = "https://scholar.google.com/citations?user=bIQ_LpQAAAAJ&hl=en";

const sqeArxivId = "2611.40323";
const sqeArxivUrl = `https://arxiv.org/abs/${sqeArxivId}`;

export const sqePaper = {
  title: "When Does Query Expansion Help Agent Memory? A Multi-Seed Study of Selective Expansion and Gate Reliability",
  author: "Salomon Diei",
  affiliation: "School of Computer Science and Engineering, KOREATECH",
  year: "2026",
  arxivId: sqeArxivId,
  arxivUrl: sqeArxivUrl,
  path: "/research/sqe",
  pdfPath: "/research/sqe.pdf",
  summary:
    "Across 4,000 queries, selective query expansion achieved 69.4% Recall@5 while expanding 48% of queries. The token-measured rerun used 55% fewer LLM tokens than always-on expansion. The confidence gate showed no reliable gain over random selection at a similar budget.",
  abstract: [
    'Long-horizon software agents store execution traces and later retrieve them with natural-language questions, so the query and the memory are written in different "languages". LLM query expansion can bridge this gap, but it costs generation on every query. We study Selective Query-Side Expansion (SQE), which expands a query with hypothetical execution traces and paraphrases only when the top-1 dense retrieval score is low, then fuses all rankings with Reciprocal Rank Fusion. Across 8 resampled memory stores with rebuilt indices (4,000 queries over SWE-smith agent steps), SQE reaches 69.4% Recall@5 while expanding 48% of queries; in a token-measured rerun it uses 55% fewer LLM tokens than always-on expansion. The observed gain over dense retrieval is 0.9 Recall@5 points (95% CI [+0.1, +1.7], Holm-adjusted p=0.092). Recall@1 drops, and the fixed top-1 gate shows no reliable gain over random selection at a similar budget.',
    "In an oracle analysis, expansion helps only 5.3% of queries and hurts 4.2%, so a perfect gate for this policy gains at most 5.3 points. We release the memory stores, per-method summaries, and analysis scripts.",
  ],
  resources: [
    { label: "arXiv", href: sqeArxivUrl },
    { label: "Read the PDF", href: "/research/sqe.pdf" },
    { label: "Project website", href: "https://salomondiei08.github.io/sqe-experiment/" },
    { label: "Code and results", href: "https://github.com/Salomondiei08/sqe-experiment" },
    { label: "Hugging Face dataset", href: "https://huggingface.co/datasets/TheReinventGuy/sqe-experiment" },
  ],
};
