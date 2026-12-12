# Working Proposal: Perspectives and Primitive Contexts

- Status: Draft for evaluation
- Author(s): To be determined
- Created: 2026-12-06
- Target version: Next specification version, to be determined
- Related issues: To be created
- Related proposals: [0013](proposals/0013-optional-sections-non-empty-collections.md), [0003](proposals/0003-security-requirements.md)
- Related working document: [Described Server Surface and Observations](WORKING-PROPOSAL-surface-and-observation.md)

This document records the current discussion for review. It does not change
MCP Description 0.9.0, assign a proposal number, or establish an accepted
design. Examples use exploratory field names and are not valid 0.9.0 documents.

## Summary

Distinguish a server-surface perspective from an observation perspective.
Describe primitive lists as unknown when omitted and explicitly empty when
declared empty. When a list is present and non-empty, it is intended to be
complete for its declared perspective and applicable contexts.

Support contextual Tool variants so that the same tool name can have different
schemas in different plans or observations. Consider inheriting all applicable
contexts when a Tool does not specify them, with explicit context references
restricting applicability. Collection-level information is still needed to
distinguish an empty contextual list from a list that was not established.

This proposal focuses on primitive lists and perspective. Syntax, the coverage
representation, cross-context merge, and several other important details remain
open for arbitration.

## Problem

In 0.9.0, ordinary primitive collections must be non-empty when present and are
not guaranteed to be exhaustive. Omission does not assert runtime absence. A
consumer therefore cannot distinguish an unknown list from a positive
assertion that no tools exist. A server may also expose a different tool list
or a different same-named tool definition under different authorization
contexts. A merge must not flatten those differences into a misleading schema.

A document may describe the intended server surface or report one or more
observations. The meaning of an empty or complete list depends on which of
these is being described and on the relevant protocol version and context.

## Goals

- Reuse the 0.9.0 terms Server Surface and Described Server Surface.
- Distinguish undeclared, explicitly empty, and complete non-empty primitive
  lists for their applicable contexts.
- Describe a server surface or observations without conflating the two.
- Allow same-named Tool variants where their protocol and context applicability
  do not overlap.
- Explore inheritance for common declarations without losing contextual
  differences or the distinction between unknown and empty.
- Preserve meaningful distinctions during projection, merge, and migration.
- Record the remaining design choices before proposing normative changes.

## Non-goals

- Change frozen releases, existing schemas, or 0.9.0 semantics.
- Define runtime authorization policy, gateway enforcement, or a mechanism to
  prove a description correct or complete.
- Establish a complete provenance model, field-level attribution, or document
  lifecycle management in this proposal.
- Apply the primitive-list rules automatically to security, transports,
  capabilities, components, examples, embedded schemas, or other collections.
- Infer that a listed tool was invoked or that a call succeeded.

## Background and primary references

- [0.9.0 terminology](spec/0.9.0/sections/02-terminology.md) defines Server
  Surface, Described Server Surface, and Effective Protocol View.
- [Proposal 0013](proposals/0013-optional-sections-non-empty-collections.md)
  introduced the ordinary non-empty collection rule and partial-description
  semantics, which remain applicable to 0.9.0.
- [0.9.0 Tool variants](spec/0.9.0/sections/09-tools.md#95-protocol-variants-and-security)
  permit the same name only in disjoint protocol scopes.
- [0.9.0 projection and merge](spec/0.9.0/sections/04-versioning.md#412-effective-protocol-views-and-projection)
  currently normalize empty ordinary collections to omission and define
  protocol-view round-tripping.
- [MCP 2026-07-28 Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
  allows the available tool set to vary with request authorization. It does not
  explicitly state a rule requiring same-named definitions to have identical
  schemas across authorization contexts.
- [MCP 2026-07-28 caching and pagination](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching#interaction-with-pagination)
  says paginated results have no cross-page consistency guarantee.
- [Issue 21](https://github.com/mcpdesc/mcpdesc-specification/issues/21),
  [Proposal 0008](https://github.com/mcpdesc/mcpdesc-specification/pull/26),
  and [Proposal 0014](https://github.com/mcpdesc/mcpdesc-specification/pull/37)
  explore related provenance designs; none is adopted by this working document.

## Proposed direction

### Perspective and context

A document's perspective describes what its Described Server Surface asserts:

- **Server surface:** describes the intended server surface for its declared
  protocol versions and contexts. A server can have named plans or other
  contexts; a server without context-specific variants need not declare plans.
- **Observation:** describes one or more identified observations. Each
  observation records its context and observation time; the result does not
  by itself establish the full server surface.

These are alternative interpretations of the document. An author may use
observations and other evidence to construct a server-surface description and
explicitly assert completeness, but merging observations alone does not prove
that every context, tool, or schema was observed.

An observation is an event; a context describes conditions. Multiple
observations can refer to the same context at different times. A plan or
context name is descriptive metadata, not proof of authorization or a complete
access policy. The document must not disclose credentials, tokens, sensitive
identifiers, or live session details through observation metadata.

The discussion favors a `perspective` object containing a `surface` value and
related context information. Its placement, field names, optionality, default,
and the minimum required observation context remain decisions for review. A
document creation time such as `info.createdAt` is distinct from an observation
time. A separate lifecycle proposal may address revisions and authorship.

### Primitive lists and contextual coverage

The intended meaning of a primitive list for a specified context and protocol
version is:

| State | Meaning |
| --- | --- |
| Undeclared | The list was not established; no absence is asserted. |
| Declared empty | The author asserts no primitives of that kind in that context. |
| Declared non-empty | The author asserts the complete list for that context. |

For observations, this records discovery, not invocation or successful use.
An empty result does not assert that other users or contexts have no tools.
Omission can have many causes; consumers cannot infer why a list is unknown.

Completing all pages is necessary for an exhaustive paginated observation but
does not guarantee a consistent snapshot: the server can change while pages
are retrieved. Producers need sufficient evidence before asserting a complete
list; a failed, interrupted, or known-inconsistent listing remains unknown
unless another reliable source establishes it.

The open question is how these states are expressed for each context and
protocol version while keeping primitive definitions at the root. The
examples explore **option 1**: a collection-level `complete` marker on each
observation plus a root Tool array. A marker says the effective Tool list for
that observation is exhaustive; zero applicable Tools means an explicit empty
list. No marker means the list is unknown, not empty. This is a proposed
interpretation for discussion, not an accepted field definition.

In that sketch, root `tools` is an aggregate of contextual declarations. It is
not, by itself, an assertion that every observation's list is known. A complete
marker requires a present root `tools` array, which may be empty; root omission
means no complete tool list is asserted. Thus `tools: []` with one complete
observation and one unknown observation asserts emptiness only for the former.
This differs from the earlier simple single-perspective interpretation and
requires explicit review before it could become normative.

### Applicability and uniqueness

For the option 1 sketch:

- A Tool without an explicit observation list inherits all observations in an
  observation-perspective document. A Tool with a non-empty observation list
  applies only to the named observations.
- A server-surface equivalent could inherit all relevant server contexts, with
  explicit plan references narrowing applicability. The field names and the
  representation of servers without named plans are not settled.
- For a given Tool name, protocol version, and applicable context or
  observation, at most one Tool declaration can apply. A server-wide Tool and
  a same-named plan-specific Tool overlap; whether overrides are ever allowed
  is an open question. The conservative starting point is to reject overlap.
- A Tool referring to an unknown context or observation is invalid. The rules
  for empty applicability lists and for context catalogs that are themselves
  partial need review.

Inheritance is an assertion: it must not claim that a Tool was observed in an
observation whose list was not established. A conservative option is to reject
an inherited or explicit Tool reference to an observation without a complete
tool-list marker. This deliberately does not represent partial list evidence;
whether a future design should support such evidence is an open question.

### Access, discovery, and provenance

An observation of `tools/list` describes what was listed, not which calls were
made or authorized. A Tool security requirement can describe call access but
does not establish exact discovery visibility. A plan or observation reference
is not an authorization grant. Consumers apply their own trust and security
policies, particularly when context is missing or stale.

Observation records can be useful evidence, but they do not prove a complete
server surface. Collection-level attribution matters even when there are zero
Tools; per-Tool references alone cannot attribute an empty list. A future
provenance design must also distinguish listing evidence from separately
observed invocation examples and must not expose sensitive session details.

## Schema impact

A future schema would permit empty primitive lists where their semantics are
approved, and would define the selected perspective, context, observation, and
applicability shapes. Semantic validation would need to check references,
overlaps, contextual coverage, protocol applicability, and conflicts. The
sketches below do not settle the schema design. Released schemas remain
unchanged.

## Examples

All examples are exploratory, including `NEXT`, `perspective`, `plans`,
`observations`, and `tools: complete`. They illustrate option 1 rather than
declaring an accepted format. A `complete` marker asserts a sufficiently
consistent, completed list for the specified protocol version; it is not proof
that the observation is trustworthy.

### Server surface: contextual Tool variants

The author asserts that these are the complete Tool declarations for the two
named plans and protocol version. Their plan contexts are assumed disjoint in
this example; actual context matching and coverage require specification.

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "perspective": {
    "surface": "server",
    "plans": {"basic": {}, "premium": {}}
  },
  "tools": [
    {
      "name": "search",
      "plans": ["basic"],
      "inputSchema": {
        "type": "object",
        "properties": {"query": {"type": "string"}},
        "required": ["query"],
        "additionalProperties": false
      }
    },
    {
      "name": "search",
      "plans": ["premium"],
      "inputSchema": {
        "type": "object",
        "properties": {
          "query": {"type": "string"},
          "includeArchived": {"type": "boolean"}
        },
        "required": ["query"],
        "additionalProperties": false
      }
    }
  ]
}
```

These declarations overlap in protocol version but not in the stated plan
contexts. They cannot both appear in a conforming 0.9.0 document, which does
not support plan-scoped variants.

### Observations: inherited and restricted Tools

Both lists were established. `health` inherits both observations; `search`
applies only to `premium-1`. The list marker and the applicability rule make
the basic list `[health]` and the premium list `[health, search]`.

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "perspective": {
    "surface": "observation",
    "observations": {
      "basic-1": {
        "context": "basic",
        "observedAt": "2026-12-06T10:00:00Z",
        "tools": "complete"
      },
      "premium-1": {
        "context": "premium",
        "observedAt": "2026-12-06T11:00:00Z",
        "tools": "complete"
      }
    }
  },
  "tools": [
    {"name": "health", "inputSchema": {"type": "object"}},
    {
      "name": "search",
      "observations": ["premium-1"],
      "inputSchema": {"type": "object"}
    }
  ]
}
```

### Observations: empty and unknown lists

The guest listing was established and was empty. The later premium listing was
not established. The empty root array does not assert that the premium list
was empty.

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "perspective": {
    "surface": "observation",
    "observations": {
      "guest-1": {
        "context": "guest",
        "observedAt": "2026-12-06T10:00:00Z",
        "tools": "complete"
      },
      "premium-2": {
        "context": "premium",
        "observedAt": "2026-12-06T12:00:00Z"
      }
    }
  },
  "tools": []
}
```

If the root `tools` property were omitted, the sketch would not permit the
`guest-1` complete marker: the author would not have declared a complete Tool
list. If a Tool without `observations` were added, it would inherit both
observations and conflict with the unknown premium list under the conservative
rule above. The Tool would need explicit, valid applicability instead.

### Repeated observations of one context

Two observations of `premium` can record different times and results. Neither
observation ID is itself a plan or an MCP session ID. If the results disagree,
keep them distinct or report a conflict; do not silently union them into one
observation. Changing the resulting document to a server-surface perspective
requires a separate author assertion and reconciliation of any differing
same-named Tool schemas.

## Compatibility and migration

Allowing empty primitive arrays and introducing context-aware uniqueness require
a future specification version. Existing 0.9.0 documents retain their
original meaning. A non-empty 0.9.0 list may be partial; conversion must not
silently promote it to a complete list. Omitted 0.9.0 collections must not be
converted to explicit emptiness without additional evidence.

0.9.0 projection omits a collection when its last entry is removed; the new
model must preserve known emptiness. Existing merge treats omission as no
entries and allows same-named variants only across disjoint protocol scopes.
Contextual knowledge adds another dimension and needs explicit round-trip and
conflict rules. A one-version or one-context projection must not turn unknown
into empty or vice versa.

## Security and privacy considerations

An author assertion is not evidence that a running server conforms. Gateways
choose their own policies for unknown, stale, or contradictory descriptions.
Do not treat a plan label, observation ID, or tool-list membership as proof of
authentication, authorization, or permission to invoke a tool. Observation
descriptions must not expose credentials, sensitive identities, or live session
identifiers. Metadata and tool schemas are untrusted input.

## Alternatives considered

1. **Context-level completeness markers with root Tool declarations:** keeps
   shared declarations and inherited applicability compact, but introduces
   cross-object validation and changes the interpretation of the root array.
2. **Separate lists within every context:** omission, `[]`, and non-empty
   lists are local and easy to understand, but shared definitions need
   duplication or a separately designed reference mechanism.
3. **One document per context or observation:** keeps each assertion simple,
   but does not by itself provide a combined portable description.
4. **Keep 0.9.0 behavior:** avoids new compatibility requirements, but leaves
   explicit empty and exhaustive lists unavailable in core.

## Open questions

1. Should `perspective` be optional and default to `server`, or should the
   author explicitly select a surface? Where should it appear? How should a
   consumer handle absent or unrecognized context?
2. Is the option 1 completeness marker acceptable, including an empty root
   list with both known-empty and unknown observations? Should a Tool ever
   reference an observation with an incomplete list?
3. What is the corresponding collection-level representation for named plans
   and for a server without named plans? Can the author declare some plans
   complete while others remain unknown?
4. How are context overlap, the server-wide context, inheritance, and
   per-version uniqueness determined? Are overrides ever allowed? What happens
   if context overlap cannot be determined from labels alone?
5. How should complete, empty, and unknown lists vary across protocol versions
   in one document? What should contextual and protocol projections preserve?
6. Must an observation identify protocol version, time, deployment, and
   authorization conditions in standardized fields? How much redaction is
   permitted while keeping the result interpretable?
7. Should resource, resource-template, and prompt lists adopt the same rules?
   Which field-specific differences and MCP pagination rules apply?
8. How should merge retain multiple observations, separate listing and
   invocation evidence, and handle contradictory same-name schemas? What
   evidence and author action are needed to assert a complete server surface?
9. How should this work with the competing provenance approaches in issue 21?
   Is collection-level provenance in core necessary, and what should remain in
   an extension or a separate proposal?
10. Should document creation time, revision identity, and authorship be
    addressed by a separate lifecycle proposal? Define creation, revision,
    and observation times independently.

## Implementation and validation plan

1. Resolve the open questions in a public issue and a review-stage proposal;
   do not infer acceptance from this working document.
2. When development of the next version is explicitly initialized, update
   affected normative sections, assembly, schema, examples, fixtures,
   changelog, migration guidance, and proposal snapshot list together.
3. Test omitted, empty, and non-empty lists, inherited and explicit references,
   unknown and empty contexts, per-version distinctions, overlap and unknown
   IDs, schema variants, and incomplete or inconsistent paginated observations.
4. Test projection, merge, serialization, conversion, and applicable
   preservation and conflict rules, including multiple observation times.
5. Confirm frozen 0.9.0 semantics and meaningful security empties remain
   unchanged. Run the required repository validation suite.

## Decision record

The working direction is a document perspective, contextual primitive
applicability, and uniqueness per name, protocol version, and applicable
context. Inheritance and collection-level completeness markers are candidates
for review; no final schema, representation, or maintainer decision is recorded.