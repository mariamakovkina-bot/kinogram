import { FormEvent, useState } from "react";
import { Avatar } from "../../shared/components/Avatar";
import type { FeedPost } from "./feedApi";

type FeedViewProps = {
  posts: FeedPost[];
  error: string | null;
  isLoading: boolean;
  isSubmitting: boolean;
  onCreatePost: (text: string, file?: File) => Promise<void>;
  onToggleLike: (post: FeedPost) => Promise<void>;
};

export function FeedView({ posts, error, isLoading, isSubmitting, onCreatePost, onToggleLike }: FeedViewProps) {
  const [postText, setPostText] = useState("");
  const [postFile, setPostFile] = useState<File | undefined>();

  async function submitPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = postText.trim();
    if (!text && !postFile) return;
    await onCreatePost(text, postFile);
    setPostText("");
    setPostFile(undefined);
    event.currentTarget.reset();
  }

  return (
    <section className="view active" aria-label="Лента">
      <form className="composer" onSubmit={submitPost}>
        <textarea value={postText} onChange={(event) => setPostText(event.target.value)} rows={3} placeholder="Что покажем друзьям сегодня?" />
        <div className="composer-row">
          <label className="file-chip">
            <input type="file" accept="image/*,video/*" onChange={(event) => setPostFile(event.target.files?.[0])} />
            {postFile ? postFile.name : "Фото/видео"}
          </label>
          <button className="primary-action compact" type="submit" disabled={isSubmitting || (!postText.trim() && !postFile)}>
            {isSubmitting ? "Публикуем..." : "Опубликовать"}
          </button>
        </div>
      </form>
      {error ? <p className="state-message error">{error}</p> : null}
      {isLoading ? <p className="state-message">Загружаем ленту...</p> : null}
      {!isLoading && !error && posts.length === 0 ? <p className="state-message">Пока нет постов. Напиши первый.</p> : null}
      <div className="feed-list">
        {posts.map((post) => (
          <article className="post-card" key={post.id}>
            <div className="post-body">
              <div className="post-author">
                <Avatar label={post.avatar} />
                <div>
                  <strong>{post.author}</strong>
                  <small>{post.time}</small>
                </div>
              </div>
              <p>{post.text}</p>
            </div>
            {post.media ? <img className="post-media" src={post.media} alt={`Медиа в посте ${post.author}`} /> : null}
            <div className="post-actions">
              <button className={`action-pill ${post.liked ? "active" : ""}`} type="button" onClick={() => void onToggleLike(post)}>
                ♥ {post.likes}
              </button>
              <button className="action-pill" type="button">
                💬 {post.comments}
              </button>
              <button className="action-pill" type="button">
                ↗ Поделиться
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
