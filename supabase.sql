-- 1) این فایل را در Supabase > SQL Editor اجرا کنید.
-- 2) در Authentication > Users حساب مدیر را خودتان ایجاد کنید.
-- 3) ثبت‌نام عمومی را در Authentication settings غیرفعال نگه دارید.
-- 4) این سیاست‌ها به حساب احراز هویت‌شده اجازه مدیریت می‌دهند؛
--    فقط حساب مدیر را ایجاد کنید و اطلاعات ورود را با دیگران به اشتراک نگذارید.

create extension if not exists pgcrypto;

create table if not exists public.site_profile (
  id integer primary key default 1 check (id = 1),
  name text not null default 'گلشیفته لبافی',
  tagline text not null default 'آرایشگر و استایلیست مو',
  bio text not null default '',
  phone text not null default '09134049592',
  instagram text not null default 'https://www.instagram.com/golshifteh.labafi.hairstylist',
  threads text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.site_profile (id)
values (1)
on conflict (id) do nothing;

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  media_type text not null check (media_type in ('image','video','link')),
  media_url text not null,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.site_profile enable row level security;
alter table public.gallery_items enable row level security;

drop policy if exists "Public can read site profile" on public.site_profile;
create policy "Public can read site profile" on public.site_profile
for select using (true);

drop policy if exists "Authenticated admins manage site profile" on public.site_profile;
create policy "Authenticated admins manage site profile" on public.site_profile
for all to authenticated using (true) with check (true);

drop policy if exists "Public can read published portfolio" on public.gallery_items;
create policy "Public can read published portfolio" on public.gallery_items
for select using (is_published = true);

drop policy if exists "Authenticated admins read all portfolio" on public.gallery_items;
create policy "Authenticated admins read all portfolio" on public.gallery_items
for select to authenticated using (true);

drop policy if exists "Authenticated admins insert portfolio" on public.gallery_items;
create policy "Authenticated admins insert portfolio" on public.gallery_items
for insert to authenticated with check (true);

drop policy if exists "Authenticated admins update portfolio" on public.gallery_items;
create policy "Authenticated admins update portfolio" on public.gallery_items
for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated admins delete portfolio" on public.gallery_items;
create policy "Authenticated admins delete portfolio" on public.gallery_items
for delete to authenticated using (true);

-- مخزن عمومی فقط برای نمایش فایل‌هاست؛ نوشتن و حذف به کاربران واردشده محدود است.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  104857600,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 104857600,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public reads portfolio media" on storage.objects;
create policy "Public reads portfolio media" on storage.objects
for select using (bucket_id = 'portfolio');

drop policy if exists "Authenticated admins upload portfolio media" on storage.objects;
create policy "Authenticated admins upload portfolio media" on storage.objects
for insert to authenticated with check (bucket_id = 'portfolio');

drop policy if exists "Authenticated admins update portfolio media" on storage.objects;
create policy "Authenticated admins update portfolio media" on storage.objects
for update to authenticated using (bucket_id = 'portfolio') with check (bucket_id = 'portfolio');

drop policy if exists "Authenticated admins delete portfolio media" on storage.objects;
create policy "Authenticated admins delete portfolio media" on storage.objects
for delete to authenticated using (bucket_id = 'portfolio');

-- اگر کاربران دیگری باید نقش‌های متفاوت داشته باشند، به‌جای سیاست عمومی authenticated
-- نقش/شناسه مدیر را جداگانه بررسی کنید؛ ثبت‌نام عمومی را فعال نکنید.