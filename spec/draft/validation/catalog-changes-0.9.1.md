# Validation catalog changes from 0.9.0 to 0.9.1

Review draft for [0037](../proposal-snapshots/0037-empty-primitive-collection-attributes.md)
and [0038](../proposal-snapshots/0038-primitive-list-presence.md). Inclusion does
not imply approval. This comparison concerns the content of the catalog.
The [rule format](CHANGELOG.md) is unchanged.

## Migration notes for catalog consumers

### Example rule IDs

If you filter diagnostics by `rule`, use the catalog for the resolved snapshot.
The draft retires `mcpdesc.example.members` and splits its checks by field.

| Field | Earlier catalogs | Current draft |
|---|---|---|
| `examples` | `mcpdesc.example.members` | `mcpdesc.primitive-example.members` |
| `completionExamples` | `mcpdesc.example.members` | `mcpdesc.completion-example.members` |

Match both new IDs to keep a combined filter. Keep the original ID for
historical reports. The split changes rule attribution and individual rule
results. Document validity and the diagnostic code `schema-validation`
remain unchanged by the split.

## 0037 — Empty collections

For the optional declarations below, omission and an empty collection
declare no entries. Preserve explicit emptiness when serializing or taking
a view. An empty example collection says nothing about runtime support.
See [declaration semantics](../sections/03-document-structure.md#req-primitive-attributes-empty-equivalent)
and [Info and stdio](../sections/03-document-structure.md#req-info-icons-stdio-args-empty-equivalent).

### `mcpdesc.primitive-example.members`

**Change type** — Constraint relaxation and rule split

Local `examples` maps may be empty on Tools, Resources, Resource Templates
and Prompts. Entries can be inline or reference reusable examples.
Reusable component namespaces retain their non-empty constraint.

| JSON Schema location | 0.9.0 | 0.9.1 |
|---|---|---|
| `#/$defs/toolExamples` | `minProperties: 1` | Removed |
| `#/$defs/resourceExamples` | `minProperties: 1` | Removed |
| `#/$defs/resourceTemplateExamples` | `minProperties: 1` | Removed |
| `#/$defs/promptExamples` | `minProperties: 1` | Removed |

**Diagnostic impact** — The four empty maps no longer trigger
`schema-validation`. Structural failures in these maps and example objects
now identify `mcpdesc.primitive-example.members`.

**Evidence** — [Four empty maps](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Component boundaries](../fixtures/expected-invalid/component-extension-boundaries.json)

### `mcpdesc.completion-example.members`

**Change type** — Constraint relaxation and rule split

Local `completionExamples` maps may be empty on Resource Templates and
Prompts. Entries remain inline only.

| JSON Schema location | 0.9.0 | 0.9.1 |
|---|---|---|
| `#/$defs/completionExamples` | `minProperties: 1` | Removed |

**Diagnostic impact** — Neither empty map triggers `schema-validation`.
Structural failures in completion maps, entries, arguments and contexts now
identify `mcpdesc.completion-example.members`. Semantic target checks and
MCP result checks keep their separate rules.

**Evidence** — [Two empty maps](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Invalid completion entry](../fixtures/expected-invalid/malformed-completion-examples.json)

[Diagnostic isolation tests](../../../scripts/test-union-aware-diagnostics.mjs)
cover all six placements.

### `mcp.icon.members`

**Change type** — Constraint relaxation

Empty `icons` arrays are accepted on Info, Tool, Resource, Resource Template,
Prompt and carried Resource Links where supported.

| JSON Schema location | 0.9.0 | 0.9.1 draft |
|---|---|---|
| `#/$defs/icons` | `minItems: 1` | Removed |
| `#/$defs/icon` | Icon entry constraints | Unchanged |

**Diagnostic impact** — An empty array no longer triggers `schema-validation`
at these six locations. Each entry still requires `src`.

**Compatibility impact** — Existing valid arrays remain valid. For Info and
primitive declarations, omission and `[]` declare no icons. Preserve the presence
of carried Resource Link icons. The [Icon definition](../sections/99-appendices.md#req-icon-fields)
does not equate omitted `sizes` with `sizes: []`.

**Schema consumers** — Replace draft references to `#/$defs/primitiveIcons`
with `#/$defs/icons`. Both previously had the same array constraints.

**Evidence** — [Six empty arrays](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Missing src](../fixtures/expected-invalid/empty-ordinary-nested-collections.json) ·
[Entry checks](../../../scripts/test-union-aware-diagnostics.mjs)

### `mcpdesc.tool.members`

**Change type** — Constraint relaxation

Tool `tags` arrays may now be empty.

| JSON Schema location | 0.9.0 | 0.9.1 draft |
|---|---|---|
| `#/$defs/tool/properties/tags` | `minItems: 1` | Removed |

**Diagnostic impact** — Empty arrays at these locations no longer trigger
`schema-validation`.

**Compatibility impact** — [Tag names](../sections/13-tags.md#req-entity-tags-shape) must remain unique strings.
[References](../sections/13-tags.md#req-tags-references) must resolve when a root tag catalog is present.

**Evidence** — [Empty attributes](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Entry and reference checks](../../../scripts/test-union-aware-diagnostics.mjs)

### `mcpdesc.resource.members`

**Change type** — Constraint relaxation

Resource and Resource Template `tags` arrays may now be empty.

| JSON Schema location | 0.9.0 | 0.9.1 draft |
|---|---|---|
| `#/$defs/resource/properties/tags` | `minItems: 1` | Removed |
| `#/$defs/resourceTemplate/properties/tags` | `minItems: 1` | Removed |

**Diagnostic impact** — Empty arrays at these locations no longer trigger
`schema-validation`.

**Compatibility impact** — [Tag names](../sections/13-tags.md#req-entity-tags-shape) must remain unique strings.
[References](../sections/13-tags.md#req-tags-references) must resolve when a root tag catalog is present.

**Evidence** — [Empty attributes](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Entry and reference checks](../../../scripts/test-union-aware-diagnostics.mjs)

### `mcpdesc.prompt.members`

**Change type** — Constraint relaxation

Prompt `tags` and `arguments` arrays may now be empty.

| JSON Schema location | 0.9.0 | 0.9.1 draft |
|---|---|---|
| `#/$defs/prompt/properties/tags` | `minItems: 1` | Removed |
| `#/$defs/prompt/properties/arguments` | `minItems: 1` | Removed |

**Diagnostic impact** — Empty arrays at these locations no longer trigger
`schema-validation`.

**Compatibility impact** — [Tag names](../sections/13-tags.md#req-entity-tags-shape) must remain unique strings.
[References](../sections/13-tags.md#req-tags-references) must resolve when a root tag catalog is present.
Omitted and empty `arguments` both declare no arguments. Each [argument](../sections/11-prompts.md#req-prompt-argument-fields) still requires a name.

**Evidence** — [Empty attributes](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Entry and reference checks](../../../scripts/test-union-aware-diagnostics.mjs)

### `mcpdesc.tool.interaction.members`

**Change type** — Constraint relaxation

The Tool [interaction examples map](../sections/09-tools.md#req-interaction-examples-map) may now be empty.

| JSON Schema location | 0.9.0 | 0.9.1 draft |
|---|---|---|
| `#/$defs/toolInteractionExamples` | `minProperties: 1` | Removed |

**Diagnostic impact** — `interactionExamples: {}` no longer triggers `schema-validation`.

**Compatibility impact** — An omitted or empty map declares no scenarios.
Each [scenario](../sections/09-tools.md#req-interaction-example-fields) still requires at least one step.

**Evidence** — [Empty map](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Scenario checks](../../../scripts/test-union-aware-diagnostics.mjs)

### `mcp.interaction-message.members`

**Change type** — Constraint relaxation

Sampling requests may now contain empty `tools` and `modelPreferences.hints` arrays.

| JSON Schema location | 0.9.0 | 0.9.1 draft |
|---|---|---|
| `#/$defs/samplingCreateMessageRequest/properties/tools` | `minItems: 1` | Removed |
| `#/$defs/samplingModelPreferences/properties/hints` | `minItems: 1` | Removed |

**Diagnostic impact** — Empty arrays at these locations no longer trigger
`schema-validation`. The `messages` array still requires at least one message.

**Compatibility impact** — `tools: []` counts as a present field.
[Protocol version](../sections/09-tools.md#req-interaction-sampling-protocol-version)
and client capability checks still apply.

**Evidence** — [Empty sampling arrays](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Entry and version checks](../../../scripts/test-union-aware-diagnostics.mjs)

### `mcpdesc.view.projection`

**Change type** — Processing behavior change

A [single-version view](../sections/04-versioning.md#req-view-projection) preserves
an already empty declaration attribute, including Info `icons` and stdio `args`.
It leaves omitted attributes absent.

**Diagnostic impact** — No new diagnostic. A view that drops an explicit
empty collection can still pass structural validation.

**Evidence** — [Attribute presence checks](../../../scripts/test-views.mjs)

### `mcpdesc.view.merge`

**Change type** — Processing behavior change

For [declaration attributes](../sections/04-versioning.md#req-merge-collections),
omission and an empty collection both contribute zero entries. Merge may
emit either form. This includes Info `icons` and stdio `args`. Stdio `args: []`
was already valid in 0.9.0.

**Diagnostic impact** — This difference alone no longer causes a merge conflict.

**Compatibility impact** — The equivalence excludes root primitive lists,
security, protocol scopes and carried MCP values. For the same protocol
version, omitting sampling `tools`, `modelPreferences.hints` or Resource Link
`icons` still conflicts with an explicit empty array in the same example.

**Evidence** — [Merge, round-trip and conflict checks](../../../scripts/test-views.mjs)

### `mcpdesc.projection.native-schema`

**Change type** — Extended input coverage

[Native projection](../sections/04-versioning.md#req-native-projection-fields)
copies empty Prompt `arguments` and primitive `icons` when the selected MCP
type defines them. It [never adds](../sections/04-versioning.md#req-native-projection-no-synthesis)
an omitted field.

**Diagnostic impact** — No new diagnostic. The projected value must still
conform to the selected MCP schema.

**Evidence** — [Prompt arguments](../projection-fixtures/empty-prompt-arguments-2024-11-05.json) ·
[Tool icons](../projection-fixtures/empty-primitive-icons-tool-2025-11-25.json) ·
[Native schema checks](../../../scripts/test-projection-fixtures.mjs)

### JSON and YAML conversion

[Conversion](../sections/15-serialization.md#req-serialization-conversion)
preserves field presence and values, including `[]` and `{}`. Merge equivalence
does not permit a converter to drop empty fields.

**Diagnostic impact** — `mcpdesc.serialization.conforming` checks one document.
Detecting a lost field requires comparing the decoded input and output.

**Evidence** — [JSON and YAML round trip](../../../scripts/test-serializations.mjs)

## 0038 — Primitive List Presence

[Proposal 0038](../proposal-snapshots/0038-primitive-list-presence.md) ·
[§3.4 Primitive List Assertions](../sections/03-document-structure.md#req-primitive-list-completeness) ·
[§4 Versioning](../sections/04-versioning.md)

### `mcpdesc.document.schema`

**Change type** — Constraint relaxation

All four [root primitive lists](../sections/03-document-structure.md#req-root-fields)
now accept `[]`. Each list remains optional.

**Schema changes**

| JSON Schema location | [0.9.0](../../../schemas/mcp-description/0.9.0.json) | [0.9.1](../../../schemas/mcp-description/0.9.1.json) |
|---|---|---|
| `#/properties/tools` | `minItems: 1` | Removed |
| `#/properties/resources` | `minItems: 1` | Removed |
| `#/properties/resourceTemplates` | `minItems: 1` | Removed |
| `#/properties/prompts` | `minItems: 1` | Removed |

**Diagnostic impact** — An empty root primitive list no longer triggers
`schema-validation`.

**Evidence** — [Four empty lists](../fixtures/expected-valid/empty-primitive-lists.json) ·
[Per-list diagnostic checks](../../../scripts/audit-0.9.1-validation.mjs)

### `mcpdesc.view.projection`

**Change type** — Processing behavior change

When filtering removes the last entry, the [protocol view](../sections/04-versioning.md#req-view-projection)
now keeps the list as `[]`. [0.9.0](../../0.9.0/sections/04-versioning.md#req-view-projection)
omitted it.

**Evidence** — [All four lists filtered to empty](../view-fixtures/view-primitive-lists-filtered-empty.json)

### `mcpdesc.view.merge`

**Change type** — Processing behavior change

**Across protocol versions**, [merge](../sections/04-versioning.md#req-merge-primitive-presence)
must preserve whether each root primitive list is present or omitted.

| One version | Another version | Result for this list |
|---|---|---|
| Omitted | Omitted | Keep the list omitted. |
| Omitted | Empty or populated | Report a presence conflict. |
| Empty | Empty | Keep `[]`. |
| Empty | Populated | Scope the entries to the populated version. |
| Populated | Populated | Preserve the entries for each version using protocol scopes. |

**Within a shared protocol version**, the existing [view equivalence requirement](../sections/04-versioning.md#req-merge-equivalence)
still applies. An empty list and a populated list conflict in that version.

**Diagnostic impact** — Core reports `conflicting-primitive-list-presence`
for mixed presence across versions and `conflicting-protocol-view` for
non-equivalent views of the same version.

**Evidence** — [Omitted vs. empty](../view-fixtures/merge-primitive-list-presence-conflict.json) ·
[Omitted vs. populated](../view-fixtures/merge-tools-omitted-populated.json) ·
Empty vs. populated [across versions](../view-fixtures/merge-tools-empty-populated.json)
and [within one version](../view-fixtures/merge-tools-same-version-empty-populated.json) ·
[128-case matrix](../../../scripts/primitive-list-merge-cases.mjs)

### `mcpdesc.projection.native-schema`

**Change type** — New valid input and post-RC1 correction

[Native list projection](../sections/04-versioning.md#req-native-projection-list-empty)
returns the applicable declarations in document order.

| Root list | 0.9.0 | 0.9.1 RC1 | Current draft |
|---|---|---|---|
| Omitted | `[]` | `projection-list-undeclared` | `[]` |
| Explicitly empty | Invalid document | `[]` | `[]` |
| All entries out of scope | `[]` | `[]` | `[]` |

**Diagnostic impact** — The draft removes `projection-list-undeclared`.
The requirement `req-native-projection-list-empty` replaces RC1's
`req-native-projection-list-unknown`. Individual selection still fails
with `projection-declaration-not-applicable` when no declaration matches.

**Compatibility impact** — This restores the 0.9.0 result for omitted lists.
Consumers that need to distinguish omission from emptiness must inspect
the document or its Effective Protocol View.

**Evidence** — [Omitted](../projection-fixtures/tools-list-undeclared.json) ·
[Empty](../projection-fixtures/tools-list-empty.json) ·
[Filtered](../projection-fixtures/tools-list-scoped-empty.json) ·
[Individual selection](../projection-fixtures/tools-selection-omitted.json)

## Reconciliation and review limits

The baseline is v0.9.0 (15d7fe8). The review input is e63f24a. Across
85 IDs, 14 records differed before this pilot. Of these, five changed
only their specification field: `mcp.cacheable-result.ttl-ms`,
`mcp.resource.size`, `mcp.tool.schema.native-shape`,
`mcpdesc.legacy-protocol.validation-scope` and `mcpdesc.tags.references`.
A changed citation alone does not establish a behavior change.
Conversely, the example and sampling records did not change at all.
This pilot corrects those two descriptions and adds eight fixture pointers.
The subsequent §4.14 revision updates the references for
`mcpdesc.projection.source-valid` and `mcpdesc.projection.declaration-applicable`
without changing their behavior. The list result change belongs to
`mcpdesc.projection.native-schema`. These edits do not rewrite RC1.

The 0.9.0 to current draft schema comparison accounts for 22 removed
minima and mechanical version metadata. The intermediate `primitiveIcons`
definition from the review input has been consolidated into `icons`. Shared definitions affect multiple locations. Stdio arguments
and list completeness illustrate why schema differences alone cannot
account for every processing change.

Run [the optional differential audit](../../../scripts/README.md#091-validation-audit)
and the repository test suite separately. The audit compares the frozen
0.9.0 and 0.9.1-rc.1 selectors, using the
[collection fixture](../fixtures/expected-valid/empty-primitive-attributes.json)
at protocol 2026-07-28. It checks 28 relaxations, 13 controls and 140
historical verdicts after adjusting the format and removing the schema URI.
Of the 28 cases, 20 are covered under 0037 and four under 0038.
The other four concern `elicitations` and are tracked separately in
[draft proposal 0039](https://github.com/mcpdesc/mcpdesc-specification/pull/131).
These historical results do not imply adoption of its proposed semantics.
The audit compares diagnostics for accepted historical inputs only. The repository
suite covers the draft, including operation fixtures such as
[empty Tool listing](../projection-fixtures/tools-list-empty.json).

Before release, review the extended 0037 scope, decide how the
[current ID policy](README.md) applies to changed cardinalities and verify
the final snapshot against the approved changes. No rule IDs are assigned
or retired by this pilot. Multi-protocol consumer round trips and an audit
of all inherited requirements are outside these results.

## Checks outside the validator

The [unchecked requirements](unchecked-requirements.yaml) explicitly assign
limits to document validation. For 0038, review these boundaries separately:

- Producers must track observation consistency, pagination and completeness.
  Exercise an interrupted listing and verify that the producer omits the list.
- Consumers must distinguish absence from asserted emptiness and account for
  missing context before making security decisions. Test both representations
  through a read and write cycle.
- Merge callers must establish compatible observation contexts externally.
  A structural merge cannot verify that two captures describe the same context.

These are follow-up integration checks, not results from the document fixtures.
