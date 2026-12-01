-- =====================================================================
-- URANIE BRANDING AGENCY — Initialisation Supabase (idempotent)
-- Coller dans Supabase > SQL Editor > Run. Relançable sans doublons.
-- =====================================================================
create extension if not exists pgcrypto;

-- ---------- Fonctions utilitaires ----------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- ---------- Tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'viewer' check (role in ('admin','editor','viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Vérification explicite des rôles (jamais "connecté = admin")
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and role in ('admin','editor'));
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and role = 'admin');
$$;

-- Création automatique du profil (rôle viewer = aucun droit CMS)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table if not exists public.site_settings (
  key text primary key,            -- ex: 'agency', 'hero', 'about', 'cta', 'footer', 'seo', 'colors'
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  title text not null, subtitle text,
  image_url text, image_alt text,
  cta_primary_label text, cta_primary_link text,
  cta_secondary_label text, cta_secondary_link text,
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null, short_description text, description text,
  image_url text, image_alt text,
  seo_title text, seo_description text,
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_items (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  label text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.project_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sort_order int not null default 0
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  client text,
  category_id uuid references public.project_categories(id) on delete set null,
  short_description text, description text,
  cover_url text, cover_alt text,
  video_url text,
  project_date date,
  services_done text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','published')),
  sort_order int not null default 0,
  seo_title text, seo_description text, og_image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  url text not null, alt text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null, company text, photo_url text,
  content text not null,
  rating smallint check (rating between 1 and 5),
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  company text check (char_length(company) <= 160),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  phone text check (char_length(phone) <= 40),
  service_type text check (char_length(service_type) <= 120),
  budget text check (char_length(budget) <= 80),
  message text not null check (char_length(message) between 10 and 5000),
  attachment_path text,
  status text not null default 'new' check (status in ('new','in_progress','done','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.statistics (
  id uuid primary key default gen_random_uuid(),
  label text not null, value text not null, suffix text,
  sort_order int not null default 0,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.process_steps (
  id uuid primary key default gen_random_uuid(),
  step_number int not null, title text not null, description text,
  sort_order int not null default 0,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.media_library (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'media',
  path text not null unique,
  url text not null,
  file_name text, mime_type text,
  size_bytes bigint, width int, height int, alt text,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------- Index ----------
create index if not exists idx_projects_status_order on public.projects (status, sort_order);
create index if not exists idx_projects_category on public.projects (category_id);
create index if not exists idx_project_images_project on public.project_images (project_id, sort_order);
create index if not exists idx_service_items_service on public.service_items (service_id, sort_order);
create index if not exists idx_services_pub on public.services (is_published, sort_order);
create index if not exists idx_testimonials_pub on public.testimonials (is_published, sort_order);
create index if not exists idx_messages_status on public.contact_messages (status, created_at desc);
create index if not exists idx_media_created on public.media_library (created_at desc);

-- ---------- Triggers updated_at ----------
do $$
declare t text;
begin
  foreach t in array array['profiles','site_settings','hero_slides','services','projects',
    'testimonials','contact_messages','statistics','process_steps'] loop
    execute format('drop trigger if exists trg_updated_at on public.%I', t);
    execute format('create trigger trg_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ---------- RLS : activation + accès staff ----------
do $$
declare t text;
begin
  foreach t in array array['profiles','site_settings','hero_slides','services','service_items',
    'project_categories','projects','project_images','testimonials','contact_messages',
    'statistics','process_steps','media_library'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;

  -- Staff (admin/editor) : accès complet sur le contenu
  foreach t in array array['site_settings','hero_slides','services','service_items',
    'project_categories','projects','project_images','testimonials','contact_messages',
    'statistics','process_steps','media_library'] loop
    execute format('drop policy if exists staff_all on public.%I', t);
    execute format('create policy staff_all on public.%I for all to authenticated
                    using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;

-- ---------- RLS : profils ----------
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_admin_write on public.profiles;
create policy profiles_admin_write on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- RLS : lecture publique (contenus publiés uniquement) ----------
drop policy if exists public_read on public.site_settings;
create policy public_read on public.site_settings for select to anon, authenticated using (true);

drop policy if exists public_read on public.project_categories;
create policy public_read on public.project_categories for select to anon, authenticated using (true);

drop policy if exists public_read on public.hero_slides;
create policy public_read on public.hero_slides for select to anon, authenticated using (is_published);

drop policy if exists public_read on public.services;
create policy public_read on public.services for select to anon, authenticated using (is_published);

drop policy if exists public_read on public.service_items;
create policy public_read on public.service_items for select to anon, authenticated
  using (exists (select 1 from public.services s where s.id = service_id and s.is_published));

drop policy if exists public_read on public.projects;
create policy public_read on public.projects for select to anon, authenticated using (status = 'published');

drop policy if exists public_read on public.project_images;
create policy public_read on public.project_images for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.status = 'published'));

drop policy if exists public_read on public.testimonials;
create policy public_read on public.testimonials for select to anon, authenticated using (is_published);

drop policy if exists public_read on public.statistics;
create policy public_read on public.statistics for select to anon, authenticated using (is_published);

drop policy if exists public_read on public.process_steps;
create policy public_read on public.process_steps for select to anon, authenticated using (is_published);

-- ---------- RLS : envoi de demandes (insert seul, jamais de lecture publique) ----------
drop policy if exists public_insert on public.contact_messages;
create policy public_insert on public.contact_messages for insert to anon, authenticated
  with check (status = 'new');

-- ---------- Droits SQL de base ----------
revoke all on all tables in schema public from anon;
grant select on public.site_settings, public.project_categories, public.hero_slides,
  public.services, public.service_items, public.projects, public.project_images,
  public.testimonials, public.statistics, public.process_steps to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- ---------- Storage ----------
-- Bucket public "media" (images du site) ; bucket privé "contact-attachments"
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 10485760,
    array['image/jpeg','image/png','image/webp','image/avif','image/svg+xml','image/x-icon','video/mp4','video/webm']),
  ('contact-attachments', 'contact-attachments', false, 5242880,
    array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');
drop policy if exists media_staff_write on storage.objects;
create policy media_staff_write on storage.objects for all to authenticated
  using (bucket_id = 'media' and public.is_staff())
  with check (bucket_id = 'media' and public.is_staff());

drop policy if exists attach_public_insert on storage.objects;
create policy attach_public_insert on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'contact-attachments');
drop policy if exists attach_staff_read on storage.objects;
create policy attach_staff_read on storage.objects for select to authenticated
  using (bucket_id = 'contact-attachments' and public.is_staff());
drop policy if exists attach_staff_delete on storage.objects;
create policy attach_staff_delete on storage.objects for delete to authenticated
  using (bucket_id = 'contact-attachments' and public.is_staff());

-- ---------- Données de base (sans résultats inventés) ----------
insert into public.project_categories (slug, name, sort_order) values
  ('branding','Branding',1), ('graphic-design','Graphic Design',2),
  ('printing-signage','Printing & Signage',3), ('packaging','Packaging',4),
  ('advertising-video','Advertising & Video',5)
on conflict (slug) do nothing;

insert into public.process_steps (step_number, title, description, sort_order)
select * from (values
  (1,'DISCOVER','Comprendre les besoins et les objectifs.',1),
  (2,'CREATE','Imaginer et concevoir des solutions créatives.',2),
  (3,'PRODUCE','Réaliser les supports et concrétiser les créations.',3),
  (4,'DELIVER','Livrer un résultat professionnel.',4)
) v(step_number,title,description,sort_order)
where not exists (select 1 from public.process_steps);

insert into public.site_settings (key, value) values
  ('agency', '{"name":"URANIE BRANDING AGENCY"}'::jsonb)
on conflict (key) do nothing;

-- =====================================================================
-- PREMIER ADMINISTRATEUR (à faire une seule fois) :
-- 1. Supabase > Authentication > Users > Add user (email + mot de passe)
-- 2. Authentication > Sign In / Providers : DÉSACTIVER "Allow new users to sign up"
-- 3. Remplacer l'email ci-dessous puis exécuter cette ligne :
-- update public.profiles set role = 'admin' where email = 'votre@email.com';
-- =====================================================================
