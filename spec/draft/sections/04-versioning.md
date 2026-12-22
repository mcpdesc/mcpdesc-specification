## 4. Versioning

### 4.1 The `mcpdesc` Field

<a id="req-mcpdesc-required"></a>Every MCP Description document MUST include a `mcpdesc` property at the root level. This property declares which version of this specification the document conforms to.

```json
{
  "mcpdesc": "0.9.1"
}
```

### 4.2 Version Format

<a id="req-mcpdesc-version"></a>The `mcpdesc` value MUST identify the specification version against which conformance is assessed.

The specification uses [Semantic Versioning](https://semver.org/) for its version numbers. Before 1.0.0, a minor version can include breaking changes.

### 4.3 Identifier Roles

The root `$schema` property, when present, identifies a JSON Schema resource for structurally validating the document's data model. It does not replace the `mcpdesc` format discriminator.

```yaml
$schema: https://mcpdesc.org/schema/mcp-description/0.9.1-rc.2.json
mcpdesc: 0.9.1
```

The root `$schema` property is optional. <a id="req-schema-identifier-exact"></a>When present, it SHOULD identify the exact schema resource used to produce or validate the document. Omitting `$schema` does not make an otherwise conforming document invalid; a validator MAY select an applicable bundled schema through its API, surrounding metadata, or explicit user configuration.

The `$schema` value does not change the MCP Description conformance version identified by `mcpdesc`.

The schema document's root `$id` identifies that schema resource and establishes its base URI for JSON Schema reference resolution.

The schema document's own `$schema` property identifies the JSON Schema dialect used to interpret the schema. Schemas defined by this specification use `https://json-schema.org/draft/2020-12/schema`.

### 4.4 Canonical Schema URI Families

Canonical MCP Description schema URIs use this form:

```text
https://mcpdesc.org/schema/<format-family>/<version>.json
```

This specification assigns `mcp-description` as the MCP Description format family.

### 4.5 Unique and Immutable Schema Resources

<a id="req-schema-uri-immutable"></a>Every canonical schema URI MUST identify exactly one immutable sequence of schema bytes. A schema published at a canonical URI MUST declare that exact URI as its root `$id`.

<a id="req-schema-bytes-immutable"></a>A canonical schema resource MUST NOT be replaced with different bytes, even to correct an error or non-normative description. A changed schema MUST use a different canonical URI.

### 4.6 Live Publication and Aliases

<a id="req-schema-publication-http"></a>A canonical mcpdesc.org schema URI MUST use HTTPS and return HTTP 200 for `GET`. It MUST serve the exact immutable schema bytes directly, without redirect, as a syntactically valid JSON Schema document rather than an HTML fallback. The response MUST declare the request URI as the root `$id` and MUST be retrievable cross-origin for browser-hosted editors and tools.

<a id="req-schema-publication-headers"></a>Canonical responses MUST return a JSON-compatible media type. They SHOULD use `application/schema+json`. They MUST return `Cache-Control` including `public`, `max-age=31536000`, and `immutable`. They SHOULD include a strong `ETag`.

Mutable convenience aliases MAY point to canonical schema resources. <a id="req-schema-aliases"></a>An alias SHOULD redirect to its selected immutable canonical resource. An alias MUST NOT be declared as a schema `$id`. Examples SHOULD use immutable canonical URIs instead.

### 4.7 Retrieval and Security Boundary

<a id="req-no-network-conformance"></a>MCP Description conformance MUST NOT require network retrieval. A validator MAY bundle known schema resources and resolve their canonical URIs locally.

<a id="req-schema-retrieval-policy"></a>Consumers MUST NOT automatically retrieve an arbitrary `$schema` URI from an untrusted document without an explicit network policy. Implementations that permit retrieval SHOULD restrict schemes and destinations, bound redirects and response sizes, validate media type and schema structure, and mitigate SSRF and cache-poisoning risks.

The `$schema` property assists structural schema selection and editor integration. It does not make a structurally valid document semantically conforming and does not supersede protocol-version or cross-object validation.

### 4.8 Version Compatibility

Implementations MAY support multiple MCP Description versions. <a id="req-version-support"></a>An implementation claiming support for a version MUST process its `mcpdesc` discriminator according to that version's requirements.

<a id="req-version-check"></a>When processing a document, implementations MUST check the `mcpdesc` value and:

- accept documents with a recognized `mcpdesc` version; and
- reject documents with an unrecognized `mcpdesc` version.

Implementations MAY also report a clear diagnostic when rejecting a document.

### 4.9 MCP Protocol Coverage

The root `protocolVersions` array identifies the MCP protocol versions described by the document. <a id="req-protocol-versions-values"></a>It MUST be non-empty, MUST contain unique values, and every value MUST be one of:

- `2024-11-05`
- `2025-03-26`
- `2025-06-18`
- `2025-11-25`
- `2026-07-28`

This specification cannot validate the semantics of an unknown or later MCP protocol version, so such a value is invalid. Supporting a later protocol version requires a later specification version.

Root coverage states which protocol versions the document describes. It does not prove that the server supports no other protocol versions.

### 4.10 Protocol Scopes and Inheritance

Transports, Capabilities Objects, Tools, Resources, Resource Templates, and Prompts MAY declare `protocolVersions`.

The root Info Object is unscoped, document-wide MCP Description metadata. <a id="req-info-unscoped"></a>Its properties are valid independently of root `protocolVersions` and MUST NOT be treated as protocol-scoped declarations.

For root version set `R`, a top-level declaration's effective scope is its explicit `protocolVersions` when present. If omitted, its effective scope is `R`. <a id="req-scope-root-subset"></a>An explicit scope MUST be a non-empty subset of `R`.

For a nested scoped declaration, the effective scope is its explicit `protocolVersions` when present. If omitted, its effective scope is its parent's effective scope. <a id="req-scope-subset"></a>An explicit child scope MUST be a non-empty subset of its parent's effective scope.

Omission therefore means the complete effective parent scope; it does not mean unknown applicability.

<a id="req-field-protocol-version-availability"></a>A field that this specification marks as available since an MCP protocol version, or for one MCP protocol version only, MUST NOT appear in a declaration whose effective scope includes a protocol version outside that range.

### 4.11 Relationship Between Version Fields

The `mcpdesc` version identifies this description format. Root and declaration-level `protocolVersions` identify MCP protocol applicability. The optional root `$schema` identifies a structural validation schema resource. These version dimensions are independent.

### 4.12 Effective Protocol Views and Projection

For protocol version `V`, the Effective Protocol View `P_V(D)` of document `D` contains each scoped declaration whose effective scope includes `V` and excludes every other scoped declaration. It preserves the complete Info Object unchanged.

<a id="req-view-projection"></a>A conforming single-version projection tool MUST:

1. validate the source document;
2. require `V` to occur in root `protocolVersions`;
3. set root `protocolVersions` to `[V]`;
4. retain applicable transports, capabilities, primitives, and nested declarations;
5. remove `protocolVersions` from retained declarations because applicability is unambiguous;
6. preserve semantically significant empty values and inheritance, including security declarations;
7. preserve omission of each root primitive list and retain a present list as an array, including `[]` when no entry applies; preserve an already-empty `elicitations` array, but omit a populated array when filtering removes its last declaration; for other primitive attributes listed in Section 3.3, preserve an already-empty value and either omit or retain the empty value after filtering; omit other ordinary declaration collections from which projection removes the last entry; and
8. validate the projected document structurally and semantically for `V`.

<a id="req-view-projection-elicitations"></a>An Effective Protocol View MUST preserve an explicit empty `elicitations` array. If protocol filtering removes every entry from a non-empty array, the view MUST omit `elicitations`; it MUST NOT create an empty-array assertion.

Projection produces an ordinary conforming MCP Description document, not a second format. A present primitive list asserts completeness for every root protocol version, including an empty list for a version to which no entry applies. A single root field cannot express unknown for one version and complete for another. <a id="req-view-projection-transports"></a>It MUST NOT materialize transport-dependent inherited values onto a primitive unless the operation also selects a transport and defines that resolution.

### 4.13 Merge

A merge tool MAY combine single-version or multi-version descriptions into one aggregate description. <a id="req-merge-inputs"></a>It MUST validate every input and MUST report a conflict rather than guess when inputs cannot be represented faithfully.

<a id="req-merge-algorithm"></a>A conforming merge algorithm SHOULD project inputs into individual protocol views, require compatible logical server identity and unscoped metadata, union root protocol sets, collapse equivalent declarations by unioning their scopes, retain differing declarations as disjoint scoped variants, and validate the aggregate result.

<a id="req-merge-equivalence"></a>When inputs cover the same protocol version, their Effective Protocol Views MUST be semantically equivalent or merge MUST fail. Conflicting `info`, `instructions`, root extension values, security declarations, or other unscoped values also cause failure.

For every merged source view `D_V`, this round-trip invariant applies:

```text
P_V(merge(D_1, ..., D_n)) is semantically equivalent to D_V
```

Semantic equivalence need not preserve property order, redundant scopes, array order where semantically insignificant, or the original choice between an omitted scope and an explicit full-parent scope. <a id="req-merge-security"></a>Merge tools MUST preserve the distinction among omitted `security`, `security: []`, and `security: [{}]`.

Omission contributes no entries to an ordinary declaration collection during merge. <a id="req-merge-collections"></a>For the primitive attributes listed in Section 3.3 other than `elicitations`, Info `icons`, and stdio `args`, omission and an empty array or map contribute the same zero entries; a merge result with no entries MAY omit the attribute or emit its empty value. If an ordinary declaration collection requires at least one entry when present, a merge result MUST omit it when it has no entries. This equivalence MUST NOT be applied to security declarations, protocol scopes, root primitive lists, carried MCP values, or other excluded fields. Merge output MUST satisfy transport protocol coverage whenever it contains `transports`.

<a id="req-merge-elicitations"></a>An empty `elicitations` array and an omitted `elicitations` field are not equivalent. A merge MUST preserve this distinction across disjoint protocol scopes, using separate scoped primitive variants when needed. When same-version views differ in this state, merge MUST report a conflict under the Effective Protocol View equivalence requirement.

<a id="req-merge-primitive-presence"></a>A merge MUST preserve each input's per-version primitive-list assertions and report a conflict when unknown and present states cannot be represented together.

<a id="req-merge-primitive-context"></a>Each observation's present primitive lists are complete for its own authorization context and capture time; a merge MUST NOT silently combine observations from different authorization contexts or capture times into a complete assertion about a broader server surface. External context is not encoded in the document; callers and consumers are responsible for establishing compatible contexts. Detailed multi-observation merge is outside this specification.

### 4.14 Native MCP Projection

Native MCP projection transforms the primitive declarations available in an MCP Description document into native MCP values for a selected MCP protocol version.

It supports four primitive types: Tool, Resource, Resource Template, and Prompt.

The result is a single native MCP value or an ordered list of native MCP values. These values correspond to the entries in the results of `tools/list`, `resources/list`, `resources/templates/list`, and `prompts/list`.

Native MCP projection does not perform server discovery or establish the completeness of the server surface. Unlike an Effective Protocol View (Section 4.12), its result is not an MCP Description document.

#### 4.14.1 Projection Preconditions

<a id="req-native-projection-steps"></a>A conforming implementation MUST perform these checks in order for both individual and list projections:

1. <a id="req-native-projection-source-valid"></a>Validate the source document. If validation reports an error, fail with `projection-source-invalid`.
2. <a id="req-native-projection-protocol-version-declared"></a>Verify that the selected MCP protocol version appears in the root `protocolVersions` array. Otherwise, fail with `projection-protocol-version-not-declared`.

Both operations use the Effective Protocol View for the selected protocol version (Section 4.12).

#### 4.14.2 Native Primitive Projection

Native primitive projection selects a single declaration and produces its corresponding native MCP value.

| Primitive type | Root list | Selection attribute |
|---|---|---|
| Tool | `tools` | `name` |
| Resource | `resources` | `uri` |
| Resource Template | `resourceTemplates` | `uriTemplate` |
| Prompt | `prompts` | `name` |

The value of the selection attribute uniquely identifies a declaration of the selected type within the Effective Protocol View (Sections 9.5, 10.5, and 11.5).

<a id="req-native-projection-declaration-applicable"></a>The implementation MUST select the declaration whose selection attribute matches the requested value and project it according to Section 4.14.4. If no declaration matches, the implementation MUST fail with `projection-declaration-not-applicable`.

#### 4.14.3 Native List Projection

<a id="req-native-projection-lists"></a>The implementation MUST project all applicable declarations of the selected primitive type according to Section 4.14.4 and return the resulting values in document order. If any declaration fails to project, the entire list projection MUST fail without returning a partial result.

<a id="req-native-projection-list-empty"></a>After the checks in Section 4.14.1 succeed, the implementation MUST return an empty array if the corresponding root list:

- is omitted,
- is explicitly empty, or
- contains no applicable declaration for the selected MCP protocol version.

An empty projection result does not, by itself, establish that the server exposes no primitives of the selected type.

#### 4.14.4 Native Value Construction

For each selected declaration, the following requirements apply:

1. <a id="req-native-projection-references-resolved"></a>The implementation MUST resolve every Reference Object in Tool `inputSchema` and `outputSchema` (Section 17).
2. <a id="req-native-projection-fields"></a>The implementation MUST retain only the fields defined by the corresponding native MCP type for the selected protocol version. For Prompt arguments and icons, it MUST retain only the fields defined by MCP `PromptArgument` and `Icon`, respectively. It MUST preserve the retained values after reference resolution and field selection.
3. <a id="req-native-projection-postcondition"></a>The implementation MUST validate the resulting value against the corresponding type in the pinned MCP `schema.json` for the selected protocol version. If validation fails, the projection MUST fail with `projection-postcondition-failed` and return no value.

**MCP Description metadata**

Native projection excludes the following MCP Description metadata:

- `protocolVersions`, `examples`, `interactionExamples`, and `completionExamples`
- `tags`, `elicitations`, `deprecated`, `security`, and `clientRequirements`
- `x-*` specification extensions on declarations, Prompt arguments, and icons

**Embedded schemas and metadata**

Embedded JSON Schema keywords in `inputSchema` and `outputSchema`, including `x-*` keywords and `x-mcp-header`, are preserved unchanged after reference resolution. Entries in `_meta` are also preserved unchanged.

**Value preservation**

<a id="req-native-projection-no-synthesis"></a>Native projection MUST NOT add a field that the declaration does not contain, materialize a protocol default, copy a value into another field, or rewrite a value.

For example, an absent annotation hint stays absent. An omitted `execution.taskSupport` is never set to `"forbidden"`. No `$schema` is inserted into an embedded schema. A Prompt argument without `required` stays without it.

The `deprecated` attribute has no native MCP counterpart. It is omitted and is not transferred to `_meta` or `description`.

#### 4.14.5 Projection Failures

| Diagnostic code | Condition |
|---|---|
| `projection-source-invalid` | The source document fails validation. |
| `projection-protocol-version-not-declared` | The selected protocol version is not declared. |
| `projection-declaration-not-applicable` | No declaration matches an individual projection request. |
| `projection-postcondition-failed` | A projected value fails native MCP schema validation. |

<a id="req-native-projection-no-repair"></a>A postcondition failure indicates a defect in this specification, its validator, or the projection implementation. An exception applies when validation reports the [Section 9.2 warning](#req-tool-schema-native-shape) for the Tool schema and selected protocol version. In that case, the failure reflects a restriction of the native MCP `Tool` type that MCP Description reports but does not enforce. In either case, implementations MUST NOT repair the value.

The `projection-fixtures/` directory provides expected native MCP values and failures for each primitive type and supported protocol version. Cases conform to `projection-fixtures/schema/projection-case.schema.json`. Values are compared as canonical JSON.
