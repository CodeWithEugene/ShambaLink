# 0001 Flagship is ShambaLink

## Context

Research in `docs/research/` mapped the Open Agentic Web Challenge, the 6,667 participants, the 166 listed sites and the four judging criteria. The field is crowded with validators, trust checkers, directories, procurement desks and developer tools. The organizers said usefulness to a real audience wins. The challenge mission is that every business, including small businesses, should be discoverable and able to compete through open agents. Agriculture and smallholder input markets were almost absent from the directory.

## Decision

The flagship entry is ShambaLink, a farmer facing agentic marketplace for farm inputs. A farmer states a need and a private budget in a form. The farmer's agent asks independent agro dealer sites, on separate origins, for quotes that never see the budget. Code compares the offers against the private mandate and awards. The farmer approves, the dealer confirms a reservation in its own window, and a receipt closes the loop.

A reusable DealerKit template ships as the community contribution. The second submission decision is deferred to 2 January 2027 and is not part of this specification.

## Alternatives considered

- ChamaDesk, a savings group agent, strong idea but regulatory sensitivity and a more abstract story.
- SokoRoute, small shop to courier sites, easy and visual but closer to existing travel and commerce entries.
- Another validator or directory, rejected because the field is crowded and the organizers named an official validator.

## Consequences

- The specification lives at `docs/specs/001-shambalink/`.
- Three demo dealer sites will be published on separate origins from one template, clearly labelled synthetic data.
- The private budget never enters chat or a peer request. The comparison and award are deterministic code.
- A publisher funded router proxy on a separate origin gives a keyless judge path beside BYOK.
- The hard stop is 11 January 2027 at 16:00 UTC. The first working vertical slice is due 23 December 2026.
