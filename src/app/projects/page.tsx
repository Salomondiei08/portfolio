import type { Metadata } from "next";
import Image from "next/image";
import { projects, SITE_URL } from "@/lib/site-data";
import { ProjectMark } from "@/components/site/ProjectMark";

export const metadata: Metadata = {
  title: "Projects | Salomon Diei",
  description: "Selected engineering by Salomon Diei, including shared agent memory with Kernel and open-source agent workflows with Oh My Hermes.",
  alternates: { canonical: `${SITE_URL}/projects` },
};

/** Projects: one card per project with its screenshot, alternating sides on desktop. */
export default function ProjectsPage() {
  return (
    <>
      <header className="page-head">
        <h1 className="reveal"><span className="ln"><span>Projects</span></span></h1>
        <p>I build tools for agent memory and software workflows, along with products for language learners and photographers.</p>
      </header>
      <div>
        {projects.map((p, i) => (
          <a className="pcard rv" key={p.name} href={p.href} target="_blank" rel="noopener noreferrer">
            {p.shot && (
              <div className="shot">
                <Image src={p.shot} alt={`${p.name} screenshot`} fill sizes="(max-width: 700px) 100vw, 400px" priority={i === 0} />
              </div>
            )}
            <div>
              <h3><ProjectMark project={p} />{p.name}</h3>
              <p>{p.description}</p>
              <div className="tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
              <span className="go">{p.cta}</span>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
