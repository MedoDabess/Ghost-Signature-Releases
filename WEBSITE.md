# Software Studio — website prototype 0.1

[Official website — downloads, development progress and upcoming updates](https://medodabess.github.io/Ghost-Signature-Releases/)

A static multi-product download and development progress website by Medo Daabes.
The working name and visual design are provisional. This branch is a website preview, not a new Ghost Signature release.

## Preview locally
From the repository root, run `python -m http.server 8000 --directory docs` and open http://localhost:8000. The JSON feed is served over HTTP; opening index.html directly from disk may block fetch.

## Hosting
No public hosting has been activated. To publish a reviewed preview through GitHub Pages, select this branch and /docs in repository Settings → Pages, or move the site to a dedicated public website repository. Keep the release channel and all application updater assets unchanged. Do not publish credentials or private source code.

## Progress
`docs/progress.json` is an explicitly reviewed public snapshot. The displayed percentage is the sum of approved weighted milestones and verified subchecks, not an invented development percentage. The website displays a percentage rather than a fraction, detailed Added / Changed / Fixed / Removed / Compatibility sections, and a separate blockers panel. Keep replaced controls distinct from truly removed features. Update this file only when public-facing evidence has been verified. When the next version is published, move it to released, archive the previous record, and add the next approved scope. Do not move the release pointer just because CI passes.

No automatic private-repo synchronization, admin dashboard, analytics, feedback submission backend or payment service exists. No tokens in browser code. Public URLs are restricted to the official release repository. Future cross-product support requires reviewed public URLs and independent version records.

## Files
- docs/index.html: semantic responsive layout
- docs/style.css: theme, typography, layout
- docs/app.js: safe text rendering and computed readiness
- docs/progress.json: versioned sanitized product feed
- tests/website-check.mjs: static feed and asset checks

## Validation
Run `node --check docs/app.js && node tests/website-check.mjs`. Browser and hosted validation are separate.

## Automated synchronization
Development pushes and new numeric development branches trigger a private-source workflow that writes only the reviewed public progress manifest to this Pages branch. The site additionally checks the public GitHub Releases API for the official installer on page load, with a saved snapshot fallback. A completed upcoming version is moved out of active development; archived cycles link to their official release notes. The workflow does not infer feature status from raw code or commits; update the designated public manifest with each approved scope or status change. No secrets or private source are sent to the browser.

## Release timeline design
The progress card uses a gradient segmented SVG timeline, a native accessible progress value, actual milestone markers and clickable milestone details, with responsive light/dark styles. It derives the percentage exclusively from completed milestones and verified subchecks; anchors reflect cumulative approved weights and markers reflect individual milestone status. No progress data or release policy changed in the redesign. Browser CI covers desktop/mobile, zero progress, fallback and theme switching.

## Published version comparisons
The independent `docs/comparisons.json` catalog supplies section 03. Add a reviewed pair for each published version after release, with matched benchmark data (or null before/after values until measured), scoped capability counts and public changelog evidence. The site hides pairs whose newer version is later than the current confirmed published release. Performance bars represent measured values and calculate directional relative change, not release readiness. Missing evidence is never a numeric improvement. Feature bars represent named capability coverage only. This catalog is not overwritten by development-progress synchronization; new pairs require reviewed data.

### Independent version selection (schema 2)
Each selector lists all known published numeric releases, augmented by the public GitHub release list (no draft or prerelease). Local catalog fallback includes the three published versions as of 2026-12-08. Feature states are per-version rather than pair-specific; missing evidence is Not verified, not Not available. Pair-specific measured benchmarks may be added later; reversed selection recomputes the percentage against Version A. New official releases are selectable even when their reviewed data is not yet recorded. Keep historical records and add reviewed per-version feature states and comparable benchmark evidence after publication.

The default comparison is the two highest numeric officially published versions (previous on the left, latest on the right). A late public release-list response refreshes the default only before manual selection; afterwards it adds options without overwriting the user's choices. The local reviewed catalog supplies fallback choices when the release API is unavailable.

Historical feature verification: 1.4.2 source version metadata and application controls/handlers were reviewed against its official update-validation notes. The catalog includes explicit Embed, Verify, visual reveal, carrier map, legacy recovery, protection modes, profiles, receipts, batch, compression lab and image preparation details, not only editor features. This is source-level verification, not a fresh installed Windows binary test or speed benchmark. Older version 1.4.2 remains labeled a validation build.

## Verified browser performance measurements
The public comparison catalog now includes actual median measurements from a matched historical Chromium benchmark. Five repetitions per version at 3840×2160, after one discarded warmup, with the version order rotated. Browser navigation, decode, embedding (including key derivation), successful verify, PNG encoding and JPEG encoding at 85% are separate operations. Report environment and run ID are stored in the catalog. The 1.5.2 preview data becomes selectable only when the version is officially published. Canvas estimates and zoom draw counts are separate instrumented workloads, not native Windows RAM. Do not present small timing differences as conclusive; native process RAM remains unmeasured.

Comparison defaults to a compact performance view with both version selectors visible; all feature rows are inside a native collapsed More details disclosure. Changing versions preserves an open disclosure, while a fresh page starts collapsed. No feature data or benchmark values are removed. Browser tests cover desktop/mobile collapsed and expanded states.

Live progress: an open, visible page checks the current verified snapshot every 60 seconds and on returning to the tab. It re-renders only when data changes, retains expanded progress sections for the same version and attempts to preserve manually selected comparison versions across a release transition. Backend workflow events and scheduled verification update the snapshot; GitHub Actions/Pages delivery is eventually consistent, not instantaneous.

## Mandatory release verification
Every future release must include reviewed evidence for all feature rows (including retained functions), explicit tests for every changed feature, matched performance measurements against the preceding stable release, and native Windows acceptance. A published release with incomplete evidence must show the actual limitation; do not infer test success from availability or a successful build. The next version uses its own approved development manifest, never an invented progress percentage.

## Granular live readiness
Display one decimal place. Approved weights are stored in docs/progress.json: scope 2%, performance 25%, UX 15%, features 20%, soft updates 8%, automated feature/performance verification 20%, Windows build 3%, owner acceptance 4%, signed packaging 3%. Weights must sum to 100 and match the milestone IDs exactly; unapproved future scopes display no numerical readiness until weights are approved. Optional reviewed subchecks earn a fraction of their milestone weight when complete, with one additional share reserved for final milestone acceptance. A build, edit, timer or testing state alone does not earn credit. Independent CI/owner/package gates remain binary. Record verified subchecks with evidence in the same source commit; the automatic feed preserves them. Adding or revising scope can change the percentage, and regressions can reduce it. The website checks the feed every 60 seconds while visible.

## Arabic language
The language selector switches the entire site to reviewed Arabic (التوقيع الشبح) and RTL, with local persistence. The official filenames, URLs and version IDs remain unchanged. Maintain the English-to-Arabic dictionary in docs/locale.js for every new public data string, comparison record, milestone, error and note. CI rejects missing translations in the current data; an untranslated future live-feed item is explicitly labeled as pending translation, never silently presented as verified Arabic. External GitHub pages are outside the website localization. Language changes reload the page; theme preference is retained.

### Temporary public hold
At the owner's request, Arabic is hidden from the public website until further development. `ARABIC_PUBLIC_ENABLED` in `docs/locale.js` is false; saved Arabic preferences are ignored while disabled, but retained. The language button is hidden, not deleted. The English site, theme switch and live progress remain active. Browser tests verify the public hold and exercise the retained Arabic implementation using isolated test-only script interception. To restore public Arabic after owner approval, enable the flag and verify both languages again.

## Refresh navigation
An actual browser reload selects `#progress` (What's next) and positions the page after the initial asynchronous product render. Explicit links on a first visit are preserved. Manual navigation cancels the pending initial scroll; periodic live-data refreshes do not change the selected section. Chromium and WebKit browser tests cover reload navigation and manual section selection.

## Ecosystem-only preview (2026-12-15)
Owner selected only the product constellation from Next Evolution. Original website layout, routes, product cards, reports, existing tools and data remain. Launcher is omitted only from the constellation. Selecting a product applies a site-wide dark/light palette for the current tab session and scrolls to its existing card; Reset theme restores original blue. Semantic status colors and existing progress gradients are retained. No additional Next Evolution sections are included. Preview only, not approved for production.

### Ecosystem refinements
Consistent hover/focus/tap logo lift across released and planned cards, matching central SVG brand gradient, three decorative orbit rings (12/24/40 seconds) with pause and reduced-motion support, and responsive dual-icon theme switch. App targets remain stationary. The previous back-to-ecosystem link is unchanged; no new return control is implemented pending owner decision.

### Approved Orbit constellation preview
MD Orbit uses the exact approved master from MD-Launcher branding/final-core-marks/md-orbit-256.webp; the live release and product IDs remain unchanged. Two app carriers rotate at 12 and 40 seconds with matched counter-rotation; the middle decorative orbit remains 24 seconds. Pause on hover, touch, keyboard focus, offscreen and reduced motion. Floating return appears after selecting and moving below the constellation, and hides on return. Preview approval is not production publication.

### Mobile Safari regression fix
Rotated carrier boxes can overflow their containing layout even when the actual logos fit, causing viewport shrink. The orbit now contains and clips the animation envelope with safe radii and explicit panel padding. Pointer capture commits touch selection on pointerup, suppresses duplicate synthesized clicks and cancels on scrolling; mobile orbit speeds 22/56 seconds (middle 34). Real Chromium/WebKit one-tap and viewport tests added; no production changes.

### Tooltip and palette refinement (preview 6)
Product names and live release/development/planned status appear on desktop hover and keyboard focus; tooltip is non-interactive, hidden on touch/scroll/click/Escape. Typed color tokens interpolate over 340 ms, no page overlay or layout change; reduced motion disables transitions. Existing progress gradients, app and family artwork and touch handlers are preserved.

### Shared footer polish (preview 7)
Preserved copyright, official releases/privacy-first statement and original Report a problem link. Grouped identity and support actions responsively; icon-only back-to-top has an accessible label and retains reduced-motion-aware scrolling. No product artwork, ecosystem, report form or release data changes.

### Compact resources (preview 8)
Reduced resource card/row spacing, category height and visual action button dimensions. Source/Open/Download links and historical version labels remain intact; mobile link hit targets remain at least 44px high. Details now sit under their title, not on a separate full-width row. Removed duplicate Performance Center panel, navigation tab and search index entry, leaving the existing comparison measurements and release evidence unchanged.

### Publication gate
Preview 8 static checks passed; legacy browser fixture failed because registered palette tokens serialize equivalent colors as RGB instead of HEX. Restrict interpolated palette overrides to actual multipage routes; leave legacy fixture's original tokens intact. Preserve latest production progress snapshot when merging. Do not remove preview hosting until public deployment is independently verified.

Historical Preview 5 browser failure also exposed a stale Arabic-only test expecting the last card to be Ghost Signature after additional products were added. Target the actual product ID and map its current approved brand name. Arabic remains disabled publicly.
