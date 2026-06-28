"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Track, Playlist, Page } from "@/lib/types";
import {
  fileToTrack, loadPersistedState, persistState, randomPlColor,
} from "@/lib/utils";
import { loadFromStoredDirectories, pickAndSaveDirectory, isFileSystemAccessSupported } from "@/lib/fileSystem";
import { usePlayer } from "@/lib/usePlayer";

import { Sidebar } from "@/components/Sidebar";
import { PlayerBar } from "@/components/PlayerBar";
import { LibraryPage } from "@/components/LibraryPage";
import { PlaylistsPage } from "@/components/PlaylistsPage";
import { PlaylistDetailPage } from "@/components/PlaylistDetailPage";
import { FavoritesPage } from "@/components/FavoritesPage";
import {
  ModalPlaylist, ModalRenameTrack, ModalAddToPlaylist,
  PlaylistFormData, TrackFormData,
} from "@/components/Modals";

/* ── Waveform animation ── */
function useWaveform(playing: boolean) {
  const [vals, setVals] = useState<number[]>(Array(18).fill(4));
  useEffect(() => {
    if (!playing) { setVals(Array(18).fill(4)); return; }
    const id = setInterval(
      () => setVals(Array(18).fill(0).map(() => Math.random() * 20 + 4)),
      120
    );
    return () => clearInterval(id);
  }, [playing]);
  return vals;
}

/* ─────────────────────────── */
export default function MusicPlayer() {
  const saved = loadPersistedState();

  const [tracks, setTracks] = useState<Track[]>(saved?.tracks ?? []);
  const [playlists, setPlaylists] = useState<Playlist[]>(saved?.playlists ?? []);
  const [favorites, setFavorites] = useState<string[]>(saved?.favorites ?? []);

  const [page, setPage] = useState<Page>("library");
  const [selectedPl, setSelectedPl] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  /* Modals */
  type ModalType = "newPl" | "editPl" | "renameTr" | "addToPl" | null;
  const [modal, setModal] = useState<ModalType>(null);
  const [plForm, setPlForm] = useState<PlaylistFormData>({ name: "", emoji: "🎵" });
  const [trForm, setTrForm] = useState<TrackFormData>({ id: "", name: "", artist: "" });
  const [addPlTrackId, setAddPlTrackId] = useState<string>("");
  const [checkedPls, setCheckedPls] = useState<string[]>([]);

  /* Player */
  const player = usePlayer(tracks);
  const waveVals = useWaveform(player.isPlaying);

  /* Load stored file handles on app startup */
  useEffect(() => {
    loadFromStoredDirectories().then((storedTracks) => {
      if (storedTracks.length > 0) {
        // Merge stored tracks with saved state
        setTracks((prevTracks) => {
          const trackIds = new Set(prevTracks.map((t) => t.id));
          
          // Update existing tracks with their URLs from stored directories
          const updated = prevTracks.map((t) => {
            const stored = storedTracks.find((s) => s.id === t.id);
            return stored ? { ...t, url: stored.url } : t;
          });
          
          // Add any new tracks from stored directories
          const newStored = storedTracks.filter((nt) => !trackIds.has(nt.id));
          return [...updated, ...newStored];
        });
      }
    }).catch((error) => {
      console.error("Failed to load stored directories:", error);
    });
  }, []);

  /* Persist on changes */
  useEffect(() => {
    persistState({
      tracks: tracks.map(({ url: _url, ...rest }) => rest),
      playlists,
      favorites,
    });
  }, [tracks, playlists, favorites]);

  /* Build queue whenever page/playlist/tracks change */
  useEffect(() => {
    let q: number[];
    if (page === "playlist" && selectedPl) {
      const pl = playlists.find((p) => p.id === selectedPl);
      q = (pl?.trackIds ?? [])
        .map((id) => tracks.findIndex((t) => t.id === id))
        .filter((i) => i >= 0);
    } else if (page === "favorites") {
      q = tracks.map((_, i) => i).filter((i) => favorites.includes(tracks[i].id));
    } else {
      q = tracks.map((_, i) => i);
    }
    player.setQueue(q);
  }, [page, selectedPl, tracks, playlists, favorites]);

  /* ── Nav ── */
  function nav(p: Page, plId?: string) {
    setPage(p);
    setSearch("");
    if (plId) setSelectedPl(plId);
  }

  /* ── Import ── */
  const importFiles = useCallback(
    (files: FileList) => {
      const newTracks: Track[] = [];
      Array.from(files).forEach((file) => {
        if (
          !file.type.startsWith("audio/") &&
          !/\.(mp3|wav|ogg|flac|m4a|aac|opus)$/i.test(file.name)
        )
          return;
        newTracks.push(fileToTrack(file));
      });
      if (!newTracks.length) { alert("No valid audio files found."); return; }
      setTracks((prev) => [...prev, ...newTracks]);
    },
    []
  );

  /* ── Import from Directory (File System Access API) ── */
  const importFromDirectory = useCallback(async () => {
    if (!isFileSystemAccessSupported()) {
      alert("Your browser doesn't support persistent file access. Please use the Import button to add files.");
      return;
    }

    try {
      const newTracks = await pickAndSaveDirectory();
      if (newTracks.length > 0) {
        setTracks((prev) => [...prev, ...newTracks]);
      }
    } catch (error) {
      if ((error as Error).message.includes("AbortError") || (error as Error).name === "AbortError") {
        // User cancelled the picker
        return;
      }
      console.error("Failed to import from directory:", error);
      alert("Failed to access the directory. Please try again.");
    }
  }, []);

  /* ── Track CRUD ── */
  function deleteTrack(id: string) {
    const idx = tracks.findIndex((t) => t.id === id);
    if (idx === player.currentIdx) {
      player.audioRef.current?.pause();
      player.setIsPlaying(false);
      player.setCurrentIdx(-1);
    }
    setTracks((prev) => prev.filter((t) => t.id !== id));
    setPlaylists((prev) =>
      prev.map((p) => ({ ...p, trackIds: p.trackIds.filter((tid) => tid !== id) }))
    );
    setFavorites((prev) => prev.filter((fid) => fid !== id));
  }

  function renameTrack(id: string, name: string, artist: string) {
    setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, name, artist } : t)));
  }

  function toggleFav(id: string) {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }

  /* ── Playlist CRUD ── */
  function createPlaylist(name: string, emoji: string) {
    setPlaylists((prev) => [
      ...prev,
      {
        id: "pl_" + Date.now(),
        name,
        emoji,
        color: randomPlColor(prev.length),
        trackIds: [],
        createdAt: Date.now(),
      },
    ]);
  }

  function updatePlaylist(id: string, name: string, emoji: string) {
    setPlaylists((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name, emoji } : p))
    );
  }

  function deletePlaylist(id: string) {
    setPlaylists((prev) => prev.filter((p) => p.id !== id));
    if (selectedPl === id) { setSelectedPl(null); setPage("library"); }
  }

  function addToPlaylists(trackId: string, plIds: string[]) {
    setPlaylists((prev) =>
      prev.map((p) =>
        plIds.includes(p.id) && !p.trackIds.includes(trackId)
          ? { ...p, trackIds: [...p.trackIds, trackId] }
          : p
      )
    );
  }

  function removeFromPlaylist(plId: string, trackId: string) {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === plId ? { ...p, trackIds: p.trackIds.filter((tid) => tid !== trackId) } : p
      )
    );
  }

  /* ── Filtered track list for current view ── */
  const filteredTracks = useMemo(() => {
    let list = tracks;
    if (page === "favorites")
      list = tracks.filter((t) => favorites.includes(t.id));
    if (page === "playlist" && selectedPl) {
      const pl = playlists.find((p) => p.id === selectedPl);
      list = (pl?.trackIds ?? [])
        .map((id) => tracks.find((t) => t.id === id))
        .filter(Boolean) as Track[];
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q)
      );
    }
    return list;
  }, [tracks, page, selectedPl, playlists, favorites, search]);

  const currentTrack = player.currentIdx >= 0 ? tracks[player.currentIdx] : null;

  /* ─── Render ─── */
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top bar */}
      <header
        className="h-[52px] shrink-0 flex items-center gap-6 px-4"
        style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
        <span
          className="text-[15px] font-bold tracking-tight"
          style={{ color: "var(--text)" }}>
          wave<span style={{ color: "var(--accent2)" }}>line</span>
        </span>
        <nav className="flex gap-0.5">
          {(
            [
              ["library", "🎵 Library"],
              ["playlists", "📋 Playlists"],
              ["favorites", "❤️ Favorites"],
            ] as [Page, string][]
          ).map(([p, label]) => (
            <button
              key={p}
              onClick={() => nav(p)}
              className="px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150"
              style={
                page === p
                  ? { background: "var(--accent-soft)", color: "var(--accent2)", border: "none" }
                  : { background: "none", color: "var(--text2)", border: "none" }
              }
              onMouseEnter={(e) => {
                if (page !== p) {
                  (e.currentTarget as HTMLElement).style.color = "var(--text)";
                  (e.currentTarget as HTMLElement).style.background = "var(--surface2)";
                }
              }}
              onMouseLeave={(e) => {
                if (page !== p) {
                  (e.currentTarget as HTMLElement).style.color = "var(--text2)";
                  (e.currentTarget as HTMLElement).style.background = "none";
                }
              }}>
              {label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex gap-2">
          {isFileSystemAccessSupported() && (
            <button
              onClick={importFromDirectory}
              className="cursor-pointer px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150"
              style={{
                background: "var(--accent-soft)",
                color: "var(--accent2)",
                border: "1px solid var(--accent2)",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.opacity = "0.8";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.opacity = "1";
              }}>
              📁 Open Folder
            </button>
          )}
          <label
            className="cursor-pointer px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150"
            style={{
              background: "var(--surface2)",
              color: "var(--text2)",
              border: "1px solid var(--border2)",
            }}>
            + Import
            <input
              type="file"
              accept="audio/*,.mp3,.wav,.ogg,.flac,.m4a,.aac,.opus"
              multiple
              className="hidden"
              onChange={(e) => { if (e.target.files?.length) importFiles(e.target.files); e.target.value = ""; }}
            />
          </label>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          page={page}
          selectedPl={selectedPl}
          playlists={playlists}
          trackCount={tracks.length}
          favoriteCount={favorites.length}
          onNav={nav}
          onNewPlaylist={() => { setPlForm({ name: "", emoji: "🎵" }); setModal("newPl"); }}
        />

        <main className="flex-1 overflow-y-auto p-5">
          {page === "library" && (
            <LibraryPage
              tracks={filteredTracks}
              allTracks={tracks}
              currentIdx={player.currentIdx}
              isPlaying={player.isPlaying}
              favorites={favorites}
              playlists={playlists}
              search={search}
              setSearch={setSearch}
              onFiles={importFiles}
              onPlay={player.playTrack}
              onToggleFav={toggleFav}
              onRename={(t) => { setTrForm({ id: t.id, name: t.name, artist: t.artist }); setModal("renameTr"); }}
              onAddToPl={(t) => { setAddPlTrackId(t.id); setCheckedPls([]); setModal("addToPl"); }}
              onDelete={deleteTrack}
            />
          )}
          {page === "playlists" && (
            <PlaylistsPage
              playlists={playlists}
              onCreate={() => { setPlForm({ name: "", emoji: "🎵" }); setModal("newPl"); }}
              onOpen={(id) => nav("playlist", id)}
              onEdit={(pl) => { setPlForm({ name: pl.name, emoji: pl.emoji }); setModal("editPl"); setSelectedPl(pl.id); }}
              onDelete={deletePlaylist}
            />
          )}
          {page === "favorites" && (
            <FavoritesPage
              tracks={filteredTracks}
              allTracks={tracks}
              currentIdx={player.currentIdx}
              isPlaying={player.isPlaying}
              favorites={favorites}
              search={search}
              setSearch={setSearch}
              onPlay={player.playTrack}
              onToggleFav={toggleFav}
              onRename={(t) => { setTrForm({ id: t.id, name: t.name, artist: t.artist }); setModal("renameTr"); }}
              onAddToPl={(t) => { setAddPlTrackId(t.id); setCheckedPls([]); setModal("addToPl"); }}
              onDelete={deleteTrack}
            />
          )}
          {page === "playlist" && selectedPl && (() => {
            const pl = playlists.find((p) => p.id === selectedPl);
            if (!pl) return null;
            return (
              <PlaylistDetailPage
                playlist={pl}
                tracks={filteredTracks}
                allTracks={tracks}
                currentIdx={player.currentIdx}
                isPlaying={player.isPlaying}
                favorites={favorites}
                search={search}
                setSearch={setSearch}
                onPlay={player.playTrack}
                onToggleFav={toggleFav}
                onRemoveFromPl={(trackId) => removeFromPlaylist(pl.id, trackId)}
                onEdit={() => { setPlForm({ name: pl.name, emoji: pl.emoji }); setModal("editPl"); }}
                onDelete={() => deletePlaylist(pl.id)}
              />
            );
          })()}
        </main>
      </div>

      {/* Player */}
      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={player.isPlaying}
        progress={player.progress}
        duration={player.duration}
        volume={player.volume}
        shuffle={player.shuffle}
        repeat={player.repeat}
        isFav={!!currentTrack && favorites.includes(currentTrack.id)}
        waveVals={waveVals}
        onTogglePlay={player.togglePlay}
        onNext={player.next}
        onPrev={player.prev}
        onSeek={player.seekTo}
        onVolume={player.setVolume}
        onToggleShuffle={() => player.setShuffle((s) => !s)}
        onCycleRepeat={player.cycleRepeat}
        onToggleFav={() => currentTrack && toggleFav(currentTrack.id)}
      />

      {/* Modals */}
      {modal === "newPl" && (
        <ModalPlaylist
          data={plForm}
          setData={setPlForm}
          onClose={() => setModal(null)}
          onSave={() => {
            if (!plForm.name.trim()) return;
            createPlaylist(plForm.name.trim(), plForm.emoji);
            setModal(null);
          }}
        />
      )}
      {modal === "editPl" && selectedPl && (
        <ModalPlaylist
          title="Edit playlist"
          data={plForm}
          setData={setPlForm}
          onClose={() => setModal(null)}
          onSave={() => {
            if (!plForm.name.trim()) return;
            updatePlaylist(selectedPl, plForm.name.trim(), plForm.emoji);
            setModal(null);
          }}
        />
      )}
      {modal === "renameTr" && (
        <ModalRenameTrack
          data={trForm}
          setData={setTrForm}
          onClose={() => setModal(null)}
          onSave={() => {
            renameTrack(trForm.id, trForm.name, trForm.artist);
            setModal(null);
          }}
        />
      )}
      {modal === "addToPl" && (
        <ModalAddToPlaylist
          playlists={playlists}
          checked={checkedPls}
          setChecked={setCheckedPls}
          onClose={() => setModal(null)}
          onSave={() => {
            addToPlaylists(addPlTrackId, checkedPls);
            setModal(null);
          }}
        />
      )}
    </div>
  );
}