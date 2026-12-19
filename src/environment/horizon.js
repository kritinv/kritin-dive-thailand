import * as T from "three";
import { generator } from "./terrain.js";

const tau = 2 * Math.PI;

// A circular skyline, one height per bearing, for each of three overlapping
// ridges. These are scenery behind the navigable islands. The bearings and
// heights are artistic choices. Offshore stops keep a mostly open horizon.
export function distantCoast(site) {
  const id = site.index;
  const open = [0, 4, 5, 6, 7, 9, 12, 26, 32, 37].includes(id);
  const karst = [1, 8, 20, 21, 22, 23, 28, 36, 41, 42].includes(id);
  const high = [10, 18, 34, 35].includes(id);
  const dry = [30, 31, 40, 43, 44].includes(id);
  const height = [38, 39].includes(id)
    ? 0
    : open
      ? 0.032
      : high
        ? 0.181
        : dry
          ? 0.079
          : karst
            ? 0.146
            : 0.129;
  const random = generator(4052 + id * 871);
  const direction =
    id === 11 ? 0.54 : (random() < 0.5 ? -1 : 1) * (0.32 + 0.87 * random());
  const extent = open ? 0.41 : karst ? 0.69 : 0.94;
  const n = 4096,
    pixels = new Uint8Array(4 * n);
  for (let layer = 0; layer < 3 && height; layer++) {
    const relief = new Float32Array(n);
    const centre = direction + (random() - 0.5) * 0.63;
    const radius = extent * (1.26 - 0.214 * layer);
    // A broad asymmetric shoulder with small outlying headlands. Offsets
    // vary with range so saddles reveal distant ridges through mist.
    const hills = [
      [centre, radius, 0.82],
      [centre - 0.38 * radius, 0.62 * radius, 0.68 + random() * 0.32],
      [centre + 0.62 * radius, 0.57 * radius, 0.37 + random() * 0.37],
      [
        centre - Math.sign(direction) * (radius * 1.15 + 0.43),
        radius * 0.52,
        0.36 + random() * 0.23,
      ],
      [
        centre + 2.87 + random() * 0.61,
        radius * 0.39,
        open ? 0 : 0.45 + random() * 0.38,
      ],
    ];
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n;
      let ridge = 0;
      for (const [c, r, h] of hills) {
        if (!h) continue;
        const t = Math.max(0, 1 - (1 - Math.cos(a - c)) / (1 - Math.cos(r)));
        const v = h * (karst ? Math.sqrt(t) : t * (1.42 - 0.42 * t));
        ridge = Math.max(ridge, v) + 0.073 * Math.min(v, ridge);
      }
      relief[i] = ridge;
    }
    // Periodic, smoothly interpolated noise breaks up drainage divides at
    // several scales. Fine octaves resolve small clumps of trees at the crest.
    let weight = karst ? 0.238 : 0.174;
    for (let k = 16; k <= 2048; k *= 2) {
      const field = Float32Array.from({ length: k }, () => random() * 2 - 1);
      for (let i = 0; i < n; i++) {
        const x = (i * k) / n,
          j = Math.floor(x),
          f = x - j;
        const value =
          field[j] + (field[(j + 1) % k] - field[j]) * f * f * (3 - 2 * f);
        relief[i] += value * weight * Math.min(1, relief[i] * 3.6);
      }
      weight *= 0.61;
    }
    for (let i = 0; i < n; i++) {
      const rise = Math.max(0, relief[i] - 0.031);
      pixels[4 * i + layer] = Math.min(
        255,
        Math.round(196 * rise * (1 - 0.152 * layer)),
      );
    }
  }
  const map = new T.DataTexture(pixels, n, 1);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.wrapS = T.RepeatWrapping;
  map.needsUpdate = true;
  return {
    map,
    profile: new T.Vector3(height, open ? 0.58 : 1, dry ? 0.74 : 0),
  };
}

export const distantCoastShader = `
  uniform sampler2D coastRidges;
  uniform vec3 coastProfile;
  vec3 forestHorizon(vec3 d, vec3 skyColor) {
    float pixel=max(.00036,.64*fwidth(d.y));
    if(d.y<0. || d.y>coastProfile.x || coastProfile.x==0.)return skyColor;
    float u=atan(d.x,d.z)*.1591549431;
    float fade=coastProfile.y;
    vec3 elevation=texture2D(coastRidges,vec2(u,.5)).rgb*coastProfile.x;
    if(max(elevation.r,max(elevation.g,elevation.b))<d.y-.004)return skyColor;
    // Integer horizontal repeats keep foliage continuous across north.
    vec2 uv=vec2(u*12.,d.y*1.91);
    vec3 gullies=texture2D(diveNoise,uv*vec2(1.,.55)).rgb;
    vec3 leaves=texture2D(diveNoise,uv*4.+.054*gullies.gb).rgb;
    vec3 treetops=texture2D(diveNoise,uv*vec2(8.,7.)).rgb;
    float crown=(leaves.g-.5)*.0056+(treetops.r-.5)*.0025;
    vec3 h=elevation+crown*vec3(.37,.7,1.)*fade;
    vec3 masks=smoothstep(vec3(d.y-pixel),vec3(d.y+pixel),h)*
      smoothstep(vec3(.0002),vec3(.0028),elevation);
    // Approximate light on the three visible slopes using their actual
    // skyline gradients, offset down the slopes by the gullies below.
    float bend=.004*(gullies.g-.5)+.0015*(leaves.b-.5);
    vec3 leftHill=texture2D(coastRidges,vec2(u+bend-.0016,.5)).rgb;
    vec3 rightHill=texture2D(coastRidges,vec2(u+bend+.0016,.5)).rgb;
    float sunAcross=dot(diveSun.xz,vec2(d.z,-d.x));
    float sunBehind=dot(diveSun.xz,d.xz);
    vec3 light=clamp(.54-.48*sunBehind+(leftHill-rightHill)*sunAcross*5.
       +vec3(gullies.g,gullies.b,leaves.g)*.56-.28,0.,1.);
    float foliage=(leaves.r-.5)*.21+(leaves.g-.5)*.58+(treetops.g-.5)*.44;
    vec3 haze=vec3(.686,.828,.89)+.062*sunBehind;
    float mist=.26*exp(-d.y*62.)+.07*gullies.b;
    vec3 farHill=mix(vec3(.226,.372,.449),vec3(.439,.584,.591),light.x);
    vec3 middle=mix(vec3(.11,.235,.267),vec3(.331,.461,.394),light.y+.38*foliage);
    vec3 treeLight=mix(vec3(.278,.413,.218),vec3(.457,.433,.243),coastProfile.z);
    vec3 nearHill=mix(vec3(.058,.168,.164),treeLight,clamp(light.z+foliage,0.,1.));
    nearHill+=vec3(.085,.092,.059)*(treetops.r-.5);
    // Low broken rock and a thin pale strand, visible at sheltered coves.
    float strand=(1.-smoothstep(.0001,.0028,d.y))*smoothstep(.43,.68,gullies.g);
    nearHill=mix(nearHill,vec3(.732,.716,.573),strand*.74);
    vec3 c=mix(skyColor,mix(haze,farHill,(.52-mist)*fade),masks.r);
    c=mix(c,mix(haze,middle,(.73-mist)*fade),masks.g);
    c=mix(c,mix(haze,nearHill,(.91-mist)*fade),masks.b);
    return c;
  }
`;
