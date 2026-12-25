# Proposals in MCP Description 0.9.1

The following proposals are implemented in this stable release. Their snapshots
preserve the proposal design and implementation provenance. The durable accepted
decisions are in the root [`proposals/`](../../proposals/README.md) directory.

- [0037 — Empty primitive collection attributes](proposal-snapshots/0037-empty-primitive-collection-attributes.md)
- [0038 — Primitive list presence](proposal-snapshots/0038-primitive-list-presence.md)
- [0039 — Elicitation list presence](proposal-snapshots/0039-elicitation-list-presence.md)
- [0040 — Validation rule change history](proposal-snapshots/0040-validation-rule-change-history.md)

The 0037 implementation includes follow-up changes to collection handling:
Info icons, stdio arguments, and the acceptance of MCP-native empty icon and
sampling arrays.

Under 0038, native list projection returns `[]` for an omitted list.
The Effective Protocol View preserves the omission.

Proposals inherited from the baseline are recorded in
[`../0.9.0/PROPOSALS.md`](../0.9.0/PROPOSALS.md); durable proposal records are in
[`../../proposals/`](../../proposals/README.md).
