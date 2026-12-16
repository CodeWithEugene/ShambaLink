# Glossary

The vocabulary of the Open Agentic Web Challenge, with the source that owns each term.

| Term | Meaning |
| --- | --- |
| Agent network | A named portable graph of agents with instructions, invocation schemas and available tools. Published as resolved HOCON or JSON. Source, spec 1.2 |
| Agent site | A web origin or subpath that publishes one or more networks and the public files needed to run them. Source, spec 1.2 |
| Front agent, `front_man` | The public entry point of a network. Other agents support it but are not external entry points. Source, spec 1.2 |
| Caller site | The site and browser runtime handling the visitor's session. Source, spec 1.2 |
| Peer site, partner | A second agent site whose network the caller loads and runs in the visitor's browser after consent. Source, spec 1.2 |
| HOCON | The canonical authoring format for a Neuro SAN network. A superset of JSON. Source, spec 2 |
| `.network.json` | The resolved, data only JSON network file a site publishes. Built from the `.hocon` by the build script. Source, spec 2.2, bundle and hosting |
| `agent-manifest.json` | Public index that names each network, its `front_man`, the network file, the router, the peer policy and the actions. Source, spec 3.3 |
| `links.json` | Optional named peer links, so a network can call a partner by a short name. Source, spec 3.3, linking reference |
| `.well-known/` | Optional discovery files. Extra fields and files are allowed. Source, spec 3.3, discussion 54 |
| `agent-mcp.json` | Generated MCP descriptor when the site exposes MCP tools. Source, bundle and hosting |
| `bridge/` | The peer action bridge. `bridge/action-bridge.html` is loaded in a hidden frame on the caller side. `bridge/bridge-actions.js` chooses the actions shared with other sites. Source, linking reference |
| Runtime | The JavaScript that loads, validates and runs the network in the visitor's browser, enforces limits, renders UI and handles tools. The skill ships a reference runtime derived from nsdeploy. A site may write its own. Source, spec 3.1, runtime README |
| Site action | A capability owned by the site, registered with the runtime. It has a name, purpose, JSON Schema input, effect classification and handler. Source, spec 1.2, 3.1, site actions reference |
| Effect class, `read`, `write`, `irreversible` | The site's declaration of what an action does. Reads and undoable writes run at once. Irreversible actions must ask first. The model cannot change the mark. Source, site actions reference, spec 3.1 |
| `website_<name>` tool | The name the runtime gives a site action when an agent lists it, for example `website_place_order`. Source, runtime README |
| Toolbox agent | A `{"name": "website_x", "toolbox": "website_x"}` entry the build adds to the network for a site action. Source, runtime README |
| `sly_data`, private context | Structured data carried beside an invocation, outside chat text. Deny by default across sites. Allow rules must name fields. Never `true` or `*`. Source, spec 1.2, 2.1, 5 |
| `allow.to_downstream`, `allow.to_upstream` | The allow rules that name which private fields may travel toward a peer or back from it. Source, spec 2.1, linking reference |
| Consent card | The dialog that names an external origin, the purpose and the request before the first contact, or once per agent. Source, spec 3.2 |
| Confirmation dialog | The dialog that shows the destination and arguments before a write or irreversible action. Source, spec 3.1 |
| BYOK, bring your own key | The default posture where the visitor chooses the router, model and key, and pays for the model calls. Source, spec 4 |
| LLM router | A site provided or visitor selected inference service. The reference uses OpenAI compatible endpoints. Source, spec 1.2, 4 |
| Publisher funded default | A site funded default router or proxy, allowed by the spec, with the key server side and rate limits. The BYOK path must never be replaced by the publisher key. Source, spec 4, forum 46134, discussion 191 |
| `publisher_funded` | Manifest flag marking the default `base_url` as paid for by the site. Source, bundle and hosting |
| `byok_router` | The router URL used when the visitor brings a key. Must differ from the publisher funded path. Source, manifest fields |
| CORS | Cross origin resource sharing. The public agent files must allow browser reads from other origins, usually `Access-Control-Allow-Origin: *`. Source, spec 3.3, 3.4 |
| CSP | Content security policy. Needed for the sandbox worker and recommended for the page. Source, bundle and hosting |
| Trusted Types | A browser feature the reference runtime supports. Site code that writes HTML goes through `trustedHtml`. Source, bundle and hosting, runtime |
| MCP | Model Context Protocol. The spec baseline for tools and data. An agent may call an MCP server, and a site may expose one. Source, spec 2.1, 3.3 |
| WebMCP | A future integration in the spec extension list. Not yet supported by sites built with the skill. Source, spec 7, README FAQ |
| A2A Agent Card | An optional published card. Source, spec 3.3, README FAQ |
| Coded tool bundle | An optional self contained JavaScript module run in an isolated browser Web Worker. Must be declared in the manifest as `coded_tools.bundle`. Runs with a CSP header on the host and on the caller. No network access. Public code. Source, spec 2.2, 3.3, forum 46155 |
| Link slot | A named peer binding supplied at runtime through `onLinkRequired`. Supported by the spec as a caller owned binding. Source, discussion 44 |
| `demo_mode` | A Neuro SAN mode that makes up answers. Not allowed for a real entry. Source, network design reference |
| CRUSE | A Neuro SAN mechanism for forms and tables in chat, supported by the runtime. Source, runtime README, spec 6 |
| Neuro SAN | Cognizant open source multi agent framework. The canonical network format follows its HOCON reference. Source, spec 2, repo |
| Neuro SAN Studio | Hosted design tool for Neuro SAN networks, BYOK. Reported down on 15 December. Source, README, issue 243 |
| Otari | Mozilla open source LLM gateway and router. Hosted at `https://api.otari.ai/api/v1`, EU at `https://eu.api.otari.ai/api/v1`. Source, otari docs |
| NANDA Index | MIT NANDA registry where agents find and verify each other. Source, challenge resources |
| nsdeploy | Cognizant AI Lab browser runtime the reference runtime derives from. Source, runtime README |
| Arbiter | Cognizant's deterministic intermediary for agent negotiation, where code enforces the mandate and the sealed bid and a human approves settlement. Source, Cognizant AI Lab blogs |
| Cailville | Cognizant's demo town of agentic business sites, including Seabreeze Inn. Source, negotiation blog |
| Stage One | Pass or fail conformance check. Source, rules, office hour |
| Stage Two | Four equally weighted scoring criteria. Source, rules |
| Conformance check | The validator, promised before the deadline, that participants and judges run. Drafted in PR 224. Source, README, forum 46157 |
| `data-agent-check` | Attributes that mark the chat input, send button and other controls for the page check. Source, conformance README, PR 224 |
| Devpost | The submission platform. Registration, drafts, final submission, updates, forum. Source, rules |
| Davos | World Economic Forum Annual Meeting, where winners are expected to be announced in January 2027. Source, worldwideagenticweb.org |
