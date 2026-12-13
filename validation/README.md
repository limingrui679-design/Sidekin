# When should an ETA get longer?

566 workflow runs · 5 checkpoints

At minute ten, 80 runs were still active. Both methods could be compared on 69. Correcting for earlier misses raised coverage of the 80th percentile from 51 to 57 of those runs.

![Upper estimate coverage, Within estimate (%)](comparison.svg)

Eleven long runs lacked a paired estimate. At minute ten the correction barely changes quantile loss. Its main effect is how often the upper estimate holds.

[Interactive comparison](https://limingrui679-design.github.io/Sidekin/stress.html) · [GitHub CLI workflow](https://github.com/cli/cli/actions/workflows/go.yml) · [Replay](replay.mjs) · [All results](results.json)

## How the comparison works

1. Measure run start to the last job completion for each retained public CLI trunk push attempt. Later edits can change updated_at. March through May initialise history. Evaluate from June 1 through December 11, 2026 in UTC.
2. Compare the completed-duration 80th percentile minus elapsed time, the desktop survival estimator and a delayed correction. Add the 80th percentile of the most recent 48 settled residuals at each checkpoint using rank ceil(0.8 × (n + 1)). Require 12 residuals and keep the bound above the conditional median.
3. An open run enters calibration only at completion. Perturbing later completions must preserve earlier predictions. The paired score charges 0.8 seconds per second late and 0.2 per second early. Monthly counts accompany the results. The workflow provides a timing proxy for desktop tasks.

[Workflow timing ledger](clock.csv) · [Run query](https://api.github.com/repos/cli/cli/actions/workflows/25016/runs?branch=trunk&event=push&per_page=100)

For each returned ID and attempt, query `repos/cli/cli/actions/runs/{id}/attempts/{attempt}/jobs` and take the maximum completed_at. The ledger combines 269 retained attempts in the January–July query, the archived August–October and November cohorts (220 and 55), and 22 in December through the 11th. API retention can shorten later queries. Node 22.18+ runs the estimator directly.

Run from the repository root.

```sh
node validation/replay.mjs --check
```

## Results by condition

### 10 min

69 paired estimates out of 80 active runs. Target 80%. Lower pinball loss rewards useful bounds without excessive padding.

| Comparison | Within | Mean bound (s) | Pinball (s) |
|---|---:|---:|---:|
| All completions | 11 | 8.68 | 41.42 |
| Survival | 51 | 85.70 | 21.98 |
| Delayed correction | 57 | 114.39 | 21.94 |

### 7 min

389 paired estimates out of 389 active runs. Target 80%. Lower pinball loss rewards useful bounds without excessive padding.

| Comparison | Within | Mean bound (s) | Pinball (s) |
|---|---:|---:|---:|
| All completions | 293 | 169.06 | 20.13 |
| Survival | 294 | 170.16 | 20.28 |
| Delayed correction | 317 | 185.86 | 19.98 |

### 5 min

422 paired estimates out of 422 active runs. Target 80%. Lower pinball loss rewards useful bounds without excessive padding.

| Comparison | Within | Mean bound (s) | Pinball (s) |
|---|---:|---:|---:|
| All completions | 326 | 290.85 | 22.26 |
| Survival | 326 | 290.86 | 22.26 |
| Delayed correction | 344 | 301.77 | 21.67 |

### 3 min

422 paired estimates out of 422 active runs. Target 80%. Lower pinball loss rewards useful bounds without excessive padding.

| Comparison | Within | Mean bound (s) | Pinball (s) |
|---|---:|---:|---:|
| All completions | 326 | 410.85 | 22.26 |
| Survival | 326 | 410.87 | 22.27 |
| Delayed correction | 344 | 421.65 | 21.66 |

### 1 min

422 paired estimates out of 422 active runs. Target 80%. Lower pinball loss rewards useful bounds without excessive padding.

| Comparison | Within | Mean bound (s) | Pinball (s) |
|---|---:|---:|---:|
| All completions | 326 | 530.84 | 22.26 |
| Survival | 326 | 530.85 | 22.26 |
| Delayed correction | 344 | 541.72 | 21.65 |
