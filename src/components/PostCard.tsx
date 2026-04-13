"use client";

import { useRef } from "react";
import type { Post } from "@/types";

interface PostCardProps {
  post: Post;
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TextPost({ content }: { content: string }) {
  return (
    <p className="text-texte-principal text-base leading-relaxed whitespace-pre-wrap">
      {content}
    </p>
  );
}

function PhotoPost({ url }: { url: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt="Photo"
      className="w-full rounded-xl object-cover max-h-80"
    />
  );
}

function VideoPost({
  url,
  start,
  duration,
}: {
  url: string;
  start: number;
  duration: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  function handleLoaded() {
    if (videoRef.current) {
      videoRef.current.currentTime = start;
    }
  }

  function handleTimeUpdate() {
    const v = videoRef.current;
    if (!v) return;
    if (v.currentTime >= start + duration) {
      v.currentTime = start;
    }
  }

  return (
    <video
      ref={videoRef}
      src={url}
      className="w-full rounded-xl object-cover max-h-80"
      controls
      playsInline
      onLoadedMetadata={handleLoaded}
      onTimeUpdate={handleTimeUpdate}
    />
  );
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <article className="bg-beige-clair rounded-2xl overflow-hidden border border-border-light">
      {/* Header boarding pass */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-light">
        <div>
          <p className="font-semibold text-sm text-texte-principal">
            {post.user_name}
          </p>
          <p className="font-mono text-xs text-texte-tertiaire">
            VOL SE-15052026
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-xs text-texte-secondaire">
            {formatTime(post.created_at)}
          </p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-border-light text-texte-secondaire">
            {post.type === "text" ? "✍ Message" : post.type === "photo" ? "📷 Photo" : "🎬 Vidéo"}
          </span>
        </div>
      </div>

      {/* Contenu */}
      <div className="px-4 py-4">
        {post.type === "text" && post.content && (
          <TextPost content={post.content} />
        )}
        {post.type === "photo" && post.media_url && (
          <PhotoPost url={post.media_url} />
        )}
        {post.type === "video" && post.media_url && (
          <VideoPost
            url={post.media_url}
            start={post.video_start ?? 0}
            duration={post.video_duration ?? 60}
          />
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-border-light flex items-center justify-between">
        <p className="font-mono text-xs text-texte-tertiaire tracking-wide">
          PASSAGER · {post.user_name.split(" ")[0].toUpperCase()}
        </p>
        {post.status === "pending" && (
          <span className="text-xs text-dore font-mono">EN ATTENTE</span>
        )}
      </div>
    </article>
  );
}
