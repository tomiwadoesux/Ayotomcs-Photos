// Lookup helpers for "what was I listening to when this photo was taken".
//
// The feed calls the upstream API directly from the server. The Studio runs in
// a browser and would trip over CORS, so it calls the same-origin /api/music
// proxy instead — same shapes either way.

const ENV = typeof process !== "undefined" && process.env ? process.env : {};

export const MUSIC_API_BASE =
  ENV.NEXT_PUBLIC_MUSIC_API_BASE || "https://ayotomcs.me";

// Only attach a track if it was played within this window of the photo time.
export const MAX_DIFF_MINUTES = 180;

// A photo's music is historical and immutable, so it can be cached well past
// the page's own revalidate window.
const TRACK_CACHE_SECONDS = 86400;

// Pick a quotable lyric line, skipping filler ("Yeah", "Mmm", ad-libs).
export function pickLyricQuote(lines) {
  if (!lines || lines.length === 0) return null;
  const quotable = lines.filter(
    (line) => line.length >= 12 && !/^[([]/.test(line),
  );
  const pool = quotable.length > 0 ? quotable : lines;
  return pool[Math.floor(Math.random() * pool.length)];
}

function withQuote(track) {
  return track ? { ...track, lyricQuote: pickLyricQuote(track.lyricsSnippet) } : null;
}

async function fetchJson(url) {
  try {
    const res = await fetch(url, { next: { revalidate: TRACK_CACHE_SECONDS } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// URL builders. `base` is the upstream API on the server, or "" (same-origin
// /api/music) in the Studio.
function atUrl(time, base) {
  return base === ""
    ? `/api/music?time=${encodeURIComponent(time)}`
    : `${base}/api/spotify/at?time=${encodeURIComponent(time)}`;
}

function searchUrl(query, base) {
  return base === ""
    ? `/api/music?q=${encodeURIComponent(query)}`
    : `${base}/api/spotify/track?q=${encodeURIComponent(query)}`;
}

// The track playing closest to `time`, or null if nothing played near enough.
export async function trackPlayingAt(time, { base = MUSIC_API_BASE } = {}) {
  if (!time) return null;
  const data = await fetchJson(atUrl(time, base));
  const closest = data?.closest;
  if (!closest) return null;
  return closest.diffMinutes <= MAX_DIFF_MINUTES ? withQuote(closest) : null;
}

// A specific track looked up by free-text query (the manual `song` field).
export async function trackByQuery(query, { base = MUSIC_API_BASE } = {}) {
  if (!query) return null;
  const data = await fetchJson(searchUrl(query, base));
  return data?.title ? withQuote(data) : null;
}

// Resolve the track for one photo, cheapest source first:
//
//   1. a track picked in the Studio — already resolved, nothing to fetch
//   2. a song named by hand — one search
//   3. whatever was playing when the photo was taken — one lookup
export async function resolveTrack({
  pickedTrack,
  song,
  musicTime,
  base = MUSIC_API_BASE,
}) {
  if (pickedTrack?.title) return withQuote(pickedTrack);
  if (song) return trackByQuery(song, { base });
  return trackPlayingAt(musicTime, { base });
}
