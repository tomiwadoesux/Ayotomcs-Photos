# Niche Personal Photo Pages and Photo Logs by Design Engineers, Developers and Designers

Research notes, 2026-11-27. Method note: in this environment direct page fetches failed with DNS errors for every host tried (rauno.me, nelson.co, benji.org), so all findings below come from web-search result snippets and third-party pages. Where a page's existence is confirmed but its current layout could not be inspected, that is flagged. Unverified-but-likely candidates are listed in Gaps, never presented as confirmed.

## Which design engineers / developers / designers run well-known personal photo pages or photo logs?

### Takeaway
The "/photos route on a craft-focused personal site" genre is real and verifiable for several named people: Rauno Freiberg (rauno.me/photos), Fabian Schultz (fabianschultz.com/photos), Sam Becker (photos.sambecker.com, the origin of Vercel's EXIF Photo Blog template), Tom MacWright (macwright.com Photos section), and Chris Glass (chrisglass.com/photos, a daily photo journal running since the late 1990s). Several other frequently-cited names (Paco Coursey, Gavin Nelson, Benji Taylor, Alex Carpenter) could NOT be confirmed as having live photo pages from search snippets.

### Cited Findings

**1. Rauno Freiberg — rauno.me/photos (CONFIRMED)**
- A dedicated Photos page exists at rauno.me/photos — [rauno.me/photos (indexed in search results)](https://rauno.me/photos)
- Rauno Freiberg is an Estonian interaction designer working with Vercel and Devouring Details — [rauno.me](https://rauno.me/)
- A third-party portfolio review describes the photography page as "really well done, a full screen grid with the images sized just to right to appreciate," and the site overall as "built around the concept of an operating system, with a familiar feeling dock and nice little interface sounds" (review is roughly 4 years old, so the current page may differ) — [Killer Portfolio review](https://www.killerportfolio.com/by/rauno-freiberg)
- His craft essay "Designing Depth" draws directly on photographic composition (shooting through windows, out-of-focus foreground objects for depth), showing photography feeding his interaction-design writing — [rauno.me/craft/depth](https://rauno.me/craft/depth)
- His site (with paco.me) is cited by other developers as the reference for the minimalist portfolio style: "one narrow column, one typeface, lists instead of cards, one accent used sparingly" — [GitHub PR referencing rauno.me and paco.me as style references](https://github.com/Random-Pikachu/Portfolio/pull/9)

**2. Fabian Schultz — fabianschultz.com/photos (CONFIRMED, richest verified example)**
- Senior Product Designer at GitHub in London (2026), self-described as "a product designer interested in the intersection of design and code, with a focus on implementation, accessibility, and performance"; previously "product designer and developer based in Potsdam, Germany" (2018 site) — [fabianschultz.com](https://www.fabianschultz.com/); [2018.fabianschultz.com](https://2018.fabianschultz.com/)
- Homepage has a "Photos: View all photos" section linking to the photo collection — [fabianschultz.com](https://www.fabianschultz.com/)
- Engineering detail: every photo gets its own permalink page with a title (e.g. "Wall", "High Moon", "Panda", "Tree House") at an ID-based URL (e.g. /photos/5J79IgGgCwCEjUy5733qYy — the ID format suggests a headless CMS backend), plus trip-series pages like "Romania 007" and "Northern Ireland 011" with sequential numbering — [Wall](https://www.fabianschultz.com/photos/7xwlqXygMMakgIXUfS67tV); [Romania 007](https://www.fabianschultz.com/photos/romania/10nLrNR0qRrZrd1lq0GwoU); [Northern Ireland 011](https://www.fabianschultz.com/photos/4txNM6MG6ZetPBW47ERwBz)
- Metadata shown: individual photo pages list Fujifilm camera gear; dates on indexed photos run Aug–Nov 2025, so the log is actively maintained — [search snippets of fabianschultz.com photo pages](https://www.fabianschultz.com/photos/5J79IgGgCwCEjUy5733qYy)
- He also publishes photography on Unsplash (interests: architecture, city, travel, water) — [unsplash.com/@fabians](https://unsplash.com/@fabians)
- His site is featured on Minimal Gallery, i.e. cited as design inspiration — [minimal.gallery/fabian-schultz](https://minimal.gallery/fabian-schultz/)

**3. Sam Becker — photos.sambecker.com (CONFIRMED; the site that industrialized the genre)**
- Becker (designer/engineer, sambecker.com) got a new camera and "decided to build a photo blog from scratch and dive into Vercel's state of the art: Next.js App Router, Server Actions, Image component, Vercel KV, Vercel OG, Vercel Analytics," with photos.sambecker.com as the demo — [Sam Becker on X, June 2023](https://x.com/sambecker/status/1666507288121581580); [sambecker.com](https://sambecker.com/)
- He then open-sourced it as the "EXIF Photo Blog" near-zero-config Vercel template: "Photo blog, reporting EXIF camera details (aperture, shutter speed, ISO) for each image" — [github.com/sambecker/exif-photo-blog](https://github.com/sambecker/exif-photo-blog); [his LinkedIn announcement](https://www.linkedin.com/posts/sambecker_madeand-open-sourceda-photo-blog-always-activity-7112879967947952129-YmP1?trk=public_profile_like_view)
- Template features: built-in auth, photo upload with automatic EXIF extraction, tag organization, infinite scroll, automatic OG image generation; storage on Vercel Blob, AWS S3, Cloudflare R2 or MinIO; one-click deploy provisions Postgres + Blob — [github.com/sambecker/exif-photo-blog](https://github.com/sambecker/exif-photo-blog)
- The template has spawned a visible fork ecosystem of personal photo sites (forks by Uruguruu, EricNi2333, kunwarsahni01, rajtslegr, SadeekFarhan21, ranchohoo and others), making it the de-facto engine of the "developer photo log" genre — [example fork](https://github.com/Uruguruu/exif-photo-blog); [builtatlightspeed listing](https://www.builtatlightspeed.com/theme/sambecker-exif-photo-blog)

**4. Tom MacWright — macwright.com Photos section (CONFIRMED)**
- MacWright (geospatial/open-source developer: Mapbox, Observable, Placemark, Val Town) keeps a Photos section on macwright.com with album-style entries such as "Vermont Trees", "Vermont Riding", "Vermont House", and a Photos link in the site navigation; the site self-describes as "the blog, projects, and assorted output of Tom MacWright" — [macwright.com](https://macwright.com/)
- Photo posts carry gear/film context: a July 2026 post "Tiles" shows Portugal photos "taken on an Olympus XA2 camera"; "Along the C&O trail" (Sept 2025) is another photo entry from the same film camera — [Tiles](https://macwright.com/2026/07/05/tiles); [Along the C&O trail](https://macwright.com/2025/09/26/riding.html)
- He also wrote a craft post on "Printing tiny photos for paper journals," showing the photo practice extends beyond the site — [macwright.com/2026/07/24/printing-for-journals](https://macwright.com/2026/07/24/printing-for-journals)
- Deep photo history: his Flickr account dates to October 2004 with 3,853 photos, so the site's photo section is the continuation of a 20-year photo-logging habit — [flickr.com/photos/tmcw](https://www.flickr.com/photos/tmcw/)

**5. Chris Glass — chrisglass.com/photos (CONFIRMED; the proto-example / elder of the genre)**
- Web designer Chris Glass runs a daily photo journal at chrisglass.com/photos; the welcome page states the goal is "at least one photo for every day," and the site "began in 1996, serving as a portfolio as I started a web design company" — [chrisglass.com/photos](https://chrisglass.com/photos/); [Welcome](https://chrisglass.com/welcome/)
- The archive is deep: the photos listing paginates to at least page 24, and an older version at old.chrisglass.com/photos described the album as "updated weeklyish" — [photos page 24](https://chrisglass.com/photos/page/24/); [old.chrisglass.com/photos](https://old.chrisglass.com/photos/)
- On Threads he runs an archive project "revisiting 20 years of daily photos" — [threads.com/@csglass](https://www.threads.com/@csglass)

**6. Gavin Nelson — nelson.co (site confirmed; /photos page NOT confirmed)**
- Designer at OpenAI working on ChatGPT, previously Linear and GitHub; portfolio at nelson.co, built on Next.js — [nelson.co/about](https://nelson.co/about); [Workspaces interview](https://workspaces.xyz/p/540-gavin-nelson/); [A1 Gallery](https://www.a1.gallery/website/gavin-nelson)
- Searches for nelson.co/photos returned no such page; search results only confirm /about and /work routes. His site IS widely cited as design inspiration (Craftwork, curated.design, A1 Gallery) — [craftwork.design](https://craftwork.design/curated/website/gavin-nelson-1); [curated.design](https://curated.design/sites/s/2655/)

**7. Paco Coursey — paco.me (photo page NOT confirmed)**
- Design engineer at Linear, previously built Vercel's design system, website and dashboard — [ui.land interview](https://ui.land/interviews/paco-coursey)
- No dedicated photos route surfaced in search. Closest verified photo content: his ui.land interview includes a set of his photos (a hanging lamp at the National Gallery of Art, a marble bannister, a page from an old book) — [ui.land/interviews/paco-coursey](https://ui.land/interviews/paco-coursey)
- His site is described by OpenDesign as "a minimalist developer portfolio focused on typography, readability, and refined craft" — [opendesign.cc/en/sites/paco](https://opendesign.cc/en/sites/paco)

**8. Alex Carpenter — hobbies.alexcarpenter.me (adjacent; photos NOT confirmed)**
- Frontend developer (Grand Rapids, MI); personal site alexcarpenter.me built with Astro, TypeScript, Tailwind — [github.com/alexcarpenter](https://github.com/alexcarpenter)
- The Eleventy authors page lists a separate subdomain, hobbies.alexcarpenter.me, among his sites — the closest match to a personal photo/interests page, but search snippets do not confirm photo content — [11ty.dev/authors/alexcarpenter](https://www.11ty.dev/authors/alexcarpenter/)

### Inferences
- The verified pattern across examples: photo pages live as a secondary route (/photos) or subdomain (photos.sambecker.com) off a craft-reputation site, are organized chronologically or by trip/album, and foreground camera metadata (Fujifilm gear on Schultz's pages, film cameras in MacWright's posts, EXIF triplets in Becker's template) rather than client-work framing — consistent with "the craft is the site, not the photography."
- Sam Becker's open-sourced template appears to be the single biggest engineering artifact of this genre; the many GitHub forks indicate the "photos.name.com" pattern is now largely template-driven for developers who are not design engineers themselves.
- Chris Glass (daily photo, since ~1996) and Tom MacWright (Flickr since 2004 migrating to own-site albums) show the genre predates the current design-engineer wave; the 2023+ wave re-implemented an old indie-web habit with modern stacks.

### Gaps
- Could not verify photo pages for several names the brief suggested, and could not inspect any live page directly (all direct fetches failed on DNS in this environment): Benji Taylor's benji.org returned zero search results (only unrelated Benji Taylors: a model, a Dazed-profiled graphic designer, an LA creator); a minimal.gallery/benji-taylor listing exists but its snippet shows nothing about photos — https://minimal.gallery/benji-taylor/. Note: it is likely this is the Benji Taylor of the design-engineer world, but which site and whether it has a photo page is unverified.
- Shu Ding (Vercel engineer, shud.in): searches returned nothing connecting him to a photography page; unverified.
- Brian Lovin (brianlovin.com): no photos route surfaced; unverified.
- Current layout details for rauno.me/photos (grid description is from a ~4-year-old review) and for the exact metadata fields on fabianschultz.com photo pages beyond camera model could not be confirmed without a live fetch.
- No search snippet documented any example using a map layout, horizontal scroll, or music metadata on a personal photo page; those layout variants remain unconfirmed in this research pass.

## What photo-log / photo-journal products and communities shaped this genre?

### Takeaway
Three confirmed products frame the genre: Glass (2021, subscription photo community, "anti-Instagram"), Exposure (2013, designer-built photo-narrative publishing), and Vercel's EXIF Photo Blog template (2023, self-hosted). The template is notable as the moment the genre became something developers deploy rather than subscribe to.

### Cited Findings

**Glass (glass.photo)**
- Launched August 2021 as a subscription-based photo sharing app for photographers, at $4.99/month or $29.99/year; initially invite-only — [PetaPixel, Aug 2021](https://petapixel.com/2021/08/12/glass-is-a-subscription-based-photo-sharing-app-for-photographers); [TechCrunch](https://techcrunch.com/2021/09/03/instagram-may-not-be-a-photo-sharing-app-anymore-but-glass-is)
- Self-described as "an independent, subscription-funded photography community" with no ads, no algorithmic Following feed, no engagement tricks, no public like counts or follower metrics; "100% funded by the community, with no investors" — [glass.photo/help/what-is-glass](https://glass.photo/help/what-is-glass); [App Store listing](https://apps.apple.com/us/app/id1528446339?l=en-us)
- Current pricing: $6.99/month, $39.99/year, $129.99 Patron tier — [App Store](https://apps.apple.com/us/app/id1528446339?l=en-us)
- Design reception was mixed: a 2021 PetaPixel review called it "incredibly straightforward and no-nonsense," a follow-up review was titled "Design Needs Work, But the Mission is Clear" — [PetaPixel review](https://petapixel.com/2021/08/27/glass-photo-app-review-design-needs-work-but-the-mission-is-clear)
- Still shipping: added dynamic image collections called "Series" in Nov 2024 — [PetaPixel, Nov 2024](https://petapixel.com/2024/11/14/photo-sharing-app-glass-adds-dynamic-image-collections-called-series)
- Covered approvingly by design-adjacent press (Daring Fireball) at launch — [daringfireball.net](https://daringfireball.net/linked/2021/08/13/glass)

**Exposure (exposure.co)**
- Created by designer Luke Beard and engineer Kyle Bragger at SF startup Elepath; launched late 2013 — [PetaPixel, Dec 2013](https://petapixel.com/2013/12/08/exposure-new-web-service-creating-beautiful-photo-narratives/)
- Positioning: "for photographers who want to publish work in the context of a narrative, instead of a feed or single photo on a permalink page" — drag photos in, order them, add text — [Medium startup review](https://medium.com/entrepreneurial-journalism/start-up-review-exposure-4d3aca7e966f)
- No ad model from day one: free tier capped at three posts, paid membership beyond — [PetaPixel](https://petapixel.com/2013/12/08/exposure-new-web-service-creating-beautiful-photo-narratives/)
- Beard (Founder/CEO) now describes it as "a photography hosting and publishing platform for long-form visual stories" used by independents plus National Geographic and UNDP — [luke.beard.co/work/exposure](https://luke.beard.co/work/exposure)
- VentureBeat framed it at launch as the tool that "will make all your design dreams come true" for photo-bloggers — [VentureBeat](https://venturebeat.com/dev/photo-bloggers-exposure-will-make-all-your-design-dreams-come-true)

**EXIF Photo Blog template (Vercel / Sam Becker)** — see Q1 finding #3 for full details; it is both a personal site and the genre's main self-hosting product — [github.com/sambecker/exif-photo-blog](https://github.com/sambecker/exif-photo-blog)

**Other open-source genre infrastructure**
- An open-source "Photography Website" (ecarry/photography-website lineage) built with Next.js, Drizzle, Neon, tRPC, Better Auth, Cloudflare R2, shadcn/ui, with photo management and EXIF extraction — a second, independent developer-photo-site stack — [github.com/undefined996/photography-website (fork)](https://github.com/undefined996/photography-website); [awesome-shadcn-ui listing](https://awesome-shadcn-ui.com/ecarry-photography-website)

### Inferences
- The product lineage runs: Flickr-era accounts (MacWright's 2004 Flickr) → designer-built hosted platforms (Exposure 2013) → subscription community apps (Glass 2021) → self-hosted open-source templates (EXIF Photo Blog 2023). Each step moves ownership closer to the individual's own domain, which is exactly where the photos.name.com genre sits.

### Gaps
- "Foam": no photo app or community by this name could be found in any search (App Store searches surfaced unrelated minimal camera apps: oneshotcam, Phomo, NOMO CAM, Kodist). Either the name is wrong, the product is too obscure to index, or it has been renamed. Flagging as not found rather than nonexistent.
- VSCO journals: no search was run that returned usable material on VSCO's journal feature specifically; its role in the genre is unverified in this pass.

## Which of these sites get cited as design inspiration on gallery sites?

### Takeaway
The people, more than their photo pages specifically, are heavily catalogued: Fabian Schultz and (a) Benji Taylor appear on Minimal Gallery, Gavin Nelson on Craftwork/curated.design/A1 Gallery, Rauno Freiberg on Killer Portfolio (which singles out his photography page). No gallery listing could be confirmed that cites a photo feed as such; Godly itself has meanwhile rebranded.

### Cited Findings
- Fabian Schultz is listed on Minimal Gallery — [minimal.gallery/fabian-schultz](https://minimal.gallery/fabian-schultz/)
- A Benji Taylor site is listed on Minimal Gallery (snippet gives no detail) — [minimal.gallery/benji-taylor](https://minimal.gallery/benji-taylor/)
- Gavin Nelson's nelson.co is catalogued on Craftwork ("Designer at Linear", style: Animated Minimal), curated.design, A1 Gallery (platform: Next.js), uiuxshowcase, and ogimage.info — [craftwork.design](https://craftwork.design/curated/website/gavin-nelson-1); [curated.design](https://curated.design/sites/s/2655/); [a1.gallery](https://www.a1.gallery/website/gavin-nelson)
- Killer Portfolio's review of rauno.me explicitly praises the photography page ("full screen grid with the images sized just right") — the only gallery/review citation found that names a photo page specifically — [killerportfolio.com/by/rauno-freiberg](https://www.killerportfolio.com/by/rauno-freiberg)
- Godly (godly.website) is described as "a creative feed curated by Rejiggle showcasing the most godlike websites"; multiple sources report it now redirects to recent.design, and its catalogued content types (OG images, app screenshots, app icons, launch videos) do not include a photography category — [Product Hunt](https://www.producthunt.com/products/godly-website); [benchcanvas on Godly alternatives / rebrand](https://www.benchcanvas.app/blog/godly-alternatives)
- Sam Becker's photos template is catalogued on template-inspiration aggregators (atemplate.com "Sam Becker Photos", builtatlightspeed) — [atemplate.com/item/sam-becker-photos](https://atemplate.com/item/sam-becker-photos); [builtatlightspeed.com](https://www.builtatlightspeed.com/theme/sambecker-exif-photo-blog)

### Inferences
- Design galleries index these people's portfolio homepages, not their /photos routes; the photo-page genre spreads peer-to-peer (Twitter/X posts like Becker's build thread, GitHub forks) rather than through gallery curation. Becker's announcement tweet and the fork counts are the distribution mechanism.

### Gaps
- SiteInspire and Dark Mode Design: no search in this pass returned citations of personal photo feeds on either; unverified.
- Could not confirm any awwwards citation for these sites.

## Per-example layout, metadata and interaction details

### Takeaway
Verified structural details exist for five sites; the dominant verified patterns are (a) full-screen grid (Rauno), (b) per-photo permalink pages with camera metadata and trip-series numbering (Schultz), (c) chronological feed with EXIF chips, tags and infinite scroll (Becker template), (d) blog-post albums tied to film-camera storytelling (MacWright), and (e) one-photo-per-day journal with deep pagination (Glass).

### Cited Findings
- Rauno Freiberg: full-screen photo grid, inside a site themed as an operating system with dock and interface sounds — [Killer Portfolio](https://www.killerportfolio.com/by/rauno-freiberg) (review ~4 years old)
- Fabian Schultz: individual titled photo permalinks with Fujifilm camera info and dates; trip series with sequential numbering (Romania 007, Northern Ireland 011); CMS-style opaque IDs in URLs — [example photo page](https://www.fabianschultz.com/photos/5J79IgGgCwCEjUy5733qYy); [Romania series](https://www.fabianschultz.com/photos/romania/10nLrNR0qRrZrd1lq0GwoU)
- Sam Becker / EXIF Photo Blog: chronological feed + grid views, EXIF (aperture, shutter speed, ISO, camera, lens) per photo, tag system, infinite scroll, auto-generated OG share images, admin upload flow with automatic EXIF parsing, CMD-K-era Next.js App Router stack — [github.com/sambecker/exif-photo-blog](https://github.com/sambecker/exif-photo-blog); [launch tweet](https://x.com/sambecker/status/1666507288121581580)
- Tom MacWright: named photo albums (Vermont Trees / Riding / House) in a Photos nav section plus photo essays inside dated blog posts, with analog gear (Olympus XA2) called out in the text; companion post on printing tiny photos for paper journals — [macwright.com](https://macwright.com/); [Tiles](https://macwright.com/2026/07/05/tiles); [printing post](https://macwright.com/2026/07/24/printing-for-journals)
- Chris Glass: daily photo journal ("at least one photo for every day"), paginated archive (24+ pages), running continuously on a domain that started as a 1996 design portfolio — [chrisglass.com/photos](https://chrisglass.com/photos/); [welcome](https://chrisglass.com/welcome/)

### Inferences
- Metadata is the genre's signature engineering flex: EXIF triplets (Becker), camera-model credits (Schultz), film-stock/camera storytelling (MacWright). None of the verified examples uses likes, comments or any social mechanics — the deliberate absence matches Glass's no-metrics philosophy at the community level.

### Gaps
- Signature interactions (hover states, lightboxes, keyboard nav, scroll choreography) could not be verified for any site because no live page could be fetched in this environment; snippets and reviews do not describe them. A follow-up pass with network access to rauno.me, fabianschultz.com, photos.sambecker.com, nelson.co and benji.org would close this.
- No verified example of map-based, horizontal-scroll, or music-metadata photo pages was found; the catalog is 5 confirmed + 3 unconfirmed people, short of the 10–20 target for fully-verified entries. The exif-photo-blog fork network is the best place to mine additional live examples.
