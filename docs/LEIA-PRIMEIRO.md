# DE HOJE: o que foi feito e o que falta (atualizado em 14/12/2026)

Guia rápido. Os detalhes estão nos outros arquivos desta pasta:

| Arquivo | Para quê |
|---|---|
| `PLANO-2027.md` | Metas, preço, custos e calendário do ano |
| `SUAS-TAREFAS.md` | Lista do que **só você** pode fazer, passo a passo |
| `MUDAR-HOSPEDAGEM.md` | Como tirar o app do GitHub Pages sem perder alunos |
| `KIT-LANCAMENTO.md` | Mensagens prontas, roteiro dos testadores e como evitar desistência |
| `AUDITORIA-2026-12.md` | Resultado da revisão técnica (para consulta) |
| `GUIA-DO-TREINADOR.pdf` | Para mandar aos treinadores: https://treinomatheusrufino.github.io/dehoje-app/docs/GUIA-DO-TREINADOR.pdf |
| `GUIA-DO-ALUNO.pdf` | Para mandar aos alunos: https://treinomatheusrufino.github.io/dehoje-app/docs/GUIA-DO-ALUNO.pdf |
| `CARTILHA-DE-USO.pdf` | Os dois guias juntos, para consulta |

## Já feito por mim

1. **O app não depende mais de um site de fora para abrir.** A biblioteca que conversa com o banco de dados vinha do `esm.sh`. Se ele caísse, o app não abria para quem entrasse pela primeira vez. Agora ela está dentro do app (`lib/supabase.js`).
2. **Banco de dados mais rápido.** Corrigi as regras de acesso de 5 tabelas que faziam um cálculo repetido a cada linha, e criei um índice que faltava. Isso já está valendo. As regras de quem vê o quê continuam exatamente as mesmas.
3. **"Primeiros passos" na tela Hoje do treinador novo.** É um roteiro de 4 passos: logo, primeira ficha, primeiro treino do aluno e WhatsApp. Some sozinho quando tudo estiver feito, ou quando ele toca em "Já sei usar". É a maior causa de desistência em app novo: a pessoa entra, não sabe por onde começar e não volta.
4. **Mudança de hospedagem preparada:**
   - `netlify.toml` pronto, com regras de segurança e de cache.
   - Página de erro `404.html`.
   - Aviso de "O DE HOJE mudou de endereço", desligado, para ligar no dia da troca.
5. **v57 (08/12): página do aluno organizada.**
   - Lista de alunos só com nomes, busca e botão "Novo aluno" (dá para cadastrar sem ficha).
   - Ao abrir um aluno: abas Resumo, Treino, Histórico, Financeiro, Saúde e medidas, Dados e acesso.
   - Editor de treino completo: mudar a ordem, juntar ou separar bi-set, séries com + e −, atalhos de repetições e pausa, criar, renomear, duplicar e mover treinos.
   - Botão "Editar treino atual" no topo, no Resumo e na ficha em tela cheia. O aluno recebe a mudança na hora.
6. **v58 (08/12): avaliação física com os protocolos mais usados.**
   - Dobras com cálculo automático: Pollock 7 e 3, Guedes 3, Durnin & Womersley 4, Faulkner 4.
   - Equipamentos: bioimpedância, DEXA e outros (Bod Pod etc.).
   - Sem equipamento: fita métrica (Marinha dos EUA) ou só peso e medidas.
   - Testes físicos opcionais: FC de repouso, pressão, Wells, abdominais, flexões, Cooper (VO₂).
7. **Versão do app no ar: v58.**

## Situação

**Tudo acima já está no ar** (ramo `main`, publicado pelo GitHub Pages em https://treinomatheusrufino.github.io/dehoje-app/). O banco de dados também já está atualizado.

Se o app abrir com a versão antiga no celular, feche e abra de novo: ele baixa a versão nova sozinho.
