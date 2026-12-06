# Proposal 0037: Empty Primitive Collection Attributes

- Status: Review
- Author(s): @ObjectIsAdvantag
- Created: 2026-12-05
- Last updated: 2026-12-06
- Review period for revised scope: 2026-12-06 through 2027-01-05
- Target version: Next specification version, to be determined
- Related issues: https://github.com/mcpdesc/mcpdesc-specification/issues/124
- Review PR: https://github.com/mcpdesc/mcpdesc-specification/pull/125
- Related proposals: 0013, 0025, 0028
- AI assistance disclosure: GitHub Copilot assisted with historical research,
  field inventory, analysis, and drafting. The human contributor is responsible
  for review and decisions.

## Summary

Allow an explicit empty array or map in selected optional attributes on Tool,
Resource, Resource Template, and Prompt declarations. An omitted or empty
attribute declares no entries; neither asserts that corresponding runtime
behavior is absent. Producers may use either representation. This revises
Proposal 0013 for the listed attributes without changing meaningful empties.

Root primitive list semantics are considered in a separate proposal. This
revision narrows the original array-wide proposal while retaining its review
history and MCP schema findings. No release version has been selected; released
versions and their schemas remain unchanged.

## Problem

Capturing a Prompt with no arguments naturally produces `arguments: []`. The
0.9.0 schema rejects it and requires the producer to omit the property. Similar
normalization is required for several other ordinary arrays, creating friction
for capture, conversion, and tools that use empty lists by default.

Proposal 0013 introduced a consistent non-empty-when-present rule in 0.8.0
Draft 2, motivated by a single canonical representation, partial descriptions,
and simpler projection and merge. The 0.7.0 schema and 0.8.0 Draft 1 permitted
empty Prompt argument and root primitive arrays; other constraints, such as
non-empty transports and Draft 1 capabilities, predated that decision. The
consistency benefit does not necessarily outweigh interoperability costs for
ordinary arrays.

## Goals

- Accept empty arrays and maps at the identified primitive attribute fields.
- Define Prompt arguments omitted or empty as declaring no arguments.
- Preserve existing security and protocol-scope distinctions.
- Specify validation, projection, merge, serialization, and conversion behavior.
- Preserve conformance of existing stable documents when migrated to the new
  version, apart from version and schema identity updates.

## Non-goals

- Rewrite the immutable 0.9.0 specification, schema, or validator behavior.
- Change root primitive, transport, capability, or tag-catalog collections.
- Allow arbitrary empty maps, empty protocol scopes, or every array in the document.
- Claim that missing examples or elicitations prove runtime behavior is absent.
- Change MCP protocol requirements, embedded JSON Schemas, extension values,
  transport invocation values, or arbitrary example payloads.
- Change `security: []`, `security: [{}]`, or security scope semantics.

## Background and primary references

- [Issue #124](https://github.com/mcpdesc/mcpdesc-specification/issues/124)
  records the observed capture failure and the field inventory.
- [Issue #31](https://github.com/mcpdesc/mcpdesc-specification/issues/31),
  [proposal PR #32](https://github.com/mcpdesc/mcpdesc-specification/pull/32),
  and [Proposal 0013](0013-optional-sections-non-empty-collections.md) record
  the prior decision. [PR #33](https://github.com/mcpdesc/mcpdesc-specification/pull/33)
  implemented it in 0.8.0 Draft 2.
- [0.9.0 document structure](../spec/0.9.0/sections/03-document-structure.md),
  [versioning and projection](../spec/0.9.0/sections/04-versioning.md),
  [security](../spec/0.9.0/sections/07-security.md), and
  [serialization](../spec/0.9.0/sections/15-serialization.md) define the
  current behavior.
- [Proposal 0025](0025-native-mcp-projection.md) defines native projection;
  [Proposal 0028](0028-version-conversion.md) addresses version conversion.
  Applicable MCP protocol versions and their pinned schemas govern native
  values and postconditions.
- The five 0.9.0 pinned MCP schemas define Prompt `arguments` without a
  minimum item count. The two versions that define declaration `icons` also
  define those arrays without a minimum item count. Full projected-value
  postcondition tests are still required.

## Proposed normative behavior

### Affected fields

An optional collection in the following list MAY be empty. When omitted or
empty, it declares no entries. This equivalence concerns the declaration's
meaning, not property presence in the serialized data model.

| Location | Fields |
| --- | --- |
| Each Tool, Resource, Resource Template, or Prompt | `icons`, `tags`, `elicitations`, `examples` |
| Each Tool | `interactionExamples` |
| Each Resource Template or Prompt | `completionExamples` |
| Each Prompt | `arguments` |

Empty arrays use `[]` and empty named-example maps use `{}`. Omitted Prompt
`arguments` and `arguments: []` both declare no Prompt arguments. Missing
examples or elicitations do not prove that no runtime interaction occurs.
Existing item validation, uniqueness, references, protocol-version availability,
and scope rules continue to apply; an empty field does not bypass availability.

### Retained constraints and boundaries

Root `protocolVersions` remains required and non-empty. Every explicit scoped
`protocolVersions` remains non-empty: omission inherits the parent scope, so an
empty array is not interchangeable with omission.

The required `steps` array of a Tool Interaction Example remains non-empty.
Resource and Resource Template example `result.contents` remains non-empty as
required by the example definition. Interaction sampling request `messages`,
`tools`, and `modelPreferences.hints`, sampling message/result `content` array
branches, and sampling tool-result `content` array branches retain their current
constraints pending independent protocol-specific review. These are not optional
ordinary declaration arrays. The shared `icons` schema also occurs in carried
`resource_link` content; that occurrence MUST continue to follow its applicable
MCP type and example rules rather than being relaxed accidentally through a
shared definition.

Existing permitted empty arrays, including stdio `args`, icon `sizes`, resource
annotation `audience`, completion `values`, roots result `roots`, Prompt result
`messages`, Tool result `content`, sampling `stopSequences`, and arrays in
elicitation schemas, remain governed by their existing definitions. Protocol-
native values, embedded schemas, extensions, and literal example data are not
normalized by this proposal.

Empty ordinary maps outside the listed primitive attributes remain prohibited
where currently required, including `securitySchemes`, `components` and its
namespaces, and extension-capability maps. Root collections, `info.icons`, and
primitive `clientRequirements` retain their existing rules. The separately
reviewed root primitive list proposal may define different empty semantics.

Security retains its distinct meanings: omitted `security` inherits at nested
levels or makes no root declaration; `security: []` clears inherited
requirements; and `security: [{}]` permits anonymous access. Scope arrays may
be empty and HTTP and API-key requirements require them to be empty. These
values MUST NOT be converted to omission or conflated with each other.

### Serialization, projection, and merge

Serialization conversion MUST preserve property presence and values, including
empty arrays and maps, except when an explicitly requested version conversion
needs a different representation. JSON and YAML represent the same data model. This
does not make the serialized bytes, hashes, or signatures of omitted and empty
forms equal.

Effective Protocol View projection MUST preserve an affected collection that is
already empty. When filtering removes its last entry, an explicitly specified
normalization MAY emit an empty collection or omit the property. It MUST
preserve significant empty values, scope inheritance, and all other projection
requirements.

For merge and its round-trip semantic-equivalence check, an omitted affected
attribute and the corresponding empty array or map contribute the same zero
entries. A merge result with no entries MAY omit the field or emit its empty
value. Existing compatibility and conflict rules continue to apply. This
equivalence MUST NOT be generalized to security, protocol scopes, root
primitive lists, or other excluded fields.

Native MCP projection continues to copy present native fields without
synthesizing or repairing values. In particular, a present empty `arguments` or
`icons` array is copied when that field is defined by the applicable MCP type;
the existing pinned-schema postcondition remains mandatory. Implementation MUST
verify the postcondition for every supported protocol version before adoption.

## Schema impact

Remove minimum cardinality constraints from the listed primitive attributes,
including named example maps. Use an array definition for primitive `icons`
that permits zero items while retaining the appropriate constraints for other
uses of the existing shared definition, including `info` and carried values.
Keep root fields, protocol scopes, interaction steps, result content, and
unrelated constraints unchanged. Update semantic validation, rule records, and
diagnostics to match the resulting requirements.

## Examples

Both forms declare no arguments, without asserting a complete runtime inventory:

```json
{"name": "everything-simple-prompt", "arguments": []}
```

```json
{"name": "everything-simple-prompt"}
```

These are Prompt Object fragments; a complete document still needs the required
root fields and supported protocol versions. Similarly, a Tool's `examples: {}`
and an omitted `examples` map both declare no named examples. By contrast,
`protocolVersions: []` remains invalid, and `security: []` remains an explicit
clearing operation rather than an omitted declaration.

## Compatibility

For a document migrated from 0.9.0 to the target version, this proposal is
intended to relax acceptance without making previously valid declarations
invalid. A new version still changes the `mcpdesc` discriminator and canonical
schema identity: a 0.9.0 validator may reject the new version and rejects newly
allowed empty declarations if they are labeled 0.9.0. Compatibility is therefore
not universal, and patch-version suitability requires an explicit release
decision under the project's versioning policy.

Consumers that distinguish property presence, compare raw data, use generated
models, sign or hash documents, or assume non-empty arrays may need updates.
Changing serialization can invalidate signatures even where declaration meanings
are equivalent. Tooling must not silently relabel a document as 0.9.0.

## Migration

Producers targeting 0.9.0 must continue omitting these attributes when empty.
Producers targeting the proposed version may emit either representation.
An explicit conversion to 0.9.0 may omit empty collections only at the listed
ordinary declaration paths, update version and schema identity according to
the conversion rules, and validate the resulting document against 0.9.0. It
must preserve security, protocol-native values, and all other meaningful empty
values; conversion must report any remaining incompatibility rather than silently
discarding it.

## Security and privacy considerations

Preserving security clearing, anonymous access, and scope arrays is essential:
normalizing them as ordinary empty arrays could alter access requirements.
An empty primitive attribute is not an authorization decision or proof of
runtime absence. Examples and diagnostics must not require captured
private server data. Existing untrusted-input and schema-retrieval protections
remain in force.

## Alternatives considered

- Keep Proposal 0013 unchanged and require every producer to strip empty arrays.
  This retains canonical output but perpetuates the observed capture friction.
- Allow every empty array or every empty collection. This would erase scope and
  security distinctions or change protocol-owned content and is too broad.
- Allow only Prompt arguments. This fixes the reported case but leaves the same
  ordinary-array interoperability problem elsewhere.
- Change 0.9.0 in place. This would alter a published immutable conformance
  artifact and is not permitted.

## Open questions

- Should any listed primitive attribute retain a non-empty restriction for a
  field-specific reason?
- Do all pinned MCP schemas accept empty native Prompt arguments and icons for
  every applicable protocol version, and can shared icon definitions be split
  without changing carried-example conformance?
- Should a future, separate proposal revisit root collections or native-shaped
  interaction arrays? What release number is appropriate after compatibility
  review?

## Implementation and validation plan

On a separate implementation branch, initialize the next draft only when
development is authorized. Update normative sections and assembled text, the
new versioned schema, semantic validation and rule catalog, examples, migration
guidance, changelog, and the exact proposal snapshot and provenance listing.
Do not modify frozen versions.

Add positive fixtures for absent, empty, and non-empty forms at every listed
field, including JSON and YAML. Test root tag references, protocol-version
availability, scope inheritance, and non-empty uniqueness and references.
Exercise view projection, merge
round-trips, native projection and pinned MCP postconditions across supported
versions, serialization preservation, and explicit conversion to 0.9.0.
Add negative fixtures proving empty scopes, required interaction steps, and
other retained restrictions remain invalid, plus security inheritance and
anonymous-access regressions. Run the repository suite and coordinate downstream
validator and tool adoption separately.

## Decision record

Pending issue discussion, community review, and explicit maintainer decision.
No normative implementation or release is approved by this proposal PR alone.