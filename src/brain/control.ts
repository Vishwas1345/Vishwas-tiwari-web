import type { Thought } from "./network";

export type ShapeName =
  | "brain" | "python" | "iceberg" | "hub" | "net" | "mountain"
  | "hi" | "labs" | "compass" | "pin" | "chat" | "lost" | "year" | "split" | "galaxy" | "small" | "triage" | "plug" | "dino" | "prism" | "road" | "funnel" | "gears" | "door"
  | "book" | "trophy" | "agent" | "cloud" | "lock" | "pencil" | "books" | "rocket";

/** How many cells each layer of the number network has. Kept here because the network itself is a big download. */
export const LAYERS = [784, 128, 64, 10];

/**
 * What pages tell the neurons. The 3D code reads this every frame, so pages never
 * wait for it to load. The resting shape comes from the data-shape of the section on screen.
 */
export const control = {
  /** Goes up on every page change, and when a job shows another picture: rewire straight into the new page's shape. */
  page: 0,
  /** The next rewiring is a trip to another page: fly there. */
  dive: false,
  /** Told what just happened, while sound is on. */
  hear: null as ((what: "build" | "dive" | "tap") => void) | null,
  /** The part that lights up, or -1: a skill group in the brain, or one of the smaller projects. */
  region: -1,
  /** What the number network is thinking, or null when nothing is drawn. */
  thought: null as Thought | null,
};
