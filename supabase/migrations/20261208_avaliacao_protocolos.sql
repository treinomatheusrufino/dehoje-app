-- Avaliação física: mais protocolos (Guedes, Durnin & Womersley, Faulkner, Marinha dos EUA,
-- bioimpedância, DEXA e outros) e campo "extra" para dados do equipamento e testes físicos.
alter table public.assessments drop constraint if exists assessments_protocol_check;
alter table public.assessments add constraint assessments_protocol_check check (protocol = any (array['pollock7','pollock3','guedes3','durnin4','faulkner4','navy','bio','dexa','outro','manual']));
alter table public.assessments add column if not exists extra jsonb not null default '{}'::jsonb;
