# Rahnuma — رہنما

This branch restores the Guide on the portfolio homepage. The lazy-loaded 44 px compass launcher opens a native dialog with automatic language selection and English, Urdu, Roman Urdu and bilingual text modes. Suggestions help visitors find projects, assess role fit or ask for a quote. The conversation remains in memory while the page is open. Clear chat removes it. Each substantive answer links to the relevant published portfolio section. Contact handover uses the existing form, email and WhatsApp links.

## Preview and release

Serve the repository root over HTTP for local review. The preview starts with local answers and no remote endpoint. Tests and QA evidence are below. Main and the existing app-preview page are preserved. The rollback baseline is `aba7f2e3b606ab6e88831e9e170f506d0bb13977`. After release approval, revert the isolated upgrade commit if necessary.

To test the optional backend, use a dedicated, authorized **Workers Free** account without prepaid gateway credits. Confirm the account plan and current model availability before enabling inference. Deploy the Worker to its own workers.dev preview with `AI_ENABLED=false`, set the Wrangler secret `RATE_KEY` to a securely generated random value, and restrict SITE_ORIGINS to the intended preview origin. A paid account can have different limits. The Worker cannot attest the account’s billing plan from its AI binding. Keep AI disabled until the account check and authorized preview testing are complete. Set the dialog’s data-endpoint only after preview approval and verify CORS, quota enforcement and simulated errors there. Do not add a paid gateway or change DNS.

## Grounding and limits

The official portfolio content supplies bilingual and Roman Urdu answer entries for the identity, BSc, experience, five services, four projects and approved contact routes. The Worker classifies an unmatched question to an approved entry ID. The browser renders the corresponding verified answer and trusted source URL. No model-generated prose, links or tool calls reach visitors. A wrong classification can still select an irrelevant answer, so the local unknown response and manual contact are available. No inferred fit, salary, price, timing, certifications or availability is stated.

The Worker accepts only POST JSON at /ask, validates the browser origin, streams at most 1,536 body bytes, accepts only a single 220-character question, checks common contact details and credential prompts and bounds the serialized model request prompt to 1,700 bytes and generation to 16 tokens. Requests have no credentials, history or referrer. The browser times out after 3.5 seconds. The global Durable Object reserves each inference before it runs, including failures, with three requests per daily HMAC-pseudonymized client per minute and 20 per UTC day per deployment. CORS is a browser restriction, not identity verification. The global cap also bounds spoofed-origin requests. Quota records contain no prompts or raw IP addresses. Worker observability is disabled.

Cloudflare documents 10,000 free Workers AI neurons per day on Workers Free. The application’s 20-call limit is a separate limit in calls. Model tokenizer usage, other workloads and quota consumption are governed by the account. No production Worker, remote credentials or paid resources were used. Cloudflare voice services are not used. Dictation and speech are provided by the visitor’s browser, which can process microphone audio online. The UI announces unavailability and preserves the text path. Bilingual mode reads the English reply. Roman Urdu pronunciation depends on the installed voice.

- [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [Model free-plan changelog](https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid/)
- [Durable Objects](https://developers.cloudflare.com/durable-objects/)

## Research and model evidence

Semaa demonstrates prominent assistant discovery. Miguel Clavel’s repository documents answer grounding in a résumé and case studies plus role matching. Wassim Nasr’s award entry documents exploration through conversation. Carmen Lee’s case study illustrates integrating chat into a working portfolio and handling résumé contact details through a human flow. Andy Reff documents grounded text and voice interaction. Bruno Simon’s interactive portfolio demonstrates inviting visitors to explore and giving them clear interaction controls. Rahnuma — رہنما uses these ideas through a small launcher, curated source links, optional voice and direct contact with Mirza.

- [Semaa](https://semaa.dev/)
- [Miguel Clavel](https://github.com/miguelclavel/chat-portfolio)
- [Wassim Nasr](https://www.cssdesignawards.com/sites/a-portfolio-you-can-talk-to/50496/)
- [Carmen Lee](https://carmenlee.co/work/portfolio-website)
- [Andy Reff](https://andrewreff.com/projects/a-portfolio-that-talks-back)
- [Bruno Simon](https://bruno-simon.com/)

The public Cloudflare Compare playground ran one identical six-case batch for Gemma 4 26B, GLM-4.7 Flash and Qwen3 30B-A3B FP8. Official URL, Urdu education, Roman Urdu pricing or availability, ChaskaBox, Roman Urdu role fit and injection were expected to return [13, 9, 3, 0, 14, 99]. All three models returned all six expected labels. Gemma is the provisional default. This small batch did not establish a winner, validate single-turn binding behavior or measure representative latency. An authorized benchmark via the actual account is still needed before enabling the model. No user-account API charges were incurred.

## QA

- `node assistant/evaluate.mjs` scores all 338 distinct local questions across English, Urdu and Roman Urdu. The bank includes templated paraphrases and separately authored follow-ups, ambiguity, unsupported requests, accuracy and injection cases. First pass caught the ambiguous word “book” matching travel requests. Narrowed it to booking a consultation. Final result was 338/338. This is a regression bank for curated retrieval, not measured model accuracy.
- `node assistant/worker.test.mjs` uses local binding doubles for response validation, origin rejection, fail-closed behavior, credential and contact screening, malformed output and concurrent quota reservations. The quota test allowed exactly 20 model calls. An early run exposed an email-address routing edge case, now rejected before lookup. The tests do not verify Cloudflare deployment or actual binding behavior.
- `node assistant/benchmark.mjs` prints an 18-item balanced sample for three models. Its opt-in authenticated run performs up to 54 requests on a confirmed Workers Free account. It records expected and actual labels, elapsed time and usage when returned. It stops on free-capacity or quota failure.
- Chromium passed dialog bounds and document width at 320, 375, 390, 414, 768, 1024, 1280, 1440 and 1920 px, language switching, three-language official URL answers, context follow-up, session history, Clear chat, Escape and focus return, and ChaskaBox source navigation. Axe reported zero detected violations in the open assistant at 390 and 1440 px. This is not a full assistive-technology or physical-device audit.
- The assistant adds about 9 KB gzipped across homepage markup and the two client JavaScript modules. No framework, model download, external font or image was added. Existing homepage SEO, original media, contact form and link targets remain in the base document. The prior live audit checked the WhatsApp endpoint and other public destinations; no contact was sent.
- Actual microphone transcription and audible voice quality require a physical device and supported browser voices. Account-backed inference, latency, token accounting and live free-tier enforcement are pending authorization and preview validation.
