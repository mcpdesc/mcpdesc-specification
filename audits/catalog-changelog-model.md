# Validation catalog changelog model

The [0.9.1 changelog preview](rule-history/preview.md) applies the model to
proposals 0037, 0038 and 0039. The [event model](rule-history/README.md) defines
the review data. The [source manifest](../spec/draft/validation/rule-changes/manifest.yaml) orders contributions.

## Reading the changelog

Start with the target version, baseline and scope. Count distinct rules and
events separately. Derive counts from the events for the selected version.

| Section | Lifecycle | Meaning |
|---|---|---|
| New | `introduced` | First appearance of an ID |
| Retired | `retired` | ID retained for historical lookup and excluded from active checks |
| Updated | `modified` | Existing ID with changes, including editorial and evidence updates |

Each table uses **Rule**, **Change**, **Origin** and **Type of changes**.
Sort by rule ID, then show the latest origin first. The rule links to its
details. The origin links to a proposal or identifies a maintenance action.

## Changelog details

Use one heading per ID. Show the catalog title and group events by version,
newest first. Give each event its own card with the lifecycle, origin,
summary and change types. Include only relevant supporting information.

- Link a retired rule to its successors and each successor back to its source.
- Show a before/after table for changed schema constraints.
- Record a diagnostic consequence or compatibility boundary when it helps
  readers act on the change. Link to the relevant requirements.
- Show changed record fields and fixture citation counts once per version.
  Comparing endpoints cannot attribute these differences to one proposal.
- Show the first stable publication only for rules present in that catalog.

## Related material

The [audit](validation-0.9.1.md) retains unchanged controls, intermediate
candidate behavior, unchecked requirements and unresolved questions.
The [consumer guide](../spec/draft/validation/catalog-changes-0.9.1.md)
summarizes migration actions. The specification
changelog summarizes the release. Rule and result format changes belong
in their respective format changelogs.
