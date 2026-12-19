import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { build } from "esbuild";
import { sites } from "../src/sites/sites.js";

test("the 48 sites select 28 distinct detail tiles from 32 terrain images", async () => {
  const files = readdirSync("assets/textures").filter((name) =>
    name.endsWith(".jpg"),
  );
  assert.equal(files.length, 32);
  const base = ["rock.jpg", "rock-normal.jpg", "sand.jpg", "coralline.jpg"];
  const details = files.filter((name) => !base.includes(name));
  const { outputFiles } = await build({
    entryPoints: ["src/environment/surfaces.js"],
    bundle: true,
    format: "esm",
    write: false,
    outdir: "web",
    assetNames: "[name]",
    loader: { ".jpg": "file" },
  });
  const code = outputFiles.find((file) => file.path.endsWith(".js"));
  const { detailLayer, loadSurfaces } = await import(
    "data:text/javascript;base64," +
      Buffer.from(code.contents).toString("base64")
  );
  const choices = new Set(sites.map((site) => detailLayer(site.index)));
  assert.deepEqual(choices, new Set(details.map((name) => "./" + name)));
  assert.notEqual(
    detailLayer(38),
    detailLayer(39),
    "Losin table and branch beds",
  );
  assert.notEqual(detailLayer(6), detailLayer(7), "Chumphon and Sail Rock");
  const loaded = [],
    disposed = [];
  const surfaces = await loadSurfaces(undefined, {
    async loadAsync(url) {
      loaded.push(url);
      return { dispose: () => disposed.push(url) };
    },
  });
  assert.equal(loaded.length, 4);
  for (const id of [0, 1, 2, 3, 4, 5, 43, 6]) await surfaces.prepare(id);
  assert.equal(loaded.length, 11, "site 43 shares a tile with 0");
  assert.equal(surfaces.strata.size, 6);
  assert.deepEqual(disposed, [detailLayer(1)]);
  assert.ok(surfaces.strata.has(detailLayer(0)));
  assert.ok(surfaces.strata.has(detailLayer(6)));
  const jpeg = files.map((name) => readFileSync("assets/textures/" + name));
  for (const [i, image] of jpeg.entries()) {
    assert.equal(image.readUInt16BE(), 0xffd8, files[i]);
    assert.equal(image.readUInt16BE(image.length - 2), 0xffd9, files[i]);
    for (let j = 0; j < i; j++) assert.ok(!image.equals(jpeg[j]), files[i]);
  }
});
