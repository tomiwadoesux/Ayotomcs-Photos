// Time helpers shared by the public feed (server) and the Studio's song picker
// (browser). Deliberately free of Next/Node imports so it can run in both.

// Read through a guard: the Studio can also be served by the Sanity CLI, where
// `process` isn't necessarily defined.
const ENV = typeof process !== "undefined" && process.env ? process.env : {};

// Timezone the camera clock is assumed to be in when a photo carries no
// explicit EXIF offset. Used only for the music lookup, never for display.
export const PHOTO_TZ = ENV.NEXT_PUBLIC_PHOTO_TZ || "America/New_York";

// EXIF datetimes arrive either as "2026:04:09 18:16:26" (raw) or as
// "2026-04-09T18:16:26.000Z" (Sanity, which fakes a trailing Z). Normalise both
// to a bare wall-clock string with no zone attached.
export function exifToWallClock(exifDate) {
  if (!exifDate) return null;
  if (exifDate.includes(" ")) {
    const [d, t] = exifDate.split(" ");
    return `${d.replace(/:/g, "-")}T${t}`;
  }
  return exifDate;
}

// EXIF datetimes are the camera's wall clock with no timezone. Convert one to
// the real UTC instant so the what-was-playing lookup lines up with the play
// log.
export function utcFromWallTime(wallClock, explicitOffset, timeZone = PHOTO_TZ) {
  try {
    const wallIso = String(wallClock).replace(
      /(\.\d+)?(Z|[+-]\d{2}:?\d{2})$/,
      "",
    );
    if (explicitOffset) {
      const d = new Date(`${wallIso}${explicitOffset}`);
      return isNaN(d) ? null : d.toISOString();
    }
    const wall = new Date(`${wallIso}Z`);
    if (isNaN(wall)) return null;
    // Two passes converge on the UTC instant whose wall time in `timeZone`
    // matches, handling DST correctly for the photo's own date.
    let utc = wall;
    for (let i = 0; i < 2; i++) {
      const utcRender = new Date(
        utc.toLocaleString("en-US", { timeZone: "UTC" }),
      );
      const tzRender = new Date(utc.toLocaleString("en-US", { timeZone }));
      utc = new Date(
        wall.getTime() + (utcRender.getTime() - tzRender.getTime()),
      );
    }
    return utc.toISOString();
  } catch {
    return null;
  }
}

// Best-effort real timestamp (ms) for a value that may be a zoned ISO string, a
// bare wall-clock string, or missing. Used to sort the feed by taken-date.
export function toMs(value) {
  if (!value) return null;
  const hasZone = /Z$|[+-]\d{2}:?\d{2}$/.test(value);
  const d = new Date(hasZone ? value : `${value}Z`);
  return isNaN(d.getTime()) ? null : d.getTime();
}

// The UTC instant to use for a music lookup, given a Studio-set date (already
// real UTC) or an EXIF wall-clock time (needs conversion).
export function musicTimeFrom({ studioDate, wallClock, exifOffset, timeZone }) {
  if (studioDate) {
    const d = new Date(studioDate);
    return isNaN(d) ? null : d.toISOString();
  }
  if (wallClock) return utcFromWallTime(wallClock, exifOffset, timeZone);
  return null;
}

// Human label for a photo's timestamp, rendered in the camera's own wall time.
export function formatPhotoDate(rawDate) {
  if (!rawDate) return "";
  try {
    return new Date(rawDate)
      .toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
        hour12: true,
        timeZone: "UTC",
      })
      .toUpperCase();
  } catch {
    return "";
  }
}
