export const SUPABASE_SETUP_SQL = `-- Table principale des réalisations
create extension if not exists "pgcrypto";

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null,
  category text not null check (
    category in (
      'Identité visuelle',
      'Affiches',
      'Édition',
      'Packaging',
      'Direction Artistique'
    )
  ),
  year text,
  client text,
  short_description text,
  full_description text,
  main_image_url text not null,
  gallery_urls text[] not null default '{}'
);

create index if not exists idx_projects_created_at on public.projects (created_at desc);
create index if not exists idx_projects_category on public.projects (category);

-- Droits d'accès explicites (requis sur les projets Supabase récents)
grant usage on schema public to anon, authenticated;
grant select on table public.projects to anon, authenticated;
grant insert, update, delete on table public.projects to authenticated;

-- Sécurité Row Level Security (RLS)
alter table public.projects enable row level security;

create policy "Lecture publique des réalisations"
  on public.projects for select to anon, authenticated using (true);

create policy "Création réservée aux administrateurs"
  on public.projects for insert to authenticated with check (true);

create policy "Modification réservée aux administrateurs"
  on public.projects for update to authenticated using (true) with check (true);

create policy "Suppression réservée aux administrateurs"
  on public.projects for delete to authenticated using (true);

-- Paramètres des images de profil et de la section À propos
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  avatar_url text,
  about_url text,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

revoke all on table public.site_settings from public, anon, authenticated;
grant select on table public.site_settings to anon, authenticated;
grant insert, update, delete on table public.site_settings to authenticated;

alter table public.site_settings enable row level security;

drop policy if exists "Lecture publique des paramètres du site" on public.site_settings;
create policy "Lecture publique des paramètres du site"
  on public.site_settings for select to anon, authenticated using (true);

drop policy if exists "Création des paramètres réservée aux administrateurs" on public.site_settings;
create policy "Création des paramètres réservée aux administrateurs"
  on public.site_settings for insert to authenticated with check (id = 1);

drop policy if exists "Modification des paramètres réservée aux administrateurs" on public.site_settings;
create policy "Modification des paramètres réservée aux administrateurs"
  on public.site_settings for update to authenticated using (id = 1) with check (id = 1);

drop policy if exists "Suppression des paramètres réservée aux administrateurs" on public.site_settings;
create policy "Suppression des paramètres réservée aux administrateurs"
  on public.site_settings for delete to authenticated using (id = 1);

-- Bucket public de stockage des visuels
insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do update set public = true;

-- Politiques RLS sur Supabase Storage
create policy "Lecture publique portfolio-images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'portfolio-images');

create policy "Upload réservé aux administrateurs"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-images');

create policy "Mise à jour réservée aux administrateurs"
  on storage.objects for update to authenticated
  using (bucket_id = 'portfolio-images')
  with check (bucket_id = 'portfolio-images');

create policy "Suppression réservée aux administrateurs"
  on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio-images');`;
