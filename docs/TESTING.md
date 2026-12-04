# Testing and asset recipes (for agents)

## Build
`npx esbuild src/main.js --bundle --format=iife --target=es2020 --outfile=game.js` (fast, unminified)
or `npm run build` (minified + dist/).

## Screenshot a test scene
Each area registers `test(ctx)` on its system; `index.html?test=<name>` skips the title
screen and runs it. Then:

```sh
node ~/sop/games/raj-assets-src/tools/shot.mjs <your worktree> /tmp/<you>-shot "test=chars" 8000
```

It prints console errors and writes `<out>.png`. Look at the PNG with the Read tool.
The machine is shared and slow (software WebGL): one browser at a time, keep waits short,
and never `pkill` by pattern — only kill PIDs you started.

## Source assets already downloaded (CC0)
`~/sop/games/raj-assets-src/`:
- `ubc/` Quaternius Universal Base Characters (glTF, humanoid rig, textures)
- `ual/` Quaternius Universal Animation Library (`UAL1_Standard.glb`, same rig, 120+ clips)
- `snd/` OpenGameArt CC0 sound packs (firearms `.7z`, footsteps `.7z`, punch `.7z`, rain,
  steam whistle, swishes, coin, 100 CC0 SFX, birds, man hurt). For `.7z` use
  `uv run --with py7zr python -c "import py7zr; py7zr.SevenZipFile('f.7z').extractall('out')"`.

Copy only what the game ships into `assets/<area>/`, optimised (glTF: `npx @gltf-transform/cli`
to prune, resize textures to 1024 or 2048, webp, meshopt). Write each source and licence in
`assets/CREDITS.md` (append your own section; keep others' sections).

## More free assets
- Poly Haven (CC0): textures, HDRIs, models. API: `https://api.polyhaven.com/assets?t=textures`,
  files: `https://api.polyhaven.com/files/<id>` gives direct URLs per resolution.
- Quaternius (CC0) on itch.io. Free download recipe with curl and a cookie jar:
  1. GET `https://quaternius.itch.io/<slug>/purchase`, read `<meta name="csrf_token" value=...>`
  2. POST `https://quaternius.itch.io/<slug>/download_url` with `csrf_token` -> JSON `url`
  3. GET that url (download page), read the new csrf token and `data-upload_id` values
  4. POST `https://quaternius.itch.io/<slug>/file/<upload_id>?source=game_download` with
     `csrf_token` and header `X-Requested-With: XMLHttpRequest` -> JSON `url` (signed file URL)
- Kenney (CC0): kenney.nl/assets. OpenGameArt: filter by CC0 only.
- ez-tree (MIT, npm `@dgreenheck/ez-tree`) for procedural trees.
- Google Fonts (OFL): github.com/google/fonts raw files.
Only CC0, MIT, OFL or CC-BY (with credit) assets. Never ship anything with unclear rights.
