# Changelog

All notable changes to **Ghost Signature**, developed by **Medo Daabes**, are documented here.

Versions use numeric `MAJOR.MINOR.PATCH` identifiers. This public changelog records published releases only, with publication dates in UTC. Changes are grouped under Added, Changed, Fixed, Compatibility and Known limitations as applicable.

[Latest release](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/latest) · [User guide](README.md)

## Release history

## 1.6.0 — 2026-12-12

**by Medo Daabes**

### Added

- Inbox for Ghost Signature announcements.

### Changed

- Rebuilt the Windows desktop application in Rust with Iced, preserving the Ghost Signature workspace and its light and dark themes.
- The native Image Editor supports moving and resizing text, shapes and crop selections directly on the canvas.
- Native JPEG export retains full 4:4:4 chroma sampling. In matched core tests, JPEG encoding at 92% quality was faster than 1.5.3. The first window appeared later than in 1.5.3 in the Windows startup test.
- Rounded the MGhost Signature icon in the application, Windows packaging, MD Launcher and the MD Softwares website.
- Windows setup can update an existing installation in place and automatically relaunch the app when requested by the 1.5.3 updater. Setup still requires MD Launcher.

### Compatibility

- The native engine supports the existing signature formats and verification workflows.
- Windows update packages use authenticated signatures that bind the installer to the advertised release version.

### Notes

- Keep original images. Re-encoding and lossy compression can remove hidden signatures, and JPEG protection remains experimental.
- Image processing runs locally. Reports are sent only with explicit consent.
- Announcement delivery from the live service has not yet been verified in both the app and MD Launcher.

[Download this version](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/tag/v1.6.0)

## 1.5.3 — 2026-12-09

**by Medo Daabes**

### Added
- Image Format Changer for PNG, JPG and WebP.
- Image Compressor with a numeric target file size and KB, MB or GB units; keeps the source format and reduces dimensions when needed.
- Image editor export dimension presets, font search and favorites, actual-pixel view and color sampling.
- Non-blocking update notices and deferred reminders.
- Single-image drag and drop from Home and the image editor, using the existing local import and unsaved-edit safeguards.

### Changed
- Reduced redundant rendering and temporary image allocations; optimized signature and batch operations.
- Updated in-app branding using the approved artwork.
- Settings, Report a problem and Batch Signatures support outside-click dismissal. Active batch processing continues safely.
- Windows installation requires MD Launcher. If it is missing, setup offers to download and install the verified official Launcher automatically before continuing. An internet connection is required for first-time bootstrap; failure or cancellation stops setup.

### Compatibility
- Existing signature formats and verification workflows are retained.

### Known limitations
- Compression is a maximum size target, not a guarantee of an exact byte count. Very small targets may be impossible; image quality or dimensions may decrease. Supported input formats for compression are PNG, JPG and WebP.
- Re-encoding may damage hidden signatures; keep originals. Animated inputs become still images when re-encoded.
- Reports are sent only with explicit consent; no automatic image or password uploads. Report contents are retained for 90 days and abuse-prevention receipts for 48 hours.
- JPEG protection remains experimental. Keep original images.

[Download this version](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/tag/v1.5.3)

## 1.5.2 — 2026-12-08

**by Medo Daabes**

A refined editor experience with richer typography, smart object controls and more efficient canvas handling.

### Added

- Animated light/dark appearance switch, subtle transitions, accessible tooltips and editor keyboard shortcuts.
- Resizable properties panel and focused fullscreen editing.
- Direct left/center/right text alignment, local installed font selection, underline, strikethrough, line and letter spacing.
- Configurable text shadows, outlines and backgrounds.
- Text rotation handles and independent wrapping-width adjustment.
- Smart alignment guides, optional snapping, Shift-click text-object selection, keyboard nudging, duplication and geometry feedback.
- Object-level undo/redo for pending text edits, alongside committed image-edit history.

### Changed

- Shared canvas rendering for text preview and export.
- Coalesced pointer updates and zoom without redundant full-image compositing.
- Drawing buffers allocated on demand; editor canvas resources released when leaving the editor or replacing the image.
- In a 4K Chromium comparison with 1.5.1, estimated idle canvas backing decreased from 135.83 MB to 102.65 MB (24.4%); after returning home it decreased from 135.83 MB to 36.30 MB (73.3%). Ten zoom changes triggered zero instrumented image redraws rather than twenty. These are specific browser measurements, not total Windows RAM or universal speed claims.

### Fixed

- Redundant filtered drawing and zoom-triggered compositing.
- Retention of unused editor canvases and saved-image references after switching images.

### Compatibility

- Existing encrypted signature formats, Embed, Verify, profiles, batch processing, compression laboratory and signed optional updater are retained.
- Historical signature recovery and wrong-password regression checks passed. No signature protocol migration.
- JavaScript, Rust, browser interaction and Windows preview build checks passed before signed release preparation.

### Known limitations

- Text objects remain editable until Apply; persistent project layers are not supported.
- Local font availability and native preview/export behavior depend on the Windows device. Manual desktop acceptance is recommended.
- JPEG watermark protection is experimental; preserve original signed PNGs. Transparency is flattened and source metadata is not preserved.
- Updates remain optional in 1.5.2. Save your work before installing a new version.

[Download this version](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/tag/v1.5.2)

## 1.5.1 — 2026-12-07

A refined desktop workspace with direct on-image text editing and improved creative tools.

### Added

- Direct on-canvas text editing: click the image to type, select text objects, move them using the drag handle and resize them using corner handles.
- Contextual typography controls for font, size, color, opacity, bold, italic and alignment.
- Multiple independently editable text objects before applying changes, with a list of pending text objects and the background.
- File, Edit, View, Settings and Help menus with functional workspace commands.
- Filled rectangles and ellipses alongside outline shapes, lines and arrows.
- List and grid views for opt-in recent files.

### Changed

- Restored the approved desktop design with a consistent icon-based tool rail, contextual properties panel and larger central image canvas.
- Reorganized brush, eraser, geometry, shape and adjustment controls.
- Replaced the modal text workflow in the dedicated Image Editor with direct text placement. The basic text dialog remains available in Embed's image preparation tools.
- Placed a small **by Medo Daabes** credit in the upper-right header.
- Retained undo for committed text and image edits.

### Compatibility

- Existing Secret Signature formats, password-based verification, hidden logo support, profiles, batch operations and the compression laboratory are retained.
- Existing signed software update mechanism is retained.
- Browser interaction tests, JavaScript and Rust tests, and the Windows installer build passed before publication.

### Known limitations

- Applied text and shapes are rasterized. Persistent editable project layers and multi-document editing are not available yet.
- Recent-file entries use file icons, not persistent image thumbnails.
- Ordinary image export supports PNG and JPEG. JPEG watermark protection remains experimental; keep the original signed PNG.
- Image transparency is flattened and source metadata is not preserved.

[Download 1.5.1](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/tag/v1.5.1) · [Complete 1.5.1 user guide](README.md)

## 1.5.0 — 2026-12-07

The foundational workspace redesign, centered on Secret Signature and image preparation.

### Added

- Home workspace with opt-in recent files, local filename search and shortcuts to signing and verification.
- Dedicated Image Editor with a drawing overlay, brush, eraser for pending strokes, rectangles, ellipses, lines and arrows.
- Drawing color, width and opacity controls.
- Interactive brightness, contrast and saturation previews, plus grayscale, sepia and invert filters.
- Ordinary JPEG export with adjustable quality, alongside lossless PNG export.
- Local image drag-and-drop and clipboard paste.
- Editor keyboard shortcuts, including undo, redo and export.
- Dark and light appearance switching.

### Changed

- Reorganized the application around a Secret Signature-first sidebar and dedicated image editing workspace.
- Integrated existing crop, trim, resize, rotation, flip and visible text tools into the editor.
- Added image replacement and reset confirmations to reduce accidental loss of work.
- Bounded raster edit history and coalesced some preview redraws.
- Expanded Arabic interface labels.

### Compatibility

- Existing signature formats, verification, signature profiles, batch operations and compression laboratory are retained.
- Existing signed updater mechanism is retained.

### Known limitations

- Ordinary exports do not create a new hidden signature. Use Embed Signature after completing edits.
- The eraser removes pending drawing strokes, not the original background.
- JPEG protection remains experimental. Cropping, resizing and other transformations may invalidate signatures.
- Transparency is flattened and source metadata is not preserved.

[Download 1.5.0](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/tag/v1.5.0)

## 1.4.2 — 2026-12-07

Public update-validation build.

### Added

- Signed Windows update package and official update manifest for testing upgrades from 1.4.1.
- Installer checksum and official release download.

### Changed

- Improved update-check messages to explain that the release channel may be unavailable or not yet published, rather than assuming a local connection problem.

### Compatibility

- Existing image tools and embedded signature formats are unchanged.
- Software updater signatures are separate from Windows Authenticode publisher certificates.

### Known limitations

- This release was published for update validation, not as a security certification of the watermark engine.
- Preserve original images and save work before updating.

[Download 1.4.2](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/tag/v1.4.2)

---

Earlier development versions are not listed as public releases because their installers were not published in this distribution repository.

Ghost Signature is an experimental watermarking tool, not independent proof of legal ownership or trusted creation time.

[Official releases](https://github.com/MedoDabess/Ghost-Signature-Releases/releases)
