// The <lastmod> of each page in the sitemap, without needing the whole git
// history at build time.
//
// A page's date comes from git (the last commit that touched its sources) and
// from the sitemap already committed in public/sitemap.xml; the newer one wins.
// So a build from a shallow clone (Cloudflare's may be one), where git cannot
// see far enough back, never moves a page's date backwards, and a change that
// git can see still moves it forwards.

/** Every <loc> → <lastmod> in a sitemap. */
export function readLastmods(xml: string): Map<string, string> {
  const dates = new Map<string, string>();
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g)) dates.set(m[1], m[2]);
  return dates;
}

/** The newer of two dates (ISO 8601, any time zone); one that is missing or unreadable gives way to the other. */
export function newerDate(a?: string, b?: string): string | undefined {
  const ta = a ? Date.parse(a) : NaN;
  const tb = b ? Date.parse(b) : NaN;
  if (Number.isNaN(ta)) return Number.isNaN(tb) ? undefined : b;
  if (Number.isNaN(tb)) return a;
  return tb > ta ? b : a;
}

/**
 * A page's <lastmod>: the newer of its git date and the date in the committed
 * sitemap; the build's date only for a page that has neither.
 * `gitDate` is left out when git cannot tell (no git, or the commit it found is
 * the edge of a shallow clone, where every older file seems to have changed).
 */
export function pickLastmod(gitDate: string | undefined, committed: string | undefined, buildDate: string): string {
  return newerDate(gitDate, committed) ?? buildDate;
}
