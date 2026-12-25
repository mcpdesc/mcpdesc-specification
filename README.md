# MCP Description Specification

A portable, machine-readable contract format for describing Model Context Protocol servers.

> This repository is the canonical home of the MCP Description Specification.

## Status

| Version | Status | Canonical source |
|---|---|---|
| 0.9.1 | Current stable release | [`mcpdesc/mcpdesc-specification`](https://github.com/mcpdesc/mcpdesc-specification/tree/v0.9.1/spec/0.9.1) |
| 0.9.0 | Previous stable release | [`mcpdesc/mcpdesc-specification`](https://github.com/mcpdesc/mcpdesc-specification/tree/v0.9.0/spec/0.9.0) |
| 0.8.0 | Previous stable release | [`mcpdesc/mcpdesc-specification`](https://github.com/mcpdesc/mcpdesc-specification/tree/v0.8.0/spec/0.8.0) |
| 0.7.0 | Historical stable release | [`cisco-open/mcptoolkit-contract`](https://github.com/cisco-open/mcptoolkit-contract/tree/main/spec) |

The machine-readable form of this status is in [`specification-status.json`](specification-status.json).

MCP Description 0.9.1 is the current stable specification, with a canonical schema identity of `https://mcpdesc.org/schema/mcp-description/0.9.1.json`.
- it adds empty collection attributes, primitive and elicitation list presence semantics, and validation rule change history.
- the 0.9.1 [changelog](spec/0.9.1/CHANGELOG.md) and [migration guide](spec/0.9.1/guides/migration-0.9-to-0.9.1.md) describe the changes from 0.9.0.
- executable validation is maintained as `@mcpdesc/validator` in the [`mcpdesc/core`](https://github.com/mcpdesc/core) tooling repository.

MCP Description 0.9.0 builds on top of version 0.8.0 which 
- added MCP `2026-07-28` support, multi-protocol version server descriptions, and deterministic Effective Protocol Views
- and introduced reusable components, richer examples and interactions, primitive client capability requirements, elicitation declarations, formal MCP extension support, reusable security schemes, and conforming JSON and YAML serializations. 


## Repository roles

- `main` is the integration branch and the default view of the project. It carries every released specification version and, when development is active, the in-progress `spec/draft/`.
- Feature branches target `main` via pull request. When an active development version has been initialized, normative feature branches change `spec/draft/`.
- Released versions are frozen into their own version folder under `spec/` (for example `spec/0.9.0/`) and tagged (for example `v0.9.0`).
- `schemas/latest.json` identifies the current stable schema. When development is active, the working draft is described by `specification-status.json`.

## Project identity

The `{mcpdesc}` project is an independent open source community project. 

> The initial MCP Description specification and related tools originated at Cisco DevNet and were released through Cisco Open. This repository does not represent a Cisco product, service, official standardization effort, endorsement, partnership, or support commitment. Cisco employees may participate in the project, subject to Cisco's applicable contribution and approval policies.

## Repository structure

```text
spec/                         Per-version specification folders and optional active draft
schemas/mcp-description/      Versioned MCP Description JSON Schemas
proposals/                    Specification change proposals
scripts/                      Repository validation and maintenance scripts
ORIGIN.md                     Imported-source provenance
GOVERNANCE.md                 Current community governance
CONTRIBUTING.md               Contribution process and licensing terms
```

See [`scripts/README.md`](scripts/README.md) for the script execution map and links to the authoritative workflow documentation.

## Contributing

Start with [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`GOVERNANCE.md`](GOVERNANCE.md). Non-trivial normative changes should begin with an issue and a proposal.

There is no CLA, copyright assignment, or DCO sign-off requirement. By contributing, you represent that you have the right to submit the contribution under Apache-2.0, including any authorization required from your employer.

## License and attribution

Repository content is licensed under Apache License 2.0 unless explicitly stated otherwise.

See [`LICENSE`](LICENSE) (terms), [`NOTICE`](NOTICE) (copyright and attribution), [`ORIGIN.md`](ORIGIN.md) (import provenance), and [`MODIFICATIONS.md`](MODIFICATIONS.md) (changes to imported material).
