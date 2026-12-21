import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { bakeSunShade } from "../src/environment/sun-shade.js";

const site = { radius: 91, maxDepth: 40 };
const sun = new T.Vector3(0.32, 0.8, -0.25).normalize();

function sceneWithReef() {
  const scene = new T.Scene();
  const tile = new T.PlaneGeometry(6, 6);
  tile.setAttribute(
    "rockAmount",
    new T.Float32BufferAttribute([1, 1, 1, 1], 1),
  );
  const floor = new T.Mesh(tile);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(4, -21, 1);
  const rock = new T.Mesh(new T.BoxGeometry(2, 3, 3));
  rock.position.set(1, -18, 0);
  const patch = new T.Mesh(tile);
  patch.name = "Near reef";
  scene.add(
    floor,
    rock,
    patch,
    new T.InstancedMesh(tile, floor.material, 3),
    new T.Mesh(),
  );
  scene.userData.landmarkGeometry = rock.geometry;
  return scene;
}

function rendererWith(render) {
  return {
    target: { name: "previous" },
    getRenderTarget() {
      return this.target;
    },
    setRenderTarget(target) {
      this.target = target;
    },
    render,
  };
}

test("the sun pass keeps only fixed solids and restores the active target", () => {
  const scene = sceneWithReef();
  const children = scene.children.slice();
  let draws = 0,
    released = 0,
    disposed = 0;
  const renderer = rendererWith(function (pass) {
    draws++;
    assert.equal(pass.children.length, 2);
    for (const [i, m] of pass.children.entries()) {
      assert.equal(m.geometry, children[i].geometry);
      assert.notEqual(m.material, children[i].material);
      assert.ok(m.matrix.equals(children[i].matrixWorld));
      assert.equal(m.material.side, T.DoubleSide);
    }
    pass.children[0].material.addEventListener("dispose", () => released++);
    this.target.addEventListener("dispose", () => disposed++);
  });
  const previous = renderer.target;
  const shade = bakeSunShade(renderer, scene, site, sun);
  assert.equal(renderer.target, previous);
  assert.equal(draws, 1);
  assert.equal(released, 1);
  assert.equal(disposed, 0);
  assert.deepEqual(scene.children, children);
  const { sunCover, sunProjection, sunPitch } = shade.uniforms;
  assert.equal(sunCover.value.compareFunction, T.LessEqualCompare);
  assert.equal(sunCover.value.minFilter, T.LinearFilter);
  assert.equal(
    sunPitch.value * sunCover.value.image.width,
    2 * (site.radius + 8),
  );
  const p = new T.Vector3(-1, -30, 3);
  const a = p.clone().applyMatrix4(sunProjection.value);
  const b = p.clone().addScaledVector(sun, 8).applyMatrix4(sunProjection.value);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-7);
  assert.ok(a.z > b.z && a.z < 1 && b.z > -1);
  shade.dispose();
  assert.equal(disposed, 1);
});

test("an interrupted sun pass releases its target and material without disposing gameplay geometry", () => {
  const scene = sceneWithReef();
  const disposed = [];
  const renderer = rendererWith(function (pass) {
    const m = pass.children[0];
    for (const [name, obj] of Object.entries({
      material: m.material,
      geometry: m.geometry,
      target: this.target,
    })) {
      obj.addEventListener("dispose", () => disposed.push(name));
    }
    throw Error("interrupted");
  });
  const previous = renderer.target;
  assert.throws(() => bakeSunShade(renderer, scene, site, sun), /interrupted/);
  assert.equal(renderer.target, previous);
  assert.deepEqual(disposed.sort(), ["material", "target"]);
  assert.equal(bakeSunShade(null, scene, site, sun), null);
  assert.equal(bakeSunShade(renderer, new T.Scene(), site, sun), null);
});
