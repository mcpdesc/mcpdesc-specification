# Proposal 0040: Validation Rule Change History

- Status: Implemented
- Author(s): @ObjectIsAdvantag
- Created: 2026-12-18
- Target version: Future / undecided (0.9.1 is the proposed first comparison)
- Related issues: [#132](https://github.com/mcpdesc/mcpdesc-specification/issues/132)
- Review PR: https://github.com/mcpdesc/mcpdesc-specification/pull/133

## Summary

Record validation rule changes as contributors implement each proposal.
Keep one YAML file per proposal alongside the draft catalog. A tagged
specification contains the records needed to build a release changelog
and a history for each rule.

## Problem

A catalog shows the rules for one snapshot. Comparing catalogs reveals
edited fields, but a change to a shared schema can affect several checks
without editing their records. A corrected citation can also change a record
without affecting any validation outcome.

The 0.9.1 review had to reconstruct why two proposals changed the same merge
rule. A single release note for that ID could hide either contribution.
Reviewers need to see each change while the supporting edits are still
in the pull request. Readers need to follow retired IDs to their successors.

## Goals

- Capture intent, evidence and attribution during implementation.
- Support both a release view and a chronological view by permanent rule ID.
- Keep publication and validation compatible with existing consumers.

## Non-goals

This proposal does not change document conformance, diagnostic semantics,
rule identity policy or website navigation. It does not introduce a separate
history of unchecked requirements or reconstruct requirements before 0.9.0.

## Background and primary references

- [Governance](../GOVERNANCE.md) separates proposal review from implementation.
- [Proposal 0024](0024-validation-rule-identity-and-provenance.md) defines rule identity.
- [Proposal 0033](0033-complete-validation-catalog.md) addresses catalog coverage.
- [0037](https://github.com/mcpdesc/mcpdesc-specification/pull/125) and
  [0038](https://github.com/mcpdesc/mcpdesc-specification/pull/127) illustrate overlapping changes.

## Proposed normative behavior

The requirements below apply to repository contributions and release
preparation. Document validators MUST remain independent of change records.

### Authoring and review

1. A draft proposal SHOULD identify likely impacts on requirements, rules
   and diagnostics. Acceptance alone MUST NOT create a published event.
2. Each implementation PR MUST include the corresponding changes in
   `spec/draft/validation/rule-changes/<proposal-number>.yaml`.
   Contributors MAY refine events throughout implementation. A subsequent
   PR for the same proposal and rule MUST update its existing event.
3. Changes outside a proposal MUST use `maintenance-<slug>.yaml` with a
   descriptive, stable origin. A citation to an older proposal does not make
   that proposal the origin of a maintenance edit.
4. Reviewers MUST compare the PR against its target branch. Cover every
   changed rule record, including wording, references and fixture citations.
   Also inspect requirements, shared schema definitions and processing
   behavior for impacts invisible in the registry. A change to a requirement
   with no rule impact SHOULD be explained in the PR.
5. If implementation is withdrawn, remove its events with the reverted
   changes and review any remaining contributions to the same rules.

### Event identity and meaning

A file MUST name one origin and contain a non-empty list of events. Each
event is unique by target release, origin and rule ID. The source manifest defines
the order of contributions. Proposal numbers alone do not establish chronology.

### Source manifest

Each draft MUST maintain `validation/rule-changes/manifest.yaml`. It names
the baseline and lists every contribution exactly once, oldest first.
Each implementation PR MUST register new files, keep the metadata current
as scope evolves and remove entries for withdrawn files.

```yaml
baseline:
  snapshot: "0.9.0"
origins:
  - type: maintenance
    id: draft-initialization
    title: Initialize the 0.9.1 draft
    introducedOn: "2026-12-06"
    file: maintenance-draft-initialization.yaml
    summary: Point inherited rule references to permanent proposal records.
  - type: proposal
    id: "0038"
    title: Primitive List Presence
    introducedOn: "2026-12-07"
    file: 0038.yaml
    source: ../../proposal-snapshots/0038-primitive-list-presence.md
    summary: Preserve root list presence during projection and merge.
```

Every entry MUST provide a type, ID, title, introduction date, local
filename and summary of the catalog impact. Proposal entries MUST also
link to the corresponding proposal snapshot relative to the manifest.
Maintenance entries explain why the work was necessary without a proposal.
Type and ID MUST match the contribution. The validator rejects missing,
duplicate and unlisted files.

`introducedOn` records the first implementation date in the working draft
as YYYY-MM-DD. Later edits retain that date. List order breaks same-day
ties. Readers can reverse the list for newest-first presentation. The
manifest is a source file in the tag. It has no publication or integrity role.

### Contribution fields

| Field | Meaning |
|---|---|
| `proposal` or `maintenance` | Exactly one file-level identifier matching the filename. Quote proposal numbers to retain leading zeroes. |
| `rule` | Permanent catalog ID. |
| `lifecycle` | `introduced`, `modified` or `retired` for this event. Catalog status remains separate. |
| `changes` | Non-empty set of effects. Initial labels are `relaxation`, `restriction`, `behavior`, `diagnostic`, `editorial`, `reference`, `evidence`, `split` and `merge`. |
| `summary` | Short statement of what changed. |
| `requirements` | Optional list of relevant requirement anchors. These links do not assign enforcement to a rule. |
| `schema` | Optional list of JSON Pointers into the applicable document schema, in URI fragment form. |
| `diagnostic`, `compatibility` | Optional explanations of diagnostic effects and consumer actions. |
| `replacedBy` | Optional successor IDs on a retirement. Consumers derive predecessor links. |

A rule introduced by one proposal may be modified by another in the same
release. Check the combined transitions against both catalogs. A split
records retirement and each introduction separately. A merger can reference
the same successor from several retired IDs. Reject dangling or cyclic
replacement links.

### Release and consumption

Use the previous stable catalog as the baseline for the release series.
Record it in `manifest.yaml` under `baseline.snapshot`. An editorial revision compares against the snapshot
it revises. On initializing a new draft, start a fresh set of contributions.

The release review MUST reconcile the accumulated events with both catalogs
and the approved changes. A record already covered by one proposal cannot
satisfy another proposal's review. Freeze the reviewed files with the
specification tag. A candidate is a provisional comparison with the baseline.
Consumers MUST NOT count successive candidates as separate stable events.

The documentation importer reads the files from the same immutable tag as
the catalog. It can group events by lifecycle and rule, then show each
origin under the appropriate version, newest version first. Derive record
field differences and fixture counts from the two catalogs. Attribute
them to an individual proposal only when supported by evidence.

## Schema impact

Validate contributor YAML locally against a dedicated JSON Schema for
contributions and the source manifest. No changes to the MCP Description document schema, validation
rule format, result format, public catalog manifest or discovery index.

## Examples

The following excerpts illustrate independent contributions to one rule.
Each file evolves alongside its proposal.

`validation/rule-changes/0037.yaml`

```yaml
proposal: "0037"
events:
  - rule: mcpdesc.view.merge
    lifecycle: modified
    changes: [behavior, evidence]
    summary: Treat omitted and empty declaration attributes as equivalent during merge.
    requirements: [req-merge-collections]
```

`validation/rule-changes/0038.yaml`

```yaml
proposal: "0038"
events:
  - rule: mcpdesc.view.merge
    lifecycle: modified
    changes: [behavior, editorial, reference, evidence]
    summary: Preserve root primitive list presence for each protocol version.
    requirements: [req-merge-primitive-presence]
    diagnostic: Report a conflict when omitted and present lists cannot both be preserved.
```

If 0037 has already landed, the 0038 review still needs its own event.
A later fixture correction for 0038 updates that event in place.

## Compatibility

Compatible addition. Existing consumers can ignore the files. A missing
history in an older tag means history is unavailable, not that no rules changed.

## Migration

Use 0.9.0 as the first stable catalog publication. Infer initial membership
from that catalog without modifying its tag. Reconcile the 0.9.1 review
once to seed the first comparison. Leave all published candidates intact.

## Security and privacy considerations

Read records from the same verified source revision as the specification.
Validate file names, links and IDs and escape contributor text when rendering.
Keep private reports, credentials and user documents out of history.

## Alternatives considered

- Reconstructing the history at release loses attribution and delays review.
- A single shared YAML file increases merge conflicts across concurrent PRs.
- A separate JSON export and public history manifest would duplicate distribution,
  versioning and verification work. The identified documentation consumer
  already imports the tagged source. No independent consumer currently
  requires a separately downloadable or verifiable history. Revisit this
  only if such a use case appears. Existing catalog and validator bundle
  manifests retain their current roles.

## Open questions

- Which release should first require change records?
- Should a PR with no registry diff but a schema change require an explicit
  reviewer acknowledgement of its rule impact?

## Implementation and validation plan

1. Update contributor guidance and PR templates. Add the source schema and
   the first comparison on a separate implementation branch.
2. Check changed IDs against events added or revised by the PR. Test an
   existing event from another origin, citation-only edits, splits, missing
   anchors and duplicate events. Require human review of semantic attribution.
3. Check release completeness against the baseline. Verify an older tag
   remains readable and existing published artifacts are unchanged.
4. Exercise both documentation views from tagged inputs in the website
   repository. Confirm that provisional events do not duplicate stable ones.

## Decision record

Draft. Discussion continues in [issue 132](https://github.com/mcpdesc/mcpdesc-specification/issues/132).
