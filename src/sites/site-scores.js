import { specials, extraViews } from "./views.js";

// Ties share the midpoint of their ranks. Keep these in whole or half steps
// until the final conversion so equal sums stay equal across all categories.
function rank(scenes, measure) {
  const values = scenes.map(measure).sort((a, b) => a - b);
  const ranks = new Map();
  for (let i = 0; i < values.length; ) {
    let end = i;
    while (values[end + 1] === values[i]) end++;
    ranks.set(values[i], (i + end) / 2);
    i = end + 1;
  }
  return (scene) => ranks.get(measure(scene));
}

// Compare the playable scenes under the same conditions. Wildlife draws,
// weather and player progress never enter the calculation.
export function scoreSites(sites, inventory) {
  const scenes = sites.map((site) => {
    const [labels, swimmers, growth, forms] = inventory[site.index];
    const stops = [...site.points, specials[site.index], ...extraViews(site)];
    const depths = stops.map((point) => point[2]);
    const relief = (Math.max(...depths) - Math.min(...depths)) / site.maxDepth;
    return {
      id: site.index,
      labels,
      swimmers,
      growth,
      forms,
      stops: stops.length,
      relief,
    };
  });
  const max = (key) => Math.max(...scenes.map((s) => s[key])) || 1;
  const labels = max("labels"),
    swimmers = max("swimmers");
  const forms = max("forms"),
    growth = max("growth");
  const stops = max("stops"),
    relief = max("relief");
  // Compare the three categories separately so an enormous school alone
  // cannot displace the other two categories from the final rating.
  const wildlife = rank(
    scenes,
    (s) => s.labels / labels + Math.sqrt(s.swimmers / swimmers),
  );
  const scenery = rank(
    scenes,
    (s) => s.forms / forms + Math.sqrt(s.growth / growth),
  );
  const exploration = rank(
    scenes,
    (s) => s.stops / stops + Math.sqrt(s.relief / relief),
  );
  const score = rank(scenes, (s) => wildlife(s) + scenery(s) + exploration(s));
  const stars = (position) =>
    scenes.length < 2 ? 3 : 1 + (4 * position) / (scenes.length - 1);
  return new Map(
    scenes.map((s) => [
      s.id,
      {
        wildlife: stars(wildlife(s)),
        scenery: stars(scenery(s)),
        exploration: stars(exploration(s)),
        score: stars(score(s)),
      },
    ]),
  );
}
