"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Playlist, Track } from "@/lib/types";
import { TrackList } from "@/components/TrackList";

interface PlaylistDetailPageProps {
  playlist: Playlist;
  tracks: Track[];
  allTracks: Track[];
  currentIdx: number;
  isPlaying: boolean;
  favorites: string[];
  search: string;
  setSearch: (s: string) => void;
  onPlay: (idx: number) => void;
  onToggleFav: (id: string) => void;
  onRemoveFromPl: (trackId: string) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function PlaylistDetailPage({
  playlist,
  tracks,
  allTracks,
  currentIdx,
  isPlaying,
  favorites,
  search,
  setSearch,
  onPlay,
  onToggleFav,
  onRemoveFromPl,
  onEdit,
  onDelete,
}: PlaylistDetailPageProps) {
  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-4 mb-5">
        <div
          className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl shrink-0"
          style={{ background: `${playlist.color}22` }}>
          {playlist.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <h1
            className="text-[22px] font-bold tracking-tight truncate"
            style={{ color: "var(--text)" }}>
            {playlist.name}
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text2)" }}>
            {playlist.trackIds.length} tracks
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={onEdit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
            style={{
              background: "var(--surface2)",
              color: "var(--text2)",
              border: "1px solid var(--border)",
            }}>
            <Pencil size={13} /> Edit
          </button>
          <button
            onClick={() => { if (confirm("Delete this playlist?")) onDelete(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
            style={{
              background: "rgba(239,68,68,0.1)",
              color: "var(--danger)",
              border: "1px solid rgba(239,68,68,0.2)",
            }}>
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          className="w-full rounded-lg px-3 py-1.5 text-[13px] outline-none transition-all duration-150"
          style={{
            background: "var(--surface2)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
          placeholder="Search in playlist…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "var(--accent)")}
          onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "var(--border)")}
        />
      </div>

      {tracks.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-3 opacity-30">{playlist.emoji}</div>
          <p className="font-medium" style={{ color: "var(--text2)" }}>
            {search ? `No results for "${search}"` : "Playlist is empty"}
          </p>
          {!search && (
            <p className="text-sm mt-1" style={{ color: "var(--text3)" }}>
              Go to Library and use the + button to add tracks here
            </p>
          )}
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
          onRemoveFromPl={onRemoveFromPl}
          showNumbers
        />
      )}
    </>
  );
}