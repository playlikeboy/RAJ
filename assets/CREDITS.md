# Asset credits

Every asset shipped with RAJ, its source and its licence. Each area appends its own section.

## City (assets/city/)
Textures from Poly Haven (https://polyhaven.com), CC0. Resized to 1024 px (diffuse, normal)
and 512 px (AO/roughness/metal), converted to WebP.

| File | Poly Haven asset |
| --- | --- |
| tex/plaster_* | white_plaster_rough_02 |
| tex/plaster_old_* | rough_plaster_brick_02 |
| tex/brick_* | large_red_bricks |
| tex/stone_* | white_sandstone_bricks |
| tex/wood_* | brown_planks_05 |
| tex/roof_* | clay_roof_tiles_02 |
| tex/cobble_* | cobblestone_floor_08 |
| tex/asphalt_* | asphalt_02 |
| tex/paving_* | rectangular_paving |
| tex/mud_* | brown_mud_02 |
| tex/rust_* | rust_coarse_01 |
| tex/tin_* | rusty_corrugated_iron |

Fonts for shop signs, subset to the sign text with pyftsubset (SIL Open Font License 1.1):
- fonts/rozha-sub.woff2: Rozha One, Indian Type Foundry (Google Fonts), OFL 1.1
- fonts/hindsiliguri-sub.woff2: Hind Siliguri Bold, Indian Type Foundry (Google Fonts), OFL 1.1
- fonts/nastaliq-sub.woff2: Noto Nastaliq Urdu, Google, OFL 1.1

All buildings, landmarks, signs, posters and street furniture are made in code
(src/city/*). Shop names and posters are invented, except real landmarks.

## ui — fonts (`assets/fonts/`)
All from the Google Fonts repository (https://github.com/google/fonts), SIL Open Font
License 1.1 (licence texts in `assets/fonts/OFL-*.txt`). Subset to the scripts the game uses
and converted to WOFF2 with fontTools; Teko and Noto Sans Bengali instanced from the
variable fonts. None of the four declares a Reserved Font Name.
- Rozha One — Indian Type Foundry. `ofl/rozhaone/RozhaOne-Regular.ttf` (Latin + Devanagari). Display titles.
- Teko — Indian Type Foundry. `ofl/teko/Teko[wght].ttf` (Latin, weights 400–700). HUD numbers and labels.
- Hind — Indian Type Foundry. `ofl/hind/Hind-Regular.ttf`, `Hind-SemiBold.ttf` (Latin). Body text and subtitles.
- Noto Sans Bengali — Google / Monotype. `ofl/notosansbengali/NotoSansBengali[wdth,wght].ttf` (Bengali, weight 600). Bengali text.
- Hind (Devanagari) and Hind Siliguri (Bengali) — Indian Type Foundry. `ofl/hind/Hind-{Regular,SemiBold}.ttf`, `ofl/hindsiliguri/HindSiliguri-{Regular,SemiBold}.ttf`, subset to the Devanagari / Bengali blocks (`Hind-Deva-*.woff2`, `HindSiliguri-Beng-*.woff2`, licence `OFL-HindSiliguri.txt`). Hindi and Bengali subtitles in the same face as the English body text; loaded only when those scripts appear (CSS unicode-range).

## items

All files in `assets/items/` are Poly Haven models (CC0), simplified, with textures resized to
512 or 256 px webp and meshopt compression. Every other weapon and prop is modelled in code.

| File | Source | Author(s) | Licence |
| --- | --- | --- | --- |
| rifle.glb (scoped hunting rifle) | [Bolt Action Rifle 7.62](https://polyhaven.com/a/bolt_action_rifle_7_62) | Mateusz Sadek | CC0 |
| pistol.glb (Colt 1911) | [Service Pistol](https://polyhaven.com/a/service_pistol) | Mateusz Sadek | CC0 |
| saber.glb (talwar) | [Wooden Handle Saber](https://polyhaven.com/a/wooden_handle_saber) | Ulan Cabanilla | CC0 |
| crowbar.glb | [Crowbar 01](https://polyhaven.com/a/crowbar_01) | Alexander Otterbeck | CC0 |
| cutters.glb (wire cutters) | [Bolt Cutters 01](https://polyhaven.com/a/bolt_cutters_01) | Antanas Kep, Yann Kervran | CC0 |
| binoculars.glb | [Vintage Binocular](https://polyhaven.com/a/vintage_binocular) | Luke | CC0 |
| lantern.glb | [Vintage Oil Lamp](https://polyhaven.com/a/vintage_oil_lamp) | Monsta3D | CC0 |
| chair.glb | [Wooden Chair 01](https://polyhaven.com/a/WoodenChair_01) | Jake Mobley | CC0 |
| crate.glb | [Wooden Crate 02](https://polyhaven.com/a/wooden_crate_02) | James Ray Cock, Jurita Burger | CC0 |
| pot.glb (matka) | [Planter Pot Clay](https://polyhaven.com/a/planter_pot_clay) | Amal Kumar | CC0 |
| ammo.glb | [Ammo Box](https://polyhaven.com/a/ammo_box) | DanKit | CC0 |
| medkit.glb | [Medical Box](https://polyhaven.com/a/medical_box) | Ulan Cabanilla | CC0 |

<!-- audio:start -->
## Audio (assets/audio/)

All sounds are CC0 (public domain dedication). Recordings were trimmed, sliced, mixed to mono,
normalised and re-encoded as Ogg Vorbis by `src/audio/build/sfx.py`. Freesound items are the
site's public HQ previews of CC0 sounds. Music in `assets/audio/music/` is synthesised by
`src/audio/build/music.mjs` (our own code, CC0).

- 100 CC0 SFX (OpenGameArt, CC0): boom, glass, metal, splash, ui_alarm
- 11-3 Tram bell by 16HPanskaWillheimova_Sara (https://freesound.org/people/16HPanskaWillheimova_Sara/sounds/497561/, CC0): tram_bell
- AMBIENCE NIGHT FIELD CRICKET 01.wav by sengjinn (https://freesound.org/people/sengjinn/sounds/175020/, CC0): amb_night
- Ambient bird sounds by isaiah658 (OpenGameArt, CC0): amb_birds
- BODY FALL - V HVY - DIRT by leonelmail (https://freesound.org/people/leonelmail/sounds/504626/, CC0): bodyfall
- Bells at a Hindu temple 3 by barryshamir (https://freesound.org/people/barryshamir/sounds/876449/, CC0): temple_bell
- Bicycle_Bell.wav by nikiforov5000 (https://freesound.org/people/nikiforov5000/sounds/330956/, CC0): bike_bell
- Bike Bell.wav by bsumusictech (https://freesound.org/people/bsumusictech/sounds/81875/, CC0): bike_bell
- Body Fall Over.wav by raubana (https://freesound.org/people/raubana/sounds/82027/, CC0): bodyfall
- Body Thud.wav by Kane53126 (https://freesound.org/people/Kane53126/sounds/257928/, CC0): bodyfall
- Body fall.wav by DylanTheFish (https://freesound.org/people/DylanTheFish/sounds/417994/, CC0): bodyfall
- Breaking a glass bottle by dasebr (https://freesound.org/people/dasebr/sounds/212698/, CC0): glass
- Car Crash (with Glass) by magnuswaker (https://freesound.org/people/magnuswaker/sounds/592388/, CC0): crash
- Car Crash by squareal (https://freesound.org/people/squareal/sounds/237375/, CC0): crash
- Cinematic_Boom_Rhapsodize.wav by rhapsodize (https://freesound.org/people/rhapsodize/sounds/255111/, CC0): boom
- Clank Car Crash Collision by qubodup (https://freesound.org/people/qubodup/sounds/151624/, CC0): crash
- Coin drop (OpenGameArt, CC0): coin
- Conch.wav by RoofDog (https://freesound.org/people/RoofDog/sounds/78974/, CC0): conch
- Cow moos by JosephSardin (https://freesound.org/people/JosephSardin/sounds/177253/, CC0): cow
- Crack of branch 3.wav by deleted_user_2104797 (https://freesound.org/people/deleted_user_2104797/sounds/164472/, CC0): wood
- Crate Break 4.wav by kevinkace (https://freesound.org/people/kevinkace/sounds/66780/, CC0): wood
- Crow Caw by Jofae (https://freesound.org/people/Jofae/sounds/361470/, CC0): crow
- Crowd Shouting.wav by DickBlox (https://freesound.org/people/DickBlox/sounds/101871/, CC0): shout
- Crowd in panic by IENBA (https://freesound.org/people/IENBA/sounds/491405/, CC0): shout
- Crows.wav by ken788 (https://freesound.org/people/ken788/sounds/386768/, CC0): crow
- Dhol outside.wav by makbulchowdhury (https://freesound.org/people/makbulchowdhury/sounds/172446/, CC0): dhaak
- Dhol playing in street - Singing Indian folk song about Holi festival by deep_ (https://freesound.org/people/deep_/sounds/728135/, CC0): dhaak
- Diesel Truck Idling Front.wav by ibirdfilm (https://freesound.org/people/ibirdfilm/sounds/128160/, CC0): eng_lorry
- Diesel motor on Fishing Boat.MP3 by Bansemer (https://freesound.org/people/Bansemer/sounds/35499/, CC0): eng_boat
- Dog_Barking.wav by ken788 (https://freesound.org/people/ken788/sounds/386766/, CC0): dog
- Evan's Old Vocal Car Horn.mp3 by se2001 (https://freesound.org/people/se2001/sounds/461944/, CC0): horn
- Explosion_01.wav by tommccann (https://freesound.org/people/tommccann/sounds/235968/, CC0): boom
- FXSaSc Berlin Tram Train Ring Bell Alexanderplatz.wav by Profispiesser (https://freesound.org/people/Profispiesser/sounds/543825/, CC0): tram_bell
- Fantozzi's Footsteps (OpenGameArt, CC0): step_dirt, step_stone
- Footsteps on concrete by florianreichelt (https://freesound.org/people/florianreichelt/sounds/459964/, CC0): step_stone
- Footsteps-Mud&Grass by jonccox (https://freesound.org/people/jonccox/sounds/231317/, CC0): step_dirt
- FrogsAndCrickets_ExcerptB_JMA_24Bit_48k.wav by greysound (https://freesound.org/people/greysound/sounds/32655/, CC0): amb_night
- GALI KOLKATA.wav by amalapo (https://freesound.org/people/amalapo/sounds/195651/, CC0): amb_crowd
- Ghanta-Leather-Mallet-2015-05-16 by the_very_Real_Horst (https://freesound.org/people/the_very_Real_Horst/sounds/274316/, CC0): temple_bell
- Glass Break by unfa (https://freesound.org/people/unfa/sounds/221528/, CC0): glass
- Glass Smash.wav by chewiesmissus (https://freesound.org/people/chewiesmissus/sounds/244238/, CC0): glass
- Group_of_Dogs_Barking.WAV by ivolipa (https://freesound.org/people/ivolipa/sounds/337101/, CC0): dog
- Honk! (Vintage Bicycle Horn) by Breviceps (https://freesound.org/people/Breviceps/sounds/468441/, CC0): horn
- Hooded crow.wav by straget (https://freesound.org/people/straget/sounds/404687/, CC0): crow
- Horse Clip Clopping Downhill (stereo) by swiftoid (https://freesound.org/people/swiftoid/sounds/182504/, CC0): hoof
- Horse_Whinny.wav by foxen10 (https://freesound.org/people/foxen10/sounds/149024/, CC0): whinny
- Jungle, Tropical birds and insects by myrinvp (https://freesound.org/people/myrinvp/sounds/423711/, CC0): amb_jungle
- Kenney Interface Sounds (kenney.nl, CC0): ui_click, ui_pickup
- Kenney RPG Audio (kenney.nl, CC0): cloth, coin, door, dryfire, reload, step_wood
- Klaxon.wav by davidou (https://freesound.org/people/davidou/sounds/88465/, CC0): horn
- Kolkata market_ppl selling cloths_CsG.wav by csaszi (https://freesound.org/people/csaszi/sounds/450730/, CC0): amb_crowd, vendor
- LBS_FX DOG Small Alert Bark001.wav by LittleBigSounds (https://freesound.org/people/LittleBigSounds/sounds/163459/, CC0): dog
- Man hurt (OpenGameArt, CC0): hurt
- Police in traffic whistle by erosax (https://freesound.org/people/erosax/sounds/846254/, CC0): whistle
- Pouring Tea into a cup in Morocco by florianreichelt (https://freesound.org/people/florianreichelt/sounds/469701/, CC0): pour
- R18-31-Old Car Ahooga Horn.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/480002/, CC0): horn
- RAJ generated score (CC0): amb_jazz
- Rain loops (OpenGameArt, CC0): amb_rain
- Roar.wav by waxsocks (https://freesound.org/people/waxsocks/sounds/410343/, CC0): tiger
- Rural ambience, afternoon, light wind, birds, insects with distant vehicles and loudspeaker.wav by Sagnik_Basu (https://freesound.org/people/Sagnik_Basu/sounds/398607/, CC0): amb_birds
- Shankh  Sound by rsn267 (https://freesound.org/people/rsn267/sounds/746592/, CC0): conch
- Ship Horn.mp3 by Grotelue (https://freesound.org/people/Grotelue/sounds/64601/, CC0): ship_horn
- Smash.ogg by egomassive (https://freesound.org/people/egomassive/sounds/536777/, CC0): wood
- Staten Island Ferry Horn (Close).mp3 by nathanvladimirovich (https://freesound.org/people/nathanvladimirovich/sounds/261847/, CC0): ship_horn
- Steam whistle (OpenGameArt, CC0): steam_whistle
- Street Ambience India by guidofm (https://freesound.org/people/guidofm/sounds/509181/, CC0): amb_traffic
- Swishes (OpenGameArt, CC0): swing, whoosh
- TEVENY_Manuel_2019_whistle.wav by iut_Paris8 (https://freesound.org/people/iut_Paris8/sounds/466801/, CC0): whistle
- The Free Firearm Sound Library (OpenGameArt, CC0): shot_far, shot_pistol, shot_revolver, shot_rifle, shot_shotgun, shot_tommy
- Thunder.ogg by lennyboy (https://freesound.org/people/lennyboy/sounds/244053/, CC0): thunder
- Tiger Roar by lauramellis (https://freesound.org/people/lauramellis/sounds/263115/, CC0): tiger
- Water_Lapping_River.wav by ceich93 (https://freesound.org/people/ceich93/sounds/318064/, CC0): amb_river
- break-window.mp3 by Kneeling (https://freesound.org/people/Kneeling/sounds/448004/, CC0): glass
- car_engine_mini_cooper_1976.wav by Dokuta_Gerovv (https://freesound.org/people/Dokuta_Gerovv/sounds/686742/, CC0): eng_car
- crash.wav by moxobna (https://freesound.org/people/moxobna/sounds/40158/, CC0): crash
- foley cloth rustle.wav by martian (https://freesound.org/people/martian/sounds/19291/, CC0): cloth
- footstep on wood foley.wav by martian (https://freesound.org/people/martian/sounds/19292/, CC0): step_wood
- footsteps grass.wav by Yuval (https://freesound.org/people/Yuval/sounds/206030/, CC0): step_grass
- horse neigh shortened.wav by shadoWisp (https://freesound.org/people/shadoWisp/sounds/269571/, CC0): whinny
- puddle footsteps.wav by patchytherat (https://freesound.org/people/patchytherat/sounds/531566/, CC0): step_water
- puddlewalk.wav by j1987 (https://freesound.org/people/j1987/sounds/106395/, CC0): step_water
- qubodup Punch (OpenGameArt, CC0): punch, punch_hard
- running in grass by EvanSki (https://freesound.org/people/EvanSki/sounds/411148/, CC0): step_grass
- sfx_thunder blast.wav by bajko (https://freesound.org/people/bajko/sounds/399656/, CC0): thunder
- tea.wav by stijn (https://freesound.org/people/stijn/sounds/22890/, CC0): pour
- temple_bell_002.wav by tec_studio (https://freesound.org/people/tec_studio/sounds/668647/, CC0): temple_bell
- thunder by netaj (https://freesound.org/people/netaj/sounds/193170/, CC0): thunder
- tram_hiroshima.wav by Heigh-hoo (https://freesound.org/people/Heigh-hoo/sounds/25824/, CC0): eng_tram
- z-moo01.wav by Zozzy (https://freesound.org/people/Zozzy/sounds/59245/, CC0): cow
<!-- audio:end -->

## Interiors (`assets/interiors/`)
All CC0 (public domain) from Poly Haven, https://polyhaven.com, licence https://polyhaven.com/license.
Models re-packed to single GLB files with textures resized to 512 px (colour) / 256 px (other maps).

Models: Ceiling Fan (`ceiling_fan`), Gothic Cabinet 01 (`GothicCabinet_01`), Painted Wooden Chair 01
(`painted_wooden_chair_01`), Wooden Table 01 (`WoodenTable_01`), Sofa 02 (`sofa_02`), Barrel 01 (`Barrel_01`),
Chinese Armchair (`chinese_armchair`), Chinese Tea Table (`chinese_tea_table`), Chinese Screen Panels
(`chinese_screen_panels`), Brass Pot 01 (`brass_pot_01`), Arm Chair 01 (`ArmChair_01`), Wooden Crate 01
(`wooden_crate_01`), Barber Shop Chair 01 (`BarberShopChair_01`), Cash Register 01 (`CashRegister_01`),
Brass Diya Lantern (`brass_diya_lantern`). URL pattern: https://polyhaven.com/a/<id>.

Textures (`assets/interiors/tex/`, diffuse + OpenGL normal): Worn Plaster Wall, Old Wood Floor, Marble Tiles,
Clay Floor 001, Dark Wooden Planks, Red Brick, Rusty Corrugated Iron, Terracotta Floor Tiles
(https://polyhaven.com/a/worn_plaster_wall etc.).

Everything else in the rooms (charpais, almirahs, trunks, shrines, the printing press, signs, posters,
rugs, lamps) is modelled in code (`src/interiors/`).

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

## Vehicles (`assets/vehicles/`)
All vehicle, tram, train and boat models are made in code (`src/vehicles/models.js`).
Textures, resized and converted to WebP:

| File | Source | Author | Licence |
| --- | --- | --- | --- |
| `planks_diff.webp`, `planks_nor.webp`, `planks_rough.webp` | Poly Haven, "Weathered Planks" — https://polyhaven.com/a/weathered_planks | Dario Barresi, Dimitrios Savva | CC0 |
| `leather_diff.webp`, `leather_nor.webp` | Poly Haven, "Brown Leather" — https://polyhaven.com/a/brown_leather | Rob Tuytel | CC0 |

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
