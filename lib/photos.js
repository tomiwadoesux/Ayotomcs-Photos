// Repo-based photo content.
//
// Entries live in content/photos.json and their image files under
// public/photos/. Everything Sanity used to supply — EXIF, dimensions,
// taken-dates — is read straight off the image files on disk at render time,
// so adding a photo is: drop the file(s) in public/photos/, add an entry to
// content/photos.json, commit, push.

import fs from "node:fs/promises";
import path from "node:path";
import ExifReader from "exifreader";

const MANIFEST_PATH = path.join(process.cwd(), "content", "photos.json");
const PUBLIC_DIR = path.join(process.cwd(), "public");

// EXIF rationals arrive as [numerator, denominator]; plain numbers pass through.
function rational(value) {
  if (Array.isArray(value) && value.length === 2 && value[1]) {
    return value[0] / value[1];
  }
  return typeof value === "number" ? value : null;
}

function firstNumber(value) {
  if (Array.isArray(value)) return typeof value[0] === "number" ? value[0] : null;
  return typeof value === "number" ? value : null;
}

// Map ExifReader's tags onto the key names the components already read
// (they were Sanity's key names; keeping them means zero component changes).
function mapExif(tags) {
  if (!tags) return null;
  return {
    Model: tags.Model?.description || null,
    DateTimeOriginal: tags.DateTimeOriginal?.description || null,
    CreateDate: tags.CreateDate?.description || null,
    OffsetTimeOriginal: tags.OffsetTimeOriginal?.description || null,
    FocalLength: rational(tags.FocalLength?.value),
    FocalLengthIn35mmFormat:
      firstNumber(tags.FocalLengthIn35mmFilm?.value) || null,
    FNumber: rational(tags.FNumber?.value),
    ExposureTime: rational(tags.ExposureTime?.value),
    ISO: firstNumber(tags.ISOSpeedRatings?.value),
  };
}

function dimensionsFrom(tags) {
  let width =
    firstNumber(tags?.["Image Width"]?.value) ??
    firstNumber(tags?.PixelXDimension?.value);
  let height =
    firstNumber(tags?.["Image Height"]?.value) ??
    firstNumber(tags?.PixelYDimension?.value);

  // EXIF orientation 5–8 means the pixels are stored rotated 90°; browsers
  // display them upright, so the layout needs the swapped values.
  const orientation = firstNumber(tags?.Orientation?.value);
  if (orientation >= 5 && orientation <= 8 && width && height) {
    [width, height] = [height, width];
  }

  return { width: width || null, height: height || null };
}

// A manifest image is either "slug/1.jpg" or { file: "slug/1.jpg", exif: {...} }.
// The exif object exists for photos migrated out of Sanity, which strips EXIF
// from the files it serves and kept it as metadata instead.
async function loadImage(imageSpec, entrySlug, index) {
  const relPath = typeof imageSpec === "string" ? imageSpec : imageSpec?.file;
  if (!relPath) return null;
  const manifestExif =
    typeof imageSpec === "object" ? imageSpec.exif || null : null;

  // Manifest paths are relative to public/photos/.
  const cleanRel = relPath.replace(/^\/+/, "");
  const filePath = path.join(PUBLIC_DIR, "photos", cleanRel);

  let buffer;
  try {
    buffer = await fs.readFile(filePath);
  } catch {
    console.warn(`[photos] missing image file: public/photos/${cleanRel}`);
    return null;
  }

  let tags = null;
  try {
    tags = ExifReader.load(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength));
  } catch {
    // A file with no readable metadata still renders; EXIF just stays empty.
  }

  const { width, height } = dimensionsFrom(tags);

  return {
    key: `${entrySlug}-${index}`,
    src: `/photos/${cleanRel}`,
    width,
    height,
    // Manifest EXIF (from the Sanity migration) wins over what's in the file;
    // for new photos the manifest has none and the file is the only source.
    exif: manifestExif
      ? { ...(mapExif(tags) || {}), ...manifestExif }
      : mapExif(tags),
  };
}

// Returns the raw entry list the feed builds from: manifest fields plus, per
// image, the file-derived src/width/height/exif.
export async function getPhotoEntries() {
  let manifest;
  try {
    manifest = JSON.parse(await fs.readFile(MANIFEST_PATH, "utf8"));
  } catch {
    return [];
  }
  if (!Array.isArray(manifest)) return [];

  const entries = await Promise.all(
    manifest.map(async (entry, entryIndex) => {
      const slug = entry.slug || `photo-${entryIndex}`;
      const relPaths = Array.isArray(entry.images) ? entry.images : [];
      const images = (
        await Promise.all(relPaths.map((p, i) => loadImage(p, slug, i)))
      ).filter(Boolean);
      if (images.length === 0) return null;

      return {
        id: slug,
        slug,
        createdAt: entry.createdAt || null,
        title: entry.title || null,
        location: entry.location || null,
        date: entry.date || null,
        device: entry.device || null,
        tags: entry.tags || null,
        song: entry.song || null,
        showMusic: entry.showMusic,
        track: entry.track || null,
        images,
      };
    }),
  );

  return entries.filter(Boolean);
}

export async function getPhotoEntry(slug) {
  const entries = await getPhotoEntries();
  return entries.find((entry) => entry.slug === slug) || null;
}
