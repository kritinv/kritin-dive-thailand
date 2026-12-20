// Diagnostic profiles and reference photographs
// https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/grey-reef-shark/
// https://australian.museum/learn/animals/fishes/bull-shark-carcharhinus-leucas-valenciennes-1839/
// https://australian.museum/learn/animals/fishes/whitetip-reef-shark-triaenodon-obesus-ruppell-1837/
// Estimated stations in total lengths. Both tail lobes meet at the
// peduncle. The free rear tip and subterminal notch break up the contour.
export function reefShark(id) {
  const bull = id === "Carcharhinus leucas",
    white = id === "Triaenodon obesus";
  const girth = bull ? 1.27 : white ? 0.85 : 1;
  const top = white ? 0.133 : bull ? 0.196 : 0.168;
  const sweep = white ? -0.061 : bull ? 0.024 : 0;
  const span = bull ? 0.204 : white ? 0.166 : 0.185;
  function build(loft, paired) {
    const trunk = [
      [-0.311, 0.016, -0.014, 0.01],
      [-0.298, 0.019, -0.015, 0.012],
      [-0.272, 0.017, -0.014, 0.012],
      [-0.248, 0.019, -0.016, 0.013],
      [-0.211, 0.024, -0.019, 0.016],
      [-0.143, 0.029, -0.025, 0.021],
      [-0.08, 0.04, -0.034, 0.029],
      [0.013, 0.053, -0.048, 0.039],
      [0.091, 0.065, -0.06, 0.05],
      [0.166, 0.073, -0.068, 0.062],
      [0.224, 0.075, -0.069, 0.066],
      [0.262, 0.072, -0.066, 0.065],
      [0.293, 0.067, -0.061, 0.065],
      [0.323, 0.06, -0.055, 0.063],
      [0.35, 0.052, -0.049, 0.061],
      [0.385, 0.043, -0.044, 0.057],
    ].map(([x, t, b, w]) => {
      const g = 1 + (girth - 1) * Math.max(0, Math.min(1, (x + 0.26) * 3.2));
      return [x, t * g, b * g, w * g];
    });
    const muzzle = bull
      ? [
          [0.419, 0.043, -0.046, 0.066],
          [0.445, 0.028, -0.037, 0.058],
          [0.47, 0.014, -0.025, 0.048],
          [0.488, 0.003, -0.018, 0.033],
          [0.498, -0.004, -0.012, 0.016],
          [0.5, -0.007, -0.009, 0.003],
        ]
      : white
        ? [
            [0.415, 0.03, -0.034, 0.05],
            [0.447, 0.018, -0.026, 0.047],
            [0.473, 0.009, -0.021, 0.043],
            [0.49, 0.001, -0.016, 0.032],
            [0.498, -0.004, -0.013, 0.018],
            [0.5, -0.007, -0.009, 0.003],
          ]
        : [
            [0.416, 0.031, -0.035, 0.051],
            [0.437, 0.021, -0.028, 0.045],
            [0.46, 0.012, -0.021, 0.035],
            [0.48, 0.004, -0.015, 0.025],
            [0.495, -0.002, -0.011, 0.012],
            [0.5, -0.005, -0.008, 0.002],
          ];
    loft([...trunk, ...muzzle], "x", 24);
    loft(
      [
        [-0.106, -0.395, -0.397, 0.0006],
        [-0.101, -0.386, -0.398, 0.0017],
        [-0.08, -0.355, -0.392, 0.003],
        [-0.046, -0.319, -0.372, 0.005],
        [-0.018, -0.288, -0.351, 0.009],
        [0.003, -0.268, -0.367, 0.013],
        [0.021, -0.285, -0.394, 0.009],
        [0.045, -0.31, -0.423, 0.008],
        [0.068, -0.343, -0.446, 0.007],
        [0.094, -0.378, -0.459, 0.005],
        [0.112, -0.411, -0.466, 0.004],
        [0.12, -0.429, -0.463, 0.0035],
        [0.127, -0.442, -0.482, 0.003],
        [0.141, -0.469, -0.493, 0.002],
        [0.149, -0.493, -0.5, 0.0007],
      ],
      "y",
      14,
    );
    // The first dorsal sits farther aft in Triaenodon. The bull shark
    // carries its taller triangular fin on a deeper shoulder.
    const h = 0.06 * girth;
    loft(
      [
        [h * 0.7, 0.186, -0.028, 0.017],
        [h, 0.171, -0.016, 0.016],
        [h + 0.023, 0.144, 0.016, 0.013],
        [top * 0.73, 0.11, 0.032, 0.01],
        [top * 0.89, 0.076, 0.034, 0.006],
        [top * 0.97, 0.054, 0.028, 0.003],
        [top, 0.033, 0.026, 0.0006],
      ].map(([y, a, b, w]) => [y, a + sweep, b + sweep, w]),
      "y",
      14,
    );
    const aft = white ? 0.084 : bull ? 0.078 : 0.058;
    loft(
      [
        [0.016, -0.126, -0.231, 0.006],
        [0.03, -0.144, -0.214, 0.008],
        [aft * 0.77, -0.163, -0.195, 0.004],
        [aft, -0.195, -0.199, 0.001],
      ],
      "y",
      10,
    );
    loft(
      [
        [-0.056, -0.193, -0.195, 0.001],
        [-0.043, -0.175, -0.192, 0.004],
        [-0.029, -0.154, -0.205, 0.007],
        [-0.011, -0.14, -0.218, 0.009],
      ],
      "y",
      10,
    );
    // Paired pectorals have a convex leading edge and a concave trailing
    // edge. The blade is swept backwards, with a distinct free rear tip.
    paired(
      [
        [0.024, 0.273, 0.091, 0.015, -0.036],
        [0.051, 0.27, 0.108, 0.016, -0.044],
        [0.077, 0.243, 0.137, 0.012, -0.049],
        [0.106, 0.21, 0.127, 0.009, -0.059],
        [0.142, 0.15, 0.09, 0.006, -0.072],
        [0.174, 0.084, 0.055, 0.004, -0.081],
        [0.188, 0.045, 0.026, 0.002, -0.084],
        [0.19, 0.028, 0.025, 0.0005, -0.085],
      ].map(([z, a, b, w, y]) => [(z * span) / 0.19, a, b, w, y * girth]),
      12,
    );
    paired(
      [
        [0.008, 0.026, -0.078, 0.01, -0.044],
        [0.029, 0.008, -0.074, 0.008, -0.049],
        [0.056, -0.022, -0.065, 0.004, -0.055],
        [0.072, -0.064, -0.067, 0.0006, -0.056],
      ],
      10,
    );
  }
  const gray = bull
    ? "vec3(.41,.429,.436)"
    : white
      ? "vec3(.454,.446,.422)"
      : "vec3(.348,.398,.424)";
  const paint = `
    vec3 back=${gray};
    float underside=y+.026-.022*x-.005*sin(18.*x);
    color=mix(vec3(.882,.877,.809),back,smoothstep(-.024,.014,underside));
    color*=1.-.20*smoothstep(.008,.082,y);
    if(skinSection<.5){
      // Five oblique gill slits with a lighter trailing lip. Stop the
      // markings at the throat so they never wrap around the belly.
      float arc=(x-.261+.112*y+2.8*y*y)/.013;
      float edge=fract(arc+.5)-.5;
      float slit=(1.-smoothstep(.016,.027,abs(y+.008)))*smoothstep(.027,.047,z);
      if(arc>-.48 && arc<4.5){
        color*=1.+slit*(.26*spot(.113,abs(edge-.184))-.76*spot(.109,abs(edge)));
      }
      if(x>.35 && y<.035){
        float jaw=abs(x-.44+27.*z*z);
        float mask=1.-smoothstep(.042,.051,z);
        if(y<-.015)color*=1.-.84*mask*spot(.0028,jaw);
        color*=1.-.83*spot(.003,length(vec2(x-.464,(z-.026)*.57))+max(0.,y+.01));
        vec2 irisPoint=(p.xy-vec2(${bull ? ".419,.006" : white ? ".419,.002" : ".401,.005"}))/${bull ? ".0064" : white ? ".0096" : ".0082"};
        irisPoint.y*=1.19;
        if(z>.035)color=eye(color,irisPoint);
      }
      ${white ? "color*=1.-.21*freckles(p.xy*18.,.073);" : ""}
    }else{
      color=mix(back*.71,back*1.04,smoothstep(.003,.047,abs(y)));
      if(skinSection>1.5)color=mix(color,ivory,.61*(1.-smoothstep(-.006,.003,y+.48*z+.011)));
      ${
        white
          ? "if((skinSection<1.5 && x>-.11 && y>.113)||(x<-.4 && y>.119))color=ivory;"
          : bull
            ? ""
            : `
        if(x<-.32){
          float rim=-.359-.99*max(0.,y)-.38*max(0.,-y);
          color=mix(color,ink,.91*(1.-smoothstep(-.023,.008,x-rim)));
        }
        if(skinSection>1.5)color=mix(color,ink,.56*smoothstep(.147,.184,z));
        `
      }
    }
    color+=.031*mottling(p.xy*97.)+.026*mottling(p.xz*33.);
  `;
  return {
    build,
    paint,
    spine: {
      hz: bull ? 0.58 : white ? 0.77 : 0.68,
      shoulder: bull ? 0.31 : 0.26,
      head: 0.05,
      wave: white ? 7.57 : 6.31,
      flex: bull ? 0.46 : white ? 0.65 : 0.55,
      blade: 0.21,
      turn: bull ? 0.76 : 0.93,
      finRoot: 0.046,
      finLength: span - 0.046,
    },
  };
}
