# Dive scores

The regional atlas rates the content of each playable scene from **1.0 to 5.0 stars**. The scale covers all regions together, so a 4.2 in Chumphon means the same as a 4.2 in the Andaman Sea. A score near 3.0 places a scene near the middle of the catalogue. Hover over the stars to see the three category ratings. Screen readers can also read the breakdown.

| Component   | Two equally weighted measures                                                                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wildlife    | Distinct animal labels, including macro subjects and any pink anemonefish pool, and total swimming animals in the inventory.                                                |
| Scenery     | Number of populated reef forms and combined seabed and hull growth placements.                                                                                              |
| Exploration | Number of named chart stops, including special views and wreck interiors, and the span between the shallowest and deepest stops as a fraction of the scene’s maximum depth. |

The [calculation](../src/sites/site-scores.js) divides each measure by the largest value across all sites. It takes the square root of the ratios for swimmer count, growth count and relative depth span to soften the influence of extreme values. Each category ranks sites by the sum of its two adjusted measures.

All three category ranks carry equal weight. The game adds those ranks and orders the totals from lowest to highest. Each position on the resulting list maps to `1 + 4 × position / (site count − 1)`, starting at position zero. Category ratings use the same scale. Ties share the midpoint of their positions. A single site receives 3.0. The atlas rounds only the displayed values to one decimal place.

The [inventory](wildlife.md) uses full Showcase populations. The scores stay fixed when the player changes season, fish density or visibility. Adding sites or updating the inventory can shift the rankings. Hand-placed details outside the inventory do not count. These game ratings say nothing about public reviews, real dive conditions or the chance of seeing wildlife.

Run `npm run inventory` to refresh [the atlas data](../src/sites/site-inventory.js) and the wildlife report together. Use `npm run check:inventory` to verify both files.
