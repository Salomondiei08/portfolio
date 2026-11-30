"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/portfolio/ThemeProvider";
import { profile } from "@/lib/site-data";
import { Dock } from "./Dock";
import { Reveal } from "./Reveal";

/** Page frame: content column, footer and dock. The /links bio page keeps its own minimal frame. */
export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  if (pathname === "/links") {
    return (
      <main className="min-h-screen px-4">
        <div className="mx-auto flex max-w-[36rem] justify-end pt-3">
          <button type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Activer le thème clair" : "Activer le thème sombre"} title={theme === "dark" ? "Thème clair" : "Thème sombre"} className="flex h-11 w-11 items-center justify-center rounded-full border border-border hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
        {children}
      </main>
    );
  }

  return (
    <div className="site">
      <main className="wrap">
        {children}
        <footer className="site-footer">
          <span>{profile.name}, {profile.city}</span>
          <span>
            <a href={`mailto:${profile.emails[0]}`}>{profile.emails[0]}</a> and{" "}
            <a href={`mailto:${profile.emails[1]}`}>{profile.emails[1]}</a>
          </span>
        </footer>
      </main>
      <Dock />
      <Reveal />
    </div>
  );
}
