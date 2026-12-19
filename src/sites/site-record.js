import { region } from "../controls/navigation.js";

export const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const stem = (site) =>
  String(site.index).padStart(2, "0") + "-" + slug(site.name);
export const recordPath = (site) =>
  slug(region(site)) + "/" + stem(site) + ".md";
