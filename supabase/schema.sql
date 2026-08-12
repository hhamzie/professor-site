create table if not exists public.profiles (
  slug text primary key,
  name text not null,
  title text not null,
  department text not null,
  image text not null default '/images/professors/placeholder.svg',
  bio text not null default '',
  research_interests text[] not null default '{}',
  associations text[] not null default '{}',
  grant_history text[] not null default '{}',
  industry_partners text[] not null default '{}',
  disclosures text[] not null default '{}',
  selected_papers text[] not null default '{}',
  patents text[] not null default '{}',
  prior_experience text[] not null default '{}',
  keywords text[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.set_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;

create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_profiles_updated_at();

alter table public.profiles enable row level security;

insert into storage.buckets (id, name, public)
values ('faculty-profile-images', 'faculty-profile-images', true)
on conflict (id) do update
set public = excluded.public;

drop policy if exists "Public can view faculty profile images" on storage.objects;

create policy "Public can view faculty profile images"
on storage.objects
for select
using (bucket_id = 'faculty-profile-images');
