"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createPost, uploadMedia } from "@/lib/supabase";
import VideoTrimmer from "@/components/VideoTrimmer";
import type { Post, PostType, UserProfile } from "@/types";

type Step = "pick" | "text" | "photo" | "video-trim" | "uploading";

interface AddPostModalProps {
  user: UserProfile;
  onClose: () => void;
  onAdded: (post: Post) => void;
}

export default function AddPostModal({ user, onClose, onAdded }: AddPostModalProps) {
  const [step, setStep] = useState<Step>("pick");
  const [text, setText] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  async function submitText() {
    if (!text.trim()) { setError("Écris quelque chose !"); return; }
    await submit("text", null, null, null, null);
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setError("Photo trop lourde (max 20 Mo). Essaie de la compresser.");
      return;
    }
    setStep("uploading");
    await submit("photo", file, null, null, null);
  }

  async function handleVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 100 * 1024 * 1024) {
      setError("Vidéo trop lourde (max 100 Mo). Essaie une vidéo plus courte.");
      return;
    }
    setVideoFile(file);
    setStep("video-trim");
  }

  async function handleVideoConfirm(start: number, duration: number) {
    if (!videoFile) return;
    setStep("uploading");
    await submit("video", videoFile, null, start, duration);
  }

  async function submit(
    type: PostType,
    file: File | null,
    _content: string | null,
    videoStart: number | null,
    videoDuration: number | null
  ) {
    setStep("uploading");
    setError("");
    try {
      let mediaUrl: string | null = null;
      if (file) {
        mediaUrl = await uploadMedia(file, user.id);
      }

      const post = await createPost({
        user_id: user.id,
        user_name: user.name,
        type,
        content: type === "text" ? text.trim() : null,
        media_url: mediaUrl,
        video_start: videoStart,
        video_duration: videoDuration,
      });

      navigator.vibrate?.([30, 50, 30]);
      onAdded(post);
    } catch {
      setError("Une erreur est survenue. Réessaie.");
      setStep(type === "text" ? "text" : "pick");
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end justify-center bg-texte-principal/40 backdrop-blur-sm"
        onClick={step !== "uploading" ? onClose : undefined}
      >
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          className="w-full max-w-sm bg-blanc-casse rounded-t-3xl px-6 pt-6 pb-10"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Handle */}
          <div className="w-10 h-1 bg-border-medium rounded-full mx-auto mb-6" />

          {/* Choisir le type */}
          {step === "pick" && (
            <div className="flex flex-col gap-3">
              <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase mb-2">
                ✈ AJOUTER AU VOL
              </p>
              <h2 className="font-script text-2xl text-texte-principal mb-4">
                Que veux-tu partager ?
              </h2>

              <PickButton emoji="✍️" label="Un message" onClick={() => setStep("text")} />
              <PickButton
                emoji="📷"
                label="Une photo"
                onClick={() => photoInputRef.current?.click()}
              />
              <PickButton
                emoji="🎬"
                label="Une vidéo"
                onClick={() => videoInputRef.current?.click()}
              />

              <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
              <input ref={videoInputRef} type="file" accept="video/*" className="hidden" onChange={handleVideoChange} />
            </div>
          )}

          {/* Texte */}
          {step === "text" && (
            <div className="flex flex-col gap-4">
              <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase">
                ✍ MESSAGE
              </p>
              <textarea
                autoFocus
                value={text}
                onChange={(e) => { setText(e.target.value); setError(""); }}
                placeholder="Écris ton message aux mariés..."
                rows={5}
                className="w-full px-4 py-3 rounded-2xl border border-border-light bg-beige-clair text-texte-principal placeholder:text-texte-tertiaire focus:outline-none focus:border-rose-corail transition-colors resize-none"
              />
              {error && <p className="text-xs text-rose-corail">{error}</p>}
              <div className="flex gap-3">
                <button onClick={() => setStep("pick")} className="flex-1 py-3 rounded-2xl border border-border-medium text-texte-secondaire font-medium text-sm active:scale-95 transition-transform">
                  Retour
                </button>
                <button onClick={submitText} className="flex-1 py-3 rounded-2xl bg-rose-corail text-white font-semibold text-sm shadow-corail active:scale-95 transition-transform">
                  Envoyer ✈
                </button>
              </div>
            </div>
          )}

          {/* Video trim */}
          {step === "video-trim" && videoFile && (
            <div className="flex flex-col gap-2">
              <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase mb-2">
                🎬 DÉCOUPER
              </p>
              <VideoTrimmer
                file={videoFile}
                onConfirm={handleVideoConfirm}
                onCancel={() => { setVideoFile(null); setStep("pick"); }}
              />
            </div>
          )}

          {/* Upload en cours */}
          {step === "uploading" && (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="w-10 h-10 rounded-full border-2 border-rose-corail border-t-transparent animate-spin" />
              <p className="text-sm text-texte-secondaire">Envoi en cours...</p>
              <p className="font-mono text-xs text-texte-tertiaire">VOL SE-15052026</p>
            </div>
          )}

          {error && step !== "text" && (
            <p className="mt-3 text-xs text-rose-corail text-center">{error}</p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function PickButton({ emoji, label, onClick }: { emoji: string; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-4 w-full px-4 py-4 rounded-2xl bg-beige-clair border border-border-light text-left active:scale-95 transition-transform"
    >
      <span className="text-2xl">{emoji}</span>
      <span className="font-medium text-texte-principal">{label}</span>
      <span className="ml-auto text-texte-tertiaire">›</span>
    </button>
  );
}
