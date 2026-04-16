"use client";

import { useEffect, useRef, useState } from "react";

const MAX_DURATION = 60;

interface VideoTrimmerProps {
  file: File;
  onConfirm: (start: number, duration: number) => void;
  onCancel: () => void;
}

export default function VideoTrimmer({ file, onConfirm, onCancel }: VideoTrimmerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [totalDuration, setTotalDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [objectUrl, setObjectUrl] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleLoaded() {
    const v = videoRef.current;
    if (!v) return;
    setTotalDuration(v.duration);
    setStart(0);
  }

  function handleStartChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newStart = Number(e.target.value);
    setStart(newStart);
    if (videoRef.current) {
      videoRef.current.currentTime = newStart;
    }
  }

  const clippedDuration = Math.min(MAX_DURATION, totalDuration - start);
  const endTime = start + clippedDuration;

  function formatSeconds(s: number) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Preview */}
      <video
        ref={videoRef}
        src={objectUrl}
        className="w-full rounded-xl object-cover max-h-56"
        playsInline
        controls
        preload="metadata"
        muted
        onLoadedMetadata={handleLoaded}
      />

      {totalDuration > MAX_DURATION && (
        <div className="bg-beige-clair rounded-2xl p-4">
          <p className="text-xs text-texte-secondaire mb-3">
            Ta vidéo dure {formatSeconds(totalDuration)}. Choisis le point de départ — on garde 60s.
          </p>

          {/* Slider */}
          <input
            type="range"
            min={0}
            max={Math.max(0, totalDuration - MAX_DURATION)}
            step={0.1}
            value={start}
            onChange={handleStartChange}
            className="w-full accent-rose-corail"
          />

          {/* Timestamps */}
          <div className="flex justify-between mt-2 font-mono text-xs text-texte-tertiaire">
            <span>{formatSeconds(start)}</span>
            <span className="text-vert-palmier font-medium">60s sélectionnées</span>
            <span>{formatSeconds(endTime)}</span>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-3 rounded-2xl border border-border-medium text-texte-secondaire font-medium text-sm active:scale-95 transition-transform"
        >
          Annuler
        </button>
        <button
          onClick={() => onConfirm(start, clippedDuration)}
          className="flex-1 py-3 rounded-2xl bg-rose-corail text-white font-semibold text-sm shadow-corail active:scale-95 transition-transform"
        >
          Confirmer ✓
        </button>
      </div>
    </div>
  );
}
