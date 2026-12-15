import { describe, it, expect } from 'vitest';
import { readLastmods, newerDate, pickLastmod } from '../../scripts/sitemap-lastmod';

const BUILD = '2026-12-20T08:00:00.000Z';

describe('the sitemap keeps the newer <lastmod> (scripts/sitemap-lastmod.ts)', () => {
  it('a change git sees moves the date forwards', () => {
    expect(pickLastmod('2026-12-14T21:10:00+02:00', '2026-11-30T10:00:00+02:00', BUILD)).toBe('2026-12-14T21:10:00+02:00');
  });

  it('an older git date (a shallow clone) never moves it backwards', () => {
    expect(pickLastmod('2026-11-02T09:00:00+02:00', '2026-12-14T21:10:00+02:00', BUILD)).toBe('2026-12-14T21:10:00+02:00');
  });

  it('compares the moments, not the text, across time zones', () => {
    // 23:30 at +00:00 is later than 01:00 the next day at +02:00 (23:00 UTC).
    expect(newerDate('2026-12-02T01:00:00+02:00', '2026-12-01T23:30:00+00:00')).toBe('2026-12-01T23:30:00+00:00');
  });

  it('when git cannot tell, the committed date stays; with neither, the build date', () => {
    expect(pickLastmod(undefined, '2026-12-14T21:10:00+02:00', BUILD)).toBe('2026-12-14T21:10:00+02:00');
    expect(pickLastmod('2026-12-14T21:10:00+02:00', undefined, BUILD)).toBe('2026-12-14T21:10:00+02:00');
    expect(pickLastmod(undefined, undefined, BUILD)).toBe(BUILD);
    expect(pickLastmod('not a date', 'nor this', BUILD)).toBe(BUILD);
  });

  it('reads each page\'s date from a sitemap', () => {
    const xml = `<urlset>
  <url>
    <loc>https://example.org/el</loc>
    <xhtml:link rel="alternate" hreflang="en" href="https://example.org/en" />
    <lastmod>2026-12-14T21:10:00+02:00</lastmod>
  </url>
  <url>
    <loc>https://example.org/en/sanctuary?track=rain&amp;x=1</loc>
    <lastmod>2026-11-30T10:00:00+02:00</lastmod>
  </url>
</urlset>`;
    const m = readLastmods(xml);
    expect(m.get('https://example.org/el')).toBe('2026-12-14T21:10:00+02:00');
    expect(m.get('https://example.org/en/sanctuary?track=rain&amp;x=1')).toBe('2026-11-30T10:00:00+02:00');
    expect(m.size).toBe(2);
  });
});
