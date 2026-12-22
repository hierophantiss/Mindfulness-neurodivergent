import { expect, test } from '@playwright/test';

// The whole practices (the Four Stages, the Winds, As You Would a Friend), the
// way to them from the Practice page and the Program, and their voice.

test('the Practice page offers the whole practices, and the axis page the guided ones', async ({ page }) => {
  await page.goto('/el/practice', { waitUntil: 'networkidle' });
  await expect(page.getByRole('link', { name: /Οι Άνεμοι του Συναισθήματος/ })).toHaveAttribute('href', '/el/practice/breath/winds');
  await expect(page.getByRole('link', { name: /Όπως σε Έναν Φίλο/ })).toHaveAttribute('href', '/el/practice/focus/like-a-friend');
  await page.goto('/el/practice?axis=body', { waitUntil: 'networkidle' });
  await expect(page.getByRole('link', { name: /Ενσυνείδητο Περπάτημα/ })).toBeVisible();
});

test('a Program day opens its practice, and Back returns to the same page of the day', async ({ page }) => {
  await page.goto('/el/program/week/1', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Συνέχεια' }).click();
  await expect(page.getByRole('heading', { name: /Νιώσε τη Βαρύτητα/ })).toBeVisible();
  await page.getByRole('link', { name: /1 Δευτερόλεπτο/ }).click();
  await expect(page).toHaveURL(/\/el\/practice\/body\/axis-pause/);
  await expect(page.getByRole('button', { name: /Ξεκίνα · / })).toBeVisible();
  await page.getByRole('button', { name: 'Πίσω' }).click();
  await expect(page).toHaveURL(/\/el\/program\/week\/1/);
  await expect(page.getByRole('heading', { name: /Νιώσε τη Βαρύτητα/ })).toBeVisible();
});

test('without a recording the practice is silent, each step for its own time', async ({ page }) => {
  await page.route('**/audio/anim-*', r => r.fulfill({ status: 404, body: '' }));
  await page.clock.install();
  await page.goto('/en/practice/space/four-stages');
  await expect(page.getByRole('heading', { name: 'The Four Stages' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'With voice' })).toHaveCount(0);
  await page.getByRole('button', { name: /Start · 8 min/ }).click();
  await page.clock.runFor(52_000);
  await expect(page.locator('p[aria-live="polite"]')).toContainText('Body. Find one place');
});

test('with a recording, the voice is off until chosen, then it keeps the time', async ({ page }) => {
  // Two seconds of silence as WAV, and its map: the second step starts at 0.6 s.
  const rate = 8000, n = rate * 3, wav = Buffer.alloc(44 + n, 128);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + n, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate, 28);
  wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34); wav.write('data', 36); wav.writeUInt32LE(n, 40);
  const scenes = Array.from({ length: 8 }, (_, i) => ({ t0: i === 0 ? 0 : 0.6 + i * 0.1, e: 0.7 + i * 0.1 }));
  await page.route('**/audio/anim-winds-en.json', r => r.fulfill({ json: { v: 1, id: 'winds', lang: 'en', rate: 0.85, duration: 3, scenes, breaths: [] } }));
  await page.route('**/audio/anim-winds-en.mp3*', r => r.fulfill({ contentType: 'audio/wav', body: wav }));
  await page.goto('/en/practice/breath/winds', { waitUntil: 'networkidle' });
  const voice = page.getByRole('button', { name: 'With voice' });
  await expect(voice).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('A silent practice')).toBeVisible();
  await voice.click();
  await expect(page.getByText('A voice guides you')).toBeVisible();
  await page.getByRole('button', { name: /^Start ·/ }).click();
  await expect(page.getByText('Done. Take a moment before you go on.')).toBeVisible({ timeout: 10_000 });
});
