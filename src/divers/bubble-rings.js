import * as T from "three";
import { generator } from "../environment/terrain.js";
import { bubbleIllumination, bubbleLight, bubbleMaterial } from "./bubbles.js";

const { sin, cos, exp, PI } = Math;
const { smoothstep } = T.MathUtils;
const capacity = 7;
const knots = 144;
const sides = 16;
const turn = 2 * PI;

// Each instance spans two consecutive cross sections of a curved air tube.
// Adjacent spans share the same tangent and radius, even as the core pinches
// apart. One draw covers all the rings, with no refraction framebuffer.
function tubeMaterial(light) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ...light.uniforms, sight: { value: 18 } },
    vertexShader: `
      ${bubbleIllumination}
      attribute vec4 startCore,endCore,startTangent,endTangent;
      attribute vec3 axis;
      varying vec3 point,skin,tangent;
      varying vec3 light;
      void main(){
        vec4 core=mix(startCore,endCore,position.x);
        vec4 along=mix(startTangent,endTangent,position.x);
        tangent=along.xyz;
        vec3 radial=normalize(cross(tangent,axis));
        skin=position.y*radial+position.z*cross(radial,tangent);
        point=core.xyz+skin*core.w;
        light=vec3(illumination(point),along.w);
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
    fragmentShader: `
      uniform vec3 lagoon,underwaterSun,lampLens;
      uniform float sight;
      varying vec3 point,skin,tangent;
      varying vec3 light;
      vec3 environment(vec3 ray){
        vec3 deep=.22*lagoon+vec3(.012,.023,.035);
        vec3 shallow=.61*lagoon+vec3(.03,.12,.14);
        return mix(mix(deep,shallow,smoothstep(-.56,.47,ray.y)),
                   vec3(.85,.976,1.),smoothstep(.60,.83,ray.y));
      }
      void main(){
        vec3 incoming=normalize(point-cameraPosition);
        vec3 n=normalize(skin),axis=normalize(tangent);
        vec3 mirror=reflect(incoming,n);
        float incidence=clamp(-dot(incoming,n),0.,1.);
        float cos2=1.-1.7778*(1.-incidence*incidence);
        float aa=clamp(fwidth(cos2),.012,.42);
        float tir=1.-smoothstep(-aa,aa,cos2);
        // Trace both interfaces in the local cylinder. The exit normal
        // comes from the other intersection of the ray with the circle.
        vec3 inside=refract(incoming,n,1.33333);
        vec3 across=inside-axis*dot(inside,axis);
        vec3 exitNormal=n-2.*across*dot(across,n)/max(.00001,dot(across,across));
        vec3 through=refract(inside,-exitNormal,.75);
        float f=.021+.65*pow(1.-sqrt(max(0.,cos2)),3.);
        float reflected=mix(f,1.,tir);
        vec3 colour=mix(environment(through),environment(mirror),reflected);
        float sun=light.x*smoothstep(.896,.999,dot(mirror,underwaterSun));
        vec3 lamp=normalize(lampLens-point);
        float beam=light.y*smoothstep(.87,1.,dot(mirror,lamp));
        float caustic=1.-smoothstep(.0,.09+aa,abs(cos2));
        float gleam=sun+beam*.79+caustic*(.31*light.x+.51*light.y);
        float clarity=length(point-cameraPosition)/sight;
        float alpha=(.24+.64*reflected+.52*gleam)*light.z
          *exp(-.62*clarity-.63*clarity*clarity)
          *(1.-smoothstep(-.054,.0,point.y));
        colour*=min(1.14,light.x+.96*light.y);
        colour+=vec3(.84,.967,1.)*gleam;
        gl_FragColor=vec4(colour,min(1.,alpha));
      }`,
  });
}

function tubeGeometry() {
  const geo = new T.InstancedBufferGeometry();
  const vertices = [],
    triangles = [];
  for (let i = 0; i < sides; i++) {
    const angle = (turn * i) / sides;
    vertices.push(0, cos(angle), sin(angle), 1, cos(angle), sin(angle));
    const a = i * 2,
      b = ((i + 1) % sides) * 2;
    triangles.push(a, a + 1, b, b, a + 1, b + 1);
  }
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setIndex(triangles);
  for (const name of [
    "startCore",
    "endCore",
    "startTangent",
    "endTangent",
    "axis",
  ]) {
    const size = name === "axis" ? 3 : 4;
    geo.setAttribute(
      name,
      new T.InstancedBufferAttribute(
        new Float32Array(capacity * knots * size),
        size,
      ).setUsage(T.DynamicDrawUsage),
    );
  }
  geo.instanceCount = 0;
  return geo;
}

function upload(attributes, count) {
  for (const a of attributes) {
    a.clearUpdateRanges();
    a.addUpdateRange(0, count * a.itemSize);
    a.needsUpdate = true;
  }
}

// Vortex ring bubbles (Lundgren & Mansour, 1991) and Instability of a
// swirling bubble ring (2020) motivate the spreading and breakup. The
// timings here are visual approximations, independent of animation rate.
export function createBubbleRings(scene) {
  const light = bubbleLight(scene);
  const tube = new T.Mesh(tubeGeometry(), tubeMaterial(light));
  tube.name = "Air vortex rings";
  const drops = new T.BufferGeometry();
  const rand = generator(9563);
  const beads = Array.from({ length: knots + knots / 4 }, (_, i) => ({
    angle: (turn * ((i * 89) % knots)) / knots,
    seed: turn * rand(),
    size: i < knots ? 0.003 + 0.01 * rand() ** 1.6 : 0.001 + 0.0035 * rand(),
    life: 1.6 + rand() * 1.1,
    early: i < knots ? 0 : 0.14 + 1.25 * rand(),
  }));
  for (const [name, size] of [
    ["position", 3],
    ["size", 1],
    ["phase", 1],
  ])
    drops.setAttribute(
      name,
      new T.BufferAttribute(
        new Float32Array(capacity * beads.length * size),
        size,
      ).setUsage(T.DynamicDrawUsage),
    );
  const spray = new T.Points(drops, bubbleMaterial(light));
  spray.name = "Air vortex bubbles";
  tube.renderOrder = 3;
  spray.renderOrder = 4;
  for (const object of [tube, spray]) {
    object.visible = false;
    object.frustumCulled = false;
    scene.add(object);
  }
  light.bind(tube.material, spray.material);

  const rings = Array.from({ length: capacity }, () => ({
    age: Infinity,
    life: 0,
    origin: new T.Vector3(),
    forward: new T.Vector3(),
    horizontal: new T.Vector3(),
    right: new T.Vector3(),
    drift: new T.Vector3(),
    impulse: new T.Vector3(),
    releases: beads.map(() => ({ point: new T.Vector3() })),
  }));
  let cursor = 0;
  function emit(origin, direction) {
    if (origin.y >= 0 || !direction.lengthSq()) return false;
    const ring = rings[cursor++ % capacity];
    ring.age = 0;
    ring.hit = Infinity;
    ring.impulse.setScalar(0);
    ring.seed = rand() * turn;
    ring.life = 2.5 + 0.42 * rand();
    ring.forward.copy(direction).normalize();
    ring.horizontal.copy(ring.forward).setY(0);
    if (ring.horizontal.lengthSq() < 1e-8) ring.horizontal.set(0, 0, -1);
    ring.horizontal.normalize();
    ring.right.set(-ring.horizontal.z, 0, ring.horizontal.x);
    ring.pitch = Math.asin(T.MathUtils.clamp(ring.forward.y, -1, 1));
    ring.origin.copy(origin).addScaledVector(ring.forward, 0.12);
    ring.origin.y -= 0.105;
    ring.drift.setScalar(0);
    for (let i = 0; i < beads.length; i++) {
      const b = beads[i],
        release = ring.releases[i];
      release.born = b.early || splitTime(ring, b.angle);
      release.ready = false;
    }
    return true;
  }

  const axis = new T.Vector3(),
    up = new T.Vector3(),
    center = new T.Vector3();
  const cores = Array.from({ length: knots }, () => new T.Vector4());
  const tangent = cores.map(() => new T.Vector4());
  const {
    startCore,
    endCore,
    startTangent,
    endTangent,
    axis: axes,
  } = tube.geometry.attributes;
  const { position, size, phase } = drops.attributes;
  const tubeUploads = [startCore, endCore, startTangent, endTangent, axes];
  const sprayUploads = [position, size, phase];
  let radius;
  function frame(r, t) {
    // The launch impulse decays, then buoyancy gradually tips the axis
    // upwards. A nearly vertical look still has a stable transverse basis.
    const pitch =
      r.pitch +
      (PI / 2 - r.pitch) * smoothstep(t, 0.08, 3.85) +
      1.45 * smoothstep(t - r.hit, 0, 0.76);
    axis.copy(r.horizontal).multiplyScalar(cos(pitch)).setY(sin(pitch));
    up.crossVectors(axis, r.right);
    center
      .copy(r.origin)
      .addScaledVector(r.forward, 1.64 * (1 - exp(-1.25 * t)) + 0.095 * t);
    center.y += (0.265 * t * t) / (1 + t);
    radius = Math.sqrt(0.0016 + 0.058 * t);
  }
  function knot(p, r, a, t) {
    const s = r.seed;
    const scale =
      radius *
      (1 +
        0.039 * sin(3 * a + s + 3 * t) +
        0.025 * cos(7 * a - 3.1 * t) +
        0.012 * sin(13 * a + s + 6 * t));
    const offset =
      radius *
      (0.067 * sin(2 * a + 2.7 * t + s) + 0.035 * cos(5 * a + s - 3.2 * t));
    p.copy(center)
      .addScaledVector(r.right, scale * cos(a))
      .addScaledVector(up, scale * sin(a))
      .addScaledVector(axis, offset);
  }
  function splitTime(r, a) {
    return (
      r.life +
      0.235 * sin(4 * a + r.seed) +
      0.134 * cos(9 * a - r.seed) +
      0.066 * sin(19 * a)
    );
  }
  const p = new T.Vector3();
  function push(origin, direction) {
    let hit = false;
    for (const r of rings) {
      if (r.age >= r.life) continue;
      frame(r, r.age);
      p.copy(center).add(r.drift).sub(origin);
      const distance = p.dot(direction);
      if (distance <= 0 || distance > 4.5) continue;
      if (p.lengthSq() - distance ** 2 > (0.22 + radius + distance * 0.43) ** 2)
        continue;
      r.impulse.addScaledVector(direction, 4.8 - 0.6 * distance);
      if (!Number.isFinite(r.hit)) {
        r.hit = r.age;
        r.life = Math.min(r.life, r.age + 0.54);
        for (let i = 0; i < beads.length; i++) {
          const d = r.releases[i];
          if (!d.ready) d.born = Math.min(d.born, splitTime(r, beads[i].angle));
        }
      }
      hit = true;
    }
    return hit;
  }
  function body(r, start) {
    const t = r.age;
    if (t > r.life + 0.44) return start;
    frame(r, t);
    // Maintain roughly constant gas volume as the circumference increases.
    const width = Math.min(0.019, 0.013 * Math.sqrt(0.115 / radius));
    for (let i = 0; i < knots; i++) {
      const a = (turn * i) / knots;
      knot(p, r, a, t);
      p.add(r.drift);
      const fade = smoothstep(splitTime(r, a) - t, -0.04, 0.15);
      const swell =
        1 + 0.145 * sin(11 * a - 7 * t + r.seed) + 0.09 * cos(27 * a + 6 * t);
      cores[i].set(p.x, p.y, p.z, width * swell * fade);
      tangent[i].w = fade * smoothstep(t, 0, 0.08);
    }
    for (let i = 0; i < knots; i++) {
      const a = cores[(i + knots - 1) % knots],
        b = cores[(i + 1) % knots];
      p.set(b.x - a.x, b.y - a.y, b.z - a.z).normalize();
      tangent[i].set(p.x, p.y, p.z, tangent[i].w);
    }
    for (let i = 0; i < knots; i++) {
      const j = (i + 1) % knots;
      if (!cores[i].w && !cores[j].w) continue;
      cores[i].toArray(startCore.array, 4 * start);
      cores[j].toArray(endCore.array, 4 * start);
      tangent[i].toArray(startTangent.array, 4 * start);
      tangent[j].toArray(endTangent.array, 4 * start);
      axis.toArray(axes.array, 3 * start++);
    }
    return start;
  }

  function fragments(r, count) {
    for (let i = 0; i < beads.length; i++) {
      const b = beads[i],
        release = r.releases[i],
        t = r.age - release.born;
      if (t < 0 || t >= b.life) continue;
      if (!release.ready) {
        frame(r, release.born);
        knot(release.point, r, b.angle, release.born);
        release.ready = true;
      }
      const phase0 = b.seed + r.seed;
      const wobble = phase0 + 9 * t;
      const spread = 1 - exp(-3 * t);
      p.copy(release.point)
        .add(r.drift)
        .addScaledVector(r.forward, 0.12 * spread);
      p.x += spread * (0.082 * cos(phase0) + 0.02 * sin(wobble));
      p.z += spread * (0.096 * sin(phase0) + 0.017 * cos(wobble));
      p.y += t * (0.15 + 13 * b.size) + spread * 0.034 * sin(phase0);
      if (p.y > -0.015) continue;
      position.setXYZ(count, p.x, p.y, p.z);
      phase.setX(count, wobble);
      size.setX(
        count,
        b.size * smoothstep(t, 0, 0.085) * smoothstep(b.life - t, 0, 0.46),
      );
      count++;
    }
    return count;
  }

  function update(dt, current) {
    let spanCount = 0,
      dropCount = 0;
    for (const r of rings) {
      if (r.age > r.life + 3.15) continue;
      r.age += dt;
      r.drift.addScaledVector(current, dt);
      if (Number.isFinite(r.hit)) {
        const decay = exp(-2.9 * dt);
        r.drift.addScaledVector(r.impulse, (1 - decay) / 2.9);
        r.impulse.multiplyScalar(decay);
      }
      spanCount = body(r, spanCount);
      dropCount = fragments(r, dropCount);
    }
    tube.visible = spanCount > 0;
    spray.visible = dropCount > 0;
    tube.geometry.instanceCount = spanCount;
    drops.setDrawRange(0, dropCount);
    if (!spanCount && !dropCount) return;
    light.bind(tube.material, spray.material);
    const sight = 1 / (scene.fog?.density || 0.055);
    tube.material.uniforms.sight.value = spray.material.uniforms.sight.value =
      sight;
    spray.material.uniforms.resolution.value = scene.userData.viewHeight || 900;
    if (spanCount) upload(tubeUploads, spanCount);
    if (dropCount) upload(sprayUploads, dropCount);
  }
  return { emit, push, update };
}
