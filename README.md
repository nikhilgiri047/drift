# drift

> **Most API diff tools show you what changed. Drift tells you what breaks.**

Offline OpenAPI 3.x contract diff: classify breaking, non-breaking, and info changes with impact score and semver policy checks. Zero dependencies. Runs entirely offline.

**Who it's for:** API developers comparing spec versions, platform engineers managing API contracts, and teams enforcing semver policies in CI.

<p align="center">
  <a href="https://github.com/nikhilgiri047/drift/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/drift/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/drift/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/drift?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/dependencies-zero-0ea5e9" alt="Zero dependencies" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="Drift dashboard: OpenAPI diff with breaking changes highlighted, impact score, and semver check" width="100%" />
</p>

### The 3 classifications

Run drift on two OpenAPI specs and receive:

- **Breaking** — changes that break existing clients (removed endpoints, changed types)
- **Non-breaking** — safe additions (new optional fields, new endpoints)
- **Info** — documentation changes with no functional impact

### What you'll get

Compare two OpenAPI 3.x specs and receive:

- **Change classification** — every change tagged breaking/non-breaking/info with path and explanation
- **Impact score** — aggregate risk score for the whole change set
- **Client migration hints** — actionable guidance for breaking changes
- **Semver check** — does the version bump match the changes?
- **Severity filter** — filter by change type
- **JSON and YAML** input support
- **Light and dark themes**, 360px layout, strict CSP
- **CLI** for terminals and CI scripts

## Contents

- [Why drift?](#why-drift)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Example output](#example-output)
- [The 3 classifications](#the-3-classifications)
- [How it works](#how-it-works)
- [API](#api)
- [Dashboard](#dashboard)
- [Limitations](#limitations)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Getting help](#getting-help)
- [Contributing](#contributing)
- [License](#license)
- [Roadmap](#roadmap)

## Why drift?

Most API diff tools only show raw differences. Drift classifies every change as breaking, non-breaking, or info, and tells you whether the version bump matches the changes — so you ship the right semver bump the first time.

| | Drift | Typical alternative |
| --- | :---: | :---: |
| Classifies changes by compatibility | Yes | Raw diff only |
| Checks semver bump against changes | Yes | No |
| Client migration hints for breaking changes | Yes | No |
| Runs offline with zero dependencies | Yes | Cloud or CLI install |

## Key features

- Paste two OpenAPI 3.x documents (JSON or YAML) and diff them
- Every change classified as breaking, non-breaking, or info with a path and explanation
- Impact score for the whole change set
- Client migration hints for breaking changes
- Semver check: does the version bump match the changes?
- Severity filter and change summary
- Light and dark themes, 360px layout, strict CSP

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

1. Install:

   ```bash
   npm install drift
   ```

2. Start the dashboard:

   ```bash
   npm start
   ```

   A local server starts on port 8060 showing a diff between two API specs with an impact score.

3. Analyze from the CLI:

   ```bash
   npx drift serve --port 8060
   ```

## Example output

```
Drift v1.0.0
Spec A: api-v1.json
Spec B: api-v2.json
Changes: 12 total (3 breaking, 5 non-breaking, 4 info)
Impact score: 7.5/10

Breaking:
  1. POST /users — removed
  2. GET /users/{id} — response type changed from object to array
  3. GET /orders — required query param "status" added

Non-breaking:
  4. POST /orders — new endpoint added
  5. GET /users — new optional query param "sort" added
  ...

Semver check: ❌ Major bump required (breaking changes present, but spec shows minor bump)
```

## The 3 classifications

**Breaking** — changes that break existing clients. Removed endpoints, changed types, new required params. These require a major version bump.

**Non-breaking** — safe additions. New optional fields, new endpoints. These require a minor version bump.

**Info** — documentation changes with no functional impact. These require a patch bump.

## How it works

The analysis is deterministic and explainable. Core building blocks:

- OpenAPI schema comparison rules
- Backward-compatibility classification
- Impact scoring and semver policy
- Client migration hint generation

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## API

```js
import { diffSpecs, classifyChange, impactScore, checkSemver } from 'drift';

const diff = diffSpecs(specA, specB);
console.log(diff.breaking.length, 'breaking changes');
console.log(diff.impactScore, 'impact score');

const classified = classifyChange(change);
console.log(classified.type, classified.path, classified.hint);

const semver = checkSemver(diff, '1.2.0');
console.log(semver.valid, semver.expectedBump);
```

Advanced helpers are available on the same instance: `getSchemaDiff, getEndpointDiff, getMigrationHints, getSeverityCounts`.

## Dashboard

The local dashboard (`ui/dashboard.html`) shows the diff with breaking changes highlighted, impact score, and semver check. It supports light and dark themes. It runs fully offline: no CDNs, no network calls.

## Limitations

- Input must be OpenAPI 3.x (JSON or YAML).
- Semver check requires a version field in the spec.
- Build diff matches endpoints by path and method; renamed endpoints may not match.
- The dashboard shows sample data; load your own specs to see real numbers.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## FAQ

**Does it run in a browser?** The dashboard is plain HTML/CSS/JS and works offline. The drift engine runs on Node.js.

**Can I use it in CI?** Yes. Call the API functions in a Node script and fail the build on breaking changes.

**Does it send data anywhere?** No. All computation runs on your machine.

**Why not just use git diff?** git diff shows text changes. Drift classifies them by compatibility and tells you whether the version bump is correct.

## Getting help

- Open an [issue](https://github.com/nikhilgiri047/drift/issues) for bugs or feature requests.
- Start a [discussion](https://github.com/nikhilgiri047/drift/discussions) for questions.
- See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

```bash
npm install
npm test
```

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/drift). See [LICENSE](LICENSE). This project is free to use, modify, and distribute.

## Roadmap

- [ ] GitHub Action for CI contract checking
- [ ] OpenAPI 3.1 support
- [ ] VS Code extension with inline diff
- [ ] More migration hint templates

## Star this repo

If drift helps you catch breaking API changes, please star the repo. It helps others discover the project.

## Star history

<p align="center">
  <a href="https://star-history.com/#nikhilgiri047/drift&Date"><img src="https://api.star-history.com/svg?repos=nikhilgiri047/drift&type=Date" alt="Star history chart" width="600" /></a>
</p>
