import { createClient } from "@supabase/supabase-js";
import type { Post } from "@/types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

export async function getPostsByUser(userId: string, userName?: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .or(userName ? `user_id.eq.${userId},user_name.eq.${userName}` : `user_id.eq.${userId}`)
    .neq("status", "archived")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getValidatedPostsByType(type: "text" | "photo" | "video"): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("type", type)
    .eq("status", "validated")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getValidatedPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "validated")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createPost(
  post: Omit<Post, "id" | "created_at" | "status">
): Promise<Post> {
  const { data, error } = await supabase
    .from("posts")
    .insert({ ...post, status: "pending" })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getPendingPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function updatePostStatus(
  id: string,
  status: "validated" | "rejected"
): Promise<void> {
  const { error } = await supabase
    .from("posts")
    .update({ status })
    .eq("id", id);

  if (error) throw error;
}

export async function deletePost(id: string): Promise<void> {
  // Récupérer le media_url avant suppression
  const { data: post } = await supabase
    .from("posts")
    .select("media_url")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw error;

  // Supprimer le fichier dans Storage si présent
  if (post?.media_url) {
    const url = new URL(post.media_url);
    // Le path dans le bucket est après "/object/public/media/"
    const pathMatch = url.pathname.match(/\/object\/public\/media\/(.+)/);
    if (pathMatch) {
      await supabase.storage.from("media").remove([pathMatch[1]]);
    }
  }
}

export async function uploadMedia(file: File, userId: string): Promise<string> {
  const ext = file.name.split(".").pop();
  const path = `${userId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from("media")
    .upload(path, file, { upsert: false, contentType: file.type });

  if (error) throw error;

  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return data.publicUrl;
}
