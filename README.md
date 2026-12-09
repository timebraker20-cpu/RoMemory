# RoMemory

## Install

1. Open `chrome://extensions`, `edge://extensions`, or `opera://extensions`.
2. Enable Developer mode.
3. Click **Load unpacked** and pick this folder.
4. Sign in to Roblox and open a trade page. Your history shows beside past trade details when there is room, or below the trade on smaller screens and while countering. Click a history row to see that trade. **Open all trades** shows every full trade card; **Show trade list** brings the list back.

No build step needed.

## What it shows

- Past trades with the person you're trading with, newest first. The list uses their avatar and shows what you gave and got, with a green or red strip for the value difference. This includes sent, received, countered, declined, completed and expired trades. If Roblox only says inactive, RoMemory does too.
- Each item shows its Roblox RAP and Rolimons value below the image. The small link beside the Rolimons value opens that item's Rolimons page. The RAP and Value bars sit between the two item sides and show the difference and win/loss percentage from your side. RoValk isn't required. If an item has no Rolimons value, its trade total uses RAP instead and the item shows a dash.

## Read only

The code only makes GET requests. The history rows only open details inside RoMemory. There are no send, accept, counter or decline requests, no CSRF token handling and no automated trade clicks. RoMemory doesn't store your trade history or send analytics.

An extension with access to Roblox could add trade actions in a future update, so check updates before installing them.

## Limits

- Values and RAP are current, not what the items were worth when the trade happened. Robux is shown before fees.
- Large histories can take a while. If Roblox rate limits the scan or an API call fails, the panel marks the result as partial.
- Roblox may only show a trade's latest status, so earlier steps in a counter chain may be missing.
- Roblox trade details do not always identify who declined, accepted, or countered. RoMemory only says "by you" or "by username" when that information is available.

## Sources

- [Roblox trade API reference](https://create.roblox.com/docs/cloud/reference/features/trades)
- [RoValk's public source](https://github.com/KDJDEV/RoValk) for the item feed, trade format and Rolimons icon shapes. Its license is in [LICENSES/RoValk.txt](LICENSES/RoValk.txt).
