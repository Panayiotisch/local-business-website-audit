# Website & missed-calls audit

A small website audit and calculator for local business owners. It helps you check whether customers can find your hours, see what you offer, and call you. It also helps put a dollar range on missed inquiries using your own assumptions.

## Demo

Open `index.html` and select **Try sample numbers**. The fictional example uses a restaurant with 30 weekly inquiries, 5 missed inquiries, a $120 average sale, and an assumption that 20–40% of missed inquiries might have bought if answered. The result is **$120–$240 in estimated weekly sales** and a **25/100** website score. The sample passes the hours check and has three other checks to work on.

## How it works

- The website score gives 25 points each for an owned website, visible hours, a visible menu or services list, and tap-to-call. It shows a range when a check is unknown.
- The calculator multiplies missed inquiries by each end of the assumed purchase percentage, then by the average sale value. It shows the math and requires no assumed benchmarks. The dollar range is potential sales before expenses.
- The audit ranks up to three fixes based on the answers. The mockup request button is inactive pending confirmation of the offer and destination.

## Run locally

Keep `index.html`, `styles.css`, `audit.js`, and `app.js` together. Open `index.html` in a current web browser. No installation or account is required. The page runs locally, sends no data, and does not save answers.

## What I learned

The website checks and the sales estimate answer different questions. For example, a business can improve its call button even when it doesn’t have enough information to estimate missed sales. Treating an unknown website check as a range also makes it clear which details are worth checking next.

## Status

Public prototype tested with fictional data. There are no client results to report. The mockup button remains inactive while the offer and request link are pending confirmation.
