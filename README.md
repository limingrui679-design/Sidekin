# Sidekin

A desktop companion follows local coding tasks. Start a build, finish it and replay the same completion signal. The pet earns experience once and shows which task triggered its response.

[**Hatch a lantern jelly drake**](https://limingrui679-design.github.io/Sidekin/) · [Desktop releases](https://github.com/limingrui679-design/Sidekin/releases) · [Project guide](PROJECT_GUIDE.md)

<a href="https://limingrui679-design.github.io/Sidekin/"><img src="showcase/hatchling.webp" alt="The lantern jelly drake after hatching" height="156"></a>

The web replay runs the desktop lifecycle. Completing the first task earns 15 XP. A duplicate leaves the score at 15. Feeding adds seven, crossing the 20-XP hatching threshold. The desktop catalog contains 200 lineages with five forms each.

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
