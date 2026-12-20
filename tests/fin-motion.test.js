import assert from "node:assert/strict";
import { test } from "node:test";
import { ShaderLib } from "three";
import * as fish from "../src/marine/fish/fish-species.js";
import { animalGeometry } from "../src/marine/fish/fish-geometry.js";
import { fishSwim, swimmingProfile } from "../src/marine/fish/locomotion.js";

const bonyFish = new Set([
  ...fish.residents.filter((f) => !f.spine && !f.wings),
  ...Object.values(fish).filter(
    (s) => s.build && ![fish.whale, fish.leopard, fish.ray].includes(s),
  ),
]);

test("every bony fish has a finite profile matching its modeled fin span", () => {
  for (const species of bonyFish) {
    const profile = swimmingProfile(species);
    assert.ok(profile.every(Number.isFinite), species.name);
    const [mode, tail, glide, span] = profile;
    assert.ok(
      Number.isInteger(mode) && tail > 0 && glide >= 0 && glide <= 1,
      species.name,
    );
    const geometry = animalGeometry(species.build);
    const { position, section } = geometry.attributes;
    let extent = 0;
    for (let i = 0; i < position.count; i++) {
      if (section.getX(i) !== (species.batfish ? 1 : 2)) continue;
      const distance = species.batfish
        ? position.getY(i)
        : Math.abs(position.getZ(i));
      extent = Math.max(extent, distance);
    }
    assert.ok(Math.abs(span - extent) < 0.0001, species.name);
    geometry.dispose();
  }
});

test("bony fish share one vertex program while each draw keeps its own gait", () => {
  const programs = new Set();
  for (const species of bonyFish) {
    const material = fish.skin(species, { value: 0 });
    const shader = { ...ShaderLib.phong, uniforms: {} };
    material.onBeforeCompile(shader);
    assert.deepEqual(
      shader.uniforms.gait.value.toArray(),
      swimmingProfile(species),
      species.name,
    );
    assert.ok(shader.vertexShader.includes(fishSwim), species.name);
    programs.add(shader.vertexShader);
    material.dispose();
  }
  assert.equal(programs.size, 1);
  assert.ok(fish.tuna.gait[2] < fish.barracuda.gait[2]);
  assert.ok(fish.titan.gait[1] < fish.jack.gait[1]);
});

import { enhanceFish, surfaceTraits } from "../src/marine/fish/scales.js";
import { createSharkSpine } from "../src/marine/fish/shark-swim.js";

test("all resident fish have finite surface controls and sharks skip the bony-fish overlay", () => {
  const profiles = new Set(),
    bodies = new Set();
  for (const species of fish.residents) {
    const [surface, ...traits] = surfaceTraits(species.name);
    profiles.add(traits.join());
    assert.ok(traits.every(Number.isFinite), species.name);
    if (!species.spine) continue;
    const mat = fish.skin(
      species,
      { value: 0 },
      createSharkSpine(species.spine),
    );
    enhanceFish(mat, species.name);
    const shader = { ...ShaderLib.phong, uniforms: {} };
    mat.onBeforeCompile(shader);
    assert.equal(surface, "denticle", species.name);
    assert.ok(shader.fragmentShader.includes("float keel="));
    assert.ok(!shader.fragmentShader.includes("float scales=cos("));
    if (species.shape === "shark") bodies.add(species.build);
    mat.dispose();
  }
  assert.ok(profiles.size >= 7);
  assert.equal(bodies.size, 3);
});
