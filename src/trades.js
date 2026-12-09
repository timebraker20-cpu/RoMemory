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

export function tradeActorId(detail) {
  const status = tradeLabel({ status: detail?.status, bucket: "inactive" }).toLowerCase();
  const specific = status === "declined" ? detail?.declinedByUserId ?? detail?.declinedBy?.id
    : status === "completed" ? detail?.acceptedByUserId ?? detail?.acceptedBy?.id
    : status === "countered" ? detail?.counteredByUserId ?? detail?.counteredBy?.id
    : null;
  const id = Number(specific ?? detail?.statusChangedByUserId ?? detail?.statusChangedBy?.id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function gainPercent(gave, got) {
  return Number.isFinite(gave) && gave > 0 && Number.isFinite(got)
    ? Math.round((got - gave) / gave * 100)
    : null;
}

function itemEntry(item, catalog) {
  const id = Number(item?.assetId ?? item?.itemTarget?.targetId);
  const type = item?.itemType ?? item?.assetType ?? item?.itemTarget?.itemType;
  const bundle = type === 2 || type === "Bundle";
  const map = bundle ? catalog?.bundles : catalog?.assets;
  return map?.[id] ?? catalog?.items?.[`${bundle ? 2 : 1}:${id}`] ?? (!bundle && catalog?.items?.[id]);
}

function amount(value) {
  if (value == null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function scoreOffer(offer, catalog) {
  // missing price shouldnt count as 0 or it makes a fake win
  const items = Array.isArray(offer.userAssets) ? offer.userAssets : Array.isArray(offer.items) ? offer.items : [];
  let value = 0;
  let rap = 0;
  let completeValue = true;
  let completeRap = true;
  const names = [];
  const scoredItems = [];

  for (const item of items) {
    const id = Number(item?.assetId ?? item?.itemTarget?.targetId);
    const type = item?.itemType ?? item?.assetType ?? item?.itemTarget?.itemType;
    const bundle = type === 2 || type === "Bundle";
    const entry = itemEntry(item, catalog);
    const currentRap = amount(item?.recentAveragePrice) ?? amount(entry?.[2]);
    const rolimonsValue = amount(entry?.[4]) ?? amount(entry?.[3]);
    const currentValue = rolimonsValue ?? currentRap;
    const name = item?.name ?? item?.assetName ?? item?.itemName ?? entry?.[0] ?? `Item ${item?.assetId ?? item?.itemTarget?.targetId ?? "?"}`;
    names.push(String(name));
    scoredItems.push({ id: Number.isSafeInteger(id) && id > 0 ? id : null, bundle, name: String(name), value: currentValue, rap: currentRap, rolimonsValue });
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
    names,
    items: scoredItems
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
    rapDelta: gave.rap === null || got.rap === null ? null : got.rap - gave.rap,
    valuePercent: gainPercent(gave.value, got.value),
    rapPercent: gainPercent(gave.rap, got.rap)
  };
}
