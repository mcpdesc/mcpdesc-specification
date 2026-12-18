# Validation audit of proposals 0037 and 0038

Maintainer review of [0.9.0](../spec/0.9.0/validation/README.md) against the
[0.9.1 draft](../spec/draft/validation/README.md) at `1036dd8`.
[Rule changelog](rule-history/preview.md) · [Earlier comparison](../spec/draft/validation/catalog-changes-0.9.1.md) ·
[Editorial model](catalog-changelog-model.md)

## Findings

The main compatibility risk is treating every empty collection alike.
For example, the same merge can accept omitted Tool tags versus `tags: []`
but reject omitted root `tools` versus `tools: []`. A converter must preserve
both fields exactly as supplied. A native list result alone cannot recover
the distinction.

The draft has 87 records against 85 in 0.9.0. Two new example IDs replace
one retired record retained for historical lookup. This leaves 86 active
records. The comparison gives 11 rule entries, including two shared by
both proposals. Counting modified files or IDs would miss the difference
between a new constraint and an updated citation.

| Evidence | What it establishes | Limit |
|---|---|---|
| [Schema comparison](../schemas/mcp-description/0.9.1.json) against [0.9.0](../schemas/mcp-description/0.9.0.json) | 22 minimum constraints removed, 18 in this review and four for elicitations | Shared definitions affect multiple fields. The schema cannot establish completeness. |
| [Diagnostic tests](../scripts/test-union-aware-diagnostics.mjs) | Empty collections pass at the reviewed locations. Invalid entries still identify the relevant rule. | The example ID split changes attribution independently of validity. |
| [View tests](../scripts/test-views.mjs) | 16 primitive attribute placements, Info icons, stdio arguments, three carried-value conflicts and a [128-case root-list matrix](../scripts/primitive-list-merge-cases.mjs) | External observation context cannot be reconstructed from inputs. |
| [Native fixtures](../scripts/test-projection-fixtures.mjs) | Empty Prompt arguments on five versions and primitive icons on two supporting versions | These fixtures check expected values against pinned schemas. They do not execute every consumer. |
| [Serialization tests](../scripts/test-serializations.mjs) | Decoded JSON and YAML agree, including an empty-collection round trip | A valid output can still lose a property. A single-document check cannot detect the loss. |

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
the rule checks the obligation. Of 376 draft anchors, 263 are cited and
113 are listed. These counts do not measure implementation coverage.

| Reason | 0.9.0 | Draft | Evidence to seek |
|---|---:|---:|---|
| `runtime` | 19 | 22 | Observe a client, server or consumer during an interaction. |
| `processing` | 64 | 66 | Compare inputs and outputs or inspect context available to the tool. |
| `guidance` | 22 | 25 | Review author or producer decisions against their source evidence. |
| Total | 105 | 113 | All 105 earlier anchors retain their reason. |

The [eight additions](../spec/draft/validation/catalog-changes-0.9.1.md#requirement-coverage)
include seven new anchors from 0038 and one reclassification from 0037.
The label `guidance` can include mandatory producer behavior. For example,
[an incomplete observation](../spec/draft/sections/03-document-structure.md#req-primitive-list-incomplete-observation)
requires omission unless another reliable source establishes the list.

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

Run `npm test` for the draft. Separately run the [historical comparison](../scripts/README.md#091-validation-audit)
with the pinned validator. It verifies 28 relaxations, 13 controls and 140
historical fixtures for 0.9.0 and 0.9.1-rc.1. Of the 28 cases, 20 relate to
0037 and four to 0038. Four elicitation cases belong to a separate review.
These results do not describe the current draft by themselves.

Before publication, confirm the expanded [0037 scope](../spec/draft/PROPOSALS.md),
check retained IDs against the [catalog policy](../spec/draft/validation/README.md),
and reconcile the final tagged inputs with the comparison. The review does
not certify Core, CLI or Editor interoperability or the entire inherited catalog.
