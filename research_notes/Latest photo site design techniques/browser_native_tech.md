# Browser-native design technology for image-heavy sites and photo feeds (2025 to 2026)

Scope note: findings below are mined from search snippets (direct fetches to webkit.org and most other hosts fail in this environment; only the Interop 2026 GitHub README could be fetched directly). Status labels use late-2026 data. "Baseline" means all three engines ship it. "Chromium-only" or "experimental" means progressive enhancement only. Many secondary sources conflict on exact version numbers; conflicts are called out inline.

Target context for the "how to apply" notes: a dark, minimal, vertical photo feed built with Next.js 16 + Tailwind + GSAP.

## Key question 1: Which CSS features that shipped or became widely usable in 2025 to 2026 matter for photo pages?

### Takeaway
Late 2026 is the first moment where scroll-driven animations, anchor positioning, container style queries, @starting-style entry transitions, sibling-index() and field-sizing are all Baseline across Chrome, Safari and Firefox, while the CSS carousel pseudo-elements, scroll-state() queries, masonry (grid-lanes), text-wrap: pretty, corner-shape and text-box-trim remain partial and must be layered as progressive enhancements behind @supports.

### Cited Findings

#### Scroll-driven animations (animation-timeline: scroll() / view(), animation-range) — status: Baseline Newly available (Oct 2026)
- Chrome and Edge shipped in version 115 (July 2023), Safari in version 26 (September 2025); Firefox 159, released 27 October 2026, enabled them by default, making the feature Baseline "newly available" per web-features data — [InfoQ](https://www.infoq.com/news/2026/12/firefox-159-scroll-animations/); [Azeem Hassni](https://azeemhassni.com/blog/wire-firefox-159-scroll-driven-animations-default/); [dev.to](https://dev.to/richicodes/scroll-driven-animations-are-baseline-at-last-3c8g)
- Firefox had kept the implementation behind layout.css.scroll-driven-animations.enabled since version 111 — [InfoQ](https://www.infoq.com/news/2026/12/firefox-159-scroll-animations/)
- Safari 26.0 release notes: "tie an animation to whether an element is in view with animation-timeline: view(), and set animation-range: 0% 50%" — [WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- Safari 26.4: scroll-position-driven animations (scroll() and view()) now run on the compositor thread, off the main thread — [WebKit Features for Safari 26.4](https://webkit.org/blog/17862/webkit-features-for-safari-26-4/)
- Scroll-driven animations are one of the 20 Interop 2026 focus areas (so cross-engine behaviour is being actively aligned through 2026) — [Interop 2026 README](https://github.com/web-platform-tests/interop/blob/main/2026/README.md); [WebKit: Announcing Interop 2026](https://webkit.org/blog/17818/announcing-interop-2026/)
- Recommended fallback: wrap view() rules in @supports (animation-timeline: view()) — [buildmvpfast](https://www.buildmvpfast.com/blog/css-scroll-driven-animations-replace-js-2026)
- Chrome's "Scroll-driven Animations" guide and demo site (scroll-driven-animations.style, by Bramus) include a Cover Flow demo where "each cover rotates in 3D as it takes the center spotlight," built with one view timeline per item — [Chrome for Developers](https://developer.chrome.com/docs/css-ui/scroll-driven-animations); [scroll-driven-animations.style Cover Flow](https://scroll-driven-animations.style/demos/cover-flow/css/)
- Addy Osmani's "Cover Flow with Modern CSS" uses Scroll Snap plus view() timelines (one timeline per `li`, named `--li-in-and-out-of-view`, inline axis) for 3D transitions "without heavy JavaScript"; his react-flow repo is a React version that also prefetches images using Fetch Priority — [addyosmani.com](https://addyosmani.com/blog/coverflow/); [addyosmani/react-flow](https://github.com/addyosmani/react-flow)
- Jhey Tompkins published an infinite Cover Flow CodePen built on scroll-driven animations, plus a scroll-driven sticky-text reveal and a highlighted-text effect using animation-range — [CodePen jh3y](https://codepen.io/jh3y/pen/ZEqNVxx); [freefrontend summary](https://freefrontend.com/view-transition-api/)
- Ryan Mulligan: "CSS Scroll-triggered Animations with Style Queries" combines a scroll-driven animation that flips a custom property with a container style query to trigger a one-shot reveal — [ryanmulligan.dev](https://ryanmulligan.dev/blog/scroll-triggered-animations-style-queries/)

#### View Transitions (same-document and cross-document) — status: same-document widely available; cross-document is an Interop 2026 focus area
- Cross-document view transitions shipped in Chrome 126 (I/O 2024); both pages must opt in with `@view-transition { navigation: auto }`; the older meta tag opt-in "no longer does anything" — [Chrome I/O 2024 update](https://developer.chrome.com/blog/view-transitions-update-io24?hl=en); [Bramus on Front-End Social](https://front-end.social/@bramus/112495246971535269)
- View transitions are an Interop 2026 focus area covering same-document and cross-document; sub-features listed include `rel="expect"` and `blocking="render"` — [Interop 2026 README](https://github.com/web-platform-tests/interop/blob/main/2026/README.md); [kishan.design](https://www.kishan.design/read/interop-2026)
- Chrome DevRel's View Transitions demo site (view-transitions.chrome.dev) marks each demo as SPA (same-document) or MPA (cross-document) and is open source under Apache 2.0; its "profiles/mpa" demo transitions profile photos (Adam Argyle, Bramus, Una Kravets) across documents — [view-transitions.chrome.dev](https://view-transitions.chrome.dev/); [profiles MPA demo](https://view-transitions.chrome.dev/profiles/mpa/)
- Chrome DevRel "View Transitions Toolkit" has a Scroll-Driven View Transition demo that "starts a View Transition that is immediately paused and then scrubbed based on the scroll position" — [chrome.dev toolkit](https://chrome.dev/view-transitions-toolkit/scroll-driven-view-transition/)
- Gallery gotcha: every view-transition-name on a page must be unique or the transition fails; generate names per item, e.g. with sibling-index() — [CodeTrait](https://codetrait.com/cross-document-view-transitions-part-2/)
- Bramus, "Re-imagine the web with View Transitions" (Dec 2024) is his overview talk/post — [bram.us](https://www.bram.us/2024/12/16/re-imagine-the-web-with-view-transitions/)
- Next.js 16: official `nextjs/react-view-transitions-demo` is a photography gallery ("Frames") showing shared-element morphs between grid thumbnail and detail hero ("wrap both the grid thumbnail and the detail hero in ViewTransition with the same name"), directional navigation and Suspense reveals; route navigations are transitions so animations activate automatically — [GitHub nextjs/react-view-transitions-demo](https://github.com/nextjs/react-view-transitions-demo); [Next.js docs: Designing view transitions](https://nextjs.org/docs/app/guides/view-transitions)
- Flag status conflicts: older guides require `experimental: { viewTransition: true }` in next.config; one post says the flag is no longer needed in Next.js 16.4 with React 19.3 — [fabwaseem.com](https://fabwaseem.com/blog/react-view-transitions); contradicted by [dev.to seankerwin](https://dev.to/seankerwin/view-transitions-in-the-nextjs-app-router-47mn). React's own labs post still calls `<ViewTransition>` experimental — [react.dev](https://react.dev/blog/2025/04/23/react-labs-view-transitions-activity-and-more)

#### CSS Anchor Positioning — status: Baseline Newly available (Jan 2026), with composite sub-features still limited
- Firefox 147 (13 January 2026) shipped anchor positioning unflagged (anchor-center, position-anchor: none, etc.), tipping the feature to Baseline Newly available — [refontelearning](https://www.refontelearning.com/blog/css-anchor-positioning-reaches-baseline); [buildmvpfast](https://www.buildmvpfast.com/blog/css-anchor-positioning-baseline-delete-floating-ui-2026)
- Safari 26.0 added CSS Anchor Positioning (position-area syntax highlighted) — [Safari 26.0 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes); [WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)
- Caveats: web-features still lists the composite feature as limited; position-visibility: anchor-visible not everywhere; position-try-order is Firefox 148+; anchor() is not transitionable in Firefox while Chrome and Safari can animate it — [richi.codes](https://richi.codes/article/2026-11-03-css-anchor-positioning-tooltips-that-flip); [trade-assistance](https://trade-assistance.com/blog/css-anchor-positioning-baseline-2026/)
- Anchor positioning carries over as an Interop 2026 focus area; Mozilla noted 2025 tests passed while behaviour still differed across browsers — [Igalia](https://www.igalia.com/news/interop-2026.html); [Mozilla Hacks](https://hacks.mozilla.org/2026/02/launching-interop-2026/)

#### @starting-style and transition-behavior: allow-discrete — status: Baseline (entry); exit animations still gapped in Firefox and Safari
- web.dev: @starting-style and transition-behavior: allow-discrete became Baseline Newly available with Firefox 129 (Aug 2024) — [web.dev](https://web.dev/blog/baseline-entry-animations). MDN's transition-behavior page, however, says "not Baseline because it does not work in some of the most widely-used browsers" (unresolved discrepancy) — [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transition-behavior)
- Firefox: exit transitions to display: none are gated behind layout.css.display-animations.enabled, not on by default; entry animations unaffected — [dev.to richicodes](https://dev.to/richicodes/starting-style-animate-popovers-in-and-out-28hl); [whoooop](https://whoooop.co.uk/blog/css-transition-display-none)
- Safari: closing popover/dialog animations fall back because `overlay` with allow-discrete is not fully supported — [Smashing Magazine](https://www.smashingmagazine.com/2025/01/transitioning-top-layer-entries-display-property-css/)
- Feature detection does not reveal the exit gap: CSS.supports('transition-behavior','allow-discrete') returns true in all three browsers — [dev.to richicodes](https://dev.to/richicodes/starting-style-animate-popovers-in-and-out-28hl)

#### text-wrap: balance / pretty and text-box-trim — status: balance Baseline; pretty and text-box-trim limited (no Firefox)
- text-wrap: pretty: Chrome/Edge 117, Safari 26; not in Firefox; Baseline status "limited availability" — [MDN text-wrap](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap); [modern-css.com](https://modern-css.com/pretty-paragraph-wrapping-without-orphan-words/)
- Behaviour differs: Chrome only adjusts the last few lines, Safari evaluates the whole paragraph — [modern-css.com](https://modern-css.com/pretty-paragraph-wrapping-without-orphan-words/)
- text-box-trim (optical leading trim): Chrome 133 (Feb 2025), Safari 18.2 (Dec 2024), no Firefox — [jantimon/text-box-trim-examples](https://github.com/jantimon/text-box-trim-examples); [Olmene](https://olmene.com/article/css-text-box-trim-and-optical-vertical-alignment)
- Chrome's own "modern-web-guidance" skill repo has a guide on improving text layout and legibility that covers these properties — [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/guides/visual-design/improve-text-layout-and-legibility.md)

#### color-mix(), oklch(), light-dark(), contrast-color(), wide gamut — status: color-mix/oklch/light-dark Baseline; contrast-color() Safari-first and an Interop 2026 focus area
- color-mix(): Chrome 111, Safari 16.2, Firefox 113 (third-party table) — [colorpick.app](https://www.colorpick.app/blog/css-color-functions-2026-guide)
- High-chroma oklch() values reach wide-gamut colours without a media query; the alternative is sRGB first then `color(display-p3 ...)` override, optionally inside `@media (color-gamut: p3)`; Evil Martians note gamut-mapping inconsistency between Chrome and Safari — [CSS Crème](https://csscreme.com/learncss/colour); [Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)
- light-dark() paired with color-scheme and color-mix(in oklch, ...) is the recommended token pattern for dual themes — [moderncsstools](https://moderncsstools.com/guides/modern-colors/)
- contrast-color(): Safari 26.0 shipped it first (returns black or white, whichever contrasts more); it is an Interop 2026 focus area — [WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/); [Interop 2026 README](https://github.com/web-platform-tests/interop/blob/main/2026/README.md)

#### Container queries, container style queries, scroll-state() queries
- Container style queries: Baseline Newly available on 19 May 2026 when Firefox 151 shipped, joining Chrome/Edge 111 and Safari 18; only custom properties are queryable; range syntax `style(--x >= 3)` is Chromium-only — [trade-assistance](https://trade-assistance.com/blog/container-style-queries-baseline-2026/); [dev.to richicodes](https://dev.to/richicodes/css-style-queries-one-variable-every-style-3geo); [web.dev May 2026](https://web.dev/blog/web-platform-05-2026). Also an Interop 2026 focus area — [Interop 2026 README](https://github.com/web-platform-tests/interop/blob/main/2026/README.md)
- scroll-state() container queries (stuck, snapped, scrollable; scrolled added in Chrome 144): Chrome/Edge 133 (Feb 2025); Firefox and Safari unsupported (Firefox bug 1931980; WebKit work merged but not shipped) — [web-features explorer](https://web-platform-dx.github.io/web-features-explorer/features/container-scroll-state-queries/); [dev.to grimicorn](https://dev.to/grimicorn/css-scroll-state-queries-styling-stuck-snapped-and-scrollable-2oga); [mewastudio](https://www.mewastudio.com/en/blog/scroll-state-queries-sticky-interface-css)

#### field-sizing: content — status: Baseline Newly available (June 2026)
- Chrome/Edge 123 (Mar 2024), Safari 26.2 (Dec 2025), Firefox 152 (June 2026); give fields a min-width/min-height so empty ones do not collapse — [Roland Franke](https://rolandfranke.nl/frontend-stories/css-field-sizing-content/); [richi.codes](https://richi.codes/article/2026-10-25-css-field-sizing-inputs-that-grow-as-you-type)

#### Masonry: display: grid-lanes — status: Safari only (26.4); Chromium and Firefox flagged
- The CSSWG settled on `display: grid-lanes` (CSS Grid Level 3) over `display: masonry` / `grid-template-rows: masonry`; Safari 26.4 shipped it unflagged (March 2026); Chrome/Edge 140+ behind the "CSS Grid Lanes Layout" flag with gaps (dense packing, reverse placement, subgrid, fragmentation); Firefox only in Nightly/behind a pref — [dev.to richicodes](https://dev.to/richicodes/css-grid-lanes-native-masonry-now-in-safari-b5j); [cssdna](https://cssdna.com/blog/css-masonry-grid-lanes/); [trade-assistance](https://trade-assistance.com/blog/css-grid-lanes-masonry-safari-progressive-enhancement/)
- Fallback pattern: declare `display: grid` then `display: grid-lanes`; unsupporting browsers ignore the second — [OpenReplay](https://blog.openreplay.com/css-grid-lanes-masonry-layout/)

#### CSS carousel features: ::scroll-button(), ::scroll-marker, ::scroll-marker-group — status: Chromium-only (135+)
- Chrome/Edge 135+; MDN marks "Limited availability"; Firefox behind a flag; most sources say Safari lacks support (one unverified outlier claims Safari support) — [SitePoint](https://www.sitepoint.com/scrolldriven-css-in-2026-building-carousels-without-javascript/); [modern-css.com](https://modern-css.com/articles/build-a-css-only-carousel/); [whoooop](https://whoooop.co.uk/blog/css-carousel-without-javascript)
- Not on the Interop 2026 list (scroll snap and scroll-driven animations are); use `@supports selector(::scroll-marker)` with scroll-snap as the base layer — [Giorgiosaud](https://giorgiosaud.io/notebook/css-carousels-2026); [Interop 2026 README](https://github.com/web-platform-tests/interop/blob/main/2026/README.md)
- Codrops (Jan 2024) "Experimental CSS-Only Carousels with Scroll-Driven Animations" (Zagami designs) documents scroll-snap/sticky workarounds — [Codrops](https://tympanus.net/codrops/2024/01/24/experimental-css-only-carousels-with-scroll-driven-animations/)

#### Newer tree-counting and shape features
- sibling-index() / sibling-count(): Chrome/Edge 138 (June 2025), Safari 26.2 (Dec 2025), Firefox 154 (18 Aug 2026) => Baseline Newly available — [artofstyleframe](https://artofstyleframe.com/blog/css-sibling-index-stagger-animation/); [Smashing Magazine](https://www.smashingmagazine.com/2026/05/mathematical-layouts-sibling-index-sibling-count/); [MDN](https://developer.mozilla.org/docs/Web/CSS/sibling-index)
- corner-shape (squircles, bevels, scoops): Chrome/Edge 139; Safari only in Technology Preview 251 / Safari 27.3 beta, not stable; Firefox Nightly 158; MDN: not Baseline — [MDN corner-shape](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/corner-shape); [CSS-Tricks](https://css-tricks.com/what-can-we-actually-do-with-corner-shape/); [Ronalds Vilciņš](https://ronaldsvilcins.com/2026/10/29/css-corner-shape-goes-beyond-rounded-corners/)
- if(), @function, random(): if() Chrome 137 and @function Chrome 139, both in Safari 27.3 beta; random() status conflicts between sources (STP 251 vs "Safari 26.2 / Chrome 156 / Firefox 161 beta") — [luruke/browser-2027](https://github.com/luruke/browser-2027) (speculative outlook; treat as unverified)
- CSS shape(), attr() (advanced), CSS zoom and custom highlights are Interop 2026 focus areas — [Interop 2026 README](https://github.com/web-platform-tests/interop/blob/main/2026/README.md)

### Inferences (application to a dark, minimal vertical photo feed in Next.js 16 + Tailwind + GSAP)
- Scroll-driven animations are now Baseline, so per-photo view() timelines (subtle scale 0.96→1, opacity, or a caption slide tied to animation-range) can replace GSAP ScrollTrigger for the simple "reveal as it enters" layer; keep GSAP for pinned, sequenced or velocity-based effects that CSS cannot express. Wrap in @supports and keep images visible by default so no browser hides content.
- Use the Next.js `<ViewTransition>` gallery pattern (same `name` on the feed thumbnail and the detail hero) for the thumbnail-to-full morph; the React API is still labelled experimental, so wire it as an enhancement and verify whether your installed Next.js version still needs `experimental.viewTransition`.
- Cross-document `@view-transition { navigation: auto }` is irrelevant inside the App Router (client-side navigations) but matters if any routes do hard navigations (e.g., between the feed and a static "about" page).
- Anchor positioning is Baseline: attach EXIF/caption popovers or "copy link" toasts to each photo with position-anchor/position-area instead of Floating UI; avoid transitioning anchor() because Firefox cannot animate it.
- @starting-style gives fade-in for lazily mounted images and for a lightbox `<dialog>` opening; expect exit animations to be cut short in Firefox and Safari, so design closes to be instant-acceptable.
- Dark theme tokens: define surfaces in oklch() with color-mix(in oklch) and light-dark(); keep image chrome near-neutral so wide-gamut photos carry the colour. contrast-color() is Safari-only, so use it only with a fallback for caption text over images.
- Masonry via grid-lanes is Safari-only; for a vertical single-column feed it is moot, but if you add a grid index page, ship `display: grid` first and layer `display: grid-lanes` behind @supports.
- Carousel pseudo-elements and scroll-state(stuck) are Chromium-only: fine for a sticky date header that darkens when stuck, or a horizontal "series" strip with native dots in Chrome, as long as the scroll-snap track works everywhere without them.
- text-wrap: pretty on captions and text-box-trim on headings tighten typography in Chrome and Safari with zero cost in Firefox (they are ignored).
- sibling-index() is Baseline: use it for stagger delays on initial feed load (`animation-delay: calc(sibling-index() * 60ms)`) without rendering index props from React.

### Gaps
- Could not fetch webkit.org (DNS blocked in this session), so Safari 26.4/26.5 release notes were only seen through snippets; the "Safari supports ::scroll-marker" claim from one outlier was not verifiable.
- No primary source retrieved for exact Next.js 16.x version at which `experimental.viewTransition` became unnecessary.
- No source found confirming whether CSS scroll-state() has landed in any Safari point release by December 2026.
- random(), if(), @function status beyond Chrome is unverified (one speculative GitHub source).

## Key question 2: What image delivery advances are current (formats, HDR, wide gamut, priority hints, prerender)?

### Takeaway
Two shifts define 2026 image delivery: JPEG XL finally ships by default in Chrome 155 and Firefox 158 (alongside long-standing Safari support), and HDR gain-map photos (Ultra HDR, now ISO 21496-1:2025) display in both Chromium and Safari 26+, with the CSS `dynamic-range-limit` property letting a feed keep thumbnails at SDR and reserve HDR headroom for the opened image. Speculation Rules prerendering remains Chromium-only.

### Cited Findings

#### JPEG XL
- Chrome 145 (Feb 2026) shipped a Rust-based jxl-rs decoder behind a flag; Chrome 155 (6 October 2026) enables JPEG XL by default on desktop and Android web; Firefox 158 followed on 13 October 2026; Web Platform Status lists JPEG XL as "limited" with support in Chrome 155, Firefox 158 and Safari 17, and none in Edge — [Cloudinary: 2026, the Year of JPEG XL](https://cloudinary.com/blog/2026-the-year-of-jpeg-xl); [mochify](https://mochify.app/guides/jpeg-xl-chrome-support); [corewebvitals.io](https://www.corewebvitals.io/pagespeed/jpeg-xl-core-web-vitals-support); [Michael Tsai](https://mjtsai.com/blog/2026/10/12/chrome-supports-jpeg-xl/)
- Edge support conflicts: most say no; cubbbix claims Edge 155 ships it (treated as unreliable) — [cubbbix](https://cubbbix.com/blog/jpeg-xl-is-back)
- Firefox date conflicts: one source says Firefox 157 in September 2026 — [photoformatlab](https://www.photoformatlab.com/blog/jpeg-xl-chrome-browser-support-2026)
- JPEG XL is an Interop 2026 "investigation effort" (not a focus area) — [Interop 2026 README](https://github.com/web-platform-tests/interop/blob/main/2026/README.md)
- Advice: keep AVIF/WebP/JPEG fallbacks via `<picture>` for Edge, Samsung Internet and older browsers — [teamarcai](https://teamarcai.com/blog/jpeg-xl-should-your-website-switch)
- AVIF: search results gave no reliable 2026 status change; AVIF has been broadly supported for years (no new 2026 finding).

#### HDR images and gain maps
- Ultra HDR is JPEG with an embedded gain map, standardised as ISO 21496-1:2025 — [Wikipedia Ultra HDR](https://en.wikipedia.org/wiki/Ultra_HDR)
- Chromium has rendered gain-map JPEGs by default since Chrome 116 (Aug 2023); `dynamic-range-limit` since Chrome 136 (per awesome-browser-hdr list; one Inverity table disagrees and looks outdated) — [cmahnke/awesome-browser-hdr](https://github.com/cmahnke/awesome-browser-hdr); [Inverity 2026 field guide](https://www.inverity.ai/posts/hdr-wide-gamut-images-web)
- Safari 26.0 (iOS/iPadOS/macOS/visionOS 26) added HDR image support on the web plus the CSS property; a May 2026 WebKit change added extraction of ISO Gain Map and Apple HDR Gain Map via the system decoder — [ICS Media](https://ics.media/en/entry/251024/); [Greg Rickaby](https://gregrickaby.com/how-gain-maps-elevate-hdr-photography)
- Firefox does not read gain maps yet — [Greg Benz](https://gregbenzphotography.com/hdr-display-photo-software/)
- `dynamic-range-limit` caps HDR headroom per element: "it turns HDR down, so a grid of thumbnails doesn't light up your face" — [Greg Rickaby](https://gregrickaby.com/how-gain-maps-elevate-hdr-photography); [gainmaps.com docs](https://www.gainmaps.com/docs)
- Export guidance for true HDR photos (Lightroom/Photoshop gain-map JPEG and AVIF) — [Luminance HDR](https://luminancehdr.com/export-true-hdr/)

#### Wide gamut (Display P3) photos
- iPhone (since 7) and Pixel (since Pixel 8) capture P3-D65 photos; CSS `color(display-p3 ...)` has roughly 72%+ support with limited Firefox support (third-party table) — [Wikipedia DCI-P3](https://en.wikipedia.org/wiki/DCI-P3); [colorpick.app](https://www.colorpick.app/blog/css-color-functions-2026-guide)
- No search result covered P3 image delivery (ICC-tagged JPEG/AVIF) specifically; see Gaps.

#### Lazy loading and fetchpriority
- `loading="lazy"`: Chrome/Edge 77, Firefox 75, Safari 15.4 — [webperfclinic](https://webperfclinic.com/article/native-lazy-loading-images-iframes-lcp-2026)
- `fetchpriority`: Chromium 101, Safari 17.2, Firefox 132 (one source says Firefox flagged as of early 2025) — [allahabadi.dev](https://allahabadi.dev/blogs/frontend/fetchpriority-lcp-hero-image-priority/); [media-delivery.com](https://media-delivery.com/lazy-loading-preloading-fetch-priorities/using-fetchpriority-to-optimize-critical-media/)
- Lazy-loading the LCP image adds 500ms+; do not combine loading="lazy" with fetchpriority="high" on the same element — [Unlighthouse](https://unlighthouse.dev/learn-lighthouse/lcp/lcp-lazy-loaded); [vitalsfixer](https://vitalsfixer.com/blog/lazy-loading-guide)
- Next.js, Astro and Nuxt add loading="lazy" by default on their Image components — [onlyWebPro](https://www.onlywebpro.com/tutorials/javascript/lazy-loading-images-when-native-is-enough-and-when-it-isnt)

#### Speculation Rules (prefetch/prerender)
- Chrome/Edge support prerender from 109; `eagerness` from 121; Safari 26.2 has the API present but off by default; Firefox has not shipped (standards position neutral, or positive on prefetch only) — [matthewswong.com](https://www.matthewswong.com/en/blog/speculation-rules-api-prerendering/); [fudge.ai](https://www.fudge.ai/guides/speculation-rules-shopify/); [webperfclinic](https://webperfclinic.com/article/speculation-rules-api-instant-page-loads)
- Unsupported browsers ignore the `<script type="speculationrules">` tag, so it is safe to ship — [fudge.ai](https://www.fudge.ai/guides/speculation-rules-shopify/)
- Next.js-specific field notes on prerendering hard navigations without breaking analytics or CSP — [dev.to ahmed_mahmoud360](https://dev.to/ahmed_mahmoud360/speculation-rules-in-nextjs-prerendering-hard-navigations-without-breaking-analytics-or-csp--1b46)

### Inferences
- Encode the feed as JPEG XL first in `<picture>` (or via a CDN that negotiates on Accept), with AVIF then JPEG fallbacks; Edge users still get AVIF. For Next.js `<Image>`, this likely means a custom loader or CDN since the built-in optimizer outputs AVIF/WebP (not confirmed by a source here; see Gaps).
- A dark photo site is the ideal HDR canvas: export gain-map JPEGs for hero/opened images, set `dynamic-range-limit: standard` on the feed grid and `dynamic-range-limit: no-limit` (or high) on the lightbox/detail view so highlights only bloom when a photo is the focus. Firefox simply shows the SDR base image.
- Give the first viewport photo `priority` (Next.js sets fetchpriority="high" and disables lazy) and leave the rest lazy; never lazy-load the LCP image.
- Speculation Rules can prerender the detail page on hover/viewport (`eagerness: moderate`) for hard navigations; for App Router soft navigations, Next.js Link prefetch already covers Chromium and non-Chromium alike.

### Gaps
- No source found describing Next.js 16 `next/image` support for JPEG XL output or gain-map preservation through the image optimizer.
- No primary WebKit source retrieved for the exact Safari version of `dynamic-range-limit` (snippets attribute it to Safari 26 generally).
- No 2026-specific AVIF news surfaced; AVIF status assumed unchanged (broadly supported).
- No reliable source on how CDNs (Cloudinary/Vercel) handle gain-map metadata when resizing, which matters for a feed with many sizes.

## Key question 3: What is new in motion (WAAPI, linear() springs, scroll timelines, Motion vs GSAP, Interop 2026)?

### Takeaway
GSAP (now owned by Webflow) has been 100% free including former Club plugins since April 2025, Motion (ex-Framer Motion) is MIT and leads npm downloads, and the native platform has caught up on two fronts: linear() easing with spring curves is shipped everywhere, and scroll timelines are Baseline as of Firefox 159, with Interop 2026 driving cross-engine parity on scroll-driven animations, scroll snap and view transitions.

### Cited Findings
- GSAP became 100% free for commercial use (including former Club plugins) on 30 April 2025, following Webflow's 2024 acquisition of GreenSock; GSAP natively powers Webflow Interactions — [noqode](https://www.noqode.fr/en/outils/gsap); [Meteoric](https://withmeteoric.com/blog/gsap-vs-framer-motion-production-guide)
- Motion is MIT-licensed and declarative (JSX); GSAP is imperative with timelines; ScrollTrigger offers pinning, scrubbing and timeline-driven scroll sequences that Motion's useScroll/useInView do not reproduce; common recommendation is both: Motion for in-app UI, GSAP for scroll-heavy marketing/editorial pages — [OpenReplay](https://blog.openreplay.com/motion-vs-gsap/); [Kanopy Labs](https://kanopylabs.com/blog/motion-vs-framer-motion-vs-gsap-animation); [madeforaward](https://www.madeforaward.com/alternatives/motion-vs-gsap)
- npm weekly downloads (Oct 2026): framer-motion 51.1M, motion 25.2M, gsap 6.0M; latest versions cited GSAP v3.15.0 (April 2026), Motion v12.42.2 (June 2026); bundle sizes conflict (GSAP core 27KB vs ~50KB gzipped; Motion 3 to 17KB) — [Kanopy Labs](https://kanopylabs.com/blog/motion-vs-framer-motion-vs-gsap-animation); [madeforaward](https://www.madeforaward.com/alternatives/motion-vs-gsap)
- linear() easing: CSS Easing Level 2; landed Chromium 113 / Firefox 112 (2023) and Safari 17 (2023); Jake Archibald and Adam Argyle's Linear Easing Generator converts JS easing functions or SVG paths into linear() with spring presets and computes the duration until the spring settles — [Josh Comeau: Springs and Bounces in Native CSS](https://www.joshwcomeau.com/animation/linear-timing-function/); [Jake Archibald on X](https://twitter.com/jaffathecake/status/1735549844029088083); [Smashing Magazine via techreport](https://techreport.ngo/frontend/the-path-to-awesome-css-easing-with-the-linear-function-smashing-magazine/)
- okikio's spring-easing npm package generates CSS spring easings based on Archibald's generator — [spring-easing](https://spring-easing.okikio.dev/)
- Scroll timelines (scroll()/view(), ScrollTimeline/ViewTimeline in WAAPI): Baseline since Firefox 159 (27 Oct 2026); Safari 26.4 moved them to the compositor thread — [InfoQ](https://www.infoq.com/news/2026/12/firefox-159-scroll-animations/); [WebKit Features for Safari 26.4](https://webkit.org/blog/17862/webkit-features-for-safari-26-4/)
- Bramus's earlier write-ups on ScrollTimeline and ViewTimeline JS API — [bram.us](https://www.bram.us/2022/10/27/scroll-linked-animations-with-scrolltimeline-and-viewtimeline/)
- Interop 2026 focus areas relevant to motion: Scroll-driven animations, Scroll snap, View transitions, Navigation API, Dialogs and popovers, CSS anchor positioning (full list of 20 plus 4 investigation efforts: Accessibility testing, JPEG XL, Mobile testing, WebVTT) — [Interop 2026 README](https://github.com/web-platform-tests/interop/blob/main/2026/README.md); [Mozilla Hacks](https://hacks.mozilla.org/2026/02/launching-interop-2026/); [Microsoft Edge blog](https://blogs.windows.com/msedgedev/2026/02/12/microsoft-edge-and-interop-2026/)
- Codrops 2026 motion tutorials for galleries lean on GSAP + Three.js: "Scroll-Revealed WebGL Gallery with GSAP, Three.js, Astro and Barba.js" (2 Feb 2026), "Smooth Horizontal Parallax Gallery: From DOM to WebGL" (19 Feb 2026), "Scroll-Reactive 3D Gallery with Three.js, Velocity, and Mood-Based Backgrounds" (9 Mar 2026), "Scroll-Driven 3D Gallery Using a Blender Camera Path with Three.js and GSAP" (7 Jul 2026, 500 image planes along a path) — [Codrops Feb 2](https://tympanus.net/codrops/2026/02/02/building-a-scroll-revealed-webgl-gallery-with-gsap-three-js-astro-and-barba-js/); [Codrops Feb 19](https://tympanus.net/codrops/2026/02/19/creating-a-smooth-horizontal-parallax-gallery-from-dom-to-webgl/); [Codrops Mar 9](https://tympanus.net/codrops/2026/03/09/building-a-scroll-reactive-3d-gallery-with-three-js-velocity-and-mood-based-backgrounds/); [Codrops Jul 7](https://tympanus.net/codrops/2026/07/07/building-a-scroll-driven-3d-gallery-using-a-blender-camera-path-with-three-js-and-gsap/)

### Inferences
- With GSAP free, the cost argument against it is gone; the stack decision is about where motion lives: GSAP for the editorial scroll choreography (pinning a photo while its caption scrolls, velocity-skew), native CSS view() timelines for per-image reveals (no JS, runs on compositor in Safari 26.4+), and React `<ViewTransition>` for route morphs. Motion is optional unless you want declarative layout animations in React components.
- Use linear() spring curves (from Archibald's generator) for lightbox open/close and caption pops so native CSS transitions feel like spring physics without a JS runtime; GSAP's own eases remain for timelines.
- Because Interop 2026 is actively testing scroll-driven animations and scroll snap, cross-browser bugs in these should shrink through 2026 to 2027; keep the @supports fallback but expect parity to improve.

### Gaps
- No source surfaced on specific new Web Animations API additions in 2025 to 2026 beyond scroll timelines (e.g., new WAAPI methods); treat "WAAPI additions" as unanswered.
- Bundle-size and download figures come from vendor-neutral blogs and conflict; no primary bundlephobia/npm data retrieved.
- Could not verify Safari 26.5 scroll-driven-animation bug-fix claims against WebKit release notes.

## Key question 4: Which features have standout demos or write-ups from recognisable design engineers / Chrome DevRel on galleries, image viewers or photo pages?

### Takeaway
The strongest photo-specific, platform-native demos come from Chrome DevRel (Bramus's scroll-driven-animations.style Cover Flow and view-transitions.chrome.dev MPA photo profiles, the View Transitions Toolkit), Addy Osmani's Cover Flow article and React port, Jhey Tompkins's scroll-driven CodePens, and the official Next.js "Frames" React View Transitions photography gallery; no gallery-specific demo by Rauno Freiberg, Emil Kowalski or Jakub Krehel surfaced in search.

### Cited Findings
- Bramus (Chrome DevRel): scroll-driven-animations.style demo site (Cover Flow with one View Timeline per album cover rotating sideways when offscreen; Horizontal Carousel with named scroll-timeline progress bar) — [Cover Flow demo](https://scroll-driven-animations.style/demos/cover-flow/css/); [Horizontal Carousel demo](https://scroll-driven-animations.style/demos/horizontal-carousel/css/); talk "Scroll-Driven Animations: Cover Flow" — [bram.us](https://www.bram.us/2023/02/12/scroll-driven-animations-cover-flow-2022-10-06-full-stack-europe/)
- Bramus / Chrome DevRel: View Transitions demo site with SPA and MPA labels, Apache 2.0, incl. MPA profile-photo transition — [view-transitions.chrome.dev](https://view-transitions.chrome.dev/); [profiles/mpa](https://view-transitions.chrome.dev/profiles/mpa/)
- Chrome DevRel View Transitions Toolkit: scroll-scrubbed view transition — [chrome.dev](https://chrome.dev/view-transitions-toolkit/scroll-driven-view-transition/)
- Una Kravets and Adam Argyle appear in the CSS Podcast episode 089 on view transitions and in the MPA profiles demo; no separate gallery demo by either found — [CSS Podcast 089](https://thecsspodcast.libsyn.com/089-view-transitions)
- Addy Osmani: Cover Flow article + react-flow repo (Scroll Snap + view() + Fetch Priority prefetch) — [addyosmani.com](https://addyosmani.com/blog/coverflow/); [GitHub](https://github.com/addyosmani/react-flow)
- Jhey Tompkins: infinite Cover Flow CodePen (scroll-driven), sticky-text reveal, highlighted-text scroll effect, and a View Transitions + :has() polygon-sliced theme toggle — [CodePen ZEqNVxx](https://codepen.io/jh3y/pen/ZEqNVxx); [freefrontend list](https://freefrontend.com/view-transition-api/)
- Next.js (Vercel): "react-view-transitions-demo" photography gallery: shared-element morphs, directional navigation, Suspense reveals — [GitHub](https://github.com/nextjs/react-view-transitions-demo); [Next.js docs](https://nextjs.org/docs/app/guides/view-transitions)
- Ryan Mulligan: scroll-triggered animations with style queries (one-shot reveal pattern) — [ryanmulligan.dev](https://ryanmulligan.dev/blog/scroll-triggered-animations-style-queries/)
- Emil Kowalski, Jakub Krehel, Jhey Tompkins: their published motion principles are distilled into a "design-motion-principles" agent skill (restraint, productivity motion; Kowalski's Sonner/Vaul; animations.dev) but no gallery demo — [kylezantos/design-motion-principles](https://github.com/kylezantos/design-motion-principles)
- Rauno Freiberg: appears only as a credited source (Web Interface Guidelines) on good-css.com; no gallery demo found — [good-css.com](https://good-css.com/)
- Josh Comeau: "Springs and Bounces in Native CSS" (linear() springs) — [joshwcomeau.com](https://www.joshwcomeau.com/animation/linear-timing-function/)
- Greg Rickaby: "HDR gain maps, explained with live demos" (photo-focused HDR write-up with dynamic-range-limit) — [gregrickaby.com](https://gregrickaby.com/how-gain-maps-elevate-hdr-photography)
- Codrops 2026 gallery series (GSAP + Three.js, listed under Key question 3) — [Codrops hub, scroll tag](https://tympanus.net/codrops/hub/tag/scroll/)

### Inferences
- The two most directly reusable references for this project are the Next.js "Frames" gallery (route morph pattern in the same framework) and Bramus/Osmani's Cover Flow (per-item view() timelines), which translate to a vertical feed as per-photo entry/exit transforms along the block axis.
- Chrome DevRel's scroll-scrubbed view transition demo suggests a crafted touch for a feed: scrubbing a subtle crossfade/zoom of the active photo as it passes the viewport centre, implemented with a paused View Transition or, more simply, a view() timeline.

### Gaps
- No gallery/photo-page demos by Rauno Freiberg, Emil Kowalski or Jakub Krehel surfaced via search; their X posts were not retrievable here.
- Adam Argyle's GUI Challenges repo was not fetched; a gallery/carousel entry there is plausible but unconfirmed.
- Una Kravets's 2025 to 2026 posts on carousels (::scroll-marker) were not surfaced by the queries run.
