import { defenseNote } from "../marine/fish/defense.js";
import { canInflate } from "../marine/fish/puffer-inflation.js";
import { fishIndex } from "./fish-index.js";
import { localPhoto, photoRecord } from "./local-photos.js";
import { photoFallbacks } from "./photo-fallbacks.js";
import { photoExamples } from "./photo-examples.js";
import { fieldMarks, fieldNotes, scientific } from "./inspection.js";
import { natureNote } from "./nature-notes.js";
import { likelihood } from "./sightings.js";
import { siteRosters } from "../sites/site-inventory.js";
import { sites } from "../sites/sites.js";
import { recordPath } from "../sites/site-record.js";
import { wildlifePhoto } from "./wildlife-photo.js";

const cache = new Map();
const groups = new Map(
  Object.entries(photoExamples).map(([label, example]) => [
    label,
    example.title,
  ]),
);
const alternate = new Map([
  ["Leopard shark", "Zebra shark"],
  ["White-eyed moray", "Gymnothorax thyrsoideus"],
  ["Tiled sea star", "Fromia monilis"],
  ["Durban dancing shrimp", "Rhynchocinetes durbanensis"],
  ["Pinnate batfish", "Platax pinnatus"],
  ["Juvenile pinnate batfish", "Platax pinnatus"],
  ["Munk's pygmy devil ray", "Mobula munkiana"],
  ["Pink anemonefish", "Amphiprion perideraion"],
  ["Bigeye trevally", "Caranx sexfasciatus"],
  ["Banded coral shrimp", "Stenopus hispidus"],
  ["Blue sea star", "Linckia laevigata"],
  ["Harlequin shrimp", "Hymenocera picta"],
  ["Skunk cleaner shrimp", "Lysmata amboinensis"],
]);
export function referenceName(name, item) {
  if (name === "Leopard shark") return "Zebra shark";
  if (scientific(name)) return scientific(name);
  if (groups.has(name)) return groups.get(name);
  if (alternate.has(name)) return alternate.get(name);
  if (item.reef && !Object.values(siteRosters).some((r) => r[2].includes(name)))
    return groups.get(item.reef) || "Stony coral";
  return name;
}
export async function extract(title, signal) {
  if (cache.has(title)) return cache.get(title);
  const q = new URLSearchParams({
    action: "query",
    prop: "extracts|pageprops|pageimages",
    piprop: "name",
    pilicense: "free",
    exintro: "1",
    explaintext: "1",
    exsentences: "4",
    titles: title,
    redirects: "1",
    format: "json",
    formatversion: "2",
    origin: "*",
  });
  const response = await fetch("https://en.wikipedia.org/w/api.php?" + q, {
    signal,
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) return null;
  const page = (await response.json())?.query?.pages?.[0];
  if (
    !page?.title ||
    page.missing ||
    page.pageprops?.disambiguation !== undefined
  )
    return null;
  const info = {
    title: page.title,
    text: (page.extract || "").trim().replace(/\s+/g, " "),
    image: page.pageimage,
  };
  cache.set(title, info);
  return info;
}
const wiki = (title) =>
  "https://en.wikipedia.org/wiki/" +
  encodeURIComponent(title.replaceAll(" ", "_"));
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}
function link(text, url) {
  const a = el("a", "", text + " ↗");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}
function button(label, fn, cls) {
  const b = el("button", cls, label);
  b.type = "button";
  b.onclick = fn;
  return b;
}
function snapshot(view, click) {
  const shot = el("canvas");
  const w = (shot.width = 880),
    h = (shot.height = 720);
  const scale = Math.min(view.width / w, view.height / h) * 0.78;
  const rect = view.getBoundingClientRect();
  const cx = ((click.x - rect.left) * view.width) / rect.width,
    cy = ((click.y - rect.top) * view.height) / rect.height;
  const left = Math.max(
    0,
    Math.min(view.width - scale * w, cx - (scale * w) / 2),
  );
  const top = Math.max(
    0,
    Math.min(view.height - scale * h, cy - (scale * h) / 2),
  );
  shot
    .getContext("2d")
    .drawImage(view, left, top, w * scale, h * scale, 0, 0, w, h);
  shot.setAttribute("aria-label", "Paused game view");
  return shot;
}
function portrait(box, name, shot, example, signal) {
  const figure = el("figure", "portrait"),
    frame = el("div", "photoFrame"),
    tabs = el("div", "compare");
  const status = el("span", "photoStatus", "Finding a reference photo…");
  status.setAttribute("role", "status");
  const caption = el("figcaption");
  frame.append(status);
  if (shot) frame.append(shot);
  figure.append(frame, caption);
  box.append(figure);
  function failed() {
    if (!signal.aborted) {
      if (shot) {
        status.textContent = "Your dive";
        caption.textContent = "Reference photo unavailable";
      } else {
        box.classList.add("textOnly");
        figure.hidden = true;
      }
    }
  }
  return {
    failed,
    load(photo, title) {
      if (!photo || signal.aborted) return failed();
      const img = el("img");
      img.referrerPolicy = "no-referrer";
      img.alt = example
        ? "Group example · " + title
        : name + " · reference photograph";
      img.onerror = failed;
      img.onload = () => {
        if (signal.aborted) return;
        const source = link(photo.author, photo.source);
        source.title = photo.title;
        const credit = link(photo.license, photo.licenseUrl);
        const label = example ? "Group example" : "Reference";
        const reference = button(label, () => compare(true));
        const dive = button("Your dive", () => compare(false));
        function compare(show) {
          if (shot) shot.hidden = show;
          img.hidden = !show;
          reference.setAttribute("aria-pressed", String(show));
          dive.setAttribute("aria-pressed", String(!show));
          if (show)
            caption.replaceChildren(
              /specimen/i.test(photo.title) ? "Specimen · " : "",
              source,
              " · ",
              credit,
            );
          else caption.textContent = "Kritin Dive · Paused game view";
        }
        if (shot) {
          status.remove();
          tabs.append(reference, dive);
          frame.append(tabs);
        } else
          status.textContent = example
            ? "Group example · " + title
            : "Reference photo";
        frame.append(img);
        compare(true);
      };
      signal.addEventListener(
        "abort",
        () => {
          img.onload = img.onerror = null;
          img.removeAttribute("src");
        },
        { once: true },
      );
      img.src = photo.src;
    },
  };
}
let live;
export function closeSpecies() {
  live?.abort();
  live = null;
}
export function speciesCard(
  box,
  { item, location, click, view, resume, back, jump, showLog },
) {
  closeSpecies();
  const controller = (live = new AbortController()),
    { signal } = controller;
  const [name, second, details] = fieldNotes(item);
  const note = natureNote(name, scientific(name));
  const record = fishIndex().byLabel.get(name);
  const entry = referenceName(name, item);
  const real = likelihood(location, name);
  const taxon =
    scientific(name) ||
    (/^[A-Z][a-z]+ [a-z]+$/.test(entry) && entry !== name && !groups.has(name)
      ? entry
      : "");
  const reefID =
    siteRosters[location.index][2].includes(name) && !groups.has(name);
  const example =
    groups.has(name) || (item.reef && !reefID) || name.startsWith("Juvenile ");
  box.className = "speciesCard";
  box.replaceChildren();
  const media = portrait(
    box,
    name,
    click ? snapshot(view, click) : null,
    example,
    signal,
  );
  const body = el("article");
  box.append(body);
  const region = el("small", "cardSite", location.name + "  /  Paused");
  const title = el("h1", "", name);
  title.id = "subjectName";
  body.append(region, title);
  const marks = fieldMarks(name);
  if (taxon && name !== taxon) body.append(el("em", "", taxon));
  else if (second && second !== name && second !== marks)
    body.append(el("em", "", second));
  const stats = el("dl", "speciesData");
  for (const [label, value] of [
    ["Local sightings", real],
    [
      "Dive depth",
      Number.isFinite(item.depth)
        ? Math.max(0, item.depth).toFixed(1) + " m"
        : "",
    ],
    ["In game", details],
  ]) {
    if (!value) continue;
    const group = el("div");
    group.append(el("dt", "", label), el("dd", "", value));
    stats.append(group);
  }
  body.append(stats);
  const links = el("div", "speciesLinks");
  if (marks) {
    body.append(
      el("h2", "", "Identification"),
      el("p", "marks", marks.replace(/[.]?$/, ".")),
    );
  }
  if (note) {
    body.append(el("h2", "", "Field notes"), el("p", "", note.text));
    links.append(link("Field guide", note.url));
  }
  const behavior = canInflate(taxon)
    ? "A sudden water push nearby can make this fish swell up. Watch its fins slow as it recovers."
    : defenseNote(name);
  if (behavior)
    body.append(el("h2", "", "Reaction in game"), el("p", "", behavior));
  if (real === "Recorded")
    body.append(
      el("p", "uncertain", "Reported here. Sighting frequency is unknown."),
    );
  const facts = el("details", "speciesFacts");
  facts.hidden = true;
  const nearby = sites.filter(
    (s) =>
      s.index !== location.index &&
      siteRosters[s.index].some((group) => group.includes(name)),
  );
  body.append(facts);
  if (nearby.length) {
    const list = el("details");
    list.append(
      el(
        "summary",
        "",
        "In game at " +
          nearby.length +
          " other " +
          (nearby.length === 1 ? "site" : "sites"),
      ),
      el("p", "also", nearby.map((s) => s.name).join(" · ")),
    );
    body.append(list);
  }
  links.append(
    link(
      "Site records",
      "https://github.com/kritinv/kritin-dive-thailand/blob/main/docs/sites/" +
        recordPath(location),
    ),
  );
  body.append(links);
  const footer = el("footer");
  box.append(footer);
  for (const [label, fn] of [
    ["Back", back],
    ["Jump to subject", jump],
    ["Resume dive", resume],
  ])
    if (fn) footer.append(button(label, fn, fn === resume ? "primary" : ""));
  box.scrollTop = 0;
  const external = link(
    "Find photos",
    "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=" +
      encodeURIComponent(entry),
  );
  const fallback = () => {
    if (!signal.aborted) {
      media.failed();
      links.append(external);
    }
  };
  if (record && showLog) {
    const open = button("Fish log", () => showLog(name), "cardBook");
    links.prepend(open);
  }
  // Fish do not wait for article or Commons lookups. A group ID or
  // inconclusive match keeps the diver's snapshot and an explicit link.
  // Use reviewed, packed examples for growth forms. Ambiguous common
  // names must never fall through to an unrelated article thumbnail.
  const growthExample = {
    "plate coral": "Montipora capricornis",
    "plate or table coral": "Montipora capricornis",
    "table coral": "Acropora hyacinthus",
    "scroll coral": "Turbinaria reniformis",
  }[name.toLowerCase()];
  if (growthExample) {
    localPhoto(photoRecord(growthExample))
      .then((photo) => (photo ? media.load(photo, growthExample) : fallback()))
      .catch(fallback);
    return;
  }
  if (record?.photo || record?.fish) {
    if (record.id !== name && !taxon && !groups.has(name))
      title.after(el("em", "", record.id));
    if (record.sheets.length)
      links.append(
        link(
          "Fishipedia",
          "https://www.fishi-pedia.com/fishes/" + record.sheets[0],
        ),
      );
    if (record.galleries.length)
      links.append(
        link(
          "Thai Scuba",
          "https://thai-scuba.com/wp/project/" + record.galleries[0] + "/",
        ),
      );
    if (!note && record.id)
      links.append(
        link(
          "Species records",
          "https://www.gbif.org/species/search?q=" +
            encodeURIComponent(record.id),
        ),
      );
    if (record.photo)
      localPhoto(record.photo)
        .then((photo) => (photo ? media.load(photo, record.id) : fallback()))
        .catch(fallback);
    else fallback();
    return;
  }
  if (!navigator.onLine || window.location.protocol === "file:") {
    fallback();
    return;
  }
  const timer = setTimeout(() => {
    if (live === controller) {
      fallback();
      controller.abort();
    }
  }, 10000);
  async function load() {
    const examplePhoto =
      photoExamples[name] ?? (example && photoExamples[item.reef]);
    let info = await extract(entry, signal).catch(() => null);
    if (
      !info &&
      !signal.aborted &&
      scientific(name) === entry &&
      name !== entry
    )
      info = await extract(name, signal).catch(() => null);
    if (signal.aborted) return;
    if (info?.text) {
      facts.hidden = false;
      facts.append(
        el("summary", "", example ? "Reference article" : "Species profile"),
        el("p", "", info.text),
        link("Wikipedia", wiki(info.title)),
        " · ",
        link("CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"),
      );
    }
    // A matching name in a Commons category may still identify the wrong
    // animal. Use reviewed files or a lead image from the article.
    const photo = await wildlifePhoto(
      examplePhoto?.image || photoFallbacks[name] || info?.image,
      signal,
    );
    if (!photo) return fallback();
    media.load(photo, info?.title || entry);
  }
  load()
    .catch(fallback)
    .finally(() => clearTimeout(timer));
}
