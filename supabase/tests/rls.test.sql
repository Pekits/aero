-- Security tests for the Aero schema. Run with scripts/test-db.sh (plain Postgres + Supabase stub).
-- Every check prints "ok: …"; any failure aborts with "FALLO: …".
\set ON_ERROR_STOP on
\set QUIET on

create schema t;
create function t.ok(cond boolean, msg text) returns void language plpgsql as $$
begin
  if cond is distinct from true then raise exception 'FALLO: %', msg; end if;
  raise notice 'ok: %', msg;
end $$;
grant usage on schema t to anon, authenticated;
grant execute on function t.ok(boolean, text) to anon, authenticated;

insert into auth.users (id, email) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'a@example.com'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'b@example.com');

-- ----- user A ----------------------------------------------------------------------------------
set role authenticated;
set request.jwt.claim.sub = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

insert into public.records (collection, record_id, ciphertext, client_updated_at)
values ('journal_entries', 'e1', 'v1.bm9uY2U.Y2lwaGVy', 1000);
insert into public.vaults (wrapped_key) values ('{"v":1,"data":"v1.x.y"}');

select t.ok((select count(*) from public.records) = 1, 'A ve su propio registro');
select t.ok((select user_id from public.records) = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'user_id se asigna desde la sesión, no desde el cliente');
select t.ok((select version from public.records) = 1, 'un registro nuevo empieza en la versión 1');

-- the client cannot choose the version
update public.records set ciphertext = 'v1.bm9uY2U.bnVldm8', version = 999, client_updated_at = 2000 where record_id = 'e1';
select t.ok((select version from public.records where record_id = 'e1') = 2, 'el servidor controla la versión (el cliente no puede falsearla)');

-- tombstones
update public.records set deleted = true, ciphertext = null, client_updated_at = 3000 where record_id = 'e1';
select t.ok((select deleted and ciphertext is null and version = 3 from public.records where record_id = 'e1'), 'borrado lógico sin contenido');

do $$ begin
  insert into public.records (collection, record_id, ciphertext, client_updated_at) values ('journal_entries', 'e2', 'texto en claro', 1);
  raise exception 'FALLO: se aceptó contenido sin cifrar';
exception when check_violation then raise notice 'ok: se rechaza contenido que no tiene formato cifrado';
end $$;

do $$ begin
  insert into public.records (collection, record_id, ciphertext, client_updated_at) values ('contraseñas', 'x', 'v1.a.b', 1);
  raise exception 'FALLO: se aceptó una colección desconocida';
exception when check_violation then raise notice 'ok: se rechazan colecciones desconocidas';
end $$;

do $$ begin
  insert into public.records (user_id, collection, record_id, ciphertext, client_updated_at)
  values ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'journal_entries', 'falso', 'v1.a.b', 1);
  raise exception 'FALLO: A pudo escribir un registro a nombre de B';
exception when insufficient_privilege then raise notice 'ok: A no puede escribir a nombre de B';
end $$;

do $$ begin
  update public.records set user_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' where record_id = 'e1';
  raise exception 'FALLO: A pudo pasar su registro a B';
exception when insufficient_privilege or raise_exception then raise notice 'ok: no se puede cambiar el dueño de un registro';
end $$;

-- ----- user B ----------------------------------------------------------------------------------
set request.jwt.claim.sub = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

select t.ok((select count(*) from public.records) = 0, 'B no ve los registros de A');
select t.ok((select count(*) from public.vaults) = 0, 'B no ve la clave envuelta de A');

with u as (update public.records set ciphertext = 'v1.a.b', deleted = false where true returning 1)
select t.ok((select count(*) from u) = 0, 'B no puede modificar registros de A');
with d as (delete from public.records where true returning 1)
select t.ok((select count(*) from d) = 0, 'B no puede borrar registros de A');
with d as (delete from public.vaults where true returning 1)
select t.ok((select count(*) from d) = 0, 'B no puede borrar la clave de A');

insert into public.records (collection, record_id, ciphertext, client_updated_at) values ('reasons', 'r1', 'v1.a.b', 1);
select t.ok((select count(*) from public.records) = 1, 'B solo ve lo suyo');

-- ----- not signed in ---------------------------------------------------------------------------
reset role;
set role anon;
set request.jwt.claim.sub = '';

do $$ begin
  perform count(*) from public.records;
  raise exception 'FALLO: un visitante sin cuenta pudo leer registros';
exception when insufficient_privilege then raise notice 'ok: sin cuenta no se puede leer nada';
end $$;

do $$ begin
  perform public.delete_my_account();
  raise exception 'FALLO: un visitante pudo llamar a delete_my_account';
exception when insufficient_privilege then raise notice 'ok: sin cuenta no se puede borrar ninguna cuenta';
end $$;

-- ----- account deletion ------------------------------------------------------------------------
reset role;
set role authenticated;
set request.jwt.claim.sub = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
select public.delete_my_account();

reset role;
select t.ok(not exists (select 1 from auth.users where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'), 'borrar la cuenta elimina al usuario');
select t.ok(not exists (select 1 from public.records where user_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'), 'borrar la cuenta elimina todos sus registros');
select t.ok(not exists (select 1 from public.vaults where user_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'), 'borrar la cuenta elimina su clave envuelta');
select t.ok((select count(*) from public.records where user_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb') = 1, 'los datos de otros usuarios no se tocan');

-- ----- data minimisation -----------------------------------------------------------------------
select t.ok(
  (select array_agg(column_name::text order by column_name) from information_schema.columns where table_schema = 'public' and table_name = 'records')
  = array['ciphertext', 'client_updated_at', 'collection', 'deleted', 'record_id', 'server_updated_at', 'user_id', 'version'],
  'la tabla de registros no tiene columnas de contenido en claro'
);

select 'TODAS LAS PRUEBAS SUPERADAS' as resultado;
