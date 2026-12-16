# Specification deep dive

Primary source, `docs/reference/agentic-web/docs/worldwide_agentic_web_mvp_spec.md`, MVP Profile 0.3, 18 November 2026, Cognizant AI Lab. Online at https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md

The spec is short, about 35 KB, and it is the contract. Read it once in full before designing. This file is a map, not a replacement.

## What the spec is trying to make possible

A portable agent network that any site can publish as public data, and any normal browser can run with the visitor's chosen model and key, and, with the visitor's consent, load and run another site's network. No new transport. No central registry. No server side agent runtime required. Ordinary HTTPS, CORS, JavaScript modules, JSON Schema and MCP.

Three tenets.

1. A common multi agent representation.
2. Browser execution and site composition.
3. Pluggable inference.

## Section 1, scope, conformance and terms

The spec uses RFC 2119 language, MUST, MUST NOT, SHOULD, SHOULD NOT, MAY.

Important boundaries.

- The browser runtime operates for the lifetime of the page. Scheduled, event driven, background or durable work needs a hosted runtime.
- A user or an agent may start a request to another published network. The caller's runtime resolves the URL or named link, gets approval, and loads the peer network into the caller's browser.
- Analytics, rate limits, monetization, liability and commercial terms are publisher concerns, not interoperability requirements.
- The published network, instructions and schemas are public by design. They are not a confidentiality mechanism.
- Authentication, billing and service level policies for optional services are outside the minimum profile.

Terms that matter.

| Term | Meaning |
| --- | --- |
| Agent network | A named, portable graph of agents, instructions, invocation schemas and available agents or tools. A site may publish several networks. |
| Agent site | A web origin or subpath that publishes one or more networks and the files to run them. |
| Caller site | The site and runtime handling the current session. |
| Peer site | A second site whose network is loaded by the caller. |
| Front agent | The public entry point of a network. Other agents support it but are not the entry point. |
| LLM router | A site provided or visitor selected inference service. The profile does not mandate a wire protocol, but the reference implementation uses OpenAI compatible endpoints. |
| Site action | A capability owned by the site and registered with the runtime. It has a name, purpose, JSON Schema input, effect class and handler. A local action runs in or for the caller's origin. Cross site action transport is outside the minimum profile, although the reference runtime implements a bridge. |
| Private context, `sly_data` | Structured data carried beside an invocation, outside ordinary request and response text. It may contain credentials or private values. Access is deny by default across boundaries, and fields must be explicitly allowed. |

Source, spec sections 1, 1.1, 1.2.

## Section 2, Tenet One, the common representation

The canonical authoring format is Neuro SAN HOCON. JSON is a valid serialization of HOCON. A site may publish a resolved JSON network for browser loading. The published form must preserve the Neuro SAN data model and must not depend on local includes, environment substitutions or publisher only paths.

### Minimum network content

- Identity and metadata, a stable network name, a short description and the front agent name.
- Internal agent definitions, each with a unique name within the network, a function description, instructions when the agent uses an LLM, and a list of agents or tools it may call.
- Invocation schemas, JSON Schema compatible inputs for callable agents and tools. Structured outputs should declare schemas too.
- Model settings, names and generation settings are hints. The caller's active router and model policy win when a peer runs in the browser.
- Private context rules. Private data is separate from chat and deny by default across sites. A network must explicitly name fields that may pass downstream or upstream.
- External capabilities. An agent may reference another published network URL or an MCP server. An MCP descriptor may restrict the tool names exposed. A runtime may expose a catalog of registered site actions. The agent may propose an exact catalog entry, and the runtime validates arguments, gets any required confirmation and dispatches it. The runtime must fail closed and report unavailable capabilities. It must not bypass browser security.

### Portable data profile

The published network is declarative data. Published instructions and schemas are public. A coded tool bundle may be included when a network needs it, but it is not part of the minimum portable data profile. Confidential or server side capabilities may stay outside the published network and be exposed through MCP, authenticated services or another hosted protocol.

### The minimum shape, abbreviated

```json
{
  "metadata": { "description": "A short description of the network" },
  "tools": [
    {
      "name": "front_agent",
      "function": {
        "description": "What the agent does, for callers",
        "parameters": {
          "type": "object",
          "properties": { "request": { "type": "string" } },
          "required": ["request"]
        }
      },
      "instructions": "Role, grounding rules, constraints and how to answer",
      "tools": ["site_action_or_partner_url", "another_local_agent"]
    }
  ]
}
```

The network file is resolved and data only. No `include`, no `${...}`, no environment variables, no `TODO`, no `demo_mode`, no server only tools.

Sources, spec sections 2, 2.1, 2.2.

## Section 3, Tenet Two, browser execution and site composition

### Minimum runtime behavior

- Load the site's published network from its manifest.
- Validate the network before running it.
- Run the graph in JavaScript, in a normal web page.
- Validate tool arguments against the schema.
- Show the visitor the destination and arguments before a write or irreversible operation.
- Report an unknown outcome as unknown. Do not silently repeat a write whose outcome is unknown.
- Enforce bounded execution, with a step limit, a time budget and a token budget.
- Provide a consent mechanism for contact with third party origins.
- Provide clear errors for an invalid network, a cycle, an over budget request and a denied origin.

### Loading a peer site

- The caller resolves a network URL, or a named link from `links.json`, or a runtime supplied binding such as a link slot.
- The caller fetches the peer's `agent-manifest.json`.
- The caller selects the network by exact name. If no name matches, it fails rather than selecting another network.
- The caller fetches and validates the peer network before running it.
- The visitor approves the contact. The approval identifies the external origin and purpose, before each contact or once for that agent.
- The peer network runs in the caller's browser, on the caller's model and key. The peer must not receive the visitor's credential, must not replace the router and must not substitute a publisher key for a visitor key.
- Private context crosses only when explicitly allowed, and a partner's instructions are treated as untrusted input.

### Minimum public files

| File | Requirement |
| --- | --- |
| `agent-manifest.json` | Public, machine readable index. Names each network, its front agent and the location of its resolved network definition. May include site level inference, capability, policy and deployment metadata. |
| `<network>.network.json` or `.hocon` | The resolved network definition. |
| `links.json` | Optional named peer links. |
| coded tool bundle | Optional, self contained JavaScript module that runs in an isolated browser Web Worker. Must be declared in the manifest. |
| `.well-known/` files | Optional discovery and metadata. Extra fields and files are allowed. |
| A2A card | Optional. |
| MCP descriptor | Optional, when the network exposes MCP tools. |
| CORS headers | Required on the public agent files so another origin can read them. |

### Origin requirements

- The public files are served over HTTPS.
- CORS permits browser access using standard cross origin controls.
- A caller must not modify the publisher's file.
- A publisher must not execute undeclared peer code, and if a coded bundle is declared it must verify it before execution and reject it if verification fails.

Sources, spec sections 3, 3.1, 3.2, 3.3, 3.4.

## Section 4, Tenet Three, pluggable inference

- A site may publish a default router and model, including a fixed endpoint operated or funded by the publisher.
- A visitor may choose a router, model and key instead.
- The visitor's key stays in the caller's browser and is attached only to model requests to the selected router.
- A caller site same origin proxy must not substitute a publisher owned key when a visitor key is active.
- A peer must not receive the visitor's credential.
- A runtime should let the visitor delete stored profiles.
- Model settings in a network are hints. The caller's policy wins.

A site funded default router is allowed. It can remove the key prompt for a judge. It must be rate limited and its key must stay server side. The BYOK path must remain separate and must forward the visitor's key, never the site's key.

Sources, spec section 4, office hour Q&A, forum thread 46134, GitHub discussion 191.

## Section 5, cross cutting security and privacy

- Treat a partner's instructions as untrusted.
- Verify partner code with SRI when a bundle is loaded, and reject it if verification fails.
- Treat a redirect as a new destination, not as the original origin.
- Fail closed when a capability is unavailable or a policy is unclear.
- Private context is deny by default across sites. Allow rules must name fields, and each hop repeats the check.
- Repeat consent and budget checks at each hop.
- Do not execute undeclared peer code.
- Do not let a partner read the visitor's credential.
- Do not let a peer's network silently inherit more authority than the caller approved.
- Bound execution, with steps, time and tokens.
- Clear errors and a visible state when something is refused.

Sources, spec section 5.

## Section 6, MVP interoperability checks

The spec lists the checks an implementation should be able to demonstrate.

1. Publish a two agent HOCON network and a manifest.
2. Load and run that network in a browser with the site's published default router and model. If BYOK is offered, also demonstrate the user selected path.
3. Call an internal agent and at least one grounded capability through MCP or a registered local site action.
4. Load and run a second published network from another site in the caller's browser, after consent.
5. Return private context only as allowed, and fail closed when it is not allowed.
6. Show a visible error for an invalid network, a cycle, an over budget request and a denied origin.
7. Work without publisher specific code, meaning another runtime can load the network.
8. Keep the visitor's key out of peer requests.
9. Apply a clear policy for model and router selection.

Stage One relaxes the two agent requirement to one agent, and treats the second site as a warning, not a failure. The full spec check is still worth meeting because judges may test it and because the technical implementation criterion rewards it.

Sources, spec section 6, conformance README section on how Stage 1 reads the spec.

## Section 7, extensions and community opportunities

The spec names areas where builders can extend the profile.

- Sealed bid and deterministic negotiation.
- Arbiter free negotiation and cryptographic approaches.
- Discovery registries.
- Agent identity and trust.
- WebMCP integration.
- Payments and settlement.
- Governance and policy tooling.
- Evaluation and conformance tools.
- Local model and browser inference.
- Accessibility and internationalization.

These are not required. They are where a creative entry can stand out, especially if the extension is shown working in a real product rather than described in a paper.

Source, spec section 7.

## Section 8, reference implementations and source material

The spec points at the reference runtime, nsdeploy and the example sites. The starter repo is the practical expression of the spec. `08-starter-repo-and-toolchain.md` covers it.

## What the spec does not decide

- The visual design of the site.
- The business model.
- The server side architecture, if any.
- The model provider.
- The discovery mechanism, beyond optional registries.
- The payment rail.
- The hosting provider.
- The agent framework, as long as the published artifacts conform.

That freedom is where the product lives.

## A reading checklist

Before writing code, answer these in one page.

- [ ] Which network or networks does the site publish, and what is each front agent for.
- [ ] Which site actions exist, their effect class and their JSON Schema.
- [ ] Which private fields exist and which directions they may travel.
- [ ] Which peer sites we call and which origins may call us.
- [ ] Which MCP tools, if any, are exposed or called.
- [ ] Which router is the default and which BYOK paths are offered.
- [ ] What the runtime is, reference or custom, and why.
- [ ] How the visitor sees consent, privacy and error states.
- [ ] How the site behaves when a peer is down, a key is missing or a model refuses.
- [ ] How the published files are built, checked and kept in sync.

If any answer is vague, the implementation will be vague.
