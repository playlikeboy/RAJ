# RAJ — Suryapur 1940

An open-world crime story set in a fictional port city of British India, 1940.
Third-person, 3D, runs in the browser. No download, no account.

**Play:** https://raj.campusloop.space

Arjun Rane comes home after two years in jail for a riot he did not start. The
Empire is at war, rice is rationed and the black market owns the city. Work for
the dock boss, the mill owner and the underground press, and decide whose side
you are on.

## What is in it

- A whole city: 144 blocks in 11 districts (docks, bazaar, mill lands, chawls,
  Civil Lines, the Fort, the railway junction, cantonment, a fishing village,
  the sea front and farmland), with a day and night cycle and monsoon rain.
- A 12-mission story with cutscenes, three employers and a finale on the pier.
- Eight vehicles: saloons, a Bentley roadster, lorries, tongas, police cars,
  the Black Maria and a limousine. Left-hand traffic.
- Fists, lathi, Webley revolver, Lee-Enfield rifle, Thompson gun, desi bombs.
- Police heat with five stars, arrests, road chases and the army at five stars.
- Shops: arms dealer, tailors (change clothes to lose the police), dhabas,
  garages and a safehouse where you save.
- Side work: tonga and taxi fares, 15 banned pamphlets to find.
- Keyboard and mouse on a computer, touch controls on a phone.
- All art is built in code and all sound is synthesised. There are no asset
  files, so the whole game is one HTML file and one script.

## Controls

| Key | Action |
| --- | --- |
| W A S D | Move / drive |
| Mouse | Look |
| Shift / Space | Sprint / jump (handbrake in a vehicle) |
| Left / right click | Attack or shoot / aim |
| 1–6, wheel, R | Weapons, reload |
| F / E | Enter or leave a vehicle / use |
| H / Q / T | Horn / radio / fare job |
| M / P | Map / pause |

## Develop

```sh
npm install
npm run dev     # serves on http://localhost:8000 and rebuilds on change
npm run build   # writes the minified game.js
```

The game is plain JavaScript modules in `src/`, bundled with esbuild.
Three.js is the only runtime dependency.

| File | What it holds |
| --- | --- |
| `src/world.js` | City generation, textures, collision, road grid |
| `src/actors.js` | Character models, pedestrians, combat AI |
| `src/vehicles.js` | Vehicle models, driving physics, traffic and chase AI |
| `src/game.js` | Player, camera, weapons, police heat, shops, sky |
| `src/missions.js` | Mission engine and the 12 story missions |
| `src/ui.js`, `src/audio.js` | HUD, minimap, menus; synthesised sound |

## Note

RAJ is a work of fiction. Suryapur and every person in it are invented.
