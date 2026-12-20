import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
} from "three";

// Static soft occlusion from reef bases, sampled by the seabed only.
// Reuse one 8-bit field across site changes and all three quality modes.
export function reefShade() {
  const n = 1024;
  const data = new Uint8Array(n * n);
  const map = new DataTexture(data, n, n, RedFormat);
  map.generateMipmaps = true;
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;
  const span = { value: 1 };
  function bake(radius, floor, colonies) {
    data.fill(0);
    span.value = 2 * (radius + 4);
    const pixels = n / span.value;
    for (const { p, scale, transform } of colonies) {
      // Wall and hull anchors can sit many metres above the sand. Never
      // project these through a roof or onto the other side of a passage.
      if (scale < 0.085) continue;
      const bed = floor(p.x, p.z);
      if (Math.abs(p.y - bed) > 0.19) continue;
      const basis = transform.elements;
      const width = Math.hypot(basis[0], basis[1], basis[2]);
      const depth = Math.hypot(basis[8], basis[9], basis[10]);
      const reach = 0.12 + 0.66 * Math.sqrt(width * depth);
      const r = Math.max(1.25, pixels * reach);
      const x = n * 0.5 + p.x * pixels - 0.5,
        z = n * 0.5 + p.z * pixels - 0.5;
      const start = Math.max(1, Math.ceil(x - r)),
        end = Math.min(n - 2, x + r);
      // Measure distance on the sloping rock, not on its horizontal
      // projection. The mark narrows in the direction of steepest slope.
      const dx = (floor(p.x + 0.18, p.z) - bed) / 0.18;
      const dz = (floor(p.x, p.z + 0.18) - bed) / 0.18;
      const weight =
        Math.min(1, scale * 3.8) * Math.min(1, (pixels * reach) / 1.25);
      for (
        let j = Math.max(1, Math.ceil(z - r));
        j <= Math.min(n - 2, z + r);
        j++
      ) {
        const v = (j - z) / r;
        for (let i = start; i <= end; i++) {
          const u = (i - x) / r;
          const h = dx * u + dz * v;
          const k = 1 - u * u - v * v - h * h;
          if (k <= 0) continue;
          const index = j * n + i;
          // Saturating union avoids hard rings in intersecting footprints.
          data[index] += Math.round(
            (255 - data[index]) * 0.84 * k * k * weight,
          );
        }
      }
    }
    map.needsUpdate = true;
  }
  return { map, span, bake };
}
