import { Matrix4, Quaternion, Vector3 } from "three";
import { generator } from "../../environment/terrain.js";
import { reefProfile } from "./reef-profiles.js";

// Extend a stand with smaller versions of forms already growing there.
// Search in 3D so a cliff and the reef below it can both support a patch.
const cell = (value) => Math.floor(value / 2);
const key = (x, y, z) => x * 1048576 + y * 1024 + z;
const up = new Vector3(0, 1, 0);
const radius = [0.27, 0.2, 0.35, 0.34, 0.52, 0.39, 0.25, 0.1, 0.47];
export function fillReef(site, floor, colonies, limit, types = []) {
  const { cover, crown } = reefProfile(site.index);
  if (crown == null || !floor.rock || !limit) return;
  const random = generator(150337 + site.index);
  const andaman = site.sea === "Andaman Sea";
  // A second, shorter tier grows between adult stands in the Andaman.
  // Keep the first cohort's seed, and never use a recruit as a parent.
  const recruits = generator(28453 + site.index);
  const occupied = new Map();
  function plant(c) {
    const { x, y, z } = c.p;
    const id = key(cell(x), cell(y), cell(z));
    let group = occupied.get(id);
    if (!group) occupied.set(id, (group = []));
    group.push(c);
  }
  for (const colony of colonies) plant(colony);
  function room(p, spread) {
    const cx = cell(p.x),
      cy = cell(p.y),
      cz = cell(p.z);
    for (let i = cx - 1; i <= cx + 1; i++)
      for (let j = cy - 1; j <= cy + 1; j++)
        for (let k = cz - 1; k <= cz + 1; k++) {
          const group = occupied.get(key(i, j, k));
          if (!group) continue;
          for (const other of group) {
            const space =
              spread +
              Math.min(1.4, (radius[other.speciesIndex] ?? 0.4) * other.scale);
            if (p.distanceToSquared(other.p) < space * space) return false;
          }
        }
    return true;
  }
  const p = new Vector3(),
    normal = new Vector3();
  const spin = new Quaternion(),
    tilt = new Quaternion();
  const entry = new Vector3(site.spawn[0], -site.spawn[1], site.spawn[2]);
  for (let i = 0; i < limit; i++) grow(colonies[i], random, false);
  if (andaman)
    for (let i = 0; i < limit; i++) grow(colonies[i], recruits, true);
  function grow(parent, random, small) {
    const kind = parent.speciesIndex;
    if (![0, 2, 4, 8].includes(kind) || parent.scale < 0.59 || parent.p.y < -29)
      return;
    if (small && parent.p.y < -19) return;
    const { x, z } = parent.p;
    const band =
      0.5 +
      0.29 * Math.sin(x * 0.47 + z * 0.35) +
      0.21 * Math.sin(z * 0.72 - 0.22 * x);
    if (
      small
        ? band < 0.35 || random() > 0.28 + 0.54 * band
        : random() > (0.19 + 0.84 * cover) * (0.42 + 0.76 * band)
    )
      return;
    const scale = small
      ? Math.min(0.55, parent.scale * (0.23 + 0.2 * random()))
      : Math.min(0.78, parent.scale * (0.31 + 0.33 * random()));
    const spread = radius[kind] * scale + 0.07;
    const range = types[parent.renderIndex]?.depthRange;
    const angle = random() * Math.PI * 2;
    for (let attempt = 0; attempt < (small ? 5 : 3); attempt++) {
      const a = angle + 2.4 * attempt,
        r =
          parent.scale * radius[kind] +
          spread +
          (small ? 0.035 + 0.24 * random() : 0.12 + 0.42 * random());
      const u = x + r * Math.sin(a),
        v = z + r * Math.cos(a),
        h = floor(u, v);
      if (h > -1.2 || Math.abs(h - parent.p.y) > 1.06 || !floor.rock(u, v))
        continue;
      if (range && (-h < range[0] || -h > range[1])) continue;
      p.set(u, h, v);
      if (
        p.distanceToSquared(entry) < 4 ||
        site.hookPoints?.some(([i, , j]) => Math.hypot(u - i, v - j) < 1.7) ||
        !room(p, spread)
      )
        continue;
      normal
        .set(
          floor(u - 0.11, v) - floor(u + 0.11, v),
          0.22,
          floor(u, v - 0.11) - floor(u, v + 0.11),
        )
        .normalize();
      if (normal.y < (kind === 0 ? 0.26 : 0.51)) continue;
      tilt
        .setFromUnitVectors(up, normal.lerp(up, 0.33).normalize())
        .multiply(spin.setFromAxisAngle(up, a));
      const dimensions = new Vector3(
        scale,
        scale * (0.71 + 0.39 * random()),
        scale * (0.73 + 0.34 * random()),
      );
      const juvenile = {
        p: p.clone(),
        scale,
        speciesIndex: kind,
        renderIndex: parent.renderIndex,
        scientificName: parent.scientificName,
        transform: new Matrix4().compose(p, tilt, dimensions),
        tint: parent.tint
          .clone()
          .offsetHSL(
            0.026 * (random() - 0.5),
            -0.025,
            0.025 + 0.048 * random(),
          ),
        distance: 0,
        juvenile: true,
      };
      if (small) {
        // Pigment follows the patch. Limit the chalkier tips to shallow
        // hard growth. Keep the separate red and violet wall palettes.
        if (kind !== 0)
          juvenile.tint.offsetHSL(
            0.045 * Math.sin(1.38 * u + 0.54 * v),
            -0.025,
            0.057,
          );
        juvenile.recruit = true;
      }
      plant(juvenile);
      colonies.push(juvenile);
      break;
    }
  }
}
