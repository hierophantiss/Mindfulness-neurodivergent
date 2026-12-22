import { test, expect, type Page } from '@playwright/test';
import { asReturningVisitor } from './helpers';

// The cards of the practice lists (approved 30/11/2026): the whole card is one
// link, «Ξεκίνα ▶» at its foot shows where it leads, the information is a
// quiet line of text, and a pressed card lights and sinks (it only lights with
// "Reduce motion").

test.beforeEach(async ({ page }) => asReturningVisitor(page));

const LISTS: [string, string, string][] = [
  ['/el/practice?category=movement', 'pattern-qigong-lifting-sky', 'Σηκώνοντας τον Ουρανό (Qigong)'],
  ['/el/practice?category=breath', 'pattern-breath-5-5', '5-5'],
  ['/el/practice?category=vocal', 'pattern-bhramari-humming', 'Βουητό (Bhramari)'],
  ['/el/practice?axis=body', 'pattern-tai-chi-tree', 'Δέντρο'],
];

for (const [path, id, name] of LISTS) {
  test(`${path}: a card is one link, read from its title, with «Ξεκίνα» at its foot`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    const card = page.locator(`#${id}`);
    await expect(card).toHaveRole('link');
    // Its name is its words, from the title on; «Ξεκίνα» is only a picture of the link.
    const escaped = name.replace(/[()]/g, '\\$&');
    await expect(card).toHaveAccessibleName(new RegExp(`^${escaped}`));
    await expect(card).not.toHaveAccessibleName(/Ξεκίνα/);
    // Nothing to tap inside the card: the card is the one control.
    await expect(card.locator('a, button, [role="button"], [tabindex]')).toHaveCount(0);
    const start = card.locator('.card-start');
    await expect(start).toHaveText('Ξεκίνα');
    await expect(start).toHaveAttribute('aria-hidden', 'true');
    const box = (await start.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    // Tapping «Ξεκίνα» opens the practice.
    const href = await card.getAttribute('href');
    await start.click();
    await expect(page).toHaveURL(new RegExp(`${href!.replace(/[?]/g, '\\?')}$`));
  });
}

test('the information on a card is a line of text, not pills', async ({ page }) => {
  await page.goto('/el/practice?category=movement', { waitUntil: 'networkidle' });
  const info = page.locator('#pattern-tai-chi-tree-info');
  await expect(info).toHaveText(/Όρθια\s·\s12″\sκύκλος\s·\sBinaural/);
  const pill = await info.locator('span').evaluateAll(els => els.some(e => {
    const s = getComputedStyle(e);
    return parseFloat(s.borderTopWidth) > 0 || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent');
  }));
  expect(pill).toBe(false);
});

test('a small dose on an axis page has «Ξεκίνα» too', async ({ page }) => {
  await page.goto('/el/practice?axis=attention', { waitUntil: 'networkidle' });
  const card = page.getByRole('link', { name: 'Τριπλή Άγκυρα' });
  await expect(card.locator('.card-start')).toHaveText('Ξεκίνα');
  await expect(card).toHaveAccessibleName(/1 λεπτό$/);
});

async function pressedTransform(page: Page) {
  await page.goto('/el/practice?category=breath', { waitUntil: 'networkidle' });
  const card = page.locator('#pattern-breath-4-6');
  await card.scrollIntoViewIfNeeded();
  const b = (await card.boundingBox())!;
  await page.mouse.move(b.x + 30, b.y + 30);
  await page.mouse.down();
  await page.waitForTimeout(300);
  const t = await card.evaluate(e => getComputedStyle(e).transform);
  await page.mouse.up();
  return t;
}

test('a pressed card sinks a little', async ({ page }) => {
  expect(await pressedTransform(page)).not.toBe('none');
});

test('with "Reduce motion" a pressed card does not move', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('n_mindfulness_reduce_motion', 'true'));
  expect(await pressedTransform(page)).toBe('none');
});

// A practice opens at its top, even from far down a long list (the smooth
// scroll of the list, cut short by the page change, once left the new page
// half way down its text).
test('a practice opened from far down the list opens at its top', async ({ page }) => {
  await page.goto('/el/practice?category=movement', { waitUntil: 'networkidle' });
  const card = page.locator('#pattern-tai-chi-tree');
  await card.scrollIntoViewIfNeeded();
  const main = page.locator('#main-content');
  expect(await main.evaluate(m => m.scrollTop)).toBeGreaterThan(500);
  await card.click();
  await expect(page).toHaveURL(/\/practice\/breath\/tai-chi-tree/);
  await expect(page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first()).toBeVisible();
  await page.waitForTimeout(1200);
  expect(await main.evaluate(m => m.scrollTop)).toBe(0);
});

test('an old link to Cloud Hands (removed) opens Greeting the Infinite', async ({ page }) => {
  await page.goto('/el/practice/breath/tai-chi-cloud-hands', { waitUntil: 'networkidle' });
  await expect(page).toHaveURL(/\/el\/practice\/breath\/be-like-a-flower-5-5$/);
});
