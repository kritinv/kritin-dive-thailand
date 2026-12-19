import { test } from "node:test";
import assert from "node:assert/strict";
import { sitesForCountry, spreadDots } from "../src/sites/country-view.js";
import { mapEvidence } from "../src/sites/site-scores.js";
import { region, regions } from "../src/controls/navigation.js";
test("Top dives combines every region in each country in evidence order", () => {
  const ids = new Set();
  for (const mexico of [true, false]) {
    const list = sitesForCountry(mexico);
    assert.equal(list.length, mexico ? 3 : 45);
    for (const [i, site] of list.entries()) {
      if (i)
        assert.ok(mapEvidence(list[i - 1]).score >= mapEvidence(site).score);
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
  assert.equal(ids.size, 48);
});
test("regional lists only show the selected region", () => {
  for (const zone of regions) {
    const list = sitesForCountry(zone === "Baja California Sur", zone);
    assert.ok(list.length && list.every((o) => region(o) === zone));
  }
});

import { shoalRecords } from "../src/sites/shoal-records.js";
import { siteRosters } from "../src/sites/site-inventory.js";
test("every scene has a sourced school observation, and dense groups are a subset", () => {
  for (const mexico of [true, false]) {
    const list = sitesForCountry(mexico);
    for (const s of list) {
      const record = shoalRecords[s.index];
      assert.ok(record.text.length > 10);
      assert.equal(new URL(record.url).protocol, "https:");
    }
    assert.ok(list.some((s) => shoalRecords[s.index].dense));
    assert.ok(list.some((s) => !shoalRecords[s.index].dense));
  }
  assert.ok(siteRosters[46][0].includes("Tuna"));
  for (const label of ["Bigeye barracuda", "Pickhandle barracuda"])
    assert.ok(siteRosters[21][0].includes(label));
});
