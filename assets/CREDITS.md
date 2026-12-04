# Asset credits

Every asset shipped with RAJ, its source and its licence. Each area appends its own section.

## chars (assets/chars/)
All CC0 1.0 (public domain), by Quaternius (https://quaternius.com):
- `base_male.glb`, `base_female.glb`, `base_*_lod1.glb`, `hair.glb`: Universal Base Characters
  [Standard] (https://quaternius.itch.io/universal-base-characters). Textures resized to
  1024 px WebP, meshopt-compressed; LOD1 simplified with meshoptimizer.
- `anims.glb`, `anims.json`: Universal Animation Library [Standard]
  (https://quaternius.itch.io/universal-animation-library) and Universal Animation Library 2
  [Standard] (https://quaternius.itch.io/universal-animation-library-2), trimmed to the clips
  the game uses, rotation tracks only (plus pelvis translation), resampled, meshopt.
  Walk/run speeds measured from the root-motion versions.
- Clothing, turbans, caps, hats, moustaches and hand props are generated in code
  (`src/chars/garments.js`, `src/chars/material.js`). Rebuild script: `src/chars/build/build-assets.mjs`.
