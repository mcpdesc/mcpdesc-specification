# Migrating from MCP Description 0.9.0 to 0.9.1

The 0.9.1 release candidate starts from 0.9.0. Its compatibility goal is that
documents valid under 0.9.0 remain valid after changing `mcpdesc` to `0.9.1`
and updating `$schema`, when present, to the applicable 0.9.1 schema identity.
The release candidate identity is
`https://mcpdesc.org/schema/mcp-description/0.9.1-rc.1.json`; it is not yet
published. Unchanged documents continue to use their 0.9.0 version and schema.

Validity does not guarantee unchanged meaning. Later changes may clarify
interpretations, so review their compatibility notes and validate the retargeted
document against the chosen draft snapshot. The released examples and valid
fixtures are checked for continued validity, but do not cover every document.
No 0.9.0-to-0.9.1 conversion profile has been defined yet.

## Primitive list assertions

In 0.9.1, each root `tools`, `resources`, `resourceTemplates`, or `prompts`
list has three states, for the applicable protocol versions and external
context:

- Omitted: the description makes no assertion about that list; primitives may
	still exist.
- `[]`: the list is asserted empty.
- Non-empty: the listed declarations are asserted complete.

Use `[]` when the author can assert that no primitives of that kind exist in
the described server surface or completed observation. Omit the list when its
contents are unknown or cannot be established; do not infer emptiness from
omission. An empty observation does not assert absence in other authorization
contexts or at other times.

A present non-empty list could be partial in 0.9.0. Before changing the version
of an existing description, check that each present list is complete in its
intended context. If it is not known to be complete, omit it or retain the
0.9.0 description. Validation cannot establish completeness.

## Empty primitive attributes

This draft permits empty `icons`, `tags`, `elicitations`, and `examples` on
Tool, Resource, Resource Template, and Prompt declarations; empty Tool
`interactionExamples`; empty Prompt and Resource Template `completionExamples`;
and empty Prompt `arguments`. Omission and an empty value both declare no
entries for these attributes. This does not assert runtime absence. The change
does not apply to root collections, protocol scopes, security, or other empty
values with their own meanings.

The draft also permits empty `info.icons`, and treats it as equivalent to
omission for declared icons. Stdio `args` already permitted an empty array;
this draft defines it as equivalent to omission for command arguments. Both
explicit values are preserved in serialization and protocol projection.
Resource-link icons and sampling `modelPreferences.hints` and `tools` in
examples may be empty where the applicable MCP type permits them. Their values
and property presence remain part of the example; a present sampling `tools`
field remains subject to MCP capability requirements even when empty.

Producers targeting 0.9.0 must omit the newly permitted empty primitive
attributes and `info.icons`. Empty resource-link icons and empty sampling
`hints` or `tools` are also rejected by the 0.9.0 schema. An explicit
conversion needs a policy for those example values and must validate the
result against the 0.9.0 schema. Preserve security empties, empty scopes, and
other data with distinct semantics. No 0.9.1-to-0.9.0 conversion profile is
currently defined.