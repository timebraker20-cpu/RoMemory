import test from "node:test";
import assert from "node:assert/strict";
import { newestFirst, otherUserId, scoreTrade, tradeLabel } from "../src/trades.js";

test("sorts by latest trade activity", () => {
  const trades = [
    { id: 1, created: "2025-01-01T00:00:00Z", updated: "2025-01-03T00:00:00Z" },
    { id: 2, created: "2025-01-02T00:00:00Z", updated: "2025-01-02T00:00:00Z" }
  ];
  assert.deepEqual(newestFirst(trades).map(trade => trade.id), [1, 2]);
});

test("labels countered and declined trades without guessing what inactive means", () => {
  assert.equal(tradeLabel({ status: 5, bucket: "inactive" }), "Countered");
  assert.equal(tradeLabel({ status: "Declined", bucket: "inactive" }), "Declined");
  assert.equal(tradeLabel({ status: 4, bucket: "inactive" }), "Inactive");
  assert.equal(tradeLabel({ bucket: "outbound" }), "Sent");
});

test("scores trade from the signed-in user's side using RoValk-style values", () => {
  const detail = {
    offers: [
      { user: { id: 10 }, userAssets: [{ assetId: 100, name: "Hat" }], robux: 20 },
      { user: { id: 20 }, userAssets: [{ assetId: 200, name: "Face" }], robux: 0 }
    ]
  };
  const catalog = {
    assets: {
      100: ["Hat", "", 90, 120, 120],
      200: ["Face", "", 180, 250, 250]
    }
  };
  assert.equal(otherUserId(detail, 10), 20);
  const score = scoreTrade(detail, 10, catalog);
  assert.equal(score.valueDelta, 110);
  assert.equal(score.rapDelta, 70);
  assert.deepEqual(score.gave.names, ["Hat"]);
  assert.deepEqual(score.got.names, ["Face"]);
});

test("supports bundle offers and keeps unknown totals unknown", () => {
  const detail = {
    participantAOffer: { userId: 10, items: [{ itemTarget: { targetId: 5, itemType: "Bundle" } }] },
    participantBOffer: { userId: 20, items: [{ assetId: 999 }] }
  };
  const catalog = { bundles: { 5: ["Bundle", "", 200, 300, 300] } };
  const score = scoreTrade(detail, 10, catalog);
  assert.equal(score.gave.value, 300);
  assert.equal(score.gave.rap, 200);
  assert.equal(score.valueDelta, null);
  assert.equal(score.rapDelta, null);
});

test("uses Roblox RAP when the Rolimons feed is unavailable", () => {
  const detail = {
    offers: [
      { user: { id: 10 }, userAssets: [{ assetId: 1, recentAveragePrice: 150 }] },
      { user: { id: 20 }, userAssets: [{ assetId: 2, recentAveragePrice: 200 }] }
    ]
  };
  const score = scoreTrade(detail, 10, null);
  assert.equal(score.valueDelta, 50);
  assert.equal(score.rapDelta, 50);
});
