# RoMemory

## Install

1. Open `chrome://extensions`, `edge://extensions`, or `opera://extensions`.
2. Enable Developer mode.
3. Click **Load unpacked** and pick this folder.
4. Sign in to Roblox and open a trade page. Your history shows below the trade details. Use **Hide** or **Refresh** at the top of that section.

No build step needed.

## What it shows

- Past trades with the person you're trading with, newest first. This includes sent, received, countered, declined, completed and expired trades. If Roblox only says inactive, RoMemory does too.
- Item images and what you gave and got, plus the value and RAP difference from your side. It uses current Rolimons data like RoValk does, but RoValk isn't required. If Rolimons is unavailable, it tries Roblox RAP. Missing prices show as a dash.

## Read only

The code only makes GET requests. There are no send, accept, counter or decline requests, no CSRF token handling and no automated trade clicks. RoMemory doesn't store your trade history or send analytics.

An extension with access to Roblox could add trade actions in a future update, so check updates before installing them.

## Limits

- Values and RAP are current, not what the items were worth when the trade happened. Robux is shown before fees.
- Large histories can take a while. If Roblox rate limits the scan or an API call fails, the panel marks the result as partial.
- Roblox may only show a trade's latest status, so earlier steps in a counter chain may be missing.

## Sources

- [Roblox trade API reference](https://create.roblox.com/docs/cloud/reference/features/trades)
- [RoValk's public source](https://github.com/KDJDEV/RoValk) for the item feed and trade format.
