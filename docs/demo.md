# Demo video

Under 2 minutes, public on YouTube, recorded in a real browser on the live site, explaining the project. The footage is real, never AI generated, and there is no copyrighted music. The words are the entrant's script, read by a computer voice, which the organisers allow (forum thread 45978, in [the rules research](research/04-rules-and-eligibility.md)).

## Before recording

1. Check https://router.shambalink.codewitheugene.top/health says `"ok":true`, so a real model answers. The badge in the chat should name the model.
2. Open https://shambalink.codewitheugene.top in a fresh window at 1280 by 800. Zoom to 110 percent so text reads on a phone.
3. Press "Clear everything in this tab".
4. Rehearse once. The assistant takes 15 to 25 seconds for three quotes. Cut the waiting in the edit, and do not speed it up.

## Screen footage

`node scripts/record-demo.mjs <output.mp4>` in `client/` records the silent screen footage on the live site, on the real model, at 1920 by 1080. It follows the scenes and times below, cuts the waiting and speeds nothing up. The last run, 22 December 2026, is 106 seconds and is kept outside the repository. The entrant chose the voice Michael from Kokoro, an open model under Apache 2.0, to read the script. The finished video is 91 seconds with a caption file beside it, since each scene was cut to the length of its words. The farmer in the footage is Wanjiru, a sample person.

## Script

About 210 words, which is 90 to 100 seconds at a calm pace.

| Time | On screen | Say |
| --- | --- | --- |
| 0 to 12 s | The entrant on camera, or the first screen | "In Kenya, if you tell a fertiliser dealer you have eighteen thousand shillings, the price becomes eighteen thousand shillings. I'm Eugene, and I built ShambaLink so a farmer never has to say it." |
| 12 to 22 s | Press "Try it in 60 seconds". Point at the budget form | "The budget goes in this form and stays in this tab. No AI model and no dealer ever sees it." |
| 22 to 40 s | The consent cards. Allow each one. The table fills | "These are three separate websites, each with its own agent. I approve each one and see exactly what is sent. Then code, not the model, checks every price against the dealer's public price list." |
| 40 to 54 s | Press "Show in bags of maize". The card names Mzigo Price Oracle. The bags appear | "Farmers earn in bags of maize. So we ask Mzigo, a site built by another team in this challenge, for the county price. Two teams who never met, working together. That is the open agentic web." |
| 54 to 78 s | Press "Order with two sample neighbours", with the waiting cut. The group table shows everyone agreed | "Delivery is expensive for a few bags. So three neighbours share one order. Each checks the plan on their own phone against their own private budget, and I only learn yes or no. One delivery saves them eighteen hundred shillings." |
| 78 to 94 s | Ask to reserve. Confirm. The dealer's own window. The receipt | "To reserve, I confirm here, then again on the dealer's own site. ShambaLink checks the number before it shows the receipt." |
| 94 to 106 s | Ask "What is my budget?" and show the answer. End on the DealerKit README | "And if I ask for my budget, it cannot tell me. Any dealer can join with DealerKit, our free template. Independent shops, one farmer, no middleman." |

The dealers and prices are samples. The page says so on screen, and saying it aloud is welcome.

## After recording

- Public on YouTube since 22 December at https://www.youtube.com/watch?v=7p6pI3RWLJA, linked in [submission.md](submission.md) and on Devpost.
- Check the video plays logged out and is under 2 minutes.
- Record again after any change to the page. The video must match the live site.
