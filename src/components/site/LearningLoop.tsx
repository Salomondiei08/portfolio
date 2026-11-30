"use client";

import { useEffect, useRef } from "react";

type RGB = [number, number, number];
const BLUE: RGB = [124, 196, 255];
const GREEN: RGB = [126, 224, 163];
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** The four captions under the canvas. Order matches the phases drawn below. */
const STEPS = [
  { title: "A task arrives", text: "Something new the agent has to get done." },
  { title: "The agent works", text: "It tries, fails and corrects, step by step." },
  { title: "It keeps what happened", text: "The useful part of the attempt goes to memory." },
  { title: "Memory becomes skill", text: "Experiences merge into skills. Next time takes fewer steps." },
];
// Where each phase starts, as a fraction of one cycle.
const PHASES = [0, 0.2, 0.5, 0.72];

interface Cell { x: number; y: number; kind: 0 | 1 | 2; t: number } // 0 empty, 1 experience, 2 skill

/**
 * Research page explainer: one loop of continual learning, drawn live. A task flies into the agent,
 * the agent works on it (the number of tries shrinks every cycle), a trace of the attempt lands in
 * memory, then experiences fuse into a skill that flows back into the agent. Captions follow along.
 */
export function LearningLoop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = canvasRef.current, steps = stepsRef.current, cx = cv?.getContext("2d");
    if (!cv || !steps || !cx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, visible = true, shown = -1;
    let cycle = 0, cycleStart = performance.now(), skills = 0, fused = -1, stored = -1;
    const cells: Cell[] = [];
    const COLS = 5, ROWS = 4;

    const layout = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      const gap = Math.min(30, W * 0.075), x0 = W * (W < 520 ? 0.76 : 0.74) - ((COLS - 1) * gap) / 2, y0 = H * 0.5 - ((ROWS - 1) * gap) / 2;
      if (!cells.length) for (let i = 0; i < COLS * ROWS; i++) cells.push({ x: 0, y: 0, kind: 0, t: 0 });
      cells.forEach((c, i) => { c.x = x0 + (i % COLS) * gap; c.y = y0 + Math.floor(i / COLS) * gap; });
    };
    // Fewer tries each cycle, a faster loop: the agent is getting better at the job.
    const triesFor = (n: number) => Math.max(2, 8 - n);
    const durationFor = (n: number) => Math.max(4200, 7600 - n * 600);

    const setStep = (i: number) => {
      if (i === shown) return;
      shown = i;
      [...steps.children].forEach((el, k) => el.classList.toggle("on", reduce || k === i));
    };

    const orb = (x: number, y: number, r: number, c: RGB, a: number) => {
      const g = cx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0));
      cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.fill();
    };
    const label = (text: string, x: number, y: number) => {
      cx.font = "500 12px ui-monospace, Menlo, monospace"; cx.textAlign = "center";
      cx.fillStyle = "rgba(180,189,203,.95)"; cx.fillText(text, x, y);
    };

    function frame(now: number) {
      if (!visible || !cx) return;
      const D = durationFor(cycle);
      let p = reduce ? 0.99 : (now - cycleStart) / D;
      if (p >= 1) {
        // New cycle. When memory is nearly full, start a fresh bank so the loop never stalls.
        cycle++; cycleStart = now; p = 0;
        if (cells.filter((c) => c.kind > 0).length >= cells.length - 2) cells.forEach((c) => { c.kind = 0; }), (skills = 0);
      }
      const phase = PHASES.reduce((k, s, i) => (p >= s ? i : k), 0);
      const local = (p - PHASES[phase]) / ((PHASES[phase + 1] ?? 1) - PHASES[phase]);
      setStep(phase);

      cx.clearRect(0, 0, W, H);
      // Faint dot grid: the lab bench.
      cx.fillStyle = "rgba(255,255,255,.05)";
      for (let x = 12; x < W; x += 24) for (let y = 12; y < H; y += 24) cx.fillRect(x, y, 1, 1);

      const ax = W * (W < 520 ? 0.33 : 0.36), ay = H * 0.5, ar = Math.min(46, Math.max(34, W * 0.09)), tx = W * 0.07;
      const firstFree = cells.findIndex((c) => c.kind === 0);
      const target = cells[firstFree >= 0 ? firstFree : 0];

      // Rails between the stations.
      cx.setLineDash([2, 6]); cx.strokeStyle = "rgba(255,255,255,.12)"; cx.lineWidth = 1;
      cx.beginPath(); cx.moveTo(tx, ay); cx.lineTo(ax - ar - 8, ay); cx.moveTo(ax + ar + 8, ay); cx.lineTo(cells[0].x - 22, ay); cx.stroke();
      cx.setLineDash([]);

      // Agent: a core with orbit rings. The green arc is how much skill it has gathered.
      const spin = reduce ? 0 : now / (phase === 1 ? 420 : 1600);
      orb(ax, ay, ar * 1.9, BLUE, phase === 1 ? 0.22 : 0.12);
      cx.lineWidth = 1.2;
      for (let k = 0; k < 2; k++) {
        cx.strokeStyle = rgba(BLUE, 0.45 - k * 0.2);
        cx.beginPath(); cx.ellipse(ax, ay, ar * (1 - k * 0.28), ar * (0.42 + k * 0.2), spin * (k ? -1 : 1), 0, 6.283); cx.stroke();
      }
      const skillLevel = Math.min(1, (skills + (phase === 3 ? ease(local) : 0)) / 8);
      cx.strokeStyle = rgba(GREEN, 0.9); cx.lineWidth = 3; cx.lineCap = "round";
      cx.beginPath(); cx.arc(ax, ay, ar + 10, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.max(0.02, skillLevel)); cx.stroke();
      cx.lineCap = "butt";
      orb(ax, ay, 9, [255, 255, 255], 0.95);

      // Phase 0: the task flies in.
      if (phase === 0) {
        const x = tx + (ax - ar - tx) * ease(local);
        orb(x, ay, 14, BLUE, 0.9); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(x, ay, 3, 0, 6.283); cx.fill();
      }
      // Phase 1: tries. Each spark is one attempt; fewer of them every cycle.
      if (phase === 1) {
        const tries = triesFor(cycle), done = Math.floor(local * tries);
        for (let i = 0; i <= Math.min(done, tries - 1); i++) {
          const ang = i * 2.4 + cycle, rr = ar * (0.55 + ((i * 37) % 10) / 22);
          const ok = i === tries - 1, fade = i === done ? (local * tries) % 1 : 1;
          orb(ax + Math.cos(ang) * rr, ay + Math.sin(ang) * rr * 0.7, 7, ok ? GREEN : [255, 140, 140], 0.8 * fade);
        }
      }
      // Phase 2: a trace of the attempt travels into memory and fills a cell.
      if (phase === 2 && target && stored !== cycle) {
        const k = ease(local), x = ax + ar + (target.x - ax - ar) * k, y = ay + (target.y - ay) * k;
        orb(x, y, 12, BLUE, 0.85);
        if (local > 0.95 && stored !== cycle) { target.kind = 1; target.t = now; stored = cycle; }
      }
      // Phase 3: two experiences fuse into one skill, and the skill flows back to the agent.
      if (phase === 3) {
        const exp = cells.filter((c) => c.kind === 1);
        if (exp.length >= 2 && local > 0.3 && fused !== cycle) {
          const [a, b] = exp; a.kind = 2; a.t = now; b.kind = 0; skills++; fused = cycle;
        }
        const s = cells.filter((c) => c.kind === 2).at(-1);
        if (s && local > 0.35) {
          const k = ease((local - 0.35) / 0.65);
          cx.strokeStyle = rgba(GREEN, 0.55 * (1 - k * 0.6)); cx.lineWidth = 1.5;
          cx.beginPath(); cx.moveTo(s.x, s.y); cx.quadraticCurveTo((s.x + ax) / 2, ay - H * 0.32, s.x + (ax - s.x) * k, s.y + (ay - s.y) * k - Math.sin(k * Math.PI) * H * 0.16); cx.stroke();
        }
      }

      // Memory bank.
      for (const c of cells) {
        const born = Math.max(0, 1 - (now - c.t) / 600);
        cx.strokeStyle = "rgba(255,255,255,.1)"; cx.lineWidth = 1;
        cx.strokeRect(c.x - 9, c.y - 9, 18, 18);
        if (c.kind) {
          const col = c.kind === 2 ? GREEN : BLUE;
          orb(c.x, c.y, 16 + born * 12, col, c.kind === 2 ? 0.5 : 0.3);
          cx.fillStyle = rgba(col, 0.9); cx.fillRect(c.x - 5, c.y - 5, 10, 10);
        }
      }

      label("TASK", tx, ay + 30);
      label("AGENT", ax, ay + ar + 34);
      label("MEMORY", cells[0].x + ((COLS - 1) * (cells[1].x - cells[0].x)) / 2, cells[cells.length - 1].y + 32);
      cx.textAlign = "left"; cx.font = "500 12px ui-monospace, Menlo, monospace"; cx.fillStyle = "rgba(180,189,203,.9)";
      cx.fillText(`CYCLE ${String(cycle + 1).padStart(2, "0")}   TRIES ${triesFor(cycle)}   SKILLS ${skills}`, 18, 26);

      if (!reduce) raf = requestAnimationFrame(frame);
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(frame);
    });
    const ro = new ResizeObserver(() => { layout(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); });
    layout();
    cells[1].kind = 1; // one earlier experience, so the first cycle already has something to merge
    if (reduce) { // a still picture: memory partly filled, one skill, every caption visible
      [0, 1, 2].forEach((i) => (cells[i].kind = i ? 1 : 2));
      skills = 3; cycle = 3;
    }
    io.observe(cv); ro.observe(cv);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);

  return (
    <figure className="loop" aria-label="How an agent learns: a task arrives, the agent works, it keeps what happened, and memory becomes skill.">
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="steps" ref={stepsRef}>
        {STEPS.map((s, i) => (
          <div className="step" key={s.title}>
            <b><i>0{i + 1}</i>{s.title}</b>
            <span>{s.text}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
