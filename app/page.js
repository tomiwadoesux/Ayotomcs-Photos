import { getPhotoEntries } from "@/lib/photos";
import Header from "./components/Header";
import PhotoStage from "./components/PhotoStage";
import {
  PHOTO_TZ,
  exifToWallClock,
  formatPhotoDate,
  toMs,
  utcFromWallTime,
} from "@/lib/photoTime";
import { resolveTrack } from "@/lib/music";
import { withDevTestEntry } from "@/lib/devTestPhoto";

export const revalidate = 60; // Revalidate every 60 seconds

export default async function Home() {
  const photos = await getPhotoEntries();

  // 1. Calculate Stats
  const stats = {
    totalCount: photos.length,
    tags: {},
    cameras: {},
    locations: {},
  };

  photos.forEach((photo) => {
    // Count Tags
    if (photo.tags) {
      photo.tags.forEach((tag) => {
        const key = tag.toLowerCase().trim();
        if (!stats.tags[key]) {
          stats.tags[key] = { count: 0, label: tag };
        }
        stats.tags[key].count += 1;
      });
    }
    // Count Cameras — read off whichever image leads the entry
    const deviceName =
      photo.device || photo.images[0]?.exif?.Model || "Unknown Camera";
    if (deviceName && deviceName !== "Unknown Camera") {
      const key = deviceName.toLowerCase().trim();
      if (!stats.cameras[key]) {
        stats.cameras[key] = { count: 0, label: deviceName };
      }
      stats.cameras[key].count += 1;
    }
    // Count Locations
    if (photo.location) {
      const key = photo.location.toLowerCase().trim();
      if (!stats.locations[key]) {
        stats.locations[key] = { count: 0, label: photo.location };
      }
      stats.locations[key].count += 1;
    }
  });

  const formattedStats = {
    totalCount: stats.totalCount,
    tags: Object.values(stats.tags).sort((a, b) => b.count - a.count),
    cameras: Object.values(stats.cameras).sort((a, b) => b.count - a.count),
    locations: Object.values(stats.locations).sort((a, b) => b.count - a.count),
  };

  // 2. Format Photos for Feed (with heavy fallback for dates)
  const feed = (
    await Promise.all(
      photos.map(async (entry) => {
        // The first image leads: it supplies the card's date, camera, EXIF and
        // the timestamp the music lookup runs against.
        const primary = entry.images[0];
        const exif = primary.exif;

        let rawDate = entry.date;
        const exifOffset = exif?.OffsetTimeOriginal || null;

        // No manifest date — fall back to the EXIF capture time on the file.
        if (!rawDate && exif) {
          rawDate = exifToWallClock(exif.DateTimeOriginal || exif.CreateDate);
        }

        const formattedDate = formatPhotoDate(rawDate);

        // Default on: only an explicit false hides the music block
        const showMusic = entry.showMusic !== false;

        // True UTC instant for the music lookup. A manually set manifest date
        // is already real UTC; EXIF wall-clock times need conversion.
        const musicTime = entry.date
          ? new Date(entry.date).toISOString()
          : rawDate
            ? utcFromWallTime(rawDate, exifOffset, PHOTO_TZ)
            : null;

        // Resolve the track on the server (cached) so the browser doesn't have
        // to fetch it on every load. A track pinned in the manifest is already
        // resolved and costs no request at all.
        const track = showMusic
          ? await resolveTrack({
              pickedTrack: entry.track,
              song: entry.song,
              musicTime,
            })
          : null;

        // Sort by when the photo was actually TAKEN (not when it was added),
        // so posting an old photo drops it into its correct chronological spot.
        const sortMs =
          toMs(musicTime) ?? toMs(rawDate) ?? toMs(entry.createdAt) ?? 0;

        return {
          id: entry.id,
          slug: entry.slug,
          images: entry.images.map(({ key, src, width, height }) => ({
            key,
            src,
            width,
            height,
          })),
          // Flat lead-image fields, still read by search results and previews.
          src: primary.src,
          width: primary.width,
          height: primary.height,
          title: entry.title,
          location: entry.location,
          device: entry.device || exif?.Model || "Unknown Camera",
          tags: entry.tags,
          song: entry.song,
          showMusic,
          date: formattedDate,
          rawDate: rawDate,
          musicTime,
          track,
          sortMs,
          aspectRatio:
            primary.width && primary.height
              ? primary.width / primary.height
              : null,
          exif: exif || {
            focalLength: null,
            FNumber: null,
            ExposureTime: null,
            ISO: null,
          },
        };
      }),
    )
  )
    // Newest taken-date at the top, earliest at the bottom.
    .sort((a, b) => b.sortMs - a.sortMs);

  // Pinned to the top under `next dev` only; a no-op in production.
  const displayFeed = withDevTestEntry(feed);

  return (
    <div className="min-h-screen flex flex-col">
      <Header stats={formattedStats} photos={displayFeed} />
      {displayFeed.length > 0 ? (
        <div className="flex flex-col">
          {displayFeed.map((photo) => (
            <PhotoStage key={photo.id} photo={photo} />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-neutral-500 font-mono text-sm">
          NO PHOTOS FOUND
        </div>
      )}
    </div>
  );
}
