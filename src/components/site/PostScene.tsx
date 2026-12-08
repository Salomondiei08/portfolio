"use client";

import { useEffect, useRef } from "react";

type RGB = [number, number, number];
const BLUE: RGB = [124, 196, 255];
const GREEN: RGB = [126, 224, 163];
const INK: RGB = [180, 189, 203];
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
/** Progress of u through the window [a, b], clamped to 0..1. */
const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Deterministic noise so every visit draws the same city and code. */
const hash = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

interface Ctx { cx: CanvasRenderingContext2D; W: number; H: number; u: number; t: number }
type Pt = { x: number; y: number };

export type SceneName = "agent" | "compiler" | "attention" | "city" | "memory";

/** What each scene shows, for screen readers. */
const LABELS: Record<SceneName, string> = {
  agent: "A message from Telegram reaches the Hermes agent, which calls its tools, saves a skill and replies.",
  compiler: "Code flows through the AI-written C compiler: the Linux kernel compiles, a small freshman program fails.",
  attention: "Self-attention: each word in a sentence looks at the others, with thicker arcs for stronger attention.",
  city: "A night skyline of Shenzhen with a metro line and silent electric traffic.",
  memory: "A question searches a grid of saved agent steps. The best match is below the 65% line, so four rewrites search again and find the right memory.",
};
// Seconds per loop. The compiler shows two runs, so it gets more time.
const PERIOD: Record<SceneName, number> = { agent: 7, compiler: 9, attention: 9, city: 12, memory: 10 };

function dot({ cx }: Ctx, p: Pt, r: number, c: RGB, a = 1) {
  const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
  g.addColorStop(0, rgba(c, 0.35 * a)); g.addColorStop(1, rgba(c, 0));
  cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, r * 4, 0, 6.283); cx.fill();
  cx.fillStyle = rgba(c, a); cx.beginPath(); cx.arc(p.x, p.y, r, 0, 6.283); cx.fill();
}
function text({ cx, W }: Ctx, s: string, x: number, y: number, c: RGB = INK, align: CanvasTextAlign = "center", a = 0.95) {
  cx.font = `500 ${W < 520 ? 11 : 12}px ui-monospace, Menlo, monospace`;
  cx.textAlign = align; cx.fillStyle = rgba(c, a); cx.fillText(s, x, y);
}
function line({ cx }: Ctx, a: Pt, b: Pt, c: RGB, alpha: number, w = 1) {
  cx.strokeStyle = rgba(c, alpha); cx.lineWidth = w; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
}
const along = (a: Pt, b: Pt, k: number): Pt => ({ x: lerp(a.x, b.x, ease(k)), y: lerp(a.y, b.y, ease(k)) });

/** Hermes guide: Telegram message in, tool calls out and back, a skill saved, a reply out. */
function agent(g: Ctx) {
  const { W, H, u } = g;
  const tg = { x: W * 0.13, y: H * 0.5 }, ag = { x: W * 0.47, y: H * 0.5 };
  const names = ["terminal", "web", "images", "skills"];
  const tools = names.map((_, i) => ({ x: W * (W < 520 ? 0.7 : 0.8), y: H * (0.2 + i * 0.2) }));
  line(g, tg, ag, INK, 0.16);
  tools.forEach((p) => line(g, ag, p, INK, 0.12));

  const working = u > 0.15 && u < 0.72;
  dot(g, ag, 9 + (working ? Math.sin(g.t * 8) * 1.5 : 0), BLUE, working ? 1 : 0.7);
  text(g, "Hermes", ag.x, ag.y + 34);
  const replied = seg(u, 0.86, 0.9);
  dot(g, tg, 6, replied > 0 ? GREEN : BLUE, 0.6 + replied * 0.4);
  text(g, "Telegram", tg.x, tg.y + 30);

  if (u < 0.16) dot(g, along(tg, ag, seg(u, 0, 0.15)), 3.5, BLUE);
  tools.forEach((p, i) => {
    const isSkill = i === 3;
    const s = isSkill ? 0.6 : 0.17 + i * 0.13;
    const out = seg(u, s, s + 0.06), back = seg(u, s + 0.06, s + 0.12);
    const lit = isSkill ? (u > s + 0.06 ? 1 : 0) : Math.max(0, 1 - Math.abs(u - (s + 0.06)) * 14);
    dot(g, p, 4, isSkill ? GREEN : BLUE, 0.35 + lit * 0.65);
    text(g, names[i], p.x + 14, p.y + 4, INK, "left");
    if (out > 0 && out < 1) dot(g, along(ag, p, out), 3, BLUE);
    if (!isSkill && back > 0 && back < 1) dot(g, along(p, ag, back), 3, GREEN);
  });
  const rep = seg(u, 0.72, 0.87);
  if (rep > 0 && rep < 1) dot(g, along(ag, tg, rep), 3.5, GREEN);
}

const CODE = Array.from({ length: 9 }, (_, i) => 0.35 + hash(i + 3) * 0.6);

/** C compiler experiment: the kernel compiles, the freshman project stalls with an error. */
function compiler(g: Ctx) {
  const { cx, W, H, u } = g;
  const fail = u >= 0.5, v = (u % 0.5) / 0.5;
  const src = { x: W * 0.06, y: H * 0.24, w: W * 0.24, h: H * 0.52 };
  const box = { x: W * 0.42, y: H * 0.36, w: W * 0.18, h: H * 0.28 };
  const out = { x: W * 0.72, y: H * 0.24, w: W * 0.22, h: H * 0.52 };
  const fade = Math.min(seg(v, 0, 0.06), 1 - seg(v, 0.94, 1));

  // Source file: lines of code.
  cx.globalAlpha = fade;
  cx.strokeStyle = rgba(INK, 0.22); cx.lineWidth = 1;
  cx.beginPath(); cx.roundRect(src.x, src.y, src.w, src.h, 10); cx.stroke();
  CODE.forEach((wf, i) => {
    cx.fillStyle = rgba(i % 3 === 0 ? BLUE : INK, 0.5);
    cx.fillRect(src.x + 14 + (i % 4 === 2 ? 14 : 0), src.y + 16 + i * ((src.h - 28) / CODE.length), (src.w - 42) * wf, 3);
  });
  text(g, fail ? "freshman.c" : "linux kernel", src.x + src.w / 2, src.y - 12);

  // Tokens stream into the compiler. On the failing run they stop early.
  const stop = fail ? 0.42 : 0.6;
  for (let i = 0; i < 10; i++) {
    const k = seg(v, 0.06 + i * 0.05, 0.2 + i * 0.05);
    if (k > 0 && k < 1 && 0.2 + i * 0.05 < stop + 0.1) {
      const p = along({ x: src.x + src.w, y: src.y + src.h * (0.2 + hash(i) * 0.6) }, { x: box.x, y: box.y + box.h / 2 }, k);
      cx.fillStyle = rgba(BLUE, 0.9); cx.fillRect(p.x - 4, p.y - 1.5, 8, 3);
    }
  }

  // The compiler box and its progress bar.
  const prog = fail ? Math.min(seg(v, 0.08, 0.6), 0.62) : seg(v, 0.08, 0.62);
  const flicker = fail && v > 0.5 ? 0.25 + 0.25 * Math.sin(g.t * 18) : 0;
  cx.fillStyle = rgba(INK, 0.06 + flicker * 0.2); cx.strokeStyle = rgba(fail && v > 0.5 ? INK : BLUE, 0.5 + flicker);
  cx.beginPath(); cx.roundRect(box.x, box.y, box.w, box.h, 10); cx.fill(); cx.stroke();
  text(g, "CCC", box.x + box.w / 2, box.y + box.h / 2 - 2, [255, 255, 255]);
  cx.fillStyle = rgba(INK, 0.15); cx.fillRect(box.x + 12, box.y + box.h - 16, box.w - 24, 3);
  cx.fillStyle = rgba(fail && v > 0.5 ? INK : GREEN, 0.9); cx.fillRect(box.x + 12, box.y + box.h - 16, (box.w - 24) * prog, 3);

  // Output: a grid of binary filling in, or an error.
  if (!fail) {
    const n = 6 * 6, done = seg(v, 0.6, 0.85);
    const cell = Math.min(out.w, out.h) / 7;
    for (let i = 0; i < Math.floor(n * done); i++) {
      cx.fillStyle = rgba(GREEN, 0.35 + hash(i + 40) * 0.6);
      cx.fillRect(out.x + (out.w - cell * 6) / 2 + (i % 6) * cell, out.y + (out.h - cell * 6) / 2 + Math.floor(i / 6) * cell, cell - 3, cell - 3);
    }
    if (done >= 1) text(g, "compiled", out.x + out.w / 2, out.y - 12, GREEN);
  } else if (v > 0.55) {
    cx.strokeStyle = rgba(INK, 0.7); cx.lineWidth = 2;
    const c = { x: out.x + out.w / 2, y: out.y + out.h / 2 }, r = Math.min(out.w, out.h) * 0.16;
    cx.beginPath(); cx.moveTo(c.x - r, c.y - r); cx.lineTo(c.x + r, c.y + r); cx.moveTo(c.x + r, c.y - r); cx.lineTo(c.x - r, c.y + r); cx.stroke();
    text(g, "error", out.x + out.w / 2, out.y - 12);
  }
  cx.globalAlpha = 1;
}

const WORDS = ["The", "agent", "keeps", "what", "it", "learned"];
/** Two attention heads. Row = the word asking, column = how much it looks at each word. */
const HEADS = [0, 1].map((h) =>
  WORDS.map((_, q) => {
    const raw = WORDS.map((_, k) => (k === q ? 0.4 : hash(q * 7 + k * 13 + h * 31) * 1.6));
    if (h === 0 && q === 4) raw[1] = 4; // "it" refers back to "agent".
    if (h === 1 && q === 5) raw[2] = 3.5; // "learned" pairs with "keeps".
    const e = raw.map((r) => Math.exp(r * 1.6)), s = e.reduce((a, b) => a + b, 0);
    return e.map((x) => x / s);
  }),
);

/** Transformers guide: one word at a time attends to the whole sentence, two heads above and below. */
function attention(g: Ctx) {
  const { cx, W, H, u } = g;
  const n = WORDS.length, step = u * n, q = Math.floor(step) % n, k = ease(seg(step % 1, 0, 0.35));
  const prev = (q + n - 1) % n;
  const xs = WORDS.map((_, i) => W * (0.1 + (0.8 * i) / (n - 1))), y = H * 0.5;
  HEADS.forEach((head, h) => {
    const dir = h === 0 ? -1 : 1, c = h === 0 ? BLUE : GREEN;
    WORDS.forEach((_, j) => {
      if (j === q) return;
      const w = lerp(head[prev][j], head[q][j], k);
      const mid = (xs[q] + xs[j]) / 2, lift = Math.min(H * 0.36, 18 + Math.abs(xs[j] - xs[q]) * 0.32);
      cx.strokeStyle = rgba(c, 0.12 + w * 0.88); cx.lineWidth = 0.6 + w * 5;
      cx.beginPath(); cx.moveTo(xs[q], y + dir * 16); cx.quadraticCurveTo(mid, y + dir * (16 + lift), xs[j], y + dir * 16); cx.stroke();
    });
  });
  WORDS.forEach((wd, i) => {
    cx.font = `500 ${W < 520 ? 12 : 15}px ui-monospace, Menlo, monospace`; cx.textAlign = "center";
    cx.fillStyle = i === q ? "#fff" : rgba(INK, 0.75); cx.fillText(wd, xs[i], y + 5);
  });
  cx.fillStyle = "#fff"; cx.fillRect(xs[q] - 12, y + 10, 24, 1.5);
  text(g, "head 1", W * 0.03, H * 0.1, BLUE, "left");
  text(g, "head 2", W * 0.03, H * 0.95, GREEN, "left");
}

const BUILDINGS = Array.from({ length: 22 }, (_, i) => ({ w: 0.03 + hash(i) * 0.03, h: 0.18 + Math.pow(hash(i + 50), 2) * 0.42 }));
const STATIONS = ["Futian", "Huaqiangbei", "Nanshan"];

/** China field notes: Shenzhen at night, a metro line on top and quiet electric traffic below. */
function city(g: Ctx) {
  const { cx, W, H, t } = g;
  const ground = H * 0.84;
  // Skyline with windows that switch on and off slowly.
  let x = 0;
  BUILDINGS.forEach((b, i) => {
    const bw = b.w * W, bh = b.h * H;
    cx.fillStyle = `rgba(255,255,255,${0.035 + hash(i + 9) * 0.03})`; cx.fillRect(x, ground - bh, bw - 3, bh);
    for (let r = 0; r * 9 < bh - 10; r++) for (let c = 0; c * 7 < bw - 9; c++) {
      const on = hash(i * 97 + r * 13 + c + Math.floor(t / 3 + hash(i + r) * 4)) > 0.72;
      if (on) { cx.fillStyle = rgba(hash(i + r + c) > 0.5 ? BLUE : INK, 0.5); cx.fillRect(x + 4 + c * 7, ground - bh + 6 + r * 9, 3, 3); }
    }
    x += bw;
  });
  line(g, { x: 0, y: ground }, { x: W, y: ground }, INK, 0.25);

  // Electric traffic: green dots with short trails, two lanes.
  for (let i = 0; i < 9; i++) {
    const lane = i % 2, speed = 0.05 + hash(i + 70) * 0.05;
    const px = ((hash(i + 80) + t * speed * (lane ? -1 : 1)) % 1 + 1) % 1 * W;
    const py = ground + 8 + lane * 8;
    const gr = cx.createLinearGradient(px, py, px - (lane ? -26 : 26), py);
    gr.addColorStop(0, rgba(GREEN, 0.8)); gr.addColorStop(1, rgba(GREEN, 0));
    cx.strokeStyle = gr; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(px, py); cx.lineTo(px - (lane ? -26 : 26), py); cx.stroke();
  }

  // Metro: a train runs between stations and waits at each one.
  const sy = H * 0.14, sx = STATIONS.map((_, i) => W * (0.14 + i * 0.36));
  line(g, { x: sx[0], y: sy }, { x: sx[2], y: sy }, BLUE, 0.35, 2);
  STATIONS.forEach((s, i) => { dot(g, { x: sx[i], y: sy }, 3.5, BLUE, 0.8); text(g, s, sx[i], sy + 22); });
  const legs = 4, ph = (g.u * legs) % 1, leg = Math.floor(g.u * legs) % legs;
  const order = [0, 1, 2, 1, 0], a = sx[order[leg]], b = sx[order[leg + 1]];
  const tx = lerp(a, b, ease(seg(ph, 0.25, 1)));
  cx.fillStyle = "#fff"; cx.beginPath(); cx.roundRect(tx - 14, sy - 4, 28, 8, 4); cx.fill();
}

const COLS = 9, ROWS = 5;
/** Memories the plain search ranks first (wrong), and the one the rewrites agree on (right). */
const FIRST = 11, RIGHT = 31;
const PROBE_HITS = [[RIGHT, 6, 20], [RIGHT, 14, 39], [RIGHT, 25, 3], [RIGHT, 17, 42]];

/** SQE article: search once, check the 65% line, rewrite four ways, search again, merge onto the right memory. */
function memory(g: Ctx) {
  const { cx, W, H, u } = g;
  const narrow = W < 520;
  const gx = W * (narrow ? 0.4 : 0.44), gy = H * 0.16, gw = W * (narrow ? 0.56 : 0.5), gh = H * 0.68;
  const cw = gw / COLS, ch = gh / ROWS;
  const cell = (i: number): Pt => ({ x: gx + (i % COLS) * cw + cw / 2, y: gy + Math.floor(i / COLS) * ch + ch / 2 });
  const q = { x: W * 0.1, y: H * 0.5 };
  const fade = Math.min(seg(u, 0, 0.04), 1 - seg(u, 0.95, 1));
  cx.globalAlpha = fade;

  const sweep = seg(u, 0.08, 0.3), first = seg(u, 0.3, 0.34), meter = seg(u, 0.36, 0.48);
  const fan = seg(u, 0.52, 0.62), hits = seg(u, 0.62, 0.74), found = seg(u, 0.76, 0.8);

  // Memory grid: one card per saved step.
  for (let i = 0; i < COLS * ROWS; i++) {
    const c = cell(i);
    const hitCount = PROBE_HITS.filter((h) => h.includes(i)).length;
    const lit = i === RIGHT ? Math.max(found, hits * 0.6) : hitCount ? hits * 0.35 : 0;
    const wrong = i === FIRST ? first * (1 - fan) : 0;
    cx.fillStyle = rgba(i === RIGHT && found > 0 ? GREEN : wrong > 0 ? BLUE : INK, 0.1 + lit * 0.7 + wrong * 0.5);
    cx.beginPath(); cx.roundRect(c.x - cw * 0.38, c.y - ch * 0.3, cw * 0.76, ch * 0.6, 4); cx.fill();
  }
  text(g, "memory", gx, gy - 12, INK, "left", 0.7);

  // The question and the first search sweeping the grid.
  dot(g, q, 7, BLUE);
  text(g, "question", q.x, q.y + 30);
  if (sweep > 0 && sweep < 1) {
    cx.fillStyle = rgba(BLUE, 0.16);
    cx.fillRect(gx + gw * sweep - 10, gy - 6, 20, gh + 12);
  }
  if (first > 0 && fan < 1) line(g, q, cell(FIRST), BLUE, 0.5 * first * (1 - fan), 1.5);

  // Confidence meter under the question, with the 65% line.
  const mx = W * 0.04, my = H * 0.78, mw = W * (narrow ? 0.3 : 0.32);
  cx.fillStyle = rgba(INK, 0.14); cx.fillRect(mx, my, mw, 4);
  cx.fillStyle = rgba(BLUE, 0.9); cx.fillRect(mx, my, mw * 0.49 * meter, 4);
  line(g, { x: mx + mw * 0.65, y: my - 7 }, { x: mx + mw * 0.65, y: my + 11 }, INK, 0.8 * Math.max(meter, 0.3), 1.5);
  if (meter > 0) text(g, meter >= 1 ? "49% · unsure" : `${Math.round(49 * meter)}%`, mx, my - 12, BLUE, "left");
  text(g, "65%", mx + mw * 0.65, my + 26, INK, "center", 0.6);

  // Four rewrites fan out from the question and search again.
  PROBE_HITS.forEach((targets, k) => {
    const p = { x: q.x + W * (narrow ? 0.14 : 0.16), y: H * (0.22 + k * 0.16) };
    const at = along(q, p, fan);
    if (fan > 0) dot(g, at, 3.5, GREEN, 0.4 + 0.6 * (1 - found * 0.6));
    if (hits > 0) targets.forEach((tIdx) => line(g, at, cell(tIdx), GREEN, 0.28 * hits * (1 - found * 0.5)));
  });
  if (found > 0) {
    line(g, q, cell(RIGHT), GREEN, found, 2);
    text(g, "found", cell(RIGHT).x, cell(RIGHT).y - ch * 0.42, GREEN);
  }
  cx.globalAlpha = 1;
}

const SCENES: Record<SceneName, (g: Ctx) => void> = { agent, compiler, attention, city, memory };

/**
 * Animated article header. Each post names a scene in its frontmatter (`animation:`); the scene
 * loops while visible, pauses off screen, and draws one still frame when reduced motion is on.
 */
export function PostScene({ scene }: { scene: SceneName }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current, cx = cv?.getContext("2d");
    if (!cv || !cx) return;
    const draw = SCENES[scene], period = PERIOD[scene] * 1000;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, visible = true;
    const start = performance.now();

    const layout = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    };
    const paint = (ms: number) => {
      cx.clearRect(0, 0, W, H);
      draw({ cx, W, H, u: (ms % period) / period, t: ms / 1000 });
    };
    // Still frame for reduced motion: a moment where every scene shows its point.
    const still = () => paint(period * 0.62);
    const frame = (now: number) => {
      if (!visible) return;
      paint(now - start);
      raf = requestAnimationFrame(frame);
    };

    layout();
    const ro = new ResizeObserver(() => { layout(); if (reduce) still(); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(frame);
    });
    io.observe(cv);
    if (reduce) still();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [scene]);

  return <canvas ref={ref} role="img" aria-label={LABELS[scene]} />;
}
