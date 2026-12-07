# Migrating from MCP Description 0.9.0 to 0.9.1

The 0.9.1 working draft starts from 0.9.0. Its compatibility goal is that
documents valid under 0.9.0 remain valid after changing `mcpdesc` to `0.9.1`
and updating `$schema`, when present, to the applicable 0.9.1 schema identity.
The current draft identity is
`https://mcpdesc.org/schema/mcp-description/0.9.1-draft.1.json`; it is not yet
published. Unchanged documents continue to use their 0.9.0 version and schema.

Validity does not guarantee unchanged meaning. Later changes may clarify
interpretations, so review their compatibility notes and validate the retargeted
document against the chosen draft snapshot. The released examples and valid
fixtures are checked for continued validity, but do not cover every document.
No 0.9.0-to-0.9.1 conversion profile has been defined yet.

## Primitive list assertions

In 0.9.0 a present non-empty root primitive list could be partial. In this
draft, each present `tools`, `resources`, `resourceTemplates`, or `prompts`
list asserts completeness for its applicable protocol versions and external
context; `[]` asserts emptiness, while omission makes no assertion.

Before retargeting a document, establish whether each present list is complete
for the intended server surface or observation, including authorization context
and time. Do not silently convert omission to `[]` or relabel a partial list as
complete. When completeness cannot be established, retain the 0.9.0 document
or omit that list in the new description. Structural validity alone cannot
establish that an assertion is true; this is a potentially breaking semantic
change even though 0.9.0 shapes remain valid after retargeting.