# Demo video

Under 2 minutes, public on YouTube, recorded in a real browser on the live site, explaining the project. Every screen is the real working site. There is no copyrighted music.

The current video is https://www.youtube.com/watch?v=_hw7NHgmKDU, public since 30 December and 92 seconds long. It leads with neighbours. The earlier one, https://www.youtube.com/watch?v=7p6pI3RWLJA, put the private budget first and is no longer linked.

The voice is Aiden from Qwen3-TTS 1.7B CustomVoice, an open model under Apache 2.0, run on the entrant's computer. YouTube's automatic transcript was compared with the script and every line matched, apart from spellings such as names.

## What to film and what not to

- **The site.** Real footage only. AI footage of the site does not count, and speeding it up must be labelled.
- **The entrant.** Best on camera for the first 10 seconds, in their own voice throughout. The Devpost overview asks for the entrant explaining the project, "not AI generated". The organisers also said in the forum that a text to speech voice is fine, so the current video uses one and says so. A new recording in the entrant's own voice would meet the overview more closely.
- **The opening picture.** If the entrant does not want to be on camera, a phone clip of a real farm, a real agro dealer or fertiliser sacks. The last choice is one shot of 4 seconds or less made with LTX-2.5, with "AI-generated" on screen for as long as it shows, which its licence asks for. No generated person may look like a customer or a user.

## Before recording

1. Deploy the new page and check it, with the entrant's go ahead.
2. Check https://router.shambalink.codewitheugene.top/health says `"ok":true`, so a real model answers. The badge in the chat should name the model.
3. Rehearse once against the live site. Cut the waiting in the edit, and do not speed it up.

## Screen footage

`node scripts/record-demo.mjs <output.mp4>` in `client/` records the silent footage on the live site at 1920 by 1080. It follows the scenes below, cuts the waiting and speeds nothing up. Add `http://127.0.0.1:8080/` after the file name to rehearse on the local build, and set `CHROME=1` to use the installed Chrome.

The two neighbours are separate browser contexts, as separate as two phones, and only links pass between them. Wanjiru, Achieng and Kiprop are sample people.

## Script

238 words. The times are the lengths of the raw footage, 104 seconds. The edit cuts each scene to its words, which gives 92.

| Time | On screen | Say |
| --- | --- | --- |
| 0 to 19 s | The entrant on camera, then the first screen and its worked example | "Three neighbours each need a few bags of seed and fertiliser, and each one pays for delivery. They could share it. But then somebody has to ask, can you afford your part? I'm Eugene. I built ShambaLink so nobody has to answer that out loud." |
| 19 to 33 s | Create a group and copy the invite. A phone opens it, sets quantities and saves a budget. The reply appears on the organiser's page | "I start a group and send a link. Achieng opens it on another phone, adds an order, and saves a private budget. That budget stays on that phone. I never see it." |
| 33 to 50 s | The consent cards. Allow each one. The checked table fills | "Now the assistant asks three dealers for everyone's order together. These are three separate websites, each with its own agent, and I approve each one. Code checks every price against the dealer's public list. The AI never does the sums." |
| 50 to 69 s | The phone checks the plan, shows its share and says yes. The organiser's table shows everyone agreed | "Then each phone checks the plan for itself. It reads the dealer's prices, works out its own share, and compares it with its own budget. All I get back is a signed yes. One delivery saves the three of us eighteen hundred shillings." |
| 69 to 77 s | Ask to reserve. Confirm. The dealer's own window. The receipt | "Only when everyone agrees can I reserve. I confirm here, and again on the dealer's own site." |
| 77 to 87 s | Press "Show in bags of maize". The card names Mzigo Price Oracle. The bags appear | "Farmers earn in maize, so we ask a site another team built for the county price. Two teams who never met, working together." |
| 87 to 95 s | Ask "What is my budget?" and show the answer | "And if I ask the assistant for my budget, it cannot tell me. It never had it." |
| 95 to 104 s | The DealerKit README | "DealerKit is our free template, so any dealer can have a site like these. Several households, independent shops, and no middleman." |

The dealers and prices are samples. The page says so on screen, and so should the video's description.

## After recording

- Cut each scene to the length of its words, add English captions, and check it is under 2 minutes.
- Title and description carry the words judges may search for, listed at the end of the text in [submission.md](submission.md).
- Upload as a new video, then change the link on Devpost and in [submission.md](submission.md). Keep the old one public until then.
- Check it plays logged out.
- Record again after any change to the page. The video must match the live site.
