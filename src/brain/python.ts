// The brain on the opening screen is written in Python. This decides where every letter goes.
import * as THREE from "three";
import { fold, FOLDS } from "./shapes";

const CODE = `import torch
from fastapi import FastAPI
app = FastAPI()
class Brain(torch.nn.Module):
    def __init__(self, size=512):
        super().__init__()
        self.memory = torch.nn.Embedding(50000, size)
        self.think = torch.nn.Transformer(size, nhead=8)
    def forward(self, words):
        seen = self.memory(words)
        return self.think(seen, seen)
brain = Brain()
learn = torch.optim.AdamW(brain.parameters(), lr=0.001)
for question, answer in lessons:
    guess = brain(question)
    loss = distance(guess, answer)
    loss.backward()
    learn.step()
    learn.zero_grad()
@app.post("/ask")
async def ask(question: str):
    facts = await search(question, limit=5)
    if not facts:
        return {"answer": "I don't know yet"}
    return {"answer": brain.reply(question, facts)}`.split("\n").map((line) => line.trim()).join("  ") + "  ";

// Colours like a code editor: words of the language, text, numbers, names being called
const PAINT: [RegExp, string][] = [
  [/"[^"]*"/y, "#2fe39b"], [/@[\w.]+/y, "#ffd02e"], [/\b(import|from|class|def|return|for|in|if|not|async|await)\b/y, "#ff4d90"],
  [/\b\d[\d.]*/y, "#ffab1f"], [/\w+(?=\()/y, "#38c2ff"], [/\bself\b/y, "#ff8a4c"], [/\w+/y, "#cdbcff"], [/[^]/y, "#8f9ac0"],
];
const letters: { glyph: number; colour: THREE.Color }[] = [];
for (let i = 0; i < CODE.length; ) {
  for (const [pattern, colour] of PAINT) {
    pattern.lastIndex = i;
    const found = pattern.exec(CODE)?.[0];
    if (!found) continue;
    for (const letter of found) letters.push({ glyph: letter.charCodeAt(0) - 32, colour: new THREE.Color(colour) });
    i += found.length;
    break;
  }
}

export const LETTER = { wide: 0.052, high: 0.088 };
type Part = { at: THREE.Vector3; size: THREE.Vector3; folded: boolean; dim: number };
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const PARTS: Part[] = [1, -1].flatMap((side) => [
  { at: v(0, 0.28, side * 0.5), size: v(2, 1.32, 0.86), folded: true, dim: 1 },
  { at: v(0.42, -0.5, side * 0.84), size: v(1.15, 0.46, 0.46), folded: true, dim: 1 },
]).concat({ at: v(-1.3, -0.84, 0), size: v(0.68, 0.44, 0.88), folded: false, dim: 0.7 }, { at: v(-0.55, -1.2, 0), size: v(0.2, 0.85, 0.2), folded: false, dim: 0.7 });
const within = (p: THREE.Vector3, part: Part) => {
  const d = p.clone().sub(part.at);
  if (part === PARTS[0] || part === PARTS[2]) d.y /= d.y < 0 ? 0.62 : 1;
  return d.divide(part.size).length() < 0.98;
};

/** Every letter: where it sits, which way it faces, which letter it is, and its colour. */
export const writeBrain = () => {
  const place: number[] = [], right: number[] = [], up: number[] = [], glyph: number[] = [], colour: number[] = [];
  let next = 0;
  for (const part of PARTS) {
    const { at, size, folded, dim } = part, big = part === PARTS[0] || part === PARTS[2];
    const point = (lat: number, long: number) => {
      const p = v(Math.cos(lat) * Math.cos(long) * size.x, Math.sin(lat) * size.y, Math.cos(lat) * Math.sin(long) * size.z);
      if (big && p.y < 0) p.y *= 0.62; // a brain is flatter underneath
      return p;
    };
    for (let lat = Math.PI / 2 - 0.06; lat > -Math.PI / 2; ) {
      // One line of code goes once round, left to right as seen from outside
      for (let long = Math.PI * 1.5; long > -Math.PI / 2; ) {
        const p = point(lat, long), ahead = point(lat, long - 0.01).sub(p), step = ahead.length() / 0.01;
        long -= LETTER.wide / Math.max(step, 0.05);
        const { glyph: g, colour: c } = letters[next++ % letters.length];
        if (g === 0) continue;
        const ridge = folded ? THREE.MathUtils.smoothstep(Math.abs(fold(p, FOLDS)), 0.12, 0.75) : 1;
        const out = p.clone().divide(size).divide(size).normalize(), along = ahead.normalize();
        p.multiplyScalar(folded ? 0.95 + 0.09 * ridge : 1).add(at);
        if (ridge < 0.08 || (at.z && p.z * at.z < 0) || PARTS.some((other) => other !== part && within(p, other))) continue;
        place.push(p.x, p.y, p.z);
        right.push(along.x, along.y, along.z);
        const upward = out.cross(along);
        up.push(upward.x, upward.y, upward.z);
        glyph.push(g);
        colour.push(c.r * ridge * dim, c.g * ridge * dim, c.b * ridge * dim);
      }
      const here = point(lat, 0), below = point(lat - 0.01, 0), under = point(lat - 0.01, Math.PI / 2).sub(point(lat, Math.PI / 2));
      lat -= (LETTER.high * 0.01) / Math.max(0.002, Math.min(below.sub(here).length(), under.length()) * 0.5 + Math.max(below.length(), under.length()) * 0.5);
    }
  }
  return { place, right, up, glyph, colour };
};
