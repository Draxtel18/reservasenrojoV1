# Podcast managed as episodes

Objective: turn the single-episode podcast into an episode collection. The existing Waldi Requena interview becomes episode 1 and the new Alberto Mozo interview becomes episode 2, with the same audio optimization recipe already applied to episode 1.

## Specs
S1. "En el podcast, se maneje por episodios, el existente es el ep1" — the podcast section must present a numbered episode list, not a single hardcoded episode.
S2. New source file: `C:/Users/geuse/Downloads/Diseño-sin-título.mp3.mpeg` is episode 2.
S3. Episode 2 title, verbatim: `Conversamos con anciano de los Testigos de Jehová, Alberto Mozo`.
S4. "Recuerda replicar la optimización al audio que ya se hizo con el primero" — same encoding recipe as D3 of `formatos-reales-lectura-y-podcast.md`.

## Decisions
D1. `content/podcast.ts` exports `podcastEpisodes` (ordered array) plus `PodcastEpisodeData`/`PodcastSource` types; `podcastEpisode` is retired. Episode identity, `progressKey` and file paths of episode 1 stay byte-identical so device-saved progress and existing tests keep working.
D2. Episode 2 assets reuse the episode 1 naming convention: `public/audio/entrevista-alberto-mozo.webm` (Opus 32 kbps mono) and `public/audio/entrevista-alberto-mozo.mp3` (MP3 64 kbps mono). Same recipe, no new encoder settings.
D3. The section status line stops hardcoding one duration and derives from data: `Entrevistas · {podcastEpisodes.length} episodios`.
D4. Each episode renders its own `Episodio N · mm:ss` eyebrow above the title, its own player (`progressKey` per episode) and its own download link.
D5. `PodcastEpisode` component is renamed `PodcastEpisodes` (it now renders the collection) and `components/section-content.tsx` updates the import.
D6. No transcript block: none was supplied, and inventing one would be fabricated evidence.
D7. The podcast cover follows the episode list: `.podcast-art` is sticky at `top: 110px` (the same header offset the reading index uses) with `align-self: start` so the grid item does not stretch. The media gate is **width only** (`min-width: 701px`): gating on window height made the pin vanish on a laptop at 100% zoom whose usable viewport is shorter than 760 px. The cover instead takes `aspect-ratio: 1.2` plus `max-height: calc(100vh - 150px)`, and its image is absolutely positioned to fill it, so the cap centre-crops the photo through `object-fit: cover` instead of hiding its bottom edge. Below 701 px the layout is stacked and sticky is off.

## Tasks
- T1 assets | convert the new interview to `public/audio/entrevista-alberto-mozo.{webm,mp3}` with the D3 recipe.
- T2 content | `content/podcast.ts` episode collection and types.
- T3 wiring | `components/podcast-episode.tsx`, `components/section-content.tsx`, `app/globals.css` episode list and eyebrow styles.
- T4 tests | episode collection coverage in `tests/media-experience.spec.ts` and `tests/demo.spec.ts` (episode 1 unchanged behaviour, episode 2 present and independently resumable).
- T5 verification | typecheck, focused Playwright suite, production build and weight report.
- T6 sticky cover | `app/globals.css` pinned cover + regression test in `tests/editorial-experience.spec.ts`.

## Copy
- Episode 1 eyebrow: `Episodio 1 · 3:49`
- Episode 1 title: `Conversamos con el sociólogo Waldi Requena`
- Episode 2 eyebrow: `Episodio 2 · 6:28`
- Episode 2 title: `Conversamos con anciano de los Testigos de Jehová, Alberto Mozo`
- Section status: `Entrevistas · 2 episodios`
- Player lead (per episode): `Escucha la entrevista completa. Puedes pausar, retroceder o ajustar la velocidad.`

## Evidence
- Assets: `Diseño-sin-título.mp3.mpeg` (48 kHz stereo, 233 kbps, 11,311,156 B, 387.7 s) encoded to `entrevista-alberto-mozo.webm` (Opus, 1 channel, 48 kHz, 1,792,512 B, 387.72 s) and `entrevista-alberto-mozo.mp3` (MP3 64 kbps mono, 3,102,291 B, 387.712 s). Source-to-WebM reduction 84%, source-to-MP3 73%.
- Episode 1 keeps its identity byte for byte: title, `3:49`, `podcast-waldi-requena`, `/audio/entrevista-waldi-requena.mp3`, same source order and MIME types.
- TDD: RED `2 failed / 11 passed` on `media-experience` + `demo` (missing collection, `toHaveCount(2)` received 0); GREEN `13 passed (50.4s)` on the same two specs after implementation.
- Full suite: 45 passed / 0 failed, 1 worker, 3.1 m. `npm run typecheck` clean.
- Production build in an isolated copy (temporary tree + physical `node_modules` copy; a directory junction fails because Turbopack refuses packages outside the workspace root): compiled in 7.3 s, TypeScript clean, `/[section]` prerendered all seven published routes plus `/`.
- Production DOM on `/podcast`: 2 episodes in order, eyebrows `Episodio 1 · 3:49` / `Episodio 2 · 6:28`, both titles verbatim, exactly 2 `<audio>` elements, first `currentSrc` resolving to the episode 1 Opus WebM, both download links on their own MP3, status `Entrevistas · 2 episodios`.
- No horizontal overflow at 1440x900 or 390x844. Visual check at 390 px confirms the eyebrow, the collection divider and both players render inside the dark section.
- Known limitation, not a regression: Next's static serving labels `.webm` as `video/webm` instead of `audio/webm`. The pre-existing episode 1 file behaves identically and the browser still selects and plays it, so no change was made here.
- Sticky cover, measured at 1440x900: row `clientHeight` 1554, content box 1384, cover 558.39 tall, so the pin window is scroll 350.75 to 1176.36; the cover is pinned at 110 there and never exceeds `innerHeight` while pinned, and it releases past the row's content box instead of pinning over the chapter navigation. Independent bisection: `pin.start` within 0.25 px, `pin.end` within 0.14 px.
- Sticky fallbacks in the final rule: 390x844 is stacked (`position: relative`, the cover scrolls away). There is no height gate any more, so a short 1440x700 window pins as well and the `max-height` cap binds instead (see the width-only gate bullet below). Cover right edge 701.75 vs copy left 825.64 at 1440x900: no overlap, no overflow.
- Two defects were found and fixed in the new regression test itself, both by `gentle-ai-verify`: geometry read before player hydration (row grew 977.8 to 1554.2, 2 failures in 37 runs) and a pin window anchored to the section border-box instead of its content box (60 px of `padding-top`). After the fixes: 108/108 across three `--repeat-each=12` runs, full suite 46 passed. A `position: relative` override proved the pinned assertion is not vacuous.
- Honest gap: the sticky cover was not written test-first. The CSS and its test landed in the same edit, so the evidence here is GREEN plus the non-vacuity probe and the geometric bisection, not an observed RED.
- First sticky implementation was wrong for real hardware: the `(min-height: 760px)` gate disabled the pin at 100% browser zoom on a short-viewport laptop and only appeared to work at 80% zoom, where the CSS viewport grows. Replaced by the width-only gate plus the `max-height` cap.
- The first cap clipped the photo's bottom edge (`height: 100%` cannot resolve against a `max-height` parent): at 1920x560 it hid 342.81 px, 45.5% of the rendered photo. With `aspect-ratio: 1.2` on the cover and an absolutely positioned image, 30 viewport cells (1920/1440/1366/1280/1024 x 1080/900/800/700/620/560) show 0 clipped pixels, the drawn image matching its natural aspect ratio to float precision and the crop centred horizontally (32.5% of the drawn width discarded, 0% vertically).
- Verified invariants in all 30 cells: `position: sticky`, pinned at exactly 110, cover bottom and overlay caption always above `innerHeight` (worst margins 40 px and 68 px), cover height never above `calc(100vh - 150px)` (equality exactly where the cap binds), no horizontal overflow. The stacked 390x844 leg is unchanged (`position: relative`, scrolls away).
- Focused spec: 3 passed twice and 18 passed with `--repeat-each=6`; full suite 46 passed; typecheck clean.

## Native review record
- Lineage `review-4bb259ca7ba5fb8f`, tier medium, lens `review-reliability`, target `sha256:69b3afd5…`, 11 paths, 299 changed lines, correction budget 150. Consent was granted for this candidate (an earlier candidate-scoped envelope for the episode work was declined and later expired).
- The reliability lens returned one deterministic, candidate-caused finding, `R3-001` CRITICAL: the episode 2 audio was wired in code but absent from the changed-path manifest, so a clone without those untracked files would serve no episode 2. That finding is a real deployment risk and was caused by the review scope decision D2, not by a code defect: assets were verified on disk (`ffprobe`) and over HTTP.
- Routing the correction failed inside the provider, twice, without any mutation: staging the assets moved the candidate scope and STATUS answered `recover` / `recovery_scope_changed` / `recovery_target_unrepresentable`, whose `select_recovery_target` collect binding carries no lineage or target token and is rejected by the capture tool; unstaging restored the frozen scope and STATUS re-offered the correction plan, but its `expected_revision` (`sha256:142dd307…`) no longer matches the authority revision (`sha256:b24ae261…`), so the correction-plan capture is rejected as stale on every retry.
- State left behind: lineage in `correction_required`, nothing approved, no authority burned, no review mutation. The candidate is unreviewed, not rejected.
- Consequence for delivery: the two audio assets must be committed together with the code. They are currently untracked on disk.
- Episode 3 (`abogado-penal`): source `WhatsApp Audio 2026-12-11 at 2.32.52 AM.mpeg` (48 kHz stereo, 192 kbps, 4,779,549 B, 198.80 s) encoded with the same recipe to `entrevista-abogado-penal.webm` (Opus mono, 872,146 B) and `entrevista-abogado-penal.mp3` (MP3 64 kbps mono, 1,597,099 B): 82% and 67% lighter. Title as supplied: `Conversamos con abogado especialista en derecho penal y salud pública`, duration `3:19`.
- Episode 3 was added as a pure append in `content/podcast.ts` (12 lines; episodes 1 and 2 untouched). TDD: RED on both specs (`Expected: 3 / Received: 2` on the list, plus the missing title inside `#podcast`), then GREEN with 13 passed across `media-experience` and `demo`.
- The pinned-cover spec hard-coded `toHaveCount(2)` for the players and went red when the collection grew to three, although the CSS was correct. It now derives the expected count from `.episode-list > li`, so cover geometry survives the collection growing. Geometry with three episodes at 1440x900: row content 2069 px, cover 558.39 px, pin start 350.75, release 1861.36, cover top 110 while pinned and released (−89) past the row. 3 passed twice plus 18 passed with `--repeat-each=6`.
- `/podcast` with three episodes: eyebrows `Episodio 1 · 3:49` / `Episodio 2 · 6:28` / `Episodio 3 · 3:19`, three titles verbatim, three downloads on their own MP3, each `currentSrc` resolving to its Opus WebM, status `Entrevistas · 3 episodios`, episode 3 plays and writes only `reservas:progress:v1:podcast-abogado-penal`.
- Full suite after the count fix: 43 passed, 3 failed. `tests/video-player.spec.ts:120` is a pre-existing red from commit `2a921e7` ("se quito la seccion de transcripcion") that commented out the section the spec still asserts. The other two were teardown-only `ENOENT` writes under `test-results/.playwright-artifacts-*` that did not reproduce: the failing set moved between runs and no assertion ever failed.
- Known deliberate trade-off: `tests/media-experience.spec.ts` and `tests/demo.spec.ts` assert `toHaveCount(3)` for players and downloads. They are intentionally explicit about which three files are published, so episode 4 will red them on purpose.
- Concurrent writer in the same worktree during this task: uncommitted edits to `content/demo.ts`, `app/globals.css`, `components/section-content.tsx` and new `public/media/equipo/*.webp`. Not part of this work, not staged, not committed.
- Delivery state: the episode collection and the pinned cover were merged to `master` by the owner (`ba7d148`, `be21776`, `88d771d`), with the owner's own commits on top (`0918589`, `2a921e7`). Episode 3 is uncommitted in the working tree at the time of writing.
