# Rahnuma development release review

**9 December 2026 · Pakistan time**  
**Production approval pending** · [Development branch](https://github.com/mirzarameezmzg/My-Portfolio-Site/tree/rahnuma-preview)

## Results

| Item | Result | Evidence and limitations |
| --- | --- | --- |
| Homepage restoration | Pass in isolated branch | The closed launcher adds only a small compass button. The working portfolio HTML, metadata, original assets, contact flow and existing app preview are inherited from main. |
| Browser rendering | 9/9 widths passed | Chromium at 320, 375, 390, 414, 768, 1024, 1280, 1440 and 1920 px. Dialog and document fit, language switching, source navigation, active conversation history, reset, Escape and focus return exercised. No physical device keyboard, Firefox or WebKit run. |
| Local retrieval | 338/338 curated cases | English, Urdu, Roman Urdu, mixed language, informal spellings and follow-up, unsupported, ambiguity and injection cases. The bank includes generated paraphrases around curated intents. This score does not measure answers to unconstrained user questions. |
| Automated accessibility | No axe violations in open chat at 390 and 1440 px | Automated checks only. Manual assistive-technology testing remains pending. |
| Model playground | Gemma 4 26B 6/6, GLM-4.7 Flash 6/6, Qwen3 30B-A3B FP8 6/6 | Public playground, identical batch, expected and observed labels [13, 9, 3, 0, 14, 99]. The result is a tie on six smoke questions. It does not establish latency, hallucination rate or production inference quality. |
| Contact | Inherited contact form and social destinations | Portfolio QA previously observed a correctly encoded email draft. Assistant source links were exercised in preview. LinkedIn blocked the programmatic link check in the prior audit. Other public URLs returned HTTP 200 then. No messages sent. |
| Speech | Mic Listening and readable playback fallback verified | Chromium exposed zero synthesis voices in the test environment. Supported-browser voice selection is implemented. Actual spoken-input transcription, audible playback and Urdu pronunciation remain unverified. |
| Endpoint and quota | Local binding-double tests passed | Invalid origin and oversized data were rejected. Three calls/minute per client and 20 total/day passed concurrent tests. An authorized Cloudflare account is necessary to verify the real SQLite Durable Object and Workers AI binding. |
| Production status | Not deployed | Main remains at the pre-upgrade baseline. No DNS change, account purchase, paid subscription, Cloudflare API token or paid gateway was used. Additional incurred cost was $0. |

## Lighthouse

Local preview snapshots, with portfolio assets served from fixture storage and the assistant closed. Desktop and mobile results are lab measurements. The earlier 90 mobile and 91 desktop results were collected over the public production URL and its network path, so these scores do not demonstrate a production improvement.

| Mode | Performance | Accessibility | Best Practices | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 95 | 100 | 100 | 100 | 1.5 s | 0.001 |
| Desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.002 |

The prior public Lighthouse run flagged a mailto request and reported a mixed-content inspector issue. It identified no HTTP asset. The email-draft workflow was kept. The preview audit used localhost, so the live Best Practices result cannot be inferred from this comparison. The assistant is loaded on first use and adds about 9 KB of gzipped HTML and JavaScript in total, plus the small SVG.

## Release decision

Ready for visual and local-fallback review. Production release and AI activation are separate approvals. The current backend is an optional model-assisted router that returns approved fact IDs. Freeform AI-authored replies, hosted preview and account-backed AI were not shipped. An authorized Workers Free account is required for the account test. Actual voice should also be checked on a supported physical phone before voice quality is advertised.

The name Rahnuma is used as approved. A similarly named Pakistani career-guidance product surfaced during public research. Present it as Mirza Rameez’s portfolio assistant. The compass artwork was drawn independently. The name review is not trademark clearance.

## Maintenance and rollback

Edit `knowledge.mjs` when an approved professional fact changes. Add regression cases in `evaluate.mjs` and regenerate the bank using `node assistant/evaluate.mjs --export`. Run the command with `--results` to reproduce per-case responses, timings and pass status. Run `node assistant/worker.test.mjs` before backend changes. Use `benchmark.mjs` only after confirming an authorized, dedicated Free account. The original main commit is `aba7f2e3b606ab6e88831e9e170f506d0bb13977`. To roll back after an approved merge, revert the Rahnuma changes in the repository and redeploy the normal GitHub Pages workflow. Keeping the endpoint absent or Workers AI disabled gives the same verified local fallback.
