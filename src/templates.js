// ─── Constantes fixas ────────────────────────────────────────────────────────
const ZOOM_LINK        = 'https://bnionline.zoom.us/j/98631531770?pwd=p9ZZpAt8JtyAqkN8VvvLvpS5tbi8bv.1';
const MEMBROS_SEM_FONE = 'https://docs.google.com/spreadsheets/d/1dcRHTGcdMsqVlcdVAl7hy9qXAWs3U_h9h0PQqv8e-UU/edit?gid=1898123144#gid=1898123144';
const FORMS_AVALIACAO  = 'https://docs.google.com/forms/d/e/1FAIpQLSchpi5jYno-NTlZfjzsMOXepnIJJzvWqlHZcw_dqh0OteQGIA/viewform';
const LINK_CONEXOES_PADRAO = 'https://bnisaopaulo.com.br/regiao-sao-paulo-bni-sp-lyra/pt-BR/index';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const wrap = html =>
  `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1a1a1a;max-width:600px;line-height:1.7;">${html}</div>`;

const hr = () =>
  `<hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0">`;

const assinatura = () => `
<p>
  <strong>Helder Gouvea</strong><br>
  Equipe de Anfitriões — BNI SP Lyra<br>
  📷 @bnisplyra
</p>`;

// ─────────────────────────────────────────────────────────────────────────────
// 1. ONLINE — PRÉ REUNIÃO
// REGRA: sempre incluir o nome do convidado no assunto de todos os templates
// ─────────────────────────────────────────────────────────────────────────────
function onlinePre({ nome, data }) {
  return {
    subject: `✅ ${nome}, você está confirmado(a) na reunião do BNI Lyra – ${data}`,
    html: wrap(`
<p>Olá ${nome}, parabéns 🤜🏼🤛🏼 você está na lista de participantes da reunião de empresários do BNI Lyra!</p>

<p>
  📌 <strong>Quarta-feira – ${data}</strong><br>
  🕡 Recepção: a partir de 06h30 (30 minutos de Open Networking)<br>
  🕖 Início: 07h00<br>
  🕘 Término: 09h00
</p>

<p>
  <strong>Link do Zoom:</strong><br>
  <a href="${ZOOM_LINK}">${ZOOM_LINK}</a>
</p>

${hr()}

<p>
  📋 Segue a lista com o nome dos nossos membros e suas especialidades.
  Ela vai te ajudar a se preparar melhor e aproveitar ao máximo a reunião!<br>
  <a href="${MEMBROS_SEM_FONE}">Acessar lista de membros</a>
</p>

${hr()}

<p><strong>Dica importante 👇🏼</strong></p>

<p>Durante a reunião, cada membro fará um pedido de referência específico — o tipo de cliente ou profissional que ele precisa ser apresentado. Anote esses pedidos!</p>

<p>Se você identificar alguém na sua rede que se encaixa no perfil que um membro pediu, você tem uma porta de entrada poderosa: entra em contato com o membro já com algo concreto para oferecer. Isso aumenta muito as chances dele abrir as portas e te responder.</p>

<p>🏁 Ao final da reunião, enviarei para você a lista completa com o telefone de cada membro.</p>

${hr()}
${assinatura()}`)
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. ONLINE — PÓS AGRADECIMENTO + CONEXÕES + NPS (E-MAIL ÚNICO)
// ─────────────────────────────────────────────────────────────────────────────
function onlineAgradecimento({ nome, linkMembros }) {
  const link = linkMembros || LINK_CONEXOES_PADRAO;
  return {
    subject: `Foi um prazer ter você na reunião do BNI Lyra, ${nome} 🤜🏼🤛🏼`,
    html: wrap(`
<p>Olá ${nome} 😊</p>

<p>Muito obrigado pelo seu tempo conosco hoje. Sei que o tempo é o ativo mais valioso que temos e o fato de você ter reservado parte do seu para estar na nossa reunião significa muito para mim e para toda a equipe do BNI SP Lyra.</p>

<p>Espero que tenha sido uma experiência enriquecedora e que você tenha saído com conexões e ideias valiosas.</p>

${hr()}

<p><strong>📋 Suas conexões e lista de contatos dos membros:</strong></p>
<p>Como prometido, segue o link oficial com os contatos e telefones de todos os membros do grupo para você dar continuidade às suas conexões:</p>
<p>👉 <a href="${link}">${link}</a></p>

<p><strong>Dica importante 👇🏼</strong></p>
<p>Se você identificou alguém na sua rede que se encaixa no perfil que um membro pediu durante a reunião, entra em contato com ele! Oferecer uma referência logo de início é uma porta de entrada poderosa para fortalecer o relacionamento.</p>

${hr()}

<p><strong>⭐ Pesquisa de Avaliação (NPS):</strong></p>
<p>Para nos ajudar a melhorar cada vez mais a experiência dos nossos convidados, gostaria muito de saber a sua opinião sobre a reunião. Leva menos de 1 minuto 👇🏼</p>
<p>👉 <a href="${FORMS_AVALIACAO}">${FORMS_AVALIACAO}</a></p>

<p>O seu feedback é essencial para que possamos proporcionar experiências cada vez melhores.</p>

<p>Qualquer dúvida ou consideração, pode responder a este e-mail ou falar comigo por aqui.</p>

<p>Um grande abraço e até a próxima! 🤜🏼🤛🏼</p>

${assinatura()}`)
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. ONLINE — PÓS CONEXÕES  (link único por reunião)
// ─────────────────────────────────────────────────────────────────────────────
function onlineConexoes({ nome, linkMembros }) {
  linkMembros = linkMembros || LINK_CONEXOES_PADRAO;
  return {
    subject: `${nome}, Suas conexões de hoje estão aqui 🤜🏼🤛🏼`,
    html: wrap(`
<p>${nome}, como prometido, segue o link do mapa de referência com os telefones de contato de todos os membros:</p>

<p>👉 <a href="${linkMembros}">${linkMembros}</a></p>

<p><strong>Dica importante 👇🏼</strong></p>

<p>Se você identificou alguém na sua rede que se encaixa no perfil que um membro pediu, você tem uma porta de entrada poderosa, pois já entra em contato com o membro com algo concreto para oferecer. Isso aumenta muito as chances desse membro abrir as portas e te responder para iniciarem uma conexão.</p>

${assinatura()}`)
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. PRESENCIAL — PRÉ — NÃO PAGO  (envia link de pagamento)
// ─────────────────────────────────────────────────────────────────────────────
function presencialPreNaoPago({ nome, data, linkPagamento, horarioRecepcao, horarioInicio, horarioTermino, infoExtra }) {
  const hrRecepcao  = horarioRecepcao ?? '06h30';
  const hrInicio    = horarioInicio   ?? '07h00';
  const usandoCustom = horarioRecepcao || horarioInicio;
  const linhasHorario = [
    `📌 <strong>Quarta-feira, ${data}</strong>`,
    `📍 Local: Buffet Actuel, Av. Cotovia, 484, Moema, São Paulo, SP, 04517-002`,
    `🕡 Recepção: a partir de ${hrRecepcao} (30 minutos de Open Networking)`,
    `🕖 Início: ${hrInicio}`,
  ];
  if (!usandoCustom || horarioTermino) linhasHorario.push(`🕘 Término: ${horarioTermino ?? '09h00'}`);
  if (infoExtra) linhasHorario.push(`🍽️ ${infoExtra}`);

  return {
    subject: `✅ ${nome}, você está confirmado(a) na reunião presencial do BNI Lyra – ${data}`,
    html: wrap(`
<p>Olá ${nome}, parabéns 🤜🏼🤛🏼 você está na lista de participantes da reunião de empresários do BNI Lyra!</p>

<p>
  ${linhasHorario.join('<br>\n  ')}
</p>

<p>
  💰 A reunião terá um investimento de <strong>R$ 100,00</strong><br>
  Para facilitar o seu credenciamento na entrada e aproveitar ao máximo o
  momento de open networking, faça o pagamento antecipadamente no link abaixo:
</p>

<p>👉 <a href="${linkPagamento}">${linkPagamento}</a></p>

${hr()}

<p>
  Qualquer dúvida, pode falar comigo por aqui.<br>
  📷 <a href="https://instagram.com/bnisplyra">@bnisplyra</a> 👈🏼 esteja conosco também no Instagram.
</p>

<p>Seja muito bem-vindo(a) e tenha uma ótima reunião!</p>

${assinatura()}`)
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. PRESENCIAL — PRÉ — PAGO  (sem link de pagamento)
// ─────────────────────────────────────────────────────────────────────────────
function presencialPrePago({ nome, data, horarioRecepcao, horarioInicio, horarioTermino, infoExtra }) {
  const hrRecepcao   = horarioRecepcao ?? '06h30';
  const hrInicio     = horarioInicio   ?? '07h00';
  const usandoCustom = horarioRecepcao || horarioInicio;
  const linhasHorario = [
    `📌 <strong>Quarta-feira, ${data}</strong>`,
    `📍 Local: Buffet Actuel, Av. Cotovia, 484, Moema, São Paulo, SP, 04517-002`,
    `🕡 Recepção: a partir de ${hrRecepcao} (30 minutos de Open Networking)`,
    `🕖 Início: ${hrInicio}`,
  ];
  if (!usandoCustom || horarioTermino) linhasHorario.push(`🕘 Término: ${horarioTermino ?? '09h00'}`);
  if (infoExtra) linhasHorario.push(`🍽️ ${infoExtra}`);

  return {
    subject: `✅ ${nome}, você está confirmado(a) na reunião presencial do BNI Lyra – ${data}`,
    html: wrap(`
<p>Olá ${nome}, parabéns 🤜🏼🤛🏼 você está na lista de participantes da reunião de empresários do BNI Lyra!</p>

<p>
  ${linhasHorario.join('<br>\n  ')}
</p>

${hr()}

<p>
  Qualquer dúvida, pode falar comigo por aqui.<br>
  📷 <a href="https://instagram.com/bnisplyra">@bnisplyra</a> 👈🏼 esteja conosco também no Instagram.
</p>

<p>Seja muito bem-vindo(a) e tenha uma ótima reunião!</p>

${assinatura()}`)
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. PRESENCIAL — PÓS AGRADECIMENTO  (sem e-mail de conexões — lista impressa)
// ─────────────────────────────────────────────────────────────────────────────
function presencialAgradecimento({ nome }) {
  return {
    subject: `Foi um prazer ter você na reunião, ${nome}`,
    html: wrap(`
<p>Olá ${nome}! Muito obrigado pelo seu tempo conosco hoje. Sei que o tempo é o ativo mais valioso que temos e o fato de você ter reservado parte do seu para estar na nossa reunião significa muito para toda a equipe do BNI Lyra e para mim como anfitrião.</p>

<p>Espero que tenha sido uma experiência enriquecedora e que você tenha saído com conexões e ideias valiosas.</p>

<p>Para nos ajudar a melhorar cada vez mais, gostaria muito de saber a sua opinião sobre a reunião. Leva menos de 1 minuto:</p>

<p>👉 <a href="${FORMS_AVALIACAO}">${FORMS_AVALIACAO}</a></p>

<p>O seu feedback é essencial para que possamos proporcionar experiências cada vez melhores para você e para todos os nossos convidados.</p>

<p>Qualquer dúvida ou consideração, pode falar comigo por aqui. Um grande abraço e até a próxima!</p>

${assinatura()}`)
  };
}

// ─── Router email ─────────────────────────────────────────────────────────────
function getTemplate({ tipo, etapa, subTipo, nome, data, linkPagamento, linkMembros, horarioRecepcao, horarioInicio, horarioTermino, infoExtra }) {
  if (tipo === 'online') {
    if (etapa === 'pre')           return onlinePre({ nome, data });
    if (etapa === 'agradecimento') return onlineAgradecimento({ nome, linkMembros });
    if (etapa === 'conexoes')      return onlineConexoes({ nome, linkMembros });
  }
  if (tipo === 'presencial') {
    if (etapa === 'pre') {
      return subTipo === 'pago'
        ? presencialPrePago({ nome, data, horarioRecepcao, horarioInicio, horarioTermino, infoExtra })
        : presencialPreNaoPago({ nome, data, linkPagamento, horarioRecepcao, horarioInicio, horarioTermino, infoExtra });
    }
    if (etapa === 'agradecimento') return presencialAgradecimento({ nome });
  }
  throw new Error(`Template não encontrado: tipo=${tipo}, etapa=${etapa}`);
}

// ═════════════════════════════════════════════════════════════════════════════
//  TEMPLATES WHATSAPP
//  Formatação: *negrito*, _itálico_, quebras de linha com \n
// ═════════════════════════════════════════════════════════════════════════════

const WA_ASSINATURA = `_Helder Gouvea_\n_Equipe de Anfitriões — BNI SP Lyra_\n📷 @bnisplyra`;

// ── 1. Online Pré (Alternado entre Opção 1 e Opção 2) ─────────────────────────
function wa_onlinePre({ nome, data, index = 0 }) {
  const opcao1 = `Olá ${nome}, tudo bem? 🤜🏼🤛🏼

Tudo confirmado para a nossa reunião de empresários do BNI SP Lyra amanhã (Quarta-feira, ${data} às 06h30)!

Acabei de enviar por e-mail as informações e o link do Zoom.

Você recebeu o e-mail certinho, ou prefere que eu te envie o link direto por aqui também?

_Helder Gouvea_
_Equipe de Anfitriões — BNI SP Lyra_`;

  const opcao2 = `Oi ${nome}, como vai? 🤝

Sua presença está confirmada na nossa reunião de negócios do BNI SP Lyra amanhã (Quarta-feira, ${data} às 06h30)!

Te mandei por e-mail os detalhes do encontro e o link de acesso da sala do Zoom.

Conseguiu abrir o e-mail certinho, ou quer que eu te mande o link de acesso por aqui no WhatsApp também?

_Helder Gouvea_
_Equipe de Anfitriões — BNI SP Lyra_`;

  return index % 2 === 0 ? opcao1 : opcao2;
}

// ── 1b. Online Lembrete (manhã da reunião) ────────────────────────────────────
function wa_onlineLembrete({ nome }) {
  return `Bom dia, ${nome}! 🌅

Acesse o link da reunião e aguarde alguns instantes — a sala será liberada em breve:

👉 ${ZOOM_LINK}

${WA_ASSINATURA}`;
}

// ── 2. Online Pós Agradecimento (Alternado entre Opção 1 e Opção 2) ──────────────
function wa_onlineAgradecimento({ nome, index = 0 }) {
  const opcao1 = `Olá ${nome}, tudo bem? 🤜🏼🤛🏼

Passando para agradecer pela sua presença e participação na reunião de hoje do BNI SP Lyra! Foi excelente ter você conosco.

Acabei de enviar para o seu e-mail a lista completa de contatos de todos os membros e o link da pesquisa de avaliação.

Você recebeu o e-mail certinho, ou prefere que eu te envie a lista de conexões direta por aqui também?

_Helder Gouvea_
_Equipe de Anfitriões — BNI SP Lyra_`;

  const opcao2 = `Olá ${nome}, tudo bem? 🤝

Muito obrigado pela sua presença na reunião do BNI SP Lyra hoje!

Acabei de te enviar por e-mail a lista com os telefones e contatos de todos os nossos membros.

Você prefere que eu te mande o link das conexões por aqui no WhatsApp também?

_Helder Gouvea_
_Equipe de Anfitriões — BNI SP Lyra_`;

  return index % 2 === 0 ? opcao1 : opcao2;
}

// ── 3. Online Pós Conexões ────────────────────────────────────────────────────
function wa_onlineConexoes({ nome, linkMembros }) {
  linkMembros = linkMembros || LINK_CONEXOES_PADRAO;
  return `${nome}, como prometido, segue o link do mapa de referência com os telefones de contato de todos os membros 🤜🏼🤛🏼

👉 ${linkMembros}

*Dica importante* 👇🏼
Se você identificou alguém na sua rede que se encaixa no perfil que um membro pediu, você tem uma porta de entrada poderosa, pois já entra em contato com o membro com algo concreto para oferecer. Isso aumenta muito as chances desse membro abrir as portas e te responder para iniciarem uma conexão.

${WA_ASSINATURA}`;
}

// ── 4. Presencial Pré — Não Pago (Anti-Bloqueio) ─────────────────────────────
function wa_presencialPreNaoPago({ nome, data }) {
  return `Olá ${nome}, tudo bem? 🤜🏼🤛🏼

Tudo pronto para a nossa reunião presencial de empresários do BNI SP Lyra amanhã (Quarta-feira, ${data} às 06h30 no Buffet Actuel)!

Acabei de enviar por e-mail o flyer oficial com os detalhes da reunião e o link para credenciamento antecipado.

Conseguiu receber o e-mail certinho, ou prefere que eu te mande o link de pagamento e as instruções por aqui no WhatsApp?

_Helder Gouvea_
_Equipe de Anfitriões — BNI SP Lyra_`;
}

// ── 5. Presencial Pré — Pago (Anti-Bloqueio) ──────────────────────────────────
function wa_presencialPrePago({ nome, data }) {
  return `Olá ${nome}, tudo bem? 🤜🏼🤛🏼

Tudo certo para a nossa reunião presencial do BNI SP Lyra amanhã (Quarta-feira, ${data} às 06h30 no Buffet Actuel)!

Acabei de enviar por e-mail a sua confirmação com o endereço completo, horários e o flyer do evento.

Conseguiu abrir o e-mail certinho, ou prefere que eu te envie a localização por aqui no WhatsApp também?

_Helder Gouvea_
_Equipe de Anfitriões — BNI SP Lyra_`;
}

// ── 6. Presencial Pós Agradecimento (Alternado entre Opção 1 e Opção 2) ────────
function wa_presencialAgradecimento({ nome, index = 0 }) {
  const opcao1 = `Olá ${nome}, tudo bem? 🤜🏼🤛🏼

Passando para agradecer pelo seu tempo na reunião do BNI SP Lyra hoje! Foi um prazer enorme ter você conosco 🤝

Conseguiu receber o link da nossa rápida pesquisa de avaliação (NPS) no seu e-mail, ou quer que eu te envie direto por aqui no WhatsApp?

_Helder Gouvea_
_Equipe de Anfitriões — BNI SP Lyra_`;

  const opcao2 = `Oi ${nome}, como vai? 🤝

Muito obrigado pela sua presença e participação na reunião do BNI SP Lyra hoje! Espero que tenha feito ótimas conexões.

Te enviei por e-mail o link da pesquisa de satisfação sobre a reunião. Você prefere que eu te mande o link por aqui no WhatsApp também?

_Helder Gouvea_
_Equipe de Anfitriões — BNI SP Lyra_`;

  return index % 2 === 0 ? opcao1 : opcao2;
}

// ─── Router WhatsApp ──────────────────────────────────────────────────────────
function getWhatsappTemplate({ tipo, etapa, subTipo, nome, data, linkPagamento, linkMembros, horarioRecepcao, horarioInicio, horarioTermino, infoExtra, index }) {
  if (tipo === 'online') {
    if (etapa === 'pre')           return wa_onlinePre({ nome, data, index });
    if (etapa === 'lembrete')      return wa_onlineLembrete({ nome });
    if (etapa === 'agradecimento') return wa_onlineAgradecimento({ nome, index });
    if (etapa === 'conexoes')      return wa_onlineConexoes({ nome, linkMembros });
  }
  if (tipo === 'presencial') {
    if (etapa === 'pre') {
      return subTipo === 'pago'
        ? wa_presencialPrePago({ nome, data, horarioRecepcao, horarioInicio, horarioTermino, infoExtra })
        : wa_presencialPreNaoPago({ nome, data, linkPagamento, horarioRecepcao, horarioInicio, horarioTermino, infoExtra });
    }
    if (etapa === 'agradecimento') return wa_presencialAgradecimento({ nome, index });
  }
  throw new Error(`Template WA não encontrado: tipo=${tipo}, etapa=${etapa}`);
}

module.exports = { getTemplate, getWhatsappTemplate };
