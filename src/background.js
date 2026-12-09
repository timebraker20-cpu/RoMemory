import { otherUserId, scoreTrade, tradeActorId, tradeLabel, tradeTime, TRADE_TYPES } from "./trades.js";

let catalogCache = null;
let catalogUntil = 0;
let catalogLoading = null;
let userCache = null;
let userUntil = 0;
let nextTradeRequest = 0;

async function readJson(url, credentials = "include") {
  // keep requests here so its easy to see they ONLY EVER read data
  for (let attempt = 0; attempt < 2; attempt++) {
    if (new URL(url).hostname === "trades.roblox.com") {
      const start = Math.max(Date.now(), nextTradeRequest);
      nextTradeRequest = start + 250;
      if (start > Date.now()) await new Promise(resolve => setTimeout(resolve, start - Date.now()));
    }
    const response = await fetch(url, {
      method: "GET",
      credentials,
      cache: "no-store",
      redirect: "error",
      headers: credentials === "omit" ? { "From-Extension": "true" } : {}
    });
    if (response.status === 429 && attempt === 0) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      continue;
    }
    if (!response.ok) throw new Error(`Request failed (${response.status}). Try again in a bit.`);
    return response.json();
  }
}

async function identity(fresh = false) {
  if (!fresh && userCache && Date.now() < userUntil) return userCache;
  const user = await readJson("https://users.roblox.com/v1/users/authenticated");
  const id = Number(user?.id);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Sign in to Roblox to see your trade history.");
  userCache = { id, name: user.name ?? "you" };
  userUntil = Date.now() + 60 * 1000;
  return userCache;
}

async function catalog() {
  // rovalk uses this feed too but old trades still show todays prices
  if (Date.now() < catalogUntil) return catalogCache;
  if (!catalogLoading) {
    catalogLoading = (async () => {
      for (const version of [3, 2]) {
        try {
          const data = await readJson(`https://api.rolimons.com/items/v${version}/itemdetails`, "omit");
          if (data?.success && (data.assets || data.items)) {
            catalogCache = data;
            catalogUntil = Date.now() + 60 * 60 * 1000;
            return data;
          }
        } catch {}
      }
      catalogCache = null;
      catalogUntil = Date.now() + 60 * 1000;
      return null;
    })().finally(() => { catalogLoading = null; });
  }
  return catalogLoading;
}

function validId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function tradeDetail(id) {
  return readJson(`https://trades.roblox.com/v2/trades/${id}`);
}

async function handle(message) {
  if (!message || typeof message !== "object") throw new Error("Invalid request.");
  if (message.type === "identity") return identity(message.fresh === true);

  if (message.type === "profile") {
    const id = validId(message.partnerId);
    if (!id) throw new Error("Invalid user ID.");
    const avatar = new URL("https://thumbnails.roblox.com/v1/users/avatar-headshot");
    avatar.searchParams.set("userIds", String(id));
    avatar.searchParams.set("size", "48x48");
    avatar.searchParams.set("format", "Png");
    avatar.searchParams.set("isCircular", "false");
    const [user, image] = await Promise.all([
      readJson(`https://users.roblox.com/v1/users/${id}`),
      readJson(avatar.toString(), "omit").catch(() => null)
    ]);
    const imageUrl = image?.data?.find(entry => Number(entry.targetId) === id && entry.state === "Completed")?.imageUrl;
    return {
      name: user.displayName ?? user.name ?? `Trader #${id}`,
      username: user.name ?? `Trader${id}`,
      avatarUrl: /^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//i.test(imageUrl) ? imageUrl : null
    };
  }

  if (message.type === "partnerFromTrade") {
    const id = validId(message.tradeId);
    if (!id) throw new Error("Invalid trade ID.");
    const [me, detail] = await Promise.all([identity(), tradeDetail(id)]);
    return { partnerId: otherUserId(detail, me.id) };
  }

  if (message.type === "thumbnails") {
    const assets = message.assets;
    const bundles = message.bundles;
    if (!Array.isArray(assets) || !Array.isArray(bundles) || assets.length > 100 || bundles.length > 100 ||
        [...assets, ...bundles].some(id => !validId(id))) {
      throw new Error("Invalid thumbnail request.");
    }
    const load = async (ids, path, key, bundle) => {
      if (!ids.length) return [];
      const url = new URL(`https://thumbnails.roblox.com${path}`);
      url.searchParams.set(key, ids.join(","));
      url.searchParams.set("size", "150x150");
      url.searchParams.set("format", "Png");
      url.searchParams.set("isCircular", "false");
      if (!bundle) url.searchParams.set("returnPolicy", "PlaceHolder");
      const result = await readJson(url.toString(), "omit");
      return (result.data ?? []).filter(image => image.state === "Completed" &&
        /^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//i.test(image.imageUrl)).map(image => ({
          id: image.targetId, bundle, url: image.imageUrl
        }));
    };
    const [assetImages, bundleImages] = await Promise.all([
      load(assets, "/v1/assets", "assetIds", false),
      load(bundles, "/v1/bundles/thumbnails", "bundleIds", true)
    ]);
    return [...assetImages, ...bundleImages];
  }

  if (message.type === "page") {
    const partnerId = validId(message.partnerId);
    const bucket = message.bucket;
    const cursor = message.cursor;
    if (!partnerId || !TRADE_TYPES.includes(bucket) || (cursor != null && (typeof cursor !== "string" || cursor.length > 2048))) {
      throw new Error("Invalid history request.");
    }
    const url = new URL(`https://trades.roblox.com/v1/trades/${bucket}`);
    url.searchParams.set("limit", "100");
    url.searchParams.set("sortOrder", "Desc");
    if (cursor) url.searchParams.set("cursor", cursor);
    const page = await readJson(url.toString());
    if (!Array.isArray(page?.data)) throw new Error("Roblox returned an unexpected trade list.");
    return {
      checked: page.data.length,
      trades: page.data
        .filter(trade => Number(trade?.user?.id) === partnerId && validId(trade.id))
        .map(trade => ({
          id: Number(trade.id),
          bucket,
          status: trade.status,
          label: tradeLabel({ ...trade, bucket }),
          created: trade.created,
          updated: trade.updated,
          timestamp: tradeTime(trade),
          partnerName: trade.user?.name ?? trade.user?.displayName ?? "Trader"
        })),
      nextCursor: typeof page.nextPageCursor === "string" && page.nextPageCursor ? page.nextPageCursor : null
    };
  }

  if (message.type === "trade") {
    const id = validId(message.tradeId);
    const partnerId = validId(message.partnerId);
    if (!id || !partnerId || !TRADE_TYPES.includes(message.bucket)) throw new Error("Invalid trade request.");
    const [me, detail, values] = await Promise.all([identity(), tradeDetail(id), catalog()]);
    if (otherUserId(detail, me.id) !== partnerId) throw new Error("Trade partner did not match.");
    return {
      score: scoreTrade(detail, me.id, values),
      label: tradeLabel({ status: detail.status, bucket: message.bucket }),
      actorId: tradeActorId(detail),
      valuesAvailable: !!values
    };
  }

  throw new Error("Unknown request.");
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id || !sender.tab || !sender.url?.startsWith("https://www.roblox.com/")) {
    sendResponse({ ok: false, error: "Request not allowed." });
    return;
  }
  handle(message)
    .then(data => sendResponse({ ok: true, data }))
    .catch(error => sendResponse({ ok: false, error: error?.message ?? "Could not load history." }));
  return true;
});
