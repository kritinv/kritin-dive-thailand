const { cos, exp, sin, sqrt } = Math;

// The broad, continuous dome and small, low cups follow the Diploastrea
// reference in docs/reef.md. Keep the unevenness of the underlying mound
// shallow. Individual corallites are still resolved by the material.
export function growDome(detail, ring, profile, base) {
  const { radius, height, aspect, ridges, relief } = profile;
  // Each finer mesh inserts samples between the same meridians and
  // parallels. Even the pole samples the same growth field as its skirt.
  const n = 12 << detail,
    bands = 6 << detail;
  let last;
  for (let j = 0; j <= bands; j++) {
    const t = j / bands,
      angle = (Math.PI / 2 + 0.27) * t - 0.27;
    const side = j === bands ? 0 : cos(angle);
    const up = sin(angle);
    last = ring(
      n,
      last,
      (a) => {
        const x = cos(a) * side,
          z = sin(a) * side;
        // The shoulders run into one another below the crown. Vary their
        // width with height and fade them continuously at the centre.
        const shoulder =
          side *
          side *
          (0.039 * sin(3 * a + 1.63 * up) + 0.021 * cos(5 * a - up));
        const u = radius * x,
          v = radius * z;
        const bend = sin(7.8 * v + 1.83 * up) + 0.47 * sin(6.5 * u - 2.4 * up);
        const flow =
          sin(0.52 * ridges * u + 1.14 * bend) +
          0.66 * cos(8.68 * v - 2.7 * u + 2.91 * up);
        const hollow = exp(-5.7 * flow * flow);
        const roll =
          sin(13.1 * u - 5.1 * v + 2.68 * up) * cos(11.2 * v + 0.48 * bend);
        const growth = Math.min(1, 3.4 * t);
        const lift =
          relief * growth * (1.64 * roll + 0.92 * flow - 1.81 * hollow);
        const r = radius * (1 + shoulder) + lift;
        const light =
          (0.36 + 0.96 * sqrt(t)) *
          (1 + shoulder + growth * (0.079 * roll - 0.176 * hollow));
        return [
          x * r,
          base + up * (height + lift) + growth * (0.016 * x - 0.009 * z),
          z * r * aspect,
          light,
        ];
      },
      j === bands,
    );
  }
}

export function honeycombDome(detail, ring) {
  growDome(
    detail,
    ring,
    {
      radius: 0.543,
      height: 0.489,
      aspect: 1,
      ridges: 16,
      relief: 0.009,
    },
    0.061,
  );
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
