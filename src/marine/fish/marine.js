import { anemoneHomes } from "./anemone-homes.js";
import { hammerheadPass } from "./species/scalloped-hammerhead.js";
import { greyReef } from "./species/grey-reef-shark.js";
import whitetip from "./guide/triaenodon-obesus.js";
import eagleRay from "./guide/aetobatus-ocellatus.js";
import { reticulateDascyllus } from "./species/reticulate-dascyllus.js";
import { bigeyeBarracuda } from "./barracudas/bigeye-barracuda.js";
import { pickhandleBarracuda } from "./barracudas/pickhandle-barracuda.js";
import { lutjanusBiguttatus } from "./reef-schools/two-spot-banded-snapper.js";
import { lutjanusMonostigma } from "./reef-schools/onespot-snapper.js";
import { kingAngel } from "./species/king-angelfish.js";
import { finescale } from "./species/finescale-triggerfish.js";
import { leopardGrouper } from "./species/leopard-grouper.js";
import { creole } from "./species/pacific-creolefish.js";
import { scissorDamsel } from "./species/scissortail-damselfish.js";
import { yellowSnapper } from "./species/yellow-snapper.js";
import { silversides } from "./species/silversides.js";
import { createSharkSpine } from "./shark-swim.js";
import { sharkEscorts } from "./shark-escorts.js";
import {
  whale,
  leopard,
  ray,
  fusilier,
  scissortail,
  yellowtail,
  yellowband,
  runner,
  tuna,
  dogtooth,
  glassfish,
  scad,
  chromis,
  snapper,
  bigeyeSnapper,
  barracuda,
  yellowBarracuda,
  jack,
  spottedTrevally,
  giantTrevally,
  grouper,
  batfish as pinnate,
  longfin,
  orbicular,
  youngPinnate,
  anemonefish,
  butterfly,
  residents,
  banner,
  schoolingBanner,
  copper,
  hongKong,
  lined,
  eightband,
  andaman,
  collar,
  pyramid,
  blueRing,
  emperor,
  blacktail,
  titan,
  amberTrigger,
  orangeTrigger,
  bluebar,
  redlip,
  moon,
  doubleBar,
  java,
  dusky,
  oriental,
  harlequin,
  powder,
  surgeon,
  puffer,
  indoSergeant,
  scissorSergeant,
  threeSpot,
  blackspotTusk,
  bluelinedHind,
  tailspotWrasse,
  skin,
} from "./fish-species.js";
import { animalGeometry } from "./fish-geometry.js";
import {
  canInflate,
  pufferGeometry,
  fullness,
  laneDelay,
  startInflation,
} from "./puffer-inflation.js";
import { specials } from "../../sites/views.js";
import { swimLane, shoalRoute } from "./paths.js";
import { createSchoolDetail, uploadSchoolBatch } from "./school-detail.js";
import { createDefense, reaction } from "./defense.js";
import {
  formSchool,
  steerSchool,
  cruiseClock,
  scatter,
  followVelocity,
} from "./schooling.js";
import * as THREE from "three";
import { generator } from "../../environment/terrain.js";
import { nightHabit, exposedAtNight, findRoost } from "./night.js";

const TAU = Math.PI * 2;
const { sin, cos, min, max, hypot } = Math;

// Fin effort, steering and additional tail-beat phase per fish.
function effortBuffer(geometry, count, channels = 3) {
  const buffer = new THREE.InstancedBufferAttribute(
    new Float32Array(count * channels),
    channels,
  );
  buffer.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("effort", buffer);
  return buffer;
}

// Each pair stays close to one anemone. When the diver approaches, the
// fish take cover among the tentacles instead of fleeing across the reef.
function addAnemonefish(scene, clock, floor) {
  const tips = scene.userData.anemones;
  if (!tips?.length) return;
  const homes = anemoneHomes(tips);
  scene.userData.occupiedAnemones = homes.tips;
  const count = 96;
  const geometry = animalGeometry(anemonefish.build);
  const beat = new THREE.InstancedBufferAttribute(
    new Float32Array(count * 2),
    2,
  );
  geometry.setAttribute("beat", beat.setUsage(THREE.DynamicDrawUsage));
  const effort = effortBuffer(geometry, count);
  const mesh = new THREE.InstancedMesh(
    geometry,
    skin(anemonefish, clock),
    count,
  );
  mesh.name = anemonefish.name;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  const pose = new THREE.Object3D();
  return (eye, density) => {
    mesh.count = 0;
    if (density <= 0) {
      mesh.visible = false;
      return;
    }
    const time = clock.value;
    for (const home of homes.nearest(eye)) {
      if (mesh.count >= count) break;
      const { tip, phase } = home;
      const between = time - home.visited;
      const dt = between >= 0 && between < 0.25 ? between : 0;
      const emerge = THREE.MathUtils.smoothstep(
        eye.distanceToSquared(tip),
        0.24,
        2,
      );
      const track = (home.track ??= new Float32Array(16));
      home.visited = time;
      const c = cos(phase),
        s = sin(phase);
      for (let side = 0; side < 2 && mesh.count < count; side++) {
        // Two territories on opposite flanks. Pause at the edge of cover,
        // turn across the disc and dart back when a diver comes close.
        const base = phase + side * 3.19;
        const t = time * (1.19 + 0.14 * sin(base * 3.4)) + base;
        const sweep = t + 0.64 * sin(t) + 0.31 * sin(t * 0.61 + base);
        const reach = 0.038 + 0.127 * emerge;
        const out =
          (side ? -1 : 1) * reach * (0.76 + 0.32 * cos(sweep * 1.37 + base));
        const across = reach * sin(sweep);
        const x = tip.x + c * out - s * across;
        const z = tip.z + s * out + c * across;
        const y =
          tip.y -
          0.025 +
          emerge * (0.152 + 0.037 * cos(2.1 * sweep) + 0.018 * sin(t * 0.79));
        if (y < floor(x, z) + 0.045 || y > -0.18) continue;
        pose.position.set(x, y, z);
        const rate = (TAU / anemonefish.period) * (side ? 1.1 : 1);
        const k = side * 8;
        if (between !== 0) {
          const dx = (side ? 1 : -1) * 0.438 * sin(sweep * 1.37 + base);
          const dz = cos(sweep);
          const yaw = Math.atan2(-s * dx - c * dz, c * dx - s * dz);
          followVelocity(
            track,
            side,
            pose.position,
            dt,
            0.19,
            yaw,
            0,
            0,
            1 - emerge,
            0,
            rate,
          );
        }
        pose.rotation.set(
          0.062 * cos(t) - 0.18 * track[k + 6],
          track[k + 3],
          track[k + 4],
          "YZX",
        );
        pose.scale.setScalar(anemonefish.length * (side ? 0.74 : 1));
        pose.updateMatrix();
        beat.setXY(mesh.count, rate, base);
        effort.setXYZ(mesh.count, track[k + 5], track[k + 6], track[k + 7]);
        mesh.setMatrixAt(mesh.count++, pose.matrix);
      }
    }
    beat.needsUpdate = effort.needsUpdate = true;
    mesh.count = Math.round(mesh.count * density);
    mesh.visible = mesh.count > 0;
    mesh.instanceMatrix.needsUpdate = true;
  };
}

// Regional assemblages and likely encounters, not population surveys.
// Gulf records: Chaloklum Diving, Black Turtle Dive, Koh Chang Divers.
// Andaman records: REEF's Thailand guide and Dive & Relax Koh Lanta.
function reefResidents(site) {
  // The first groups favour the diver's entry and nearby points of interest.
  const highlights =
    [
      [pyramid, blacktail, emperor, orangeTrigger, blueRing], // Richelieu
      [powder, lined, blacktail, blueRing, titan],
      [pyramid, blacktail, surgeon, emperor, oriental, threeSpot],
      [emperor, oriental, powder, lined, orangeTrigger],
      [pyramid, emperor, blueRing, redlip, orangeTrigger], // Hin Daeng
      [blacktail, blueRing, pyramid, lined, oriental],
      [banner, blueRing, bluebar, copper, java, moon, threeSpot, bluelinedHind], // Chumphon
      [java, blueRing, banner, moon, titan, scissorSergeant],
      [collar, oriental, copper, puffer, amberTrigger],
      [oriental, blueRing, harlequin, lined, puffer], // King Cruiser
      [puffer, blueRing, java, harlequin, moon, bluelinedHind], // HTMS Chang
      [banner, java, blueRing, copper, puffer, scissorSergeant],
      [bluebar, java, blueRing, banner, amberTrigger, threeSpot],
      [titan, blueRing, doubleBar, harlequin, moon, tailspotWrasse],
      [amberTrigger, titan, copper, bluebar, puffer, bluelinedHind], // Green Rock
      [
        eightband,
        indoSergeant,
        bluebar,
        copper,
        moon,
        doubleBar,
        tailspotWrasse,
      ],
      [hongKong, blueRing, banner, harlequin, moon, threeSpot], // Shark Island
      [
        bluebar,
        copper,
        indoSergeant,
        amberTrigger,
        eightband,
        tailspotWrasse,
        doubleBar,
      ],
      [lined, blueRing, java, titan, moon, threeSpot, bluelinedHind],
      [banner, amberTrigger, bluebar, eightband, puffer, scissorSergeant],
      [oriental, redlip, harlequin, orangeTrigger, emperor], // Bida Nok
      [harlequin, collar, redlip, oriental, copper],
      [collar, copper, oriental, puffer, blueRing, threeSpot],
      [blacktail, blueRing, oriental, emperor, pyramid],
      [powder, surgeon, blacktail, emperor, titan], // Christmas Point
      [andaman, emperor, blacktail, redlip, surgeon],
      [pyramid, blacktail, lined, blueRing, powder],
      [powder, emperor, blueRing, surgeon, pyramid],
      [redlip, amberTrigger, dusky, orangeTrigger, andaman, indoSergeant],
      [andaman, redlip, emperor, dusky, collar, indoSergeant],
      [banner, threeSpot, java, moon, puffer, bluelinedHind, blackspotTusk], // Shark Fin Rock
      [
        doubleBar,
        bluebar,
        scissorSergeant,
        harlequin,
        copper,
        tailspotWrasse,
        blackspotTusk,
      ],
      [java, blueRing, banner, titan, moon],
      [copper, eightband, bluebar, moon, puffer, indoSergeant],
      [blueRing, puffer, harlequin, banner, java],
      [puffer, harlequin, doubleBar, blueRing, copper, scissorSergeant], // Hin Raab
      [bluebar, moon, doubleBar, blueRing, titan],
      [java, banner, blueRing, titan, moon],
      [eightband, bluebar, blueRing, banner, moon],
      [blueRing, copper, bluebar, moon, amberTrigger],
      [
        scissorSergeant,
        bluelinedHind,
        blueRing,
        blackspotTusk,
        moon,
        tailspotWrasse,
      ], // Hardeep
      [bluebar, moon, copper, eightband, indoSergeant, threeSpot], // Ran Ped
      [threeSpot, bluebar, doubleBar, banner, blueRing, harlequin], // Ran Gai
      [bluebar, copper, doubleBar, blueRing, indoSergeant, moon], // Rong Nang
      [java, scissorSergeant, bluelinedHind, puffer, moon], // Twin Ships
    ][site.index] ?? [];
  const common =
    site.country === "Maldives"
      ? [
          powder,
          emperor,
          titan,
          banner,
          moon,
          lined,
          surgeon,
          harlequin,
          orangeTrigger,
          oriental,
        ]
      : site.country === "Indonesia"
        ? [
            surgeon,
            emperor,
            blueRing,
            pyramid,
            banner,
            moon,
            lined,
            titan,
            harlequin,
            puffer,
            bluebar,
          ]
        : site.sea === "Andaman Sea"
          ? [
              orangeTrigger,
              collar,
              moon,
              banner,
              copper,
              lined,
              titan,
              powder,
              redlip,
              andaman,
              oriental,
            ]
          : [
              moon,
              blueRing,
              banner,
              copper,
              harlequin,
              java,
              bluebar,
              titan,
              lined,
              amberTrigger,
            ];
  const wreck = [9, 10, 11, 40, 44].includes(site.index);
  const regional = residents.filter(
    (fish) => !fish.reefRange && fish.sites?.includes(site.index),
  );
  const local = regional.filter((fish) => !fish.scarce);
  const pool = [
    ...new Set([
      ...highlights.slice(0, 3),
      ...local.slice(0, 2),
      ...highlights.slice(3),
      ...local.slice(2),
      ...common,
    ]),
  ].filter((fish) => !wreck || !fish.graze || fish === java || fish === copper);
  // Put single encounters beyond the entry groups without repeating
  // them each time the ordinary reef resident sequence wraps.
  const singles = regional.filter((fish) => fish.scarce);
  if (!singles.length) return pool;
  const groups = max(51, site.reefs.length * 2 + 10);
  const plan = Array.from({ length: groups }, (_, i) => pool[i % pool.length]);
  singles.forEach((fish, i) => plan.splice(7 + i * 5, 0, fish));
  return plan.slice(0, groups);
}

// Write the YZX rotation, uniform scale and translation straight into
// the instanced buffer. This skips an Euler-to-quaternion conversion,
// Object3D update and Matrix4 copy for every member of a shoal.
function writePose(out, i, position, size, bank, yaw, pitch) {
  const a = cos(bank),
    b = sin(bank);
  const c = cos(yaw),
    d = sin(yaw);
  const e = cos(pitch),
    f = sin(pitch);
  const ac = a * c,
    ad = a * d,
    bc = b * c,
    bd = b * d;
  out[i] = size * c * e;
  out[i + 1] = size * f;
  out[i + 2] = -size * d * e;
  out[i + 3] = 0;
  out[i + 4] = size * (bd - ac * f);
  out[i + 5] = size * a * e;
  out[i + 6] = size * (ad * f + bc);
  out[i + 7] = 0;
  out[i + 8] = size * (bc * f + ad);
  out[i + 9] = -size * b * e;
  out[i + 10] = size * (ac - bd * f);
  out[i + 11] = 0;
  out[i + 12] = position.x;
  out[i + 13] = position.y;
  out[i + 14] = position.z;
  out[i + 15] = 1;
}

export function createMarineLife(scene, site, floor, collide, settings = {}) {
  const losin = site.index === 38 || site.index === 39;
  const defense = createDefense(floor, collide);
  const pacific = site.sea === "Gulf of California";
  const random = generator(431 + site.index);
  const [sx, depth, sz] = site.spawn;
  const heading = (site.heading * Math.PI) / 180;
  const clock = { value: 0 };
  const chaseCamera = { value: false };
  const position = new THREE.Vector3();
  const hostMatrix = new THREE.Matrix4();
  const schools = [];
  const materials = new Map();
  const frustum = new THREE.Frustum();
  const projection = new THREE.Matrix4();
  const nearbyDivers = [];
  const tendAnemones = addAnemonefish(scene, clock, floor);
  const reef = scene.userData.reefContact;
  // Den placement runs next and uses this same triangle lookup to check
  // the space between coral and the larger landmark overhangs.
  if (reef && collide) reef.landmarkContact = collide;
  function support(x, z, size, habitat) {
    const bed = habitat(x, z);
    return reef?.substrate?.(x, z, bed, size) ?? bed;
  }
  // Most local guides only identify the genus. Distinguish the common
  // school by regional records, then add smaller site-specific encounters.
  // See docs/tuna.md for identification limits.
  const batfish = [1, 3, 8, 21, 22, 23, 24, 26, 32, 38, 39].includes(site.index)
    ? orbicular
    : [5, 10, 19, 30, 34].includes(site.index)
      ? pinnate
      : longfin;

  function bottom(x, z) {
    // Exclude the arched rock faces and the twin cabins from the random
    // placement pass. The sheltered wreck encounters use separate paths.
    if (site.index === 41 && x > 3 && x < 34 && z > -24 && z < 17)
      return max(-4.5, floor(x, z));
    if (site.index === 42 && Math.abs(x) < 13 && Math.abs(z) < 13)
      return max(-3, floor(x, z));
    if (
      site.index === 43 &&
      (hypot(x - 21, z - 3) < 5 ||
        hypot(x - 31, z - 14) < 5 ||
        hypot(x + 6, z + 25) < 9 ||
        hypot(x + 6, z - 27) < 7)
    )
      return max(floor(x, z) + 3.5, -20);
    if (
      site.index === 44 &&
      Math.abs(Math.abs(x) - 15) < 4.4 &&
      Math.abs(z) < 18.2
    )
      return Math.abs(z) < 7 ? -8.6 : -14;
    if (site.index === 40 && x > -10 && x < 19 && Math.abs(z) < 37)
      return -14.7;
    if (site.index === 21 && x >= -56 && x <= -31 && z >= 35 && z <= 45)
      return max(-15, floor(x, z));
    if (site.index === 10 && Math.abs(x) < 9 && Math.abs(z) < 52) {
      if (z < -27 && z > -36 && Math.abs(x) < 3.6) return -4.3;
      return z < -15 && z > -43 ? -12 : -19;
    }
    if (site.index === 11 && Math.abs(x) < 5 && Math.abs(z) < 27)
      return Math.abs(z) < 10 ? -15 : -18;

    if (site.index === 9 && Math.abs(x) < 14 && Math.abs(z) < 44) return -13;
    if (site.index === 7 && hypot(x + 16, z + 6) < 8.7)
      return max(-3.65, floor(x, z));
    if (site.index === 3 && Math.abs(x) < 38 && Math.abs(z) < 34) {
      if (z < -23) return -8;
      if (z > 24.7) return -16;
      return 0;
    }
    if (site.index === 6 && (hypot(x - 16, z + 29) < 7 || hypot(x + 21, z) < 7))
      return max(-16, floor(x, z));
    return floor(x, z);
  }

  // Both sharks can feed over the shelf on the same visit. Keep the visit
  // roll and timing offset together, but give each animal a separate lane,
  // spine, pattern, stroke phase and set of escorts.
  const losinVisit = losin && site.encounters?.group(whale.name, 2);
  let whaleSlot = 0;
  function visitFor(species, count) {
    if (species === whale && losinVisit) {
      const slot = whaleSlot++;
      return {
        count: () => Number(losinVisit.count() > slot),
        get offset() {
          return losinVisit.offset;
        },
      };
    }
    return site.encounters?.group(
      species.name,
      count,
      species.style !== undefined ? "resident" : "school",
      site.drift && species === greyReef
        ? 0.38
        : site.drift && species === whitetip
          ? 0.24
          : site.drift && species === eagleRay
            ? 0.19
            : species.likelihood,
    );
  }

  function school(
    species,
    count,
    x,
    z,
    direction,
    depth,
    radius,
    speed,
    delay,
    length = species.length,
    habitat = bottom,
    route = null,
  ) {
    // Preserve lane direction while bringing the approach speed closer
    // to slow measured cruising speeds under power.
    if (species === whale)
      speed = Math.sign(speed) * (0.77 + 0.07 * (Math.abs(speed) - 1));
    const large =
      count === 1 &&
      (species.style === undefined || !!species.spine || !!species.wings) &&
      !species.batfish;
    // Even incidental batfish schools hold station between slow glides.
    if (species.batfish) speed = Math.sign(speed) * min(Math.abs(speed), 0.32);
    const spread = route
      ? route.width
      : large
        ? 0
        : min(radius * 0.26, 0.576 * length * Math.sqrt(count));
    const hunting = species.hunting;
    const pursuit = hunting || species.pursuit;
    const hovering = species.batfish || species.hovering;
    const roaming = large || pursuit;
    const feeding = !species.tuna && (species.graze || hovering || count < 8);
    const clearance = species.graze
      ? 0.58 + 0.72 * spread
      : large
        ? max(1.2, 0.31 * length)
        : 0.84 + (hunting ? 0.86 : 0.65) * spread;
    const lane =
      route ??
      swimLane(
        habitat,
        x,
        z,
        direction,
        radius,
        max(clearance + 0.6, depth),
        length,
        spread * (hunting ? 1.45 : 1.31),
        clearance,
        roaming ? "pass" : feeding ? "forage" : "school",
      );
    if (!lane) return false;
    const spine = species.spine ? createSharkSpine(species.spine) : null;
    const inflatable =
      species.gait?.[0] === "puffer" && canInflate(species.scientificName);
    const geometry = inflatable
      ? pufferGeometry(species.scientificName)
      : animalGeometry(species.build, !!spine || species.style !== undefined);
    const effort =
      spine || species === ray || species.wings
        ? null
        : effortBuffer(geometry, count, inflatable ? 4 : 3);
    // Separate articulated sharks cannot share the same bone uniforms.
    if (spine || !materials.has(species))
      materials.set(species, skin(species, clock, spine, chaseCamera));
    const mesh = new THREE.InstancedMesh(
      geometry,
      materials.get(species),
      count,
    );
    mesh.name = species.name;
    mesh.userData.megafauna = large;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(),
      (route ? hypot(route.span * 0.59, spread * 1.56) : spread * 3.17) +
        length +
        0.9,
    );

    const beats = [];
    const fish = [];
    for (let i = 0; i < count; i++) {
      const size = species.adultRange
        ? THREE.MathUtils.lerp(...species.adultRange, random())
        : length * (large ? 1 : 0.77 + 0.39 * random());
      beats.push((TAU / species.period) * (length / size), random() * TAU);
      // A phyllotactic cross-section keeps individuals apart. The school
      // tapers at its extremes, with looser spacing near the trailing edge.
      const offset =
        route && count > 1
          ? ((i * 0.618033989) % 1) - 0.5
          : (i + 0.5) / count - 0.5;
      const taper = route
        ? 1 - 0.34 * offset * offset
        : min(1, 2 * (0.59 - Math.abs(offset)));
      const arc = spread * taper * Math.sqrt(random());
      const azimuth = route ? random() * TAU : i * 2.4;
      fish.push({
        size,
        phase: random() * TAU,
        along:
          (offset * (route ? route.span * 1.04 : spread * 4.9)) / lane.radius,
        side: arc * cos(azimuth),
        up: arc * (species.verticalSpread ?? 0.67) * sin(azimuth),
      });
    }
    geometry.setAttribute(
      "beat",
      new THREE.InstancedBufferAttribute(new Float32Array(beats), 2),
    );
    scene.add(mesh);
    const companions =
      species === whale
        ? sharkEscorts(scene, clock, chaseCamera, mesh, length)
        : null;
    // School-specific cadence and short coasting intervals. Fish travelling
    // in the same column keep a common clock, including at section seams.
    const cadence = species.graze
      ? 0.72
      : hovering
        ? 0.42
        : pursuit
          ? 0.88
          : (species.cadence ?? 0.92);
    const variation = species.graze
      ? 0.78
      : hovering
        ? 0.46
        : pursuit
          ? 0.36
          : large
            ? 0.085
            : 0.17;
    schools.push({
      nightHabit: nightHabit(species),
      inflatable,
      response: reaction(species),
      losses: 0,
      schoolRadius: mesh.boundingSphere.radius,
      visit: visitFor(species, count),
      motion: formSchool(
        fish,
        lane.radius,
        spread,
        Math.abs(speed),
        cadence,
        route ? 0 : direction + delay * 0.43,
        !!route,
      ),
      cadence,
      feeding,
      variation,
      mesh,
      batches: effort && count >= 24 ? createSchoolDetail(scene, mesh) : null,
      track: effort ? new Float32Array(count * 8) : null,
      fish,
      lane,
      speed,
      delay,
      spread,
      large,
      species,
      length,
      companions,
      spine,
      effort,
      habitat,
      hunting,
    });
    return true;
  }

  // Give divers a passing encounter near the mooring, then let the animal
  // follow its own route. Lengths in metres, cruising speeds in m/s,
  // range, bearing offset and depth offset from the diver at the crossing.
  const encounters = [
    [whale, 7.2, -1.24, 9.4, 0.29, -0.6],
    [ray, 4.7, 1.12, 6.3, 0.48, -0.35],
    [ray, 4.3, -1.08, 6.9, -0.72, 0.18],
    null,
    [ray, 5, 1.2, 7.3, 1.23, -0.21],
    [ray, 4.2, -1.06, 6.7, 0.18, -0.61],
    [whale, 4.8, 1.15, 6, 0, -1],
    [whale, 3.8, -1.07, 4, 0, 0.22],
  ];
  encounters[12] = [whale, 4.2, 1.06, 9, 0.2, 0.5];
  encounters[27] = [ray, 4.8, 1.08, 7.3, 0.7, -0.65];
  encounters[32] = [whale, 4.9, -1.13, 8.6, 0.24, -0.2];
  encounters[34] = [whale, 4.45, -1.06, 7.8, -0.3, -0.68];
  encounters[37] = [whale, 5.7, 1.04, 8.3, -0.35, 0.18];
  // Both Losin maps depict a good day at one reef. The shark crosses
  // near the shelf during the descent and then heads out over deeper water.
  encounters[38] = [whale, 6.2, -1.1, 9.3, 2.8, -0.5, 16];
  encounters[39] = [whale, 5.3, 1.14, 8.2, -2.8, -0.5, 19];
  encounters[41] = [whale, 4.96, 1.08, 8.3, 1.28, -1.8];
  const encounter = encounters[site.index];
  if (encounter) {
    const [species, length, speed, range, angle, dy, arrival = 2.3] = encounter;
    const radius = max(8, length * 2.4);
    let found = false;
    for (const shift of [
      0,
      0.44,
      -0.44,
      0.86,
      -0.86,
      1.45,
      -1.45,
      2.1,
      -2.1,
      Math.PI,
    ]) {
      const a = heading + shift;
      const x = sx + sin(a) * range,
        z = sz - cos(a) * range;
      found = school(
        species,
        1,
        x,
        z,
        a + angle,
        depth + dy,
        radius,
        speed,
        arrival,
        length,
      );
      if (found) break;
    }
    if (!found)
      school(
        species,
        1,
        0,
        site.radius * 0.68,
        Math.PI,
        depth,
        radius,
        speed,
        0,
        length,
      );
  }

  function pass(species, count, distance, dy, radius, speed, delay, angle = 0) {
    const x = sx + sin(heading) * distance,
      z = sz - cos(heading) * distance;
    school(
      species,
      count,
      x,
      z,
      heading + angle,
      depth + dy,
      radius,
      speed,
      delay,
    );
  }
  // Each entry has its own mix of residents and passing pelagic fish.
  // Arguments are species, number, range, depth offset, turn radius,
  // signed speed, arrival time and bearing relative to the diver.
  if (site.index === 0) {
    pass(snapper, 112, 5.8, 1.95, 6.7, 0.46, 3, 0.57);
    pass(butterfly, 3, 3.4, 1.6, 2.8, -0.22, -5, -0.79);
    pass(jack, 72, 16, 0.6, 13, -0.92, 8.1, 0.24);
    pass(barracuda, 31, 21, -3.6, 15, 0.93, -4, 0.51);
  }
  if (site.index === 1) {
    pass(batfish, 16, 4.8, 1.7, 4.7, -0.32, 9, -0.31);
    pass(fusilier, 92, 13, 2.8, 11.2, 0.61, -6, -0.42);
    pass(jack, 38, 18, -2.7, 16, -0.84, 9, -0.13);
  }
  if (site.index === 2) {
    pass(barracuda, 75, 8.9, 2.1, 12.2, 0.94, 1.1, -0.59);
    pass(jack, 19, 4.1, 1.52, 8, -1.05, 4.7, 0.3);
    pass(snapper, 93, 16, 1.3, 8, 0.51, -5);
  }
  if (site.index === 4) {
    pass(butterfly, 5, 2.58, 0.9, 3.1, -0.2, 6, -0.79);
    pass(fusilier, 84, 6.8, 2.84, 7.6, 0.75, -0.82, 0.63);
    pass(barracuda, 22, 16, -3.2, 12, -0.98, 11, 0.14);
  }
  if (site.index === 5) {
    pass(jack, 46, 6.3, 1.91, 9.4, -0.95, -0.76, -0.25);
    pass(batfish, 13, 4.4, 1.1, 5, -0.27, 10, 0.73);
    pass(fusilier, 121, 14, -0.3, 10, 0.64, 12, -0.68);
  }
  if (site.index === 6) {
    pass(fusilier, 56, 4.5, 1.45, 6.5, -0.56, 4);
    pass(butterfly, 8, 3.1, 0.68, 3, 0.21, 1.2);
    pass(snapper, 68, 10.5, 2.7, 8, 0.42, 7);
    pass(barracuda, 43, 15, -2.6, 14, -0.97, 5);
    school(grouper, 1, 19, -30.34, 0, 22, 1.34, 0.25, 0, grouper.length, floor);
    school(jack, 184, -3, 6, 0, 10.9, 9.5, 0.89, 1);
    school(fusilier, 156, 12, 9, 0.55, 13, 13, -0.72, 7);
    school(fusilier, 128, -15, 7, -0.36, 15.5, 11, -0.53, 1);
  }
  if (site.index === 7) {
    pass(snapper, 44, 3.2, 1.56, 5.5, -0.39, 3, 0.32);
    pass(jack, 56, 3, -2.5, 10, 0.91, 8, -0.24);
    pass(fusilier, 65, 4.2, 3.2, 9, 0.61, 1);
  }
  if (site.index === 8) {
    pass(batfish, 9, 4.9, 0.2, 4.1, -0.39, 6.3, -0.22);
    pass(barracuda, 68, 11, -2.2, 9.6, 0.83, 1.6);
    pass(snapper, 36, 6, 2.6, 6, -0.4, -5, 0.37);
  }
  if (site.index === 9) {
    pass(barracuda, 117, 8, -2.6, 14, -0.97, 5);
    pass(jack, 150, 19, 0.8, 11.4, 0.91, 3);
  }

  // These paths fit through open spaces beneath the conservative height
  // bounds of the landmark meshes. Leopard sharks follow the sandy bottom.
  function channel(
    species,
    count,
    x,
    z,
    d,
    radius,
    speed,
    length = species.length,
  ) {
    school(species, count, x, z, 0, d, radius, speed, 0, length, floor);
  }
  if (site.index === 3) {
    channel(leopard, 1, 0, 24, site.maxDepth, 3.3, 0.51, 2.35);
    channel(fusilier, 64, 0, 22.4, 13, 3.28, -0.46);
    channel(snapper, 57, 0, 22.9, 15.4, 4.7, 0.39);
    channel(batfish, 21, 0, 23.9, 9.4, 6.1, 0.32);
    channel(butterfly, 8, 0, 13.8, 17, 1.09, 0.19);
    channel(snapper, 9, 0, 0.38, 18, 0.63, 0.18);
    channel(butterfly, 8, 22, -6.8, 21, 0.86, 0.17);
    channel(fusilier, 18, 9, -26, 24, 1.06, 0.3);
    channel(jack, 83, -3, -21, 6.9, 5.4, 0.67);
    channel(fusilier, 91, 13, -27, 7, 5.9, 0.52);
  }
  if (site.index === 7) {
    channel(snapper, 15, -16, -6.84, 11.9, 0.85, 0.22);
    channel(butterfly, 7, -16, -6.78, 17.8, 0.75, 0.17);
  }
  if (site.index === 8)
    school(leopard, 1, 5, -2.25, Math.PI, site.maxDepth, 4.25, 0.55, 1.7, 2.55);
  if (site.index === 9) {
    channel(snapper, 84, 6, 43, 17.5, 4.5, -0.47);
    channel(fusilier, 104, 2, 37, 15.4, 8.4, 0.83);
    channel(snapper, 76, 0, 17.8, 23.8, 4.5, 0.38);
    channel(fusilier, 41, 0, -26, 23.9, 3.8, -0.43);
    channel(butterfly, 7, -3, -21, 19.5, 1.9, 0.24);
  }

  // Surround each landmark with free-swimming shoals. Try several bearings
  // around emergent rocks, including the tall boulders at Elephant Head.
  for (const [name, x, d, z] of site.points) {
    const species =
      name.includes("Barracuda") || site.index === 9 ? barracuda : fusilier;
    for (const type of pacific
      ? [creole, yellowSnapper, kingAngel]
      : [species, snapper, butterfly]) {
      const count =
        type === kingAngel
          ? 2
          : type === butterfly
            ? 9
            : type === barracuda
              ? 61
              : 43;
      const r =
        type === kingAngel
          ? 1.75
          : type === butterfly
            ? 3.3
            : type === barracuda
              ? 11
              : 6.2;
      for (let j = 0; j < 10; j++) {
        const a = random() * TAU,
          distance = 2 + j * 2.1;
        if (
          school(
            type,
            count,
            x + distance * sin(a),
            z - distance * cos(a),
            a + Math.PI,
            d - 1.9,
            r,
            type.length * 1.26,
            random() * 14,
          )
        )
          break;
      }
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      r = site.radius * (0.22 + random() * 0.59);
    const x = r * sin(a),
      z = -r * cos(a);
    const species = (
      pacific
        ? [creole, yellowSnapper, jack, scissorDamsel]
        : [fusilier, snapper, barracuda, butterfly]
    )[i % 4];
    school(
      species,
      species === butterfly ? 9 : 36,
      x,
      z,
      a,
      -bottom(x, z) * (0.51 + random() * 0.4),
      5 + random() * 6,
      -1.51 * species.length,
      random() * 23,
    );
  }
  if (site.index === 6) {
    school(batfish, 27, -7, 17, -0.44, 9.8, 7.2, 0.31, 0);
    school(batfish, 21, -28, 70, 0.38, 9.2, 6.5, 0.28, 6);
  }

  // A long shoal wraps around a pinnacle in successive, independently
  // culled groups. Their slightly different speeds open and close gaps.
  function surround(
    type,
    x,
    z,
    d,
    radius,
    speed,
    total,
    sections = 6,
    habitat = bottom,
  ) {
    for (let i = 0; i < sections; i++) {
      const angle = ((i + random() * 0.2) * TAU) / sections;
      school(
        type,
        Math.ceil(total / sections),
        x + sin(angle) * radius,
        z - cos(angle) * radius,
        angle,
        d + 0.38 * sin(angle),
        radius,
        speed * (0.975 + 0.05 * random()),
        0,
        type.length,
        habitat,
      );
    }
  }

  if (site.index === 6) {
    // Near the moorings, silvery baitfish hang over the anemones. Larger
    // fusiliers and jacks work the outside of the shoals at different depths.
    surround(glassfish, 2, 19, 13.4, 3.8, 0.27, 1320, 5);
    surround(glassfish, -5, 6, 14.7, 3.3, -0.32, 890, 4);
    surround(yellowtail, -1, 17, 11.65, 6.6, -0.68, 540);
    surround(jack, 8, 19, 11.6, 6.5, 1.11, 318);
    school(giantTrevally, 6, -5, 18, 0.64, 11.8, 11, 1.53, 1.1);
    surround(scissortail, 0, 0, 15.8, 11.5, 0.62, 840, 7);
    surround(jack, 10, 7, 18, 10, -0.94, 268);
    surround(yellowBarracuda, -6, 30, 17, 8, 0.73, 360);
    surround(jack, -15, -2, 22, 7.4, -0.92, 264);
    surround(yellowtail, 17, -30, 21, 9.2, 0.62, 510);
    surround(scissortail, 12, -47, 22, 8.5, -0.73, 440);
    // Barracuda Rock is south of the main ridge. Keep both groups in the
    // water column here rather than having them leave on a single pass.
    surround(barracuda, -31, 76, 11, 7.7, -0.87, 232);
    surround(yellowBarracuda, -30, 73, 17, 10.5, 0.76, 402, 7);
    surround(jack, -19, 57, 19, 8, -0.94, 208);
    surround(yellowtail, -4, 42, 18, 8, 0.69, 414);
    surround(glassfish, 2, 45, 16, 3.1, 0.33, 870, 4);
    channel(grouper, 1, -34, 64, 22.2, 2.9, -0.32, 1.31);
    // Foraging around the edges, below the main schools over the summit.
    channel(glassfish, 162, -20.61, -0.96, 25.3, 0.79, 0.17);
    channel(chromis, 31, -20.74, 2.42, 25.8, 0.83, -0.19);
    surround(scissortail, -26, -13, 24, 5.6, 0.67, 385);
    surround(jack, -18, -28, 21, 9.6, -0.916, 275);
    surround(yellowtail, -33, 7, 25.8, 5.6, -0.63, 312);
    surround(scissortail, 31, -28, 23.4, 10, 0.72, 360);
    surround(jack, 27, 9, 23.8, 7.1, 0.74, 248);
    surround(spottedTrevally, 2, -11, 15, 12.8, 1.01, 54);
    surround(spottedTrevally, -19, 2, 19, 11.8, -1.12, 42);
    surround(spottedTrevally, 9, 32, 19, 8.4, -0.983, 52);
  }
  if (site.index === 7) {
    surround(barracuda, -30, -6, 12.2, 4.74, 0.69, 423, 8);
    surround(yellowBarracuda, -32, -8, 13, 5, 0.64, 282);
    surround(scissortail, -30, 7, 15, 5.6, -0.58, 460);
    surround(jack, -30, 21, 15, 8.4, 0.77, 312);
    surround(batfish, -20, -16, 8, 4.6, -0.43, 96);
    surround(barracuda, -8, -61, 16, 10, -0.82, 274);
    surround(glassfish, -27, -7, 16, 2.15, 0.32, 492, 4);
  }
  if (site.index === 0) {
    surround(glassfish, 19, 24, 10.3, 3.18, 0.24, 3320, 7);
    surround(scissortail, 7, 17, 12, 8, 0.54, 540);
    surround(jack, 26, 13, 9, 10.8, -1.01, 255);
    surround(snapper, 25, 28, 12, 5, -0.34, 520);
    surround(glassfish, -27, 7, 9, 3.8, 0.33, 900, 5);
  }
  if (site.index === 1) {
    surround(yellowtail, -30, -1, 14, 9, -0.6, 530);
    surround(jack, -60, -6, 22, 11.2, 0.82, 325);
    surround(glassfish, -16, 6, 12, 4, 0.28, 790, 4);
  }
  if (site.index === 2) {
    surround(scissortail, 0, 24, 12.8, 7.5, 0.66, 580);
    surround(barracuda, 3, 11, 15, 14, -0.99, 328);
    surround(jack, 0, -27, 14.6, 9, 0.89, 332);
  }
  if (site.index === 3) {
    surround(glassfish, 0, 20.1, 16.7, 1.4, 0.18, 252, 4, floor);
    surround(scissortail, 0, 27.6, 14.9, 4.5, 0.46, 144, 5, floor);
    surround(yellowtail, 6, -28, 6, 7.5, -0.68, 462, 6, floor);
    surround(jack, -42, 16, 16, 7.9, -0.91, 280, 6, floor);
    channel(glassfish, 167, 0, 8.3, 18, 1.1, 0.18);
    channel(chromis, 56, 22, -6.65, 20.4, 0.83, 0.21);
    channel(chromis, 42, 9, -26, 24, 1.02, 0.23);
  }
  if (site.index === 4 || site.index === 5) {
    surround(yellowtail, sx - 3, sz + 4, 14, 7.7, 0.57, 520);
    surround(jack, sx - 8, sz, 17, 10.7, -0.94, 302);
    surround(glassfish, sx - 1, sz - 2, 14, 3.5, -0.26, 870, 5);
  }
  if (site.index === 8) {
    surround(bigeyeSnapper, 4, -9, 9.8, 3.2, 0.39, 940);
    surround(yellowBarracuda, 3, -7, 12.6, 8, 0.73, 316);
    surround(snapper, 6, 15, 9.7, 5, -0.41, 427);
    surround(glassfish, 3, 28, 12, 4, 0.26, 662, 4);
  }
  if (site.index === 9) {
    surround(scad, 3, 38, 15.5, 5.2, 0.55, 2750, 8);
    surround(scissortail, 0, 41, 16.5, 5.8, -0.54, 424, 6, floor);
    surround(glassfish, 4, 32.2, 18.65, 2, 0.28, 620, 4, floor);
    surround(glassfish, -4, -24, 23.4, 2.6, -0.28, 820, 4, floor);
    surround(snapper, 0, -16, 24.2, 4.4, -0.36, 426, 6, floor);
    surround(yellowBarracuda, -18, -18, 17, 12, 0.77, 297);
    surround(jack, 8, 6, 14, 10.3, -0.99, 308);
  }

  function stream(type, count, width, speed, points, length = type.length) {
    const route = shoalRoute(points, width);
    for (let i = 0; i < route.sections; i++) {
      const n =
        Math.floor((count * (i + 1)) / route.sections) -
        Math.floor((count * i) / route.sections);
      // A loose group can have fewer fish than the route has sections.
      // Preserve each occupied section's timing without creating empty meshes.
      if (n === 0) continue;
      school(
        type,
        n,
        0,
        0,
        0,
        0,
        route.radius,
        speed,
        (-i * route.span) / speed,
        length,
        floor,
        route,
      );
    }
  }

  if (site.index === 10) {
    // The tower attracts mixed clouds of yellow snapper and juvenile
    // barracuda. Larger trevally patrol outside the davits. See the site
    // descriptions by Koh Chang Divers and Dive Happy's wreck report.
    // Each route uses [east, depth, south] in metres. Keep the banks of
    // the school clear of the steelwork even as the fish avoid the diver.
    // High and low passes on opposite sides of the conning station.
    stream(bigeyeSnapper, 2370, 1.85, 0.47, [
      [4, 13.1, -17.4],
      [10.2, 13.8, -20],
      [11.5, 12.9, -26.6],
      [10.3, 10.4, -34.6],
      [3.6, 9.55, -39.5],
      [-5, 9.55, -39],
      [-8.7, 9.1, -33],
      [-9.2, 10.5, -25],
      [-6.3, 12.9, -18.2],
      [-1.2, 14.1, -16.7],
    ]);
    stream(
      barracuda,
      1170,
      1.39,
      -0.67,
      [
        [0, 8.46, -24.4],
        [6.3, 8.15, -26.9],
        [7.8, 7.06, -32],
        [6.2, 7.6, -36.9],
        [0, 8.16, -38.7],
        [-6.2, 8.91, -37.6],
        [-7.6, 8.9, -31.6],
        [-6, 9.16, -26],
      ],
      0.387,
    );
    stream(glassfish, 1580, 0.82, 0.26, [
      [0, 6.8, -27.62],
      [3.3, 6.37, -28.8],
      [3.4, 5.46, -32.1],
      [1.2, 5.75, -34.38],
      [-2.37, 6.19, -33.7],
      [-3.4, 7.22, -30.4],
      [-2.1, 7.32, -28.5],
    ]);
    // Two tighter clouds weave across the ladder and above the wheelhouse.
    stream(glassfish, 560, 0.56, -0.19, [
      [-2.65, 9.3, -27.85],
      [-1.3, 9.58, -28.55],
      [1.43, 9.51, -28.54],
      [2.66, 9.97, -27.77],
      [1.57, 10.35, -26.93],
      [-1.85, 10.15, -26.81],
    ]);
    stream(bigeyeSnapper, 315, 0.78, -0.337, [
      [-3.2, 11.73, -24.9],
      [-1.4, 11.85, -26.03],
      [1.69, 12.22, -25.8],
      [3.12, 12.07, -24.78],
      [1.93, 11.95, -23.6],
      [-1.34, 11.7, -23.41],
    ]);
    stream(batfish, 94, 1.36, 0.31, [
      [5.6, 10.16, -22.6],
      [7.8, 10.3, -27.4],
      [8.52, 9.3, -33],
      [12.6, 10, -34.7],
      [14.1, 11.96, -28.4],
      [10.8, 12, -23.4],
      [7.8, 11.87, -20.1],
    ]);
    stream(jack, 673, 2.26, -1.02, [
      [4, 10.6, -12.3],
      [10.5, 11.56, -15.4],
      [14.8, 14.2, -23.4],
      [14.2, 15.63, -36],
      [8.2, 15.18, -43],
      [0, 13.98, -45.5],
      [-9.6, 12.27, -42],
      [-14.7, 12.8, -32.5],
      [-14.2, 13.55, -20.2],
      [-8.4, 12.31, -13.1],
      [-3.2, 11.6, -11.6],
    ]);
    // Stern. A low cloud crosses the gap behind the cabins. A second
    // school turns back over the gun tubs and down the outside of the hull.
    stream(glassfish, 738, 0.68, -0.243, [
      [4, 19.55, -40.59],
      [2.4, 19.42, -39.95],
      [-2.5, 19.77, -39.88],
      [-4.2, 19.91, -40.82],
      [-1.62, 20.16, -41.93],
      [2.57, 19.65, -41.83],
    ]);
    stream(yellowtail, 1460, 1.78, 0.65, [
      [1.7, 16.96, -42.17],
      [10.4, 17.94, -43.1],
      [11.5, 19.95, -50.7],
      [6.4, 20.86, -54.4],
      [-6, 20.93, -54.2],
      [-11.1, 19.07, -49.8],
      [-9.55, 17.47, -43.1],
      [-4.4, 16.29, -41.4],
    ]);

    // The main deck, the forward cargo hatch and the bow mooring.
    stream(bigeyeSnapper, 2100, 1.35, -0.432, [
      [3.2, 18.7, -8.3],
      [3.8, 19.44, 1.7],
      [2.5, 19.92, 10.5],
      [3.1, 18.8, 18.9],
      [-0.7, 18.4, 22.6],
      [-4.36, 18.7, 17.2],
      [-3.2, 19.71, 6.02],
      [-4.26, 19.2, -5.48],
      [-2.5, 18.12, -11.4],
      [1.41, 18.5, -12.32],
    ]);
    stream(scissortail, 1750, 1.67, 0.64, [
      [3.98, 16.09, 19.4],
      [6, 16.2, 33.6],
      [8.2, 15.91, 42.7],
      [7.6, 15.1, 49],
      [-1.64, 15.5, 54],
      [-6.9, 16.3, 47.6],
      [-4.2, 16.67, 36],
      [-6.28, 16.3, 22.64],
      [-1.62, 17.3, 16],
    ]);
    stream(bigeyeSnapper, 1130, 1.15, 0.412, [
      [3.6, 19.63, 22.75],
      [3, 19.91, 29.91],
      [2.6, 18.55, 34.75],
      [-1.43, 18.35, 37.86],
      [-3.87, 18.52, 33.07],
      [-3.07, 19.98, 24.7],
      [-0.98, 19.44, 20.9],
    ]);
    stream(glassfish, 890, 0.72, 0.238, [
      [-4.2, 23.1, 52.84],
      [-2.9, 23.35, 52.07],
      [1.8, 23.52, 52.24],
      [4.7, 22.45, 53.7],
      [3.2, 22.61, 55.36],
      [-2.87, 22.64, 55.1],
    ]);
    // Silvery columns follow both hull flanks. The inner pass is deep,
    // level with the tank deck. The return pass climbs into open water.
    for (const side of [-1, 1]) {
      const path = [
        [11.65, 21.8, -12.2],
        [11.7, 24.2, 0.9],
        [11.55, 23.45, 15.74],
        [12.2, 22.6, 36.68],
        [9.22, 22.29, 48.8],
        [13.67, 19.66, 50.24],
        [17.1, 16.95, 40.65],
        [19.7, 16.4, 18.55],
        [16.78, 18.4, -5.6],
        [17.6, 19.2, -27.3],
        [12.41, 21.36, -38.2],
        [11.82, 22.46, -26.96],
      ].map(([x, d, z]) => [x * side, d, z]);
      stream(side < 0 ? fusilier : yellowtail, 2760, 1.92, side * 0.658, path);
    }
    // Small groups shelter at the hatch edges, leaving the interior open.
    channel(bigeyeSnapper, 37, 0.36, -14.23, 25.73, 1.14, 0.187);
    channel(bigeyeSnapper, 29, -0.62, 25.5, 25.8, 1.2, -0.19);
    surround(yellowBarracuda, 1, 53, 14.1, 10, -0.72, 524);
    pass(batfish, 13, 5, 1.1, 4.4, 0.32, 4);
    pass(barracuda, 80, 8, -2.7, 11, 0.92, 4);
  }
  if (site.index === 11) {
    surround(yellowtail, -10, -53, 10, 9, 0.62, 415);
    surround(jack, 7, -14, 15, 7.8, -0.84, 192);
    surround(snapper, -7, 9, 20, 4.6, 0.39, 301);
    surround(glassfish, 9, -22, 19, 3, 0.32, 1400);
    pass(batfish, 17, 5, 0.6, 3.4, 0.28, 2);
  }
  // Spread clouds of planktivores over the reef tops, chromis close to
  // cover and larger travelling shoals along the slopes and sandy margins.
  const local = [
    [snapper, scissortail, jack, yellowtail],
    [fusilier, jack, scissortail, batfish],
    [barracuda, yellowtail, jack, fusilier],
    [snapper, fusilier, batfish, scissortail],
    [yellowtail, jack, scissortail, snapper],
    [scissortail, fusilier, jack, barracuda],
    [yellowtail, scissortail, yellowBarracuda, jack],
    [yellowtail, batfish, yellowBarracuda, jack],
    [snapper, yellowBarracuda, yellowtail, fusilier],
    [snapper, scissortail, barracuda, jack],
    [batfish, snapper, yellowBarracuda, jack],
    [yellowtail, jack, snapper, fusilier],
    [yellowBarracuda, jack, yellowtail, scissortail],
    [snapper, batfish, butterfly, yellowtail],
    [butterfly, scissortail, yellowBarracuda, fusilier],
    [chromis, butterfly, snapper, fusilier],
    [batfish, snapper, yellowBarracuda, jack],
    [chromis, yellowtail, butterfly, snapper],
    [scissortail, snapper, butterfly, batfish],
    [yellowtail, fusilier, batfish, butterfly],
    [snapper, snapper, yellowBarracuda, jack],
    [yellowtail, batfish, snapper, butterfly],
    [batfish, yellowBarracuda, snapper, scissortail],
    [batfish, snapper, fusilier, spottedTrevally],
    [jack, scissortail, barracuda, yellowtail],
    [butterfly, snapper, fusilier, chromis],
    [jack, scissortail, barracuda, batfish],
    [spottedTrevally, fusilier, jack, barracuda],
    [snapper, butterfly, chromis, yellowtail],
    [chromis, butterfly, fusilier, snapper],
    [chromis, batfish, yellowtail, snapper],
    [fusilier, scissortail, yellowtail, jack],
    [batfish, barracuda, yellowtail, jack],
    [butterfly, snapper, chromis, fusilier],
    [batfish, chromis, scissortail, snapper],
    [snapper, butterfly, yellowtail, fusilier],
    [jack, yellowtail, butterfly, scissortail],
    [yellowBarracuda, jack, fusilier, barracuda],
    // The 2020 Losin census found abundant small fish and a much
    // smaller share of large predators. Keep jacks on occasional passes.
    [scissortail, chromis, yellowtail, yellowband],
    [fusilier, chromis, yellowband, batfish],
    null, // Hardeep uses the dedicated wreck paths.
    [yellowband, scad, bigeyeSnapper, chromis],
    [scad, yellowband, snapper, jack],
    [schoolingBanner, yellowtail, chromis, bigeyeSnapper],
    [yellowtail, batfish, jack, yellowBarracuda],
    [creole, yellowSnapper, scissorDamsel, jack],
    [jack, creole, scissorDamsel, yellowSnapper],
    [yellowSnapper, jack, creole, scissorDamsel],
    [jack, yellowtail, fusilier, barracuda],
    [jack, barracuda, jack, chromis],
    [chromis, butterfly, yellowtail, fusilier],
    [surgeon, batfish, yellowtail, butterfly],
    [surgeon, jack, barracuda, yellowtail],
  ][site.index] ?? [snapper, fusilier, yellowtail, jack];
  if (site.index >= 12 && site.index !== 40) {
    const sign = site.index % 2 ? 1 : -1;
    if (site.index === 52) {
      pass(surgeon, 13, 7, 1.8, 5, 0.38, 1.3, 0.2);
    } else if (site.index === 48) {
      pass(greyReef, 1, 5.8, 1.1, 11, 0.86, 0.3, 0.05);
      pass(greyReef, 1, 10, 2.4, 13, -0.94, 1.8, -0.23);
      pass(barracuda, 76, 16, 3.7, 9.3, -0.81, 4.6, 0.48);
    } else if (site.index === 51) {
      pass(surgeon, 54, 4.2, 1.15, 3.8, -0.42, 1.6, -0.38);
      pass(butterfly, 34, 6.4, 2.2, 4.1, 0.34, 2.8, 0.23);
      pass(jack, 64, 14.8, 3.2, 7.6, 0.74, 6.1, 0.35);
    } else
      pass(
        local[0],
        local[0] === butterfly ? 8 : local[0].batfish ? 13 : 78,
        6,
        1.3,
        5,
        -sign * 0.46,
        1.4,
        0.2,
      );
    if (site.index !== 52) {
      pass(
        local[1],
        local[1] === butterfly ? 6 : local[1].batfish ? 10 : 54,
        10,
        -1.2,
        7,
        sign * 0.57,
        3,
        0.5,
      );
      surround(
        local[2],
        sx,
        sz,
        depth + 2,
        8,
        sign * 0.6,
        local[2] === butterfly ? 22 : local[2].batfish ? 34 : 280,
      );
      if (site.index === 45)
        surround(silversides, sx, sz, depth - 1.6, 5.1, 0.41, 1470);
      else if (!pacific)
        surround(glassfish, sx, sz, depth + 1.3, 6.2, 0.32, 820);
    }
    if ([20, 21, 22, 26].includes(site.index))
      school(leopard, 1, sx + 6, sz, heading, site.maxDepth, 5, 0.51, 2, 2.43);
  }
  // Regional observations in docs/references-*.md guide these contrasts.
  // Each row is [fish near the featured view, number, speed, crossing
  // distance, number of other populated reef patches]. Game counts only.
  // Turbid rubble and quiet channels leave the bustle on the outer slopes.
  const [feature, number, cruise, reach, patches] = [
    [glassfish, 1060, 0.31, 3.4, 34],
    [fusilier, 420, -0.47, 4.1, 31],
    [chromis, 95, 0.27, 3.1, 29],
    [orangeTrigger, 1, 0.26, 3.8, 18],
    [butterfly, 4, -0.24, 2.55, 22],
    [grouper, 1, 0.17, 3.4, 20],
    [scad, 0, 0, 0, 26],
    [barracuda, 126, -0.74, 5.4, 33],
    [yellowtail, 420, 0.63, 4.5, 29],
    [scad, 0, 0, 0, 18],
    [snapper, 0, 0, 0, 26],
    [chromis, 0, 0, 0, 18],
    [chromis, 220, 0.33, 3.4, 33],
    [butterfly, 8, -0.24, 2.35, 26],
    [butterfly, 3, 0.22, 2.08, 24],
    [chromis, 23, 0.21, 2.4, 23],
    [chromis, 0, 0, 0, 24],
    [scissortail, 26, 0.34, 3.35, 19],
    [butterfly, 3, 0.17, 2.55, 23],
    [banner, 3, 0.22, 3.47, 22],
    [butterfly, 2, 0.21, 2.82, 24],
    [chromis, 36, -0.24, 3.3, 25],
    [chromis, 41, 0.24, 2.61, 27],
    [batfish, 4, 0.24, 3.14, 19],
    [chromis, 25, -0.24, 2.09, 24],
    [yellowtail, 43, 0.39, 3.33, 28],
    [glassfish, 885, -0.24, 2.83, 23],
    [scissortail, 63, 0.64, 5.1, 26],
    [chromis, 14, 0.16, 2.8, 23],
    [butterfly, 3, 0.21, 3.14, 25],
    [bigeyeSnapper, 29, 0.34, 2.79, 24],
    [chromis, 27, 0.21, 3.37, 22],
    [chromis, 264, 0.34, 3.82, 29],
    [glassfish, 435, 0.31, 3.13, 23],
    [chromis, 256, -0.32, 3.77, 28],
    [bigeyeSnapper, 33, 0.27, 3.01, 24],
    [yellowtail, 152, 0.59, 4.36, 27],
    [jack, 47, -0.74, 4.9, 31],
    [jack, 5, 0.89, 5.12, 32],
    [yellowtail, 72, 0.55, 5.33, 31],
    [glassfish, 0, 0, 0, 13],
    [yellowband, 382, 0.43, 4.2, 31],
    [scad, 642, -0.58, 4.7, 32],
    [schoolingBanner, 28, 0.32, 4, 27],
    [yellowtail, 0, 0, 0, 16],
    [silversides, 643, 0.25, 3.75, 18],
    [creole, 96, 0.36, 8.75, 31],
    [jack, 37, -0.83, 12.4, 24],
    [barracuda, 29, -0.67, 8.5, 25],
    [jack, 155, -0.72, 7.2, 33],
    [scissortail, 245, 0.56, 5, 23],
    [spottedTrevally, 58, 0.78, 7.2, 33],
    [surgeon, 0, 0, 0, 24],
  ][site.index];
  if (number) {
    const [, vx, vd, vz, h, pitch] = specials[site.index];
    for (let j = 0; j < 8; j++) {
      const bearing = h + (j % 2 ? 1 : -1) * Math.floor((j + 1) / 2) * 0.195;
      const distance = reach * (1 - 0.044 * j);
      const px = vx + sin(bearing) * distance,
        pz = vz - cos(bearing) * distance;
      const d = vd - Math.tan(pitch) * distance - 0.33;
      const r = min(
        7.4,
        max(0.83, feature.length * 3.1 + Math.sqrt(number) * 0.19),
      );
      if (
        school(feature, number, px, pz, bearing + Math.PI, d, r, cruise, 1.45)
      )
        break;
    }
  }
  if (site.index === 40) {
    // The light catches small fish around the broken foremast. Leave
    // the open part of the hold dim between sheltered feeding pockets.
    stream(glassfish, 1240, 0.69, 0.29, [
      [6.6, 17.16, -23.1],
      [8.1, 16.6, -26.8],
      [11.9, 16.93, -27.2],
      [14.4, 17.8, -23.3],
      [13.2, 18.64, -18.4],
      [8.9, 18.32, -17.8],
      [7.1, 17.69, -19.6],
    ]);
    stream(batfish, 21, 0.76, -0.28, [
      [-7.8, 16.86, -12],
      [-7.3, 17.6, -23],
      [-8.8, 18.4, -30.9],
      [-12, 18.8, -28],
      [-12.3, 17.8, -18],
      [-10.7, 17.1, -8],
    ]);
  }
  if (site.index === 9) {
    stream(scad, 1970, 1.18, 0.59, [
      [5, 10.9, 9],
      [11, 11.1, -3],
      [15, 12.4, -12],
      [19, 14.9, -9],
      [17.4, 13.48, 6],
      [12, 11.41, 16],
      [6, 10.66, 15],
    ]);
  }
  if (site.index === 11) {
    stream(chromis, 217, 0.89, -0.28, [
      [5.1, 17.22, -21],
      [4.3, 16.46, -16.4],
      [1.7, 14.38, -12.81],
      [-3.1, 14.48, -14.4],
      [-5.7, 16.3, -19.4],
      [-2.27, 16.18, -23.5],
      [2.4, 17, -23.6],
    ]);
  }

  for (let j = 0; j < patches; j++) {
    const [x, z, rx, rz] = site.reefs[j % site.reefs.length];
    for (const type of pacific
      ? [scissorDamsel, local[j % local.length]]
      : [glassfish, chromis, local[j % local.length]]) {
      const small =
        type === scissorDamsel || type === glassfish || type === chromis;
      const n = pacific
        ? small
          ? 89
          : type === yellowSnapper
            ? 28
            : 65
        : type === glassfish
          ? 278
          : type === chromis
            ? 51
            : type.batfish
              ? 9
              : type === schoolingBanner
                ? 17
                : 102;
      const r =
        type === scissorDamsel
          ? 1.89
          : type === glassfish
            ? 2.55
            : type === chromis
              ? 1.4
              : 5.8 + random() * 4;
      const speed =
        (random() < 0.5 ? 1 : -1) * min(0.91, 0.126 + type.length * 1.55);
      for (let attempt = 0; attempt < 9; attempt++) {
        const theta = TAU * random();
        const shift = (small ? 0.66 : 1.13) + attempt * 0.19;
        const u = x + sin(theta) * shift * (rx + 1.6),
          v = z - cos(theta) * shift * (rz + 1.6);
        if (hypot(u, v) + r * 1.3 > site.radius) continue;
        const preferred = small
          ? site.maxDepth
          : -bottom(u, v) * (0.62 + 0.32 * random());
        if (
          school(
            type,
            n,
            u + r * sin(theta),
            v - r * cos(theta),
            theta,
            preferred,
            r,
            speed,
            random() * 32,
          )
        )
          break;
      }
    }
  }
  // Small roving groups patrol the blue water past the outer reef edges.
  for (let i = 0; i < 35; i++) {
    const a = 2.4 * i,
      r = site.radius * (0.33 + 0.48 * random());
    const x = sin(a) * r,
      z = -cos(a) * r;
    const type = pacific
      ? i % 2
        ? jack
        : creole
      : [yellowBarracuda, jack, spottedTrevally, scissortail][i % 4];
    school(
      type,
      losin && type === jack ? 9 : type === spottedTrevally ? 12 : 58,
      x,
      z,
      a,
      min(34, -bottom(x, z) * (0.5 + 0.39 * random())),
      7 + random() * 6,
      (i % 2 ? 1 : -1) * (0.69 + random() * 0.23),
      random() * 30,
    );
  }

  // Give each small group a short home range. Distribute the pairs and
  // grazers across individual coral heads as well as named landmarks.
  const speciesHere = pacific
    ? [
        kingAngel,
        finescale,
        scissorDamsel,
        leopardGrouper,
        creole,
        yellowSnapper,
      ]
    : reefResidents(site);
  // The broad anemone carpet and the narrow Elephant Head passage need
  // finer home ranges than the scattered coral heads on the other reefs.
  if (site.index === 6) {
    // A shoal flows down the west face, doubles back below itself, then
    // fans across the western lip of the anemone garden. One smaller
    // stream reaches the mooring while leaving blue water to the north.
    stream(scad, 26540, 1.63, 0.612, [
      [-14.14, 14.37, 17.73],
      [-14.39, 14.06, 12.7],
      [-15.2, 14.01, 6.12],
      [-18.51, 13.47, 4.72],
      [-20.16, 14.2, 8.71],
      [-17.8, 14.97, 15.34],
      [-17.85, 16.3, 21.75],
      [-16.7, 15.3, 26.85],
      [-13.7, 13.26, 28.41],
      [-11.28, 12.68, 26.6],
      [-12.85, 13.2, 21.5],
    ]);
    stream(scad, 8850, 1.13, -0.53, [
      [-12.77, 12.42, 21.54],
      [-7.91, 11.38, 19.25],
      [-3.81, 10.85, 21.39],
      [0.17, 11.03, 24.17],
      [-0.09, 11.09, 26.2],
      [-5.1, 11.78, 27.44],
      [-10.15, 12.51, 28.2],
      [-13.38, 12.55, 25.33],
    ]);
    channel(banner, 7, 3.2, 15, 11.66, 1.48, 0.158);
    channel(bluebar, 4, 0.8, 15.8, 12.16, 1.08, -0.183);
    channel(moon, 4, 4.2, 10.9, 12.76, 2.04, 0.447);
    channel(titan, 1, 5.4, 13.8, 12.34, 1.39, -0.195);
    channel(copper, 2, 2.3, 19.6, 12.14, 1.21, 0.141);
    channel(blueRing, 2, 2.4, 6.3, 13.19, 1.57, -0.194);
    channel(amberTrigger, 2, -0.3, 0.8, 14.3, 1.27, 0.211);
    channel(harlequin, 1, 18.7, -29.3, 23.41, 0.83, 0.094);
    channel(banner, 5, -31.8, 74.3, 10.8, 1.72, 0.187);
  }
  if (site.index === 3) {
    channel(emperor, 1, 1.52, 23.9, 12.6, 0.96, 0.178);
    channel(powder, 7, -1.23, 20.23, 13.98, 1.36, -0.224);
    channel(banner, 4, 0.32, 17.27, 16.81, 1.11, 0.152);
    channel(oriental, 3, -0.32, 11.67, 18.26, 0.96, -0.146);
    channel(copper, 2, 0.22, 0.48, 17.75, 0.45, 0.114);
    channel(orangeTrigger, 1, 21.6, -6.83, 20.73, 0.84, -0.159);
  }
  if (site.index === 40) {
    pass(batfish, 16, 6.3, 0.8, 4.8, 0.3, 4);
    pass(barracuda, 38, 13, -2, 9, 0.65, 4);
    pass(blueRing, 2, 6, 1, 3, 0.22, 4);
    surround(glassfish, 4, -22, 14.6, 3.5, 0.21, 935, 6);
    surround(snapper, 6, -29, 16, 4.5, 0.39, 255, 5);
    surround(jack, -10, 19, 15, 8, 0.78, 73);
    channel(glassfish, 90, 1.45, -18.6, 21.56, 0.61, 0.11);
    channel(copper, 1, 9.4, -12.88, 26.35, 0.65, 0.097, 0.166);
    // Two solitary groupers in the shadow of the open holds.
    channel(grouper, 1, 1.32, -13.65, 21.88, 0.81, 0.16, 1.09);
    channel(grouper, 1, 1.35, 13.63, 21.79, 0.93, -0.17, 0.93);
  }
  if (site.index === 21)
    channel(bigeyeSnapper, 22, -43, 39.6, 24.25, 0.41, 0.149);
  if (site.index === 26) surround(glassfish, -9, -50, 17, 2.25, 0.26, 1700, 6);
  if (site.index === 32)
    surround(chromis, sx + 2, sz - 5, depth + 1.1, 3.7, 0.26, 410, 5);
  if (site.index === 33)
    surround(glassfish, sx, sz - 4, depth + 1, 2.49, 0.31, 639, 5);
  if (site.index === 36) pass(yellowtail, 127, 6, 1.6, 5, 0.46, 3);
  if (site.index === 37) pass(jack, 107, 7.2, 0.55, 7.4, -0.72, 3);
  if (site.index === 11) channel(banner, 3, 4.7, -19, 17.37, 1.42, 0.19);
  if (site.index === 28) {
    surround(glassfish, -7, -8, 4.32, 3.75, 0.24, 790, 5);
    pass(yellowtail, 61, 5.7, 0.27, 3.6, 0.43, 1.62);
  }
  if (site.index === 34) pass(chromis, 263, 5.5, 1.25, 4.3, 0.31, 1.8);
  if (site.index === 35) channel(grouper, 1, -24, -12, 6.1, 2.6, 0.19);
  if (site.index === 38) pass(giantTrevally, 2, 6.5, 0.46, 8, 0.88, 1.5);
  const groups = max(51, site.reefs.length * 2 + 10);
  for (let j = 0; j < groups; j++) {
    const species = speciesHere[j % speciesHere.length];
    const num =
      species === hongKong && site.index === 16
        ? 23
        : species.count <= 2
          ? species.count
          : Math.round(species.count * (0.78 + 0.55 * random()));
    const speed =
      (random() < 0.5 ? -1 : 1) *
      (species.cruiseSpeed ??
        (species.graze ? 0.089 : 0.116) +
          species.length * 0.376 +
          random() * 0.044);
    const r = (species.wideTurns || num > 11 ? 2.4 : 1.04) + random() * 1.23;
    const entry = j < 6;
    const byPoint = j >= 6 && j < 6 + site.points.length * 3;
    let cx = sx,
      cz = sz,
      rx = 3 + j,
      rz = rx;
    if (byPoint) {
      const point = site.points[(j - 6) % site.points.length];
      cx = point[1];
      cz = point[3];
      rx = rz = 2.3 + random() * 4.6;
    } else if (!entry) {
      [cx, cz, rx, rz] =
        site.reefs[(j - 6 - site.points.length * 3) % site.reefs.length];
      const scale = 0.22 + 0.63 * random();
      rx *= scale;
      rz *= scale;
    }
    for (let attempt = 0; attempt < 10; attempt++) {
      const angle =
        entry && attempt === 0
          ? heading + (j % 2 ? -0.5 : 0.34) * (1 + 0.28 * j)
          : random() * TAU;
      const x = cx + sin(angle) * (rx + attempt * 1.29);
      const z = cz - cos(angle) * (rz + attempt * 1.29);
      if (hypot(x, z) + r * 1.3 > site.radius) continue;
      // Avoid extending shallow-water residents out into deep sand.
      if (!entry && attempt < 7 && -bottom(x, z) > min(31, site.maxDepth - 1.1))
        continue;
      const a = entry ? angle : random() * TAU;
      const d =
        entry && j < 3
          ? depth + 1.36 + j * 0.52
          : species === pyramid
            ? -bottom(x, z) * 0.76
            : site.maxDepth;
      if (
        school(
          species,
          num,
          x + sin(a) * r,
          z - cos(a) * r,
          a,
          d,
          r,
          speed,
          random() * 19,
        )
      )
        break;
    }
  }

  // Sattakut on an unusually busy day. Schools bend around the two guns
  // and the bridge in separate layers. Positions below use x, depth, z.
  // The density slider thins each stream independently. See docs/sattakut.md.
  if (site.index === 11) {
    stream(
      snapper,
      2570,
      1.18,
      0.33,
      [
        [4.3, 17.65, -17.1],
        [1.4, 17.45, -16.3],
        [-2.9, 17.8, -16.7],
        [-5.1, 18.2, -18.8],
        [-5.1, 18.8, -22.6],
        [-2.3, 18, -24.2],
        [0.8, 17.9, -23.8],
        [3.2, 18.4, -22.7],
        [5.4, 18.25, -20],
      ],
      0.203,
    );
    stream(
      bigeyeSnapper,
      2460,
      1.22,
      0.32,
      [
        [6.4, 18.7, -15.9],
        [6.3, 19.2, -10.5],
        [6, 19.5, -4],
        [6.35, 20.6, 1.5],
        [8.7, 20.75, 5.8],
        [10.3, 19.4, 1.1],
        [9.8, 18.3, -5.9],
        [10.5, 17.7, -12.2],
        [9, 17.9, -16.7],
      ],
      0.198,
    );
    stream(
      fusilier,
      2850,
      1.37,
      0.64,
      [
        [-6.8, 15.8, -12.2],
        [-2.7, 14.4, -14.9],
        [2.1, 14.1, -14.1],
        [6.1, 14.8, -10.9],
        [7.2, 15.1, -5.3],
        [6.5, 15, 3.4],
        [2.7, 13.2, 9.5],
        [-3.5, 12.9, 10.2],
        [-6.3, 13.4, 5.7],
        [-7, 14.2, -0.2],
        [-8.3, 15.4, -7.3],
      ],
      0.237,
    );
    stream(
      yellowtail,
      2030,
      1.2,
      0.56,
      [
        [-7, 19.3, -11.2],
        [-10.6, 18, -7.6],
        [-10.5, 17.6, -0.9],
        [-10.6, 17.25, 8.4],
        [-8.8, 18.5, 15.1],
        [-6.35, 20.4, 12.5],
        [-6.15, 20.8, 6.3],
        [-6.45, 19.8, 0.9],
        [-6.16, 20.1, -6.2],
      ],
      0.224,
    );
    stream(
      yellowBarracuda,
      462,
      1.36,
      0.58,
      [
        [12.2, 14.6, -19.7],
        [12.3, 14.5, -6.1],
        [10.3, 13.3, 9.4],
        [5.4, 13.8, 15.4],
        [-1.7, 13.6, 17.1],
        [-8.5, 13.3, 13.3],
        [-11.2, 12, -6.1],
        [-9.5, 11.4, -20.7],
        [-1.4, 12.2, -24],
        [7.8, 13.5, -23],
      ],
      0.29,
    );
    stream(
      snapper,
      1250,
      1.07,
      0.38,
      [
        [-4.4, 18.6, 16.3],
        [-5.5, 19.8, 21.7],
        [-3.5, 20.25, 24.5],
        [2.1, 20.4, 24.9],
        [5.3, 19.3, 22.1],
        [4.6, 18.7, 16.7],
        [1.2, 18.5, 15.4],
        [-2.1, 18.45, 15.2],
      ],
      0.218,
    );
  }

  // Small sheltered patrols inside the hull. The open-water terrain
  // sampler only sees the upper deck, so use surveyed-in-game clearances.
  function shelter(x, depth, z, rx, rz, length, phase) {
    const route = shoalRoute(
      [
        [x, depth, z - rz],
        [x + rx * 0.79, depth - 0.052, z - rz * 0.77],
        [x + rx, depth - 0.1, z + rz * 0.26],
        [x + rx * 0.38, depth, z + rz],
        [x - rx * 0.67, depth + 0.08, z + rz * 0.71],
        [x - rx, depth + 0.03, z],
        [x - rx * 0.65, depth, z - rz * 0.68],
      ],
      0,
    );
    school(
      grouper,
      1,
      x,
      z,
      0,
      depth,
      route.radius,
      0.124 * length,
      1.2 - (phase * TAU * route.radius) / (0.124 * length),
      length,
      floor,
      route,
    );
  }
  if (site.index === 9) shelter(1.8, 24.1, 23, 1.1, 0.62, 0.97, 0.11);
  if (site.index === 10) shelter(2.6, 26.5, 3.1, 1, 0.78, 1.15, 0.49);
  if (site.index === 11) {
    shelter(0.1, 26, -0.55, 0.4, 0.57, 0.86, 0);
    shelter(2.31, 25.67, 2.96, 0.2, 0.22, 0.42, 0.28);
  }

  // Losin reef survey, Appendix A (see docs/fish.md). Fusiliers forage
  // above the coral in a broad ribbon. Faster rainbow runners cross the
  // ribbon in small groups and peel away over open water. In both sectors
  // the staging leaves a vertical gap below the boat.
  if (site.index === 38) {
    stream(yellowband, 1510, 1.31, 0.54, [
      [4, 4.75, 20],
      [-5, 4.1, 19],
      [-16, 5.4, 23],
      [-24, 6.1, 19],
      [-20, 5.7, 12],
      [-9, 4.4, 11],
      [-2, 3.8, 14],
      [8, 4, 14],
      [18, 4.6, 19],
      [22, 5.8, 27],
      [15, 5.25, 29],
    ]);
    school(runner, 17, 2, 24, -0.62, 4.9, 6.6, 1.16, 2.8);
    school(runner, 12, -26, 6, 0.83, 4.6, 11, -0.98, 7);
    school(jack, 106, -2, 19, 0.67, 5.15, 5.7, 0.77, 1.6);
  }
  if (site.index === 39) {
    stream(yellowband, 1370, 1.43, -0.51, [
      [-19, 5.8, 9],
      [-12, 5.2, 6],
      [-5, 4.65, 6],
      [6, 5.6, 3],
      [13, 5.1, -4],
      [9, 4.7, -9],
      [-2, 5.4, -6],
      [-11, 4.3, -3],
      [-24, 5.1, -5],
      [-30, 6.2, 2],
      [-26, 6.4, 10],
    ]);
    school(runner, 21, -12, 5, 0.37, 5.2, 6.8, -1.09, 2.2);
    school(runner, 9, 12, 23, -0.95, 5.3, 10, 1.26, 11);
    school(jack, 83, -8, 12, -0.71, 5.5, 6.7, -0.84, 6.4);
  }
  // Smaller feeding groups around the shark habitats of Koh Tao and Phi
  // Phi. Automatic terrain clearance keeps them off emergent rock.
  if (site.index === 16)
    school(yellowband, 243, -38, 1, 0.99, 4.1, 5.7, 0.44, 1.7);
  if (site.index === 17)
    school(yellowband, 187, -16, -20, -0.38, 3.4, 4.8, -0.49, 4.3);
  if (site.index === 20)
    school(yellowband, 357, -19, 51, -0.31, 4.7, 6.9, 0.52, 1);
  if (site.index === 21)
    school(yellowband, 288, 32, 21, 0.18, 4.1, 5.3, -0.48, 3);

  // See docs/new-fish.md. The paired islets share species records. In
  // game, currents carry the densest schools over different features.
  if (site.index === 41) {
    stream(yellowband, 1780, 1.17, 0.49, [
      [-21, 5.1, 24],
      [-12, 5.8, 28],
      [-3, 5.6, 27],
      [7, 5.1, 24],
      [9, 4.55, 20],
      [2, 4.86, 19],
      [-8, 4.82, 20],
      [-18, 4.6, 19],
      [-23, 4.92, 21],
    ]);
    stream(scad, 3820, 1.25, -0.51, [
      [-5, 8.4, 34],
      [3, 8.1, 32],
      [11, 9.1, 34],
      [14, 9.9, 40],
      [9, 9.5, 44],
      [-2, 8.9, 43],
      [-11, 8.4, 39],
      [-10, 7.8, 36],
    ]);
    surround(bigeyeSnapper, 26, 12, 9.4, 4.2, 0.39, 528);
    // Thai Scuba reports large fusilier schools at the southern black corals.
    // Yellowbacks represent a documented Gulf species. Local species mix,
    // circuit and count are illustrative.
    // https://thai-scuba.com/wp/project/ko-ran-ped-gallery/
    // https://www.fishbase.se/country/CountrySpeciesSummary.php?c_code=764&id=927
    stream(fusilier, 744, 0.71, 0.63, [
      [-21, 12, 44.5],
      [-16, 12.3, 44],
      [-11, 12.15, 43],
      [-7, 12.8, 43],
      [-5, 13.4, 46],
      [-7, 12.7, 49],
      [-13, 11.2, 52],
      [-19, 11.4, 51],
      [-23, 11.8, 48],
    ]);
  }
  if (site.index === 42) {
    // Blue Royal lists a shoal in Light Cave, separately from the heart.
    // Scad are an island-pair proxy. Counts and routes are illustrative.
    stream(
      scad,
      320,
      0.38,
      0.32,
      [
        [6.44, 12.97, -2.6],
        [7.14, 12.31, -3.76],
        [8.46, 12.02, -4.03],
        [9.57, 12.19, -3.68],
        [10.11, 12.41, -2.77],
        [9.54, 12.63, -1.89],
        [8.18, 12.8, -2.18],
        [7.13, 13.1, -1.73],
      ],
      0.115,
    );
    // A pair works along the lower wall, away from the centre of the shoal.
    stream(hongKong, 2, 0.09, 0.145, [
      [7.21, 13.67, -4.33],
      [8.36, 13.46, -4.55],
      [9.21, 13.62, -4.34],
      [8.71, 13.86, -3.95],
      [7.63, 13.78, -3.82],
    ]);
    // A larger curtain across the approach.
    stream(scad, 4780, 1.12, 0.54, [
      [-8, 6.7, 17],
      [-3, 8.1, 15],
      [3, 8.36, 15.5],
      [8, 7.22, 17.4],
      [10, 6.47, 20.8],
      [5, 6.99, 23.4],
      [-3, 7.82, 23.3],
      [-10, 6.84, 21.1],
    ]);
    stream(yellowband, 1620, 1.17, -0.49, [
      [-9, 6.8, -19],
      [-4, 7.4, -16],
      [3, 8.83, -15.6],
      [9, 7.76, -18],
      [9.3, 7.1, -22],
      [4, 8.1, -24.5],
      [-2.8, 7.38, -25],
      [-9, 7.13, -23.5],
    ]);
    surround(snapper, 25, -9, 10.35, 5.5, 0.35, 610);
  }
  if (site.index === 43) {
    // Loose batfish above the fan-covered eastern rocks, turning out
    // towards the bannerfish before returning to the edge of the wall.
    stream(batfish, 9, 1.25, 0.23, [
      [7, 8.5, -9],
      [8, 9.4, -3],
      [7.6, 8.7, 7],
      [6.2, 9.8, 15],
      [7.8, 10.8, 21],
      [11, 10.3, 18],
      [10.4, 9.9, 8],
      [11.2, 9.2, -1],
      [9.3, 9.1, -8],
    ]);
    surround(schoolingBanner, 18, 19, 10.4, 4.9, 0.34, 124, 5);
    surround(yellowtail, 22, 4, 11.2, 6.4, -0.49, 781);
    school(grouper, 1, 25.2, 10, 0, 17.58, 2.38, 0.16, 0, 0.68);
  }
  if (site.index === 44) {
    // Opposing schools run along the channel, then split at the bows.
    // Leave room for the masts and open wheelhouses.
    for (const sign of [-1, 1]) {
      stream(yellowtail, sign < 0 ? 1180 : 874, 1.16, sign * 0.52, [
        [sign * 8, 12.7, -8],
        [sign * 9, 13.55, 4],
        [sign * 11, 13.1, 14],
        [sign * 16, 12.3, 18.9],
        [sign * 21, 12.1, 14],
        [sign * 21.6, 11.95, -6],
        [sign * 19, 12.2, -16.6],
        [sign * 12.3, 12.9, -19],
        [sign * 8.8, 12.8, -15],
      ]);
      stream(glassfish, 684, 0.47, 0.21, [
        [sign * 10.4, 15.6, -6],
        [sign * 10.3, 15.38, -3],
        [sign * 10.45, 15.2, -1],
        [sign * 9.25, 15.7, -1.6],
        [sign * 8.9, 16, -4],
        [sign * 9.1, 15.64, -7],
      ]);
      school(batfish, 11, sign * 7.4, -5, 0, 11.6, 2.4, 0.24, 0);
      school(java, 14, sign * 7, 7, 0, 14.7, 1.9, 0.22, 0);
    }
    school(yellowBarracuda, 154, 3, -6, 0, 8.8, 8.4, 0.63, 1);
    school(jack, 46, 1, 4, 0.85, 10.3, 5.8, -0.74, 1.7);
    shelter(-15, 15.45, 1, 0.78, 0.28, 0.77, 0.12);
  }

  // Occasional second age classes and species alongside the regular reef
  // schools. Each juvenile occupies a separate small shelter at the reef,
  // with a bottom-following path and a slow rocking motion.
  if ([15, 17, 35].includes(site.index)) {
    const distance = site.index === 15 ? 4.3 : 2.7;
    for (const offset of [0.57, -0.57, 1.32, -1.32, 2.68, -2.68]) {
      const bearing = heading + offset;
      const x = sx + sin(bearing) * distance,
        z = sz - cos(bearing) * distance;
      if (-bottom(x, z) > 10) continue;
      if (school(youngPinnate, 1, x, z, bearing, 9.1, 0.67, 0.071, 1.3)) break;
    }
  }
  if (site.index === 1) pass(runner, 14, 12, -2, 11, 1.04, 6.4, 0.74);
  if (site.index === 2) pass(longfin, 13, 7, 1.2, 4.6, 0.24, 2.3, -0.92);
  if (site.index === 6)
    school(orbicular, 7, 11, 17, 0.43, 11.9, 3.4, -0.21, 3, 0.298);
  if (site.index === 7)
    school(orbicular, 9, -27, 1, 0.36, 11.7, 4.1, 0.24, 1, 0.312);
  if (site.index === 10)
    school(longfin, 8, 12, 2, 0.39, 13.8, 4.1, -0.23, 7, 0.284);
  if (site.index === 11)
    school(orbicular, 5, 6, -17, 0.13, 15.6, 3.1, 0.19, 3, 0.283);
  if (site.index === 12) {
    pass(longfin, 18, 6.2, 1.1, 4.3, 0.21, 4, 0.42);
    pass(runner, 21, 9, -1.7, 10, 1.24, 15, -0.39);
  }
  if (site.index === 15) pass(longfin, 4, 5.1, 0.8, 2.5, 0.22, 3.1, 0.63);
  if (site.index === 24) pass(orbicular, 12, 5.4, 0.9, 3.7, 0.24, 4, 0.11);
  if ([25, 26].includes(site.index))
    pass(schoolingBanner, 18, 6.5, 0.8, 4.1, 0.32, 4.8, 0.2);
  if (site.index === 33) pass(orbicular, 5, 4.5, 0.6, 3.1, 0.23, 2.1, -0.38);
  if (site.index === 38) pass(longfin, 7, 6, 1.4, 3.8, 0.23, 3, 0.61);
  // Pelagics use long, terrain-checked crossings, with no grazing stops.
  // Keep these additions after the seeded reef schools. See docs/tuna.md.
  if (site.index === 2) school(dogtooth, 6, -3, 25, 2.94, 7.25, 19, 1.72, 22);
  if (site.index === 6) school(tuna, 4, -4, 15, -2.9, 9.6, 22, -1.54, 16);
  // A single manta takes the long offshore arc past the western ridge.
  // It stays beyond entry visibility and never accompanies the shark.
  if (site.index === 38) school(ray, 1, -49, 43, 2, 10.4, 28, 1.09, 67, 4.1);

  // Inferred paths for the schools seen in docs/references-schools.md.
  // Leave the exposed outer water at Hin Muang relatively clear.
  if (site.index === 5)
    pass(bigeyeSnapper, 159, 5.35, 1.2, 4.16, 0.41, 0, 0.32);
  if (site.index === 0) {
    pass(bigeyeSnapper, 145, 7.75, 1.08, 5.2, -0.42, 2, 0.46);
    pass(lutjanusBiguttatus, 54, 8.5, 2.5, 4.9, 0.43, 4, 0.15);
  }
  if (site.index === 22) {
    pass(bigeyeSnapper, 268, 6.3, 1.36, 4.88, 0.38, 1, 0.17);
    pass(lutjanusBiguttatus, 97, 8.3, 2.28, 3.97, -0.46, 4, -0.28);
  }

  // Additional species from the Thai surveys use one group per suitable
  // reef. Generate these after the established schools to preserve their
  // random sequence. The limits are habitat choices, not range records.
  const reefFish = residents.filter(
    (f) => f.reefRange && f.sites.includes(site.index),
  );
  if (reefFish.length) {
    const patches = (scene.userData.colonies ?? []).filter(
      (c) =>
        c.speciesIndex === 2 || c.speciesIndex === 4 || c.speciesIndex === 8,
    );
    for (const fish of reefFish) {
      if (site.index === 11 && fish.name === "Great barracuda") {
        const [, x, depth, z] = site.points[4];
        if (school(fish, 1, x, z, 0.26, depth - 0.55, 7.6, 0.45, 1.4)) continue;
      }
      if (losin && fish === reticulateDascyllus) {
        // Small, separated refuges at hard coral heads. Keep the tiny
        // fish close to cover even when other shoals sweep overhead.
        const scatter = generator(13673 + site.index);
        const refuges = [];
        const centers = [[null, sx, 0, sz], ...site.points];
        for (let i = 0; i < 180 && refuges.length < 24; ++i) {
          const [, cx, , cz] = centers[i % centers.length];
          const a = scatter() * TAU;
          const r = 1 + scatter() * 14;
          const tx = cx + r * cos(a),
            tz = cz + r * sin(a);
          let best = 25,
            anchor;
          for (const { p, speciesIndex } of patches) {
            if (speciesIndex === 8 || p.y > -6 || p.y < -22) continue;
            const d = (p.x - tx) ** 2 + (p.z - tz) ** 2;
            if (d >= best) continue;
            best = d;
            anchor = p;
          }
          if (!anchor || refuges.some((p) => p.distanceToSquared(anchor) < 8))
            continue;
          const count = 12 + Math.floor(scatter() * 16);
          if (
            school(
              fish,
              count,
              anchor.x,
              anchor.z,
              a,
              -anchor.y - 1.02,
              0.82,
              fish.cruiseSpeed,
              scatter() * 8,
            )
          )
            refuges.push(anchor);
        }
        if (refuges.length) continue;
      }
      const pick = generator(7747 + site.index * 317 + fish.style * 19);
      const [shallow, deep] = fish.reefRange;
      const radius = fish.homeRadius;
      const clearance = fish.graze ? 0.69 : 1.05;
      // Try several colonies around the entry and nearby landmarks. On
      // reefs with little coral, search the rocky substrate directly.
      for (let i = 0; i < 48; i++) {
        // Distribute the island census over several stations instead
        // of stacking dozens of species in the first few metres.
        const aroundEntry = i < 13 && (!losin || fish.style % 4 === 0);
        const a = pick() * TAU;
        const near = site.points[(fish.style + i) % site.points.length];
        const cx = aroundEntry ? sx : near[1],
          cz = aroundEntry ? sz : near[3];
        const d = 2.3 + pick() * 7.4;
        let x = cx + Math.cos(a) * d,
          z = cz + Math.sin(a) * d;
        if (patches.length && i < 36) {
          let closest = Infinity;
          const targetX = x,
            targetZ = z;
          for (let j = 0; j < 32; j++) {
            const { p } = patches[Math.floor(pick() * patches.length)];
            const d2 = (p.x - targetX) ** 2 + (p.z - targetZ) ** 2;
            if (d2 < closest && -p.y > shallow && -p.y < deep + clearance) {
              closest = d2;
              x = p.x;
              z = p.z;
            }
          }
        }
        const depth = -bottom(x, z) - clearance;
        if (
          depth < shallow ||
          depth > deep ||
          hypot(x, z) + radius * 2 > site.radius
        )
          continue;
        const speed = fish.cruiseSpeed * (pick() < 0.5 ? -1 : 1);
        if (school(fish, fish.count, x, z, a, depth, radius, speed, pick() * 8))
          break;
      }
    }
  }

  // Divers report shallow batfish, with yellow snappers over the north shelf.
  if (site.index === 4) {
    school(batfish, 9, 1, 14, 1.3, 4.8, 3.25, 0.24, -1);
    school(snapper, 68, -4, -27, 0, 10.1, 5.4, -0.43, 1);
  }
  if (site.index === 3) {
    const hunter = reefFish.find((f) => f.name === "Great barracuda");
    if (hunter && !schools.some((g) => g.species === hunter))
      school(hunter, 1, 0, 28, 0, 11, hunter.homeRadius, hunter.cruiseSpeed, 0);
  }
  // Richelieu. Keep these segmented routes after the seeded resident pass
  // so changing shoal size leaves all existing encounters in place.
  // Each point is [east, depth, south] in metres. See docs/site-review.md.
  if (site.index === 0) {
    // The baitfish follow the shelf edge over the southeast shoulder.
    stream(glassfish, 2640, 1.29, 0.254, [
      [35.1, 11.5, 24],
      [35.3, 12.3, 21],
      [37.5, 12.8, 18],
      [39.1, 12.2, 14],
      [39.4, 11.4, 9],
      [38.7, 10, 7],
      [37.8, 9.1, 11],
      [37, 9.1, 14.8],
      [35, 9.6, 18.2],
      [33.4, 9.9, 21.5],
      [33.4, 10.1, 24.8],
    ]);
    // The fusiliers sweep past in deeper water, dipping across the gap.
    stream(fusilier, 814, 1.96, -0.71, [
      [40.4, 12.9, 21.6],
      [42.4, 14.5, 17.8],
      [43.1, 15, 10],
      [42, 13.1, 4],
      [42.6, 10.2, -2],
      [45, 9.3, -4],
      [46.8, 10.2, 3],
      [47.5, 11.4, 9],
      [46, 12, 16.1],
      [42.3, 10.9, 23],
      [37, 9.6, 27.4],
      [35.9, 9.6, 25.4],
    ]);
    // Longfin batfish keep to the shallow lip above the inner face.
    stream(longfin, 17, 0.88, 0.22, [
      [-13, 4.3, -10],
      [-10, 4.4, -9],
      [-5, 4.6, -8],
      [0, 4.2, -7.6],
      [6, 4.5, -8.4],
      [10, 4.9, -11],
      [8, 5.2, -6.8],
      [3, 5.1, -4.6],
      [-6, 4.8, -5.1],
      [-10.5, 4.5, -6.3],
    ]);
    // The largest jack school stays closer to the eastern satellite.
    stream(jack, 330, 2.44, 0.94, [
      [49.3, 19.1, 1.6],
      [47.1, 17.4, 9.9],
      [46.9, 17.6, 14.5],
      [49.7, 18.1, 14],
      [54.7, 20.3, 6.5],
      [57, 21, -2.8],
      [54, 20.8, -9],
      [49, 19.7, -6.6],
    ]);
    // Bigeye snapper shelter inside the crescent away from the outer current.
    stream(bigeyeSnapper, 440, 1.59, 0.36, [
      [13, 12.2, 3],
      [9.7, 11.4, 8],
      [8.1, 11.7, 14],
      [12.4, 13.2, 17.1],
      [15.1, 12.8, 14],
      [16.2, 12, 6.7],
      [16, 11, 1],
    ]);
    // Intermittent clouds outside the main stream leave gaps over bare rock.
    surround(glassfish, 20, -26, 7.6, 3.4, 0.27, 1320, 4);
    surround(glassfish, -30, 12, 8.8, 3.2, -0.31, 1120, 4);
    school(giantTrevally, 5, 42, 18, -1.07, 12.5, 6.8, 1.24, 1.8);
  }

  // Stagger the crossings between the descent, the featured view and
  // two charted shoulders. Richelieu already has its own routed streams.
  // Append after the existing encounters to leave their seeded lanes intact.
  if (site.index !== 0) {
    const resident = (type) => schools.some((g) => g.species === type);
    const cloud = pacific
      ? resident(silversides)
        ? silversides
        : scissorDamsel
      : glassfish;
    const travelling = pacific
      ? [silversides, creole]
      : [scad, yellowtail, scissortail, fusilier, yellowband];
    const shoal =
      site.index === 6 && resident(scad)
        ? scad
        : (local.find((type) => travelling.includes(type) && resident(type)) ??
          travelling.find(resident) ??
          cloud);
    const sheltered = pacific
      ? scissorDamsel
      : resident(chromis)
        ? chromis
        : cloud;
    const total = schools.reduce((n, g) => n + g.fish.length, 0);
    const extra = min(2300, total * (patches < 20 ? 0.1 : 0.14));
    const side = site.index % 2 ? 1 : -1;
    const [, vx, vd, vz, h] = specials[site.index];
    const point = (n) => site.points[(site.index + n) % site.points.length];
    const [, ax, ad, az] = point(0);
    const [, bx, bd, bz] = point(2);
    // Keep large banks of tiny fish off the direct line of sight. For
    // wrecks bottom() includes the superstructure and the upper hull.
    const crossings = [
      [cloud, 0.23, sx, depth + 1.3, sz, heading + side * 0.49, 6.6, 3.9],
      [shoal, 0.11, sx, depth - 1.6, sz, heading - side * 0.34, 9.3, 5.6],
      [sheltered, 0.13, vx, vd + 1.6, vz, h - side * 0.52, 5.2, 3.2],
      [cloud, 0.28, ax, ad - 0.6, az, Math.atan2(ax, -az), 3.8, 4.4],
      [cloud, 0.25, bx, bd + 0.4, bz, Math.atan2(bx, -bz), 4.7, 4.1],
    ];
    for (const [i, crossing] of crossings.entries()) {
      const [type, share, x, d, z, bearing, range, radius] = crossing;
      const n = Math.round(extra * share);
      const sign = i % 2 ? -side : side;
      for (const turn of [0, 0.51, -0.68, 1.2, -1.45, 2.3, -2.6, Math.PI]) {
        const angle = bearing + turn * sign;
        const u = x + sin(angle) * range;
        const v = z - cos(angle) * range;
        if (hypot(u, v) + 2.5 * radius > site.radius) continue;
        // Bend away from the diver and into open water on the return.
        if (
          school(
            type,
            n,
            u,
            v,
            angle + Math.PI,
            d,
            radius,
            sign * min(0.76, 0.14 + 1.57 * type.length),
            i * 1.63,
          )
        ) {
          schools.at(-1).mesh.userData.approachSchool = true;
          break;
        }
      }
    }
  }

  // Concentrate a few groups at reported features, independently of the
  // entry crossings. See docs/shoal-records.md for what the footage and
  // dive guides actually identify. Model counts and distances are inferred.
  switch (site.index) {
    case 1:
      surround(snapper, -65, -7, 20, 6.8, 0.37, 504);
      break;
    case 4:
      surround(glassfish, sx, sz, depth + 1.6, 4.2, 0.22, 1320);
      break;
    case 5:
      surround(bigeyeSnapper, -26, 4, 10, 5.3, 0.35, 528);
      break;
    case 11:
      surround(yellowBarracuda, 4, -10, 14, 7.4, 0.53, 174);
      // Black Turtle Dive reports a small group immediately below the
      // stern gun. Let it pass over the hatch between the four supports.
      // This route has headroom below the steel, unlike open-water lanes.
      {
        const underGun = shoalRoute(
          [
            [-0.68, 23.17, 18.78],
            [-0.42, 23.02, 18.07],
            [0.18, 23.04, 17.94],
            [0.62, 23.25, 18.34],
            [0.5, 23.58, 19.06],
            [0.18, 23.51, 19.52],
            [-0.34, 23.38, 19.33],
          ],
          0.45,
        );
        // A small, cohesive school turns together. Filling every point
        // of the closed route would put fish nose to tail in a ring.
        underGun.span = 1.82;
        underGun.refuge = {
          x: 0,
          y: -23.48,
          z: 18.65,
          rx: 0.83,
          ry: 0.94,
          rz: 1.35,
        };
        school(
          lutjanusMonostigma,
          14,
          0,
          18.65,
          0,
          23.35,
          underGun.radius,
          0.24,
          0,
          0.26,
          floor,
          underGun,
        );
      }
      break;
    case 14:
      surround(yellowBarracuda, -16, 4, 9.6, 7, 0.52, 156);
      break;
    case 16:
      surround(snapper, 27, -12, 7.4, 6.4, 0.42, 528);
      break;
    case 19:
      surround(yellowBarracuda, 37, -12, 8.4, 8.3, 0.56, 180);
      break;
    case 20:
      surround(snapper, -62, 41, 11, 6.8, 0.41, 876);
      break;
    case 21:
      surround(bigeyeBarracuda, 61, 38, 11.6, 7.2, 0.54, 102, 3);
      surround(pickhandleBarracuda, -24, 37, 10.8, 8, 0.67, 78, 3);
      break;
    case 22:
      surround(bigeyeSnapper, -12, 9, 9, 5, 0.41, 648);
      break;
    case 35:
      surround(glassfish, -28, -11, 3.6, 3.8, 0.23, 1308);
      break;
    case 41:
      surround(scad, 24, 14, 9, 5.3, 0.42, 1152);
      break;
    case 42:
      surround(scad, 24, -13, 8, 5.6, 0.46, 1092);
      break;
    case 45:
      surround(silversides, 25, 15, 3.2, 4.5, 0.29, 1350);
      break;
    case 46:
      surround(tuna, 22, 5, 12.5, 14, 1.38, 72, 3);
      break;
    case 47:
      surround(jack, 7, -50, 8, 7.2, 0.83, 186);
      break;
  }

  // Put shark passes on the exposed side of the channel and reef.
  // Each animal has an independent spine, speed and return path.
  if (site.drift) {
    const [x, d, z, course] = {
      48: [30, 19, 3, 1.5],
      49: [-50, 16, -8, 0.3],
      50: [3, 13, 0, 1.55],
      51: [-35, 15, -8, 0.35],
      52: [26, 18, 1, -1.25],
    }[site.index];
    if (site.index !== 50) {
      for (let i = 0; i < (site.index === 48 ? 5 : 3); i++)
        school(
          greyReef,
          1,
          x + 1.85 * i,
          z - 1.1 * i,
          course + i * 0.17,
          d - 1.4 * i,
          10 + i * 1.25,
          0.79 + 0.07 * i,
          i * 6.7,
          1.43 + i * 0.11,
        );
    }
    school(whitetip, 1, x - 2, z + 1.45, course - 0.2, d - 1, 10, -0.68, 5.4);
    if (site.country === "Maldives")
      school(eagleRay, 1, x, z + 2, course, d - 5.3, 15, 0.87, 8.4);
    if (site.index === 52) {
      hammerheadPass(school, floor);
      surround(jack, 19, 6, 15, 6, 0.76, 180);
      school(barracuda, 48, 15, -19, 1.61, 13, 8, 0.85, 4.7);
    }
    if (site.index === 49) surround(jack, -46, -4, 15, 7, 0.73, 372);
    if (site.index === 50) surround(glassfish, -54, 5, 8, 3.8, 0.23, 1380, 4);
    if (site.index === 51) {
      surround(butterfly, -16, -16, 10, 4, 0.32, 128);
      school(batfish, 15, 34, 5, 1.67, 9, 5, 0.26, 2);
    }
  }

  // A smaller shark crosses in the opposite direction, below the main
  // visitor in the northwest and above it in the south. Add it last to
  // preserve every existing school seed.
  if (site.index === 38)
    school(whale, 1, -4, 17, 1.55, 8.1, 7.9, 0.81, 20, 4.2);
  if (site.index === 39)
    school(whale, 1, -16, -3, -2.55, 3.65, 7.5, -0.84, 16, 4.5);

  // Include only schools for which a clear habitat was actually found.
  // Encounter counts can change during a dive as conditions are edited.
  const residentsHere = new Map();
  function register(member) {
    const name = member.species.name;
    if (!residentsHere.has(name)) residentsHere.set(name, []);
    residentsHere.get(name).push(member);
  }
  for (const group of schools) {
    register(group);
    // Escorts share the shark's encounter roll, but the wildlife finder
    // needs an independent name and a close-up of the actual animal.
    for (const member of group.companions?.members ?? [])
      register({ ...member, host: group, speed: group.speed });
  }
  function countAt(group, density) {
    if (group.host)
      return countAt(group.host, density)
        ? Math.round(group.mesh.instanceMatrix.count * density)
        : 0;
    const { fish, visit, losses } = group;
    const remaining = max(0, (visit?.count() ?? fish.length) - losses);
    if (!settings.night || !group.nightHabit)
      return Math.round(remaining * density);
    if (!remaining || density <= 0) return 0;
    // Solitary patrols fade out route by route instead of every jack
    // disappearing at the midpoint of the wildlife slider.
    if (group.nightHabit === "solitary")
      return fish[0].phase < density * TAU ? 1 : 0;
    let exposed = exposedAtNight(group.nightHabit, remaining);
    if (group.nightHabit === "shelter") {
      group.roost ??= findRoost(group, site, support, collide, reef);
      exposed = min(exposed, group.roost.length);
    }
    return Math.round(exposed * density);
  }

  function update(
    time,
    camera,
    swimmer = camera.position,
    flow,
    density = 1,
    trailing = false,
    focus = null,
  ) {
    const pulse = focus ? null : scene.userData.pulse;
    if (!focus) {
      defense.begin(time, swimmer, pulse, countAt, density);
      clock.value = time;
      chaseCamera.value = trailing;
      tendAnemones?.(swimmer, density);
    }
    const eye = camera.position;
    // Compensate for the narrower field of view of the macro lens.
    const zoom = Math.max(
      1,
      (camera.projectionMatrix?.elements[5] ?? 1) * 0.5543,
    );
    if (!focus && camera.isCamera)
      frustum.setFromProjectionMatrix(
        projection.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      );
    for (const group of focus ? [focus] : schools) {
      const {
        visit,
        motion,
        cadence,
        feeding,
        variation,
        mesh,
        batches,
        track,
        fish,
        lane,
        speed,
        delay,
        spread,
        large,
        species,
        length,
        companions,
        spine,
        effort,
        habitat,
        hunting,
      } = group;
      const count = countAt(group, density);
      const resting = !!(settings.night && group.roost?.length);
      const solitary = settings.night && group.nightHabit === "solitary";
      if (group.nightHabit && group.afterDark !== settings.night) {
        group.afterDark = settings.night;
        motion.last = null;
        motion.tracked = 0;
      }
      mesh.count = count;
      if (batches) {
        batches.close.visible = batches.middle.visible = false;
        batches.close.count = batches.middle.count = mesh.count = 0;
      }
      if (companions && !mesh.count) companions.pose(null);
      const travel = cruiseClock(motion, time, feeding && !large);
      const rhythm = travel * cadence + motion.seed;
      const glide =
        (variation *
          (0.59 * sin(rhythm) +
            0.28 * sin(1.43 * rhythm) * 0.69 +
            0.13 * sin(0.39 * rhythm) * 2.5)) /
        cadence;
      const angle =
        ((travel + glide - delay + (visit?.offset ?? 0)) * speed) / lane.radius;
      const bounds = mesh.boundingSphere;
      bounds.center.copy(resting ? group.roost[0] : lane.sample(angle));
      if (species.nearFloor && !resting) {
        // Culling and sonar must follow the benthic path, which can be
        // several metres below the free-swimming lane on a steep slope.
        const c = bounds.center;
        c.y = min(
          -0.35,
          support(c.x, c.z, length, habitat) + 0.12 + 0.21 * length,
        );
      }
      const guarding = defense.actor?.group === group;
      bounds.radius = guarding
        ? max(
            group.schoolRadius,
            bounds.center.distanceTo(defense.actor.position) + length,
          )
        : resting
          ? 5
          : solitary
            ? length + 2.4
            : group.schoolRadius + (species.nearFloor ? 3 : 0);
      const reached =
        !large &&
        pulse?.power > 0 &&
        bounds.center.distanceToSquared(pulse.center) <
          (bounds.radius + pulse.radius + 1.5) ** 2;
      const distance = bounds.center.distanceTo(eye);
      const near = distance - bounds.radius;
      mesh.visible =
        !!focus ||
        guarding ||
        reached ||
        large ||
        (near < min(2 / (site.fog || 0.042), length * 167) &&
          (!camera.isCamera || frustum.intersectsSphere(bounds)));
      if (!mesh.visible || count === 0) continue;
      const geo = mesh.geometry;
      const { detail, medium } = geo.userData;
      const lod = focus ? 0 : near / (length * zoom);
      const schooling = species.schooling;
      const closeRange = (schooling ? 10 : 15) * zoom;
      const middleRange = (schooling ? 32 : 41) * zoom;
      if (!batches) {
        if (large || lod < 15) geo.setDrawRange(0, detail);
        else if (lod < 41) geo.setDrawRange(detail, medium);
        else geo.setDrawRange(detail + medium, 36);
      }
      nearbyDivers.length = 0;
      const margin2 = (bounds.radius + 2.6) ** 2;
      if (!focus && bounds.center.distanceToSquared(swimmer) < margin2)
        nearbyDivers.push(swimmer);
      const buddies = scene.userData.buddies;
      if (buddies)
        for (const buddy of buddies) {
          if (
            buddy.visible &&
            bounds.center.distanceToSquared(buddy.position) < margin2
          )
            nearbyDivers.push(buddy.position);
        }
      const elapsed = time - motion.last;
      const dt = steerSchool(motion, time, count);
      const tracked = elapsed > 0.25 || elapsed < 0 ? 0 : (motion.tracked ?? 0);
      motion.tracked = count;
      const beats = batches?.beats ?? geo.attributes.beat.array;
      const cruise = max(0.01, Math.abs(speed));
      // Sample one body length of the track to steer into an approaching
      // turn. sample() shares scratch storage, so consume each heading now.
      let curvature = 0;
      if (spine || species === ray || species.wings) {
        const reach = (0.55 * length * Math.sign(speed)) / lane.radius;
        const delta =
          lane.sample(angle + reach).heading -
          lane.sample(angle - reach).heading;
        curvature = THREE.MathUtils.clamp(
          Math.atan2(sin(delta), cos(delta)) * 1.3,
          -1,
          1,
        );
      }
      const sign = Math.sign(speed);
      const driftSpeed = 0.15 + Math.abs(speed);
      const crabSpeed = 0.38 + Math.abs(speed);
      const tick = time * (0.53 + cadence * 0.28);
      const waveTime = time * (schooling ? 0.94 : 0.61);
      const bendGain = hunting || schooling ? 0.72 : 0.41;
      const turnGain =
        spine || species === ray || species.wings
          ? 0
          : species.tuna
            ? 0.19
            : hunting || schooling
              ? 0.64
              : 0.37;
      const yawGain = large ? 0 : species.tuna ? 0.035 : 0.12;
      const pitchGain = large ? 0 : species.tuna ? 0.023 : 0.085;
      for (let i = 0; i < count; i++) {
        const f = fish[i];
        const { size, phase, along, side, up } = f;
        const age =
          group.inflatable && f.inflatedAt != null ? time - f.inflatedAt : 0;
        const puff = age > 0 ? fullness(age) : 0;
        const t = tick + phase;
        const a =
          angle +
          (solitary ? 0 : along) +
          (f.surge -
            (age > 0 ? speed * laneDelay(age) : 0) +
            f.scatterAlong +
            0.037 * (solitary ? 1 : spread) * sin(t)) /
            lane.radius;
        const point = resting ? group.roost[i] : lane.sample(a),
          b = point.heading;
        const wave = waveTime + 6 * a + 0.64 * up + 0.127 * phase;
        const bend =
          bendGain * sin(wave) + 0.25 * sin(0.68 * wave + motion.seed);
        const r = resting
          ? f.scatterSide + 0.034 * sin(t)
          : solitary
            ? f.scatterSide + 0.16 * bend + 0.08 * motion.wander
            : side +
              f.sway +
              f.scatterSide +
              spread * (0.18 * bend + 0.094 * motion.wander);
        const sb = sin(b),
          cb = cos(b);
        const nudge = resting ? f.scatterAlong + 0.052 * sin(t * 0.71) : 0;
        const x = point.x + r * sb + nudge * cb,
          z = point.z - r * cb + nudge * sb;
        const y = resting
          ? point.y + f.scatterUp
          : solitary
            ? point.y + 0.16 * bend + f.scatterUp
            : point.y +
              up +
              f.heave +
              f.scatterUp +
              spread * (0.088 * bend + 0.053 * motion.climb);
        const slope = point.slope;
        const turnWave = resting ? 0 : turnGain * cos(wave);
        // driftSpeed is strictly positive, so no quadrant check is needed.
        const driftYaw =
          Math.atan(
            (f.vSide + 0.36 * f.fleeSide - 0.22 * f.scatterSide) / driftSpeed,
          ) * sign;
        const driftPitch = Math.atan(
          (f.vUp + 0.24 * f.fleeUp - 0.16 * f.scatterUp) / driftSpeed,
        );
        // At an angle to the flow, turn the snout slightly upstream to
        // hold the track over the reef. Slow swimmers compensate more.
        const crossFlow = flow ? flow.x * sb - flow.z * cb : 0;
        const crab =
          THREE.MathUtils.clamp(crossFlow / crabSpeed, -0.62, 0.62) * sign;
        let yaw =
          -b -
          crab +
          driftYaw +
          (speed < 0 ? Math.PI : 0) +
          yawGain * cos(t) +
          0.29 * turnWave * sign;
        // Grazers repeatedly dip their snouts toward the rock. The same
        // pulse lowers the body, with clearance for the coral below it.
        const peck = species.graze ? max(0, sin(t * 1.37)) ** 5 : 0;
        let pitch =
          Math.atan(slope) * sign +
          driftPitch +
          pitchGain * cos(t + 1) +
          0.12 * turnWave -
          0.546 * peck;
        position.set(x, y - 0.16 * peck, z);
        // Part around the diver, then rejoin the shoal. The local lateral
        // and vertical offsets also turn the fish into the avoidance curve.
        let bank = species.juvenile
          ? 0.24 * sin(0.89 * time + phase) + 0.11 * cos(time * 1.39 + phase)
          : species === ray || species.wings
            ? sign * (0.27 + 0.18 * sin(a + site.index))
            : 0.065 * sin(a + phase) + 0.19 * bend + 0.36 * driftYaw;
        if (nearbyDivers.length) {
          let diver = nearbyDivers[0];
          let distance2 = position.distanceToSquared(diver);
          for (let j = 1; j < nearbyDivers.length; j++) {
            const d2 = position.distanceToSquared(nearbyDivers[j]);
            if (d2 < distance2) {
              distance2 = d2;
              diver = nearbyDivers[j];
            }
          }
          const dx = x - diver.x,
            dy = y - diver.y,
            dz = z - diver.z;
          const cross = dx * sb - dz * cb;
          const forward = dx * cb + dz * sb;
          const reach = large ? length * 0.34 : 0.38 + size;
          const outside = max(0, Math.abs(forward) - reach);
          const distanceSq = cross * cross + dy * dy + outside * outside;
          const limit = 1.63 + size * 0.19;
          if (distanceSq < limit * limit) {
            const approach = Math.sqrt(distanceSq);
            // Keep the wreck residents inside their shelter as divers pass.
            const space = motion.ribbon && large ? 0.2 : 1;
            const alert =
              space * (1 - THREE.MathUtils.smoothstep(approach, 0.11, limit));
            const sideStep =
              alert *
              Math.tanh(3 * cross + 0.17 * sin(phase)) *
              (large ? 0.61 : 0.87);
            const lift =
              alert *
              Math.tanh(2.7 * dy + 0.14 * cos(phase)) *
              (large ? 0.56 : 0.63);
            // A disturbance reaches the next row after a reaction delay.
            if (alert > f.alarm && dt > 0) {
              f.alarm = alert;
              f.fleeSide = sideStep;
              f.fleeUp = lift;
            }
            position.x += sideStep * sb;
            position.z -= sideStep * cb;
            position.y += lift;
            if (alert > 0) {
              const safe = habitat(position.x, position.z) + 0.34 + 0.26 * size;
              position.y = min(-0.36 - 0.19 * size, max(safe, position.y));
            }
            const turn =
              THREE.MathUtils.clamp(-forward, -1, 1) * (large ? 0.12 : 0.64);
            bank += turn * sideStep * 0.31;
            yaw += turn * sideStep;
            pitch += turn * lift * sign;
          }
        }
        if (
          Math.abs(f.scatterSide) +
            Math.abs(f.scatterUp) +
            Math.abs(f.scatterAlong) >
          0.01
        )
          position.y = min(
            -0.2,
            max(habitat(position.x, position.z) + 0.21, position.y),
          );
        // Benthic species track the bottom between refuges instead of
        // drifting a metre above a small patch of sand. Startle still lifts them.
        if (species.nearFloor || resting) {
          const substrate = support(position.x, position.z, size, habitat);
          const height = resting
            ? 0.12 + size * 0.36
            : species.shape === "sole"
              ? 0.032
              : 0.08 + size * 0.21;
          position.y = min(
            -0.3 - 0.19 * size,
            substrate +
              height +
              0.021 * (1 + sin(t)) +
              min(0.43, Math.abs(f.scatterUp) + Math.abs(f.fleeUp)),
          );
          // Follow the face of steep rock or steel before resampling
          // the local reef surface. A pure height correction would send
          // fish straight up the side of a wall.
          if (collide) {
            for (let j = 0; j < 3; j++) {
              const bx = position.x,
                bz = position.z;
              collide(position);
              if (Math.abs(position.x - bx) + Math.abs(position.z - bz) < 0.002)
                break;
              position.y = min(
                -0.3 - 0.19 * size,
                max(
                  position.y,
                  support(position.x, position.z, size, habitat) + height,
                ),
              );
            }
          }
          if (count === 1) bounds.center.copy(position);
        }
        // Ease startled fish away from steel instead of snapping them
        // to a hard boundary or letting a pulse carry them through it.
        if (lane.refuge) {
          const { x, y, z, rx, ry, rz } = lane.refuge;
          position.set(
            x + rx * Math.tanh((position.x - x) / rx),
            y + ry * Math.tanh((position.y - y) / ry),
            z + rz * Math.tanh((position.z - z) / rz),
          );
        }
        // Test actual visible positions. Avoidance and the contour of
        // the reef can carry a fish well away from its nominal lane.
        if (reached && dt > 0) {
          const direct =
            !group.response.territory &&
            defense.strike(species.name, position, size, swimmer, pulse);
          const hit = scatter(
            f,
            position.x,
            position.y,
            position.z,
            sb,
            cb,
            pulse,
            dt,
            group.inflatable ? 0.085 : group.response.scatter,
            direct,
          );
          if (group.inflatable && hit)
            startInflation(f, time, pulse, position, defense.freePath);
        }
        let target = mesh;
        let slot = i;
        if (batches) {
          const d2 = focus ? 0 : position.distanceToSquared(eye);
          target =
            d2 < (size * closeRange) ** 2
              ? batches.close
              : d2 < (size * middleRange) ** 2
                ? batches.middle
                : batches.far;
          slot = target.count++;
          target.geometry.attributes.beat.setXY(
            slot,
            beats[2 * i],
            beats[2 * i + 1],
          );
        }
        if (spine || species === ray || species.wings) {
          // Heavy animals cannot flick onto a different bearing or roll
          // like a small darting reef fish. Keep yaw continuous at ±pi.
          const reset =
            motion.yaw == null || !dt || Math.abs(motion.seen - time) > 0.45;
          const alpha = reset ? 1 : 1 - Math.exp(-dt * 2.75);
          if (reset) {
            motion.yaw = yaw;
            motion.pitch = pitch;
            motion.bank = 0;
          }
          const offset = motion.yaw - yaw;
          const steer = Math.atan2(sin(offset), cos(offset));
          motion.yaw -= alpha * steer;
          motion.pitch += alpha * (pitch - motion.pitch);
          const turn = THREE.MathUtils.clamp(curvature + 0.7 * steer, -1, 1);
          const roll =
            (spine?.controls ? 0.22 : 0.45) * turn +
            0.028 * sin(0.67 * time + phase);
          motion.bank +=
            (reset ? 1 : 1 - Math.exp(-dt * 1.78)) * (roll - motion.bank);
          motion.seen = time;
          yaw = motion.yaw;
          pitch = motion.pitch;
          bank = motion.bank;
          if (spine) {
            spine.update(
              time,
              geo.attributes.beat.getY(i),
              length,
              Math.abs(speed) * (motion.rate ?? 1),
              pitch,
              turn,
            );
            bank += 0.024 * sin(spine.controls[0] - 0.87) * spine.controls[3];
          }
        } else if (track) {
          const turn = THREE.MathUtils.clamp(
            -driftYaw * 1.28 -
              0.46 * turnWave * sign -
              f.scatterSide * 0.39 * sign,
            -1,
            1,
          );
          const k = i * 8;
          const distant = target.geometry.drawRange.count === 36;
          const holding = resting && f.alarm < 0.08;
          // Small corrections around a refuge need no 180-degree yaw
          // whenever a few centimetres of forward drift reverse.
          if (distant || holding) {
            // A far silhouette still beats its tail. Keep the last centre
            // for a seamless return to the animated body.
            track[k] = position.x;
            track[k + 1] = position.y;
            track[k + 2] = position.z;
            track[k + 3] = yaw;
            track[k + 4] = pitch;
          } else {
            if (
              dt ||
              i >= tracked ||
              Math.abs(track[k] - position.x) +
                Math.abs(track[k + 1] - position.y) +
                Math.abs(track[k + 2] - position.z) >
                0.0001
            )
              followVelocity(
                track,
                i,
                position,
                i < tracked ? dt : 0,
                cruise,
                yaw,
                pitch + 0.32 * peck,
                crab,
                f.alarm,
                turn,
                beats[2 * i],
              );
            yaw = track[k + 3];
            pitch = track[k + 4] - 0.32 * peck;
            bank -= track[k + 6] * 0.22;
          }
          const stroke = target.geometry.attributes.effort;
          if (group.inflatable) stroke.setW(slot, puff);
          stroke.setXYZ(
            slot,
            holding ? -1 : distant ? 0 : track[k + 5],
            distant || holding ? 0 : track[k + 6],
            track[k + 7],
          );
        }
        // Keep simulating the usual path while a triggerfish leaves it to
        // defend its patch. On retreat it can swim back to the moving group.
        if (group.response.territory) {
          if (reached)
            defense.engage(
              group,
              i,
              time,
              position,
              yaw,
              pitch,
              swimmer,
              pulse,
            );
          const actor = defense.actor;
          if (actor?.group === group && actor.index === i) {
            if (!focus) actor.lane.copy(position);
            position.copy(actor.position);
            yaw = actor.yaw;
            pitch = actor.pitch;
            bank = actor.bank;
            target.geometry.attributes.effort.setX(
              slot,
              actor.phase === "display" ? 0.34 : 1,
            );
          }
        }
        if (companions) {
          // Keep the unrounded host pose for the shark's escorts.
          writePose(hostMatrix.elements, 0, position, size, bank, yaw, pitch);
          mesh.setMatrixAt(i, hostMatrix);
          companions.pose(hostMatrix, spine, time, density);
        } else
          writePose(
            target.instanceMatrix.array,
            slot * 16,
            position,
            size,
            bank,
            yaw,
            pitch,
          );
      }
      if (batches) {
        uploadSchoolBatch(batches.close);
        uploadSchoolBatch(batches.middle);
        uploadSchoolBatch(batches.far);
      } else {
        if (effort) effort.needsUpdate = true;
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }

  update.defense = defense.take;
  // Scene-space lane centres are updated even for schools outside the
  // frustum. Never walk every instance or advance animation for the HUD.
  update.contacts = (density = 1) => {
    const contacts = [];
    for (const group of schools) {
      const count = countAt(group, density);
      if (!count) continue;
      const { x, y, z } = group.mesh.boundingSphere.center;
      contacts.push({
        group,
        name: group.species.name,
        x,
        z,
        depth: -y,
        count,
        length: group.length,
      });
    }
    return contacts.sort(
      (a, b) => b.length * Math.sqrt(b.count) - a.length * Math.sqrt(a.count),
    );
  };
  update.contactView = (contact, time, camera, swimmer, flow, density) => {
    if (!countAt(contact.group, density)) return null;
    return schoolView(contact.group, time, camera, swimmer, flow, density);
  };
  update.residents = (density = 1) =>
    Array.from(residentsHere.values())
      .filter((groups) => groups.some((group) => countAt(group, density) > 0))
      .map((groups) => groups[0].species)
      .sort((a, b) => a.name.localeCompare(b.name, "en"));

  // A menu selection may be on the other side of the map. Advance just
  // that school, bypassing distance and frustum culling for this sample.
  update.view = (name, time, camera, swimmer, flow, density = 1) => {
    const groups = residentsHere.get(name);
    if (!groups) return null;
    for (const group of groups) {
      if (countAt(group, density) <= 0) continue;
      const view = schoolView(group, time, camera, swimmer, flow, density);
      if (view) return view;
    }
    return null;
  };
  function schoolView(group, time, camera, swimmer, flow, density) {
    const { name } = group.species;
    update(time, camera, swimmer, flow, density, false, group.host ?? group);
    const mesh = group.batches?.close ?? group.mesh;
    const pose = new THREE.Matrix4();
    const subject = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const lens = new THREE.Vector3();
    const probe = new THREE.Vector3();
    const test = new THREE.Vector3();
    function clear() {
      const steps = Math.ceil(lens.distanceTo(subject) / 0.28);
      for (let j = 0; j < steps; j++) {
        probe.lerpVectors(lens, subject, j / steps);
        if (probe.y < floor(probe.x, probe.z) + 0.12) return false;
        if (reef?.contains?.(probe)) return false;
        if (collide) {
          test.copy(probe);
          collide(test);
          // Only the camera needs the full 48 cm diver radius. The line
          // of sight can graze the rock beside a grazing fish.
          const allowance = j ? 0.31 : 0.0001;
          if (test.distanceToSquared(probe) > allowance ** 2) return false;
        }
      }
      return true;
    }
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, pose);
      subject.setFromMatrixPosition(pose);
      forward.setFromMatrixColumn(pose, 0);
      const size = forward.length();
      forward.y = 0;
      forward.normalize();
      // The first local axis points at the snout. Position the lens off
      // either flank, outside the diver avoidance radius. Raise the view
      // or try a quarter turn if the near side is backed by rock.
      const range = 1.91 + 0.5 * size;
      for (const [offset, rise, flank = 1] of [
        [0, 0.21],
        [0.36, 0.43],
        [-0.36, 0.61],
        [0, 1.23],
        [0.69, 1.46],
        [1.24, 0.26],
        [-1.24, 0.26],
        [0, 1.93],
        [1.36, 2.17],
        [-1.36, 2.17],
        [0, 2.35],
        // Look into deep crevices from above, preserving a gap to the
        // animal and a horizontal component for a stable bearing.
        [0, 2.25, 0.4],
        [0.82, 2.24, 0.31],
        [-0.82, 2.24, 0.31],
        [0.6, 2.32, 0.07],
        [-0.6, 2.32, 0.07],
      ]) {
        for (const side of [1, -1]) {
          // A view from the opposite side would put the whale shark
          // between the camera and the selected escort.
          if (group.host && group.slots[i][2] * side <= 0) continue;
          const across = range * side * flank;
          lens.set(
            subject.x - forward.z * across + forward.x * offset,
            subject.y + rise,
            subject.z + forward.x * across + forward.z * offset,
          );
          if (hypot(lens.x, lens.z) > site.radius - 0.5) continue;
          lens.y = max(
            lens.y,
            floor(lens.x, lens.z) + 1.14,
            bottom(lens.x, lens.z) + 0.85,
          );
          if (lens.y > -0.87 || lens.y - subject.y > 2.4 || !clear()) continue;
          const dx = subject.x - lens.x,
            dz = subject.z - lens.z;
          const radius = max(size * 1.45, Math.abs(group.speed) * 0.91);
          const angle = 2 * Math.atan2(radius, lens.distanceTo(subject));
          return [
            name,
            lens.x,
            -lens.y,
            lens.z,
            Math.atan2(dx, -dz),
            Math.atan2(subject.y - lens.y, hypot(dx, dz)),
            THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(angle), 8.4, 48),
          ];
        }
      }
    }
    return null;
  }
  return update;
}
