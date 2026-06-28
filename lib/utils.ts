import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Track } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function fmtTime(s: number | undefined): string {
  if (!s || isNaN(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export function fmtSize(b?: number): string {
  if (!b) return "";
  if (b > 1_048_576) return (b / 1_048_576).toFixed(1) + " MB";
  return (b / 1024).toFixed(0) + " KB";
}

const COVERS = ["🎵", "🎶", "🎸", "🎹", "🥁", "🎺", "🎻", "🎼", "🎤", "🎧"];
const PL_COLORS = ["#7C3AED", "#2563EB", "#059669", "#D97706", "#DC2626", "#DB2777"];

export function randomCover(): string {
  return COVERS[Math.floor(Math.random() * COVERS.length)];
}

export function randomPlColor(index: number): string {
  return PL_COLORS[index % PL_COLORS.length];
}

export function parseFilename(filename: string): { name: string; artist: string } {
  const base = filename.replace(/\.[^.]+$/, "");
  const parts = base.split(" - ");
  if (parts.length >= 2) {
    return { artist: parts[0].trim(), name: parts.slice(1).join(" - ").trim() };
  }
  return { name: base.trim(), artist: "Unknown Artist" };
}

export function fileToTrack(file: File): Track {
  const { name, artist } = parseFilename(file.name);
  const url = URL.createObjectURL(file);
  return {
    id: "tr_" + Date.now() + "_" + Math.random().toString(36).slice(2),
    url,
    name,
    artist,
    size: file.size,
    fileType: file.type || "audio",
    cover: randomCover(),
    addedAt: Date.now(),
  };
}

const STORAGE_KEY = "waveline_v1";

interface PersistedState {
  tracks: Omit<Track, "url">[];
  playlists: import("./types").Playlist[];
  favorites: string[];
}

export function loadPersistedState(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function persistState(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}