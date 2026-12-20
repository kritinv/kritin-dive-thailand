import {
  trevally,
  pufferBody,
  pectorals,
  tailFin,
  discFish,
} from "../fish-geometry.js";
import { reefResident, angelBody, tangBody } from "../fish-families.js";
import { schoolMember } from "../reef-schools/families.js";
import { profile } from "../labrids/profile.js";

// Gobies and dartfish use separate dorsal sails, low pelvic fins, and
// pectoral blades that meet the neck rather than the middle of the body.
function gobioid(dart, h, w) {
  return (loft, paired) => {
    const rings = [
      [-0.335, 0.031, 0.019],
      [-0.211, 0.046, 0.029],
      [-0.08, 0.064, 0.043],
      [0.12, 0.087, 0.06],
      [0.25, 0.093, 0.068],
      [0.36, 0.091, 0.066],
      [0.425, 0.064, 0.057],
      [0.49, 0.021, 0.02],
      [0.5, 0.009, 0.008],
    ];
    loft(
      rings.map(([x, y, r]) => [x, y * h, -0.82 * y * h, r * w]),
      "x",
      12,
    );
    tailFin(loft, dart ? 0.126 : 0.094, dart ? 0.065 : 0.012);
    pectorals(paired, 0.062 * w, 0.228, 0.192);
    loft(
      [
        [0.061 * h, 0.24, 0.015, 0.012],
        [0.104 * h, 0.193, 0.026, 0.006],
        [0.15 * h, 0.138, 0.056, 0.003],
        [(dart ? 0.264 : 0.165) * h, 0.115, 0.097, 0.001],
      ],
      "y",
      8,
    );
    loft(
      [
        [0.028 * h, 0.013, -0.277, 0.009],
        [0.083 * h, -0.017, -0.216, 0.006],
        [0.116 * h, -0.061, -0.156, 0.001],
      ],
      "y",
      8,
    );
    loft(
      [
        [-0.123 * h, -0.092, -0.165, 0.002],
        [-0.079 * h, -0.034, -0.217, 0.005],
        [-0.026 * h, 0.014, -0.265, 0.011],
      ],
      "y",
      8,
    );
    loft(
      [
        [-0.126 * h, 0.047, -0.014, 0.004],
        [-0.086 * h, 0.129, -0.003, 0.028],
        [-0.036 * h, 0.148, 0.033, 0.02],
      ],
      "y",
      10,
    );
  };
}
function pigment(hex) {
  return (
    "vec3(" +
    hex
      .match(/[a-f0-9]{2}/gi)
      .map((pair) => (parseInt(pair, 16) / 255).toFixed(4))
      .join(",") +
    ")"
  );
}
const marks = {
  tail: "smoothstep(.28,.341,-x)",
  rim: "smoothstep(.33,.43,abs(x))*.88+step(.5,skinSection)*.61",
  face: "smoothstep(.214,.285,x+.4*y)",
  collar: "spot(.038,abs(x-.232+.21*y))",
  bar: "spot(.054,abs(x-.03-.18*y))",
  stripe: "spot(.026,abs(y-.03*x+.041*x*x))",
  spots: "freckles(p.xy*vec2(9.,10.),.208)",
  dots: "freckles(p.xy*vec2(21.,24.),.188)",
  lines: "spot(.141,abs(fract(y*31.+.26*sin(x*9.+3.*y))-.5))",
  cloud:
    "smoothstep(-.091,.16,mottling(p.xy*vec2(11.,14.))+.46*mottling(p.xy*39.))",
  honey:
    "smoothstep(.31,.47,length(fract(vec2(x*18.+.5*floor(y*22.),y*22.))-.5))",
  fork: "spot(.024,abs(abs(y)-.67*(x+.37)))*(1.-smoothstep(-.27,-.115,x))",
  saddle: "spot(.171,length(vec2(x+.051,y-.146)))",
  belly: "1.-smoothstep(-.09,-.025,y)",
  spot: "spot(.057,length(vec2(x+.099,y-.012)))",
  back: "smoothstep(.039,.099,y+.12*x*x)",
  plain: ".14*smoothstep(-.08,.09,y)",
};

export function livery(body, accent, mark, h, w, detail) {
  let field = marks[mark];
  const count = parseInt(mark.match(/\d+/)?.[0], 10);
  if (mark.startsWith("bars"))
    field =
      "spot(.178,abs(fract((x+.063*y+.054*sin(17.*y))*" +
      (count * 1.41).toFixed(3) +
      ")-.5))";
  if (mark.startsWith("stripes"))
    field =
      "spot(.161,abs(fract((y-.024*x+.057*x*x)*" +
      ((count * 3.45) / h).toFixed(3) +
      ")-.5))";
  if (!field) throw new Error("Unknown field mark " + mark);
  return `
  vec3 baseTone=${pigment(body)};
  vec3 accentTone=${pigment(accent)};
  float flank=${field};
  float spec=.5+.5*sin(p.y*${(170 / h).toFixed(2)}+5.*cos(x*7.));
  color=mix(baseTone,accentTone,clamp(flank,0.,1.));
  ${detail}
  color=mix(color,ivory,.29*(1.-smoothstep(-.146,.007,y)));
  color*=.81+.24*smoothstep(-.15,.008,y)-.32*smoothstep(.012,${(0.193 * h).toFixed(4)},y);
  color+=.017*spec+.043*mottling(p.xy*${(42 / w).toFixed(3)});
  float cover=abs(x-.233+.5*y+.51*y*y);
  if(skinSection<.5) color*=1.-.29*spot(.004,cover)*(1.-smoothstep(.061,.109,abs(y)));
  else color*=.81+.16*spec;
  `;
}

const heights = {
  damsel: 0.183,
  clown: 0.193,
  anthias: 0.146,
  goat: 0.13,
  soldier: 0.186,
  squirrel: 0.143,
  cardinal: 0.141,
  snapper: 0.173,
  bream: 0.161,
  trigger: 0.21,
  grunt: 0.204,
  fusilier: 0.13,
};
const outlines = {
  soldier: "squirrel",
  bream: "snapper",
  clown: "damsel",
  anthias: "damsel",
};
// Pull the forehead back while retaining the eye and the total length.
function longnose(h) {
  return (loft, paired) => {
    let head = true;
    discFish("copper", 0.238 * h)((rings, axis, sides) => {
      loft(
        head
          ? rings.map(([x, ...rest]) => [
              x > 0.1 && x < 0.46 ? x - 0.049 : x,
              ...rest,
            ])
          : rings,
        axis,
        sides,
      );
      head = false;
    }, paired);
  };
}

function unicorn(loft, paired) {
  tangBody(loft, paired);
  loft(
    [
      [0.241, 0.171, 0.128, 0.026],
      [0.307, 0.181, 0.148, 0.019],
      [0.364, 0.192, 0.165, 0.011],
      [0.414, 0.196, 0.191, 0.003],
    ],
    "x",
    8,
  );
}

export function regionalFish({
  shape,
  proportions,
  body,
  accent,
  mark,
  stroke,
  detail = "",
  ...fields
}) {
  const [h, w] = proportions;
  const paint = livery(body, accent, mark, h, w, detail);
  if (shape in heights)
    return schoolMember({
      ...fields,
      kind: outlines[shape] || shape,
      height: heights[shape] * h,
      notch: 0.054 * w,
      stroke: stroke[0],
      coast: stroke[1],
      paint,
    });
  if (["rounded", "forked", "beaked", "hind", "basslet"].includes(shape))
    return profile({
      ...fields,
      form: shape === "basslet" ? "rounded" : shape,
      height: h,
      width: w,
      stroke,
      paint,
      graze: shape === "beaked",
    });
  const [build, span, mode, x, y, eye] = {
    goby: [
      gobioid(false, h, w),
      0.062 * w + 0.072,
      "reef",
      0.373,
      0.061 * h,
      0.032,
    ],
    dart: [
      gobioid(true, h, w),
      0.062 * w + 0.072,
      "reef",
      0.373,
      0.061 * h,
      0.032,
    ],
    angel: [angelBody, 0.177, "reef", 0.322, 0.064, 0.032],
    butterfly: [
      discFish("butterfly", 0.265 * h),
      0.141,
      "reef",
      0.313,
      0.054 * h,
      0.038,
    ],
    longnose: [longnose(h), 0.141, "reef", 0.213, 0.057 * h, 0.029],
    unicorn: [unicorn, 0.156, "reef", 0.31, 0.051, 0.032],
    jack: [trevally, 0.181, "trevally", 0.36, 0.022, 0.022],
    puffer: [pufferBody, 0.223, "puffer", 0.325, 0.065, 0.042],
    tang: [tangBody, 0.156, "reef", 0.31, 0.051, 0.032],
  }[shape];
  return reefResident({
    ...fields,
    graze: shape === "tang" || shape === "unicorn",
    hovering: ["goby", "dart", "puffer"].includes(shape),
    pursuit: shape === "jack",
    build,
    gait: [mode, shape === "puffer" ? 0.024 : stroke[0], stroke[1], span],
    paint:
      paint +
      "color=eye(color,(p.xy-vec2(" +
      x +
      "," +
      y.toFixed(4) +
      "))/" +
      eye +
      ");",
  });
}
