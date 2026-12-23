import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { asReturningVisitor } from './helpers';

// Chapter 1's film (src/lib/film.ts). The films themselves are not in the
// repository: here a still picture stands for them, and what is checked is
// when they are asked for, and that the drawn animation takes their place.
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

async function open(page: Page, lang = 'el') {
  const asked: string[] = [];
  await page.route(/\/audio\/film-/, r => {
    asked.push(new URL(r.request().url()).pathname);
    return r.request().url().includes('.webp') ? r.fulfill({ contentType: 'image/png', body: PIXEL }) : r.fulfill({ status: 404 });
  });
  await page.goto(`/${lang}/chapters/1?p=3`, { waitUntil: 'networkidle' });
  const anim = page.getByRole('group', { name: lang === 'el' ? 'Βαρύτητα και σκέψεις' : 'Gravity and thoughts' });
  await anim.scrollIntoViewIfNeeded();
  return { anim, asked };
}

test.beforeEach(async ({ page }) => asReturningVisitor(page));

for (const lang of ['el', 'en']) {
  test(`${lang}: only a still picture before "Begin", the voice off, and no accessibility problems`, async ({ page }) => {
    const { anim, asked } = await open(page, lang);
    await expect(page.locator('[data-film="gravity"]')).toBeVisible();
    await expect(anim.getByRole('button', { name: lang === 'el' ? /^Ξεκίνα · 1 λεπτό · \d+ MB$/ : /^Begin · 1 minute · \d+ MB$/ })).toBeVisible();
    await expect(anim.getByRole('button', { name: lang === 'el' ? 'Με φωνή' : 'With voice' })).toHaveAttribute('aria-pressed', 'false');
    expect(asked.length).toBeGreaterThan(0);
    expect(asked.every(p => p.endsWith('.webp') && p.includes(`-${lang}-`))).toBe(true);
    expect(await page.locator('[data-film] video').evaluate((v: HTMLVideoElement) => v.muted && !v.src)).toBe(true);
    const r = await new AxeBuilder({ page: page as never }).include('[data-film]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(r.violations.map(v => v.id)).toEqual([]);
  });
}

test('a film that does not load gives its place to the drawn animation', async ({ page }) => {
  const { anim, asked } = await open(page);
  await anim.getByRole('button', { name: /^Ξεκίνα · 1 λεπτό/ }).click();
  await expect(page.locator('[data-film]')).toHaveCount(0);
  await expect(anim.getByRole('button', { name: /Ξεκίνα/ })).toBeVisible();
  expect(asked.some(p => p.endsWith('.mp4'))).toBe(true);
});

test('with less motion, the drawn animation, and nothing of the film is asked for', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('n_mindfulness_reduce_motion', 'true'));
  const { anim, asked } = await open(page);
  await expect(anim.getByRole('button', { name: /Ξεκίνα/ })).toBeVisible();
  await expect(page.locator('[data-film]')).toHaveCount(0);
  expect(asked).toEqual([]);
});
