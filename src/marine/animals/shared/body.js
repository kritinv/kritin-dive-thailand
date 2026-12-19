import * as THREE from "three";
const TAU = 2 * Math.PI;
const { sin, cos } = Math;
// The nose points along +X. Stations describe a tapered cross-section
// along a body or a fin. The part number drives the skin and articulation.
function anatomy(build, profile) {
  const xyz = [],
    parts = [],
    triangles = [];
  function loft(part, axis, sections) {
    const n = part === 0 ? 44 : part >= 4 ? 8 : 20;
    const start = parts.length;
    for (let i = 0; i < sections.length; i++) {
      const [u, high, low, width, offset = 0] = sections[i];
      for (let j = 0; j < n; j++) {
        const angle = (TAU * j) / n;
        let p = (high + low + (high - low) * cos(angle)) * 0.5;
        if (profile) p = profile(part, p, angle);
        const q = offset + width * sin(angle);
        if (axis === "x") xyz.push(u, p, q);
        if (axis === "y") xyz.push(p, u, -q);
        if (axis === "z") xyz.push(p, q, u);
        const a = parts.length,
          b = start + n * i + ((j + 1) % n);
        if (i) triangles.push(a - n, b - n, a, a, b - n, b);
        parts.push(part);
      }
    }
    const end = parts.length - n;
    for (let i = 1; i < n - 1; i++)
      triangles.push(
        start,
        start + i + 1,
        start + i,
        end,
        end + i,
        end + i + 1,
      );
  }
  function pair(part, sections) {
    loft(part, "z", sections);
    loft(
      part,
      "z",
      sections.map(([z, ...profile]) => [-z, ...profile]).reverse(),
    );
  }
  build(loft, pair);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
  g.setAttribute("limb", new THREE.Float32BufferAttribute(parts, 1));
  g.setIndex(triangles);
  g.computeVertexNormals();
  return g;
}

const functions = `
  varying vec3 coordinates;
  varying float part;
  float hashCell(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float grain(vec2 v){
    vec2 q=floor(v);
    vec2 f=smoothstep(vec2(0.),vec2(1.),fract(v));
    return mix(mix(hashCell(q),hashCell(q+vec2(1.,0.)),f.x),
               mix(hashCell(q+vec2(0.,1.)),hashCell(q+1.),f.x),f.y)-.5;
  }
  float mark(float r,float d){
    float edge=max(.0001,.62*fwidth(d));
    return 1.-smoothstep(r-edge,r+edge,d);
  }
  vec3 iris(vec3 paint,vec2 q){
    float d=length(q);
    paint=mix(paint,vec3(.12,.08,.047),mark(1.27,d));
    paint=mix(paint,vec3(.77,.61,.33),mark(1.,d));
    paint=mix(paint,vec3(.03,.026,.023),mark(.81,d));
    return mix(paint,vec3(1.),mark(.164,length(q-vec2(.21,.38))));
  }
`;
export function animal(
  scene,
  { name, build, bend, paint, profile, megafauna = false },
  count,
) {
  const geometry = anatomy(build, profile);
  const material = new THREE.MeshPhongMaterial({
    shininess: 32,
    specular: 0x393a35,
  });
  material.customProgramCacheKey = () => name;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      `
      varying vec3 coordinates;
      varying float part;
      attribute float limb;
      attribute vec2 gesture;
    ` +
      shader.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          `#include <beginnormal_vertex>
        vec3 body=position;
        float stroke=gesture.x;
        float feeding=gesture.y;
        ` + bend,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
        transformed=body; coordinates=position; part=limb;`,
        );
    shader.fragmentShader =
      functions +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      vec3 p=coordinates;
      float x=p.x, y=p.y, z=abs(p.z);
      ` +
          paint +
          `
      diffuseColor.rgb=paint*paint;`,
      );
  };
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  geometry.setAttribute(
    "gesture",
    new THREE.InstancedBufferAttribute(new Float32Array(count * 2), 2),
  );
  mesh.name = name;
  mesh.userData.megafauna = megafauna;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  return mesh;
}
