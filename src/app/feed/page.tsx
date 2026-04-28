"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { getUser } from "@/lib/user";
import { getPostsByUser, getValidatedPostsByType, deletePost } from "@/lib/supabase";
import PostCard from "@/components/PostCard";
import PhotoCarousel from "@/components/PhotoCarousel";
import AddPostModal from "@/components/AddPostModal";
import type { Post, UserProfile } from "@/types";

export default function FeedPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [sharedTexts, setSharedTexts] = useState<Post[]>([]);
  const [sharedPhotos, setSharedPhotos] = useState<Post[]>([]);
  const [sharedVideos, setSharedVideos] = useState<Post[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"shared" | "mine">("shared");

  useEffect(() => {
    const u = getUser();
    if (!u) { router.replace("/"); return; }
    setUser(u);
    loadAll(u.id);
  }, [router]);

  async function loadAll(userId: string) {
    setLoading(true);
    try {
      const u = getUser();
      const [mine, texts, photos, videos] = await Promise.all([
        getPostsByUser(userId, u?.name),
        getValidatedPostsByType("text"),
        getValidatedPostsByType("photo"),
        getValidatedPostsByType("video"),
      ]);
      setMyPosts(mine);
      setSharedTexts(texts);
      setSharedPhotos(photos);
      setSharedVideos(videos);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deletePost(id);
      setMyPosts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      // silently fail — post stays in list
    }
  }

  function handleAdded(post: Post) {
    setMyPosts((prev) => [post, ...prev]);
    setShowAddModal(false);
    setActiveTab("mine");
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-blanc-casse flex flex-col max-w-sm mx-auto">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-blanc-casse/90 backdrop-blur-sm border-b border-border-light px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-xs text-vert-palmier tracking-widest">✈ VOL SE-15052026</p>
            <p className="font-script text-lg text-texte-principal leading-tight sm:text-xl">
              <span className="block">Salomé-Arletty</span>
              <span className="block">& Edouard</span>
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="w-11 h-11 rounded-full bg-rose-corail text-white text-2xl flex items-center justify-center shadow-corail active:scale-90 transition-transform"
          >
            +
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mt-3">
          <TabButton active={activeTab === "shared"} onClick={() => setActiveTab("shared")}>
            Le vol
          </TabButton>
          <TabButton active={activeTab === "mine"} onClick={() => setActiveTab("mine")}>
            Mes souvenirs {myPosts.length > 0 && `(${myPosts.length})`}
          </TabButton>
        </div>
      </header>

      {/* Contenu */}
      <div className="flex-1 overflow-y-auto px-4 py-4 pb-24">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 rounded-full border-2 border-rose-corail border-t-transparent animate-spin" />
          </div>
        ) : activeTab === "shared" ? (
          <SharedView texts={sharedTexts} photos={sharedPhotos} videos={sharedVideos} />
        ) : (
          <MyView posts={myPosts} onDelete={handleDelete} />
        )}
      </div>

      {/* Add modal */}
      <AnimatePresence>
        {showAddModal && (
          <AddPostModal
            user={user}
            onClose={() => setShowAddModal(false)}
            onAdded={handleAdded}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
        active
          ? "bg-rose-corail text-white shadow-corail"
          : "bg-beige-clair text-texte-secondaire"
      }`}
    >
      {children}
    </button>
  );
}

function SharedView({ texts, photos, videos }: { texts: Post[]; photos: Post[]; videos: Post[] }) {
  if (texts.length === 0 && photos.length === 0 && videos.length === 0) {
    return (
      <EmptyState
        emoji="✈️"
        title="Le vol vient de décoller"
        subtitle="Les messages des autres passagers apparaîtront ici."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {photos.length > 0 && <PhotoCarousel photos={photos} />}
      {videos.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase">
            🎬 VIDÉOS DU VOL
          </p>
          {videos.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
      {texts.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="font-mono text-xs text-vert-palmier tracking-widest uppercase">
            ✍ MESSAGES DU VOL
          </p>
          {texts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}

function MyView({ posts, onDelete }: { posts: Post[]; onDelete: (id: string) => void }) {
  if (posts.length === 0) {
    return (
      <EmptyState
        emoji="📷"
        title="Rien encore"
        subtitle="Appuie sur + pour partager un souvenir."
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-3"
    >
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onDelete={onDelete} />
      ))}
    </motion.div>
  );
}

function EmptyState({ emoji, title, subtitle }: { emoji: string; title: string; subtitle: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
      <span className="text-4xl">{emoji}</span>
      <p className="font-semibold text-texte-principal">{title}</p>
      <p className="text-sm text-texte-secondaire">{subtitle}</p>
    </div>
  );
}
