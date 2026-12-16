# Reference

This folder holds vendored copies of upstream material we read and build against.

## agentic-web

The official starter repo for the Open Agentic Web Challenge, cloned from https://github.com/cognizant-ai-labs/agentic-web on 2026-12-16 at commit `5aa9057dbef821083660eedae26ed507f7c16784`. The `.git` folder was removed so the copy lives inside our repository cleanly.

What it holds.

- `docs/` has the MVP specification, the quickstart, the agentic websites list and the provider guides.
- `skills/agentify-website/` is the agentify-website skill, with its references, templates, scripts (`build_network.mjs`, `serve_site.mjs`, `check_partner.mjs`) and the browser `runtime/`.
- `examples/` has the Marrow Point sites, both plain and agentified.
- `tests/` has the starter repo's own tests.

It is read only reference material. Do not edit files in this copy. When we need the runtime in the site, copy it unchanged into `client/runtime/`. To refresh the copy, delete the folder and clone upstream again.
