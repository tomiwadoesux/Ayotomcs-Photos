# Shader, WebGL/WebGPU, canvas and CSS/SVG image effects on image-heavy personal and craft sites (2025 to 2026)

Research context: target is a restrained, dark, minimal personal photo feed built on Next.js 16 + Tailwind + GSAP. Every effect below is weighed against "one idiosyncratic detail, not a showreel". Method note: direct page fetches failed for all hosts in this session (DNS blocked), so findings come from search-result snippets and summaries of the cited pages; where a claim rests on a third-party summary rather than the primary page, that is flagged.

## Key Question 1: Which image-effect demos are currently admired (hover distortion, ripple/liquid, pixelation, dither/halftone, chromatic aberration, grain, glass/refraction, ASCII, depth parallax, progressive blur, lens/vignette)?

### Takeaway
The 2025 to 2026 Codrops canon has shifted from "hover distortion on every thumbnail" (2019 to 2023 era) toward post-processing-as-medium: dithering, halftone, ASCII, liquid-glass refraction and GSAP-driven uniform animation (ripple, reveal, dynamic blur). Most are full-canvas WebGL/WebGPU effects designed to be the whole show; only a few (pixelated loading reveal, subtle lens/chromatic edge, cached grain) are quiet enough for a restrained dark photo feed.

### Cited Findings

Catalog, one entry per technique. Format: look / who / tech / cost / verdict-relevant facts.

**Hover distortion and displacement (velocity curve, bulge, pixel distortion)**
- The foundational Codrops pattern (2019, Yuri Artiukh era) builds a plane with a ShaderMaterial and an offset uniform that drives UV distortion; a 2023 Codrops "bulge distortion" tutorial bends UVs around a center point and suggests swapping the center for the mouse position to get a hover version — [Codrops motion hover distortions (2019)](https://tympanus.net/codrops/2019/10/21/how-to-create-motion-hover-effects-with-image-distortions-using-three-js/); [Codrops bulge distortion (2023)](https://tympanus.net/codrops/2023/06/28/creating-a-bulge-distortion-effect-with-webgl/)
- Yuri Artiukh (Codrops author "akella") maintains webGLImageTransitions, a collection of WebGL slideshow transition shaders between images with displacement, wave and threshold variants, and wrote the 2022 pixel distortion tutorial that people associate with the zajno.com look — [Codrops author page](https://tympanus.net/codrops/author/akella/); [three.js forum thread on applying it to every image](https://discourse.threejs.org/t/i-have-been-trying-to-get-this-pixel-distortion-to-work-for-each-image-on-my-site/64331)
- Common failure when copying the pixel distortion effect: it only works on the last image and is less smooth than the original; fixes are per-image isolated effect instances with their own state and interpolated (lerped) distortion values — [Lune.dev Q&A](https://www.lune.dev/questions/9462/how-can-i-apply-the-codrops-pixel-distortion-effect-smoothly-to-every-site-image)
- A 2026 "WebGL Lens Distortion Hover" component applies a fish-eye bulge on hover with chromatic split produced by sampling the red channel at a different distortion multiplier than green and blue; it depends on GSAP and Curtains.js — [FreeFrontend, 2026-04-29](https://freefrontend.com/code/webgl-lens-distortion-hover-2026-04-29/)
- A Three.js "grid deformation" hover effect displaces image UVs with pointer movement and adds an RGB split along the displacement direction — [motionprompts.dev](https://motionprompts.dev/component/grid-deformation-effect/)

**Ripple / liquid / dynamic blur driven by GSAP (2025)**
- Codrops, October 2025: "How to Animate WebGL Shaders with GSAP: Ripples, Reveals, and Dynamic Blur Effects". GSAP tweens shader uniforms; the hover transition blends one image into a second where the distortion is a circular mask that warps UVs, originating at the pointer position and expanding outward; it also includes a pulsing distortion and a click-triggered ripple — [Codrops, Oct 8 2025](https://tympanus.net/codrops/2025/10/08/how-to-animate-webgl-shaders-with-gsap-ripples-reveals-and-dynamic-blur-effects/) (direct fetch failed; details from the search summary)

**Pixelation reveal / pixelated loading**
- Codrops 2023 "On-Scroll Pixelated Image Loading Effect" recreates the effect on photographer Felicity Ingram's site: turn off image smoothing on a canvas and enlarge a smaller version of the image, stepping up resolution; source at codrops/ImagePixelLoading — [Codrops, May 2023](https://tympanus.net/codrops/2023/05/24/on-scroll-pixelated-image-loading-effect/); [GitHub codrops/ImagePixelLoading](https://github.com/codrops/ImagePixelLoading)
- Shader pixelation core: round UV coordinates to a grid; multiply UVs by a vec2 (not a scalar) to keep pixels square on non-square images — [Codrops on-scroll revealing WebGL images (2024)](https://tympanus.net/codrops/2024/02/07/on-scroll-revealing-webgl-image-explorations/)
- Maxime Heckel's Feb 2025 post "Post-Processing Shaders as a Creative Medium" explores pixelation and a retro CRT-style look as a creative choice rather than a gimmick — [Maxime Heckel blog](https://blog.maximeheckel.com/posts/post-processing-as-a-creative-medium/)

**Dither / halftone**
- Maxime Heckel, "The Art of Dithering and Retro Shading for the Web" (Aug 2024): luminance-based, ordered Bayer-matrix and blue-noise dithering, color quantization and CRT emulation as a React Three Fiber custom post-processing effect (a RetroEffect class wrapping a GLSL fragment shader); a third-party summary notes the article gives no performance measurements — [Maxime Heckel blog index](https://blog.maximeheckel.com/); [third-party summary](https://bitroot.org/blog/2026-10-13-dithering-and-retro-shading-techniques-for-webgl-s/)
- Codrops, Jan 4 2026, "Efecto: Building Real-Time ASCII and Dithering Effects with WebGL Shaders": includes a pixelation control that works on image blocks, eight ASCII styles; ASCII runs fully on the GPU because each cell is independent, unlike error-diffusion dithering — [Codrops, Jan 2026](https://tympanus.net/codrops/2026/01/04/efecto-building-real-time-ascii-and-dithering-effects-with-webgl-shaders/)
- Codrops, Nov 3 2026, "Old Specimens, New Pixels: Designing the Mineral Collection with Shaders": dithering, halftone and texture applied to a mineral poster series using shaders in Paper, then exported to Figma (print/poster use, not live web) — [Codrops, Nov 2026](https://tympanus.net/codrops/2026/11/03/mineral-collection/)

**ASCII**
- Codrops, Sep 4 2026, "Beyond the Luminance Ramp: A Shape-Aware ASCII Renderer in Three.js": each character cell is matched against 95 glyphs using a shape vector so edges read more clearly than plain brightness-ramp ASCII — [Codrops, Sep 2026](https://tympanus.net/codrops/2026/09/04/beyond-the-luminance-ramp-a-shape-aware-ascii-renderer-in-three-js/)

**Chromatic aberration, lens, vignette**
- Maxim McNair's WebGL tutorial increases channel offset as pixels approach the image edge, which is what makes aberration read as a real lens rather than a glitch — [maximmcnair.com](https://maximmcnair.com/p/webgl-chromatic-aberration)
- Reference post-processing recipe: offset red and blue samples horizontally, multiply by a smoothstep-based vignette — [Moonjump GLSL tutorial 20](https://moonjump.com/forum/shader-sandbox/tutorial/post-processing)
- Matt DesLauriers' "Filmic Effects in WebGL" covers lens distortion with chromatic aberration and edge blur as Three.js post-processing (older but still the canonical "filmic" reference) — [Medium, mattdesl](https://medium.com/@mattdesl/filmic-effects-for-webgl-9dab4bc899dc)

**Glass / refraction (Liquid Glass style)**
- Archis Vaze's liquid-glass demo: SVG filter version for Chromium, Three.js full-screen GLSL ray-refraction version for other browsers; project is roughly 549 days old at time of search (so mid-2025 origin, tracking Apple's iOS 26 Liquid Glass) — [GitHub archisvaze/liquid-glass](https://github.com/archisvaze/liquid-glass)
- A derivative React button library notes the key limitation of the WebGL approach: refraction samples a matching static background image and cannot refract arbitrary live DOM, gradients or video behind the element — [GitHub ignisvx-cyber/liquid-glass-webgl](https://github.com/ignisvx-cyber/liquid-glass-webgl)
- ybouane/liquidglass: library applying refraction, blur, chromatic aberration and lighting to any HTML element via WebGL shaders — [GitHub ybouane/liquidglass](https://github.com/ybouane/liquidglass)
- Codrops, Sep 8 2026, "Building an Infinite Liquid Glass Grid with Three.js, WebGPU, and TSL": an SDF generates a rounded-rectangle height map; multiple refraction taps with slightly different indices of refraction create dispersion — [Codrops, Sep 2026](https://tympanus.net/codrops/2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/)

**Depth-map parallax from a single photo**
- Technique: offset the sampled texture coordinate by the depth value relative to a focus plane in one fragment shader; any monocular depth model works, the author uses Depth Anything V2; WebGL 1 pitfalls include non-power-of-two textures rendering black without mipmaps and clamp wrapping, and a flipped depth map making the effect look inside-out — [DEV Community](https://dev.to/sss_ec8db2b6aa43a4e969595/3d-parallax-from-one-photo-and-a-depth-map-in-one-webgl-fragment-shader-n19)
- Vertex-shader variant: photo as texture on a subdivided plane, vertex shader reads depth to move points along the camera axis; inherent limit is that a single photo has no information behind near objects, so large camera moves stretch hidden areas — [Depth Studio](https://hammyasf.github.io/depth-studio.html)
- img-auto-parallax is a drop-in web component using WebGPU with WebGL fallback that accepts a precomputed grayscale depth map (brighter = closer) — [img-auto-parallax.vercel.app](https://img-auto-parallax.vercel.app/)
- Original Depthy (panrafal) was built for Google Camera Lens Blur depth data, not arbitrary photos — [GitHub panrafal/depthy](https://github.com/panrafal/depthy)

**Film grain / noise**
- See Key Question 3 (CSS/SVG section) for the feTurbulence grain cost findings; no WebGL-specific grain article from Maxime Heckel exists (search found none) — [Maxime Heckel blog](https://blog.maximeheckel.com/)

**Painterly / stylised**
- Maxime Heckel, "On Crafting Painterly Shaders" (Oct 2024) uses quantization to reduce color count — [Maxime Heckel blog](https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders/)

### Inferences
- Verdict per technique for a restrained dark personal photo feed (my judgment, derived from the cited descriptions):
  - Hover UV distortion / bulge / pixel distortion on thumbnails: **cheapens**. It is the 2019 to 2023 Awwwards default and the forum threads show it is now a copy-paste effect. Reject unless it is the single signature detail and extremely subtle (sub-5px displacement).
  - Pointer ripple / liquid blend between two images (Codrops 2025): **cheapens** on a feed; acceptable only as a one-off hero transition.
  - Pixelated loading reveal (Felicity Ingram pattern): **fits**. It is a photographer's own site detail, canvas-only (no WebGL runtime), reads as "image developing", and doubles as a progressive-loading affordance. Strongest candidate.
  - Dither / halftone as a permanent treatment: **cheapens a photo feed** because it destroys the photographs; acceptable as a transient reveal state (dithered placeholder that resolves to the full image), which is in the same family as the pixelated reveal.
  - ASCII: **cheapens**. Showreel territory.
  - Chromatic aberration + vignette: **fits only as a static, barely visible lens treatment** (edge-weighted, per McNair). Animated RGB split on hover reads as glitch.
  - Liquid Glass refraction: **cheapens** on a photo feed (it is a UI chrome effect, and the WebGL versions cannot refract live DOM).
  - Depth-map parallax from a single photo: **borderline**. Works only with per-photo precomputed depth maps (Depth Anything V2 offline) and tiny pointer/gyro amplitude; large moves expose stretched occlusions. Could be the one idiosyncratic detail on a single featured image, never across a grid.
  - Painterly / CRT / retro: **cheapens** for photography.
- Cost ordering (inferred from the stack descriptions): canvas 2D pixelation < CSS filter chain < static post-process shader (one full-screen pass) < per-image Three.js/OGL plane with shader (one WebGL context, many planes) < depth-parallax with subdivided mesh < feTurbulence displacement recomputed per frame.

### Gaps
- No performance numbers (frame times, GPU budgets) were published for any of the Codrops 2025/2026 shader articles or for Heckel's dithering guide; a third-party summary explicitly notes the absence. Benchmarks would have to be measured locally.
- Could not fetch the Codrops GSAP shader article body; the ripple/reveal/blur details come from the search summary and may be incomplete (e.g. whether it uses three.js, OGL or raw WebGL was not confirmed).
- No source identifies which specific personal photo sites in 2025 to 2026 ship these effects; the Awwwards photographer SOTD search surfaced only 2021 to 2024 entries (see KQ4).

## Key Question 2: What are design engineers doing with WebGPU on personal sites in 2026, and is it production-ready for a photo page?

### Takeaway
By late 2025 three.js made WebGPURenderer the recommended renderer with automatic WebGL 2 fallback, and TSL lets one material compile to WGSL or GLSL; the 2026 personal-site use is mostly liquid-glass grids, particles and post-processing written in TSL. It is shippable, but for a photo page the realistic win is "future-proof code path", not a visible capability a photo feed needs.

### Cited Findings
- Three.js ships WebGPURenderer as the recommended renderer since r171 (September 2025); unsupported browsers fall back to a WebGL 2 backend automatically — [threejsresources.com WebGPU guide](https://threejsresources.com/webgpu/three-js); [zko.world quick take](https://zko.world/blog/webgpu-threejs-production-ready-quick-take)
- TSL (Three Shading Language) is node-based; the same material compiles to WGSL on the WebGPU path and GLSL on the fallback — [threejsresources.com](https://threejsresources.com/webgpu/three-js)
- A 2026 changelog lists r187 (Oct 30 2026) as latest and reports WebGPU on by default in Chrome, Edge, Safari 26 and Firefox, with Linux and Firefox on Android still partial — [utsubo.com, three.js 2026 changes](https://www.utsubo.com/blog/threejs-2026-what-changed)
- Migration caveat: custom GLSL ShaderMaterial code must be ported to TSL, and third-party post-processing libraries may need updates — [threejsresources.com](https://threejsresources.com/webgpu/three-js); [buildmvpfast migration guide](https://www.buildmvpfast.com/blog/threejs-webgl-to-webgpu-renderer-migration-2026)
- Dissent: an ICS Media article (~9 months before search) still called the renderer a work in progress needing validation before production — [ICS Media](https://ics.media/en/entry/250501/)
- A June 2026 engine roundup rates Babylon.js as having the most mature WebGPU support — [abratabia.com](https://www.abratabia.com/webgpu/webgpu-engines.php)
- A practitioner post titled "WebGPU vs WebGL in 2026: What I Ship and Why" exists (content not fetched) — [dubralex.com](https://dubralex.com/blog/webgpu-vs-webgl-2026)
- Maxime Heckel published "Field Guide to TSL and WebGPU" (Oct 14 2025): shader development, compute shaders, particle systems and post-processing in TSL; TSL abstracts raw WGSL away and targets both WebGL and WebGPU; a migration guide calls it "the closest thing to a map for TSL" — [Maxime Heckel, Field Guide](https://blog.maximeheckel.com/posts/field-guide-to-tsl-and-webgpu/); [buildmvpfast](https://www.buildmvpfast.com/blog/threejs-webgl-to-webgpu-renderer-migration-2026)
- Heckel's "Shading Motion" post describes how he organises WebGPU code inside React Three Fiber — [Maxime Heckel, Shading Motion](https://blog.maximeheckel.com/posts/shading-motion/)
- The flagship 2026 WebGPU showcase on Codrops is the Infinite Liquid Glass Grid (SDF height map, multi-tap dispersion) — [Codrops, Sep 2026](https://tympanus.net/codrops/2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/)
- img-auto-parallax (depth parallax web component) is already shipping WebGPU-first with WebGL fallback — [img-auto-parallax.vercel.app](https://img-auto-parallax.vercel.app/)

### Inferences
- For a photo feed, WebGPU buys nothing visible: none of the "fits" effects in KQ1 need compute shaders. If any shader is used, writing it in TSL via WebGPURenderer is the sensible 2026 default purely for forward compatibility, with the WebGL 2 fallback covering stragglers.
- Production readiness for a photo page: yes for desktop Chrome/Edge/Safari 26/Firefox; the partial Linux/Firefox-Android status means the fallback path must be tested, not assumed.
- Verdict: do not adopt WebGPU as a feature. Adopt it only if a shader is adopted at all, and then as the renderer choice.

### Gaps
- No source quantified WebGPU bundle cost (three.js WebGPU build size vs WebGL build) or startup latency, which matters more for a photo feed than GPU throughput.
- Did not find a named design engineer's personal site that is WebGPU-only in 2026; the examples are tutorials and components, not deployed personal portfolios.

## Key Question 3: Which effects work with plain CSS/SVG today without a WebGL runtime?

### Takeaway
Progressive blur (stacked backdrop-filter + mask-image bands), cursor spotlight (mask-image radial gradient on CSS custom properties), grain (tiled pre-rendered noise or a one-shot feTurbulence) and mask-based reveals are all production-grade CSS today. Live SVG feTurbulence/feDisplacementMap "liquid glass" refraction works only in Chromium via backdrop-filter and is the most expensive CSS-side effect.

### Cited Findings

**Progressive blur**
- CSS has no single progressive-blur property because backdrop-filter applies one radius to the whole element; the workaround stacks several backdrop-filter: blur() layers, each confined by a mask-image gradient, with blur values typically doubling per layer and each mask starting a little further along the edge — [ui-layouts.com](https://www.ui-layouts.com/blog/progressive-blur-css); [EXORD blur gradients](https://exord.de/en/blog/blur-gradients-mit-css)
- Single-layer version: one backdrop-filter blur plus a mask-image gradient on the same element; weaker where the mask is transparent but can end in a visible line, which is why 3-layer stacks (e.g. 2px, 6px, 16px) are preferred — [detail.design progressive blur edge](https://detail.design/detail/progressive-blur-edge); [layerwise glossary](https://layerwise.app/vibe-coding-glossary/progressive-blur)
- Josh Comeau's frosted-glass article extends the backdrop element beyond its visible box and crops with a mask so nearby colours bleed into the blur; caveat: the oversized backdrop blocks clicks on elements below; mask-image does not respect border-radius, so rounded panels may need an SVG mask — [Josh W. Comeau](https://www.joshwcomeau.com/css/backdrop-filter/)
- backdrop-filter is Baseline 2024 per MDN; community estimates put support near 97% (backdrop-filter) and 96% (mask-image); Safari needs -webkit- prefixes — [MDN backdrop-filter](https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/backdrop-filter); [ui-layouts.com](https://www.ui-layouts.com/blog/progressive-blur-css)
- Pitfall: a single semi-transparent very blurry layer yields a "foggy window" look — [EXORD](https://exord.de/en/blog/blur-gradients-mit-css)

**SVG feTurbulence + feDisplacementMap (liquid glass refraction)**
- feTurbulence produces RGB noise; feDisplacementMap uses it to offset backdrop pixels so the backdrop bends near glass edges; the bending requires an SVG filter referenced from backdrop-filter, which is Chromium-only, so CSS uses @supports to enable it there and falls back to plain blur elsewhere — [DEV, vitalbadjo](https://dev.to/vitalbadjo/liquid-glass-css-the-apple-liquid-glass-effect-with-css-only-plus-svg-refraction-1hkd); [Medium, ekino France](https://medium.com/ekino-france/liquid-glass-in-css-and-svg-839985fcb88d)
- Limits: works only on fixed-size rounded rectangles and circles; recommended displacement scale 10 to 30; feTurbulence with numOctaves="2" recomputed every frame on a large element is noticeably heavier than any CSS filter — [FreeFrontend liquid glass roundup](https://freefrontend.com/css-liquid-glass/); [codefronts SVG displacement demo](https://codefronts.com/design-styles/css-glassmorphism/svg-displacement-liquid-glass/)
- Most of the Liquid Glass look (tint, blur, saturation, rim highlight) is plain CSS; the SVG filter only adds refraction — [purecss.com](https://purecss.com/liquid-glass/)

**Film grain / noise**
- Live feTurbulence can be GPU-intensive, especially on mobile; common advice is a pre-rendered PNG noise tile with background-repeat, which costs about the same as a small background image; a grain overlay on a hero has minimal impact but a full-viewport overlay on a page with heavy animation can jank — [ultimatedesigntools CSS noise guide](https://ultimatedesigntools.com/blog/css-noise-textures-guide/); [empire-ui grain texture](https://empire-ui.com/blog/grain-texture-css)
- Caching one stitched tile vs re-seeding feTurbulence every frame measured 15.7s vs 27.8s for 120 frames at 960x540 (video render benchmark, not live browser); grain inflated encoded output from 206 kB to 15.1 MB because noise is incompressible — [RemotionUI animated noise grain](https://remotionui.com/docs/components/animated-noise-grain)
- Look settings: use fractalNoise for film-like grain, baseFrequency around 0.6 to 0.9, desaturate (feTurbulence noises every channel), keep opacity 0.1 to 0.3 — [we.inc noise generator](https://we.inc/tools/noise-texture-generator); [instantgradient grainy gradients](https://instantgradient.com/blog/grainy-gradients)
- No independent 2025 browser frame-rate benchmark for live feTurbulence was found — [search across the above sources]

**Cursor spotlight / mask reveals**
- Spotlight reveal: stack two matching layers, radial mask-image on the top one, center from CSS custom properties updated on mousemove — [DEV, leoniebuilds](https://dev.to/leoniebuilds/build-a-spotlight-image-reveal-with-css-masks-40l7); [webdevpuneet cursor spotlight](https://webdevpuneet.com/ui-snippets/cursor-spotlight-reveal/)
- No-JS variant animates the mask radius via a registered @property — [codefronts](https://codefronts.com/motion/css-text-animations/css-kinetic-typography-animation/)
- Photo-specific variant: photo with mix-blend-mode: luminosity under a coloured beam set to screen blending, closest CSS-only approximation to a light leak — [codefronts cursor spotlight follow](https://codefronts.com/motion/css-background-animations/cursor-spotlight-follow-effect/)
- Include both mask-image and -webkit-mask-image for Safari — [codefronts mask spotlight](https://codefronts.com/motion/css-text-hover-effects/mask-spotlight-text-reveal/)
- Frontend Masters has a CSS spotlight effect write-up — [frontendmasters.com](https://frontendmasters.com/blog/css-spotlight-effect/)

**Pixelation without WebGL**
- The Felicity Ingram pixelated loading reveal is canvas 2D: disable image smoothing and upscale a small copy in steps — [Codrops 2023](https://tympanus.net/codrops/2023/05/24/on-scroll-pixelated-image-loading-effect/)

**Materialise fade (blur-to-sharp)**
- Jakub Krehel's fade-in recipe: opacity 0 to 1, translateY 8px to 0, blur 4px to 0, described as "materializing"; he also argues for layered shadows over borders on image-heavy backgrounds because shadows adapt via transparency (third-party reference file of his approach) — [GitHub rbaumier/skills jakub-krehel.md](https://github.com/rbaumier/skills/blob/main/ui-animations/references/jakub-krehel.md)

### Inferences
- For the target feed, the CSS/SVG-only set that fits: (1) a progressive blur under a sticky header or at the feed's bottom edge (3-layer stack, masks, GPU-composited); (2) a static tiled grain PNG at 0.1 to 0.2 opacity confined to image containers, never a full-viewport animated layer; (3) blur-to-sharp "materialise" entrance for images (filter: blur(4px) to 0 with opacity), cheap because it is a single compositor filter; (4) optional cursor spotlight on one hero, not on the grid.
- Reject on CSS side: feDisplacementMap liquid glass (Chromium-only, per-frame turbulence cost, UI-chrome aesthetic), animated feTurbulence grain (cost and incompressibility if any video export is involved).
- Tailwind compatibility: all of the above are arbitrary-value utilities or a few lines of custom CSS; none needs a runtime, which keeps the Next.js bundle unchanged.

### Gaps
- No measured frame-rate data for stacked backdrop-filter layers on mobile Safari; the sources only say it is widely supported and warn about "foggy window" aesthetics.
- Could not confirm the exact text of Josh Comeau's article (fetch blocked); details come from the search summary.

## Key Question 4: What photo-specific delights exist (contact-sheet/film-strip overlays, light-leak transitions, develop/reveal animations, depth-of-field hover, cursor spotlight, sound on interaction)?

### Takeaway
The best-documented photo-specific delights are the pixelated "developing" reveal (Felicity Ingram via Codrops), cursor-spotlight masks, and Rauno Freiberg's OS-metaphor site with quiet interface sounds and a full-screen photo grid sized "just right". Contact-sheet/film-strip overlays, true light-leak transitions and depth-of-field hover have no 2025 to 2026 tutorial or named-site source in the results, so they remain design ideas rather than documented patterns.

### Cited Findings
- Rauno Freiberg's rauno.me is built around an operating-system concept with a familiar dock and "nice little interface sounds as you navigate"; its photography page is a full-screen grid with images sized just right to appreciate; the Craft section (rauno.me/craft) collects his experiments; his essay "Invisible Details of Interaction Design" lives at rauno.me/craft/interaction-design (sound and photo details come from a single third-party review) — [killerportfolio review](https://www.killerportfolio.com/by/rauno-freiberg); [rauno.me](https://rauno.me/); [Sebastian Greger bookmark](https://sebastiangreger.net/2023/07/bookmark-invisible-details-of-interaction-design)
- Rauno is an interaction designer working with Vercel and runs Devouring Details, a 23-chapter course with 23 downloadable React components — [ui.land interview](https://ui.land/interviews/rauno-freiberg); [killerportfolio](https://www.killerportfolio.com/by/rauno-freiberg)
- Sound and haptics guidance attributed to Emil Kowalski (via a community "apple-design" skill under his handle, not confirmed as his own publication): visual, sound and haptic must fire on the same frame; reserve them for meaningful moments (success, error, commit, snap) — [ui-skills.com apple-design](https://www.ui-skills.com/skills/emilkowalski/apple-design)
- Pixelated loading reveal recreated from Felicity Ingram's photography site (canvas, on scroll) — [Codrops 2023](https://tympanus.net/codrops/2023/05/24/on-scroll-pixelated-image-loading-effect/); [GitHub](https://github.com/codrops/ImagePixelLoading)
- Codrops "On-Scroll Revealing WebGL Images" (Feb 2024) is a set of reveal explorations including pixelation via UV rounding — [Codrops 2024](https://tympanus.net/codrops/2024/02/07/on-scroll-revealing-webgl-image-explorations/)
- Older reveal families still referenced: Slice Revealer (animated slices cover/uncover an image) and "Transition Effect with CSS Masks" — [Codrops Slice Revealer](https://tympanus.net/codrops/2018/02/06/slice-revealer/); [Codrops CSS masks transition](https://tympanus.net/codrops/2016/09/29/transition-effect-with-css-masks/)
- Cursor spotlight and the luminosity/screen-blend "beam" approximation of a light leak (see KQ3 citations) — [codefronts cursor spotlight follow](https://codefronts.com/motion/css-background-animations/cursor-spotlight-follow-effect/); [DEV leoniebuilds](https://dev.to/leoniebuilds/build-a-spotlight-image-reveal-with-css-masks-40l7)
- Depth parallax on a featured photo (precomputed depth map) is the closest documented analogue to "depth-of-field hover" — [DEV depth parallax](https://dev.to/sss_ec8db2b6aa43a4e969595/3d-parallax-from-one-photo-and-a-depth-map-in-one-webgl-fragment-shader-n19); [img-auto-parallax](https://img-auto-parallax.vercel.app/)
- Awwwards photographer SOTDs with WebGL/GLSL tags found: Paul & Henriette (Paris duo, May 2021, tagged WebGL and GLSL), Daria Izbash (Dec 2021, WebGL collection), Tanya Timal (Nov 2023), O'shane Howard (Jun 2024, no WebGL tag); none from 2025 to 2026 surfaced — [Awwwards Paul & Henriette](https://www.awwwards.com/sites/paul-henriette); [Awwwards Daria Izbash](https://www.awwwards.com/sites/daria-izbash); [Awwwards O'shane Howard](https://www.awwwards.com/sites/oshane-howard); [Awwwards Tanya Timal](https://www.awwwards.com/sites/tanya-timal-photographer-1)
- Awwwards maintains a "Portfolio Shaders" inspiration collection, confirming shaders are an established portfolio trope — [Awwwards Portfolio Shaders](https://www.awwwards.com/inspiration/portfolio-shaders-submission-6352bf8e38aa8090887560)

### Inferences
- "Develop" reveal: the pixelated or dither-to-sharp loading reveal is the one effect that is both photo-native (it mimics an image resolving) and functional (progressive loading). On a dark feed it should run once per image on first viewport entry, never on hover, and finish within ~400 ms.
- Sound: Rauno's and Kowalski's guidance converge on sound only for rare, committed moments. For a photo feed that means at most a single soft tick on opening a photo to full view, not on hover or scroll; synced to the frame the transition starts.
- Cursor spotlight on a dark page is the cheapest "idiosyncratic detail" with photographic logic (a torch across a contact sheet); restrict to one surface (e.g. the hero or an about panel), not the grid.
- Film-strip/contact-sheet overlays and light-leak transitions: undocumented in current craft sources, which is a point in their favour for originality but means they must be designed from scratch; a light leak is implementable as a gradient layer with screen blending swept by an animated mask.

### Gaps
- No 2025 to 2026 Awwwards Site of the Day for a photographer using shaders surfaced; the SOTD archive would have to be browsed directly.
- No tutorial or named site for contact-sheet or film-strip overlays, true light-leak transitions or depth-of-field (focus-shift) hover was found.
- Rauno's sound and photo-grid details rest on one third-party review; the live site could not be fetched.
- Nothing was found for Julian Garnier (beyond anime.js authorship and a hover reverse() CodePen) or for "Nicolas Loche" in an image-effects context; the latter name returned no relevant results at all — [juliangarnier CodePen](https://codepen.io/juliangarnier/pen/NjXONp)
- jhey.dev and emilkowal.ski primary pages were not reachable; Kowalski material is secondhand.

## Key Question 5: What do craft-minded critics say about overuse (shader fatigue, Awwwards sameness), and what restraint rules do the best examples follow?

### Takeaway
No critic uses the phrase "shader fatigue", but the restraint doctrine is consistent across design-engineer sources: ask whether it should animate at all, scale motion inversely with frequency of use, keep UI motion under ~300 ms, use shaders only when they materially support the art direction, and give a portfolio one section with real personality rather than uniform polish.

### Cited Findings
- Emil Kowalski's approach (as summarised in community skill files): the key question for any interaction is "Should this animate at all?"; motion scales with how often a user triggers an action (rare actions can be delightful, frequent ones get none or instant transitions, keyboard-initiated actions should never animate); UI animations should generally stay under 300 ms, 150 to 300 ms range, never above 400 ms — [leadgenjay/claude-skills emil-kowalski.md](https://github.com/leadgenjay/claude-skills/blob/main/skills/design-motion-principles/references/emil-kowalski.md); [kylezantos design-motion-principles](https://github.com/kylezantos/design-motion-principles/blob/main/skills/design-motion-principles/references/emil-kowalski.md); [animations.dev](https://animations.dev/)
- An "Awwwards-quality sites" skill document advises using Three.js and custom WebGL shaders only when spatial depth, texture transition, displacement or pointer response materially supports the art direction, and never adding a shader as ornamental background noise; it also observes that generic AI-generated sites look templated and ship broken motion or accessibility — [MengTo/Skills build-awwwards-quality-sites](https://github.com/MengTo/Skills/blob/main/agent-skills/web-design/build-awwwards-quality-sites/SKILL.md)
- A WebGL agency blog argues visual sameness is "a brand crisis hiding in plain sight" (1.1 billion sites, 50 ms first impression) and credits Awwwards and the FWA with elevating scroll-driven 3D to benchmark status, i.e. award culture drives the convergence — [blanche.agency](https://blanche.agency/en/blog/webgl-scroll-storytelling-redefining-brand-websites)
- "Why Every Design Portfolio Looks the Same Now": when everyone has the same generative tools the baseline rises and the ceiling flattens; a portfolio with one section that has real personality and four that are "fine" is more memorable than one where everything blends — [thecrit.co](https://thecrit.co/resources/why-every-portfolio-looks-the-same)
- Maxime Heckel frames post-processing as a creative medium with intent (pixelation, retro CRT) rather than default decoration — [Maxime Heckel, post-processing as medium](https://blog.maximeheckel.com/posts/post-processing-as-a-creative-medium/)
- Rauno Freiberg's essay deconstructs "invisible details" of interaction design, i.e. the craft lives in small, often implicit details rather than spectacle — [Sebastian Greger on the essay](https://sebastiangreger.net/2023/07/bookmark-invisible-details-of-interaction-design); [rauno on X](https://x.com/raunofreiberg/status/1678438662399221761)
- Jakub Krehel (publisher of Interfaces, a design-engineering magazine) favours subtle materialise fades and layered shadows over borders, consistent with detail-over-spectacle — [interfaces.dev](https://interfaces.dev/); [rbaumier/skills jakub-krehel.md](https://github.com/rbaumier/skills/blob/main/ui-animations/references/jakub-krehel.md)
- Practical anime.js v4 guidance echoes the same restraint: a simple hover or fade belongs in a CSS transition; a JS animation library is worth it only for sequencing or staggering many elements — [atyantik anime.js v4](https://atyantik.com/blog/anime-js-dynamic-websites/)

### Inferences
- Restraint rules distilled for the feed (synthesised from the above):
  1. One signature effect, applied to one surface or one moment. Everything else is CSS transitions.
  2. Effects tied to the photograph's own logic (developing, focus, light, a torch) over generic UI physics (bulge, liquid, glass).
  3. Entrance effects run once; hover effects are near-instant or absent on a grid of many images (high-frequency interaction per Kowalski's rule).
  4. Keep any image transition under ~400 ms; GSAP is already in the stack and can tween a shader uniform or a CSS custom property equally well, so prefer the custom property.
  5. Defer any WebGL runtime: canvas 2D or CSS/SVG first; three.js/TSL only if the signature effect genuinely needs it.
- "Awwwards sameness" as a named critique is better documented as "every portfolio looks the same" (AI tools, award-driven scroll-3D) than as a shader-specific complaint; the strongest shader-specific restraint statement comes from a skill document, not a critic.

### Gaps
- No essay or talk by a recognised design engineer explicitly about "shader fatigue" or Awwwards-style homogeneity was found; the sameness critiques are about design portfolios generally and about AI tooling.
- Kowalski's figures (300 ms, frequency rule) are consistent across sources but all are secondhand summaries of his course; his original wording was not verified.

## Summary verdict table (inference, for the report writer)

| Effect | Tech | Relative cost | Verdict for restrained dark photo feed |
|---|---|---|---|
| Pixelated / dither-to-sharp loading reveal (Felicity Ingram pattern) | canvas 2D (or GLSL UV rounding) | low | Fits; strongest candidate for the one idiosyncratic detail |
| Progressive blur at header or feed edge | CSS backdrop-filter stack + mask-image | low to medium | Fits; functional and quiet |
| Blur-to-sharp materialise entrance | CSS filter + opacity | very low | Fits as the default image entrance |
| Static tiled grain (PNG, 0.1 to 0.2 opacity, image containers only) | CSS background | very low | Fits if nearly invisible |
| Cursor spotlight on one surface | CSS mask-image + custom properties | low | Fits on a hero or about panel; not on the grid |
| Edge-weighted chromatic aberration + vignette, static | GLSL post-process (or skip) | medium | Borderline; only if imperceptible and static |
| Depth-map parallax on one featured photo | WebGL/WebGPU + precomputed depth | medium to high | Borderline; one image, tiny amplitude |
| Hover UV distortion / bulge / pixel distortion on thumbnails | three.js / OGL / Curtains + GLSL | medium to high | Cheapens; 2019 to 2023 default |
| Pointer ripple / liquid blend (Codrops 2025) | GLSL + GSAP uniforms | medium to high | Cheapens on a feed |
| Liquid Glass refraction | SVG feDisplacementMap (Chromium) or WebGL/TSL | high | Cheapens; UI-chrome effect |
| ASCII / halftone / painterly as permanent treatment | GLSL / TSL | medium to high | Cheapens; destroys photographs |
| Animated feTurbulence grain, full viewport | SVG filter | high | Cheapens and janks |
| Interface sound | Web Audio | negligible | Fits only as one soft cue on a committed action |
