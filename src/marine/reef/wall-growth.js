import { Color, Matrix4, Quaternion, Vector3 } from "three";
import { generator } from "../../environment/terrain.js";
import { TAU, up } from "./colony-math.js";

// Small-scale wall decoration, separate from free-standing barrel sponges.
// Tint and patch density are artistic estimates. See docs/reef.md. A smooth
// band on the wall groups neighbouring patches into a single colour family.
const beds = {
  3: [8, 0xa63720, 0xd7742d, 0x922f31],
  7: [0.58, 0xbd5018, 0xc84611, 0xe99b28],
  28: [0.89, 0xe68821, 0xaa3a15, 0xf29b19],
  6: [0.35, 0x953a1b, 0xb96339, 0x793d31],
  21: [0.51, 0xe8a653, 0xcc571e, 0x9d3b13],
  23: [1.38, 0xffbb29, 0xde5616, 0xf0981d],
  31: [0.54, 0x8d471e, 0xbe7129, 0xb35118],
  32: [0.36, 0xd44112, 0x9f2a23, 0xed7f2d],
  34: [0.33, 0xb96625, 0x98431f, 0xc58532],
  41: [0.42, 0xe69820, 0xbf3a22, 0xd07523],
  42: [0.51, 0xd8851d, 0xb53d13, 0xeb8c2f],
  43: [1.12, 0x813e28, 0xc57629, 0x973813],
};

// Pick points on the actual rendered triangles, including overhangs. Weight
// by area so a subdivided cliff doesn't acquire an artificial line of growth.
// Two fixed reservoirs keep a huge terrain from crowding out a tiny arch.
export function wallGrowth(scene, id) {
  if (!beds[id]) return [];
  const [abundance, ...palette] = beds[id];
  const random = generator(280177 + id);
  const cupsOnly = id === 28 || id === 7;
  const hasCups = cupsOnly || id === 23 || id === 41 || id === 42;
  const terrain = [],
    walls = [];
  let floorSamples = 0,
    wallSamples = 0;
  const a = new Vector3(),
    ab = new Vector3(),
    ac = new Vector3();
  const n = new Vector3(),
    origin = new Vector3();
  const rotation = new Quaternion(),
    twist = new Quaternion(),
    size = new Vector3();
  for (const mesh of scene.children) {
    const data = mesh.material?.userData;
    const face = data?.reefWall || data?.caveWall;
    const attribs = mesh.geometry?.attributes;
    const weight = attribs?.rockAmount;
    if (id === 3 && !face) continue;
    if ((!weight && !face) || !mesh.geometry.index || mesh.isInstancedMesh)
      continue;
    const { position, normal } = attribs;
    const indices = mesh.geometry.index.array;
    const list = face ? walls : terrain;
    const limit =
      id === 7 ? 176 : id === 3 ? 670 : id === 23 ? 2850 : face ? 1250 : 1350;
    let quota = random();
    for (let i = 0; i < indices.length; i += 3) {
      const ia = indices[i],
        ib = indices[i + 1],
        ic = indices[i + 2];
      if (weight && weight.getX(ia) < 0.48) continue;
      a.fromBufferAttribute(position, ia);
      if (a.y > -1.1 || a.y < -30) continue;
      // The warm growth is concentrated at the window inside Elephant
      // Head Rock. The broad granite slabs around the canyon stay exposed.
      if (
        id === 3 &&
        (Math.abs(a.z - 1) > 2.6 || a.x * a.x + (a.y + 18) ** 2 > 15)
      )
        continue;
      ab.fromBufferAttribute(position, ib).sub(a);
      ac.fromBufferAttribute(position, ic).sub(a);
      n.crossVectors(ab, ac);
      const twiceArea = n.length();
      if (twiceArea < 1e-6) continue;
      n.divideScalar(twiceArea);
      if (n.dot(origin.fromBufferAttribute(normal, ia)) < 0) n.negate();
      // Leave sand and sunlit flat tops to the reef builders.
      if (cupsOnly ? n.y >= 0.64 : !face && n.y > 0.94) continue;
      quota += 0.5 * twiceArea * abundance * (face && id !== 3 ? 2.65 : 1);
      while (quota >= 1) {
        quota--;
        const u = Math.sqrt(random());
        const v = random() * u;
        origin
          .copy(a)
          .addScaledVector(ab, u - v)
          .addScaledVector(ac, v);
        const { x, y, z } = origin;
        const band =
          Math.sin(1.4 * x + 0.71 * y + 0.9 * z) +
          Math.cos(2.37 * y - 1.18 * z + Math.sin(x));
        if (band + 0.74 * random() < (id === 3 ? -0.12 : 0.27)) continue;
        const count = face ? ++wallSamples : ++floorSamples;
        const slot = count <= limit ? count - 1 : Math.floor(random() * count);
        if (slot >= limit) continue;
        // At Dok Mai small soft trees also grow out of the limestone.
        const spray = id === 23 && band > 0.48 && random() < 0.44;
        const scale = spray
          ? 0.38 + 0.42 * random()
          : 0.21 + 0.39 * random() ** 1.6;
        const p = origin.clone().addScaledVector(n, -0.019 * scale);
        rotation
          .setFromUnitVectors(up, n)
          .multiply(twist.setFromAxisAngle(up, random() * TAU));
        size.set(
          scale,
          scale * (0.7 + random() * 0.74),
          scale * (0.73 + 0.39 * random()),
        );
        const tone =
          Math.sin(0.6 * x - 0.58 * z + 0.92 * y) + 0.49 * (random() - 0.5);
        const tint = new Color(
          palette[tone < -0.39 ? 0 : tone > 0.5 ? 1 : 2],
        ).multiplyScalar(0.72 + random() * 0.53);
        // Sample steep sides and ceilings for sun corals. Keep the reservoir
        // sequence independent of the form so other wall patches stay put.
        const cup =
          hasCups &&
          !spray &&
          n.y < 0.64 &&
          (cupsOnly || tone < -0.21 || n.y < -0.24);
        if (cup) {
          tint.setHex(tone < 0 ? 0xd05b1a : 0xe88028);
          size.multiplyScalar(0.44);
        }
        list[slot] = {
          p,
          tint,
          transform: new Matrix4().compose(p, rotation, size),
          scale: cup ? scale * 0.44 : scale,
          speciesIndex: cup ? 10 : spray ? 0 : 3,
          distance: 0,
          crust: !spray,
        };
      }
    }
  }
  return walls.concat(terrain);
}
