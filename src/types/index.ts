export type PostType = "text" | "photo" | "video";
export type PostStatus = "pending" | "validated" | "rejected" | "archived";

export interface Post {
  id: string;
  created_at: string;
  user_name: string;
  user_id: string;
  type: PostType;
  content: string | null;
  media_url: string | null;
  video_start: number | null;
  video_duration: number | null;
  status: PostStatus;
  deleted_at?: string | null;
  deleted_by_admin?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
}
