const https = require('https');
const fs = require('fs');

const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyMzAxNDFmYS04YTUyLTRmZjYtOTcyZi02OGFjNDUyOTA1ZWQiLCJpc3MiOiJuOG4iLCJhdWQiOiJtY3Atc2VydmVyLWFwaSIsImp0aSI6IjBlMTEzNzNlLTk3NWYtNDU3NC05MWE4LTI4MmY1OGVlYWZjNiIsImlhdCI6MTc4Nzk5MDUyMX0.M8pDFJW5IIVL_UPb7cz5iJWEporK8zJSt36qagfbVzc';
const HOSTNAME = 'risuan20-gmail-com.sg-node8n.serverdoor.com';

async function callMcpTool(name, args) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: {
        name: name,
        arguments: args
      }
    });

    const req = https.request({
      hostname: HOSTNAME,
      port: 443,
      path: '/mcp-server/http',
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + TOKEN,
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/event-stream',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const lines = data.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            resolve(JSON.parse(line.slice(6)));
          }
        }
        resolve(data);
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function run() {
  console.log('Fetching credentials list...');
  const creds = await callMcpTool('list_credentials', {});
  console.log('Credentials:', JSON.stringify(creds, null, 2));

  console.log('\nFetching projects...');
  const projects = await callMcpTool('search_projects', {});
  console.log('Projects:', JSON.stringify(projects, null, 2));
}

run().catch(console.error);
