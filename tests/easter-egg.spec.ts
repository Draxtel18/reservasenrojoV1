import { test, expect, type Page } from '@playwright/test';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';

type Particle = { name: string; duration: string; playState: string };

// In dev, Next injects the CSS module after hydration, so the first paint can
// briefly report `animation-name: none`. Poll instead of reading once.
const readParticles = (page: Page) => page
  .locator('[data-rose], [data-heart], [data-snoopy]')
  .evaluateAll(elements => elements.map(element => {
    const style = getComputedStyle(element);
    return { name: style.animationName, duration: style.animationDuration, playState: style.animationPlayState };
  }));

const allMoving = (particles: Particle[]) => particles.length > 16 && particles.every(particle =>
  particle.name !== 'none' && particle.duration !== '0s' && particle.playState === 'running');

test('the hidden abi page greets her with roses, hearts and her portrait', async ({ page }) => {
  const response = await page.goto('/equipo/abi');
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('abisita');
  await expect(page.getByText('esta pagina solo esta disponible para mi papita, la mas linda de todo todito el universo')).toBeVisible();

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
  expect(await field.locator('[data-snoopy]').count()).toBeGreaterThan(2);

  await expect.poll(async () => (await readParticles(page)).every(particle => particle.name !== 'none')).toBe(true);
});

test('the decorations keep moving even when the system asks for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/equipo/abi');
  await expect.poll(async () => allMoving(await readParticles(page))).toBe(true);
});

test('a personal snoopy file replaces the drawn dogs', async ({ page }) => {
  const file = path.join(process.cwd(), 'public', 'media', 'snoopy.svg');
  // The owner may keep a real drawing there; restore it after the probe.
  const original = existsSync(file) ? readFileSync(file) : null;
  writeFileSync(file, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#f2f2f2"/></svg>');
  try {
    await page.goto('/equipo/abi');
    const images = page.locator('[data-snoopy] img');
    await expect(images).toHaveCount(6);
    await expect(images.first()).toHaveAttribute('src', '/media/snoopy.svg');
    await expect(page.locator('[data-snoopy] svg')).toHaveCount(0);
  } finally {
    if (original) writeFileSync(file, original);
    else if (existsSync(file)) unlinkSync(file);
  }

  await page.goto('/equipo/abi');
  if (original) {
    await expect(page.locator('[data-snoopy] img')).toHaveCount(6);
  } else {
    await expect(page.locator('[data-snoopy] svg')).toHaveCount(6);
  }
});

test('the soundtrack plays audio with the video surface hidden', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: '<html>fixture</html>' }));
  // The player API reports playback; block it so the manual path is exercised.
  await page.route('https://www.youtube.com/**', route => route.abort());

  await page.goto('/equipo/abi');

  const frame = page.locator('[data-player] iframe');
  await expect(frame).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/kAsrbCLGPGk\?/);
  const params = new URL((await frame.getAttribute('src'))!).searchParams;
  expect(params.get('autoplay')).toBe('1');
  expect(params.get('loop')).toBe('1');
  expect(params.get('playlist')).toBe('kAsrbCLGPGk');
  expect(params.get('enablejsapi')).toBe('1');
  expect(params.get('origin')).toBe('http://127.0.0.1:3000');

  // Only audio: the player keeps a real size for YouTube but its surface never shows.
  const hidden = await frame.evaluate(element => {
    const style = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    return { opacity: style.opacity, width: Math.round(box.width), height: Math.round(box.height) };
  });
  expect(hidden.opacity).toBe('0');
  expect(hidden.width).toBeGreaterThanOrEqual(200);
  expect(hidden.height).toBeGreaterThanOrEqual(110);

  await expect(page.getByText('Mi Deseo (en vivo) · Ca7riel & Paco Amoroso')).toBeVisible();
  await expect(page.getByRole('link', { name: /Original/ }))
    .toHaveAttribute('href', 'https://www.youtube.com/watch?v=FlO-W844Lc4');

  // If the browser blocks the sound, one tap re-embeds the player inside the gesture.
  const start = page.getByRole('button', { name: 'Reproducir Mi Deseo (en vivo)' });
  await expect(start).toBeVisible();
  await start.click();
  await expect(page.locator('[data-player] iframe')).toHaveAttribute('src', /autoplay=1/);

  // The card steps aside while the footer is on screen, so it never covers it.
  const card = page.locator('[data-player]');
  await expect(card).toHaveAttribute('data-tucked', 'false');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(card).toHaveAttribute('data-tucked', 'true');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(card).toHaveAttribute('data-tucked', 'false');
  await expect(card).toHaveCSS('opacity', '1');

  await page.getByRole('button', { name: 'Quitar el soundtrack' }).click();
  await expect(page.locator('[data-player]')).toHaveCount(0);
  await expect(page.locator('iframe')).toHaveCount(0);
});

test('the soundtrack button pauses and resumes the audio', async ({ page }) => {
  // A stub player keeps this test off the network and drives the state machine.
  await page.addInitScript(() => {
    class FakePlayer {
      events: { onReady(event: unknown): void; onStateChange(event: { data: number }): void };
      constructor(_element: unknown, options: { events: FakePlayer['events'] }) {
        this.events = options.events;
        setTimeout(() => this.events.onReady({ target: this }), 30);
      }
      playVideo() { this.events.onStateChange({ data: 1 }); }
      pauseVideo() { this.events.onStateChange({ data: 2 }); }
      destroy() { /* noop */ }
    }
    (window as unknown as { YT: unknown }).YT = { Player: FakePlayer };
  });

  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: '<html>fixture</html>' }));
  await page.goto('/equipo/abi');

  const card = page.locator('[data-player]');
  await expect(card.getByRole('button', { name: 'Pausar Mi Deseo (en vivo)' })).toBeVisible();
  await expect(card.getByText('Sonando')).toBeVisible();

  await card.getByRole('button', { name: 'Pausar Mi Deseo (en vivo)' }).click();
  await expect(card.getByRole('button', { name: 'Reproducir Mi Deseo (en vivo)' })).toBeVisible();
  await expect(card.getByText('Tocar Mi Deseo')).toBeVisible();

  await card.getByRole('button', { name: 'Reproducir Mi Deseo (en vivo)' }).click();
  await expect(card.getByRole('button', { name: 'Pausar Mi Deseo (en vivo)' })).toBeVisible();
  await expect(card.getByText('Sonando')).toBeVisible();
});

test('the easter egg stays unlisted in the team section', async ({ page }) => {
  await page.goto('/equipo');
  await expect(page.locator('a[href*="/equipo/"]')).toHaveCount(0);

  await page.goto('/equipo/abi');
  const back = page.getByRole('link', { name: /Volver al equipo/i });
  // The link fades in on entry; wait for the entrance to settle before clicking.
  await expect(back).toHaveCSS('opacity', '1');
  await back.click();
  await expect(page).toHaveURL(/\/equipo$/);
});
