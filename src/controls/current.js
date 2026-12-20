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
  const flow =
    settings.current *
    (macroMode ? 0.009 : sheltered ? 0.07 : 1) *
    (1 + 0.16 * Math.sin(elapsed * 0.49)) *
    (diver.y >= 0 ? 0.15 : 1);
  return out.set(Math.sin(bearing) * flow, 0, -Math.cos(bearing) * flow);
}
