-- ============================================================================
-- TsiTo Erneste — Script de configuration Supabase (PostgreSQL + Storage + RLS)
-- À copier-coller et exécuter dans l'éditeur SQL de votre projet Supabase.
-- ============================================================================

-- 1. Extension UUID (généralement déjà activée sur Supabase)
create extension if not exists "pgcrypto";

-- 2. Table principale des réalisations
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

-- Index pour accélérer le tri chronologique et le filtrage par catégorie
create index if not exists idx_projects_created_at on public.projects (created_at desc);
create index if not exists idx_projects_category on public.projects (category);

-- 3. Droits d'accès SQL explicites (requis sur les projets Supabase récents)
grant usage on schema public to anon, authenticated;
grant select on table public.projects to anon, authenticated;
grant insert, update, delete on table public.projects to authenticated;

-- 4. Sécurité Row Level Security (RLS) sur la table projects
alter table public.projects enable row level security;

-- Lecture publique pour tous les visiteurs
drop policy if exists "Lecture publique des réalisations" on public.projects;
create policy "Lecture publique des réalisations"
  on public.projects
  for select
  to anon, authenticated
  using (true);

-- Création réservée aux administrateurs authentifiés
drop policy if exists "Création réservée aux administrateurs" on public.projects;
create policy "Création réservée aux administrateurs"
  on public.projects
  for insert
  to authenticated
  with check (true);

-- Modification réservée aux administrateurs authentifiés
drop policy if exists "Modification réservée aux administrateurs" on public.projects;
create policy "Modification réservée aux administrateurs"
  on public.projects
  for update
  to authenticated
  using (true)
  with check (true);

-- Suppression réservée aux administrateurs authentifiés
drop policy if exists "Suppression réservée aux administrateurs" on public.projects;
create policy "Suppression réservée aux administrateurs"
  on public.projects
  for delete
  to authenticated
  using (true);

-- Paramètres globaux du site (une seule ligne, id = 1)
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
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Création des paramètres réservée aux administrateurs" on public.site_settings;
create policy "Création des paramètres réservée aux administrateurs"
  on public.site_settings
  for insert
  to authenticated
  with check (id = 1);

drop policy if exists "Modification des paramètres réservée aux administrateurs" on public.site_settings;
create policy "Modification des paramètres réservée aux administrateurs"
  on public.site_settings
  for update
  to authenticated
  using (id = 1)
  with check (id = 1);

drop policy if exists "Suppression des paramètres réservée aux administrateurs" on public.site_settings;
create policy "Suppression des paramètres réservée aux administrateurs"
  on public.site_settings
  for delete
  to authenticated
  using (id = 1);

-- 4. Bucket public de stockage des visuels
insert into storage.buckets (id, name, public)
values ('portfolio-images', 'portfolio-images', true)
on conflict (id) do update set public = true;

-- 5. Politiques RLS sur Supabase Storage (storage.objects)
drop policy if exists "Lecture publique portfolio-images" on storage.objects;
create policy "Lecture publique portfolio-images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'portfolio-images');

drop policy if exists "Upload réservé aux administrateurs" on storage.objects;
create policy "Upload réservé aux administrateurs"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-images');

drop policy if exists "Mise à jour réservée aux administrateurs" on storage.objects;
create policy "Mise à jour réservée aux administrateurs"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-images')
  with check (bucket_id = 'portfolio-images');

drop policy if exists "Suppression réservée aux administrateurs" on storage.objects;
create policy "Suppression réservée aux administrateurs"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-images');

-- ============================================================================
-- Étapes finales dans le tableau de bord Supabase :
-- 1. Allez dans Authentication > Users > "Add user" > "Create new user"
--    pour créer votre compte administrateur (Email + Mot de passe fort).
-- 2. Dans Authentication > Sign In / Providers > Email, désactivez
--    "Allow new users to sign up" afin que personne d'autre ne puisse
--    créer un compte authentifié.
-- 3. Récupérez l'URL et la clé "anon public" dans Settings > API et
--    renseignez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans vos
--    variables d'environnement.
-- ============================================================================
