# Ghost Signature

[Official website — downloads, development progress and upcoming updates](https://medodabess.github.io/Ghost-Signature-Releases/)

**Invisible image signatures · Image editing · Offline-first · Windows x64**

Developed by **Medo Daabes**.

[![Latest release](https://img.shields.io/github/v/release/MedoDabess/Ghost-Signature-Releases?label=Latest%20release)](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/latest)
[![Platform](https://img.shields.io/badge/Platform-Windows%20x64-blue)](https://github.com/MedoDabess/Ghost-Signature-Releases/releases)
[![Processing](https://img.shields.io/badge/Processing-Local-green)](#privacy-and-security)

Ghost Signature is a desktop application for creators who want to prepare images, embed hidden password-protected credits, and recover those credits later. The main image editor, signing, verification and compression tests run locally on your computer. No account or image upload is required.

This guide describes **version 1.5.1**, released on December 8, 2026 (Malaysia time). Later releases may change the interface.

> **Important:** Ghost Signature is an experimental watermarking application. A recovered signature is not independent proof of legal ownership, the creator's real identity, or a trusted creation date. Always keep original images, signed PNG files and passwords safe.

## Contents

- [Download and install](#1-download-and-install)
- [Quick start: your first secret signature](#2-quick-start-your-first-secret-signature)
- [Workspace and navigation](#3-workspace-and-navigation)
- [Embed a secret signature](#4-embed-a-secret-signature)
- [Verify and reveal](#5-verify-and-reveal)
- [Signature customization, logos and profiles](#6-signature-customization-logos-and-profiles)
- [Image editor](#7-image-editor)
- [Batch signatures](#8-batch-signatures)
- [Signature laboratory](#9-signature-laboratory)
- [Settings, recent files and updates](#10-settings-recent-files-and-updates)
- [Keyboard shortcuts](#11-keyboard-shortcuts)
- [Limits and troubleshooting](#12-limits-and-troubleshooting)
- [Privacy and security](#privacy-and-security)
- [Feedback and release history](#feedback-and-release-history)

## 1. Download and install

[**Download Ghost Signature 1.5.1 — Windows x64 installer**](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/download/v1.5.1/Ghost-Signature-1.5.1-x64-setup.exe)

[Latest version](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/latest) · [All releases](https://github.com/MedoDabess/Ghost-Signature-Releases/releases) · [Changelog](CHANGELOG.md)

### Requirements

- A compatible 64-bit Windows PC with Microsoft Edge WebView2 runtime.
- Enough available memory and storage for the images being edited. Large images require substantially more memory.
- Internet access for downloading the installer and checking/installing optional updates; the main tools work offline once installed.

### Installation

1. Open the official release page and download the `Ghost-Signature-1.5.1-x64-setup.exe` asset.
2. Run the installer from your Downloads folder and follow its instructions.
3. Launch Ghost Signature from the Start menu or installed shortcut.
4. Open **Settings** to confirm the installed version is **V1.5.1**.

Only download installers from this official distribution repository. Windows may show an unfamiliar-publisher or reputation warning: updater signatures are not the same as Windows Authenticode publisher certificates. Do not bypass a warning blindly; check the download source and checksum first.

### Release assets explained

| File | Purpose |
| --- | --- |
| `Ghost-Signature-1.5.1-x64-setup.exe` | The Windows installer. This is the file most users need. |
| `.exe.sig` | Signature used by the application's update mechanism. |
| `latest.json` | Update manifest used by the updater. |
| `SHA256SUMS.txt` | Published installer SHA-256 checksum. |

Optional integrity check in PowerShell, from the folder containing the downloaded installer:

```powershell
Get-FileHash .\Ghost-Signature-1.5.1-x64-setup.exe -Algorithm SHA256
```

Compare the resulting hash with the value in [SHA256SUMS.txt](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/download/v1.5.1/SHA256SUMS.txt). A mismatch means you should not run that file.

## 2. Quick start: your first secret signature

Try this built-in sample before working with an important image.

1. Launch Ghost Signature and select **Embed Signature** from Home or the sidebar.
2. Click **Try sample image**.
3. In **Signature input**, type your own credit, for example `Created by Alex`.
4. Enter a private password of at least 12 characters. For this disposable test only, you may use `MGS-demo-2026`.
5. Select **Invisible PNG · recommended**.
6. Click **Embed & Preview**. A successful result reports that the signature was embedded and the exported image was self-verified.
7. Compare **Original** and **Signed image**, then click **Reveal signature** and **Carrier map** to inspect the hidden information.
8. Click **Download signed PNG**, choose a folder, and save it.
9. Click **Open in Verify**, then **Verify & Reveal**. The application should recover your credit.
10. For a stronger test, open the saved PNG from disk in Verify and enter the same password again.

**Expected result:** the ordinary image remains visible, while the supported hidden signature is revealed by Ghost Signature using the correct password.

Use a different, strong, unique password for real images. Never publish your private password with the image.

## 3. Workspace and navigation

The application opens to Home, with Secret Signature and Image Studio shortcuts, and an optional local recent-file list.

| Workspace | What it does |
| --- | --- |
| Home | Quick access to the main tools, sample image and recently opened files. |
| Embed Signature | Create a hidden encrypted credit and export the protected PNG. |
| Verify & Reveal | Recover and authenticate a supported signature with its password. |
| Batch Signatures | Sign or verify several images in one operation. |
| Signature Profiles | Open the signature customization section and manage reusable credit settings. |
| Signature Laboratory | Test a currently embedded signature on temporary transformed copies. |
| Image Editor | Edit visible image content before signing or export an ordinary image. |
| Settings | Language, recent history, default protection mode, updates, About and Help. |
| Switch appearance | Toggle the existing light/dark appearance. |

The top menu bar contains **File**, **Edit**, **View**, **Settings** and **Help**. File provides opening, Home and edited-image export. Edit provides undo, redo and the text tool. View opens the editor, fits the image and switches appearance. Settings opens preferences or update checks; Help opens the About/help settings area.

The small **by Medo Daabes** credit appears at the upper right.

## 4. Embed a secret signature

### Step 1 — Select and prepare your image

1. Go to **Secret Signature → Embed Signature**.
2. Click **Choose image** or **Try sample image**. If recent history is enabled, you can also use **Recent files**.
3. If you need to crop, trim, resize, rotate, flip or add visible text, prepare the image before signing. The expandable **Image preparation** section contains visual and exact-pixel controls. For direct on-canvas text and drawing, use the dedicated **Image Editor**.
4. Keep an unmodified copy of your original file.

### Step 2 — Enter your secret credit

Enter any text you want to recover later: your name, creator handle or custom credit. Ghost Signature does not force a particular creator name. Arabic and other Unicode text can be used.

The capacity indicator measures **UTF-8 bytes**, not simply characters. PNG mode supports up to 512 bytes, subject to image capacity; experimental JPEG modes may have a smaller capacity. Shorten your message or use a larger image if the available limit is insufficient.

### Step 3 — Set a private password

- Use at least 12 characters when embedding a new signature.
- Choose a strong, unique password; the app does not store it in profiles.
- **Show/Hide** controls whether it is displayed in the password field.
- Keep the password in a safe place. There is no password reset or recovery service for an embedded credit.

### Step 4 — Select a protection mode

| Mode | How it works | Recommended use |
| --- | --- | --- |
| Invisible PNG | Encrypted data and keyed visual mask embedded in low color bits. | Recommended for lossless PNG preservation. |
| JPEG experimental · low | Smaller block-contrast changes (strength 8). | Experiment with less visible changes; more vulnerable to compression. |
| JPEG experimental · medium | Stronger block-contrast changes (strength 16). | Experimental compromise between visibility and recovery. |
| JPEG experimental · high | Strongest supported setting (24). | Experimental recovery tests; changes may be more visible. |

All new modes encrypt the credit. Strength refers to embedding contrast, not encryption strength. Even JPEG experimental modes export a **signed PNG**; JPEG compression is tested separately. No mode guarantees recovery following compression, screenshots, resizing, cropping or other transformations.

### Step 5 — Embed, inspect and save

1. Click **Embed & Preview**.
2. Wait for the export self-check to finish.
3. Inspect the available views:
   - **Original:** the working image before embedding.
   - **Signed image:** the image containing the embedded signature.
   - **Reveal signature:** the private recovered visual mask (supported PNG) or a labeled text reconstruction (other formats).
   - **Carrier map:** a diagnostic view showing actual data locations; it is not the signed image.
4. Click **Download signed PNG** and save a new file. The suggested filename contains the asset ID.
5. Optionally click **Save receipt** to save the local JSON record.
6. Click **Open in Verify** to copy the signed image and current password into the verification workspace; then click **Verify & Reveal**.

The JSON receipt records the asset ID, device timestamp, protection mode, dimensions, exported PNG SHA-256 and application version. It intentionally omits the secret text and password. It is a local record, not a trusted timestamp or independent proof of ownership.

Changing signing settings or editing the working image invalidates the previous signing preview. Embed again before exporting a newly edited signed image.

## 5. Verify and reveal

### Verify a saved image

1. Open **Secret Signature → Verify & Reveal**.
2. Click **Choose image** and select the file you wish to inspect.
3. Enter the exact original signing password.
4. Click **Verify & Reveal**.
5. Read the verification status and recovered text.

A successful check reports **SIGNATURE FOUND** and authentication of the recovered text or legacy signature. For supported V1.2 PNG signatures, the visual mask is recovered from the image and authenticated. Other supported formats display a labeled reconstruction.

### Verification views and export

| Control | Function |
| --- | --- |
| Uploaded image | Display the input image. |
| Reveal signature | Display the recovered visual signature or reconstruction. |
| Carrier map | Display the detected carrier locations. |
| Copy recovered text | Copy the decrypted credit to your clipboard. |
| Save revealed signature | Export the visual reveal as a separate PNG. |
| Save carrier map | Export the diagnostic map as a separate PNG. |
| Clear | Clear the selected verification image and password. |

Revealed images and copied text may expose your private credit. Save or share them only when intended. These diagnostic PNG files are not replacements for the original signed file.

### Built-in verification samples

- **Load new signed demo:** loads a current-format demo with the demo password filled in.
- **Load legacy demo:** loads a supported older signed example.
- Press **Verify & Reveal** after loading either demo. Demo password: `MGS-demo-2026`.

### What a failed check means

**SIGNATURE NOT VERIFIED** means no valid signature was recovered with that password. Possible causes are an incorrect password, an unsigned image, an unsupported format, or changes caused by editing, compression or resizing.

A failure does **not** prove the image was never signed. In 1.5.1, another ordinary image editor cannot be assumed to detect or reveal Ghost Signature data. The current reader and correct password are required for supported signatures.

## 6. Signature customization, logos and profiles

Open **Signature customization & profiles** in Embed, or select **Signature Profiles** in the sidebar.

### Customize the hidden visual mask (Invisible PNG)

| Setting | Purpose |
| --- | --- |
| Font | System, serif or monospace style. |
| Size (%) | Adjust the visual signature within its central mask region, from 10–100%. |
| Horizontal position (%) | Shift the mask within its available horizontal region, 0–100%. |
| Vertical position (%) | Shift the mask within its available vertical region, 0–100%. |

The hidden visual signature is different from visible editor text. These settings affect the recovered visual mask in PNG mode; JPEG modes recover encrypted text and reconstruct it for display.

### Hide a logo

1. Choose **Invisible PNG** mode and enter the secret text and password.
2. Open **Signature customization & profiles**.
3. Select a supported PNG, JPEG or WebP logo using **Hidden logo**.
4. Prefer a high-contrast logo with dark opaque shapes and a transparent or light background. The app converts it to a monochrome mask rather than embedding the original full-color logo file.
5. Adjust the mask size and position, click **Embed & Preview**, and inspect **Reveal signature**.
6. Use **Remove logo** to return to the normal hidden text mask.

The logo replaces the visual text mask, but the encrypted credit remains. Limits: 10 MB and 4 megapixels per logo. Hidden logos require Invisible PNG.

### Save a reusable signature profile

1. Fill in your credit and preferred visual settings/protection mode.
2. Enter a **Profile name**.
3. Click **Save profile**.
4. Next time, select that profile and click **Load**.
5. Enter your private password separately.
6. Use **Delete** to remove a selected profile; saving the same name updates it.

Up to 30 profiles are stored locally. Profiles contain credit and visual preferences, not passwords or logo files. Loading a profile clears the current hidden logo selection.

## 7. Image editor

Open **Image Editor** from the sidebar or use **Open image** to load a picture. You can also try the built-in sample, drag one image into the editing area, or paste an image from the clipboard while the editor is active.

The left rail selects a tool, the center displays the working image, the right panel shows contextual properties, and the bottom bar controls zoom.

> **Edit first, sign last.** Visible edits are not themselves secret signatures. Editing or re-encoding an already signed file can invalidate its hidden data.

### 7.1 Select, crop, trim and resize

Choose the **Select** tool for basic image information. Choose **Crop & resize** to access geometry tools.

- **Crop:** open the visual crop tool, drag a selection or its handles to keep the desired rectangle, and click **Apply edit**.
- **Trim:** retain the chosen rectangle and remove unwanted margins. Use the visual selection and apply.
- **Resize:** drag a corner to increase or decrease pixel dimensions; keep **Lock aspect ratio** checked to preserve proportions, or uncheck it to stretch. Apply the result.
- **Flip vertical:** mirror the image top-to-bottom.
- **Rotate:** the top toolbar rotates the working image clockwise by 90°.
- **Flip:** the top toolbar mirrors horizontally.

The Embed workspace's **Image preparation → Advanced · exact pixel values** additionally offers X/Y/width/height cropping, exact left/top/right/bottom trimming, pixel width/height resizing, aspect ratio lock, rotate left/right and both flips. **Preview crop** shows the selection outline before applying. **Cancel** in the visual dialog discards that operation.

### 7.2 Brush and eraser

1. Select **Brush** from the left tool rail.
2. Choose **Brush** in Brush type.
3. Set stroke color, width and opacity in Properties.
4. Hold the left mouse button and draw on the image.
5. Click **Apply drawing** to commit the pending strokes, or **Clear drawing** to discard the pending overlay.

Choose **Eraser** under Brush type to erase **unapplied drawing strokes**, not the original background image. After applying strokes, use Undo to reverse the committed edit.

### 7.3 Shapes

1. Select **Shapes**.
2. Choose Rectangle, Ellipse, Line or Arrow.
3. Set color, width and opacity.
4. Enable **Fill shape** for filled rectangles or ellipses; leave it off for outlines.
5. Drag from the start to the end point on the canvas.
6. Apply the drawing when satisfied.

Shapes are rasterized when applied. They are not persistent editable vector layers.

### 7.4 Direct text editing — new in 1.5.1

1. Select the **Text** tool (T icon).
2. Click the desired point directly on the image. A text field appears there; type your message.
3. Click a text object or its entry in Layers to select it.
4. Drag the small move handle above the selected text to reposition it.
5. Drag any of the four corner handles to change its font size.
6. In **Typography**, customize:
   - Font: System, Sans serif, Serif or Monospace.
   - Size: 8–2048 image pixels.
   - Color and opacity.
   - Bold and Italic.
   - Alignment: Start, Center or End (direction-aware).
7. Click elsewhere on the image with the Text tool to add another text object.
8. Use **Delete selected text** to remove the selected pending object.
9. When finished, click **Apply text objects**. The text becomes part of the working image; Undo can reverse the applied edit.

The Layers panel lists pending text objects and the background. Text is independently editable until applied; 1.5.1 does not yet save editable project layers, expose all installed system fonts, or provide the planned rotation/spacing/shadow controls. The separate Add text dialog inside Embed's image preparation remains available for basic text placement.

### 7.5 Adjustments and filters

1. Select **Adjustments**.
2. Move the **Brightness**, **Contrast** and **Saturation** sliders to preview the effect.
3. Choose Original, Grayscale, Sepia or Invert in the Filter menu.
4. Click **Apply adjustments** to commit.
5. Use **Reset preview** to return unapplied adjustment settings to their defaults.

### 7.6 Preview, zoom and history

- **Before / after** switches between the working image before pending changes and the current preview. It is not a comparison against the original file after every committed edit.
- Use the bottom **−**, **+**, zoom slider and **Fit** to adjust the display. Zoom does not change the actual image resolution.
- **Undo** and **Redo** navigate committed image changes. Apply or clear pending edits first.
- **Reset** returns to the initially loaded image, after confirmation, and clears edit history.
- The application retains a bounded number of raster snapshots (up to five undo snapshots, subject to memory limits). Export important work frequently.
- Applying pending edits can commit pending drawing, text and adjustments together. Changing pages or replacing the image can prompt you to discard unsaved changes; apply and export first.

### 7.7 Export ordinary images

1. Apply all pending edits.
2. In the right-hand **Export** section, select **PNG · lossless** or **JPEG · lossy**.
3. For JPEG, set **JPEG quality** (10–100%).
4. Click **Export edited image** and choose a new filename/location.

This is an ordinary, **unsigned** export, not a newly protected file. Use PNG if preserving quality is important. Current exports flatten transparency onto white and do not preserve source metadata. Do not overwrite your originals.

### 7.8 Protect the edited image

1. Apply all pending drawing, text and adjustments.
2. Click **Secret Signature** on the editor toolbar.
3. The working image is passed to Embed. Enter a credit, password and protection mode.
4. Click **Embed & Preview**, save the signed PNG and verify it.

## 8. Batch signatures

Batch processing uses the settings already entered in Embed or Verify. It processes files sequentially and reports the result for each.

### Batch signing

1. In **Embed Signature**, enter the desired credit, password, mode and customization options. A hidden logo requires PNG mode.
2. Open **Batch Signatures** in the sidebar.
3. Select between 1 and 20 images.
4. Choose **Sign with current Embed settings**.
5. Click **Start batch** and review the per-file results.
6. Click **Save results** to export a ZIP containing successfully signed PNG files and a JSON batch report.

### Batch verification

1. In **Verify & Reveal**, enter the password used for the images.
2. Open **Batch Signatures** and select the images.
3. Choose **Verify with current Verify password**.
4. Start the batch, review the results, then **Save results** as JSON.

A batch uses one password per run. Separate images requiring different passwords into different runs. Reports distinguish verified, not recovered and processing failures; they do not include secret text or passwords.

Use **Cancel after current file** to stop between files. Partial results can be saved. Input limit is 50 MB per file and 20 files per batch; signed PNG payloads are limited to 100 MB per batch ZIP. Source files are not overwritten automatically.

## 9. Signature laboratory

The laboratory helps you experiment with signature recovery after image transformations.

1. Embed a signature successfully first.
2. Open **Compression lab** on the Embed preview, or **Signature Laboratory** in the sidebar.
3. Choose an operation:
   - **JPEG compression:** specify 1–100% quality.
   - **Resize (50%):** halve both dimensions.
   - **Center crop (80%):** retain the central 80% of each dimension.
4. Click **Run test**.
5. Read **RECOVERED** or **NOT RECOVERED**, output dimensions, JPEG size where applicable and PSNR when the dimensions match.

PSNR compares RGB image differences; it is not a security or ownership score. The test uses a temporary copy. The original signed PNG remains unchanged.

The **Test JPG 60%** button on the Embed preview provides a quick temporary JPEG test for experimental JPEG protection. For Invisible PNG, it reports that lossy JPEG testing is not applicable to that mode. Use the laboratory to investigate transformations; do not assume successful tests guarantee future recovery.

## 10. Settings, recent files and updates

Open Settings from the sidebar, menu or upper-right gear.

### Preferences

- **Language:** English or Arabic. Arabic switches the interface to right-to-left layout; some technical labels and newer controls remain in English.
- **Default protection mode:** choose the preferred mode for future sessions.
- **Switch appearance:** use the sidebar or View menu to toggle light/dark appearance. The choice is stored locally.
- **About:** shows the creator and installed version.
- **Help:** includes basic signing and verification guidance.

### Recent files

1. Enable **Remember recent image paths on this device** in Settings.
2. Open images through the native image picker.
3. Return to Home to see the recent-file list.
4. Search by filename, switch between list/grid views or click an entry to reopen it.
5. Remove individual entries, or use **Clear recent files** in Settings.
6. Disable remembering paths if you do not want this local history.

Recent history is opt-in and stores local paths, not image copies or passwords. Files that have moved or been deleted may no longer open. Current list/grid entries use file icons rather than persistent thumbnails; detailed image dimensions and timestamps are not populated there.

### Software updates

1. Save and export any unfinished work.
2. Go to **Settings → Software updates**.
3. Click **Check for updates**.
4. If a newer version is available, read the release notes and click **Update now**.
5. Confirm the warning. The app downloads the package and checks its updater signature before installation.
6. Reopen Ghost Signature if necessary and confirm the version in Settings.

The **Check automatically while the app is open** checkbox controls automatic checks at startup and periodically (approximately every four hours). Disable it to avoid automatic update checks. Manual updates require an internet connection. Updates can close the program and unsaved edits may be lost.

## 11. Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Ctrl + O | Open an image. |
| Ctrl + S | Export the edited image while in the editor. |
| Ctrl + Z | Undo a committed edit while in the editor. |
| Ctrl + Shift + Z | Redo a committed edit while in the editor. |
| Ctrl + V | Paste an image from the clipboard in the editor, if available. |
| Ctrl + Enter | Apply pending edits from a direct text field. |
| Esc | Close the open top menu, or deselect direct text while editing it. |

Editor shortcuts are context-sensitive. When typing into text fields, normal text-editing behavior takes precedence. Apply/clear pending edits before using raster undo or export.

## 12. Limits and troubleshooting

| Problem | What to try |
| --- | --- |
| Installer fails to launch | Confirm Windows x64 compatibility, WebView2 availability, official download source and SHA-256 checksum. |
| Image will not open | Try a standard PNG or JPEG, check file size and resolution, and ensure the file is readable. Other input formats depend on the image decoder; broad format conversion is not implemented. |
| Image is too large | Maximum decoded dimensions: 25 megapixels and 16,384 pixels per side. Standard file-picker and batch inputs are limited to 50 MB. Resize a copy before opening if necessary. |
| Secret credit exceeds capacity | Shorten the text, use a larger image or choose Invisible PNG. Check the UTF-8 byte counter. |
| Password rejected when embedding | Enter at least 12 characters. |
| Signature not verified | Check the exact password and use the unmodified signed PNG. Do not treat failed recovery as proof of no signature. |
| Hidden logo fails | Use Invisible PNG and a dark high-contrast logo within the size limits. |
| Text is not editable anymore | Applied text is rasterized. Undo the committed edit if available and recreate the text. |
| Cannot export or rotate | Apply or clear pending edits first. |
| Recent file missing | Open the image from its current location or remove the old history entry. |
| Update check fails | Check the internet connection and official release page, then retry. Do not install an unverified substitute. |
| Large image feels slow | Close other memory-heavy apps, use a smaller working copy and save frequently. The app has bounded history but large buffers still consume memory. |

Other current limitations: PNG and JPEG ordinary export only; no persistent multilayer project saving, multi-document editing, universal watermark detection, guaranteed resistance to destructive transformations, or AI quality enhancement in 1.5.1. The experimental watermark engine is not a certified security product.

## Privacy and security

- Image editing, signature embedding and verification are performed locally.
- The current format uses password-derived encryption with AES-GCM for custom text and authenticates the supported PNG visual mask. Supported legacy formats use their older authentication scheme.
- Encryption protects the credit; it does not establish the real-world identity of the person who entered it. Recovery and image-wide integrity are different properties.
- Keep your password private. Profiles do not save passwords; local history records paths only when enabled.
- Ordinary image export is unsigned. Re-sign edited images and independently check the resulting signed file.
- Optional update checks connect to the official HTTPS release channel; images and signing passwords are not sent by the updater.
- Tauri updater signatures protect software update authenticity and are separate from image signatures and Windows publisher certificates.
- Never rely on a single watermark or local receipt as your only evidence of authorship. Preserve original files and backups.

## Feedback and release history

If you are testing Ghost Signature, report the application version, Windows version, the exact steps to reproduce the issue, expected result and actual result. Include a screenshot or disposable sample image if helpful. **Do not include private passwords, secret credits, personal file paths or sensitive original images.**

- [Latest official release](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/latest)
- [Version 1.5.1 release](https://github.com/MedoDabess/Ghost-Signature-Releases/releases/tag/v1.5.1)
- [Changelog](CHANGELOG.md)

This repository is the official distribution channel. It contains release materials, not the private source code. No open-source license is granted by this README.

---

**Ghost Signature — by Medo Daabes**
