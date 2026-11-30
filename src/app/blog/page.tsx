import { getAllPosts, primaryPosts } from "@/lib/markdown";
import { WritingList, type WritingItem } from "@/components/site/WritingList";
import { format } from "date-fns";

export const metadata = {
  title: "Writing | Salomon Diei",
  description: "Writing about AI research, autonomous agents, and building intelligent systems.",
  alternates: {
    canonical: "https://salomon.reinvent-labs.com/blog",
  },
};

/**
 * Writing index: one row per article (English preferred when it exists in both languages), newest first, filterable by category.
 */
export default function BlogPage() {
  const items: WritingItem[] = primaryPosts(getAllPosts("blog")).map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    date: p.date,
    dateLabel: format(new Date(p.date), "MMM yyyy"),
    category: p.category,
    lang: p.lang,
    bilingual: Boolean(p.translation),
  }));

  return (
    <>
      {/* Blog entity schema + breadcrumb */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Blog",
            "@id": "https://salomon.reinvent-labs.com/blog#blog",
            name: "AI, Agents & Engineering — Salomon Diei's Blog",
            description: "Writing about AI research, autonomous agents, and building intelligent systems.",
            url: "https://salomon.reinvent-labs.com/blog",
            author: { "@type": "Person", "@id": "https://salomon.reinvent-labs.com/#person", name: "Salomon Diei" },
            inLanguage: "en-US",
            isPartOf: { "@type": "WebSite", "@id": "https://salomon.reinvent-labs.com/#website" },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://salomon.reinvent-labs.com" },
              { "@type": "ListItem", position: 2, name: "Blog", item: "https://salomon.reinvent-labs.com/blog" },
            ],
          }),
        }}
      />
      <header className="page-head">
        <h1 className="reveal"><span className="ln"><span>Writing</span></span></h1>
        <p>Notes on AI agents, research and building things, in English and French.</p>
      </header>
      {items.length === 0 ? <p>No posts yet.</p> : <WritingList items={items} />}
    </>
  );
}
