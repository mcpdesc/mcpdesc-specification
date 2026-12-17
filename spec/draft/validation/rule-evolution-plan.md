# Validation Rule Evolution: Workflow Plan

Status: methodology agreed in maintainer discussion, 2026-12-15. A manual,
tentative catalog changelog reconstruction from proposals 0037 and 0038 is
authorized. This does not implement a new catalog format, approve rule identities,
or authorize a release. AI assistance: prepared with GitHub Copilot from
maintainer discussion.

## Goal

Give adopters a clear, evidence-backed account of validation rule changes between
specification releases: what changed, why, where it applies, which definition
identities are affected, and what consumers need to do.

Capture intent and rule impact during proposal implementation, when those
decisions are made. Use an independent source comparison to check completeness,
not to reconstruct all intent after implementation is finished.

## Restart Boundary

This planning work starts from `e63f24a` on `feature/0.9.1-review`, before the
`feature/validation-rule-lineage` experiment. That experiment is preserved
separately as research. Its generators, locks, approval gates, proposed counts,
and retrospective revision assignments are not adopted by this plan.

Earlier confirmations remain useful evidence of intended behavior. They are
not approval of exhaustive coverage, a final identity model, or a release.
No historical tags, schemas, catalogs, or requirement anchors are rewritten.

## Two Complementary Workflows

### Proposal Implementation: Record Intent

For each proposal, record validation impact while designing and implementing it:

1. Identify changed obligations and their boundaries independently of existing
   rule records or anchor locations. Include permissions, assertions, table
   entries, applicability, diagnostics, and processing guarantees, not only
   structural acceptance.
2. Enumerate affected surfaces and operations. For example, an empty root-list
   change explicitly names `tools`, `resources`, `resourceTemplates`, and
   `prompts`, including relevant omission, empty, non-empty, projection, and
   merge consequences. Explain which protocol or dialect dimensions matter.
3. Identify existing rules affected by each obligation, missing rules, and
   responsibilities that a document validator cannot establish. Distinguish
   enforcement ownership from shared implementation dependencies.
4. Decide whether to retain, revise, introduce, retire, replace, split, or merge
   rules, with rationale and compatibility consequences. Record unresolved
   choices and their resolution in the proposal and issue review. Reserve
   formal source-conflict arbitrations for the existing arbitration mechanism;
   ordinary maintainer decisions are not automatically source arbitrations.
5. Revisit requirement anchors and catalog citations after defining obligation
   and rule boundaries. Add, relocate in the mutable draft, split, or replace
   anchors as justified. Preserve published meanings and historical links;
   record mappings when boundaries change. A rule ID is not a requirement ID,
   and changing a citation is not by itself a behavioral revision.
6. Implement synchronized text, schema, rule records, diagnostics, and fixtures.
   Cover changed outcomes and relevant unchanged controls. Label external-context
   claims and delegated operations honestly instead of presenting document
   acceptance as proof of processing behavior.
7. Update the catalog changelog content and migration explanation in the same
   implementation review. Revisit that content when follow-up edits change the
   impact, including edits that are smaller than a new proposal.

A proposal can explicitly record no validation-rule impact, with a reason.
Small changes without a proposal need the same analysis in their issue or pull
request; the workflow must not create an exemption for them.

### Integration and Release: Check Completeness

Compare exact old/new source trees independently of the authored impact records.
Align stable and draft paths. Inspect full specification sources, schemas,
catalogs, external dependency pins, relevant runtime changes, and fixture
inventories. Anchors aid attribution but do not delimit the comparison universe.

Every discovered difference needs a disposition: intended behavior change,
applicability change, editorial/equivalent change, implementation correction,
mechanical release binding, or unresolved. Group several source differences
when they implement one change, but do not discard siblings because their rule
already has a passing fixture.

Check both directions:

- Every specification change has accounted-for rule and operation consequences,
  or a reviewed reason that it has none.
- Every catalog or validator change has a normative basis or a documented
  implementation-correction rationale.

Require evidence against the independently reviewed obligation/surface matrix.
Counting authored examples or requiring one fixture per family is insufficient.
Review evidence quality separately from intent: schema slices, full document
validation, warning attribution, preservation, and operation comparisons answer
different questions.

Automation can check inventory membership, references, freshness, and required
evidence slots. Human review remains responsible for semantic interpretation,
the adequacy of the partition, equivalence, and compatibility decisions. Do not
claim an automated proof of arbitrary natural-language completeness.

## Catalog Changelog Product

The specification repository owns release meaning. The website mirrors or renders
canonical content; it does not infer revisions from record differences.

Each reader-facing entry should explain:

- affected rule identities and the adopted revision or successor relationship;
- previous and new behavior, including affected surfaces and applicability;
- the rationale and originating proposal, issue, or implementation review;
- acceptance, diagnostic, preservation, and processing consequences;
- migration actions and links to canonical requirements and evidence.

The technical companion should retain exact source identities, source-difference
dispositions, obligation-to-rule mappings, evidence links, and unresolved items.
The concise release view should omit unchanged rules and distinguish confirmed
facts from unresolved reconstruction. Counts are derived results, not targets or
a numeric measure of semantic impact.

Choose a minimal authored record and generated presentation only after testing
the workflow on concrete changes. Avoid duplicate approval and provenance stores:
issues and proposals capture decisions; an eventual structured release record
should reference them, not invent a competing governance process.

## Implementation Sequence

| Phase | Deliverable | Completion criterion |
| --- | --- | --- |
| 1. Agree on process | Amend contributor, proposal, and review checklists | Impact is recorded during implementation; no-impact and unresolved decisions are explicit |
| 2. Exercise manually | Work through one structural and one processing change | Reviewers can trace intent, all affected surfaces, anchors, rules, evidence, and adopter explanation |
| 3. Develop identity policy | Propose the agreed family/revision direction | Exact identity, historical lookup, retirement, and consumer compatibility are reviewed through the normal proposal process |
| 4. Choose minimum artifacts | Specify authored impact records and catalog changelog views | No duplicate facts; canonical ownership and export boundaries are clear |
| 5. Add automation | Independent difference inventory and coverage checks | Deliberate omission of a sibling surface, prose change, applicability effect, or required operation evidence is detected |
| 6. Decide 0.9.1 reporting | Evaluate the retrospective pilot below | Its completeness limits and release treatment are explicitly accepted |
| 7. Institutionalize | Synchronize relevant tooling instructions and later create a skill | The workflow has worked in practice; a skill codifies it rather than substitutes for it |

Likely phase-1 targets are [CONTRIBUTING.md](../../../CONTRIBUTING.md),
[the proposal template](../../../proposals/0000-template.md), and the applicable
parts of [GOVERNANCE.md](../../../GOVERNANCE.md) and [AGENTS.md](../../../AGENTS.md).
Use the existing public issue and proposal process for any normative identity
change. Publication and validation automation belongs in the workflow documented
by [scripts/README.md](../../../scripts/README.md).

The current [catalog policy](README.md#rule-records) gives materially changed
requirements new IDs. On 2026-12-17, the maintainer agreed to develop a different
direction: stable rule-family IDs with immutable rule-definition revisions, plus
snapshot-qualified requirement sources and explicit requirement-level change
records. A revision should identify which obligations were added, removed, or
changed; one requirement may affect several rules, and one rule may cover
several requirements. Snapshot plus anchor locates published text but does not
necessarily identify one atomic requirement or an immutable meaning across
snapshots; record the precise affected statement and its before/after context.

Do not create a standalone requirement-version registry until a concrete need
justifies it. Editorial, citation, or fixture-only changes do not automatically
create behavioral revisions. Reserve an unrelated concern for a new family, and
handle splits, merges, and retirement explicitly rather than reusing a family ID.

This is a preferred design direction, not an amendment to the published policy.
It requires a public proposal and review, including historical snapshot binding,
diagnostic and suppression compatibility, immutable definition boundaries, and
the lifecycle of published and draft revisions. Existing catalogs and tags stay
unchanged. An informative changelog can describe snapshot-specific changes without
first retrofitting a new diagnostic or record format.

## 0.9.1 Decision

Recommendation: establish the forward workflow first, then attempt a bounded,
informative 0.9.0-to-0.9.1 catalog changelog as its retrospective pilot. Make a
separate publication decision after seeing the pilot; do not make a new lineage
engine or a claim of exhaustive reconstruction a prerequisite for 0.9.1.

Start the reconstruction from the existing 0.9.1 proposals, their implementation
diffs, changelog, and migration notes. Those records retain intent. Independently
cross-check the complete source differences and record residual uncertainty.
Name exact snapshots: an RC.1 comparison is not a comparison with an evolving
draft or the eventual stable release.

| Option | Treatment |
| --- | --- |
| Forward workflow only for 0.9.1 | Keep ordinary specification changelog and migration obligations; explicitly defer a dedicated catalog changelog |
| Retrospective report published with 0.9.1 | Publish reviewed facts as an informative reconstruction with a declared scope and unresolved areas; do not label it exhaustive or assign unapproved historical revisions |
| Retrospective report not ready at release | Keep it as research and decide whether to publish a separately identified supporting report later, without rewriting immutable catalogs or tags |

This flexibility applies to the new reporting artifact, not conformance quality.
A discovered text/schema mismatch, unjustified rule change, missing enforcement,
or other release-blocking correctness defect still needs normal resolution.
Do not defer a correctness fix merely because the dedicated report is optional.

Before choosing the retrospective option, agree on its scope, review effort,
required confidence, and a stopping point. A bounded attempt must produce either
a qualified report or an explicit deferral, not an open-ended release dependency.

## Immediate Decisions

1. Methodology agreed: record rule impact during proposal implementation and
   independently compare complete source differences at integration/release.
2. Manual reconstruction agreed: use proposals 0037 and 0038 and their
   implementation history as the primary intent sources; verify their scope
   against the actual source differences rather than assuming it is exhaustive.
3. Use the [tentative catalog changelog](catalog-changelog-0.9.0-to-0.9.1.md)
   as the working artifact. Preserve unresolved evidence, mapping, anchor, and
   identity decisions instead of inventing final revision numbers.
4. Develop the agreed identity direction as a proposal; do not assign final
   revision numbers or alter the published policy before its normal review.
5. Review the manual result before selecting structured artifacts, adding
   automation, or deciding publication with 0.9.1.

No new schema, diagnostic format, rule numbering convention, release gate, or
workflow skill is introduced by this planning branch.