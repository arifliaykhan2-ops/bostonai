-- My Character (Higgsfield's Soul ID, without training) and the prompt assistant.
--
-- characters    a saved set of 1–5 photos of one person. The photos live in the
--               private inputs bucket under <user_id>/characters/, so `generate`
--               accepts them like any other upload (it only checks the folder).
--               The app fills Create's reference slots, an app's photo or a trend
--               template's photo with them.
-- prompt_assists  one row per "✨ Improve" call, for the per-user hourly limit in
--               the enhance-prompt function. Service role only.

create table public.characters (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 40),
  photo_paths text[] not null check (cardinality(photo_paths) between 1 and 5),
  created_at  timestamptz not null default now()
);

create index characters_user_idx on public.characters (user_id, created_at);

alter table public.characters enable row level security;

create policy "read own characters" on public.characters
  for select to authenticated using (user_id = (select auth.uid()));

-- Photos must be the caller's own uploads in their characters folder.
create policy "add own characters" on public.characters
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and not exists (
      select 1 from unnest(photo_paths) as p
      where p not like (select auth.uid())::text || '/characters/%'
    )
  );

create policy "rename own characters" on public.characters
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and not exists (
      select 1 from unnest(photo_paths) as p
      where p not like (select auth.uid())::text || '/characters/%'
    )
  );

create policy "delete own characters" on public.characters
  for delete to authenticated using (user_id = (select auth.uid()));

-- At most 10 characters per person.
create function public.limit_characters() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.characters where user_id = new.user_id) >= 10 then
    raise exception 'too_many_characters';
  end if;
  return new;
end;
$$;

create trigger characters_limit before insert on public.characters
  for each row execute function public.limit_characters();

-- Deleting a character also deletes its photos from the app.
create policy "delete own inputs" on storage.objects
  for delete to authenticated
  using (bucket_id = 'inputs' and (storage.foldername(name))[1] = (select auth.uid())::text);

create table public.prompt_assists (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index prompt_assists_user_idx on public.prompt_assists (user_id, created_at);

alter table public.prompt_assists enable row level security;
