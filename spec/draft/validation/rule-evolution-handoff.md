# Validation Rule Evolution: Evaluation Handoff

Status: handoff for independent evaluation, 2026-12-17. This branch is work in
progress, not an approved release, a completed rule audit, or an adopted new
rule identity policy. AI assistance: GitHub Copilot assisted with research,
drafting, metadata corrections, and tests; maintainers remain accountable.

## Request to the Next Agent

Evaluate the direction and the actual evidence before proposing more review
questions or implementation. Explain findings and recommendations plainly,
with links to the requirement, rule, evidence, and decision. Group related
questions by rule; avoid asking the maintainer to audit the catalog unaided.
Do not treat prior intent confirmations as proof of exhaustive coverage.

The goal is an accurate Validation Rules Catalog changelog that helps adopters
understand what changed between specification versions, why, which requirements
and rules are affected, and what the changes mean for acceptance, diagnostics,
processing, compatibility, and migration.

The durable process should capture rule impacts and their rationale **during
proposal implementation**, then independently compare complete source changes
at integration/release to find omissions. Requirement anchors help navigate;
they do not define the entire universe of requirements or replace a comparison
of prose, tables, schemas, operation behavior, and dependencies.

## Branch and Sources

- Branch: `feature/validation-rule-evolution-plan`, started at `e63f24a` from
  `feature/0.9.1-review`. Checkpoint `bd10274` contains the first manual draft,
  catalog metadata corrections, and terminology clarification. Subsequent
  changes and this handoff are committed separately; inspect Git history.
- Baseline: annotated tag `v0.9.0`, commit
  `15d7fe8804dfa19abeeda704983ba35b12e75a5f`.
- Manual comparison candidate: commit `e63f24a69ba17ec24e2d89c976d9bc5eb117501c`.
  `v0.9.1-rc.1` is commit `98ab9a763aa13843670fee20a52a2ad8350f18cb`, not the
  current draft or eventual stable release. Later branch changes include catalog
  metadata and terminology corrections; do not silently attribute them to the
  pinned comparison.
- [Proposal 0037](../proposal-snapshots/0037-empty-primitive-collection-attributes.md)
  and [Proposal 0038](../proposal-snapshots/0038-primitive-list-presence.md),
  their issues/PRs, and implementation history are the primary intent sources.
  Both are review-stage; inclusion does not imply acceptance.
- The earlier `feature/validation-rule-lineage` experiment was set aside, not
  adopted. Its uncommitted work was preserved as stash commit
  `a5e0136e18c2a3d3cc8a7dc6721b19cffcd66b1e` (named stash message contains
  `validation-rule-lineage experiment`). Do not pop, overwrite, or apply it
  automatically. Its conclusions, counts, revision IDs, and gates require
  independent review. The separate `mcpdesc.org` experiment at commit
  `4c08e13` is research, not a normative source.

## Key Documents

- [Workflow plan](rule-evolution-plan.md): agreed direction and proposed phases.
- [Tentative manual catalog changelog](catalog-changelog-0.9.0-to-0.9.1.md):
  source pins, proposal-based inventory, rule-grouped entries, evidence,
  decisions, and remaining review. It is not a certified exhaustive changelog.
- [Catalog identity policy](README.md#rule-records): the existing published
  policy says materially changed requirements receive new IDs. Do not silently
  replace it with an unapproved revision model.
- [Repository guidance](../../../AGENTS.md),
  [governance](../../../GOVERNANCE.md), and
  [contribution workflow](../../../CONTRIBUTING.md) remain authoritative.

## Why the First Experiment Was Set Aside

It began with existing rule families and selected examples. A gate could accept
one Tool-list example even though the same root-list change also affected
Resources, Resource Templates, and Prompts. Counting authored cases cannot reveal
an omitted case. A separate audit found empty `elicitations` missing from the
experiment's lineage witnesses on all four primitive types.

Its requirement extractor also omitted meaningful text before anchors and could
absorb unrelated following text. A snapshot-qualified anchor is a navigation
location, not necessarily a single atomic requirement. Hashing selected evidence
does not prove that the correct or complete evidence was selected. These are
methodological limitations; they do not prove the broader repository test corpus
lacks the cases. The new workflow is intended to address them before automation.

## Decisions and Deferrals

- Faithful merge remains the specification baseline. Report unrepresentable
  conflicts rather than silently resolve them; tools may offer their own options
  or defaults for requester-directed resolution. This does not settle release
  compatibility classification.
- Preferred design direction: stable rule-family IDs with immutable definition
  revisions and explicit requirement-level change records referencing exact
  snapshots. Do not create a separate requirement-version registry without a
  demonstrated need. This is **not adopted**: a public proposal and normal review
  must resolve the conflict with the current new-ID policy, historical bindings,
  consumer/diagnostic migration, and lifecycle semantics. No revision numbers
  have been approved or assigned here.
- Keep `mcpdesc.example.members` grouped for now: local example maps and their
  entry shapes remain one family. That does not retire the separate component
  rules, approve a revision, or certify the entire rule.
- Tool `examples: {}` intent was confirmed: the local map may be empty and
  entry/name constraints remain. Info and Tool icon emptiness, other icon
  locations, entry constraints, the `sizes` clarification, and preservation
  intent were also discussed and confirmed narrowly. Preserve the distinction
  between intent confirmation and completeness/evidence approval.
- The maintainer proposed relaxing non-empty reusable component namespaces but
  deferred the change after clarification that namespaces hold individual
  referenceable entries. Existing namespace restrictions remain. Whole-map
  references were not decided; do not infer approval or rejection.
- The most recent question remains **unanswered**: whether the empty local-map
  allowance is intended for all six placements (Tool, Resource, Resource
  Template, Prompt `examples`; Resource Template and Prompt `completionExamples`)
  while retaining entry constraints. Do not record a confirmation unless asked
  and confirmed. Proposal 0037 and the candidate currently describe that scope.
- Defer creation of a reusable review skill until the workflow has been exercised
  and evaluated. The proposed forward workflow has not yet been implemented in
  contributor/proposal templates or automated gates.

## Work Completed

The manual changelog inventories the two proposals, all four root primitive
lists, selected empty declaration attributes, carried MCP values, faithful view
and merge behavior, retained constraints, and review limitations. It groups
draft entries by related rules rather than assuming equal catalog counts mean
no changes. It includes a schema/catalog/source cross-check and a raw fixture
inventory. It is a working starting point, not an approval or exhaustive proof.

Candidate supporting corrections made during reconstruction:

- Corrected `mcpdesc.example.members` reader text: local example maps may be
  empty, completion-example entries are inline-only, and the cited current
  sections are 0.9.1. Added passing fixture citations for all six placements.
- Clarified carried sampling metadata and added passing fixture citations for
  empty `tools` and model-preference `hints`; protocol-version and explicit
  client-requirement checks remain separate.
- Corrected the proposal manifest's outdated description of the current copied
  0037 scope without changing the proposal's review status.
- Clarified Section 2 terminology, with maintainer confirmation: a description
  can omit information or concern a restricted context, while each present
  root primitive list asserts completeness within its applicable context and
  protocol versions. No requirement anchors were changed. Assembly was deferred.

No frozen 0.9.0 artifacts or stable schema pointers were intentionally changed.
The preferred identity model and any retirement/split/revision assignments are
not implemented in the published rule or diagnostic schemas.

## Evidence and Limitations

- Manual old/new schema probes covered 20 selected primitive-attribute
  placements, Info icons, carried resource-link icons, sampling tools/hints,
  and all four root lists; each tested empty value was rejected by 0.9.0 and
  accepted by the candidate. Root probes used minimal complete documents;
  property probes were schema slices with format assertions disabled.
- Targeted controls covered prohibited empty collections, missing Icon fields,
  example names and required entry fields, component namespace emptiness, and
  completion-entry references. These checks do not prove every transitive,
  protocol-specific, or semantic behavior unchanged.
- Ten historical view/merge scenarios ran against tagged 0.9.0 source and the
  candidate in separate child processes, using current installed dependencies
  for both. They confirmed the four filtered-list behaviors, four mixed-presence
  merge conflicts, omitted-list preservation, and stdio empty/omitted merge
  behavior. They are manual observations, not a committed regression suite.
- Candidate rule-registry, catalog, view/merge, projection-fixture,
  serialization, conversion, and draft-compatibility checks were run during
  the work. The native projection fixture checker verifies fixture consistency
  and value shapes, not a native projection implementation; downstream
  `mcpdesc/core` execution and historical operation comparisons remain gaps.
- `npm test` last failed because the assembled draft is out of sync with its
  section sources. This existed at the pre-experiment baseline and was not
  repaired on this branch. The maintainer was told assembly is deferred during
  section review; obtain appropriate direction before regenerating it.

## Remaining Work

1. Independently evaluate whether the proposal-led inventory and rule mapping
   actually support the stated goal. Identify missing source changes, rule
   ownership, applicability, diagnostics, evidence, and adopter consequences.
   A passing fixture count is not evidence of exhaustive coverage.
2. Finish the `mcpdesc.example.members` group: review all six local map
   placements, negative entry/name controls, reference boundaries, and
   transitive/semantic checks. Present the unanswered intent question clearly;
   do not assume completion-example reference changes were approved.
3. Revisit requirement anchors after establishing obligation boundaries,
   including `req-elicitations-non-empty` to `req-elicitations-entries` and
   permissions that precede current anchors. Preserve frozen historical links.
4. Evaluate changed and retained rule identities only after impact review;
   prepare a separate public proposal for the preferred revision model before
   changing normative policy or consumers. Keep release approval separate.
5. Review sampling protocol/capability boundaries, full fixture and conversion
   inventories, preservation, and native projection evidence. Explicitly label
   unexecuted or downstream behaviors and resolve real conformance defects.
6. Propose the minimal forward proposal-implementation/checklist changes and a
   bounded retrospective 0.9.0-to-0.9.1 catalog changelog. Decide separately
   whether its evidence and limitations make it suitable for publication.
7. Address assembly synchronization and run `npm test` when assembly is
   authorized. Do not bypass failing checks or rewrite published snapshots.

Do not create a new implementation, revision engine, release gate, or skill just
because the old experiment had one. First report the evaluation, concrete risks,
and the smallest useful next step to the maintainer.