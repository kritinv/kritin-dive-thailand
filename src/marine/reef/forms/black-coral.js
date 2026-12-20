import { Color, Object3D } from "three";
import { generator } from "../../../environment/terrain.js";
import { point, TAU } from "../colony-math.js";

// Gulf Antipatharia. Black refers to the skeleton beneath pale or golden
// tissue. Thin branches spread out in three dimensions.
// https://www.chaloklum-diving.com/marine-life-guide-koh-phangan/corals-more-cnidaria/hexacorals-zoantharia/black-coral-antipatharia-family/
export function blackCoral(detail, ring, branch) {
  const random = generator(4115);
  const root = point(0, 0.09, 0);
  branch(point(0, -0.09, 0), root, 0.031, 0.021, 0.04, 0.17, 4 + detail);
  const weight = [2.4, 1.4, 1][detail];
  for (let n = 0; n < 7; n++) {
    const a = 2.4 * n + random() * 0.3;
    const radial = point(Math.cos(a), 0, Math.sin(a));
    const side = point(-radial.z, 0, radial.x);
    const reach = 0.04 + n * 0.061;
    const height = 0.93 - reach + 0.17 * random();
    let p = root;
    for (let j = 1; j <= 4; j++) {
      const t = j / 4;
      const tip = root
        .clone()
        .addScaledVector(radial, reach * t * (1.45 - 0.45 * t))
        .addScaledVector(side, (random() - 0.5) * 0.087);
      tip.y += t * height;
      tip.x += 0.14 * t * t;
      const size = 0.012 - 0.009 * t;
      branch(
        p,
        tip,
        (size + 0.003) * weight,
        size * weight,
        0.07 + t * 0.54,
        t * 0.94,
        3 + detail,
      );
      // Consume the same random values at every LOD to preserve the skyline.
      for (const sign of [-1, 1]) {
        const foot = p.clone().lerp(tip, 0.47 + 0.3 * sign);
        const end = foot
          .clone()
          .addScaledVector(side, sign * (0.074 + random() * 0.132))
          .addScaledVector(radial, 0.039 + random() * 0.102);
        end.y += 0.074 + random() * 0.144;
        if (!detail && (j === 1 || sign === -1)) continue;
        branch(foot, end, 0.0059 * weight, 0.0026 * weight, 0.44, 1.24);
        for (let k = 0; k < [0, 2, 6][detail]; k++) {
          const base = foot.clone().lerp(end, 0.16 + 0.137 * ((k * 5) % 6));
          const bud = base
            .clone()
            .addScaledVector(radial, (k % 2 ? 1 : -1) * (0.025 + 0.04 * t))
            .addScaledVector(side, 0.032 * sign);
          bud.y += 0.059 + 0.032 * Math.sin(n + j + k);
          branch(
            base,
            bud,
            0.0033 * weight,
            0.0019 * weight,
            0.82,
            1.61,
            3,
            detail === 2,
          );
        }
      }
      p = tip;
    }
  }
}

// https://thai-scuba.com/wp/project/ko-ran-ped-gallery/
// Southern rocks around 15 m. Exact colonies and sizes are illustrative.
export function southernThicket(floor, colonies, renderIndex) {
  const random = generator(4159);
  const model = new Object3D();
  const colors = [0xfff7de, 0xf6eebf, 0xffdc4c, 0xffc348, 0xffeb7b, 0xfba95b];
  const nearby = colonies.filter(({ p }) => p.x < -6 && p.z > 37 && p.z < 52);
  let added = 0;
  for (let i = 0; i < 600 && added < 76; i++) {
    const x = -19 + 11 * random(),
      z = 40 + 10 * random();
    const y = floor(x, z);
    if (y < -16 || y > -14.2 || !floor.rock(x, z)) continue;
    const p = point(x, y - 0.04, z);
    const scale = 0.55 + 0.88 * random();
    if (
      nearby.some(
        (c) => c.p.distanceToSquared(p) < (0.366 * (scale + c.scale)) ** 2,
      )
    )
      continue;
    model.position.copy(p);
    model.rotation.set(
      0.28 * (random() - 0.5),
      TAU * random(),
      0.28 * (random() - 0.5),
    );
    model.scale.set(
      scale,
      scale * (0.83 + 0.35 * random()),
      scale * (0.68 + 0.3 * random()),
    );
    model.updateMatrix();
    const colony = {
      p,
      scale,
      transform: model.matrix.clone(),
      tint: new Color(colors[Math.floor(random() * colors.length)]),
      speciesIndex: 9,
      renderIndex,
    };
    nearby.push(colony);
    colonies.push(colony);
    added++;
  }
}
