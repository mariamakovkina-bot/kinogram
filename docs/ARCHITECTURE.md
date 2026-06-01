# Kinogram Architecture

## Цель MVP

Kinogram начинается как закрытая социальная платформа для друзей: пользователь регистрируется, заполняет профиль, публикует посты, общается в личных чатах и открывает медиа-раздел с музыкой/видео как следующую продуктовую зону.

Первый рабочий MVP не пытается сразу заменить VK, Telegram, Netflix и Spotify. Он должен доказать базовый сценарий:

1. Пользователь может зарегистрироваться и войти.
2. У пользователя есть профиль.
3. Пользователь видит ленту друзей.
4. Пользователь может создать пост с текстом и фото.
5. Пользователь может переписываться в личном чате.
6. Пользователь может открыть медиа-раздел и создать комнату совместного просмотра в базовом виде.

## Предлагаемый стек

### Frontend

- React + Vite
- TypeScript
- React Router
- TanStack Query для загрузки и кеширования данных
- Supabase JS client
- CSS Modules или Tailwind CSS

Причина: это быстрый путь от текущего HTML-прототипа к настоящему приложению, которое потом можно превратить в PWA и частично переиспользовать при переносе в мобильную разработку.

### Backend

- Supabase Auth
- Supabase Postgres
- Supabase Realtime
- Supabase Storage
- Row Level Security policies

Причина: для закрытого теста с друзьями не нужно сразу писать большой backend с нуля. Supabase закрывает регистрацию, базу, realtime-чаты, хранение файлов и права доступа.

### Позже

Если проект вырастет, можно добавить отдельный backend:

- Node.js + NestJS или Fastify
- Очереди для обработки видео
- CDN для медиа
- Собственный сервис рекомендаций
- Модерация контента

Но на старте это лишняя сложность.

## Основные модули приложения

### Auth

Отвечает за регистрацию, вход, выход и восстановление доступа.

Экран:

- `/login`
- `/register`

Функции:

- регистрация по email и паролю;
- вход по email и паролю;
- выход;
- защита приватных страниц;
- создание профиля после регистрации.

### Profile

Отвечает за личную страницу пользователя.

Экран:

- `/profile/:username`
- `/settings/profile`

Функции:

- аватар;
- имя;
- username;
- описание;
- список постов пользователя;
- базовые настройки приватности.

### Feed

Главная лента.

Экран:

- `/feed`

Функции первого MVP:

- список постов;
- создание текстового поста;
- загрузка фото;
- лайк;
- комментарии позже.

На первом этапе сортировка простая: новые посты сверху.

### Friends

Контакты и доступ к приватному контенту.

Экран:

- `/friends`

Функции первого MVP:

- список друзей;
- поиск пользователя;
- запрос в друзья;
- принять или отклонить запрос.

### Chats

Личные переписки.

Экран:

- `/chats`
- `/chats/:conversationId`

Функции первого MVP:

- список диалогов;
- отправка текстового сообщения;
- получение сообщений в реальном времени;
- unread-счетчик позже;
- вложения позже.

### Media

Зона кино, сериалов, музыки и совместных просмотров.

Экран:

- `/media`
- `/media/rooms/:roomId`

Функции первого MVP:

- список тестовых медиа-подборок;
- создание комнаты просмотра;
- приглашение друзей вручную;
- чат рядом с комнатой позже;
- синхронизация play/pause позже.

Важно: для публичной версии нельзя хранить и раздавать чужие фильмы/музыку без прав. На закрытом MVP используем только свои файлы, тестовые материалы или легальные источники.

## Структура frontend-проекта

```text
src/
  app/
    App.tsx
    router.tsx
    providers.tsx
  shared/
    components/
    hooks/
    lib/
    styles/
    types/
  features/
    auth/
    profile/
    feed/
    friends/
    chats/
    media/
  entities/
    user/
    post/
    friendship/
    conversation/
    message/
    media/
```

Подход: фичи хранят экраны, формы и действия; entities хранят типы, запросы и базовую бизнес-логику.

## Первичная схема базы данных

### profiles

Профиль пользователя, связанный с Supabase Auth user.

```sql
profiles (
  id uuid primary key references auth.users(id),
  username text unique not null,
  display_name text not null,
  avatar_url text,
  bio text,
  created_at timestamptz default now()
)
```

### friendships

Связи между пользователями.

```sql
friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references profiles(id) not null,
  addressee_id uuid references profiles(id) not null,
  status text not null check (status in ('pending', 'accepted', 'blocked')),
  created_at timestamptz default now(),
  unique (requester_id, addressee_id)
)
```

### posts

Посты в ленте.

```sql
posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references profiles(id) not null,
  body text,
  visibility text not null default 'friends' check (visibility in ('private', 'friends', 'public')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
)
```

### post_attachments

Фото и видео в постах.

```sql
post_attachments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade not null,
  file_url text not null,
  file_type text not null check (file_type in ('image', 'video')),
  created_at timestamptz default now()
)
```

### post_likes

Лайки.

```sql
post_likes (
  post_id uuid references posts(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (post_id, user_id)
)
```

### conversations

Диалоги.

```sql
conversations (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'direct' check (type in ('direct', 'group')),
  title text,
  created_at timestamptz default now()
)
```

### conversation_members

Участники диалогов.

```sql
conversation_members (
  conversation_id uuid references conversations(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (conversation_id, user_id)
)
```

### messages

Сообщения.

```sql
messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade not null,
  sender_id uuid references profiles(id) not null,
  body text not null,
  created_at timestamptz default now()
)
```

### media_items

Медиа-каталог.

```sql
media_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles(id),
  title text not null,
  kind text not null check (kind in ('movie', 'series', 'music', 'video')),
  file_url text,
  cover_url text,
  created_at timestamptz default now()
)
```

### watch_rooms

Комнаты совместного просмотра.

```sql
watch_rooms (
  id uuid primary key default gen_random_uuid(),
  host_id uuid references profiles(id) not null,
  media_item_id uuid references media_items(id),
  status text not null default 'open' check (status in ('open', 'ended')),
  playback_position_seconds int not null default 0,
  is_playing boolean not null default false,
  created_at timestamptz default now()
)
```

## Storage

Supabase Storage buckets:

- `avatars`
- `post-media`
- `chat-attachments`
- `media-covers`
- `media-files`

Для MVP начинаем с:

- `avatars`
- `post-media`

Видео и большие медиа-файлы добавляем позже, потому что там сразу появляются вопросы лимитов, обработки, превью и прав.

## Realtime

Realtime нужен для:

- новых сообщений в чате;
- обновления списка диалогов;
- статуса комнаты просмотра;
- возможно, онлайн-статуса.

Первый realtime-сценарий:

1. Пользователь открывает `/chats/:conversationId`.
2. Приложение подписывается на новые строки в `messages` для этого `conversation_id`.
3. Новое сообщение появляется без перезагрузки.

## Права доступа

Row Level Security обязательно включить для всех пользовательских таблиц.

Базовые правила:

- профиль может читать авторизованный пользователь;
- редактировать профиль может только владелец;
- пост виден автору и друзьям, если `visibility = 'friends'`;
- сообщение видят только участники диалога;
- отправить сообщение может только участник диалога;
- вложения доступны только тем, кто имеет доступ к связанному посту или чату.

## Первый технический этап

### Milestone 1: перевести прототип в React

Результат:

- проект запускается через Vite;
- текущие экраны перенесены в компоненты;
- навигация работает через React Router;
- данные пока моковые.

Задачи:

1. Создать Vite React TypeScript проект.
2. Разделить текущий `index.html`, `styles.css`, `script.js` на компоненты.
3. Сделать маршруты `/login`, `/feed`, `/chats`, `/media`, `/profile`.
4. Сохранить текущий визуальный стиль, но подготовить код к backend.

### Milestone 2: подключить Supabase Auth

Результат:

- регистрация работает реально;
- вход работает реально;
- приватные страницы закрыты для гостей;
- после регистрации создается профиль.

Задачи:

1. Создать Supabase проект.
2. Добавить `.env`.
3. Подключить Supabase client.
4. Сделать формы регистрации и входа.
5. Сделать auth provider на фронте.

### Milestone 3: настоящая лента

Результат:

- посты сохраняются в базе;
- фото загружаются в storage;
- лента загружается из базы;
- лайки сохраняются.

Статус: код фронтенда и SQL-миграция подготовлены. Чтобы включить в Supabase, выполнить `supabase/migrations/002_feed_posts_storage.sql` в SQL Editor.

### Milestone 4: настоящие чаты

Результат:

- можно создать диалог;
- сообщения сохраняются в базе;
- сообщения приходят в реальном времени.

### Milestone 5: закрытый тест

Результат:

- 5-10 друзей могут зарегистрироваться;
- можно постить;
- можно переписываться;
- можно собрать первые отзывы.

## Что не делаем в первой версии

- полноценный видеохостинг;
- загрузку фильмов и музыки без прав;
- алгоритмическую ленту;
- сложные рекомендации;
- мобильное приложение;
- публичный запуск;
- платные функции;
- end-to-end encryption.

Это важные вещи, но не для первого теста.

## Ближайшее действие

Следующий практический шаг: создать React + Vite + TypeScript проект и перенести текущий прототип в компонентную структуру. После этого подключаем Supabase.
