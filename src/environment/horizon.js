import * as T from "three";
import { generator } from "./terrain.js";

const tau = 2 * Math.PI;

// Bearings in the sky shader run from south towards east. The islands lie
// south of Los Islotes and southwest of the offshore bank at El Bajo. At
// Cabo Pulmo the coast spans the western horizon. Relief is illustrative.
const bajaRidges = {
  45: { bearing: -0.14, extent: 1.01, height: 0.137, fade: 0.94 },
  46: { bearing: -0.73, extent: 0.44, height: 0.029, fade: 0.55 },
  47: { bearing: -1.5, extent: 1.24, height: 0.163, fade: 0.97 },
};

// A circular skyline, one height per bearing, for each of three overlapping
// ridges. These are scenery behind the navigable islands. The bearings and
// heights are artistic choices. Offshore stops keep a mostly open horizon.
export function distantCoast(site) {
  const id = site.index;
  const baja = bajaRidges[id];
  const open = [0, 4, 5, 6, 7, 9, 12, 26, 32, 37].includes(id);
  const karst = [1, 8, 20, 21, 22, 23, 28, 36, 41, 42].includes(id);
  const high = [10, 18, 34, 35].includes(id);
  const dry = [30, 31, 40, 43, 44].includes(id);
  const height =
    baja?.height ??
    ([38, 39].includes(id)
      ? 0
      : open
        ? 0.032
        : high
          ? 0.181
          : dry
            ? 0.079
            : karst
              ? 0.146
              : 0.129);
  const random = generator(4052 + id * 871);
  const direction =
    baja?.bearing ??
    (id === 11 ? 0.54 : (random() < 0.5 ? -1 : 1) * (0.32 + 0.87 * random()));
  const extent = baja?.extent ?? (open ? 0.41 : karst ? 0.69 : 0.94);
  const n = 4096,
    pixels = new Uint8Array(4 * n);
  for (let layer = 0; layer < 3 && height; layer++) {
    const relief = new Float32Array(n);
    const centre = direction + (random() - 0.5) * (baja ? 0.21 : 0.63);
    const radius = extent * (1.26 - 0.214 * layer);
    // A broad asymmetric shoulder with small outlying headlands. Offsets
    // vary with range so saddles reveal distant ridges through mist.
    const hills = baja
      ? [
          [centre - 0.58 * radius, 0.56 * radius, 0.68],
          [centre - 0.14 * radius, 0.76 * radius, 0.91],
          [centre + 0.38 * radius, 0.58 * radius, 0.66 + random() * 0.26],
          [centre + 0.87 * radius, 0.33 * radius, 0.35 + random() * 0.24],
        ]
      : [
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
        const v = h * (baja ? t : karst ? Math.sqrt(t) : t * (1.42 - 0.42 * t));
        ridge = Math.max(ridge, v) + 0.073 * Math.min(v, ridge);
      }
      relief[i] = ridge;
    }
    // Periodic, smoothly interpolated noise breaks up drainage divides at
    // several scales. Fine octaves resolve small clumps of trees at the crest.
    let weight = baja ? 0.226 : karst ? 0.238 : 0.174;
    for (let k = 16; k <= 2048; k *= 2) {
      const field = Float32Array.from({ length: k }, () => random() * 2 - 1);
      for (let i = 0; i < n; i++) {
        const x = (i * k) / n,
          j = Math.floor(x),
          f = x - j;
        // Angular divides and V-shaped valleys in the dry hills.
        const value =
          field[j] +
          (field[(j + 1) % k] - field[j]) * (baja ? f : f * f * (3 - 2 * f));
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
    // z in [0,1] mixes foliage tones. 2 selects bare, stratified slopes.
    profile: new T.Vector3(
      height,
      baja?.fade ?? (open ? 0.58 : 1),
      baja ? 2 : dry ? 0.74 : 0,
    ),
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
    bool desert=coastProfile.z>1.;
    if(desert)crown=0.;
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
    if(desert){
      // Sloping beds exposed in the cliff faces. Suppress narrow strata
      // offshore so sub-pixel bands don't flicker as the boat rocks.
      float bed=d.y*274.+5.2*sin(u*37.699)+2.8*gullies.r+.82*leaves.g;
      float strata=sin(bed)*.059+sin(2.4*bed)*.022;
      float rock=(leaves.r-.5)*.27+(treetops.g-.5)*.19;
      float flank=clamp(light.z+rock,0.,1.);
      farHill=mix(vec3(.252,.294,.384),vec3(.563,.558,.564),light.x);
      middle=mix(vec3(.251,.237,.243),vec3(.667,.509,.376),light.y);
      nearHill=mix(vec3(.168,.121,.112),vec3(.711,.489,.298),flank);
      nearHill+=vec3(1.,.88,.67)*strata*smoothstep(.05,.12,coastProfile.x);
    }
    // Low broken rock and a thin pale strand, visible at sheltered coves.
    float strand=(1.-smoothstep(.0001,.0028,d.y))*smoothstep(.43,.68,gullies.g);
    nearHill=mix(nearHill,vec3(.732,.716,.573),strand*.74);
    if(diveNight>.5){
      haze=vec3(.085,.137,.202);
      farHill*=vec3(.14,.22,.3);
      middle*=vec3(.09,.16,.27);
      nearHill*=vec3(.07,.14,.22);
    }
    vec3 c=mix(skyColor,mix(haze,farHill,(.52-mist)*fade),masks.r);
    c=mix(c,mix(haze,middle,(.73-mist)*fade),masks.g);
    c=mix(c,mix(haze,nearHill,(.91-mist)*fade),masks.b);
    return c;
  }
`;
