import Link from "next/link";
import { getAllPosts } from "@/lib/markdown";
import { format } from "date-fns";

export const metadata = {
  title: "Writing | Salomon Diei",
  description: "Writing about AI research, autonomous agents, and building intelligent systems.",
  alternates: {
    canonical: "https://salomon.reinvent-labs.com/blog",
  },
};

/**
 * Writing index: one row per post, newest first.
 */
export default function BlogPage() {
  const posts = getAllPosts("blog");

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
      {posts.length === 0 ? (
        <p>No posts yet.</p>
      ) : (
        <section>
          {posts.map((post) => (
            <Link key={post.slug} className="post-row rv" href={`/blog/${post.slug}`}>
              <time dateTime={post.date}>{format(new Date(post.date), "MMM yyyy")}</time>
              <div>
                <h3>{post.title}</h3>
                {post.description && <p>{post.description}</p>}
              </div>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
