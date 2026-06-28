"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Playlist } from "@/lib/types";

interface PlaylistsPageProps {
  playlists: Playlist[];
  onCreate: () => void;
  onOpen: (id: string) => void;
  onEdit: (pl: Playlist) => void;
  onDelete: (id: string) => void;
}

export function PlaylistsPage({
  playlists,
  onCreate,
  onOpen,
  onEdit,
  onDelete,
}: PlaylistsPageProps) {
  return (
    <>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight" style={{ color: "var(--text)" }}>
            Playlists
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text2)" }}>
            {playlists.length} playlist{playlists.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={onCreate}
          className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-white transition-all duration-150 hover:opacity-90"
          style={{ background: "var(--accent)", border: "none" }}>
          + New playlist
        </button>
      </div>

      {playlists.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-3 opacity-30">📋</div>
          <p className="font-medium" style={{ color: "var(--text2)" }}>No playlists yet</p>
          <p className="text-sm mt-1" style={{ color: "var(--text3)" }}>
            Create a playlist to organise your music
          </p>
        </div>
      ) : (
        <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px,1fr))" }}>
          {playlists.map((pl) => (
            <PlaylistCard
              key={pl.id}
              pl={pl}
              onClick={() => onOpen(pl.id)}
              onEdit={() => onEdit(pl)}
              onDelete={() => onDelete(pl.id)}
            />
          ))}
        </div>
      )}
    </>
  );
}

function PlaylistCard({
  pl,
  onClick,
  onEdit,
  onDelete,
}: {
  pl: Playlist;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="group rounded-xl p-3.5 cursor-pointer transition-all duration-150"
      style={{
        background: "var(--surface2)",
        border: "1px solid var(--border)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = "var(--surface3)";
        (e.currentTarget as HTMLElement).style.borderColor = "var(--border2)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = "var(--surface2)";
        (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
        (e.currentTarget as HTMLElement).style.transform = "";
      }}>
      <div
        className="w-full aspect-square rounded-lg mb-2.5 flex items-center justify-center text-3xl"
        style={{ background: `${pl.color}22` }}>
        {pl.emoji}
      </div>
      <p className="text-[13px] font-semibold truncate" style={{ color: "var(--text)" }}>
        {pl.name}
      </p>
      <p className="text-[11px] mt-0.5" style={{ color: "var(--text3)" }}>
        {pl.trackIds.length} tracks
      </p>
      <div
        className="flex gap-1.5 mt-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
        onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onEdit}
          className="flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all duration-150"
          style={{ background: "var(--surface3)", color: "var(--text2)", border: "1px solid var(--border2)" }}>
          <Pencil size={11} /> Edit
        </button>
        <button
          onClick={() => { if (confirm("Delete this playlist?")) onDelete(); }}
          className="flex items-center gap-1 px-2 py-1 rounded-md text-xs transition-all duration-150"
          style={{
            background: "rgba(239,68,68,0.1)",
            color: "var(--danger)",
            border: "1px solid rgba(239,68,68,0.2)",
          }}>
          <Trash2 size={11} /> Delete
        </button>
      </div>
    </div>
  );
}