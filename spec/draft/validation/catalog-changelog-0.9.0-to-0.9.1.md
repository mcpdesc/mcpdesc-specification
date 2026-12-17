# Validation Rules Catalog Changelog: 0.9.0 to 0.9.1

Status: tentative manual reconstruction, 2026-12-15. This is a working review
artifact, not an approved release announcement or a claim of exhaustive coverage.
No rule revisions or successor IDs are assigned. AI assistance: reconstructed
with GitHub Copilot; maintainer review remains required.

## Compared Sources

| Source | Exact reference |
| --- | --- |
| Baseline | `v0.9.0`, commit `15d7fe8804dfa19abeeda704983ba35b12e75a5f`, `spec/0.9.0/` |
| Candidate under review | commit `e63f24a69ba17ec24e2d89c976d9bc5eb117501c`, `spec/draft/` |
| RC.1 reference, not the current draft | `v0.9.1-rc.1`, commit `98ab9a763aa13843670fee20a52a2ad8350f18cb` |

Links below open this checkout's candidate sources or frozen baseline. The
comparison is not with the eventual stable 0.9.1. Later conformance edits require
updating this report and reviewing their impact. Added report and planning prose
are not part of the pinned conformance comparison.

Primary intent sources are [Proposal 0037](../proposal-snapshots/0037-empty-primitive-collection-attributes.md)
and [Proposal 0038](../proposal-snapshots/0038-primitive-list-presence.md), plus
their implementation commits and follow-ups. Both remain review-stage proposals.
Implementation is not acceptance.

## Proposed Adopter Summary

The candidate permits explicit empty root primitive lists and selected empty
declaration attributes. These changes do not mean the same thing:

- Root primitive lists distinguish unknown from asserted empty and asserted
  complete non-empty lists, within applicable protocol versions and external
  context. These assertions affect projection and merge, not only acceptance.
- Selected primitive attributes and Info icons can declare zero entries using
  either omission or an empty value. Explicit empty values remain present during
  serialization and projection; merge has its own permitted zero-entry forms.
- Carried MCP example values follow their applicable MCP types. Empty sampling
  `tools` remains a present field with capability requirements, not an omitted one.
- Security empties, protocol scopes, required interaction content, and unlisted
  collections keep their own restrictions and meanings.

Consumers that assume these collections are non-empty, infer absence from an
omitted root list, or normalize all empty values alike need to revisit those
assumptions. Producers targeting 0.9.0 must still follow its frozen constraints.
See the [migration guide](../guides/migration-0.9-to-0.9.1.md).

## Change Inventory From Proposal Intent

This inventory establishes review scope before rule-level conclusions. The
following are distinct obligations/surfaces even when they share one schema
definition or catalog family. Listed coverage is not yet a finding that every
obligation is enforced correctly or has sufficient evidence.

### Proposal 0038: Root Primitive Lists

| Change | Surfaces and consequences to account for |
| --- | --- |
| Accept explicitly empty root lists | `tools`, `resources`, `resourceTemplates`, and `prompts`, independently |
| Preserve omission as no assertion | All four lists; omission never becomes an empty allowlist |
| Define present lists as assertions | Empty means asserted empty; non-empty means complete for applicable context and protocol versions |
| Respect external context | Server surface versus completed observation; authorization/time context, pagination, and consistency cannot be inferred from document validity |
| Keep Resource and Template meanings separate | Static Resource declarations/list results do not enumerate all Template-derived or otherwise readable URIs |
| Preserve per-version presence in views | Omitted stays omitted; present stays present, including `[]` after the last applicable entry is filtered |
| Preserve assertions through merge | Reject unknown/present combinations that cannot be represented faithfully; do not silently combine observation contexts into a server-surface assertion |
| Distinguish undeclared native lists | Omitted list fails with `projection-list-undeclared`; asserted empty list produces `[]`; order and whole-list failure still apply |
| Preserve assertions in serialization/conversion | Do not fill omitted lists; preserve entries when retargeting the version; completeness is an author assertion, not a validator proof |

Primary requirements: [document structure](../sections/03-document-structure.md),
[terminology](../sections/02-terminology.md), and
[protocol views, merge, and native projection](../sections/04-versioning.md).

### Proposal 0037: Declaration and Carried Collections

| Location | Attributes to check independently |
| --- | --- |
| Tool | `icons`, `tags`, `elicitations`, `examples`, `interactionExamples` |
| Resource | `icons`, `tags`, `elicitations`, `examples` |
| Resource Template | `icons`, `tags`, `elicitations`, `examples`, `completionExamples` |
| Prompt | `icons`, `tags`, `elicitations`, `examples`, `completionExamples`, `arguments` |
| Info | `icons` |
| Stdio Transport | `args`: acceptance was already permitted; omission/empty equivalence is the change |
| Carried resource-link value | `icons`, subject to applicable MCP rules |
| Carried sampling request | `tools` and `modelPreferences.hints`, subject to applicability and present-field capability requirements |

For the listed declaration attributes, separately account for acceptance,
zero-entry meaning, unchanged item/reference/uniqueness constraints, protocol
availability and scope, and preservation of explicit values. For carried MCP
values, do not introduce an omission/empty equivalence not defined by MCP.

Processing consequences include Effective Protocol View filtering, merge and
semantic equivalence, native field copying and MCP schema postconditions, JSON/YAML
preservation, and explicitly requested version conversion. The omitted-Icon-`sizes`
explanation also needs comparison with the existing pinned MCP authority; a
text addition alone is not a new behavior.

Primary requirements: [collection boundaries](../sections/03-document-structure.md),
[Info](../sections/05-info-object.md), [transports](../sections/06-transports.md),
[Tools](../sections/09-tools.md), [Resources and Templates](../sections/10-resources.md),
[Prompts](../sections/11-prompts.md), [Elicitations](../sections/12-elicitation.md),
[serialization](../sections/15-serialization.md), and
[Icon fields](../sections/99-appendices.md).

### Required Unchanged Boundaries

Review unchanged controls alongside the relaxations: root and scoped
`protocolVersions`; required interaction `steps`; required Resource example
`result.contents`; sampling message/content restrictions; non-empty root
transports, capabilities, and tags; security schemes; components and namespaces;
extension-capability maps; client requirements; and the distinct security empty
forms and scope semantics. Existing allowed MCP empties remain governed by their
own definitions, not a blanket normalization policy.

## Tentative Rule-Grouped Entries

The following are primary rule-impact review groups, not a count of approved
definition revisions. A structural acceptance change, a preservation obligation,
and a wider input domain are different kinds of impact. The current published
identity policy still applies; no `@1`/`@2` identities are retroactively assigned.

### Root Document Schema

Rule: [`mcpdesc.document.schema`](rules/document.yaml#L2). Proposal 0038,
with Proposal 0037's narrowed ordinary-collection policy.

- Before: each present root `tools`, `resources`, `resourceTemplates`, or
  `prompts` list must be non-empty.
- After: each independently accepts `[]`. Omission, asserted empty, and complete
  non-empty lists have distinct meanings; structural validation does not prove
  the assertions about external context.
- Evidence: four independent whole-document schema probes, one empty root list
  at a time, reject under 0.9.0 and accept under the candidate. Existing
  [empty-root-list fixture](../fixtures/expected-valid/empty-primitive-lists.json)
  and [scope fixture](../fixtures/expected-valid/primitive-list-scopes.json)
  supply candidate examples. Item validation and protocol-scope constraints remain.
- Source: [root list assertions](../sections/03-document-structure.md#req-primitive-list-completeness).
  Consumers must not infer empty from unknown or assume validation proves
  completeness, observation consistency, or authorization.

### Icons

Rule: [`mcp.icon.members`](rules/annotations.yaml#L148). Proposal 0037.

- Before: Info, primitive declaration, and carried resource-link icons reject
  empty arrays under the description schema.
- After: those icon arrays accept `[]`; Icon fields and applicable MCP
  availability constraints remain. The `sizes` explanation records MCP's existing
  omitted-value meaning, not equivalence with `sizes: []`.
- Evidence: independent old/new property-schema probes for Info, Tool, Resource,
  Resource Template, Prompt, and carried resource-link icons reject then accept
  `[]`. An Icon without `src` remains rejected in both versions.
- Sources: [declaration empty attributes](../sections/03-document-structure.md#req-primitive-attributes-empty-equivalent),
  [Info and stdio](../sections/03-document-structure.md#req-info-icons-stdio-args-empty-equivalent),
  [Icon fields](../sections/99-appendices.md#req-icon-fields), and the unchanged
  [pinned MCP Icon definition](mcp-schemas/2025-11-25/schema.ts#L464).
- Migration: distinguish no declared icons from proof of runtime absence. Preserve
  explicit native fields when projecting; do not normalize carried MCP examples
  using declaration-level equivalence.

### Primitive Declaration Shapes

Rules: [`mcpdesc.tool.members`](rules/tool.yaml),
[`mcpdesc.resource.members`](rules/resource.yaml), and
[`mcpdesc.prompt.members`](rules/prompt.yaml). Proposal 0037.

- Before: the listed primitive arrays and maps have a non-empty restriction.
- After: all locations in the proposal's 20-field declaration matrix above
  permit emptiness, while supplied entries retain shape, reference, uniqueness,
  protocol-availability, and scope requirements. Specific shared concerns such
  as icons and example maps are also owned by their more specific families.
- Evidence: all 20 declaration property-schema slices were exercised with their
  empty array/map values against both versions; each rejects then accepts.
  The [candidate JSON fixture](../fixtures/expected-valid/empty-primitive-attributes.json)
  contains every listed declaration location, including `elicitations` on all
  four kinds, and has a [YAML counterpart](../serialization-fixtures/expected-valid/empty-primitive-attributes.yaml).
- Sources: [Tools](../sections/09-tools.md), [Resources/Templates](../sections/10-resources.md),
  [Prompts](../sections/11-prompts.md), [elicitation entries](../sections/12-elicitation.md#req-elicitations-entries),
  and [primitive tag shape](../sections/13-tags.md#req-entity-tags-shape).
- Review: allocating a changed constraint to a shared owner is not a reason to
  count another definition revision for every container. Confirm the ownership
  boundaries before assigning identities or deciding a split.

### Named Example Maps

Rule: [`mcpdesc.example.members`](rules/example.yaml#L201). Proposal 0037.

- Before: named Tool, Resource, Resource Template, Prompt, and completion-example
  maps reject `{}`. After: all five kinds accept it, including completion maps
  on both Resource Templates and Prompts. Supplied names and entries retain
  their constraints; Reference Objects remain permitted only where defined.
- Evidence: the property-schema probes cover all six declaration placements of
  these five map definitions. Existing entry-validation fixtures remain active.
- Entry-shape cross-check, 2026-12-17: the direct JSON Schema definitions for
  Tool, Resource, Resource Template, Prompt, and completion examples, and for
  completion arguments and context, are unchanged between the compared schemas.
  For each of the five map definitions, an invalid name and an entry missing
  required fields are rejected by both schemas, while the empty map changes from
  rejected to accepted. These schema-slice probes disable format assertions;
  unchanged direct definitions do not establish that transitive dependencies or
  semantic validation are unchanged.
- Sources: [Tool maps](../sections/09-tools.md#req-tool-examples-map),
  [Resource maps](../sections/10-resources.md#req-resource-examples-map),
  [Template completion maps](../sections/10-resources.md#req-template-completion-examples-map),
  [Prompt maps](../sections/11-prompts.md#req-prompt-examples-map), and
  [Prompt completion maps](../sections/11-prompts.md#req-prompt-completion-examples-map).
- Unchanged boundaries: declaration-local Tool, Resource, Resource Template, and
  Prompt example entries may reference their respective component namespaces;
  completion-example entries cannot be Reference Objects. A present reusable
  example component namespace remains non-empty even though a declaration-local
  example map may be empty. See [component maps](../sections/17-components.md#req-component-maps)
  and [permitted reference use sites](../sections/17-components.md#req-component-contextual-validation).
  The separately registered [`mcpdesc.components.members`](rules/document.yaml#L481)
  and [`mcpdesc.components.references`](rules/document.yaml#L273) cover related
  component shape and reference concerns; keeping the example family together
  does not absorb or retire those rules.
- Maintainer discussion, 2026-12-17: defer consideration of allowing empty
  component namespaces. The current non-empty requirement remains unchanged.
  This deferral does not decide whether whole example maps should be referenceable.
- Boundary evidence, 2026-12-17: independent old/new schema-slice probes reject
  `{}` in each of the four example component namespace maps and reject a
  Reference Object as a completion-example entry in both versions. These checks
  disable format assertions and do not execute contextual reference resolution.
  They are controls, not evidence that every reference edge case was reviewed.
- Synchronization finding at the pinned candidate: the record says maps are
  non-empty and is identical to 0.9.0 despite the owned schema change. Resolved
  in this working tree by correcting the informative description and citing
  passing empty-map fixtures at all six declaration placements. This metadata
  correction does not introduce the relaxation or assign a new rule identity.
  Frozen catalogs and the pinned comparison remain unchanged.
- Maintainer direction, 2026-12-17: keep named example maps and their entry
  shapes together in one rule family for now. Revisit a split if independent
  applicability, attribution, or evolution makes it useful. This is a family
  boundary decision, not approval of a revision number, exhaustive coverage,
  or a change to the published identity policy.
- Additional working-tree correction: the reader description now distinguishes
  referenceable named-example entries from inline-only completion entries. The
  previous description implied that every example map allowed references; this
  is an informative correction, not a change to the reference model. The
  citation label now identifies the 0.9.1 sections actually cited; snapshot
  history remains available in the frozen 0.9.0 catalog.

### Tool Interaction Maps and Carried Sampling Values

Rules: [`mcpdesc.tool.interaction.members`](rules/interaction.yaml#L160)
and [`mcp.interaction-message.members`](rules/interaction.yaml#L203).
Proposal 0037 and its RC.1 follow-ups.

- Tool `interactionExamples` accepts `{}`; required step arrays and step-object
  constraints remain. Separately, sampling request `tools` and model-preference
  `hints` accept `[]` where the applicable MCP type permits them.
- A present sampling `tools` field still carries its client-capability
  requirements. Acceptance of an empty array is not permission to erase that
  field or treat it as an omitted request member.
- Evidence: three independent property-schema probes reject then accept these
  values. A required interaction `steps: []` remains rejected under both schemas.
  The [candidate fixture](../fixtures/expected-valid/empty-primitive-attributes.json)
  carries both sampling empties. Protocol/capability boundaries still need a
  broader evidence review; these schema slices do not establish them. The
  focused candidate boundary probes recorded below verify the presence behavior
  for selected versions and explicit client requirements.
- Sources: [interaction maps](../sections/09-tools.md#req-interaction-examples-map)
  and [interaction protocol fidelity](../sections/09-tools.md#req-interaction-protocol-version-valid).
- Synchronization finding at the pinned candidate: the carried-message record
  is unchanged even though its owned sampling constraints change. Resolved in
  this working tree by explaining permitted empties, citing the sampling
  requirement, and adding passing citations for both empty collection locations.
  Protocol and client-requirement enforcement remain separate concerns; this
  metadata update does not assign a definition revision.

### Effective Protocol Views

Rule: [`mcpdesc.view.projection`](rules/projection.yaml#L208). Both proposals.

- Before: filtering away the last ordinary collection entry omits the collection.
- After: preserve omitted root lists and retain present root lists as arrays,
  including `[]` after filtering away the last primitive. Preserve already-empty
  selected attributes. For selected attributes emptied by filtering, omission
  or emptiness may be permitted; do not extend that choice to root assertions.
- Evidence: [filtered-root-list case](../view-fixtures/view-primitive-lists-filtered-empty.json)
  and [empty-attribute case](../view-fixtures/view-empty-primitive-attributes.json),
  recomputed by the existing [view fixture checker](../../../scripts/test-view-fixtures.mjs).
- Source: [view projection](../sections/04-versioning.md#req-view-projection).
  Historical comparisons now verify all four filtered root-list kinds and an
  omitted-list control; see the dated comparison record below. This does not
  establish every selected-attribute or protocol-version preservation case.

### Merge and Semantic Equivalence

Rule: [`mcpdesc.view.merge`](rules/projection.yaml#L298). Both proposals.

- Before: ordinary zero-entry collections must be omitted in a merge result.
- After: selected declaration attributes, Info icons, and stdio args contribute
  zero entries when omitted or empty; merge can emit either permitted form.
  Root primitive-list assertions remain distinct and unrepresentable mixed
  presence states fail. External observation contexts must not be silently promoted.
- Evidence: [empty-attribute merge](../view-fixtures/merge-empty-primitive-attributes.json),
  [root presence conflict](../view-fixtures/merge-primitive-list-presence-conflict.json),
  and existing round-trip checks. The current view checker executes merge;
  historical comparisons now verify mixed root-list presence for all four kinds
  and empty-versus-omitted stdio args. Other operation dimensions remain under review.
- Sources: [collection merge](../sections/04-versioning.md#req-merge-collections),
  [root presence](../sections/04-versioning.md#req-merge-primitive-presence), and
  [external context](../sections/04-versioning.md#req-merge-primitive-context).
- Compatibility consequence: previously successful merges can now fail even
  when their inputs remain individually valid. Consumers must handle the
  presence conflict explicitly; filling unknown lists or dropping assertions
  is not an implicit migration policy. Acceptance compatibility does not imply
  operation compatibility. Release-level compatibility classification remains
  a maintainer decision.
- Maintainer direction, 2026-12-17: keep faithful merge as the specification
  baseline. Report conflicts or potential conflicts to the requester rather
  than automatically resolving them as part of faithful merge. Individual tools
  may propose their own resolution options or defaults for the requester to use;
  applying such a resolution is distinct from faithfully merging the original
  inputs and does not change the specification's round-trip guarantee. This
  direction does not approve the release or decide rule identity.

### Native MCP Projection

Rule: [`mcpdesc.projection.native-schema`](rules/projection.yaml#L82).
Proposal 0038 list behavior; Proposal 0037 expands accepted source values.

- A present empty list projects to `[]`; an omitted list now fails with
  `projection-list-undeclared`. Applicable declaration order and whole-list
  failure remain. Existing value copying, reference resolution, no-synthesis,
  no-repair, and pinned MCP postconditions still apply to newly accepted empties.
- Evidence: [empty Tools](../projection-fixtures/tools-list-empty.json),
  [Resources](../projection-fixtures/resources-list-empty.json),
  [Templates](../projection-fixtures/resource-templates-list-empty.json),
  [Prompts](../projection-fixtures/prompts-list-empty.json), and
  [undeclared Tools](../projection-fixtures/tools-list-undeclared.json).
  Empty arguments and primitive-icon cases exercise pinned MCP value shapes.
- Source: [native list projection](../sections/04-versioning.md#req-native-projection-lists).
  The repository checks fixture consistency and projected value shapes, not a
  native projection implementation. Downstream execution belongs to `mcpdesc/core`;
  fixture consistency is not recorded here as an executed historical operation.
- Identity decision remains open: the list policy changes, but that does not
  by itself require splitting the family into value and list rules.

### Interpretation and Serialization Responsibilities

Some specification changes do not create an enforceable document-validation
rule. [Unchecked requirements](unchecked-requirements.yaml) explicitly record
root-list completeness, observation consistency, pagination, external context,
and security interpretation as guidance/runtime responsibilities. Serialization
and JSON/YAML preservation requirements also need processing evidence, not just
acceptance fixtures. See [serialization](../sections/15-serialization.md#req-serialization-empty-values-preserved).

The existing [`mcpdesc.serialization.conforming`](rules/document.yaml#L518)
record checks JSON/restricted-YAML parsing, not every serializer preservation
guarantee. Do not assign new processing obligations to it merely because its
name mentions serialization.

Info-shape, transport-shape, tag-reference, elicitation applicability, example
fidelity, component, and serialization families are additional impact-review
surfaces. An expanded input domain or shared schema dependency is not alone
proof that their own obligation changed. Stdio `args: []` was accepted by both
schemas; its equivalence and merge consequences belong in this changelog even
without an acceptance change or a transport-record edit.

## Independent Difference Cross-Check

### Schema Inventory

The existing schema comparator reports two root metadata differences (`$id` and
`description`) and 28 other structural locations. They account for:

- 22 removed positive minimum cardinalities: four root lists; shared icons;
  Prompt arguments; tags and elicitations on four primitive types; five named
  example-map definitions; Tool interaction maps; sampling tools and hints.
- Four primitive-icon reference changes and one new `primitiveIcons` helper,
  separating primitive declarations from carried values without changing Icon
  entry fields.
- One mechanical `mcpdesc` version-constant change, which the comparator lists
  as validation-relevant but does not independently justify a behavioral revision.

These are raw pointer counts, not counts of obligations, rules, or semantic
changes. No additional schema difference was found by this comparison.

### Catalog Inventory

Both inventories contain 85 IDs, with none added or removed. Fourteen records
differ. Two further primary structural concerns above have unchanged records
despite changed owned constraints. Those facts do not establish that the other
families are semantically unchanged. These are counts at the pinned comparison;
working-tree corrections below are not silently included in that baseline.

Five record differences currently appear citation-only: `mcp.cacheable-result.ttl-ms`,
`mcp.resource.size`, `mcp.tool.schema.native-shape`,
`mcpdesc.legacy-protocol.validation-scope`, and `mcpdesc.tags.references`.
Their record changes do not themselves justify revisions; their retained
obligations and dependency effects still need review.

### Full Section and Runtime Review

All 16 changed section files were inspected directly, including tables and text
before anchors. The changes route to root assertions and terminology (0038),
selected collections and processing (0037), or mechanical version/front-matter
retargeting. The Section 14 extension text, conformance version wording,
and component-resolution discussion only retarget their version in the compared
diffs. The Icon `sizes` addition needs an explicit clarification disposition.
These are provisional dispositions, not a proof of semantic equivalence.

The candidate semantic facade changes only its imported document schema. The
shared validator base, decoder, rule-summary reader, schema-owner reader, and
vendored MCP schema directory have no differences in this comparison. The view
implementation changes filtering, zero-entry normalization/equivalence, and
root-presence merge conflicts as described above. Post-RC changes add conversion
guidance/profile fixtures and observation terminology; they are not silently
treated as RC.1 behavior.

### Fixture Inventory

An independent relative-path and byte comparison gives the following raw file
counts. Directories include schemas, supporting documents, inputs, and expected
outputs as well as test cases; counts are not counts of behavior changes.

| Directory | Baseline files | Candidate files | Added paths | Removed paths | Changed existing paths |
| --- | ---: | ---: | ---: | ---: | ---: |
| `fixtures` | 141 | 144 | 3 | 0 | 141 |
| `projection-fixtures` | 59 | 83 | 24 | 0 | 5 |
| `view-fixtures` | 53 | 63 | 10 | 0 | 28 |
| `serialization-fixtures` | 15 | 16 | 1 | 0 | 2 |
| `conversion` | 65 | 68 | 3 | 0 | 2 |

Version/schema retargeting accounts for some of this churn. Each changed file's
purpose and outcome still need classification; raw byte differences are not
automatically new obligations or distinguishing old/new evidence. No path was
removed in these directory comparisons.

### Evidence Executed on 2026-12-15

- 28 old/new acceptance comparisons: 20 primitive attribute locations, Info icons,
  carried resource-link icons, sampling tools/hints, and four root lists.
  Every empty value rejects under 0.9.0 and accepts under the candidate.
- Twelve unchanged-control probes, including stdio args acceptance, prohibited
  empty scopes/root collections, required interaction steps, security empty forms,
  and missing Icon `src`. The expected boundaries remain in these probes.
- All property probes use actual schema slices with formats disabled. The four
  root-list probes use complete minimal documents with version retargeting;
  no old semantic runtime or historical operation was executed in that initial
  probe batch. Subsequent historical comparisons are recorded separately below.
- Candidate rule-registry checks pass: 85 records and 247 checked fixture
  citations. Native projection fixture checks pass for 76 cases; view/merge
  fixture checks pass for 28 cases; serialization tests pass. Their scope is
  that of the existing checkers, not an exhaustive cross-version operation proof.
- Conversion fixture checks pass for 58 cases. The compatibility check confirms
  that 58 released examples and valid/warning fixtures remain valid after
  retargeting. Neither result proves all possible document conversions safe.
- `npm test` stops at the pre-existing assembled-draft synchronization failure.
  The separately executed checks above are not reported as a passing full suite.

## Implementation Provenance

| Commit | Role in reconstruction |
| --- | --- |
| `1bb760a` | Initialize draft from the released baseline; distinguish mechanical retargeting from behavioral implementation |
| `943610c` | Implement primitive-list presence, Proposal 0038 |
| `e23cd83` | Implement Proposal 0037 |
| `130ba36` | Prepare draft.1; inspect for mechanical changes and any additional implementation |
| `bf446c0` | Prepare RC.1, including collection-handling follow-ups described by its changelog |
| `98ab9a7` | Update Proposal 0037; inspect the exact copied proposal scope rather than relying solely on manifest prose |
| `855afec` | Clarify primitive-list conversion |
| `e63f24a` | Update observed-surface definition |

At the pinned comparison, the [proposal manifest](../PROPOSALS.md) says its copied
0037 snapshot records an earlier scope, but the copied proposal includes Info
icons, stdio args, resource-link icons, and sampling collections. Resolved in
this working tree by making the manifest describe the current expanded snapshot
and its pending review-period decision. Neither proposal acceptance nor any
historical snapshot is changed.

## Manual Review Progress

Corrections below follow the recorded findings; they are outside the pinned
comparison and do not by themselves decide behavioral identity or release approval.

| Finding | Disposition | Check |
| --- | --- | --- |
| Example-map description contradicts permitted emptiness | Corrected candidate reader prose; cited all six map placements | Registry verifies each citation against candidate rule evaluation |
| Example-map description implied completion entries can be references | Corrected the reader description to distinguish inline-only completion entries | Both schemas reject a completion entry containing a Reference Object; registry validation passes |
| Carried-message metadata does not expose changed empty sampling arrays | Explained the two permitted empty arrays; added requirement and fixture citations | Registry verifies both empty fragments as passing |
| Manifest describes the copied 0037 scope as earlier than its actual text | Corrected manifest to describe the expanded snapshot and pending review | Compared manifest with copied proposal; proposal text and status unchanged |
| Empty sampling tools might bypass presence-sensitive checks | No runtime change needed for the inspected branches | Five candidate probes verify version rejection, explicit-requirement warning, omission, and declared sampling-tools behavior |
| Terminology conflates restricted context with incomplete list assertions | Clarification confirmed by the maintainer on 2026-12-16 and applied to Section 2 | Definitions now restate Section 3.4; no requirement anchors, schema constraints, or rule identities changed |
| Historical view/merge effects were not directly executed | Compared tagged 0.9.0 and current implementations in isolated processes on 2026-12-16 | Ten scenarios verify all four root-list kinds, omitted-list preservation, and stdio zero-argument merge behavior; native projection remains delegated |
| Whether merge should automatically resolve unrepresentable assertions | Maintainer chose faithful merge and requester-directed conflict resolution on 2026-12-17 | Existing Section 4.13 requires reporting conflicts rather than guessing; tool-specific resolution options and defaults remain separate |
| How to identify evolving broad rules and their requirements | Maintainer agreed on 2026-12-17 to develop stable rule families with immutable rule-definition revisions and snapshot-qualified requirement sources | Design direction only: the published new-ID policy remains in effect pending a proposal, compatibility review, and explicit adoption |
| Whether example-map and example-entry shapes should be split | Maintainer chose on 2026-12-17 to keep them in one family for now | The decision concerns the family boundary; exact identity and evidence review remain open |

For the agreed direction, a rule revision would identify the requirement
additions, removals, and changed definitions behind it. A snapshot-qualified
anchor identifies a source location, not necessarily a single atomic
requirement; the record must describe the precise statement and its old/new
context. No separate requirement-version registry is required by this decision.
Editorial wording or fixture changes do not automatically imply a behavioral
revision. Exact revision assignments, split/merge decisions, and migration for
diagnostic consumers remain open.

### Sampling Boundary Probes

These are in-memory candidate probes derived from the existing empty-attribute
fixture, not new fixture files or historical validator comparisons. Only the
named rules' diagnostics were asserted; other fixture/version diagnostics are
not treated as proof of full protocol conformance.

| Version and request | Explicit Tool client requirements | Observed relevant outcome |
| --- | --- | --- |
| MCP 2025-11-25, `tools: []` | Omitted | No sampling-tools version error; no inferred client-requirement warning |
| MCP 2025-06-18, `tools: []` | Omitted | `mcp.sampling.tools.protocol-version` reports an error |
| MCP 2025-11-25, `tools: []` | `sampling: {}` | `mcpdesc.tool.interaction.client-requirements-consistency` reports a warning |
| MCP 2025-11-25, `tools` omitted | `sampling: {}` | No sampling-tools contradiction warning |
| MCP 2025-11-25, `tools: []` | `sampling: {tools: {}}` | No sampling-tools contradiction warning |

The validator uses field presence, not array length, for these checks. This
supports retention of the inspected applicability/contradiction behavior over
the expanded input domain; it does not decide the structural rule's identity
or cover every protocol version, Tool scenario, or `toolChoice` combination.

### Historical View and Merge Comparisons

Executed on 2026-12-16 after checkpoint `bd10274`. The 0.9.0 source was
extracted from exact tag `v0.9.0` into a temporary directory, including its
validator, schema, catalog, and status metadata. Its operations and the current
operations ran in separate child processes with the corresponding working
directories. No source was patched, and no validation was stubbed or disabled.
The temporary directory was removed after the comparisons.

Equivalent inputs were retargeted to each specification's version. All scenarios
use the declared MCP versions `2025-11-25` and/or `2026-07-28`. Assertions were
checked against returned documents and thrown errors, not inferred from source
text alone.

| Scenario | 0.9.0 execution | Candidate execution |
| --- | --- | --- |
| Filter the last applicable Tool from a present root list | Omit `tools` | Retain `tools: []` |
| Filter the last applicable Resource | Omit `resources` | Retain `resources: []` |
| Filter the last applicable Resource Template | Omit `resourceTemplates` | Retain `resourceTemplates: []` |
| Filter the last applicable Prompt | Omit `prompts` | Retain `prompts: []` |
| Merge present Tools for one version with unknown Tools for another | Succeeds | Fails with a Tool-list presence conflict |
| Same mixed-presence merge for Resources | Succeeds | Fails with a Resource-list presence conflict |
| Same mixed-presence merge for Resource Templates | Succeeds | Fails with a Template-list presence conflict |
| Same mixed-presence merge for Prompts | Succeeds | Fails with a Prompt-list presence conflict |
| Project a source omitting all four primitive lists | All four remain omitted | All four remain omitted |
| Merge same-version stdio declarations differing only by omitted `args` versus `args: []` | Fails with conflicting protocol views | Succeeds with one transport |

Both implementations used the currently installed dependency directory, linked
into the temporary snapshot rather than reinstalling the historical lockfile.
This isolates the observed source-level operation difference under a common
dependency environment; it is not certification of published historical tooling
packages or all historical dependency combinations.

These are ten manually executed comparison scenarios, not a new regression suite
or exhaustive proof. They do not execute native MCP projection, establish
external observation context, cover every protocol version, or prove every
primitive-attribute and serialization-preservation case. Existing candidate
fixtures and checks remain complementary evidence.

### Terminology Clarification Confirmed

At the pinned comparison, the [terminology definition](../sections/02-terminology.md#L21)
contrasts a complete context with a partial observation. That can suggest an
observation's present primitive list is allowed to be incomplete, contrary to
[Section 3.4](../sections/03-document-structure.md#req-primitive-list-completeness)
and [Proposal 0038](../proposal-snapshots/0038-primitive-list-presence.md).
Two distinct dimensions need to remain clear: which context is described, and
whether the list assertion is complete within that context.

The maintainer confirmed the clarification on 2026-12-16: a description can
omit information and can concern an authorization/time-specific observation,
but every present root primitive list is asserted complete within its applicable
context and protocol versions. An assertion does not establish completeness
across other contexts or prove current server behavior.

Resolved in this working tree by updating the MCP Description Document and
Applicable Context and Observation definitions. This restates Section 3.4;
it adds no requirement, context field, default interpretation, schema change,
or rule revision. Requirement anchors are unchanged. Assembly remains deferred
until the section reviews are complete and final assembly is requested.

The icon, example-map, and other intent confirmations from the earlier discussion
remain intent evidence. They are not exhaustive-coverage findings or permission
to reuse IDs contrary to the current identity policy.

## Review Work Remaining

1. Review the primary rule-grouped entries, their proposal attribution, and the
  secondary impact surfaces. Develop the agreed identity direction through a
  proposal; the published policy remains in effect until changed.
2. Review the working-tree metadata corrections above. The terminology
  clarification is confirmed and recorded separately; it does not resolve
  outstanding rule identity or evidence-completeness decisions.
3. Revisit anchors after obligation boundaries are agreed. For example,
  `req-elicitations-non-empty` becomes `req-elicitations-entries`; several
  permissions precede their associated preservation anchors. Record deliberate
  mappings instead of treating stable anchor strings as complete requirements.
4. Review the full fixture inventory and evidence adequacy, especially protocol
  availability, sampling capability requirements, references, negative entry
  controls, and operation comparisons beyond the ten executed scenarios. Native
  projection execution remains a downstream evidence gap. The checks above are
  evidence, not a claim that every required dimension has been exercised.
5. Review conversion cases and independent schema/catalog publication metadata;
  do not confuse a document-conversion rule with a validation-catalog rule.
6. Correct the existing assembled-draft synchronization failure separately from
  this document-only reconstruction. A passing subset is not a passing suite.
7. Decide whether the qualified report is suitable for 0.9.1 publication. Do not
  turn provisional family counts into approved revision counts or copy the
  abandoned experiment's classifications. Frozen snapshots remain unchanged.