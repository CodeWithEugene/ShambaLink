# 0009 One outside partner, no peers added at run time, and group links without a server

## Context

Three ideas would open ShambaLink further. Letting a visitor add any dealer by address, calling another team's site, and letting neighbours order together.

## Decision

- **No peers added at run time.** The runtime has link slots for this, but the agentify skill says never to use them for a partner, because a slot allows the entered origin for the whole page. Our build fails on that warning. It would also need a page policy that frames any HTTPS site. A new dealer still joins by a reviewed line in `client/sites.json`.
- **One outside partner.** Mzigo Price Oracle gives maize prices, spec 003. Its figure is checked against its own published file.
- **Group links in the fragment.** Neighbours exchange links and no server sees them, spec 002. State stays in `sessionStorage`. `localStorage` would have made links easier to open in a new tab, but it outlives the tab and would break the privacy promise. A `BroadcastChannel` hands the link to the right tab instead.

## Consequences

- `allowed_peers` stays a closed list of four origins.
- If the partner disappears, only the maize figure stops working.
- A link opened in another browser has to be pasted by hand.
