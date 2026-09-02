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

  const res = await api.spreadsheets.values.get({
    spreadsheetId,
    range: "'247 - 19-08'!A1:K25",
  });

  const values = res.data.values || [];

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const full = (row[1] || '').toLowerCase();

    if (full.includes('luiz pacheco')) {
      row[5] = '5511926282724';
      console.log('Updated phone for Luiz Pacheco at row', i + 1);
    } else if (full.includes('paula souza')) {
      row[5] = '5511999731979';
      console.log('Updated phone for Paula Souza at row', i + 1);
    }
  }

  await api.spreadsheets.values.update({
    spreadsheetId,
    range: `'247 - 19-08'!A1:K${values.length}`,
    valueInputOption: 'RAW',
    requestBody: { values },
  });

  console.log('Successfully updated phones in Google Sheets!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
