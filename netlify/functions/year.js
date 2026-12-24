/**
 * Every day of the year on GitHub, read from the public profile page. No key needed.
 * Netlify keeps the answer for six hours, so GitHub is asked at most a few times a day.
 */
const USER = "Vishwas1345";

/** All 365 days: the ones still to come are 0, so the skyline keeps its shape. */
export const readYear = (html) => {
  const dates = new Map([...html.matchAll(/data-date="([\d-]+)" id="([^"]+)"/g)].map(([, date, id]) => [id, date]));
  const days = [];
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*? for="([^"]+)"[^>]*>([^<]*)/g)) {
    const date = dates.get(id);
    if (date) days.push([date, Number.parseInt(text.replace(/,/g, ""), 10) || 0]); // "No contributions" is 0
  }
  days.sort(([a], [b]) => (a < b ? -1 : 1));
  return { from: days[0]?.[0], total: days.reduce((sum, [, n]) => sum + n, 0), days: days.map(([, n]) => n) };
};

export const config = { path: "/api/year" };

export default async function handler() {
  try {
    const shown = new Date(Date.now() - 90 * 864e5).getUTCFullYear(); // until the end of March, the year that just ended: a new one is nearly empty
    const page = await fetch(`https://github.com/users/${USER}/contributions?from=${shown}-01-01&to=${shown}-12-31`, { signal: AbortSignal.timeout(8000) });
    if (!page.ok) throw new Error(`GitHub answered ${page.status}`);
    const year = readYear(await page.text());
    if (year.from !== `${shown}-01-01` || year.days.length < 365) throw new Error("GitHub changed its page");
    return Response.json(year, { headers: { "Netlify-CDN-Cache-Control": "public, durable, s-maxage=21600, stale-while-revalidate=86400" } });
  } catch (error) {
    console.error("year:", error); // the site falls back to its saved copy
    return Response.json({ error: "Could not read GitHub" }, { status: 502 });
  }
}
