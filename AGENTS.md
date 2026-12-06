# AGENTS.md — MCP Description Specification

Guidance for AI coding assistants and human contributors.

## Mission

Maintain a precise, portable, machine-readable description format for MCP servers while keeping normative text, JSON Schemas, examples, and release notes synchronized.

## Locked constraints

- v0.9.0 is the current stable release in this repository, frozen in `spec/0.9.0/`; its schema is `schemas/mcp-description/0.9.0.json`.
- v0.8.0 is the previous stable release, frozen in `spec/0.8.0/`.
- v0.7.0 remains frozen; its canonical source remains Cisco Open.
- The active draft for 0.9.1 is in `spec/draft/`, based on the frozen 0.9.0 release.
- `schemas/latest.json` identifies the current stable release and MUST NOT point to draft or prerelease content.
- No CLA, copyright assignment, or DCO is required.
- Preserve copyright, licensing, attribution, origin, and modification records.

## Specification discipline

When an active development version has been initialized, update all affected artifacts for every normative change:

1. section source under `spec/draft/sections/`;
2. assembled `spec/draft/mcp-description.md`;
3. versioned JSON Schema;
4. examples and fixtures;
5. `spec/draft/CHANGELOG.md`;
6. migration or compatibility notes;
7. proposal snapshot list in `spec/draft/PROPOSALS.md`, when applicable.

Do not silently make the schema more or less permissive than the normative text.

The `mcpdesc/core` repository owns the published `@mcpdesc/validator` package,
immutable runtime snapshots, and frozen validator fixtures. This repository
owns mutable candidate semantics and exports approved, tagged snapshot bundles
for manifest-verified intake there. Do not recreate a published validator
package or publication workflow here.

Use RFC 2119/8174 key words only for genuine normative requirements and keep capitalization consistent.

## Draft workflow

- Each specification version lives in its own folder under `spec/`. In-progress work happens in `spec/draft/`; released versions are frozen into `spec/<version>/` except for reviewed errata to non-normative supporting material.
- Develop each normative change on a `feature/<topic>` branch that targets `main` (for example `feature/support-meta`) and edit `spec/draft/` only. Corrections to released examples, fixtures, and documentation must not change conformance semantics and must follow the editorial-edition policy in `GOVERNANCE.md`.
- Release by freezing `spec/draft/` into `spec/<version>/`, tagging the version, and updating the stable schema pointers. Initialize the next `spec/draft/` only when development of the next version explicitly begins.
- When initializing a draft from a released version, start `spec/draft/PROPOSALS.md` empty and omit inherited `proposal-snapshots/`; retain links to the released manifest and redirect historical references to durable proposal records.
- Link each normative pull request to an issue and, when applicable, a proposal.
- Keep `spec/draft/PROPOSALS.md` as a concise list of proposal snapshots included in the specification version. Inclusion means implemented in that version; use Git history as the source of truth for changes.
- Keep changes focused; separate research/proposals from normative implementation when practical.
- Prefer primary MCP specification sources for protocol claims.
- Distinguish runtime MCP behavior from static description concerns.

## Validation

Run:

```bash
npm test
```

When adding, changing, renaming, or removing an `expected-warning` fixture,
update `expectedWarningCodesByFixture` in
`scripts/validate-repository.mjs` with its exact diagnostic codes and
multiplicities. Do not suppress warnings emitted by ordinary examples or
repository content.

Do not bypass failing checks. Explain any test limitation honestly.
See [`scripts/README.md`](scripts/README.md) for how repository scripts enter local validation, CI, and release workflows.

## AI disclosure

Any pull request containing AI-assisted content must disclose the tool and extent of assistance. The human author remains accountable for the result.
