require('dotenv').config();
const readline = require('readline');
const { getTabData, updateCell } = require('../src/sheets');
const { sendWhatsapp } = require('../src/whatsapp');
const { normalizePhone } = require('../src/normalize');

const SPREADSHEET_ID = '1i2q-8oVakbqP09klxBNT3DtNywR-tP-FwkvSAHVRpvA';
const ABA_NAME = 'Página1';

// ─── Parse CLI Args ──────────────────────────────────────────────────────────
const args = {};
for (const arg of process.argv.slice(2)) {
  if (!arg.startsWith('--')) continue;
  const eqIdx = arg.indexOf('=');
  if (eqIdx === -1) args[arg.slice(2)] = true;
  else              args[arg.slice(2, eqIdx)] = arg.slice(eqIdx + 1);
}

const preview     = !!(args['preview'] ?? args['dry-run']);
const delaySec    = args['delay'] ? parseInt(args['delay']) : 30;
const grupoFiltro = args['grupo'] ?? 'todos'; // sem_resposta | nao_abordados | todos
const helderDatas = args['helder-datas'] ? args['helder-datas'].split(',').map(d => d.trim()) : null;
const apenasNomes = args['apenas']
  ? args['apenas'].split(',').map(n => n.trim().toLowerCase()).filter(Boolean)
  : null;

const sleep = ms => new Promise(r => setTimeout(r, ms));

function confirmar(pergunta) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question(pergunta, ans => { rl.close(); resolve(ans.trim().toLowerCase()); });
  });
}

function getPrimeiroNome(nomeCompleto) {
  if (!nomeCompleto) return 'Convidado';
  const primeiro = nomeCompleto.trim().split(/\s+/)[0];
  return primeiro.charAt(0).toUpperCase() + primeiro.slice(1).toLowerCase();
}

// ─── 10 Variações de Mensagem Anti-Bloqueio ──────────────────────────────────
const VARIACOES = [
  nome => `Olá ${nome}, boa tarde! Estava preparando aqui os últimos detalhes da nossa próxima reunião presencial de negócios na quarta, dia 19, e lembrei de você. Você tem interesse em participar para conhecer outros empresários e se conectar para expandir seus negócios?`,
  nome => `Oi ${nome}, boa tarde! Tudo bem? Estava organizando a lista de convidados para a nossa reunião presencial desta quarta-feira, dia 19, e me veio o seu contato em mente. Você teria interesse em participar para se conectar com empresários e gerar novas parcerias?`,
  nome => `Fala ${nome}, boa tarde! Passando por aqui porque estamos ajustando as pautas do nosso próximo encontro presencial nesta quarta, dia 19, e quis te fazer esse convite. Tem interesse em ir como nosso convidado para fazer networking e expandir seus negócios?`,
  nome => `Tudo bem, ${nome}? Boa tarde! Estava alinhando os preparativos para a reunião presencial do nosso grupo de empresários na quarta-feira (dia 19) e lembrei da nossa oportunidade de conexão. Consegue participar para apresentar sua empresa a outros empreendedores?`,
  nome => `Olá ${nome}, boa tarde por aí! Estava fechando os detalhes da nossa reunião presencial que acontece nesta quarta, dia 19, e lembrei de te convidar. Você tem disponibilidade para participar e conhecer empresários da região para expandir seus contatos?`,
  nome => `Oi ${nome}, boa tarde! Como estão as coisas? Estava revisando os convites para a reunião presencial de negócios nesta quarta-feira, dia 19, e pensei no seu perfil. Teria interesse em participar para realizar conexões estratégicas e buscar novos clientes?`,
  nome => `Olá ${nome}, boa tarde! Estava ajustando os últimos detalhes do nosso encontro presencial de empresários para esta quarta, 19/08, e lembrei do seu trabalho. Quer participar conosco para se conectar com outros líderes e acelerar seus negócios?`,
  nome => `Fala ${nome}, boa tarde, tudo certo? Estava finalizando os preparativos da nossa reunião presencial nesta quarta-feira, dia 19, e decidi te chamar. Tem interesse em participar como convidado para fazer networking com diversos empresários?`,
  nome => `Oi ${nome}, boa tarde! Estava organizando as presenças da nossa próxima reunião presencial de negócios que será nesta quarta, dia 19, e lembrei de você. Teria interesse em ir para conhecer outros empreendedores e gerar novas oportunidades?`,
  nome => `Olá ${nome}, boa tarde! Tudo ótimo por aí? Estava preparando a pauta do nosso próximo encontro presencial de empresários nesta quarta (dia 19) e quis te dar essa oportunidade. Quer participar para conectar seu negócio a outros empresários?`
];

async function main() {
  console.log(`\n📥 Carregando planilha de leads (${ABA_NAME})...`);
  const rows = await getTabData(ABA_NAME, SPREADSHEET_ID);

  if (!rows || rows.length === 0) {
    console.log('❌ Nenhum dado retornado da planilha.');
    return;
  }

  console.log(`📊 Total de registros na aba: ${rows.length}`);

  // Categorização e filtragem inteligente dos leads
  const leadsValidos = rows.filter(r => {
    const phone = normalizePhone(r['Whatsapp'] || r['Telefone']);
    if (!phone) return false;
    const obs = (r['Observações'] || '').toLowerCase();
    
    // Ignora leads que já recusaram, número inválido, já são membros ou que JÁ RECEBERAM O CONVITE PRESENCIAL HOJE
    if (obs.includes('inválido') || 
        obs.includes('sem whatsapp') || 
        obs.includes('recusou') || 
        obs.includes('não quer') ||
        obs.includes('já é membro') ||
        obs.includes('convite presencial 19/08')) {
      return false;
    }
    return true;
  });

  let selecionados = [];

  if (helderDatas) {
    // Filtragem específica por Helder e datas especificadas (ex: 06/08, 08/08)
    selecionados = leadsValidos.filter(r => {
      const obs = (r['Observações'] || '').toLowerCase();
      if (!obs.includes('helder')) return false;
      if (obs.includes('confirmou presença') || obs.includes('confirmado')) return false;
      return helderDatas.some(d => obs.includes(d.toLowerCase()) || obs.includes(d.replace(/^0/, '').toLowerCase()));
    });
    // Ordenar do mais recente para o mais antigo (maior _rowNumber primeiro)
    selecionados.sort((a, b) => b._rowNumber - a._rowNumber);
  } else {
    selecionados = leadsValidos.filter(r => {
      const obs = (r['Observações'] || '').trim().toLowerCase();
      if (obs.includes('confirmou presença') || obs.includes('confirmado')) return false;

      if (grupoFiltro === 'sem_resposta') {
        return obs.length > 0;
      } else if (grupoFiltro === 'nao_abordados') {
        return obs.length === 0;
      }
      return true;
    });
  }

  if (apenasNomes) {
    selecionados = selecionados.filter(r => {
      const nome = (r['Nome'] || '').toLowerCase();
      return apenasNomes.some(n => nome.includes(n));
    });
  }

  console.log(`🎯 Leads selecionados (${grupoFiltro}): ${selecionados.length}`);

  if (selecionados.length === 0) {
    console.log('⚠️ Nenhum lead atendeu aos critérios de filtro.');
    return;
  }

  if (preview) {
    console.log('\n┌─────────────────────────────────────────────────────┐');
    console.log('│  MODO PREVIEW — NENHUMA MENSAGEM SERÁ ENVIADA       │');
    console.log('└─────────────────────────────────────────────────────┘\n');

    selecionados.forEach((lead, i) => {
      const nome = lead['Nome'] || '(Sem Nome)';
      const primeiroNome = getPrimeiroNome(nome);
      const phone = normalizePhone(lead['Whatsapp'] || lead['Telefone']);
      const obsAtual = (lead['Observações'] || '').trim();
      const novafol = `Helder - Convite presencial 19/08 (enviado 15/08)`;
      const obsNova = obsAtual ? `${obsAtual} | ${novafol}` : novafol;
      const msg = VARIACOES[i % VARIACOES.length](primeiroNome);

      console.log(`[${i + 1}/${selecionados.length}] Linha ${lead._rowNumber} — ${nome} (+${phone})`);
      console.log(`   💬 Mensagem (Var ${i % VARIACOES.length + 1}):`);
      console.log(`      "${msg}"`);
      console.log(`   📝 Observações atualizada:`);
      console.log(`      "${obsNova}"\n`);
    });

    console.log('═'.repeat(60));
    console.log('⚠️ PREVIEW CONCLUÍDO — nada foi enviado.');
    console.log('Para enviar de verdade, execute sem a flag --preview.');
    console.log('═'.repeat(60) + '\n');
    return;
  }

  // Confirmar antes de enviar
  if (!args['auto-confirm']) {
    console.log(`\n⚠️ ATENÇÃO: ${selecionados.length} envio(s) via WhatsApp serão realizados de verdade.`);
    const resp = await confirmar('Digite "sim" para confirmar os envios e atualização da planilha: ');
    if (resp !== 'sim') {
      console.log('\n❌ Operação cancelada pelo usuário.\n');
      return;
    }
  }

  let okCount = 0;
  let failCount = 0;

  for (let i = 0; i < selecionados.length; i++) {
    const lead = selecionados[i];
    const nome = lead['Nome'] || '(Sem Nome)';
    const primeiroNome = getPrimeiroNome(nome);
    const phone = normalizePhone(lead['Whatsapp'] || lead['Telefone']);
    const msg = VARIACOES[i % VARIACOES.length](primeiroNome);

    const obsAtual = (lead['Observações'] || '').trim();
    const novafol = `Helder - Convite presencial 19/08 (enviado 15/08)`;
    const obsNova = obsAtual ? `${obsAtual} | ${novafol}` : novafol;

    console.log(`\n[${i + 1}/${selecionados.length}] Enviando para ${nome} (+${phone})...`);

    try {
      const res = await sendWhatsapp({ number: phone, text: msg });
      const msgId = res?.key?.id ?? res?.id ?? 'OK';
      console.log(`   💬 ✅ Mensagem entregue (ID: ${msgId})`);

      // Atualiza célula na coluna K (Observações)
      const cellRange = `K${lead._rowNumber}`;
      await updateCell(ABA_NAME, cellRange, obsNova, SPREADSHEET_ID);
      console.log(`   📝 ✅ Planilha atualizada (Linha ${lead._rowNumber}, Coluna K)`);

      okCount++;
    } catch (err) {
      console.log(`   ❌ Falha ao enviar para ${nome}: ${err.message}`);
      failCount++;
    }

    if (i < selecionados.length - 1) {
      console.log(`⏳ Aguardando ${delaySec}s (delay anti-bloqueio)...`);
      await sleep(delaySec * 1000);
    }
  }

  console.log('\n' + '═'.repeat(50));
  console.log(`📊 RESUMO DO DISPARO:`);
  console.log(`   ✅ Sucessos : ${okCount}`);
  console.log(`   ❌ Falhas   : ${failCount}`);
  console.log('═'.repeat(50) + '\n');
}

main().catch(err => {
  console.error('\n❌ Erro fatal:', err);
  process.exit(1);
});
