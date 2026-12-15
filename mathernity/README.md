# MATHERNITY — treinos para gestantes saudáveis

App (PWA) com um plano **fechado** de exercícios da 1ª à 42ª semana de gestação. Não usa inteligência artificial nem sorteio: a mesma semana, a mesma modalidade e o mesmo nível de atividade geram exatamente os mesmos treinos para todas as gestantes.

- **Semana de treinos:** domingo aeróbico; segunda, quarta e sexta força; terça e quinta core, respiração e assoalho pélvico; sábado aeróbico leve e alongamento.
- **Modalidades:** em casa, academia (musculação) ou misto.
- **Nível (anamnese):** nunca fez, pouco ativa, ativa ou muito ativa. Muda só o volume. A corrida só aparece para quem já corria antes de engravidar.
- **Segurança:** triagem baseada no GAQ-P (CSEP 2021) e no ACOG 2020. Exercícios de barriga para cima só até a semana 15.
- **Privacidade:** dados e fotos ficam só no aparelho (localStorage e IndexedDB). Não há servidor.

Arquivos: `plano.js` (regras do plano), `exercicios.js` (biblioteca e poses), `figura.js` (personagem animada em SVG), `conteudo.js` (semanas, peso, dúvidas, referências), `app.js` (telas).

Ferramentas:
- `node tools/validar_plano.mjs`: confere as 7.056 combinações (semana × dia × modalidade × nível × corredora).
- `node tools/gerar_plano_completo.mjs`: gera `plano-completo.html` com as 42 semanas de cada modalidade.
