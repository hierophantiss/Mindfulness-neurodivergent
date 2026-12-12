import { test, expect, type Page } from '@playwright/test';
import { asReturningVisitor } from './helpers';

// Under the book card on the home page: "Continue: <the last practice> · today →"
// and «What you have read». On a 390px phone the practice's name was cut to a
// few letters («Συνέχισε: Δέν… · σήμερα →»): it must always read whole.

/** Someone who is reading Chapter 1 and did one practice today. */
async function seed(page: Page, itemId: string, easyRead = false) {
  await asReturningVisitor(page);
  await page.addInitScript(([id, easy]) => {
    const now = new Date().toISOString();
    localStorage.setItem('mindful_companion_v5', JSON.stringify({
      chapterProgress: { 1: { scrollPct: 0.3, page: 2, timeSpent: 0, lastVisit: now, completed: false, visits: 1 } },
      programProgress: { week: 0, day: 0, lastVisit: null }, lastChapter: 1, chapterScheme: 2, fabPos: null,
    }));
    localStorage.setItem('neurodivergent_mindfulness_detailed_activity_logs', JSON.stringify([
      { id: 'seed', timestamp: now, category: 'breath', itemId: id, completed: true },
    ]));
    if (easy) localStorage.setItem('n_mindfulness_easy_read', 'true');
  }, [itemId, easyRead] as const);
}

const CASES = [
  { lang: 'el', id: 'tai-chi-tree', title: 'Δέντρο', when: 'σήμερα', read: 'Τι έχεις διαβάσει' },
  { lang: 'el', id: 'cyclic-sigh', title: 'Διπλή Εισπνοή · Κυκλικός Αναστεναγμός', when: 'σήμερα', read: 'Τι έχεις διαβάσει' },
  { lang: 'el', id: 'qigong-lifting-sky', title: 'Σηκώνοντας τον Ουρανό (Qigong)', when: 'σήμερα', read: 'Τι έχεις διαβάσει' },
  { lang: 'en', id: 'cyclic-sigh', title: 'Double Inhale · Cyclic Sighing', when: 'today', read: 'What you have read' },
  { lang: 'en', id: 'nadi-shodhana', title: 'Alternate Nostril Breathing (Nadi Shodhana)', when: 'today', read: 'What you have read' },
];

for (const easyRead of [false, true]) {
  for (const c of CASES) {
    test(`under the book, «${c.title}» reads whole (${c.lang}${easyRead ? ', easy reading' : ''})`, async ({ page }, info) => {
      // The phone of the report: 390px wide.
      if (info.project.name === 'phone') await page.setViewportSize({ width: 390, height: 844 });
      await seed(page, c.id, easyRead);
      await page.goto(`/${c.lang}`, { waitUntil: 'networkidle' });

      const row = page.getByTestId('home-under-book');
      const title = row.getByTestId('home-last-practice-title');
      await expect(title).toHaveText(c.title);
      await expect(row).toContainText(c.when);
      const read = row.getByRole('button', { name: c.read });
      await expect(read).toBeVisible();

      // Nothing between the name and the row cuts it: every box on the way
      // that hides what overflows shows all of its content.
      const clipped = await title.evaluate((node) => {
        const out: string[] = [];
        for (let el: HTMLElement | null = node as HTMLElement; el && !el.dataset.testid?.startsWith('home-under-book'); el = el.parentElement) {
          const s = getComputedStyle(el);
          if (s.overflowX === 'visible' && s.overflowY === 'visible' && s.textOverflow !== 'ellipsis') continue;
          if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
            out.push(`<${el.tagName.toLowerCase()} class="${el.className}"> ${el.scrollWidth}×${el.scrollHeight} in ${el.clientWidth}×${el.clientHeight}`);
          }
        }
        return out;
      });
      expect(clipped, 'the practice name is not cut').toEqual([]);

      // The name and «What you have read» do not sit on top of each other, and both stay on screen.
      const t = await title.evaluate((n) => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
      const b = await read.boundingBox();
      const vw = page.viewportSize()!.width;
      expect(b).not.toBeNull();
      expect(t.x + t.w).toBeLessThanOrEqual(vw);
      expect(b!.x + b!.width).toBeLessThanOrEqual(vw);
      const overlap = t.x < b!.x + b!.width && t.x + t.w > b!.x && t.y < b!.y + b!.height && t.y + t.h > b!.y;
      expect(overlap, 'the name and «What you have read» overlap').toBe(false);
    });
  }
}

// A gentle return (lib/revisit.ts): the practice of a chapter read some days
// ago comes back in the place of "Continue" — one line, never two — and
// someone new sees the home page as before.

const REVISIT = {
  el: { name: 'Από παλιό κεφάλαιο: Αίσθηση Γείωσης (Κεφ. 1) · 5 λεπτά', read: 'Τι έχεις διαβάσει' },
  en: { name: 'From an earlier chapter: Sense of Grounding (Ch. 1) · 5 min', read: 'What you have read' },
} as const;

/** Someone who finished Chapter 1 ten days ago (and, if asked, practised something today). */
async function seedFinished(page: Page, practisedToday?: string) {
  await asReturningVisitor(page);
  await page.addInitScript((id) => {
    const tenDaysAgo = new Date(Date.now() - 10 * 86400000).toISOString();
    localStorage.setItem('awareness_progress', JSON.stringify({ completedLessons: [], completedChapters: ['1'], chapterScheme: 2 }));
    localStorage.setItem('mindful_companion_v5', JSON.stringify({
      chapterProgress: { 1: { scrollPct: 1, page: 0, timeSpent: 0, lastVisit: tenDaysAgo, completed: true, visits: 2 } },
      programProgress: { week: 0, day: 0, lastVisit: null }, lastChapter: 1, chapterScheme: 2, fabPos: null,
    }));
    if (id) localStorage.setItem('neurodivergent_mindfulness_detailed_activity_logs', JSON.stringify([
      { id: 'seed', timestamp: new Date().toISOString(), category: 'breath', itemId: id, completed: true },
    ]));
  }, practisedToday ?? '');
}

for (const lang of ['el', 'en'] as const) {
  test(`/${lang}: a chapter finished 10 days ago brings its practice back, under the book`, async ({ page }, info) => {
    if (info.project.name === 'phone') await page.setViewportSize({ width: 390, height: 844 });
    await seedFinished(page);
    await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
    const row = page.getByTestId('home-under-book');
    const link = row.getByRole('link', { name: REVISIT[lang].name });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', `/${lang}/practice/body/grounding-scan`);
    await expect(row.getByRole('button', { name: REVISIT[lang].read })).toBeVisible();
    // One suggestion in that place, not two.
    await expect(row.getByTestId('home-last-practice-title')).toHaveCount(0);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/practice/body/grounding-scan$`));
    await expect(page.locator('h1').first()).toHaveText(lang === 'el' ? 'Αίσθηση Γείωσης' : 'Sense of Grounding');
  });
}

test('with a practice to continue, the two take turns by day, never both', async ({ page }) => {
  // The fake clock first, so the seed's "ten days ago" counts from 7 December
  // and not from the day the test runs.
  await page.clock.setFixedTime(new Date('2026-12-07T10:00:00+02:00'));
  await seedFinished(page, 'cyclic-sigh');
  const row = page.getByTestId('home-under-book');
  // 7 December: the return's day.
  await page.goto('/en', { waitUntil: 'networkidle' });
  await expect(row.getByTestId('home-revisit')).toBeVisible();
  await expect(row.getByTestId('home-last-practice-title')).toHaveCount(0);
  // 8 December: "Continue" as before.
  await page.clock.setFixedTime(new Date('2026-12-08T10:00:00+02:00'));
  await page.reload({ waitUntil: 'networkidle' });
  await expect(row.getByTestId('home-last-practice-title')).toHaveText('Double Inhale · Cyclic Sighing');
  await expect(row.getByTestId('home-revisit')).toHaveCount(0);
});

for (const lang of ['el', 'en'] as const) {
  test(`/${lang}: someone new sees the home page as before (no return line)`, async ({ page }) => {
    await asReturningVisitor(page);
    await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
    await expect(page.locator('#home-learn-title')).toBeVisible();
    await expect(page.getByTestId('home-revisit')).toHaveCount(0);
    await expect(page.getByTestId('home-under-book')).toHaveCount(0);
    await expect(page.getByText(lang === 'el' ? 'Από παλιό κεφάλαιο' : 'From an earlier chapter')).toHaveCount(0);
  });

  test(`/${lang}: a chapter read this week does not come back yet`, async ({ page }) => {
    await seed(page, 'cyclic-sigh');
    await page.addInitScript(() => {
      localStorage.setItem('awareness_progress', JSON.stringify({ completedLessons: [], completedChapters: ['1'], chapterScheme: 2 }));
    });
    await page.goto(`/${lang}`, { waitUntil: 'networkidle' });
    await expect(page.getByTestId('home-under-book').getByTestId('home-last-practice-title')).toBeVisible();
    await expect(page.getByTestId('home-revisit')).toHaveCount(0);
  });
}
