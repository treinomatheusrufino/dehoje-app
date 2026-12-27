-- 27/12/2026: revisão de segurança + permissões que faltavam

-- 1) PERMISSÕES QUE FALTAVAM (as regras RLS já limitam tudo ao próprio treinador)
grant select on public.student_checkins, public.habit_logs to authenticated;
grant update (seen_at) on public.student_checkins to authenticated;
grant update (cref, pix_key, renew_weeks, daily_summary) on public.profiles to authenticated;

-- funções do servidor: aviso de aula desmarcada, fechamento de pedido LGPD e nomes dos exercícios no WhatsApp
grant select, update on public.appointments to service_role;
grant select, update on public.data_requests to service_role;
grant select on public.block_items to service_role;

-- 2) O treinador só pode responder o treino do aluno; nota, comentário e cargas são do aluno
revoke insert, update, delete on public.workout_sessions from authenticated;
grant update (trainer_reply, trainer_reply_at) on public.workout_sessions to authenticated;
revoke insert, update, delete on public.set_logs from authenticated;

-- 3) Permissões que ninguém usa
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('revoke truncate, trigger, references on public.%I from anon, authenticated', t);
  end loop; end $$;
alter default privileges for role postgres in schema public revoke truncate, trigger, references on tables from anon, authenticated;
revoke delete on public.profiles from authenticated;

-- 4) Os arquivos públicos (logo e vídeo) continuam abrindo pelo link, mas ninguém lista a pasta toda
drop policy if exists brand_read on storage.objects;
drop policy if exists exvid_read on storage.objects;

-- 5) Limite de tentativas (usado pelas funções do servidor)
create table if not exists public.rate_limits (k text not null, janela timestamptz not null, n int not null default 1, primary key (k, janela));
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from public, anon, authenticated;
create or replace function public.rate_ok(p_key text, p_max int, p_segundos int) returns boolean
language plpgsql security definer set search_path to 'public' as $$
declare j timestamptz := to_timestamp(floor(extract(epoch from now()) / p_segundos) * p_segundos); v int;
begin
  insert into rate_limits as r (k, janela) values (left(p_key, 200), j) on conflict (k, janela) do update set n = r.n + 1 returning n into v;
  if random() < 0.02 then delete from rate_limits where janela < now() - interval '2 days'; end if;
  return v <= p_max;
end $$;
revoke all on function public.rate_ok(text, int, int) from public, anon, authenticated;
grant execute on function public.rate_ok(text, int, int) to service_role;

-- 6) Limites para quem tem um link de aluno (evita encher o banco)
create or replace function public.limite_registros() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare n int;
begin
  if new.student_id is null then return new; end if;
  if tg_table_name = 'workout_sessions' then
    select count(*) into n from workout_sessions where student_id = new.student_id and started_at > now() - interval '1 day';
    if n >= 40 then raise exception 'Muitos treinos enviados hoje. Tente de novo amanhã.'; end if;
  elsif tg_table_name = 'data_requests' then
    select count(*) into n from data_requests where student_id = new.student_id and created_at > now() - interval '1 day';
    if n >= 5 then raise exception 'Seu pedido já foi registrado.'; end if;
  elsif tg_table_name = 'push_subscriptions' then
    select count(*) into n from push_subscriptions where student_id = new.student_id;
    if n >= 10 then raise exception 'Muitos aparelhos ligados a este aluno.'; end if;
  elsif tg_table_name = 'consents' then
    select count(*) into n from consents where student_id = new.student_id and accepted_at > now() - interval '1 day';
    if n >= 40 then raise exception 'Tente de novo amanhã.'; end if;
  end if;
  return new;
end $$;
revoke all on function public.limite_registros() from public, anon, authenticated;
drop trigger if exists trg_limite on public.workout_sessions; create trigger trg_limite before insert on public.workout_sessions for each row execute function public.limite_registros();
drop trigger if exists trg_limite on public.data_requests; create trigger trg_limite before insert on public.data_requests for each row execute function public.limite_registros();
drop trigger if exists trg_limite on public.push_subscriptions; create trigger trg_limite before insert on public.push_subscriptions for each row execute function public.limite_registros();
drop trigger if exists trg_limite on public.consents; create trigger trg_limite before insert on public.consents for each row execute function public.limite_registros();

-- 7) Notificação só para endereço de internet de verdade
create or replace function public.student_push_subscribe(p_token text, p_endpoint text, p_p256dh text, p_auth text, p_url text default null)
returns void language plpgsql security definer set search_path to 'public' as $$
declare sid uuid; begin
  select id into sid from students where token = p_token and active is not false and length(p_token) >= 32;
  if sid is null then raise exception 'link inválido'; end if;
  if p_endpoint !~ '^https://([a-z0-9-]+\.)+[a-z]{2,}/' or length(p_endpoint) > 1000 then raise exception 'aparelho inválido'; end if;
  insert into push_subscriptions(student_id, endpoint, p256dh, auth, url) values (sid, p_endpoint, left(p_p256dh, 200), left(p_auth, 100), left(p_url, 400))
  on conflict (endpoint) do update set student_id = excluded.student_id, p256dh = excluded.p256dh, auth = excluded.auth, url = excluded.url, fail_count = 0;
end $$;

-- 8) Aceite: só documentos conhecidos
create or replace function public.student_accept_terms(p_token text, p_doc text, p_version text, p_ua text default null)
returns void language plpgsql security definer set search_path to 'public' as $$
declare sid uuid; begin
  select id into sid from students where token = p_token and active is not false and length(p_token) >= 32;
  if sid is null then raise exception 'link inválido'; end if;
  if p_doc not in ('termos', 'privacidade', 'dados_saude') then raise exception 'documento inválido'; end if;
  insert into consents(student_id, doc, version, user_agent) values (sid, p_doc, left(p_version, 20), left(p_ua, 300));
end $$;

-- 9) Convites de treinador com sorteio seguro e código maior (os já enviados continuam valendo)
create or replace function public.admin_create_invite(p_label text, p_max integer default 1, p_days integer default 2)
returns text language plpgsql security definer set search_path to 'public' as $$
declare a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; c text; b bytea; begin
  if not is_owner() then raise exception 'Sem permissão.'; end if;
  loop
    b := extensions.gen_random_bytes(10); c := 'DEMO-';
    for i in 0..9 loop c := c || substr(a, 1 + get_byte(b, i) % length(a), 1); end loop;
    exit when not exists (select 1 from trainer_invites where code = c);
  end loop;
  insert into trainer_invites(code, label, max_students, demo_days, created_by) values (c, nullif(trim(p_label), ''), greatest(1, least(coalesce(p_max, 1), 50)), greatest(1, least(coalesce(p_days, 2), 365)), auth.uid());
  return c; end $$;

-- 10) Até 40 arquivos por dia por aluno
create or replace function public.limite_arquivos() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare n int;
begin
  if new.uploaded_by <> 'aluno' then return new; end if;
  select count(*) into n from student_uploads where student_id = new.student_id and uploaded_by = 'aluno' and created_at > now() - interval '1 day';
  if n >= 40 then raise exception 'Você já enviou 40 arquivos hoje. Continue amanhã.'; end if;
  return new;
end $$;
revoke all on function public.limite_arquivos() from public, anon, authenticated;
drop trigger if exists trg_limite_arquivos on public.student_uploads;
create trigger trg_limite_arquivos before insert on public.student_uploads for each row execute function public.limite_arquivos();
