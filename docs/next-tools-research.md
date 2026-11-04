# Next Tools Research

Date: 2026-10-30. Follows growth-audit.md §5–6, whose three picks (JSON to Dart, the Flutter JSON errors guide, JSON Diff options) are all built.

## Method and limits

- **Demand:** Google autocomplete from the public `suggestqueries.google.com` endpoint (`hl=en`, `gl=us`), quoted verbatim below. Autocomplete shows that people type a query, not how many. No search volumes were available, and none are estimated here.
- **Competition:** WebSearch result composition (not Google, US-only), 2026-10-30. A tool "not found" means it did not appear in these results, not that it does not exist.
- **Fit:** the site's niche is privacy-first JSON and API debugging, and the Flutter cluster (JSON to Dart, two Flutter guides, the dev.to article) is the part with a visible gap. Every candidate must run entirely in the browser.

## Candidates

| Candidate | Autocomplete (verbatim) | Competition seen | Effort | Verdict |
|---|---|---|---|---|
| **Flutter Color converter**: hex, rgb(), hsl(), CSS names to `Color(0xAARRGGBB)` and back, with opacity | "hex to flutter color converter", "convert hex to flutter color online", "hex to flutter color code", "flutter color from hex", "flutter color code hex", "flutter color opacity", "flutter string hex to color" | Only pub.dev packages (hexcolorconvert, heexacolor, hexify, hybrid_hex_color_converter, hex_to_color_plus). No web converter in the results. | S | **Build first** |
| **SVG path to Flutter `CustomPainter`** | "svg to flutter path converter", "svg to flutter custom paint", "svg to flutter code", "svg to flutter widget", "svg to flutter converter", "svg to custompainter" | CLI/library packages (svg2dart, path_drawing, flutter_ffi_svg) and a DEV article about an older web converter whose URL did not appear. | M–L | **Build second** |
| **Flutter `BoxShadow` / gradient / CSS to Flutter** | "flutter box shadow generator", "flutter shadow generator", "flutter gradient generator online", "flutter linear gradient generator", "css to flutter converter", "css to flutter gradient" | Gradients: fluttergradientgenerator.com (open source, dedicated). Box shadows: a GitHub project and CSS-only generators. | M | Later. CSS blur and Flutter `blurRadius` are not the same unit, so the preview and conversion must be checked against real Flutter rendering first. |

**BoxShadow part built 2026-10-30** at `/tools/flutter-box-shadow/`. Blur: CSS sigma = blur / 2 (CSS spec); Flutter sigma = blurRadius × 0.57735 + 0.5 (dart:ui `Shadow.convertRadiusToSigma`, Flutter 3.47.7). Flutter keeps the box's corner radius on spread shadows (`box_decoration.dart` `_paintShadows`), CSS grows it. Eleven cases painted by Flutter and by the page's preview method (blurred divs) in headless Chrome 151 differed by at most 8/255 per channel; plain CSS box-shadow with the converted blur differed by at most 12/255, except spread corners (27/255). Elevation presets are extracted from Flutter's `material/shadows.dart` (BSD-3-Clause). The gradient part is not built: fluttergradientgenerator.com already covers it.
| **JSON to JSON Schema** (then validate JSON against a schema) | "json to json schema converter online", "json to json schema generator", "json to json schema validator online", "json schema generator online" | Many small sites (html-code-generator, bfotool, itential, edgeone, webdevtoolsbase). No dominant one in the results. | S–M | Later. Fits the JSON cluster and can reuse the JSON to Dart type scanner, but it is not a gap. |
| Dart class to JSON | "dart model to json converter" | Two small sites; one says it sends code to a server. | M | Skip: weak signal, and parsing Dart in the browser is heavy. |
| JWT generator / encoder | "jwt generator online", "jwt generator hs256", "jwt encoder online" | Very crowded (20+ results, jwt.io). Asks users to paste signing secrets. | S | Skip. |
| Material 3 theme generator | "flutter material 3 theme generator", "material 3 color scheme generator" | Google's Material Theme Builder and the FlexColorScheme playground. | L | Skip. |
| ARB / Flutter localization tools | "flutter arb editor", "flutter arb translator"; "arb to json" returns only itself | Not checked. | M | Skip for now: weak signal. |

## Recommendation

1. **Flutter Color converter** (`/tools/flutter-color/`). **Built 2026-10-30.** Checks: 1,304 generated Flutter expressions give the expected `toARGB32()` on Flutter 3.47.7 with no `flutter analyze` deprecation warnings; 1,500 random `hsl()`/`rgb()`/`rgba()` inputs and the 149 named colours match Chrome's canvas parser; no horizontal scroll at 375 px. Small, clear demand wording ("converter", "online"), no web tool in the results, and it links naturally to JSON to Dart and the Flutter guides. Conversions must be checked on a real Flutter SDK, including current opacity APIs, before publishing.
2. **SVG path to Flutter `CustomPainter`.** **Built 2026-10-30** at `/tools/svg-to-flutter/`. Checks: 12 test SVGs (every path command, arc flag combinations, rotated and too-small radii, basic shapes, nested transforms, inherited styles, opacity, evenodd, offset viewBox, Figma and Inkscape exports) rendered by the generated painters on Flutter 3.47.7 and compared with Chrome at 200 × 200 px: at most 0.6% of pixels differ by more than 40/255, none by more than 160/255; a negative control (one flipped arc flag) shows 6.8% strong differences. Generated code passes `flutter analyze` with `flutter_lints` plus `prefer_const_constructors`. Strongest gap but the most work: path commands, transforms and viewBox scaling. Scope it to `<path>` data first, and render the generated painter in Flutter to check it.
3. Revisit BoxShadow/gradient and JSON Schema after Search Console shows which Flutter and JSON pages earn impressions (from about 2026-11-20).
4. **JSON to JSON Schema** (`/tools/json-to-json-schema/`). **Built 2026-11-04** (generator only, no validator). Checks: 22 sample documents × 32 option combinations (draft 2020-12/07, required inferred/none, additionalProperties false, formats, examples) = 704 schemas, all compile in Ajv 8.20.0 strict mode (`allowUnionTypes`, ajv-formats 3.0.1) and accept their own sample; 19 deliberately wrong documents × 2 drafts = 38 rejections (wrong type, missing required key, extra key, broken format). Ajv mishandles a `__proto__` property name even in a hand-written schema, so that key was checked with @cfworker/json-schema 4.1.6 instead (2 accepted, 6 rejected). Verification ran outside the repo; no dependency was added.

## Sources

- https://pub.dev/packages/hexcolorconvert
- https://pub.dev/packages/hybrid_hex_color_converter
- https://www.github.com/jeronasiedu/flutter-box-shadow-generator
- https://www.github.com/victoreronmosele/flutter_gradient_generator
- https://pub.dev/documentation/svg2dart/latest/
- https://dev.to/flutterclutter/quickly-create-complex-bezier-paths-in-flutter-using-svgs-111e
- https://www.html-code-generator.com/tools/json-to-json-schema
- https://bfotool.com/json-to-json-schema
- https://jsontotablenextjsapp.pages.dev/dart-to-json
- https://openreplay.com/tools/jwt-generator/
- https://docs.flexcolorscheme.com
