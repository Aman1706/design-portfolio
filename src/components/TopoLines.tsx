"use client";

import { useEffect, useRef } from "react";

/**
 * Topographic contour lines that slowly drift and morph (ported from the Framer "TopoLines" component).
 * Drawn on a canvas with marching squares over 3D simplex noise; time is the noise's z axis.
 * Line colour is the element's `color`, so set it with a text-* token class.
 * Static (one frame) under reduced motion; pauses while off screen.
 *
 * Float targets: any `data-topo-float` element in the same parent (e.g. the hero avatar). The lines bend
 * around it and follow it as it moves, as if it floats on them.
 * Cursor wake: the lines bulge gently around a moving pointer and settle when it stops (fine pointers, motion
 * allowed).
 */

// ---- 3D simplex noise (Stefan Gustavson, public domain) ----
const GRAD3 = [
  [1, 1, 0],
  [-1, 1, 0],
  [1, -1, 0],
  [-1, -1, 0],
  [1, 0, 1],
  [-1, 0, 1],
  [1, 0, -1],
  [-1, 0, -1],
  [0, 1, 1],
  [0, -1, 1],
  [0, 1, -1],
  [0, -1, -1],
];

function makeNoise(seed: number) {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let s = seed * 9301 + 49297;
  for (let i = 255; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const F3 = 1 / 3;
  const G3 = 1 / 6;

  const corner = (x: number, y: number, z: number, g: number) => {
    let t = 0.6 - x * x - y * y - z * z;
    if (t < 0) return 0;
    const gr = GRAD3[g % 12];
    t *= t;
    return t * t * (gr[0] * x + gr[1] * y + gr[2] * z);
  };

  return (xin: number, yin: number, zin: number) => {
    const s = (xin + yin + zin) * F3;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const k = Math.floor(zin + s);
    const t = (i + j + k) * G3;
    const x0 = xin - (i - t);
    const y0 = yin - (j - t);
    const z0 = zin - (k - t);
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 1, 0];
      else if (x0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 0, 1];
      else [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 1, 0, 1];
    } else {
      if (y0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 0, 1, 1];
      else if (x0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 0, 1, 1];
      else [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 1, 1, 0];
    }
    const x1 = x0 - i1 + G3;
    const y1 = y0 - j1 + G3;
    const z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2 * G3;
    const y2 = y0 - j2 + 2 * G3;
    const z2 = z0 - k2 + 2 * G3;
    const x3 = x0 - 1 + 3 * G3;
    const y3 = y0 - 1 + 3 * G3;
    const z3 = z0 - 1 + 3 * G3;
    const ii = i & 255;
    const jj = j & 255;
    const kk = k & 255;
    const n0 = corner(x0, y0, z0, perm[ii + perm[jj + perm[kk]]]);
    const n1 = corner(x1, y1, z1, perm[ii + i1 + perm[jj + j1 + perm[kk + k1]]]);
    const n2 = corner(x2, y2, z2, perm[ii + i2 + perm[jj + j2 + perm[kk + k2]]]);
    const n3 = corner(x3, y3, z3, perm[ii + 1 + perm[jj + 1 + perm[kk + 1]]]);
    return 32 * (n0 + n1 + n2 + n3);
  };
}

// Marching-squares segments per case. Edges: 0 top, 1 right, 2 bottom, 3 left.
const CASES: number[][] = [
  [],
  [3, 2],
  [2, 1],
  [3, 1],
  [0, 1],
  [0, 1, 3, 2],
  [0, 2],
  [0, 3],
  [0, 3],
  [0, 2],
  [0, 3, 1, 2],
  [0, 1],
  [3, 1],
  [1, 2],
  [3, 2],
  [],
];

const CELL = 10;
const LINES = 9;
const LINE_WIDTH = 1.2;
const FRAME_MS = 33; // ~30fps is plenty for a slow drift

/**
 * Cursor wake: while the pointer moves over the lines, they bulge gently around it (a soft bump that trails
 * the pointer), then settle back once it stops. Fine pointers only.
 */
const WAKE_STRENGTH = 0.3; // contour levels span about ±0.85
const WAKE_RADIUS = 110; // px
/** How fast the bump catches up with the pointer, per frame (0–1): lower trails more, like dragging through water. */
const WAKE_FOLLOW = 0.18;
/** How much movement (px) fully stirs the lines, and how quickly they settle per frame once it stops. */
const WAKE_STIR = 160;
const WAKE_SETTLE = 0.94;

/**
 * Float: the field is raised in a soft ring just outside each target's edge, so the contours wrap around
 * it like water around a floating leaf. It follows the target as it moves (e.g. the avatar's drift).
 */
const FLOAT_STRENGTH = 0.22;
/** Ring centre and half-thickness, as multiples of the target's radius. */
const FLOAT_RING = 1.15;
const FLOAT_WIDTH = 0.45;

type Props = {
  /** Stroke opacity (0–1). */
  opacity: number;
  /** Noise seed: a different value gives a different map. */
  seed: number;
  /** Position/colour classes, e.g. "absolute inset-0 text-accent". */
  className?: string;
};

export default function TopoLines({ opacity, seed, className = "" }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const noise = makeNoise(seed);
    const color = getComputedStyle(wrap).color;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);
    let raf = 0;
    let visible = true;
    let last = 0;
    const start = performance.now();
    const targets = Array.from(wrap.parentElement?.querySelectorAll<HTMLElement>("[data-topo-float]") ?? []);
    // Cursor wake: raw pointer position (wrap coordinates), the trailing bump's position, and how stirred it is
    const pointer = { x: 0, y: 0 };
    const wake = { x: 0, y: 0, energy: 0 };

    /** Raises the field by `amp` in a ring of radius `ring` (0 = a round bump) and half-thickness `width`. */
    const addRing = (cx: number, cy: number, ring: number, width: number, amp: number) => {
      const reach = ring + width * 2.5;
      const x0 = Math.max(0, Math.floor((cx - reach) / CELL));
      const x1 = Math.min(cols - 1, Math.ceil((cx + reach) / CELL));
      const y0 = Math.max(0, Math.floor((cy - reach) / CELL));
      const y1 = Math.min(rows - 1, Math.ceil((cy + reach) / CELL));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const k = (Math.hypot(x * CELL - cx, y * CELL - cy) - ring) / width;
          if (k > -2.5 && k < 2.5) field[y * cols + x] += amp * Math.exp(-k * k);
        }
      }
    };

    /** Rings each float target at its current (animated) position, so the lines wrap around it. */
    const addFloats = () => {
      const origin = wrap.getBoundingClientRect();
      for (const el of targets) {
        const box = el.getBoundingClientRect();
        if (!box.width) continue; // hidden (e.g. the previous page kept mounted by Next)
        const radius = Math.max(box.width, box.height) / 2;
        addRing(
          box.left + box.width / 2 - origin.left,
          box.top + box.height / 2 - origin.top,
          radius * FLOAT_RING,
          radius * FLOAT_WIDTH,
          FLOAT_STRENGTH,
        );
      }
    };

    /** Eases the wake toward the pointer, settles it, and adds its bump. */
    const addWake = () => {
      wake.x += (pointer.x - wake.x) * WAKE_FOLLOW;
      wake.y += (pointer.y - wake.y) * WAKE_FOLLOW;
      wake.energy *= WAKE_SETTLE;
      // Ease the bump in and out rather than scaling it linearly with movement
      const amp = WAKE_STRENGTH * (wake.energy * wake.energy * (3 - 2 * wake.energy));
      addRing(wake.x, wake.y, 0, WAKE_RADIUS, amp);
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      field = new Float32Array(cols * rows);
    };

    const draw = (time: number) => {
      const z = time * 0.00005;
      const f = 0.0016;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = x * CELL;
          const py = y * CELL;
          field[y * cols + x] = noise(px * f, py * f, z) * 0.8 + noise(px * f * 2.1, py * f * 2.1, z * 1.3 + 10) * 0.2;
        }
      }
      if (targets.length) addFloats();
      if (wake.energy > 0.01) addWake();
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.globalAlpha = opacity;
      ctx.lineWidth = LINE_WIDTH;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let l = 0; l < LINES; l++) {
        const level = -0.85 + (1.7 * (l + 0.5)) / LINES;
        for (let y = 0; y < rows - 1; y++) {
          for (let x = 0; x < cols - 1; x++) {
            const a = field[y * cols + x];
            const b = field[y * cols + x + 1];
            const c = field[(y + 1) * cols + x + 1];
            const d = field[(y + 1) * cols + x];
            const segs = CASES[(a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0)];
            if (segs.length === 0) continue;
            const x0 = x * CELL;
            const y0 = y * CELL;
            const pt = (e: number): [number, number] => {
              if (e === 0) return [x0 + CELL * ((level - a) / (b - a)), y0];
              if (e === 1) return [x0 + CELL, y0 + CELL * ((level - b) / (c - b))];
              if (e === 2) return [x0 + CELL * ((level - d) / (c - d)), y0 + CELL];
              return [x0, y0 + CELL * ((level - a) / (d - a))];
            };
            for (let s = 0; s < segs.length; s += 2) {
              const [x1, y1] = pt(segs[s]);
              const [x2, y2] = pt(segs[s + 1]);
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
            }
          }
        }
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || now - last < FRAME_MS) return;
      last = now;
      draw(now - start);
    };

    resize();
    draw(0);

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now() - start);
    });
    ro.observe(wrap);

    let io: IntersectionObserver | undefined;
    const onMove = (e: PointerEvent) => {
      if (!visible) return;
      const box = wrap.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      if (x < 0 || y < 0 || x > box.width || y > box.height) return;
      // Starting fresh: jump the wake to the pointer instead of sweeping in from where it last was
      if (wake.energy < 0.01) {
        wake.x = x;
        wake.y = y;
      }
      wake.energy = Math.min(1, wake.energy + Math.hypot(x - pointer.x, y - pointer.y) / WAKE_STIR);
      pointer.x = x;
      pointer.y = y;
    };
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
      io.observe(wrap);
      raf = requestAnimationFrame(loop);
      if (finePointer) window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [opacity, seed]);

  return (
    <div ref={wrapRef} aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="absolute inset-0 block size-full" />
    </div>
  );
}
