import { reefResident, butterflyBody } from "../fish-families.js";

export const pyramid = reefResident({
  name: "Black pyramid butterflyfish",
  scientificName: "Hemitaurichthys zoster",
  fieldMarks:
    "A white wedge widens towards the belly beneath a yellow dorsal patch",
  gait: ["reef", 0.077, 0.41, 0.141],
  build: butterflyBody,
  length: 0.146,
  count: 29,
  paint: `
  color=mix(ink,ivory,spot(.133,abs(x-.021)+.228*y));
  if(y>.21+.88*x*x)color=lemon;
  if(x<-.33)color=ivory;
  color=eye(color,(p.xy-vec2(.302,.068))/.035);
`,
});
