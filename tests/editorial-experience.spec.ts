import { test, expect } from '@playwright/test';

// Structure only. The exact copy and the entry counts belong to the editorial
// data, so asserting them turns every real-data change into a red build.
test('the written report renders the real article instead of demo text', async ({ page }) => {
  await page.goto('/lectura');
  await expect(page.locator('#lectura')).toBeVisible();
  // One index link and one anchored part per real section of the report.
  await expect(page.locator('.article-index a')).toHaveCount(4);
  await expect(page.locator('.article-part')).toHaveCount(4);
  await expect(page.locator('#lectura')).toContainText('bancos de sangre');
  // The interview belongs to the podcast, never to the written report.
  await expect(page.locator('#lectura')).not.toContainText('Waldi');
  await expect(page.locator('body')).not.toContainText('Lorem Ipsum');

  await page.goto('/cronologia');
  await expect(page.locator('.demo-timeline-item').first()).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Lorem Ipsum');
});

test('the report index stays pinned while the article scrolls, and releases on mobile', async ({ page }) => {
  await page.goto('/lectura');
  const index = page.locator('.article-grid aside');
  const viewport = page.viewportSize()!;

  // Deep enough that the article, not the opening, owns the screen.
  await page.evaluate(() => window.scrollTo(0, 1400));
  await expect.poll(() => index.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(110);
  await expect.poll(() => index.evaluate(element => element.getBoundingClientRect().bottom < window.innerHeight)).toBe(true);

  await page.evaluate(height => window.scrollTo(0, height * 3), viewport.height);
  await expect.poll(() => index.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(110);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 1400));
  await expect.poll(() => index.evaluate(element => getComputedStyle(element).position)).toBe('static');
  await expect.poll(() => index.evaluate(element => element.getBoundingClientRect().top < 0)).toBe(true);
});
