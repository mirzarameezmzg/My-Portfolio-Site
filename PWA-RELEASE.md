# Portfolio PWA development release

9 December 2026. This is part of the existing `rahnuma-phase-2` branch. Production approval is pending. The main site and installed app run the same root `index.html` and Rahnuma modules. The old app-preview page is a migration screen, with no duplicate homepage or assistant.

## Installation and migration

The root manifest supplies a stable root app ID, root scope and standalone display mode. It reuses the existing 192 and 512 px MR PNGs by their original repository paths, plus the existing dark splash colors. The approved opening animation still runs through the same homepage code. Safari uses the existing MR apple-touch icon. No platform-specific startup art was added.

Compatible prompt-based browsers get an **Install App** button in the footer. It only invokes a browser prompt in response to a visitor action. Apple devices show the corresponding manual install instructions. The four original mobile navigation destinations remain available on the website and in the installed app. The mobile navigation stays hidden at desktop widths.

The old GitHub Pages home URL resolves to the custom domain online. An old installation can still be tied to its original origin or preview scope. Visit the root in a browser, install the new app, open it once from its icon, and then remove the old shortcut. The migration page provides this path for preview installs. Its replacement worker retires only that preview scope's cache once the migration screen is ready. An offline GitHub Pages installation must reconnect before it can follow the site's redirect. No cross-origin cache or app transfer is attempted.

- [Chrome manifest app identity](https://developer.chrome.com/docs/capabilities/pwa-manifest-id)
- [Apple iPhone installation](https://support.apple.com/guide/iphone/bookmark-a-website-iph42ab2f3a7/ios/27)
- [Apple Mac installation](https://support.apple.com/guide/safari/ibrw9e991864/mac)

## Cache and synchronization

The root worker serves the latest matching homepage from the network and preserves an offline snapshot. The shell caches only explicitly listed resources, including the local Rahnuma fallback and approved poster. AI, external links, range requests and videos remain network-dependent. Inquiry data and arbitrary query URLs do not enter the offline cache.

A replacement worker only activates after caching the matching HTML and all listed assets. It normally waits for clients to close or the visitor to select **Update app**. Activating it removes only older root release caches. A worker whose HTML release marker does not match fails installation and leaves the active release available. The legacy preview has a separate migration cache. No other site cache is removed.

When modifying the offline shell or any precached JavaScript, CSS or asset, bump `pwa-release` in `index.html` and `RELEASE` in `sw.js` to the same new value, in one commit. Put any newly imported offline dependency in the allowlist. For rollback after a future deployment, publish the previous working shell and assets under a fresh matching release value, retaining the worker and migration screen so installed clients can apply the rollback. Removing the worker file alone can strand old caches.

## Development verification

- Chromium parsed the root manifest without errors and reported zero installability errors. A synthetic install prompt verified that the footer button calls the prompt. iPhone user-agent emulation verified the manual instructions.
- Mobile navigation, selected state, accessible navigation and hidden desktop bottom navigation passed. The legacy worker migrated a seeded old-preview cache, kept unrelated cache data and served the migration message offline.
- Root offline reload passed, including an app icon and first open of the lazy-loaded local Rahnuma assistant. An unlisted URL remained unavailable offline. A mismatched HTML/worker release was rejected. A matching release applied via the update button, reloaded, removed the old root cache and itself opened offline.
- Lighthouse local runs measured mobile performance 98 and desktop 100, with 100 Accessibility, Best Practices and SEO in both. An initial footer accessible-name error was fixed and rescored. These are local laboratory scores.
- The 338-case Rahnuma local routing regression and the Phase 2 Worker/WhatsApp fixture tests passed.
- **Native OS installation and standalone launch remain unverified.** Headless Chromium lacked `PWA.install`. Full Chrome could not launch in this test environment because its process socket was denied. Real Android, iOS and desktop browser install/launch on a secure preview origin remain release checks.

For the automated browser checks, run `node tests/pwa.test.cjs` in a checkout with Playwright, its Chromium browser and axe-core available. A custom Chromium executable can be supplied via `QA_CHROMIUM_PATH`. The test uses localhost port 4195 and introduces a failed and a successful release intentionally. Do not set the live AI endpoint or deploy the production homepage as part of this test.

## Hosted release status — 10 December 2026 (Pakistan)

- **Verified:** Cloudflare Workers Free is the account's current plan. Workers Builds uses the portfolio repository, branch `rahnuma-phase-2`, root `/assistant`, and `npx wrangler deploy`. Builds are enabled with include path `*` and no exclusions. The Phase 2 deploy hook showed no prior invocation. The exact reason the earlier documentation commit did not build remains unverified.
- **Verified:** A config change restricting CORS to the private preview triggered a branch build. Commit `df6cdc5ff4e3b60310cd824ebeeff5cee92390b8` deployed Worker version `7c8df676-fa3d-441a-ad86-d889cb860bb8`. Build output showed the AI and GATE (QuotaGate) bindings and both AI flags set to false. No billing, DNS or public portfolio changes were made.
- **Implemented but unverified on Cloudflare:** QuotaGate transaction limits, fallback behavior and WhatsApp draft handover. Local Worker and WhatsApp fixture tests passed; the Worker tests use stand-ins for both Cloudflare bindings. No message was sent.
- **Blocked:** Live AI and private-preview connection need server-verified preview access before activation. The current browser Origin allowlist restricts CORS, but does not authenticate direct HTTP clients. RATE_KEY is used for rate-limit identity hashing, not visitor authentication. Secret configuration, account OAuth review, live quota tests, model selection and benchmarking remain open.
- **Implemented but unverified on physical devices:** PWA installation, standalone startup, updates and microphone/voice, including Urdu pronunciation. On Android Chrome, iOS Safari and a supported desktop browser, sign in to the private preview, install and launch it, check its icon and standalone navigation, relaunch offline and ask Rahnuma a question. Reconnect and test updates. In the assistant, allow and then deny microphone permission, speak an English and an Urdu question, check their transcripts, and listen to an Urdu reply. Record device, browser version and each observed result.
- **Pending authorization:** Production merge, public backend connection and any WhatsApp Business account changes. For Worker rollback, keep both AI flags off and redeploy the known-good Phase 2 configuration from Git. Check the resulting version and preview-only origin. Website rollback uses the fresh PWA release value described above.

## QA authentication and public bot protection

Cloudflare Zero Trust Free showed $0 but redirected to the payment step. No payment details were entered. The alternative Worker-side Google ID-token verifier is on the development branch. It validates the signature, issuer, audience, expiration, and verified owner email. Google QA mode requires an authorized web OAuth client, the exact preview origin, an in-memory sign-in credential, and runtime configuration. Store RATE_KEY as a Worker secret. Keep both inference flags false until live authorized and unauthorized requests are verified. Never use a shared service credential in browser code.

Public Turnstile verification is separate and inactive. The Worker verifies Siteverify success, hostname, action and token age. The quota transaction prevents a duplicate token from consuming a second inference reservation, including a token crossing the UTC day boundary. Public activation requires widget wiring, production secret configuration, live Siteverify checks and separate release approval.

The local Worker suite passed with signed test tokens and mocked provider and storage bindings. Live deployment version, real owner sign-in, AI quality and latency, rate-key provisioning, and account-token review remain unverified. For rollback, disable both AI flags first, retain owner-only routing, and revert the last security-code change only with AI disabled. No expenses were incurred in this work.

### Temporary QA credentials

Google OAuth has been retired. QA requires an expiring HTTPS bearer credential, set as a single encrypted Worker secret called `QA_CREDENTIAL`. Its value is the Unix expiration in milliseconds, a colon, and a freshly generated 32-byte random token encoded as lowercase hex. Maximum lifetime is four hours. Send only the token portion through the Authorization header from a secure tester. Keep it out of frontend code, logs and URLs. Delete the secret to revoke access, or replace it to rotate. All QA traffic shares the same inference limit regardless of source IP. Keep both AI flags false until hosted authentication and Free plan checks pass. In public mode the independent Turnstile gate applies. Local fixtures passed for missing, incorrect, expired, removed and rotated credentials. Hosted activation remains pending.

### Turnstile staging verification

Cloudflare confirmed creation of the Rahnuma staging widget restricted to `rahnuma-release-preview.gallantacorn6.chatgpt.site`. Frontend commit `5646842270a5b8e956986b2a9ccb9db2dc9798d3` requests a fresh challenge per online question, sends it in X-Rahnuma-Challenge, and falls back to local answers. Activate it only in the authorized preview by configuring data-turnstile-sitekey with the public widget key and data-endpoint with the staging API. Bump the preview PWA release marker and service-worker release together when deploying the updated assets.

The Dashboard secret save was blocked because the form targeted the Worker environment labeled Production. The preview has not been connected, and live token validation, inference, and benchmarks are pending. Private bearer QA is locally tested only. No QA credential was provisioned. Node syntax and mocked Worker/WhatsApp tests passed. The local PWA browser suite could not start because Chromium was missing its executable. For rollback, keep AI flags false and remove the preview endpoint and site-key configuration in a new preview release; local answers remain available.

### Isolated staging Worker — 12 December 2026

GitHub branch `rahnuma-staging` is prepared from `9409dfe7ea7d654cddeaef25988de7f613c74397` for a **new separate Worker named rahnuma-staging**, not a new deployment of the existing rahnuma Worker. The existing release branch and main are not changed. This is a staging-only configuration, not a production merge candidate.

Create a separate Worker in the existing verified Workers Free account. Connect the existing GitHub repository to that Worker; select `rahnuma-staging` as its only deployment branch, `/assistant` as root, no build command, and `npx wrangler deploy` as deploy command. Disable non-production branch builds. Verify the Worker name and branch before any actual deployment. If initial setup does not expose the branch/root fields, create a new Hello World Worker with the staging name and then configure its Git connection and build settings; do not redeploy the existing rahnuma Worker. Verify the account remains Free and no payment details are required.

The staged config sets ACCESS_MODE=public (bot-protected staging, not owner identity authentication), the exact preview origin and Turnstile hostname, and both AI flags false. The AI binding and separate SQLite quota Durable Object are retained. No secrets are copied from existing Worker. Add the existing staging widget's TURNSTILE_SECRET and an independently generated strong RATE_KEY as runtime secrets only on the new staging Worker. Do not put them in build variables, GitHub, screenshots, chat, or browser code. Do not reuse the production Worker secret or change its deployment. The Cloudflare service-level deployment UI may label even a dedicated staging Worker's default environment Production; verify the resource identity and obtain explicit staging-only authorization if needed. Respect any approval denial; do not use the new resource to bypass a restriction.

The frontend remains local-only until its public widget site key and the confirmed HTTPS staging /ask endpoint are configured in the owner preview. The staging PWA release marker and worker version were advanced together to 2026-12-12.staging.1 because cached client assets changed since the original release. Advance both again atomically when configuring the frontend. Keep noindex on the hosted preview. Do not assume a Worker URL until Cloudflare confirms it.

Live verification: with both AI flags false, reject missing/invalid/expired/reused tokens and wrong hostname/action/origin, and accept a fresh legitimate challenge with a fallback response. Siteverify is the first gate; validate its live single-use enforcement. Verify actual Free account eligibility and the combined account-level allowance, then enable limited inference only on the new staging Worker with both flags explicitly true in its staged source configuration after successful security checks. Verify actual quota transactions, generated answers, model availability, provider failures and fallback. Preserve existing 3/minute/client and 20/day inference caps; no extra account or quota workaround. Public access remains bot protection, not private owner authorization. Leave QA bearer secret unprovisioned unless an approved secure runner is available.

Rollback: disable both AI flags on staging, disconnect the preview endpoint and site key under a new matching PWA release, revoke staging-only secrets or remove the staging Worker if authorized. Leave the existing Worker, main, DNS and WhatsApp unchanged. No deployment, secret provisioning, test execution or live inference is claimed by this Git preparation.

### Isolated staging deployment

Cloudflare's native GitHub build deployed `rahnuma-staging` from `c7f7f5fa599b1d27386b30a017a764d410fa1084` with `AI` and `GATE` and both inference flags false. The staging Worker has encrypted `TURNSTILE_SECRET` and an independent `RATE_KEY`. The owner-private preview was published from Site commit `6d37c104d4ea5cfc0c3c079c9f13b9448a1af431` with matching PWA markers `2026-12-12.1` and the staging endpoint. The preview sign-in gate was observed. Live Turnstile acceptance/rejection, inference benchmarks, quotas, physical voice/PWA and WhatsApp review remain pending. Rollback: keep both staging AI flags false and publish the last known-good private preview assets with a new matching PWA release marker in HTML and the service worker. The existing Worker and public site were not changed.

### Live API verification

The signed-in owner preview applied PWA update 2026-12-12.2 through its Update app control. Sanitized browser diagnostics recorded HTTP 403 for missing and deliberately invalid Turnstile tokens. A browser-generated challenge reached the staging Worker but returned HTTP 502 from its upstream Siteverify validation path, including after the bounded timeout diagnostic. The response had no accepted fallback or generated mode. Local fallback rendered. Dashboard showed Workers Free with 10,000 neurons/day. AI flags remained false. Expiration and replay checks need one accepted live token first. AI benchmarks, real quota enforcement, voice and WhatsApp remain pending. Restore the private frontend without diagnostics using matching 2026-12-12.3 release markers, and keep both staging flags false until Siteverify is healthy.

### Verified Siteverify repair

The official Workers Playground returned HTTP 200 for plain outbound HTTPS. Siteverify request construction failed in all six dummy-only cases because redirect: error requires the fetch_redirect_error compatibility flag. With redirect: manual, the JSON and form-encoded requests all returned HTTP 200 and success true, using no timeout, AbortSignal.timeout, and bounded AbortController. Staging commit 0b2485cd782cf7390d4048ab1a06a72311391e3b deployed as Worker version e03522f1. The existing response.ok guard rejects redirects without following them. With the real widget and inference disabled, the private preview observed HTTP 200 mode fallback and replay HTTP 403. Earlier live missing and invalid tests returned 403. Live expiration, hostname mismatch, action mismatch, and inference benchmarks remain pending. Both AI flags remain false. Rollback: revert only the staging commit if necessary with both flags disabled. Remove browser diagnostics by redeploying the clean preview with matching HTML and service-worker release markers.
