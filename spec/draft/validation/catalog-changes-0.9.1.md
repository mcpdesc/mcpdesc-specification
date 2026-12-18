# Validation catalog changes from 0.9.0 to 0.9.1

Draft comparison for [0037](../proposal-snapshots/0037-empty-primitive-collection-attributes.md)
and [0038](../proposal-snapshots/0038-primitive-list-presence.md).
The [rule format](CHANGELOG.md) is unchanged. See the [specification changelog](../CHANGELOG.md)
for release status and changes outside this scope.

## Consumer summary

| If you maintain | What to check |
|---|---|
| Diagnostic filters | [Replace one example rule ID with two](#example-rule-ids). |
| Validators | Accept [empty attributes](#declaration-attributes-and-carried-values-0037) and [empty root lists](#root-primitive-lists-0038) at the listed schema locations. |
| View and merge tools | [Preserve root list presence](#protocol-views-and-merge-0037-and-0038). Only designated attributes allow omission and emptiness to compare equal. |
| Catalog readers | [Eight more anchors](#requirement-coverage) appear in `uncheckedRequirements`. |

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

## Declaration attributes and carried values (0037)

For the declaration attributes in Section 3.3, omission and an empty collection
declare no entries. Preserve explicit emptiness when serializing or taking
a view. This equivalence excludes fields inside carried MCP values.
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

The [diagnostic isolation tests](../../../scripts/test-union-aware-diagnostics.mjs)
cover all six placements.

### `mcp.icon.members`

**Change type** — Constraint relaxation

Empty `icons` arrays are accepted on Info, Tool, Resource, Resource Template,
Prompt and carried Resource Links where supported.

| JSON Schema location | 0.9.0 | 0.9.1 |
|---|---|---|
| `#/$defs/icons` | `minItems: 1` | Removed |
| `#/$defs/icon` | Icon entry constraints | Unchanged |

**Diagnostic impact** — An empty array no longer triggers `schema-validation`
at these six locations. Each entry still requires `src`.

**Compatibility impact** — Existing valid arrays remain valid. For Info and
primitive declarations, omission and `[]` declare no icons. Preserve the presence
of carried Resource Link icons. The [Icon definition](../sections/99-appendices.md#req-icon-fields)
does not equate omitted `sizes` with `sizes: []`.

**Evidence** — [Six empty arrays](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Missing src](../fixtures/expected-invalid/empty-ordinary-nested-collections.json) ·
[Entry checks](../../../scripts/test-union-aware-diagnostics.mjs)

### `mcpdesc.tool.members`

**Change type** — Constraint relaxation

Tool `tags` arrays may now be empty.

| JSON Schema location | 0.9.0 | 0.9.1 |
|---|---|---|
| `#/$defs/tool/properties/tags` | `minItems: 1` | Removed |

**Diagnostic impact** — Empty Tool `tags` no longer trigger
`schema-validation`.

**Compatibility impact** — [Tag names](../sections/13-tags.md#req-entity-tags-shape) must remain unique strings.
[References](../sections/13-tags.md#req-tags-references) must resolve when a root tag catalog is present.

**Evidence** — [Empty attributes](../fixtures/expected-valid/empty-primitive-attributes.json) ·
[Entry and reference checks](../../../scripts/test-union-aware-diagnostics.mjs)

### `mcpdesc.resource.members`

**Change type** — Constraint relaxation

Resource and Resource Template `tags` arrays may now be empty.

| JSON Schema location | 0.9.0 | 0.9.1 |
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

| JSON Schema location | 0.9.0 | 0.9.1 |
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

| JSON Schema location | 0.9.0 | 0.9.1 |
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

| JSON Schema location | 0.9.0 | 0.9.1 |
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

## Root primitive lists (0038)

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

**Compatibility impact** — A [present list](../sections/03-document-structure.md#req-primitive-list-completeness)
asserts completeness for its context. Omission makes no assertion.
[Native list projection](../sections/04-versioning.md#req-native-projection-list-empty)
returns `[]` for both forms when there are no applicable declarations.
Inspect the source or its view if the distinction matters.

## Protocol views and merge (0037 and 0038)

### `mcpdesc.view.projection`

**Change type** — Processing behavior change

When filtering removes the last entry, [0.9.0](../../0.9.0/sections/04-versioning.md#req-view-projection)
required omission. The [draft](../sections/04-versioning.md#req-view-projection)
distinguishes the following cases.

| Collection | Already empty | Last entry filtered out |
|---|---|---|
| Primitive attribute listed in Section 3.3 | Preserve the empty value | Omit or keep empty |
| Root primitive list | Keep `[]` | Keep `[]` |

Keep omitted fields absent. Preserve explicit empty Info `icons` and stdio `args`.

**Diagnostic impact** — No new diagnostic. Structural validation alone
cannot detect a dropped field.

**Evidence** — [Attribute presence checks](../../../scripts/test-views.mjs) ·
[All four lists filtered to empty](../view-fixtures/view-primitive-lists-filtered-empty.json)

### `mcpdesc.view.merge`

**Change type** — Processing behavior change

**Declaration attributes (0037)** — [0.9.0](../../0.9.0/sections/04-versioning.md#req-merge-collections)
required omission for ordinary collections with zero entries.
[Merge](../sections/04-versioning.md#req-merge-collections) now treats omission and
emptiness as equivalent for the designated primitive attributes, Info `icons`
and stdio `args`. Either output form is allowed. This difference alone
does not cause a conflict.

The equivalence excludes security, protocol scopes and carried MCP values.
For the same version, missing sampling `tools` and `tools: []` in otherwise
identical examples still conflict.

**Root lists (0038)** — Across protocol versions, [merge](../sections/04-versioning.md#req-merge-primitive-presence)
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

**Evidence** — [Attribute checks](../../../scripts/test-views.mjs) · [Omitted vs. empty](../view-fixtures/merge-primitive-list-presence-conflict.json) ·
[Omitted vs. populated](../view-fixtures/merge-tools-omitted-populated.json) ·
Empty vs. populated [across versions](../view-fixtures/merge-tools-empty-populated.json)
and [within one version](../view-fixtures/merge-tools-same-version-empty-populated.json) ·
[128-case matrix](../../../scripts/primitive-list-merge-cases.mjs)

## Requirement coverage

[`uncheckedRequirements`](unchecked-requirements.yaml) records obligations
outside the checks performed by catalog rules. No diagnostic is added.

| Change | Reason | Requirements |
|---|---|---|
| Reclassified from `mcpdesc.view.projection` | `processing` | [Serialization preserves field presence](../sections/15-serialization.md#req-serialization-empty-values-preserved) |
| Added | `processing` | [Compatible observation contexts for merge](../sections/04-versioning.md#req-merge-primitive-context) |
| Added | `guidance` | [Completeness](../sections/03-document-structure.md#req-primitive-list-completeness), [observation](../sections/03-document-structure.md#req-primitive-list-observation), [incomplete observations](../sections/03-document-structure.md#req-primitive-list-incomplete-observation) |
| Added | `runtime` | [Context](../sections/03-document-structure.md#req-primitive-list-context), [security](../sections/03-document-structure.md#req-primitive-list-security), [pagination](../sections/03-document-structure.md#req-primitive-list-pagination) |
