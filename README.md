<div align="center">
  <img src="docs/banner.svg" alt="Drift banner" width="100%" />
</div>

<p align="center">
  <a href="https://github.com/nikhilgiri047/drift/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/drift/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/drift/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/drift?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <a href="https://github.com/nikhilgiri047/drift/stargazers"><img src="https://img.shields.io/github/stars/nikhilgiri047/drift?style=social" alt="GitHub stars" /></a>
</p>

<h3 align="center">Diff two OpenAPI specs and know exactly what breaks before you ship.</h3>

<p align="center">Offline OpenAPI 3.x contract diff: classify breaking, non-breaking, and info changes with impact score and semver policy checks.</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &middot;
  <a href="#key-features"><strong>Features</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="https://github.com/nikhilgiri047/drift/discussions"><strong>Discussions</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="Drift dashboard" width="100%" />
</p>

## Why Drift?

Most API diff tools only show raw differences. Drift classifies every change as breaking, non-breaking, or info, and tells you whether the version bump matches the changes — so you ship the right semver bump the first time.

| | Drift | Typical alternative |
| --- | :---: | :---: |
| Classifies changes by compatibility | Yes | Raw diff only |
| Checks semver bump against changes | Yes | No |
| Runs offline with zero dependencies | Yes | Cloud or CLI install |

## Who it's for

- API developers comparing spec versions
- Platform engineers managing API contracts
- Teams enforcing semver policies in CI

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

```bash
npm install
npm test
npm start
```

A local dashboard opens on port 8060 showing a diff between two API specs with an impact score.

## Usage

```bash
node src/cli.js serve --port 8060
npm run lint
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- OpenAPI schema comparison rules
- Backward-compatibility classification
- Impact scoring and semver policy

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/drift). See [LICENSE](LICENSE).
