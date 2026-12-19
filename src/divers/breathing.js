import * as T from "three";
import { generator } from "../environment/terrain.js";

const cycle = 5.7;
// Each exhalation begins at the regulator. Leave the bubbles in world space
// so turning away or swimming under a plume never drags the trail with you.
export function createBubbles(scene, divers) {
  const random = generator(123),
    perBreath = 278,
    history = 4;
  const particles = divers.flatMap((rig, j) =>
    Array.from({ length: perBreath * history }, (_, i) => ({
      rig,
      player: j === 0,
      side: i % 2 ? -1 : 1,
      born: -100,
      offset: (j === 0 ? 0 : j * 1.38) + Math.floor(i / perBreath) * cycle,
      delay: 2.65 + random() * 1.84,
      angle: random() * 6.283,
      radius: 0.0023 + 0.021 * random() ** 2.6,
      position: new T.Vector3(),
    })),
  );
  const n = particles.length,
    geometry = new T.BufferGeometry();
  const positions = new Float32Array(n * 3),
    sizes = new Float32Array(n);
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  geometry.setAttribute("size", new T.BufferAttribute(sizes, 1));
  const material = new T.ShaderMaterial({
    uniforms: { sight: { value: 18 }, resolution: { value: 900 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float size;
      uniform float sight,resolution;
      varying vec2 distortion;
      varying float alpha;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        float distance=max(.04,-mv.z);
        gl_PointSize=clamp(size*projectionMatrix[1][1]*resolution/distance,1.4,108.);
        float pressure=sin(2131.*size+position.y*7.1);
        distortion=vec2(.14*pressure,.13+.14*pressure+min(.26,size*11.));
        float haze=distance/sight;
        alpha=smoothstep(.07,.28,distance)*exp(-.66*haze-.53*haze*haze);
      }`,
    fragmentShader: `
      varying float alpha;
      varying vec2 distortion;
      void main(){
        vec2 q=(gl_PointCoord*2.-1.)*1.11;
        q.y+=q.x*distortion.x;
        q.y*=1.+distortion.y;
        q.y+=distortion.x*sin(4.*q.x)+.084*cos(3.*q.x);
        float d=length(q),aa=clamp(fwidth(d),.017,.31);
        if(d>1.)discard;
        float edge=smoothstep(.67-aa,.92,d);
        float rim=smoothstep(.57-aa,.73,d)*(1.-edge);
        float glint=1.-smoothstep(.05,.26,length((q-vec2(-.26,-.57))*vec2(.65,1.6)));
        float second=1.-smoothstep(.016,.19,length(q-vec2(.45,.51)));
        float light=(.53-.45*q.y)*edge+glint+second*.68+.12;
        vec3 rgb=mix(vec3(.01,.12,.19),vec3(.85,.97,1.),light);
        gl_FragColor=vec4(rgb,alpha*(.07+.28*rim+.77*edge+glint+second*.53)*(1.-smoothstep(1.-aa,1.,d)));
      }`,
  });
  const cloud = new T.Points(geometry, material);
  cloud.frustumCulled = false;
  cloud.renderOrder = 4;
  cloud.name = "Regulator bubbles";
  scene.add(cloud);
  let previous = 0;
  return (time, current, camera) => {
    const dt = Math.min(0.25, Math.max(0, time - previous));
    previous = time;
    material.uniforms.sight.value = scene.fog?.density
      ? 1 / scene.fog.density
      : 18;
    material.uniforms.resolution.value = scene.userData.viewHeight || 900;
    const rim = 0.34 * Math.tan((camera.fov * Math.PI) / 360);
    let count = 0;
    for (const b of particles) {
      const t = time + b.offset - b.delay,
        period = history * cycle;
      const age = t - period * Math.floor(t / period);
      const p = b.position;
      if (age <= dt + 0.00001 && time - b.born > period - 0.3) {
        const pov =
          (scene.userData.viewDiver
            ? b.rig === scene.userData.viewDiver
            : b.player) && !b.rig.mesh.visible;
        if (!pov && !b.rig.mesh.visible) continue;
        const source = pov ? camera : b.rig.head;
        if (pov) source.updateMatrixWorld();
        p.set(
          b.side *
            (0.061 + 0.041 * random()) *
            (pov ? Math.min(1, camera.aspect * 1.5) : 0.72),
          pov ? -rim - 0.045 : -0.067,
          pov ? -0.34 : -0.183,
        ).applyMatrix4(source.matrixWorld);
        if (p.y > -0.085) continue;
        b.born = time - age;
      }
      const life = time - b.born;
      if (life > period - 0.2 || p.y > -0.04) continue;
      const rise = 0.31 + b.radius * 9 + 0.37 * Math.exp(-life * 1.5);
      const step = Math.min(dt, Math.max(0, life));
      p.y += rise * step;
      const a = life * 5 + b.angle;
      p.x +=
        step *
        (current.x +
          0.21 * Math.cos(a) +
          0.178 * b.side * Math.exp(-life * 0.56));
      p.z += step * (current.z + 0.21 * Math.sin(1.37 * a));
      p.toArray(positions, 3 * count);
      sizes[count++] =
        b.radius *
        (1 + 0.014 * life) *
        (0.96 + 0.11 * Math.sin(2 * a)) *
        Math.min(1, period - 0.2 - life);
    }
    geometry.setDrawRange(0, count);
    geometry.attributes.position.needsUpdate =
      geometry.attributes.size.needsUpdate = true;
    cloud.visible = camera.position.y < 0;
  };
}
// Synthesize low-frequency surf, regulator hiss and damped air pops locally.
export function createSound() {
  const context = new AudioContext();
  const rate = context.sampleRate;
  const buf = context.createBuffer(2, Math.round(rate * cycle * 4), rate);
  const rand = generator(992);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buf.getChannelData(channel);
    let sea = 0,
      broad = 0,
      narrow = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = (i / rate) % cycle;
      const white = rand() * 2 - 1;
      sea += 0.018 * (white - sea);
      broad += 0.29 * (white - broad);
      narrow += 0.089 * (white - narrow);
      const inhale = Math.sin(Math.PI * Math.min(1, t / 2.44)) ** 0.75;
      const out =
        t < 2.65
          ? 0
          : Math.sin(Math.PI * Math.min(1, (t - 2.65) / 1.85)) ** 0.6;
      samples[i] =
        sea * (0.36 + 0.37 * out) +
        0.11 * (broad - narrow) * inhale +
        narrow * 0.21 * out;
    }
    for (let i = 0; i < 360; i++) {
      const start = Math.floor(
        rate * (Math.floor(i / 90) * cycle + 2.65 + 1.6 * rand()),
      );
      const amp = 0.008 + 0.045 * rand(),
        f = 120 + 780 * rand() ** 2;
      for (let j = 0; j < rate * 0.094; j++) {
        const t = j / rate;
        samples[start + j] +=
          amp *
          Math.sin(2 * Math.PI * f * t * (1 + 2.6 * t)) *
          Math.exp(-64 * t);
      }
    }
  }
  // Two slightly detuned four-stroke diesels. A six cylinder engine fires
  // three times per revolution. Keep engine pitch separate from dive speed.
  const breathing = context.createGain(),
    engine = context.createGain();
  breathing.gain.value = engine.gain.value = 0;
  breathing.connect(context.destination);
  engine.connect(context.destination);
  const voices = [];
  for (const ratio of [0.994, 1.006]) {
    const osc = context.createOscillator();
    osc.setPeriodicWave(
      context.createPeriodicWave(
        new Float32Array(14),
        Float32Array.from([
          0, 0.59, 0.32, 0.28, 0.22, 0.16, 0.097, 0.04, 0.058, 0.041, 0.025,
          0.024, 0.018, 0.014,
        ]),
      ),
    );
    osc.connect(engine);
    osc.start();
    voices.push({ osc, ratio });
  }
  const foam = context.createGain();
  foam.gain.value = 0;
  const noise = context.createBuffer(1, rate * 3, rate);
  const data = noise.getChannelData(0);
  let wave = 0;
  for (let i = 0; i < data.length; i++) {
    wave += 0.2 * (rand() * 2 - 1 - wave);
    data[i] = wave * (0.6 + 0.18 * Math.cos((i * 6.28) / rate));
  }
  const seaSource = context.createBufferSource();
  seaSource.buffer = noise;
  seaSource.loop = true;
  seaSource.connect(foam);
  foam.connect(context.destination);
  seaSource.start();
  let source;
  function mix(above, rpm) {
    const now = context.currentTime;
    breathing.gain.setTargetAtTime(above ? 0 : 1, now, 0.059);
    engine.gain.setTargetAtTime(
      rpm > 100 ? 0.048 + (0.058 * rpm) / 3000 : 0,
      now,
      0.1,
    );
    foam.gain.setTargetAtTime(above ? 0.078 + rpm / 15200 : 0, now, 0.16);
    for (const { osc, ratio } of voices)
      osc.frequency.setTargetAtTime(
        Math.max(18, (rpm / 20) * ratio + Math.sin(now * 9) * 0.62),
        now,
        0.08,
      );
  }
  return {
    mix,
    splash() {
      const hit = context.createBufferSource(),
        gain = context.createGain();
      const t = context.currentTime;
      hit.buffer = noise;
      gain.gain.setValueAtTime(0.61, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.95);
      hit.playbackRate.setValueAtTime(1.24, t);
      hit.playbackRate.exponentialRampToValueAtTime(0.22, t + 0.55);
      hit.connect(gain);
      gain.connect(context.destination);
      hit.start(t, 0, 1);
    },
    play(t, above) {
      mix(above, 0);
      if (source) return;
      context.resume();
      source = context.createBufferSource();
      source.buffer = buf;
      source.loop = true;
      source.connect(breathing);
      source.start(0, t % buf.duration);
    },
    pause() {
      if (source) {
        source.stop();
        source.disconnect();
        source = null;
      }
      context.suspend();
    },
  };
}
