# Supabase Setup

## 1. Создай проект

1. Открой Supabase.
2. Создай новый project.
3. Дождись, пока Supabase подготовит базу.

## 2. Добавь ключи в приложение

Скопируй `.env.example` в `.env` и заполни значения:

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
```

Где взять:

- `VITE_SUPABASE_URL`: Project Settings -> API -> Project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Connect -> Framework -> React или Project Settings -> API -> publishable/anon public key

## 3. Создай таблицу profiles

В Supabase открой SQL Editor и выполни файл:

```text
supabase/migrations/001_profiles_auth.sql
```

Этот SQL:

- создает таблицу `profiles`;
- включает Row Level Security;
- добавляет политики доступа;
- создает trigger, который автоматически добавляет профиль после регистрации пользователя.

## 4. Создай таблицы ленты и Storage bucket

В том же SQL Editor выполни файл:

```text
supabase/migrations/002_feed_posts_storage.sql
```

Этот SQL:

- создает bucket `post-media`;
- создает таблицы `posts`, `post_attachments`, `post_likes`;
- включает Row Level Security;
- добавляет политики для чтения постов, создания своих постов, загрузки своих файлов и лайков.

## 5. Проверь Auth

1. Запусти проект:

```bash
npm run dev
```

2. Открой приложение.
3. Зарегистрируй нового пользователя.
4. Если подтверждение почты включено, подтверди email.
5. Войди в аккаунт.

После входа приватные страницы Kinogram откроются автоматически.

## 6. Проверь ленту

1. Открой ленту.
2. Напиши текстовый пост.
3. Добавь фото к посту.
4. Нажми лайк.
5. Обнови страницу.

Если SQL выполнен правильно, посты и лайки останутся после обновления страницы.
