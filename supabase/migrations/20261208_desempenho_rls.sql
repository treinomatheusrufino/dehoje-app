-- Desempenho: as regras de acesso (RLS) calculavam auth.uid() uma vez por linha.
-- Com (select auth.uid()) o banco calcula uma vez por consulta. A regra continua a mesma.
alter policy ana_del  on public.anamneses         using (trainer_id = (select auth.uid()));
alter policy ana_read on public.anamneses         using (trainer_id = (select auth.uid()));
alter policy tpl_own  on public.workout_templates using (trainer_id = (select auth.uid())) with check (trainer_id = (select auth.uid()));
alter policy ass_own  on public.assessments       using (trainer_id = (select auth.uid()))
  with check (trainer_id = (select auth.uid()) and exists (select 1 from public.students s where s.id = assessments.student_id and s.trainer_id = (select auth.uid())));
alter policy pay_own  on public.student_payments  using (trainer_id = (select auth.uid()))
  with check (trainer_id = (select auth.uid()) and exists (select 1 from public.students s where s.id = student_payments.student_id and s.trainer_id = (select auth.uid())));

-- Índice que faltava para a ligação esforço -> exercício
create index if not exists idx_efforts_exercise on public.exercise_efforts (exercise_id);
