"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Track, RepeatMode } from "@/lib/types";

export function usePlayer(tracks: Track[]) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("none");

  // Queue order — can be overridden by playlist view
  const [queue, setQueue] = useState<number[]>([]);

  useEffect(() => {
    const audio = new Audio();
    audio.volume = 0.8;
    audioRef.current = audio;

    const onTime = () => setProgress(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnded = () => handleEndedRef.current?.();

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.pause();
      audio.src = "";
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep a ref to handleEnded so it always has latest state
  const handleEndedRef = useRef<() => void>(null);

  const next = useCallback(
    (queueOverride?: number[]) => {
      const q = queueOverride ?? queue;
      if (q.length === 0) return;
      const pos = q.indexOf(currentIdx);
      let nextIdx: number;
      if (shuffle) {
        let r = Math.floor(Math.random() * q.length);
        if (q.length > 1 && q[r] === currentIdx) r = (r + 1) % q.length;
        nextIdx = q[r];
      } else {
        const npos = (pos + 1) % q.length;
        if (npos === 0 && repeat !== "all") {
          audioRef.current?.pause();
          setIsPlaying(false);
          return;
        }
        nextIdx = q[npos];
      }
      playTrack(nextIdx);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentIdx, queue, shuffle, repeat]
  );

  handleEndedRef.current = () => {
    if (repeat === "one") {
      const audio = audioRef.current;
      if (audio) { audio.currentTime = 0; audio.play(); }
      return;
    }
    next();
  };

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const playTrack = useCallback(
    (idx: number) => {
      const track = tracks[idx];
      if (!track) return;
      if (!track.url) {
        alert("File not available. Please re-import the audio file.");
        return;
      }
      setCurrentIdx(idx);
      setProgress(0);
      setDuration(0);
      const audio = audioRef.current!;
      audio.src = track.url;
      audio.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    },
    [tracks]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (currentIdx < 0 && tracks.length > 0) {
        playTrack(0);
        return;
      }
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [isPlaying, currentIdx, tracks, playTrack]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const pos = queue.indexOf(currentIdx);
    const prevIdx = queue[(pos - 1 + queue.length) % queue.length];
    playTrack(prevIdx);
  }, [queue, currentIdx, playTrack]);

  const seekTo = useCallback(
    (pct: number) => {
      const audio = audioRef.current;
      if (!audio || !duration) return;
      audio.currentTime = pct * duration;
      setProgress(pct * duration);
    },
    [duration]
  );

  const cycleRepeat = useCallback(() => {
    setRepeat((r) => (r === "none" ? "all" : r === "all" ? "one" : "none"));
  }, []);

  return {
    audioRef,
    currentIdx,
    isPlaying,
    progress,
    duration,
    volume,
    setVolume,
    shuffle,
    setShuffle,
    repeat,
    cycleRepeat,
    queue,
    setQueue,
    playTrack,
    togglePlay,
    next,
    prev,
    seekTo,
    setCurrentIdx,
    setIsPlaying,
  };
}