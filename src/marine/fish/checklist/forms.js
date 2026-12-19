import { regionalFish } from "../regional/anatomy.js";
import { tailFin, pectorals, boxfishBody, tunaBody } from "../fish-geometry.js";

// Reef perchers have large low pectorals. Blennies have a tall blunt
// forehead and a connected dorsal, lizardfish a broad depressed head.
const percherWidths = { blenny: 0.068, hawk: 0.093, lizard: 0.08 };
function percher(form, h, width) {
  const blenny = form === "blenny",
    hawk = form === "hawk";
  const height = h * (hawk ? 0.157 : blenny ? 0.101 : 0.074);
  const nose = hawk ? 0.28 : blenny ? 0.67 : 0.36;
  return (loft, paired) => {
    loft(
      [
        [-0.34, 0.32, -0.29, 0.27],
        [-0.27, 0.42, -0.38, 0.35],
        [-0.128, 0.67, -0.58, 0.56],
        [0.024, 0.91, -0.81, 0.78],
        [0.171, 1, -0.87, 0.94],
        [0.26, 0.93, -0.83, 1],
        [0.364, blenny ? 0.98 : 0.77, -0.71, 0.88],
        [0.436, nose, -0.55, 0.67],
        [0.476, 0.23, -0.39, 0.43],
        [0.5, 0.017, -0.18, 0.18],
      ].map(([x, up, down, r]) => [x, up * height, down * height, r * width]),
      "x",
      14,
    );
    tailFin(
      loft,
      hawk ? 0.142 : blenny ? 0.081 : 0.117,
      hawk ? 0.008 : blenny ? 0.004 : 0.091,
    );
    pectorals(paired, width, 0.267, hawk ? 0.245 : 0.194);
    const base = blenny ? 0.32 : hawk ? 0.235 : 0.13;
    loft(
      [
        [0.036, base, -0.305, 0.012],
        [height, base, -0.253, 0.008],
        [height + 0.023, base - 0.03, blenny ? -0.224 : -0.022, 0.004],
        [height + 0.049, base - 0.095, blenny ? -0.137 : 0.012, 0.001],
      ],
      "y",
      8,
    );
    loft(
      [
        [-height - 0.023, -0.032, -0.204, 0.001],
        [-height * 0.82, 0.004, -0.238, 0.006],
        [-0.02, 0.03, -0.257, 0.009],
      ],
      "y",
      8,
    );
    if (hawk)
      for (let i = 0; i < 9; i++) {
        const x = 0.217 - i * 0.043;
        loft(
          [
            [0.071, x + 0.016, x - 0.023, 0.008],
            [0.156, x, x - 0.021, 0.004],
            [0.219 - 0.002 * i, x - 0.024, x - 0.03, 0.001],
          ],
          "y",
          6,
        );
      }
  };
}

// Both species use a tubular snout. The cornetfish carries a long
// filament between its two tail lobes and has a much finer trunk.
function tube(cornet) {
  return (loft, paired) => {
    const k = cornet ? 0.49 : 1;
    loft(
      [
        [-0.34, 0.014],
        [-0.27, 0.023],
        [-0.15, 0.044],
        [0.07, 0.061],
        [0.227, 0.044],
        [0.26, 0.026],
        [0.312, 0.011],
        [0.453, 0.011],
        [0.477, 0.016],
        [0.5, 0.014],
      ].map(([x, r]) => [x, r * k, -r * k, 0.69 * r * k]),
      "x",
      12,
    );
    tailFin(loft, 0.073 * k, cornet ? 0.102 : 0.004);
    pectorals(paired, 0.031 * k, 0.191, 0.163);
    for (const sign of [-1, 1]) {
      loft(
        [
          [0.019, -0.169, -0.308, 0.009],
          [0.042, -0.169, -0.322, 0.006],
          [0.087, -0.242, -0.284, 0.001],
        ]
          .map(([y, ...rest]) => [sign * y * k, ...rest])
          .sort((a, b) => a[0] - b[0]),
        "y",
        6,
      );
    }
    if (cornet)
      loft(
        [
          [-0.69, 0.001, -0.001, 0.001],
          [-0.47, 0.002, -0.002, 0.002],
          [-0.322, 0.004, -0.004, 0.003],
        ],
        "x",
        6,
      );
  };
}

const special = {
  blenny: ["goby", "reef", null, 0.382, 0.051, 0.029],
  lizard: ["goby", "reef", null, 0.349, 0.036, 0.022],
  hawk: ["hind", "grouper", null, 0.336, 0.082, 0.032],
  box: ["puffer", "boxfish", 0.243, 0.313, 0.089, 0.042],
  tuna: ["fusilier", "tuna", 0.101, 0.381, 0.014, 0.019],
  trumpet: ["dart", "reef", 0.103, 0.234, 0.014, 0.017],
  cornet: ["dart", "reef", 0.031 * 0.49 + 0.072, 0.221, 0.008, 0.01],
};

export function specimen(species) {
  const {
    shape,
    proportions: [h, w],
    stroke,
  } = species;
  const [proxy, mode, fixedSpan, eyeX, eyeY, iris] = special[shape];
  // The paired fin mesh extends 0.072 beyond the body on each side.
  // Its hinge must track each profile's width when the stroke bends it.
  const width = (percherWidths[shape] ?? 0) * w;
  const span = fixedSpan ?? width + 0.072;
  const fish = regionalFish({ ...species, shape: proxy });
  if (shape === "box") fish.build = boxfishBody;
  else if (shape === "tuna") {
    fish.build = tunaBody;
    fish.tuna = true;
    fish.hunting = true;
  } else if (shape === "cornet" || shape === "trumpet")
    fish.build = tube(shape === "cornet");
  else fish.build = percher(shape, h, width);
  fish.hovering = shape !== "tuna" && shape !== "cornet";
  fish.gait = [mode, ...stroke, span];
  // The base livery is painted before the eyes. Reposition the iris to
  // the new skull and keep the original pigments and scale highlights.
  fish.paint =
    fish.paint.slice(0, fish.paint.lastIndexOf("color=eye(")) +
    "color=eye(color,(p.xy-vec2(" +
    eyeX +
    "," +
    eyeY +
    "))/" +
    iris +
    ");";
  return fish;
}
