// Remove acentos/diacríticos de e-mails (ex: "ã" -> "a")
function normalizeEmail(email) {
  if (!email) return email;
  const COMBINING_MARKS = new RegExp('[\\u0300-\\u036f]', 'g');
  return email.normalize('NFD').replace(COMBINING_MARKS, '');
}

// Limpa espaços, parênteses, traços etc. e corrige números BR incompletos
// (faltando DDI 55 e/ou o 9º dígito do celular)
function normalizePhone(fone) {
  if (!fone) return fone;
  let cleaned = String(fone).replace(/\D/g, '');

  // 10 dígitos = DDD (2) + número sem o 9º dígito (8) e sem DDI 55
  if (cleaned.length === 10) {
    const ddd    = cleaned.slice(0, 2);
    const numero = cleaned.slice(2);
    cleaned = `55${ddd}9${numero}`;
  } else if (cleaned.length === 11 && !cleaned.startsWith('55')) {
    cleaned = `55${cleaned}`;
  }

  return cleaned;
}

module.exports = { normalizeEmail, normalizePhone };
