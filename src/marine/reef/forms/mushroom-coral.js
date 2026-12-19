const { cos, sin } = Math;

// A single mushroom polyp. The outside edge folds under, the central
// depression is an elongated mouth, and septa radiate from the oral disc.
export function mushroom(detail, ring) {
  const n = [12, 32, 128][detail];
  let last;
  function layer(r, h, shade, ridge = 0, oval = 1) {
    last = ring(n, last, (a) => {
      const ripple = 1 + 0.021 * sin(a * 5) + 0.019 * cos(a * 7);
      const crest = detail === 2 ? ridge * (0.5 + 0.5 * cos(32 * a)) : 0;
      const x = r * ripple * cos(a),
        z = r * ripple * sin(a) * oval;
      const lip = (0.007 * sin(3 * a + 0.56) * r) / 0.124;
      return [x, h + lip + 0.003 * crest, z, shade + 0.32 * crest];
    });
  }
  layer(0.037, -0.018, 0.23);
  layer(0.122, 0.018, 0.54);
  layer(0.125, 0.028, 1.31, 0.62);
  if (detail) layer(0.108, 0.039, 0.83, 1);
  layer(0.064, 0.052, 0.97, 1);
  if (detail) layer(0.037, 0.061, 1.09, 0.82, 0.85);
  layer(0.025, 0.055, 1.19, 0.18, 0.46);
  if (detail) layer(0.021, 0.049, 0.49, 0, 0.33);
  ring(n, last, () => [0, 0.041, 0, 0.15], true);
}

// Filter the septa by their projected footprint at a distance.
export const radialSepta = `
  vec2 disc=coralLocal.xz;
  float radius=length(disc);
  float px=max(length(dFdx(disc)),length(dFdy(disc)));
  float detail=1.-smoothstep(.001,.006,px);
  float theta=atan(disc.y,disc.x+.00001);
  float primary=cos(32.*theta+.24*sin(21.*theta+radius*54.));
  float crown=pow(max(primary,0.),2.);
  float inner=smoothstep(.022,.029,length(disc*vec2(1.,2.17)));
  float small=pow(max(0.,cos(64.*theta+.24*sin(42.*theta+radius*59.))),3.);
  float teeth=.74+.26*sin(831.*radius+.84*primary);
  float ridge=crown*.63+small*.49*smoothstep(.051,.09,radius);
  tissueHeight=mix(.48+.16*fine.a,.27+teeth*ridge,inner*detail);
  diffuseColor.rgb*=mix(vec3(.45,.29,.24),vec3(1.08,.99,.95),inner);
`;
