import { reefResident, damselBody } from "../fish-families.js";

export const regalDemoiselle = reefResident({
  name: "Regal demoiselle",
  scientificName: "Neopomacentrus cyanomos",
  gait: ["damsel", 0.087, 0.53, 0.159],
  build: damselBody(false, 0.154, 0.171, 0.093),
  length: 0.088,
  count: 18,
  sites: [
    0, 1, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16, 18, 19, 20, 21, 22, 23, 26,
    27, 30, 31, 36, 37, 38, 39, 40, 41, 42, 43, 44,
  ],
  reefRange: [3, 26],
  homeRadius: 1.62,
  cruiseSpeed: 0.232,
  hovering: true,
  paint: `
  color=mix(vec3(.686,.693,.716),vec3(.132,.317,.405),smoothstep(-.127,.151,y));
  color=mix(color,ink,spot(.028,length(p.xy-vec2(.208,.069))));
  if(x<-.316)color=vec3(.242,.202,.159);
  if(x<-.199 && y>.104)color=lemon;
  if(x<-.441)color=mix(color,ivory,.36);
  color=eye(color,(p.xy-vec2(.342,.04))/.035);
`,
});
