import { pectorals } from "../fish-geometry.js";

// Broad nape, short snout, long low dorsal and a shallow crescent at the
// trailing edge of the tail. Stations follow the reference in fish-photos.
function pinkSkunk(loft, paired) {
  loft(
    [
      [-0.35, 0.027, -0.074, 0.013],
      [-0.29, 0.045, -0.071, 0.021],
      [-0.213, 0.091, -0.083, 0.034],
      [-0.105, 0.143, -0.103, 0.056],
      [0.014, 0.181, -0.123, 0.076],
      [0.126, 0.186, -0.129, 0.081],
      [0.226, 0.169, -0.117, 0.078],
      [0.309, 0.135, -0.095, 0.068],
      [0.39, 0.094, -0.077, 0.057],
      [0.452, 0.051, -0.053, 0.042],
      [0.487, 0.014, -0.031, 0.023],
      [0.5, -0.003, -0.014, 0.011],
    ],
    "x",
    14,
  );
  loft(
    [
      [-0.14, -0.473, -0.492, 0.002],
      [-0.108, -0.397, -0.484, 0.004],
      [-0.063, -0.285, -0.471, 0.009],
      [-0.023, -0.282, -0.467, 0.014],
      [0.025, -0.293, -0.478, 0.01],
      [0.049, -0.419, -0.49, 0.005],
      [0.059, -0.481, -0.499, 0.002],
    ],
    "y",
    8,
  );
  loft(
    [
      [0.047, -0.119, -0.285, 0.005],
      [0.098, -0.03, -0.243, 0.01],
      [0.148, 0.21, -0.178, 0.012],
      [0.179, 0.177, -0.09, 0.009],
      [0.194, 0.108, 0.008, 0.002],
    ],
    "y",
    8,
  );
  loft(
    [
      [-0.136, -0.115, -0.206, 0.002],
      [-0.113, -0.008, -0.231, 0.006],
      [-0.072, 0.023, -0.173, 0.012],
    ],
    "y",
    6,
  );
  pectorals(paired, 0.075, 0.24, 0.174);
  paired(
    [
      [0.024, 0.227, 0.15, 0.023, -0.105],
      [0.043, 0.169, 0.063, 0.014, -0.136],
      [0.059, 0.101, 0.077, 0.003, -0.145],
    ],
    6,
  );
}

export const anemonefish = {
  name: "Pink anemonefish",
  scientificName: "Amphiprion perideraion",
  fieldMarks:
    "A thin white bar behind the eye and a pale stripe along the back",
  gait: ["damsel", 0.092, 0.44, 0.147],
  build: pinkSkunk,
  length: 0.093,
  period: 0.31,
  pattern: `
    vec3 color=mix(vec3(.92,.66,.37),vec3(.86,.29,.245),smoothstep(-.104,.14,y));
    color=mix(color,vec3(.74,.237,.216),.76*smoothstep(.09,.38,x));
    vec3 pearl=vec3(.97,.975,1.);
    if(skinSection>.5){
      color=mix(color,pearl,skinSection>1.5?.47:.84);
    }else{
      float bar=abs(x-.322+.085*y+.003*sin(y*56.));
      float neck=(1.-smoothstep(.005,.012,bar))*smoothstep(-.1,-.073,y)*(1.-smoothstep(.096,.118,y));
      float back=(1.-smoothstep(.017,.029,z))*smoothstep(.0,.047,y);
      float tail=1.-smoothstep(-.35,-.19,x);
      color=mix(color,pearl,max(max(neck,back),.84*tail));
      color*=1.-.29*(1.-smoothstep(.001,.005,abs(y+.01+.055*(x-.45))))*smoothstep(.446,.49,x);
      color=eye(color,(p.xy-vec2(.406,.028))/.026);
    }
  `,
};
