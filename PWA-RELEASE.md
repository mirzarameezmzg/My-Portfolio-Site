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
