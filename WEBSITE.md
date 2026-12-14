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

## MD Next Evolution (preview branch)

The new visual experience reuses the existing release, progress, comparison, reporting, and localization engines. New public experiences: product constellation, Mission Control, Evolution, Performance Lab, Command Center navigation, Trust Center local SHA-256, browser-only workflow previews, and knowledge/developer resource navigation. No private runner log, native device telemetry, payments, authentication, membership enrollment or unsupported integration is exposed.

Commercial foundations remain disabled. Future MD ID, memberships, licenses, payments and optional cloud sync must be enabled only by server-side authorization and centralized, default-off feature flags, with staged rollout, a kill switch, and offline/free functionality preserved. Do not ship fake account UI or client-side entitlement enforcement. Current MD Pulse and Insider retain their existing behavior.

All original product marks, weighted readiness colors, data sources and reporting endpoints remain unchanged. Benchmark values are drawn from the published comparison catalog; the experience previews are explicitly simulated. The Trust Center computes hashes locally and does not upload files or certify signatures. New sections are currently English until reviewed Arabic strings are approved. Do not merge until cross-browser checks pass.

The preview branch includes cross-browser regression assertions for product selection, the sample workflows, command search, Mission Control, Evolution, matched benchmark selection, SHA-256 verification and local section links. Release requires successful checks and visual review.

### CI engineering log — 2026-12-15
Run 49410005660: Node syntax passed; static checks rejected an unweighted completed/total count in Mission Control. Changed the secondary check indicator to an explicit count of outstanding recorded checks, with approved weighted readiness remaining the only percentage. Regression assertion retained unchanged; browser checks still required.
