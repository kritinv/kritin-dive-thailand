import { losinRecords } from "../marine/fish/losin-records.js";
import { scientific } from "./inspection.js";
import { siteRosters } from "../sites/site-inventory.js";

// Local reports, independent of Showcase populations and Seasonal weights.
// Every entry has a corresponding locality and reference in docs/sightings.md.
const reports = new Map();
function record(ids, label, ...names) {
  for (const id of ids) {
    if (!reports.has(id)) reports.set(id, new Map());
    for (const name of names) reports.get(id).set(name, label);
  }
}
record(
  [0],
  "Regular",
  "Bigeye trevally",
  "Bigeye snapper",
  "Two-spot banded snapper",
  "Harlequin shrimp",
  "Soft coral",
  "Anemone",
);
record([0], "Seasonal", "Glassfish");
record([0], "Occasional", "Whale shark");
record([1, 2, 4, 5], "Seasonal", "Oceanic manta ray");
record([1], "Regular", "Soft coral");
record([2], "Recorded", "Giant moray");
record([3], "Regular", "Great barracuda", "Sea fan");
record([4, 5], "Regular", "Soft coral");
record([6, 7, 12], "Seasonal", "Whale shark");
record([6, 7, 8, 12, 22], "Regular", "Anemone");
record([6, 7, 12], "Regular", "Chevron barracuda");
record([7], "Regular", "Longfin batfish");
record([8], "Regular", "Sea fan", "Soft coral");
record([8, 22], "Regular", "Leopard shark");
record([11, 12, 40, 44], "Regular", "Yellowtail barracuda");
record([12], "Regular", "Sea fan", "Sea whip");
record(
  [13],
  "Regular",
  "Titan triggerfish",
  "Green sea turtle",
  "White-eyed moray",
);
record([17, 20, 21], "Regular", "Blacktip reef shark");
record([20], "Regular", "Hawksbill turtle");
record([21], "Regular", "Leopard shark");
// Two views of one survey area. The appendix establishes presence.
// The report separately describes D. reticulatus as abundant and frequent.
for (const id of [38, 39]) {
  for (const name of siteRosters[id][0]) {
    const binomial =
      name === "Pink anemonefish" ? "Amphiprion perideraion" : scientific(name);
    if (losinRecords.has(binomial)) record([id], "Recorded", name);
  }
}
record([38, 39], "Regular", "Reticulate dascyllus");
record([38, 39], "Regular", "Whale shark");
record([39], "Regular", "Branching coral");
record([40, 44], "Regular", "Soft coral");
record([40], "Regular", "Sea whip", "Tube sponge");
record([45], "Regular", "California sea lion");

// A film, a site guide or a one-off survey can verify local presence
// without supporting any claim about the frequency of future sightings.
record([9], "Recorded", "Yellowtail barracuda", "Soft coral");
record([10], "Recorded", "Hawksbill turtle");
record([14], "Recorded", "Pink anemonefish", "Anemone");
record([15, 24, 34, 35], "Recorded", "Plate or table coral");
record([16], "Recorded", "Titan triggerfish", "Green sea turtle");
record([18], "Recorded", "Sea fan", "Sea whip", "Pink anemonefish", "Anemone");
record([19], "Recorded", "Blue-ringed angelfish");
record([23], "Regular", "Soft coral");
record([24], "Recorded", "Anemone");
record([41], "Regular", "Anemone");
record([41], "Recorded", "Black coral");
record([28, 41, 42], "Recorded", "Orange cup coral");
record([41], "Recorded", "Pink anemonefish", "Sea fan");
record([25, 28, 33], "Recorded", "Branching coral");
record([26], "Regular", "Sea fan", "Giant moray");
record(
  [26],
  "Recorded",
  "Moorish idol",
  "Titan triggerfish",
  "Clown triggerfish",
  "Soft coral",
);
record([27], "Occasional", "Chevron barracuda");
record([28, 29, 31, 32], "Recorded", "Sea fan");
record([30, 32, 43], "Recorded", "Sea urchin");
record([31, 32], "Recorded", "Sea whip");
record([34], "Recorded", "Whale shark");
record([35], "Recorded", "Soft coral", "Green sea turtle");
record([36], "Recorded", "Soft coral", "Hawksbill turtle");
record([37], "Regular", "Anemone", "Sea whip");
record([37], "Occasional", "Whale shark");
record([42], "Regular", "Anemone");
record([42], "Recorded", "Wiebel’s butterflyfish", "Pink anemonefish");
record([46], "Recorded", "Pacific creolefish", "Finescale triggerfish");
record([47], "Recorded", "Yellow snapper", "Sea fan");

// Additional named school observations in docs/shoal-records.md.
record([14, 19], "Recorded", "Yellowtail barracuda");
record([21], "Recorded", "Bigeye barracuda", "Pickhandle barracuda");
record([46], "Recorded", "Tuna");
record([47], "Recorded", "Bigeye trevally");
record([48, 49, 51], "Recorded", "Grey reef shark");
record([48, 51], "Recorded", "Whitetip reef shark");
record([48], "Recorded", "Soft coral");
record([49], "Recorded", "Bigeye trevally", "Plate or table coral");
record([50], "Recorded", "Glassfish", "Sea fan");

export function likelihood(site, name) {
  return reports.get(site.index)?.get(name) ?? "Unknown";
}

record([52], "Rare", "Scalloped hammerhead shark");
record(
  [52],
  "Recorded",
  "Grey reef shark",
  "Whitetip reef shark",
  "Bigeye trevally",
);

const highlights = [
  "Scalloped hammerhead shark",
  "Humpback whale",
  "Whale shark",
  "Oceanic manta ray",
  "California sea lion",
  "Munk's pygmy devil ray",
  "Bottlenose dolphin",
  "Grey reef shark",
  "Whitetip reef shark",
  "Ocellated eagle ray",
  "Leopard shark",
  "Blacktip reef shark",
  "Hawksbill turtle",
  "Green sea turtle",
  "Bluespotted ribbontail ray",
  "Giant grouper",
  "Giant trevally",
  "Great barracuda",
  "Humphead wrasse",
  "Dogtooth tuna",
  "Tuna",
];
const featured = new Map(highlights.map((name, i) => [name, i]));
const schools =
  /barracuda|trevally|fusilier|snapper|glassfish|silversides|scad|rainbow runner|batfish|schooling bannerfish|creolefish/i;
const hunters =
  /grouper|hind$|moray|lionfish|devil firefish|coral trout|lyretail$|krait/i;
const colorful =
  /anemonefish|clownfish|butterflyfish|angelfish|bannerfish|triggerfish|puffer|parrotfish|moorish idol/i;
const otherReef = new Set(["Sea urchin", "Anemone", "Tube sponge"]);

// The display order is a browsing preference. Keep a recognizable animal
// such as a great barracuda in one section only, even when several fit.
export function groupedLife(site) {
  const [swimmers, macro, reef] = siteRosters[site.index];
  const groups = [
    ["Big encounters", []],
    ["Schools", []],
    ["Reef predators", []],
    ["Colourful reef fish", []],
    ["Other reef fish", []],
    ["Corals", []],
    ["Macro life", []],
    ["Other marine life", []],
  ];
  for (const name of swimmers) {
    let group = 4;
    if (featured.has(name)) group = 0;
    else if (schools.test(name)) group = 1;
    else if (hunters.test(name)) group = 2;
    else if (colorful.test(name)) group = 3;
    else if (/jellyfish|sea nettle/i.test(name)) group = 7;
    groups[group][1].push(name);
  }
  for (const name of reef) groups[otherReef.has(name) ? 7 : 5][1].push(name);
  groups[6][1].push(...macro);
  groups[0][1].sort((a, b) => featured.get(a) - featured.get(b));
  const unknown = (name) => Number(likelihood(site, name) === "Unknown");
  for (const [, names] of groups.slice(1)) {
    names.sort((a, b) => unknown(a) - unknown(b) || a.localeCompare(b, "en"));
  }
  return groups.filter(([, names]) => names.length);
}
