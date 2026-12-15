# Comercialização: DE HOJE e MATHERNITY

Preparado em 16/12/2026. Os preços abaixo são **propostas**: cada um muda numa linha (veja "Onde mudar").

## 1. Preços propostos

### DE HOJE (para treinadores)

| Plano | Preço | Situação |
|---|---|---|
| Mensal | R$ 39,90 | já no ar |
| Anual | R$ 399,90 (equivale a R$ 33,33/mês) | já no ar |
| Fundador (20 primeiros) | R$ 29,90/mês, travado enquanto ativo | pronto na página, **desligado** |

Para ligar a oferta de fundador: em `conheca.html`, troque `FUNDADOR = { ativo: false` por `ativo: true`.

### MATHERNITY (para gestantes)

| Plano | Preço | Por quê |
|---|---|---|
| Gestação completa | **R$ 89,90** pagamento único | Cerca de R$ 10 por mês em 9 meses. Guias de treino para gestantes vendidos online custam de R$ 200 a R$ 230. Apps de treino genéricos custam de R$ 40 a R$ 100 por mês. |
| Mensal | **R$ 19,90/mês** | Porta de entrada para quem quer experimentar. Em 5 meses já custa mais que o pagamento único, o que empurra para o plano completo. |
| Profissionais | sob consulta (WhatsApp) | Personal, fisioterapeuta pélvica, obstetra ou clínica indicam para as pacientes. Sugestão: 30% de desconto em grupos de 5 ou mais, ou comissão de 20% por indicação. |

**Pacote com o DE HOJE:** treinador assinante pode dar o MATHERNITY às alunas gestantes. Sugestão: incluído no plano anual do DE HOJE, como argumento para o anual.

## 2. Onde mudar preços e links de pagamento

- MATHERNITY: `mathernity/conheca.html`, no início do script:
  - `PRECO = { unico: 'R$ 89,90', mensal: 'R$ 19,90' }`
  - `PAGAMENTO = { unico: '', mensal: '' }`: cole o link de pagamento. Vazio = o botão abre o seu WhatsApp com a mensagem pronta.
- DE HOJE: `conheca.html`, `PAGAMENTO = { mensal: '', anual: '' }` e `FUNDADOR`.

## 3. Como receber (o mais simples primeiro)

1. **Agora, sem nada novo:** os botões já abrem o WhatsApp com a mensagem pronta ("Quero o MATHERNITY, plano gestação completa…"). Você responde com a chave Pix.
2. **Link de pagamento (recomendado a partir de 10 vendas):** no Mercado Pago ou Asaas, crie um "link de pagamento" para cada plano (Pix e cartão em até 12x). Cole os links no `PAGAMENTO`. Taxa de cerca de 1% (Pix) a 5% (cartão).
3. **Depois (peça ao Claude):** cobrança automática ligada ao app, liberando o acesso sozinha quando o pagamento entra.

Direito de arrependimento: compras pela internet podem ser canceladas em 7 dias (Código de Defesa do Consumidor, art. 49). A página do MATHERNITY já avisa isso.

## 4. Ponto de atenção: o MATHERNITY ainda é aberto

Hoje qualquer pessoa com o link usa o MATHERNITY inteiro, de graça. Isso é bom para testar com obstetras, fisios e gestantes, mas **antes de cobrar** é preciso escolher uma forma de liberar o acesso. Opções (decisão sua):

| Opção | Como funciona | Prós | Contras |
|---|---|---|---|
| A. Código de acesso | Após pagar, a gestante recebe um código (ex.: `MAT-7K2Q`) e digita no app. Os códigos ficam no Supabase. | Simples, barato, funciona com Pix manual | Precisa de uma tabela e uma função no Supabase (1 noite de trabalho) |
| B. Primeiras semanas grátis | Semanas 1 a 12 livres; a partir da 13ª pede o código | Ótimo para atrair quem descobre a gravidez | A maioria descobre a gravidez com 5 a 8 semanas: o gatilho de compra chega no 2º trimestre |
| C. Lojas (App Store/Play) | Compra dentro do app | Confiança das lojas | Taxa de 15 a 30%, conta Apple de US$ 99/ano, Mac, revisão das lojas |

**Recomendação:** A + B juntos. Demonstração e 1º trimestre grátis; código de acesso a partir da 13ª semana.

## 5. Canais de venda

### MATHERNITY
1. **Obstetras e fisioterapeutas pélvicas** (o canal mais forte): mostre a demonstração e o relatório para o pré-natal. Ofereça acesso grátis para 3 pacientes delas testarem.
2. **Suas alunas e as dos treinadores do DE HOJE.**
3. **Instagram:** vídeos curtos com as animações ("o exercício da semana 24", "por que a abdução de quadril importa na gestação", "zona de frequência cardíaca na gestação").
4. **Indicação:** o app já tem "Indique para uma amiga gestante" no Perfil. Os links chegam com `?origem=indicacao`.

### DE HOJE
Segue o `PLANO-2027.md` e o `KIT-LANCAMENTO.md`. A página de vendas agora também mostra o MATHERNITY para quem tem alunas gestantes.

## 6. Mensagens prontas

**Para obstetra ou fisio:**
> Olá, Dra. ___! Sou o Matheus, profissional de educação física. Criei o MATHERNITY, um plano de exercícios da 1ª à 42ª semana para gestantes saudáveis, baseado em ACOG 2020, OMS 2020 e na diretriz canadense de 2019, com zonas de frequência cardíaca, foco em assoalho pélvico e um relatório para o pré-natal. Posso te mostrar em 5 minutos? Demonstração: https://treinomatheusrufino.github.io/dehoje-app/mathernity/?demo=1

**Para gestante que pediu informação:**
> Oi, ___! O MATHERNITY te dá o treino de cada dia da gestação: em casa, na academia ou misto, com animação de cada exercício e o ponto de atenção para o assoalho pélvico. A gestação completa sai por R$ 89,90 (ou R$ 19,90 por mês). Quer ver como funciona? https://treinomatheusrufino.github.io/dehoje-app/mathernity/conheca.html

**Para treinador do DE HOJE:**
> Você tem alunas gestantes? Com o MATHERNITY elas recebem um plano semana a semana feito com as diretrizes mais recentes, e você acompanha pelo relatório. Para assinantes do DE HOJE, a gente combina uma condição especial.

## 7. Números para acompanhar (1 vez por semana)

- MATHERNITY: visitas na página de vendas, cliques em "Quero", vendas, origem (`?origem=`).
- DE HOJE: os do `PLANO-2027.md` (ativação, uso, conversão, cancelamento).

## 8. Antes de vender (checklist)

- [ ] Contador e CNPJ que permita vender assinatura de software (ver `SUAS-TAREFAS.md`).
- [ ] Hospedagem comercial: o GitHub Pages proíbe uso comercial (ver `MUDAR-HOSPEDAGEM.md`). O MATHERNITY vai junto na troca.
- [ ] Termos de uso e privacidade próprios do MATHERNITY (peça ao Claude; os dados ficam só no celular, o que simplifica a LGPD).
- [ ] Escolher a forma de liberar o acesso do MATHERNITY (seção 4).
- [ ] Revisão do plano por uma obstetra e uma fisioterapeuta pélvica, citada na página ("revisado por…") quando houver.
