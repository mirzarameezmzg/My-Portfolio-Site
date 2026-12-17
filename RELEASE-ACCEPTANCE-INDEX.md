# Portfolio release acceptance evidence
This index consolidates independent acceptance branch pins. It is not production approval, and no code from a test-only branch must be merged wholesale.

| Acceptance area | Reproducible branch | Exact version tested | Passing CI |
| --- | --- | --- | --- |
| Worker / 16 validation fixtures | review/rahnuma-final-acceptance-tests | 6c0a97680bfe5e79c58eb63adcaa09c5fbd3f1e7 | [49482440303](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49482440303) |
| Chromium, Firefox, WebKit | review/portfolio-cross-browser-acceptance | d8f5c5d66e94a47050690cd3c1125f684048324c | [49482576092](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49482576092) |
| Lighthouse / automated WCAG | review/portfolio-lighthouse-acceptance | 14b58d6c671ea9dd7d546a389ebce0b51c899ab6 | [49482761479](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49482761479) |
| Five locally enforced HTTP protections | review/portfolio-security-acceptance | e72b6cf06fc0708c9e821b40188062f3d0a28273 | [49483173234](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49483173234) |

A local success does not prove that the hosted responses emit headers or that real devices support speech and standalone installation. No production deployment, persistent HSTS, DNS change, or paid service was approved by these runs. Test credentials are fixtures only; never put staging secret values into this repository.

Current production rollback reference (verified 2026-12-16): f6798448ad55c4c61fbd277248127d9bc83518d4, release 2026-12-15.portfolio.hero.1. Historical previous production reference: 32019afd381f4a6b90a4609ba6f1632a1bb88ea1. Before any release, record the active Pages deployment and service-worker release. An approved rollback reverts the promotion to the prior known-good source with a fresh, matching shell/cache release marker; verify the custom domain, favicon, CV, inquiry draft and app update after rollback. Do not force-push main or repoint DNS.

## Final .9 acceptance — 16 December 2026

Reviewed site source: `0a2b8cfb51f0b10edca0b27a180b0c23f14e5ee6` (release `2026-12-16.portfolio.9`).
The final QA branch at `aa2f06b4001573c13326a1d2bdb330030228bdaa` adds workflow files only. The release gate branch incorporates main's ancestry and preserves its original hero cache acceptance script, without altering reviewed site assets or enabling hosted inference.

| Check | Evidence |
| --- | --- |
| Final candidate browser, deterministic SOP follow-up and PWA checks | [49748295085](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49748295085) |
| Mocked speech controls and delayed microphone end | [49748295172](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49748295172) |
| Chromium, Firefox, WebKit on exact .9 source | [49774273013](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49774273013) |
| Lighthouse and axe on exact .9 source | [49774273090](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49774273090) |

Local Lighthouse scores: mobile performance 92, accessibility 100, best practices 100, SEO 100; desktop 100 in all four. Mobile LCP 3.229 s and desktop LCP 0.623 s; total blocking time 0 ms in both lab runs. Axe detected no violations in twelve scanned states. Incomplete checks include contrast, aria-valid-attr-value and video-caption, which are not evidence of universal WCAG conformance. Browser emulation is not physical-device acceptance. Chromium local offline reload, local reply and CV passed.

### Remaining acceptance gates
- Real-device English and Urdu automatic playback, actual pronunciation, and mobile assistive technology. The .7 physical test required manual playback and found poor Urdu pronunciation. No .9 physical pass has been recorded here.
- Hosted AI benchmark and live verification under the reported owner-only security headers: 7/60 planned attempts reported (3 hosted replies, 3 quota rejections, 1 verification timeout); one hosted SOP follow-up was incorrect before the deterministic local repair. Do not interpret a locally answered regression as a hosted model success. Respect the existing free-plan schedule.
- The owner-only preview and five response headers were reported verified. Reconfirm hosted Turnstile and inference compatibility during scheduled testing; do not copy credentials into public source. No HSTS or production DNS change.
- Google indexing/favicon are external processing; no guarantee of ranking or display.
- Analytics property reportedly exists, but tracking must remain disabled until authorized.
- Production promotion requires separate explicit approval. The source intentionally remains local-only; production publication does not implicitly authorize the hosted Worker. Review the main-to-gate diff and current deployment before promotion; keep the prior known-good desktop hero release for rollback.
