import { test, expect, type Page } from '@playwright/test';
import { asReturningVisitor } from './helpers';

// The Sanctuary's «Σκοτάδι»: the screen goes almost black for the night, over
// everything. A faint hint says how to bring the light back, then goes; a very
// dim line says what plays and the timer's minutes. A touch anywhere brings the
// light back.
test.beforeEach(async ({ page }) => asReturningVisitor(page));

const veil = (page: Page) => page.getByTestId('dark-veil');
const hint = (page: Page) => page.getByTestId('dark-veil-hint');
const status = (page: Page) => page.getByTestId('dark-veil-status');
const darkToggle = (page: Page) => page.getByRole('button', { name: 'Σκοτάδι: σκοτείνιασμα οθόνης' });

/** What is on top at the middle of this element (the veil, or the element itself). */
async function onTopAt(page: Page, selector: string) {
  return page.evaluate((sel) => {
    const el = [...document.querySelectorAll<HTMLElement>(sel)].find(e => e.getBoundingClientRect().width > 0);
    if (!el) return 'missing';
    const r = el.getBoundingClientRect();
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return top?.closest('[data-testid="dark-veil"]') ? 'veil' : 'not covered';
  }, selector);
}

test('dark: a hint that goes, what plays with the minutes left, over everything; a touch brings the light back', async ({ page, isMobile }) => {
  await page.clock.install();
  await page.goto('/el/sanctuary', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Ήρεμη Βροχή/ }).first().click();
  await expect(page.getByRole('button', { name: 'Παύση', exact: true })).toBeVisible();
  const timerButton = page.getByRole('button', { name: /^Χρονοδιακόπτης/ });
  await timerButton.click();                                     // 10 minutes
  await expect(timerButton).toContainText('10′ ·');

  await expect(darkToggle(page)).toHaveAttribute('aria-pressed', 'false');
  await darkToggle(page).click();
  await expect(veil(page)).toBeVisible();
  await expect(veil(page)).toHaveAccessibleName('Πάτα για να φωτίσει η οθόνη');
  await expect(veil(page)).toHaveAccessibleDescription('Ήρεμη Βροχή, σβήνει σε 10 λεπτά');
  await expect(veil(page)).toBeFocused();
  // The page under it is hidden: nothing lit, nothing out of date.
  await expect(page.getByRole('heading', { name: 'Το Καταφύγιο' })).toBeHidden();

  // The hint shows, then is gone after a few seconds.
  await expect(hint(page)).toHaveText('Άγγιξε οπουδήποτε για φως');
  await page.clock.runFor(5_000);
  await expect(hint(page)).toHaveCount(0);

  // The status line stays: the sound's name and the minutes left, and it follows the timer.
  await expect(status(page)).toHaveText('Ήρεμη Βροχή · 10′');
  await page.clock.fastForward(60_000);
  await expect(status(page)).toHaveText('Ήρεμη Βροχή · 9′');

  // It covers the bottom bar (phone) or the side bar (computer), and the cat.
  expect(await onTopAt(page, isMobile ? 'div.fixed.bottom-0.z-40' : 'nav[aria-label="Κύρια πλοήγηση"]')).toBe('veil');
  expect(await onTopAt(page, 'div.fixed.z-50[data-nosnippet]')).toBe('veil');

  // A touch where the bottom bar is brings the light back, and goes nowhere.
  const vp = page.viewportSize()!;
  await page.mouse.click(vp.width / 2, vp.height - 20);
  await page.clock.runFor(500);     // the light comes back softly
  await expect(veil(page)).toHaveCount(0);
  await expect(page).toHaveURL(/\/el\/sanctuary/);
  await expect(page.getByRole('heading', { name: 'Ήρεμη Βροχή', exact: true })).toBeVisible();
  await expect(darkToggle(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(darkToggle(page)).toBeFocused();
  // The page's own timer caught up with the time spent in the dark.
  await expect(timerButton).toContainText(/10′ · 8:[0-5]\d/);

  // Escape brings it back too.
  await darkToggle(page).click();
  await expect(veil(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await page.clock.runFor(500);
  await expect(veil(page)).toHaveCount(0);
});

test('dark with nothing playing says so, faintly', async ({ page }) => {
  await page.goto('/el/sanctuary', { waitUntil: 'networkidle' });
  await darkToggle(page).click();
  await expect(status(page)).toHaveText('Τίποτα δεν παίζει');
  await veil(page).click();
  await expect(veil(page)).toHaveCount(0);
});

test('dark with Reduce motion: the hint appears and goes without fading', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/el/sanctuary', { waitUntil: 'networkidle' });
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1_000);
  await page.clock.runFor(1_000);
  await darkToggle(page).click();
  // No fading: the veil and the hint are there at once, whole.
  await expect(veil(page)).toHaveCSS('opacity', '1');
  await expect(hint(page)).toHaveCSS('opacity', '1');
  await expect(hint(page)).toHaveCSS('animation-name', 'none');
  await page.clock.runFor(3_000);
  await expect(hint(page)).toHaveCSS('opacity', '1');
  await page.clock.runFor(600);
  await expect(hint(page)).toHaveCount(0);
  // The light comes back at once.
  await veil(page).click();
  await expect(veil(page)).toHaveCount(0);
});
