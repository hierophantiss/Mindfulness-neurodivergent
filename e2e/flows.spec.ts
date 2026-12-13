import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { asReturningVisitor } from './helpers';
import { readFileSync } from 'node:fs';

// The main things a person does, on a phone and on a computer.
test.beforeEach(async ({ page }) => asReturningVisitor(page));

test('"How do you feel" gives a practice for the moment', async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Ένταση' }).click();
  await expect(page.getByRole('button', { name: 'Ένταση' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Ξεκίνα').first()).toBeVisible();
});

test('the guide opens the first chapter, and the arrow keys turn the page', async ({ page, isMobile }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: /Ξεκίνα|Συνέχισε/ }).first().click();
  await expect(page).toHaveURL(/\/chapters\/1/);
  await expect(page.locator('h1').first()).toContainText('Σώμα');
  if (!isMobile) {
    // On a wide screen the pages of the chapter are listed beside the text.
    const pages = page.getByRole('navigation', { name: 'Σελίδες του κεφαλαίου' });
    await expect(pages).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByText(/Σελίδα 2 από/).filter({ visible: true })).toBeVisible();
  }
});

test('a chapter says once that its pages turn like a book, and where you are', async ({ page, isMobile }) => {
  await page.goto('/el/chapters/1', { waitUntil: 'networkidle' });
  const hint = page.getByRole('note').filter({ hasText: 'Σαν βιβλίο' });
  await expect(hint).toBeVisible();
  await expect(hint).toContainText(isMobile ? 'σύρε προς τα αριστερά' : 'βελάκια');
  await expect(page.getByText(/^Σελίδα 1 από \d+$/).filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: /Επόμενη σελίδα/ }).click();
  await expect(page.getByText(/^Σελίδα 2 από \d+$/).filter({ visible: true })).toBeVisible();
  await expect(hint).toHaveCount(0);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByRole('note').filter({ hasText: 'Σαν βιβλίο' })).toHaveCount(0);
});

test('a Rabbit Hole text: the next page opens at its top', async ({ page }) => {
  await page.goto('/el/rabbithole/wave-and-sea', { waitUntil: 'networkidle' });
  const text = page.getByRole('dialog').getByRole('region', { name: 'Το κείμενο' });
  await expect(text).toBeVisible();
  await text.evaluate(el => { el.scrollTop = el.scrollHeight; });
  expect(await text.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Επόμενη σελίδα' }).click();
  await expect.poll(() => text.evaluate(el => el.scrollTop)).toBe(0);
});

test('a breath starts without sound and counts', async ({ page }) => {
  await page.goto('/el/practice/breath/breath-4-6', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByTestId('breath-phase-word')).toHaveText('Εισπνοή');
  await expect(page.getByText(/Εκπνοή 6/)).toBeVisible();
});

test('cyclic sighing: an inhale, a second short inhale, then the long exhale', async ({ page }) => {
  await page.clock.install();
  await page.goto('/el/practice/breath/cyclic-sigh', { waitUntil: 'networkidle' });
  // Before the start, the whole cycle: the second inhale under its own name.
  const cycle = page.getByTestId('breath-cycle');
  await expect(cycle).toContainText('Εισπνοή 3');
  await expect(cycle).toContainText('Ξανά εισπνοή 1');
  await expect(cycle).toContainText('Εκπνοή 6');
  await expect(page.getByText('Αν ζαλιστείς, γύρνα στη φυσική σου ανάσα.')).toBeVisible();
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  const word = page.getByTestId('breath-phase-word');
  await expect(word).toHaveText('Εισπνοή');
  // Every word the page shows is kept, in order, by the page itself (a busy
  // test machine can be slow to look, but not to record): then the clock runs
  // through the cycle in small steps.
  await page.evaluate(() => {
    const el = document.querySelector('[data-testid="breath-phase-word"]')!;
    const w = window as unknown as { __words: string[] };
    w.__words = [el.textContent?.trim() ?? ''];
    new MutationObserver(() => {
      const t = el.textContent?.trim() ?? '';
      if (t && t !== w.__words[w.__words.length - 1]) w.__words.push(t);
    }).observe(el, { childList: true, characterData: true, subtree: true });
  });
  for (let t = 0; t < 6_000; t += 250) await page.clock.runFor(250);
  const seen = await page.evaluate(() => (window as unknown as { __words: string[] }).__words);
  expect(seen.slice(0, 3)).toEqual(['Εισπνοή', 'Ξανά εισπνοή', 'Εκπνοή']);
});

test('the breath fills the glass with the inhale and empties it with the exhale (5-5)', async ({ page }) => {
  await page.clock.install();
  await page.goto('/el/practice/breath/breath-5-5', { waitUntil: 'networkidle' });
  const glass = page.getByTestId('breath-glass');
  const level = async () => Number(await glass.getAttribute('data-level'));
  // Before the start the glass is empty.
  expect(await level()).toBe(0);
  // The page's clock stands still, so the breath starts exactly where the steps below count from.
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1_000);
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  await page.clock.runFor(150);
  expect(await level(), 'the start of the inhale: nearly empty').toBeLessThan(0.1);
  await page.clock.runFor(2_350);
  const mid = await level();
  expect(mid, 'half way through the inhale').toBeGreaterThan(0.3);
  expect(mid).toBeLessThan(0.7);
  // The vase inside the figure fills with the same breath.
  await expect(page.getByTestId('breath-vase')).toHaveAttribute('data-level', mid.toFixed(3));
  await page.clock.runFor(2_250);
  await expect(page.getByTestId('breath-phase-word')).toHaveText('Εισπνοή');
  expect(await level(), 'the end of the inhale: nearly full').toBeGreaterThan(0.9);
  // The exhale empties it, step by step, to nearly empty at its end.
  await page.clock.runFor(500);
  await expect(page.getByTestId('breath-phase-word')).toHaveText('Εκπνοή');
  let prev = await level();
  for (let i = 0; i < 4; i++) {
    await page.clock.runFor(1_000);
    const now = await level();
    expect(now, `exhale, after ${i + 1} s more`).toBeLessThan(prev);
    prev = now;
  }
  expect(prev, 'the end of the exhale: nearly empty').toBeLessThan(0.1);
});

test('the air in the glass: in from above to the nose, out from the mouth in 4-6; the sign on the chest', async ({ page }) => {
  await page.clock.install();
  await page.goto('/el/practice/breath/breath-4-6', { waitUntil: 'networkidle' });
  // The figure wears the neurodiversity sign (its dark edge and its rainbow); no air before the start.
  const hero = page.getByTestId('breath-glass').locator('xpath=ancestor::div[1]');
  await expect(hero.locator('path[d^="M144,205 C144,189"]')).toHaveCount(2);
  await expect(page.getByTestId('breath-air')).toHaveCount(0);
  await expect(page.getByTestId('breath-vase')).toHaveCount(0);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1_000);
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  await page.clock.runFor(1_500);
  // The vase inside the figure, under the air; the sign on the chest stays as it was.
  await expect(page.getByTestId('breath-vase')).toHaveCount(1);
  await expect(hero.locator('path[d^="M144,205 C144,189"]')).toHaveCount(2);
  const air = page.getByTestId('breath-air');
  await expect(air).toHaveAttribute('data-way', 'in');
  await expect(air).toHaveAttribute('data-moving', 'true');
  expect(await air.locator('path').count()).toBeGreaterThan(0);
  await page.clock.runFor(3_500);
  await expect(page.getByTestId('breath-phase-word')).toHaveText('Εκπνοή');
  await expect(air).toHaveAttribute('data-way', 'out');
  await expect(air).toHaveAttribute('data-via', 'mouth');
});

test('the air in 5-5 leaves through the nose', async ({ page }) => {
  await page.clock.install();
  await page.goto('/el/practice/breath/breath-5-5', { waitUntil: 'networkidle' });
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1_000);
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  await page.clock.runFor(6_000);
  await expect(page.getByTestId('breath-phase-word')).toHaveText('Εκπνοή');
  await expect(page.getByTestId('breath-air')).toHaveAttribute('data-via', 'nose');
});

test('Bhramari: the hum is an exhale, the glass empties and the air leaves through the nose, with the count', async ({ page }) => {
  await page.clock.install();
  await page.goto('/el/practice/breath/bhramari-humming', { waitUntil: 'networkidle' });
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1_000);
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  // Inhale 4, pause 1, then the hum (10 s): a second and a half into it.
  await page.clock.runFor(6_500);
  await expect(page.getByTestId('breath-phase-word')).toHaveText('«μμμ…»');
  const air = page.getByTestId('breath-air');
  await expect(air).toHaveAttribute('data-way', 'out');
  await expect(air).toHaveAttribute('data-moving', 'true');
  await expect(air).toHaveAttribute('data-via', 'nose');
  await expect(page.getByTestId('breath-count')).toHaveText('2');
  const glass = page.getByTestId('breath-glass');
  const before = Number(await glass.getAttribute('data-level'));
  await page.clock.runFor(2_000);
  expect(Number(await glass.getAttribute('data-level'))).toBeLessThan(before);
});

test('the Tai Chi figure wears the sign on its chest, standing and seated', async ({ page }) => {
  await page.goto('/el/practice/breath/taichi-fourfold', { waitUntil: 'networkidle' });
  await expect(page.locator('#tc-infinity-symbol path')).toHaveCount(2);
  await page.goto('/el/practice/swaying', { waitUntil: 'networkidle' });
  await expect(page.locator('#tc-infinity-symbol path')).toHaveCount(2);
});

test('the second of the phase stands in the glass; a pause keeps the water, and «Συνέχισε» goes on from there', async ({ page }) => {
  await page.clock.install();
  await page.goto('/el/practice/breath/breath-5-5', { waitUntil: 'networkidle' });
  const glass = page.getByTestId('breath-glass');
  const level = async () => Number(await glass.getAttribute('data-level'));
  const count = page.getByTestId('breath-count');
  await expect(count).toHaveCount(0);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1_000);
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  await page.clock.runFor(300);
  await expect(count).toHaveText('1');
  await page.clock.runFor(2_200);
  await expect(count).toHaveText('3');
  const before = await level();
  expect(before).toBeGreaterThan(0.3);
  await page.getByRole('button', { name: 'Παύση', exact: true }).click();
  await page.clock.runFor(3_000);
  // Paused: the water stays, no number.
  expect(await level()).toBeCloseTo(before, 1);
  await expect(count).toHaveCount(0);
  await page.getByRole('button', { name: 'Συνέχισε', exact: true }).first().click();
  await page.clock.runFor(100);
  // Going on from the same place in the inhale, not from an empty glass.
  expect(await level()).toBeGreaterThan(before - 0.05);
  await expect(page.getByTestId('breath-phase-word')).toHaveText('Εισπνοή');
  await expect(count).toHaveText('3');
  await page.clock.runFor(2_300);
  expect(await level(), 'the rest of the inhale fills it').toBeGreaterThan(0.9);
});

test('cyclic sighing: the slower 4-2-8 is a choice on the page, and it is remembered', async ({ page }) => {
  await page.goto('/el/practice/breath/cyclic-sigh', { waitUntil: 'networkidle' });
  const rhythms = page.getByTestId('breath-rhythms');
  await expect(rhythms.getByRole('button', { name: '3-1-6' })).toHaveAttribute('aria-pressed', 'true');
  await rhythms.getByRole('button', { name: '4-2-8' }).click();
  const cycle = page.getByTestId('breath-cycle');
  await expect(cycle).toContainText('Εισπνοή 4');
  await expect(cycle).toContainText('Ξανά εισπνοή 2');
  await expect(cycle).toContainText('Εκπνοή 8');
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByTestId('breath-rhythms').getByRole('button', { name: '4-2-8' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('breath-cycle')).toContainText('Εκπνοή 8');
});

test('SOS starts at once, with no window in between, and the sound stays one tap away', async ({ page }) => {
  await page.goto('/el/practice/breath/sos-breath', { waitUntil: 'networkidle' });
  // What will happen, before starting: the cycle and the steps.
  await expect(page.getByTestId('breath-cycle')).toContainText('Εισπνοή 4');
  await expect(page.getByRole('heading', { name: 'Πώς γίνεται' })).toBeVisible();
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByTestId('breath-phase')).toHaveText('Εισπνοή');
  await expect(page.getByRole('button', { name: 'Παύση', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Τέλος', exact: true })).toBeVisible();
  // The sound window opens only from «Ήχος»: «Χωρίς ήχο» first, and chosen.
  await page.getByTestId('breath-sound').click();
  const dialog = page.getByRole('dialog', { name: 'Ήχος για την άσκηση' });
  const choices = dialog.getByRole('button').filter({ hasText: /Χωρίς ήχο|Ήχος φύσης|Binaural/ });
  await expect(choices.first()).toContainText('Χωρίς ήχο');
  await expect(choices.first()).toHaveAttribute('aria-pressed', 'true');
  // The help line points on to people, 112 first.
  await dialog.getByRole('button', { name: 'Κλείσιμο' }).click();
  await expect(page.getByText(/το επόμενο βήμα είναι ένας άνθρωπος/)).toBeVisible();
});

test('with «No sound» nothing rings at the end, and vibration follows its switch', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __buzz: unknown[]; __oscs: number };
    w.__buzz = []; w.__oscs = 0;
    (navigator as unknown as { vibrate: (p: unknown) => boolean }).vibrate = (p: unknown) => { w.__buzz.push(p); return true; };
    const orig = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function (this: AudioContext) { w.__oscs++; return orig.call(this); };
  });
  await page.clock.install();
  await page.goto('/el/practice/breath/breath-4-6', { waitUntil: 'networkidle' });
  // Vibration off from the practice's own switch.
  const vib = page.getByRole('switch', { name: 'Δόνηση' });
  await expect(vib).toHaveAttribute('aria-checked', 'true');
  await vib.click();
  await expect(vib).toHaveAttribute('aria-checked', 'false');
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  for (let i = 0; i < 24; i++) await page.clock.fastForward(500);
  await page.getByRole('button', { name: 'Τέλος', exact: true }).click();
  await page.clock.runFor(1_000);
  const seen = await page.evaluate(() => {
    const w = window as unknown as { __buzz: unknown[]; __oscs: number };
    return { buzz: w.__buzz.length, oscs: w.__oscs };
  });
  expect(seen).toEqual({ buzz: 0, oscs: 0 });
  // The same setting in Settings.
  await page.goto('/el/settings', { waitUntil: 'networkidle' });
  await expect(page.getByRole('switch', { name: /^Δόνηση/ })).toHaveAttribute('aria-checked', 'false');
});

test('vibration is on until turned off, and then the breath does not buzz', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __buzz: unknown[] };
    w.__buzz = [];
    (navigator as unknown as { vibrate: (p: unknown) => boolean }).vibrate = (p: unknown) => { w.__buzz.push(p); return true; };
  });
  await page.clock.install();
  await page.goto('/el/practice/breath/breath-4-6', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  // Through a whole cycle: the exhale (and the next inhale) begin with a buzz.
  for (let i = 0; i < 22; i++) await page.clock.fastForward(500);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __buzz: unknown[] }).__buzz.length)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Παύση', exact: true }).click();
  await page.goto('/el/settings', { waitUntil: 'networkidle' });
  await page.getByRole('switch', { name: /^Δόνηση/ }).click();
  await page.goto('/el/practice/breath/breath-4-6', { waitUntil: 'networkidle' });
  await page.evaluate(() => { (window as unknown as { __buzz: unknown[] }).__buzz = []; });
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  for (let i = 0; i < 24; i++) await page.clock.fastForward(500);
  expect(await page.evaluate(() => (window as unknown as { __buzz: unknown[] }).__buzz.length)).toBe(0);
});

test('the offline note closes with its ×', async ({ page, context }) => {
  await page.goto('/en', { waitUntil: 'networkidle' });
  // The page itself first (not the text it arrived with): the note listens
  // for the change only once the app is on screen.
  await expect(page.getByRole('heading', { name: 'How do you feel right now?' })).toBeVisible();
  // Offline, the rest of the app comes from the service worker: wait until it
  // has taken the page, or a part that loads late could fail and reload it.
  await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return;
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise<void>(r => { navigator.serviceWorker.addEventListener('controllerchange', () => r(), { once: true }); setTimeout(r, 4000); });
  });
  // The note may start listening a moment after the page shows: if the change
  // came too early for it, make the change again.
  await expect(async () => {
    await context.setOffline(false);
    await context.setOffline(true);
    await expect(page.getByRole('heading', { name: 'Offline Mode' })).toBeVisible({ timeout: 2500 });
  }).toPass({ timeout: 30000 });
  // The note slides in and leaves by itself after a few seconds: click it as soon
  // as it is there, without waiting for the slide to settle (on a busy machine
  // it could be gone first).
  await page.getByRole('button', { name: 'Close', exact: true }).last().click({ force: true });
  await expect(page.getByRole('heading', { name: 'Offline Mode' })).toHaveCount(0);
  await context.setOffline(false);
});

test('the menu leads to Settings', async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /^(Μενού|Περισσότερα)/ }).first().click();
  await page.getByRole('button', { name: 'Ρυθμίσεις', exact: true }).click();
  await expect(page).toHaveURL(/\/settings/);
  await expect(page.getByRole('heading', { name: 'Ρυθμίσεις' })).toBeVisible();
});

test('Settings saves a copy of the data to a file', async ({ page }) => {
  await page.goto('/el/settings', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Αποθήκευση αντιγράφου/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Αντίγραφο των δεδομένων σου' });
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Αποθήκευση αντιγράφου' }).click();
  expect((await download).suggestedFilename()).toMatch(/^mindfulness-backup-\d{4}-\d{2}-\d{2}\.json$/);
  await expect(dialog.getByText('Το αντίγραφο αποθηκεύτηκε.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Κλείσιμο' }).click();
  await expect(page.getByText(/Τελευταίο:/)).toBeVisible();
});

test('a copy locked with a passphrase comes back only with it, and the journal returns', async ({ page }) => {
  await page.goto('/el/settings', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.setItem('journal_v2_2026-11-17', JSON.stringify({ text: 'κάτι ιδιωτικό', mood: null, state: null, axes: [], timestamp: 1 })));
  // Save, locked.
  await page.getByRole('button', { name: /Αποθήκευση αντιγράφου/ }).click();
  const save = page.getByRole('dialog', { name: 'Αντίγραφο των δεδομένων σου' });
  await save.getByLabel('Κλείδωσε το με κωδικό').check();
  await expect(save.getByText(/Αν ξεχάσεις τον κωδικό/)).toBeVisible();
  const a11y = await new AxeBuilder({ page: page as never }).include('[role=dialog]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(a11y.violations.map(v => v.id)).toEqual([]);
  const button = save.getByRole('button', { name: 'Αποθήκευση αντιγράφου' });
  await save.getByLabel('Κωδικός', { exact: true }).fill('ένας καλός κωδικός');
  await save.getByLabel('Ξανά ο κωδικός').fill('ένας άλλος');
  await expect(button).toBeDisabled();
  await save.getByLabel('Ξανά ο κωδικός').fill('ένας καλός κωδικός');
  const download = page.waitForEvent('download');
  await button.click();
  const d = await download;
  expect(d.suggestedFilename()).toMatch(/-locked\.json$/);
  const file = await d.path();
  const text = (await import('node:fs')).readFileSync(file!, 'utf8');
  expect(text).not.toContain('ιδιωτικό');
  await save.getByRole('button', { name: 'Κλείσιμο' }).click();

  // Gone from the device; restore with a wrong, then the right passphrase.
  await page.evaluate(() => localStorage.removeItem('journal_v2_2026-11-17'));
  await page.getByRole('button', { name: /Επαναφορά από αντίγραφο/ }).click();
  const restore = page.getByRole('dialog', { name: 'Επαναφορά από αντίγραφο' });
  await restore.locator('input[type=file]').setInputFiles({ name: 'copy.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await restore.getByLabel('Κωδικός').fill('λάθος κωδικός');
  await restore.getByRole('button', { name: 'Άνοιγμα', exact: true }).click();
  await expect(restore.getByText(/Ο κωδικός δεν ταιριάζει/)).toBeVisible({ timeout: 20_000 });
  expect(await page.evaluate(() => localStorage.getItem('journal_v2_2026-11-17'))).toBeNull();
  await restore.getByLabel('Κωδικός').fill('ένας καλός κωδικός');
  await restore.getByRole('button', { name: 'Άνοιγμα', exact: true }).click();
  // First what the copy holds and its day; nothing written yet.
  await expect(restore.getByText(/^Αντίγραφο της /)).toBeVisible({ timeout: 20_000 });
  await expect(restore.getByText(/Ημερολόγιο: 1 μέρα/)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('journal_v2_2026-11-17'))).toBeNull();
  await restore.getByRole('button', { name: 'Ναι, επανάφερέ το' }).click();
  // The app starts again at once and says, on that start, that it was done.
  await expect(page.getByRole('status').filter({ hasText: 'Η επαναφορά από το αντίγραφο έγινε' })).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => page.evaluate(() => localStorage.getItem('journal_v2_2026-11-17')), { timeout: 10_000 }).toContain('κάτι ιδιωτικό');
});

test('restoring a file that is not a copy changes nothing', async ({ page }) => {
  await page.goto('/el/settings', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Επαναφορά από αντίγραφο/ }).click();
  const restore = page.getByRole('dialog', { name: 'Επαναφορά από αντίγραφο' });
  await restore.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ n_mindfulness_app_bundle_next: 'evil' })) });
  await expect(restore.getByText(/δεν είναι αντίγραφο της εφαρμογής/)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('n_mindfulness_app_bundle_next'))).toBeNull();
});

test('the language changes to English', async ({ page, isMobile }) => {
  await page.goto('/el/practice', { waitUntil: 'networkidle' });
  if (isMobile) await page.getByRole('button', { name: 'Μενού' }).click();
  await page.getByRole('button', { name: 'Switch to English' }).first().click();
  await expect(page).toHaveURL(/\/en\/practice/);
  await expect(page.locator('h1').first()).toHaveText('Practice');
});

test('Practice: "not sure" asks how you feel, and Microdoses open without a lock', async ({ page }) => {
  await page.goto('/el/practice', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Δεν ξέρεις από πού/ }).click();
  await page.getByRole('button', { name: /Ένταση/ }).first().click();
  await expect(page.getByText('Πρόταση για τώρα').first()).toBeVisible();
  await page.getByRole('button', { name: /^Μικροδόσεις/ }).click();
  await expect(page).toHaveURL(/\/practice\/microdoses/);
  await expect(page.locator('h1').first()).toHaveText('Μικροδόσεις');
});

test('SOS is one tap away', async ({ page }) => {
  await page.goto('/el/journal', { waitUntil: 'networkidle' });
  await page.goto('/el', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: /SOS/ }).first().click();
  await expect(page).toHaveURL(/sos-breath/);
});

test.describe('the Install page sends Android to Google Play', () => {
  // An Android phone, also in the "computer" run: its section comes first, as "your device".
  test.use({ userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });

  test('a Play button as the main action, the APK as a quiet second link, in both languages and in the HTML', async ({ page, request }) => {
    const PLAY = 'https://play.google.com/store/apps/details?id=org.neurodivergent_mindfulness.app';
    const words = {
      el: { yours: 'Η συσκευή σου', name: 'Κινητό ή tablet Android', play: 'Λήψη από το Google Play', apk: 'Κατέβασε το αρχείο (APK, περίπου 12 MB)' },
      en: { yours: 'Your device', name: 'Android phone or tablet', play: 'Get it on Google Play', apk: 'Download the file (APK, about 12 MB)' },
    } as const;
    for (const lang of ['el', 'en'] as const) {
      const w = words[lang];
      await page.goto(`/${lang}/install`, { waitUntil: 'networkidle' });
      await expect(page.locator('h2').first()).toHaveText(w.name);
      const section = page.locator('section', { has: page.getByRole('heading', { level: 2, name: w.name }) });
      await expect(section.getByText(w.yours)).toBeVisible();

      const play = section.getByRole('link', { name: w.play });
      await expect(play).toBeVisible();
      await expect(play).toHaveAttribute('href', PLAY);
      await expect(play).toHaveAttribute('target', '_blank');
      await expect(play).toHaveClass(/btn-main/);
      const playBox = (await play.boundingBox())!;
      expect(playBox.height).toBeGreaterThanOrEqual(44);

      const apk = section.getByRole('link', { name: w.apk });
      await expect(apk).toBeVisible();
      await expect(apk).toHaveAttribute('href', `/download/android?lang=${lang}`);
      await expect(apk).not.toHaveClass(/btn-main|btn-soft/);
      const apkBox = (await apk.boundingBox())!;
      expect(apkBox.height).toBeGreaterThanOrEqual(44);
      expect(apkBox.y + apkBox.height / 2).toBeGreaterThan(playBox.y + playBox.height);
      const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize);
      expect(await apk.evaluate(size)).toBeLessThan(await play.evaluate(size));
      // Play Protect is explained beside the file, not in the main note.
      await expect(section.locator('ol + p')).not.toContainText('Play Protect');

      const html = await (await request.get(`/${lang}/install`)).text();
      expect(html).toContain(`href="${PLAY}"`);
      expect(html).toContain(`href="/download/android?lang=${lang}"`);
    }
  });
});

test('an unknown address answers 404 with a way home', async ({ page }) => {
  const res = await page.goto('/el/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('link', { name: /στην αρχική|home/i }).first()).toBeVisible();
});

test('an address inside a known place that names nothing is the same "not found", in the ordinary frame', async ({ page }) => {
  for (const path of ['/el/practice/breath/xxx', '/el/practice/foo/bar', '/el/chapters/99', '/el/program/week/9', '/en/chapters/99', '/en/practice/breath/xxx']) {
    const el = path.startsWith('/el');
    // (The status is the server's 404 only on a first visit: then the
    // offline worker answers with the app, which shows the same page.)
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1, name: el ? 'Αυτή η σελίδα δεν υπάρχει' : 'This page does not exist' }), path).toBeVisible();
    await expect(page.getByText(el ? 'Ελεύθερη Πρακτική' : 'Free Practice'), path).toHaveCount(0);
    await expect(page.getByRole('link', { name: el ? 'Στα κεφάλαια' : 'Chapters', exact: true }), path).toBeVisible();
    // The bar (bottom on a phone, side on a computer) is there, as on any page.
    await expect(page.locator(':is(a, button):visible', { hasText: el ? 'Βιβλίο' : 'Book' }).first(), path).toBeVisible();
  }
});

test('a rhythm in a practice\'s name stays on one line, and reads as it is written', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const oneLine = (loc: import('@playwright/test').Locator) => loc.evaluate(n => n.getClientRects().length);
  await page.goto('/el/practice/breath/box-breathing', { waitUntil: 'networkidle' });
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toContainText('4-4-4-4');
  const rhythm = title.locator('.whitespace-nowrap');
  await expect(rhythm).toHaveText('(4-4-4-4)');
  expect(await oneLine(rhythm)).toBe(1);
  await page.goto('/el/practice?category=breath', { waitUntil: 'networkidle' });
  for (const r of await page.locator('#main-content h2 .whitespace-nowrap').all()) expect(await oneLine(r)).toBe(1);
  await expect(page.locator('#main-content h2 .whitespace-nowrap').first()).toBeVisible();
});

test('the Diagnostics window takes the keyboard as the other windows do', async ({ page }) => {
  await page.goto('/el/settings', { waitUntil: 'networkidle' });
  const opener = page.getByRole('button', { name: /Διαγνωστικά/ });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Διαγνωστικά' });
  await expect(dialog).toBeVisible();
  await expect.poll(() => dialog.evaluate(d => d.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("the Journal already knows the day's \"How do you feel\"", async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Ένταση' }).first().click();
  await page.goto('/el/journal', { waitUntil: 'networkidle' });
  await expect(page.getByRole('button', { name: 'Ένταση' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Από το «Πώς νιώθεις» της αρχικής')).toBeVisible();
});

test('Settings makes a daily calendar reminder', async ({ page }) => {
  await page.goto('/el/settings', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Υπενθύμιση στην ατζέντα/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Υπενθύμιση στην ατζέντα του κινητού' });
  await expect(dialog).toBeVisible();
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: /Πρόσθεσε στην ατζέντα/ }).click();
  expect((await download).suggestedFilename()).toBe('ypenthymisi.ics');
});

test('the chapter list offers the audio for listening offline', async ({ page }) => {
  await page.goto('/el/chapters', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Ακρόαση χωρίς σύνδεση' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Κατέβασε/ })).toBeVisible();
});

test('the Journal makes a PDF of the week', async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Ηρεμία' }).first().click();
  await page.evaluate(() => {
    const d = new Date();
    const key = `journal_v2_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    localStorage.setItem(key, JSON.stringify({ text: 'Τάι Τσι στο μπαλκόνι.', mood: null, axes: ['body'], timestamp: Date.now() }));
  });
  await page.goto('/el/journal', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Εβδομάδα και παλιότερες μέρες' }).click();
  const card = page.getByRole('region', { name: 'Η εβδομάδα μου' });
  await expect(card).toBeVisible();
  await expect(card.getByRole('img')).toHaveAttribute('aria-label', /Ηρεμία/);
  await expect(card.getByRole('button', { name: 'Επόμενη εβδομάδα' })).toBeDisabled();
  await card.getByRole('radio', { name: 'Με τις σημειώσεις' }).click();
  const download = page.waitForEvent('download');
  await card.getByRole('button', { name: 'Κατέβασε PDF' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^evdomada-\d{4}-\d{2}-\d{2}\.pdf$/);
  const { readFile } = await import('fs/promises');
  const bytes = await readFile((await file.path())!);
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  // an earlier week, nothing in it yet
  await card.getByRole('button', { name: 'Προηγούμενη εβδομάδα' }).click();
  await expect(card.getByText(/Δεν έχει ακόμα τίποτα/)).toBeVisible();
});

test('the cat guides someone new: how you feel, and a first step', async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  // (The first-visit line to the welcome is for someone who has not seen it.)
  await expect(page.getByTestId('home-welcome')).toHaveCount(0);
  await page.getByRole('button', { name: 'Συνοδός: τι κάνω τώρα;' }).click();
  const sheet = page.getByRole('dialog', { name: 'Συνοδός' });
  await expect(sheet.getByRole('heading', { name: 'Πώς νιώθεις τώρα;' })).toBeVisible();
  await sheet.getByRole('link', { name: /Βύθιση στη Βαρύτητα/ }).click();
  await expect(page).toHaveURL(/\/practice\/body\/gravity-sink/);
});

test('the cat shows the home page around: four stops, at your pace', async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Συνοδός: τι κάνω τώρα;' }).click();
  await page.getByRole('button', { name: 'Δείξε μου την αρχική' }).click();
  const tour = page.getByRole('dialog', { name: 'Ξενάγηση στην αρχική' });
  await expect(tour.getByText('1 / 4')).toBeVisible();
  for (let i = 0; i < 3; i++) await tour.getByRole('button', { name: 'Επόμενο' }).click();
  await expect(tour.getByText('4 / 4')).toBeVisible();
  await tour.getByRole('button', { name: 'Τέλος' }).click();
  await expect(tour).toHaveCount(0);
});

test('"Gravity and thoughts" (Chapter 1) plays its four scenes, with no accessibility problems', async ({ page }) => {
  await page.goto('/el/chapters/1?p=3', { waitUntil: 'networkidle' });
  const anim = page.getByRole('group', { name: 'Βαρύτητα και σκέψεις' });
  await anim.scrollIntoViewIfNeeded();
  await expect(anim.getByRole('heading', { name: 'Οι σκέψεις πληθαίνουν' })).toBeVisible();
  await anim.getByRole('button', { name: /Ξεκίνα/ }).click();
  await expect(anim.getByRole('button', { name: 'Παύση' }).last()).toBeVisible();
  await anim.getByRole('button', { name: 'Επόμενη σκηνή' }).click();
  await expect(anim.getByRole('heading', { name: 'Το τούνελ' })).toBeVisible();
  await anim.getByRole('button', { name: 'Σκηνή 4: Εδώ' }).click();
  await expect(anim.getByRole('heading', { name: 'Εδώ' })).toBeVisible();
  await expect(anim.getByRole('button', { name: 'Επόμενη σκηνή' })).toBeDisabled();
  const r = await new AxeBuilder({ page: page as never }).include('[role="group"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
});

test('the last page of a chapter says what you take from it', async ({ page }) => {
  await page.goto('/el/chapters/1?p=99', { waitUntil: 'networkidle' });
  const gains = page.getByRole('region', { name: 'Τι παίρνεις από αυτό το κεφάλαιο' });
  await expect(gains).toBeVisible();
  await expect(gains.getByRole('listitem').first()).toContainText('Μπορείς να βρίσκεις τη γείωση');
  // Only at the chapter's end.
  await page.goto('/el/chapters/1?p=2', { waitUntil: 'networkidle' });
  await expect(page.getByRole('region', { name: 'Τι παίρνεις από αυτό το κεφάλαιο' })).toHaveCount(0);
});

test('"The four stages" (Chapter 10) plays its five scenes, with no accessibility problems', async ({ page }) => {
  await page.goto('/el/chapters/10?p=2', { waitUntil: 'networkidle' });
  const anim = page.getByRole('group', { name: 'Τα τέσσερα στάδια' });
  await anim.scrollIntoViewIfNeeded();
  await expect(anim.getByRole('heading', { name: 'Ο νους τρέχει' })).toBeVisible();
  await anim.getByRole('button', { name: /Ξεκίνα/ }).click();
  await expect(anim.getByRole('button', { name: 'Παύση' }).last()).toBeVisible();
  await anim.getByRole('button', { name: 'Επόμενη σκηνή' }).click();
  await expect(anim.getByRole('heading', { name: 'Νιώσε τη γη' })).toBeVisible();
  await anim.getByRole('button', { name: 'Σκηνή 5: Λίγο περισσότερος χώρος' }).click();
  await expect(anim.getByRole('heading', { name: 'Λίγο περισσότερος χώρος' })).toBeVisible();
  await expect(anim.getByRole('button', { name: 'Επόμενη σκηνή' })).toBeDisabled();
  const r = await new AxeBuilder({ page: page as never }).include('[role="group"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
});

test('"Inner touch" (Chapter 2) plays its five scenes, with no accessibility problems', async ({ page }) => {
  await page.goto('/el/chapters/2?p=3', { waitUntil: 'networkidle' });
  const anim = page.getByRole('group', { name: 'Εσωτερική αφή' });
  await anim.scrollIntoViewIfNeeded();
  await expect(anim.getByRole('heading', { name: 'Η βαρύτητα' })).toBeVisible();
  await anim.getByRole('button', { name: /Ξεκίνα/ }).click();
  await expect(anim.getByRole('button', { name: 'Παύση' }).last()).toBeVisible();
  await anim.getByRole('button', { name: 'Επόμενη σκηνή' }).click();
  await expect(anim.getByRole('heading', { name: 'Τα ρουθούνια' })).toBeVisible();
  await anim.getByRole('button', { name: 'Σκηνή 5: Όλο το σώμα' }).click();
  await expect(anim.getByRole('heading', { name: 'Όλο το σώμα' })).toBeVisible();
  await expect(anim.getByRole('button', { name: 'Επόμενη σκηνή' })).toBeDisabled();
  const r = await new AxeBuilder({ page: page as never }).include('[role="group"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
});

test('"The four forms of attention" (Chapter 3) plays its five scenes, with no accessibility problems', async ({ page }) => {
  await page.goto('/el/chapters/3?p=2', { waitUntil: 'networkidle' });
  const anim = page.getByRole('group', { name: 'Οι τέσσερις μορφές προσοχής' });
  await anim.scrollIntoViewIfNeeded();
  await expect(anim.getByRole('heading', { name: 'Κλειστή προσοχή' })).toBeVisible();
  await anim.getByRole('button', { name: /Ξεκίνα/ }).click();
  await expect(anim.getByRole('button', { name: 'Παύση' }).last()).toBeVisible();
  await anim.getByRole('button', { name: 'Σκηνή 4: Αγκυλωμένη προσοχή' }).click();
  await expect(anim.getByRole('heading', { name: 'Αγκυλωμένη προσοχή' })).toBeVisible();
  await anim.getByRole('button', { name: 'Επόμενη σκηνή' }).click();
  await expect(anim.getByRole('heading', { name: 'Η έξοδος' })).toBeVisible();
  await expect(anim.getByRole('button', { name: 'Επόμενη σκηνή' })).toBeDisabled();
  const r = await new AxeBuilder({ page: page as never }).include('[role="group"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
});

test('"The metronome of presence" (Chapter 6) plays its two scenes, with no accessibility problems', async ({ page }) => {
  await page.goto('/el/chapters/6?p=7', { waitUntil: 'networkidle' });
  const anim = page.getByRole('group', { name: 'Ο μετρονόμος της παρουσίας' });
  await anim.scrollIntoViewIfNeeded();
  await expect(anim.getByRole('heading', { name: 'Βρες τον άξονα' })).toBeVisible();
  await anim.getByRole('button', { name: /Ξεκίνα/ }).click();
  await expect(anim.getByRole('button', { name: 'Παύση' }).last()).toBeVisible();
  await anim.getByRole('button', { name: 'Επόμενη σκηνή' }).click();
  await expect(anim.getByRole('heading', { name: 'Ενσυνείδητο λίκνισμα' })).toBeVisible();
  await expect(anim.getByRole('button', { name: 'Επόμενη σκηνή' })).toBeDisabled();
  const r = await new AxeBuilder({ page: page as never }).include('[role="group"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
});

test('the Tai Chi practices draw the figure in 3D where the device can', async ({ page }) => {
  // Seen as a phone with a real graphics chip (the test browser draws in software).
  await page.addInitScript(() => {
    for (const P of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
      const get = P.getParameter;
      P.getParameter = function (this: WebGLRenderingContext, p: number) { return p === 0x9246 ? 'Adreno (TM) 640' : get.call(this, p); };
    }
  });
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('/el/practice/breath/qigong-lifting-sky', { waitUntil: 'networkidle' });
  const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl'));
  test.skip(!webgl, 'no WebGL in this browser');
  await expect(page.locator('.breath-hero canvas')).toHaveCount(1, { timeout: 15_000 });
  await page.getByRole('button', { name: 'Ξεκίνα', exact: true }).first().click();
  // Moving through the breath (after the three seconds to take position).
  await page.waitForTimeout(5000);
  await expect(page.locator('.breath-hero canvas')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('where the device can keep data, there is no note that nothing is kept', async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.getByText('Δεν κρατιέται τίποτα σε αυτή τη συσκευή')).toHaveCount(0);
});

test('a Rabbit Hole text: the arrow keys stop at its last page, and Tab stays inside it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard');
  await page.goto('/el/rabbithole/alchemical-vessel', { waitUntil: 'networkidle' });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const counter = dialog.locator('text=/^\\d+\\/\\d+$/').first();
  const total = Number((await counter.textContent())!.split('/')[1]);
  for (let i = 0; i < total + 5; i++) await page.keyboard.press('ArrowRight');
  await expect(counter).toHaveText(`${total}/${total}`);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true);
  }
});

test('the "More" menu keeps the keyboard inside it and closes with Escape', async ({ page }) => {
  await page.goto('/el/practice', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Μενού' }).first().click();
  const menu = page.getByRole('dialog', { name: 'Περισσότερα' });
  await expect(menu).toBeVisible();
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
});

test('the animation pages are kept for offline use', async ({ request }) => {
  const sw = await (await request.get('/sw.js')).text();
  for (const f of ['racing_mind', 'samatha_attention', 'camera', 'camera-hero']) expect(sw).toContain(`animations/${f}.html`);
});


// The browser's offer to install, as Chrome sends it.
const offerInstall = (page: import('@playwright/test').Page, outcome: 'accepted' | 'dismissed') =>
  page.evaluate((outcome) => {
    const e = new Event('beforeinstallprompt', { cancelable: true }) as Event & Record<string, unknown>;
    e.prompt = async () => { (window as unknown as Record<string, boolean>).__prompted = true; };
    e.userChoice = Promise.resolve({ outcome });
    window.dispatchEvent(e);
  }, outcome);

test('the home page offers the app with one tap once the browser allows it', async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  const card = page.getByRole('region', { name: 'Η εφαρμογή στην οθόνη σου' });
  await expect(card).toHaveCount(0);
  await offerInstall(page, 'accepted');
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Εγκατάσταση' }).click();
  expect(await page.evaluate(() => (window as unknown as Record<string, boolean>).__prompted)).toBe(true);
  await expect(page.getByRole('status').filter({ hasText: 'Έγινε' })).toBeVisible();
});

test('"Not now" puts the install card away, and it stays away', async ({ page }) => {
  await page.goto('/el', { waitUntil: 'networkidle' });
  await offerInstall(page, 'dismissed');
  const card = page.getByRole('region', { name: 'Η εφαρμογή στην οθόνη σου' });
  await card.getByRole('button', { name: 'Όχι τώρα' }).click();
  await expect(card).toHaveCount(0);
  await page.reload({ waitUntil: 'networkidle' });
  await offerInstall(page, 'dismissed');
  await expect(page.getByRole('region', { name: 'Η εφαρμογή στην οθόνη σου' })).toHaveCount(0);
});

test.describe('on an iPhone', () => {
  test.use({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  test('the install card says the two steps, since Safari has no install button', async ({ page }) => {
    await page.goto('/el', { waitUntil: 'networkidle' });
    const card = page.getByRole('region', { name: 'Η εφαρμογή στην οθόνη σου' });
    await expect(card).toBeVisible();
    await expect(card).toContainText('Προσθήκη στην οθόνη αφετηρίας');
    await expect(card.getByRole('button', { name: 'Εγκατάσταση' })).toHaveCount(0);
  });
});

test.describe('help and rating', () => {
  test.beforeEach(async ({ page }) => asReturningVisitor(page));

  for (const [lang, more, help, intro, faq, faqTitle, cards] of [
    ['el', /^(Μενού|Περισσότερα)/, 'Βοήθεια', 'Γνώρισε την εφαρμογή', 'Συχνές Ερωτήσεις', 'Συχνές Ερωτήσεις', 'Η εφαρμογή σε 3 κάρτες'],
    ['en', /^(Menu|More Options)/, 'Help', 'Get to know the app', 'Frequently asked questions', 'Frequently asked questions', 'The app in 3 cards'],
  ] as const) {
    test(`the menu has Help: the introduction and the questions (${lang})`, async ({ page }) => {
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: more }).first().click();
      const group = page.getByRole('group', { name: help });
      await expect(group.getByRole('button', { name: intro })).toBeVisible();
      await group.getByRole('button', { name: intro }).click();
      // The home page's "First time here" again, and from it the three welcome screens.
      await page.getByTestId('home-welcome').getByRole('button', { name: cards }).click();
      await expect(page.locator('#onboarding-title')).toBeVisible();

      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: more }).first().click();
      await page.getByRole('group', { name: help }).getByRole('button', { name: faq }).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/faq`));
      await expect(page.getByRole('heading', { name: faqTitle, level: 1 })).toBeVisible();
    });

    test(`Settings has Help too, and the rate link on Android (${lang})`, async ({ page }, info) => {
      await page.goto(`/${lang}/settings`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: intro }).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/?$`));
      await page.getByTestId('home-welcome').getByRole('button', { name: cards }).click();
      await expect(page.locator('#onboarding-title')).toBeVisible();
      await page.goto(`/${lang}/settings`, { waitUntil: 'networkidle' });
      const rate = page.getByRole('link', { name: lang === 'el' ? /Αξιολόγησε στο Google Play/ : /Rate on Google Play/ });
      if (info.project.name === 'phone') {
        // The phone project is an Android browser.
        await expect(rate).toHaveAttribute('href', 'https://play.google.com/store/apps/details?id=org.neurodivergent_mindfulness.app');
      } else {
        // A computer has no Play Store app: no link.
        await expect(rate).toHaveCount(0);
      }
    });
  }
});

test('moving between pages: the bottom bar stays on screen, and Home is one step', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the bottom bar is the phone\'s');
  await page.goto('/el/practice', { waitUntil: 'networkidle' });
  // Every address the app passes through, and whether the bar ever left the screen.
  await page.evaluate(() => {
    const w = window as unknown as { __urls: string[]; __barGone: boolean };
    w.__urls = []; w.__barGone = false;
    for (const k of ['pushState', 'replaceState'] as const) {
      const orig = history[k].bind(history);
      history[k] = (s: unknown, t: string, u?: string | URL | null) => { if (u) w.__urls.push(String(u)); orig(s, t, u); };
    }
    const bar = () => document.querySelector('div[data-nosnippet].fixed.bottom-0');
    new MutationObserver(() => {
      const b = bar();
      if (!b || b.getBoundingClientRect().height === 0) w.__barGone = true;
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class'] });
  });
  const nav = page.locator('div[data-nosnippet].fixed.bottom-0');
  await nav.getByRole('button', { name: 'Αρχική' }).click();
  await expect(page).toHaveURL(/\/el\/?$/);
  await expect(page.locator('h1').first()).toContainText('Ενσυνειδητότητα');
  await nav.getByRole('button', { name: 'Ημερολόγιο' }).click();
  await expect(page).toHaveURL(/\/el\/journal$/);
  await expect(page.locator('h1').first()).toBeVisible();
  const seen = await page.evaluate(() => {
    const w = window as unknown as { __urls: string[]; __barGone: boolean };
    return { urls: w.__urls, barGone: w.__barGone };
  });
  expect(seen.urls.filter(u => u.includes('dashboard')), 'no stop at /dashboard on the way home').toEqual([]);
  expect(seen.barGone, 'the bottom bar never blinked out').toBe(false);
});

test('while the app starts: the sky, not the text for search engines (under the site\'s security policy)', async ({ page, browser }) => {
  const csp = readFileSync('public/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)![1];
  const refused: string[] = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) refused.push(m.text()); });
  await page.route(/\/(el|en)$/, async (r) => {
    const res = await r.fetch();
    await r.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': csp } });
  });
  // The app's code held back for a moment, as on a slow start.
  let release!: () => void;
  const held = new Promise<void>((ok) => { release = ok; });
  await page.route(/\/assets\/index-[^/]*\.js$/, async (r) => { await held; await r.continue(); });
  await page.goto('/el', { waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveClass(/js-boot/);
  const text = page.locator('[data-prerendered]');
  await expect(text).toHaveCSS('visibility', 'hidden');
  await expect(text).toHaveCSS('opacity', '0');
  release();
  await expect(page.locator('#main-content h1').first()).toBeVisible();
  expect(refused).toEqual([]);

  // Without scripts the text is there, as search engines read it.
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const plain = await ctx.newPage();
  await plain.goto(page.url().replace(/\/el.*$/, '/en'));
  await expect(plain.locator('[data-prerendered] h1')).toBeVisible();
  await ctx.close();
});
