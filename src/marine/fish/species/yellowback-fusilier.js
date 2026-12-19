// Caesio xanthonota. Colour reference and proportions from the specimen in
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/caesionidae/04.html
function fusilierBody(loft, paired) {
  // A narrow peduncle, rounded shoulder and fine terminal mouth.
  loft(
    [
      [-0.35, 0.024, -0.024, 0.009],
      [-0.294, 0.033, -0.034, 0.016],
      [-0.236, 0.047, -0.048, 0.026],
      [-0.149, 0.075, -0.073, 0.04],
      [-0.061, 0.099, -0.091, 0.052],
      [0.032, 0.114, -0.104, 0.06],
      [0.118, 0.12, -0.109, 0.064],
      [0.193, 0.113, -0.106, 0.062],
      [0.257, 0.099, -0.097, 0.055],
      [0.31, 0.078, -0.083, 0.047],
      [0.371, 0.05, -0.064, 0.036],
      [0.446, 0.022, -0.038, 0.023],
      [0.5, 0.003, -0.017, 0.009],
    ],
    "x",
    12,
  );
  // Sweep the fork into two thin pointed lobes.
  loft(
    [
      [-0.159, -0.486, -0.5, 0.001],
      [-0.123, -0.426, -0.47, 0.002],
      [-0.072, -0.368, -0.422, 0.004],
      [-0.034, -0.333, -0.385, 0.007],
      [0, -0.298, -0.376, 0.011],
      [0.034, -0.333, -0.385, 0.007],
      [0.072, -0.368, -0.422, 0.004],
      [0.123, -0.426, -0.47, 0.002],
      [0.159, -0.486, -0.5, 0.001],
    ],
    "y",
    6,
  );
  loft(
    [
      [0.042, 0.142, -0.239, 0.014],
      [0.092, 0.124, -0.176, 0.009],
      [0.126, 0.106, -0.104, 0.005],
      [0.151, 0.078, -0.018, 0.001],
    ],
    "y",
    8,
  );
  loft(
    [
      [-0.11, -0.131, -0.164, 0.001],
      [-0.088, -0.055, -0.204, 0.006],
      [-0.046, 0.006, -0.226, 0.009],
    ],
    "y",
    8,
  );
  paired(
    [
      [0.045, 0.235, 0.154, 0.019, -0.017],
      [0.068, 0.198, 0.096, 0.015, -0.022],
      [0.093, 0.118, 0.042, 0.01, -0.032],
      [0.1119, 0.029, 0.017, 0.002, -0.041],
    ],
    8,
  );
  paired(
    [
      [0.012, 0.135, 0.091, 0.006, -0.091],
      [0.036, 0.064, 0.019, 0.003, -0.123],
    ],
    6,
  );
}

export const fusilier = {
  name: "Yellowback fusilier",
  scientificName: "Caesio xanthonota",
  fieldMarks: "A wide yellow back above blue sides and a silver belly",
  gait: ["school", 0.127, 0.29, 0.1119],
  build: fusilierBody,
  length: 0.31,
  period: 0.423,
  pattern: `
    float taper=1.-smoothstep(.19,.52,abs(x-.06));
    float lateral=y-.014*x;
    vec3 color=mix(vec3(.91,.944,.965),vec3(.157,.565,.796),
      smoothstep(-.065*taper-.014,-.012*taper,lateral));
    float gold=smoothstep(.035*taper-.006,.035*taper+.006,lateral);
    if(skinSection>.5)gold=(x<-.293||y>.035)?1.:0.;
    color=mix(color,vec3(1.,.844,.115),max(gold,1.-smoothstep(-.35,-.291,x)));
    color+=.117*spot(.004,abs(lateral-.018*taper));
    if(x>-.291 && skinSection>.5 && y<.022) color=mix(color,vec3(.89,.95,.99),.82);
    vec2 axil=(p.xy-vec2(.196,-.01))/vec2(.029,.018);
    color=mix(color,vec3(.036,.047,.058),spot(1.,length(axil)));
    color=eye(color,(p.xy-vec2(.337,.016))/.032);
  `,
};
