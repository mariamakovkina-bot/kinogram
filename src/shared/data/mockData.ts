import mediaCollage from "../../../assets/media-collage.png";

export type AppView = "feed" | "chats" | "media" | "profile";

export type Post = {
  id: number;
  author: string;
  avatar: string;
  time: string;
  text: string;
  media?: string;
  likes: number;
  comments: number;
  liked: boolean;
};

export type ChatMessage = {
  from: string;
  text: string;
  time: string;
};

export type Chat = {
  id: string;
  name: string;
  avatar: string;
  status: string;
  preview: string;
  messages: ChatMessage[];
};

export const initialPosts: Post[] = [
  {
    id: 1,
    author: "Аня",
    avatar: "А",
    time: "12 минут назад",
    text: "Давайте сегодня устроим совместный просмотр. Я за серию чего-нибудь уютного и потом музыку в фоне.",
    media: mediaCollage,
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
    likes: 11,
    comments: 3,
    liked: true,
  },
];

export const initialChats: Chat[] = [
  {
    id: "anya",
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
  {
    id: "ilya",
    name: "Илья",
    avatar: "И",
    status: "слушает музыку",
    preview: "Я добавил трек в подборку.",
    messages: [
      { from: "Илья", text: "Я добавил трек в подборку.", time: "15:03" },
      { from: "me", text: "Супер, потом сделаем общий плейлист.", time: "15:05" },
    ],
  },
  {
    id: "dasha",
    name: "Даша",
    avatar: "Д",
    status: "была недавно",
    preview: "Пост с видео уже в ленте.",
    messages: [
      { from: "Даша", text: "Пост с видео уже в ленте.", time: "11:40" },
      { from: "me", text: "Вижу, выглядит живо.", time: "11:42" },
    ],
  },
];

export const mediaItems = [
  { type: "Фильм", title: "Ночной поезд", meta: "1 ч 48 мин · драма" },
  { type: "Сериал", title: "Наш чат", meta: "2 сезон · 8 серий" },
  { type: "Музыка", title: "Midnight Messages", meta: "плейлист · 34 трека" },
  { type: "Клип", title: "Летний двор", meta: "4 мин · друзья" },
  { type: "Подкаст", title: "После титров", meta: "28 мин · кино" },
  { type: "Альбом", title: "Soft Signal", meta: "12 треков · indie pop" },
];

export { mediaCollage };
