"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import FlipBoard from "@/components/FlipBoard";
import SignatureModal from "@/components/SignatureModal";
import { getUser } from "@/lib/user";
import type { UserProfile } from "@/types";

const FLIP_BOARD_DURATION_MS = 3500;

export default function LandingPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [boardDone, setBoardDone] = useState(false);
  const [showSignature, setShowSignature] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setBoardDone(true), FLIP_BOARD_DURATION_MS);
    const video = videoRef.current;
    let onVisibilityChange: (() => void) | null = null;

    if (video) {
      const playVideo = () => {
        video.play().catch(() => {});
      };

      playVideo();
      onVisibilityChange = () => {
        if (!document.hidden) playVideo();
      };
      document.addEventListener("visibilitychange", onVisibilityChange);
    }
    return () => {
      if (onVisibilityChange) {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      }
      clearTimeout(t);
    };
  }, []);

  function handleEmbarquer() {
    navigator.vibrate?.(50);
    const user = getUser();
    if (user) {
      router.push("/feed");
    } else {
      setShowSignature(true);
    }
  }

  function handleSigned(user: UserProfile) {
    setShowSignature(false);
    router.push("/feed");
    // user session is stored in localStorage by the signature flow.
    void user;
  }

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-blanc-casse">
      {/* Vidéo background */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          className="w-full h-full object-cover opacity-40"
          src="/videos/landing.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
        <div className="absolute inset-0 bg-blanc-casse/50" />
      </div>

      {/* Contenu */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 w-full max-w-md">
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="font-mono text-xs text-vert-palmier tracking-widest uppercase"
        >
          ✈ VOL SE-15052026 · EMBARQUEMENT
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="w-full"
        >
          <FlipBoard />
        </motion.div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="w-16 h-px bg-dore"
        />

        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={boardDone ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleEmbarquer}
          className="px-10 py-4 bg-rose-corail text-white font-semibold text-base rounded-2xl shadow-corail active:scale-95 transition-transform"
        >
          Embarquer ✈
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={boardDone ? { opacity: 1 } : {}}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-xs text-texte-tertiaire"
        >
          Partagez un moment de ce vol mémorable
        </motion.p>
      </div>

      {/* Signature modal */}
      <AnimatePresence>
        {showSignature && <SignatureModal onSigned={handleSigned} />}
      </AnimatePresence>
    </main>
  );
}
