const { cos, sin, sqrt } = Math;

// Massive, regular dome with a mottled skirt. Most fine structure comes
// from the low, thick-walled corallites in the material rather than facets.
export function honeycombDome(detail, ring) {
  const n = [9, 17, 34][detail],
    bands = [4, 8, 15][detail];
  let last;
  for (let j = 0; j < bands; j++) {
    const t = j / bands,
      angle = t * 1.83 - 0.259;
    last = ring(n, last, (a) => {
      const warp = 0.039 * sin(a * 5 + 0.47) + 0.023 * cos(a * 7 + 2.46 * t);
      const radius = 0.543 * cos(angle) * (1 + warp);
      const x = cos(a) * radius,
        z = sin(a) * radius;
      const y =
        0.061 +
        0.489 * sin(angle) +
        0.018 * sin(x * 14 + z * 3) * cos(z * 11 - x * 4);
      return [x, y, z, (0.36 + 0.96 * sqrt(t)) * (1 + warp * 0.94)];
    });
  }
  ring(n, last, () => [0, 0.55, 0, 1.33], true);
}

// Project the shared mipmapped corallite field across the undeformed cap.
// Twelve unevenly spaced cells per repeat give roughly centimetre spacing.
// A smooth warp keeps the implicit texture gradients valid as the diver
// approaches. Never differentiate mod(), nearest-cell IDs or spoke angles.
export const domeCups = `
  // Broad cones with a thick raised rim around each narrow opening. The
  // red channel holds the radial ridges, green the gaps between cups.
  float domePitch=max(length(dFdx(phaseUv)),length(dFdy(phaseUv)))*62.76;
  float domeDetail=1.-smoothstep(.19,.63,domePitch);
  float domeFine=1.-smoothstep(.045,.175,domePitch);
  float domeRim=smoothstep(.49,.70,cups.r);
  float domeMouth=1.-smoothstep(.21,.49,cups.r);
  float domeSkirt=smoothstep(.54,.79,cups.g);
  // Low pigment bands cross groups of cups. Keep them independent of the
  // rim pattern, so the colony has structure even beyond polyp range.
  float domePigment=.48*(clouds.b-.5)+.25*(speck.b-.5)+.27*(clouds.g-.47);
  float domeStain=smoothstep(-.11,.16,domePigment);
  float domeSlope=.24*(cups.g-.48)+.36*(cups.r-.52);
  float domeCrest=.25*domeRim-.41*domeMouth-.162*domeSkirt;
  tissueHeight=.485+.24*domePigment+.17*(speck.g-.47)
    +domeDetail*(domeSlope+domeCrest)+.14*domeFine*(cups.a-.48);
  diffuseColor.rgb*=mix(vec3(.87,.93,.92),vec3(1.10,1.05,.98),domeStain);
  diffuseColor.rgb*=.94+domeDetail*(.25*domeRim-.58*domeMouth-.27*domeSkirt);
  clouds=mix(vec4(.5),clouds,.44);
  fleck*=.61;
`;
