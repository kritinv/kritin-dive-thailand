import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sites } from "../src/sites/sites.js";
import { mapEvidence } from "../src/sites/site-scores.js";
import { sitesForCountry, countryOf } from "../src/sites/country-view.js";
import { region } from "../src/controls/navigation.js";
import { recordPath, stem } from "../src/sites/site-record.js";
import { addGuideCoverage, sitePath } from "../scripts/site-sources.js";

const readDoc = (name) =>
  readFileSync(new URL("../docs/" + name, import.meta.url), "utf8");

test("the atlas and score notes link to the same unique site records", () => {
  const notes = readDoc("site-scores.md");
  assert.equal(new Set(sites.map(recordPath)).size, sites.length);
  for (const site of sites) {
    const path = "sites/" + recordPath(site);
    assert.equal(sitePath(site), path);
    const { score, layout, depth, habitat, wildlife, note } = mapEvidence(site);
    const rank = sitesForCountry(countryOf(site)).indexOf(site) + 1;
    const row = [
      rank,
      `[${site.name}](${path})`,
      score.toFixed(1),
      layout,
      depth,
      habitat,
      wildlife,
      note,
    ];
    assert.ok(
      notes.split("\n").includes("| " + row.join(" | ") + " |"),
      site.name,
    );
  }
  assert.equal(
    stem({ name: "Twin Ships · T94 & T95", index: 44 }),
    "44-twin-ships-t94-t95",
  );
  assert.equal(
    stem({ name: "Chumphon Pinnacle", index: 6 }),
    "06-chumphon-pinnacle",
  );
});

test("Baja guides use written evidence without inventing film timestamps", () => {
  const notes = readDoc("baja.md");
  const coverage = new Map();
  const texts = new Map([["docs/baja.md", notes]]);
  addGuideCoverage(texts, coverage, sites);
  const baja = sites.filter((site) => region(site) === "Baja California Sur");
  assert.ok(baja.length);
  assert.equal(coverage.size, baja.length);
  for (const { index, name } of baja) {
    const record = coverage.get(index);
    assert.equal(record.kind, "guide");
    assert.equal(record.times, undefined);
    assert.equal(new URL(record.url).protocol, "https:");
    assert.ok(record.location.startsWith("baja.md#" + index + "--"));
    assert.ok(notes.includes("## " + index + " · " + name));
  }

  const film = { times: "1:34" };
  coverage.set(baja[0].index, film);
  addGuideCoverage(texts, coverage, sites);
  assert.equal(coverage.get(baja[0].index), film);
});

test("a guide cannot silently replace a missing Thai film or a different site", () => {
  const notes = readDoc("baja.md");
  for (const row of ["| 45 | El Bajo |", "| 6 | Chumphon Pinnacle |"]) {
    const wrong = notes.replace("| 45 | Los Islotes |", row);
    assert.throws(
      () =>
        addGuideCoverage(new Map([["docs/baja.md", wrong]]), new Map(), sites),
      /Check the site ID/,
    );
  }
});
