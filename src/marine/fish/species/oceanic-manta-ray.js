import { manta } from "../fish-geometry.js";

// Disc width is one unit. The head faces +X, with both fins lofted along Z.
// Fish et al. (2016), figures 6–8 and 17. See docs/manta-motion.md.
export const mantaSwim = `
  vec3 displacement;
  {
    // Quicker downstroke. On slower beats the ray hangs at the upper turn.
    float glide = smoothstep(.42,.98,-cos(burst));
    float stroke = phase-.22*sin(phase)-.88*glide*sin(phase-2.48);
    float power = .98+.15*(amplitude-.85)-.082*glide;
    vec3 p = position;
    float reach = abs(p.z)-.11;
    if (reach>0.) {
      float side = sign(p.z);
      float u = reach/.39;
      // Integrate the unit tangent along the wing. Three Gauss nodes keep
      // the arc length as the tips fold inward. The fourth sample provides
      // the local frame for the chord and the normal.
      vec4 r = u*vec4(.1127016654,.5,.8872983346,1.);
      vec4 lag = r*(.52+1.03*r*r);
      vec4 wave = stroke-lag;
      vec4 flex = r*(3.-r*(3.-r));
      vec4 bend = .154+power*sin(wave);
      vec4 angle = flex*bend;
      vec4 sn = sin(angle), cs = cos(angle);
      const vec3 weights = vec3(5.,8.,5.)/18.;
      vec2 arc = reach*vec2(dot(sn.xyz,weights),dot(cs.xyz,weights));

      // The leading edge changes direction before the trailing edge.
      // Twist each chord about its swept centre, with a small forward
      // excursion just after the upper reversal.
      float rail = .007-u*u*(.075+.081*u);
      float twistPhase = stroke-.62*lag.w;
      float swing = power*u*u*cos(twistPhase);
      float twist = .96*swing;
      float s = sin(twist), c = cos(twist);
      mat2 turn = mat2(c,s,-s,c);
      vec2 chord = turn*vec2(p.x-rail,p.y);
      p.x = rail+chord.x-.022*swing;
      p.y = arc.x+cs.w*chord.y;
      p.z = side*(.11+arc.y-sn.w*chord.y);

      // Account for the changing twist, sweep and curvature between
      // adjacent chords as well as the rotation of each cross section.
      float lagRate = .52+3.09*u*u;
      float railRate = -u*(.15+.243*u)/.39;
      float swingRate = power*u*(2.*cos(twistPhase)
                          +.62*u*lagRate*sin(twistPhase))/.39;
      float bendRate = (3.*(1.-u)*(1.-u)*bend.w
                        -flex.w*power*lagRate*cos(wave.w))/.39;
      vec2 shear = vec2(railRate*(1.-c)-.022*swingRate,-railRate*s)
                   +.96*swingRate*vec2(-chord.y,chord.x);
      vec2 n = turn*objectNormal.xy;
      float along = (side*objectNormal.z-dot(n,shear))
                    /max(.3,1.-bendRate*chord.y);
      objectNormal = vec3(n.x,cs.w*n.y+sn.w*along,
                          side*(cs.w*along-sn.w*n.y));
    }

    // The whip trails the disc passively. Start beyond the dorsal fin.
    float trail = max(0.,-p.x-.219);
    vec2 wake = vec2(stroke-5.1*trail,.64*pace+beat.y-4.6*trail);
    vec2 weight = vec2(.088,.103)*trail;
    p.yz += weight*trail*sin(wake);
    objectNormal.x += dot(objectNormal.yz,weight*(2.*sin(wake)
                       -trail*vec2(5.1,4.6)*cos(wake)));

    // Apply the same small pitch and heave to the head, eyes and disc.
    float pitch = -.046*power*cos(stroke-.48);
    mat2 nod = mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch));
    p.xy = nod*p.xy;
    p.y -= .011*power*sin(stroke-.53);
    objectNormal.xy = nod*objectNormal.xy;
    displacement = p-position;
  }
`;

export const ray = {
  name: "Oceanic manta ray",
  scientificName: "Mobula birostris",
  build: manta,
  period: 3.23,
  pattern: `
    vec3 color = vec3(.08,.14,.18) + .04*cos(z*35.+x*16.);
    float shoulder = length(vec2((x-.085)*9., (z-.131+x*.46)*18.));
    color = mix(color, vec3(.93,.964,.91), (1.-smoothstep(.71,1.09,shoulder))*(1.-smoothstep(.109,.124,x)));
    if(y<0. && x>-.184 && x<.22) {
      vec3 belly=vec3(.94,.954,.9);
      float gill=(x-.067+3.*(z-.072)*(z-.072))/.026;
      if(gill>-.5 && gill<4.5 && z>.028 && z<.116) belly*=1.-.82*spot(.104,abs(fract(gill+.5)-.5));
      if(x<.04 && z<.105) {
        vec2 uv=vec2(x,z)*31.;
        float seed=hashSpot(floor(uv));
        belly*=1.-.83*spot(.16*seed,length(fract(uv)-.5))*step(.49,seed);
      }
      color = mix(color,belly,(1.-smoothstep(-.018,-.001,y-z*.016))*
        (1.-smoothstep(.154,.22,x))*smoothstep(-.184,-.12,x));
    }
    color+=.085*mottling(vec2(x,z)*148.);
    if (x>.217 && z<.079) color*=1.-.9*spot(.019,abs(y+.01)+z*z*2.);
    if (z>.105) color=eye(color,(p.xy-vec2(.207,.011))/.009);
  `,
};
