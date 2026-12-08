# DE HOJE: o que foi feito e o que falta (dez/2026)

Guia rápido. Os detalhes estão nos outros arquivos desta pasta:

| Arquivo | Para quê |
|---|---|
| `PLANO-2027.md` | Metas, preço, custos e calendário do ano |
| `SUAS-TAREFAS.md` | Lista do que **só você** pode fazer, passo a passo |
| `MUDAR-HOSPEDAGEM.md` | Como tirar o app do GitHub Pages sem perder alunos |
| `KIT-LANCAMENTO.md` | Mensagens prontas, roteiro dos testadores e como evitar desistência |
| `AUDITORIA-2026-12.md` | Resultado da revisão técnica (para consulta) |

## Já feito por mim

1. **O app não depende mais de um site de fora para abrir.** A biblioteca que conversa com o banco de dados vinha do `esm.sh`. Se ele caísse, o app não abria para quem entrasse pela primeira vez. Agora ela está dentro do app (`lib/supabase.js`).
2. **Banco de dados mais rápido.** Corrigi as regras de acesso de 5 tabelas que faziam um cálculo repetido a cada linha, e criei um índice que faltava. Isso já está valendo. As regras de quem vê o quê continuam exatamente as mesmas.
3. **"Primeiros passos" na tela Hoje do treinador novo.** É um roteiro de 4 passos: logo, primeira ficha, primeiro treino do aluno e WhatsApp. Some sozinho quando tudo estiver feito, ou quando ele toca em "Já sei usar". É a maior causa de desistência em app novo: a pessoa entra, não sabe por onde começar e não volta.
4. **Mudança de hospedagem preparada:**
   - `netlify.toml` pronto, com regras de segurança e de cache.
   - Página de erro `404.html`.
   - Aviso de "O DE HOJE mudou de endereço", desligado, para ligar no dia da troca.
5. **Versão do app: v56.**

## Importante

As mudanças no app estão no ramo `claude/eager-dijkstra-cpc6v0` e **ainda não estão no ar**. Elas entram no ar quando você juntar esse ramo ao `main`, que é o que o GitHub Pages publica. Só os itens do banco de dados (item 2) já estão valendo.
