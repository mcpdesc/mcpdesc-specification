# Working Proposal: Primitive List Presence and Surface Interpretation

- Status: Draft for discussion
- Author(s): To be determined
- Created: 2026-12-06
- Target version: Next specification version, to be determined
- Related issue: To be created
- Related proposal: [0013](proposals/0013-optional-sections-non-empty-collections.md)
- Companion working proposal: [Primitive Collection Attributes](WORKING-PROPOSAL-primitive-collection-attributes.md)
- Discussion history: [Perspectives and Primitive Contexts](WORKING-PROPOSAL-perspectives-and-primitive-contexts.md)

This is a working proposal, not an accepted decision or an amendment to the
frozen 0.9.0 release. A proposal number, public issue, review branch, and target
version must be assigned through the normal workflow.

## Summary

For the root `tools`, `resources`, `resourceTemplates`, and `prompts` arrays,
distinguish omission from a present empty array. An omitted list makes no list
assertion; `[]` asserts an empty list; a non-empty list asserts the complete
list for the applicable MCP protocol versions and externally supplied context.

The assertion describes either the server surface or a particular observation.
An observation's empty list does not assert that other users see no primitives.
The document does not carry a surface or perspective field; its consumer needs
external context to distinguish a server-surface description from an observation.
This proposal does not define per-plan variants or a multi-observation merge
model; those require separate design.

## Problem

In 0.9.0 a root primitive list is optional but must be non-empty when present.
An omitted list means no declaration, not proof of runtime absence. A present
non-empty list is not guaranteed to be exhaustive. A consumer cannot
distinguish an unknown list from a deliberate assertion that the list is empty,
or reliably interpret a non-empty list as complete.

An author may want to describe a server surface or record discovery for one
authorization context. A consumer needs to know which assertion it is reading,
especially when comparing a description with runtime behavior.

## Goals

- Distinguish an unknown primitive list from an explicitly empty one.
- Make a present primitive list exhaustive for its applicable interpretation.
- Explain server-surface and observation interpretations without conflating
  discovery with invocation, retrieval, reading, or authorization.
- Preserve the distinctions in projection, merge, serialization, and migration.
- Keep rules for collections within primitive declarations in the companion
  proposal, rather than applying the root-list rule to those fields.

## Non-goals

- Change 0.9.0 or any frozen release.
- Define plan-scoped variants, multiple observations in one document, or a
  full provenance model.
- Determine gateway enforcement, prove completeness, or describe all runtime
  authorization and discovery policies.
- Change `security`, transport, capability, tag-catalog, or component semantics.
- Make a list of examples or arguments inside a primitive exhaustive under the
  root-list rule.

## Background and primary references

- [0.9.0 terminology](spec/0.9.0/sections/02-terminology.md) defines Server
  Surface, Described Server Surface, and Effective Protocol View.
- [0.9.0 optional collections](spec/0.9.0/sections/03-document-structure.md)
  and [Proposal 0013](proposals/0013-optional-sections-non-empty-collections.md)
  establish the current omission and non-empty rules.
- [0.9.0 protocol views and merge](spec/0.9.0/sections/04-versioning.md)
  define projection and merge behavior that needs revision for empty lists.
- [MCP 2026-07-28 Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
  describes authorization-dependent `tools/list` results.
- [MCP 2026-07-28 Resources](https://modelcontextprotocol.io/specification/2026-07-28/server/resources)
  describes resource lists and parameterized resource templates.
- [MCP 2025-11-25 pagination](https://modelcontextprotocol.io/specification/2025-11-25/server/utilities/pagination)
  and [MCP 2026-07-28 pagination](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination)
  describe pagination for all four discovery operations.
- [MCP caching and pagination](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching#interaction-with-pagination)
  explains why paginated results do not guarantee a consistent snapshot.

## Proposed normative behavior

### Root lists

For each of `tools`, `resources`, `resourceTemplates`, and `prompts`:

| Value | Meaning within the applicable external context |
| --- | --- |
| Omitted | No assertion about that primitive list. Omission does not assert that it is empty. |
| `[]` | The list is asserted empty. |
| Non-empty | The listed declarations are asserted complete for the applicable context and protocol versions. |

Each field is independent. A complete `tools` list does not imply a complete
`resources` list or a complete document. An author who knows only a partial
list omits that field rather than presenting it as complete. Non-empty entries
continue to follow the applicable identity and protocol-scope rules.

### Two interpretations

- **Server surface:** a present list is the author's complete assertion about
  that kind of primitive across the intended server surface. An empty list
  asserts none within that surface, for every declared MCP protocol version.
- **Observation:** a present list is the author's complete assertion about a
  completed discovery result in one observation context. An empty list says
  none were observed there; it does not assert absence in other contexts.

These are assertions, not proof that the server currently agrees. A consumer
decides how to handle missing, stale, or contradictory information. A
restricted user's list can be a subset of a server-surface list without drift.
Discovery does not establish that a Tool was called, a Resource was read, or a
Prompt was retrieved, nor does it guarantee that such an action is authorized.

For `resources`, a server-surface description covers the static Resource
declarations represented by that field; an observation covers the entries in
the corresponding `resources/list` result at the time and in the context
observed. Neither interpretation requires enumerating every concrete URI that
can be produced from a Resource Template. A template is declared separately in
`resourceTemplates`. An empty `resources` list therefore does not assert that
no template-derived or otherwise unlisted resource can be read. Similarly, an
empty `resourceTemplates` list does not assert that there are no static
resources. A list can change over time, so an observation is not a permanent
assertion about future results.

An observed list must be based on a completed listing, including all pages,
with enough evidence to assert a consistent result. Completing all pages is
not itself a consistency guarantee: the server can change during pagination.
If the listing failed, was incomplete, or is known to be inconsistent, omit
the corresponding root field unless another reliable source establishes it.
The producer should follow the pagination rules of the applicable MCP version.
MCP 2026-07-28 explicitly treats an empty-string `nextCursor` as a valid cursor,
not an end-of-list signal; the producer must not infer completion from an empty
page alone. For versions with `resultType`, a completed response to one page
does not imply that the entire paginated list is complete.

### External interpretation context

This proposal adds no surface or perspective field and defines no default
interpretation. The producer and consumer use external context to determine
whether the document describes the server surface or an observation and, for
an observation, its relevant authorization context and time. The same document
can have different implications under those interpretations; a consumer that
lacks the context must not assume a server-wide assertion. External context
can be lost when a document is shared, so consumers making security decisions
must account for that uncertainty. Observation metadata, provenance, and
document lifecycle fields are outside this proposal.

### Protocol views and merge

Root `protocolVersions` remains non-empty. A root empty list asserts emptiness
for each declared protocol version in the document's perspective. A non-empty
list can contain declarations with narrower protocol scopes; a version for
which no entry applies has an asserted empty list. A document cannot express
unknown for one version and complete for another using that root field alone;
separate documents or a separately designed representation are needed.

Projection to a protocol version must preserve the three states. If a present
non-empty list has no entry in the projected version, the projected list is
`[]`, not omitted. Merge must preserve each input's per-version assertions and
report a conflict when it cannot represent them faithfully. In particular,
merging observed lists from different authorization contexts or times must not
silently promote them to a complete server surface. Multiple observation and
contextual variant representations are outside this proposal and need their
own design.

## Schema impact

For the next version, remove the non-empty constraint on the four optional
root primitive arrays while keeping their item schemas and other applicable
validation rules. No perspective or observation-context property is added.
Update semantic validation and projection alongside the schema, and assess
merge compatibility with the preserved assertions. No released schema or
pointer changes.

## Examples

The following are complete illustrative future-version documents. `NEXT` is a
placeholder, not a valid 0.9.0 version. The headings and explanatory text
provide the external interpretation context; the documents do not encode it.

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

Each of these four lists is asserted complete within the described surface.

### Observation: undeclared

```json
{
  "mcpdesc": "NEXT",
  "info": {"name": "records-server", "version": "1.0.0"},
  "protocolVersions": ["2026-07-28"]
}
```

The external context identifies this as an observation using a restricted test
account. No list is asserted; for example, discovery may not have been attempted
or may have failed. Omission alone does not identify the reason.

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
account. The author asserts that the four completed listings were empty in this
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
account. These are the asserted completed listing results in this context.
They do not record any calls, reads, or retrievals.

## Compatibility and migration

Allowing empty root arrays is a structural relaxation in the next version.
Making non-empty lists exhaustive is a semantic tightening: a 0.9.0 list may be
partial even when its shape remains valid. Do not silently relabel a partial
list as complete or convert an omitted field to `[]`; establish the relevant
perspective and completeness first. Where that cannot be established, retain
the older document version or omit the list in the new description.

## Security and privacy considerations

An omitted list is unknown, not an empty allowlist or proof of absent runtime
behavior. Empty and complete lists are author assertions and do not enforce
authorization. Consumers must assess externally supplied context, freshness,
and trust before using a description for security decisions. Unknown external
context must not be mistaken for an assertion about the full server surface.

## Alternatives considered

- Keep 0.9.0 semantics, retaining partial lists but not expressing explicit
  empty or exhaustive lists through the root fields.
- Retain partial non-empty lists and add a separate completeness indicator;
  this requires consumers to interpret both the indicator and the list.
- Define multiple contextual lists in one document now; this adds context
  matching, variant identity, per-context emptiness, and merge complexity that
  should be designed separately.

## Open questions

The question of representing per-version unknown versus empty lists and
same-name context-dependent variants is deferred to a future contextual
proposal. Detailed comparison and merge of separately observed documents are
deferred to a separate proposal. This proposal still requires existing
projection and merge implementations to preserve, or report conflicts for,
the list assertions they process.

## Implementation and validation plan

1. Open a public issue and review the external-context model and compatibility
  decision before implementation.
2. When next-version development is explicitly initialized, update affected
   normative sections, assembly, schema, examples, fixtures, changelog,
   migration notes, and proposal snapshot list together.
3. Test omitted, empty, and complete non-empty lists for all four kinds and
   both perspectives, including protocol projection, empty projected views,
   failed and inconsistent observations, merge, and version conversion.
4. Verify frozen releases and meaningful security empties remain unchanged;
   run `npm test`.

## Decision record

The working direction applies the three list states to all four primitive kinds
and leaves interpretation context outside the document. Contextual variants and
detailed comparison or merge remain separate work. No formal maintainer
decision has been made.