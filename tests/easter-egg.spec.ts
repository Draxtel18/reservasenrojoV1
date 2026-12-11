import { test, expect } from '@playwright/test';

test('the hidden alicia page greets her with roses, hearts and her portrait', async ({ page }) => {
  const response = await page.goto('/equipo/alicia');
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('Alicia');

  const portrait = page.getByRole('img', { name: 'Retrato de Alicia Maldonado' });
  await expect(portrait).toBeVisible();
  const source = new URL((await portrait.getAttribute('src'))!, page.url());
  expect(source.searchParams.get('url') || source.pathname).toMatch(/\/media\/equipo\/alicia-maldonado\.webp$/);

  const centered = await portrait.evaluate(element => {
    const box = element.getBoundingClientRect();
    return Math.abs((box.left + box.right) / 2 - window.innerWidth / 2);
  });
  expect(centered).toBeLessThan(4);

  const field = page.locator('[data-garden]');
  await expect(field).toHaveAttribute('aria-hidden', 'true');
  expect(await field.locator('[data-rose]').count()).toBeGreaterThan(8);
  expect(await field.locator('[data-heart]').count()).toBeGreaterThan(8);

  const animated = await page.locator('[data-rose]').first().evaluate(element => {
    const style = getComputedStyle(element);
    return { name: style.animationName, duration: style.animationDuration };
  });
  expect(animated.name).toContain('petalFall');
  expect(animated.duration).not.toBe('0s');
});

test('the easter egg stays unlisted in the team section', async ({ page }) => {
  await page.goto('/equipo');
  await expect(page.locator('a[href="/equipo/alicia"]')).toHaveCount(0);
  await expect(page.locator('a[href*="/equipo/"]')).toHaveCount(0);

  await page.goto('/equipo/alicia');
  await page.getByRole('link', { name: /Volver al equipo/i }).click();
  await expect(page).toHaveURL(/\/equipo$/);
});
