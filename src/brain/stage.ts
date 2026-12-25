import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { control, LAYERS, type ShapeName } from "./control";
import { FIRST, MOVES, PARTS } from "./moves";
import type { Thought } from "./network";
import { LETTER, writeBrain } from "./python";
import { allSections, sectionOnScreen } from "./sections";
import { cellAt, LABELS, LOOK, NEURONS, ORDER, POINTS, shapeMaker, SOLID } from "./shapes";
import { yearReady } from "./year";

const MIRROR = /* glsl */ `
uniform float mirror, floorAt; // mirror is 1 for the copy that shows in the floor
uniform vec3 floorUp;
/** Flips a place into the floor, and gives how bright it still is there. */
vec4 reflected(vec4 world, out float left) {
  float above = dot(world.xyz, floorUp) - floorAt;
  left = mirror > 0.5 ? step(0.0, above) * 0.62 * exp(-above * 1.0) : 1.0;
  if (mirror > 0.5) world.xyz -= floorUp * above * 1.72; // a little squashed, so more of it fits on the screen
  return world;
}
`;
const VERTEX = /* glsl */ `
precision highp float;
precision highp sampler2D;
${MIRROR}uniform sampler2D placesA, placesB, placesC, coloursA, coloursB, coloursC, firing;
uniform int shapeA, shapeB, shapeC, region;
uniform float mixAB, mixC, time, aspect, glow, net, regionOn, dots;
uniform float distanceFix;
uniform mat4 moves[${PARTS * 3}]; // where the moving parts of shapes A, B and C are now
uniform vec2 pointer;
uniform float awake; // 0 to 1 as neurons fly in from all over the screen on first load
uniform vec3 wave; // where it was clicked, and how long ago
attribute vec2 info; // how far along the neuron, and a random number for it
varying vec3 tint;

vec4 colourOf(sampler2D colours) { return texelFetch(colours, ivec2(gl_VertexID / ${POINTS}, 0), 0); }
/** How a moving part is placed. Its brightness travels along in a spare corner. */
mat4 moveOf(int slot, vec4 colour) {
  int part = int(colour.a * 255.0 + 0.5) - ${FIRST + 1};
  return part >= 0 && part < ${PARTS} ? moves[slot * ${PARTS} + part] : mat4(1.0);
}
vec3 place(sampler2D places) {
  vec4 p = texelFetch(places, ivec2(gl_VertexID % 1024, gl_VertexID / 1024), 0);
  float a = time * p.w; // w is how fast this neuron circles the middle, usually 0
  return vec3(p.x * cos(a) + p.z * sin(a), p.y, p.z * cos(a) - p.x * sin(a));
}
float isSolid(vec4 colour) { return int(colour.a * 255.0 + 0.5) == ${SOLID} ? 1.0 : 0.0; }
/** The chosen part lights up and the rest goes dim, in the two shapes that have parts to choose. */
float chosen(int shape, vec4 colour) {
  if (shape != ${ORDER.indexOf("brain")} && shape != ${ORDER.indexOf("small")}) return 1.0;
  return int(colour.a * 255.0 + 0.5) == region ? 2.1 : 0.2;
}
float late(float f) { return smoothstep(info.y * 0.4, 0.6 + info.y * 0.4, f); } // neurons do not all move at once

void main() {
  float ab = late(mixAB), c = late(mixC);
  vec4 ca = colourOf(coloursA), cb = colourOf(coloursB), cc = colourOf(coloursC);
  mat4 ma = moveOf(0, ca), mb = moveOf(1, cb), mc = moveOf(2, cc);
  vec3 p = mix(mix((ma * vec4(place(placesA), 1.0)).xyz, (mb * vec4(place(placesB), 1.0)).xyz, ab), (mc * vec4(place(placesC), 1.0)).xyz, c);
  ca.rgb *= 1.0 + ma[0].w; cb.rgb *= 1.0 + mb[0].w; cc.rgb *= 1.0 + mc[0].w;
  float loose = max(shapeA == shapeB ? 0.0 : sin(ab * 3.14159) * (1.0 - c), sin(c * 3.14159));
  p += loose * 0.38 * vec3(sin(p.y * 2.0 + info.y * 40.0), cos(p.x * 2.0 + info.y * 31.0), sin(p.x * 1.7 + info.y * 23.0));
  float asleep = 1.0 - late(awake);
  p += asleep * asleep * 3.2 * vec3(sin(info.y * 91.0), cos(info.y * 57.0), sin(info.y * 133.0));
  p += 0.012 * sin(time * 1.3 + info.y * 50.0 + p.yzx * 3.0);
  float left;
  vec4 view = viewMatrix * reflected(modelMatrix * vec4(p, 1.0), left);
  gl_Position = projectionMatrix * view;

  vec3 colour = mix(mix(ca.rgb, cb.rgb, ab), cc.rgb, c);
  // The far side goes dark, so it looks solid
  vec3 outward = normalize(mat3(modelViewMatrix) * ((p - vec3(0.0, 0.1, 0.0)) / vec3(3.6, 1.7, 1.7)));
  float facing = smoothstep(-0.15, 0.55, -dot(outward, normalize(view.xyz)));
  colour *= mix(1.0, 0.03 + 1.3 * facing, mix(mix(isSolid(ca), isSolid(cb), ab), isSolid(cc), c));
  float fire = texelFetch(firing, ivec2(gl_VertexID / ${POINTS}, 0), 0).r;
  float pulse = exp(-pow((fract(time * (0.12 + 0.1 * info.y) + info.y * 17.0 - info.x * 0.55) - 0.5) * 17.0, 2.0));
  vec2 screen = gl_Position.xy / gl_Position.w, wide = vec2(aspect, 1.0);
  vec2 toPointer = (screen - pointer) * wide;
  float near = exp(-dot(toPointer, toPointer) * 16.0) * (1.0 - net);
  float ring = exp(-pow((length((screen - wave.xy) * wide) - wave.z * 1.5) * 9.0, 2.0)) * exp(-wave.z * 1.4);
  float hot = pulse * mix(1.0, fire * 1.6, net) + near * 0.3 + ring * 0.7;
  float depth = mix(0.22, 1.0, smoothstep(-12.6, -6.4, view.z + distanceFix));
  float lit = mix(mix(chosen(shapeA, ca), chosen(shapeB, cb), ab), chosen(shapeC, cc), c);
  tint = (colour * (mix(0.17, 0.02 + fire * 0.75, net) + hot * 0.95) + pulse * mix(0.1, fire * 0.2, net)) * depth * glow * mix(1.0, lit, regionOn) * left;
  gl_PointSize = min(dots * (1.5 + hot * 3.2) * (9.0 / -view.z), dots * 16.0); // not huge when flying past
}`;
// Letters: small flat pictures of a character that sit on the brain
const LETTERS = /* glsl */ `
${MIRROR}uniform float shown, awake, time, aspect;
uniform vec2 pointer;
attribute vec3 place, right, up, paint;
attribute float glyph, chance;
varying vec2 spot;
varying vec3 tint;
void main() {
  vec3 out3 = cross(right, up);
  float away = 1.0 - smoothstep(chance * 0.4, 0.6 + chance * 0.4, awake);
  float trip = fract(time * 0.09 + chance * 13.0);
  float coming = fract(chance * 41.0) < 0.05 ? pow(1.0 - smoothstep(0.0, 0.5, trip), 2.0) : 0.0; // a few keep flying in
  vec3 p = place + out3 * ((1.0 - shown) * (0.3 + chance * 1.6)) + normalize(place * vec3(place.x < 0.0 ? 0.12 : 0.6, 1.0, 1.0) + vec3(0.0, 0.4, 0.0)) * coming * 1.5;
  p += away * away * 4.0 * vec3(sin(chance * 91.0), cos(chance * 57.0), sin(chance * 133.0));
  float size = 1.0 + 1.2 * max(coming, away);
  float facing = dot(normalize(mat3(modelViewMatrix) * out3), -normalize((modelViewMatrix * vec4(p, 1.0)).xyz));
  float x = facing < 0.0 ? -position.x : position.x; // never show a letter mirrored
  float left;
  vec4 view = viewMatrix * reflected(modelMatrix * vec4(p + (right * x * ${LETTER.wide} + up * position.y * ${LETTER.high}) * size * 1.12, 1.0), left);
  gl_Position = projectionMatrix * view;
  vec2 toPointer = (gl_Position.xy / gl_Position.w - pointer) * vec2(aspect, 1.0);
  float near = exp(-dot(toPointer, toPointer) * 16.0);
  float typed = exp(-pow((fract(time * 0.15 - place.x * 0.12 + place.y * 0.9) - 0.5) * 9.0, 2.0)); // a line of light runs through the code
  tint = paint * shown * shown * (0.62 + 0.5 * typed + 0.5 * near) * max(smoothstep(0.0, 0.6, facing), max(coming, away) * 0.7) * left;
  spot = (vec2(mod(glyph, 16.0), floor(glyph / 16.0)) + vec2(position.x + 0.5, 0.5 - position.y)) / vec2(16.0, 6.0);
}`;
/** One picture with every character a keyboard can type, 16 to a row. */
const alphabet = () => {
  const c = document.createElement("canvas"), wide = 64, high = 108;
  c.width = wide * 16;
  c.height = high * 6;
  const pen = c.getContext("2d")!;
  pen.font = `600 ${high * 0.82}px ui-monospace, Menlo, Consolas, monospace`;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillStyle = "#fff";
  for (let g = 0; g < 95; g++) pen.fillText(String.fromCharCode(g + 32), (g % 16 + 0.5) * wide, (Math.floor(g / 16) + 0.52) * high, wide);
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.anisotropy = 8;
  return t;
};
/** The floor: dark and polished, with a pool of the shape's own light on it. */
const FLOOR = /* glsl */ `
uniform vec3 light;
varying vec2 at;
void main() {
  float r = length(at);
  float pool = exp(-r * r * 9.0) * 0.085 + exp(-r * r * 3.0) * 0.022;
  float edge = exp(-pow((r - 0.5) * 90.0, 2.0)) * 0.13; // a thin ring, like a stage
  float grain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(max(light * (pool + edge) * smoothstep(1.0, 0.6, r) + grain * step(r, 1.0), 0.0), 1.0);
}`;
/** The reflection is drawn small and spread out here, so it looks like a polished floor and not like a mirror. */
const SOFT = /* glsl */ `
uniform sampler2D picture;
uniform vec2 reach;
varying vec2 at;
void main() {
  vec3 sum = vec3(0.0);
  float all = 0.0;
  for (int x = -3; x <= 3; x++) for (int y = -3; y <= 3; y++) {
    float w = exp(-float(x * x + y * y) * 0.22);
    sum += texture2D(picture, at + vec2(x, y) * reach).rgb * w;
    all += w;
  }
  gl_FragColor = vec4(sum / all * 0.8, 1.0);
}`;
/** Neurons rushing past while flying to another page. */
const RUSH = /* glsl */ `
attribute vec4 streak; // angle, distance from the middle, start, and which end
uniform float travel, rush;
uniform vec3 light;
varying vec3 tint;
void main() {
  float z = mod(streak.z * 26.0 - travel, 26.0) + streak.w * (0.4 + 5.0 * rush);
  vec2 way = vec2(cos(streak.x + z * 0.02), sin(streak.x + z * 0.02)) * streak.y;
  gl_Position = projectionMatrix * vec4(way, -z, 1.0);
  tint = mix(light, vec3(0.75, 0.82, 1.0), 0.45) * rush * (1.0 - streak.w) * smoothstep(26.0, 14.0, z) * 0.9;
}`;
const LINE = `varying vec3 tint; void main() { gl_FragColor = vec4(tint, 1.0); }`;
const DOT = `varying vec3 tint; void main() { float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(tint * (1.0 - r * 1.6) * 1.7, 1.0); }`;

const mix = THREE.MathUtils.lerp;
const LEVEL = { blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true };

/** Starts drawing. Throws when the browser cannot do 3D. Returns a function that stops it. */
export const startStage = (canvas: HTMLCanvasElement, labelBox: HTMLElement) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phoneQuery = matchMedia("(max-width: 899px)");
  const make = shapeMaker();

  const texture = (data: Float32Array | Uint8Array, w: number, h: number, format: THREE.PixelFormat, type: THREE.TextureDataType) => {
    const t = new THREE.DataTexture(data, w, h, format, type);
    t.needsUpdate = true;
    return t;
  };
  const firing = new Float32Array(NEURONS).fill(0.12);
  const firingTexture = texture(firing, NEURONS, 1, THREE.RedFormat, THREE.FloatType);
  const u = {
    placesA: { value: null as THREE.Texture | null }, placesB: { value: null as THREE.Texture | null }, placesC: { value: null as THREE.Texture | null },
    coloursA: { value: null as THREE.Texture | null }, coloursB: { value: null as THREE.Texture | null }, coloursC: { value: null as THREE.Texture | null },
    firing: { value: firingTexture },
    shapeA: { value: 0 }, shapeB: { value: 0 }, shapeC: { value: 0 }, region: { value: -1 },
    mixAB: { value: 0 }, mixC: { value: 0 }, time: { value: 0 }, aspect: { value: 1 }, glow: { value: 1 }, net: { value: 0 },
    regionOn: { value: 0 }, dots: { value: 1 }, pointer: { value: new THREE.Vector2(9, 9) }, wave: { value: new THREE.Vector3(9, 9, 99) },
    distanceFix: { value: 0 }, mirror: { value: 0 }, floorAt: { value: -2 }, floorUp: { value: new THREE.Vector3(0, 1, 0) }, moves: { value: Array.from({ length: PARTS * 3 }, () => new THREE.Matrix4()) }, awake: { value: calm ? 1 : 0 },
  };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(getComputedStyle(document.body).backgroundColor);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const group = new THREE.Group();
  scene.add(group);

  // Lines and glowing tips share the same points
  const info = new Float32Array(NEURONS * POINTS * 2);
  const lineIndex = new Uint32Array(NEURONS * (POINTS - 1) * 2);
  const tipIndex = new Uint32Array(NEURONS);
  for (let f = 0, n = 0; f < NEURONS; f++) {
    const random = (Math.sin(f * 127.1) * 43758.5453) % 1;
    for (let k = 0; k < POINTS; k++) {
      info.set([k / (POINTS - 1), Math.abs(random)], (f * POINTS + k) * 2);
      if (k < POINTS - 1) { lineIndex[n++] = f * POINTS + k; lineIndex[n++] = f * POINTS + k + 1; }
    }
    tipIndex[f] = f * POINTS + POINTS - 1;
  }
  const geometry = (index: Uint32Array) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("info", new THREE.BufferAttribute(info, 2));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    return g;
  };
  const lines = new THREE.LineSegments(geometry(lineIndex), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: LINE, ...LEVEL }));
  const tips = new THREE.Points(geometry(tipIndex), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: DOT, ...LEVEL }));

  // The number network's own cells
  const cellCount = LAYERS.reduce((a, b) => a + b);
  const cellPlace = new Float32Array(cellCount * 3), cellSize = new Float32Array(cellCount), cellLit = new Float32Array(cellCount);
  LAYERS.reduce((start, n, l) => {
    for (let j = 0; j < n; j++) { cellAt[l](j).toArray(cellPlace, (start + j) * 3); cellSize[start + j] = [5.2, 7, 9, 17][l]; }
    return start + n;
  }, 0);
  const cellGeometry = new THREE.BufferGeometry();
  const lit = new THREE.BufferAttribute(cellLit, 1);
  cellGeometry.setAttribute("position", new THREE.BufferAttribute(cellPlace, 3));
  cellGeometry.setAttribute("size", new THREE.BufferAttribute(cellSize, 1));
  cellGeometry.setAttribute("lit", lit);
  const cells = new THREE.Points(cellGeometry, new THREE.ShaderMaterial({
    uniforms: { net: u.net, dots: u.dots },
    vertexShader: `attribute float size, lit; uniform float dots; varying float v; void main() { v = lit; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = dots * size * (0.7 + 0.5 * lit) * (9.0 / -p.z); }`,
    fragmentShader: `uniform float net; varying float v; void main() { if (length(gl_PointCoord - 0.5) > 0.5) discard; gl_FragColor = vec4(mix(vec3(0.10, 0.13, 0.2), vec3(1.0, 0.86, 0.55), v) * net, 1.0); }`,
    ...LEVEL,
  }));
  // The Python on the opening screen
  const written = writeBrain(), letterGeometry = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1) as unknown as THREE.InstancedBufferGeometry);
  for (const [name, data, n] of [["place", written.place, 3], ["right", written.right, 3], ["up", written.up, 3], ["paint", written.colour, 3], ["glyph", written.glyph, 1]] as const)
    letterGeometry.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(data), n));
  letterGeometry.setAttribute("chance", new THREE.InstancedBufferAttribute(Float32Array.from(written.glyph, (_, i) => Math.abs((Math.sin(i * 127.1) * 43758.5453) % 1)), 1));
  letterGeometry.instanceCount = written.glyph.length;
  const shown = { value: 0 }, sheet = alphabet();
  const letters = new THREE.Mesh(letterGeometry, new THREE.ShaderMaterial({
    uniforms: { shown, mirror: u.mirror, floorAt: u.floorAt, floorUp: u.floorUp, sheet: { value: sheet }, awake: u.awake, time: u.time, aspect: u.aspect, pointer: u.pointer },
    vertexShader: LETTERS,
    fragmentShader: `uniform sampler2D sheet; varying vec2 spot; varying vec3 tint; void main() { gl_FragColor = vec4(tint * texture2D(sheet, spot).a, 1.0); }`,
    side: THREE.DoubleSide, ...LEVEL,
  }));

  for (const o of [lines, tips, cells, letters]) { o.frustumCulled = false; group.add(o); }

  // The same lines and letters once more, upside down in the floor
  const flipped = (m: THREE.ShaderMaterial) => { const copy = m.clone(); copy.uniforms = { ...m.uniforms, mirror: { value: 1 } }; return copy; };
  const lines2 = new THREE.LineSegments(lines.geometry, flipped(lines.material)), letters2 = new THREE.Mesh(letterGeometry, flipped(letters.material));
  for (const o of [lines2, letters2]) { o.frustumCulled = false; o.layers.set(1); group.add(o); } // layer 1: only for the reflection's own picture
  const small = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const soft = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { picture: { value: small.texture }, reach: { value: new THREE.Vector2() } }, fragmentShader: SOFT, ...LEVEL,
    vertexShader: `varying vec2 at; void main() { at = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  }));
  soft.frustumCulled = false;
  scene.add(soft);
  const paper = scene.background;
  const drawReflection = () => {
    scene.background = null;
    camera.layers.set(1);
    renderer.setRenderTarget(small);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    camera.layers.set(0);
    scene.background = paper;
  };
  const light = new THREE.Color(0);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { light: { value: light } }, fragmentShader: FLOOR, ...LEVEL,
    vertexShader: `varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const streaks = new THREE.BufferGeometry(), ends: number[] = [];
  for (let i = 0; i < 520; i++) { const at = [Math.random() * 6.283, 0.9 + Math.random() ** 1.6 * 7, Math.random()]; ends.push(...at, 0, ...at, 1); }
  streaks.setAttribute("streak", new THREE.Float32BufferAttribute(ends, 4));
  streaks.setDrawRange(0, ends.length / 4); // three.js cannot count them itself without a "position"
  const tunnel = new THREE.LineSegments(streaks, new THREE.ShaderMaterial({ uniforms: { travel: { value: 0 }, rush: { value: 0 }, light: { value: light } }, vertexShader: RUSH, fragmentShader: LINE, ...LEVEL }));
  tunnel.frustumCulled = false;
  tunnel.visible = false;
  scene.add(tunnel);
  /** The colour a shape throws on the floor: its own neurons, mixed, and made richer. */
  const lightOf = (shape: number, colours: Uint8Array) => {
    const sum = [0, 0, 0];
    for (let f = 0; f < NEURONS; f++) for (let k = 0; k < 3; k++) sum[k] += colours[f * 4 + k];
    if (LOOK[ORDER[shape]].light) return new THREE.Color(LOOK[ORDER[shape]].light).toArray();
    const top = Math.max(...sum), low = Math.min(...sum) * 0.8;
    return sum.map((n) => (n - low) / (top - low));
  };

  // Shapes are worked out one at a time: the one on screen first, the rest while nobody is waiting
  type Made = { data: ReturnType<typeof make>; places: THREE.DataTexture; colours: THREE.DataTexture; light: number[] };
  const made: (Made | undefined)[] = ORDER.map(() => undefined);
  let network: typeof import("./network") | undefined, asked = false, failed = false, yearIn = false;
  yearReady.then(() => { yearIn = true; });
  /** Makes a shape if it can. The number network has to be downloaded first, and the year waits a moment for today's numbers. */
  const ready = (shape: number) => {
    if (made[shape]) return true;
    if (ORDER[shape] === "year" && !yearIn) return false;
    if (ORDER[shape] === "net" && !network && !failed) {
      if (!asked) import("./network").then((n) => { network = n; }, () => { failed = true; });
      asked = true;
      return false;
    }
    const data = make(ORDER[shape], network?.wires);
    const places = texture(data.places, data.width, data.rows, THREE.RGBAFormat, THREE.FloatType), colours = texture(data.colours, NEURONS, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
    renderer.initTexture(places);
    renderer.initTexture(colours);
    made[shape] = { data, places, colours, light: lightOf(shape, data.colours) };
    for (const l of labels) if (l.shape === ORDER[shape] && !l.href) l.el.textContent = l.text;
    return true;
  };

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.34, 0.35, 0.3));
  composer.addPass(new OutputPass());

  const labels = LABELS.map((l) => {
    const el = document.createElement(l.href ? "a" : "span");
    if (l.href) {
      // A see-through button over an icon, for mouse and touch. Keyboards and screen readers use the list in the page.
      Object.assign(el, { href: l.href, tabIndex: -1, draggable: false, title: l.text });
      if (l.href.startsWith("http")) Object.assign(el, { target: "_blank", rel: "noopener noreferrer" });
    } else el.textContent = l.text;
    if (l.kind) el.dataset.kind = l.kind;
    labelBox.append(el);
    return Object.assign(l, { el });
  });

  let w = 0, h = 0, phone = false, home = 9.4; // home: how far the camera usually is

  /** How far a shape reaches from its middle, as the visitor sees it. A few stray neurons may stick out. */
  const id = (s: ShapeName) => ORDER.indexOf(s);
  const weight = new Float32Array(ORDER.length); // how much of each shape is on screen
  /** The floor leans with a shape that is seen a little from above. Shapes that lean on their own stand over a level one. */
  const floorTilt = (tilt: number) => (tilt > 0 && tilt < 0.4 ? tilt : 0);
  type Size = { x: number; y: number; halfW: number; halfH: number; /** Its lowest point. */ foot: number };
  const sizes: (Size | undefined)[] = ORDER.map(() => undefined);
  const spot = new THREE.Vector3(), swing = new THREE.Euler();
  const sizeOf = (shape: number) => {
    const { places, colours } = made[shape]!.data;
    const loose = MOVES[ORDER[shape]]?.loose ?? [], { turn, tilt, sway } = LOOK[ORDER[shape]], xs: number[] = [], ys: number[] = [], feet: number[] = [], far = home;
    let height = 0;
    /** Where `spot` shows up on screen when the shape has swung to one side. */
    const see = (side: number) => {
      spot.applyEuler(swing.set(tilt, turn + side * sway * 0.6, 0));
      height = spot.y * Math.cos(floorTilt(tilt)) + spot.z * Math.sin(floorTilt(tilt));
      return spot.multiplyScalar(far / (far - spot.z));
    };
    for (const side of [-1, 0, 1]) {
      for (let n = 0; n < NEURONS * POINTS; n += 23) {
        if (loose.includes(colours[Math.floor(n / POINTS) * 4 + 3] - FIRST)) continue;
        spot.fromArray(places, n * 4);
        const { x, y } = see(side);
        xs.push(x); ys.push(y); feet.push(height);
      }
    }
    xs.sort((p, q) => p - q); ys.sort((p, q) => p - q); feet.sort((p, q) => p - q);
    const cut = Math.floor(xs.length * 0.004);
    let [l, r, b, t] = [xs[cut], xs[xs.length - 1 - cut], ys[cut], ys[ys.length - 1 - cut]];
    for (const label of LABELS) if (label.shape === ORDER[shape] && !label.href) {
      spot.copy(label.at);
      const { x, y } = see(0);
      l = Math.min(l, x - 0.1); r = Math.max(r, x + 0.1); b = Math.min(b, y - 0.16); t = Math.max(t, y + 0.16);
    }
    return { x: (l + r) / 2, y: (b + t) / 2, halfW: (r - l) / 2, halfH: (t - b) / 2, foot: feet[cut] };
  };
  /** Phones: how much room is above the words, in pixels from the top. Remembered for each shape, as the page it was on may be gone. */
  const room = new Float32Array(ORDER.length);
  const HEADER = 58;
  /** Phones: makes each shape as big as the room above its words (beside them, when held sideways), and puts it in the middle of that room. Returns the size it chose. */
  const fit = () => {
    const sideways = w > innerHeight, left = sideways ? w * 0.54 : 0, margin = sideways ? 24 : Math.max(36, w * 0.08);
    const seen = new Set<number>();
    for (const s of allSections()) {
      const shape = id(s.dataset.shape as ShapeName), space = sideways ? innerHeight - 56 : s.dataset.long !== undefined ? innerHeight * 0.5 + 16 : innerHeight - (s.firstElementChild as HTMLElement).offsetHeight + 16;
      // Two stops with the same shape: the smaller room, so it stays still between them
      room[shape] = seen.has(shape) ? Math.min(room[shape], space) : space;
      seen.add(shape);
    }
    const unit = h / (2 * home * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    let scale = 0, x = 0, y = 0, middle = 0;
    weight.forEach((share, shape) => {
      if (!share) return;
      const size = (sizes[shape] ??= sizeOf(shape)), space = Math.max(98, room[shape] - HEADER), tall = space * 0.92; // a little air above and below
      const k = Math.min((w - left - margin) / (2 * size.halfW * unit), tall / (2 * size.halfH * unit), 1.3);
      scale += share * k; x -= share * k * size.x; y -= share * k * size.y; middle += share * (HEADER + space / 2);
    });
    group.scale.setScalar(scale);
    group.position.set(x, y, 0);
    camera.setViewOffset(w, h, -left / 2, h / 2 - middle, w, h);
    return scale;
  };
  const resize = () => {
    // The canvas keeps its size when a phone's address bar slides away, so nothing jumps
    if (w === canvas.clientWidth && h === canvas.clientHeight) return;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    phone = phoneQuery.matches;
    floor.visible = soft.visible = !phone; // on a phone the words sit where the floor would be, and cut it off
    const sharp = Math.min(devicePixelRatio, phone ? 2 : 1.6);
    u.dots.value = sharp;
    u.aspect.value = camera.aspect = w / h;
    renderer.setPixelRatio(sharp);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(sharp);
    composer.setSize(w, h);
    small.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    soft.material.uniforms.reach.value.set(2.2 / w, 2.2 / h);
    // Laptops: shape on the right. Phones: shape on top, placed by fit() below.
    camera.position.z = home = phone ? 9.4 * Math.max(1, 0.98 / camera.aspect) * 0.82 : 9.4 * Math.max(1, 1.5 / camera.aspect);
    u.distanceFix.value = camera.position.z - 9.4;
    camera.setViewOffset(w, h, phone ? 0 : -w * 0.19, 0, w, h);
    camera.updateProjectionMatrix();
    group.scale.setScalar(0.95);
    group.position.set(0, 0, 0);
    sizes.fill(undefined);
  };
  resize();

  const mouse = new THREE.Vector2(9, 9), lean = new THREE.Vector2(), wave = u.wave.value;
  const toScreen = (e: PointerEvent): [number, number] => [(e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2];
  // Drag to spin. A finger spins by moving sideways, as up and down scrolls the page (see touch-action in the CSS).
  const spin = { x: 0, y: 0, vx: 0, vy: 0, idle: 0, shape: -1 };
  let drag: { x: number; y: number; moved: boolean } | null = null, dragged = false;
  const root = document.documentElement;
  const canGrab = (e: PointerEvent) => (phone || e.clientX > w * 0.4) && !(e.target as Element).closest(".words *, header, nav, canvas[data-pad], input, textarea, dialog");
  const letGo = () => { drag = null; delete root.dataset.drag; };
  const onMove = (e: PointerEvent) => {
    mouse.set(...toScreen(e));
    if (!drag) {
      if (e.pointerType === "mouse") root.toggleAttribute("data-grab", canGrab(e));
      return;
    }
    if (!e.isPrimary) return;
    if (!e.buttons) return letGo(); // let go outside the window
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return; // still a click
    if (!drag.moved && e.pointerType !== "mouse" && Math.abs(dy) >= Math.abs(dx)) return letGo(); // this finger is scrolling
    Object.assign(drag, { x: e.clientX, y: e.clientY, moved: true });
    dragged = true;
    const turn = (phone ? 3.4 : 4.6) / Math.min(w, h);
    spin.vy = dx * turn; spin.vx = dy * turn * 0.7;
    spin.y += spin.vy; spin.x += spin.vx;
    spin.idle = 0;
  };
  // Letting go over an icon after a spin must not open its link
  const onClick = (e: MouseEvent) => { if (dragged) { e.preventDefault(); e.stopPropagation(); } dragged = false; };
  addEventListener("click", onClick, true);
  /** After letting go: glide on, rest a moment, then turn back to the front. Another shape always starts from its front. */
  const settle = (dt: number, shape: number) => {
    const changed = spin.shape !== shape;
    if (changed) { spin.shape = shape; letGo(); }
    if (changed || spin.idle === 0) spin.y = Math.atan2(Math.sin(spin.y), Math.cos(spin.y)); // the short way back
    spin.x = Math.max(-0.7, Math.min(0.7, spin.x));
    if (changed) spin.idle = 9;
    if (calm) { if (changed) spin.x = spin.y = 0; return; }
    spin.idle += dt;
    if (drag) { spin.vx *= 0.8; spin.vy *= 0.8; spin.idle = 0; return; }
    if (spin.idle < 2.5) {
      const slow = Math.exp(-dt * 2.2);
      spin.x += spin.vx * dt * 60; spin.y += spin.vy * dt * 60;
      spin.vx *= slow; spin.vy *= slow;
    } else {
      spin.vx = spin.vy = 0;
      spin.y = Math.atan2(Math.sin(spin.y), Math.cos(spin.y));
      const home = Math.exp(-dt * (spin.idle > 8 ? 5 : 1.8));
      spin.x *= home; spin.y *= home;
    }
  };
  const onDown = (e: PointerEvent) => {
    dragged = false;
    if (e.isPrimary && e.button === 0 && canGrab(e)) {
      drag = { x: e.clientX, y: e.clientY, moved: false };
      spin.vx = spin.vy = 0;
      root.dataset.drag = "";
    }
    if ((e.target as Element).closest("a, button, canvas[data-pad], input, textarea, dialog")) return;
    control.hear?.("tap");
    if (!calm) wave.set(...toScreen(e), 0);
  };
  addEventListener("resize", resize);
  addEventListener("pointermove", onMove);
  addEventListener("pointerdown", onDown);
  // A finger that has left the screen is not pointing at anything
  const onUp = (e: PointerEvent) => { if (e.isPrimary) { letGo(); if (e.type === "pointercancel") spin.vx = spin.vy = 0; setTimeout(() => { dragged = false; }, 50); } if (e.pointerType !== "mouse") mouse.set(9, 9); };
  addEventListener("pointerup", onUp);
  addEventListener("pointercancel", onUp);

  // What each neuron and cell should show for the current drawing
  const wantFiring = new Float32Array(NEURONS), wantLit = new Float32Array(cellCount);
  const showThought = (t: Thought | null) => {
    wantFiring.fill(t ? 0 : 0.12);
    wantLit.fill(0);
    if (t && network) {
      const { wires, WEIGHTS } = network;
      const strength = wires.map(([l, i, j]) => Math.max(0, WEIGHTS[l][i * LAYERS[l] + j] * t[l][j]) * (l === 2 ? t[3][i] : 1));
      const top = [1e-9, 1e-9, 1e-9];
      wires.forEach(([l], k) => { top[l] = Math.max(top[l], strength[k]); });
      wires.forEach(([l], k) => { if (k < NEURONS) wantFiring[k] = (strength[k] / top[l]) ** 0.8; });
      let q = 0;
      for (const layer of t) { const max = Math.max(...layer) || 1; for (const value of layer) wantLit[q++] = value / max; }
    }
    const digit = t && network ? String(network.bestGuess(t).digit) : "";
    for (const l of labels) if (l.kind === "digit") l.el.toggleAttribute("data-on", l.text === digit);
  };
  let thought: Thought | null = null;
  showThought(null);

  // Which shape is on screen: a blend of two neighbours while scrolling (a, b), with a
  // third (c) laid over it for page changes.
  let scroll = -1, a = 0, b = 0, blend = 0, c = 0, over = 0, page = control.page, arriving = false, diving = false, long = 1.3, heard = -1;
  control.dive = false;
  const follow = (at: number, shapes: ShapeName[]) => {
    const i = Math.min(shapes.length - 1, Math.floor(at));
    a = id(shapes[i]);
    blend = at - i;
    b = blend ? id(shapes[Math.min(shapes.length - 1, i + 1)]) : a; // at rest the next one may not be made yet
  };

  /** How far scrolling may go now: up to the first shape that is not ready yet. A long jump makes nothing on the way, as that would freeze the page. */
  const reach = (at: number, shapes: ShapeName[]) => {
    const way = at < scroll ? -1 : 1, last = way > 0 ? Math.ceil(at) : Math.floor(at);
    let i = Math.min(shapes.length - 1, way > 0 ? Math.floor(scroll) : Math.ceil(scroll));
    while (i !== last && (made[id(shapes[i + way])] || (Math.abs(at - scroll) <= 1 && ready(id(shapes[i + way]))))) i += way;
    return way > 0 ? Math.min(at, i) : Math.max(at, i);
  };

  // Shapes with a story play it when they arrive, and again on the next visit
  const since = new Float32Array(ORDER.length);
  const tell = (dt: number) => {
    ORDER.forEach((s, i) => { if (MOVES[s]) since[i] = weight[i] < 0.02 ? 0 : weight[i] > 0.6 || since[i] ? since[i] + dt : 0; });
    [a, b, c].forEach((shape, slot) => {
      const story = MOVES[ORDER[shape]], parts = u.moves.value;
      for (let n = 0; n < PARTS; n++) parts[slot * PARTS + n].identity();
      const now = calm ? 99 : since[shape];
      story?.play(Math.min(1, now / story.seconds), now, (part, m, light = 1) => { const to = parts[slot * PARTS + part - 1].copy(m); to.elements[3] = light - 1; });
    });
  };
  const moved = new THREE.Matrix4();
  /** Moves a label along with the part it names. */
  const follows = (p: THREE.Vector3, shape: ShapeName, part?: number) => {
    const slot = [a, b, c].indexOf(id(shape));
    if (!part || slot < 0) return p;
    moved.copy(u.moves.value[slot * PARTS + part - 1]).elements[3] = 0;
    return p.applyMatrix4(moved);
  };

  const timer = new THREE.Timer(), point = new THREE.Vector3();
  let clock = 0;
  const frame = () => {
    timer.update();
    const dt = Math.min(0.05, timer.getDelta());
    clock += dt;
    const { at, shapes } = sectionOnScreen();
    if (shapes.length) {
      if (scroll < 0) {
        if (!ready(id(shapes[Math.round(at)]))) return;
        scroll = Math.round(at);
        page = control.page; // nothing was drawn yet, so there is nothing to fly away from
        control.dive = false;
        if (shapes[Math.round(at)] !== "python") u.awake.value = 1; // only the opening screen starts scattered
      }
      // A change that comes in the middle of another waits for it, so nothing jumps
      if (page !== control.page && !arriving && ready(id(shapes[Math.round(at)]))) {
        page = control.page;
        c = id(shapes[Math.round(at)]);
        arriving = true;
        diving = control.dive && !calm;
        control.dive = false;
        long = diving ? 1.6 : 1.3;
        if (diving) control.hear?.("dive");
      }
      if (arriving) {
        over = calm ? 1 : Math.min(1, over + (dt / long) * (page === control.page ? 1 : 3)); // hurry when another is waiting
        const now = id(shapes[Math.round(at)]);
        if (over === 1 && (now === c || page !== control.page || ready(now))) {
          a = b = c;
          blend = over = 0;
          arriving = diving = false;
          if (page === control.page) {
            if (now === c) follow((scroll = Math.round(at)), shapes);
            else { c = now; arriving = true; long = 0.8; } // scrolled on in the meantime: rewire to what is there now
          }
        }
      } else if (page === control.page) {
        const to = reach(at, shapes), now = id(shapes[Math.round(at)]);
        // The visitor has scrolled past a shape that is not ready: rewire straight to where they are
        if (Math.abs(at - to) > 0.5 && ready(now)) { c = now; arriving = true; long = 0.8; }
        scroll = calm ? Math.round(to) : Math.abs(to - scroll) < 0.002 ? to : mix(scroll, to, Math.min(1, dt * 7));
        follow(Math.min(scroll, shapes.length - 1), shapes);
      }
    }

    if (!ready(a) || !ready(b)) return;

    weight.fill(0);
    weight[a] += (1 - blend) * (1 - over);
    weight[b] += blend * (1 - over);
    weight[c] += over;
    const main = over > 0.5 ? c : blend > 0.5 ? b : a;
    if (main !== heard) { if (heard >= 0 && !diving) control.hear?.("build"); heard = main; }
    // To another page: fly into this shape, through the neurons, and up to the next one
    const half = Math.abs(over * 2 - 1), rush = diving ? 1 - half : 0;
    camera.position.z = !diving ? home : over < 0.5 ? home - 8 * (1 - half) ** 2 : home + 13 * (1 - half) ** 3;
    const seen = diving ? THREE.MathUtils.smoothstep(half, 0.02, 0.6) : 1;
    tunnel.visible = rush > 0.01;
    tunnel.material.uniforms.rush.value = rush;
    tunnel.material.uniforms.travel.value += dt * (6 + 34 * rush);
    let glow = 0, turn = 0, tilt = 0, sway = 0, stand = 0, slope = 0;
    light.setRGB(0, 0, 0);
    ORDER.forEach((s, i) => { const l = LOOK[s]; glow += l.glow[phone ? 1 : 0] * weight[i]; turn += l.turn * weight[i]; tilt += l.tilt * weight[i]; sway += l.sway * weight[i]; });
    tell(dt);
    settle(dt, main);
    if (mouse.x < 5 && !calm) lean.lerp(mouse, 0.05);
    const nod = spin.x - lean.y * 0.1; // the visitor looking from higher or lower
    group.rotation.set(tilt + nod, turn + (calm ? 0 : Math.sin(clock * 0.3) * sway) + lean.x * 0.18 + spin.y, 0);
    if (phone) glow *= Math.min(1.1, fit() / 0.84); // smaller shapes are denser, so they need less light
    u.awake.value = Math.min(1, u.awake.value + dt / 1.5);
    // The floor sits just under whatever is standing on it
    weight.forEach((share, shape) => {
      if (!share) return;
      const size = (sizes[shape] ??= sizeOf(shape)), [r, g, b] = made[shape]!.light;
      stand += share * (size.foot - (LOOK[ORDER[shape]].lift ?? 0.17)); slope += share * floorTilt(LOOK[ORDER[shape]].tilt); light.r += r * share; light.g += g * share; light.b += b * share;
    });
    light.multiplyScalar(u.awake.value * seen);
    slope += nod;
    u.floorUp.value.set(0, Math.cos(slope), Math.sin(slope));
    floor.position.copy(group.position).addScaledVector(u.floorUp.value, (stand - 0.03) * group.scale.x);
    u.floorAt.value = floor.position.dot(u.floorUp.value);
    floor.rotation.x = slope - Math.PI / 2;
    floor.scale.setScalar(5.2 * group.scale.x);
    group.updateMatrixWorld();

    const net = Math.max(0, 1 - (1 - weight[id("net")]) * 2.4);
    shown.value = weight[id("python")];
    letters.visible = letters2.visible = shown.value > 0.01;
    u.shapeA.value = a; u.shapeB.value = b; u.shapeC.value = c;
    const [A, B, C] = [made[a]!, made[b]!, made[over ? c : a]!];
    u.placesA.value = A.places; u.placesB.value = B.places; u.placesC.value = C.places;
    u.coloursA.value = A.colours; u.coloursB.value = B.colours; u.coloursC.value = C.colours;
    u.mixAB.value = blend; u.mixC.value = over;
    u.glow.value = glow * seen; u.net.value = net; u.time.value = calm ? 0 : clock;
    u.pointer.value.lerp(mouse, 0.18);
    wave.z += dt;
    if (control.region >= 0) u.region.value = control.region;
    u.regionOn.value = mix(u.regionOn.value, control.region >= 0 ? 1 : 0, Math.min(1, dt * 8));

    if (thought !== control.thought && (network || !control.thought)) showThought((thought = control.thought));
    if (net > 0) {
      for (let f = 0; f < NEURONS; f++) firing[f] += (wantFiring[f] - firing[f]) * 0.14;
      for (let q = 0; q < cellCount; q++) cellLit[q] += (wantLit[q] - cellLit[q]) * 0.16;
      firingTexture.needsUpdate = lit.needsUpdate = true;
    }
    for (const l of labels) {
      const slot = [a, b, c].indexOf(id(l.shape)), lit = l.move && slot >= 0 ? Math.min(1, 1 + u.moves.value[slot * PARTS + l.move - 1].elements[3]) : 1;
      const show = Math.max(0, 1 - (1 - weight[id(l.shape)]) * 4) * Math.max(0, u.awake.value * 5 - 4) * lit;
      l.el.style.opacity = String(show);
      l.el.style.visibility = show > 0.5 || (show && !l.href) ? "visible" : "hidden";
      if (!show) continue;
      follows(point.copy(l.at), l.shape, l.move).applyMatrix4(group.matrixWorld).project(camera);
      const half = l.el.offsetWidth / 2 + 8, x = ((point.x + 1) / 2) * w;
      l.el.style.transform = `translate(${phone ? Math.min(w - half, Math.max(half, x)) : x}px, ${((1 - point.y) / 2) * h}px) translate(-50%, -50%)`;
    }
    if (!phone) drawReflection();
    composer.render();
  };
  renderer.setAnimationLoop(frame);

  // The rest of the shapes, one by one: first what is on this page, nearest first
  let chore = 0, before = -1, stopped = false;
  const later = (wait: number) => { chore = window.setTimeout(() => ("requestIdleCallback" in window ? requestIdleCallback(prepare, { timeout: 1000 }) : prepare()), wait); };
  const prepare = () => {
    if (stopped) return;
    const { at, shapes } = sectionOnScreen(), moving = arriving || at !== before;
    before = at;
    if (moving) return later(90);
    const near = shapes.map((s, i) => [id(s), Math.abs(i - at)]).sort((p, q) => p[1] - q[1]).map(([s]) => s);
    const next = [...near, ...ORDER.keys()].find((s) => !made[s] && (ORDER[s] !== "year" || yearIn) && (ORDER[s] !== "net" || network || failed || !asked));
    if (next !== undefined) ready(next);
    if (made.some((m) => !m)) later(90);
  };
  later(1700); // after the opening has played

  return () => {
    stopped = true;
    clearTimeout(chore);
    renderer.setAnimationLoop(null);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown);
    removeEventListener("pointerup", onUp);
    removeEventListener("pointercancel", onUp);
    removeEventListener("click", onClick, true);
    letGo();
    root.removeAttribute("data-grab");
    labelBox.replaceChildren();
    for (const o of [lines, tips, cells, letters, lines2, letters2, floor, soft, tunnel]) { o.geometry.dispose(); o.material.dispose(); }
    for (const t of [...made.flatMap((m) => (m ? [m.places, m.colours] : [])), firingTexture, sheet]) t.dispose();
    small.dispose();
    composer.dispose();
    renderer.dispose();
  };
};
