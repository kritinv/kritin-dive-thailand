import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { sites } from "../src/sites/sites.js";
import { siteEvidence } from "../src/sites/site-evidence.js";
import { recordPath } from "../src/sites/site-record.js";
import { mapEvidence, aspects } from "../src/sites/site-scores.js";

test("every map has a cited assessment and a local caveat", () => {
  assert.equal(Object.keys(siteEvidence).length, sites.length);
  const notes = new Set();
  for (const site of sites) {
    const entry = mapEvidence(site);
    for (const key of Object.keys(aspects)) {
      assert.ok(
        Number.isInteger(entry[key]) && entry[key] >= 1 && entry[key] <= 5,
        site.name,
      );
    }
    assert.ok(entry.note.length > 30, site.name);
    notes.add(entry.note);
    assert.ok(
      existsSync(new URL("../docs/sites/" + recordPath(site), import.meta.url)),
      site.name,
    );
  }
  assert.equal(notes.size, sites.length);
});
test("the four evidence categories count equally and do not depend on the amount of game content", () => {
  for (const site of sites) {
    const { layout, depth, habitat, wildlife, score } = mapEvidence(site);
    assert.equal(score, (layout + depth + habitat + wildlife) / 4);
    assert.equal(
      score,
      mapEvidence({ index: site.index, points: [], maxDepth: 0, fish: 0 })
        .score,
    );
  }
  assert.ok(
    mapEvidence({ index: 10 }).score > mapEvidence({ index: 33 }).score,
  );
});

test("the first ten reviews link local evidence to all four in-game assessments", () => {
  const reviews = readFileSync(
    new URL("../docs/site-review.md", import.meta.url),
    "utf8",
  )
    .split(/^## /m)
    .slice(1);
  for (let id = 0; id < 10; id++) {
    const site = sites.find((s) => s.index === id);
    const review = reviews.find((text) =>
      text.startsWith(id + " · " + site.name + "\n"),
    );
    assert.ok(review?.includes("(sites/" + recordPath(site) + ")"), site.name);
    const values = mapEvidence(site);
    const summary = Object.entries(aspects)
      .map(([key, label]) => label + " " + values[key])
      .join(" · ");
    assert.ok(review.includes(summary), site.name);
    const hosts = new Set(
      [...review.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(
        ([, url]) => new URL(url).hostname,
      ),
    );
    assert.ok(hosts.size >= 2, site.name);
  }
});
