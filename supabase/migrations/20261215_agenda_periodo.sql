-- Aluno desmarca todas as aulas de um período (férias, viagem...) pelo link dele.
create or replace function public.student_agenda_period(p_token text, p_from timestamptz, p_to timestamptz, p_note text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare s students; v_n int; v_note text;
begin
  select * into s from students where token = p_token and active is not false;
  if not found or length(p_token) < 32 then raise exception 'link inválido'; end if;
  if p_from is null or p_to is null or p_to <= p_from then raise exception 'Escolha a data de início e a data de volta.'; end if;
  if p_to > now() + interval '400 days' then raise exception 'O período pode ter no máximo um ano.'; end if;
  v_note := nullif(left(trim(coalesce(p_note, '')), 300), '');
  update appointments set status = 'desmarcada', student_note = coalesce(v_note, 'Ausência por período'), answered_at = now(), notified_at = null
   where student_id = s.id and trainer_id = s.trainer_id
     and starts_at >= greatest(p_from, now()) and starts_at < p_to
     and status in ('marcada', 'confirmada', 'desmarcada');
  get diagnostics v_n = row_count;
  return jsonb_build_object('ok', true, 'aulas', v_n);
end $$;
revoke all on function public.student_agenda_period(text, timestamptz, timestamptz, text) from public;
grant execute on function public.student_agenda_period(text, timestamptz, timestamptz, text) to anon, authenticated;
