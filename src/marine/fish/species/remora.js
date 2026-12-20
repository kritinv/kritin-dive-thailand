// Remora remora. The head carries an oval adhesive disc. A short, shallow
// notch separates the tail lobes in adults. See docs/shark-motion.md.
function commonRemora(loft, paired) {
  loft(
    [
      [-0.39, 0.016, -0.017, 0.007],
      [-0.32, 0.024, -0.023, 0.019],
      [-0.21, 0.044, -0.041, 0.034],
      [-0.08, 0.057, -0.056, 0.046],
      [0.061, 0.063, -0.073, 0.063],
      [0.185, 0.062, -0.081, 0.079],
      [0.312, 0.058, -0.072, 0.084],
      [0.409, 0.05, -0.045, 0.067],
      [0.468, 0.028, -0.029, 0.045],
      [0.482, 0.006, -0.023, 0.043],
      [0.5, -0.009, -0.017, 0.029],
    ],
    "x",
    14,
  );
  loft(
    [
      [-0.084, -0.478, -0.5, 0.001],
      [-0.047, -0.416, -0.477, 0.008],
      [0, -0.354, -0.465, 0.012],
      [0.052, -0.416, -0.48, 0.008],
      [0.084, -0.478, -0.5, 0.001],
    ],
    "y",
    8,
  );
  for (const side of [-1, 1])
    loft(
      [
        [0.021 * side, -0.005, -0.34, 0.006],
        [0.056 * side, -0.023, -0.277, 0.006],
        [0.093 * side, -0.052, -0.122, 0.003],
        [0.098 * side, -0.064, -0.083, 0.001],
      ].sort((a, b) => a[0] - b[0]),
      "y",
      8,
    );
  paired(
    [
      [0.034, 0.22, 0.075, 0.021, -0.018],
      [0.074, 0.186, 0.055, 0.017, -0.022],
      [0.108, 0.097, 0.044, 0.012, -0.025],
      [0.117, 0.073, 0.052, 0.003, -0.024],
    ],
    8,
  );
  // Flatten the disc against its host and leave a raised perimeter.
  loft(
    [
      [0.103, 0.069, 0.053, 0.004],
      [0.156, 0.077, 0.041, 0.052],
      [0.263, 0.079, 0.036, 0.071],
      [0.382, 0.078, 0.026, 0.061],
      [0.452, 0.073, 0.018, 0.034],
      [0.47, 0.063, 0.019, 0.006],
    ],
    "x",
    16,
  );
}
export const remora = {
  name: "Remora",
  scientificName: "Remora remora",
  fieldMarks: "A flat oval disc with transverse ridges sits on top of its head",
  gait: ["remora", 0.058, 0.83, 0.117],
  build: commonRemora,
  length: 0.47,
  period: 1.34,
  pattern: `
    vec3 color=mix(vec3(.54,.52,.47),vec3(.235,.23,.215),smoothstep(-.088,.029,y));
    color*=1.-.33*spot(.009,abs(x-.233+2.*y*y))*(1.-smoothstep(.04,.065,abs(y)));
    if(skinSection>.5) color*=.76+.11*sin(246.*x+32.*y);
    // Eighteen transverse laminae and a narrow medial partition.
    if(y>.058 && x>.094){
      float disc=length((skinPoint.xz-vec2(.285,0.))/vec2(.182,.067));
      float blade=cos(6.283185*(18.*(skinPoint.x-.103)/.364+.12*sin(42.*z)));
      color=mix(vec3(.34,.285,.235),vec3(.63,.56,.46),smoothstep(.76,1.,disc));
      color+=.16*blade*(1.-smoothstep(.7,.93,disc))+.135*spot(.003,z);
    }
    color*=1.-.67*spot(.004,abs(y+.001+.069*(x-.481))+max(0.,.431-x));
    color=eye(color,(p.xy-vec2(.393,.013))/.015);
  `,
};
