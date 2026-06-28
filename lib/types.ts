export interface Track {
  id: string;
  name: string;
  artist: string;
  cover: string;
  size?: number;
  dur?: number;
  fileType?: string;
  addedAt: number;
  /** Object URL — only valid this session */
  url?: string;
}

export interface Playlist {
  id: string;
  name: string;
  emoji: string;
  color: string;
  trackIds: string[];
  createdAt: number;
}

export type RepeatMode = "none" | "one" | "all";

export type Page = "library" | "playlists" | "favorites" | "playlist";