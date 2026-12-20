// Use the same current for both divers and for the route replay. Steel
// holds and the interior of Ran Gai shelter swimmers from open water.
export function diveCurrent(
  out,
  site,
  settings,
  diver,
  elapsed,
  macroMode = false,
) {
  const bearing = (settings.direction * Math.PI) / 180;
  const sheltered =
    (site.index === 42 && Math.hypot(diver.x, diver.z) < 10 && diver.y < -10) ||
    (site.index === 40 &&
      Math.abs(diver.x) < 4 &&
      Math.abs(diver.z) < 33 &&
      diver.y < -16) ||
    (site.index === 10 &&
      Math.abs(diver.x) < 7.5 &&
      Math.abs(diver.z) < 49 &&
      (diver.y < -23 || (diver.y < -14 && diver.z < -18 && diver.z > -42)));
  // The crescent shelters its inner lagoon under the usual southward
  // set. The shelter fades when the user sends flow in through the mouth.
  let exposure = 1;
  if (site.index === 0 && diver.y < 0) {
    const lee = Math.exp(-((diver.x / 19) ** 2) - ((diver.z - 6) / 22) ** 2);
    const belowCrest = Math.min(1, -diver.y / 6);
    exposure -= 0.69 * lee * belowCrest * Math.max(0, -Math.cos(bearing));
  }
  const flow =
    settings.current *
    exposure *
    (site.drift ? driftFactor(site.index, diver, bearing) : 1) *
    (macroMode ? 0.009 : sheltered ? 0.07 : 1) *
    (1 + 0.16 * Math.sin(elapsed * 0.49)) *
    (diver.y >= 0 ? 0.15 : 1);
  return out.set(Math.sin(bearing) * flow, 0, -Math.cos(bearing) * flow);
}

// Smooth differences between a compressed channel, its lip, and the lee.
// Default flow is east or west. A cross-channel override progressively
// removes the longitudinal jet so the current controls still work.
function driftFactor(index, { x, z, y }, bearing) {
  const axial = Math.sin(bearing);
  const near = (dx, dz) => Math.exp(-dx * dx - dz * dz);
  const lee = (d, w) => 0.5 + 0.5 * Math.tanh(d / w);
  let delta = 0;
  if (index === 48)
    delta = 0.26 * near((x - 18) / 28, z / 12) - 0.48 * lee(-x - 27, 13);
  if (index === 49)
    delta =
      0.28 * near((x + 4) / 33, (z + 20) / 14) - 0.4 * lee(x * axial - 36, 12);
  if (index === 50)
    delta =
      0.54 * near((x - 37) / 13, z / 8) -
      0.33 * near(x / 23, z / 16) * lee(-y - 12, 4) -
      0.57 * lee(x * axial - 53, 11);
  if (index === 51)
    delta =
      0.28 * near(x / 22, (Math.abs(z) - 20) / 11) -
      0.64 * lee(x * axial - 14, 10);
  if (index === 52)
    delta =
      0.36 * near((x - 15) / 8, z / 23) -
      0.53 * near((x + 12) / 19, z / 17) * lee(-y - 12, 5);
  return 1 + axial * axial * delta;
}
