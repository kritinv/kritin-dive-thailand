import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Color, Group, PerspectiveCamera, Scene, Vector3 } from "three";
import { entryDuration } from "../src/boats/deck.js";
import { createSwimmer } from "../src/controls/swimming.js";
import { createDivers } from "../src/divers/divers.js";
import { createExpedition } from "../src/divers/expedition.js";
import { sites } from "../src/sites/sites.js";

function hasYellowTank(mesh) {
  const color = new Color();
  const paint = mesh.geometry.attributes.color;
  for (let i = 0; i < paint.count; i++)
    if (color.fromBufferAttribute(paint, i).getHex() === 0xfac736) return true;
  return false;
}

test("one guide waits in the water, then leads without steering the player", () => {
  const scene = new Scene(),
    boat = new Group();
  boat.name = "Dive boat";
  scene.add(boat);
  const site = {
    ...sites.find((s) => s.index === 6),
    coastBlocked: () => false,
  };
  const nav = {
    yaw: 0,
    buoy: [0, 0],
    jump: () => [0, 11.35],
    underHull: () => false,
  };
  const floor = () => -40,
    collide = () => {};
  const party = createExpedition(scene, site, floor, collide, nav);
  const draw = createDivers(scene, site, floor, collide);
  const camera = new PerspectiveCamera();
  const player = new Vector3(0, 2.69, 8.68),
    current = new Vector3();
  const swimmer = createSwimmer();
  const dt = 1 / 30;
  let waves = 0,
    sounds = 0;
  scene.userData.splash = () => waves++;

  party.board();
  scene.userData.stand(player, Math.PI, true);
  party.deck(dt, 0, scene.userData.player.position);
  scene.userData.drawGuide(0, dt);
  assert.equal(scene.userData.buddies.length, 1);
  const [guide] = scene.userData.buddies;
  assert.ok(guide.visible && hasYellowTank(guide));
  assert.ok(Math.abs(guide.position.y) < 0.5 && guide.position.z > player.z);
  assert.ok(scene.userData.player.position.y > 2);

  party.start();
  for (let frame = 1; frame <= 18 * 30; frame++) {
    const time = frame * dt;
    // Swim sideways away from the guide, then hover through its descent.
    if (time > 2)
      swimmer.step(player, dt, 0, 0, 0, time < 6 ? 1 : 0, 0, 1, current);
    const manual = player.clone();
    party.step(dt, time, player, current, 0, () => sounds++);
    draw(
      time,
      player,
      0,
      0,
      swimmer.velocity.length(),
      true,
      swimmer.stroke,
      current,
      camera,
    );
    if (time > entryDuration + dt) {
      assert.equal(party.entering, false);
      assert.ok(player.equals(manual));
      assert.ok(scene.userData.player.position.equals(player));
    }
  }
  assert.deepEqual([waves, sounds], [1, 1]);
  assert.ok(player.x > 1 && player.y < 0 && player.y > -2);
  assert.ok(guide.visible && guide.position.y < -4);
});

test("each dive site has a complete JPEG preview over 5 KB", () => {
  const dir = new URL("../assets/previews/", import.meta.url);
  const files = readdirSync(dir).filter((file) =>
    /^\d+-[a-z0-9-]+\.jpg$/.test(file),
  );
  assert.equal(files.length, sites.length);
  for (const site of sites) {
    const file = files.find((f) => parseInt(f, 10) === site.index);
    assert.ok(file, site.name);
    const jpeg = readFileSync(new URL(file, dir));
    assert.ok(jpeg.length > 5000, file);
    assert.equal(jpeg.readUInt16BE(0), 0xffd8, file);
    assert.equal(jpeg.readUInt16BE(jpeg.length - 2), 0xffd9, file);
  }
});
