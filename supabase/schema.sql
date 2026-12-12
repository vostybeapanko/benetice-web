-- ============================================================
-- Obec Benetice – databáze pro web a admin portál
-- Spusť celé v Supabase → SQL Editor (jednou, na prázdném projektu).
-- ============================================================

-- ---------- Správci webu ----------
-- Kdo je v této tabulce, smí (po ověření 2FA) upravovat obsah.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  name       text,
  created_at timestamptz not null default now()
);

-- Pomocná funkce: je přihlášený uživatel správce A prošel druhým faktorem (aal2)?
create or replace function public.is_verified_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid())
     and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2';
$$;

-- Admin bez 2FA vidí jen to, že je admin (aby portál věděl, že má nabídnout nastavení 2FA)
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

-- ---------- Příspěvky (aktuality, ZŠ novinky, kronika…) ----------
create table if not exists public.posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null,
  excerpt      text,
  body         text,                      -- HTML z editoru
  category     text not null default 'aktuality',
  cover_url    text,
  status       text not null default 'published' check (status in ('draft','published')),
  published_at timestamptz not null default now(),
  legacy_url   text,                      -- adresa na starém WordPressu (kvůli přesměrování)
  created_by   uuid references auth.users(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists posts_pub_idx on public.posts (status, published_at desc);
create index if not exists posts_cat_idx on public.posts (category, published_at desc);
create index if not exists posts_created_by_idx on public.posts (created_by);

-- ---------- Stránky (Obecní úřad, O obci, Kontakty…) ----------
create table if not exists public.pages (
  slug        text primary key,
  title       text not null,
  body        text,
  section     text,                       -- 'urad' | 'obec' | 'zivot' | 'zs' …
  sort        int not null default 0,
  legacy_url  text,
  updated_at  timestamptz not null default now()
);

-- ---------- Úřední deska (dokumenty s vyvěšením / sejmutím) ----------
create table if not exists public.notices (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  file_url    text,
  posted_on   date not null default current_date,
  remove_on   date,
  created_at  timestamptz not null default now()
);

-- updated_at automaticky
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();
drop trigger if exists pages_touch on public.pages;
create trigger pages_touch before update on public.pages for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------
alter table public.admins  enable row level security;
alter table public.posts   enable row level security;
alter table public.pages   enable row level security;
alter table public.notices enable row level security;

-- Veřejnost čte jen publikované; zápis jen ověřený správce (heslo + 2FA = aal2)
create policy "public read posts" on public.posts for select
  using ((status = 'published' and published_at <= now()) or public.is_verified_admin());
create policy "public read pages" on public.pages for select using (true);
create policy "public read notices" on public.notices for select using (true);
create policy "admin insert posts" on public.posts for insert with check (public.is_verified_admin());
create policy "admin update posts" on public.posts for update using (public.is_verified_admin()) with check (public.is_verified_admin());
create policy "admin delete posts" on public.posts for delete using (public.is_verified_admin());
create policy "admin insert pages" on public.pages for insert with check (public.is_verified_admin());
create policy "admin update pages" on public.pages for update using (public.is_verified_admin()) with check (public.is_verified_admin());
create policy "admin delete pages" on public.pages for delete using (public.is_verified_admin());
create policy "admin insert notices" on public.notices for insert with check (public.is_verified_admin());
create policy "admin update notices" on public.notices for update using (public.is_verified_admin()) with check (public.is_verified_admin());
create policy "admin delete notices" on public.notices for delete using (public.is_verified_admin());
create policy "admin sees self" on public.admins for select using (user_id = (select auth.uid()));

-- ---------- Úložiště souborů (fotky, PDF) ----------
-- Veřejný bucket: soubory jsou dostupné přes veřejnou URL, výpis obsahu ne.
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
create policy "media admin write" on storage.objects for insert with check (bucket_id = 'media' and public.is_verified_admin());
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_verified_admin());
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_verified_admin());

-- ============================================================
-- Po vytvoření uživatele (Authentication → Users → Add user)
-- ho přidej mezi správce:
--   insert into public.admins (user_id, name)
--   select id, 'Starostka' from auth.users where email = 'ou.benetice@seznam.cz';
-- ============================================================

-- Ověřený správce smí vidět seznam souborů (nutné pro přepis souboru). Veřejnost čte jen přes veřejné URL.
create policy "media admin read" on storage.objects for select using (bucket_id = 'media' and public.is_verified_admin());

-- Adresy všech příspěvků v databázi (i skrytých) – web podle nich skryje upravené/smazané archivní příspěvky.
create or replace function public.post_slugs()
returns setof text language sql stable security definer set search_path = public
as $$ select slug from public.posts $$;
grant execute on function public.post_slugs() to anon, authenticated;
