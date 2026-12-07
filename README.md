# makefun-token-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/shana-lowguy/makefun-token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/shana-lowguy/makefun-token-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Radar: 200 pre-token protocols ranked by implied value from a sealed DefiLlama snapshot, each with a costed farm plan. Model radar-2 scores every protocol from the snapshot's own figures only — TVL × 0.30, seven-day TVL growth, days since first listed (square-root maturity curve), and chain breadth — with no protocol name ever special-cased. The board covers all 40 watchlist protocols plus the strongest early pre-token finds below the $50M floor, chosen by implied value rather than raw TVL. Protocols whose token already trades are kept apart in a separate live view at their recorded market caps. The dashboard is a static page with a sortable, filterable board, a detail view per protocol with its model breakdown and seven-step farm plan, and a live-token comparison table.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input /path/to/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
