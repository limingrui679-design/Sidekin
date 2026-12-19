# Do Sidekin's time estimates travel across machines?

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
