const { google } = require('googleapis');
const path = require('path');
require('dotenv').config();

async function main() {
  const auth = new google.auth.GoogleAuth({
    keyFile: path.join(__dirname, '../credentials.json/hopeful-flash-491313-j3-b15b44a3921a.json'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  const api = google.sheets({ version: 'v4', auth });
  const res = await api.spreadsheets.values.get({
    spreadsheetId: process.env.SHEET_ID,
    range: "'249 02-09'!A1:Z50",
  });
  console.log('Values:', JSON.stringify(res.data.values || [], null, 2));
}
main().catch(err => console.error(err));
