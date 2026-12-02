import { test, expect, type Page } from '@playwright/test';
import { asReturningVisitor } from './helpers';

// The Book page's chapter cards (approved 02/12/2026): each card is one link
// to its chapter. The four axis cards end with «Διάβασε →» (or «Συνέχισε →»
// in a chapter you are reading), the others with a quiet ›; their word
// («Εδώ», «Ενέργεια») is text, not a pill; a pressed card lights and sinks like
// a practice card (it only lights with "Reduce motion"). The 8-week Program
// card is no longer at the end of the page (the Program is in the menu, on the
// home page and at the end of each chapter).

test.beforeEach(async ({ page }) => asReturningVisitor(page));

/** Someone on page 3 of Chapter 2 (an axis) and of Chapter 6 (a row). */
async function reading(page: Page) {
  await page.addInitScript(() => {
    const now = new Date().toISOString();
    localStorage.setItem('mindful_companion_v5', JSON.stringify({
      chapterProgress: {
        2: { scrollPct: 0.3, page: 2, timeSpent: 0, lastVisit: now, completed: false, visits: 1 },
        6: { scrollPct: 0.3, page: 2, timeSpent: 0, lastVisit: now, completed: false, visits: 1 },
      },
      programProgress: { week: 0, day: 0, lastVisit: null }, lastChapter: 2, chapterScheme: 2, fabPos: null,
    }));
  });
}

for (const lang of ['el', 'en'] as const) {
  test(`/${lang}/chapters: every chapter is one link, and the Program card is gone`, async ({ page }) => {
    await page.goto(`/${lang}/chapters`, { waitUntil: 'networkidle' });
    const main = page.locator('#main-content');
    for (let n = 1; n <= 11; n++) {
      const card = main.locator(`a[href="/${lang}/chapters/${n}"]`);
      await expect(card).toHaveCount(1);
      // Its name is its words, from the title on; the cue is only a picture.
      const title = (await card.locator('h2').innerText()).trim();
      await expect(card).toHaveAccessibleName(new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
      await expect(card.locator('a, button, [role="button"], [tabindex]')).toHaveCount(0);
    }
    await expect(page.locator('#program')).toHaveCount(0);
    await expect(main.getByText(lang === 'el' ? 'Πρόγραμμα 8 Εβδομάδων' : '8 Weeks Program')).toHaveCount(0);
    await expect(main.locator('a[href$="/program"]')).toHaveCount(0);
    // The offline audio stays, after the chapters.
    await expect(main.getByRole('heading', { name: lang === 'el' ? 'Ακρόαση χωρίς σύνδεση' : /offline/i })).toBeVisible();
  });
}

test('an axis card ends with «Διάβασε →», its word as text, not a pill', async ({ page }) => {
  await page.goto('/el/chapters', { waitUntil: 'networkidle' });
  const card = page.locator('a[href="/el/chapters/1"]');
  const cue = card.locator('.card-start');
  await expect(cue).toHaveText('Διάβασε');
  await expect(cue).toHaveAttribute('aria-hidden', 'true');
  expect((await cue.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(card).not.toHaveAccessibleName(/Διάβασε/);
  const word = card.getByText('Εδώ', { exact: true });
  const pill = await word.evaluate(e => {
    const s = getComputedStyle(e);
    return parseFloat(s.borderTopWidth) > 0 || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent');
  });
  expect(pill).toBe(false);
  // Tapping «Διάβασε» opens the chapter.
  await cue.click();
  await expect(page).toHaveURL(/\/el\/chapters\/1$/);
});

test('a chapter you are reading says «Συνέχισε →» once, with its page as small text', async ({ page }) => {
  await reading(page);
  await page.goto('/el/chapters', { waitUntil: 'networkidle' });
  const card = page.locator('a[href="/el/chapters/2"]');
  await expect(card.locator('.card-start')).toHaveText('Συνέχισε');
  await expect(card).toContainText(/σελ\. 3 από \d+/);
  // «Συνέχισε» shows once (the button), not also in the line (where it is
  // only said to a screen reader, which does not read the button).
  const shown = await card.evaluate(e => {
    const c = e.cloneNode(true) as HTMLElement;
    c.querySelectorAll('.sr-only').forEach(s => s.remove());
    return (c.textContent || '').match(/Συνέχισε/g)?.length ?? 0;
  });
  expect(shown).toBe(1);
  await expect(card).toHaveAccessibleName(/Συνέχισε · σελ\. 3 από \d+$/);
  await expect(page.locator('a[href="/el/chapters/1"] .card-start')).toHaveText('Διάβασε');
  // A row says where you are as before, with its ›.
  const row = page.locator('a[href="/el/chapters/6"]');
  await expect(row).toContainText(/Συνέχισε · σελ\. 3 από \d+/);
  await expect(row.locator('svg.lucide-chevron-right')).toHaveAttribute('aria-hidden', 'true');
});

async function pressedTransform(page: Page, href: string) {
  await page.goto('/el/chapters', { waitUntil: 'networkidle' });
  const card = page.locator(`a[href="${href}"]`);
  await card.scrollIntoViewIfNeeded();
  const b = (await card.boundingBox())!;
  await page.mouse.move(b.x + 30, b.y + 30);
  await page.mouse.down();
  await page.waitForTimeout(300);
  const t = await card.evaluate(e => getComputedStyle(e).transform);
  await page.mouse.up();
  return t;
}

for (const href of ['/el/chapters/2', '/el/chapters/7']) {
  test(`a pressed chapter card sinks a little (${href})`, async ({ page }) => {
    expect(await pressedTransform(page, href)).not.toBe('none');
  });
}

test('with "Reduce motion" a pressed chapter card does not move', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('n_mindfulness_reduce_motion', 'true'));
  expect(await pressedTransform(page, '/el/chapters/2')).toBe('none');
});
