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
        // Newly emitted bubbles stop while the mouthpiece is out. Leave
        // existing plumes and the guide's breathing on their own clocks.
        if (b.rig.regulatorOut) continue;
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

// The regulator is right at the listener's mouth. Preserve a strong centre
// image and add stereo width only to the exhaust ports and short reflections.
const rate = 24000;
const tau = 2 * Math.PI;
const ramp = (x) => Math.max(0, Math.min(1, x));

// Constant-peak bandpass. Each resonating cavity has its own filter history.
function band(hz, q) {
  const angle = (tau * hz) / rate,
    alpha = Math.sin(angle) / (2 * q);
  const b = alpha / (1 + alpha),
    a = (2 * Math.cos(angle)) / (1 + alpha),
    c = (alpha - 1) / (1 + alpha);
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  return (x) => {
    const y = b * (x - x2) + a * y1 + c * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
}

// An impulse exciting a damped oscillator. Use a recurrence rather than
// evaluating sin and exp for every sample of every bubble.
function ring(left, right, time, hz, decay, level, pan = 0) {
  const start = Math.round(time * rate),
    end = start + Math.ceil(6 * decay * rate);
  const d = Math.exp(-1 / (decay * rate)),
    angle = (tau * hz) / rate,
    a = 2 * d * Math.cos(angle);
  let prev = 0,
    y = level * Math.sin(angle);
  for (let i = start; i < end; i++) {
    left[i] += y * (1 - pan);
    right[i] += y * (1 + pan);
    const next = a * y - d * d * prev;
    prev = y;
    y = next;
  }
}

function exhaust(left, right, start, rand) {
  // Bursts of large bubbles break into smaller, higher-pitched streams.
  // Approximate near-surface Minnaert resonance, radius in millimetres.
  for (let t = 0; t < 2.14; t += 0.022 + 0.083 * rand()) {
    const surge = (0.52 + rand() * 0.65) * ramp((2.2 - t) / 0.73);
    const port = rand() < 0.5 ? -0.31 : 0.31;
    const count = 12 + Math.floor(rand() * 24);
    for (let j = 0; j < count; j++) {
      const radius = j < 4 ? 10 + rand() * 17 : 1.05 + rand() ** 2 * 10;
      const hz = 3260 / radius;
      const delay = rand() ** 2 * 0.12 + (j < 4 ? 0 : 0.026);
      const decay = Math.min(0.019, (1.3 + rand() * 2.4) / hz);
      const volume = surge * (0.045 + 0.31 * rand()) * (j < 4 ? 1 : 0.88);
      ring(
        left,
        right,
        start + t + delay,
        hz,
        decay,
        volume,
        port + 0.16 * (rand() - 0.5),
      );
    }
  }
}

// Render once when sound is enabled, independent of the device sample rate.
// Airflow and valve timings vary, but the visible exhaust always starts at
// 2.65 s on the same clock as createBubbles().
export function renderRegulator() {
  const rand = generator(40989),
    period = rate * cycle;
  const left = new Float32Array(period * 7),
    right = new Float32Array(left.length);
  for (let offset = 0; offset < left.length; offset += period) {
    const base = offset / rate,
      open = 0.045 + 0.1 * rand(),
      close = 2.15 + 0.32 * rand();
    const throat = band(295 + rand() * 115, 1.24),
      jet = band(1250 + rand() * 520, 1.55);
    const hiss = band(3400 + rand() * 730, 2.25),
      diaphragm = band(150 + rand() * 30, 3.3);
    const churn = band(145, 0.9),
      spray = band(665, 1.1);
    const strength = 0.94 + 0.14 * rand();
    let flutter = 0,
      flutterSlow = 0;
    for (let i = 0; i < period; i++) {
      const t = i / rate,
        air = rand() * 2 - 1;
      flutter += 0.01 * (rand() - 0.5 - flutter);
      flutterSlow += 0.001 * (rand() - 0.5 - flutterSlow);
      // Initial valve crack, then a sustained draw as the diaphragm opens.
      const demand = ramp((t - open) / 0.135) * ramp((close - t) / 0.59);
      const draw = ramp((t - open - 0.21) / 0.58);
      const release = ramp((t - open - 0.19) / 1.5);
      const flow =
        demand *
        strength *
        (0.83 + 0.53 * draw - 0.47 * release + 4 * flutter + 11 * flutterSlow);
      const intake =
        flow *
        (1.03 * throat(air) +
          (0.55 - 0.21 * draw) * jet(air) +
          0.32 * hiss(air) * (1 - release * 0.7) +
          (1.4 + 0.85 * draw - 0.58 * release) * diaphragm(air));
      const out = ramp((t - 2.65) / 0.12) * ramp((4.7 - t) / 0.56);
      const wet =
        out *
        (1 + 4 * flutter + 14 * flutterSlow) *
        (0.79 * churn(air) + 0.14 * spray(air));
      left[offset + i] = right[offset + i] = intake + wet;
    }
    for (const [t, gain] of [
      [open, 1],
      [close - 0.063, 0.33],
      [2.65, 0.73],
      [4.44 + 0.15 * rand(), 0.32],
    ]) {
      ring(left, right, base + t, 173 + rand() * 36, 0.016, 0.27 * gain);
      ring(left, right, base + t, 2090 + rand() * 880, 0.0016, 0.31 * gain);
      ring(
        left,
        right,
        base + t + 0.006 + rand() * 0.017,
        720 + rand() * 650,
        0.003,
        0.12 * gain,
      );
    }
    exhaust(left, right, base + 2.65, rand);
  }
  // Short asymmetric paths through the mask and hood. Roll off the brittle
  // upper end, then round peaks before summing with the environment.
  for (const [samples, delay] of [
    [left, 105],
    [right, 161],
  ]) {
    let lp = 0;
    for (let i = 0; i < samples.length; i++) {
      const x =
        samples[i] +
        0.14 * (samples[i - delay] || 0) +
        0.08 * (samples[i - delay * 3] || 0);
      lp += 0.62 * (x - lp);
      samples[i] = 0.7 * Math.tanh(lp * 1.24);
    }
  }
  return { left, right, rate };
}

export function createSound() {
  const context = new AudioContext();
  const { left, right } = renderRegulator();
  const buf = context.createBuffer(2, left.length, rate);
  buf.getChannelData(0).set(left);
  buf.getChannelData(1).set(right);
  const master = context.createWaveShaper();
  // Unity for ordinary samples, a smooth ceiling for overlapping splashes.
  master.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const x = i / 2048 - 1;
    return Math.abs(x) < 0.72
      ? x
      : Math.sign(x) * (0.72 + 0.2 * Math.tanh((Math.abs(x) - 0.72) / 0.2));
  });
  master.connect(context.destination);
  const channel = () => {
    const node = context.createGain();
    node.gain.value = 0;
    node.connect(master);
    return node;
  };
  const foam = channel(),
    sea = channel(),
    engine = channel();
  const noise = context.createBuffer(2, rate * 7, rate),
    rand = generator(992);
  for (let c = 0; c < 2; c++) {
    const data = noise.getChannelData(c);
    let wave = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      wave += 0.29 * (rand() * 2 - 1 - wave);
      data[i] =
        wave *
        (0.65 + 0.16 * Math.cos(t * 3.5 + c) + 0.11 * Math.sin(t * 7.9)) *
        ramp(t / 0.04) *
        ramp((7 - t) / 0.04);
    }
  }
  const surf = context.createBufferSource(),
    low = context.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 280;
  surf.buffer = noise;
  surf.loop = true;
  surf.connect(foam);
  surf.connect(low);
  low.connect(sea);
  surf.start();
  // Six-cylinder diesels with three firing pulses per revolution.
  const wave = context.createPeriodicWave(
    new Float32Array(14),
    Float32Array.from([
      0, 0.59, 0.32, 0.28, 0.22, 0.16, 0.097, 0.04, 0.058, 0.041, 0.025, 0.024,
      0.018, 0.014,
    ]),
  );
  const voices = [0.994, 1.006].map((ratio) => {
    const osc = context.createOscillator();
    osc.setPeriodicWave(wave);
    osc.connect(engine);
    osc.start();
    return { osc, ratio };
  });
  let voice;
  function mix(above, rpm = 0, elapsed, regulatorOut = false) {
    const now = context.currentTime;
    const drive = ramp(rpm / 3000);
    engine.gain.setTargetAtTime(
      above && rpm > 100 ? 0.04 + 0.052 * drive : 0,
      now,
      0.085,
    );
    foam.gain.setTargetAtTime(above ? 0.08 + 0.14 * drive : 0, now, 0.095);
    sea.gain.setTargetAtTime(above ? 0 : 0.051, now, 0.095);
    for (const { osc, ratio } of voices)
      osc.frequency.setTargetAtTime(
        Math.max(18, (rpm / 20) * ratio + Math.sin(now * 9) * 0.62),
        now,
        0.08,
      );

    // The dive clock stops on deck and can fall behind in slow frames.
    // Re-enter at the visual phase, with a short overlap to avoid clicks.
    const drift =
      voice &&
      elapsed !== undefined &&
      Math.abs(elapsed - (now - voice.origin)) > 0.21;
    if (voice && (above || drift || regulatorOut)) {
      voice.bus.gain.setTargetAtTime(0, now, 0.027);
      voice.source.stop(now + 0.19);
      voice = undefined;
    }
    if (!above && !voice && !regulatorOut) {
      const source = context.createBufferSource(),
        bus = channel();
      source.buffer = buf;
      source.loop = true;
      source.connect(bus);
      bus.gain.setTargetAtTime(1, now, 0.027);
      source.start(now, (elapsed ?? 0) % buf.duration);
      voice = { source, bus, origin: now - (elapsed ?? 0) };
    }
  }
  return {
    mix,
    splash() {
      const hit = context.createBufferSource(),
        gain = context.createGain();
      const t = context.currentTime;
      hit.buffer = noise;
      gain.gain.setValueAtTime(0.46, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.95);
      hit.playbackRate.setValueAtTime(1.24, t);
      hit.playbackRate.exponentialRampToValueAtTime(0.22, t + 0.55);
      hit.connect(gain);
      gain.connect(master);
      hit.start(t, 0.58, 1);
    },
    play(t, above) {
      context.resume();
      mix(above, 0, t);
    },
    pause() {
      context.suspend();
    },
  };
}
