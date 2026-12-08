import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";
import { getAllPostSlugs, getPostBySlug } from "@/lib/markdown";

/** Share cards are built once at deploy time, one per article. */
export const dynamic = "force-static";

export function generateStaticParams() {
  return getAllPostSlugs("blog").map((slug) => ({ slug }));
}

const OG = path.join(process.cwd(), "src/app/og");
const font = (file: string) => fs.readFileSync(path.join(OG, "fonts", file));

/** A cropped JPEG of the article cover, made for the right half of the card: `/images/blog/sqe/cover.webp` → `sqe-cover.jpg`. */
function coverData(coverImage?: string) {
  if (!coverImage) return null;
  const file = path.join(OG, "covers", coverImage.replace("/images/blog/", "").replace(/\//g, "-").replace(/\.\w+$/, ".jpg"));
  return fs.existsSync(file) ? `data:image/jpeg;base64,${fs.readFileSync(file).toString("base64")}` : null;
}

const BLUE = "#7cc4ff", GREEN = "#7ee0a3";

/** Drawn stand-in for articles without a cover: a grid of cells, a few lit, seeded by the slug so each article differs. */
function Pattern({ seed }: { seed: number }) {
  const rows = 7, cols = 6;
  const lit = (i: number) => { const s = Math.sin((i + 1) * 12.9898 + seed) * 43758.5453; return s - Math.floor(s); };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: 56 }}>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} style={{ display: "flex", gap: 14 }}>
          {Array.from({ length: cols }, (_, c) => {
            const v = lit(r * cols + c);
            const color = v > 0.9 ? GREEN : v > 0.78 ? BLUE : "rgba(255,255,255,0.07)";
            return <div key={c} style={{ width: 52, height: 52, borderRadius: 12, background: color }} />;
          })}
        </div>
      ))}
    </div>
  );
}

/** 1200 x 630 share card for an article: category, title, author and the cover or a drawn pattern. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug("blog", slug);
  if (!post) return new Response("Not found", { status: 404 });

  const cover = coverData(post.coverImage);
  const size = post.title.length > 90 ? 46 : post.title.length > 60 ? 54 : 64;
  const seed = [...slug].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const langs = post.translation ? "EN · FR" : post.lang.toUpperCase();

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0b0d12", color: "#fff", fontFamily: "Plex" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 56px 52px 64px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, letterSpacing: 2, textTransform: "uppercase", color: BLUE }}>
            <span>{post.category}</span>
            <span style={{ color: "rgba(255,255,255,0.4)" }}>·</span>
            <span style={{ color: "rgba(255,255,255,0.6)" }}>{langs}</span>
          </div>
          <div style={{ display: "flex", fontFamily: "Schibsted", fontSize: size, lineHeight: 1.08, letterSpacing: -1.5 }}>{post.title}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 26 }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: GREEN }} />
            <span>Salomon Diei</span>
            <span style={{ color: "rgba(255,255,255,0.55)" }}>salomon.reinvent-labs.com</span>
          </div>
        </div>
        <div style={{ width: 520, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#12161f" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {cover ? <img src={cover} width={520} height={630} alt="" style={{ objectFit: "cover" }} /> : <Pattern seed={seed} />}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Schibsted", data: font("SchibstedGrotesk-Bold.ttf"), weight: 700, style: "normal" },
        { name: "Plex", data: font("IBMPlexSans-Medium.ttf"), weight: 500, style: "normal" },
      ],
    },
  );
}
