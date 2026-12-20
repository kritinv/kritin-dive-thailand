// Use only the free page image of the selected article. Looking up the
// filename directly avoids guessing which search result shows this species.
const photos = new Map();
const nonPhoto =
  /\b(?:maps?(?![ -]puffer)|drawings?|paintings?|engravings?|diagrams?|illustrations?|icons?|lithographs?|sketch(?:es)?|distribution|range|logos?|renders?|silhouettes?|line art|watercolou?rs?|AI.generated)\b/i;

function photoTitle(title) {
  return (
    typeof title === "string" &&
    /^[^<>|:\u0000-\u001f]+\.(?:jpe?g|webp|png)$/i.test(title) &&
    !nonPhoto.test(title.replaceAll("_", " "))
  );
}

// Commons credit fields contain HTML. Keep the visible text only and
// never give third-party markup to a document or a live DOM node.
function credit(value) {
  if (typeof value !== "string") return "";
  const entities = { amp: "&", apos: "'", quot: '"', nbsp: " ", copy: "©" };
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (entity, key) => {
      if (!key.startsWith("#"))
        return Object.hasOwn(entities, key) ? entities[key] : entity;
      const code = Number(key.slice(1).replace(/^x/i, "0x"));
      return code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function licenseLink(name, url) {
  if (name === "Public domain")
    return "https://creativecommons.org/publicdomain/mark/1.0/";
  if (name === "CC0" || name === "CC0 1.0")
    return "https://creativecommons.org/publicdomain/zero/1.0/";
  const cc =
    /^https?:\/\/creativecommons\.org\/licenses\/(by(?:-sa)?)\/(1\.0|2\.0|2\.5|3\.0|4\.0)(?:\/([a-z]{2}))?\/?$/.exec(
      url,
    );
  if (!cc) return null;
  const standard = "CC " + cc[1].toUpperCase() + " " + cc[2];
  if (
    name !== standard &&
    !(cc[3] && name === standard + " " + cc[3].toUpperCase())
  )
    return null;
  return url.replace(/^http:/, "https:");
}

export function readPhoto(page) {
  const info = page?.imageinfo?.[0];
  const meta = info?.extmetadata;
  const title = page?.title?.replace(/^File:/, "");
  if (
    !meta ||
    !photoTitle(title) ||
    !/^image\/(jpeg|png|webp)$/.test(info.mime) ||
    meta.DeletionReason?.value ||
    /^(true|1)$/i.test(meta.NonFree?.value) ||
    nonPhoto.test(meta.Categories?.value) ||
    nonPhoto.test(credit(meta.ImageDescription?.value))
  )
    return null;
  const thumbnail = new URL(info.thumburl);
  if (
    !["https://upload.wikimedia.org", "https://thumb.wikimedia.org"].includes(
      thumbnail.origin,
    ) ||
    thumbnail.username ||
    thumbnail.password ||
    !/^\/wikipedia\/commons\/.+\.(?:jpe?g|png|webp)$/i.test(thumbnail.pathname)
  )
    return null;
  const author = credit(meta.Attribution?.value) || credit(meta.Artist?.value);
  const license = meta.LicenseShortName?.value;
  const licenseUrl = licenseLink(license, meta.LicenseUrl?.value);
  if (!author || !licenseUrl) return null;
  return {
    src: thumbnail.href,
    source:
      "https://commons.wikimedia.org/wiki/File:" +
      encodeURIComponent(title.replaceAll(" ", "_")),
    title,
    author,
    license,
    licenseUrl,
  };
}

export async function wildlifePhoto(filename, signal) {
  if (signal?.aborted || !photoTitle(filename)) return null;
  if (photos.has(filename)) return photos.get(filename);
  const params = new URLSearchParams({
    action: "query",
    prop: "imageinfo",
    titles: "File:" + filename,
    iiprop: "url|mime|extmetadata",
    iiurlwidth: "960",
    iiextmetadatafilter:
      "Attribution|Artist|LicenseShortName|LicenseUrl|NonFree|DeletionReason|Categories|ImageDescription",
    format: "json",
    formatversion: "2",
    redirects: "1",
    origin: "*",
  });
  try {
    const response = await fetch(
      "https://commons.wikimedia.org/w/api.php?" + params,
      {
        signal,
        credentials: "omit",
        referrerPolicy: "no-referrer",
      },
    );
    if (!response.ok) return null;
    const data = await response.json();
    if (signal?.aborted) return null;
    const photo = readPhoto(data?.query?.pages?.[0]);
    if (photo) photos.set(filename, photo);
    return photo;
  } catch {
    return null;
  }
}
