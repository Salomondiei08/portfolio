"use client";

import Link from "next/link";
import { useState } from "react";

export interface WritingItem {
  slug: string;
  title: string;
  description: string;
  date: string;
  dateLabel: string;
  category: string;
  lang: "en" | "fr";
  bilingual: boolean;
}

/** Writing index: category filter chips above one row per article. */
export function WritingList({ items }: { items: WritingItem[] }) {
  const categories = [...new Set(items.map((i) => i.category))];
  const [active, setActive] = useState<string | null>(null);
  const shown = active ? items.filter((i) => i.category === active) : items;

  return (
    <>
      <div className="filters" role="group" aria-label="Filter by category">
        {[null, ...categories].map((c) => (
          <button key={c ?? "all"} type="button" aria-pressed={active === c} onClick={() => setActive(c)}>
            {c ?? "All"}
            <span>{c ? items.filter((i) => i.category === c).length : items.length}</span>
          </button>
        ))}
      </div>
      <section aria-live="polite">
        {shown.map((post) => (
          <Link key={post.slug} className="post-row" href={`/blog/${post.slug}`}>
            <time dateTime={post.date}>{post.dateLabel}</time>
            <div>
              <h3 lang={post.lang}>
                {post.title}
                <span className="lang" lang="en">{post.bilingual ? "EN · FR" : post.lang.toUpperCase()}</span>
              </h3>
              {post.description && <p lang={post.lang}>{post.description}</p>}
              <small className="cat">{post.category}</small>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
