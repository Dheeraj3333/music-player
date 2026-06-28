"use client";

import { Track, Playlist } from "@/lib/types";
import { fmtTime } from "@/lib/utils";
import { TrackList } from "@/components/TrackList";
import { UploadZone } from "@/components/UploadZone";

interface LibraryPageProps {
  tracks: Track[];
  allTracks: Track[];
  currentIdx: number;
  isPlaying: boolean;
  favorites: string[];
  playlists: Playlist[];
  search: string;
  setSearch: (s: string) => void;
  onFiles: (files: FileList) => void;
  onPlay: (idx: number) => void;
  onToggleFav: (id: string) => void;
  onRename: (track: Track) => void;
  onAddToPl: (track: Track) => void;
  onDelete: (id: string) => void;
}

export function LibraryPage({
  tracks,
  allTracks,
  currentIdx,
  isPlaying,
  favorites,
  playlists,
  search,
  setSearch,
  onFiles,
  onPlay,
  onToggleFav,
  onRename,
  onAddToPl,
  onDelete,
}: LibraryPageProps) {
  const totalDur = allTracks.reduce((a, t) => a + (t.dur ?? 0), 0);
  const artists = new Set(allTracks.map((t) => t.artist)).size;

  return (
    <>
      <div className="mb-5">
        <h1 className="text-[22px] font-bold tracking-tight" style={{ color: "var(--text)" }}>
          Library
        </h1>
        <p className="text-sm mt-0.5" style={{ color: "var(--text2)" }}>
          {allTracks.length} tracks · {fmtTime(totalDur)} total
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { val: allTracks.length, lbl: "Tracks" },
          { val: artists, lbl: "Artists" },
          { val: favorites.length, lbl: "Favorites" },
          { val: playlists.length, lbl: "Playlists" },
        ].map(({ val, lbl }) => (
          <div
            key={lbl}
            className="rounded-xl p-3"
            style={{ background: "var(--surface2)", border: "1px solid var(--border)" }}>
            <div className="text-xl font-bold" style={{ color: "var(--text)" }}>{val}</div>
            <div className="text-[11px] mt-0.5" style={{ color: "var(--text3)" }}>{lbl}</div>
          </div>
        ))}
      </div>

      <UploadZone onFiles={onFiles} />

      {/* Search */}
      <div className="flex gap-2 mb-4">
        <input
          className="flex-1 rounded-lg px-3 py-1.5 text-[13px] outline-none transition-all duration-150"
          style={{
            background: "var(--surface2)",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
          placeholder="Search tracks, artists…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={(e) => ((e.target as HTMLElement).style.borderColor = "var(--accent)")}
          onBlur={(e) => ((e.target as HTMLElement).style.borderColor = "var(--border)")}
        />
      </div>

      {allTracks.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-3 opacity-30">🎵</div>
          <p className="font-medium" style={{ color: "var(--text2)" }}>No tracks yet</p>
          <p className="text-sm mt-1" style={{ color: "var(--text3)" }}>
            Import audio files using the zone above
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