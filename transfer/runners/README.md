# Do Sidekin's time estimates travel across machines?

**Relearn timings for each command when the execution environment changes.**
At 100 ms, the current runner's command history gave the lowest loss in
all six held-out sequences. Even another job on the same OS transferred
poorly. Its upper bounds covered only 178 of 324 test calls.

| Reference | macOS | Windows | Ubuntu | All | Bounds held |
|---|---:|---:|---:|---:|---:|
| Local Mac | 97.08 | 117.37 | 21.55 | 78.67 | 76/324 |
| Same OS, other job | 41.82 | 58.19 | 22.54 | 40.85 | 178/324 |
| Current job, same command | 17.86 | 7.15 | 5.96 | 10.32 | 288/324 |
| Current job, mixed commands | 58.69 | 68.95 | 35.01 | 54.22 | 277/324 |

Entries are mean 80th-percentile loss in milliseconds; lower is better.
For each millisecond the task exceeds its bound the loss is 0.8 ms,
versus 0.2 ms per millisecond it finishes early. Current-job coverage
was 88.9%, conservative relative to the target. The six jobs share three
runner images and commands repeat within jobs, so 324 calls do not mean
324 independent machines.

At 200 ms, 294 calls remained. Command-specific history beat pooling
10.67 to 53.67 ms. At 400 ms, just 118 calls remained. The same contrast
was 15.34 to 21.70 ms, with a tie on Windows and Ubuntu. Thirteen calls
needed the same-command fallback at 400 ms. Later checkpoints describe
survivors, not the original mix.

## Protocol

Run the same three Sidekin commands on two separate hosted jobs per
operating system. Each job rotates all six command orders five times. Node
22.20.0 and the lockfile stay fixed. No account or application activity
is sampled. These are independent jobs, not six identified physical devices.

Freeze the first 12 blocks of each job as references. Score the final 18
blocks on each destination without updating the references. Compare:

1. The original local Mac, first 12 blocks per command.
2. The paired job on the same OS, first 12 blocks per command.
3. The destination's first 12 blocks per command.
4. The destination's first 12 blocks pooled across commands.

For each reference, call the desktop estimator after 100, 200 and 400 ms;
the primary checkpoint is 100 ms. If fewer than eight completed durations
exceed the checkpoint, subtract elapsed time from the unconditional 80th
percentile and floor the result at zero. Score every surviving task by
80th-percentile loss and coverage; report fallback counts. The sibling
comparison is a held-out transport experiment, not a claim that synchronous
jobs can exchange timing histories in production.

## Reproduce

The [measurement run](https://github.com/limingrui679-design/Sidekin/actions/runs/50466140167)
used the [protocol fixed before collection](https://github.com/limingrui679-design/Sidekin/tree/bde6ff06460a2ecb40c8e9949e3472970f2f3885/transfer/runners).
Each clock folder holds command order, elapsed milliseconds and a platform
record. The [original Mac](../platform.json) is an earlier separate
benchmark; the sibling vs current-job contrast holds the code revision
fixed. Each hosted job tests TypeScript, runs two timing test files and
replays the workflow audit. Linux tests commands only, not desktop packaging.

With Node 22.20.0 run `node transfer/runners/score.mjs --check` from the
repository root. [Scoring code](score.mjs) checks block order, compares
the app estimator to an empirical quantile oracle for completed histories
and verifies [scores and LF-normalized file digests](scores.json).
The [manual workflow](../../.github/workflows/runner-study.yml) records
fresh observations; do not expect identical wall times on a new host.
The frozen replay makes no claim about human interaction latency.
