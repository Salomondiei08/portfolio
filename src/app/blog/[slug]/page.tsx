import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getAllPostSlugs, getPostBySlug, getAllPosts, primaryPosts, type PostMeta } from "@/lib/markdown";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { PostScene, type SceneName } from "@/components/site/PostScene";
import { ArticleFigure } from "@/components/viz/ArticleFigure";
import { BlogNewsletterWidget } from "@/components/portfolio/BlogNewsletterWidget";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Interface words of an article page, in the article's own language. */
const UI = {
  en: { date: "MMMM d, yyyy", read: "min read", switchTo: "Lire en français", other: "fr", locale: "en-US" },
  fr: { date: "d MMMM yyyy", read: "min de lecture", switchTo: "Read in English", other: "en", locale: "fr-FR" },
} as const;

const formatDate = (post: PostMeta) => format(new Date(post.date), UI[post.lang].date, post.lang === "fr" ? { locale: fr } : undefined);

export async function generateStaticParams() {
  const slugs = getAllPostSlugs("blog");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug("blog", slug);
  const baseUrl = "https://salomon.reinvent-labs.com";

  if (!post) {
    return { title: "Post Not Found" };
  }

  // Share card generated per article by src/app/og/[slug]/route.tsx.
  const ogImage = `${baseUrl}/og/${slug}`;

  return {
    title: `${post.title} | Salomon Diei`,
    description: post.description,
    alternates: {
      canonical: `${baseUrl}/blog/${slug}`,
      ...(post.translation
        ? { languages: { [post.lang]: `${baseUrl}/blog/${slug}`, [UI[post.lang].other]: `${baseUrl}/blog/${post.translation}` } }
        : {}),
    },
    // Drafts stay reachable by direct link for review, but out of search results.
    ...(post.published ? {} : { robots: { index: false, follow: false } }),
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      url: `${baseUrl}/blog/${slug}`,
      siteName: "Salomon Diei",
      locale: UI[post.lang].locale.replace("-", "_"),
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title, type: "image/png" }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [ogImage],
    },
  };
}

/**
 * Individual blog post page: one reading column, newsletter and more posts after the article.
 */
export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug("blog", slug);

  if (!post) {
    notFound();
  }

  const baseUrl = "https://salomon.reinvent-labs.com";
  // Share card generated per article by src/app/og/[slug]/route.tsx.
  const ogImage = `${baseUrl}/og/${slug}`;

  const ui = UI[post.lang];
  // Other articles, without this one or its translation.
  const otherPosts = primaryPosts(getAllPosts("blog"))
    .filter((p) => p.slug !== slug && p.slug !== post.translation)
    .slice(0, 3);

  return (
    <>
      {/* BlogPosting structured data for Article rich results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "@id": `${baseUrl}/blog/${slug}#article`,
            headline: post.title,
            description: post.description,
            datePublished: new Date(post.date).toISOString(),
            dateModified: new Date(post.date).toISOString(),
            url: `${baseUrl}/blog/${slug}`,
            image: ogImage,
            author: {
              "@type": "Person",
              "@id": `${baseUrl}/#person`,
              name: "Salomon Diei",
            },
            publisher: {
              "@type": "Person",
              "@id": `${baseUrl}/#person`,
              name: "Salomon Diei",
            },
            isPartOf: {
              "@type": "Blog",
              "@id": `${baseUrl}/blog#blog`,
            },
            ...(post.tags && post.tags.length > 0 ? { keywords: post.tags.join(", ") } : {}),
            inLanguage: ui.locale,
            ...(post.translation ? { workTranslation: { "@id": `${baseUrl}/blog/${post.translation}#article` } } : {}),
            timeRequired: `PT${post.readingTime}M`,
          }),
        }}
      />

      {/* BreadcrumbList for SERP breadcrumb display */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
              { "@type": "ListItem", position: 2, name: "Writing", item: `${baseUrl}/blog` },
              { "@type": "ListItem", position: 3, name: post.title, item: `${baseUrl}/blog/${slug}` },
            ],
          }),
        }}
      />

      <article className="post" lang={post.lang}>
        <div className="post-top">
          <Link href="/blog" className="back" lang="en">Writing</Link>
          {post.translation && (
            <nav className="lang-switch" aria-label={post.lang === "fr" ? "Langue" : "Language"}>
              {(["en", "fr"] as const).map((l) =>
                l === post.lang ? (
                  <span key={l} aria-current="true">{l.toUpperCase()}</span>
                ) : (
                  <Link key={l} href={`/blog/${post.translation}`} hrefLang={l} lang={l} title={ui.switchTo}>{l.toUpperCase()}</Link>
                ),
              )}
            </nav>
          )}
        </div>
        <header className="page-head">
          <p className="meta">
            <span className="cat">{post.category}</span> · <time dateTime={post.date}>{formatDate(post)}</time> · {post.readingTime} {ui.read}
          </p>
          <h1>{post.title}</h1>
          {post.description && <p>{post.description}</p>}
        </header>
        {post.animation ? (
          <div className="cover scene">
            <PostScene scene={post.animation as SceneName} />
          </div>
        ) : post.coverImage && (
          <div className="cover">
            <Image src={post.coverImage} alt={post.coverAlt || post.title} fill sizes="(max-width: 760px) 100vw, 720px" priority />
          </div>
        )}
        {post.blocks.map((block, i) =>
          "figure" in block ? (
            <ArticleFigure key={i} name={block.figure} lang={post.lang} />
          ) : (
            <div key={i} className="blog-content" dangerouslySetInnerHTML={{ __html: block.html }} />
          ),
        )}
      </article>

      <div className="post-after">
        <BlogNewsletterWidget />
      </div>

      {otherPosts.length > 0 && (
        <section className="section">
          <div className="section-head"><span>More writing</span><Link href="/blog">All posts</Link></div>
          {otherPosts.map((p) => (
            <Link key={p.slug} className="post-row" href={`/blog/${p.slug}`}>
              <time dateTime={p.date}>{format(new Date(p.date), "MMM yyyy")}</time>
              <div><h3 lang={p.lang}>{p.title}</h3><small className="cat">{p.category}</small></div>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
