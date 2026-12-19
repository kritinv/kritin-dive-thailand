// Compact hard-corals use the same ring builder and instancing budgets
// as the existing nine habitat categories. Measurements are in metres
// before the per-colony transform. See docs/reef.md for observations.
import { colonyMesh } from "./colony-models.js";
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

// Bake texture coordinates into the shared geometry at each detail level.
export function regionalMesh(grow, detail) {
  const geometry = colonyMesh(grow, detail);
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
