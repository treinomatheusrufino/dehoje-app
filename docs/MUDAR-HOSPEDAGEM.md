# Mudar o DE HOJE de hospedagem

## Por que mudar

As regras do GitHub Pages não permitem usá-lo para um serviço vendido por assinatura. Se o GitHub notar, pode tirar o app do ar sem aviso. Além disso, para deixar o código **privado**, o GitHub Pages exige plano pago.

**Destino sugerido: Netlify.** É gratuito no começo, publica sozinho a cada mudança e cria um link de teste antes de ir ao ar. O arquivo `netlify.toml` já está pronto no projeto.

## Cuidado principal: endereço novo = "outro app" para o celular

Ao trocar de endereço (ex.: de `treinomatheusrufino.github.io/dehoje-app` para `dehoje.com.br`):
- **Os dados não se perdem.** Treinos, cargas e contas ficam no Supabase, que não muda.
- **O ícone na tela de início do aluno continua abrindo o endereço antigo.** Ele precisa apagar o ícone e adicionar de novo.
- **Os lembretes por notificação precisam ser reativados** pelo aluno no endereço novo.
- **O treinador precisa entrar de novo** com e-mail e senha.

Por isso o app já tem um **aviso de mudança**, hoje desligado. Quem abrir pelo endereço antigo vê "O DE HOJE mudou de endereço" e um botão que leva ao mesmo treino no endereço novo.

**Melhor momento: agora, enquanto ninguém usa o app de verdade.** Cada mês de espera aumenta o número de alunos que vão precisar refazer o ícone.

## Decisão (08/12/2026)

A troca fica para **logo antes de oferecer o app aos treinadores**. Endereço escolhido: **`dehojeapp.com.br`** (estava livre em 08/12/2026).
- A troca já está pronta no commit `dfccba7` (aviso de mudança ligado + links da página de vendas). Para usar, é só pedir ao Claude: "aplicar a troca de endereço".
- Uma cópia do app já está no Netlify (`dehoje-matheus-rufino.netlify.app`), visível só com o seu login.

## Passo a passo

1. **Você (já tem conta):** no Netlify, abra o projeto **dehoje-matheus-rufino** → *Project configuration* → *Build & deploy* → *Link repository* → GitHub → `dehoje-app`, ramo `main`. Deixe "Build command" vazio e "Publish directory" como `.`. A partir daí, cada mudança no `main` vai para o Netlify sozinha.
   - Hoje esse projeto exige login da sua equipe Netlify para abrir. É bom para testar sem ninguém ver. No dia da troca, desligue em *Project configuration* → *Access & security* → *Visitor access*.
   - Os servidores do Claude não alcançam o Netlify diretamente, por isso esse passo é seu.
2. **Você:** abre `dehoje-matheus-rufino.netlify.app` no iPhone, entra na sua conta e abre o link de um aluno. Se algo falhar, me conte o que apareceu e eu corrijo.
3. **Você:** compre o domínio no registro.br. **Claude** te guia para apontá-lo ao Netlify (é colar 2 dados no registro.br).
4. **Claude:** no Supabase, em Authentication → URL Configuration, adiciona o endereço novo. Sem isso, o "Esqueci a senha" não funciona no endereço novo.
5. **Claude:** atualiza os links de compartilhamento da página `conheca.html` (imagem e endereço).
6. **Claude:** liga o aviso de mudança no endereço antigo (preencher `NOVO` no `index.html`).
7. **Você:** manda uma mensagem aos seus alunos de teste com o link novo (modelo no `KIT-LANCAMENTO.md`).
8. **Depois de 2 a 3 meses:** deixe o repositório privado (GitHub → Settings → Change visibility). Isso desliga o endereço antigo de vez.
