"use client";

import { Music, Heart, ListMusic, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Page, Playlist } from "@/lib/types";

interface SidebarProps {
  page: Page;
  selectedPl: string | null;
  playlists: Playlist[];
  trackCount: number;
  favoriteCount: number;
  onNav: (page: Page, plId?: string) => void;
  onNewPlaylist: () => void;
}

export function Sidebar({
  page,
  selectedPl,
  playlists,
  trackCount,
  favoriteCount,
  onNav,
  onNewPlaylist,
}: SidebarProps) {
  return (
    <aside className="w-55 shrink-0 flex flex-col overflow-y-auto border-r"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      {/* Library section */}
      <div className="px-2 pt-3 pb-1">
        <p className="text-[10px] font-bold tracking-[1.5px] uppercase mb-2 px-2"
          style={{ color: "var(--text3)" }}>Library</p>

        <NavItem
          icon={<Music size={15} />}
          label="All tracks"
          count={trackCount}
          active={page === "library"}
          onClick={() => onNav("library")}
        />
        <NavItem
          icon={<Heart size={15} />}
          label="Favorites"
          count={favoriteCount}
          active={page === "favorites"}
          onClick={() => onNav("favorites")}
        />
      </div>

      {/* Playlists section */}
      <div className="px-2 pt-3 pb-1 flex-1">
        <p className="text-[10px] font-bold tracking-[1.5px] uppercase mb-2 px-2"
          style={{ color: "var(--text3)" }}>Playlists</p>

        {playlists.map((pl) => (
          <NavItem
            key={pl.id}
            icon={<span className="text-base leading-none">{pl.emoji}</span>}
            label={pl.name}
            count={pl.trackIds.length}
            active={page === "playlist" && selectedPl === pl.id}
            onClick={() => onNav("playlist", pl.id)}
          />
        ))}

        <button
          onClick={onNewPlaylist}
          className="flex items-center gap-2.5 w-full text-left px-2.5 py-2 rounded-lg text-sm transition-all duration-150 hover:opacity-80"
          style={{ color: "var(--accent2)" }}>
          <Plus size={14} />
          New playlist
        </button>
      </div>
    </aside>
  );
}

function NavItem({
  icon,
  label,
  count,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 w-full text-left px-2.5 py-2 rounded-lg text-sm transition-all duration-150 mb-0.5",
        active
          ? "text-[var(--accent2)]"
          : "text-[var(--text2)] hover:text-[var(--text)] hover:bg-[var(--surface2)]"
      )}
      style={active ? { background: "var(--accent-soft)" } : {}}
    >
      <span className="shrink-0 opacity-80">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      <span
        className="text-[11px] px-1.5 py-0.5 rounded-full shrink-0"
        style={{ background: "var(--surface3)", color: "var(--text3)" }}>
        {count}
      </span>
    </button>
  );
}