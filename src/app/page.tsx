import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { getAllPosts, primaryPosts } from "@/lib/markdown";
import { experience, papers, photography, press, profile, projects, research, socials } from "@/lib/site-data";
import { SocialIcon } from "@/components/site/SocialIcon";
import { LearningNetwork } from "@/components/site/LearningNetwork";
import { ProjectMark } from "@/components/site/ProjectMark";
import { scholarProfile, siteUrl } from "@/lib/research";

export const metadata = { alternates: { canonical: siteUrl } };

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${siteUrl}/#profile`,
  url: siteUrl,
  mainEntity: {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: profile.name,
    url: siteUrl,
    description: profile.line,
    image: `${siteUrl}${profile.portrait}`,
    jobTitle: "AI researcher",
    affiliation: {
      "@type": "EducationalOrganization",
      name: "Korea University of Technology and Education",
      alternateName: "KOREATECH",
    },
    sameAs: socials
      .filter(({ key }) => ["scholar", "orcid", "github", "linkedin"].includes(key))
      .map(({ href }) => href),
    knowsAbout: research.interests,
  },
};

/** Home: who I am, the research question, then papers, projects, experience, writing, press. */
export default function Home() {
  const posts = primaryPosts(getAllPosts("blog")).slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }} />
      <header className="top">
        <Image className="portrait" src={profile.portrait} alt={profile.name} width={184} height={184} priority />
        <div>
          <h1>{profile.name}</h1>
          <p className="line">{profile.line}</p>
        </div>
        <div className="actions">
          <a className="pill-btn min-h-11" href={scholarProfile} target="_blank" rel="noopener noreferrer">
            <SocialIcon name="scholar" />Google Scholar
          </a>
          <a className="cv min-h-11" href={profile.cv} download>Download CV</a>
          {socials.filter(({ key }) => key !== "scholar").map((s) => (
            <a key={s.key} className="sbtn" href={s.href} aria-label={s.label} title={s.label} {...(s.key === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
              <SocialIcon name={s.key} />
            </a>
          ))}
        </div>
      </header>

      <section className="section" id="papers">
        <div className="section-head"><h2>Research papers</h2><Link href="/research">All research</Link></div>
        {papers.map((p) => (
          <article className="pub rv" key={p.title}>
            <time>{p.year}</time>
            <div>
              <h3><Link href={p.href}>{p.title}</Link></h3>
              <p className="venue">{p.authors}. {p.venue}</p>
              <p className="summary">A study of when query expansion is worth the cost for software-agent memory, evaluated on 4,000 queries.</p>
              <div className="links">
                {p.links.filter((l) => l.href !== p.href).map((l) => (
                  <a key={l.href} href={l.href}>{l.label}</a>
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="tile" aria-label="Research">
        <LearningNetwork />
        <div className="copy">
          <h2 className="reveal">
            <Link href="/research">
              <span className="ln"><span>Continual learning</span></span>
              <span className="ln"><span>for AI agents</span></span>
            </Link>
          </h2>
          <p className="q reveal"><span className="ln"><span>{research.question}</span></span></p>
        </div>
        <div className="acts"><Link href="/research">See my research</Link></div>
        <div className="legend" aria-hidden="true">
          <span><i style={{ background: "var(--agents)" }} />AI agents</span>
          <span><i style={{ background: "var(--learning)" }} />Continual learning</span>
        </div>
      </section>

      <section className="section" id="projects">
        <div className="section-head"><h2>Selected engineering projects</h2><Link href="/projects">All projects</Link></div>
        <div className="plist">
          {projects.map((p) => (
            <a className="proj rv" key={p.name} href={p.href} target="_blank" rel="noopener noreferrer">
              <ProjectMark project={p} />
              <span><b>{p.name}</b><small>{p.line}</small></span>
            </a>
          ))}
        </div>
      </section>

      <section className="section" id="experience">
        <div className="section-head"><span>Experience</span></div>
        <ul className="rows">
          {experience.map((r) => (
            <li className="rv" key={r.org}>
              <a href={r.href} target="_blank" rel="noopener noreferrer">
                <Image className={`mark${r.logoOnWhite ? " white" : ""}`} src={r.logo} alt="" width={80} height={80} />
                <span>
                  <b>{r.org}</b>
                  <small>{r.role}</small>
                  {r.note && <span className="note"><b>GKS Scholar</b>{r.note}</span>}
                </span>
                <time>{r.period}</time>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" id="writing">
        <div className="section-head"><span>Writing</span><Link href="/blog">All posts</Link></div>
        <ul className="rows">
          {posts.map((p) => (
            <li className="rv" key={p.slug}>
              <Link href={`/blog/${p.slug}`} style={{ gridTemplateColumns: "1fr auto" }}>
                <b>{p.title}</b>
                <time dateTime={p.date}>{format(new Date(p.date), "MMM yyyy")}</time>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" id="press">
        <div className="section-head"><span>Press</span></div>
        <ul className="rows">
          {press.map((item) => (
            <li className="rv" key={item.href}>
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                <Image className={item.wide ? "thumb" : "mark"} src={item.image} alt="" width={item.wide ? 144 : 80} height={item.wide ? 88 : 80} />
                <span><b>{item.title}</b><small>{item.outlet}</small></span>
                <time>{item.date}</time>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" id="photography">
        <div className="section-head"><span>Photography</span></div>
        <ul className="rows">
          <li className="rv">
            <a href={photography.href} target="_blank" rel="noopener noreferrer" style={{ gridTemplateColumns: "auto 1fr" }}>
              <Image className="mark" src={photography.logo} alt="" width={80} height={80} />
              <span><b>{photography.label}</b><small>I also do photography. My work lives here.</small></span>
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}
