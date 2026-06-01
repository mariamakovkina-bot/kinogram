import { useEffect, useMemo, useState } from "react";
import { AuthScreen } from "../features/auth/AuthScreen";
import { ChatsView } from "../features/chats/ChatsView";
import { FeedView } from "../features/feed/FeedView";
import { createFeedPost, FeedPost, fetchFeedPosts, togglePostLike } from "../features/feed/feedApi";
import { MediaView } from "../features/media/MediaView";
import { ProfileView } from "../features/profile/ProfileView";
import { useAuth } from "../features/auth/model/AuthProvider";
import { Avatar } from "../shared/components/Avatar";
import { AppView, ChatMessage, initialChats } from "../shared/data/mockData";

const navigation: Array<{ view: AppView; icon: string; label: string }> = [
  { view: "feed", icon: "⌂", label: "Лента" },
  { view: "chats", icon: "✉", label: "Чаты" },
  { view: "media", icon: "▶", label: "Медиа" },
  { view: "profile", icon: "●", label: "Профиль" },
];

export function App() {
  const { user, isLoading, signOut } = useAuth();
  const [activeView, setActiveView] = useState<AppView>("feed");
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [chats, setChats] = useState(initialChats);
  const [search, setSearch] = useState("");
  const [playing, setPlaying] = useState(true);
  const [isFeedLoading, setIsFeedLoading] = useState(false);
  const [isPostSubmitting, setIsPostSubmitting] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return posts;
    return posts.filter((post) => [post.author, post.text].some((value) => value.toLowerCase().includes(query)));
  }, [posts, search]);

  async function loadFeed() {
    if (!user) return;
    setIsFeedLoading(true);
    setFeedError(null);

    try {
      setPosts(await fetchFeedPosts(user.id));
    } catch (error) {
      setFeedError(error instanceof Error ? error.message : "Не удалось загрузить ленту.");
    } finally {
      setIsFeedLoading(false);
    }
  }

  useEffect(() => {
    void loadFeed();
  }, [user?.id]);

  async function createPost(text: string, file?: File) {
    if (!user) return;
    setIsPostSubmitting(true);
    setFeedError(null);

    try {
      await createFeedPost({ user, text, file });
      await loadFeed();
    } catch (error) {
      setFeedError(error instanceof Error ? error.message : "Не удалось опубликовать пост.");
    } finally {
      setIsPostSubmitting(false);
    }
  }

  async function toggleLike(post: FeedPost) {
    if (!user) return;
    setFeedError(null);

    setPosts((currentPosts) =>
      currentPosts.map((currentPost) =>
        currentPost.id === post.id
          ? {
              ...currentPost,
              liked: !currentPost.liked,
              likes: currentPost.likes + (currentPost.liked ? -1 : 1),
            }
          : currentPost,
      ),
    );

    try {
      await togglePostLike({ postId: post.id, userId: user.id, liked: post.liked });
    } catch (error) {
      setFeedError(error instanceof Error ? error.message : "Не удалось обновить лайк.");
      await loadFeed();
    }
  }

  function sendMessage(chatId: string, message: ChatMessage) {
    setChats((currentChats) =>
      currentChats.map((chat) =>
        chat.id === chatId
          ? {
              ...chat,
              preview: message.text,
              messages: [...chat.messages, message],
            }
          : chat,
      ),
    );
  }

  if (isLoading) {
    return (
      <div className="loading-shell">
        <div className="brand-mark">K</div>
        <strong>Загружаем Kinogram...</strong>
      </div>
    );
  }

  if (!user) return <AuthScreen />;

  return (
    <main className="app-shell">
      <nav className="sidebar" aria-label="Основная навигация">
        <div className="sidebar-brand">
          <span className="brand-mark small">K</span>
          <strong>Kinogram</strong>
        </div>
        {navigation.map((item) => (
          <button
            className={`nav-item ${activeView === item.view ? "active" : ""}`}
            type="button"
            key={item.view}
            title={item.label}
            onClick={() => setActiveView(item.view)}
          >
            <span aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
        <button className="nav-item ghost" type="button" title="Выйти" onClick={() => void signOut()}>
          <span aria-hidden="true">↩</span>
          <span>Выйти</span>
        </button>
      </nav>

      <section className="main-stage">
        <header className="topbar">
          <label className="search">
            <span aria-hidden="true">⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск друзей, фильмов, музыки" />
          </label>
          <button className="icon-button" type="button" title="Новый пост" onClick={() => setActiveView("feed")}>
            ＋
          </button>
        </header>

        {activeView === "feed" ? (
          <FeedView
            posts={filteredPosts}
            error={feedError}
            isLoading={isFeedLoading}
            isSubmitting={isPostSubmitting}
            onCreatePost={createPost}
            onToggleLike={toggleLike}
          />
        ) : null}
        {activeView === "chats" ? <ChatsView chats={chats} onSendMessage={sendMessage} /> : null}
        {activeView === "media" ? <MediaView /> : null}
        {activeView === "profile" ? <ProfileView /> : null}
      </section>

      <aside className="right-rail">
        <section className="mini-player">
          <span className="eyebrow">сейчас играет</span>
          <strong>Midnight Messages</strong>
          <div className="player-row">
            <button className="icon-button" type="button" title={playing ? "Пауза" : "Играть"} onClick={() => setPlaying((value) => !value)}>
              {playing ? "Ⅱ" : "▶"}
            </button>
            <div className="progress">
              <span />
            </div>
          </div>
        </section>
        <section className="friend-panel">
          <h3>Друзья онлайн</h3>
          {[
            ["А", "Аня"],
            ["И", "Илья"],
            ["Д", "Даша"],
          ].map(([avatar, name]) => (
            <div className="friend-row" key={name}>
              <div>
                <Avatar label={avatar} />
                <strong>{name}</strong>
              </div>
              <span className="online-dot" aria-label="онлайн" />
            </div>
          ))}
        </section>
        <section className="watch-panel">
          <h3>Совместный просмотр</h3>
          <p>Комнату можно запускать из медиараздела.</p>
        </section>
      </aside>
    </main>
  );
}
