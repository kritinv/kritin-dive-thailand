import { test } from "node:test";
import assert from "node:assert/strict";
import {
  sitesForCountry,
  countries,
  countryOf,
  spreadDots,
  picks,
  highlights,
} from "../src/sites/country-view.js";
import { mapEvidence } from "../src/sites/site-scores.js";
import { region, regions } from "../src/controls/navigation.js";
test("Top dives combines every region in each country in editorial play order", () => {
  const ids = new Set();
  assert.ok(picks.every(([id]) => highlights.get(id)?.length > 4));
  assert.deepEqual(
    picks.map(([id]) => id).sort((a, b) => a - b),
    Array.from({ length: 53 }, (_, i) => i),
  );
  const options = {
    Thailand: [45, [0, 6, 4]],
    Mexico: [3, [45, 46, 47]],
    Maldives: [3, [48, 49, 52]],
    Indonesia: [2, [50, 51]],
  };
  for (const country of countries) {
    const list = sitesForCountry(country);
    assert.equal(list.length, options[country][0]);
    assert.deepEqual(
      list.slice(0, 3).map((o) => o.index),
      options[country][1],
    );
    for (const site of list) {
      assert.equal(countryOf(site), country);
      assert.ok(!ids.has(site.index));
      ids.add(site.index);
    }
    for (const [w, h] of [
      [310, 218],
      [616, 710],
      [360, 320],
    ]) {
      const dots = spreadDots(list, w, h);
      assert.equal(dots.length, list.length);
      for (const [i, p] of dots.entries()) {
        assert.ok(p.x > 0 && p.x < w && p.y > 0 && p.y < h);
        assert.ok(
          dots.slice(0, i).every((o) => Math.hypot(p.x - o.x, p.y - o.y) >= 14),
        );
      }
    }
  }
  assert.equal(ids.size, 53);
});
test("regional lists only show the selected region", () => {
  for (const zone of regions) {
    const list = countries.flatMap((name) => sitesForCountry(name, zone));
    assert.ok(list.length && list.every((o) => region(o) === zone));
    for (let i = 1; i < list.length; i++)
      assert.ok(mapEvidence(list[i - 1]).score >= mapEvidence(list[i]).score);
  }
});

import { shoalRecords } from "../src/sites/shoal-records.js";
import { siteRosters } from "../src/sites/site-inventory.js";
test("every scene has a sourced school observation, and dense groups are a subset", () => {
  for (const country of countries) {
    const list = sitesForCountry(country);
    for (const s of list) {
      const record = shoalRecords[s.index];
      assert.ok(record.text.length > 10);
      assert.equal(new URL(record.url).protocol, "https:");
    }
    assert.ok(list.some((s) => shoalRecords[s.index].dense));
    if (country !== "Indonesia")
      assert.ok(list.some((s) => !shoalRecords[s.index].dense));
  }
  assert.ok(siteRosters[46][0].includes("Tuna"));
  for (const label of ["Bigeye barracuda", "Pickhandle barracuda"])
    assert.ok(siteRosters[21][0].includes(label));
});
