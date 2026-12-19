# Kritin Dive Thailand

Founded by **Kritin** · [Play on GitHub Pages](https://kritinv.github.io/kritin-dive-thailand/) · [Browse all 41 site records](docs/sites/README.md)

Board **Kritin’s Fin & Tonic**, take the helm or join a five-person dive. Explore 41 scenes across eight Thai regions. Press **Space** for a giant stride. The team enters in sequence and descends together. Follow the yellow tank or take control with WASD. **Y** resumes the guided tour and **N** changes divers.

[HTMS Sattakut](https://kritinv.github.io/kritin-dive-thailand/?site=HTMS%20Sattakut) has a busy stern, yellow fusilier schools and groupers in two rooms. Press **0** for a wide wreck view and **7** or **8** for the two interiors. [The boat guide](docs/boats.md) explains the crew, movement, docking and shortcuts.

![Chumphon Pinnacle](assets/previews/06-chumphon-pinnacle.jpg) ![Hardeep](assets/previews/40-hardeep-ss-suddhadib.jpg)

## Run locally

Use Node.js 22 or newer and npm. The game runs in a browser with WebGL 2.

```sh
npm ci
npm run build
npm test
```

Open **dist/index.html** directly. The build embeds the game, textures, fonts and previews in a single HTML file. A local server gives the dive log a stable origin.

```sh
python3 -m http.server 4179 --bind 127.0.0.1 --directory dist
```

Open [the region map](http://127.0.0.1:4179/?scene=regions) or use an exact site name to start aboard, for example [Losin South](http://127.0.0.1:4179/?site=Losin%20South).

## Try Hardeep

[Start on deck by the bow](http://127.0.0.1:4179/?site=Hardeep%20%C2%B7%20SS%20Suddhadib) in third person. The descent rope leads to a steamer on its starboard side. Press **2** to look into the Cathedral, **7** to look up the line, **8** for the two wartime remnants or **9** for the ray. **Z** opens the macro subjects, including nudibranchs on the upper steel. The lamp starts on at this wreck.

## Controls

| Action | Keyboard or pointer |
| --- | --- |
| Swim, back kick or move sideways | W, S, A, D or the touch stick |
| Ascend or descend while swimming | Hold E or Q, ↑ or ↓, or the depth buttons |
| Look around | Drag, turn with ← and →, or tilt with I and K |
| Surface by the boat | B |
| Board from the water or take and leave the helm | G |
| Walk or enter the water | WASD on deck. Space starts a group giant stride |
| Follow the guide or explore | Y toggles automatic swimming. Manual input takes control |
| Play as any group member | N cycles through four divers and the guide |
| Start or stop engine | I at the helm. Turn on sound with the speaker button |
| Throttle and steer | W and S, A and D. X stops and K docks |
| Sail between sites | M, then Sail beside another site in the same region |
| First or third person | V. Third person is the default. Scenic views use a close camera, and 0 restores the chosen perspective |
| Push water and scatter nearby fish | X underwater or Push |
| Flood and clear the mask | U or Mask, then U or Clear to drain it |
| Hardeep descent line, wartime remnants and ray | 7, 8 and 9 |
| Change speed | R cycles 1×, 2×, 4× and 8×. Shift gives a temporary boost |
| Set density, water clarity, current, buoyancy and light | F |
| Region map and local chart | M and T |
| Return to entry or visit the highlight | 0 and 6 |
| Visit landmarks | 1–5 or select a numbered marker on the chart |
| Macro view, torch, photo and dive log | Z, L, C and J |
| Hide instruments or pause | H and Esc |

The player is scaled to 1.65 m from crown to heel, with fins beyond that length. In neutral trim, breathing moves the body up and down over a 5.7-second cycle. Adjust buoyancy drift to simulate a slow rise or descent. Fish settings start at 100% for a particularly busy day at each site. Selecting a different site restores that site's defaults. Photos and dive logs stay in browser storage.

The diver and four companions use the same motion and fin-stroke functions. A water push travels in the direction of view. Small fish split around it and regroup. The mask interaction temporarily switches to first person. Fin kicks near soft sediment lift particles that drift in the local current. These effects are game approximations.

## What the scenes represent

The game uses metre-scale procedural geometry with reconstructed viewpoints. Fish schools steer within paths shaped around reefs and wrecks. Neighbours influence speed and spacing and react to nearby divers. A school may revisit a route. Larger encounters and their arrival times are staged. The two Losin entries represent different sectors of one reef.

Water conditions, animal numbers, growth forms and local charts are estimates. The terrain, wreck interiors, shorelines and boat passages are approximations. Camera colour grading, lighting, tides and season all affect the references. **This is a game. Never use it for dive planning, wreck navigation or training.**

- [Geography and moorings](docs/geography.md), [coasts](docs/coast.md), [wreck interiors](docs/wrecks.md) and [shoals, groupers and turtles](docs/sattakut.md) explain how the references influenced each model.
- [Wildlife inventory and site previews](docs/wildlife.md) maps each animal label, reef category and featured viewpoint to the scenes. Run `npm run inventory` after changing habitats or placement and `npm run check:inventory` to verify the committed report.
- [Sites 0–19](docs/references-gulf.md), [sites 20–29](docs/references-andaman.md) and [sites 30–40](docs/references-outer-gulf.md) include footage observations, timestamps and location uncertainties.
- The [source index](docs/sources.md) groups film samples, visibility presets and links by site. The [review queue](docs/review-queue.md) records pending leads. Run `npm run sources` after changing sources and `npm run check:sources` to verify the index.
- [Hardeep](docs/hardeep.md), [fish](docs/fish.md), [reef growth and nudibranchs](docs/reef.md) and [water visibility](docs/visibility.md) explain which model choices have supporting evidence.
- [Research and asset credits](docs/credits.md) covers external sources, models and licenses.

## Project layout

| Folder | Contents |
| --- | --- |
| assets/maps | Clipped coastline used by the region selector |
| assets/previews | In-game JPEGs named by stable site ID and name |
| assets/textures | Rock and sand surfaces and rock normal map |
| docs/sites | Regional indexes and 41 individual site records with footage, reports, visibility, entry and route notes |
| src/sites | Entries, guided routes, site definitions, five landmarks per site, focus cameras, terrain features and wreck models |
| src/marine/fish | Body geometry, species definitions, material shaders, school placement, paths and neighbour steering |
| src/marine/reef | Colony geometry, regional palettes, habitat distributions and current animation |
| src/marine | Macro animals, turtles, rays, lionfish, morays and reef sharks |
| src/controls, src/divers | Swimming physics, navigation, conditions, diver rigs, bubbles and breath sound |
| src/environment, src/boats | Water, coast, seafloor, lighting, boat geometry and animation |
| src/ui | Chart, region atlas, instruments, local dive log and styles |
| scripts, tests, docs | Wildlife audit, regression tests and source notes |

The game entry point is `src/game.js`. Build tooling lives in `build.js`. Model geometry and material programs are generated from the source in these folders. No external model downloads or API keys are needed to play.
