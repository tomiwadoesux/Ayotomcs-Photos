# Technical Architecture of Well-Engineered Personal Photo Sites

Context for evaluation throughout: the subject site is Next.js 16 + Tailwind, JPEGs in `public/photos/`, a manifest JSON in the repo, EXIF read with `exifreader` at render time, deployed on Vercel.

## What open-source personal photo site/gallery projects are respected and actively maintained? What stack and features does each have?

### Takeaway
The clear reference project for the subject's exact niche is sambecker/exif-photo-blog (the official Vercel "Photo Blog" template): Next.js App Router + Postgres-as-CMS + blob storage, with EXIF extraction on upload, server-generated blur placeholders, auto OG images, and RSS/JSON feeds. Static-generator alternatives (Thumbsup, simple-photo-gallery, GoGallery) and newer Next.js projects (ECarry/photography-website) show the other end of the spectrum: filesystem-driven, build-time pipelines.

### Cited Findings
- **sambecker/exif-photo-blog** is the official Vercel photo-blog template: "EXIF-based photo blog with built-in admin panel, Vercel Postgres as CMS, and Vercel Blob for image storage" — [Vercel template](https://vercel.com/templates/next.js/photo-blog); [GitHub repo](https://github.com/sambecker/exif-photo-blog)
- Its stack per the README: Next.js App Router with `next/image`, pnpm, `sharp` for image manipulation, Vercel Postgres (Neon preferred; Supabase works by swapping `POSTGRES_URL`), blob storage via Vercel Blob / Cloudflare R2 / AWS S3 / MinIO (one adapter active at a time), Upstash Redis for rate limiting — [README](https://github.com/sambecker/exif-photo-blog) (fetched via raw.githubusercontent.com)
- exif-photo-blog features: EXIF extracted on upload (including Fujifilm film simulations/recipes and OM SYSTEM/Olympus recipes), built-in auth, tags, infinite scroll, light/dark mode, CMD-K photo search, optional AI titles/captions/tags via Vercel AI Gateway or OpenAI-compatible endpoint, optional Google Places/Geocoding location lookup — [README](https://github.com/sambecker/exif-photo-blog)
- exif-photo-blog generates blur placeholders **server-side and stores them** (in Postgres); `NEXT_PUBLIC_DISABLE_BLUR = 1` turns this off "which may reduce Postgres usage" — [README](https://github.com/sambecker/exif-photo-blog)
- exif-photo-blog OG images are generated automatically and can be statically pre-rendered, "which helps link unfurling in services that need fast responses"; RSS/JSON feeds are enabled with `NEXT_PUBLIC_SITE_FEEDS = 1`, served at `/rss.xml` and `/feed.json` — [README](https://github.com/sambecker/exif-photo-blog)
- exif-photo-blog setup requires deploying to Vercel with Postgres plus a **public** blob store, env vars (`NEXT_PUBLIC_DOMAIN`, `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`), then uploading photos at `/admin`; local dev requires an external storage provider and `vercel dev` — [README](https://github.com/sambecker/exif-photo-blog). Repo last push April 2025 per [ecosyste.ms listing](https://awesome.ecosyste.ms/projects/github.com%2Fsambecker%2Fexif-photo-blog) (listing may be stale; repo is widely forked, e.g. [JaviSoto fork](https://github.com/JaviSoto/exif-photo-blog))
- `NEXT_PUBLIC_HIDE_EXIF_DATA = 1` hides EXIF data in photo details and OG images — [builtatlightspeed listing](https://www.builtatlightspeed.com/theme/sambecker-exif-photo-blog)
- **ECarry/photography-website**: "A modern photography portfolio website built with Next.js 16 featuring interactive maps, photo management and a comprehensive dashboard"; uses S3-compatible storage, PostgreSQL, Mapbox GL JS, Better Auth, with EXIF extraction — [GitHub](https://github.com/ECarry/photography-website)
- **Thumbsup**: CLI static gallery generator (`thumbsup --input ./photos --output ./gallery`), turns folders of photos/videos into mobile-friendly galleries, nested folders become albums, pairs well with S3 static hosting; MIT, ~745 stars, last push 2024-04-25 — [jamstack.org listing](https://jamstack.org/generators/thumbsup); [npm](https://npmjs.com/package/thumbsup); walkthrough at [tonisagrista.com](https://tonisagrista.com/blog/2021/static-photo-gallery/)
- Other static generators: **simple-gal** (Rust, fine-art portfolios, plain HTML/CSS) — [docs.rs](https://docs.rs/crate/simple-gal/0.14.0); **simple-photo-gallery** (Python, pip-installable) — [GitHub](https://github.com/haltakov/simple-photo-gallery); **GoGallery** ("like Hugo but for large photo galleries") — [GitHub](https://github.com/robrotheram/gogallery); **fgallery** is discontinued — [AlternativeTo](https://alternativeto.net/software/fgallery/about)
- **jpvalery/portfolio**: photo portfolio with Next.js + Tailwind + Contentful (CMS-driven variant) — [GitHub](https://github.com/jpvalery/portfolio)
- **daniel-rajakumar/photography-website**: Next.js gallery with per-shot camera details and PWA install support — [GitHub](https://github.com/daniel-rajakumar/photography-website)
- **nemanjan00/photography**: open-source photography site that reads each photo's EXIF in a build step, resizes into responsive AVIF/WebP, strips private metadata, and pre-renders static HTML; uses sharp's bundled libvips so no system dependencies — [GitHub](https://github.com/nemanjan00/photography) (details via [search summary](https://www.hirenodejs.com/blog/nodejs-sharp-image-processing-2026); verify specifics in the repo)
- One file-based Next.js gallery project keeps photos in folders and metadata in JSON, reads camera model and orientation from EXIF, uses sharp + exiftool, deploys on Vercel; another static gallery's build intentionally **fails if EXIF includes an unknown field such as GPS** (privacy guard); another's optimize script "auto-rotates, strips EXIF/GPS, resizes to max 2400px, mozjpeg-compresses" — surfaced in [GitHub search results](https://github.com/miaikoo/photography-gallery), [matfin/cinematt-nextjs](https://github.com/matfin/cinematt-nextjs), [caffreit/personal-site](https://github.com/caffreit/personal-site) (search snippets did not attribute each behavior to a specific repo with certainty)
- **PhotoPrism-style self-hosted apps were out of scope of results found**; no findings gathered on PhotoPrism itself (it is a self-hosted photo manager, not a publishing pipeline).

### Inferences
- exif-photo-blog is the single most instructive reference for the subject site: same framework family and host, but it deliberately moved photos OUT of the repo (blob storage) and metadata OUT of files (Postgres), extracting EXIF **once at upload** and persisting it — the opposite of the subject's render-time `exifreader` approach. The lesson is "extract once, store, serve" rather than re-parse per request.
- The subject site's files-in-repo + manifest-JSON design is closer to the static-generator school (Thumbsup, nemanjan00/photography) than to exif-photo-blog; the best hybrid is keeping that simplicity but moving EXIF/blur work to build time.

### Gaps
- Could not read exif-photo-blog's source to confirm which EXIF library it uses internally (README doesn't name it; GitHub code search unavailable in this environment).
- Star counts / maintenance status for most Next.js projects could not be verified beyond search snippets.

## How do people handle photos-in-git-repo pipelines: build-time EXIF extraction, blur placeholders, responsive sizes, AVIF/WebP?

### Takeaway
The dominant pattern is a build-time (or pre-commit) script using sharp: extract EXIF once, generate a tiny base64/blurhash/thumbhash placeholder, optionally emit resized AVIF/WebP renditions, and write everything into a data file/manifest consumed at render. Next.js only auto-generates blur placeholders for statically imported images, so dynamic photo lists need this manual step. plaiceholder is now considered unreliable; raw sharp or ThumbHash are the current recommendations.

### Cited Findings
- Next.js generates blur placeholders at build time **only for statically imported images**; "Next.js, during build time, cannot anticipate which images we will render... the responsibility of generating a blurred version is addressed to us" for dynamic/remote images, which need an explicit `blurDataURL` — [dev.to (codegino)](https://dev.to/codegino/dynamic-image-placeholder-in-nextjs-5052)
- plaiceholder "is no longer maintained and has caused build problems in the Vercel environment"; a Vercel community thread pins builds failing to "the combination of @plaiceholder/next and sharp 0.33.x" — [nikolovlazar via dev.to](https://dev.to/nikolovlazar/generating-blurdataurl-for-remote-images-in-nextjs-51mg); [Vercel community thread](https://community.vercel.com/t/project-build-fails-with-any-version-of-sharp-after-0-32-6-0-33-x/701/8)
- The raw-sharp placeholder recipe is a one-liner: resize to tiny width and base64-encode, e.g. `await sharp(originalBuffer).resize(20).toBuffer()` then emit a `data:` URI — [dev.to blur guide](https://dev.to/dpnunez/nextjs-image-loading-with-blur-effect-a-step-by-step-guide-4f64); sharp is "used under the hood" by plaiceholder too — [dev.to (arrofirezasatria)](https://dev.to/arrofirezasatria/creating-blur-placeholder-images-using-next-js-and-plaiceholder-5ckh)
- **ThumbHash vs BlurHash**: ThumbHash "encodes more detail in the same space, gives more accurate colors, and supports images with alpha" and also encodes aspect ratio; hashes are ~25–28 bytes; parameters are auto-configured (not tunable, unlike BlurHash) — [DatoCMS write-up](https://datocms.com/blog/introducing-thumbhash-the-compact-placeholder-with-alpha-support); [evanw/thumbhash](https://github.com/evanw/thumbhash); BlurHash "performs quite well for photos without any hard edges, but can produce some unintended artifacts" — [Mux comparison](https://www.mux.com/blog/blurry-image-placeholders-on-the-web)
- Ecosystem drift toward ThumbHash: the Kirby BlurHash plugin was abandoned with its author recommending the ThumbHash package instead — [packagist kirby-blurhash](https://packagist.org/packages/tobimori/kirby-blurhash)
- Build-step example (Eleventy): Hidde Vries calculates BlurHash in a build step and stores it in an `11tydata.json` data file alongside extracted EXIF, with the placeholder progressively enhanced over a no-JS fallback color — [hidde.blog](https://hidde.blog/photo-blogging-with-sanity-and-eleventy/)
- Build-time responsive pipeline example: resize to multiple breakpoints, convert to WebP/AVIF, strip metadata before deploy; sharp's `.rotate()` with no args auto-orients from the EXIF Orientation tag (important for phone photos) — [sharp production guide](https://www.hirenodejs.com/blog/nodejs-sharp-image-processing-2026); [nemanjan00/photography](https://github.com/nemanjan00/photography)
- Metadata stripping is a deliberate privacy step: sources conflict on whether sharp strips EXIF by default for JPEG→JPEG output (one guide says stripping is default on convert, another says it is not automatic and must be set explicitly) — [boottify sharp guide](https://www.boottify.com/blog/sharp-webp-image-optimization-nextjs) vs [helpmetest guide](https://helpmetest.com/blog/image-processing-testing/); the latter recommends verifying GPS coordinates are actually gone from output. **Verify against sharp docs for your version.**
- astro-gallery (Astro plugin) handles "EXIF reading at build time and structured data" from a folder of photos in `src/`, with justified-rows/grid/slideshow layouts and blur-up skeletons — [GitHub](https://github.com/SlashGordon/astro-gallery); [author's post](https://dev.to/cdieck88/astro-gallery-four-image-gallery-components-for-astro-4kik)
- **EXIF library choice**: exifr self-describes as "the fastest EXIF lib: ±1ms per file" (self-claim), ships modular builds (full/lite/mini/core), can parse only specified tags, reads only the beginning portion of the file, MIT license — [MikeKovarik/exifr](https://github.com/MikeKovarik/exifr). ExifReader supports "JPEG, TIFF, PNG, HEIC, WebP, and GIF files with Exif, IPTC, XMP, ICC, and MPF metadata", maintained since 2012, TypeScript definitions, MPL-2.0 license — [exifreader npm](https://npmjs.com/package/exifreader). No independent head-to-head benchmark found.

### Inferences
- For the subject site, the mainstream engineering move is: a Node script (run manually or as an npm `prebuild` step) that walks `public/photos/`, runs exifreader/exifr + sharp once per new file, and writes EXIF fields plus a ThumbHash or base64 blurDataURL into the existing manifest JSON. Render-time exifreader parsing then disappears entirely; the manifest becomes the single source of truth.
- exifreader is a fine choice (broad format coverage incl. HEIC); exifr would only matter if parsing hundreds of files per build and speed became an issue. Since EXIF should be extracted once at build time anyway, library speed is nearly irrelevant.
- ThumbHash stored as a short base64 string in the manifest is the most compact placeholder scheme; a 20px-wide sharp base64 JPEG is the simplest (no client decode lib needed, works directly as `blurDataURL` on `next/image`).

### Gaps
- No authoritative source found on whether sharp strips EXIF by default for JPEG-to-JPEG; sources conflict (noted above).
- No published benchmark of exifreader render-time parsing cost in a Next.js server component (the subject's current approach); its cost on Vercel (file reads + parse per request/ISR regeneration) is undocumented.

## Trade-offs of originals in repo vs object storage — concretely for Next.js on Vercel with photos in public/

### Takeaway
Photos in `public/` is viable for a modest personal site but has hard ceilings: Vercel's documented static/source upload limit is 100 MB on Hobby and 1 GB on Pro, Git LFS adds deploy fragility, and next/image optimization is billed per transformation with AVIF+WebP doubling counts. The reference project (exif-photo-blog) chose blob storage + DB precisely to escape these ceilings; sites that stay file-based keep originals small (e.g. pre-resized to ~2400px, mozjpeg-compressed) before commit.

### Cited Findings
- Vercel limits: Static File uploads 100 MB (Hobby) / 1 GB (Pro); CLI source-file upload has the same 100 MB / 1 GB split and "if the size of the source files exceeds this limit, the deployment will fail" — [Vercel limits docs](https://vercel.com/docs/limits/overview). An older docs page caps CLI deployments at 15,000 files, but a changelog titled "CLI deployment limits removed" suggests that cap may be gone (unconfirmed) — [Vercel REST API limits](https://vercel.com/docs/rest-api/limits)
- The 250 MB uncompressed cap applies to **function bundles**, not static assets; Vercel's guidance is to serve static assets from `public/` rather than bundle into functions — [Vercel 250MB guide](https://vercel.com/kb/guide/troubleshooting-function-250mb-limit)
- Vercel supports Git LFS ("storing large files using your git client of choice"), but builds can fail at clone when LFS is enabled, and LFS objects only arrive if `git lfs pull`/smudge filters run in the checkout environment, otherwise you deploy pointer files — [Vercel changelog](https://vercel.com/changelog/git-lfs-support); [Vercel community report](https://community.vercel.com/t/build-fails-with-error-cloning/14590); [DeployHQ LFS guide](https://www.deployhq.com/git/managing-git-lfs-and-deployhq)
- GitHub LFS per-file limits: 2 GB (Free/Pro), 4 GB (Team), 5 GB (Enterprise); repeated changes to large files bloat the repo and "slow down regular Git operations like clone, fetch, or pull" — [GitHub LFS docs](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage); [GitLab LFS docs](https://docs.gitlab.com/topics/git/lfs)
- Vercel image optimization billing (new model): billed per cache MISS/STALE at $0.05 per 1K transformations, $0.40/1M cache read units, $4.00/1M cache write units; opt-in via project settings; legacy model was $5 per 1K unique source images — [Vercel changelog](https://vercel.com/changelog/faster-transformations-and-reduced-pricing-for-image-optimization); [limits & pricing docs](https://vercel.com/docs/image-optimization/limits-and-pricing); [legacy pricing](https://vercel.com/docs/image-optimization/legacy-pricing)
- "Adding AVIF alongside WebP doubles the transformations and cache entries for every image"; Vercel's cost-reduction levers are cache TTLs, fewer configured sizes, formats, and quality values — [Vercel cost guide](https://vercel.com/kb/guide/reduce-image-optimization-costs-on-vercel)
- On Hobby, exceeding the image-optimization allotment makes new optimizations return **HTTP 402 instead of an image** — [Vercel limits & pricing](https://vercel.com/docs/image-optimization/limits-and-pricing)
- One third-party post argues Vercel image optimization is overpriced vs Cloudinary for small sites (opinion piece, single author's scenario) — [dev.to hot take](https://dev.to/johalputt/hot-take-vercel-image-optimization-202603-is-overpriced-vs-cloudinary-202601-for-small-sites-1ph6)
- exif-photo-blog's answer to all of this: originals live in Vercel Blob/R2/S3 (public store), metadata + blur placeholders live in Postgres, and only derivatives flow through next/image — [README](https://github.com/sambecker/exif-photo-blog)
- The file-based counter-pattern: pre-process before commit (auto-rotate, strip EXIF/GPS, resize to max 2400px, mozjpeg-compress), so repo files are already deployment-sized — surfaced in GitHub project search ([caffreit/personal-site](https://github.com/caffreit/personal-site) area of results; exact repo attribution uncertain)

### Inferences
- Concrete math for the subject site: at ~2–4 MB per committed JPEG, the Hobby 100 MB ceiling is hit at roughly 25–50 photos; Pro's 1 GB buys ~250–500. A pre-commit resize step (e.g. cap long edge at 2000–2560px, quality ~80 mozjpeg) typically brings files to 0.5–1 MB, multiplying headroom 3–5x and also cutting next/image transformation sizes.
- Git LFS is a poor fit here: it mainly complicates the Vercel build (pointer-file risk) without lifting the deployment size limit, and GitHub LFS bandwidth quotas add another failure mode. Better options in order: (1) keep committing pre-resized JPEGs until near the limit; (2) move originals to Vercel Blob or R2 and keep only the manifest in git; (3) adopt exif-photo-blog wholesale.
- Because photos in `public/` are same-origin, next/image optimization works without `remotePatterns` config and each photo generates (deviceSizes × formats) cache entries; restricting `formats` to WebP only and trimming `deviceSizes`/`qualities` in `next.config` is the documented cost lever that applies directly.

### Gaps
- Could not confirm whether the 100 MB/1 GB static-upload limit applies identically to git-integration deployments vs CLI deployments (docs conflict/age; verify on the live limits page).
- No source found quantifying real-world monthly image-optimization cost for a personal photo site of a given size.

## How do sites implement OG images, RSS/JSON feeds for photo logs, and per-photo share pages?

### Takeaway
The standard Next.js pattern is a per-photo route (share page) plus the `opengraph-image.tsx` file convention (or an `ImageResponse` route handler) for one OG card per photo, pre-rendered at build via `generateStaticParams`. exif-photo-blog demonstrates the full set: statically-optimized OG images for fast unfurling, `/rss.xml` and `/feed.json` behind a feature flag, and per-photo pages with EXIF detail.

### Cited Findings
- Next.js file convention: an `opengraph-image.tsx` in a dynamic segment generates one OG image per route; "at build time it calls generateStaticParams() (if exported) and renders one PNG per param set" with no extra infrastructure — [buildwithmatija guide](https://www.buildwithmatija.com/blog/md/complete-guide-dynamic-og-image-generation-for-next-js-15); [paulund notebook](https://paulund.co.uk/notebook/nextjs/dynamic-og-images-in-nextjs-with-opengraph-imagetsx)
- Next.js 16 offers two routes to OG images: the file convention and a route handler (useful for query params / custom `/og` paths) — [Makerkit Next.js 16 guide](https://makerkit.dev/blog/md/tutorials/dynamic-og-image)
- `@vercel/og` / `next/og`'s `ImageResponse` renders JSX/Satori to social-card images in Vercel Functions — [Vercel OG docs](https://vercel.com/docs/og-image-generation)
- exif-photo-blog: OG images generated automatically with optional static pre-rendering "which helps link unfurling in services that need fast responses"; feeds at `/rss.xml` and `/feed.json` via `NEXT_PUBLIC_SITE_FEEDS = 1`; EXIF can be hidden from details and OG images via `NEXT_PUBLIC_HIDE_EXIF_DATA = 1` — [README](https://github.com/sambecker/exif-photo-blog)
- No source found describing RSS/JSON Feed construction specifics for photo logs (enclosure vs embedded `<img>`); results covered OG images only — gap noted below.

### Inferences
- For the subject site, the cheapest correct implementation: a `/photos/[slug]/page.tsx` share page fed by the manifest, plus `opengraph-image.tsx` in the same segment that composites the JPEG (fetched from `public/` at build) with EXIF text via `ImageResponse`, exporting `generateStaticParams` so every card is built statically — zero runtime function cost and instant unfurls, matching exif-photo-blog's "static optimization" behavior.
- A feed route (`app/feed.json/route.ts`, `app/rss.xml/route.ts`) reading the same manifest is trivial since the manifest already is the content index; photos go in JSON Feed's `image` field or RSS `enclosure`. (Pattern inference from exif-photo-blog's endpoints; not from a documented walkthrough.)

### Gaps
- No write-up found detailing feed-level markup choices (enclosure vs content:encoded) for photo blogs specifically.
- Could not inspect exif-photo-blog's feed or OG source code to document its exact implementation.

## Notable "how I built my photos page" write-ups

### Takeaway
Few canonical write-ups surfaced; the strongest is Hidde Vries's "Photo blogging with Sanity and Eleventy," which documents the build-time EXIF + BlurHash + data-file pattern in detail. Most knowledge lives in repo READMEs rather than essays.

### Cited Findings
- Hidde Vries documents: Eleventy pagination over photos ("I didn't have to create dedicated markdown files"), a workflow step that "creates an 11tydata.json file, which contains relevant Exif data and the blurhash," BlurHash computed at build and progressively enhanced over a no-JS fallback color, with Sanity as the photo CMS — [hidde.blog](https://hidde.blog/photo-blogging-with-sanity-and-eleventy/) (~2021)
- Toni Sagristà's walkthrough of building a static gallery with Thumbsup covers the folder-to-album pipeline — [tonisagrista.com](https://tonisagrista.com/blog/2021/static-photo-gallery/)
- Nemanja Mitic wrote up building an image gallery with Astro + React (2025) — [nemanjamitic.com](https://nemanjamitic.com/blog/2025-04-02-astro-react-gallery/)
- astro-gallery's author describes running their own blog on the plugin, with build-time EXIF and blur-up skeletons — [dev.to post](https://dev.to/cdieck88/astro-gallery-four-image-gallery-components-for-astro-4kik)
- matfin/cinematt-nextjs is a documented personal photography site rebuild in Next.js + TypeScript — [GitHub](https://github.com/matfin/cinematt-nextjs)

### Inferences
- The consistent through-line across every write-up and repo found, regardless of framework: metadata work (EXIF, placeholders, dimensions) happens once at build/ingest and is persisted to a data file or DB; nothing respected does EXIF parsing at render time. This is the single clearest divergence between the subject site and the field.

### Gaps
- Searched multiple phrasings but found no well-known "how I built my photos page" essays from prominent Next.js/Vercel-adjacent developers; such posts may exist but did not surface in US-indexed search results. Direct fetches of most hosts fail in this environment, so personal-blog deep links could not be crawled.
