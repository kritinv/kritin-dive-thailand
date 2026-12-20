import { MathUtils } from "three";
import { animalGeometry, pufferBody } from "./fish-geometry.js";

// The ambient fish shader is also used by rigid boxfish. Whitelist the
// inflatable genera represented in the game's regional species records.
export function canInflate(scientificName) {
  return /^(Arothron|Canthigaster|Torquigener|Diodon|Cyclichthys) /.test(
    scientificName,
  );
}

// Corresponding sections of the full trunk, ordered from tail to beak.
// Water fills the ventral stomach. The belly extends much farther than
// the back, and the tail fan, eyes and hard beak retain their dimensions.
const full = [
  [-0.325, 0.035, -0.038, 0.026],
  [-0.25, 0.107, -0.188, 0.141],
  [-0.162, 0.181, -0.317, 0.245],
  [-0.073, 0.219, -0.4, 0.308],
  [0.034, 0.241, -0.447, 0.344],
  [0.138, 0.236, -0.453, 0.349],
  [0.243, 0.206, -0.419, 0.316],
  [0.33, 0.165, -0.354, 0.258],
  [0.394, 0.108, -0.259, 0.187],
  [0.445, 0.058, -0.143, 0.113],
  [0.483, 0.036, -0.049, 0.05],
  [0.492, 0.041, -0.047, 0.041],
  [0.5, 0.021, -0.034, 0.034],
];

// Stagger spine roots around the trunk. Diodon folds them aft when
// relaxed. Cyclichthys keeps much shorter, fixed spines in both poses.
function spines(loft, body, raised, fixed, length) {
  for (let n = 2; n <= 7; n++) {
    const [x, top, base, width] = body[n];
    for (let j = 0; j < 14; j++) {
      const a = ((j + 0.5 * (n % 2)) * Math.PI) / 7;
      const y = Math.cos(a),
        z = Math.sin(a);
      if (n === 7 && y > 0) continue;
      const cy = (top + base + (top - base) * y) * 0.5;
      const cz = width * z;
      const h = length * (0.94 + 0.12 * Math.sin(3.47 * n + 2.34 * j));
      const rise = fixed || raised ? h : 0.011;
      const lean = fixed || raised ? 0.014 : h;
      const ring = (t, r) => [
        x - t * lean,
        cy + t * rise * y + r,
        cy + t * rise * y - r,
        r,
        cz + t * rise * z,
      ];
      loft([ring(1, 0.0008), ring(0.12, 0.01), ring(-0.24, 0.011)], "x", 4);
    }
  }
}

// Bake both shapes and their normals once. A single instance weight works
// across all three mesh resolutions and keeps the paint in rest coordinates.
export function pufferGeometry(name) {
  const fixed = name.startsWith("Cyclichthys ");
  const spiny = fixed || name.startsWith("Diodon ");
  const length = fixed ? 0.035 : name === "Diodon holocanthus" ? 0.108 : 0.074;
  function pose(raised) {
    return animalGeometry((loft, paired) => {
      let body;
      pufferBody(
        (rings, axis, sides) => {
          if (!body) {
            body = raised ? full : rings;
            rings = body;
          } else if (raised && axis === "y") {
            // Translate the complete dorsal and anal fins out to the new skin.
            rings = rings.map(([v, ...rest]) => [
              v + (v > 0 ? 0.108 : -0.242),
              ...rest,
            ]);
          }
          loft(rings, axis, sides);
        },
        (rings, sides) =>
          paired(
            raised
              ? rings.map(([w, x1, x2, r, y]) => [
                  w + 0.186,
                  x1,
                  x2,
                  r,
                  y - 0.061,
                ])
              : rings,
            sides,
          ),
      );
      if (spiny) spines(loft, body, raised, fixed, length);
    }, true);
  }
  const geometry = pose(false),
    inflated = pose(true);
  geometry.setAttribute("puffPosition", inflated.attributes.position);
  geometry.setAttribute("puffNormal", inflated.attributes.normal);
  return geometry;
}

// Called only after the moving pulse has actually crossed this individual.
// A distant splash, a blocked sightline or a repeated press while the
// animal recovers must not keep it inflated indefinitely.
export function startInflation(fish, time, pulse, position, freePath) {
  if (
    (time >= fish.inflatedAt && time < fish.inflatedAt + 9) ||
    pulse.power < 0.36 ||
    pulse.origin.distanceToSquared(position) > 3.25 ** 2 ||
    !freePath(pulse.origin, position)
  )
    return;
  fish.inflatedAt = time;
}

const { smoothstep } = MathUtils;
export function fullness(age) {
  // Two quick intakes, a hold, then a slower release. Use time since the
  // event so hiding the fish or changing detail never freezes its defence.
  if (age <= 0 || age >= 6.8) return 0;
  return (
    (0.62 * smoothstep(age, 0, 0.46) + 0.38 * smoothstep(age, 0.37, 0.97)) *
    (1 - smoothstep(age, 2.85, 6.8))
  );
}

export function laneDelay(age) {
  if (age <= 0 || age >= 9) return 0;
  // Bleed speed off after the initial dart. Rejoin the path progressively
  // during recovery without interpolating through a reef on a bend.
  return 0.84 * Math.min(age, 3.65) * (1 - smoothstep(age, 3.65, 9));
}
