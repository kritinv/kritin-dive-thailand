export const cyaneaJellyfish = {
  name: "Cyanea jellyfish",
  pulse: 2.71,
  height: 0.226,
  reach: 3.18,
  focus: 2.98,
  offset: 0.92,

  // East, depth at bell margin, south and bell width, all in metres.

  sightings: { 7: [[-27.8, 12.5, -4.8, 0.346]] },

  threads: {
    groups: 8,
    perGroup: 7,
    spread: 0.474,
    base: (f) => 0.306 + 0.072 * Math.cos(f * Math.PI),
    start: 0.06,
    thickness: 0.0034,
  },
  arms: { count: 4, length: 1.21, fins: 2 },

  bellPaint: `        float radial=.5+.5*cos(angle*8.+.43*sin(t*9.));
        color=mix(vec3(.83,.313,.109),vec3(1.,.71,.327),radial);
        opacity=.355+radial*.14;
`,
  armPaint: `        color=mix(vec3(.912,.445,.212),pearl,striae*.54+grain*.38);
`,
};
