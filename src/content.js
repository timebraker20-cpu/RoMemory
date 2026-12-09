(() => {
  const host = document.createElement("div");
  host.id = "romemory-root";
  document.documentElement.append(host);
  const shadow = host.attachShadow({ mode: "closed" });
  shadow.innerHTML = `
    <style>
      :host { all: initial; font: 14px/1.4 Arial, sans-serif; color: #edf2f7; }
      * { box-sizing: border-box; }
      button, a { font: inherit; }
      button { cursor: pointer; }
      .launcher { position: fixed; z-index: 2147483645; right: 16px; bottom: 16px; border: 1px solid #46b39a; border-radius: 999px; background: #123b34; color: #fff; padding: 10px 15px; box-shadow: 0 8px 30px #0008; }
      .panel { position: fixed; z-index: 2147483645; right: 16px; top: 84px; width: min(370px, calc(100vw - 32px)); max-height: min(720px, calc(100vh - 100px)); display: flex; flex-direction: column; overflow: hidden; border: 1px solid #36534f; border-radius: 14px; background: #152321; color: #edf2f7; box-shadow: 0 14px 45px #0009; }
      [hidden] { display: none !important; }
      header { display: flex; justify-content: space-between; align-items: start; gap: 12px; padding: 15px 16px 12px; border-bottom: 1px solid #314440; }
      .eyebrow { font-size: 11px; text-transform: uppercase; letter-spacing: .1em; color: #8bd6c5; font-weight: bold; }
      h2 { margin: 3px 0 0; font-size: 17px; line-height: 1.25; color: #fff; }
      .controls { display: flex; gap: 5px; }
      .controls button { border: 0; border-radius: 7px; background: #29433e; color: #eaf9f5; min-width: 29px; height: 29px; }
      .controls button:hover, .launcher:hover { background: #346b5f; }
      .summary { display: flex; justify-content: space-between; gap: 8px; padding: 10px 16px; color: #b7c9c5; border-bottom: 1px solid #314440; font-size: 12px; }
      .status { padding: 10px 16px; color: #a8bdb7; font-size: 12px; }
      .list { min-height: 0; overflow-y: auto; padding: 0 12px 8px; }
      article { padding: 11px 4px; border-top: 1px solid #30413d; }
      article:first-child { border-top: 0; }
      .rowtop, .metrics { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
      .badge { display: inline-block; border-radius: 5px; padding: 2px 6px; background: #344944; color: #e7f6f0; font-size: 12px; font-weight: bold; }
      .badge.completed { background: #164637; color: #83e2b2; }
      .badge.declined, .badge.expired { background: #503432; color: #f4aaa1; }
      .badge.countered { background: #4e4327; color: #f0d58c; }
      time { color: #9eb3ae; font-size: 11px; text-align: right; }
      .metrics { margin-top: 8px; font-size: 12px; }
      .metrics span { color: #bacac6; }
      .metrics strong { font-size: 13px; color: #e9f4ef; }
      .metrics strong.win { color: #82dfaa; }
      .metrics strong.loss { color: #ef9b95; }
      .details { margin-top: 7px; color: #b8c9c5; font-size: 12px; }
      .details summary { cursor: pointer; }
      .details p { margin: 5px 0; overflow-wrap: anywhere; }
      .details a { color: #91d9c8; }
      footer { padding: 9px 16px; border-top: 1px solid #314440; color: #8fa8a1; font-size: 11px; }
    </style>
    <button class="launcher" type="button" hidden>Trade history</button>
    <section class="panel" aria-label="Trade history">
      <header>
        <div><div class="eyebrow">RoMemory</div><h2>Your history with <span class="partner">this trader</span></h2></div>
        <div class="controls"><button class="refresh" type="button" title="Refresh history" aria-label="Refresh history">↻</button><button class="close" type="button" title="Collapse" aria-label="Collapse">×</button></div>
      </header>
      <div class="summary"><span class="count">0 past trades</span><span>Newest first</span></div>
      <div class="status" role="status">Finding the current trader…</div>
      <div class="list"></div>
      <footer>Current Rolimons values and RAP. Robux is shown before fees.</footer>
    </section>`;

  const $ = selector => shadow.querySelector(selector);
  const panel = $(".panel");
  const launcher = $(".launcher");
  const list = $(".list");
  const status = $(".status");
  const count = $(".count");
  const partnerName = $(".partner");
  const entries = new Map();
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

  function showStatus(message) {
    status.textContent = message;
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
    // roblox swaps this pane around a lot, so check the visible profile links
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
    return value == null ? "—" : `${value > 0 ? "+" : ""}${number.format(value)}`;
  }

  function badgeClass(label) {
    return ["completed", "declined", "expired", "countered"].includes(label.toLowerCase()) ? label.toLowerCase() : "";
  }

  function makeEntry(entry) {
    const article = document.createElement("article");
    const top = document.createElement("div");
    top.className = "rowtop";
    const badge = document.createElement("span");
    badge.className = `badge ${badgeClass(entry.label)}`;
    badge.textContent = entry.label;
    const time = document.createElement("time");
    time.textContent = dateText(entry);
    top.append(badge, time);

    const metrics = document.createElement("div");
    metrics.className = "metrics";
    const value = document.createElement("strong");
    value.textContent = "Value —";
    const rap = document.createElement("strong");
    rap.textContent = "RAP —";
    metrics.append(value, rap);

    const details = document.createElement("details");
    details.className = "details";
    const summary = document.createElement("summary");
    summary.textContent = "Trade details";
    const gave = document.createElement("p");
    const got = document.createElement("p");
    const id = document.createElement("p");
    id.textContent = `Trade #${entry.id}`;
    details.append(summary, gave, got, id);
    article.append(top, metrics, details);
    entry.ui = { article, badge, value, rap, gave, got, summary };
    return article;
  }

  function redraw() {
    const ordered = [...entries.values()].sort((a, b) => b.timestamp - a.timestamp || b.id - a.id);
    const fragment = document.createDocumentFragment();
    for (const entry of ordered) fragment.append(entry.ui?.article ?? makeEntry(entry));
    list.replaceChildren(fragment);
    count.textContent = `${entries.size} past trade${entries.size === 1 ? "" : "s"}`;
  }

  function paintMetric(node, label, value) {
    node.textContent = `${label} ${deltaText(value)}`;
    node.className = value == null || value === 0 ? "" : value > 0 ? "win" : "loss";
  }

  function paintDetails(entry, data) {
    const ui = entry.ui;
    if (!ui) return;
    if (data.label) {
      entry.label = data.label;
      ui.badge.className = `badge ${badgeClass(data.label)}`;
      ui.badge.textContent = data.label;
    }
    if (!data.score) {
      ui.summary.textContent = "Trade details unavailable";
      return;
    }
    paintMetric(ui.value, "Value", data.score.valueDelta);
    paintMetric(ui.rap, "RAP", data.score.rapDelta);
    const given = data.score.gave.names.join(", ") || "No items";
    const received = data.score.got.names.join(", ") || "No items";
    ui.gave.textContent = `You gave: ${given}${data.score.gave.robux ? ` + ${number.format(data.score.gave.robux)} Robux` : ""}`;
    ui.got.textContent = `You got: ${received}${data.score.got.robux ? ` + ${number.format(data.score.got.robux)} Robux` : ""}`;
  }

  async function loadHistory(partnerId, activeTradeId) {
    const thisRun = ++run;
    entries.clear();
    redraw();
    partnerName.textContent = `Trader #${partnerId}`;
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
          showStatus(`Checked ${number.format(checked)} trades · ${entries.size} with this trader…`);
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
      showStatus(incomplete ? `Scan stopped: ${failure}` : "No previous trades found with this trader.");
      return;
    }
    showStatus(incomplete ? `Partial history: ${failure} Loading trade details…` : "Loading trade details and current values…");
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
          if (thisRun === run) entry.ui.summary.textContent = "Could not load trade details";
        }
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    if (thisRun !== run) return;
    if (incomplete) showStatus(`Partial history: ${failure}`);
    else if (detailErrors) showStatus(`${detailErrors} trade detail${detailErrors === 1 ? "" : "s"} could not be loaded.`);
    else showStatus(`All ${number.format(checked)} visible trades checked.`);
  }

  async function detectContext(force = false) {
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
        return;
      }
      const key = `${myId}:${partnerId}:${activeTradeId ?? ""}`;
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
    // react can move a bunch of nodes at once, one check is enough
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      detectContext();
    }, 250);
  }

  $(".refresh").addEventListener("click", () => detectContext(true));
  $(".close").addEventListener("click", () => {
    panel.hidden = true;
    launcher.hidden = false;
  });
  launcher.addEventListener("click", () => {
    launcher.hidden = true;
    panel.hidden = false;
  });
  new MutationObserver(scheduleDetect).observe(document.body, { childList: true, subtree: true });
  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      scheduleDetect();
    }
  }, 1000);
  let lastUrl = location.href;
  detectContext();
})();
