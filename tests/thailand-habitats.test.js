import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canonical, fishAliases } from "../src/marine/fish-names.js";
import { habitat } from "../src/marine/thailand-habitats.js";

test("every reviewed Fishipedia entry has a salinity label", () => {
  const records = JSON.parse(
    readFileSync(
      new URL("../src/marine/thailand.json", import.meta.url),
      "utf8",
    ),
  );
  const uncertain = records
    .map((r) => r.scientificName)
    .filter((name) => habitat(name) === "Uncertain");
  assert.deepEqual(uncertain, ["Rasbora cf. paucisqualis"]);
  assert.equal(habitat("Betta splendens"), "Freshwater");
  assert.equal(habitat("Betta mahachaiensis"), "Mixed waters");
  assert.equal(habitat("Mobula alfredi"), "Marine");
  assert.equal(habitat("Inlecypris maetaengensis"), "Freshwater");
  assert.equal(habitat("Betta sp."), "Uncertain");
  assert.equal(habitat(""), "Uncertain");
});

test("scientific names resolve in one step without merging similar species", () => {
  for (const [alias, accepted] of Object.entries(fishAliases)) {
    assert.equal(canonical(alias), accepted);
    assert.equal(canonical(accepted), accepted);
  }
  assert.equal(canonical("Manta birostris"), "Mobula birostris");
  assert.equal(canonical("Chaetodon lineatus"), "Chaetodon lineolatus");
  assert.equal(canonical("Sphyraena quenie"), "Sphyraena qenie");
  assert.equal(canonical("Sphyraena putnamiae"), "Sphyraena putnamae");
  assert.equal(canonical("Aetobatus narinari"), "Aetobatus narinari");
  assert.equal(canonical("Aetobatus ocellatus"), "Aetobatus ocellatus");
  assert.equal(
    canonical("Rasbora cf. paucisqualis"),
    "Rasbora cf. paucisqualis",
  );
  assert.equal(canonical(""), "");
});
