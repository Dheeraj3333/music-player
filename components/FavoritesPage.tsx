"use client";

import { Track } from "@/lib/types";
import { TrackList } from "@/components/TrackList";

interface FavoritesPageProps {
  tracks: Track[];
  allTracks: Track[];
  currentIdx: number;
  isPlaying: boolean;
  favorites: string[];
  search: string;
  setSearch: (s: string) => void;
  onPlay: (idx: number) => void;
  onToggleFav: (id: string) => void;
  onRename: (track: Track) => void;
  onAddToPl: (track: Track) => void;
  onDelete: (id: string) => void;
}

export function FavoritesPage({
  tracks,
  allTracks,
  currentIdx,
  isPlaying,
  favorites,
  search,
  setSearch,
  onPlay,
  onToggleFav,
  onRename,
  onAddToPl,
  onDelete,
}: FavoritesPageProps) {
  return (
    <>
      <div className="mb-5">
        <h1 className="text-[22px] font-bold tracking-tight" style={{ color: "var(--text)" }}>
          Favorites
        </h1>
        <p className="text-sm mt-0.5" style={{ color: "var(--text2)" }}>
          {favorites.length} track{favorites.length !== 1 ? "s" : ""} liked
        </p>
      </div>

      <div className="mb-4">
        <input
          className="w-full rounded-lg px-3 py-1.5 text-[13px] outline-none transition-all duration-150"
          style={{
            background: "var(--surface2)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
          placeholder="Search favorites…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "var(--accent)")}
          onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "var(--border)")}
        />
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-3 opacity-30">❤️</div>
          <p className="font-medium" style={{ color: "var(--text2)" }}>No favorites yet</p>
          <p className="text-sm mt-1" style={{ color: "var(--text3)" }}>
            Click the heart icon on any track to save it here
          </p>
        </div>
      ) : tracks.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-medium" style={{ color: "var(--text2)" }}>No results for "{search}"</p>
        </div>
      ) : (
        <TrackList
          tracks={tracks}
          allTracks={allTracks}
          currentIdx={currentIdx}
          isPlaying={isPlaying}
          favorites={favorites}
          onPlay={onPlay}
          onToggleFav={onToggleFav}
          onRename={onRename}
          onAddToPl={onAddToPl}
          onDelete={onDelete}
          showNumbers
        />
      )}
    </>
  );
}