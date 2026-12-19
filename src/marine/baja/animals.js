import * as T from "three";
import { animal } from "../animals/shared/body.js";
import { bottlenoseDolphin } from "./bottlenose-dolphin.js";
import { californiaSeaLion } from "./california-sea-lion.js";
import { humpbackWhale } from "./humpback-whale.js";
import { munksRay } from "./munks-pygmy-devil-ray.js";

const { sin, cos, PI, abs, hypot, max, min } = Math;
const { clamp, euclideanModulo } = T.MathUtils;
// Use the same argument order as the GLSL functions in each animal.
const smoothstep = (low, high, x) => T.MathUtils.smoothstep(x, low, high);
const visitors = {
  45: [californiaSeaLion],
  46: [munksRay, bottlenoseDolphin],
  47: [humpbackWhale, bottlenoseDolphin],
};

// Monotone cubic interpolation keeps the taper of the snout and avoids
// projecting fins or a negative radius at a narrow peduncle. All coordinates
// are fractions of nose-to-tail length, or disc width for the mobulas.
function rounded(rows, subdivisions) {
  if (subdivisions === 1) return rows;
  const result = [];
  function slope(k, i) {
    if (k === 0 || k === rows.length - 1) return 0;
    const a = rows[k][i] - rows[k - 1][i],
      b = rows[k + 1][i] - rows[k][i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  }
  for (let k = 0; k < rows.length - 1; k++) {
    const row = rows[k],
      next = rows[k + 1];
    result.push(row);
    for (let j = 1; j < subdivisions; j++) {
      const t = j / subdivisions,
        w = 1 - t;
      result.push(
        row.map((v, i) => {
          const diff = next[i] - v;
          if (!i) return v + t * diff;
          return (
            v +
            t * t * (3 - 2 * t) * diff +
            t * w * (w * slope(k, i) - t * slope(k + 1, i))
          );
        }),
      );
    }
  }
  result.push(rows.at(-1));
  return result;
}

function anatomy(model) {
  return function build(loft, pair) {
    function oval(part, x, y, z, rx, ry, rz) {
      const rows = [];
      for (let i = 0; i <= 7; i++) {
        const a = 0.035 + ((PI - 0.07) * i) / 7;
        rows.push([
          x - rx * cos(a),
          y + ry * sin(a),
          y - ry * sin(a),
          rz * sin(a),
          z,
        ]);
      }
      loft(part, "x", rows);
    }
    model.build({
      loft,
      pair,
      oval,
      body: (rows, n = 3) => loft(0, "x", rounded(rows, n)),
    });
  };
}

// A finite burst of droplets emerging from the blowholes. Only render in
// air. The underwater view already gets the sky and boat via refraction.
function blow(scene) {
  const geometry = new T.BufferGeometry();
  const seeds = [];
  for (let i = 0; i < 128; i++)
    seeds.push((i + 0.5) / 128, (i * 0.7653) % 1, (i * 0.72361) % 1);
  geometry.setAttribute("position", new T.Float32BufferAttribute(seeds, 3));
  const age = { value: 0 };
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { age },
    fog: false,
    vertexShader: `
     uniform float age;
     varying float opacity;
     void main(){
       float life = clamp(age-position.x*.52,0.,1.4);
       float spread = (.12+position.y*.93)*life;
       float angle = position.z*6.2832;
       float h = max(.0,(5.4+1.36*position.y)*life-3.05*life*life);
       vec3 p=vec3(spread*cos(angle),h,spread*sin(angle)+life*.39);
       vec4 eye=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*eye;
       gl_PointSize=clamp((160.+450.*life)/max(1.,-eye.z),1.,88.);
       opacity=smoothstep(.0,.07,life)*(1.-smoothstep(.33,1.4,life))*.22;
     }
   `,
    fragmentShader: `
     varying float opacity;
     void main(){
       float falloff=1.-smoothstep(.05,.5,length(gl_PointCoord-vec2(.5)));
       gl_FragColor=vec4(.91,.97,1.,opacity*falloff);
     }
   `,
  });
  const plume = new T.Points(geometry, material);
  plume.frustumCulled = false;
  plume.visible = false;
  scene.add(plume);
  return { plume, age };
}

function passage(site, model, floor) {
  const lion = model === californiaSeaLion;
  const ray = model === munksRay;
  const whale = model === humpbackWhale;
  const dolphin = model === bottlenoseDolphin;
  const points = site.index === 47 && dolphin ? model.offshore : model.track;
  const route = new T.CatmullRomCurve3(
    points.map(([x, z, d]) => new T.Vector3(x, -d, z)),
    true,
  );
  route.arcLengthDivisions = 512;
  const length = route.getLength();
  const prev = new T.Vector3(),
    next = new T.Vector3(),
    here = new T.Vector3(),
    along = new T.Vector3();
  const pod = [];
  for (let i = 0; i < model.sizes.length; i++) {
    // Rays travel several abreast with a stagger between adjacent rows.
    // Place one end of this shoal at the plateau and the other at the
    // eastern drop, so the group is visible from two different approaches.
    const row = ray ? i % 12 : 0;
    const lag = ray
      ? -2.69 * row + (i % 2) * 0.53
      : lion
        ? [0, -3.25, -6.75, 14, 29, 41, 69, 83][i]
        : -i * 2.75;
    const side = ray
      ? 1.92 * (Math.floor(i / 12) - 1) + 0.23 * sin(i * 3.55)
      : dolphin
        ? [0, 1.73, -1.4, 2.9, -2.6][i]
        : 0;
    const phase = i * 2.388;
    pod.push({
      lag,
      side,
      phase,
      period: whale ? 151 : lion ? 41 + 5 * sin(i) : 22 + 2 * cos(i),
      size: model.sizes[i],
    });
  }
  const point = (s, out) =>
    route.getPointAt(euclideanModulo(s, length) / length, out);
  return function position(i, time, eye, pose, gesture) {
    const { lag, side, phase, period, size } = pod[i];
    // Distance travelled, not frame count, drives the turn and body stroke.
    // Keep long-run speeds matched, so a fast juvenile cannot pass
    // directly through a slower animal on the narrow colony ledges.
    const speed = model.speed;
    const play = lion ? 0.53 * sin(0.19 * time + phase) : 0;
    const cycle = time * model.rate + phase + 0.36 * sin(0.99 * time + phase);
    const glide = smoothstep(
      0.32,
      0.94,
      sin((whale ? 0.232 : 0.79) * time + phase),
    );
    const dive = whale ? 0.08 : lion ? 0.61 : 0.35;
    const distance =
      lag +
      speed * time +
      play +
      dive * sin(0.44 * time + phase) -
      0.038 * cos(cycle);
    const swaying = sin(0.51 * time + phase);
    const lateral =
      side + (whale ? 0.87 : lion ? 0.54 : ray ? 0.29 : 0.53) * swaying;
    const shift = whale ? 4 : ray ? 1.2 : 1.25;
    point(distance - shift, prev);
    point(distance + shift, next);
    point(distance, here);
    along.subVectors(next, prev);
    const len = max(0.001, hypot(along.x, along.z)),
      ux = along.x / len,
      uz = along.z / len;
    const yaw = Math.atan2(uz, ux);
    const bend = clamp(
      ((next.z + prev.z - 2 * here.z) * ux -
        (next.x + prev.x - 2 * here.x) * uz) /
        shift,
      -1,
      1,
    );
    const p = pose.position;
    p.copy(here);
    p.x -= lateral * uz;
    p.z += lateral * ux;
    const waves = whale ? 0.26 : lion ? 0.39 : ray ? 0.63 : 0.51;
    const frequency = whale ? 0.27 : 0.72;
    p.y += waves * sin(frequency * time + phase);
    const height = waves * frequency * cos(frequency * time + phase);
    let slope = along.y / len + height / speed;
    // Sea lions lift the muzzle. Cetaceans bring their blowholes clear,
    // level off, then descend. Avoid surfacing through the moving boat.
    let breath = -1;
    let lift = 0;
    const first = whale ? 19 : lion ? 10 + i * 1.79 : 8 + i * 0.77;
    if (!ray) {
      const rise = whale ? 12 : lion ? 2.7 : 4.6;
      const hold = whale ? 1.7 : lion ? 1.18 : 0.6;
      breath = euclideanModulo(time - first + rise, period) - rise;
      const tau = clamp(min(rise + breath, rise + hold - breath) / rise, 0, 1);
      let clear = 1;
      if (site.boat) {
        const x = p.x - site.boat[0],
          z = p.z - site.boat[1];
        const angle = site.boatHeading || 0;
        const edge = max(
          abs(x * cos(angle) + z * sin(angle)) - 2,
          abs(z * cos(angle) - x * sin(angle)) - 8.4,
        );
        clear = smoothstep(0.0, whale ? 9 : 3, edge);
      }
      lift = tau * tau * (3 - 2 * tau) * clear;
      const climb =
        ((tau * (1 - tau) * 6) / rise) * (breath < 0 ? 1 : -1) * clear;
      const air = whale ? -0.966 : lion ? -0.056 : -0.057 * size;
      slope = (1 - lift) * slope + (climb * (air - p.y)) / speed;
      p.y += (air - p.y) * lift;
    }
    // A modest depth adjustment keeps the nearest swimmer out of the
    // camera. Smooth the clearance rather than snapping the pod sideways.
    const clearance = whale ? 2.45 : ray ? 0.57 : 0.86;
    const above = floor(p.x, p.z) + clearance;
    if (eye) {
      const near =
        1 -
        smoothstep(
          clearance,
          clearance + (whale ? 6 : 1.97),
          p.distanceTo(eye),
        );
      const away = Math.tanh((p.y - eye.y) / clearance);
      p.y += near * (1 - lift) * away * (whale ? 2.55 : 0.96);
    }
    p.y = clamp(p.y, above, ray ? -0.84 : whale ? -0.93 : -0.052);
    let bank =
      clamp(bend * 1.78, -0.62, 0.62) + 0.057 * sin(0.79 * time + phase);
    // Juveniles turn onto their sides and complete an occasional barrel
    // roll in clear water. Hold the flippers level during a surface visit.
    if (lion) {
      const rollover = euclideanModulo(time - 4 + i * 6.32, 17.3);
      const midpoint = time - rollover + 1.255;
      const fromBreath =
        euclideanModulo(midpoint - first + period / 2, period) - period / 2;
      bank += 0.58 * sin(1.09 * time + phase) * (1 - lift);
      // Decide before the roll begins. A partial roll would snap back to
      // level at the seam if we multiplied the angle by the breathing curve.
      if (abs(fromBreath) > 5.5) bank += 2 * PI * smoothstep(0, 2.51, rollover);
    }
    const pitch = clamp(
      Math.atan(slope) + (lion ? 0.146 * lift : 0),
      -0.76,
      0.76,
    );
    pose.rotation.set(bank, -yaw, pitch, "YZX");
    pose.scale.setScalar(size);
    pose.updateMatrix();
    gesture.setXY(i, cycle, (1 - 0.69 * glide) * (1 - 0.75 * lift));
    return lift > 0.98 && breath >= 0 && breath < 1.95 ? breath : -1;
  };
}

export function createBajaAnimals(scene, site, floor) {
  const schools = [];
  const counts = new Map();
  let spout;
  const pose = new T.Object3D();
  for (const model of visitors[site.index] ?? []) {
    const count = model.sizes.length;
    const mesh = animal(
      scene,
      {
        ...model,
        build: anatomy(model),
        megafauna: true,
        paint:
          model.paint +
          "\n#ifdef USE_INSTANCING_COLOR\npaint*=vColor.rgb;\n#endif\n",
      },
      count,
    );
    // Retain fur, skin and ray markings when the shared loop adds bony
    // scales and fin rays to conventional fish.
    mesh.userData.bajaAnimal = true;
    const shade = new T.Color();
    for (let i = 0; i < count; i++) {
      const light = 1 + 0.106 * sin(1.843 * i);
      shade.setRGB(light, light, light);
      if (model === californiaSeaLion)
        shade.multiplyScalar(0.76 + 0.45 * (1.86 - model.sizes[i]));
      mesh.setColorAt(i, shade);
    }
    mesh.geometry.getAttribute("gesture").setUsage(T.DynamicDrawUsage);
    mesh.material.shininess = model === californiaSeaLion ? 56 : 37;
    mesh.material.specular.setHex(
      model === californiaSeaLion ? 0x4f453b : 0x353d44,
    );
    const visit = site.encounters?.group(model.name, count, "baja");
    schools.push({ model, mesh, visit, move: passage(site, model, floor) });
    counts.set(model.name, count);
    if (model === humpbackWhale) spout = blow(scene);
  }
  function update(time, camera, fishFraction = 1) {
    if (spout) spout.plume.visible = false;
    for (const { model, mesh, visit, move } of schools) {
      const available = visit?.count() ?? model.sizes.length;
      const count =
        fishFraction > 0 && available
          ? max(1, Math.round(available * min(1, fishFraction)))
          : 0;
      mesh.count = count;
      mesh.visible = count > 0;
      if (!count) continue;
      const gesture = mesh.geometry.getAttribute("gesture");
      for (let i = 0; i < count; i++) {
        const breath = move(
          i,
          time + (visit?.offset ?? 0),
          camera?.position,
          pose,
          gesture,
        );
        mesh.setMatrixAt(i, pose.matrix);
        if (model === humpbackWhale && breath >= 0 && camera?.position.y > 0) {
          spout.age.value = breath;
          spout.plume.position.set(0.276, 0.078, 0).applyMatrix4(pose.matrix);
          spout.plume.visible = true;
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
      gesture.needsUpdate = true;
    }
  }
  update.counts = counts;
  // Restore the animal's current broadside, even mid-passage. The player
  // immediately has independent control. Prefer the seaward side of rock.
  update.view = (name) => {
    const group = schools.find(
      ({ mesh }) =>
        mesh.visible && mesh.count > 0 && (!name || name === mesh.name),
    );
    if (!group) return null;
    const { mesh, model } = group;
    const matrix = new T.Matrix4();
    mesh.getMatrixAt(0, matrix);
    const p = new T.Vector3().setFromMatrixPosition(matrix);
    const direction = new T.Vector3().setFromMatrixColumn(matrix, 0);
    const yaw = Math.atan2(direction.z, direction.x);
    const distance =
      model === humpbackWhale
        ? 11.85
        : model === munksRay
          ? 4.85
          : model === californiaSeaLion
            ? 3.15
            : 4.91;
    let best = null,
      score = -Infinity;
    for (const side of [-1, 1])
      for (const fraction of [0.43, 0.76, 0]) {
        const x = p.x + distance * (-side * sin(yaw) + fraction * cos(yaw));
        const z = p.z + distance * (side * cos(yaw) + fraction * sin(yaw));
        if (site.index === 45 && z < 11.6) continue;
        if (site.index === 47 && x < 11) continue;
        const y = clamp(
          p.y - (model === munksRay ? 1.93 : 0.78),
          floor(x, z) + 1.75,
          -1.42,
        );
        const room = min(-y, y - floor(x, z));
        const rank =
          room - 7 * abs(0.43 - fraction) + (site.index === 45 ? 0.29 * z : 0);
        if (rank <= score || room < 0.8) continue;
        best = [
          mesh.name,
          x,
          -y,
          z,
          Math.atan2(p.x - x, z - p.z),
          Math.atan2(p.y - y, hypot(p.x - x, p.z - z)),
        ];
        score = rank;
      }
    return best;
  };
  update(0, null);
  return update;
}
