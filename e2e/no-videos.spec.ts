import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { asReturningVisitor, openCleanly } from './helpers';

// The Rabbit Hole and the Sanctuary have no videos: nothing is framed from
// another site and no picture comes from YouTube, and the security policy
// (website and Android app) names no YouTube address.
const YOUTUBE = /youtube|ytimg/i;

test.beforeEach(async ({ page }) => asReturningVisitor(page));

for (const lang of ['el', 'en']) {
  for (const p of ['/rabbithole', '/sanctuary']) {
    test(`${lang}${p} shows no video`, async ({ page }) => {
      const outside: string[] = [];
      page.on('request', (r) => { if (YOUTUBE.test(r.url())) outside.push(r.url()); });
      await openCleanly(page, `/${lang}${p}`);
      await expect(page.locator('iframe')).toHaveCount(0);
      const html = await page.content();
      expect(html).not.toMatch(YOUTUBE);
      expect(outside).toEqual([]);
    });
  }
}

test('the security policy names no YouTube address', () => {
  for (const file of ['public/_headers', 'scripts/app-csp.mjs']) {
    expect(readFileSync(file, 'utf8'), file).not.toMatch(YOUTUBE);
  }
});
