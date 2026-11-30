import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getAllPostSlugs, getPostBySlug, getAllPosts } from "@/lib/markdown";
import { format } from "date-fns";
import { BlogNewsletterWidget } from "@/components/portfolio/BlogNewsletterWidget";

interface Props {
  params: Promise<{ slug: string }>;
}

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

  const ogImage = post.coverImage
    ? `${baseUrl}${post.coverImage}`
    : `${baseUrl}/images/salomon.JPG`;

  return {
    title: `${post.title} | Salomon Diei`,
    description: post.description,
    alternates: {
      canonical: `${baseUrl}/blog/${slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      url: `${baseUrl}/blog/${slug}`,
      siteName: "Salomon Diei",
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.coverAlt || post.title }],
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
  const ogImage = post.coverImage
    ? `${baseUrl}${post.coverImage}`
    : `${baseUrl}/images/salomon.JPG`;

  // Fetch a few other posts to show in the sidebar (exclude current)
  const otherPosts = getAllPosts("blog")
    .filter((p) => p.slug !== slug)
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
            inLanguage: "en-US",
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
              { "@type": "ListItem", position: 2, name: "Blog", item: `${baseUrl}/blog` },
              { "@type": "ListItem", position: 3, name: post.title, item: `${baseUrl}/blog/${slug}` },
            ],
          }),
        }}
      />

      <article className="post">
        <Link href="/blog" className="back">Writing</Link>
        <header className="page-head">
          <p className="meta">
            <time dateTime={post.date}>{format(new Date(post.date), "MMMM d, yyyy")}</time> · {post.readingTime} min read
          </p>
          <h1>{post.title}</h1>
          {post.description && <p>{post.description}</p>}
        </header>
        {post.coverImage && (
          <div className="cover">
            <Image src={post.coverImage} alt={post.coverAlt || post.title} fill sizes="(max-width: 760px) 100vw, 720px" priority />
          </div>
        )}
        <div className="blog-content" dangerouslySetInnerHTML={{ __html: post.content }} />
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
              <div><h3>{p.title}</h3></div>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
