// Generates the idempotent migration + seed SQL from src/data/seed.json
import { readFileSync, writeFileSync } from 'node:fs'
const seed = JSON.parse(readFileSync(new URL('../src/data/seed.json', import.meta.url)))
const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`)
const arr = (a) => `array[${a.map(q).join(',')}]::text[]`

let sql = `-- 물어볼 어른 (Someone to Ask): schema, RLS, seed. Safe to run many times.
create extension if not exists pgcrypto;

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ko text not null,
  name_en text not null,
  occupation text,
  biography text,
  portrait_url text,
  portrait_credit text,
  scene_type text,
  created_at timestamptz not null default now()
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  label text,
  keywords text[] not null default '{}',
  display_order integer not null default 0
);

create table if not exists public.perspectives (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  person_id uuid not null references public.people(id) on delete cascade,
  title text not null,
  historical_context text not null,
  takeaway_question text not null,
  source_title text,
  source_url text,
  display_order integer not null default 0,
  published boolean not null default true,
  unique (topic_id, person_id)
);

-- Row Level Security: anonymous visitors may only read. No insert/update/delete policy exists,
-- so writes from anon and authenticated roles are rejected.
alter table public.people enable row level security;
alter table public.topics enable row level security;
alter table public.perspectives enable row level security;

drop policy if exists "public read people" on public.people;
create policy "public read people" on public.people for select to anon, authenticated using (true);
drop policy if exists "public read topics" on public.topics;
create policy "public read topics" on public.topics for select to anon, authenticated using (true);
drop policy if exists "public read published perspectives" on public.perspectives;
create policy "public read published perspectives" on public.perspectives for select to anon, authenticated using (published);

revoke insert, update, delete, truncate on public.people, public.topics, public.perspectives from anon, authenticated;
grant select on public.people, public.topics, public.perspectives to anon, authenticated;

-- Seed: 13 people
insert into public.people (slug, name_ko, name_en, occupation, biography, portrait_url, portrait_credit, scene_type) values
${seed.people.map((p) => `  (${[p.slug, p.name_ko, p.name_en, p.occupation, p.biography, p.portrait_url, p.portrait_credit, p.scene_type].map(q).join(', ')})`).join(',\n')}
on conflict (slug) do update set
  name_ko = excluded.name_ko, name_en = excluded.name_en, occupation = excluded.occupation,
  biography = excluded.biography, portrait_url = excluded.portrait_url,
  portrait_credit = excluded.portrait_credit, scene_type = excluded.scene_type;

-- Seed: 8 topics
insert into public.topics (slug, title, label, keywords, display_order) values
${seed.topics.map((t) => `  (${q(t.slug)}, ${q(t.title)}, ${q(t.label)}, ${arr(t.keywords)}, ${t.display_order})`).join(',\n')}
on conflict (slug) do update set
  title = excluded.title, label = excluded.label, keywords = excluded.keywords, display_order = excluded.display_order;

-- Seed: 24 perspectives
insert into public.perspectives (topic_id, person_id, title, historical_context, takeaway_question, source_title, source_url, display_order, published)
select t.id, p.id, v.title, v.historical_context, v.takeaway_question, v.source_title, v.source_url, v.display_order, true
from (values
${seed.perspectives.map((v) => `  (${[v.topic, v.person, v.title, v.context, v.question, v.source_title, v.source_url].map(q).join(', ')}, ${v.order})`).join(',\n')}
) as v(topic_slug, person_slug, title, historical_context, takeaway_question, source_title, source_url, display_order)
join public.topics t on t.slug = v.topic_slug
join public.people p on p.slug = v.person_slug
on conflict (topic_id, person_id) do update set
  title = excluded.title, historical_context = excluded.historical_context,
  takeaway_question = excluded.takeaway_question, source_title = excluded.source_title,
  source_url = excluded.source_url, display_order = excluded.display_order, published = true;

-- Check: expect 13 / 8 / 24
select (select count(*) from public.people) as people,
       (select count(*) from public.topics) as topics,
       (select count(*) from public.perspectives) as perspectives;
`
writeFileSync(new URL('../supabase/migrations/0001_init.sql', import.meta.url), sql)
console.log('wrote supabase/migrations/0001_init.sql', sql.length)
