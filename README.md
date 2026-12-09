# RoMemory

A small browser extension that shows your previous trades with the person on the current Roblox trade page. It scans inbound, outbound, completed, and inactive trades; sorts matches newest first; and shows what you gave and got. Recognized statuses include sent, received, countered, declined, completed, and expired. If Roblox only says a trade is inactive, the extension says **Inactive** rather than guessing why.

Value and RAP differences are from **your** side of each trade. The extension reads the same current Rolimons item feed that RoValk uses. RoValk doesn't expose its private extension storage to other extensions, so installing RoValk is optional. When the feed is unavailable, Roblox's RAP from the trade detail is used where possible. Missing prices stay blank.

## Install locally

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable Developer mode.
3. Choose **Load unpacked** and select this repository folder.
4. Sign in to Roblox, then open a trade page or a user's trade window. The panel appears on the right. Use **×** to collapse it and **↻** to refresh.

There is no build step and no package installation. Run `node --test` if you want to check the data handling and request path.

## Read-only design

Every network request made by this extension is a GET to a fixed Roblox or Rolimons endpoint. It contains no send, accept, counter, or decline request; no CSRF token handling; and no trade button automation. The background script accepts only specific read requests from this extension's content script on `www.roblox.com`. It requests no cookie, tabs, scripting, or webRequest permission. There is no analytics or external account service.

Browser host access still gives extension code technical access to authenticated Roblox endpoints. No extension with that access can honestly promise that a future modified version is *incapable* of trading. This repository's current code has no trade action path; review updates before installing them.

## Data and limits

- The panel scans all pages Roblox returns, but it only loads trade details for the selected trader. A large history can take time, and Roblox rate limits or API errors can stop a scan. The panel then marks the result as partial.
- Values and RAP use **current** item data, not prices saved on the date of an old trade. Robux amounts are gross, before any platform fee.
- Roblox may report only the latest status for a trade. A counter is labeled **Countered** when Roblox reports that status; the extension cannot reconstruct every past step of a counter chain from a final trade record.
- No trade history is stored by this extension. It requests data only while you have a trade page open or press refresh.

## Sources

- [Roblox trade API reference](https://create.roblox.com/docs/cloud/reference/features/trades)
- [RoValk's public source](https://github.com/KDJDEV/RoValk), consulted for item feed and trade format compatibility. This project does not copy RoValk code.

This project is not affiliated with Roblox, RoValk, or Rolimons.
