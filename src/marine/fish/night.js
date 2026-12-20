// See docs/night-life.md. This models animals visible to a diver, not a
// population survey. The same seeded encounter still owns the whole group.
import { Vector3 } from "three";

export function nightHabit(species) {
  const taxon = species.scientificName;
  if (taxon === "Caranx sexfasciatus") return "solitary";
  // Exclude the fusilier damselfish and the more pelagic mottled fusilier.
  if (/^(Caesio|Pterocaesio|Gymnocaesio) /.test(taxon)) return "shelter";
  return null;
}

export function exposedAtNight(habit, number) {
  if (!habit || number === 0) return number;
  if (habit === "solitary") return 1;
  // Only the outer edge of a resting shoal is in sight at the rock lip.
  return Math.min(12, Math.ceil(Math.sqrt(number) * 0.53));
}

// Scout the actual bottom below the swimming lane once. Prefer pockets
// beside a high ledge, above living coral and clear of wreck structure.
// This runs only when a night sighting is first needed. No terrain search
// in the inner draw loop or additional draw calls for resting fish.
export function findRoost(group, site, support, collide, reef) {
  const { lane, fish, length, habitat, motion } = group;
  const count = exposedAtNight("shelter", fish.length);
  const probe = new Vector3(),
    test = new Vector3();
  function bed(x, z) {
    return support(x, z, length, habitat);
  }
  function sample(x, z) {
    if (Math.hypot(x, z) > site.radius - 0.8 || site.coastBlocked?.(x, z, 0.5))
      return false;
    const y = bed(x, z) + 0.12 + length * 0.36;
    if (!Number.isFinite(y) || y > -0.92) return false;
    probe.set(x, y, z);
    if (reef?.contains?.(probe)) return false;
    if (collide) {
      test.copy(probe);
      collide(test);
      if (test.distanceToSquared(probe) > 0.001) return false;
    }
    return true;
  }
  let score = -Infinity,
    origin = null,
    heading = 0;
  const reach = 0.44 + length;
  // Stream sections share the same lane and motion seed. Recover each
  // section's starting arc from its signed delay and search its central
  // two thirds, leaving room for fish at the edges of adjacent sections.
  const phase = motion.ribbon
    ? (-group.delay * group.speed) / lane.radius
    : motion.seed;
  const samples = 20;
  for (let i = 0; i < samples; i++) {
    const offset = motion.ribbon
      ? (((i + 0.5) / samples - 0.5) * 2 * lane.span) / (3 * lane.radius)
      : i * 2.3999632297;
    const p = lane.sample(phase + offset);
    if (!sample(p.x, p.z)) continue;
    const riseX = bed(p.x + reach, p.z) - bed(p.x - reach, p.z);
    const riseZ = bed(p.x, p.z + reach) - bed(p.x, p.z - reach);
    const relief = Math.hypot(riseX, riseZ);
    const quality =
      Math.min(relief, 1.1) -
      0.047 * Math.abs(probe.y - p.y) -
      0.019 * Math.max(0, relief - 1.6);
    if (quality > score) {
      score = quality;
      origin = probe.clone();
      heading = relief > 0.06 ? Math.atan2(riseX, -riseZ) : p.heading;
    }
  }
  if (!origin) return [];
  const spots = [];
  const pitch = Math.max(0.23, length * 1.34);
  for (let j = 0; j < count * 7 && spots.length < count; j++) {
    const theta = j * 2.3999632297 + phase;
    const r = Math.sqrt(j) * pitch * 0.89;
    const x = origin.x + Math.cos(theta) * r,
      z = origin.z + Math.sin(theta) * r;
    if (!sample(x, z) || Math.abs(probe.y - origin.y) > 1.25) continue;
    if (
      spots.some((s) => (s.x - x) ** 2 + (s.z - z) ** 2 < pitch * pitch * 0.75)
    )
      continue;
    spots.push({
      x,
      y: probe.y,
      z,
      heading: heading + 0.25 * Math.sin(theta),
      slope: 0,
    });
  }
  return spots;
}
