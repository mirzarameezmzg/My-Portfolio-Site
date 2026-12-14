# Rahnuma and PWA release readiness

9 December 2026. Production remains pending final owner approval. Additional incurred expenditure was $0.

## Reconciliation and preview

- The accepted baseline was `1d1915ff0477ec9b17d7f39ff4964f183285444d`. The latest production branch `main` was `ca0cc0a4bec8a45aa3846ba6015b112945cc4085`. Its tree was identical to the shared ancestor, so merge `576173701c6b1651ec3d9d34295657233489018c` retained the accepted development tree byte-for-byte. GitHub showed zero commits behind main. The main ref was unchanged.
- [Owner-only HTTPS preview](https://rahnuma-release-preview.gallantacorn6.chatgpt.site). Deployment succeeded and an unauthenticated HTTPS request returned 401. Open it with the same ChatGPT account. The preview adds noindex to the homepage and uses the existing local Rahnuma fallback. No production DNS, GitHub Pages configuration, or WhatsApp account was changed. The hosting access wrapper may affect the authenticated first launch on an installed mobile app. This remains a physical-device check.

## Release evidence

| Check | Result |
| --- | --- |
| Routing and backend regression | 338/338 local routing cases passed. Worker and quota tests passed with doubles. The prior Wrangler dry run recognized the AI and Durable Object bindings. |
| Chromium PWA | Zero manifest installability errors. Install button event wiring, mobile navigation, cached icon, first-open offline Rahnuma, release rejection, valid update, and legacy cached migration passed locally. |
| Native installation, standalone and splash | Pending Android Chrome, iOS Safari, and supported desktop browser on the HTTPS preview. The headless Chromium runtime did not expose native PWA installation. |
| WhatsApp and human handover | Local browser verified no draft URL before confirmation, correctly encoded draft after confirmation, revocation after an edit, and Contact anchor navigation. No outbound message opened or sent. |
| Accessibility and performance | Local preview Lighthouse performance 99 mobile and 100 desktop. Accessibility and Best Practices 100 on both. Axe passed the mobile app navigation check. |
| SEO | Local preview scored 66 because its intentional noindex fails the crawlability check. The production branch and its SEO files were preserved. |
| Live inference and security | Pending authenticated Workers Free deployment, actual multilingual output, provider quota enforcement, benchmark ranking and latency. No Google OAuth approval was received after the prior automatic origin review denial. |
| Physical voice | Physical microphone transcription, audible playback, and Urdu pronunciation remain pending. |

For physical QA, sign in to the owner preview in the target browser. Check the MR icon and splash, open from the installed icon, use bottom navigation, relaunch after turning off connectivity and try the local assistant. Then reconnect and apply a versioned update when available. For voice, verify an English and Urdu transcript and listen to the Urdu reply, noting device, browser, selected voice and actual behavior.

## Rollback

Keep `main` at its pre-release commit until approval. If a future production rollout must be reversed, disable AI in the Worker first and restore the approved portfolio from the pre-release commit. If the root service worker has already reached devices, ship the restored homepage and matching offline assets under a fresh PWA release value, keeping an update-capable worker available. Verify that an installed client adopts it and opens offline. Deleting the worker alone may strand stale clients. See [the PWA release notes](PWA-RELEASE.md) and [Phase 2 verification](assistant/PHASE-2.md).

## Cloudflare Git deployment check — 9 December 2026

The owner verified Workers Free in the dashboard and configured Workers Builds to track `rahnuma-phase-2`, with root `/assistant` and deploy command `npx wrangler deploy`. An earlier successful build log showed the legacy configuration rather than the Phase 2 configuration. This documentation-only commit requests a fresh branch-triggered backend build. AI and Free plan confirmation flags remain disabled in source; verify the deployed version, bindings, and actual settings before enabling inference. No website production merge or DNS change is authorized.
