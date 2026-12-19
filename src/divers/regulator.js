import * as T from "three";

// The camera normally hides the full diver. Copy just the second stage
// from the same indexed mesh for the view through the player's mask.
function maskView(scene, { mesh, stageStart, stageEnd, secondStage }) {
  const geometry = new T.BufferGeometry();
  for (const name of ["position", "normal", "color"]) {
    const attr = mesh.geometry.getAttribute(name);
    const slice = attr.array.slice(stageStart.vertex * 3, stageEnd.vertex * 3);
    geometry.setAttribute(name, new T.BufferAttribute(slice, 3));
  }
  const indices = mesh.geometry.index.array.slice(
    stageStart.index,
    stageEnd.index,
  );
  for (let i = 0; i < indices.length; i++) indices[i] -= stageStart.vertex;
  geometry.setIndex(new T.BufferAttribute(indices, 1));
  const joint = secondStage.position;
  geometry.translate(-joint.x, -joint.y, -joint.z);
  const body = new T.Mesh(
    geometry,
    new T.MeshPhongMaterial({
      vertexColors: true,
      shininess: 44,
      specular: 0x4f5662,
    }),
  );
  body.name = "Released regulator";
  const hose = new T.CatmullRomCurve3([
    new T.Vector3(0.01, 0, 0),
    new T.Vector3(0.073, 0.004, 0),
    new T.Vector3(0.161, 0.053, 0.014),
    new T.Vector3(0.251, 0.174, 0.029),
    new T.Vector3(0.477, 0.247, 0.173),
  ]);
  const lead = new T.Mesh(
    new T.TubeGeometry(hose, 28, 0.011, 10),
    new T.MeshPhongMaterial({ color: 0x273440, shininess: 17 }),
  );
  body.material.userData.excludeBeam =
    lead.material.userData.excludeBeam = true;
  body.add(lead);
  body.visible = false;
  scene.add(body);
  return body;
}

export function createRegulator(scene, player) {
  const stage = player.secondStage,
    rest = stage.position.clone();
  const body = maskView(scene, player);
  const { clamp, smoothstep } = T.MathUtils;
  let last = null,
    loose = false,
    travel = 0,
    deadline = null;
  const orientation = new T.Euler(0, 0, 0, "YXZ");
  function recover() {
    loose = false;
    deadline = last = null;
    travel = 0;
    body.visible = false;
    stage.position.copy(rest);
    stage.rotation.set(0, 0, 0);
    player.regulatorOut = false;
    player.retrieve = player.replace = 0;
  }
  function toggle() {
    loose = !loose;
    deadline = loose && last !== null ? last + 5.75 : null;
    player.regulatorOut = loose || travel > 0.1;
    return loose;
  }
  function update(t, camera, thirdPerson) {
    if (last !== null && t < last) recover();
    const dt = last === null ? 0 : t - last;
    last = t;
    if (!loose && travel === 0) return;
    // The timeout uses the dive clock. Pausing does not consume the
    // window. Include any overshoot when a slow frame crosses the deadline.
    if (loose && deadline === null) deadline = t + 5.75;
    if (loose && t >= deadline) {
      travel = clamp(travel + (dt - (t - deadline)) / 0.45, 0, 1);
      loose = false;
      travel -= (t - deadline) / 0.78;
    } else travel += loose ? dt / 0.45 : -dt / 0.78;
    travel = clamp(travel, 0, 1);
    const out = smoothstep(travel, 0, 1);
    const sway = Math.sin(2.48 * t),
      twist = Math.cos(1.79 * t + 0.43);
    player.regulatorOut = loose || travel > 0.1;
    player.retrieve = loose
      ? 0
      : Math.sin(Math.PI * travel) * smoothstep(travel, 0, 0.55);
    player.replace = loose
      ? 0
      : Math.sin(Math.PI * travel) * (1 - smoothstep(travel, 0.28, 0.76));
    stage.position.copy(rest);
    stage.position.x += out * (0.241 + 0.021 * sway);
    stage.position.y -= out * (0.237 + 0.017 * twist);
    stage.position.z += out * (0.116 + 0.023 * sway);
    stage.rotation.set(
      out * (0.64 + 0.13 * sway),
      out * (-0.29 + 0.21 * twist),
      out * (0.51 + 0.18 * twist),
      "YXZ",
    );
    body.visible = !thirdPerson && travel > 0.03 && camera.position.y < 0;
    if (!body.visible) return;
    const distance = 0.25 + 0.158 * out;
    const height =
      distance / Math.max(0.08, camera.projectionMatrix.elements[5]);
    const width = height * camera.aspect;
    body.scale.setScalar(Math.min(1, width / 0.197, height / 0.127));
    body.position
      .set(
        width * (0.18 + 0.29 * out + 0.057 * sway),
        height * (-1.62 + out * (1.055 + 0.062 * twist)),
        -distance,
      )
      .applyQuaternion(camera.quaternion)
      .add(camera.position);
    orientation.set(
      -2.81 + 0.18 * sway,
      0.39 + 0.23 * twist,
      -0.14 + 0.15 * twist,
      "YXZ",
    );
    body.quaternion.setFromEuler(orientation).premultiply(camera.quaternion);
  }
  recover();
  return {
    update,
    toggle,
    recover,
    get out() {
      return loose;
    },
  };
}
