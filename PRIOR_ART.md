# Prior Art and Gap Analysis: Drift

Drift sits next to established tools in this space. This page describes what common
alternatives cover and where Drift adds value.

## Capability comparison

| Capability | Drift | Typical alternative |
| --- | :---: | :---: |
| Classifies changes by compatibility | Yes | Raw diff only |
| Checks semver bump against changes | Yes | No |
| Runs offline with zero dependencies | Yes | Cloud or CLI install |

## The gap this project closes

Most API diff tools only show raw differences. Drift classifies every change as breaking, non-breaking, or info, and tells you whether the version bump matches the changes — so you ship the right semver bump the first time.

## What is intentionally out of scope

- No hosted service, user accounts, or cloud sync.
- No telemetry: all analysis runs locally on your machine.
- Input formats and languages are limited to those listed in the README.

## Status

This gap analysis is reviewed with each release. Comments and corrections are welcome in
[Discussions](https://github.com/nikhilgiri047/drift/discussions).
