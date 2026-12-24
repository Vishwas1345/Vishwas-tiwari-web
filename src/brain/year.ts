import saved from "./year.json";

type Year = { from: string; total: number; days: number[] };
/** The year on GitHub: the saved copy, until today's numbers arrive. */
export let year: Year = saved;

const good = (y: Year) => /^\d{4}-01-01$/.test(y.from) && Number.isFinite(y.total) && y.days.length >= 365 && y.days.length <= 366 && y.days.every(Number.isFinite);
const live = fetch("/api/year").then((r) => r.json()).then((y: Year) => { if (good(y)) year = y; }).catch(() => {});
/** Never holds the page up for long: after a moment the saved copy will do. */
export const yearReady = Promise.race([live, new Promise<void>((done) => setTimeout(done, 900))]);
