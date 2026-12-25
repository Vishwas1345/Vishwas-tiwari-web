// Most of the pictures on the Work, Experience and Blog pages. Each is a list of parts, and the neurons are shared out by how big each part is.
import * as THREE from "three";
import type { ShapeName } from "./control";
import { SOCIALS } from "@/data";
import { TESTDINO, TOOL_ICONS } from "./logo";
import { AXLE, climb, ROUTE, STEPS, SWING, WHEEL, WHEELS } from "./moves";

type V = THREE.Vector3;
/** size: how many neurons it gets. line: draws one of them. spin: how fast it turns round the middle. move: which motion in moves.ts it follows. */
type Part = { size: number; colour: THREE.Color; line: () => V[]; spin?: number; move?: number };
export type Pen = {
  between: (a: number, b: number) => number;
  inBall: (r: number) => V;
  along: (fn: (t: number) => V) => V[];
  thread: (at: V, r: number, sweep?: number) => V[];
  height: (x: number, z: number) => number;
  trace: (icon: string) => { edge: (n: number, total: number) => (t: number) => [number, number]; across: (n: number) => (t: number) => [number, number] };
  share: (draw: (at: number) => { line: V[]; colour: THREE.Color; spin?: number; move?: number }) => void;
};

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const colour = (c: string, bright = 1) => new THREE.Color(c).multiplyScalar(bright);
const PINK = "#ff2f7d", BLUE = "#19b8ff", GOLD = "#ffab1f", GREEN = "#2fe39b", PALE = "#c3cbe6", VIOLET = "#a78bff", ORANGE = "#ff8a4c";

/** The tools round TestDino on the Experience page, on a circle that leans towards the visitor. */
const GITHUB = SOCIALS.find((s) => s.name === "GitHub")!.icon, ORBIT = 2.1;
export const HUB_TILT = 0.72;
export const TOOLS = [
  { name: "Claude", colour: ORANGE, icon: TOOL_ICONS.claude }, { name: "Cursor", colour: VIOLET, icon: TOOL_ICONS.cursor },
  { name: "Slack", colour: PINK, icon: TOOL_ICONS.slack }, { name: "GitHub", colour: GREEN, icon: GITHUB },
  { name: "Jira", colour: BLUE, icon: TOOL_ICONS.jira }, { name: "Linear", colour: "#ffd02e", icon: TOOL_ICONS.linear },
];
export const toolAt = TOOLS.map((_, i) => v(Math.cos((i / 6) * Math.PI * 2) * ORBIT, 0, -Math.sin((i / 6) * Math.PI * 2) * ORBIT));
/** Leans something back, so it still faces the visitor. */
export const faceHub = (p: V) => p.applyAxisAngle(v(1, 0), -HUB_TILT);

/** The road on the Experience page: a gate for each job, oldest first, and one for whatever comes next. */
export const GATES = [
  { name: "DotSquare AI", colour: BLUE, at: v(-1.5, -1.6, 1.2) },
  { name: "TestDino", colour: GREEN, at: v(0.2, -1.0, -0.3) },
  { name: "Next", colour: GOLD, at: v(1.75, -0.35, -2.0) },
];

/** The mountain is a little smaller than the ground it is cut from. */
export const MOUNTAIN = 0.82;

/** One function for each picture. Nothing is worked out until it is called. */
export const drawWork = ({ between, inBall, along, thread, height, trace, share }: Pen) => {
  const straight = (...p: V[]) => {
    const c = new THREE.CurvePath<V>();
    p.slice(1).forEach((to, i) => c.add(new THREE.LineCurve3(p[i], to)));
    return c;
  };
  const smooth = (...p: V[]) => new THREE.CatmullRomCurve3(p);
  /** Many short neurons laid along a path. more: extra neurons. fat: how thick the stroke is. */
  const stroke = (path: THREE.Curve<V>, c: THREE.Color, more = 1, fat = 0.02, piece = 0.5): Part => {
    const long = path.getLength(), part = Math.min(1, piece / long);
    return { size: long * more, colour: c, line: () => { const from = between(0, 1 - part), off = inBall(fat); return along((t) => path.getPointAt(Math.min(1, from + t * part)).add(off)); } };
  };
  const ball = (at: V, r: number, c: THREE.Color, size: number): Part => ({ size, colour: c, line: () => thread(at, r) });
  const ring = (at: V, r: number, c: THREE.Color, more = 1, axis: "x" | "z" = "z", fat = 0.015) =>
    stroke(smooth(...Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2, p = Math.cos(a) * r, q = Math.sin(a) * r; return at.clone().add(axis === "z" ? v(p, q) : v(0, p, q)); })), c, more, fat);
  /** A tube lying from left to right: rings, and lines along it. */
  const barrel = (from: number, to: number, y: number, r: number, c: string, rings: number, bright = 0.7): Part[] => [
    ...Array.from({ length: rings }, (_, i) => ring(v(from + ((to - from) * i) / (rings - 1), y), r, colour(c, i % (rings - 1) ? bright * 0.6 : bright), i % (rings - 1) ? 0.8 : 1.8, "x")),
    { size: (to - from) * r * 14, colour: colour(c, bright * 0.75), line: () => { const a = between(0, 6.283); return along((t) => v(from + (to - from) * t, y + Math.cos(a) * r, Math.sin(a) * r)); } },
  ];
  /** Something round, like a cup: [width, height] from bottom to top. */
  const turned = (profile: [number, number][], c: string, size: number, bright = 0.6, flat = 1): Part[] => {
    const wall = smooth(...profile.map(([r, y]) => v(r, y))), round = (p: V, a: number) => v(Math.cos(a) * p.x, p.y, Math.sin(a) * p.x * flat);
    return [
      { size, colour: colour(c, bright), line: () => { const a = between(0, 6.283); return along((t) => round(wall.getPoint(t), a)); } },
      { size, colour: colour(c, bright), line: () => { const p = wall.getPoint(between(0, 1)), a = between(0, 6.283); return along((t) => round(p, a + t * 1.5)); } },
      ...[0, 1].map((end): Part => ({ size: size * 0.4, colour: colour(c), line: () => { const p = wall.getPoint(end), a = between(0, 6.283); return along((t) => round(p, a + t * 1.5)); } })),
    ];
  };
  const tick = (at: V, r: number, c: string, more = 5): Part =>
    stroke(straight(v(-r, 0).add(at), v(-r * 0.3, -r * 0.7).add(at), v(r, r * 0.8).add(at)), colour(c), more, 0.018);
  /** Outline of a speech bubble. tail: where it leaves the bubble, and where it points. */
  const bubble = (l: number, b: number, R: number, T: number, [x, tx, ty]: [number, number, number], c: THREE.Color, z = 0.25, r = 0.2, more = 2.2): Part => {
    const s = new THREE.Shape(), w = r * 0.6;
    s.moveTo(l + r, b).lineTo(x - w, b).lineTo(tx, ty).lineTo(x + w, b).lineTo(R - r, b).absarc(R - r, b + r, r, -Math.PI / 2, 0, false).lineTo(R, T - r).absarc(R - r, T - r, r, 0, Math.PI / 2, false).lineTo(l + r, T).absarc(l + r, T - r, r, Math.PI / 2, Math.PI, false).lineTo(l, b + r).absarc(l + r, b + r, r, Math.PI, Math.PI * 1.5, false);
    return stroke(straight(...s.getSpacedPoints(120).map((p) => v(p.x, p.y, z))), c, more, 0.016);
  };
  /** The DotSquare AI logo: four overlapping discs. gap: from one middle to the next. */
  const dotSquare = (at: V, gap: number, size: number): Part[] => ([[-1, 1, "#4a5cff"], [1, 1, "#2f7bff"], [-1, -1, "#cfe2ff"], [1, -1, "#8fb8ff"]] as const).flatMap(([x, y, c]) => {
    const mid = v(x * gap / 2, y * gap / 2).add(at), r = gap * 0.74;
    return [ring(mid, r, colour(c), size), {
      size: size * 1.6, colour: colour(c, 0.45), line: () => { const h = between(-0.97, 0.97) * r, w = Math.sqrt(r * r - h * h); return along((t) => v((t * 2 - 1) * w, h).add(mid)); },
    }];
  });
  /** The twelve edges of a box. half: half its width, height and depth. */
  const box = (at: V, half: V, c: THREE.Color, turned = new THREE.Euler(), more = 1): Part[] => [0, 1, 2].flatMap((axis) => [-1, 1].flatMap((a) => [-1, 1].map((b) => {
    const end = (d: number) => { const p = [a, b]; p.splice(axis, 0, d); return v(p[0], p[1], p[2]).multiply(half).applyEuler(turned).add(at); };
    return stroke(straight(end(-1), end(1)), c, more, 0.01);
  })));
  const paint = (parts: Part[]) => {
    const total = parts.reduce((sum, p) => sum + p.size, 0);
    share((at) => {
      let pick = at * total, n = 0;
      while (n < parts.length - 1 && pick > parts[n].size) pick -= parts[n++].size;
      return { line: parts[n].line(), colour: parts[n].colour, spin: parts[n].spin, move: parts[n].move };
    });
  };

  const moving = (move: number, parts: Part[]): Part[] => parts.map((p) => ({ ...p, move }));

  let traced: ReturnType<typeof trace> | undefined;
  const logo = () => (traced ??= trace(TESTDINO));
  /** The logo with a front, a back, and sides that join them. at: turns a spot on the logo, -0.5 to 0.5, into a place. */
  const solidLogo = (at: (p: [number, number], z: number) => V, deep: number): Part[] => {
    const place = ([x, y]: [number, number], z: number) => at([(x - 331) / 663, (331 - y) / 663], z);
    return [
      ...([[deep, 30, colour("#ffffff", 0.8)], [-deep, 14, colour(GREEN, 0.6)]] as const).map(([z, size, c]): Part =>
        ({ size, colour: c, line: () => { const line = logo().edge(between(0, 1), 1), off = inBall(0.012); return along((t) => place(line(t), z).add(off)); } })),
      { size: 24, colour: colour(GREEN, 0.7), line: () => { const line = logo().across(Math.floor(between(0, 1e4))), z = between(deep * 0.6, deep); return along((t) => place(line(t), z)); } },
      { size: 12, colour: colour(GREEN, 0.45), line: () => { const p = logo().edge(between(0, 1), 1)(0); return along((t) => place(p, deep - t * deep * 2)); } },
      ball(place([458, 85], deep), deep * 0.26, colour("#ffffff"), 1.5),
    ];
  };
  /** Part of a flat circle round the middle, which can turn. */
  const arc = (r: number, y: number, sweep: number, spin: number, c: THREE.Color, size: number, start?: () => number): Part =>
    ({ size, colour: c, spin, line: () => { const a = start ? start() : between(0, 6.283), off = inBall(0.012); return along((t) => v(Math.cos(a + t * sweep) * r, y, Math.sin(a + t * sweep) * r).add(off)); } });

  const pictures: Partial<Record<ShapeName, () => void>> = {};

  // TestDino as a small solar system: the logo in the middle, the tools it talks to around it
  pictures.hub = () => {
    const parts: Part[] = solidLogo(([x, y], z) => faceHub(v(0.02 + x * 1.5, 0.08 + y * 1.5, z)), 0.1).map((p) => ({ ...p, size: p.size * 0.6, move: 7 }));
    parts.push(...moving(8, [arc(1.5, 0, 0.12, 0.12, colour(PALE, 0.5), 3, () => (Math.floor(between(0, 24)) / 24) * 6.283)]), ...moving(7, [arc(0.95, 0, 1.4, 0, colour(GREEN, 0.7), 6)]));
    TOOLS.forEach(({ colour: c, icon }, i) => {
      const at = toolAt[i], logoLines = trace(icon), wide = icon === GITHUB ? 24 : 32, R = 0.44;
      const spot = ([x, y]: [number, number], z: number) => faceHub(v((x / wide - 0.5) * 0.62, (0.5 - y / wide) * 0.62, z)).add(at);
      parts.push({ size: 4, move: 1 + i, colour: colour(c, 0.8), line: () => { const a = between(0, 6.283), r = R + between(-0.012, 0.012), z = between(-0.05, 0.05); return along((t) => faceHub(v(Math.cos(a + t * 2) * r, Math.sin(a + t * 2) * r, z)).add(at)); } });
      parts.push({ size: 11, move: 1 + i, colour: colour(c), line: () => { const line = logoLines.edge(between(0, 1), 1), z = between(-0.02, 0.02); return along((t) => spot(line(t), z)); } });
      parts.push({ size: 11, move: 1 + i, colour: colour(c, 0.9), line: () => { const line = logoLines.across(Math.floor(between(0, 1e4))); return along((t) => spot(line(t), 0)); } });
      // The orbit, from this tool to the next
      parts.push(...moving(8, [arc(ORBIT, 0, 0.6, 0, colour(PALE, 0.4), 1.2, () => (i / 6) * 6.283 + 0.224)]));
      // What it learns flows to the middle
      const from = at.clone().multiplyScalar(1 - R / ORBIT), to = at.clone().multiplyScalar(0.95 / ORBIT);
      parts.push({ size: 3, move: 9, colour: colour(c, 0.5), line: () => { const off = inBall(0.1); return along((t) => from.clone().lerp(to, t).addScaledVector(off, Math.sin(t * Math.PI))); } });
      // A comet on each orbit
      const start = (i / 6) * 6.283;
      parts.push(...moving(8, [arc(ORBIT, 0, 0.35, 0.3, colour(c), 1.6, () => start + 0.3), arc(1.5, 0, 0.3, -0.45, colour(c, 0.9), 1.2, () => start)]));
    });
    paint(parts);
  };

  // FuelMate: a fuel truck on its way to your pin
  pictures.pin = () => {
    const floor = -1.1, drop = smooth(v(-0.75, 0.62, 0.7), v(-0.98, 0.2, 0.7), v(-0.95, -0.06, 0.7), v(-0.75, -0.17, 0.7), v(-0.55, -0.06, 0.7), v(-0.52, 0.2, 0.7), v(-0.75, 0.62, 0.7));
    const parts: Part[] = [...barrel(-1.85, 0.3, 0.2, 0.68, BLUE, 6, 0.6), stroke(drop, colour(GOLD), 3, 0.02)], wheels: Part[] = [];
    const cab = [v(0.45, -0.6), v(1.32, -0.6), v(1.32, -0.02), v(1.05, 0.62), v(0.45, 0.62), v(0.45, -0.6)];
    const glass = [v(0.72, 0.06), v(1.2, 0.06), v(1.0, 0.48), v(0.72, 0.48), v(0.72, 0.06)];
    for (const z of [0.55, -0.55]) {
      const near = z > 0 ? 1 : 0.35, side = (p: V[]) => straight(...p.map((q) => q.clone().setZ(z)));
      parts.push(stroke(side(cab), colour(ORANGE, near), 2 * near + 0.4), stroke(side(glass), colour(PALE, near * 0.8), 1.2 * near));
      parts.push(stroke(side([v(-1.9, -0.62), v(1.32, -0.62)]), colour(PALE, near * 0.6), 1.4 * near));
      WHEELS.forEach((x, i) => {
        const at = v(x, AXLE, z), spoke = (n: number, r: number) => v(Math.cos(n * 1.2566) * r, Math.sin(n * 1.2566) * r).add(at);
        wheels.push(...moving(2 + i, [ring(at, WHEEL, colour(PALE, near), 2.2 * near), ring(at, 0.12, colour(GOLD, near), 2 * near), ...[0, 1, 2, 3, 4].map((n) => stroke(straight(spoke(n, 0.12), spoke(n, 0.27)), colour(PALE, near * 0.8), 2 * near, 0.008))]));
      });
    }
    for (const p of cab.slice(1)) parts.push(stroke(straight(p.clone().setZ(0.55), p.clone().setZ(-0.55)), colour(ORANGE, 0.5), 0.8));
    // Two headlights on the front
    for (const z of [0.36, -0.36]) {
      parts.push(ball(v(1.34, -0.36, z), 0.09, colour("#fff1c4"), 2));
      parts.push({ size: 3, colour: colour("#ffe2a0", 0.4), line: () => { const off = inBall(0.32); return along((t) => v(1.36 + t * 0.95, -0.36 - t * 0.35, z).addScaledVector(off, t)); } });
    }
    parts.splice(0, parts.length, ...moving(1, parts), ...wheels);
    // The road, and the wind behind the truck
    const beside = (u: number, side: number) => { const p = ROUTE.getPointAt(u), w = ROUTE.getTangentAt(u); return v(p.x - w.z * side, floor, p.z + w.x * side); };
    for (const side of [1.05, -1.05]) parts.push({ size: 7, move: 7, colour: colour(VIOLET, 0.6), line: () => { const from = between(0, 0.92), off = inBall(0.015); return along((t) => beside(from + t * 0.08, side).add(off)); } });
    parts.push({ size: 8, move: 7, colour: colour(PALE, 0.5), line: () => { const from = Math.floor(between(0, 26)) / 26, off = inBall(0.02); return along((t) => beside(from + t * 0.02, 0).add(off)); } });
    for (const [y, l] of [[0.55, 0.7], [0.15, 1.1], [-0.25, 0.8]]) parts.push(...moving(6, [stroke(straight(v(-2.05 - l, y), v(-2.05, y)), colour(BLUE, 0.6), 1.2)]));
    // The pin
    const pin = (t: number, a: number) => { const r = 0.42 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) * (t > 0.8 ? Math.sqrt(Math.max(0, 1 - ((t - 0.8) / 0.2) ** 2)) : 1); return v(2.0 + Math.cos(a) * r, floor + t * 1.45, Math.sin(a) * r); };
    parts.push(...moving(5, [{ size: 9, colour: colour(PINK, 0.75), line: () => { const a = between(0, 6.283); return along((t) => pin(t, a)); } }, ball(v(2.0, floor + 1.0), 0.17, colour(GOLD), 2.5)]));
    for (const r of [0.3, 0.5]) parts.push({ size: 1.2, colour: colour(PINK, 0.5), line: () => { const a = between(0, 6.283), off = inBall(0.012); return along((t) => v(2.0 + Math.cos(a + t * 2) * r, floor, Math.sin(a + t * 2) * r).add(off)); } });
    paint(parts);
  };

  // Commit Climb: the mountain, with a trail, camps and a flag
  pictures.mountain = () => {
    const ground = (x: number, z: number, up = 0) => v(x, height(x, z) - 1.6 + up, z).multiplyScalar(MOUNTAIN);
    const heat = ["#1b6fd6", BLUE, VIOLET, PINK, "#ffd9a0"].map((c) => new THREE.Color(c));
    const warm = (h: number) => { const t = THREE.MathUtils.clamp(h / 2.9, 0, 0.999) * 4, i = Math.floor(t); return heat[i].clone().lerp(heat[i + 1], t - i).multiplyScalar(0.28 + 0.12 * t); };
    const parts: Part[] = [];
    for (let row = 0; row < 46; row++) for (let col = 0; col < 26; col++) {
      const z = -1.9 + (row / 45) * 3.8, x = -2.7 + (col / 26) * 5.4;
      parts.push({ size: 0.062, colour: warm(height(x + 0.1, z)), line: () => along((t) => ground(x + t * 0.208, z)) });
    }
    // Zigzags up the front, narrower as it climbs
    const way = (t: number) => { const wide = 1.35 * (1 - t) ** 0.8, x = 0.12 + Math.sin(t * Math.PI * 4.5 - 1.2) * wide; return ground(x, 1.75 * (1 - t) ** 1.15, 0.05); };
    const trail = smooth(...Array.from({ length: 80 }, (_, i) => way(i / 79)));
    climb.trail = trail;
    for (let i = 0; i < STEPS; i++) parts.push(...moving(1 + i, [stroke(smooth(...Array.from({ length: 14 }, (_, k) => trail.getPointAt((i + k / 13) / STEPS))), colour(GOLD), 3.2, 0.014, 0.35)]));
    for (const t of [0.02, 0.27, 0.5, 0.74]) {
      const camp = way(t).add(v(0, 0.05));
      let near = 0;
      for (let i = 0; i <= 100; i++) if (trail.getPointAt(i / 100).distanceTo(camp) < trail.getPointAt(near).distanceTo(camp)) near = i / 100;
      parts.push(...moving(1 + Math.min(STEPS - 1, Math.floor(near * STEPS)), [ball(camp, 0.075, colour(GREEN), 1.6)]));
    }
    parts.push(...moving(11, [ball(v(0, 0), 0.07, colour("#fff1c4"), 2.4)]));
    const top = ground(0.12, 0), pole = v(0, 0.6);
    climb.flag.copy(top);
    parts.push(...moving(9, [stroke(straight(top, top.clone().add(pole)), colour(PALE), 4, 0.01)]));
    parts.push({ size: 5, move: 10, colour: colour(PINK), line: () => { const y = between(0.28, 0.6); return along((t) => top.clone().add(v(t * 0.48, y + Math.sin(t * 6) * 0.04, Math.sin(t * 5) * 0.06))); } });
    paint(parts);
  };

  // Interview Compass: a case, ticks, a raised star and a needle
  pictures.compass = () => {
    const parts: Part[] = [ring(v(0, 0, 0.12), 1.62, colour(BLUE), 3, "z", 0.035), ring(v(0, 0, -0.16), 1.62, colour(BLUE, 0.5), 1.5, "z", 0.03), ring(v(0, 0, 0.06), 1.24, colour(BLUE, 0.6), 1)];
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, main = i % 15 === 0, way = v(Math.cos(a), Math.sin(a));
      parts.push(stroke(straight(way.clone().multiplyScalar(main ? 1.26 : 1.4).setZ(0.08), way.clone().multiplyScalar(1.52).setZ(0.08)), colour(main ? GOLD : PALE, main ? 1 : 0.55), main ? 7 : 1.6, main ? 0.03 : 0.008));
    }
    // Eight points. Each has a bright half and a dark half, so it looks folded
    const point = (a: number, long: number, wide: number, c: string, size: number) => {
      for (const side of [1, -1]) {
        const tip = v(Math.cos(a), Math.sin(a)).multiplyScalar(long), hip = v(Math.cos(a + side * Math.PI / 4), Math.sin(a + side * Math.PI / 4)).multiplyScalar(wide), middle = v(0, 0, 0.22);
        parts.push({ size, colour: colour(c, side > 0 ? 0.75 : 0.22), line: () => { const k = Math.sqrt(between(0, 1)), from = hip.clone().lerp(middle, k); return along((t) => from.clone().lerp(tip, t)); } });
        parts.push(stroke(straight(hip, tip), colour(c, 0.9), 0.9, 0.008));
      }
    };
    for (let i = 0; i < 4; i++) point((i * Math.PI) / 2 + Math.PI / 4, 0.78, 0.2, BLUE, 0.8);
    for (let i = 0; i < 4; i++) point((i * Math.PI) / 2, 1.18, 0.27, VIOLET, 1.8);
    for (const [turn, c] of [[0, PINK], [Math.PI, PALE]] as const) {
      const a = 1.02 + turn, tip = v(Math.cos(a), Math.sin(a)).multiplyScalar(1.3).setZ(0.45), across = v(-Math.sin(a), Math.cos(a)).multiplyScalar(0.13);
      parts.push({ size: 5.5, colour: colour(c, 0.9), line: () => { const from = across.clone().multiplyScalar(between(-1, 1)).setZ(0.45); return along((t) => from.clone().lerp(tip, t)); } });
    }
    parts.push(ball(v(0, 0, 0.45), 0.14, colour(GOLD), 2.5));
    paint(parts);
  };

  // The start of Work: a rocket leaving its pad, with a bit of code on its side
  pictures.rocket = () => {
    const PAD = -2.05, parts: Part[] = [];
    const hull: Part[] = [
      ...turned([[0.34, -0.75], [0.5, -0.2], [0.56, 0.45], [0.5, 1.0], [0.42, 1.28]], PALE, 26, 0.55),
      ...turned([[0.42, 1.28], [0.26, 1.66], [0.02, 2.05]], PINK, 11, 0.9),
      ...turned([[0.2, -0.75], [0.32, -0.98]], ORANGE, 4, 0.8),
      ring(v(0, 0.86, 0.54), 0.2, colour(BLUE), 6), ring(v(0, 0.86, 0.54), 0.13, colour(BLUE, 0.6), 4),
    ];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.35, out = (r: number, y: number) => v(Math.cos(a) * r, y, Math.sin(a) * r);
      hull.push(stroke(straight(out(0.5, -0.1), out(1.02, -0.72), out(1.02, -1.1), out(0.38, -0.7)), colour(PINK), 3.4, 0.014));
      hull.push({ size: 3, colour: colour(PINK, 0.4), line: () => { const k = between(0, 1); return along((t) => out(0.46 + t * 0.56, -0.12 - t * 0.6 - k * (0.55 - t * 0.17))); } });
    }
    const front = (x: number, y: number) => v(x, 0.22 + y, Math.sqrt(Math.max(0, 0.56 ** 2 - x * x)) + 0.03);
    for (const mark of [[front(-0.17, 0.13), front(-0.33, 0), front(-0.17, -0.13)], [front(0.06, 0.17), front(-0.06, -0.17)], [front(0.17, 0.13), front(0.33, 0), front(0.17, -0.13)]]) hull.push(stroke(straight(...mark), colour("#ffffff"), 9, 0.01));
    parts.push(...moving(1, hull));
    for (const [r, long, c, size] of [[0.3, 1.0, ORANGE, 13], [0.2, 0.8, "#ffd02e", 10], [0.1, 0.5, "#ffffff", 5]] as [number, number, string, number][])
      parts.push({ size, move: 2, colour: colour(c, 0.8), line: () => { const a = between(0, 6.283), k = Math.sqrt(between(0, 1)) * r, end = long * between(0.6, 1); return along((t) => { const w = k * (1 + 0.5 * Math.sin(t * 2.4)) * (1 - t * 0.85); return v(Math.cos(a) * w, -0.98 - t * end, Math.sin(a) * w); }); } });
    // Smoke rolling out over the pad
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, r = i % 2 ? 1.0 : 1.45; parts.push(...moving(3, [ball(v(Math.cos(a) * r, PAD + (i % 2 ? 0.26 : 0.16), Math.sin(a) * r), i % 2 ? 0.27 : 0.19, colour(i % 3 ? PALE : VIOLET, 0.55), 2.6)])); }
    parts.push(arc(1.75, PAD, 2, 0, colour(BLUE, 0.7), 9), arc(0.8, PAD, 2, 0, colour(GOLD, 0.8), 6));
    // The tower it leaves behind
    const foot = v(-1.55, PAD, -0.5), leg = (x: number, z: number, y: number) => foot.clone().add(v(x * 0.2, y, z * 0.2)), FLOORS = 6, STEP = 0.46;
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const [nx, nz] = [-z, x];
      parts.push(stroke(straight(leg(x, z, 0), leg(x, z, FLOORS * STEP)), colour(BLUE, 0.7), 1.6, 0.008));
      for (let i = 0; i < FLOORS; i++) parts.push(stroke(straight(leg(x, z, i * STEP), leg(nx, nz, (i + 1) * STEP), leg(x, z, (i + 1) * STEP)), colour(BLUE, 0.45), 1.3, 0.006));
    }
    parts.push(ball(foot.clone().add(v(0, FLOORS * STEP + 0.08)), 0.07, colour(PINK), 1.2));
    paint(parts);
  };

  // TestDino MCP: a plug about to meet its socket
  pictures.plug = () => {
    const plug: Part[] = [...barrel(-1.75, -0.75, 0, 0.55, ORANGE, 5), ...barrel(-2.0, -1.75, 0, 0.3, ORANGE, 3)], sparks: Part[] = [], parts: Part[] = barrel(1.95, 2.15, 0, 0.3, GREEN, 3);
    // The socket is clear in the middle, so the logo inside it can be seen
    for (const x of [0.6, 1.95]) parts.push(ring(v(x, 0), 0.82, colour(GREEN, x < 1 ? 0.75 : 0.35), x < 1 ? 2.2 : 1.4, "x"));
    parts.push({ size: 9, colour: colour(GREEN, 0.55), line: () => { const a = between(0.95, 2.19) * (between(0, 1) < 0.5 ? 1 : -1); return along((t) => v(0.6 + 1.35 * t, Math.sin(a) * 0.82, Math.cos(a) * 0.82)); } });
    const inLogo = ([x, y]: [number, number], z: number) => v(1.3 + ((x - 331) / 663) * 1.28, ((331 - y) / 663) * 1.28, 0.2 + z);
    parts.push({ size: 24, colour: colour("#ffffff"), line: () => { const line = logo().edge(between(0, 1), 1), z = between(-0.03, 0.03); return along((t) => inLogo(line(t), z)); } });
    parts.push({ size: 16, colour: colour(GREEN), line: () => { const line = logo().across(Math.floor(between(0, 1e4))), z = between(-0.03, 0.03); return along((t) => inLogo(line(t), z)); } });
    parts.push(ball(inLogo([458, 85], 0), 0.022, colour("#ffffff"), 0.8));
    for (const y of [0.24, -0.24]) {
      plug.push(...barrel(-0.75, -0.12, y, 0.085, PALE, 3, 1.1).map((p) => ({ ...p, size: p.size * 2.5 })));
      parts.push(ring(v(0.6, y), 0.13, colour(PALE), 3, "x"));
    }
    plug.push(stroke(smooth(v(-2.0, 0), v(-2.45, -0.1), v(-2.5, -0.8), v(-1.9, -1.3), v(-1.2, -1.15), v(-1.0, -1.6), v(-1.5, -2.1)), colour(ORANGE, 0.6), 4, 0.06));
    parts.push(stroke(smooth(v(2.15, 0), v(2.5, 0.15), v(2.5, 0.9), v(1.9, 1.35), v(1.2, 1.2), v(0.95, 1.65), v(1.4, 2.1)), colour(GREEN, 0.6), 4, 0.06));
    // Sparks in the gap
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3, r = i % 2 ? 0.95 : 0.72, way = (d: number, bend: number) => v(0.24 + Math.cos(a) * d * 0.55 - Math.sin(a) * bend, Math.sin(a) * d + Math.cos(a) * bend, i % 3 ? 0.15 : -0.15);
      sparks.push(stroke(straight(way(0.36, 0), way(r * 0.62, 0.05), way(r * 0.68, -0.05), way(r, 0)), colour("#ffd02e"), 3.5, 0.01));
    }
    paint([...moving(1, plug), ...moving(2, sparks), ...moving(3, parts)]);
  };

  // Dino: the TestDino logo as a hologram, answering a question
  pictures.dino = () => {
    const FLOOR = -1.75, BIG = 2.75, parts: Part[] = [];
    parts.push(...moving(1, solidLogo(([x, y], z) => v(0.12 + x * BIG, -0.12 + y * BIG, z), 0.17)));
    // The projector: rings on the floor, some turning one way and some the other
    const piece = (n: number) => () => (Math.floor(between(0, n)) / n) * 6.283;
    parts.push(...moving(2, [arc(1.75, FLOOR, 1.2, 0, colour(GREEN, 0.8), 11), arc(1.6, FLOOR, 0.35, 0.35, colour(BLUE), 7, piece(12)), arc(1.25, FLOOR, 1.3, -0.5, colour(VIOLET), 6, piece(3)), arc(0.85, FLOOR, 0.5, 0.7, colour(GREEN), 5, piece(6)), arc(0.5, FLOOR, 2, 0, colour("#ffffff", 0.7), 4)]));
    // Light rising from it, and sparks caught in the light
    parts.push({ size: 15, spin: 0.12, colour: colour(GREEN, 0.13), line: () => { const a = between(0, 6.283), r = between(0.5, 1.6), top = between(0.6, 2.6); return along((t) => v(Math.cos(a) * r * (1 + t * 0.12), FLOOR + t * top, Math.sin(a) * r * (1 + t * 0.12))); } });
    parts.push({ size: 5, spin: 0.3, colour: colour(BLUE, 0.9), line: () => { const a = between(0, 6.283), r = between(0.9, 1.8), y = between(-1.5, 0.9); return along((t) => v(Math.cos(a) * r, y + t * 0.09, Math.sin(a) * r)); } });
    // The question, and the answer
    parts.push(...moving(3, [bubble(-2.35, 1.3, -0.75, 1.85, [-2.0, -2.2, 1.08], colour(BLUE))]), ...moving(4, [bubble(-1.55, 0.42, -0.05, 0.97, [-0.3, 0.12, 0.3], colour(GOLD))]));
    paint(parts);
  };

  // Failure classifier: a prism. Messy light goes in, clear colours come out
  pictures.prism = () => {
    const parts: Part[] = [], corners = [v(0, 1.35), v(-1.2, -0.85), v(1.2, -0.85)].map((p) => p.add(v(-0.25, 0)));
    for (const z of [0.6, -0.6]) parts.push(stroke(straight(...[...corners, corners[0]].map((p) => p.clone().setZ(z))), colour(PALE, z > 0 ? 1 : 0.5), z > 0 ? 3 : 1.6, 0.02));
    for (const p of corners) parts.push(stroke(straight(p.clone().setZ(0.6), p.clone().setZ(-0.6)), colour(PALE, 0.7), 2.4, 0.02));
    const enter = v(-0.85, 0.2), leave = v(0.32, 0.25);
    parts.push({ size: 17, colour: colour("#ffffff", 0.4), line: () => {
      const a = between(0, 6.283), b = between(3, 9), wild = between(0.1, 0.55), y = between(-0.5, 0.5);
      return along((t) => { const calm = (1 - t) ** 1.2; return v(-2.2 + t * (enter.x + 2.2), -0.25 + t * 0.45 + y * calm + Math.sin(a + t * b) * wild * calm, Math.cos(a + t * b * 0.8) * wild * calm); });
    } });
    [PINK, GOLD, GREEN, BLUE].forEach((c, i) => {
      const to = v(2.35, 1.3 - i * 0.86), out = leave.clone().add(v(i * 0.07, -i * 0.13));
      parts.push({ size: 2.5, colour: colour(c, 0.35), line: () => { const off = inBall(0.03); return along((t) => enter.clone().lerp(out, t).add(off)); } });
      parts.push({ size: 9, colour: colour(c, 0.5), line: () => { const w = between(-1, 1), z = between(-1, 1); return along((t) => out.clone().lerp(to, t).add(v(0, w * (0.03 + t * 0.2), z * (0.04 + t * 0.12)))); } });
    });
    paint(parts);
  };

  // Experience: a road that climbs through a gate for each job
  pictures.road = () => {
    const parts: Part[] = [], [first, second, next] = GATES.map((g) => g.at);
    const road = smooth(v(-2.35, -1.95, 2.6), first, v(-0.75, -1.3, 0.35), second, v(1.15, -0.7, -1.0), next, v(2.0, 0.1, -3.4));
    const beside = (t: number, off: number) => { const way = road.getTangentAt(t); return road.getPointAt(t).add(v(-way.z, 0, way.x).normalize().multiplyScalar(off)); };
    for (const off of [-0.42, 0.42]) parts.push(stroke(smooth(...Array.from({ length: 50 }, (_, i) => beside(i / 49, off))), colour(VIOLET, 0.9), 2.4, 0.014));
    for (let i = 0; i < 20; i++) parts.push(stroke(straight(beside(i / 20, 0), beside(i / 20 + 0.022, 0)), colour(PALE), 4, 0.012));
    // Light running up the road
    parts.push({ size: 12, colour: colour(VIOLET, 0.3), line: () => { const off = between(-0.4, 0.4), from = between(0, 0.75); return along((t) => beside(from + t * 0.25, off)); } });
    GATES.forEach(({ at, colour: c }, i) => {
      const way = road.getTangentAt([0.17, 0.5, 0.83][i]), side = v(-way.z, 0, way.x).normalize(), deep = v(way.x, 0, way.z).normalize();
      const arch = (wide: number, back: number) => smooth(...Array.from({ length: 41 }, (_, k) => {
        const t = k / 40, tall = 0.85, [x, y] = t < 0.3 ? [-wide, (t / 0.3) * tall] : t > 0.7 ? [wide, ((1 - t) / 0.3) * tall] : [-Math.cos(((t - 0.3) / 0.4) * Math.PI) * wide, tall + Math.sin(((t - 0.3) / 0.4) * Math.PI) * wide];
        return at.clone().addScaledVector(side, x).addScaledVector(deep, back).add(v(0, y));
      }));
      parts.push(stroke(arch(0.56, -0.09), colour(c), 3, 0.018), stroke(arch(0.56, 0.09), colour(c, 0.6), 2, 0.018), stroke(arch(0.46, 0), colour(c, 0.7), 1.6, 0.014));
      // A curtain of light inside each gate
      parts.push({ size: i === 2 ? 9 : 5, colour: colour(c, i === 2 ? 0.45 : 0.2), line: () => { const x = between(-0.44, 0.44), top = 0.85 + Math.sqrt(0.2 - x * x); return along((t) => at.clone().addScaledVector(side, x).add(v(0, t * top))); } });
    });
    // Whatever comes next is bright
    const sun = next.clone().add(v(0, 0.75));
    parts.push({ size: 10, colour: colour(GOLD, 0.5), line: () => { const a = between(0, 6.283), r = between(0.75, 1.05), long = between(0.1, 0.4); return along((t) => sun.clone().add(v(Math.cos(a) * (r + t * long), Math.sin(a) * (r + t * long), -0.2))); } });
    paint(parts);
  };

  // One big app: a block of small cubes, with a side that has come apart into services
  pictures.split = () => {
    const parts: Part[] = [], half = v(0.25, 0.25, 0.25), bright = [ORANGE, VIOLET, GREEN, BLUE, "#ffd02e"];
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) {
      const home = v(-1.75 + x * 0.54, (y - 1) * 0.54 + 0.05, (z - 1) * 0.54);
      if (x < 2) { parts.push(...box(home, half, colour(PINK, z === 2 || y === 2 || x === 0 ? 0.9 : 0.3))); continue; }
      const n = y * 3 + z, to = v(0.55 + z * 0.8, (y - 1) * 1.2 + (z - 1) * 0.18, (z - 1) * 0.7), c = bright[n % 5];
      parts.push(...box(to, half.clone().multiplyScalar(1.05), colour(c), new THREE.Euler(n * 0.4, n * 0.7, n * 0.23), 1.7));
      parts.push({ size: 1.1, colour: colour(c, 0.35), line: () => { const off = inBall(0.2), end = to.clone().add(off.clone().multiplyScalar(0.6)), from = home.clone().add(off); return along((t) => from.clone().lerp(end, t).setY(from.y + (end.y - from.y) * t * t * (3 - 2 * t))); } });
    }
    paint(parts);
  };

  // Messy errors: a tangle goes into a funnel, and comes out sorted into five jars
  pictures.funnel = () => {
    const parts: Part[] = [], jars = [PINK, GOLD, GREEN, BLUE, VIOLET];
    parts.push({ size: 26, colour: colour("#ffffff", 0.45), line: () => { const a = between(0, 6.283), b = between(0, 6.283), k = between(1.5, 4), r = between(0.3, 0.72), at = inBall(0.35); return along((t) => v(Math.sin(a + t * k) * r * 1.35, 1.45 + Math.sin(b + t * k * 1.4) * r * 0.62, Math.cos(a * 2 + t * k * 1.2) * r).add(at)); } });
    parts.push({ size: 9, colour: colour(PINK, 0.8), line: () => { const a = between(0, 6.283), b = between(0, 6.283), wide = between(0.3, 0.95); return along((t) => v(Math.sin(a + t * 3) * wide, 1.45 + Math.cos(a + b * 0.2 + t * 3) * 0.5 * (1.25 - wide * 0.5), Math.cos(b + t * 3) * wide)); } });
    const wall = (t: number) => (t < 0.72 ? 1.2 - (t / 0.72) * 1.02 : 0.18), level = (t: number) => 0.8 - t * 1.45;
    const hoop = (t: number, size: number, bright: number): Part => ({ size, colour: colour(ORANGE, bright), line: () => { const a = between(0, 6.283), off = inBall(0.012); return along((k) => v(Math.cos(a + k * 1.6) * wall(t), level(t), Math.sin(a + k * 1.6) * wall(t)).add(off)); } });
    parts.push(hoop(0, 11, 1), hoop(0.25, 4, 0.5), hoop(0.5, 3, 0.5), hoop(0.72, 3, 0.9), hoop(1, 3, 1));
    parts.push({ size: 14, colour: colour(ORANGE, 0.5), line: () => { const a = between(0, 6.283); return along((t) => v(Math.cos(a) * wall(t), level(t), Math.sin(a) * wall(t))); } });
    jars.forEach((c, i) => {
      const x = (i - 2) * 0.9, floor = -1.8, r = 0.32;
      parts.push({ size: 4.5, colour: colour(c, 0.5), line: () => { const off = inBall(0.06), way = new THREE.CubicBezierCurve3(v(0, -0.62), v(0, -1.05), v(x, -0.6), v(x, floor + 0.35)); return along((t) => way.getPoint(t).add(off)); } });
      for (const [y, bright] of [[0, 0.8], [0.58, 1]]) parts.push({ size: 3, colour: colour(c, bright), line: () => { const a = between(0, 6.283); return along((t) => v(x + Math.cos(a + t * 2) * r, floor + y, Math.sin(a + t * 2) * r)); } });
      parts.push({ size: 1.6, colour: colour(c, 0.45), line: () => { const a = between(0, 6.283); return along((t) => v(x + Math.cos(a) * r, floor + t * 0.58, Math.sin(a) * r)); } });
      for (const [dx, dy] of [[-0.12, 0.13], [0.13, 0.13], [0, 0.33]]) parts.push(ball(v(x + dx, floor + dy, 0), 0.12, colour(c), 1.6));
    });
    paint(parts);
  };

  // Chatbots for pharmacies: a message with a pill in it, and an answer being typed
  pictures.chat = () => {
    const parts: Part[] = [];
    for (const [z, k] of [[0.16, 1], [-0.16, 0.4]]) parts.push(bubble(-2.2, -0.05, 0.75, 1.75, [-1.5, -1.95, -0.6], colour(PINK, k), z, 0.42, 3 * k), bubble(-0.45, -1.75, 2.15, -0.4, [1.5, 1.95, -2.2], colour(BLUE, k), z, 0.4, 3 * k));
    // The pill: two halves and a seam
    const R = 0.3, L = 0.42, tilt = new THREE.Euler(0, 0, 0.6), at = v(-0.72, 0.87);
    const skin = (d: number, a: number) => { const x = d * (L + R), past = Math.max(0, Math.abs(x) - L), r = Math.sqrt(Math.max(0, R * R - past * past)); return v(x, Math.cos(a) * r, Math.sin(a) * r).applyEuler(tilt).add(at); };
    for (const [side, c] of [[1, GOLD], [-1, "#ffffff"]] as const) parts.push({ size: 11, colour: colour(c, 0.7), line: () => { const a = between(0, 6.283); return along((t) => skin(side * t, a)); } }, { size: 6, colour: colour(c, 0.7), line: () => { const a = between(0, 6.283), d = side * between(0.03, 0.95); return along((t) => skin(d, a + t * 2)); } });
    parts.push({ size: 4, colour: colour("#ffffff"), line: () => { const a = between(0, 6.283); return along((t) => skin(0, a + t * 2)); } });
    parts.push(...dotSquare(v(0.2, -1.08), 0.36, 2.2));
    for (let i = 0; i < 3; i++) parts.push(ball(v(1.0 + i * 0.36, -1.08), 0.11, colour(BLUE), 2.5));
    paint(parts);
  };

  // Automated office work: papers go in, gears turn, finished work comes out
  pictures.gears = () => {
    const parts: Part[] = [];
    const gear = (at: V, r: number, teeth: number, start: number, c: string, hole = 0.45) => {
      const rim = (z: number) => straight(...Array.from({ length: teeth * 4 + 1 }, (_, i) => { const a = start + ((i + 0.5) / (teeth * 4)) * 6.283, out = i % 4 < 2 ? r * 1.2 : r; return at.clone().add(v(Math.cos(a) * out, Math.sin(a) * out, z)); }));
      const front = rim(0.16), back = rim(-0.16);
      parts.push(stroke(front, colour(c), 2.6, 0.012), stroke(back, colour(c, 0.4), 1.4, 0.012), ring(at.clone().add(v(0, 0, 0.16)), r * hole, colour(c), 2.4), ring(at.clone().add(v(0, 0, -0.16)), r * hole, colour(c, 0.4), 1.2));
      parts.push({ size: r * 5, colour: colour(c, 0.4), line: () => { const u = between(0, 1), a = front.getPoint(u), b = back.getPoint(u); return along((t) => a.clone().lerp(b, t)); } });
      for (let i = 0; i < 5; i++) { const a = start + (i / 5) * 6.283; parts.push(stroke(straight(at.clone().add(v(Math.cos(a) * r * (hole + 0.03), Math.sin(a) * r * (hole + 0.03), 0.16)), at.clone().add(v(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, 0.16))), colour(c, 0.7), 1.6, 0.02)); }
    };
    gear(v(0, 0.3), 0.8, 14, 0, VIOLET, 0.76);
    parts.push(...dotSquare(v(0, 0.3, 0.16), 0.38, 2.6));
    gear(v(0.78, -0.98), 0.5, 9, 0.18, ORANGE);
    gear(v(-0.62, 1.52), 0.38, 7, 0.3, GOLD);
    const sheet = (at: V, lean: number, c: string, bright: number) => {
      const put = (x: number, y: number) => v(x, y).applyAxisAngle(v(0, 0, 1), lean).add(at);
      parts.push(stroke(straight(put(-0.34, -0.46), put(0.34, -0.46), put(0.34, 0.28), put(0.16, 0.46), put(-0.34, 0.46), put(-0.34, -0.46)), colour(c, bright), 2.2 * bright + 0.5, 0.012));
      return put;
    };
    sheet(v(-2.0, 0.0, -0.3), 0.3, PALE, 0.4); sheet(v(-1.9, 0.0, -0.1), -0.22, PALE, 0.6);
    const top = sheet(v(-1.85, -0.05, 0.12), 0.05, PALE, 1), good = sheet(v(1.95, 0, 0.1), 0, GREEN, 1);
    for (const y of [0.18, 0, -0.18, -0.32]) parts.push(stroke(straight(top(-0.22, y), top(y < -0.3 ? 0.04 : 0.2, y)), colour(PALE, 0.8), 2, 0.01));
    parts.push(stroke(straight(good(-0.19, -0.02), good(-0.05, -0.18), good(0.2, 0.16)), colour(GREEN), 8, 0.02));
    // The way in and the way out
    for (const [from, to, c] of [[v(-1.42, 0.0), v(-0.98, 0.2), PALE], [v(0.98, 0.2), v(1.55, 0.05), GREEN]] as const) parts.push({ size: 5, colour: colour(c, 0.7), line: () => { const off = inBall(0.12); return along((t) => from.clone().lerp(to, t).addScaledVector(off, 1 - t * 0.5)); } });
    paint(parts);
  };

  // What comes next: an open door with light behind it
  pictures.door = () => {
    const parts: Part[] = [], W = 0.78, low = -1.5, high = 1.6, swing = SWING;
    const frame = (x: number, up: number, z: number) => straight(v(-x, low, z), v(-x, up, z), v(x, up, z), v(x, low, z));
    parts.push(stroke(frame(W + 0.14, high + 0.14, 0.1), colour(PALE), 2.4, 0.016), stroke(frame(W, high, 0.1), colour(GOLD), 2.6, 0.016), stroke(frame(W, high, -0.15), colour(GOLD, 0.6), 1.4, 0.016));
    // The door itself, hung on the left and swung towards you
    const leaf = (x: number, y: number, z = 0) => v(-W - Math.cos(swing) * x + z * Math.sin(swing), y, 0.1 + Math.sin(swing) * x + z * Math.cos(swing));
    for (const z of [0, 0.07]) parts.push(...moving(1, [stroke(straight(leaf(0, low, z), leaf(1.56, low, z), leaf(1.56, high, z), leaf(0, high, z), leaf(0, low, z)), colour(VIOLET, z ? 0.5 : 1), z ? 1.2 : 2.6, 0.014)]));
    for (const [b, t] of [[low + 0.25, -0.15], [0.12, high - 0.25]]) parts.push(...moving(1, [stroke(straight(leaf(0.28, b), leaf(1.28, b), leaf(1.28, t), leaf(0.28, t), leaf(0.28, b)), colour(VIOLET, 0.7), 1.4, 0.012)]));
    parts.push(...moving(1, [ball(leaf(1.4, 0, 0.1), 0.08, colour(GOLD), 2)]));
    // Light: a glow in the doorway, then beams across the floor
    parts.push({ size: 20, move: 4, colour: colour(GOLD, 0.28), line: () => { const x = between(-W, W); return along((t) => v(x, low + t * (high - low), -0.1)); } });
    parts.push({ size: 34, move: 2, colour: colour(GOLD, 0.45), line: () => { const x = between(-W, W), far = between(1.2, 5); return along((t) => v(x * (1 + t * far * 0.45), low, 0.1 + t * far)); } });
    parts.push({ size: 18, move: 3, colour: colour("#ffd9a0", 0.5), line: () => { const x = between(-W, W) * 0.9, y = between(low + 0.2, high - 0.1), far = between(0.4, 3.2); return along((t) => v(x * (1 + t * far * 0.9), y + (y - 0.05) * t * far * 0.35, t * far)); } });
    // Something is waiting on the other side
    parts.push({ size: 9, colour: colour("#ffffff", 0.9), line: () => { const p = v(between(-W, W) * 0.9, between(low + 0.2, high - 0.1), between(-1.4, -0.3)); return along((t) => p.clone().add(v((t - 0.5) * 0.05, 0))); } });
    paint(parts);
  };

  // Blog: an open book, with its pages lifting off
  pictures.book = () => {
    const parts: Part[] = [];
    const page = (side: number, u: number, z: number, lift = 0) => v(side * u * 1.95, -1.15 + 0.42 * Math.sin(Math.PI * Math.pow(u, 0.6)) + lift, z);
    for (const side of [-1, 1]) {
      const edge = (z: number, lift: number) => smooth(...Array.from({ length: 21 }, (_, i) => page(side, i / 20, z, lift)));
      for (const [z, lift, bright] of [[1.15, 0, 1], [-1.15, 0, 0.8], [1.15, -0.09, 0.6], [1.15, -0.18, 0.5]]) parts.push(stroke(edge(z, lift), colour(PALE, bright), 2.4, 0.012));
      parts.push(stroke(straight(page(side, 1, -1.15), page(side, 1, 1.15)), colour(PALE), 2.4, 0.012));
      parts.push({ size: 9, colour: colour(PALE, 0.22), line: () => { const z = between(-1.15, 1.15); return along((t) => page(side, t, z)); } });
      // Lines of writing
      for (let i = 0; i < 8; i++) { const z = -0.85 + i * 0.24, to = i % 4 === 3 ? 0.55 : 0.88; parts.push({ size: 2.2, colour: colour([GOLD, PINK, BLUE][Math.floor(i / 3)], 0.9), line: () => { const from = between(0.14, to - 0.2); return along((t) => page(side, from + t * 0.2, z, 0.03)); } }); }
      // The cover underneath
      parts.push(stroke(straight(v(0, -1.38, 1.27), v(side * 2.1, -1.32, 1.27), v(side * 2.1, -1.32, -1.27), v(0, -1.38, -1.27)), colour(VIOLET), 2.6, 0.016));
    }
    parts.push({ size: 12, colour: colour(GOLD, 0.45), line: () => { const x = between(-0.5, 0.5), z = between(-1, 1), tall = between(0.5, 2.6); return along((t) => v(x * (0.2 + t * 1.6), -1.1 + t * tall, z)); } });
    for (const [x, y, z, lean, c, r] of [[-0.95, 0.35, 0.2, 0.4, BLUE, 0.3], [0.15, 0.95, 0, -0.2, GOLD, 0.34], [1.15, 0.5, 0.1, -0.5, PINK, 0.28], [-0.45, 1.75, -0.2, 0.25, VIOLET, 0.26], [0.95, 1.6, -0.2, -0.35, GREEN, 0.24]] as [number, number, number, number, string, number][]) {
      const at = (a: number, b: number) => v(a * r * 0.78, b * r, 0.25 * r * Math.sin(b * 3)).applyEuler(new THREE.Euler(-0.3, lean, lean)).add(v(x, y, z));
      parts.push(stroke(straight(at(-1, -1), at(1, -1), at(1, 1), at(-1, 1), at(-1, -1)), colour(c), 2.8, 0.01));
      for (const b of [0.45, 0, -0.45]) parts.push(stroke(straight(at(-0.6, b), at(b ? 0.6 : 0.2, b)), colour(c, 0.7), 2, 0.008));
    }
    paint(parts);
  };

  // The best AI tools: a trophy
  pictures.trophy = () => {
    const star = straight(...Array.from({ length: 11 }, (_, i) => { const a = Math.PI / 2 + (i / 10) * 6.283, r = i % 2 ? 0.17 : 0.4; return v(Math.cos(a) * r, 0.72 + Math.sin(a) * r, 1.02); }));
    const parts: Part[] = [...turned([[0.16, -0.55], [0.5, -0.35], [0.9, 0.2], [1.02, 0.9], [1.08, 1.6]], GOLD, 17, 0.4), ...turned([[0.42, -1.25], [0.15, -1.05], [0.11, -0.8], [0.16, -0.55]], GOLD, 5, 0.6)];
    parts.push(...box(v(0, -1.6), v(0.72, 0.32, 0.72), colour(VIOLET), undefined, 3), stroke(star, colour("#ffffff"), 6, 0.018));
    for (const side of [-1, 1]) for (const z of [-0.06, 0.06]) parts.push(stroke(smooth(v(side * 1.05, 1.3, z), v(side * 1.6, 1.35, z), v(side * 1.72, 0.8, z), v(side * 1.35, 0.2, z), v(side * 0.82, 0.05, z)), colour(ORANGE), 3, 0.022));
    // Confetti
    for (const c of [PINK, BLUE, GREEN, GOLD]) parts.push({ size: 2.2, colour: colour(c), line: () => { const a = between(0, 6.283), r = between(1.5, 2.3), p = v(Math.cos(a) * r, 0.7 + Math.sin(a) * r * 0.75, between(-0.6, 0.6)), way = inBall(0.09); return along((t) => p.clone().addScaledVector(way, t)); } });
    paint(parts);
  };

  // An AI agent: a secret agent's hat, glasses and collar, with nobody inside
  pictures.agent = () => {
    const parts: Part[] = [];
    const brim = (r: number, a: number) => v(Math.cos(a) * r, 0.62 + 0.13 * Math.cos(a * 2) * r * -0.6 - 0.05 * Math.sin(a), Math.sin(a) * r * 0.8);
    for (const [r, size, bright] of [[1.85, 11, 1], [1.78, 5, 0.6], [1.02, 5, 0.7]]) parts.push({ size, colour: colour(VIOLET, bright), line: () => { const a = between(0, 6.283); return along((t) => brim(r, a + t)); } });
    parts.push({ size: 11, colour: colour(VIOLET, 0.4), line: () => { const a = between(0, 6.283); return along((t) => brim(1.02 + t * 0.83, a)); } });
    const crown = (h: number, a: number) => { const r = 1.02 - h * 0.17; return v(Math.cos(a) * r, 0.62 + h * (1.12 - 0.2 * Math.pow(Math.abs(Math.sin(a)), 3)), Math.sin(a) * r * 0.8); };
    parts.push({ size: 15, colour: colour(VIOLET, 0.55), line: () => { const a = between(0, 6.283); return along((t) => crown(t, a)); } }, { size: 9, colour: colour(VIOLET), line: () => { const a = between(0, 6.283); return along((t) => crown(1, a + t * 1.4)); } });
    parts.push({ size: 14, colour: colour(PINK), line: () => { const a = between(0, 6.283), h = between(0.05, 0.27); return along((t) => crown(h, a + t * 1.2)); } });
    // Glasses, with something thinking behind them
    for (const side of [-1, 1]) {
      const lens = smooth(...Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.283; return v(side * 0.46 + Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.6) * 0.36, -0.12 + Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.7) * 0.25, 0.85); }));
      parts.push(stroke(lens, colour("#ffffff"), 5, 0.02), ball(v(side * 0.46, -0.12, 0.84), 0.13, colour(BLUE), 5));
      parts.push(stroke(straight(v(side * 0.82, -0.04, 0.85), v(side * 1.0, 0.02, 0)), colour("#ffffff", 0.7), 2.4, 0.014));
      // The coat: a tall collar, open at the front
      parts.push(stroke(straight(v(side * 0.14, -1.45, 0.8), v(side * 0.62, -0.72, 0.72), v(side * 1.12, -0.62, 0.05), v(side * 1.5, -1.3, 0.1), v(side * 1.95, -1.95, 0.1)), colour(GOLD), 3.2, 0.018), stroke(straight(v(side * 0.62, -0.72, 0.72), v(side * 1.05, -1.35, 0.7), v(side * 0.72, -1.5, 0.76), v(side * 0.06, -2.05, 0.8)), colour(GOLD), 3, 0.018));
      parts.push({ size: 8, colour: colour(GOLD, 0.35), line: () => { const x = between(0, 1); return along((t) => v(side * (0.7 + x * 0.75 + t * 0.3), -0.75 - x * 0.45 - t * (1.15 - x * 0.4), 0.6 - x * 0.5)); } });
    }
    parts.push(stroke(smooth(v(-0.12, -0.06, 0.87), v(0, -0.01, 0.9), v(0.12, -0.06, 0.87)), colour("#ffffff"), 6, 0.016));
    paint(parts);
  };

  // Tests in the cloud: results come down as reports
  pictures.cloud = () => {
    const parts: Part[] = [];
    const bumps: [number, number, number][] = [[-1.2, 0.55, 0.52], [-0.45, 1.05, 0.72], [0.55, 0.95, 0.62], [1.25, 0.5, 0.48]];
    const top = (x: number) => Math.max(0.05, ...bumps.map(([bx, by, r]) => (Math.abs(x - bx) < r ? by + Math.sqrt(r * r - (x - bx) ** 2) : 0.05)));
    const line = (z: number, small: number) => straight(...Array.from({ length: 90 }, (_, i) => { const x = -1.72 + (i / 89) * 3.45; return v(x * small, 0.4 + (top(x) - 0.4) * small, z); }), v(1.6 * small, 0.05, z), v(-1.6 * small, 0.05, z), v(-1.72 * small, 0.3, z));
    parts.push(stroke(line(0.35, 1), colour(BLUE), 3.2, 0.018), stroke(line(-0.35, 0.94), colour(BLUE, 0.5), 1.8, 0.018));
    parts.push({ size: 20, colour: colour(BLUE, 0.28), line: () => { const x = between(-1.6, 1.6), z = between(-0.3, 0.3); return along((t) => v(x, 0.05 + t * (top(x) - 0.05), z)); } });
    for (const [x, y, c, good] of [[-1.25, -1.2, GREEN, 1], [0, -1.45, GREEN, 1], [1.25, -1.2, PINK, 0]] as const) {
      parts.push(stroke(straight(v(x - 0.4, y - 0.5), v(x + 0.4, y - 0.5), v(x + 0.4, y + 0.3), v(x + 0.2, y + 0.5), v(x - 0.4, y + 0.5), v(x - 0.4, y - 0.5)), colour(c), 3.2, 0.014));
      if (good) parts.push(tick(v(x, y + 0.08), 0.19, c));
      else for (const d of [-1, 1]) parts.push(stroke(straight(v(x - 0.15, y + 0.08 - d * 0.15), v(x + 0.15, y + 0.08 + d * 0.15)), colour(c), 7, 0.018));
      parts.push(stroke(straight(v(x - 0.24, y - 0.27), v(x + 0.24, y - 0.27)), colour(c, 0.7), 3, 0.01));
      parts.push({ size: 3.5, colour: colour(c, 0.6), line: () => { const off = inBall(0.1), way = new THREE.CubicBezierCurve3(v(x * 0.7, 0.05), v(x * 0.7, -0.35), v(x, -0.3), v(x, y + 0.5)); return along((t) => way.getPoint(t).addScaledVector(off, 1 - t * 0.6)); } });
    }
    paint(parts);
  };

  // Three checks before AI gets in: a padlock with three ticks
  pictures.lock = () => {
    const parts: Part[] = [], s = new THREE.Shape(), l = -1.25, b = -1.75, w = 1.25, t = 0.3, r = 0.28;
    s.moveTo(l + r, b).lineTo(w - r, b).absarc(w - r, b + r, r, -Math.PI / 2, 0, false).lineTo(w, t - r).absarc(w - r, t - r, r, 0, Math.PI / 2, false).lineTo(l + r, t).absarc(l + r, t - r, r, Math.PI / 2, Math.PI, false).lineTo(l, b + r).absarc(l + r, b + r, r, Math.PI, Math.PI * 1.5, false);
    const rim = (z: number) => straight(...s.getSpacedPoints(90).map((p) => v(p.x, p.y, z))), front = rim(0.38), back = rim(-0.38);
    parts.push(stroke(front, colour(GOLD), 3, 0.018), stroke(back, colour(GOLD, 0.5), 1.8, 0.018));
    parts.push({ size: 11, colour: colour(GOLD, 0.4), line: () => { const u = between(0, 1), p = front.getPoint(u), q = back.getPoint(u); return along((k) => p.clone().lerp(q, k)); } });
    // The bar on top: a bent tube
    const bar = smooth(v(-0.78, 0.3), v(-0.78, 0.95), v(-0.58, 1.55), v(0, 1.82), v(0.58, 1.55), v(0.78, 0.95), v(0.78, 0.3));
    parts.push({ size: 22, colour: colour(PALE, 0.7), line: () => { const from = between(0, 0.7), a = between(0, 6.283); return along((k) => { const at = bar.getPoint(from + k * 0.3), way = bar.getTangent(from + k * 0.3); return at.add(v(-way.y, way.x).multiplyScalar(Math.cos(a) * 0.15)).add(v(0, 0, Math.sin(a) * 0.15)); }); } });
    for (let i = 0; i < 3; i++) { const at = v((i - 1) * 0.74, -0.72, 0.4), c = [BLUE, VIOLET, GREEN][i]; parts.push(ring(at, 0.29, colour(c), 3.4), tick(at, 0.15, c, 8)); }
    paint(parts);
  };

  // Five ways to write tests: a pencil, and five lines it has written
  pictures.pencil = () => {
    const parts: Part[] = [], tones = [PINK, GOLD, GREEN, BLUE, VIOLET], tip = v(0.35, -1.62, 0.2), way = v(0.52, 0.85, 0.05).normalize(), side = v(0.85, -0.52).normalize(), deep = way.clone().cross(side);
    const at = (d: number, a: number, r: number) => tip.clone().addScaledVector(way, d).addScaledVector(side, Math.cos(a) * r).addScaledVector(deep, Math.sin(a) * r);
    const R = 0.3, six = (d: number, r = R) => straight(...Array.from({ length: 7 }, (_, i) => at(d, (i / 6) * 6.283, r)));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; parts.push(stroke(straight(at(0.75, a, R), at(3.0, a, R)), colour(GOLD), 1.8, 0.012), stroke(straight(at(0.2, a, 0.08), at(0.75, a, R)), colour(PALE), 2.2, 0.01), stroke(straight(at(0, 0, 0), at(0.2, a, 0.08)), colour("#ffffff"), 4, 0.006), stroke(straight(at(3.0, a, R), at(3.28, a, R)), colour(PALE), 3, 0.012), stroke(straight(at(3.28, a, R), at(3.62, a, R * 0.9)), colour(PINK), 4, 0.02)); }
    parts.push({ size: 10, colour: colour(GOLD, 0.35), line: () => { const a = Math.floor(between(0, 6)), k = between(0, 1), p = (d: number) => at(d, (a / 6) * 6.283, R).lerp(at(d, ((a + 1) / 6) * 6.283, R), k); return along((t) => p(0.75 + t * 2.25)); } });
    for (const [d, c, r] of [[0.75, PALE, R], [3.0, PALE, R], [3.14, PALE, R], [3.28, PALE, R], [3.62, PINK, R * 0.9]] as const) parts.push(stroke(six(d, r), colour(c), 2.4, 0.01));
    tones.forEach((c, i) => {
      const y = 1.35 - i * 0.74, to = [0.55, 0.1, 0.35, -0.35, 0.3][i], mid = -2.0 + (to + 2.0) * 0.38;
      parts.push(ring(v(-2.3, y), 0.1, colour(c), 4), stroke(straight(v(-2.0, y), v(mid, y)), colour(c), 5, 0.022), stroke(straight(v(mid + 0.16, y), v(to, y)), colour(c, 0.55), 5, 0.022));
    });
    parts.push(ball(tip, 0.1, colour("#ffffff"), 2.5));
    paint(parts);
  };

  // All the posts: a stack of books, and something hot to drink
  pictures.books = () => {
    const parts: Part[] = [];
    let book: Part[] = [];
    [[1.55, 0.05, VIOLET], [1.35, -0.16, BLUE], [1.45, 0.14, GREEN], [1.2, -0.06, GOLD], [1.3, 0.2, PINK]].forEach(([w, spin, c], i) => {
      const y = -1.72 + i * 0.47, wide = w as number, turn = new THREE.Euler(0, spin as number, 0), at = (x: number, up: number, z: number) => v(x, up, z).applyEuler(turn).add(v(i % 2 ? 0.08 : -0.06, y));
      book = [];
      for (const up of [-0.2, 0.2]) book.push(stroke(straight(at(-wide, up, 0.95), at(wide, up, 0.95), at(wide, up, -0.95), at(-wide, up, -0.95), at(-wide, up, 0.95)), colour(c as string), 2, 0.016));
      // Spine at the front, pages showing at the side
      book.push({ size: 9, colour: colour(c as string, 0.4), line: () => { const up = between(-0.2, 0.2), from = between(-wide, wide * 0.4); return along((t) => at(from + t * wide * 0.6, up, 0.95)); } });
      book.push({ size: 4, colour: colour(PALE, 0.6), line: () => { const up = between(-0.15, 0.15); return along((t) => at(wide - 0.05, up, 0.88 - t * 1.76)); } });
      for (const x of [-0.62, 0.62]) book.push(stroke(straight(at(x * wide * 1.2, -0.2, 0.97), at(x * wide * 1.2, 0.2, 0.97)), colour(c as string), 5, 0.014));
      book.push(stroke(straight(at(-wide * 0.42, 0, 0.98), at(wide * 0.42, 0, 0.98)), colour("#ffffff", 0.8), 2.6, 0.012));
      parts.push(...moving(1 + i, book));
    });
    const cup = turned([[0.3, 0.42], [0.4, 0.6], [0.44, 1.05]], PALE, 6, 0.6); parts.push(...moving(6, cup));
    parts.push(...moving(6, [stroke(smooth(v(0.42, 0.95), v(0.72, 0.95), v(0.72, 0.62), v(0.38, 0.58)), colour(PALE), 5, 0.02)]));
    for (const x of [-0.18, 0, 0.18]) parts.push({ size: 2.6, move: 7, colour: colour(ORANGE, 0.6), line: () => { const off = inBall(0.03), from = between(0, 0.5); return along((t) => { const k = from + t * 0.5; return v(x + Math.sin(k * 6 + x * 9) * 0.09, 1.15 + k * 0.8).add(off); }); } });
    paint(parts);
  };
  return pictures;
};
