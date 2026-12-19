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

// Project the cups across the undeformed dome, fading subpixel detail.
export const domeCups = `
  vec2 projected=coralLocal.xz*inversesqrt(max(.31,.5+coralLocal.y));
  vec2 local=projected*70.+.18*clouds.gb+.12*cups.ar;
  float px=max(length(dFdx(local)),length(dFdy(local)));
  vec2 grid=vec2(1.,1.732051);
  vec2 a=mod(local,grid)-grid*.5;
  vec2 b=mod(local+grid*.5,grid)-grid*.5;
  vec2 cell=dot(a,a)<dot(b,b)?a:b;
  float radius=length(cell);
  float spokes=cos(22.*atan(cell.y,cell.x+.00001))*(1.-smoothstep(.012,.091,px));
  float crest=1.-smoothstep(.028,.239,abs(radius-.182));
  float opening=1.-smoothstep(.03,.109,radius);
  float fineWall=.36+.54*crest-.29*opening+.142*spokes*crest;
  tissueHeight=mix(.51+.103*cups.a,fineWall,1.-smoothstep(.15,.74,px));
`;
