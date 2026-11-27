# photos.ayotomcs.me

A photo feed built with Next.js. All content lives in this repository: image
files under `public/photos/`, entry details in `content/photos.json`. No CMS.

## Adding a photo

1. Drop the image file(s) into `public/photos/<slug>/` (JPEG/PNG/WebP — EXIF
   is read straight off the file for date, camera and exposure info).
2. Add an entry to `content/photos.json`:

```json
{
  "slug": "sunset-lagos",
  "title": "Sunset",
  "location": "Lagos",
  "tags": ["golden hour"],
  "images": ["sunset-lagos/1.jpg", "sunset-lagos/2.jpg"]
}
```

Two or more images turn the entry into a swipeable carousel; the first image
leads the feed and link previews.

Everything else is optional and falls back to the image's own EXIF:

- `date` — ISO timestamp; overrides the EXIF capture time
- `device` — overrides the EXIF camera model
- `showMusic` — set `false` to hide the "was listening to" block
- `song` — a track name to look up at build time
- `track` — a resolved track object (`title`, `artists`, `album`,
  `albumArtUrl`, `songUrl`, `trackId`, `lyricsSnippet`) to pin a song without
  any lookup; `/api/music?time=<ISO>` or `/api/music?q=<name>` helps find one
- `createdAt` — fallback sort timestamp when there's no date anywhere

3. Commit and push. Vercel redeploys and the feed updates.

## Development

```bash
npm install
npm run dev
```

## Migrating off Sanity

The entries that used to live in Sanity can be exported once with:

```bash
SANITY_PROJECT_ID=xxxxxxxx SANITY_DATASET=production node scripts/migrate-from-sanity.mjs
```

It downloads every image into `public/photos/` and rebuilds
`content/photos.json` with all titles, locations, tags, dates and pinned
tracks. Review the result, commit, push — then the Sanity project can be
deleted.
