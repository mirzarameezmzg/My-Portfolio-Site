# Unified Rahnuma release status — December 14, 2026

The corrected `2026-12-14.unified.2` UI baseline remains reproducible at `b78584aa0e752c23520b32b5a4f1814237567f2c`. The multilingual catalogue candidate `2026-12-14.unified.3` was deployed to the owner-only preview from Sites source `cac6d2d877e71abdbbb82cc7a2b1faee32ffee17`. The subsequent compact candidate `2026-12-14.unified.4` is at `ad666c9248dc6e5e203a38323a6d8750432600cd`. Its review artifact is `dist/`. Check the actual site release marker after any publication.

## Compact acceptance

[Chromium and axe run 49274092444](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49274092444) passed. The active conversation used the following shares of the dialog height after a long fixture-backed answer:

| Browser viewport | Conversation share |
| --- | --- |
| 320 × 740 | 80.1% |
| 375 × 812 | 81.9% |
| 390 × 844 | 82.6% |
| 768 × 850 | 78.0% |
| 1024 × 768 | 78.0% |
| 1440 × 900 | 78.0% |
| 844 × 390 landscape | 65.4% |
| 1024 × 360 short | 62.2% |

No axe violations were detected within the dialog in these fixtures. The composer remained within the viewport, the answer did not cause horizontal scrolling, and keyboard Escape followed by reopening retained the message. The fixture intercepts Turnstile and the Worker only in the local test browser. It is not a hosted latency result, a screen-reader certification, a physical mobile keyboard test or a native installation test.

The new catalogue route uses the existing verified ChaskaBox fact in English, Urdu and Roman Urdu when the topic is explicit or safely established by the prior turn. Local regression cases passed. The route avoids a network wait for that specific answer. Other questions still use the existing hosted endpoint and security settings. Hosted multilingual timing and extended conversations in both layouts still require evidence. The earlier hosted 20-message test applies to the `unified.2` baseline.

[Controlled production promotion](PRODUCTION-PROMOTION.md) specifies the `dist/` overlay, noindex and service-worker release checks. Production approval is separate. Additional expenditure was $0.

## Extended acceptance and deployment status

[Chromium run 49274468507](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49274468507) passed at `8e75b850ce5981795c27a2b49e4ef8af1da8beab`. Compact and expanded mode retained 22 messages, including ten English, Urdu and Roman Urdu fixture-backed replies of 600–620 characters. The previously failing Urdu catalogue follow-up used the real deterministic route and was visible by 11 ms in that CI observation. That measurement includes local browser automation overhead and excludes the production network and model. Physical keyboard and native PWA remain open.

The owner-only Sites deployment is still `unified.3`. The execution environment disconnected before packaging and publishing `unified.4`. The compact frontend is committed and browser-tested, with live publication and verification still open. Production was untouched.

## Latest finalization

The owner reported hosted unified.4 at f933513 with 400 × 560 desktop dimensions and 20 retained messages. Unified.5 at 25285e9 removed the visible ticker heading and passed CI run 49276354021. Unified.6 adds local profile lookups and broader professional route tests. These are review changes; publication must be separately verified. Online model results, native installation and physical voice are still open. Do not infer production performance from local or fixture results.
