# MCP Description Specification governance

Last updated: 2026-12-19

This repository is governed as part of the independent `{mcpdesc}` open source project. The [organization-level governance](https://github.com/mcpdesc/.github/blob/main/GOVERNANCE.md) remains applicable; this document defines the specification-specific process.

## Scope

This repository maintains:

- the normative MCP Description specification;
- versioned JSON Schemas;
- specification examples and conformance-oriented test fixtures;
- proposals and design records;
- release planning and migration guidance.

## Specification status

Current stable and prerelease status is recorded in
[`specification-status.json`](specification-status.json) and summarized in the
repository [`README.md`](README.md). Public draft and release-candidate tags
identify review and interoperability baselines without satisfying the approval
requirements for a stable specification release.

## Roles

### Contributors

Anyone may propose, discuss, review, document, test, or implement specification improvements.

### Maintainers and specification editors

Maintainers steward the repository, facilitate community review, preserve coherence and compatibility, approve changes, manage branches, and publish releases. Maintainers administer project assets but do not acquire contributor copyrights.

Additional maintainers may be appointed under the `{mcpdesc}` organization governance after sustained constructive participation and approval by existing maintainers.

## Decision process

The project uses a lightweight, consensus-oriented process.

### Editorial and non-normative changes

Typographical fixes, link corrections, and non-normative clarifications may be accepted through normal pull-request review when they do not change conformance requirements.

### Normative compatible changes

A compatible normative change should include:

1. a public issue describing the problem;
2. a proposal when the change is non-trivial;
3. normative text, schema changes, and examples where applicable;
4. compatibility and security analysis;
5. a changelog entry;
6. maintainer approval after reasonable community review.

### Breaking or potentially breaking changes

Breaking changes should be rare. A potentially breaking change must include clear justification, affected examples, migration guidance, and an explicit compatibility decision. It should normally remain open for public review for at least 30 days unless a security issue or release-blocking defect justifies a shorter period; the reason for shortening review must be documented.

A proposed release should preserve documents conforming to the current stable specification wherever reasonable. Any proposal that invalidates a document conforming to the current stable specification requires explicit maintainer approval and migration documentation.

## Proposal lifecycle

Proposals are working documents used to refine a major or otherwise non-trivial
change while its normative implementation is developed in the active draft.
Deliberation happens in a GitHub issue; the proposal document captures the design
and the decision.

Proposal statuses are:

- **Draft** — under active authoring;
- **Review** — complete enough for community review;
- **Accepted** — approved for inclusion in the specification;
- **Rejected** — not adopted, with rationale;
- **Withdrawn** — withdrawn by its author;
- **Implemented** — incorporated into a draft or release;
- **Superseded** — replaced by a later proposal.

Proposal numbers are assigned sequentially. Acceptance of a proposal does not itself publish a specification release.

### How a proposal moves through the process

1. **Open an issue** describing the problem and use cases. Discussion and deliberation happen there.
2. **Author the proposal** on a `feature/<slug>-proposal` branch using [`proposals/0000-template.md`](proposals/0000-template.md), with status `Draft` then `Review`, and open a pull request.
3. **Implement and review** the proposal on a `feature/<topic>` branch that changes `spec/draft/` and the affected schema, examples, fixtures, and `spec/draft/CHANGELOG.md`. Review and deliberation continue in the corresponding issue and proposal pull request.
4. **Capture the proposal revision** under `spec/draft/proposal-snapshots/` and list it in `spec/draft/PROPOSALS.md`. Inclusion in a specification version's snapshot folder means that proposal is implemented for that version. Git history for the version is the source of truth for when the snapshot entered the specification; do not maintain a separate per-proposal status or digest ledger.
5. **Decide** the proposal after its implementation and review are complete. An **Accepted** proposal is merged into the root `proposals/` directory on `main`, where it becomes the durable decision record, and is marked **Implemented** when its normative changes are present in the active draft. A **Rejected** or **Withdrawn** proposal stays as its closed pull request and issue on GitHub, with the rationale recorded there; its normative implementation is removed from the active draft and it is not stored in the root `proposals/` directory.

The root `proposals/` directory therefore contains accepted or implemented proposals. Proposal-revision snapshots in the active draft are separate implementation inputs governed below; they are not accepted proposal decision records.

### Draft snapshots and review-stage proposals

Implementing a review-stage proposal in the active draft enables community implementation and interoperability feedback on concrete text and schemas; it does not shorten or replace proposal review. The canonical review-stage proposal remains in its pull request and is not merged into the root `proposals/` directory until accepted.

For each proposal implemented in the active draft:

1. the corresponding public issue and proposal pull request MUST be identified;
2. `spec/draft/PROPOSALS.md` MUST list every proposal snapshot included in that specification version and link to the snapshot under `proposal-snapshots/`;
3. snapshots MUST preserve the intent, scope, compatibility commitments and unresolved decisions of the proposal. Editorial changes are allowed;
4. the proposal and its snapshot MUST identify the public issue and the proposal PR in their headers using the [proposal template](proposals/0000-template.md);
5. when an active draft is published as a prerelease, it MUST NOT be represented as a stable release or a claim of community consensus; and
6. proposal acceptance MUST still follow the normal review period, resolution of substantive feedback, and an explicit maintainer decision. Inclusion in an unpublished draft is not evidence that acceptance is predetermined.

Fill in `Review PR` once the proposal PR exists, before including its snapshot.
Use the proposal PR even while its status is `Draft`. Link the implementation
PR back to that discussion. Record the proposal status at capture.

Reviewers compare the implementation and snapshot with the design in the
proposal PR. Wording and examples may differ if they preserve the same
behavior. Discuss substantive differences in the issue and proposal PR,
revise the design there and refresh the snapshot. Git records revisions.
A published tag preserves the exact specification tree.

If an included proposal is later rejected or withdrawn, its normative implementation MUST be removed from the active draft. The proposal decision and rationale MUST be recorded in its issue and pull request. Published tags remain immutable historical records of their specification trees.

### Incremental rule history

For drafts using [0040](spec/draft/proposal-snapshots/0040-validation-rule-change-history.md),
record rule impacts in each implementation PR. Refine the same event as
work proceeds. Another proposal affecting the same ID needs its own event.
Review schema and processing changes even if the registry is unchanged.
When withdrawing an implementation, remove its contribution and reassess
other events on the same IDs.

Before tagging, reconcile accumulated events against the previous stable
catalog and the implemented proposal snapshots. Keep the records in the tag.
Register each contribution in `rule-changes/manifest.yaml` in the same PR.
Keep its title and impact summary current. Preserve the first implementation
date and chronological order. Remove the entry when withdrawing its file.
Start each new draft with a fresh baseline and no inherited events.
Candidate comparisons are provisional. No additional public manifest or
JSON export is required.

## Branch and release model

- `main` is the integration branch and the default view of the project. Community-released specification versions live in `spec/<version>/`, historical releases may use pointers to their canonical source, and, when development is active, the in-progress specification lives in `spec/draft/`.
- All contribution branches target `main` via pull request. When an active development version has been initialized, normative feature branches change `spec/draft/` and all corresponding artifacts.
- Community stable releases are frozen into `spec/<version>/` and tagged. The next `spec/draft/` is initialized only when development of the next version explicitly begins.
- When initializing a draft from a released baseline, start its proposal manifest empty and do not carry forward the baseline's proposal snapshots. Keep the released manifest and snapshots unchanged, and redirect inherited historical references to durable proposal records. Add snapshots and manifest entries only when proposals are implemented in the new version.
- `schemas/latest.json` identifies the latest stable schema, not the active draft.
- Draft status may be represented separately in `schemas/draft.json` and `specification-status.json`.
- Maintainers may publish annotated draft snapshot tags named `v<version>-draft.<iteration>` for community feedback. A draft snapshot does not change the `mcpdesc` conformance version, freeze `spec/draft/`, update `schemas/latest.json`, or satisfy the approval requirements for a stable release.
- Maintainers may publish annotated release-candidate tags named `v<version>-rc.<iteration>` after selecting a draft baseline for final interoperability and release review. A release candidate remains a prerelease: it does not update `schemas/latest.json`, freeze a stable version folder, or imply acceptance of review-stage proposals. Each candidate uses its own immutable schema identity and must pass the same publication checks as other snapshots before tagging.
- Before tagging, maintainers MUST run the preparation and local release checks documented in [`scripts/README.md`](scripts/README.md) for the applicable release type. Drafts and release candidates MUST also pass their corresponding publication check after the canonical schema URL is live. A stable release review MUST verify that its canonical schema satisfies the publication requirements in the specification.
- Publishing a specification snapshot requires passing validation, synchronized normative text and schemas, examples, changelog and migration guidance, an explicit maintainer decision, and an annotated version tag.

### Published snapshot maintenance

The **published conformance artifacts** for a snapshot are its normative requirements, canonical schema bytes and `$id`, semantic validation behavior, and proposal-revision provenance. Changing any of those artifacts requires a new public draft snapshot, release candidate, or stable specification release, as applicable, except that a [validator revision](#validator-revision-selectors) may correct defective semantic validation behavior of a stable release. Existing specification tags remain immutable.

Examples, conformance fixtures, serialization fixtures, changelogs, FAQs, guides, governance documents, and release-page prose are non-normative, maintainable supporting material. They may be corrected on `main` without publishing a new conformance snapshot when the correction does not alter normative requirements, schema acceptance, or semantic validation behavior. Corrected examples and fixtures MUST remain valid for their declared purpose and pass the repository test suite. Such corrections must not be presented as changing the meaning or behavior of an existing snapshot.

Strictly editorial corrections to specification prose MAY be published as an immutable **editorial edition** of an existing release candidate or stable release. An editorial edition:

- MUST NOT change document-conformance requirements, canonical schema bytes or identity, semantic validation behavior, or proposal-revision provenance;
- MAY correct non-normative examples, conformance fixtures, and serialization fixtures when the correction preserves their declared purpose and does not change conformance semantics;
- MUST retain the base snapshot's `mcpdesc` value, `$schema` URI, and validator selector;
- MUST identify its immutable base snapshot and use an annotated tag formed by appending SemVer build metadata `+editorial.<iteration>` to the base tag, for example `v0.8.0-rc.4+editorial.1` or `v0.8.0+editorial.1`;
- MUST use a positive, monotonically increasing editorial iteration for a given base snapshot;
- MUST pass the repository editorial-edition check against the base tag before tagging; and
- MUST be reviewed as editorial and must link to a public issue or pull request explaining why meaning is unchanged.

SemVer build metadata distinguishes immutable editorial editions but does not establish version precedence. Repository status metadata records the current editorial iteration for consumers that need ordering. A change to an RFC 2119/8174 requirement keyword, a conformance condition, or text whose effect is reasonably ambiguous is normative unless review establishes otherwise, and normally requires a new conformance snapshot instead of an editorial edition. Editorial-edition tags never move or replace their base tags.

### Validator revision selectors

After a stable release, a correctness defect in its semantic validation MAY be corrected by a dated **validator revision** instead of a new specification version. A validator revision is an exception to the immutability of published conformance artifacts and MUST be considered carefully (see [Downstream impact](#downstream-impact-of-a-validator-revision)).

#### When a revision is allowed

A defect qualifies only when the validator contradicts the stable release's normative text, or a normative MCP source for a protocol revision that the release supports, and reviewers can cite the sentence or definition the validator violates. The corrected behavior MUST follow from that text without a new interpretation.

#### When a new snapshot is required instead

The correction MUST instead go into the next draft snapshot, release candidate, or specification version when it:

- changes normative text, canonical schema bytes, `$id`, or the `mcpdesc` value;
- resolves text that is ambiguous, silent, or contradicted by another source, which requires an interpretation or an arbitration;
- changes MCP Description policy, adds a rule or diagnostic, or changes more than the identified defects; or
- makes documents that the stable selector accepts invalid, unless review records why the normative text requires the stricter behavior and why the downstream impact is acceptable.

When in doubt, use the draft. While a later version is in development, a correction that also applies there is made in the draft as well.

#### How a revision is made

A validator revision:

- MUST be tracked by a public issue that states the defect, its normative source, the behavior before and after, and whether the correction accepts more documents, fewer, or both;
- MUST be prepared on a `release/<major>.<minor>.x` maintenance branch created from the latest tag of that release line while a later specification version is in development on `main`;
- MUST retain the stable release's canonical schema bytes, `$id`, `mcpdesc` value, and normative text;
- MAY change semantic validation behavior and conformance fixtures only as needed to correct the identified defects;
- MUST record, in the repository changelog of the commit that is tagged, each correction, its normative source, the behavior before and after, and every conformance fixture added, removed, moved between expected outcomes, or changed. A record added after tagging cannot become part of the tag and does not replace this requirement;
- MUST use an annotated tag `v<version>-rev.<YYYYMMDD>` on an exact clean commit, with the corresponding validator selector `<version>-rev.<YYYYMMDD>`, after the validator release checks pass; and
- MUST NOT replace the stable release or earlier revisions, which remain immutable selectors that consumers may continue to use.

Editorial editions of a stable release are prepared on the same `release/<major>.<minor>.x` maintenance branch while a later version is in development.

#### Downstream impact of a validator revision

Conformance fixtures and validator behavior are consumed by normative tooling: validators, `@mcpdesc/core`, CLIs, editors, and conformance suites that pin expected outcomes. A fixture that moves from `expected-invalid` to `expected-valid`, or whose content changes, silently changes what that tooling treats as conforming unless its maintainers know about it. Therefore:

- a revision MUST NOT change a fixture without listing the change in its changelog record;
- the fixtures at the stable tag remain unchanged, so tooling that pins the stable selector keeps the original behavior;
- maintainers MUST announce the revision: a GitHub release for the revision tag that links the issue and changelog record, and states the behavior change and the affected fixtures; and
- downstream packages that change their default selector to the revision SHOULD announce it as a behavior change in their own release notes.

### Specification artifact export

After an approved specification tag identifies an exact clean commit,
maintainers MAY export a reviewable copy of the [published specification
artifacts](#published-snapshot-maintenance) for use by downstream consumers.
An export records the specification snapshot, schema digest, semantic validation
implementation, and conformance fixtures included in the handoff.

The specification tag and source commit provide informational provenance.
Consumers are responsible for reviewing the exported artifacts, preserving the
behavior of versions they publish, and defining their own package versions and
release process. Export does not authorize publication by a consumer.

## Intellectual property and contributions

Repository content is licensed under Apache License 2.0 unless explicitly stated otherwise.

By submitting a contribution, a contributor agrees that it may be distributed under Apache-2.0 and represents that they have the right to submit it under that license, including any authorization required from their employer.

Contributors or their employers retain copyright in their respective contributions. The project requires no CLA, copyright assignment, or DCO sign-off.

Existing copyright and attribution notices must be preserved. Third-party materials remain subject to their original terms.

## AI-assisted contributions

AI assistance is permitted, but its use and extent must be disclosed in the relevant issue or pull request. The human contributor remains responsible for correctness, originality, licensing, security, and review.

## Relationship to Cisco-originated work

The initial MCP Description specification and related tools originated at Cisco DevNet and were released through Cisco Open. The `{mcpdesc}` project builds on that open-licensed foundation as an independent initiative.

This repository does not represent a Cisco product, service, official standardization effort, endorsement, partnership, certification, sponsorship, or support commitment. Cisco employees may participate in the project, subject to Cisco's applicable contribution and approval policies.
