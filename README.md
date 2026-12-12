# Secret Video Message Website

Production: https://qr-video.luopeike.com/

This is the independent `qr-video` Git repository. The native App lives in the parent repository.

## Editing and Building

No packages need to be installed. Node 20 or newer is sufficient.

```sh
npm run build
npm run check
npm test
npm run dev
```

The local server listens on `http://127.0.0.1:4173` and supports the same extensionless content routes as Cloudflare Pages.

- `content/home.json`: navigation, screenshot labels, workflow and use-case copy in all 8 languages.
- `content/product.json`: localized product definition, search descriptions, native import steps, support instructions and six factual FAQs per language.
- `content/app-metadata.json`: reviewed names, subtitles, feature paragraphs and former-name copy from the local iOS/macOS Fastlane descriptions. The snapshot is not evidence of a remote App Store Connect update. It contains no hidden keyword lists, account data, usage statistics or credentials.
- `content/guides.json`: the three English guides, with one source for visible and structured HowTo steps.
- `design-system/README.md` and `design-system/tokens.json`: brand rules, light/dark colors, type, spacing and radii.
- `style/base.css`: responsive website layout.
- `script/site.js`: progressive screenshot switching. FAQ disclosures use native HTML and work without JavaScript.
- `scripts/build.mjs` and `scripts/site-content.mjs`: generate home/help/support/guide content, consistent search/social metadata and JSON-LD across 35 canonical pages. Preserve privacy-policy body copy and dates. Existing URLs, canonical/hreflang relationships and screenshot content fingerprints remain intact.
- `scripts/validate.mjs`: validates tokens, text/control contrast, language/RTL, titles, search/social descriptions, all sitemap routes, local links, canonical tags, reciprocal hreflang and JSON-LD.
- `scripts/tests/site-content.test.mjs`: verifies visible/structured content parity, localized identity, FAQ/HowTo accuracy, safe escaping and byte-stable repeat builds.

Commit generated HTML and fingerprinted runtime assets alongside their source. The existing Cloudflare Pages project serves this repository as a static website, so a deployment does not require a new build configuration.

## Metadata Sync and Product Facts

The 2026-11-07 copy follows the local App metadata and implemented native features: write text, choose a scene, edit the cover title/subtitle, select portrait or landscape, create and share the original video, then import it in a compatible app to reveal the message. History retains created and received videos. Share-extension availability depends on the source app/device. Photos/Files applies to iPhone/iPad; Mac imports a local video file.

From this website checkout, explicitly refresh and verify the snapshot after reviewing parent App metadata:

```sh
npm run sync:metadata
npm run check:metadata
npm run build
npm run check
npm test
```

`sync:metadata` reads the parent `../fastlane` by default; use `node scripts/sync-app-metadata.mjs --source=/absolute/path/to/fastlane` for another checkout. It fails if the description structure changes or the shared iOS/macOS feature sections differ, so platform differences cannot silently be flattened. Review `content/product.json` and `content/guides.json` manually when capabilities change. Regular build/check/test commands work independently of the parent repository. `check:metadata` only checks local inputs; it does not authenticate, upload, or submit an App.

The former name is **QR Video Creator & Reader**, matching the reviewed metadata. The app does not promise identity checks, a password gate, timed unlocking, self-destruction, arbitrary-video decoding, generic camera QR scanning, or reliable decoding after any transfer/compression. Do not use hidden text as a confidentiality guarantee.

## SEO and AI Search

Product definitions, capabilities, usage requirements, limitations and FAQs are rendered in ordinary HTML, including when JavaScript is disabled. Social descriptions and JSON-LD derive from that same content. Homepage FAQ markup is not repeated on help pages; guide HowTo steps match their visible lists. Root pages do not carry a one-item breadcrumb. Arabic uses RTL and a valid `ar_SA` Open Graph locale.

`SoftwareApplication` is descriptive entity markup, not a claim of eligibility for a Google software-app rich result. No unverified price, ratings, reviews or release version is added. FAQ and HowTo descriptions do not promise special Google search displays. [Google's AI-search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) emphasizes the same crawlable, useful content as SEO; no special AI schema or llms.txt is required. Do not claim rankings, indexing, downloads or AI citations have improved without measurement.

## Images and Fonts

The 24 WebP images in `images/app/` come from the native App's 1.6.1 localized App Store captures: Create, Reveal and History in all 8 languages. They retain the original content and are downsampled to 660px wide at WebP quality 82. The hero uses CSS cropping to show the phone portion of the Create image. No interface is fabricated. Each image URL includes its content fingerprint so browsers do not retain an older App interface after an update.

After generating and visually checking fresh native store screenshots, run `node scripts/update-app-screenshots.mjs ../fastlane/screenshots`, then build and check again. All 24 inputs are required before any website image is replaced.

Manrope is self-hosted in `design-system/fonts/` with its SIL Open Font License. No third-party font request is required by the production website. Chinese, Arabic and Hindi use platform fallback fonts.

## Publishing

The Cloudflare Pages project is `qr-video`, linked to this repository's `main` branch. Check locally, commit/push from this Git root, and verify the new production deployment and its live HTML, CSS and routes. An uploaded or pushed commit alone does not establish that the custom domain is current.

The 35 existing canonical URLs remain unchanged. Keep `sitemap.xml` lastmod dates aligned with real page changes. `404.html` ensures unknown paths return a real 404 instead of an App-style fallback. Development material has `X-Robots-Tag: noindex` headers.

Local browser screenshots, logs, browser dependencies and Cloudflare authentication/cache data are not committed.
