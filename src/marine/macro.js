import * as T from "three";
import { generator } from "../environment/terrain.js";

import { anatomy } from "./macro/model.js";
import { durban } from "./macro/species/durban-dancing-shrimp.js";
import { skunk } from "./macro/species/skunk-cleaner-shrimp.js";
import { harlequinShrimp } from "./macro/species/harlequin-shrimp.js";
import { varicose } from "./macro/species/phyllidia-varicosa.js";
import { ocellate } from "./macro/species/phyllidia-ocellata.js";
import { spotted } from "./macro/species/jorunna-funebris.js";
import { pustulose } from "./macro/species/phyllidiella-pustulosa.js";
import { geminus } from "./macro/species/goniobranchus-geminus.js";
import { sinensis } from "./macro/species/goniobranchus-sinensis.js";
import { fidelis } from "./macro/species/goniobranchus-fidelis.js";
import { tryoni } from "./macro/species/hypselodoris-tryoni.js";
import { infucata } from "./macro/species/hypselodoris-infucata.js";
import { kanga } from "./macro/species/hypselodoris-cf-kanga.js";
import { emma } from "./macro/species/hypselodoris-emma.js";
import { blackEdge } from "./macro/species/doriprismatica-atromarginata.js";
import { blueDragon } from "./macro/species/pteraeolidia-semperi.js";
import { elegans } from "./macro/species/phyllidia-elegans.js";
import { nigra } from "./macro/species/phyllidiella-nigra.js";
import { coelestis } from "./macro/species/phyllidia-coelestis.js";
import { blue } from "./macro/species/blue-sea-star.js";
import { mosaic } from "./macro/species/tiled-sea-star.js";
import { maxima } from "./macro/species/maxima-clam.js";
import { boxer } from "./macro/species/banded-coral-shrimp.js";

const tau = Math.PI * 2;
const up = new T.Vector3(0, 1, 0);
const vec = (x, y, z) => new T.Vector3(x, y, z);
// Distinct regional species pools. Bay species prefer shallow sites. Wreck
// macro subjects use the surrounding reef, outside the steelwork.
function nudibranchs(site) {
  if (site.sea === "Gulf of Thailand") {
    if ([6, 7, 12, 18].includes(site.index))
      return [kanga, tryoni, nigra, blueDragon];
    if ([13, 14, 15, 16, 17, 19].includes(site.index))
      return [sinensis, elegans, blackEdge, infucata, kanga, fidelis];
    if ([10, 11, 40, 44].includes(site.index)) return [infucata, tryoni, nigra];
    if ([33, 34, 35, 36].includes(site.index))
      return [sinensis, blackEdge, elegans, fidelis];
    return [tryoni, nigra, blueDragon, infucata];
  }
  if ([0, 4, 5, 8, 20, 22, 23, 28].includes(site.index))
    return [geminus, blueDragon, coelestis, infucata, fidelis, emma];
  if ([1, 2, 3, 24, 25, 26].includes(site.index))
    return [coelestis, emma, blackEdge, geminus];
  return [fidelis, infucata, blueDragon, blackEdge];
}
function community(site) {
  const gulf = site.sea === "Gulf of Thailand";
  const local = gulf ? spotted : varicose;
  if ([9, 10, 11, 40, 44].includes(site.index))
    return [boxer, local, pustulose, mosaic, boxer, local];
  if ([6, 7, 12, 18, 22, 30, 34].includes(site.index))
    return [local, boxer, pustulose, ocellate, mosaic, local, boxer];
  if ([3, 14, 19, 24, 26, 27, 31, 36].includes(site.index))
    return [mosaic, pustulose, boxer, local, blue, mosaic, local];
  if ([13, 15, 17, 20, 21, 25, 28, 29, 32, 33, 37, 38, 39].includes(site.index))
    return [maxima, blue, ocellate, boxer, local, maxima, mosaic, blue];
  return [local, mosaic, boxer, ocellate, pustulose, blue, local, boxer];
}

// The terrain sampler does not include the separate arch and ship meshes.
function nearLandmark(index, x, z) {
  switch (index) {
    case 3:
      return x > -36 && x < 40 && z > -33 && z < 34;
    case 6:
      return Math.hypot(x + 20, z) < 12 || Math.hypot(x - 14, z + 29) < 11;
    case 7:
      return Math.hypot(x + 16, z + 6) < 14;
    case 9:
      return Math.abs(x) < 16 && Math.abs(z) < 47;
    case 10:
      return Math.abs(x) < 12 && Math.abs(z) < 56;
    case 44:
      return Math.abs(Math.abs(x) - 15) < 5 && Math.abs(z) < 19;
    case 42:
      return Math.abs(x) < 12 && Math.abs(z) < 8;
    case 40:
      return Math.abs(x) < 19 && Math.abs(z) < 39;
    case 21:
      return x > -57 && x < -31 && z > 34 && z < 46;
    case 11:
      return Math.abs(x) < 7 && Math.abs(z) < 27;
    default:
      return false;
  }
}

// Index nearby colonies and stone instances just once. Macro subjects are
// centimetres long, so a single plate of coral could hide an entire animal.
function occupancy(scene) {
  const cells = new Map();
  const cell = (x) => Math.floor(x / 3);
  const key = (i, j) => i + j * 256;
  function reserve(x, z, r) {
    const k = key(cell(x), cell(z));
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push({ x, z, r });
  }
  for (const { p, scale, speciesIndex } of scene.userData.colonies ?? []) {
    const radius =
      [0.54, 0.68, 0.69, 0.46, 0.77, 0.53, 0.48, 0.36, 0.69][speciesIndex] ??
      0.66;
    reserve(p.x, p.z, scale * radius);
  }
  const matrix = new T.Matrix4();
  for (const mesh of scene.children) {
    if (!mesh.isInstancedMesh || mesh.name || !mesh.count) continue;
    for (let j = 0; j < mesh.count; j++) {
      mesh.getMatrixAt(j, matrix);
      reserve(
        matrix.elements[12],
        matrix.elements[14],
        matrix.getMaxScaleOnAxis() * 1.1,
      );
    }
  }
  function clear(x, z, r) {
    for (let j = cell(z) - 1; j <= cell(z) + 1; j++) {
      for (let i = cell(x) - 1; i <= cell(x) + 1; i++) {
        const objects = cells.get(key(i, j));
        if (!objects) continue;
        for (const o of objects) {
          if ((x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + r) ** 2) return false;
        }
      }
    }
    return true;
  }
  return { reserve, clear };
}

// Sample only broad, upward steel next to the three exposed breaks in the
// port plating. Hold edges and the central planking share this coordinate
// system. The ship is already baked into world coordinates by the shipyard.
function wreckPerches(scene) {
  const hull = scene.children.find(
    (m) => m.material?.customProgramCacheKey?.() === "suddhadib-steel",
  );
  if (!hull) return [];
  const { position } = hull.geometry.attributes,
    indices = hull.geometry.index.array;
  const triangle = new T.Triangle(),
    p = vec(),
    n = vec(),
    near = [],
    far = [];
  for (let i = 0; i < indices.length; i += 3) {
    triangle.setFromAttributeAndIndices(
      position,
      indices[i],
      indices[i + 1],
      indices[i + 2],
    );
    triangle.getMidpoint(p);
    if (
      p.y < -18.4 ||
      p.y > -15.8 ||
      p.x < -0.72 ||
      p.x > 2.77 ||
      Math.abs(p.z) > 24 ||
      triangle.getArea() < 0.16
    )
      continue;
    triangle.getNormal(n);
    if (n.y < 0) n.negate();
    if (n.y < 0.92) continue;
    const lip = [-22, -19, -2, 5, 16, 21].some((z) => Math.abs(p.z - z) < 1.18);
    (lip ? near : far).push({ p: p.clone(), normal: n.clone() });
  }
  const rng = generator(580);
  for (const group of [near, far]) {
    for (let i = group.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [group[i], group[j]] = [group[j], group[i]];
    }
  }
  return [...near, ...far];
}

// Every macro approach has a fixed x coordinate. Skip triangles outside
// the narrow camera segment before testing the rivets and overhanging lips.
function approachClear(metal, p) {
  const offset = vec(0, 0.76, 0.25);
  const ray = new T.Ray(
    p.clone().add(offset),
    offset.clone().normalize().negate(),
  );
  const far = offset.length() - 0.004;
  const tri = new T.Triangle(),
    hit = vec();
  for (const { geometry } of metal) {
    const position = geometry.attributes.position,
      v = position.array,
      idx = geometry.index?.array;
    const limit = idx ? idx.length : position.count;
    for (let i = 0; i < limit; i += 3) {
      const a = idx ? idx[i] : i,
        b = idx ? idx[i + 1] : i + 1,
        c = idx ? idx[i + 2] : i + 2;
      if (
        Math.min(v[a * 3], v[b * 3], v[c * 3]) > p.x ||
        Math.max(v[a * 3], v[b * 3], v[c * 3]) < p.x ||
        Math.min(v[a * 3 + 2], v[b * 3 + 2], v[c * 3 + 2]) > p.z + 0.25 ||
        Math.max(v[a * 3 + 2], v[b * 3 + 2], v[c * 3 + 2]) < p.z
      )
        continue;
      tri.setFromAttributeAndIndices(position, a, b, c);
      if (
        ray.intersectTriangle(tri.a, tri.b, tri.c, false, hit) &&
        hit.distanceTo(ray.origin) < far
      )
        return false;
    }
  }
  return true;
}

function populate(scene, site, floor) {
  const rng = generator(8827 + site.index);
  const choices = [...community(site), ...nudibranchs(site)];
  const animals = new Map([...new Set(choices)].map((type) => [type, []]));
  const { reserve, clear } = occupancy(scene);
  const pick = (array) => array[Math.floor(rng() * array.length)];
  const points = [];
  function place(type, x, z, highlight, juvenile = false, station = null) {
    const y = floor(x, z);
    if (
      y > -(type.minDepth ?? 1.7) ||
      y < -type.depth ||
      Math.hypot(x, z) > site.radius - 2 ||
      !floor.rock(x, z) ||
      nearLandmark(site.index, x, z)
    )
      return false;
    const length =
      type.size * (juvenile ? 0.68 : highlight ? 0.98 : 0.62 + 0.38 * rng());
    const radius = length * 0.5;
    // A spotlight already checked 22 cm of free space. Members of a
    // colony share that footprint but each must still fit the terrain.
    if (station) {
      if (
        Math.hypot(x - station[1], z - station[3]) + radius > 0.19 ||
        Math.abs(y + station[2]) > 0.068
      )
        return false;
      if (
        animals
          .get(type)
          .some(
            ({ position: p }) =>
              Math.hypot(x - p.x, z - p.z) < type.size * 1.43,
          )
      )
        return false;
    } else if (!clear(x, z, radius + (highlight ? 0.22 : 0.13))) return false;
    // Fit a plane across the footprint. Reject folds where a star's arm
    // would hang out over a ledge or disappear into the rock.
    const nx = floor(x - radius, z) - floor(x + radius, z);
    const nz = floor(x, z - radius) - floor(x, z + radius);
    const normal = vec(nx, length, nz).normalize();
    if (
      normal.y < (highlight ? 0.82 : 0.66) ||
      (highlight && floor(x, z + 0.25) > y + 0.045)
    )
      return false;
    for (let i = 0; i < 8; i++) {
      const dx = radius * Math.cos((i * tau) / 8),
        dz = radius * Math.sin((i * tau) / 8);
      const deviation =
        floor(x + dx, z + dz) - y + (nx * dx + nz * dz) / length;
      if (Math.abs(deviation) > length * 0.032) return false;
    }
    register(type, x, y, z, length, normal, highlight);
    return true;
  }
  function register(type, x, y, z, length, normal, highlight) {
    const heading = highlight ? (rng() - 0.5) * 1.65 : tau * rng();
    const rotation = new T.Quaternion().setFromUnitVectors(up, normal);
    rotation.multiply(new T.Quaternion().setFromAxisAngle(up, heading));
    const position = vec(x, y + 0.004 * length, z);
    const matrix = new T.Matrix4().compose(
      position,
      rotation,
      vec(length, length, length),
    );
    const color = new T.Color().setRGB(
      0.89 + rng() * 0.24,
      0.86 + rng() * 0.23,
      0.88 + rng() * 0.21,
    );
    animals.get(type).push({
      position,
      matrix,
      color,
      range: Math.max(3.5, 26 * length) ** 2,
    });
    reserve(x, z, highlight ? 1.4 : 0.55);
    if (highlight) points.push([type.name, x, -position.y, z, length]);
  }
  for (const type of animals.keys()) {
    for (let n = 0; n < 1800; n++) {
      const [x, z, rx, rz] = pick(site.reefs);
      const a = tau * rng(),
        r = 0.89 * Math.sqrt(rng());
      if (place(type, x + Math.cos(a) * r * rx, z + Math.sin(a) * r * rz, true))
        break;
    }
  }
  // Young colonies now occupy many of the once-bare pockets. Try more
  // positions on crowded reefs, keeping the animal budget and all clearance
  // checks unchanged. This runs once on load, never during a dive.
  const colonies = scene.userData.colonies;
  const attempts = colonies?.some(
    (c) => c.recruit || c.hull || c.speciesIndex === 10,
  )
    ? 36
    : colonies?.some((c) => c.juvenile)
      ? 22
      : 12;
  for (const [x, z, rx, rz] of site.reefs) {
    const count = Math.min(18, Math.ceil(rx * rz * 0.046));
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < attempts; j++) {
        const a = tau * rng(),
          r = 0.92 * Math.sqrt(rng());
        if (
          place(
            pick(choices),
            x + Math.cos(a) * r * rx,
            z + Math.sin(a) * r * rz,
            false,
          )
        )
          break;
      }
    }
  }
  // Where the reef has no unoccupied flat patch large enough to frame a
  // mature star, search again for a smaller animal on the same substrate.
  // Run last so the fallback never changes another subject's location.
  if (animals.has(blue) && !points.some(([name]) => name === blue.name)) {
    for (let n = 0; n < 7200; n++) {
      const [x, z, rx, rz] = pick(site.reefs);
      const a = tau * rng(),
        r = 0.97 * Math.sqrt(rng());
      if (
        place(
          blue,
          x + Math.cos(a) * r * rx,
          z + Math.sin(a) * r * rz,
          true,
          true,
        )
      )
        break;
    }
  }
  if (site.index === 40) {
    const pool = [infucata, nigra, tryoni, spotted, pustulose];
    let count = 0;
    const metal = scene.children.filter(
      (m) =>
        m.isMesh &&
        !m.isInstancedMesh &&
        m.material?.fog &&
        !m.geometry.attributes.rockAmount,
    );
    for (const { p, normal } of wreckPerches(scene)) {
      const type = pool[count % pool.length],
        highlight = count < pool.length;
      if (!clear(p.x, p.z, highlight ? 0.154 : 0.068)) continue;
      if (!approachClear(metal, p)) continue;
      if (highlight) {
        const prev = points.findIndex(([name]) => name === type.name);
        if (prev >= 0) points.splice(prev, 1);
      }
      register(
        type,
        p.x,
        p.y,
        p.z,
        type.size * (highlight ? 0.98 : 0.68 + 0.3 * rng()),
        normal,
        highlight,
      );
      if (++count === 21) break;
    }
  }
  // Use a small number of dedicated stations at the reported sites.
  // Search last to preserve the other macro subjects and their viewpoints.
  function station(type, count) {
    animals.set(type, []);
    for (let i = 0; i < 5200; i++) {
      const [cx, cz, rx, rz] = pick(site.reefs);
      const a = tau * rng(),
        r = 0.94 * Math.sqrt(rng());
      const x = cx + Math.cos(a) * r * rx,
        z = cz + Math.sin(a) * r * rz;
      if (!place(type, x, z, true)) continue;
      const anchor = points.at(-1);
      for (let j = 0; j < 72 && animals.get(type).length < count; j++) {
        const angle = 2.4 * j + 0.17;
        const d =
          type.size * (1.54 + 0.62 * rng()) + (count > 2 ? 0.052 * rng() : 0);
        place(
          type,
          x + d * Math.cos(angle),
          z + d * Math.sin(angle),
          false,
          false,
          anchor,
        );
      }
      return;
    }
  }
  if ([0, 28].includes(site.index)) station(harlequinShrimp, 2);
  if ([13, 14].includes(site.index)) {
    station(durban, site.index === 14 ? 7 : 5);
    station(skunk, 2);
  }
  return { animals, points };
}

function skin(time) {
  const material = new T.MeshPhongMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    specular: 0x242d33,
    shininess: 33,
    color: new T.Color(1.45, 1.32, 1.24),
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.macroTime = time;
    shader.vertexShader =
      "attribute float flex; uniform float macroTime; varying vec3 patternPosition;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        patternPosition=position;
        float phase=dot(instanceMatrix[3].xz,vec2(7.32,1.65))+macroTime;
        if(flex>0.){
          transformed.z+=flex*sin(phase*1.89-position.x*2.6);
          transformed.y+=flex*.48*sin(phase*2.5-position.z*3.);
        }else if(flex<0.){
          transformed.y+=flex*cos(phase*.92+position.x);
          transformed.z+=flex*sign(position.z)*cos(phase*.92+position.x);
        }
      `,
      );
    shader.fragmentShader =
      "varying vec3 patternPosition;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        vec3 p=patternPosition*83.;
        vec3 cell=floor(p);
        float pore=fract(sin(dot(cell,vec3(87.21,3.27,43.02)))*734.47);
        float grain=1.-smoothstep(.08,.4,length(fract(p)-.5));
        float closeup=1.-smoothstep(.36,1.8,length(fwidth(p)));
        diffuseColor.rgb*=1.+(pore-.5)*(.16+grain*.62)*closeup;
      `,
      );
  };
  return material;
}

// The sun shadow map spans tens of metres, much too coarse to resolve a
// nudibranch's foot. A contact shadow sits in each animal's local rock plane.
function contactShadows(scene, batches) {
  const plane = new T.PlaneGeometry().rotateX(-Math.PI / 2);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    vertexShader: `
      varying vec2 local;
      void main(){
        local = uv * 2. - 1.;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 local;
      void main(){
        float shade=1.-smoothstep(.12,1.,dot(local,local));
        gl_FragColor=vec4(.012,.026,.022,.58*shade);
      }
    `,
  });
  let capacity = 0;
  for (const batch of batches) {
    const { type, items } = batch;
    const star = type === blue || type === mosaic;
    const footprint = [];
    for (let j = 0; j < (star ? 5 : 1); j++) {
      const local = new T.Matrix4().makeRotationY((-j * tau) / 5 - 0.05);
      local.multiply(
        new T.Matrix4().makeTranslation(star ? 0.235 : 0, 0.008, 0.014),
      );
      local.scale(
        star ? vec(0.67, 1, 0.245) : vec(1.29, 1, type === boxer ? 0.5 : 0.72),
      );
      footprint.push(local);
    }
    batch.footprint = footprint;
    capacity += footprint.length * items.length;
  }
  const mesh = new T.InstancedMesh(plane, material, capacity);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  return mesh;
}

const models = new Map();
export function createMacro(scene, site, floor, reserveRock) {
  if (site.sea === "Gulf of California")
    return Object.assign(() => {}, { points: [] });
  const { animals, points } = populate(scene, site, floor);
  const time = { value: 0 };
  const material = skin(time);
  const batches = [];
  const residents = new Map();
  for (const [type, items] of animals) {
    if (!items.length) continue;
    for (const item of items) reserveRock?.(item.position, 0.31);
    if (!models.has(type)) models.set(type, anatomy(type.build));
    const mesh = new T.InstancedMesh(models.get(type), material, items.length);
    mesh.name = type.name;
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.setColorAt(0, new T.Color());
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const visit = site.encounters?.group(type.name, items.length, "macro");
    if (visit) residents.set(type.name, visit);
    batches.push({ mesh, items, type, visit });
    scene.add(mesh);
  }
  const shadows = contactShadows(scene, batches);
  const matrix = new T.Matrix4();
  const previous = vec(Infinity, Infinity, Infinity);
  let key;
  function update(seconds, camera) {
    time.value = seconds;
    if (
      previous.distanceToSquared(camera.position) < 0.01 &&
      key === site.encounters?.key
    )
      return;
    key = site.encounters?.key;
    previous.copy(camera.position);
    shadows.castShadow = false;
    shadows.count = 0;
    for (const { mesh, items, footprint, visit } of batches) {
      mesh.count = 0;
      if (visit && !visit.present()) {
        mesh.visible = false;
        continue;
      }
      for (const item of items) {
        if (item.position.distanceToSquared(previous) > item.range) continue;
        mesh.setMatrixAt(mesh.count, item.matrix);
        mesh.setColorAt(mesh.count++, item.color);
        for (const patch of footprint) {
          shadows.setMatrixAt(
            shadows.count++,
            matrix.multiplyMatrices(item.matrix, patch),
          );
        }
      }
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = mesh.visible;
      mesh.instanceColor.needsUpdate = mesh.visible;
    }
    shadows.visible = shadows.count > 0;
    shadows.instanceMatrix.needsUpdate = shadows.visible;
  }
  Object.defineProperty(update, "points", {
    get: () =>
      points.filter(([name]) => residents.get(name)?.present() ?? true),
  });
  return update;
}
