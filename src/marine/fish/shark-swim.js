// Build a fixed-length spine in body units. Each interval stores a frame,
// not a translation of a rigid flank. Local +X points toward the snout.
// Horizontal travel per unit of lower jaw drop. Shared by the pose
// normals baked at load time and the vertex shader used in a dive.
export const jawSetback = 0.23;
const segments = 40;
const { sin, cos, abs, max, min, PI } = Math;
const smooth = (x) => {
  const t = max(0, min(1, x));
  return t * t * (3 - 2 * t);
};

export function createSharkSpine(profile) {
  const bones = new Float32Array(4 * (segments + 1));
  const controls = new Float32Array(4);
  const feeding = profile.feeding ? { value: 0 } : null;
  let last, cycles, power, bend;
  function update(t, seed, length, speed, slope, turn) {
    if (feeding) feeding.value = profile.feeding(t, seed);
    const dt = t - last;
    const reset = !(dt >= 0 && dt < 0.6);
    const climbing = max(-1, min(1, slope * 4));
    const load = max(0, min(1, (speed - profile.idle) / profile.range));
    const hz =
      profile.hz *
      (profile.size / length) ** 0.31 *
      (0.85 + 0.23 * load + 0.12 * max(0, climbing) + 0.075 * abs(turn));
    // Coasting on a descent damps the travelling wave. A low residual
    // flex keeps the trailing edge streaming in the oncoming water.
    const coast = smooth(-climbing) * (0.6 + 0.4 * sin(t * 0.43 + seed));
    const thrust = (0.77 + 0.29 * load + 0.12 * abs(turn)) * (1 - 0.83 * coast);
    if (reset) {
      cycles = t * profile.hz * (profile.size / length) ** 0.31;
      power = thrust;
      bend = turn;
    } else {
      cycles += dt * hz * (1 - 0.54 * coast);
      power += (thrust - power) * (1 - Math.exp(-dt * 2.8));
      bend += (turn - bend) * (1 - Math.exp(-dt * 2.1));
    }
    last = t;
    const phase =
      cycles * 2 * PI +
      seed +
      0.23 * sin(0.69 * t + seed) +
      0.11 * sin(0.28 * t);
    controls[0] = phase;
    controls[1] = bend;
    controls[2] = climbing;
    controls[3] = power;
    // Integrate from the head backwards. The snout works against the tail,
    // and the pressure-loaded caudal blade rotates after the peduncle.
    let x = 0.5,
      z = 0,
      centreX = 0,
      centreZ = 0;
    for (let i = 0; i <= segments; ++i) {
      const u = i / segments;
      const travel = max(0, (u - profile.shoulder) / (1 - profile.shoulder));
      const lever = smooth(travel);
      const wave = phase - u * profile.wave;
      const drive = profile.flex * lever * sin(wave + 0.065 * sin(2 * wave));
      const blade = profile.blade * smooth((u - 0.847) / 0.12);
      const counter = profile.head * (1 - smooth(u / 0.55)) * sin(phase + 0.54);
      const angle =
        (counter + drive - blade * cos(wave)) * power +
        bend * (0.49 - u) * profile.turn;
      const c = cos(angle),
        s = sin(angle);
      const k = 4 * i;
      if (i) {
        // Half-angle at the joint preserves intervertebral distance.
        const dx = c + bones[k - 2],
          dz = s + bones[k - 1];
        const scale = 1 / (segments * Math.sqrt(dx * dx + dz * dz));
        x -= dx * scale;
        z -= dz * scale;
      }
      bones[k] = x;
      bones[k + 1] = z;
      bones[k + 2] = c;
      bones[k + 3] = s;
      if (i === segments / 2) {
        centreX = x;
        centreZ = z;
      }
    }
    for (let i = 0; i < bones.length; i += 4) {
      bones[i] -= centreX;
      bones[i + 1] -= centreZ;
    }
  }
  function sample(x, out) {
    const at = max(0, min(1, 0.5 - x)) * segments;
    const i = min(segments - 1, Math.floor(at)),
      t = at - i;
    for (let j = 0; j < 4; ++j) {
      const k = 4 * i + j;
      out[j] = bones[k] + t * (bones[k + 4] - bones[k]);
    }
    return out;
  }
  return { bones, controls, feeding, update, sample };
}

export const sharkUniforms = `
uniform vec4 spine[${segments + 1}];
uniform vec4 stroke;
`;
export const sharkSwim = `
  float atBone = clamp(.5-position.x,0.,1.)*${segments}.;
  int joint = min(int(atBone),${segments - 1});
  vec4 frame = mix(spine[joint],spine[joint+1],atBone-float(joint));
  vec2 forwardAxis=normalize(frame.zw);
  vec2 lateralAxis=vec2(-forwardAxis.y,forwardAxis.x);
  vec3 point=position;
  float side=sign(point.z);
  // The hammerhead's broad sensory blade also spans the Z axis.
  // Only the paired fins behind the gills should flex under load.
  if(section>1.5 && point.x<.33){
    // Paired foils change incidence in a turn. Root vertices are fixed
    // and the outer portion bends under pressure with a short phase lag.
    float span=max(0.,abs(point.z)-finRoot);
    float tip=clamp(span/finLength,0.,1.);
    float incidence=.11*sin(stroke.x-1.82*tip)+.18*stroke.z
                    +side*.32*stroke.y+.053*sin(.78*swimTime+side);
    float theta=incidence*tip*side;
    mat2 foil=mat2(cos(theta),sin(theta),-sin(theta),cos(theta));
    vec2 hinge=vec2(side*finRoot,-.041);
    point.zy=hinge+foil*(point.zy-hinge);
    objectNormal.zy=foil*objectNormal.zy;
  }else if(section<.5){
    float breath=.5+.5*sin(swimTime*2.42-13.*point.x+beat.y);
    float gill=smoothstep(.20,.24,point.x)*(1.-smoothstep(.32,.36,point.x));
    #ifdef FILTER_FEEDER
      point.y+=jawPose.x*feeding;
      objectNormal=normalize(mix(objectNormal,jawPose.yzw,feeding));
      point.z*=1.+gill*(.024*breath+.061*feeding);
    #else
      point.z*=1.+gill*.038*breath;
      point.y-=.004*breath*smoothstep(.39,.49,point.x)*(1.-smoothstep(-.02,.003,point.y));
    #endif
  }
  // Sweep the same frame through the body, tail and dorsal fin. Keep
  // the skin markings in rest coordinates while turning the highlights.
  point.xz=frame.xy+lateralAxis*point.z;
  #ifdef FILTER_FEEDER
    point.xz+=forwardAxis*(${jawSetback}*min(0.,jawPose.x)*feeding);
  #endif
  objectNormal.xz=mat2(forwardAxis,lateralAxis)*objectNormal.xz;
  vec3 displacement=point-position;
`;
