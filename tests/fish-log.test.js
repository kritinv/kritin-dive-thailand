import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fishIndex, matchesFish } from "../src/ui/fish-index.js";
import { fishSightings } from "../src/ui/fish-log.js";
import { habitat } from "../src/marine/thailand-habitats.js";
import { fieldPhotos } from "../src/ui/field-photos.js";
import { siteRosters } from "../src/sites/site-inventory.js";
import { packPhotos } from "../scripts/photo-pack.js";
import { recordInspection, logEntry } from "../src/ui/logbook.js";

const index = fishIndex();
test("all source records remain searchable and distinct from modeled encounters", () => {
  const sheets = index.entries.flatMap((r) => r.sheets);
  assert.equal(sheets.length, 439);
  assert.equal(new Set(sheets).size, 439);
  assert.equal(index.entries.filter((r) => r.sheets.length).length, 438);
  const galleries = index.entries.flatMap((r) => r.galleries);
  assert.equal(new Set(galleries).size, 32);
  assert.equal(galleries.length, 689);
  assert.equal(index.bySpecies.get("Stegastes lacrymatus").sheets.length, 2);
  for (const label of new Set(Object.values(siteRosters).flat(2)))
    assert.ok(index.byLabel.has(label), label);
  for (const row of index.entries) {
    if (habitat(row.id) === "Freshwater")
      assert.equal(row.sites.size, 0, row.id);
    for (const [site, label] of row.sites)
      assert.ok(siteRosters[site].flat().includes(label));
    for (const id of row.ids) assert.ok(matchesFish(row, id), id);
  }
  assert.ok(
    matchesFish(index.byLabel.get("Yellow boxfish"), "Ostracion cubicus"),
  );
  assert.ok(matchesFish(index.byLabel.get("Mural goby"), "Mule goby"));
  assert.equal(index.bySpecies.get("Rasbora cf. paucisqualis").photo, null);
});
test("reading the guide does not log a sighting, inspection and photos deduplicate across life stages", () => {
  const row = index.byLabel.get("Pinnate batfish");
  assert.equal(index.byLabel.get("Juvenile pinnate batfish"), row);
  const read = ({ index }) =>
    index === 10
      ? {
          species: ["Pinnate batfish"],
          inspected: ["Juvenile pinnate batfish"],
        }
      : {};
  const seen = fishSightings(index, read);
  assert.equal(seen.size, 1);
  assert.deepEqual([...seen.get(row)], ["HTMS Chang"]);
  const site = { index: 6 };
  recordInspection(site, "Bigeye trevally");
  recordInspection(site, "Bigeye trevally");
  assert.deepEqual(logEntry(site).inspected, ["Bigeye trevally"]);
});
test("each local photograph has attribution, a license and a byte-exact offline copy", () => {
  const packs = [];
  const files = packPhotos(fieldPhotos, (_, bytes) => packs.push(bytes) - 1);
  assert.ok(Object.keys(files).length >= 1000);
  const checked = new Set();
  for (const {
    file,
    title,
    source,
    author,
    license,
    licenseUrl,
  } of Object.values(fieldPhotos)) {
    assert.ok(author && title && license, file);
    assert.match(source, /^https:\/\//);
    assert.match(licenseUrl, /^https:\/\/creativecommons.org\//);
    if (checked.has(file)) continue;
    checked.add(file);
    const [n, offset, size] = files[file];
    const bytes = readFileSync(
      new URL("../assets/fish-photos/" + file, import.meta.url),
    );
    assert.ok(packs[n].subarray(offset, offset + size).equals(bytes), file);
  }
});
