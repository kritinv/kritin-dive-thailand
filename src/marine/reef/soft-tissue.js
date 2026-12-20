import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
} from "three";
import { generator } from "../../environment/terrain.js";

const size = 256;
const { PI, abs, sin, cos, max, min, hypot } = Math;
const saturate = (x) => min(1, max(0, x));
const byte = (x) => Math.round(255 * saturate(x));
let pixels;

// One tile for the entire forest. R and G wrap around fleshy branches.
// B and A hold the radial relief and silhouette of one open polyp.
function bake() {
  const data = new Uint8Array(size * size * 4);
  const random = generator(70749);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const offset = (i + j * size) * 4;
      const u = (i + 0.5) / size,
        v = (j + 0.5) / size;
      const x = u * 2 - 1,
        y = v * 2 - 1;
      const r = hypot(x, y),
        angle = Math.atan2(y, x);
      const arm = Math.round((angle * 4) / PI);
      const a = angle - (arm * PI) / 4;
      const length = 0.86 + 0.063 * cos(arm * PI * 0.75);
      const along = (r * cos(a)) / length;
      const side = r * sin(a) + 0.026 * sin(5 * along + (arm * PI) / 2);
      // Short side branches lean towards the end of each tentacle.
      const span = 0.039 + 0.127 * sin(PI * min(1, along));
      const edge = abs(side) / span;
      const rib = (along - 0.146 * edge) * 10.5;
      const teeth = 1 - 2 * abs(Math.round(rib) - rib);
      const shaft = saturate((0.34 - edge) * 6);
      const barbs = saturate((1 - edge) * 6) * saturate((teeth - 0.22) * 3);
      const disc = saturate((0.231 - r) * 47);
      const mouth = saturate(1 - r * 11);
      const flesh = max(disc, max(shaft, barbs) * saturate((1 - along) * 23));
      data[offset + 1] = byte(
        0.37 +
          random() * 0.22 +
          0.12 * cos(88 * u * PI + 2 * sin(14 * v * PI)) * sin(42 * v * PI),
      );
      data[offset + 2] = byte(
        (0.29 + 0.4 * shaft + 0.21 * teeth + 0.1 * along) * flesh -
          0.53 * mouth,
      );
      data[offset + 3] = byte(flesh);
    }
  // Seed short, tapered sclerites beneath the surface. Wrap both ends of
  // every stroke so magnification never exposes seams at the tile edge.
  for (let i = 0; i < 1800; i++) {
    const x = random() * size,
      y = random() * size;
    const angle = PI * random() + 0.37 * sin(0.12 * x);
    const length = 1.5 + 4.7 * random();
    const intensity = 0.28 + 0.72 * random();
    const dx = cos(angle),
      dy = sin(angle);
    for (let j = -7; j <= 7; j++)
      for (let k = -7; k <= 7; k++) {
        const a = (j * dx + k * dy) / length;
        const b = k * dx - j * dy;
        const shade = 1 - a * a - b * b * 0.63;
        if (shade <= 0) continue;
        const at =
          ((Math.floor(x + j) & (size - 1)) +
            (Math.floor(y + k) & (size - 1)) * size) *
          4;
        data[at] = max(data[at], byte(intensity * shade));
      }
  }
  return data;
}

// A scene owns its GPU handle. The baked CPU pixels survive site switches.
export function plumeTexture() {
  const map = new DataTexture((pixels ??= bake()), size, size);
  map.name = "Soft coral tissue";
  map.wrapS = map.wrapT = RepeatWrapping;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

export function plumeSkin(shader) {
  const varyings = `
    varying vec3 branchPoint;
    varying vec3 projection;
    varying vec3 treeTint;
    varying float vigour;
    varying float colonySeed;
  `;
  shader.vertexShader =
    varyings +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
    #include <begin_vertex>
    colonySeed = fract(dot(instanceMatrix[3].xz,vec2(.781,.493)));
    treeTint = instanceColor;
    vigour = color.g;
    branchPoint = position * clamp(length(instanceMatrix[0].xyz),.58,1.72);
    projection = objectNormal * objectNormal;
    float crown = smoothstep(.0,.29,position.y);
    float stretch = colonySeed-.5;
    float twist = sin(6.28*colonySeed+position.y*4.4+position.z*3.8);
    // Coherent warps keep the mouths attached as a whole tuft expands.
    transformed.x += stretch*position.y*(.16+.095*sin(8.*position.z));
    transformed.z += stretch*.12*position.x;
    transformed.xz *= 1.+crown*vec2(.19,-.13)*twist;
    transformed.y *= 1.+crown*(.28*stretch+.062*sin(position.x*9.+colonySeed*12.));
    float spread = sin(dot(position,vec3(12.6,7.9,8.7))+colonySeed*6.28);
    transformed.xz += crown*position.xz*(.083*spread+.13*stretch);
    transformed.y += crown*.017*spread;
    `,
    );
  shader.fragmentShader =
    varyings +
    shader.fragmentShader
      .replace(
        "#include <map_fragment>",
        `
    // No single projection is reliable on all the bends of the stalk.
    // Blend three projections in rest space so they follow the current.
    vec3 w = projection * projection;
    w /= max(1.e-5, w.x+w.y+w.z);
    vec3 p = branchPoint*7.2 + vec3(.37,.41,.83)*colonySeed;
    vec2 flecks = w.x*texture2D(map,p.zy).rg +
                  w.y*texture2D(map,p.xz).rg +
                  w.z*texture2D(map,p.xy).rg;
    vec3 q = p*.069;
    vec2 mottling = w.x*texture2D(map,q.zy).rg +
                    w.y*texture2D(map,q.xz).rg +
                    w.z*texture2D(map,q.xy).rg;
    vec2 plume = texture2D(map,vMapUv).ba;
    float opening = step(0.,vMapUv.x);
    float pixel = max(length(dFdx(vMapUv)),length(dFdy(vMapUv)));
    float feather = 1.-smoothstep(.038,.26,pixel);
    float tip = smoothstep(.87,1.58,vigour);
    float micro = flecks.r + .43*(flecks.g-.5);
    float blotch = mottling.r + .71*(mottling.g-.5);
    float grain = .57*micro + .29*blotch;
    float marbling = .5+.5*sin(24.*q.x+33.*q.y+17.*q.z+2.3*sin(21.*q.y-17.*q.x));
    float pocket = smoothstep(-.04,.29,length(branchPoint.xz)+.12*branchPoint.y);
    float flush = smoothstep(.16,.9,marbling+.32*blotch);
    vec3 localTint = treeTint * mix(vec3(.73,.66,.85),vec3(1.29,1.11,1.02),flush);
    float dusk = smoothstep(.11,1.19,vigour);
    float spicules = smoothstep(.08,.8,micro-.16*blotch);
    float plumeHeight = mix(grain,plume.x,opening);
    float trim = mix(.14,.48,feather);
    // Defer the cutout until all derivative-based shading is complete.
    `,
      )
      .replace(
        "#include <color_fragment>",
        `
    // Scatter the incident light through a milky stalk. Keep its base
    // in shadow and carry most of the local pigment on the terminal buds.
    vec3 cream = vec3(1.,.816,.715);
    float stalk = (1.-tip)*(.047+.32*colonySeed*colonySeed*colonySeed);
    vec3 stem = mix(localTint, cream, stalk*(.51+.19*blotch+.34*marbling));
    float lift = dusk*(.89+.23*marbling);
    vec3 tissue = stem*(.17+.89*lift);
    tissue *= (.64+.74*blotch+.56*micro);
    tissue += cream*(spicules*.275+micro*.125)*lift;
    vec3 bloom = localTint*vec3(1.51,1.25,1.36) + cream*(.014+.092*blotch+.14*micro);
    bloom *= (.61+.33*vigour+.53*blotch+.14*marbling);
    vec3 pigment = mix(tissue,bloom,tip);
    pigment = mix(pigment, (.75*bloom + cream*vec3(.61,.47,.42)*(.56+.84*marbling))*(.23+1.33*plume.x),opening);
    // The interior of each fork receives less sky light.
    diffuseColor.rgb *= pigment*mix(.73,1.11,pocket);
    `,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `
    #include <normal_fragment_maps>
    vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
    vec3 b = cross(dy,normal), t = cross(normal,dx);
    float det = dot(dx,b);
    float relief = .0024*plumeHeight;
    vec3 slope = (dFdx(relief)*b+dFdy(relief)*t)*sign(det)/max(abs(det),1.e-9);
    normal = normalize(normal-slope*inversesqrt(1.+2.9*dot(slope,slope)));
    // Thin tissue at the silhouette receives some of the light incident
    // on both sides. This uses the game's lighting, including the torch.
    vec3 eye = normalize(vViewPosition);
    float rim = 1.-abs(dot(eye,normal));
    normal = normalize(normal+eye*(.042+.135*tip+.195*rim));
    if (opening>.5 && plume.y<trim) discard;
    `,
      );
}
