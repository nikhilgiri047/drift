# Drift

Offline OpenAPI 3.x contract diff.

![tests](https://img.shields.io/badge/tests-3%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

One Node process. Zero npm dependencies. Zero network calls.

## What it does

Compare two API specifications and get semantic breaking-change detection, an impact score, concrete migration hints, and semver policy checks.

## Visual proof

![Drift dashboard](docs/screenshots/overview.png)

## Quick start

```bash
cd drift
npm test           # 3 tests, node --test
npm run lint       # syntax check
npm start          # http://127.0.0.1:8060
```

## Key features

- Paste two OpenAPI 3.x documents (JSON or YAML) and diff them
- Every change classified as breaking, non-breaking, or info, with a path and a human explanation
- Impact score for the whole change set
- Client migration hints for breaking changes
- Semver check: tells you whether the version bump matches the changes
- Severity filter and change summary
- Light and dark themes, 360px layout, strict CSP

## Why it matters

## Contributing
See CONTRIBUTING.md.

Most API diff tools only show raw differences. Drift classifies every change and tells you whether the version bump matches the changes — so you can ship the right semver bump first time.

## License

MIT
