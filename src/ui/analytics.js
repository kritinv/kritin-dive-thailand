import { inject } from "@vercel/analytics";

// Navigation updates the address with precise coordinates every few seconds.
// Count one view per document, even when the route, seed or dive site changes.
const origin = "https://kritin-dive-thailand.vercel.app";
export function startAnalytics(where = window.location, install = inject) {
  if (where.origin !== origin) return;
  let sent = false;
  install({
    mode: "production",
    beforeSend(event) {
      if (sent || event.type !== "pageview") return null;
      sent = true;
      return { ...event, url: origin + "/" };
    },
  });
}
