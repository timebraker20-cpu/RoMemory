export const TRADE_TYPES = ["inbound", "outbound", "completed", "inactive"];

const STATUS_NAMES = {
  1: "Open",
  2: "Open",
  3: "Completed",
  4: "Inactive",
  5: "Countered",
  6: "Declined",
  7: "Expired"
};

export function tradeLabel(trade) {
  const status = typeof trade.status === "number"
    ? STATUS_NAMES[trade.status]
    : String(trade.status ?? "").trim();
  const known = ["Completed", "Countered", "Declined", "Expired"]
    .find(name => name.toLowerCase() === status?.toLowerCase());
  if (known) return known;
  if (trade.bucket === "outbound") return "Sent";
  if (trade.bucket === "inbound") return "Received";
  if (trade.bucket === "completed") return "Completed";
  return "Inactive";
}

export function tradeTime(trade) {
  const date = Date.parse(trade.updated ?? trade.created ?? "");
  return Number.isFinite(date) ? date : 0;
}

export function newestFirst(trades) {
  return [...trades].sort((a, b) => tradeTime(b) - tradeTime(a) || b.id - a.id);
}

export function otherUserId(detail, myId) {
  const offers = getOffers(detail);
  const users = offers.map(offer => Number(offer?.user?.id ?? offer?.userId ?? offer?.user?.userId));
  const partner = users.find(id => Number.isSafeInteger(id) && id > 0 && id !== myId);
  return partner ?? null;
}

export function getOffers(detail) {
  return Array.isArray(detail?.offers)
    ? detail.offers
    : [detail?.participantAOffer, detail?.participantBOffer].filter(Boolean);
}

function itemEntry(item, catalog) {
  const id = Number(item?.assetId ?? item?.itemTarget?.targetId);
  const type = item?.itemType ?? item?.assetType ?? item?.itemTarget?.itemType;
  const bundle = type === 2 || type === "Bundle";
  const map = bundle ? catalog?.bundles : catalog?.assets;
  return map?.[id] ?? catalog?.items?.[`${bundle ? 2 : 1}:${id}`] ?? (!bundle && catalog?.items?.[id]);
}

function amount(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function scoreOffer(offer, catalog) {
  // a missing price shouldn't turn into a fake 0 and make a trade look like a win
  const items = Array.isArray(offer.userAssets) ? offer.userAssets : Array.isArray(offer.items) ? offer.items : [];
  let value = 0;
  let rap = 0;
  let completeValue = true;
  let completeRap = true;
  const names = [];

  for (const item of items) {
    const entry = itemEntry(item, catalog);
    const currentRap = amount(entry?.[2]) ?? amount(item?.recentAveragePrice);
    const currentValue = amount(entry?.[4]) ?? amount(entry?.[3]) ?? currentRap;
    const name = item?.name ?? item?.assetName ?? entry?.[0] ?? `Item ${item?.assetId ?? item?.itemTarget?.targetId ?? "?"}`;
    names.push(String(name));
    if (currentValue === null) completeValue = false;
    else value += currentValue;
    if (currentRap === null) completeRap = false;
    else rap += currentRap;
  }

  const robux = amount(offer.robux) ?? 0;
  return {
    value: completeValue ? value + robux : null,
    rap: completeRap ? rap + robux : null,
    robux,
    names
  };
}

export function scoreTrade(detail, myId, catalog) {
  const offers = getOffers(detail);
  const mine = offers.find(offer => Number(offer?.user?.id ?? offer?.userId ?? offer?.user?.userId) === myId);
  const theirs = offers.find(offer => Number(offer?.user?.id ?? offer?.userId ?? offer?.user?.userId) !== myId);
  if (!mine || !theirs) return null;
  const gave = scoreOffer(mine, catalog);
  const got = scoreOffer(theirs, catalog);
  return {
    gave,
    got,
    valueDelta: gave.value === null || got.value === null ? null : got.value - gave.value,
    rapDelta: gave.rap === null || got.rap === null ? null : got.rap - gave.rap
  };
}
