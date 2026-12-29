-- Solo las personas aprobadas pueden ver y editar los datos del campamento.
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

create function privado.es_aprobado() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = (select auth.uid()) and (aprobado or is_admin)) $$;
create function privado.es_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.profiles where id = (select auth.uid()) and is_admin) $$;
revoke all on function privado.es_aprobado(), privado.es_admin() from public, anon;
grant execute on function privado.es_aprobado(), privado.es_admin() to authenticated;

do $$
declare p record; t text;
begin
  for p in select tablename, policyname from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
  foreach t in array array['familias','voluntarios','talleres','visitas','excursiones','excursion_apuntados','ofrecimientos','conversaciones','comunicados','comunicado_mensajes'] loop
    execute format('create policy "Solo personas aprobadas" on public.%I for all to authenticated using ((select privado.es_aprobado())) with check ((select privado.es_aprobado()))', t);
  end loop;
end $$;

create policy "Ver mi perfil o, con aprobación, el del equipo" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select privado.es_aprobado()));
create policy "Solo administración cambia perfiles" on public.profiles for update to authenticated
  using ((select privado.es_admin())) with check ((select privado.es_admin()));

revoke all on all tables in schema public from anon;
alter default privileges for role postgres in schema public revoke all on tables from anon;

revoke execute on function public.handle_familia_delete(), public.handle_new_user(), public.handle_profile_delete() from public, anon, authenticated;
alter function public.handle_familia_delete() set search_path = public;
alter function public.handle_new_user() set search_path = public;
alter function public.handle_profile_delete() set search_path = public;
