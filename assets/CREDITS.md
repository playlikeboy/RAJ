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

Recordings are CC0 (public domain dedication) unless the line says CC-BY 4.0: those need the
credit given here, and streamer mode silences them. Everything was trimmed, sliced, looped (beds
crossfade their seams), loudness-normalised and re-encoded as Ogg Vorbis by
`src/audio/build/sfx.py` and `src/audio/build/real.py`. Freesound items are the site's public
HQ previews. The score in `assets/audio/music/` is synthesised by `src/audio/build/music.mjs`
(our own code, CC0).

### Sound effects and ambience

- 100 CC0 SFX (OpenGameArt, CC0): boom, glass, metal, splash, ui_alarm
- 11-3 Tram bell by 16HPanskaWillheimova_Sara (https://freesound.org/people/16HPanskaWillheimova_Sara/sounds/497561/, CC0): tram_bell
- 1906141937 north Kolkata thunderstorm looped.flac by rcrath (https://freesound.org/people/rcrath/sounds/671465/, CC-BY 4.0): thunder_kol
- 1920 Klaxon by groupe1bts (https://freesound.org/people/groupe1bts/sounds/463593/, CC0): horn
- Azan in Bangladesh city by Balaram_Mahalder (https://freesound.org/people/Balaram_Mahalder/sounds/723805/, CC0): azaan
- Azan in city of Bangladesh by Balaram_Mahalder (https://freesound.org/people/Balaram_Mahalder/sounds/715384/, CC0): azaan
- Bells at a Hindu temple 3 by barryshamir (https://freesound.org/people/barryshamir/sounds/876449/, CC0): temple_bell
- Bicycle_Bell.wav by nikiforov5000 (https://freesound.org/people/nikiforov5000/sounds/330956/, CC0): bike_bell
- Bike Bell.wav by bsumusictech (https://freesound.org/people/bsumusictech/sounds/81875/, CC0): bike_bell
- billiard ball clack by Za-Games (https://freesound.org/people/Za-Games/sounds/539854/, CC0): carrom
- Birds of Bengal by bratendu (https://freesound.org/people/bratendu/sounds/565439/, CC0): amb_birds, myna
- BODY FALL - V HVY - DIRT by leonelmail (https://freesound.org/people/leonelmail/sounds/504626/, CC0): bodyfall
- Body Fall Over.wav by raubana (https://freesound.org/people/raubana/sounds/82027/, CC0): bodyfall
- Body fall.wav by DylanTheFish (https://freesound.org/people/DylanTheFish/sounds/417994/, CC0): bodyfall
- Body Thud.wav by Kane53126 (https://freesound.org/people/Kane53126/sounds/257928/, CC0): bodyfall
- Bouncy Ball Bouncing on Muddy Pavement by NathanaelBray (https://freesound.org/people/NathanaelBray/sounds/650982/, CC0): ball
- break-window.mp3 by Kneeling (https://freesound.org/people/Kneeling/sounds/448004/, CC0): glass
- Breaking a glass bottle by dasebr (https://freesound.org/people/dasebr/sounds/212698/, CC0): glass
- Breaking pot short by anna_bliss (https://freesound.org/people/anna_bliss/sounds/810043/, CC0): clay_smash
- Car Crash (with Glass) by magnuswaker (https://freesound.org/people/magnuswaker/sounds/592388/, CC0): crash
- Car Crash by squareal (https://freesound.org/people/squareal/sounds/237375/, CC0): crash
- Chrysler LHS tire squeal 01 (04-25-2009).wav by audible-edge (https://freesound.org/people/audible-edge/sounds/71736/, CC0): skid
- Cinematic_Boom_Rhapsodize.wav by rhapsodize (https://freesound.org/people/rhapsodize/sounds/255111/, CC0): boom
- Clank Car Crash Collision by qubodup (https://freesound.org/people/qubodup/sounds/151624/, CC0): crash
- clatter of hooves.wav by skitchscharff (https://freesound.org/people/skitchscharff/sounds/204961/, CC0): hoof
- Clay Pottery Drop ’n’ Break by Kinoton (https://freesound.org/people/Kinoton/sounds/399080/, CC0): clay_smash
- ClayPot_Butter44.wav by ahill86 (https://freesound.org/people/ahill86/sounds/206145/, CC0): cup_clink
- Coin drop (OpenGameArt, CC0): coin
- Common Indian Toad by Calcuttan (https://freesound.org/people/Calcuttan/sounds/188768/, CC-BY 4.0): toad
- Conch.wav by RoofDog (https://freesound.org/people/RoofDog/sounds/78974/, CC0): conch
- Cow moos by JosephSardin (https://freesound.org/people/JosephSardin/sounds/177253/, CC0): cow
- Crack of branch 3.wav by deleted_user_2104797 (https://freesound.org/people/deleted_user_2104797/sounds/164472/, CC0): wood
- crash.wav by moxobna (https://freesound.org/people/moxobna/sounds/40158/, CC0): crash
- Crate Break 4.wav by kevinkace (https://freesound.org/people/kevinkace/sounds/66780/, CC0): wood
- Cricket ball bouncing on a bat.wav by GH0STY_XD (https://freesound.org/people/GH0STY_XD/sounds/594342/, CC0): bat
- Crow Caw by Jofae (https://freesound.org/people/Jofae/sounds/361470/, CC0): crow
- Crowd in panic by IENBA (https://freesound.org/people/IENBA/sounds/491405/, CC0): shout
- Crowd of Myna birds.mp3 by edranil (https://freesound.org/people/edranil/sounds/338173/, CC0): myna
- Crowd Shouting.wav by DickBlox (https://freesound.org/people/DickBlox/sounds/101871/, CC0): shout
- Crows of Calcutta by Calcuttan (https://freesound.org/people/Calcuttan/sounds/249567/, CC0): crow
- Crows.wav by ken788 (https://freesound.org/people/ken788/sounds/386768/, CC0): crow
- Cuckoo.wav by bratendu (https://freesound.org/people/bratendu/sounds/506675/, CC0): koel
- Dhaak beats from Kolkata - Durga Puja Durga Pujo.MP3 by AnneshaGhosh (https://freesound.org/people/AnneshaGhosh/sounds/592301/, CC-BY 4.0): dhaak_kol
- Dhol outside.wav by makbulchowdhury (https://freesound.org/people/makbulchowdhury/sounds/172446/, CC0): dhaak
- Dhol playing in street - Singing Indian folk song about Holi festival by deep_ (https://freesound.org/people/deep_/sounds/728135/, CC0): dhaak
- Diesel motor on Fishing Boat.MP3 by Bansemer (https://freesound.org/people/Bansemer/sounds/35499/, CC0): eng_boat
- Dog_Barking.wav by ken788 (https://freesound.org/people/ken788/sounds/386766/, CC0): dog
- Evan's Old Vocal Car Horn.mp3 by se2001 (https://freesound.org/people/se2001/sounds/461944/, CC0): horn
- Evening Rain by Calcuttan (https://freesound.org/people/Calcuttan/sounds/188636/, CC0): amb_rain
- Explosion_01.wav by tommccann (https://freesound.org/people/tommccann/sounds/235968/, CC0): boom
- Fantozzi's Footsteps (OpenGameArt, CC0): step_dirt, step_stone
- fire crackles by florianreichelt (https://freesound.org/people/florianreichelt/sounds/563766/, CC0): fire
- fish hawker in Kolkata by rain+ (https://freesound.org/people/rain+/sounds/548482/, CC-BY 4.0): vendor_kol
- foley cloth rustle.wav by martian (https://freesound.org/people/martian/sounds/19291/, CC0): cloth
- footstep on wood foley.wav by martian (https://freesound.org/people/martian/sounds/19292/, CC0): step_wood
- footsteps grass.wav by Yuval (https://freesound.org/people/Yuval/sounds/206030/, CC0): step_grass
- Footsteps on concrete by florianreichelt (https://freesound.org/people/florianreichelt/sounds/459964/, CC0): step_stone
- Footsteps-Mud&Grass by jonccox (https://freesound.org/people/jonccox/sounds/231317/, CC0): step_dirt
- Frogs Croaking / Night Atmosphere / Rain by Beetlemuse (https://freesound.org/people/Beetlemuse/sounds/523906/, CC0): frog
- FXSaSc Berlin Tram Train Ring Bell Alexanderplatz.wav by Profispiesser (https://freesound.org/people/Profispiesser/sounds/543825/, CC0): tram_bell
- G13-31-Model T.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/438013/, CC0): eng_car
- G14-16-Old Truck with Sputtering Idle.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/438085/, CC0): eng_lorry
- G15-11-Army Jeep Slow Idle.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/438106/, CC0): eng_lorry
- G37-09-Aah-Oo-Gah.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/438614/, CC0): horn
- G37-12-Assorted Car Horns.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/438617/, CC0): horn
- G56-20-Mid-Range Wind.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/438875/, CC0): amb_wind
- GALI KOLKATA.wav by amalapo (https://freesound.org/people/amalapo/sounds/195651/, CC0): amb_crowd
- Ghanta-Leather-Mallet-2015-05-16 by the_very_Real_Horst (https://freesound.org/people/the_very_Real_Horst/sounds/274316/, CC0): temple_bell
- Glass Break by unfa (https://freesound.org/people/unfa/sounds/221528/, CC0): glass
- Glass Smash.wav by chewiesmissus (https://freesound.org/people/chewiesmissus/sounds/244238/, CC0): glass
- goat.mp3 by saha213131 (https://freesound.org/people/saha213131/sounds/683259/, CC0): goat
- Group_of_Dogs_Barking.WAV by ivolipa (https://freesound.org/people/ivolipa/sounds/337101/, CC0): dog
- gun lee enfield 303 rifle clean shot.wav by kyles (https://freesound.org/people/kyles/sounds/450853/, CC0): shot_rifle
- Honk! (Vintage Bicycle Horn) by Breviceps (https://freesound.org/people/Breviceps/sounds/468441/, CC0): horn
- Hooded crow.wav by straget (https://freesound.org/people/straget/sounds/404687/, CC0): crow
- Horse Clip Clopping Downhill (stereo) by swiftoid (https://freesound.org/people/swiftoid/sounds/182504/, CC0): hoof
- horse neigh shortened.wav by shadoWisp (https://freesound.org/people/shadoWisp/sounds/269571/, CC0): whinny
- Horse_Whinny.wav by foxen10 (https://freesound.org/people/foxen10/sounds/149024/, CC0): whinny
- Immersion Procession by Calcuttan (https://freesound.org/people/Calcuttan/sounds/257759/, CC-BY 4.0): dhaak_kol
- india_calcutta_2018.wav by ganapataye (https://freesound.org/people/ganapataye/sounds/540916/, CC0): amb_crowd
- Indian Temple Bell.WAV by ganiket (https://freesound.org/people/ganiket/sounds/466652/, CC0): temple_bell
- Jungle in Maharashtra at night.m4a by Agim (https://freesound.org/people/Agim/sounds/417872/, CC0): amb_jungle
- Jungle, Tropical birds and insects by myrinvp (https://freesound.org/people/myrinvp/sounds/423711/, CC0): amb_jungle
- kaak.wav by Calcuttan (https://freesound.org/people/Calcuttan/sounds/136259/, CC0): crow
- Kenney Interface Sounds (kenney.nl, CC0): ui_click, ui_pickup
- Kenney RPG Audio (kenney.nl, CC0): cloth, coin, door, dryfire, reload, step_wood
- Klaxon.wav by davidou (https://freesound.org/people/davidou/sounds/88465/, CC0): horn
- Koel-01-44k.wav by ramblinglibrarian (https://freesound.org/people/ramblinglibrarian/sounds/460466/, CC0): koel
- Kolkata hawker call by rain+ (https://freesound.org/people/rain+/sounds/608761/, CC-BY 4.0): vendor_kol
- Kolkata hawker call by rain+ (https://freesound.org/people/rain+/sounds/608762/, CC-BY 4.0): vendor_kol
- Kolkata hawker call by rain+ (https://freesound.org/people/rain+/sounds/608764/, CC-BY 4.0): vendor_kol
- Kolkata hawker call by rain+ (https://freesound.org/people/rain+/sounds/608765/, CC-BY 4.0): vendor_kol
- Kolkata hawker call by rain+ (https://freesound.org/people/rain+/sounds/608766/, CC-BY 4.0): vendor_kol
- Kolkata hawker calling by rain+ (https://freesound.org/people/rain+/sounds/608760/, CC-BY 4.0): vendor_kol
- Kolkata hawker calling by rain+ (https://freesound.org/people/rain+/sounds/608763/, CC-BY 4.0): vendor_kol
- Kolkata market_ppl selling cloths_CsG.wav by csaszi (https://freesound.org/people/csaszi/sounds/450730/, CC0): amb_crowd, vendor
- LBS_FX DOG Small Alert Bark001.wav by LittleBigSounds (https://freesound.org/people/LittleBigSounds/sounds/163459/, CC0): dog
- Long Steamboat Whistle by Robo9418 (https://freesound.org/people/Robo9418/sounds/840325/, CC0): ship_horn
- Man hurt (OpenGameArt, CC0): hurt
- Market in India by florianreichelt (https://freesound.org/people/florianreichelt/sounds/434853/, CC0): amb_crowd
- Night cricket ambience.wav by Abinash87 (https://freesound.org/people/Abinash87/sounds/130412/, CC0): amb_night
- Night time crickets, distant dogs and traffic ambience.WAV by SukritSen (https://freesound.org/people/SukritSen/sounds/482687/, CC0): amb_night
- North India Countryside Birds chirping .WAV by Audiobaaz911 (https://freesound.org/people/Audiobaaz911/sounds/690626/, CC0): amb_birds
- old horse drawn carriage drives past by Garuda1982 (https://freesound.org/people/Garuda1982/sounds/631829/, CC0): hoof
- Paddle Steamer Ship taking off (24/48) by neilraouf (https://freesound.org/people/neilraouf/sounds/481793/, CC0): eng_boat
- Park Street Swing station mix (public-domain 78s, see Radio below): amb_jazz
- Pigeons flying by mcmikai (https://freesound.org/people/mcmikai/sounds/532180/, CC0): flutter
- Police in traffic whistle by erosax (https://freesound.org/people/erosax/sounds/846254/, CC0): whistle
- Pouring Tea into a cup in Morocco by florianreichelt (https://freesound.org/people/florianreichelt/sounds/469701/, CC0): pour
- puddle footsteps.wav by patchytherat (https://freesound.org/people/patchytherat/sounds/531566/, CC0): step_water
- puddlewalk.wav by j1987 (https://freesound.org/people/j1987/sounds/106395/, CC0): step_water
- qubodup Punch (OpenGameArt, CC0): punch, punch_hard
- R18-31-Old Car Ahooga Horn.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/480002/, CC0): horn
- R23-36-Water Against Wooden Boat.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/480838/, CC0): amb_river
- R25-11-1930s Urban Traffic.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/479574/, CC0): amb_traffic
- R27-34-Fuse Burning.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/483320/, CC0): fuse
- Rain and thunder Sound | Raw Sound by deep_ (https://freesound.org/people/deep_/sounds/740269/, CC0): amb_rain
- Rain On Fiber Roof at Night by Sagnik_Basu (https://freesound.org/people/Sagnik_Basu/sounds/398581/, CC0): amb_rain
- Rickshaw@FreeSchoolStreetJune252013_0002.aiff by Calcuttan (https://freesound.org/people/Calcuttan/sounds/245287/, CC-BY 4.0): rickshaw_bell
- Roar.wav by waxsocks (https://freesound.org/people/waxsocks/sounds/410343/, CC0): tiger
- running in grass by EvanSki (https://freesound.org/people/EvanSki/sounds/411148/, CC0): step_grass
- S07-22 Model T steady; clatters; could be film projector.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/675236/, CC0): eng_car
- S10-21 Pottery fall and breaks; several takes.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/675897/, CC0): clay_smash
- S23-36 Streetcar with bell and traffic.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/675315/, CC0): amb_traffic
- S35-07 Light traffic with a few streetcars; voices.wav by craigsmith (https://freesound.org/people/craigsmith/sounds/675037/, CC0): amb_traffic
- sfx_thunder blast.wav by bajko (https://freesound.org/people/bajko/sounds/399656/, CC0): thunder
- Shankh  Sound by rsn267 (https://freesound.org/people/rsn267/sounds/746592/, CC0): conch
- Ship Horn.mp3 by Grotelue (https://freesound.org/people/Grotelue/sounds/64601/, CC0): ship_horn
- short pigeon wing flap by zouzmusic (https://freesound.org/people/zouzmusic/sounds/414671/, CC0): flutter
- Single Goat Bleating 2x by Kinoton (https://freesound.org/people/Kinoton/sounds/581240/, CC0): goat
- Small Boat Wake on River lapping under Wooden Boardwalk by Alex_hears_things (https://freesound.org/people/Alex_hears_things/sounds/758858/, CC0): amb_river
- Small Brass Bells For Indian Dancers.wav by Calcuttan (https://freesound.org/people/Calcuttan/sounds/257914/, CC0): harness_bells
- Smash.ogg by egomassive (https://freesound.org/people/egomassive/sounds/536777/, CC0): wood
- Staten Island Ferry Horn (Close).mp3 by nathanvladimirovich (https://freesound.org/people/nathanvladimirovich/sounds/261847/, CC0): ship_horn
- Steam train arriving at station by richwise (https://freesound.org/people/richwise/sounds/871187/, CC0): train
- Steam whistle (OpenGameArt, CC0): steam_whistle
- steam-train-whistle.wav by gadzooks (https://freesound.org/people/gadzooks/sounds/188240/, CC0): steam_whistle
- Swishes (OpenGameArt, CC0): swing, whoosh
- tea.wav by stijn (https://freesound.org/people/stijn/sounds/22890/, CC0): pour
- TeaCup44.wav by ahill86 (https://freesound.org/people/ahill86/sounds/206171/, CC0): cup_clink
- temple_bell_002.wav by tec_studio (https://freesound.org/people/tec_studio/sounds/668647/, CC0): temple_bell
- TEVENY_Manuel_2019_whistle.wav by iut_Paris8 (https://freesound.org/people/iut_Paris8/sounds/466801/, CC0): whistle
- The Free Firearm Sound Library (OpenGameArt, CC0): shot_far, shot_pistol, shot_revolver, shot_rifle, shot_shotgun, shot_tommy
- thunder by netaj (https://freesound.org/people/netaj/sounds/193170/, CC0): thunder
- Thunder.ogg by lennyboy (https://freesound.org/people/lennyboy/sounds/244053/, CC0): thunder
- Tiger Roar by lauramellis (https://freesound.org/people/lauramellis/sounds/263115/, CC0): tiger
- Tram on San Francisco's Market Street by mhtaylor67 (https://freesound.org/people/mhtaylor67/sounds/237501/, CC0): eng_tram
- tram_hiroshima.wav by Heigh-hoo (https://freesound.org/people/Heigh-hoo/sounds/25824/, CC0): eng_tram
- wooden crokinole disc piece sliding and clashing.wav by 5ro4 (https://freesound.org/people/5ro4/sounds/701280/, CC0): carrom
- z-moo01.wav by Zozzy (https://freesound.org/people/Zozzy/sounds/59245/, CC0): cow
- ZONE_B_130208_VARANASI.WAV by zoneblanche (https://freesound.org/people/zoneblanche/sounds/414141/, CC0): amb_river

### Radio (assets/audio/music/radio_*.ogg)

Commercial 78 rpm records published 1902-1925: public domain in India (sound recordings, 60
years from publication) and in the United States (published before 1926); the compositions
are traditional or equally old. Transfers from archive.org (the Great 78 Project and the
Society of Indian Record Collectors uploads), band-limited and loudness-normalised.

- Gauhar Jan - 1 [01 - Track 01 - E 2590h multani - gokulgam ka chhora], Gramophone Co., Calcutta, c. 1902-1910 (https://archive.org/details/07-track-07_202009, public domain): radio radio_classical
- Gauhar Jan - 1 [02 - Track 02 - khayal jaunpuri - bichuva baje], Gramophone Co., Calcutta, c. 1902-1910 (https://archive.org/details/07-track-07_202009, public domain): radio radio_classical
- Miss Gauhar Jan.* – Krishna Madhev Ram Narayen - Malkosh. = कृष्ण माधव राम नरायण​ [A - Krishna Madhev Ram Narayen - Malkosh. = कृष्ण माधव राम नरायण​], Gramophone Co., c. 1905-1910 (https://archive.org/details/c_20230811_202308, public domain): radio radio_classical
- Janki Bai ‎– Sareng / Kalengra [HMV P 3552 GC 12 13290 Dolaye Jao Benia - Sareng - Jankibai of allahabad], Gramophone Concert GC 12-13290, c. 1908-1912 (https://archive.org/details/hmv-p-3552-gc-12-13290-dolaye-jao-benia-sareng-jankibai-of-allahabad, public domain): radio radio_classical
- Gauhar Jan ‎– दिलदार दुलारा तन मन धन करबान करुं / वारी जाऊं रे सांवर्या तुमपे वारना है [HMV P 26 GC 13870 -  Dildar Dulara Tan Man Dhan Sab Karban karun - gauhar jan], Gramophone Concert GC-13870, c. 1906-1910 (https://archive.org/details/hmv-p-26-gc-13870-dildar-dulara-tan-man-dhan-sab-karban-karun-gauhar-jan, public domain): radio radio_folk
- Miss Mulkajan – Mohe Tarap Rahi Jan Tose Khelu Holi [A - Mohe Tarap Rahi Jan Tose Khelu Holi - Hori], Beka Grand Record, c. 1906-1910 (https://archive.org/details/beka-grand-1580-mulkajan, public domain): radio radio_folk
- Tarana E Milli - Peara Saheb ‎– Dr. Iqbal's National Song [Peara Saheb Tarana e Milli from Suresh Chandvankar chino arab hamara_peara saheb_tarana-e-milli_1908], Gramophone Co., c. 1908-1913 (https://archive.org/details/peara-saheb-tarana-e-milli-from-suresh-chandvankar-chino-arab-hamara-peara-saheb-tarana-e-milli-1908, public domain): radio radio_folk
- I'LL SEE YOU IN MY DREAMS (Yo to veo en mis sueños) (BEN BERNIE AND HIS HOTEL ROOSEVELT ORCHESTRA), 1924-12-27 (https://archive.org/details/78_ill-see-you-in-my-dreams-yo-to-veo-en-mis-sueos_ben-bernie-and-his-hotel-roosev_gbia0204590a, public domain): radio radio_jazz
- NAUGHTY MAN (Picaron) (Fletcher Henderson and his Orchestra), 1924-11-07 (https://archive.org/details/78_naughty-man-picaron_fletcher-henderson-and-his-orchestra-redman-dixon_gbia0408573b, public domain): radio radio_jazz
- Where's My Sweetie Hiding? (Donde ha ido me dulcita) (Paul Van Loan and His Orchestra), 1924 (https://archive.org/details/78_wheres-my-sweetie-hiding-donde-ha-ido-me-dulcita_paul-van-loan-and-his-orchestr_gbia0221140b, public domain): radio radio_jazz
- Imperial Edward March (Sousa's Band), 1903 (https://archive.org/details/78_imperial-edward-march_sousas-band_gbia0057815a, public domain): radio radio_band
- Washington Post March (Sousa's Band), 1908-08-25 (https://archive.org/details/78_washington-post-march_sousas-band_gbia0426287a, public domain): radio radio_band
- El Capitan March (Sousa's Band), 1902 (https://archive.org/details/78_el-capitan-march_sousas-band_gbia0479040a, public domain): radio radio_band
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
