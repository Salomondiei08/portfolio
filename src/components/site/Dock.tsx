"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type PointerEvent } from "react";
import { FlaskConical, House, LayoutGrid, Moon, PenLine, Sun } from "lucide-react";
import { useTheme } from "@/components/portfolio/ThemeProvider";

const NAV = [
  { href: "/", label: "Home", Icon: House },
  { href: "/research", label: "Research", Icon: FlaskConical },
  { href: "/projects", label: "Projects", Icon: LayoutGrid },
  { href: "/blog", label: "Writing", Icon: PenLine },
];

/** Floating bottom navigation. Items grow near the pointer on devices with a fine pointer. */
export function Dock() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const ref = useRef<HTMLElement>(null);

  const magnify = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    ref.current.querySelectorAll<HTMLElement>(".di").forEach((item) => {
      const r = item.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      const size = 44 + Math.max(0, 1 - d / 120) * 14;
      item.style.width = item.style.height = `${size}px`;
    });
  };
  const reset = () => ref.current?.querySelectorAll<HTMLElement>(".di").forEach((i) => (i.style.width = i.style.height = ""));

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav ref={ref} className="dock" aria-label="Site" onPointerMove={magnify} onPointerLeave={reset}>
      {NAV.map(({ href, label, Icon }) => (
        <Link key={href} href={href} className={`di${active(href) ? " on" : ""}`} aria-label={label} aria-current={active(href) ? "page" : undefined}>
          <span className="tip">{label}</span>
          <Icon aria-hidden="true" strokeWidth={1.8} />
        </Link>
      ))}
      <span className="sep" aria-hidden="true" />
      <button type="button" className="di" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
        <span className="tip">Theme</span>
        {theme === "dark" ? <Sun aria-hidden="true" strokeWidth={1.8} /> : <Moon aria-hidden="true" strokeWidth={1.8} />}
      </button>
    </nav>
  );
}
