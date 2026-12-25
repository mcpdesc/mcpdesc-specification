# Design-First Guide to Elicitations

This guide shows how to describe possible elicitation interactions in an MCP Description document.

## The Description and the Runtime

MCP handles elicitation dynamically:

- A client discovers Tools with `tools/list`.
- The MCP Tool definition has no standard field that says whether a Tool may ask the user for input during `tools/call`.
- If the server needs input, it can request an elicitation while processing the call, provided the client supports that mode.

MCP Description adds two fields:

- `elicitations` describes interactions that may be needed when using a Tool. A declaration gives its purpose, mode, message, and, for form mode, response schema. It does not say that the interaction happens on every call.
- `interactionExamples` shows one possible path through a Tool call, including client input and response. A step may refer to a declaration by name. The example does not define the MCP wire exchange.

This guide uses a Tool that creates an issue. The assignee is optional, but the server may ask for one when the project requires an owner.

The examples describe an intended design, not observed server behavior. No `clientRequirements` is needed because elicitation is conditional.

## Legacy Protocol Versions: Capability at Initialization

MCP 2024-11-05 and 2025-03-26 do not define elicitation. MCP 2025-06-18 adds form mode. MCP 2025-11-25 supports form and URL modes.

In these MCP protocol versions, the client declares its supported modes in `initialize`. The Tool returned by `tools/list` has no standard elicitation field. The MCP Description can still document a possible interaction:

```yaml
mcpdesc: 0.9.1
info:
  name: issue-service
  version: 1.0.0
protocolVersions:
  - "2025-11-25"
tools:
  - name: create_issue
    description: Create an issue; an owner may be needed by the selected project.
    inputSchema:
      type: object
      properties:
        title:
          type: string
        assignee:
          type: string
      required: [title]
      additionalProperties: false
    elicitations:
      - name: choose_assignee
        mode: form
        when: The project requires an owner and assignee was not supplied.
        message: Who should own this issue?
        requestedSchema:
          type: object
          properties:
            assignee:
              type: string
          required: [assignee]
        onDecline: Create the issue without an owner if the project permits it.
        onCancel: Do not create the issue.
    interactionExamples:
      assign_to_sam:
        input:
          title: Fix export
        steps:
          - type: elicitation
            declaration: choose_assignee
            request:
              mode: form
              message: Who should own this issue?
              requestedSchema:
                type: object
                properties:
                  assignee:
                    type: string
                required: [assignee]
            response:
              action: accept
              content:
                assignee: sam
        result:
          content:
            - type: text
              text: Created issue 142, assigned to sam.
```

At initialization, the client declares form support:

```json
{
  "method": "initialize",
  "params": {
    "capabilities": {
      "elicitation": {
        "form": {}
      }
    }
  }
}
```

The runtime exchange is separate from the description:

1. The client calls `create_issue` with a title and no assignee.
2. If the project requires an owner, the server sends `elicitation/create`. Otherwise, it may finish the call without asking.
3. The client shows the request and returns `accept`, `decline`, or `cancel`. An accepted form includes the user's answer in `content`.
4. The server uses the response and completes the Tool call.

An `interactionExamples` step describes the interaction. It is not a packet capture and does not include JSON-RPC identifiers, transport details, retries, or timing.

## Modern Protocol: Capability on Each Request

MCP 2026-07-28 puts client capability information in request metadata.

A client declares supported elicitation modes in `_meta.io.modelcontextprotocol/clientCapabilities` on each request. If a Tool call needs more input, the server can return `input_required` with an `elicitation/create` request. The client gathers the response and retries the call with `inputResponses` and any `requestState` from the server.

The MCP Description remains static. Here is the same Tool for this protocol version:

```yaml
mcpdesc: 0.9.1
info:
  name: issue-service
  version: 1.0.0
protocolVersions:
  - "2026-07-28"
tools:
  - name: create_issue
    description: Create an issue; an owner may be needed by the selected project.
    inputSchema:
      type: object
      properties:
        title:
          type: string
        assignee:
          type: string
      required: [title]
      additionalProperties: false
    elicitations:
      - name: choose_assignee
        mode: form
        when: The project requires an owner and assignee was not supplied.
        message: Who should own this issue?
        requestedSchema:
          type: object
          properties:
            assignee:
              type: string
          required: [assignee]
        onDecline: Create the issue without an owner if the project permits it.
        onCancel: Do not create the issue.
    interactionExamples:
      assign_to_sam:
        input:
          title: Fix export
        steps:
          - type: elicitation
            declaration: choose_assignee
            request:
              mode: form
              message: Who should own this issue?
              requestedSchema:
                type: object
                properties:
                  assignee:
                    type: string
                required: [assignee]
            response:
              action: accept
              content:
                assignee: sam
        result:
          resultType: complete
          content:
            - type: text
              text: Created issue 142, assigned to sam.
```

This shows the elicitation capability metadata on a `tools/call`. A real request also includes the other required MCP metadata:

```json
{
  "_meta": {
    "io.modelcontextprotocol/clientCapabilities": {
      "elicitation": {
        "form": {}
      }
    }
  }
}
```

If the server needs an owner, its response can contain:

```json
{
  "result": {
    "resultType": "input_required",
    "inputRequests": {
      "assignee": {
        "method": "elicitation/create",
        "params": {
          "mode": "form",
          "message": "Who should own this issue?",
          "requestedSchema": {
            "type": "object",
            "properties": {
              "assignee": { "type": "string" }
            },
            "required": ["assignee"]
          }
        }
      }
    },
    "requestState": "opaque-server-state"
  }
}
```

After the user accepts, the client retries with the response under the same request key. The retry uses a new JSON-RPC identifier and includes `requestState` if the server supplied it:

```json
{
  "method": "tools/call",
  "params": {
    "name": "create_issue",
    "arguments": { "title": "Fix export" },
    "inputResponses": {
      "assignee": {
        "action": "accept",
        "content": { "assignee": "sam" }
      }
    },
    "requestState": "opaque-server-state"
  }
}
```

The server then returns the completed Tool result. It must not send a mode the client did not advertise. The Tool design should describe what happens if the client cannot support the interaction.

Do not put `requestState`, JSON-RPC identifiers, or other per-call data in the MCP Description. They belong to the runtime exchange.


## Choosing the `elicitations` Value

Use these meanings for each Tool and its protocol scope:

| `elicitations` value | Design-first meaning |
| --- | --- |
| Omitted | The description makes no claim about whether MCP elicitation may occur. |
| `[]` | No execution path in this context and protocol scope uses MCP elicitation. |
| Non-empty | The listed interactions may occur. Other interactions may occur too. |

Do not infer `[]` from `tools/list`, missing metadata, an unsupported client, or executions where no elicitation happened. If you cannot confirm that no path uses elicitation, omit the field.

An interaction example that contains an elicitation step conflicts with `elicitations: []`, even if the step does not name a declaration. This is separate from `clientRequirements`, which describes capabilities every client must have to use the Tool.

## References

- [MCP Description Section 9.4: Tool Interaction Examples](../sections/09-tools.md#94-tool-interaction-examples)
- [MCP Description Section 12: Elicitation Declarations](../sections/12-elicitation.md)
- [MCP Description Section 8.5: Primitive Client Capability Requirements](../sections/08-capabilities.md#85-primitive-client-capability-requirements)
- [MCP 2025-11-25 elicitation](https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation)
- [MCP 2025-11-25 tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)
- [MCP 2026-07-28 elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation)
- [MCP 2026-07-28 tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)