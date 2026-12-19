import { entries } from "./sites/entries.js";
import { createDeck } from "./boats/deck.js";
import { createExpedition, roles, colors } from "./divers/expedition.js";
import { createSilt } from "./divers/silt.js";
import { showPause } from "./ui/pause.js";
import { createSurge } from "./divers/surge.js";
import { specials, extraViews } from "./sites/views.js";
import { showAtlas } from "./ui/atlas.js";
import { createNavigation, region, regions } from "./controls/navigation.js";
import { createCoast } from "./environment/coast.js";
import { createMacro } from "./marine/macro.js";
import { createBoat } from "./boats/boat.js";
import { createExtras } from "./marine/extras.js";
import { mooring, harbor } from "./environment/ocean.js";
import { defaults, conditionControls } from "./controls/conditions.js";
import { enhanceFish } from "./marine/fish/scales.js";
import * as T from "three";
import { cover, loadSurfaces } from "./environment/surfaces.js";
import { createDivers } from "./divers/divers.js";
import { createSwimmer } from "./controls/swimming.js";
import { createSound } from "./divers/breathing.js";
import {
  logEntry,
  recordDive,
  identify,
  takePhoto,
  thumbnail,
} from "./ui/logbook.js";
import { sites } from "./sites/sites.js";
import { createFloor, generator } from "./environment/terrain.js";
import { createWater } from "./environment/water.js";
import { createMarineLife } from "./marine/fish/marine.js";
import { createLandmarks } from "./sites/landmarks.js";
import { createCoral } from "./marine/reef/coral.js";
import { drawCompass, makeChart } from "./ui/instruments.js";

const $ = (id) => document.getElementById(id);
const clamp = T.MathUtils.clamp;
const view = $("view");
let renderer;
try {
  renderer = new T.WebGLRenderer({
    canvas: view,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
} catch (error) {
  $("loading").textContent =
    "Enable WebGL 2 in your browser to play Kritin Dive Thailand.";
  throw error;
}
let surfaces;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const camera = new T.PerspectiveCamera(63, 1, 0.048, 650);
const diver = new T.Vector3(),
  swimmer = createSwimmer(),
  velocity = swimmer.velocity;
const keys = new Set();
let site,
  scene,
  water,
  marine,
  coral,
  floor,
  collide,
  chart,
  found,
  heading,
  pitch,
  elapsed,
  air,
  maxDepth;
let panel = "",
  noticeUntil = 0,
  active = false,
  drag = null,
  stick = null,
  up = 0,
  strafe = 0,
  swim = 0;
let sound, fishTime, divers, boat, extras, settings, animals;
let surfaceMode = false,
  surge,
  silt,
  flooded = false,
  restoreThird = false;
function setView(on) {
  thirdPerson = on;
  $("perspective").setAttribute("aria-pressed", String(on));
}
function clearLens(immediate = true) {
  const lens = $("wetLens");
  if (flooded) setView(restoreThird);
  flooded = false;
  $("mask").firstElementChild.textContent = "Mask";
  $("mask").setAttribute("aria-pressed", "false");
  lens.classList.toggle("clearing", !immediate);
  lens.hidden = immediate;
}
$("wetLens").onanimationend = (e) => {
  if (e.target === $("wetLens") && !flooded) e.target.hidden = true;
};
$("mask").onclick = () => {
  if (aboard || panel || surfaceMode || jumping) return;
  if (flooded) {
    clearLens(false);
    notify("Mask cleared", 1.4);
    return;
  }
  zoom(false);
  restoreThird = thirdPerson;
  setView(false);
  flooded = true;
  $("mask").firstElementChild.textContent = "Clear";
  $("mask").setAttribute("aria-pressed", "true");
  $("wetLens").classList.remove("clearing");
  $("wetLens").hidden = false;
  notify("Mask flooded   ·   U to clear", 4);
};
$("push").onclick = () => {
  if (aboard || panel || surfaceMode || jumping) return;
  active = true;
  surge.push(elapsed, diver, heading, pitch);
};

const current = new T.Vector3(),
  drift = new T.Vector3();
const jumpToBoat = () => {
  leaveHelm();
  zoom(false);
  const [x, z] = site.boat,
    c = Math.cos(nav.yaw),
    s = Math.sin(nav.yaw);
  const ax = x + c * 5 - s * 17,
    az = z + s * 5 + c * 17;
  if (floor(ax, az) < -1 && !site.coastBlocked(ax, az, 0.5))
    diver.set(ax, 0.22, az);
  else {
    const [u, v] = nav.jump();
    diver.set(u, 0.22, v);
  }
  surfaceMode = false;
  heading = Math.atan2(x - diver.x, diver.z - z);
  pitch = 0.067;
  swimmer.reset(heading, 1.04);
  active = true;
  destination = null;
  resume();
  notify("At the surface  ·  Q to dive  ·  G to board");
};
const conditionButton = $("settings");
function toggleConditions() {
  $("conditions").hidden = !$("conditions").hidden;
  conditionButton.setAttribute("aria-pressed", !$("conditions").hidden);
}
conditionButton.onclick = toggleConditions;

let nav,
  coast,
  macro,
  aboard = false,
  macroMode = false,
  macroAngle = 22,
  orbit = 0,
  lookDown = 0.22,
  jumping = 0,
  worldTime = 0;
const pointerKeys = new Set();
// A press shorter than one rendered frame still gives a short thrust.
const taps = new Map();
const held = (code) =>
  keys.has(code) || pointerKeys.has(code) || (taps.get(code) ?? 0) > worldTime;
function pressMotion(code) {
  if (
    ![
      "KeyW",
      "KeyS",
      "KeyA",
      "KeyD",
      "KeyQ",
      "KeyE",
      "ArrowUp",
      "ArrowDown",
      "Space",
      "ArrowLeft",
      "ArrowRight",
    ].includes(code)
  )
    return;
  taps.set(code, worldTime + 0.15);
}
let preferredThird = true,
  thirdPerson = true,
  lit = false,
  audible = false,
  multiplier = 1,
  destination = null;
const testPos = new T.Vector3(),
  safeCam = new T.Vector3(),
  probe = new T.Vector3();
const speeds = [1, 2, 4, 8];
const modes = ["High", "Ultra", "Performance"];
let quality = "High";
try {
  const saved =
    localStorage.getItem("kritin-dive-detail") ??
    localStorage.getItem("bluewater-detail");
  if (modes.includes(saved)) quality = saved;
} catch {}
function applyQuality() {
  renderer.shadowMap.enabled = quality !== "Performance";
  resize();
  if ($("quality")) $("quality").textContent = quality;
}
const pad = (x) => String(Math.floor(x)).padStart(2, "0");
const clock = (x) => pad(x / 60) + ":" + pad(x % 60);
function resize() {
  camera.aspect = innerWidth / innerHeight;
  updateLens();
  camera.updateProjectionMatrix();
  const scale =
    quality === "Ultra"
      ? Math.max(devicePixelRatio, 1.5)
      : quality === "Performance"
        ? 0.92
        : Math.min(1.65, devicePixelRatio);
  const maxPixels =
    quality === "Ultra"
      ? 8294400
      : quality === "Performance"
        ? 1050000
        : 3300000;
  renderer.setPixelRatio(
    Math.min(scale, Math.sqrt(maxPixels / (innerWidth * innerHeight))),
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
applyQuality();
window.addEventListener("resize", resize);
function release() {
  keys.clear();
  pointerKeys.clear();
  taps.clear();
  velocity.setScalar(0);
  drag = stick = null;
  up = swim = strafe = 0;
  $("stick").firstElementChild.style.transform = "";
}
function dispose() {
  const assets = new Set();
  scene.traverse((o) => {
    if (o.geometry) assets.add(o.geometry);
    if (o.shadow) assets.add(o.shadow);
    if (o.isInstancedMesh) assets.add(o);
    if (o.material)
      for (const m of [].concat(o.material)) {
        assets.add(m);
        if (m.map) assets.add(m.map);
        if (m.uniforms?.diveNoise) assets.add(m.uniforms.diveNoise.value);
      }
  });
  for (const item of assets) item.dispose();
}

function start(next, fromBoat) {
  if (scene) {
    save();
    dispose();
    party = null;
  }
  preferredThird = true;
  leaveHelm();
  zoom(false);
  surfaceMode = false;
  worldTime = 0;
  settings = defaults(next);
  multiplier = 1;
  $("rate").textContent = "1×";
  lit = next.index === 40;
  $("light").setAttribute("aria-pressed", lit);
  site = { ...next };
  drift.setScalar(0);
  conditionControls($("conditions"), site, settings);
  $("done").onclick = toggleConditions;
  $("quality").textContent = quality;
  $("quality").onclick = () => {
    quality = modes[(modes.indexOf(quality) + 1) % modes.length];
    try {
      localStorage.setItem("kritin-dive-detail", quality);
    } catch {}
    applyQuality();
  };
  $("conditions").hidden = true;
  conditionButton.setAttribute("aria-pressed", false);
  scene = new T.Scene();
  surge = createSurge(scene);
  floor = createFloor(site);
  silt = createSilt(scene, floor);
  floor.render(scene, (material, ground) => cover(material, surfaces, ground));
  collide = createLandmarks(scene, site, floor, generator(911));
  if (![9, 10, 11, 40].includes(site.index))
    scene.traverse((o) => {
      if (o.material?.map) cover(o.material, surfaces);
    });
  coral = createCoral(scene, site, floor, generator(648));
  const animalStart = scene.children.length;
  marine = createMarineLife(scene, site, floor);
  site.boat = mooring(site, floor, collide);
  extras = createExtras(scene, site, floor);
  animals = scene.children
    .slice(animalStart)
    .filter((o) => o.isInstancedMesh && o.name);
  for (const mesh of animals) {
    mesh.userData.population = mesh.count;
    enhanceFish(mesh.material);
  }
  macro = createMacro(scene, site, floor);
  site.dock = harbor(site, floor);
  boat = createBoat(scene, site);
  coast = createCoast(scene, site, floor, surfaces);
  nav = createNavigation(site, floor, collide, scene);
  party = createExpedition(scene, site, floor, collide, nav);
  divers = createDivers(scene, site, floor, collide);
  water = createWater(scene, site, renderer);
  chart = makeChart(site, floor, specials[site.index]);
  found = new Set();
  heading = (site.heading * Math.PI) / 180;
  pitch = site.pitch ?? -0.17;
  diver.set(site.spawn[0], -site.spawn[1], site.spawn[2]);
  destination = null;
  fishTime =
    [-1.6, 2.55, 0.1, 0, -0.6, 3.5, 1.45, 1.9, 0.2, 2][site.index] ?? 1.2;
  swimmer.reset(heading);
  elapsed = 0;
  air = 200;
  maxDepth = 0;
  current.setScalar(0);
  active = false;
  $("title").textContent = site.name;
  $("location").textContent = "Kritin Dive  /  " + region(site);
  $("hints").style.opacity = 1;
  $("notice").style.opacity = 0;
  noticeUntil = 0;
  $("notice").textContent = "";
  board();
  if (fromBoat) {
    deck.atWheel();
    deck.external = true;
    nav.arrive(fromBoat);
    notify("Arriving at " + site.name);
  }
  frame(0);
  $("loading").hidden = true;
}

function notify(text, seconds = 3.5) {
  $("notice").textContent = text;
  $("notice").style.opacity = 1;
  noticeUntil = worldTime + seconds;
}

function move(dt) {
  if (party.auto || party.locked) {
    if (diver.y < 0) updateDive(dt);
    return;
  }
  const key = (code) => +held(code);
  heading += dt * (key("ArrowRight") - key("ArrowLeft")) * 1.05;
  pitch = clamp(pitch + dt * (key("KeyI") - key("KeyK")) * 0.85, -1.54, 1.54);
  const forward = key("KeyW") - key("KeyS") + swim;
  const side = key("KeyD") - key("KeyA") + strafe;
  const lift =
    up +
    key("KeyE") +
    key("Space") +
    key("ArrowUp") -
    key("KeyQ") -
    key("ArrowDown") -
    key("ControlLeft");
  const fast = key("ShiftLeft") || key("ShiftRight");
  const pace = Math.max(multiplier, fast ? 4 : 1);
  const old = testPos.copy(diver);
  swimmer.step(
    diver,
    dt,
    heading,
    pitch,
    forward,
    side,
    lift,
    pace,
    current,
    settings.buoyancy * 0.01,
    macroMode ? 0.09 : 1,
  );
  nav.clearHull(diver, old, dt, pace);
  if (
    Math.max(Math.abs(diver.x), Math.abs(diver.z)) > nav.bound + 18 ||
    site.coastBlocked(diver.x, diver.z, 0.5)
  ) {
    diver.x = old.x;
    diver.z = old.z;
    notify("Edge of the dive site · Turn back", 1.5);
  }
  const bed = floor(diver.x, diver.z);
  if (bed + 0.68 > diver.y + 0.19 || bed > -0.54) {
    diver.x = old.x;
    diver.z = old.z;
  }
  diver.y = clamp(diver.y, floor(diver.x, diver.z) + 0.68, 0.22);
  collide(diver);
  if (diver.y > 0.24 || diver.y < floor(diver.x, diver.z) + 0.36)
    diver.copy(old);
  if (diver.y >= 0.22 && velocity.y > 0) velocity.y = 0;
  if (
    lift < 0 &&
    diver.y >= old.y - 0.000001 &&
    velocity.y < -0.2 &&
    worldTime > noticeUntil
  )
    notify("Below you · rock or deck", 1.5);
  if (
    lift > 0 &&
    diver.y <= old.y + 0.000001 &&
    diver.y < -0.1 &&
    worldTime > noticeUntil
  )
    notify(
      nav.underHull(diver.x, diver.z)
        ? "Clearing the boat hull"
        : "Overhead · swim clear to ascend",
      1.5,
    );
  updateDive(dt);
}
function updateDive(dt) {
  maxDepth = Math.max(maxDepth, -diver.y);
  if (diver.y < 0)
    air = Math.max(
      0,
      air - dt * 0.025 * (1 - diver.y / 10) * (1 + 0.32 * velocity.length()),
    );
  if (air === 0) {
    menu("finish");
    return;
  }
  site.points.forEach(([name, x, d, z], i) => {
    if (
      !found.has(i) &&
      Math.hypot(x - diver.x, d + diver.y, z - diver.z) < 5
    ) {
      found.add(i);
      save();
      notify(
        found.size === site.points.length
          ? "All landmarks found · Dive complete"
          : name + " · " + found.size + " / " + site.points.length,
        4,
      );
    }
  });
}

function updateLens() {
  camera.fov = macroMode
    ? Math.min(56, macroAngle / Math.min(camera.aspect, 1))
    : camera.aspect < 1
      ? 70
      : 58;
}
function zoom(on, angle = 22) {
  macroMode = on;
  $("wide").hidden = !on;
  macroAngle = angle;
  updateLens();
  camera.updateProjectionMatrix();
}
let deck, vessel, party;
function board() {
  clearLens();
  zoom(false);
  jumping = 0;
  aboard = true;
  destination = null;
  orbit = 0;
  lookDown = 0.22;
  surfaceMode = true;
  deck = createDeck();
  party.board();
  party.auto = true;
  if (elapsed > 0) deck.climb = 1.32;
  vessel = scene.getObjectByName("Dive boat");
  $("depth").textContent = "0.0";
  $("depthPad").hidden = false;
  $("helm").hidden = false;
  $("hints").style.opacity = 0;
  $("board").hidden = true;
  $("return").hidden = true;
  $("game").classList.add("aboard");
  $("hud").hidden = false;
  resume();
}
function leaveHelm() {
  clearLens();
  setView(preferredThird);
  surge?.reset();
  if (nav) nav.anchor();
  if (party && aboard) party.start(true);
  if (party) {
    party.auto = false;
    party.stage = party.locked = party.entering = false;
    party.waiting.fill(null);
  }
  zoom(false);
  aboard = false;
  jumping = 0;
  $("game").classList.remove("aboard");
  $("depthPad").hidden = false;
  $("helm").hidden = true;
  $("board").hidden = true;
  $("return").hidden = false;
  $("target").hidden = true;
}
function stopBoat() {
  release();
  nav.anchor();
  deck.engine = false;
  deck.rudder = 0;
}
function takeHelm() {
  if (!aboard || deck.target === "entry") return;
  if (deck.driving || deck.target === "wheel") {
    stopBoat();
    deck.walkTo("");
    deck.yaw = Math.PI;
    deck.pitch = -0.11;
    notify("Walk aft to the swim platform", 2);
  } else {
    release();
    deck.walkTo("wheel");
    notify("Walking to the helm", 1.6);
  }
}
function jump() {
  if (!aboard || deck.target === "entry") return;
  stopBoat();
  resume();
  deck.walkTo("entry");
  $("notice").style.opacity = 0;
}
function launchStride() {
  const auto = party.auto && destination === null;
  leaveHelm();
  party.auto = auto;
  party.start();
  active = true;
  surfaceMode = true;
  heading = nav.yaw + Math.PI;
  pitch = -0.17;
  swimmer.reset(heading);
  $("hints").style.opacity = 0;
  $("notice").style.opacity = 0;
}
function showMission() {
  const self = party.selected;
  const goal = site.points[party.team.target][0];
  const station = party.team.count;
  $("member").querySelector("span").textContent = roles[self];
  $("member").style.setProperty("--role", colors[self]);
  $("member").disabled = party.stage;
  $("follow").querySelector("span").textContent = party.auto
    ? self === 0
      ? "Auto lead"
      : "Follow lead"
    : "Free swim";
  $("follow").setAttribute("aria-pressed", String(party.auto));
  $("goal").textContent = aboard
    ? deck.driving
      ? ""
      : "5 divers · " + goal
    : party.stage
      ? party.phase
      : party.team.complete
        ? "Route complete · 5/5"
        : !party.auto && self !== 0
          ? "Lead · " + Math.round(diver.distanceTo(party.positions[0])) + " m"
          : station + 1 + "/5 · " + goal;
  $("teamBar").hidden = macroMode || (aboard && deck.driving);
}
function follow(on) {
  if (on === party.auto) return;
  party.auto = on;
  party.followLook = 0;
  if (!aboard) {
    swimmer.reset(heading, pitch);
    if (on) destination = null;
  }
  showMission();
}
$("follow").onclick = () => follow(!party.auto);
$("member").onclick = () => {
  if (!party.swap(diver)) return;
  if (!aboard) {
    heading = party.states[party.selected]?.heading ?? heading;
    swimmer.reset(heading, 0);
    pitch = -0.12;
    destination = null;
    clearLens();
    zoom(false);
  }
  showMission();
  notify(
    roles[party.selected] +
      "   ·   " +
      (party.selected === 0 ? "Lead the group" : "Follow the yellow tank"),
    2,
  );
};
function advanceParty(dt) {
  const manual =
    swim ||
    strafe ||
    up ||
    [
      "KeyW",
      "KeyS",
      "KeyA",
      "KeyD",
      "KeyQ",
      "KeyE",
      "Space",
      "ArrowUp",
      "ArrowDown",
      "ControlLeft",
    ].some(held);
  if (!party.locked && manual) follow(false);
  if (party.auto && !party.locked) {
    const turn = Number(held("ArrowRight")) - Number(held("ArrowLeft"));
    const tilt = Number(held("KeyI")) - Number(held("KeyK"));
    if (turn || tilt) {
      party.followLook = worldTime + 3;
      heading += turn * dt * 1.05;
      pitch = clamp(pitch + tilt * dt * 0.85, -1.54, 1.54);
    }
  }
  const previous = party.entering;
  const rate =
    party.auto && !party.stage
      ? Math.max(multiplier, held("ShiftLeft") || held("ShiftRight") ? 4 : 1)
      : 1;
  const n = Math.max(1, Math.ceil(dt * rate * 30));
  for (let i = 0; i < n; i++) {
    party.step(
      (dt * rate) / n,
      elapsed - dt + ((i + 1) * dt) / n,
      diver,
      current,
      heading,
      (self) => {
        if (audible && self) sound.splash();
      },
    );
  }
  jumping = party.entering ? 1 : 0;
  if (previous && !party.entering) {
    if (destination !== null) {
      const [, x, d, z] = site.points[destination];
      heading = Math.atan2(x - diver.x, diver.z - z);
      pitch = clamp(
        Math.atan2(-d - diver.y, Math.hypot(x - diver.x, z - diver.z)),
        -1.3,
        1.3,
      );
    }
    swimmer.reset(heading);
  }
  if (party.auto && !jumping && worldTime > party.followLook) {
    const lead = party.positions[0];
    const state = party.states[party.selected];
    const watchLead = party.selected !== 0 && lead.distanceToSquared(diver) > 1;
    const target = watchLead
      ? Math.atan2(lead.x - diver.x, diver.z - lead.z)
      : (state?.heading ?? heading);
    const turn = target - heading;
    heading +=
      Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 2.7));
    const angle = watchLead
      ? Math.atan2(
          lead.y - diver.y,
          Math.hypot(lead.x - diver.x, lead.z - diver.z),
        )
      : (state?.pitch ?? 0);
    pitch = T.MathUtils.damp(pitch, clamp(angle - 0.09, -0.89, 0.76), 3, dt);
  }
  showMission();
}
function sail(kind, next) {
  if (!aboard) board();
  resume();
  if (deck.x < -1) {
    notify("Walk back aboard or press G to take the helm");
    return;
  }
  deck.climb = 0;
  deck.atWheel();
  deck.external = true;
  if (nav.destination(kind, next) === false)
    notify("Passage blocked · Steer into open water");
  else
    notify(
      kind === "dock"
        ? "Returning to the pier"
        : kind === "buoy"
          ? "Returning to the reef"
          : "Sailing to " + next.name,
    );
}
function walkCamera() {
  const climb = T.MathUtils.smoothstep(deck.climb, 0, 1.32);
  const moving = climb > 0 ? 1 : deck.effort;
  const phase = climb > 0 ? -deck.climb * 8 : deck.phase;
  const y =
    deck.height() + 1.51 + 0.026 * moving * Math.sin(2 * phase) - 2.64 * climb;
  const z = deck.z + 1.62 * T.MathUtils.smoothstep(climb, 0, 0.38);
  const pos = vessel.localToWorld(probe.set(deck.x, y, z));
  const yaw = nav.yaw + deck.yaw;
  const compact = clamp((0.69 - camera.aspect) / 0.27, 0, 1);
  const back = deck.onPier() ? 3.4 : 2.43 + compact * 1.07;
  const dx = -Math.sin(deck.yaw),
    dz = Math.cos(deck.yaw);
  let length = back;
  if (!deck.onPier() && deck.x > -0.96 && !climb) {
    // Retract the camera before it enters the cylinder bank or wheelhouse.
    for (let i = 1; i <= 16; i++) {
      const x = deck.x + (dx * i * back) / 16,
        aft = z + (dz * i * back) / 16;
      if ((Math.abs(x) > 1.05 && aft < 7.92) || aft < -3.14) {
        length = ((i - 1) * back) / 16;
        break;
      }
    }
  }
  const chase = thirdPerson && !deck.driving && length > 1.06;
  scene.userData.stand(
    pos,
    yaw,
    chase,
    moving,
    phase,
    0,
    0,
    climb > 0
      ? 1
      : deck.target === "entry"
        ? T.MathUtils.smoothstep(deck.z, 8.12, 8.68)
        : 0,
  );
  if (deck.driving && deck.external) {
    const range = camera.aspect < 1 ? 29 : 22,
      dir = nav.yaw + orbit;
    camera.position.set(
      site.boat[0] - Math.sin(dir) * range * Math.cos(lookDown),
      2.9 + Math.sin(lookDown) * range,
      site.boat[1] + Math.cos(dir) * range * Math.cos(lookDown),
    );
    camera.lookAt(site.boat[0], 2.39, site.boat[1]);
  } else if (chase) {
    const aft = z + dz * length;
    const lift = aft < 7.5 ? 0.25 : 0.64 + compact * 0.16;
    camera.position.set(
      deck.x + dx * length,
      y + lift - 0.01 * moving * Math.sin(phase * 2),
      aft,
    );
    vessel.localToWorld(camera.position);
    camera.lookAt(
      testPos
        .copy(pos)
        .addScaledVector(safeCam.set(Math.sin(yaw), 0, -Math.cos(yaw)), 0.65)
        .setY(pos.y - 0.2 + Math.sin(deck.pitch - 0.042 * compact) * length),
    );
  } else {
    camera.position.copy(pos);
    camera.rotation.set(
      deck.pitch + vessel.rotation.x,
      -yaw,
      vessel.rotation.z * 0.7,
      "YXZ",
    );
  }
}
function drive(dt) {
  const key = (k) => +held(k);
  const forward = clamp(
    key("KeyW") + key("ArrowUp") - key("KeyS") - key("ArrowDown") + swim,
    -1,
    1,
  );
  const side = clamp(key("KeyD") - key("KeyA") + strafe, -1, 1);
  const turn = key("ArrowRight") - key("ArrowLeft");
  const steering = deck.driving;
  const throttle = steering ? forward : 0;
  let next,
    strideReady = false;
  if (throttle) deck.engine = true;
  const wasDocked = nav.docked;
  const oldYaw = nav.yaw;
  for (let left = dt; left > 0 && !next && !strideReady; left -= 0.04) {
    const h = Math.min(0.04, left);
    if (!steering)
      strideReady = deck.update(h, forward, side, turn, nav.docked);
    const rudder = steering && deck.engine ? clamp(side + turn, -1, 1) : 0;
    deck.rudder = T.MathUtils.damp(deck.rudder, rudder, 5, h);
    next = nav.update(
      h,
      throttle,
      Math.abs(deck.rudder) > 0.012 && !nav.pilot ? deck.rudder : rudder,
    );
    if (nav.docked && !wasDocked) break;
  }
  if (next) {
    start(next, site);
    return;
  }
  if (nav.docked && !wasDocked) {
    stopBoat();
    deck.walkTo("");
    deck.yaw = Math.PI;
    notify("Docked · Walk aft and cross the port gangway");
  }
  const rpm = deck.engine
    ? 690 + Math.min(2210, 165 * Math.abs(nav.speed) + 400 * Math.abs(throttle))
    : 0;
  deck.rpm = T.MathUtils.damp(deck.rpm, rpm, 4, dt);
  if (nav.pilot && dt) deck.rudder = clamp((nav.yaw - oldYaw) / dt, -1, 1);
  boat(worldTime, nav.speed, nav, deck);
  nav.transform();
  vessel.updateMatrixWorld();
  if (strideReady) {
    launchStride();
    frame(0);
    return;
  }
  const fov = deck.driving && !deck.external ? 77 : camera.aspect < 1 ? 70 : 58;
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  party.deck(worldTime, deck);
  showMission();
  walkCamera();
  camera.updateMatrixWorld();
  coast(worldTime, camera);
  anglesAndWater();
  const state =
    deck.climb > 0
      ? "Boarding"
      : deck.target === "entry"
        ? "Giant stride"
        : deck.target
          ? "To helm"
          : deck.onPier()
            ? "On pier"
            : nav.docked
              ? "Docked"
              : nav.castingOff
                ? "Casting off"
                : nav.pilot === "dock"
                  ? "Docking"
                  : nav.pilot
                    ? "Cruising"
                    : deck.driving
                      ? "At helm"
                      : "On deck";
  $("driveState").textContent = state;
  $("helm").dataset.mode = deck.driving ? "driving" : "walk";
  $("knots").textContent = (nav.speed * 1.944).toFixed(1) + " kt";
  $("dock").textContent = nav.docked ? "Depart" : "Dock";
  $("ignition").hidden = !deck.driving;
  $("ignition").textContent = deck.engine
    ? Math.round(deck.rpm / 10) * 10 + " rpm"
    : "Start engine";
  $("ignition").title = deck.engine ? "Stop engine (I)" : "Start engine (I)";
  $("takeHelm").firstChild.nodeValue = deck.driving
    ? "Leave helm "
    : deck.target === "wheel"
      ? "Cancel "
      : "Take helm ";
  $("deckHelp").textContent = deck.driving
    ? "W S throttle · A D steer · V camera"
    : deck.onPier()
      ? "G to return to boat"
      : "WASD to walk · Drag to look";
  $("anchor").hidden = !deck.driving;
  $("steer").hidden = !deck.driving;
  $("target").hidden = true;
  $("progress").textContent = region(site);
  const h = nav.yaw + (deck.driving ? 0 : deck.yaw);
  drawCompass((h * 180) / Math.PI);
  chart(testPos.set(site.boat[0], 0, site.boat[1]), h, found);
  if (worldTime > noticeUntil) $("notice").style.opacity = 0;
}
function anglesAndWater() {
  scene.userData.updateWreck?.(worldTime, current);
  floor.cull(camera.position);
  water(worldTime, camera, lit, settings, drift);
  renderer.render(scene, camera);
}
function frame(dt) {
  if (audible) sound.mix(aboard || diver.y > 0, aboard ? deck.rpm : 0);
  if (aboard) {
    drive(dt);
    worldTime += dt;
    return;
  }
  elapsed += dt;
  const bearing = (settings.direction * Math.PI) / 180;
  // The plating shelters the hold from the open-water current.
  const sheltered =
    (site.index === 40 &&
      Math.abs(diver.x) < 4 &&
      Math.abs(diver.z) < 33 &&
      diver.y < -16) ||
    (site.index === 10 &&
      Math.abs(diver.x) < 7.5 &&
      Math.abs(diver.z) < 49 &&
      (diver.y < -23 || (diver.y < -14 && diver.z < -18 && diver.z > -42)));
  const flow =
    settings.current *
    (macroMode ? 0.009 : sheltered ? 0.07 : 1) *
    (1 + 0.16 * Math.sin(elapsed * 0.49)) *
    (diver.y >= 0 ? 0.15 : 1);
  current.set(Math.sin(bearing) * flow, 0, -Math.cos(bearing) * flow);
  drift.addScaledVector(current, dt);
  site.fog = 1 / settings.visibility;
  advanceParty(dt);
  const steps = Math.max(1, Math.ceil(dt * 64));
  for (let step = 0; step < steps && !panel; step++) move(dt / steps);
  worldTime += dt;
  camera.position.copy(diver);
  if (surfaceMode) camera.position.y += 0.033 * Math.sin(1.1 * elapsed);
  if (surfaceMode !== diver.y > 0) {
    surfaceMode = diver.y > 0;
    if (surfaceMode) {
      clearLens();
      pitch = 0.07;
      zoom(false);
    } else if (pitch > -0.1) pitch = -0.12;
  }
  camera.rotation.set(
    pitch + 0.0035 * Math.cos(1.1 * elapsed),
    -heading,
    0.006 * Math.sin(elapsed * 0.54),
    "YXZ",
  );
  let showPlayer = thirdPerson && !macroMode;
  if (showPlayer && !jumping) {
    // Walk the camera arm back until the first obstruction to avoid seeing through walls.
    const chase = clamp(pitch, -1.05, 1.01);
    safeCam
      .set(0, 1.06, 3.21)
      .applyEuler(new T.Euler(chase, -heading, 0, "YXZ"));
    if (!surfaceMode) safeCam.y = Math.min(safeCam.y, -diver.y - 0.13);
    else safeCam.y = Math.max(0.78, safeCam.y);
    for (let i = 1; i <= 19; i++) {
      testPos.copy(diver).addScaledVector(safeCam, i / 19);
      probe.copy(testPos);
      collide(probe);
      if (
        (testPos.y > -1.96 && nav.underHull(testPos.x, testPos.z)) ||
        testPos.y < floor(testPos.x, testPos.z) + 0.35 ||
        probe.distanceToSquared(testPos) > 0.0001
      )
        break;
      camera.position.copy(testPos);
    }
    if (camera.position.distanceTo(diver) < 1.6) {
      camera.position.copy(diver);
      showPlayer = false;
    } else {
      probe
        .copy(diver)
        .addScaledVector(
          testPos.set(
            Math.sin(party.auto ? heading : swimmer.heading),
            0,
            -Math.cos(party.auto ? heading : swimmer.heading),
          ),
          0.65,
        );
      probe.y += 0.11;
      camera.lookAt(probe);
    }
  }
  if (
    party.stage &&
    thirdPerson &&
    party.clock < 8.5 &&
    (party.locked || party.auto)
  ) {
    // Observe each buddy clear the step before settling into the chase view.
    const mix = T.MathUtils.smoothstep(party.clock, 6.92, 8.5);
    const c = Math.cos(nav.yaw),
      s = Math.sin(nav.yaw);
    const [x, z] = site.boat;
    const height = 3.04 - 1.31 * T.MathUtils.smoothstep(party.clock, 1, 7);
    const wide = camera.aspect < 1 ? 6.1 : 4.5;
    const watch = safeCam.set(
      x + wide * c - 13.4 * s,
      height,
      z + wide * s + 13.4 * c,
    );
    camera.position.lerp(watch, 1 - mix);
    camera.lookAt(
      testPos.set(x - s * 10.34, 1.19, z + c * 10.34).lerp(diver, mix),
    );
    showPlayer = true;
  }
  camera.updateMatrixWorld();
  coast(worldTime, camera);
  boat(worldTime, 0, nav);
  nav.transform();
  const distance = Math.hypot(diver.x - site.boat[0], diver.z - site.boat[1]);
  const near = nav.nearBoat(diver);
  $("board").hidden =
    (!surfaceMode && !near) || jumping > 0 || (party.stage && party.auto);
  $("return").hidden = !$("board").hidden || jumping > 0;
  $("depthPad").hidden = !!jumping;
  $("board").textContent = near
    ? "Climb aboard · G"
    : "Return to boat · G  /  " + Math.round(distance) + " m";
  $("push").hidden = $("mask").hidden = surfaceMode || jumping > 0;
  scene.userData.viewHeight = view.height;
  surge.update(elapsed, current);
  silt(elapsed, diver, swimmer, current, camera);
  divers(
    elapsed,
    diver,
    swimmer.heading,
    swimmer.pitch,
    velocity.length(),
    showPlayer,
    swimmer.stroke,
    current,
    camera,
  );
  scene.userData.updateWreck?.(worldTime, current);
  floor.cull(camera.position);
  water(worldTime, camera, lit, settings, drift);
  coral(camera, elapsed, current);
  fishTime += dt * (active || fishTime > 3.6 ? 1 : 0.62);
  marine(fishTime, camera, diver, current, settings.fish / 100);
  extras(fishTime, camera);
  macro(elapsed, camera);
  for (const mesh of animals) {
    const n = mesh.userData.population;
    if (mesh.geometry.attributes.beat) continue;
    else mesh.count = Math.round((n * settings.fish) / 100);
  }
  renderer.render(scene, camera);
  $("depth").textContent = Math.max(0, -diver.y).toFixed(1);
  $("time").textContent = clock(elapsed);
  $("air").textContent = Math.ceil(air);
  $("tank").style.width = air / 2 + "%";
  $("tank").style.background = air < 50 ? "#ffb870" : "";
  $("progress").textContent =
    found.size + " / " + site.points.length + " spots";
  drawCompass((heading * 180) / Math.PI);
  chart(diver, heading, found);
  if (destination !== null) {
    const [label, x, d, z] = site.points[destination];
    const dist = Math.hypot(x - diver.x, d + diver.y, z - diver.z);
    const angle = Math.atan2(x - diver.x, diver.z - z) - heading;
    const turn = Math.atan2(Math.sin(angle), Math.cos(angle));
    $("target").textContent =
      (Math.abs(turn) < 0.25 ? "↑" : turn < 0 ? "←" : "→") +
      " " +
      label +
      "   " +
      Math.ceil(dist) +
      " m · " +
      d +
      " m deep";
    if (dist < 5) destination = null;
  }
  $("target").hidden = destination === null;
  if (worldTime > noticeUntil) $("notice").style.opacity = 0;
  if (elapsed > 10) $("hints").style.opacity = 0;
}

function resume() {
  release();
  panel = "";
  $("overlay").hidden = true;
  $("hud").inert = false;
  if (audible) sound.play(elapsed, aboard || surfaceMode);
}

function save() {
  if (site && elapsed > 0) recordDive(site, found, maxDepth, elapsed);
}
window.addEventListener("pagehide", save);
// Keys 0 and 6 are viewpoints, separate from the five discoverable spots.
function teleport(i) {
  const entry = i === -1;
  const view = entry
    ? [
        "Entry view",
        ...site.spawn,
        (site.heading * Math.PI) / 180,
        site.pitch ?? -0.17,
      ]
    : i === 5
      ? specials[site.index]
      : extraViews(site)[i - 6];
  const [label, x, d, z] = view ?? site.points[i];
  leaveHelm();
  zoom(i === 5 && site.index === 16);
  surfaceMode = false;
  if (!$("conditions").hidden) toggleConditions();
  diver.set(x, -d, z);
  if (!entry) diver.y = Math.max(diver.y, floor(x, z) + 1.12);
  collide(diver);
  const [, nx, , nz] = site.points[(i + 1) % site.points.length];
  heading = Math.atan2(nx - x, z - nz);
  pitch = -0.12;
  if (view) {
    heading = view[4];
    pitch = view[5];
    if (!entry) setView(false);
  } else if (site.index === 6) {
    heading = [0, Math.PI / 2, Math.PI, 0, 0.7][i];
    pitch = [-0.4, 0, -0.28, 0, -0.38][i];
  } else if (site.index === 10) {
    heading = [-0.24, Math.PI / 2, -Math.PI / 2, Math.PI, Math.PI][i];
    pitch = [-0.037, 0, 0, 0, -1.44][i];
  } else if (site.index === 11) {
    heading = [Math.PI, 0, 0, 0, 0][i];
    pitch = [-0.16, -0.31, -0.08, -0.13, -0.35][i];
  } else if (site.index === 40) {
    heading = [-1.9, Math.PI, 0, Math.PI, -Math.PI / 2][i];
    pitch = [-0.18, 0, -0.12, 0, -0.08][i];
  } else if (site.index === 9) heading = 0;
  else if (site.index === 7 && i < 3) heading = Math.PI / 2;
  destination = null;
  swimmer.reset(heading);
  resume();
  active = true;
  notify(label + "  /  " + d + " m" + (macroMode ? "  ·  Z to zoom out" : ""));
}

function menu(which) {
  if (!scene) return;
  release();
  panel = which;
  $("overlay").hidden = false;
  $("conditions").hidden = true;
  conditionButton.setAttribute("aria-pressed", false);
  $("hud").hidden = false;
  $("hud").inert = true;
  $("close").hidden = air <= 0;
  sound?.pause();
  save();
  const box = $("panel");
  box.className = ["map", "sites", "log", "macro"].includes(which)
    ? "wide"
    : "";
  const header = (title) =>
    "<small>Kritin Dive Thailand &nbsp; / &nbsp; " +
    region(site) +
    "</small><h1>" +
    title +
    "</h1>";
  function tabs() {
    const nav = document.createElement("div");
    nav.className = "mapNav";
    box.append(nav);
    for (const [key, label] of [
      ["sites", "Regions"],
      ["map", "Local chart"],
    ]) {
      action(label, () => menu(key), which === key ? "selected" : "", nav);
    }
  }
  if (which === "map" || which === "sites") {
    box.className = "wide atlas";
    box.innerHTML =
      '<div class="atlasBrand"><svg viewBox="0 0 44 36"><path d="M2 18C9 17 13 7 23 7s12 8 19 8M3 24c9 0 13-9 20-9 6 0 11 7 17 7M8 29c6 0 9-6 15-6 4 0 9 5 13 5"/></svg>Kritin Dive Thailand</div>';
    tabs();
    action("×", air > 0 ? resume : () => menu("finish"), "atlasClose");
    box.lastElementChild.setAttribute("aria-label", "Close map");
    $("close").hidden = true;
  }
  if (which === "map") {
    box.classList.add("local");
    box.insertAdjacentHTML(
      "beforeend",
      '<div class="atlasBody"><div id="plot"><canvas id="chart" aria-label="Illustrative dive chart. Select a numbered marker to teleport." width="780" height="780"></canvas></div><div id="list"><small>' +
        region(site) +
        "</small><h2>" +
        site.name +
        "</h2><p>" +
        entries[site.index].note +
        " " +
        party.tour.note +
        "</p><p>Guide · " +
        party.tour.order.map((i) => i + 1).join(" → ") +
        " · Simulated route</p></div></div>",
    );
    const markers = chart(
      aboard ? testPos.set(site.boat[0], 0, site.boat[1]) : diver,
      aboard ? nav.yaw : heading,
      found,
      $("chart"),
    );
    $("chart").onclick = (e) => {
      const r = $("chart").getBoundingClientRect(),
        size = Math.min(r.width, r.height);
      const x = ((e.clientX - r.left - r.width / 2) / size) * 344;
      const z = ((e.clientY - r.top - r.height / 2) / size) * 344;
      const distances = markers.map((m) => Math.hypot(x - m.x, z - m.z));
      const nearest = Math.min(...distances);
      if (nearest < 16) teleport(markers[distances.indexOf(nearest)].i);
    };
    site.points.forEach(([label, x, d, z], i) => {
      const row = document.createElement("div");
      row.className = "row";
      $("list").append(row);
      action(
        '<span class="number">' +
          (i + 1) +
          "</span>" +
          label +
          '<span class="detail">' +
          d +
          " m</span>",
        () => {
          if (aboard) {
            jump();
          }
          heading = Math.atan2(x - diver.x, diver.z - z);
          pitch = clamp(
            Math.atan2(-d - diver.y, Math.hypot(x - diver.x, z - diver.z)),
            -1.3,
            1.3,
          );
          follow(false);
          destination = i;
          resume();
        },
        found.has(i) ? "selected" : "",
        row,
      );
      action("Teleport", () => teleport(i), "jump", row);
    });
    if (destination !== null)
      action(
        "Stop tracking",
        () => {
          destination = null;
          resume();
        },
        "",
        $("list"),
      );
    $("list").insertAdjacentHTML("beforeend", "<small>Quick access</small>");
    if (specials[site.index]) {
      action(
        '<span class="number" style="color:#ffab79">6</span>' +
          specials[site.index][0] +
          '<span class="detail">' +
          (site.index === 16 ? "Close-up" : "Teleport") +
          "</span>",
        () => teleport(5),
        "",
        $("list"),
      );
    }
    extraViews(site).forEach(([label, , depth], index) =>
      action(
        '<span class="number">' +
          (7 + index) +
          "</span>" +
          label +
          '<span class="detail">' +
          depth +
          " m</span>",
        () => teleport(6 + index),
        "",
        $("list"),
      ),
    );
    action(
      '<span class="number" style="color:#81e4cf">0</span>Entry view<span class="detail">Teleport</span>',
      () => teleport(-1),
      "",
      $("list"),
    );
    action(
      'Macro life <span class="detail">Z</span>',
      () => menu("macro"),
      "",
      $("list"),
    );
    action(
      'Surface by the boat <span class="detail">B</span>',
      jumpToBoat,
      "",
      $("list"),
    );
    action(
      aboard ? "Back to boat" : "Resume dive",
      resume,
      "primary",
      $("list"),
    );
    return;
  } else if (which === "macro") {
    box.innerHTML =
      header("Macro life") +
      '<p>Jump to a close view. Press Z again to return to your normal field of view.</p><div class="microGrid" id="microGrid"></div>';
    for (const [name, x, d, z, length] of macro.points) {
      action(
        name + '<span class="detail">' + d.toFixed(1) + " m</span>",
        () => {
          leaveHelm();
          zoom(true, clamp(length * 134, 7.4, 36));
          surfaceMode = false;
          diver.set(x, -d + 0.76, z + 0.25);
          diver.y = Math.max(diver.y, floor(x, z + 0.25) + 0.7);
          collide(diver);
          heading = 0;
          swimmer.reset(0);
          pitch = -Math.atan2(diver.y + d, 0.25);
          destination = null;
          resume();
          notify(name, 1.8);
        },
        "",
        $("microGrid"),
      );
    }
    action("Back to map", () => menu("map"));
  } else if (which === "sites") {
    showAtlas(box, {
      site,
      aboard,
      select: start,
      sail,
      board,
      resume: air > 0 ? resume : () => start(site),
      action,
    });
    return;
  } else if (which === "log") {
    box.innerHTML =
      header("Dive log") +
      '<div class="layout"><div id="dives"></div><div id="details"></div></div>';
    const detail = (next) => {
      const log = logEntry(next);
      const card = $("details");
      card.innerHTML =
        "<small>" + next.sea + "</small><h2>" + next.name + "</h2>";
      const url = thumbnail(next);
      if (url) {
        const image = new Image();
        image.src = url;
        image.alt = next.name;
        card.append(image);
      }
      const summary = document.createElement("p");
      summary.textContent =
        log.duration !== undefined
          ? (log.spots || 0) +
            " / 5 best · " +
            Number(log.deepest).toFixed(1) +
            " m deepest · " +
            clock(log.duration) +
            " longest"
          : "No dives yet.";
      card.append(summary);
      const labels = document.createElement("div");
      labels.className = "tags";
      for (const animal of log.species || []) {
        const tag = document.createElement("span");
        tag.textContent = animal;
        labels.append(tag);
      }
      card.append(labels);
      const info = document.createElement("p");
      info.textContent =
        "Press C to save a photo. The log keeps your latest image per site and the species you photograph on this device.";
      info.className = "note";
      card.append(info);
      action("Start a new dive", () => start(next), "", card);
    };
    for (const zone of regions) {
      const caption = document.createElement("small");
      caption.textContent = zone;
      $("dives").append(caption);
      for (const next of sites.filter((o) => region(o) === zone))
        action(
          next.name +
            '<span class="detail">' +
            (logEntry(next).spots || 0) +
            " / 5</span>",
          () => detail(next),
          "",
          $("dives"),
        );
    }
    detail(site);
  } else {
    $("close").hidden = true;
    renderer.render(scene, camera);
    const capture = document.createElement("canvas");
    capture.width = 960;
    capture.height = 320;
    const h = Math.min(view.height, view.width / 3);
    capture
      .getContext("2d")
      .drawImage(
        view,
        (view.width - h * 3) / 2,
        (view.height - h) / 2,
        h * 3,
        h,
        0,
        0,
        960,
        320,
      );
    showPause(box, {
      site,
      zone: region(site),
      photo: capture.toDataURL("image/jpeg", 0.88),
      time: clock(elapsed),
      deepest: maxDepth.toFixed(1),
      found: found.size,
      aboard,
      ended: which === "finish",
      menu,
      board: aboard ? jump : board,
      jumpToBoat,
      conditions: () => {
        resume();
        toggleConditions();
      },
      restart: () => start(site),
      resume,
    });
    return;
  }
  if (air > 0)
    action(aboard ? "Back to boat" : "Resume dive", resume, "primary");
  box.scrollTop = 0;
}
function action(label, fn, css = "", parent = $("panel")) {
  const button = document.createElement("button");
  button.innerHTML = label;
  button.className = css;
  button.onclick = fn;
  parent.append(button);
}
$("return").onclick = jumpToBoat;
$("board").onclick = board;
$("wide").onclick = () => zoom(false);
$("jump").onclick = jump;
$("route").onclick = () => menu("sites");
$("dock").onclick = () => sail(nav.docked ? "buoy" : "dock");
$("anchor").onclick = stopBoat;
$("takeHelm").onclick = takeHelm;
$("ignition").onclick = () => {
  if (deck.engine) stopBoat();
  else deck.engine = true;
};
$("close").onclick = resume;
$("pause").onclick = () => menu("pause");
$("map").onclick = () => menu("sites");
$("place").onclick = () => menu("sites");
$("overlay").onclick = (e) => {
  if (e.target === $("overlay") && air > 0) resume();
};
function photo() {
  renderer.render(scene, camera);
  const subject = aboard || surfaceMode ? null : identify(scene, camera);
  takePhoto(site, view, subject);
  save();
  const label = subject
    ? subject.name +
      " · " +
      (subject.size >= 1
        ? subject.size.toFixed(1) + " m"
        : Math.round(subject.size * 100) + " cm") +
      (subject.name.includes("manta") ? " wingspan" : "")
    : "Reef photo";
  notify(label + " · Saved");
  $("flash").animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 280 });
  const a = document.createElement("a");
  a.download =
    "Kritin Dive - " +
    site.name +
    " " +
    (subject?.name || "reef") +
    " " +
    pad(elapsed / 60) +
    "m" +
    pad(elapsed % 60) +
    "s.jpg";
  a.href = view.toDataURL("image/jpeg", 0.96);
  a.click();
}
$("photo").onclick = photo;
$("perspective").onclick = () => {
  if (aboard && deck.driving) {
    deck.external = !deck.external;
    deck.yaw = 0;
    deck.pitch = -0.32;
    notify(deck.external ? "Chase camera" : "Wheelhouse", 1.4);
    return;
  }
  if (flooded) clearLens();
  else {
    setView(!thirdPerson);
    preferredThird = thirdPerson;
  }
  notify(thirdPerson ? "Third person" : "First person", 1.6);
};
$("light").onclick = () => {
  lit = !lit;
  $("light").setAttribute("aria-pressed", lit);
  notify(lit ? "Dive light on" : "Dive light off", 1.6);
};
$("speed").onclick = () => {
  multiplier = speeds[(speeds.indexOf(multiplier) + 1) % speeds.length];
  $("rate").textContent = multiplier + "×";
  notify("Swim speed  " + multiplier + "×", 1.5);
};
$("audio").onclick = () => {
  sound ??= createSound();
  audible = !audible;
  if (audible) sound.play(elapsed, aboard || surfaceMode);
  else sound.pause();
  $("soundIcon").setAttribute(
    "d",
    audible ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "m16 10 5 5m0-5-5 5",
  );
  $("audio").setAttribute("aria-pressed", audible);
};

window.onkeydown = (e) => {
  if (
    !scene ||
    (e.ctrlKey && e.code !== "ControlLeft") ||
    e.metaKey ||
    e.altKey
  )
    return;
  if (e.code === "Escape" && !$("conditions").hidden) {
    toggleConditions();
    return;
  }
  if (e.code === "KeyB" && !e.repeat && air > 0) {
    jumpToBoat();
    return;
  }
  if (e.code === "Escape" || e.code === "KeyP") {
    if (!e.repeat) {
      if (panel && air > 0) resume();
      else if (!panel) menu("pause");
    }
    return;
  }
  if ((e.code === "KeyM" || e.code === "Tab") && air > 0) {
    e.preventDefault();
    if (!e.repeat) panel === "sites" ? resume() : menu("sites");
    return;
  }
  if (e.code === "KeyT" && !e.repeat && air > 0) {
    panel === "map" ? resume() : menu("map");
    return;
  }
  if (e.code === "Digit0" && !e.repeat && air > 0) {
    teleport(-1);
    return;
  }
  if (specials[site.index] && e.code === "Digit6" && !e.repeat && air > 0) {
    teleport(5);
    return;
  }
  if (
    /^Digit[789]$/.test(e.code) &&
    extraViews(site)[Number(e.code.slice(-1)) - 7] &&
    !e.repeat &&
    air > 0
  ) {
    teleport(Number(e.code.slice(-1)) - 1);
    return;
  }
  if (panel === "map" && /^Digit[1-5]$/.test(e.code)) {
    teleport(Number(e.code.slice(-1)) - 1);
    return;
  }
  if (
    panel ||
    (!$("conditions").hidden &&
      e.target.tagName === "INPUT" &&
      e.code.startsWith("Arrow"))
  )
    return;
  if (e.repeat && ["Space", "KeyG"].includes(e.code) && !keys.has(e.code)) {
    e.preventDefault();
    return;
  }
  if (!e.repeat) {
    if (e.code === "KeyN") {
      $("member").click();
      return;
    }
    if (e.code === "KeyY") {
      $("follow").click();
      return;
    }
    if (e.code === "KeyG") {
      if (jumping) return;
      aboard ? takeHelm() : board();
      return;
    }
    if (aboard && e.code === "KeyI" && deck.driving) $("ignition").click();
    if (aboard && e.code === "Space") {
      e.preventDefault();
      jump();
      return;
    }
    if (e.code === "KeyX") $(aboard ? "anchor" : "push").click();
    if (!aboard && e.code === "KeyU") $("mask").click();
    if (aboard && e.code === "KeyK") $("dock").click();
    if (e.code === "KeyZ") {
      macroMode ? zoom(false) : menu("macro");
      return;
    }
    const btn = {
      KeyC: "photo",
      KeyV: "perspective",
      KeyR: "speed",
      KeyL: "light",
      KeyF: "settings",
    }[e.code];
    if (btn) $(btn).click();
    if (e.code === "KeyH") $("hud").hidden = !$("hud").hidden;
    if (e.code === "KeyJ") menu("log");
    if (/^Digit[1-5]$/.test(e.code)) teleport(Number(e.code.slice(-1)) - 1);
  }
  if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
  if (!e.repeat) pressMotion(e.code);
  keys.add(e.code);
  active = true;
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  release();
  if (!panel && active) menu("pause");
};
document.onvisibilitychange = () => {
  if (document.hidden && !panel) menu("pause");
};
view.onpointerdown = (e) => {
  active = true;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  view.setPointerCapture(e.pointerId);
};
view.onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return;
  if (aboard && (!deck.driving || !deck.external) && !deck.target) {
    deck.yaw += (e.clientX - drag.x) * 0.005;
    deck.pitch = clamp(deck.pitch - (e.clientY - drag.y) * 0.004, -1.18, 1.04);
  } else if (aboard) {
    orbit += (e.clientX - drag.x) * 0.005;
    lookDown = clamp(lookDown + (e.clientY - drag.y) * 0.004, -0.045, 1.16);
  } else {
    party.followLook = worldTime + 4;
    const sensitivity = macroMode ? camera.fov * 0.000058 : 0.004;
    heading += (e.clientX - drag.x) * sensitivity;
    pitch = clamp(pitch - (e.clientY - drag.y) * sensitivity, -1.54, 1.54);
  }
  drag.x = e.clientX;
  drag.y = e.clientY;
};
view.onlostpointercapture = () => (drag = null);
const padControl = $("stick");
padControl.onpointerdown = (e) => {
  active = true;
  stick = e.pointerId;
  padControl.setPointerCapture(stick);
  padControl.onpointermove(e);
};
padControl.onpointermove = (e) => {
  if (stick !== e.pointerId) return;
  const rect = padControl.getBoundingClientRect();
  strafe = clamp((e.clientX - rect.left - rect.width / 2) / 38, -1, 1);
  swim = clamp((rect.top + rect.height / 2 - e.clientY) / 38, -1, 1);
  padControl.firstElementChild.style.transform =
    "translate(" + strafe * 30 + "px," + -swim * 30 + "px)";
};
padControl.onlostpointercapture = () => {
  stick = null;
  swim = strafe = 0;
  padControl.firstElementChild.style.transform = "";
};
for (const control of document.querySelectorAll("[data-key]")) {
  const code = control.dataset.key;
  control.onpointerdown = (e) => {
    active = true;
    control.setPointerCapture(e.pointerId);
    pointerKeys.add(code);
    pressMotion(code);
  };
  control.onlostpointercapture =
    control.onpointercancel =
    control.onpointerup =
      () => pointerKeys.delete(code);
}
let previous = 0;
function tick(time) {
  if (!panel) frame(previous ? clamp((time - previous) / 1000, 0, 0.24) : 0);
  previous = time;
  requestAnimationFrame(tick);
}
loadSurfaces()
  .then((images) => {
    surfaces = images;
    const entry = new URLSearchParams(location.search);
    const skip = entry.get("scene");
    const destinationSite = sites.find((s) => s.name === entry.get("site"));
    start(
      destinationSite ??
        (skip === "chang" ? sites.find((s) => s.index === 10) : sites[0]),
    );
    if (skip === "regions") menu("sites");
    requestAnimationFrame(tick);
  })
  .catch((error) => {
    $("loading").textContent =
      "Unable to load the reef. Reload the game to try again.";
    console.error(error);
  });
