"""Capture elapsed time only. Run in a checkout with the locked dependencies installed."""

import argparse
import csv
import json
import platform
import subprocess
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TASKS = {
    "types": ["node", "node_modules/typescript/bin/tsc", "--noEmit"],
    "tests": [
        "node",
        "node_modules/vitest/vitest.mjs",
        "run",
        "tests/task-timing-replay.test.ts",
        "tests/task-timing.test.ts",
    ],
    "audit": ["node", "validation/replay.mjs", "--check"],
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--blocks", type=int, choices=(30, 60), default=60)
    args = parser.parse_args()
    names = list(TASKS)

    def out(*args):
        return subprocess.check_output(args, cwd=ROOT, text=True).strip()

    info = {
        "commit": out("git", "rev-parse", "HEAD"),
        "os": platform.system(),
        "arch": platform.machine(),
        "node": out("node", "-v"),
    }
    Path("platform.json").write_text(json.dumps(info, indent=2) + "\n")
    with Path("desktop.csv").open("x") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["block", "task", "ms"])
        for block in range(args.blocks):
            order = names[block % 3 :] + names[: block % 3]
            for task in order[::-1] if block % 2 else order:
                start = time.perf_counter_ns()
                subprocess.run(
                    TASKS[task], cwd=ROOT, stdout=subprocess.DEVNULL, check=True
                )
                w.writerow([block, task, round((time.perf_counter_ns() - start) / 1e6)])
                f.flush()


if __name__ == "__main__":
    main()
