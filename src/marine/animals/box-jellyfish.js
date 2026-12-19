const { sin, cos, PI } = Math,
  tau = PI * 2;

export const boxJellyfish = {
  name: "Box jellyfish",
  pulse: 5.28,
  height: 1.11,
  reach: 5.9,
  focus: 5.23,
  offset: 1.12,

  // East, depth at bell margin, south and bell width, all in metres.

  sightings: {
    6: [
      [5.2, 8.8, 25.6, 0.132],
      [6.91, 9.42, 23.8, 0.103],
    ],
  },

  stalkWidth: (t) => 0.092 + 0.049 * cos(8 * t),
  lips: (a) => 0.14 + 0.065 * cos(4 * a),
  segments: 128,
  bell(polar, a, t, height) {
    const quadrant = (Math.abs(cos(a)) ** 5 + Math.abs(sin(a)) ** 5) ** -0.2;
    const r =
      0.5 * quadrant * (1 - (1 - t) ** 6) ** 0.27 * (1 - 0.078 * t ** 22);
    return polar(a, r, height * (1 - t ** 1.44) - 0.021 * cos(4 * a) * t ** 14);
  },
  organs(patch, polar) {
    // Four sensory niches between the corner pedalia, with translucent
    // folded structures visible through the sides of the umbrella.
    for (let i = 0; i < 4; i++) {
      const axis = i * PI * 0.5;
      for (const sign of [-1, 1]) {
        patch(4, axis, 6, 26, (u, t) => {
          const bulge = sin(t * PI) ** 0.72;
          const width = bulge * (0.12 + 0.014 * sin(42 * t + u));
          return polar(
            axis,
            0.16 + 0.13 * u + 0.049 * sin(9 * t),
            0.94 - 0.69 * t,
            sign * (0.067 + u * width + 0.041 * sin(9 * t + u)),
          );
        });
      }
      patch(5, axis, 9, 7, (u, t) =>
        polar(
          axis,
          0.498 + 0.014 * cos(u * tau) * sin(PI * t),
          0.211 + 0.024 * cos(PI * t),
          0.02 * sin(u * tau) * sin(PI * t),
        ),
      );
    }
  },
  threads: {
    groups: 4,
    perGroup: 6,
    spread: 0.28,
    base: () => 0.64,
    start: -0.28,
    thickness: 0.0088,
    sides: 4,
    steps: 56,
    flatness: 1.57,
    pedalia(patch, polar, sector) {
      // Four distinct stalks carry the tentacle bundles of the cubomedusa.
      patch(4, sector, 10, 10, (u, t) => {
        const r = 0.052 + 0.024 * sin(PI * t);
        return polar(
          sector,
          0.54 + 0.1 * t + r * cos(u * tau),
          0.091 - 0.412 * t,
          r * sin(u * tau) * (1 + 1.63 * t),
        );
      });
    },
  },
  threadPaint: `        color=mix(vec3(.991,.699,.76),pearl,bands);
`,
  stalkPaint: `        color=vec3(.87,.965,1.);
        opacity*=.54;
`,

  bellPaint: `        structure=.25*margin+.28*pow(abs(sin(angle*2.)),29.)+.06*seam;
        color=vec3(.743,.954,1.);
        opacity=.081;
`,
};
