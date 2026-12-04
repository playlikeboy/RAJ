# Asset credits

Every asset shipped with RAJ, its source and its licence. Each area appends its own section.

## Render (`assets/render/`)

HDRI environment lighting, all from [Poly Haven](https://polyhaven.com), licence
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Downloaded at 1k, then
box-filtered to 512x256, the sun clipped (the game draws its own) and normalised for
image-based lighting, saved as RLE `.hdr`.

| File | Source | Authors |
| --- | --- | --- |
| `hdri/clear.hdr` | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Greg Zaal, Jarod Guest |
| `hdri/hazy.hdr` | [Kloofendal 43d Clear (Pure Sky)](https://polyhaven.com/a/kloofendal_43d_clear_puresky) | Greg Zaal |
| `hdri/dusk.hdr` | [Kloppenheim 06 (Pure Sky)](https://polyhaven.com/a/kloppenheim_06_puresky) | Greg Zaal, Jarod Guest |
| `hdri/monsoon.hdr` | [Overcast Soil (Pure Sky)](https://polyhaven.com/a/overcast_soil_puresky) | Sergej Majboroda, Jarod Guest |
| `hdri/night.hdr` | [Kloppenheim 02 (Pure Sky)](https://polyhaven.com/a/kloppenheim_02_puresky) | Greg Zaal, Jarod Guest |

Code libraries used by the render area (npm, bundled): [postprocessing](https://github.com/pmndrs/postprocessing)
(zlib licence) and [n8ao](https://github.com/N8python/n8ao) (ISC licence). The sky shader
follows three.js `examples/jsm/objects/Sky.js` (MIT). Water normals, clouds, stars, the
moon, rain and lightning are generated in code.
