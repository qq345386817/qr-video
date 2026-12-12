# Website Status Snapshot

Updated: 2026-12-12

The independent `qr-video` repository contains the public Secret Video Message / 视频密信 website at https://qr-video.luopeike.com/.

The 2026-12-12 redesign upgrades the homepage visual hierarchy, product demos, and scroll choreography across all 8 locales while preserving the documented gray-blue design system tokens and factual scope: a floating morphing pill navbar, monumental hero with real localized 1.6.1 iPhone captures and verified CoreImage App Store QR hover popovers, an interactive 3-step mechanism walkthrough (live note input, landscape/portrait cover morph, QR filmstrip, and recipient reveal), a sticky scroll-driven real App Tour, editorial pull-quote + use-case cards, an OKLab-tinted asymmetric bento grid for the 4 reviewed feature sections, a high-contrast dark visual anchor, sticky-heading accordion FAQ, radial-glow closing CTA, and a circular scroll-progress back-to-top ring.

All 8 locales follow the reviewed local iOS/macOS metadata for App names, subtitles, feature descriptions, and the former name QR Video Creator & Reader, and use refreshed 1.6.1 localized App screenshots across all 24 WebP assets. Homepages, help, support, and the three English guides explain the QR-video format, original-file sharing, recipient App requirement, native import paths, editable covers, portrait/landscape, and history. They also explain compression failures and the absence of password/identity gates, timed unlock, and self-destruction.

Existing help, support, privacy, and English guide URLs are preserved: 35 canonical pages in total. Privacy-policy body copy and policy dates (`2026-10-25`) are unchanged. Arabic retains RTL and uses `ar_SA` for Open Graph. Canonical/hreflang tags and a managed JSON-LD graph remain in the server-delivered HTML. Visible FAQs and HowTo steps share their structured-data source. Prices, ratings, rankings, and new release statuses are not fabricated.

Use `README.md` for current source paths, build/check commands, and publishing details.

Release checks use the local metadata/link/contrast validator (`npm run check`, `npm run check:metadata`), eight Node regression tests (`npm test`), and live Chrome checks across desktop light/dark, 390px mobile, Simplified Chinese, and Arabic RTL. `check:metadata` verifies 16 local Fastlane description inputs; it does not establish remote App Store Connect acceptance. No App upload or App review submission belongs to this website update. Search-engine recrawling, indexing, rankings, and AI citations remain external outcomes, not deployment results.
