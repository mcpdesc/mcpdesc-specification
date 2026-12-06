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