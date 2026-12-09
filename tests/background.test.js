import test from "node:test";
import assert from "node:assert/strict";

test("background only makes GET requests and filters history to the selected trader", async () => {
  let listener;
  const requests = [];
  globalThis.chrome = {
    runtime: {
      id: "trade-replay-test",
      onMessage: { addListener(fn) { listener = fn; } }
    }
  };
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    const path = new URL(url).pathname;
    let data;
    if (path === "/v1/users/authenticated") data = { id: 10, name: "Me" };
    else if (path === "/v1/trades/completed") data = {
      data: [
        { id: 1, user: { id: 20, name: "Partner" }, status: 3, created: "2025-01-01" },
        { id: 2, user: { id: 30, name: "Someone else" }, status: 3, created: "2025-01-02" }
      ],
      nextPageCursor: null
    };
    else if (path === "/v2/trades/1") data = {
      offers: [
        { user: { id: 10 }, userAssets: [{ assetId: 100 }], robux: 0 },
        { user: { id: 20 }, userAssets: [{ assetId: 200 }], robux: 0 }
      ],
      status: "Completed"
    };
    else if (path === "/items/v3/itemdetails") data = {
      success: true,
      assets: { 100: ["Hat", "", 100, 100, 100], 200: ["Face", "", 200, 200, 200] }
    };
    else throw new Error(`Unexpected request: ${url}`);
    return { ok: true, json: async () => data };
  };
  await import(`../src/background.js?test=${Date.now()}`);
  const sender = { id: "trade-replay-test", tab: { id: 1 }, url: "https://www.roblox.com/trades" };
  const send = message => new Promise(resolve => listener(message, sender, resolve));
  const page = await send({ type: "page", bucket: "completed", partnerId: 20 });
  assert.equal(page.ok, true);
  assert.deepEqual(page.data.trades.map(trade => trade.id), [1]);
  const trade = await send({ type: "trade", bucket: "completed", tradeId: 1, partnerId: 20 });
  assert.equal(trade.data.score.valueDelta, 100);
  assert.equal(trade.data.score.rapDelta, 100);
  assert.ok(requests.every(request => request.options.method === "GET"));
  assert.ok(requests.every(request => !/\/(send|accept|counter|decline)(?:\/|$)/.test(new URL(request.url).pathname)));
  const denied = await send({ type: "trade", bucket: "completed", tradeId: 1, partnerId: 30 });
  assert.equal(denied.ok, false);
  const foreignSender = { ...sender, id: "another-extension" };
  const foreign = await new Promise(resolve => listener({ type: "identity" }, foreignSender, resolve));
  assert.equal(foreign.ok, false);
});
