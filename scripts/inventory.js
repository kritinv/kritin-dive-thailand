import { losinFish } from "../src/marine/fish/losin/index.js";
import { guideFishes } from "../src/marine/fish/guide/index.js";
import { reefSpecialists } from "../src/marine/fish/reef-specialists/index.js";
import { checklist } from "../src/marine/fish/checklist/index.js";
import { regionalFishes } from "../src/marine/fish/regional/index.js";
import { barracudas } from "../src/marine/fish/barracudas/index.js";
import { discResidents } from "../src/marine/fish/disc/index.js";
import { reefSchools } from "../src/marine/fish/reef-schools/index.js";
import { labrids } from "../src/marine/fish/labrids/index.js";
import { coralSpecies } from "../src/marine/reef/coral-species.js";
import { mooring } from "../src/environment/ocean.js";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "three";
import { specials } from "../src/sites/views.js";
import { sites } from "../src/sites/sites.js";
import { region, regions } from "../src/controls/navigation.js";
import { defaults } from "../src/controls/conditions.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { createBajaAnimals } from "../src/marine/baja/animals.js";
import { createExtras } from "../src/marine/extras.js";
import { createJellies } from "../src/marine/jellyfish.js";
import { createMacro } from "../src/marine/macro.js";
import { identify } from "../src/ui/logbook.js";

const script = fileURLToPath(import.meta.url);
const root =
  basename(dirname(script)) === "scripts"
    ? dirname(dirname(script))
    : dirname(script);
const output = join(root, "docs", "wildlife.md");
const atlasOutput = join(root, "src", "sites", "site-inventory.js");
const command = "node " + relative(root, script).replaceAll("\\", "/");
const anemonefish = "Pink anemonefish";

// Same order as the species array in coral.js. Keep the categories even
// when none are placed. Losin uses its own branching and table geometries.
const forms = [
  "Soft coral",
  "Sea fan",
  "Branching coral",
  "Tube sponge",
  "Plate or table coral",
  "Anemone",
  "Sea urchin",
  "Sea whip",
  "Massive coral",
  "Black coral",
  "Orange cup coral",
];
const total = (counts) =>
  [...counts.values()].reduce((n, count) => n + count, 0);
const labels = (sites, key) =>
  [...new Set(sites.flatMap((s) => [...s[key].keys()]))].sort();
const format = (n) => n.toLocaleString("en-US");
const dominant = (counts) =>
  [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

function countMeshes(meshes) {
  const counts = new Map();
  for (const mesh of meshes) {
    // The secondary draws share the primary school's population.
    if (mesh.userData.lodBatch) continue;
    // Each school and macro batch is allocated to its final population.
    // The renderer overwrites mesh.count to cull or thin it on each frame.
    const n = mesh.instanceMatrix.count;
    assert(Number.isInteger(n) && n > 0, mesh.name);
    counts.set(mesh.name, (counts.get(mesh.name) ?? 0) + n);
  }
  return counts;
}

function census(site) {
  const scene = new T.Scene();
  const floor = createFloor(site);
  // Stone instances and colony footprints affect macro placement. Only
  // texture loading is omitted here. Preserve the game construction order.
  floor.render(scene, () => {});
  const collide = createLandmarks(scene, site, floor, generator(911));
  const coral = createCoral(scene, site, floor, generator(648));
  const reef = new Map(forms.map((name) => [name, 0]));
  for (const { speciesIndex } of scene.userData.colonies) {
    const form = forms[speciesIndex];
    assert(form, "Unmapped reef category " + speciesIndex);
    reef.set(form, reef.get(form) + 1);
  }
  const namedSince = (start) =>
    scene.children.slice(start).filter((m) => m.isInstancedMesh && m.name);
  const start = scene.children.length;
  const marine = createMarineLife(scene, site, floor, collide);
  site.boat = mooring(site, floor, collide);
  const extras = createExtras(scene, site, floor);
  const jellies = createJellies(scene, site, floor);
  const bajaAnimals = createBajaAnimals(scene, site, floor);
  const animals = namedSince(start);
  const swimmers = countMeshes(animals.filter((m) => m.name !== anemonefish));
  const local = animals.find((m) => m.name === anemonefish);
  assert.equal(Boolean(local), scene.userData.anemones.length > 0, site.name);
  const macroStart = scene.children.length;
  const macro = createMacro(scene, site, floor);
  const closeups = countMeshes(namedSince(macroStart));
  const shortcuts = new Set(macro.points.map(([name]) => name));
  for (const name of shortcuts) assert(closeups.has(name), name);

  // One repeatable observation with the game's photo picker. A named mesh
  // elsewhere on the site is not automatically visible from this viewpoint.
  const camera = new T.PerspectiveCamera(58, 16 / 9, 0.048, 650);
  const [x, depth, z] = site.spawn;
  camera.position.set(x, -depth, z);
  camera.rotation.set(
    (site.pitch ?? -0.17) + 0.0035,
    (-site.heading * Math.PI) / 180,
    0,
    "YXZ",
  );
  camera.updateMatrixWorld();
  const settings = defaults(site);
  site.fog = 1 / settings.visibility;
  const angle = (settings.direction * Math.PI) / 180;
  const flow = new T.Vector3(
    Math.sin(angle),
    0,
    -Math.cos(angle),
  ).multiplyScalar(settings.current);
  floor.cull(camera.position);
  coral(camera, 0, flow);
  marine(0, camera, camera.position, flow, 1);
  extras(0, camera);
  bajaAnimals(0, camera);
  jellies(0, camera, flow, 1);
  macro(0, camera);
  scene.updateMatrixWorld();
  const subject = identify(scene, camera)?.name ?? "—";
  const nearby = local?.count ?? 0;
  const capacity = local?.instanceMatrix.count ?? 0;
  assert(nearby <= capacity);
  return {
    hullGrowth: scene.children
      .filter((o) => o.userData.hullGrowth)
      .reduce((sum, m) => sum + m.count, 0),
    id: site.index,
    name: site.name,
    region: region(site),
    swimmers,
    closeups,
    reef,
    shortcuts,
    nearby,
    capacity,
    corals: new Set(
      scene.userData.colonies.map((c) => c.scientificName).filter(Boolean),
    ),
    subject,
  };
}

function report(results) {
  const lines = [];
  const paragraph = (text) => lines.push(text, "");
  const row = (cells) => lines.push("| " + cells.join(" | ") + " |");
  const header = (cells) => {
    row(cells);
    row(cells.map(() => "---"));
  };
  const sum = (key) => format(results.reduce((n, s) => n + total(s[key]), 0));
  const swimmerNames = labels(results, "swimmers");
  const macroNames = labels(results, "closeups");
  const localSites = results.filter((s) => s.capacity);
  const animalNames = new Set([
    ...swimmerNames,
    ...macroNames,
    ...localSites.map(() => anemonefish),
  ]);
  paragraph("# Wildlife by dive site");
  const thailand = results.filter((s) => s.id < 45);
  const regionalFish = new Set(
    [...labels(thailand, "swimmers"), anemonefish].filter(
      (n) => !/turtle|krait|jellyfish|sea nettle/i.test(n),
    ),
  );
  const additions = [
    ...labrids,
    ...discResidents,
    ...reefSchools,
    ...barracudas,
    ...regionalFishes,
    ...checklist,
    ...losinFish,
    ...reefSpecialists,
    ...guideFishes,
  ];
  const placedCorals = new Set(results.flatMap((s) => [...s.corals]));
  const missingFish = additions.filter((f) => !regionalFish.has(f.name));
  const missingCoral = coralSpecies.filter(
    (f) => !placedCorals.has(f.scientificName),
  );
  assert.deepEqual(
    missingFish.map((f) => f.name),
    [],
    "Unplaced Thai fish",
  );
  assert.deepEqual(
    missingCoral.map((f) => f.scientificName),
    [],
    "Unplaced coral profiles",
  );
  paragraph(
    `The Thai sites have **${regionalFish.size} swimming fish profiles** across all regions in Showcase at full density. This includes the anemonefish pool, juvenile stages and broad labels. The comparable counts were 107 in build 14 and 227 in build 15. See the [profile register](#profile-register) for modeled placements.`,
  );
  paragraph(
    `Across ${results.length} playable scenes, the game uses **${animalNames.size} animal labels**. These include ${swimmerNames.length} labels for swimming animal groups, ${macroNames.length} macro labels and a separate pool for ${anemonefish.toLowerCase()} at ${localSites.length} sites. Names identify game models. Several refer to broad groups, so counting labels cannot establish species richness.`,
  );
  paragraph(
    `The scenes contain **${sum("swimmers")} swimmers**, **${sum("closeups")} macro animals** and **${sum("reef")} reef placements**. These sums count each scene independently, including both Losin sectors. These are maximum counts in Showcase at 100% density. Seasonal mode varies the visitors and resident species per dive. A diver sees only a portion of each scene at once.`,
  );
  const hulls = results.filter((s) => s.hullGrowth > 0);
  paragraph(
    `Modeled hull growth attached to the steel includes ${hulls.map((h) => format(h.hullGrowth) + " placements at " + sites.find((o) => o.index === h.id).name).join(", ")}. The reef column counts free-standing colonies and those rooted on landmark meshes. Static decorative fittings and small modeled crusts are excluded.`,
  );
  paragraph("## Compare sites");
  paragraph(
    "IDs match the game data. Swimmers include fish, sharks, rays, turtles and jellyfish in Showcase. The leading swimmer and reef form have the most instances in their respective groups. The photo column gives one subject selected at the entry position in a standardized camera test.",
  );
  header([
    "ID",
    "Site",
    "Highlight · 6",
    "Swimmers",
    "Macro",
    "Reef",
    "Leading swimmer",
    "Leading reef form",
    "Photo subject",
  ]);
  for (const s of results)
    row([
      s.id,
      "[" +
        s.name +
        "](../assets/previews/" +
        String(s.id).padStart(2, "0") +
        "-" +
        s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") +
        ".jpg)",
      specials[s.id][0],
      format(total(s.swimmers)),
      format(total(s.closeups)),
      format(total(s.reef)),
      dominant(s.swimmers),
      dominant(s.reef),
      s.subject,
    ]);
  lines.push("");
  paragraph("## How to read the counts");
  paragraph(
    "- Each named school, companion group or solitary animal contributes its assigned population once. Multiple schools with the same label are combined. Visibility, distance and the fish slider affect rendered numbers.\n" +
      "- Pink anemonefish appear around nearby host anemones as the diver moves. The table shows how many spawn near the entry point and how many slots the game reserves for them. The number of available hosts may keep the pool from filling. Both figures are excluded from swimmer totals.\n" +
      "- Macro counts include every placed close-up subject, even those outside the camera’s display range. An asterisk marks a populated label without a dedicated macro shortcut at that site.\n" +
      "- Reef counts measure generated placements. A patch can contain several structures. The nine categories include sponges, anemones and urchins. They describe shapes and groups, without measuring species, individuals or area covered. Growth built directly into wrecks and rock models is excluded.\n" +
      "- A dash means no placement or no match in that test. Absence in the game says nothing about the real site.",
  );
  for (const area of regions) {
    const members = results.filter((s) => s.region === area);
    paragraph("## " + area);
    for (let i = 0; i < members.length; i += 6) {
      const group = members.slice(i, i + 6);
      header([
        "Model or measurement",
        ...group.map((s) => s.id + " · " + s.name),
      ]);
      function line(name, value) {
        row([name, ...group.map(value)]);
      }
      function section(key, title, names) {
        line("**" + title + "**", (s) => "**" + format(total(s[key])) + "**");
        for (const name of names)
          line(name, (s) => {
            const n = s[key].get(name);
            if (!n) return "—";
            return (
              format(n) +
              (key === "closeups" && !s.shortcuts.has(name) ? "\\*" : "")
            );
          });
      }
      section("swimmers", "Swimmers", labels(group, "swimmers"));
      line(anemonefish + " · entry / slots", (s) =>
        s.capacity ? s.nearby + " / " + s.capacity : "—",
      );
      section("closeups", "Macro animals", labels(group, "closeups"));
      section("reef", "Reef placements", forms);
      lines.push("");
    }
  }
  paragraph("## Regional references for six reef fish");
  paragraph(
    "The [Samaesarn Island survey](https://ph02.tci-thaijo.org/index.php/stej/article/view/250138) records all six fish below across artificial reefs and a nearby coral reef. It supports the regional selection. Their placement on the Hardeep and other individual dive sites is simulated. The [Koh Tao checklist](https://www.researchgate.net/publication/281309349_An_update_to_the_list_of_coral_reef_fishes_from_Koh_Tao_Gulf_of_Thailand) and [Andaman damselfish catalogue](https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/top.html) inform the other reef settings.",
  );
  header(["Model", "Visual reference", "Distinguishing features"]);
  row([
    "Indo-Pacific sergeant",
    "[Abudefduf vaigiensis](https://doris.ffessm.fr/Especes/Abudefduf-vaigiensis-Poisson-bagnard-2109)",
    "Yellow upper flank and five dark bars",
  ]);
  row([
    "Scissortail sergeant",
    "[Abudefduf sexfasciatus](https://www.picture-worl.org/actinopterygien-nouvelle-caledonie-7a-abudefduf-sexfasciatus-lacepede-18014.html)",
    "Black stripe along each tail lobe",
  ]);
  row([
    "Threespot dascyllus",
    "[Dascyllus trimaculatus](https://doris.ffessm.fr/Especes/Dascyllus-trimaculatus-Demoiselle-a-trois-points-2208)",
    "Juvenile with one white forehead spot and one on either flank",
  ]);
  row([
    "Blackspot tuskfish",
    "[Choerodon schoenleinii](https://fishesofaustralia.net.au/home/species/1928)",
    "Steep forehead, blue markings and dark spot below the dorsal fin",
  ]);
  row([
    "Bluelined hind",
    "[Cephalopholis formosa](https://myfishgallery.com/marine-life/bluelined-hind/)",
    "Narrow blue stripes and spotted fins",
  ]);
  row([
    "Tailspot wrasse",
    "[Halichoeres melanurus](https://www.picture-worl.org/actinopterygien-nouvelle-caledonie-53-halichoeres-melanurus-bleeker-1851.html)",
    "Orange and blue-green bands with a dark spot at the tail base",
  ]);
  lines.push("");
  paragraph("## Profile register");
  paragraph(
    "These are model placements for the latest expansion. Each number is a site ID in the game. Local occurrence and abundance are estimates. See [the Losin survey](losin-review.md), [Losin profiles](losin-fish.md), [the Andaman survey profiles](checklist.md), [the regional checklist](regional-fishes.md), [barracudas](barracudas.md), [Thai corals](thai-corals.md), [additional coral records](additional-corals.md), [wrasses](labrids.md), [disc-shaped fish](disc-fish.md), [reef schools](reef-schools.md) and [coral growth](reef.md) for the regional references.",
  );
  header(["Fish profile", "Scientific name", "Thai site IDs"]);
  for (const f of additions)
    row([
      f.name,
      f.scientificName,
      thailand
        .filter((s) => s.swimmers.has(f.name))
        .map((s) => s.id)
        .join(", "),
    ]);
  paragraph("");
  header(["Coral profile", "Growth form", "Thai site IDs"]);
  for (const f of coralSpecies)
    row([
      f.scientificName,
      forms[f.category],
      thailand
        .filter((s) => s.corals.has(f.scientificName))
        .map((s) => s.id)
        .join(", "),
    ]);
  paragraph("");
  paragraph("## Reproduce this report");
  paragraph(
    `From the game directory, run \`${command}\` to regenerate this file or \`${command} --check\` to compare it with a fresh run. The script builds terrain with stones, landmarks (seed 911), reef patches (seed 648), marine life, extra animals and macro subjects. It reads the named instance batches and the reef placement list before camera filtering. Level-of-detail meshes and contact shadows are excluded.`,
  );
  paragraph(
    "The photo sample uses the game’s identification routine at the site spawn and heading, with a 16∶9 camera, 58° vertical field of view and animation time zero. It tests the terrain and landmark geometry. It omits the boat, companions, water effects and the opening animation offset. It is a repeatable model check, so the live opening view can differ.",
  );
  return lines.join("\n");
}

const results = [...sites]
  .sort((a, b) => a.index - b.index)
  .map((site) => census({ ...site }));
assert.equal(
  new Set(results.map((s) => s.id)).size,
  results.length,
  "Duplicate site ID",
);
for (const s of results)
  assert(regions.includes(s.region), "Unknown region for " + s.name);
const markdown = report(results);
// Give the atlas the same census without bundling the report or loading
// every scene at runtime. Key by stable IDs, independent of region order.
const atlasData = [
  "// Generated by npm run inventory. See docs/site-scores.md.",
  "// Site ID: [animal labels, swimmers, growth placements, reef forms]",
  "export const siteInventory = {",
  ...results.map((s) => {
    const names = new Set([...s.swimmers.keys(), ...s.closeups.keys()]);
    if (s.capacity) names.add(anemonefish);
    const metrics = [
      names.size,
      total(s.swimmers),
      total(s.reef) + s.hullGrowth,
      [...s.reef.values()].filter((count) => count > 0).length,
    ];
    return `  ${s.id}: [${metrics.join(", ")}],`;
  }),
  "};",
  "// Showcase subjects for each site, indexed by swimmers, macro life and reef life.",
  "export const siteRosters = {",
  ...results.map((s) => {
    const swimmers = [...s.swimmers.keys()];
    if (s.capacity) swimmers.push(anemonefish);
    const reef = [...s.reef].filter(([, n]) => n).map(([name]) => name);
    return (
      "  " +
      s.id +
      ": " +
      JSON.stringify([
        swimmers.sort(),
        [...s.closeups.keys()].sort(),
        [...reef, ...s.corals].sort(),
      ]) +
      ","
    );
  }),
  "};",
  "",
].join("\n");
if (process.argv.includes("--check")) {
  assert(
    readFileSync(output, "utf8") === markdown,
    "Regenerate wildlife.md with " + command,
  );
  assert(
    readFileSync(atlasOutput, "utf8") === atlasData,
    "Regenerate site-inventory.js with " + command,
  );
} else {
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, markdown);
  writeFileSync(atlasOutput, atlasData);
}
console.log(markdown.split("## Compare sites")[0].trim());
