"use client";

import { Heart, Play, Pencil, Plus, Trash2, X } from "lucide-react";
import { cn, fmtTime, fmtSize } from "@/lib/utils";
import { Track } from "@/lib/types";

interface TrackListProps {
  tracks: Track[];
  /** Full track array to resolve globalIdx from id */
  allTracks: Track[];
  currentIdx: number;
  isPlaying: boolean;
  favorites: string[];
  onPlay: (idx: number) => void;
  onToggleFav?: (id: string) => void;
  onRename?: (track: Track) => void;
  onAddToPl?: (track: Track) => void;
  onDelete?: (id: string) => void;
  onRemoveFromPl?: (id: string) => void;
  showNumbers?: boolean;
}

function PlayingBars({ paused }: { paused: boolean }) {
  return (
    <span className="flex items-end gap-[2px] w-[14px] h-[14px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-[3px] rounded-[1px]"
          style={{
            background: "var(--accent2)",
            animation: paused
              ? "none"
              : `barAnim 0.6s ease-in-out ${i * 0.2}s infinite alternate`,
            height: paused ? "8px" : undefined,
          }}
        />
      ))}
    </span>
  );
}

export function TrackList({
  tracks,
  allTracks,
  currentIdx,
  isPlaying,
  favorites,
  onPlay,
  onToggleFav,
  onRename,
  onAddToPl,
  onDelete,
  onRemoveFromPl,
  showNumbers = true,
}: TrackListProps) {
  if (tracks.length === 0) return null;

  return (
    <div className="flex flex-col gap-0.5">
      {tracks.map((track, i) => {
        const globalIdx = allTracks.findIndex((t) => t.id === track.id);
        const active = globalIdx === currentIdx;
        const isFav = favorites.includes(track.id);

        return (
          <div
            key={track.id}
            onDoubleClick={() => onPlay(globalIdx)}
            className={cn(
              "group flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer transition-all duration-150 border",
              active
                ? "border-purple-500/20"
                : "border-transparent hover:border-transparent"
            )}
            style={
              active
                ? { background: "var(--accent-soft)" }
                : { ["--hover-bg" as string]: "var(--surface2)" }
            }
            onMouseEnter={(e) => {
              if (!active)
                (e.currentTarget as HTMLElement).style.background =
                  "var(--surface2)";
            }}
            onMouseLeave={(e) => {
              if (!active)
                (e.currentTarget as HTMLElement).style.background = "";
            }}
          >
            {/* Number / bars */}
            <div
              className="w-7 text-center shrink-0 text-xs font-mono"
              style={{ color: "var(--text3)" }}>
              {active ? (
                <PlayingBars paused={!isPlaying} />
              ) : (
                showNumbers && i + 1
              )}
            </div>

            {/* Cover */}
            <div
              className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center text-base"
              style={{ background: "var(--surface3)" }}>
              {track.cover}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p
                className="text-[13px] font-medium truncate"
                style={{ color: active ? "var(--accent2)" : "var(--text)" }}>
                {track.name}
              </p>
              <p className="text-xs truncate" style={{ color: "var(--text2)" }}>
                {track.artist}
                {track.size && (
                  <span className="ml-2 opacity-50">{fmtSize(track.size)}</span>
                )}
              </p>
            </div>

            {/* Duration */}
            {track.dur && (
              <span
                className="text-xs shrink-0 font-mono"
                style={{ color: "var(--text3)" }}>
                {fmtTime(track.dur)}
              </span>
            )}

            {/* Actions */}
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0">
              {onToggleFav && (
                <ActionBtn
                  title={isFav ? "Remove from favorites" : "Add to favorites"}
                  onClick={() => onToggleFav(track.id)}
                  style={{ color: isFav ? "#f43f5e" : "var(--text2)" }}>
                  <Heart size={12} fill={isFav ? "#f43f5e" : "none"} />
                </ActionBtn>
              )}
              <ActionBtn title="Play" onClick={() => onPlay(globalIdx)}>
                <Play size={12} />
              </ActionBtn>
              {onRename && (
                <ActionBtn title="Edit info" onClick={() => onRename(track)}>
                  <Pencil size={12} />
                </ActionBtn>
              )}
              {onAddToPl && (
                <ActionBtn
                  title="Add to playlist"
                  onClick={() => onAddToPl(track)}>
                  <Plus size={12} />
                </ActionBtn>
              )}
              {onRemoveFromPl && (
                <ActionBtn
                  title="Remove from playlist"
                  danger
                  onClick={() => onRemoveFromPl(track.id)}>
                  <X size={12} />
                </ActionBtn>
              )}
              {onDelete && (
                <ActionBtn
                  title="Delete track"
                  danger
                  onClick={() => {
                    if (confirm("Delete this track?")) onDelete(track.id);
                  }}>
                  <Trash2 size={12} />
                </ActionBtn>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ActionBtn({
  children,
  title,
  onClick,
  danger,
  style,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  danger?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <button
      title={title}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="w-[26px] h-[26px] rounded-md flex items-center justify-center transition-all duration-150"
      style={{
        background: "var(--surface3)",
        border: "1px solid var(--border2)",
        color: "var(--text2)",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (danger)
          (e.currentTarget as HTMLElement).style.color = "var(--danger)";
      }}
      onMouseLeave={(e) => {
        if (danger && !style?.color)
          (e.currentTarget as HTMLElement).style.color = "var(--text2)";
      }}>
      {children}
    </button>
  );
}