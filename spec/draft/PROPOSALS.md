# Proposals in MCP Description 0.9.1

The following review-stage proposals are implemented in this draft; inclusion
does not imply acceptance:

- [0037 — Empty primitive collection attributes](proposal-snapshots/0037-empty-primitive-collection-attributes.md)
- [0038 — Primitive list presence](proposal-snapshots/0038-primitive-list-presence.md)
- [0039 — Elicitation list presence](proposal-snapshots/0039-elicitation-list-presence.md)
- [0040 — Validation rule change history](proposal-snapshots/0040-validation-rule-change-history.md)

Release Candidate 1 includes review-stage follow-up changes to the collection
handling in 0037: Info icons, stdio arguments, and the acceptance of MCP-native
empty icon and sampling arrays. The current copied 0037 snapshot records this
expanded scope, including its pending review-period decision. Its linked proposal
PR remains the review venue; inclusion here does not imply acceptance.

Under 0038, native list projection returns `[]` for an omitted list.
The Effective Protocol View preserves the omission.

Proposals inherited from the baseline are recorded in
[`../0.9.0/PROPOSALS.md`](../0.9.0/PROPOSALS.md); durable proposal records are in
[`../../proposals/`](../../proposals/README.md).
