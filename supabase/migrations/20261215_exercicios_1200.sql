-- Base de exercícios: +590 variações (total 1.202 na base geral), em português, sem nomes repetidos.
-- Dados: tools/exercicios_novos.txt -> tools/gerar_exercicios.py -> tools/exercicios_novos.json
-- Aplicado em 15/12/2026: cada novo exercício usa o desenho (image_path) do exercício existente mais próximo
-- (coluna "ref" do arquivo) e recebe apelidos em exercise_aliases (nome, nome sem parênteses e apelidos extras).
--
--   insert into exercises (slug, name, muscle_group, image_path, how_to)
--   select n.slug, n.nome, n.grupo, (select image_path from exercises e where e.name = n.ref and e.created_by is null limit 1), n.how from <json> n;
--   insert into exercise_aliases (exercise_id, alias, alias_norm) select id, alias, norm(alias) ...;
--
-- match_exercise: com mais nomes parecidos, a regra antiga ("o apelido mais comprido que aparece no texto")
-- passou a escolher variações erradas. Nova regra, testada nas 161 linhas reais de fichas já coladas
-- (reconhecidas: 138 -> 141; as 48 que mudaram foram revisadas uma a uma):
create or replace function public.match_exercise(p_text text)
 returns table(exercise_id integer, exercise_name text, score real, grip_id integer, equipment_id integer)
 language sql stable set search_path to 'public', 'pg_temp'
as $function$
  with q as (
    select trim(regexp_replace(
             regexp_replace(public.norm(p_text),
               '(\d+\s*(x|series|serie)\s*\d+(\s*[-/a]\s*\d+)?(\s*(segundos|seg|s|minutos|min|metros|m|km|reps?))?\M|\d+\s*(min|minutos|seg|segundos|s|reps?|repeticoes|kg|m|metros|km)\M|\mfalha\M|\mmax\M|\mcada( lado| perna| braco)?\M)', ' ', 'g'),
             '\s+', ' ', 'g')) as t
  ),
  cand as (
    select a.exercise_id, a.alias_norm,
           (a.alias_norm = q.t) as ex,
           extensions.word_similarity(q.t, a.alias_norm) as s2, extensions.word_similarity(a.alias_norm, q.t) as s1,
           extensions.similarity(a.alias_norm, q.t) as s3
    from public.exercise_aliases a, q
    where length(q.t) > 2 and regexp_replace(q.t, '\m(de|da|do|com|e|ou|em|pausa|descanso|intervalo|segundos?|minutos?|repeticoes|series?)\M', '', 'g') ~ '[a-z]{4,}'
      and (a.alias_norm operator(extensions.%>) q.t or q.t operator(extensions.%>) a.alias_norm)
  ),
  -- 1º: texto inteiro mais parecido (similaridade >= 0,2). 2º: nome que aparece inteiro dentro do texto (só como sugestão).
  best as (
    select exercise_id, case when ex then 1.0 when s3 >= 0.2 then greatest(s1, s2) else least(greatest(s1, s2), 0.59) end as s
    from cand where ex or s3 >= 0.2 or (s1 >= 0.9 and length(alias_norm) >= 6)
    order by ex desc, (s3 >= 0.2) desc, case when s3 >= 0.2 then s3 end desc nulls last, case when s3 < 0.2 then length(alias_norm) end desc nulls last, s2 desc, length(alias_norm) asc
    limit 1
  ),
  q2 as (select t from q),
  g as (select id from public.grips, q2 where exists (select 1 from unnest(keywords) k where q2.t like '%'||public.norm(k)||'%') limit 1),
  e as (select id from public.equipment, q2 where exists (select 1 from unnest(keywords) k where q2.t like '%'||public.norm(k)||'%') limit 1)
  select b.exercise_id, x.name, b.s::real, (select id from g), coalesce((select id from e), x.default_equipment_id)
  from best b join public.exercises x on x.id = b.exercise_id;
$function$;
-- + apelidos exatos para nomes curtos comuns nas fichas (banco romano, leg press, hack squat, supino máquina,
--   puxador alto, agachamento goblet, bicicleta, caminhada, elíptico, escada, esteira…).
