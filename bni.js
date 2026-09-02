require('dotenv').config();
const { listTabs, getTabData }             = require('./src/sheets');
const { sendEmail }                        = require('./src/sender');
const { sendWhatsapp, sendWhatsappImage }   = require('./src/whatsapp');
const { getTemplate, getWhatsappTemplate } = require('./src/templates');
const { normalizeEmail, normalizePhone }   = require('./src/normalize');

// ─── Parse argumentos CLI ─────────────────────────────────────────────────────
const args = {};
for (const arg of process.argv.slice(2)) {
  if (!arg.startsWith('--')) continue;
  const eqIdx = arg.indexOf('=');
  if (eqIdx === -1) args[arg.slice(2)] = true;
  else              args[arg.slice(2, eqIdx)] = arg.slice(eqIdx + 1);
}

const readline = require('readline');

const FROM = process.env.EMAIL_FROM || 'Time de Anfitriões <onboarding@resend.dev>';
const CC   = process.env.EMAIL_CC ? process.env.EMAIL_CC.split(',').map(e => e.trim()) : [];
const sleep = ms => new Promise(r => setTimeout(r, ms));

function confirmar(pergunta) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question(pergunta, ans => { rl.close(); resolve(ans.trim().toLowerCase()); });
  });
}

// ─── Help ─────────────────────────────────────────────────────────────────────
function showHelp() {
  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║              BNI SP Lyra — Automação de E-mails                 ║
╚══════════════════════════════════════════════════════════════════╝

USO:
  node bni.js --aba="226 - 25-03" --etapa=pre
  node bni.js --aba="226 - 25-03" --etapa=agradecimento
  node bni.js --aba="226 - 25-03" --etapa=conexoes  --link-membros=https://...
  node bni.js --aba="226 - 25-03" --etapa=pre       --link-pagamento=https://...

  node bni.js --listar-abas   →  mostra todas as abas disponíveis

PARÂMETROS OBRIGATÓRIOS:
  --aba          Nome da aba na planilha  (ex: "226 - 25-03")
  --etapa        pre | agradecimento | conexoes

PARÂMETROS CONDICIONAIS:
  --link-membros     Obrigatório para: online + conexoes
                     (link único por reunião com telefones dos membros)
  --link-pagamento   Obrigatório para: presencial + pre (não pagos)
                     (link de pagamento R$90 da reunião)

FLAGS OPCIONAIS:
  --preview          Mostra lista de destinatários e prévia das mensagens
                     SEM enviar nada. Use sempre antes de confirmar o envio.
  --canal=email      Envia apenas e-mails
  --canal=whatsapp   Envia apenas WhatsApp
  --canal=ambos      Envia os dois (padrão)

LÓGICA AUTOMÁTICA:
  • Tipo (online/presencial) → detectado pela coluna "Tipo" da planilha
  • Presencial + pre         → divide por coluna "Pago" (sim/não)
  • Presencial + conexoes    → NÃO enviado (convidado recebe lista impressa
                               fisicamente na reunião — sem envio digital)
  • agradecimento/conexoes   → filtra apenas coluna "Presença" = sim

FLUXO POR TIPO DE REUNIÃO:
  Online:      pre → agradecimento → conexoes
  Presencial:  pre → agradecimento  (conexoes não se aplica)
`);
}

// ─── Preview ──────────────────────────────────────────────────────────────────
function htmlParaTexto(html) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<hr[^>]*>/gi, '─'.repeat(40))
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function mostrarPreview({ tipo, etapa, subTipo, nome, data, linkPagamento, linkMembros,
                          horarioRecepcao, horarioInicio, horarioTermino, infoExtra,
                          enviarEmail, enviarWa }) {
  const vars = { tipo, etapa, subTipo, nome, data, linkPagamento, linkMembros,
                 horarioRecepcao, horarioInicio, horarioTermino, infoExtra };
  const label = subTipo ? ` [${subTipo.toUpperCase()}]` : '';
  console.log(`\n${'═'.repeat(55)}`);
  console.log(`  PRÉVIA DO TEMPLATE${label}`);
  console.log(`${'═'.repeat(55)}`);
  if (enviarEmail) {
    try {
      const { subject, html } = getTemplate(vars);
      console.log(`\n✉️  ASSUNTO: ${subject}\n`);
      console.log(htmlParaTexto(html));
    } catch (e) { console.log(`  (sem template de e-mail: ${e.message})`); }
  }
  if (enviarWa) {
    try {
      const text = getWhatsappTemplate(vars);
      console.log(`\n${'─'.repeat(55)}`);
      console.log('💬 WHATSAPP:\n');
      console.log(text);
    } catch (e) { console.log(`  (sem template WA: ${e.message})`); }
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  if (args.ajuda || args.help) { showHelp(); return; }

  // ── Modo: listar abas ──────────────────────────────────────────────────────
  if (args['listar-abas']) {
    console.log('\n📋 Abas disponíveis na planilha:\n');
    const tabs = await listTabs();
    const reunioes = tabs.filter(t => /^\d+\s*-\s*\d/.test(t.name));
    reunioes.forEach(t => console.log(`   • ${t.name}`));
    if (reunioes.length < tabs.length) {
      console.log('\n   (outras abas: ' +
        tabs.filter(t => !/^\d+\s*-\s*\d/.test(t.name)).map(t => t.name).join(', ') + ')');
    }
    return;
  }

  // ── Validações básicas ─────────────────────────────────────────────────────
  const preview         = !!(args['preview'] ?? args['dry-run']);
  const { aba, etapa } = args;
  const linkMembros     = args['link-membros'];
  const linkPagamento   = args['link-pagamento'];
  const horarioRecepcao = args['horario-recepcao'] ?? null;
  const horarioInicio   = args['horario-inicio']   ?? null;
  const horarioTermino  = args['horario-termino']  ?? null;
  const infoExtra       = args['info-extra']       ?? null;
  const flyerPath       = args['flyer']            ?? null;
  // --apenas="Nome1,Nome2" → filtra destinatários por nome (parcial, case-insensitive)
  const apenasNomes = args['apenas']
    ? args['apenas'].split(',').map(n => n.trim().toLowerCase()).filter(Boolean)
    : null;
  // --canal=email | whatsapp | ambos   (padrão: ambos; lembrete força whatsapp)
  const canal = etapa === 'lembrete' ? 'whatsapp' : (args['canal'] ?? 'ambos').toLowerCase();
  const enviarEmail = canal === 'ambos' || canal === 'email';
  const enviarWa    = canal === 'ambos' || canal === 'whatsapp';

  if (!aba) {
    console.error('\n❌ Informe a aba: --aba="226 - 25-03"');
    console.error('   Use --listar-abas para ver as opções.\n');
    process.exit(1);
  }
  if (!etapa || !['pre', 'lembrete', 'agradecimento', 'conexoes'].includes(etapa)) {
    console.error('\n❌ Informe --etapa=pre | lembrete | agradecimento | conexoes\n');
    process.exit(1);
  }

  // ── Leitura da planilha ────────────────────────────────────────────────────
  console.log(`\n📥 Lendo aba "${aba}"...`);
  const rows = (await getTabData(aba)).map(r => ({
    ...r,
    Email: normalizeEmail(r['Email']),
    Fone:  normalizePhone(r['Fone']),
  }));

  if (rows.length === 0) {
    console.log('⚠️  Nenhum dado encontrado nesta aba.');
    return;
  }

  // Detecta tipo pela coluna Tipo (pega primeiro valor não vazio)
  const tipo = rows.find(r => r['Tipo'])?.['Tipo']?.toLowerCase() ?? 'online';

  // Extrai data da aba: "226 - 25-03" → "25/03/2026"
  const m    = aba.match(/(\d{2})[-\/](\d{2})/);
  const data = m ? `${m[1]}/${m[2]}/${new Date().getFullYear()}` : aba;

  console.log(`   Tipo: ${tipo} | Etapa: ${etapa} | Data: ${data}`);

  // ── Validações por tipo/etapa ──────────────────────────────────────────────
  // Lembrete: apenas WhatsApp, todos os convidados
  const apenasWhatsapp = etapa === 'lembrete';

  if (etapa === 'conexoes' && tipo === 'presencial') {
    console.log('\nℹ️  Reunião presencial não envia e-mail de conexões (lista impressa).');
    return;
  }
  if (etapa === 'pre' && tipo === 'presencial' && !linkPagamento) {
    console.warn('\n⚠️  Sem --link-pagamento: não pagos serão pulados.\n');
  }

  // ── Filtra destinatários ───────────────────────────────────────────────────
  let destinatarios;
  if (etapa === 'pre' || etapa === 'lembrete') {
    destinatarios = rows.filter(r => r['Fone'] || r['Email']);
  } else {
    destinatarios = rows.filter(r => r['Presença']?.toLowerCase() === 'sim');
    if (destinatarios.length === 0) {
      console.log('\n⚠️  Nenhum presente encontrado.');
      console.log('   Verifique se a coluna "Presença" está preenchida na planilha.\n');
      return;
    }
  }

  if (apenasNomes) {
    const antes = destinatarios.length;
    destinatarios = destinatarios.filter(r => {
      const nome = (r['Nome'] || r['Nome completo'] || '').toLowerCase();
      return apenasNomes.some(n => nome.includes(n));
    });
    console.log(`\n🔍 Filtro --apenas aplicado: ${destinatarios.length} de ${antes} destinatário(s)\n`);
  } else {
    console.log(`\n👥 ${destinatarios.length} destinatário(s) encontrado(s)\n`);
  }

  // ── Modo Preview ───────────────────────────────────────────────────────────
  if (preview) {
    console.log('┌─────────────────────────────────────────────────────┐');
    console.log('│  MODO PREVIEW — nenhuma mensagem será enviada        │');
    console.log('└─────────────────────────────────────────────────────┘');

    // Lista de destinatários
    console.log('\n📋 DESTINATÁRIOS:\n');
    destinatarios.forEach((p, i) => {
      const nome  = p['Nome'] || p['Nome completo'] || '(sem nome)';
      const email = p['Email'] || '—';
      const fone  = p['Fone']  ? `+${p['Fone']}` : '—';
      let tag = '';
      if (tipo === 'presencial' && etapa === 'pre') {
        tag = p['Pago']?.toLowerCase() === 'sim' ? ' [pago]' : ' [não pago]';
      }
      const emailOk = enviarEmail ? (p['Email'] ? '✉️ ' : '✉️ ⏭️ ') : '';
      const waOk    = enviarWa    ? (p['Fone']  ? '💬 ' : '💬 ⏭️ ') : '';
      console.log(`  ${String(i+1).padStart(2)}. ${emailOk}${waOk}${nome}${tag}`);
      console.log(`      ✉️  ${email}   📱 ${fone}`);
    });

    // Prévia dos templates (um por subTipo distinto)
    const subTipos = (tipo === 'presencial' && etapa === 'pre')
      ? ['pago', 'naopago']
      : [null];

    for (const st of subTipos) {
      // Pula naopago se não há link de pagamento
      if (st === 'naopago' && !linkPagamento) continue;
      const nomeMock = destinatarios[0]?.['Nome'] || destinatarios[0]?.['Nome completo'] || 'Nome';
      mostrarPreview({
        tipo, etapa, subTipo: st, nome: nomeMock, data,
        linkPagamento, linkMembros,
        horarioRecepcao, horarioInicio, horarioTermino, infoExtra,
        enviarEmail, enviarWa,
      });
    }

    console.log(`\n${'═'.repeat(55)}`);
    console.log('  ⚠️  PREVIEW CONCLUÍDO — nada foi enviado.');
    console.log(`  Para enviar de verdade, remova o --preview do comando.`);
    console.log(`${'═'.repeat(55)}\n`);
    return;
  }

  // ── Confirmação obrigatória antes do envio ────────────────────────────────
  console.log('\n⚠️  ATENÇÃO: os envios abaixo serão realizados de verdade.');
  console.log(`   Aba: ${aba} | Etapa: ${etapa} | Destinatários: ${destinatarios.length}`);
  const autoConfirm = !!(args['yes'] || args['sim'] || args['y']);
  const resposta = autoConfirm ? 'sim' : await confirmar('\n   Digite "sim" para confirmar o envio: ');
  if (resposta !== 'sim') {
    console.log('\n❌ Envio cancelado.\n');
    return;
  }
  console.log('');

  // ── Envio ──────────────────────────────────────────────────────────────────
  const stats = { email: { ok: 0, fail: 0 }, wa: { ok: 0, fail: 0 }, skip: 0 };
  let indexWa = 0;

  for (const pessoa of destinatarios) {
    const nome  = pessoa['Nome'] || pessoa['Nome completo'] || '(sem nome)';
    const email = pessoa['Email'];
    const fone  = pessoa['Fone'];

    // Para presencial+pre: divide por Pago
    let subTipo = null;
    if (tipo === 'presencial' && etapa === 'pre') {
      subTipo = pessoa['Pago']?.toLowerCase() === 'sim' ? 'pago' : 'naopago';
      if (subTipo === 'naopago' && !linkPagamento) {
        console.log(`⏭️  ${nome} — não pago, sem --link-pagamento (pulado)`);
        stats.skip++;
        continue;
      }
    }

    const vars = { tipo, etapa, subTipo, nome, data, linkPagamento, linkMembros, horarioRecepcao, horarioInicio, horarioTermino, infoExtra, index: indexWa };
    const tag  = subTipo ? ` [${subTipo}]` : '';

    // ── E-mail ────────────────────────────────────────────────────────────────
    if (enviarEmail) {
      if (email) {
        try {
          const { subject, html } = getTemplate(vars);
          const attachments = flyerPath ? [{ filePath: flyerPath }] : undefined;
          await sendEmail({ from: FROM, to: email, cc: CC, subject, html, attachments });
          console.log(`  ✉️  ✅ ${nome} <${email}>${tag}${flyerPath ? ' 📎' : ''}`);
          stats.email.ok++;
        } catch (err) {
          console.log(`  ✉️  ❌ ${nome} <${email}> — ${err.message}`);
          stats.email.fail++;
        }
      } else {
        console.log(`  ✉️  ⏭️  ${nome} — sem e-mail`);
      }
    }

    // ── WhatsApp ──────────────────────────────────────────────────────────────
    if (enviarWa) {
      if (fone) {
        try {
          const text  = getWhatsappTemplate(vars);
          const res   = await sendWhatsapp({ number: fone, text });
          const msgId = res?.key?.id ?? res?.id ?? '—';
          if (flyerPath && (args['flyer-wa'] || args['flyer-whatsapp'])) {
            await sendWhatsappImage({ number: fone, filePath: flyerPath, caption: '' });
            console.log(`  💬 ✅ ${nome} +${fone}${tag} (id: ${msgId}) 🖼️`);
          } else {
            console.log(`  💬 ✅ ${nome} +${fone}${tag} (id: ${msgId})`);
          }
          stats.wa.ok++;
          indexWa++;
        } catch (err) {
          console.log(`  💬 ❌ ${nome} +${fone} — ${err.message}`);
          stats.wa.fail++;
        }
      } else {
        console.log(`  💬 ⏭️  ${nome} — sem telefone`);
      }
    }

    console.log(''); // linha em branco entre pessoas
    const delayMs = args['delay'] ? parseInt(args['delay']) * 1000 : 30000;
    await sleep(delayMs);
  }

  // ── Resumo ─────────────────────────────────────────────────────────────────
  console.log('─'.repeat(50));
  if (enviarEmail) console.log(`✉️  E-mail  : ${stats.email.ok} enviados${stats.email.fail ? `, ${stats.email.fail} falhas` : ''}`);
  if (enviarWa)    console.log(`💬 WhatsApp: ${stats.wa.ok} enviados${stats.wa.fail ? `, ${stats.wa.fail} falhas` : ''}${stats.skip ? `  |  ${stats.skip} pulados` : ''}`);
  if (tipo === 'presencial' && etapa === 'pre') {
    const pagos    = destinatarios.filter(r => r['Pago']?.toLowerCase() === 'sim').length;
    const naoPagos = destinatarios.length - pagos;
    console.log(`   └─ ${pagos} pagos · ${naoPagos} não pagos`);
  }

  const adminNum = args['notificar-admin'];
  if (adminNum) {
    const FORMS_AVALIACAO = 'https://docs.google.com/forms/d/e/1FAIpQLSchpi5jYno-NTlZfjzsMOXepnIJJzvWqlHZcw_dqh0OteQGIA/viewform';
    const msg = `📌 *Link da Pesquisa de Avaliação (NPS) — BNI SP Lyra:*\n\n👉 ${FORMS_AVALIACAO}`;
    console.log(`\n📱 Enviando link do NPS para o admin (+${adminNum})...`);
    try {
      await sendWhatsapp({ number: adminNum, text: msg });
      console.log(`✅ Link do NPS enviado com sucesso para +${adminNum}!`);
    } catch (e) {
      console.log(`❌ Falha ao enviar link para admin: ${e.message}`);
    }
  }
  console.log('');
}

main().catch(err => {
  console.error('\n❌ Erro fatal:', err.message);
  process.exit(1);
});
