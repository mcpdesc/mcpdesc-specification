# Frequently Asked Questions

This FAQ explains MCP Description. It does not restate or modify MCP runtime requirements. For runtime behavior, use the normative MCP specification for the applicable protocol version. MCP Description complements those specifications with a static, portable description format.

## Purpose

### What is an MCP Description?

An MCP Description is a JSON or YAML document that statically describes an MCP server surface: identity, protocol coverage, transports, capabilities, Tools, Resources, Resource Templates, Prompts, security requirements, and related documentation metadata.

It supports offline discovery, documentation, design review, governance, testing, and description-driven development without requiring a live server connection.

### Does MCP Description override the MCP specification?

No. The normative MCP specification for each declared protocol version defines MCP types, runtime behavior, negotiation, requests, responses, and security requirements. MCP Description governs only the description document and its projection, merge, validation, and supplemental static metadata.

When MCP Description reuses an MCP field or type, that field retains the semantics and protocol version applicability defined by MCP. If a description conflicts with the applicable MCP specification or with observed runtime behavior, the description does not change the protocol or the server; it is inaccurate and should be corrected.

See [Relationship to MCP](relationship-to-mcp.md).

### Why not inherit and extend Tool, Resource, and Prompt definitions from the MCP schema?

MCP Description aligns with the MCP primitive types, but the two schemas serve different purposes:
- An MCP schema defines runtime values for one protocol version;
- an MCP Description can describe several protocol versions, adds static metadata such as security, tags, examples, and client requirements, and permits local reusable components.

Some differences are alternatives rather than additions: for example, mcpdesc Tool schemas may use a `$componentRef`, which cannot satisfy MCP's required inline `inputSchema` merely by composing the schemas with `allOf`.

Keeping the schemas independent also gives each stable mcpdesc release an immutable, offline-usable validation contract.

New MCP fields are reviewed for static meaning, protocol version applicability, projection, and compatibility instead of being accepted automatically.

Stronger machine-verifiable alignment remains valuable, especially through upstream schema-diff checks and validation of projected native MCP values against pinned MCP schemas.

See [Relationship to the MCP Primitive Schemas](relationship-to-mcp-schemas.md) for the field-by-field comparison, tradeoffs, and potential improvements.

### Why not just use OpenAPI?

OpenAPI describes HTTP APIs. MCP Description describes MCP servers using MCP-native concepts such as Tools, Resources, Resource Templates, Prompts, capabilities, and protocol-version scopes. It also supports MCP transports that are not HTTP APIs.

MCP Description adopts familiar description patterns where they fit, including server identity, reusable security schemes, and extensions, but it is not an OpenAPI replacement or profile. Use the format that describes the interface being documented; a service exposing both HTTP APIs and MCP may publish both. See [Comparison with OpenAPI](comparison-with-openapi.md).

### Is an MCP Description guaranteed to be complete or current?

No. A description represents its declared server surface and may be authored from design metadata, generated from a runtime observation, or assembled from both. An observation can cover only the protocol version, authorization context, and server state that were actually observed.

Omitted primitives do not prove that no other protocol version or runtime context exposes them. Producers may use documented specification extensions to identify generation or observation metadata, while consumers assess freshness or authority under external policy.

## Versions and Views

### What is the difference between `mcpdesc` and `protocolVersions`?

`mcpdesc` selects the MCP Description specification used to validate the document. `protocolVersions` lists the MCP protocol versions described by the document. These are independent version dimensions.

For example, one document conforming to MCP Description 0.9.1 can describe both MCP 2025-11-25 and MCP 2026-07-28.

### What is the difference between `$schema` and `mcpdesc`?

`$schema` identifies one structural JSON Schema resource for editor tooling and instance-shape validation. `mcpdesc` identifies the MCP Description format and conformance version of the instance document itself.

For a stable release such as v0.8.0, the `$schema` value is `https://mcpdesc.org/schema/mcp-description/0.8.0.json`.

### How can one document describe multiple MCP protocol versions?

The root `protocolVersions` declares total coverage. Transports, Capabilities Objects, Tools, Resources, Resource Templates, and Prompts can narrow their applicability with their own `protocolVersions`.

Omitting a declaration-level scope means that the declaration applies to its complete parent scope; it does not mean that applicability is unknown. When a field or primitive differs between MCP protocol versions, use separate declarations with disjoint scopes rather than combining incompatible shapes.

### How should a consumer use a multi-version description?

Select one declared MCP protocol version and produce its Effective Protocol View. The view retains only declarations applicable to that protocol version, removes redundant declaration scopes, and is validated as an ordinary single-version MCP Description.

An Effective Protocol View is still a static description. It does not perform MCP runtime version negotiation and does not replace the selected protocol version's MCP rules.

### Can descriptions from different protocol versions be merged?

Yes, when they describe compatible views of the same logical server. Merge tooling should compare per-protocol-version Effective Protocol Views, preserve differing declarations as disjoint variants, and report conflicts rather than guess. Inputs covering the same protocol version must be semantically equivalent for that protocol version.

## Creating Documents

### What is the minimum valid document?

A document needs `mcpdesc`, `info` with `name` and `version`, and a non-empty `protocolVersions` array. Transports and Tool, Resource, Resource Template, and Prompt collections are optional. When transports are present, they collectively cover every declared protocol version. See [the minimal example](../examples/minimal.yaml).

### Do I have to write it by hand?

No. An MCP Description may be:

- hand-authored in a JSON or YAML editor;
- generated from implementation metadata, code annotations, or configuration;
- captured from a running server; or
- assembled from multiple authoritative sources.

Generation does not make a description complete or authoritative. Generators must not infer unobserved protocol versions, primitives, authorization policy, or behavior.

### How is an MCP Description validated?

Use the schema for the declared `mcpdesc` version and apply that version's semantic validation rules. Schema validation alone cannot enforce cross-object rules such as protocol coverage, scoped uniqueness, protocol-version-specific fields, security references, or example consistency.

For MCP Description 0.9.1, add `"$schema": "https://mcpdesc.org/schema/mcp-description/0.9.1-draft.1.json"` for editor support and use a conforming semantic validator for complete validation. Offline validators may bundle that canonical schema locally; network retrieval is optional. See [Known Implementations](../../implementations.md) for available libraries and tools.

### Should a consumer automatically retrieve any `$schema` URL it sees?

No. `$schema` helps select a structural schema, but a consumer should not fetch arbitrary URLs from untrusted documents without an explicit network policy. Implementations that allow retrieval should restrict schemes and destinations, bound redirects and response sizes, validate media type and schema structure, and apply normal SSRF and cache-safety controls.

### What file extension should be used?

The recommended JSON extension is `.mcpdesc.json`. The recommended YAML extensions are `.mcpdesc.yaml` and `.mcpdesc.yml`, with `.mcpdesc.yaml` preferred. JSON and restricted YAML are equally conforming when supported by the producer and consumer.

The recommended media types are `application/mcp-description+json` and `application/mcp-description+yaml`. The project-specific YAML media type is not registered by RFC 9512; generic tooling should use the registered `application/yaml` media type when the project-specific type is unavailable or inappropriate.

## Supplemental MCP Description Metadata

### Why is the Capabilities Object closed when MCP `ServerCapabilities` is open?

MCP keeps `ServerCapabilities` open so runtime clients can tolerate capabilities introduced by later protocol versions or other implementations. MCP Description is a static documentation and contract format: accepting arbitrary capability properties would leave their schema, meaning, protocol version applicability, and compatibility behavior undefined.

The MCP Description Capabilities Object therefore defines a closed set of properties with explicit extension mechanisms. Use `experimental` for experimental non-standard MCP capabilities, `extensions` for namespaced MCP protocol extensions, and eligible `x-*` properties for MCP Description metadata. These mechanisms let tooling preserve extension data without treating an unknown property as a documented, interoperable capability.

A capture tool that observes an unknown top-level MCP capability cannot silently relabel it. It should preserve it through the applicable MCP mechanism when that classification is known, or report that the capability cannot be represented faithfully.

### What do static security requirements mean?

They describe authorization requirements known to the document author. They do not acquire tokens, enforce access, predict authorization-filtered discovery, or override the applicable MCP authorization specification.

Within MCP Description, a primitive `security` value replaces a selected transport's value, which replaces root `security`. Omission inherits, `security: []` clears inherited requirements, and `security: [{}]` includes an explicit anonymous alternative.

### What does `clientRequirements` mean?

It is a non-empty, protocol-version-specific declaration of unconditional minimum client capabilities needed to call a Tool, read a Resource or concrete Resource Template URI, or get a Prompt. All entries are required together. It does not apply to listing, inherit from root server capabilities, follow automatically from an Elicitation Declaration, or satisfy authorization.

Use protocol-scoped primitive variants when requirements differ by MCP protocol version. Unknown or experimental requirements are preserved; generic tooling should report compatibility as indeterminate when it lacks matching semantics rather than assuming support.

### Do Tool, Resource, or Prompt examples define runtime behavior?

No. Named examples are MCP Description metadata for documentation, contract tests, and deterministic mocks. They do not alter MCP schemas, guarantee live results, establish freshness, or define a default runtime response.

Tool examples pair one complete input with a completed Tool Result. Static Resource examples use the Resource URI as the implicit read input; Resource Template examples record the exact concrete RFC 6570 expansion. Consumers must not execute Tools or dereference Resource URIs merely because an example exists.

Prompt examples pair one complete `prompts/get` argument map with one completed Prompt result. An omitted `arguments` property and `arguments: {}` both represent a no-argument invocation. Consumers must not treat any example as proof that a live server will return identical messages.

Prompt and Resource Template `completionExamples` are likewise illustrative metadata. They pair one selected completion target, optional prior arguments, and one completed native completion result; they do not assert capability advertisement, authorize a candidate, or promise stable ordering, totals, or future availability.

### What is the difference between `$componentRef` and JSON Schema `$ref`?

`$componentRef` is an MCP Description Reference Object that points only to a typed value under the same document's root `components` object. It replaces a complete supported schema or named example value before the containing use site's rules are applied. It does not merge with sibling fields, select a subschema, or compose with its target, and it never retrieves another document.

JSON Schema `$ref` is an applicator inside an embedded schema. It can reference local or external schema resources by URI, works with `$id`, `$anchor`, and `$dynamicRef`, and can participate in `allOf`, `anyOf`, `oneOf`, recursive schemas, and other features of the applicable dialect. Adjacent schema keywords are also allowed when that dialect permits them. Neither spelling is accepted as a substitute for the other.

The separate spelling prevents an object such as `{ "$ref": "..." }` from changing meaning depending on whether MCP Description or JSON Schema is processing it. The local-only rule is an additional 0.9.1 scope decision: external MCP Description references would require document identity, base-URI, loading, trust, bundling, and cycle rules. It does not reduce JSON Schema's expressiveness inside Tool or Elicitation schemas.

### Can custom metadata be added?

Yes. Properties beginning with `x-` on the root or another explicitly eligible MCP Description semantic object are specification extensions. Unrecognized extensions are ignored for core interpretation and should be preserved when round-tripping. Extensions cannot override MCP or MCP Description requirements, and their authors should publish their schema, semantics, versioning policy, and eligible object locations. See the [Vendor Extensions Guide](vendor-extensions-guide.md).
