# बही खाता (Bahi Khata)

**Built for the EY Techathon 7.0 hackathon, Problem Statement 3: AI for every business.**

A voice-first guide to GST registration for small Indian businesses. An owner explains their business in Hindi, Hinglish or English. Bahi Khata finds the registration path, checks their papers for points an officer may question, and prepares a mock application or a brief for a CA.

**Try it:** [open the guide](https://bahi-khata-app-azure.vercel.app/app), [see the demo with made-up shops](https://bahi-khata-app-azure.vercel.app/app?demo) or [start at the landing page](https://bahi-khata-app-azure.vercel.app). Please use made-up names and papers.

It is a hackathon prototype. It files nothing, approves nothing, and is not a government or EY product.

![The landing page: a red cloth account book with a paper label to write on](screenshots/cover.png)

| Weigh your sales against the limit | See the result change when the business does |
|---|---|
| ![A shop balance with yearly sales on one pan and the GST limit on the other](screenshots/balance.png) | ![A handwritten ledger where the old result is struck out](screenshots/ledger.png) |

## Run it
Needs Node 22 or newer. No packages to install.

    git clone https://github.com/TactualCoder24/bahi-khata
    cd bahi-khata/app
    npm start          then open http://localhost:5173 in Chrome
    npm test
    npm run eval

Run everything from the `app` folder. With the app running and a key set, these repeat the AI measurements:

    node eval/unseen.js --ai
    node eval/audio.js
    node eval/papers.js

The landing page is at `/` and the guide is at `/app`. The guide starts empty. For made-up example businesses and sample papers, open http://localhost:5173/app?demo.

It works without a key, using Chrome's speech recognition and typed papers. For better speech and photo reading, copy `app/.env.example` to `app/.env` and add a free Gemini key. Google may use free-tier content to improve its products, so use made-up people and papers only.

## Put it online
Import the repository on Vercel, set Root Directory to `app`, and add `GEMINI_API_KEY` under Environment Variables. `app/vercel.json` holds the rest. The online version accepts at most 20 AI calls a minute and 200 a day from one visitor. The count is kept in memory, so it slows misuse but is not a hard cap.

## How it works
1. `app/src/gst/listen.js` and the AI model each read the sentence. If they disagree, Bahi Khata asks.
2. `app/src/gst/rules.js` decides the path with ordinary code. AI never decides.
3. `app/ask.js` answers the owner's own questions. Code finds the right sections, AI writes a short answer and copies the words that prove it, and code rejects the answer if those words are not in the document or if it contains a number the document does not. It never answers "ask a CA".
4. `app/src/interview.js` asks a question only if an answer could change the result, and confirms a number only if a likely mishearing would change it.
5. `app/src/gst/officer.js` checks papers against CBIC Instruction 03/2025-GST, the instruction officers follow.
6. `app/src/pack.js` writes the decision pack, mock REG-01, mock REG-04 reply or CA brief.

Everything specific to GST is in `app/src/gst/`. Official documents are in `app/sources/`. Tests check that every fixed quote is really in them and is still the law today. `app/sources/law-now.txt` holds the current wording of the Act and Rules (to 31 October 2025, from ICAI's bare-law book) and the rules changed on 1 November 2026.

## Results so far (31 December 2026)
**Typed sentences the rules were not written for (26 sentences, 52 facts)**
| | Right | Left for a question | Wrong |
|---|---|---|---|
| Built-in rules only (baseline) | 43 | 6 | 3 |
| Rules and AI together | 48 | 4 | 0 |

The rules were improved after seeing set 1, so the baseline flatters them: on first sight they got 23 of 31 there. Set 2 was never tuned to (12 of 21 alone, 18 of 21 with AI).

**Spoken Hinglish through the AI (8 clips, 22 facts at each noise level, latest run)**
| | Right | Left for a question | Wrong, but the app asks | Wrong, result unaffected | Wrong and unnoticed |
|---|---|---|---|---|---|
| Clean | 20 | 0 | 1 | 1 | 0 |
| Busy shop (10 dB) | 22 | 0 | 0 | 0 | 0 |
| Very noisy (0 dB) | 16 | 3 | 2 | 0 | 1 |

These voices are synthetic, and bugs found with these clips were fixed, so they are no longer unseen. "Monthly 1 and a half lakhs" was read as half a lakh in this run; that is fixed and tested, but the table is unchanged. The unnoticed error was "furniture" heard as "printing". Results vary between runs.

**Owners' own questions (real AI):** 24 development questions, all as expected on their latest run. Two of them have no answer in the documents, and Bahi Khata said so. Of 6 new questions, 4 were right the first time and 2 were held back instead of guessed. Both now work, so those are no longer unseen. The expected answers were checked against the documents, not by a CA.

**Paper photos:** 5 of 5 fictional papers handled correctly, including tilted, dim and Hindi ones. In later repeat runs some calls were refused by the free-tier limit; every answered call in the runs checked was right. In one earlier run the AI accepted a blurred bill, so the app now measures blur itself.

**Misheard numbers (simulation, 259 trials):** never confirming gives 52 wrong paths; always confirming gives 0 with 259 extra questions; Bahi Khata gives 0 with 117. The mishearings come from Bahi Khata's own list, so this shows the logic works, not how microphones perform.

## Speed and cost
- AI replies: about 1 second for text and 2 for speech or a photo (medians). The slowest was about 17 seconds, when the free tier was busy.
- If the AI is busy, the server retries and switches model. If that fails, the recording is kept and can be sent again.
- Cost now: nothing, on the free tier.
- Paid estimate: about $0.003 a case (roughly 30 paise at an assumed ₹90 to the dollar). This uses measured tokens (about 500 in and 115 out per spoken answer, 1,180 in and 65 out per photo), 6 spoken answers, 2 photos, and list prices of $0.30 and $2.50 per million tokens. Each question the owner asks adds about $0.0015, because the passages are sent along. Check the current prices before quoting this.

## Not yet tested
- Real people's voices and accents, and real phone photos
- Answers checked by a CA: `app/eval/ca-cases.csv`

## Known limits
- All states are covered. Four points the documents do not settle get a safe step and a ready brief: marketplace goods sellers between ₹20 lakh and ₹40 lakh, small handicraft makers selling to other states, exempt sellers who pay reverse charge, and restaurants wanting both composition and a delivery app. Goods missing from the rate chart are handled the same way.
- The law text is current to 31 October 2025 plus Notification 05/2026. The rate chart is current to 31 March 2026. Later changes must be added by hand.
- Agents, temporary stalls, reverse charge and handicrafts are noticed only if the owner mentions them. SEZ units and companies' papers are not covered or detected.
- Mixed taxable and exempt sales are not analysed.
