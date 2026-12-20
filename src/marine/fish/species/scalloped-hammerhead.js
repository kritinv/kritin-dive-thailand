import { shoalRoute } from "../paths.js";

// Sphyrna lewini. Proportions in total lengths. The cephalofoil has a
// central indentation plus two smaller paired notches and swept-back tips.
// https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/scalloped-hammerhead/
function build(loft, paired) {
  loft(
    [
      [-0.32, 0.021, -0.021, 0.015],
      [-0.265, 0.019, -0.018, 0.016],
      [-0.178, 0.029, -0.026, 0.021],
      [-0.08, 0.042, -0.043, 0.031],
      [0.009, 0.056, -0.051, 0.041],
      [0.112, 0.068, -0.06, 0.052],
      [0.204, 0.063, -0.063, 0.058],
      [0.284, 0.054, -0.05, 0.053],
      [0.356, 0.04, -0.038, 0.044],
      [0.398, 0.027, -0.03, 0.043],
      [0.426, 0.022, -0.023, 0.048],
      [0.468, 0.013, -0.015, 0.031],
      [0.487, 0.002, -0.002, 0.01],
    ],
    "x",
    16,
  );
  loft(
    [
      [-0.107, -0.399, -0.408, 0.001],
      [-0.069, -0.346, -0.376, 0.004],
      [-0.025, -0.306, -0.346, 0.01],
      [0, -0.272, -0.339, 0.016],
      [0.04, -0.33, -0.378, 0.01],
      [0.105, -0.412, -0.439, 0.005],
      [0.121, -0.433, -0.443, 0.003],
      [0.14, -0.454, -0.481, 0.002],
      [0.158, -0.497, -0.5, 0.001],
    ],
    "y",
  );
  loft(
    [
      [0.041, 0.171, -0.022, 0.012],
      [0.085, 0.104, 0.031, 0.009],
      [0.148, 0.052, 0.021, 0.006],
      [0.179, 0.018, 0.002, 0.002],
      [0.184, 0.004, 0.001, 0.001],
    ],
    "y",
  );
  loft(
    [
      [0.021, -0.153, -0.238, 0.007],
      [0.046, -0.186, -0.208, 0.004],
      [0.052, -0.208, -0.212, 0.001],
    ],
    "y",
  );
  loft(
    [
      [-0.057, -0.166, -0.173, 0.001],
      [-0.046, -0.147, -0.168, 0.004],
      [-0.024, -0.113, -0.2, 0.008],
    ],
    "y",
  );
  paired([
    [0.042, 0.247, 0.141, 0.013, -0.029],
    [0.075, 0.21, 0.111, 0.01, -0.042],
    [0.132, 0.14, 0.086, 0.007, -0.057],
    [0.171, 0.079, 0.052, 0.003, -0.076],
    [0.185, 0.042, 0.039, 0.001, -0.081],
  ]);
  paired([
    [0.012, -0.031, -0.121, 0.009, -0.04],
    [0.046, -0.072, -0.109, 0.004, -0.052],
    [0.071, -0.099, -0.101, 0.001, -0.055],
  ]);
  // A single continuous blade across both sides. The terminal eyes
  // project past the narrow leading edge rather than sitting on the trunk.
  const wing = [
    [0.012, 0.5, 0.389, 0.024],
    [0.036, 0.495, 0.394, 0.022],
    [0.049, 0.484, 0.402, 0.019],
    [0.058, 0.488, 0.41, 0.016],
    [0.08, 0.479, 0.403, 0.013],
    [0.095, 0.464, 0.388, 0.012],
    [0.104, 0.467, 0.38, 0.012],
    [0.132, 0.442, 0.355, 0.012],
    [0.148, 0.422, 0.358, 0.012],
    [0.152, 0.414, 0.387, 0.01],
    [0.155, 0.407, 0.402, 0.003],
  ];
  loft(
    [
      ...wing.map(([z, ...row]) => [-z, ...row]).reverse(),
      [0, 0.491, 0.381, 0.024],
      ...wing,
    ],
    "z",
    12,
  );
}

export const hammerhead = {
  name: "Scalloped hammerhead shark",
  scientificName: "Sphyrna lewini",
  fieldMarks:
    "A notch cuts into the centre of the curved hammer. Look for the swept-back head, wide-set eyes and dusky pectoral tips.",
  build,
  period: 1.74,
  schooling: true,
  length: 2.65,
  likelihood: 0.018,
  spine: {
    size: 2.65,
    hz: 0.58,
    idle: 0.24,
    range: 0.72,
    shoulder: 0.2,
    head: 0.117,
    wave: 7.8,
    flex: 0.62,
    blade: 0.128,
    turn: 1.08,
    finRoot: 0.13,
    finLength: 0.055,
  },
  paint: `
    float underside=1.-smoothstep(-.039,.004,y-.012*abs(x));
    if(x>.356 || z>.068) underside=1.-smoothstep(-.008,.001,y);
    vec3 slate=vec3(.448,.467,.464)+vec3(.028,.015,-.006)*hueShift;
    color=mix(slate,vec3(.855,.875,.861),underside);
    color+=.033*mottling(p.xy*122.);
    if(x>.21 && x<.32 && z>.033){
      for(int j=0;j<5;j++){
        float i=float(j);
        float gap=abs(x-(.248+i*.0126-.15*y+1.5*y*y));
        color*=1.-.63*spot(.0017,gap)*spot(.017+.002*i,abs(y+.001));
      }
    }
    if(z>.147 && x>.358)color=eye(color,(p.xy-vec2(.405,.001))/.008);
    if(x<.26 && z>.143)color*=1.-.56*smoothstep(.143,.18,z);
    if(x>.36 && z<.032 && y<-.02)
      color*=1.-.75*spot(.002,abs(x-.421+39.*z*z));
  `,
};

// Four loose files share a crossing at 22–30 m, turning out into deeper
// water on the far side. Keep the tailbeats, rolls and turns independent.
// Only one animal can visit in Seasonal. The historical aggregation is
// exclusive to Showcase. The draw is a game setting, not a measured rate.
export function hammerheadPass(school, floor) {
  const historical = { ...hammerhead, likelihood: 0 };
  for (let file = 0; file < 4; file++) {
    const route = shoalRoute(
      [
        [48 + file * 2.4, 26, 0],
        [49 + file * 2, 24.8, -7],
        [53 + file * 2, 25.2, -11],
        [57 + file * 1.9, 27, -10],
        [60 + file * 1.9, 30, -3],
        [59 + file * 1.85, 31, 5],
        [56 + file * 1.95, 29, 10],
        [52 + file * 2, 27, 11],
        [49 + file * 2.1, 26, 6],
      ].map(([x, d, z]) => [x, d + [0, -4, 4, 0][file], z]),
      0,
    );
    const speed = 0.91 + 0.039 * file;
    for (let j = 0; j < 8; j++) {
      const delay =
        ((j + 0.34 * file + 0.083 * Math.sin(4 * j + file)) *
          route.radius *
          Math.PI) /
        4 /
        speed;
      const size = 2.62 + 0.39 * Math.sin(5.26 * j + 2.88 * file);
      school(
        file || j ? historical : hammerhead,
        1,
        0,
        0,
        0,
        26,
        route.radius,
        speed,
        delay,
        size,
        floor,
        route,
      );
    }
  }
}
