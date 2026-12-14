# Working Proposal: Described Server Surface and Observations

- Status: Draft for discussion
- Author(s): To be determined
- Created: 2026-12-05
- Target version: Next specification version, to be determined
- Related issues: To be created
- Related proposals: [0013](proposals/0013-optional-sections-non-empty-collections.md), [0003](proposals/0003-security-requirements.md)

This working document is not an accepted proposal or a change to MCP Description
0.9.0. Its proposal number, issue, branch, and target version remain to be
assigned through the project workflow.

## Summary

Distinguish an undeclared collection from an explicitly empty collection, and
interpret a present primitive collection in the document's description
perspective. The perspectives considered here are the server surface and an
observed surface. For tools, omission makes no assertion about the tool list;
an empty array asserts that the list is empty; and a non-empty array describes
the complete list within the perspective. An observed list records discovery,
not whether the tools were invoked.

This proposal starts with tools and identifies the work needed to apply the
same analysis to other fields. It does not assume that every field has the same
semantics or that the illustrative field names have already been selected.

## Problem

In 0.9.0, an omitted `tools` array makes no declaration about tools, a present
empty array is invalid, and a non-empty array is not guaranteed to be
exhaustive. These rules cannot distinguish a section that was not investigated
from an assertion that the inventory is empty. They also do not let a consumer
reliably interpret a non-empty list as complete.

The distinction matters for documentation, runtime drift detection, and
security decisions. A gateway may need to distinguish an unknown inventory
from an explicitly empty one and from a complete inventory that does not
include a tool observed at runtime. The specification should describe the
assertions; gateway enforcement remains a separate policy decision.

## Goals

- Preserve omission as no assertion, not an assertion of runtime absence.
- Permit an explicit empty tool inventory and distinguish it from omission.
- Make a present tool list exhaustive within the description's perspective.
- Support server-surface descriptions and user-scoped runtime observations,
  without implying that observed tools were called.
- Make the description perspective and relevant observation context portable
  in the document itself.
- Explain how protocol versions, authorization, discovery, incomplete
  observations, and drift affect interpretation.
- Identify decisions and compatibility work for other fields, projection,
  merge, schemas, and tooling.

## Non-goals

- Change the frozen 0.9.0 specification or reinterpret existing 0.9.0 documents.
- Define a gateway's allow or deny policy, enforce server authorization, or
  claim that a document proves runtime behavior.
- Require a tool invocation or record invocation history to describe a
  `tools/list` observation.
- Treat every empty collection as meaningful without field-specific analysis.
- Finalize the syntax of perspective, observation context, or provenance
  metadata before review.

## Background and primary references

- [Proposal 0013](proposals/0013-optional-sections-non-empty-collections.md)
  selected omission and non-empty ordinary collections for 0.8.0.
- [0.9.0 document structure](spec/0.9.0/sections/03-document-structure.md)
  retains that rule, with field-specific exceptions.
- [0.9.0 terminology](spec/0.9.0/sections/02-terminology.md) defines Server
  Surface, Described Server Surface, and Effective Protocol View.
- [0.9.0 security](spec/0.9.0/sections/07-security.md) describes access
  requirements, not identities, roles, or exact discovery visibility.
- [0.9.0 FAQ](spec/0.9.0/guides/faq.md) allows observations and discusses
  their context and the limits of completeness.
- [0.9.0 protocol views and merge](spec/0.9.0/sections/04-versioning.md)
  define projection and merge behavior that would need reconsideration.
- [0.9.0 specification extensions](spec/0.9.0/sections/14-specification-extensions.md)
  permit additional metadata but do not override core semantics.
- [Issue 21](https://github.com/mcpdesc/mcpdesc-specification/issues/21),
  [Proposal 0008](https://github.com/mcpdesc/mcpdesc-specification/pull/26),
  and [Proposal 0014](https://github.com/mcpdesc/mcpdesc-specification/pull/37)
  discuss provenance and its core-versus-extension alternatives.

## Proposed normative behavior

### Terminology and perspective

Reuse **Server Surface** and **Described Server Surface** as defined in 0.9.0.
A Server Surface includes durable, externally relevant characteristics and
behavior, not only primitive lists. A Described Server Surface is what an MCP
Description represents; the document is an assertion and can differ from a
running server.

A **description perspective** identifies what the Described Server Surface
represents. This working proposal uses two perspectives:

- **Server surface:** the author describes the server surface across the
  identified deployment and its intended authorization contexts. Each present
  tool list is asserted complete for the declared protocol versions; omitted fields remain
  undescribed. A complete list does not make the entire document complete.
- **Observed surface:** the author describes a surface seen in an identified
  observation context. A present tool list records the completed discovery
  result for that context. It does not assert a full server surface.

**Observation context** records the conditions under which an observation
applies. **Provenance** records where supporting assertions or observations
came from. Neither a perspective nor provenance alone establishes trust. An
observed surface can contribute evidence to a server-surface description;
perspective is not the same as the method used to create the document.

### Tool declarations

For a future specification version, within a description's perspective and
applicable context:

| `tools` | Assertion |
| --- | --- |
| Omitted | No assertion about the tool list. It is not evidence that the list is empty. |
| `[]` | The tool list is explicitly empty. |
| Non-empty array | The array is the complete tool list within the perspective and context, subject to each declaration's protocol scope. |

Omission can result from lack of knowledge, an incomplete investigation, or an
author choosing not to describe the inventory yet. Consumers cannot infer which
reason applies. An author who knows only a partial inventory must omit `tools`
under this model rather than present that subset as complete.

The same values have different referents according to the description's
perspective:

- **Full server surface:** the inventory covers the intended server surface,
  including tools available only in particular authorization contexts. An
  empty array asserts that no tools exist within that surface.
- **Observed surface:** the list records the complete result of
  an observation for its specified protocol version, authorization context,
  server state, and observation time. An empty array says that the completed
  observation found no tools in that context, not that no other user can see or
  use tools.

For either use, root `protocolVersions` identifies the protocol versions
described. A root `tools: []` asserts an empty inventory for every declared
version within the description's perspective and context. An observation should not claim a
version that was not observed unless another reliable source supports that
claim. How to represent different levels of knowledge per version in one
document remains an open question.

An observation of `tools/list` is complete only when the relevant listing has
completed, including all pages. A failed, interrupted, or incomplete listing
does not justify an empty or exhaustive array; the producer omits `tools`
unless another reliable source establishes the complete inventory. A list
observation alone makes no assertion that a tool was called, that a call would
succeed, or that its authorization requirements are known.

### Access, discovery, and drift

An access requirement and visibility in `tools/list` are different questions.
For example, a server might show an administrative tool to everyone but require
an administrative scope to call it, or it might hide that tool from users who
lack the scope. Both behaviors are consistent with a tool access requirement;
the requirement alone does not choose between them. The 0.9.0 `security` field
can describe schemes and scopes required for access, but does not define
discovery filtering or express an exact user or role policy. Whether a future
extension should model discovery visibility separately is an open decision.

A description is an author's assertion, not proof about a live server. Compare
runtime behavior with the assertion only in the appropriate protocol and
description perspective and context. A full-surface list is not necessarily the list every
user sees: a restricted user's list can be a subset without drift. A scoped
observation is evidence of what was listed in that context at that time, not
of what every user can discover. An unexpected tool can indicate drift against
an applicable complete inventory; a gateway decides under its own policy
whether to allow traffic. A missing tool can have different explanations,
including authorization filtering or changed server state, and requires
context before being classified as drift.

### Portable perspective and observation context

The document should carry its perspective so that it remains interpretable
when transferred. The examples below explore a required root
`descriptionPerspective` object with a `kind` of `server-surface` or
`observed`. These names and shapes are design sketches, not accepted syntax.
Both kinds identify the deployment being described. For `observed`, an
`observation` object also identifies the observed protocol version,
authorization context, and observation occasion. Its context label is
an author-defined, non-secret description, not a credential or proof of a
particular user or set of permissions. A timestamp identifies when the listing
was observed or attempted, not a guarantee of continued validity.

For a simple observed document, the sketch requires one declared protocol
version matching `observation.protocolVersion`; per-version or mixed-source
observations require additional design. The author must identify the deployment
and relevant server state sufficiently to determine applicability; the examples'
deployment and authorization labels are simplified and do not by themselves
provide all such details. Whether to standardize dedicated fields or use a
redacted description remains open.
Unknown, missing, or unrecognized context must not be silently treated as a
server-wide assertion. A context label alone cannot prove that two contexts are
equivalent or that any individual can reproduce the observation.

Extensions can carry additional documented context, but unknown extensions are
ignored under 0.9.0 and cannot change its core semantics or make `tools: []`
valid. No invocation-tracking extension is needed to represent a listing
observation: the tool list says what was listed, not what was called.

### Other fields: initial analysis

The following is a review agenda, not an accepted decision to change every
field. The 0.9.0 cardinalities and existing field meanings remain in force
until a future version explicitly changes them. The tool decision does not
automatically apply to unrelated data structures.

| Field | Absent | Present empty | Present non-empty and questions for review |
| --- | --- | --- | --- |
| `resources` | No resource list asserted. | Candidate: assert no resources in the relevant perspective. | Candidate: complete resource list, based on `resources/list` for an observation; resource contents or reads are not implied. Account for dynamic resources and pagination. |
| `resourceTemplates` | No template list asserted. | Candidate: assert no templates in the relevant perspective. | Candidate: complete template list, based on `resources/templates/list`; it does not assert there are no concrete resources. |
| `prompts` | No prompt list asserted. | Candidate: assert no prompts in the relevant perspective. | Candidate: complete prompt list, based on `prompts/list`; retrieval or invocation is not implied. |
| `transports` | No connection mechanism declared. | Currently invalid; whether no transports is a useful or consistent assertion requires review. | Declares connections; an observed connection does not establish all transports. Review privacy, deployment identity, and existing protocol-coverage requirements before any completeness rule. |
| `capabilities` | No capability declaration made. | Currently invalid; empty array versus an empty capability object needs protocol-specific analysis. | These are protocol-scoped capability objects, not a simple discovery list. Review initialization, context, and MCP-defined inner-field semantics. |
| `securitySchemes` | No reusable security schemes declared. | Currently invalid; an empty registry would concern the document's definitions, not prove runtime authentication is absent. | Named schemes can be reused by requirements; analyze references and runtime comparison before deciding whether emptiness adds value. |
| `security` | At root, no mcpdesc-declared requirement; nested, inherit. | `[]` clears inherited mcpdesc requirements; `[{}]` expresses anonymous access. | Non-empty arrays express alternatives and their own semantics. Preserve these meanings and empty scope arrays. |
| Root `tags` | No tag catalog; primitive tags remain unconstrained strings. | Currently invalid; a present empty catalog would affect tag-reference validation. | Catalog is document metadata, not a runtime tool list; its presence constrains references and its order matters. |
| `components` and namespaces | No reusable definitions in the omitted container or namespace. | Currently invalid; an empty container would not assert anything about server behavior. | Reusable definitions and local references are document machinery; review pruning and reference validity separately. |
| Named examples and completion examples | No examples declared; not evidence that an invocation or response cannot occur. | Currently invalid; potential document-level meaning requires review. | Examples are illustrative evidence, not automatically exhaustive behavior or proof that a primitive was invoked. Preserve independent example provenance. |
| Primitive tags, icons, arguments, elicitations, and capability extensions | Follow each owning field's semantics; absence does not have one universal meaning. | Current MCP Description-defined ordinary collections are generally non-empty when present; applicable protocol-native types can differ. | Analyze each field and its owning MCP version independently; do not infer exhaustive runtime semantics solely from a non-empty value. |
| `mcpdesc`, `info`, `protocolVersions` | Required at the root in 0.9.0. | Empty `protocolVersions` is invalid. | `protocolVersions` describes protocol coverage, not necessarily every version the server supports; any change to that meaning needs a separate decision. |
| `instructions`, `$schema`, `_meta`, extension and embedded JSON Schema values | Apply each property's existing definition. | Empty strings, objects, arrays, and `null` depend on the governing field and data model. | They are not interchangeable with primitive declaration lists; embedded schemas and opaque values follow their own specifications. |

For all primitive-list candidates, an observation is limited to a completed
listing for the recorded context. A resource, template, or prompt present in a
listing does not establish that it was read, expanded, or retrieved.

### Provenance and merge

The working direction is to carry relevant source information in the document,
with observation records and attribution at the appropriate level. A record
of a completed list can support a present collection, including `[]`; it cannot
be represented solely as references on individual primitives. Per-primitive
and per-example attribution remain useful for different evidence, such as a
listing versus a later call. A provenance record is a descriptive claim, not
proof of source authenticity, completeness, or current behavior.

For example, one observation could establish `tools: []` for a restricted
context, while another lists `delete_record` for an administrator. Neither
observation contradicts the other, and their union does not prove a complete
server surface. Their context and collection-level evidence must not be lost
if combined. A representation that cannot retain both assertions must report
that it cannot merge them faithfully, rather than silently choose or flatten
them. Similarly, a curated full-server description and a user observation
should not be collapsed into a single observation or a full-surface claim just
because they mention the same server.

For the same comparable perspective, deployment, authorization context,
protocol version, and observation conditions, two complete lists that disagree
cannot simply be unioned as if they were one observation. They may reflect
different times or server states; preserve them as separate observations or
report a conflict. With compatible evidence, an unknown list and a complete
list may be combined only if the resulting assertion and its attribution are
preserved. The exact merge algebra and representation remain review decisions.

Proposal 0008's document-level records and primitive references are useful
starting points, but it does not model authorization contexts or collection
completeness. Proposal 0014 explores a project-defined extension and independent
example attribution. A consumer's trust or enforcement policy remains external:
the producer's complete-list assertion is not evidence that the assertion is
correct. Review whether portable perspective and collection-level attribution
belong in core, and how they relate to either provenance approach.

## Schema impact

The future version's schema would allow `tools: []` while keeping the property
optional and retaining the existing Tool Object validation for non-empty
arrays. A future schema would also define the selected perspective and context
properties, while semantic rules and tooling would enforce their relationship
to protocol coverage. A
separate field-by-field decision is needed before changing other collection
cardinalities or finalizing context metadata. Released schemas remain unchanged.

## Examples

These are illustrative future-version documents, not valid 0.9.0 examples.
`NEXT` is a placeholder for the future `mcpdesc` version, not a version value
accepted by an existing schema. `descriptionPerspective` and its values are
illustrative proposed syntax, not existing 0.9.0 fields or a final design.

### Full server surface: not described

The author has not completed the tool inventory. No runtime conclusion follows.

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2025-11-25", "2026-07-28"],
  "descriptionPerspective": {"kind": "server-surface", "deployment": "production"}
}
```

### Full server surface: explicitly empty

The author asserts that the server exposes no tools to any authorization
context within the described surface, for either protocol version.

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2025-11-25", "2026-07-28"],
  "descriptionPerspective": {"kind": "server-surface", "deployment": "production"},
  "tools": []
}
```

### Full server surface: complete inventory with access requirements

The author asserts that `read_records` and `delete_record` are the complete
tool inventory for both declared protocol versions. The latter requires an
OAuth scope to access it. The security declaration does not say whether an
unqualified user sees `delete_record` in `tools/list`.

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2025-11-25", "2026-07-28"],
  "descriptionPerspective": {"kind": "server-surface", "deployment": "production"},
  "securitySchemes": {
    "oauth": {
      "type": "oauth2",
      "flows": {
        "clientCredentials": {
          "tokenUrl": "https://example.com/token",
          "scopes": {"records:delete": "Delete records"}
        }
      }
    }
  },
  "tools": [
    {"name": "read_records", "inputSchema": {"type": "object"}},
    {
      "name": "delete_record",
      "inputSchema": {"type": "object"},
      "security": [{"oauth": ["records:delete"]}]
    }
  ]
}
```

### User-scoped observation: not investigated

The observer has not completed `tools/list` for this user's context. This
includes a failed or incomplete paginated listing. The omission does not say
that the user sees no tools.

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "descriptionPerspective": {
    "kind": "observed",
    "deployment": "production",
    "observation": {
      "protocolVersion": "2026-07-28",
      "authorizationContext": "restricted test account",
      "observedAt": "2026-12-05T10:00:00Z"
    }
  }
}
```

### User-scoped observation: completed and empty

The completed listing returned no tools for the observed user and protocol
version. Other authorization contexts may see tools.

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "descriptionPerspective": {
    "kind": "observed",
    "deployment": "production",
    "observation": {
      "protocolVersion": "2026-07-28",
      "authorizationContext": "restricted test account",
      "observedAt": "2026-12-05T10:00:00Z"
    }
  },
  "tools": []
}
```

### User-scoped observation: completed and non-empty

The completed listing returned exactly `read_records` for the observed user.
The document does not say whether the observer invoked it or whether a call
would succeed; it does not rule out additional tools in other contexts.

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "descriptionPerspective": {
    "kind": "observed",
    "deployment": "production",
    "observation": {
      "protocolVersion": "2026-07-28",
      "authorizationContext": "restricted test account",
      "observedAt": "2026-12-05T10:00:00Z"
    }
  },
  "tools": [
    {"name": "read_records", "inputSchema": {"type": "object"}}
  ]
}
```

## Compatibility

Allowing `tools: []` requires a new specification version: 0.9.0 validators
reject it. More importantly, making a present non-empty list exhaustive changes
the meaning of documents that previously allowed partial inventories. It is a
semantic tightening even when their JSON shape remains valid. A version bump
alone does not establish that an old list is complete.

Current projection omits a collection when its last entry is removed; under
the proposed model this could turn an asserted empty inventory into an unknown
one. Merge currently treats omission as contributing no entries; it must not
conflate unknown, empty, and complete inventories. Protocol-scoped tool entries
also may not express unknown for one version and empty for another in one
aggregate document. The representation and round-trip rules need explicit
design and tests before implementation.

## Migration

Authors must establish both perspective and completeness before converting an
existing non-empty list into an exhaustive assertion. If completeness is not
known, omit the inventory or retain the older document version. Do not convert
an omitted 0.9.0 collection to `[]`: omission did not assert emptiness. Do not
automatically convert a partial non-empty list into a complete one.

Consumers and generators need version-aware interpretation and must not apply
the future empty-array or exhaustiveness semantics to 0.9.0 documents. Context
metadata must not contain credentials or sensitive user
identifiers.

## Security and privacy considerations

An omitted inventory is unknown, not an allowlist and not an empty denylist.
An explicitly empty or complete inventory can inform a gateway's drift and
traffic policy, but cannot prove authorization or guarantee runtime behavior.
The gateway must decide how to handle unknown context, stale documents, and
unexpected tools. Protect observation context and avoid publishing tokens,
identity details, or sensitive runtime traces.

## Alternatives considered

- **Keep the 0.9.0 rules:** preserves compatibility but cannot express a
  distinct empty inventory or a complete list through `tools` alone.
- **Allow partial non-empty inventories:** preserves that use case but leaves
  an unlisted tool ambiguous unless a separate completeness assertion exists.
- **Use an extension or external profile only:** may help cooperating parties
  today, but cannot make `tools: []` valid under 0.9.0 or redefine core rules.
- **Supply perspective only externally:** simplifies the document but loses
  interpretation context when the document moves. The working direction is to
  carry perspective and observation context in the document itself.

## Open questions

1. What exact core fields, required context, and validation rules represent the
  perspective and relevant deployment and observation conditions? How should
  unsupported or incomplete context be handled?
2. How are protocol versions with empty, non-empty, and unknown inventories
   represented together without losing distinctions during projection or merge?
3. Should discovery visibility or list-versus-call authorization be modeled
   explicitly, and if so how without claiming a complete runtime policy?
4. Which field-by-field candidates above should be adopted? In particular,
  should resource, template, and prompt lists adopt the tool rules? Retain the
  distinct security empty values unless explicitly changed.
5. How should mixed design and observed sources, changing server state, and
   inventories assembled from multiple observations be scoped and compared?
6. What core or extension provenance representation supports collection-level
  evidence, primitive and example attribution, and collision-safe merge
  without exposing user identifiers or implying invocation?

## Implementation and validation plan

1. Resolve the perspective representation, per-version knowledge, field-by-field
  semantics, and provenance design in a public issue and proposal review.
2. When development of a future version is explicitly initialized, update its
   normative sections, assembled document, schema, examples, fixtures,
   changelog, migration guidance, and proposal snapshot list together.
3. Test omitted, empty, and complete non-empty lists in both perspectives;
   incomplete and paginated observations; authorization-filtered listings;
   protocol coverage; and drift comparisons.
4. Test projection, merge, serialization, and version conversion for
   preservation of unknown versus empty and for explicit conflicts when an
   input cannot be represented faithfully.
5. Verify security empty-value exceptions and existing 0.9.0 behavior remain
   unchanged. Run the repository's required validation suite.

## Decision record

The working direction records the intended tool semantics and portable
perspective. Field names, context requirements, provenance, merge, and the
treatment of other fields require review and maintainer approval.