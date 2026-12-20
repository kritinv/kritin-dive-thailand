import { fishPhotos } from "./fish-photos.js";
import observations from "./observation-photos.json" with { type: "json" };

// Both collections retain the contributor, original record and licence.
export const fieldPhotos = { ...observations, ...fishPhotos };
