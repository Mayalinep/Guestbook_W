export type PostType = "text" | "photo" | "video";
export type PostStatus = "pending" | "validated" | "rejected";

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
}

export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
}
