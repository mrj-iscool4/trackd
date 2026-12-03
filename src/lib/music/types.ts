export type MusicProvider =
  | "deezer"
  | "storage"
  | "external";

export interface MusicTrack {
  id: string;
  provider: MusicProvider;
  providerId: string;

  title: string;
  artist: string;
  artistId: string;

  album: string;
  artwork: string | null;

  duration: number;
  explicit: boolean;
  popularity: number;

  previewAvailable: boolean;
  externalUrl: string;
}

export interface MusicSearchResult {
  tracks: MusicTrack[];
  total: number;
}

export interface MusicSearchProvider {
  search(
    query: string,
    limit?: number
  ): Promise<MusicSearchResult>;
}