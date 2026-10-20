const https = require('https');
const fs    = require('fs');
const path  = require('path');

const API_URL  = process.env.EVOLUTION_URL;
const INSTANCE = process.env.EVOLUTION_INSTANCE;
const API_KEY  = process.env.EVOLUTION_API_KEY;

// Helper genérico para POST na Evolution API
function evolutionPost(endpoint, payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const url  = new URL(`${API_URL}${endpoint}`);

    const req = https.request(
      {
        hostname:           url.hostname,
        port:               url.port || undefined,
        path:               url.pathname,
        method:             'POST',
        rejectUnauthorized: false,
        headers: {
          apikey:           API_KEY,
          'Content-Type':   'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      res => {
        let data = '';
        res.on('data', chunk => (data += chunk));
        res.on('end', () => {
          try {
            const result = JSON.parse(data);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(result);
            } else {
              const msgs  = result?.response?.message;
              const semWa = Array.isArray(msgs) && msgs.some(m => m.exists === false);
              if (semWa) reject(new Error('número não tem WhatsApp'));
              else       reject(new Error(`HTTP ${res.statusCode}: ${JSON.stringify(result)}`));
            }
          } catch (e) { reject(e); }
        });
      }
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// Envia mensagem de texto via Evolution API
function sendWhatsapp({ number, text }) {
  const cleaned = String(number).replace(/\D/g, '');
  if (!cleaned) return Promise.reject(new Error('Telefone inválido'));
  return evolutionPost(`/message/sendText/${INSTANCE}`, { number: cleaned, text });
}

// Envia imagem via Evolution API (base64)
// filePath: caminho local para o arquivo de imagem
function sendWhatsappImage({ number, filePath, caption }) {
  const cleaned = String(number).replace(/\D/g, '');
  if (!cleaned) return Promise.reject(new Error('Telefone inválido'));

  const ext      = path.extname(filePath).toLowerCase().replace('.', '');
  const mimetype = ext === 'png' ? 'image/png' : 'image/jpeg';
  const media    = fs.readFileSync(filePath).toString('base64');
  const fileName = path.basename(filePath);

  return evolutionPost(`/message/sendMedia/${INSTANCE}`, {
    number:    cleaned,
    mediatype: 'image',
    mimetype,
    caption:   caption ?? '',
    media,
    fileName,
  });
}

// Envia documento (ex.: .docx/.pdf) via Evolution API (base64)
function sendWhatsappDocument({ number, filePath, caption, mimetype }) {
  const cleaned = String(number).replace(/\D/g, '');
  if (!cleaned) return Promise.reject(new Error('Telefone inválido'));

  const fileName = path.basename(filePath);
  const ext      = path.extname(filePath).toLowerCase();
  const mimes = {
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.pdf':  'application/pdf',
  };

  return evolutionPost(`/message/sendMedia/${INSTANCE}`, {
    number:    cleaned,
    mediatype: 'document',
    mimetype:  mimetype || mimes[ext] || 'application/octet-stream',
    caption:   caption ?? '',
    media:     fs.readFileSync(filePath).toString('base64'),
    fileName,
  });
}

module.exports = { sendWhatsapp, sendWhatsappImage, sendWhatsappDocument };
