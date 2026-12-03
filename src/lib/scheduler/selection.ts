import "server-only";

import {
  MAINSTREAM_ARTISTS,
  SCHEDULER_CONFIG,
} from "@/config/scheduler";

import {
  getDeezerChartTracks,
  searchDeezerArtistTracks,
} from "@/lib/music/deezer";

import type {
  DifficultyId,
} from "@/config/difficulties";

import type {
  MusicTrack,
} from "@/lib/music/types";

import type {
  SchedulerContext,
} from "./types";

// ─────────────────────────────────────
// RANDOMISATION
// ─────────────────────────────────────

export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];

  for (
    let index = result.length - 1;
    index > 0;
    index--
  ) {
    const randomIndex = Math.floor(
      Math.random() * (index + 1)
    );

    [result[index], result[randomIndex]] = [
      result[randomIndex],
      result[index],
    ];
  }

  return result;
}

// ─────────────────────────────────────
// NORMALISATION
// ─────────────────────────────────────

export function normaliseSongName(
  value: string
): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(
      /\s*[\(\[][^)\]]*(remaster|radio edit|version|deluxe|single edit|explicit|clean)[^)\]]*[\)\]]/gi,
      ""
    )
    .replace(
      /\s+-\s+.*(?:remaster|radio edit|single edit).*$/gi,
      ""
    )
    .replace(/[^\p{L}\p{N}]/gu, "")
    .trim();
}

export function getSongKey(
  title: string,
  artist: string
): string {
  return [
    normaliseSongName(artist),
    normaliseSongName(title),
  ].join(":");
}

// ─────────────────────────────────────
// TRACK VALIDATION
// ─────────────────────────────────────

function isSuitableTrack(
  track: MusicTrack
): boolean {
  if (
    SCHEDULER_CONFIG.REQUIRE_PREVIEW &&
    !track.previewAvailable
  ) {
    return false;
  }

  if (
    !SCHEDULER_CONFIG.ALLOW_EXPLICIT &&
    track.explicit
  ) {
    return false;
  }

  if (
    track.duration <
      SCHEDULER_CONFIG.MIN_TRACK_DURATION
  ) {
    return false;
  }

  // Avoid alternative recordings and unusual edits.

  const excludedVersions =
    /\b(karaoke|instrumental|tribute|nightcore|sped up|slowed|live at|live from|8d audio|cover version)\b/i;

  if (excludedVersions.test(track.title)) {
    return false;
  }

  return true;
}

// ─────────────────────────────────────
// DISCOVER MAINSTREAM TRACKS
// ─────────────────────────────────────

export async function discoverCandidates():
  Promise<MusicTrack[]> {
  const artists = shuffle(
    MAINSTREAM_ARTISTS
  ).slice(
    0,
    SCHEDULER_CONFIG.ARTISTS_PER_RUN
  );

  const tracks: MusicTrack[] = [];

  try {
    const charts = await getDeezerChartTracks(
      SCHEDULER_CONFIG.CHART_TRACKS
    );

    tracks.push(...charts);
  } catch (error) {
    console.error(
      "Deezer chart discovery failed:",
      error
    );
  }

  // Limit concurrent requests to Deezer.

  const batchSize = 4;

  for (
    let index = 0;
    index < artists.length;
    index += batchSize
  ) {
    const batch = artists.slice(
      index,
      index + batchSize
    );

    const results = await Promise.allSettled(
      batch.map((artist) =>
        searchDeezerArtistTracks(
          artist,
          SCHEDULER_CONFIG.TRACKS_PER_ARTIST
        )
      )
    );

    for (const result of results) {
      if (result.status === "fulfilled") {
        tracks.push(...result.value);
      }
    }
  }

  // Deduplicate song recordings.

  const unique = new Map<
    string,
    MusicTrack
  >();

  for (const track of tracks) {
    if (!isSuitableTrack(track)) {
      continue;
    }

    const key = getSongKey(
      track.title,
      track.artist
    );

    const existing = unique.get(key);

    if (
      !existing ||
      track.popularity > existing.popularity
    ) {
      unique.set(key, track);
    }
  }

  return shuffle([...unique.values()]);
}

// ─────────────────────────────────────
// DATE CALCULATIONS
// ─────────────────────────────────────

function daysBetween(
  first: string,
  second: string
): number {
  return Math.abs(
    Date.parse(`${first}T00:00:00Z`) -
    Date.parse(`${second}T00:00:00Z`)
  ) / 86400000;
}

// ─────────────────────────────────────
// SELECT CANDIDATES
// ─────────────────────────────────────

export function selectCandidates(
  candidates: MusicTrack[],
  context: SchedulerContext,
  difficulty: DifficultyId,
  date: string
): MusicTrack[] {
  const usedTrackIds = new Set<string>();

  const usedSongKeys = new Set<string>();

  for (const song of context.recentSongs) {
    if (
      daysBetween(song.date, date) >=
      SCHEDULER_CONFIG.REPEAT_COOLDOWN_DAYS
    ) {
      continue;
    }

    usedTrackIds.add(song.trackId);

    usedSongKeys.add(
      getSongKey(song.title, song.artist)
    );
  }

  const usedArtists = new Set(
    context.schedule
      .filter((slot) => slot.date === date)
      .map((slot) => slot.artistId)
  );

  const minimumPopularity =
    SCHEDULER_CONFIG.MIN_POPULARITY[
      difficulty
    ];

  const eligible = candidates.filter(
    (track) =>
      !usedTrackIds.has(track.providerId) &&

      !usedSongKeys.has(
        getSongKey(
          track.title,
          track.artist
        )
      ) &&

      !usedArtists.has(track.artistId) &&

      track.popularity >= minimumPopularity
  );

  return shuffle(eligible);
}