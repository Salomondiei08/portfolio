import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import remarkGfm from "remark-gfm";

const contentDirectory = path.join(process.cwd(), "content");

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  description: string;
  coverImage?: string;
  coverAlt?: string;
  tags?: string[];
  published?: boolean;
  readingTime: number;
  /** Language of the article. Posts without one are English. */
  lang: "en" | "fr";
  /** Writing category shown as a filter on /blog. */
  category: string;
  /** Slug of the same article in the other language, if it exists. */
  translation?: string;
  /** Animated header scene drawn by PostScene, in place of the cover image. */
  animation?: string;
}

/**
 * Estimate reading time in minutes from raw markdown content.
 * Assumes an average reading speed of 200 words per minute.
 */
function calculateReadingTime(content: string): number {
  const wordCount = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

/** A run of article HTML, or an interactive figure placed with `{{figure:name}}` in the markdown. */
export type PostBlock = { html: string } | { figure: string };

export interface Post extends PostMeta {
  content: string;
  /** The content split around figure markers. Posts without markers have a single HTML block. */
  blocks: PostBlock[];
}

export interface BlogGalleryImage {
  id: string;
  src: string;
  alt: string;
  category: string;
  date: string;
}

/** Apply the same frontmatter defaults to list cards and full articles. */
function postMetadata(slug: string, { data, content }: ReturnType<typeof matter>): PostMeta {
  return {
    slug,
    title: data.title || slug,
    date: data.date || new Date().toISOString(),
    description: data.description || "",
    coverImage: data.coverImage || undefined,
    coverAlt: data.coverAlt || "",
    tags: data.tags || [],
    published: data.published !== false,
    readingTime: calculateReadingTime(content),
    lang: data.lang === "fr" ? "fr" : "en",
    category: data.category || "Notes",
    ...(data.translation ? { translation: data.translation } : {}),
    ...(data.animation ? { animation: data.animation } : {}),
  };
}

/**
 * Get all posts from a content directory (blog or notes)
 */
export function getAllPosts(type: "blog" | "notes"): PostMeta[] {
  const directory = path.join(contentDirectory, type);

  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true });
    return [];
  }

  const fileNames = fs.readdirSync(directory);
  const allPosts = fileNames
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => {
      const slug = fileName.replace(/\.md$/, "");
      const fullPath = path.join(directory, fileName);
      const fileContents = fs.readFileSync(fullPath, "utf8");
      return postMetadata(slug, matter(fileContents));
    })
    .filter((post) => post.published)
    .sort((a, b) => (new Date(b.date).getTime() - new Date(a.date).getTime()));

  return allPosts;
}

/**
 * Get a single post by slug
 */
export async function getPostBySlug(type: "blog" | "notes", slug: string): Promise<Post | null> {
  const directory = path.join(contentDirectory, type);
  const fullPath = path.join(directory, `${slug}.md`);

  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const parsed = matter(fileContents);
  const processedContent = await remark().use(remarkGfm).use(html).process(parsed.content);

  const content = toFigures(processedContent.toString());
  return { ...postMetadata(slug, parsed), content, blocks: splitFigures(content) };
}

/**
 * Split rendered HTML around paragraphs that only hold a figure marker, `{{figure:name}}`.
 * The page renders each name as an interactive component; everything else stays plain HTML.
 * The marker must be a top-level paragraph: inside a list or quote it would split an open element.
 */
export function splitFigures(htmlContent: string): PostBlock[] {
  const blocks: PostBlock[] = [];
  const marker = /<p>\{\{figure:([a-z0-9-]+)\}\}<\/p>\s*/g;
  let last = 0;
  for (const match of htmlContent.matchAll(marker)) {
    const before = htmlContent.slice(last, match.index).trim();
    if (before) blocks.push({ html: before });
    blocks.push({ figure: match[1] });
    last = (match.index ?? 0) + match[0].length;
  }
  const rest = htmlContent.slice(last).trim();
  if (rest || blocks.length === 0) blocks.push({ html: rest });
  return blocks;
}

/**
 * Turn paragraphs that only hold images into figures. The markdown image title becomes the caption
 * (`![alt](src "caption")`), and images on consecutive lines become a side-by-side gallery.
 * Every image loads lazily so long guides do not download all screenshots up front.
 */
export function toFigures(htmlContent: string): string {
  return htmlContent
    .replace(/<p>((?:<img [^>]*>\s*)+)<\/p>/g, (_match, images: string) => {
      const imgs = images.trim().split(/\s*(?=<img )/);
      const captions = imgs.map((img) => img.match(/ title="([^"]*)"/)?.[1]).filter(Boolean);
      const cls = imgs.length > 1 ? ` class="gallery"` : "";
      const caption = captions.length ? `<figcaption>${captions.join(" · ")}</figcaption>` : "";
      return `<figure${cls}>${imgs.join("")}${caption}</figure>`;
    })
    .replace(/<img /g, '<img loading="lazy" decoding="async" ');
}

/**
 * One entry per article for lists: when an article exists in English and French, keep the English one
 * (it links to the French version through `translation`).
 */
export function primaryPosts(posts: PostMeta[]): PostMeta[] {
  const slugs = new Set(posts.map((p) => p.slug));
  return posts.filter((p) => p.lang === "en" || !p.translation || !slugs.has(p.translation));
}

/**
 * Get all post slugs for static generation
 */
export function getAllPostSlugs(type: "blog" | "notes"): string[] {
  const directory = path.join(contentDirectory, type);

  if (!fs.existsSync(directory)) {
    return [];
  }

  const fileNames = fs.readdirSync(directory);
  return fileNames
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => fileName.replace(/\.md$/, ""));
}

/**
 * Collects all blog images (cover + markdown inline images) for gallery use.
 */
export function getBlogGalleryImages(): BlogGalleryImage[] {
  const directory = path.join(contentDirectory, "blog");

  if (!fs.existsSync(directory)) {
    return [];
  }

  const fileNames = fs.readdirSync(directory).filter((fileName) => fileName.endsWith(".md"));
  const images: BlogGalleryImage[] = [];
  const seenSources = new Set<string>();

  fileNames.forEach((fileName) => {
    const slug = fileName.replace(/\.md$/, "");
    const fullPath = path.join(directory, fileName);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    if (data.published === false) {
      return;
    }

    const postTitle = data.title || slug;
    const postDate = data.date || new Date().toISOString();
    const category = Array.isArray(data.tags) && data.tags.length > 0 ? data.tags[0] : "Blog";

    if (typeof data.coverImage === "string" && !seenSources.has(data.coverImage)) {
      images.push({
        id: `${slug}-cover`,
        src: data.coverImage,
        alt: data.coverAlt || `Cover image for ${postTitle}`,
        category,
        date: postDate,
      });
      seenSources.add(data.coverImage);
    }

    const imageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    let match: RegExpExecArray | null;
    let inlineIndex = 0;
    while ((match = imageRegex.exec(content)) !== null) {
      const alt = match[1]?.trim();
      const src = match[2]?.trim();
      if (!src || seenSources.has(src)) {
        continue;
      }

      images.push({
        id: `${slug}-inline-${inlineIndex}`,
        src,
        alt: alt || `Image from ${postTitle}`,
        category,
        date: postDate,
      });
      seenSources.add(src);
      inlineIndex += 1;
    }
  });

  return images.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
