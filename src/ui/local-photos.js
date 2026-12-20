import { fieldPhotos } from "./field-photos.js";

const index = typeof __PHOTO_INDEX__ === "undefined" ? {} : __PHOTO_INDEX__;
const packs = new Map(),
  urls = new Map();
async function load(url, priority) {
  if (url.startsWith("#")) {
    const node = document.getElementById(url.slice(1));
    const bytes = Uint8Array.from(atob(node.textContent), (c) =>
      c.charCodeAt(0),
    );
    node.remove();
    return new Blob([bytes]);
  }
  const res = await fetch(url, { priority, credentials: "omit" });
  if (!res.ok) throw new Error("Portrait pack unavailable");
  return res.blob();
}
function getPack(url, priority) {
  if (!packs.has(url))
    packs.set(
      url,
      load(url, priority).catch(() => {
        packs.delete(url);
        return null;
      }),
    );
  return packs.get(url);
}
export function photoRecord(...names) {
  for (const name of names)
    if (Object.hasOwn(fieldPhotos, name)) return fieldPhotos[name];
  return null;
}
export async function localPhoto(record) {
  if (!record || !index[record.file]) return null;
  const file = record.file;
  if (!urls.has(file)) {
    const [url, offset, size] = index[file];
    const pack = await getPack(url, "high");
    if (!pack || pack.size < offset + size) return null;
    if (!urls.has(file))
      urls.set(
        file,
        URL.createObjectURL(pack.slice(offset, offset + size, "image/jpeg")),
      );
  }
  return { ...record, src: urls.get(file) };
}
// Current-site photos go first. Two background requests can fill the
// cache without crowding out scene downloads or decoding hundreds of fish.
let started = false;
export function preparePhotos(records) {
  if (started) return;
  started = true;
  const pending = new Set();
  for (const record of records)
    if (record && index[record.file]) pending.add(index[record.file][0]);
  for (const [url] of Object.values(index)) pending.add(url);
  const work = pending.values();
  async function preload() {
    for (const url of work) {
      if (url.startsWith("#")) continue; // Inside the offline document already.
      await getPack(url, "low");
    }
  }
  document.documentElement.dataset.portraits = "loading";
  Promise.all([preload(), preload()]).then(() => {
    document.documentElement.dataset.portraits = Array.from(pending).every(
      (url) => url.startsWith("#") || packs.has(url),
    )
      ? "ready"
      : "partial";
  });
}
