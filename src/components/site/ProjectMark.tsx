import Image from "next/image";
import type { Project } from "@/lib/site-data";

/** Project logo, or a monogram tile when a project has no logo (">_" gets the terminal look). */
export function ProjectMark({ project }: { project: Project }) {
  if (project.logo) return <Image className="mark" src={project.logo} alt="" width={80} height={80} />;
  return <span className={`mark${project.mono === ">_" ? " term" : ""}`} aria-hidden="true">{project.mono}</span>;
}
