// Aviso aos próximos palestrantes do BNI SP Lyra (Trello #3225).
// Uso:
//   node avisos-palestrantes/avisar_palestrantes.js                       -> PREVIEW (padrão, nada é enviado)
//   node avisos-palestrantes/avisar_palestrantes.js --ate=25/11/2026      -> limita a janela de datas
//   node avisos-palestrantes/avisar_palestrantes.js --send [--delay=30]   -> envio real (instância do .env)
require('dotenv').config();
const fs   = require('fs');
const path = require('path');
const { sendWhatsapp, sendWhatsappDocument } = require('../src/whatsapp');

const BIO_FILE = 'G:/Meu Drive/BNI/1- Biografia do Membro.docx';
const arg = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;

const escala   = require('./escala_palestrantes.json');
const semaforo = require('./semaforo_2026-10-19.json');

const parseData = s => { const [d, m, y] = s.split('/').map(Number); return new Date(y, m - 1, d); };
const fmt       = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
const norm      = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const chave     = n => norm(n).split(/\s+/).slice(0, 2).join(' ');

// Como o grupo chama cada um (padrão: primeiro nome)
const APELIDOS = { 'Elizabeth': 'Beth', 'Marianne': 'Mari' };

const DE   = parseData(arg('de', '28/10/2026'));
const ATE  = parseData(arg('ate', '25/11/2026'));
const HOJE = new Date(2026, 9, 20);

// Semáforo BNI: verde >= 70, amarelo 50-65, vermelho < 50
function cor(p) { return p >= 70 ? 'verde' : p >= 50 ? 'amarelo' : 'vermelho'; }
const EMOJI = { verde: '🟢', amarelo: '🟡', vermelho: '🔴' };
const FRASE = {
  vermelho: 'É importante que, até o dia da sua apresentação, você esteja *pelo menos no amarelo*, ok?',
  amarelo:  'Lembrando que é importante manter no *amarelo ou verde*.',
  verde:    'Lembrando que é importante manter no *verde ou pelo menos amarelo*.',
};

function mensagem({ primeiro, dataStr, formato, c, prazo }) {
  return `Olá, ${primeiro}! Tudo bem? 👋

Sua apresentação principal de 7 minutos ficou agendada para *quarta-feira, ${dataStr}*, e a reunião será *${formato}*.

Lembrando que hoje você está no *${c}* ${EMOJI[c]} do semáforo.
${FRASE[c]}

Já vou deixar o texto da biografia para a sua apresentação: te mando em seguida o arquivo para preencher. Pode me devolver por aqui que já deixo programado.

E a sua apresentação de slides, não deixe para a última hora: já comece a planejar o seu tema. O prazo final para enviar é sempre na *quinta-feira anterior* à palestra (*${prazo}*), mas quanto antes você tiver isso pronto, melhor, ok?

Assim você tem tempo de planejar e treinar para apresentar tudo dentro do tempo. 🚀`;
}

const CAPTION_BIO = 'Biografia do Membro: preencha e me devolva por aqui 😉';

function montarLista() {
  const lista = [];
  for (const r of escala) {
    const d = parseData(r.data);
    if (d < DE || d > ATE) continue;
    for (const nome of r.palestrantes) {
      if (!nome || /recesso|dia do convidado|especial/i.test(nome)) continue;
      const m = semaforo.find(s => chave(s.nome) === chave(nome));
      if (!m) { console.warn(`⚠️  Sem dados de semáforo/telefone para "${nome}" (${r.data})`); continue; }
      const prazoD = new Date(d); prazoD.setDate(d.getDate() - 6);
      const primeiro0 = nome.split(' ')[0];
      lista.push({
        nome, primeiro: APELIDOS[primeiro0] || primeiro0, fone: m.fone, pontos: m.pontos,
        c: cor(m.pontos), dataStr: fmt(d), formato: r.formato.toLowerCase(),
        prazo: fmt(prazoD), prazoPassou: prazoD < HOJE,
      });
    }
  }
  return lista;
}

async function run() {
  const teste0 = arg('teste', '');
  const live  = process.argv.includes('--send') || !!teste0;
  const delay = Number(arg('delay', 30)) * 1000;
  let lista = montarLista();
  // --teste=11999999999: manda só a 1ª mensagem (+ anexo) para esse número, no lugar do palestrante
  const teste = arg('teste', '');
  if (teste) lista = [{ ...lista[0], nome: `TESTE (${lista[0].nome})`, fone: teste }];
  console.log(`${live ? 'ENVIO REAL' : 'PREVIEW'} — ${lista.length} palestrantes (${fmt(DE)} a ${fmt(ATE)})\n`);
  let i = 0;
  for (const p of lista) {
    const msg = mensagem(p);
    if (!live && !teste) {
      console.log('────────────────────────────────────────');
      console.log(`Para: ${p.nome} | ${p.fone} | ${p.pontos} pts (${p.c}) | ${p.dataStr} ${p.formato}${p.prazoPassou ? ' | ⚠️ PRAZO DOS SLIDES JÁ PASSOU' : ''}`);
      console.log(msg);
      console.log(`[+ anexo: ${path.basename(BIO_FILE)} — legenda: "${CAPTION_BIO}"]\n`);
      continue;
    }
    if (!fs.existsSync(BIO_FILE)) throw new Error(`Arquivo da biografia não encontrado: ${BIO_FILE}`);
    try {
      await sendWhatsapp({ number: p.fone.startsWith('55') ? p.fone : `55${p.fone}`, text: msg });
      await new Promise(r => setTimeout(r, 4000));
      await sendWhatsappDocument({ number: p.fone.startsWith('55') ? p.fone : `55${p.fone}`, filePath: BIO_FILE, caption: CAPTION_BIO });
      console.log(`✅ ${p.nome}`);
    } catch (e) { console.error(`❌ ${p.nome}: ${e.message}`); }
    if (++i < lista.length) await new Promise(r => setTimeout(r, delay));
  }
}
run().catch(e => { console.error(e); process.exit(1); });
