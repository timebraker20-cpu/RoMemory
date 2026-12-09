(() => {
  const host = document.createElement("div");
  host.id = "romemory-root";
  const shadow = host.attachShadow({ mode: "closed" });
  shadow.innerHTML = `
    <style>
      :host {
        display: block;
        max-width: 620px;
        margin: 30px 0 36px;
        color: #f7f7f8;
        font: 14px/1.4 Arial, sans-serif;
        --rm-line: #393b42;
        --rm-card: #202127;
        --rm-tile: #303139;
        --rm-muted: #b8bbc5;
      }
      :host([hidden]) { display: none; }
      :host([data-light="true"]) {
        color: #24262c;
        --rm-line: #d8dbe2;
        --rm-card: #f2f3f5;
        --rm-tile: #e5e7eb;
        --rm-muted: #626775;
      }
      * { box-sizing: border-box; }
      button { font: inherit; cursor: pointer; }
      .shell { border-top: 1px solid var(--rm-line); padding-top: 19px; }
      .heading { display: flex; align-items: start; justify-content: space-between; gap: 16px; margin-bottom: 12px; }
      .tag { color: var(--rm-muted); font-size: 11px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; }
      h2 { margin: 3px 0 0; font-size: 20px; line-height: 1.2; font-weight: 700; color: inherit; }
      .subtitle { margin: 5px 0 0; color: var(--rm-muted); font-size: 12px; }
      .controls { display: flex; gap: 8px; flex: none; }
      .controls button { border: 1px solid var(--rm-line); border-radius: 8px; padding: 6px 10px; background: var(--rm-card); color: inherit; }
      .controls button:hover { filter: brightness(1.2); }
      .status { margin: 10px 0 13px; color: var(--rm-muted); font-size: 12px; }
      .list { max-height: 650px; overflow-y: auto; padding-right: 5px; }
      .card { margin: 0 0 9px; border: 1px solid var(--rm-line); border-radius: 10px; background: var(--rm-card); overflow: hidden; }
      .card > summary { display: block; padding: 12px 14px; cursor: pointer; list-style: none; }
      .card > summary::-webkit-details-marker { display: none; }
      .card > summary:hover { filter: brightness(1.08); }
      .cardTop { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .badge { border-radius: 4px; padding: 3px 6px; background: #41434c; color: #fff; font-size: 11px; font-weight: 700; }
      .badge.completed { background: #175e42; color: #b5f5d1; }
      .badge.declined, .badge.expired { background: #703b3c; color: #ffe0df; }
      .badge.countered { background: #695423; color: #fff1bd; }
      time { color: var(--rm-muted); font-size: 11px; }
      .metrics { display: flex; gap: 15px; margin: 8px 0 11px; font-size: 12px; font-weight: 700; }
      .metric { color: var(--rm-muted); }
      .metric.win { color: #6dd49a; }
      .metric.loss { color: #f0807d; }
      :host([data-light="true"]) .metric.win { color: #147b4a; }
      :host([data-light="true"]) .metric.loss { color: #b73131; }
      .preview { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
      .sideLabel { margin-bottom: 6px; color: var(--rm-muted); font-size: 11px; font-weight: 700; text-transform: uppercase; }
      .tiles { display: flex; align-items: center; gap: 4px; min-height: 46px; }
      .thumb { display: flex; align-items: center; justify-content: center; flex: none; width: 43px; height: 43px; border-radius: 6px; background: var(--rm-tile); color: var(--rm-muted); font-size: 11px; overflow: hidden; }
      .thumb img { width: 100%; height: 100%; object-fit: contain; }
      .extra { color: var(--rm-muted); font-size: 11px; white-space: nowrap; }
      .hint { display: block; margin-top: 10px; color: var(--rm-muted); font-size: 11px; }
      .hint::before { content: "› "; font-size: 15px; line-height: 0; }
      .card[open] .hint::before { content: "⌄ "; }
      .expanded { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; padding: 12px 14px 14px; border-top: 1px solid var(--rm-line); }
      .item { display: flex; align-items: center; gap: 8px; margin: 8px 0; min-width: 0; }
      .item .thumb { width: 35px; height: 35px; }
      .itemText { min-width: 0; }
      .itemName { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 700; }
      .itemPrices { color: var(--rm-muted); font-size: 10px; }
      .robux { display: inline-block; margin-top: 5px; color: var(--rm-muted); font-size: 11px; }
      .tradeId { grid-column: 1 / -1; padding-top: 8px; border-top: 1px solid var(--rm-line); color: var(--rm-muted); font-size: 11px; }
      .note { margin: 11px 0 0; color: var(--rm-muted); font-size: 11px; }
      [hidden] { display: none !important; }
      @media (max-width: 520px) {
        .heading { flex-wrap: wrap; }
        .preview, .expanded { grid-template-columns: 1fr; }
      }
    </style>
    <section class="shell" aria-label="RoMemory trade history">
      <div class="heading">
        <div><div class="tag">RoMemory</div><h2>Previous trades with <span class="partner">this trader</span></h2><p class="subtitle"><span class="count">0 trades</span> · newest first</p></div>
        <div class="controls"><button class="refresh" type="button" title="Refresh history">↻ Refresh</button><button class="toggle" type="button" aria-expanded="true">Hide</button></div>
      </div>
      <div class="body">
        <div class="status" role="status">Finding the current trader…</div>
        <div class="list"></div>
        <p class="note">Current Rolimons values and RAP · Robux before fees</p>
      </div>
    </section>`;

  const $ = selector => shadow.querySelector(selector);
  const list = $(".list");
  const status = $(".status");
  const count = $(".count");
  const partnerName = $(".partner");
  const entries = new Map();
  const thumbUrls = new Map();
  const number = new Intl.NumberFormat();
  const date = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" });
  let myId = null;
  let currentKey = "";
  let run = 0;
  let detect = 0;
  let timer = null;
  let routePartner = null;
  let detecting = false;
  let detectAgain = false;
  let detectAgainFresh = false;

  function call(message) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, response => {
        if (chrome.runtime.lastError) return reject(new Error(chrome.runtime.lastError.message));
        if (!response?.ok) return reject(new Error(response?.error ?? "Could not load trade data."));
        resolve(response.data);
      });
    });
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showStatus(message) {
    status.textContent = message;
  }

  function mount() {
    const selectors = [
      "#trades-web-app .trades-list-detail",
      "#trades-web-app .trade-list-detail",
      "#trades-web-app .trade-request-window",
      "#trades-web-app .trade-list-detail-offer"
    ];
    const target = selectors.flatMap(selector => [...document.querySelectorAll(selector)])
      .find(node => node.getClientRects().length && !node.closest(".trade-row"));
    if (!target) {
      host.remove();
      return;
    }
    if (host.parentElement !== target) target.append(host);
    const color = getComputedStyle(target).color.match(/\d+/g)?.slice(0, 3).map(Number);
    host.dataset.light = color && color.reduce((sum, channel) => sum + channel, 0) < 390 ? "true" : "false";
  }

  function idFromProfileLink(anchor) {
    try {
      const url = new URL(anchor.href, location.origin);
      if (url.hostname !== "www.roblox.com") return null;
      const match = url.pathname.match(/\/users\/(\d+)(?:\/|$)/);
      return match ? Number(match[1]) : null;
    } catch {
      return null;
    }
  }

  function selectedPartner() {
    // roblox swaps this pane a lot so just check whats visible
    const anchors = document.querySelectorAll("#trades-web-app .trades-list-detail a[href*='/users/'], #trades-web-app .trade-list-detail-offer a[href*='/users/'], #trades-web-app .trade-request-window-offer a[href*='/users/'], #trades-web-app .trade-row.selected a[href*='/users/'], #trades-web-app .trade-row.active a[href*='/users/']");
    for (const anchor of anchors) {
      if (!anchor.getClientRects().length) continue;
      const id = idFromProfileLink(anchor);
      if (id && id !== myId) return id;
    }
    return null;
  }

  function selectedTradeId() {
    const row = document.querySelector("#trades-web-app .trade-row.selected, #trades-web-app .trade-row.active, #trades-web-app .trade-row[aria-selected='true']");
    const id = Number(row?.getAttribute("rolimonsTradeId") ?? row?.getAttribute("data-trade-id"));
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  }

  function dateText(entry) {
    const stamp = Date.parse(entry.updated ?? entry.created ?? "");
    return Number.isFinite(stamp) ? date.format(stamp) : "Date unknown";
  }

  function deltaText(value) {
    return value == null ? "—" : (value > 0 ? "+" : "") + number.format(value);
  }

  function badgeClass(label) {
    return ["completed", "declined", "expired", "countered"].includes(label.toLowerCase()) ? label.toLowerCase() : "";
  }

  function thumb(item) {
    const tile = el("span", "thumb", "?");
    const url = thumbUrls.get((item.bundle ? "b" : "a") + item.id);
    if (url) {
      const image = el("img");
      image.src = url;
      image.alt = item.name;
      image.loading = "lazy";
      tile.replaceChildren(image);
    }
    return tile;
  }

  function renderOffer(entry, side) {
    const ui = entry.ui;
    const offer = entry.score?.[side];
    const preview = side === "gave" ? ui.gavePreview : ui.gotPreview;
    const full = side === "gave" ? ui.gaveFull : ui.gotFull;
    preview.replaceChildren();
    full.replaceChildren();
    if (!offer) {
      preview.append(el("span", "extra", "Loading items…"));
      return;
    }
    if (!offer.items.length) preview.append(el("span", "extra", "No items"));
    for (const item of offer.items.slice(0, 4)) preview.append(thumb(item));
    if (offer.items.length > 4) preview.append(el("span", "extra", "+" + (offer.items.length - 4)));
    if (offer.robux) preview.append(el("span", "extra", "R$ " + number.format(offer.robux)));
    for (const item of offer.items) {
      const row = el("div", "item");
      const info = el("div", "itemText");
      info.append(
        el("div", "itemName", item.name),
        el("div", "itemPrices", "Value " + deltaText(item.value) + " · RAP " + deltaText(item.rap))
      );
      row.append(thumb(item), info);
      full.append(row);
    }
    if (offer.robux) full.append(el("span", "robux", "+ R$ " + number.format(offer.robux)));
    if (!offer.items.length && !offer.robux) full.append(el("span", "extra", "No items"));
  }

  function makeEntry(entry) {
    const card = el("details", "card");
    const summary = el("summary");
    const top = el("div", "cardTop");
    const badge = el("span", "badge " + badgeClass(entry.label), entry.label);
    top.append(badge, el("time", "", dateText(entry)));
    const metrics = el("div", "metrics");
    const value = el("span", "metric", "Value —");
    const rap = el("span", "metric", "RAP —");
    metrics.append(value, rap);
    const preview = el("div", "preview");
    const gave = el("div");
    const got = el("div");
    const gavePreview = el("div", "tiles");
    const gotPreview = el("div", "tiles");
    gave.append(el("div", "sideLabel", "You gave"), gavePreview);
    got.append(el("div", "sideLabel", "You got"), gotPreview);
    preview.append(gave, got);
    summary.append(top, metrics, preview, el("span", "hint", "View items"));
    const expanded = el("div", "expanded");
    const gaveColumn = el("div");
    const gotColumn = el("div");
    const gaveFull = el("div");
    const gotFull = el("div");
    gaveColumn.append(el("div", "sideLabel", "You gave"), gaveFull);
    gotColumn.append(el("div", "sideLabel", "You got"), gotFull);
    expanded.append(gaveColumn, gotColumn, el("div", "tradeId", "Trade #" + entry.id));
    card.append(summary, expanded);
    entry.ui = { card, badge, value, rap, gavePreview, gotPreview, gaveFull, gotFull };
    renderOffer(entry, "gave");
    renderOffer(entry, "got");
    return card;
  }

  function redraw() {
    const ordered = [...entries.values()].sort((a, b) => b.timestamp - a.timestamp || b.id - a.id);
    const fragment = document.createDocumentFragment();
    for (const entry of ordered) fragment.append(entry.ui?.card ?? makeEntry(entry));
    list.replaceChildren(fragment);
    count.textContent = entries.size + " past trade" + (entries.size === 1 ? "" : "s");
  }

  function paintMetric(node, label, value) {
    node.textContent = label + " " + deltaText(value);
    node.className = "metric" + (value == null || value === 0 ? "" : value > 0 ? " win" : " loss");
  }

  function paintDetails(entry, data) {
    if (data.label) {
      entry.label = data.label;
      entry.ui.badge.className = "badge " + badgeClass(data.label);
      entry.ui.badge.textContent = data.label;
    }
    if (!data.score) return;
    entry.score = data.score;
    paintMetric(entry.ui.value, "Value", data.score.valueDelta);
    paintMetric(entry.ui.rap, "RAP", data.score.rapDelta);
    renderOffer(entry, "gave");
    renderOffer(entry, "got");
  }

  async function loadImages(thisRun) {
    const assets = new Set();
    const bundles = new Set();
    for (const entry of entries.values()) {
      for (const item of [...(entry.score?.gave.items ?? []), ...(entry.score?.got.items ?? [])]) {
        if (item.id && !thumbUrls.has((item.bundle ? "b" : "a") + item.id)) {
          (item.bundle ? bundles : assets).add(item.id);
        }
      }
    }
    const assetIds = [...assets];
    const bundleIds = [...bundles];
    let failed = false;
    for (let i = 0; i < Math.max(assetIds.length, bundleIds.length); i += 100) {
      try {
        const images = await call({ type: "thumbnails", assets: assetIds.slice(i, i + 100), bundles: bundleIds.slice(i, i + 100) });
        if (thisRun !== run) return false;
        for (const image of images) thumbUrls.set((image.bundle ? "b" : "a") + image.id, image.url);
      } catch {
        failed = true;
      }
    }
    if (thisRun !== run) return false;
    for (const entry of entries.values()) {
      if (entry.score) {
        renderOffer(entry, "gave");
        renderOffer(entry, "got");
      }
    }
    return failed;
  }

  async function loadHistory(partnerId, activeTradeId) {
    const thisRun = ++run;
    entries.clear();
    redraw();
    partnerName.textContent = "Trader #" + partnerId;
    showStatus("Scanning your trade history…");
    call({ type: "profile", partnerId }).then(profile => {
      if (thisRun === run) partnerName.textContent = profile.name;
    }).catch(() => {});

    let checked = 0;
    let incomplete = false;
    let failure = "";
    for (const bucket of ["inbound", "outbound", "completed", "inactive"]) {
      if (thisRun !== run) return;
      let cursor = null;
      const cursors = new Set();
      do {
        try {
          const page = await call({ type: "page", bucket, partnerId, cursor });
          if (thisRun !== run) return;
          checked += page.checked;
          for (const trade of page.trades) {
            if (trade.id !== activeTradeId && !entries.has(trade.id)) entries.set(trade.id, trade);
          }
          redraw();
          showStatus("Checked " + number.format(checked) + " trades · " + entries.size + " with this trader…");
          cursor = page.nextCursor;
          if (cursor && cursors.has(cursor)) throw new Error("Roblox repeated a page cursor.");
          if (cursor) cursors.add(cursor);
        } catch (error) {
          incomplete = true;
          failure = error.message;
          cursor = null;
        }
      } while (cursor);
      if (incomplete) break;
    }

    if (thisRun !== run) return;
    if (!entries.size) {
      showStatus(incomplete ? "Scan stopped: " + failure : "No previous trades found with this trader.");
      return;
    }
    showStatus(incomplete ? "Partial history: " + failure + " Loading details…" : "Loading trade details…");
    const queue = [...entries.values()];
    let next = 0;
    let detailErrors = 0;
    async function worker() {
      while (next < queue.length && thisRun === run) {
        const entry = queue[next++];
        try {
          const data = await call({ type: "trade", tradeId: entry.id, partnerId, bucket: entry.bucket });
          if (thisRun === run) paintDetails(entry, data);
        } catch {
          detailErrors++;
          if (thisRun === run) {
            entry.ui.gavePreview.replaceChildren(el("span", "extra", "Details unavailable"));
            entry.ui.gotPreview.replaceChildren();
          }
        }
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    if (thisRun !== run) return;
    showStatus("Loading item images…");
    const imageErrors = await loadImages(thisRun);
    if (thisRun !== run) return;
    if (incomplete) showStatus("Partial history: " + failure);
    else if (detailErrors) showStatus(detailErrors + " trade detail" + (detailErrors === 1 ? "" : "s") + " could not be loaded.");
    else if (imageErrors) showStatus("History loaded, but some item images could not be loaded.");
    else showStatus("All " + number.format(checked) + " visible trades checked.");
  }

  async function detectContext(force = false) {
    mount();
    if (detecting) {
      detectAgain = true;
      detectAgainFresh ||= force;
      return;
    }
    detecting = true;
    const thisDetect = ++detect;
    try {
      if (!myId || force) myId = (await call({ type: "identity", fresh: force })).id;
      if (thisDetect !== detect) return;
      const path = location.pathname;
      const profile = path.match(/\/users\/(\d+)\/trade(?:\/|$)/);
      const trade = path.match(/\/trades\/(\d+)(?:\/|$)/);
      const activeTradeId = trade ? Number(trade[1]) : selectedTradeId();
      let partnerId = profile ? Number(profile[1]) : selectedPartner();
      if (!partnerId && activeTradeId) {
        if (routePartner?.tradeId === activeTradeId) partnerId = routePartner.partnerId;
        else {
          partnerId = (await call({ type: "partnerFromTrade", tradeId: activeTradeId })).partnerId;
          routePartner = { tradeId: activeTradeId, partnerId };
        }
      }
      if (thisDetect !== detect || path !== location.pathname) return;
      if (!partnerId || partnerId === myId) {
        if (currentKey) {
          currentKey = "";
          run++;
          entries.clear();
          redraw();
        }
        partnerName.textContent = "this trader";
        showStatus("Open or select a trade to see your history with that person.");
        host.hidden = true;
        return;
      }
      host.hidden = false;
      const key = myId + ":" + partnerId + ":" + (activeTradeId ?? "");
      if (!force && key === currentKey) return;
      currentKey = key;
      loadHistory(partnerId, activeTradeId);
    } catch (error) {
      if (thisDetect === detect) showStatus(error.message);
    } finally {
      detecting = false;
      if (detectAgain) {
        const fresh = detectAgainFresh;
        detectAgain = false;
        detectAgainFresh = false;
        if (fresh) detectContext(true);
        else scheduleDetect();
      }
    }
  }

  function scheduleDetect() {
    // react moves a bunch of nodes at once so one check is enough
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      detectContext();
    }, 250);
  }

  $(".refresh").addEventListener("click", () => detectContext(true));
  $(".toggle").addEventListener("click", event => {
    const body = $(".body");
    body.hidden = !body.hidden;
    event.currentTarget.textContent = body.hidden ? "Show" : "Hide";
    event.currentTarget.setAttribute("aria-expanded", String(!body.hidden));
  });
  new MutationObserver(scheduleDetect).observe(document.body, { childList: true, subtree: true });
  let lastUrl = location.href;
  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      scheduleDetect();
    }
  }, 1000);
  detectContext();
})();
