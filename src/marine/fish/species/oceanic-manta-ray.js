import { manta } from "../fish-geometry.js";

export const ray = {
  name: "Oceanic manta ray",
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
