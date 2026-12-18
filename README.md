# Drift

Offline OpenAPI 3.x contract diff. Built for API developers who need to classify breaking changes and ship the right semver bump.

![Drift dashboard](docs/screenshots/overview.png)

## Quick start

```bash
cd drift
npm test           # 3 tests, node --test
npm run lint       # syntax check
npm start          # http://127.0.0.1:8060
```

Expected: a local dashboard opens showing a diff between two API specs with impact score.

## Why it exists

Most API diff tools only show raw differences. Drift classifies every change as breaking, non-breaking, or info, and tells you whether the version bump matches the changes — so you can ship the right semver bump first time.

## Who it's for

- API developers comparing spec versions
- Platform engineers managing API contracts
- Teams enforcing semver policies
- Anyone who needs to know what breaks before shipping

## Key features

- Paste two OpenAPI 3.x documents (JSON or YAML) and diff them
- Every change classified as breaking, non-breaking, or info, with a path and a human explanation
- Impact score for the whole change set
- Client migration hints for breaking changes
- Semver check: tells you whether the version bump matches the changes
- Severity filter and change summary
- Light and dark themes, 360px layout, strict CSP

## Badges

![tests](https://img.shields.io/badge/tests-3%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

## Documentation

- `docs/` — API diff guide, semver policy, migration hints

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).


## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nikhilgiri047/drift&type=Date)](https://star-history.com/#nikhilgiri047/drift&Date)

## License

MIT