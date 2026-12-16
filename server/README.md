# Server

This folder holds everything that runs off the browser for our Open Agentic Web Challenge entry.

The specification requires the agent network to execute in the browser with no server side agent runtime, so a conforming site can be entirely static. Nothing in this folder is needed for a judge to open the site and talk to our agents. It holds the optional services and tools around the site, such as validators, MCP servers and deployment helpers.

## What belongs here

- Optional MCP servers or tool services that our agents or the community can call, with their descriptors kept in step with `agent-mcp.json`.
- Optional helper APIs and shared services, with request validation, rate limits and CORS rules written in the spec for the feature.
- Spec conformance tooling, such as a validator CLI for manifests, networks, actions and CORS. Community tools shared this way count under Potential Impact.
- Rust code, in a workspace under `server/crates/`. The `domain` crate stays pure and easy to test.
- Deployment configuration and build scripts, such as the CORS headers for the public host.
- Server tests, contract fixtures and scripts.

## What does not belong here

- The page code, the published agent files and the runtime, which go in `client/`.
- Real credentials, provider keys or `.env` files. Read configuration from environment variables and never commit keys.
- Anything the browser runtime strictly needs to load the site. If the site stops working without this folder, the design has drifted from the spec.

## Rust on the server

Rust is the primary language for server side services and tools. The workspace lives in `server/crates/`. Use `cargo fmt`, `cargo clippy -- -D warnings`, `cargo nextest`, `cargo deny`, `cargo audit` and the coverage floor before merging, as section 6 of `AGENTS.md` says. The agent network itself stays declarative JSON and the browser runtime stays standard JavaScript.

## What the spec expects from the host

- HTTPS hosting with CORS headers on the public agent files, so another origin can fetch our manifest, network and bridge.
- A `runtime` that loads the network and runs the front agent in the visitor's browser.
- Public paths that are stable, since other sites link to our network URL.

## Getting started

This folder is empty apart from this README. Once the stack is chosen, record the exact install and run commands here, the environment variables needed and how to run the tests.

See the [root README](../README.md) for the challenge brief and submission requirements.
