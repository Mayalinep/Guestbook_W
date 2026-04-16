"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { saveUserSession } from "@/lib/user";
import type { UserProfile } from "@/types";

interface SignatureModalProps {
  onSigned: (user: UserProfile) => void;
}

export default function SignatureModal({ onSigned }: SignatureModalProps) {
  const [mode, setMode] = useState<"register" | "recover">("register");
  const [firstName, setFirstName] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName.trim()) {
      setError("Entre ton prénom.");
      return;
    }
    if (!/^\d{4,6}$/.test(pin)) {
      setError("Le PIN doit contenir 4 à 6 chiffres.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(mode === "register" ? "/api/guest/register" : "/api/guest/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, pin }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body?.user) {
        setError(body?.error ?? "Impossible de continuer pour le moment.");
        return;
      }
      const user = saveUserSession(body.user as UserProfile);
      navigator.vibrate?.(50);
      onSigned(user);
    } catch {
      setError("Impossible de continuer pour le moment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end justify-center bg-texte-principal/40 backdrop-blur-sm"
      >
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          className="w-full max-w-sm bg-blanc-casse rounded-t-3xl px-6 pt-6 pb-10"
        >
          <div className="w-10 h-1 bg-border-medium rounded-full mx-auto mb-6" />

          <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase mb-2">
            ✈ EMBARQUEMENT
          </p>
          <h2 className="font-script text-3xl text-texte-principal mb-1">
            Bienvenue à bord
          </h2>
          <p className="text-sm text-texte-secondaire mb-6">
            Accède avec ton prénom + PIN.
          </p>

          <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl bg-beige-clair p-1">
            <button
              type="button"
              onClick={() => { setMode("register"); setError(""); }}
              className={`rounded-xl py-2 text-sm font-medium transition-colors ${
                mode === "register" ? "bg-white text-texte-principal shadow-sm" : "text-texte-secondaire"
              }`}
            >
              Créer mon accès
            </button>
            <button
              type="button"
              onClick={() => { setMode("recover"); setError(""); }}
              className={`rounded-xl py-2 text-sm font-medium transition-colors ${
                mode === "recover" ? "bg-white text-texte-principal shadow-sm" : "text-texte-secondaire"
              }`}
            >
              Retrouver mon compte
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Prénom"
              value={firstName}
              onChange={(e) => { setFirstName(e.target.value); setError(""); }}
              autoFocus
              className="w-full px-4 py-3 rounded-2xl border border-border-light bg-beige-clair text-texte-principal placeholder:text-texte-tertiaire focus:outline-none focus:border-rose-corail transition-colors"
            />
            <input
              type="password"
              inputMode="numeric"
              pattern="\d{4,6}"
              placeholder="PIN (4 à 6 chiffres)"
              value={pin}
              onChange={(e) => { setPin(e.target.value.replace(/[^\d]/g, "")); setError(""); }}
              className="w-full px-4 py-3 rounded-2xl border border-border-light bg-beige-clair text-texte-principal placeholder:text-texte-tertiaire focus:outline-none focus:border-rose-corail transition-colors"
            />

            {error && <p className="text-xs text-rose-corail">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full py-4 bg-rose-corail text-white font-semibold text-base rounded-2xl shadow-corail active:scale-95 transition-transform"
            >
              {loading
                ? "Vérification..."
                : mode === "register"
                  ? "Créer et embarquer ✈"
                  : "Retrouver et embarquer ✈"}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
