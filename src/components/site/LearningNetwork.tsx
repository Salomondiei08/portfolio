"use client";

import { useEffect, useRef } from "react";

type RGB = [number, number, number];
interface Node { x: number; y: number; cx: number; cy: number; z: number; born: number; ph: number; glow: number; f: number }
interface Edge { a: Node; b: Node; w: number; born: number; f: number }
interface Pulse { e: Edge; from: Node; t: number; sp: number; hops: number; done?: boolean }

const BLUE: RGB = [124, 196, 255];
const GREEN: RGB = [126, 224, 163];
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a: RGB, b: RGB, k: number): RGB => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * k)) as RGB;

/**
 * Home research tile: a network that learns. Nodes join and their links draw in; pulses travel
 * along links and sometimes fire onward; every link a pulse uses gets permanently stronger
 * (blue to green), which is the visual for "agents get better at their tasks the more they work".
 * Hover lights a node's neighbours (eased, never abrupt); click sends a new task from that point.
 */
export function LearningNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const tile = cv?.parentElement;
    const cx = cv?.getContext("2d");
    if (!cv || !tile || !cx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seed = 17;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    let W = 0, H = 0, raf = 0, visible = true, lastGrow = 0, lastPulse = 0, dimG = 0;
    let area = { x: 0, y: 0, w: 1, h: 1 };
    let nodes: Node[] = [], edges: Edge[] = [], pulses: Pulse[] = [];
    let mouse: { x: number; y: number } | null = null, hover: Node | null = null;
    let par = [0, 0], aim = [0, 0];

    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      area = W < 700 ? { x: W * 0.1, y: H * 0.5, w: W * 0.8, h: H * 0.19 } : { x: W * 0.56, y: H * 0.12, w: W * 0.38, h: H * 0.7 };
    };
    const linksOf = (n: Node) => edges.filter((e) => e.a === n || e.b === n);
    const addNode = (now: number) => {
      // Best-candidate sampling keeps nodes evenly spread.
      let best = { x: 0, y: 0 }, bestD = -1;
      for (let k = 0; k < 18; k++) {
        const c = { x: area.x + rnd() * area.w, y: area.y + rnd() * area.h };
        const dmin = nodes.reduce((m, n) => Math.min(m, Math.hypot(n.x - c.x, n.y - c.y)), Infinity);
        if (dmin > bestD) { bestD = dmin; best = c; }
      }
      const p: Node = { ...best, cx: best.x, cy: best.y, z: 0.35 + rnd() * 0.65, born: now, ph: rnd() * 6.283, glow: 0, f: 0 };
      nodes.push(p);
      const reach = Math.min(area.w, area.h) * 0.34;
      const near = nodes.slice(0, -1).map((m) => [Math.hypot(m.x - p.x, m.y - p.y), m] as const).sort((a, b) => a[0] - b[0]);
      const pick = near.filter(([d]) => d < reach).slice(0, 3);
      (pick.length ? pick : near.slice(0, 1)).forEach(([, m]) => edges.push({ a: m, b: p, w: 0, born: now, f: 0 }));
      if (nodes.length > 46) { // retire the least-used node, never a strong path
        const weak = nodes.map((n) => [linksOf(n).reduce((s, e) => s + e.w, 0), n] as const).sort((a, b) => a[0] - b[0])[0][1];
        nodes = nodes.filter((n) => n !== weak);
        edges = edges.filter((e) => e.a !== weak && e.b !== weak);
      }
    };
    const fire = (from: Node, hops = 3) => {
      linksOf(from).forEach((e) => { if (rnd() < 0.55) pulses.push({ e, from, t: 0, sp: 0.012 + rnd() * 0.01, hops }); });
      from.glow = 1;
    };
    const local = (ev: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
    const onMove = (ev: PointerEvent) => {
      if ((ev.target as Element).closest(".copy, .acts")) { mouse = null; hover = null; return; }
      mouse = local(ev); aim = [(mouse.x / W - 0.5) * 12, (mouse.y / H - 0.5) * 8];
      const keep = hover && Math.hypot(hover.cx - mouse.x, hover.cy - mouse.y) < 38;
      if (!keep) {
        const m = mouse;
        hover = nodes.map((n) => [Math.hypot(n.cx - m.x, n.cy - m.y), n] as const).filter(([d]) => d < 26).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
      }
      tile.style.cursor = hover ? "pointer" : "";
    };
    const onLeave = () => { mouse = null; hover = null; aim = [0, 0]; };
    const onDown = (ev: PointerEvent) => {
      if ((ev.target as Element).closest("a, .copy")) return;
      const p = local(ev);
      const n = nodes.map((m) => [Math.hypot(m.cx - p.x, m.cy - p.y), m] as const).sort((a, b) => a[0] - b[0])[0]?.[1];
      if (n) { fire(n, 5); if (reduce) raf = requestAnimationFrame(frame); }
    };

    function frame(now: number) {
      if (!visible || !cx) return;
      cx.clearRect(0, 0, W, H);
      if (!reduce) {
        if (now - lastGrow > 1400) { addNode(now); lastGrow = now; }
        if (now - lastPulse > 1300 && nodes.length) { fire(nodes[Math.floor(rnd() * nodes.length)], 3); lastPulse = now; }
      }
      par = par.map((v, i) => v + (aim[i] - v) * 0.05);
      for (const n of nodes) {
        n.cx = n.x + par[0] * n.z + (reduce ? 0 : Math.sin(now / 2400 + n.ph) * 2.5);
        n.cy = n.y + par[1] * n.z + (reduce ? 0 : Math.cos(now / 2800 + n.ph) * 2);
        n.glow *= 0.94;
      }
      const h = hover;
      const lit = h ? new Set<Node>([h, ...linksOf(h).map((e) => (e.a === h ? e.b : e.a))]) : null;
      const ease = reduce ? 1 : 0.12;
      dimG += ((lit ? 1 : 0) - dimG) * ease;
      for (const n of nodes) n.f += ((lit?.has(n) ? 1 : 0) - n.f) * ease;
      for (const e of edges) e.f += ((lit?.has(e.a) && lit?.has(e.b) ? 1 : 0) - e.f) * ease;
      for (const e of edges) {
        const grow = Math.min(1, (now - e.born) / 700), k = Math.min(1, e.w / 6);
        const a = (0.14 + k * 0.55) * (1 - dimG * (1 - e.f) * 0.75) * (1 + e.f * 0.7);
        cx.strokeStyle = rgba(mix(BLUE, GREEN, Math.max(k, e.f * 0.6)), Math.min(1, a));
        cx.lineWidth = 0.7 + k * 1.6 + e.f * 0.6;
        cx.beginPath(); cx.moveTo(e.a.cx, e.a.cy);
        cx.lineTo(e.a.cx + (e.b.cx - e.a.cx) * grow, e.a.cy + (e.b.cy - e.a.cy) * grow); cx.stroke();
      }
      for (const p of pulses) {
        p.t += reduce ? 1 : p.sp;
        const [s, d] = p.from === p.e.a ? [p.e.a, p.e.b] : [p.e.b, p.e.a];
        const t = Math.min(1, p.t), x = s.cx + (d.cx - s.cx) * t, y = s.cy + (d.cy - s.cy) * t, k = Math.min(1, p.e.w / 6);
        const g = cx.createRadialGradient(x, y, 0, x, y, 5);
        g.addColorStop(0, rgba(mix(BLUE, GREEN, k), 0.95)); g.addColorStop(1, rgba(BLUE, 0));
        cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, 5, 0, 6.283); cx.fill();
        if (p.t >= 1) {
          p.done = true; p.e.w = Math.min(8, p.e.w + 0.6); // practice makes this path stronger, and it stays
          d.glow = 1; if (p.hops > 1 && rnd() < 0.6) fire(d, p.hops - 1);
        }
      }
      pulses = pulses.filter((p) => !p.done).slice(-80);
      for (const n of nodes) {
        const fresh = Math.max(0, 1 - (now - n.born) / 900);
        const strength = Math.min(1, linksOf(n).reduce((s, e) => s + e.w, 0) / 12);
        const r = (1.4 + strength * 1.8) * (0.75 + n.z * 0.45) + n.f * (hover === n ? 1.8 : 0.6);
        const c = mix(BLUE, GREEN, strength), halo = Math.max(n.glow, hover === n ? n.f : n.f * 0.35);
        if (halo > 0.03) {
          const g = cx.createRadialGradient(n.cx, n.cy, 0, n.cx, n.cy, r * 6);
          g.addColorStop(0, rgba(c, 0.45 * halo)); g.addColorStop(1, rgba(c, 0));
          cx.fillStyle = g; cx.beginPath(); cx.arc(n.cx, n.cy, r * 6, 0, 6.283); cx.fill();
        }
        cx.fillStyle = fresh > 0 ? "#fff" : rgba(c, (0.55 + n.z * 0.4) * (1 - dimG * (1 - n.f) * 0.6));
        cx.beginPath(); cx.arc(n.cx, n.cy, r * (fresh > 0 ? 1 + fresh * 0.6 : 1), 0, 6.283); cx.fill();
      }
      if (!reduce || pulses.length) raf = requestAnimationFrame(frame);
    }

    tile.addEventListener("pointermove", onMove);
    tile.addEventListener("pointerleave", onLeave);
    tile.addEventListener("pointerdown", onDown);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } });
    io.observe(tile);
    const ro = new ResizeObserver(() => {
      const old = area; size();
      nodes.forEach((n) => { n.x = area.x + ((n.x - old.x) / old.w) * area.w; n.y = area.y + ((n.y - old.y) / old.h) * area.h; });
      cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    });
    size();
    const start = performance.now() - 5000;
    for (let i = 0; i < 30; i++) addNode(start);
    edges.forEach((e) => (e.w = rnd() < 0.3 ? 2 + rnd() * 4 : 0)); // some paths are already well practised
    ro.observe(cv);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      tile.removeEventListener("pointermove", onMove); tile.removeEventListener("pointerleave", onLeave); tile.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
