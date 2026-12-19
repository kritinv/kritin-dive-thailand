import { greatBarracuda } from "./great-barracuda.js";
import { pickhandleBarracuda } from "./pickhandle-barracuda.js";
import { bigeyeBarracuda } from "./bigeye-barracuda.js";
import { redBarracuda } from "./red-barracuda.js";
import { sawtoothBarracuda } from "./sawtooth-barracuda.js";

// These five use the resident finder. Chevron and yellowtail barracudas
// keep their existing individually routed schools and population rules.
export const barracudas = [
  greatBarracuda,
  pickhandleBarracuda,
  bigeyeBarracuda,
  redBarracuda,
  sawtoothBarracuda,
];
