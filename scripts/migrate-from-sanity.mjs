// One-shot export: pulls every photo entry out of the old Sanity dataset into
// the repo — image files into public/photos/<slug>/, fields into
// content/photos.json — so the site no longer needs Sanity at all.
//
// Usage:
//   SANITY_PROJECT_ID=xxxxxxxx SANITY_DATASET=production node scripts/migrate-from-sanity.mjs
//
// Add SANITY_API_TOKEN=... if the dataset is private. Safe to re-run; it
// overwrites what it wrote before. Review the result, then commit
// content/photos.json and public/photos/.

import fs from "node:fs/promises";
import path from "node:path";

const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;

if (!projectId) {
  console.error(
    "Set SANITY_PROJECT_ID (and SANITY_DATASET if not 'production').",
  );
  process.exit(1);
}

const QUERY = `*[_type == "photo"] | order(coalesce(date, _createdAt) desc) {
  _id, _createdAt, title, slug, location, date, device, tags, song, showMusic, track,
  images[] { _key, asset-> { url, originalFilename, metadata { exif } } },
  image { asset-> { url, originalFilename, metadata { exif } } }
}`;

// Sanity strips EXIF out of the files it serves and keeps it as metadata, so
// the manifest has to carry it — these are the keys the site reads.
const EXIF_KEYS = [
  "Model",
  "DateTimeOriginal",
  "CreateDate",
  "OffsetTimeOriginal",
  "FocalLength",
  "FocalLengthIn35mmFormat",
  "FNumber",
  "ExposureTime",
  "ISO",
];

function pickExif(metadata) {
  const exif = metadata?.exif;
  if (!exif) return null;
  const picked = {};
  for (const key of EXIF_KEYS) {
    if (exif[key] !== undefined && exif[key] !== null) picked[key] = exif[key];
  }
  return Object.keys(picked).length ? picked : null;
}

const ROOT = process.cwd();
const PHOTOS_DIR = path.join(ROOT, "public", "photos");
const MANIFEST_PATH = path.join(ROOT, "content", "photos.json");

async function fetchEntries() {
  const url = `https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}?query=${encodeURIComponent(QUERY)}`;
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error(`Sanity query failed: ${res.status} ${await res.text()}`);
  }
  const { result } = await res.json();
  return result || [];
}

function slugify(text, fallback) {
  const base = (text || fallback || "photo")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || fallback;
}

function imageSourcesFor(entry) {
  if (entry.images?.length) return entry.images.filter((i) => i?.asset?.url);
  if (entry.image?.asset?.url) return [entry.image];
  return [];
}

async function download(url, filePath) {
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error(`Download failed (${res.status}): ${url}`);
  await fs.writeFile(filePath, Buffer.from(await res.arrayBuffer()));
}

const entries = await fetchEntries();
console.log(`Found ${entries.length} photo entries in ${projectId}/${dataset}`);

const manifest = [];
const usedSlugs = new Set();

for (const entry of entries) {
  const sources = imageSourcesFor(entry);
  if (sources.length === 0) {
    console.warn(`Skipping "${entry.title}" — no images`);
    continue;
  }

  let slug = entry.slug?.current || slugify(entry.title, entry._id);
  while (usedSlugs.has(slug)) slug = `${slug}-2`;
  usedSlugs.add(slug);

  const dir = path.join(PHOTOS_DIR, slug);
  await fs.mkdir(dir, { recursive: true });

  const imagePaths = [];
  for (let i = 0; i < sources.length; i++) {
    const assetUrl = sources[i].asset.url;
    const ext = path.extname(new URL(assetUrl).pathname) || ".jpg";
    const fileName = `${i + 1}${ext}`;
    process.stdout.write(`  ${slug}/${fileName} ... `);
    await download(assetUrl, path.join(dir, fileName));
    console.log("ok");
    const exif = pickExif(sources[i].asset.metadata);
    imagePaths.push(
      exif ? { file: `${slug}/${fileName}`, exif } : `${slug}/${fileName}`,
    );
  }

  manifest.push({
    slug,
    title: entry.title || null,
    location: entry.location || null,
    device: entry.device || null,
    date: entry.date || null,
    createdAt: entry._createdAt || null,
    tags: entry.tags || null,
    showMusic: entry.showMusic !== false,
    song: entry.song || null,
    track: entry.track || null,
    images: imagePaths,
  });
}

await fs.mkdir(path.dirname(MANIFEST_PATH), { recursive: true });
await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `\nWrote ${manifest.length} entries to content/photos.json and images to public/photos/.`,
);
console.log("Review, commit, push — then Sanity can be deleted.");
