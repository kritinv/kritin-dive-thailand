// Normalized to one total length, snout facing +X. Keep the trunk and
// caudal fin first for the two distance meshes in animalGeometry.
export function barracudaBody({
  height: h,
  span,
  tail = 0.108,
  scalloped = false,
  trailing = false,
  firstDorsal = 0.104,
}) {
  return (loft, paired) => {
    loft(
      [
        [-0.354, 0.014, -0.014, 0.01],
        [-0.298, 0.28 * h, -0.29 * h, 0.22 * h],
        [-0.232, 0.49 * h, -0.48 * h, 0.36 * h],
        [-0.166, 0.67 * h, -0.66 * h, 0.46 * h],
        [-0.083, 0.83 * h, -0.79 * h, 0.54 * h],
        [0.014, 0.96 * h, -0.95 * h, 0.63 * h],
        [0.108, h, -h, 0.66 * h],
        [0.201, 0.93 * h, -0.94 * h, 0.62 * h],
        [0.263, 0.81 * h, -0.86 * h, 0.58 * h],
        [0.312, 0.68 * h, -0.72 * h, 0.49 * h],
        [0.364, 0.52 * h, -0.52 * h, 0.39 * h],
        [0.43, 0.012, -0.016, 0.014],
        [0.478, -0.002, -0.012, 0.008],
      ],
      "x",
      12,
    );

    const half = [
      [tail * 0.19, -0.326, scalloped ? -0.449 : -0.413, 0.008],
      [tail * 0.36, -0.355, scalloped ? -0.422 : -0.424, 0.006],
      [tail * 0.7, -0.419, -0.469, 0.004],
      [tail, -0.495, -0.5, 0.001],
    ];
    loft(
      [
        ...half.map(([y, ...ring]) => [-y, ...ring]).reverse(),
        [0, -0.317, scalloped ? -0.427 : -0.406, 0.011],
        ...half,
      ],
      "y",
      8,
    );

    // A separate lower jaw projects past the upper lip and curls up at
    // its tip. The mouth line below follows the seam between the lofts.
    loft(
      [
        [0.313, -0.011, -0.64 * h, 0.024],
        [0.374, -0.015, -0.52 * h, 0.021],
        [0.434, -0.011, -0.023, 0.015],
        [0.478, -0.009, -0.019, 0.011],
        [0.495, -0.003, -0.014, 0.007],
        [0.5, -0.002, -0.009, 0.004],
      ],
      "x",
      8,
    );

    // The first, spiny dorsal is separated from the opposite soft rays.
    loft(
      [
        [0.81 * h, firstDorsal, firstDorsal - 0.107, 0.008],
        [1.05 * h, firstDorsal - 0.008, firstDorsal - 0.1, 0.005],
        [1.42 * h, firstDorsal - 0.024, firstDorsal - 0.069, 0.003],
        [1.76 * h, firstDorsal - 0.042, firstDorsal - 0.046, 0.001],
      ],
      "y",
      6,
    );
    const soft = [
      [0.4 * h, -0.133, -0.252, 0.007],
      [0.66 * h, -0.137, trailing ? -0.295 : -0.249, 0.005],
      [0.87 * h, -0.151, -0.216, 0.004],
      [1.32 * h, -0.19, -0.196, 0.001],
    ];
    loft(soft, "y", 6);
    loft(
      soft.map(([y, a, b, w]) => [-y * 0.94, a - 0.013, b - 0.01, w]).reverse(),
      "y",
      6,
    );
    paired(
      [
        [0.49 * h, 0.253, 0.19, 0.015, -0.005],
        [span * 0.76, 0.224, 0.134, 0.012, -0.012],
        [span * 0.92, 0.174, 0.108, 0.008, -0.015],
        [span, 0.098, 0.091, 0.001, -0.019],
      ],
      6,
    );
    paired(
      [
        [0.18 * h, 0.132, 0.076, 0.009, -0.9 * h],
        [0.42 * h, 0.097, 0.027, 0.007, -1.14 * h],
        [0.71 * h, 0.035, 0.027, 0.002, -1.32 * h],
      ],
      6,
    );
  };
}

// Used in both the original free-ranging schools and the resident shader.
export function face(eyeRadius) {
  return `
    if(skinSection<.5 && x>.205){
      float gill=x-.236-7.*(y+.004)*(y+.004);
      color*=1.-.52*spot(.0027,abs(gill));
      color+=.14*spot(.0035,abs(gill-.005));
      float jaw=y+.017-.067*(x-.356)-.29*max(0.,x-.478);
      color*=1.-.87*smoothstep(.327,.345,x)*spot(.0029,abs(jaw));
      color=eye(color,(p.xy-vec2(.35,.009))/${eyeRadius});
    }
  `;
}
