const https = require('https');
require('dotenv').config();

const API_URL = process.env.EVOLUTION_URL;
const INSTANCE = process.env.EVOLUTION_INSTANCE;
const API_KEY = process.env.EVOLUTION_API_KEY;

const url = new URL(`${API_URL}/group/fetchAllGroups/${INSTANCE}?getParticipants=false`);

const req = https.request({
  hostname: url.hostname,
  port: url.port || undefined,
  path: url.pathname + url.search,
  method: 'GET',
  rejectUnauthorized: false,
  headers: {
    apikey: API_KEY,
  }
}, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const result = JSON.parse(data);
      if (Array.isArray(result)) {
        console.log('Total groups found:', result.length);
        result.forEach(g => {
          console.log(`Group ID: ${g.id} | Subject: ${g.subject}`);
        });
      } else {
        console.log('Result:', JSON.stringify(result, null, 2));
      }
    } catch(e) {
      console.error(e);
      console.log('Raw output:', data);
    }
  });
});
req.on('error', console.error);
req.end();
