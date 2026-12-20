// The first field selects a movement pattern for the draw. The three
// remaining numbers describe tail excursion, glide attenuation and fin span.
// Distances are fractions of total length in the undeformed model.
const mode = {
  school: 0,
  trevally: 1,
  tuna: 2,
  barracuda: 3,
  remora: 4,
  batfish: 5,
  trigger: 6,
  puffer: 7,
  boxfish: 8,
  wrasse: 9,
  grouper: 10,
  damsel: 11,
  reef: 12,
  eel: 13,
};

export function swimmingProfile(species) {
  // Sharks and the manta use their own deformations.
  if (!species.gait) return [0, 0, 0, 1];
  const [name, tail, glide, span] = species.gait;
  return [mode[name], tail, glide, span];
}

// One shared vertex program. The model points along +X. Section 0 is body
// or rounded tail, 1 is a vertical fin and 2 is a paired appendage.
export const fishSwim = `
  vec3 displacement;
  {
    int kind = int(gait.x);
    bool tunaStroke = kind == ${mode.tuna};
    bool jackStroke = kind == ${mode.trevally};
    bool tall = kind == ${mode.batfish};
    bool trigger = kind == ${mode.trigger};
    bool boxBody = kind == ${mode.boxfish};
    bool opposed = trigger || boxBody || kind == ${mode.puffer};
    // Only inflatable fish carry a fourth per-instance channel.
    float puff = kind == ${mode.puffer} ? effort.w : 0.;
    bool paddle = kind == ${mode.wrasse} || kind == ${mode.reef};
    // Integrated phase correction preserves the stroke through turns,
    // accelerated kicks and changes in the level of detail.
    phase += effort.z;
    // A negative fin demand is station holding at a shelter. Let the
    // pectorals scull while the trunk makes small corrections.
    amplitude *= 1. - .86 * clamp(-effort.x, 0., 1.);
    float kick = clamp(effort.x, 0., 1.);
    float steer = clamp(effort.y, -1., 1.);
    float x = position.x;
    float height = abs(position.y);

    // Fade the lateral wave during a pause. Keep its phase running, so an
    // acceleration can interrupt the glide without resetting the tail.
    float coast = (1.-smoothstep(.718,.924,amplitude)) * (1.-kick);
    float stroke = amplitude * gait.y * (1.-coast*gait.z);
    float sprint = max(gait.y*1.23, boxBody ? .053 : tall ? .076 : .111);
    stroke = mix(stroke,sprint,kick);
    stroke *= 1.-.88*puff;

    // Moving the start of the wave aft keeps the tuna shoulder quiet and
    // the bony boxfish shell rigid. Only its projecting tail can bend.
    float reach = tunaStroke ? .612 : jackStroke ? .765 :
      kind == ${mode.barracuda} ? .722 : kind == ${mode.remora} ? .559 :
      boxBody ? .254 : opposed ? .448 : tall ? .571 :
      paddle ? .715 : kind == ${mode.grouper} ? .841 : .943;
    float u = clamp(1.-(.5+x)/reach,0.,1.);
    float frequency = tunaStroke ? 5.6 : kind == ${mode.damsel} ? 6.68 : 5.27;
    // Pressure loads the caudal web after the peduncle changes direction.
    // A longer lag at the fork keeps the two lobes from moving like a slab.
    float blade=1.-smoothstep(-.49,-.314,x);
    float lag=(tunaStroke ? .19 : opposed ? .48 : .36)+.61*min(height,.19);
    float wave = phase + x * frequency - blade*lag;
    float at=clamp((x+.49)/.176,0.,1.);
    float gradient=frequency+lag*6.*at*(1.-at)/.176;
    float bend = steer * min(.069, .14*reach)*(1.-.84*puff);
    float sweep = stroke*sin(wave) + bend;
    float nod = tunaStroke ? .009*amplitude*sin(phase) : 0.;
    // A short reaction at the shoulder balances the lateral tail impulse.
    // Flexible schooling fish bend well ahead of the caudal peduncle.
    float shoulder = kind==0 ? .014*amplitude*sin(phase+.78) : 0.;
    float sway = u*u*sweep + x*nod + shoulder*x;
    float slope = u*(u*stroke*gradient*cos(wave)-2.*sweep/reach)+nod+shoulder;
    if (kind == ${mode.eel}) {
      // Anguilliform waves run through the trunk. Keep the head firm
      // above the neck, then increase amplitude down to the tail.
      float behind = max(0.,.392-x);
      float excursion = gait.y*mix(.76,1.08,kick)*amplitude;
      float envelope = .083+behind*1.028;
      float undulation = phase + min(x,.392)*8.4;
      sway = excursion*envelope*sin(undulation) + steer*behind*behind*.17;
      slope = x>=.392 ? 0. : excursion*(envelope*8.4*cos(undulation)-1.028*sin(undulation))-steer*behind*.34;
    }
    // Shorten the projected tail and rotate cross sections with the spine.
    // The normal follows the same tangent instead of sliding over the flank.
    displacement = vec3(.78*sway*sway/reach-position.z*slope,0.,sway);
    objectNormal.xz += vec2(-objectNormal.z,objectNormal.x)*slope;

    if(section > 1.5 && x > -.18) {
      // Anchor the paddle inside the body. Pelvic fins and tail keels are
      // much shorter, and stay below this shoulder threshold.
      float span = tall ? .14 : gait.w;
      float tip = smoothstep(.49*span,.99*span,abs(position.z));
      float flank = sign(position.z);
      float rudder = flank * steer;
      float sweepRate = jackStroke ? .68 : tall ? 2. : opposed ? 1.85 :
        paddle ? 1.32 : kind == ${mode.damsel} ? 1.62 : 1.04;
      float angle = phase*sweepRate - tip*(jackStroke ? 2.3 : .82) + .41*rudder;
      float power = jackStroke ? .039 : tall ? .047 : opposed ? .033 :
        paddle ? .054 : kind == ${mode.damsel} ? .039 :
        kind == ${mode.grouper} ? .031 : .016;
      float arm = min(power,span*.34)*tip*(1.-.37*kick)*(1.-.52*puff);
      // The inside fin brakes while the outer fin sweeps farther aft.
      float oar = sin(angle), lift = cos(angle);
      float flare = jackStroke ? lift+.62*coast-.38*kick : oar;
      float extension = arm*(.74*flare+.35*rudder+.15);
      displacement.z += flank*extension;
      displacement.x += arm*(.55*oar-.31+.36*rudder);
      displacement.y += arm*(jackStroke ? .79+.95*oar : lift+.31*oar);
      objectNormal.z -= flank*arm/span*(.62*objectNormal.x*oar+objectNormal.y*lift);
    } else if(section > .5 && section < 1.5) {
      // Vertical fins are separate from the forked tail. The trigger's
      // locking spine sits ahead of the soft dorsal and must stay upright.
      if(opposed && x<.036 && x>-.29){
        float blade = smoothstep(trigger ? .112 : .067,trigger ? .263 : .183,height);
        float ripple = phase*2.2+x*19.-height*3.8;
        float depth = blade*(trigger ? .052 : .036)*(1.-.37*kick);
        displacement.z += depth*sin(ripple);
        objectNormal.xy -= objectNormal.z*depth*cos(ripple)*vec2(19.,-3.8*sign(position.y));
      } else if(tall){
        // Tall Platax use the fourth channel for the median fin height.
        float span = smoothstep(.192,gait.w,height);
        float finWave = phase*1.48+x*7.1-height*4.53;
        float depth = span*(gait.w>.8 ? .159 : .047);
        displacement.z += depth*sin(finWave);
        displacement.x += span*.028*cos(finWave);
        objectNormal.xy -= objectNormal.z*depth*cos(finWave)*vec2(7.1,-4.53*sign(position.y));
      } else if(jackStroke && x>-.26){
        float tip = smoothstep(.129,.233,height);
        displacement.z += tip*.012*sin(phase+x*10.);
        objectNormal.x -= objectNormal.z*tip*.12*cos(phase+x*10.);
      } else if(kind == ${mode.reef} && position.y>.312){
        float trail = position.y-.312;
        float streamer = phase-7.*trail;
        displacement.z += trail*.29*sin(streamer);
        displacement.y += trail*.116*cos(streamer);
        objectNormal.y -= objectNormal.z*.29*(sin(streamer)-7.*trail*cos(streamer));
      }
    } else if(section<.5 && !boxBody && kind!=${mode.eel}){
      // A low-amplitude breathing cycle continues through a glide.
      float breath=.5+.5*sin(3.84*swimTime+beat.y+.12*sin(phase));
      float gill = smoothstep(.18,.255,x)*(1.-smoothstep(.255,.335,x));
      displacement.z += position.z*gill*(jackStroke ? .046 : .029)*breath;
      float chin=(1.-smoothstep(-.046,.0,position.y))*smoothstep(.34,.48,x);
      displacement.y-=.0034*chin*breath;
    }
    if(puff>0.){
      displacement += puff*(puffPosition-position);
      objectNormal = normalize(mix(objectNormal,puffNormal,puff));
    }
  }
`;
