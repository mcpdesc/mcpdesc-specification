# Working Proposal: Primitive Collection Attributes

- Status: Draft for discussion
- Author(s): To be determined
- Created: 2026-12-06
- Target version: Next specification version, to be determined
- Related issue: To be created
- Related proposal: [0013](proposals/0013-optional-sections-non-empty-collections.md)
- Companion working proposal: [Primitive List Presence](WORKING-PROPOSAL-primitive-list-presence.md)

This is a working proposal, not an accepted decision or an amendment to the
frozen 0.9.0 release. A proposal number, public issue, review branch, and target
version must be assigned through the normal workflow.

## Summary

For selected collection-valued attributes on a Tool, Resource, Resource
Template, or Prompt, omission and an empty collection have the same meaning:
the declaration contains no entries for that attribute. In particular, an
omitted Prompt `arguments` array and `arguments: []` both declare no Prompt
arguments.

Allow either representation for the selected attributes in a future version.
Do not extend this rule to fields whose empty value has a different meaning,
to embedded schemas or arbitrary payloads, or to root primitive lists. The
companion proposal gives root lists a different interpretation.

## Problem

MCP Description 0.9.0 generally requires ordinary declaration collections to
be non-empty when present. Prompt `arguments: []`, primitive `tags: []`, and
empty named-example maps are therefore invalid, even where an empty value and
omission would describe the same absence of entries. This creates friction
when authors and generators naturally produce empty collections.

Not all empty values are equivalent to omission. In particular, omitted
primitive `security` inherits, while `security: []` clears inherited
requirements. A universal normalization rule would change meaning.

## Goals

- Define field-specific semantics for absent, empty, and non-empty collections
  on each primitive kind.
- Permit both omission and empty values where they mean no attribute entries.
- Specify that omitted Prompt `arguments` and `arguments: []` declare no
  arguments, without claiming a runtime request will succeed or fail.
- Preserve meaningful empty security values and other governing semantics.
- Preserve data in serialization and native MCP projection while allowing
  semantic comparison of equivalent attribute values.

## Non-goals

- Change frozen releases or reinterpret 0.9.0 documents.
- Define root `tools`, `resources`, `resourceTemplates`, or `prompts` list
  completeness or perspective; those are covered by the companion proposal.
- Assert that missing examples or elicitation declarations prove a runtime
  interaction never occurs.
- Rewrite arbitrary example data, extension values, `_meta`, or JSON Schemas.
- Relax field availability, item validation, protocol-version restrictions,
  required fields, references, or security semantics.

## Background and primary references

- [0.9.0 document structure](spec/0.9.0/sections/03-document-structure.md)
  identifies ordinary non-empty collections and meaningful security empties.
- [0.9.0 Prompt Objects](spec/0.9.0/sections/11-prompts.md) specify non-empty
  Prompt arguments and named example maps. A Prompt Example's own `arguments`
  map already treats omission and `{}` as equivalent.
- [0.9.0 Tool Objects](spec/0.9.0/sections/09-tools.md) and
  [Resource Objects](spec/0.9.0/sections/10-resources.md) define the other
  primitive attributes considered here.
- [0.9.0 security](spec/0.9.0/sections/07-security.md#74-omission-clearing-and-anonymous-access)
  distinguishes omission, `[]`, `[{}]`, and empty scope arrays.
- [0.9.0 native projection](spec/0.9.0/sections/04-versioning.md#414-native-mcp-projection)
  preserves absence and copies applicable MCP fields rather than synthesizing
  defaults.

## Proposed normative behavior

### Selected primitive attributes

For the listed optional collections, omission and the corresponding empty
array or map mean that the primitive declaration contains no entries for that
attribute. When non-empty, the attribute contains its declared entries and
continues to satisfy its field-specific rules.

| Primitive | Attribute | Omitted or empty | Non-empty |
| --- | --- | --- | --- |
| Tool, Resource, Resource Template, Prompt | `icons` | No icons declared. | Declared icons; MCP field availability and Icon rules still apply. |
| Tool, Resource, Resource Template, Prompt | `tags` | No tag references declared. | Declared tag references; catalog and uniqueness rules still apply. |
| Tool, Resource, Resource Template, Prompt | `elicitations` | No elicitation declarations. | Declared possible interactions; this is not an unconditional client requirement. |
| Tool, Resource, Resource Template, Prompt | `examples` | No named examples declared. | Named examples are illustrative, not an exhaustive set of runtime behavior. |
| Tool | `interactionExamples` | No interaction examples declared. | Named interaction examples remain illustrative. |
| Resource Template, Prompt | `completionExamples` | No completion examples declared. | Named completion examples remain illustrative. |
| Prompt | `arguments` | No Prompt arguments declared. | Declared Prompt arguments; name, uniqueness, and requiredness rules still apply. |

The empty representation is `[]` for arrays and `{}` for maps. This table
describes the declaration, not a proof of runtime absence. In particular, no
examples or elicitations declared does not prove that no example, invocation,
or runtime elicitation exists. No Prompt arguments declared means the
description declares none; runtime behavior remains subject to drift and the
applicable MCP specification.

Field availability remains independent of cardinality. For example, an empty
MCP-derived `icons` array must not be used in a declaration scoped to an MCP
version where that field is unavailable merely because the array is empty.

### Fields that do not follow the selected rule

| Field | Treatment |
| --- | --- |
| Primitive `security` | Omission inherits; `[]` clears inherited requirements; `[{}]` expresses anonymous access. Preserve all distinctions and empty scheme scope arrays. |
| Primitive `protocolVersions` | Omission inherits the parent scope; an explicit array remains non-empty and must be a subset. Empty does not mean inherited or no versions. |
| Tool `inputSchema`, `outputSchema` and embedded JSON Schemas | Follow JSON Schema and field-specific requirements. A schema object, including `{}` where allowed, is not a generic empty collection and must not be discarded. `inputSchema` remains required. |
| Primitive `clientRequirements` | Currently optional and non-empty when present; no equivalence or cardinality change is proposed here. Its protocol-native nested fields need separate analysis. |
| Primitive `annotations`, `execution`, `_meta` | Follow the applicable MCP type and existing field rules. This proposal does not equate empty objects with omission. |
| Specification extensions, example inputs/results and other opaque values | Preserve exact values and use their owning format's rules. Empty arrays, maps, and `null` can be data. |
| Resource Template `uriTemplate` | Template variables are expressed by the URI template, not a primitive `arguments` array; template and example rules remain unchanged. |

This boundary also applies to nested MCP-native arrays and maps inside icons,
annotations, capabilities, examples, and carried results. The applicable MCP
version or owning specification governs them; the table above does not
automatically relax their rules.

### Preservation and comparison

Producers may omit a selected attribute or emit the corresponding empty value.
Consumers accept both and interpret them equivalently for that attribute's
declared entries. Serialization and ordinary round-tripping preserve the
representation supplied; equivalence does not require silently removing or
inserting fields.

Semantic comparison and merge may treat omission and the selected empty value
as equivalent only for the attributes listed above. They must not apply that
rule to `security`, protocol scopes, schemas, opaque values, or root primitive
lists. A normalization operation that intentionally changes representation
must be explicit and must retain the attribute's semantics.

Native MCP projection continues to follow the applicable protocol version:
when an MCP field such as Prompt `arguments` or `icons` is present and valid,
preserve and validate it; when absent, do not synthesize it. Thus two
semantically equivalent descriptions can project to MCP objects with different
property presence. MCP Description-only fields such as `examples` remain
omitted from native projection. Validate empty protocol-native fields against
the pinned MCP schema for every applicable protocol version before adopting
the proposed relaxation.

## Schema impact

For the next version, remove the minimum item or property constraints only for
the selected primitive attributes in the table. Preserve item shapes, names,
uniqueness, references, field availability, and all excluded constraints. The
schema and semantic validator must agree on each field. Released schemas and
stable pointers remain unchanged.

## Examples

`NEXT` is a placeholder for a future specification version. These are
illustrative, not valid 0.9.0 documents.

### Prompt arguments omitted

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "prompts": [{"name": "summary"}]
}
```

### Prompt arguments present and empty

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "prompts": [{"name": "summary", "arguments": []}]
}
```

Both descriptions declare a Prompt with no arguments. A representation-
preserving serializer keeps the distinction in property presence.

### Empty primitive metadata collections

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "tools": [{
    "name": "search",
    "inputSchema": {"type": "object"},
    "icons": [],
    "tags": [],
    "elicitations": [],
    "examples": {},
    "interactionExamples": {}
  }],
  "resources": [{"uri": "records://summary", "name": "summary", "examples": {}}],
  "resourceTemplates": [{
    "uriTemplate": "records://items/{id}",
    "name": "item",
    "examples": {},
    "completionExamples": {}
  }],
  "prompts": [{"name": "summary", "examples": {}, "completionExamples": {}}]
}
```

Each empty selected attribute has the same declaration meaning as omitting
that attribute; the root primitive lists are non-empty and are governed
separately by the companion proposal.

### Security remains distinct

With a root security requirement, a primitive that omits `security` inherits
it. A primitive with `"security": []` instead clears it. These are not
equivalent and must not be normalized into each other.

## Compatibility and migration

The selected empty values are invalid in 0.9.0 and would become valid in the
next version. Existing 0.9.0 conforming documents remain valid subject to other
changes in that version. Existing producers may continue omitting empty
attributes. Consumers must select semantics and validation by the document's
`mcpdesc` version; do not reinterpret 0.9.0 acceptance rules.

Tooling must distinguish semantic equivalence from byte-for-byte or structural
equality. A version conversion or serializer must not introduce or remove
fields without its operation's explicit rules, especially when native MCP
projection or evidence preservation depends on property presence.

## Security and privacy considerations

Empty documentation collections do not imply that authorization is
unnecessary or that runtime interactions cannot occur. Preserve the existing
security inheritance and clearing distinctions. Consumers should treat
examples, schemas, extension values, and server-provided metadata as untrusted.

## Alternatives considered

- Keep the 0.9.0 non-empty rule and require omission for all selected fields;
  this retains a single representation but rejects natural empty values.
- Allow empties but give them distinct semantics; this adds claims not needed
  for ordinary attribute entries and would require individual definitions.
- Treat every empty collection as equivalent to omission; this is unsafe for
  security, protocol inheritance, schemas, and opaque data.

## Open questions

1. Should every selected attribute in the table accept an empty value, or
   should any retain the 0.9.0 omission-only canonical form?
2. Do all applicable pinned MCP schemas accept empty `arguments` and `icons`
   arrays wherever those fields are available? Resolve any differences before
   adopting the relaxation.
3. Should semantic merge choose a preferred representation for equivalent
   absent and empty values, or preserve source representation where possible?
4. Should `clientRequirements` or any MCP-native nested collection receive
   separate field-specific treatment in a later proposal?
5. How should per-version projection and conversion preserve valid empty MCP
   fields without introducing fields absent from the source?

## Implementation and validation plan

1. Review the field table against each supported MCP protocol version and
   open a public issue before proposing normative implementation.
2. When next-version development is explicitly initialized, update affected
   sections, assembly, schema, examples, fixtures, changelog, migration notes,
   and proposal snapshot list together.
3. Test omitted, empty, and non-empty values for every listed attribute on
   each applicable primitive, including availability and native projection.
4. Test representation-preserving serialization, semantic comparison, merge,
   conversion, and the negative security, protocol-scope, and schema cases.
5. Verify frozen releases remain unchanged and run `npm test`.

## Decision record

No maintainer decision has been made. This proposal explores equivalence for
the listed primitive attributes while keeping field-specific exceptions.