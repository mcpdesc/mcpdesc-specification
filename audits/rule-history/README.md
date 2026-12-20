# Rule history model

Start with the [0.9.1 preview](preview.md). Select a rule in New, Retired or Updated to
see its history. [Source events](../../spec/draft/validation/rule-changes/) record intent. The
[local review script](review.mjs) compares the actual records. This local preview supports the
[audit](../validation-0.9.1.md). The [manifest](../../spec/draft/validation/rule-changes/manifest.yaml)
orders the contributions used to generate it.

## One event per rule and origin in a release

Use the stable version as the baseline. A group supplies either a proposal
ID or a named maintenance action. Each rule occurs at most once in a group.
The identity is the target release, rule ID and origin together. Keep the
group order of first implementation. In this draft 0038 landed before 0037.
Later edits for the same proposal refine its event. Git records the individual edits.
A proposal mentioned in a corrected link is not necessarily the origin.

The stable timeline starts in 0.9.0. Infer the first stable publication
from catalog membership. Do not assign 85 synthetic creation events or
infer when the underlying obligations were written. Until release, treat
the 0.9.1 events as provisional. Compare candidates with 0.9.0 and avoid
appending each candidate to the stable timeline. Track transient changes
such as the omitted-list diagnostic in the audit.

## Fields

| Field | Meaning |
|---|---|
| `rule` | Permanent catalog ID. |
| `lifecycle` | `introduced`, `modified` or `retired`. This describes the event and leaves catalog `status` intact. |
| `changes` | All applicable effects, including editorial changes. See below. |
| `summary` | One short statement of the change. Keep the full definition in the catalog. |
| `requirements` | Optional anchor IDs explaining the change. These do not assert that this rule checks every cited duty. |
| `schema` | Optional locations affected by this event. Use matching pointers in both schemas for this pilot. |
| `diagnostic`, `compatibility` | Optional consequence or migration action when the summary is insufficient. |
| `replacedBy` | Successors recorded once on the retired ID. Derive the inverse link. |

Use `relaxation` when an input becomes valid and `behavior` for a change
to processing. Use `split` on both sides of a division. `editorial` covers
reader wording, `reference` covers citations and `evidence` covers fixture
citations. An event can carry several labels. A change to prose, citations
or evidence alone still merits an event. Formatting-only differences in
YAML that leave the parsed record identical belong to Git history.

This vocabulary covers the observed cases. A future merger,
new retirement pattern or a rule introduced and modified within one release
needs additional test cases before generalizing the prototype.

## Four decisions illustrated by the draft

- [Document schema](preview.md#mcpdescdocumentschema). 0038 removes four
  root minima. The record was edited under 0037. A registry diff cannot
  identify the first event.
- [Example checks](preview.md#mcpdescexamplemembers). One retirement and two
  introductions preserve the split in both directions. The new IDs also
  accept empty maps. The split alone does not affect validity.
- [Native projection](preview.md#mcpdescprojectionnative-schema). A wording
  revision and new evidence deserve history entries even when the outcome
  is unchanged. The site could filter those entries from a behavior-only view.
- [Elicitation consistency](preview.md#mcpdesctoolinteractionelicitation-consistency).
  A Tool with `elicitations: []` and an elicitation step failed schema
  validation in 0.9.0. The draft after 0037 allowed this combination.
  Proposal 0039 rejects the contradictory step, even without a name.
  The restriction applies to the earlier draft. No valid 0.9.0 document
  becomes invalid because of this check.

## What the reviewer should verify

Run from the specification repository root with its dependencies installed.

```sh
node audits/rule-history/review.mjs --check
```

To regenerate, run `node audits/rule-history/review.mjs > audits/rule-history/preview.md`.
The check verifies the [presentation](../catalog-changelog-model.md) links and detects stale output.

The preview derives changed top-level fields and fixture citation counts
per rule across the two endpoints. A changed citation counts as one removal
and one addition. The script checks IDs, event uniqueness, lifecycle, split
links, anchor existence, changed record coverage, selected labels and the
removed schema minima in scope. It reads the working draft. The source manifest supplies origin details and ordering.

Check the summary and proposal attribution against the commits and normative
text. An unchanged record can still have a behavior change. Human review
must detect it. Review each contribution against the draft it changed.
Compare the stable and candidate outcomes separately to assess compatibility.
Changes to unchecked requirements are tracked in the
[audit](../validation-0.9.1.md#reading-uncheckedrequirements) separately from
rule events.
