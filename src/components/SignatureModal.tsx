"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { saveUser } from "@/lib/user";
import type { UserProfile } from "@/types";

interface SignatureModalProps {
  onSigned: (user: UserProfile) => void;
}

export default function SignatureModal({ onSigned }: SignatureModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setError("Merci de renseigner ton prénom et ton nom.");
      return;
    }
    const user = saveUser(firstName.trim(), lastName.trim());
    navigator.vibrate?.(50);
    onSigned(user);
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
          {/* Handle */}
          <div className="w-10 h-1 bg-border-medium rounded-full mx-auto mb-6" />

          {/* Header */}
          <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase mb-2">
            ✈ EMBARQUEMENT
          </p>
          <h2 className="font-script text-3xl text-texte-principal mb-1">
            Bienvenue à bord
          </h2>
          <p className="text-sm text-texte-secondaire mb-6">
            Comment tu t&apos;appelles, passager ?
          </p>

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
              type="text"
              placeholder="Nom"
              value={lastName}
              onChange={(e) => { setLastName(e.target.value); setError(""); }}
              className="w-full px-4 py-3 rounded-2xl border border-border-light bg-beige-clair text-texte-principal placeholder:text-texte-tertiaire focus:outline-none focus:border-rose-corail transition-colors"
            />

            {error && (
              <p className="text-xs text-rose-corail">{error}</p>
            )}

            <button
              type="submit"
              className="mt-2 w-full py-4 bg-rose-corail text-white font-semibold text-base rounded-2xl shadow-corail active:scale-95 transition-transform"
            >
              Embarquer ✈
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
