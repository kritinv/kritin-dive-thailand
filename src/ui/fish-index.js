import thailand from "../marine/thailand.json" with { type: "json" };
import archive from "../marine/thai-scuba.json" with { type: "json" };
import { canonical, fishAliases } from "../marine/fish-names.js";
import { sites } from "../sites/sites.js";
import { siteRosters } from "../sites/site-inventory.js";
import { scientific } from "./inspection.js";
import { photoRecord } from "./local-photos.js";

// Non-profile animals and macro subjects with species-specific models.
// A group label like "Tuna" must never resolve to a particular tuna.
const known = {
  "Munk's pygmy devil ray": "Mobula munkiana",
  "White-eyed moray": "Gymnothorax thyrsoideus",
  "Devil firefish": "Pterois miles",
  "Giant moray": "Gymnothorax javanicus",
  "Red lionfish": "Pterois volitans",
  "Hawksbill turtle": "Eretmochelys imbricata",
  "Green sea turtle": "Chelonia mydas",
  "Banded sea krait": "Laticauda colubrina",
  "Blacktip reef shark": "Carcharhinus melanopterus",
  "Bluespotted ribbontail ray": "Taeniura lymma",
  "White-spotted jellyfish": "Phyllorhiza punctata",
  "California sea lion": "Zalophus californianus",
  "Humpback whale": "Megaptera novaeangliae",
  "Banded coral shrimp": "Stenopus hispidus",
  "Blue sea star": "Linckia laevigata",
  "Tiled sea star": "Fromia monilis",
  "Harlequin shrimp": "Hymenocera picta",
  "Skunk cleaner shrimp": "Lysmata amboinensis",
  "Durban dancing shrimp": "Rhynchocinetes durbanensis",
  "Maxima clam": "Tridacna maxima",
};
const otherGroups = new Set([
  "anemones",
  "clams",
  "coral",
  "jellyfish",
  "nudibranchs",
  "sea-cucumber",
  "sea-stars",
  "shrimps",
  "turtles",
]);
const animal =
  /turtle|krait|jellyfish|dolphin\b|humpback whale|sea lion|sea nettle/i;
const normal = (str) =>
  str
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]/g, "");
export const sourceCount = {
  thailand: thailand.length,
  archive: archive.length,
};

export function createFishIndex() {
  const bySpecies = new Map(),
    byLabel = new Map();
  function add(id, fish) {
    const key = canonical(id);
    if (!bySpecies.has(key))
      bySpecies.set(key, {
        id: key,
        fish,
        names: new Set(),
        ids: new Set([key]),
        sites: new Map(),
        sheets: [],
        galleries: [],
        labels: new Set(),
      });
    const row = bySpecies.get(key);
    row.ids.add(id);
    return row;
  }
  // Only the generated encounter roster can put a subject at a dive site.
  for (const site of sites) {
    const groups = siteRosters[site.index];
    groups.forEach((group, index) => {
      for (const label of group) {
        const id = scientific(label) || known[label] || label;
        const row = add(id, index === 0 && !animal.test(label));
        if (label !== id) row.names.add(label);
        row.labels.add(label);
        byLabel.set(label, row);
        if (!row.sites.has(site.index)) row.sites.set(site.index, label);
      }
    });
  }
  for (const record of thailand) {
    const row = add(record.scientificName, true);
    if (record.name) row.names.add(record.name);
    if (record.alias) row.ids.add(record.alias);
    row.sheets.push(record.slug);
  }
  for (const { scientificName, name, group } of archive) {
    const row = add(scientificName, !otherGroups.has(group));
    if (name) row.names.add(name);
    row.galleries.push(group);
  }
  for (const [alias, id] of Object.entries(fishAliases))
    bySpecies.get(id)?.ids.add(alias);
  const entries = [...bySpecies.values()];
  for (const row of entries) {
    row.title = row.names.values().next().value || row.id;
    row.photo = photoRecord(...row.ids, ...row.labels);
    row.search = [...row.ids, ...row.names, ...row.galleries]
      .map(normal)
      .join(" ");
  }
  byLabel.set("Mule goby", byLabel.get("Mural goby"));
  if (byLabel.has("Mural goby"))
    byLabel.get("Mural goby").search += " mulegoby";
  return { entries, byLabel, bySpecies };
}
let index;
export function fishIndex() {
  return (index ??= createFishIndex());
}
export function matchesFish(row, search) {
  return row.search.includes(normal(search));
}
