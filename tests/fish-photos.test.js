import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fishPhotos } from "../src/ui/fish-photos.js";

test("the field guide ships real JPEGs with complete Commons attribution", () => {
  const directory = new URL("../assets/fish-photos/", import.meta.url);
  const checked = new Map();
  for (const [key, photo] of Object.entries(fishPhotos)) {
    assert.match(photo.file, /^[a-z0-9-]+\.jpg$/, key);
    if (checked.has(photo.file)) {
      assert.deepEqual(photo, checked.get(photo.file), key);
      continue;
    }
    const bytes = readFileSync(new URL(photo.file, directory));
    assert.equal(bytes.readUInt16BE(0), 0xffd8, key);
    assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9, key);
    assert.ok(photo.author?.trim() && !/[<>]/.test(photo.author), key);
    assert.match(photo.title, /\.jpe?g$/i, key);
    assert.equal(
      photo.source,
      "https://commons.wikimedia.org/wiki/File:" +
        encodeURIComponent(photo.title.replaceAll(" ", "_")),
      key,
    );
    assert.match(
      photo.license,
      /^(Public domain|CC0(?: 1\.0)?|CC BY(?:-SA)? [1-4]\.[05](?: [A-Z]{2})?)$/,
      key,
    );
    assert.match(
      photo.licenseUrl,
      /^https:\/\/creativecommons\.org\/(?:licenses\/by(?:-sa)?|publicdomain\/(?:mark|zero))\//,
      key,
    );
    checked.set(photo.file, photo);
  }
});

test("featured animals resolve by exact name and archived aliases share a reference", () => {
  for (const key of [
    "Caranx sexfasciatus",
    "Rhincodon typus",
    "Balistoides viridescens",
    "Acropora millepora",
  ]) {
    assert.ok(fishPhotos[key]?.file, key);
  }
  assert.ok(fishPhotos["Amphiprion perideraion"]);
  assert.deepEqual(
    fishPhotos["Amphiprion peridaraion"],
    fishPhotos["Amphiprion perideraion"],
  );
});
