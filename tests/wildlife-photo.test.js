import { test } from "node:test";
import assert from "node:assert/strict";
import { wildlifePhoto } from "../src/ui/wildlife-photo.js";

const thumbnail =
  "https://upload.wikimedia.org/wikipedia/commons/5/5d/Bigeye_trevally_BoraBora.jpg";
const license = "https://creativecommons.org/licenses/by-sa/2.0";
function response(meta = {}, fields = {}) {
  const image = {
    thumburl: thumbnail,
    mime: "image/jpeg",
    extmetadata: {
      Artist: {
        value: '<a rel="nofollow" href="https://example.org/">zsispeo</a>',
      },
      LicenseShortName: { value: "CC BY-SA 2.0" },
      LicenseUrl: { value: license },
      ...meta,
    },
    ...fields,
  };
  return Response.json({
    query: {
      pages: [
        { title: "File:Bigeye trevally BoraBora.jpg", imageinfo: [image] },
      ],
    },
  });
}

test("a species photo requests one file without game coordinates and caches its credit", async (t) => {
  const { signal } = new AbortController();
  const fetch = t.mock.method(globalThis, "fetch", async () => response());
  const name = "Bigeye_trevally_BoraBora.jpg";
  const photo = await wildlifePhoto(name, signal);
  const [url, options] = fetch.mock.calls[0].arguments;
  const { origin, searchParams } = new URL(url);
  assert.equal(origin, "https://commons.wikimedia.org");
  assert.equal(searchParams.get("titles"), "File:" + name);
  assert.equal(options.signal, signal);
  assert.equal(options.credentials, "omit");
  assert.equal(options.referrerPolicy, "no-referrer");
  assert.deepEqual(photo, {
    src: thumbnail,
    title: "Bigeye trevally BoraBora.jpg",
    author: "zsispeo",
    license: "CC BY-SA 2.0",
    licenseUrl: license,
    source:
      "https://commons.wikimedia.org/wiki/File:Bigeye_trevally_BoraBora.jpg",
  });
  assert.equal(await wildlifePhoto(name), photo);
  assert.equal(fetch.mock.callCount(), 1);
});

test("special attribution takes precedence and never contains raw HTML", async (t) => {
  const src =
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Platax_pinnatus03.jpg/960px-Platax_pinnatus03.jpg";
  t.mock.method(globalThis, "fetch", async () =>
    response(
      {
        Attribution: {
          value: '<span>Ana &amp; Jo&#235;</span><img src=x onerror="alert()">',
        },
        LicenseShortName: { value: "CC0" },
        LicenseUrl: undefined,
      },
      { thumburl: src },
    ),
  );
  const photo = await wildlifePhoto("Attribution.jpg");
  assert.equal(photo.src, src);
  assert.equal(photo.author, "Ana & Joë");
  assert.equal(
    photo.licenseUrl,
    "https://creativecommons.org/publicdomain/zero/1.0/",
  );
});

test("maps, diagrams, missing titles and cancelled lookups never fetch", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => response());
  for (const file of [
    null,
    "",
    "a.svg",
    "Sea_fan_map.jpg",
    "Drawing.png",
    "a.jpg|File:b.jpg",
    "Ray diagram.jpeg",
  ])
    assert.equal(await wildlifePhoto(file), null);
  assert.equal(await wildlifePhoto("Manta.jpg", AbortSignal.abort()), null);
  assert.equal(fetch.mock.callCount(), 0);
});

test("unreliable credits, unrelated graphics and unsafe URLs are unavailable", async (t) => {
  let next;
  t.mock.method(globalThis, "fetch", async () => next);
  for (next of [
    response({ Artist: undefined }),
    response({ NonFree: { value: "True" } }),
    response({ DeletionReason: { value: "under review" } }),
    response({ Categories: { value: "Fish|Drawings of fish" } }),
    response({ ImageDescription: { value: "An illustration of the species" } }),
    response({
      LicenseUrl: {
        value: "https://creativecommons.org.evil.com/licenses/by-sa/2.0",
      },
    }),
    response({ LicenseShortName: { value: "CC BY 2.0" } }),
    response(
      {},
      {
        thumburl:
          "https://upload.wikimedia.org@untrusted.example/wikipedia/commons/reef.jpg",
      },
    ),
    response({}, { mime: "image/svg+xml" }),
    Response.json({ query: { pages: [{ missing: true }] } }),
  ])
    assert.equal(await wildlifePhoto("Unsuitable.jpg"), null);
});

test("a later request can retry after a short network outage", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => response());
  fetch.mock.mockImplementationOnce(async () => {
    throw new Error("offline");
  });
  assert.equal(await wildlifePhoto("Retry.jpg"), null);
  assert.equal((await wildlifePhoto("Retry.jpg")).author, "zsispeo");
});

import { photoFallbacks } from "../src/ui/photo-fallbacks.js";
import { siteRosters } from "../src/sites/site-inventory.js";
test("reviewed reference images use distinct files and playable subjects", () => {
  const labels = new Set(Object.values(siteRosters).flat(2));
  const files = Object.values(photoFallbacks);
  assert.ok(files.length >= 64);
  assert.equal(new Set(files).size, files.length);
  for (const [name, file] of Object.entries(photoFallbacks)) {
    assert.ok(labels.has(name), name);
    assert.match(file, /\.jpe?g$/i);
  }
});
