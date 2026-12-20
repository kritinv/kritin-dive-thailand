import assert from "node:assert/strict";
import { test } from "node:test";
import { startAnalytics } from "../src/ui/analytics.js";

test("only the production game sends one visit without dive parameters", () => {
  for (const origin of [
    "http://127.0.0.1:4192",
    "null",
    "https://kritinv.github.io",
    "https://preview.vercel.app",
  ])
    startAnalytics({ origin }, () => assert.fail(origin));
  const origin = "https://kritin-dive-thailand.vercel.app";
  let send;
  startAnalytics({ origin }, (opts) => {
    send = opts.beforeSend;
  });
  const event = { type: "pageview", url: origin + "/?x=4&seed=5#secret" };
  assert.equal(send({ ...event, type: "event" }), null);
  assert.equal(send(event).url, origin + "/");
  assert.equal(send(event), null);
});
