const https = require('https');
const key = 'AQ.Ab8RN6K_k-zoJD2EosD9K6RkFFHPlvrplWGPhWSwkXzeTpC4dg';

async function testModel(modelName) {
  return new Promise((resolve) => {
    const postData = JSON.stringify({
      contents: [{ parts: [{ text: 'Extract lead info: Dr. Sarah Connor, London Smiles Dental, email: sarah@londonsmiles.co.uk, phone: +44 20 7946 0991. Return JSON: {"firstName": "...", "lastName": "...", "businessName": "...", "primaryEmail": "...", "whatsappNumber": "..."}' }] }],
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
      res.on('end', () => resolve({ model: modelName, status: res.statusCode, data: d.slice(0, 300) }));
    });
    req.on('error', (e) => resolve({ model: modelName, error: e.message }));
    req.write(postData);
    req.end();
  });
}

(async () => {
  console.log('Testing gemini-3.1-flash-lite:');
  console.log(await testModel('gemini-3.1-flash-lite'));

  console.log('\nTesting gemini-3.5-flash-lite:');
  console.log(await testModel('gemini-3.5-flash-lite'));
})();
