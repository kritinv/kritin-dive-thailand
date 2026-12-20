import * as T from "three";

// Fixed attachment eyes are game props. Clip only to an eye, never to coral.
export function createHookRig(scene, site, floor) {
  const points = (site.hookPoints ?? []).map(([x, , z]) => {
    const depth = -floor(x, z);
    return { x, z, depth, eye: new T.Vector3(x, 0.34 - depth, z) };
  });
  const range = 2.65;
  let anchor = null,
    slack = 0,
    tether;
  const displacement = new T.Vector3(),
    belt = new T.Vector3(),
    p = new T.Vector3();
  if (points.length) {
    const steel = new T.MeshPhongMaterial({ color: 0x596975, shininess: 87 });
    const tape = new T.MeshPhongMaterial({
      color: 0xffbb35,
      emissive: 0x4b2005,
    });
    for (const station of points) {
      for (const [geo, dy, mat] of [
        [new T.CylinderGeometry(0.13, 0.2, 0.46, 14), -0.34, steel],
        [new T.CylinderGeometry(0.142, 0.15, 0.075, 14), -0.18, tape],
        [new T.TorusGeometry(0.127, 0.027, 8, 28), 0, tape],
      ]) {
        const mesh = new T.Mesh(geo, mat);
        mesh.position.copy(station.eye);
        mesh.position.y += dy;
        mesh.name = "Drift station";
        scene.add(mesh);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute(
      "position",
      new T.BufferAttribute(new Float32Array(17 * 3), 3).setUsage(
        T.DynamicDrawUsage,
      ),
    );
    tether = new T.Line(geo, new T.LineBasicMaterial({ color: 0xffcd63 }));
    tether.name = "Drift lanyard";
    tether.visible = tether.frustumCulled = false;
    scene.add(tether);
  }
  function release() {
    anchor = null;
    if (tether) tether.visible = false;
  }
  function nearest(pos) {
    let best = null,
      d = Infinity;
    for (const a of points) {
      const r = a.eye.distanceTo(pos);
      if (r < d) {
        best = a;
        d = r;
      }
    }
    return { point: best, distance: d, ready: d <= range };
  }
  function attach(pos) {
    const entry = nearest(pos);
    if (!entry.ready) return false;
    anchor = entry.point;
    slack = Math.max(1.6, entry.distance + 0.08);
    return true;
  }
  // Project the outward part of the stroke/flow onto the lanyard sphere.
  // Tangential momentum is retained so a clipped diver can swing in current.
  function constrain(pos, velocity) {
    if (!anchor) return;
    displacement.subVectors(pos, anchor.eye);
    const length = displacement.length();
    if (length <= slack) return;
    displacement.multiplyScalar(1 / length);
    pos.copy(anchor.eye).addScaledVector(displacement, slack);
    velocity.addScaledVector(
      displacement,
      -Math.max(0, velocity.dot(displacement)),
    );
  }
  function draw(pos, heading, flow) {
    if (!anchor) return;
    tether.visible = true;
    belt.copy(pos);
    belt.x += 0.17 * Math.cos(heading) - 0.21 * Math.sin(heading);
    belt.z += 0.17 * Math.sin(heading) + 0.21 * Math.cos(heading);
    belt.y -= 0.29;
    const sag = Math.max(0.015, 0.32 * (slack - belt.distanceTo(anchor.eye)));
    const attr = tether.geometry.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      const f = i / (attr.count - 1),
        bow = 4 * f * (1 - f) * sag;
      p.lerpVectors(anchor.eye, belt, f).addScaledVector(flow, bow);
      attr.setXYZ(i, p.x, p.y - bow * 0.63, p.z);
    }
    attr.needsUpdate = true;
  }
  return {
    points,
    attach,
    nearest,
    release,
    constrain,
    draw,
    get attached() {
      return !!anchor;
    },
  };
}
