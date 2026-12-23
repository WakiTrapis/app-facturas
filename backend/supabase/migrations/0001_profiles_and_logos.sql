-- 1. Tabla de perfiles (vinculada al usuario de Supabase Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  business_name text not null default '',
  tax_id text default '',
  address text default '',
  phone text default '',
  email text default '',
  logo_url text,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Ver propio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Crear propio perfil"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Actualizar propio perfil"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Bucket de Storage para logos
insert into storage.buckets (id, name, public)
values ('logos', 'logos', true)
on conflict (id) do nothing;

create policy "Logos publicos para lectura"
  on storage.objects for select
  using (bucket_id = 'logos');

create policy "Subir propio logo"
  on storage.objects for insert
  with check (
    bucket_id = 'logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Actualizar propio logo"
  on storage.objects for update
  using (
    bucket_id = 'logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );