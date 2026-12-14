# Rahnuma Phase 2 release evidence

December 9, 2026. Baseline: `rahnuma-preview` at `5528f3044bf69b0b4c457960d339d86170c9be17`. Review branch: `rahnuma-phase-2`. The public homepage and baseline branch are outside the release.

## What changed

- A configured Worker can generate natural statements from up to four retrieved public portfolio entries. It receives the current question, up to two prior visitor questions and up to three trusted catalogue IDs. Local fallback is available on invalid output, network error, provider error or quota rejection.
- Each generated statement must cite an allowed retrieved entry and quote an exact evidence substring. The validator rejects unknown IDs, unmatched evidence, unsafe markup, direct links, unsupported numeric claims and some high-risk assertions. The UI renders plain text and creates source links itself from the public catalogue. Exact quotes and word overlap do not prove semantic entailment. New unsupported qualitative claims and weak paraphrases remain release risks until judged on real samples.
- WhatsApp draft review asks for service, brief and optional timeline and budget. Confirmation reveals a draft link. Changing any field revokes confirmation. Closing clears the data. The browser never sends the message. The existing destination returned HTTP 200 at WhatsApp's official click-to-chat endpoint. This confirms link resolution, not ownership, delivery or API eligibility.
- The Worker is named `rahnuma`. Its AI and Free plan confirmation flags default to false. The static preview leaves the endpoint unset. A client HMAC key, origin allowlist, request size and context bounds, 240 model output tokens and transactional quotas of three inference calls per client per minute and twenty per UTC day are retained. The client times out after 8.5 seconds and does not retry. The server count is charged against the quota even if the browser disconnects.
- Configured mode discloses Cloudflare processing. The Worker has no conversation database. WhatsApp form fields do not enter inference context. Only rotating HMAC client identifiers and counters are stored for quota bookkeeping. CORS is a browser control, not authentication. The global cap limits inference abuse.

## Engineering verification

| Test | Result |
|---|---|
| Local routing | 338/338. This is routing coverage only. |
| Worker validation and limits | Passed with local AI and storage doubles. Includes prior-turn propagation, valid prose, bad source IDs, invalid quotes, disallowed claims, privacy screening, malformed input and concurrent quotas. |
| Browser | Chromium at 320, 375, 390, 414, 768, 1024, 1280, 1440 and 1920 px passed local reply, viewport bounds, consent before revealing a WhatsApp draft, edit revocation and Escape focus restoration. |
| API resilience | Browser test intercepted a generated reply and a subsequent 429. Source links, history and local fallback were checked. |
| Accessibility | Zero axe violations in the open assistant and inquiry form at 390 and 1440 px. This is an automated check. |
| Lighthouse on local fixture | Mobile 95 Performance, desktop 100. Accessibility, Best Practices and SEO 100 for both. These are same-environment lab snapshots, not production throughput metrics. |
| Voice | Microphone reached Listening. No real voice transcript was recorded. The test browser had zero installed voices and displayed the text fallback. Physical microphone transcription and a supported Urdu voice are release checks. |

## Generated-answer evaluation

A free public playground smoke test used public portfolio evidence and asked for natural grounded answers, independently of the 338 routing tests. Gemma's six-item batch came back with a truncation notice. Qwen returned “Response failed” for the batch and a shorter Urdu prompt. Gemma answered the shorter Urdu follow-up accurately, naming catalogue management and AI-assisted product search. In the subsequent Roman Urdu/mixed test, Gemma identified SOPs, user guides and training material, gave the correct degree, and acknowledged that certification was unverified. Its mixed reply used Latin-script Urdu rather than Urdu script. GLM named the verified writing services and acknowledged that certification was unverified, but its response was truncated before it supplied the degree. These observations cover small samples and provide no representative latency or hallucination rate. No superiority claim is warranted.

The benchmark script prepares 14 representative English, Urdu, Roman Urdu and mixed fixtures for Gemma, GLM and Qwen. Its default execution prints the suite and does not make API calls. Opt-in execution requires account authorization and independent Free plan verification. It records raw responses, grounded validation status and elapsed time. Grade each result independently on factual accuracy and relevance (pass/fail), appropriate language and script (pass/fail), and count unsupported claims separately from refusals or unavailable responses. Compare latency only across completed calls under the same conditions. This account-backed benchmark and human grading are still pending.

## Account and release path

Create or authorize a dedicated isolated Cloudflare Workers Free account and manually confirm that no billing method, paid plan or prepaid credits are configured. No credentials belong in the repository, chat or HTML. Keep both flags false until that verification and preview authorization. Use a Workers AI scoped token in the authenticated environment, add `RATE_KEY` as a Worker secret and limit origins to the authorized development preview. After an authorized test deploy, first verify provider quotas and successful speech-device QA separately. Deployment of the public homepage requires final approval. To roll back, keep the accepted baseline intact or revert Phase 2 on the development branch.

Cloudflare documents a 10,000-neuron daily allocation for Workers Free. The app's twenty-call quota is independent of the account quota and is not a neuron estimator. No paid service was activated and no user-account inference charges were incurred.

## WhatsApp API and coexistence

Phase 1 uses the official Click to Chat scheme with a URL-encoded draft. Meta's official Cloud API coexistence option uses Embedded Signup for eligible existing WhatsApp Business app users. Meta's documentation describes account conversion, asset sharing, a verification code, in-app confirmation and optional history sharing. Authorization and number-specific eligibility would have to be verified before connecting this portfolio's number. For any API-only trial, use a Meta test number first. Meta's pricing is category- and market-dependent, with a 24-hour service window for non-template replies. Keep Phase 1 under the zero-expenditure constraint. No production number, account, history, webhook or API integration was connected.

- [Cloudflare Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [WhatsApp Click to Chat](https://faq.whatsapp.com/5913398998672934/)
- [Meta coexistence documentation](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/)
- [Meta messaging pricing](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/)
