import { reefResident, parrotBody } from "../fish-families.js";

// https://fishesofaustralia.net.au/home/species/397
// Shift the brow towards the tail, keeping snout and tail tips fixed.
const reshape = (x) => x - 0.06 * Math.max(0, 1 - Math.abs(x - 0.32) / 0.18);
function longnose(loft, paired) {
  parrotBody(
    (rings, axis, sides) =>
      loft(
        rings.map(([s, high, low, ...rest]) =>
          axis === "x"
            ? [reshape(s), high, low, ...rest]
            : [s, reshape(high), reshape(low), ...rest],
        ),
        axis,
        sides,
      ),
    paired,
  );
}

export default reefResident({
  name: "Longnose parrotfish",
  scientificName: "Hipposcarus longiceps",
  fieldMarks:
    "Long sloping snout, orange upper lip and orange borders on the blue-green scales of terminal males",
  gait: ["wrasse", 0.064, 0.55, 0.178],
  build: longnose,
  length: 0.376,
  count: 4,
  sites: [38, 39],
  reefRange: [3, 22],
  homeRadius: 2.83,
  cruiseSpeed: 0.292,
  graze: true,
  paint: `
    vec3 edging=vec3(.98,.46,.19);
    color=mix(vec3(.75,.92,.81),vec3(.15,.67,.62),smoothstep(-.126,.073,y));
    if(skinSection<.5 && x>-.32 && x<.171){
      vec2 tile=p.xy*vec2(28.,33.);
      tile.x+=.5*mod(floor(tile.y),2.);
      vec2 cell=fract(tile)-.5;
      float margin=spot(.069,abs(cell.x+.32-1.26*cell.y*cell.y));
      color=mix(color,edging,.81*margin);
    }
    if(x>.458)color=mix(ivory,edging,smoothstep(-.039,-.031,y));
    color=eye(color,(p.xy-vec2(.267,.045))/.025);
  `,
});
