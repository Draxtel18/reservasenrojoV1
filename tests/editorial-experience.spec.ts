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

test('the podcast cover stays pinned while the episode list scrolls, and releases on mobile', async ({ page }) => {
  await page.goto('/podcast');
  const cover = page.locator('.podcast-art');
  // The custom players hydrate after load and grow the row by their full control panel, so the
  // geometry is only trustworthy once every episode has mounted one. Derived from the list, never
  // hard-coded: the cover geometry must survive the collection growing.
  const episodes = await page.locator('.episode-list > li').count();
  await expect(page.locator('[aria-label="Reproductor de audio"]')).toHaveCount(episodes);
  // The reveal transition translates the page a few pixels, so nothing is measured until the
  // section's rect stops moving.
  const rowTop = () => page.evaluate(() => document.querySelector('.podcast-art')!.closest('section')!.getBoundingClientRect().top);
  const settle = () => expect.poll(async () => { const before = await rowTop(); await page.waitForTimeout(150); return Math.abs((await rowTop()) - before) < 0.5; }, { timeout: 10000 }).toBe(true);
  // The pinned window runs from the moment the cover reaches the header offset until the sticky
  // constraint, the row's content-box bottom, is crossed. The section's own padding is not travel.
  const pinWindow = () => page.evaluate(() => {
    const art = document.querySelector('.podcast-art') as HTMLElement;
    const row = art.closest('section') as HTMLElement;
    const styles = getComputedStyle(row);
    const paddingTop = parseFloat(styles.paddingTop);
    const start = row.getBoundingClientRect().top + window.scrollY + paddingTop - 110;
    const travel = row.clientHeight - paddingTop - parseFloat(styles.paddingBottom) - art.getBoundingClientRect().height;
    return { start, end: start + travel };
  });

  await settle();
  const pin = await pinWindow();
  await page.evaluate(top => window.scrollTo(0, top), Math.round(pin.start) + 120);
  await expect.poll(() => cover.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(110);
  await page.evaluate(top => window.scrollTo(0, top), Math.round(pin.end) - 40);
  await expect.poll(() => cover.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(110);
  // A pinned cover never outgrows the window it is pinned to.
  await expect.poll(() => cover.evaluate(element => element.getBoundingClientRect().bottom <= window.innerHeight)).toBe(true);
  // Past the row's content it releases, so it never pins over the chapter navigation.
  await page.evaluate(top => window.scrollTo(0, top), Math.round(pin.end) + 200);
  await expect.poll(() => cover.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBeLessThan(110);

  // A short window is a laptop at 100% zoom, where the old height gate turned the pin off.
  await page.setViewportSize({ width: 1366, height: 620 });
  await settle();
  const short = await pinWindow();
  await page.evaluate(top => window.scrollTo(0, top), Math.round(short.start) + 120);
  await expect.poll(() => cover.evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(110);
  await expect.poll(() => cover.evaluate(element => element.getBoundingClientRect().bottom <= window.innerHeight)).toBe(true);
  // The cap crops the photo by covering the pinned box, not by hiding its bottom edge.
  await expect.poll(() => cover.evaluate(element => {
    const image = element.querySelector('img')!.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    return Math.abs(image.height - box.height) < 1 && Math.abs(image.width - box.width) < 1;
  })).toBe(true);
  // The cap crops the image, never the caption that sits over it.
  await expect.poll(() => cover.evaluate(element => element.querySelector('span')!.getBoundingClientRect().bottom <= window.innerHeight)).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await expect.poll(() => cover.evaluate(element => getComputedStyle(element).position)).not.toBe('sticky');
  await expect.poll(() => cover.evaluate(element => element.getBoundingClientRect().top < 0)).toBe(true);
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
