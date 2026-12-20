# Losin reef survey and game geometry

[Losin Northwest](sites/losin/38-losin-northwest.md) and [Losin South](sites/losin/39-losin-south.md) show two overlapping parts of one reef. Both use the same [underwater landforms](../src/sites/outer-gulf.js) with the beacon as their common reference. The relief between observations, small rock irregularities, coral locations and dive routes are estimates. Do not use these charts for navigation.

## What the surveys establish

| Field record | What the game uses | Remaining uncertainty |
| --- | --- | --- |
| [Thai Department of Marine and Coastal Resources, Losin protected area](https://projects.dmcr.go.th/miniprojects/173/description/48924) | A small rock rises about 3 m. Its exposed area is about 100 m², with a beacon approximately 10 m high. | Water height and small rock facets change the exposed footprint. |
| [DMCR, marine resources and environment at Losin, 2020, pp. 4–6](https://anyflip.com/wrgwc/cfvs/basic) | The sheltered south and west slopes carry about 200 m of reef. The exposed north and east sides have a much narrower, steep 20–30 m band. Shallow rock has scattered colonies. Branching and table corals flourish at 15–30 m on the sheltered sides. Sand and broken coral occur around 30 m. | Widths describe broad sectors. They cannot fix every spur, channel or boat drop. |
| [Yucharoen and colleagues, August 2017 transects](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2020.00130/full) | At 10 and 20 m, west and south stations showed dense *Acropora*. The eastern stations had more large *Porites* and *Pocillopora*. | Live cover of 77–97% on the four sheltered transects and 45–52% on the two eastern transects describes those samples only. Colony counts in the game measure something different. |
| [DMCR, 2021 field observations](https://www.dmcr.go.th/detailAll/53574/nws/22) | A damaged shallow western zone contrasted with better conditions below 10 m. The model leaves more space between shallow colonies. | Storm damage and recovery make a single fixed cover target unreliable. |
| [DMCR, June 2025 line intercept survey](https://www.dmcr.go.th/detailAll/77863/nws/) | The three prominent coral genera still included *Acropora*, *Porites* and *Pocillopora*. Damselfish were present. | The team still saw mortality from 2024. The game does not reconstruct bleaching history or individual damaged colonies. |

## 38 · Losin Northwest

From the table shelf, the route follows the western apron to a deeper fan garden. North of the beacon, the bottom drops from about 8 m at 12 m horizontal distance to about 38 m at 30 m. To the west, the bottom is still about 21 m deep at 180 m. The former broad northern shelf extended well beyond the reported cliff. The northern stop now sits on the near face. The exact patch of table corals is an interpretation of the western records.

## 39 · Losin South

The southern approach starts among branching colonies above the shallow shoulder. The shelf continues south, with a dense band of staghorn growth at mid-depth and a transition to fans and sediment farther down. The rim stop is now above a bottom of approximately 28 m, about 192 m south of the central rock. East of the rock the bottom already reaches roughly 30 m within 30 m horizontally. The orientation of the low southwest fingers remains illustrative.

The [reef generator](../src/marine/reef/coral.js) uses depth and exposure to distribute growth. [Regression tests](../tests/losin.test.js) sample the rendered height field, the beacon footprint, accessible chart stops and generated colonies. The two scenes share the same fine relief, including the sand and the edges of the reef, after aligning their beacon coordinates. Regression checks compare the depths and rock substrate in both views throughout the overlap. Individual colony layouts still differ.

## Wildlife observations

[DMCR’s island account](https://www.dmcr.go.th/detailAll/83817/nws/) describes butterflyfish, parrotfish and turtles around Losin. The [reef film at 1:07](https://www.youtube.com/watch?v=QXYmCHe0ze4&t=67s) shows fish gathering around coral heads. A [later view](https://www.youtube.com/watch?v=QXYmCHe0ze4&t=101s) shows a branching stand. Neither source establishes a northwest versus south difference in fish numbers or a probability of seeing large visitors. The two scenes share this evidence.

### Matching fish to the island survey

The [DMCR report, printed pp. 12–13 and Appendix A](https://anyflip.com/wrgwc/cfvs/basic) gives 116 species in its survey summary. The appendix combines records from 2015 and 2020. The [matching list](../src/marine/fish/losin-records.js) uses scientific names shared by the game and the island records. No annual trend, probability for a diver, or separate census of the two game windows is implied.

The 2020 account describes many small fish and comparatively few large predators. Wrasses and damselfish stand out, especially *Dascyllus reticulatus*. Both scenes now have small groups of this species around multiple coral heads. Their short patrols stay close to branching and table corals. The larger schools over the reef favour fusiliers. Trevallies still pass in the open water. The [four additional profiles](losin-fish.md) have separate identification notes. In-game movement, encounter timing and the number of individuals are estimates.

### What the four stars cover

The two maps use the footprint of the island and the orientation and extent of the northern and eastern drop versus the southern and western apron as layout checks. Depth checks cover the crest, the sloping shelf at the survey depth bands and the steep edge. Habitat checks compare hard coral stands with the shallower rock and the deeper transition to sediment. The wildlife check uses the island list, relative abundance of small reef fish, and the photographed assemblages. The survey did not measure a game route, the exact shape of each finger of reef or densities at the scale of individual coral heads.
