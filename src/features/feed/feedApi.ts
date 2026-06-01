import { User } from "@supabase/supabase-js";
import { supabase } from "../../shared/lib/supabase";

export type FeedPost = {
  id: string;
  authorId: string;
  author: string;
  avatar: string;
  time: string;
  text: string;
  media?: string;
  likes: number;
  comments: number;
  liked: boolean;
};

type PostRow = {
  id: string;
  author_id: string;
  body: string | null;
  created_at: string;
  profiles?: {
    display_name: string | null;
    username: string | null;
  } | null;
  post_attachments?: Array<{
    file_url: string;
    file_type: string;
  }>;
  post_likes?: Array<{
    user_id: string;
  }>;
};

function requireSupabase() {
  if (!supabase) throw new Error("Supabase не настроен.");
  return supabase;
}

function getInitial(label: string) {
  return label.trim().slice(0, 1).toUpperCase() || "K";
}

function formatPostTime(value: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function mapPost(row: PostRow, userId: string): FeedPost {
  const author = row.profiles?.display_name || row.profiles?.username || "Пользователь";
  const media = row.post_attachments?.find((attachment) => attachment.file_type === "image" || attachment.file_type === "video");
  const likes = row.post_likes ?? [];

  return {
    id: row.id,
    authorId: row.author_id,
    author,
    avatar: getInitial(author),
    time: formatPostTime(row.created_at),
    text: row.body ?? "",
    media: media?.file_url,
    likes: likes.length,
    comments: 0,
    liked: likes.some((like) => like.user_id === userId),
  };
}

export async function fetchFeedPosts(userId: string) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("posts")
    .select(
      `
        id,
        author_id,
        body,
        created_at,
        profiles:author_id (
          display_name,
          username
        ),
        post_attachments (
          file_url,
          file_type
        ),
        post_likes (
          user_id
        )
      `,
    )
    .order("created_at", { ascending: false });

  if (error) throw error;

  return ((data ?? []) as unknown as PostRow[]).map((post) => mapPost(post, userId));
}

export async function createFeedPost(input: { user: User; text: string; file?: File }) {
  const client = requireSupabase();
  const body = input.text.trim();
  if (!body && !input.file) throw new Error("Добавь текст или файл.");

  const { data: post, error: postError } = await client
    .from("posts")
    .insert({
      author_id: input.user.id,
      body,
      visibility: "friends",
    })
    .select("id")
    .single();

  if (postError) throw postError;

  if (input.file) {
    const extension = input.file.name.split(".").pop() || "bin";
    const fileType = input.file.type.startsWith("video/") ? "video" : "image";
    const storagePath = `${input.user.id}/${post.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await client.storage.from("post-media").upload(storagePath, input.file, {
      contentType: input.file.type,
      upsert: false,
    });

    if (uploadError) throw uploadError;

    const {
      data: { publicUrl },
    } = client.storage.from("post-media").getPublicUrl(storagePath);

    const { error: attachmentError } = await client.from("post_attachments").insert({
      post_id: post.id,
      file_url: publicUrl,
      file_path: storagePath,
      file_type: fileType,
    });

    if (attachmentError) throw attachmentError;
  }

  return post.id as string;
}

export async function togglePostLike(input: { postId: string; userId: string; liked: boolean }) {
  const client = requireSupabase();

  if (input.liked) {
    const { error } = await client.from("post_likes").delete().eq("post_id", input.postId).eq("user_id", input.userId);
    if (error) throw error;
    return;
  }

  const { error } = await client.from("post_likes").insert({
    post_id: input.postId,
    user_id: input.userId,
  });

  if (error) throw error;
}
