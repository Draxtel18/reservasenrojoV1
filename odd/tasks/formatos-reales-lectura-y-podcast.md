# Reservas en rojo: real written report and real podcast episode

Objective: publish the real written report and the real podcast interview, and retire the "Próximamente" gate the owner asked for earlier because both formats are now backed by real material. Branch: `master` working tree.

## Specs
S1. "Ambas secciones que habíamos dejado en próximamente ya están disponibles, revierte los cambios y completa las secciones con lo siguiente."
S2. Written report source: `Downloads/Documento sin título-2.docx.md` (`Crisis en los bancos de sangre: Piura`), illustrated with the two supplied WhatsApp photographs.
S3. Podcast source: `Downloads/podcast sociologo_mezcla.mp3`. Add the note "Conversamos con el sociólogo Waldi Requena". "Desconozco qué métodos para optimizar la carga y disminuir el peso habrán, pero coméntamelos y aplícalos."
S4. The owner cannot present mocked data. Every demo artifact that is still reachable must be replaced or removed.

## Decisions
D1. The gate is reverted by emptying `comingSoonFormats`, not by deleting the mechanism: the route guard, the cover pills and the artistic 404 stay available, and unknown routes keep the 404 page.
D2. The article keeps its supplied wording. Only export artifacts are fixed: broken line joins and escaped periods. No invented byline or date.
D3. Audio is shipped twice with progressive selection: Opus 32 kbps mono in WebM (1.02 MB) first, MP3 64 kbps mono (1.8 MB) as the universal fallback. Source was 192 kbps stereo, 5.27 MB, 3:49.
D4. Photographs are converted to WebP at 1600 px wide, quality 80: 332 KB to 47 KB and 212 KB to 106 KB. The project serves raster content as WebP only.
D5. The fictional demo episode (WAV, JSON transcript, `DemoPodcast`, `demoArticle`, `demoTimeline`) is retired; the transcript block is removed because no transcript was supplied and the old one was synthetic.
D6. Copy for the episode title is the owner's second phrasing: "Conversamos con el sociólogo Waldi Requena".
D7. The reportaje "Registro fotográfico" now documents the team's own donation campaign (5 photos) instead of the three generic clinical images. The only two images that appeared twice on the site (`procedimiento` in the podcast section and its cover card, `donacion` in the cronología section and its cover card) keep one instance and take a distinct campaign photo on the other side, so no image repeats anywhere.
D8. No credit or authorship disclaimers in any caption. Captions describe the scene only. The gallery intro also stopped announcing pending credits.

## Tasks
- T1 content | `content/reportaje-escrito.ts`, `content/podcast.ts`: real article blocks, photo alt text and captions, reading time, audio sources.
- T2 assets | `public/media/jornada-prueba.webp`, `public/media/donante-voluntaria.webp`, `public/audio/entrevista-waldi-requena.{webm,mp3}`; retire `public/demo/`.
- T3 wiring | `content/editorial.ts` flag and portal copy, `components/audio-player.tsx` props and sources, `components/podcast-episode.tsx`, `components/section-content.tsx` real render, `app/globals.css` article part class.
- T4 tests | re-enable the podcast player coverage, real article assertions, seven published routes, 404 page assertion, retire `tests/coming-soon.spec.ts`.
- T5 verification | typecheck, focused Playwright, visual review at 1440 and 390, production build, weight report.
- T8 dev warnings | four distinct warnings were visible in the dev server panel (Herdr pane `w14:p2`): unconfigured image qualities 82 and 80, `logo-transparent.webp` with one axis modified, comic prefetch pages with one axis modified, and missing `data-scroll-behavior`. Fixed with `images.qualities: [75, 80, 82, 85]`, a global `img { height: auto }` (both image warnings share one cause: `max-width: 100%` shrinks the width while the height attribute stays fixed), and `data-scroll-behavior="smooth"` on `<html>`. After the config restart the panel logged five page loads and zero warnings.

## Copy
- Episode note: `Conversamos con el sociólogo Waldi Requena`
- Podcast section lead: `Escucha la entrevista completa. Puedes pausar, retroceder o ajustar la velocidad.`
- Lectura portal description: `La crisis de los bancos de sangre en Piura: la escasez de donantes voluntarios, la reposición familiar, los intermediarios y la falta de presupuesto, en un solo texto.`
- Podcast portal description: `Conversamos con el sociólogo Waldi Requena sobre la donación de sangre en Piura.`

## Evidence
- Assets: photographs 332 KB to 47 KB and 212 KB to 106 KB (WebP, 1600 px, quality 80). Audio 5.27 MB source to 1.02 MB Opus WebM (32 kbps mono) and 1.8 MB MP3 (64 kbps mono); both served with the correct MIME types in a production build.
- `npm run typecheck`: clean.
- Focused suite: 27 passed across `portal`, `demo`, `editorial-experience`, `special`, `media-experience`. Remaining specs untouched by the change: 16 passed (`identity`, `motion`, `video-player`, `game-mobile`).
- RED before wiring: 8 failed / 19 passed on the same five specs.
- Browser reports `currentSrc` resolving to the Opus WebM, duration 229.448 s, player showing `0:00 / 3:49`.
- Production build (isolated copy so the running `next dev` kept `.next`): compiled, TypeScript clean, and `/[section]` prerendered all seven published routes again, including `podcast` and `lectura`.
- Production server: `/` 200, `/lectura` 200, `/podcast` 200; article headline present, zero `Lorem Ipsum`, anchors `reportaje-0..3`; podcast shows the interview credit, both audio sources, zero demo leftovers.
- No horizontal overflow at 390x844 or 1440x900 on either page.
- Editorial hierarchy fix applied after visual review: the published headline now dominates at `clamp(38px, 4.6vw, 64px)` and the deck reads at 22 px regular.
- Reading index is sticky from 701 px up (`top: 110px`, `align-self: start` so the grid item does not stretch). Measured pinned at top 110 through scroll 800 to 2600, and `position: static` at 390 px so a stacked index never covers the phone. Covered by a regression test in `tests/editorial-experience.spec.ts`.
- Commits: none yet; the change is uncommitted on `master`.
- Campaign gallery: 19 supplied originals screened through a labelled contact sheet, 7 selected and converted to WebP 1600 px (56 to 135 KB each, 660 KB total for 7). Mapping verified visually against the labelled sheet after a first pass mis-assigned three files.
- Gallery geometry measured in the browser: first figure spans rows 1 and 2 (h 777), the other four fill rows 1 to 3, and every caption sits exactly 16 px under its image. No horizontal overflow at 390 or 1440.
- Production build and `next start`: `/reportaje` 200 with the five `campana-*.webp` references, all five assets served as `image/webp` 200, and zero occurrences of "proporcionada", "crédito pendiente" or "autoría" in the rendered HTML.
- Typecheck clean. `portal`, `special` and `editorial-experience` specs: 15 passed plus one cold-compile flake on `every published format is a real deep link` (re-run in isolation: passed in 25 s). Same dev-server compile flake observed earlier in this session.
- Sharpness fix verified with network capture: at DPR 1 the browser fetches `w=750` for a 738 px box (1:1); at DPR 2 it fetches `w=1920`, and the optimizer serves the 1600x2400 source without upscaling (`w=1920` and `w=2048` return byte-identical output). A 1:1 crop of the anchor at DPR 2 shows crisp detail.
- Gotcha: `img.naturalWidth` is not usable here. Chromium reports the density-corrected value (600x900 for the 1600x2400 asset in a 720 px `sizes` slot), which looks like heavy upscaling but is not. Always confirm by fetching `currentSrc` and decoding it.
- Production build accepts `images.qualities: [75, 80, 82, 85]` and prerenders all routes; `portal`, `demo` and `special` specs: 18 passed.
- Full suite after the warning cleanup: 44 passed. Typecheck clean, production build clean with no warnings. Footer logo now renders 130x87 at 390 px and 140x94 at 768 px instead of a squashed 130x101.
