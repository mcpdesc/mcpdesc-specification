# Proposal 0038: Primitive List Presence

- Status: Implemented
- Author(s): @ObjectIsAdvantag
- Created: 2026-12-06
- Review period: 2026-12-06 through 2027-01-05
- Target version: Next specification version, to be determined
- Related issue: https://github.com/mcpdesc/mcpdesc-specification/issues/126
- Review PR: https://github.com/mcpdesc/mcpdesc-specification/pull/127
- Related proposals: 0013; [Proposal 0037](https://github.com/mcpdesc/mcpdesc-specification/pull/125)
- AI assistance disclosure: GitHub Copilot assisted with protocol research,
  proposal analysis, drafting, and review preparation. OpenAI Codex assisted with the draft
  revision to native list projection and its tests. The human contributor
  remains responsible for review and decisions.

## Summary

For root `tools`, `resources`, `resourceTemplates`, and `prompts`, distinguish
an omitted list from an explicitly empty one. Omission makes no assertion
about the list; `[]` asserts an empty list; a non-empty list asserts the
complete list within the applicable MCP protocol versions and context.

External context determines whether the assertion describes a server surface
or a particular runtime observation. This proposal adds no document field or
default for that distinction. Per-plan variants and multiple-observation merge
are separate work.

This proposal is for public review, not an implemented change or a decision on
the next release version. Frozen specification releases remain unchanged.

## Problem

MCP Description 0.9.0 permits root primitive lists to be omitted but rejects
empty arrays. Omission makes no declaration rather than proving runtime
absence. It does not explicitly define whether a present list is complete for
the context represented by the document. A described server surface can itself
be narrower than everything a server implements or exposes at runtime.
Consumers cannot distinguish an undeclared list from an explicit empty
assertion, and the completeness scope of a present list is unstated.

Authors can describe a server surface or record discovery in a particular
authorization context. The same list assertion has different implications in
each case. A consumer needs that interpretation context, especially when
comparing a description with runtime behavior.

## Goals

- Distinguish unknown, explicitly empty, and complete non-empty root primitive
  lists for all four primitive kinds.
- Explain both server-surface and observation interpretations without conflating
  discovery with invocation, retrieval, reading, or authorization.
- Preserve list assertions in Effective Protocol Views and avoid silently
  changing them in merge, serialization, or version conversion.
- Keep empty attributes inside primitive declarations separate from root lists.

## Non-goals

- Change 0.9.0 or any frozen release.
- Add a perspective, observation, provenance, or document lifecycle field.
- Define plan-scoped variants, multiple observations in one document, or a
  comprehensive observation comparison and merge model.
- Define gateway enforcement, prove completeness, or describe all runtime
  authorization and discovery policies.
- Change security, transport, capability, tag-catalog, or component semantics.
- Treat lists or maps inside primitive declarations as root primitive lists.

## Background and primary references

- [Issue #126](https://github.com/mcpdesc/mcpdesc-specification/issues/126)
  records the problem and intended split from primitive attributes.
- [Proposal 0013](0013-optional-sections-non-empty-collections.md) and
  [0.9.0 document structure](../spec/0.9.0/sections/03-document-structure.md)
  establish the current non-empty collection and omission rules.
- [0.9.0 terminology](../spec/0.9.0/sections/02-terminology.md) defines Server
  Surface, Described Server Surface, and Effective Protocol View.
- [0.9.0 protocol views and merge](../spec/0.9.0/sections/04-versioning.md)
  define projection and merge behavior that needs revision for empty lists.
- [Proposal 0037, PR #125](https://github.com/mcpdesc/mcpdesc-specification/pull/125)
  separately addresses selected empty attributes within primitive declarations.
- [MCP 2026-07-28 Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
  and [Resources](https://modelcontextprotocol.io/specification/2026-07-28/server/resources)
  describe authorization-dependent discovery and resource templates.
- [MCP 2025-11-25 pagination](https://modelcontextprotocol.io/specification/2025-11-25/server/utilities/pagination)
  and [MCP 2026-07-28 pagination](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination)
  cover the four discovery operations. [2026-07-28 caching](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching#interaction-with-pagination)
  explains the lack of a cross-page consistency guarantee.

## Proposed normative behavior

### Root lists

For each of `tools`, `resources`, `resourceTemplates`, and `prompts`:

| Value | Meaning within the applicable external context |
| --- | --- |
| Omitted | No assertion about that primitive list; omission does not assert emptiness. |
| `[]` | The list is asserted empty. |
| Non-empty | The listed declarations are asserted complete for the applicable context and protocol versions. |

Each field is independent. A complete `tools` list does not imply a complete
`resources` list or a complete document. An author who knows only a partial
list omits that field rather than presenting it as complete. Non-empty entries
continue to follow the applicable identity and protocol-scope rules.

### Server surface and observation

- **Server surface:** a present list is the author's complete assertion about
  that kind of primitive across the intended server surface. An empty list
  asserts none within that surface for every declared MCP protocol version.
- **Observation:** a present list is the author's complete assertion about a
  completed discovery result in one observation context. An empty list says
  none were observed there; it does not assert absence in other contexts.

These are author assertions, not proof that the server currently agrees. A
restricted user's list can be a subset of a server-surface list without drift.
Discovery does not establish that a Tool was called, a Resource was read, or a
Prompt was retrieved, nor does it guarantee that such an action is authorized.

For `resources`, a server-surface description covers static Resource
declarations represented by that field; an observation covers entries in the
corresponding `resources/list` result at the observed time and context. Neither
interpretation requires enumerating every concrete URI produced by a Resource
Template. Templates are declared separately in `resourceTemplates`. An empty
`resources` list does not assert that no template-derived or otherwise unlisted
resource can be read; an empty `resourceTemplates` list does not assert that
there are no static resources. An observation does not guarantee future results.

An observed list must be based on a completed listing, including all pages,
with enough evidence to assert a consistent result. Completing all pages is
not itself a consistency guarantee: the server can change during pagination.
If the listing failed, was incomplete, or is known to be inconsistent, omit
the field unless another reliable source establishes it. Follow the pagination
rules of the applicable MCP version. MCP 2026-07-28 explicitly treats an
empty-string `nextCursor` as a valid cursor, not an end-of-list signal; an
empty page alone does not establish completion. A completed page result does
not imply that the entire paginated list is complete.

### External interpretation context

This proposal adds no surface or perspective field and defines no default
interpretation. Producer and consumer use external context to determine whether
the document describes the server surface or an observation and, for an
observation, its relevant authorization context and time. The same document can
have different implications under those interpretations. A consumer without
context must not assume a server-wide assertion. External context can be lost
when a document is shared, so consumers making security decisions must account
for that uncertainty. Observation metadata, provenance, and lifecycle fields
are outside this proposal.

### Protocol views and merge

Root `protocolVersions` remains non-empty. A root empty list asserts emptiness
for each declared protocol version in the applicable context. A non-empty list
can contain declarations with narrower protocol scopes; a version for which no
entry applies has an asserted empty list. A document cannot express unknown for
one version and complete for another using that root field alone; use separate
documents or a separately designed representation.

An Effective Protocol View MUST preserve the three states. If a present
non-empty list has no entry in the projected version, the projected list MUST
be `[]`, not omitted. Merge MUST preserve each input's per-version assertions
and MUST report a conflict when it cannot represent them faithfully. Merging
observations from different authorization contexts or times MUST NOT silently
promote them to a complete server surface. Detailed comparison and merge of
separate observations are deferred to a separate proposal.

### Native MCP projection

Native list projection transforms the applicable declarations in the document.
It does not reconstruct the server's discovery response. After source and
protocol checks succeed, an omitted list, an explicit empty list and a list
with no applicable entries all project to `[]`. A failure to project any
applicable entry fails the entire list.

Native primitive projection selects a single declaration by its selection
attribute. If no declaration matches in the Effective Protocol View, the
operation fails with `projection-declaration-not-applicable`.

For example, if the document omits `tools`, projecting the Tool list returns
`[]`. Projecting the Tool named `search` fails because there is no matching
declaration to project.

Consumers that need to distinguish omission from explicit emptiness must
inspect the document or its Effective Protocol View before native projection.

## Schema impact

Remove the non-empty constraint from the four optional root primitive arrays
in the next version while retaining item schemas and other applicable rules.
No perspective or observation-context property is added. Update semantic
validation and projection together with the schema, and assess merge
compatibility. No released schema or stable pointer changes.

## Examples

`NEXT` stands for the future specification version and is not accepted by an
existing schema. The headings and explanatory text provide external context;
the documents do not encode it.

### Server surface: undeclared

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"]
}
```

No assertion is made about any of the four primitive lists.

### Server surface: empty

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "tools": [],
  "resources": [],
  "resourceTemplates": [],
  "prompts": []
}
```

The author asserts no declared Tools, static Resources, Resource Templates,
or Prompts for the described server surface and protocol version. This does
not rule out concrete resources available through other mechanisms.

### Server surface: complete non-empty lists

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "tools": [{"name": "search", "inputSchema": {"type": "object"}}],
  "resources": [{"uri": "records://summary", "name": "summary"}],
  "resourceTemplates": [{"uriTemplate": "records://items/{id}", "name": "item"}],
  "prompts": [{"name": "summarize"}]
}
```

Each list is asserted complete within the described server surface.

### Observation: undeclared

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"]
}
```

The external context identifies this as an observation using a restricted test
account. No list is asserted; discovery may not have been attempted or may
have failed. Omission alone does not identify the reason.

### Observation: empty

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "tools": [],
  "resources": [],
  "resourceTemplates": [],
  "prompts": []
}
```

The external context identifies this as an observation using a restricted test
account. The author asserts the four completed listings were empty in this
observation. Other contexts can expose primitives; a template-derived resource
may also be readable without appearing in `resources/list`.

### Observation: complete non-empty lists

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"],
  "tools": [{"name": "search", "inputSchema": {"type": "object"}}],
  "resources": [{"uri": "records://summary", "name": "summary"}],
  "resourceTemplates": [{"uriTemplate": "records://items/{id}", "name": "item"}],
  "prompts": [{"name": "summarize"}]
}
```

The external context identifies this as an observation using a standard test
account. These are asserted completed listing results, not calls or reads.

## Compatibility

Allowing empty root arrays is a structural relaxation in the next version.
Clarifying that a present non-empty list is complete for its applicable context
does not assert that it enumerates everything the server implements or exposes
in other runtime contexts. The clarification does not require adding or
removing declarations during migration. A new version also changes the
`mcpdesc` discriminator and schema identity. Released validators continue to
apply their own versions' semantics.

## Migration

Preserve each present list as declared when updating the document version. The
0.9.1 meaning is completeness within the context represented by the document,
not an assertion about every primitive the server may expose at runtime. Keep
omitted fields omitted: converting omission to `[]` would add an assertion.
Conversion and Effective Protocol Views must preserve the distinction between omitted and
explicitly empty lists.

## Security and privacy considerations

An omitted list is unknown, not an empty allowlist or proof of absent runtime
behavior. Empty and complete lists are author assertions and do not enforce
authorization. Consumers must assess external context, freshness, and trust
before using a description for security decisions. Unknown external context
must not be mistaken for an assertion about the full server surface.

## Alternatives considered

- Keep the 0.9.0 omission and non-empty constraints, leaving completeness
  within the represented context unstated and explicit emptiness unavailable.
- Allow non-empty lists to be partial within the represented context and add a
  separate completeness indicator; consumers would interpret both the indicator
  and the list.
- Define multiple contextual lists in one document now; this adds context
  matching, variant identity, per-context emptiness, and merge complexity that
  should be designed separately.

## Open questions

Representation of per-version unknown versus empty lists and same-name
context-dependent variants is deferred to a future contextual proposal. Detailed
comparison and merge of separately observed documents are deferred to a
separate proposal. This proposal still requires Effective Protocol View and merge
implementations to preserve, or report conflicts for, assertions they process.

## Implementation and validation plan

1. Review the external-context model and compatibility decision before
   implementation; acceptance and release require explicit maintainer decisions.
2. When next-version development is explicitly initialized, update affected
   normative sections, assembly, schema, examples, fixtures, changelog,
   migration notes, and proposal snapshot list together.
3. Test omitted, empty, and complete non-empty lists for all four kinds and
   both interpretations, including protocol projection, empty projected views,
   failed and inconsistent observations, merge, and version conversion.
4. Check native list projection for omitted, empty, filtered and populated lists
   of each type, and individual selection when a list is omitted.
5. Verify frozen releases and meaningful security empties remain unchanged;
   run `npm test`.

## Decision record

Pending issue discussion, community review, and explicit maintainer decision.
No normative implementation or release is approved by this proposal PR alone.