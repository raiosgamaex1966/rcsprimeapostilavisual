-- Esquema completo do RCS Prime Apostila Visual para Supabase (PostgreSQL)

drop table if exists public.subscriptions cascade;
drop table if exists public.plans cascade;
drop table if exists public.admin_logs cascade;
drop table if exists public.system_settings cascade;
drop table if exists public.tv_history cascade;
drop table if exists public.tv_favorites cascade;
drop table if exists public.favorites cascade;
drop table if exists public.watch_history cascade;
drop table if exists public.credit_transactions cascade;
drop table if exists public.saved_pdfs cascade;
drop table if exists public.favorite_prompts cascade;
drop table if exists public.booklets cascade;
drop table if exists public.profiles cascade;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Aluno',
  email text not null,
  role text not null default 'Professor / Aluno',
  credits integer not null default 200,
  created_at timestamptz not null default now()
);

create table public.booklets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('apostila', 'ficha', 'capa')),
  mode text not null check (mode in ('external', 'integrated')),
  title text not null,
  subtitle text,
  pages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.favorite_prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category_label text not null,
  prompt text not null,
  created_at timestamptz not null default now()
);

create table public.saved_pdfs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  page_count integer not null default 1,
  size_label text,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  description text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.booklets enable row level security;
alter table public.favorite_prompts enable row level security;
alter table public.saved_pdfs enable row level security;
alter table public.credit_transactions enable row level security;

create policy "Perfil proprio" on public.profiles
  for all using (auth.uid() = id);

create policy "Apostilas proprias" on public.booklets
  for all using (auth.uid() = user_id);

create policy "Favoritos proprios" on public.favorite_prompts
  for all using (auth.uid() = user_id);

create policy "PDFs proprios" on public.saved_pdfs
  for all using (auth.uid() = user_id);

create policy "Transacoes proprias" on public.credit_transactions
  for all using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, role, credits)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'Aluno'),
    200
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
