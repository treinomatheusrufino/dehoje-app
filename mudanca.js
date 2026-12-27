/* Mudança de endereço: quando o app for para o novo endereço, coloque-o em NOVO (ex.: 'https://dehoje.com.br/').
   Quem abrir pelo endereço antigo vê um aviso com o mesmo link (o treino do aluno continua o mesmo). Vazio = desligado. */
(function(){var NOVO='';if(!NOVO||location.href.indexOf(NOVO)===0)return;
var alvo=NOVO.replace(/\/$/,'')+'/'+location.pathname.split('/').pop()+location.search+location.hash;
document.addEventListener('DOMContentLoaded',function(){document.body.innerHTML='<main style="font:17px/1.5 system-ui,sans-serif;color:#1B2A49;max-width:420px;margin:12vh auto;padding:0 22px;text-align:center"><h1 style="font-size:26px">O DE HOJE mudou de endereço</h1><p>Seus treinos e cargas continuam todos lá. Toque no botão para abrir no novo endereço.</p><a href="'+alvo+'" style="display:block;background:#16A34A;color:#fff;padding:16px;border-radius:12px;text-decoration:none;font-weight:700;margin:24px 0">Abrir o DE HOJE</a><p style="font-size:15px;color:#5B6474">Se você tinha o ícone na tela de início, apague o antigo e adicione de novo pelo novo endereço (Compartilhar → Adicionar à Tela de Início).</p></main>';});
window.__DH_MUDOU=1;})();
