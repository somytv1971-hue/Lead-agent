const https = require('https');
const key = 'AQ.Ab8RN6K_k-zoJD2EosD9K6RkFFHPlvrplWGPhWSwkXzeTpC4dg';

const postData = JSON.stringify({
  contents: [{ parts: [{ text: 'Extract lead info: John Doe, Managing Director at Apex Dubai, email john@apex.ae. Return JSON {"name": "...", "email": "..."}' }] }],
  generationConfig: { responseMimeType: 'application/json' }
});

const req = https.request({
  hostname: 'generativelanguage.googleapis.com',
  port: 443,
  path: '/v1beta/models/gemini-3.6-flash:generateContent?key=' + key,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Response (' + res.statusCode + '):', data));
});

req.on('error', (err) => console.error('Error:', err.message));
req.write(postData);
req.end();
