"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import FlipBoard from "@/components/FlipBoard";

export default function LandingPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [boardDone, setBoardDone] = useState(false);

  useEffect(() => {
    videoRef.current?.play().catch(() => {});
    // Bouton apparaît après la fin de l'animation du flip board (~3.5s)
    const t = setTimeout(() => setBoardDone(true), 3500);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#FFFEF0]">
      {/* Vidéo background */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          className="w-full h-full object-cover opacity-40"
          src="/videos/landing.mp4"
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-[#FFFEF0]/50" />
      </div>

      {/* Contenu */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 w-full max-w-sm">
        {/* Vol header */}
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="font-mono text-xs text-[#2D5F3F] tracking-widest uppercase"
        >
          ✈ VOL SE-15052026 · EMBARQUEMENT
        </motion.p>

        {/* Flip board */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="w-full"
        >
          <FlipBoard />
        </motion.div>

        {/* Ligne décorative */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="w-16 h-px bg-[#D4AF37]"
        />

        {/* Bouton — apparaît après le flip board */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={boardDone ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigator.vibrate?.(50)}
          className="px-10 py-4 bg-[#FF8B8B] text-white font-semibold text-base rounded-2xl shadow-[0_4px_12px_rgba(255,139,139,0.35)] active:scale-95 transition-transform"
        >
          Embarquer ✈
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={boardDone ? { opacity: 1 } : {}}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-xs text-[#999]"
        >
          Partagez un moment de ce vol mémorable
        </motion.p>
      </div>
    </main>
  );
}
