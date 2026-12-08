import type { Metadata } from "next";
import Link from "next/link";
import { scholarProfile, siteUrl, sqePaper } from "@/lib/research";

const url = siteUrl + sqePaper.path;
const pdfUrl = siteUrl + sqePaper.pdfPath;
const description =
  "Salomon Diei’s 2026 SQE preprint evaluates selective query expansion and retrieval confidence gates for software-agent memory across 4,000 queries and eight memory stores.";

export const metadata: Metadata = {
  title: sqePaper.title,
  description,
  alternates: { canonical: url },
  openGraph: {
    type: "article",
    siteName: "Salomon Diei",
    title: sqePaper.title,
    description,
    url,
    authors: [siteUrl],
    images: [{ url: "/images/projects/sqe.png", alt: "Selective Query-Side Expansion for agent memory" }],
  },
  twitter: {
    card: "summary_large_image",
    title: sqePaper.title,
    description,
    images: ["/images/projects/sqe.png"],
  },
  other: {
    citation_title: sqePaper.title,
    citation_author: sqePaper.author,
    citation_publication_date: sqePaper.year,
    citation_pdf_url: pdfUrl,
  },
};

const paperSchema = {
  "@context": "https://schema.org",
  "@type": "ScholarlyArticle",
  "@id": `${url}#paper`,
  url,
  mainEntityOfPage: url,
  sameAs: sqePaper.arxivUrl,
  identifier: `arXiv:${sqePaper.arxivId}`,
  headline: sqePaper.title,
  description,
  abstract: sqePaper.abstract.join("\n\n"),
  author: {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: sqePaper.author,
    url: siteUrl,
    sameAs: scholarProfile,
  },
  inLanguage: "en",
  isAccessibleForFree: true,
  encoding: { "@type": "MediaObject", contentUrl: pdfUrl, encodingFormat: "application/pdf" },
  keywords: ["Agent memory", "Query expansion", "Information retrieval", "Software engineering agents"],
};

/** Public abstract, citation metadata, and research artifacts for the SQE preprint. */
export default function SqePaperPage() {
  return (
    <article className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(paperSchema) }} />
      <header className="page-head space-y-4">
        <Link href="/research" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
          All research
        </Link>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{sqePaper.title}</h1>
        <div className="space-y-1">
          <Link href="/" className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
            {sqePaper.author}
          </Link>
          <p>{sqePaper.affiliation}</p>
          <p>arXiv preprint, 2026. An earlier version was presented at NAFSIK 2026.</p>
        </div>
        <div className="pill-btns" aria-label="Paper resources">
          {sqePaper.resources.map(({ label, href }) => (
            <a key={href} href={href} className="pill-btn min-h-11">{label}</a>
          ))}
        </div>
      </header>

      <section className="space-y-3 border-t border-border pt-6" aria-labelledby="abstract">
        <h2 id="abstract" className="text-xl font-semibold">Abstract</h2>
        {sqePaper.abstract.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-muted-foreground">{paragraph}</p>
        ))}
      </section>

      <section className="space-y-3 border-t border-border pt-6" aria-labelledby="cite">
        <h2 id="cite" className="text-xl font-semibold">Citation</h2>
        <p className="leading-relaxed text-muted-foreground">
          Diei, S. ({sqePaper.year}). <cite>{sqePaper.title}</cite>.{" "}
          <a href={sqePaper.arxivUrl} className="underline underline-offset-4">arXiv:{sqePaper.arxivId}</a>.
        </p>
      </section>
    </article>
  );
}
