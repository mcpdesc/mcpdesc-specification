# Validation audit of MCP Description 0.9.1

Reviewed on 2026-12-20 against the 0.9.0 stable catalog and the draft at
`33f59be`. This report covers proposals 0037, 0038 and 0039 and the history
workflow introduced by 0040. It records the review of this draft. Release
approval and downstream verification remain open.

[Rule changelog](rule-history/preview.md) · [Consumer migration](../spec/draft/validation/catalog-changes-0.9.1.md) ·
[Proposal snapshots](../spec/draft/PROPOSALS.md) · [Presentation model](catalog-changelog-model.md)

## Conclusion

No unresolved validation defect was found in the changes reviewed.
All 58 released valid examples and fixtures tested still pass after retargeting.
Consumers filtering diagnostics by rule ID need to update the example filters.
The main risk for view and merge implementations is losing information about
which collections were actually present.

## Findings

A merge can accept omitted Tool tags versus `tags: []`
but reject omitted root `tools` versus `tools: []`. A converter must preserve
both fields exactly as supplied. A native list result alone cannot recover
the distinction.

The draft has 87 records against 85 in 0.9.0. Two new example IDs replace
one retired record retained for historical lookup. This leaves 86 active
records. The [manifest](../spec/draft/validation/rule-changes/manifest.yaml)
accounts for 27 events on 21 distinct IDs. Two introductions, one retirement
and 24 updates to 18 IDs reconcile with the catalog comparison.

| Origin | Events | Decision |
|---|---:|---|
| Draft initialization | 4 | Keep reference maintenance separate from proposal work. |
| [0038](../spec/draft/validation/rule-changes/0038.yaml) | 6 | Preserve root list assertions independently for each protocol version. |
| [0037](../spec/draft/validation/rule-changes/0037.yaml) | 14 | Attribute empty collection support to the schema change, including the four elicitation locations on three rules. |
| [0039](../spec/draft/validation/rule-changes/0039.yaml) | 3 | Record the contradiction check, projection and merge semantics. |

Commit `e23cd83` removed the elicitation minima. Proposal 0039 then gave
`[]` its absence meaning. It narrowed the earlier draft's allowed projection
outputs even though the reference implementation already omitted a fully
filtered list. The restriction on contradictory Tool examples excludes no
valid 0.9.0 input because that schema rejected `[]`.

Keep the IDs for elicitation consistency, projection and merge. They still
check consistency with the Tool declaration and fidelity to protocol views.
The [example split](../spec/draft/validation/catalog-changes-0.9.1.md#example-rule-ids)
separates two independently selectable checks.

Proposal 0040 governs history and adds no document rule. The
[incremental check](../scripts/test-rule-changes.mjs) accepts a corrected
attribution when the destination preserves the effect. Reviewers still
verify the origin and meaning against the proposal and Git history.

| Evidence | What it establishes | Limit |
|---|---|---|
| [Schema comparison](../schemas/mcp-description/0.9.1.json) against [0.9.0](../schemas/mcp-description/0.9.0.json) | 22 minimum constraints removed, 18 under 0037 and four under 0038 | Shared definitions affect multiple fields. The schema cannot establish completeness. |
| [Diagnostic tests](../scripts/test-union-aware-diagnostics.mjs) | Empty collections pass at the reviewed locations. Invalid entries still identify the relevant rule. | The example ID split changes attribution independently of validity. |
| [View tests](../scripts/test-views.mjs) | 16 primitive attribute placements, Info icons, stdio arguments, three carried-value conflicts and two 128-case merge matrices for root lists and elicitations | External observation context cannot be reconstructed from inputs. |
| [Native fixtures](../scripts/test-projection-fixtures.mjs) | Empty Prompt arguments on five versions and primitive icons on two supporting versions | These fixtures check expected values against pinned schemas. They do not execute every consumer. |
| [Serialization tests](../scripts/test-serializations.mjs) | Decoded JSON and YAML agree, including an empty-collection round trip | A valid output can still lose a property. A single-document check cannot detect the loss. |

## Diagnostic coverage

The registry check verified 290 citations across 147 fixture reports.
Of 87 records, 85 cite an error or warning. The retired example rule is
excluded from active checks. `mcp.tool.schema-keywords.preserve` uses a
successful projection to demonstrate preservation. The new
[Prompt control](../spec/draft/fixtures/expected-invalid/prompt-elicitations-not-array.json)
attributes a boolean value to `mcpdesc.prompt.members` at `/prompts/0/elicitations`.

Of 108 schema diagnostics, 104 resolve below the document root. The other
four correctly belong to `mcpdesc.document.schema`. They check empty root
`capabilities`, `transports` and `tags` (two cases). These minima remain in force.

## Why some findings stay here

- [Native projection](../spec/draft/sections/04-versioning.md#req-native-projection-list-empty)
  returns `[]` for an omitted list in both endpoints. RC1 temporarily returned
  `projection-list-undeclared`. The draft replaces `req-native-projection-list-unknown`
  with `req-native-projection-list-empty`. Check [omission](../spec/draft/projection-fixtures/tools-list-undeclared.json),
  [emptiness](../spec/draft/projection-fixtures/tools-list-empty.json) and
  [filtering](../spec/draft/projection-fixtures/tools-list-scoped-empty.json).
  [Individual selection](../spec/draft/projection-fixtures/tools-selection-omitted.json)
  still fails with `projection-declaration-not-applicable`. Copying native
  fields and checking the output schema remain unchanged.
- The intermediate `primitiveIcons` definition was consolidated into `icons`.
  Both stable and target schemas use `icons`. Stdio `args: []` was already
  valid. Its treatment during comparison is relevant to merge.
- [Conversion](../spec/draft/sections/15-serialization.md#req-serialization-conversion)
  already preserved the decoded model. The draft explicitly protects property
  presence. `mcpdesc.serialization.conforming` checks the input encoding.
  Projection retains its own [Section 4.12 obligation](../spec/draft/sections/04-versioning.md#req-view-projection).
- Five records differ only in citations: `mcp.cacheable-result.ttl-ms`,
  `mcp.resource.size`, `mcp.tool.schema.native-shape`,
  `mcpdesc.legacy-protocol.validation-scope` and `mcpdesc.tags.references`.
  The original review at `e63f24a` also showed the opposite risk. Example
  and sampling records had not changed despite relaxed schema constraints.

## Reading uncheckedRequirements

The [registry](../spec/draft/validation/unchecked-requirements.yaml) records
why no catalog rule checks a given requirement. The published catalog exposes
it as `uncheckedRequirements`. An entry neither waives a MUST nor produces a
per-document result. A test outside the validator can cover it.

[Registry checks](../scripts/test-validation-rules.mjs) require every anchor
to be cited by at least one rule or listed exactly once as unchecked.
A citation proves a link exists. Reviewers still need to demonstrate that
the rule checks the obligation. Of 383 draft anchors, 267 are cited and
116 are listed. These counts do not measure implementation coverage.

| Reason | 0.9.0 | Draft | Evidence to seek |
|---|---:|---:|---|
| `runtime` | 19 | 23 | Observe a client, server or consumer during an interaction. |
| `processing` | 64 | 66 | Compare inputs and outputs or inspect context available to the tool. |
| `guidance` | 22 | 27 | Review author or producer decisions against their source evidence. |
| Total | 105 | 116 | All 105 earlier anchors retain their reason. |

All eleven additions have a justified disposition. Ten anchors are new.
The serialization anchor moved from a rule citation to `processing`.

| Change | Reason | Requirements |
|---|---|---|
| Reclassified from `mcpdesc.view.projection` | `processing` | [Serialization preserves field presence](../spec/draft/sections/15-serialization.md#req-serialization-empty-values-preserved) |
| Added | `processing` | [Compatible observation contexts for merge](../spec/draft/sections/04-versioning.md#req-merge-primitive-context) |
| Added | `guidance` | [Completeness](../spec/draft/sections/03-document-structure.md#req-primitive-list-completeness), [observation](../spec/draft/sections/03-document-structure.md#req-primitive-list-observation), [incomplete observations](../spec/draft/sections/03-document-structure.md#req-primitive-list-incomplete-observation) |
| Added | `runtime` | [Context](../spec/draft/sections/03-document-structure.md#req-primitive-list-context), [security](../spec/draft/sections/03-document-structure.md#req-primitive-list-security), [pagination](../spec/draft/sections/03-document-structure.md#req-primitive-list-pagination) |
| Added | `guidance` | [Empty assertion](../spec/draft/sections/12-elicitation.md#req-elicitations-empty-assertion), [author evidence](../spec/draft/sections/12-elicitation.md#req-elicitations-empty-author) |
| Added | `runtime` | [Non-exhaustive declarations](../spec/draft/sections/12-elicitation.md#req-elicitations-nonempty-not-exhaustive) |

A validator can detect a contradictory example. Only external evidence
can establish whether all execution paths honor an absence assertion.

### How to review an entry

1. Read the anchored obligation. Identify the actor, triggering condition
   and observable result. Separate independent duties if one anchor mixes them.
2. Ask what evidence is available. If a rule checks the duty, inspect its
   implementation and a failing control before replacing the unchecked
   entry with a citation. Otherwise retain the reason and explain the missing
   evidence in the note. Record any external test separately.
3. For each changed anchor, compare its old and new disposition. Review the
   actual wording even if the anchor name is unchanged. Check both directions
   of reclassification. Run `npm test` to detect missing or double assignments.

**Worked example.** Start with `tags: []` and serialize it without `tags`.
Both documents pass structural checks. Only comparing the decoded models
exposes the loss. Keep `req-serialization-empty-values-preserved` under
`processing`. For 0.10, assess whether a dedicated operation check is useful
once its inputs, failure result and independent fixtures are defined.

### Integration checks still open

- Producer: interrupt a paginated listing. Verify omission without another
  reliable source. Also test a completed empty listing and an empty page
  with a continuation cursor.
- Consumer: round-trip omitted and empty lists and verify decisions when the
  authorization context is missing. Do not infer server absence from `[]`
  returned by native projection.
- Merge caller: supply observations from incompatible contexts and verify
  the caller cannot silently present a complete inventory.

## Suggested 0.10 review

Review the prose and the catalog together by chapter, with two distinct
passes. First simplify the text while preserving the actor, conditions,
normative keywords, exceptions and examples. Then trace each obligation
to its rules, schema locations, diagnostics and evidence, or its unchecked
reason. Compare the outcome before and after the edit. Route any intended
behavior change through a separate proposal. Keep editorial changes and
semantic decisions independently reviewable.

Pilot Section 15 with Sections 3 and 4 open alongside it. Follow one empty
attribute through decoding, validation, projection and merge. Then review
Sections 3 and 4 in full, the declaration chapters, and the remaining
chapters and appendices. Finish with a reverse pass over all catalog records,
including retired IDs, to find stale citations and cross-chapter inconsistencies.

For each chapter, keep a short worksheet in the audit. Reuse shared rule IDs
to link chapters and avoid duplicating decisions.

| Anchor | Wording to review | Rule or reason | Evidence | Disposition |
|---|---|---|---|---|
| `req-serialization-empty-values-preserved` | Distinguish omission from emptiness | `processing` | JSON/YAML round trip | Keep classification. Assess an operation check. |
| `req-view-projection` | Distinguish already empty from filtered to empty | `mcpdesc.view.projection` | View fixtures | Check the two permitted outputs for filtered attributes. |

Close a chapter when every obligation has a disposition, changed wording has
a semantic review, and unresolved behavior questions have a recorded owner
or follow-up. At the end, review common terminology, diagnostic attribution
and the consistency of the three unchecked reasons across chapters.

## Reproduction and limits

Run from the repository root with dependencies installed.

```sh
npm test
npm run rules:changes -- e63f24a
node audits/rule-history/review.mjs --check
```

The second command compares the audit branch with its starting revision.
Use the actual PR base for integration. Separately run the [historical comparison](../scripts/README.md#091-validation-audit)
with the pinned validator. It verifies 28 relaxations, 13 controls and 140
historical fixtures for 0.9.0 and 0.9.1-rc.1. Of the 28 cases, 24 relate to
0037 (including four elicitation arrays) and four to 0038.
These results do not describe the current draft by themselves.

Before publication, confirm the expanded [0037 scope](../spec/draft/PROPOSALS.md),
verify proposal decisions and PR links,
and reconcile the final tagged inputs with the comparison. The review does
not certify Core, CLI or Editor interoperability or the entire inherited catalog.
