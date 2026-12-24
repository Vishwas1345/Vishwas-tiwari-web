import * as THREE from "three";
import type { ShapeName } from "./control";

/**
 * Shapes that do something when they arrive. A part drawn with `move: n` follows the n-th matrix here.
 * play: `t` runs from 0 to 1 while the story is told, `since` counts the seconds since it began.
 */
export const PARTS = 12;
/** A part's number is kept in its colour's spare channel, after this. */
export const FIRST = 200;

type Set = (part: number, m: THREE.Matrix4, light?: number) => void;
type Story = { seconds: number; /** Parts that may run off the screen: not counted in the size on phones. */ loose: number[]; play: (t: number, since: number, set: Set) => void };

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const clamp = THREE.MathUtils.clamp;
const between = (t: number, a: number, b: number) => THREE.MathUtils.smoothstep(t, a, b);
const turn = new THREE.Matrix4(), place = new THREE.Matrix4(), back = new THREE.Matrix4();

/** The truck's road: from far away, past the pin, and off the screen. It parks at 0, 0. */
export const ROUTE = new THREE.CatmullRomCurve3([v(-5.6, 0, -12), v(-3.1, 0, -5.8), v(-1.7, 0, -1.3), v(0, 0, 0), v(3, 0, 0), v(7, 0, 0.6)]);
const PARK = Array.from({ length: 601 }, (_, i) => i / 600).reduce((best, u) => (ROUTE.getPointAt(u).lengthSq() < ROUTE.getPointAt(best).lengthSq() ? u : best));
const DRIVE = ROUTE.getLength() * PARK;
export const WHEELS = [-1.45, -0.75, 0.88], AXLE = -0.8, WHEEL = 0.3;
const body = new THREE.Matrix4(), wheel = new THREE.Matrix4();

const truck: Story = {
  seconds: 3.4, loose: [6, 7],
  play: (t, since, set) => {
    const left = (1 - t) ** 2.4, at = ROUTE.getPointAt(PARK * (1 - left)), way = ROUTE.getTangentAt(PARK * (1 - left)), stopped = Math.max(0, since - 3.1);
    const facing = Math.atan2(-way.z, way.x) * clamp(left * 12, 0, 1);
    // It rocks once as it brakes, then the engine idles
    const rock = -0.05 * Math.sin(stopped * 7) * Math.exp(-stopped * 2.6);
    body.makeRotationFromEuler(new THREE.Euler(0, facing, rock, "YXZ")).setPosition(at.x, at.y + 0.006 * Math.sin(since * 34), at.z);
    set(1, body);
    WHEELS.forEach((x, i) => {
      wheel.copy(body).multiply(place.makeTranslation(x, AXLE, 0)).multiply(turn.makeRotationZ((left * DRIVE) / WHEEL)).multiply(back.makeTranslation(-x, -AXLE, 0));
      set(2 + i, wheel);
    });
    // The pin jumps for joy when the truck gets there
    const happy = Math.max(0, since - 2.7), hop = 0.42 * Math.abs(Math.sin(happy * 5)) * Math.exp(-happy * 1.5);
    set(5, place.makeTranslation(0, hop, 0), 1 + hop * 2);
    set(6, body, clamp(left * 6, 0, 1.6));
  },
};

/** Which way the open door was drawn, and where its hinges are. */
export const SWING = 1.15, HINGE = v(-0.78, 0, 0.1);
const door: Story = {
  seconds: 3, loose: [2, 3],
  play: (t, since, set) => {
    // Opens a crack, waits, then swings wide and settles
    const crack = between(t, 0.05, 0.2) * 0.1, wide = between(t, 0.3, 0.95), late = Math.max(0, since - 2.8);
    const angle = Math.PI + (SWING - Math.PI) * (crack + (1 - crack) * wide) + 0.06 * Math.sin(late * 4) * Math.exp(-late * 1.8);
    set(1, place.makeTranslation(HINGE.x, 0, HINGE.z).multiply(turn.makeRotationY(angle - SWING)).multiply(back.makeTranslation(-HINGE.x, 0, -HINGE.z)));
    const flood = between(t, 0.35, 1), flash = 1 + 1.3 * Math.sin(Math.PI * clamp((t - 0.4) / 0.6, 0, 1)), breath = 1 + 0.12 * Math.sin(since * 1.4);
    set(2, turn.makeScale(0.3 + 0.7 * flood, 1, 0.02 + 0.98 * flood), flood * flash * breath);
    set(3, turn.makeScale(0.6 + 0.4 * flood, 1, 0.02 + 0.98 * flood), flood * flash * breath);
    set(4, turn.identity(), 0.25 + crack * 4 * (1 - wide) + 0.75 * wide * flash);
  },
};

/** Overshoots a little, then settles at 1. */
const spring = (x: number) => { const t = clamp(x, 0, 1); return 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; };

/** Each month's towers grow out of the ground, January first. Ground level is at -1.25. */
const GROUND = -1.25;
const growing: Story = {
  seconds: 3.2, loose: [],
  play: (t, _, set) => {
    for (let m = 0; m < 12; m++) {
      const own = clamp((t - m * 0.055) / 0.36, 0, 1), up = Math.max(0.001, spring(own));
      set(1 + m, place.makeTranslation(0, GROUND, 0).multiply(turn.makeScale(1, up, 1)).multiply(back.makeTranslation(0, -GROUND, 0)), 0.15 + 0.85 * between(own, 0, 0.5) + 1.2 * Math.sin(Math.PI * own));
    }
  },
};

/** TestDino lands first, then its tools fly in and dock one by one, then they start talking. */
const docking: Story = {
  seconds: 3.4, loose: [],
  play: (t, since, set) => {
    for (let i = 0; i < 6; i++) {
      const own = clamp((t - 0.14 - i * 0.085) / 0.3, 0, 1), a = (i / 6) * Math.PI * 2, out = (Math.cos(a) < -0.6 ? 0.9 : 2.6) * (1 - spring(own)); // the left one comes in short, as the words are there
      set(1 + i, place.makeTranslation(Math.cos(a) * out, 1.4 * (1 - own) ** 2, -Math.sin(a) * out), between(own, 0, 0.35) * (1 + 1.6 * Math.exp(-(((own - 0.75) * 7) ** 2))));
    }
    set(7, turn.makeScale(1, 1, 1).setPosition(0, 1.2 * (1 - spring(t / 0.26)), 0), between(t, 0, 0.12));
    set(8, turn.identity(), between(t, 0.6, 0.85));
    set(9, turn.identity(), between(t, 0.8, 1) * (1 + 0.3 * Math.sin(since * 2.4)));
  },
};

/** The iceberg comes up from below, rolls a little and settles. */
const surfacing: Story = {
  seconds: 2.6, loose: [],
  play: (t, since, set) => {
    const up = spring(t / 0.8), roll = 0.16 * Math.sin(since * 2.6) * Math.exp(-since * 0.75);
    set(1, turn.makeRotationZ(roll).setPosition(0, -1.5 * (1 - up) + 0.03 * Math.sin(since * 1.1), 0), between(t, 0, 0.5));
    set(2, place.makeScale(1, 1 + 5 * Math.exp(-since * 1.1), 1).setPosition(0, -0.72 * 5 * Math.exp(-since * 1.1), 0), 1 + Math.exp(-since));
  },
};

/** Commit Climb's trail lights up from the bottom, behind a climber made of light, and then the flag goes up. */
export const STEPS = 8;
export const climb: { trail?: THREE.Curve<THREE.Vector3>; flag: THREE.Vector3 } = { flag: v(0, 0) };
const climbing: Story = {
  seconds: 4.2, loose: [],
  play: (t, since, set) => {
    const way = between(t, 0.06, 0.78), there = climb.trail!.getPointAt(way), top = clamp((t - 0.76) / 0.2, 0, 1), { x, y, z } = climb.flag;
    for (let i = 0; i < STEPS; i++) { const own = clamp(way * STEPS - i, 0, 1); set(1 + i, turn.identity(), 0.06 + 0.94 * own + 0.9 * Math.sin(Math.PI * own)); }
    set(9, place.makeTranslation(x, y, z).multiply(turn.makeScale(1, Math.max(0.001, spring(top)), 1)).multiply(back.makeTranslation(-x, -y, -z)), between(top, 0, 0.3));
    set(10, place.makeTranslation(x, y, z).multiply(turn.makeScale(Math.max(0.001, spring((t - 0.86) / 0.14)), Math.max(0.001, spring(top)), 1)).multiply(back.makeTranslation(-x, -y, -z)), between(t, 0.84, 0.92));
    set(11, turn.makeTranslation(there.x, there.y + 0.08, there.z), way < 1 ? 1.6 : 1.6 * Math.exp(-Math.max(0, since - 3.4) * 2));
  },
};

/** Falls, bounces twice, stays. Gives how high it still is. */
const drop = (x: number) => { const t = clamp(x, 0, 1); return t < 0.5 ? 1 - (t / 0.5) ** 2 : t < 0.8 ? 0.09 * (1 - ((t - 0.65) / 0.15) ** 2) : 0.025 * (1 - ((t - 0.9) / 0.1) ** 2); };
const stacking: Story = {
  seconds: 3.2, loose: [],
  play: (t, since, set) => {
    for (let i = 0; i < 6; i++) {
      const own = clamp((t - i * 0.115) / 0.3, 0, 1);
      set(1 + i, turn.makeRotationY((1 - own) ** 2 * (i % 2 ? 0.9 : -0.9)).setPosition(0, 3 * drop(own), 0), between(own, 0, 0.25));
    }
    set(7, turn.identity(), between(t, 0.88, 1) * (1 + 0.25 * Math.sin(since * 1.7)));
  },
};

/** Dino stomps in, the floor rings with every step, then somebody asks a question. */
const stomping: Story = {
  seconds: 3.6, loose: [],
  play: (t, since, set) => {
    const walk = clamp(t / 0.5, 0, 1), step = walk * 4, lift = walk < 1 ? Math.abs(Math.sin(step * Math.PI)) : 0, hit = walk < 1 ? (1 - (step % 1)) ** 3 * (step > 1 ? 1 : 0) : Math.exp(-(since - 1.8) * 4);
    set(1, turn.makeRotationZ(0.09 * Math.sin(step * Math.PI) * (1 - walk)).setPosition(2.1 * (1 - walk), 0.3 * lift, -2.4 * (1 - walk)), between(t, 0, 0.12));
    set(2, turn.makeScale(1 + 0.1 * hit, 1, 1 + 0.1 * hit), 1 + 1.8 * hit);
    [[3, 0.58, -1.55, 1.575], [4, 0.8, -0.8, 0.695]].forEach(([part, from, x, y]) => {
      const own = (t - from) / 0.16, size = Math.max(0.001, spring(own));
      set(part, place.makeTranslation(x, y, 0.25).multiply(turn.makeScale(size, size, size)).multiply(back.makeTranslation(-x, -y, -0.25)), between(own, 0, 0.6));
    });
  },
};

/** The plug pulls back, pushes in, sparks fly, and the socket gets its power. */
export const PUSH = 0.72;
const plugging: Story = {
  seconds: 2.6, loose: [],
  play: (t, since, set) => {
    const pull = between(t, 0.08, 0.34), push = clamp((t - 0.36) / 0.16, 0, 1) ** 3, after = Math.max(0, since - 1.36), shake = 0.05 * Math.sin(after * 38) * Math.exp(-after * 6) * (push === 1 ? 1 : 0);
    const on = push === 1 ? 1 : 0, flash = on * Math.exp(-after * 2.4), flicker = on * (0.22 + 0.2 * Math.max(0, Math.sin(since * 2.1)) ** 6);
    set(1, turn.makeTranslation(-0.3 * pull * (1 - push) + PUSH * push + shake, 0, 0), 1 + flash);
    const size = 0.75 + 0.5 * flash;
    set(2, place.makeTranslation(0.24, 0, 0).multiply(turn.makeScale(size, size, size)).multiply(back.makeTranslation(-0.24, 0, 0)), 3 * flash + flicker);
    set(3, turn.makeTranslation(shake, 0, 0), 0.3 + 0.7 * on + 1.2 * flash);
  },
};

/** The rocket shakes on its pad, lights up, climbs and hovers. */
const launching: Story = {
  seconds: 3.6, loose: [],
  play: (t, since, set) => {
    const lit = between(t, 0.12, 0.32), up = between(t, 0.32, 0.95), shake = 0.022 * lit * (1 - up);
    const y = -0.86 * (1 - up) + 0.05 * Math.sin(since * 1.6) * up, x = Math.sin(since * 61) * shake, flicker = 1 + 0.09 * Math.sin(since * 31) + 0.06 * Math.sin(since * 47);
    set(1, turn.makeRotationZ(-0.07 * up + 0.02 * Math.sin(since * 1.1) * up).setPosition(x, y, 0));
    // The flame hangs from the engine, short until there is room under it
    body.copy(turn).multiply(place.makeTranslation(0, -0.98, 0)).multiply(wheel.makeScale(0.6 + 0.4 * up, Math.max(0.001, lit * (0.12 + 0.88 * up) * flicker), 0.6 + 0.4 * up)).multiply(back.makeTranslation(0, 0.98, 0));
    set(2, body, lit * (1 + 0.7 * (1 - up)));
    const roll = between(t, 0.14, 0.7), wide = 0.35 + 0.65 * roll + 0.03 * Math.sin(since * 0.9);
    set(3, place.makeTranslation(0, -2.05, 0).multiply(turn.makeScale(wide, 0.3 + 0.7 * roll, wide)).multiply(back.makeTranslation(0, 2.05, 0)), roll * (1 + 0.9 * (1 - up)));
  },
};

export const MOVES: Partial<Record<ShapeName, Story>> = {
  pin: truck, door, year: growing, hub: docking, iceberg: surfacing, mountain: climbing, books: stacking, dino: stomping, plug: plugging, rocket: launching,
};
