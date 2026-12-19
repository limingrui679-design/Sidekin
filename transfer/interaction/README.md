# Can a mouse timer predict a touchscreen movement?

**Use the same device and task when there is enough history.** All 47 people had lower average P80 loss with that history than with the other device at 400 ms. Device choice mattered far more here than updating the bound for elapsed time. A simple countdown from the initial local estimate came within 0.06 ms of the conditional timer.

| Elapsed | Comparable / active | Local | Transferred | Combined | Static local | Mixed tasks |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Start | 11,293 / 11,293 | 152.18 | 242.14 | 174.49 | 152.18 | 215.95 |
| 200 ms | 11,286 / 11,286 | 152.19 | 242.15 | 174.49 | 152.19 | 215.96 |
| 400 ms | 10,667 / 10,763 | 153.94 | 244.59 | 176.00 | 153.99 | 218.79 |
| 600 ms | 7,967 / 8,887 | 166.81 | 252.47 | 185.32 | 167.87 | 235.76 |

Values are person-weighted P80 losses in milliseconds. Lower is better. At 400 ms the paired loss difference was **90.645 ms** (95% bootstrap interval **72.211–111.917**). Matching the training movements by target geometry kept all 187 pairs and gave a similar difference of 91.085 ms.

**The direction of error matters.** At 400 ms the transferred bound covered only 3,069 of 5,472 mouse movements (56.1%) and 4,611 of 5,195 touch movements (88.8%). Local bounds covered 81.3% and 82.9% respectively. The benefit came with fewer estimates on longer movements. At 600 ms local history supported 8,696 of 8,887 active trials while mixed-task history provided estimates for every active trial.

## How the holdout works

The [original study](https://github.com/leahkf/mouseandtouchinput/tree/376fbd0640d99f1ae89d6384a42d51966e4a04f5) recorded pointing, dragging, crossing and steering. We use movement time in milliseconds (`Trial_MTe`), including unsuccessful attempts and flagged outliers. The analysis measures the end of a movement. It does not measure perceived delays, software response time or satisfaction with Sidekin.

1. **Pair people and tasks.** Of 735 participants in 172,933 trial rows, 47 completed all four tasks on mouse and touchscreen. We require both blocks on both devices, unique trial indices within each block and 24 or more training trials per device. One repeated index excludes one person–task pair in both directions. The remaining 187 pairs supply 11,293 block-one trials.
2. **Freeze histories.** For each pair, take the first 24 trials by index in block zero per device. Score all of block one, first with mouse and then with touch as target. A test outcome never updates a history. The two device sessions have no reliable relative timestamps, so this is a retrospective comparison of transfers in both directions.
3. **Compare forecasts on common support.** At each elapsed age, only movements still in progress count. The [desktop timer](../../src/shared/task-timing.ts) needs at least eight historical movements longer than that age. We score an outcome only if every method issued a bound. The [output](results.json) includes the active, issued and comparable counts separately.
4. **Control for geometry.** Within block zero, match the first mouse trial at each nominal amplitude and target width to the first touch trial at the same settings, the second to the second, and so on. Order matches by the later of the two trial indices, breaking ties by mouse index. Repeat the analysis with the first 24 such matches in each eligible pair.

## Reading the comparison

| Method | History for the same person | Forecast |
| --- | --- | --- |
| Local | Same task and target device, 24 trials | Conditional P80 of remaining duration |
| Transferred | Same task on the other device, 24 trials | Conditional P80 |
| Combined | Same task on both devices, 48 trials | Conditional P80 |
| Static local | Same history as local | Initial P80 minus elapsed time, floored at zero |
| Mixed tasks | All eligible tasks on the target device, up to 96 trials | Conditional P80 |

The mixed-task comparator reflects the app's current practice of pooling local history. Splitting by task and importing other devices are research comparisons. All histories fit within the 128-start window. The script also checks the production estimate against the empirical 80th percentile of completed survivors.

An upper bound should cover roughly 80% of future outcomes. P80 pinball loss charges 0.8 ms per millisecond the forecast falls short and 0.2 ms per millisecond it runs long. We average loss across each person's comparable trials and then across people. Coverage counts individual trials. Positive transfer-minus-local differences favor local history. The 95% percentile intervals use 5,000 paired resamples of participants, keeping each person's tasks and both directions together. These intervals describe the observed cohort. The age, direction and task breakdowns overlap.

## Reproduce

Use Node 22.18+ and curl. Run these commands from the repository root.

```sh
node --test transfer/interaction/checks.mjs
node transfer/interaction/replay.mjs --check
```

The first command runs offline checks. The second retrieves the pinned 35.8 MB summary in memory, verifies SHA-256 before parsing and compares all aggregates with [results.json](results.json). Use `--write` to regenerate the report. The replay retains no input files. It uses the participant key only for in-memory joins, discards it before scoring and publishes no individual rows. It does not use survey answers, questionnaire files or detailed trajectories.

**Attribution.** L. Findlater and L. Zhang (2020), *Input Accessibility: A Large Dataset and Summary Analysis of Age, Motor Ability and Input Performance*, ACM ASSETS. [Trial data and variable definitions](https://github.com/leahkf/mouseandtouchinput/tree/376fbd0640d99f1ae89d6384a42d51966e4a04f5) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Sidekin performed the pairing, timing forecasts and aggregation.
