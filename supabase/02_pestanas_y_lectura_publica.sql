-- Repertorio IPU · actualización 2: pestañas personalizadas + ver sin iniciar sesión
-- Se puede correr más de una vez.

-- Pestañas tipo tabla creadas desde la app
create table if not exists public.hojas(
  id text primary key default replace(gen_random_uuid()::text,'-',''),
  nombre text not null,
  columnas jsonb not null default '[]',
  orden int not null default 0,
  creado timestamptz not null default now()
);
create table if not exists public.filas(
  id text primary key default replace(gen_random_uuid()::text,'-',''),
  hoja_id text not null references public.hojas(id) on delete cascade,
  datos jsonb not null default '{}',
  orden double precision not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists filas_hoja on public.filas(hoja_id);
grant select, insert, update, delete on public.hojas, public.filas to authenticated;
alter table public.hojas enable row level security;
alter table public.filas enable row level security;

drop policy if exists "banda ve hojas" on public.hojas;
drop policy if exists "editores administran hojas" on public.hojas;
create policy "banda ve hojas" on public.hojas for select to authenticated using (public.mi_rol() is not null);
create policy "editores administran hojas" on public.hojas for all to authenticated
  using (public.mi_rol() = 'editor') with check (public.mi_rol() = 'editor');

drop policy if exists "banda ve filas" on public.filas;
drop policy if exists "banda agrega filas" on public.filas;
drop policy if exists "banda edita filas" on public.filas;
drop policy if exists "editores borran filas" on public.filas;
create policy "banda ve filas" on public.filas for select to authenticated using (public.mi_rol() is not null);
create policy "banda agrega filas" on public.filas for insert to authenticated with check (public.mi_rol() is not null);
create policy "banda edita filas" on public.filas for update to authenticated using (public.mi_rol() is not null) with check (public.mi_rol() is not null);
create policy "editores borran filas" on public.filas for delete to authenticated using (public.mi_rol() = 'editor');

do $$ begin alter publication supabase_realtime add table public.hojas; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.filas; exception when duplicate_object then null; end $$;

-- Ver sin iniciar sesión (solo lectura). La lista de miembros sigue privada.
grant select on public.canciones, public.setlist, public.hojas, public.filas to anon;
drop policy if exists "todos ven canciones" on public.canciones;
drop policy if exists "todos ven setlist" on public.setlist;
drop policy if exists "todos ven hojas" on public.hojas;
drop policy if exists "todos ven filas" on public.filas;
create policy "todos ven canciones" on public.canciones for select to anon, authenticated using (true);
create policy "todos ven setlist" on public.setlist for select to anon, authenticated using (true);
create policy "todos ven hojas" on public.hojas for select to anon, authenticated using (true);
create policy "todos ven filas" on public.filas for select to anon, authenticated using (true);
