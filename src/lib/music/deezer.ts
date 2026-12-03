import "server-only";

import { z } from "zod";

import type {
  MusicTrack,
  MusicSearchResult,
  MusicSearchProvider,
} from "./types";

const DEEZER_API = "https://api.deezer.com";

const deezerTrackSchema = z.object({
  id: z.number(),
  title: z.string(),
  duration: z.number(),
  rank: z.number().optional(),
  explicit_lyrics: z.boolean().optional(),
  preview: z.string().optional(),
  link: z.string(),

  artist: z.object({
    id: z.number(),
    name: z.string(),
  }),

  album: z.object({
    id: z.number(),
    title: z.string(),
    cover_medium: z.string().optional(),
    cover_big: z.string().optional(),
  }),
});

const deezerSearchSchema = z.object({
  data: z.array(deezerTrackSchema),
  total: z.number(),
});

type DeezerTrack = z.infer<typeof deezerTrackSchema>;

function normaliseTrack(
  track: DeezerTrack
): MusicTrack {
  return {
    id: `deezer:${track.id}`,
    provider: "deezer",
    providerId: String(track.id),

    title: track.title,
    artist: track.artist.name,
    artistId: String(track.artist.id),

    album: track.album.title,

    artwork:
      track.album.cover_medium ||
      track.album.cover_big ||
      null,

    duration: track.duration,
    explicit: track.explicit_lyrics ?? false,
    popularity: track.rank ?? 0,

    previewAvailable: Boolean(track.preview),
    externalUrl: track.link,
  };
}

async function deezerRequest(
  endpoint: string,
  params?: Record<string, string>
) {
  const url = new URL(
    `${DEEZER_API}${endpoint}`
  );

  if (params) {
    Object.entries(params).forEach(
      ([key, value]) => {
        url.searchParams.set(key, value);
      }
    );
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    cache: "no-store",

    headers: {
      Accept: "application/json",
    },

    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(
      `Deezer request failed: ${response.status}`
    );
  }

  const data = await response.json();

  if (data.error) {
    throw new Error(
      data.error.message || "Deezer API error"
    );
  }

  return data;
}

export async function searchDeezer(
  query: string,
  limit = 20
): Promise<MusicSearchResult> {
  const search = query.trim();

  if (search.length < 2) {
    return {
      tracks: [],
      total: 0,
    };
  }

  const safeLimit = Math.min(
    50,
    Math.max(1, Math.floor(limit))
  );

  const response = await deezerRequest(
    "/search",
    {
      q: search,
      limit: String(safeLimit),
    }
  );

  const result = deezerSearchSchema.parse(
    response
  );

  return {
    tracks: result.data.map(normaliseTrack),
    total: result.total,
  };
}

export async function getDeezerTrack(
  trackId: string
): Promise<MusicTrack> {
  if (!/^\d+$/.test(trackId)) {
    throw new Error("Invalid Deezer track ID");
  }

  const response = await deezerRequest(
    `/track/${trackId}`
  );

  const track = deezerTrackSchema.parse(
    response
  );

  return normaliseTrack(track);
}

export const deezerProvider: MusicSearchProvider = {
  search: searchDeezer,
};

export interface DeezerPreview {
  trackId: string;
  url: string;
}

export async function getDeezerPreview(
  trackId: string
): Promise<DeezerPreview | null> {
  if (!/^\d{1,20}$/.test(trackId)) {
    throw new Error("Invalid Deezer track ID.");
  }

  const response = await deezerRequest(
    `/track/${trackId}`
  );

  const track = deezerTrackSchema.parse(
    response
  );

  if (!track.preview) {
    return null;
  }

  const url = new URL(track.preview);

  const hostname = url.hostname.toLowerCase();

  const validHost =
    hostname === "dzcdn.net" ||
    hostname.endsWith(".dzcdn.net") ||
    hostname === "deezer.com" ||
    hostname.endsWith(".deezer.com");

  if (
    url.protocol !== "https:" ||
    !validHost ||
    url.username ||
    url.password
  ) {
    throw new Error("Invalid preview URL.");
  }

  return {
    trackId: String(track.id),
    url: url.toString(),
  };
}

export async function getDeezerChartTracks(
  limit = 100
): Promise<MusicTrack[]> {
  const response = await deezerRequest(
    "/chart/0/tracks",
    {
      limit: String(
        Math.min(100, Math.max(1, limit))
      ),
    }
  );

  const result = z.object({
    data: z.array(deezerTrackSchema),
  }).parse(response);

  return result.data.map(normaliseTrack);
}

export async function searchDeezerArtistTracks(
  artist: string,
  limit = 25
): Promise<MusicTrack[]> {
  const safeArtist = artist.replaceAll('"', "");

  const result = await searchDeezer(
    `artist:"${safeArtist}"`,
    limit
  );

  const normalisedArtist =
    artist.trim().toLowerCase();

  return result.tracks.filter(
    (track) =>
      track.artist.trim().toLowerCase() ===
      normalisedArtist
  );
}