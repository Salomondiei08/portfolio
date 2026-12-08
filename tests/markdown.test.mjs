import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

let root;
let posts;
before(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), "portfolio-content-"));
  await mkdir(path.join(root, "content/blog"), { recursive: true });
  await writeFile(path.join(root, "content/blog/article.md"), '---\ntitle: Article\ndate: "2026-11-01"\ncoverImage: /image.jpg\ntags: [AI]\n---\n# Hello\n\nReadable content.');
  await writeFile(path.join(root, "content/blog/draft.md"), '---\npublished: false\n---\nDraft content.');
  const original = process.cwd();
  try {
    process.chdir(root);
    posts = await import("../src/lib/markdown.ts");
  } finally {
    process.chdir(original);
  }
});
after(async () => { await rm(root, { recursive: true, force: true }); });

test("list and full article use the same frontmatter defaults and raw reading time", async () => {
  const [metadata] = posts.getAllPosts("blog");
  assert.deepEqual(metadata, { slug: "article", title: "Article", date: "2026-11-01", description: "", coverImage: "/image.jpg", coverAlt: "", tags: ["AI"], published: true, readingTime: 1, lang: "en", category: "Notes" });
  const { content, blocks, ...detail } = await posts.getPostBySlug("blog", "article");
  assert.deepEqual(blocks, [{ html: content.trim() }]);
  assert.deepEqual(detail, metadata);
  assert.match(content, /<h1>Hello<\/h1>/);
});

test("lists published posts while preserving direct draft and missing-post behavior", async () => {
  assert.equal(posts.getAllPosts("blog").length, 1);
  assert.deepEqual(posts.getAllPostSlugs("blog").sort(), ["article", "draft"]);
  assert.equal((await posts.getPostBySlug("blog", "draft")).published, false);
  assert.equal(await posts.getPostBySlug("blog", "missing"), null);
  assert.deepEqual(posts.getAllPosts("notes"), []);
});

test("image-only paragraphs become figures with captions, consecutive images become a gallery", () => {
  const one = posts.toFigures('<p><img src="/a.webp" alt="A" title="First"></p>');
  assert.equal(one, '<figure><img loading="lazy" decoding="async" src="/a.webp" alt="A" title="First"><figcaption>First</figcaption></figure>');
  const two = posts.toFigures('<p><img src="/a.webp" alt="A" title="First">\n<img src="/b.webp" alt="B"></p>');
  assert.match(two, /^<figure class="gallery"><img [^>]*a\.webp[^>]*><img [^>]*b\.webp[^>]*><figcaption>First<\/figcaption><\/figure>$/);
  assert.equal(posts.toFigures("<p>Text <img src=\"/i.png\" alt=\"\"></p>"), '<p>Text <img loading="lazy" decoding="async" src="/i.png" alt=""></p>');
});

test("lists keep one entry per translated article, preferring English", () => {
  const base = { title: "", date: "2026-01-01", description: "", readingTime: 1, category: "Guides" };
  const list = posts.primaryPosts([
    { ...base, slug: "fr-post", lang: "fr", translation: "en-post" },
    { ...base, slug: "en-post", lang: "en", translation: "fr-post" },
    { ...base, slug: "fr-only", lang: "fr" },
  ]);
  assert.deepEqual(list.map((p) => p.slug), ["en-post", "fr-only"]);
});

test("figure markers split article HTML into HTML and figure blocks", () => {
  const html = "<p>Intro</p>\n<p>{{figure:sqe-search}}</p>\n<p>Middle</p>\n<p>{{figure:sqe-gate}}</p>\n";
  assert.deepEqual(posts.splitFigures(html), [{ html: "<p>Intro</p>" }, { figure: "sqe-search" }, { html: "<p>Middle</p>" }, { figure: "sqe-gate" }]);
  assert.deepEqual(posts.splitFigures("<p>No figures</p>"), [{ html: "<p>No figures</p>" }]);
  assert.deepEqual(posts.splitFigures("<p>Inline {{figure:x}} stays text</p>"), [{ html: "<p>Inline {{figure:x}} stays text</p>" }]);
});
