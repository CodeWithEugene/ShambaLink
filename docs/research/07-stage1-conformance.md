# Stage One conformance

Stage One is pass or fail. It is the first thing that can remove an entry. This file records what is known about the checks, what is not checked, and how to prepare.

## Status of the official validator

Confirmed.

- The starter repo README says a validation script will be in the repo before the challenge deadline.
- Participants and judges will run the same script.
- The official script was not in the repo as of 16 December 2026.
- The agentify skill scripts, `build_network.mjs --check` and `check_partner.mjs`, are build and test helpers. They are not the official Stage One check. They are useful, but stricter than the spec in places.
- Community validators exist and are listed in the repo, such as Agent Atlas.

Best available view of the likely checks.

- Pull request 224, `Add the Stage 1 conformance check`, by Noravee, opened 15 December 2026, is open and not merged at the time of research.
- It adds `node conformance/check_site.mjs <site URL>` with a file check and a page check that uses headless Chrome.
- It contains a detailed `conformance/README.md` with 28 checks, their spec basis, the relaxed readings and the check's own limits.
- Noravee answers Devpost forum questions with a manager badge. Treat the PR as the strongest available signal, not as a guarantee of the final script.

Sources, starter repo README, forum thread 46157, pull request 224, conformance README in the PR.

## The 28 checks

The letter is the area. S is the site, M the manifest, L `links.json`, N the network, F the files, R the reference runtime and P the page. Codes are stable once released.

| Code | Check id | What passes | Basis |
| --- | --- | --- | --- |
| S1 | `site.url` | The URL leads to a published `agent-manifest.json` | spec |
| S2 | `site.https` | The site uses HTTPS | spec |
| M1 | `manifest.read` | The manifest is a public JSON object | spec |
| M2 | `manifest.cors` | Another origin can read the manifest with CORS | spec |
| M3 | `manifest.networks` | Each entry has `name`, `front_man` and `hocon` as non empty strings, and no duplicate names, at most 20 networks | spec |
| M4 | `manifest.router` | A path runs the network on a model, default or BYOK | relaxed |
| M5 | `manifest.peer_policy` | The manifest states a peer policy | spec |
| L1 | `links.read` | `links.json`, when published, is public JSON | spec |
| N1 | `network.read` | The `hocon` pointer answers 200 over HTTPS | spec |
| N2 | `network.cors` | Another origin can read the network file | spec |
| N3 | `network.parse` | The network is a JSON or HOCON object | spec |
| N4 | `network.data_only` | No unresolved substitution or publisher only path | spec |
| N5 | `network.agents` | One or more agents with unique names, one agent gets an INFO | relaxed |
| N6 | `network.front_agent` | The manifest's `front_man` is an agent, not a toolbox or coded tool | spec |
| N7 | `network.model` | At least one agent has `instructions` | spec |
| N8 | `network.references` | Every tool an agent lists can be found | relaxed |
| N9 | `network.peers` | Partner URLs use HTTPS and end in a network name, warning only | relaxed |
| N10 | `network.grounded` | The site offers a grounded capability, an MCP tool, a site action, or a coded or toolbox tool | relaxed |
| N11 | `network.private_context` | Every `sly_data` allow rule names its fields | spec |
| N12 | `network.coded_tools` | Coded tools come with a declared bundle, warning only | spec |
| F1 | `files.secrets` | No API key in the public files | spec |
| R1 | `runtime.reference` | How the reference runtime would run the network, informational, never fails | reference |
| P1 | `page.runs` | The page sends a model request with a published agent's instructions to a router and uses the answer | spec |
| P2 | `page.model` | A real model accepts the page's one real request, or the site's own router answers it | spec |
| P3 | `page.grounded` | An agent calls a grounded capability and gets anything but a refusal | relaxed |
| P4 | `page.asks` | Every action marked irreversible asks the visitor before it runs, and nothing runs after a no | relaxed |
| P5 | `page.partner` | The page asks before contacting a partner, and contacts none after a no, warning only | relaxed |
| P6 | `page.key` | The visitor's key goes only to the model router, and no provider key is written in page code | spec |

Read the precise meaning in `conformance/README.md` in the PR. The table is a summary, not the contract.

## What Stage One relaxes

The draft check relaxes the spec where the spec leaves something open, where the reference runtime differs, or where one site is enough.

- `manifest.router`. A visitor key may be the only path to a model.
- `network.agents`. One agent is enough although the spec check asks for two. Unreachable agents only warn.
- `network.references`. Site actions and partners may take the documented forms.
- `network.peers`. One site is enough, so partner URL problems warn.
- `network.grounded`. Coded tools, toolbox tools, CRUSE proposals and partner actions count.
- `page.grounded`. Any result but a refusal counts, including the check's own no. A call still running at the end counts with an INFO. A partner tool on offer counts with a WARN.
- `page.asks`. Only actions marked irreversible are checked. A write with no mark warns. Asking must come from the page or runtime, not from a question the model writes in chat. A question that does not show the values warns.
- `page.partner`. Warning only.

Three page checks keep the spec basis, `page.key`, `page.runs` and `page.model`. `page.key` treats a fake key at another origin or a provider key in page code as a FAIL. A fake key in a URL, a prompt or a tool argument on the router's own requests only warns.

Source, conformance README, `How Stage 1 reads the spec`.

## What Stage One does not check

This list is a gift. It tells us where a project can be weak without failing Stage One, and where a judge may still notice.

- Section 3.1, argument validation, unknown outcome reporting, bounded execution, and approval before discovering or calling a third party MCP service.
- Section 3.2, failing when no network name matches exactly, validating a partner network before it runs, returning private context only as allowed, repeating consent and budget checks at each hop.
- Section 4, letting the visitor set the router, model and key, a clear setup error when a key is missing, and a partner never replacing the router.
- Section 5, treating partner instructions as untrusted, SRI checks on partner code, treating a redirect as a new destination, and failing closed.
- Section 6, working without publisher specific code, private context at the partner, and visible errors for an invalid network, a cycle, an over budget request and a denied origin. The two agent and second site items are relaxed.

We should still implement the unchecked items. They are exactly what the judges mean by technological implementation and safety, and they are what separates a pass from a win.

Source, conformance README, `What Stage 1 does not check`.

## The check's own limits, which shape the build

| Limit | Consequence | Design response |
| --- | --- | --- |
| A public file over 5 MB is not read | Large network files fail | Keep network files small and readable |
| More than 5 redirects | The file counts as not served | Link to final URLs |
| 20 second timeout per answer, 300 seconds per site for file requests | A slow host is DOWN | Use a fast static host and a CDN |
| 10 seconds or 256 MB for HOCON parsing | Huge networks fail | Prefer JSON output, keep the graph small |
| More than 20 networks in one manifest | `manifest.networks` fails | One or a few networks |
| More than 10 million agent times tool references | `network.agents` fails | Keep the graph small |
| 45 seconds for the page to answer | A slow page is DOWN | Ship a light page, no heavy bundles before first paint |
| 15 seconds per visit to find the key field, message box or start button | No chat found means `page.runs` fails | Render the chat controls immediately, or add `data-agent-check` marks |
| 50,000 elements and 5,000 controls scanned | A huge DOM hides the chat | Put the chat near the top and keep the DOM lean |
| 3 seconds per click for a control to settle | Moving or covered controls fail | Avoid loading overlays over the chat |
| 15 seconds from message to first model request | A slow start fails | Send the request promptly, defer optional work |
| 30 seconds per DevTools command | A blocked main thread fails | Keep the main thread free, use Web Workers for heavy work |
| 12 minutes per try, 5 minutes per real visit | A stalled site is judged on partial evidence | No infinite loops, no unbounded retries |
| 40 minutes per site across tries | Only crashing sites hit it | No crash loops |
| 60 seconds for the site's own router to answer the real request | A site funded router that stalls is DOWN | Put the proxy on a fast edge host and cap the model call |

Source, conformance README, `The check's own limits`.

## How the page check behaves

- It opens the page in headless Chrome or Chromium 120 or newer.
- It answers the page's model requests with a scripted model, then makes one real request with its own key if one is available.
- It runs the site's actions with made up values, including irreversibles. It blocks the writes it can see, but not every kind. Connect the site to a test backend, never to real orders.
- It does not contact partner sites. It answers MCP tool calls itself.
- It looks for a key field, a message box and a start button. With no key field it runs without a key. With no message box or start button, `page.runs` fails unless the page ran its network by itself.
- A custom chat should add `data-agent-check` marks, such as `data-agent-check="input"`, `data-agent-check="send"`, `data-agent-check="key"`, and the other marks documented in the PR.
- It can run with `--files-only`, `--scripted-only`, `--show-browser`, `--origin` and `--local-site` for development. None of those modes is for judging.

Source, conformance README, `Run it` and `How it works`.

## The preflight checklist

Run this before submitting and again 48 hours before the deadline.

### Files and hosting

- [ ] The site is on HTTPS, on a host that will stay up until 18 January 2027.
- [ ] `agent-manifest.json` is at the site root or reachable by the documented link.
- [ ] The manifest is valid JSON and has `networks` with `name`, `front_man` and `hocon`.
- [ ] The manifest has a router path, either a default or BYOK.
- [ ] The manifest has a peer policy, `allowed_peers` or `peer_policy`.
- [ ] Each network file is valid JSON or HOCON, resolved, small and public.
- [ ] `links.json` is valid JSON if present.
- [ ] CORS is `*` or the calling origin on the manifest, network, links, bridge and any coded bundle.
- [ ] No API key, token or secret is in any public file.
- [ ] No publisher only path, no unresolved substitution, no `TODO`.

### Network and actions

- [ ] Each agent has a unique name, instructions and a tools list.
- [ ] The front agent exists and is an agent, not a toolbox or coded tool.
- [ ] Every tool reference resolves, locally, to a partner URL or to an MCP descriptor.
- [ ] At least one grounded capability exists, a site action, MCP tool or coded tool.
- [ ] Every `sly_data` allow rule names explicit fields. No `true` and no `*`.
- [ ] Every coded tool has a declared bundle and a CSP header that allows the worker.
- [ ] Every action has a name, purpose, input schema, effect class and handler.
- [ ] Every irreversible action asks in the page, not in the model's text.
- [ ] The page offers every action that an agent lists, or documents why it is bridge only.
- [ ] Partner URLs use HTTPS and end in a network name.
- [ ] Partner origins are in `allowed_peers`.
- [ ] The site can be called by a peer through `bridge/bridge-actions.html`.

### Page check

- [ ] The page loads in headless Chrome in under 45 seconds on a cold cache.
- [ ] The chat controls appear immediately and stay still.
- [ ] The key field or keyless default works.
- [ ] Sending a message produces a model request within 15 seconds.
- [ ] The model request carries the instructions of a published agent.
- [ ] A real model accepts the request when a key is present.
- [ ] An agent calls a grounded capability and gets a result.
- [ ] An irreversible action asks first, and a no stops it.
- [ ] A partner contact asks first, and a no stops it.
- [ ] The visitor key never leaves the model router origin.
- [ ] The page works without a key if the site claims a keyless mode.
- [ ] The page survives a missing peer, a refused key, a 429 and a 500.

### Human pass

- [ ] A first time visitor understands what to do in 5 seconds.
- [ ] Mobile layout works at 390 by 844.
- [ ] Keyboard only navigation works.
- [ ] Screen reader names are present.
- [ ] Contrast passes WCAG 2.2 AA.
- [ ] No console errors on a clean load.
- [ ] No layout shift after the chat opens.
- [ ] The site is usable with a 3B model and with a frontier model.

## If the official script differs

The draft is not the final word. When the official script lands, run it first, record its version in `docs/conformance.md`, and fix every FAIL before any polish. The checks may change for critical bugs only, according to the forum answer.

Source, forum thread 46157.
