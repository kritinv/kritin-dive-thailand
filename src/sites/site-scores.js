import { siteEvidence } from "./site-evidence.js";

// Absolute ratings of the evidence behind the reconstruction. No catalogue
// ranks or animal counts. See docs/site-scores.md for the review rubric.
export const aspects = {
  layout: "Layout",
  depth: "Depth",
  habitat: "Habitat",
  wildlife: "Wildlife",
};
export function mapEvidence(site) {
  const record = siteEvidence[site.index];
  const values = Object.keys(aspects).map((aspect) => record[aspect]);
  return {
    ...record,
    score: values.reduce((a, b) => a + b, 0) / values.length,
  };
}
