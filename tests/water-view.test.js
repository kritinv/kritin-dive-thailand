import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { createSurge } from "../src/divers/surge.js";
import { createTorch } from "../src/divers/torch.js";
import { createSurface } from "../src/environment/ocean.js";
import { createOptics } from "../src/environment/optics.js";

test("the first-person stroke reaches into both sides of the mask with the light on the wrist", () => {
  const scene = new T.Scene(),
    flow = new T.Vector3();
  const jet = createSurge(scene),
    lamp = createTorch(scene, new T.Group());
  const hands = scene.getObjectByName("First-person water push");
  assert.ok(!hands.visible);
  for (const [fov, aspect, y] of [
    [58, 1.68, -10],
    [70, 0.46, 0.22],
    [22, 1.5, -17],
  ]) {
    const camera = new T.PerspectiveCamera(fov, aspect, 0.048, 650);
    camera.position.set(36, y, 9);
    camera.rotation.set(-0.1, 1.7, 0, "YXZ");
    camera.updateMatrixWorld();
    jet.reset();
    jet.push(0, camera.position, -1.7, -0.1);
    jet.update(0.23, flow, camera);
    assert.ok(hands.visible);
    for (const [i, mesh] of hands.children.entries()) {
      const bones = mesh.skeleton.bones;
      const finger = bones[4];
      const screen = finger.getWorldPosition(new T.Vector3()).project(camera);
      assert.ok((i ? 1 : -1) * screen.x > 0.04 && Math.abs(screen.x) < 1);
      assert.ok(Math.abs(screen.y) < 1 && Math.abs(screen.z) < 1);
      assert.ok(bones[3].rotation.x > -0.1);
    }
    lamp.update(true, false, camera.position, -1.7, -0.1, camera, 0.23);
    assert.ok(lamp.body.position.equals(scene.userData.pulse.wrist));
    jet.update(0.59, flow, camera);
    assert.ok(hands.children[0].skeleton.bones[3].rotation.x < -0.15);
    jet.update(0.61, flow);
    assert.ok(!hands.visible);
    assert.equal(scene.userData.pulse.wrist, null);
    jet.update(0.62, flow, camera);
    assert.ok(hands.visible);
    jet.reset();
    assert.ok(!hands.visible);
  }
});

test("only above-water optics reuse the resolved scene for refraction, then release it", () => {
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera();
  const spray = new T.Points();
  spray.name = "Propeller wash and entry spray";
  world.add(spray);
  createSurface(world, {});
  const surface = world.getObjectByName("Ocean surface");
  const uniforms = surface.material.uniforms;
  const passes = [];
  const render = createOptics({
    autoClear: true,
    getDrawingBufferSize: (v) => v.set(1200, 800),
    setRenderTarget() {},
    render(scene, lens) {
      if (scene !== world) return;
      const visible = lens.layers.test(surface.layers);
      assert.equal(lens.layers.test(spray.layers), visible);
      passes.push(visible);
      if (visible && lens.layers.isEnabled(2)) {
        assert.ok(uniforms.submerged.value.isTexture);
        assert.ok(uniforms.seaDepth.value.isDepthTexture);
        assert.equal(this.autoClear, false);
      }
    },
  });
  for (const [y, quality, expected] of [
    [2, "High", [false, true]],
    [-3, "High", [true]],
    [1, "Performance", [true]],
  ]) {
    passes.length = 0;
    camera.position.y = y;
    camera.updateMatrixWorld();
    render(world, camera, quality, true);
    assert.deepEqual(passes, expected);
    assert.equal(camera.layers.mask, 1);
    assert.equal(surface.layers.mask, 1);
    assert.equal(uniforms.seaDepth.value, null);
    assert.equal(uniforms.submerged.value, null);
  }
});

test("night lighting switches the sea, shore and boat in sync and retains the torch setting", async () => {
  const { createWater } = await import("../src/environment/water.js");
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera();
  const coast = (scene.userData.coast = new T.Group());
  coast.userData.night = { value: 0 };
  const toggles = [];
  scene.userData.boatLights = (night) => toggles.push(night);
  const update = createWater(scene, { index: 6, heading: 28, fog: 0.04 });
  const u = scene.getObjectByName("Ocean surface").material.uniforms;
  const step = (night, light) =>
    update(
      5,
      camera,
      light,
      { night, visibility: 18, sun: 69, color: 0x037c93, particles: 65 },
      new T.Vector3(),
    );
  camera.position.y = -8;
  step(false, true);
  const sun = u.diveSun.value.clone();
  const refraction = u.underwaterSun.value.clone();
  step(true, true);
  assert.equal(u.diveNight.value, 1);
  assert.equal(coast.userData.night.value, 1);
  assert.ok(u.diveSun.value.y < sun.y);
  assert.equal(u.torch.value, 1);
  step(true, false);
  assert.equal(u.torch.value, 0);
  camera.position.y = 1.2;
  step(false, false);
  assert.equal(u.diveNight.value, 0);
  assert.equal(coast.userData.night.value, 0);
  assert.ok(sun.distanceTo(u.diveSun.value) < 1e-6);
  assert.ok(refraction.distanceTo(u.underwaterSun.value) < 1e-6);
  assert.deepEqual(toggles, [true, false]);
});
