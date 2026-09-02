const { google } = require('googleapis');
const path = require('path');

const fileId = '1a8a70E2DxwJId7JkDEunSO3zCpZM8FFd';
const keyFile = path.join(__dirname, 'credentials.json/openclaw-sheets-bot-488501.json');

async function main() {
  const auth = new google.auth.GoogleAuth({
    keyFile,
    scopes: ['https://www.googleapis.com/auth/drive'],
  });
  const drive = google.drive({ version: 'v3', auth });

  const res = await drive.files.get({
    fileId,
    fields: 'id, name, mimeType, webViewLink, owners',
  });

  console.log('File details:', res.data);
}

main().catch(err => {
  console.error('Drive Error:', err.message);
});
