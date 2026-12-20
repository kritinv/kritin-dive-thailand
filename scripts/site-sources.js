import assert from "node:assert/strict";
import { slug, stem, recordPath } from "../src/sites/site-record.js";
import { region, regions } from "../src/controls/navigation.js";
import { typicalFish } from "../src/controls/conditions.js";
import { specials } from "../src/sites/views.js";
import { routes } from "../src/sites/routes.js";
import { entries } from "../src/sites/entries.js";

export const sitePath = (site) => "sites/" + recordPath(site);
const link = (name, href) => `[${name}](${href})`;
const external = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
const urls = /https?:\/\/[^\s<>)\]"]+/g;
const rows = (text) =>
  text
    .split("\n")
    .filter((l) => l.startsWith("| "))
    .map((l) =>
      l
        .split("|")
        .slice(1, -1)
        .map((v) => v.trim()),
    );
const byId = (text) =>
  new Map(
    rows(text)
      .filter(([id]) => /^\d+$/.test(id))
      .map((row) => [+row[0], row]),
  );
const byName = (a, b) => a.name.localeCompare(b.name, "en");

// Use a written source only for sites declared in the guide table. A reviewed
// film takes precedence if frames are logged for one of these sites later.
export function addGuideCoverage(texts, coverage, sites) {
  for (const file of ["baja.md", "drift.md"]) {
    const notes = texts.get("docs/" + file);
    if (!notes) continue;
    for (const [id, [, name, source, summary]] of byId(notes)) {
      const site = sites.find((s) => s.index === id);
      assert(
        site?.name === name &&
          (file === "baja.md"
            ? region(site) === "Baja California Sur"
            : site.drift),
        "Check the site ID for " + name,
      );
      const [guide] = linksFrom(source);
      assert(
        guide && summary && notes.includes("## " + id + " · " + name + "\n"),
        "Missing guide, summary or site notes for " + name,
      );
      if (!coverage.has(id))
        coverage.set(id, {
          ...guide,
          kind: "guide",
          summary,
          location: file + "#" + id + "--" + slug(name),
        });
    }
  }
}

function timedLinks({ times, url }) {
  return times.replace(/(\d+):(\d\d)/g, (time, m, s) => {
    assert(+s < 60, "Invalid sample time " + time);
    const at = new URL(url);
    at.searchParams.set("t", String(60 * m + Number(s)) + "s");
    return link(time, at.href);
  });
}

// Only the comment block immediately above a site belongs to that site.
// Losin's shared geometry and the two dedicated models have separate citations.
function siteDefinitions(texts) {
  const definitions = new Map();
  for (const name of [
    "sites",
    "gulf",
    "andaman",
    "outer-gulf",
    "chumphon",
    "samae-san",
    "baja",
    "drift",
  ]) {
    const file = "src/sites/" + name + ".js";
    const source = texts.get(file);
    const lines = source.split("\n");
    const dataFile = (type) => {
      const header = lines.findIndex(
        (s) => s.startsWith("export const ") && s.endsWith(type + " = {"),
      );
      return header < 0
        ? "../../../src/sites/" + type.toLowerCase() + ".js"
        : "../../../" + file + "#L" + (header + 1);
    };
    const entryFile = dataFile("Entries");
    const routeFile = dataFile("Routes");
    for (const [i, line] of lines.entries()) {
      const id = line.match(/^\s+index: (\d+),/);
      if (!id) continue;
      const comments = [];
      let j = i - 1;
      if (lines[j].trim() === "{") j--;
      while (lines[j]?.trim().startsWith("//")) comments.unshift(lines[j--]);
      if ([38, 39].includes(+id[1]))
        comments.push(source.split("function losin(")[0]);
      if (+id[1] === 10) comments.push(texts.get("src/sites/wrecks/chang.js"));
      if (+id[1] === 21) comments.push(texts.get("src/sites/landmarks.js"));
      definitions.set(+id[1], {
        location: "../../../" + file + "#L" + (i + 1),
        entryFile,
        routeFile,
        guides: comments.join("\n").match(urls) ?? [],
      });
    }
  }
  return definitions;
}

// The reference tables have IDs. Supplemental paragraphs predate that convention.
// Match them by citation and fail if the matching text disappears during an edit.
function supplementalNotes(texts, sites) {
  const refs = new Map(),
    observations = new Map();
  function add(ids, content, target = refs) {
    for (const id of ids) {
      if (!target.has(id)) target.set(id, []);
      target.get(id).push(content);
    }
  }
  function select(ids, doc, pattern) {
    const text = texts
      .get("docs/" + doc + ".md")
      .split("\n")
      .filter((line) => pattern.test(line))
      .join("\n\n");
    assert(
      text.includes("https://"),
      "Review the links for " + ids + " in " + doc,
    );
    if (!doc.startsWith("references-")) return add(ids, text);
    if (text.startsWith("|")) {
      const [[film, times, note]] = rows(text);
      add(ids, film + " · " + times + "\n\n" + note, observations);
    } else
      add(ids, text.replace(/^- |^\*\*\d+ · [^*]+\*\* /, ""), observations);
  }
  const gulf = "references-gulf",
    andaman = "references-andaman",
    outer = "references-outer-gulf";
  select([6], gulf, /b4AheH2ykeo/);
  add(
    [6],
    linksFrom(texts.get("docs/credits.md")).find(
      (ref) => ref.label === "Chumphon Pinnacle",
    ).md,
  );
  select([9], gulf, /^\| \[King Cruiser/);
  select(
    [10],
    gulf,
    /^The same \[Thai Scuba film|^A separate \[underwater photograph/,
  );
  select([11], gulf, /^\| \[HTMS Sattakut/);
  select([11], gulf, /^\[PADI’s Sattakut/);
  for (const id of [27, 28, 29])
    select([id], andaman, new RegExp("^\\*\\*" + id + " ·"));
  select([29], andaman, /^The same guide|^The \[Koh Rok film/);
  select([29], "fish", /Koh Rok guide/);
  for (const [id, photo, description] of rows(
    texts.get("docs/" + outer + ".md"),
  ).filter((row) => row.length === 3 && /^\d+$/.test(row[0])))
    add([+id], photo + " · " + description, observations);
  select([30], outer, /^- \[Shark Fin Rock/);
  select([31, 40], outer, /^- \[Hardeep and Koh Chan/);
  select([34], outer, /^- \[Hin Luk Bat/);
  select([35], outer, /^- \[Hin Raab South/);
  select([38, 39], outer, /^At Losin,/);
  select([40], outer, /^The \[Thai Scuba gallery|^\[Seafari’s Hardeep/);
  // Keep regional habitat accounts with the sites they describe. Shape
  // references for widely used models come from the reef inventory below.
  select([0, 4, 5], "reef", /^The \[FFESSM DORIS identification guide\]/);
  select([0], "reef", /^A \[Richelieu photo report\]/);
  select([4, 5], "reef", /^\[Local observations at the two pinnacles\]/);
  select([38, 39], "reef", /^The \[Losin transect study\]/);
  select([0, 8], "reef", /^- \*\*Richelieu Rock and Shark Point\./);
  select([4, 5], "reef", /^- \*\*Hin Daeng and Hin Muang\./);
  select([6, 13], "reef", /^- \*\*Chumphon Pinnacle and White Rock\./);
  select([23], "reef", /^- \*\*Koh Dok Mai\./);
  select([43], "reef", /^- \*\*Koh Rong Nang\./);
  select([27], "reef", /^- \*\*Racha Noi South Tip\./);
  select([31], "reef", /^- \*\*Koh Chan South Point\./);
  select([32], "reef", /^- \*\*Hin Phloeng\./);
  select([35], "reef", /^- \*\*Hin Raab South\./);
  select([38, 39], "reef", /^\[Losin footage\]/);
  select([40], "reef", /^The \[wreck references\]/);
  select([24], "reef", /^Christmas Point uses/);
  select([25], "reef", /^At East of Eden,/);
  select([7], "reef", /^The cup colonies at Sail Rock/);
  select([23], "reef", /^The cups at Koh Dok Mai/);
  select([28], "reef", /^At Koh Haa Lagoon,/);
  select([41, 42], "reef", /^\[Thailand's guide to Ran Ped/);
  add([40], texts.get("docs/hardeep.md"));
  // Keep shared footage explicitly separate from site-specific evidence.
  const clips = new Map();
  for (const [match, label] of texts
    .get("docs/" + andaman + ".md")
    .split("## Additional regional footage")[1]
    .split("\n## ")[0]
    .matchAll(external)) {
    const group = label.includes("Bida")
      ? [20, 21]
      : label.includes("King Cruiser")
        ? [8, 9, 22]
        : /^(large fish film|ray film|Similan montage)$/.test(label)
          ? [3, 24, 25, 26]
          : null;
    assert(group, "Assign supplementary film to sites: " + label);
    for (const id of group) clips.set(id, [...(clips.get(id) ?? []), match]);
  }
  // New notes use "## <site ID> · <title>" or a comma-separated list
  // for a regional reference shared by several scenes.
  const sections = new Map();
  for (const [file, title] of [
    ["references-schools", "Schooling fish observations"],
    ["site-review", "Map and evidence review"],
    ["granite", "Granite and reef floor"],
    ["wrecks", "Wreck details"],
    ["new-fish", "Fish and habitat evidence"],
    ["reef-fish", "Regional reef fishes"],
    ["shrimp", "Shrimp observations"],
    ["encounters", "Seasonal wildlife"],
    ["jellyfish", "Jellyfish observations"],
    ["tuna", "Tuna and large visitors"],
    ["losin-review", "Losin survey and modeled relief"],
    ["chumphon", "Reef and passage notes"],
    ["gulf-audit", "Gulf site audit"],
    ["samae-san", "Island and wreck notes"],
    ["sattakut", "Wildlife notes"],
    ["geography", "Location notes"],
    ["coast", "Coast and surface landmarks"],
    ["baja", "Baja California Sur notes"],
    ["drift", "Drift dive notes"],
  ]) {
    const source = texts.get("docs/" + file + ".md");
    if (!source) continue;
    for (const section of source.split(/^## /m).slice(1)) {
      const heading = section.split("\n")[0];
      const match = heading.match(/^(\d+(?:, \d+)*) · /);
      if (!match) continue;
      const ids = match[1].split(", ").map(Number);
      const anchor = heading
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, "")
        .replaceAll(" ", "-");
      for (const id of ids) {
        sections.set(id, [
          ...(sections.get(id) ?? []),
          link(title, "../../" + file + ".md#" + anchor),
        ]);
      }
      // A regional guide may discuss several different islands. Link the
      // section with its caveats instead of crediting every link to each.
      if (ids.length === 1) add(ids, section);
    }
  }
  // The Andaman audit groups sites in two regional tables. Only include
  // citations from the row for this site, even if a guide covers the region.
  const audited = new Set();
  for (const section of texts
    .get("docs/andaman-audit.md")
    .split(/^## /m)
    .slice(1)) {
    const area = section.split("\n")[0];
    for (const [label, evidence, gap] of rows(section)) {
      const match = label.match(/^(\d+) · (.+)$/);
      if (!match) continue;
      const id = Number(match[1]);
      const site = sites.find((s) => s.index === id);
      assert.equal(site?.name, match[2], "Check Andaman audit row " + label);
      assert.equal(region(site), area, "Check audit region for " + label);
      assert(!audited.has(id), "Duplicate Andaman audit row " + label);
      audited.add(id);
      add([id], evidence + " " + gap);
      add(
        [id],
        link("Andaman site audit", "../../andaman-audit.md#" + slug(area)),
        sections,
      );
    }
  }
  for (const site of sites) {
    if (region(site).endsWith("Andaman"))
      assert(audited.has(site.index), "Missing Andaman audit for " + site.name);
  }
  return { refs, clips, sections, observations };
}

// Restrict identification links to labels actually present in this site column.
// The broader eligibility table in fish.md includes fish that may never spawn.
function wildlife(texts, area, site) {
  const inventory = texts.get("docs/wildlife.md");
  const section =
    inventory.split("\n## " + area + "\n")[1]?.split("\n## ")[0] ?? "";
  const table = rows(
    section
      .trim()
      .split("\n\n")
      .find(
        (block) =>
          block.startsWith("| Model or measurement") &&
          block.includes("| " + site.index + " · "),
      ) ?? "",
  );
  const col = table[0]?.findIndex((x) => x.startsWith(site.index + " · "));
  assert(col > 0, "Refresh the wildlife inventory for " + site.name);
  const names = new Set(
    table.filter((row) => row[col] !== "—").map(([label]) => label),
  );
  const fish = [...rows(texts.get("docs/fish.md")), ...rows(inventory)].filter(
    ([name, ref]) => names.has(name) && ref?.includes("](http"),
  );
  const forms = rows(texts.get("docs/reef.md")).filter(
    ([, name, details]) => names.has(name) && details?.includes("](http"),
  );
  return { fish, forms };
}

function linksFrom(text) {
  return [...text.matchAll(external)].map(([md, label, url]) => ({
    md,
    label,
    url,
  }));
}

function regionalSources(texts, area) {
  if (area === "Central Atolls" || area === "North Komodo") {
    const ids = area === "Central Atolls" ? [48, 49, 52] : [50, 51];
    const records = byId(texts.get("docs/drift.md"));
    return ids.map((id) => records.get(id)[2]);
  }
  if (area === "Baja California Sur")
    return linksFrom(texts.get("docs/baja.md").split(/^## /m)[0]).map(
      ({ md }) => md,
    );
  const reports = [
    "fish",
    "wildlife",
    "reef",
    "credits",
    "references-outer-gulf",
    "new-fish",
    "chumphon",
    "samae-san",
  ].flatMap((name) => linksFrom(texts.get("docs/" + name + ".md")));
  const selected = [/REEF’s regional/, /Thai Scuba photo archive/];
  if (area.endsWith("Andaman"))
    selected.push(/Satapoomin/, /Andaman damselfish/);
  if (area === "North Andaman") selected.push(/Similan park list/);
  if (area === "South Andaman") selected.push(/Mu Ko Lanta trip report/);
  if (area === "Samae San")
    selected.push(
      /Samaesarn Island survey|Thai Ocean Academy|Pattaya Dive Centre|Royal Thai Navy placement/,
    );
  if (area === "Chumphon")
    selected.push(
      /regional tourism guide, page 38|^FreedomDIVE$|^MCOT footage/,
    );
  if (area === "Losin") selected.push(/Losin field measurements/);
  if (area === "Koh Chang")
    selected.push(
      /Thai Scuba’s HTMS Chang gallery|Hin Luk Bat · Thai Scuba|Hin Raab South · Chang Diving/,
    );
  if (["Koh Tao", "Chumphon"].includes(area))
    selected.push(
      /Koh Tao reef checklist|Koh Tao inventory|Koh Tao sighting|Koh Tao marine-life/,
    );
  const seen = new Set();
  return reports
    .filter(({ label }) => selected.some((pattern) => pattern.test(label)))
    .filter(({ url }) => !seen.has(url) && seen.add(url))
    .map(({ md }) => md);
}

function sourceLinks(site, sources) {
  return sources
    .map((url) => {
      const source = new URL(url);
      assert.equal(
        source.protocol,
        "https:",
        "Expected an HTTPS source for " + site.name,
      );
      return link(source.hostname.replace(/^www\./, ""), url);
    })
    .join(" · ");
}

function descent(site, entryFile) {
  const entry = entries[site.index];
  assert(
    entry?.note &&
      entry.sources?.length &&
      typeof entry.line === "boolean" &&
      ["reported", "inferred"].includes(entry.basis),
    "Missing entry data for " + site.name,
  );
  assert(
    entry.point === null ||
      (Number.isInteger(entry.point) && site.points[entry.point]),
    "Invalid entry landmark for " + site.name,
  );
  const basis =
    entry.basis === "reported" ? "Reported approach" : "Inferred game approach";
  const landmark =
    entry.point === null
      ? "No specific landmark is established for this entry."
      : "The closest game landmark is **" + site.points[entry.point][0] + "**.";
  const evidence =
    site.index === 11
      ? "The register includes off-wreck concrete bases and an older hull line. The game uses SAT3 and PTT3 on sand. Their relative offsets assume the wreck reference lies amidships. See [mooring notes](../../sattakut.md#11--htms-sattakut)."
      : site.index === 40
        ? "The Fine Arts Department notice of September 2024, §6(3), rules out tying buoy ropes to the wreck. Both line bases are placed on sand. Their precise offsets are inferred."
        : entry.basis === "inferred" && entry.line
          ? "Historical records show moorings in this area. Their locations and present condition remain unconfirmed."
          : entry.basis === "inferred"
            ? "The references describe the setting. They do not establish a reliable fixed entry."
            : "The selected position is approximate. Actual entries vary with conditions.";
  return [
    "## Boat and descent",
    "",
    "**" + basis + ".** " + entry.note,
    "",
    landmark + " " + evidence,
    "",
    link("Entry data", entryFile) + " · " + sourceLinks(site, entry.sources),
    "",
  ];
}

function chartRoute(site, routeFile) {
  const route = routes[site.index];
  assert(
    route?.note && route.basis && route.sources?.length,
    "Missing route for " + site.name,
  );
  assert.equal(
    site.points.length,
    5,
    "Expected five landmarks for " + site.name,
  );
  assert.deepEqual(
    route.order.toSorted((a, b) => a - b),
    [0, 1, 2, 3, 4],
    "Each landmark must appear once in " + site.name,
  );
  return [
    "## Chart route",
    "",
    route.note,
    "",
    ...route.order.map((index, i) => {
      const [label, , depth] = site.points[index];
      return `${i + 1}. ${label} · ${depth} m`;
    }),
    "",
    route.basis +
      " The depths are game values. Never use this route for dive planning.",
    "",
    link("Route data", routeFile) + " · " + sourceLinks(site, route.sources),
    "",
  ];
}

function primaryEvidence(site, record, scope) {
  if (record.kind === "guide")
    return {
      precision: "Site guide",
      source: record.md,
      lines: [
        "## Published description",
        "",
        record.md + " · " + link("Site notes", "../../" + record.location),
        "",
        record.summary,
        "",
        "This record draws on written sources. No film frames have been reviewed for this site.",
      ],
    };
  const outer = record.location === "references-outer-gulf.md";
  const precision = scope[site.index] ?? "Named site";
  const note = outer ? record.cells[4] : record.cells.slice(3).join(" ");
  assert(
    record.cells.length === 5 && note && record.times.match(/\d+:\d\d/),
    "Incomplete film record for " + site.name,
  );
  const filmLabel = linksFrom(record.cells[1])[0].label.split(" · ")[0];
  assert(
    site.name.startsWith(filmLabel) || filmLabel.startsWith(site.name),
    "Mismatched film for " + site.name,
  );
  const source = timedLinks(record);
  return {
    precision,
    source,
    lines: [
      "## Observed on film",
      "",
      `${record.cells[1]} · ${source} · [Frame notes](../../${record.location})`,
      "",
      "**" + precision + ".** " + (outer ? record.cells[2] + " " : "") + note,
    ],
  };
}

export function siteSources({ sites, texts, scope, coverage }) {
  const pages = new Map();
  assert.equal(
    Object.keys(entries).length,
    sites.length,
    "Expected one entry per site",
  );
  assert.equal(
    Object.keys(routes).length,
    sites.length,
    "Expected one chart route per site",
  );
  const visibility = byId(texts.get("docs/visibility.md")),
    density = byId(texts.get("docs/fish-density.md")),
    counts = byId(texts.get("docs/wildlife.md"));
  const definitions = siteDefinitions(texts);
  const { refs, clips, sections, observations } = supplementalNotes(
    texts,
    sites,
  );
  const queue = rows(texts.get("docs/review-queue.md"));
  const home = [
    "# Dive site sources",
    "",
    "Each page connects a game scene to frame observations, guide ranges, model references and open questions. The regions follow the [game menu](../../src/controls/navigation.js). IDs stay the same when you switch regions.",
    "",
    "[Link register](../sources.md) · [Review queue](../review-queue.md) · [Wildlife inventory](../wildlife.md) · [Coast](../coast.md) · [Asset credits](../credits.md)" +
      (texts.has("docs/geography.md") ? " · [Geography](../geography.md)" : ""),
    "",
    "| Region | Scenes | Site records |",
    "| --- | ---: | --- |",
  ];
  for (const area of regions) {
    const group = sites.filter((s) => region(s) === area).sort(byName);
    assert(group.length, "Empty region " + area);
    const directory = slug(area) + "/README.md";
    home.push(
      `| ${link(area, directory)} | ${group.length} | ${group.map((s) => link(s.name, recordPath(s))).join(" · ")} |`,
    );
    const guidesUsed = group.some(
      (s) => coverage.get(s.index)?.kind === "guide",
    );
    const regional = [
      "# " + area,
      "",
      "[All regions](../README.md) · [Source register](../../sources.md) · [Regional wildlife](../../wildlife.md#" +
        slug(area) +
        ")",
      "",
      guidesUsed
        ? "Select a site to compare its model with the published descriptions. The site notes separate local observations from regional wildlife records."
        : "Select a site to compare its game settings with the observations behind it. The scope column describes how precisely the main film identifies the location.",
      "",
      `| ID | Site | ${guidesUsed ? "Primary source" : "Main film"} | Scope | Game visibility | Guide range |`,
      "| --- | --- | --- | --- | ---: | ---: |",
    ];
    for (const site of group) {
      const id = site.index;
      const record = coverage.get(id);
      const [, visibilitySite, preset, range, guide] = visibility.get(id) ?? [];
      const [, fishSite, typical, rationale] = density.get(id) ?? [];
      assert.equal(fishSite, site.name, "Check fish notes for " + site.name);
      assert.equal(
        typical,
        typicalFish[id] + "%",
        "Check density for " + site.name,
      );
      assert(rationale, "Missing school-size evidence for " + site.name);
      assert.equal(
        visibilitySite,
        site.name,
        "Mismatched visibility record for " + site.name,
      );
      assert(counts.has(id), "Refresh the inventory for " + site.name);
      const [, preview, highlight, swimmers, macro, reef, leader, form] =
        counts.get(id);
      assert.equal(
        highlight,
        specials[id][0],
        "Refresh the inventory for " + site.name,
      );
      assert(
        preview.startsWith("[" + site.name + "]("),
        "Mismatched wildlife record for " + site.name,
      );
      const { location, guides, entryFile, routeFile } = definitions.get(id);
      assert(
        record && linksFrom(guide).length,
        "Missing sources for " + site.name,
      );
      const { precision, source, lines } = primaryEvidence(site, record, scope);
      regional.push(
        `| ${id} | ${link(site.name, stem(site) + ".md")} | ${source} | ${precision} | ${preset} m | ${link(range + " m", linksFrom(guide)[0].url)} |`,
      );
      const page = [
        "# " + site.name,
        "",
        `[${area}](README.md) · [All regions](../README.md) · [Source register](../../sources.md) · [Scene ${id}](${location})`,
        "",
        ...lines,
      ];
      if (clips.has(id))
        page.push(
          "",
          "Other films cover multiple sites. Individual shots remain unassigned.",
          "",
          clips.get(id).join(" · "),
        );
      if (observations.has(id))
        page.push(
          "",
          "### Supporting observations",
          "",
          observations.get(id).join("\n\n"),
        );
      page.push(
        "",
        "## Visibility and site references",
        "",
        range === "Estimated"
          ? `The [game preset](../../visibility.md) of **${preset} m** is a visual estimate. Conditions vary.`
          : `The [game preset](../../visibility.md) is **${preset} m**. The ${record.kind === "guide" ? "source reports" : "guide gives"} **${range} m**. Conditions vary.`,
        "",
        guide,
      );
      const notes = [...(sections.get(id) ?? [])];
      if (id === 40) notes.push("[Hull and descent line](../../hardeep.md)");
      if (notes.length) page.push("", notes.join(" · "));
      const seen = new Set(page.join("\n").match(urls) ?? []);
      const additional = [];
      for (const ref of linksFrom((refs.get(id) ?? []).join("\n"))) {
        if (!seen.has(ref.url)) {
          if (/^\d+:\d\d$/.test(ref.label) && additional.length)
            additional[additional.length - 1] += " · " + ref.md;
          else additional.push(ref.md);
        }
        seen.add(ref.url);
      }
      if (additional.length)
        page.push(
          "",
          "Additional references from the site notes",
          "",
          ...additional.map((l) => "- " + l),
        );
      const extra = [...new Set(guides)].filter((g) => !seen.has(g));
      if (extra.length)
        page.push(
          "",
          "The scene code also cites " +
            extra
              .map((g) => link(new URL(g).hostname.replace(/^www\./, ""), g))
              .join(" · ") +
            ".",
        );
      const render = preview.slice(preview.indexOf("](") + 2, -1);
      page.push(
        "",
        ...descent(site, entryFile),
        ...chartRoute(site, routeFile),
        "## In the simulation",
        "",
        `[Game preview](../../${render}) · Use **6** for **${highlight}**. ${site.description}`,
        "",
        `The dive starts in Showcase at 100% fish density. The optional [Typical setting](../../fish-density.md) uses **${typical}** of a very busy day in this scene. ${rationale}`,
        "",
        `In Showcase at 100% density the [inventory](../../wildlife.md#${slug(area)}) counts **${swimmers} swimmers**, **${macro} macro animals** and **${reef} reef placements** across the scene. The most common swimmer is ${leader.toLowerCase()} and the leading reef category is ${form.toLowerCase()}. These are generated totals. [Seasonal encounters](../../encounters.md) vary by dive. ${record.kind === "guide" ? "Guide descriptions" : "Footage"} cannot establish local abundance, precise geometry or a typical day's visibility.`,
      );
      if (area !== "Baja California Sur" && !site.drift)
        page.push(
          "",
          "See the [profile register](../../wildlife.md#profile-register) for fish and coral placements at site " +
            site.index +
            ". Regional records cover [wrasses, parrotfish and groupers](../../labrids.md), [disc-shaped fishes](../../disc-fish.md), [schooling fishes](../../reef-schools.md), [barracudas](../../barracudas.md), [regional fish](../../regional-fishes.md), [hard corals](../../thai-corals.md) and [coral growth](../../reef.md#thai-coral-profiles).",
        );
      const { fish, forms } = wildlife(texts, area, site);
      if (
        area !== "Baja California Sur" &&
        !site.drift &&
        (fish.length || forms.length)
      )
        page.push(
          "",
          "### Visual references",
          "",
          "The [fish](../../fish.md) and [reef](../../reef.md#how-the-reefs-differ) notes explain the modeled markings, shapes and local colours. These visual references cover animal labels and reef categories used here. They cannot confirm a local sighting.",
          "",
          ...fish.map(([name, ref]) => "- " + name + " · " + ref),
          ...forms.map(
            ([, name, details]) =>
              "- " +
              name +
              " · " +
              linksFrom(details)
                .map(({ md }) => md)
                .join(" · "),
          ),
        );
      const pending = queue.filter(([subject]) =>
        subject
          .split(",")[0]
          .split(" and ")
          .some((s) => site.name.startsWith(s)),
      );
      if (pending.length)
        page.push(
          "",
          "## Pending checks",
          "",
          ...pending.map(
            ([, source, reason]) => "- " + source + " · " + reason,
          ),
        );
      page.push(
        "",
        "[Regional studies](README.md#regional-references) · [Open questions](../../review-queue.md) · [How to update this record](../README.md#updating-the-records)",
        "",
      );
      pages.set(sitePath(site), page.join("\n"));
    }
    regional.push(
      "",
      "## Regional references",
      "",
      "Regional studies and identification guides inform the model selection. Their coverage may extend beyond this area. See the individual scene pages for evidence tied to a particular location.",
      "",
      ...regionalSources(texts, area).map((r) => "- " + r),
      "",
    );
    pages.set("sites/" + directory, regional.join("\n"));
  }
  home.push(
    "",
    "## Reading the evidence",
    "",
    "[Baja California Sur](../baja.md) and the [Maldives and Indonesia](../drift.md) use published descriptions and surveys. Regional species records support possible visitors, without establishing a sighting on the route. Written guides carry no film timestamps.",
    "",
    "Each timestamp opens the sampled moment in the original film. A named site still leaves the camera position uncertain. Island chapters, regional footage and mixed-site films offer weaker evidence. The Losin sectors share reef footage. Ran Ped and Ran Gai share a film with undetermined shot locations. The Twin Ships footage shows the sinking from the surface. Video colour depends on camera processing and light.",
    "",
    "Guide ranges can describe an entire island group. The simulation chooses a starting visibility in metres, which players can adjust independently of fish density. Game counts describe all generated placements at full density, including animals outside the camera view. These reconstructions are unsuitable for dive planning.",
    "",
    "## Updating the records",
    "",
    "For a Baja or drift map, add the primary guide and summary to the [Baja](../baja.md) or [drift](../drift.md) table, then document the evidence and limits under a heading such as `## 45 · Los Islotes`. A reviewed film takes precedence when sampled frames are added to the reference tables.",
    "",
    "Edit the source notes in [docs](../), the [scene definitions](../../src/sites/) or both. The [Gulf audit](../gulf-audit.md) and other site notes use headings like `## 11 · HTMS Sattakut` with the matching game ID. The [Andaman audit](../andaman-audit.md) uses one row per site in its regional table. Keep unverified leads in the [review queue](../review-queue.md).",
    "",
    "Run `npm run inventory` after changing wildlife, then `npm run sources`. Commit the generated records together with their inputs. Run `npm run check:sources` to check the records against the notes offline. The check cannot test whether a publisher still offers a video.",
    "",
  );
  pages.set("sites/README.md", home.join("\n"));
  assert.equal(
    pages.size,
    sites.length + regions.length + 1,
    "Every game site and region needs a unique source record",
  );
  return pages;
}
