# Sidekin · Project guide

A desktop companion reacts to local coding tasks and grows as you work. Start a task, finish it, then replay the same notification to see how the desktop rules count experience once.

[**Play the interactive task replay**](https://limingrui679-design.github.io/Sidekin/) · [Get the desktop app](https://github.com/limingrui679-design/Sidekin/releases) · [Quick start](#quick-start)

<a href="https://limingrui679-design.github.io/Sidekin/"><img src="showcase/hatchling.webp" alt="The lantern jelly drake after hatching" height="156"></a>

The default snapshot begins at zero experience. Finishing a task earns 15 XP, feeding adds seven, and the egg hatches at 20. Try each step using the same lifecycle code as the desktop app. Task activity and saves stay on your device.

## Why Sidekin

When a coding task runs in the background, Sidekin shows its progress at the edge of your desktop. Starting a task, finishing it, or encountering a failure gives the companion a different reaction. A task card lets you see which event triggered it.

The command center estimates how much longer a running task might take using comparable local task durations. It accounts for work that is still running and displays a forecast once enough comparisons are available. [Timing method and two public-workload replays](docs/TASK_TIMING.md)

The same local events drive a persistent care-and-growth model. Completed work contributes to growth, and each of the 200 creature lineages develops through five visually related forms. The result is a companion you can glance at during a task and return to across sessions. [See how the events drive the companion](#how-sidekin-works)

| Live companion | Real care loop | Deep lineage system | Resumable workshop |
|---|---|---|---|
| Running, completed, and failed Codex tasks become timed local cards and animated pet reactions. | Hunger, mood, energy, feeding, play, sleep, wake, and local saves. | 200 built-in lineages and 1,000 audited forms in one continuous, tag-based catalog. | Generate 1–8 stages, save every paid result immediately, retry one stage, or continue after failure. |

Sidekin is intentionally broader than an animal pet collection. Its continuous catalog moves freely among unmistakably nonhuman humanoids, mythic creatures, animal companions, divine entities, guardians, arena racers, playful familiars, and mecha. Mysterious, cute, sacred, gothic, exquisite, heroic, and neon directions overlap instead of defining fixed classes.

![Sidekin Command Center and transparent floating companion showing live Codex task cards](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/live-desktop-readme.jpg)

## How Sidekin works

<p align="center">
  <img src="docs/readme/sidekin-workflow.svg" alt="Sidekin compact workflow from local Codex lifecycle signals through classification and care state to the floating companion" width="100%">
</p>

The core path remains local: Sidekin classifies lifecycle metadata, updates one deterministic care-and-growth state, renders the companion, and saves only bounded local state. The separate image workshop contacts the OpenAI Image API only after the user confirms a request with their own key.

## Visual gallery

[Arena Convergence full-resolution poster](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-arena-convergence.png)

Arena Convergence leads the page. The eight remaining compositions each use one full-width lightweight preview below, while a click opens the preserved full-resolution source.

### Cosmic Grand Assembly

[![Cosmic Grand Assembly Sidekin poster with a dense full-catalog constellation](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/hero-readme.jpg)](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/hero.jpg)

*A starfield ensemble spanning mythic beings, mecha, architecture, artifacts, and abstract life.*

### Evolution Odyssey

[![Evolution Odyssey Sidekin poster with small forms traveling toward crown forms](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-evolution-odyssey.jpg)](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-evolution-odyssey.png)

*Growth and transformation moving through one connected world.*

### Prismatic Pet Festival

[![Prismatic Pet Festival Sidekin poster with playful nonhuman companions](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-prismatic-festival.jpg)](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-prismatic-festival.png)

*Bright companionship, racing, dancing, and playful scale changes.*

### Chronicle of Living Worlds

[![Chronicle of Living Worlds Sidekin poster spanning contrasting creature realms](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-chronicle-ten-worlds.jpg)](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-chronicle-ten-worlds.png)

*Contrasting creatures, constructs, spirits, and habitats joined into one epic world map.*

### Neon Night League

[![Neon Night League Sidekin poster with nonhuman pets racing through a futuristic arena](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-neon-night-league.jpg)](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-neon-night-league.png)

*High-speed competitive action across a neon creature arena.*

### Codex Companion Workshop

[![Codex Companion Workshop Sidekin poster showing care, rest, play, and task activity](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-companion-workshop.jpg)](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-companion-workshop.png)

*Feeding, rest, play, study, and live task response inside one shared workshop.*

### Mythic Dawn Assembly

[![Mythic Dawn Assembly Sidekin poster with nonhuman deities, spirits, plants, and constructs](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-mythic-dawn.jpg)](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-mythic-dawn.png)

*Monumental nonhuman mythology formed from plants, crystal, weather, and divine constructs.*

### Microverse Mayhem

[![Microverse Mayhem Sidekin poster with tiny collectives and enormous evolved guardians](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-microverse-mayhem.jpg)](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/poster-microverse-mayhem.png)

*Tiny societies, living habitats, and enormous evolved guardians.*

[Open the dedicated visual gallery](docs/GALLERY.md) for the selected homepage poster and all eight supporting themes.

## At a glance

| | Current local Beta |
|---|---|
| Version | `2.1.0-beta.1` cross-platform source Beta |
| Platform | macOS 13+ · Windows 10/11 · 64-bit |
| Stack | Electron 43 · TypeScript · secure isolated renderers |
| Built-in content | 200 lineages · 1,000 transparent `1254×1254` PNG forms |
| Growth | Core Egg → First Spark → Shifting Form → Ascension → Crown Form |
| Codex response | Live task cards · running · completed · failed · elapsed time |
| Storage | Local JSON, template packages, stage images, and resumable jobs |
| Credential storage | macOS Keychain · Windows DPAPI through Electron `safeStorage` |
| Distribution scope | GitHub source project only; no consumer installer or public-release claim |

## Quick start

Sidekin is currently built from source. Git LFS is required because the audited visual corpus is intentionally large. This repository does not claim a signed, notarized, or public consumer release.

```bash
git lfs install
git clone https://github.com/limingrui679-design/Sidekin.git
cd Sidekin
npm ci
npm run verify
npm start
```

To create an unpacked app for the current operating system:

```bash
npm run package
```

> `npm run package` builds only on the current computer. It does not publish an installer or create a GitHub Release.

## Five stages, one identity

Every lineage defines a persistent existence type, silhouette logic, material system, energy motif, locomotion class, five named forms, and stage-specific visual anchors.

![Three Sidekin lineages evolving through all five audited stages](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/evolution-readme.jpg)

The showcase deliberately exposes the full progression instead of selecting isolated hero poses. Nova keeps one bow-based combat language from its first compact starbow to its crown-scale compass bow. Walking Treehouse advances by architecture—not recolor—from one room to a two-room bridge home, a terraced village, and a circular crown borough.

The final audit checks common-sense anatomy or construction, identity continuity, species or existence-type drift, insufficient change between stages, nonhuman-humanoid compliance, cutout quality, and readability at the 205–235 px desktop size.

## 200 lineages · 1,000 forms

### Twenty contrasting lineages

![Twenty Sidekin lineages represented by final legendary forms](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/showcase-20-readme.jpg)

This sampler selects twenty deliberately contrasting silhouettes and materials from the same continuous catalog—not one mascot per artificial bucket.

All 200 lineages use overlapping free-form tags. Search can move naturally across nonhuman humanoids, mythic creatures, divine entities, animal companions, mecha, cute familiars, mysterious spirits, sacred guardians, exquisite jewel forms, fierce racers, and many other combinations without forcing a lineage into one fixed class.

The added 100 concentrate on nonhuman champions, spirits, legendary creatures, deities, racing forms, guardians, and mecha. No additional architecture or botanical lineage was introduced; only pre-existing poster-canonical subjects remain from the original collection. Every addition preserves the same five-stage data contract and visual-continuity rules.

### Every built-in lineage

[![All 200 Sidekin lineages represented by their final legendary forms](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/all-200-readme.jpg)](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/all-200.jpg)

The complete contact sheet is generated directly from the same 200-theme catalog and final assets consumed by the app. It is an inventory view, not a separate hand-picked marketing set. Click it to inspect the full-resolution sheet.

Humanoid silhouettes remain unmistakably nonhuman: the art standard forbids real people, children, realistic human skin, realistic human hair, and ordinary human faces.

The original 500 images existed before the first 100-lineage audit began. That audit plus a later README showcase review produced 83 raw candidates for 80 stage targets across 63 lineages before acceptance. A second, separately tracked expansion added another 100 lineages and 500 forms; all 100 expansion sequences were reviewed, and 17 lineages received regenerated or targeted post-processing corrections for separators, weak progression, scale, continuity, or unsafe iconography before final acceptance. The evidence is reviewable in:

- [`docs/LINEAGE_AUDIT.md`](docs/LINEAGE_AUDIT.md) — one result for each of the original 100 lineages
- [`docs/EXPANSION_AUDIT.md`](docs/EXPANSION_AUDIT.md) — one result for each of the 100 expansion lineages
- [`ArtSources/AuditSheets`](ArtSources/AuditSheets) — 20 five-lineage audit sheets
- [`ArtSources/Expansion200/ReviewSheets`](ArtSources/Expansion200/ReviewSheets) — 20 final expansion asset sheets
- [`ArtSources/PET_THEME_CATALOG.json`](ArtSources/PET_THEME_CATALOG.json) — machine-readable source of truth
- [`ArtSources/ART_PRODUCTION.md`](ArtSources/ART_PRODUCTION.md) — production and continuity constraints

## Care, growth, and Codex response

- Transparent always-on-top floating window plus macOS menu-bar or Windows system-tray access
- Live local task cards with task label, workspace, state, and elapsed time
- Thirteen motion states: four idle variations, two working motions, celebration, failure, feed, play, sleep, wake, and evolution
- Hunger, mood, and energy with feed, play, sleep, and wake actions
- Automatic local persistence and offline care progression
- Optional Codex Hooks for immediate lifecycle events
- Session-log fallback that classifies lifecycle state only
- Completed tasks grant growth once per unique Codex turn
- Running, success, and failure states drive animation and emotional feedback

Hook installation and removal preserve unrelated user configuration. Sidekin owns only handlers containing its own bridge marker, and removes the legacy bridge marker during migration.

## Pet Workshop

Pet Workshop supports:

- Text Original, Reference Restyle, and High-Fidelity Reference modes
- One to eight named stages
- Draft `low`, Standard `medium`, and Final `high` quality tiers
- Dynamic output-cost estimates before confirmation
- Immediate persistence of every raw response before background removal
- Continue after interruption, restart from a selected stage, or regenerate one stage
- Free local reprocessing of an already paid raw image without an API key
- Edge-connected adaptive background removal that protects interior pink and purple colors
- Raw / processed side-by-side previews
- Rename, delete, import, export, replace, and regenerate template stages

![Pet Workshop showing paid raw persistence, local cutout recovery, stage controls, and user-owned API key storage](https://media.githubusercontent.com/media/limingrui679-design/Sidekin/main/docs/readme/workshop-readme.jpg)

### Bring your own API key

Sidekin never includes the developer's API key. Image generation is optional and uses the individual user's own OpenAI API key and OpenAI API account. The key is protected by macOS Keychain or Windows DPAPI through the operating system's secure storage.

Without a key, the floating companion, all 200 built-in lineages, care and growth, local saves, Codex reactions, and existing custom templates remain fully usable.

Because model capabilities and prices can change, consult the current [GPT Image model documentation](https://developers.openai.com/api/docs/models), [image generation guide](https://developers.openai.com/api/docs/guides/image-generation), and [API pricing page](https://developers.openai.com/api/docs/pricing). The app shows its estimate before a request is sent.

## Privacy boundary

| Data or action | Leaves this computer? |
|---|---|
| Care state, growth, selected lineage or template, and local task cards | No |
| Codex prompts, responses, code, tool output, and project files | No — Sidekin does not collect, extract, or persist them |
| Codex lifecycle classification: running, completed, failed | No |
| Custom templates, raw stages, processed stages, and resumable jobs | No |
| User's API key | Only to `api.openai.com` when the user confirms an image request; encrypted locally through macOS Keychain or Windows DPAPI |
| Confirmed image-generation description and required visual references | Yes — only when the user explicitly confirms an OpenAI Image API request |

Local files are stored in the operating-system application-data directory:

```text
macOS:   ~/Library/Application Support/Sidekin/
Windows: %APPDATA%\Sidekin\
```

On first use after the rename, Sidekin performs a best-effort migration of the legacy local application-support directory. Existing data in a new Sidekin directory is never overwritten.

## Architecture

```text
Electron main process
├── shared lifecycle     care, growth, motion, themes, Codex classification
├── secure preload       narrow validated renderer API
├── control renderer     care, gallery, live tasks, workshop, settings
├── floating renderer    transparent pet, actions, animations, task cards
├── creator services     image API, cutout pipeline, resumable jobs
└── platform adapters    windows, tray, paths, Keychain / DPAPI, packaging
```

The macOS and Windows apps use one TypeScript implementation. Platform branches are confined to window behavior, paths, credential encryption, and packaging. The earlier Swift implementation is retained only as historical provenance and macOS art-audit tooling; it is not the shipped runtime entry point.

## Verification

```bash
npm run verify
npm run package
```

The shared runtime has deterministic lifecycle, concurrent-task, Codex metadata, workshop recovery, template safety, and pink/purple-safe cutout tests. The verifier also enforces isolated renderers, denied remote navigation and permissions, all 13 named motions, 200 lineages, 1,000 forms, the completed 100-lineage expansion ledger, and both packaging targets. Legacy art-authoring checks remain available under `Scripts/`; none of these checks reads a real API key or incurs an API charge.

The GitHub Actions matrix runs natively on `macos-latest` and `windows-latest`, creates platform ZIP artifacts, and reruns the same verification before packaging. These CI artifacts are source-Beta evidence, not signed public installers.

## Repository guide

| Path | Purpose |
|---|---|
| [`src`](src) | Shared Electron runtime, lifecycle, secure preload, renderers, Codex monitor, and workshop |
| [`tests`](tests) | Cross-platform lifecycle, live-status, security-boundary, cutout, and recovery tests |
| [`Sources/SidekinApp/Resources/Characters`](Sources/SidekinApp/Resources/Characters) | The 1,000 built-in transparent character forms consumed by both platforms |
| [`Sources`](Sources) | Historical Swift implementation and macOS-only art/provenance checks; not the shipped runtime |
| [`ArtSources`](ArtSources) | Catalog, prompts, curated sources, repair candidates, and audit sheets |
| [`Scripts`](Scripts) | Shared build/verification/media tools plus historical macOS art tooling |
| [`.github/workflows/desktop.yml`](.github/workflows/desktop.yml) | Native macOS and Windows verification and packaging matrix |
| [`docs/LINEAGE_AUDIT.md`](docs/LINEAGE_AUDIT.md) | Final visual QA results for the original 100 lineages |
| [`docs/EXPANSION_AUDIT.md`](docs/EXPANSION_AUDIT.md) | Final visual QA results for the 100-lineage expansion |
| [`docs/COMPLETION_AUDIT.md`](docs/COMPLETION_AUDIT.md) | Feature and evidence-bound completion audit |
| [`docs/RELEASING.md`](docs/RELEASING.md) | Current source-build and native CI packaging guide |

## Project status

Sidekin 2.1.0-beta.1 is an openly reviewable macOS and Windows source Beta. The same runtime is tested on both platforms, locally packaged and launched on macOS, and packaged by the repository's native Windows CI job. CI uploads temporary workflow artifacts for verification but does not create a GitHub Release. The project is not represented as a signed public product, a production deployment, external adoption, or a real-API end-to-end validation performed with the author's key.

The repository is proprietary and all rights are reserved. Source and art are visible for review, but no permission to copy, redistribute, or create derivatives is granted by the repository's [`LICENSE`](LICENSE).

## Acknowledgements

The README structure takes cues from strong macOS and desktop-companion repositories—visual identity first, a concise value proposition, quick start near the top, explicit privacy and platform limits, and deeper verification details below—while all Sidekin copy, code, and visual assets remain project-specific.
