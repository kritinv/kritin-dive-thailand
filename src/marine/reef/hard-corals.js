// Compact hard-corals use the same ring builder and instancing budgets
// as the existing nine habitat categories. Measurements are in metres
// before the per-colony transform. See docs/reef.md for observations.
import {
  colonyMesh,
  plateCoral,
  staghorn,
  fingers,
  scrolls,
  boulderCoral,
  lobes,
} from "./colony-models.js";
import { mushroom, radialSepta } from "./forms/mushroom-coral.js";
import { cauliflower } from "./forms/cauliflower-coral.js";
import { cabbage } from "./forms/cabbage-coral.js";
import { honeycombDome, domeCups } from "./forms/diploastrea-dome.js";
import { poritesHelmet } from "./forms/porites-helmet.js";
import { platygyra } from "./forms/platygyra-maze.js";
import { pavona, mapPavona } from "./forms/pavona-fronds.js";

export {
  mushroom,
  radialSepta,
  cauliflower,
  cabbage,
  honeycombDome,
  domeCups,
  poritesHelmet,
  platygyra,
  pavona,
};

// Profiles follow the sampled reef views in docs/references-*.md. They
// describe local silhouettes, not measured dimensions or species IDs.
// The root stays buried. Apply the same continuous displacement at every
// detail level so adjoining branches and the two faces of a leaf stay put.
function shapeColony(geometry, grow, index) {
  if (index === undefined) return;
  let width = 1,
    height = 1,
    lean = 0,
    ripple = 0;
  if (
    grow === plateCoral ||
    grow === cabbage ||
    grow === scrolls ||
    grow === pavona
  ) {
    if (index === 5 || index === 12) {
      // Project over a shelf at Hin Muang and Southwest Pinnacle.
      width = 1.21;
      height = 0.91;
      lean = 0.41;
    } else if ([24, 27, 30, 34].includes(index)) {
      // Low, overlapping plates with scalloped margins.
      width = 1.17;
      height = 0.72;
      ripple = 0.017;
    } else if (index === 15 || index === 35) {
      // Ruffled tiers at Japanese Gardens, more upright at Hin Raab.
      width = index === 15 ? 1.09 : 0.88;
      height = index === 15 ? 0.89 : 1.23;
      ripple = index === 15 ? 0.044 : 0.024;
    } else return;
  } else if (grow === staghorn || grow === cauliflower || grow === fingers) {
    if (index === 33 || index === 13) {
      width = 1.07;
      height = index === 33 ? 0.63 : 0.81;
    } else if (index === 2 || index === 25 || index === 28) {
      width = index === 2 ? 0.91 : 1.13;
      height = index === 2 ? 1.07 : 0.96;
      lean = 0.19;
    } else return;
  } else if (grow === lobes || grow === boulderCoral) {
    if (index === 2 || index === 36) {
      width = 1.16;
      height = 0.76;
    } else if (index === 8 || index === 35) {
      height = index === 35 ? 1.18 : 1.03;
      ripple = 0.045;
    } else return;
  } else return;

  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const crown = Math.max(0, y);
    const ridge = ripple * Math.sin(13 * x + 5 * z) * Math.cos(12 * z - 3 * x);
    position.setXYZ(
      i,
      width * x + lean * crown,
      y + (height - 1) * crown + Math.min(1, 4 * crown) * ridge,
      Math.sqrt(width) * z,
    );
  }
  geometry.computeVertexNormals();
}

// Bake texture coordinates into the shared geometry at each detail level.
export function regionalMesh(grow, detail, site) {
  const geometry = colonyMesh(grow, detail);
  shapeColony(geometry, grow, site?.index);
  const { position, uv } = geometry.attributes;
  if (grow === poritesHelmet || grow === platygyra) {
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i);
      const scale = 1.64 / (0.84 + y);
      uv.setXY(
        i,
        (position.getX(i) - (grow === poritesHelmet ? 0.14 * y : 0)) * scale,
        position.getZ(i) * scale,
      );
    }
  } else if (grow === pavona) {
    mapPavona(geometry.attributes, detail);
  }
  return geometry;
}

// Use the precomputed instance tangents to prefer level rock for disks.
// Independent variates leave all existing habitat and animal placements
// untouched. The weights are visual choices, not census estimates.
export function regionalForms(site) {
  const tao = site.index === 6 || site.region === "Koh Tao";
  const forest = site.region === "Losin";
  const inshore =
    site.region === "Koh Tao" && site.index >= 13 && site.index <= 19;
  const sheltered = site.index === 15 || site.index === 17;
  const eastern = site.region === "Koh Chang" || site.region === "Rayong";
  const krabi = ["Phi Phi Islands", "Koh Haa", "Koh Rok", "Koh Lanta"].includes(
    site.region,
  );
  const andaman = site.sea === "Andaman Sea";
  return (colony, roll, patch) => {
    const { p, transform, speciesIndex: id, scale } = colony;
    if (site.sea === "Gulf of California") {
      if (id === 2) return cauliflower;
      if (id === 8) return poritesHelmet;
      if (id === 4) return pavona;
      return;
    }
    if (forest) {
      // Windward edge also hosts compact branching colonies. Keep the
      // southern and western Acropora stands nearly continuous.
      const east = site.index === 38 ? 48 : 0;
      if (id === 8 && roll < (p.x > east + 18 ? 0.84 : 0.52) + patch * 0.38)
        return poritesHelmet;
      if (id === 2 && p.y > -21 && roll < (p.x > east + 18 ? 0.22 : 0.036))
        return cauliflower;
      return;
    }
    if (id === 8 && tao && scale > 1 && p.y > -22 && roll < 0.28 + patch * 0.36)
      return honeycombDome;
    if (inshore && id === 8 && p.y > -18 && roll > 0.92 - patch * 0.19)
      return platygyra;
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
    if (inshore && p.y > -12 && roll > (sheltered ? 0.56 : 0.84) - patch * 0.49)
      return pavona;
    if ((krabi || eastern) && p.y > -16 && roll > 0.69 - patch * 0.47)
      return cabbage;
  };
}
