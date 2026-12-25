// Every neuron is a curve of POINTS points. Each shape says where all of them go.
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { LAYERS, type ShapeName } from "./control";
import type { Wire } from "./network";
import { FIRST } from "./moves";
import { SMALLER, SOCIALS } from "@/data";
import { drawWork, faceHub, GATES, HUB_TILT, MOUNTAIN, toolAt, TOOLS } from "./work";
import { year } from "./year";

export const NEURONS = 2600;
export const POINTS = 28;
export const ORDER: ShapeName[] = ["brain", "python", "iceberg", "hub", "net", "mountain", "hi", "labs", "compass", "pin", "chat", "lost", "year", "split", "galaxy", "small", "triage", "plug", "dino", "prism", "road", "funnel", "gears", "door", "book", "trophy", "agent", "cloud", "lock", "pencil", "books", "rocket"];

/** glow: brightness on a laptop and a phone. turn/tilt: how the shape faces the viewer. light: its glow on the floor, when not simply its own colours. lift: how far it hovers over the floor, when more than usual. */
export const LOOK: Record<ShapeName, { glow: [number, number]; turn: number; tilt: number; sway: number; light?: string; lift?: number }> = {
  brain: { glow: [0.62, 0.6], turn: 0.35, tilt: 0.08, sway: 0.35 },
  python: { glow: [0.7, 0.75], turn: 0.12, tilt: 0.12, sway: 0.34 },
  iceberg: { glow: [0.75, 0.8], turn: 0.1, tilt: 0.12, sway: 0.2 },
  hub: { glow: [0.6, 0.62], turn: 0, tilt: HUB_TILT, sway: 0.16, light: "#2fe39b" },
  net: { glow: [0.75, 0.75], turn: 0.72, tilt: 0.12, sway: 0.09 },
  mountain: { glow: [1.2, 1.5], turn: 0.3, tilt: 0.22, sway: 0.16, lift: 0.42 },
  hi: { glow: [0.3, 0.36], turn: 0.12, tilt: 0.02, sway: 0.12 },
  labs: { glow: [0.4, 0.45], turn: 0.1, tilt: 0.1, sway: 0.2 },
  compass: { glow: [0.55, 0.6], turn: -0.14, tilt: -0.24, sway: 0.2 },
  pin: { glow: [0.6, 0.65], turn: -0.25, tilt: 0.16, sway: 0.12 },
  plug: { glow: [0.55, 0.6], turn: 0.22, tilt: 0.14, sway: 0.2, light: "#2fe39b" },
  dino: { glow: [0.6, 0.65], turn: 0.1, tilt: 0.2, sway: 0.3 },
  prism: { glow: [0.55, 0.6], turn: 0.22, tilt: 0.14, sway: 0.16 },
  chat: { glow: [0.6, 0.65], turn: -0.2, tilt: 0.08, sway: 0.22 },
  road: { glow: [0.6, 0.66], turn: 0.05, tilt: 0.14, sway: 0.14 },
  funnel: { glow: [0.55, 0.6], turn: 0.1, tilt: 0.24, sway: 0.24 },
  gears: { glow: [0.55, 0.6], turn: -0.2, tilt: 0.1, sway: 0.22 },
  book: { glow: [0.55, 0.6], turn: 0.16, tilt: 0.5, sway: 0.2 },
  trophy: { glow: [0.5, 0.55], turn: -0.15, tilt: 0.16, sway: 0.3 },
  agent: { glow: [0.55, 0.6], turn: 0.28, tilt: 0.12, sway: 0.28 },
  cloud: { glow: [0.55, 0.6], turn: -0.2, tilt: 0.1, sway: 0.22 },
  lock: { glow: [0.55, 0.6], turn: 0.26, tilt: 0.1, sway: 0.26 },
  pencil: { glow: [0.55, 0.6], turn: 0.1, tilt: 0.1, sway: 0.2 },
  books: { glow: [0.55, 0.6], turn: 0.3, tilt: 0.26, sway: 0.24 },
  rocket: { glow: [0.6, 0.66], turn: 0.04, tilt: 0.12, sway: 0.24, light: "#ff8a4c" },
  door: { glow: [0.55, 0.6], turn: 0.16, tilt: 0.1, sway: 0.12, light: "#ffab1f" },
  year: { glow: [1.15, 1.3], turn: -0.3, tilt: 0.34, sway: 0.16, lift: 0.68 },
  split: { glow: [0.55, 0.6], turn: 0.42, tilt: 0.3, sway: 0.2 },
  small: { glow: [0.62, 0.7], turn: 0, tilt: 0.05, sway: 0.3 },
  triage: { glow: [0.5, 0.55], turn: -0.16, tilt: 0.06, sway: 0.2 },
  galaxy: { glow: [1.35, 1.35], turn: 0, tilt: 0.6, sway: 0.12 },
  lost: { glow: [0.45, 0.5], turn: 0.1, tilt: 0.05, sway: 0.12 },
};

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const PINK = new THREE.Color("#ff2f7d");
const BLUE = new THREE.Color("#19b8ff");
const GOLD = new THREE.Color("#ffab1f");
const GREEN = new THREE.Color("#2fe39b");
const PALE = new THREE.Color("#c3cbe6");
const TOOL_COLOURS = ["#ff8a4c", "#a78bff", "#ff2f7d", "#2fe39b", "#19b8ff", "#ffd02e"].map((c) => new THREE.Color(c));

const VIOLET = TOOL_COLOURS[1];



const height = (x: number, z: number) => {
  const r = Math.hypot(x * 0.8 - 0.1, z * 1.05);
  const peaks =
    2.9 * Math.exp(-r * r * 1.05) +
    1.25 * Math.exp(-((x + 1.75) ** 2 * 1.6 + (z + 0.3) ** 2 * 1.5)) +
    0.95 * Math.exp(-((x - 1.8) ** 2 * 1.9 + (z - 0.2) ** 2 * 1.6));
  return peaks * (1 + 0.13 * Math.sin(x * 7 + z * 4) * Math.sin(z * 6.5 - x * 2)) + 0.07 * Math.sin(x * 11 + z * 7);
};

/** Each day of the year is a tower: weeks go left to right, weekdays front to back. */
const dayAt = (day: number) => {
  const slot = day + new Date(`${year.from}T00:00:00Z`).getUTCDay();
  return v(-2.6 + Math.floor(slot / 7) * 0.1, -1.25, ((slot % 7) - 3) * 0.24);
};
const tower = (count: number) => Math.sqrt(count) * 0.27;
const month = (day: number) => new Date(Date.parse(year.from) + day * 864e5).getUTCMonth();
const dayName = (day: number) => new Date(Date.parse(year.from) + day * 864e5).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });



/** Where the social icons float over the galaxy, as seen on screen. */
const floats = [v(-1.62, 0.98), v(-0.56, 1.36), v(0.56, 1.36), v(1.62, 0.98)];
/** The galaxy leans towards the visitor. This leans something back, so it still faces them. */
const faceOut = (p: THREE.Vector3) => p.applyAxisAngle(v(1, 0), -LOOK.galaxy.tilt);
const MIDDLE = -0.7, SPIN = 0.09;

/** Turns a flat icon into lines that neurons can follow: along its edge, or straight across its inside. */
const trace = (icon: string) => {
  // three.js reads the icon itself: asking the browser for each point froze the page for over a second
  const pieces = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${icon}"/></svg>`).paths.flatMap((p) => p.subPaths);
  const step = pieces.reduce((sum, p) => sum + p.getLength(), 0) / 900;
  const outlines = pieces.map((p) => p.getSpacedPoints(Math.max(8, Math.round(p.getLength() / step))).slice(0, -1).map(({ x, y }): [number, number] => [x, y]));
  const sides = outlines.flatMap((o) => o.map((from, i) => [from, o[(i + 1) % o.length]] as const));
  const ys = sides.map(([a]) => a[1]), top = Math.min(...ys), bottom = Math.max(...ys), rows = 56;
  const inside = Array.from({ length: rows }, (_, row) => {
    const y = top + ((bottom - top) * (row + 0.5)) / rows;
    const hits = sides.filter(([a, b]) => a[1] > y !== b[1] > y).map(([a, b]) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])).sort((a, b) => a - b);
    return hits.flatMap((x, i) => (i % 2 || i + 1 === hits.length ? [] : [{ y, from: x, to: hits[i + 1] }]));
  }).flat();
  const starts = outlines.flatMap((o) => o.map((_, i) => ({ o, i })));
  return {
    /** Neuron n of total follows its own stretch of the edge. */
    edge: (n: number, total: number) => {
      const { o, i } = starts[Math.floor((n / total) * starts.length)];
      return (t: number) => o[(i + Math.round(t * 40)) % o.length];
    },
    across: (n: number) => {
      const { y, from, to } = inside[n % inside.length];
      return (t: number): [number, number] => [from + (to - from) * t, y];
    },
  };
};

/** Where each cell of the number network sits, layer by layer. */
export const cellAt = [
  (j: number) => v(-2.3, 1.35 - Math.floor(j / 28) * 0.1, ((j % 28) - 13.5) * 0.1),
  (j: number) => v(-0.5, 1.2 - Math.floor(j / 8) * 0.16, ((j % 8) - 3.5) * 0.24),
  (j: number) => v(0.95, 0.95 - Math.floor(j / 8) * 0.27, ((j % 8) - 3.5) * 0.22),
  (j: number) => v(2.3, 1.62 - j * 0.36),
];

/** Wires for when the trained network cannot be downloaded: every cell gets some. */
const EVEN = Array.from({ length: NEURONS }, (_, f): Wire => [f % 3, f % LAYERS[(f % 3) + 1], (f * 37) % LAYERS[f % 3]]);

/** Marks neurons that go dark on the far side, so a shape looks solid. */
export const SOLID = 101;

/** How tightly the folds of the Python brain are packed. */
export const FOLDS = 4.3;
/** The height of a brain's surface at a point: 0 at the bottom of a fold. q is how tightly folds are packed. */
export const fold = (p: THREE.Vector3, q: number) =>
  Math.sin(p.x * q + 1.7 * Math.sin(p.y * q * 0.62 + 0.6) + 1.1 * Math.sin(p.z * q * 0.8)) +
  Math.sin(p.y * q * 1.05 + 1.6 * Math.sin(p.z * q * 0.55 + 2) + Math.sin(p.x * q * 0.5));

/** The smaller projects stand three by three. */
const shelf = (i: number) => v(((i % 3) - 1) * 1.45, (1 - Math.floor(i / 3)) * 1.4);

type Label = { shape: ShapeName; text: string; at: THREE.Vector3; kind?: "big" | "digit"; href?: string; /** Follows this moving part. */ move?: number };
/** Filled in when the year is built, as the numbers may still be on their way. */
const BUSIEST: Label = { shape: "year", text: "", at: v(0, 0), kind: "big" };
export const LABELS: Label[] = [
  ...GATES.map(({ name, at }) => ({ shape: "road" as const, text: name, at: at.clone().add(v(0, 1.62)), kind: "big" as const })),
  { shape: "split", text: "One big app", at: v(-1.25, -1.5), kind: "big" },
  { shape: "split", text: "Small services", at: v(1.45, -2.0), kind: "big" },
  { shape: "funnel", text: "Messy errors", at: v(1.5, 1.6), kind: "big" },
  { shape: "funnel", text: "Clear reasons", at: v(0, -2.2), kind: "big" },
  { shape: "gears", text: "Office work", at: v(-1.85, -0.95), kind: "big" },
  { shape: "gears", text: "Done", at: v(1.9, -0.95), kind: "big" },
  ...TOOLS.map(({ name }, i) => ({ shape: "hub" as const, text: name, move: 1 + i, at: toolAt[i].clone().add(faceHub(v(0, toolAt[i].z < -1 ? 0.6 : -0.6))) })),
  { shape: "hub", text: "TestDino", at: faceHub(v(0, -0.85)), kind: "big" },
  { shape: "triage", text: "One test failed", at: v(-1.1, -2.0, -0.4) },
  { shape: "triage", text: "Here’s why", at: v(1.75, 1.5, 0.5), kind: "big" },
  ...Array.from({ length: 10 }, (_, i) => ({ shape: "net" as const, text: String(i), at: cellAt[3](i).add(v(0.28, 0)), kind: "digit" as const })),
  { shape: "mountain", text: "You, by December", at: v(0.1, (height(0.12, 0) - 1.6) * MOUNTAIN + 0.8), kind: "big", move: 9 },
  { shape: "labs", text: "12 broken labs, one cause", at: v(-0.55, -1.9), kind: "big" },
  { shape: "labs", text: "Not related", at: v(2.05, -1.5) },
  { shape: "rocket", text: "An idea", at: v(1.75, -1.55, 0), kind: "big" },
  { shape: "rocket", text: "Live", at: v(0.62, 1.85), kind: "big", move: 1 },
  { shape: "plug", text: "Your AI", at: v(-1.25, 0.95), kind: "big", move: 1 },
  { shape: "plug", text: "TestDino", at: v(1.28, -1.15), kind: "big" },
  { shape: "dino", text: "What failed?", at: v(-1.55, 1.575, 0.25), kind: "big", move: 3 },
  { shape: "dino", text: "Found it!", at: v(-0.8, 0.695, 0.25), kind: "big", move: 4 },
  { shape: "prism", text: "Raw errors", at: v(-1.8, 0.85), kind: "big" },
  ...["Real bug", "UI change", "Flaky", "Not sure"].map((text, i) => ({ shape: "prism" as const, text, at: v(1.95, 1.17 - i * 0.77), kind: "big" as const })),
  { shape: "compass", text: "Company", at: v(0, 1.88), kind: "big" },
  { shape: "compass", text: "Questions", at: v(2.02, 0.32), kind: "big" },
  { shape: "compass", text: "Flashcards", at: v(0, -1.88), kind: "big" },
  { shape: "compass", text: "Plan", at: v(-1.98, 0), kind: "big" },
  { shape: "iceberg", text: "The app you see", at: v(1.35, 1.5), kind: "big", move: 1 },
  { shape: "iceberg", text: "AI", at: v(0, 0.14, 1.2), kind: "big", move: 1 },
  { shape: "iceberg", text: "Servers", at: v(0, -0.5, 1.3), kind: "big", move: 1 },
  { shape: "iceberg", text: "Databases", at: v(0, -1.3, 0.9), kind: "big", move: 1 },
  { shape: "year", text: "January", at: v(-1.95, -1.55, 1) },
  { shape: "year", text: "December", at: v(2.0, -1.55, 1) },
  BUSIEST,
  ...SOCIALS.map((s, i) => ({ shape: "galaxy" as const, text: s.name, at: faceOut(floats[i].clone()), href: s.href })),
  ...SMALLER.map((s, i) => ({ shape: "small" as const, text: s.name, at: shelf(i), href: s.code })),
  { shape: "pin", text: "You", at: v(2.0, 0.65), kind: "big", move: 5 },
  { shape: "pin", text: "Your fuel", at: v(-0.75, 1.15), kind: "big", move: 1 },
];

/** Gives a function that works out one shape. Doing all of them at once would keep the first visitor waiting. */
export const shapeMaker = () => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const between = (a: number, b: number) => a + rnd() * (b - a);
  const inBall = (r: number) => v(between(-1, 1), between(-1, 1), between(-1, 1)).normalize().multiplyScalar(r * Math.cbrt(rnd()));
  const facing = () => inBall(1).normalize();

  // One picture row per 1024 points, so the graphics card can look any point up.
  const width = 1024;
  const rows = Math.ceil((NEURONS * POINTS) / width);
  let places = new Float32Array(), colours = new Uint8Array(), wires: Wire[] = [];
  const makers: Partial<Record<ShapeName, () => void>> = {};
  const put = (f: number, line: THREE.Vector3[], c: THREE.Color, region = 255, spin = 0) => {
    line.forEach((p, k) => places.set([p.x, p.y, p.z, spin], (f * POINTS + k) * 4));
    colours.set([c.r * 255, c.g * 255, c.b * 255, region], f * 4);
  };
  const along = (fn: (t: number) => THREE.Vector3) => Array.from({ length: POINTS }, (_, k) => fn(k / (POINTS - 1)));
  const curve = (...p: THREE.Vector3[]) => new THREE.CatmullRomCurve3(p).getPoints(POINTS - 1);
  /** An arc wrapped round a ball: many of these make a ball of thread. */
  const thread = (at: THREE.Vector3, r: number, sweep = 3.2) => {
    const a = facing();
    const b = facing().cross(a).normalize();
    return along((t) => at.clone().addScaledVector(a, Math.cos(t * sweep) * r).addScaledVector(b, Math.sin(t * sweep) * r));
  };
  /** Travels along a path, then wraps round a ball at its end. */
  const wireTo = (path: (t: number) => THREE.Vector3, at: THREE.Vector3, r: number) => {
    const a = path(1).sub(at).normalize();
    const b = facing().cross(a).normalize();
    return along((t) => (t < 0.62 ? path(t / 0.62) : at.clone().addScaledVector(a, Math.cos(((t - 0.62) / 0.38) * 3.3) * r).addScaledVector(b, Math.sin(((t - 0.62) / 0.38) * 3.3) * r)));
  };
  /** A piece of a thick cable that follows a flat path. */
  const cable = (path: (t: number) => THREE.Vector3, r: number, length: number) => {
    const a = between(0, 6.28), d = r * Math.sqrt(rnd()), twist = between(-2, 2), start = between(0, 1 - length);
    return along((k) => {
      const t = start + k * length;
      const p = path(t);
      const n = path(Math.min(1, t + 0.005)).sub(path(Math.max(0, t - 0.005))).normalize();
      return p.add(v(-n.y * Math.cos(a + twist * t) * d, n.x * Math.cos(a + twist * t) * d, Math.sin(a + twist * t) * d));
    });
  };

  // The brain: neurons walk along the folds of a wrinkly surface.
  const walk = (centre: THREE.Vector3, r: THREE.Vector3, q: number, length: number, flat: boolean, inFold = false) => {
    let d = facing();
    // A walk mostly stays at the height it starts at, so start inside a fold
    for (let i = 0; inFold && i < 14 && Math.abs(fold(v(d.x * r.x, d.y * r.y * (flat && d.y < 0 ? 0.62 : 1), d.z * r.z), q)) > 0.2; i++) d = facing();
    const off = inBall(0.03);
    const low = flat && inFold ? 0.62 : 1; // the underside is flatter
    const G = (x: number, y: number, z: number) => fold(v(x * r.x, y * r.y * (y < 0 ? low : 1), z * r.z), q);
    const slope = () => {
      const g = G(d.x, d.y, d.z);
      return v(G(d.x + 0.02, d.y, d.z) - g, G(d.x, d.y + 0.02, d.z) - g, G(d.x, d.y, d.z + 0.02) - g);
    };
    return along(() => {
      const p = v(d.x * r.x, d.y * r.y, d.z * r.z);
      if (flat && p.y < 0) p.y *= 0.62;
      p.multiplyScalar(1 + 0.075 * Math.min(1, Math.abs(fold(p, q))));
      d.addScaledVector(slope().cross(d).normalize(), length / POINTS).normalize();
      return p.add(centre).add(off);
    });
  };
  /** Like a real brain scan: colour follows the direction a neuron runs. */
  const byDirection = (line: THREE.Vector3[]) => {
    const d = line[9].clone().sub(line[0]);
    const w = [d.x, d.y, d.z].map((n) => (Math.abs(n) / (Math.abs(d.x) + Math.abs(d.y) + Math.abs(d.z) + 1e-6)) ** 2);
    const c = new THREE.Color(0, 0, 0);
    [PINK, BLUE, GOLD].forEach((base, i) => c.add(base.clone().multiplyScalar(w[i])));
    return rnd() < 0.16 ? GREEN : c.multiplyScalar(1 / Math.max(c.r, c.g, c.b));
  };
  makers.brain = () => {
    for (let f = 0; f < NEURONS; f++) {
      const side = f % 2 ? 1 : -1;
      const u = f / NEURONS;
      let line: THREE.Vector3[];
      let region: number;
      if (u < 0.62) {
        line = walk(v(0, 0.28, side * 0.5), v(2.0, 1.32, 0.86), 6.4, 0.95, true);
        region = line[14].x > 0.7 ? 3 : line[14].x < -0.95 ? 5 : 1;
      } else if (u < 0.72) {
        line = walk(v(0.42, -0.5, side * 0.86), v(1.15, 0.46, 0.46), 7, 1.1, false);
        region = 0;
      } else if (u < 0.82) {
        const y = between(-0.95, 0.95), a = between(0, 6.28), s = Math.sqrt(1 - y * y), layer = (Math.round(y * 9) / 9) * 0.42;
        line = along((t) => v(-1.32 + Math.cos(a + t * 1.7) * s * 0.66, -0.86 + layer + between(-0.01, 0.01), Math.sin(a + t * 1.7) * s * 0.86));
        region = 4;
      } else if (u < 0.87) {
        const a = between(0, 6.28), r = between(0.05, 0.19), x = Math.cos(a) * r, z = Math.sin(a) * r;
        line = curve(v(-0.25 + x * 1.8, -0.35, z * 1.8), v(-0.6 + x, -1.05, z), v(-0.78 + x * 0.8, -1.95 + between(-0.12, 0.12), z * 0.8));
        region = 2;
      } else {
        const d = facing();
        d.y = Math.abs(d.y);
        line = curve(v(-0.2, -0.2, 0).add(inBall(0.15)), v(d.x * 0.7, 0.15 + d.y * 0.5, d.z * 0.4), v(d.x * 1.75, 0.28 + d.y * 1.1, d.z * 1.1));
        region = 2;
      }
      put(f, line, byDirection(line), region);
    }
  };

  const digitCurve = ([l, i, j]: [number, number, number]) => {
    const a = cellAt[l](j), b = cellAt[l + 1](i), mid = (a.x + b.x) / 2;
    return new THREE.CubicBezierCurve3(a, v(mid, a.y, a.z), v(mid, b.y, b.z), b).getPoints(POINTS - 1);
  };
  const path2 = (...p: [number, number][]) => {
    const c = new THREE.CatmullRomCurve3(p.map(([x, y]) => v(x, y)));
    return (t: number) => c.getPoint(t);
  };
  const letters = [
    path2([-1.7, 1.75], [-1.7, 0.2], [-1.7, -1.45]),
    path2([-1.7, -0.2], [-1.35, 0.42], [-0.85, 0.52], [-0.4, 0.2], [-0.3, -0.5], [-0.3, -1.45]),
    path2([1.05, 0.55], [1.05, -0.4], [1.05, -1.45]),
  ];
  const labAt = Array.from({ length: 12 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 12, a = i * 2.4, s = Math.sqrt(1 - y * y);
    return v(-0.55 + Math.cos(a) * s * 1.15, y * 1.15, Math.sin(a) * s * 1.15);
  });
  const strayAt = [v(2.2, 1.35, -0.3), v(2.45, 0.15, 0.4), v(1.9, -0.95, 0)];

  // The year: every day gets a few neurons, standing as tall as that day was busy
  makers.year = () => {
    const topDay = Math.max(...year.days), busiest = year.days.indexOf(topDay);
    BUSIEST.text = `Busiest day: ${dayName(busiest)}`;
    BUSIEST.at.copy(dayAt(busiest)).add(v(busiest < 120 ? 0.6 : -0.6, tower(topDay) + 0.2));
    BUSIEST.move = 1 + month(busiest);
    for (let f = 0; f < NEURONS; f++) {
      const day = f % year.days.length, count = year.days[day], base = dayAt(day), tall = tower(count);
      const x = base.x + between(-0.035, 0.035), z = base.z + between(-0.06, 0.06);
      const c = count ? BLUE.clone().lerp(PINK, Math.min(1, Math.sqrt(count / topDay) * 1.5)).lerp(GOLD, Math.max(0, Math.sqrt(count / topDay) * 1.8 - 0.9)) : PALE.clone().multiplyScalar(0.3);
      put(f, count ? along((t) => v(x, base.y + t * tall, z)) : along((t) => v(base.x + (t - 0.5) * 0.07, base.y, z)), c, FIRST + 1 + month(day));
    }
  };

  makers.net = () => {
    for (let f = 0; f < NEURONS; f++) put(f, digitCurve(wires[f % wires.length]), [PINK, BLUE, GOLD, GREEN][f % 4]);
  };

  makers.hi = () => {
    for (let f = 0; f < NEURONS; f++) {
      const u = rnd() * 9;
      const line = u > 8.3 ? thread(v(1.05, 1.35), 0.33, 3) : cable(letters[u < 3.2 ? 0 : u < 6.3 ? 1 : 2], 0.25, between(0.25, 0.4));
      put(f, line, PINK.clone().lerp(BLUE, THREE.MathUtils.clamp(line[14].x * 0.34 + 0.55, 0, 1)));
    }
  };

  // Twelve broken labs held together as one problem, three strays left alone
  makers.labs = () => {
    for (let f = 0; f < NEURONS; f++) {
      const u = f / NEURONS;
      if (u < 0.2) put(f, thread(v(-0.55, 0), 1.62, 1.5), BLUE);
      else if (u < 0.3) put(f, thread(v(-0.55, 0), 0.34), GOLD);
      else if (u < 0.88) {
        const at = labAt[f % 12], from = v(-0.55, 0).add(inBall(0.28)), bow = inBall(0.3), end = at.clone().addScaledVector(facing(), 0.2);
        put(f, wireTo((t) => from.clone().lerp(end, t).addScaledVector(bow, Math.sin(t * Math.PI)), at, 0.2), PINK);
      } else put(f, thread(strayAt[f % 3], 0.2), PALE.clone().multiplyScalar(0.45));
    }
  };

  // A snapped wire, for pages that do not exist
  makers.lost = () => {
    for (let f = 0; f < NEURONS; f++) {
      const s = f % 2 ? 1 : -1, e = inBall(0.62), a = inBall(0.13), reach = between(0.25, 0.75);
      put(f, curve(v(s * between(2.2, 3), a.y + s * 0.2, a.z), v(s * 1.7, a.y, a.z), v(s * 1.15, a.y * 1.3, a.z * 1.3), v(s * (1.15 - reach), e.y * reach * 1.5 - reach * 0.2, e.z * reach * 1.4)), s > 0 ? BLUE : PINK);
    }
  };

  // The galaxy: neurons follow two spiral arms round a bright middle, and the icons float above it
  makers.galaxy = () => {
    const icons = SOCIALS.map((s) => trace(s.icon));
    const iconColours = [PALE, BLUE, GREEN, PINK];
    const spread = () => (rnd() + rnd() + rnd() - 1.5) / 1.5; // mostly near 0, sometimes out to 1
    for (let f = 0; f < NEURONS; f++) {
      const kind = f % 13, which = Math.floor(f / 13) % 4, n = Math.floor(f / 52);
      const floating = (x: number, y: number, z = 0) => faceOut(floats[which].clone().add(v(x, y, z)));
      if (kind === 0) {
        // Half stream up from the middle to the icon, half make the ring round it
        const r = 0.43 + between(-0.012, 0.012), start = between(0, 6.283), at = floats[which], to = floating(-at.x * 0.13, -0.41), off = inBall(0.06);
        const stream = new THREE.QuadraticBezierCurve3(v(0, MIDDLE).add(off), faceOut(v(at.x * 0.9, -0.1, 0.3)).add(off), to);
        put(f, n % 2 ? stream.getPoints(POINTS - 1) : along((t) => floating(Math.sin(start + t * 2.4) * r, Math.cos(start + t * 2.4) * r)), iconColours[which].clone().multiplyScalar(n % 2 ? 0.16 : 0.4));
      } else if (kind > 3 && kind < 8) {
        // The icon itself: some neurons follow its edge, the rest fill it in
        const line = kind === 4 ? icons[which].edge(n, NEURONS / 52) : icons[which].across(n * 3 + kind - 5), deep = between(-0.02, 0.02);
        put(f, along((t) => { const [x, y] = line(t); return floating(((x - 12) / 24) * 0.63, ((12 - y) / 24) * 0.63, deep); }), iconColours[which].clone().multiplyScalar(kind === 4 ? 0.95 : 0.7));
      } else if (kind === 1) {
        const r = between(0.05, 0.34), a = between(0, 6.283), y = MIDDLE + spread() * 0.16 * (1 - r);
        put(f, along((t) => v(Math.cos(a + t * 3) * r, y, Math.sin(a + t * 3) * r)), GOLD.clone().lerp(PALE, 0.4).multiplyScalar(0.3), 255, SPIN);
      } else {
        const from = 0.22 + 1.75 * rnd() ** 0.85, arm = (f % 2) * Math.PI + spread() * (kind > 10 ? 1.6 : 0.7), y = MIDDLE + spread() * 0.1;
        const far = from / 1.97, c = far < 0.4 ? GOLD.clone().lerp(PINK, far / 0.4) : far < 0.7 ? PINK.clone().lerp(VIOLET, (far - 0.4) / 0.3) : VIOLET.clone().lerp(BLUE, (far - 0.7) / 0.3);
        put(f, along((t) => { const r = from * (1 + t * 0.22), a = arm + 2.3 * Math.log(r / 0.2); return v(Math.cos(a) * r, y, Math.sin(a) * r); }), c.multiplyScalar(0.35 + 0.5 * far), 255, SPIN);
      }
    }
  };

  // The iceberg on About: people see the tip, and most of it is underneath
  makers.iceberg = () => {
    const WATER = 0.72, SIDES = 9;
    const levels = [[1.95, 0.04], [1.6, 0.27], [1.15, 0.52], [WATER, 0.82], [0.2, 1.38], [-0.4, 1.62], [-1.0, 1.3], [-1.55, 0.78], [-2.0, 0.06]];
    const corners = levels.map(([y, r], l) => Array.from({ length: SIDES }, (_, i) => {
      const a = ((i + (l % 2) / 2 + between(-0.22, 0.22)) / SIDES) * Math.PI * 2, wide = r * between(0.86, 1.16);
      return v(Math.cos(a) * wide, y + (y === WATER ? 0 : between(-0.1, 0.1)), Math.sin(a) * wide * 0.8);
    }));
    const faces = levels.slice(1).flatMap((_, l) => Array.from({ length: SIDES }, (_, i) => {
      const next = (i + 1) % SIDES, [a, b, c, d] = [corners[l][i], corners[l][next], corners[l + 1][i], corners[l + 1][next]];
      return l % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]];
    }).flat());
    const sizes = faces.map(([a, b, c]) => b.clone().sub(a).cross(c.clone().sub(a)).length());
    const allFaces = sizes.reduce((x, y) => x + y);
    const iceColour = (y: number) => (y > WATER ? PALE : y > -0.15 ? VIOLET.clone().lerp(PINK, 0.35) : y > -0.95 ? BLUE : GREEN);
    for (let f = 0; f < NEURONS; f++) {
      if (f % 7 === 0) {
        // Water: long gentle waves
        const z = between(-1.7, 1.7), from = between(-2.35, 1.4), long = between(0.6, 1.3);
        put(f, along((t) => { const x = from + t * long; return v(x, WATER + 0.035 * Math.sin(x * 5 + z * 4), z); }), BLUE.clone().multiplyScalar(0.5), FIRST + 2);
        continue;
      }
      let pick = rnd() * allFaces, i = 0;
      while (pick > sizes[i] && i < faces.length - 1) pick -= sizes[i++];
      const turn = f % 3, a = faces[i][turn], b = faces[i][(turn + 1) % 3], c = faces[i][(turn + 2) % 3];
      const middle = a.clone().add(b).add(c).divideScalar(3), facingUs = middle.z > 0;
      // Half follow the edges, half shade the face
      const edge = f % 2 === 0, k = edge ? 0 : rnd() * 0.9, off = edge ? inBall(0.012) : v(0, 0);
      const from = a.clone().lerp(c, k).add(off), to = b.clone().lerp(c, k).add(off);
      put(f, along((t) => from.clone().lerp(to, t)), iceColour(middle.y).clone().multiplyScalar((edge ? 1 : 0.7) * (facingUs ? 1 : 0.15)), FIRST + 1);
    }
  };

  // The opening screen: a brain written in Python. The letters are in python.ts. These neurons run in the folds between them
  makers.python = () => {
    for (let f = 0; f < NEURONS; f++) {
      const u = f / NEURONS, side = f % 2 ? 1 : -1;
      if (u < 0.86) {
        const low = u > 0.7, at = low ? v(0.42, -0.5, side * 0.84) : v(0, 0.28, side * 0.5), size = low ? v(1.15, 0.46, 0.46) : v(2.0, 1.32, 0.86);
        let line = walk(at.clone(), size, FOLDS, low ? 0.7 : 0.9, !low, true);
        for (let i = 0; i < 4 && Math.abs(fold(line[14].clone().sub(at), FOLDS)) > 0.2; i++) line = walk(at.clone(), size, FOLDS, low ? 0.7 : 0.9, !low, true); // a few drift out: walk those again
        put(f, line.map((p) => p.sub(at).multiplyScalar(0.96).add(at)), VIOLET.clone().lerp(PINK, 0.35).multiplyScalar(0.42), SOLID);
      } else if (u < 0.94) {
        const y = Math.round(between(-0.9, 0.9) * 6) / 6, a = between(0, 6.283), wide = Math.sqrt(1 - y * y);
        put(f, along((t) => v(-1.3 + Math.cos(a + t * 1.7) * wide * 0.66, -0.84 + y * 0.43, Math.sin(a + t * 1.7) * wide * 0.86)), GOLD.clone().multiplyScalar(0.5), SOLID);
      } else {
        const a = between(0, 6.283);
        put(f, along((t) => v(-0.45 - t * 0.12 + Math.cos(a) * 0.17, -0.5 - t * 1.45, Math.sin(a) * 0.17)), BLUE.clone().multiplyScalar(0.6));
      }
    }
  };

  // Pens for the two pictures below
  type Stroke = { c: THREE.Curve<THREE.Vector3>; long: number };
  const bent = (...p: [number, number][]) => { const c = new THREE.CatmullRomCurve3(p.map(([x, y]) => v(x, y))); return { c, long: c.getLength() }; };
  const lines = (...p: [number, number][]) => {
    const c = new THREE.CurvePath<THREE.Vector3>();
    p.slice(1).forEach(([x, y], i) => c.add(new THREE.LineCurve3(v(...p[i]), v(x, y))));
    return { c, long: c.getLength() };
  };
  const round = (x: number, y: number, r: number) => bent(...Array.from({ length: 25 }, (_, i): [number, number] => [x + Math.cos(i * Math.PI / 12) * r, y + Math.sin(i * Math.PI / 12) * r]));
  const frame = (l: number, b: number, r: number, t: number) => lines([l, b], [r, b], [r, t], [l, t], [l, b]);
  // One little object for each of the smaller projects, in the order of SMALLER
  makers.small = () => {
    const petals = bent(...Array.from({ length: 97 }, (_, i): [number, number] => { const a = (i / 96) * Math.PI * 2, r = 0.22 + 0.4 * Math.abs(Math.sin(a * 3)) ** 0.7; return [Math.cos(a) * r, 0.35 + Math.sin(a) * r]; }));
    const objects: [THREE.Color, Stroke[], THREE.Color, Stroke[]][] = [
      [BLUE, [frame(-0.95, -0.62, 0.95, 0.62)], GOLD, [lines([-0.95, 0.24], [0.95, 0.24]), lines([-0.65, -0.28], [-0.05, -0.28])]], // payment card
      [VIOLET, [frame(-0.65, -0.95, 0.65, 0.75), lines([-0.27, 0.75], [-0.27, 0.97], [0.27, 0.97], [0.27, 0.75])], GREEN, [lines([-0.34, -0.1], [-0.08, -0.38], [0.38, 0.24])]], // checklist
      [BLUE, [frame(-0.95, -0.32, 0.95, 0.82), lines([0, -0.32], [0, -0.75]), lines([-0.45, -0.75], [0.45, -0.75])], PINK, [lines([-0.35, 0.45], [-0.6, 0.25], [-0.35, 0.05]), lines([0.35, 0.45], [0.6, 0.25], [0.35, 0.05])]], // computer
      [GOLD, [round(0, 0, 0.88), round(0, 0, 0.7)], TOOL_COLOURS[0], [bent([0.28, 0.27], [0, 0.4], [-0.27, 0.22], [0, 0], [0.27, -0.22], [0, -0.4], [-0.28, -0.27]), lines([0, 0.55], [0, -0.55])]], // gold coin
      [PINK, [frame(-0.95, -0.64, 0.95, 0.64)], PALE, [lines([-0.95, 0.64], [0, -0.08], [0.95, 0.64])]], // envelope
      [GREEN, [lines([-0.62, 0.38], [-0.78, -0.88], [0.78, -0.88], [0.62, 0.38], [-0.62, 0.38])], PALE, [bent([-0.32, 0.12], [-0.32, 0.6], [0, 0.88], [0.32, 0.6], [0.32, 0.12])]], // shopping bag
      [TOOL_COLOURS[0], [bent([-0.62, 0.2], [-0.58, -0.35], [-0.3, -0.62], [0.1, -0.62], [0.38, -0.35], [0.42, 0.2]), lines([-0.62, 0.2], [0.42, 0.2]), bent([0.42, 0.08], [0.78, 0.05], [0.72, -0.3], [0.36, -0.33]), lines([-0.72, -0.82], [0.55, -0.82])], PALE, [bent([-0.3, 0.38], [-0.42, 0.55], [-0.2, 0.72], [-0.32, 0.92]), bent([0.1, 0.38], [-0.02, 0.55], [0.2, 0.72], [0.08, 0.92])]], // coffee cup
      [PALE, [lines([-0.95, -0.12], [-0.7, -0.6], [0.7, -0.6], [0.98, -0.02], [-0.95, -0.12]), lines([-0.6, -0.1], [-0.6, 0.2], [0.6, 0.2], [0.6, -0.05]), ...[-0.4, 0, 0.4].map((x) => lines([x - 0.1, 0.2], [x - 0.1, 0.68], [x + 0.1, 0.68], [x + 0.1, 0.2]))], BLUE, [bent([-1, -0.78], [-0.75, -0.7], [-0.5, -0.82], [-0.25, -0.7], [0, -0.82], [0.25, -0.7], [0.5, -0.82], [0.75, -0.7], [1, -0.78])]], // ship
      [PINK, [petals], GREEN, [bent([0, -0.28], [0.04, -0.6], [0, -0.98]), bent([0.02, -0.7], [0.3, -0.45], [0.5, -0.5], [0.3, -0.75], [0.02, -0.72]), round(0, 0.35, 0.13)]], // flower
    ];
    for (let f = 0; f < NEURONS; f++) {
      const i = f % 9, [main, body, second, detail] = objects[i], strokes = [...body, ...detail];
      let pick = rnd() * strokes.reduce((sum, s) => sum + s.long, 0), n = 0;
      while (n < strokes.length - 1 && pick > strokes[n].long) pick -= strokes[n++].long;
      // Drawn twice, front and back, with short ties between, so each object has thickness
      const { c, long } = strokes[n], part = Math.min(1, 0.8 / long), from = rnd() * (1 - part), off = inBall(0.02), deep = f % 2 ? 0.2 : -0.2, tie = f % 11 === 0;
      const line = along((t) => (tie ? c.getPointAt(from).setZ(0.2 - t * 0.4) : c.getPointAt(Math.min(1, from + t * part)).setZ(deep)).add(off).multiplyScalar(0.5).add(shelf(i)));
      put(f, line, (n < body.length ? main : second).clone().multiplyScalar(tie ? 0.35 : f % 2 ? 0.85 : 0.35), i);
    }
  };

  // Test triage: a test report with one red cross, and a magnifying glass that finds the bug behind it
  makers.triage = () => {
    const LENS = v(0.7, 0.25, 0.5), RIM = 1.12, ROWS = [1.4, 0.83, 0.25, -0.33, -0.9, -1.45], FAILED = 2;
    const report: [Stroke, THREE.Color][] = [[frame(-2.0, -1.8, 1.0, 1.8), BLUE], [frame(-2.0, -1.8, 1.0, 1.8), BLUE]];
    ROWS.forEach((y, i) => {
      if (i === FAILED) for (let n = 0; n < 3; n++) report.push([lines([-1.78, y + 0.17], [-1.44, y - 0.17]), PINK], [lines([-1.78, y - 0.17], [-1.44, y + 0.17]), PINK]);
      else report.push([lines([-1.76, y], [-1.65, y - 0.12], [-1.44, y + 0.14]), GREEN]);
      report.push([lines([-1.2, y], [[0.6, 0.2, 0.6, 0.3, 0.65, 0.1][i], y]), i === FAILED ? PINK : PALE]);
    });
    const reportLong = report.reduce((sum, [s]) => sum + s.long, 0);
    const underLens = (p: THREE.Vector3) => Math.hypot(p.x - LENS.x, p.y - LENS.y) < RIM + 0.12;
    const leg = (side: number, n: number) => bent([side * 0.3, 0.2 - n * 0.24], [side * 0.56, 0.32 - n * 0.3], [side * 0.74, 0.3 - n * 0.44], [side * 0.84, 0.44 - n * 0.52]);
    const limbs = [1, -1].flatMap((side) => [0, 1, 2].map((n) => leg(side, n)).concat(bent([side * 0.08, 0.66], [side * 0.16, 0.84], [side * 0.34, 0.92])));
    /** Turns the bug a little and puts it in the glass. */
    const inGlass = (p: THREE.Vector3) => p.multiplyScalar(0.92).applyAxisAngle(v(0, 0, 1), -0.45).add(LENS).add(v(0.02, -0.04));
    for (let f = 0; f < NEURONS; f++) {
      const u = f / NEURONS;
      if (u < 0.4) {
        let line: THREE.Vector3[], colour: THREE.Color;
        do {
          let pick = rnd() * reportLong, n = 0;
          while (n < report.length - 1 && pick > report[n][0].long) pick -= report[n++][0].long;
          const { c, long } = report[n][0], part = Math.min(1, 0.4 / long), from = rnd() * (1 - part), off = inBall(0.025);
          colour = report[n][1];
          line = along((t) => c.getPointAt(Math.min(1, from + t * part)).setZ(-0.4).add(off));
        } while (line.some(underLens));
        put(f, line, colour.clone().multiplyScalar(colour === PINK ? 1 : 0.7));
      } else if (u < 0.6) {
        // The rim: a solid ring
        const a = between(0, 6.283), b = between(0, 6.283), twist = between(-1.5, 1.5);
        put(f, along((t) => { const r = RIM + Math.cos(b + t * twist) * 0.07, g = a + t * 1.3; return v(LENS.x + Math.cos(g) * r, LENS.y + Math.sin(g) * r, LENS.z + Math.sin(b + t * twist) * 0.12); }), GOLD.clone().multiplyScalar(0.8));
      } else if (u < 0.69) {
        const d = v(0.72, -0.69).normalize(), from = LENS.clone().addScaledVector(d, RIM + 0.06), to = LENS.clone().addScaledVector(d, RIM + 1.25);
        put(f, cable((t) => from.clone().lerp(to, t), u < 0.62 ? 0.07 : 0.12, 0.9), TOOL_COLOURS[0].clone().multiplyScalar(0.8));
      } else if (u < 0.71) {
        // A glint on the glass
        const a = between(1.9, 2.3), r = RIM - 0.16 + between(-0.03, 0.03);
        put(f, along((t) => v(LENS.x + Math.cos(a + t * 0.5) * r, LENS.y + Math.sin(a + t * 0.5) * r, LENS.z)), PALE.clone().multiplyScalar(0.4));
      } else if (u < 0.86) {
        // The bug: a round shell, with a line down its back, and a head
        const head = f % 6 === 0, a = between(0, 6.283), lift = Math.sqrt(rnd());
        const at = (g: number) => (head ? v(Math.cos(g) * 0.2 * lift, 0.56 + Math.sin(g) * 0.15 * lift, Math.sqrt(1 - lift * lift) * 0.12) : v(Math.cos(g) * 0.4 * lift, -0.08 + Math.sin(g) * 0.55 * lift, Math.sqrt(1 - lift * lift) * 0.3));
        put(f, along((t) => inGlass(at(a + t * 1.6))), PINK.clone().multiplyScalar(head ? 1 : 0.8));
      } else if (u < 0.95) {
        const { c } = limbs[f % limbs.length], off = inBall(0.022);
        put(f, along((t) => inGlass(c.getPointAt(t).add(off))), PINK);
      } else {
        const n = f % 5, spot = [[0.18, 0.12], [-0.18, 0.12], [0.18, -0.28], [-0.18, -0.28]][n], a = between(0, 6.283), r = 0.075 * Math.sqrt(rnd());
        put(f, along((t) => inGlass(spot ? v(spot[0] + Math.cos(a + t * 4) * r, spot[1] + Math.sin(a + t * 4) * r, 0.32) : v(between(-0.012, 0.012), 0.44 - t * 1.05, Math.sin(t * Math.PI) * 0.3 + 0.02))), GOLD.clone().multiplyScalar(0.9));
      }
    }
  };

  Object.assign(makers, drawWork({ between, inBall, along, thread, height, trace, share: (draw) => {
    for (let f = 0; f < NEURONS; f++) { const { line, colour, spin, move } = draw(f / NEURONS); put(f, line, colour, move ? FIRST + move : 255, spin); }
  } }));

  /** strongest: the wires of "net", from the trained network. Without them it gets evenly spread ones. */
  return (shape: ShapeName, strongest = EVEN) => {
    seed = 7;
    wires = strongest;
    places = new Float32Array(width * rows * 4);
    colours = new Uint8Array(NEURONS * 4);
    makers[shape]!();
    return { places, colours, width, rows };
  };
};
