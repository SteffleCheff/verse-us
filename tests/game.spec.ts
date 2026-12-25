import { expect, test, type Page } from '@playwright/test';

const screen = (page: Page) =>
  page.evaluate(() => (window as unknown as { verseUs?: { scene: { getScenes(active: boolean): { scene: { key: string } }[] } } }).verseUs?.scene.getScenes(true)[0]?.scene.key);
const press = async (page: Page, key: string) => {
  await page.keyboard.down(key);
  await page.waitForTimeout(60);
  await page.keyboard.up(key);
};
/** Presses A until another screen appears. */
const pressUntil = async (page: Page, wanted: string, key = 'Space') =>
  expect(async () => {
    if ((await screen(page)) !== wanted) await press(page, key);
    expect(await screen(page)).toBe(wanted);
  }).toPass({ intervals: [500], timeout: 60_000 });

test.beforeEach(({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  page.on('request', (request) => {
    // Pictures inside the page (data: and blob:) have no host.
    if (request.url().startsWith('http')) expect(new URL(request.url()).hostname).toBe('localhost');
  });
});

test('from the title through Ruth and back to the stories, with stick and two buttons', async ({ page }) => {
  await page.goto('/?bot=10');
  await expect(page).toHaveTitle('Verse Us');
  await expect.poll(() => screen(page)).toBe('Title');
  await pressUntil(page, 'Groups');
  await pressUntil(page, 'Stories');
  await pressUntil(page, 'Play');
  await pressUntil(page, 'Result');
  await pressUntil(page, 'Scores');
  await pressUntil(page, 'Stories');
});

test('the language choice is kept', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => screen(page)).toBe('Title');
  await pressUntil(page, 'Language', 'KeyX');
  await page.waitForTimeout(400);
  await press(page, 'ArrowRight');
  await page.waitForTimeout(500);
  await pressUntil(page, 'Title');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('verse-us') ?? '{}').language)).toBe('en');
});
