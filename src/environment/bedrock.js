// A folded surface through the whole reef. Horizontal ground and a steep
// wall cut the same folds at different angles. The zero crossings run for
// metres with finer veins at the tips. Only sampled at site construction.
const { sin, cos, abs } = Math;
export function bedrock(x, y, z, index) {
  const phase = index * 2.39996;
  const c = cos(phase),
    s = sin(phase);
  const across = x * c + z * s,
    along = z * c - x * s;
  const warp =
    0.93 * sin(along * 0.54 + across * 0.29 + phase) +
    0.44 * sin(0.76 * along - 0.33 * y + 0.49 * across) +
    0.16 * sin(1.51 * along + 0.81 * y);
  return (
    0.75 * sin(across * 0.86 + 0.36 * y + warp + phase) +
    0.25 * sin(0.64 * across - 0.25 * along - 0.23 * y - phase + warp)
  );
}

export function ridgeHeight(x, y, z, index, grain) {
  const seam = bedrock(x, y, z, index);
  const width = 0.36 + 0.095 * sin(x * 0.45 + z * 0.66 + y * 0.14);
  const flank = abs(seam) / width;
  const spine = 1 / (1 + flank * flank * flank);
  const swell = 0.5 + 0.5 * sin(0.63 * x + 0.78 * z + 0.16 * y + index + grain);
  const fork = abs(seam - 0.51 - 0.13 * grain);
  const spur = Math.max(0, 1 - 3.9 * fork) * (1 - swell);
  // Broad shoulders, broken high crests and a recessed channel on one side.
  return (
    (0.56 + 0.94 * swell + 0.21 * grain) * (spine - 0.43) +
    0.51 * spur -
    0.34 * Math.max(0, 1 - 5.3 * abs(seam + width + 0.11))
  );
}
