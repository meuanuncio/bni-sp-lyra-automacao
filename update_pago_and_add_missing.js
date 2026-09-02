const { google } = require('googleapis');
const path = require('path');
require('dotenv').config();

async function main() {
  const auth = new google.auth.GoogleAuth({
    keyFile: path.join(__dirname, 'credentials.json/hopeful-flash-491313-j3-b15b44a3921a.json'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const api = google.sheets({ version: 'v4', auth });
  const spreadsheetId = process.env.SHEET_ID;

  // 1. Get current values in range A1:K20
  const res = await api.spreadsheets.values.get({
    spreadsheetId,
    range: "'247 - 19-08'!A1:K25",
  });

  const values = res.data.values || [];
  console.log('Current rows count:', values.length);

  // Header: ['Nome', 'Nome completo', 'Nome da Empresa', 'Especialidade', 'Convidado Por:', 'Fone', 'Email', 'Tipo-convidado', 'Tipo', 'Presença', 'Pago']
  // Column indices:
  // 0: Nome
  // 1: Nome completo
  // 2: Nome da Empresa
  // 3: Especialidade
  // 4: Convidado Por:
  // 5: Fone
  // 6: Email
  // 7: Tipo-convidado
  // 8: Tipo
  // 9: Presença
  // 10: Pago

  // Updates for existing participants:
  // Marcelo Martinelli (Row 11 -> index 10)
  // Thiago Pity (Row 13 -> index 12)
  // Suzana Queiroz (Row 15 -> index 14)
  // Rodrigo Santos da Silva (Row 17 -> index 16)

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const full = (row[1] || '').toLowerCase();
    const short = (row[0] || '').toLowerCase();

    if (full.includes('marcelo martinelli') || short.includes('marcelo')) {
      while (row.length < 11) row.push('');
      row[10] = 'sim';
      console.log(`Updated Pago=sim for Marcelo Martinelli at row ${i+1}`);
    } else if (full.includes('thiago') || short.includes('thiago')) {
      while (row.length < 11) row.push('');
      row[10] = 'sim';
      console.log(`Updated Pago=sim for Thiago Pity at row ${i+1}`);
    } else if (full.includes('suzana') || short.includes('suzana')) {
      while (row.length < 11) row.push('');
      row[10] = 'sim';
      console.log(`Updated Pago=sim for Suzana Queiroz at row ${i+1}`);
    } else if (full.includes('rodrigo santos') || (full.includes('rodrigo') && row[4].toLowerCase().includes('emerson'))) {
      while (row.length < 11) row.push('');
      row[10] = 'sim';
      console.log(`Updated Pago=sim for Rodrigo Santos da Silva at row ${i+1}`);
    }
  }

  // 2. Add missing people
  // Luiz Pacheco
  values.push([
    'Luiz',
    'Luiz Pacheco',
    'Luiz Pacheco Consultoria e Mentoria Empresarial',
    'Consultoria e Mentoria Empresarial',
    'Wellington Nascimento Gusmão',
    '',
    '',
    'Convidado',
    'presencial',
    '',
    'sim'
  ]);
  console.log('Added Luiz Pacheco');

  // Paula Souza
  values.push([
    'Paula',
    'Paula Souza',
    'Tananuvem Agência Digital',
    'Desenvolvimento de Sites',
    'Marco Aurélio de Lima Souza',
    '',
    '',
    'Convidado',
    'presencial',
    '',
    'sim'
  ]);
  console.log('Added Paula Souza');

  // 3. Clear and update sheet
  await api.spreadsheets.values.clear({
    spreadsheetId,
    range: "'247 - 19-08'!A1:Z100",
  });

  const updateRes = await api.spreadsheets.values.update({
    spreadsheetId,
    range: `'247 - 19-08'!A1:K${values.length}`,
    valueInputOption: 'RAW',
    requestBody: {
      values,
    },
  });

  console.log('Sheet updated successfully:', updateRes.data.updatedCells, 'cells updated');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
