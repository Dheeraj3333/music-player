"use client";

import { useRef } from "react";
import {
  Play, Pause, SkipBack, SkipForward,
  Shuffle, Repeat, Repeat1, Volume2, Heart,
} from "lucide-react";
import { cn, fmtTime } from "@/lib/utils";
import { Track, RepeatMode } from "@/lib/types";

interface PlayerBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  isFav: boolean;
  waveVals: number[];
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (pct: number) => void;
  onVolume: (v: number) => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleFav: () => void;
}

export function PlayerBar({
  currentTrack,
  isPlaying,
  progress,
  duration,
  volume,
  shuffle,
  repeat,
  isFav,
  waveVals,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolume,
  onToggleShuffle,
  onCycleRepeat,
  onToggleFav,
}: PlayerBarProps) {
  const progressRef = useRef<HTMLDivElement>(null);

  function handleProgressClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = progressRef.current?.getBoundingClientRect();
    if (!rect || !duration) return;
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(pct);
  }

  const pct = duration ? (progress / duration) * 100 : 0;

  return (
    <div
      className="h-20 shrink-0 flex items-center px-5 gap-4"
      style={{
        background: "var(--surface)",
        borderTop: "1px solid var(--border)",
      }}>
      {/* Left — track info */}
      <div className="flex items-center gap-3 w-[220px] shrink-0">
        <div
          className="w-11 h-11 rounded-lg shrink-0 flex items-center justify-center text-xl"
          style={{ background: "var(--surface3)" }}>
          {currentTrack?.cover ?? "🎵"}
        </div>
        <div className="min-w-0 flex-1">
          <p
            className="text-[13px] font-medium truncate"
            style={{ color: "var(--text)" }}>
            {currentTrack?.name ?? "No track selected"}
          </p>
          <p className="text-[11px] truncate" style={{ color: "var(--text3)" }}>
            {currentTrack?.artist ?? "—"}
          </p>
        </div>
        {currentTrack && (
          <button
            onClick={onToggleFav}
            className="shrink-0 transition-colors duration-150"
            title={isFav ? "Remove from favorites" : "Add to favorites"}
            style={{ color: isFav ? "#f43f5e" : "var(--text3)", background: "none", border: "none" }}>
            <Heart size={15} fill={isFav ? "#f43f5e" : "none"} />
          </button>
        )}
      </div>

      {/* Center — controls + progress */}
      <div className="flex-1 flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-2">
          <CtrlBtn
            onClick={onToggleShuffle}
            active={shuffle}
            title="Shuffle">
            <Shuffle size={15} />
          </CtrlBtn>
          <CtrlBtn onClick={onPrev} title="Previous">
            <SkipBack size={17} />
          </CtrlBtn>
          <button
            onClick={onTogglePlay}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-105"
            style={{ background: "var(--accent)", color: "white", border: "none" }}>
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <CtrlBtn onClick={onNext} title="Next">
            <SkipForward size={17} />
          </CtrlBtn>
          <CtrlBtn
            onClick={onCycleRepeat}
            active={repeat !== "none"}
            title={`Repeat: ${repeat}`}>
            {repeat === "one" ? <Repeat1 size={15} /> : <Repeat size={15} />}
          </CtrlBtn>
        </div>

        {/* Progress bar */}
        <div className="w-full flex items-center gap-2">
          <span
            className="text-[11px] shrink-0 font-mono"
            style={{ color: "var(--text3)" }}>
            {fmtTime(progress)}
          </span>
          <div
            ref={progressRef}
            onClick={handleProgressClick}
            className="flex-1 h-[3px] rounded-full cursor-pointer group"
            style={{ background: "var(--surface3)" }}>
            <div
              className="h-full rounded-full transition-[width] duration-100 group-hover:bg-[var(--accent)]"
              style={{ width: `${pct.toFixed(1)}%`, background: "var(--accent2)" }}
            />
          </div>
          <span
            className="text-[11px] shrink-0 font-mono"
            style={{ color: "var(--text3)" }}>
            {fmtTime(duration)}
          </span>
        </div>
      </div>

      {/* Right — volume + visualizer */}
      <div className="w-44 shrink-0 flex items-center gap-2 justify-end">
        <Volume2 size={14} style={{ color: "var(--text3)" }} />
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => onVolume(parseFloat(e.target.value))}
          className="w-20"
          title="Volume"
        />
        {/* Mini waveform */}
        <div className="flex items-end gap-[2px] h-7 ml-2">
          {waveVals.map((h, i) => (
            <div
              key={i}
              className="w-[3px] rounded-[2px] transition-[height] duration-100"
              style={{
                height: `${h}px`,
                background: "var(--accent2)",
                opacity: isPlaying ? 1 : 0.3,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CtrlBtn({
  children,
  onClick,
  active,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-150 hover:opacity-80"
      style={{
        color: active ? "var(--accent2)" : "var(--text2)",
        background: "none",
        border: "none",
      }}>
      {children}
    </button>
  );
}