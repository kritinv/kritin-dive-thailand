import assert from "node:assert/strict";
import { test } from "node:test";
import { Mesh, Raycaster, Vector3 } from "three";
import { outcropShape } from "../src/environment/outcrop-shapes.js";
import { reefProfile } from "../src/marine/reef/reef-profiles.js";

const bed = reefProfile(7);

test("cup roots penetrate the uppermost supporting skin and leave their mouths exposed", () => {
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  // A cup has five seven-sided rings and one recessed centre. Exclude
  // the ten cups themselves when measuring the support below them.
  const sides = 7,
    vertices = 5 * sides + 1;
  const triangles = 2 * vertices - 4;
  for (let form = 2; form < 6; form++) {
    const rock = outcropShape(form, bed, false);
    const growth = outcropShape(form, bed, true, false, rock);
    const { position, growth: tissue } = growth.attributes;
    growth.setDrawRange(0, growth.index.count - 10 * triangles * 3);
    const surface = [new Mesh(rock), new Mesh(growth)];
    let onLobe = 0;
    for (let i = 0; i < 10; i++) {
      const angle = i * 2.4;
      const r = 0.045 * Math.sqrt(i);
      ray.ray.origin.set(
        0.175 * Math.cos(form * 1.54) + r * Math.cos(angle),
        1,
        0.086 * Math.sin(form * 1.54) + r * Math.sin(angle),
      );
      const hit = ray.intersectObjects(surface)[0];
      if (hit.object.geometry === growth) onLobe++;
      const start = position.count - (10 - i) * vertices;
      const throat = position.getY(start + vertices - 1);
      for (let j = 0; j < vertices; j++)
        assert.equal(tissue.getX(start + j), -1);
      const radius = (id) => Math.hypot(tissue.getY(id), tissue.getZ(id));
      assert.equal(radius(start + vertices - 1), 0);
      for (let j = 0; j < sides; j++) {
        const root = position.getY(start + j);
        const lip = position.getY(start + 3 * sides + j);
        assert.ok(
          radius(start + 3 * sides + j) > radius(start + 4 * sides + j),
        );
        assert.ok(root < hit.point.y && hit.point.y - root < 0.1);
        assert.ok(lip > hit.point.y + 0.015 && lip > throat);
      }
    }
    assert.ok(onLobe > 0);
    growth.dispose();
    rock.dispose();
  }
});

test("the two crown meshes follow changes in their support at fixed triangle counts", () => {
  for (let form = 0; form < 6; form++) {
    const rock = outcropShape(form, bed, false);
    const near = outcropShape(form, bed, true, false, rock);
    const high = rock.clone().translate(0, 0.08, 0);
    const far = outcropShape(form, bed, true, true, high);
    assert.equal(near.index.count / 3, form < 2 ? 2080 : 2760);
    assert.equal(far.index.count / 3, 306);
    // Each coarse mound still samples the same apex as the near mesh.
    // Raising the parent moves the entire exposed crown by that amount.
    const pos = far.attributes.position;
    for (let i = 0; i < 9; i++) {
      const tip = (i + 1) * (6 * 11 + 1) - 1;
      assert.ok(
        Math.abs(pos.getY(tip) - near.attributes.position.getY(tip) - 0.08) <
          0.00001,
      );
    }
    near.dispose();
    far.dispose();
    rock.dispose();
    high.dispose();
  }
});
