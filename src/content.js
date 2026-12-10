(() => {
  const host = document.createElement("div");
  host.id = "romemory-root";
  host.hidden = true;
  const shadow = host.attachShadow({ mode: "closed" });
  shadow.innerHTML = `
    <style>
      :host {
        display: block;
        color: #f7f7f8;
        font-size: clamp(14px, .9vw, 16px);
        line-height: 1.4;
        --rm-line: #3c3e44;
        --rm-card: #2d2f30;
        --rm-tile: #3a3c43;
        --rm-muted: #b9bcc5;
        --rm-item-width: 118px;
      }
      :host([hidden]) { display: none; }
      :host([data-light="true"]) {
        color: #24262c;
        --rm-line: #d8dbe2;
        --rm-card: #dee1e3;
        --rm-tile: #e5e7eb;
        --rm-muted: #626775;
      }
      * { box-sizing: border-box; }
      button { font: inherit; cursor: pointer; }
      .shell { width: 100%; }
      :host([data-place="bottom"]) .shell { border-top: 1px solid var(--rm-line); padding-top: 18px; }
      .heading { display: flex; align-items: start; justify-content: space-between; gap: 16px; margin-bottom: 12px; }
      .tag { color: var(--rm-muted); font-size: 12px; font-weight: 700; letter-spacing: .07em; text-transform: uppercase; }
      h2 { margin: 3px 0 0; font-size: 21px; line-height: 1.2; font-weight: 700; color: inherit; }
      .resultCount { margin: 5px 0 0; color: var(--rm-muted); font-size: 14px; }
      .controls { display: flex; gap: 8px; flex: none; }
      .controls button { border: 0; border-radius: 0; padding: 7px 10px; background: var(--rm-card); color: inherit; font-size: 13px; }
      .controls button:hover { filter: brightness(1.2); }
      .historyList { max-height: min(780px, calc(100vh - 205px)); overflow-y: auto; padding-right: 5px; }
      .historyRow { display: flex; align-items: center; gap: 13px; width: 100%; min-height: 80px; padding: 10px 12px; border: 0; border-bottom: 1px solid var(--rm-line); background: transparent; color: inherit; text-align: left; }
      .historyRow:hover, .historyRow:focus-visible { background: var(--rm-card); outline: none; }
      .avatar { display: flex; flex: none; align-items: center; justify-content: center; width: 50px; height: 50px; border-radius: 50%; overflow: hidden; background: var(--rm-tile); color: var(--rm-muted); font-size: 17px; font-weight: 700; }
      .avatar img { width: 100%; height: 100%; object-fit: cover; }
      .rowPerson { flex: 1; min-width: 0; }
      .rowName { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 16px; font-weight: 700; }
      .rowStatus { display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 3px 7px; border-radius: 7px; background: #454750; color: #fff; font-size: 13px; font-weight: 700; line-height: 1.2; vertical-align: middle; }
      .rowStatus.completed { background: #247d54; }
      .rowStatus.declined, .rowStatus.expired { background: #a34d50; }
      .rowStatus.countered { background: #866e2e; }
      .rowRight { flex: none; min-width: 104px; text-align: right; }
      .rowTime { display: block; margin-bottom: 4px; font-size: 12px; }
      .rowValues { display: flex; align-items: stretch; justify-content: flex-end; gap: 8px; }
      .rowBar { flex: none; width: 12px; min-height: 44px; border-radius: 7px 0 0 0; background: #72757d; }
      .rowBar.win { background: #20d742; }
      .rowBar.loss { background: #d72020; }
      .rowAmounts { display: flex; flex-direction: column; min-width: 67px; font-size: 15px; font-weight: 700; line-height: 22px; }
      .rowAmounts span + span { border-top: 1px solid var(--rm-line); }
      .list { max-height: min(780px, calc(100vh - 205px)); overflow-y: auto; padding-right: 5px; }
      .card { margin: 0 0 8px; padding: 15px; background: var(--rm-card); overflow: hidden; }
      .cardTop { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .cardStart { display: flex; align-items: center; gap: 7px; min-width: 0; }
      .backArrow { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 24px; height: 24px; padding: 0; border: 0; background: transparent; color: inherit; }
      .backArrow svg { width: 16px; height: 16px; }
      .backArrow:hover { background: var(--rm-tile); }
      .backArrow:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
      .badge { padding: 4px 7px; background: #41434c; color: #fff; font-size: 13px; font-weight: 700; }
      .badge.completed { background: #175e42; color: #b5f5d1; }
      .badge.declined, .badge.expired { background: #703b3c; color: #ffe0df; }
      .badge.countered { background: #695423; color: #fff1bd; }
      time { color: var(--rm-muted); font-size: 12px; }
      .metrics { display: flex; gap: 8px; font-size: clamp(16px, 1vw, 20px); font-weight: 400; }
      .metric { display: flex; align-items: center; justify-content: center; flex: 1; min-width: 0; min-height: 38px; padding: 5px 7px; background: var(--rm-tile); color: inherit; text-align: center; }
      .metric svg { flex: none; width: 24px; height: 24px; margin-right: 3px; }
      .metric.win svg { color: #20d742; }
      .metric.loss svg { color: #d72020; transform: rotate(180deg); }
      .metricText { font-weight: 400; overflow-wrap: anywhere; }
      .preview { display: flex; flex-direction: column; gap: 14px; margin-top: 14px; }
      .sideLabel { margin-bottom: 9px; color: inherit; font-size: clamp(18px, 1.05vw, 20px); font-weight: 700; line-height: 1.2; }
      .tiles { display: flex; align-items: stretch; gap: 8px; min-height: 80px; overflow-x: auto; padding-bottom: 5px; scrollbar-width: thin; }
      .asset { flex: 0 0 var(--rm-item-width); min-width: 0; }
      .thumb { display: flex; align-items: center; justify-content: center; flex: none; width: calc(var(--rm-item-width) - 10px); height: calc(var(--rm-item-width) - 10px); background: var(--rm-tile); color: var(--rm-muted); font-size: 14px; overflow: hidden; }
      .assetName { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; max-height: 2.5em; margin: 6px 0 4px; overflow: hidden; color: inherit; font-size: clamp(15px, .9vw, 17px); font-weight: 700; line-height: 1.25; }
      .assetPrice { display: flex; align-items: center; gap: 4px; color: inherit; font-size: clamp(13px, .75vw, 15px); white-space: nowrap; }
      .assetPrice strong { color: inherit; font-weight: 700; }
      .assetPrice .symbol { display: block; flex: none; width: 16px; height: 16px; }
      .assetPrice .symbol.roli { color: #0084dd; }
      .roliLink { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 20px; height: 20px; margin-left: 1px; color: inherit; }
      .roliLink:hover { opacity: .65; }
      .roliLink:focus-visible { outline: 2px solid currentColor; outline-offset: 1px; }
      .thumb img { width: 100%; height: 100%; object-fit: contain; }
      .thumb.cash { font-size: 28px; font-weight: 700; }
      .extra { color: var(--rm-muted); font-size: 13px; white-space: nowrap; }
      [hidden] { display: none !important; }
      :host([data-compact="true"]) .heading { flex-wrap: wrap; }
      :host([data-compact="true"]) .controls { width: 100%; justify-content: flex-end; }
      :host([data-compact="true"]) .metrics { font-size: 14px; }
      @media (max-width: 520px) {
        .heading { flex-wrap: wrap; }
      }
    </style>
    <section class="shell" aria-label="RoMemory trade history">
      <div class="heading">
        <div><div class="tag">RoMemory</div><h2>Previous trades with <span class="partner">this trader</span></h2><p class="resultCount" role="status">0 Results</p></div>
        <div class="controls"><button class="openAll" type="button">Open all trades</button><button class="toggle" type="button" aria-expanded="true">Hide</button></div>
      </div>
      <div class="body">
        <div class="historyList"></div>
        <div class="list" hidden></div>
      </div>
    </section>`;

  const $ = selector => shadow.querySelector(selector);
  const list = $(".list");
  const historyList = $(".historyList");
  const count = $(".resultCount");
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
  let viewMode = "list";
  let selectedHistoryId = null;
  let partnerAvatarUrl = null;
  let robuxSprite = null;
  let pendingTrade = null;
  let lastReadyTradeId = null;
  let lastReadyDetail = null;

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
    if (message) count.title = message;
    else count.removeAttribute("title");
  }

  function mount() {
    const app = document.querySelector("#trades-web-app");
    const counter = app?.querySelector(".trade-request-react");
    const countering = !!counter?.getClientRects().length;
    const target = countering ? counter : [
      ".trades-list-detail", ".trade-list-detail", ".trade-list-detail-offer"
    ].flatMap(selector => [...(app?.querySelectorAll(selector) ?? [])])
      .find(node => node.getClientRects().length && !node.closest(".trade-row"));
    if (!target) {
      host.remove();
      return;
    }
    const rect = target.getBoundingClientRect();
    const offers = [...target.querySelectorAll(".trade-list-detail-offer, .trade-request-window-offer")]
      .filter(node => node.getClientRects().length)
      .map(node => node.getBoundingClientRect());
    const left = offers.length && !countering ? Math.min(...offers.map(offer => offer.left)) : rect.left;
    const right = offers.length && !countering ? Math.max(...offers.map(offer => offer.right)) : rect.right;
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const sideLeft = right + 16;
    const sideWidth = Math.min(580, viewportWidth - sideLeft - 16);
    const beside = !countering && sideWidth >= 480;
    const bottomLeft = Math.max(16, Math.min(left, viewportWidth - 776));
    const x = beside ? sideLeft : bottomLeft;
    const width = beside ? sideWidth : Math.min(760, viewportWidth - bottomLeft - 16);
    const y = beside ? rect.top : rect.bottom + 22;
    // keep this out of the roblox layout so it doesnt squish the trade pane
    if (host.parentElement !== document.body) document.body.append(host);
    host.style.position = "absolute";
    host.style.left = Math.round(x + window.scrollX) + "px";
    host.style.top = Math.round(y + window.scrollY) + "px";
    host.style.width = Math.max(0, Math.round(width)) + "px";
    host.style.setProperty("--rm-item-width", Math.max(96, Math.min(150, Math.floor((width - 60) / 4))) + "px");
    host.style.zIndex = "10";
    host.dataset.place = beside ? "side" : "bottom";
    host.dataset.compact = width < 520 ? "true" : "false";
    host.style.fontFamily = getComputedStyle(target).fontFamily;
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

  function visibleTradeDetail() {
    const app = document.querySelector("#trades-web-app");
    return [...(app?.querySelectorAll(".trade-request-react, .trades-list-detail, .trade-list-detail") ?? [])]
      .find(node => node.getClientRects().length && !node.closest(".trade-row")) ?? null;
  }

  function detailSnapshot(detail) {
    return {
      node: detail,
      html: detail ? [...detail.querySelectorAll(".trade-list-detail-offer, .trade-request-window-offer")]
        .map(offer => offer.outerHTML).join("") : ""
    };
  }

  function tradeDetailReady(tradeId) {
    const detail = visibleTradeDetail();
    if (!detail) return false;
    const detailId = Number(detail.getAttribute("rolimonsTradeId") ?? detail.getAttribute("data-trade-id"));
    if (Number.isSafeInteger(detailId) && detailId > 0 && detailId !== tradeId) return false;
    const offers = [...detail.querySelectorAll(".trade-list-detail-offer, .trade-request-window-offer")]
      .filter(offer => offer.getClientRects().length);
    if (offers.length < 2 || detail.querySelector("[aria-busy='true'], [role='progressbar']")) return false;
    if (!detail.querySelector("a[href*='/users/']")) return false;
    if (pendingTrade?.id === tradeId) {
      const now = detailSnapshot(detail);
      if (now.node === pendingTrade.before.node && now.html === pendingTrade.before.html && !pendingTrade.offerChanged) return false;
    }
    return true;
  }

  function stopHistory() {
    if (!currentKey) return;
    currentKey = "";
    run++;
    entries.clear();
    redraw();
  }

  function dateText(entry) {
    const stamp = Date.parse(entry.updated ?? entry.created ?? "");
    return Number.isFinite(stamp) ? date.format(stamp) : "Date unknown";
  }

  function deltaText(value) {
    return value == null ? "—" : (value > 0 ? "+" : "") + number.format(value);
  }

  function priceText(value) {
    return value == null ? "—" : number.format(value);
  }

  function getRobuxSprite() {
    if (robuxSprite !== null) return robuxSprite || null;
    let source = document.querySelector("#trades-web-app .icon-robux-16x16:not(.icon-rolimons), #trades-web-app .icon-robux-white-16x16");
    const temporary = !source;
    if (!source) {
      source = el("span", "icon-robux-16x16");
      source.style.position = "absolute";
      source.style.visibility = "hidden";
      document.body.append(source);
    }
    const style = getComputedStyle(source);
    const image = style.backgroundImage;
    const mask = style.maskImage;
    if ((image && image !== "none") || (mask && mask !== "none")) {
      robuxSprite = {
        width: Number.parseFloat(style.width) >= 16 ? style.width : "16px",
        height: Number.parseFloat(style.height) >= 16 ? style.height : "16px",
        backgroundImage: image,
        backgroundPosition: style.backgroundPosition,
        backgroundSize: style.backgroundSize,
        backgroundRepeat: style.backgroundRepeat,
        backgroundOrigin: style.backgroundOrigin,
        backgroundClip: style.backgroundClip,
        backgroundColor: style.backgroundColor,
        maskImage: mask,
        maskPosition: style.maskPosition,
        maskSize: style.maskSize,
        maskRepeat: style.maskRepeat
      };
    } else robuxSprite = false;
    if (temporary) source.remove();
    return robuxSprite;
  }

  function symbol(kind) {
    if (kind === "robux") {
      const sprite = getRobuxSprite();
      if (sprite) {
        const icon = el("span", "symbol robuxIcon");
        Object.assign(icon.style, sprite);
        return icon;
      }
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("symbol", kind);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    if (kind === "roli") {
      path.setAttribute("d", "M13.673 5.8788 2.7595.6486v4.7082l1.4069-.6757 2.4944 1.1954-3.9013 1.8696v3.7077l8.1365 3.8975-4.9946-5.748 7.7716-3.7245Z");
      path.setAttribute("fill", "currentColor");
    } else if (kind === "link") {
      path.setAttribute("d", "M8.25 2.75h-5.5v10.5h10.5v-5.5m0-5-5.5 5.5m3-6.5h3.5v3.5");
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "currentColor");
      path.setAttribute("stroke-width", "1.5");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
    } else {
      path.setAttribute("d", "M8 1 14 4.5v7L8 15l-6-3.5v-7Zm0 2L3.8 5.5v5L8 13l4.2-2.5v-5ZM6 6h4v4H6Z");
      path.setAttribute("fill", "currentColor");
      path.setAttribute("fill-rule", "evenodd");
    }
    svg.append(path);
    return svg;
  }

  function rolimonsLink(item) {
    if (!item.id) return null;
    const link = el("a", "roliLink");
    link.href = "https://www.rolimons.com/" + (item.bundle ? "bundle/" : "item/") + item.id;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.title = "Open on Rolimons";
    link.setAttribute("aria-label", "Open " + item.name + " on Rolimons");
    link.append(symbol("link"));
    link.addEventListener("click", event => event.stopPropagation());
    return link;
  }

  function badgeClass(label) {
    return ["completed", "declined", "expired", "countered"].includes(label.toLowerCase()) ? label.toLowerCase() : "";
  }

  function sideHeading(entry, side) {
    const finished = entry.label === "Completed";
    const ended = ["Declined", "Expired", "Countered", "Inactive"].includes(entry.label);
    if (side === "gave") return finished ? "Items you gave" : ended ? "Items you would have given" : "Items you will give";
    return finished ? "Items you received" : ended ? "Items you would have received" : "Items you will receive";
  }

  function setSideHeadings(entry) {
    entry.ui.gaveLabel.textContent = sideHeading(entry, "gave");
    entry.ui.gotLabel.textContent = sideHeading(entry, "got");
  }

  function setStatusBadge(entry) {
    entry.ui.badge.className = "badge " + badgeClass(entry.label);
    entry.ui.badge.textContent = entry.label;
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
    preview.replaceChildren();
    if (!offer) {
      preview.append(el("span", "extra", "Loading items…"));
      return;
    }
    if (!offer.items.length && !offer.robux) preview.append(el("span", "extra", "No items"));
    for (const item of offer.items) {
      const card = el("div", "asset");
      card.title = item.name;
      const rap = el("div", "assetPrice");
      rap.title = "Roblox recent average price";
      rap.setAttribute("aria-label", "Roblox RAP: " + priceText(item.rap));
      rap.append(symbol("robux"), el("strong", "", priceText(item.rap)));
      const roli = el("div", "assetPrice roli");
      roli.title = item.rolimonsValue == null ? "No Rolimons value; trade totals use RAP" : "Rolimons value";
      roli.setAttribute("aria-label", "Rolimons value: " + priceText(item.rolimonsValue));
      roli.append(symbol("roli"), el("strong", "", priceText(item.rolimonsValue)));
      const link = rolimonsLink(item);
      if (link) roli.append(link);
      card.append(thumb(item), el("div", "assetName", item.name), rap, roli);
      preview.append(card);
    }
    if (offer.robux) {
      const cash = el("div", "asset");
      cash.append(el("span", "thumb cash", "R$"), el("div", "assetName", "Robux"), el("div", "assetPrice", "R$ " + number.format(offer.robux)));
      preview.append(cash);
    }
  }

  function makeEntry(entry) {
    const card = el("article", "card");
    const top = el("div", "cardTop");
    const start = el("span", "cardStart");
    const back = el("button", "backArrow");
    back.type = "button";
    back.title = "Back to trade list";
    back.setAttribute("aria-label", "Back to trade list");
    back.hidden = viewMode !== "single";
    const arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    arrow.setAttribute("viewBox", "0 0 16 16");
    arrow.setAttribute("aria-hidden", "true");
    const stroke = document.createElementNS("http://www.w3.org/2000/svg", "path");
    stroke.setAttribute("d", "m10 3.5-4.5 4.5L10 12.5");
    stroke.setAttribute("fill", "none");
    stroke.setAttribute("stroke", "currentColor");
    stroke.setAttribute("stroke-width", "1.7");
    stroke.setAttribute("stroke-linecap", "round");
    stroke.setAttribute("stroke-linejoin", "round");
    arrow.append(stroke);
    back.append(arrow);
    back.addEventListener("click", () => {
      viewMode = "list";
      selectedHistoryId = null;
      updateView();
    });
    const badge = el("span", "badge " + badgeClass(entry.label), entry.label);
    start.append(back, badge);
    top.append(start, el("time", "", dateText(entry)));
    const metrics = el("div", "metrics");
    const rap = el("span", "metric", "RAP —");
    const value = el("span", "metric", "Value —");
    metrics.append(rap, value);
    const preview = el("div", "preview");
    const gave = el("div");
    const got = el("div");
    const gaveLabel = el("div", "sideLabel");
    const gotLabel = el("div", "sideLabel");
    const gavePreview = el("div", "tiles");
    const gotPreview = el("div", "tiles");
    gave.append(gaveLabel, gavePreview);
    got.append(gotLabel, gotPreview);
    preview.append(gave, metrics, got);
    card.append(top, preview);
    entry.ui = { card, back, badge, value, rap, gaveLabel, gotLabel, gavePreview, gotPreview };
    setStatusBadge(entry);
    setSideHeadings(entry);
    renderOffer(entry, "gave");
    renderOffer(entry, "got");
    if (entry.score) {
      paintMetric(value, "Value", entry.score.valueDelta, entry.score.valuePercent);
      paintMetric(rap, "RAP", entry.score.rapDelta, entry.score.rapPercent);
    }
    return card;
  }

  function relativeAge(entry) {
    if (!entry.timestamp) return "Unknown";
    const hours = Math.max(0, Math.floor((Date.now() - entry.timestamp) / 3600000));
    if (hours < 1) return "Just now";
    if (hours < 24) return hours + " hour" + (hours === 1 ? "" : "s");
    const days = Math.floor(hours / 24);
    if (days < 30) return days + " day" + (days === 1 ? "" : "s");
    const months = Math.floor(days / 30);
    if (months < 12) return months + " month" + (months === 1 ? "" : "s");
    const years = Math.floor(days / 365);
    return years + " year" + (years === 1 ? "" : "s");
  }

  function paintRow(entry) {
    const ui = entry.rowUi;
    if (!ui) return;
    ui.name.textContent = entry.partnerName || "Trader";
    ui.status.textContent = entry.label;
    ui.status.className = "rowStatus " + badgeClass(entry.label);
    ui.time.textContent = relativeAge(entry);
    ui.avatar.replaceChildren();
    if (partnerAvatarUrl) {
      const image = el("img");
      image.src = partnerAvatarUrl;
      image.alt = "";
      ui.avatar.append(image);
    } else ui.avatar.textContent = (entry.partnerName || "?").slice(0, 1).toUpperCase();
    const gave = entry.score?.gave.value;
    const got = entry.score?.got.value;
    ui.gave.textContent = priceText(gave);
    ui.got.textContent = priceText(got);
    ui.bar.className = "rowBar" + (gave == null || got == null || gave === got ? "" : got > gave ? " win" : " loss");
    ui.row.title = entry.label + " · " + dateText(entry) + " · open trade details";
  }

  function makeRow(entry) {
    const row = el("button", "historyRow");
    row.type = "button";
    const avatar = el("span", "avatar");
    const person = el("span", "rowPerson");
    const name = el("span", "rowName");
    const badge = el("span", "rowStatus");
    person.append(name, badge);
    const right = el("span", "rowRight");
    const time = el("span", "rowTime");
    const values = el("span", "rowValues");
    const bar = el("span", "rowBar");
    const amounts = el("span", "rowAmounts");
    const gave = el("span");
    const got = el("span");
    amounts.append(gave, got);
    values.append(bar, amounts);
    right.append(time, values);
    row.append(avatar, person, right);
    row.addEventListener("click", () => {
      selectedHistoryId = entry.id;
      viewMode = "single";
      updateView();
      list.scrollTop = 0;
    });
    entry.rowUi = { row, avatar, name, status: badge, time, bar, gave, got };
    paintRow(entry);
    return row;
  }

  function updateView() {
    const showingList = viewMode === "list";
    historyList.hidden = !showingList;
    list.hidden = showingList;
    const button = $(".openAll");
    button.textContent = showingList ? "Open all trades" : "Show trade list";
    button.setAttribute("aria-pressed", String(!showingList));
    if (!showingList) {
      const ordered = [...entries.values()].sort((a, b) => b.timestamp - a.timestamp || b.id - a.id);
      const visible = viewMode === "single" ? ordered.filter(entry => entry.id === selectedHistoryId) : ordered;
      const fragment = document.createDocumentFragment();
      for (const entry of visible) {
        fragment.append(entry.ui?.card ?? makeEntry(entry));
        entry.ui.back.hidden = viewMode !== "single";
      }
      list.replaceChildren(fragment);
    }
  }

  function redraw() {
    const ordered = [...entries.values()].sort((a, b) => b.timestamp - a.timestamp || b.id - a.id);
    const fragment = document.createDocumentFragment();
    for (const entry of ordered) fragment.append(entry.rowUi?.row ?? makeRow(entry));
    historyList.replaceChildren(fragment);
    count.textContent = number.format(entries.size) + (entries.size === 1 ? " Result" : " Results");
    updateView();
  }

  function paintMetric(node, label, value, percent) {
    node.className = "metric" + (value == null || value === 0 ? "" : value > 0 ? " win" : " loss");
    const parts = [];
    if (value && Number.isFinite(value)) {
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("fill", "currentColor");
      path.setAttribute("d", "M15 20H9v-8H4.16L12 4.16L19.84 12H15v8Z");
      icon.append(path);
      parts.push(icon);
    }
    const amount = value === 0 ? "=" : deltaText(value);
    const percentage = percent == null ? "" : " (" + (percent > 0 ? "+" : "") + percent + "%)";
    parts.push(el("span", "metricText", amount + " " + label + percentage));
    node.replaceChildren(...parts);
  }

  function paintDetails(entry, data) {
    if (data.label && (data.label !== "Inactive" || !["Countered", "Declined", "Completed", "Expired"].includes(entry.label))) {
      entry.label = data.label;
    }
    if (!data.score) {
      paintRow(entry);
      if (entry.ui) {
        setStatusBadge(entry);
        setSideHeadings(entry);
      }
      return;
    }
    entry.score = data.score;
    paintRow(entry);
    if (!entry.ui) return;
    setStatusBadge(entry);
    setSideHeadings(entry);
    paintMetric(entry.ui.value, "Value", data.score.valueDelta, data.score.valuePercent);
    paintMetric(entry.ui.rap, "RAP", data.score.rapDelta, data.score.rapPercent);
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
      if (entry.score && entry.ui) {
        renderOffer(entry, "gave");
        renderOffer(entry, "got");
      }
    }
    return failed;
  }

  async function loadHistory(partnerId, activeTradeId) {
    const thisRun = ++run;
    viewMode = "list";
    selectedHistoryId = null;
    partnerAvatarUrl = null;
    entries.clear();
    list.replaceChildren();
    redraw();
    partnerName.textContent = "Trader #" + partnerId;
    showStatus("Scanning your trade history…");
    let partnerUsername = "";
    call({ type: "profile", partnerId }).then(profile => {
      if (thisRun !== run) return;
      partnerName.textContent = profile.name;
      partnerUsername = profile.username;
      partnerAvatarUrl = profile.avatarUrl;
      for (const entry of entries.values()) {
        entry.partnerName = partnerUsername;
        paintRow(entry);
        if (entry.ui) setStatusBadge(entry);
      }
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
            if (trade.id !== activeTradeId && !entries.has(trade.id)) entries.set(trade.id, {
              ...trade, partnerId, partnerName: partnerUsername || trade.partnerName
            });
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
            if (entry.ui) {
              entry.ui.gavePreview.replaceChildren(el("span", "extra", "Details unavailable"));
              entry.ui.gotPreview.replaceChildren();
            }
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
    else showStatus("");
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
      const path = location.pathname;
      const profile = path.match(/\/users\/(\d+)\/trade(?:\/|$)/);
      const trade = path.match(/\/trades\/(\d+)(?:\/|$)/);
      const activeTradeId = trade ? Number(trade[1]) : selectedTradeId();
      if (activeTradeId && lastReadyTradeId && activeTradeId !== lastReadyTradeId && pendingTrade?.id !== activeTradeId) {
        pendingTrade = { id: activeTradeId, before: lastReadyDetail, offerChanged: false };
      }
      if (pendingTrade && pendingTrade.id !== activeTradeId) {
        stopHistory();
        host.hidden = true;
        return;
      }
      if (activeTradeId && !tradeDetailReady(activeTradeId)) {
        stopHistory();
        host.hidden = true;
        return;
      }
      if (activeTradeId) {
        lastReadyTradeId = activeTradeId;
        lastReadyDetail = detailSnapshot(visibleTradeDetail());
        pendingTrade = null;
      }
      mount();
      if (!myId || force) myId = (await call({ type: "identity", fresh: force })).id;
      if (thisDetect !== detect) return;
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
        stopHistory();
        partnerName.textContent = "this trader";
        showStatus("Open or select a trade to see your history with that person.");
        host.hidden = true;
        return;
      }
      host.hidden = false;
      const key = myId + ":" + partnerId + ":" + (activeTradeId ?? "");
      if (!force && key === currentKey) return;
      currentKey = key;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (key === currentKey && (!activeTradeId || tradeDetailReady(activeTradeId))) {
          loadHistory(partnerId, activeTradeId);
        }
      }));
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

  $(".openAll").addEventListener("click", () => {
    viewMode = viewMode === "list" ? "all" : "list";
    updateView();
    list.scrollTop = 0;
  });
  $(".toggle").addEventListener("click", event => {
    const body = $(".body");
    body.hidden = !body.hidden;
    event.currentTarget.textContent = body.hidden ? "Show" : "Hide";
    event.currentTarget.setAttribute("aria-expanded", String(!body.hidden));
  });
  document.addEventListener("click", event => {
    const row = event.target.closest?.("#trades-web-app .trade-row");
    const id = Number(row?.getAttribute("rolimonsTradeId") ?? row?.getAttribute("data-trade-id"));
    if (!Number.isSafeInteger(id) || id < 1 || id === selectedTradeId()) return;
    pendingTrade = { id, before: detailSnapshot(visibleTradeDetail()), offerChanged: false };
    stopHistory();
    host.hidden = true;
    scheduleDetect();
  }, true);
  new MutationObserver(records => {
    if (pendingTrade?.before.node && records.some(record => record.type !== "attributes" &&
      pendingTrade.before.node.contains(record.target) &&
      record.target.closest?.(".trade-list-detail-offer, .trade-request-window-offer"))) {
      pendingTrade.offerChanged = true;
    }
    scheduleDetect();
  }).observe(document.body, {
    childList: true, characterData: true, attributes: true,
    attributeFilter: ["aria-busy", "aria-selected", "class"], subtree: true
  });
  window.addEventListener("resize", scheduleDetect);
  window.addEventListener("scroll", scheduleDetect, { passive: true });
  let lastUrl = location.href;
  setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      scheduleDetect();
    }
  }, 1000);
  detectContext();
})();
