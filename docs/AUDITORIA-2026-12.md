# Auditoria técnica: 08/12/2026

## Situação do banco (Supabase, plano gratuito)
- 5 contas de treinador, 9 alunos, 45 treinos, 16 sessões feitas, 1 interessado vindo da página de vendas.
- Banco com 16 MB e arquivos com 12 MB. O limite gratuito é 500 MB e 1 GB: há muita folga.
- Só 4 erros registrados no total.

## Desempenho
- O app abre em cerca de 0,5 s (teste em iPhone simulado). Carrega 5 arquivos, cerca de 340 KB sem compressão.
- Os desenhos dos exercícios ficam guardados no celular e funcionam sem internet.
- **Corrigido:** a biblioteca do Supabase vinha do `esm.sh` (site de terceiros). Agora fica em `lib/supabase.js`.
- **Corrigido:** 5 regras de acesso recalculavam o usuário a cada linha (`anamneses`, `workout_templates`, `student_payments`, `assessments`), e faltava um índice em `exercise_efforts`. Arquivo: `supabase/migrations/20261208_desempenho_rls.sql`.
- Aviso "índice não usado" (23): é normal com pouco uso. Não mexer agora. Reavaliar com 50 treinadores.

## Segurança
- Todas as tabelas têm regras de acesso (RLS) ligadas.
- As funções de administrador conferem se quem chama é o dono (`is_owner()`).
- O acesso do aluno por link longo passa por funções com permissão especial ("SECURITY DEFINER"). O verificador do Supabase mostra isso como aviso, mas é o funcionamento esperado: cada função confere o código do aluno.
- **Pendente (você):** ligar "Leaked password protection" (exige o plano Pro).
- **Pendente:** verificação em 2 etapas nas contas GitHub, Supabase e Google.
- **Pendente:** o repositório é público, então qualquer pessoa pode ler o código. A chave usada no app é a "publicável", feita para ficar visível; os dados estão protegidos pelas regras do banco. Ainda assim, fechar o repositório depois da troca de hospedagem.
- A página de Privacidade mostra CPF e endereço residencial. Trocar pelos dados do CNPJ.

## Hospedagem
- O GitHub Pages proíbe uso comercial (SaaS). Plano de troca em `MUDAR-HOSPEDAGEM.md`.

## Ideias para depois (não urgentes)
- Cobrança automática ligada ao app: o vencimento muda sozinho quando o Pix ou cartão é pago.
- Um painel no Admin com os "números da semana" do `PLANO-2027.md` (ativação, uso, conversão).
- App Store e Play Store (2028).

# Revisão de 27/12/2026 (v63)
- Corrigido: Perfil (CREF), chave PIX, resumo diário e semanas de renovação não salvavam; check-ins e hábitos não apareciam ao treinador; aviso de aula desmarcada não saía. Faltavam permissões no banco.
- Segurança: limite de tentativas em cadastros e convites, limite de fotos na IA, trava de conteúdo (CSP) nas páginas, listagem pública de arquivos fechada, nota e comentário do aluno só o aluno altera.
- Uso: sem zoom no toque duplo, sem zoom ao tocar num campo, toque duplo não pula exercício.
- Cópia offline: um app não apaga mais a do outro.
- Banco do DE HOJE: `supabase/migrations/20261227_seguranca_e_permissoes.sql`. O do Conte Comigo está no histórico de migrações do projeto (`seguranca_e_desempenho`).
