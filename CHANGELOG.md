# Changelog

This changelog records repository governance, release-process, and project-tooling changes. 

Changes to the MCP Description specifications are recorded in the versioned specification changelogs, see [0.9.1 CHANGELOG](spec/0.9.1/CHANGELOG.md).

## Unreleased

- Clarify the release skill's schema-first handoff to mcpdesc.org: publish exact
  approved preparation bytes, pass the matching live publication check, then
  create the annotated tag and export final documentation/catalog inputs.
  Distinguish snapshot approval from site deployment permission and local
  release checks from networked publication checks.

- Test diagnostic attribution for all six example map placements and check
  applicability only on active catalog records.

- Check native projection fixtures for omitted, empty, filtered and populated
  lists of each primitive type and for individual selection from omitted lists.

- Exercise 128 primitive-list merge combinations in the protocol view tests.

- Add an optional differential validation audit for proposals 0037 and 0038.

## 2026-12-06 — 0.9.1 draft

- Initialized the [0.9.1 working draft](spec/draft/CHANGELOG.md) from the frozen 0.9.0 release and added a released-corpus compatibility check. The 0.9.0 schema remains the stable pointer.

## 0.9.0 release — 2026-11-16

- Released the stable 0.9.0 artifact tree and promoted Proposals 0024–0036 as durable decision records. Downstream default adoption remains a separate coordination step.
- Simplified proposal tracking: inclusion in the versioned snapshot list means implemented in that specification version; Git history is the source of truth for changes, without separate capture-status or digest bookkeeping.

## 2026-10-24 — Stable maintenance policy

- Established dated validator revisions and `release/<major>.<minor>.x` maintenance branches for correcting stable validation defects without changing frozen schemas or normative text.

## 2026-10-21 — Validator maintenance

- Published the first dated validator revision for 0.8.0 and added regression coverage for the corrected protocol-scoped Tool-schema behavior.

## 2026-10-20 — Repository validation

- Separated expected fixture warnings from repository warnings and required exact diagnostic-code counts for warning fixtures.

## 2026-09-09 — Release governance

- Formalized stable artifact freezing and immutable editorial corrections, added release-date safeguards, and adopted the pre-1.0 policy allowing breaking changes in `0.x` minor releases.