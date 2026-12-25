# Proposal 0037: Empty Primitive Collection Attributes

- Status: Implemented
- Author(s): @ObjectIsAdvantag
- Created: 2026-12-05
- Last updated: 2026-12-14
- Review period for revised scope: 2026-12-06 through 2027-01-05
- Review of 2026-12-14 expansion: pending maintainer review-period decision
- Target version: 0.9.1 release candidate, not yet accepted or published
- Related issues: https://github.com/mcpdesc/mcpdesc-specification/issues/124
- Review PR: https://github.com/mcpdesc/mcpdesc-specification/pull/125
- Related proposals: 0013, 0025, 0028
- AI assistance disclosure: GitHub Copilot assisted with historical research,
  field inventory, protocol analysis, implementation, tests, and drafting.
  The human contributor is responsible for review and decisions.

## Summary

Allow an explicit empty array or map in selected optional attributes on Tool,
Resource, Resource Template, and Prompt declarations. An omitted or empty
attribute declares no entries; neither asserts that corresponding runtime
behavior is absent. Producers may use either representation. This revises
Proposal 0013 for the listed attributes without changing meaningful empties.

Also allow `info.icons: []` and treat it as equivalent to omission for declared
icons. Define omitted stdio `args` and `args: []` as equivalent command
arguments. Accept empty resource-link `icons` and sampling `tools` and
`modelPreferences.hints` in examples where the applicable MCP type permits
them; preserve their presence and protocol-specific semantics.

Root primitive list semantics remain separate under Proposal 0038. This
review-stage expansion retains the earlier review history; released versions
and their schemas remain unchanged.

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
- Align Info icons and stdio arguments with the selected zero-entry semantics.
- Accept MCP-valid empty resource-link icons and sampling collections without
  rewriting protocol-native example values.
- Preserve existing security and protocol-scope distinctions.
- Specify validation, projection, merge, serialization, and conversion behavior.
- Preserve conformance of existing stable documents when migrated to the new
  version, apart from version and schema identity updates.

## Non-goals

- Rewrite the immutable 0.9.0 specification, schema, or validator behavior.
- Change root primitive, transport, capability, or tag-catalog collection rules.
- Allow arbitrary empty maps, empty protocol scopes, or every array in the document.
- Claim that missing examples or elicitations prove runtime behavior is absent.
- Change MCP protocol requirements, embedded JSON Schemas, extension values,
  or arbitrary example payloads.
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
| Info Object | `icons` |
| Each stdio Transport | `args` |

Empty arrays use `[]` and empty named-example maps use `{}`. Omitted Prompt
`arguments` and `arguments: []` both declare no Prompt arguments. Missing
examples or elicitations do not prove that no runtime interaction occurs.
Existing item validation, uniqueness, references, protocol-version availability,
and scope rules continue to apply; an empty field does not bypass availability.
Omitted or empty Info `icons` declare no icons without asserting that the
runtime has none. Omitted or empty stdio `args` declare no command arguments.

### MCP values in examples

Resource-link `icons`, sampling request `tools`, and sampling
`modelPreferences.hints` MAY be empty where the applicable MCP type permits
them. Implementations MUST preserve those values and their property presence.
In particular, a present `tools: []` remains subject to MCP's client capability
requirements and is not equated with omission. MCP defines no explicit
omission-versus-empty equivalence for resource-link icons or sampling hints;
this proposal does not introduce one for carried example values.

### Retained constraints and boundaries

Root `protocolVersions` remains required and non-empty. Every explicit scoped
`protocolVersions` remains non-empty: omission inherits the parent scope, so an
empty array is not interchangeable with omission.

The required `steps` array of a Tool Interaction Example remains non-empty.
Resource and Resource Template example `result.contents` remains non-empty as
required by the example definition. Interaction sampling request `messages`,
sampling message/result `content` array branches, and sampling tool-result
`content` array branches retain their existing constraints. Carried MCP values
follow their applicable protocol types and example rules.

Existing permitted empty arrays, including icon `sizes`, resource
annotation `audience`, completion `values`, roots result `roots`, Prompt result
`messages`, Tool result `content`, sampling `stopSequences`, and arrays in
elicitation schemas, remain governed by their existing definitions. MCP says
that an omitted icon `sizes` means clients should assume any size; this proposal
does not equate omission with `sizes: []`. Protocol-native values, embedded
schemas, extensions, and literal example data are not normalized by this proposal.

Empty ordinary maps outside the listed primitive attributes remain prohibited
where currently required, including `securitySchemes`, `components` and its
namespaces, and extension-capability maps. Root transport, capability, and tag
collections and primitive `clientRequirements` retain their existing rules.
Proposal 0038 defines separate root primitive list semantics.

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

Use a single `icons` array definition for Info, the four primitive types and
carried Resource Links. They share the same item shape and allow zero entries.
The declaration equivalence rules in Section 3.3 do not extend to carried
MCP values. Keep the existing Icon item schema and protocol restrictions.

Remove minimum cardinality constraints from the listed primitive attributes,
including named example maps, Info and resource-link icons, and sampling
request `tools` and `modelPreferences.hints`. Stdio `args` already accepts an
empty array. Keep root fields, protocol scopes, interaction steps, result
content, and unrelated constraints unchanged. Update semantic validation,
rule records, and diagnostics to match the resulting requirements.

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
invalid. Proposal 0038 separately clarifies root primitive-list meaning: a
present non-empty list is complete for its applicable context. This does not
assert that the list covers every primitive the server may expose in other
runtime contexts, and migration preserves the declared entries.
A new version still changes the `mcpdesc` discriminator and canonical
schema identity: a 0.9.0 validator may reject the new version and rejects newly
allowed empty declarations if they are labeled 0.9.0. Compatibility is therefore
not universal, and patch-version suitability requires an explicit release
decision under the project's versioning policy.

Consumers that distinguish property presence, compare raw data, use generated
models, sign or hash documents, or assume non-empty arrays may need updates.
Changing serialization can invalidate signatures even where declaration meanings
are equivalent. Tooling must not silently relabel a document as 0.9.0.

## Migration

Producers targeting 0.9.0 must continue omitting the newly allowed empty
primitive attributes and Info icons. Producers targeting 0.9.1 may emit either
representation. Empty resource-link icons and sampling `tools` or hints are
also rejected by the 0.9.0 schema; converting examples requires an explicit
policy that preserves relevant protocol semantics. No 0.9.1-to-0.9.0 conversion
profile is defined. Review present root primitive lists for completeness as
described by Proposal 0038.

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
- Does the expanded scope receive sufficient review before the release-candidate
  tag, and does it need a revised review period?
- Should any other protocol-native collection receive a separate review?

## Implementation and validation plan

The 0.9.1 draft and release-candidate preparation implement the proposed
behavior for review. Synchronize normative sections and assembled text, the
versioned schema, semantic validation and rule catalog, examples, compatibility
guidance, changelog, and the exact proposal snapshot and provenance listing.
Do not modify frozen versions or interpret implementation as acceptance.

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