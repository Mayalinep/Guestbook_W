"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getPendingPosts, getValidatedPosts } from "@/lib/supabase";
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
  const [activeTab, setActiveTab] = useState<"pending" | "validated">("pending");
  const [pendingPosts, setPendingPosts] = useState<Post[]>([]);
  const [validatedPosts, setValidatedPosts] = useState<Post[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function syncSession() {
      const stored = isAdminUnlocked();
      if (!stored) {
        setUnlocked(false);
        return;
      }
      const res = await fetch("/api/admin/session", { credentials: "include" });
      if (res.ok) {
        setUnlocked(true);
      } else {
        localStorage.removeItem(ADMIN_KEY);
        setUnlocked(false);
      }
    }
    void syncSession();
  }, []);

  useEffect(() => {
    if (unlocked) loadAll();
  }, [unlocked]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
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
    const pending = await getPendingPosts();
    setPendingPosts(pending);
  }

  async function loadValidated() {
    const validated = await getValidatedPosts();
    setValidatedPosts(validated);
  }

  async function loadAll() {
    setLoading(true);
    try {
      await Promise.all([loadPending(), loadValidated()]);
    } finally {
      setLoading(false);
    }
  }

  async function runAdminAction(postId: string, action: "validate" | "reject" | "delete-soft" | "delete-hard") {
    const res = await fetch("/api/admin/post-action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ postId, action }),
    });
    if (!res.ok) {
      if (res.status === 401) {
        localStorage.removeItem(ADMIN_KEY);
        setUnlocked(false);
      }
      const body = await res.json().catch(() => ({}));
      throw new Error(
        res.status === 401
          ? "Session admin invalide. Reconnecte-toi avec le code secret."
          : body?.error ?? "Action impossible"
      );
    }
  }

  async function handleValidate(post: Post) {
    try {
      await runAdminAction(post.id, "validate");
      setPendingPosts((prev) => prev.filter((p) => p.id !== post.id));
      setValidatedPosts((prev) => [{ ...post, status: "validated" }, ...prev]);
    } catch (e) {
      console.error("validate error", e);
      setError(`Erreur validation : ${(e as Error).message}`);
    }
  }

  async function handleReject(post: Post) {
    try {
      await runAdminAction(post.id, "reject");
      setPendingPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (e) {
      console.error("reject error", e);
      setError(`Erreur rejet : ${(e as Error).message}`);
    }
  }

  function requestDeleteById(id: string) {
    const found = pendingPosts.find((p) => p.id === id) ?? validatedPosts.find((p) => p.id === id);
    if (found) setDeleteTarget(found);
  }

  async function handleDelete(action: "delete-soft" | "delete-hard") {
    if (!deleteTarget) return;
    try {
      await runAdminAction(deleteTarget.id, action);
      setPendingPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setValidatedPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      setError(`Erreur suppression : ${(e as Error).message}`);
    }
  }

  const posts = activeTab === "pending" ? pendingPosts : validatedPosts;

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
            onClick={loadAll}
            className="text-xs font-mono text-texte-secondaire px-3 py-1 rounded-lg bg-beige-clair active:scale-95 transition-transform"
          >
            Rafraîchir
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={() => setActiveTab("pending")}
            className={`rounded-xl py-2 text-sm font-medium transition-colors ${
              activeTab === "pending"
                ? "bg-rose-corail text-white shadow-corail"
                : "bg-beige-clair text-texte-secondaire"
            }`}
          >
            En attente ({pendingPosts.length})
          </button>
          <button
            onClick={() => setActiveTab("validated")}
            className={`rounded-xl py-2 text-sm font-medium transition-colors ${
              activeTab === "validated"
                ? "bg-rose-corail text-white shadow-corail"
                : "bg-beige-clair text-texte-secondaire"
            }`}
          >
            Validés ({validatedPosts.length})
          </button>
        </div>
        {!loading && (
          <p className="text-xs text-texte-secondaire mt-1">
            {activeTab === "pending"
              ? pendingPosts.length === 0
                ? "Aucun post en attente"
                : `${pendingPosts.length} post${pendingPosts.length > 1 ? "s" : ""} en attente`
              : validatedPosts.length === 0
                ? "Aucun post validé"
                : `${validatedPosts.length} post${validatedPosts.length > 1 ? "s" : ""} validé${validatedPosts.length > 1 ? "s" : ""}`}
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
            <p className="text-sm text-texte-secondaire">
              {activeTab === "pending"
                ? "Aucun post en attente de validation."
                : "Aucun post validé pour le moment."}
            </p>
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
                <PostCard post={post} onDelete={requestDeleteById} />
                {activeTab === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReject(post)}
                      className="flex-1 py-3 rounded-2xl border border-border-medium text-texte-secondaire font-medium text-sm active:scale-95 transition-transform"
                    >
                      ✕ Rejeter
                    </button>
                    <button
                      onClick={() => handleValidate(post)}
                      className="flex-1 py-3 rounded-2xl bg-vert-palmier text-white font-semibold text-sm active:scale-95 transition-transform"
                    >
                      ✓ Valider
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-texte-principal/40 backdrop-blur-sm flex items-end justify-center"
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
                ✈ ACTION ADMIN
              </p>
              <h2 className="font-semibold text-texte-principal text-lg">
                Choisis le type de suppression
              </h2>
              <p className="text-sm text-texte-secondaire mt-1 mb-5">
                {deleteTarget.user_name} · {deleteTarget.type === "photo" ? "photo" : deleteTarget.type === "video" ? "vidéo" : "message"}
              </p>
              <div className="grid gap-2">
                <button
                  onClick={() => handleDelete("delete-soft")}
                  className="w-full py-3 rounded-2xl border border-border-medium text-texte-secondaire font-medium text-sm active:scale-95 transition-transform"
                >
                  Suppression logique (masquer)
                </button>
                <button
                  onClick={() => handleDelete("delete-hard")}
                  className="w-full py-3 rounded-2xl bg-rose-corail text-white font-semibold text-sm active:scale-95 transition-transform"
                >
                  Suppression définitive
                </button>
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="w-full py-3 rounded-2xl bg-beige-clair text-texte-secondaire font-medium text-sm active:scale-95 transition-transform"
                >
                  Annuler
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
