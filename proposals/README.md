# Specification proposals

Proposals are working documents that refine a non-trivial change — one involving
design choices, compatibility, or broad ecosystem impact — and record the decision
while its normative implementation is developed in the active draft.

Every proposal corresponds to a public GitHub issue. The proposal is authored on
a branch and opened as a pull request. Its implementation is developed first
under `spec/draft/`, with the implemented design captured under
`spec/draft/proposal-snapshots/` and recorded in `spec/draft/PROPOSALS.md`.
Once accepted, the proposal is merged here as the durable decision record;
rejected or withdrawn proposals remain as their closed pull request and issue on
GitHub, with the rationale recorded there. As a result this directory contains
only accepted or implemented proposals.

Once the proposal PR opens, add its URL to `Review PR`. Keep this link and
the public issue in the snapshot. Preserve the design and actual status
when adapting wording. Follow the [snapshot requirements](../GOVERNANCE.md#draft-snapshots-and-review-stage-proposals)
for substantive changes. Git records snapshot revisions.

File names use a four-digit sequence and a short slug:

`0003-example-change.md`

Each proposal follows [`0000-template.md`](0000-template.md) and carries one of the
statuses defined in [`../GOVERNANCE.md`](../GOVERNANCE.md), which also describes the
full proposal workflow.
