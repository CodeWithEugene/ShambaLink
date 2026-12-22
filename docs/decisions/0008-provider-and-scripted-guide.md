# 0008 A Claude model behind the router, and a scripted guide when it cannot answer

## Context

The router's Otari account ran out of credit, so the live site answered every visitor with a refusal. A judge who opens the site without a key would have seen nothing work. Any allowance can run out again during judging.

## Decision

- The router now sends requests to Anthropic's OpenAI compatible address and maps the published model name to `claude-haiku-5-5` with `PROVIDER_MODEL`. The network files keep the name the starter repo uses, so other sites can still run our network.
- When the allowance is used up, switched off or the provider fails, the router answers with a scripted guide, fixed rules with no AI model. It drives the same consent cards, checks and confirmations.
- Requests are counted in a Durable Object, one for each day, instead of Workers KV. The free KV plan stops at 1,000 writes a day, and each request wrote twice, so counting would have failed after about 500 requests. KV also takes one write a second for a key. Limits are 300 requests a day for an address and 1,000 for the site.
- When counting fails the guide answers, because without a count there is no limit on spending.
- The guide names itself. Its replies carry a note, and the page's badge says that no AI model answered.

## Consequences

- The keyless demo works from the first click to the receipt whatever the credit.
- The guide understands a small set of requests. The note tells visitors to add a key for more.
- The same guide plays the model in local tests, so it is exercised on every run.
- The site spends the entrant's own credit, held by a daily cap and a spend limit on the key.
