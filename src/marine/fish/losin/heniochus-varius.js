import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// https://fishesofaustralia.net.au/home/species/428
const disc = discFish("butterfly", 0.288);
function hornedBody(loft, paired) {
  disc(loft, paired);
  // Paired projections over the eyes and a separate adult forehead knob.
  for (const side of [-1, 1]) {
    loft(
      [
        [0.096, 0.334, 0.271, 0.021, side * 0.038],
        [0.16, 0.324, 0.278, 0.017, side * 0.042],
        [0.2, 0.302, 0.289, 0.003, side * 0.046],
      ],
      "y",
      8,
    );
  }
  loft(
    [
      [0.123, 0.311, 0.193, 0.019],
      [0.23, 0.306, 0.187, 0.028],
      [0.26, 0.263, 0.195, 0.014],
      [0.28, 0.243, 0.21, 0.004],
    ],
    "y",
    10,
  );
}

export default reefResident({
  name: "Horned bannerfish",
  scientificName: "Heniochus varius",
  fieldMarks:
    "Paired horns over the eyes and two white bands, the rear one slanting towards the tail",
  gait: ["reef", 0.059, 0.51, 0.141],
  build: hornedBody,
  length: 0.167,
  count: 2,
  sites: [38, 39],
  reefRange: [5, 24],
  homeRadius: 1.77,
  cruiseSpeed: 0.18,
  graze: true,
  paint: `
    color=mix(ink,vec3(.29,.162,.082),smoothstep(-.26,.23,y));
    float collar=spot(.034,abs(x-.157+.14*y-.54*y*y));
    float sash=spot(.06,abs(x+.299-1.09*y))*smoothstep(-.057,.008,y);
    color=mix(color,ivory,max(collar,sash));
    if(x<-.345)color=mix(color,vec3(.54,.37,.17),.69);
    color=eye(color,(p.xy-vec2(.31,.065))/.032);
  `,
});
