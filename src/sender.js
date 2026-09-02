const https = require('https');
const fs    = require('fs');
const path  = require('path');

const API_KEY  = process.env.RESEND_API_KEY;
// EMAIL_PROVIDER=resend (padrão) ou smtp — ver .env.example
const PROVIDER = (process.env.EMAIL_PROVIDER || 'resend').toLowerCase();

// attachments: [{ filePath }]  →  lê o arquivo e converte para base64
function resolveAttachments(attachments) {
  if (!attachments?.length) return undefined;
  return attachments.map(a => ({
    filename: path.basename(a.filePath),
    content:  fs.readFileSync(a.filePath).toString('base64'),
  }));
}

function sendEmail(params) {
  return PROVIDER === 'smtp' ? sendEmailSmtp(params) : sendEmailResend(params);
}

// ─── SMTP genérico (Gmail, Outlook, servidor próprio etc. via nodemailer) ─────
let smtpTransport;
function getSmtpTransport() {
  if (smtpTransport) return smtpTransport;
  const nodemailer = require('nodemailer');
  smtpTransport = nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true', // true para porta 465, false para 587/25 (STARTTLS)
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return smtpTransport;
}

async function sendEmailSmtp({ from, to, cc, subject, html, attachments }) {
  const transport = getSmtpTransport();
  const mailAttachments = attachments?.length
    ? attachments.map(a => ({ filename: path.basename(a.filePath), path: a.filePath }))
    : undefined;
  return transport.sendMail({ from, to, cc, subject, html, attachments: mailAttachments });
}

// ─── Resend API (padrão) ───────────────────────────────────────────────────────
function sendEmailResend({ from, to, cc, subject, html, attachments }) {
  return new Promise((resolve, reject) => {
    const payload = { from, to: [to], cc, subject, html };
    const resolved = resolveAttachments(attachments);
    if (resolved) payload.attachments = resolved;
    const body = JSON.stringify(payload);

    const req = https.request(
      {
        hostname: 'api.resend.com',
        path:     '/emails',
        method:   'POST',
        headers: {
          Authorization:  `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      res => {
        let data = '';
        res.on('data', chunk => (data += chunk));
        res.on('end', () => {
          const result = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) resolve(result);
          else reject(new Error(`HTTP ${res.statusCode}: ${JSON.stringify(result)}`));
        });
      }
    );

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

module.exports = { sendEmail };
