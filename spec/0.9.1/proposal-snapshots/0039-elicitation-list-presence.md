# Proposal 0039: Elicitation list presence

- Status: Implemented
- Author(s): @ObjectIsAdvantag
- Created: 2026-12-18
- Target version: To be determined
- Related issues: [#124](https://github.com/mcpdesc/mcpdesc-specification/issues/124)
- Review PR: https://github.com/mcpdesc/mcpdesc-specification/pull/131
- Related proposals: [0037](https://github.com/mcpdesc/mcpdesc-specification/pull/125), [0038](https://github.com/mcpdesc/mcpdesc-specification/pull/127)
- AI assistance disclosure: OpenAI Codex assisted with design analysis, drafting, example validation and PR preparation. The human contributor remains responsible for review and decisions.

## Summary

Distinguish three states of a primitive's `elicitations` attribute. Omission makes no assertion. An empty array asserts that fulfilling the primitive will not involve MCP elicitation in the described context. A non-empty array describes possible interactions without promising a complete inventory.

Proposal 0037 allows empty arrays. This proposal changes their meaning for `elicitations` alone. It uses the same issue because the distinction arose during review of the collection changes in #124.

## Problem

A catalog generated from `tools/list` can describe a Tool without knowing whether its execution might involve MCP elicitation. The Tool author may know that the implementation never uses elicitation. Under the equivalence in 0037, those two descriptions convey the same information.

An unattended workflow needs to distinguish those cases. A third author might know that the Tool sometimes asks for an assignee, while account linking depends on tenant configuration. Requiring an exhaustive list would discourage that author from documenting the interaction they do know.

## Goals

- Let authors explicitly rule out MCP elicitation for a primitive.
- Let authors document known interactions incrementally.
- Preserve assertions through editing, projection, conversion and merge.
- Identify contradictions that can be detected from the document alone.

## Non-goals

- Guarantee unattended execution, authorization, success or absence of other human interaction.
- Predict execution paths, define a workflow language or change the MCP protocol.
- Require discovery of every interaction, or add a new completeness field.
- Change the meaning of root lists, examples, tags, icons or Prompt arguments.

## Background and primary references

- [Issue #124](https://github.com/mcpdesc/mcpdesc-specification/issues/124) and [0037](https://github.com/mcpdesc/mcpdesc-specification/pull/125) cover empty primitive attributes.
- [0038](https://github.com/mcpdesc/mcpdesc-specification/pull/127) distinguishes omitted and empty root lists. Its completeness rule for populated lists does not carry over here.
- [Section 12](../spec/draft/sections/12-elicitation.md) describes named interactions, mode support and protocol scope.
- [Section 8.5](../spec/draft/sections/08-capabilities.md), [Section 9.4](../spec/draft/sections/09-tools.md) and [Section 4](../spec/draft/sections/04-versioning.md) govern client requirements, interaction examples and projections.
- MCP elicitation in [2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation) and [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation) defines the runtime interactions.

## Proposed normative behavior

The following requirements are proposed for a future specification revision.

### Meaning within a primitive

Interpret each declaration independently in its applicable context and effective protocol scope. This applies to Tool invocation, Resource reads, reads of concrete Resources expanded from a Resource Template, and Prompt retrieval. It does not describe discovery operations.

| Attribute | Author's assertion | Consumer consequence |
|---|---|---|
| Omitted | No assertion about MCP elicitation. | Do not assume either presence or absence. |
| `[]` | No fulfillment path uses MCP elicitation in this context and scope. | May use this assertion when assessing elicitation needs, subject to trust in the description. |
| Non-empty | Each listed interaction may occur where applicable. | Other interactions may occur. No entry is guaranteed to occur on a given call. |

A producer MUST NOT derive `[]` solely from missing discovery metadata, a client lacking elicitation support, or any number of executions in which no elicitation was observed. If the producer cannot justify absence and has no declaration to supply, it MUST omit the attribute.

For a non-empty list, consumers MUST NOT infer that an unlisted interaction is impossible. A declaration describes a stable purpose, mode and applicable form schema or known URL. Its message may be representative. Conditions such as `when` are descriptive, not executable predicates. Array order does not specify the order of runtime steps.

### Consistency and validation

- Preserve all existing checks on names, references, mode, schema, URL and scope. An explicitly empty child `protocolVersions` remains invalid.
- For a Tool with `elicitations: []`, a validator MUST reject an applicable `interactionExamples` scenario containing an elicitation step, even when the step omits `declaration`. Report the conflicting step and identify the empty assertion. This is a new semantic check.
- With an omitted or populated list, an unnamed step is permitted subject to the existing step constraints. A named step MUST still resolve to an applicable declaration and agree with it. An example never implicitly creates a declaration.
- Keep `clientRequirements` independent. A possible interaction does not imply an unconditional client prerequisite. A prerequisite by itself does not prove that the server uses the capability. Do not infer either field from the other.

A validator can detect contradictory statements. It cannot certify that the deployed server honors an absence assertion.

### Effective Protocol Views and native projection

| Source | Effective Protocol View |
|---|---|
| Omitted | Omitted |
| Explicitly empty | `[]` |
| Populated, one or more entries apply | Keep applicable entries in order, following the usual scope rules. |
| Populated, no entries apply | Omit the attribute. |

In the last case the producer did not rule out other interactions. Returning `[]` would create a stronger assertion. This differs deliberately from the root lists in 0038. Native MCP projection continues to exclude the `elicitations` attribute in all cases.

### Equivalence and faithful merge

Omission and `[]` MUST NOT compare as equivalent. Compare effective views before merging. For a shared protocol version, conflicting states for the same primitive fail the existing view-equivalence requirement. Two different populated lists are not automatically interchangeable or safe to union.

Across disjoint versions, preserve the distinction using protocol-scoped primitive variants when necessary. Unlike a root list, an attribute belongs to a declaration that can itself be scoped.

| Earlier view | Later view | Faithful representation for otherwise identical primitives |
|---|---|---|
| Omitted | Omitted | Omit on the shared primitive. |
| Empty | Empty | Keep `[]` on the shared primitive. |
| Omitted | Empty | Use separate primitive variants. |
| Empty | Populated | Use separate variants. Filtering the populated list alone would yield omission. |
| Omitted | Populated | Scope the entries if both views round-trip, or use separate variants. |
| Populated | Populated | Preserve applicable entries and their meaning in both views. |

The same cases apply in reverse. Every successful merge MUST recover each input view under projection. Report a conflict if faithful representation is impossible. Protocol scopes cannot encode different tenants observing the same version.

## Schema impact

The 0037 array shape already represents all three states. No new JSON Schema field or cardinality rule is needed relative to that baseline. The change affects interpretation, semantic diagnostics, equivalence and consumer behavior. Record the check, its diagnostic attribution and evidence in the validation catalog before release.

## Examples

These are alternative descriptions of a fictional `create_issue` Tool. They illustrate the proposal, not observations of a live service.

### Discovery only

A generator has only the Tool's input schema. No execution information is available. Omission is the safe output.

```yaml
mcpdesc: 0.9.1
info:
  name: issue-tracker
  version: 1.0.0
protocolVersions: ["2025-11-25"]
tools:
  - name: create_issue
    description: Create an issue in the selected project.
    inputSchema:
      type: object
      properties:
        project: { type: string }
        title: { type: string }
        assignee: { type: string }
      required: [project, title]
```

### Deliberately non-interactive implementation

This variant assigns a default owner or returns an error when the owner is missing. It returns an error if the project account is disconnected. The author knows neither path uses MCP elicitation.

```yaml
mcpdesc: 0.9.1
info:
  name: issue-tracker
  version: 1.0.0
protocolVersions: ["2025-11-25"]
tools:
  - name: create_issue
    description: Create an issue in the selected project.
    inputSchema:
      type: object
      properties:
        project: { type: string }
        title: { type: string }
        assignee: { type: string }
      required: [project, title]
    elicitations: []
```

### One declared form and a linked example

The declaration gives a stable name and response shape. The scenario shows one concrete execution using it. Other calls can skip this form or involve other interactions. A bare scenario without a declaration reference would illustrate one call without establishing a reusable named contract.

```yaml
mcpdesc: 0.9.1
info:
  name: issue-tracker
  version: 1.0.0
protocolVersions: ["2025-11-25"]
tools:
  - name: create_issue
    description: Create an issue in the selected project.
    inputSchema:
      type: object
      properties:
        project: { type: string }
        title: { type: string }
        assignee: { type: string }
      required: [project, title]
    elicitations:
      - name: choose_assignee
        mode: form
        when: No assignee was supplied and the project requires one.
        message: Who should own this issue?
        requestedSchema:
          type: object
          properties:
            assignee: { type: string, title: Assignee }
          required: [assignee]
        onDecline: Do not create the issue.
        onCancel: Do not create the issue.
    interactionExamples:
      assign_to_sam:
        input: { project: support, title: Fix export }
        steps:
          - type: elicitation
            declaration: choose_assignee
            request:
              mode: form
              message: Who should own this issue?
              requestedSchema:
                type: object
                properties:
                  assignee: { type: string, title: Assignee }
                required: [assignee]
            response:
              action: accept
              content: { assignee: sam }
        result:
          content:
            - type: text
              text: "Created issue 142, assigned to sam."
```

If the response supplies a number for `assignee`, the existing content schema check fails. Removing the declaration while keeping the named reference also fails today. Removing the reference and setting `elicitations: []` instead illustrates the new contradiction check.

### A second interaction becomes known

Add the following entry to the previous Tool's `elicitations` array. The URL is selected at runtime. The author need not publish a session URL.

```yaml
- name: connect_account
  mode: url
  when: The project requires an external account that is not connected.
  message: Connect your project account to continue.
```

| Account | Assignee | Possible path if the project requires an owner |
|---|---|---|
| Connected | Supplied | No elicitation |
| Connected | Missing | Choose assignee |
| Disconnected | Supplied | Connect account |
| Disconnected | Missing | Both interactions may be needed |

The previous description was still accurate before the author documented account linking. Neither list implies that the server always asks a question.

### Filtering a declaration

Suppose the Tool applies to both 2025-11-25 and 2026-07-28. If its only declared form applies to 2025-11-25, the 2026-07-28 view omits `elicitations`. To explicitly rule out elicitation in 2026-07-28, author a separate Tool variant for that version with `elicitations: []`.

## Compatibility

Potentially breaking. Stable 0.9.0 rejects empty elicitation arrays. Omitted and populated attributes retain their non-exhaustive interpretation. The 0037 draft permits empty arrays without ruling out runtime interactions. Reading those arrays as promises would silently strengthen existing documents. Some previously accepted interaction scenarios would become invalid. Merge results and semantic comparisons can change even when both inputs validate.

## Migration

- Preserve omission and non-empty declarations. Do not infer completeness.
- When upgrading from a snapshot that equates empty with omitted, omit an empty array unless the author confirms the absence assertion.
- An editor removing the last declaration should default to omission. Offer a separate explicit choice to assert that no elicitation occurs.
- For a target that cannot preserve an explicit absence assertion, report the loss. Do not silently downgrade it to omission.
- Preserve explicit presence through JSON and YAML round trips.

## Security and privacy considerations

An assertion is only as trustworthy as its source and context. It cannot replace runtime capability checks, consent, authorization or policy. No MCP elicitation does not guarantee unattended execution. Authentication or another interaction outside MCP may still be necessary. Never include credentials, session tokens or live authorization links in examples.

## Alternatives considered

- Keep 0037 equivalence. Easy for generators, but loses a known negative.
- Require exhaustive populated lists as in 0038. This would make it hard to describe a configurable server without controlling every execution path.
- Add a completeness flag. This could express more states, at the cost of a new field and consistency rules. No current use case requires it.

## Open questions

- Should an explicit empty list combined with an unconditional elicitation capability prerequisite warrant an advisory warning? The proposed baseline keeps these independent.
- How should diagnostics relate a conflicting example step to the empty attribute across supported serializations?
- Which release should adopt this change, and what transition guidance do existing generators and editors need?

## Implementation and validation plan

1. Review the interpretation under issue #124. Coordinate with 0037 to remove `elicitations` from its omission-equivalence rule if adopted.
2. On a separate implementation branch, update Sections 3, 4, 8, 9 and 12, affected primitive tables, serialization, migration guidance, changelogs and the exact proposal snapshot and manifest. Review catalog ownership for the three primitive shape rules, elicitation rules, Tool interaction consistency, view projection and merge. Keep frozen snapshots unchanged.
3. Exercise omission, empty, applicable and filtered declarations on all four primitive types. Include concrete Resource Template reads, mode restrictions, named and unnamed steps, invalid response content, an empty assertion with a conflicting step, and negative controls for unrelated steps.
4. Test equivalent and conflicting shared-version inputs, both orders of disjoint-version pairs, per-version merge round trips and unchanged native projection. Check editor deletion, capture and conversion behavior.
5. Run `npm test` and compare the candidate against the selected baseline. Adopt executable changes in Core only through an approved snapshot.

## Decision record

Draft for discussion. No acceptance, implementation or release decision has been made.
