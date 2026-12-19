// Compact hard-corals use the same ring builder and instancing budgets
// as the existing nine habitat categories. Measurements are in metres
// before the per-colony transform. See docs/reef.md for observations.
import { point } from "./colony-models.js";
const { cos, sin, sqrt, exp } = Math;

// A single mushroom polyp. The outside edge folds under, the central
// depression is an elongated mouth, and septa radiate from the oral disc.
export function mushroom(detail, ring) {
  const n = [12, 32, 128][detail];
  let last;
  function layer(r, h, shade, ridge = 0, oval = 1) {
    last = ring(n, last, (a) => {
      const ripple = 1 + 0.021 * sin(a * 5) + 0.019 * cos(a * 7);
      const crest = detail === 2 ? ridge * (0.5 + 0.5 * cos(32 * a)) : 0;
      const x = r * ripple * cos(a),
        z = r * ripple * sin(a) * oval;
      const lip = (0.007 * sin(3 * a + 0.56) * r) / 0.124;
      return [x, h + lip + 0.003 * crest, z, shade + 0.32 * crest];
    });
  }
  layer(0.037, -0.018, 0.23);
  layer(0.122, 0.018, 0.54);
  layer(0.125, 0.028, 1.31, 0.62);
  if (detail) layer(0.108, 0.039, 0.83, 1);
  layer(0.064, 0.052, 0.97, 1);
  if (detail) layer(0.037, 0.061, 1.09, 0.82, 0.85);
  layer(0.025, 0.055, 1.19, 0.18, 0.46);
  if (detail) layer(0.021, 0.049, 0.49, 0, 0.33);
  ring(n, last, () => [0, 0.041, 0, 0.15], true);
}

// Closely spaced knots on short interleaving twigs. The major forks stay
// fixed across detail levels so the silhouette survives a long approach.
export function cauliflower(detail, ring, branch) {
  const segments = [3, 4, 6][detail];
  const foot = point(0, -0.032, 0);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39996;
    const axis = point(cos(a), 0, sin(a)),
      side = point(-sin(a), 0, cos(a));
    const r = 0.24 * sqrt(((i * 5) % 9) / 8);
    const joint = axis.clone().multiplyScalar(r * 0.55);
    joint.y = 0.147 - 0.22 * r;
    const tip = axis.clone().multiplyScalar(r);
    tip.y = 0.325 - 0.43 * r + 0.019 * cos(3 * i);
    const base = foot.clone().addScaledVector(axis, r * 0.28);
    if (!detail) {
      branch(base, tip, 0.077, 0.042, 0.27, 1.28, segments, true);
      continue;
    }
    branch(base, joint, 0.063, 0.048, 0.22, 0.68, segments);
    branch(joint, tip, 0.049, 0.021, 0.59, 1.2, segments, true);
    for (const sign of [-1, 1]) {
      const twig = joint.clone().lerp(tip, 0.4 + sign * 0.126);
      const end = tip
        .clone()
        .addScaledVector(side, 0.065 * sign)
        .addScaledVector(axis, 0.029);
      end.y += sign * 0.021 - 0.026;
      branch(twig, end, 0.042, 0.018, 0.65, 1.22, segments, true);
      if (detail !== 2) continue;
      const split = end
        .clone()
        .addScaledVector(axis, 0.034)
        .addScaledVector(side, -sign * 0.012);
      split.y += 0.025;
      branch(
        twig.clone().lerp(end, 0.52),
        split,
        0.024,
        0.015,
        0.82,
        1.49,
        4,
        true,
      );
      for (let k = 0; k < 3; k++) {
        const from = twig.clone().lerp(end, 0.27 + k * 0.256);
        const bud = from
          .clone()
          .addScaledVector(axis, k % 2 ? 0.029 : -0.024)
          .addScaledVector(side, 0.022 * sign);
        bud.y += 0.017;
        branch(from, bud, 0.016, 0.011, 0.74, 1.22, 4, true);
      }
    }
  }
}

// Contorted unifacial sheets in a nested rosette. Each tier opens at a
// different azimuth and the lower surface darkens towards the shared base.
export function cabbage(detail, ring) {
  const n = [7, 16, 38][detail];
  for (let i = 0; i < 3; i++) {
    const phase = i * 2.24,
      radius = 0.46 - i * 0.139,
      h = 0.268 + 0.073 * i;
    let last;
    const layer = (t, thickness, light) => {
      last = ring(n, last, (a) => {
        const fold = cos(4 * a + phase + t * 0.85) + 0.57 * sin(7 * a - phase);
        const notch = exp(-6.1 * (1 - cos(a - phase)));
        const margin = 0.013 * sin(13 * a + phase) * t * t * t;
        const slope = sin(a + phase) * 0.03;
        const rad =
          radius * (0.21 + 0.79 * t * t) +
          (0.029 * fold - 0.077 * notch) * t +
          thickness;
        const y =
          h * t -
          0.047 +
          (slope + 0.046 * fold - 0.17 * notch) * t * t +
          margin;
        return [
          cos(a) * rad + 0.042 * t * cos(phase),
          y,
          sin(a) * rad + 0.023 * t * sin(phase),
          light * (1 + 0.11 * fold - 0.23 * notch),
        ];
      });
    };
    layer(0, 0.01, 0.27);
    if (detail) layer(0.53, 0.013, 0.45);
    if (detail === 2) layer(0.85, 0.013, 0.75);
    layer(0.979, 0.012, 0.89);
    layer(1, 0.003, 1.61);
    if (detail) layer(0.974, -0.003, 1.06);
    if (detail === 2) layer(0.83, -0.003, 0.93);
    layer(0.42, -0.004, 0.56);
    ring(n, last, () => [0, 0.013, 0, 0.22], true);
  }
}

// Massive, regular dome with a mottled skirt. Most fine structure comes
// from the low, thick-walled corallites in the material rather than facets.
export function honeycombDome(detail, ring) {
  const n = [9, 17, 34][detail],
    bands = [4, 8, 15][detail];
  let last;
  for (let j = 0; j < bands; j++) {
    const t = j / bands,
      angle = t * 1.83 - 0.259;
    last = ring(n, last, (a) => {
      const warp = 0.039 * sin(a * 5 + 0.47) + 0.023 * cos(a * 7 + 2.46 * t);
      const radius = 0.543 * cos(angle) * (1 + warp);
      const x = cos(a) * radius,
        z = sin(a) * radius;
      const y =
        0.061 +
        0.489 * sin(angle) +
        0.018 * sin(x * 14 + z * 3) * cos(z * 11 - x * 4);
      return [x, y, z, (0.36 + 0.96 * sqrt(t)) * (1 + warp * 0.94)];
    });
  }
  ring(n, last, () => [0, 0.55, 0, 1.33], true);
}

// Use the precomputed instance tangents to prefer level rock for disks.
// Independent variates leave all existing habitat and animal placements
// untouched. The weights are visual choices, not census estimates.
export function regionalForms(site) {
  const tao = site.index === 6 || site.region === "Koh Tao";
  const forest = site.region === "Losin";
  const eastern = site.region === "Koh Chang" || site.region === "Rayong";
  const krabi = ["Phi Phi Islands", "Koh Haa", "Koh Rok", "Koh Lanta"].includes(
    site.region,
  );
  const andaman = site.sea === "Andaman Sea";
  return (colony, roll, patch) => {
    const { p, transform, speciesIndex: id, scale } = colony;
    if (forest) {
      // Windward edge also hosts compact branching colonies. Keep the
      // southern and western Acropora stands nearly continuous.
      const east = site.index === 38 ? 48 : 0;
      if (id === 2 && p.y > -21 && roll < (p.x > east + 18 ? 0.22 : 0.036))
        return cauliflower;
      return;
    }
    if (id === 8 && tao && scale > 1 && p.y > -22 && roll < 0.28 + patch * 0.36)
      return honeycombDome;
    if (
      id === 2 &&
      (tao || eastern || andaman) &&
      p.y > -17 &&
      roll < 0.29 + patch * 0.54
    )
      return cauliflower;
    if (id !== 4 || p.y < -22) return;
    if ((tao || eastern) && scale > 0.54 && scale < 1.04 && roll < 0.48) {
      const m = transform.elements;
      if (m[5] > 0.958 * Math.hypot(m[4], m[5], m[6])) return mushroom;
    }
    if ((krabi || eastern) && p.y > -16 && roll > 0.69 - patch * 0.47)
      return cabbage;
  };
}

// Both patterns use undeformed local coordinates. Filter the high-frequency
// relief by the projected footprint, preserving the silhouette at a distance.
export const radialSepta = `
  vec2 disc=coralLocal.xz;
  float radius=length(disc);
  float px=max(length(dFdx(disc)),length(dFdy(disc)));
  float detail=1.-smoothstep(.001,.006,px);
  float theta=atan(disc.y,disc.x+.00001);
  float primary=cos(32.*theta+.24*sin(21.*theta+radius*54.));
  float crown=pow(max(primary,0.),2.);
  float inner=smoothstep(.022,.029,length(disc*vec2(1.,2.17)));
  float small=pow(max(0.,cos(64.*theta+.24*sin(42.*theta+radius*59.))),3.);
  float teeth=.74+.26*sin(831.*radius+.84*primary);
  float ridge=crown*.63+small*.49*smoothstep(.051,.09,radius);
  tissueHeight=mix(.48+.16*fine.a,.27+teeth*ridge,inner*detail);
  diffuseColor.rgb*=mix(vec3(.45,.29,.24),vec3(1.08,.99,.95),inner);
`;

export const domeCups = `
  vec2 projected=coralLocal.xz*inversesqrt(max(.31,.5+coralLocal.y));
  vec2 local=projected*70.+.18*clouds.gb+.12*cups.ar;
  float px=max(length(dFdx(local)),length(dFdy(local)));
  vec2 grid=vec2(1.,1.732051);
  vec2 a=mod(local,grid)-grid*.5;
  vec2 b=mod(local+grid*.5,grid)-grid*.5;
  vec2 cell=dot(a,a)<dot(b,b)?a:b;
  float radius=length(cell);
  float spokes=cos(22.*atan(cell.y,cell.x+.00001))*(1.-smoothstep(.012,.091,px));
  float crest=1.-smoothstep(.028,.239,abs(radius-.182));
  float opening=1.-smoothstep(.03,.109,radius);
  float fineWall=.36+.54*crest-.29*opening+.142*spokes*crest;
  tissueHeight=mix(.51+.103*cups.a,fineWall,1.-smoothstep(.15,.74,px));
`;
