# 002 neighbour group feature specification

**Feature Branch** `main`

**Created** 2026-12-22

**Status** Built, see `test-plan.md` for what is proven

**Input** Let neighbouring farmers combine their orders into one delivery, while each household's budget stays in its own browser and no household learns what another one ordered.

## 1. Summary and framing

A dealer charges one delivery fee for each order, KSh 900 to KSh 2,000 in the sample shops. A household that needs one bag pays the whole fee alone. Neighbours who order together pay it once.

Farmers already pool orders by phone, and the hard parts are trust and tact. Someone has to collect everyone's list, do the sums, and ask each household whether it can afford its share. That last question makes people say in front of their neighbours what they can and cannot spend.

This feature does the sums in the open and keeps the money private. The organiser's page adds up the orders, the dealers quote one combined order, and each neighbour's own page checks the plan and compares its own share with its own private budget. The organiser learns yes or no and nothing else.

Travel and delivery cost is a measured barrier. A study of all 570 villages in the Kilimanjaro region of Tanzania found that travel cost added about 12 percent to the best retail price of fertiliser, and that doubling transport cost went with 14 percentage points less fertiliser use (Aggarwal and others, 2017, International Growth Centre report F-89307-TZA-1). That is Tanzania, not Kenya, and it measures travel and not our sample fees, so the page never quotes it as our result.

## 2. Goals and non goals

Goals.

1. Two to eight households place one order with one delivery fee, split fairly and visibly.
2. Each neighbour's page checks the dealer's published prices itself, so nobody has to trust the organiser's sums.
3. A reservation cannot be approved until every neighbour has said yes to exactly that plan.
4. No budget leaves the browser it was typed in. No household learns another's order, name or budget from the plan.
5. No account, no server and no new origin.

Non goals. Collecting money, chasing late neighbours, bulk discounts the dealers do not publish, groups across several dealers, and delivery to more than one place.

## 3. Users and jobs

| Actor | Job |
| --- | --- |
| Organiser | Start a group, gather orders, get one quote, collect answers, reserve |
| Neighbour | Open a link, add an order, check the plan on their own page, say yes or no |
| ShambaLink's assistant | Quote and explain the combined order, and reserve only when everyone agreed |
| Dealer's agent | Quote and reserve a normal order. It does not need to know about groups |
| Judge | See the whole flow in one tab with two labelled sample neighbours, or in two tabs with real links |

## 4. Flows end to end

### User Story 1, a group shares one delivery (Priority P1)

The organiser sets a need, starts a group and sends the invite link by any messaging app. Each neighbour opens it, sets quantities, and sends back a reply link. The organiser pastes each reply. The need becomes the sum of all orders and the dealers quote it once.

1. Given a need of 2 bags of seed and 2 of CAN, when a neighbour's reply for 1 and 1 is added, then the need is 3 and 3 and earlier quotes are out of date.
2. Given a reply already added, when the same neighbour sends a changed one, then it replaces the first.
3. Given a group, when the organiser changes their own quantities by the form or the assistant, then only their part changes.
4. Given an added neighbour, when the organiser removes them, then the need shrinks and earlier answers no longer count.
5. Given the last neighbour is removed or the group ends, then the need is the organiser's own again.

### User Story 2, every neighbour checks the plan privately (Priority P1)

With a best quote, the organiser sends one plan link to everyone. Each neighbour's page reads that dealer's public price list, works out the quote again, confirms the reference, confirms its own order is in the plan, and shows its share against its own budget. The neighbour answers yes or no and sends the answer link back.

1. Given a true plan, when a neighbour opens it, then the page shows their goods, their delivery share, their total and what ordering alone from that dealer would cost.
2. Given a plan whose price does not match the dealer's list, then the page refuses it and offers no yes.
3. Given a plan that does not hold the neighbour's current goods, or whose number of households does not match its orders, or that repeats a tag, then the page refuses it and asks them to send their order again.
4. Given a plan that the dealer cannot deliver by its date, then the page refuses it.
5. Given a plan with another delivery date than the invite they joined with, then the page refuses it until they paste the organiser's new invite, which is how they accept the new date.
6. Given the order is already reserved, then no order joins and nobody can be removed.
7. Given a share over the neighbour's private budget, or no budget saved, then yes is refused with the reason, and no is allowed.
8. Given an answer, then the link holds yes or no and no reason or amount, signed by the tab that sent the order.

### User Story 3, reserve only when everyone agreed (Priority P1)

1. Given one neighbour has not answered, when the organiser or the assistant tries to reserve, then it is refused with `GROUP_NOT_AGREED`.
2. Given a no, then it is refused in the same way and the page shows which neighbour said no.
3. Given all said yes, then the usual two confirmations run, and the receipt lists what each household pays.
4. Given any order, price or date changes after the answers, then those answers no longer count and the page asks for a new plan link.

### User Story 4, see it in one tab (Priority P1)

The page has a button that starts a group with two sample neighbours. They are marked as samples. Each one is a real neighbour page object in memory with its own sample budget, running the same code as a real neighbour, and it answers when a plan is ready. `website_record_quotes` returns the group's state with the quotes, and it and `website_get_need_state` wait up to 5 seconds for the samples, so the assistant never reports an answer that has already come as missing.

### Other branches

- A messaging app opens each link in a new tab. A plan or reply opened there offers itself, over a same origin `BroadcastChannel`, to the tab that expects it, which holds the order and the budget. If no tab takes it, the page says where to paste it.
- An invite for a group this tab organises is refused with a plain message.
- Clear everything ends the group and forgets the neighbour's sent order. A neighbour can also leave and keep their need and budget.

## 5. Data

| Data | Where | Lifetime |
| --- | --- | --- |
| Organiser's group, own items, neighbours' names and items, answers | `sessionStorage` key `shambalink.v1.group` in the organiser's tab | The tab |
| Neighbour's key pair, name and last sent items | `sessionStorage` key `shambalink.v1.member` in the neighbour's tab. Never `localStorage`, which this project does not use for farmer data | The tab, one group at a time |
| Neighbour's budget | `sessionStorage` of the neighbour's tab, as before | The tab |

Derived and never stored. The combined need, each share, whether everyone agreed.

The delivery fee is split equally in whole shillings, rounded down for neighbours, and the organiser pays the remainder. Goods are paid by whoever ordered them at the quoted price. So the shares always add up to the total.

## 6. Spec and web surface

- The MVP Profile MUSTs are unchanged. The published files, the network's shape, the CORS headers and the peers stay the same.
- `get_need_state` gains a `group` field. `set_need` changes the organiser's own part when a group is open. `confirm_reservation` gains the refusal `GROUP_NOT_AGREED`. No action is added, so the agent keeps a small tool list.
- Two extension areas of the MVP specification are used, private context held by its owner and agreement among parties who do not trust one server.
- Peer origins contacted by a neighbour's page. Only the dealer in the plan, only its public price list, and only after the neighbour presses the check button that names the dealer.

## 7. Runtime architecture

Everything runs in the browser. `client/shared/group.js` holds the pure rules and the message format. `client/farmer/js/farmer-page.js` holds the state. `client/farmer/js/group-view.js` draws the panel. There is no server part, so the feature works as long as the static site does, with or without an AI model.

## 8. Contracts

Messages are JSON, base64url encoded, in the link's fragment, such as `https://shambalink.codewitheugene.top/#group=...`. A browser never sends a fragment to the server. The page removes it from the address bar once read. Protocol `shambalink-group/v1`. The fields of `order` and `answer` changed on 30 December 2026. Invites sent before still open, and older orders and answers are refused as not complete.

| Kind | From | Fields besides `v`, `kind` and `group` |
| --- | --- | --- |
| `invite` | Organiser | `from`, `delivery_by` |
| `order` | Neighbour | `key`, `name`, `items` |
| `plan` | Organiser | `dealer_id`, `quote_ref`, `revision`, `delivery_by`, `items` (combined), `households`, `tags` |
| `answer` | Neighbour | `member`, `quote_ref`, `revision`, `households`, `yes`, `signature` |

`key` is an ECDSA P-256 public key. Its private key is made when the neighbour joins and never leaves their tab. `member` is a hash of the public key, the id the organiser knows them by. `signature` covers every other field of the answer, so holding an order link is not enough to answer for that neighbour, and an answer cannot be changed or moved to another plan. P-256 is used because every current browser has it in Web Crypto.

A tag is 16 hex characters of SHA-256 over the neighbour's public key and items. The other neighbours never get the key, so only that neighbour and the organiser can recognise it. It shows the organiser recorded exactly their order.

The quote reference fixes the dealer, the combined order, the date and the delivery fee. With the number of households, that fixes the neighbour's share, so a yes is a yes to one amount.

Validation. At most 4,000 characters, known kind and version, catalogue codes only, the same quantity limits as a normal need, names cut to 24 letters, digits and spaces, unknown fields refused. A reader accepts a whole link or the code alone.

## 9. State and concurrency

The organiser's tab is the only writer of a group. `revision` rises whenever any order or the date changes. An answer counts only when its `quote_ref` and `revision` equal the plan being reserved.

| Race case | Handling |
| --- | --- |
| The same reply added twice | Keyed by neighbour id, the second replaces the first and a same order changes nothing |
| Answer arrives after an order changed | Its revision is old, so it does not count and the page says so |
| Answer arrives before the neighbour's order | Refused as an unknown neighbour |
| Two tabs of the organiser | Each tab has its own group. A handed over link is taken only by the tab holding that group id |
| Price changes between plan and answer | The neighbour's page works the quote out again and refuses |
| Price changes between answer and reservation | The dealer's own window refuses, as in spec 001 |
| Neighbour checks two plans quickly | The later check wins, an earlier one that finishes late is dropped |
| The plan or the answer changes while an answer is being signed | The earlier answer is dropped and no link is shown for it |

## 10. Failure modes and recovery

| Failure | What the user sees | Recovery |
| --- | --- | --- |
| Cut off or edited link | The link is not complete | Ask for it again |
| Dealer's price list down | The plan could not be checked, and no yes | Press check again |
| Combined quantity over 500 | The group is over the limit for that item | Reduce an order |
| Dealer lacks stock for the combined order | The quote is incomplete, as in spec 001 | Another dealer, or a smaller group |
| The organiser moves the date after a neighbour joined | The plan is refused, with both dates | The neighbour pastes the new invite in the tab they ordered from. Their order and key stay the same |
| Clipboard refused | The link stays selected in its field | Copy by hand |
| The neighbour closed the tab they ordered from | The plan cannot be checked and the page says why | Open the invite and send the order again. The organiser's page refuses a second order under the same name until the old one is removed, so nobody is counted twice |

## 11. Security and privacy

- A link is untrusted input. It is size limited, schema checked and drawn as text only.
- Neighbours' names are never given to the assistant, which sees Neighbour 1, Neighbour 2. This also stops a name from carrying instructions into the prompt.
- The combined quantities and each neighbour's items reach the AI provider without names. The panel says so.
- The plan link shows the combined order and the number of households. With two households a neighbour can work out the organiser's order by subtraction. The page says this before the plan is sent.
- The organiser is trusted with the orders, since they place them. The organiser is not trusted with sums, which each neighbour's page repeats, nor with budgets, which they never get.
- An answer is signed in the neighbour's tab, so the organiser, or anyone an order link was forwarded to, cannot make one. The check runs on the organiser's page. An organiser who changes their own page's code can still reserve without asking, as they could by phoning the dealer, but cannot show a signed yes.
- A neighbour cannot check that the other households are real. An organiser could invent tags to make a share look smaller. The yes is then signed for the invented number of households, and does not count for the real group.
- An order is not signed. Someone holding a forwarded order link could send the organiser a changed order for that neighbour. The neighbour's own page then refuses the plan, because its tag is missing.
- Repeated plans could be used to probe a neighbour's limit from their yes and no. A person sends every answer by hand and sees each share, which bounds this.

## 12. Performance budgets

No new request on load. At most 15 KB of added source before compression. Building or checking a message takes under 50 ms on a laptop. The design stops at eight households, which keeps one link under 4,000 characters.

## 13. Observability

The page shows every household's state, the revision's effect and the reason for each refusal. Tests check the request log for budgets, names and secrets.

## 14. UX states

No need yet, not started, waiting for neighbours, waiting for quotes, plan ready, waiting for answers, someone said no, everyone agreed, reserved. For a neighbour, invited, order ready to send, checking, plan fits, plan over budget, plan refused, answered.

## 15. Accessibility

Every control is a native button or labelled field. Status changes use one polite live region and errors use an alert. The state of each neighbour is text, not colour alone. Focus moves to the panel heading when a link opens the page. Targets are at least 44 pixels high.

## 16. Rollout

It ships with the static site and has no flag. Without a group, every flow of spec 001 behaves as before, which its tests prove. Undo by publishing the previous build.

## 17. Test plan

See `test-plan.md`.

## 18. Acceptance criteria

1. **G-01** Adding, replacing and removing neighbours gives a need equal to the sum of all orders.
2. **G-02** Shares add up to the quote's total for any orders, fee and number of households.
3. **G-03** Every household pays less with the group than alone at the same dealer whenever the delivery fee is at least one shilling for each household, and never more.
4. **G-04** A neighbour's page accepts a plan only when the reference matches the dealer's published prices its own order is included, the dealer can deliver in time and the date is the one the neighbour joined with.
5. **G-05** Yes is refused without a budget or when the share is over it, and the answer never says why.
6. **G-06** No budget, secret or neighbour name appears in anything the assistant reads or any dealer receives, and no budget appears in any link.
7. **G-07** A reservation is refused until every neighbour said yes to that quote and revision.
8. **G-08** Nobody can answer for a neighbour, even with their order link, and an old answer never counts.
9. **G-09** Malformed, oversized and hostile links are refused without changing any state.
10. **G-10** The whole flow works in a browser across two tabs with real links, and in one tab with the sample neighbours.
11. **G-11** The panel passes the automated WCAG 2.2 AA check in its main states, in English and Kiswahili.
12. **G-12** With no group open, spec 001 behaves as before.

## 19. Risks, assumptions and open questions

| Item | Owner | Resolution |
| --- | --- | --- |
| Farmers may want to split the fee by weight | Eugene | Equal split is easiest to explain. Ask real farmers before changing it |
| Neighbours without a smartphone | Eugene | The organiser can include their order in their own part. Not solved further here |
| Sample prices | Eugene | The saving shown is arithmetic on the sample fees and is labelled as sample data |
