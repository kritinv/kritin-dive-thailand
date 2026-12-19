const { sin, cos, PI } = Math,
  tau = PI * 2;

export const whiteSpottedJellyfish = {
  name: "White-spotted jellyfish",
  pulse: 4.28,
  height: 0.439,
  reach: 1.28,
  focus: 1.86,
  offset: 0.38,

  // East, depth at bell margin, south and bell width, all in metres.

  sightings: { 38: [[6.6, 5.23, 24.96, 0.348]] },

  viewAngles: { 38: 90 },
  segments: 320,
  scallops: 64,
  arms: {
    count: 8,
    length: 0.59,
    fins: 3,
    rows: 57,
    folds: 8,
    widthScale: 0.091,
    radiusAt: (t) => 0.054 + 0.215 * t,
    tip(patch, polar, a, extent) {
      // One terminal club per arm. This species lacks marginal tentacles.
      patch(3, a, 10, 37, (u, t) => {
        const radius =
          (0.009 + 0.026 * Math.exp(-((t - 0.92) ** 2) * 156)) * (1 - t ** 36);
        return polar(
          a + sin(4 + a) * 0.28,
          0.268 +
            0.086 * t +
            radius * cos(tau * u) +
            0.025 * sin(a + 7 * t) * t,
          0.082 - extent - t * (0.504 + 0.118 * cos(a * 3)),
          radius * sin(tau * u),
        );
      });
    },
  },

  bellPaint: `        // Equal-area polar projection avoids pinching the spots at the apex.
        vec2 q=vec2(cos(angle),sin(angle))*sin(t*.84)*15.;
        vec2 id=floor(q);
        vec2 jitter=vec2(randomCell(id),randomCell(id+27.1))-.5;
        float r=length(fract(q)-.5-jitter*.56);
        float blur=clamp(fwidth(r),.014,.15);
        float spots=1.-smoothstep(.135-blur,.15+blur,r);
        color=mix(vec3(.63,.481,.275),vec3(.91,.776,.536),t);
        color=mix(color,pearl,spots);
        opacity=.36+.54*spots;
`,
  armPaint: `        color=mix(vec3(.493,.303,.146),vec3(.933,.783,.543),striae*.46+grain*.42);
`,
};
