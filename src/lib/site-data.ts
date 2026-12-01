/**
 * Single source of truth for the portfolio content (home, research, projects).
 * Blog posts come from content/blog via src/lib/markdown.ts.
 */

export const SITE_URL = "https://salomon.reinvent-labs.com";

export const profile = {
  name: "Salomon Diei",
  line: "I research AI agents and continual learning at the DICE Lab, KOREATECH.",
  portrait: "/images/salomon-head.jpg",
  city: "Cheonan, South Korea",
  emails: ["salomondiei08@gmail.com", "salomon@koreatech.ac.kr"],
  resume: "/Salomon_Academic_Resume.pdf",
};

export type SocialKey = "github" | "linkedin" | "scholar" | "orcid" | "youtube" | "tiktok" | "email";

/** Instagram is intentionally absent: it should not be associated with this profile. */
export const socials: { key: SocialKey; label: string; href: string }[] = [
  { key: "github", label: "GitHub", href: "https://github.com/salomondiei08" },
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/salomondiei" },
  { key: "scholar", label: "Google Scholar", href: "https://scholar.google.com/citations?user=bIQ_LpQAAAAJ" },
  { key: "orcid", label: "ORCID", href: "https://orcid.org/0009-0008-5141-5624" },
  { key: "youtube", label: "YouTube", href: "https://www.youtube.com/@Reinvent-Labs" },
  { key: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@salomondiei" },
  { key: "email", label: "Email", href: "mailto:salomondiei08@gmail.com" },
];

export const research = {
  title: "Continual learning for AI agents",
  question: "How do we make agents better at their tasks, the more they work?",
  advisor: "Prof. Oh Heung Son",
  interests: ["AI agents", "Continual learning", "Agent memory", "Retrieval", "Large language models"],
};

export interface Paper {
  year: number;
  kind: "Preprint" | "Conference presentation";
  title: string;
  authors: string;
  venue: string;
  summary?: string;
  href: string;
  links: { label: string; href: string }[];
}

const SQE_PAGE = "https://salomondiei08.github.io/sqe-experiment/";

export const papers: Paper[] = [
  {
    year: 2026,
    kind: "Preprint",
    title: "When Does Query Expansion Help Agent Memory? A Multi-Seed Study of Selective Expansion and Gate Reliability",
    authors: "Salomon Diei",
    venue: "Preprint, 2026. Earlier version presented at NAFSIK 2026.",
    summary:
      "Expanding only low-confidence queries keeps Recall@5 while halving the LLM cost of query expansion, but a top-1-score gate chooses which queries to expand no better than chance.",
    href: SQE_PAGE,
    links: [
      { label: "Paper page", href: SQE_PAGE },
      { label: "PDF", href: "https://salomondiei08.github.io/sqe-experiment/assets/sqe-paper.pdf" },
      { label: "Code", href: "https://github.com/Salomondiei08/sqe-experiment" },
      { label: "Dataset", href: "https://huggingface.co/datasets/TheReinventGuy/sqe-experiment" },
    ],
  },
];

export const talks: Paper[] = [
  {
    year: 2026,
    kind: "Conference presentation",
    title: "Selective Query-Side Expansion for Agent Memory Retrieval",
    authors: "Salomon Diei",
    venue: "NAFSIK 2026. Earlier version of the paper above.",
    href: SQE_PAGE,
    links: [],
  },
];

export interface Project {
  name: string;
  href: string;
  logo?: string;
  mono?: string;
  shot?: string;
  line: string;
  description: string;
  tags: string[];
  cta: string;
}

export const projects: Project[] = [
  {
    name: "Oh My Hermes",
    href: "https://github.com/Salomondiei08/oh-my-hermes",
    mono: ">_",
    shot: "/images/projects/oh-my-hermes.jpg",
    line: "Workflow layer for Hermes Agent. 850+ stars.",
    description: "An opinionated workflow layer for building, shipping and running apps with Hermes Agent: skills, agents and workflows in one harness.",
    tags: ["Open source", "AI agents", "850+ stars"],
    cta: "View on GitHub",
  },
  {
    name: "Learn with Aya",
    href: "https://learnwithaya.com",
    logo: "/images/logos/aya.png",
    shot: "/images/projects/aya.jpg",
    line: "English tutor in WhatsApp and Telegram.",
    description: "An English tutor for French speakers that lives in WhatsApp and Telegram, with voice practice, spaced repetition and a plan for each learner.",
    tags: ["Product", "EdTech", "WhatsApp"],
    cta: "learnwithaya.com",
  },
  {
    name: "Kernel",
    href: "https://www.usekernel.dev",
    logo: "/images/logos/kernel.svg",
    shot: "/images/projects/kernel.jpg",
    line: "Shared memory for coding agents.",
    description: "Shared, persistent memory for coding agents like Claude Code and Codex, so they remember the project across sessions.",
    tags: ["Open source", "Agent memory"],
    cta: "usekernel.dev",
  },
  {
    name: "OneGallery",
    href: "https://onegallery.app",
    logo: "/images/logos/onegallery.png",
    shot: "/images/projects/onegallery.jpg",
    line: "Photo galleries for photographers and clients.",
    description: "Photo galleries for photographers and their clients: deliver, proof and share in one place.",
    tags: ["Product", "Photography"],
    cta: "onegallery.app",
  },
  {
    name: "Photo Triage",
    href: "https://photo-app-seven-lilac.vercel.app",
    mono: "PT",
    shot: "/images/projects/photo-triage.jpg",
    line: "Cull a camera card in the browser, with undo.",
    description: "Cull a camera card full of photos right in the browser, with undo, using the File System Access API.",
    tags: ["Tool", "Photography"],
    cta: "Open the app",
  },
];

export interface Role {
  org: string;
  href: string;
  logo: string;
  logoOnWhite?: boolean;
  role: string;
  period: string;
  note?: string;
}

export const experience: Role[] = [
  { org: "Reinvent Labs", href: "https://www.reinvent-labs.com", logo: "/images/logos/reinvent.png", role: "Founder, AI agents, products and an academy", period: "Now" },
  {
    org: "DICE Lab, KOREATECH",
    href: "https://www.koreatech.ac.kr",
    logo: "/images/logos/koreatech.png",
    role: "Assistant researcher, M.S. in Artificial Intelligence",
    period: "2024 to now",
    note: "Global Korea Scholarship, the Korean government's fully funded award for international graduate students.",
  },
  { org: "Sikili", href: "https://sikili.io", logo: "/images/logos/sikili.png", role: "CTO and supply manager", period: "2024 to 2026" },
  { org: "BUI Corporation", href: "https://novasend.app", logo: "/images/logos/bui.png", role: "Software engineer, makers of NovaSend", period: "2024" },
  { org: "Futurafric IA", href: "https://futurafric.dev", logo: "/images/logos/futurafric.png", logoOnWhite: true, role: "Technical lead, mobile, Côte d'Ivoire", period: "2023 to 2024" },
  { org: "Casys Technologies", href: "https://www.casys-technologies.net", logo: "/images/logos/casys.png", logoOnWhite: true, role: "Software engineer, Côte d'Ivoire", period: "2021 to 2022" },
];

export interface PressItem {
  title: string;
  outlet: string;
  href: string;
  image: string;
  wide?: boolean;
  date: string;
}

export const press: PressItem[] = [
  { title: "Cet ivoirien est un chercheur en IA en Corée du Sud", outlet: "Video interview with Alex Zan Bi on YouTube", href: "https://www.youtube.com/watch?v=mid2F587Ad0", image: "/images/logos/yt-thumb.jpg", wide: true, date: "Sep 2026" },
  { title: "Vibe coding bootcamp expert, Vibeathon Côte d'Ivoire", outlet: "Trained the 100 finalists before the first edition, Abidjan", href: "https://www.vibeathonci.com/", image: "/images/logos/vibeathon.png", date: "Jul 2026" },
  { title: "Runner-up, best overall project", outlet: "Supabase Flutter Hackathon, for Study Genius", href: "https://supabase.com/blog/flutter-hackathon-winners", image: "/images/logos/supabase.png", date: "2023" },
  { title: "First holder of the 10.000 Codeurs digital passport", outlet: "10.000 Codeurs, Côte d'Ivoire", href: "https://10000codeurs.com/salomon-diei/", image: "/images/logos/codeurs.svg", date: "Sep 2021" },
];

export const photography = { href: "https://theguy.reinvent-labs.com/", label: "theguy.reinvent-labs.com", logo: "/images/logos/photo.png" };
