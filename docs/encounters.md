# What varies between dives

**Seasonal** is the default. The dive starts in the current month in Thailand. A new dive draws its own visitors. A busy resident school can still be present when no jellyfish, sharks or turtles turn up. Use **F** to try another month or select **Showcase** to enable all the local groups. The fish slider changes their numbers. Use **Z** to see which close-ups are available on that dive.

The [model](../src/marine/encounters.js) starts with the animals assigned to the selected site. Presence is a draw for the whole group, with separate draws for individual moray shelters. Some smaller reef groups and macro subjects vary too. Sharks, rays and tuna use their own swimming routes. The large pelagic visitors start at different points on those routes. Remoras only appear with their host. A draw stays fixed when you turn, open the map, teleport or change graphics quality. A shared link preserves the draw on the same build.

## What the numbers mean

The [Thai shark study](https://www.sciencedirect.com/science/article/abs/pii/S0964569117310414) includes both successful and unsuccessful dives. Its pooled frequencies cover many sites and do not resolve local per-dive probabilities. The [large visitor notes](tuna.md) give the denominators and the [jellyfish notes](jellyfish.md) distinguish offshore recordings from coastal surveys. A seasonal concentration of reports may also reflect the times divers visited.

The following numbers are **game settings for presence somewhere on a map**. A swimmer may miss an animal that is present. No percentage in this table is a measured chance of seeing an animal on a real dive.

| Example | Model weight in Seasonal |
| --- | --- |
| Chumphon Pinnacle box jellyfish | 0.5% in February–June, 2.1% in January and July–September, 4.7% in October–December. Usually one if present. |
| Chumphon Pinnacle and Sail Rock whale shark | 8.9% in April–May and October–November, 2.5% in other months |
| Losin whale shark | 9.5% at either sector. The two maps depict one reef. |
| Losin Northwest manta | 0.4% on an offshore route |
| Koh Bon and Tachai mantas | 16.5% in February–April, 0.9% in June–September, 3.8% otherwise |
| Koh Tao hawksbill at Sattakut or White Rock | 1.4% |
| Red lionfish or devil firefish where supported | 28% on wrecks and 11.4% on reefs |

All other weights, group sizes, orientations and encounter times are design estimates. Absent evidence for seasonality, the model keeps a constant weight. It has no live sightings feed. The simulator does not model park access, daily tides, plankton blooms or the risk of contact with marine life. Do not use it for dive planning.

## 13, 16, 17, 18 · Green turtles around Koh Tao

[Black Turtle Dive](https://www.blackturtledive.com/koh-tao-marine-life/green-sea-turtle/) lists White Rock, Shark Island, Aow Leuk and Hin Wong. [Aow Leuk observations](https://www.snorkeling-report.com/spot/snorkeling-aow-leuk-koh-tao/) describe green turtles in the bay. The Hin Wong route extends the island record to the game’s pinnacle scene. These observations motivated separate green turtle routes at these four sites. The hawksbill has a different bill, shell and route.

## 6, 7, 10, 11, 12, 37, 38, 39 · Trevally schools

The [Australian Museum](https://australian.museum/learn/animals/fishes/bigeye-trevally-caranx-sexfasciatus-quoy-gaimard-1825/) and [Fishes of Australia](https://fishesofaustralia.net.au/Home/species/1654) describe the bigeye trevally’s dark lateral scutes, spot on the gill cover and pale fin tips. These guide the model wherever it is used. They identify visual features and cannot establish the number of fish at a Thai site.
