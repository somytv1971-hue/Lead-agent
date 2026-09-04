const https = require('https');
const key = 'AQ.Ab8RN6K_k-zoJD2EosD9K6RkFFHPlvrplWGPhWSwkXzeTpC4dg';

async function testModel(modelName) {
  return new Promise((resolve) => {
    const postData = JSON.stringify({
      contents: [{ parts: [{ text: 'Respond JSON: {"status": "ok"}' }] }],
      generationConfig: { responseMimeType: 'application/json' }
    });
    const req = https.request({
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: '/v1beta/models/' + modelName + ':generateContent?key=' + key,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(postData) }
    }, (res) => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ model: modelName, status: res.statusCode, data: d.slice(0, 200) }));
    });
    req.on('error', (e) => resolve({ model: modelName, error: e.message }));
    req.write(postData);
    req.end();
  });
}

(async () => {
  const models = [
    'gemini-3.6-flash',
    'gemini-2.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-flash-latest',
    'gemini-3.7-flash'
  ];
  for (const m of models) {
    const res = await testModel(m);
    console.log(m, '=>', res.status, res.data);
  }
})();
