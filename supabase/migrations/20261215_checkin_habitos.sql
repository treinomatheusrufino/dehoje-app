-- Check-in semanal do aluno, hábitos diários com sequência e CREF do treinador.
alter table profiles add column if not exists cref text;
alter table students add column if not exists habits jsonb not null default '["💧 Beber 2 litros de água","😴 Dormir 7 horas ou mais","🥗 Comer bem"]'::jsonb;

create table if not exists habit_logs (
  student_id uuid not null references students(id) on delete cascade,
  trainer_id uuid not null,
  day date not null,
  habit text not null,
  created_at timestamptz not null default now(),
  primary key (student_id, day, habit));
create index if not exists habit_logs_trainer on habit_logs (trainer_id, day);
alter table habit_logs enable row level security;
drop policy if exists habit_logs_trainer on habit_logs;
create policy habit_logs_trainer on habit_logs for select to authenticated using (trainer_id = (select auth.uid()));

create table if not exists student_checkins (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  trainer_id uuid not null,
  week_start date not null,
  weight_kg numeric(5,1), sleep smallint, energy smallint, pain smallint, diet smallint,
  note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), seen_at timestamptz,
  unique (student_id, week_start));
create index if not exists student_checkins_trainer on student_checkins (trainer_id, week_start desc);
alter table student_checkins enable row level security;
drop policy if exists checkins_trainer_sel on student_checkins;
drop policy if exists checkins_trainer_upd on student_checkins;
create policy checkins_trainer_sel on student_checkins for select to authenticated using (trainer_id = (select auth.uid()));
create policy checkins_trainer_upd on student_checkins for update to authenticated using (trainer_id = (select auth.uid())) with check (trainer_id = (select auth.uid()));

-- aluno: hábitos (lista, últimos 35 dias) e check-in da semana
create or replace function public.student_habits(p_token text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare s students; hj date := (now() at time zone 'America/Sao_Paulo')::date; seg date;
begin
  select * into s from students where token = p_token and active is not false;
  if not found or length(p_token) < 32 or not trainer_access_ok(s.trainer_id) then return null; end if;
  seg := hj - ((extract(isodow from hj)::int) - 1);
  return jsonb_build_object('hoje', hj, 'habits', s.habits,
    'logs', coalesce((select jsonb_agg(jsonb_build_object('d', l.day, 'h', l.habit)) from habit_logs l where l.student_id = s.id and l.day > hj - 35), '[]'::jsonb),
    'checkin', (select to_jsonb(c) - 'trainer_id' - 'student_id' from student_checkins c where c.student_id = s.id and c.week_start = seg),
    'ultimo_peso', (select weight_kg from student_checkins c where c.student_id = s.id and weight_kg is not null order by week_start desc limit 1));
end $$;

create or replace function public.student_habit_toggle(p_token text, p_day date, p_habit text, p_done boolean) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare s students; hj date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  select * into s from students where token = p_token and active is not false;
  if not found or length(p_token) < 32 then raise exception 'link inválido'; end if;
  if not trainer_access_ok(s.trainer_id) then raise exception 'Acesso indisponível. Fale com seu treinador.'; end if;
  if p_day is null or p_day > hj or p_day < hj - 2 then raise exception 'Só dá para marcar hoje, ontem ou anteontem.'; end if;
  if not (s.habits ? p_habit) then raise exception 'Hábito não encontrado.'; end if;
  if p_done then insert into habit_logs (student_id, trainer_id, day, habit) values (s.id, s.trainer_id, p_day, p_habit) on conflict do nothing;
  else delete from habit_logs where student_id = s.id and day = p_day and habit = p_habit; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.student_checkin_save(p_token text, p_weight numeric, p_sleep int, p_energy int, p_pain int, p_diet int, p_note text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare s students; hj date := (now() at time zone 'America/Sao_Paulo')::date; seg date;
begin
  select * into s from students where token = p_token and active is not false;
  if not found or length(p_token) < 32 then raise exception 'link inválido'; end if;
  if not trainer_access_ok(s.trainer_id) then raise exception 'Acesso indisponível. Fale com seu treinador.'; end if;
  if p_weight is not null and (p_weight < 20 or p_weight > 400) then raise exception 'Confira o peso.'; end if;
  if coalesce(p_sleep,1) not between 1 and 5 or coalesce(p_energy,1) not between 1 and 5 or coalesce(p_pain,1) not between 1 and 5 or coalesce(p_diet,1) not between 1 and 5 then raise exception 'Resposta inválida.'; end if;
  seg := hj - ((extract(isodow from hj)::int) - 1);
  insert into student_checkins (student_id, trainer_id, week_start, weight_kg, sleep, energy, pain, diet, note)
  values (s.id, s.trainer_id, seg, p_weight, p_sleep, p_energy, p_pain, p_diet, nullif(left(trim(coalesce(p_note,'')), 500), ''))
  on conflict (student_id, week_start) do update set weight_kg = excluded.weight_kg, sleep = excluded.sleep, energy = excluded.energy, pain = excluded.pain, diet = excluded.diet, note = excluded.note, updated_at = now(), seen_at = null;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.student_habits(text) from public;
revoke all on function public.student_habit_toggle(text, date, text, boolean) from public;
revoke all on function public.student_checkin_save(text, numeric, int, int, int, int, text) from public;
grant execute on function public.student_habits(text) to anon, authenticated;
grant execute on function public.student_habit_toggle(text, date, text, boolean) to anon, authenticated;
grant execute on function public.student_checkin_save(text, numeric, int, int, int, int, text) to anon, authenticated;

-- student_plan: a "brand" passou a incluir 'cref', pr.cref (aplicado com replace na definição existente).
