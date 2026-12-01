import type { Metadata } from "next";
import Link from "next/link";
import { papers, profile, research, socials, talks, SITE_URL, type Paper } from "@/lib/site-data";
import { SocialIcon } from "@/components/site/SocialIcon";
import { LearningLoop } from "@/components/site/LearningLoop";

const title = "AI Agents and Continual Learning Research | Salomon Diei";
const description = "Salomon Diei’s research at KOREATECH’s DICE Lab on AI agents and continual learning, with publications on agent memory, query expansion and retrieval.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/research` },
  openGraph: {
    type: "website",
    siteName: "Salomon Diei",
    title,
    description,
    url: `${SITE_URL}/research`,
    images: ["/images/projects/sqe.png"],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/images/projects/sqe.png"] },
};

function PubList({ items }: { items: Paper[] }) {
  return items.map((p) => (
    <article className="pub rv" key={p.title}>
      <time>{p.year}</time>
      <div>
        <span className="kind">{p.kind}</span>
        <h3>
          {p.href.startsWith("/") ? (
            <Link href={p.href}>{p.title}</Link>
          ) : (
            <a href={p.href} target="_blank" rel="noopener noreferrer">{p.title}</a>
          )}
        </h3>
        <p className="venue">{p.authors}. {p.venue}</p>
        {p.summary && <p className="summary">{p.summary}</p>}
        {p.links.length > 0 && (
          <div className="links">
            {p.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          </div>
        )}
      </div>
    </article>
  ));
}

/** Research: the goal explained as a live loop, then interests, papers and talks. */
export default function ResearchPage() {
  const ids = socials.filter((s) => s.key === "scholar" || s.key === "orcid");
  return (
    <>
      <header className="page-head">
        <h1 className="reveal"><span className="ln"><span>Research</span></span></h1>
        <p>
          I research AI agents and continual learning at the DICE Lab, KOREATECH, with {research.advisor}. The question I keep
          coming back to: {research.question.charAt(0).toLowerCase() + research.question.slice(1)}
        </p>
        <div className="pill-btns">
          {ids.map((s) => (
            <a key={s.key} className="pill-btn" href={s.href} target="_blank" rel="noopener noreferrer"><SocialIcon name={s.key} />{s.label}</a>
          ))}
          <a className="pill-btn" href={profile.resume} download="Salomon_Diei_Resume.pdf">Resume</a>
        </div>
      </header>

      <section className="section" aria-label="The goal">
        <div className="section-head"><span>The goal</span></div>
        <LearningLoop />
        <p className="rv" style={{ maxWidth: "62ch" }}>
          Today most agents start every task from zero. They repeat the same mistakes and forget what worked. I want agents
          that keep what happened, turn it into skills, and need fewer tries each time they meet a similar problem. My work so
          far looks at the memory side of that loop: how an agent finds the right past experience when it needs it.
        </p>
      </section>

      <section className="section">
        <div className="section-head"><span>Interests</span></div>
        <div className="chips rv">{research.interests.map((i) => <span key={i}>{i}</span>)}</div>
      </section>

      <section className="section">
        <div className="section-head"><span>Papers</span></div>
        <PubList items={papers} />
      </section>

      <section className="section">
        <div className="section-head"><span>Talks</span></div>
        <PubList items={talks} />
      </section>
    </>
  );
}
