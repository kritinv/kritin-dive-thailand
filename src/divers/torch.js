import * as T from "three";

// A back-of-hand mount keeps the diver's fingers free. The lens, cone
// and illuminated particles all use the same pose, in world metres.
export function createTorch(scene, hand) {
  const body = new T.Group();
  body.name = "Dive light";
  body.visible = false;
  scene.add(body);
  const rubber = new T.MeshPhongMaterial({ color: 0x182329, shininess: 8 });
  const alloy = new T.MeshPhongMaterial({ color: 0x6b8081, shininess: 62 });
  const ring = new T.MeshPhongMaterial({ color: 0xeab438, shininess: 22 });
  const glass = new T.MeshBasicMaterial({ color: 0xfff6c8 });
  function part(geo, material, z, parent = body) {
    const part = new T.Mesh(geo, material);
    part.position.z = z;
    material.userData.excludeBeam = true;
    parent.add(part);
    return part;
  }
  function tube(r0, r1, length, z, material) {
    return part(
      new T.CylinderGeometry(r1, r0, length, 24).rotateX(Math.PI / 2),
      material,
      z,
    );
  }
  tube(0.017, 0.021, 0.125, -0.015, rubber);
  tube(0.021, 0.033, 0.032, 0.05, alloy);
  tube(0.033, 0.033, 0.027, 0.076, rubber);
  tube(0.0337, 0.0337, 0.005, 0.083, ring);
  tube(0.029, 0.029, 0.002, 0.09, glass);
  for (let i = 0; i < 6; i++)
    tube(0.022, 0.022, 0.003, -0.058 + 0.016 * i, alloy);
  const band = part(new T.TorusGeometry(0.041, 0.006, 8, 24), rubber, -0.011);
  band.position.y = -0.034;
  band.scale.set(1.04, 0.79, 1);
  const lens = new T.Vector3(),
    axis = new T.Vector3(),
    aim = new T.Vector3();
  const direction = new T.Quaternion(),
    euler = new T.Euler();
  const right = new T.Vector3();
  function update(
    on,
    third,
    eyes,
    heading,
    pitch,
    camera,
    time,
    macro = false,
    target = null,
  ) {
    body.visible = on && !macro;
    if (!on) return;
    direction.setFromEuler(euler.set(pitch, -heading, 0, "YXZ"));
    if (third) {
      // Skeleton matrices were updated by the swim animation this frame.
      body.position.set(-0.01, 0.039, -0.064).applyMatrix4(hand.matrixWorld);
    } else {
      // First-person hides the body. Keep the lamp just under the lower
      // right edge of the mask, with the wrist following the player's gaze.
      const edge = Math.tan((camera.fov * Math.PI) / 360);
      body.position
        .set(
          Math.min(0.24, 0.31 * edge * camera.aspect),
          -0.47 * edge - 0.008 + 0.006 * Math.sin(time * 2),
          -0.395,
        )
        .applyQuaternion(direction)
        .add(eyes);
      if (scene.userData.pulse?.wrist)
        body.position.copy(scene.userData.pulse.wrist);
      if (macro)
        body.position
          .set(0.11, -0.095, -0.04)
          .applyQuaternion(direction)
          .add(eyes);
    }
    right.set(1, 0, 0).applyQuaternion(direction);
    aim
      .set(0, 0, macro ? -0.36 : -3.2)
      .applyQuaternion(direction)
      .add(eyes)
      .addScaledVector(right, (macro ? 0.002 : 0.025) * Math.sin(1.36 * time));
    // Use the hit under the cursor. Never aim through the diver when
    // a third-person camera is backed against a wall.
    if (target) {
      axis.subVectors(target, body.position);
      if (axis.dot(camera.getWorldDirection(right)) > 0.055) aim.copy(target);
      else
        aim
          .copy(body.position)
          .addScaledVector(axis.normalize(), 1)
          .addScaledVector(right, 1.35);
    }
    axis.subVectors(aim, body.position).normalize();
    body.up.set(0, 1, 0).applyQuaternion(direction);
    body.lookAt(aim);
    lens.copy(body.position).addScaledVector(axis, 0.092);
  }
  return { body, hand, lens, axis, update };
}
