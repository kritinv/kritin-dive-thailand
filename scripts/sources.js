import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { sites } from "../src/sites/sites.js";
import { countries, sitesForCountry } from "../src/sites/country-view.js";
import { mapEvidence } from "../src/sites/site-scores.js";
import { defaults } from "../src/controls/conditions.js";
import { addGuideCoverage, sitePath, siteSources } from "./site-sources.js";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const index = new Map(),
  texts = new Map(),
  coverage = new Map(),
  vision = new Map();
const links = /https?:\/\/[^\s<>)\]"]+/g;
const numeric = /^\| (\d+) \|/;
const status = {
  "nature-notes.md": "Marine biology references and example photography",
  "sightings.md": "Encounter labels",
  "shoal-records.md": "Reported schools",
  "references-schools.md": "Andaman schooling fish observations",
  "losin-fish.md": "Losin field identifications",
  "losin-review.md": "Losin underwater surveys",
  "additional-corals.md": "Additional Thai coral records",
  "photo-fallbacks.md": "Supplementary wildlife photos",
  "checklist.md": "Additional Andaman survey records",
  "regional-fishes.md": "Andaman reef records",
  "site-review.md": "Map and evidence review",
  "granite.md": "Granite and reef floor",
  "barracudas.md": "Barracuda field marks",
  "thai-corals.md": "Thai coral records",
  "credits.md": "Credits and research",
  "fish.md": "Fish reports and indexed captions",
  "fish-density.md": "Typical school sizes",
  "hardeep.md": "Wreck evidence",
  "reef.md": "Macro and reef evidence",
  "visibility.md": "Visibility guide",
  "review-queue.md": "Review queue",
  "wildlife.md": "Inventory reference",
  "sattakut.md": "Wildlife notes",
  "wrecks.md": "Wreck notes",
  "geography.md": "Geography notes",
  "coast.md": "Coast and surface references",
  "chumphon.md": "Chumphon reef notes",
  "gulf-audit.md": "Gulf site audit",
  "andaman-audit.md": "Andaman site audit",
  "labrids.md": "Wrasses, parrotfish and groupers",
  "disc-fish.md": "Disc-shaped reef fishes",
  "reef-schools.md": "Reef school records",
  "thai-additions.md": "Thai fish identification and occurrence",
  "baja.md": "Baja California Sur site notes",
  "drift.md": "Maldives and Komodo drift notes",
  "fin-motion.md": "Bony fish motion",
  "manta-motion.md": "Manta movement",
  "shark-motion.md": "Shark movement",
  "samae-san.md": "Samae San reef and wreck notes",
  "new-fish.md": "Island and patrol boat wildlife",
  "reef-fish.md": "Regional reef fishes",
  "shrimp.md": "Shrimp references",
  "sound.md": "Diving audio notes",
  "encounters.md": "Seasonal wildlife model",
  "jellyfish.md": "Jellyfish references",
  "tuna.md": "Tuna and large visitors",
  "references-additions.md": "Chumphon and Samae San observations",
};
function collect(file) {
  const content = readFileSync(file, "utf8");
  texts.set(file, content);
  const name = file.split("/").at(-1);
  const isDoc = file.startsWith("docs/");
  const sampled = name.startsWith("references-") || name === "hardeep.md";
  const location = isDoc ? name : "../" + file;
  for (const [i, line] of content.split("\n").entries()) {
    if (!line.includes("http")) continue;
    const siteID = line.match(numeric)?.[1];
    if (name === "visibility.md" && siteID !== undefined)
      vision.set(+siteID, Number(line.split("|")[3].trim()));
    for (const [raw] of line.matchAll(links)) {
      const url = new URL(raw);
      const id = url.hostname.endsWith("youtube.com")
        ? (url.searchParams.get("v") ?? url.pathname.split("/").pop())
        : null;
      const key = id ? "https://www.youtube.com/watch?v=" + id : raw;
      if (!index.has(key))
        index.set(key, {
          id,
          places: new Map(),
          observed: false,
          queued: false,
          title: url.hostname.replace(/^www\./, ""),
        });
      const entry = index.get(key);
      if (id && sampled && /\d+:\d\d/.test(line)) {
        entry.observed = true;
        if (
          name.startsWith("references-") &&
          siteID !== undefined &&
          !coverage.has(+siteID)
        ) {
          const cells = line.split("|");
          const times = cells[name.includes("outer-gulf") ? 4 : 3].trim();
          coverage.set(+siteID, {
            url: raw,
            times,
            location,
            cells: cells.slice(1, -1).map((s) => s.trim()),
          });
        }
      }
      if (name === "review-queue.md") entry.queued = true;
      const note =
        status[name] ??
        (isDoc
          ? name.replace("references-", "").replace(".md", "") + " observations"
          : name);
      if (!entry.places.has(location))
        entry.places.set(
          location,
          "[" + note + "](" + location + (isDoc ? "" : "#L" + (i + 1)) + ")",
        );
    }
  }
}
for (const f of readdirSync("docs").sort())
  if (f.endsWith(".md") && f !== "sources.md") collect("docs/" + f);
for (const f of readdirSync("src", { recursive: true }).sort())
  // The photo register records each contributor and license separately.
  if (f.endsWith(".js") && f !== "ui/fish-photos.js") collect("src/" + f);
addGuideCoverage(texts, coverage, sites);
const records = [...index].sort(([a], [b]) => a.localeCompare(b, "en"));
const sampled = records.filter(([, v]) => v.observed).length;
const lines = [
  "# Source index",
  "",
  "[Browse the sources for each region and dive site](sites/README.md)",
  "",
  "The game has " +
    sites.length +
    " scenes. The repository cites **" +
    records.length +
    " distinct links** after combining repeated YouTube timestamps for the same film. **" +
    sampled +
    " films** have recorded frame samples. A sample records what was visible at a point in time. It cannot establish population sizes, coordinates or conditions throughout a site.",
  "",
  "[Open the review queue](review-queue.md) to see unreviewed material and gaps. The links below lead to the original notes and time codes. Guides, captions and direct observations are distinguished there. A source mentioned only in a code comment has no independent review status.",
  "",
  "## Primary evidence by game site",
  "",
  "| ID | Site | Sample times or guide | Evidence | Visibility preset |",
  "| --- | --- | --- | --- | --- |",
];
const scope = {
  1: "Island chapter",
  2: "Island chapter",
  29: "Regional",
  30: "Mixed sites",
  31: "Regional",
  33: "Regional",
  34: "Mixed sites",
  35: "Mixed sites",
  36: "Dive order",
  37: "Dive order",
  38: "Reef-wide",
  39: "Reef-wide",
  41: "Mixed islands",
  42: "Mixed islands",
  44: "Scuttling footage",
};
for (const s of sites.toSorted((a, b) => a.index - b.index)) {
  const record = coverage.get(s.index);
  assert(record, "Missing source notes for " + s.name);
  assert.equal(
    vision.get(s.index),
    defaults(s).visibility,
    s.name + " preset differs from guide notes",
  );
  lines.push(
    "| " +
      s.index +
      " | [" +
      s.name +
      "](" +
      sitePath(s) +
      ") | [" +
      (record.kind === "guide" ? record.label : record.times) +
      "](" +
      record.url +
      ") | [" +
      (record.kind === "guide"
        ? "Site guide"
        : (scope[s.index] ?? "Named site")) +
      "](" +
      record.location +
      ") | [" +
      vision.get(s.index) +
      " m](visibility.md) |",
  );
}
lines.push(
  "",
  "## Link register",
  "",
  "| Source | Evidence or status | Where used |",
  "| --- | --- | --- |",
);
for (const [url, e] of records) {
  const label = e.id ? "Film · " + e.id : e.title;
  const status = e.observed
    ? "Sampled" + (e.queued ? ", further review pending" : "")
    : e.queued
      ? "Pending"
      : e.id
        ? "Link only"
        : e.places.size === 1 && [...e.places.keys()][0].startsWith("../src/")
          ? "Code reference"
          : "See source notes";
  lines.push(
    "| [" +
      label +
      "](" +
      url +
      ") | " +
      status +
      " | " +
      [...e.places.values()].join(" · ") +
      " |",
  );
}
lines.push(
  "",
  "Regenerate with `npm run sources` after editing a source note, link or visibility preset.",
  "",
);
const pages = siteSources({ sites, texts, scope, coverage });
pages.set("sources.md", lines.join("\n"));

// Reuse the atlas order so the review list stays independent of the rating.
// Only the tables are generated. The editorial rubric lives above the marker.
const marker = "## Site assessments";
const guide = texts.get("docs/site-scores.md");
assert(guide.includes(marker));
const assessments = [
  guide.split(marker)[0].trimEnd(),
  "",
  marker,
  "",
  "Numbers follow **Top dives** within each country. The stars measure support for the current map. Each site links to its sources. The columns below show where further work is needed.",
];
for (const country of countries) {
  const list = sitesForCountry(country);
  const ready = list.filter((site) => mapEvidence(site).score >= 4).length;
  assessments.push(
    "",
    "### " + country,
    "",
    ready + " of " + list.length + " maps score at least four stars.",
    "",
    "| Rank | Dive site | Map accuracy | Layout | Depth | Habitat | Wildlife | Main uncertainty |",
    "| ---: | --- | ---: | ---: | ---: | ---: | ---: | --- |",
  );
  for (const [i, site] of list.entries()) {
    const { score, layout, depth, habitat, wildlife, note } = mapEvidence(site);
    assessments.push(
      "| " +
        [
          i + 1,
          "[" + site.name + "](" + sitePath(site) + ")",
          score.toFixed(1),
          layout,
          depth,
          habitat,
          wildlife,
          note,
        ].join(" | ") +
        " |",
    );
  }
}
pages.set("site-scores.md", assessments.join("\n") + "\n");
const check = process.argv.includes("--check");
if (check) {
  for (const path of readdirSync("docs/sites", { recursive: true })) {
    if (/(?:^|\/)(?:README|\d+-.+)\.md$/.test(path))
      assert(
        pages.has("sites/" + path),
        "Obsolete generated record: docs/sites/" + path,
      );
  }
}
for (const [path, body] of pages) {
  const file = "docs/" + path;
  if (check) {
    assert(
      readFileSync(file, "utf8") === body,
      "Refresh " + file + " with npm run sources",
    );
    for (const [, href] of body.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:\/\//.test(href)) new URL(href);
      else
        assert(
          existsSync(resolve(dirname(file), href.split("#")[0])),
          "Broken link in " + file + ": " + href,
        );
    }
  } else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, body);
  }
}
console.log(
  sites.length +
    " scenes, " +
    records.length +
    " sources, " +
    sampled +
    " sampled films, " +
    pages.size +
    " source pages",
);
