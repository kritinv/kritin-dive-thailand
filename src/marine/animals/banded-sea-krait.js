import { swimLane } from "../fish/paths.js";

const { sin, cos, max } = Math;
// Laterally flattened paddle, cylindrical trunk and small blunt head.
function seaKrait(loft) {
  const rings = [
    [-0.5, 0.003, -0.003, 0.001],
    [-0.49, 0.013, -0.013, 0.003],
    [-0.466, 0.018, -0.018, 0.004],
    [-0.419, 0.015, -0.015, 0.005],
    [-0.392, 0.011, -0.011, 0.008],
  ];
  for (let i = 0; i <= 88; i++) {
    const x = -0.38 + i * 0.0094;
    const r = 0.0113 + 0.0057 * sin((i * Math.PI) / 88);
    rings.push([x, r, -r, r * 0.9]);
  }
  rings.push(
    [0.46, 0.012, -0.013, 0.014],
    [0.475, 0.014, -0.014, 0.017],
    [0.489, 0.012, -0.012, 0.015],
    [0.498, 0.006, -0.009, 0.009],
    [0.5, 0.001, -0.004, 0.002],
  );
  loft(0, "x", rings);
}
const kraitStroke = `
  float along=.5-position.x;
  float amplitude=.018+.036*along;
  float phase=stroke-11.47*along;
  float slope=11.47*amplitude*cos(phase)-.036*sin(phase);
  body.z+=amplitude*sin(phase);
  body.x+=.042*along+.009*sin(phase*2.)*along;
  objectNormal.x-=slope*objectNormal.z;
`;
const kraitPaint = `
  float ring=abs(fract((x+.5)*31.+.055*grain(p.xy*58.))-.5);
  vec3 paint=mix(vec3(.056,.071,.093),vec3(.741,.82,.872),smoothstep(.19,.245,ring));
  paint*=.95+.114*grain(vec2(x*289.,atan(y,max(.0001,z))*7.));
  if(x>.452) {
    paint=mix(vec3(.061,.073,.092),vec3(1.,.774,.236),
      max(smoothstep(.489,.496,x),1.-smoothstep(-.004,.001,y)));
    if(z>.009) paint=iris(paint,vec2(x-.482,y-.004)/.0029);
  }
`;

function kraitPath(site, floor, index) {
  const [, x, d, z] = site.points[index];
  for (let j = 0; j < 12; j++) {
    const lane = swimLane(
      floor,
      x,
      z,
      2.4 * j,
      1.7,
      d + 1.2,
      1.04,
      0.1,
      0.48,
      "forage",
    );
    if (!lane) continue;
    return (pose, t, eye, gesture, i) => {
      const clock = t * 0.31 + 0.28 * sin(0.59 * t);
      const q = lane.sample(clock / lane.radius);
      // Short searches along the rock alternate with longer glides.
      const inspect = (0.5 + 0.5 * cos(t * 0.62)) ** 4;
      const y = max(floor(q.x, q.z) + 0.31, q.y - 0.17 * inspect);
      pose.position.set(q.x, y, q.z);
      pose.rotation.set(
        0.094 * sin(1.12 * t),
        -q.heading,
        Math.atan(q.slope) - 0.25 * inspect,
        "YZX",
      );
      pose.scale.setScalar(1.04);
      gesture.setXY(i, clock * 13.9, 0);
    };
  }
}

export const bandedSeaKrait = {
  name: "Banded sea krait",
  build: seaKrait,
  bend: kraitStroke,
  paint: kraitPaint,
  motions(site, floor) {
    const kraitAt = { 14: 3, 15: 2, 18: 1, 19: 0, 21: 0 }[site.index];

    return kraitAt === undefined ? [] : [kraitPath(site, floor, kraitAt)];
  },
};
