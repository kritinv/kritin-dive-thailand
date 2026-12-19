const { cos, sin, sqrt } = Math;

// Successive fronds wrap partway around the rosette and leave channels
// between the free edges. The inner fronds stand up, the outer ones flare.
export function cabbage(detail, ring) {
  const n = [10, 20, 44][detail];
  const rows = [2, 5, 9][detail];
  for (let i = 0; i < (detail ? 7 : 4); i++) {
    // Keep the outer silhouette and one heart leaf even at a distance.
    const leaf = !detail && i === 3 ? 6 : i;
    const phase = leaf * 2.39996;
    const inner = leaf / 6;
    const reach = 0.447 - 0.332 * inner;
    const height = 0.258 + 0.219 * inner;
    let last;
    for (let j = 0; j < rows; j++) {
      // Concentrate the last few rows at the rolled, pale margin.
      const t = 1 - (1 - j / (rows - 1)) ** 1.62;
      const flare = t * (0.24 + 0.76 * t);
      const curl = t * (1 - 0.68 * inner);
      last = ring(n, last, (v) => {
        const u = cos(v);
        const a = phase + u * (0.64 + 0.58 * t + 0.29 * inner) + 0.22 * t;
        const scallop =
          0.029 * sin(8 * u + phase) +
          0.013 * cos(15 * u - 0.8 * phase) +
          0.006 * sin(24 * u + leaf);
        const fold =
          0.036 * sin(6 * u + 0.81 * t + leaf) + 0.012 * cos(12 * u + phase);
        // A thin oval cross-section joins both surfaces at each side.
        const offset = -sin(v) * (0.00011 + 0.014 * sqrt(1 - t));
        const radius =
          reach * (0.16 + 0.84 * flare) +
          fold * t * (1 - 0.29 * inner) +
          offset * cos(curl);
        const y =
          -0.043 +
          height * t * (1 + 0.54 * curl * (1 - t) - 0.43 * u * u) +
          t * t * (scallop + 0.041 * u * sin(phase)) -
          offset * sin(curl);
        const light = 0.21 + t * t * (0.83 + 0.11 * sin(v) + 2.8 * fold);
        return [radius * cos(a), y, radius * sin(a), light + 1.03 * t ** 39];
      });
    }
  }
}
