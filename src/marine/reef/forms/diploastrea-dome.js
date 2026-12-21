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
  // Aim for roughly one centimetre between centres at the crown.
  // Warp entire rows, leaving individual cups closely spaced.
  vec2 local=capPoint*(96.*clamp(colonyScale,.24,4.));
  local+=.68*sin(.23*local.yx+.118*local+colonySeed*6.28);
  local+=.144*sin(local.yx*.81+.08*local)+.09*clouds.gb;
  float px=max(length(dFdx(local)),length(dFdy(local)));
  vec2 grid=vec2(1.,1.732051);
  vec2 a=mod(local,grid)-grid*.5;
  vec2 b=mod(local+grid*.5,grid)-grid*.5;
  vec2 cell=dot(a,a)<dot(b,b)?a:b;
  // Individual openings lean off centre. Taper the offset before the
  // cell boundary to keep a continuous skirt between adjacent cones.
  vec2 centre=local-cell;
  vec2 offset=fract(mat2(.757,.319,.291,.861)*centre+colonySeed)-.5;
  float skirt=1.-smoothstep(.15,.48,length(cell));
  cell+=.18*offset*skirt;
  float radius=length(cell*(1.+.23*offset.yx*skirt));
  float angle=atan(cell.y,cell.x+.00001);
  float spokes=cos(22.*angle+.4*radius+6.28*offset.x);
  float crest=1.-smoothstep(.026,.259,abs(radius-.218-.031*offset.y));
  float opening=1.-smoothstep(.034,.143+.033*offset.x,radius);
  // The septa are thick near the rim, tapering towards the centre.
  float ridges=smoothstep(.68-3.1*radius,.97,spokes)*crest;
  ridges*=1.-smoothstep(.018,.085,px);
  float resolve=1.-smoothstep(.12,.56,px);
  float fineWall=.32+(.56+.12*offset.y)*crest-.32*opening+.31*ridges;
  tissueHeight=mix(.51+.103*cups.a,fineWall,resolve);
  diffuseColor.rgb*=1.+resolve*((.32+.18*offset.x)*crest+.44*ridges-.68*opening-.15);
  // This species has even, closely packed walls. Keep the coarse
  // pigment subdued so the growth pattern remains legible.
  clouds=mix(vec4(.5),clouds,.41);
  fleck*=.55;
`;
