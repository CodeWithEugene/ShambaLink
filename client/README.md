# Client

This folder holds the public open agentic website for our Open Agentic Web Challenge entry. Everything inside it is served to the public URL judges visit, so treat every file here as public.

The site is built with standard open web technologies, HTML, CSS, JavaScript and JSON, and follows the Minimum Viable Specification for a Worldwide Agentic Web, MVP Profile 0.3.

## What belongs here

- The page interface where visitors and agents interact with the agent network, including loading, empty and error states.
- The interface where visitors configure the LLM provider, model and key (BYOK). Keys stay in the visitor's browser and are never committed or sent anywhere except the provider the visitor chose.
- The published agent files, `agent-manifest.json`, `<network>.network.json` and the `.well-known/` discovery files.
- The site bridge files in `bridge/`, which other agentic websites load to call our shared actions.
- The browser `runtime/` folder, copied unchanged from the agentify-website skill when that skill is used. Never hand edit the runtime.
- Site actions in `site-actions.js`. Each action states its name, purpose, input schema, effect classification and handler, and irreversible actions require a confirmation dialog.
- The network source, `<network>.hocon`, the build output for the network JSON, and `links.json` for named peer links.
- Client tests and the example prompts the site can really answer plus one it must decline.

## What does not belong here

- Server logic, secrets or private API keys. Published instructions and schemas are public by design, so never put secrets in them.
- Model provider keys belonging to the site. This challenge is bring your own key.
- Build output and dependencies, which stay out of version control.

## Starting shape

Adapt it once the site and stack are chosen. Do not create empty folders in advance.

```
client/
|-- README.md
|-- package.json
|-- index.html
|-- <network>.hocon          network source
|-- <network>.network.json   published network definition
|-- agent-manifest.json      public index, front agent and network pointer
|-- agent-mcp.json           MCP descriptor, when the site exposes one
|-- links.json               named peer links
|-- site.js                  page boot and assistant mount
|-- script.js                the site's own page logic
|-- site-actions.js          registered site actions
|-- styles.css
|-- runtime/                 browser runtime, copied unchanged
|-- bridge/                  peer action bridge, built by build_network.mjs
|-- .well-known/             discovery files
|-- src/
|   |-- app/                 boot code, layout and settings
|   |-- features/            one folder per feature, with its components, state, actions and tests inside
|   |-- components/          shared presentational components used in two or more features
|   `-- lib/                 small shared helpers with no framework knowledge
|-- public/                  static assets, images, fonts
`-- tests/                   Node tests and fixtures
```

## Conformance reminders

- `agent-manifest.json` and `<network>.network.json` must be served over HTTPS with CORS headers so other origins can read them.
- The network definition is resolved, data only JSON, with no includes, no environment substitutions and no `TODO` placeholders.
- Reads shared with other sites stay limited to what the public page already shows. Writes always open our page or a confirmation dialog.
- The LLM and key settings panel is offered to the visitor and the visitor's key is never sent anywhere except the selected provider.
- After any change, run the build check and, against a served copy, `check_partner.mjs` from another origin.

## Getting started

This folder is empty apart from this README. Once the stack is chosen, record it here with the exact install and run commands, for example `pnpm install`, `node <skills>/agentify-website/scripts/build_network.mjs <network>.hocon --manifest agent-manifest.json --check` and `node <skills>/agentify-website/scripts/serve_site.mjs . --port 8080`, and note the Node.js 22 or newer requirement.

See the [root README](../README.md) for the challenge brief and submission requirements.
