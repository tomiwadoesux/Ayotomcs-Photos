import { client, urlFor } from "@/sanity/lib/client";
import Header from "./components/Header";
import PhotoStage from "./components/PhotoStage";
import ExifReader from "exifreader";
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

async function getPhotos() {
  const query = `*[_type == "photo"] | order(coalesce(date, _createdAt) desc) {
    _id,
    _createdAt,
    title,
    slug,
    location,
    date,
    device,
    tags,
    song,
    showMusic,
    track,
    images[] {
      _key,
      asset-> {
        _id,
        url,
        metadata {
          exif,
          dimensions
        }
      }
    },
    image {
      asset-> {
        _id,
        url,
        metadata {
          exif,
          dimensions
        }
      }
    }
  }`;
  return await client.fetch(query);
}

// Entries made before the `images` array existed carry a single `image`. Treat
// both shapes as the same thing — an ordered list — so nothing downstream has
// to know which era an entry came from.
function imageSourcesFor(rawPhoto) {
  if (rawPhoto.images?.length) {
    return rawPhoto.images.filter((entry) => entry?.asset);
  }
  if (rawPhoto.image?.asset) return [{ _key: "legacy", ...rawPhoto.image }];
  return [];
}

export default async function Home() {
  const photos = await getPhotos();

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
    const leadAsset = imageSourcesFor(photo)[0]?.asset;
    const deviceName =
      photo.device || leadAsset?.metadata?.exif?.Model || "Unknown Camera";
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
      photos.map(async (rawPhoto) => {
        const sources = imageSourcesFor(rawPhoto);
        if (sources.length === 0) return null;

        // The first image leads: it supplies the card's date, camera, EXIF and
        // the timestamp the music lookup runs against.
        const primary = sources[0];
        const asset = primary.asset;

        let rawDate = rawPhoto.date;
        let exifOffset = null; // e.g. "-04:00" when the camera recorded it
        const sanityExif = asset?.metadata?.exif;
        if (sanityExif?.OffsetTimeOriginal) {
          exifOffset = sanityExif.OffsetTimeOriginal;
        }

        // 1. Try Sanity EXIF
        if (!rawDate && sanityExif) {
          rawDate = exifToWallClock(
            sanityExif.DateTimeOriginal || sanityExif.CreateDate,
          );
        }

        // 2. Deep Fallback: ExifReader — only when neither the Studio date nor
        // Sanity's own EXIF metadata gave us a date. EXIF sits at the very start
        // of the file, so fetch just the first chunk with a Range request
        // (cached) instead of downloading the full-resolution original. If the
        // CDN ignores Range it's no worse than before; if EXIF happens to sit
        // past the chunk, this stays null and we fall back to the upload time.
        if (!rawDate && asset?.url) {
          try {
            const res = await fetch(asset.url, {
              headers: { Range: "bytes=0-262143" }, // first 256 KB
              next: { revalidate: 86400 },
            });
            const arrayBuffer = await res.arrayBuffer();
            const tags = ExifReader.load(arrayBuffer);

            const tagDate =
              tags["DateTimeOriginal"]?.description ||
              tags["CreateDate"]?.description;
            if (tagDate) rawDate = exifToWallClock(tagDate);

            if (!exifOffset && tags["OffsetTimeOriginal"]?.description) {
              exifOffset = tags["OffsetTimeOriginal"].description;
            }

            if (
              !rawPhoto.device &&
              !sanityExif?.Model &&
              tags["Model"]?.description
            ) {
              rawPhoto.deviceFallback = tags["Model"].description;
            }
          } catch (e) {}
        }

        const formattedDate = formatPhotoDate(rawDate);

        // Every image on the entry, in Studio order, ready for the carousel.
        const images = sources
          .map((source, index) => {
            const dimensions = source.asset?.metadata?.dimensions;
            const src = urlFor(source)?.width(2000).auto("format").url();
            if (!src) return null;
            return {
              // Namespaced by document: the dev test entry mixes images from
              // two photos, and legacy entries all carry the same `_key`.
              key: `${rawPhoto._id}-${source._key || index}`,
              src,
              width: dimensions?.width,
              height: dimensions?.height,
            };
          })
          .filter(Boolean);

        if (images.length === 0) return null;

        // Default on: only an explicit false hides the music block
        const showMusic = rawPhoto.showMusic !== false;

        // True UTC instant for the music lookup. A manually set Studio date
        // is already real UTC; EXIF wall-clock times need conversion.
        const musicTime = rawPhoto.date
          ? new Date(rawPhoto.date).toISOString()
          : rawDate
            ? utcFromWallTime(rawDate, exifOffset, PHOTO_TZ)
            : null;

        // Resolve the track on the server (cached) so the browser doesn't have
        // to fetch it on every load. A track picked in the Studio is already
        // resolved and costs no request at all.
        const track = showMusic
          ? await resolveTrack({
              pickedTrack: rawPhoto.track,
              song: rawPhoto.song,
              musicTime,
            })
          : null;

        // Sort by when the photo was actually TAKEN (not when it was uploaded),
        // so posting an old photo drops it into its correct chronological spot.
        const sortMs =
          toMs(musicTime) ?? toMs(rawDate) ?? toMs(rawPhoto._createdAt) ?? 0;

        return {
          id: rawPhoto._id,
          slug: rawPhoto.slug?.current || rawPhoto._id,
          images,
          // Flat lead-image fields, still read by search results and previews.
          src: images[0].src,
          width: images[0].width,
          height: images[0].height,
          title: rawPhoto.title,
          location: rawPhoto.location,
          device:
            rawPhoto.device ||
            rawPhoto.deviceFallback ||
            sanityExif?.Model ||
            "Unknown Camera",
          tags: rawPhoto.tags,
          song: rawPhoto.song,
          showMusic,
          date: formattedDate,
          rawDate: rawDate,
          musicTime,
          track,
          sortMs,
          aspectRatio: asset?.metadata?.dimensions?.aspectRatio,
          exif: sanityExif || {
            focalLength: null,
            FNumber: null,
            ExposureTime: null,
            ISO: null,
          },
        };
      }),
    )
  )
    .filter(Boolean)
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
