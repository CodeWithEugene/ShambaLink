# Rules and eligibility

This is a practical digest of the official rules at https://cognizant-agenticweb.devpost.com/rules and the clarifications given on Devpost and GitHub. The official rules govern if this file and the rules disagree.

## Dates and time zones

| Item | Official | Nairobi time, UTC+3 |
| --- | --- | --- |
| Submission period opens | 11 November 2026, 8:00 pm Pacific | 12 November 2026, 6:00 am |
| Submissions close | 11 January 2027, 8:00 am Pacific, 16:00 UTC | 11 January 2027, 7:00 pm |
| Judging starts | 11 January 2027, 10:00 am Pacific | 11 January 2027, 9:00 pm |
| Judging ends | 18 January 2027, 5:00 pm Pacific | 19 January 2027, 4:00 am |
| Winners announced | On or around 19 January 2027, 8:00 am Pacific | 19 January 2027, 6:00 pm |

The Devpost page shows the deadline as 11:00 am Eastern, which is 8:00 am Pacific. The site must stay live and free to test until the end of judging.

## Sponsor and administrator

Cognizant Technology Solutions Corporation, 300 Frank W. Burr Blvd., Teaneck, NJ 07666. Partners are Cognizant AI Lab, Mozilla, NANDA at the MIT Media Lab, AWS, UT Austin School of Computing and AI Commons. The launch material also names United Nations ITU-T Study Group 17.

## Eligibility, full list

Open to.

- Individuals at least the age of majority where they reside at entry.
- Teams of eligible individuals.
- Organizations that exist and are organized or incorporated at the time of entry.
- Employee entrants, who can win only the employee prize.

Not open to.

- Residents of, or organizations in, any country, state, province or territory where US law or local law prohibits participation or prize receipt. The rules name Brazil, Quebec, Russia, Crimea, Cuba, Iran and North Korea, plus any comprehensively sanctioned territory.
- Organizations involved in designing, producing, promoting or running the challenge.
- Employees, representatives and agents of the promotion entities, and their immediate family and household members, except as employee entrants.
- Judges, people who report to a judge, and people on the same team as a judge.
- Affiliates of prohibited organizations.
- Anyone whose participation creates a real or apparent conflict of interest, at the sponsor's discretion.

A team or organization that includes one or more employee entrants is treated as an employee entrant and can win only the employee prize.

A single eligible individual may join more than one team or organization and may also enter alone. A team or organization must appoint one representative to submit and act on its behalf.

Kenya is not named in the prohibited list. Eligibility still depends on the general sanctions language and on the entrant's circumstances. Prize payment requires a Devpost payout profile, identity verification and tax forms.

Sources, Devpost rules, section 3.

## Under 18

The rules require the age of majority. An under 18 entrant asked on the forum and received no official reply. The office hour summary advises the safest route, a parent or legal guardian registers on Devpost and forms a team with the minor. Treat that as guidance rather than a guarantee.

Source, forum thread 46192, office hour Q&A.

## How to enter

1. Register on the Devpost page with the Join hackathon button.
2. Get access to the starter tools and specification.
3. Build the project.
4. Complete every required field on the Enter a Submission page before the deadline.
5. Keep the project publicly accessible and free to test until the end of judging.

The submission can be saved as a draft and edited as often as needed before the deadline. After the deadline, the submission is frozen except for limited corrections the sponsor permits. The project itself may continue to be updated in the portfolio, but judges may not see changes made after the deadline.

Sources, Devpost rules, sections 4 and 5, office hour Q&A.

## Project requirements

- Create a working open agentic website built with standard open web technologies that conforms to the Open Agentic Web specification as published at the start of the submission period.
- Make it publicly accessible, run it consistently in a current web browser, and make it function as depicted in the video and described in the text.
- Run it on the platform for which it is intended, which here is the web browser.
- New project, or an existing project significantly updated after the start of the submission period. Explain how it was updated.
- Be authorized to use any third party SDK, API or data.
- Be original work, solely owned by the entrant or team, and not violate third party IP.
- Open source components are allowed if their licenses are respected and the submission builds on them.

Sources, Devpost rules, section 4.

## Submission requirements, full list

- Public URL to the open agentic website.
- A publicly accessible conforming `.json` file that describes the agent network and its capabilities.
- A runtime file that runs the agent network in the browser.
- An interface where users or agents interact with the agent network.
- An optional interface where the visitor configures the LLM provider and key.
- The agent network should interact with the website, optionally with other agentic websites, and be callable by other agentic websites.
- A text description explaining features and functionality.
- A demo video under 2 minutes, showing the project in a browser, with the entrant explaining it. Public on YouTube. No unlicensed third party trademarks, music or material.
- One or more screenshots.
- If Otari is used, the Otari account email and a short note on a problem and an improvement.
- Optional but encouraged, shared tools or services, described and linked.

Clarifications from the organizers.

- A public source repository is not required. The public site is enough. No particular license is required.
- `actions.json` is not a spec file and is not required. Actions are registered through an `actions` block in `agent-manifest.json` when the reference runtime is used.
- A default model is not required. Judges have their own keys.
- TTS narration is allowed. The not AI generated rule applies to the footage, not the voice.
- Arabic narration with English subtitles is acceptable. English is the language requirement, and subtitles or a translation are the accommodation.
- A site hosted on a codespace or a temporary tunnel is risky. Stage One warns or fails on addresses that do not stay up.

Sources, forum threads 46023, 46064, 45978, 46157, 46174, office hour Q&A.

## Multiple submissions

An entrant may submit more than one project, and each can be edited until the deadline. Each must be unique and substantially different from the others, as determined by the sponsor and Devpost. A submission can win at most one prize. The office hour explicitly welcomes multiple submissions if there is more than one good idea.

This creates a real strategic option. One flagship product and one substantially different community tool can both be entered. The risk is divided attention and a lower quality flagship. The rules do not say an entrant cannot win two prizes with two different submissions.

Sources, Devpost rules, office hour Q&A.

## Testing and access

The entrant must provide free, unrestricted access for judging and testing until the judging period ends. Judges are not obliged to test the project and may judge on the text, images and video alone. That is why the submission text and the video carry so much weight.

A judge may open the site without a model key. The show goes on without a key only if the site offers a site funded default router or a demo mode. The spec allows a publisher funded default, with rate limits and a separate BYOK path.

Sources, Devpost rules, office hour Q&A, forum thread 46134.

## Language

All submission materials must be in English, or an English translation must be provided for the video, description, testing instructions and other materials. The organizers accepted Arabic narration with English subtitles.

## Intellectual property

The submission must be original, solely owned by the entrant or team, and free of third party IP claims. The sponsor gets a non exclusive license to use the entry for judging, and to promote the submission and the entrants name and likeness during the challenge and for three years after. Submission components may be displayed publicly. Open source components must respect their licenses.

## Financial or preferential support

The project must not have been developed, or derived from a project developed, with financial or preferential support from the sponsor or administrator. Employee entrants may not submit a project developed as part of their job or with sponsor resources not available to all entrants.

## Judging and tie breaks

Stage One is pass or fail conformance. Stage Two uses four equally weighted criteria, Technological Implementation, Design, Potential Impact and Quality of the Idea. The sponsor may use expert panels, peer review, automated AI driven analysis or any combination. Judges may change during the judging period.

Tie breaks compare Technological Implementation, then Design, then Potential Impact, then Quality of the Idea. If still tied, the panel votes.

Sources, Devpost rules, section 6.

## Prizes and payment

Prizes are non transferable. The sponsor may substitute an equivalent or greater prize. Winners must pass identity, qualification and role verification, complete affidavits and tax forms, and may need a W-9 or W-8BEN. Prizes are delivered within 60 days of receipt of the required forms. Winners pay fees, currency costs and taxes.

An employee entrant is only eligible for the employee prize.

## Publicity and privacy

By entering, the entrant consents to promotion and display of the submission and to use of name, likeness, photograph, voice, opinions and hometown for promotional purposes, worldwide, without further payment, unless prohibited by law. Personal information is handled under Devpost's privacy policy.

## Modification and cancellation

The sponsor may cancel, suspend or modify the challenge for technical failure, fraud or events outside its control. It may disqualify an entrant for tampering, rule violations or unsportsmanlike conduct. The official rules prevail over other challenge materials if there is a conflict.

## Form fields and known bugs

- The employee checkbox on the Additional info step was required with no No option. It was made optional after a bug report on 9 December 2026.
- There is no dedicated Otari email field in the draft submission. The Otari email is handled through the Otari account and the voucher link. The credits were exhausted.
- Devpost may show the deadline in the viewer's local timezone. Treat 16:00 UTC as the canonical moment.

Sources, forum threads 46136 and 46173.

## Practical eligibility checklist for this team

- [ ] Confirm every team member is at least 18 or the age of majority in their country.
- [ ] Confirm no team member is an employee of Cognizant, Mozilla, AWS or an affiliate, or accept the employee prize limitation.
- [ ] Confirm no team member is a judge or works with a judge.
- [ ] Confirm the project is new or substantially updated after 11 November 2026.
- [ ] Confirm every third party API, dataset and asset is licensed for this use.
- [ ] Confirm the prize can be received and taxed in the entrant's country.
- [ ] Confirm the public site will stay live and free until 18 January 2027 at 5:00 pm Pacific.
