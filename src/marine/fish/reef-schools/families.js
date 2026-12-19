import { reefResident, damselBody, gruntBody } from "../fish-families.js";
import { pectorals, tailFin, triggerBody, reefFish } from "../fish-geometry.js";

// Two separate dorsals on the cardinals and goatfish. The squirrelfish
// extends its taller, spinous front dorsal almost to the soft one.
function splitDorsal(kind, h) {
  const goat = kind === "goat",
    squirrel = kind === "squirrel";
  return (loft, paired) => {
    const snout = goat ? -0.065 : -0.006;
    loft(
      [
        [-0.335, 0.033, -0.031, 0.017],
        [-0.254, 0.047, -0.041, 0.03],
        [-0.172, h * 0.58, -h * 0.56, 0.039],
        [-0.063, h * 0.84, -h * 0.76, 0.055],
        [0.048, h * 0.98, -h * 0.89, 0.063],
        [0.153, h, -h, 0.071],
        [0.246, h * 0.92, -h * 0.988, 0.07],
        [0.327, h * 0.83, -h * 0.88, 0.064],
        [0.399, h * 0.53, -h * 0.69, 0.047],
        [0.467, h * 0.21 + snout * 0.67, -h * 0.38 + snout * 0.67, 0.029],
        [0.5, snout + 0.007, snout - 0.017, 0.013],
      ],
      "x",
      14,
    );
    tailFin(
      loft,
      goat ? 0.153 : squirrel ? 0.163 : 0.135,
      goat ? 0.107 : 0.082,
    );
    const end = squirrel ? -0.087 : 0.012;
    loft(
      [
        [h * 0.51, 0.243, end, 0.015],
        [h, 0.22, end + 0.017, 0.009],
        [h + 0.046, 0.174, 0.033, 0.006],
        [h + (squirrel ? 0.065 : 0.094), 0.133, 0.122, 0.002],
      ],
      "y",
      8,
    );
    loft(
      [
        [h * 0.33, -0.069, -0.235, 0.014],
        [h * 0.76, -0.091, -0.229, 0.01],
        [h + 0.032, -0.132, -0.15, 0.002],
      ],
      "y",
      8,
    );
    loft(
      [
        [-h * 1.12, -0.156, -0.169, 0.003],
        [-h * 0.81, -0.074, -0.234, 0.009],
        [-h * 0.32, -0.041, -0.232, 0.013],
      ],
      "y",
      8,
    );
    if (squirrel)
      for (let i = 0; i < 8; i++) {
        const x = 0.199 - i * 0.033;
        loft(
          [
            [h * 0.84, x + 0.006, x - 0.009, 0.005],
            [h + 0.058 - 0.0015 * i * i, x - 0.022, x - 0.026, 0.001],
          ],
          "y",
          6,
        );
      }
    if (goat)
      for (const sign of [-1, 1]) {
        // Tapered tactile barbels folded back from the lower jaw.
        loft(
          [
            [-0.191, 0.301, 0.298, 0.001, sign * 0.036],
            [-0.17, 0.371, 0.362, 0.003, sign * 0.032],
            [-0.118, 0.444, 0.428, 0.005, sign * 0.022],
            [-0.068, 0.476, 0.45, 0.006, sign * 0.01],
          ],
          "y",
          6,
        );
      }
    pectorals(paired, 0.069, 0.203, goat ? 0.201 : 0.17);
  };
}

// A stout shoulder, projecting lower jaw and a shallower tail cut than
// the fusiliers. L. madras has a particularly straight trailing edge.
function snapperBody(h, notch, width) {
  return (loft, paired) => {
    loft(
      [
        [-0.347, 0.28 * h, -0.27 * h, 0.022],
        [-0.267, 0.424 * h, -0.4 * h, 0.034],
        [-0.162, 0.691 * h, -0.704 * h, 0.67 * width],
        [-0.043, 0.918 * h, -0.865 * h, 0.89 * width],
        [0.078, h, -0.961 * h, width],
        [0.177, 0.998 * h, -h, width],
        [0.25, 0.929 * h, -0.943 * h, 0.97 * width],
        [0.325, 0.717 * h, -0.812 * h, 0.864 * width],
        [0.408, 0.436 * h, -0.603 * h, 0.651 * width],
        [0.467, 0.127 * h, -0.411 * h, 0.37 * width],
        [0.493, 0.061 * h, -0.302 * h, 0.229 * width],
        [0.5, -0.089 * h, -0.223 * h, 0.135 * width],
      ],
      "x",
      16,
    );
    tailFin(loft, 0.099 + 0.33 * h, notch);
    loft(
      [
        [h * 0.38, 0.183, -0.277, 0.016],
        [h * 0.81, 0.205, -0.219, 0.012],
        [h * 1.02, 0.177, -0.164, 0.008],
        [h * 1.221, 0.089, 0.024, 0.003],
      ],
      "y",
      8,
    );
    loft(
      [
        [h * 0.663, -0.003, -0.248, 0.014],
        [h * 0.969, -0.045, -0.192, 0.007],
        [h * 1.12, -0.13, -0.154, 0.002],
      ],
      "y",
      8,
    );
    loft(
      [
        [-h * 1.089, -0.134, -0.212, 0.002],
        [-h * 0.852, -0.031, -0.249, 0.007],
        [-h * 0.44, 0.01, -0.217, 0.015],
      ],
      "y",
      8,
    );
    pectorals(paired, width, 0.216, 0.238);
    paired(
      [
        [0.016, 0.201, 0.121, 0.014, -h * 0.86],
        [0.032, 0.152, 0.076, 0.01, -h],
        [0.057, 0.039, 0.013, 0.002, -h * 1.11],
      ],
      6,
    );
  };
}

function anatomy(kind, h, notch) {
  switch (kind) {
    case "damsel":
      return [
        damselBody(
          false,
          h,
          h > 0.19 ? 0.148 : 0.175,
          h > 0.19 ? 0.036 : 0.087,
        ),
        0.159,
      ];
    case "grunt":
      return [gruntBody, 0.163];
    case "trigger":
      return [triggerBody, 0.174];
    case "snapper": {
      const width = Math.min(0.091, 0.55 * h);
      return [snapperBody(h, notch, width), width + 0.072];
    }
    case "fusilier":
      return [reefFish(h), Math.min(0.081, 0.57 * h) * 1.65];
    default:
      return [splitDorsal(kind, h), 0.141];
  }
}

const eyes = {
  snapper: [0.339, 0.042, 0.032],
  grunt: [0.322, 0.054, 0.028],
  damsel: [0.345, 0.053, 0.04],
  trigger: [0.202, 0.111, 0.024],
  fusilier: [0.34, 0.018, 0.034],
  goat: [0.304, 0.041, 0.025],
  squirrel: [0.36, 0.037, 0.057],
  cardinal: [0.355, 0.032, 0.054],
};

// Bake each profile into the established resident shader. Markings are
// evaluated only inside its switch branch, with one shared shader program.
export function schoolMember({
  kind,
  height,
  notch,
  stroke,
  coast,
  paint,
  ...profile
}) {
  const [build, span] = anatomy(kind, height, notch);
  const [x, y, r] = eyes[kind];
  const hovering =
    kind === "damsel" || kind === "cardinal" || kind === "squirrel";
  const mode =
    kind === "trigger"
      ? "trigger"
      : hovering
        ? "damsel"
        : kind === "goat"
          ? "reef"
          : "school";
  return reefResident({
    ...profile,
    build,
    hovering,
    graze: kind === "goat",
    gait: [mode, stroke, coast, span],
    paint: `
    float lineY=y-.046*x+.069*x*x;
    bool tail=x<-.324;
    bool fin=tail||skinSection>.5;
    ${paint}
    color=eye(color,(p.xy-vec2(${x},${y}))/${r});
    `,
  });
}
