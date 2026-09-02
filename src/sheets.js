const { google } = require('googleapis');
const path = require('path');
const fs   = require('fs');

const SHEET_ID = process.env.SHEET_ID;

// Localiza a chave da conta de serviço do Google:
// 1) caminho explícito passado pela chamada; 2) GOOGLE_CREDENTIALS_FILE no .env;
// 3) primeiro .json encontrado dentro de credentials.json/ (qualquer nome).
function findCredentialsFile() {
  const dir = path.join(__dirname, '../credentials.json');
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter(f => f.endsWith('.json'))
    : [];
  if (files.length === 0) {
    throw new Error(
      'Nenhuma chave de conta de serviço encontrada em credentials.json/. ' +
      'Veja credentials.json/README.md para saber como gerar a sua.'
    );
  }
  return path.join(dir, files[0]);
}

async function getAuth(customKeyFile) {
  const keyFile = customKeyFile
    || process.env.GOOGLE_CREDENTIALS_FILE
    || findCredentialsFile();
  const auth = new google.auth.GoogleAuth({
    keyFile,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return auth;
}

// Retorna todas as abas da planilha (nome + gid)
async function listTabs(customSpreadsheetId) {
  const auth  = await getAuth();
  const api   = google.sheets({ version: 'v4', auth });
  const spreadsheetId = customSpreadsheetId || SHEET_ID;
  const res   = await api.spreadsheets.get({
    spreadsheetId,
    fields: 'sheets.properties(sheetId,title)',
  });
  return res.data.sheets.map(s => ({
    name: s.properties.title,
    gid:  s.properties.sheetId,
  }));
}

// Lê os dados de uma aba pelo nome e retorna array de objetos
async function getTabData(sheetName, customSpreadsheetId) {
  const auth  = await getAuth();
  const api   = google.sheets({ version: 'v4', auth });
  const spreadsheetId = customSpreadsheetId || SHEET_ID;
  const range = `'${sheetName}'!A:K`;

  const res = await api.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  const values = res.data.values;
  if (!values || values.length < 2) return [];

  const [headers, ...rows] = values;
  const cleanHeaders = headers.map(h => h.trim());

  return rows
    .filter(row => row.some(cell => cell?.trim())) // ignora linhas vazias
    .map((row, index) => {
      const obj = Object.fromEntries(cleanHeaders.map((h, i) => [h, (row[i] ?? '').trim()]));
      obj['_rowNumber'] = index + 2; // linha real na planilha (cabeçalho = 1)
      return obj;
    });
}

// Atualiza uma célula específica na planilha
async function updateCell(sheetName, cellRange, value, customSpreadsheetId) {
  const auth  = await getAuth();
  const api   = google.sheets({ version: 'v4', auth });
  const spreadsheetId = customSpreadsheetId || SHEET_ID;
  await api.spreadsheets.values.update({
    spreadsheetId,
    range: `'${sheetName}'!${cellRange}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[value]],
    },
  });
}

module.exports = { listTabs, getTabData, updateCell };

