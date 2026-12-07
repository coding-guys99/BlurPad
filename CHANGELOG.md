# BlurPad Development Log

## v1.5.0 — 2026-12-07

### Added — AI transparent cutout / remove background
- Added a third Image Processing Mode: AI 去背／摳圖 (Transparent PNG), alongside Extended Background and Subject Focus.
- Reuses the existing on-device 512px subject segmentation mask, without inventing or replacing the subject's appearance.
- Applies the mask with Canvas `destination-in`, preserving actual alpha transparency and the original decoded subject pixels.
- Uses `contain` to preserve the entire source aspect ratio within the selected custom output dimensions, and aligns the original image and alpha mask exactly.
- Supports existing photo straightening/mirroring before cutting out, with source/mask transformed together.
- Preview displays an editor-only checkerboard; checkerboard pattern is NEVER included in the exported image.
- Forces lossless PNG when in cutout mode; remembers the user's previous JPG/PNG selection when leaving cutout mode.
- Cutout mode skips extended backgrounds, blur, watermarks and other opaque compositing.
- Single-file export and batch ZIP both use the same transparent PNG renderer; failed segmentations are reported rather than exporting opaque or blank output.

### Verification and limits
- Confirmed syntax, code paths, preview checkerboard wiring, PNG format and transparent canvas configuration.
- Actual browser inference and detailed hair, glass, and equipment-edge visual QA remain necessary; a 512px mask cannot guarantee pixel-perfect extraction.

## v1.4.2 — 2026-12-07

### Fixed — Custom output dimensions and subject cropping
- Fixed Subject Focus incorrectly using `cover` for the main photo, which cropped non-square originals when choosing square or other custom output dimensions.
- The sharp main photo and its AI subject mask now share the same `contain` transform, preserving the complete source image and aspect ratio.
- An independently rendered duplicated background uses `cover` to fill unused output space; only the background extension can crop, never the original foreground.
- Blur can be enabled or disabled without changing the main image framing.
- The same renderer is shared by live preview, individual output, and batch ZIP.
- Bumped the Subject Focus module cache key to v1.4.2.

### Validation
- JavaScript syntax passed; simulated Canvas placement confirmed a 16:9 image is fully contained in square output with matching mask coordinates.
- Real-browser visual verification remains pending.

## v1.4.1 — 2026-12-07

### Fixed — Subject Focus memory failure
- Replaced the incompatible 1024×1024 BiRefNet Lite ONNX model, which can trigger `OrtRun() / std::bad_alloc` in browser WASM, with `studioludens/birefnet-lite-512` (MIT, fixed 512×512).
- Use WebGPU fp16 where available and WASM fp32 otherwise; fall back to WASM if WebGPU initialization fails (not if an allocation failure occurs).
- Handle the 512px model's `logits` output explicitly by calculating a sigmoid alpha matte.
- Serialize inference across different files and reuse one mask promise per file to reduce peak memory usage.
- Cache per-file inference failures to prevent repeated ONNX crashes when adjusting sliders; selecting another image or refreshing allows a new attempt.
- Report memory errors clearly and allow users to switch to classic Extended Background mode without losing the source photo.
- Fixed `BlurPadSubjectFocus.clear()` referencing a removed variable.
- Bumped the Subject Focus module cache URL to v1.4.1.

### Validation status
- Source and integration checks completed; browser/runtime inference using a real photo is still required for end-to-end verification.
- The 512px model uses a lower-resolution mask, so fine strands, glass edges and small equipment details may require manual editing outside BlurPad.

## v1.4.0 — 2026-12-07

### Added — Geometry Correction
- Added manual photo straightening angle (-45° to +45°, 0.1° precision) with slider, numeric input and Reset.
- Positive angles rotate counterclockwise; negative angles clockwise.
- Each preview/export recomputes correction directly from the original decoded photo rather than repeatedly resampling an edited result.
- Whole-image rotation expands the intermediate canvas to retain corners; it does not auto-crop, invent geometry, flatten perspective or alter individual equipment parts.
- Extended Background mode uses the original background beneath the rotated foreground, avoiding opaque black corners.
- Subject Focus rotates the source and its predicted subject mask together; straightened photos use contain rather than cover to prevent cropping.
- Photo straightening is included in live preview, individual JPG/PNG exports and batch ZIP outputs, with the same angle for each image.
- Existing watermark stays an independent overlay, not rotated with the source.

### Delivery / verification
- Added `geometry-correction.js`, updated `app.js`, `subject-focus.js`, and bilingual UI text.
- Updated JS cache keys to v1.4.0.
- Static syntax, wiring, and mathematical rotation checks performed. Visual browser validation with sample photos remains necessary.

## v1.3.0 — 2026-12-07

### Added — AI Subject Focus
- Added an image mode selector: Extended Background (existing behavior) or Subject Focus (new).
- Subject Focus detects the main person/object using a local browser-side segmentation model and blurs only outside the detected silhouette.
- Original source pixels are used for the sharp foreground layer; AI only produces the alpha mask, not a generated replacement image.
- The existing “Blur Extended Background” checkbox and blur slider control subject-focus background blur too; turning blur off avoids model inference.
- Same Subject Focus rendering is used for live preview, single export and sequential batch ZIP.
- Subject masks are cached per selected File to avoid repeating inference for each slider change/export.
- Stale preview results are discarded when newer preview requests supersede them.
- Image decode / mask / model errors stop the affected export rather than returning a blank or black image.
- Subject Focus runs on device and downloads its model on first use (a large download, with higher memory needs); no source photo is sent to a segmentation API.

### Licensing and scope
- Uses BiRefNet Lite ONNX weights from `onnx-community/BiRefNet_lite-ONNX` (model card: MIT) via Hugging Face Transformers.js (Apache-2.0).
- New mask-based focus is opt-in, and distinct from the original duplicated-background BlurPad layout.
- Main-subject segmentation is not a guaranteed semantic selection tool; ambiguous/multiple subjects may require a different tool.
- RAW/DNG behavior still depends on the locally available decoder, and the source can fall back to its embedded preview.

### Delivery and validation
- Added `subject-focus.js` as a dedicated renderer/segmentation module.
- Bumped app, i18n and new module script URLs to v1.3.0.
- JavaScript syntax and HTML wiring checked. No real-browser/model-inference or photo-specific visual acceptance test has been completed yet.

## v1.2.5 — 2026-12-07

### Added
- Added “Blur Extended Background” checkbox to the Image tab (enabled by default).
- Turning it off keeps the extended duplicated background sharp without changing the centered foreground.
- Background blur strength is disabled when the checkbox is off; zero blur now stays zero instead of reverting to its default.
- Added Traditional Chinese and English descriptions distinguishing duplicate-background blur from subject-aware masking.

### Skill integration
- Professional Image Composer v3.4.0 documents BlurPad as an optional complementary browser-based framing, watermark, QR and batch tool.
- True “blur outside the actual subject” still uses verified subject masking through the Skill's subject-focus route; BlurPad's toggle does not claim to automatically segment subjects.

## v1.2.4 — 2026-10-08

### Fixed
- Fixed DNG / camera RAW batch exports producing black images.
- RAW files are now detected explicitly instead of being passed to the browser's normal image decoder.
- Removed the previous silent image-decode failure path that could continue rendering with zero-sized image data.
- Invalid or unsupported image decodes now fail clearly instead of generating a black JPG/PNG.

### RAW / DNG support
- Added local in-browser RAW decoding for DNG and common camera RAW extensions.
- RAW decoding uses camera white balance and a half-size demosaic to reduce browser memory pressure during batch processing.
- If full RAW decoding is unavailable for a particular DNG encoding, BlurPad falls back to the file's embedded JPEG preview when available.
- RAW files remain local to the browser; the selected photo data is not uploaded to BlurPad for decoding.
- Batch logs now show how many RAW/DNG files were detected.

### Delivery
- Bumped `app.js` cache key to v1.2.4 so refreshed desktop/mobile browsers receive the DNG fix.

## v1.2.3 — 2026-09-11

### Changed
- Changed the built-in Facebook, WhatsApp, Instagram, and LinkedIn QR center presets from brand colors to a monochrome black-and-white style.
- Built-in social presets now render as black icons on the existing white QR backing plate for a cleaner, more consistent QR appearance.
- Kept the existing size, X/Y position, center reset, preview, and PNG export behavior unchanged.
- Updated the social icon picker hint to make the monochrome behavior clear.

### Cache / delivery
- Bumped `qr-social-icons.js` to v1.2.3 so refreshed desktop and mobile browsers receive the monochrome presets instead of cached colored icons.

## v1.2.2 — 2026-09-11

### Added
- Added built-in QR center icon presets for Facebook, WhatsApp, Instagram, and LinkedIn.
- Added a `None` preset to remove the center overlay immediately.
- Added a `Custom` preset that opens the existing image upload flow.
- Built-in icons reuse the same QR image renderer as uploaded images, so current size, X/Y position, center reset, white backing, preview, and PNG export behavior all remain consistent.
- Added brand-colored preset buttons and responsive two-column layout on small phones.
- Added Traditional Chinese and English labels for the built-in icon picker.

### Implementation
- Added `qr-social-icons.js` as a lightweight extension on top of the existing QR image/logo pipeline.
- Preset icons are generated as local SVG image files and passed through the existing upload handler instead of introducing a second render path.
- Added `qr-social-icons.js?v=1.2.2` to the page and bumped the `i18n.js` cache key to v1.2.2 so refreshed browsers receive the new UI.

## v1.2.1 — 2026-09-11

### Added
- Added optional image / logo upload for URL and Wi-Fi QR Codes.
- Uploaded images are centered by default and can be repositioned horizontally and vertically.
- Added adjustable image size from 8% to 30% of the QR area.
- Added a one-click Center Image control.
- Added Remove Image control and uploaded filename display.
- Added a white rounded backing behind the image to improve QR scan reliability.
- QR preview and downloaded 1024×1024 PNG now use the same composition logic.
- Added Traditional Chinese and English labels and help text for QR image controls.

### Scan reliability
- QR Codes continue to use high error correction (Level H).
- Image size is capped at 30% to reduce the risk of covering too much QR data.
- Position remains adjustable, while the image is kept inside the QR area.
- A warning is shown that moving an image near finder patterns can reduce scan reliability.

### Cache / delivery
- Bumped `tool-tabs-qr.js` to v1.2.1.
- Bumped the page `i18n.js` cache key to v1.2.1 so desktop and mobile browsers receive the new controls after refresh.

## v1.2.0 — 2026-09-11

### Added
- Reorganized the main parameter area into three responsive tabs: Image, Watermark, and QR Code.
- Added touch-friendly tab sizing and a sticky tab bar on mobile so long controls no longer need to be shown at the same time.
- Added a standalone QR Code generator with URL mode as the default/primary workflow.
- URL QR generation is automatic while typing or pasting; URLs without a protocol automatically receive `https://`.
- Added Wi-Fi QR generation with SSID, password, WPA/WPA2, WEP, open-network, and hidden-network options.
- Added high-resolution 1024×1024 PNG download with a white quiet-zone border for more reliable scanning.
- Added Traditional Chinese and English labels/help text for the new tabs and QR workflow.

### UX
- Image controls stay together in the Image tab.
- Watermark controls, including move/scale/rotation, stay together in the Watermark tab.
- QR Code is isolated in its own tab to reduce desktop clutter and mobile scrolling.
- QR URL mode is always selected first; Wi-Fi is a secondary mode.

### Implementation
- Added `tool-tabs-qr.js` as a non-invasive UI extension so the stable image renderer in `app.js` remains unchanged.
- QR generation uses `qrcodejs` loaded only when needed.
- Wi-Fi QR payloads escape reserved characters before encoding.

## v1.1.1 — 2026-09-07

### Added
- Added whole-group Watermark Rotation control.
- Rotation range: -180° to +180°, default 0°.
- Watermark text, top line, and bottom line rotate together around the watermark group's center point.
- Rotation is applied consistently to Live Preview, single-image export, and batch ZIP export.
- The draggable preview selection frame now rotates with the watermark group.
- Reset restores watermark rotation to 0°.
- Added Traditional Chinese and English labels/help text for rotation.

### Implementation
- Added `watermark-rotation.js` as a small extension to the existing stable watermark core.
- Rotation is applied as a Canvas transform around the current watermark X/Y pivot before the existing watermark renderer runs.
- The extension augments the existing output options with `watermarkRotation` so an export uses one consistent rotation value.

### Validation
- JavaScript syntax checked for `watermark-rotation.js` and the updated `i18n.js`.
- Rotation uses the same normalized X/Y pivot as the existing watermark placement system.

## v1.1.0 — 2026-09-07

### Added
- Added a new Watermark group for web image output.
- Added centered watermark text with independent top-line and bottom-line toggles.
- Added watermark enable/disable control.
- Added watermark color and opacity controls.
- Added whole-group scale control.
- Added normalized horizontal and vertical position controls so placement stays consistent across output sizes.
- Added direct drag positioning in Live Preview; the complete watermark group moves together.
- Added watermark support to Live Preview, single-image export, and batch ZIP export.
- Added Traditional Chinese and English strings for the watermark controls.

### Rendering behavior
- Watermark is rendered as the final Canvas overlay after background and foreground composition.
- Mirror affects the image layers only; watermark text remains readable and is not mirrored.
- Preview watermark dimensions are scaled against the selected output resolution so preview and final export keep the same relative placement and size.

### Validation
- JavaScript syntax checked for `app.js` and `i18n.js`.
- Verified all JavaScript DOM IDs used by the watermark feature exist in `index.html`.
- Verified all `data-i18n` keys used by the page exist in both Traditional Chinese and English dictionaries.