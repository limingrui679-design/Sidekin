# After a software update, which clock should a developer trust?

Use recent measurements of the same task on the destination host. If none
are available, the previous build on that host was a better starting point
than other hosts running the same benchmark.

This is an external replay of [Sidekin’s production estimator](../../src/shared/task-timing.ts)
on [Faster CPython’s public measurements](https://github.com/faster-cpython/benchmarking-public/tree/4f8f80bf1d1905412375263501921b977c225001).
The upstream [runner registry](https://github.com/faster-cpython/benchmarking-public/blob/4f8f80bf1d1905412375263501921b977c225001/bench_runner.toml)
and metadata distinguish four hosts: Linux ARM64, Linux x86-64, macOS
ARM64 and Windows x64. Hardware, operating system and build environment
can vary together. This tests transfer across those environments, not a
causal processor effect, Sidekin UI latency or human response time.

| Reference for the same workload | P80 loss at 400 ms | Bounds held / 5,712 |
|---|---:|---:|
| Three other hosts, prior revision | 188.151 ms | 4,389 |
| Same host, prior revision | 25.851 ms | 4,137 |
| Same host, current revision | 15.577 ms | 4,525 |
| Choose prior or current on four validation runs | 15.669 ms | 4,539 |
| Other hosts, current revision (diagnostic only) | 212.597 ms | 4,066 |

The four-run gate covers 14 extra workers but slightly increases average
loss. Giving each host equal weight instead yields a near tie (17.819 vs
17.823 ms for current). The evidence does not justify that extra complexity.
The local refresh beats prior local timing at 500 and 1,000 ms as well;
only 4,982 and 1,703 workers respectively remain at those checkpoints.

## Holdout design

1. Take the unflagged Aug 16, 23 and 30, 2025 CPython snapshots with
   pyperformance 1.11.0, benchmark hash 436bb0. Use four 64-bit hosts on
   the first two dates, three on the last (no Linux ARM64 record there).
   Each snapshot date identifies the build, not necessarily the execution day.
2. Intersect workload names across all 11 files. For each of 102 matched
   workloads keep the 20 measured worker processes in chronological order.
   Use each worker's metadata.duration in seconds rounded to milliseconds,
   including harness work, not normalized per-loop times. Drop calibration-only
   workers. The full panel includes 23,080 worker durations before matching.
3. Forecast Aug 23 from Aug 16, then Aug 30 from Aug 23. Only the first
   12 workers per workload and host form references. Score the final eight
   on each destination, with no feedback into later predictions.
   The same-revision peer comparison is retrospective because hosts may run
   concurrently. All prior-build histories end before the next fold starts.
4. For the gate, compare the prior local bound to a fresh bound fitted on
   eight runs, using runs 9–12 that survive the checkpoint. Keep the prior
   only on strictly lower total loss, otherwise use all 12 fresh runs.
   This rule is experimental, not a change to the desktop clock.
5. Score surviving workers by 0.8 times milliseconds late or 0.2 times
   milliseconds early. With fewer than eight historical survivors, use the
   nonnegative difference between the unconditional P80 and elapsed time.
   Check the app against a separate empirical order statistic. No fallback
   was required at 400 ms. Workers repeat within host and workload; the
   holdout comprises seven host/build pairs, not 5,712 independent hosts.

## Reproduce

With Node 22.20.0 from the repository root:

    node transfer/hardware/replay.mjs --check
    node transfer/hardware/prepare.mjs --fetch --check

The first command checks the frozen [scores](scores.json) offline, including
loss, coverage and fallback counts by host and revision. The second verifies
all [source hashes](sources.json) and rebuilds the [panel](workers.json).
Replace --fetch with a directory of cached inputs named by the file field.
