insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'post-media',
  'post-media',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete cascade not null,
  body text,
  visibility text not null default 'friends' check (visibility in ('private', 'friends', 'public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.post_attachments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade not null,
  file_url text not null,
  file_path text not null,
  file_type text not null check (file_type in ('image', 'video')),
  created_at timestamptz not null default now()
);

create table if not exists public.post_likes (
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_author_id_idx on public.posts (author_id);
create index if not exists post_attachments_post_id_idx on public.post_attachments (post_id);
create index if not exists post_likes_post_id_idx on public.post_likes (post_id);

alter table public.posts enable row level security;
alter table public.post_attachments enable row level security;
alter table public.post_likes enable row level security;

drop policy if exists "authenticated users can read posts" on public.posts;
create policy "authenticated users can read posts"
  on public.posts
  for select
  to authenticated
  using (true);

drop policy if exists "users can create own posts" on public.posts;
create policy "users can create own posts"
  on public.posts
  for insert
  to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "users can update own posts" on public.posts;
create policy "users can update own posts"
  on public.posts
  for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

drop policy if exists "users can delete own posts" on public.posts;
create policy "users can delete own posts"
  on public.posts
  for delete
  to authenticated
  using (auth.uid() = author_id);

drop policy if exists "authenticated users can read post attachments" on public.post_attachments;
create policy "authenticated users can read post attachments"
  on public.post_attachments
  for select
  to authenticated
  using (true);

drop policy if exists "post authors can create attachments" on public.post_attachments;
create policy "post authors can create attachments"
  on public.post_attachments
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.posts
      where posts.id = post_attachments.post_id
        and posts.author_id = auth.uid()
    )
  );

drop policy if exists "authenticated users can read likes" on public.post_likes;
create policy "authenticated users can read likes"
  on public.post_likes
  for select
  to authenticated
  using (true);

drop policy if exists "users can like as themselves" on public.post_likes;
create policy "users can like as themselves"
  on public.post_likes
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "users can remove their likes" on public.post_likes;
create policy "users can remove their likes"
  on public.post_likes
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "authenticated users can read post media" on storage.objects;
create policy "authenticated users can read post media"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'post-media');

drop policy if exists "users can upload own post media" on storage.objects;
create policy "users can upload own post media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'post-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "users can update own post media" on storage.objects;
create policy "users can update own post media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'post-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'post-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "users can delete own post media" on storage.objects;
create policy "users can delete own post media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'post-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
