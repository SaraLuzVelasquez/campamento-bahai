-- Eventos: cada campamento o actividad tiene sus propios datos. Las familias se
-- comparten; evento_familias dice cuáles participan y guarda edad y grado de ese evento.
create table public.eventos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(trim(nombre)) > 0),
  fecha_inicio date, fecha_fin date, lugar text, horario text,
  programa jsonb not null default '[]',
  talleres_objetivo integer not null default 0 check (talleres_objetivo >= 0),
  principal boolean not null default false,
  created_at timestamptz not null default now(),
  check (fecha_fin >= fecha_inicio)
);
create unique index eventos_un_principal on public.eventos (principal) where principal;

create function privado.un_solo_principal() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.principal then update public.eventos set principal = false where principal and id <> new.id; end if;
  return new;
end $$;
create trigger un_solo_principal before insert or update of principal on public.eventos
  for each row execute function privado.un_solo_principal();

insert into public.eventos (nombre, fecha_inicio, fecha_fin, lugar, horario, talleres_objetivo, principal, programa) values
 ('Campamento Urbano 2026','2026-07-06','2026-07-31','Centro Bahá''í de Estudios, C/ Pamplona 9, Madrid','De 9 a 14 h',16,true,
  '[{"hora":"8:30","titulo":"Llegada"},{"hora":"9:00","titulo":"Oraciones"},{"hora":"9:30","titulo":"Sesión, primera parte"},{"hora":"10:30","titulo":"Merienda"},{"hora":"10:45","titulo":"Sesión, segunda parte"},{"hora":"11:30","titulo":"Parque, juegos y drama"},{"hora":"12:00","titulo":"Taller"},{"hora":"13:30","titulo":"Reflexión conjunta"},{"hora":"14:00","titulo":"Salida"}]');

create function privado.evento_principal() returns uuid language sql stable security definer set search_path = '' as
$$ select id from public.eventos where principal $$;
revoke all on function privado.evento_principal(), privado.un_solo_principal() from public, anon;
grant execute on function privado.evento_principal(), privado.un_solo_principal() to authenticated;

do $$
declare t text;
begin
  foreach t in array array['voluntarios','talleres','visitas','excursiones','ofrecimientos','conversaciones','comunicados'] loop
    execute format('alter table public.%I add column evento_id uuid references public.eventos(id)', t);
    execute format('update public.%I set evento_id = privado.evento_principal()', t);
    execute format('alter table public.%I alter column evento_id set not null, alter column evento_id set default privado.evento_principal()', t);
    execute format('create index on public.%I (evento_id)', t);
  end loop;
end $$;

-- Cada hijo recibe un identificador, para reconocerlo en todos los eventos
update public.familias f set hijos = (
  select jsonb_agg(h || jsonb_build_object('id', gen_random_uuid()) order by o)
  from jsonb_array_elements(f.hijos) with ordinality x(h, o))
where jsonb_array_length(coalesce(f.hijos, '[]')) > 0;

create table public.evento_familias (
  evento_id uuid not null references public.eventos(id),
  familia_id text not null references public.familias(id) on delete cascade,
  hijos jsonb not null default '[]', servicio text,
  created_at timestamptz not null default now(),
  primary key (evento_id, familia_id)
);
create index on public.evento_familias (familia_id);
insert into public.evento_familias (evento_id, familia_id, hijos, servicio)
  select privado.evento_principal(), id, coalesce(hijos, '[]'), servicio from public.familias;

alter table public.eventos enable row level security;
alter table public.evento_familias enable row level security;
revoke all on public.eventos, public.evento_familias from anon;
grant select on public.eventos to anon;
create policy "Cualquiera ve los datos del evento" on public.eventos for select to anon, authenticated using (true);
create policy "Administración crea eventos" on public.eventos for insert to authenticated with check ((select privado.es_admin()));
create policy "Administración edita eventos" on public.eventos for update to authenticated using ((select privado.es_admin())) with check ((select privado.es_admin()));
create policy "Solo personas aprobadas" on public.evento_familias for all to authenticated
  using ((select privado.es_aprobado())) with check ((select privado.es_aprobado()));

-- Guarda la ficha compartida y su participación en un evento de una sola vez.
-- Nombre y alergias de un hijo valen para todos los eventos; edad y grado, solo para este.
create function public.guardar_familia(p_evento uuid, p jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare v_id text := p->>'id'; v_hijos jsonb; v_ficha jsonb; v_principal boolean;
begin
  if not privado.es_aprobado() then raise exception 'Sin permiso' using errcode = '42501'; end if;
  select principal into strict v_principal from public.eventos where id = p_evento;
  select coalesce(jsonb_agg(h || jsonb_build_object('id', coalesce(h->>'id', gen_random_uuid()::text)) order by o), '[]')
    into v_hijos from jsonb_array_elements(coalesce(p->'hijos', '[]')) with ordinality x(h, o);
  select coalesce(hijos, '[]') into v_ficha from public.familias where id = v_id for update;
  v_ficha := coalesce(v_ficha, '[]');

  select coalesce(jsonb_agg(case when n.h is null then a.h when v_principal then a.h || n.h
      else a.h || jsonb_build_object('nombre', n.h->'nombre', 'alergias', coalesce(n.h->'alergias', '""')) end order by a.o), '[]')
    || coalesce((select jsonb_agg(h order by o) from jsonb_array_elements(v_hijos) with ordinality y(h, o)
        where not exists (select 1 from jsonb_array_elements(v_ficha) z where z->>'id' = h->>'id')), '[]')
    into v_ficha
  from jsonb_array_elements(v_ficha) with ordinality a(h, o)
  left join jsonb_array_elements(v_hijos) n(h) on n.h->>'id' = a.h->>'id';

  insert into public.familias as f (id, nombre, telefono, grado, libro, idioma, servicio, hijos, contacto2_nombre, contacto2_parentesco, contacto2_telefono)
  values (v_id, p->>'nombre', p->>'telefono', p->>'grado', (p->>'libro')::int, coalesce(p->>'idioma', 'es'), p->>'servicio', v_ficha,
          p->>'contacto2_nombre', p->>'contacto2_parentesco', p->>'contacto2_telefono')
  on conflict (id) do update set nombre = excluded.nombre, telefono = excluded.telefono, grado = excluded.grado, libro = excluded.libro,
    idioma = excluded.idioma, servicio = case when v_principal then excluded.servicio else f.servicio end, hijos = excluded.hijos,
    contacto2_nombre = excluded.contacto2_nombre, contacto2_parentesco = excluded.contacto2_parentesco, contacto2_telefono = excluded.contacto2_telefono;

  insert into public.evento_familias as ef (evento_id, familia_id, hijos, servicio) values (p_evento, v_id, v_hijos, p->>'servicio')
  on conflict (evento_id, familia_id) do update set hijos = excluded.hijos, servicio = excluded.servicio;

  update public.evento_familias ef set hijos = (
    select jsonb_agg(case when n.h is null then a.h else a.h || jsonb_build_object('nombre', n.h->'nombre', 'alergias', coalesce(n.h->'alergias', '""')) end order by a.o)
    from jsonb_array_elements(ef.hijos) with ordinality a(h, o) left join jsonb_array_elements(v_hijos) n(h) on n.h->>'id' = a.h->>'id')
  where ef.familia_id = v_id and ef.evento_id <> p_evento and jsonb_array_length(ef.hijos) > 0;

  return (select to_jsonb(f) || jsonb_build_object('hijos', v_hijos, 'servicio', p->>'servicio') from public.familias f where f.id = v_id);
end $$;

-- Crea un evento y, si se pide, copia los voluntarios de otro.
create function public.crear_evento(p jsonb, p_voluntarios_de uuid default null) returns public.eventos
language plpgsql security invoker set search_path = '' as $$
declare e public.eventos;
begin
  if not privado.es_admin() then raise exception 'Solo administración puede crear eventos' using errcode = '42501'; end if;
  insert into public.eventos (nombre, fecha_inicio, fecha_fin, lugar, horario, programa, talleres_objetivo, principal)
  values (trim(p->>'nombre'), (p->>'fecha_inicio')::date, (p->>'fecha_fin')::date, p->>'lugar', p->>'horario',
          coalesce(p->'programa', '[]'), coalesce((p->>'talleres_objetivo')::int, 0), coalesce((p->>'principal')::boolean, false))
  returning * into e;
  if p_voluntarios_de is not null then
    insert into public.voluntarios (nombre, telefono, roles, notas, evento_id)
      select nombre, telefono, roles, notas, e.id from public.voluntarios where evento_id = p_voluntarios_de;
  end if;
  return e;
end $$;
revoke all on function public.guardar_familia(uuid, jsonb), public.crear_evento(jsonb, uuid) from public, anon;
grant execute on function public.guardar_familia(uuid, jsonb), public.crear_evento(jsonb, uuid) to authenticated;
