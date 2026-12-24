import type { ShapeName } from "./control";

/** Every section on this page. Leaves out the ones meant for another screen size. */
export const allSections = () => [...document.querySelectorAll<HTMLElement>("[data-shape]")].filter((s) => s.offsetHeight > 0);

/** Where the page is scrolled to, counted in sections (1.5 = halfway from the second to the third). */
export const sectionOnScreen = () => {
  const sections = allSections();
  const shapes = sections.map((s) => s.dataset.shape as ShapeName);
  const middles = sections.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2 - innerHeight / 2; });
  let at = 0;
  for (let i = 0; i < middles.length - 1; i++) {
    if (middles[i] > 0) break;
    // Hold each shape for a while, and rewire in between
    const t = Math.min(1, Math.max(0, (-middles[i] / (middles[i + 1] - middles[i]) - 0.22) / 0.56));
    at = i + t * t * (3 - 2 * t);
  }
  return { at, shapes };
};
