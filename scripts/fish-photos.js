// Run node scripts/fish-photos.js from the game root with Node 22+.
// Add --categories for a slower second search when an article lacks a
// usable portrait. There are no Wikimedia calls in the build.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { siteRosters } from "../src/sites/site-inventory.js";
import { canonical, fishAliases } from "../src/marine/fish-names.js";
import { scientific } from "../src/ui/inspection.js";
import { photoExamples } from "../src/ui/photo-examples.js";
import { photoFallbacks } from "../src/ui/photo-fallbacks.js";
import { readPhoto } from "../src/ui/wildlife-photo.js";
import { fishPhotos } from "../src/ui/fish-photos.js";

const images = "assets/fish-photos";
const metadataOnly = process.argv.includes("--metadata-only");
const tmp = join(tmpdir(), "kritin-dive-fish");
const target = "src/ui/fish-photos.js";
for (const path of [tmp, images]) mkdirSync(path, { recursive: true });
const names = new Map();
for (const [list, macro, reef] of Object.values(siteRosters)) {
  for (const name of [...list, ...macro, ...reef]) {
    if (photoExamples[name] && !list.includes(name)) continue;
    const key = scientific(name) || name;
    if (!names.has(key)) names.set(key, { name, key, count: 0 });
    names.get(key).count++;
  }
}
for (const [index, file] of ["thailand", "thai-scuba"].entries()) {
  const path = "src/marine/" + file + ".json";
  if (!existsSync(path)) continue;
  for (const { scientificName: key } of JSON.parse(readFileSync(path))) {
    if (!key || !/^[A-Z][a-z]+ [a-z]+$/.test(key)) continue;
    if (!names.has(key)) names.set(key, { name: key, key, count: 0 });
    names.get(key).priority ??= 2 - index;
  }
}
const articles = {
  "Banded coral shrimp": "Stenopus hispidus",
  "Blue sea star": "Linckia laevigata",
  "Harlequin shrimp": "Hymenocera picta",
  "Tiled sea star": "Fromia monilis",
  "Durban dancing shrimp": "Rhynchocinetes durbanensis",
  "Skunk cleaner shrimp": "Lysmata amboinensis",
  "Maxima clam": "Tridacna maxima",
  "Munk's pygmy devil ray": "Mobula munkiana",
  "White-eyed moray": "Gymnothorax thyrsoideus",
  "Devil firefish": "Pterois miles",
  "Giant moray": "Gymnothorax javanicus",
  "Red lionfish": "Pterois volitans",
  "Hawksbill turtle": "Eretmochelys imbricata",
  "Green sea turtle": "Chelonia mydas",
  "Banded sea krait": "Laticauda colubrina",
  "Blacktip reef shark": "Carcharhinus melanopterus",
  "Bluespotted ribbontail ray": "Taeniura lymma",
  "White-spotted jellyfish": "Phyllorhiza punctata",
  "California sea lion": "Zalophus californianus",
  "Humpback whale": "Megaptera novaeangliae",
};
const identityOf = (key) => canonical(articles[key] || key);
// Additional historical names in Commons file records. Only unambiguous
// synonyms from FishBase 26.06 (status = synonym, unique accepted taxon).
const commonsNames = {
  "Cromileptes altivelis": "Chromileptes altivelis",
  "Cichlasoma trimaculatum": "Amphilophus trimaculatus",
  "Premnas biaculeatus": "Amphiprion biaculeatus",
  "Puntius lateristriga": "Striuntius lateristriga",
  "Rasbora dorsiocellata": "Brevibora dorsiocellata",
  "Apogon doederleini": "Ostorhinchus doederleini",
  "Parambassis pulcinella": "Chanda pulcinella",
  "Puntius tetrazona": "Puntigrus tetrazona",
  "Chromis atrilobata": "Azurina atrilobata",
  "Puntius semifasciolatus": "Barbodes semifasciolatus",
  "Puntius rhomboocellatus": "Desmopuntius rhomboocellatus",
  "Epalzeorhynchos kalopterus": "Epalzeorhynchos kalopterum",
  "Botia splendida": "Yasuhikotakia splendida",
};
const aliases = new Map();
for (const [alias, accepted] of Object.entries({
  ...fishAliases,
  ...commonsNames,
})) {
  if (!aliases.has(accepted)) aliases.set(accepted, []);
  // The Thai source used “lineatus” for the lined butterflyfish. A
  // Commons file under that name need not depict the same species.
  if (alias !== "Chaetodon lineatus") aliases.get(accepted).push(alias);
}
const variants = (key) => [
  identityOf(key),
  ...(aliases.get(identityOf(key)) || []),
];
// Manually reviewed file exclusions. Use properly credited alternatives
// for images whose labels or authorship could mislead a player.
const excluded = new Set([
  "Carcharhinus albimarginatus-shark.jpg",
  "Istiophorus platypterus 101956558.jpg",
  "13-08-06-abu-dhabi-marina-mall-64.jpg",
  "Blacktip trevally Oman 2.jpg",
  "Eurypegasus draconis SI.jpg",
  "An underwater shot of a reef.jpg",
  "Hawkfish.jpg",
  "Turbinaria Patula.JPG",
  "Scleractinian corals (10.3897-zookeys.517.9308) Figure 5.jpg",
  "Cyphastrea microphthalma (10.3897-zookeys.662.11454) Figure 3.jpg",
  "Blacktip Trevally Caranx heberi 01.jpg",
  "Blacktip Trevally Caranx heberi 02.jpg",
  "Blacktip Trevally Caranx heberi 03.jpg",
  "Madrepora carduus (YPM IZ 001999.CNB) 001.jpeg",
  "Acropora florida.jpg",
  "BoyWithScomberomorus commerson.jpg",
  "Parupeneus macronemus 232661443.jpg",
  "The fishes of Samoa (Plate XLIII) (5998997552).jpg",
  "Neue Wirbelthiere zu der Fauna von Abyssinien gehörig (Taf. 24 Fig.1-3) (6961578951).jpg",
]);
const filename = (key) =>
  key.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".jpg";
const userAgent =
  "KritinDive/1.0 (https://github.com/kritinv/kritin-dive-thailand; species thumbnail builder)";
const filePath = (name) => join(tmp, name + ".json");
const read = (name) =>
  existsSync(filePath(name)) ? JSON.parse(readFileSync(filePath(name))) : {};
const pages = read("pageimages"),
  commons = read("imageinfo"),
  choices = read("categories");
const normalize = (title) => title.replaceAll("_", " ").trim();
function shareCredits() {
  // Source indexes and game files can use different accepted combinations
  // for one animal. Use one asset, and keep lookups valid by either label.
  const byTitle = new Map();
  for (const key of names.keys()) {
    const photo = fishPhotos[key];
    if (!photo) continue;
    if (!byTitle.has(photo.title)) byTitle.set(photo.title, photo);
    fishPhotos[key] = byTitle.get(photo.title);
    fishPhotos[identityOf(key)] ??= fishPhotos[key];
  }
  for (const key of names.keys()) {
    const photo = fishPhotos[identityOf(key)];
    if (photo && !fishPhotos[key]) fishPhotos[key] = photo;
  }
}
const save = () => {
  shareCredits();
  const lines = Object.entries(fishPhotos)
    .sort(([a], [b]) => a.localeCompare(b, "en"))
    .map(
      ([key, value]) =>
        "  " + JSON.stringify(key) + ": " + JSON.stringify(value) + ",",
    );
  writeFileSync(
    target,
    "// Generated by scripts/fish-photos.js. Commons thumbnails, unchanged.\nexport const fishPhotos = {\n" +
      lines.join("\n") +
      "\n};\n",
  );
};
let retryAt = 0;
async function request(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    await wait(Math.max(0, retryAt - Date.now()));
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": userAgent },
        signal: AbortSignal.timeout(19000),
      });
      if (response.ok) return response;
      if (response.status === 404 || response.status === 400) return null;
      const retry = response.headers.get("retry-after");
      const seconds =
        Number(retry) || (Date.parse(retry) - Date.now()) / 1000 || 0;
      console.warn(
        "HTTP",
        response.status,
        new URL(url).hostname,
        "retry in",
        Math.max(seconds, 2 ** attempt),
        "s",
      );
      retryAt = Date.now() + 1000 * Math.max(seconds, 2 ** attempt);
    } catch (error) {
      console.warn(error.message, error.cause?.message);
      await wait(1000 * 2 ** attempt);
    }
  }
  return null;
}
// Serial batches, explicit attribution checks, and cached metadata let a
// partially completed catalogue resume without repeating hundreds of calls.
async function query(host, params) {
  const q = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    maxlag: "5",
    ...params,
  });
  const start = Date.now();
  const r = await request("https://" + host + "/w/api.php?" + q);
  if (!r) throw Error("Wikimedia did not return a response");
  const data = await r.json();
  if (!data.query) throw Error(JSON.stringify(data.error));
  const elapsed = Date.now() - start;
  await wait(elapsed > 1000 ? 5000 : Math.max(0, 250 - elapsed));
  if (data.query.categorymembers) return data.query.categorymembers;
  const map = new Map(data.query.pages.map((p) => [p.title, p]));
  const aliases = new Map(
    [...(data.query.normalized || []), ...(data.query.redirects || [])].map(
      (p) => [p.from, p.to],
    ),
  );
  return (title) => {
    for (let i = 0; i < 5 && aliases.has(title); i++)
      title = aliases.get(title);
    return map.get(title);
  };
}
async function imageInfo(list) {
  const titles = [
    ...new Set(list.filter((t) => t && !Object.hasOwn(commons, t))),
  ];
  for (let i = 0; i < titles.length; i += 35) {
    const batch = titles.slice(i, i + 35);
    const get = await query("commons.wikimedia.org", {
      prop: "imageinfo",
      titles: batch.join("|"),
      iiprop: "url|mime|extmetadata",
      iiurlwidth: "500",
      iiextmetadatafilter:
        "Attribution|Artist|LicenseShortName|LicenseUrl|NonFree|DeletionReason|Categories|ImageDescription",
    });
    for (const title of batch) commons[title] = get(title) || null;
    writeFileSync(filePath("imageinfo"), JSON.stringify(commons));
  }
}
async function metadata(batch) {
  const needed = batch.filter(
    (s) => !Object.hasOwn(pages, s.article) && !photoExamples[s.name],
  );
  if (needed.length) {
    const get = await query("en.wikipedia.org", {
      prop: "pageimages|pageprops",
      ppprop: "disambiguation",
      pilicense: "free",
      piprop: "name",
      pilimit: "max",
      titles: needed.map((s) => s.article).join("|"),
    });
    for (const s of needed) {
      const p = get(s.article);
      pages[s.article] =
        p && !p.missing && p.pageprops?.disambiguation === undefined
          ? p.pageimage || null
          : null;
    }
    writeFileSync(filePath("pageimages"), JSON.stringify(pages));
  }
  for (const s of batch) {
    s.candidates = [
      photoExamples[s.name]?.image,
      photoFallbacks[s.name],
      ...variants(s.key).map((k) => pages[k]),
    ]
      .filter((title) => title && /\.jpe?g$/i.test(title))
      .map((title) => "File:" + normalize(title));
  }
  await imageInfo(batch.flatMap((s) => s.candidates));
  for (const s of batch)
    s.title = s.candidates.find((t) => checkedPhoto(s.key, commons[t]));
}

// Some species articles redirect to a family or use a related fish's
// portrait. Match the binomial to a second record on the Commons side.
function checkedPhoto(key, page) {
  const info = page?.imageinfo?.[0];
  if (info?.mime !== "image/jpeg" || !info.thumburl) return;
  const photo = readPhoto(page);
  if (
    !photo ||
    excluded.has(photo.title) ||
    /^(Halichoeres nigrescens - Bubblefin wrasse|Polynemus paradiseus - Paradise threadfin|Yongeichthys nebulosus - Hairfin goby)/.test(
      photo.title,
    ) ||
    /George Henry Ford|Biodiversity Heritage Library|Cuvier et|Bleeker|FishBase drawing|Unknown author/i.test(
      photo.author,
    )
  )
    return;
  const meta = info.extmetadata;
  const identity = [
    photo.title,
    meta.Categories?.value,
    meta.ImageDescription?.value,
  ]
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .replace(/[-_]/g, " ")
    .toLowerCase();
  if (
    !photoExamples[key] &&
    !variants(key).some((name) =>
      new RegExp("\\b" + name.toLowerCase() + "(?![a-z])").test(identity),
    )
  )
    return;
  if (
    /illustrat|lithograph|engraving|Chromolitho|fish plate|Taxiderm|historical collection|[0-9]th.century book|PD old|five different reef fish families|red fluorescence|fluorescence increases|fish market|supermarket|taxonomic plate|personality rights warning|preserved specimen/i.test(
      identity,
    )
  )
    return;
  return photo;
}

// An article may be missing, illustrated or have no reusable photo.
// In that case query the exact Commons category and check each file again.
async function category(s) {
  if (!/^[A-Z][a-z]+ [a-z]+$/.test(s.article)) return [];
  if (!Object.hasOwn(choices, s.article)) {
    const members = await query("commons.wikimedia.org", {
      list: "categorymembers",
      cmtitle: "Category:" + s.article,
      cmtype: "file",
      cmlimit: "60",
    });
    const rank = (title) =>
      Number(title.includes(s.article)) * 3 +
      Number(/\d{7,}/.test(title)) +
      Number(/reef|underwater|scuba/i.test(title));
    choices[s.article] = members
      .map((p) => p.title)
      .filter(
        (title) =>
          /\.jpe?g$/i.test(title) &&
          !/distribution|drawing|engraving|plate \d+|skull|museum|map\.|illustrat|BHL|Ford \d+|skeleton|stamp|specimen|fossil|taxiderm|Pictorial/i.test(
            title,
          ),
      )
      .sort((a, b) => rank(b) - rank(a));
    writeFileSync(filePath("categories"), JSON.stringify(choices));
  }
  return choices[s.article]
    .filter(
      (title) =>
        !s.candidates.includes(title) &&
        !/distribution|map\b|drawing|engraving|\bplate [IVXL\d]+|skull|museum|illustrat|BHL|Ford \d+|skeleton|stamp|specimen|fossil|taxiderm|Pictorial|\. Atlas\.|Taf\. |[Pp]arasite|supermarket|fish market|IMG 20231010/i.test(
          title,
        ),
    )
    .slice(0, 5);
}

const knownPages = new Map(
  Object.values(commons)
    .filter(Boolean)
    .map((p) => [p.title, p]),
);
for (const [key, data] of Object.entries(fishPhotos)) {
  const page = knownPages.get("File:" + data.title);
  if (
    !existsSync(join(images, data.file)) ||
    (page && !checkedPhoto(key, page))
  )
    delete fishPhotos[key];
}
shareCredits();
const subjects = [...names.values()]
  .filter(({ key }) => !fishPhotos[key])
  .sort((a, b) => (b.priority || 0) - (a.priority || 0) || b.count - a.count);
for (const obj of subjects) obj.article = identityOf(obj.key);

const queue = [];
let done = false;
let downloaded = 0;
async function download() {
  while (!done || queue.length) {
    if (!queue.length) {
      await wait(100);
      continue;
    }
    const { key, title } = queue.shift();
    const photo = checkedPhoto(key, commons[title]);
    if (!photo) continue;
    const { src, ...credit } = photo;
    const res = await request(src);
    if (
      !res ||
      res.headers.get("content-type")?.split(";")[0] !== "image/jpeg"
    ) {
      console.warn("Skipped", key);
      continue;
    }
    const bytes = Buffer.from(await res.arrayBuffer());
    if (
      bytes.length < 1000 ||
      bytes[0] !== 255 ||
      bytes[1] !== 216 ||
      bytes.length > 2_000_000
    )
      continue;
    const file = filename(key);
    writeFileSync(join(images, file), bytes);
    fishPhotos[key] = { file, ...credit };
    if (++downloaded % 15 === 0) {
      save();
      console.log("Local photos", Object.keys(fishPhotos).length);
    }
    await wait(85);
  }
}
console.log("Requested", subjects.length, "of", names.size, "species");
const workers = metadataOnly ? [] : [download(), download()];
try {
  for (let i = 0; i < subjects.length; i += 35) {
    const batch = subjects.slice(i, i + 35);
    await metadata(batch);
    queue.push(...batch.filter((s) => checkedPhoto(s.key, commons[s.title])));
    console.log("Checked", i + batch.length, "entries");
  }
  if (process.argv.includes("--categories")) {
    const missing = subjects.filter(
      (s) => !checkedPhoto(s.key, commons[s.title]),
    );
    for (let i = 0; i < missing.length; i += 12) {
      const batch = missing.slice(i, i + 12);
      for (const s of batch) {
        s.options = await category(s);
        if (!s.options.length) {
          for (const article of variants(s.key).slice(1)) {
            s.options = await category({ ...s, article });
            if (s.options.length) break;
          }
        }
      }
      await imageInfo(batch.flatMap((s) => s.options));
      for (const s of batch) {
        const title = s.options.find((t) => checkedPhoto(s.key, commons[t]));
        if (title) queue.push({ key: s.key, title });
      }
      console.log("Checked categories", i + batch.length, "/", missing.length);
    }
  }
} finally {
  done = true;
  await Promise.all(workers);
  if (!metadataOnly) save();
  console.log("Local photos", Object.keys(fishPhotos).length, "of", names.size);
}
