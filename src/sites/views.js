import { driftViews } from "./drift.js";
import { chumphonViews } from "./chumphon.js";
import { samaeSanViews } from "./samae-san.js";
import { bajaViews } from "./baja.js";
import { approach } from "./approach.js";
// Curated game cameras [label, east, depth, south, heading, pitch].
// Angles are in radians. These are illustrative views, not coordinates from a survey.
export const specials = {
  ...chumphonViews,
  ...samaeSanViews,
  ...bajaViews,
  ...driftViews,
  0: ["Soft coral garden", 31.807, 8.156, 22.137, 4.52, -0.354],
  1: ["West ridge shoal", -24.214, 12.852, 4.981, 5.376, -0.354],
  2: ["Pale staghorn", -1.06, 9.454, 24.419, 1.065, -0.354],
  3: ["Granite cleft", 0, 16.9, 15, 0, -0.14],
  4: ["Crimson garden", -25.258, 8.705, 9.418, 0.785, -0.354],
  5: ["Violet shelves", -30.7, 7.606, 1.613, 0.401, -0.354],
  6: ["Scad wall", -11.8, 14, 16, -1.5707963267948966, -0.05],
  7: ["Barracuda pass", 32.082, 13.722, 12.218, 0.105, -0.354],
  8: ["Sponge slope", 5.484, 11.733, -3.019, 2.81, -0.354],
  9: ["Broken rails", 11.3, 14.8, 17.85, -0.67, -0.58],
  10: ["Tower shoal", 9.3, 10.6, -37.2, -2.27, -0.14],
  11: ["Bow battery", 3.6, 16.5, -20.9, -2.05, -0.48],
  12: ["Summit anemones", 4.253, 3.292, 2.344, -0.75, -0.354],
  13: ["Brain coral slope", 3.808, 7.31, 15.254, 6.388, -0.354],
  14: ["Granite crown", 0.568, 3.14, 2.525, 4.416, -0.354],
  15: ["Overlapping plates", -4.12, 3.573, -27.16, 0.977, -0.39],
  16: ["Sand pocket", 42.15, 25.65, 50.25, -0.175, -0.97],
  17: ["Rubble edge", 10.912, 9.262, 26.355, 0.855, -0.354],
  18: ["Fan and whips", -0.523, 8.1, 31.078, 0.733, -0.354],
  19: ["Bannerfish gully", 7.273, 9.353, -31.623, 0.332, -0.354],
  20: ["Butterflyfish ledge", -8.798, 5.674, 45.152, 1.623, -0.354],
  21: ["Southwest arch", -43, 22.5, 48, 0, -0.16],
  22: ["Sea fan outcrop", -17.113, 13.1, 3.662, 3.107, -0.354],
  23: ["Whip coral wall", 33.738, 18.639, 10.335, 7.016, -0.354],
  24: ["Anemone terrace", 11.49, 12.523, -13.503, 3.299, -0.354],
  25: ["Pale tip garden", -20.81, 4.563, -65.424, 1.065, -0.354],
  26: ["Glassfish crevice", -6.907, 15.53, -52.429, 4.817, -0.354],
  27: ["Silver pass", -0.619, 9.577, -9.255, 4.102, -0.354],
  28: ["Lagoon fan", 59.06, 11.876, -27.07, -0.576, -0.354],
  29: ["Shallow garden", -21.441, 2.18, -82.571, 5.934, -0.354],
  30: ["Olive shelves", -19.335, 3.789, -17.288, 7.208, -0.354],
  31: ["Sponge slope", 29.088, 9.726, 46.007, 2.775, -0.38],
  32: ["Fire Rock crest", 11.4, 3.15, 5.9, 0.36, -0.36],
  33: ["Shallow shoal", -45.779, 2.559, 3.625, 5.219, -0.354],
  34: ["Blue ledge", 42.8, 8.35, -17.72, -0.39, -0.43],
  35: ["Ruffled slope", -22.827, 3.524, -9.353, -1.361, -0.354],
  36: ["Yellowtail channel", 47.247, 7.744, 46.332, 5.62, -0.354],
  37: ["Trevally ridge", -6.969, 3.826, 23.913, 7.034, -0.354],
  38: ["Boulder coral shelf", 0, 6.48, 14, 3.09, -0.302],
  39: ["Staghorn forest", -11, 6.87, 7, 0, -0.35],
  40: ["Foremast", 9, 16, -21, -1.57, -0.28],
};

const [bowX, bowZ] = approach({ index: 40 });
export const wreckViews = [
  ["Bow descent line", bowX + 2.49, 3.6, bowZ - 2.28, -2.34, 0.37],
  ["WWII bomb remnants", 10.65, 24.5, 141.95, -0.535, -0.41],
  ["Ray on the sand", 8.85, 25.94, -11.61, -0.045, -0.84],
];

const interiorViews = {
  0: [["Batfish under the lip", -4, 5.4, -2, 0.27, 0.12]],
  43: [["Eastern fans", 7.3, 8.9, 2, -1.52, -0.29]],
  44: [["Between the bridges", 0, 11.8, 14, 0, -0.27]],
  2: [["Southern granite", -20.4, 16.9, 31, -3.08, -0.06]],
  4: [
    ["Western overhang", -35, 21, 8, 1.58, 0.36],
    ["Northern canyon", -3, 15.9, -21, 0, -0.09],
  ],
  14: [["Split granite", 6.3, 12.2, 14.5, 0, 0.02]],
  19: [["Northern caves", 27, 14.7, -37, Math.PI, -0.04]],
  20: [["Southwest shaft", -46, 10, 52, Math.PI, -1.24]],
  21: [["Fantasy Reef crossing", 47, 17.2, 39, 1.57, -0.08]],
  22: [["Southeast channel", 11.1, 16.5, 24, 2.94, -0.32]],
  23: [
    ["Southern cavern", 36, 13.5, 39, -1.571, 0],
    ["East recess", 43, 19, -2, -1.571, 0],
  ],
  24: [
    ["Granite arch", -20, 23.6, 2, -0.33, 0],
    ["Small arch", 0, 18, 44, 0, -0.06],
    ["Triangular tunnel", 0, 20, 34, 0, -0.18],
  ],
  25: [["Coral head from the sand", 32, 21.6, -2, -1.57, 0.46]],
  26: [["Split slabs", -8.7, 20, -46.5, 3.142, -0.47]],
  27: [["Upper terrace", 5, 7, -43, -0.24, -0.5]],
  28: [["Sandbank", 46, 14, 1, 1.57, -0.47]],
  29: [["Southern drop", 45, 17.5, 92, -1.57, 0.35]],
  34: [["Southwest reef", -66, 19.5, 68, -2.16, -0.3]],
  36: [["Eastern cave", 45, 4.78, 2.6, 0, -0.02]],
  37: [["Wooden ribs", 33, 19.65, 55.4, 0.56, -0.44]],
  42: [
    ["Cup coral wall", 5.5, 13.4, 14, -0.43, 0.02],
    ["Lower cave mouth", 0, 19.5, 16, 0, 0.18],
    ["Light Cave", 5.6, 14.1, -1.82, 1.25, 0.5],
  ],

  9: [["Car deck grouper", 1.8, 23.65, 26, 0, -0.149]],
  10: [["Tank deck grouper", 2.6, 25.95, 6.3, 0, -0.17]],
  11: [
    ["Passage grouper", 0.03, 25.68, 3.15, 0.019, -0.086],
    ["Cabin grouper", 0.12, 25.41, 3.36, 1.221, -0.111],
    ["Under the stern gun", 0, 23.32, 21.94, 0, -0.24],
  ],
  40: wreckViews,
  41: [
    ["Tidal arch", -33, 1.55, -6.9, 1.57, 0.05],
    ["Sea fan gallery", 24.8, 12.3, 14.6, -0.4, -0.13],
    ["Black coral thicket", -12.6, 12.75, 50, 0, -0.34],
  ],
  45: [["Eastern swim-through", 28, 5.6, 7.4, 0, 0.15]],
  46: [["Between the slabs", -3, 14.6, -12, 0, -0.17]],
  47: [["Inner reef bar", -11.5, 11, 30, 0, -0.12]],
  48: [["North corner cave", 45.5, 31, -4.7, -0.04, 0.07]],
  49: [["Jack Corner recess", -46, 23.5, -16.5, Math.PI, 0.17]],
  50: [["Bowl fans", 7, 19.5, -8.5, 0.29, 0.02]],
  51: [["Fan belt", -34, 18, 15, 1.1, -0.2]],
  52: [["Madivaru overhang", 31.8, 27.7, 11, -Math.PI / 2, 0.21]],
};
export function extraViews(site) {
  return interiorViews[site.index] ?? [];
}
