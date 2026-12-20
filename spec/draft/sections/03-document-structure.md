## 3. Document Structure

### 3.1 Format

An MCP Description document uses a JSON-compatible data model. The model consists of objects with string property names, arrays, strings, finite numbers, booleans, and null.

The data model defines the document's meaning, whether it is serialized as JSON or YAML.

<a id="req-conforming-serialization"></a>An MCP Description document MUST use one of the conforming serializations defined in Section 15. JSON and restricted YAML conform equally. Neither has greater semantic or conformance status.

Property ordering is not significant unless a field explicitly defines ordering for an array. <a id="req-serialization-order"></a>Mapping serialization order MUST NOT affect conformance.

### 3.2 Root Object

<a id="req-root-fields"></a>The root of an MCP Description document is an object with the following structure:

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `$schema` | string | No | JSON Schema resource for structural validation and editor tooling |
| `mcpdesc` | string | **Yes** | Specification version (`"0.9.1"`) |
| `info` | [Info Object](#5-info-object) | **Yes** | Server metadata |
| `protocolVersions` | array\<string\> | **Yes** | MCP protocol versions described by the document |
| `instructions` | string | No | Durable natural-language guidance for using the server |
| `transports` | non-empty array\<[Transport Object](#6-transports)\> | No | Declared transports |
| `securitySchemes` | non-empty map\<string, [Security Scheme Object](#72-security-scheme-object)\> | No | Reusable named security schemes |
| `security` | [Security Requirement Array](#73-security-requirement-array) | No | Default security requirements |
| `capabilities` | non-empty array\<[Capabilities Object](#8-capabilities)\> | No | Protocol-scoped server capability declarations |
| `tools` | array\<[Tool Object](#9-tools)\> | No | Complete Tool list within the applicable context of the document |
| `resources` | array\<[Resource Object](#1011-resource-object)\> | No | Complete static Resource list within the applicable context of the document |
| `resourceTemplates` | array\<[Resource Template Object](#1021-resource-template-object)\> | No | Complete Resource Template list within the applicable context of the document |
| `prompts` | array\<[Prompt Object](#11-prompts)\> | No | Complete Prompt list within the applicable context of the document |
| `components` | [Components Object](#171-components-object) | No | Reusable schemas and named primitive examples |
| `tags` | non-empty array\<[Tag Object](#13-tags)\> | No | Document-wide flat tag catalog for primitive categorization |

The optional `$schema` property selects a JSON Schema resource for structural validation and editor tooling. It does not replace the required `mcpdesc` format discriminator.

The document's `protocolVersions` separately declares its MCP protocol coverage.

### 3.3 Optional Sections and Ordinary Collections

Only `mcpdesc`, `info`, and non-empty `protocolVersions` are required at the document root. If an optional section is omitted, the document makes no declaration for it.

<a id="req-omission-not-absence"></a>Unless a property's definition explicitly states otherwise, omission MUST NOT be interpreted as proof that the server does not support, expose, or use the corresponding runtime behavior.

<a id="req-ordinary-collections-non-empty"></a>An optional ordinary declaration collection identified below as non-empty MUST contain at least one entry when present.

<a id="req-ordinary-collections-omitted"></a>A producer MUST omit a non-empty-required collection when it has no entries, and a consumer MUST reject a present empty collection.

The following optional primitive attributes MAY be empty: `icons`, `tags`, `elicitations`, and `examples` on each Tool, Resource, Resource Template, or Prompt; `interactionExamples` on a Tool; `completionExamples` on a Resource Template or Prompt; and `arguments` on a Prompt. For attributes other than `elicitations`, an empty array or map declares no entries, as does omission of the same attribute. This equivalence does not assert that corresponding runtime behavior is absent. In particular, omitted Prompt `arguments` and `arguments: []` both declare no Prompt arguments. The meaning of an empty `elicitations` array is defined in [Section 12.1](12-elicitation.md#121-purpose-and-placement). <a id="req-primitive-attributes-empty-equivalent"></a>Implementations MUST preserve empty values when they serialize, convert between JSON and YAML, or project a declaration that already contains them. Existing item validation, uniqueness, references, protocol-version availability, and scope rules continue to apply.

Info `icons` and stdio transport `args` MAY also be empty. Omission and an empty array both declare no icons or command arguments, respectively; no icons declared does not assert runtime absence. <a id="req-info-icons-stdio-args-empty-equivalent"></a>Implementations MUST preserve these empty values when they serialize, convert between JSON and YAML, or project a description that already contains them.

The non-empty collection requirement applies to:

- Root `transports`, `securitySchemes`, `capabilities`, and `tags`.
- The outer `components` object and each present component namespace map.
- Extension-capability collections.
- Protocol scope arrays and required example-content collections as defined in their respective sections.

This requirement does not constrain the collections allowed to be empty above. It also does not constrain embedded JSON Schemas, specification-extension values, arbitrary literal example values, or transport invocation values. Protocol-native content and annotation collections, including resource-link `icons` in examples, follow their applicable MCP rules.

An empty collection remains valid when its property definition assigns a distinct meaning to emptiness. <a id="req-security-empties-preserved"></a>Implementations MUST preserve `security: []`, `security: [{}]`, and empty scope arrays in Security Requirement Objects.

### 3.4 Primitive List Assertions

Each root primitive list, `tools`, `resources`, `resourceTemplates`, or `prompts`, is independent:

| State | Assertion for the applicable context and protocol versions |
| --- | --- |
| Omitted | No assertion about that list. |
| Empty array | The list is empty. |
| Non-empty array | The listed declarations form the complete list. |

<a id="req-primitive-list-completeness"></a>A present non-empty list MUST be complete for the applicable context and protocol versions. <a id="req-primitive-absence"></a>Omission MUST NOT be interpreted as an empty list or as proof that no runtime context exposes primitives of that kind. A present list is an author assertion, not proof of current server behavior or authorization.

External context determines whether an assertion describes the intended server surface or a single observation, including its authorization context and time. No default interpretation or context field is defined. <a id="req-primitive-list-context"></a>A consumer lacking this context MUST NOT assume a server-wide assertion. <a id="req-primitive-list-security"></a>Consumers making security decisions MUST account for uncertainty in context, freshness, and trust. Discovery does not establish that a Tool was called, a Resource read, or a Prompt retrieved, or that those actions are authorized.

For a server surface, a present list asserts the complete list of that kind within the intended surface. For an observation, it asserts a completed discovery result in that observation context; it does not assert what other contexts or future observations expose. An empty `resources` list concerns static Resource declarations and does not rule out resources available through templates or other mechanisms. An empty `resourceTemplates` list does not rule out static resources.

<a id="req-primitive-list-observation"></a>An observed list MUST be based on a completed listing, including all pages, with sufficient evidence of a consistent result. <a id="req-primitive-list-incomplete-observation"></a>If listing failed, was incomplete, or is known to be inconsistent, the producer MUST omit the field unless another reliable source establishes the list. Completing all pages does not itself guarantee consistency. An empty page does not establish completion; in MCP 2026-07-28 an empty-string `nextCursor` is a valid cursor. <a id="req-primitive-list-pagination"></a>Producers SHOULD follow the applicable MCP pagination rules.

### 3.5 MCP `_meta`

The `_meta` property allows additional metadata on Tool, Resource, Resource Template, and Prompt declarations. It can also appear on supported result, content, Tool Interaction step response, and root objects in named examples.

<a id="req-meta-protocol-version-availability"></a>`_meta` MAY appear only when every protocol version in the effective scope of the containing declaration defines it for the corresponding MCP object.

Metadata in a named example describes only that example. It does not define a reusable metadata schema or require a server to send that metadata.

<a id="req-meta-keys"></a>Each key name, its use, and the value of any reserved key MUST follow the rules of every applicable MCP protocol version. A recognized violation is a document-conformance error.

<a id="req-meta-reserved-prefix"></a>A valid but unrecognized key under an MCP-reserved prefix MUST be preserved and SHOULD produce a warning. Other valid keys MUST be accepted and preserved. A single-version projection MUST preserve `_meta`. It MUST NOT combine metadata from variants that cover different protocol versions.

### 3.6 Carried MCP Values

Named examples carry MCP values in these places:

- `result` in Tool Examples and Tool Interaction Examples;
- `response` in Tool Interaction steps for sampling, elicitation, and roots; and
- `result` in Resource, Resource Template, Prompt, and completion examples.

This includes values reached through component references.

A carried value is validated against the type defined by every MCP protocol version in the containing declaration's effective scope. A type accepts fields it does not list only if its protocol version's TypeScript schema declares or inherits an index signature. Such a type is open; every other type is closed.

<a id="req-mcp-integer-numbers"></a>A field declared as `number` by the protocol version's TypeScript schema is an integer unless the schema annotates it `@TJS-type number`. This matches the JSON Schema that MCP generates from its TypeScript schema.

For each applicable protocol version and each field of a carried value:

1. <a id="req-carried-defined-fields"></a>A field defined by the protocol version MUST satisfy its type. A field required by that version MUST be present.
2. <a id="req-carried-open-preserve"></a>A field not defined by the protocol version MUST be accepted and preserved when its type is open in that version. Implementations MUST NOT apply the meaning that another protocol version gives the same field name. Validators MUST report the warning `result-field-not-defined-by-version` and identify the field and protocol version.
3. <a id="req-carried-closed-reject"></a>A field not defined by the protocol version MUST be rejected when its type is closed in that version.

Example rules in Sections 9.3, 9.4, 10.4, and 11 govern JSON-RPC envelope fields and fields of incomplete workflow forms, such as task or input-required results.

Every result type carried by examples extends the open MCP `Result` in every supported protocol version. Sampling, elicitation, and roots responses extend `Result` through MCP 2025-11-25.

In MCP 2026-07-28, sampling, elicitation, and roots responses are closed input responses. Only the sampling response defines `_meta`.

<a id="req-carried-nested-closed"></a>Nested objects such as content blocks, resource contents, roots, and the `completion` object of a completion result are closed.

Example `result` values are completed results. <a id="req-completed-result-fields"></a>In every protocol version, a present `resultType` MUST be `"complete"`. A present `ttlMs` MUST be a non-negative integer. A present `cacheScope` MUST be `"public"` or `"private"`.

A declaration covering several protocol versions MAY use one example map even when a field is defined by only some of them. Authors MAY instead split the declaration into protocol-scoped variants to avoid the warnings.

Each warning is attributed to one protocol version. The warnings for a document therefore equal the union of warnings for its per-version Effective Protocol Views.

### 3.7 Property Ordering

Property ordering within objects is not significant. <a id="req-property-order"></a>Implementations MUST NOT depend on property or mapping serialization order.

### 3.8 Specification Extensions

Any property whose name matches the pattern `^x-` on the root or another eligible MCP Description-defined semantic object is a specification extension. See [Section 14: Specification Extensions](#14-specification-extensions) for eligibility and exclusion rules.

### 3.9 Additional Properties

<a id="req-closed-objects"></a>Properties not defined in this specification and not matching the `x-` extension pattern MUST NOT appear on the root or another closed eligible semantic object. Implementations MUST reject such unknown properties.

An `x-*` property does not make an otherwise ineligible object extensible.

### 3.10 Example

A minimal valid MCP Description document:

```json
{
  "$schema": "https://mcpdesc.org/schema/mcp-description/0.9.1-rc.1.json",
  "mcpdesc": "0.9.1",
  "info": {
    "name": "chess-rating-server",
    "version": "1.0.0"
  },
  "protocolVersions": ["2026-07-28"]
}
```

This document makes no transport or primitive declarations. Their omission does not assert runtime non-support.
