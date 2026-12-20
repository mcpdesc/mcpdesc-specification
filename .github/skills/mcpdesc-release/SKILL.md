---
name: mcpdesc-release
description: 'Prepare, validate, and coordinate MCP Description draft snapshots, validator snapshot exports, and stable specification releases. Use when asked to release, tag, export, freeze, or perform release readiness checks.'
argument-hint: 'draft.<iteration> <date> | rc.<iteration> <date> | validator <selector> <output> | stable <version> <date> | check'
---

# MCP Description Release

Use repository scripts as the source of deterministic release behavior. Do not reproduce their transformations manually.

## Procedure

1. Read `GOVERNANCE.md`, `AGENTS.md`, and `scripts/README.md`.
2. Confirm the worktree and branch. Release preparation belongs on a dedicated branch targeting `main`.
3. Choose exactly one preparation target:
   - Draft: `npm run release:prepare -- draft.<iteration> <YYYY-MM-DD>`
   - Release candidate: `npm run release:prepare -- rc.<iteration> <YYYY-MM-DD>`
   - Validator snapshot export: `npm run release:prepare -- validator <x.y.z|x.y.z-draft.n|x.y.z-rc.n|x.y.z-rev.YYYYMMDD> <output-directory>`
   - Stable: `npm run release:prepare -- stable <x.y.z> <YYYY-MM-DD>`
     The helper has end-to-end coverage in `scripts/test-freeze-version.mjs`. Review its complete output and complete the manual release decisions and prose.
4. Complete the review-required prose, proposal provenance, schema pointers, tests, or status changes printed by the script. Match `PROPOSALS.md` to the actual Markdown files in `proposal-snapshots/`. Use Git history for provenance. Apply the rule history checks below before tagging. Validator snapshot exports require an exact approved tag at a clean `HEAD`; schema deployment does not.
5. Run the matching local preparation check:
   - `npm run release:check -- draft`
   - `npm run release:check -- rc`
   - `npm run release:check -- stable <x.y.z>`
   These checks validate local metadata, not live schema hosting.
6. Run `npm test` and `git diff --check`. For a validator snapshot export, review its manifest, schema digest, semantic source, and fixture corpus before intake in `mcpdesc/core`.
   For a validator revision (`x.y.z-rev.YYYYMMDD`), before tagging confirm against GOVERNANCE.md "Validator revision selectors" that the defect qualifies (otherwise use the next draft), that the work is on `release/<major>.<minor>.x`, and that the repository changelog in the commit to be tagged records each correction, its normative source, the behavior before and after, and every changed or moved fixture. After tagging, publish a GitHub release that announces the behavior change and the affected fixtures.
7. Open a pull request with compatibility classification, validation results, and AI-assistance disclosure. Wait for CI and maintainer approval.
8. For a new draft, release candidate, or stable specification release, pin the exact clean preparation commit approved by the maintainer and hand off its schema bytes and full SHA to `mcpdesc.org`. The maintainer may copy the schema into that site's `public/schema/mcp-description/<snapshot>.json` and invoke its `publish-mcpdesc-schema` skill for source verification, Astro build, deployment, and live checks. Schema hosting precedes tagging; do not require an existing tag or treat a draft or unmerged preparation PR as an automatic blocker. Resolve pending review decisions through explicit snapshot approval. Site commit/push/deployment permission is separate.
9. After the canonical schema is live, run the matching networked publication check from the approved preparation checkout:
   - Draft: `npm run release:check -- draft-publication`
   - Release candidate: `npm run release:check -- rc-publication`
   - Stable: `npm run release:check -- stable-publication <x.y.z>`
   New companion schemas may be checked before tagging using a clean-commit catalog export with `--prepare` and `rules:check-publication -- <snapshot> <bundle> --schema-only`. This preview is not a final catalog publication.
10. Only after validation, live publication checks, and explicit maintainer tagging approval, create and push the annotated specification tag at the approved release commit. If integration changes the commit, repeat the relevant checks and compare schema bytes before tagging; never overwrite a published schema identity. Treat tags as exact snapshot identities, not authorization to publish tooling packages. Validator package release authority belongs to `mcpdesc/core`.
11. From the annotated tag, export final catalogs and validator snapshots and hand off documentation/catalog publication to `mcpdesc.org`. Verify GitHub release state and schema provenance. Verify validator intake and publication in `mcpdesc/core` separately.

## Rule history readiness

For specification snapshots using proposal 0040, run `npm run rules:changes`
and check the candidate's `validation/rule-changes/manifest.yaml` against
the stable baseline and implemented proposals. Verify dates, origin order,
maintenance context, snapshot links and coverage of shared rule IDs.
Reconcile contributions already written during implementation. Report missing
events for correction before tagging. A proposal with no rule impact needs
no placeholder event.

Check that the tag will contain the reviewed YAML files and their schema.
Keep provisional comparisons separate from stable history. No extra public
history manifest or JSON export is required. Leave historical tags unchanged.
When initializing the next draft, start with the new stable baseline and
an empty origins list. Do not copy previous event files into the new draft.

## Boundaries

- Draft and release-candidate tags do not update `schemas/latest.json` or make a version stable.
- Stable releases use `freeze-version.mjs`; draft snapshots do not.
- This repository exports approved snapshot inputs and does not publish `@mcpdesc/validator`.
- Never rewrite or move an existing release tag.