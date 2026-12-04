# Rules for every agent working on RAJ

1. Read `docs/PLAN.md` (all of it) and `docs/TESTING.md` first.
2. Stay inside the files your area owns (PLAN section 8). Shared files (`src/game.js`,
   `src/actors.js`, `src/main.js`, `src/state.js`, `src/world.js` for non-city agents):
   only small, necessary edits, each marked `// [<area>]`, listed in your report.
3. Register through `src/core/systems.js` from your `src/<area>/index.js`. Load files
   through `src/core/assets.js` (`preload(() => gltf(url))`). Use `src/map/nav.js`
   and `PLACES` for positions, never hard-coded grid maths.
4. Implement `test(ctx)` on your system so `index.html?test=<area>` shows your work in
   one screen (camera set up, time of day good). Screenshot it and look at the result
   before you say you are done. No console errors.
5. Real assets over hand-made shapes. Only CC0 / MIT / OFL / CC-BY-with-credit. Optimise
   them (textures 1024–2048, webp or jpg, meshopt glTF). Your area's shipped assets
   should stay under its budget: chars 10 MB, city 15 MB, nature 10 MB, vehicles 6 MB,
   audio 8 MB, render 4 MB, interiors 6 MB, items 4 MB, fonts 1 MB.
   Append your sources to `assets/CREDITS.md`.
6. Performance matters: instancing, merged geometry, LODs, shared materials, no per-frame
   allocation in hot loops. Respect `G.quality` (0 low – 3 ultra) if the render area sets it.
7. Add your player-facing features to `docs/MANUAL.md` under a heading for your area
   (controls, what it does). Keep it short and accurate.
8. Commit on your branch with clear messages, as
   `git -c user.name=playlikeboy -c user.email=108283560+playlikeboy@users.noreply.github.com commit`.
   No AI co-author lines. Do not push, do not deploy. The lead merges.
9. The build must pass at every commit: `npx esbuild src/main.js --bundle --format=iife --outfile=game.js`.
   Do not commit `game.js` or `dist/` (the lead builds).
10. Report at the end: what you built, files touched outside your area (with why),
    the public API other areas can use, known gaps, screenshot paths.
