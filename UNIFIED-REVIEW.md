# Unified portfolio review

Release `2026-12-14.unified.6` (review source; publication pending). Serve `dist/` to review the private web candidate. The repository root retains the live GitHub Pages frontend at `db4028a`; publishing this review branch with the root as HTTP document root would serve that existing frontend. The private candidate uses relative navigation and a staging endpoint and retains noindex. Production promotion is a separate reviewed operation. Preserve the main custom domain, stable favicon, robots settings and existing Worker configuration when preparing it.

- Run `python3 -m http.server 4173 --directory dist` for a local static preview.
- Run `node --test assistant/worker.test.mjs` and `node assistant/benchmark-retrieval.mjs` for Worker regression and deterministic retrieval.
- Run `python3 tests/fixtures/check-static.py dist` and `node tests/fixtures/offline-current.cjs dist` for source and simulated cache checks.
- Run `node tests/pwa.test.cjs` with Playwright, axe-core and Chromium available. This suite includes update checks and browser-only PWA probes. Physical installation and voice need a device.
- The Worker patch is retained in the review branch. Hosted answers still use the existing staging Worker until a separate authorized test deployment safely applies the review revision.
- The previous private Site version is `appgprj_6b196e2a8e5081919218e27cb167c2a3~appgver_0b85e905f9048191b1543173fcd5b9b6` at `6733f20075a2b938b08eeb16392c9397941bf7c8`. Restore using its existing archive and owner-only deployment action, or republish that exact source tree. If a future production release needs rollback, revert its promotion commit and confirm Pages returns the approved state at `db4028a298e5274d0df703e5b8d8a2d0956310b3`. Restore a Worker separately using its pre-release deployment version. Leave quota, Turnstile, DNS and ownership unchanged.
