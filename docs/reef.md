# Reef growth and nudibranch field notes

Open **Macro life** with **Z** to visit a close-up subject. Press **Z** again to widen the view. The 45 scenes draw from [16 nudibranch models, two sea stars, a giant clam and four shrimp](../src/marine/macro/species/). Find the individual [reef models](../src/marine/reef/forms/) by growth form. The models are original procedural geometry. Photographs informed the designs and remain on their publishers’ sites.

## Nudibranchs

The [Thai Scuba photo archive](https://thai-scuba.com/wp/project/nudibranchs/) supplied the main visual comparisons. The new forms follow the photographed color patterns below. Individual animals vary. The game uses one representative pattern for each label.

| New model | What to look for |
| --- | --- |
| *Doriprismatica atromarginata* | A tall ivory body and a fine black line along the deeply folded mantle |
| *Goniobranchus fidelis* | An orange-red skirt separated from the cream back by a dark, scalloped seam |
| *Goniobranchus geminus* | Dark, white-ringed eyespots on a honey-colored mantle edged in yellow, lavender and white |
| *Goniobranchus sinensis* | Wine-colored rhinophores and plume, with a matching outer rim and yellow inner band |
| *Hypselodoris emma* | Slender purple lines and rust-orange rhinophores on a pale back |
| *Hypselodoris infucata* | A mottled blue-green mantle with yellow and dark speckles and red-tinted sensory clubs |
| *Hypselodoris* cf. *kanga* | Yellow and navy spots on powder blue, with dark gill stems. The Koh Tao identification is tentative. |
| *Hypselodoris tryoni* | Dark dots in light rings on a brown mantle, with a pale protruding tail |
| *Phyllidia coelestis* | Blue-gray ridges, black longitudinal bands and raised golden knobs down the centre |
| *Phyllidia elegans* | Pale lilac bumps with small yellow tips and dark diagonal lines at the flanks |
| *Phyllidiella nigra* | Closely spaced but individually raised pink bumps on a black mantle |
| *Pteraeolidia semperi* | An elongated body with paired clusters of blue cerata, banded oral tentacles and separate rhinophores |

These join *Jorunna funebris*, *Phyllidia varicosa*, *Phyllidia ocellata* and *Phyllidiella pustulosa*. The dorids with exposed gills have individual feather branches. Phyllidiids keep their gills beneath the mantle. The blue dragon has repeated clusters of cerata along its back.

### Distribution

[Mehrotra and colleagues’ Koh Tao inventory](https://doi.org/10.3897/zookeys.1042.64474) and [Koh Tao sighting records](https://en.seaslug.world/locations/1444) guide the Gulf selection. Shallow Koh Tao gardens favour *G. sinensis* and *P. elegans*. The offshore pinnacles include *H. tryoni* and the spotted *H.* cf. *kanga* form. The [Andaman film description](https://www.youtube.com/watch?v=5WkkJUDD4ao) places *G. geminus* at Richelieu Rock, and a [Mu Ko Lanta trip report](https://www.thesmilingseahorse.com/2026/trip-report-1st-8th-march-2026-south-north-andaman-expedition/) illustrates it on a sponge-covered reef. The blue dragon follows the archive's blue Andaman form.

Site assignments, depths and counts are illustrative. Regional records inform the pools. They cannot establish sightings at every generated site. On natural reefs, the game selects exposed rock with a clear camera approach. The two Losin scenes share the same regional pool.

### Hardeep

The [wreck references](hardeep.md) show growth on the upper steel. [Underwater Clicks](https://www.underwaterclicks.com/diving-samae-san-sattahip-thailand/) reports nudibranchs on the wreck. These sources do not identify all five modeled species there. The game distributes 21 additional animals on the upper port plating, prioritizing the edges of three breaks that admit light to the interior. It samples the actual steel triangles and checks the camera path. The five nudibranch shortcuts lead to the hull. The shrimp and tiled star shortcuts remain on nearby rock.

## Reef inventory

Each colony keeps its original `speciesIndex` for the [wildlife inventory](wildlife.md). Several growth forms share a category. The separate `renderIndex` is a local mesh slot and can vary between scenes.

| ID | Category | Growth forms |
| --- | --- | --- |
| 0 | Soft coral | Cauliflower branches and a folded [leather cap](https://aquarium.org/animals/sarcophyton-coral/) with a narrow stalk and individual crown polyps |
| 1 | Sea fan | Reticulated fans including broad peach and dark, pale-tipped forms |
| 2 | Branching coral | Staghorn, Losin antlers, compact cauliflower bushes and stout [finger-like colonies](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/acropora-gemmifera/) |
| 3 | Tube sponge | Hollow fluted barrels with pitted walls |
| 4 | Plate or table coral | Mushroom disks, cabbage coral, overlapping shelves, scalloped *Pavona* fronds, upright [folded leaves](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/pachyseris-foliosa/) and Losin tables |
| 5 | Anemone | Current-driven carpets with contrasting tentacle tips |
| 6 | Sea urchin | Dark long-spined urchins |
| 7 | Sea whip | Slender clustered whips |
| 8 | Massive coral | Thick-walled domes, *Porites* helmets, *Platygyra* maze corals, rounded heads and [coalescing lobes](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/porites-lobata/) |

Folded colonies are particularly common at Japanese Gardens, Hin Luk Bat and Hin Raab South. The latter two follow [photographs of the Koh Chang reefs](references-outer-gulf.md#site-photographs). Losin retains its dedicated branching forest and table distribution.

The shared texture stores cups with radial ridges, honeycomb walls, winding valleys and tissue pores. Each material combines different channels at three scales. The same filtered pattern perturbs the lighting up close. Colony positions seed differences in the stem shape and the alignment of the surface texture. Three detail levels share each growth form and crossfade as the diver approaches.

### Regional hard corals

The seven models in [hard-corals.js](../src/marine/reef/hard-corals.js) reuse existing habitat placements. Each changes the shape, pigmentation or texture of a subset of the original colonies. The percentages in the renderer are visual choices. The survey areas extend beyond the playable sites, and a growth form alone cannot establish species identity.

- **Mushroom disks** sit on gentler reef surfaces around Koh Tao, Rayong and Koh Chang. Their free-living form has one elongated mouth, an undercut margin and alternating radial ridges based on [*Fungia fungites*](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/fungia-fungites/). The plate category describes the outline here. Each disk models a solitary polyp.
- **Thick-walled domes** replace some of the larger massive corals in the Koh Tao area. [Scott and colleagues, table 2](https://www.scesap.org/ce_archive/ce2017/scott2017a.pdf#page=10) recorded *Diploastrea*, *Fungia* and *Pocillopora* among the island’s hard corals. The [*Diploastrea heliopora* description](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/diploastrea-heliopora/) informed the rounded envelope, low cones, small openings and muted green or cream pigment.
- **Cabbage coral** grows as folded, nested sheets in shallower parts of the eastern Gulf and southern Andaman scenes. The grey-green, curled leaves follow [*Turbinaria mesenterina*](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/turbinaria-mesenterina/). [Krabi reef-flat observations](https://ph02.tci-thaijo.org/index.php/RIST/article/view/264181) support this type in the southern Andaman. [The Mu Ko Samet and Mu Ko Chang survey](https://ph02.tci-thaijo.org/index.php/RIST/article/view/245003) recorded juvenile *Turbinaria*, *Fungia* and *Pocillopora*. Juvenile recruitment provides regional evidence only.
- **Cauliflower bushes** have short, crowded forklets and lateral bumps based on [*Pocillopora* morphology](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/pocillopora-damicornis/). A [Phuket study](https://doi.org/10.1002/ece3.10724) highlights the difficulty of assigning a species from the shape. At Losin the game mixes a few bushes into the antlers and increases their share on exposed eastern slopes. [Yucharoen and colleagues](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00130/full) describe that contrast between the dense western and southern stands and the exposed east.

### Losin Northwest and Losin South · 38 and 39

[Yucharoen and colleagues, figures 2 and 3](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00130/full) identified *Porites lutea* as a dominant species at Losin and recorded large *Porites* on the windward east. Look for **cream and ochre helmets** on the eastern slope of each scene, with scattered examples among the western antlers. The smooth crown, tightly packed cups and recessed foot follow the [*P. lutea* description](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/porites-lutea/). The proportion of helmets varies with simulated exposure. The survey does not locate individual heads.

### Koh Tao reefs · 13–19

[Scott and colleagues, table 2](https://www.scesap.org/ce_archive/ce2017/scott2017a.pdf#page=10) reported *Pavona* at 20.6% and *Platygyra* at 1.0% in the 2014 island survey. [Monchanin and colleagues](https://pure.rug.nl/ws/portalfiles/portal/856546696/1-s2.0-S0141113621002610-main.pdf) also found substantial differences between natural reefs and artificial substrates. These regional observations guide which forms are common. The colony counts and species examples below are illustrative.

- **Scalloped fronds** occupy shallow ledges down to 12 m, especially at Japanese Gardens and Aow Leuk. Seven pleated, two-sided blades spread from each colony. Fine rows follow the curved edges as in the [*Pavona cactus* morphology reference](https://www.marinespecies.org/aphia.php?p=taxdetails&id=207312). The green-brown blades narrow to a pale growing margin.
- **Maze corals** appear less frequently, among massive heads down to 18 m. Look for low, uneven crowns with brown ridges and green-grey valleys. The winding walls and irregular septa follow [*Platygyra daedalea*](https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/platygyra-daedalea/).

The three forms use the existing texture and three detail levels. A before-and-after generation check across the 11 Koh Tao and Losin scenes found unchanged colony counts, placement and category signatures, and matching random-generator state after placement. The new meshes had finite attributes and valid vertex indices at all three detail levels.

## Verification

All 41 scenes generated finite mesh attributes. The placement check found all 16 nudibranch labels with close-up shortcuts. At Koh Bon and Hin Muang the game now selects a smaller blue sea star when a broad, clear patch is unavailable. Both stars and all five Hardeep nudibranch shortcuts passed collision, line-of-sight and photo identification checks with the macro camera. Fish can still swim through the view.
