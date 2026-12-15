-- Repertorio IPU · configuración de Supabase
-- Pega TODO este archivo en Supabase > SQL Editor > New query y toca "Run".
-- Se puede correr más de una vez sin dañar nada.

-- 1) Tablas
create table if not exists public.miembros(
  email text primary key,
  rol text not null default 'musico' check (rol in ('editor','musico')),
  creado timestamptz not null default now()
);
create table if not exists public.canciones(
  id text primary key default replace(gen_random_uuid()::text,'-',''),
  titulo text not null,
  autor text not null default '',
  nota text not null default '',
  estado text not null default 'SUGERENCIA',
  tipo text not null default 'ALABANZA',
  link text not null default '',
  link_txt text not null default '',
  atril text not null default '',
  atril_file jsonb,
  notas text not null default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.setlist(
  id int primary key default 1 check (id = 1),
  ids text[] not null default '{}',
  fecha text not null default '',
  nombre text not null default ''
);

-- 2) Rol de quien está conectado (null si no es de la banda)
create or replace function public.mi_rol() returns text
language sql stable security definer set search_path = public as $$
  select rol from public.miembros where email = lower(auth.jwt() ->> 'email')
$$;

-- 3) La primera persona que inicia sesión queda como editor
create or replace function public.primer_editor() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.miembros where rol = 'editor') then
    insert into public.miembros(email, rol) values (lower(new.email), 'editor')
    on conflict (email) do update set rol = 'editor';
  end if;
  return new;
end $$;
drop trigger if exists primer_editor on auth.users;
create trigger primer_editor after insert on auth.users
  for each row execute function public.primer_editor();

-- Acceso de la app a las tablas (los permisos finos los pone RLS más abajo)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.miembros, public.canciones, public.setlist to authenticated;
grant execute on function public.mi_rol() to authenticated;

-- 4) Permisos: solo la banda ve y edita; solo editores borran y administran
alter table public.miembros enable row level security;
alter table public.canciones enable row level security;
alter table public.setlist enable row level security;

drop policy if exists "banda ve miembros" on public.miembros;
drop policy if exists "editores administran miembros" on public.miembros;
create policy "banda ve miembros" on public.miembros for select to authenticated using (public.mi_rol() is not null);
create policy "editores administran miembros" on public.miembros for all to authenticated
  using (public.mi_rol() = 'editor') with check (public.mi_rol() = 'editor');

drop policy if exists "banda ve canciones" on public.canciones;
drop policy if exists "banda agrega canciones" on public.canciones;
drop policy if exists "banda edita canciones" on public.canciones;
drop policy if exists "editores borran canciones" on public.canciones;
create policy "banda ve canciones" on public.canciones for select to authenticated using (public.mi_rol() is not null);
create policy "banda agrega canciones" on public.canciones for insert to authenticated with check (public.mi_rol() is not null);
create policy "banda edita canciones" on public.canciones for update to authenticated using (public.mi_rol() is not null) with check (public.mi_rol() is not null);
create policy "editores borran canciones" on public.canciones for delete to authenticated using (public.mi_rol() = 'editor');

drop policy if exists "banda ve setlist" on public.setlist;
drop policy if exists "banda arma setlist" on public.setlist;
drop policy if exists "banda edita setlist" on public.setlist;
create policy "banda ve setlist" on public.setlist for select to authenticated using (public.mi_rol() is not null);
create policy "banda arma setlist" on public.setlist for insert to authenticated with check (public.mi_rol() is not null);
create policy "banda edita setlist" on public.setlist for update to authenticated using (public.mi_rol() is not null) with check (public.mi_rol() is not null);

-- 5) Almacenamiento de atriles (público para reproducir, solo editores suben)
insert into storage.buckets (id, name, public, file_size_limit)
values ('atriles', 'atriles', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "atriles: banda lista" on storage.objects;
drop policy if exists "atriles: editores suben" on storage.objects;
drop policy if exists "atriles: editores cambian" on storage.objects;
drop policy if exists "atriles: editores borran" on storage.objects;
create policy "atriles: banda lista" on storage.objects for select to authenticated
  using (bucket_id = 'atriles' and public.mi_rol() is not null);
create policy "atriles: editores suben" on storage.objects for insert to authenticated
  with check (bucket_id = 'atriles' and public.mi_rol() = 'editor');
create policy "atriles: editores cambian" on storage.objects for update to authenticated
  using (bucket_id = 'atriles' and public.mi_rol() = 'editor');
create policy "atriles: editores borran" on storage.objects for delete to authenticated
  using (bucket_id = 'atriles' and public.mi_rol() = 'editor');

-- 6) Cambios en vivo entre dispositivos
do $$ begin
  alter publication supabase_realtime add table public.canciones;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.setlist;
exception when duplicate_object then null; end $$;

-- 7) Repertorio inicial (las 21 canciones de la hoja). No pisa cambios ya hechos.
insert into public.canciones (id, titulo, autor, nota, estado, tipo, link, link_txt) values
  ('s01','LA CASA DE DIOS','DANILO MONTERO','E','LISTA','ALABANZA','https://youtu.be/46czfw5EDx4?list=RD46czfw5EDx4','La Casa de Dios - En Vivo'),
  ('s02','EN TU LUZ','EN ESPÍRITU Y EN VERDAD','E','LISTA','ALABANZA','https://youtu.be/Wibcq_r0TlQ?list=RDWibcq_r0TlQ','En Espíritu Y En Verdad - En tu luz - Música Cristiana'),
  ('s03','LA COSECHA MEDLEY','ASAMBLEA APOSTÓLICA','Cm','LISTA','ALABANZA','https://youtu.be/OfdIDPnVXkg?list=RDOfdIDPnVXkg','Jubilo Medley | Apostolic Assembly Convention Mass Choir'),
  ('s04','PENTECOSTÉS MEDLEY','ALETT FRIAS','Gm','LISTA','ALABANZA','https://youtu.be/sC7-zvyUUi4?list=RDsC7-zvyUUi4','Pentecostés Medley feat. Alett Frias | Pentecostés Worship | EN VIVO (COVER)'),
  ('s05','NO CALLARÉ MEDLEY','MIEL SAN MARCOS','Am','LISTA','ALABANZA','https://youtu.be/-wQmfYO-ZEg?list=RD-wQmfYO-ZEg','Proezas Miel San Marcos Popurri'),
  ('s06','LE LLAMAN GUERRERO','JUAN CARLOS ALVARADO','Em','LISTA','ALABANZA','https://youtu.be/kpt8t5d0AsI?list=RDkpt8t5d0AsI','01. Juan Carlos Alvarado - Le Llaman Guerrero, y Jehová Es Mi Guerrero'),
  ('s07','AL REY','MARCOS WITT','Gm','LISTA','ALABANZA','https://youtu.be/vx5Wrj3E0yU?list=RDvx5Wrj3E0yU','Marcos Witt - Al Rey - Marcos Witt (En vivo)'),
  ('s08','GRANDES SON TUS MARAVILLAS','JAIME MURREL','D','LISTA','ALABANZA','https://youtu.be/mJfpFzN_qPw?list=RDmJfpFzN_qPw','Jaime Murrell - Grandes Son Tus Maravillas (Remasterizado En 4K) (En Vivo) (Official Music Video)'),
  ('s09','ALÁBENLE','ESPERANZA DE VIDA','F#m','LISTA','ALABANZA','https://youtu.be/ve7mfBmRYwM?list=RDve7mfBmRYwM','Alábenle - Esperanza de vida'),
  ('s10','MEDLEY CAMINO AL CIELO','ALETT FRIAS','Am','LISTA','ALABANZA','https://youtu.be/xl2UMbk7ahY?list=RDxl2UMbk7ahY','MEDLEY DE COROS | ALETT FRIAS (COVER)'),
  ('s11','GLORIOSO','BJ PUTNAM','A','LISTA','ALABANZA','https://youtu.be/hua7ZXuOKcQ?list=RDhua7ZXuOKcQ','GLORIOSO - Bj Putnam Feat Lucia Parker En Vivo'),
  ('s12','INTIMIDAD','BARAK','Em','LISTA','ADORACIÓN','https://youtu.be/Nxn-vSASUNo?list=RDNxn-vSASUNo','Barak - INTIMIDAD | Video Oficial | LIVE'),
  ('s13','QUEREMOS FUEGO','JESUS WORSHIP CENTER','Am','LISTA','ALABANZA','https://youtu.be/z0Q_1m-n4nQ?list=RDz0Q_1m-n4nQ','Queremos Fuego | Jesus Worship Center (Live) [Video Oficial]'),
  ('s14','TU Y YO','MARCOS WITT','Cm','LISTA','ALABANZA','https://youtu.be/byoMiLfJ_gU?list=RDbyoMiLfJ_gU','Tu y Yo - Marcos Witt'),
  ('s15','BENDITO JESÚS','DANILO MONTERO','B','LISTA','ALABANZA','https://youtu.be/tkbIV7n75rg?list=RDbyoMiLfJ_gU','Bendito Jesus (En Vivo)'),
  ('s16','ESTAR CONTIGO','JOB GONZALEZ','G','LISTA','ADORACIÓN','https://youtu.be/oLGRDk5lugA?si=8ZrDEZEmEFgraN0_','Job González - Estar Contigo (Video Oficial)'),
  ('s17','TRANSFORMADOS','MARCO BARRIENTOS','Am','REPASAR','ALABANZA','https://youtu.be/pYwcsZ2luTM?list=RDpYwcsZ2luTM','Transformados Marco Barrientos'),
  ('s18','SÓLO A TÍ','MARCO BARRIENTOS','Bm','LISTA','ADORACIÓN','https://youtu.be/qM_5YzToXRw?si=-RKV0TC1ij2lbFGr','[5 de 18] Marco Barrientos - Sólo a Ti'),
  ('s19','DE LOS MONTES A LOS VALLES','MARCO BARRIENTOS','D','LISTA','ALABANZA','https://youtu.be/432KddN2yiY?si=FvaXiM1vhzYxTa8c','Marco Barrientos - "De Los Montes" (Video Oficial)'),
  ('s20','AL QUE VIVE','GADIEL ESPINOSA','A','LISTA','ALABANZA','https://youtu.be/ZFlB96n4Tek?si=cq4FPcWGYF2d4Ysz','AL QUE VIVE (VIDEO LYRIC) - GADIEL ESPINOZA'),
  ('s21','SI TUVIERES FE-EN LOS MONTES','','','SUGERENCIA','ALABANZA','https://youtu.be/N6wJBfh5by4?si=eweOJN7U8n7j-PRL','Ver referencia')
on conflict (id) do nothing;
insert into public.setlist (id) values (1) on conflict (id) do nothing;
