"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // autoplay blocked by browser — fine, poster is shown
      });
    }
  }, []);

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-blanc-casse">
      {/* Video background */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          className="w-full h-full object-cover opacity-20"
          src="/videos/landing.mp4"
          poster="/videos/landing-poster.jpg"
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-blanc-casse/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
        {/* Boarding pass header */}
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="font-mono text-xs text-vert-palmier tracking-widest uppercase"
        >
          ✈ VOL SE-15052026 · EMBARQUEMENT
        </motion.p>

        {/* Couple names */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="font-script text-5xl text-texte-principal leading-tight"
        >
          Salomé & Edouard
        </motion.h1>

        {/* Date */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="font-mono text-sm text-texte-secondaire tracking-wide"
        >
          15 MAI 2026
        </motion.p>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="w-24 h-px bg-dore"
        />

        {/* CTA */}
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.5 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigator.vibrate?.(50)}
          className="mt-2 px-10 py-4 bg-rose-corail text-white font-semibold text-base rounded-2xl shadow-corail active:scale-95 transition-transform"
        >
          Embarquer
        </motion.button>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.5 }}
          className="text-xs text-texte-tertiaire"
        >
          Partagez un moment de ce vol mémorable
        </motion.p>
      </div>
    </main>
  );
}
