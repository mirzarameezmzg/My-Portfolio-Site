# Portfolio release acceptance evidence
This index consolidates independent acceptance branch pins. It is not production approval, and no code from a test-only branch must be merged wholesale.

| Acceptance area | Reproducible branch | Exact version tested | Passing CI |
| --- | --- | --- | --- |
| Worker / 16 validation fixtures | review/rahnuma-final-acceptance-tests | 6c0a97680bfe5e79c58eb63adcaa09c5fbd3f1e7 | [49482440303](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49482440303) |
| Chromium, Firefox, WebKit | review/portfolio-cross-browser-acceptance | d8f5c5d66e94a47050690cd3c1125f684048324c | [49482576092](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49482576092) |
| Lighthouse / automated WCAG | review/portfolio-lighthouse-acceptance | 14b58d6c671ea9dd7d546a389ebce0b51c899ab6 | [49482761479](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49482761479) |
| Five locally enforced HTTP protections | review/portfolio-security-acceptance | e72b6cf06fc0708c9e821b40188062f3d0a28273 | [49483173234](https://github.com/mirzarameezmzg/My-Portfolio-Site/actions/runs/49483173234) |

A local success does not prove that the hosted responses emit headers or that real devices support speech and standalone installation. No production deployment, persistent HSTS, DNS change, or paid service was approved by these runs. Test credentials are fixtures only; never put staging secret values into this repository.

Production rollback reference: 32019afd381f4a6b90a4609ba6f1632a1bb88ea1. Before any release, record the active Pages deployment and service-worker release. An approved rollback reverts the promotion to the prior known-good source with a fresh, matching shell/cache release marker; verify the custom domain, favicon, CV, inquiry draft and app update after rollback. Do not force-push main or repoint DNS.
