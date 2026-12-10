import { test, expect, type Page } from '@playwright/test';
import { asReturningVisitor } from './helpers';

// The screen stays on while a practice runs, and only then (src/lib/keepAwake.ts).
// The browser's Screen Wake Lock is replaced by a stand-in that counts.

test.beforeEach(async ({ page }) => {
  await asReturningVisitor(page);
  await page.addInitScript(() => {
    const w = window as unknown as { __wl: { requests: string[]; held: number } };
    w.__wl = { requests: [], held: 0 };
    const request = async (type: string) => {
      w.__wl.requests.push(type);
      w.__wl.held += 1;
      let released = false;
      const listeners: Array<() => void> = [];
      return {
        get released() { return released; },
        type,
        addEventListener: (_t: string, cb: () => void) => { listeners.push(cb); },
        release: async () => {
          if (released) return;
          released = true;
          w.__wl.held -= 1;
          listeners.forEach((f) => f());
        },
      };
    };
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });
  });
});

const lock = (page: Page) => page.evaluate(() => (window as unknown as { __wl: { requests: string[]; held: number } }).__wl);

test('a breath holds the screen on while it runs; pause and leaving let go', async ({ page }) => {
  await page.goto('/el/practice/breath/breath-5-5', { waitUntil: 'networkidle' });
  expect((await lock(page)).requests, 'not just for opening the page').toEqual([]);

  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  await expect.poll(async () => (await lock(page)).held).toBe(1);
  expect((await lock(page)).requests).toEqual(['screen']);

  await page.getByRole('button', { name: 'Παύση', exact: true }).click();
  await expect.poll(async () => (await lock(page)).held).toBe(0);

  await page.getByRole('button', { name: 'Συνέχισε', exact: true }).first().click();
  await expect.poll(async () => (await lock(page)).held).toBe(1);

  // Left while running (inside the app, no reload): let go.
  await page.getByRole('button', { name: 'Πίσω', exact: true }).click();
  await expect(page).not.toHaveURL(/breath-5-5/);
  await expect.poll(async () => (await lock(page)).held).toBe(0);
  expect((await lock(page)).requests).toHaveLength(2);
  expect(await page.evaluate(() => localStorage.getItem('n_mindfulness_error_log'))).toBeNull();
});

test('with the setting off, a breath does not hold the screen', async ({ page }) => {
  await page.goto('/el/settings', { waitUntil: 'networkidle' });
  const sw = page.getByRole('switch', { name: /^Η οθόνη μένει ανοιχτή στις ασκήσεις/ });
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'false');

  await page.goto('/el/practice/breath/breath-5-5', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  await expect(page.getByRole('button', { name: 'Παύση', exact: true })).toBeVisible();
  await page.waitForTimeout(300);
  expect((await lock(page)).requests).toEqual([]);
});

test('a timed exercise holds the screen while its timer runs', async ({ page }) => {
  await page.goto('/el/practice/body/axis-pause', { waitUntil: 'networkidle' });
  expect((await lock(page)).held).toBe(0);
  await page.keyboard.press(' ');
  await expect.poll(async () => (await lock(page)).held).toBe(1);
  await page.keyboard.press(' ');
  await expect.poll(async () => (await lock(page)).held).toBe(0);
});
