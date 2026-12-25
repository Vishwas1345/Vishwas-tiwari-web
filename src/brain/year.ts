import saved from "./year.json";

type Year = { from: string; total: number; days: number[] };
/** The year on GitHub: the saved copy, until today's numbers arrive. */
export let year: Year = saved;

const good = (y: Year) => /^\d{4}-01-01$/.test(y.from) && Number.isFinite(y.total) && y.days.length >= 365 && y.days.length <= 366 && y.days.every(Number.isFinite);
let late = false; // numbers that arrive after the year is drawn would not match it
const live = fetch("/api/year").then((r) => r.json()).then((y: Year) => { if (good(y) && !late) year = y; }).catch(() => {});
/** When to draw the year: with today's numbers or, after a moment, with the saved copy. Nothing else waits for this. */
export const yearReady = Promise.race([live, new Promise<void>((done) => setTimeout(done, 900))]).then(() => { late = true; });
