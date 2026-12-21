import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { build } from "esbuild";
import { sites } from "../src/sites/sites.js";

test("53 sites use all 64 terrain images with two bounded detail caches", async () => {
  const files = readdirSync("assets/textures").filter((name) =>
    name.endsWith(".jpg"),
  );
  assert.equal(files.length, 64);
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
  const { detailLayer, microLayer, loadSurfaces, cover } = await import(
    "data:text/javascript;base64," +
      Buffer.from(code.contents).toString("base64")
  );
  const choices = new Set(sites.map((site) => detailLayer(site.index)));
  const micro = new Set(sites.map((site) => microLayer(site.index)));
  assert.equal(choices.size, 28);
  assert.equal(micro.size, 32);
  assert.deepEqual(
    new Set([...choices, ...micro]),
    new Set(details.map((name) => "./" + name)),
  );
  const pairs = sites.map(
    ({ index }) => detailLayer(index) + microLayer(index),
  );
  assert.equal(new Set(pairs).size, sites.length);
  const bytes = [...micro].reduce(
    (n, tile) => n + readFileSync("assets/textures/" + tile).length,
    0,
  );
  assert.ok((4 * bytes) / 3 < 10_000_000, "offline base64 budget");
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
  const relief = surfaces.grains.image.data;
  assert.equal(relief.byteLength, 512 * 512 * 4);
  for (const layer of [0, 2]) {
    let raised = 0;
    for (let i = layer; i < relief.length; i += 4)
      if (relief[i] > 100) raised++;
    assert.ok(raised > 500 && raised < (512 * 512) / 2);
  }
  const cuts = surfaces.fractures.image.data;
  let recessed = 0,
    rimmed = 0;
  for (let i = 3; i < cuts.length; i += 4) {
    if (cuts[i] < 64) recessed++;
    if (cuts[i] > 192) rimmed++;
  }
  assert.ok(
    recessed > 2000 && rimmed > 2000,
    "signed pocket detail in the existing fracture texture",
  );
  // The near mesh samples the second mip level. A raised lip should
  // still be visible on either side of the broader openings there.
  const { width } = surfaces.fractures.image;
  const size = width / 4;
  const filtered = new Float32Array(size * size);
  for (let y = 0; y < width; y++)
    for (let x = 0; x < width; x++)
      filtered[(y >> 2) * size + (x >> 2)] +=
        cuts[4 * (y * width + x) + 3] / 16;
  let openings = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (i % size < 2 || i % size >= size - 2) continue;
    if (filtered[i] < 110 && filtered[i - 2] > 160 && filtered[i + 2] > 160)
      openings++;
  }
  assert.ok(openings > 200, "rimmed pockets persist after mip filtering");
  // Four filtered texels cover about 10 cm on granite. Shallow scars
  // that size should survive between the smaller, isolated bores.
  let scars = 0,
    quiet = 0;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let recessed = true,
        untouched = true;
      for (let j = 0; j < 4; j++) {
        const h = filtered[y * size + ((x + j) % size)];
        recessed &&= h < 114;
        untouched &&= h === 128;
      }
      if (recessed) scars++;
      if (untouched) quiet++;
    }
  assert.ok(scars > 1200, "continuous undercuts");
  assert.ok(quiet > 6800, "bare areas remain between scars");
  for (const id of [0, 1, 2, 3, 4, 5, 43, 6]) await surfaces.prepare(id);
  assert.equal(loaded.length, 19, "site 43 shares only its coarse tile with 0");
  assert.equal(surfaces.strata.size, 6);
  assert.equal(surfaces.micro.size, 6);
  assert.deepEqual(disposed, [microLayer(0), detailLayer(1), microLayer(1)]);
  assert.ok(surfaces.strata.has(detailLayer(0)));
  assert.ok(surfaces.strata.has(detailLayer(6)));
  assert.ok(surfaces.micro.has(microLayer(6)));
  await surfaces.prepare(6);
  assert.equal(loaded.length, 19, "revisiting a site skips both decodes");
  const planes = sites.map(({ index }) => {
    const material = { userData: {} };
    cover(material, surfaces, true, index);
    const shader = { uniforms: {}, vertexShader: "", fragmentShader: "" };
    material.onBeforeCompile(shader);
    const plane = shader.uniforms.rockJoints.value.toArray();
    assert.ok(plane.every(Number.isFinite));
    return plane.join();
  });
  assert.equal(new Set(planes).size, sites.length);
  const wallMaterial = { userData: {} };
  cover(wallMaterial, surfaces, false, 6);
  const bareKey = wallMaterial.customProgramCacheKey();
  wallMaterial.userData.rootShade = true;
  assert.notEqual(wallMaterial.customProgramCacheKey(), bareKey);
  const wall = {
    uniforms: {},
    vertexShader: "#include <begin_vertex>",
    fragmentShader: "#include <normal_fragment_maps>",
  };
  wallMaterial.onBeforeCompile(wall);
  assert.match(wall.vertexShader, /wallContact=rootShade/);
  assert.match(wall.fragmentShader, /\*wallContact/);
  for (const ground of [true, false]) {
    const material = { userData: {} };
    cover(material, surfaces, ground, 6);
    const shader = {
      uniforms: {},
      vertexShader: "#include <begin_vertex>",
      fragmentShader: "#include <normal_fragment_maps>",
    };
    material.onBeforeCompile(shader);
    assert.doesNotMatch(shader.fragmentShader, /wallContact/);
    assert.equal(
      shader.uniforms.microTile.value,
      surfaces.micro.get(microLayer(6)),
    );
    assert.match(shader.fragmentShader, /microFade=submerged/);
    assert.match(shader.fragmentShader, /reefDetail\(microTile,/);
    if (ground) assert.match(shader.vertexShader, /cuts\.a-128\.\/255\./);
  }
  const jpeg = files.map((name) => readFileSync("assets/textures/" + name));
  for (const [i, image] of jpeg.entries()) {
    assert.equal(image.readUInt16BE(), 0xffd8, files[i]);
    assert.equal(image.readUInt16BE(image.length - 2), 0xffd9, files[i]);
    for (let j = 0; j < i; j++) assert.ok(!image.equals(jpeg[j]), files[i]);
  }
});
