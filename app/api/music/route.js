import { MUSIC_API_BASE } from "@/lib/music";

// Same-origin proxy for the music API.
//
// The public feed talks to the upstream API straight from the server, but the
// Sanity Studio's song picker runs in the browser, where a cross-origin call to
// ayotomcs.me depends on CORS headers we don't control. Routing it through here
// keeps the request same-origin and lets the response be cached once for
// everyone rather than per editor.
//
//   /api/music?time=2026-04-09T22:16:26.000Z  → what was playing then
//   /api/music?q=On%20Fye%20The%20Simps       → look a track up by name

const CACHE_SECONDS = 86400;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const time = searchParams.get("time");
  const query = searchParams.get("q");

  const upstream = time
    ? `${MUSIC_API_BASE}/api/spotify/at?time=${encodeURIComponent(time)}`
    : query
      ? `${MUSIC_API_BASE}/api/spotify/track?q=${encodeURIComponent(query)}`
      : null;

  if (!upstream) {
    return Response.json(
      { error: "Pass either ?time= (ISO instant) or ?q= (track name)." },
      { status: 400 },
    );
  }

  try {
    const res = await fetch(upstream, { next: { revalidate: CACHE_SECONDS } });
    if (!res.ok) {
      return Response.json(
        { error: `Music API responded ${res.status}.` },
        { status: 502 },
      );
    }
    return Response.json(await res.json());
  } catch {
    return Response.json({ error: "Music API unreachable." }, { status: 502 });
  }
}
