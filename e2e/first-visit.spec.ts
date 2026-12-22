import { test, expect, type Page, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { asReturningVisitor } from './helpers';

// The first visit (UX review of 7/12/2026): the home page's "First time here"
// card in the page's flow, the cat's one line under each place's title, the
// tour's first stop framing the check-in, and the floating cat never on top of
// something you can press.

const T = {
  el: {
    label: 'Πρώτη φορά εδώ', close: 'Όχι τώρα', small: /Κάτι μικρό, τώρα/, book: /Να μάθω τη μέθοδο/, tour: /Να δω πού είναι τι/,
    foot: 'Δωρεάν, χωρίς λογαριασμό. Ό,τι γράφεις μένει στη συσκευή σου.', steps: 'Τα πρώτα τέσσερα βήματα', stepsClose: 'Κλείσε τα πρώτα βήματα', over: 'Γνώρισες και τους τέσσερις άξονες', method: /Μία μέθοδος, τέσσερις άξονες/, start: /^Ξεκίνα ·/, end: 'Τέλος', ok: 'Εντάξει, κατάλαβα', tourName: 'Ξενάγηση στην αρχική',
    feelings: ['Ένταση', 'Ηρεμία', 'Μούδιασμα', 'Δεν ξέρω'], cat: 'Συνοδός: τι κάνω τώρα;',
    notes: {
      chapters: 'Ξεκίνα από το Κεφάλαιο 1, το Σώμα. Οι Κάρτες και η Κουνελότρυπα είναι για αργότερα.',
      rabbithole: 'Όπως στην Αλίκη: κείμενα για όταν θες να πας πιο βαθιά. Δεν χρειάζονται για να ξεκινήσεις.',
      sanctuary: 'Ήχοι για να ξεκουραστείς. Πάτα ▶ και άφησέ τον να παίζει.',
      practice: 'Εδώ κάνεις πράξη τη μέθοδο. Διάλεξε τι θέλεις να κάνεις, ή πες πώς νιώθεις και θα σου πω τι ταιριάζει τώρα.',
    },
  },
  en: {
    label: 'First time here', close: 'Not now', small: /Something small, now/, book: /Learn the method/, tour: /See where things are/,
    foot: 'Free, with no account. What you write stays on your device.', steps: 'The first four steps', stepsClose: 'Close the first steps', over: 'You have met all four axes', method: /One method, four axes/, start: /^Start ·/, end: 'Done', ok: 'OK, got it', tourName: 'A tour of the home page',
    feelings: ['Tension', 'Calm', 'Numbness', 'Not sure'], cat: 'Companion: what now?',
    notes: {
      chapters: 'Start with Chapter 1, the Body. The Cards and the Rabbit Hole are for later.',
      rabbithole: 'As in Alice: writing for when you want to go deeper. You don\'t need it to begin.',
      sanctuary: 'Sounds to rest with. Press ▶ and let it play.',
      practice: 'Here you put the method into practice. Choose what you want to do, or say how you feel and I\'ll say what fits now.',
    },
  },
} as const;

const axe = async (page: Page, selector: string) => {
  const r = await new AxeBuilder({ page: page as never }).include(selector).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
};

type Box = { x: number; y: number; width: number; height: number };
const overlap = (a: Box, b: Box) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
const contains = (outer: Box, inner: Box) => inner.x >= outer.x - 0.5 && inner.y >= outer.y - 0.5
  && inner.x + inner.width <= outer.x + outer.width + 0.5 && inner.y + inner.height <= outer.y + outer.height + 0.5;

/** The tour's lit frame (the box with the page dimmed around it). */
const tourFrame = (page: Page) => page.locator('[role="dialog"] [style*="9999px"]');

async function stopOneFramesTheCheckin(page: Page, feelings: readonly string[]) {
  const frame = tourFrame(page);
  await expect(frame).toBeVisible();
  // The frame is measured once the page is at rest: give the check (and the frame's own move) time.
  await page.waitForTimeout(900);
  const f = (await frame.boundingBox())!;
  const section = page.locator('[aria-labelledby="home-checkin-title"]');
  for (const name of feelings) {
    const b = (await section.getByRole('button', { name, exact: true }).boundingBox())!;
    expect(contains(f, b), `the lit frame holds «${name}»`).toBe(true);
  }
}

for (const lang of ['el', 'en'] as const) {
  const t = T[lang];

  test.describe(`someone new (${lang})`, () => {
    test('sees the "First time here" card on the home page, alone: no floating cat, no line', async ({ page }) => {
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      const card = page.getByTestId('home-welcome');
      await expect(card).toBeVisible();
      await expect(card.getByText(t.label, { exact: true })).toBeVisible();
      await expect(card.getByRole('heading', { level: 2 })).toHaveText(lang === 'el' ? 'Από πού θες να ξεκινήσεις;' : 'Where would you like to start?');
      await expect(card.getByText(t.foot)).toBeVisible();
      // The method is said once: the line under the greeting waits for the card to go.
      await expect(page.getByRole('link', { name: t.method })).toHaveCount(0);
      // In the flow, after the greeting and before "How do you feel right now?".
      const cardBox = (await card.boundingBox())!;
      const feel = (await page.locator('#home-checkin-title').boundingBox())!;
      expect(cardBox.y + cardBox.height).toBeLessThanOrEqual(feel.y);
      // Every way is a real control, at least 44px high.
      for (const name of [t.small, t.book, t.tour]) {
        const way = card.getByRole(name === t.tour ? 'button' : 'link', { name });
        expect((await way.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      await page.waitForTimeout(1500);
      await expect(page.getByRole('button', { name: t.cat })).toHaveCount(0);
      await expect(page.getByTestId('place-note')).toHaveCount(0);
      await axe(page, '[data-testid="home-welcome"]');
    });

    test('"Something small, now" opens the 20-second gravity practice; coming back without doing it, the card is still there', async ({ page }) => {
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await page.getByTestId('home-welcome').getByRole('link', { name: t.small }).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/practice/body/gravity-sink`));
      await page.goBack();
      await expect(page.getByTestId('home-welcome')).toBeVisible();
    });

    test('the first four steps: each practice leads to the next, the home page lights them, and after the fourth they are over', async ({ page }) => {
      test.setTimeout(90_000);
      // (The clock is held, so each page is opened by its address: the taps are checked by their links.)
      await page.clock.install();
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await page.getByTestId('home-welcome').getByRole('link', { name: t.small }).click();
      await page.getByRole('button', { name: t.start }).click();
      await page.clock.runFor(22_000);
      const next = page.getByTestId('after-step').getByTestId('first-steps-next');
      await expect(next).toHaveAttribute('href', `/${lang}/practice/breath/breath-5-5?dose=rhythm-5-5`);
      await axe(page, '[data-testid="after-step"]');
      // After "Tension" what fits is the answer's own suggestion, not the next step.
      await page.getByRole('button', { name: t.feelings[0], exact: true }).click();
      await expect(next).toHaveCount(0);

      // The home page: one step lit, the next to tap, and the cat is back.
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      const steps = page.getByTestId('home-first-steps');
      await expect(steps.getByRole('heading', { level: 2 })).toHaveText(t.steps);
      await expect(steps.locator('[data-done="true"]')).toHaveCount(1);
      await expect(page.getByTestId('home-welcome')).toHaveCount(0);
      await axe(page, '[data-testid="home-first-steps"]');
      await expect(steps.getByTestId('first-steps-next')).toHaveAttribute('href', `/${lang}/practice/breath/breath-5-5?dose=rhythm-5-5`);
      await page.goto(`/${lang}/practice/breath/breath-5-5?dose=rhythm-5-5`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: lang === 'el' ? 'Ξεκίνα' : 'Start', exact: true }).click();
      for (let i = 0; i < 30 && !(await next.isVisible()); i++) await page.clock.runFor(3_000);
      await expect(next).toHaveAttribute('href', `/${lang}/practice/focus/triple-anchor`);
      await page.goto(`/${lang}/practice/focus/triple-anchor`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: t.start }).click();
      await page.clock.runFor(62_000);
      await expect(next).toHaveAttribute('href', `/${lang}/practice/space/far-gaze`);
      await page.goto(`/${lang}/practice/space/far-gaze`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: t.start }).click();
      await page.clock.runFor(62_000);
      await expect(page.getByTestId('after-step').getByRole('link')).toHaveCount(2);

      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await expect(steps.getByRole('heading', { level: 2 })).toHaveText(t.over);
      await expect(steps.locator('[data-done="true"]')).toHaveCount(4);
      await steps.getByRole('link').last().click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/program`));
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await expect(page.locator('#home-checkin-title')).toBeVisible();
      await expect(steps).toHaveCount(0);
    });

    test('"Learn the method" opens Chapter 1; after it the card is the first four steps, and its × ends them', async ({ page }) => {
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await page.getByTestId('home-welcome').getByRole('link', { name: t.book }).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/chapters/1`));
      // (Opened, not only passed by: the page keeps where you are after a moment.)
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect.poll(() => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('mindful_companion_v5') || '{}').chapterProgress || {}))).toContain('1');
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await expect(page.locator('#home-checkin-title')).toBeVisible();
      await expect(page.getByTestId('home-welcome')).toHaveCount(0);
      const steps = page.getByTestId('home-first-steps');
      await expect(steps.locator('[data-done="true"]')).toHaveCount(0);
      await expect(steps.getByTestId('first-steps-next')).toHaveAttribute('href', `/${lang}/practice/body/gravity-sink`);
      await steps.getByRole('button', { name: t.stepsClose }).click();
      await expect(steps).toHaveCount(0);
      await page.reload({ waitUntil: 'networkidle' });
      await expect(page.locator('#home-checkin-title')).toBeVisible();
      await expect(steps).toHaveCount(0);
    });

    test('"See where things are" starts the 4-stop tour; its first stop frames the four answers', async ({ page }) => {
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await page.getByTestId('home-welcome').getByRole('button', { name: t.tour }).click();
      const tour = page.getByRole('dialog', { name: t.tourName });
      await expect(tour.getByText('1 / 4')).toBeVisible();
      await expect(page.getByTestId('home-welcome')).toHaveCount(0);
      await stopOneFramesTheCheckin(page, t.feelings);
      // After the tour, the card is there again: from where to start.
      await tour.getByRole('button', { name: lang === 'el' ? 'Παράλειψη' : 'Skip' }).click();
      await expect(page.getByTestId('home-welcome')).toBeVisible();
    });

    test('× ("Not now") puts the card away for good, and the cat comes back', async ({ page }) => {
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await page.getByTestId('home-welcome').getByRole('button', { name: t.close }).click();
      await expect(page.getByTestId('home-welcome')).toHaveCount(0);
      await expect(page.locator('#home-checkin-title')).toBeFocused();
      await expect(page.getByRole('button', { name: t.cat })).toBeVisible();
      await page.reload({ waitUntil: 'networkidle' });
      await expect(page.locator('#home-checkin-title')).toBeVisible();
      await expect(page.getByTestId('home-welcome')).toHaveCount(0);
    });

    test('the one-line notes: once on the Book, the Rabbit Hole, the Sanctuary and Practice; × puts each away for good', async ({ page }) => {
      for (const place of ['chapters', 'rabbithole', 'sanctuary', 'practice'] as const) {
        await page.goto(`/${lang}/${place}`, { waitUntil: 'networkidle' });
        const note = page.getByTestId('place-note');
        await expect(note).toHaveText(t.notes[place]);
        // Under the page's title, in its flow.
        const title = (await page.locator('main h1').first().boundingBox())!;
        expect((await note.boundingBox())!.y).toBeGreaterThan(title.y + title.height - 1);
        await axe(page, '[data-testid="place-note"]');
        await note.getByRole('button', { name: t.ok }).click();
        await expect(note).toHaveCount(0);
        await page.reload({ waitUntil: 'networkidle' });
        await expect(page.locator('main h1').first()).toBeVisible();
        await expect(page.getByTestId('place-note')).toHaveCount(0);
      }
    });

    test('a note is said once: back on the page later, it is not there again', async ({ page }) => {
      await page.goto(`/${lang}/journal`, { waitUntil: 'networkidle' });
      await expect(page.getByTestId('place-note')).toBeVisible();
      await page.goto(`/${lang}/journal`, { waitUntil: 'networkidle' });
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(page.getByTestId('place-note')).toHaveCount(0);
    });

    test('"Quiet cat" turns the notes off, also the one showing', async ({ page }) => {
      await page.goto(`/${lang}/chapters`, { waitUntil: 'networkidle' });
      await expect(page.getByTestId('place-note')).toBeVisible();
      await page.getByRole('button', { name: t.cat }).click();
      await page.getByRole('switch', { name: lang === 'el' ? /Ήσυχη γάτα/ : /Quiet cat/ }).click();
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('place-note')).toHaveCount(0);
      await page.goto(`/${lang}/rabbithole`, { waitUntil: 'networkidle' });
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(page.getByTestId('place-note')).toHaveCount(0);
    });
  });

  test.describe(`someone who used the app before (${lang})`, () => {
    test('sees neither the card nor the notes', async ({ page }) => {
      // A device from before this version: a practice done, the welcome never put away.
      await page.addInitScript(() => {
        if (!localStorage.getItem('neurodivergent_mindfulness_detailed_activity_logs')) {
          localStorage.setItem('neurodivergent_mindfulness_detailed_activity_logs', JSON.stringify([{ id: '1', type: 'breath', timestamp: new Date().toISOString(), itemId: 'breath-5-5' }]));
        }
      });
      await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
      await expect(page.locator('#home-checkin-title')).toBeVisible();
      await expect(page.getByTestId('home-welcome')).toHaveCount(0);
      await expect(page.getByRole('button', { name: t.cat })).toBeVisible();
      await page.goto(`/${lang}/chapters`, { waitUntil: 'networkidle' });
      await expect(page.locator('main h1').first()).toBeVisible();
      await expect(page.getByTestId('place-note')).toHaveCount(0);
    });
  });

  test.describe(`Menu › Help (${lang})`, () => {
    test.beforeEach(async ({ page }) => asReturningVisitor(page));

    test('"Get to know the app" shows the card again on the home page, with the three welcome screens under it', async ({ page }) => {
      await page.goto(`/${lang}/chapters`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: lang === 'el' ? /^(Μενού|Περισσότερα)/ : /^(Menu|More Options)/ }).first().click();
      await page.getByRole('group', { name: lang === 'el' ? 'Βοήθεια' : 'Help' }).getByRole('button', { name: lang === 'el' ? 'Γνώρισε την εφαρμογή' : 'Get to know the app' }).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/?$`));
      const card = page.getByTestId('home-welcome');
      await expect(card).toBeVisible();
      await expect(card.getByRole('heading', { level: 2 })).toBeFocused();
      await card.getByRole('button', { name: lang === 'el' ? 'Η εφαρμογή σε 3 κάρτες' : 'The app in 3 cards' }).click();
      await expect(page.locator('#onboarding-title')).toBeVisible();
    });
  });
}

test.describe('the floating cat leaves what you can press in view', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test.beforeEach(async ({ page }) => asReturningVisitor(page));

  const catClear = async (page: Page, target: Locator, what: string) => {
    const cat = page.getByTestId('companion-cat');
    await expect(cat).toBeVisible();
    // The cat steps aside once the page is at rest (and looks again at 1.5s).
    await expect.poll(async () => overlap((await cat.boundingBox())!, (await target.boundingBox())!), { message: `the cat covers ${what}`, timeout: 6000 }).toBe(false);
  };

  test('not the «Τέσσερις τρόποι» chevron on the home page (390×844)', async ({ page }) => {
    await page.goto('/el', { waitUntil: 'networkidle' });
    const ways = page.getByRole('button', { name: /Τέσσερις τρόποι εξάσκησης/ });
    await catClear(page, ways.locator('svg').last(), 'the chevron');
  });

  test('not the Book\'s «Διάβασε» (390×844)', async ({ page }) => {
    await page.goto('/el/chapters', { waitUntil: 'networkidle' });
    await catClear(page, page.locator('main .card-start').first(), '«Διάβασε»');
  });

  test('scrolled anywhere on the Book, once at rest, it covers no «Διάβασε» and no arrow', async ({ page }) => {
    await page.goto('/el/chapters', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('companion-cat')).toBeVisible();
    await expect(page.locator('main .card-start').first()).toBeVisible();   // the chapters are there
    for (const y of [300, 700, 1100, 1500]) {
      await page.evaluate((top) => document.getElementById('main-content')!.scrollTo({ top, behavior: 'instant' }), y);
      // At rest, the cat steps aside within a moment. The cues in one look: every
      // «Διάβασε» and every small arrow inside a link (not the pictures).
      await expect.poll(() => page.evaluate(() => {
        const c = document.querySelector('[data-testid="companion-cat"]')!.getBoundingClientRect();
        const hit: string[] = [];
        document.querySelectorAll('main .card-start, main a svg').forEach(n => {
          const b = n.getBoundingClientRect();
          if (!b.width || !b.height) return;
          if (!n.classList.contains('card-start') && (b.width > 32 || b.height > 32)) return;
          if (c.left < b.right && c.right > b.left && c.top < b.bottom && c.bottom > b.top) hit.push(n.outerHTML.slice(0, 80));
        });
        return hit;
      }), { message: `scrolled to ${y}, the cat covers a cue`, timeout: 5000 }).toEqual([]);
      // …and stays clear (it does not come back over them).
      await page.waitForTimeout(600);
      expect(await page.evaluate(() => {
        const c = document.querySelector('[data-testid="companion-cat"]')!.getBoundingClientRect();
        return [...document.querySelectorAll('main .card-start')].some(n => { const b = n.getBoundingClientRect(); return c.left < b.right && c.right > b.left && c.top < b.bottom && c.bottom > b.top; });
      }), `scrolled to ${y}, the cat came back over «Διάβασε»`).toBe(false);
    }
  });
});

test('the tour from the cat: stop 1 frames the four answers (returning visitor)', async ({ page }) => {
  await asReturningVisitor(page);
  await page.goto('/el', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Συνοδός: τι κάνω τώρα;' }).click();
  await page.getByRole('button', { name: 'Δείξε μου την αρχική' }).click();
  await expect(page.getByRole('dialog', { name: 'Ξενάγηση στην αρχική' }).getByText('1 / 4')).toBeVisible();
  await stopOneFramesTheCheckin(page, T.el.feelings);
});
