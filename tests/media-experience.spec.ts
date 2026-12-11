import { test, expect, Page } from '@playwright/test';

const comicKey = 'reservas:progress:v1:comic-los-vampiros';
const audioKey = 'reservas:progress:v1:podcast-waldi-requena';
const secondAudioKey = 'reservas:progress:v1:podcast-alberto-mozo';
const thirdAudioKey = 'reservas:progress:v1:podcast-abogado-penal';
async function swipe(page: Page, dx: number, dy: number, touches = 1) {
  await page.locator('[data-comic-body]').evaluate((element, gesture) => {
    const points = Array.from({ length: gesture.touches }, (_, identifier) => new Touch({ identifier, target: element, clientX: 250, clientY: 200 }));
    element.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: points }));
    element.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [new Touch({ identifier: 0, target: element, clientX: 250 + gesture.dx, clientY: 200 + gesture.dy })] }));
  }, { dx, dy, touches });
}

test('mobile comic keeps controls visible, distinguishes gestures and resumes locally', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/comic');
  const trigger = page.getByRole('button', { name: 'Explorar cómic', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  const body = page.locator('[data-comic-body]');
  await expect(body).toBeVisible();
  await body.evaluate(element => { element.scrollTop = element.scrollHeight; });
  const active = dialog.locator('[data-thumb][aria-current="page"]');
  await expect(active).toHaveAttribute('aria-label', 'Ir a la página 1');
  for (const control of [
    dialog.getByRole('button', { name: 'Cerrar lector', exact: true }),
    dialog.getByRole('button', { name: 'Página anterior', exact: true }),
    dialog.getByRole('button', { name: 'Página siguiente', exact: true }),
    active,
  ]) {
    await expect.poll(async () => {
      const box = await control.boundingBox();
      return box !== null && box.y >= 0 && box.y + box.height <= 844;
    }).toBe(true);
  }
  await expect(dialog.getByRole('button', { name: 'Ver página completa', exact: true })).toBeHidden();
  await page.screenshot({ path: testInfo.outputPath('comic-mobile.png') });
  await swipe(page, -20, -120);
  await expect(dialog).toContainText('Página 1 de 10');
  await swipe(page, -120, 10, 2);
  await expect(dialog).toContainText('Página 1 de 10');
  await swipe(page, -120, 10);
  await expect(dialog).toContainText('Página 2 de 10');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.reload();
  await trigger.click();
  await expect(dialog).toContainText('Página 2 de 10');
  await dialog.getByRole('button', { name: 'Ir a la página 1', exact: true }).click();
  await expect(dialog).toContainText('Página 1 de 10');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toContainText('Página 3 de 10');
  await page.keyboard.press('End');
  await expect(dialog).toContainText('Página 10 de 10');
  await dialog.getByRole('button', { name: 'Cerrar cómic', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('comic balances the leftover space on tall screens without clipping short ones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/comic');
  await page.getByRole('button', { name: 'Explorar cómic', exact: true }).click();
  const stage = page.locator('[data-comic-body]');
  await expect(stage.locator('img').first()).toBeVisible();
  const gaps = await stage.evaluate(element => {
    const box = element.getBoundingClientRect();
    const image = element.querySelector('img')!.getBoundingClientRect();
    return { top: image.top - box.top, bottom: box.bottom - image.bottom };
  });
  expect(gaps.top).toBeGreaterThan(0);
  expect(Math.abs(gaps.top - gaps.bottom)).toBeLessThanOrEqual(2);
  await page.setViewportSize({ width: 360, height: 640 });
  const short = await stage.evaluate(element => {
    const box = element.getBoundingClientRect();
    const image = element.querySelector('img')!.getBoundingClientRect();
    return { top: Math.round(image.top - box.top), scrollable: element.scrollHeight - element.clientHeight };
  });
  expect(short.top).toBe(0);
  expect(short.scrollable).toBeGreaterThan(0);
});

test('comic clamps corrupt progress and survives blocked storage', async ({ page }) => {
  await page.goto('/comic');
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ position: 9999.9 })), comicKey);
  await page.getByRole('button', { name: 'Explorar cómic', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Página 10 de 10');
  await page.keyboard.press('Escape');
  await page.evaluate(key => localStorage.setItem(key, '{broken'), comicKey);
  await page.getByRole('button', { name: 'Explorar cómic', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Página 1 de 10');
  await page.keyboard.press('Escape');
  await page.evaluate(() => { Storage.prototype.getItem = () => { throw new Error('blocked'); }; Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
  await page.getByRole('button', { name: 'Explorar cómic', exact: true }).click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('dialog')).toContainText('Página 2 de 10');
});

// The real interview runs 3:49, so every duration assertion is bounded by its real length.
test('custom podcast controls use real audio events and resume without autoplay', async ({ page }, testInfo) => {
  await page.goto('/podcast');
  const audio = page.locator('audio').first();
  const player = page.locator('[aria-label="Reproductor de audio"]').first();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).duration)).toBeGreaterThan(200);
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).duration)).toBeLessThan(260);
  expect(await audio.evaluate(e => (e as HTMLAudioElement).paused)).toBe(true);
  await player.getByRole('button', { name: 'Reproducir audio', exact: true }).click();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).currentTime)).toBeGreaterThan(.1);
  await player.getByRole('button', { name: 'Pausar audio', exact: true }).click();
  expect(await audio.evaluate(e => (e as HTMLAudioElement).paused)).toBe(true);
  await player.getByLabel('Velocidad del audio').selectOption('1.5');
  expect(await audio.evaluate(e => (e as HTMLAudioElement).playbackRate)).toBe(1.5);
  await player.getByRole('slider', { name: 'Posición del audio', exact: true }).fill('30');
  await player.getByRole('button', { name: 'Avanzar 15 segundos', exact: true }).click();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).currentTime)).toBeCloseTo(45, 0);
  await player.getByRole('button', { name: 'Retroceder 15 segundos', exact: true }).click();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).currentTime), { timeout: 15000 }).toBeCloseTo(30, 0);
  await player.getByRole('button', { name: 'Silenciar audio', exact: true }).click();
  expect(await audio.evaluate(e => (e as HTMLAudioElement).muted)).toBe(true);
  await player.getByRole('slider', { name: 'Volumen del audio', exact: true }).fill('0.4');
  expect(await audio.evaluate(e => (e as HTMLAudioElement).volume)).toBe(.4);
  await page.reload();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).currentTime), { timeout: 15000 }).toBeCloseTo(30, 0);
  expect(await audio.evaluate(e => (e as HTMLAudioElement).paused)).toBe(true);
  await player.getByRole('button', { name: 'Volver al inicio del audio', exact: true }).click();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).currentTime)).toBe(0);
  await player.getByRole('button', { name: 'Retroceder 15 segundos', exact: true }).click();
  expect(await audio.evaluate(e => (e as HTMLAudioElement).currentTime)).toBe(0);
  await expect(page.getByRole('link', { name: /Descargar el audio/ }).first()).toHaveAttribute('href', '/audio/entrevista-waldi-requena.mp3');
  await player.screenshot({ path: testInfo.outputPath('podcast-controls.png') });
});

// Each episode ships with its own player, its own download and its own saved position.
test('podcast lists three episodes in order with independent playback progress', async ({ page }, testInfo) => {
  await page.goto('/podcast');
  const section = page.locator('#podcast');
  const episodes = section.locator('.episode-list > li');
  await expect(episodes).toHaveCount(3);
  await expect(section.locator('.status')).toHaveText('Entrevistas · 3 episodios');
  const metas = section.locator('.episode-meta');
  await expect(metas).toHaveCount(3);
  await expect(metas.nth(0)).toHaveText('Episodio 1 · 3:49');
  await expect(metas.nth(1)).toHaveText('Episodio 2 · 6:28');
  await expect(metas.nth(2)).toHaveText('Episodio 3 · 3:19');
  await expect(episodes.nth(0).getByRole('heading', { level: 3 })).toHaveText('Conversamos con el sociólogo Waldi Requena');
  await expect(episodes.nth(1).getByRole('heading', { level: 3 })).toHaveText('Conversamos con anciano de los Testigos de Jehová, Alberto Mozo');
  await expect(episodes.nth(2).getByRole('heading', { level: 3 })).toHaveText('Conversamos con abogado especialista en derecho penal y salud pública');
  await expect(section.getByText('Escucha la entrevista completa.', { exact: false })).toHaveCount(3);
  const audio = section.locator('audio');
  await expect(audio).toHaveCount(3);
  await expect(audio.nth(0)).toHaveAttribute('aria-label', 'Conversamos con el sociólogo Waldi Requena');
  await expect(audio.nth(1)).toHaveAttribute('aria-label', 'Conversamos con anciano de los Testigos de Jehová, Alberto Mozo');
  await expect(audio.nth(2)).toHaveAttribute('aria-label', 'Conversamos con abogado especialista en derecho penal y salud pública');
  const downloads = section.getByRole('link', { name: /Descargar el audio/ });
  await expect(downloads).toHaveCount(3);
  await expect(downloads.nth(0)).toHaveAttribute('href', '/audio/entrevista-waldi-requena.mp3');
  await expect(downloads.nth(1)).toHaveAttribute('href', '/audio/entrevista-alberto-mozo.mp3');
  await expect(downloads.nth(2)).toHaveAttribute('href', '/audio/entrevista-abogado-penal.mp3');
  await expect(downloads.nth(1)).toHaveAttribute('download', '');
  await expect(downloads.nth(2)).toHaveAttribute('download', '');
  await expect.poll(() => audio.nth(1).evaluate(e => (e as HTMLAudioElement).duration), { timeout: 20000 }).toBeGreaterThan(360);

  // The longer interview keeps a separate saved position and leaves episode 1 untouched.
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ position: 5 })), audioKey);
  await page.reload();
  const player = section.locator('[aria-label="Reproductor de audio"]').nth(1);
  const slider = player.getByRole('slider', { name: 'Posición del audio', exact: true });
  await expect(slider).toBeEnabled({ timeout: 20000 });
  await slider.fill('60');
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{"position":0}').position, secondAudioKey)).toBeCloseTo(60, 0);
  const firstSaved = await page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{"position":5}').position, audioKey);
  expect(firstSaved).toBeCloseTo(5, 0);

  // The third interview also keeps its own saved position and leaves the earlier keys untouched.
  const thirdPlayer = section.locator('[aria-label="Reproductor de audio"]').nth(2);
  const thirdSlider = thirdPlayer.getByRole('slider', { name: 'Posición del audio', exact: true });
  await expect(thirdSlider).toBeEnabled({ timeout: 20000 });
  await thirdSlider.fill('40');
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{"position":0}').position, thirdAudioKey)).toBeCloseTo(40, 0);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{"position":0}').position, secondAudioKey)).toBeCloseTo(60, 0);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{"position":0}').position, audioKey)).toBeCloseTo(5, 0);
  await page.screenshot({ path: testInfo.outputPath('podcast-episodes.png'), fullPage: true });
  await page.reload();
  await expect.poll(() => section.locator('audio').nth(1).evaluate(e => (e as HTMLAudioElement).currentTime), { timeout: 20000 }).toBeCloseTo(60, 0);
  await expect.poll(() => section.locator('audio').nth(2).evaluate(e => (e as HTMLAudioElement).currentTime), { timeout: 20000 }).toBeCloseTo(40, 0);
  await expect.poll(() => section.locator('audio').nth(0).evaluate(e => (e as HTMLAudioElement).currentTime), { timeout: 20000 }).toBeCloseTo(5, 0);
});

test('audio error and ended events reset honestly without overwriting comic', async ({ page }) => {
  await page.goto('/podcast');
  await page.evaluate(([comic, audio]) => { localStorage.setItem(comic, JSON.stringify({ position: 1 })); localStorage.setItem(audio, JSON.stringify({ position: 999999 })); }, [comicKey, audioKey]);
  await page.reload();
  const audio = page.locator('audio').first();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).duration)).toBeGreaterThan(200);
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).duration)).toBeLessThan(260);
  expect(await audio.evaluate(e => (e as HTMLAudioElement).currentTime)).toBeLessThan(1);
  await audio.evaluate(e => e.dispatchEvent(new Event('ended')));
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key)!).position, audioKey)).toBe(0);
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).position, comicKey)).toBe(1);
  await audio.evaluate(e => e.dispatchEvent(new Event('error')));
  await expect(page.locator('[aria-label="Reproductor de audio"]').first().getByRole('alert')).toContainText('No se pudo');
});

test('audio accepts malformed or blocked local storage without blocking playback', async ({ page }) => {
  await page.goto('/podcast');
  await page.evaluate(key => localStorage.setItem(key, '{broken'), audioKey);
  await page.reload();
  const audio = page.locator('audio').first();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).duration)).toBeGreaterThan(200);
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).duration)).toBeLessThan(260);
  expect(await audio.evaluate(e => (e as HTMLAudioElement).currentTime)).toBe(0);
  await page.evaluate(() => { Storage.prototype.getItem = () => { throw new Error('blocked'); }; Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
  const player = page.locator('[aria-label="Reproductor de audio"]').first();
  await player.getByRole('button', { name: 'Reproducir audio', exact: true }).click();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).currentTime)).toBeGreaterThan(.1);
  await player.getByRole('button', { name: 'Pausar audio', exact: true }).click();
});

test('audio rejection fixture and route cleanup do not leave playback behind', async ({ page }) => {
  await page.goto('/podcast');
  const audio = page.locator('audio').first();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).duration)).toBeGreaterThan(200);
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).duration)).toBeLessThan(260);
  const player = page.locator('[aria-label="Reproductor de audio"]').first();
  await audio.evaluate(e => { (e as HTMLAudioElement).play = () => Promise.reject(new DOMException('Fixture denial', 'NotAllowedError')); });
  await player.getByRole('button', { name: 'Reproducir audio', exact: true }).click();
  await expect(player.getByRole('alert')).toContainText('No se pudo reproducir');
  await page.reload();
  await player.getByRole('button', { name: 'Reproducir audio', exact: true }).click();
  await expect.poll(() => audio.evaluate(e => (e as HTMLAudioElement).paused)).toBe(false);
  await audio.evaluate(e => { (window as unknown as { detachedAudio: HTMLAudioElement }).detachedAudio = e as HTMLAudioElement; });
  await page.locator('a[href="/"]').first().click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { detachedAudio: HTMLAudioElement }).detachedAudio.paused)).toBe(true);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('comic story remains accessible', async ({ page }) => {
    await page.goto('/comic');
    const story = page.getByRole('region', { name: 'Cómic sin JavaScript' });
    const pages = story.getByRole('link');
    await expect(pages).toHaveCount(10);
    await expect(pages.first()).toHaveAttribute('href', '/comic/los-vampiros/01.webp');
    await expect(pages.first()).toHaveAccessibleName(/Portada del cómic/);
  });
});
