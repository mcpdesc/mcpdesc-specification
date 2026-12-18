# Validation catalog changes from 0.9.0 to 0.9.1

Review draft for [0037](../proposal-snapshots/0037-empty-primitive-collection-attributes.md)
and [0038](../proposal-snapshots/0038-primitive-list-presence.md). Inclusion does
not imply approval. This comparison concerns the content of the catalog.
The [rule format](CHANGELOG.md) is unchanged.

## 0037 — Empty collections

For the optional declarations below, omission and an empty collection
declare no entries. Preserve explicit emptiness when serializing or taking
a view. An empty example collection says nothing about runtime support.
See [declaration semantics](../sections/03-document-structure.md#req-primitive-attributes-empty-equivalent)
and [Info and stdio](../sections/03-document-structure.md#req-info-icons-stdio-args-empty-equivalent).

Each numbered group counts isolated cases that lost a 0.9.0
`schema-validation` error. The rule column identifies the former diagnostic.
Counts describe probes, not new rule IDs.

| Affected location | Former diagnostic rule | New acceptance and boundary | Cases |
|---|---|---|---:|
| Tool, Resource, Resource Template and Prompt `examples`, plus Resource Template and Prompt `completionExamples` | `mcpdesc.example.members` | Accept `{}`. Names and entries remain constrained. Completion examples remain inline. | 6 |
| Tool, Resource, Resource Template and Prompt `icons`, Info icons and carried resource-link icons | `mcp.icon.members` | Accept `[]`. Icon members remain constrained. Preserve the MCP meaning of omitted sizes. | 6 |
| Tool, Resource, Resource Template and Prompt `tags` and `elicitations` | `mcpdesc.tool.members`, `mcpdesc.resource.members`, `mcpdesc.prompt.members` | Accept `[]`. Root tag catalog and reference constraints remain. | 8 |
| Prompt `arguments` | `mcpdesc.prompt.members` | Accept `[]` as no arguments. | 1 |
| Tool `interactionExamples` | `mcpdesc.tool.interaction.members` | Accept `{}` while retaining entry constraints. | 1 |
| Sampling request `tools` and `modelPreferences.hints` | `mcp.interaction-message.members` | Accept `[]` where supported. Preserve field presence and applicable client requirements. | 2 |

Stdio `args: []` was valid in both versions. Its equivalence to omitted
arguments affects comparison. Carried MCP values retain their own protocol
semantics. Do not normalize every empty collection to absence.
See [view](../view-fixtures/view-empty-primitive-attributes.json) and
[merge](../view-fixtures/merge-empty-primitive-attributes.json).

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

The schema comparison accounts for 22 removed minima, four primitive icon
reference changes, a new icon array definition and mechanical version
metadata. Shared definitions affect multiple locations. Stdio arguments
and list completeness illustrate why schema differences alone cannot
account for every processing change.

Run [the optional differential audit](../../../scripts/README.md#091-validation-audit)
and the repository test suite separately. The audit compares the frozen
0.9.0 and 0.9.1-rc.1 selectors, using the
[collection fixture](../fixtures/expected-valid/empty-primitive-attributes.json)
at protocol 2026-07-28. It checks 28 relaxations, 13 controls and 140
historical verdicts after adjusting the format and removing the schema URI.
It compares diagnostics for accepted historical inputs only. The repository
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
