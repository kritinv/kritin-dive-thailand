import previews from "dive-previews";
import { createHookRig } from "./controls/reef-hook.js";
import { maskFov, maskImmersion, pupilOffset } from "./controls/mask-view.js";
import {
  createChaseClearance,
  createChaseOrbit,
  clearsKick,
  chaseArm,
  frameFins,
} from "./controls/diver-contact.js";
import { startAnalytics } from "./ui/analytics.js";
import { createAutopilot } from "./controls/autopilot.js";
import { diveCurrent } from "./controls/current.js";
import { renderLoop } from "./controls/render-loop.js";
import { dress, outfitter, fogEnabled } from "./ui/gear.js";
import { findOtherLife, focusMark } from "./ui/finder.js";
import { groupedLife } from "./ui/sightings.js";
import { showFishLog } from "./ui/fish-log.js";
import { fishIndex } from "./ui/fish-index.js";
import { preparePhotos } from "./ui/local-photos.js";
import { populateLife } from "./ui/field-guide.js";
import { siteRosters } from "./sites/site-inventory.js";
import { speciesCard, closeSpecies } from "./ui/species-card.js";
import { inspection, pickLife } from "./ui/inspection.js";
import { createBajaAnimals } from "./marine/baja/animals.js";
import { createImpactMeter } from "./controls/impact.js";
import { readPosition, positionURL, copyPosition } from "./controls/share.js";
import { createOptics, displayMaterials } from "./environment/optics.js";
import { entries } from "./sites/entries.js";
import { createDeck, entryLimit } from "./boats/deck.js";
import { createExpedition } from "./divers/expedition.js";
import { createSilt } from "./divers/silt.js";
import { showPause } from "./ui/pause.js";
import { createSurge } from "./divers/surge.js";
import { createScooter } from "./divers/scooter.js";
import { createBubbleRings } from "./divers/bubble-rings.js";
import { specials, extraViews } from "./sites/views.js";
import { openSiteMap } from "./ui/site-map.js";
import { linkChart, chartDepth } from "./ui/chart-interaction.js";
import { countries as atlasCountries } from "./sites/country-view.js";
import { showAtlas } from "./ui/atlas.js";
import { createNavigation, region, regions } from "./controls/navigation.js";
import { createCoast } from "./environment/coast.js";
import { createEncounters } from "./marine/encounters.js";
import { createJellies } from "./marine/jellyfish.js";
import { createMacro } from "./marine/macro.js";
import { createBoat } from "./boats/boat.js";
import { createExtras } from "./marine/extras.js";
import { mooring, harbor } from "./environment/ocean.js";
import { defaults, conditionControls } from "./controls/conditions.js";
import { enhanceFish } from "./marine/fish/scales.js";
import * as T from "three";
import { cover, loadSurfaces } from "./environment/surfaces.js";
import { bakeRockShade } from "./environment/rock-shade.js";
import { createDivers } from "./divers/divers.js";
import { createSwimmer, swimPace } from "./controls/swimming.js";
import { createSound, prepareSound } from "./divers/breathing.js";
import {
  logEntry,
  recordInspection,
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
import { preloadWreck } from "./sites/wrecks/growth.js";
import { finishWreck } from "./sites/wrecks/encrustation.js";
import { createOutcrops } from "./environment/outcrops.js";
import { createCoral } from "./marine/reef/coral.js";
import { drawCompass, makeChart } from "./ui/instruments.js";

const $ = (id) => document.getElementById(id);
// Leave unchanged DOM nodes in place. Updating textContent on every
// animation frame can force a relayout even when the reading is stable.
function reading(id, value) {
  const element = $(id);
  if (element.textContent !== value) element.textContent = value;
}
function hide(id, hidden) {
  const element = $(id);
  if (element.hidden !== hidden) element.hidden = hidden;
}
const clamp = T.MathUtils.clamp;
const view = $("view");
let batterySaver = true;
try {
  batterySaver = localStorage.getItem("kritin-dive-save-power") !== "off";
} catch {}
const playLoop = renderLoop(
  (dt) => {
    if (loading || panel) {
      playLoop.stop();
      return;
    }
    frame(dt);
    if (!loading && !panel && !jumping && worldTime - lastAddress > 1.5)
      syncAddress();
  },
  requestAnimationFrame,
  cancelAnimationFrame,
  (dt) => {
    if (!panel && !loading) frame(dt, true);
  },
);
playLoop.background(document.hidden);
let renderer;
try {
  renderer = new T.WebGLRenderer({
    canvas: view,
    antialias: true,
    alpha: false,
    powerPreference: batterySaver ? "low-power" : "default",
  });
} catch (error) {
  $("loading").textContent =
    "Enable WebGL 2 in your browser to play Kritin Dive.";
  throw error;
}
const renderWater = createOptics(renderer);
const drawScene = (world, camera, mode) =>
  renderWater(world, camera, mode, batterySaver);
const inspect = inspection(view, $("identification"), {
  pick(x, y) {
    if (
      loading ||
      !scene ||
      aboard ||
      jumping ||
      surfaceMode ||
      panel ||
      !$("conditions").hidden
    )
      return null;
    return pickLife(
      scene,
      camera,
      x,
      y,
      Math.min(24, settings.visibility * 1.2),
    );
  },
  open(item, e) {
    menu("species", {
      item,
      location: site,
      click: { x: e.clientX, y: e.clientY },
    });
  },
});
const marker = focusMark($("followLife"));
let surfaces;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const camera = new T.PerspectiveCamera(63, 1, 0.048, 650);
let immersion = 0;
const diver = new T.Vector3(),
  swimmer = createSwimmer(),
  velocity = swimmer.velocity;
const health = createImpactMeter();
const wanted = new T.Vector3();
const canDive = () => air > 0 && health.hp > 0;
function displayHealth(loss = 0) {
  reading("hp", String(health.hp));
  $("health").classList.toggle("wounded", health.hp < 100);
  $("health").classList.toggle("critical", health.hp <= 30);
  if (loss) {
    notify("Impact  −" + loss + " HP", 1.2);
    $("impact")
      .getAnimations()
      .forEach((a) => a.cancel());
    $("impact").animate(
      [
        {
          opacity: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? 0.32
            : 0.88,
        },
        { opacity: 0 },
      ],
      { duration: 720, easing: "ease-out" },
    );
  }
}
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
  drag = null,
  stick = null,
  up = 0,
  strafe = 0,
  swim = 0;
let bajaAnimals, hookRig;
let sound, preparedSound, fishTime, divers, boat, extras, settings, animals;
let lastReefNight, lastReefDensity;
let surfaceMode = false,
  scooter,
  rings,
  surge,
  silt,
  flooded = false,
  restoreThird = false;
function setView(on) {
  thirdPerson = on;
  $("perspective").setAttribute("aria-pressed", String(on));
}
let fogAt = 0,
  fogged = false;
function clearLens(immediate = true) {
  fogged = false;
  $("wetLens").classList.remove("fogged");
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
  if (flooded || fogged) {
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
function regulatorLabel() {
  const out = divers.regulatorOut;
  $("regulator").setAttribute("aria-pressed", String(out));
  $("regulator").firstElementChild.textContent = out ? "Recover" : "Reg";
}
$("regulator").onclick = () => {
  if (aboard || panel || surfaceMode || jumping) return;
  const out = divers.toggleRegulator();
  regulatorLabel();
  notify(out ? "Regulator out · N to recover" : "Regulator recovered", 2);
};
const ringDirection = new T.Vector3();
$("bubbleRing").onclick = () => {
  if (aboard || surfaceMode || jumping || panel || loading) return;
  if (divers.regulatorOut) return notify("Recover your regulator with N", 1.8);
  if (
    rings.emit(
      thirdPerson ? diver : camera.position,
      camera.getWorldDirection(ringDirection),
    ) &&
    audible
  )
    sound?.ring();
};
let nextSweep = 0;
$("push").onclick = () => {
  if (aboard || panel || jumping) return;
  if (surge.push(elapsed, diver, heading, pitch)) {
    nextSweep = elapsed + 0.34;
    rings.push(diver, camera.getWorldDirection(ringDirection));
    if (audible) sound?.push();
  }
};

startAnalytics();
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
  jellies,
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
      "ArrowLeft",
      "ArrowRight",
    ].includes(code)
  )
    return;
  taps.set(code, worldTime + 0.15);
}
let preferredThird = false,
  thirdPerson = false,
  lit = true,
  audible = true,
  multiplier = 1,
  destination = null;
const testPos = new T.Vector3(),
  safeCam = new T.Vector3(),
  probe = new T.Vector3();
const clearLead = createChaseClearance();
const placeChase = createChaseOrbit((point) => {
  probe.copy(point);
  collide(probe);
  return (
    (point.y > -1.96 && nav.underHull(point.x, point.z)) ||
    point.y < floor(point.x, point.z) + 0.35 ||
    probe.distanceToSquared(point) > 0.0001
  );
});
const speeds = [1, 2, 4, 8];
const modes = ["High", "Ultra", "Performance"];
let quality = "High";
try {
  const saved =
    localStorage.getItem("kritin-dive-detail") ??
    localStorage.getItem("bluewater-detail");
  if (modes.includes(saved)) quality = saved;
} catch {}
function powerLabel() {
  $("savePower").setAttribute("aria-checked", String(batterySaver));
  $("savePower").textContent = batterySaver ? "On · 30 fps" : "Off";
}
function applyQuality() {
  playLoop.cap(batterySaver);
  renderer.shadowMap.enabled = quality !== "Performance" && !batterySaver;
  if ($("savePower")) powerLabel();
  resize();
  if ($("quality")) $("quality").textContent = quality;
}
const pad = (x) => String(Math.floor(x)).padStart(2, "0");
const clock = (x) => pad(x / 60) + ":" + pad(x % 60);
function resize() {
  camera.aspect = innerWidth / innerHeight;
  updateLens(true);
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
    Math.min(
      scale,
      batterySaver ? 1.15 : Infinity,
      Math.sqrt(
        Math.min(maxPixels, batterySaver ? 1550000 : Infinity) /
          (innerWidth * innerHeight),
      ),
    ),
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
applyQuality();
window.addEventListener("resize", resize);
// A glance keeps the swim, current and guide running. The interactive
// chart has its own pause, focus management and teleport controls.
let previewTimer;
function closePreview() {
  if (previewTimer === undefined) return;
  clearInterval(previewTimer);
  previewTimer = undefined;
  $("mapPreview").hidden = true;
}
function previewMap() {
  if (previewTimer !== undefined || !chart || panel || loading) return;
  const overlay = $("mapPreview"),
    canvas = $("previewChart");
  overlay.hidden = false;
  $("previewName").textContent = site.name;
  const boatEye = new T.Vector3();
  const origin = () =>
    aboard ? boatEye.set(site.boat[0], 0, site.boat[1]) : diver;
  const bearing = () => (aboard ? nav.yaw : heading);
  const preview = openSiteMap(
    canvas,
    chart,
    origin(),
    bearing(),
    found,
    party.team.stops.map((s) => s.position),
    hookRig.points,
  );
  previewTimer = setInterval(() => {
    if (loading || panel || document.hidden) return closePreview();
    if (
      Math.abs(preview.view.width - canvas.parentElement.clientWidth) > 1 ||
      Math.abs(preview.view.height - canvas.parentElement.clientHeight) > 1
    )
      preview.resize(true);
    preview.track(origin(), bearing());
  }, 250);
}
function release() {
  closePreview();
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
        for (const uniform of Object.values(m.uniforms ?? {}))
          if (uniform.value?.isTexture) assets.add(uniform.value);
      }
  });
  for (const item of assets) item.dispose();
}

let encounterSeed = 0;
let loading = false;
function progress(stage, percent) {
  reading("loadingStage", stage);
  reading("loadingValue", percent + "%");
  $("loadingFill").style.width = percent + "%";
}
// Yield one paint opportunity after a completed loading stage. Percentages
// represent milestones in the build, not a download estimate or fake timer.
function stage(label, percent) {
  progress(label, percent);
  return new Promise((resolve) => setTimeout(resolve, 16));
}
async function start(next, fromBoat, shared = null) {
  if (loading) return;
  loading = true;
  playLoop.stop();
  closeSpecies();
  release();
  sound?.pause();
  $("loading").hidden = false;
  $("hud").inert = true;
  $("overlay").hidden = true;
  reading("loadingName", next.name);
  try {
    if (!surfaces) {
      await stage("Loading textures", 3);
      surfaces = await loadSurfaces((i, n) =>
        progress("Loading textures", 3 + Math.round((i / n) * 13)),
      );
    }
    await stage("Loading local textures", 16);
    await surfaces.prepare(next.index);
    await stage("Mapping the seabed", 18);
    await buildScene(next, fromBoat, shared);
    await stage("Ready", 100);
    $("loading").hidden = true;
    $("hud").inert = false;
    loading = false;
    const portraits = fishIndex().byLabel;
    preparePhotos(
      siteRosters[site.index]
        .flat()
        .map((label) => portraits.get(label)?.photo),
    );
    playLoop.start();
    if (audible && !document.hidden)
      sound?.play(elapsed, aboard || surfaceMode);
  } catch (error) {
    console.error(error);
    reading("loadingStage", "Could not load this dive.");
    const retry = document.createElement("button");
    retry.textContent = "Reload";
    retry.onclick = () => location.reload();
    $("loadingValue").replaceChildren(retry);
  }
}
async function buildScene(next, fromBoat, shared) {
  if (scene) {
    save();
    dispose();
    party = null;
  }
  preferredThird = false;
  leaveHelm();
  zoom(false);
  surfaceMode = false;
  worldTime = 0;
  const night = settings?.night ?? entry.get("night") === "1";
  settings = { ...defaults(next), night };
  if (shared) Object.assign(settings, shared.options);
  multiplier = 1;
  $("rate").textContent = "1×";
  lit = true;
  $("light").setAttribute("aria-pressed", lit);
  inspect.clear();
  site = { ...next };
  encounterSeed = shared?.seed ?? Math.floor(Math.random() * 4294967296);
  site.encounters = createEncounters(site, settings, generator(encounterSeed));
  drift.setScalar(0);
  conditionControls($("conditions"), site, settings, () => menu("browse"));
  $("done").onclick = toggleConditions;
  $("quality").textContent = quality;
  powerLabel();
  $("savePower").onclick = () => {
    batterySaver = !batterySaver;
    try {
      localStorage.setItem(
        "kritin-dive-save-power",
        batterySaver ? "on" : "off",
      );
    } catch {}
    applyQuality();
  };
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
  floor.render(scene, (material, ground) =>
    cover(material, surfaces, ground, site.index),
  );
  await stage(
    "Building " +
      ([9, 10, 11, 40, 44].includes(site.index)
        ? "the wreck"
        : site.index === 42
          ? "the island cave"
          : "rock formations"),
    26,
  );
  collide = createLandmarks(scene, site, floor, generator(911));
  if ([9, 10, 11, 40, 44].includes(site.index))
    finishWreck(scene, site.index, surfaces);
  else
    scene.traverse((o) => {
      if (o.material?.map) cover(o.material, surfaces, false, site.index);
    });
  await stage("Growing the reef", 39);
  coral = createCoral(scene, site, floor, generator(648));
  await stage("Placing marine life", 50);
  const animalStart = scene.children.length;
  marine = createMarineLife(scene, site, floor, collide, settings);
  site.boat = mooring(site, floor, collide);
  extras = createExtras(scene, site, floor, settings);
  bajaAnimals =
    site.sea === "Gulf of California"
      ? createBajaAnimals(scene, site, floor)
      : null;
  animals = scene.children
    .slice(animalStart)
    .filter((o) => o.isInstancedMesh && o.name);
  for (const mesh of animals) {
    mesh.visible = false;
    if (!mesh.userData.bajaAnimal) enhanceFish(mesh.material, mesh.name);
  }
  jellies = createJellies(scene, site, floor);
  await stage("Preparing reef formations", 59);
  const outcrops = createOutcrops(
    scene,
    site.index,
    surfaces,
    site.terrainFrame,
  );
  scene.userData.outcrops = outcrops;
  macro = createMacro(scene, site, floor, outcrops?.reserve);
  const shadeFloor = surfaces.shade.bake(
    site.radius,
    floor,
    scene.userData.colonies,
  );
  const shadeWall = bakeRockShade(scene, site.index);
  outcrops?.shadeFeet(shadeFloor, shadeWall);
  await stage("Preparing the boat", 63);
  site.dock = harbor(site, floor);
  hookRig = createHookRig(scene, site, floor);
  $("hook").hidden = true;
  boat = createBoat(scene, site);
  coast = createCoast(scene, site, floor, surfaces);
  nav = createNavigation(site, floor, collide, scene);
  party = createExpedition(scene, site, floor, collide, nav);
  pilot = createAutopilot(party, swimmer);
  divers = createDivers(scene, site, floor, collide);
  dress(divers);
  scooter = createScooter(scene);
  water = createWater(scene, site, renderer);
  rings = createBubbleRings(scene);
  displayMaterials(scene);
  await stage("Drawing the local chart", 72);
  chart = makeChart(
    site,
    floor,
    specials[site.index],
    party.positions[0],
    () => marine.contacts(settings.fish / 100),
    scene.userData.landmarkGeometry,
  );
  found = new Set();
  heading = (site.heading * Math.PI) / 180;
  pitch = site.pitch ?? -0.17;
  diver.set(site.spawn[0], -site.spawn[1], site.spawn[2]);
  destination = null;
  fishTime =
    [-1.6, 2.55, 0.1, 0, -0.6, 3.5, 1.45, 1.9, 0.2, 2][site.index] ?? 1.2;
  swimmer.reset(heading);
  elapsed = 0;
  fogAt = 110 + (encounterSeed % 103);
  air = 200;
  health.reset();
  displayHealth();
  maxDepth = 0;
  current.setScalar(0);
  $("title").textContent = site.name;
  $("location").textContent = "Kritin Dive  /  " + region(site);
  $("hints").style.opacity = 1;
  $("notice").style.opacity = 0;
  noticeUntil = 0;
  $("notice").textContent = "";
  if (shared?.boat) nav.restoreMoorage(...shared.boat);
  await stage("Preparing lights, sound and materials", 79);
  const programs = renderWater.prepare(scene, camera, quality, batterySaver);
  if (audible && !sound && !preparedSound) {
    let context;
    try {
      context = new AudioContext();
      context.suspend();
      preparedSound = prepareSound(context);
    } catch {
      // Some browsers also require a gesture to create the context.
      context?.close();
    }
  }
  await programs;
  await stage("Rendering the reef", 90);
  const enteringFromDeck = !shared || !!shared.deck;
  const warmChaseShadows = enteringFromDeck && renderer.shadowMap.enabled;
  if (enteringFromDeck) {
    // Upload the actual geometry around the stern before the splash. The
    // deep reef spawn can be facing the opposite way from the giant stride.
    // The wide lens covers both viewpoints. board() restores the deck lens.
    const [x, z] = nav.jump();
    camera.position.set(x, -0.42, z);
    camera.rotation.set(
      warmChaseShadows ? -0.25 : -0.17,
      -nav.yaw - Math.PI,
      0,
      "YXZ",
    );
    camera.fov = 82;
    camera.updateProjectionMatrix();
  } else {
    camera.position.copy(diver);
    camera.rotation.set(pitch, -heading, 0, "YXZ");
  }
  camera.updateMatrixWorld();
  coast(0, camera);
  floor.cull(camera.position, settings.visibility, quality !== "Performance");
  // The lamp is normally hidden until the exact frame the stride ends.
  scene.userData.diveLamp.update(
    true,
    false,
    camera.position,
    -camera.rotation.y,
    camera.rotation.x,
    camera,
    0,
  );
  water(0, camera, true, settings, drift);
  coral(camera, 0, current, settings.night, settings.visibility);
  updateSchools();
  extras(fishTime, camera, settings.fish / 100);
  bajaAnimals?.(fishTime, camera, settings.fish / 100);
  // Prime the rock meshes even at a deep site where the entry view
  // cannot see the reef. Keep the actual scene for the warm-up draw.
  scooter.update(
    camera,
    camera.position,
    -camera.rotation.y,
    camera.rotation.x,
    false,
    { scooter: 1 },
    0,
  );
  const renderEntry = () =>
    preloadWreck(scene, () => drawScene(scene, camera, quality));
  if (outcrops) outcrops.preload(renderEntry);
  else renderEntry();
  scooter.body.visible = false;
  scene.userData.diveLamp.body.visible = false;
  // The downward chase view skipped the refraction pass. Also prepare
  // the first-person view of the hull and shore through the waterline.
  if (warmChaseShadows) {
    camera.rotation.x = -0.17;
    camera.updateMatrixWorld();
    water(0, camera, false, settings, drift);
  }
  await stage("Preparing the entry", 96);
  board();
  if (shared) restorePlace(shared);
  if (fromBoat) {
    deck.atWheel();
    deck.external = true;
    nav.arrive(fromBoat);
    notify("Arriving at " + site.name);
  }
  frame(0);
  syncAddress();
}

function restorePlace(saved) {
  preferredThird = saved.third;
  setView(preferredThird);
  lit = saved.light;
  $("light").setAttribute("aria-pressed", String(lit));
  if (saved.fishTime != null) fishTime = saved.fishTime;
  if (saved.deck) {
    const [x, z, yaw, tilt] = saved.deck;
    if (saved.helm) {
      deck.atWheel();
      deck.engine = false;
      if (Array.isArray(saved.helm)) {
        deck.external = true;
        [orbit, lookDown] = saved.helm;
      }
    } else if ((x >= -0.96 && z >= -2.3 && z <= 8.68) || nav.docked) {
      deck.x = x;
      deck.z = z;
      deck.update(0.01, 0, 0, 0, nav.docked);
    }
    deck.yaw = yaw;
    deck.pitch = tilt;
    return;
  }
  const { x, z, depth } = saved;
  const bed = floor(x, z);
  if (
    !Number.isFinite(bed) ||
    bed > -0.54 ||
    site.coastBlocked(x, z, 0.5) ||
    -depth < bed + 0.35 ||
    (depth < 2 && nav.underHull(x, z))
  ) {
    notify("Shared spot obstructed · Starting on deck");
    return;
  }
  probe.set(x, Math.max(-depth, bed + 0.68), z);
  testPos.copy(probe);
  collide(probe);
  if (testPos.distanceToSquared(probe) > 0.36) {
    notify("Shared spot obstructed · Starting on deck");
    return;
  }
  leaveHelm();
  diver.copy(probe);
  heading = saved.heading;
  pitch = saved.pitch;
  if (saved.macro) {
    setView(false);
    zoom(true, saved.macro);
  }
  surfaceMode = diver.y > 0;
  swimmer.reset(heading);
  maxDepth = Math.max(0, -diver.y);
  notify("Shared spot · " + site.name, 2);
}
let lastAddress = -1;
function syncAddress() {
  if (!site || !nav || !deck) return "";
  const link = positionURL(location.href, {
    site,
    settings,
    seed: encounterSeed,
    pos: diver,
    boat: [...site.boat, nav.yaw],
    deck: aboard || jumping ? deck : null,
    heading,
    pitch,
    macro: macroMode ? macroAngle : 0,
    third: thirdPerson,
    light: lit,
    orbit,
    lookDown,
    fishTime,
  });
  if (
    (location.protocol === "https:" || location.protocol === "http:") &&
    location.href !== link
  ) {
    try {
      history.replaceState(null, "", link);
    } catch {}
  }
  lastAddress = worldTime;
  return link;
}
async function shareSpot() {
  const copied = await copyPosition(syncAddress());
  if (copied) notify("Dive link copied", 2.5);
  return copied;
}
$("share").onclick = shareSpot;
function notify(text, seconds = 3.5) {
  $("notice").textContent = text;
  $("notice").style.opacity = 1;
  noticeUntil = worldTime + seconds;
}

function move(dt) {
  if (party.entering) {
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
    key("ArrowUp") -
    key("KeyQ") -
    key("ArrowDown") -
    key("ControlLeft");
  const fast =
    (key("ShiftLeft") || key("ShiftRight")) && !jumping && !hookRig.attached;
  const pace = swimPace(multiplier, fast);
  const powered = fast && diver.y < -0.14 && !macroMode && !divers.regulatorOut;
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
    powered,
  );
  hookRig.constrain(diver, velocity);
  party.team.resolveContact(diver, old, swimmer, dt);
  // Ignore the surface cap. It is a waterline, never an impact.
  wanted.copy(diver);
  wanted.y = Math.min(0.22, wanted.y);
  nav.clearHull(diver, old, dt, pace);
  if (
    Math.max(Math.abs(diver.x), Math.abs(diver.z)) > nav.bound + 18 ||
    site.coastBlocked(diver.x, diver.z, 0.5)
  ) {
    diver.x = old.x;
    diver.z = old.z;
    wanted.x = old.x;
    wanted.z = old.z;
    notify("Edge of the dive site · Turn back", 1.5);
  }
  const bed = floor(diver.x, diver.z);
  if (bed + 0.68 > diver.y + 0.19 || bed > -0.54) {
    diver.x = old.x;
    diver.z = old.z;
  }
  diver.y = clamp(diver.y, floor(diver.x, diver.z) + 0.68, 0.22);
  scene.userData.reefContact(diver, old);
  scene.userData.outcrops?.slide(diver, old);
  collide(diver);
  if (diver.y > 0.24 || diver.y < floor(diver.x, diver.z) + 0.36)
    diver.copy(old);
  const damage = health.resolve(dt, wanted, diver, velocity);
  if (damage) displayHealth(damage);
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
  if (diver.y < 0 && !divers.regulatorOut)
    air = Math.max(
      0,
      air - dt * 0.025 * (1 - diver.y / 10) * (1 + 0.32 * velocity.length()),
    );
  if (!canDive()) {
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

function updateLens(force = false) {
  const wet = maskImmersion(-diver.y, aboard, thirdPerson, macroMode);
  if (wet === immersion && !force) return;
  if (wet !== immersion) {
    const rim = $("maskRim");
    rim.hidden = !wet;
    rim.style.opacity = String(wet);
    immersion = wet;
  }
  camera.fov = macroMode
    ? Math.min(
        macroAngle > 52 ? 67 : 56,
        macroAngle / Math.min(camera.aspect, 1),
      )
    : maskFov(camera.aspect, immersion);
  camera.updateProjectionMatrix();
}
function zoom(on, angle = 22) {
  marker.clear();
  macroMode = on;
  $("wide").hidden = !on;
  macroAngle = angle;
  updateLens(true);
}
let deck,
  vessel,
  party,
  pilot,
  tourQueued = false;
function tourOn() {
  return tourQueued || !!pilot?.active;
}
function stopTour() {
  if (tourQueued && deck?.target === "entry") deck.walkTo("");
  tourQueued = false;
  pilot?.stop();
}
function toggleAutopilot() {
  if (loading || !canDive()) return;
  hookRig?.release();
  const running = tourOn();
  if (panel) resume();
  if (running) {
    stopTour();
    notify(aboard ? "Autopilot off" : "Free swim", 1.6);
  } else {
    destination = null;
    clearLens();
    divers.recoverRegulator();
    zoom(false);
    release();
    if (aboard) {
      tourQueued = true;
      jump();
    } else pilot.start(diver, heading, pitch);
    notify("Following dive lead · Swim to take over", 2.8);
  }
  showLeadDistance();
}
$("autopilot").onclick = toggleAutopilot;
$("hook").onclick = () => {
  if (!hookRig?.points.length || aboard || panel || jumping) return;
  if (hookRig.attached) {
    hookRig.release();
    notify("Released · Drifting", 1.2);
  } else if (hookRig.attach(diver)) {
    stopTour();
    notify("Clipped in · Enter to release", 2);
  } else menu("map");
};
function board() {
  scooter.body.visible = false;
  hookRig?.release();
  stopTour();
  surge?.reset();
  divers?.recoverRegulator?.();
  inspect.clear();
  clearLens();
  jumping = 0;
  aboard = true;
  zoom(false);
  destination = null;
  orbit = 0;
  lookDown = 0.22;
  surfaceMode = true;
  deck = createDeck();
  party.board();
  deck.yaw = Math.PI;
  deck.pitch = -0.29;
  if (elapsed > 0)
    deck.reboard(diver.x - site.boat[0], diver.z - site.boat[1], nav.yaw);
  for (const mesh of animals) mesh.visible = false;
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
  hookRig?.release();
  stopTour();
  divers?.recoverRegulator?.();
  clearLens();
  setView(preferredThird);
  surge?.reset();
  if (nav) nav.anchor();
  party?.cancel();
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
  const follow = tourQueued;
  tourQueued = false;
  leaveHelm();
  party.start(deck.x);
  surfaceMode = true;
  heading = nav.yaw + Math.PI;
  pitch = -0.17;
  swimmer.reset(heading);
  if (follow) pilot.start(diver, heading, pitch);
  $("hints").style.opacity = 1;
  $("notice").style.opacity = 0;
}
function showLeadDistance() {
  const running = tourOn();
  if ($("autopilot").getAttribute("aria-pressed") !== String(running)) {
    $("autopilot").setAttribute("aria-pressed", running);
    $("autopilot").title = running
      ? "Take control (P)"
      : "Follow the dive lead automatically (P)";
  }
  hide("tourStop", !running);
  if (running)
    reading("tourStop", tourQueued ? "Walking to platform" : pilot.label);
  const distance = party.positions[1].distanceTo(party.positions[0]);
  const label =
    (distance < 10 ? distance.toFixed(1) : Math.round(distance)) + " m";
  if ($("goal").textContent !== label) $("goal").textContent = label;
  hide("teamBar", macroMode || (aboard && deck.driving));
  const showWreck = site.index === 40 && !jumping;
  hide("wreckHint", !showWreck);
  if (showWreck) {
    const [, x, d, z] = extraViews(site)[1];
    const p = party.positions[1];
    const meters = Math.hypot(p.x - x, p.y + d, p.z - z);
    reading("wreckDistance", meters < 4 ? "Here" : Math.round(meters) + " m");
  }
}
function trackedPlace() {
  return destination === "bombs"
    ? extraViews(site)[1]
    : site.points[destination];
}
function advanceParty(dt, time = worldTime + dt) {
  const previous = party.entering;
  party.step(dt, time, diver, current, heading, () => {
    if (audible) sound?.splash();
  });
  jumping = party.entering ? 1 : 0;
  if (previous && !party.entering) {
    if (destination !== null) {
      const [, x, d, z] = trackedPlace();
      heading = Math.atan2(x - diver.x, diver.z - z);
      pitch = clamp(
        Math.atan2(-d - diver.y, Math.hypot(x - diver.x, z - diver.z)),
        -1.3,
        1.3,
      );
    }
    swimmer.reset(heading);
  }
}
function sail(kind, next) {
  stopTour();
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
  const boarding = deck.climb > 0 ? deck.boardingPose() : null;
  const moving = boarding
    ? T.MathUtils.smoothstep(deck.climb, 0, 0.16)
    : deck.effort;
  const phase = boarding ? -deck.climb * 10 : deck.phase;
  const y =
    deck.height() +
    1.51 +
    0.026 * moving * Math.sin(2 * phase) -
    (boarding?.drop ?? 0);
  const x = boarding?.x ?? deck.x,
    z = boarding?.z ?? deck.z;
  const pos = vessel.localToWorld(probe.set(x, y, z));
  const localYaw = deck.yaw + (boarding?.turn ?? 0);
  const yaw = nav.yaw + localYaw;
  const compact = clamp((0.69 - camera.aspect) / 0.27, 0, 1);
  const back = deck.onPier() ? 3.4 : 2.43 + compact * 1.07;
  // Swing through the open centre on a return, away from the stair and
  // the port fin rack. Keep the ladder in view until the diver steps off.
  const chaseYaw = deck.yaw - (boarding?.turn ?? 0);
  const dx = -Math.sin(chaseYaw),
    dz = Math.cos(chaseYaw);
  const length = deck.cameraReach(z, dx, dz, back);
  const chase = thirdPerson && !deck.driving && length > 1.06;
  scene.userData.stand(
    pos,
    yaw + deck.bodyOffset,
    chase,
    moving,
    phase,
    0,
    0,
    boarding
      ? 0
      : deck.target === "entry" ||
          (Math.cos(deck.yaw) < -0.85 && Math.abs(deck.x) <= entryLimit)
        ? T.MathUtils.smoothstep(deck.z, 8.12, 8.68)
        : 0,
    undefined,
    elapsed,
    0,
    boarding?.climbing ?? 0,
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
    const sideReach = boarding ? (deck.ladderSide > 0 ? 2.05 : 1.8) : length;
    const aimDistance = boarding ? length * dz * dz + 0.85 * dx * dx : length;
    // Keep the returning camera beneath the low light over the stern.
    const lift =
      0.25 +
      (boarding ? 0.21 : 0.39 + compact * 0.16) *
        T.MathUtils.smoothstep(aft, 7.15, 8.3);
    camera.position.set(
      x + dx * sideReach,
      y + lift - 0.01 * moving * Math.sin(phase * 2),
      aft,
    );
    vessel.localToWorld(camera.position);
    camera.lookAt(
      testPos
        .copy(pos)
        .addScaledVector(
          safeCam.set(Math.sin(yaw), 0, -Math.cos(yaw)),
          boarding ? 0.65 * dz * dz : 0.65,
        )
        .setY(
          pos.y - 0.2 + Math.sin(deck.pitch - 0.042 * compact) * aimDistance,
        ),
    );
  } else {
    camera.position.copy(pos);
    camera.rotation.set(
      deck.pitch + vessel.rotation.x,
      -yaw,
      vessel.rotation.z * 0.7 + 0.009 * moving * Math.cos(phase),
      "YXZ",
    );
  }
  return boarding && chase ? nav.yaw + chaseYaw : yaw;
}
function drive(dt, background) {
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
  if (background && !strideReady) return;
  boat(worldTime, nav.speed, nav, deck);
  nav.transform();
  vessel.updateMatrixWorld();
  if (strideReady) {
    launchStride();
    if (!background) frame(0);
    return;
  }
  const fov = deck.driving && !deck.external ? 77 : camera.aspect < 1 ? 70 : 58;
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  const walkHeading = walkCamera();
  party.deck(dt, worldTime, scene.userData.player.position);
  scene.userData.drawGuide(worldTime, dt);
  showLeadDistance();
  camera.updateMatrixWorld();
  coast(worldTime, camera);
  anglesAndWater();
  if ($("hud").hidden) return;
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
  reading("driveState", state);
  const mode = deck.driving ? "driving" : "walk";
  if ($("helm").dataset.mode !== mode) $("helm").dataset.mode = mode;
  reading("knots", (nav.speed * 1.944).toFixed(1) + " kt");
  reading("dock", nav.docked ? "Depart" : "Dock");
  hide("ignition", !deck.driving);
  if (deck.driving) {
    reading(
      "ignition",
      deck.engine ? Math.round(deck.rpm / 10) * 10 + " rpm" : "Start engine",
    );
    const title = deck.engine ? "Stop engine (I)" : "Start engine (I)";
    if ($("ignition").title !== title) $("ignition").title = title;
  }
  const helmLabel = deck.driving
    ? "Leave helm "
    : deck.target === "wheel"
      ? "Cancel "
      : "Take helm ";
  const labelNode = $("takeHelm").firstChild;
  if (labelNode.nodeValue !== helmLabel) labelNode.nodeValue = helmLabel;
  reading(
    "deckHelp",
    deck.driving
      ? "W S throttle · A D steer · V camera"
      : deck.onPier()
        ? "G to return to boat"
        : deck.z > 6 && Math.cos(deck.yaw) < -0.85
          ? "Walk forward to dive · W"
          : "Walk aft to dive · WASD",
  );
  hide("anchor", !deck.driving);
  hide("steer", !deck.driving);
  hide("target", true);
  reading("progress", region(site));
  const h = deck.driving ? nav.yaw : walkHeading;
  drawCompass((h * 180) / Math.PI, site);
  chart(testPos.set(site.boat[0], 0, site.boat[1]), h, found);
  if (worldTime > noticeUntil) $("notice").style.opacity = 0;
}
function updateSchools(showPlayer = false) {
  marine(fishTime, camera, diver, current, settings.fish / 100, showPlayer);
  lastReefNight = settings.night;
  lastReefDensity = settings.fish;
}
function anglesAndWater() {
  scene.userData.diveLamp.body.visible = false;
  if (divers.regulatorOut && surfaceMode) divers.recoverRegulator();
  if (
    $("regulator").getAttribute("aria-pressed") !== String(divers.regulatorOut)
  )
    regulatorLabel();
  scene.userData.updateWreck?.(worldTime, current);
  floor.cull(camera.position, settings.visibility, quality !== "Performance");
  // Track the reef through the water as the boat moves. A cached
  // stern view can otherwise survive until the first underwater frame.
  coral(camera, elapsed, current, settings.night, settings.visibility);
  // The deck normally reuses submerged animal poses. A conditions change must
  // also update the schools visible through the water and on the chart.
  if (lastReefNight !== settings.night || lastReefDensity !== settings.fish) {
    updateSchools();
    extras(fishTime, camera, settings.fish / 100);
  }
  water(worldTime, camera, false, settings, drift);
  drawScene(scene, camera, quality);
}
function frame(dt, background = false) {
  rings.update(dt, current);
  if (!background && audible && sound)
    sound.mix(
      aboard || diver.y > 0,
      aboard ? deck.rpm : 0,
      elapsed,
      divers?.regulatorOut,
      {
        aboard,
        deck,
        diver,
        guide: party.positions[0],
        heading,
        stroke: swimmer.stroke,
        speed: velocity.length(),
        current: current.length(),
        site,
        floor,
        collide,
      },
    );
  if (
    tourOn() &&
    (swim ||
      strafe ||
      up ||
      [
        "KeyW",
        "KeyS",
        "KeyA",
        "KeyD",
        "KeyQ",
        "KeyE",
        "ControlLeft",
        "ShiftLeft",
        "ShiftRight",
        "ArrowUp",
        "ArrowDown",
      ].some(held))
  ) {
    stopTour();
    notify(aboard ? "Autopilot off" : "Free swim", 1.4);
  }
  if (aboard) {
    drive(dt, background);
    if (bajaAnimals) {
      fishTime += dt;
      if (!background) bajaAnimals(fishTime, camera, settings.fish / 100);
    }
    worldTime += dt;
    return;
  }
  elapsed += dt;
  if (background) divers.stepRegulator(elapsed, camera, thirdPerson);
  diveCurrent(current, site, settings, diver, elapsed, macroMode);
  drift.addScaledVector(current, dt);
  site.fog = 1 / settings.visibility;
  if (pilot.active && !party.entering) {
    const horizontal = +held("ArrowRight") - +held("ArrowLeft");
    const vertical = +held("KeyI") - +held("KeyK");
    if (horizontal || vertical)
      pilot.look(
        heading + dt * horizontal * 1.05,
        clamp(pitch + dt * vertical * 0.85, -1.54, 1.54),
      );
    // Accelerate both swimmers together. Keep the breath, effects and
    // air supply on the ordinary dive clock.
    const duration = dt * multiplier;
    const steps = Math.max(1, Math.ceil(duration * 30));
    for (let i = 0; i < steps && pilot.active && !panel; i++) {
      advanceParty(duration / steps, worldTime + ((i + 1) * dt) / steps);
      pilot.step(diver, duration / steps, current);
      heading = pilot.heading;
      pitch = pilot.pitch;
      updateDive(dt / steps);
    }
    if (!pilot.active)
      notify(
        pilot.complete
          ? "Tour complete · Free swim"
          : "Path blocked · Free swim",
        4,
      );
  } else {
    advanceParty(dt);
    const steps = Math.max(1, Math.ceil(dt * 64));
    for (let step = 0; step < steps && !panel; step++) move(dt / steps);
  }
  worldTime += dt;
  party.positions[1].copy(diver);
  if (background) {
    fishTime += dt;
    return;
  }
  showLeadDistance();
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
  updateLens();
  if (immersion) camera.translateZ(pupilOffset * immersion);
  let showPlayer = thirdPerson && !macroMode;
  if (showPlayer && !jumping) {
    // Walk the camera arm back until the first obstruction to avoid seeing through walls.
    const chase = clamp(pitch, -1.05, 1.01);
    const sideOn = Math.abs(Math.sin(chase - swimmer.pitch));
    // When looking down, the near blade can fill the lower edge before
    // the diver levels out. Shift the aim smoothly back towards the tank
    // instead of zooming out or chasing each individual kick.
    const downward = T.MathUtils.smoothstep(-chase, 0.05, 0.72);
    let lookAhead = 0.45 - downward * (0.46 + 0.38 * sideOn);
    const shoulder = chaseArm(
      safeCam,
      chase,
      heading,
      swimmer.pitch,
      camera.aspect,
      -diver.y,
    );
    // The stern leaves too little room for fins and a straight camera
    // arm. Swing out toward starboard until the whole diver clears the hull.
    const c = Math.cos(nav.yaw),
      s = Math.sin(nav.yaw);
    const aft = (diver.z - site.boat[1]) * c - (diver.x - site.boat[0]) * s;
    const across = (diver.x - site.boat[0]) * c + (diver.z - site.boat[1]) * s;
    if (aft > 9.58 && aft < 13.5 && diver.y > -4.2 && Math.abs(across) < 5) {
      const sternward = safeCam.z * c - safeCam.x * s;
      const margin = Math.max(0.02, aft - 9.92);
      if (sternward < -margin) {
        const blend =
          T.MathUtils.smoothstep(diver.y, -4.2, -2) *
          (1 - T.MathUtils.smoothstep(Math.abs(across), 2.5, 5));
        const radius = Math.hypot(safeCam.x, safeCam.z);
        const offset = Math.sqrt(
          Math.max(0, radius * radius - margin * margin),
        );
        const port = safeCam.x * c + safeCam.z * s;
        // Cross the centreline continuously when the view turns. The
        // correction vanishes at either tangent of the stern clearance arc.
        const edge = Math.max(0.001, offset);
        const cross = T.MathUtils.smoothstep(port / edge, -0.83, -0.04);
        const slide = T.MathUtils.lerp(-offset, offset, cross);
        const projection = T.MathUtils.lerp(port, slide, blend);
        const along = T.MathUtils.lerp(sternward, -margin, blend);
        const sideView = Math.abs(projection) / Math.max(0.01, radius);
        lookAhead -= 1.22 * blend * sideView * sideView;
        safeCam.x = projection * c - along * s;
        safeCam.z = projection * s + along * c;
      }
    }
    if (surfaceMode) safeCam.y = Math.max(0.78, safeCam.y);
    const swing = placeChase(camera.position, diver, safeCam, swimmer, dt);
    lookAhead -= Math.sin(swing) ** 2;
    if (!surfaceMode)
      clearLead(
        camera.position,
        diver,
        party.positions[0],
        party.states[0],
        dt,
      );
    if (!clearsKick(camera.position, diver, swimmer)) {
      camera.position.copy(diver);
      showPlayer = false;
    } else {
      probe
        .copy(diver)
        .addScaledVector(
          testPos.set(Math.sin(swimmer.heading), 0, -Math.cos(swimmer.heading)),
          lookAhead,
        );
      probe.y += surfaceMode ? 0.11 : -0.03 - 0.19 * downward;
      if (!surfaceMode)
        frameFins(probe, camera.position, diver, swimmer, shoulder, camera.fov);
      camera.lookAt(probe);
    }
  }
  if (jumping && thirdPerson) {
    // A continuous shoulder camera follows the stride through the waterline.
    // Keep the camera clear of the transom as the diver passes the platform.
    const t = party.clock;
    const c = Math.cos(nav.yaw),
      s = Math.sin(nav.yaw);
    const turn = T.MathUtils.smoothstep(t, 0, 0.52);
    const sink = T.MathUtils.smoothstep(t, 0.47, 1.19);
    const offset = T.MathUtils.lerp(1.42 * turn, 2.64, sink);
    const focus = T.MathUtils.lerp(0.68, -0.32, sink);
    const behind = T.MathUtils.lerp(2.43, 1.43, turn);
    camera.position.set(
      diver.x + c * offset + s * behind,
      T.MathUtils.lerp(3.01, -0.13, sink) + 0.2 * Math.sin(5 * t) * (1 - sink),
      diver.z + s * offset - c * behind,
    );
    camera.lookAt(
      testPos
        .copy(diver)
        .add(safeCam.set(-s * focus, -1.07 * (1 - sink) + 0.11, c * focus)),
    );
    showPlayer = true;
  }
  camera.updateMatrixWorld();
  coast(worldTime, camera);
  boat(worldTime, 0, nav);
  nav.transform();
  if (!$("hud").hidden) {
    const near = nav.nearBoat(diver);
    const boardVisible = (surfaceMode || near) && !jumping;
    hide("board", !boardVisible);
    hide("return", boardVisible || jumping > 0);
    hide("depthPad", !!jumping);
    if (boardVisible)
      reading(
        "board",
        near
          ? "Climb aboard · G"
          : "Return to boat · G  /  " +
              Math.round(
                Math.hypot(diver.x - site.boat[0], diver.z - site.boat[1]),
              ) +
              " m",
      );
    hide("push", jumping > 0);
    hide("bubbleRing", jumping > 0 || surfaceMode);
    hide(
      "scooter",
      jumping > 0 || surfaceMode || macroMode || hookRig.attached,
    );
    if (hookRig.points.length && !jumping) {
      const { distance, ready } = hookRig.nearest(diver);
      const hook = $("hook");
      hook.hidden = surfaceMode;
      const label = hookRig.attached
        ? "Release"
        : ready
          ? "Clip in"
          : "Hook · " + Math.round(distance) + " m";
      if (hook.dataset.label !== label) {
        hook.dataset.label = label;
        hook.innerHTML = label + " <kbd>Enter</kbd>";
        hook.setAttribute("aria-pressed", String(hookRig.attached));
        hook.title =
          ready || hookRig.attached ? label : "Show hook stations on map";
      }
    }
  }
  scene.userData.viewHeight = view.height;
  hookRig.draw(diver, heading, current);
  if (held("KeyX") && !jumping && elapsed >= nextSweep) $("push").click();
  surge.update(elapsed, current, showPlayer || jumping ? null : camera);
  silt(elapsed, diver, swimmer, current, camera);
  if (
    !macroMode &&
    !thirdPerson &&
    !jumping &&
    !surfaceMode &&
    !flooded &&
    !fogged &&
    !pilot.active &&
    !matchMedia("(pointer: coarse)").matches &&
    elapsed > fogAt &&
    fogEnabled()
  ) {
    fogAt = elapsed + 172 + ((encounterSeed + Math.floor(elapsed)) % 95);
    fogged = true;
    $("wetLens").classList.remove("clearing");
    $("wetLens").classList.add("fogged");
    $("wetLens").hidden = false;
    $("mask").firstElementChild.textContent = "Clear";
    $("mask").setAttribute("aria-pressed", "true");
    notify("Mask fogging · U to clear", 4);
  }
  if (fogged && (thirdPerson || !fogEnabled())) clearLens();
  const beam = lit && !surfaceMode && !jumping;
  scene.userData.usingLight = beam;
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
  scooter.update(
    camera,
    diver,
    swimmer.heading,
    swimmer.pitch,
    showPlayer,
    swimmer.stroke,
    dt,
    !jumping && !surfaceMode && !macroMode,
  );
  if (divers.regulatorOut && surfaceMode) divers.recoverRegulator();
  if (
    $("regulator").getAttribute("aria-pressed") !== String(divers.regulatorOut)
  )
    regulatorLabel();
  scene.userData.updateWreck?.(worldTime, current);
  floor.cull(camera.position, settings.visibility, quality !== "Performance");
  scene.userData.diveLamp.update(
    beam,
    showPlayer,
    diver,
    heading,
    pitch,
    camera,
    elapsed,
    macroMode,
    beam ? inspect.aim(camera, floor, macroMode, showPlayer) : null,
  );
  if (!showPlayer && scooter.body.visible)
    scene.userData.diveLamp.body.visible = false;
  water(worldTime, camera, beam, settings, drift);
  coral(camera, elapsed, current, settings.night, settings.visibility);
  fishTime += dt;
  updateSchools(showPlayer);
  const event = marine.defense?.();
  if (event) {
    if ((event.kind === "hit" || event.kind === "sting") && audible)
      sound?.hit();
    if (event.damage) displayHealth(health.bite(event.damage));
    notify(event.message, 2.3);
    if (!canDive()) return menu("finish");
  }
  extras(fishTime, camera, settings.fish / 100);
  bajaAnimals?.(fishTime, camera, settings.fish / 100);
  jellies(elapsed, camera, current, settings.fish / 100);
  macro(elapsed, camera);
  drawScene(scene, camera, quality);
  marker.draw(scene, camera, worldTime);
  if (
    surfaceMode ||
    jumping ||
    panel ||
    $("hud").hidden ||
    !$("conditions").hidden
  )
    inspect.clear();
  else inspect.update(scene, camera, settings.visibility);
  if (!$("hud").hidden) {
    reading("depth", Math.max(0, -diver.y).toFixed(1));
    reading("time", clock(elapsed));
    reading("air", String(Math.ceil(air)));
    const tank = $("tank");
    const level = "scaleX(" + (air / 200).toFixed(4) + ")";
    if (tank.dataset.level !== level) {
      tank.dataset.level = level;
      tank.style.transform = level;
    }
    tank.style.background = air < 50 ? "#ffb870" : "";
    reading("progress", found.size + " / " + site.points.length + " spots");
    drawCompass((heading * 180) / Math.PI, site);
    chart(diver, heading, found);
  }
  if (destination !== null) {
    const [label, x, d, z] = trackedPlace();
    const dist = Math.hypot(x - diver.x, d + diver.y, z - diver.z);
    const angle = Math.atan2(x - diver.x, diver.z - z) - heading;
    const turn = Math.atan2(Math.sin(angle), Math.cos(angle));
    reading(
      "target",
      (Math.abs(turn) < 0.25 ? "↑" : turn < 0 ? "←" : "→") +
        " " +
        label +
        "   " +
        Math.ceil(dist) +
        " m · " +
        d +
        " m deep",
    );
    if (dist < 5) destination = null;
  }
  hide("target", destination === null);
  if (worldTime > noticeUntil) $("notice").style.opacity = 0;
  const hintOpacity = jumping || pilot.active ? "0" : "1";
  if ($("hints").style.opacity !== hintOpacity)
    $("hints").style.opacity = hintOpacity;
}

let disconnectMap;
function closeMap() {
  disconnectMap?.();
  disconnectMap = null;
}
function resume() {
  closeMap();
  if (!canDive()) return menu("finish");
  release();
  closeSpecies();
  panel = "";
  if (!loading) playLoop.start();
  $("overlay").hidden = true;
  $("hud").inert = false;
  if (audible && !loading && !document.hidden)
    sound?.play(elapsed, aboard || surfaceMode);
}

function save() {
  if (site && elapsed > 0) recordDive(site, found, maxDepth, elapsed);
}
window.addEventListener("pagehide", save);
// Keys 0 and 6 are viewpoints, separate from the five discoverable spots.
function teleport(i) {
  if (!canDive()) return menu("finish");
  if (i === 5 && bajaAnimals)
    bajaAnimals(fishTime, camera, settings.fish / 100);
  const entry = i === -1;
  const view = entry
    ? [
        "Entry view",
        ...site.spawn,
        (site.heading * Math.PI) / 180,
        site.pitch ?? -0.17,
      ]
    : i === 5
      ? (settings.fish > 0 && bajaAnimals?.view()) || specials[site.index]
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
  } else if (site.index === 42) {
    heading = [0, 0, -0.16, -2.52, 0.35][i];
    pitch = [0.23, 1.36, -0.44, -0.31, -0.56][i];
    if (i === 1) setView(false);
  } else if (site.index === 40) {
    heading = [-1.9, Math.PI, 0, Math.PI, -Math.PI / 2][i];
    pitch = [-0.18, 0, -0.12, 0, -0.08][i];
  } else if (site.index === 1 && i === 3) {
    heading = -0.36;
    pitch = -0.23;
  } else if (site.index === 9) heading = 0;
  else if (site.index === 7 && i < 3) heading = Math.PI / 2;
  destination = null;
  swimmer.reset(heading);
  resume();
  notify(
    label +
      "  /  " +
      Number(d.toFixed(1)) +
      " m" +
      (macroMode ? "  ·  Z to zoom out" : ""),
  );
}

function focusVisitor([label, x, d, z, yaw, tilt, angle = 63]) {
  leaveHelm();
  setView(false);
  zoom(true, angle);
  surfaceMode = false;
  diver.set(x, -d, z);
  collide(diver);
  heading = yaw;
  pitch = tilt;
  swimmer.reset(heading);
  destination = null;
  resume();
  marker.start(label, worldTime);
  notify(label, 1.8);
}
function jumpToLife(name) {
  const pose = locateLife(name);
  if (pose) {
    focusVisitor(pose);
    return;
  }
  const status =
    $("sightingStatus") ||
    document.querySelector(".speciesCard .also") ||
    document.querySelector(".speciesCard article");
  if (status) {
    let message = status.querySelector(".unavailable");
    if (!message) {
      message = document.createElement("span");
      message.className = "unavailable";
      status.prepend(message);
    }
    message.textContent =
      "No clear view right now. Try Showcase at full density, or let the school move. ";
    message.scrollIntoView({ block: "nearest" });
  }
}
function locateLife(name) {
  const density = settings.fish / 100;
  const pose = marine.view(name, fishTime, camera, diver, current, density);
  if (pose) return pose;
  const close = macro.points.find((row) => row[0] === name);
  if (close) {
    const [label, x, d, z, size] = close;
    const h = Math.max(-d + 0.76, floor(x, z + 0.25) + 0.7);
    return [
      label,
      x,
      -h,
      z + 0.25,
      0,
      -Math.atan2(h + d, 0.25),
      clamp(size * 134, 7.4, 36),
    ];
  }
  if (density > 0) {
    extras(fishTime, camera, density);
    const jelly = jellies.view();
    if (jelly?.[0] === name) return jelly;
    if (bajaAnimals?.counts.has(name)) return bajaAnimals.view(name);
  }
  return findOtherLife(name, scene, site, floor, collide, diver, density);
}
function openEntry(name, location, from) {
  const box = $("panel"),
    contents = [...box.childNodes],
    scrolled = box.scrollTop,
    classes = box.className,
    last = panel,
    closed = $("close").hidden;
  const coral = siteRosters[location.index][2].includes(name);
  menu("species", {
    item: {
      name,
      form: coral ? name : undefined,
      reef: coral ? name : undefined,
    },
    location,
    back() {
      closeSpecies();
      panel = last;
      box.className = classes;
      box.replaceChildren(...contents);
      box.scrollTop = scrolled;
      $("close").hidden = closed;
      from.focus({ preventScroll: true });
    },
  });
}
function menu(which, country) {
  closeMap();
  closeSpecies();
  if (loading) return;
  if (!scene) return;
  syncAddress();
  release();
  inspect.clear();
  playLoop.stop();
  panel = which;
  $("overlay").hidden = false;
  $("conditions").hidden = true;
  conditionButton.setAttribute("aria-pressed", false);
  $("hud").hidden = false;
  $("hud").inert = true;
  $("close").hidden = !canDive();
  sound?.pause();
  save();
  const box = $("panel");
  box.setAttribute("aria-label", "Dive menu");
  box.className = ["map", "sites", "log", "macro"].includes(which)
    ? "wide"
    : "";
  const header = (title) =>
    "<small>Kritin Dive &nbsp; / &nbsp; " +
    region(site) +
    "</small><h1>" +
    title +
    "</h1>";
  function tabs() {
    const nav = document.createElement("div");
    nav.className = "mapNav";
    box.append(nav);
    const countries = document.createElement("div");
    countries.className = "country";
    countries.setAttribute("role", "group");
    countries.setAttribute("aria-label", "Dive regions by country");
    nav.append(countries);
    for (const name of atlasCountries) {
      const flag =
        name === "Maldives"
          ? '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#d21034" d="M0 0h30v20H0z"/><path fill="#007e3a" d="M5 5h20v10H5z"/><path fill="#fff" d="M16 6.6a3.45 3.45 0 1 0 0 6.8a3.95 3.95 0 0 1 0-6.8"/></svg>'
          : name === "Indonesia"
            ? '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#ec243a" d="M0 0h30v10H0z"/><path fill="#fff" d="M0 10h30v10H0z"/></svg>'
            : name === "Thailand"
              ? '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#c8243d" d="M0 0h30v20H0z"/><path fill="#fff" d="M0 3h30v14H0z"/><path fill="#303b74" d="M0 6h30v8H0z"/></svg>'
              : '<svg viewBox="0 0 30 20" aria-hidden="true"><path fill="#fff" d="M0 0h30v20H0z"/><path fill="#14825d" d="M0 0h10v20H0z"/><path fill="#df3943" d="M20 0h10v20H20z"/><path stroke="#9c763c" stroke-width="1.4" fill="none" d="M12 10q3 7 6 0m-6-3 4 1-2 3 3-1"/></svg>';
      action(flag + name, () => menu("sites", name), "", countries);
    }
  }
  if (which === "map" || which === "sites") {
    box.className = "wide atlas";
    box.innerHTML =
      '<div class="atlasBrand"><svg viewBox="0 0 44 36"><path d="M2 18C9 17 13 7 23 7s12 8 19 8M3 24c9 0 13-9 20-9 6 0 11 7 17 7M8 29c6 0 9-6 15-6 4 0 9 5 13 5"/></svg>Kritin Dive</div>';
    if (which === "sites") tabs();
    else {
      box.querySelector(".atlasBrand").textContent = site.name;
      box.insertAdjacentHTML(
        "beforeend",
        '<div class="localHeading"><span></span><button type="button" id="chartRoute" aria-pressed="true">Route</button><button type="button" id="chartNames" aria-pressed="true">Labels</button><button id="chartFish" type="button" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7v10l5-5c4-6 9-6 14 0-5 6-10 6-14 0Z"/><circle cx="17" cy="11" r=".75"/></svg>Fish</button></div>',
      );
      box.querySelector(".localHeading span").textContent = region(site);
    }
    action("×", canDive() ? resume : () => menu("finish"), "atlasClose");
    box.setAttribute(
      "aria-label",
      which === "sites" ? "Dive sites" : "Local chart",
    );
    box.lastElementChild.setAttribute(
      "aria-label",
      which === "sites" ? "Close map" : "Close chart",
    );
    $("close").hidden = true;
  }
  if (which === "map") {
    box.classList.add("local");
    box.insertAdjacentHTML(
      "beforeend",
      `<div class="atlasBody"><div id="plot">
      <div class="plotKey"><span>2 m contours</span><span class="schoolLegend">Fish</span><span class="boatLegend">Boat</span><span class="leadLegend">Lead</span></div>
      <div class="plotCanvas"><div class="chartFrame"><canvas id="chart" aria-label="Simulated depth chart. Select a fish, landmark or open water to teleport." ></canvas></div>
       <div class="mapTools"><button id="chartPlus" aria-label="Zoom in">+</button><button id="chartMinus" aria-label="Zoom out">−</button>
       <button id="chartMe" aria-label="Centre on diver" title="Centre on diver"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 1v6m0 10v6M1 12h6m10 0h6"/></svg></button>
       <button id="chartReset" aria-label="Fit dive route" title="Fit dive route"><svg viewBox="0 0 24 24"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button></div></div>
      <div id="chartReadout"></div></div>
      <div id="list"><small>Local map</small><h2>` +
        site.name +
        '</h2><p class="leadKey"><b>◆</b> Dive lead · ' +
        Math.round(
          party.positions[0].distanceTo(
            aboard ? testPos.set(site.boat[0], 0, site.boat[1]) : diver,
          ),
        ) +
        ' m away</p><button id="tourStart" type="button"></button><details class="routeNote"><summary>Route and entry</summary><p>' +
        entries[site.index].note +
        " " +
        party.tour.note +
        "</p><p>Simulated route · " +
        party.team.stops
          .map((s) => (s.landmark === null ? s.name : s.landmark + 1))
          .join(" → ") +
        "</p></details><small>Landmarks</small></div></div>",
    );
    $("tourStart").textContent = tourOn()
      ? "Stop autopilot"
      : "Start autopilot";
    $("tourStart").setAttribute("aria-pressed", tourOn());
    $("tourStart").onclick = toggleAutopilot;
    const origin = aboard
      ? new T.Vector3(site.boat[0], 0, site.boat[1])
      : diver.clone();
    const areaMap = openSiteMap(
      $("chart"),
      chart,
      origin,
      aboard ? nav.yaw : heading,
      found,
      party.team.stops.map((s) => s.position),
      hookRig.points,
    );
    const goHook = (anchor) => {
      const target = pick(anchor.x, anchor.z, anchor.depth - 1.65);
      if (!target) return;
      moveTo(target);
      pitch = -0.65;
      notify("Hook station · Enter to clip in");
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
          stopTour();
          if (aboard) {
            jump();
          }
          heading = Math.atan2(x - diver.x, diver.z - z);
          pitch = clamp(
            Math.atan2(-d - diver.y, Math.hypot(x - diver.x, z - diver.z)),
            -1.3,
            1.3,
          );
          destination = i;
          resume();
        },
        found.has(i) ? "selected" : "",
        row,
      );
      action("Teleport", () => teleport(i), "jump", row);
    });
    if (site.index === 40)
      action(
        "Track WWII bomb remnants",
        () => {
          stopTour();
          destination = "bombs";
          if (aboard) jump();
          resume();
        },
        "",
        $("list"),
      );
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
    if (hookRig.points.length) {
      $("list").insertAdjacentHTML(
        "beforeend",
        "<small>Drift dive · Enter to clip in</small>",
      );
      hookRig.points.forEach((anchor, i) =>
        action(
          "Hook station " +
            (i + 1) +
            '<span class="detail">' +
            anchor.depth.toFixed(1) +
            " m</span>",
          () => goHook(anchor),
          "",
          $("list"),
        ),
      );
    }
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
      "Wildlife" + ' <span class="detail">Z</span>',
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
    function pick(x, z, desired = -origin.y) {
      if (
        Math.max(Math.abs(x), Math.abs(z)) > nav.bound + 18 ||
        site.coastBlocked(x, z, 0.5)
      )
        return null;
      const bed = -floor(x, z);
      // An open-water jump approaches from above. Named interior views
      // remain available underneath a roof or on a lower deck.
      const top = chart.map.obstruction(x, z);
      const depth = chartDepth(Math.min(bed, top), desired, (d) => {
        if (d < 2 && nav.underHull(x, z)) return false;
        const p = new T.Vector3(x, -d, z);
        if (scene.userData.reefContact.contains(p)) return false;
        collide(p);
        return Math.hypot(x - p.x, d + p.y, z - p.z) < 0.001;
      });
      return depth === null ? null : { x, z, depth, bed, top };
    }
    function moveTo({ x, z, depth }) {
      leaveHelm();
      surfaceMode = false;
      diver.set(x, -depth, z);
      heading = Math.atan2(-x, z);
      pitch = -0.18;
      destination = null;
      swimmer.reset(heading);
      resume();
      notify("Chart position · " + depth.toFixed(1) + " m");
    }
    disconnectMap = linkChart($("chart"), $("list"), areaMap, teleport, {
      site,
      origin,
      pick,
      move: moveTo,
      goHook,
      visit(contact) {
        const view = marine.contactView(
          contact,
          fishTime,
          camera,
          diver,
          current,
          settings.fish / 100,
        );
        if (view) focusVisitor(view);
        return Boolean(view);
      },
    });
    return;
  } else if (which === "browse") {
    box.className = "lifeBook";
    box.innerHTML =
      header("What to see") + '<section class="lifePanel"></section>';
    populateLife(box.querySelector(".lifePanel"), site, openEntry);
    action("Fish log", () => menu("fish"));
    action("Find a close-up", () => menu("macro"));
    action("Resume dive", resume, "primary");
    return;
  } else if (which === "species") {
    const { item, location, click, back } = country;
    if (click) {
      drawScene(scene, camera, quality);
      recordInspection(location, item.form || item.name);
    }
    const jump =
      !click && location.index === site.index
        ? () => jumpToLife(item.name)
        : null;
    speciesCard(box, {
      item,
      location,
      click,
      view,
      resume,
      back,
      jump,
      showLog: (name) => menu("fish", name),
    });
    return;
  } else if (which === "gear") {
    outfitter(box, divers, action, resume);
    return;
  } else if (which === "macro") {
    box.classList.add("wildlife");
    box.innerHTML =
      header("Wildlife") +
      '<div class="finder"><input type="search" id="fishSearch" placeholder="Find wildlife at this site" aria-label="Search wildlife by common or scientific name" autocomplete="off" spellcheck="false"><span id="foundCount" role="status"></span></div><p class="note">Choose a close-up. Press Z to widen the view.</p><div id="sightingStatus" role="alert"></div><div id="reefGrid" class="microGrid"></div><h2 id="otherLife">Macro life and visitors</h2><div class="microGrid" id="microGrid"></div>';
    // Moving subjects are located again at selection time. The diver can
    // swim away immediately, just as after using a fixed chart landmark.
    function wildlifeView(locate, drifting = false) {
      const view = locate();
      if (!view) return;
      const detail = drifting ? "Drifting" : view[2].toFixed(1) + " m";
      action(
        view[0] + '<span class="detail">' + detail + "</span>",
        () => focusVisitor(locate() ?? view),
        "",
        $("microGrid"),
      );
    }
    if (settings.fish > 0) wildlifeView(() => jellies.view(), true);
    if (bajaAnimals) {
      bajaAnimals(fishTime, camera, settings.fish / 100);
      for (const name of bajaAnimals.counts.keys())
        wildlifeView(() => bajaAnimals.view(name));
    }
    if (!macro.points.length && !$("microGrid").childElementCount)
      $("microGrid").textContent =
        settings.fish === 0
          ? "Increase fish density in Conditions to see wildlife."
          : "No close-ups marked on this dive. Try Showcase in Conditions.";
    for (const [name, , d] of macro.points) {
      action(
        name + '<span class="detail">' + d.toFixed(1) + " m</span>",
        () => jumpToLife(name),
        "",
        $("microGrid"),
      );
    }
    const roster = new Map(
      marine.residents(settings.fish / 100).map((f) => [f.name, f]),
    );
    const present = new Set(
      [...$("microGrid").querySelectorAll("button")].map(
        (b) => b.firstChild.textContent,
      ),
    );
    for (const [category, members] of groupedLife(site)) {
      for (const label of members) {
        if (present.has(label)) continue;
        const fish = roster.get(label);
        const den = /moray/i.test(label) && scene.getObjectByName(label);
        const shelters = den?.userData?.den
          ? den.count > 1
            ? den.count + " dens · Select again to cycle"
            : den.count === 1
              ? "1 occupied den"
              : "No occupied dens"
          : "";
        const sub = [fish?.scientificName, category, shelters]
          .filter(Boolean)
          .join(" · ");
        action(
          "<span>" +
            label +
            "<em>" +
            sub +
            "</em></span>" +
            '<span class="jumpText">Jump ↗</span>',
          () => jumpToLife(label),
          "",
          $("reefGrid"),
        );
      }
    }
    const guideButton = document.createElement("button");
    guideButton.className = "seeSpecies";
    guideButton.textContent = "What to see · Species guide  ›";
    guideButton.onclick = () => menu("browse");
    const bookButton = document.createElement("button");
    bookButton.className = "seeSpecies";
    bookButton.textContent = "Fish log  ›";
    bookButton.onclick = () => menu("fish");
    const wildlifeLinks = document.createElement("div");
    wildlifeLinks.className = "bookNav";
    wildlifeLinks.append(guideButton, bookButton);
    box.querySelector(".finder").before(wildlifeLinks);
    const search = $("fishSearch");
    const entries = [...box.querySelectorAll(".microGrid button")];
    const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
    function filter() {
      const query = normalize(search.value);
      let count = 0;
      for (const item of entries) {
        item.hidden = !normalize(item.textContent).includes(query);
        if (!item.hidden) count++;
      }
      $("otherLife").hidden =
        !$("microGrid").querySelector("button:not([hidden])") ||
        !$("reefGrid").querySelector("button:not([hidden])");
      $("foundCount").textContent =
        count + " " + (count === 1 ? "subject" : "subjects");
      $("sightingStatus").textContent =
        query && !count ? "No matches at this site." : "";
    }
    search.oninput = filter;
    search.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        const matches = entries.filter((item) => !item.hidden);
        if (matches.length === 1) matches[0].click();
        else matches[0]?.focus();
      }
    };
    filter();
    if (country === "search") search.focus({ preventScroll: true });
    action("Local chart", () => menu("map"));
  } else if (which === "sites") {
    showAtlas(box, {
      show: openEntry,
      country,
      site,
      aboard,
      select: start,
      sail,
      board,
      resume: canDive() ? resume : () => start(site),
      action,
    });
    return;
  } else if (which === "fish") {
    showFishLog(box, {
      site,
      resume,
      menu,
      jump: jumpToLife,
      selected: country,
    });
    return;
  } else if (which === "log") {
    box.innerHTML =
      header("Dive log") +
      '<div class="layout"><div id="dives"></div><div id="details"></div></div>';
    const link = document.createElement("button");
    link.className = "bookLink";
    link.textContent = "Fish log  ›";
    link.onclick = () => menu("fish");
    box.querySelector("h1").after(link);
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
    let photo = previews[site.index];
    if (!document.hidden) {
      drawScene(scene, camera, quality);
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
      photo = capture.toDataURL("image/jpeg", 0.88);
    }
    showPause(box, {
      site,
      zone: region(site),
      photo,
      time: clock(elapsed),
      deepest: maxDepth.toFixed(1),
      found: found.size,
      aboard,
      ended: !canDive() || which === "finish",
      hp: health.hp,
      menu,
      board: aboard ? jump : board,
      toggleAutopilot,
      following: tourOn(),
      jumpToBoat,
      conditions: () => {
        resume();
        toggleConditions();
      },
      share: shareSpot,
      restart: () => start(site),
      resume,
    });
    return;
  }
  if (canDive())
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
$("wreckHint").onclick = () => {
  if (site.index === 40 && !jumping) teleport(7);
};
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
$("map").onclick = $("chartKey").onclick = () => menu("map");
$("sitesKey").onclick = () => menu("sites");
$("place").onclick = () => menu("sites");
$("overlay").onclick = (e) => {
  if (e.target === $("overlay") && canDive()) resume();
};
function photo() {
  drawScene(scene, camera, quality);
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
  if (macroMode) zoom(false);
  if (flooded) clearLens();
  else {
    setView(!thirdPerson);
    preferredThird = thirdPerson;
  }
  notify(thirdPerson ? "Third person" : "First person", 1.6);
};
$("hintView").onclick = () => $("perspective").click();
$("light").onclick = () => {
  lit = !lit;
  $("light").setAttribute("aria-pressed", lit);
  notify(lit ? "Dive light on" : "Dive light off", 1.6);
};
$("speed").onclick = () => {
  multiplier = speeds[(speeds.indexOf(multiplier) + 1) % speeds.length];
  $("rate").textContent = multiplier + "×";
  notify(
    (pilot.active ? "Tour speed  " : "Swim speed  ") + multiplier + "×",
    1.5,
  );
};
const soundPreference = "kritin-dive-sound";
try {
  audible = localStorage.getItem(soundPreference) !== "off";
} catch {}
function renderAudioButton() {
  $("soundIcon").setAttribute(
    "d",
    audible ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "m16 10 5 5m0-5-5 5",
  );
  $("audio").setAttribute("aria-pressed", audible);
  $("audio").title = audible ? "Mute sound" : "Enable sound";
}
renderAudioButton();
// Wait for a real activation before starting playback. Opening the map,
// touching the stick or starting a tour should all work as a first action.
function enableAudio() {
  if (!audible) return;
  try {
    sound ??= createSound(preparedSound);
    preparedSound = undefined;
    if (!loading && !panel && !document.hidden)
      sound.play(elapsed, aboard || surfaceMode);
    else sound.pause();
  } catch {
    audible = false;
    renderAudioButton();
    if (scene) notify("Audio unavailable in this browser");
  }
}
function firstInteraction(e) {
  if (!e.isTrusted || e.target.closest?.("#audio") || !audible || sound) return;
  if (e.type === "pointerdown" && e.pointerType !== "mouse") return;
  enableAudio();
  if (sound) {
    for (const type of ["pointerdown", "touchend", "keydown", "click"])
      window.removeEventListener(type, firstInteraction, true);
  }
}
for (const type of ["pointerdown", "touchend", "keydown", "click"])
  window.addEventListener(type, firstInteraction, true);
$("audio").onclick = () => {
  audible = !audible;
  if (audible) enableAudio();
  else sound?.pause();
  try {
    localStorage.setItem(soundPreference, audible ? "on" : "off");
  } catch {}
  renderAudioButton();
};

$("findLife").onclick = () => menu("macro", "search");
window.onkeydown = (e) => {
  if (loading) return;
  if (
    panel &&
    e.target.type === "search" &&
    !["Escape", "Tab"].includes(e.code)
  )
    return;
  if (e.target.tagName === "SELECT" && !["Escape", "KeyF"].includes(e.code))
    return;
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
  if (e.code === "Slash" && !e.repeat && canDive()) {
    e.preventDefault();
    menu("macro", "search");
    return;
  }
  if (e.code === "KeyJ" && e.shiftKey && !e.repeat && canDive()) {
    e.preventDefault();
    panel === "fish" ? resume() : menu("fish");
    return;
  }
  if (e.code === "KeyY" && !e.repeat) {
    shareSpot();
    return;
  }
  if (e.code === "KeyB" && !e.repeat && canDive()) {
    jumpToBoat();
    return;
  }
  if (e.code === "KeyP" && (!panel || panel === "map" || panel === "pause")) {
    if (!e.repeat) toggleAutopilot();
    return;
  }
  if (e.code === "Escape") {
    if (!e.repeat) {
      if (panel && canDive()) resume();
      else if (!panel) menu("pause");
    }
    return;
  }
  // Tab previews the local map during play. In a menu, keep keyboard
  // navigation inside the visible controls and leave Enter/Space native.
  if (e.code === "Tab" && panel) {
    const items = [
      ...$("overlay").querySelectorAll(
        "button:not(:disabled),a[href],input[type=search],input[type=checkbox]",
      ),
    ].filter((el) => el.getClientRects().length);
    if (items.length) {
      const i = items.indexOf(document.activeElement);
      e.preventDefault();
      items[
        (i < 0
          ? e.shiftKey
            ? items.length - 1
            : 0
          : i + (e.shiftKey ? -1 : 1) + items.length) % items.length
      ].focus();
    }
    return;
  }
  if (
    panel === "pause" &&
    canDive() &&
    !e.repeat &&
    !e.shiftKey &&
    !(["Space", "Enter"].includes(e.code) && e.target.matches("button,a"))
  ) {
    const shortcut = $("panel").querySelector(
      '[data-shortcut="' + e.code + '"]',
    );
    if (shortcut) {
      e.preventDefault();
      shortcut.click();
      return;
    }
  }
  if (e.code === "KeyM" && canDive()) {
    e.preventDefault();
    if (!e.repeat) panel === "sites" ? resume() : menu("sites");
    return;
  }
  if (e.code === "Tab" && !panel && $("conditions").hidden && canDive()) {
    e.preventDefault();
    if (!e.repeat) previewMap();
    return;
  }
  if (e.code === "KeyT" && canDive()) {
    e.preventDefault();
    if (e.repeat) return;
    panel === "map" ? resume() : menu("map");
    return;
  }
  if (e.code === "Digit0" && !e.repeat && canDive()) {
    teleport(-1);
    return;
  }
  if (specials[site.index] && e.code === "Digit6" && !e.repeat && canDive()) {
    teleport(5);
    return;
  }
  if (
    /^Digit[789]$/.test(e.code) &&
    extraViews(site)[Number(e.code.slice(-1)) - 7] &&
    !e.repeat &&
    canDive()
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
  if (
    e.repeat &&
    ["Space", "Enter", "KeyG"].includes(e.code) &&
    !keys.has(e.code)
  ) {
    e.preventDefault();
    return;
  }
  if (!e.repeat) {
    if (e.code === "KeyG") {
      if (jumping) return;
      aboard ? takeHelm() : board();
      return;
    }
    if (aboard && e.code === "KeyI" && deck.driving) $("ignition").click();
    if (e.code === "Space") {
      e.preventDefault();
      $("perspective").click();
      return;
    }
    if (aboard && e.code === "Enter" && !e.target.matches("button,a,input")) {
      e.preventDefault();
      jump();
      return;
    }
    if (
      e.code === "Enter" &&
      !aboard &&
      hookRig.points.length &&
      !e.target.matches("button,a,input")
    ) {
      e.preventDefault();
      $("hook").click();
      return;
    }
    if (e.code === "KeyX") $(aboard ? "anchor" : "push").click();
    if (!aboard && e.code === "Period") $("bubbleRing").click();
    if (!aboard && e.code === "KeyN") $("regulator").click();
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
    if (e.code === "KeyO") menu("gear");
    if (e.code === "KeyJ") menu("log");
    if (/^Digit[1-5]$/.test(e.code)) teleport(Number(e.code.slice(-1)) - 1);
  }
  if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
  if (!e.repeat) pressMotion(e.code);
  keys.add(e.code);
};
window.onkeyup = (e) => {
  keys.delete(e.code);
  if (e.code === "Tab") closePreview();
};
// A lost key-up must never leave thrust or a held map engaged.
window.onblur = release;
document.onvisibilitychange = () => {
  if (document.hidden) {
    release();
    sound?.pause();
  }
  playLoop.background(document.hidden);
  if (!document.hidden && !panel && !loading && audible)
    sound?.play(elapsed, aboard || surfaceMode);
};
view.onpointerdown = (e) => {
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  view.setPointerCapture(e.pointerId);
};
view.onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return;
  if (aboard && (!deck.driving || !deck.external) && !deck.target) {
    if (!deck.climb) deck.yaw += (e.clientX - drag.x) * 0.005;
    deck.pitch = clamp(deck.pitch - (e.clientY - drag.y) * 0.004, -1.18, 1.04);
  } else if (aboard) {
    orbit += (e.clientX - drag.x) * 0.005;
    lookDown = clamp(lookDown + (e.clientY - drag.y) * 0.004, -0.045, 1.16);
  } else {
    const sensitivity = macroMode ? camera.fov * 0.000058 : 0.004;
    heading += (e.clientX - drag.x) * sensitivity;
    pitch = clamp(pitch - (e.clientY - drag.y) * sensitivity, -1.54, 1.54);
    if (pilot.active) pilot.look(heading, pitch);
  }
  drag.x = e.clientX;
  drag.y = e.clientY;
};
view.onlostpointercapture = () => (drag = null);
const padControl = $("stick");
padControl.onpointerdown = (e) => {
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
    control.setPointerCapture(e.pointerId);
    pointerKeys.add(code);
    pressMotion(code);
  };
  control.onlostpointercapture =
    control.onpointercancel =
    control.onpointerup =
      () => pointerKeys.delete(code);
}
const entry = new URLSearchParams(location.search);
const skip = entry.get("scene");
const destinationSite = sites.find((s) => s.name === entry.get("site"));
const initial =
  destinationSite ??
  (skip === "chang" ? sites.find((s) => s.index === 10) : sites[0]);
const reload = performance.getEntriesByType("navigation")[0]?.type === "reload";
start(initial, null, readPosition(entry, initial, { reload })).then(() => {
  if (loading) return;
  if (skip === "regions") menu("sites");
  else if (entry.get("autopilot") === "1" && !panel) toggleAutopilot();
});
