"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { set, unset, useClient, useFormValue } from "sanity";
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Spinner,
  Stack,
  Text,
} from "@sanity/ui";
import { exifToWallClock, utcFromWallTime } from "../../lib/photoTime";
import { MAX_DIFF_MINUTES } from "../../lib/music";

// Custom input for the `track` field.
//
// An entry can hold several images, each shot at its own moment, so there is no
// single answer to "what was playing" — there's one per image. This reads the
// EXIF timestamp off every uploaded image, asks what was playing at each of
// those instants, and lets the editor choose which one the entry carries.
//
// Picking stores the whole resolved track, not a name to search for later, so
// the published card never depends on a lookup succeeding a second time.

const API_VERSION = "2024-01-01";

// Asset ids of every image on the document, in display order, so a suggestion
// can be traced back to the image it came from.
function imageAssetIds(images, legacyImage) {
  const ids = [];
  (images || []).forEach((image) => {
    const ref = image?.asset?._ref;
    if (ref) ids.push(ref);
  });
  const legacyRef = legacyImage?.asset?._ref;
  if (legacyRef && !ids.includes(legacyRef)) ids.push(legacyRef);
  return ids;
}

function thumbFor(url) {
  return url ? `${url}?w=96&h=96&fit=crop&auto=format` : null;
}

// "12 min before the shot" reads better than a raw minute count.
function proximityLabel(track) {
  if (typeof track?.diffMinutes !== "number") return null;
  const mins = Math.round(track.diffMinutes);
  const when = track.direction === "before" ? "before" : "after";
  if (mins === 0) return "playing at that exact moment";
  if (mins < 60) return `${mins} min ${when} the shot`;
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  return rest
    ? `${hours}h ${rest}m ${when} the shot`
    : `${hours}h ${when} the shot`;
}

// Only the parts worth keeping — the API's response also carries lookup
// bookkeeping (diffMinutes, direction) that means nothing once stored.
function toStoredTrack(track) {
  return {
    title: track.title,
    artists: track.artists,
    album: track.album,
    albumArtUrl: track.albumArtUrl,
    songUrl: track.songUrl,
    trackId: track.trackId,
    lyricsSnippet: track.lyricsSnippet,
  };
}

function TrackRow({ track, thumb, position, children }) {
  return (
    <Flex align="center" gap={3}>
      {thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumb}
          alt={`Image ${position}`}
          width={40}
          height={40}
          style={{ borderRadius: 3, objectFit: "cover", flexShrink: 0 }}
        />
      )}
      {track.albumArtUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={track.albumArtUrl}
          alt={track.album || track.title}
          width={40}
          height={40}
          style={{ borderRadius: 3, objectFit: "cover", flexShrink: 0 }}
        />
      )}
      <Box flex={1} style={{ minWidth: 0 }}>
        <Stack space={2}>
          <Text size={1} weight="medium" textOverflow="ellipsis">
            {track.title}
          </Text>
          <Text size={1} muted textOverflow="ellipsis">
            {track.artists}
          </Text>
          {children}
        </Stack>
      </Box>
    </Flex>
  );
}

export default function SongPicker(props) {
  const { value, onChange } = props;

  const client = useClient({ apiVersion: API_VERSION });
  const images = useFormValue(["images"]);
  const legacyImage = useFormValue(["image"]);

  // One string identifies the current set of images, so the lookup reruns when
  // an image is added or removed but not on every keystroke in another field.
  const assetIdsKey = useMemo(
    () => imageAssetIds(images, legacyImage).join("|"),
    [images, legacyImage],
  );

  // Bumped by "Try again" to rerun the effect after a failure.
  const [attempt, setAttempt] = useState(0);

  const [request, setRequest] = useState(() => ({
    key: assetIdsKey,
    attempt: 0,
    status: assetIdsKey ? "loading" : "idle",
    candidates: [],
    error: null,
  }));

  // Reacting to changed inputs by adjusting state during render, rather than in
  // an effect — this way the spinner shows on the same render that the image
  // list changed, with no flash of the previous entry's results.
  if (request.key !== assetIdsKey || request.attempt !== attempt) {
    setRequest({
      key: assetIdsKey,
      attempt,
      status: assetIdsKey ? "loading" : "idle",
      candidates: [],
      error: null,
    });
  }

  useEffect(() => {
    if (!assetIdsKey) return undefined;
    const ids = assetIdsKey.split("|");
    let cancelled = false;

    (async () => {
      try {
        const assets = await client.fetch(
          `*[_id in $ids]{
            _id,
            url,
            metadata { exif { DateTimeOriginal, CreateDate, OffsetTimeOriginal } }
          }`,
          { ids },
        );

        const byId = new Map(assets.map((asset) => [asset._id, asset]));

        const resolved = await Promise.all(
          ids.map(async (id, index) => {
            const asset = byId.get(id);
            const exif = asset?.metadata?.exif;
            const wallClock = exifToWallClock(
              exif?.DateTimeOriginal || exif?.CreateDate,
            );
            const musicTime = wallClock
              ? utcFromWallTime(wallClock, exif?.OffsetTimeOriginal)
              : null;

            const base = {
              key: `${id}-${index}`,
              position: index + 1,
              thumb: thumbFor(asset?.url),
            };

            if (!musicTime) {
              return {
                ...base,
                track: null,
                reason: "no timestamp on the file",
              };
            }

            try {
              const res = await fetch(
                `/api/music?time=${encodeURIComponent(musicTime)}`,
              );
              if (!res.ok) {
                return { ...base, track: null, reason: "lookup failed" };
              }

              const data = await res.json();
              const closest = data?.closest;
              if (!closest) {
                return { ...base, track: null, reason: "nothing playing" };
              }
              if (closest.diffMinutes > MAX_DIFF_MINUTES) {
                return { ...base, track: null, reason: "nothing playing nearby" };
              }
              return { ...base, track: closest, reason: null };
            } catch {
              return { ...base, track: null, reason: "lookup failed" };
            }
          }),
        );

        if (cancelled) return;
        setRequest((previous) => ({
          ...previous,
          status: "ready",
          candidates: resolved,
        }));
      } catch (err) {
        if (cancelled) return;
        setRequest((previous) => ({
          ...previous,
          status: "error",
          error: err?.message || "Could not read those images.",
        }));
      }
    })();

    // A slow response for a previous set of images must not land on top of the
    // current one.
    return () => {
      cancelled = true;
    };
  }, [assetIdsKey, attempt, client]);

  const { status, candidates, error } = request;
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const handlePick = useCallback(
    (track) => onChange(set(toStoredTrack(track))),
    [onChange],
  );

  const handleClear = useCallback(() => onChange(unset()), [onChange]);

  const withTracks = candidates.filter((candidate) => candidate.track);
  const withoutTracks = candidates.filter((candidate) => !candidate.track);
  const hasSelection = Boolean(value?.title);

  return (
    <Stack space={3}>
      {hasSelection && (
        <Card padding={3} radius={2} tone="positive" border>
          <Stack space={3}>
            <Flex align="center" justify="space-between">
              <Badge tone="positive" fontSize={0}>
                On this entry
              </Badge>
              <Button
                text="Remove"
                mode="bleed"
                fontSize={1}
                padding={2}
                onClick={handleClear}
              />
            </Flex>
            <TrackRow track={value} />
          </Stack>
        </Card>
      )}

      {status === "loading" && (
        <Card padding={3} radius={2} tone="transparent">
          <Flex align="center" gap={3}>
            <Spinner muted />
            <Text size={1} muted>
              Checking what was playing when each image was taken…
            </Text>
          </Flex>
        </Card>
      )}

      {status === "error" && (
        <Card padding={3} radius={2} tone="critical">
          <Stack space={3}>
            <Text size={1}>{error}</Text>
            <Button
              text="Try again"
              mode="ghost"
              fontSize={1}
              padding={2}
              onClick={reload}
            />
          </Stack>
        </Card>
      )}

      {status === "idle" && (
        <Text size={1} muted>
          Upload an image and the song playing when you took it shows up here.
        </Text>
      )}

      {status === "ready" && withTracks.length > 0 && (
        <Stack space={2}>
          <Text size={1} muted weight="medium">
            {candidates.length === 1
              ? "From your image"
              : `From your ${candidates.length} images`}
          </Text>

          {withTracks.map((candidate) => {
            const isSelected =
              hasSelection && value.trackId === candidate.track.trackId;
            const proximity = proximityLabel(candidate.track);
            return (
              <Card
                key={candidate.key}
                padding={2}
                radius={2}
                tone={isSelected ? "positive" : "transparent"}
                border
                style={{ cursor: isSelected ? "default" : "pointer" }}
                onClick={
                  isSelected ? undefined : () => handlePick(candidate.track)
                }
              >
                <TrackRow
                  track={candidate.track}
                  thumb={candidate.thumb}
                  position={candidate.position}
                >
                  <Text size={0} muted>
                    Image {candidate.position}
                    {proximity ? ` · ${proximity}` : ""}
                    {isSelected ? " · using this" : ""}
                  </Text>
                </TrackRow>
              </Card>
            );
          })}
        </Stack>
      )}

      {status === "ready" && withTracks.length === 0 && candidates.length > 0 && (
        <Card padding={3} radius={2} tone="caution">
          <Text size={1}>
            Nothing turned up for these images — either nothing was playing
            within {MAX_DIFF_MINUTES / 60} hours of when they were taken, or the
            files carry no timestamp. Use the field below to name a song
            instead.
          </Text>
        </Card>
      )}

      {status === "ready" &&
        withoutTracks.length > 0 &&
        withTracks.length > 0 && (
          <Text size={0} muted>
            {withoutTracks.length === 1
              ? "1 image"
              : `${withoutTracks.length} images`}{" "}
            had nothing to suggest (
            {withoutTracks.map((candidate) => candidate.reason).join(", ")}).
          </Text>
        )}
    </Stack>
  );
}
