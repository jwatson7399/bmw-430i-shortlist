# BMW 430i shortlist

Live page: https://jwatson7399.github.io/bmw-430i-shortlist/

This repo and its history are public. Never add names, loan offers, income, insurance quotes, or any token or password.

| File | What it holds |
|---|---|
| cars.json | One entry per car. The cards, chart and head to head all read it. |
| index.html | Page layout and cards |
| compare.js | Monthly cost chart, head to head and the new 430i baseline |
| photos/ | Listing photos, one folder per car id |

## Rules
- Every car needs real listing photos of that exact VIN. If none can be found, leave the car off the page.
- When compare.js changes, change the number after `compare.js?v=` in index.html so browsers load the new copy.
- Pull the latest main before every edit. Change only what is needed.
- Log each change in the Agent Log.
- Label estimates and unconfirmed facts. No em dashes.
- To add a car, add an entry to cars.json. The chart picks it up on its own.

## Optional fields in cars.json
These make the comparison more exact. Without them, the page falls back to an assumption or shows "Not listed".
- `inService`: month the warranty started, like "2026-02"
- `blackTrim`: "Yes" or "No", checked against the photos
- `alert`: short warning shown at the top of the head to head
- `otdQuote`: date of a written dealer quote, like "12/22/26". Use it only when `otd` is that quote, so the card stops calling it an estimate

## My top 3
The viewer's top 3 is saved in their own browser, not in this repo. Those cars open first, then the rest follow `rank` in cars.json.
