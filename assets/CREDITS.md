# Asset credits

Every asset shipped with RAJ, its source and its licence. Each area appends its own section.

## Nature (`assets/nature/`)
- Poly Haven (CC0, https://polyhaven.com): textures `bark_brown_02`, `palm_tree_bark`, `brown_mud_leaves_01`,
  `brown_mud_02`, `muddy_tracks`, `sparse_grass`, `leafy_grass`, `thatch_roof_angled`, `clay_plaster`,
  `red_brick_03`, `yellow_plaster`, `weathered_planks` (1k diffuse + normal, re-encoded as webp).
- ez-tree by Daniel Greenheck (MIT, https://github.com/dgreenheck/ez-tree): leaf textures
  `leaf_ash.webp`, `leaf_aspen.webp`, `leaf_oak.webp` (from `src/lib/assets/leaves`, resized to 512 px).
  Tree generation in `src/nature/species.js` is our own code, inspired by ez-tree's approach.
- Painted in code at load (no files): palm, date, banana, bamboo, mango and mangrove leaves, gulmohar
  flowers, lotus, water hyacinth, reeds, paddy rows. Animals (tiger, cows, goats, birds) are modelled
  and animated in code.
