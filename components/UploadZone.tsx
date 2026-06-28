"use client";

import { useState } from "react";
import { Music } from "lucide-react";

interface UploadZoneProps {
  onFiles: (files: FileList) => void;
}

export function UploadZone({ onFiles }: UploadZoneProps) {
  const [drag, setDrag] = useState(false);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDrag(false);
    if (e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
  }

  return (
    <label
      className="block rounded-xl text-center cursor-pointer transition-all duration-150 mb-4"
      style={{
        border: `2px dashed ${drag ? "var(--accent)" : "var(--border2)"}`,
        background: drag ? "var(--accent-soft)" : "transparent",
        padding: "28px 20px",
      }}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={handleDrop}>
      <input
        type="file"
        accept="audio/*,.mp3,.wav,.ogg,.flac,.m4a,.aac,.opus"
        multiple
        className="hidden"
        onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ""; }}
      />
      <Music size={28} className="mx-auto mb-2 opacity-40" style={{ color: "var(--accent2)" }} />
      <p className="text-sm" style={{ color: "var(--text2)" }}>
        Click or drag &amp; drop audio files here
      </p>
      <p className="text-xs mt-1" style={{ color: "var(--text3)" }}>
        MP3 · WAV · OGG · FLAC · M4A · AAC — nothing leaves your device
      </p>
    </label>
  );
}