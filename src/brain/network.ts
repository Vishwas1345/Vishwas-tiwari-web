// The real network from github.com/Vishwas1345/Digit-Recognizer, run in the browser.
// weights.json is that repo's models/weights.npz with each matrix stored as 16-bit whole numbers.
import raw from "./weights.json";

export const LAYERS = [784, 128, 64, 10];

const unpack = (w: { q: string; m: number }) => {
  const bytes = Uint8Array.from(atob(w.q), (c) => c.charCodeAt(0));
  return Float32Array.from(new Int16Array(bytes.buffer), (v) => (v / 32767) * w.m);
};

/** WEIGHTS[l][i * LAYERS[l] + j] joins cell j of layer l to cell i of the next layer. */
export const WEIGHTS = [unpack(raw.W0), unpack(raw.W1), unpack(raw.W2)];
const BIAS = [raw.b0.v, raw.b1.v, raw.b2.v];

/** Every layer's values, from the picture to the ten chances that add up to 1. */
export type Thought = Float32Array[];

export const think = (picture: Float32Array): Thought => {
  const layers: Thought = [picture];
  for (let l = 0; l < 3; l++) {
    const cells = LAYERS[l + 1];
    const inputs = LAYERS[l];
    const out = new Float32Array(cells);
    for (let i = 0; i < cells; i++) {
      let sum = BIAS[l][i];
      for (let j = 0; j < inputs; j++) sum += WEIGHTS[l][i * inputs + j] * layers[l][j];
      out[i] = l < 2 ? Math.max(0, sum) : sum;
    }
    layers.push(out);
  }
  const scores = layers[3];
  const top = Math.max(...scores);
  const e = scores.map((v) => Math.exp(v - top));
  const total = e.reduce((a, b) => a + b);
  layers[3] = e.map((v) => v / total);
  return layers;
};

export const bestGuess = (t: Thought) => {
  const digit = t[3].indexOf(Math.max(...t[3]));
  return { digit, sure: Math.round(t[3][digit] * 100) };
};

/**
 * Turns a drawing into the 28x28 picture the network was trained on: crop to the ink,
 * scale its longer side to 20, then centre it by weight. Same steps as app.py in that repo.
 */
export const readDrawing = (pad: HTMLCanvasElement): Float32Array | null => {
  const size = pad.width;
  const px = pad.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, size, size).data;
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (px[(y * size + x) * 4 + 3] > 38) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  if (x1 < 0) return null;

  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const scale = 20 / Math.max(w, h);
  const small = document.createElement("canvas");
  small.width = small.height = 28;
  const ctx = small.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  const at = (left: number, top: number) => {
    ctx.clearRect(0, 0, 28, 28);
    ctx.drawImage(pad, x0, y0, w, h, left, top, w * scale, h * scale);
    const d = ctx.getImageData(0, 0, 28, 28).data;
    return Float32Array.from({ length: 784 }, (_, i) => d[i * 4 + 3] / 255);
  };
  const left = 14 - (w * scale) / 2;
  const top = 14 - (h * scale) / 2;
  let mass = 0, cx = 0, cy = 0;
  at(left, top).forEach((v, i) => {
    mass += v;
    cx += v * (i % 28);
    cy += v * Math.floor(i / 28);
  });
  if (!mass) return null;
  return at(left + Math.round(13.5 - cx / mass), top + Math.round(13.5 - cy / mass));
};
