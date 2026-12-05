-- راه‌اندازی امن سایت گلشیفته لبافی در Supabase
-- ۱) این فایل را در SQL Editor اجرا کنید.
-- ۲) در Authentication > Users فقط حساب مدیر را خودتان بسازید.
-- ۳) سپس ایمیل واقعی مدیر را در دستور INSERT انتهای فایل جایگزین کنید و همان دستور را اجرا کنید.
-- ۴) ثبت‌نام عمومی کاربران (Allow new users to sign up) را خاموش نگه دارید.
-- کلید service_role هرگز نباید در فایل‌های سایت یا GitHub قرار بگیرد.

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
insert into public.site_profile (id) values (1) on conflict (id) do nothing;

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

-- فقط شناسه‌هایی که مالک سایت به‌صورت دستی وارد این جدول کند مدیر هستند.
create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.site_admins enable row level security;
revoke all on table public.site_admins from anon, authenticated;

create or replace function public.is_site_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.site_admins where user_id = auth.uid());
$$;
revoke all on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;

alter table public.site_profile enable row level security;
alter table public.gallery_items enable row level security;

-- حذف سیاست‌های قدیمی و بازتر
drop policy if exists "Public can read site profile" on public.site_profile;
drop policy if exists "Authenticated admins manage site profile" on public.site_profile;
drop policy if exists "Site admins update site profile" on public.site_profile;
create policy "Public can read site profile" on public.site_profile
for select to anon, authenticated using (true);
create policy "Site admins update site profile" on public.site_profile
for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "Public can read published portfolio" on public.gallery_items;
drop policy if exists "Authenticated admins read all portfolio" on public.gallery_items;
drop policy if exists "Authenticated admins insert portfolio" on public.gallery_items;
drop policy if exists "Authenticated admins update portfolio" on public.gallery_items;
drop policy if exists "Authenticated admins delete portfolio" on public.gallery_items;
drop policy if exists "Site admins read all portfolio" on public.gallery_items;
drop policy if exists "Site admins insert portfolio" on public.gallery_items;
drop policy if exists "Site admins update portfolio" on public.gallery_items;
drop policy if exists "Site admins delete portfolio" on public.gallery_items;
create policy "Public can read published portfolio" on public.gallery_items
for select to anon, authenticated using (is_published = true);
create policy "Site admins read all portfolio" on public.gallery_items
for select to authenticated using (public.is_site_admin());
create policy "Site admins insert portfolio" on public.gallery_items
for insert to authenticated with check (public.is_site_admin());
create policy "Site admins update portfolio" on public.gallery_items
for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
create policy "Site admins delete portfolio" on public.gallery_items
for delete to authenticated using (public.is_site_admin());

grant select on public.site_profile, public.gallery_items to anon, authenticated;
grant insert, update, delete on public.site_profile, public.gallery_items to authenticated;

-- فضای ذخیره‌سازی عمومی برای مشاهده رسانه‌هاست؛ تغییر و حذف فقط برای مدیر مجاز است.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio','portfolio',true,104857600,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public = true, file_size_limit = 104857600, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public reads portfolio media" on storage.objects;
drop policy if exists "Authenticated admins upload portfolio media" on storage.objects;
drop policy if exists "Authenticated admins update portfolio media" on storage.objects;
drop policy if exists "Authenticated admins delete portfolio media" on storage.objects;
drop policy if exists "Site admins upload portfolio media" on storage.objects;
drop policy if exists "Site admins update portfolio media" on storage.objects;
drop policy if exists "Site admins delete portfolio media" on storage.objects;
create policy "Public reads portfolio media" on storage.objects
for select to anon, authenticated using (bucket_id = 'portfolio');
create policy "Site admins upload portfolio media" on storage.objects
for insert to authenticated with check (bucket_id = 'portfolio' and public.is_site_admin());
create policy "Site admins update portfolio media" on storage.objects
for update to authenticated using (bucket_id = 'portfolio' and public.is_site_admin())
with check (bucket_id = 'portfolio' and public.is_site_admin());
create policy "Site admins delete portfolio media" on storage.objects
for delete to authenticated using (bucket_id = 'portfolio' and public.is_site_admin());

-- پس از ساخت حساب مدیر در Authentication > Users، دستور زیر را جداگانه اجرا کنید.
-- به‌جای YOUR_ADMIN_EMAIL، همان ایمیل حساب مدیر را بگذارید:
-- insert into public.site_admins (user_id)
-- select id from auth.users where lower(email) = lower('YOUR_ADMIN_EMAIL')
-- on conflict (user_id) do nothing;
