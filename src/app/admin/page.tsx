"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getPendingPosts, updatePostStatus, deletePost } from "@/lib/supabase";
import PostCard from "@/components/PostCard";
import type { Post } from "@/types";

const ADMIN_KEY = "air_doudou_admin_exp";
const EXPIRY_MS = 24 * 60 * 60 * 1000; // 24h

function isAdminUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  const exp = localStorage.getItem(ADMIN_KEY);
  if (!exp) return false;
  return Date.now() < Number(exp);
}

function setAdminUnlocked() {
  localStorage.setItem(ADMIN_KEY, String(Date.now() + EXPIRY_MS));
}

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdminUnlocked()) setUnlocked(true);
  }, []);

  useEffect(() => {
    if (unlocked) loadPending();
  }, [unlocked]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    if (res.ok) {
      setAdminUnlocked();
      setUnlocked(true);
    } else {
      setError("Code incorrect.");
      setCode("");
    }
  }

  async function loadPending() {
    setLoading(true);
    try {
      setPosts(await getPendingPosts());
    } finally {
      setLoading(false);
    }
  }

  async function handleValidate(id: string) {
    await updatePostStatus(id, "validated");
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  async function handleReject(id: string) {
    await updatePostStatus(id, "rejected");
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  async function handleDelete(id: string) {
    await deletePost(id);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-blanc-casse flex items-center justify-center px-6">
        <div className="w-full max-w-sm flex flex-col gap-6">
          <div>
            <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase mb-2">
              ✈ ACCÈS ÉQUIPAGE
            </p>
            <h1 className="font-script text-3xl text-texte-principal">
              Zone réservée
            </h1>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <input
              type="password"
              placeholder="Code secret"
              value={code}
              onChange={(e) => { setCode(e.target.value); setError(""); }}
              autoFocus
              className="w-full px-4 py-3 rounded-2xl border border-border-light bg-beige-clair text-texte-principal placeholder:text-texte-tertiaire focus:outline-none focus:border-rose-corail transition-colors"
            />
            {error && <p className="text-xs text-rose-corail">{error}</p>}
            <button
              type="submit"
              className="w-full py-4 bg-rose-corail text-white font-semibold rounded-2xl shadow-corail active:scale-95 transition-transform"
            >
              Accéder
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-blanc-casse flex flex-col max-w-sm mx-auto">
      <header className="sticky top-0 z-10 bg-blanc-casse/90 backdrop-blur-sm border-b border-border-light px-4 py-3">
        <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase">✈ ÉQUIPAGE</p>
        <div className="flex items-center justify-between">
          <h1 className="font-script text-xl text-texte-principal">Modération</h1>
          <button
            onClick={loadPending}
            className="text-xs font-mono text-texte-secondaire px-3 py-1 rounded-lg bg-beige-clair active:scale-95 transition-transform"
          >
            Rafraîchir
          </button>
        </div>
        {!loading && (
          <p className="text-xs text-texte-secondaire mt-1">
            {posts.length === 0 ? "Aucun post en attente" : `${posts.length} post${posts.length > 1 ? "s" : ""} en attente`}
          </p>
        )}
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 pb-24 flex flex-col gap-4">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 rounded-full border-2 border-rose-corail border-t-transparent animate-spin" />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <span className="text-4xl">✅</span>
            <p className="font-semibold text-texte-principal">Tout est à jour</p>
            <p className="text-sm text-texte-secondaire">Aucun post en attente de validation.</p>
          </div>
        ) : (
          <AnimatePresence>
            {posts.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-2"
              >
                <PostCard post={post} onDelete={handleDelete} />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReject(post.id)}
                    className="flex-1 py-3 rounded-2xl border border-border-medium text-texte-secondaire font-medium text-sm active:scale-95 transition-transform"
                  >
                    ✕ Rejeter
                  </button>
                  <button
                    onClick={() => handleValidate(post.id)}
                    className="flex-1 py-3 rounded-2xl bg-vert-palmier text-white font-semibold text-sm active:scale-95 transition-transform"
                  >
                    ✓ Valider
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </main>
  );
}
