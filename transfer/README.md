# How long will this task take?

[New: six hosted jobs repeat the same Sidekin commands. Is a shared OS enough to transfer timing estimates?](runners/)

100 matched builds · 3 platforms · 180 local runs

After 15 seconds, separating test jobs by platform reduces the 80th-percentile loss from 7.10 to 4.62 seconds. Both estimates cover 64 of 81 remaining runtimes.

![How often did the upper bound hold?, Coverage (%)](comparison.svg)

On the local Mac, separating commands helps at 100 ms and 200 ms. At 400 ms only the test command remains and pooling edges ahead. These are timed commands and hosted jobs. Human interaction time remains unmeasured.

[Interactive comparison](https://limingrui679-design.github.io/Sidekin/transfer.html) · [Rustlings actions](https://github.com/rust-lang/rustlings/actions/workflows/rust.yml) · [Replay](replay.mjs) · [All results](results.json)

## How the comparison works

1. Match 100 successful Rustlings attempts on Ubuntu, Windows and macOS. Replay start, finish and query events in time order. Evaluate September 2026 onward. Each job starts its own clock.
2. Rotate three commands through all six orders on one Apple silicon Mac. Warm up on 20 blocks, then test 40. Compare unconditional, pooled survival and group-specific estimates. Fall back to pooled, then unconditional if needed.
3. Score all jobs still active. Coverage counts upper bounds that held. Quantile loss charges four times as much for late completion as for an equally early finish. On the original CLI archive, fall back to pooled estimates for the 11 cases without delayed correction.

[Job timestamps](jobs.csv) · [Workflow ID 25987177](https://api.github.com/repos/rust-lang/rustlings/actions/workflows/25987177) · [Local timings](desktop.csv) · [Build and OS](platform.json) · [Original CLI clock](../validation/clock.csv)

Retrieve each attempt from `repos/rust-lang/rustlings/actions/runs/{run}/attempts/{attempt}/jobs` and match job IDs. The cohort is the last 100 successful workflows created before 13 December 2026. Jobs use start to completion, excluding queue time. From a fresh directory, run `python /path/to/transfer/measure.py` against the pinned build after `npm ci`. The commands check types, run timing tests and replay the previous audit. Durations are machine-dependent. Node 22.18+ replays the frozen measurements.

Run from the repository root.

```sh
node transfer/replay.mjs --check
```

## Results by condition

### Hosted · 15 s

81 of 87 test starts still active. 81 have a direct group estimate. Lower loss is better.

| Comparison | Coverage (%) | Bound (s) | Loss (s) |
|---|---:|---:|---:|
| Flat | 74.07 | 46.20 | 7.10 |
| Pooled survival | 79.01 | 49.17 | 7.10 |
| By task or OS | 79.01 | 43.27 | 4.62 |

### Hosted · 5 s

87 of 87 test starts still active. 87 have a direct group estimate. Lower loss is better.

| Comparison | Coverage (%) | Bound (s) | Loss (s) |
|---|---:|---:|---:|
| Flat | 75.86 | 56.26 | 7.28 |
| Pooled survival | 77.01 | 56.38 | 7.29 |
| By task or OS | 75.86 | 50.08 | 4.79 |

### Hosted · 30 s

51 of 87 test starts still active. 51 have a direct group estimate. Lower loss is better.

| Comparison | Coverage (%) | Bound (s) | Loss (s) |
|---|---:|---:|---:|
| Flat | 58.82 | 31.20 | 6.79 |
| Pooled survival | 92.16 | 54.51 | 5.69 |
| By task or OS | 88.24 | 45.55 | 4.31 |

### Desktop · 100 ms

120 of 120 test starts still active. 120 have a direct group estimate. Lower loss is better.

| Comparison | Coverage (%) | Bound (ms) | Loss (ms) |
|---|---:|---:|---:|
| Flat | 81.67 | 382.02 | 35.18 |
| Pooled survival | 81.67 | 382.02 | 35.18 |
| By task or OS | 85.83 | 211.52 | 1.37 |

### Desktop · 200 ms

80 of 120 test starts still active. 80 have a direct group estimate. Lower loss is better.

| Comparison | Coverage (%) | Bound (ms) | Loss (ms) |
|---|---:|---:|---:|
| Flat | 72.50 | 282 | 18.43 |
| Pooled survival | 90.00 | 284.73 | 18.37 |
| By task or OS | 88.75 | 197.39 | 0.93 |

### Desktop · 400 ms

40 of 120 test starts still active. 40 have a direct group estimate. Lower loss is better.

| Comparison | Coverage (%) | Bound (ms) | Loss (ms) |
|---|---:|---:|---:|
| Flat | 45.00 | 82 | 1.70 |
| Pooled survival | 95.00 | 86.60 | 1.09 |
| By task or OS | 95.00 | 86.90 | 1.16 |

### CLI · all

80 runs. An unavailable correction uses the pooled survival estimate.

| Comparison | Covered | Loss (s) |
|---|---:|---:|
| Flat | 11/80 | 42.42 |
| Survival | 58/80 | 22.00 |
| Correction | 64/80 | 21.96 |

### CLI · matched

69 runs. An unavailable correction uses the pooled survival estimate.

| Comparison | Covered | Loss (s) |
|---|---:|---:|
| Flat | 11/69 | 41.42 |
| Survival | 51/69 | 21.98 |
| Correction | 57/69 | 21.94 |

### CLI · sparse

11 runs. An unavailable correction uses the pooled survival estimate.

| Comparison | Covered | Loss (s) |
|---|---:|---:|
| Flat | 0/11 | 48.73 |
| Survival | 7/11 | 22.09 |
| Correction | 7/11 | 22.09 |
