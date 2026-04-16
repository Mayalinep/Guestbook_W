const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};

function extFromUrl(url: string): string | undefined {
  const path = url.split("?")[0];
  const m = path.match(/\.([a-z0-9]+)$/i);
  return m?.[1]?.toLowerCase();
}

function sanitizeBaseName(name: string): string {
  return name
    .replace(/[^\w\-àâäéèêëïîôùûüç\s]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

/** Télécharge un fichier média public (blob + lien) avec repli si CORS bloque fetch. */
export async function downloadMediaUrl(url: string, baseName: string): Promise<void> {
  const safe = sanitizeBaseName(baseName) || "air-doudou-media";

  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) throw new Error("fetch failed");
    const blob = await res.blob();
    const mime = blob.type || res.headers.get("content-type") || "";
    const ext =
      MIME_TO_EXT[mime] ??
      extFromUrl(url) ??
      (mime.startsWith("video/") ? "mp4" : mime.startsWith("image/") ? "jpg" : "bin");

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${safe}.${ext}`;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  } catch {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

export function defaultDownloadBaseName(prefix: string, createdAt: string, id: string): string {
  const date = new Date(createdAt).toISOString().slice(0, 10);
  const shortId = id.replace(/-/g, "").slice(0, 8);
  return `air-doudou-${prefix}-${date}-${shortId}`;
}
