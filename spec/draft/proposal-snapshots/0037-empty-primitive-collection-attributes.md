# Proposal 0037: Empty Primitive Collection Attributes

- Status: Review; implemented in the 0.9.1 draft, not accepted
- Author: @ObjectIsAdvantag
- Review period for revised scope: 2026-12-06 through 2027-01-05
- Review PR: https://github.com/mcpdesc/mcpdesc-specification/pull/125
- Related issue: https://github.com/mcpdesc/mcpdesc-specification/issues/124
- Related proposals: 0013, 0025, 0028
- AI assistance disclosure: GitHub Copilot assisted with implementation and
  draft integration. The human contributor remains responsible for review and
  decisions.

## Summary

Allow selected optional arrays and maps on Tool, Resource, Resource Template,
and Prompt declarations to be explicitly empty. Omission and an empty value
declare the same zero entries without asserting runtime absence. Root primitive
list semantics remain separate under Proposal 0038; frozen releases are
unchanged.

## Implemented scope

- On each primitive declaration: `icons`, `tags`, `elicitations`, and `examples`.
- On Tools: `interactionExamples`.
- On Resource Templates and Prompts: `completionExamples`.
- On Prompts: `arguments`; omission and `arguments: []` both declare no
  arguments.

Item validation, uniqueness, references, protocol availability, and scope rules
remain in force. Empty `info.icons`, root collections, component namespaces,
protocol scopes, and other collections are not newly permitted. Security
empties retain their distinct meanings.

Serialization preserves explicit values. Effective Protocol View projection
preserves an attribute that is already empty; if filtering removes its last
entry, it may omit the property or retain an empty value. Merge treats omission
and an empty selected primitive attribute as equivalent zero entries, without
generalizing that equivalence to security, scopes, or root primitive lists.
Native MCP projection copies Prompt `arguments` and declaration `icons`
unchanged and checks the value against each applicable pinned MCP schema.

## Implementation and review status

The draft updates Sections 3, 4, 9-13, and 15; the 0.9.1 schema; candidate view
and merge behavior; validation rules; migration notes; and JSON, YAML, view,
merge, and native projection fixtures. The projection fixtures cover empty
Prompt arguments for all five supported MCP protocol versions and empty icons
for all four primitive types in both protocol versions that define icons.

The PR review period remains open. This implementation is review-stage only;
it does not accept the proposal or select a release beyond the active 0.9.1
draft. Frozen specification releases and stable schema pointers remain
unchanged.