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
