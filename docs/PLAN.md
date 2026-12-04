# RAJ: Calcutta 1940 — game plan

This is the plan that every agent works from. Read it whole before you
touch code. Section 8 says which files you own.

## 1. The pitch

A third-person open-world crime story in the browser, set in Calcutta in
1940. The Second World War has started in Europe, the city is the
Empire's second city, and everything from rice to kerosene to a
policeman's silence has a black-market price.

The game should feel like a film you are inside, and every five minutes
of play should give a streamer something worth clipping: a tram chase
through a crowded crossing, a rooftop escape over washing lines, a
kidnapping that goes wrong in a gali, a boat chase on the Hooghly at
dusk, a fight in a chai shop.

Honest limits (keep these in mind, never promise past them):

- It runs in a browser tab with WebGL. It will not match a AAA console
  game made by hundreds of artists. Our target is "the best-looking,
  most alive browser open world", built from good free (CC0) assets,
  physically based materials, real lighting and post-processing.
- Every asset must be CC0 or similarly free for commercial use, or made
  in code. Record the source and licence in `assets/CREDITS.md`.
- Total download for the first playable screen: under 40 MB. Zones
  stream later if needed.

## 2. Setting: Calcutta, 1940 (fictionalised)

Real places, invented people. No real historical person appears or is
named. Landmarks are real so the city feels true.

| Zone (layout id) | What it is in 1940 | What the player does there |
| --- | --- | --- |
| `howrah` (west bank) | Howrah Station, the red-brick terminus; coolies, steam engines | Prologue, train arrivals, a train heist |
| `river` | The Hooghly: country boats, steam launches, ferry ghats, the old pontoon bridge, the new cantilever bridge half built (opened 1943) | Boat chases, smuggling, climbing the bridge works |
| `burrabazar` | Dense wholesale market, Marwari gaddis, narrow galis, carts, rooftops | Hafta, chases on foot, the Seth's empire |
| `kumartuli` | Idol-makers' lanes by the river, clay Durga figures drying | Hide-outs, Durga Puja finale |
| `college_st` | Bookstalls, coffee house, students, banned pamphlets | The press, Mira's network |
| `dalhousie` | Writers' Building, Lalbazar police headquarters, GPO dome, tank square | Police, the Raj's offices, heists |
| `tiretta` | Chinatown: tanneries, Chinese breakfast stalls, gambling dens | Smugglers, the opium trade |
| `chowringhee` | Grand hotels, Esplanade tram depot, cinemas, Angrez shops | Clubs, the Colonel, cars |
| `maidan` | The huge green, Fort William by the river, racecourse, Victoria Memorial in white marble | Races, the Fort, open-ground fights |
| `park_st` | Restaurants, jazz bands, Anglo-Indian homes, Christian cemetery | Night missions, nightclub |
| `kalighat` | Temple lanes, ghats, pilgrims, flower sellers | A chase, a hide-out |
| `kidderpore` | The docks: steamers, godowns, cranes, sailors | Smuggling, the finale fight |
| `sealdah` | Second station, refugees, carts | Arrivals, a kidnapping |
| `village` (east, beyond the salt lakes) | A Bengal village: paddy, ponds, banana and coconut palms, mud-and-thatch huts, a zamindar's house | The zamindar chapter |
| `sundarbans` (south-east) | Mangrove forest, tidal creeks, mud banks, a tiger | Smugglers' camp, a rescue |

Signature details the city must have everywhere:

- Galiyaan: lanes 3 to 5 m wide between three-storey houses with
  balconies, shutters, washing lines, wires, hand pumps, cycles, a cow.
- Nukkad chai: a chai walla on a corner with a coal stove, a kettle,
  clay kulhars, a bench where three men argue over a newspaper. The
  player can sit, buy chai and listen to gossip (mission hints).
- Trams on the main avenues, hand-pulled rickshaws, horse-drawn
  carriages, black Austin-style taxis, army lorries, bicycles.
- Shop signs in Bengali, Hindi, Urdu and English, period ads (cigarettes,
  hair oil, cinemas), election and protest posters.
- Weather and time: humid haze by day, golden dusk on the river,
  monsoon storms with wet reflective streets, gas lamps at night.

## 3. Story

Player character: **Arjun Sen**, 28, ex-dock worker, back from three
years in Alipore Jail for a strike riot he did not start.

People:

- **Imran Qureshi** — Arjun's oldest friend, taxi driver, comic relief,
  knows every gali.
- **Bhola Da (Bholanath Ghosh)** — boss of the Burrabazar coolies and
  the river. Rough, loyal, old-fashioned.
- **Seth Dhanraj Bhatia** — grain and cloth trader, hoarder, financier
  of half the city's black market. The main villain.
- **Mira Chatterjee** — schoolteacher at a girls' school, runs an
  underground press in College Street.
- **Inspector Harold Pike** — Special Branch, Lalbazar. Paid by the Seth.
- **Colonel Reginald Ashcroft** — Fort William supply officer, sells
  army stores to the Seth. The British antagonist.
- **Lin Mei** — runs a gambling den in Tiretta Bazaar, trades in
  information.
- **Zamindar Kalikrishna Roy** — the village landlord in the Seth's
  pocket.
- **Rangoon Jack** — a trafficker who works the docks and the
  Sundarbans creeks.

Theme: who owns a city. Every chapter offers a side, and money always
looks like the easier choice.

## 4. Chapters and missions

Each mission has a type tag so the mix stays varied: DRIVE, CHASE,
FIGHT, STEALTH, KIDNAP, RESCUE, ESCORT, HEIST, RACE, BOAT, TALK,
DEFEND, DESTROY. Every mission must contain at least one "clip moment"
(listed as ★).

### Prologue — Homecoming
1. **Howrah Platform** (TALK, DRIVE) — off the train at dawn, Imran's
   taxi, drive across the pontoon bridge. ★ the half-built bridge
   towering in the mist.
2. **Gali Lessons** (FIGHT) — the moneylender's men at your mother's
   door in a Burrabazar gali. Tutorial fight. ★ a man thrown through a
   chai stall.

### Chapter 1 — Burrabazar
3. **Nukkad Gossip** (TALK) — the chai shop: learn about Bhola Da.
4. **Coolie Wages** (HEIST, DRIVE) — steal a lorry of Manchester cloth
   from the riverside godown.
5. **Hafta** (FIGHT) — break the Kaala Paani gang in the cloth market.
   ★ a fight across a rooftop.
6. **Rooftop Run** (CHASE) — chase a pickpocket with Bhola Da's ledger
   over rooftops and washing lines.
7. **The Munim** (KIDNAP) — kidnap the Seth's accountant from his gaddi,
   bundle him into a taxi, get him to the ghat before the police
   cordon closes. ★ escape through a gali too narrow for the police car.

### Chapter 2 — The River
8. **Country Boat** (BOAT) — run contraband up the Hooghly at night.
9. **Steam and Silver** (HEIST) — rob the payroll from the Night Mail at
   Howrah. ★ jump from the train onto a moving lorry.
10. **Ghat Ambush** (DEFEND) — hold the ghat when the Seth's men come.
11. **Launch Chase** (BOAT, CHASE) — catch Rangoon Jack's launch under
    the bridge works. ★ the launch slams into a pontoon.

### Chapter 3 — College Street
12. **Ink** (DRIVE) — deliver Mira's banned bulletins before the
    patrols.
13. **The Raid** (DEFEND) — Pike raids the press; defend it.
14. **Coffee House** (STEALTH) — follow a Special Branch informer
    through the bookstalls without being seen.
15. **Lalbazar** (RESCUE, STEALTH) — get a captured student out of the
    police lock-up. ★ walk out in a stolen police uniform.

### Chapter 4 — Chowringhee
16. **The Club** (STEALTH) — get into an Angrez club as a waiter,
    photograph the Colonel's deal with the Seth.
17. **Tram Chase** (CHASE) — the photographs are stolen; chase the thief
    on the Esplanade tram line. ★ ride on the tram roof.
18. **The Race** (RACE) — the Seth's wager: race a British officer round
    the Maidan.
19. **The Colonel's Aide** (KIDNAP) — kidnap Ashcroft's aide-de-camp at
    the Park Street jazz club for the supply ledgers. ★ out through the
    kitchen into the rain.
20. **Fort William** (HEIST) — steal an army lorry of rifles from the
    Fort.

### Chapter 5 — Tiretta and the Docks
21. **Lin Mei's Price** (TALK, FIGHT) — a gambling-den brawl.
22. **Opium Godown** (DESTROY) — burn the Seth's opium at Kidderpore.
23. **Black Maria** (RESCUE, CHASE) — Imran is arrested; stop the prison
    van.
24. **Missing Girls** (RESCUE) — Rangoon Jack's traffickers have
    taken girls from Sealdah; free them from a dock warehouse.
25. **Mira Taken** (KIDNAP, CHASE) — Ashcroft has Mira kidnapped from
    her school. Chase the car through the city. ★ end of the chapter:
    the car escapes onto a launch.

### Chapter 6 — The Village and the Sundarbans
26. **Paddy and Ledger** (TALK, DRIVE) — the village where the Seth
    hoards grain; meet the farmers.
27. **The Zamindar** (STEALTH, KIDNAP) — kidnap the zamindar from his
    house during the night and make him sign the grain over.
28. **Into the Mangroves** (BOAT) — follow the creeks to Rangoon Jack's
    camp. ★ a tiger on the mud bank.
29. **Jungle Camp** (STEALTH, FIGHT) — clear the camp.
30. **Mira** (RESCUE, ESCORT) — free Mira and escape by boat at dawn.

### Chapter 7 — Durga Puja (finale)
31. **Pandal** (TALK) — the city celebrates; plan the end.
32. **Kidnap the Inspector** (KIDNAP) — take Pike during the Puja
    crowds to trade for the truth.
33. **Four Fires** (DESTROY) — burn the Seth's four hoards.
34. **Immersion Night** (CHASE) — the Seth flees in the immersion
    procession traffic. ★ chase through drums, dhaak and crowds.
35. **The Last Tide** (FIGHT) — Kidderpore docks, the Colonel's men and
    Pike's police; the confrontation on the steamer.
36. **Epilogue** — choose: hand the Seth to the mill hands or take his
    gold. Two endings.

### Side content
- Sawari: taxi, rickshaw and tonga fares.
- Banned pamphlets (30) and old film posters (20) to collect.
- Chai shop gossip at every nukkad: random hints and jokes.
- Street fights, arm wrestling, tram-surfing challenges, kite flying on
  rooftops, a boat race on the river.
- Wanted system from Constable to Army, with lathi charges at low heat.

## 5. Systems

Movie feel and streamability:
- Cinematic camera: mission cutscenes with letterbox, cuts, slow pushes.
- Photo mode and director mode: free camera, depth of field, filters,
  time of day, hide HUD.
- Clip recorder: one key saves the last 30 seconds as a video file, and
  record mode records until stopped (MediaRecorder on the canvas plus
  game audio). Streamer mode turns off licensed-sounding music.
- Funny, reliable physics moments: ragdoll-style falls, stalls that
  break, carts that spill.

Characters:
- Real skinned humans with skeletal animation (CC0 Quaternius Universal
  Base Characters + Universal Animation Library, same rig): idle,
  walk, run, sprint, punch combo, kick, aim, shoot, reload, hit
  reactions, deaths, sit, drink chai, talk gestures, carry, drive pose.
- Period clothing by region masks and attached garments: kurta, dhoti,
  sari, lungi, Gandhi cap, turban, police uniform with red turban, British
  khaki, sola topi, suits, memsahib dresses.
- Ambient life: chai wallas serving, vendors calling, people sitting on
  benches and rooftops, children playing gali cricket, beggars, sadhus,
  cows, dogs, crows, goats.

Vehicles: trams on fixed lines, hand-pulled rickshaws, tongas,
taxis, saloons, roadsters, lorries, army lorries, police cars, the
Black Maria, steam launches, country boats, bicycles.

World and rendering:
- Physically based materials (CC0 Poly Haven textures), HDRI sky
  lighting, soft shadows, bloom, ambient occlusion, colour grading,
  fog and haze, wet-street reflections in rain, water with reflections.
- Realistic trees with wind (procedural trees + CC0 plant models),
  instanced grass with wind, mangroves, paddy, banana and coconut palms.
- Quality presets (Low/Medium/High/Ultra) chosen automatically from
  frame time and settable in the menu.

Sound: recorded CC0 effects (guns, punches, footsteps by surface,
engines, tram bells, horns, whistles), zone ambience (bazaar crowd,
river horns, jungle birds, rain), period music and a radio with
generated tracks.

UI: creative typography (self-hosted OFL fonts), fullscreen button, a
chapter and mission select once played, settings, subtitles.

### Interiors, pickups, weapons and items

Enterable places (doors with an "E — enter" prompt, interiors built
seamlessly in the world or as small streamed rooms; never a loading
screen longer than a blink):

- Arjun's home (safehouse: save, sleep, wardrobe, stash), Imran's
  garage, Bhola Da's godown office, Mira's press (basement), Lin Mei's
  gambling den, the Seth's gaddi and mansion, chai shops and dhabas,
  a cinema hall (lobby), a pawn shop, a tailor, an arms dealer's back
  room, a pharmacy (dawakhana), a barber, a temple courtyard, the Park
  Street jazz club, the police thana and Lalbazar lock-up, Writers'
  Building corridors, a dock warehouse, a railway carriage, the
  zamindar's house, a village hut, the smugglers' jungle camp.
- Random houses: 1 in 5 doors in galis opens into a lived-in room
  (bed, trunk, almirah, shrine, kitchen) with loot and residents who
  react.

Pickups and physics props: anything small can be picked up (E),
carried, thrown (left click while carrying) or used: bottles, bricks,
kulhars, chairs, crates, sacks, fruit, cricket bats, lathis, lanterns.
Thrown props knock people down. Stalls, carts and crates break.

Weapons (found in the world, dropped by enemies, bought, or stolen):

| Class | Weapons |
| --- | --- |
| Melee | fists, brass knuckles, chakku (knife), khukri, lathi, cricket bat, iron rod, bottle (breaks), chair (breaks), sword (talwar, rare) |
| Pistols | Webley revolver, Colt 1911, Mauser C96 (broom-handle) |
| Long guns | double-barrel shotgun, Lee-Enfield rifle, hunting rifle with scope |
| Automatic | Thompson gun, Bren light machine gun (army, late game) |
| Thrown | desi bomb, Mills grenade, molotov (kerosene bottle), smoke bomb, bricks and bottles |
| Tools | rope and sack (kidnapping), lockpick, wire cutters, crowbar, camera (missions and photo mode), binoculars, lantern / torch |

Items and inventory (weapon wheel on Tab or a long press):
- Food and chai heal; bandages and the dawakhana's medicine heal more.
- Disguises: coolie, police constable, waiter, British officer, sadhu.
  Disguises lower suspicion in matching places.
- Money, keys (doors, cars, safes), ledgers and letters (mission items),
  pamphlets and posters (collectibles), newspapers (headlines change
  with the story).
- A stash at each safehouse.

### Manual
A full illustrated player manual lives in `docs/MANUAL.md` and is built
to `docs/RAJ-Manual.pdf` by `npm run manual`. Every change that adds or
changes a feature updates the manual in the same commit, and the PDF is
pushed to GitHub with it.

## 6. Art direction

Warm, humid, saturated but not cartoon. Reference palette: sun-bleached
yellow and ochre plaster, red brick, green shutters, white colonial
stucco, black wrought iron, wet grey stone, river silver-brown, mangrove
green. Faces and hands believable from three metres away. Nothing should
read as blocks.

Typography: display titles in Rozha One (high-contrast, poster-like),
condensed HUD numerals in Teko, body text in Martel or Hind. Devanagari
and Bengali where text is in those scripts (Noto Sans Bengali).

## 7. Architecture

- `src/core/` (owner: lead): the system registry (`register()`), asset
  loader with progress, shared state `G`.
- Every feature area lives in its own folder and registers itself:
  `register({ name, order, preload, init, update, lateUpdate, render })`.
  `src/systems.js` imports every area; each area already has a stub.
- The map contract is `src/map/layout.js` (zones, river, avenues,
  named places) and `src/map/nav.js` (navigation API). Other areas only
  use these APIs, never world internals.
- Assets live in `assets/<area>/`. Record every source in
  `assets/CREDITS.md` with URL and licence.

The navigation API (`src/map/nav.js`), which every area may use:

```js
navStep(x, z, tx, tz)            // next waypoint toward a target along roads/galis
wanderNext(state)                // pavement wandering for pedestrians: state {x,z,node,prev}
pavementPoint(cx, cz, rMin, rMax)// a random walkable pavement point or null
trafficSpawn(cx, cz, rMin, rMax) // { x, z, heading, edge, dir } on a road lane or null
trafficNext(edge, dir)           // { edge, dir } to continue on at the end of an edge
lanePoint(edge, dir, s)          // { x, z, heading } at distance s along the lane
PLACES                           // name -> { x, z, heading? }
```

## 8. Ownership (one agent per row)

| Agent | Owns | Delivers |
| --- | --- | --- |
| city | `src/world.js`, `src/map/*`, `src/city/*`, `assets/city/` | The Calcutta map from `layout.js`, buildings with PBR materials, galis, chai stalls, landmarks, river, bridges, ghats, docks, collision, nav graph, minimap |
| nature | `src/nature/*`, `assets/nature/` | Trees with wind, grass, the village zone, the Sundarbans zone, mangroves, paddy, ponds, the Maidan's lawns, animals in the wild (tiger, birds) |
| chars | `src/chars/*`, `assets/chars/` | Skinned humans, clothing, animation controller, ragdoll-like deaths, face/skin materials, LOD |
| life | `src/life/*` | Ambient life: chai wallas, vendors, sitters, gali cricket, cows, dogs, crows; crowd reactions; nukkad chai interaction and gossip |
| vehicles | `src/vehicles.js`, `src/vehicles/*`, `assets/vehicles/` | Period vehicle models, trams, rickshaws, boats, bicycles, better driving and traffic on the nav graph |
| render | `src/render/*`, `assets/render/` | HDRI sky, time of day, post-processing, shadows, rain and wet streets, water shader, quality presets |
| audio | `src/audio.js`, `src/audio/*`, `assets/audio/` | Recorded SFX bank, zone ambience, music, radio, mixing |
| ui | `src/ui.js`, `src/ui/*`, `index.html`, `assets/fonts/` | Typography, HUD, menus, fullscreen, settings, chapter select, photo/director mode, clip recorder, subtitles |
| story-a | `src/missions.js`, `src/missions/engine.js`, `src/missions/ch0-3.js` | Mission engine extensions (kidnap, carry, escort, stealth, boat, train) and missions 1–15 |
| story-b | `src/missions/ch4-7.js` | Missions 16–36, the endings |
| interiors | `src/interiors/*`, `assets/interiors/` | Doors, enterable rooms and buildings listed above, furniture, residents' reactions, loot spots |
| items | `src/items/*`, `assets/items/` | Pickup / carry / throw props, breakables, all weapons and tools above (models, stats, effects), inventory and weapon wheel logic, disguises, stash |

`src/game.js`, `src/actors.js`, `src/main.js`, `src/state.js`: the lead
merges changes. If you need a change there, keep it small, mark it with
`// [area]` and say so in your report.

## 9. Quality bar and tests

- `npm run build` must pass. No console errors on load and in a 60 s
  headless run.
- Each area adds a test scene: `?test=<area>` in the URL loads straight
  into a view that shows the area's work, for screenshots.
- Use the headless browser recipe in `docs/TESTING.md`. Machines are
  shared: run one browser at a time per agent, never `pkill` by pattern,
  only kill PIDs you started.
- Desktop target: 60 fps on a mid laptop at Medium. Phones: Low preset.
