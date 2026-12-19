# Sidekin

A desktop companion follows local coding tasks. Start a build, finish it and replay the same completion signal. The pet earns experience once and shows which task triggered its response.

[**Hatch a lantern jelly drake**](https://limingrui679-design.github.io/Sidekin/) · [Desktop releases](https://github.com/limingrui679-design/Sidekin/releases) · [Project guide](PROJECT_GUIDE.md)

<a href="https://limingrui679-design.github.io/Sidekin/"><img src="showcase/hatchling.webp" alt="The lantern jelly drake after hatching" height="156"></a>

The web replay runs the desktop lifecycle. Completing the first task earns 15 XP. A duplicate leaves the score at 15. Feeding adds seven, crossing the 20-XP hatching threshold. The desktop catalog contains 200 lineages with five forms each.

**[Inspect timing calibration ↗](https://limingrui679-design.github.io/Sidekin/stress.html)** · 566 workflow runs · 5 checkpoints

At minute ten, 80 runs were still active. Both methods could be compared on 69. Correcting for earlier misses raised coverage of the 80th percentile from 51 to 57 of those runs. [Methods and results](validation/README.md)

**[Should a new machine inherit the old timer? ↗](https://limingrui679-design.github.io/Sidekin/transfer.html#machines)** · 540 command runs · 6 hosted jobs

At 100 ms, timing each command on its current runner cut 80th-percentile loss from 40.85 ms with a same-OS peer to 10.32 ms. The improvement held in all six jobs. The new bounds covered 288 of 324 test commands, above the nominal 80%. [Protocol, raw timings and replay](transfer/runners/)

**[Compare three platforms ↗](https://limingrui679-design.github.io/Sidekin/transfer.html)** · 100 matched builds · 3 platforms · 180 local runs

After 15 seconds, separating test jobs by platform reduces the 80th-percentile loss from 7.10 to 4.62 seconds. Both estimates cover 64 of 81 remaining runtimes. [Methods and results](transfer/README.md)

**[Can you reuse a timer after a software update? ↗](https://limingrui679-design.github.io/Sidekin/transfer.html#hardware)** · 102 workloads · 4 benchmark hosts · 5,712 held-out worker timings

On independent Faster CPython traces, using the previous build on the same host beat pooling other hosts. Timing the new build locally reduced P80 loss further, from 25.85 to 15.58 ms at 400 ms. [Reproduce the hardware comparison](transfer/hardware/)

**[Does timing transfer between mouse and touchscreen?](transfer/interaction/)** · 47 participants · 11,293 held-out movements

On independent human input data, all 47 participants had lower average P80 loss at 400 ms with their own same-task, same-device history. Loss averaged 153.94 ms locally and 244.59 ms using the other device. A simple local countdown scored 153.99 ms. [Paired comparisons and uncertainty](transfer/interaction/#reading-the-comparison)

**[What if the timer has only seven examples?](https://limingrui679-design.github.io/Sidekin/transfer.html#fallback)** At 400 ms, both research fallbacks issued forecasts for all 10,763 active movements. Scaling the reference durations by personal pace reduced average loss from 231.05 to 185.98 ms. Coverage reached 90.4% against an 80% target. [Explore the coverage tradeoff](transfer/interaction/#short-histories)

## How well do the time estimates transfer?

With 220 earlier GitHub CLI workflow runs as history, the desktop estimator replayed **55 November runs** in timestamp order. At seven minutes it issued 35 forecasts, with 70.0 seconds mean absolute error against 66.5 for the historical-median baseline. At ten minutes only four attempts remained; errors were 94.5 and 112.5 seconds. The live view shows how many estimates could be issued at each age. [Replay the later workflow month](https://limingrui679-design.github.io/Sidekin/#follow-up) · [Timing protocol and source](docs/TASK_TIMING.md#november-follow-up)

## Quick start

Install Git LFS, then run the app from source on macOS or Windows.

```bash
git lfs install
git clone https://github.com/limingrui679-design/Sidekin.git
cd Sidekin
npm ci
npm start
```

## Verification

Run `npm run verify` to check the desktop lifecycle, build and asset catalog. [Lifecycle source](src/shared/lifecycle.ts) · [Task timing](docs/TASK_TIMING.md) · [Offline care replay](docs/OFFLINE_CARE.md)

[Visual gallery](PROJECT_GUIDE.md#visual-gallery) · [Privacy and local data](PROJECT_GUIDE.md#privacy-boundary) · [Pet Workshop](PROJECT_GUIDE.md#pet-workshop)
