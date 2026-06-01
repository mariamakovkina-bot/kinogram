const state = {
  currentUser: "Мария",
  currentChat: "anya",
  posts: [
    {
      id: 1,
      author: "Аня",
      avatar: "А",
      time: "12 минут назад",
      text: "Давайте сегодня устроим совместный просмотр. Я за серию чего-нибудь уютного и потом музыку в фоне.",
      media: "assets/media-collage.png",
      likes: 18,
      comments: 6,
      liked: false,
    },
    {
      id: 2,
      author: "Илья",
      avatar: "И",
      time: "вчера",
      text: "Собрал плейлист для дороги и тестирую, как он выглядит в ленте. Уже хочется кнопку общего прослушивания.",
      media: "",
      likes: 11,
      comments: 3,
      liked: true,
    },
  ],
  chats: {
    anya: {
      name: "Аня",
      avatar: "А",
      status: "онлайн",
      preview: "Запускаем кино вечером?",
      messages: [
        { from: "Аня", text: "Запускаем кино вечером?", time: "18:20" },
        { from: "me", text: "Да, хочу проверить совместный просмотр.", time: "18:22" },
        { from: "Аня", text: "Тогда я позову ребят в тестовую комнату.", time: "18:24" },
      ],
    },
    ilya: {
      name: "Илья",
      avatar: "И",
      status: "слушает музыку",
      preview: "Я добавил трек в подборку.",
      messages: [
        { from: "Илья", text: "Я добавил трек в подборку.", time: "15:03" },
        { from: "me", text: "Супер, потом сделаем общий плейлист.", time: "15:05" },
      ],
    },
    dasha: {
      name: "Даша",
      avatar: "Д",
      status: "была недавно",
      preview: "Пост с видео уже в ленте.",
      messages: [
        { from: "Даша", text: "Пост с видео уже в ленте.", time: "11:40" },
        { from: "me", text: "Вижу, выглядит живо.", time: "11:42" },
      ],
    },
  },
  media: [
    { type: "Фильм", title: "Ночной поезд", meta: "1 ч 48 мин · драма" },
    { type: "Сериал", title: "Наш чат", meta: "2 сезон · 8 серий" },
    { type: "Музыка", title: "Midnight Messages", meta: "плейлист · 34 трека" },
    { type: "Клип", title: "Летний двор", meta: "4 мин · друзья" },
    { type: "Подкаст", title: "После титров", meta: "28 мин · кино" },
    { type: "Альбом", title: "Soft Signal", meta: "12 треков · indie pop" },
  ],
};

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => [...document.querySelectorAll(selector)];

function switchView(viewName) {
  qsa(".nav-item[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });
  qsa(".view").forEach((view) => view.classList.remove("active"));
  qs(`#${viewName}View`).classList.add("active");
}

function renderFeed(posts = state.posts) {
  qs("#feedList").innerHTML = posts
    .map(
      (post) => `
        <article class="post-card">
          <div class="post-body">
            <div class="post-author">
              <span class="avatar">${post.avatar}</span>
              <div>
                <strong>${post.author}</strong>
                <small>${post.time}</small>
              </div>
            </div>
            <p>${post.text}</p>
          </div>
          ${post.media ? `<img class="post-media" src="${post.media}" alt="Медиа в посте ${post.author}" />` : ""}
          <div class="post-actions">
            <button class="action-pill ${post.liked ? "active" : ""}" type="button" data-like="${post.id}">
              ♥ ${post.likes}
            </button>
            <button class="action-pill" type="button">💬 ${post.comments}</button>
            <button class="action-pill" type="button">↗ Поделиться</button>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderChats() {
  qs("#chatList").innerHTML = Object.entries(state.chats)
    .map(
      ([id, chat]) => `
        <button class="chat-person ${id === state.currentChat ? "active" : ""}" type="button" data-chat="${id}">
          <span class="avatar">${chat.avatar}</span>
          <span>
            <strong>${chat.name}</strong>
            <span>${chat.preview}</span>
          </span>
        </button>
      `,
    )
    .join("");
  renderMessages();
}

function renderMessages() {
  const chat = state.chats[state.currentChat];
  qs("#chatTitle").textContent = chat.name;
  qs("#chatStatus").textContent = chat.status;
  qs("#messages").innerHTML = chat.messages
    .map(
      (message) => `
        <div class="message ${message.from === "me" ? "me" : ""}">
          ${message.text}
          <span class="message-time">${message.time}</span>
        </div>
      `,
    )
    .join("");
  qs("#messages").scrollTop = qs("#messages").scrollHeight;
}

function renderMedia() {
  qs("#mediaGrid").innerHTML = state.media
    .map(
      (item) => `
        <article class="media-card">
          <div class="media-thumb">${item.type}</div>
          <div>
            <h3>${item.title}</h3>
            <p>${item.meta}</p>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderFriends() {
  const friends = [
    ["А", "Аня"],
    ["И", "Илья"],
    ["Д", "Даша"],
  ];

  qs("#friendsOnline").innerHTML = friends
    .map(
      ([avatar, name]) => `
        <div class="friend-row">
          <div><span class="avatar">${avatar}</span><strong>${name}</strong></div>
          <span class="online-dot" aria-label="онлайн"></span>
        </div>
      `,
    )
    .join("");
}

function getNow() {
  return new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

qsa(".auth-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    qsa(".auth-tab").forEach((item) => item.classList.remove("active"));
    qsa(".auth-form").forEach((form) => form.classList.remove("active"));
    tab.classList.add("active");
    qs(tab.dataset.authTab === "login" ? "#loginForm" : "#registerForm").classList.add("active");
  });
});

qsa(".auth-form").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    qs("#authShell").classList.add("hidden");
    qs("#appShell").classList.remove("hidden");
  });
});

qsa(".nav-item[data-view]").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.view));
});

qs("#logoutButton").addEventListener("click", () => {
  qs("#appShell").classList.add("hidden");
  qs("#authShell").classList.remove("hidden");
});

qs("#newPostShortcut").addEventListener("click", () => {
  switchView("feed");
  qs("#postText").focus();
});

qs("#postForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = qs("#postText").value.trim();
  const file = qs("#postFile").files[0];
  if (!text && !file) return;

  const post = {
    id: Date.now(),
    author: state.currentUser,
    avatar: "М",
    time: "только что",
    text: text || "Новый медиа-пост",
    media: file ? URL.createObjectURL(file) : "",
    likes: 0,
    comments: 0,
    liked: false,
  };

  state.posts.unshift(post);
  qs("#postForm").reset();
  renderFeed();
});

qs("#feedList").addEventListener("click", (event) => {
  const likeButton = event.target.closest("[data-like]");
  if (!likeButton) return;
  const post = state.posts.find((item) => item.id === Number(likeButton.dataset.like));
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  renderFeed();
});

qs("#chatList").addEventListener("click", (event) => {
  const chatButton = event.target.closest("[data-chat]");
  if (!chatButton) return;
  state.currentChat = chatButton.dataset.chat;
  renderChats();
});

qs("#messageForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = qs("#messageInput");
  const text = input.value.trim();
  if (!text) return;
  state.chats[state.currentChat].messages.push({ from: "me", text, time: getNow() });
  state.chats[state.currentChat].preview = text;
  input.value = "";
  renderChats();
});

qs("#globalSearch").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  if (!query) {
    renderFeed();
    return;
  }
  const filtered = state.posts.filter((post) =>
    [post.author, post.text].some((value) => value.toLowerCase().includes(query)),
  );
  renderFeed(filtered);
});

function startWatchParty() {
  const status = "Комната запущена: можно звать друзей и синхронно смотреть фильм.";
  qs("#watchStatus").textContent = status;
  qs("#watchInlineStatus").textContent = status;
  qs("#startWatchParty").textContent = "Просмотр запущен";
}

qs("#startWatchParty").addEventListener("click", startWatchParty);
document.addEventListener("click", (event) => {
  if (event.target.closest("#startWatchParty")) startWatchParty();
});

let playing = true;
let progress = 42;
qs("#playButton").addEventListener("click", () => {
  playing = !playing;
  qs("#playButton").textContent = playing ? "Ⅱ" : "▶";
});

setInterval(() => {
  if (!playing) return;
  progress = progress >= 100 ? 0 : progress + 2;
  qs("#trackProgress").style.width = `${progress}%`;
}, 1200);

renderFeed();
renderChats();
renderMedia();
renderFriends();
