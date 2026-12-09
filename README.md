# RoMemory

Ever open a Roblox trade and wonder if you've traded with that person before? RoMemory adds a history panel to the trade page so you can check without digging through your trade lists.

It looks through your inbound, outbound, completed and inactive trades, then shows the ones with that trader from newest to oldest. Each entry shows what you gave and got, plus a status like sent, countered, declined or completed. If Roblox just calls a trade inactive, RoMemory won't guess why.

You'll also see the value and RAP difference from your side of the trade. RoMemory uses the same current Rolimons item feed as RoValk, but you don't need RoValk installed. If the feed isn't available, it uses Roblox RAP where it can. Unknown prices show as a dash instead of turning into a fake win or loss.

## Install

1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable Developer mode.
3. Click **Load unpacked** and pick this folder.
4. Sign in to Roblox and open a trade page or someone's trade window. The panel will show up on the right. **×** hides it and **↻** refreshes the history.

No build step or package install needed.

## Read only

RoMemory only makes GET requests to Roblox and Rolimons. There's no code for sending, accepting, countering or declining trades, no CSRF token handling and no trade button automation. It doesn't ask for cookie, tabs, scripting or webRequest permissions, and it doesn't send anything to an analytics service.

One honest caveat: an extension with access to Roblox could technically add trade actions in a future update. The code here doesn't have any, but it's still a good idea to look over updates before installing them.

## A few things to know

- The numbers use today's item values, not what the items were worth when an old trade happened. Robux is shown before fees.
- RoMemory checks every trade page Roblox returns, then loads full details only for trades with the selected person. Big histories can take a while. If Roblox rate limits the scan or an API call fails, you'll see that the history is partial.
- Roblox may only give the latest status for a trade. RoMemory can't rebuild every step of a counter chain from that final record.
- RoMemory doesn't save your trade history. It checks when you open a trade page or hit refresh.

## Sources

- [Roblox trade API reference](https://create.roblox.com/docs/cloud/reference/features/trades)
- [RoValk's public source](https://github.com/KDJDEV/RoValk) for the item feed and trade format. RoMemory doesn't copy RoValk code.

RoMemory isn't affiliated with Roblox, RoValk or Rolimons.
