export const seaNettle = {
  name: "Sea nettle",
  pulse: 3.47,
  height: 0.31,
  reach: 3.82,
  focus: 3.28,
  offset: 1.06,

  // East, depth at bell margin, south and bell width, all in metres.

  sightings: {
    19: [[4.13, 8.56, -35.5, 0.161]],
    39: [[-15.18, 6.48, 7.99, 0.174]],
  },

  viewAngles: { 39: 45 },
  threads: {
    groups: 8,
    perGroup: 3,
    spread: 0.52,
    base: () => 0.467,
    start: 0.018,
    thickness: 0.0057,
  },
  arms: { count: 4, length: 1.83, fins: 2 },

  bellPaint: `        float rays=pow(abs(cos(angle*8.)),8.)*smoothstep(.42,.92,t);
        color=mix(vec3(1.,.923,.765),vec3(.876,.358,.216),rays*.66+margin*.28);
        opacity=.19+rays*.27;
`,
  armPaint: `        color=mix(vec3(.96,.694,.487),pearl,striae*.46+grain*.47);
`,
};
