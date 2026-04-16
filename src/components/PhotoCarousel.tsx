"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { downloadMediaUrl, defaultDownloadBaseName } from "@/lib/downloadMedia";
import type { Post } from "@/types";

interface PhotoCarouselProps {
  photos: Post[];
}

export default function PhotoCarousel({ photos }: PhotoCarouselProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [downloading, setDownloading] = useState(false);

  if (photos.length === 0) return null;

  function goTo(next: number, dir: number) {
    setDirection(dir);
    setIndex(next);
  }

  const current = photos[index];

  async function handleDownloadPhoto() {
    if (!current.media_url) return;
    setDownloading(true);
    try {
      const base = defaultDownloadBaseName("photo", current.created_at, current.id);
      await downloadMediaUrl(current.media_url, base);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase px-4">
        📷 PHOTOS DU VOL
      </p>

      <div className="relative overflow-hidden rounded-2xl bg-beige-clair aspect-square">
        <AnimatePresence custom={direction} mode="popLayout">
          <motion.div
            key={current.id}
            custom={direction}
            initial={{ x: direction * 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -60, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute inset-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.media_url!}
              alt={`Photo de ${current.user_name}`}
              className="w-full h-full object-cover"
            />
            {/* Légende */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent px-4 py-3 flex items-end justify-between gap-2">
              <div>
                <p className="text-white text-sm font-medium">{current.user_name}</p>
                <p className="font-mono text-white/70 text-xs">
                  {new Date(current.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadPhoto}
                disabled={downloading}
                className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-full bg-white/90 text-texte-principal active:scale-95 transition-transform"
              >
                {downloading ? "..." : "Télécharger"}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Flèches */}
        {photos.length > 1 && (
          <>
            <button
              onClick={() => goTo((index - 1 + photos.length) % photos.length, -1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-texte-principal shadow active:scale-90 transition-transform"
            >
              ‹
            </button>
            <button
              onClick={() => goTo((index + 1) % photos.length, 1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-texte-principal shadow active:scale-90 transition-transform"
            >
              ›
            </button>
          </>
        )}
      </div>

      {/* Indicateurs */}
      {photos.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-1">
          {photos.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i, i > index ? 1 : -1)}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === index ? "bg-rose-corail" : "bg-border-medium"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
