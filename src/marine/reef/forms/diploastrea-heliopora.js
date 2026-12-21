import { growDome } from "./diploastrea-dome.js";

function heliopora(detail, ring) {
  growDome(detail, ring, heliopora, 0.015);
}

// Broad even honeycomb dome in cream and grey. See docs/additional-corals.md.
export default Object.assign(heliopora, {
  category: 8,
  scientificName: "Diploastrea heliopora",
  tint: 0xb3ae90,
  sites: [1, 2, 6, 7, 12, 13, 16, 18, 19, 20, 25, 32, 36, 37, 38, 39],
  depthRange: [4, 23],
  heads: 1,
  offset: 0,
  radius: 0.564,
  ridges: 18,
  relief: 0.007,
  height: 0.471,
  aspect: 0.995,
});
