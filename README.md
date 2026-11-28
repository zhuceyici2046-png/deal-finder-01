# deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/zhuceyici2046-png/deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/zhuceyici2046-png/deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealHound is a Black Friday deal finder with 16 real deals from Amazon, Best Buy, Target and Walmart. Every price was read by hand on Saturday, Nov 28, 2026 — on the store's own product page, or in a named deals source that names the store — and every "usual price" is the store's own list or comparable value. Nothing is invented. Each deal carries an honest verdict (Strong, Good, Modest or Routine) with the evidence for it, a same-product cross-store note where one exists, and the sale's end date. The finder searches and filters by category, store and discount, sorts by biggest discount, most dollars saved or price, and opens a detail page per deal. It runs entirely from static files with no network requests, on desktop and phone.

## Run it

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080. Or run `node main.ts` (Node 22) to build the submission output in `out/`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dn6vattq&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
