// Patches per square metre, typical scale, then relative abundance of
// soft corals, fans, staghorn, sponge, plate, anemone, urchin, whip, massive.
// These are artistic distributions inspired by the habitats, not survey counts.
const growth = [
  [0.41, 1.06, 13, 4, 1, 3, 1, 3, 1, 2, 0], // Richelieu
  [0.22, 1.22, 1, 5, 7, 1, 8, 1, 0, 1, 4], // Koh Bon
  [0.23, 1.23, 2, 5, 7, 3, 3, 1, 0, 3, 6], // Koh Tachai
  [0.082, 0.81, 1, 7, 2, 3, 4, 0, 1, 1, 0], // Elephant Head
  [0.34, 1.13, 11, 2, 1, 1, 6, 2, 0, 2, 5], // Hin Daeng
  [0.38, 1.21, 13, 3, 0, 3, 8, 0, 0, 2, 2], // Hin Muang
  [0.29, 0.94, 2, 1, 1, 3, 4, 6, 3, 3, 1], // Chumphon
  [0.32, 0.91, 1, 4, 4, 5, 3, 6, 4, 2, 4], // Sail
  [0.4, 1.07, 8, 4, 0, 5, 1, 5, 1, 2, 7], // Shark Point
  [0.07, 0.72, 5, 1, 0, 4, 1, 1, 1, 0, 0], // King Cruiser
  [0.04, 0.58, 2, 0, 0, 3, 0, 1, 1, 1, 1], // Chang
  [0.21, 0.93, 5, 2, 6, 2, 4, 1, 3, 0, 4], // Sattakut and Hin Pee Wee
  [0.29, 1.08, 3, 1, 1, 4, 5, 7, 1, 5, 2], // Southwest
  [0.35, 0.91, 1, 1, 11, 1, 5, 2, 3, 0, 7], // White Rock
  [0.19, 1.17, 0, 1, 4, 2, 3, 4, 6, 2, 9], // Green Rock
  [0.41, 1.05, 0, 0, 7, 2, 14, 1, 1, 0, 9], // Japanese Gardens
  [0.3, 1.18, 7, 3, 5, 3, 3, 4, 1, 2, 5], // Shark Island
  [0.21, 0.89, 0, 0, 11, 0, 6, 2, 2, 0, 7], // Aow Leuk
  [0.28, 1.1, 6, 5, 1, 3, 2, 4, 0, 5, 2], // Hin Wong
  [0.14, 0.93, 1, 3, 3, 1, 5, 0, 2, 3, 10], // Laem Thian
  [0.36, 1.19, 4, 6, 2, 3, 4, 2, 0, 1, 5], // Bida Nok
  [0.34, 0.94, 1, 2, 7, 3, 8, 1, 2, 0, 3], // Bida Nai
  [0.38, 1.14, 7, 5, 1, 6, 0, 11, 1, 2, 1], // Anemone Reef
  [0.43, 0.88, 11, 3, 0, 9, 0, 1, 1, 6, 0], // Dok Mai
  [0.16, 1.35, 4, 9, 1, 4, 1, 1, 0, 1, 0], // Christmas Point
  [0.43, 1.16, 6, 4, 9, 6, 3, 1, 0, 2, 5], // East of Eden
  [0.1, 1.38, 1, 7, 2, 4, 0, 0, 3, 9, 0], // Boulder City
  [0.23, 1.46, 5, 13, 0, 3, 1, 0, 0, 4, 0], // Racha Noi
  [0.23, 0.92, 5, 3, 7, 0, 4, 4, 1, 0, 6], // Koh Haa
  [0.37, 1.03, 0, 3, 12, 2, 5, 2, 0, 1, 5], // Lak Siam
  [0.31, 1.04, 3, 2, 4, 2, 3, 9, 1, 2, 3],
  [0.26, 1.11, 6, 6, 2, 2, 2, 1, 2, 2, 1],
  [0.29, 1.11, 1, 2, 1, 2, 4, 4, 1, 12, 2],
  [0.4, 1.19, 1, 1, 10, 1, 7, 0, 1, 1, 9],
  [0.34, 1.24, 3, 4, 1, 2, 3, 10, 1, 3, 4],
  [0.43, 1.05, 11, 2, 1, 5, 4, 1, 1, 1, 5],
  [0.38, 1.09, 3, 2, 8, 1, 3, 1, 0, 2, 11],
  [0.31, 1.26, 5, 7, 3, 4, 3, 3, 0, 3, 2],
];
Object.assign(growth, {
  41: [0.39, 1.02, 3, 10, 11, 4, 6, 4, 2, 3, 10], // Ran Ped ledges and fans
  42: [0.37, 0.95, 2, 4, 12, 3, 4, 9, 1, 2, 11], // Ran Gai, more anemones
  43: [0.25, 0.94, 1, 5, 2, 8, 2, 3, 6, 2, 4], // Rong Nang, sponges and urchins
  48: [0.32, 1.04, 11, 4, 1, 3, 2, 0, 1, 3, 1],
  49: [0.4, 1.18, 2, 3, 11, 2, 14, 1, 0, 1, 6],
  50: [0.31, 1.09, 2, 8, 7, 1, 5, 1, 1, 2, 6],
  51: [0.22, 0.96, 3, 4, 4, 7, 5, 2, 3, 4, 4],
  52: [0.29, 1.15, 1, 3, 6, 4, 7, 1, 1, 1, 9],
  45: [0.184, 0.65, 0, 5, 0, 3, 0, 0, 7, 2, 2], // Los Islotes
  46: [0.102, 0.71, 0, 5, 0, 2, 0, 0, 5, 4, 3], // El Bajo
  47: [0.32, 0.91, 0, 3, 13, 1, 3, 0, 2, 1, 9], // El Cantil
  44: [0.065, 0.71, 1, 1, 0, 6, 1, 0, 1, 2, 1], // sand and steel
});
const softColors = {
  41: [0xe8a25e, 0xe29d7a, 0xb57255, 0xdebd8b],
  42: [0xcc8053, 0xba8b76, 0xdec099],
  43: [0xe49770, 0xb88763, 0xd89e77],
  35: [0xf5cb52, 0xe0b363, 0xebb651],
  0: [0xe998b7, 0xbc7cbb, 0xd572a3, 0xbd9eca],
  4: [0xce4b39, 0xdc6748, 0xb53335, 0xdb7962],
  5: [0xc47abd, 0x976bc1, 0xb268b3, 0xcc8ab7],
  8: [0xdd883c, 0xcb904e, 0xe09484, 0xa565a3],
  9: [0xe4d8c4, 0xd9bce0, 0x9c476b, 0xbe92c0],
  16: [0xffb1cd, 0xd57286, 0xe992a1],
  18: [0xe98552, 0xd57540, 0xe8bc88],
  22: [0xd6d1c8, 0xe2c7d9, 0xaf72cd],
  23: [0xffbd57, 0xe9823d, 0xc56447],
  27: [0xc29ed0, 0x9581ac, 0xd1a8cd],
  28: [0xe98bb1, 0xc7a3de, 0xec9a5e],
};
const anemoneBeds = {
  41: {
    depth: 11,
    spacing: 0.56,
    colors: [0xd79c58, 0xb48748, 0xd4b360, 0xb1a164],
  },
  42: {
    depth: 12,
    spacing: 0.61,
    colors: [0xe6b25d, 0xc99459, 0xceb672, 0xe5c184, 0xb88148],
  },
  43: { depth: 7, spacing: 1.05, colors: [0xa88c6c, 0x98916a, 0xb5906e] },
  32: {
    depth: 12,
    spacing: 0.81,
    colors: [0xce3e30, 0xb73424, 0xec6d53, 0xbf562c],
  },
  34: {
    depth: 14.5,
    spacing: 0.81,
    colors: [0x92b188, 0xaaa376, 0x6f906a],
    zone: (x, z, depth) => z > 22 && Math.abs(x) < 27 && depth > 8,
  },
  36: {
    depth: 7,
    spacing: 0.69,
    colors: [0xac9867, 0x9aa76b, 0xb19561],
    zone: (x, z) => x < -23 && z < 25 && Math.sin(x * 0.31) + Math.cos(z * 0.35) > -0.36,
  },
  6: {
    depth: 20,
    spacing: 0.62,
    colors: [0x939e41, 0x5a8549, 0x708d41, 0x746750, 0xb4b45a],
  },
  12: {
    depth: 14,
    spacing: 0.69,
    colors: [0x939052, 0x946d81, 0x94724e, 0xaa8f72],
  },
  22: {
    depth: 16,
    spacing: 0.59,
    colors: [0xd3a960, 0xa59c62, 0xd08781, 0x87b097, 0xbba379],
  },
  28: { depth: 10, spacing: 0.91, colors: [0xe0b98a, 0xafa87e, 0xb585a7] },
};

// Close-up references and player times are listed in references-gulf.md.
const localPalettes = {
  41: { 1: [0xe29c60, 0xb96b54, 0xcf8e69, 0xeaad83], 4: [0x99815c, 0xc69e73] },
  42: { 1: [0xc37a55, 0xd28354, 0xb98675], 8: [0xb19775, 0x766042] },
  43: { 3: [0xbc8461, 0xb79176, 0x925744], 8: [0x90774e, 0x987f5d] },
  0: { 1: [0xdca687, 0xeac4a9, 0xe1a08c] },
  2: { 2: [0xb69974, 0x9e866d], 8: [0x977754, 0xb7a178] },
  4: { 4: [0xad8b68, 0xb39d75], 8: [0x8d7859, 0xa2936b] },
  5: { 4: [0xbeae91, 0x92816b, 0xad8d7a] },
  7: { 1: [0xe0cfa3, 0xcfc6ad] },
  8: { 8: [0x947859, 0x977c69, 0xb59360] },
  12: { 4: [0x937946, 0x928454, 0x977558] },
  13: { 2: [0xb59873, 0xbca781, 0xa38758] },
  14: { 5: [0xc4af8a, 0xb6a586, 0xc5a677] },
  15: { 4: [0xb9a077, 0xc6af87, 0xb1946a] },
  18: {
    1: [0xefe6fb, 0xdacbdf, 0xf5e5d4],
    5: [0x9b86a7, 0x918097, 0xb69fbc],
    7: [0xc7ae95, 0xb8a49a, 0xceaf83],
  },
  19: { 8: [0xcac19e, 0xb5ac90, 0xd0ba93] },
  22: { 3: [0xaa835e, 0x875b45, 0x927252] },
  23: { 7: [0xc5924f, 0xb78158, 0xe2b280] },
  24: { 4: [0x91a45b, 0x92a875, 0xa4ab71], 5: [0x9886a9, 0x957bac, 0x8b869c] },
  25: { 2: [0xbca785, 0xc7b08b, 0xaaa388] },
  26: { 3: [0x818158, 0x93a261], 8: [0x6b8c55, 0x8cac6e] },
  28: { 1: [0xb68d64, 0xc7925d], 2: [0xb59672, 0xa5875f, 0xaf9c79] },
  27: { 4: [0x859764, 0x999968, 0x7b8a63] },
  29: { 8: [0x8b7557, 0xa38864], 4: [0x9f8959, 0xc69062] },
  31: { 7: [0xd4bd99, 0xbeb28c], 1: [0xaa8b62, 0xce9479] },
  34: { 4: [0xc8be92, 0xbaab7c, 0xc1a975], 8: [0xbab183, 0xab8a5c] },
  35: { 4: [0xc8a873, 0xd7b87f, 0xb79a6f], 8: [0xb1915a, 0xc59c49] },
  30: { 4: [0x9a934c, 0xabaa6a, 0x968d52] },
  33: { 2: [0xb89976, 0xc6a880, 0xb29f6b] },
  36: { 8: [0x879051, 0xaaa269, 0x7d854b] },
  40: { 3: [0xc5683b, 0x834534, 0xb8775f], 7: [0xdbaf6b, 0xe9c097] },
};

export { growth, softColors, anemoneBeds, localPalettes };
