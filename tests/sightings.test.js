import assert from "node:assert/strict";
import { test } from "node:test";
import { sites } from "../src/sites/sites.js";
import { siteRosters } from "../src/sites/site-inventory.js";
import { groupedLife, likelihood } from "../src/ui/sightings.js";

test("grouping keeps every modeled subject exactly once without mutating the atlas", () => {
  for (const site of sites) {
    const roster = siteRosters[site.index];
    const before = roster.flat();
    const groups = groupedLife(site);
    assert.ok(groups.every(([title, list]) => title && list.length));
    assert.equal(new Set(groups.map(([title]) => title)).size, groups.length);
    const names = groups.flatMap(([, list]) => list);
    assert.ok(
      names.some((name) => likelihood(site, name) !== "Unknown"),
      site.name,
    );
    assert.equal(new Set(names).size, names.length);
    assert.deepEqual(roster.flat(), before);
    assert.deepEqual(names.sort(), before.sort());
  }
});

test("the first section highlights big animals, independently of local frequency", () => {
  assert.equal(groupedLife({ index: 0 })[0][1][0], "Whale shark");
  assert.equal(groupedLife({ index: 45 })[0][1][0], "California sea lion");
  assert.equal(groupedLife({ index: 47 })[0][1][0], "Humpback whale");
  assert.equal(likelihood({ index: 47 }, "Humpback whale"), "Unknown");
  assert.equal(likelihood({ index: 45 }, "California sea lion"), "Regular");
  assert.equal(likelihood({ index: 0 }, "Whale shark"), "Occasional");
  assert.equal(likelihood({ index: 6 }, "Whale shark"), "Seasonal");
  assert.equal(likelihood({ index: 6 }, "Chevron barracuda"), "Regular");
  assert.equal(likelihood({ index: 6 }, "Pickhandle barracuda"), "Unknown");
  assert.equal(likelihood({ index: 0 }, "Bigeye snapper"), "Regular");
  assert.equal(likelihood({ index: 10 }, "Bigeye snapper"), "Unknown");
  assert.equal(likelihood({ index: 10 }, "Hawksbill turtle"), "Recorded");
  assert.equal(likelihood({ index: 46 }, "Pacific creolefish"), "Recorded");
  assert.equal(likelihood({ index: 47 }, "Pacific creolefish"), "Unknown");
});
