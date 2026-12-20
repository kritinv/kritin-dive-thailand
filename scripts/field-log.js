import { readFileSync, writeFileSync } from "node:fs";
import { fishIndex } from "../src/ui/fish-index.js";
import { habitat } from "../src/marine/thailand-habitats.js";
import { fieldPhotos } from "../src/ui/field-photos.js";

const { entries } = fishIndex();
function csv(path, rows) {
  const quoted = (value) =>
    '"' + String(value ?? "").replaceAll('"', '""') + '"';
  const output = rows.map((row) => row.map(quoted).join(",")).join("\n") + "\n";
  if (process.argv.includes("--check")) {
    if (output !== readFileSync(path, "utf8"))
      throw new Error("Run node scripts/field-log.js to update " + path);
  } else writeFileSync(path, output);
}
csv("docs/field-log.csv", [
  [
    "Displayed name",
    "Species or group",
    "Game labels",
    "Site IDs",
    "Fishipedia sheets",
    "Water",
    "Thai Scuba galleries",
    "Local photo",
  ],
  ...entries
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((r) => [
      r.title,
      r.id,
      [...r.labels].join(" | "),
      [...r.sites.keys()].sort((a, b) => a - b).join(" "),
      r.sheets
        .map((slug) => "https://www.fishi-pedia.com/fishes/" + slug)
        .join(" | "),
      r.sheets.length ? habitat(r.id) : "",
      [...new Set(r.galleries)]
        .map((group) => "https://thai-scuba.com/wp/project/" + group + "/")
        .join(" | "),
      r.photo?.file,
    ]),
]);
const files = new Map(Object.values(fieldPhotos).map((p) => [p.file, p]));
csv("docs/photographs.csv", [
  ["File", "Title", "Author", "License", "License URL", "Source"],
  ...[...files.keys()].sort().map((file) => {
    const p = files.get(file);
    return [file, p.title, p.author, p.license, p.licenseUrl, p.source];
  }),
]);
for (const [label, rows] of [
  ["Log", entries],
  ["Fishipedia", entries.filter((r) => r.sheets.length)],
  ["Thai Scuba", entries.filter((r) => r.galleries.length)],
  ["Game fish", entries.filter((r) => r.sites.size && r.fish)],
]) {
  console.log(
    label,
    rows.length,
    "entries,",
    rows.filter((r) => r.photo).length,
    "with photos,",
    rows.filter((r) => r.sites.size).length,
    "in game",
  );
}
console.log(files.size, "credited images");
