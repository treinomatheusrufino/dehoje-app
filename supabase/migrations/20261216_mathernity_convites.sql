-- MATHERNITY: acesso só por convite, com validade em dias contada a partir do primeiro uso.
-- O app valida o código pela função mathernity_usar_convite (pública, só confere um código).
-- Criar, listar, estender e desativar convites: só o dono (is_owner()).

create table if not exists public.mathernity_convites (
  codigo text primary key,
  nome text not null,
  profissao text,
  telefone text,
  dias int not null default 3 check (dias between 1 and 60),
  criado_em timestamptz not null default now(),
  primeiro_uso timestamptz,
  expira_em timestamptz,
  ultimo_uso timestamptz,
  usos int not null default 0,
  ativo boolean not null default true,
  obs text
);
alter table public.mathernity_convites enable row level security;
drop policy if exists "dono vê convites mathernity" on public.mathernity_convites;
create policy "dono vê convites mathernity" on public.mathernity_convites for select using ((select public.is_owner()));

-- usar (app): marca o primeiro uso, conta os acessos e diz se ainda vale
create or replace function public.mathernity_usar_convite(p_codigo text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.mathernity_convites; cod text := upper(regexp_replace(coalesce(p_codigo, ''), '\s', '', 'g'));
begin
  if length(cod) < 8 or length(cod) > 20 then return jsonb_build_object('ok', false, 'motivo', 'invalido'); end if;
  select * into c from public.mathernity_convites where codigo = cod for update;
  if not found or not c.ativo then return jsonb_build_object('ok', false, 'motivo', 'invalido'); end if;
  if c.primeiro_uso is null then
    update public.mathernity_convites set primeiro_uso = now(), expira_em = now() + make_interval(days => c.dias) where codigo = cod returning * into c;
  end if;
  update public.mathernity_convites set ultimo_uso = now(), usos = usos + 1 where codigo = cod;
  if c.expira_em < now() then
    return jsonb_build_object('ok', false, 'motivo', 'expirado', 'nome', c.nome, 'expira_em', c.expira_em);
  end if;
  return jsonb_build_object('ok', true, 'nome', c.nome, 'profissao', c.profissao, 'expira_em', c.expira_em);
end $$;

-- criar (dono): devolve o código, ex.: MAT-3F9A2-C71B0
create or replace function public.mathernity_criar_convite(p_nome text, p_profissao text default null, p_telefone text default null, p_dias int default 3, p_obs text default null)
returns text language plpgsql security definer set search_path = public as $$
declare cod text; h text;
begin
  if not public.is_owner() then raise exception 'Só o dono pode criar convites.'; end if;
  if length(trim(coalesce(p_nome, ''))) < 2 then raise exception 'Digite o nome de quem vai receber o convite.'; end if;
  loop
    h := upper(replace(gen_random_uuid()::text, '-', ''));
    cod := 'MAT-' || substr(h, 1, 5) || '-' || substr(h, 6, 5);
    exit when not exists (select 1 from public.mathernity_convites where codigo = cod);
  end loop;
  insert into public.mathernity_convites(codigo, nome, profissao, telefone, dias, obs)
  values (cod, left(trim(p_nome), 80), left(p_profissao, 40), left(regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g'), 13), coalesce(p_dias, 3), left(p_obs, 200));
  return cod;
end $$;

-- ajustar (dono): mais dias e/ou ativar/desativar
create or replace function public.mathernity_ajustar_convite(p_codigo text, p_mais_dias int default 0, p_ativo boolean default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'Só o dono pode alterar convites.'; end if;
  update public.mathernity_convites set
    dias = least(60, dias + coalesce(p_mais_dias, 0)),
    expira_em = case when expira_em is null then null when expira_em < now() then now() + make_interval(days => coalesce(p_mais_dias, 0)) else expira_em + make_interval(days => coalesce(p_mais_dias, 0)) end,
    ativo = coalesce(p_ativo, ativo)
  where codigo = upper(p_codigo);
end $$;

revoke all on function public.mathernity_usar_convite(text) from public;
revoke all on function public.mathernity_criar_convite(text, text, text, int, text) from public;
revoke all on function public.mathernity_ajustar_convite(text, int, boolean) from public;
grant execute on function public.mathernity_usar_convite(text) to anon, authenticated;
grant execute on function public.mathernity_criar_convite(text, text, text, int, text) to authenticated;
grant execute on function public.mathernity_ajustar_convite(text, int, boolean) to authenticated;

-- só o dono lê (RLS); anônimos não têm nenhum acesso direto à tabela
revoke all on public.mathernity_convites from anon, authenticated;
grant select on public.mathernity_convites to authenticated;
