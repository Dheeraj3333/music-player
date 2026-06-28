"use client";

import { X } from "lucide-react";
import { Playlist } from "@/lib/types";

const EMOJIS = ["🎵","🎶","🎸","🎹","🥁","🎺","🎻","🎼","🎤","🎧","🌙","⚡","🔥","🌊","🌿","💜"];

/* ── Shared overlay ── */
function Overlay({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)" }}
      onClick={onClose}>
      <div
        className="w-[400px] max-w-[90vw] rounded-2xl p-6 animate-fade-in"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border2)",
        }}
        onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function ModalHeader({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-base font-semibold" style={{ color: "var(--text)" }}>
        {title}
      </h2>
      <button
        onClick={onClose}
        className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors duration-150"
        style={{ color: "var(--text3)", background: "var(--surface2)", border: "1px solid var(--border)" }}>
        <X size={14} />
      </button>
    </div>
  );
}

function FormGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3.5">
      <label
        className="block text-xs font-medium mb-1.5"
        style={{ color: "var(--text2)" }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
  autoFocus,
  onKeyDown,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onKeyDown?: (e: React.KeyboardEvent) => void;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoFocus={autoFocus}
      onKeyDown={onKeyDown}
      className="w-full rounded-lg px-3 py-2 text-[13px] outline-none transition-all duration-150"
      style={{
        background: "var(--surface2)",
        border: "1px solid var(--border)",
        color: "var(--text)",
      }}
      onFocus={(e) =>
        ((e.target as HTMLElement).style.borderColor = "var(--accent)")
      }
      onBlur={(e) =>
        ((e.target as HTMLElement).style.borderColor = "var(--border)")
      }
    />
  );
}

function ModalActions({ onClose, onSave, saveLabel = "Save", disabled }: {
  onClose: () => void;
  onSave: () => void;
  saveLabel?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-2 justify-end mt-5">
      <button
        onClick={onClose}
        className="px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150"
        style={{ background: "var(--surface2)", color: "var(--text2)", border: "1px solid var(--border)" }}>
        Cancel
      </button>
      <button
        onClick={onSave}
        disabled={disabled}
        className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-white transition-all duration-150 disabled:opacity-40"
        style={{ background: "var(--accent)", border: "none" }}>
        {saveLabel}
      </button>
    </div>
  );
}

/* ── New / Edit Playlist ── */
export interface PlaylistFormData {
  name: string;
  emoji: string;
}

export function ModalPlaylist({
  data,
  setData,
  onClose,
  onSave,
  title = "New playlist",
}: {
  data: PlaylistFormData;
  setData: (d: PlaylistFormData) => void;
  onClose: () => void;
  onSave: () => void;
  title?: string;
}) {
  return (
    <Overlay onClose={onClose}>
      <ModalHeader title={title} onClose={onClose} />
      <FormGroup label="Playlist name">
        <TextInput
          value={data.name}
          onChange={(v) => setData({ ...data, name: v })}
          placeholder="e.g. Late Night Vibes"
          autoFocus
          onKeyDown={(e) => e.key === "Enter" && onSave()}
        />
      </FormGroup>
      <FormGroup label="Icon">
        <div className="flex flex-wrap gap-2 mt-1">
          {EMOJIS.map((em) => (
            <button
              key={em}
              onClick={() => setData({ ...data, emoji: em })}
              className="text-xl p-1.5 rounded-lg transition-all duration-150"
              style={{
                border: `2px solid ${data.emoji === em ? "var(--accent)" : "transparent"}`,
                background: "var(--surface2)",
              }}>
              {em}
            </button>
          ))}
        </div>
      </FormGroup>
      <ModalActions onClose={onClose} onSave={onSave} disabled={!data.name.trim()} />
    </Overlay>
  );
}

/* ── Rename Track ── */
export interface TrackFormData {
  id: string;
  name: string;
  artist: string;
}

export function ModalRenameTrack({
  data,
  setData,
  onClose,
  onSave,
}: {
  data: TrackFormData;
  setData: (d: TrackFormData) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <Overlay onClose={onClose}>
      <ModalHeader title="Edit track info" onClose={onClose} />
      <FormGroup label="Track name">
        <TextInput
          value={data.name}
          onChange={(v) => setData({ ...data, name: v })}
          autoFocus
        />
      </FormGroup>
      <FormGroup label="Artist">
        <TextInput
          value={data.artist}
          onChange={(v) => setData({ ...data, artist: v })}
        />
      </FormGroup>
      <ModalActions onClose={onClose} onSave={onSave} />
    </Overlay>
  );
}

/* ── Add to Playlist ── */
export function ModalAddToPlaylist({
  playlists,
  checked,
  setChecked,
  onClose,
  onSave,
}: {
  playlists: Playlist[];
  checked: string[];
  setChecked: (ids: string[]) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const toggle = (id: string) =>
    setChecked(checked.includes(id) ? checked.filter((x) => x !== id) : [...checked, id]);

  return (
    <Overlay onClose={onClose}>
      <ModalHeader title="Add to playlist" onClose={onClose} />
      {playlists.length === 0 ? (
        <p className="text-sm py-3" style={{ color: "var(--text3)" }}>
          No playlists yet. Create one first!
        </p>
      ) : (
        <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              onClick={() => toggle(pl.id)}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer transition-colors duration-150"
              style={{ background: "var(--surface2)" }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLElement).style.background = "var(--surface3)")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLElement).style.background = "var(--surface2)")
              }>
              <input
                type="checkbox"
                checked={checked.includes(pl.id)}
                onChange={() => toggle(pl.id)}
                onClick={(e) => e.stopPropagation()}
                className="accent-purple-500 w-3.5 h-3.5"
              />
              <span className="text-lg">{pl.emoji}</span>
              <span className="text-sm flex-1" style={{ color: "var(--text)" }}>
                {pl.name}
              </span>
              <span className="text-xs" style={{ color: "var(--text3)" }}>
                {pl.trackIds.length} tracks
              </span>
            </div>
          ))}
        </div>
      )}
      <ModalActions
        onClose={onClose}
        onSave={onSave}
        saveLabel={`Add to ${checked.length} playlist${checked.length !== 1 ? "s" : ""}`}
        disabled={checked.length === 0}
      />
    </Overlay>
  );
}