import { readFileSync } from "node:fs";

// Pack files in deterministic order. Only compressed bytes are kept at
// runtime until a visible row or a species card actually needs a bitmap.
export function packPhotos(photos, asset) {
  const index = {};
  let parts = [],
    size = 0;
  function flush() {
    if (!size) return;
    const url = asset(
      "portraits.bin",
      Buffer.concat(parts.map((p) => p.bytes)),
    );
    for (const p of parts) index[p.file] = [url, p.offset, p.bytes.length];
    parts = [];
    size = 0;
  }
  for (const file of [
    ...new Set(Object.values(photos).map((p) => p.file)),
  ].sort()) {
    if (!/^[a-z0-9-]+\.jpg$/i.test(file))
      throw new Error("Invalid portrait " + file);
    const bytes = readFileSync("assets/fish-photos/" + file);
    if (bytes[0] !== 255 || bytes[1] !== 216)
      throw new Error("Expected JPEG " + file);
    if (size + bytes.length > 840000) flush();
    parts.push({ file, bytes, offset: size });
    size += bytes.length;
  }
  flush();
  return index;
}
