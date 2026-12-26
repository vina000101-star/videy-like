create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  url text not null check (url like 'https://%'),
  thumb text default '', description text default '' check (char_length(description) <= 2000),
  uploader text default '' check (char_length(uploader) <= 40), duration text default '00:00',
  views int not null default 0, likes int not null default 0, created_at timestamptz not null default now());
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos on delete cascade,
  name text not null check (char_length(name) <= 40),
  text text not null check (char_length(text) between 1 and 1000),
  likes int not null default 0, created_at timestamptz not null default now());
create table public.reports (
  id bigint generated always as identity primary key,
  text text not null check (char_length(text) <= 1000), page text, created_at timestamptz default now());

alter table public.videos enable row level security;
alter table public.comments enable row level security;
alter table public.reports enable row level security;
revoke all on public.videos, public.comments, public.reports from anon, authenticated;
grant select on public.videos, public.comments to anon;
grant insert (title, url, thumb, description, uploader, duration) on public.videos to anon;
grant insert (video_id, name, text) on public.comments to anon;
grant insert (text, page) on public.reports to anon;
create policy "baca video" on public.videos for select to anon using (true);
create policy "tambah video" on public.videos for insert to anon with check (true);
create policy "baca komentar" on public.comments for select to anon using (true);
create policy "tambah komentar" on public.comments for insert to anon with check (true);
create policy "tambah laporan" on public.reports for insert to anon with check (true);

create function public.add_view(vid uuid) returns void language sql security definer set search_path = '' as
$$ update public.videos set views = views + 1 where id = vid $$;
create function public.like_video(vid uuid) returns void language sql security definer set search_path = '' as
$$ update public.videos set likes = likes + 1 where id = vid $$;
create function public.like_comment(cid uuid) returns void language sql security definer set search_path = '' as
$$ update public.comments set likes = likes + 1 where id = cid $$;
grant execute on function public.add_view(uuid), public.like_video(uuid), public.like_comment(uuid) to anon;

alter publication supabase_realtime add table public.videos, public.comments;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800, array['video/mp4','video/webm','image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "upload videos" on storage.objects for insert to anon with check (bucket_id = 'videos');
