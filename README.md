# AdminUI Prediction Markets Mockup — V2

Static HTML prototype of AdminUI/Ledgie screens for event contracts and prediction markets. Built from the [Whimsical spec board](https://whimsical.com/alpacasworkspace/event-contract-adminui-mockup-24PX5kwuVP7QToQTYLm3Wa) and Kalshi audit files for account **324763648** (trade date **2026-08-27**).

Replaces V1 (generic placeholder screens) with Whimsical-driven changes only — sidebar includes **only screens with proposed updates**.

## Open locally

```bash
open "/Users/nicholas.tulenko/.agents/skills/alpaca/Projects/event-contract-adminui-mockup/index.html"
```

## Screens included

| Screen | Key V2 changes |
|--------|----------------|
| **Position Recon** | Asset class tabs; Event Outcome column; Kalshi position snapshot comparison |
| **Realtime FCM Trade Reconciliation** | Renamed from Trade Capture; trade reports, matching gauge, unmatched dual-panel, matched archive |
| **Security Master** | Event Contracts tab; Description, Series, Event, Market, Category, Active, Tradable, Settlement; CUSIP = symbol |
| **Regulatory Fees** | Exchange Fee, Subtype = Prediction Market, $0.01/contract |
| **Reconciliation** | Prediction Markets EOD overhaul — 5 tabs: Cash, Position, Trade, Settlement, Ledger Contra-Post |
| **Reports** | New FCM tab listing Kalshi audit files |

## Settlement recon break

Ledgie/AdminUI do not yet post settlements. The prototype shows a **settlement recon break** for two INXU YES contracts:

- Trades at 07:56 ET on 2026-08-27 (from `trade_audit_fp`)
- Kalshi settlement at 10:02 ET with $0 YES payout — markets resolved **No** (from `settlement_audit_fp`)
- Ledgie side: **Not posted** → payout diff = Break
- Position recon: Ledgie still shows 1 contract each; Kalshi EOD snapshot shows 0

Hover **i** icons on headers and callouts for rationale.

## Data sources

Audit files copied to `data/`:

- `trade_audit_fp_20260827 (2).csv`
- `settlement_audit_fp_20260827 (3).csv`
- `position_snapshot_fp_20260827.csv`
- `ledger_audit_fp_20260827 (1).csv`
- `account_snapshot_20260827 (1).csv`

Parsed values live in `assets/js/data.js`.

## Updating from Whimsical

1. Edit the Whimsical board (screenshots + CHANGES + WHY stickies).
2. Tell the agent: *"Update V2 HTML from the Whimsical board."*
3. Agent reads board via MCP and updates `data.js` / `pages.js`.

## Share externally

`Projects/` is gitignored. For GitHub Pages or Railway, publish this folder as its own repo (see V1 README deploy section).
